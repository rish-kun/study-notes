// Draft wording; the Opus writers own and rewrite these strings.
// Every string a student sees in the tm pack (titles, labels, buttons,
// messages, aria labels) lives here and nowhere else. Words in braces, such
// as {n}, are filled in by the widget: keep them when rewriting.
// Machine notation (state names, tape symbols, the blank B, moves L, R, S and
// the delta lines) is data in logic.ts, not wording.

export const S = {
  title: 'Turing machine runner',
  blurb: 'Run a Turing machine from the slides on your own input, one step at a time: the tape, the head, the state, the configuration and the rule that fires.',
  slotTitle: 'Run the {name} on {input}',

  machineLabel: 'Machine',
  machines: {
    'tm1-anbn': { short: 'aⁿbⁿ (TM1)', name: 'aⁿbⁿ machine', language: 'L = {aⁿbⁿ | n ≥ 1}', slides: 'TM1-17 and TM1-18' },
    'tm2-eq01': { short: 'equal 0s and 1s (TM2)', name: 'equal 0s and 1s machine', language: 'L = {w ∈ {0, 1}* | w has as many 0s as 1s}', slides: 'TM2-11' },
    'tm3-pal': { short: 'palindrome, 2 tapes (TM3)', name: 'two tape palindrome machine', language: 'L = {w ∈ {0, 1}* | w is a palindrome}', slides: 'TM3-14' },
  },
  machineLineImplicit: '{language}. Machine of {slides}; start state {start}, accept state {accept}. The slide draws no reject state: where a transition is missing, the machine takes one more step into {reject} and rejects.',
  machineLineReject: '{language}. Machine of {slides}; start state {start}, accept state {accept}, reject state {reject}.',

  inputLabel: 'Input w (e for the empty string)',
  inputHint: 'Symbols: {alphabet}.',
  inputBad: 'Not in this machine\'s input alphabet: {bad}.',
  inputReset: 'Reset',

  tapeModelLabel: 'Tape',
  tapeLeftEnd: 'Left end (TM1-5)',
  tapeTwoWay: 'Blanks on both sides (TM2-3)',
  tapeLeftEndNote: 'The tape has a left end: a move L from the leftmost cell leaves the head where it is.',
  tapeTwoWayNote: 'Blanks lie on both sides of the input, so a head can step left of the first input symbol onto a blank.',
  tapeOtherNote: 'This machine was drawn for the other tape. Switch back to see it as on the slide.',

  step: 'Step',
  back: 'Back',
  run: 'Run',
  pause: 'Pause',
  reset: 'Reset',
  controls: 'Step controls',
  atStep: 'Step {n} of {total}',
  atStepRunning: 'Step {n}; the run stops after {cap} steps',

  tapeCaption: 'Tape {k}',
  tapeAria: 'Tape {k}: {cells}. The head is on cell {pos}, reading {sym}.',

  stateLabel: 'State',
  configLabel: 'Configuration uqv',
  configNote: 'u is the tape left of the head, q the state, v the tape from the head on.',
  configMulti: 'Configuration, one uqv per tape',
  nextLabel: 'Transition about to fire',
  lastLabel: 'Transition that just fired',
  missingMove: 'No transition from state {state} on symbol {read}, so the machine enters {reject} and rejects.',

  stepsOne: '1 step',
  stepsMany: '{n} steps',
  outcomeAccept: 'Accepted: the machine entered the accept state {state} after {steps}.',
  outcomeRejectState: 'Rejected: the machine entered the reject state {state} after {steps}.',
  outcomeRejectNone: 'Rejected after {steps}: there was no transition from state {state} on symbol {read}, so the machine entered {reject}.',
  blankRead: '{sym} (the blank)',
  outcomeRunning: 'Still running after {steps}: the run is stopped here. A machine that never halts loops on this input, so it neither accepts nor rejects it.',
  outcomeLater: 'Run or step on to see whether the machine accepts.',

  rulesTitle: 'Transitions of the machine',
  colFrom: 'State',
  colRead: 'Reads',
  colTo: 'Next state',
  colWrite: 'Writes',
  colMove: 'Moves',
  rulesNote: 'A pair (state, symbol) missing from the list has no transition: the machine takes one more step, into {reject} (writing the same symbol and moving right), and rejects.',
  rulesNoteMulti: 'S means the head stays put (the slide writes -). A combination missing from the list has no transition: the machine takes one more step, into {reject}, and rejects.',

  historyTitle: 'Configurations so far',
  historyMore: 'The first {n} are not shown.',
};
