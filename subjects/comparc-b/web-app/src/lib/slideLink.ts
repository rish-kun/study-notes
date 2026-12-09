// The separate slides window (package S4; proposal sections 1.8 and 2.3): the
// link between the notes window, which owns the slide state, and one or more
// slides windows (`?deck=1`), which show it and send back what the reader
// asks for.
//
// The only runtime import is the project config (pure data, for the storage
// prefix), so the protocol and both ends of the
// link run in plain node (see the test that came with S4). The app wiring
// (stores, toasts, the rail hooks of lib/slideSync.ts) is passed in from
// components/SlideWindow.tsx.
//
// Transports, all carrying the same message:
//   window   window.open reference plus postMessage(msg, '*'). Primary. On
//            file:// the origin is the string "null", so a message is trusted
//            for its channel id, document id and session nonce, and a reply
//            goes back to event.source.
//   channel  BroadcastChannel, when the browser allows it on this origin.
//   storage  a localStorage key per direction and the storage event, when
//            storage is allowed. The value holds the last few messages with
//            their time, so a burst of intents survives the one key.
// Every message carries `from` (a random id per document) and `seq`, so a
// message that arrives two or three ways is applied once.
//
// Roles: the notes window is the only source of truth. It sends `state` (the
// full state, never a delta) whenever anything a slides window shows
// changes. A slides window sends intents (`step`, `show`, `follow`, `goto`,
// and `orig`, the reader's "Original" on a dark slide)
// and applies them to its own copy at once, so the reader sees the slide
// move without waiting; the notes window applies them for real and answers
// with `state` carrying `acks` (the last intent it applied per slides
// window), and the slides window holds back older states until its intents
// are acknowledged. The slides window never writes the reader's position or
// settings; its only storage writes are its own message key and its pairing
// nonce in sessionStorage.
//
// Pairing: the notes window has a session nonce `sid` (kept in its tab's
// sessionStorage, so it survives a reload). The button opens
// `?deck=1&k=<sid>`. A slides window opened by hand has no nonce: it asks
// with an empty one over the shared transports, takes the nonce of the first
// notes window that answers, and then says hello with it. Only a hello with
// the window's own nonce (or one that comes straight from a window it
// opened, through postMessage) links a slides window and moves the slides
// out of the rail.

import project from '../../project.config.ts';
import { loadCourseDeckOut, saveCourseDeckOut } from './coursePrefs';

// Every storage key, the channel and the window name carry the project's
// storage prefix, so two notes files on one origin never cross talk.
const PREFIX = project.storagePrefix;
export const CHANNEL = `${PREFIX}-slides`;
export const WINDOW_NAME = `${PREFIX}-slides`;
export const VERSION = 1;

export type Role = 'notes' | 'deck';
export type Via = 'window' | 'channel' | 'storage';
export const VIAS: Via[] = ['window', 'channel', 'storage'];

export interface WireState {
  key: string; // slide shown, '' before the first commit
  set: string[];
  i: number;
  mode: 'follow' | 'held';
  none: boolean;
  readKey: string;
  sec: string; // section of the committed run (scrubber ticks, title)
  readTick: string; // primary slide at the reading line
  view: 'notes' | 'practice' | 'revise';
  theme: 'light' | 'dark';
  tone?: WireTone; // the theme's tone over its base (optional: older pages send none)
  // Slide colours (lib/slideTone.ts). Optional, so VERSION stays 1: an older
  // page ignores them, and a state without them means original slides.
  slides?: 'dark'; // the notes window shows slides dark and can make them
  // the slide colour on screen (ratings/themes/SPEC.md 6.4). A notes page of
  // this build always sends it, Original too; absent: a page built before
  // the eight slide colours (the slides window then keeps today's picture)
  look?: WireLook;
  orig?: true; // the slide in `key` is one the reader switched back to the original
}

/** html[data-tone] values (lib/themes.ts ThemeTone). */
export type WireTone = 'paper' | 'sepia' | 'dusk' | 'night' | 'contrast';
/** The slide colours (lib/slideToneCore.ts SlideLook). */
export type WireLook = 'original' | 'paper' | 'sepia' | 'dark' | 'dusk' | 'night' | 'contrast';
const TONES = new Set<string>(['paper', 'sepia', 'dusk', 'night', 'contrast']);
const LOOKS = new Set<string>(['original', 'paper', 'sepia', 'dark', 'dusk', 'night', 'contrast']);

export type Body =
  | { t: 'hello' }
  | { t: 'ping' }
  | { t: 'bye' }
  | { t: 'step'; d: 1 | -1 }
  | { t: 'show'; key: string }
  | { t: 'follow' }
  | { t: 'goto'; key: string }
  | { t: 'orig'; key: string; on: boolean }
  | { t: 'state'; st: WireState; acks: Record<string, number> }
  | { t: 'pong'; acks: Record<string, number> }
  | { t: 'close'; to: string }
  | { t: 'claim'; to: string; force: boolean };

export interface Header {
  ch: string;
  v: number;
  doc: string;
  k: string; // session nonce of the notes window ('' while a hand opened slides window is unpaired)
  from: string;
  role: Role;
  seq: number;
}

export type Msg = Header & Body;

/* ------------------------------------------------------------- validation */

const ID = /^[A-Za-z0-9_-]{4,64}$/;
const DOC = /^[A-Za-z0-9+:._-]{1,96}$/;
const SLIDE = /^[A-Za-z0-9-]{1,24}$/;
const DECK_SENDS = new Set(['hello', 'ping', 'bye', 'step', 'show', 'follow', 'goto', 'orig']);
const NOTES_SENDS = new Set(['state', 'pong', 'bye', 'close', 'claim']);
const VIEWS = new Set(['notes', 'practice', 'revise']);

export function isId(v: unknown): v is string {
  return typeof v === 'string' && ID.test(v);
}

const isInt = (v: unknown, lo: number, hi: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi;

const slideOrEmpty = (v: unknown): v is string => typeof v === 'string' && (v === '' || SLIDE.test(v));

function decodeAcks(v: unknown): Record<string, number> | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const out: Record<string, number> = {};
  const entries = Object.entries(v as Record<string, unknown>);
  if (entries.length > 32) return null;
  for (const [k, n] of entries) {
    if (!isId(k) || !isInt(n, 0, Number.MAX_SAFE_INTEGER)) return null;
    out[k] = n;
  }
  return out;
}

export function decodeState(v: unknown): WireState | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const s = v as Record<string, unknown>;
  if (!slideOrEmpty(s.key) || !slideOrEmpty(s.readKey) || !slideOrEmpty(s.readTick)) return null;
  if (!Array.isArray(s.set) || s.set.length > 64 || !s.set.every((k) => typeof k === 'string' && SLIDE.test(k))) return null;
  if (!isInt(s.i, -1, 63)) return null;
  if (s.mode !== 'follow' && s.mode !== 'held') return null;
  if (typeof s.none !== 'boolean') return null;
  if (typeof s.sec !== 'string' || s.sec.length > 200) return null;
  if (typeof s.view !== 'string' || !VIEWS.has(s.view)) return null;
  if (s.theme !== 'light' && s.theme !== 'dark') return null;
  if (s.tone !== undefined && !(typeof s.tone === 'string' && TONES.has(s.tone))) return null;
  if (s.slides !== undefined && s.slides !== 'dark') return null;
  if (s.look !== undefined && !(typeof s.look === 'string' && LOOKS.has(s.look))) return null;
  if (s.orig !== undefined && s.orig !== true) return null;
  return {
    key: s.key,
    set: (s.set as string[]).slice(),
    i: s.i,
    mode: s.mode,
    none: s.none,
    readKey: s.readKey,
    sec: s.sec,
    readTick: s.readTick,
    view: s.view as WireState['view'],
    theme: s.theme,
    ...(s.tone ? { tone: s.tone as WireTone } : {}),
    ...(s.slides === 'dark' ? { slides: 'dark' as const } : {}),
    ...(s.look ? { look: s.look as WireLook } : {}),
    ...(s.orig === true ? { orig: true as const } : {}),
  };
}

/** Checks a received message and returns a clean copy, or null. Only messages of this channel, version and document pass, and each role may send only its own kinds. */
export function decode(raw: unknown, doc: string): Msg | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  if (o.ch !== CHANNEL || o.v !== VERSION || o.doc !== doc) return null;
  if (o.role !== 'notes' && o.role !== 'deck') return null;
  if (!isId(o.from)) return null;
  if (!(o.k === '' || isId(o.k))) return null;
  if (!isInt(o.seq, 1, Number.MAX_SAFE_INTEGER)) return null;
  if (typeof o.t !== 'string') return null;
  if (!(o.role === 'deck' ? DECK_SENDS : NOTES_SENDS).has(o.t)) return null;
  const h: Header = { ch: CHANNEL, v: VERSION, doc, k: o.k as string, from: o.from, role: o.role, seq: o.seq };
  switch (o.t) {
    case 'hello':
    case 'ping':
    case 'bye':
    case 'follow':
      return { ...h, t: o.t };
    case 'step':
      return o.d === 1 || o.d === -1 ? { ...h, t: 'step', d: o.d } : null;
    case 'show':
    case 'goto':
      return typeof o.key === 'string' && SLIDE.test(o.key) ? { ...h, t: o.t, key: o.key } : null;
    case 'orig':
      return typeof o.key === 'string' && SLIDE.test(o.key) && typeof o.on === 'boolean' ? { ...h, t: 'orig', key: o.key, on: o.on } : null;
    case 'state': {
      const st = decodeState(o.st);
      const acks = decodeAcks(o.acks);
      return st && acks ? { ...h, t: 'state', st, acks } : null;
    }
    case 'pong': {
      const acks = decodeAcks(o.acks);
      return acks ? { ...h, t: 'pong', acks } : null;
    }
    case 'close':
      return o.to === '' || isId(o.to) ? { ...h, t: 'close', to: o.to as string } : null;
    case 'claim':
      return (o.to === '' || isId(o.to)) && typeof o.force === 'boolean' ? { ...h, t: 'claim', to: o.to as string, force: o.force } : null;
  }
  return null;
}

/* ---------------------------------------------------------------- dedupe */

/** Remembers the last `max` (from, seq) pairs: check() is true the first time a message is seen. */
export function createDedupe(max = 512): { check(from: string, seq: number): boolean } {
  const seen = new Set<string>();
  const order: string[] = [];
  return {
    check(from, seq) {
      const id = from + ':' + seq;
      if (seen.has(id)) return false;
      seen.add(id);
      order.push(id);
      while (order.length > max) seen.delete(order.shift() as string);
      return true;
    },
  };
}

/* ------------------------------------------------------ storage transport */

export const QUEUE_MAX = 8;
export const QUEUE_AGE = 4000; // ms: older entries are not replayed (a window that loads later must not apply old intents)

export function storageKey(doc: string, role: Role): string {
  return `${PREFIX}:slidelink:${doc}:${role}`;
}

/** The new value of a role's storage key: the previous entries (at most QUEUE_MAX - 1, none older than QUEUE_AGE) and the new message. */
export function pushQueue(prev: string | null, m: Msg, now: number): string {
  const q = readQueueEntries(prev, now);
  q.push({ at: now, m });
  return JSON.stringify({ q: q.slice(-QUEUE_MAX) });
}

function readQueueEntries(raw: string | null, now: number): { at: number; m: unknown }[] {
  if (!raw) return [];
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return [];
  }
  const q = v && typeof v === 'object' ? (v as { q?: unknown }).q : null;
  if (!Array.isArray(q)) return [];
  const out: { at: number; m: unknown }[] = [];
  for (const e of q.slice(-QUEUE_MAX)) {
    if (!e || typeof e !== 'object') continue;
    const at = (e as { at?: unknown }).at;
    if (typeof at !== 'number' || !(now - at <= QUEUE_AGE) || at - now > QUEUE_AGE) continue;
    out.push({ at, m: (e as { m?: unknown }).m });
  }
  return out;
}

/** The messages in a storage value that are recent enough to apply (still to be decoded). */
export function readQueue(raw: string | null, now: number): unknown[] {
  return readQueueEntries(raw, now).map((e) => e.m);
}

/* ------------------------------------------------------------------ stats */

export interface ViaStats {
  state: 'ok' | 'missing' | 'error' | 'unused';
  sent: number;
  got: number; // messages received this way
  fresh: number; // ... that arrived here first
  dup: number; // ... that another transport had already delivered
  last: number; // time of the last receipt (env.now), 0 never
}

export interface LinkStats {
  role: Role;
  from: string;
  k: string;
  status: string;
  peers: string[];
  via: Record<Via, ViaStats>;
  bad: number;
  log: string[];
}

/* --------------------------------------------------------------------- env */

export type Timer = number | undefined;

/** What the link needs from its window (the browser, or a fake in the node test). */
export interface LinkEnv {
  doc: string;
  now(): number;
  setTimer(fn: () => void, ms: number): Timer;
  clearTimer(id: Timer): void;
  soon(fn: () => void): void; // a microtask: coalesces changes made in one go
  newId(): string;
  postTo(target: unknown, m: Msg): boolean; // postMessage(m, '*'); false when it threw
  broadcast(m: Msg, storage: boolean): { channel: boolean; storage: boolean }; // BroadcastChannel, and storage unless told not to; false when missing or failed
  transportState(): { channel: ViaStats['state']; storage: ViaStats['state'] };
}

export interface NotesEnv extends LinkEnv {
  openWindow(url: string): unknown | null; // null when blocked
  isClosed(w: unknown): boolean;
  closeWindow(w: unknown): void;
  focusWindow(w: unknown): void;
  deckUrl(k: string): string;
  loadSid(): string;
  saveSid(sid: string): void;
  loadOut(): boolean; // the slides were out when this tab last unloaded
}

export interface NotesApp {
  snapshot(): WireState;
  step(d: 1 | -1): void;
  show(key: string): void;
  follow(): void;
  goto(key: string): void;
  orig(key: string, on: boolean): void; // the slides window's "Original" on a dark slide
  isOut(): boolean;
  setOut(out: boolean): void;
  blocked(): void; // the browser blocked the window: tell the reader
}

export interface DeckEnv extends LinkEnv {
  opener(): unknown | null; // window.opener while it is open, else null
  initialK(): string; // `k` from the URL, else the nonce this tab paired with before
  saveK(k: string): void;
  closeSelf(): void;
}

export type DeckStatus = 'connecting' | 'linked' | 'waiting' | 'alone' | 'released';

export interface DeckApp {
  apply(st: WireState): void;
  status(s: DeckStatus): void;
}

/* ------------------------------------------------------------- timings */

export const T = {
  POLL: 500, // notes: how often it checks whether the window it opened was closed
  BOOT: 5000, // notes: after a reload with the slides out, how long it waits for a slides window to come back
  BYE_BC: 6000, // notes: a slides window known only through the shared transports said bye: drop it after this unless it comes back
  BYE_WIN: 15000, // notes: same for a window it holds a reference to (that one is also dropped when it closes)
  SILENT: 75000, // notes: a slides window known only through the shared transports that has not pinged for this long is dropped
  TICK: 1000, // slides window: hello once a second while not linked
  PING: 2000, // slides window: ping while linked
  LOST: 4500, // slides window: a ping not answered for this long means the notes window is gone
  CONNECT: 2500, // slides window: "Linking" for this long, then say what is wrong
  ORPHAN: 6000, // slides window with no opener and a nonce nobody answers: forget the nonce after this
  HOLD: 900, // slides window: how long a local intent can hold back the notes window's older state
};

/* ------------------------------------------------------------------ base */

function createBase(role: Role, env: LinkEnv) {
  const from = env.newId();
  let seq = 0;
  const dd = createDedupe();
  const mk = (): ViaStats => ({ state: 'unused', sent: 0, got: 0, fresh: 0, dup: 0, last: 0 });
  const via: Record<Via, ViaStats> = { window: mk(), channel: mk(), storage: mk() };
  let bad = 0;
  const log: string[] = [];

  const note = (line: string) => {
    log.push(`${(env.now() / 1000).toFixed(1)}s ${line}`);
    if (log.length > 14) log.shift();
  };

  return {
    from,
    stamp(k: string, body: Body): Msg {
      return { ch: CHANNEL, v: VERSION, doc: env.doc, k, from, role, seq: ++seq, ...body } as Msg;
    },
    post(target: unknown, m: Msg) {
      if (!target) return;
      if (env.postTo(target, m)) {
        via.window.sent++;
        via.window.state = 'ok';
      } else via.window.state = 'error';
    },
    broadcast(m: Msg, storage = true) {
      const r = env.broadcast(m, storage);
      if (r.channel) via.channel.sent++;
      if (r.storage) via.storage.sent++;
    },
    /** Decodes a received message; null when it is not for this end (garbage, own echo, same role). */
    take(raw: unknown, how: Via): Msg | null {
      const m = decode(raw, env.doc);
      if (!m) {
        bad++;
        return null;
      }
      if (m.from === from || m.role === role) return null;
      const s = via[how];
      s.got++;
      s.last = env.now();
      if (how === 'window') s.state = 'ok';
      return m;
    },
    /** True the first time a message arrives (by any transport). Called only for a message this end will act on, so a copy it could not use yet (say a nonce it has not adopted, which only the window copy can teach it) does not hide the copy that it can use. */
    first(m: Msg, how: Via): boolean {
      const s = via[how];
      if (!dd.check(m.from, m.seq)) {
        s.dup++;
        return false;
      }
      s.fresh++;
      if (m.t !== 'ping' && m.t !== 'pong') note(`in  ${how} ${m.t}${m.t === 'state' ? ' ' + m.st.key : ''} #${m.seq}`);
      return true;
    },
    note,
    stats(k: string, status: string, peers: string[]): LinkStats {
      const ts = env.transportState();
      via.channel.state = ts.channel;
      via.storage.state = ts.storage;
      return {
        role,
        from,
        k,
        status,
        peers,
        via: { window: { ...via.window }, channel: { ...via.channel }, storage: { ...via.storage } },
        bad,
        log: log.slice(),
      };
    },
  };
}

/* ------------------------------------------------------------ notes side */

export interface NotesLink {
  from: string;
  sid(): string;
  /** Opens (or brings forward) the slides window. False when the browser blocked it. */
  open(): boolean;
  /** "Bring back": asks every slides window of this session to close, and closes the one it holds. */
  close(): void;
  receive(raw: unknown, via: Via, source?: unknown): void;
  /** Something a slides window shows changed: send the state (coalesced). */
  changed(): void;
  /** The page is going away (pagehide). */
  bye(): void;
  linked(): boolean;
  stats(): LinkStats;
  stop(): void;
}

interface DeckPeer {
  seen: number;
  byWindow: boolean;
  gone: Timer;
}

export function createNotesLink(env: NotesEnv, app: NotesApp): NotesLink {
  const base = createBase('notes', env);
  let sid = env.loadSid();
  if (!isId(sid)) {
    sid = env.newId();
    env.saveSid(sid);
  }
  let win: unknown = null;
  const decks = new Map<string, DeckPeer>();
  const acks: Record<string, number> = {};
  let queued = false;
  let pollT: Timer;
  let sweepT: Timer;
  let bootT: Timer;
  let stopped = false;

  const winAlive = () => !!win && !env.isClosed(win);
  const active = () => decks.size > 0 || winAlive();

  // `light`: a keep alive, which skips the storage write when the window
  // route is there (no disk write every two seconds for hours)
  const sendAll = (body: Body, light = false) => {
    const m = base.stamp(sid, body);
    const direct = winAlive();
    if (direct) base.post(win, m);
    base.broadcast(m, !(light && direct));
    return m;
  };

  const ackCopy = () => {
    const out: Record<string, number> = {};
    for (const k of Object.keys(acks)) if (decks.has(k)) out[k] = acks[k];
    return out;
  };

  const sendState = () => {
    queued = false;
    if (stopped || !active()) return;
    sendAll({ t: 'state', st: app.snapshot(), acks: ackCopy() });
  };

  const changed = () => {
    if (queued || stopped || !active()) return;
    queued = true;
    env.soon(sendState);
  };

  // the slides are shown in the rail again once no slides window is left
  const maybeBack = () => {
    if (decks.size || winAlive()) return;
    if (app.isOut()) {
      base.note('no slides window left: slides back in the rail');
      app.setOut(false);
    }
  };

  const poll = () => {
    windowCheck();
    pollT = win ? env.setTimer(poll, T.POLL) : undefined;
  };
  function windowCheck() {
    if (win && env.isClosed(win)) {
      base.note('the slides window was closed');
      win = null;
      for (const [id, d] of decks) if (d.byWindow) drop(id);
      maybeBack();
    }
  }
  const startPoll = () => {
    if (pollT === undefined) pollT = env.setTimer(poll, T.POLL);
  };

  const sweep = () => {
    const now = env.now();
    for (const [id, d] of decks) if (!d.byWindow && now - d.seen > T.SILENT) drop(id);
    maybeBack();
    sweepT = decks.size ? env.setTimer(sweep, 5000) : undefined;
  };

  function drop(id: string) {
    const d = decks.get(id);
    if (!d) return;
    env.clearTimer(d.gone);
    decks.delete(id);
    delete acks[id];
  }

  const link = (id: string, source: unknown) => {
    let d = decks.get(id);
    const isNew = !d;
    if (!d) {
      d = { seen: 0, byWindow: false, gone: undefined };
      decks.set(id, d);
    }
    d.seen = env.now();
    if (d.gone !== undefined) {
      env.clearTimer(d.gone);
      d.gone = undefined;
    }
    if (source) {
      d.byWindow = true;
      if (win !== source) win = source;
      startPoll();
    }
    if (bootT !== undefined) {
      env.clearTimer(bootT);
      bootT = undefined;
    }
    if (sweepT === undefined) sweepT = env.setTimer(sweep, 5000);
    if (isNew) base.note(`linked ${id.slice(0, 6)}${source ? ' (window)' : ''}`);
    if (!app.isOut()) app.setOut(true);
  };

  // after a reload with the slides out: keep them out for a moment, a slides
  // window that was open says hello within a second or two
  if (env.loadOut()) {
    if (!app.isOut()) app.setOut(true);
    bootT = env.setTimer(() => {
      bootT = undefined;
      maybeBack();
    }, T.BOOT);
    base.broadcast(base.stamp(sid, { t: 'claim', to: '', force: false }));
  }

  return {
    from: base.from,
    sid: () => sid,
    open() {
      if (winAlive()) {
        env.focusWindow(win);
        sendAll({ t: 'claim', to: '', force: true });
        return true;
      }
      const w = env.openWindow(env.deckUrl(sid));
      if (!w) {
        app.blocked();
        return false;
      }
      win = w;
      base.note('opened the slides window');
      startPoll();
      return true;
    },
    close() {
      sendAll({ t: 'close', to: '' });
      if (win) env.closeWindow(win);
      win = null;
      env.clearTimer(pollT);
      pollT = undefined;
      for (const id of [...decks.keys()]) drop(id);
      base.note('brought the slides back');
    },
    receive(raw, via, source) {
      if (stopped) return;
      const m = base.take(raw, via);
      if (!m) return;
      const src = via === 'window' && source ? source : null;
      const paired = m.k === sid || !!src;
      if (!paired && !(m.t === 'hello' && m.k === '')) return; // another session
      if (!base.first(m, via)) return;
      switch (m.t) {
        case 'hello':
          if (!paired) {
            // a slides window opened by hand asks who is there: offer this
            // session; it says hello again with the nonce if it takes it
            if (m.k === '') base.broadcast(base.stamp(sid, { t: 'state', st: app.snapshot(), acks: {} }));
            return;
          }
          link(m.from, src);
          sendState();
          return;
        case 'ping':
          if (!paired) return;
          if (!decks.has(m.from)) {
            link(m.from, src);
            sendState();
            return;
          }
          link(m.from, src);
          sendAll({ t: 'pong', acks: ackCopy() }, true);
          return;
        case 'bye': {
          const d = decks.get(m.from);
          if (!d || !paired) return;
          env.clearTimer(d.gone);
          d.gone = env.setTimer(() => {
            drop(m.from);
            maybeBack();
          }, d.byWindow ? T.BYE_WIN : T.BYE_BC);
          return;
        }
        case 'step':
        case 'show':
        case 'follow':
        case 'goto':
        case 'orig':
          if (!paired) return;
          link(m.from, src);
          acks[m.from] = Math.max(acks[m.from] || 0, m.seq);
          if (m.t === 'step') app.step(m.d);
          else if (m.t === 'show') app.show(m.key);
          else if (m.t === 'follow') app.follow();
          else if (m.t === 'orig') app.orig(m.key, m.on);
          else app.goto(m.key);
          // the state goes out even when the intent changed nothing (it carries
          // the ack); a send already queued for this task takes it along
          changed();
          return;
      }
    },
    changed,
    bye() {
      sendAll({ t: 'bye' });
    },
    linked: () => decks.size > 0,
    stats() {
      return base.stats(sid, decks.size ? 'linked' : winAlive() ? 'opened' : 'idle', [...decks.keys()]);
    },
    stop() {
      stopped = true;
      env.clearTimer(pollT);
      env.clearTimer(sweepT);
      env.clearTimer(bootT);
      for (const d of decks.values()) env.clearTimer(d.gone);
    },
  };
}

/* ------------------------------------------------------------- deck side */

export interface DeckLink {
  from: string;
  status(): DeckStatus;
  start(): void;
  receive(raw: unknown, via: Via, source?: unknown): void;
  /** A local step, show, follow, goto or orig: already applied to the local copy by the caller; sent to the notes window. */
  intent(body: Extract<Body, { t: 'step' | 'show' | 'follow' | 'goto' | 'orig' }>): void;
  /** "Link again" (after Bring back), or the window came back into view. */
  relink(): void;
  wake(): void;
  bye(): void;
  stats(): LinkStats;
  stop(): void;
}

export function createDeckLink(env: DeckEnv, app: DeckApp): DeckLink {
  const base = createBase('deck', env);
  let k = env.initialK();
  if (k && !isId(k)) k = '';
  let status: DeckStatus = 'connecting';
  let notesFrom = '';
  let lastStateSeq = 0;
  let startAt = env.now();
  let heardAt = 0; // last message from the notes window
  let everLinked = false;
  let pingAt = 0;
  let pingOpen = false; // a ping has not been answered yet
  let intentSeq = 0;
  let intentAt = -Infinity;
  let ackSeen = 0;
  let pending: WireState | null = null;
  let pendT: Timer;
  let tickT: Timer;
  let stopped = false;

  const setStatus = (s: DeckStatus) => {
    if (status === s) return;
    status = s;
    base.note(`status ${s}`);
    app.status(s);
  };

  const sendAll = (body: Body, light = false) => {
    const m = base.stamp(k, body);
    const op = env.opener();
    if (op) base.post(op, m);
    base.broadcast(m, !(light && op));
    return m;
  };

  const shared = () => {
    const ts = env.transportState();
    return ts.channel === 'ok' || ts.storage === 'ok';
  };

  // not linked: say why. With the notes window still there (opener), or a
  // shared transport through which the notes it followed can come back, it
  // waits; otherwise it was not opened from the notes (or they were closed)
  // and says how to open it. Either way it keeps asking once a second.
  const unlinkedStatus = (): DeckStatus => (env.opener() || (everLinked && shared()) ? 'waiting' : 'alone');

  const lost = () => {
    notesFrom = '';
    lastStateSeq = 0;
    pingOpen = false;
    setStatus(unlinkedStatus());
    hello();
  };

  const hello = () => {
    if (stopped || status === 'released') return;
    sendAll({ t: 'hello' });
  };

  const applyNow = (st: WireState) => {
    pending = null;
    env.clearTimer(pendT);
    pendT = undefined;
    app.apply(st);
  };

  // an older state (sent before the notes window saw this window's last
  // intent) would undo the step the reader just made here: hold it back
  // until the intent is acknowledged, or for HOLD at most
  const deliver = (st: WireState) => {
    const wait = intentSeq > ackSeen ? intentAt + T.HOLD - env.now() : 0;
    if (wait <= 0) {
      applyNow(st);
      return;
    }
    pending = st;
    if (pendT === undefined)
      pendT = env.setTimer(() => {
        pendT = undefined;
        if (pending) applyNow(pending);
      }, wait);
  };

  const tick = () => {
    tickT = undefined;
    if (stopped) return;
    const now = env.now();
    if (status === 'linked') {
      if (pingOpen && now - pingAt > T.LOST) {
        base.note('the notes window stopped answering');
        lost();
      } else if (!pingOpen && now - pingAt >= T.PING) {
        pingAt = now;
        pingOpen = true;
        sendAll({ t: 'ping' }, true);
      }
    } else if (status !== 'released') {
      hello();
      if (status === 'connecting' && now - startAt > T.CONNECT) setStatus(unlinkedStatus());
      else if (status === 'waiting' || status === 'alone') setStatus(unlinkedStatus());
      // a nonce nobody answers, and no notes window of our own: let any notes window of this file take this window
      if (k && !env.opener() && now - Math.max(startAt, heardAt) > T.ORPHAN) {
        base.note('forgot the session nonce');
        k = '';
        env.saveK('');
      }
    }
    tickT = env.setTimer(tick, T.TICK);
  };

  return {
    from: base.from,
    status: () => status,
    start() {
      hello();
      tickT = env.setTimer(tick, T.TICK);
    },
    receive(raw, via, source) {
      if (stopped) return;
      const m = base.take(raw, via);
      if (!m) return;
      const op = env.opener();
      const fromOpener = via === 'window' && !!source && !!op && source === op;
      // an unpaired window takes the first session that offers a state; the
      // window that opened this one may have a new nonce (its storage was cleared)
      const adopt = m.k !== k && ((k === '' && m.t === 'state') || (fromOpener && (m.t === 'state' || m.t === 'pong')));
      if (m.k !== k && !adopt) return; // another session
      if (!base.first(m, via)) return;
      let adopted = false;
      if (adopt) {
        k = m.k;
        env.saveK(k);
        adopted = true;
        base.note(`paired with session ${k.slice(0, 6)}`);
      }
      const forOther = (to: string) => to !== '' && to !== base.from;
      switch (m.t) {
        case 'state':
        case 'pong': {
          if (status === 'released') return;
          // stick to one notes window while it answers (a duplicated tab has the same nonce)
          if (notesFrom && m.from !== notesFrom && status === 'linked' && !fromOpener) return;
          if (m.from !== notesFrom) {
            notesFrom = m.from;
            lastStateSeq = 0;
          }
          if (m.seq <= lastStateSeq) return; // an older message that came the slow way
          lastStateSeq = m.seq;
          heardAt = env.now();
          pingOpen = false;
          const mine = m.acks[base.from];
          if (typeof mine === 'number' && mine > ackSeen) ackSeen = mine;
          if (adopted) {
            // say hello with the nonce, so the notes window links this one
            hello();
          }
          if (m.t === 'pong') {
            if (status !== 'linked') hello();
            if (pending && intentSeq <= ackSeen) applyNow(pending);
            return;
          }
          everLinked = true;
          setStatus('linked');
          deliver(m.st);
          return;
        }
        case 'bye':
          if (m.from !== notesFrom) return;
          base.note('the notes window is reloading or closing');
          lost();
          return;
        case 'close':
          if (forOther(m.to) || status === 'released') return;
          setStatus('released');
          env.closeSelf();
          return;
        case 'claim':
          if (forOther(m.to)) return;
          if (status === 'released' && !m.force) return;
          if (status === 'linked' && m.from === notesFrom) return;
          if (status === 'released') {
            startAt = env.now();
            setStatus('connecting');
          }
          hello();
          return;
      }
    },
    intent(body) {
      if (stopped || status === 'released') return;
      const m = sendAll(body);
      intentSeq = m.seq;
      intentAt = env.now();
    },
    relink() {
      if (stopped) return;
      if (status === 'released' || status === 'alone' || status === 'waiting') {
        startAt = env.now();
        if (status === 'released') setStatus('connecting');
      }
      hello();
    },
    wake() {
      if (stopped || status === 'released') return;
      if (status !== 'linked') hello();
      else if (!pingOpen) {
        pingAt = env.now();
        pingOpen = true;
        sendAll({ t: 'ping' }, true);
      }
    },
    bye() {
      sendAll({ t: 'bye' });
    },
    stats() {
      return base.stats(k, status, notesFrom ? [notesFrom] : []);
    },
    stop() {
      stopped = true;
      env.clearTimer(tickT);
      env.clearTimer(pendT);
    },
  };
}

/* --------------------------------------------------------- browser glue */

/** A random id of 16 url safe characters. */
export function randomId(): string {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  try {
    const b = new Uint8Array(16);
    crypto.getRandomValues(b);
    for (const x of b) out += abc[x % 62];
    return out;
  } catch {
    for (let i = 0; i < 16; i++) out += abc[Math.floor(Math.random() * 62)];
    return out;
  }
}

/** A short stable hash (FNV-1a, base 36) for the document id. */
export function shortHash(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

/** `?deck=1` (or deck=1 in the hash): this page is a slides window. */
export function isDeckUrl(search: string, hash: string): boolean {
  return /(?:^|[?#&])deck=1(?:&|$)/.test(search + '&' + hash);
}

/** A query parameter from the search or the hash. */
export function urlParam(search: string, hash: string, name: string): string {
  const re = new RegExp('(?:^|[?#&])' + name + '=([^&#]*)');
  const m = re.exec(search) || re.exec(hash);
  if (!m) return '';
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return '';
  }
}

/** The slides window URL: this file, `?deck=1&k=<sid>`, keeping the debug flags. */
export function deckUrlFor(href: string, k: string): string {
  const baseUrl = href.replace(/[?#].*$/, '');
  const rest = href.slice(baseUrl.length);
  const keep: string[] = [];
  if (/(?:^|[?#&])debug=sync(?:[&#]|$)/.test(rest)) keep.push('debug=sync');
  if (/(?:^|[?#&])motion=debug(?:[&#]|$)/i.test(rest)) keep.push('motion=debug');
  return `${baseUrl}?deck=1&k=${encodeURIComponent(k)}${keep.length ? '&' + keep.join('&') : ''}`;
}

const SS_SID = `${PREFIX}:slidelink:sid`;
const SS_OUT = `${PREFIX}:slidelink:out`;
const SS_K = `${PREFIX}:slidelink:k`;

function ssGet(key: string): string {
  try {
    return window.sessionStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function ssSet(key: string, v: string) {
  try {
    if (v) window.sessionStorage.setItem(key, v);
    else window.sessionStorage.removeItem(key);
  } catch {
    /* storage blocked: the nonce lasts for this page only */
  }
}

/**
 * Remembers in this tab whether the slides are out, so a reload keeps the
 * rail collapsed while the slides window links again. With a course, also for
 * the course (UX round 5): the next part opened in this tab starts with the
 * rail collapsed while its slides window comes over (lib/courseCore.ts).
 */
export function saveOutFlag(out: boolean): void {
  ssSet(SS_OUT, out ? '1' : '');
  saveCourseDeckOut(out);
}

/** Whether this tab had the slides out: the course's flag when a part of the course has set it, else this page's. */
function loadOutFlag(): boolean {
  const course = loadCourseDeckOut();
  return course !== null ? course : ssGet(SS_OUT) === '1';
}

interface Wire {
  env: LinkEnv;
  /** Starts listening; `onMsg` gets every message of this channel with how it came. Returns the uninstall function. */
  listen(onMsg: (raw: unknown, via: Via, source: unknown) => void): () => void;
}

function browserWire(doc: string, role: Role): Wire {
  let bc: BroadcastChannel | null = null;
  let bcState: ViaStats['state'] = 'missing';
  try {
    if (typeof BroadcastChannel === 'function') {
      bc = new BroadcastChannel(`${CHANNEL}:${doc}`);
      bcState = 'ok';
    }
  } catch {
    bc = null;
    bcState = 'error';
  }
  let stState: ViaStats['state'] = 'ok';
  const mine = storageKey(doc, role);
  const theirs = storageKey(doc, role === 'notes' ? 'deck' : 'notes');

  const env: LinkEnv = {
    doc,
    now: () => (typeof performance !== 'undefined' ? performance.now() : Date.now()),
    setTimer: (fn, ms) => window.setTimeout(fn, ms),
    clearTimer: (id) => {
      if (id !== undefined) window.clearTimeout(id);
    },
    soon: (fn) => {
      if (typeof queueMicrotask === 'function') queueMicrotask(fn);
      else Promise.resolve().then(fn);
    },
    newId: randomId,
    postTo(target, m) {
      try {
        (target as Window).postMessage(m, '*');
        return true;
      } catch {
        return false;
      }
    },
    broadcast(m, useStorage) {
      let channel = false;
      let storage = false;
      if (bc) {
        try {
          bc.postMessage(m);
          channel = true;
        } catch {
          bcState = 'error';
        }
      }
      if (useStorage) {
        try {
          const ls = window.localStorage;
          ls.setItem(mine, pushQueue(ls.getItem(mine), m, Date.now()));
          storage = true;
          stState = 'ok';
        } catch {
          stState = 'error';
        }
      }
      return { channel, storage };
    },
    transportState: () => ({ channel: bcState, storage: stState }),
  };

  return {
    env,
    listen(onMsg) {
      const onMessage = (e: MessageEvent) => {
        const d = e.data as { ch?: unknown } | null;
        if (!d || typeof d !== 'object' || d.ch !== CHANNEL) return;
        onMsg(d, 'window', e.source);
      };
      const onBc = (e: MessageEvent) => onMsg(e.data, 'channel', null);
      const onStorage = (e: StorageEvent) => {
        if (e.key !== theirs || !e.newValue) return;
        for (const m of readQueue(e.newValue, Date.now())) onMsg(m, 'storage', null);
      };
      window.addEventListener('message', onMessage);
      window.addEventListener('storage', onStorage);
      if (bc) {
        try {
          bc.addEventListener('message', onBc);
        } catch {
          bcState = 'error';
        }
      }
      return () => {
        window.removeEventListener('message', onMessage);
        window.removeEventListener('storage', onStorage);
        try {
          bc?.removeEventListener('message', onBc);
          bc?.close();
        } catch {
          /* already closed */
        }
      };
    },
  };
}

/**
 * Size of a new slides window: up to 1120 wide, as tall as the slide's
 * aspect needs plus 96 for the bar and padding, within the screen. `ar` is
 * width / height of the slide shown when the window opens (4 / 3 when
 * unknown); the window is not resized later, its fit rule absorbs a change
 * of deck.
 */
export function popupSize(availW: number, availH: number, ar: number): { width: number; height: number } {
  const a = ar > 0 && Number.isFinite(ar) ? ar : 4 / 3;
  const width = Math.max(480, Math.min(1120, availW - 80));
  const height = Math.max(400, Math.min(Math.round(width / a) + 96, availH - 60));
  return { width, height };
}

/** The notes window's environment in the browser. `aspect` gives the aspect of the slide to show when the window opens. */
export function browserNotesEnv(doc: string, aspect?: () => number): { env: NotesEnv; listen: Wire['listen'] } {
  const w = browserWire(doc, 'notes');
  const env: NotesEnv = {
    ...w.env,
    openWindow(url) {
      try {
        const sw = window.screen ? window.screen.availWidth : 1280;
        const sh = window.screen ? window.screen.availHeight : 800;
        let ar = 4 / 3;
        try {
          ar = aspect ? aspect() : ar;
        } catch {
          /* keep 4:3 */
        }
        const { width, height } = popupSize(sw, sh, ar);
        // no noopener: the two windows keep their references
        return window.open(url, WINDOW_NAME, `popup,width=${width},height=${height}`);
      } catch {
        return null;
      }
    },
    isClosed(win) {
      try {
        return !win || (win as Window).closed;
      } catch {
        return true;
      }
    },
    closeWindow(win) {
      try {
        (win as Window).close();
      } catch {
        /* not ours to close: it was asked to close itself */
      }
    },
    focusWindow(win) {
      try {
        (win as Window).focus();
      } catch {
        /* focus is up to the browser */
      }
    },
    deckUrl: (k) => deckUrlFor(window.location.href, k),
    loadSid: () => ssGet(SS_SID),
    saveSid: (sid) => ssSet(SS_SID, sid),
    loadOut: loadOutFlag,
  };
  return { env, listen: w.listen };
}

/** The slides window's environment in the browser. */
export function browserDeckEnv(doc: string): { env: DeckEnv; listen: Wire['listen'] } {
  const w = browserWire(doc, 'deck');
  const fromUrl = urlParam(window.location.search, window.location.hash, 'k');
  const env: DeckEnv = {
    ...w.env,
    opener() {
      try {
        const op = window.opener as Window | null;
        return op && !op.closed ? op : null;
      } catch {
        return null;
      }
    },
    initialK: () => (isId(fromUrl) ? fromUrl : ssGet(SS_K)),
    saveK: (k) => ssSet(SS_K, k),
    closeSelf() {
      try {
        window.close();
      } catch {
        /* a tab the reader opened may refuse: the window says the slides are back */
      }
    },
  };
  return { env, listen: w.listen };
}
