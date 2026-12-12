// Fixture of scripts/intake-rules.check.ts: one unit (M1, three slides) with
// its instructor notes (N1, two pages, shown as links, every page covered).
// intake-rules.check.ts copies this folder to /tmp and adds the slide index
// and images; nothing here is ever built.
const config = {
  id: 'intakefixture',
  storagePrefix: 'intakefixturenotes',
  tmpPrefix: 'intake-fixture',
  pageTitle: 'Intake fixture',
  docTitle: 'Intake fixture',
  output: { html: 'Intake_Fixture.html' },
  ui: { unit: 'Module', units: 'Modules' },
  lectures: [{ id: 'M1', n: 1, label: 'Module 1', title: 'Paradigms', deck: { pdf: 'none.pdf', pages: 3, render: [1280, 720] } }],
  sources: [{ id: 'N1', unit: 'M1', kind: 'pages', label: 'Module 1 notes', pdf: 'none-notes.pdf', pages: 2, render: [1000, 1414], cover: 'all', show: 'link' }],
  parts: [{ file: 'part1', lecture: 'M1', idPrefix: 'm1-' }],
  widgetPacks: [],
  paths: { content: './web-content', ratings: './ratings', output: './out' },
  checks: { registry: {}, verified: {}, minFigures: 0, minQuestions: 0, explain: 'off' },
};
export default config;
