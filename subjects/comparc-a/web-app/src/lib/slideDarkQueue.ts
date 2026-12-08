// Dark slides: the job queue of the runtime pipeline (lib/slideDarkUrl.ts;
// ratings/pdf-dark/impl/PERF-FIX.md, FILMSTRIP-FIX.md), as a pure part so
// node can check it (slideDarkUrl.check.ts).
//
// One job makes one slide dark at one size. One job runs at a time. Two kinds
// of job wait in one list:
//
//   urgent  an element is waiting for it (darkUrl): it runs as soon as the
//           job before it ends, best rank first (below);
//   warm    a neighbour made ahead of time (warmDark): it runs only when the
//           main thread is idle and no urgent job waits, and at most warmMax
//           of them wait; a new one drops the oldest. A warm job never runs
//           ahead of a job an element waits for.
//
// Elements say they want a job with want(id, signal, rank) and stop wanting it
// by aborting the signal (a new slide, a new variant, unmount, a thumbnail
// scrolled away). The rank orders urgent jobs:
//
//   tier    TIER.slide (0): a slide shown at full size (the panel, the large
//           view's stage, the slides window); TIER.inView (1): a thumbnail on
//           screen; TIER.near (2): a thumbnail just off screen (within the
//           margin). A lower tier runs first.
//   order   within a tier, lower first: a thumbnail's place in its strip, so
//           the ones on screen fill in in visual order.
//
// and, last, the newest want first (so after fast stepping the slide on
// screen is made before the ones stepped past). A job wanted by several
// elements takes the best of their ranks; an element that changes its rank
// (a thumbnail scrolled into view) wants the job again with the new rank,
// then aborts its old want.
//
// A job that nobody wants any more is dropped before it runs, so fast stepping
// does not decode the slides it passed, and a thumbnail scrolled away is not
// made. A job that is already running sees alive() turn false and stops at its
// next step. A warm job that an element wanted and then let go goes back to
// being warm. A want without a signal (a caller that cannot say when it stops)
// keeps the job for good.
//
// A dropped job resolves null, which the URL cache does not keep, and onDrop
// tells the cache to forget it at once (UrlCache.forget), so the next request
// for that slide starts a new job instead of sharing the null.
//
// Pure: no DOM. make and idle are passed in.

export interface JobQueueOptions<T> {
  /** Makes the job: a blob: URL, or null. alive() is false once nobody wants it; check it between steps. */
  make: (data: T, alive: () => boolean) => Promise<string | null>;
  /** Runs fn when the main thread is idle (warm jobs wait for it). */
  idle: (fn: () => void) => void;
  /** Warm jobs that may wait at once; more drops the oldest. */
  warmMax: number;
  /** A job left without a URL because nobody wanted it (dropped before it ran, or stopped while running). */
  onDrop?: (id: string, data: T) => void;
  /** make() threw; the job resolves null. */
  onError?: (data: T, err: unknown) => void;
}

/** Where a want stands: lower tier first, then lower order, then the newest. */
export interface Rank {
  tier: number;
  order: number;
}

/** The tiers of the page's wants (lib/slideDarkUrl.ts, components/SlideThumb.tsx). */
export const TIER = { slide: 0, inView: 1, near: 2 } as const;

export interface JobQueueStats {
  queued: number;
  urgent: number;
  running: string | null;
  made: number; // jobs that ended with a URL
  dropped: number; // jobs dropped before they ran
  stopped: number; // jobs stopped while running (alive() false, null result)
  failed: number; // jobs whose make() threw
}

export interface JobQueue<T> {
  /** A new job for id (or the one already there). warm: made when idle, else urgent. */
  add(id: string, data: T, warm: boolean): Promise<string | null>;
  /**
   * A caller wants job id until signal aborts (for good without a signal), at
   * rank (TIER.slide, order 0 when left out). No job: nothing.
   */
  want(id: string, signal?: AbortSignal, rank?: Partial<Rank>): void;
  /** Whether a job for id is waiting or running. */
  has(id: string): boolean;
  /** The ids waiting, in the order they would run now (warm ones last). For the checks and the stats. */
  order(): string[];
  stats(): JobQueueStats;
}

interface Ticket extends Rank {
  seq: number; // when it was made: a later want is newer
}

interface Job<T> {
  id: string;
  data: T;
  urgent: boolean;
  warm: boolean; // made by add(.., true): goes back to warm when its wanters leave
  tickets: Ticket[]; // the live wants with a signal
  kept: Ticket | null; // the best want without a signal (kept for good)
  added: number; // seq at add(), the rank of an urgent job nobody has wanted yet
  dead: boolean;
  running: boolean;
  settled: boolean;
  promise: Promise<string | null>;
  resolve: (url: string | null) => void;
}

// a before b: a lower tier, then a lower order, then the newer
const before = (a: Ticket, b: Ticket) => a.tier - b.tier || a.order - b.order || b.seq - a.seq;

export function createJobQueue<T>(o: JobQueueOptions<T>): JobQueue<T> {
  const list: Job<T>[] = []; // waiting: urgent ones in any order, warm ones oldest first
  const jobs = new Map<string, Job<T>>(); // waiting and running
  let running: Job<T> | null = null;
  let idleWait = false;
  let seq = 0;
  const n = { made: 0, dropped: 0, stopped: 0, failed: 0 };

  const unlist = (job: Job<T>) => {
    const i = list.indexOf(job);
    if (i >= 0) list.splice(i, 1);
  };

  const settle = (job: Job<T>, url: string | null) => {
    job.settled = true;
    jobs.delete(job.id);
    job.resolve(url);
  };

  // the best rank of a job's wants (an urgent job nobody has wanted yet: the slide tier, as added)
  const rankOf = (job: Job<T>): Ticket => {
    let best: Ticket | null = job.kept;
    for (const t of job.tickets) if (!best || before(t, best) < 0) best = t;
    return best ?? { tier: TIER.slide, order: 0, seq: job.added };
  };

  // the urgent job to run next, or null
  const nextUrgent = (): Job<T> | null => {
    let best: Job<T> | null = null;
    let bestRank: Ticket | null = null;
    for (const j of list) {
      if (!j.urgent) continue;
      const r = rankOf(j);
      if (!bestRank || before(r, bestRank) < 0) {
        best = j;
        bestRank = r;
      }
    }
    return best;
  };

  // nobody wants it: drop it if it waits, else let the running make() see alive() false
  const kill = (job: Job<T>) => {
    job.dead = true;
    if (job.running) return;
    unlist(job);
    n.dropped++;
    o.onDrop?.(job.id, job.data);
    settle(job, null);
  };

  const trimWarm = () => {
    let warm = 0;
    for (const j of list) if (!j.urgent) warm++;
    for (let i = 0; warm > o.warmMax && i < list.length; ) {
      const j = list[i];
      if (j.urgent) i++;
      else {
        kill(j); // removes j from list
        warm--;
      }
    }
  };

  const unwant = (job: Job<T>, t: Ticket) => {
    if (job.settled) return;
    const i = job.tickets.indexOf(t);
    if (i >= 0) job.tickets.splice(i, 1);
    if (job.tickets.length || job.kept) return; // still wanted (its rank is the best of the rest)
    if (job.warm) {
      // back to a neighbour made when idle, behind the other warm jobs
      if (!job.running) {
        job.urgent = false;
        unlist(job);
        list.push(job);
        trimWarm();
      }
      return;
    }
    kill(job);
    pump();
  };

  function run(job: Job<T>) {
    unlist(job);
    job.running = true;
    running = job;
    let p: Promise<string | null>;
    try {
      p = o.make(job.data, () => !job.dead);
    } catch (err) {
      p = Promise.reject(err);
    }
    p.catch((err) => {
      n.failed++;
      o.onError?.(job.data, err);
      return null;
    }).then((url) => {
      running = null;
      job.running = false;
      if (url) n.made++;
      else if (job.dead) {
        n.stopped++;
        o.onDrop?.(job.id, job.data);
      }
      settle(job, url);
      pump();
    });
  }

  function pump() {
    if (running || !list.length) return;
    const u = nextUrgent();
    if (u) {
      run(u);
      return;
    }
    if (idleWait) return;
    idleWait = true;
    o.idle(() => {
      idleWait = false;
      if (running || !list.length) return;
      // an urgent job that came in meanwhile still goes first
      run(nextUrgent() ?? list[0]);
    });
  }

  return {
    add(id, data, warm) {
      const had = jobs.get(id);
      if (had) return had.promise;
      let resolve: (url: string | null) => void = () => {};
      const promise = new Promise<string | null>((r) => (resolve = r));
      const job: Job<T> = {
        id, data, urgent: !warm, warm, tickets: [], kept: null, added: ++seq,
        dead: false, running: false, settled: false, promise, resolve,
      };
      jobs.set(id, job);
      list.push(job);
      if (warm) trimWarm();
      pump();
      return promise;
    },
    want(id, signal, rank) {
      const job = jobs.get(id);
      if (!job || job.settled || (signal && signal.aborted)) return;
      job.dead = false; // a running job that was let go and is wanted again carries on
      const t: Ticket = { tier: rank?.tier ?? TIER.slide, order: rank?.order ?? 0, seq: ++seq };
      if (signal) {
        job.tickets.push(t);
        signal.addEventListener('abort', () => unwant(job, t), { once: true });
      } else if (!job.kept || before(t, job.kept) < 0) job.kept = t;
      if (!job.running) job.urgent = true;
      pump();
    },
    has(id) {
      return jobs.has(id);
    },
    order() {
      const urgent = list.filter((j) => j.urgent).map((j) => ({ j, r: rankOf(j) }));
      urgent.sort((a, b) => before(a.r, b.r));
      return [...urgent.map((x) => x.j.id), ...list.filter((j) => !j.urgent).map((j) => j.id)];
    },
    stats() {
      let urgent = 0;
      for (const j of list) if (j.urgent) urgent++;
      return { queued: list.length, urgent, running: running ? running.id : null, ...n };
    },
  };
}
