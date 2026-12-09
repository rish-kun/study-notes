// Study notes helper: the rules both content scripts share. No browser calls
// here, so skill/scripts/helper.check.ts runs this file in node:vm and checks
// every rule. notes.js (on the notes pages) and chat.js (on ChatGPT and
// Claude) run after it in the same isolated world and read `snHelper`.
//
// The hand-off, in short:
// 1. notes.js marks the notes page (<html data-sn-helper="1">), so the page
//    knows the helper is there.
// 2. On Ask, the page makes a random token, opens the chat link with
//    "#sn=<token>" after it, and posts {type, v, token, ai, png} to its own
//    window. notes.js checks the message (handOff) and keeps the slide in
//    chrome.storage.local under "sn:<token>" for at most TTL_MS.
// 3. chat.js reads the token from the address at document_start, takes it
//    out of the address, takes the slide out of storage (deleting it), waits
//    until the message box is ready (readyLoop: the link's prompt in it and
//    the composer quiet), then attaches the slide (attachLoop: an attempt
//    counts only when its preview shows in the composer and stays; else a
//    retry, then the next way; never twice). It never presses Send. In link
//    mode it never changes the text (the link's "?q=" typed it in).
// 4. Copy mode (the prompt too long for a link: the plain new chat page, no
//    "?q="): the message carries the prompt as `text` too. ChatGPT can put
//    back an old unsent draft there (QA5), so chat.js replaces whatever the
//    message box holds with the prompt (textLoop: select all, insertText,
//    checked against the prompt and watched that it stays), then attaches
//    the slide. When the prompt cannot be put in, the box is left as it was,
//    the prompt goes to the clipboard and the note says to paste it.
// When nothing works: the clipboard and a note.
//
// The waiting and retrying are plain functions over a small `io` object
// (readyLoop, attachLoop), so the checks run them on a made-up clock.
//
// ChatGPT and Claude change their pages often. Every selector the helper
// uses is in SELECTORS below, and nowhere else.

var snHelper = (function () {
  'use strict';

  /** The hand-off's version: the page checks <html data-sn-helper> against it, and every message carries it. */
  var PROTOCOL = 1;
  var MSG_SLIDE = 'study-notes-helper/slide';
  var MSG_ACK = 'study-notes-helper/ack';
  /** The name of the token in the chat link's fragment: "#sn=<token>". */
  var HASH_KEY = 'sn';
  /** A token: base64url characters (the page sends 22, from 16 random bytes). */
  var TOKEN_RE = /^[A-Za-z0-9_-]{16,64}$/;
  var KEY_PREFIX = 'sn:';
  /** A slide waits in storage at most this long. */
  var TTL_MS = 3 * 60 * 1000;
  /** At most this many slides wait at once (a new one pushes out the oldest). */
  var KEEP_MAX = 3;
  var PNG_PREFIX = 'data:image/png;base64,';
  /** The base64 of a PNG's first eight bytes. */
  var PNG_MAGIC = 'iVBORw0KGgo';
  /** The longest data URL taken (storage.local holds 10 MB). */
  var PNG_MAX = 8 * 1024 * 1024;
  /** The longest prompt taken (copy mode; the app's selection is at most 20,000 characters). */
  var TEXT_MAX = 100000;
  var FILE_NAME = 'lecture-slide.png';
  var FILE_STEM = 'lecture-slide';

  // How long chat.js waits for each step, in milliseconds (readyLoop and attachLoop below).
  var WAIT = {
    slide: 30000, // the slide to arrive in storage (the notes page makes the PNG after the click)
    ready: 20000, // at most, for the message box to be ready; then the attempts start anyway
    quiet: 500, // ready means: the box there, the link's prompt in it, and no change in the composer for this long
    poll: 100, // how often the page is looked at while waiting
    confirm: 3000, // after an attempt, for the slide's preview to show in the composer
    hold: 800, // the preview counts only once it has stayed this long (a redraw that drops it does not count)
    retry: 1000, // the pause before every attempt after the first
    guard: 3000, // after a success the preview is watched this long; if it goes, the next attempt runs
  };

  /**
   * Where the helper looks in each chat page, best first. This is the one
   * place to update when a page changes. The ChatGPT preview was seen by the
   * QA4 browser test (2026-12-09): a thumbnail picture of the slide above the
   * prompt, inside the composer, with a remove control; the rest is unverified.
   * - editor: the message box (a ProseMirror contenteditable in both).
   * - composer: an ancestor of the editor that holds the attachments.
   * - fileInput: the page's own file input for attachments (one that takes
   *   a PNG and is not a camera capture: inputTakesPng).
   * - preview: what an attachment shows in the composer (outside the
   *   message box); each match is checked by isPreview, and only the matches
   *   beyond those there before the first attempt count (chat.js).
   * REMOVE_LABEL, after it, is the label of an attachment's remove button.
   */
  var SELECTORS = {
    chatgpt: {
      editor: ['#prompt-textarea[contenteditable="true"]', '#prompt-textarea', 'form [contenteditable="true"]'],
      composer: ['form', '[data-type="unified-composer"]'],
      fileInput: ['form input[type="file"]', 'input[type="file"]'],
      preview: ['img[src^="blob:"]', 'img[src^="data:image/"]', 'img[alt*="lecture-slide" i]', 'img[alt*="uploaded image" i]', 'button[aria-label*="remove file" i]', 'button[aria-label*="lecture-slide" i]'],
    },
    claude: {
      editor: ['div.ProseMirror[contenteditable="true"]', '[contenteditable="true"][role="textbox"]', 'fieldset [contenteditable="true"]'],
      composer: ['fieldset', 'form'],
      fileInput: ['input[data-testid="file-upload"]', 'fieldset input[type="file"]', 'input[type="file"]'],
      preview: ['img[src^="blob:"]', 'img[src^="data:image/"]', 'img[alt*="lecture-slide" i]', '[data-testid*="file-thumbnail" i]', 'button[aria-label*="remove" i]'],
    },
  };
  var REMOVE_LABEL = /\b(remove|delete)\b/i;

  var own = function (o, k) {
    return Object.prototype.hasOwnProperty.call(o, k);
  };

  /** 'chatgpt', 'claude', or '' for any other host. */
  function siteOf(hostname) {
    var h = String(hostname || '').toLowerCase().replace(/^www\./, '');
    return h === 'chatgpt.com' ? 'chatgpt' : h === 'claude.ai' ? 'claude' : '';
  }

  /** Whether a message came from the notes page itself: its own window, its own origin (a saved copy's file page reads "null" or "file://"). */
  function fromPage(at) {
    if (!at || at.sameWindow !== true) return false;
    if (at.protocol === 'file:') return at.origin === 'null' || at.origin === 'file://' || at.origin === at.pageOrigin;
    return typeof at.origin === 'string' && at.origin !== 'null' && at.origin === at.pageOrigin;
  }

  /** Whether a string is a PNG data URL the helper takes: the prefix, the PNG signature, base64 only, at most PNG_MAX characters. */
  function isPng(s) {
    if (typeof s !== 'string' || s.length > PNG_MAX || s.indexOf(PNG_PREFIX) !== 0) return false;
    var b = s.slice(PNG_PREFIX.length);
    return b.indexOf(PNG_MAGIC) === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(b);
  }

  /** Whether a value is a prompt the helper takes: a string of at most TEXT_MAX characters ('' is no prompt). */
  function isText(s) {
    return typeof s === 'string' && s.length <= TEXT_MAX;
  }

  /**
   * The notes page's hand-off message, checked: {token, ai, png, text}, or
   * null for anything else (another window or origin, another type or
   * version, a bad token, an assistant other than chatgpt or claude, not a
   * PNG data URL, a text that is not a string or too long). text is the
   * prompt in copy mode, '' in link mode or when the page sent none (an
   * older page: the field is optional, so the protocol stays 1).
   */
  function handOff(data, at) {
    if (!fromPage(at) || !data || typeof data !== 'object') return null;
    if (data.type !== MSG_SLIDE || data.v !== PROTOCOL) return null;
    if (typeof data.token !== 'string' || !TOKEN_RE.test(data.token)) return null;
    if (data.ai !== 'chatgpt' && data.ai !== 'claude') return null;
    if (!isPng(data.png)) return null;
    if (data.text !== undefined && !isText(data.text)) return null;
    return { token: data.token, ai: data.ai, png: data.png, text: data.text || '' };
  }

  /** The reply to the page: {type, v, token, ok, text} (text: the prompt was kept too, for the chat to type in). */
  function ack(token, ok, text) {
    return { type: MSG_ACK, v: PROTOCOL, token: token, ok: !!ok, text: !!ok && !!text };
  }

  /** The token in a fragment such as "#sn=abc" or "#x=1&sn=abc", or ''. */
  function tokenFromHash(hash) {
    var parts = String(hash || '').replace(/^#/, '').split('&');
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split('=');
      if (kv.length === 2 && kv[0] === HASH_KEY && TOKEN_RE.test(kv[1])) return kv[1];
    }
    return '';
  }

  /** The fragment without the helper's part: "" when nothing else was there, else "#" and the rest. */
  function hashWithout(hash) {
    var rest = String(hash || '')
      .replace(/^#/, '')
      .split('&')
      .filter(function (p) {
        return p && p.split('=')[0] !== HASH_KEY;
      });
    return rest.length ? '#' + rest.join('&') : '';
  }

  /** The address to put back (history.replaceState): the same, without the token, the query (the prompt) kept. */
  function cleanAddress(loc) {
    return String(loc.pathname || '/') + String(loc.search || '') + hashWithout(loc.hash);
  }

  function storageKey(token) {
    return KEY_PREFIX + token;
  }

  /** Whether a stored entry is still good: stored at most TTL_MS ago (and not more than a minute in the future). */
  function fresh(entry, now) {
    return !!entry && typeof entry === 'object' && typeof entry.at === 'number' && now - entry.at <= TTL_MS && entry.at - now <= 60000;
  }

  /**
   * The helper's keys to remove before a new slide is stored, from everything
   * in storage: every entry past TTL_MS, and the oldest good ones so that at
   * most KEEP_MAX wait once the new one is in. Sorted.
   */
  function staleKeys(all, now) {
    var live = [];
    var out = [];
    for (var k in all) {
      if (!own(all, k) || k.indexOf(KEY_PREFIX) !== 0) continue;
      if (fresh(all[k], now)) live.push(k);
      else out.push(k);
    }
    live.sort(function (a, b) {
      return all[a].at - all[b].at || (a < b ? -1 : 1);
    });
    while (live.length > KEEP_MAX - 1) out.push(live.shift());
    return out.sort();
  }

  /** The PNG of a stored entry for this chat site, or '' (gone, too old, for the other assistant, not a PNG). */
  function slideFrom(entry, site, now) {
    if (!fresh(entry, now) || entry.ai !== site || !isPng(entry.png)) return '';
    return entry.png;
  }

  /** The prompt of a stored entry to type in (copy mode), or '' (none, or the entry is not good: slideFrom). */
  function textFrom(entry, site, now) {
    if (!slideFrom(entry, site, now) || !isText(entry.text)) return '';
    return entry.text;
  }

  /**
   * A text reduced for comparing what the message box shows with the
   * prompt: no white space at all and no zero width characters (the box
   * shows paragraphs, line breaks and spaces in its own way; its text
   * content runs paragraphs together).
   */
  function textKey(s) {
    return String(s || '').replace(/[\s\u200b\u200c\u200d\u2060\ufeff]+/g, '');
  }

  /** Whether the message box shows exactly the prompt (textKey on both). */
  function sameText(shown, want) {
    return textKey(shown) === textKey(want);
  }

  /**
   * The attempts to put the prompt in the message box (copy mode): select
   * everything in it and insertText, twice (the second time after
   * WAIT.retry). No paste: a long pasted text can become a file in the chat
   * (Claude does this; ChatGPT may), which the helper could not take back
   * without a click. [{way, wait}].
   */
  function textPlan(have, W) {
    W = W || WAIT;
    if (!have || !have.editor) return [];
    return [
      { way: 'insert', wait: 0 },
      { way: 'insert', wait: W.retry },
    ];
  }

  /**
   * The ways to attach, most robust first: the page's own file input (set its
   * files, fire change), a paste on the message box, a drop on it. The
   * clipboard and a note come after all of them (chat.js).
   */
  function attachPlan(have) {
    var out = [];
    if (have && have.input) out.push('input');
    if (have && have.editor) out.push('paste');
    if (have && (have.editor || have.composer)) out.push('drop');
    return out;
  }

  /** Whether a file input takes a PNG and is not a camera capture (on a phone). */
  function inputTakesPng(accept, capture) {
    if (capture) return false;
    var a = String(accept || '').toLowerCase().replace(/\s+/g, '');
    if (!a) return true;
    return a.split(',').some(function (t) {
      return t === 'image/*' || t === 'image/png' || t === '.png' || t === '*/*' || t === '*';
    });
  }

  /**
   * Whether one element found by SELECTORS[site].preview (inside the
   * composer, outside the message box) shows an attachment. Each item:
   * {tag, src, label, text, testid, shown}. A shown picture at a local
   * address (blob: or data:image), a shown picture labelled with the file
   * name or as an uploaded image, a remove button, a thumbnail test id, or a
   * label or short text naming the file count. A picture with no size does
   * not (a leftover the page hid).
   */
  function isPreview(it) {
    if (!it || typeof it !== 'object') return false;
    var tag = String(it.tag || '').toLowerCase();
    var label = String(it.label || '');
    var words = (label + ' ' + String(it.text || '')).toLowerCase();
    if (tag === 'img') {
      if (!it.shown) return false;
      return /^(blob:|data:image\/)/i.test(String(it.src || '')) || words.indexOf(FILE_STEM) !== -1 || /\buploaded image\b/i.test(label);
    }
    if (tag === 'button' && REMOVE_LABEL.test(label)) return true;
    if (/thumbnail/i.test(String(it.testid || ''))) return true;
    return words.indexOf(FILE_STEM) !== -1;
  }

  /** How many of the items show an attachment (isPreview). chat.js counts only those beyond the ones there before the first attempt. */
  function previewCount(items) {
    var n = 0;
    for (var i = 0; i < (items || []).length; i++) if (isPreview(items[i])) n++;
    return n;
  }

  /** The prompt the link carries ("q" or "prompt" in the query), decoded, or ''. */
  function promptOf(search) {
    var parts = String(search || '').replace(/^\?/, '').split('&');
    for (var i = 0; i < parts.length; i++) {
      var at = parts[i].indexOf('=');
      if (at < 1) continue;
      var k = parts[i].slice(0, at);
      if (k !== 'q' && k !== 'prompt') continue;
      try {
        return decodeURIComponent(parts[i].slice(at + 1).replace(/\+/g, ' '));
      } catch (e) {
        return '';
      }
    }
    return '';
  }

  /**
   * Whether the message box holds the link's prompt: the first 32 letters and
   * digits of the prompt appear in the box's text (spaces, line breaks and
   * marks the page may render differently are ignored). With no prompt
   * known, any text counts.
   */
  function promptIn(text, prompt) {
    var squash = function (s) {
      return String(s || '').replace(/[^A-Za-z0-9]+/g, '');
    };
    var want = squash(prompt).slice(0, 32);
    if (!want) return /\S/.test(String(text || ''));
    return squash(text).indexOf(want) !== -1;
  }

  /**
   * Whether the message box is ready for the first attempt, from one look:
   * {start, now, editor, prompt, lastChange} (editor: the box is there;
   * prompt: the link's prompt is in it, or the link carried none;
   * lastChange: the time of the last change seen in the composer).
   * 'ready': all three, and no change for WAIT.quiet. After WAIT.ready:
   * 'late' with a box (the attempts start anyway), 'none' without. Else
   * 'wait'.
   */
  function readyVerdict(s, W) {
    W = W || WAIT;
    var quietSince = Math.max(Number(s.lastChange) || 0, Number(s.start) || 0);
    if (s.editor && s.prompt && s.now - quietSince >= W.quiet) return 'ready';
    if (s.now - s.start >= W.ready) return s.editor ? 'late' : 'none';
    return 'wait';
  }

  /**
   * The attempts, in order: the first way (attachPlan) twice, the second
   * time after WAIT.retry, then each other way once after WAIT.retry.
   * [{way, wait}].
   */
  function attemptPlan(have, W) {
    W = W || WAIT;
    var out = [];
    attachPlan(have).forEach(function (way, k) {
      out.push({ way: way, wait: out.length ? W.retry : 0 });
      if (k === 0) out.push({ way: way, wait: W.retry });
    });
    return out;
  }

  /**
   * What to do before attempt i (0 based) of the plan: {act: 'done'} when a
   * preview is already there (never attach twice), {act: 'fallback'} when
   * the plan is used up, else {act: 'try', way, wait, n} (n: 1 based).
   */
  function nextStep(plan, i, previewShown) {
    if (previewShown) return { act: 'done' };
    if (!plan || i >= plan.length) return { act: 'fallback' };
    return { act: 'try', way: plan[i].way, wait: plan[i].wait, n: i + 1 };
  }

  /** The run of looks so far: {present, since}, since the time the preview last appeared or went. */
  function track(run, present, now) {
    present = !!present;
    return run && run.present === present ? run : { present: present, since: now };
  }

  /**
   * After an attempt started at start: 'attached' once the preview has stayed
   * WAIT.hold; 'failed' when WAIT.confirm has passed without it, or
   * WAIT.confirm and WAIT.hold have passed without it staying; else 'wait'.
   */
  function confirmVerdict(run, start, now, W) {
    W = W || WAIT;
    if (run.present && now - run.since >= W.hold) return 'attached';
    if (now - start >= W.confirm + W.hold) return 'failed';
    if (now - start >= W.confirm && !run.present) return 'failed';
    return 'wait';
  }

  /** After a success at start: 'lost' once the preview has been gone WAIT.hold; 'kept' after WAIT.guard; else 'wait'. */
  function guardVerdict(run, start, now, W) {
    W = W || WAIT;
    if (!run.present && now - run.since >= W.hold) return 'lost';
    if (now - start >= W.guard) return 'kept';
    return 'wait';
  }

  /**
   * Waits until the message box is ready (readyVerdict), looking every
   * WAIT.poll. io: {now(), sleep(ms) (a promise), editor(), prompt(),
   * lastChange()}, all without arguments. Resolves with {verdict, ms}.
   * No browser calls: chat.js passes the page, the checks a made-up one.
   */
  function readyLoop(io, W) {
    W = W || WAIT;
    var start = io.now();
    return new Promise(function (resolve) {
      (function look() {
        var now = io.now();
        var v = readyVerdict({ start: start, now: now, editor: !!io.editor(), prompt: !!io.prompt(), lastChange: io.lastChange() }, W);
        if (v !== 'wait') resolve({ verdict: v, ms: now - start });
        else io.sleep(W.poll).then(look);
      })();
    });
  }

  // What tryLoop logs, for the slide (attachLoop) and for the prompt (textLoop).
  var SLIDE_WORDS = {
    late: 'a slide preview showed late in the composer; not attaching again',
    before: 'a preview was in the composer before any attempt; not attaching',
    attempt: 'attempt ',
    missed: function (way, W) {
      return 'no slide preview stayed in the composer within ' + W.confirm + ' ms of ' + way;
    },
    seen: function (way, W) {
      return 'slide preview seen after ' + way + '; watching for ' + W.guard + ' ms that it stays';
    },
    lost: 'the slide preview went away (the page redrew the composer); next attempt',
  };
  var TEXT_WORDS = {
    late: 'the prompt showed late in the message box; not typing it again',
    before: 'the message box already holds the prompt; not typing it',
    attempt: 'prompt attempt ',
    missed: function (way, W) {
      return 'the message box did not keep the prompt within ' + W.confirm + ' ms of ' + way;
    },
    seen: function (way, W) {
      return 'prompt in the message box after ' + way + '; watching for ' + W.guard + ' ms that it stays';
    },
    lost: 'the message box changed again (the page put back a draft); next attempt',
  };

  /**
   * Runs the attempts of io.plan until io.shown() holds and stays. Before
   * each attempt (and again after its pause) a shown result already there
   * ends the run, so nothing is done twice. After an attempt,
   * confirmVerdict; after a success, guardVerdict, and a lost result moves
   * on to the next attempt. Every step goes to io.log, in the words given.
   * io: {plan, tryWay(way) (whether the way could be tried; may throw),
   * shown(), now(), sleep(ms), log(s)}. Resolves with {way, n, tries, late}:
   * way '' when nothing worked, late when the result showed only after its
   * attempt's time ran out (or before any attempt).
   */
  function tryLoop(io, W, words) {
    W = W || WAIT;
    var plan = io.plan || [];
    var i = 0;
    var tries = 0;
    var last = '';
    var log = io.log || function () {};
    function watch(verdict) {
      var start = io.now();
      var run = track(null, io.shown(), start);
      return new Promise(function (resolve) {
        (function look() {
          var v = verdict(run, start, io.now(), W);
          if (v !== 'wait') {
            resolve(v);
            return;
          }
          io.sleep(W.poll).then(function () {
            run = track(run, io.shown(), io.now());
            look();
          });
        })();
      });
    }
    function already() {
      log(last ? words.late : words.before);
      return { way: last, n: i, tries: tries, late: true };
    }
    function step() {
      var s = nextStep(plan, i, io.shown());
      if (s.act === 'done') return Promise.resolve(already());
      if (s.act === 'fallback') return Promise.resolve({ way: '', n: i, tries: tries, late: false });
      i++;
      return io.sleep(s.wait).then(function () {
        if (io.shown()) return already();
        log(words.attempt + s.n + ' of ' + plan.length + ': ' + s.way);
        var tried = false;
        try {
          tried = !!io.tryWay(s.way);
        } catch (e) {
          log(s.way + ' threw: ' + (e && e.message));
        }
        if (!tried) {
          log(s.way + ' is not possible here (nothing to use it on)');
          return step();
        }
        tries++;
        last = s.way;
        return watch(confirmVerdict).then(function (v) {
          if (v !== 'attached') {
            log(words.missed(s.way, W));
            return step();
          }
          log(words.seen(s.way, W));
          return watch(guardVerdict).then(function (g) {
            if (g === 'kept') return { way: s.way, n: s.n, tries: tries, late: false };
            log(words.lost);
            return step();
          });
        });
      });
    }
    return step();
  }

  /**
   * Runs the attempts of io.plan (attemptPlan) until a slide preview shows
   * and stays (tryLoop, io.shown: a new preview is in the composer now).
   * The slide is never attached twice. Resolves with {way, n, tries, late}:
   * way '' when nothing worked (the clipboard and the note come next).
   */
  function attachLoop(io, W) {
    return tryLoop(io, W, SLIDE_WORDS);
  }

  /**
   * Puts the prompt in the message box (copy mode): the attempts of io.plan
   * (textPlan) until the box shows exactly the prompt and keeps it (tryLoop,
   * io.shown: sameText of the box and the prompt). A box that already shows
   * it is left alone. A draft the page puts back during the watch is
   * replaced by the next attempt. Resolves as attachLoop.
   */
  function textLoop(io, W) {
    return tryLoop(io, W, TEXT_WORDS);
  }

  /** The keys to paste with, by platform. */
  function pasteKeys(platform) {
    return /mac|iphone|ipad|ipod/i.test(String(platform || '')) ? 'Cmd+V' : 'Ctrl+V';
  }

  /** The note's text when the slide went to the clipboard instead. */
  function noteText(platform) {
    return 'Press ' + pasteKeys(platform) + ' to attach the slide';
  }

  /**
   * The note's text when the prompt could not be put in the message box
   * (copy mode; the prompt is on the clipboard): with the slide attached, or
   * with the slide still to copy (the note's Copy the slide button).
   */
  function promptNoteText(platform, slideAttached) {
    var k = pasteKeys(platform);
    return slideAttached ? 'Press ' + k + ' to paste the prompt. The slide is attached' : 'Press ' + k + ' to paste the prompt, then click Copy the slide and press ' + k + ' again to attach it';
  }

  return {
    PROTOCOL: PROTOCOL,
    MSG_SLIDE: MSG_SLIDE,
    MSG_ACK: MSG_ACK,
    HASH_KEY: HASH_KEY,
    TOKEN_RE: TOKEN_RE,
    KEY_PREFIX: KEY_PREFIX,
    TTL_MS: TTL_MS,
    KEEP_MAX: KEEP_MAX,
    PNG_PREFIX: PNG_PREFIX,
    PNG_MAX: PNG_MAX,
    TEXT_MAX: TEXT_MAX,
    FILE_NAME: FILE_NAME,
    WAIT: WAIT,
    SELECTORS: SELECTORS,
    REMOVE_LABEL: REMOVE_LABEL,
    siteOf: siteOf,
    fromPage: fromPage,
    isPng: isPng,
    isText: isText,
    handOff: handOff,
    ack: ack,
    tokenFromHash: tokenFromHash,
    hashWithout: hashWithout,
    cleanAddress: cleanAddress,
    storageKey: storageKey,
    fresh: fresh,
    staleKeys: staleKeys,
    slideFrom: slideFrom,
    textFrom: textFrom,
    textKey: textKey,
    sameText: sameText,
    textPlan: textPlan,
    attachPlan: attachPlan,
    inputTakesPng: inputTakesPng,
    isPreview: isPreview,
    previewCount: previewCount,
    promptOf: promptOf,
    promptIn: promptIn,
    readyVerdict: readyVerdict,
    attemptPlan: attemptPlan,
    nextStep: nextStep,
    track: track,
    confirmVerdict: confirmVerdict,
    guardVerdict: guardVerdict,
    readyLoop: readyLoop,
    attachLoop: attachLoop,
    textLoop: textLoop,
    pasteKeys: pasteKeys,
    noteText: noteText,
    promptNoteText: promptNoteText,
  };
})();
