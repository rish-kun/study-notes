// Self-check of scripts/explain-checks.ts: a small fixture for every rule
// (one that must hit and one that must not), the P2 scaffolding fixture (no
// finding allowed), the model RAID-DP section of the explanation standard
// (zero findings; v3 text) and the old RAID-DP section (the hits the spec
// expects). v3 adds M2, the work lists L5 and Y1, and the wider V1 word list.
// Plain node; publish.ts runs it. Exit 1 on any failure.
//
//   node scripts/explain-checks.check.ts

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyseBrief, analyseMarkdown, BRIEF_BANNED, CLAIM_WORDS, definedIn, figureTarget, isComputation, namesInCode, namesInMath, RULE_LEVEL, sentences, skippedHops, WORK_LISTS } from './explain-checks.ts';
import type { ExplainOptions } from './explain-checks.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let passed = 0;
let failed = 0;

const rules = (md: string, opts?: ExplainOptions) => analyseMarkdown(md, opts).map((f) => f.rule);
const count = (md: string, rule: string, opts?: ExplainOptions) => rules(md, opts).filter((r) => r === rule).length;

function ok(name: string, cond: boolean, detail = '') {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${name}${detail ? `\n  ${detail}` : ''}`);
  }
}
const hits = (name: string, md: string, rule: string, opts?: ExplainOptions) => ok(`${rule} hits: ${name}`, count(md, rule, opts) > 0, `got ${JSON.stringify(rules(md, opts))}`);
const clean = (name: string, md: string, rule: string, opts?: ExplainOptions) => ok(`${rule} clean: ${name}`, count(md, rule, opts) === 0, `got ${JSON.stringify(analyseMarkdown(md, opts).filter((f) => f.rule === rule))}`);

const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);

/* ------------------------------------------------------------ arithmetic helpers */

ok('computation: 12 - 11 = 1', isComputation('12 - 11 = 1'));
ok('not a computation: ? + 2 + 2 + 7 = 12', !isComputation('? + 2 + 2 + 7 = 12'));
ok('not a computation: symbolic', !isComputation('TAT = CT - AT'));
ok('computation: vector sum', isComputation('(0, 1, 1) + (6, 1, 2) = (6, 2, 3)'));
ok('skipped hop: (0 + 24 + 27)/3 = 17', skippedHops('(0 + 24 + 27)/3 = 17').length === 1);
ok('no skipped hop: written hops', skippedHops('(0 + 24 + 27)/3 = 51/3 = 17').length === 0);
ok('no skipped hop: leading minus is a sign', skippedHops('-3 + 5 = 2').length === 0);
ok('no skipped hop: bold result after two hops', skippedHops('12 - (2 + 2 + 7) = 12 - 11 = \\mathbf{1}').length === 0);
ok('skipped hop: bold result', skippedHops('9 - (1 + 2 + 3) = \\mathbf{3}').length === 1);
ok('no skipped hop: range', skippedHops('[0..5] = 6').length === 0);
ok('sentences: math never splits', sentences('Row 0 reads $3.5 + 1 = 4.5$. Then stop.').length === 2);
ok('sentences: e.g. never splits', sentences('Take a case, e.g. Row 2. It works.').length === 2);

/* ------------------------------------------------------------ N1 to N7 */

hits('two bold results', ':::steps Averages\n1. **Averages:** $WT = 22/4 = \\mathbf{5.50}$; $TAT = 34/4 = \\mathbf{8.50}$.\n:::\n', 'N1');
hits('three computations', ':::steps Rows\n1. **Rows:** $1 + 2 = 3$, $3 + 4 = 7$ and $5 + 6 = 11$.\n:::\n', 'N1');
clean('one result', ':::steps Rows\n1. **Row 0:** $P = 3 + 1 + 2 + 3 = \\mathbf{9}$.\n2. **Row 1:** $P = 1 + 1 + 2 + 1 = \\mathbf{5}$.\n:::\n', 'N1');
clean('outside worked blocks', 'The sums are $1 + 2 = 3$, $3 + 4 = 7$ and $5 + 6 = 11$ in the text.\n', 'N1');
clean('label line with sub-items', ':::steps Pass\n1. **Pass 1:** $a = 1 + 1 = \\mathbf{2}$ and $b = 2 + 2 = \\mathbf{4}$:\n   - $P_1$ fits.\n:::\n', 'N1');

hits('sum then divide', 'The average is $(0 + 24 + 27)/3 = 17$ units.\n', 'N2');
hits('subtract from a total', 'So $? = 12 - (2 + 2 + 7) = 1$ here.\n', 'N2');
hits('vector sum in one hop', 'Work becomes $(0, 1, 1) + (6, 1, 2) = (6, 2, 3)$ now.\n', 'N2');
clean('two hops', 'So $? = 12 - (2 + 2 + 7) = 12 - 11 = 1$ here.\n', 'N2');
clean('vector in three hops', 'Work $= (0, 1, 1) + (6, 1, 2) = (0 + 6,\\ 1 + 1,\\ 1 + 2) = (6, 2, 3)$.\n', 'N2');
clean('symbolic formula', 'Waiting time is $WT = TAT - BT = (CT - AT) - BT$ for every row.\n', 'N2');

hits('similarly in a solution', ':::question Q\nDo it.\n:::\n\n:::solution\nSimilarly, the rest come out the same way.\n:::\n', 'N3');
hits('continuing the same', ':::example E\n(Continuing the same chain recovers the other blocks.)\n:::\n', 'N3');
clean('in the main flow', 'Similarly, a second sum groups the same numbers in another way.\n', 'N3');

const bareTable = '| P | $CT$ | $TAT$ | $WT$ |\n| :- | :-: | :-: | :-: |\n| $P_1$ | $7$ | $7$ | $0$ |\n| $P_2$ | $12$ | $10$ | $6$ |\n';
hits('bare result table', `:::example Bare\n**Method.** Read the chart.\n\n${bareTable}:::\n`, 'N4');
clean('grid form', ':::example Grid\n**Method.** Rules in the headers.\n\n| P | $CT$ | $TAT = CT - AT$ | $WT = TAT - BT$ |\n| :- | :-: | :-: | :-: |\n| $P_1$ | $7$ | $7 - 0 = 7$ | $7 - 7 = 0$ |\n| $P_2$ | $12$ | $12 - 2 = 10$ | $10 - 4 = 6$ |\n:::\n', 'N4');
clean('under Given', `:::example Given\n**Given.** The inputs:\n\n${bareTable}\n**Find.** Something.\n:::\n`, 'N4');
clean('after numbered computations', `:::example Steps\n1. **P1:** $7 - 0 = \\mathbf{7}$.\n2. **P2:** $12 - 2 = \\mathbf{10}$.\n\n${bareTable}:::\n`, 'N4');

hits('vector arrow chain', ':::example Arrows\nWork $(3,3,2) \\to (5,3,2) \\to (7,4,3) \\to (7,4,5)$.\n:::\n', 'N5');
clean('disk head path', ':::example Head\nThe head moves $53 \\to 98 \\to 183 \\to 37$.\n:::\n', 'N5');

const collected =
  ':::example Collect\n1. **P1:** $TAT = 7 - 0 = \\mathbf{7}$.\n2. **P2:** $TAT = 12 - 2 = \\mathbf{10}$.\n\nCollected: $TAT = [7, 10]$.\n\n' +
  '| Process | $AT$ | $TAT$ |\n| :- | :-: | :-: |\n| $P_1$ | $0$ | $7$ |\n| $P_2$ | $2$ | $10$ |\n:::\n';
hits('summary table after a vector', collected, 'N6');
clean('no vector', collected.replace('Collected: $TAT = [7, 10]$.\n\n', ''), 'N6');

const circ = ':::example C\n**Method.** $WT = TAT - BT$.\n\n1. **P1:** $WT = 7 - 7 = \\mathbf{0}$.\n\n**Check.** Total turnaround minus total burst is $32 - 16 = 16$.\n:::\n';
hits('circular check', circ, 'N7');
clean('other route', circ.replace('$WT = TAT - BT$', 'Waiting time = start minus arrival.'), 'N7');

/* ------------------------------------------------------------ S1 to S4 */

const Q = ':::question Q\nFind it.\n:::\n\n';
hits('list only', `${Q}:::solution\n1. $a = 1 + 1 = 2$.\n2. $b = 2 + 2 = 4$.\n:::\n`, 'S1');
hits('example without labels', ':::example E\nRun it: $1 + 1 = 2$.\n:::\n', 'S1');
hits('no check', `${Q}:::solution\n**Given.** x.\n\n**Find.** y.\n\n**Method.** z.\n\n1. one $1 + 1 = 2$\n2. two $2 + 2 = 4$\n\n**Answer.** **4**.\n:::\n`, 'S1');
const worked = `${Q}:::solution\n**Given.** x.\n\n**Find.** y.\n\n**Method.** z.\n\n1. one $1 + 1 = 2$\n2. two $2 + 2 = 4$\n\n**Check.** By another route.\n\n**Answer.** **4**.\n:::\n`;
clean('worked form', worked, 'S1');
clean('conceptual form', `${Q}:::solution\n**Answer.** Because.\n\n**Why.**\n\n1. First link.\n2. Second link.\n\n**Common wrong answer.** No.\n:::\n`, 'S1');
clean('lettered form', `${Q}:::solution\n**Given.** x.\n\n**Find.** (a) y. (b) z.\n\n**Method.** m.\n\n**(a) Part.** Count: $1 + 1 = 2$.\n\n**(b) Part.** Sum: $2 + 2 = 4$.\n\n**Check.** (a) ok.\n\n**Answer.** (a) 2. (b) 4.\n:::\n`, 'S1');

const many = Array.from({ length: 7 }, (_, k) => `$${k} + 1 = ${k + 1}$`).join(', ');
hits('numerical in the conceptual form', `${Q}:::solution\n**Answer.** Yes.\n\n**Why.**\n\n1. ${many}.\n2. Done.\n\n**Common wrong answer.** No.\n:::\n`, 'S2');
hits('no common wrong answer', `${Q}:::solution\n**Answer.** Yes.\n\n**Why.**\n\n1. One.\n2. Two.\n:::\n`, 'S3');
clean('common wrong answer present', `${Q}:::solution\n**Answer.** Yes.\n\n**Why.**\n\n1. One.\n2. Two.\n\n**Common wrong answer.** No.\n:::\n`, 'S3');

const steps3 = ':::steps Sums\n1. **A:** $1 + 1 = \\mathbf{2}$.\n2. **B:** $2 + 2 = \\mathbf{4}$.\n3. **C:** $3 + 3 = \\mathbf{6}$.\n:::\n\n';
hits('steps card with no check', `${steps3}## Next part of the notes here\n\nA plain opening sentence about the next topic for the reader.\n`, 'S4');
clean('steps card with a check', `${steps3}**Check.** The total is $2 + 4 + 6 = 12$, as the slide prints.\n`, 'S4');

/* ------------------------------------------------------------ Q1 to Q3 */

hits('first two steps', ':::question Q\nShow only the first two steps of the method.\n:::\n', 'Q1');
hits('first four recovery steps', ':::question Q\nTrace the first four recovery steps.\n:::\n', 'Q1');
clean('whole method', ':::question Q\nRecover all eight blocks, showing each sum.\n:::\n', 'Q1');
hits('numbered parts', ':::question Q\nTwo parts:\n\n1. (a) Find it.\n2. (b) Explain it.\n:::\n', 'Q2');
clean('lettered parts', ':::question Q\nTwo parts:\n\n- **(a)** Find it.\n- **(b)** Explain it.\n:::\n', 'Q2');
clean('numbered list in a solution', `${Q}:::solution\n1. (a) is not checked here.\n:::\n`, 'Q2');

const row = (k: number) => `${k}. **Row ${k}:** $? = ${k + 10} - (1 + 2) = ${k + 10} - 3 = ${k + 7}$ and $${k} + 1 = ${k + 1}$, $${k} \\le 9$.`;
const textRows = [1, 2, 3, 4].map(row).join('\n');
hits('four replayed lines', `:::steps Text\n${textRows}\n:::\n\n${Q}:::solution\n**Given.** x.\n\n${textRows}\n:::\n`, 'Q3');
clean('three replayed lines', `:::steps Text\n${textRows}\n:::\n\n${Q}:::solution\n${[1, 2, 3].map(row).join('\n')}\n:::\n`, 'Q3');
const givenRows = '| P | $AT$ | $BT$ | $PR$ |\n| :- | :-: | :-: | :-: |\n' + [1, 2, 3, 4, 5].map((k) => `| $P_${k}$ | $${k}$ | $${k + 2}$ | $${k + 4}$ |`).join('\n') + '\n';
clean('the question table again under Given', `:::question Q\n${givenRows}:::\n\n:::solution\n**Given.**\n\n${givenRows}\n**Find.** x.\n:::\n`, 'Q3');

/* ------------------------------------------------------------ H1, H2, T1 */

hits('heading then a formula', '## Topic\n\n$$\nx = 1\n$$\n', 'H1');
hits('heading then a table', '### Topic\n\n| a | b |\n| :- | :- |\n| 1 | 2 |\n', 'H1');
hits('heading then a short paragraph', '### Topic\n\nShort one here.\n', 'H1');
clean('heading then a sentence', '### Topic\n\nOne sum can find one missing number in a row of disks.\n', 'H1');
clean('heading then heading', '## Topic\n\n### Sub\n\nOne sum can find one missing number in a row of disks.\n', 'H1');
clean('marker skipped', '## Topic\n\n{slides:L1-2}\n\nOne sum can find one missing number in a row of disks.\n', 'H1');
hits('loaded opener', '### Topic\n\nConsider the $6$-disk group of four data disks ($D_0, D_1, D_2, D_3$), one row parity disk ($P$) and one diagonal parity disk ($DP$), arranged as in the lecture slide.\n', 'H2');

hits('alternatives as steps', ':::steps S\n1. **Pick who runs under SPN:** smallest burst.\n2. **Pick who runs under SRTF:** smallest remaining.\n:::\n', 'T1');
clean('short labels', ':::steps S\n1. **Row 0:** sum.\n2. **Row 1:** sum.\n:::\n', 'T1');

/* ------------------------------------------------------------ L1 to L4 */

const long = Array.from({ length: 40 }, () => 'word').join(' ');
hits('long sentence', `${long}.\n`, 'L1');
hits('long bracket', `The disk (${Array.from({ length: 16 }, () => 'word').join(' ')}) fails.\n`, 'L1');
clean('long sentence in a list', `- ${long}.\n`, 'L1');
clean('long sentence in a worked block', `:::example E\n${long}.\n:::\n`, 'L1');

hits('undefined short form', 'The CPU runs one job.\n', 'L2');
clean('spelled out', 'The central processing unit (CPU) runs one job. The CPU is fast.\n', 'L2');
clean('short form then words', 'XOR (exclusive or) adds without carry.\n', 'L2');
clean('known list', 'The CPU runs one job.\n', 'L2', { knownAbbrevs: ['CPU'] });
clean('spelled out in the heading', '## Shortest Job First (SJF)\n\nThe SJF rule picks the shortest job that is ready to run.\n', 'L2');
clean('first use is a link', 'See [RAID 5](#raid-5) for one parity disk per row.\n', 'L2');
clean('a capitalised word', 'The flowchart ends at SAFE. The state is safe.\n', 'L2');

hits('two prose brackets', 'The lock (a semaphore) blocks the producer (the writer) for now.\n', 'L3');
clean('math and short-form brackets', 'Turnaround time ($TAT$) of $P_1$ ($7$) and the CPU (CPU) are fine (see [Slide 2](#slide:L1-2)).\n', 'L3');

clean('part numerals and spans with connectives', 'Cases (ii) and (iii) cover the range ($1$ to $5$) of the calls (`wait` / `signal`) here.\n', 'L3');

hits('bold slide phrase in a bracket', 'The rule (**each process must declare its maximum use first**) holds.\n', 'L4');
clean('bold label at the start', '1. **Pick the ready process with the smallest burst:** run it.\n', 'L4');

/* ------------------------------------------------------------ P1, P2, P3 */

hits('useless phrase', 'It is important to note that the quantum matters.\n', 'P1');
hits('pointer forward', 'We return to that limit later in this section.\n', 'P1');
clean('plain fact', 'A small quantum means many switches.\n', 'P1');

const scaffolding = [
  '## Two Failed Disks',
  '',
  'Imagine we have four disks with one number in each row of the grid. Now imagine two of the disks fail at the same time.',
  'Think of it like this: one sum checks a row and a second sum checks a diagonal. Notice that the blue diagonal includes a value from the parity column.',
  'Easy, right? Here is the trick. This is where the second parity comes in.',
  'So our parity column becomes $[9, 5, 8, 7]$. Remember the rule: one sum can find one missing number.',
  '',
].join('\n');
ok('P2 scaffolding fixture has no finding', analyseMarkdown(scaffolding).length === 0, JSON.stringify(analyseMarkdown(scaffolding)));

hits('announcement above a steps card', 'Here is the exact method to build any schedule by hand.\n\n:::steps Building a schedule\n1. **Start:** list arrivals.\n:::\n', 'P3');
clean('fact above a steps card', 'Keep three things in view: the clock, the queue and each remaining time.\n\n:::steps Building a schedule\n1. **Start:** list arrivals.\n:::\n', 'P3');

/* ------------------------------------------------------------ F1 to F3, D1, M1 */

const fig = (note: string) => `{{fig:p1-grid}} shows the grid.\n\n:::diagram p1-grid\nThe grid.\n:::\n\n:::explain\n${note}\n:::\n`;
hits('one-sentence note', fig('Blue boxes are data.'), 'F1');
// F1 v3.1 (review finding 16): a named state, step or feature is a thing to find, as a value is
clean('named feature, no number ("the grey blocks")', fig('The figure shows the grid with each block in the colour of its diagonal and a letter in its corner. Follow the grey blocks down and to the right until the diagonal wraps around.'), 'F1');
clean('named feature, no number: no F4 either', fig('The figure shows the grid with each block in the colour of its diagonal and a letter in its corner. Follow the grey blocks down and to the right until the diagonal wraps around.'), 'F4');
{
  // the review's case: 45 words, a start, an arrow to follow, a thing to find, the number written as a word
  const zero = 'The figure shows the automaton for strings that end in a zero. Start at the state on the left and follow each arrow marked zero. You reach the accepting state, drawn with a double circle, after reading the last symbol of any string that ends in a zero.';
  clean('"arrow marked zero" (number word)', fig(zero), 'F1');
  clean('"arrow marked zero" (number word): no F4', fig(zero), 'F4');
  const named = 'The figure shows the life of a process as boxes joined by arrows. Start at the box New and follow the arrow to "Ready". Find the arrow that leaves Running when the time slice ends, and see which state it returns to.';
  clean('a quoted state name', fig(named), 'F4');
  const vague = 'The figure shows how the parts of the system relate to each other in general terms. Look at the picture as a whole and see how everything fits together in the end.';
  clean('no value and no named feature: not an F1 error', fig(vague), 'F1');
  hits('no value and no named feature: a judge prompt', fig(vague), 'F4');
  ok('F4 is a judge candidate', RULE_LEVEL.F4 === 'judge');
  ok('figureTarget: dashed arrow', figureTarget('Follow the dashed arrow back.'));
  ok('figureTarget: arrows labelled', figureTarget('Trace the arrows labelled a.'));
  ok('figureTarget: nothing concrete', !figureTarget('Look at the whole picture and see how it fits.'));
}
clean('full note', fig('The figure shows the grid with each block in the colour of its diagonal. Follow grey from Row 0 down and to the right: $3$, $1$, $1$, $2$. Their sum, $7$, is the top entry of the parity column.'), 'F1');
hits('note with no reading verb', fig('The figure shows the grid with every block in the colour of its diagonal. Grey holds $3$, $1$, $1$ and $2$, and their sum $7$ is stored on the right.'), 'F2');
hits('figure never named', ':::diagram p1-grid\nThe grid.\n:::\n\n:::explain\nx\n:::\n', 'F3');
clean('figure named', fig('x'), 'F3');
hits('cited before, not directly above', 'As {{fig:p1-grid}} shows, rows add up.\n\nAnother paragraph sits between them.\n\n:::diagram p1-grid\nThe grid.\n:::\n', 'D1');
clean('cited directly above', fig('x'), 'D1');

hits('lone marker above a heading', '{slides:L1-3}\n\n### Topic\n\nOne sum can find one missing number in a row of disks.\n', 'M1');
clean('lone marker above a paragraph (orchestrator ruling)', '{slides:L1-3}\n\nThe next slide starts here, with its own paragraph of text.\n', 'M1');
clean('lone marker above a question', '{slides:L1-3}\n\n:::question Q\nFind it.\n:::\n', 'M1');

// M2 (v3): a range or a list of slides on a heading line. The orchestrator's
// ruling: lone markers above paragraphs are never flagged, and one lone
// range above a single block that walks several slides is right.
hits('range on a heading', '### Atomicity {slides:L5-53..55} {#p5-atomicity}\n\nOne C line is not one CPU step, as the slides show next.\n', 'M2');
hits('list on a heading', '### Loops in C {slides:L5-51,L5-52} {#p5-c}\n\nThe producer and the consumer each run one loop in C.\n', 'M2');
hits('two markers on a heading', '### Loops in C {slides:L5-51} {slides:L5-52}\n\nThe producer and the consumer each run one loop in C.\n', 'M2');
hits('range on a heading followed by a heading', '## Part {slides:L5-50..52}\n\n### Sub\n\nThe producer and the consumer each run one loop in C.\n', 'M2');
clean('one slide on a heading', '### Recovery {slides:L9-50} {#raid-dp-recovery}\n\nTwo data disks fail at the same time on the slide.\n', 'M2');
clean('none on a heading', '### Aside {slides:none}\n\nThis passage is not on the slides at all, as the label says.\n', 'M2');
clean('lone range above a steps card (ruling)', '### Recovery {slides:L9-50}\n\nTwo data disks fail at the same time on the slide.\n\n{slides:L9-51..58}\n\n:::steps Recovery\n1. **Blue** ([Slide 51](#slide:L9-51)). One hole.\n2. **Row 0** ([Slide 52](#slide:L9-52)). One hole.\n:::\n', 'M2');
clean('lone range above a steps card is not M1 either', '### Recovery {slides:L9-50}\n\nTwo data disks fail at the same time on the slide.\n\n{slides:L9-51..58}\n\n:::steps Recovery\n1. **Blue:** one hole.\n:::\n', 'M1');
clean('lone markers above paragraphs (ruling)', '### Loops {slides:L5-51}\n\nThe producer loop runs first on the slide.\n\n{slides:L5-52}\n\nThe consumer loop mirrors it on the next slide.\n\n{slides:L5-53..55}\n\nThree slides of instructions follow in one paragraph.\n', 'M2');

/* ------------------------------------------------------------ X1 */

hits('em dash', `The disk fails ${EM} and the data is lost.\n`, 'X1');
hits('en dash', `Slides 3${EN}5 show it.\n`, 'X1');
hits('double hyphen', 'The disk fails -- and the data is lost.\n', 'X1');
clean('double hyphen in code', 'The consumer runs `counter--` once.\n\n```c\ncounter--;\n```\n', 'X1');
clean('skipped on request', `The disk fails ${EM} badly.\n`, 'X1', { skip: ['X1'] });

/* ------------------------------------------------------------ R1, R2, V1 (judge and list) */

const dup = 'Once a process gets the processor it keeps running until its current burst ends completely.';
const r1 = `## Topic\n\nThe scheduler picks a job by one simple rule for every case. ${dup}\n\n:::keyidea Box\n- ${dup}\n:::\n`;
hits('near-duplicate sentence', r1, 'R1');
ok('R1 is a judge candidate', analyseMarkdown(r1).filter((f) => f.rule === 'R1').every((f) => f.level === 'judge'));
clean('different sentences', '## Topic\n\nThe scheduler picks a job by one simple rule for every case in the queue.\n\n:::keyidea Box\n- A long job that waits behind short jobs can starve when they keep arriving.\n:::\n', 'R1');
const r2 = '## Topic\n\nThe average is $(0 + 6 + 3 + 7)/4 = 16/4 = 4$ here.\n\n:::question Q\nFind it.\n:::\n\n:::solution\nAgain $(0 + 6 + 3 + 7)/4 = 16/4 = 4$.\n:::\n';
hits('same computation twice', r2, 'R2');
ok('R2 is a judge candidate', analyseMarkdown(r2).filter((f) => f.rule === 'R2').every((f) => f.level === 'judge'));
clean('claims off by default', 'Every process always finishes.\n', 'V1');
hits('claims on request', 'Every process always finishes.\n', 'V1', { claims: true });

// V1 (v3): the fourteen added strong words, every strong word of a sentence, the nearest table.
for (const w of ['each', 'no', 'whenever', 'forever', 'guaranteed', 'smallest', 'largest', 'shortest', 'longest', 'minimum', 'maximum', 'best', 'worst', 'optimal']) {
  hits(`strong word "${w}"`, `The scheduler gives ${w} result here.\n`, 'V1', { claims: true });
}
{
  const v = analyseMarkdown('| a | b |\n| :- | :- |\n| 1 | 2 |\n\nA 2-slot buffer is the smallest that blocks whenever it is full.\n', { claims: true }).filter((f) => f.rule === 'V1');
  ok('V1 lists every strong word of a sentence', v.length === 1 && v[0].msg.startsWith('[smallest, whenever]'), JSON.stringify(v));
  ok('V1 names the nearest table above', v.length === 1 && v[0].msg.includes('nearest table above: line 1'), JSON.stringify(v));
}
clean('no strong word', 'The producer adds one item and then waits for a slot.\n', 'V1', { claims: true });
clean('"no" inside a word', 'The node knows its notes.\n', 'V1', { claims: true });

// L5 (v3, list): sentences over 25 words outside math, in every block.
const w26 = Array.from({ length: 26 }, (_, k) => `w${k}`).join(' ');
const w25 = Array.from({ length: 25 }, (_, k) => `w${k}`).join(' ');
hits('long question part', `:::question Q\n- **(a)** ${w26}.\n:::\n`, 'L5', { lists: ['L5'] });
hits('long box bullet', `:::pitfall Box\n- ${w26}.\n:::\n`, 'L5', { lists: ['L5'] });
hits('long Answer line', `${Q}:::solution\n**Answer.** ${w26}.\n:::\n`, 'L5', { lists: ['L5'] });
hits('long table cell', `| a | b |\n| :- | :- |\n| x | ${w26}. |\n`, 'L5', { lists: ['L5'] });
hits('long figure note', `:::explain\n${w26}.\n:::\n`, 'L5', { lists: ['L5'] });
hits('question part with a computation is still read', `:::question Q\n- **(a)** ${w26}, so $9 + 1 - 1 = 9$.\n:::\n`, 'L5', { lists: ['L5'] });
hits('a code span counts as a word', `${w25} \`wait(e)\`.\n`, 'L5', { lists: ['L5'] });
clean('25 words', `${w25}.\n`, 'L5', { lists: ['L5'] });
clean('math is not words', `${w25} $a + b + c + d + e = f$.\n`, 'L5', { lists: ['L5'] });
clean('step line with a computation', `:::steps S\n1. **Row 0:** ${w26}: $1 + 2 = \\mathbf{3}$.\n:::\n`, 'L5', { lists: ['L5'] });
clean('L5 off by default', `${w26}.\n`, 'L5');
ok('L5 is a list', analyseMarkdown(`${w26}.\n`, { lists: ['L5'] }).filter((f) => f.rule === 'L5').every((f) => f.level === 'list'));

// Y1 (v3, list): names with their first use and definition.
ok('Y1 names: $P_1$, $P_{1}$ and `P1` are one name', new Set([...namesInMath('P_1 + P_{1}'), ...namesInCode('P1')].map((h) => h.key)).size === 1);
ok('Y1 names: capitals and Greek letters', JSON.stringify(namesInMath('TAT = CT - AT, \\tau_{n+1}').map((h) => h.key)) === JSON.stringify(['TAT', 'CT', 'AT', 'taun+1']));
ok('Y1 names: text words and lower-case words are not names', namesInMath('\\text{Need}_1 = \\max(3, 4)').map((h) => h.key).join() === '');
ok('Y1 names: a called function is not a name', namesInCode('wait(e)').map((h) => h.key).join() === 'e');
ok('Y1 names: a quoted slide line keeps its short names', namesInCode('(In the begning s=1,f=0,e=n)').map((h) => h.key).join() === 's,f,e,n');
const defs = (s2: string) => definedIn(s2).map((h) => `${h.key}${h.strong ? '' : '?'}`).join();
ok('Y1 definition: "X, the ..."', defs('Take $q$, the time quantum, as given.') === 'q');
ok('Y1 definition: not "for all X, the system is ..."', defs('If every row fits for all $i$, the system is in a safe state.') === '');
ok('Y1 definition: "X is the ..." at a clause start', defs('Here $n$ is the capacity of the buffer.') === 'n');
ok('Y1 definition: not "Row 0 of X is a ..."', defs('Row 0 of $D_0$ is a grey block.') === '');
ok('Y1 definition: "words (X)"', defs('Arrival time ($AT$) is given.') === 'AT');
ok('Y1 definition: not "Blocked (`f`)"', defs('Consumer: Blocked (`f`) now.') === '');
ok('Y1 definition: appositive', defs('A fifth disk, $P$, stores the sum.') === 'P');
ok('Y1 definition: "called X to Y"', defs('Here they are called $D_0$ to $D_3$.') === 'D0,D3');
ok('Y1 definition: article form is weak', defs('A counting semaphore `f` tracks full slots.') === 'f?');
{
  const y = (md: string) => analyseMarkdown(md, { lists: ['Y1'] }).filter((f) => f.rule === 'Y1');
  const before = y('The row reads $P = 9$.\n\nA fifth disk, $P$, stores the sum of each row.\n');
  ok('Y1 marks a name used before its definition', before.length === 1 && before[0].msg.includes('before its definition'), JSON.stringify(before));
  const twice = y('Take $k$, the number of instances.\n\nLater $k$ is the index of a resource type.\n');
  ok('Y1 marks a name defined twice', twice.length === 1 && twice[0].msg.includes('defined again at line 3'), JSON.stringify(twice));
  const both = y('A buffer holds $n$ items.\n\nSwapping `wait(n)` and `wait(s)` deadlocks.\n');
  ok('Y1 marks a name written as math and as code', both.some((f) => f.msg.startsWith('! $n$') && f.msg.includes('math and as code')), JSON.stringify(both));
  const fine = y('Take $q$, the time quantum. Each turn lasts $q$.\n');
  ok('Y1 leaves a well-defined name unmarked', fine.length === 1 && !fine[0].msg.startsWith('!'), JSON.stringify(fine));
  ok('Y1 is a list', [...before, ...twice].every((f) => f.level === 'list'));
}
clean('Y1 off by default', 'Take $q$, the time quantum.\n', 'Y1');
{
  const md = 'Every process takes $q$, the time quantum, and each turn is the same length for all of the processes in the ready queue, so no process waits for very long.\n';
  const all = new Set(analyseMarkdown(md, { claims: true }).map((f) => f.rule));
  ok('--claims gives all three work lists', WORK_LISTS.every((r) => all.has(r)), JSON.stringify([...all]));
  const some = new Set(analyseMarkdown(md, { lists: ['Y1'] }).map((f) => f.rule));
  ok('lists picks some of them', some.has('Y1') && !some.has('V1') && !some.has('L5'), JSON.stringify([...some]));
}

/* ------------------------------------------------------------ B1 */

ok('B1: concise in a brief', analyseBrief('Write concise figure notes.\n').length === 1);
ok('B1: list of banned phrases skipped', analyseBrief('Banned words: "concise", "compact", "get to the point".\n').length === 0);
ok('B1: word cap on explanations', analyseBrief('Keep each explanation to at most about 70 words.\n').length === 1);
ok('B1: word cap on term cards allowed', analyseBrief('Term cards hold at most 35 words.\n').length === 0);
// v3.1 (review finding 15): two banned phrases no longer exempt a positive instruction
ok('B1: "concise and compact" positive instruction', analyseBrief('Keep every explanation concise and compact.\n').length === 1);
ok('B1: "Make every solution concise"', analyseBrief('Make every solution concise.\n').length === 1);
ok('B1: "tight" (spec vocabulary)', analyseBrief('Keep the prose tight.\n').length === 1);
ok('B1: "terse" and "succinct"', analyseBrief('Be terse.\nA succinct answer is best.\n').length === 2);
ok('B1: spec lead-in with every phrase quoted', analyseBrief('**Never in a brief:** "concise", "compact", "tight", "minimal prose", "drop the narration", "one line is enough", "get to the point", "no repeated numbers", or a word limit.\n').length === 0);
ok('B1: prohibition with one phrase unquoted still reported', analyseBrief('Never say "concise", but keep each explanation compact.\n').length === 1);
ok('B1: unquoted phrase after "do not" still reported', analyseBrief('Do not write concise notes.\n').length === 1);
ok('B1: a "Never in a brief" section is exempt until the next heading', analyseBrief('## Never in a brief\n\nconcise, compact, tight\n\n## Style\n\nBe concise.\n').map((f) => f.line).join() === '7');
ok('B1: an examples block is exempt', analyseBrief('<!-- B1 examples -->\nBe concise.\n<!-- /B1 -->\nBe concise.\n').map((f) => f.line).join() === '4');
ok('B1: a fenced example is skipped', analyseBrief('```\nBe concise.\n```\n').length === 0);
ok('B1: file names skipped', analyseBrief('Read `concise.md` first.\n').length === 0);
ok('B1: word limit on figure notes', analyseBrief('Each figure note has no more than 60 words.\n').length === 1);
ok('B1: a 50-word limit on sections', analyseBrief('Sections have a 50-word limit.\n').length === 1);
ok('B1: widget instruction length allowed', analyseBrief('Widget instructions: one line, at most 20 words.\n').length === 0);
ok('B1: AGENTS.md checks only writer-facing sections', analyseBrief('# Project\n\n## Engineering\n\nKeep commit messages concise.\n\n## Writers\n\nBe concise.\n', { writerSections: true }).map((f) => f.line).join() === '9');
// finding M7 of review 2: the scaffold's "## Rules" binds the writers too
ok('B1: AGENTS.md "## Rules" is checked', analyseBrief('# Project\n\n## Rules\n\n1. Keep every explanation concise and compact.\n', { writerSections: true }).some((f) => f.rule === 'B1' && f.line === 5));
ok('B1: a clean AGENTS.md "## Rules" passes', analyseBrief('# Project\n\n## Rules\n\n1. No em dashes anywhere.\n', { writerSections: true }).length === 0);
{
  // the banned list and the spec's "Never in a brief" line stay the same (when the skill references are beside the template)
  const spec = path.join(HERE, '..', '..', '..', 'references', 'EXPLANATION_SPEC.md');
  if (fs.existsSync(spec)) {
    const line = fs.readFileSync(spec, 'utf8').split('\n').find((l) => l.startsWith('**Never in a brief:**')) ?? '';
    const missing = BRIEF_BANNED.filter((p) => p !== 'one line where' && !line.includes(`"${p}"`));
    ok('B1: every banned phrase is on the spec\'s "Never in a brief" line', !!line && missing.length === 0, `missing: ${missing.join(', ')}`);
    ok('B1: the spec\'s own line passes', analyseBrief(line).length === 0);
    // final pass step 2 prints the checker's V1 words, so writers do not search for them again (review finding 20)
    const step2 = fs.readFileSync(spec, 'utf8').split('\n').find((l) => l.startsWith('2. **Claims**')) ?? '';
    const listed = /these words: ([^.]+)\./.exec(step2)?.[1].split(/,\s*/).map((w) => w.trim()) ?? [];
    ok('V1: spec section 12 step 2 lists exactly CLAIM_WORDS', JSON.stringify(listed) === JSON.stringify(CLAIM_WORDS), `spec: ${listed.join(', ')}`);
  }
}

/* ------------------------------------------------------------ exemptions and levels */

clean('recap is exempt', ':::recap Recap\n- The CPU runs ==one== job: $(1 + 2)/3 = 1$.\n:::\n', 'N2');
clean('quick revision is exempt', '## Quick Revision\n\nThe CPU sums $(1 + 2)/3 = 1$ fast in the notes.\n', 'N2');
for (const r of ['N1', 'N2', 'N3', 'N4', 'S1', 'Q2', 'H1', 'F1', 'X1', 'B1']) ok(`${r} is an error`, RULE_LEVEL[r] === 'error');
for (const r of ['N5', 'N6', 'N7', 'S2', 'S3', 'S4', 'Q1', 'Q3', 'H2', 'T1', 'L1', 'L2', 'L3', 'L4', 'P1', 'P3', 'F2', 'F3', 'D1', 'M1', 'M2']) ok(`${r} is a warning`, RULE_LEVEL[r] === 'warn');
for (const r of ['R1', 'R2']) ok(`${r} is a judge candidate`, RULE_LEVEL[r] === 'judge');
for (const r of ['V1', 'L5', 'Y1']) ok(`${r} is a work list`, RULE_LEVEL[r] === 'list');

/* ------------------------------------------------------------ regression fixtures */

const model = fs.readFileSync(path.join(HERE, 'fixtures', 'explain', 'model-raiddp.md'), 'utf8');
const modelFound = analyseMarkdown(model);
ok('model RAID-DP section (v3): zero findings', modelFound.length === 0, modelFound.map((f) => `${f.line} ${f.rule} ${f.msg}`).join('\n  '));
ok('model fixture is the v3 text (lone range above the steps card)', model.includes('{slides:L9-51..58}') && model.includes('### Recovery from Two Failed Disks {slides:L9-50}'));
{
  const withLists = analyseMarkdown(model, { claims: true });
  const notList = withLists.filter((f) => f.level !== 'list');
  ok('model RAID-DP section with --claims: 0 errors, 0 warnings, 0 judge candidates', notList.length === 0, notList.map((f) => `${f.line} ${f.rule} ${f.msg}`).join('\n  '));
  const long = withLists.filter((f) => f.rule === 'L5');
  ok('model RAID-DP section: no sentence over 25 words (L5)', long.length === 0, long.map((f) => `${f.line} ${f.msg}`).join('\n  '));
}

const old = fs.readFileSync(path.join(HERE, 'fixtures', 'explain', 'old-raiddp.md'), 'utf8');
const oldFound = analyseMarkdown(old);
const oldCount = (r: string) => oldFound.filter((f) => f.rule === r).length;
ok('old RAID-DP section: N2 12 hits', oldCount('N2') === 12, `N2 ${oldCount('N2')}`);
for (const r of ['N3', 'S1', 'Q1', 'H2', 'L1']) ok(`old RAID-DP section: ${r}`, oldCount(r) > 0, `${r} ${oldCount(r)}`);

console.log(`explain-checks.check: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
