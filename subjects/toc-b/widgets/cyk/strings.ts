// Draft wording; the Opus writers own and rewrite these strings.
// Every string a student sees in the cyk pack (titles, labels, buttons,
// messages, aria labels) lives here and nowhere else. Words in braces, such
// as {n}, are filled in by the widget: keep them when rewriting.
// Grammar notation (rules "S → AB", sets "{S, A}", ∅) is data, not wording.

export const S = {
  title: 'CYK table',
  blurb: 'Fill the triangular CYK table of a CNF grammar cell by cell: the cell being filled, the pairs of cells it compares, the candidate right sides, the rules that match, and finally whether the start variable derives the string.',
  slotTitle: 'CYK table for {input}',

  grammarLabel: 'Grammar in CNF (rules split by ;, alternatives by |, arrow >)',
  grammarHint: 'Example: S>AB|BC;A>BA|a. Capital letters (with digits) are variables, small letters and digits terminals, ε the empty right side; the first rule\'s left side is the start variable.',
  inputLabel: 'Input w (e for the empty string)',
  inputHint: 'Terminals: {alphabet}. At most {max} symbols.',
  inputBad: 'Not a terminal of this grammar: {bad}.',
  inputLong: 'At most {max} symbols.',
  reset: 'Reset',
  slideExample: 'Slide example (L16-20)',

  errEmpty: 'Write at least one rule.',
  errSyntax: 'Cannot read "{part}". Write a rule as S>AB|a.',
  errNotCnf: '{rule} is not in Chomsky normal form: a right side must be two variables or one terminal.',
  errEps: '{rule}: only the start variable may have an ε rule.',

  grammarTitle: 'Grammar',
  startNote: 'Start variable {start}.',

  step: 'Step',
  back: 'Back',
  run: 'Run',
  pause: 'Pause',
  restart: 'Reset',
  controls: 'Step controls',
  atStep: 'Cell {n} of {total}',
  atStepZero: 'Empty table; {total} cells to fill',

  tableCaption: 'Triangular table: row 1 at the bottom holds the single letters, the top cell the whole string.',
  rowLabel: 'Row {r}',
  cellAria: '{x}: {set}',
  cellAriaEmpty: '{x}: not filled yet',
  cellNow: 'being filled',
  cellPair: 'in a pair',

  nothingYet: 'Press Step to fill the first cell, {x}.',
  fillingTitle: 'Filling {x}: the variables that derive {sub}',
  rowOneLine: 'Row 1: look for rules A → {t}.',
  pairsTitle: 'It compares the {count} pairs ({a}, {b}) for k = {from} to {to}:',
  pairsTitleOne: 'It compares one pair ({a}, {b}) with k = {from}:',
  pairLine:'k = {k}: {left} · {right}',
  pairEmpty: '= ∅ (one side is empty)',
  candidatesLabel: 'Candidate right sides',
  candidatesNone: 'none',
  matchesLabel: 'Rules that match',
  matchesNone: 'none, so the cell is ∅',
  resultLabel: 'So {x} =',

  verdictYes: '{start} ∈ {x}, so {w} ∈ L(G).',
  verdictNo: '{start} ∉ {x}, so {w} ∉ L(G).',
  verdictEmptyYes: 'The input is empty and {start} → ε is a rule, so ε ∈ L(G).',
  verdictEmptyNo: 'The input is empty and {start} has no ε rule, so ε ∉ L(G).',
  verdictLater: 'Fill the table up to the top cell {x} to decide.',
};
