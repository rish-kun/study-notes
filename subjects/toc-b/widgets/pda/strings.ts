// Draft wording; the Opus writers own and rewrite these strings.
// Every string a student sees in the pda pack (titles, labels, buttons,
// messages, aria labels) lives here and nowhere else. Words in braces, such
// as {n}, are filled in by the widget: keep them when rewriting.
// Machine notation (state names, stack symbols, the move labels
// "0, z₀ | 0z₀", δ lines and configurations) is data in logic.ts, not wording.

export const S = {
  title: 'Pushdown automaton runner',
  blurb: 'Run a PDA from the slides on your own input, one move at a time: the input and head, the stack drawn top up, the state, the configuration (q, w, γ) and the moves that can fire. A nondeterministic machine is explored branch by branch.',
  slotTitle: 'Run the {name} on {input}',

  machineLabel: 'Machine',
  machines: {
    'l17-0nc21n-stack': { short: '0ⁿc²1ⁿ, empty stack (L17)', name: 'PDA for 0ⁿc²1ⁿ (empty stack)', language: 'L = {0ⁿc²1ⁿ | n ≥ 1}', slides: 'L17-20' },
    'l17-0nc21n-final': { short: '0ⁿc²1ⁿ, final state (L17)', name: 'PDA for 0ⁿc²1ⁿ (final state)', language: 'L = {0ⁿc²1ⁿ | n ≥ 1}', slides: 'L17-20' },
    'l18-wcwr': { short: 'wcwᴿ from a grammar (L18)', name: 'PDA of S → aSa | bSb | c', language: 'L = {wcwᴿ | w ∈ {a, b}*}', slides: 'L18-18' },
    'l21-0p1p': { short: '0ᵖ1ᵖ with # (L21)', name: 'DPDA for 0ᵖ1ᵖ with end marker', language: 'L = {0ᵖ1ᵖ | p ≥ 0}, each string followed by #', slides: 'L21-12' },
    'l21-pal': { short: 'palindromes, NPDA (L21)', name: 'palindrome NPDA', language: 'L = {x ∈ {a, b}* | x = reverse(x)}', slides: 'L21-16' },
    'l21-neq': { short: '0ⁿ1ᵐ, n ≠ m, with # (L21)', name: 'DPDA for 0ⁿ1ᵐ with n ≠ m', language: 'L = {0ⁿ1ᵐ | n, m ≥ 1, n ≠ m}, each string followed by #', slides: 'L21-25' },
  },
  machineLine: '{language}. Machine of {slides}; start state {start}; {accept}; {kind}.',
  acceptStack: 'accepts by empty stack',
  acceptFinal: 'accepts by final state ({finals})',
  kindDet: 'deterministic (at most one move can fire in any configuration)',
  kindNondet: 'nondeterministic (some configurations allow several moves)',

  inputLabel: 'Input w (e for the empty string)',
  inputHint: 'Symbols: {alphabet}.',
  inputHintMarker: 'Symbols: {alphabet}. End the input with {marker}, as on the slide.',
  inputBad: 'Not in this machine\'s input alphabet: {bad}.',
  inputReset: 'Reset',

  step: 'Step',
  back: 'Back',
  run: 'Run',
  pause: 'Pause',
  reset: 'Reset',
  controls: 'Step controls',
  atStep: 'After {n} of {total} moves',
  atStepCap: 'After {n} moves; the search stops at {cap} moves or {configs} configurations',

  branchesOne: 'One configuration after {n} moves.',
  branchesMany: '{count} branches alive after {n} moves (breadth first).',
  branchesShown: 'The first {shown} are shown.',
  branchLabel: 'Branch {k}',
  acceptingBranch: 'accepts',

  inputCaption: 'Input',
  tapeEnd: 'ε',
  tapeAria: 'Input {cells}. The head is on symbol {pos}: {sym}.',
  tapeAriaEnd: 'Input {cells}. The whole input has been read.',
  stackCaption: 'Stack',
  stackTop: 'top',
  stackEmpty: 'empty',
  stackAria: 'Stack, top first: {syms}.',
  stackAriaEmpty: 'The stack is empty.',

  stateLabel: 'State',
  finalMark: '(a final state)',
  configLabel: 'Configuration (q, w, γ)',
  configNote: 'q is the state, w the input not yet read, γ the stack with its top on the left.',
  lastLabel: 'Move that led here',
  canFire: 'Moves that can fire',
  canFireOne: 'Move that can fire',
  noMove: 'No move can fire.',
  moveTo: 'to {state}',

  outcomeAcceptStack: 'Accepted: the whole input is read and the stack is empty, in configuration {config}, after {n} moves.',
  outcomeAcceptFinal: 'Accepted: the whole input is read and {state} is a final state, in configuration {config}, after {n} moves.',
  outcomeAcceptBranch: 'The accepting branch is shown below.',
  outcomeStuckInput: 'Rejected: no move can fire in {config} and input is left unread.',
  outcomeStuckNotFinal: 'Rejected: the input is read but {state} is not a final state, and no move can fire in {config}.',
  outcomeStuckStack: 'Rejected: the input is read but the stack is not empty, and no move can fire in {config}.',
  outcomeNoBranch: 'Rejected: no branch accepts. Every branch stopped without accepting after at most {n} moves.',
  outcomeCap: 'Cap reached: the search stopped after {n} moves and {configs} configurations without finding an accepting branch. The machine may still accept on a longer branch.',
  outcomeLater: 'Run or step on to see whether the machine accepts.',

  historyTitle: 'Configurations so far',
  pathTitle: 'Accepting branch',
  historyMore: 'The first {n} are not shown.',

  rulesTitle: 'Moves of the machine',
  colFrom: 'State',
  colRead: 'Reads',
  colPop: 'Pops',
  colPush: 'Pushes',
  colTo: 'Next state',
  colLabel: 'Slide label',
  rulesNote: 'ε under Reads means the move reads nothing; ε under Pops means it pops nothing and works whatever the top is; Pushes lists the new top first. Highlighted rows can fire now.',
};
