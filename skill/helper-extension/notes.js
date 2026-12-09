// Study notes helper, on the notes pages (and the site's home page): marks the
// page so it knows the helper is here, and keeps the slide the page hands
// over until the chat tab takes it. The rules are in core.js (snHelper).
//
// - Runs at document_start, before the page's own scripts, so the mark is
//   there when the page first looks.
// - Listens only to messages the page posts to its own window, of the one
//   type, with a good token and a PNG (snHelper.handOff). Nothing else is
//   read, and nothing is sent anywhere: the slide (and, in copy mode, the
//   prompt) goes into this extension's own storage, for at most three
//   minutes, and the page gets {ok, text} back.

(function () {
  'use strict';
  var H = snHelper;

  function mark() {
    var root = document.documentElement;
    if (!root) return false;
    root.setAttribute('data-sn-helper', String(H.PROTOCOL));
    try {
      root.setAttribute('data-sn-helper-version', chrome.runtime.getManifest().version);
    } catch (e) {
      /* the version is for people reading the page; the mark is enough */
    }
    return true;
  }
  if (!mark()) {
    var mo = new MutationObserver(function () {
      if (mark()) mo.disconnect();
    });
    mo.observe(document, { childList: true });
  }

  // a saved copy opened from a file has an opaque origin: '*' is then the only target, and it is this window
  var target = location.protocol === 'file:' ? '*' : location.origin;
  function reply(token, ok, text) {
    window.postMessage(H.ack(token, ok, text), target);
  }

  // drop what is too old (or too many), then keep the new slide
  function store(m) {
    var now = Date.now();
    var local = chrome.storage.local;
    return local
      .get(null)
      .then(function (all) {
        var old = H.staleKeys(all || {}, now);
        return old.length ? local.remove(old) : null;
      })
      .then(function () {
        var item = {};
        item[H.storageKey(m.token)] = { png: m.png, ai: m.ai, at: now, text: m.text };
        return local.set(item);
      });
  }

  window.addEventListener('message', function (e) {
    var m = H.handOff(e.data, { sameWindow: e.source === window, origin: e.origin, pageOrigin: location.origin, protocol: location.protocol });
    if (!m) return;
    var p;
    try {
      p = store(m);
    } catch (err) {
      // the extension was reloaded or removed since this page loaded
      p = Promise.reject(err);
    }
    p.then(
      function () {
        reply(m.token, true, m.text);
      },
      function () {
        reply(m.token, false, '');
      },
    );
  });
})();
