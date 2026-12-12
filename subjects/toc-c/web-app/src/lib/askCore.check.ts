// Self-check of lib/askCore.ts (Ask AI about a selection, ratings/ask-ai/SPEC.md 9.3).
// Run: node src/lib/askCore.check.ts
import {
  AI_NAME,
  ASK_ADDRESS,
  ATTACHED_LINE,
  HELPER_ACK,
  HELPER_HASH,
  HELPER_PROTOCOL,
  HELPER_SLIDE,
  HELPER_TOKEN_LENGTH,
  HOLDS_SHARE,
  BEFORE_MIN,
  CONTEXT_MAX,
  CUT_LINE,
  AROUND_MAX,
  IMAGE_LINE,
  NEW_CHAT,
  PLACEHOLDERS,
  REMOVED_PLACEHOLDERS,
  SITE_PREFS_KEY,
  SPOT_GAP,
  SPOT_REACH,
  STANDARD_TEMPLATE,
  TEMPLATE_MAX,
  URL_MAX,
  askFromSection,
  askSectionOf,
  aroundText,
  askGone,
  attachWay,
  buildAsk,
  captionText,
  chooseSpot,
  clipEnd,
  clipStart,
  contextBlock,
  fillTemplate,
  helperLink,
  helperPresent,
  helperToken,
  helperUrl,
  holdsMost,
  imageCopyPossible,
  linkFor,
  plainPath,
  plainTitle,
  pointsAway,
  promptLink,
  serialise,
  slideFor,
  topicOf,
  unpoint,
  usable,
  validateTemplate,
  visibleLength,
} from './askCore.ts';
import type { AskValues, Box, SNode, SpotInput } from './askCore.ts';

let passed = 0;
let failed = 0;
function ok(cond: boolean, name: string, info = '') {
  if (cond) passed++;
  else {
    failed++;
    console.log('FAIL', name, info ? `\n     ${info}` : '');
  }
}

/* ------------------------------------------------------------- constants */

ok(SITE_PREFS_KEY === 'study-notes:site-prefs', 'the site key');
// the key must not read as a storage prefix in publish.ts or site.ts
const TAIL = /(?::(?:v1|scroll|sol|pins|panel|figdark|study|slidelink|scroll-lec)\b|-slides\b)/;
const prefixRe = () => new RegExp(String.raw`["'\x60]([a-z][a-z0-9_-]*?)` + TAIL.source, 'g');
ok(!prefixRe().test(`'${SITE_PREFS_KEY}'`) && !prefixRe().test(`"${SITE_PREFS_KEY}"`), 'the site key is not read as a storage prefix');
ok(ASK_ADDRESS.chatgpt === 'https://chatgpt.com/?q=' && ASK_ADDRESS.claude === 'https://claude.ai/new?q=', 'the two prompt addresses');
ok(NEW_CHAT.chatgpt === 'https://chatgpt.com/' && NEW_CHAT.claude === 'https://claude.ai/new', 'the two new chat pages');
ok(AI_NAME.chatgpt === 'ChatGPT' && AI_NAME.claude === 'Claude', 'the names');
ok(STANDARD_TEMPLATE.includes('{selection}') && STANDARD_TEMPLATE.includes('{context}') && STANDARD_TEMPLATE.includes('{subject}'), 'the standard template uses selection, context and subject');
ok(validateTemplate(STANDARD_TEMPLATE).ok && validateTemplate(STANDARD_TEMPLATE).unknown.length === 0 && validateTemplate(STANDARD_TEMPLATE).removed.length === 0, 'the standard template is valid');
ok(PLACEHOLDERS.join() === 'selection,context,subject,lecture,section', 'the placeholder list');
ok(REMOVED_PLACEHOLDERS.join() === 'part,slide,page', 'the removed placeholders');
ok(!/[\u2013\u2014]/.test(STANDARD_TEMPLATE + CUT_LINE + IMAGE_LINE), 'no em or en dash in the strings');
ok(
  STANDARD_TEMPLATE ===
    'This text is from my own course notes on {subject}. Explain the concept or the question in simple terms, in depth, without using complicated terms. If you use any terms then explain that. You may assume that I know the basic terms which are required so no need to explain everything from scratch. Use visuals, SVGs, or in-chat visualisations wherever possible to make the explanation easier.\n{context}\n\nText:\n"""\n{selection}\n"""',
  "the standard template is the user's own wording, the context right after it",
);
ok(IMAGE_LINE === 'The image I will paste is the lecture slide this text is based on.' && CONTEXT_MAX === 1200 && BEFORE_MIN === 40, 'the image line, the context cap and the shortest paragraph before');
// the user's own instruction says "the concept or the question" (the selected one), so only the slide and lecture words are tested here
ok(!/\b(?:slides?|lectures?)\b/i.test(STANDARD_TEMPLATE), 'the standard template names no slide or lecture');

/* ------------------------------------------------------------- template */

ok(validateTemplate('').error === 'empty' && validateTemplate('  \n ').error === 'empty', 'empty is refused');
ok(validateTemplate('Explain this').error === 'selection', 'a template without {selection} is refused');
ok(validateTemplate('{selection}' + 'x'.repeat(TEMPLATE_MAX)).error === 'long', 'over 1,200 characters is refused');
ok(validateTemplate('{selection}' + 'x'.repeat(TEMPLATE_MAX - 11)).ok, 'exactly 1,200 characters is allowed');
{
  const v = validateTemplate('Explain {selection} for {name} with $\\frac{a}{b}$ and {Subject} {name}');
  ok(v.ok && v.unknown.join() === '{name},{Subject}' && !v.removed.length, 'unknown braces are allowed and listed once; one letter TeX groups are not names', v.unknown.join());
  const r = validateTemplate('{selection} from {slide}, {part} and {slide} on {page} ({exam})');
  ok(r.ok && r.removed.join() === '{slide},{part},{page}' && r.unknown.join() === '{exam}', 'removed placeholders are allowed and listed apart from unknown names', JSON.stringify(r));
}
ok(validateTemplate(42).error === 'empty', 'not a string reads as empty');

const ctx: AskValues = {
  selection: 'variable shifting, wide addition',
  subject: 'Computer Architecture',
  lecture: 'Arithmetic for Computers',
  section: 'Floating-Point Addition and Multiplication > Floating-Point Addition Hardware',
  around: 'Because floating-point addition needs exponent comparison, variable shifting, wide addition, normalization, and rounding, it is far more complex and takes more clock cycles than integer addition.',
};
const INSTR = 'This text is from my own course notes on Computer Architecture. Explain the concept or the question in simple terms, in depth, without using complicated terms. If you use any terms then explain that. You may assume that I know the basic terms which are required so no need to explain everything from scratch. Use visuals, SVGs, or in-chat visualisations wherever possible to make the explanation easier.';
ok(
  fillTemplate(STANDARD_TEMPLATE, ctx) ===
    INSTR + '\nTopic: Arithmetic for Computers > Floating-Point Addition and Multiplication > Floating-Point Addition Hardware\nSurrounding text, for context: "' + ctx.around + '"\n\nText:\n"""\nvariable shifting, wide addition\n"""',
  'the filled standard template',
  JSON.stringify(fillTemplate(STANDARD_TEMPLATE, ctx)),
);
ok(contextBlock({}) === '' && contextBlock({ lecture: '', section: '', around: '' }) === '', 'an empty context is empty');
ok(contextBlock({ section: 'A > B' }) === 'Topic: A > B', 'the context leaves out what is not known');
ok(topicOf('Pipelined Hazards', 'Pipelined Hazards: Data Hazards, Forwarding and Stalls > Data Hazards in the Pipeline') === 'Pipelined Hazards: Data Hazards, Forwarding and Stalls > Data Hazards in the Pipeline', 'the lecture is left out when the first title holds it');
ok(topicOf('Arithmetic for Computers', 'Binary Division') === 'Arithmetic for Computers > Binary Division' && topicOf('', 'A') === 'A' && topicOf('L', '') === 'L', 'the lecture leads the path otherwise');
ok(
  fillTemplate(STANDARD_TEMPLATE, { ...ctx, lecture: '', section: '', around: '' }) === INSTR + '\n\nText:\n"""\nvariable shifting, wide addition\n"""',
  'no context: no blank lines left behind',
);
ok(fillTemplate('{selection} in {subject}', { ...ctx, selection: 'about {subject} and {context}' }) === 'about {subject} and {context} in Computer Architecture', 'one pass: inserted text is not expanded again');
ok(fillTemplate('{lecture}|{section}|{unknown}', ctx) === 'Arithmetic for Computers|Floating-Point Addition and Multiplication > Floating-Point Addition Hardware|{unknown}', 'lecture, section and unknown braces');
ok(fillTemplate('Explain {selection}.\nSlide: {slide}\nFrom {part} of {page}.', ctx) === 'Explain variable shifting, wide addition.\nSlide:\nFrom  of .', 'a removed placeholder becomes nothing');
ok(fillTemplate('a   \n\n\n\n\nb  \n', {}) === 'a\n\nb', 'tidy: spaces before line ends, blank lines, trim');
{
  // nothing the assistant cannot see: the prompt of a passage under numbered titles
  const p = fillTemplate(STANDARD_TEMPLATE, { selection: 'stall', subject: 'Computer Architecture', lecture: plainTitle('Lectures 21 to 25: Pipelined Hazards'), section: plainPath(['Memory Hierarchy (slides 1 to 34)', '4. Microprogrammed Control', 'Finding the Dependences on Slide 4']), around: '' });
  { const added = p.slice(p.indexOf('Topic:')); ok(!pointsAway(added) && !/\d/.test(p), 'a prompt with numbered titles carries no number', JSON.stringify(p)); }
}

/* ----------------------------------------------------------------- words */

const titles: [string, string][] = [
  ['Memory Hierarchy (slides 1 to 34)', 'Memory Hierarchy'],
  ['Pipelined Architecture (slides 33 to 62)', 'Pipelined Architecture'],
  ['4. Microprogrammed Control', 'Microprogrammed Control'],
  ['Lecture 14: Caches', 'Caches'],
  ['Lectures 1 to 3: Introduction and CPU Performance Measurement', 'Introduction and CPU Performance Measurement'],
  ['L14: Virtual Memory', 'Virtual Memory'],
  ['Part 2: Lectures 21 to 43', ''],
  ['Lecture 14', ''],
  ['L14', ''],
  ['Lectures 1 to 20', ''],
  ['Slide 3', ''],
  ['Finding the Dependences on Slide 4', 'Finding the Dependences'],
  ['CPI Example-2: Comparing Two Code Sequences', 'CPI Example: Comparing Two Code Sequences'],
  ['1-bit Predictor', '1-bit Predictor'],
  ['A (1,1) Predictor', 'A (1,1) Predictor'],
  ['IEEE 754 Floating-Point Representation', 'IEEE 754 Floating-Point Representation'],
  ['Instruction Level Parallelism I: Dependences and Loop Unrolling', 'Instruction Level Parallelism I: Dependences and Loop Unrolling'],
  ['Defining Performance, Execution Time and Performance Equation I', 'Defining Performance, Execution Time and Performance Equation I'],
  ['2.5 GHz and Beyond', '2.5 GHz and Beyond'],
  ['Question 3: Overflow', 'Overflow'],
];
for (const [t, want] of titles) ok(plainTitle(t) === want, `plainTitle: ${t}`, JSON.stringify(plainTitle(t)));
ok(plainPath(['Memory Hierarchy (slides 35 to 69)', 'Memory Hierarchy', 'Associativity and Miss Rate']) === 'Memory Hierarchy > Associativity and Miss Rate', 'plainPath: a title repeated after cleaning is left out');
ok(pointsAway('see Slide 4') && pointsAway('as Figure 8 shows') && pointsAway('in Lecture 14') && pointsAway('the slides reuse the names') && pointsAway('the figure above') && pointsAway('CPI Example-1'), 'pointsAway: slides and numbered parts of the notes');
ok(!pointsAway('a 1-bit predictor at 4 GHz') && !pointsAway('a table of results') && !pointsAway('in this course'), 'pointsAway: plain words and quantities');
ok(!pointsAway('An L1 cache miss costs more than an L2 hit'), 'pointsAway: "L1" in running text is a cache level, not a lecture');

/* ------------------------------------------------- context: references */

const unpointed: [string, string][] = [
  ['MIPS uses two\'s complement representation (Slide 6). The MSB is negative.', "MIPS uses two's complement representation. The MSB is negative."],
  ['It specifies two formats ([Slide 18], [Slide 19]) for C.'.replace(/\[|\]/g, ''), 'It specifies two formats for C.'],
  ['Memory Hierarchy (slides 1 to 34) and more', 'Memory Hierarchy and more'],
  ['Consider the 1-bit full adder equations from Slide 6.', 'Consider the 1-bit full adder equations.'],
  ['Using Design Principles 1 and 2 from Slides 6 and 7, state one cost.', 'Using Design Principles 1 and 2, state one cost.'],
  ['Examine the wiring in Figure 7 and Figure 8 closely.', 'Examine the wiring closely.'],
  ['Look at the five eras in Figure 2. Why did growth drop?', 'Look at the five eras. Why did growth drop?'],
  ['Refer to the PLA (Figure 12) for the outputs.', 'Refer to the PLA for the outputs.'],
  ['An L1 cache miss (about 100 cycles) and part (a).', 'An L1 cache miss (about 100 cycles) and part (a).'],
];
for (const [s, want] of unpointed) ok(unpoint(s) === want, `unpoint: ${s}`, JSON.stringify(unpoint(s)));
ok(usable('Give the leftmost bit weight $-2^{n-1}$ (Slide 6).') && usable('Two formats on Slide 19 exist.'), 'usable: references in parentheses or after "on" are dropped first');
ok(!usable('Figure 8 shows the refined hardware.') && !usable('Slide 12 introduces the multiplier:') && !usable('  ') && !usable('$x$'), 'usable: refused when it still points away, or has no words');

/* --------------------------------- context: captions with no slide number */

// Revise QA1 209(i): a caption that names its slide was refused whole, so a
// figure note's prompt had no caption. captionText keeps its words instead.
{
  const qa = 'Slide 4 on a multiple clock cycle diagram: one arrow from the register write of the first instruction to each later read of the same register.';
  const want = 'A multiple clock cycle diagram: one arrow from the register write of the first instruction to each later read of the same register.';
  ok(!usable(qa) && captionText(qa) === want, 'captionText: QA1 209(i), Part 2 Figure 1, "Slide 4 on a ..." keeps its words', JSON.stringify(captionText(qa)));
  const caps: [string, string][] = [
    ['Slide 4 redrawn: three loads on the single-cycle processor (top, 8 ns clock) and on the pipeline (bottom, 2 ns clock).', 'Three loads on the single-cycle processor (top, 8 ns clock) and on the pipeline (bottom, 2 ns clock).'],
    ['Slides 15 to 19: which instruction is in each stage in CC3 to CC6, with the forwards into EX drawn as arrows.', 'Which instruction is in each stage in CC3 to CC6, with the forwards into EX drawn as arrows.'],
    ['Slide 9: the program of slide 4 with forwarding, where the second instruction takes the new value from EX/MEM.', 'The program with forwarding, where the second instruction takes the new value from EX/MEM.'],
    ["Slide 14's code with its two paths: the branch skips the two dashed instructions when taken.", 'The code with its two paths: the branch skips the two dashed instructions when taken.'],
    ["21-cycle multicycle execution timeline for Slide 11's five-instruction sequence (lw, lw, beq, add, sw).", '21-cycle multicycle execution timeline for the five-instruction sequence (lw, lw, beq, add, sw).'],
    ['PC-relative branch target calculation: the offset is multiplied by 4 and added to PC + 4, illustrated with the Slide 22 beq encoding.', 'PC-relative branch target calculation: the offset is multiplied by 4 and added to PC + 4, illustrated with the beq encoding.'],
    ['Register write-back paths: R-type in Step 4 (left, Slides 21 and 33) under canonical Slide 24 mux polarity.', 'Register write-back paths: R-type in Step 4 under canonical mux polarity.'],
    ['The 2-bit predictor as the slide 7 figure draws it: four states, with taken and not taken arrows.', 'The 2-bit predictor: four states, with taken and not taken arrows.'],
    ['CPI Example-2 from Slide 31: instruction counts (top) and total clock cycles (bottom) by instruction class.', 'CPI Example: instruction counts (top) and total clock cycles (bottom) by instruction class.'],
    ['One reorder buffer entry with its four fields (slide 7), filled for the load just after it issues, and the four columns in which the snapshot slides print an entry.', 'One reorder buffer entry with its four fields, filled for the load just after it issues.'],
    ["Moore's Law trend redrawn: transistor counts per chip on a logarithmic vertical scale (Figure 2).", "Moore's Law trend redrawn: transistor counts per chip on a logarithmic vertical scale."],
    ['Figure 8 shows the refined hardware.', ''],
    ['Slide 12', ''],
  ];
  for (const [c, w] of caps) ok(captionText(c) === w, `captionText: ${c.slice(0, 60)}`, JSON.stringify(captionText(c)));
  ok(caps.every(([c]) => !pointsAway(captionText(c))), 'captionText: what it gives never points at a slide or a numbered figure');
  const cb = contextBlock({ section: 'Data Hazards in the Pipeline > Finding the Dependences', caption: captionText(qa), around: 'Each row is one instruction' });
  ok(
    cb === 'Topic: Data Hazards in the Pipeline > Finding the Dependences\nThe text explains a figure captioned: "' + want + '"\nSurrounding text, for context: "Each row is one instruction"' && !/Figure \d|Slide \d/.test(cb),
    'context: QA1 209(i), the figure note gets its caption, number-free',
    JSON.stringify(cb),
  );
}

/* ------------------------------- context: an excerpt the selection holds */

// Revise QA1 156: the whole question selected (its "Figure 2" link and all)
// still got a "Question:" block, because the question unpoint cleaned is no
// longer a substring of the selection. holdsMost compares words.
{
  const title = "Estimating transistor growth under Moore's Law";
  const raw =
    "Suppose a microprocessor built in 1995 contains $2.5 \\times 10^6$ transistors.\n\n- (a) Assuming transistor counts double strictly every $2$ years under Moore's Law, how many transistors would a chip built in 2005 contain?\n- (b) Look at the five eras in Figure 2. Why did single-core performance growth drop from $52\\%$ per year to $3.5\\%$ per year after 2015 even though transistor counts kept rising?";
  const body = unpoint(raw);
  ok(body.indexOf('Figure 2') === -1 && raw.indexOf(body) === -1, 'holdsMost: the cleaned question is not a substring of the selected one (the QA1 cause)');
  ok(HOLDS_SHARE === 0.9, 'holdsMost: 90 percent of the words');
  ok(holdsMost(raw, body), 'holdsMost: QA1 156, the whole question selected with its Figure 2 link holds the question');
  ok(holdsMost('Question 1: ' + title + '\n\n' + raw, body), 'holdsMost: the same selection started at the title');
  ok(holdsMost(raw.replace(/ even though transistor counts kept rising\?$/, ''), body), 'holdsMost: nearly all (the last five words left out) still holds it');
  ok(!holdsMost(raw.split('\n\n')[1], body), 'holdsMost: parts (a) and (b) without the opening sentence do not hold it');
  ok(!holdsMost(raw.split('\n').pop() || '', body), 'holdsMost: part (b) alone does not hold it');
  ok(!holdsMost('Number of doubling periods: $10 / 2 = 5\\text{ doublings}$.', body), 'holdsMost: a solution line does not hold it');
  ok(holdsMost('Given $N_0=2.5\\times10^6$  in   1995.', 'Given $N_0 = 2.5 \\times 10^6$ in 1995.'), 'holdsMost: white space and maths spacing do not count');
  ok(holdsMost('the cost is 5 doublings', '$5\\text{ doublings}$'), 'holdsMost: \\text{...} reads as its words');
  ok(!holdsMost('anything', '') && !holdsMost('anything', '$+$ .'), 'holdsMost: an excerpt with no words is never held');
  ok(holdsMost('A B c d e f g h i j extra words', 'a b c d e f g h i j') && !holdsMost('a b c d e f g h', 'a b c d e f g h i j'), 'holdsMost: at least 9 of 10 words, case ignored');
  ok(!holdsMost('the the the', 'the cache the miss'), 'holdsMost: a word counts as often as it is in the selection');
  // the prompt the page then makes: no Question block, the topic only
  const p = fillTemplate(STANDARD_TEMPLATE, {
    selection: raw,
    subject: 'Computer Architecture',
    lecture: 'Introduction and CPU Performance Measurement',
    section: "Course Scope, Technology Trends and Moore's Law > Uniprocessor Performance, Feature Size and Transistor Cost",
    around: '',
    ...(holdsMost(raw, body) ? {} : { question: title + '\n\n' + body }),
  });
  ok(!p.includes('Question:') && p.split(body.slice(0, 40)).length === 2 && p.endsWith('Text:\n"""\n' + raw + '\n"""'), 'context: QA1 156, a whole question selected gets no Question block', p.slice(0, 200));
  // a key idea or paragraph the selection holds is left out the same way
  const key = 'The design: Give the leftmost bit weight $-2^{n-1}$ so negative numbers need no extra sign bit.';
  ok(holdsMost('The design\n\nGive the leftmost bit weight $-2^{n-1}$ so negative numbers need no extra sign bit. Then more text follows.', key), 'holdsMost: a selection running through the key idea holds it');
  ok(!holdsMost('Then more text follows here.', key), 'holdsMost: a selection after the key idea does not');
}

/* ----------------------------------------------------- context: cutting */

{
  const sents = Array.from({ length: 40 }, (_, i) => `Sentence ${i} says $x_{${i}} = ${i}$ here.`).join(' ');
  const a = clipStart(sents, 300);
  ok(a.length <= 300 && a.endsWith('here. ...') && sents.startsWith(a.slice(0, -4)), 'clipStart: after the last whole sentence that fits, then "..."', JSON.stringify(a.slice(-40)));
  const b = clipEnd(sents, 300);
  ok(b.length <= 300 && b.startsWith('... Sentence ') && sents.endsWith(b.slice(4)), 'clipEnd: the last whole sentences, "..." first', JSON.stringify(b.slice(0, 40)));
  const words = Array.from({ length: 200 }, (_, i) => `w${i}`).join(' ') + ' $a + b + c$ end';
  const c = clipStart(words, 150);
  ok(c.length <= 150 && c.endsWith('...') && !/\$/.test(c), 'clipStart: no sentence end: at white space, with "..."', c);
  const f = clipStart('Before $' + 'x + '.repeat(60) + 'y$ after. ' + 'More words here. '.repeat(10), 120);
  ok((f.match(/\$/g) || []).length % 2 === 0, 'clipStart: never inside a formula', f);
  const code = clipStart('Run this:\n\n```mips\n' + 'sw $t2, 4($t1)\n'.repeat(40) + '```\n\nThen stop.', 200);
  ok((code.match(/```/g) || []).length === 2 && code.endsWith('\n```'), 'clipStart: a code block cut open is closed', JSON.stringify(code.slice(-30)));
  ok(clipStart('short', 10) === 'short' && clipStart('x'.repeat(100), 30) === '', 'clipStart: short text as it is; under 40 characters of room nothing');
}

/* ----------------------------------------------------- context: the block */

{
  const base = { lecture: 'Arithmetic for Computers', section: "Signed Numbers > Two's Complement" };
  const q = 'Overflow in a sum\n\nAdd $0111_2$ and $0001_2$ in 4-bit two\'s complement.\n\n- (a) What is the sum?\n- (b) Did it overflow?';
  ok(
    contextBlock({ ...base, question: q }) === "Topic: Arithmetic for Computers > Signed Numbers > Two's Complement\nQuestion:\n\"\"\"\n" + q + '\n"""',
    'context: a selection in a question gets the whole question between lines of three quote marks',
    JSON.stringify(contextBlock({ ...base, question: q })),
  );
  ok(contextBlock({ ...base, question: q, inSolution: true }).includes('\nThe text is from the worked solution to this question:\n"""\nOverflow in a sum\n'), 'context: in the worked solution, the question is named as its question');
  ok(
    contextBlock({ ...base, summary: 'The design: Give the leftmost bit weight $-2^{n-1}$.', before: 'Something else.' }) === "Topic: Arithmetic for Computers > Signed Numbers > Two's Complement\nSummary of the topic: \"The design: Give the leftmost bit weight $-2^{n-1}$.\"",
    'context: the key idea is preferred to the paragraph before',
  );
  ok(contextBlock({ before: 'Unsigned binary cannot store negative numbers.' }) === 'Paragraph before the text: "Unsigned binary cannot store negative numbers."', 'context: the paragraph before when there is no key idea');
  ok(contextBlock({ caption: 'Moore\'s Law trend redrawn.' }) === 'The text explains a figure captioned: "Moore\'s Law trend redrawn."', 'context: a figure note gets the caption');
  ok(contextBlock({ tableHead: '| Metric | Value |', tableRow: '| Speed | 4 GHz |' }) === 'Table header: | Metric | Value |\nTable row: | Speed | 4 GHz |', 'context: a table cell gets the header row and its row');
  ok(contextBlock({ tableRow: '| Speed | 4 GHz fast |', around: '4 GHz fast' }) === 'Table row: | Speed | 4 GHz fast |', 'context: the surrounding sentence goes when an excerpt already holds it');
  ok(contextBlock({ before: 'One. Two.', around: 'three words here' }).endsWith('\nSurrounding text, for context: "three words here"'), 'context: the surrounding sentence stays when it adds something');
  ok(contextBlock({ section: 'A', image: true }) === 'Topic: A\n' + IMAGE_LINE && !contextBlock({ section: 'A', image: false }).includes('image'), 'context: the image line last, only with the picture');
  ok(contextBlock({ question: q, image: true, around: 'x y' }).split('\n').slice(-2).join('\n') === 'Surrounding text, for context: "x y"\n' + IMAGE_LINE, 'context: the order ends with the surrounding sentence, then the image line');
  // the cap: CONTEXT_MAX shared, the question first
  const longQ = Array.from({ length: 80 }, (_, i) => `Part ${i} of the question asks for $y_{${i}}$.`).join(' ');
  const longP = Array.from({ length: 60 }, (_, i) => `Fact ${i} holds.`).join(' ');
  const cb = contextBlock({ question: longQ, before: longP, caption: longP, tableHead: longP, tableRow: longP });
  const added = cb.replace(/^Question:\n"""\n|\n"""$/gm, '');
  const excerpts = cb.split('\n').filter((l) => !/^(?:Question:|"""|Topic:)/.test(l)).map((l) => l.replace(/^[^:]+: "?/, '').replace(/"$/, ''));
  ok(excerpts.join('').length <= CONTEXT_MAX && cb.includes('Part 0 of the question') && /\.\.\.\n"""/.test(cb), 'context: the excerpts together stay within 1,200 characters, the question cut at a sentence', `${excerpts.join('').length} ${added.length}`);
  const cut = contextBlock({ before: longP });
  ok(cut.startsWith('Paragraph before the text: "... Fact ') && cut.endsWith('Fact 59 holds."') && cut.length <= 700 + 40, 'context: a long paragraph before keeps its end (the sentences next to the text)', cut.slice(0, 60));
}
{
  // the filled standard template with everything a solution line in a question with a slide gets
  const p = fillTemplate(STANDARD_TEMPLATE, {
    selection: '$10 / 2 = 5$ doublings',
    subject: 'Computer Architecture',
    lecture: 'Introduction and CPU Performance Measurement',
    section: 'Moore\'s Law',
    around: '',
    question: 'Transistor growth\n\nHow many transistors?',
    inSolution: true,
    image: true,
  });
  ok(
    p.endsWith('easier.\nTopic: Introduction and CPU Performance Measurement > Moore\'s Law\nThe text is from the worked solution to this question:\n"""\nTransistor growth\n\nHow many transistors?\n"""\n' + IMAGE_LINE + '\n\nText:\n"""\n$10 / 2 = 5$ doublings\n"""'),
    'the filled template: instruction, topic, question, image line, blank line, Text',
    JSON.stringify(p.slice(380)),
  );
}

/* ------------------------------------------------------------ the slide */

ok(slideFor(['L7-32', 'L7-33'], 'L7-33') === 'L7-33' && slideFor(['L7-32', 'L7-33'], 'L7-40') === 'L7-32' && slideFor(['L7-32'], '') === 'L7-32', 'slideFor: the shown slide when it is in the set, else the first');
ok(slideFor([], 'L7-3') === '' && slideFor(null, 'L7-3') === '' && slideFor(undefined, '') === '', 'slideFor: a notes only passage has none');
{
  const env = { protocol: 'https:', secure: true, write: true, item: true, png: true };
  ok(imageCopyPossible(env) && imageCopyPossible({ ...env, protocol: 'http:' }), 'image copy: https, and http on localhost (a secure context)');
  ok(!imageCopyPossible({ ...env, protocol: 'file:' }) && !imageCopyPossible({ ...env, secure: false }), 'image copy: not from a saved file, not without a secure context');
  ok(!imageCopyPossible({ ...env, item: false }) && !imageCopyPossible({ ...env, write: false }) && !imageCopyPossible({ ...env, png: false }), 'image copy: not without ClipboardItem, clipboard.write or image/png');
}

/* ------------------------------------------------ the Study notes helper */

ok(ATTACHED_LINE === 'The attached image is the lecture slide this text is based on.' && !/[\u2013\u2014]/.test(ATTACHED_LINE), 'the helper line, word for word');
ok(HELPER_PROTOCOL === 1 && HELPER_SLIDE === 'study-notes-helper/slide' && HELPER_ACK === 'study-notes-helper/ack' && HELPER_HASH === 'sn' && HELPER_TOKEN_LENGTH === 22, 'the helper protocol constants');
// the message types must not read as storage keys (publish.ts: "study-notes:" keys; site.ts: prefix tails)
ok(!/study-notes:/.test(HELPER_SLIDE + HELPER_ACK) && !TAIL.test(`'${HELPER_SLIDE}'`) && !TAIL.test(`'${HELPER_ACK}'`), 'the helper message types are not storage keys');
ok(contextBlock({ section: 'A', image: true, attached: true }) === 'Topic: A\n' + ATTACHED_LINE, 'context: the helper line in place of the paste line');
ok(contextBlock({ section: 'A', image: false, attached: true }) === 'Topic: A', 'context: no line at all with the image off');
ok(contextBlock({ section: 'A', image: true, attached: false }) === 'Topic: A\n' + IMAGE_LINE, 'context: the paste line without the helper');
{
  const p = fillTemplate(STANDARD_TEMPLATE, { selection: 's', subject: 'X', lecture: '', section: 'A', around: 'a s b', image: true, attached: true });
  ok(p.endsWith('easier.\nTopic: A\nSurrounding text, for context: "a s b"\n' + ATTACHED_LINE + '\n\nText:\n"""\ns\n"""') && !p.includes(IMAGE_LINE), 'the filled template with the helper: its line last in the context', JSON.stringify(p));
}
ok(helperPresent('1') && !helperPresent('2') && !helperPresent('') && !helperPresent(null) && !helperPresent(undefined), 'the helper mark: version 1 only');
{
  const z = helperToken(new Uint8Array(16));
  const f = helperToken(new Uint8Array(16).fill(255));
  const mixed = helperToken([0, 16, 131, 16, 81, 135, 32, 146, 139, 48, 211, 143, 65, 20, 151, 81]);
  ok(z === 'A'.repeat(22) && f === '_'.repeat(21) + 'w' && mixed.length === 22 && /^[A-Za-z0-9_-]{22}$/.test(mixed), 'helperToken: 16 bytes give 22 base64url characters', `${z} ${f} ${mixed}`);
  ok(mixed === Buffer.from([0, 16, 131, 16, 81, 135, 32, 146, 139, 48, 211, 143, 65, 20, 151, 81]).toString('base64url'), 'helperToken: the same as base64url', mixed);
  ok(helperToken([251, 255]) === '-_8' && helperToken([]) === '', 'helperToken: the URL safe letters, no padding');
}
{
  const url = linkFor('chatgpt', 'Explain #1 & 2?\nThe attached image');
  const t = 'Ab3_-xYz0123456789AbCd';
  const u = helperUrl(url, t);
  ok(u === url + '#sn=' + t && new URL(u).hash === '#sn=' + t, 'helperUrl: the token after the link, in the fragment');
  ok(new URL(u).searchParams.get('q') === 'Explain #1 & 2?\nThe attached image', 'helperUrl: the fragment leaves the prompt in q whole (a # in the prompt is encoded)');
  ok(helperUrl('https://claude.ai/new#x', t) === 'https://claude.ai/new#sn=' + t && helperUrl(NEW_CHAT.chatgpt, t) === 'https://chatgpt.com/#sn=' + t, 'helperUrl: the plain new chat page, an old fragment replaced');
  ok(helperUrl('', 'x'.repeat(HELPER_TOKEN_LENGTH)).length === 26, 'the token adds 26 characters to a link');
}
ok(attachWay({ image: true, slide: true, helper: true, clipboard: true }) === 'helper' && attachWay({ image: true, slide: true, helper: true, clipboard: false }) === 'helper', 'attachWay: the helper first, with or without the clipboard (a saved copy too)');
ok(attachWay({ image: true, slide: true, helper: false, clipboard: true }) === 'clipboard', 'attachWay: else the clipboard');
ok(attachWay({ image: true, slide: true, helper: false, clipboard: false }) === '', 'attachWay: else nothing');
ok(attachWay({ image: false, slide: true, helper: true, clipboard: true }) === '' && attachWay({ image: true, slide: false, helper: true, clipboard: true }) === '', 'attachWay: nothing with the setting off or no slide picture');
ok(helperLink('../', 'https:') === '../#helper' && helperLink('../#settings', 'http:') === '../#helper' && helperLink('../', 'file:') === null && helperLink(undefined, 'https:') === null, "helperLink: the home page's #helper, on the same terms as the prompt link");

/* ---------------------------------------------------------------- around */

{
  const before = 'Because floating-point addition needs exponent comparison, ';
  const after = ', normalization, and rounding, it is far more complex and takes more clock cycles than integer addition.';
  const one = aroundText(before, 'variable shifting, wide addition', after, true, false);
  ok(one === ctx.around, 'around: the whole sentence of a fragment', one);
  const mid = aroundText('First one. ' + before, 'variable shifting', after + ' Next one.', true, false);
  ok(mid.startsWith('Because') && mid.endsWith('integer addition.'), 'around: only the sentence that holds the fragment', mid);
  ok(aroundText('One. ', 'Two words here.', ' Three.', true, true) === '', 'around: none for a whole sentence');
  ok(aroundText('', 'whole block', '', false, false) === '', 'around: none for a whole block');
  ok(aroundText(before, Array.from({ length: 25 }, (_, i) => `w${i}`).join(' '), after, true, false) === '', 'around: none for 25 words or more');
  ok(aroundText(before, 'two\nlines', after, true, false) === '', 'around: none for a selection over lines');
  const math = aroundText('If a program requires $500$ clock cycles and each clock cycle lasts $2\\text{ ns}$, the processor spends ', '$500 \\times 2\\text{ ns} = 1000\\text{ ns}$', ' running it. Dividing by $1000\\text{ ns}/\\mu\\text{s}$ converts it. Slide 23 writes it.', true, true);
  ok(math === 'If a program requires $500$ clock cycles and each clock cycle lasts $2\\text{ ns}$, the processor spends $500 \\times 2\\text{ ns} = 1000\\text{ ns}$ running it.', 'around: a formula in its sentence, the next sentences left out', math);
  ok(aroundText('The value of $x. Y$ is ', 'large', ' today. Next.', true, true) === 'The value of $x. Y$ is large today.', 'around: no sentence end inside a formula');
  ok(aroundText('Use a stall, e.g. ', 'one cycle', ' of delay.', true, true) === 'Use a stall, e.g. one cycle of delay.', 'around: no sentence end after e.g.');
  ok(aroundText('As Figure 8 shows, ', 'the forwarding unit', ' picks the newest value.', true, true) === 'the forwarding unit picks the newest value.', 'around: a side that points at a figure is left out');
  ok(aroundText('From Slide 33, ', 'measurements', '.', true, false) === '', 'around: nothing when the only addition points at a slide');
  ok(aroundText('Computer B MIPS rate: ', '$(8 \\times 10^9) / (2.2 \\times 10^6)$', '.', true, false) === 'Computer B MIPS rate: $(8 \\times 10^9) / (2.2 \\times 10^6)$.', 'around: a list step');
  const long = Array.from({ length: 120 }, (_, i) => `b${i}`).join(' ') + ' ';
  const longA = ' ' + Array.from({ length: 120 }, (_, i) => `a${i}`).join(' ') + '.';
  const cut = aroundText(long, 'the selected words', longA, true, true);
  ok(cut.length <= AROUND_MAX && cut.startsWith('...b') && cut.endsWith('...') && cut.includes(' the selected words a0 '), 'around: at most 320 characters, cut at white space on both sides', `${cut.length} ${cut.slice(0, 30)} ${cut.slice(-30)}`);
  const tex = aroundText('Before ' + 'x '.repeat(150) + 'then $a + b + c + d + e + f + g$ and ', 'this', ' after.', true, true);
  ok(tex.length <= AROUND_MAX && (tex.match(/\$/g) || []).length % 2 === 0, 'around: a cut never splits a formula', tex);
}

/* ----------------------------------------------------------------- link */

const plain = (n: number): AskValues => ({ selection: 'a'.repeat(n), subject: '', lecture: '', section: '', around: '' });
for (const ai of ['chatgpt', 'claude'] as const) {
  const at = URL_MAX - ASK_ADDRESS[ai].length;
  const a = buildAsk(ai, '{selection}', plain(at));
  ok(a.mode === 'link' && a.url.length === URL_MAX && a.url === linkFor(ai, 'a'.repeat(at)), `${ai}: link mode at exactly 6,000 characters`, `${a.mode} ${a.url.length}`);
  const b = buildAsk(ai, '{selection}', plain(at + 1));
  ok(b.mode === 'copy' && b.url === NEW_CHAT[ai] && b.prompt === 'a'.repeat(at + 1), `${ai}: copy mode at 6,001, with the plain address and the whole prompt`);
}
{
  const a = buildAsk('claude', STANDARD_TEMPLATE, ctx);
  ok(a.mode === 'link' && a.url === 'https://claude.ai/new?q=' + encodeURIComponent(a.prompt) && !a.cut, 'a short selection is a link with the encoded prompt');
}
{
  // the cut fallback (copying is not possible): ends at white space, adds its line, fits
  const words = Array.from({ length: 3000 }, (_, i) => `word${i}`).join(' ');
  const a = buildAsk('chatgpt', STANDARD_TEMPLATE, { ...ctx, selection: words }, { cut: true });
  const sel = a.prompt.split('"""\n')[1].split('\n"""')[0];
  const body = sel.slice(0, sel.lastIndexOf('\n'));
  ok(a.mode === 'link' && a.cut && a.url.length <= URL_MAX && a.url.length > URL_MAX - 200, 'cut: a link that fits, close to the limit', String(a.url.length));
  ok(sel.endsWith('\n' + CUT_LINE) && words.startsWith(body) && words[body.length] === ' ', 'cut: at a white space, then the cut line', JSON.stringify(sel.slice(-80)));
  const c = buildAsk('chatgpt', STANDARD_TEMPLATE, { ...ctx, selection: words });
  ok(c.mode === 'copy' && !c.cut && c.prompt.includes('word2999'), 'without cut the long selection is copied whole');
}

/* ------------------------------------------------------------ placement */

{
  // a column 300 to 1020 wide; text 20px high on a 28px line pitch; the button 110 by 28
  const B = (left: number, top: number, right: number, bottom: number): Box => ({ left, top, right, bottom });
  const line = (top: number, right = 1020, left = 300) => B(left, top, right, top + 20);
  const base = (over: Partial<SpotInput>): SpotInput => ({
    w: 110, h: 28, first: line(100), last: line(156, 600), endX: 600, selected: [], text: [], table: null,
    column: { left: 300, right: 1020 }, minX: 108, maxX: 1180, minY: 60, maxY: 892, ...over,
  });
  const meets = (p: { left: number; top: number }, bs: Box[], pad = 0) => bs.some((b) => p.left < b.right + pad && p.left + 110 > b.left - pad && p.top < b.bottom + pad && p.top + 28 > b.top - pad);
  // a paragraph of three lines, the last one short, then the next paragraph
  const para = [line(100), line(128), line(156, 600), line(200), line(228)];
  const sel2 = [line(128), line(156, 600)];
  {
    const p = chooseSpot(base({ first: line(128), last: B(600, 156, 600, 176), selected: sel2, text: para }));
    ok(p.place === 'end' && p.left === 608 && p.top === 152 && !meets(p, para, 2), 'spot: the empty end of the last selected line', JSON.stringify(p));
  }
  {
    // the selection ends in the middle of a full line: the margin to the right
    const p = chooseSpot(base({ first: line(128), last: B(500, 156, 500, 176), endX: 500, selected: [line(128), line(156, 500)], text: [line(100), line(128), line(156), line(200)] }));
    ok(p.place === 'margin' && p.left === 1028 && p.top === 152, 'spot: the right margin when the line goes on', JSON.stringify(p));
  }
  {
    // no room on the right (side panel): the left margin
    const p = chooseSpot(base({ first: line(128), last: B(500, 156, 500, 176), endX: 500, selected: [line(128), line(156, 500)], text: [line(100), line(128), line(156), line(200)], maxX: 950 }));
    ok(p.place === 'margin' && p.left === 300 - 8 - 110, 'spot: the left margin when the right one is taken', JSON.stringify(p));
  }
  {
    // no margin at all, the next line right under the selection, a gap above the first line: above
    const p = chooseSpot(base({ first: B(300, 128, 300, 148), last: B(500, 156, 500, 176), endX: 500, selected: [line(128), line(156, 500)], text: [line(40), line(128), line(156), line(184), line(212)], minX: 300, maxX: 910, minY: 0 }));
    ok(p.place === 'above' && p.top === 128 - 8 - 28 && !meets(p, [line(40), line(128), line(156), line(184)], 2), 'spot: above the first line when only that is free', JSON.stringify(p));
  }
  {
    // nothing is free in reach: the place covering the least text (4px of the line at 212), never the selection
    const text = [line(72), line(100), line(128), line(156), line(184), line(212)];
    const sel = [line(128), line(156, 500)];
    const p = chooseSpot(base({ first: B(300, 128, 300, 148), last: B(500, 156, 500, 176), endX: 500, selected: sel, text, minX: 300, maxX: 910 }));
    ok(p.place === 'under' && p.top === 176 + SPOT_REACH - 28 && p.left === 508 && !meets(p, sel), 'spot: nothing free: the place in reach that covers the least text, never the selection', JSON.stringify(p));
  }
  {
    // the selection fills the window, so every place in reach meets it: under the last line, clear of it
    const sel = Array.from({ length: 30 }, (_, k) => line(60 + k * 28));
    const p = chooseSpot(base({ first: B(300, 60, 300, 80), last: B(1020, 872, 1020, 892), endX: 1020, selected: sel, text: sel, minX: 300, maxX: 910, minY: 56 }));
    ok(p.place === 'under' && p.top === 900 && p.left === 910 && !meets(p, sel), 'spot: the last resort is under the selection, never over it', JSON.stringify(p));
  }
  {
    // no margin and lines right under and above, but the paragraph's short last line two lines down is empty at its end
    const text = [line(72), line(100), line(128), line(156), line(184), line(212, 640), B(300, 264, 700, 284)];
    const sel = [line(128), line(156, 500)];
    const p = chooseSpot(base({ first: B(300, 128, 300, 148), last: B(500, 156, 500, 176), endX: 500, selected: sel, text, minX: 300, maxX: 910 }));
    ok(p.place === 'under' && p.left === 642 && !meets(p, text, 2) && !meets(p, sel), 'spot: the free end of a later line in reach, not over the next line', JSON.stringify(p));
  }
  {
    // under the selection is free (the paragraph ends, a heading far below): under
    const p = chooseSpot(base({ first: B(300, 128, 300, 148), last: B(500, 156, 500, 176), endX: 500, selected: [line(128), line(156, 500)], text: [line(100), line(128), line(156), line(260)], minX: 300, maxX: 910 }));
    ok(p.place === 'under' && p.top === 184, 'spot: under the last line when its next line is far enough', JSON.stringify(p));
  }
  {
    // a table: never over its rows; beside it, else under it, else above it
    const table = B(300, 300, 900, 500);
    const rows = [B(310, 340, 890, 360), B(310, 380, 890, 400)];
    const p1 = chooseSpot(base({ first: rows[0], last: B(890, 380, 890, 400), endX: 890, selected: rows, table, text: [] }));
    ok(p1.place === 'margin' && p1.left === 908 && !meets(p1, [table]), 'spot: beside a table', JSON.stringify(p1));
    const p2 = chooseSpot(base({ first: rows[0], last: B(890, 380, 890, 400), endX: 890, selected: rows, table, text: [], maxX: 850 }));
    ok(p2.place === 'under' && p2.top === 508 && !meets(p2, [table]), 'spot: under a table when nothing fits beside it', JSON.stringify(p2));
    const p3 = chooseSpot(base({ first: rows[0], last: B(890, 380, 890, 400), endX: 890, selected: rows, table, text: [], maxX: 850, maxY: 520 }));
    ok(p3.place === 'above' && p3.top === 264 && !meets(p3, [table]), 'spot: above a table at the window bottom', JSON.stringify(p3));
    const big = B(300, 0, 900, 2000);
    const p4 = chooseSpot(base({ first: rows[0], last: B(890, 380, 890, 400), endX: 890, selected: rows, table: big, text: [], minX: 300, maxX: 850 }));
    ok(p4.place === 'under' && !meets(p4, rows), 'spot: a table taller than the window: under the selected rows, clear of them', JSON.stringify(p4));
    const p5 = chooseSpot(base({ first: rows[0], last: B(890, 380, 890, 400), endX: 890, selected: rows, table: big, text: [], maxX: 850 }));
    ok(p5.place === 'margin' && p5.left + 110 <= 298 && !meets(p5, [big]), 'spot: a table taller than the window with room on its left: beside it there', JSON.stringify(p5));
  }
  {
    // at the window's bottom with nothing free: above the first line
    const sel = [line(840), line(868, 500)];
    const p = chooseSpot(base({ first: B(300, 840, 300, 860), last: B(500, 868, 500, 888), endX: 500, selected: sel, text: [line(812), line(840), line(868)], minX: 300, maxX: 910 }));
    ok(p.place === 'above' && p.top + 28 <= 840 && !meets(p, sel), 'spot: no room below: above, clear of the selection', JSON.stringify(p));
  }
  // over random layouts: never over a selected line; a free place never over text
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let bad = '';
  for (let n = 0; n < 400 && !bad; n++) {
    const pitch = 26 + Math.floor(rnd() * 8);
    const top0 = 80 + Math.floor(rnd() * 700);
    const lines = Array.from({ length: 12 }, (_, k) => B(300, top0 + k * pitch, 300 + 200 + Math.floor(rnd() * 520), top0 + k * pitch + 20));
    const a = 2 + Math.floor(rnd() * 6);
    const b = a + Math.floor(rnd() * 4);
    const endX = lines[b].left + Math.floor(rnd() * (lines[b].right - lines[b].left));
    const sel = lines.slice(a, b + 1).map((l, k, all) => (k === all.length - 1 ? B(l.left, l.top, endX, l.bottom) : l));
    const inp = base({ first: B(300, lines[a].top, 300, lines[a].bottom), last: B(endX, lines[b].top, endX, lines[b].bottom), endX, selected: sel, text: lines, maxX: 900 + Math.floor(rnd() * 300) });
    const p = chooseSpot(inp);
    if (meets(p, sel)) bad = `over the selection: ${JSON.stringify(p)}`;
    else if ((p.place === 'end' || p.place === 'margin') && meets(p, lines, 2)) bad = `over text: ${JSON.stringify(p)}`;
    else if (p.left < inp.minX || p.left > inp.maxX) bad = `outside the column bounds: ${JSON.stringify(p)}`;
  }
  ok(!bad, 'spot: 400 random layouts, never over the selection, a free place never over text, inside the bounds', bad);
}

{
  // QA3 check 146: Part A at 1440 by 900, medium text, the first sentence of "Modern chips contain ..." (#b14)
  // selected and released. Measured: text boxes 24.44px high on a 28.87px pitch, the button 105.55 by 28,
  // the notes area 308 to 1440 under a 52px top bar. The sentence ends at x 810.8 on the second line, which goes on.
  const B = (left: number, top: number, right: number, bottom: number): Box => ({ left, top, right, bottom });
  const W = 105.55;
  const H = 28;
  const meets = (p: { left: number; top: number }, bs: Box[], pad = 0) => bs.some((b) => p.left < b.right + pad && p.left + W > b.left - pad && p.top < b.bottom + pad && p.top + H > b.top - pad);
  const lines = (left: number, rights: number[], top0 = 76.19) => rights.map((r, k) => B(left, top0 + k * 28.87, r, top0 + k * 28.87 + 24.44));
  const layout = (left: number, rights: number[], endX: number, column: { left: number; right: number }, maxX: number): { inp: SpotInput; para: Box[]; next: Box[] } => {
    const para = lines(left, rights);
    const next = [B(left, 221, left + 337, 243.5), ...lines(left, [left + 590, left + 600, left + 580], 261)];
    const sel = [para[0], B(left, para[1].top, endX, para[1].bottom)];
    return {
      para,
      next,
      inp: {
        w: W, h: H, first: B(left, para[0].top, left, para[0].bottom), last: B(endX, para[1].top, endX, para[1].bottom), endX,
        selected: sel, text: [...para, ...next], table: null, column, minX: 308 + SPOT_GAP, maxX, minY: 52 + 4, maxY: 900 - SPOT_GAP,
      },
    };
  };
  // Slides closed: the paragraph 555.5 to 1171.5 (the measure), nothing to the right of it up to the window
  const closed = layout(555.5, [1115.2, 1168.3, 1153.1, 846], 810.8, { left: 555.5, right: 1171.5 }, 1440 - SPOT_GAP - W);
  {
    const p = chooseSpot(closed.inp);
    ok(p.place === 'margin' && p.left === 1171.5 + SPOT_GAP && Math.abs(p.top + H / 2 - (closed.para[1].top + closed.para[1].bottom) / 2) < 0.01 && !meets(p, [...closed.para, ...closed.next], 2), 'spot QA3: 1440, Slides closed: the right margin beside the last line, over no text', JSON.stringify(p));
  }
  {
    // the cause: the column was the box of .flow, which spans the whole notes area, so neither margin was in bounds
    const p = chooseSpot({ ...closed.inp, column: { left: 336, right: 1412 } });
    ok(!meets(p, [...closed.para, ...closed.next], 2) && !meets(p, closed.inp.selected), 'spot QA3: even with the wide .flow box as the column, a place over no text', JSON.stringify(p));
  }
  // Slides open: the panel 360px wide from 1080, the notes area padded 28px each side, the paragraph 386 to 1002
  const open = layout(386, [990, 998, 960, 700], 641, { left: 386, right: 1002 }, 1080 - SPOT_GAP - W);
  {
    const p = chooseSpot(open.inp);
    ok(p.place !== 'margin' && !meets(p, [...open.para, ...open.next], 2) && !meets(p, open.inp.selected) && p.left + W <= 1080 - SPOT_GAP + 0.01, 'spot QA3: 1440, Slides open, no margin: a free place in reach (the end of the paragraph), over no line of it', JSON.stringify(p));
  }
  {
    // Slides open at 1280 (QA3 shot): the panel from 890, the paragraph 139 to 755: the right margin fits
    const p = chooseSpot(layout(139, [700, 750, 736, 429], 677, { left: 139, right: 755 }, 890 - SPOT_GAP - W).inp);
    ok(p.place === 'margin' && p.left === 755 + SPOT_GAP, 'spot QA3: 1280, Slides open: the right margin, left of the panel', JSON.stringify(p));
  }
}

{
  // random paragraphs with headings, narrow or no margins, the window's top near: never over the selection;
  // when the place meets text, no free place exists in reach (a 1px search) and it covers no more than under the last line
  const B = (left: number, top: number, right: number, bottom: number): Box => ({ left, top, right, bottom });
  const W = 106;
  const H = 28;
  const hit = (a: Box, b: Box, pad: number) => a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;
  const cover = (a: Box, bs: Box[]) => bs.reduce((s, b) => s + Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)), 0);
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let bad = '';
  let covered = 0;
  for (let n = 0; n < 400 && !bad; n++) {
    const colL = 140 + Math.floor(rnd() * 420);
    const colR = colL + 616;
    const pitch = 26 + rnd() * 6;
    const lh = pitch - 4 - rnd() * 3;
    const lines: Box[] = [];
    let y = 40 + rnd() * 500;
    for (let blk = 0; blk < 5; blk++) {
      const heading = rnd() < 0.3;
      const count = heading ? 1 : 1 + Math.floor(rnd() * 6);
      for (let k = 0; k < count; k++) {
        const right = k === count - 1 ? colL + 60 + rnd() * 556 : colR - rnd() * 40;
        lines.push(B(colL, y, right, y + lh));
        y += pitch;
      }
      y += heading ? 14 + rnd() * 30 : rnd() * 20;
    }
    const a = 1 + Math.floor(rnd() * (lines.length - 3));
    const b = Math.min(lines.length - 2, a + Math.floor(rnd() * 3));
    const startX = rnd() < 0.5 ? colL : lines[a].left + rnd() * (lines[a].right - lines[a].left - 20);
    const endX = Math.max(a === b ? startX + 10 : lines[b].left + 10, lines[b].left + rnd() * (lines[b].right - lines[b].left));
    const sel = lines.slice(a, b + 1).map((l, k, all) => B(k === 0 ? startX : l.left, l.top, k === all.length - 1 ? endX : l.right, l.bottom));
    const minX = 316;
    const maxX = colR + SPOT_GAP + rnd() * 160 - (rnd() < 0.5 ? 140 : 0);
    const inp: SpotInput = {
      w: W, h: H, first: B(startX, lines[a].top, startX, lines[a].bottom), last: B(endX, lines[b].top, endX, lines[b].bottom), endX,
      selected: sel, text: lines, table: null, column: { left: colL, right: colR }, minX, maxX: Math.max(minX, maxX - W),
      minY: 56, maxY: 892,
    };
    const p = chooseSpot(inp);
    const pb = B(p.left, p.top, p.left + W, p.top + H);
    if (sel.some((s) => hit(pb, s, 0))) bad = `over the selection: ${JSON.stringify(p)}`;
    else if (lines.some((l) => hit(pb, l, 2))) {
      covered++;
      const yLo = Math.max(inp.minY, Math.min(...sel.map((s) => s.top)) - SPOT_REACH);
      const yHi = Math.min(inp.maxY, Math.max(...sel.map((s) => s.bottom)) + SPOT_REACH) - H;
      for (let x = inp.minX; x <= inp.maxX && !bad; x += 1) {
        for (let t = yLo; t <= yHi; t += 1) {
          const c = B(x, t, x + W, t + H);
          if (!lines.some((l) => hit(c, l, 2))) {
            bad = `missed a free place at ${x},${t}: ${JSON.stringify(p)}`;
            break;
          }
        }
      }
      const ux = Math.max(inp.minX, Math.min(endX - W / 2, inp.maxX));
      const u = B(ux, inp.last.bottom + SPOT_GAP, ux + W, inp.last.bottom + SPOT_GAP + H);
      if (!bad && u.bottom <= inp.maxY && !sel.some((s) => hit(u, s, 0)) && cover(pb, lines) > cover(u, lines) + 0.01) bad = `covers more than under the last line: ${JSON.stringify(p)}`;
    }
    if (!bad && (p.left < inp.minX - 0.5 || p.left > inp.maxX + 0.5)) bad = `outside the column bounds: ${JSON.stringify(p)}`;
  }
  ok(!bad && covered > 0, `spot QA3: 400 random paragraph layouts (${covered} with no free place): never over the selection, never over text while a place in reach is free, never more text than under the last line`, bad);
}

/* ------------------------------------------------------------- staying */

{
  const live = { collapsed: false, same: true, connected: true, hidden: false, viewThen: 'notes', viewNow: 'notes', rects: 2 };
  ok(!askGone(live), 'stays: the same selection, shown, in its view');
  ok(askGone({ ...live, viewNow: 'practice' }), 'goes: the view changed (QA1 check 151)');
  ok(askGone({ ...live, hidden: true }), 'goes: its text is in a parked view (it keeps its layout and rects)');
  ok(askGone({ ...live, collapsed: true }) && askGone({ ...live, same: false }), 'goes: the selection collapsed or changed');
  ok(askGone({ ...live, connected: false }) && askGone({ ...live, rects: 0 }), 'goes: its text left the document or is not drawn');
}

/* ------------------------------------------------------------ settings */

ok(JSON.stringify(askFromSection(undefined)) === '{"ai":"chatgpt","prompt":null,"image":true}', 'nothing stored: ChatGPT, the standard prompt, the slide image on');
ok(askFromSection({ image: false }).image === false && askFromSection({ image: true }).image === true && askFromSection({ image: 'no' }).image === true, 'the slide image is off only when stored as false');
ok(askFromSection({ ai: 'claude' }).ai === 'claude', 'Claude is read');
ok(askFromSection({ ai: 'gemini' }).ai === 'chatgpt' && askFromSection({ ai: 3 }).ai === 'chatgpt', 'an unknown ai reads as ChatGPT');
ok(askFromSection({ prompt: 'Summarise {selection}' }).prompt === 'Summarise {selection}', 'a valid stored template is used');
ok(askFromSection({ prompt: 'no placeholder' }).prompt === null && askFromSection({ prompt: '' }).prompt === null && askFromSection({ prompt: '{selection}' + 'x'.repeat(1300) }).prompt === null, 'an invalid stored template is ignored');
ok(askFromSection([1]).ai === 'chatgpt' && askFromSection('x').prompt === null, 'a malformed section reads as the defaults');
ok(askSectionOf({ v: 1, sections: { ask: { ai: 'claude' }, other: {} } }) !== undefined && askSectionOf(null) === undefined && askSectionOf({ sections: [] }) === undefined, 'the ask section of a blob');

ok(promptLink('../', 'https:') === '../#settings' && promptLink('../', 'http:') === '../#settings', 'the prompt link over http and https');
ok(promptLink('../#x', 'https:') === '../#settings', 'a hash in siteHome is replaced');
ok(promptLink('../', 'file:') === null, 'no link in a saved offline copy');
ok(promptLink(undefined, 'https:') === null && promptLink('', 'https:') === null && promptLink(3, 'https:') === null, 'no link without siteHome');

/* ------------------------------------------------------------ serialise */

// plain object trees in the node shape serialise reads
type Kid = N | string;
class N implements SNode {
  nodeType = 1;
  nodeName: string;
  childNodes: SNode[];
  attrs: Record<string, string>;
  classList: { contains(c: string): boolean };
  constructor(tag: string, attrs: Record<string, string> = {}, kids: Kid[] = []) {
    this.nodeName = tag.toUpperCase();
    this.attrs = attrs;
    this.childNodes = kids.map((k) => (typeof k === 'string' ? txt(k) : k));
    const cls = (attrs.class || '').split(/\s+/).filter(Boolean);
    this.classList = { contains: (c: string) => cls.includes(c) };
  }
  get textContent(): string {
    return this.childNodes.map((c) => c.textContent || '').join('');
  }
  getAttribute(n: string) {
    return n in this.attrs ? this.attrs[n] : null;
  }
}
const txt = (v: string): SNode => ({ nodeType: 3, nodeName: '#text', childNodes: [], textContent: v });
const h = (tag: string, attrs: Record<string, string> | Kid[] = {}, kids: Kid[] = []) => (Array.isArray(attrs) ? new N(tag, {}, attrs) : new N(tag, attrs, kids));
const frag = (...kids: Kid[]): SNode => ({ nodeType: 11, nodeName: '#document-fragment', childNodes: kids.map((k) => (typeof k === 'string' ? txt(k) : k)), textContent: '' });
// a KaTeX formula: MathML with the TeX annotation, then the glyphs (hidden from screen readers)
const katex = (tex: string, glyphs: string) =>
  h('span', { class: 'katex' }, [
    h('span', { class: 'katex-mathml' }, [h('math', [h('semantics', [h('mrow', [glyphs]), new N('annotation', { encoding: 'application/x-tex' }, [tex])])])]),
    h('span', { class: 'katex-html', 'aria-hidden': 'true' }, [glyphs]),
  ]);
// MathML element names are lower case in a real document
const lower = (n: N): N => {
  if (n.nodeName === 'MATH' || n.nodeName === 'SEMANTICS' || n.nodeName === 'MROW' || n.nodeName === 'ANNOTATION') n.nodeName = n.nodeName.toLowerCase();
  n.childNodes.forEach((c) => c instanceof N && lower(c));
  return n;
};

{
  const p = h('p', ['Overflow: ', lower(h('span', { class: 'math-inline' }, [katex('V = C_{n-1} \\oplus C_n', 'V=Cn−1⊕Cn')])), ' happens.']);
  ok(serialise(frag(p)) === 'Overflow: $V = C_{n-1} \\oplus C_n$ happens.', 'inline maths as TeX, once', serialise(frag(p)));
}
{
  const blk = lower(h('div', { class: 'math-block', role: 'math', 'aria-label': 'x^2' }, [h('span', { class: 'katex-display' }, [katex('x^2', 'x2')])]));
  const s = serialise(frag(h('p', ['Before.']), blk, h('p', ['After.'])));
  ok(s === 'Before.\n\n$$\nx^2\n$$\nAfter.', 'a display block on its own lines', JSON.stringify(s));
  const err = h('div', { class: 'math-block', 'aria-label': '\\bad{x}' }, [h('span', { class: 'katex-error', title: 'ParseError' }, ['\\bad{x}'])]);
  ok(serialise(frag(err)) === '$$\n\\bad{x}\n$$', 'a formula KaTeX could not draw: its TeX');
  // since TOC C QA round 2 the aria-label is plain words and the TeX is in data-tex
  const err2 = h('div', { class: 'math-block', role: 'math', 'aria-label': 'x <= y', 'data-tex': '\\bad{x} \\le y' }, [h('span', { class: 'katex-error', title: 'ParseError' }, ['\\bad{x} \\le y'])]);
  ok(serialise(frag(err2)) === '$$\n\\bad{x} \\le y\n$$', 'a formula KaTeX could not draw: the TeX of data-tex, not the plain aria-label', serialise(frag(err2)));
  const blk2 = lower(h('div', { class: 'math-block', role: 'math', 'aria-label': 'x squared', 'data-tex': 'x^2' }, [h('span', { class: 'katex-display' }, [katex('x^2', 'x2')])]));
  ok(serialise(frag(blk2)) === '$$\nx^2\n$$', 'a drawn display formula: the TeX of its annotation', serialise(frag(blk2)));
}
{
  const list = h('ul', [h('li', ['first ', h('strong', ['bold'])]), h('li', ['second', h('ul', [h('li', ['nested'])])]), h('li', ['third'])]);
  const s = serialise(frag(list, h('p', ['Next.'])));
  ok(s === '- first bold\n- second\n  - nested\n- third\n\nNext.', 'a list with hyphens, nested two spaces in', JSON.stringify(s));
  const ol = h('ol', { start: '3' }, [h('li', ['c']), h('li', ['d'])]);
  ok(serialise(frag(ol)) === '3. c\n4. d', 'an ordered list keeps its start', serialise(frag(ol)));
  const alpha = h('ol', { class: 'ol-alpha', type: 'a' }, [h('li', ['one']), h('li', ['two'])]);
  ok(serialise(frag(alpha)) === '(a) one\n(b) two', 'a lettered list');
}
{
  const table = h('div', { class: 'table-wrap' }, [
    h('div', { class: 'table-scroll', role: 'group' }, [
      h('table', [h('thead', [h('tr', [h('th', ['Signal']), h('th', ['Value'])])]), h('tbody', [h('tr', [h('td', ['RegDst']), h('td', [h('code', ['1'])])]), h('tr', [h('td', ['ALUSrc']), h('td', ['0'])])])]),
    ]),
  ]);
  const s = serialise(frag(table));
  ok(s === '| Signal | Value |\n| --- | --- |\n| RegDst | `1` |\n| ALUSrc | 0 |', 'a table with a header row', JSON.stringify(s));
  const part = h('tbody', [h('tr', [h('td', ['RegDst']), h('td', ['1'])])]);
  ok(serialise(frag(h('table', [part]))) === '| RegDst | 1 |', 'part of a table: its rows only');
}
{
  const pre = h('pre', { class: 'code-block', 'data-lang': 'mips' }, [h('code', ['add  $t0, $t1, $t2\n   lw $t3, 0($t0)\n'])]);
  const s = serialise(frag(h('p', ['Code:']), pre, h('p', ['Done.'])));
  ok(s === 'Code:\n\n```mips\nadd  $t0, $t1, $t2\n   lw $t3, 0($t0)\n```\n\nDone.', 'a code block fenced, its spacing kept', JSON.stringify(s));
  ok(serialise(frag(h('p', ['Use ', h('code', ['lw']), ' here.']))) === 'Use `lw` here.', 'inline code in backquotes');
}
{
  const recap = h('p', ['The answer is ', h('span', { class: 'cloze is-hidden', role: 'button' }, [h('span', { class: 'cloze-text', 'aria-hidden': 'true' }, ['42'])]), ' and ', h('span', { class: 'cloze-echo' }, [h('span', { class: 'cloze-text' }, ['42'])]), '.']);
  ok(serialise(frag(recap)) === 'The answer is ____ and ____.', 'a hidden answer reads as a blank');
  const shown = h('p', ['The answer is ', h('span', { class: 'cloze is-revealed' }, [h('span', { class: 'cloze-text' }, ['42'])]), '.']);
  ok(serialise(frag(shown)) === 'The answer is 42.', 'a shown answer reads as itself');
}
{
  const qa = h('section', { class: 'qa' }, [
    h('div', { class: 'qa-q' }, [h('p', { class: 'callout-label' }, [h('span', { class: 'callout-kind' }, ['Question 3', h('span', { class: 'sr-only' }, [', not tried'])]), h('span', { class: 'callout-title' }, ['Overflow'])]), h('p', ['Add the numbers.'])]),
    h('div', { class: 'qa-s' }, [h('button', { class: 'sol-toggle' }, ['Show solution'])]),
  ]);
  const s = serialise(frag(qa));
  ok(s === 'Question 3: Overflow\n\nAdd the numbers.', 'a question: its label and title, no button, no screen reader text', JSON.stringify(s));
  const fig = h('figure', [h('img', { alt: 'x' }), h('figcaption', [h('span', { class: 'fig-n' }, ['Figure 4']), h('span', { class: 'fig-cap' }, ['The datapath']), h('button', ['Open large'])])]);
  ok(serialise(frag(fig)) === 'Figure 4: The datapath', 'a figure caption', serialise(frag(fig)));
  const link = h('p', ['See ', h('a', { href: '#x' }, ['the table']), ', ', h('em', ['then']), ' go.', h('br'), 'Line two', h('svg', ['x'])]);
  ok(serialise(frag(link)) === 'See the table, then go.\nLine two', 'links and emphasis as text, a line break, no pictures');
  const rv = h('p', { class: 'rv-source' }, [h('span', { class: 'rv-sec' }, ['Caches']), h('a', { class: 'rv-context', href: '#b3' }, ['Show in notes'])]);
  ok(serialise(frag(rv)) === 'Caches', 'Revise: the "Show in notes" link is left out');
}
ok(serialise(frag(h('p', ['a\u00a0\u00a0b \t c']), h('p', ['  ']), h('p', ['d']))) === 'a b c\n\nd', 'white space: no-break spaces, runs, empty paragraphs');
ok(visibleLength(' a ') === 1 && visibleLength('ab') === 2 && visibleLength(' \n ') === 0, 'the length floor counts what is not white space');

console.log(`askCore: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
