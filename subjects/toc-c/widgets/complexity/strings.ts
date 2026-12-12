// Draft wording; the Opus writers own and rewrite these strings.
// Every string a student sees in the complexity pack (titles, labels,
// buttons, messages, aria labels) lives here and nowhere else. Words in
// braces, such as {n}, are filled in by the widget: keep them when rewriting.
// Literals (x1, ¬x2) and the formula itself are data in logic.ts.

export const S = {
  title: '3SAT to Clique',
  blurb: 'Build the graph of the 3SAT to Clique reduction for a formula, then choose a truth assignment and see the clique of size k it gives, or the clause it leaves false.',
  slotTitle: '3SAT to Clique for your formula',

  formulaLabel: 'Formula (clauses split by ;, literals by , and ~ for not)',
  formulaHint: 'Example: x1,x2,x3;~x1,~x3,x4 is (x1 ∨ x2 ∨ x3) ∧ (¬x1 ∨ ¬x3 ∨ x4).',
  formulaReset: 'Back to the slide formula',
  errors: {
    empty: 'Type at least one clause, such as x1,~x2,x3.',
    literal: '"{text}" is not a literal: write x1, x2, ... or ~x1 for not x1.',
    clauses: 'Use at most {max} clauses.',
    lits: 'Clause {clause} has more than {max} literals.',
    vars: 'Use the variables x1 to x{max}.',
  },
  formulaShown: 'φ = {formula}',

  assignLabel: 'Truth assignment (select a variable to flip it)',
  assignButton: '{name} = {value}',
  assignAria: 'Flip {name}, now {value}',

  statVertices: 'Vertices (literal occurrences)',
  statEdges: 'Edges',
  statK: 'k = number of clauses',

  graphTitle: 'Graph of the reduction',
  graphDesc: 'One vertex per literal, grouped by clause. Two vertices are joined when they lie in different clauses and are not a literal and its negation.',
  clauseLabel: 'C{i}',
  vertexAria: '{lit} in clause {i}, {value}',
  valueTrue: 'true',
  valueFalse: 'false',
  legendTrue: 'true literal',
  legendPicked: 'picked for the clique',
  legendFalseClause: 'false clause',

  cliqueFound: 'Every clause has a true literal. Picking one true literal from each clause, {lits}, gives {k} vertices that are pairwise joined: a clique of size k = {k}.',
  cliqueWhy: 'No two of them are a literal and its negation, because both are true under the same assignment, and they come from different clauses, so every pair has an edge.',
  clauseFalse: 'Clause {i}, {clause}, has no true literal under this assignment, so φ is false here. This assignment picks no vertex in that clause, and a clique of size k = {k} needs one vertex from every clause (vertices of the same clause are never joined).',
  clausesFalse: 'Clauses left false: {list}.',
  satCount: 'Of the {total} assignments, {sat} satisfy φ.',
  satNone: 'No assignment satisfies φ, so the graph has no clique of size k = {k}.',
};
