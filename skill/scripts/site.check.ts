// Self-check of site.ts on a scratch repo under /tmp (plain node). Exit 1 on any failure.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { addSubject, checkSite, pageIcon, readManifest, removeSubject, renderIndex, setupPrompt, storagePrefixes, subjectIcons } from './site.ts';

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
  ok('each card has an open link and a save link', (home.match(/class="open"/g) || []).length === 2 && (home.match(/download=/g) || []).length === 2);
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

fs.rmSync(root, { recursive: true, force: true });
console.log(`site.check: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
