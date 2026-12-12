// Self-check of site.ts on a scratch repo under /tmp (plain node). Exit 1 on any failure.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { ASK_ADDRESS, ATTACHED_LINE, CONTEXT_MAX, IMAGE_LINE, SITE_PREFS_KEY, STANDARD_TEMPLATE, TEMPLATE_MAX, askFromSection, contextBlock, fillTemplate, linkFor, validateTemplate } from '../template/web-app/src/lib/askCore.ts';
import { HELPER_DIR, HELPER_ZIP, addSubject, checkSite, helperZip, pageCourse, pageIcon, readManifest, removeSubject, renderIndex, setupPrompt, storagePrefixes, storedZip, subjectIcons } from './site.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let pass = 0;
let fail = 0;
const ok = (name: string, cond: boolean, info = '') => {
  if (cond) pass++;
  else {
    fail++;
    console.log(`FAIL  ${name}${info ? `\n      ${info}` : ''}`);
  }
};

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'site-check-'));
const repo = path.join(root, 'repo');
fs.mkdirSync(path.join(repo, 'skill'), { recursive: true });
fs.writeFileSync(path.join(repo, 'skill', 'SKILL.md'), '# x\n');
fs.mkdirSync(path.join(repo, 'docs'));
const page = (prefix: string, extra = '') => `<!doctype html><title>T</title><script>const a='${prefix}:v1';const c=\`${prefix}-slides\`;${extra}</script>`;
const write = (name: string, body: string) => {
  const f = path.join(root, name);
  fs.writeFileSync(f, body);
  return f;
};

ok('prefix detection', storagePrefixes(page('chemnotes')).join() === 'chemnotes');

const a = write('A.html', page('chemnotes'));
let r = addSubject(repo, 'chem', a, { title: 'Chemistry', subtitle: 'Units 1 to 3', date: '2026-12-06' });
ok('add a first subject', r.errors.length === 0, r.errors.join('; '));
ok('page copied to docs/chem/index.html', fs.readFileSync(path.join(repo, 'docs', 'chem', 'index.html'), 'utf8') === page('chemnotes'));
ok('.nojekyll written', fs.existsSync(path.join(repo, 'docs', '.nojekyll')));
const m = readManifest(repo);
ok('manifest entry', m.subjects.length === 1 && m.subjects[0].storagePrefix === 'chemnotes' && m.subjects[0].updated === '2026-12-06' && m.subjects[0].source === 'A.html');
const idx = fs.readFileSync(path.join(repo, 'docs', 'index.html'), 'utf8');
ok('the home page gets its icons', fs.existsSync(path.join(repo, 'docs', 'favicon.png')) && fs.existsSync(path.join(repo, 'docs', 'apple-touch-icon.png')) && idx.includes('<link rel="icon" type="image/png" href="favicon.png">'));
ok('home page lists it with its link', idx.includes('href="chem/"') && idx.includes('Chemistry') && idx.includes('Units 1 to 3') && idx.includes('6 Dec 2026'));
{
  const script = (idx.match(/<script>([\s\S]*?)<\/script>/) || ['', ''])[1];
  ok('home page has no external request', !/(src|href)=["']https?:|@import|url\(/i.test(idx.replace(script, '')) && !/https?:|\/\//.test(script.replace(/^\s*\/\/.*$/gm, '')));
}
ok('home page has light and dark', idx.includes('prefers-color-scheme: dark'));
ok('home page has no em or en dash', !/[\u2013\u2014]/.test(idx));
r = checkSite(repo);
ok('check passes after add', r.errors.length === 0, r.errors.join('; '));

const b = write('B.html', page('chemnotes'));
r = addSubject(repo, 'chem2', b, { title: 'Chemistry 2' });
ok('a second subject with the same storage prefix is refused', r.errors.some((e) => /already used by subject "chem"/.test(e)));
ok('nothing written on refusal', !fs.existsSync(path.join(repo, 'docs', 'chem2')));

const c = write('C.html', page('physnotes'));
r = addSubject(repo, 'phys', c, { title: 'Physics', expect: '0'.repeat(64) });
ok('a wrong --expect is refused', r.errors.some((e) => /not the expected/.test(e)));
r = addSubject(repo, 'phys', c, { title: 'Physics \u2014 waves' });
ok('a title with an em dash is refused', r.errors.some((e) => /em dash/.test(e)));
r = addSubject(repo, 'Phys!', c, { title: 'Physics' });
ok('a bad slug is refused', r.errors.some((e) => /slug/.test(e)));
const d = write('D.html', page('physnotes', `const p='${os.homedir()}/x';`));
r = addSubject(repo, 'phys', d, { title: 'Physics' });
ok('a page with the home folder path is refused', r.errors.some((e) => /local path/.test(e)));
const two = write('E.html', page('physnotes') + `<script>const z='other:v1'</script>`);
r = addSubject(repo, 'phys', two, { title: 'Physics' });
ok('two prefixes need --storage-prefix', r.errors.some((e) => /cannot tell/.test(e)));
r = addSubject(repo, 'phys', two, { title: 'Physics', storagePrefix: 'physnotes', date: '2026-12-07' });
ok('--storage-prefix picks one', r.errors.length === 0, r.errors.join('; '));

const a2 = write('A2.html', page('chemnotes', 'const v=2;'));
r = addSubject(repo, 'chem', a2, { title: 'Chemistry', subtitle: 'Units 1 to 4', date: '2026-12-08' });
ok('a new edition of the same subject is allowed', r.errors.length === 0 && r.notes.some((n) => /updated/.test(n)));
ok('the manifest keeps one entry per slug', readManifest(repo).subjects.filter((s) => s.slug === 'chem').length === 1);

fs.appendFileSync(path.join(repo, 'docs', 'chem', 'index.html'), 'x');
r = checkSite(repo);
ok('check finds a changed page', r.errors.some((e) => /chem.*sha256/.test(e)));
fs.writeFileSync(path.join(repo, 'docs', 'chem', 'index.html'), page('chemnotes', 'const v=2;'));
fs.writeFileSync(path.join(repo, 'docs', 'index.html'), 'stale');
r = checkSite(repo);
ok('check finds a stale home page', r.errors.some((e) => /docs\/index.html is not/.test(e)));
fs.writeFileSync(path.join(repo, 'docs', 'index.html'), renderIndex(readManifest(repo)));
{
  const url = 'https://github.com/someone/notes/releases/latest/download/study-notes-skill.zip';
  const m = readManifest(repo);
  ok('no skill link without skillUrl', !renderIndex(m).includes('Download the skill'));
  ok('no repository link without repoUrl', !renderIndex(m).includes('Read the source on GitHub'));
  ok('the repository links use repoUrl', (renderIndex({ ...m, repoUrl: 'https://github.com/someone/notes' }).match(/href="https:\/\/github.com\/someone\/notes"/g) || []).length === 2);
  {
    const home = renderIndex({ ...m, skillUrl: url, repoUrl: 'https://github.com/someone/notes' });
    ok('the setup prompt names the zip, SKILL.md setup and the repository', home.includes('id="setup-prompt"') && home.includes(`download ${url} into it`) && home.includes('&quot;Setup (first use on a computer, before anything else)&quot;') && home.includes('Source and documentation: https://github.com/someone/notes') && home.includes('data-copy="setup-prompt"'));
    ok('the setup prompt has no em or en dash', !/[\u2013\u2014]/.test(setupPrompt({ ...m, skillUrl: url })));
  }
  ok('the skill link uses skillUrl', renderIndex({ ...m, skillUrl: url }).includes(`<a class="skill" href="${url}">Download the skill (.zip)</a>`));
  fs.writeFileSync(path.join(repo, 'docs', 'subjects.json'), JSON.stringify({ ...m, skillUrl: url }, null, 2) + '\n');
  fs.writeFileSync(path.join(repo, 'docs', 'index.html'), renderIndex(readManifest(repo)));
  r = checkSite(repo);
  ok('a home page with the skill link checks clean', r.errors.length === 0, r.errors.join('; '));
  r = addSubject(repo, 'chem', write('Chem_Notes.html', page('chemnotes', 'const v=2;')), { title: 'Chemistry' });
  ok('add keeps skillUrl', readManifest(repo).skillUrl === url && fs.readFileSync(path.join(repo, 'docs', 'index.html'), 'utf8').includes(url), r.errors.join('; '));
}
const big = path.join(repo, 'subjects', 'big.bin');
fs.mkdirSync(path.dirname(big), { recursive: true });
fs.writeFileSync(big, Buffer.alloc(51 * 1024 * 1024));
r = checkSite(repo);
ok('check warns over 50 MB', r.errors.length === 0 && r.warnings.some((w) => /big.bin.*50 MB/.test(w)), r.errors.join('; '));
fs.rmSync(big);

spawnSync('git', ['init', '-q', repo]);
fs.writeFileSync(path.join(repo, 'subjects', 'deck.pdf'), '%PDF');
spawnSync('git', ['-C', repo, 'add', '-f', 'subjects/deck.pdf']);
r = checkSite(repo);
ok('check refuses a tracked course PDF', r.errors.some((e) => /deck.pdf/.test(e)));
spawnSync('git', ['-C', repo, 'rm', '-q', '--cached', 'subjects/deck.pdf']);

// the home page follows the manifest: two subjects and a re-added one leave exactly two cards, newest first
{
  const repo2 = path.join(root, 'repo2');
  fs.mkdirSync(path.join(repo2, 'skill'), { recursive: true });
  fs.mkdirSync(path.join(repo2, 'docs'));
  const cards = () => (fs.readFileSync(path.join(repo2, 'docs', 'index.html'), 'utf8').match(/<li class="card">/g) || []).length;
  addSubject(repo2, 'alpha', write('H.html', page('alphanotes')), { title: 'Alpha', subtitle: 'Lectures 1 to 3', date: '2026-12-01' });
  addSubject(repo2, 'beta', write('I.html', page('betanotes')), { title: 'Beta', subtitle: 'Units 1 to 2', date: '2026-12-02' });
  ok('two subjects give two cards', cards() === 2);
  const again = write('J.html', page('alphanotes', 'const edition=2;'));
  const rr = addSubject(repo2, 'alpha', again, { title: 'Alpha', subtitle: 'Lectures 1 to 5', date: '2026-12-05' });
  ok('re-adding one still leaves exactly two cards', rr.errors.length === 0 && cards() === 2);
  const mm = readManifest(repo2);
  const al = mm.subjects.find((s) => s.slug === 'alpha')!;
  ok('the re-added entry is updated (date, size, hash, subtitle)', mm.subjects.length === 2 && al.updated === '2026-12-05' && al.bytes === fs.statSync(again).size && al.subtitle === 'Lectures 1 to 5');
  const home = fs.readFileSync(path.join(repo2, 'docs', 'index.html'), 'utf8');
  ok('newest first on the home page', home.indexOf('>Alpha<') < home.indexOf('>Beta<') && home.includes('Lectures 1 to 5') && !home.includes('Lectures 1 to 3'));
  ok('each card has an open link and a save link', (home.match(/class="open"/g) || []).length === 2 && (home.match(/<a class="save"[^>]* download=/g) || []).length === 2);
  fs.writeFileSync(path.join(repo2, 'docs', 'stray.html'), 'x');
  fs.mkdirSync(path.join(repo2, 'docs', 'manual'));
  const rc = checkSite(repo2);
  ok('check refuses files that did not come from site.ts add', rc.errors.some((e) => /stray.html/.test(e)) && rc.errors.some((e) => /docs\/manual\//.test(e)));
}

r = removeSubject(repo, 'phys');
ok('remove', r.errors.length === 0 && !fs.existsSync(path.join(repo, 'docs', 'phys')) && checkSite(repo).errors.length === 0);

// the CLI: add then check, exit codes
const cli = (...args: string[]) => spawnSync(process.execPath, [path.join(HERE, 'site.ts'), ...args, '--repo', repo], { encoding: 'utf8' });
let p = cli('add', 'bio', write('F.html', page('bionotes')), '--title', 'Biology', '--subtitle', 'Unit 1');
ok('CLI add exits 0 and prints the commit line', p.status === 0 && /git commit -m "notes: bio/.test(p.stdout), p.stdout + p.stderr);
p = cli('add', 'bio2', write('G.html', page('bionotes')), '--title', 'Biology 2');
ok('CLI add refuses a shared prefix with exit 1', p.status === 1 && /already used/.test(p.stdout));
p = cli('check');
ok('CLI check exits 0', p.status === 0 && /every check passed/.test(p.stdout), p.stdout);

// a course split over two pages: one card, the second page saved beside the first
{
  r = addSubject(repo, 'arch-a', write('Arch_L1.html', page('archanotes')), { title: 'Architecture', subtitle: 'Lectures 1 to 43', date: '2026-12-07' });
  ok('add the first page of a split course', r.errors.length === 0, r.errors.join('; '));
  r = addSubject(repo, 'arch-b', write('Arch_L2.html', page('archbnotes')), { title: 'Architecture', subtitle: 'Lectures 21 to 43', continues: 'arch-a', date: '2026-12-07' });
  ok('add the second page with continues', r.errors.length === 0, r.errors.join('; '));
  const home = fs.readFileSync(path.join(repo, 'docs', 'index.html'), 'utf8');
  ok('the second page has no card of its own', (home.match(/<h2><a href="arch-/g) || []).length === 1 && !home.includes('href="arch-b/"'));
  ok('the card saves both pages under their own names', home.includes('>Save for offline (.zip)</a>') && home.includes('data-zip="[{&quot;href&quot;:&quot;arch-a/index.html&quot;,&quot;name&quot;:&quot;Arch_L1.html&quot;,&quot;bytes&quot;:' + readManifest(repo).subjects.find((x) => x.slug === 'arch-a')!.bytes + '},{&quot;href&quot;:&quot;arch-b/index.html&quot;,&quot;name&quot;:&quot;Arch_L2.html&quot;,&quot;bytes&quot;:' + readManifest(repo).subjects.find((x) => x.slug === 'arch-b')!.bytes + '}]"') && home.includes('or one part at a time: <a') && home.includes('download="Arch_L1.html">Part 1') && home.includes('download="Arch_L2.html">Part 2'));
  ok('check passes with a split course', checkSite(repo).errors.length === 0, checkSite(repo).errors.join('; '));
  r = addSubject(repo, 'arch-b', write('Arch_L2.html', page('archbnotes')), { title: 'Architecture', date: '2026-12-07' });
  ok('a later add keeps continues', r.errors.length === 0 && readManifest(repo).subjects.find((x) => x.slug === 'arch-b')?.continues === 'arch-a');
  r = addSubject(repo, 'arch-c', write('Arch_L3.html', page('archcnotes')), { title: 'Architecture', continues: 'arch-a' });
  ok('two pages cannot continue the same page', r.errors.some((e) => /already continues/.test(e)));
  r = addSubject(repo, 'arch-c', write('Arch_L3.html', page('archcnotes')), { title: 'Architecture', continues: 'nope' });
  ok('continues must name a subject', r.errors.some((e) => /no subject "nope"/.test(e)));
  r = removeSubject(repo, 'arch-a');
  ok('the first page cannot be removed while another continues it', r.errors.some((e) => /continues "arch-a"/.test(e)));
  r = addSubject(repo, 'arch-b', write('Arch_L2.html', page('archbnotes')), { title: 'Architecture', continues: 'none', date: '2026-12-07' });
  ok('continues none clears it', r.errors.length === 0 && readManifest(repo).subjects.find((x) => x.slug === 'arch-b')?.continues === undefined && fs.readFileSync(path.join(repo, 'docs', 'index.html'), 'utf8').includes('href="arch-b/"'));
}

// a course in parts that carries its course config links itself: one card, no flag to remember
{
  const repo4 = path.join(root, 'repo-course');
  fs.mkdirSync(path.join(repo4, 'skill'), { recursive: true });
  fs.mkdirSync(path.join(repo4, 'docs'));
  const parts = '[{label:`Part 1`,site:`../th-a/`,file:`A.html`},{label:`Part 2`,site:`../th-b/`,file:`B.html`},{label:`Part 3`,site:`../th-c/`,file:`C.html`}]';
  const cpage = (prefix: string, index: number) => page(prefix, `const cfg={docTitle:\`Theory\`,course:{id:\`th\`,name:\`Theory of Computation\`,index:${index},parts:${parts}}};`);
  const pc = pageCourse(cpage('x', 2));
  ok('pageCourse reads id, name, index and the part folders', pc?.id === 'th' && pc.name === 'Theory of Computation' && pc.index === 2 && pc.sites.join() === 'th-a,th-b,th-c', JSON.stringify(pc));
  ok('pageCourse: a page with no course config has none', pageCourse(page('x')) === null);
  r = addSubject(repo4, 'th-a', write('A.html', cpage('thanotes', 0)), { title: 'Theory of Computation, Part 1', date: '2026-12-12' });
  ok('the first page of a course must carry the course name as its title', r.errors.some((e) => /--title "Theory of Computation"/.test(e)), r.errors.join('; '));
  r = addSubject(repo4, 'th-a', write('A.html', cpage('thanotes', 0)), { title: 'Theory of Computation', subtitle: 'Automata to NP', date: '2026-12-12' });
  ok('add the first page of a course', r.errors.length === 0, r.errors.join('; '));
  r = addSubject(repo4, 'th-c', write('C.html', cpage('thcnotes', 2)), { title: 'Theory of Computation, Part 3', date: '2026-12-12' });
  ok('a later page added before the page it follows is refused', r.errors.some((e) => /no subject "th-b"/.test(e)), r.errors.join('; '));
  r = addSubject(repo4, 'th-b', write('B.html', cpage('thbnotes', 1)), { title: 'Theory of Computation, Part 2', date: '2026-12-12' });
  ok('the second page links itself without --continues', r.errors.length === 0 && readManifest(repo4).subjects.find((x) => x.slug === 'th-b')?.continues === 'th-a', r.errors.join('; '));
  r = addSubject(repo4, 'th-c', write('C.html', cpage('thcnotes', 2)), { title: 'Theory of Computation, Part 3', date: '2026-12-12' });
  ok('the third page links itself to the second', r.errors.length === 0 && readManifest(repo4).subjects.find((x) => x.slug === 'th-c')?.continues === 'th-b', r.errors.join('; '));
  const home = fs.readFileSync(path.join(repo4, 'docs', 'index.html'), 'utf8');
  ok('the course is one card with three parts', (home.match(/<li class="card">/g) || []).length === 1 && home.includes('3 parts') && home.includes('download="C.html">Part 3'));
  r = addSubject(repo4, 'th-c', write('C.html', cpage('thcnotes', 2)), { title: 'Theory of Computation', continues: 'th-a', date: '2026-12-12' });
  ok('a --continues that contradicts the page is refused', r.errors.some((e) => /follows "th-b"/.test(e)), r.errors.join('; '));
  r = addSubject(repo4, 'th-x', write('X.html', cpage('thxnotes', 1)), { title: 'Theory', date: '2026-12-12' });
  ok('a page added under another folder than its course config says is refused', r.errors.some((e) => /own site folder is "th-b"/.test(e)), r.errors.join('; '));
  ok('check passes on the linked course', checkSite(repo4).errors.length === 0, checkSite(repo4).errors.join('; '));
  const man = readManifest(repo4);
  man.subjects = man.subjects.map((x) => (x.slug === 'th-c' ? { ...x, continues: undefined } : x.slug === 'th-a' ? { ...x, title: 'Theory of Computation, Part 1' } : x));
  fs.writeFileSync(path.join(repo4, 'docs', 'subjects.json'), JSON.stringify(man, null, 2) + '\n');
  const errs = checkSite(repo4).errors.join('; ');
  ok('check catches a part shown as a card of its own', /"th-c" is part 3 of the course "Theory of Computation" but is not linked to "th-b"/.test(errs), errs);
  ok('check catches a first page not titled with the course name', /"th-a" is the first page of the course/.test(errs), errs);
}

// each card shows its subject's page icon (the first icon link of the page, a data:image/png URI), or favicon.png
{
  const repo3 = path.join(root, 'repo3');
  fs.mkdirSync(path.join(repo3, 'skill'), { recursive: true });
  fs.mkdirSync(path.join(repo3, 'docs'));
  const png = fs.readFileSync(path.join(HERE, '..', 'assets', 'favicon-64.png')).toString('base64');
  const uri = `data:image/png;base64,${png}`;
  const other = `data:image/png;base64,${Buffer.concat([fs.readFileSync(path.join(HERE, '..', 'assets', 'favicon-64.png')), Buffer.from([0])]).toString('base64')}`;
  const withIcon = (prefix: string, href: string, more = '') => `<!doctype html><head><link rel="icon" type="image/png" sizes="64x64" href="${href}">${more}</head><title>T</title><script>const a='${prefix}:v1';</script>`;
  ok('pageIcon reads the first icon link', pageIcon(withIcon('x', uri)) === uri);
  ok('pageIcon: an old page with data:, has none', pageIcon(withIcon('x', 'data:,')) === null);
  ok('pageIcon: only the first icon link counts', pageIcon(withIcon('x', 'data:,', `<link rel="icon" type="image/png" href="${uri}">`)) === null);
  ok('pageIcon: a remote icon is not taken', pageIcon(withIcon('x', 'https://example.com/i.png')) === null);
  ok('pageIcon: a data URI that is not a PNG is not taken', pageIcon(withIcon('x', 'data:image/png;base64,R0lGODlh')) === null);
  r = addSubject(repo3, 'ca', write('CA.html', withIcon('canotes', uri)), { title: 'Computer Architecture', date: '2026-12-03' });
  ok('add a page with an icon', r.errors.length === 0, r.errors.join('; '));
  addSubject(repo3, 'ca-b', write('CA2.html', withIcon('cabnotes', other)), { title: 'Computer Architecture', continues: 'ca', date: '2026-12-03' });
  addSubject(repo3, 'old', write('Old.html', withIcon('oldnotes', 'data:,')), { title: 'Old Subject', date: '2026-12-02' });
  const home = fs.readFileSync(path.join(repo3, 'docs', 'index.html'), 'utf8');
  ok('the card shows the icon from its page, before the title', home.includes(`<h2><a href="ca/"><img class="icon" src="${uri}" alt="" width="28" height="28"><span>Computer Architecture</span></a></h2>`));
  ok('a course in parts shows its first page\'s icon', !home.includes(other));
  ok('a page without a data icon falls back to favicon.png', home.includes('<h2><a href="old/"><img class="icon" src="favicon.png" alt="" width="28" height="28"><span>Old Subject</span></a></h2>'));
  ok('icons are 28 px with an empty alt', (home.match(/<img class="icon" src="[^"]+" alt="" width="28" height="28">/g) || []).length === 2);
  {
    const script = (home.match(/<script>([\s\S]*?)<\/script>/) || ['', ''])[1];
    ok('home page with icons has no external request', !/(src|href)=["']https?:|@import|url\(/i.test(home.replace(script, '')) && !/(src|href)=["']\/\//.test(home));
  }
  ok('subjectIcons maps each page with an icon', JSON.stringify(subjectIcons(repo3, readManifest(repo3))) === JSON.stringify({ ca: uri, 'ca-b': other }));
  ok('the home page is deterministic', renderIndex(readManifest(repo3), subjectIcons(repo3, readManifest(repo3))) === home);
  ok('check passes with icons', checkSite(repo3).errors.length === 0, checkSite(repo3).errors.join('; '));
  // a page whose icon changed without a new home page: the home page is stale
  const pageFile = path.join(repo3, 'docs', 'old', 'index.html');
  const was = fs.readFileSync(pageFile);
  fs.writeFileSync(pageFile, withIcon('oldnotes', uri));
  ok('check finds a home page whose icons are stale', checkSite(repo3).errors.some((e) => /docs\/index.html is not/.test(e)));
  fs.writeFileSync(pageFile, was);
  ok('without page icons every card falls back to favicon.png', (renderIndex(readManifest(repo3)).match(/src="favicon.png"/g) || []).length === 2);
}

// the home page Settings panel (Ask AI about a selection: ratings/ask-ai/SPEC.md 6.5 and 9.2)
{
  const repo3 = path.join(root, 'repo3'); // the site of the icon checks above, still on disk
  const m = { version: 1 as const, subjects: [] as never[] };
  const home = renderIndex(readManifest(repo3), subjectIcons(repo3, readManifest(repo3)));
  ok('settings: the panel, its two radios, the prompt box, the preview and the standard prompt', home.includes('id="settings"') && (home.match(/<input type="radio" name="ask-ai"/g) || []).length === 2 && home.includes('<textarea id="ask-prompt"') && home.includes('<pre id="ask-preview"') && home.includes(`'${STANDARD_TEMPLATE.replace(/\n/g, '\\n')}'`));
  ok('settings: "Attach the slide image", a checkbox checked in the markup, with its hint', /<label class="opt"><input type="checkbox" id="ask-image" aria-describedby="ask-image-help" checked> Attach the slide image<\/label>/.test(home) && home.includes('id="ask-image-help"') && home.includes('Cmd+V on a Mac, Ctrl+V elsewhere'));
  ok('settings: hidden until its script runs, after the existing sections', home.includes('<section class="how settings" id="settings" data-subject="Computer Architecture" hidden>') && home.indexOf('id="settings"') > home.indexOf('<h2>Reading offline</h2>') && home.indexOf('id="settings"') < home.indexOf('<footer>'));
  ok('settings: the preview subject falls back to Physics', renderIndex(m).includes('data-subject="Physics"'));
  // the "no external request" check, extended and not loosened: the first script holds no address, the
  // settings script none but the two prompt addresses, the rest of the page no external reference
  const scripts = (h: string) => {
    const first = (h.match(/<script>([\s\S]*?)<\/script>/) || ['', ''])[1];
    const settings = (h.match(/<script id="settings-script">([\s\S]*?)<\/script>/) || ['', ''])[1];
    return { first, settings, rest: h.replace(first, '').replace(settings, '') };
  };
  const noComments = (s: string) => s.replace(/^\s*\/\/.*$/gm, '');
  for (const [name, h] of [['with subjects', home], ['empty', renderIndex(m)], ['with the skill link', renderIndex({ ...m, skillUrl: 'https://github.com/someone/notes/releases/latest/download/study-notes-skill.zip', repoUrl: 'https://github.com/someone/notes' })]] as const) {
    const s = scripts(h);
    ok(`settings (${name}): two scripts, the settings one second`, !!s.first && !!s.settings && h.indexOf('<script>') < h.indexOf('<script id="settings-script">'));
    ok(`settings (${name}): the first script holds no address`, !/https?:|\/\//.test(noComments(s.first)));
    const bare = noComments(s.settings).split(ASK_ADDRESS.chatgpt).join('').split(ASK_ADDRESS.claude).join('');
    ok(`settings (${name}): the settings script holds no address but the two prompt addresses`, noComments(s.settings).includes(ASK_ADDRESS.chatgpt) && noComments(s.settings).includes(ASK_ADDRESS.claude) && !/https?:|\/\//.test(bare), (bare.match(/.{0,40}(https?:|\/\/).{0,40}/) || [''])[0]);
    // the skill section's links to GitHub are anchors the reader follows, not requests of the page
    const ext = name === 'with the skill link' ? /src=["']?(https?:|\/\/)|@import|url\(/i : /(src|href)=["']?(https?:|\/\/)|@import|url\(/i;
    ok(`settings (${name}): no href= or src= before an address, no @import, no url( in any case`, !ext.test(h.replace(s.first, '').replace(s.settings, '')) && !/(src|href)=["']?(https?:|\/\/)|@import|url\(/i.test(s.settings));
  }
  ok('settings: no em or en dash, deterministic', !/[\u2013\u2014]/.test(home) && renderIndex(readManifest(repo3), subjectIcons(repo3, readManifest(repo3))) === home);
  ok('settings: the home page has no storage prefix', storagePrefixes(home).length === 0 && storagePrefixes(renderIndex(m)).length === 0);
  ok('settings: the site key is not read as a prefix', storagePrefixes(page('chemnotes', "const s='study-notes:site-prefs';")).join() === 'chemnotes');
  const reserved = addSubject(repo3, 'sitewide', write('SW.html', page('study-notes')), { title: 'Site', date: '2026-12-09' });
  ok('settings: add refuses the reserved storage prefix study-notes, naming it', reserved.errors.some((e) => /"study-notes" is reserved/.test(e)) && !fs.existsSync(path.join(repo3, 'docs', 'sitewide')), reserved.errors.join('; '));

  // the script's copy of the app's rules (web-app/src/lib/askCore.ts), run in node:vm with a stub page
  const script = scripts(home).settings;
  type El = Record<string, any>;
  const run = (stored: string | null, opts: { blocked?: boolean; hash?: string; helper?: boolean } = {}) => {
    const els: Record<string, El> = {};
    for (const id of ['settings', 'ask-ai-chatgpt', 'ask-ai-claude', 'ask-image', 'ask-prompt', 'ask-reset', 'ask-status', 'ask-unknown', 'ask-preview', 'ask-removed', 'ask-try', 'helper', 'ask-helper-on', 'ask-helper-off']) {
      const attrs: Record<string, string> = {};
      const on: Record<string, ((e: unknown) => void)[]> = {};
      els[id] = {
        id, hidden: id === 'settings' || id === 'ask-helper-on', checked: false, value: '', disabled: false, textContent: '', attrs,
        setAttribute: (k: string, v: unknown) => { attrs[k] = String(v); },
        getAttribute: (k: string) => (k in attrs ? attrs[k] : null),
        removeAttribute: (k: string) => { delete attrs[k]; },
        addEventListener: (t: string, f: (e: unknown) => void) => { (on[t] ||= []).push(f); },
        fire: (t: string) => (on[t] || []).forEach((f) => f({})),
        scrollIntoView: () => { els[id].scrolled = true; },
      };
    }
    els.settings.attrs['data-subject'] = 'Chemistry';
    const store = new Map<string, string>();
    if (stored !== null) store.set(SITE_PREFS_KEY, stored);
    const timers: (() => void)[] = [];
    const win: Record<string, ((e: unknown) => void)[]> = {};
    const deny = () => { throw new Error('denied'); };
    const ctx: Record<string, unknown> = {
      document: { getElementById: (id: string) => els[id] || null, activeElement: null, documentElement: opts.helper ? { getAttribute: (k: string) => (k === 'data-sn-helper' ? '1' : null) } : undefined },
      localStorage: opts.blocked ? { getItem: deny, setItem: deny } : { getItem: (k: string) => (store.has(k) ? store.get(k) : null), setItem: (k: string, v: string) => store.set(k, String(v)) },
      location: { hash: opts.hash || '' },
      setTimeout: (f: () => void) => timers.push(f),
      clearTimeout: () => {},
      addEventListener: (t: string, f: (e: unknown) => void) => { (win[t] ||= []).push(f); },
    };
    ctx.window = ctx;
    vm.createContext(ctx);
    vm.runInContext(script, ctx);
    const flush = () => timers.splice(0).forEach((f) => f());
    const blob = () => JSON.parse(store.get(SITE_PREFS_KEY) || 'null');
    return { els, store, ctx, win, flush, blob, api: ctx.askSettings as Record<string, any> };
  };
  const t0 = run(null);
  const api = t0.api;
  ok('copies equal: the key, the standard prompt, the limits, the image line and the two addresses', api.key === SITE_PREFS_KEY && api.standard === STANDARD_TEMPLATE && api.templateMax === TEMPLATE_MAX && api.contextMax === CONTEXT_MAX && api.imageLine === IMAGE_LINE && api.address.chatgpt === ASK_ADDRESS.chatgpt && api.address.claude === ASK_ADDRESS.claude);
  const full: Record<string, unknown> = { selection: 'when $C_{n-1} \\oplus C_n$ is 1', subject: 'Computer Architecture', lecture: 'Arithmetic for Computers', section: 'Arithmetic for Computers: Signed Numbers > Overflow', around: 'Overflow happens when $C_{n-1} \\oplus C_n$ is 1, so the sum is wrong.' };
  const longText = (w: string, n: number) => Array.from({ length: n }, (_, i) => `${w} ${i} holds for $x_{${i}}$ (e.g. here).`).join(' ');
  const question = 'Overflow in a sum\n\nAdd $0111_2$ and $0001_2$.\n\n- (a) What is the sum?\n- (b) Did it overflow?\n\n```mips\nadd $t0, $t1, $t2\n```';
  const cases: [string, string, Record<string, unknown>][] = [
    ['the standard template', STANDARD_TEMPLATE, full],
    ['a custom template', 'Summarise {selection}   \n\n\n\nfor my {subject} exam ({lecture}: {section}). {context} {unknown} $\\frac{a}{b}$', full],
    ['a template with the removed placeholders', 'Explain {selection} from {part}, {slide} of {page} in {subject}.', full],
    ['a lecture the path does not hold', STANDARD_TEMPLATE, { ...full, section: 'Signed Numbers > Overflow' }],
    ['a template without {selection}', 'Explain this part of my {subject} notes.', full],
    ['a template over 1,200 characters', '{selection} ' + 'x'.repeat(1300), full],
    ['a selection that holds {subject}', STANDARD_TEMPLATE, { ...full, selection: 'about {subject}, {context} and {selection}' }],
    ['an empty context', STANDARD_TEMPLATE, { ...full, lecture: '', section: '', around: '' }],
    ['a question', STANDARD_TEMPLATE, { ...full, question, around: 'Add $0111_2$ and $0001_2$.' }],
    ['a worked solution with the image', STANDARD_TEMPLATE, { ...full, question, inSolution: true, image: true }],
    ['a key idea and a paragraph before', STANDARD_TEMPLATE, { ...full, summary: 'The design: weight $-2^{n-1}$ on the MSB.', before: 'Ignored.' }],
    ['a paragraph before only', STANDARD_TEMPLATE, { ...full, before: 'Unsigned binary cannot store negative numbers.' }],
    ['a caption and a table', STANDARD_TEMPLATE, { ...full, caption: 'Moore\'s Law trend redrawn.', tableHead: '| a | b |', tableRow: '| 1 | 2 |', image: true }],
    ['long excerpts, cut and capped', STANDARD_TEMPLATE, { ...full, question: longText('Part', 90), before: longText('Fact', 50), caption: longText('Cap', 30), tableHead: longText('Head', 30), tableRow: longText('Row', 30) }],
    ['a long paragraph before, cut at its start', STANDARD_TEMPLATE, { ...full, before: longText('Fact', 60) }],
    ['a long key idea without sentence ends', STANDARD_TEMPLATE, { ...full, summary: Array.from({ length: 300 }, (_, i) => `w${i}`).join(' ') + ' $a + b$' }],
  ];
  for (const [name, t, v] of cases) {
    ok(`copies equal: validateTemplate, ${name}`, JSON.stringify(api.validateTemplate(t)) === JSON.stringify(validateTemplate(t)), `${JSON.stringify(api.validateTemplate(t))} vs ${JSON.stringify(validateTemplate(t))}`);
    ok(`copies equal: contextBlock, ${name}`, api.contextBlock(v) === contextBlock(v), JSON.stringify([api.contextBlock(v), contextBlock(v)]));
    ok(`copies equal: fillTemplate, ${name}`, api.fillTemplate(t, v) === fillTemplate(t, v), JSON.stringify([api.fillTemplate(t, v), fillTemplate(t, v)]));
    ok(`copies equal: the link, ${name}`, api.linkFor('claude', fillTemplate(t, v)) === linkFor('claude', fillTemplate(t, v)));
  }
  // the panel with nothing stored: ChatGPT, the standard prompt, Reset off, the filled preview
  const e0 = t0.els;
  ok('panel: shown by its script', e0.settings.hidden === false && !e0.settings.scrolled);
  ok('panel, nothing stored: ChatGPT, the slide image on, the standard prompt, Reset disabled, nothing written', e0['ask-ai-chatgpt'].checked && !e0['ask-ai-claude'].checked && e0['ask-image'].checked === true && e0['ask-prompt'].value === STANDARD_TEMPLATE && e0['ask-reset'].disabled === true && t0.store.size === 0);
  const SAMPLE = { subject: 'Chemistry', lecture: 'Example topic', section: 'Example section > Example heading', summary: 'The key idea of the section, or else the paragraph before the text, goes here.', around: 'In the notes, the words you select are sent with the sentence around them when you select only a few.', selection: 'the words you select' };
  ok('panel: the preview is the standard prompt filled with the sample, the image line last in the context', e0['ask-preview'].textContent === fillTemplate(STANDARD_TEMPLATE, { ...SAMPLE, image: true }) && e0['ask-preview'].textContent.includes('\nSummary of the topic: "') && e0['ask-preview'].textContent.includes(IMAGE_LINE + '\n\nText:'), e0['ask-preview'].textContent);
  // the slide image switch: off is saved as false and drops the line from the preview; on again forgets it
  e0['ask-image'].checked = false;
  e0['ask-image'].fire('change');
  ok('panel: the slide image off is saved, and the preview loses its line', t0.blob()?.sections?.ask?.image === false && !e0['ask-preview'].textContent.includes(IMAGE_LINE) && e0['ask-status'].textContent === 'Saved in this browser.');
  e0['ask-image'].checked = true;
  e0['ask-image'].fire('change');
  ok('panel: the slide image on again forgets the stored value', !('image' in (t0.blob()?.sections?.ask || {})) && e0['ask-preview'].textContent.includes(IMAGE_LINE));
  t0.store.clear();
  // (the image line speaks of "the lecture slide" the reader pastes, and names no number)
  ok('panel: the preview names no slide, lecture number or page', !/\b(?:slides?|lectures? \d|L\d|part \d|notes:)/i.test(e0['ask-preview'].textContent.replace(IMAGE_LINE, '')) && e0['ask-removed'].hidden === true, e0['ask-preview'].textContent);
  ok('panel: "Try it in ChatGPT" opens the preview there', e0['ask-try'].textContent === 'Try it in ChatGPT' && e0['ask-try'].attrs.href === linkFor('chatgpt', e0['ask-preview'].textContent) && !('aria-disabled' in e0['ask-try'].attrs));
  // an invalid prompt is not saved; a valid one is, 400 ms after the last key
  e0['ask-prompt'].value = 'Explain this.';
  e0['ask-prompt'].fire('input');
  t0.flush();
  ok('panel: without {selection} it is not saved, marked, and Try is off', t0.store.size === 0 && e0['ask-status'].textContent === 'Not saved: the prompt needs {selection}, the place where your selected text goes.' && e0['ask-prompt'].attrs['aria-invalid'] === 'true' && !('href' in e0['ask-try'].attrs) && e0['ask-try'].attrs['aria-disabled'] === 'true');
  e0['ask-prompt'].value = '';
  e0['ask-prompt'].fire('input');
  ok('panel: an empty prompt', e0['ask-status'].textContent === 'Not saved: the prompt is empty.');
  e0['ask-prompt'].value = '{selection}' + 'y'.repeat(1200);
  e0['ask-prompt'].fire('input');
  ok('panel: a long prompt', e0['ask-status'].textContent === 'Not saved: keep the prompt under 1,200 characters so the selection still fits in the link.');
  e0['ask-prompt'].value = 'Summarise {selection} for {exam} and {level}';
  e0['ask-prompt'].fire('input');
  ok('panel: unknown names are allowed and named', e0['ask-unknown'].hidden === false && e0['ask-unknown'].textContent === '{exam} and {level} are not placeholders, so they will be sent as written.' && !('aria-invalid' in e0['ask-prompt'].attrs));
  e0['ask-prompt'].value = 'Explain {selection} (slide: {slide}).';
  e0['ask-prompt'].fire('input');
  ok('panel: a removed placeholder is named under the preview and fills in as nothing', e0['ask-removed'].hidden === false && e0['ask-removed'].textContent === '{slide} is no longer filled in and is left out of the prompt, because the AI cannot see your notes, slides or lectures.' && e0['ask-preview'].textContent === 'Explain the words you select (slide: ).' && e0['ask-unknown'].hidden === true && !('aria-invalid' in e0['ask-prompt'].attrs));
  e0['ask-prompt'].value = '{part} {page} {selection}';
  e0['ask-prompt'].fire('input');
  ok('panel: two removed placeholders', e0['ask-removed'].textContent === '{part} and {page} are no longer filled in and are left out of the prompt, because the AI cannot see your notes, slides or lectures.');
  e0['ask-prompt'].value = 'Summarise {selection} for {exam} and {level}';
  e0['ask-prompt'].fire('input');
  ok('panel: the removed note goes when the placeholder goes', e0['ask-removed'].hidden === true && e0['ask-removed'].textContent === '');
  t0.flush();
  ok('panel: a valid prompt is saved', t0.blob()?.sections?.ask?.prompt === 'Summarise {selection} for {exam} and {level}' && e0['ask-status'].textContent === 'Saved in this browser.' && e0['ask-reset'].disabled === false);
  e0['ask-ai-claude'].checked = true;
  e0['ask-ai-chatgpt'].checked = false;
  e0['ask-ai-claude'].fire('change');
  ok('panel: Claude is saved with the prompt kept, and Try follows', t0.blob()?.sections?.ask?.ai === 'claude' && t0.blob()?.sections?.ask?.prompt === 'Summarise {selection} for {exam} and {level}' && e0['ask-try'].textContent === 'Try it in Claude' && String(e0['ask-try'].attrs.href).startsWith(ASK_ADDRESS.claude));
  e0['ask-reset'].fire('click');
  ok('panel: Reset brings the standard prompt back and forgets the custom one', e0['ask-prompt'].value === STANDARD_TEMPLATE && !('prompt' in (t0.blob()?.sections?.ask || {})) && t0.blob()?.sections?.ask?.ai === 'claude' && e0['ask-reset'].disabled === true);
  // a stored choice is shown, and a change keeps the rest of the blob (SPEC 9.2, item 6)
  const t1 = run(JSON.stringify({ v: 1, sections: { ask: { ai: 'claude' }, other: { x: 1 } } }), { hash: '#settings' });
  ok('stored Claude is selected', t1.els['ask-ai-claude'].checked && !t1.els['ask-ai-chatgpt'].checked && t1.els['ask-try'].textContent === 'Try it in Claude');
  const t6 = run(JSON.stringify({ v: 1, sections: { ask: { image: false } } }));
  ok('a stored "image": false loads unchecked, the preview without the image line', t6.els['ask-image'].checked === false && !t6.els['ask-preview'].textContent.includes(IMAGE_LINE) && askFromSection({ image: false }).image === false);
  ok('#settings scrolls to the panel', t1.els.settings.scrolled === true);
  t1.els['ask-ai-chatgpt'].checked = true;
  t1.els['ask-ai-claude'].checked = false;
  t1.els['ask-ai-chatgpt'].fire('change');
  ok('a change to ChatGPT keeps v, sections and the other section', JSON.stringify(t1.blob()) === JSON.stringify({ v: 1, sections: { ask: { ai: 'chatgpt' }, other: { x: 1 } } }), JSON.stringify(t1.blob()));
  // a change from a notes page arrives through the storage event
  t1.store.set(SITE_PREFS_KEY, JSON.stringify({ v: 1, sections: { ask: { ai: 'claude', prompt: 'Quiz me on {selection}' } } }));
  (t1.win.storage || []).forEach((f) => f({ key: SITE_PREFS_KEY }));
  ok('the storage event updates the panel', t1.els['ask-ai-claude'].checked && t1.els['ask-prompt'].value === 'Quiz me on {selection}');
  // a stored template the notes ignore is shown here to correct
  const t2 = run(JSON.stringify({ v: 1, sections: { ask: { prompt: 'no placeholder here' } } }));
  ok('a stored invalid template is shown with its problem', t2.els['ask-prompt'].value === 'no placeholder here' && t2.els['ask-status'].textContent.startsWith('Not saved: the prompt needs {selection}') && askFromSection(JSON.parse(t2.store.get(SITE_PREFS_KEY)!).sections.ask).prompt === null);
  const t5 = run(JSON.stringify({ v: 1, sections: { ask: { prompt: 'Explain {selection}\nWhere: {part}, {slide}' } } }));
  ok('a saved template with removed placeholders loads with the note and is still valid', t5.els['ask-prompt'].value === 'Explain {selection}\nWhere: {part}, {slide}' && t5.els['ask-removed'].hidden === false && t5.els['ask-removed'].textContent.startsWith('{part} and {slide} are no longer filled in') && t5.els['ask-preview'].textContent === 'Explain the words you select\nWhere: ,' && askFromSection({ prompt: 'Explain {selection}\nWhere: {part}, {slide}' }).prompt !== null);
  const t3 = run('not json');
  ok('a malformed blob reads as nothing stored', t3.els['ask-ai-chatgpt'].checked && t3.els['ask-prompt'].value === STANDARD_TEMPLATE);
  const t4 = run(null, { blocked: true });
  ok('storage blocked: the controls work and the status says so', t4.els['ask-prompt'].value === STANDARD_TEMPLATE && t4.els['ask-status'].textContent === 'This browser does not let the page save settings.');
  t4.els['ask-ai-claude'].checked = true;
  t4.els['ask-ai-chatgpt'].checked = false;
  t4.els['ask-ai-claude'].fire('change');
  ok('storage blocked: a choice still shows', t4.els['ask-try'].textContent === 'Try it in Claude' && t4.els['ask-status'].textContent === 'This browser does not let the page save settings.');

  // the Study notes helper in Settings (skill/helper-extension; UI_DECISIONS.md A.7 rule 15)
  ok('helper: the copies equal on the attached line', api.attachedLine === ATTACHED_LINE && api.helper === false);
  for (const [name, v] of [
    ['the attached line', { ...full, image: true, attached: true }],
    ['the attached line after a question', { ...full, question, inSolution: true, image: true, attached: true }],
    ['attached without the image', { ...full, image: false, attached: true }],
  ] as [string, Record<string, unknown>][]) {
    ok(`helper: copies equal, contextBlock, ${name}`, api.contextBlock(v) === contextBlock(v), JSON.stringify([api.contextBlock(v), contextBlock(v)]));
    ok(`helper: copies equal, fillTemplate, ${name}`, api.fillTemplate(STANDARD_TEMPLATE, v) === fillTemplate(STANDARD_TEMPLATE, v));
  }
  ok('helper: the markup, a block #helper inside Settings with the state line, the download and two steps', home.indexOf('id="helper"') > home.indexOf('id="ask-image-help"') && home.indexOf('id="helper"') < home.indexOf('id="ask-prompt"') && home.includes('<p class="hint helper-on" id="ask-helper-on" hidden>Slide attached automatically by the Study notes helper.</p>') && home.includes(`<a href="${HELPER_ZIP}" download="${HELPER_ZIP}">Download the helper (.zip)</a>`) && (home.slice(home.indexOf('id="ask-helper-off"'), home.indexOf('id="ask-prompt"')).match(/<li>/g) || []).length === 2 && home.includes('helium://extensions') && home.includes('Load unpacked') && home.includes('Allow access to file URLs'));
  ok('helper: the checkbox is described by its hint only (a hidden line is never read out)', home.includes('<input type="checkbox" id="ask-image" aria-describedby="ask-image-help" checked>'));
  ok('helper: the hint says a saved copy sends the slide with the helper', home.includes('Saved offline copies send text only, unless the helper below is installed.'));
  {
    const e = t0.els;
    ok('helper absent: the download shows, the attached line is hidden, the preview has the paste line', e['ask-helper-on'].hidden === true && e['ask-helper-off'].hidden === false && e['ask-preview'].textContent.includes(IMAGE_LINE) && !e['ask-preview'].textContent.includes(ATTACHED_LINE));
    const th = run(null, { helper: true, hash: '#helper' });
    ok('helper present: the attached line shows, the download is hidden', th.api.helper === true && th.els['ask-helper-on'].hidden === false && th.els['ask-helper-off'].hidden === true);
    ok('helper present: the preview ends its context with the attached line', th.els['ask-preview'].textContent === fillTemplate(STANDARD_TEMPLATE, { ...SAMPLE, image: true, attached: true }) && th.els['ask-preview'].textContent.includes(ATTACHED_LINE + '\n\nText:') && !th.els['ask-preview'].textContent.includes(IMAGE_LINE), th.els['ask-preview'].textContent);
    ok('helper present: the image off drops the line', (() => { th.els['ask-image'].checked = false; th.els['ask-image'].fire('change'); return !th.els['ask-preview'].textContent.includes(ATTACHED_LINE); })());
    ok('#helper scrolls to the helper block, not the panel', th.els.helper.scrolled === true && !th.els.settings.scrolled);
    const tx = run(null, { hash: '#settings' });
    ok('#settings still scrolls to the panel', tx.els.settings.scrolled === true && !tx.els.helper.scrolled);
  }
}

// the helper's zip (docs/study-notes-helper.zip): what it holds, its bytes, and check
{
  // a small reader of stored zips: the central directory, each file's bytes and CRC
  const readZip = (b: Buffer) => {
    const end = b.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
    const n = b.readUInt16LE(end + 10);
    let at = b.readUInt32LE(end + 16);
    const out: { name: string; data: Buffer; crc: number; method: number; mode: number }[] = [];
    for (let i = 0; i < n; i++) {
      const nameLen = b.readUInt16LE(at + 28);
      const name = b.subarray(at + 46, at + 46 + nameLen).toString('utf8');
      const off = b.readUInt32LE(at + 42);
      const size = b.readUInt32LE(at + 24);
      const local = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28);
      out.push({ name, data: b.subarray(local, local + size), crc: b.readUInt32LE(at + 16), method: b.readUInt16LE(at + 10), mode: b.readUInt32LE(at + 38) >>> 16 });
      at += 46 + nameLen + b.readUInt16LE(at + 30) + b.readUInt16LE(at + 32);
    }
    return out;
  };
  const zip = helperZip();
  ok('helper zip: made from skill/helper-extension', !!zip && zip.length > 1000);
  const entries = zip ? readZip(zip) : [];
  const want = fs.readdirSync(HELPER_DIR).filter((f) => !f.startsWith('.')).sort();
  ok('helper zip: every file of the folder under study-notes-helper/, sorted, no dot files', JSON.stringify(entries.map((e) => e.name)) === JSON.stringify(want.map((f) => `study-notes-helper/${f}`)), entries.map((e) => e.name).join(', '));
  ok('helper zip: holds the manifest, the three scripts, the README and the icons', ['manifest.json', 'core.js', 'notes.js', 'chat.js', 'README.md', 'icon-48.png', 'icon-128.png'].every((f) => want.includes(f)));
  ok('helper zip: each file stored with its own bytes, plain files', entries.every((e) => e.method === 0 && e.mode === 0o100644 && e.data.equals(fs.readFileSync(path.join(HELPER_DIR, e.name.replace(/^study-notes-helper\//, ''))))));
  const crcOf = (b: Buffer) => {
    let c = 0xffffffff;
    for (const x of b) {
      c ^= x;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    return (c ^ 0xffffffff) >>> 0;
  };
  ok('helper zip: each CRC is right', entries.every((e) => e.crc === crcOf(e.data)));
  ok('helper zip: the same bytes every time', !!zip && zip.equals(helperZip()!));
  ok('helper zip: storedZip of nothing is an empty zip', storedZip([]).length === 22 && storedZip([]).readUInt32LE(0) === 0x06054b50);
  // a scratch folder with a dot file: the dot file stays out
  const dir = path.join(root, 'helper-copy');
  fs.mkdirSync(dir);
  for (const f of want) fs.copyFileSync(path.join(HELPER_DIR, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, '.DS_Store'), 'x');
  ok('helper zip: a Finder .DS_Store changes nothing', !!zip && zip.equals(helperZip(dir)!));
  ok('helper zip: no folder, no zip', helperZip(path.join(root, 'nope')) === null);
  // site.ts writes it beside the home page, and check wants it current
  const repo4 = path.join(root, 'repo4');
  fs.mkdirSync(path.join(repo4, 'skill'), { recursive: true });
  fs.mkdirSync(path.join(repo4, 'docs'));
  addSubject(repo4, 'zz', write('ZZ.html', page('zznotes')), { title: 'Zz', date: '2026-12-09' });
  const zf = path.join(repo4, 'docs', HELPER_ZIP);
  ok('helper zip: written beside the home page, and check passes', fs.existsSync(zf) && fs.readFileSync(zf).equals(zip!) && checkSite(repo4).errors.length === 0, checkSite(repo4).errors.join('; '));
  fs.writeFileSync(zf, Buffer.concat([zip!, Buffer.from([0])]));
  ok('helper zip: check finds a stale zip', checkSite(repo4).errors.some((e) => e.includes(`docs/${HELPER_ZIP} is not the zip`)));
  fs.rmSync(zf);
  ok('helper zip: check finds a missing zip', checkSite(repo4).errors.some((e) => e.includes(`docs/${HELPER_ZIP} is missing`)));
}

fs.rmSync(root, { recursive: true, force: true });
console.log(`site.check: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
