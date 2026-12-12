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
