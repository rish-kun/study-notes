// Self-check of the Study notes helper (skill/helper-extension), plain node. Exit 1 on any failure.
// Runs core.js and notes.js in node:vm with small stand-ins for the browser, the start of chat.js
// (the token and the address), the waiting and retrying (readyLoop, attachLoop) on a made-up clock,
// chat.js whole on a made-up ChatGPT page (QA4: a file input that ignores the first change; QA5: copy
// mode, where the page shows an old draft and the helper puts the prompt in its place), and
// checks the manifest, the files, and that the notes app
// (template/web-app/src/lib/askCore.ts) speaks the same protocol. The parts that need ChatGPT's and
// Claude's real pages (the selectors, the ways of attaching) are browser checks 173 and 174 of
// references/UI_ACCEPTANCE.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { HELPER_ACK, HELPER_HASH, HELPER_PROTOCOL, HELPER_SLIDE, HELPER_TOKEN_LENGTH, helperToken, helperUrl, linkFor } from '../template/web-app/src/lib/askCore.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(HERE, '..', 'helper-extension');
const APP = path.join(HERE, '..', 'template', 'web-app');
let pass = 0;
let fail = 0;
const ok = (name: string, cond: boolean, info = '') => {
  if (cond) pass++;
  else {
    fail++;
    console.log(`FAIL  ${name}${info ? `\n      ${info}` : ''}`);
  }
};
const read = (f: string) => fs.readFileSync(path.join(DIR, f), 'utf8');
const flush = async (n = 6) => {
  for (let i = 0; i < n; i++) await new Promise((r) => setImmediate(r));
};

/* ------------------------------------------------------------ core.js */

const coreCtx: Record<string, unknown> = {};
vm.createContext(coreCtx);
vm.runInContext(read('core.js'), coreCtx, { filename: 'core.js' });
const H = coreCtx.snHelper as Record<string, any>;
ok('core.js defines snHelper and nothing else', !!H && Object.keys(coreCtx).join() === 'snHelper', Object.keys(coreCtx).join());

const PNG = 'data:image/png;base64,' + fs.readFileSync(path.join(DIR, 'icon-48.png')).toString('base64');
const TOKEN = helperToken([3, 141, 59, 26, 53, 89, 79, 32, 38, 46, 2, 71, 82, 8, 18, 28]);
const page = { sameWindow: true, origin: 'https://rish-kun.github.io', pageOrigin: 'https://rish-kun.github.io', protocol: 'https:' };
const msg = (over: Record<string, unknown> = {}) => ({ type: 'study-notes-helper/slide', v: 1, token: TOKEN, ai: 'chatgpt', png: PNG, ...over });

ok('siteOf: the two chat sites only', H.siteOf('chatgpt.com') === 'chatgpt' && H.siteOf('www.chatgpt.com') === 'chatgpt' && H.siteOf('claude.ai') === 'claude' && H.siteOf('CLAUDE.AI') === 'claude' && H.siteOf('chat.openai.com') === '' && H.siteOf('evil-chatgpt.com') === '' && H.siteOf('claude.ai.example.com') === '' && H.siteOf('') === '');

ok('isPng: a real PNG data URL', H.isPng(PNG));
ok('isPng: not a JPEG, not another prefix, not broken base64, not empty', !H.isPng('data:image/jpeg;base64,/9j/4AAQ') && !H.isPng(PNG.replace('data:image/png', 'data:image/gif')) && !H.isPng(PNG + '<') && !H.isPng('data:image/png;base64,') && !H.isPng(null) && !H.isPng(5));
ok('isPng: not a non-PNG under the PNG prefix', !H.isPng('data:image/png;base64,R0lGODlhAQABAAAAACw='));
ok('isPng: at most PNG_MAX characters', H.PNG_MAX === 8 * 1024 * 1024 && !H.isPng(PNG + 'A'.repeat(H.PNG_MAX)));

ok('handOff: the page\'s message is taken, with only token, ai, png and text (none in link mode)', JSON.stringify(H.handOff(msg(), page)) === JSON.stringify({ token: TOKEN, ai: 'chatgpt', png: PNG, text: '' }) && H.handOff(msg({ text: '' }), page)?.text === '');
{
  const long = 'Explain `x`\n\nText:\n' + '"'.repeat(3) + '\n' + 'word '.repeat(4000) + '\n' + '"'.repeat(3);
  ok('handOff: copy mode, the prompt comes with the slide, whole', H.handOff(msg({ text: long }), page)?.text === long && H.TEXT_MAX === 100000);
  ok('handOff: not a text that is not a string, or too long', H.handOff(msg({ text: 5 }), page) === null && H.handOff(msg({ text: null }), page) === null && H.handOff(msg({ text: ['a'] }), page) === null && H.handOff(msg({ text: 'a'.repeat(H.TEXT_MAX + 1) }), page) === null && !!H.handOff(msg({ text: 'a'.repeat(H.TEXT_MAX) }), page));
}
ok('handOff: Claude too', H.handOff(msg({ ai: 'claude' }), page)?.ai === 'claude');
ok('handOff: not from another window (a frame, another tab)', H.handOff(msg(), { ...page, sameWindow: false }) === null);
ok('handOff: not from another origin', H.handOff(msg(), { ...page, origin: 'https://evil.example' }) === null && H.handOff(msg(), { ...page, origin: 'null' }) === null);
ok('handOff: a saved copy from a file ("null" or "file://")', !!H.handOff(msg(), { sameWindow: true, origin: 'null', pageOrigin: 'file://', protocol: 'file:' }) && !!H.handOff(msg(), { sameWindow: true, origin: 'file://', pageOrigin: 'file://', protocol: 'file:' }));
ok('handOff: not another type or version', H.handOff(msg({ type: 'study-notes-helper/ack' }), page) === null && H.handOff(msg({ v: 2 }), page) === null && H.handOff(msg({ v: '1' }), page) === null);
ok('handOff: not a bad token', [undefined, '', 'short', 'a'.repeat(15), 'a'.repeat(65), TOKEN + '.', TOKEN.slice(0, 10) + '/' + TOKEN.slice(11), 7].every((t) => H.handOff(msg({ token: t }), page) === null));
ok('handOff: not another assistant', H.handOff(msg({ ai: 'gemini' }), page) === null && H.handOff(msg({ ai: undefined }), page) === null);
ok('handOff: not without a PNG', H.handOff(msg({ png: undefined }), page) === null && H.handOff(msg({ png: 'data:image/webp;base64,UklGR' }), page) === null);
ok('handOff: not a string or nothing', H.handOff('hi', page) === null && H.handOff(null, page) === null && H.handOff(undefined, page) === null && H.handOff(msg(), null) === null);
ok('ack: the reply shape', JSON.stringify(H.ack(TOKEN, 1)) === JSON.stringify({ type: 'study-notes-helper/ack', v: 1, token: TOKEN, ok: true, text: false }) && H.ack(TOKEN, 0).ok === false);
ok('ack: text says the prompt was kept too, only when stored', H.ack(TOKEN, true, 'Explain').text === true && H.ack(TOKEN, true, '').text === false && H.ack(TOKEN, false, 'Explain').text === false);

ok('tokenFromHash: alone, among others, or none', H.tokenFromHash('#sn=' + TOKEN) === TOKEN && H.tokenFromHash('#x=1&sn=' + TOKEN) === TOKEN && H.tokenFromHash('sn=' + TOKEN) === TOKEN && H.tokenFromHash('#sn=bad!') === '' && H.tokenFromHash('#snx=' + TOKEN) === '' && H.tokenFromHash('') === '' && H.tokenFromHash(undefined) === '');
ok('hashWithout: the token goes, the rest stays', H.hashWithout('#sn=' + TOKEN) === '' && H.hashWithout('#x=1&sn=' + TOKEN) === '#x=1' && H.hashWithout('#a&sn=' + TOKEN + '&b=2') === '#a&b=2' && H.hashWithout('') === '');
{
  const prompt = 'Explain this: a # b & c?\nThe attached image is the lecture slide this text is based on.';
  const u = new URL(helperUrl(linkFor('chatgpt', prompt), TOKEN));
  const clean = H.cleanAddress(u);
  ok('cleanAddress: the path and the prompt kept, the token gone', clean === '/?q=' + encodeURIComponent(prompt) && new URL(clean, 'https://chatgpt.com').searchParams.get('q') === prompt);
  const c = new URL(helperUrl(linkFor('claude', prompt), TOKEN));
  ok('cleanAddress: Claude\'s /new keeps its q', H.cleanAddress(c) === '/new?q=' + encodeURIComponent(prompt));
}

{
  const now = 1_800_000_000_000;
  ok('fresh: stored now, up to three minutes ago', H.fresh({ at: now }, now) && H.fresh({ at: now - H.TTL_MS }, now) && !H.fresh({ at: now - H.TTL_MS - 1 }, now) && H.TTL_MS === 180000);
  ok('fresh: not from the future, not without a time', !H.fresh({ at: now + 60001 }, now) && H.fresh({ at: now + 1000 }, now) && !H.fresh({}, now) && !H.fresh(null, now) && !H.fresh({ at: '1' }, now));
  const all = { 'sn:old': { at: now - H.TTL_MS - 5 }, 'sn:a': { at: now - 3000 }, 'sn:b': { at: now - 2000 }, 'sn:c': { at: now - 1000 }, other: { at: 0 }, 'sn:junk': 5 };
  ok('staleKeys: the expired, the broken, and the oldest so at most three wait once the new one is in', JSON.stringify(H.staleKeys(all, now)) === JSON.stringify(['sn:a', 'sn:junk', 'sn:old']), JSON.stringify(H.staleKeys(all, now)));
  ok('staleKeys: nothing to drop, and other keys are never touched', JSON.stringify(H.staleKeys({ 'sn:a': { at: now }, x: 1 }, now)) === '[]' && H.KEEP_MAX === 3);
  ok('slideFrom: the PNG for this site while fresh', H.slideFrom({ at: now, ai: 'claude', png: PNG }, 'claude', now) === PNG);
  ok('textFrom: the prompt kept with a good slide, else nothing', H.textFrom({ at: now, ai: 'chatgpt', png: PNG, text: 'Explain' }, 'chatgpt', now) === 'Explain' && H.textFrom({ at: now, ai: 'chatgpt', png: PNG }, 'chatgpt', now) === '' && H.textFrom({ at: now, ai: 'chatgpt', png: PNG, text: 7 }, 'chatgpt', now) === '' && H.textFrom({ at: now, ai: 'claude', png: PNG, text: 'Explain' }, 'chatgpt', now) === '' && H.textFrom({ at: now - H.TTL_MS - 1, ai: 'chatgpt', png: PNG, text: 'Explain' }, 'chatgpt', now) === '' && H.textFrom(null, 'chatgpt', now) === '');
  ok('slideFrom: nothing for the other site, too old, not a PNG, or nothing stored', H.slideFrom({ at: now, ai: 'claude', png: PNG }, 'chatgpt', now) === '' && H.slideFrom({ at: now - H.TTL_MS - 1, ai: 'claude', png: PNG }, 'claude', now) === '' && H.slideFrom({ at: now, ai: 'claude', png: 'x' }, 'claude', now) === '' && H.slideFrom(null, 'claude', now) === '');
}

ok('attachPlan: the file input, then a paste, then a drop', JSON.stringify(H.attachPlan({ input: true, editor: true, composer: true })) === '["input","paste","drop"]');
ok('attachPlan: without a file input, without an editor, without anything', JSON.stringify(H.attachPlan({ editor: true })) === '["paste","drop"]' && JSON.stringify(H.attachPlan({ composer: true })) === '["drop"]' && JSON.stringify(H.attachPlan({ input: true })) === '["input"]' && JSON.stringify(H.attachPlan({})) === '[]' && JSON.stringify(H.attachPlan(null)) === '[]');
ok('inputTakesPng: no accept, images, png, anything', H.inputTakesPng('', false) && H.inputTakesPng(null, false) && H.inputTakesPng('image/*', false) && H.inputTakesPng('image/png, image/jpeg', false) && H.inputTakesPng('.pdf,.png', false) && H.inputTakesPng('*/*', false));
ok('inputTakesPng: not a camera, not PDFs only', !H.inputTakesPng('image/*', true) && !H.inputTakesPng('.pdf', false) && !H.inputTakesPng('application/pdf,text/plain', false));
ok('isPreview: a shown picture at a blob: or data: address, or named for the slide', H.isPreview({ tag: 'IMG', src: 'blob:x/1f2e', shown: true }) && H.isPreview({ tag: 'img', src: 'data:image/webp;base64,UklG', shown: true }) && H.isPreview({ tag: 'IMG', src: '/files/x', label: 'lecture-slide(3).webp', shown: true }) && H.isPreview({ tag: 'IMG', src: '/files/x', label: 'Uploaded image', shown: true }));
ok('isPreview: a remove button, a thumbnail test id, a label naming the file', H.isPreview({ tag: 'BUTTON', label: 'Remove file 1: lecture-slide.png' }) && H.isPreview({ tag: 'BUTTON', label: 'Delete' }) && H.isPreview({ tag: 'DIV', testid: 'file-thumbnail' }) && H.isPreview({ tag: 'SPAN', text: 'Lecture-Slide.png' }));
ok('isPreview: not a picture with no size, not another picture, not a plain button, not the prompt\'s words', !H.isPreview({ tag: 'IMG', src: 'blob:x/1', shown: false }) && !H.isPreview({ tag: 'IMG', src: '/cdn/avatar.png', shown: true }) && !H.isPreview({ tag: 'BUTTON', label: 'Attach files' }) && !H.isPreview({ tag: 'P', text: 'The attached image is the lecture slide this text is based on.' }) && !H.isPreview(null) && !H.isPreview({}));
ok('previewCount: counts the matches only', H.previewCount([{ tag: 'IMG', src: 'blob:a', shown: true }, { tag: 'BUTTON', label: 'Remove file 1: lecture-slide.png' }, { tag: 'BUTTON', label: 'Send' }]) === 2 && H.previewCount([]) === 0 && H.previewCount(null) === 0);
{
  const prompt = 'This text is from my own course notes on Computer Architecture.\nTopic: Pipelined Hazards > `RegWrite` | the WB field\nThe attached image is the lecture slide this text is based on.';
  const search = new URL(helperUrl(linkFor('chatgpt', prompt), TOKEN)).search;
  ok('promptOf: the link\'s prompt comes back whole (ChatGPT q, Claude q, prompt)', H.promptOf(search) === prompt && H.promptOf(new URL(linkFor('claude', prompt)).search) === prompt && H.promptOf('?x=1&prompt=a%20b') === 'a b' && H.promptOf('?q=a+b') === 'a b');
  ok('promptOf: nothing without a prompt, or with a broken one', H.promptOf('') === '' && H.promptOf('?x=1') === '' && H.promptOf('?q=%E0%A4%A') === '' && H.promptOf(undefined) === '');
  ok('promptIn: the prompt as the editor renders it (paragraphs run together, marks changed)', H.promptIn(prompt.replace(/\n/g, ''), prompt) && H.promptIn('  ' + prompt.replace(/`/g, '').replace(/\n/g, '  ') + ' ', prompt));
  ok('promptIn: not an empty box, not another text, not only the placeholder', !H.promptIn('', prompt) && !H.promptIn('Ask ChatGPT', prompt) && !H.promptIn('This text is from my own', prompt));
  ok('promptIn: with no prompt known, any text counts', H.promptIn('hello', '') && !H.promptIn('  ', ''));
  ok('sameText: the prompt as the box shows it (paragraphs run together or split, spaces changed, zero width marks)', H.sameText(prompt.replace(/\n/g, ''), prompt) && H.sameText(prompt.replace(/\n/g, '\n\n') + '\n', prompt) && H.sameText(prompt.replace(/ /g, ' ').replace('T', '​T'), prompt) && H.sameText('', '') && H.textKey(' a \n b​ ') === 'ab');
  ok('sameText: not the prompt with an old draft before or after it, not a part, not a changed mark', !H.sameText('Old question' + prompt, prompt) && !H.sameText(prompt + 'Old question', prompt) && !H.sameText(prompt.slice(0, -5), prompt) && !H.sameText(prompt.replace(/`/g, ''), prompt) && !H.sameText('', prompt));
  ok('textPlan: select all and insertText, twice (the second after a pause); no paste; nothing without a box', JSON.stringify(H.textPlan({ editor: true })) === JSON.stringify([{ way: 'insert', wait: 0 }, { way: 'insert', wait: H.WAIT.retry }]) && JSON.stringify(H.textPlan({})) === '[]' && JSON.stringify(H.textPlan(null)) === '[]');
}
{
  const W = H.WAIT;
  const rv = (o: Record<string, unknown>) => H.readyVerdict({ start: 0, now: 0, editor: true, prompt: true, lastChange: 0, ...o });
  ok('readyVerdict: the box, the prompt and quiet for WAIT.quiet', rv({ now: W.quiet }) === 'ready' && rv({ now: W.quiet - 1 }) === 'wait' && rv({ now: 5000, lastChange: 5000 - W.quiet + 1 }) === 'wait' && rv({ now: 5000, lastChange: 5000 - W.quiet }) === 'ready');
  ok('readyVerdict: waits for the prompt and for the box', rv({ now: 5000, prompt: false }) === 'wait' && rv({ now: 5000, editor: false }) === 'wait');
  ok('readyVerdict: after WAIT.ready, late with a box, none without', rv({ now: W.ready, prompt: false }) === 'late' && rv({ now: W.ready, lastChange: W.ready }) === 'late' && rv({ now: W.ready, editor: false }) === 'none');
  ok('attemptPlan: the first way twice (the second time after a pause), then each other way once after a pause', JSON.stringify(H.attemptPlan({ input: true, editor: true, composer: true })) === JSON.stringify([{ way: 'input', wait: 0 }, { way: 'input', wait: W.retry }, { way: 'paste', wait: W.retry }, { way: 'drop', wait: W.retry }]));
  ok('attemptPlan: without a file input the paste goes twice; nothing possible, no attempt', JSON.stringify(H.attemptPlan({ editor: true }).map((a: { way: string }) => a.way)) === '["paste","paste","drop"]' && JSON.stringify(H.attemptPlan({})) === '[]');
  const plan = H.attemptPlan({ input: true, editor: true });
  ok('nextStep: a preview already there ends it; the plan in order; then the fallback', H.nextStep(plan, 0, true).act === 'done' && H.nextStep(plan, 2, true).act === 'done' && JSON.stringify(H.nextStep(plan, 1, false)) === JSON.stringify({ act: 'try', way: 'input', wait: W.retry, n: 2 }) && H.nextStep(plan, plan.length, false).act === 'fallback' && H.nextStep([], 0, false).act === 'fallback');
  const run = (present: boolean, since: number) => ({ present, since });
  ok('track: a new run when the preview appears or goes, the same run while it stays', H.track(null, true, 5).since === 5 && H.track(run(true, 5), true, 9).since === 5 && JSON.stringify(H.track(run(true, 5), false, 9)) === JSON.stringify(run(false, 9)));
  ok('confirmVerdict: attached only once the preview has stayed WAIT.hold', H.confirmVerdict(run(true, 100), 0, 100 + W.hold, W) === 'attached' && H.confirmVerdict(run(true, 100), 0, 100 + W.hold - 1, W) === 'wait');
  ok('confirmVerdict: failed without a preview after WAIT.confirm, or when it would not stay', H.confirmVerdict(run(false, 0), 0, W.confirm, W) === 'failed' && H.confirmVerdict(run(false, 0), 0, W.confirm - 1, W) === 'wait' && H.confirmVerdict(run(true, W.confirm - 10), 0, W.confirm, W) === 'wait' && H.confirmVerdict(run(true, W.confirm + 100), 0, W.confirm + W.hold, W) === 'failed');
  ok('guardVerdict: lost once gone WAIT.hold, kept after WAIT.guard', H.guardVerdict(run(false, 50), 0, 50 + W.hold, W) === 'lost' && H.guardVerdict(run(false, 50), 0, 50 + W.hold - 1, W) === 'wait' && H.guardVerdict(run(true, 0), 0, W.guard, W) === 'kept' && H.guardVerdict(run(true, 0), 0, W.guard - 1, W) === 'wait');
}

/* ---------------------------------- readyLoop and attachLoop, on a made-up clock */

async function readySim(o: { editorAt: number; promptAt?: number; changes?: number[]; needPrompt?: boolean }) {
  let t = 0;
  const changes = o.changes || [];
  const io = {
    now: () => t,
    sleep: (ms: number) => {
      t += ms;
      return Promise.resolve();
    },
    editor: () => t >= o.editorAt,
    prompt: () => !o.needPrompt || t >= (o.promptAt ?? Infinity),
    lastChange: () => changes.filter((c) => c <= t).reduce((a, b) => Math.max(a, b), 0),
  };
  return (await H.readyLoop(io)) as { verdict: string; ms: number };
}
{
  const W = H.WAIT;
  const a = await readySim({ editorAt: 1000, promptAt: 1500, changes: [1000, 1500, 1800], needPrompt: true });
  ok('readyLoop: ready once the prompt is in and the composer has been quiet for WAIT.quiet', a.verdict === 'ready' && a.ms >= 1800 + W.quiet && a.ms < 1800 + W.quiet + W.poll, JSON.stringify(a));
  const b = await readySim({ editorAt: 1000, promptAt: 1500, changes: [1000, 1500, 1500 + W.quiet - 100, 1500 + 2 * W.quiet - 200], needPrompt: true });
  ok('readyLoop: QA4, the composer redrawn just after the prompt came in: not ready before it settles again', b.verdict === 'ready' && b.ms >= 1500 + 3 * W.quiet - 200, JSON.stringify(b));
  const c = await readySim({ editorAt: 1000, needPrompt: true });
  ok('readyLoop: the prompt never comes: late at WAIT.ready (the attempts start anyway)', c.verdict === 'late' && c.ms >= W.ready && c.ms < W.ready + W.poll, JSON.stringify(c));
  const d = await readySim({ editorAt: Infinity });
  ok('readyLoop: no box: none at WAIT.ready', d.verdict === 'none' && d.ms >= W.ready, JSON.stringify(d));
  const e = await readySim({ editorAt: 0, needPrompt: true, promptAt: 0, changes: Array.from({ length: 200 }, (_, i) => i * 200) });
  ok('readyLoop: a composer that never stops changing: late at WAIT.ready', e.verdict === 'late', JSON.stringify(e));
  const f = await readySim({ editorAt: 800, changes: [800] });
  ok('readyLoop: copy mode (no prompt in the link): the box and quiet are enough', f.verdict === 'ready' && f.ms >= 800 + W.quiet && f.ms < 800 + W.quiet + W.poll, JSON.stringify(f));
}

type Try = { way: string; at: number };
async function attachSim(previewAt: (t: number, tries: Try[]) => boolean, o: { have?: Record<string, boolean>; can?: (way: string) => boolean } = {}) {
  let t = 0;
  const tries: Try[] = [];
  const logs: string[] = [];
  let twice = 0;
  const plan = H.attemptPlan(o.have || { input: true, editor: true, composer: true });
  const io = {
    plan,
    now: () => t,
    sleep: (ms: number) => {
      t += ms;
      return Promise.resolve();
    },
    shown: () => previewAt(t, tries),
    tryWay: (way: string) => {
      if (previewAt(t, tries)) twice++;
      if (o.can && !o.can(way)) return false;
      tries.push({ way, at: t });
      return true;
    },
    log: (m: string) => logs.push(m),
  };
  const res = (await H.attachLoop(io)) as { way: string; n: number; tries: number; late: boolean };
  return { res, tries, logs, t, twice, ways: tries.map((x) => x.way).join(',') };
}
{
  const W = H.WAIT;
  const after = (x: Try | undefined, t: number, from: number, to = Infinity) => !!x && t >= x.at + from && t < x.at + to;
  const one = await attachSim((t, tr) => after(tr[0], t, 200));
  ok('attachLoop: the file input works: one attempt, success after the hold and the guard', one.res.way === 'input' && one.res.n === 1 && one.ways === 'input' && !one.res.late && one.twice === 0, JSON.stringify(one));
  const qa4 = await attachSim((t, tr) => (tr.length === 1 && after(tr[0], t, 200, 500)) || after(tr[1], t, 200));
  ok('attachLoop: QA4, the preview shows and the page drops it: no success; the same way again after a pause works', qa4.res.way === 'input' && qa4.res.n === 2 && qa4.ways === 'input,input' && qa4.tries[1].at - qa4.tries[0].at >= W.confirm + W.retry && qa4.twice === 0, JSON.stringify(qa4));
  const paste = await attachSim((t, tr) => after(tr.find((x) => x.way === 'paste'), t, 300));
  ok('attachLoop: the input never shows a preview: input, input, then paste works', paste.res.way === 'paste' && paste.ways === 'input,input,paste' && paste.twice === 0, JSON.stringify(paste));
  const none = await attachSim(() => false);
  ok('attachLoop: nothing works: every attempt once, then way "" (the clipboard and the note)', none.res.way === '' && !none.res.late && none.ways === 'input,input,paste,drop' && none.t <= 20000, JSON.stringify(none));
  ok('attachLoop: every step is logged', none.logs.filter((l) => /^attempt \d of 4: /.test(l)).length === 4 && none.logs.filter((l) => l.startsWith('no slide preview stayed')).length === 4, JSON.stringify(none.logs));
  const late = await attachSim((t, tr) => after(tr[0], t, W.confirm + 500));
  ok('attachLoop: a preview that shows only after its window: not attached again, reported late', late.res.way === 'input' && late.res.late && late.ways === 'input' && late.twice === 0, JSON.stringify(late));
  const lost = await attachSim((t, tr) => (tr.length === 1 && after(tr[0], t, 200, 1500)) || after(tr[1], t, 200));
  ok('attachLoop: a preview that goes during the guard: the next attempt runs, once', lost.res.way === 'input' && lost.res.n === 2 && lost.ways === 'input,input' && lost.logs.some((l) => l.includes('went away')) && lost.twice === 0, JSON.stringify(lost));
  const before = await attachSim(() => true);
  ok('attachLoop: a preview there before any attempt: nothing attached', before.res.way === '' && before.res.late && before.tries.length === 0, JSON.stringify(before));
  const noInput = await attachSim((t, tr) => after(tr.find((x) => x.way === 'paste'), t, 100), { can: (w) => w !== 'input' });
  ok('attachLoop: a way with nothing to use it on is skipped at once, without the confirm wait', noInput.res.way === 'paste' && noInput.ways === 'paste' && noInput.tries[0].at === 2 * W.retry && noInput.logs.filter((l) => l.includes('not possible')).length === 2, JSON.stringify(noInput));
  const flicker = await attachSim((t, tr) => !!tr[0] && t >= tr[0].at + 200 && Math.floor(t / 300) % 2 === 0 && tr.length === 1);
  ok('attachLoop: a preview that keeps blinking never counts as attached by itself', flicker.res.way === '' || flicker.res.late, JSON.stringify(flicker.res));
}

// textLoop on a made-up clock: the box holds `box`; an insert replaces it with the prompt (or does
// what `insert` says); `page` may change the box at a time (a draft put back late).
async function textSim(o: { draft: string; insert?: (box: string, n: number) => string; page?: (t: number, box: string) => string }) {
  const prompt = 'Explain the `$2` register.\nText:\n' + '"'.repeat(3) + 'instructions' + '"'.repeat(3);
  let t = 0;
  let box = o.draft;
  let inserts = 0;
  const logs: string[] = [];
  const look = () => {
    if (o.page) box = o.page(t, box);
    return box;
  };
  const io = {
    plan: H.textPlan({ editor: true }),
    now: () => t,
    sleep: (ms: number) => {
      t += ms;
      return Promise.resolve();
    },
    shown: () => H.sameText(look(), prompt),
    tryWay: () => {
      inserts++;
      box = o.insert ? o.insert(box, inserts) : prompt;
      return true;
    },
    log: (m: string) => logs.push(m),
  };
  const res = (await H.textLoop(io)) as { way: string; n: number; tries: number; late: boolean };
  return { res, box: look(), prompt, inserts, logs, t };
}
{
  const W = H.WAIT;
  const draft = 'Old unsent question about `instructions`'.repeat(17);
  const qa5 = await textSim({ draft });
  ok('textLoop: QA5, an old draft in the box: one insert replaces it with the prompt, watched that it stays', qa5.res.way === 'insert' && qa5.res.n === 1 && qa5.inserts === 1 && qa5.box === qa5.prompt && qa5.logs[0] === 'prompt attempt 1 of 2: insert' && qa5.logs.some((l) => l.startsWith('prompt in the message box after insert; watching for ' + W.guard)), JSON.stringify(qa5.logs));
  const empty = await textSim({ draft: '' });
  ok('textLoop: an empty box: the prompt goes in once', empty.res.way === 'insert' && empty.inserts === 1 && empty.box === empty.prompt);
  let backAt = -1;
  const lateDraft = await textSim({ draft, page: (t, box) => (backAt < 0 && H.sameText(box, qa5.prompt) ? ((backAt = t + 1200), box) : t >= backAt && backAt > 0 && t < backAt + 1 + W.poll ? draft : box) });
  ok('textLoop: the page puts the old draft back during the watch: the next attempt replaces it again', lateDraft.res.way === 'insert' && lateDraft.res.n === 2 && lateDraft.inserts === 2 && lateDraft.box === lateDraft.prompt && lateDraft.logs.includes('the message box changed again (the page put back a draft); next attempt'), JSON.stringify(lateDraft.logs));
  const ignored = await textSim({ draft, insert: (box) => box });
  ok('textLoop: an insert the page ignores: two attempts, then way "" (the box left as it was)', ignored.res.way === '' && !ignored.res.late && ignored.inserts === 2 && ignored.box === draft && ignored.logs.filter((l) => l.startsWith('the message box did not keep the prompt within')).length === 2 && ignored.t <= 2 * (W.confirm + W.hold) + W.retry, JSON.stringify(ignored));
  const appended = await textSim({ draft, insert: (box) => box + qa5.prompt });
  ok('textLoop: an insert that adds to the draft instead of replacing it never counts', appended.res.way === '' && appended.inserts === 2);
  const there = await textSim({ draft: qa5.prompt.replace(/\n/g, '\n\n') });
  ok('textLoop: the box already shows the prompt: nothing typed', there.res.way === '' && there.res.late && there.inserts === 0 && there.logs[0] === 'the message box already holds the prompt; not typing it');
}
ok('the prompt note: paste the prompt (the slide attached), or paste it, then copy the slide and paste again', H.promptNoteText('MacIntel', true) === 'Press Cmd+V to paste the prompt. The slide is attached' && H.promptNoteText('MacIntel', false) === 'Press Cmd+V to paste the prompt, then click Copy the slide and press Cmd+V again to attach it' && H.promptNoteText('Win32', false) === 'Press Ctrl+V to paste the prompt, then click Copy the slide and press Ctrl+V again to attach it');
ok('the note: Cmd+V on a Mac, Ctrl+V elsewhere', H.noteText('MacIntel') === 'Press Cmd+V to attach the slide' && H.noteText('macOS') === 'Press Cmd+V to attach the slide' && H.noteText('Win32') === 'Press Ctrl+V to attach the slide' && H.noteText('Linux x86_64') === 'Press Ctrl+V to attach the slide' && H.noteText('') === 'Press Ctrl+V to attach the slide');
{
  const S = H.SELECTORS;
  const good = (l: unknown) => Array.isArray(l) && l.length > 0 && l.every((x) => typeof x === 'string' && x.length > 0);
  ok('SELECTORS: editor, composer, fileInput and preview lists for both sites, and nothing else', JSON.stringify(Object.keys(S).sort()) === '["chatgpt","claude"]' && ['chatgpt', 'claude'].every((k) => JSON.stringify(Object.keys(S[k]).sort()) === '["composer","editor","fileInput","preview"]' && good(S[k].editor) && good(S[k].composer) && good(S[k].fileInput) && good(S[k].preview)));
  ok('SELECTORS: ChatGPT\'s preview, as QA4 saw it (a slide picture at a local address in the composer, a remove control)', S.chatgpt.preview.includes('img[src^="blob:"]') && S.chatgpt.preview.some((x: string) => /remove/i.test(x)));
  const W = H.WAIT;
  ok('the waits: slide, ready, quiet, poll, confirm, hold, retry, guard', JSON.stringify(Object.keys(W)) === '["slide","ready","quiet","poll","confirm","hold","retry","guard"]' && Object.values(W).every((v) => typeof v === 'number' && v > 0) && W.slide <= H.TTL_MS);
  ok('the waits: quiet 300 to 500 ms, a hold shorter than the confirm window, polls shorter than both', W.quiet >= 300 && W.quiet <= 500 && W.hold < W.confirm && W.poll < W.quiet && W.poll < W.hold && W.ready >= 10000);
  const worst = H.attemptPlan({ input: true, editor: true, composer: true }).reduce((t: number, a: { wait: number }) => t + a.wait + W.confirm + W.hold, 0);
  ok('the waits: every attempt failing still ends in the note within 20 seconds of the box being ready', worst <= 20000, String(worst));
  ok('the file name', H.FILE_NAME === 'lecture-slide.png');
}

/* ------------------------------------------------- the app's side agrees */

ok('protocol: the app and the helper use the same version, types and fragment name', H.PROTOCOL === HELPER_PROTOCOL && H.MSG_SLIDE === HELPER_SLIDE && H.MSG_ACK === HELPER_ACK && H.HASH_KEY === HELPER_HASH);
{
  const t = helperToken(Array.from({ length: 16 }, (_, i) => (i * 37 + 11) & 255));
  ok('protocol: an app token passes the helper\'s rule and comes back out of the link', t.length === HELPER_TOKEN_LENGTH && H.TOKEN_RE.test(t) && H.tokenFromHash(new URL(helperUrl(linkFor('claude', 'x'), t)).hash) === t);
  const ask = fs.readFileSync(path.join(APP, 'src', 'lib', 'ask.ts'), 'utf8');
  ok('protocol: ask.ts posts the message the helper takes (text: the prompt in copy mode, else empty)', ask.includes('window.postMessage({ type: HELPER_SLIDE, v: HELPER_PROTOCOL, token, ai, png, text }, target)') && !!H.handOff({ type: HELPER_SLIDE, v: HELPER_PROTOCOL, token: t, ai: 'claude', png: PNG, text: '' }, page) && H.handOff({ type: HELPER_SLIDE, v: HELPER_PROTOCOL, token: t, ai: 'claude', png: PNG, text: 'Explain' }, page)?.text === 'Explain');
  ok('protocol: ask.ts takes the helper\'s answer (its type, version and token)', ask.includes('d.type !== HELPER_ACK || d.v !== HELPER_PROTOCOL || d.token !== token') && ask.includes("settle(d.ok === true ? '' : NO_ANSWER)"));
  ok('protocol: ask.ts hands the prompt over in copy mode only, and reads the answer\'s text', ask.includes('return a.attach === \'helper\' ? handOff(a, ai, a.prompt, took) : a;') && ask.includes("if (a.attach === 'helper') return handOff(a, ai);") && ask.includes('if (took && d.ok === true && d.text === true) took.text = true;'));
  const prefs = fs.readFileSync(path.join(APP, 'src', 'lib', 'askPrefs.ts'), 'utf8');
  ok('protocol: askPrefs.ts reads the mark notes.js sets', prefs.includes("getAttribute('data-sn-helper')") && read('notes.js').includes("setAttribute('data-sn-helper', String(H.PROTOCOL))"));
}

/* ------------------------------------------------------------ notes.js */

async function notesRun(opts: { protocol?: string; origin?: string; stored?: Record<string, unknown>; failSet?: boolean; dead?: boolean } = {}) {
  const protocol = opts.protocol || 'http:';
  const origin = opts.origin || 'http://127.0.0.1:8765';
  const attrs: Record<string, string> = {};
  const store: Record<string, unknown> = { ...(opts.stored || {}) };
  const posted: { msg: any; target: string }[] = [];
  const listeners: ((e: unknown) => void)[] = [];
  const calls: string[] = [];
  const win: Record<string, unknown> = {
    addEventListener: (t: string, f: (e: unknown) => void) => {
      if (t === 'message') listeners.push(f);
    },
    postMessage: (m: unknown, target: string) => posted.push({ msg: JSON.parse(JSON.stringify(m)), target }),
  };
  const local = {
    get: (k: unknown) => {
      if (opts.dead) throw new Error('Extension context invalidated.');
      calls.push('get');
      return Promise.resolve(k === null ? { ...store } : {});
    },
    remove: (keys: string[]) => {
      calls.push('remove ' + keys.join(','));
      keys.forEach((k) => delete store[k]);
      return Promise.resolve();
    },
    set: (item: Record<string, unknown>) => {
      calls.push('set ' + Object.keys(item).join(','));
      if (opts.failSet) return Promise.reject(new Error('QUOTA_BYTES quota exceeded'));
      Object.assign(store, item);
      return Promise.resolve();
    },
  };
  const ctx: Record<string, unknown> = {
    window: win,
    location: { protocol, origin: protocol === 'file:' ? 'file://' : origin },
    document: { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = String(v)) } },
    chrome: { runtime: { getManifest: () => ({ version: '1.0.0' }) }, storage: { local } },
    Promise,
    Date,
  };
  vm.createContext(ctx);
  vm.runInContext(read('core.js'), ctx);
  vm.runInContext(read('notes.js'), ctx);
  const send = async (data: unknown, from: { source?: unknown; origin?: string } = {}) => {
    listeners.forEach((f) => f({ data, source: 'source' in from ? from.source : win, origin: from.origin || (protocol === 'file:' ? 'null' : origin) }));
    await flush();
  };
  return { attrs, store, posted, calls, send, win, listeners };
}

{
  const n = await notesRun();
  ok('notes.js: marks the page with the protocol and the version', n.attrs['data-sn-helper'] === '1' && n.attrs['data-sn-helper-version'] === '1.0.0');
  ok('notes.js: one message listener, nothing read or stored before a message', n.listeners.length === 1 && n.calls.length === 0 && n.posted.length === 0);
  const before = Date.now();
  await n.send(msg({ ai: 'claude' }));
  const entry = n.store['sn:' + TOKEN] as { png: string; ai: string; at: number } | undefined;
  ok('notes.js: a good message is stored under sn:<token> with its time', !!entry && entry.png === PNG && entry.ai === 'claude' && entry.at >= before && entry.at <= Date.now(), JSON.stringify(n.calls));
  ok('notes.js: and answered ok, to this origin only', n.posted.length === 1 && JSON.stringify(n.posted[0].msg) === JSON.stringify({ type: HELPER_ACK, v: 1, token: TOKEN, ok: true, text: false }) && n.posted[0].target === 'http://127.0.0.1:8765');
  const count = Object.keys(n.store).length;
  await n.send(msg({ token: helperToken(new Array(16).fill(9)) }), { source: {} });
  await n.send(msg({ token: helperToken(new Array(16).fill(8)) }), { origin: 'https://evil.example' });
  await n.send(msg({ token: helperToken(new Array(16).fill(7)), png: 'data:image/png;base64,AAAA' }));
  await n.send({ type: HELPER_ACK, v: 1, token: TOKEN, ok: true });
  await n.send('hello');
  ok('notes.js: another window, another origin, a non-PNG, its own answer, any other message: nothing stored, no answer', Object.keys(n.store).length === count && n.posted.length === 1);
}
{
  const n = await notesRun();
  const prompt = 'Explain this long passage\n' + 'word '.repeat(3000);
  await n.send(msg({ text: prompt }));
  const entry = n.store['sn:' + TOKEN] as { png: string; text: string } | undefined;
  ok('notes.js: copy mode, the prompt is kept with the slide, and the answer says so', !!entry && entry.png === PNG && entry.text === prompt && n.posted.length === 1 && n.posted[0].msg.ok === true && n.posted[0].msg.text === true);
  const bad = await notesRun();
  await bad.send(msg({ text: 42 }));
  ok('notes.js: a text that is not a string: nothing stored, no answer', Object.keys(bad.store).length === 0 && bad.posted.length === 0);
}
{
  const now = Date.now();
  const n = await notesRun({ stored: { 'sn:old': { at: now - 200000, png: 'x' }, 'sn:a': { at: now - 3000 }, 'sn:b': { at: now - 2000 }, 'sn:c': { at: now - 1000 }, unrelated: 1 } });
  await n.send(msg());
  ok('notes.js: the expired and the oldest go before the new slide is stored, other keys stay', JSON.stringify(Object.keys(n.store).sort()) === JSON.stringify(['sn:' + TOKEN, 'sn:b', 'sn:c', 'unrelated'].sort()), JSON.stringify(Object.keys(n.store)));
}
{
  const n = await notesRun({ failSet: true });
  await n.send(msg());
  ok('notes.js: storage full: answered not ok', n.posted.length === 1 && n.posted[0].msg.ok === false && n.posted[0].msg.token === TOKEN);
  const d = await notesRun({ dead: true });
  await d.send(msg());
  ok('notes.js: the extension reloaded since the page loaded: answered not ok, no throw', d.posted.length === 1 && d.posted[0].msg.ok === false);
  const f = await notesRun({ protocol: 'file:' });
  await f.send(msg());
  ok('notes.js: a saved copy from a file: stored, answered to "*" (its own window)', !!f.store['sn:' + TOKEN] && f.posted.length === 1 && f.posted[0].target === '*' && f.posted[0].msg.ok === true);
}

/* ------------------------------------------------- chat.js, its start */

function chatRun(href: string, stored: Record<string, unknown> = {}) {
  const u = new URL(href);
  const replaced: string[] = [];
  const calls: string[] = [];
  const store = { ...stored };
  const timers: number[] = [];
  const logs: string[] = [];
  const win: Record<string, unknown> = {};
  win.top = win;
  const ctx: Record<string, unknown> = {
    window: win,
    location: { hostname: u.hostname, hash: u.hash, pathname: u.pathname, search: u.search },
    history: { state: null, replaceState: (_s: unknown, _t: string, url: string) => replaced.push(url) },
    navigator: { platform: 'MacIntel' },
    document: { querySelector: () => null, querySelectorAll: () => [], body: null, documentElement: {}, hasFocus: () => true },
    MutationObserver: class {
      observe() {}
      disconnect() {}
    },
    setTimeout: (_f: unknown, ms: number) => timers.push(ms),
    clearTimeout: () => {},
    console: { info: (m: string) => logs.push(m) },
    chrome: {
      storage: {
        local: {
          get: (k: string) => {
            calls.push('get ' + k);
            return Promise.resolve(k in store ? { [k]: store[k] } : {});
          },
          remove: (k: string) => {
            calls.push('remove ' + k);
            delete store[k];
            return Promise.resolve();
          },
        },
        onChanged: { addListener: () => calls.push('listen'), removeListener: () => calls.push('unlisten') },
      },
    },
    Promise,
    Date,
  };
  win.window = win;
  Object.assign(win, ctx);
  vm.createContext(win);
  vm.runInContext(read('core.js'), win);
  vm.runInContext(read('chat.js'), win);
  return { replaced, calls, store, timers, logs };
}

{
  const prompt = 'Explain x\nThe attached image is the lecture slide this text is based on.';
  const plain = chatRun(linkFor('chatgpt', prompt));
  ok('chat.js: without a token it does nothing (no address change, no storage)', plain.replaced.length === 0 && plain.calls.length === 0);
  const other = chatRun('https://example.com/#sn=' + TOKEN);
  ok('chat.js: not on another site', other.replaced.length === 0 && other.calls.length === 0);
  const url = helperUrl(linkFor('chatgpt', prompt), TOKEN);
  const c = chatRun(url, { ['sn:' + TOKEN]: { at: Date.now(), ai: 'chatgpt', png: PNG } });
  await flush();
  ok('chat.js: the token leaves the address at once, the prompt stays', c.replaced.length === 1 && c.replaced[0] === '/?q=' + encodeURIComponent(prompt), JSON.stringify(c.replaced));
  ok('chat.js: the slide is read for its token and deleted from storage', c.calls.includes('get sn:' + TOKEN) && c.calls.includes('remove sn:' + TOKEN) && !('sn:' + TOKEN in c.store), JSON.stringify(c.calls));
  ok('chat.js: it waits for the slide and looks for the message box, with the waits of core.js', c.timers.includes(H.WAIT.slide) && c.timers.includes(H.WAIT.poll), JSON.stringify(c.timers));
  ok('chat.js: it logs that it waits for the box and the prompt, with the prefix', c.logs.includes('[Study notes helper] waiting for the message box and the prompt from the link'), JSON.stringify(c.logs));
  const k = chatRun(helperUrl(linkFor('claude', prompt), TOKEN));
  await flush();
  ok('chat.js: on Claude, nothing stored yet: it listens for the slide and deletes nothing it has not read', k.replaced[0] === '/new?q=' + encodeURIComponent(prompt) && k.calls.includes('listen') && k.calls.includes('get sn:' + TOKEN) && !k.calls.some((x) => x.startsWith('remove')));
}

/* ------------------------- chat.js whole, on a made-up ChatGPT page and clock */

// The page: the message box appears at editorAt, the link's prompt is typed in
// at promptAt, and the file input's handler takes a file only from wiredAt on
// (QA4: before that a change does nothing). A taken file shows a blob: picture
// in the composer 200 ms later. Timers run on a virtual clock.
// Copy mode (o.copy): no "?q=" in the address, the stored entry carries the prompt, and the page puts
// an old draft (o.draft) in the box at draftAt. document.execCommand('insertText') does what
// o.insert says with the box and the text (default: replaces everything, as with all selected);
// o.draftBack: the page puts the draft back that long after the first insert.
async function chatPage(o: { editorAt: number; promptAt: number; wiredAt: number; dropAt?: number; copy?: boolean; draft?: string; draftAt?: number; insert?: (box: string, text: string) => string; draftBack?: number }) {
  let now = 1_800_000_000_000;
  const t0 = now;
  const queue: { at: number; f: () => void; id: number }[] = [];
  let ids = 0;
  const logs: string[] = [];
  const prompt = 'This text is from my own course notes on Computer Architecture.\nThe attached image is the lecture slide this text is based on.';
  const url = new URL(o.copy ? helperUrl('https://chatgpt.com/', TOKEN) : helperUrl(linkFor('chatgpt', prompt), TOKEN));
  let box = '';
  const execs: string[] = [];
  const wrote: string[] = [];
  const made: any[] = [];
  let backDone = false;
  const previews: Record<string, unknown>[] = [];
  let changes = 0;
  let noteShown = false;
  let copied = 0;
  const rect = (w: number) => ({ width: w, height: w, left: 0, top: 0 });
  const generic = (): any => {
    const el: any = { style: { setProperty() {} }, setAttribute() {}, appendChild() {}, addEventListener() {}, remove() {}, attachShadow: () => generic() };
    made.push(el);
    return el;
  };
  const form: any = {
    tagName: 'FORM',
    contains: (x: unknown) => x === editor || x === input || previews.includes(x as Record<string, unknown>),
    querySelectorAll: (sel: string) => (sel === 'img[src^="blob:"]' ? previews.slice() : []),
  };
  const editor: any = {
    tagName: 'DIV',
    get textContent() {
      return box.replace(/\n/g, '');
    },
    get innerText() {
      return box;
    },
    focus() {},
    closest: (sel: string) => (sel === 'form' ? form : null),
    contains: () => false,
    getBoundingClientRect: () => rect(600),
    dispatchEvent: () => true,
  };
  const input: any = {
    tagName: 'INPUT',
    disabled: false,
    files: null,
    getAttribute: (k: string) => (k === 'accept' ? 'image/*' : null),
    hasAttribute: () => false,
    dispatchEvent: (e: { type: string }) => {
      if (e.type !== 'change') return true;
      changes++;
      if (now - t0 < o.wiredAt || !input.files) return true;
      later(200, () => {
        const img = { tagName: 'IMG', childElementCount: 0, textContent: '', getAttribute: (k: string) => (k === 'src' ? 'blob:x/slide' : k === 'alt' ? 'lecture-slide.webp' : null), getBoundingClientRect: () => rect(120) };
        previews.push(img);
        if (o.dropAt !== undefined) later(o.dropAt, () => previews.splice(previews.indexOf(img), 1));
      });
      return true;
    },
  };
  function later(ms: number, f: () => void) {
    queue.push({ at: now + ms, f, id: ++ids });
    return ids;
  }
  if (o.copy) later(o.draftAt ?? o.editorAt, () => (box = o.draft || ''));
  else later(o.promptAt, () => (box = prompt));
  const win: any = {};
  win.top = win;
  Object.assign(win, {
    window: win,
    location: { hostname: url.hostname, hash: url.hash, pathname: url.pathname, search: url.search },
    history: { state: null, replaceState() {} },
    navigator: { platform: 'MacIntel', clipboard: { write: () => ((copied++), Promise.resolve()), writeText: (t: string) => (wrote.push(t), Promise.resolve()) } },
    getSelection: () => ({ removeAllRanges() {}, addRange() {} }),
    document: {
      querySelector: (sel: string) => (sel === '#prompt-textarea[contenteditable="true"]' && now - t0 >= o.editorAt ? editor : null),
      querySelectorAll: (sel: string) => (sel === 'form input[type="file"]' && now - t0 >= o.editorAt ? [input] : []),
      createElement: () => {
        noteShown = true;
        return generic();
      },
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent: () => true,
      createRange: () => ({ selectNodeContents() {} }),
      execCommand: (cmd: string, _ui: boolean, text?: string) => {
        execs.push(cmd);
        if (cmd === 'insertText') box = o.insert ? o.insert(box, text || '') : text || '';
        if (cmd === 'delete') box = '';
        if (cmd === 'insertText' && o.draftBack !== undefined && !backDone) {
          backDone = true;
          later(o.draftBack, () => (box = o.draft || ''));
        }
        return true;
      },
      body: generic(),
      documentElement: generic(),
      hasFocus: () => true,
    },
    addEventListener() {},
    MutationObserver: class {
      observe() {}
      disconnect() {}
    },
    setTimeout: (f: () => void, ms: number) => later(ms || 0, f),
    clearTimeout: (id: number) => {
      const i = queue.findIndex((q) => q.id === id);
      if (i >= 0) queue.splice(i, 1);
    },
    console: { info: (m: string) => logs.push(m.replace('[Study notes helper] ', '')) },
    chrome: {
      storage: {
        local: { get: (k: string) => Promise.resolve({ [k]: { at: now, ai: 'chatgpt', png: PNG, text: o.copy ? prompt : '' } }), remove: () => Promise.resolve() },
        onChanged: { addListener() {}, removeListener() {} },
      },
    },
    DataTransfer: class {
      files: unknown[] = [];
      items = { add: (f: unknown) => this.files.push(f) };
    },
    File: class {
      name: string;
      constructor(_bits: unknown[], name: string) {
        this.name = name;
      }
    },
    ClipboardItem: class {},
    Event: class {
      type: string;
      constructor(type: string) {
        this.type = type;
      }
    },
    ClipboardEvent: class {
      type: string;
      constructor(type: string) {
        this.type = type;
      }
    },
    DragEvent: class {
      type: string;
      constructor(type: string) {
        this.type = type;
      }
    },
    atob: (s: string) => Buffer.from(s, 'base64').toString('binary'),
    Uint8Array,
    Promise,
    Date: { now: () => now },
  });
  vm.createContext(win);
  vm.runInContext(read('core.js'), win);
  vm.runInContext(read('chat.js'), win);
  for (let guard = 0; guard < 5000; guard++) {
    await flush(3);
    if (!queue.length) break;
    queue.sort((a, b) => a.at - b.at || a.id - b.id);
    const next = queue.shift()!;
    now = Math.max(now, next.at);
    next.f();
  }
  const notes = made.map((e) => e.textContent).filter((x) => typeof x === 'string' && x.startsWith('Press '));
  return { logs, previews: previews.length, changes, noteShown, copied, ms: now - t0, box, prompt, execs, wrote, notes };
}
{
  const good = await chatPage({ editorAt: 300, promptAt: 900, wiredAt: 0 });
  ok('chat.js on a page: waits for the prompt and quiet, attaches by the file input once, no note', good.logs.includes('slide attached (input), on attempt 1') && good.changes === 1 && good.previews === 1 && !good.noteShown, JSON.stringify(good));
  ok('chat.js on a page: logs each step with its prefix (ready, the attempts, the result)', good.logs.some((l) => l.startsWith('message box ready after ')) && good.logs.some((l) => l.startsWith('attempts: input, input, ')) && good.logs.includes('attempt 1 of 4: input'), JSON.stringify(good.logs));
  const qa4 = await chatPage({ editorAt: 300, promptAt: 900, wiredAt: 2500 });
  ok('chat.js on a page: QA4, the first change ignored: no false success, the retry attaches, one picture, no note', qa4.logs.includes('slide attached (input), on attempt 2') && !qa4.logs.includes('slide attached (input), on attempt 1') && qa4.changes === 2 && qa4.previews === 1 && !qa4.noteShown, JSON.stringify(qa4.logs));
  const dropped = await chatPage({ editorAt: 300, promptAt: 900, wiredAt: 0, dropAt: 300 });
  ok('chat.js on a page: a preview the page drops at once is not a success', !dropped.logs.some((l) => l.startsWith('slide attached')) && dropped.noteShown, JSON.stringify(dropped.logs));
  const dead = await chatPage({ editorAt: 300, promptAt: 900, wiredAt: Infinity });
  ok('chat.js on a page: nothing works: the clipboard and the note, with the log line', dead.noteShown && dead.copied === 1 && dead.logs.some((l) => l.startsWith('no attempt showed the slide preview; the slide goes to the clipboard and the note asks for Cmd+V')) && dead.changes === 2, JSON.stringify(dead.logs));
  const noBox = await chatPage({ editorAt: Infinity, promptAt: 0, wiredAt: 0 });
  ok('chat.js on a page: no message box: the clipboard and the note', noBox.noteShown && noBox.logs.includes('no message box found; the slide goes to the clipboard'), JSON.stringify(noBox.logs));
  ok('chat.js on a page: link mode never touches the text ("?q=" typed it in)', good.execs.length === 0 && qa4.execs.length === 0 && dead.execs.length === 0 && good.box === good.prompt && dead.wrote.length === 0);
}
{
  // QA5: copy mode, ChatGPT puts back a 687 character draft from another question
  const draft = ('This text is from my own course notes. Topic: Data Hazards. Surrounding text: "instructions that all use register `$2`." ').repeat(6).slice(0, 687);
  const qa5 = await chatPage({ editorAt: 300, promptAt: 0, wiredAt: 0, copy: true, draft });
  ok('chat.js on a page: QA5, copy mode with an old draft: the box holds exactly the prompt, one slide, no note, nothing sent', qa5.box === qa5.prompt && qa5.previews === 1 && qa5.changes === 1 && !qa5.noteShown && qa5.wrote.length === 0 && JSON.stringify(qa5.execs) === '["insertText"]', JSON.stringify(qa5));
  ok('chat.js on a page: QA5, the steps logged: the draft replaced, the prompt in, then the slide', qa5.logs.includes('the message box holds 687 characters (an old draft); replacing them with the prompt (' + qa5.prompt.length + ' characters)') && qa5.logs.includes('prompt in (insert), on attempt 1') && qa5.logs.indexOf('prompt in (insert), on attempt 1') < qa5.logs.indexOf('attempt 1 of 4: input') && qa5.logs.includes('slide attached (input), on attempt 1'), JSON.stringify(qa5.logs));
  const lateRestore = await chatPage({ editorAt: 300, promptAt: 0, wiredAt: 0, copy: true, draft, draftAt: 700 });
  ok('chat.js on a page: the draft arrives just after the box looked ready, over the first insert: the second insert replaces it', lateRestore.box === lateRestore.prompt && lateRestore.execs.length === 2 && lateRestore.logs.includes('prompt in (insert), on attempt 2') && lateRestore.previews === 1 && !lateRestore.noteShown, JSON.stringify(lateRestore.logs));
  const clean = await chatPage({ editorAt: 300, promptAt: 0, wiredAt: 0, copy: true });
  ok('chat.js on a page: QA5 retest, copy mode with an empty box: the prompt and the slide, no note', clean.box === clean.prompt && clean.previews === 1 && !clean.noteShown && clean.logs.includes('putting the prompt in the empty message box (' + clean.prompt.length + ' characters)'), JSON.stringify(clean.logs));
  const back = await chatPage({ editorAt: 300, promptAt: 0, wiredAt: 0, copy: true, draft, draftBack: 1500 });
  ok('chat.js on a page: the page puts the draft back after the insert: replaced again, the prompt stays, one slide', back.box === back.prompt && back.previews === 1 && !back.noteShown && back.execs.length === 2 && back.logs.includes('the message box changed again (the page put back a draft); next attempt'), JSON.stringify(back.logs));
  const during = await chatPage({ editorAt: 300, promptAt: 0, wiredAt: 0, copy: true, draft, draftBack: 5000 });
  ok('chat.js on a page: the draft comes back while the slide is attached: the prompt goes in again', during.box === during.prompt && during.previews === 1 && !during.noteShown && during.logs.includes('the message box changed while the slide was attached; putting the prompt in again'), JSON.stringify(during.logs));
  const ignored = await chatPage({ editorAt: 300, promptAt: 0, wiredAt: 0, copy: true, draft, insert: (b) => b });
  ok('chat.js on a page: the insert does nothing: the box left as it was, the slide attached, the prompt on the clipboard, the note says to paste it', ignored.box === draft && ignored.previews === 1 && ignored.noteShown && JSON.stringify(ignored.notes) === JSON.stringify(['Press Cmd+V to paste the prompt. The slide is attached']) && JSON.stringify(ignored.wrote) === JSON.stringify([ignored.prompt]) && ignored.copied === 0 && ignored.logs.includes('the prompt is not in the message box; it goes to the clipboard and the note asks for Cmd+V'), JSON.stringify(ignored));
  const mangled = await chatPage({ editorAt: 300, promptAt: 0, wiredAt: 0, copy: true, draft, insert: (_b, t) => t.replace(/the/g, 'teh') });
  ok('chat.js on a page: the insert changes the text: not counted, the draft put back as it was, the note', mangled.box === draft && mangled.logs.includes('the message box is put back as it was') && mangled.noteShown && mangled.wrote.length === 1, JSON.stringify(mangled.logs));
  const both = await chatPage({ editorAt: 300, promptAt: 0, wiredAt: Infinity, copy: true, draft, insert: (b) => b });
  ok('chat.js on a page: neither the prompt nor the slide: the prompt on the clipboard (not the slide), the note says to paste it, then copy the slide', both.box === draft && both.previews === 0 && JSON.stringify(both.notes) === JSON.stringify(['Press Cmd+V to paste the prompt, then click Copy the slide and press Cmd+V again to attach it']) && JSON.stringify(both.wrote) === JSON.stringify([both.prompt]) && both.copied === 0 && both.logs.includes('the prompt is not in the message box; it goes to the clipboard and the note asks for Cmd+V, then the slide'), JSON.stringify(both));
  const slideOnly = await chatPage({ editorAt: 300, promptAt: 0, wiredAt: Infinity, copy: true, draft });
  ok('chat.js on a page: the prompt in but no slide: the slide on the clipboard and its note, as before', slideOnly.box === slideOnly.prompt && slideOnly.copied === 1 && slideOnly.wrote.length === 0 && JSON.stringify(slideOnly.notes) === JSON.stringify(['Press Cmd+V to attach the slide']), JSON.stringify(slideOnly));
  const noBox = await chatPage({ editorAt: Infinity, promptAt: 0, wiredAt: 0, copy: true });
  ok('chat.js on a page: copy mode with no message box: the prompt on the clipboard and the two step note', noBox.execs.length === 0 && JSON.stringify(noBox.wrote) === JSON.stringify([noBox.prompt]) && noBox.copied === 0 && noBox.notes[0] === 'Press Cmd+V to paste the prompt, then click Copy the slide and press Cmd+V again to attach it', JSON.stringify(noBox));
}

/* ------------------------------------------------- manifest and files */

{
  const m = JSON.parse(read('manifest.json'));
  ok('manifest: version 3, a name, a version', m.manifest_version === 3 && m.name === 'Study notes helper' && /^\d+\.\d+\.\d+$/.test(m.version));
  ok('manifest: storage is the only permission; no host permissions, no background, nothing exposed', JSON.stringify(m.permissions) === '["storage"]' && !('host_permissions' in m) && !('optional_permissions' in m) && !('optional_host_permissions' in m) && !('background' in m) && !('web_accessible_resources' in m) && !('externally_connectable' in m) && !('content_security_policy' in m) && !('action' in m));
  const cs = m.content_scripts as { matches: string[]; js: string[]; run_at: string; all_frames?: boolean }[];
  ok('manifest: the notes pages (the site, localhost, 127.0.0.1, files)', cs.length === 2 && JSON.stringify(cs[0].matches) === JSON.stringify(['https://rish-kun.github.io/study-notes/*', 'http://localhost/*', 'http://127.0.0.1/*', 'file:///*']) && JSON.stringify(cs[0].js) === '["core.js","notes.js"]');
  ok('manifest: the chat pages (chatgpt.com, claude.ai)', JSON.stringify(cs[1].matches) === JSON.stringify(['https://chatgpt.com/*', 'https://claude.ai/*']) && JSON.stringify(cs[1].js) === '["core.js","chat.js"]');
  ok('manifest: both at document_start, top frame only', cs.every((c) => c.run_at === 'document_start' && !c.all_frames));
  ok('manifest: the icons exist', Object.values(m.icons as Record<string, string>).every((f) => fs.existsSync(path.join(DIR, f))));
  const js = ['core.js', 'notes.js', 'chat.js'];
  const banned = /\beval\s*\(|new\s+Function\b|\bFunction\s*\(|\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|importScripts|\bimport\s*\(|innerHTML|outerHTML|insertAdjacentHTML|document\.write|chrome\.runtime\.(?:sendMessage|connect)|chrome\.tabs|https?:\/\//;
  for (const f of js) ok(`${f}: no remote code, no network, no HTML strings, no addresses`, !banned.test(read(f)), (read(f).match(new RegExp(`.{0,30}(${banned.source}).{0,30}`)) || [''])[0]);
  const chat = read('chat.js');
  ok('chat.js: never clicks, never submits, never presses a key, never sets a value', !/\.click\(\)|requestSubmit|\.submit\(|KeyboardEvent|InputEvent|textContent\s*=\s*[^=]|innerText\s*=(?!=)|\.value\s*=(?!=)/.test(chat.replace(/msg\.textContent = [^;]+;|e\.textContent = text;/g, '')));
  ok('chat.js: its only editing is insertText or delete, in typeIn', (chat.match(/execCommand\(/g) || []).length === 2 && chat.includes("if (text) document.execCommand('insertText', false, text);") && chat.includes("else document.execCommand('delete', false);"));
  ok('chat.js: the prompt is typed in only in copy mode (never over a "?q=" prompt), and only the stored one', chat.includes("var text = hadPrompt ? '' : H.textFrom(got[0], site, Date.now());") && (chat.match(/putText\(/g) || []).length === 3 && (chat.match(/typeIn\(/g) || []).length === 3);
  ok('chat.js: every selector comes from core.js', !/querySelector(All)?\(\s*['"]/.test(read('chat.js')) && !/closest\(\s*['"]/.test(read('chat.js')));
  for (const f of fs.readdirSync(DIR).filter((x) => /\.(js|json|md)$/.test(x))) ok(`${f}: no em or en dash`, !/[\u2013\u2014]/.test(read(f)));
  ok('README: the install steps and the selectors table', read('README.md').includes('helium://extensions') && read('README.md').includes('Load unpacked') && read('README.md').includes('Allow access to file URLs') && read('README.md').includes('SELECTORS'));
}

console.log(`helper.check: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
