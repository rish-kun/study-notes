// Study notes helper, on chatgpt.com and claude.ai: attaches the slide the
// notes page handed over to the message box, so the reader only presses Send.
// The rules and every selector are in core.js (snHelper).
//
// - Does nothing unless the address ends with "#sn=<token>" (the notes page's
//   Ask adds it). The token goes out of the address at once, so a reload or a
//   copied address attaches nothing again.
// - Takes the slide out of storage (deleting it) and, meanwhile, waits until
//   the message box is ready: there, holding the prompt the link carries
//   ("?q="), and no change in the composer for a moment (snHelper.readyLoop),
//   at most WAIT.ready.
// - Then attaches the slide (snHelper.attachLoop): the page's own file input,
//   the same again after a pause, then a paste on the message box, then a
//   drop on it. An attempt counts only when the attachment's preview shows in
//   the composer and stays (SELECTORS[site].preview, snHelper.isPreview);
//   before every attempt a preview already there ends it, so the slide is
//   never attached twice. Every step is logged as "[Study notes helper] ...".
// - Copy mode (QA5): the prompt was too long for a link, so the address has
//   no "?q=" and the notes page handed over the prompt with the slide. ChatGPT
//   may have put back an old unsent draft in the message box. Once the box is
//   ready, the helper replaces whatever it holds with the prompt (putText:
//   select all, insertText; it counts only when the box shows exactly the
//   prompt and keeps it, snHelper.textLoop), then attaches the slide. With
//   a "?q=" prompt it never touches the text.
// - When none works, the slide goes to the clipboard and a small note says
//   "Press Cmd+V to attach the slide" (with a Copy button when the clipboard
//   could not be written). When the prompt could not be put in, the box is
//   left as it was, the prompt goes to the clipboard and the note says
//   "Press Cmd+V to paste the prompt" and how to attach the slide.
// - Never presses Send, never clicks, never sends anything anywhere.

(function () {
  'use strict';
  var H = snHelper;
  var site = H.siteOf(location.hostname);
  var token = site ? H.tokenFromHash(location.hash) : '';
  if (!token || window.top !== window) return;

  var hadPrompt = /[?&](?:q|prompt)=/.test(location.search);
  var prompt = H.promptOf(location.search);
  try {
    history.replaceState(history.state, '', H.cleanAddress(location));
  } catch (e) {
    /* the address keeps the token; the slide is still taken only once */
  }

  var S = H.SELECTORS[site];
  var platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
  var say = function (what) {
    try {
      console.info('[Study notes helper] ' + what);
    } catch (e) {
      /* no console */
    }
  };

  /* ------------------------------------------------------------ the page */

  function first(list) {
    for (var i = 0; i < list.length; i++) {
      var el = document.querySelector(list[i]);
      if (el) return el;
    }
    return null;
  }
  function editor() {
    return first(S.editor);
  }
  function composer() {
    var ed = editor();
    if (!ed) return null;
    for (var i = 0; i < S.composer.length; i++) {
      var c = ed.closest(S.composer[i]);
      if (c) return c;
    }
    return ed.parentElement;
  }
  function fileInput() {
    var box = composer();
    for (var i = 0; i < S.fileInput.length; i++) {
      var all = Array.prototype.filter.call(document.querySelectorAll(S.fileInput[i]), function (x) {
        return !x.disabled && H.inputTakesPng(x.getAttribute('accept'), x.hasAttribute('capture'));
      });
      if (!all.length) continue;
      var inBox = all.filter(function (x) {
        return box && box.contains(x);
      });
      return inBox[0] || all[0];
    }
    return null;
  }

  function sleep(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  function now() {
    return Date.now();
  }

  /**
   * Resolves with readyLoop's verdict: 'ready' (the box there, the link's
   * prompt in it, the composer quiet for WAIT.quiet), 'late' (a box, but not
   * settled within WAIT.ready: the attempts start anyway), 'none' (no box).
   * A change counts when it is inside the composer, or the composer itself
   * was replaced.
   */
  function ready() {
    say(hadPrompt ? 'waiting for the message box and the prompt from the link' : 'waiting for the message box');
    var lastChange = now();
    var box = null;
    var mo = new MutationObserver(function (records) {
      var b = composer();
      if (b !== box) {
        box = b;
        lastChange = now();
        return;
      }
      if (!b) return;
      for (var i = 0; i < records.length; i++) {
        if (b.contains(records[i].target)) {
          lastChange = now();
          return;
        }
      }
    });
    mo.observe(document, { childList: true, subtree: true, characterData: true });
    return H.readyLoop({
      now: now,
      sleep: sleep,
      editor: function () {
        return !!editor();
      },
      prompt: function () {
        return !hadPrompt || editorHasPrompt();
      },
      lastChange: function () {
        return lastChange;
      },
    }).then(function (r) {
      mo.disconnect();
      if (r.verdict === 'ready') say('message box ready after ' + r.ms + ' ms (' + (hadPrompt ? 'prompt in, ' : '') + 'quiet for ' + H.WAIT.quiet + ' ms)');
      else if (r.verdict === 'late') say('message box ' + (hadPrompt && !editorHasPrompt() ? 'without the prompt' : 'still changing') + ' after ' + r.ms + ' ms; trying anyway');
      else say('no message box after ' + r.ms + ' ms');
      return r.verdict;
    });
  }
  function editorHasPrompt() {
    var e = editor();
    return !!e && H.promptIn(e.textContent, prompt);
  }

  /* ---------------------------------------------- the prompt (copy mode) */

  /** What the message box shows, as text (its innerText keeps the line breaks; a textarea's value). */
  function editorText() {
    var ed = editor();
    if (!ed) return '';
    if (ed.tagName === 'TEXTAREA') return String(ed.value || '');
    return String(typeof ed.innerText === 'string' ? ed.innerText : ed.textContent || '');
  }

  /**
   * Replaces everything in the message box with text, as the browser's own
   * editing does it (the page's editor sees a normal text input): the box
   * focused, all of it selected (the editor told through selectionchange),
   * then insertText ('' deletes). Whether it took is for the watch to say.
   */
  function typeIn(text) {
    var ed = editor();
    if (!ed) return false;
    ed.focus();
    if (ed.tagName === 'TEXTAREA') ed.select();
    else {
      var sel = window.getSelection();
      var r = document.createRange();
      r.selectNodeContents(ed);
      sel.removeAllRanges();
      sel.addRange(r);
      document.dispatchEvent(new Event('selectionchange'));
    }
    if (text) document.execCommand('insertText', false, text);
    else document.execCommand('delete', false);
    return true;
  }

  /**
   * Puts the prompt in the message box in place of whatever it holds (a
   * draft the page put back included: the reader asked a new question), with
   * snHelper.textLoop. Resolves true when the box shows exactly the prompt.
   * When every attempt fails, the box is put back as it was before them.
   */
  function putText(text) {
    var before = editorText();
    var plan = H.textPlan({ editor: !!editor() });
    if (!H.sameText(before, text)) say((H.textKey(before) ? 'the message box holds ' + before.length + ' characters (an old draft); replacing them with the prompt' : 'putting the prompt in the empty message box') + ' (' + text.length + ' characters)');
    return H.textLoop({
      plan: plan,
      tryWay: function () {
        return typeIn(text);
      },
      shown: function () {
        return H.sameText(editorText(), text);
      },
      now: now,
      sleep: sleep,
      log: say,
    }).then(function (res) {
      if (res.way || res.late) {
        if (res.way) say('prompt in (' + res.way + '), on attempt ' + res.n);
        return true;
      }
      if (H.sameText(editorText(), before)) return false;
      try {
        typeIn(before);
      } catch (e) {
        /* checked below */
      }
      return sleep(H.WAIT.hold).then(function () {
        say(H.sameText(editorText(), before) ? 'the message box is put back as it was' : 'the message box could not be put back as it was');
        return false;
      });
    });
  }

  /* ----------------------------------------------------------- the slide */

  /** The stored entry for this token, waited for (the notes page makes the PNG after the click), then deleted. Null when it never came. */
  function takeSlide() {
    var key = H.storageKey(token);
    return new Promise(function (resolve) {
      var done = false;
      var timer = 0;
      function finish(entry) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try {
          chrome.storage.onChanged.removeListener(onChange);
          chrome.storage.local.remove(key);
        } catch (e) {
          /* the extension went away; the entry expires by itself */
        }
        resolve(entry || null);
      }
      function onChange(changes, area) {
        if (area === 'local' && changes[key] && changes[key].newValue) finish(changes[key].newValue);
      }
      try {
        chrome.storage.onChanged.addListener(onChange);
        chrome.storage.local.get(key).then(
          function (got) {
            if (got && got[key]) finish(got[key]);
          },
          function () {
            finish(null);
          },
        );
      } catch (e) {
        finish(null);
        return;
      }
      timer = setTimeout(function () {
        finish(null);
      }, H.WAIT.slide);
    });
  }

  function fileOf(png) {
    var bin = atob(png.slice(H.PNG_PREFIX.length));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new File([bytes], H.FILE_NAME, { type: 'image/png', lastModified: Date.now() });
  }

  function transfer(file) {
    var d = new DataTransfer();
    d.items.add(file);
    return d;
  }

  // The ways of attaching (snHelper.attachPlan gives the order). Each returns
  // whether it could be tried; the watch then says whether it worked.
  var WAYS = {
    // the page's own file input: its files set, then the change event its handler listens to
    input: function (file) {
      var input = fileInput();
      if (!input) return false;
      input.files = transfer(file).files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    },
    // a paste of the file (no text) on the message box
    paste: function (file) {
      var ed = editor();
      if (!ed) return false;
      ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: transfer(file), bubbles: true, cancelable: true, composed: true }));
      return true;
    },
    // a drop of the file on the message box, at its middle
    drop: function (file) {
      var at = editor() || composer();
      if (!at) return false;
      var r = at.getBoundingClientRect();
      var x = r.left + r.width / 2;
      var y = r.top + Math.min(r.height / 2, 16);
      var d = transfer(file);
      ['dragenter', 'dragover', 'drop'].forEach(function (type) {
        at.dispatchEvent(new DragEvent(type, { dataTransfer: d, bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y }));
      });
      return true;
    },
  };

  /** What the composer shows now, outside the message box, for snHelper.previewCount: every match of SELECTORS[site].preview, once. */
  function previewItems() {
    var box = composer();
    if (!box) return [];
    var ed = editor();
    var seen = [];
    var out = [];
    S.preview.forEach(function (sel) {
      var list;
      try {
        list = box.querySelectorAll(sel);
      } catch (e) {
        return; // a selector this browser does not know
      }
      for (var i = 0; i < list.length && i < 50; i++) {
        var el = list[i];
        if (seen.indexOf(el) !== -1 || (ed && ed.contains(el))) continue;
        seen.push(el);
        var r = el.getBoundingClientRect();
        out.push({
          tag: el.tagName,
          src: el.getAttribute('src') || '',
          label: [el.getAttribute('aria-label'), el.getAttribute('title'), el.getAttribute('alt')].filter(Boolean).join(' '),
          text: el.childElementCount === 0 ? String(el.textContent || '').slice(0, 200) : '',
          testid: el.getAttribute('data-testid') || '',
          shown: r.width > 0 && r.height > 0,
        });
      }
    });
    return out;
  }

  /** Attaches the file with snHelper.attachLoop; resolves with its result ({way, n, tries, late}, way '' when nothing worked). */
  function attach(file) {
    var base = H.previewCount(previewItems());
    if (base) say(base + ' preview sign(s) already in the composer; only new ones count');
    var plan = H.attemptPlan({ input: !!fileInput(), editor: !!editor(), composer: !!composer() });
    say('attempts: ' + (plan.length ? plan.map(function (p) { return p.way; }).join(', ') : 'none possible'));
    return H.attachLoop({
      plan: plan,
      tryWay: function (way) {
        return WAYS[way](file);
      },
      shown: function () {
        return H.previewCount(previewItems()) > base;
      },
      now: now,
      sleep: sleep,
      log: say,
    });
  }

  /* ------------------------------------------------------- the fallback */

  // A small note at the bottom right, in a closed shadow root with its own
  // styles (set through the style object, which no page policy blocks).
  // o: {msg, button (the Copy the slide button shown), pasteHides (a paste closes it)}.
  function note(o) {
    var dark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var c = dark
      ? { bg: '#1c1f23', ink: '#e9e6e0', muted: '#a5a199', rule: '#32373e', accent: '#80b6dc' }
      : { bg: '#ffffff', ink: '#1d1c1a', muted: '#5d5a53', rule: '#e0dcd2', accent: '#1f5f8b' };
    function el(tag, style, text) {
      var e = document.createElement(tag);
      Object.keys(style).forEach(function (k) {
        e.style[k] = style[k];
      });
      if (text) e.textContent = text;
      return e;
    }
    var font = '-apple-system, "SF Pro Text", "Inter", system-ui, "Segoe UI", Roboto, sans-serif';
    var host = document.createElement('study-notes-helper');
    host.style.setProperty('position', 'fixed', 'important');
    host.style.setProperty('right', '16px', 'important');
    host.style.setProperty('bottom', '16px', 'important');
    host.style.setProperty('z-index', '2147483647', 'important');
    var root = host.attachShadow({ mode: 'closed' });
    var box = el('div', { display: 'flex', alignItems: 'flex-start', gap: '12px', maxWidth: '320px', padding: '10px 12px', background: c.bg, color: c.ink, border: '1px solid ' + c.rule, borderRadius: '8px', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.18)', font: '13px/1.4 ' + font });
    box.setAttribute('role', 'status');
    var body = el('div', { flex: '1 1 auto', minWidth: '0' });
    var title = el('div', { color: c.muted, fontSize: '12px', marginBottom: '2px' }, 'Study notes helper');
    var msg = el('div', { fontWeight: '600' }, o.msg);
    var btn = { border: '1px solid ' + c.rule, borderRadius: '6px', background: 'transparent', color: c.ink, font: '600 12px/1 ' + font, height: '26px', padding: '0 10px', cursor: 'pointer' };
    var copyBtn = el('button', Object.assign({}, btn, { marginTop: '8px', color: c.accent }), 'Copy the slide');
    var close = el('button', Object.assign({}, btn, { padding: '0 8px' }), 'Close');
    copyBtn.type = 'button';
    if (!o.button) copyBtn.style.display = 'none';
    close.type = 'button';
    close.setAttribute('aria-label', 'Close the Study notes helper note');
    body.appendChild(title);
    body.appendChild(msg);
    body.appendChild(copyBtn);
    box.appendChild(body);
    box.appendChild(close);
    root.appendChild(box);
    (document.body || document.documentElement).appendChild(host);
    var gone = false;
    var pasteHides = o.pasteHides !== false;
    function hide() {
      if (gone) return;
      gone = true;
      document.removeEventListener('paste', onPaste, true);
      host.remove();
    }
    function onPaste() {
      if (pasteHides) setTimeout(hide, 800);
    }
    close.addEventListener('click', hide);
    document.addEventListener('paste', onPaste, true);
    setTimeout(hide, 120000);
    return {
      // the slide is on the clipboard now: the note says to paste it, and a paste closes it
      copied: function () {
        msg.textContent = H.noteText(platform);
        copyBtn.style.display = 'none';
        pasteHides = true;
      },
      onCopy: function (f) {
        copyBtn.addEventListener('click', f);
      },
    };
  }

  function writeClipboard(file) {
    try {
      return navigator.clipboard.write([new ClipboardItem({ 'image/png': file })]).then(
        function () {
          return true;
        },
        function () {
          return false;
        },
      );
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  function writeText(text) {
    try {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return false;
        },
      );
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  /** f now when this tab has the focus (the clipboard needs it), else when it gets it. */
  function whenFocused(f) {
    if (document.hasFocus()) f();
    else window.addEventListener('focus', f, { once: true });
  }

  /** The slide on the clipboard on the note's button; the note then says to paste it. */
  function copyButton(n, file) {
    var done = false;
    function copy() {
      if (done) return;
      writeClipboard(file).then(function (ok) {
        if (!ok || done) return;
        done = true;
        n.copied();
      });
    }
    n.onCopy(copy);
    return copy;
  }

  /** The slide on the clipboard and the note: now when this tab has the focus, else when it gets it; the note's button copies too. */
  function fallback(file) {
    var n = note({ msg: 'The slide could not be attached', button: true, pasteHides: true });
    whenFocused(copyButton(n, file));
  }

  /**
   * The prompt could not be put in the message box (copy mode): the prompt
   * on the clipboard (the notes page copied it too) and the note. With the
   * slide attached it only says to paste the prompt; else it says to paste
   * the prompt, then to copy the slide with its button and paste again (one
   * clipboard: the first paste must not close the note).
   */
  function promptFallback(file, text, slideAttached) {
    var n = note({ msg: H.promptNoteText(platform, slideAttached), button: !slideAttached, pasteHides: slideAttached });
    if (!slideAttached) copyButton(n, file);
    whenFocused(function () {
      writeText(text);
    });
  }

  /* ------------------------------------------------------------- run */

  Promise.all([takeSlide(), ready()]).then(function (got) {
    var png = H.slideFrom(got[0], site, Date.now());
    if (!png) {
      say(got[0] ? 'the slide is too old, or for the other assistant' : 'no slide arrived from the notes page');
      return;
    }
    // the prompt to put in: copy mode only (a "?q=" prompt is never touched)
    var text = hadPrompt ? '' : H.textFrom(got[0], site, Date.now());
    var file = fileOf(png);
    if (got[1] === 'none') {
      if (text) {
        say('no message box found; the prompt goes to the clipboard and the note asks for ' + H.pasteKeys(platform) + ', then the slide');
        promptFallback(file, text, false);
      } else {
        say('no message box found; the slide goes to the clipboard');
        fallback(file);
      }
      return;
    }
    return (text ? putText(text) : Promise.resolve(true)).then(function (textOk) {
      return attach(file).then(function (res) {
        var slideOk = !!res.way || res.late;
        if (res.way) say('slide attached (' + res.way + ')' + (res.late ? ', its preview showed late' : '') + ', on attempt ' + res.n);
        else if (res.late) say('nothing attached: a preview was already there');
        // a draft the page put back while the slide went in is replaced again
        var again = Promise.resolve(textOk);
        if (text && textOk && !H.sameText(editorText(), text)) {
          say('the message box changed while the slide was attached; putting the prompt in again');
          again = putText(text);
        }
        return again.then(function (ok) {
          if (text && !ok) {
            say('the prompt is not in the message box; it goes to the clipboard and the note asks for ' + H.pasteKeys(platform) + (slideOk ? '' : ', then the slide'));
            promptFallback(file, text, slideOk);
          } else if (!slideOk) {
            say('no attempt showed the slide preview; the slide goes to the clipboard and the note asks for ' + H.pasteKeys(platform));
            fallback(file);
          }
        });
      });
    });
  });
})();
