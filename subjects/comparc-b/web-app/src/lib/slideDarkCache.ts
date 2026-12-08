// Dark slides: the URL cache of the runtime pipeline (ratings/pdf-dark/final/
// SPEC.md, 3.3), as a pure part so node can check it (slideDarkUrl.check.ts).
// lib/slideDarkUrl.ts makes one per size class.
//
// One LRU map of id ("key|palette") to a blob: URL, a count of the elements
// showing each URL, and the promises of the jobs in flight. A URL leaves the
// map oldest first, whether or not it is shown; it is revoked only once it has
// left the map and its count is 0, so an element never loses its image. A job
// that resolves null (dark slides unavailable, a slide that could not be made)
// is not cached, so the next request tries again. revoke is
// URL.revokeObjectURL in the page and a recorder in the check.
//
// forget(id) lets go of a job in flight that nobody wants any more (the queue
// dropped it: lib/slideDarkQueue.ts), so a request that comes in before that
// job has settled starts a new one instead of sharing its null.

export interface UrlCache {
  /** The cached URL of id (moved to the newest end), or null. */
  peek(id: string): string | null;
  /** The cached URL, else the promise in flight for id, else make(). A string result is cached; null is not. */
  load(id: string, make: () => Promise<string | null>): Promise<string | null>;
  /** Whether a job for id is in flight. */
  pending(id: string): boolean;
  /** Forget the job in flight for id: the next load makes a new one. Its promise still settles for whoever holds it. */
  forget(id: string): void;
  /** An element shows url. False when the cache does not know it (made by the other cache, or already revoked). */
  retain(url: string): boolean;
  /** An element no longer shows url. False when the cache does not know it. */
  release(url: string): boolean;
  /** Entries in the map, and URLs alive (in the map or still shown). */
  stats(): { entries: number; live: number };
}

export function createUrlCache(max: number, revoke: (url: string) => void): UrlCache {
  const map = new Map<string, string>(); // id to URL, oldest first
  const held = new Map<string, number>(); // URL to the count of elements showing it
  const inMap = new Set<string>(); // URLs that are values of map
  const flying = new Map<string, Promise<string | null>>();
  // URLs that left the map while shown: revoked on their last release
  const out = new Set<string>();

  const put = (id: string, url: string) => {
    const old = map.get(id);
    if (old !== undefined) {
      map.delete(id);
      inMap.delete(old);
      if (old !== url) drop(old);
    }
    map.set(id, url);
    inMap.add(url);
    while (map.size > max) {
      const [oid, ourl] = map.entries().next().value as [string, string];
      map.delete(oid);
      inMap.delete(ourl);
      drop(ourl);
    }
  };
  // url has left the map: revoke now, or on its last release
  const drop = (url: string) => {
    if (inMap.has(url)) return;
    if ((held.get(url) || 0) > 0) out.add(url);
    else revoke(url);
  };

  const peek = (id: string): string | null => {
    const url = map.get(id);
    if (url === undefined) return null;
    map.delete(id);
    map.set(id, url);
    return url;
  };

  return {
    peek,
    load(id, make) {
      const hit = peek(id);
      if (hit !== null) return Promise.resolve(hit);
      const f = flying.get(id);
      if (f) return f;
      // a forgotten job settles without dropping a newer job of the same id
      // from flying; a URL it still makes is cached all the same (never lost)
      const p: Promise<string | null> = make().then(
        (url) => {
          if (flying.get(id) === p) flying.delete(id);
          if (url) put(id, url);
          return url;
        },
        (err) => {
          if (flying.get(id) === p) flying.delete(id);
          throw err;
        },
      );
      flying.set(id, p);
      return p;
    },
    pending(id) {
      return flying.has(id);
    },
    forget(id) {
      flying.delete(id);
    },
    retain(url) {
      if (!inMap.has(url) && !out.has(url)) return false;
      held.set(url, (held.get(url) || 0) + 1);
      return true;
    },
    release(url) {
      const n = held.get(url);
      if (n === undefined) return false;
      if (n > 1) {
        held.set(url, n - 1);
        return true;
      }
      held.delete(url);
      if (out.delete(url)) revoke(url);
      return true;
    },
    stats() {
      return { entries: map.size, live: map.size + out.size };
    },
  };
}
