# Equivalence of CFG and PDA: CFG to PDA {slides:L18-1} {#l18-equivalence-of-cfg-and-pda-cfg-to-pda}

A grammar describes a language by generating its strings; a [pushdown automaton](#l17-pda-formal-definition) (PDA) describes one by accepting them. This chapter shows that the first kind of description can always be turned into the second. For every context-free grammar (CFG) there is a PDA that accepts exactly the strings the grammar generates. The PDA does it by playing out a leftmost derivation on its stack. The next lecture goes the other way, from a PDA to a grammar.

## The Lemma {slides:L18-2} {#l18-lemma}

Suppose someone gives you a grammar and a string, and asks whether the grammar can generate the string. A machine that answers must somehow rebuild a derivation of that string while reading it.

[Slide L18-2](#slide:L18-2) states the goal. The slide writes:

**Lemma: If a language is context-free then some pushdown automaton recognizes it.**

Its proof idea has three parts. Let $A$ be a context-free language. By definition $A$ has a context-free grammar $G$ that generates it. The proof converts $G$ into a PDA $P$ that accepts a string $w$ exactly when $G$ generates $w$, and **P will work by determining a derivation of w**. In this chapter $A$ names a language only on this slide; from here on $A$ is a variable of a grammar.

## Three Questions to Answer {slides:L18-3} {#l18-challenges}

To rebuild a derivation, a PDA has to decide what to do at each step, how to start and how to stop. [Slide L18-3](#slide:L18-3) asks these three questions and answers each one.

- **Which rule to use at each step?** A variable may have several rules. The slide's answer: at each step of the derivation, one of the rules for that variable is selected **non-deterministically**. A PDA may have several moves for one situation, so it can try every rule at once, on different branches. A branch that chose wrongly simply fails.
- **How does the PDA start?** It begins by writing the start variable on the stack, and then keeps working on that string.
- **How does the PDA stop?** If, while consuming $w$, the PDA arrives at a string of terminals that equals $w$, it accepts; otherwise it rejects.

{slides:L18-4}

[Slide L18-4](#slide:L18-4) raises a harder question. The start variable is on the stack at first, but a derivation passes through longer **intermediate strings**, such as $0A1B0$. Where does the PDA keep them? The slide writes:

**Using the stack doesn't quite work because the PDA needs to find the variables in the intermediate string and make substitutions.**

The reason is that only the top of a stack is accessible. A variable in the middle of the string, under other symbols, cannot be reached without popping what lies above it.

## The Idea: A Leftmost Derivation on the Stack {slides:L18-5} {#l18-idea}

The way out is to choose a derivation in which the variable to rewrite is always easy to reach. Then the stack needs to keep only the part of the string that still needs work.

:::keyidea Keep only what is left to do
Rebuild a leftmost derivation. Any terminals before the first variable have already been checked against the input, so drop them. Keep on the stack only the rest of the string, starting at the first variable. Then, once the terminals above it have been matched, the variable to rewrite next is on top.
:::

[Slide L18-5](#slide:L18-5) gives the solution in two lines. **Try to reconstruct the leftmost derivation of w**: in a [leftmost derivation](#l14-leftmost-rightmost) each step rewrites the leftmost variable. And **keep only part of the intermediate string on the stack starting with the first variable in the intermediate string.** Any terminal symbol before the first variable can be matched with the symbols of the input and then forgotten.

### An Intermediate String {slides:L18-6} {#l18-intermediate}

[Slide L18-6](#slide:L18-6) shows the idea on one moment of a run. It assumes $S \Rightarrow^* 01A1A0$: some derivation has reached the intermediate string $01A1A0$. The input is $011011$.

The picture splits the intermediate string in two. Its first two symbols, $01$, are terminals before the first variable. They have been **matched** with the first two input symbols, $0$ and $1$, which the slide marks in red. The rest, $A1A0$, is what the stack holds, with $A$ on top. So the stack is drawn as $0, A, 1, A$ from bottom to top. The finite control sits between the stack and the input, pointing at the top of each.

{{fig:l18-intermediate}} redraws the picture.

:::diagram l18-intermediate
The intermediate string $01A1A0$ of L18-6 split into the matched prefix $01$, already compared with the input $011011$, and the part $A1A0$ kept on the stack with $A$ on top.
:::

:::explain
The string at the top is the intermediate string. The red prefix $01$ has been matched with the first two input cells, also red. The blue part $A1A0$ is on the stack, drawn with its first symbol, $A$, on top. Find the input symbol that the PDA will read next. Then name the stack symbol it is compared with, once $A$ has been rewritten into a string that starts with a terminal.
:::

So the whole intermediate string can always be read back: it is the input read so far followed by the stack, read from the top. Here that is $01$ followed by $A1A0$.

### A Grammar to Practise On {slides:L18-7} {#l18-example-grammar}

[Slide L18-7](#slide:L18-7), headed "Example of Left Most Derivation", gives a grammar to work with:

$$
S \to QS \mid P \qquad P \to aP \mid \varepsilon \qquad Q \to QQb \mid c
$$

The slides write $\varepsilon$ as ∈. The slide gives no derivation; here is a leftmost derivation of $cca$, with the rule used at each step:

1. $S \Rightarrow QS$, by $S \to QS$.
2. $\Rightarrow cS$: the leftmost variable is $Q$, rewritten by $Q \to c$.
3. $\Rightarrow cQS$: now the leftmost variable is $S$, rewritten by $S \to QS$.
4. $\Rightarrow ccS$: $Q \to c$.
5. $\Rightarrow ccP$: $S \to P$.
6. $\Rightarrow ccaP$: $P \to aP$.
7. $\Rightarrow cca$: $P \to \varepsilon$.

At every step the variable rewritten is the leftmost one. In step 3, for example, the string is $cS$ and the only variable is $S$; in step 2 the string is $QS$ and $Q$, not $S$, is rewritten.

### Splitting a Sentential Form {slides:L18-8} {#l18-split}

[Slide L18-8](#slide:L18-8), headed "Partitioning of Sentential Form of CFG", shows the split of L18-6 on a longer [sentential form](#l14-leftmost-rightmost), $00122201PQ0QQ12$. Its terminal prefix $00122201$ is labelled **Terminals**: those symbols have been matched with the input. The rest, $PQ0QQ12$, starting at the first variable $P$, is labelled **Stack Symbols**: it is what the PDA keeps on its stack, with $P$ on top. The stack part may still contain terminals, such as the $0$ after $Q$; they wait there until they reach the top.

{{fig:l18-split-form}} draws the split.

:::diagram l18-split-form
The sentential form $00122201PQ0QQ12$ of L18-8 split at the first variable: the terminal prefix (matched input) and the stack symbols, with $P$ on top.
:::

:::explain
The left bracket covers the terminals before the first variable; the right bracket covers the stack part, which starts at $P$. Below, the stack part is drawn as a column with its first symbol on top. Find the terminal that sits inside the stack part, and say when the PDA will match it.
:::

## Two Kinds of Moves {slides:L18-9} {#l18-two-moves}

The stack holds the unfinished part of a leftmost sentential form. So the PDA needs only two kinds of moves: one for a variable on top, one for a terminal on top.

### Expanding the Top Variable {slides:L18-9} {#l18-expand}

When the top of the stack is a variable, it is the leftmost variable of the current sentential form. So a leftmost derivation rewrites it next.

[Slide L18-9](#slide:L18-9), headed "Condition 1: Expansion of Leftmost Derivation", shows it on a fragment. A leftmost derivation has reached $\dots 0000Q0QR\dots$, and the grammar has the rule $Q \to RRS01R$. The next step rewrites the first $Q$: $\dots 0000RRS01R0QR\dots$. On the stack this is three actions:

1. **Match the stack top to a rule.** The top is $Q$, so pick a rule for $Q$, here $Q \to RRS01R$.
2. **Pop the stack.** Remove $Q$.
3. **Push the right side of the rule.** Push $RRS01R$, with its first symbol, $R$, on top.

The stack $Q0QR$ becomes $RRS01R0QR$, which is exactly the part of the new sentential form after the matched prefix $0000$.

{slides:L18-10}

[Slide L18-10](#slide:L18-10) turns this into a transition. For a rule $P \to QRS$ it adds the edge labelled $\varepsilon, P \mid QRS$: read nothing from the input, pop $P$, push $QRS$. In set form this is $(q, QRS) \in \delta(q, \varepsilon, P)$. The PDA adds one such move for every rule of the grammar. On this slide $P$, $Q$, $R$, $S$ are just variables of some grammar.

### Matching a Terminal {slides:L18-11} {#l18-match}

When the top of the stack is a terminal, the sentential form predicts that this terminal comes next in the input. The PDA must check that it does.

[Slide L18-11](#slide:L18-11) is headed "Condition 2: Matching of Terminal Symbols". It shows the input tape with the head on $a$, and the stack with $a$ on top, above $A$ and the bottom marker $z_0$. The PDA does two things:

- It matches the terminal on the input tape with the terminal on top of the stack, popping it.
- It moves the input pointer to the next symbol.

{slides:L18-12}

[Slide L18-12](#slide:L18-12) gives the transition: a loop labelled **x, x | ε** for all $x$ in the input alphabet. In set form, $(q, \varepsilon) \in \delta(q, x, x)$: read $x$, pop $x$, push nothing. If the input symbol differs from the terminal on top, no match move exists, and that branch of the computation stops.

:::pitfall Mistakes with the two moves
- **Reading input during an expansion.** It is tempting to read the next symbol while replacing a variable. An expansion reads nothing: its label starts with ε, so the input head does not move.
- **Pushing the right side backwards.** For $Q \to RRS01R$ the first symbol of the right side, $R$, must end on top, because it is the next part of the leftmost sentential form. With it at the bottom, the PDA would try to match the end of the string first.
:::

## The Construction {slides:L18-13} {#l18-cfg-to-pda}

The two moves are the whole machine. What remains is to fix its states, its start and its acceptance, and to see why it accepts exactly the right strings.

[Slide L18-13](#slide:L18-13) writes: **Given a CFG G, we construct a PDA that simulates the leftmost derivations of G.** Every **left-sentential form** (a sentential form of a leftmost derivation) that is not yet a terminal string can be written $xA\alpha$. Here $A$ is the leftmost variable, $x$ is the terminals to its left, and $\alpha$ is the string of terminals and variables to its right. For example, in $00122201PQ0QQ12$ of L18-8, $x = 00122201$, $A = P$ and $\alpha = Q0QQ12$. The PDA will have read $x$ and hold $A\alpha$ on its stack.

### The States and Symbols {slides:L18-14} {#l18-states}

A PDA built from a grammar needs only two states, because the grammar itself, kept on the stack, does all the remembering. [Slide L18-14](#slide:L18-14) writes:

**The idea behind the construction of a PDA from a grammar is to have the PDA simulate the sequence of left-sentential forms that the grammar uses to generate a given terminal string w.**

The PDA has:

- **2 states**, $p$ and $q$: $p$ is used only to start, and all the work happens in $q$;
- input symbols: the terminals of $G$;
- stack symbols: all symbols of $G$, terminals and variables;
- start symbol: the start symbol of $G$, which the first move pushes.

### Guessing the Derivation {slides:L18-15} {#l18-guess}

[Slide L18-15](#slide:L18-15) writes: **Given input w, PDA will step through a leftmost derivation of w from the start symbol S.** The PDA cannot know that derivation, or even where $w$ ends, so it **uses non-determinism to "guess" the production to use at each step**. Every rule of the top variable is a separate branch. If some sequence of guesses is a leftmost derivation of $w$, the branch that makes those guesses accepts.

{slides:L18-16}

[Slide L18-16](#slide:L18-16) states what the PDA keeps true at every step:

**If the stack of P is α, and P has so far consumed x from its input, then P represents left-sentential form xα.**

Here $P$ is the PDA. Now suppose the stack is empty after the whole input is read. Then the consumed input $x$ is a left-sentential form with no variables left: a string of $L(G)$. So the PDA accepts by [empty stack](#l17-acceptance).

### The Transitions {slides:L18-17} {#l18-transitions}

[Slide L18-17](#slide:L18-17) writes the three kinds of transitions:

| Kind | Transition | In words | Edge label |
| :- | :- | :- | :- |
| start | $\delta(p, \varepsilon, \varepsilon) = \{(q, S)\}$ | push the start variable, go to $q$ | ε, ε \| $S$ |
| expand | $\delta(q, \varepsilon, A) = \{(q, \beta) \mid A \to \beta \text{ is a rule of } G\}$ | pop a variable, push one of its right sides | ε, $A$ \| $\beta$ |
| match | $\delta(q, a, a) = \{(q, \varepsilon)\}$ for each terminal $a$ | read $a$, pop $a$ | $a$, $a$ \| ε |

The slide writes the start move with "=" in place of the set braces. In the expand line it calls the set of rules "P", the letter the 4-tuple uses for the rules. Here $P$ is also the name of the PDA, so these notes say "a rule of $G$". The slide ends: **At empty stack, the input consumed is a string in L(G).**

The machine has $1$ start move, one expand move per rule, and one match move per terminal. It needs no bottom marker: acceptance is by empty stack, and the stack becomes empty exactly when the derivation is finished.

:::steps Building the PDA of a grammar {#l18-build-steps}
1. **States.** Create $p$, the start state, and $q$.
2. **Start move.** Add $\delta(p, \varepsilon, \varepsilon) \ni (q, S)$, where $S$ is the start variable.
3. **Expand moves.** For each rule $A \to \beta$, add $(q, \beta) \in \delta(q, \varepsilon, A)$, with the first symbol of $\beta$ on top. A rule $A \to \varepsilon$ gives a move that only pops $A$.
4. **Match moves.** For each terminal $a$, add $(q, \varepsilon) \in \delta(q, a, a)$.
5. **Acceptance.** Accept by empty stack after the whole input is read.
:::

:::steps Running the PDA of a grammar on an input {#l18-run-steps}
1. **Start.** From $(p, w, \varepsilon)$, the start move gives $(q, w, S)$.
2. **Look at the top of the stack.**
   - *A variable $A$:* branch once for each rule $A \to \beta$, replacing $A$ by $\beta$. Read no input.
   - *A terminal $a$, and the next input symbol is $a$:* match it: pop $a$ and move the input on.
   - *A terminal $a$, and the next input symbol is not $a$ (or there is none):* this branch is stuck and fails.
   - *The stack is empty:* go to step 3.
3. **Decide.** If the stack is empty and the input is fully read, accept. If the stack empties with input left, this branch fails. The PDA accepts $w$ when some branch accepts.
:::

## Example: The PDA for $wcw^R$ {slides:L18-18} {#l18-example}

The slides build the machine for a small grammar and run it on one string.

[Slide L18-18](#slide:L18-18) takes the grammar $G = (V, T, P, S)$ with $V = \{S\}$, $T = \{a, b, c\}$ and $P = \{S \to aSa, S \to bSb, S \to c\}$. The slide writes the terminals as $T$; part 9 writes the same set $\Sigma$. The grammar generates $\{wcw^R \mid w \in \{a, b\}^*\}$: a string over $a$ and $b$, then $c$, then the same string backwards ($w^R$ is $w$ reversed). For example, $S \Rightarrow aSa \Rightarrow abSba \Rightarrow abcba$, with $w = ab$.

The PDA, accepting by empty stack, has the moves the slide labels a, b and c:

- **(a)** $\delta(p, \varepsilon, \varepsilon) = \{(q, S)\}$, the start move;
- **(b)** $\delta(q, \varepsilon, S) = \{(q, aSa), (q, bSb), (q, c)\}$, one expand move for each of the 3 rules;
- **(c)** $\delta(q, a, a) = \{(q, \varepsilon)\}$, $\delta(q, b, b) = \{(q, \varepsilon)\}$, $\delta(q, c, c) = \{(q, \varepsilon)\}$, one match move for each of the 3 terminals.

That is $1 + 3 + 3 = 7$ moves. {{fig:l18-wcwr-pda}} draws the machine.

:::diagram l18-wcwr-pda
The two state PDA of L18-18 for $S \to aSa \mid bSb \mid c$: the start edge from $p$ to $q$, three expand loops on $q$ and three match loops on $q$.
:::

:::explain
State $p$ is entered by the arrow on the left; its only edge pushes $S$ and goes to $q$. All other edges are loops on $q$. The blue loops expand $S$ by one of its three rules and read nothing; the green loops match one terminal each. Find the loop used when $c$ is on top of the stack, and the loop that put it there.
:::

### Running abcba, and a Rejected String {slides:L18-19} {pin:l18-wcwr-pda} {#l18-run}

[Slide L18-19](#slide:L18-19), headed "Acceptance of String by Empty Stack", runs the PDA of {{fig:l18-wcwr-pda}} on $abcba$; each move below uses one of its edges. The slide writes each line as "δ(q, w, γ)", but each is a **configuration** $(q, w, \gamma)$: a state, the input still unread and the stack, top first. It is not a value of $\delta$. These notes write the configurations as part 13 does, with $\vdash$ for one move.

**Given.** The moves (a), (b), (c) of L18-18 and the input $w = abcba$.

**Find.** An accepting computation, and how many moves it takes.

**Method.** The run steps card: start, then expand when a variable is on top and match when a terminal is on top. At each expansion, follow the branch whose rule fits the next input symbol.

The first row: the start move (a) pushes $S$ and goes to $q$, reading nothing. The second row: $S$ is on top and the next input symbol is $a$, so the branch that uses $S \to aSa$ is followed; the stack becomes $aSa$.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 0 | $(p, abcba, \varepsilon)$ | start |
| 1 | $(q, abcba, S)$ | (a): push $S$ |
| 2 | $(q, abcba, aSa)$ | (b): expand $S \to aSa$ |
| 3 | $(q, bcba, Sa)$ | (c): match $a$ |
| 4 | $(q, bcba, bSba)$ | (b): expand $S \to bSb$ |
| 5 | $(q, cba, Sba)$ | (c): match $b$ |
| 6 | $(q, cba, cba)$ | (b): expand $S \to c$ |
| 7 | $(q, ba, ba)$ | (c): match $c$ |
| 8 | $(q, a, a)$ | (c): match $b$ |
| 9 | $(q, \varepsilon, \varepsilon)$ | (c): match $a$; stack empty, input read: accept |

So $(p, abcba, \varepsilon) \vdash^* (q, \varepsilon, \varepsilon)$ in **9 moves**, and the PDA **accepts** $abcba$, as on the slide.

**Check.** The expand rows use $S \to aSa$, $S \to bSb$, $S \to c$ in that order, which is the leftmost derivation $S \Rightarrow aSa \Rightarrow abSba \Rightarrow abcba$. Count the moves another way. There is 1 start move, 3 expansions, one per derivation step, and 5 matches, one per input symbol: $1 + 3 + 5 = 9$. At every row, the input read so far followed by the stack is a left-sentential form: at move 4, $a$ read and $bSba$ on the stack give $abSba$.

{{fig:l18-abcba-stack}} shows the stack after each move.

:::diagram l18-abcba-stack
The stack of the L18-18 PDA after each of the 9 moves on $abcba$, top drawn up, with the unread input under each column.
:::

:::explain
Read the columns from left to right, one per configuration. Each column is the stack with its top at the top; blue cells are variables and grey cells terminals. Under each column is the input still unread. Find the column where the stack is tallest, and the move that shrinks it from four symbols to three.
:::

Now a string the grammar does not generate: $abca$. A rejection means that **every** branch fails.

1. $(p, abca, \varepsilon) \vdash (q, abca, S)$.
2. With $S$ on top there are three branches. $S \to bSb$ puts $b$ on top, but the input starts with $a$: no match, the branch fails. $S \to c$ puts $c$ on top: it fails the same way. Only $S \to aSa$ survives: $(q, abca, aSa) \vdash (q, bca, Sa)$.
3. Again three branches. $aSa$ and $c$ put $a$ and $c$ on top against input $b$: both fail. $S \to bSb$ survives: $(q, bca, bSba) \vdash (q, ca, Sba)$.
4. Against input $c$, only $S \to c$ survives: $(q, ca, cba) \vdash (q, a, ba)$.
5. Now $b$ is on top and the input is $a$. No match move exists, and there is no variable to expand. This branch is stuck with the stack $ba$ not empty.

Every branch has failed, so the PDA **rejects** $abca$. That is right: a string of the language has as many symbols after $c$ as before it, and $abca$ has 2 before and 1 after.

:::widget pda-run preset=l18-wcwr input=abcba
Step through the run and, before each move, say whether it will expand or match. Then type abca and find the move where every branch is stuck.
:::

## Questions on CFG to PDA {slides:L18-18} {#l18-questions}

These questions build and run the PDA of a grammar on new grammars and new strings.

:::question The PDA of the L18-7 grammar {#l18-q-build}
Build the PDA of the grammar of L18-7, $S \to QS \mid P$, $P \to aP \mid \varepsilon$, $Q \to QQb \mid c$, and list all its transitions. How many are there?
:::

:::solution
**Given.** Variables $S$, $P$, $Q$; terminals $a$, $b$, $c$; rules $S \to QS$, $S \to P$, $P \to aP$, $P \to \varepsilon$, $Q \to QQb$, $Q \to c$.

**Find.** The transitions and their number.

**Method.** The build steps card: one start move, one expand move per rule, one match move per terminal.

1. **Start move.** $\delta(p, \varepsilon, \varepsilon) = \{(q, S)\}$.
2. **Expand moves.**
   - $\delta(q, \varepsilon, S) = \{(q, QS), (q, P)\}$: 2 moves.
   - $\delta(q, \varepsilon, P) = \{(q, aP), (q, \varepsilon)\}$: 2 moves; the second only pops $P$.
   - $\delta(q, \varepsilon, Q) = \{(q, QQb), (q, c)\}$: 2 moves.
3. **Match moves.** $\delta(q, a, a) = \delta(q, b, b) = \delta(q, c, c) = \{(q, \varepsilon)\}$: 3 moves.

**Check.** Count by the formula: 1 start move, 6 rules and 3 terminals: $1 + 6 + 3 = 10$. Count the list: $1 + 2 + 2 + 2 + 3 = 10$.

**Answer.** **10 transitions**: the start move, six expand moves and three match moves listed above.
:::

:::question Tracing the L18-7 PDA on ccb {#l18-q-trace}
Using the PDA of {{q:l18-q-build}}, write an accepting computation on $ccb$, and the leftmost derivation it follows.
:::

:::solution
**Given.** The transitions of the L18-7 PDA. Input $ccb$.

**Find.** An accepting computation and its leftmost derivation.

**Method.** Run steps card; at each expansion follow the branch that fits the input. The string $ccb$ needs $Q \to QQb$, which makes $c$, $c$, $b$.

The first row: the start move pushes $S$. The second row: $S$ on top; the branch $S \to QS$ is followed, because the input starts with $c$, which only $Q$ can make.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 0 | $(p, ccb, \varepsilon)$ | start |
| 1 | $(q, ccb, S)$ | push $S$ |
| 2 | $(q, ccb, QS)$ | expand $S \to QS$ |
| 3 | $(q, ccb, QQbS)$ | expand $Q \to QQb$ |
| 4 | $(q, ccb, cQbS)$ | expand $Q \to c$ |
| 5 | $(q, cb, QbS)$ | match $c$ |
| 6 | $(q, cb, cbS)$ | expand $Q \to c$ |
| 7 | $(q, b, bS)$ | match $c$ |
| 8 | $(q, \varepsilon, S)$ | match $b$ |
| 9 | $(q, \varepsilon, P)$ | expand $S \to P$ |
| 10 | $(q, \varepsilon, \varepsilon)$ | expand $P \to \varepsilon$: stack empty, input read |

The PDA **accepts** $ccb$ in 10 moves. The expand rows give the leftmost derivation $S \Rightarrow QS \Rightarrow QQbS \Rightarrow cQbS \Rightarrow ccbS \Rightarrow ccbP \Rightarrow ccb$.

**Check.** There is 1 start move, one expansion for each of the 6 derivation steps, and one match for each of the 3 input symbols: $1 + 6 + 3 = 10$. At move 5, the input read, $c$, followed by the stack $QbS$ is $cQbS$, the third form of the derivation.

**Answer.** The computation above, 10 moves, following $S \Rightarrow QS \Rightarrow QQbS \Rightarrow cQbS \Rightarrow ccbS \Rightarrow ccbP \Rightarrow ccb$.
:::

:::question Running out of input {#l18-q-reject}
Show that the PDA of L18-18 rejects $ac$. In what way does its last branch fail, and how is that different from the rejection of $abca$?
:::

:::solution
**Given.** The PDA of L18-18: start move, expansions $S \to aSa \mid bSb \mid c$, matches for $a$, $b$, $c$. Input $ac$.

**Find.** Every branch's fate, and how the last one fails.

**Method.** Follow each branch until it is stuck or accepts.

1. **Start.** $(p, ac, \varepsilon) \vdash (q, ac, S)$.
2. **First expansion.** $S \to bSb$ and $S \to c$ put $b$ and $c$ on top against input $a$: both fail. $S \to aSa$: $(q, ac, aSa) \vdash (q, c, Sa)$ after matching $a$.
3. **Second expansion.** Against input $c$, $S \to aSa$ and $S \to bSb$ fail. $S \to c$: $(q, c, ca) \vdash (q, \varepsilon, a)$ after matching $c$.
4. **The last branch.** The input is fully read, but the stack holds $a$. No move reads nothing with $a$ on top, so the branch stops with a non-empty stack.

**Check.** Every branch has failed, so the PDA rejects. In the grammar, $ac$ would need $w = a$ before $c$ and $w^R = a$ after it, so the closing $a$ is missing: that is the $a$ left on the stack.

**Answer.** The PDA **rejects** $ac$. Its last branch reads all the input and is left with $a$ on the stack, so the stack is never empty. For $abca$ the last branch failed earlier, on a mismatch: $b$ on top against input $a$.
:::

:::question Counting the moves of an accepting run {#l18-q-count}
Without tracing, predict how many moves the L18-18 PDA needs to accept $aabcbaa$. Then confirm the count from the leftmost derivation.
:::

:::solution
**Given.** The L18-18 PDA. Input $aabcbaa$, of length 7.

**Find.** The number of moves of the accepting run.

**Method.** An accepting run makes 1 start move, one expand move per derivation step and one match move per input symbol.

1. **The derivation.** $w = aab$ and $w^R = baa$: $S \Rightarrow aSa \Rightarrow aaSaa \Rightarrow aabSbaa \Rightarrow aabcbaa$, which is 4 steps.
2. **Match moves.** One per input symbol: 7.
3. **Total.** $1 + 4 + 7 = 12$.

**Check.** A full trace of the run, done by program, ends at $(q, \varepsilon, \varepsilon)$ after 12 moves. The run on $abcba$ fits the same formula: $1 + 3 + 5 = 9$.

**Answer.** **12 moves**.
:::

:::question The PDA of the bracket grammar {#l18-q-brackets}
For the bracket grammar $S \to [S] \mid SS \mid \varepsilon$ of part 9:

- **(a)** Build its PDA and count the transitions.
- **(b)** Write an accepting computation on $[\,]$ (the two symbols $[$ and $]$).
:::

:::solution
**Given.** Variable $S$; terminals $[$ and $]$; rules $S \to [S]$, $S \to SS$, $S \to \varepsilon$.

**Find.** (a) The transitions and their number. (b) An accepting computation on $[\,]$.

**Method.** The build steps card, then the run steps card.

**(a)**

1. Start: $\delta(p, \varepsilon, \varepsilon) = \{(q, S)\}$.
2. Expand: $\delta(q, \varepsilon, S) = \{(q, [S]), (q, SS), (q, \varepsilon)\}$.
3. Match: $\delta(q, [, [) = \{(q, \varepsilon)\}$ and $\delta(q, ], ]) = \{(q, \varepsilon)\}$.

That is $1 + 3 + 2 = 6$ transitions.

**(b)** The first row pushes $S$. The second row expands $S \to [S]$, because the input starts with $[$.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 0 | $(p, [\,], \varepsilon)$ | start |
| 1 | $(q, [\,], S)$ | push $S$ |
| 2 | $(q, [\,], [S])$ | expand $S \to [S]$ |
| 3 | $(q, ], S])$ | match $[$ |
| 4 | $(q, ], ])$ | expand $S \to \varepsilon$: pop $S$ only |
| 5 | $(q, \varepsilon, \varepsilon)$ | match $]$ |

**Check.** (a) The list has 6 moves, as $1 + 3 + 2$ predicts. (b) Moves: $1 + 2 + 2 = 5$, for 1 start, 2 derivation steps ($S \Rightarrow [S] \Rightarrow [\,]$) and 2 symbols.

**Answer.** (a) **6 transitions**. (b) The run above accepts $[\,]$ in 5 moves, using the ε rule to pop $S$ at move 4.
:::

:::question Why leftmost? {#l18-q-why-leftmost}
A classmate wants the PDA to follow a rightmost derivation instead. Using the sentential form $aSbSa$ of the grammar $S \to aSbSa \mid c$, explain why the construction needs leftmost derivations.
:::

:::solution
**Answer.** The PDA can only rewrite the symbol on top of its stack and can only check input from left to right. A leftmost derivation rewrites the variable nearest the input already read, which is on top once the terminals above it are matched. A rightmost derivation would rewrite a variable deep in the stack.

**Why.**

1. Suppose the derivation has reached $aSbSa$ and the PDA has matched the first $a$. Its stack holds $SbSa$, with the first $S$ on top.
2. A leftmost derivation rewrites the first $S$, which is on top: one expand move.
3. A rightmost derivation rewrites the second $S$, under $S$ and $b$. To reach it the PDA would have to pop the first $S$ and $b$, and it would lose them, because a stack keeps nothing that has been popped.
4. The input is also read left to right. The terminals to the left of the first variable are exactly the ones the leftmost derivation has fixed, so they can be matched at once. A rightmost derivation fixes terminals at the right end first, which the PDA has not read yet.

**Common wrong answer.** "Any derivation works, because all derivations of a string give the same string." The final string is the same. But the PDA has to rebuild the derivation step by step, and only the leftmost order keeps the next step on top of the stack.
:::

## Practice sheet problems {slides:none} {#l18-practice-sheets}

These problems apply the chapter’s methods to the tutorial sheets and practice banks.

:::question Build a PDA from the given CFG {#l18-q-cp-15}
From Practice Questions on CFG/PDA, Question 15. $R \to XRX \mid S$, $S \to aTb \mid bTa$, $T \to XTX \mid X \mid \varepsilon$, $X \to a \mid b$. The start variable is $R$. Convert the CFG to an equivalent PDA.
:::

:::solution
**Given.** $R \to XRX \mid S$, $S \to aTb \mid bTa$, $T \to XTX \mid X \mid \varepsilon$, $X \to a \mid b$. The start variable is $R$.

**Find.** Convert the CFG to an equivalent PDA.

**Method.** Keep the pending part of a leftmost derivation on the stack. Expand variables without reading input, then match terminals.

In a configuration $(q,w,\gamma)$, the consumed prefix followed by $\gamma$ is a sentential form. An empty move using a production changes its leftmost variable, and matching the top terminal only transfers that symbol from the stack to the consumed prefix. Starting with $R$ establishes the invariant. Conversely, use any leftmost derivation and match the terminals as soon as they reach the top. Its final yield empties the stack precisely after the full input.

Start in $q$ with $R$ on the stack. Accept on empty stack after consuming the input. The stack top is on the left. A row reads the indicated input and replaces the indicated top. An empty read consumes no input. Unlisted moves are unavailable.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q$ | $\varepsilon$ | $R$ | $q$ | $XRX$ |
| $q$ | $\varepsilon$ | $R$ | $q$ | $S$ |
| $q$ | $\varepsilon$ | $S$ | $q$ | $aTb$ |
| $q$ | $\varepsilon$ | $S$ | $q$ | $bTa$ |
| $q$ | $\varepsilon$ | $T$ | $q$ | $XTX$ |
| $q$ | $\varepsilon$ | $T$ | $q$ | $X$ |
| $q$ | $\varepsilon$ | $T$ | $q$ | $\varepsilon$ |
| $q$ | $\varepsilon$ | $X$ | $q$ | $a$ |
| $q$ | $\varepsilon$ | $X$ | $q$ | $b$ |
| $q$ | $a$ | $a$ | $q$ | $\varepsilon$ |
| $q$ | $b$ | $b$ | $q$ | $\varepsilon$ |

Start in $q$ with $ab$ unread and $R$ on the stack. After the first move $\varepsilon, R / S$, the state is $q$, $ab$ remains, and the stack is $S$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $ab$ | $R$ | Start | Initial configuration |
| $q$ | $ab$ | $S$ | $\varepsilon, R / S$ | Empty move, with stack change |
| $q$ | $ab$ | $aTb$ | $\varepsilon, S / aTb$ | Empty move, with stack change |
| $q$ | $b$ | $Tb$ | $a, a / \varepsilon$ | Read next symbol, with stack change |
| $q$ | $b$ | $b$ | $\varepsilon, T / \varepsilon$ | Empty move, with stack change |
| $q$ | $\varepsilon$ | $\varepsilon$ | $b, b / \varepsilon$ | Read next symbol, with stack change |

The run accepts.

Start in $q$ with $aa$ unread and $R$ on the stack. After the first move $\varepsilon, R / XRX$, the state is $q$, $aa$ remains, and the stack is $XRX$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $aa$ | $R$ | Start | Initial configuration |
| $q$ | $aa$ | $XRX$ | $\varepsilon, R / XRX$ | Empty move, with stack change |
| $q$ | $aa$ | $aRX$ | $\varepsilon, X / a$ | Empty move, with stack change |
| $q$ | $a$ | $RX$ | $a, a / \varepsilon$ | Read next symbol, with stack change |
| $q$ | $a$ | $XRXX$ | $\varepsilon, R / XRX$ | Empty move, with stack change |
| $q$ | $a$ | $aRXX$ | $\varepsilon, X / a$ | Empty move, with stack change |
| $q$ | $\varepsilon$ | $RXX$ | $a, a / \varepsilon$ | Read next symbol, with stack change |
| $q$ | $\varepsilon$ | $XRXXX$ | $\varepsilon, R / XRX$ | Empty move, with stack change |
| $q$ | $\varepsilon$ | $aRXXX$ | $\varepsilon, X / a$ | Empty move, with stack change |

This branch stops without satisfying acceptance. No other branch accepts $aa$. An $R\to XRX$ wrap adds two letters outside an $S$ yield of at least two letters. A derivation of length two must therefore use $R\to S$ and $T\to\varepsilon$, giving opposite terminals.

**Check.** The independent leftmost derivation $R\Rightarrow S\Rightarrow aTb\Rightarrow ab$ confirms the accepting trace. The rule count argument for length two allows just $ab$ and $ba$.

**Answer.** Use the one-state PDA with initial stack $R$ and empty-stack acceptance.
:::

## Quick Revision: CFG to PDA {slides:none} {#l18-rev-cfg-pda}

:::recap The construction {#l18-rev-construction}
- The PDA rebuilds a ==leftmost derivation==, keeping on the stack the part of the sentential form from the ==first variable== on. [The idea](#l18-idea)
- If the PDA has read $x$ and holds $\alpha$, it represents the left-sentential form ==$x\alpha$==. [Guessing](#l18-guess)
- Start: ==$\delta(p, \varepsilon, \varepsilon) = \{(q, S)\}$==. Expand: $\delta(q, \varepsilon, A) \ni (q, \beta)$ for each rule ==$A \to \beta$==. Match: $\delta(q, a, a) = \{(q, \varepsilon)\}$. [Transitions](#l18-transitions)
- Acceptance is by ==empty stack== after the whole input. [Transitions](#l18-transitions)
- The number of transitions is $1 + {}$==the number of rules== ${} + {}$the number of terminals. [Example](#l18-example)
:::

:::recap The example of L18-18 {#l18-rev-example}
- The PDA for $S \to aSa \mid bSb \mid c$ has ==7== transitions. [Example](#l18-example)
- It accepts $abcba$ in ==9== moves: 1 start, ==3== expansions, 5 matches. [Run](#l18-run)
- It rejects $abca$: every branch is stuck, the last with ==$b$== on top against input $a$. [Run](#l18-run)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| intermediate string | intermediate strings | #l18-challenges | A string a derivation passes through on its way from the start variable to the final string. |
| left-sentential form | left-sentential forms | #l18-cfg-to-pda | A sentential form of a leftmost derivation, written $xA\alpha$ with $A$ the leftmost variable. |
| leftmost variable | | #l18-cfg-to-pda | The first variable from the left in a sentential form; a leftmost derivation rewrites it next. |
| expand move | expansion; expand | #l18-expand | A PDA move $\delta(q, \varepsilon, A) \ni (q, \beta)$ that pops a variable $A$ and pushes the right side of one of its rules. |
| match move | match; matched | #l18-match | A PDA move $\delta(q, a, a) = \{(q, \varepsilon)\}$ that reads a terminal and pops the same terminal from the stack. |
| matched prefix | | #l18-intermediate | The terminals before the first variable of a sentential form, already compared with the input. |
| stack symbols | | #l18-split | The part of a sentential form from its first variable on, which the PDA keeps on its stack. |
| start move | | #l18-transitions | The PDA move $\delta(p, \varepsilon, \varepsilon) = \{(q, S)\}$ that pushes the start variable. |
| guess | guesses | #l18-guess | The PDA's nondeterministic choice of which rule to use for the variable on top. |
| CFG to PDA construction | two state PDA | #l18-cfg-to-pda | The PDA with states $p$ and $q$, a start move, one expand move per rule and one match move per terminal, accepting by empty stack. |
| lemma | | #l18-lemma | If a language is context-free then some pushdown automaton recognizes it. |
| finite control | | #l18-intermediate | The part of a PDA that holds its state and decides its moves, drawn between the stack and the input. |
| non-deterministically | nondeterministic; non-determinism | #l18-challenges | Choosing among several possible moves by trying all of them on separate branches; the PDA accepts if some branch accepts. |
| wcw^R | | #l18-example | The language of a string over a and b, then c, then the same string reversed, generated by $S \to aSa \mid bSb \mid c$. |
| rejects | reject | #l18-run | The PDA of a grammar rejects a string when every branch of its computation fails. |
:::
