# Regular Expressions and Their Equivalence with Finite Automata {slides:L7-1} {#l7-regular-expressions-and-their-equivalenc}

A regular expression describes a language in one line, and a finite automaton recognizes a language step by step. [Part 4](#l6-re-formal-definition) defined regular expressions. [Part 2](#l4-nfa-formal-definition) and [part 3](#l5-subset-construction) showed that nondeterministic finite automata (NFAs) and deterministic finite automata (DFAs) recognize the same languages. This chapter closes the circle: every regular expression can be turned into an NFA, and every DFA can be turned back into a regular expression, so all three describe exactly the regular languages.

## Regular Expressions Equal Finite Automata {slides:L7-2} {#l7-theorem}

Suppose an exam asks for a DFA, and you find a regular expression much easier to write, or the other way round. You need to know that the two descriptions always exist together, and how to get from one to the other.

[Slide 2](#slide:L7-2) states the theorem: **A language L is regular if and only if L = L(R) for some regular expression R.** Recall from [part 1](#l1-dfa-formal-definition) that a language is regular when some DFA recognizes it. So the slide adds, writing regular expression (RE) as RE: **REs are equivalent in power to NFAs/DFAs.**

"If and only if" means two directions, and the chapter proves each by a construction:

- **Expression to automaton** (if): for every regular expression $R$, build an NFA $N$ with $L(N) = L(R)$. By the subset construction of part 3, $N$ has an equivalent DFA, so $L(R)$ is regular.
- **Automaton to expression** (only if): for every DFA $M$, build a regular expression $R$ with $L(R) = L(M)$.

:::keyidea Two constructions, one theorem
Build an NFA from a regular expression piece by piece, following how the expression is built. Build a regular expression from a DFA by deleting its states one at a time and writing what each deleted state did onto the remaining arrows.
:::

## Converting a Regular Expression to an NFA {slides:L7-3} {#l7-re-to-nfa}

A regular expression is built from small pieces: single symbols, $\varepsilon$ and $\emptyset$, joined by union, concatenation and star ([part 4](#l6-re-formal-definition)). [Slide 3](#slide:L7-3) says the construction follows the same shape: **We will give a case-based analysis based on the inductive definition of REs.** Build an NFA for each smallest piece first; then, for each operation, combine the NFAs of the parts into an NFA for the whole.

In this chapter the slides write union with $+$ on some slides and $\cup$ on others; these notes write $\cup$ for union and keep $^+$ for "one or more", as part 4 does. (The slides' $\in$ glyph is $\varepsilon$, the empty string, throughout.)

### The Three Base Cases {slides:L7-4} {#l7-base-cases}

The three smallest regular expressions each get a tiny NFA.

- **Case 1: $R = \emptyset$.** Then $L(R) = \emptyset$, no strings at all. The NFA is one start state $q$ that is not accepting and has no moves: $N = (\{q\}, \Sigma, \delta, q, \emptyset)$ with $\delta(r, b) = \emptyset$ for every state $r$ and symbol $b$. It accepts nothing, because no state is accepting.

{slides:L7-5}

- **Case 2: $R = \varepsilon$.** Then $L(R) = \{\varepsilon\}$, the empty string only. The NFA is one start state $q_1$ that is accepting and has no moves: $N = (\{q_1\}, \Sigma, \delta, q_1, \{q_1\})$. It accepts the empty string, because it starts in an accept state, and nothing else, because any symbol has no move.

{slides:L7-6}

- **Case 3: $R = a$ for a symbol $a \in \Sigma$.** Then $L(R) = \{a\}$. The NFA has a start state $q_1$, an accept state $q_2$ and one move: $N = (\{q_1, q_2\}, \Sigma, \delta, q_1, \{q_2\})$ with $\delta(q_1, a) = \{q_2\}$, and $\delta(r, b) = \emptyset$ for $r \ne q_1$ or $b \ne a$.

{{fig:l7-base-cases}} draws the three NFAs side by side.

:::diagram l7-base-cases
The NFAs of the three base cases (L7-4 to L7-6): for the empty set, one non-accepting state; for $\varepsilon$, one accepting state; for a symbol $a$, two states joined by $a$.
:::

:::explain
Read the three panels from left to right. In the first, the single state $q$ is a plain circle, so nothing is accepted. In the second, the single state $q_1$ is a double circle, so only the empty string is accepted. In the third, follow the one edge labelled $a$ from $q_1$ to the double circle $q_2$. Find the panel whose NFA accepts a string of length 1: the third.
:::

The difference between Case 1 and Case 2 is only whether the start state accepts: $\emptyset$ has no strings, while $\varepsilon$ has exactly one string, the empty one.

### Union {slides:L7-7} {#l7-union}

To accept $L(R_1) \cup L(R_2)$, a machine must accept a string if either part accepts it. With nondeterminism this is easy: add a new start state and let it jump, by $\varepsilon$, into either NFA. [Slide 7](#slide:L7-7) shows it for $R = a \cup b$ (written $a + b$ on the slide): a new start $q_i$ with $\varepsilon$ moves to the start A of the NFA for $a$ and the start C of the NFA for $b$.

{slides:L7-8}

[Slide 8](#slide:L7-8) gives the general construction, from Sipser. Let $N_1 = (Q_1, \Sigma, \delta_1, q_1, F_1)$ recognize $A_1$ and $N_2 = (Q_2, \Sigma, \delta_2, q_2, F_2)$ recognize $A_2$, with no state in common. Then $N = (Q, \Sigma, \delta, q_0, F)$ recognizes $A_1 \cup A_2$, where:

1. $Q = \{q_0\} \cup Q_1 \cup Q_2$: all old states plus a new start state $q_0$;
2. $q_0$ is the start state;
3. $F = F_1 \cup F_2$: $N$ accepts when either part accepts;
4. $\delta(q, a) = \delta_1(q, a)$ for $q \in Q_1$; $\delta(q, a) = \delta_2(q, a)$ for $q \in Q_2$; $\delta(q_0, \varepsilon) = \{q_1, q_2\}$; and $\delta(q_0, a) = \emptyset$ for $a \ne \varepsilon$.

The state count: one new state plus both NFAs. For $a \cup b$ that is $1 + 2 + 2 = 5$ states, the five of Slide 7.

### Concatenation {slides:L7-9} {#l7-concatenation}

To accept $L(R_1) L(R_2)$, a string must split into a first part accepted by $N_1$ and a second part accepted by $N_2$. The NFA runs $N_1$, and whenever $N_1$ is in an accept state it may guess "the first part ends here" and jump by $\varepsilon$ to the start of $N_2$. [Slide 9](#slide:L7-9) shows it for $R = ab$ (written $a.b$): A $\xrightarrow{a}$ B $\xrightarrow{\varepsilon}$ C $\xrightarrow{b}$ D.

{slides:L7-10}

[Slide 10](#slide:L7-10) gives the general construction for $A_1 \circ A_2$, the concatenation: $N = (Q, \Sigma, \delta, q_1, F_2)$ with

1. $Q = Q_1 \cup Q_2$: no new state;
2. the start state is $q_1$, the start of $N_1$;
3. the accept states are $F_2$, those of $N_2$ only;
4. $\delta(q, a) = \delta_1(q, a)$ for $q \in Q_1$, except that from each $q \in F_1$ the $\varepsilon$ move also goes to $q_2$: $\delta(q, \varepsilon) = \delta_1(q, \varepsilon) \cup \{q_2\}$; and $\delta(q, a) = \delta_2(q, a)$ for $q \in Q_2$.

The accept states of $N_1$ stop being accepting: reaching one only means the first part is done.

### Star {slides:L7-11} {#l7-star}

$L(R_1)^*$ holds zero or more strings of $L(R_1)$ in a row. The NFA must accept the empty string, and after finishing one piece it must be able to start the next. [Slide 11](#slide:L7-11) shows $R = a^*$: a new start state $q_i$, accepting, with an $\varepsilon$ move to A; A $\xrightarrow{a}$ B; and an $\varepsilon$ move from the accept state B back to A.

{slides:L7-12}

[Slide 12](#slide:L7-12) gives the construction for $A_1^*$: $N = (Q, \Sigma, \delta, q_0, F)$ with

1. $Q = \{q_0\} \cup Q_1$: a new start state $q_0$;
2. $q_0$ is the start state;
3. $F = \{q_0\} \cup F_1$: the new start state accepts, for zero pieces;
4. $\delta(q_0, \varepsilon) = \{q_1\}$; from each $q \in F_1$, $\delta(q, \varepsilon) = \delta_1(q, \varepsilon) \cup \{q_1\}$, back to the start of $N_1$ for the next piece; every other move is as in $N_1$.

The new start state matters. It is tempting to make the old start $q_1$ accepting instead, but if $N_1$ has moves back into $q_1$, that accepts strings that are not pieces of $L(R_1)$; a question below shows one.

### Plus {slides:L7-13} {#l7-plus}

$R^+$ means one or more strings of $L(R)$ in a row, so $R^+ = RR^*$. [Slide 13](#slide:L7-13) shows $R = a^+$: A $\xrightarrow{a}$ B, with B accepting and an $\varepsilon$ move from B back to A. It is the star construction without the new accepting start state, because the empty string is not in $L(R^+)$ unless it is in $L(R)$. (The slide labels this "Case 6" a second time; it is a seventh case.)

{{fig:l7-constructions}} shows the four combining constructions side by side, with each part drawn as a box.

:::diagram l7-constructions
The union, concatenation, star and plus constructions (L7-7 to L7-13): each NFA part is a box with its start and accept states; the blue $\varepsilon$ moves are the ones each construction adds.
:::

:::explain
Each box stands for a whole NFA $N_1$ or $N_2$; its left circle is its start and its double circles its accept states. In the union panel, follow the two blue $\varepsilon$ moves out of the new start. In the concatenation panel, follow the blue $\varepsilon$ from the accept state of $N_1$ to the start of $N_2$, and note that $N_1$'s accept state is now a plain circle. Find the one construction that adds a new accepting start state: star.
:::

### Example: (ab ∪ a)* {slides:L7-14} {#l7-example-abua}

[Slide 14](#slide:L7-14) converts $(ab \cup a)^*$ to an NFA in stages, from the inside out.

**Given.** The expression $(ab \cup a)^*$ over $\{a, b\}$.

**Find.** An NFA for it, built stage by stage, and its number of states.

**Method.** Parse the expression into its parts, build the base NFAs, then apply concatenation, union and star in that order.

1. **$a$ and $b$.** Case 3 twice: $a$ has 2 states, $b$ has 2 states.
2. **$ab$.** Concatenation: the accept state of the $a$ NFA gets an $\varepsilon$ move to the start of the $b$ NFA. States: $2 + 2 = 4$.
3. **$ab \cup a$.** Union of the $ab$ NFA with a fresh 2-state NFA for $a$: a new start with $\varepsilon$ moves to both. States: $1 + 4 + 2 = 7$.
4. **$(ab \cup a)^*$.** Star: a new accepting start with $\varepsilon$ to the union's start, and $\varepsilon$ moves from both accept states back to the union's start. States: $7 + 1 = 8$.

{{fig:l7-example-abua-fig}} draws the five stages.

:::diagram l7-example-abua-fig
The NFA for $(ab \cup a)^*$ built in five stages (L7-14): $a$, $b$, $ab$, $ab \cup a$, and the star.
:::

:::explain
Read the stages from top to bottom; each row reuses the row above. In the row for $ab$, find the $\varepsilon$ that joins the two base NFAs. In the last row, follow the two curved $\varepsilon$ arrows from the accept states back to the union's start: they let the machine read another piece. Find the start state of the last row: it is a double circle, so the empty string is accepted.
:::

**Check.** Run the final NFA on $aba$, which is $ab \cdot a$ and so in the language: start, $\varepsilon$ into the union, $\varepsilon$ to the $ab$ branch, read $a$, $\varepsilon$, read $b$, accept, $\varepsilon$ back to the union's start, $\varepsilon$ to the $a$ branch, read $a$, accept. And $b$ alone is rejected: every branch must read $a$ first. A program built the NFA by the slides' rules and compared it with the expression on every string up to length 8.

**Answer.** The NFA has **8 states**; it is the last row of the figure.

### Example: (a ∪ b)*aba {slides:L7-15} {#l7-example-aba}

The same stages work for any expression; the second example on the slides ends with a fixed word. [Slide 15](#slide:L7-15) converts $(a \cup b)^*aba$, the strings that end in $aba$.

**Given.** The expression $(a \cup b)^*aba$ over $\{a, b\}$.

**Find.** The NFA, stage by stage, and its number of states.

**Method.** Build the two base machines and join them by union and star. Build $aba$ by two concatenations, then join it to the star machine.

1. **$a$ and $b$.** Each base machine has 2 states connected by its symbol.
2. **$a \cup b$.** Reuse the [five-state union of $a$ and $b$](#l7-union).
3. **$(a \cup b)^*$.** Add an accepting start for zero repetitions. Add $\varepsilon$ arrows from the two branch ends back to the union start so either branch can read another symbol. The star has $5 + 1 = 6$ states.
4. **$aba$.** Join three base machines in order with $\varepsilon$ arrows. The chain has $2 + 2 + 2 = 6$ states.
5. **$(a \cup b)^*aba$.** Connect all three accept states of the star machine to the start of the $aba$ chain with $\varepsilon$ arrows. The chain's end is now the sole accept state. The combined machine has $6 + 6 = 12$ states.

{{fig:l7-example-aba-fig}} shows the six stages, from the two base machines to the final machine.

:::diagram l7-example-aba-fig
The NFA for $(a \cup b)^*aba$ in the six stages of L7-15: $a$, $b$, their union, its star, the $aba$ chain, and the final concatenation.
:::

:::explain
Read each row from its start arrow on the left. The double circles mark accept states. In the union row, the blue $\varepsilon$ arrows choose a branch. In the star row, the curved blue arrows return to the union start after a letter. In the last row, three arrows lead from the star part down to the $aba$ chain. Find the arrow you would use to accept $aba$ with zero repetitions of the star.
:::

**Check.** The NFA accepts $baba$: the star part reads $b$, then $\varepsilon$ to the $aba$ part, which reads $aba$. It rejects $abab$, whose last symbol is not $a$. A program checked the 12-state NFA against the expression on every string up to length 8.

**Answer.** The final NFA has **12 states**, with the $aba$ chain at the end of the [last stage](#fig:l7-example-aba-fig).

## From a DFA to a Regular Expression {slides:L7-16} {#l7-dfa-to-re}

A DFA can have loops inside loops. A regular expression needs to account for the paths that lead to acceptance. [Slide 16](#slide:L7-16) states that every regular language is described by a regular expression. The proof first turns the DFA into a [generalized nondeterministic finite automaton](#l7-gnfa) (GNFA). Then it removes states one at a time until the label on the remaining arrow gives the expression.

## Generalized NFAs {slides:L7-17} {#l7-gnfa}

A GNFA can read a whole block of symbols on one move. Each arrow carries a regular expression and the machine can follow it by reading a block that matches that expression. The machine accepts if some path consumes the whole input and ends in an accept state.

For example, an arrow labelled $a^*b$ can be crossed by reading $b$, $ab$, $aab$, and so on through any number of $a$s and then a $b$.

### A Two-State GNFA {slides:L7-18} {#l7-gnfa-two-state}

A loop on a GNFA state can be folded into the arrows around it, and this is the whole trick of the method. [Slide 18](#slide:L7-18) shows a GNFA with start state A and accept state B. A has a loop labelled $bb$, the arrow A to B is labelled $a^*b$, and B has a loop labelled $a \cup bb$, which the slide writes $a + bb$. The slide then removes both loops and writes their effect onto the single arrow:

$$
(bb)^* \, a^*b \, (a \cup bb)^*
$$

The loop on A can be taken any number of times before leaving, which is $(bb)^*$; then the arrow, $a^*b$; then the loop on B any number of times, $(a \cup bb)^*$. This is exactly the step that state elimination repeats.

### The Special Form {slides:L7-19} {#l7-special-form}

Elimination is simplest when the GNFA has a tidy shape. [Slide 19](#slide:L7-19) lists it:

1. **The start state has arrows going to every other state but no arrows coming in.** So no path ever returns to the start.
2. **There is a single accept state, with arrows coming in from every other state but no arrows going out; it is not the start state.** So a path that reaches it has finished.
3. **(Optional)** Except for the start and accept states, one arrow goes from every state to every other state and to itself. A missing arrow can be drawn with the label $\emptyset$, which no string matches.

{{fig:l7-special-form}} redraws the slide's example, from Sipser.

:::diagram l7-special-form
A GNFA in the special form (L7-19): the start state has only outgoing arrows, the single accept state only incoming ones, and q0 and q1 are joined both ways and to themselves.
:::

:::explain
Start at $q_{start}$ on the left: all three of its arrows go out, one of them labelled $\emptyset$, which can never be taken. Follow the arrows into $q_{accept}$ on the right: they come from $q_{start}$, $q_0$ and $q_1$, and none leaves it. Find the two loops: $aa$ on $q_0$ and $ab$ on $q_1$.
:::

{slides:L7-20}

[Slide 20](#slide:L7-20) says how to reach this form:

- **A unique accept state.** If there are several accept states, add a new accept state, add $\varepsilon$ arrows from every old accept state to it, and make the old ones non-accepting.
- **A start state with no incoming arrows.** If the start state has incoming arrows, add a new start state with an $\varepsilon$ arrow to the old one.
- So there are no arrows into the start state and no arrows out of the accept state.

### The Formal Definition {slides:L7-28} {#l7-gnfa-definition}

[Slide 28](#slide:L7-28) defines a GNFA as a 5 tuple $(Q, \Sigma, \delta, q_{start}, q_{accept})$, where $Q$ is a finite set of states, $\Sigma$ the input alphabet, and

$$
\delta : (Q - \{q_{accept}\}) \times (Q - \{q_{start}\}) \to \mathcal{R}
$$

Here $\mathcal{R}$ is the set of all regular expressions over $\Sigma$. So $\delta$ takes a pair of states and gives the label of the arrow between them: if $\delta(q_i, q_j) = R$, the arrow from $q_i$ to $q_j$ is labelled $R$. The domain leaves out arrows out of $q_{accept}$ and arrows into $q_{start}$, which is the special form written as a type. Unlike an NFA, whose $\delta$ maps a state and a symbol to a set of states, a GNFA's $\delta$ maps a pair of states to one expression, so between two states there is exactly one arrow (possibly $\emptyset$).

{slides:L7-29}

[Slide 29](#slide:L7-29) defines acceptance: a GNFA accepts $w \in \Sigma^*$ if $w$ can be written as $w = w_1w_2 \dots w_k$, each $w_i \in \Sigma^*$, and there are states $q_0, q_1, \dots, q_k$ with $q_0 = q_{start}$, $q_k = q_{accept}$, and, for every $i$, $w_i \in L(R_i)$ where $R_i = \delta(q_{i-1}, q_i)$ is the label from $q_{i-1}$ to $q_i$. The slide adds: **all standard DFA transitions are generalized transitions with regular expressions of a single symbol**. A DFA arrow labelled $0$ is a GNFA arrow whose expression $0$ matches exactly the block $0$.

## State Elimination {slides:L7-21} {#l7-state-elimination}

Now the conversion itself. [Slide 21](#slide:L7-21) lists seven steps; the new start and accept states are called $s$ and $t$ there, and S and D in the drawn examples (these notes use S and D).

:::steps From a finite automaton to a regular expression {#l7-elimination-steps}
The input is a DFA or NFA. The output is one regular expression.

1. **Add new start and accept states** S and D.
2. **Add an $\varepsilon$ arrow from S** to the old start state.
3. **Add $\varepsilon$ arrows from every old accept state** to D; the old accept states stop accepting.
4. **Merge parallel arrows.** If an arrow has several labels, or several arrows go between the same two states in the same direction, replace them by one arrow labelled with the union of the labels.
5. **(Optional) Add $\emptyset$ arrows** between states that had none.
6. **Rip one state** other than S and D, and relabel the arrows around it by the rule of [Ripping One State](#l7-rip).
7. **Repeat step 6** until only S and D are left. The label of the arrow from S to D is the answer.
:::

### Ripping One State {slides:L7-22} {#l7-rip}

Ripping a state must keep every path that went through it. [Slide 22](#slide:L7-22) shows the rule for one pair of states. Suppose the state being removed is RIP, and for two remaining states A and B:

- $r_1$ is the label of the arrow from A to B ($\emptyset$ if there is none);
- $r_2$ is the label from A to RIP;
- $r_4$ is the label of RIP's loop ($\emptyset$ if there is none);
- $r_3$ is the label from RIP to B.

After RIP is gone, the arrow from A to B gets the label

$$
r_1 \cup r_2 \, r_4^* \, r_3
$$

A path from A to B either went directly ($r_1$), or went into RIP ($r_2$), looped there any number of times ($r_4^*$), and left to B ($r_3$). The rule is applied to **every** pair (A, B) where A has an arrow into RIP and B has an arrow out of it, including A = B, which gives a loop. {{fig:l7-rip}} redraws the slide.

:::diagram l7-rip
Ripping one state (L7-22): before, A reaches B directly by $r_1$ or through RIP by $r_2$, the loop $r_4$ and $r_3$; after, one arrow from A to B labelled $r_1 \cup r_2r_4^*r_3$.
:::

:::explain
On the left, find the green state RIP with its loop $r_4$. Follow the two routes from A to B: the straight arrow $r_1$, and the bent route $r_2$, loop, $r_3$. On the right only A and B are left, and the single arrow's label lists both routes. Find the part of the new label that stands for "loop as often as you like": $r_4^*$.
:::

Two simplifications are used throughout. If there is no arrow $r_1$, the new label is $r_2r_4^*r_3$ alone, since $\emptyset \cup R = R$. If RIP has no loop, then $r_4^* = \emptyset^* = \varepsilon$, so the label is $r_1 \cup r_2r_3$ ([part 4's identities](#l6-re-identities)).

### Why the Process Ends {slides:L7-23} {#l7-stages}

[Slide 23](#slide:L7-23) argues that the steps always finish. Say the GNFA has $k$ states. It has a start state and an accept state, and they are different, so $k \ge 2$. The slide writes "$k > 2$" here, a slip: it must be $k \ge 2$, and the next sentence uses the two cases correctly. **If $k > 2$, we construct an equivalent GNFA with $k - 1$ states** by ripping one state. Each rip lowers $k$ by 1, so after $k - 2$ rips $k = 2$: **the GNFA has a single arrow that goes from the start state to the accept state. The label of this arrow is the equivalent regular expression.**

### Example: Odd Number of 1s {slides:L7-24} {#l7-example-odd}

The first worked example has only two states, so two rips finish it. [Slide 24](#slide:L7-24) converts a DFA in which A, the start, loops on 0 and goes to B on 1, and B, accepting, loops on 0 and goes back to A on 1. It accepts the strings over $\{0, 1\}$ with an odd number of 1s.

{slides:L7-25..27}

**Given.** The DFA: $A \xrightarrow{0} A$, $A \xrightarrow{1} B$, $B \xrightarrow{0} B$, $B \xrightarrow{1} A$; start A, accept B.

**Find.** A regular expression for its language, ripping A first and then B.

**Method.** Add S and D; for each ripped state, relabel every pair (in, out) by $r_1 \cup r_2r_4^*r_3$.

1. **Add S and D** ([Slide 25](#slide:L7-25)). $S \xrightarrow{\varepsilon} A$ and $B \xrightarrow{\varepsilon} D$; B stops accepting.
2. **Rip A** ([Slide 26](#slide:L7-26)). Arrows into A come from S ($\varepsilon$) and from B ($1$); A's loop is $0$; the only arrow out of A goes to B ($1$).
   - *Pair (S, B):* no direct arrow, so $r_1 = \emptyset$. New label $\varepsilon \, 0^* \, 1 = 0^*1$.
   - *Pair (B, B):* the direct arrow is B's loop $0$. New loop $0 \cup 1\,0^*\,1 = 0 \cup 10^*1$.
3. **Rip B** ([Slide 27](#slide:L7-27)). The only arrow into B is from S ($0^*1$); B's loop is $0 \cup 10^*1$; the only arrow out goes to D ($\varepsilon$).
   - *Pair (S, D):* no direct arrow. New label $0^*1 \, (0 \cup 10^*1)^* \, \varepsilon = 0^*1(0 \cup 10^*1)^*$.

{{fig:l7-odd-stages}} shows the three stages.

:::diagram l7-odd-stages
State elimination on the DFA for an odd number of 1s (L7-24 to L7-27): the GNFA with S and D, after ripping A, and after ripping B.
:::

:::explain
Read the three rows from top to bottom. In the first row, find the green S and D added around the DFA. In the second row A is gone: its loop $0$ has become the $0^*$ at the front of the arrow $0^*1$, and the round trip B to A to B has become part of B's loop. In the last row one arrow is left. Find the label of the arrow from S to D: it is the answer.
:::

**Check.** Test three strings against both the DFA and the expression. $1$: one 1, odd, and $1 = 0^0\,1$ followed by zero loops, so it matches. $11$: two 1s, even, and after $0^*1$ the remaining $1$ would have to be $10^*1$, which needs another 1, so it does not match. $0100$: one 1, odd; $0 \cdot 1$ then the loop $0$ twice, so it matches. A program compared the expression with the DFA on every string up to length 10.

**Answer.** The DFA's language is **$0^*1(0 \cup 10^*1)^*$**, as on the slide.

### Example: A Three-State DFA over {p, q} {slides:L7-30} {#l7-example-pq}

The second example has two accept states and three inner states, so it needs a merge and three rips. [Slide 30](#slide:L7-30) converts a DFA over $\{p, q\}$. A, the start, goes to B on $p$ and on $q$; B loops on $p$ and goes to C on $q$; C goes to B on $q$ and to A on $p$. A and C accept.

{slides:L7-31..34}

**Given.** The DFA: $A \xrightarrow{p, q} B$, $B \xrightarrow{p} B$, $B \xrightarrow{q} C$, $C \xrightarrow{q} B$, $C \xrightarrow{p} A$; start A; accept A and C.

**Find.** A regular expression for its language, ripping A, then B, then C.

**Method.** Add S and D and merge parallel arrows; rip each state by $r_1 \cup r_2r_4^*r_3$ for every (in, out) pair.

1. **Add S and D, merge** ([Slide 31](#slide:L7-31)). $S \xrightarrow{\varepsilon} A$; $A \xrightarrow{\varepsilon} D$ and $C \xrightarrow{\varepsilon} D$, since both A and C accept; the two arrows A to B become one labelled $p \cup q$.
2. **Rip A** ([Slide 32](#slide:L7-32)). In: S ($\varepsilon$), C ($p$). No loop. Out: to B ($p \cup q$), to D ($\varepsilon$).
   - *(S, B):* $\varepsilon \, (p \cup q) = p \cup q$.
   - *(S, D):* $\varepsilon \, \varepsilon = \varepsilon$.
   - *(C, B):* direct arrow $q$, so $q \cup p(p \cup q)$.
   - *(C, D):* direct arrow $\varepsilon$, so $\varepsilon \cup p\,\varepsilon = p \cup \varepsilon$.
3. **Rip B** ([Slide 33](#slide:L7-33)). In: S ($p \cup q$), C ($q \cup p(p \cup q)$). Loop: $p$. Out: to C ($q$).
   - *(S, C):* no direct arrow: $(p \cup q)p^*q$.
   - *(C, C):* no old loop: $(q \cup p(p \cup q))p^*q$.
4. **Rip C** ([Slide 34](#slide:L7-34)). In: S ($(p \cup q)p^*q$). Loop: $(q \cup p(p \cup q))p^*q$. Out: to D ($p \cup \varepsilon$).
   - *(S, D):* direct arrow $\varepsilon$, so $\varepsilon \cup (p \cup q)p^*q\,((q \cup p(p \cup q))p^*q)^*(p \cup \varepsilon)$.

{{fig:l7-pq-stages}} shows the four stages.

:::diagram l7-pq-stages
State elimination on the three-state DFA over p and q (L7-30 to L7-34): the GNFA with S and D, after ripping A, after ripping B, and after ripping C.
:::

:::explain
Read the panels in order. In the first, find the two $\varepsilon$ arrows into D, one from each old accept state. After ripping A, the arrow from C to B carries $q \cup p(p \cup q)$: the old direct $q$, or $p$ back into A and then $p \cup q$ on to B. After ripping B, C has a loop. Find the label of the last arrow: its first part, $\varepsilon$, is the empty string that A used to accept.
:::

**Check.** Test against the DFA. $\varepsilon$: A accepts it, and the expression's first part is $\varepsilon$. $pq$: A to B to C, accepted; the expression matches it as $(p)\,p^0\,q$ with zero loops and the $\varepsilon$ of $(p \cup \varepsilon)$. $p$: A to B, rejected; every non-empty match of the expression contains a $q$, so it does not match. A program compared the expression with the DFA on every string up to length 9.

**Answer.** **$\varepsilon \cup (p \cup q)p^*q\,((q \cup p(p \cup q))p^*q)^*(p \cup \varepsilon)$**, as on Slide 34 (which writes $+$ for $\cup$).


:::pitfall Mistakes in state elimination
- **Forgetting a pair.** Ripping A in the $p, q$ example affects four pairs. It is tempting to update only the arrow to B; missing the pair from C to D loses $p$. The final expression then rejects $pqp$, which the DFA accepts along A, B, C, A.
- **Dropping the old arrow $r_1$.** When C to B already had $q$, the new label is $q \cup p(p \cup q)$, not just $p(p \cup q)$. Dropping $q$ loses the strings that bounce between B and C.
- **Ignoring an accept state.** Both A and C accept, so both get an $\varepsilon$ arrow to D; without A's, the expression would miss the empty string.
:::

## Questions on Regular Expressions and Automata {slides:L7-14} {#l7-questions}

These questions convert in both directions on new inputs, change the order of elimination, and ask why the constructions are built the way they are.

:::question An expression with ε and a star {#l7-q-eps-star}
Convert $(a \cup \varepsilon)b^*$ to an NFA by the case constructions, stage by stage. Count the states, and say which strings of length at most 2 the NFA accepts.
:::

:::solution
**Given.** The expression $(a \cup \varepsilon)b^*$ over $\{a, b\}$.

**Find.** The NFA, stage by stage; its number of states; the accepted strings of length at most 2.

**Method.** Base cases for $a$, $\varepsilon$, $b$; union; star; concatenation.

1. **$a$.** Case 3: 2 states.
2. **$\varepsilon$.** Case 2: 1 state, accepting.
3. **$a \cup \varepsilon$.** Union: a new start with $\varepsilon$ moves to both. States: $1 + 2 + 1 = 4$.
4. **$b$.** Case 3: 2 states.
5. **$b^*$.** Star: a new accepting start. States: $2 + 1 = 3$.
6. **$(a \cup \varepsilon)b^*$.** Concatenation: each accept state of the union NFA (the end of $a$, and the $\varepsilon$ state) gets an $\varepsilon$ move to the start of the $b^*$ NFA and stops accepting. States: $4 + 3 = 7$.
7. **Accepted strings.** The first part gives $a$ or nothing, the second any number of $b$s. Of the strings of length at most 2: $\varepsilon$, $a$, $b$, $ab$, $bb$ are accepted; $aa$ and $ba$ are not.

**Check.** $ba$ is rejected: after any $b$ the machine is inside the $b^*$ part, which has no $a$ move. A program compared the 7-state NFA with the expression on every string up to length 8.

**Answer.** The NFA has **7 states** and accepts $\varepsilon$, $a$, $b$, $ab$ and $bb$ among the strings of length at most 2.
:::

:::question The plus construction in use {#l7-q-plus}
Build an NFA for $a^+b$ with the plus construction of Slide 13 and concatenation. Count its states and trace it on $aab$ and on $b$.
:::

:::solution
**Given.** The expression $a^+b$ over $\{a, b\}$; the plus NFA for $a^+$ is $A \xrightarrow{a} B$ with B accepting and $B \xrightarrow{\varepsilon} A$.

**Find.** The NFA, its states, and its runs on $aab$ and $b$.

**Method.** Concatenate the $a^+$ NFA with the base NFA for $b$: B gets an $\varepsilon$ move to the $b$ NFA's start and stops accepting.

1. **States.** A, B from $a^+$; C, D from $b$, with $C \xrightarrow{b} D$ and D accepting: $2 + 2 = 4$.
2. **Moves.** $A \xrightarrow{a} B$; $B \xrightarrow{\varepsilon} A$; $B \xrightarrow{\varepsilon} C$; $C \xrightarrow{b} D$.
3. **Run on $aab$.** Read the first two rows like this. At the start only A is live. Reading $a$ reaches B, and its two $\varepsilon$ moves add A and C.

| Symbol | Live states | Why |
| :- | :- | :- |
| none | $\{A\}$ | start, no $\varepsilon$ move |
| $a$ | $\{A, B, C\}$ | $A \xrightarrow{a} B$; then $B \xrightarrow{\varepsilon} A$, $B \xrightarrow{\varepsilon} C$ |
| $a$ | $\{A, B, C\}$ | the same moves from A; C has no move on $a$ |
| $b$ | $\{D\}$ | $C \xrightarrow{b} D$; A and B have no move on $b$ |

D is live: accepted.

4. **Run on $b$.** Only A is live, and A has no move on $b$: the set becomes $\emptyset$. Rejected.

**Check.** $aab = a^2b$ has at least one $a$ before the $b$, so it is in $L(a^+b)$; $b$ has none, so it is not.

**Answer.** The NFA has **4 states**; it **accepts $aab$** and **rejects $b$**.
:::

:::question Elimination when the start state accepts {#l7-q-even-zeros}
A DFA over $\{0, 1\}$ has states A (start, accepting) and B: A loops on 1 and goes to B on 0; B loops on 1 and goes to A on 0. Convert it to a regular expression by state elimination, ripping B first, then A.
:::

:::solution
**Given.** $A \xrightarrow{1} A$, $A \xrightarrow{0} B$, $B \xrightarrow{1} B$, $B \xrightarrow{0} A$; start A; accept A. The language is the strings with an even number of 0s.

**Find.** A regular expression, ripping B, then A.

**Method.** Add S and D; rip each state by $r_1 \cup r_2r_4^*r_3$ for every (in, out) pair.

1. **Add S and D.** $S \xrightarrow{\varepsilon} A$ and $A \xrightarrow{\varepsilon} D$, since A accepts. A has arrows both in from S and out to D.
2. **Rip B.** In: A ($0$). Loop: $1$. Out: to A ($0$).
   - *(A, A):* the old loop is $1$, so the new loop is $1 \cup 0\,1^*\,0 = 1 \cup 01^*0$.
3. **Rip A.** In: S ($\varepsilon$). Loop: $1 \cup 01^*0$. Out: D ($\varepsilon$).
   - *(S, D):* no direct arrow: $\varepsilon\,(1 \cup 01^*0)^*\,\varepsilon = (1 \cup 01^*0)^*$.

**Check.** $\varepsilon$ has zero 0s, even, and the star matches it. $0110$ has two 0s: it is $0\,1^2\,0$, one pass of $01^*0$, so it matches. $00$ matches as $0\,1^0\,0$. $0$ has one 0, odd, and no part of the expression produces a single 0 alone. A program compared the expression with the DFA on every string up to length 10.

**Answer.** **$(1 \cup 01^*0)^*$**. Because the start state accepts, the answer contains $\varepsilon$, which the star provides.
:::

:::question Does the order of elimination matter {#l7-q-order}
For the DFA of Slide 24 (odd number of 1s), rip B first and then A. Compare your expression with the slide's $0^*1(0 \cup 10^*1)^*$.
:::

:::solution
**Given.** $A \xrightarrow{0} A$, $A \xrightarrow{1} B$, $B \xrightarrow{0} B$, $B \xrightarrow{1} A$; start A; accept B; S and D added with $S \xrightarrow{\varepsilon} A$ and $B \xrightarrow{\varepsilon} D$.

**Find.** The expression from the order B, then A, and how it compares with the slide's.

**Method.** Rip by $r_1 \cup r_2r_4^*r_3$ for every (in, out) pair.

1. **Rip B.** In: A ($1$). Loop: $0$. Out: to A ($1$) and to D ($\varepsilon$).
   - *(A, A):* the old loop is $0$: $0 \cup 1\,0^*\,1 = 0 \cup 10^*1$.
   - *(A, D):* no direct arrow: $1\,0^*\,\varepsilon = 10^*$.
2. **Rip A.** In: S ($\varepsilon$). Loop: $0 \cup 10^*1$. Out: D ($10^*$).
   - *(S, D):* $\varepsilon\,(0 \cup 10^*1)^*\,10^* = (0 \cup 10^*1)^*10^*$.
3. **Compare.** The slide's expression reads "some 0s, the first 1, then blocks"; this one reads "blocks, then the last 1, then some 0s". They are different expressions for the same language.

**Check.** Test both on the same strings. $1$, $0100$ and $1011$ have an odd number of 1s and match both; $11$ has an even number and matches neither. A program found the two expressions agree with the DFA on every string up to length 10.

**Answer.** Ripping B first gives **$(0 \cup 10^*1)^*10^*$**. The order of elimination **changes the expression but not the language**.
:::

:::question Three rips: strings ending in ab {#l7-q-ends-ab}
A DFA over $\{a, b\}$ has start state 0, a middle state 1 and accept state 2, with the moves $0 \xrightarrow{a} 1$, $0 \xrightarrow{b} 0$, $1 \xrightarrow{a} 1$, $1 \xrightarrow{b} 2$, $2 \xrightarrow{a} 1$, $2 \xrightarrow{b} 0$. Convert it to a regular expression, ripping 0, then 1, then 2.
:::

:::solution
**Given.** The DFA of the question; it accepts the strings that end in $ab$. Add $S \xrightarrow{\varepsilon} 0$ and $2 \xrightarrow{\varepsilon} D$.

**Find.** The regular expression after ripping 0, 1 and 2 in that order.

**Method.** For each ripped state, list the arrows in, the loop and the arrows out, and relabel every (in, out) pair by $r_1 \cup r_2r_4^*r_3$.

1. **Rip 0.** In: S ($\varepsilon$), 2 ($b$). Loop: $b$. Out: to 1 ($a$).
   - *(S, 1):* no direct arrow: $\varepsilon\,b^*\,a = b^*a$.
   - *(2, 1):* direct arrow $a$: $a \cup b\,b^*\,a = a \cup bb^*a$.
2. **Rip 1.** In: S ($b^*a$), 2 ($a \cup bb^*a$). Loop: $a$. Out: to 2 ($b$).
   - *(S, 2):* no direct arrow: $b^*a\,a^*\,b = b^*aa^*b$.
   - *(2, 2):* no old loop: $(a \cup bb^*a)a^*b$.
3. **Rip 2.** In: S ($b^*aa^*b$). Loop: $(a \cup bb^*a)a^*b$. Out: D ($\varepsilon$).
   - *(S, D):* $b^*aa^*b\,((a \cup bb^*a)a^*b)^*$.

**Check.** $ab$ matches as $b^0\,a\,a^0\,b$ with zero loops; it ends in $ab$. $abab$ matches with one loop $a\,a^0\,b$. $abba$ does not end in $ab$ and does not match: every match ends with the $b$ of a "$\dots a^*b$" block. A program compared the expression with "ends in $ab$" on every string up to length 10.

**Answer.** **$b^*aa^*b\,((a \cup bb^*a)a^*b)^*$**, which describes the strings ending in $ab$; the simpler $(a \cup b)^*ab$ describes the same language.
:::

:::question Ripping one state of the special-form GNFA {#l7-q-rip-gnfa}
In the GNFA of Slide 19, rip the state $q_1$. Give the new labels of every arrow that changes.
:::

:::solution
**Given.** The GNFA of Slide 19: $q_{start} \to q_0$: $ab^*$; $q_{start} \to q_1$: $\emptyset$; $q_{start} \to q_{accept}$: $b$; $q_0$ loop $aa$; $q_0 \to q_1$: $a^*$; $q_1 \to q_0$: $(aa)^*$; $q_0 \to q_{accept}$: $ab \cup ba$; $q_1$ loop $ab$; $q_1 \to q_{accept}$: $b^*$.

**Find.** The new labels after ripping $q_1$.

**Method.** Arrows into $q_1$ come from $q_{start}$ ($\emptyset$) and $q_0$ ($a^*$); its loop is $ab$; arrows out go to $q_0$ ($(aa)^*$) and $q_{accept}$ ($b^*$). Apply $r_1 \cup r_2r_4^*r_3$ to each of the 4 pairs.

1. **($q_{start}$, $q_0$):** $ab^* \cup \emptyset\,(ab)^*(aa)^* = ab^*$, because anything concatenated with $\emptyset$ is $\emptyset$.
2. **($q_{start}$, $q_{accept}$):** $b \cup \emptyset\,(ab)^*b^* = b$.
3. **($q_0$, $q_0$):** the loop becomes $aa \cup a^*(ab)^*(aa)^*$.
4. **($q_0$, $q_{accept}$):** $(ab \cup ba) \cup a^*(ab)^*b^*$.

**Check.** The two arrows out of $q_{start}$ do not change, because the only way from $q_{start}$ into $q_1$ was the $\emptyset$ arrow, which no string can use. A program compared the GNFA before and after the rip on every string up to length 7 and found the same language.

**Answer.** Only two labels change: the loop on $q_0$ becomes **$aa \cup a^*(ab)^*(aa)^*$**, and $q_0 \to q_{accept}$ becomes **$ab \cup ba \cup a^*(ab)^*b^*$**.
:::

:::question Accepting by blocks {#l7-q-gnfa-accept}
Show that the GNFA of Slide 18 (A loop $bb$, A to B $a^*b$, B loop $a \cup bb$, start A, accept B) accepts $bbab$, by writing it as blocks $w_1 \dots w_k$ with a state sequence, as Slide 29 requires. Then explain why it rejects $bba$.
:::

:::solution
**Given.** The GNFA of Slide 18 and the acceptance rule of Slide 29: $w = w_1 \dots w_k$, states $q_0 = A, \dots, q_k = B$, and each $w_i \in L(R_i)$ for the label $R_i$ from $q_{i-1}$ to $q_i$.

**Find.** A block split of $bbab$ that satisfies the rule, and the reason $bba$ has none.

**Method.** Choose blocks along a path from A to B so that each block matches its arrow's label.

1. **Split of $bbab$.** $w_1 = bb$ on A's loop ($bb \in L(bb)$); $w_2 = ab$ on the arrow A to B ($ab \in L(a^*b)$). The states are $q_0 = A$, $q_1 = A$, $q_2 = B$, and $q_2$ is the accept state. So $k = 2$ and $bb \cdot ab = bbab$.
2. **Why $bba$ fails.** Every path crosses the arrow A to B exactly once, with a block in $L(a^*b)$, so that block ends in $b$. Before it come blocks $bb$ on A's loop; after it, blocks $a$ or $bb$ on B's loop. In $bba$ the arrow's block can end at the first or the second $b$.
   - *It ends at the first $b$:* the block is $b$, and the rest, $ba$, must split into blocks $a$ and $bb$. It starts with a single $b$ followed by $a$, so it cannot.
   - *It ends at the second $b$:* the part before it, $bb$, must be A-loop blocks followed by the arrow's block. Either the arrow's block is $bb$, which is not in $L(a^*b)$, or A's loop reads $bb$ and the arrow's block is empty, which is not in $L(a^*b)$ either.

   No split works.

**Check.** The slide's single-arrow form $(bb)^*a^*b(a \cup bb)^*$ matches $bbab$ and not $bba$, as a regular-expression test confirms.

**Answer.** $bbab = bb \cdot ab$ along **A, A, B**, so the GNFA **accepts** it; $bba$ has **no valid block split**, so it is rejected.
:::

:::question Why the star construction adds a new start state {#l7-q-star-start}
A classmate builds the star of an NFA by making its old start state accepting and adding $\varepsilon$ arrows from its accept states back to its start, with no new state. Show, with the NFA for $a^*b$ ($q_1$ loops on $a$, $q_1 \xrightarrow{b} q_2$, $q_2$ accepting), that this can accept a wrong string.
:::

:::solution
**Answer.** The classmate's machine accepts $a$, which is not in $(a^*b)^*$. The old start state has a loop, so making it accepting accepts every string that only loops there. The slides' new start state has no incoming arrows, so accepting it adds only the empty string.

**Why.**

1. $(a^*b)^*$ holds the strings that are pieces $a^*b$ in a row; every non-empty string in it ends in $b$. So $a$ is not in it.
2. The classmate's machine: $q_1$ (start, now accepting) loops on $a$; $q_1 \xrightarrow{b} q_2$; $q_2$ accepting with $q_2 \xrightarrow{\varepsilon} q_1$.
3. On $a$, the machine loops on $q_1$ and ends there. $q_1$ is accepting, so $a$ is accepted: wrong.
4. In the slides' construction, the new start $q_0$ is accepting and has only the $\varepsilon$ move to $q_1$; $q_1$ stays non-accepting. On $a$ the live set is $\{q_1\}$, not accepting, so $a$ is rejected, as it should be.

**Common wrong answer.** "Making the start accepting is the same as adding a new accepting start." It is the same only when the old start state has no incoming arrows; here the loop on $q_1$ makes the difference.
:::

:::question When elimination stops {#l7-q-stop}
A student starts state elimination on a GNFA with 6 states, the start and accept states included. How many rips are needed, and why can the process not stop earlier or go on further?
:::

:::solution
**Answer.** **4 rips.** Each rip removes one of the states other than start and accept, and there are $6 - 2 = 4$ of them; elimination stops at $k = 2$, when only the start and accept states are left.

**Why.**

1. Each rip lowers the number of states by 1 and keeps the language: $6 \to 5 \to 4 \to 3 \to 2$, which is $6 - 2 = 4$ rips.
2. It cannot stop at $k = 3$: there is still a state between start and accept, so the answer would be spread over several arrows.
3. It cannot go below $k = 2$: the start and accept states are never ripped, and they are different states, so $k \ge 2$ always. (The slide writes "$k > 2$" at this point; it must be $k \ge 2$.)
4. At $k = 2$ the special form leaves exactly one arrow, from start to accept, and its label is the answer.

**Common wrong answer.** "Rip all 6 states." Ripping the start or accept state would leave no arrow to read the answer from.
:::

## Tutorial and Question Bank Practice {slides:none} {#l7-sheet-practice}

The tutorial and question bank problems use the methods from this chapter.

{{fig:l7-t3-3a-source}} shows the drawing supplied with the question.

:::diagram l7-t3-3a-source
Two-state automaton from Tutorial 3, Question 3a.
:::

:::explain
State $1$ is where the start arrow enters. The double circle is state $2$. The upper $b$ edge goes to $2$ and the lower one returns to $1$. The $a$ loops keep the state unchanged.
:::

:::question Convert the two-state automaton {#l7-q-t3-3a}
From Tutorial 3, Question 3a. Convert the finite automaton in {{fig:l7-t3-3a-source}} to a regular expression.
:::

:::solution
**Given.** The start is $1$, the accepting state is $2$, each state loops on $a$, and $b$ swaps them.

**Find.** A regular expression for the accepted language.

**Method.** Add a fresh start and finish with $\varepsilon$ edges. When removing a state, replace each route through it by its incoming label, starred loop and outgoing label.

1. Remove $1$. The fresh start reaches $2$ with $a^*b$. State $2$ already has its $a$ loop and now gains the loop $ba^*b$ that visits $1$ and comes back.
2. Remove $2$. From the fresh start, take $a^*b$, then any sequence of $a$ and $ba^*b$ loops, then take the empty move to the fresh finish.
3. $ababb$ visits $1,1,2,2,1,2$ and matches $ab$, $a$, $bb$. On $abb$ the run visits $1,1,2,1$. The expression can use $ab$ but has an unpaired $b$ left.

**Check.** A direct run changes states exactly once per $b$, so acceptance requires an odd count. The expression introduces one $b$ and then whole pairs of $b$s with any intervening $a$s.

**Answer.** $a^*b(a+ba^*b)^*$.
:::

{{fig:l7-t3-3b-source}} shows the drawing supplied with the question.

:::diagram l7-t3-3b-source
Three-state automaton from Tutorial 3, Question 3b.
:::

:::explain
Start at the double circle $1$. Both letters on the top arrow go to $2$. The two $b$ arrows link $2$ and the other double circle $3$. The diagonal $a$ points back into $1$.
:::

:::question Convert the three-state automaton {#l7-q-t3-3b}
From Tutorial 3, Question 3b. Convert the finite automaton in {{fig:l7-t3-3b-source}} to a regular expression.
:::

:::solution
**Given.** Start at accepting state $1$. The other accepting state is $3$. State $1$ sends both letters to $2$, state $2$ loops on $a$ and sends $b$ to $3$, and state $3$ sends $a$ to $1$ and $b$ to $2$.

**Find.** The equivalent regular expression.

**Method.** Add new start and finish states, then remove $2$, $3$ and $1$ in that order.

1. The new start enters $1$ on $\varepsilon$, and $1$ and $3$ each have an $\varepsilon$ edge to the new finish. Removing $2$ creates $D=(a+b)a^*b$ from $1$ to $3$, and $E=ba^*b$ as a loop at $3$.
2. Removing $3$ gives $1$ a loop $DE^*a$. From $1$ to the new finish, keep the existing $\varepsilon$ and add $DE^*$, since the accepting run may stop at $3$.
3. Removing $1$ yields $(DE^*a)^*(\varepsilon+DE^*)$. On $baab$ the run visits $1,2,2,2,3$, matching $D$ with no further loops. On $aa$ the run visits $1,2,2$ and rejects. The expression has no nonempty branch made entirely of $a$s.

**Check.** Split a run at returns to state $1$. Every nonempty return must first reach $3$ by $D$, take zero or more excursions $E$ and then use the $a$ edge to $1$. The last segment may be empty or end at $3$ after $DE^*$.

**Answer.** $(DE^*a)^*(\varepsilon+DE^*)$, where $D=(a+b)a^*b$ and $E=ba^*b$.
:::

:::question DFA constructions for two block expressions {#l7-q-rq-a1}
From Practice Questions on Regular Languages, first list, Question 1. Make deterministic finite-state machines for (i) $(aba+aabaa)^*$ and (ii) $(ab)^*(aab)^*$.
:::

:::solution
**Given.** The alphabet is $\{a,b\}$. The first machine reads any sequence of the two whole blocks. The second must finish its $ab$ phase before reading any $aab$ block.

**Find.** One complete deterministic finite automaton for each expression.

**Method.** Remember the unfinished block and, in the second construction, the phase.

1. For (i), let $E$ be a complete-block boundary. The states $A,AB,AA,AAB,AABA$ record the valid prefixes $a,ab,aa,aab,aaba$ of a new block. On the letter completing $aba$ or $aabaa$ return to $E$. Send any other extension to the looping rejecting state $X$.
2. For (ii), use $E$ before any $aab$ and $F$ after at least one $aab$, both at complete-block boundaries. Use $A$ and $B$ to remember one $a$ from $E$ and $F$, respectively. If a second $a$ arrives, both go to $T$ because just one $b$ is now needed to finish an $aab$. Only $A$ may finish a short $ab$ block. The state $X$ handles a failed match.

**(a) Transition table and runs.**

| State | $a$ | $b$ |
| :- | :- | :- |
| $E$ (start and accept) | $A$ | $X$ |
| $A$ | $AA$ | $AB$ |
| $AB$ | $E$ | $X$ |
| $AA$ | $X$ | $AAB$ |
| $AAB$ | $AABA$ | $X$ |
| $AABA$ | $E$ | $X$ |
| $X$ | $X$ | $X$ |

The runs start at $E$. The first $a$ of $abaaabaa$ takes its run to $A$. Each next row shows the symbol read and the state it reaches.

| Step | $abaaabaa$ (accept) | $abaaaba$ (reject) |
| :- | :- | :- |
| 0 | Start at $E$ | Start at $E$ |
| 1 | $a$ to $A$ | $a$ to $A$ |
| 2 | $b$ to $AB$ | $b$ to $AB$ |
| 3 | $a$ to $E$ | $a$ to $E$ |
| 4 | $a$ to $A$ | $a$ to $A$ |
| 5 | $a$ to $AA$ | $a$ to $AA$ |
| 6 | $b$ to $AAB$ | $b$ to $AAB$ |
| 7 | $a$ to $AABA$ | $a$ to $AABA$ |
| 8 | $a$ to $E$ | Finished |

**(b) Transition table and runs.**

| State | $a$ | $b$ |
| :- | :- | :- |
| $E$ (start and accept) | $A$ | $X$ |
| $A$ | $T$ | $E$ |
| $T$ | $X$ | $F$ |
| $F$ (accept) | $B$ | $X$ |
| $B$ | $T$ | $X$ |
| $X$ | $X$ | $X$ |

The runs start at $E$. The first $a$ of $abaab$ takes its run to $A$. Each next row shows the symbol read and the state it reaches.

| Step | $abaab$ (accept) | $aabab$ (reject) |
| :- | :- | :- |
| 0 | Start at $E$ | Start at $E$ |
| 1 | $a$ to $A$ | $a$ to $A$ |
| 2 | $b$ to $E$ | $a$ to $T$ |
| 3 | $a$ to $A$ | $b$ to $F$ |
| 4 | $a$ to $T$ | $a$ to $B$ |
| 5 | $b$ to $F$ | $b$ to $X$ |

**Check.** For (i), $abaaabaa$ partitions as $aba$ then $aabaa$. In $abaaaba$ the remaining four letters after the first forced block are $aaba$, an incomplete block. For (ii), $abaab$ splits as $ab$ then $aab$. In $aabab$ the $aab$ is forced first, leaving an $ab$ that cannot occur in the second phase.

**Answer.** The tables give a seven-state DFA for (i) and a six-state DFA for (ii).
:::

:::question DFA for nonempty b runs and a final choice {#l7-q-rq-a10}
From Practice Questions on Regular Languages, first list, Question 10. Make a DFA for $r=(bb^*a)^*bb^*(a+b)b^*$.
:::

:::solution
**Given.** The repeated term consists of nonempty $b$ runs followed by $a$. The last part requires a nonempty $b$ run, a choice of $a$ or $b$, then any number of $b$s.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** A word with an $a$ can use its last $a$ for the final choice. A word without an $a$ needs at least two $b$s.

1. Start in $S$. The first symbol must be $b$, taking the machine to $B$, where a second letter is required. If that letter is $a$, go to $A$. If it is $b$, go to $C$.
2. State $A$ records a valid word ending in $a$. Another $a$ would have no intervening $b$, so it goes to the rejecting sink $X$. A $b$ goes to $C$.
3. State $C$ records a valid word ending in $b$ that either contains an $a$ or has at least two $b$s. An additional $b$ preserves that fact. An $a$ can now be the final choice, so it goes to $A$.

| State | $a$ | $b$ |
| :- | :- | :- |
| $S$ (start) | $X$ | $B$ |
| $B$ | $A$ | $C$ |
| $C$ (accept) | $A$ | $C$ |
| $A$ (accept) | $X$ | $C$ |
| $X$ | $X$ | $X$ |

The runs start at $S$. The first $b$ of $bab$ takes its run to $B$. Each next row shows the symbol read and the state it reaches.

| Step | $bab$ (accept) | $bbbaa$ (reject) |
| :- | :- | :- |
| 0 | Start at $S$ | Start at $S$ |
| 1 | $b$ to $B$ | $b$ to $B$ |
| 2 | $a$ to $A$ | $b$ to $C$ |
| 3 | $b$ to $C$ | $b$ to $C$ |
| 4 | Finished | $a$ to $A$ |
| 5 | Finished | $a$ to $X$ |

**Check.** $bab$ takes an empty repeated prefix, then $b$, the choice $a$, and a trailing $b$. In $bbbaa$ the $a$s are adjacent. They cannot both be included because even when the last $a$ is the final choice, it still needs a nonempty $b$ run before it.

**Answer.** The five-state table gives the DFA, with acceptance at $A$ and $C$.
:::

{{fig:l7-rq-b2-source}} shows the drawing supplied with the question.

:::diagram l7-rq-b2-source
Five-state NFA from the second list, Question 2.
:::

:::explain
Start at $S$ and follow the straight $0$ arrows through $P$ to the double circle $F$. From $P$, trace the upper branch through $Q$ and $R$ and the lower curved arrow back to $P$. Each of those three edges permits either bit.
:::

:::question Zeros separated along a branch {#l7-q-rq-b2}
From Practice Questions on Regular Languages, second list, Question 2. For the NFA over $\{0,1\}$ in {{fig:l7-rq-b2-source}}, give a one-sentence description of the accepted language and a regular expression for it.
:::

:::solution
**Given.** The picture has an arbitrary-prefix loop, a $0$ edge into the three-edge cycle, a $0$ edge out to acceptance, and an arbitrary-suffix loop at acceptance.

**Find.** A one-sentence description and a regular expression.

**Method.** Read an accepting path in order, grouping the labels consumed during each return to the middle state.

1. Let $U=0+1$. Read any prefix by $U^*$ and take the first $0$ to the middle state.
2. Each full circuit back to that middle state reads three symbols, independently chosen, so all circuits together give $(UUU)^*$. Take the outgoing $0$ to the accepting state, then take any tail by $U^*$.
3. On $01110$ the accepting path uses the first $0$ to reach $P$, the circuit $111$ through $Q,R,P$, and the last $0$ to reach $F$.
4. For $010$, keep all live states. Start in $\{S\}$. The first $0$ leaves $\{S,P\}$, as it can continue the prefix or guess the first zero. The $1$ gives $\{S,Q\}$. The last $0$ gives $\{S,P,R\}$, with no $F$.

**Check.** Number positions starting at 1. In $01110$ the zeros are at 1 and 5, a distance of 4, which is $1\bmod3$. In $010$ the distance is 2, so there is no qualifying pair.

**Answer.** The NFA accepts binary words with two zeros separated by a multiple of three intervening symbols. The expression is $U^*0(UUU)^*0U^*$.
:::

{{fig:l7-rq-b10-source}} shows the drawing supplied with the question.

:::diagram l7-rq-b10-source
Marble toy with its three initial lever positions.
:::

:::explain
Start at the downward arrow entering pipe $A$. The top lever $l_1$ sends the marble to one lower lever. From $l_2$ the routes end at $B$ or $C$. From $l_3$ they end at $C$ or $D$. Each short blue segment gives the initial slope of its lever.
:::

:::question The marble toy {#l7-q-rq-b10}
From Practice Questions on Regular Languages, second list, Question 10. A marble entering pipe $A$ encounters levers $l_1,l_2,l_3$ as shown in {{fig:l7-rq-b10-source}}. Each lever sends the marble left or right and flips when used so that its next marble goes the opposite way. The figure shows the initial positions. Model the toy as a DFA over $\{0\}$ where input $0$ drops one marble. Accept when the last marble exits at $C$. For example, $0$ rejects and $000$ accepts.

- **(a)** Draw its state transition diagram and explain the states.
- **(b)** Describe the language accepted.
- **(c)** Write a regular expression for the language.
:::

:::solution
**Given.** Pipe $A$ sends each marble through $l_1$ and then through exactly one lower lever. The initial slopes in the picture send the first visit to each lever left.

**Find.** A DFA, a language description, and a regular expression.

**Method.** Follow the output and updated lever directions until the configuration repeats. Use $L,R$ for where a lever sends its next marble.

**(a) State diagram.** Name the states by the number of marbles dropped modulo 4. Read the directions in lever order $l_1,l_2,l_3$.

| State | Next directions | Route on $0$ | Next state |
| :- | :- | :- | :- |
| $S_0$ (start) | $LLL$ | left, left, out $B$ | $S_1$ |
| $S_1$ | $RRL$ | right, left, out $C$ | $S_2$ |
| $S_2$ (accept) | $LRR$ | left, right, out $C$ | $S_3$ |
| $S_3$ (accept) | $RLR$ | right, right, out $D$ | $S_0$ |

1. The fourth row restores the initial directions. At the start there is no last marble, so $S_0$ rejects both at length zero and after any complete group.
2. The run on $000$ visits $S_0,S_1,S_2,S_3$ and accepts. The input $0$ reaches $S_1$ and rejects.

**(b) Language.**

1. At each new group of four marbles there are two exits at $C$, on the second and third drops. Thus the accepted lengths have residues 2 and 3 modulo 4.

**(c) Expression.**

1. Consume any number of complete groups of $0000$, then use $00$ or $000$ to stop at one of those exits.

**Check.** The root alternates left and right. The odd-numbered drops toggle $l_2$ and the even-numbered drops toggle $l_3$. The left branch contributes $C$ on every second odd drop and the right branch contributes $C$ on every first even drop. This gives residues 3 and 2, respectively.

**Answer.** (a) The four-state cycle in the table and diagram. (b) Lengths $2$ or $3\bmod4$. (c) $(0000)^*(00+000)$.
:::

{{fig:l7-rq-b10-dfa}} draws the state transitions used in the solution.

:::diagram l7-rq-b10-dfa
DFA for the sequence of marbles in the toy.
:::

:::explain
Start at $S_0$. The three straight $0$ arrows reach $S_1,S_2,S_3$ in order, and the curved $0$ arrow returns to $S_0$. The double circles are $S_2$ and $S_3$.
:::

{{fig:l7-rq-b16-source}} shows the drawing supplied with the question.

:::diagram l7-rq-b16-source
DFA for state elimination in the second list, Question 16.
:::

:::explain
Start at the double circle $q_0$. Follow the two $a$ edges through $q_1$ to $q_2$. From any of the three states, locate its $b$ edge and see that it leads to $q_0$.
:::

:::question Eliminate states in a DFA {#l7-q-rq-b16}
From Practice Questions on Regular Languages, second list, Question 16. Convert the DFA in {{fig:l7-rq-b16-source}} to a regular expression using state elimination.
:::

:::solution
**Given.** State $q_0$ is both initial and accepting. Its $a$ edge goes to $q_1$ and its $b$ edge loops. State $q_1$ goes to $q_2$ on $a$ and returns to $q_0$ on $b$. State $q_2$ loops on $a$ and returns to $q_0$ on $b$.

**Find.** An expression obtained by eliminating the original states.

**Method.** Add a new start and final state joined to $q_0$ by $\varepsilon$ edges. Remove $q_2,q_1,q_0$ in order.

1. Remove $q_2$. Its incoming $a$, loop $a$, and outgoing $b$ add $aa^*b$ to the old $b$ edge from $q_1$ to $q_0$.
2. Remove $q_1$. It has no loop. The route from $q_0$ through $q_1$ and back contributes $a(b+aa^*b)$ to the existing $b$ loop.
3. Remove $q_0$ by starring the combined loop between the two empty edges. This gives $(b+a(b+aa^*b))^*$.
4. On $aabb$ the states are $q_0,q_1,q_2,q_0,q_0$ and the expression reads $aab$ then $b$. On $ba$ the states are $q_0,q_0,q_1$ and the final $a$ cannot complete any block.

**Check.** The empty word ends in $q_0$. For a nonempty run, every $b$ returns to $q_0$ and every $a$ ends in $q_1$ or $q_2$. Thus the accepted nonempty words are exactly those ending in $b$. The expression can partition any such word immediately after each $b$.

**Answer.** $(b+a(b+aa^*b))^*$.
:::

:::question Equations for languages accepted from each state {#l7-q-rq-b17}
From Practice Questions on Regular Languages, second list, Question 17. Let $A=(Q,\Sigma,\Delta,F)$ be an NFA. For each $p\in Q$, take the union of $\{a\}\cdot x_q$ over letter transitions $q\in\Delta(p,a)$, adding $\{\varepsilon\}$ if $p\in F$. Let $(\mathrm{Eq})$ set $x_p$ equal to that result. Show that $(\mathrm{Eq})$ has the unique solution $x_p=L_p$, where $L_p=\{w\in\Sigma^*\mid p\xrightarrow{w}f\text{ for some } f\in F\}$.
:::

:::solution
**Given.** Use an NFA without $\varepsilon$ transitions, as implied by the stated equations. Each move consumes one symbol $a\in\Sigma$. The sheet's union uses $a$ without an explicit range. It must range over all $a\in\Sigma$ as well as $q\in\Delta(p,a)$ for the equation to describe all paths.

**Find.** Existence and uniqueness of the stated solution.

**Method.** Split any nonempty accepted word at its first letter. For uniqueness, induct on the word length.

1. An empty path accepts from $p$ exactly if $p\in F$. This supplies the equation's empty word term.
2. A nonempty word $aw$ accepts from $p$ if and only if some first move on $a$ goes to a $q$ from which $w$ accepts. This is precisely the union term, so $L_p$ satisfies every equation.
3. Suppose $(X_p)_{p\in Q}$ is any solution. At length zero, the union cannot contribute because all terms begin with a letter. Therefore $\varepsilon\in X_p$ exactly when $\varepsilon\in L_p$. Assume equality of membership at length $n$ for every state. For a word $aw$ of length $n+1$, membership in $X_p$ means $w\in X_q$ for some $q\in\Delta(p,a)$. By induction this is $w\in L_q$, equivalent to $aw\in L_p$. Thus the two families agree for all lengths.

**Check.** Use this one-state NFA over $\{a,b\}$.

| State | $a$ | $b$ |
| :- | :- | :- |
| $p$ (start and accept) | $\{p\}$ | $\emptyset$ |

Direct path enumeration gives $\varepsilon,a,aa,\ldots$. Reading $aa$ takes two loops and ends within the accepting set. Reading $b$ leaves no live state. Algebra gives the same result: $X_p=\{\varepsilon\}\cup aX_p$ expands to $a^*$. If a $b$ loop were added, the equation would also need the term $bX_p$.

**Answer.** The only family satisfying $(\mathrm{Eq})$ is $x_p=L_p$ for every $p\in Q$.
:::

{{fig:l7-rq-b18-source}} shows the drawing supplied with the question.

:::diagram l7-rq-b18-source
Automaton with two accepting states from the second list, Question 18.
:::

:::explain
The start arrow enters $A$. The double circles are $B$ and $D$. Look at both $b$ arrows at $D$: the loop stays at $D$ and the upward edge goes to $B$.
:::

:::question Determinism and an expression from the diagram {#l7-q-rq-b18}
From Practice Questions on Regular Languages, second list, Question 18. Is the finite automaton in {{fig:l7-rq-b18-source}} deterministic? Use a standard method to construct a regular expression for its language.
:::

:::solution
**Given.** Start at $A$ and accept at $B,D$. In particular $D$ has two choices on $b$: stay at $D$ or go to $B$.

**Find.** The determinism verdict and a regular expression.

**Method.** Eliminate $C$, $A$, then $D$, leaving a single accepting vertex $B$ between the new start and finish.

1. Before starting, add an $\varepsilon$ edge from the new start to $A$, and one to the new finish from each of $B,D$. At $D$, the two $b$ moves mean the machine is nondeterministic.
2. Removing $C$ adds $da$ from $B$ to $A$ and $dc$ from $B$ to $D$. Combine $da$ with the existing $c$ edge from $B$ to $A$.
3. Removing $A$ gives the new start an edge $a+b$ into $B$. It adds $(c+da)(a+b)$ as a loop on $B$.
4. Removing $D$ adds $dcb^*b$ to the loops on $B$. It also adds $dcb^*$ to the edge from $B$ to the finish, alongside $\varepsilon$.
5. Remove $B$. The resulting expression uses the entry, any number of the combined loops, and then the exit. For $adcb$, live sets are $\{A\}$, $\{B\}$, $\{C\}$, $\{D\}$, $\{B,D\}$, so it accepts. For $adcba$, the next $a$ has no move from either live state, so it rejects.

**Check.** Reading from the original diagram, a return to $B$ travels via $A$ on $c(a+b)$, via $C,A$ on $da(a+b)$, or via $C,D$ on $dcb^*b$. A run that does not return can finish at $B$ immediately or at $D$ after $dcb^*$. These are precisely the choices in the result.

**Answer.** **Nondeterministic**, with expression $(a+b)((c+da)(a+b)+dcb^*b)^*(\varepsilon+dcb^*)$.
:::

:::question DFA for paired a symbols {#l7-q-rq-c22}
From Practice Questions on Regular Languages, third list, Question 22. Construct a DFA for $(b+ab^*ab^*)^*$.
:::

:::solution
**Given.** A repeated piece either has no $a$ or has two $a$s, with flexible numbers of $b$s.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** Use states for even and odd numbers of $a$s.

1. Every piece preserves even parity when complete. Conversely, pair consecutive $a$s by their order in the word. Assign the $b$s between those two letters to the first star, and take any unassigned $b$s as singleton pieces. This covers every word with even $a$ count.
2. In state $E$ the count is even and in $O$ it is odd. Each $a$ flips the state, and a $b$ leaves the state unchanged.

| State | $a$ | $b$ |
| :- | :- | :- |
| $E$ (start and accept) | $O$ | $E$ |
| $O$ | $E$ | $O$ |

The runs start at $E$. The first $b$ of $baba$ takes its run to $E$. Each next row shows the symbol read and the state it reaches.

| Step | $baba$ (accept) | $abbb$ (reject) |
| :- | :- | :- |
| 0 | Start at $E$ | Start at $E$ |
| 1 | $b$ to $E$ | $a$ to $O$ |
| 2 | $a$ to $O$ | $b$ to $O$ |
| 3 | $b$ to $O$ | $b$ to $O$ |
| 4 | $a$ to $E$ | $b$ to $O$ |

**Check.** The word $baba$ groups as $b$, then $aba$. The word $abbb$ has only one $a$, so it cannot use the paired part.

**Answer.** The table gives the two-state even-count DFA.
:::

:::question DFA for a contained ab {#l7-q-rq-c23}
From Practice Questions on Regular Languages, third list, Question 23. Construct a DFA for $(a+b)^*ab(a+b)^*$.
:::

:::solution
**Given.** The factors before and after $ab$ are unrestricted.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** Remember whether an $a$ is ready to begin the required occurrence, and keep success once achieved.

1. Start in $S$ with no stored $a$. On $a$ enter $A$. If another $a$ arrives in $A$, keep the more recent $a$ as a possible start.
2. A $b$ from $A$ completes the required substring and enters $F$. Both letters preserve $F$ because the earlier occurrence remains in the input.

| State | $a$ | $b$ |
| :- | :- | :- |
| $S$ (start) | $A$ | $S$ |
| $A$ | $A$ | $F$ |
| $F$ (accept) | $F$ | $F$ |

The runs start at $S$. The first $b$ of $baabb$ takes its run to $S$. Each next row shows the symbol read and the state it reaches.

| Step | $baabb$ (accept) | $bbaa$ (reject) |
| :- | :- | :- |
| 0 | Start at $S$ | Start at $S$ |
| 1 | $b$ to $S$ | $b$ to $S$ |
| 2 | $a$ to $A$ | $b$ to $S$ |
| 3 | $a$ to $A$ | $a$ to $A$ |
| 4 | $b$ to $F$ | $a$ to $A$ |
| 5 | $b$ to $F$ | Finished |

**Check.** Scan the actual adjacent pairs. In $baabb$, positions 3 and 4 form $ab$. In $bbaa$, the pairs are $bb,ba,aa$.

**Answer.** The displayed DFA accepts when it has entered $F$.
:::

:::question DFA for nested zero pairs {#l7-q-rq-c24}
From Practice Questions on Regular Languages, third list, Question 24. Construct a DFA for $(0+1(01^*0)^*1)^*$.
:::

:::solution
**Given.** An outer piece is a singleton $0$ or a part starting and ending with $1$ that can contain $01^*0$ pieces.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** Track the current level in the expression as the next symbol arrives.

1. Let $E$ mark a boundary between outer pieces. A $0$ can be an entire piece, while a $1$ opens a larger piece and enters $O$.
2. At $O$, a $1$ closes the outer piece. A $0$ opens an inner pair and enters $I$. In $I$, ones belong to $1^*$, while the next $0$ closes that inner pair and returns to $O$.
3. Only $E$ can finish a word, because both types of piece must be closed.

| State | $0$ | $1$ |
| :- | :- | :- |
| $E$ (start and accept) | $E$ | $O$ |
| $O$ | $I$ | $E$ |
| $I$ | $O$ | $I$ |

The runs start at $E$. The first $1$ of $10101$ takes its run to $O$. Each next row shows the symbol read and the state it reaches.

| Step | $10101$ (accept) | $1011$ (reject) |
| :- | :- | :- |
| 0 | Start at $E$ | Start at $E$ |
| 1 | $1$ to $O$ | $1$ to $O$ |
| 2 | $0$ to $I$ | $0$ to $I$ |
| 3 | $1$ to $I$ | $1$ to $I$ |
| 4 | $0$ to $O$ | $1$ to $I$ |
| 5 | $1$ to $E$ | Finished |

**Check.** In $10101$ the outer ones enclose the single inner piece $010$. In $1011$ the inner piece has opened on $0$ and never gets its second zero.

**Answer.** The displayed three-state DFA accepts at an outer-piece boundary.
:::

:::question DFA for two prescribed a symbols {#l7-q-rq-c25}
From Practice Questions on Regular Languages, third list, Question 25. Construct a DFA for $b^*ab^*ab^*$.
:::

:::solution
**Given.** The three runs of $b$s can be empty. There are two literal $a$s.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** Count the literal $a$s until the required total is exceeded.

1. States $C_0,C_1,C_2$ record the count of $a$s. Reading $b$ keeps the count, while reading $a$ advances it.
2. A third $a$ enters $X$, a rejecting state that loops on both symbols. Accept at $C_2$, because a trailing $b$ run need not contain any letters.

| State | $a$ | $b$ |
| :- | :- | :- |
| $C_0$ (start) | $C_1$ | $C_0$ |
| $C_1$ | $C_2$ | $C_1$ |
| $C_2$ (accept) | $X$ | $C_2$ |
| $X$ | $X$ | $X$ |

The runs start at $C_0$. The first $b$ of $babab$ takes its run to $C_0$. Each next row shows the symbol read and the state it reaches.

| Step | $babab$ (accept) | $aaba$ (reject) |
| :- | :- | :- |
| 0 | Start at $C_0$ | Start at $C_0$ |
| 1 | $b$ to $C_0$ | $a$ to $C_1$ |
| 2 | $a$ to $C_1$ | $a$ to $C_2$ |
| 3 | $b$ to $C_1$ | $b$ to $C_2$ |
| 4 | $a$ to $C_2$ | $a$ to $X$ |
| 5 | $b$ to $C_2$ | Finished |

**Check.** Cut $babab$ at its two $a$s to obtain three $b$ runs, each of length one. The word $aaba$ has three $a$s and cannot fit the two literal positions.

**Answer.** The displayed DFA accepts exactly at count two.
:::

:::question DFA for a union with different tails {#l7-q-rq-c26}
From Practice Questions on Regular Languages, third list, Question 26. Construct a DFA for $b^*aa(a+b)^*+b^*ab^*aa(a+b^*)$.
:::

:::solution
**Given.** The first term allows any tail after the first two adjacent $a$s. The second term allows an additional first $a$, a $b$ run, an $aa$ pair and then either one $a$ or a run of $b$s.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** Track the common prefix and retain the second branch only where the first branch has failed.

1. State $S$ reads the leading $b$s. After the first $a$, state $A$ goes on $a$ to $Y$, a permanently accepting state by the first term. On $b$, go to $M$, recording that the second branch must supply a later $aa$.
2. In $M$, further $b$s stay in that middle run. The next $a$ enters $N$ and must be followed immediately by $a$ to reach $P$. A $b$ from $N$ fails because the second term has no place for it.
3. From $P$, accept the empty $b$ run or enter $U$ on $b$ for a nonempty one. Alternatively, enter $T$ on $a$ to finish the single-letter tail. From $T$ any next letter fails. From $U$ only $b$ can continue. All failures lead to the looping sink $X$.

| State | $a$ | $b$ |
| :- | :- | :- |
| $S$ (start) | $A$ | $S$ |
| $A$ | $Y$ | $M$ |
| $M$ | $N$ | $M$ |
| $N$ | $P$ | $X$ |
| $P$ (accept) | $T$ | $U$ |
| $T$ (accept) | $X$ | $X$ |
| $U$ (accept) | $X$ | $U$ |
| $Y$ (accept) | $Y$ | $Y$ |
| $X$ | $X$ | $X$ |

The runs start at $S$. The first $a$ of $abaab$ takes its run to $A$. Each next row shows the symbol read and the state it reaches.

| Step | $abaab$ (accept) | $abaaba$ (reject) |
| :- | :- | :- |
| 0 | Start at $S$ | Start at $S$ |
| 1 | $a$ to $A$ | $a$ to $A$ |
| 2 | $b$ to $M$ | $b$ to $M$ |
| 3 | $a$ to $N$ | $a$ to $N$ |
| 4 | $a$ to $P$ | $a$ to $P$ |
| 5 | $b$ to $U$ | $b$ to $U$ |
| 6 | Finished | $a$ to $X$ |

**Check.** In $abaab$ the leading $a$, middle $b$, $aa$ and final $b$ give the second branch. The first two $a$s in $abaaba$ are separated, which rules out the first branch. After the required later $aa$, the tail is $ba$, which is neither a single $a$ nor a run of $b$s.

**Answer.** The displayed DFA accepts in states $P,T,U,Y$.
:::

:::question DFA for two letters then any tail {#l7-q-rq-c27}
From Practice Questions on Regular Languages, third list, Question 27. Construct a DFA for $(a+b)(a+b)(a+b)^*$.
:::

:::solution
**Given.** Two symbols are required. The remaining factor can be empty or contain any letters.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** Count how many of the two required symbols have been read.

1. Use $Z$ before reading a symbol and $O$ after one symbol. Either input advances the count by one.
2. At $F$, both required positions are filled. Both symbols loop there because the final factor permits an arbitrary tail.

| State | $a$ | $b$ |
| :- | :- | :- |
| $Z$ (start) | $O$ | $O$ |
| $O$ | $F$ | $F$ |
| $F$ (accept) | $F$ | $F$ |

The runs start at $Z$. The first $a$ of $aba$ takes its run to $O$. Each next row shows the symbol read and the state it reaches.

| Step | $aba$ (accept) | $b$ (reject) |
| :- | :- | :- |
| 0 | Start at $Z$ | Start at $Z$ |
| 1 | $a$ to $O$ | $b$ to $O$ |
| 2 | $b$ to $F$ | Finished |
| 3 | $a$ to $F$ | Finished |

**Check.** For $aba$, assign $a$ and $b$ to the first two factors and the final $a$ to the star. For $b$ there is no symbol available to fill the second required factor.

**Answer.** The table gives the three-state DFA.
:::

:::question DFA for pairs and a final letter {#l7-q-rq-c28}
From Practice Questions on Regular Languages, third list, Question 28. Construct a DFA for $((a+b)(a+b))^*(a+b)$.
:::

:::solution
**Given.** The first part reads arbitrary pairs. One arbitrary letter follows them.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** Track whether a symbol is unmatched when reading in pairs from the left.

1. The initial state $E$ has no unmatched symbol. Any symbol creates a single unmatched letter and goes to $O$.
2. From $O$ either symbol completes a pair and returns to $E$. Accept at $O$ since its unmatched letter can serve as the final factor.

| State | $a$ | $b$ |
| :- | :- | :- |
| $E$ (start) | $O$ | $O$ |
| $O$ (accept) | $E$ | $E$ |

The runs start at $E$. The first $b$ of $bab$ takes its run to $O$. Each next row shows the symbol read and the state it reaches.

| Step | $bab$ (accept) | $bbbb$ (reject) |
| :- | :- | :- |
| 0 | Start at $E$ | Start at $E$ |
| 1 | $b$ to $O$ | $b$ to $O$ |
| 2 | $a$ to $E$ | $b$ to $E$ |
| 3 | $b$ to $O$ | $b$ to $O$ |
| 4 | Finished | $b$ to $E$ |

**Check.** The length $3$ of $bab$ is $2+1$, so its last letter can follow one pair. The length $4$ of $bbbb$ cannot equal a sum of pairs plus one.

**Answer.** The displayed DFA accepts precisely odd lengths.
:::

:::question DFA for the suffix abba {#l7-q-rq-c29}
From Practice Questions on Regular Languages, third list, Question 29. Construct a DFA for $(a+b)^*abba$.
:::

:::solution
**Given.** The last four letters must be $abba$. Earlier letters are unrestricted.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** Remember the longest suffix read so far that is also a prefix of $abba$.

1. Label the states by the stored prefix $P_0=\varepsilon$, $P_1=a$, $P_2=ab$, $P_3=abb$, $P_4=abba$. Start in $P_0$ and accept in $P_4$.
2. Append the new symbol to the stored prefix and retain its longest qualifying tail. A longer candidate cannot have been lost earlier: its prefix before the new symbol would have been a suffix before reading that symbol.
3. For example, appending $a$ to $ab$ gives $aba$, whose qualifying tail is $a$. Appending $b$ to $abba$ gives $abbab$, whose qualifying tail is $ab$. The full table includes these fallback moves.

| State | $a$ | $b$ |
| :- | :- | :- |
| $P_0$ (start) | $P_1$ | $P_0$ |
| $P_1$ | $P_1$ | $P_2$ |
| $P_2$ | $P_1$ | $P_3$ |
| $P_3$ | $P_4$ | $P_0$ |
| $P_4$ (accept) | $P_1$ | $P_2$ |

The runs start at $P_0$. The first $a$ of $aabba$ takes its run to $P_1$. Each next row shows the symbol read and the state it reaches.

| Step | $aabba$ (accept) | $abbab$ (reject) |
| :- | :- | :- |
| 0 | Start at $P_0$ | Start at $P_0$ |
| 1 | $a$ to $P_1$ | $a$ to $P_1$ |
| 2 | $a$ to $P_1$ | $b$ to $P_2$ |
| 3 | $b$ to $P_2$ | $b$ to $P_3$ |
| 4 | $b$ to $P_3$ | $a$ to $P_4$ |
| 5 | $a$ to $P_4$ | $b$ to $P_2$ |

**Check.** Inspect the final four symbols directly. They are $abba$ in $aabba$ and $bbab$ in $abbab$. In particular a completed occurrence can be lost by an extra symbol at the end.

**Answer.** The displayed DFA has five suffix states.
:::

:::question DFA for the suffix 0011 {#l7-q-rq-c30}
From Practice Questions on Regular Languages, third list, Question 30. Construct a DFA for $(0+1)^*0011$.
:::

:::solution
**Given.** The last four input symbols must be $0011$.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** Retain the longest suffix that matches an initial segment of the desired ending.

1. Use $P_0,P_1,P_2,P_3,P_4$ for stored fragments $\varepsilon,0,00,001,0011$, respectively. Each new bit extends the stored fragment or leaves a shorter qualifying suffix.
2. Extra zeros in state $P_2$ leave the last two bits equal to $00$. In state $P_3$, an extra zero leaves just one trailing 0 because the previous bit was 1. From $P_4$, a further $1$ leaves no prefix of $0011$ at the end except the empty one.
3. Accept precisely in $P_4$, when the full ending is present.

| State | $0$ | $1$ |
| :- | :- | :- |
| $P_0$ (start) | $P_1$ | $P_0$ |
| $P_1$ | $P_2$ | $P_0$ |
| $P_2$ | $P_2$ | $P_3$ |
| $P_3$ | $P_1$ | $P_4$ |
| $P_4$ (accept) | $P_1$ | $P_0$ |

The runs start at $P_0$. The first $0$ of $00011$ takes its run to $P_1$. Each next row shows the symbol read and the state it reaches.

| Step | $00011$ (accept) | $00110$ (reject) |
| :- | :- | :- |
| 0 | Start at $P_0$ | Start at $P_0$ |
| 1 | $0$ to $P_1$ | $0$ to $P_1$ |
| 2 | $0$ to $P_2$ | $0$ to $P_2$ |
| 3 | $0$ to $P_2$ | $1$ to $P_3$ |
| 4 | $1$ to $P_3$ | $1$ to $P_4$ |
| 5 | $1$ to $P_4$ | $0$ to $P_1$ |

**Check.** Inspect the trailing windows independently. The word $00011$ ends in $0011$, and $00110$ ends in $0110$.

**Answer.** The displayed DFA accepts at $P_4$.
:::

{{fig:l7-rq-c31-source}} shows the drawing supplied with the question.

:::diagram l7-rq-c31-source
Automaton from the third list, Question 31.
:::

:::explain
Start at $A$ and follow its $a$ arrow to $B$ or its $b$ arrow to $C$. Find an $a$ loop at each of the two double circles. The source leaves out their $b$ transitions.
:::

:::question Expression for a first split {#l7-q-rq-c31}
From Practice Questions on Regular Languages, third list, Question 31. Construct a regular expression from the DFA in {{fig:l7-rq-c31-source}}.
:::

:::solution
**Given.** The initial $A$ goes to accepting $B$ on $a$ or accepting $C$ on $b$. Both destinations loop on $a$.

**Find.** The accepted regular expression.

**Method.** List the alternatives for the initial edge and append the available loops.

1. From $A$ one must leave on $a$ or $b$ before accepting. From either destination, any additional symbols have to be $a$s.
2. Hence the branches contribute $aa^*$ and $ba^*$. The diagram omits $b$ moves at $B,C$. For a complete DFA send those moves to a rejecting state that loops on both letters.
3. On $baa$, the run visits $A,C,C,C$ and accepts. On $ab$, it goes $A,B$ and then to the rejecting state.

**Check.** In the completed DFA a word is accepted if it is nonempty and contains no $b$ past the first position, which is exactly the constraint of the two branches.

**Answer.** $(a+b)a^*$.
:::

{{fig:l7-rq-c32-source}} shows the drawing supplied with the question.

:::diagram l7-rq-c32-source
Automaton from the third list, Question 32.
:::

:::explain
Start at the double circle $A$. The outer $a$ and $b$ arrows from $A$ lead to $B$ and $C$, respectively. Each can return directly to $A$. The extra $b$ edge rises from $C$ to $B$.
:::

:::question Expression for returns to A {#l7-q-rq-c32}
From Practice Questions on Regular Languages, third list, Question 32. Construct a regular expression from the DFA in {{fig:l7-rq-c32-source}}.
:::

:::solution
**Given.** State $A$ is initial and accepting. It goes to $B$ on $a$ and to $C$ on $b$. State $B$ returns to $A$ on $b$. State $C$ goes to $A$ on $a$ or $B$ on $b$.

**Find.** The regular expression.

**Method.** Break an accepting run into segments between consecutive visits to $A$.

1. If a segment leaves on $a$, it reaches $B$ and returns on $b$, giving $ab$. The missing $a$ move at $B$ can be sent to a rejecting sink.
2. If a segment leaves on $b$, it reaches $C$. Returning directly uses $a$ and gives $ba$. Passing through $B$ uses $b$ and requires a final $b$, giving $bbb$.
3. Permit any sequence of these segments, including the empty sequence. On $bbbab$, states are $A,C,B,A,B,A$, accepting. On $abb$, the states are $A,B,A,C$, which ends unfinished.

**Check.** Eliminating $C$ adds $ba$ to the loop on $A$ and $bb$ alongside $a$ on the edge to $B$. Removing $B$ then adds $(a+bb)b$, which yields the same three loop labels on $A$.

**Answer.** $(ab+ba+bbb)^*$.
:::

{{fig:l7-rq-c33-source}} shows the drawing supplied with the question.

:::diagram l7-rq-c33-source
DFA from the third list, Question 33.
:::

:::explain
Start at $A$ and follow the chain to $B$ on $a$, then to $C$ on $b$. These three double circles have loops on $b,a,b$, respectively. Find the $a$ edge leaving $C$ for the rejecting circle $D$.
:::

:::question Expression for three accepted phases {#l7-q-rq-c33}
From Practice Questions on Regular Languages, third list, Question 33. Construct a regular expression from the DFA in {{fig:l7-rq-c33-source}}.
:::

:::solution
**Given.** Start in $A$. States $A,B,C$ accept, and $D$ rejects. The forward edges are $A$ to $B$ on $a$, $B$ to $C$ on $b$, and $C$ to $D$ on $a$.

**Find.** A regular expression for the language.

**Method.** Write the label of every path that finishes before the rejecting state, using the loop at each visited state.

1. Ending at $A$ gives $b^*$. Entering $B$ and ending there gives $b^*aa^*$.
2. Entering $C$ gives $b^*aa^*bb^*$. On a later $a$, the machine enters $D$ and can never accept.
3. Combine the three choices and allow zero repetitions when two phases coincide. On $baab$, the states are $A,A,B,B,C$, accepting. On $aba$, they are $A,B,C,D$, rejecting.

**Check.** Directly, entering $D$ takes an $a$ after a $b$ that followed an earlier $a$. Thus accepted words have at most one nonempty run of $a$s, with $b$s allowed before or after it.

**Answer.** $b^*a^*b^*$.
:::

{{fig:l7-rq-c34-source}} shows the drawing supplied with the question.

:::diagram l7-rq-c34-source
Automaton from the third list, Question 34.
:::

:::explain
Follow $a$ from $q_1$ to $q_2$. The upper branch reaches $q_4$ on $b$, the middle reaches $q_3$ on $c$, and the lower reaches $q_5$ on $d$. Each endpoint is a double circle.
:::

:::question One branching step after a {#l7-q-rq-c34}
From Practice Questions on Regular Languages, third list, Question 34. Construct a regular expression from the DFA in {{fig:l7-rq-c34-source}}.
:::

:::solution
**Given.** State $q_1$ is initial. It goes on $a$ to $q_2$, which reaches the accepting states $q_4,q_3,q_5$ on $b,c,d$, respectively.

**Find.** The regular expression.

**Method.** Trace all routes from $q_1$ into any accepting state.

1. The first symbol has to be $a$, which goes to $q_2$. The second must be $b,c$ or $d$. There are no outgoing edges shown at the three accepting states.
2. For a complete DFA, treat missing moves as transitions to a looping rejecting sink. Then $ac$ follows $q_1,q_2,q_3$, while $aca$ continues to the sink and rejects.
3. The accepting route labels are $ab,ac,ad$. Factor the common $a$.

**Check.** State elimination removes the three final states first, so the edge from $q_2$ to a fresh finish collects $b+c+d$. Removing $q_2$ prefixes its $a$ edge to that union.

**Answer.** $a(b+c+d)$.
:::

{{fig:l7-rq-c35-source}} shows the drawing supplied with the question.

:::diagram l7-rq-c35-source
Automaton from the third list, Question 35.
:::

:::explain
Start at $A$ and follow the top edge labelled $a$ into the double circle $C$. Both downward edges enter $B$. At $B$ the loop lets either letter keep the run there.
:::

:::question A machine with a rejecting sink {#l7-q-rq-c35}
From Practice Questions on Regular Languages, third list, Question 35. Construct a regular expression from the DFA in {{fig:l7-rq-c35-source}}.
:::

:::solution
**Given.** Start at $A$ and accept at $C$. Taking $b$ from $A$, or $a$ from $C$, goes to $B$, which loops on both $a$ and $b$.

**Find.** The accepted regular expression.

**Method.** Discard paths entering $B$ because they cannot lead to acceptance.

1. The sole edge into $C$ is the $a$ edge from $A$. Once in $C$, a further $a$ goes to $B$. The missing $b$ edge from $C$ can be completed by also sending it to $B$.
2. The run on $a$ visits $A,C$, so it accepts. The run on $aa$ visits $A,C,B$, so it rejects. The empty word ends at $A$ and rejects.

**Check.** In state elimination, $B$ creates no route to the final vertex because no edge leaves $B$ for any other state. The $a$ from $A$ to $C$ followed by the empty exit from $C$ is the only remaining route.

**Answer.** $a$.
:::

:::question DFA for positive repetitions of a or ba {#l7-q-rq-d2}
From Practice Questions on Regular Languages, fourth list, Question 2. Draw a DFA for $(a+ba)(a+ba)^*$.
:::

:::solution
**Given.** Every complete piece is $a$ or $ba$. At least one piece is required.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** Use a boundary state and a waiting state for an unfinished $ba$.

1. Start in $S$. An $a$ completes a first piece and goes to $G$. A $b$ starts a piece and goes to $P$.
2. From $G$, an $a$ completes another piece and stays at $G$. A $b$ begins a new $ba$ piece and enters $P$. From $P$, an $a$ completes that piece while a $b$ goes to the rejecting sink $X$.
3. Accept at $G$, because a whole piece has finished.

| State | $a$ | $b$ |
| :- | :- | :- |
| $S$ (start) | $G$ | $P$ |
| $G$ (accept) | $G$ | $P$ |
| $P$ | $G$ | $X$ |
| $X$ | $X$ | $X$ |

The runs start at $S$. The first $b$ of $baba$ takes its run to $P$. Each next row shows the symbol read and the state it reaches.

| Step | $baba$ (accept) | $bab$ (reject) |
| :- | :- | :- |
| 0 | Start at $S$ | Start at $S$ |
| 1 | $b$ to $P$ | $b$ to $P$ |
| 2 | $a$ to $G$ | $a$ to $G$ |
| 3 | $b$ to $P$ | $b$ to $P$ |
| 4 | $a$ to $G$ | Finished |

**Check.** Read $baba$ as $ba$ and $ba$. The word $bab$ ends in a $b$ that cannot be a complete piece.

**Answer.** The table and diagram specify the DFA, with $G$ as the sole accepting state.
:::

{{fig:l7-rq-d2-dfa}} draws the state transitions used in the solution.

:::diagram l7-rq-d2-dfa
DFA for one or more pieces a or ba.
:::

:::explain
Start at $S$. Find the two $b$ edges into $P$, one from $S$ and one from the double circle $G$. From $P$ an $a$ goes back to $G$, and a $b$ enters the looping state $X$.
:::

:::question DFA for ordered letter runs {#l7-q-rq-d3}
From Practice Questions on Regular Languages, fourth list, Question 3. Draw a DFA for $a^*b^*$.
:::

:::solution
**Given.** The $a$ phase is followed by the $b$ phase. Either phase can have length zero.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** Move irreversibly to the $b$ phase on the first $b$.

1. Start in $A$, where $a$ can repeat. A $b$ moves to $B$, where $b$ can repeat.
2. An $a$ from $B$ breaks the order and enters the permanent rejecting state $X$. Both $A$ and $B$ accept because either star may finish immediately.

| State | $a$ | $b$ |
| :- | :- | :- |
| $A$ (start and accept) | $A$ | $B$ |
| $B$ (accept) | $X$ | $B$ |
| $X$ | $X$ | $X$ |

The runs start at $A$. The first $a$ of $aab$ takes its run to $A$. Each next row shows the symbol read and the state it reaches.

| Step | $aab$ (accept) | $aba$ (reject) |
| :- | :- | :- |
| 0 | Start at $A$ | Start at $A$ |
| 1 | $a$ to $A$ | $a$ to $A$ |
| 2 | $a$ to $A$ | $b$ to $B$ |
| 3 | $b$ to $B$ | $a$ to $X$ |

**Check.** In $aab$ the split after the second $a$ gives two valid constant-letter blocks. In $aba$, cutting before the middle $b$ leaves $ba$, and cutting after it leaves a first block that contains $b$.

**Answer.** The table and diagram give the DFA with accepting states $A,B$.
:::

{{fig:l7-rq-d3-dfa}} draws the state transitions used in the solution.

:::diagram l7-rq-d3-dfa
DFA for a run of a symbols followed by a run of b symbols.
:::

:::explain
Start at $A$ and follow its $a$ loop for the first run of letters. The $b$ edge leads to the second double circle $B$. Find the $a$ arrow from $B$ into the looping state $X$.
:::

:::question DFA for three alternatives {#l7-q-rq-d6}
From Practice Questions on Regular Languages, fourth list, Question 6. Draw a DFA for $(ab)^*+(a+ab^*)^*+(a+ab)^*b^*(a+b)^*$.
:::

:::solution
**Given.** The third alternative ends in $(a+b)^*$. Each factor before that star permits zero repetitions.

**Find.** A complete deterministic finite automaton for the given expression.

**Method.** Find which words can use the third alternative alone.

1. In $(a+ab)^*b^*(a+b)^*$ choose zero repetitions in each of the first two factors. Any input can now be assigned entirely to the last factor.
2. Every alternative produces words over $\{a,b\}$. Thus the union equals $\{a,b\}^*$ and no word over the alphabet can serve as a rejected trace.
3. Use one accepting state $S$ with both letters looping.

| State | $a$ | $b$ |
| :- | :- | :- |
| $S$ (start and accept) | $S$ | $S$ |

The runs start at $S$. The first $a$ of $abba$ takes its run to $S$. Each next row shows the symbol read and the state it reaches.

| Step | $abba$ (accept) |
| :- | :- |
| 0 | Start at $S$ |
| 1 | $a$ to $S$ |
| 2 | $b$ to $S$ |
| 3 | $b$ to $S$ |
| 4 | $a$ to $S$ |

**Check.** The empty word also matches the third branch using zero repetitions throughout. For a nonempty word such as $abba$, choose the four successive letter alternatives $a,b,b,a$ in the last star.

**Answer.** A single start and accepting state with loops on both letters recognizes the expression.
:::

{{fig:l7-rq-d6-dfa}} draws the state transitions used in the solution.

:::diagram l7-rq-d6-dfa
One-state DFA for all words over a and b.
:::

:::explain
Start at the double circle $S$. Follow the single loop on either $a$ or $b$. Even after reading another symbol the run has no other circle it can reach, so it stays accepting.
:::

:::question A language equation with the unknown on the left {#l7-q-rq-d17}
From Practice Questions on Regular Languages, fourth list, Question 17. Let $P,Q,R$ be regular expressions over $\Sigma$. If $P$ does not contain the empty string, the equation $R=Q+RP$ has a unique solution as a language. Find it.
:::

:::solution
**Given.** The equation compares denoted languages. The unknown $R$ occurs to the left of the factor $P$. Every word of $P$ has positive length.

**Find.** A regular expression for the unique solution.

**Method.** Each use of the $RP$ branch adds a word of $P$ at the right. Peeling off such a word strictly reduces the length.

1. The language of $QP^*$ satisfies the equation. Substituting it into the right side gives $Q+QP^*P$. The first term has no $P$ factors and the second has at least one. Together they are $QP^*$.
2. In any solution, a word of $R$ is in $Q$ or admits a split into a shorter word of $R$ followed by a word of $P$. Repeating the argument must finish because the length decreases at each split. The first piece then lies in $Q$ and the peeled pieces are put back at its right. Thus any solution is contained in $QP^*$.
3. Conversely, $Q$ is contained in any solution. Inductively appending a word of $P$ to a word of a solution stays in that solution by the $RP$ branch. This gives all of $QP^*$.
4. With $Q=a$ and $P=b$, the input $abb$ is $a$ followed by two factors $b$. The word $ba$ does not start with $a$ and cannot be generated.

**Check.** On this sample, the equation forces $a$ at length 1 and recursively removes a final $b$ from every longer accepted word. This produces $ab^*$. In particular, it includes the passing word $abb$ and excludes $ba$.

**Answer.** $R=QP^*$ as a language.
:::

## Quick Revision: Regular Expressions and Finite Automata {slides:none} {#l7-rev-equivalence}

:::recap Expression to NFA {#l7-rev-re-nfa}
| Expression | NFA | Where |
| :- | :- | :- |
| $\emptyset$ | one ==non-accepting== state | [Base cases](#l7-base-cases) |
| $\varepsilon$ | one ==accepting== state | [Base cases](#l7-base-cases) |
| $R_1 \cup R_2$ | new start with ==$\varepsilon$ moves to both== | [Union](#l7-union) |
| $R_1R_2$ | $\varepsilon$ from ==accept states of $N_1$ to start of $N_2$== | [Concatenation](#l7-concatenation) |
| $R^*$ | new ==accepting start==, $\varepsilon$ from accept states back to the old start | [Star](#l7-star) |

- $(ab \cup a)^*$ needs ==8== states; $(a \cup b)^*aba$ needs ==12==. [Examples](#l7-example-abua)
:::

:::recap DFA to expression {#l7-rev-elimination}
- A GNFA labels arrows with ==regular expressions==; its start has ==no incoming== arrows and its single accept state ==no outgoing== ones. [GNFA](#l7-special-form)
- Ripping a state gives the label ==$r_1 \cup r_2r_4^*r_3$== for every pair (in, out). [Rip](#l7-rip)
- A GNFA has $k \ge 2$ states; elimination stops at ==$k = 2$==. [Stages](#l7-stages)
- Odd number of 1s: ==$0^*1(0 \cup 10^*1)^*$==. [Example](#l7-example-odd)
- The order of elimination changes ==the expression, not the language==. [Question](#q:l7-q-order)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| generalized nondeterministic finite automaton | GNFA; GNFAs; generalized NFA | #l7-gnfa | An NFA whose arrows are labelled with regular expressions; it moves along an arrow by reading a block of input that matches the label. |
| special form | | #l7-special-form | The shape of a GNFA used for elimination: a start state with no incoming arrows and one accept state, different from the start, with no outgoing arrows. |
| state elimination | ripping; rip | #l7-state-elimination | Converting a GNFA to a regular expression by removing its inner states one at a time and relabelling the arrows around each. |
| base case | base cases | #l7-base-cases | The NFAs for the smallest regular expressions: $\emptyset$, $\varepsilon$ and a single symbol. |
| Expression to automaton | | | hide |
| Automaton to expression | | | hide |
| Case 1: $R = \emptyset$. | | | hide |
| A unique accept state. | | | hide |
| A start state with no incoming arrows. | | | hide |
:::
