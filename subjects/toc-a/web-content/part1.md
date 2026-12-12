# Computation and Finite Automata {slides:L1-1} {#l1-computation-and-finite-automata}

This course asks what machines can compute, and what they cannot. It starts with the simplest machine worth studying. That machine reads its input once, from left to right, and remembers only which of a fixed number of states it is in. It is the **finite automaton**. This chapter defines it exactly, builds several of them, and ends with the mathematical tools the later chapters lean on.

## What Computation Means {slides:L1-4} {#l1-introduction}

You already compute every day: multiplying two numbers by hand, or finding a word in a dictionary by opening it near the right letter. In each case you follow fixed steps that always lead to the answer.

[Slide 4](#slide:L1-4) defines **computation** as a well-defined, step-by-step method to solve a problem. It gives those two examples: the multiplication of two numbers, and searching for a word in a dictionary. A **computational device** is anything that carries out such steps: a calculator, a computer, a phone, or pen and paper. The slide says the course **studies such devices by the resources they use**. For example, a pocket calculator has a fixed, small memory. A computer program can ask for more memory as the input grows, so the two can solve different problems.

{slides:L1-5}

[Slide 5](#slide:L1-5) states the plan of the course:

- **Introduce mathematical models** that capture all such devices by their basic property, and study the models instead of real machines. A model leaves out the wires and keeps only what matters, such as how much the device can remember.
- **Study the power and the limitations of these models**: which problems each one can solve.
- **How do we come up with a solution?** That is the question of algorithms.
- **What can be computed? Are there problems that cannot be computed?** Page C of these notes answers yes: some problems have no algorithm at all.

## Finite Automata, Informally {slides:L1-6} {#l1-fa-informal}

The first model has the least memory possible: it keeps only its current state. [Slide 6](#slide:L1-6) introduces it.

- **Automata** is the plural of **automaton**.
- Informally, a finite automaton is **a model made of a set of states and the moves between them**. A **state** is one situation the machine can be in; a move takes it from one state to another when something happens.
- **The states are finite in number and do not depend on the size of the input.** A machine with 4 states has 4 states whether it reads 3 symbols or 3 million. This is the "finite" in the name, and it is the model's limit: it cannot count higher than its number of states allows.

### Two Machines from Daily Life {slides:L1-7} {#l1-switch-fan}

Many household devices already behave like finite automata. Their state names are plain words: OFF and ON for a switch, and the fan speeds LOW, MEDIUM and HIGH. [Slide 7](#slide:L1-7) draws two of them, and {{fig:l1-switch-fan}} redraws both.

:::diagram l1-switch-fan
Two state machines from Slide 7: an electric switch with states OFF and ON, and a fan regulator with states OFF, LOW, MEDIUM and HIGH, turned clockwise (C) or anticlockwise (A).
:::

:::explain
On the left, the switch has two circles, OFF and ON, and one PUSH arrow each way: every push flips the state. On the right, the regulator's four states sit on a ring. The blue arrows, labelled C for a clockwise turn, go OFF to LOW to MEDIUM to HIGH and back to OFF. The amber arrows, labelled A for an anticlockwise turn, go the other way round. Find the state you reach from OFF by one anticlockwise turn.
:::

The **electric switch** has two states, OFF and ON. The only event is PUSH, and it swaps the state: OFF goes to ON and ON goes to OFF. After 3 pushes from OFF the switch is ON, and after 4 it is OFF again. The switch only "remembers" whether the number of pushes is odd or even.

The **fan regulator** has four states, named by fan speed: OFF, LOW, MEDIUM and HIGH. It has two events: a clockwise turn C and an anticlockwise turn A. Clockwise steps forward around the ring OFF, LOW, MEDIUM, HIGH and back to OFF; anticlockwise steps back. Starting from OFF, the turns C, C, A lead OFF to LOW, LOW to MEDIUM, MEDIUM back to LOW: the fan ends on LOW.

### Example: Binary Numbers Divisible by 4 {slides:L1-8} {#l1-div4}

A finite automaton can also answer a yes-or-no question about an input string. The machines from here on are deterministic finite automata (DFAs), defined exactly below. [Slide 8](#slide:L1-8) checks whether a binary number is divisible by 4, the language $L = \{x \mid x \text{ is a binary number divisible by } 4\}$.

The idea: a binary number is divisible by 4 exactly when its last two bits are 00. The reason is that $4 = 2^2$, and every higher bit stands for a multiple of 4. So the machine only needs to remember the last two bits read. It has one state per pair, 00, 01, 10 and 11. On reading a new bit, it drops the older of its two bits and appends the new one. {{fig:l1-div4}} redraws it.

:::diagram l1-div4
The DFA of Slide 8 for binary numbers divisible by 4: four states named by the last two bits read, start and accept state 00.
:::

:::explain
The state 00 at the top left has the start arrow and a double circle. It is where the machine starts, and it is the one accepting state. Each arrow is labelled with the bit read. Read every arrow as "keep the newer bit, append the new one". From 01 the bit 1 leads to 11, and the bit 0 leads to 10. Find the two arrows that enter 00.
:::

{pin:l1-div4}

**Given.** The DFA of {{fig:l1-div4}}: start and accept state 00; the move from state $xy$ on bit $c$ goes to state $yc$. The inputs are $1100$, the number 12, and $110$, the number 6.

**Find.** Whether each input is accepted.

**Method.** Start in 00, follow one arrow per bit, and accept if the last state is 00.

| Bit read | State before | State after | Why |
| :-: | :-: | :-: | :- |
| 1 | 00 | 01 | last two bits are now 0, 1 |
| 1 | 01 | 11 | last two bits 1, 1 |
| 0 | 11 | 10 | last two bits 1, 0 |
| 0 | 10 | 00 | last two bits 0, 0 |

On $1100$ the machine ends in 00, so it accepts. On $110$ it stops after the first three rows, in state 10, which is not accepting, so it rejects.

**Check.** Compute the numbers: $1100$ is $8 + 4 = 12$ and $12 = 3 \times 4$; $110$ is $4 + 2 = 6$, and $6 = 4 + 2$ leaves remainder 2. So 12 is divisible by 4 and 6 is not, matching the two runs.

**Answer.** The DFA **accepts** $1100$ and **rejects** $110$.

The start state 00 is accepting, so the empty string is accepted too. The machine reads the empty input as the number 0, which is divisible by 4. The slide makes this choice without saying so.

:::widget fa-run preset=l1-div4 input=1100 step=0
Step through 1100 and say the last two bits before each move; the lit state should always match them. Then try 110.
:::

## Basic Notation {slides:L1-9} {#l1-basic-notation}

To define a machine exactly we need exact words for its input. [Slide 9](#slide:L1-9) gives them.

- An **alphabet** is a finite, non-empty set of **symbols**. It is usually written with the Greek letter $\Sigma$, sigma, or $\Gamma$, gamma. Examples: $\{0, 1\}$ and $\{a, b, \dots, z\}$.
- A **string** over $\Sigma$ is a finite sequence of symbols from $\Sigma$, for example $0110$ over $\{0, 1\}$.
- The **empty string** is the string with no symbols at all. It is written $\varepsilon$ (epsilon). Later slides of this course sometimes print it with the glyph $\in$; that glyph means $\varepsilon$ there, never "is a member of".
- The **length** of a string is its number of symbols, written $|w|$. For example $|0110| = 4$ and $|\varepsilon| = 0$.

{slides:L1-10}

[Slide 10](#slide:L1-10) builds sets of strings from these.

- $\Sigma^i$ is the set of all strings over $\Sigma$ of length $i$. Over $\Sigma = \{0, 1\}$: $\Sigma^0 = \{\varepsilon\}$, $\Sigma^1 = \{0, 1\}$, $\Sigma^2 = \{00, 01, 10, 11\}$.
- $\Sigma^*$ is the set of **all** strings over $\Sigma$, of every length, $\varepsilon$ included:
$$
\Sigma^* = \bigcup_{i \ge 0} \Sigma^i = \Sigma^0 \cup \Sigma^1 \cup \Sigma^2 \cup \cdots
$$
- $\Sigma^+$ is the set of all **non-empty** strings: the same union, starting at $i = 1$, so $\Sigma^+ = \Sigma^* \setminus \{\varepsilon\}$.
- A **language** over $\Sigma$ is any set of strings from $\Sigma^*$, that is, any $L \subseteq \Sigma^*$. It may be finite, such as $\{01, 10\}$, empty, or infinite; the slide notes that $L$ can be $\Sigma^*$ itself.

Over $\{0, 1\}$, $\Sigma^i$ has $2^i$ strings, since each of the $i$ positions holds one of 2 symbols: $\Sigma^2$ has $2 \times 2 = 4$ strings, as listed. The section on infinite sets below proves this for every $i$.

## Deterministic Finite Automata {slides:L1-11} {#l1-dfa-formal-definition}

The divisible-by-4 machine was described in words and a picture. To prove things about such machines, we need a definition with exact parts.

[Slide 11](#slide:L1-11) defines a **deterministic finite automaton** (DFA) as a **5-tuple** $(Q, \Sigma, \delta, q_0, F)$:

| Part | What it is |
| :- | :- |
| $Q$ | a finite set of **states** |
| $\Sigma$ | the **input alphabet** |
| $\delta$ | the **transition function** $\delta : Q \times \Sigma \to Q$ |
| $q_0 \in Q$ | the **start state** |
| $F \subseteq Q$ | the set of **accept states** (also called final states) |

The transition function takes a pair (state, symbol) and gives one state: $\delta(q, a) = q'$ means "in state $q$, on reading $a$, go to $q'$". The notation $Q \times \Sigma$ is the set of all such pairs.

The slide's example has $Q = \{P, Q\}$, $\Sigma = \{a, b\}$, start state $P$ and $F = \{Q\}$. The slide uses the letter $Q$ both for the set of states and for one state, so these notes say "state $Q$" for the state. Its four moves, as a **transition table** with one row per state and one column per symbol:

| State | on a | on b |
| :- | :- | :- |
| $\to P$ | $P$ | $Q$ |
| state $Q$ (accept) | $P$ | $Q$ |

{{fig:l1-pq-dfa}} draws it.

:::diagram l1-pq-dfa
The DFA of Slide 11: states $P$ (start) and $Q$ (accept); every $a$ leads to $P$ and every $b$ leads to $Q$.
:::

:::explain
$P$ has the start arrow; $Q$ has the double circle, so it is the accept state. Each state has a loop: $a$ on $P$, $b$ on $Q$. The arrow from $P$ to $Q$ is labelled $b$ and the arrow back is labelled $a$. Find where the machine is after reading any string whose last symbol is $b$.
:::

Every $b$ sends the machine to $Q$ and every $a$ to $P$, whatever the state. So after a non-empty string the state is decided by its last symbol, and this DFA accepts exactly the strings that end in $b$. On $abb$ it goes $P \to P \to Q \to Q$ and accepts; on $aba$ it goes $P \to P \to Q \to P$ and rejects.

### Determinism {slides:L1-12} {#l1-determinism}

"Deterministic" means the machine never has a choice. [Slide 12](#slide:L1-12) writes the move as $\delta(q, a) \Rightarrow q'$, in these notes $\delta(q, a) = q'$. For each pair of a state and an input symbol, the model **goes to a unique state**. So **once a string is fixed, the automaton has a unique walk** from the start state, one state per symbol read. If the last state of that walk is an accept state, the string is accepted; otherwise it is rejected.

Because $\delta$ is a function on all of $Q \times \Sigma$, a DFA has exactly one move for every state and every symbol. The transition table of Slide 11's machine has no empty cell. A machine with a missing move, or with two moves for one pair, is not a DFA. The next chapter's nondeterministic automata allow both.

### Acceptance and the Language of a DFA {slides:L1-13} {#l1-acceptance}

Now we can say what a DFA does with a whole set of strings. [Slide 13](#slide:L1-13) defines:

- A DFA $M = (Q, \Sigma, \delta, q_0, F)$ **accepts a string** $w$ if, starting in $q_0$ and reading $w$, it ends in an accept state.
- $M$ **accepts a language** $L \subseteq \Sigma^*$ if it accepts every string in $L$ **and no more**: no string outside $L$. This $L$ is written $L(M)$, and we also say **$M$ recognizes $L$**.

"And no more" matters: the DFA of Slide 11 accepts every string of $\{b, ab\}$, but it does not recognize $\{b, ab\}$, because it also accepts $bb$. It recognizes the strings ending in $b$.

{slides:L1-14}

[Slide 14](#slide:L1-14) adds three observations.

- **For one language there can be many DFAs**, in fact **infinitely many**. Adding a state that no arrow ever enters changes the machine but not its language, and this can be done again and again.
- **Every DFA accepts exactly one language**: given the machine, each string has one walk, so it is either in $L(M)$ or not.

### Computation as a Sequence of States {slides:L1-15} {#l1-computation}

The phrase "the walk ends in an accept state" can be written with indices, which proofs need. [Slide 15](#slide:L1-15): let $M = (Q, \Sigma, \delta, q_0, F)$ and $w = a_1a_2 \cdots a_n$ with each $a_i \in \Sigma$. Then $M$ **accepts** $w$ if there exists a sequence of states $r_0, r_1, \dots, r_n$ with

1. $r_0 = q_0$, the **initial condition**: the walk starts at the start state;
2. $r_i = \delta(r_{i-1}, a_i)$ for every $i = 1, 2, \dots, n$, the **transition condition**: each state is the move from the one before on the next symbol;
3. $r_n \in F$, the **acceptance condition**: the walk ends in an accept state.

The slide prints condition 3 as "$r_n = F$". That is an erratum: $F$ is a set of states and $r_n$ is one state, so the condition is $r_n \in F$. The slide also notes that the **$r_i$ need not be distinct**: the walk may visit a state many times. In the run of $1100$ above, $n = 4$ and the sequence is $r_0, \dots, r_4 = 00, 01, 11, 10, 00$, which visits 00 twice; $r_4 = 00 \in F$, so $1100$ is accepted.

Here $\exists$ means "there exists" and $\forall$ "for all", as the slide writes them.

### Regular Languages {slides:L1-17} {#l1-regular-languages}

The languages that finite automata can recognize get their own name. [Slide 17](#slide:L1-17) restates that $M$ accepts $L$ when $L = \{w \in \Sigma^* \mid M \text{ accepts } w\}$, and defines: a language $L$ is **regular** if there is a DFA $M$ with $L = L(M)$.

So the strings ending in $b$ and the binary numbers divisible by 4 are regular languages. The slide adds that **not every language is regular**: $\{a^nb^n \mid n \ge 1\}$ is not. The intuition is the finite memory. To check that the b's match the a's, the machine would have to remember how many a's it read, and that number has no bound. [Part 8](#l11-non-regular-languages) proves it.

## Designing DFAs {slides:L1-16} {#l1-designing-dfas}

Designing a DFA means deciding what the machine must remember about the part of the string read so far. Then make one state for each thing it could need to remember. The slides write that meaning beside each state; these notes do the same.

### Begins and Ends with the Same Symbol {#l1-same-ends}

[Slide 16](#slide:L1-16) designs a DFA for $L_1 = \{w \in \{0, 1\}^* \mid w \text{ begins and ends with the same symbol}\}$. The machine must remember the first symbol, which never changes, and the last symbol, which changes with every step. That is $2 \times 2 = 4$ situations, plus a start state before anything is read: 5 states.

| State | What it remembers |
| :- | :- |
| $q_0$ | nothing read yet (the empty string) |
| $q_1$ | began with 0, ends with 0 |
| $q_2$ | began with 1, ends with 1 |
| $q_3$ | began with 0, ends with 1 |
| $q_4$ | began with 1, ends with 0 |

{{fig:l1-same-ends}} redraws the machine.

:::diagram l1-same-ends
The DFA of Slide 16 for strings that begin and end with the same symbol: the upper branch for strings starting with 0, the lower for strings starting with 1.
:::

:::explain
From the start state $q_0$, a first 0 leads up to $q_1$ and a first 1 down to $q_2$. No arrow ever returns to $q_0$, and the two branches never meet. In the upper branch the last symbol decides the state: 0 leads to $q_1$, 1 to $q_3$. The lower branch mirrors it with $q_2$ and $q_4$. The double circles mark $q_0$, $q_1$ and $q_2$, as on the slide. Find the state reached by $10$.
:::

The accepting states are $q_1$ and $q_2$, where first and last symbols agree. The slide also draws $q_0$ with a double circle, so its machine accepts the empty string. "Begins and ends with the same symbol" says nothing clear about a string with no symbols, and the slide chooses to accept it. These notes follow the slide's drawing.

On $0110$ the walk is $q_0 \to q_1 \to q_3 \to q_3 \to q_1$: it ends in $q_1$, so the string is accepted (it begins and ends with 0). On $011$ it is $q_0 \to q_1 \to q_3 \to q_3$, ending in $q_3$: rejected.

:::widget fa-run preset=l1-same-ends input=0110 step=0
Step through 0110 and say, before each move, which branch the machine is in and what the last symbol was.
:::

### Binary Numbers Divisible by 3 {slides:L1-18} {#l1-div3}

Divisibility by 3 cannot be read off the last few bits, so the machine must keep a running remainder. [Slide 18](#slide:L1-18) designs a DFA for $L_3 = \{w \in \{0, 1\}^* \mid w \text{, read as a binary number, is divisible by } 3\}$.

The key fact: appending a bit $b$ to a binary number $x$ gives the number $2x + b$. So if $x$ leaves remainder $r$ when divided by 3, the new number leaves the remainder of $2r + b$. The machine keeps only $r$, which is 0, 1 or 2: three states, $q_r$ for remainder $r$. (The slide's third state line reads "$q_0$: ... $\equiv 2$"; it is $q_2$.)

The six moves, each from the rule new remainder $= (2r + b) \bmod 3$:

| State $q_r$ | on 0: $2r + 0$ | on 1: $2r + 1$ |
| :- | :- | :- |
| $\to q_0$ (accept) | $0$, so $q_0$ | $1$, so $q_1$ |
| $q_1$ | $2$, so $q_2$ | $3$, remainder 0, so $q_0$ |
| $q_2$ | $4$, remainder 1, so $q_1$ | $5$, remainder 2, so $q_2$ |

The slide's picture has an error: it labels the arrow from $q_1$ back to $q_0$ with 0. Then $q_1$ has two moves on 0 (to $q_0$ and to $q_2$) and none on 1, so the drawing is not a DFA. From remainder 1, appending 1 gives $2 \times 1 = 2$ and $2 + 1 = 3$, remainder 0, so the corrected move is $\delta(q_1, 1) = q_0$. {{fig:l1-div3}} draws the corrected machine.

:::diagram l1-div3
The DFA of Slide 18 for binary numbers divisible by 3, corrected: the arrow from $q_1$ to $q_0$ is labelled 1, not 0.
:::

:::explain
The three states stand for the remainders 0, 1 and 2. $q_0$ has the start arrow and the double circle. The corrected arrow from $q_1$ back to $q_0$ is red, labelled 1. Every state now has exactly one arrow on 0 and one on 1. Find the arrows between $q_1$ and $q_2$: both are labelled 0.
:::

{pin:l1-div3}

Keep {{fig:l1-div3}} in view for the two runs below.

**Given.** The corrected DFA. The inputs are $110$, the number 6, and $111$, the number 7.

**Find.** The walk on each input, and the answer.

**Method.** From $q_r$ on bit $b$, go to $q_{(2r + b) \bmod 3}$.

| Input | Bit | $2r$ | $2r + b$ | State after | Why |
| :- | :-: | :- | :- | :-: | :- |
| $110$ | 1 | $2 \times 0 = 0$ | $0 + 1 = 1$ | $q_1$ | remainder 1 |
| $110$ | 1 | $2 \times 1 = 2$ | $2 + 1 = 3$ | $q_0$ | remainder 0, as $3 = 3 + 0$ |
| $110$ | 0 | $2 \times 0 = 0$ | $0 + 0 = 0$ | $q_0$ | remainder 0 |
| $111$ | 1 | $2 \times 0 = 0$ | $0 + 1 = 1$ | $q_1$ | remainder 1 |
| $111$ | 1 | $2 \times 1 = 2$ | $2 + 1 = 3$ | $q_0$ | remainder 0, as $3 = 3 + 0$ |
| $111$ | 1 | $2 \times 0 = 0$ | $0 + 1 = 1$ | $q_1$ | remainder 1 |

**Check.** $110$ is $4 + 2 = 6 = 2 \times 3$, remainder 0; $111$ is $4 + 2 + 1 = 7 = 2 \times 3 + 1$, remainder 1. The final states $q_0$ and $q_1$ match.

**Answer.** The DFA **accepts** $110$ and **rejects** $111$, ending in $q_1$. With the slide's mislabelled arrow, the second step of each run, $q_1$ on 1, would have no move at all.

:::widget fa-run preset=l1-mod3 input=110 step=0
Before each step, compute 2r + b in your head and predict the next state. Then run 111 and 1001.
:::

### Starts with 0 and Ends with 1 {slides:L1-19} {#l1-starts0-ends1}

Some strings are hopeless from their first symbol, and a DFA still needs a move for them. [Slide 19](#slide:L1-19) builds a DFA for the binary strings that start with 0 and end with 1, such as $01$, $001$, $011$, $010101$ and $011101$.

| State | What it remembers |
| :- | :- |
| $A$ (start) | nothing read yet |
| $B$ | started with 0, last symbol 0 |
| $C$ (accept) | started with 0, last symbol 1 |
| dump state | started with 1: can never be accepted |

{{fig:l1-starts0-ends1}} redraws it.

:::diagram l1-starts0-ends1
The DFA of Slide 19 for strings that start with 0 and end with 1: a first 1 leads to a dump state that loops on both symbols.
:::

:::explain
$A$ has the start arrow. A first 0 leads to $B$; then each 1 leads to $C$, the accepting state with the double circle, and each 0 back to $B$. A first 1 leads down to the grey dump state, whose loop is labelled 0, 1, so the machine stays there for ever. Find the walk of $0110$ and its last state.
:::

On $0101$ the walk is $A \to B \to C \to B \to C$: accepted. On $0110$ it is $A \to B \to C \to C \to B$: rejected, since it ends in 0. On $10$ it is $A \to \text{dump} \to \text{dump}$: rejected.

### No 11 as a Substring {slides:L1-20} {#l1-no11}

Here the machine must notice a forbidden pattern, and once it has seen it, never accept again. [Slide 20](#slide:L1-20) builds a DFA for $L_2 = \{w \in \{0, 1\}^* \mid w \text{ does not contain } 11\}$.

| State | What it remembers |
| :- | :- |
| $q_0$ (start, accept) | no 11 so far, and the last symbol is not 1 |
| $q_1$ (accept) | no 11 so far, and the last symbol is 1 |
| $q_2$ | 11 has appeared |

{{fig:l1-no11}} redraws it.

:::diagram l1-no11
The DFA of Slide 20 for strings with no 11: $q_0$ and $q_1$ accept, and $q_2$ is the dump state entered on a second 1 in a row.
:::

:::explain
$q_0$ has the start arrow and a double circle, and so has $q_1$. A 1 from $q_0$ leads to $q_1$, a 0 from $q_1$ leads back. A second 1 in a row, from $q_1$, leads to $q_2$, drawn grey, which loops on 0 and 1. Find the only arrow into $q_2$ from another state.
:::

On $0101$ the walk is $q_0 \to q_0 \to q_1 \to q_0 \to q_1$: accepted. On $0110$ it is $q_0 \to q_0 \to q_1 \to q_2 \to q_2$: rejected.

The slide names $q_2$ a **dump state**, also called a dead state: **a state from which the automaton cannot reach an accept state**. Once in $q_2$, every move stays in $q_2$, so no continuation of the string is accepted. The dump state of Slide 19 is another one. A dump state is what keeps a DFA complete: it gives the hopeless strings somewhere to go.

:::widget fa-run preset=l1-no11 input=0110 step=0
Run 0110 and watch for the moment the machine falls into q2. Then try 1010 and check that it never does.
:::

:::pitfall Two mistakes in designing DFAs
- **Leaving out the dump state.** For Slide 19 it is tempting to draw only $A$, $B$ and $C$ and say "a leading 1 is rejected anyway". But then $A$ has no move on 1, and the machine is not a DFA; the complement construction below then goes wrong on exactly such strings.
- **Giving a state a meaning that the arrows do not keep.** In the divisible-by-3 machine the slide's arrow $q_1 \xrightarrow{0} q_0$ breaks the meaning "remainder 1": from remainder 1, a 0 gives $2 \times 1 = 2$ and $2 + 0 = 2$, not 0. Check every arrow against the meanings of its two states.
:::

## Complement of a Language {slides:L1-21} {#l1-complement-dfa}

Once a DFA answers "is $w$ in $L$?", the opposite question costs nothing: flip the answer. [Slide 21](#slide:L1-21) makes this exact.

For $L \subseteq \Sigma^*$, the **complement** of $L$ is

$$
\overline{L} = \{x \in \Sigma^* \mid x \notin L\} = \Sigma^* - L
$$

the strings over $\Sigma$ that are not in $L$. The slide puts a bar over $L$; some later slides write $L$` for the same thing. For a DFA $M = (Q, \Sigma, \delta, q_0, F)$ recognizing $L$, the **complemented DFA**

$$
M_c = (Q, \Sigma, \delta, q_0, Q - F)
$$

is $M$ with its accepting and non-accepting states swapped, and it recognizes $\Sigma^* - L$. The reason: $M$ and $M_c$ make the same walk on every string, because they share $\delta$ and $q_0$, and the walk ends in $F$ for exactly one of them. The slide lists the five parts in the order $Q, \Sigma, q_0, \delta, Q - F$, which does not change the machine.

**Given.** The DFA for no 11 (Slide 20): $Q = \{q_0, q_1, q_2\}$, $F = \{q_0, q_1\}$.

**Find.** The complemented DFA and its language.

**Method.** Keep the states, moves and start state; replace $F$ by $Q - F$.

1. $Q - F = \{q_0, q_1, q_2\} - \{q_0, q_1\} = \{q_2\}$.
2. So $M_c$ accepts exactly the strings whose walk ends in $q_2$: the strings that contain 11.

**Check.** Take $0110$: in the original it ends in $q_2$ and is rejected; in $M_c$ the same walk ends in $q_2$, now accepting. And $0101$ ends in $q_1$, accepted by $M$, rejected by $M_c$.

**Answer.** $M_c$ has the single accept state $q_2$ and recognizes the strings **containing 11**. {{fig:l1-complement}} shows both machines.

:::diagram l1-complement
The no-11 DFA (left) and its complement (right): the same states and arrows, with accepting and non-accepting states swapped, so the complement accepts the strings containing 11.
:::

:::explain
Both machines have the same three states and the same arrows. On the left the double circles are on $q_0$ and $q_1$; on the right only $q_2$ has a double circle, shaded green. Find a string that ends in $q_1$ and say which of the two machines accepts it.
:::

The swap works only for a **complete** DFA, one with a move for every symbol from every state, which the definition of a DFA requires. Here is why. Take the Slide 19 machine with its dump state removed: then $A$ has no move on 1, and the string $1$ simply has no walk. That machine rejects $1$, and so does the swapped machine, although the complement of "starts with 0, ends with 1" contains $1$. The same goes for the nondeterministic machines of [part 2](#l4-non-determinism-in-finite-automata). Take two states, $s$ the start and $t$ the accept state, with the moves $s \xrightarrow{a} s$ and $s \xrightarrow{a} t$. The string $a$ can end in $s$ or in $t$, so it is accepted. Swapping makes $s$ accepting and $t$ not, and $a$ can still end in $s$: it is accepted again, so the swapped machine does not recognize the complement.

{slides:L1-18}

:::question Running the divisible-by-3 DFA {#l1-q-mod3-trace}
Run the corrected divisible-by-3 DFA of Slide 18 on $10101$ and on $1000$. Give the walk for each, say whether it is accepted, and check the answer by converting the numbers.
:::

:::solution
**Given.** The corrected DFA: from $q_r$ on bit $b$ go to $q_{(2r + b) \bmod 3}$; start and accept state $q_0$. Inputs $10101$ and $1000$.

**Find.** The two walks and the answers.

**Method.** Apply the rule bit by bit, and accept if the last state is $q_0$.

On $10101$ the first bit 1 gives $2 \times 0 = 0$ and $0 + 1 = 1$, so the state becomes $q_1$. The next bit 0 gives $2 \times 1 = 2$ and $2 + 0 = 2$, so it becomes $q_2$.

| Input | Step | Bit | $2r$ | $2r + b$ | State | Why |
| :- | :-: | :-: | :- | :- | :-: | :- |
| $10101$ | 1 | 1 | $2 \times 0 = 0$ | $0 + 1 = 1$ | $q_1$ | remainder 1 |
| $10101$ | 2 | 0 | $2 \times 1 = 2$ | $2 + 0 = 2$ | $q_2$ | remainder 2 |
| $10101$ | 3 | 1 | $2 \times 2 = 4$ | $4 + 1 = 5$ | $q_2$ | remainder 2, as $5 = 3 + 2$ |
| $10101$ | 4 | 0 | $2 \times 2 = 4$ | $4 + 0 = 4$ | $q_1$ | remainder 1, as $4 = 3 + 1$ |
| $10101$ | 5 | 1 | $2 \times 1 = 2$ | $2 + 1 = 3$ | $q_0$ | remainder 0, as $3 = 3 + 0$ |
| $1000$ | 1 | 1 | $2 \times 0 = 0$ | $0 + 1 = 1$ | $q_1$ | remainder 1 |
| $1000$ | 2 | 0 | $2 \times 1 = 2$ | $2 + 0 = 2$ | $q_2$ | remainder 2 |
| $1000$ | 3 | 0 | $2 \times 2 = 4$ | $4 + 0 = 4$ | $q_1$ | remainder 1, as $4 = 3 + 1$ |
| $1000$ | 4 | 0 | $2 \times 1 = 2$ | $2 + 0 = 2$ | $q_2$ | remainder 2 |

**Check.** $10101 = 16 + 4 + 1 = 21 = 7 \times 3$, remainder 0, matching $q_0$. $1000 = 8 = 2 \times 3 + 2$, remainder 2, matching $q_2$.

**Answer.** $10101$: walk $q_0, q_1, q_2, q_2, q_1, q_0$, **accepted**. $1000$: walk $q_0, q_1, q_2, q_1, q_2$, **rejected**.
:::

:::question Design a DFA for strings ending in 01 {#l1-q-design-01}
Design a DFA over $\{0, 1\}$ that accepts exactly the strings ending in $01$. Say what each state remembers, give the transition table, and run it on $1101$ and $0110$.
:::

:::solution
**Given.** $L = \{w \in \{0, 1\}^* \mid w \text{ ends in } 01\}$.

**Find.** A DFA with state meanings and table; the runs on $1101$ and $0110$.

**Method.** Remember how much of the pattern $01$ the string currently ends with: none of it, the $0$, or all of $01$.

1. **States.** $a$: the string does not end in 0 or in 01 (start). $b$: the string ends in 0. $c$: the string ends in 01 (accept).
2. **Moves.** A 0 always makes the string end in 0, so every state goes to $b$ on 0. A 1 after a 0 completes $01$, so $b$ goes to $c$ on 1. A 1 after anything else ends in $11$ or is a lone 1, so $a$ and $c$ go to $a$ on 1.

| State | on 0 | on 1 |
| :- | :- | :- |
| $\to a$ | $b$ | $a$ |
| $b$ | $b$ | $c$ |
| $c$ (accept) | $b$ | $a$ |

3. **Runs.** $1101$: $a \xrightarrow{1} a \xrightarrow{1} a \xrightarrow{0} b \xrightarrow{1} c$, accepted. $0110$: $a \xrightarrow{0} b \xrightarrow{1} c \xrightarrow{1} a \xrightarrow{0} b$, rejected.

**Check.** $1101$ ends in $01$ and $0110$ ends in $10$, matching the two answers. Every state has one move on each symbol, so the machine is a complete DFA.

**Answer.** Three states $a$, $b$, $c$ with the table of step 2 and accept state $c$; it **accepts** $1101$ and **rejects** $0110$.
:::

:::question The language of a drawn DFA {#l1-q-language}
A DFA over $\{a, b\}$ has states $s_0$, $s_1$ and $s_2$, with start $s_0$ and accept state $s_2$, with the moves $s_0 \xrightarrow{a} s_1$, $s_0 \xrightarrow{b} s_0$, $s_1 \xrightarrow{a} s_2$, $s_1 \xrightarrow{b} s_0$, and $s_2 \xrightarrow{a} s_2$, $s_2 \xrightarrow{b} s_2$. Describe its language in words, give the meaning of each state, and test your answer on $baab$ and $abab$.
:::

:::solution
**Given.** The five arrows above; accept state $s_2$.

**Find.** $L(M)$, the state meanings, and two test runs.

**Method.** Follow what makes the machine move forward ($a$) and what sends it back ($b$), and find when it reaches $s_2$.

1. From $s_0$ an $a$ moves to $s_1$; a $b$ stays. From $s_1$ a second $a$ moves to $s_2$; a $b$ goes back to $s_0$. So $s_2$ is reached exactly when two a's come in a row.
2. $s_2$ loops on both symbols, so once $aa$ has appeared the string is accepted whatever follows.
3. **Meanings.** $s_0$: no $aa$ yet, and the last symbol is not $a$. $s_1$: no $aa$ yet, and the last symbol is $a$. $s_2$: $aa$ has appeared.
4. **Language.** The strings over $\{a, b\}$ that contain $aa$ as a substring.
5. **Tests.** $baab$: $s_0 \xrightarrow{b} s_0 \xrightarrow{a} s_1 \xrightarrow{a} s_2 \xrightarrow{b} s_2$, accepted. $abab$: $s_0 \xrightarrow{a} s_1 \xrightarrow{b} s_0 \xrightarrow{a} s_1 \xrightarrow{b} s_0$, rejected.

**Check.** $baab$ contains $aa$ in positions 2 and 3; $abab$ has no two a's side by side. Both runs agree.

**Answer.** $L(M)$ is the set of strings **containing $aa$**; this machine is the complement of the no-11 machine of Slide 20 with $a$ for 1 and $b$ for 0.
:::

{slides:L1-19}

:::question The 5-tuple of Slide 19's DFA {#l1-q-five-tuple}
Write the DFA of Slide 19 (starts with 0, ends with 1) as a 5-tuple, with $\delta$ as a transition table. Name the dump state $D$. Then use the definition of Slide 15 to show that $001$ is accepted, writing out $r_0$ to $r_3$.
:::

:::solution
**Given.** The drawing of Slide 19: $A$ start, $C$ accept, the dump state $D$; arrows $A \xrightarrow{0} B$, $A \xrightarrow{1} D$, $B \xrightarrow{0} B$, $B \xrightarrow{1} C$, $C \xrightarrow{1} C$, $C \xrightarrow{0} B$, $D \xrightarrow{0, 1} D$.

**Find.** The 5-tuple, the table, and the sequence for $001$.

**Method.** Read the parts off the drawing. Then check the three conditions of Slide 15.

1. **The tuple.** $Q = \{A, B, C, D\}$, $\Sigma = \{0, 1\}$, $q_0 = A$, $F = \{C\}$, and $\delta$:

| State | on 0 | on 1 |
| :- | :- | :- |
| $\to A$ | $B$ | $D$ |
| $B$ | $B$ | $C$ |
| $C$ (accept) | $B$ | $C$ |
| $D$ | $D$ | $D$ |

2. **The sequence for $001$.** $r_0 = A$ (initial condition). $r_1 = \delta(A, 0) = B$, $r_2 = \delta(B, 0) = B$, $r_3 = \delta(B, 1) = C$ (transition condition).
3. **Acceptance.** $r_3 = C \in F$.

**Check.** The table has $4 \times 2 = 8$ cells, all filled, so $\delta$ is defined on all of $Q \times \Sigma$, as a DFA needs. And $001$ starts with 0 and ends with 1.

**Answer.** $M = (\{A, B, C, D\}, \{0, 1\}, \delta, A, \{C\})$ with the table of step 1; $001$ is accepted by the sequence $A, B, B, C$.
:::

{slides:L1-21}

:::question Complementing a machine that is missing moves {#l1-q-complement-incomplete}
A classmate draws Slide 19's machine without the dump state, so $A$ has no move on 1. Then they swap its accepting and non-accepting states to get a machine for the complement. Find a string the classmate's machine answers wrongly, and repair the construction.
:::

:::solution
**Answer.** The classmate's machine rejects $1$, but $1$ is in the complement, since it does not start with 0. The repair is to add the dump state first, making the DFA complete, and then swap: the dump state becomes accepting.

**Why.**

1. Without $D$, the string $1$ has no walk at all: in $A$, on 1, there is no move. A string with no walk is not accepted, by either machine.
2. The complement of "starts with 0 and ends with 1" contains every string that starts with 1, and $1$ is one of them. So the classmate's machine should accept $1$ and does not.
3. The swap relies on both machines making the same walk on every string, ending in an accept state for exactly one of them. A missing move breaks this: there is no walk to end anywhere.
4. With $D$ added, the walk on $1$ is $A \to D$. Swapping makes $Q - F = \{A, B, D\}$ accepting, so $1$ ends in $D$ and is accepted.
5. Check another string: $01$ walks $A \to B \to C$; $C$ is not accepting after the swap, so $01$ is rejected, correctly.

**Common wrong answer.** "Swapping accept states always complements the language." Only when every state has a move on every symbol: Slide 21's construction assumes a DFA, which by definition is complete.
:::

:::question The complement of Slide 16's machine {#l1-q-complement-same-ends}
Complement the DFA of Slide 16 (begins and ends with the same symbol). Which states accept in the complement, and is the empty string in the complement? Explain how the answer depends on the slide's choice for $q_0$.
:::

:::solution
**Given.** Slide 16's DFA with $Q = \{q_0, q_1, q_2, q_3, q_4\}$ and, as drawn, $F = \{q_0, q_1, q_2\}$.

**Find.** $Q - F$, and whether $\varepsilon$ is accepted by the complement.

**Method.** Swap: the complement accepts in $Q - F$.

1. $Q - F = \{q_0, q_1, q_2, q_3, q_4\} - \{q_0, q_1, q_2\} = \{q_3, q_4\}$.
2. So the complement accepts the strings whose walk ends in $q_3$ or $q_4$: those that begin and end with different symbols.
3. The walk on $\varepsilon$ is just $q_0$, which is not in $Q - F$. So $\varepsilon$ is **not** in the complement.
4. If $q_0$ were not accepting in the original (the other reading of "same symbol" for $\varepsilon$), then $q_0$ would be in $Q - F$, and the complement would accept $\varepsilon$.

**Check.** On $01$ the walk is $q_0 \to q_1 \to q_3$: accepted by the complement, and $01$ does begin and end with different symbols. On $010$ it is $q_0 \to q_1 \to q_3 \to q_1$: rejected, and $010$ begins and ends with 0.

**Answer.** The complement accepts in $\{q_3, q_4\}$: the strings that begin and end with different symbols. With the slide's drawing, $\varepsilon$ is **not** in the complement; it would be if $q_0$ were not accepting in the original.
:::

## Infinite Sets, Proof Techniques and Closures {slides:none} {#l1-infinite-sets-proofs-closures}

This section is not on the slides; it comes from the handout's textbook chapter, Lewis and Papadimitriou sections 1.4 to 1.6. It teaches the tools that later chapters use: the pigeonhole principle, induction, proof by contradiction, countable sets, and closures.

### The Pigeonhole Principle {#l1-pigeonhole}

If 4 letters go into 3 letterboxes, some box gets at least two letters. There is no way to spread 4 items over 3 places with at most one each. The **pigeonhole principle** says this in general: if more than $k$ items are placed in $k$ boxes, some box holds at least two items.

Here is why it matters for automata. Take a DFA with $k$ states and a string of length $k$. Its walk $r_0, r_1, \dots, r_k$ has $k + 1$ states, but only $k$ different states exist. So some state appears twice in the walk: the machine goes round a loop. {{fig:l1-pigeonhole}} shows this for the divisible-by-3 machine, with $k = 3$ states and the string $1011$.

:::diagram l1-pigeonhole
The pigeonhole principle on a DFA walk: the 5 states of the walk of the divisible-by-3 DFA on $1011$ fall into only 3 boxes, so some box holds two of them.
:::

:::explain
The top row lists the walk $r_0$ to $r_4$, which is $q_0$, $q_1$, $q_2$, $q_2$, $q_2$. Below are three boxes, one per state, and each walk position drops into its box. The box for $q_2$, shaded amber, receives three positions. Find the first state that repeats, and the substring read between its two visits.
:::

By the rule of the divisible-by-3 section, the walk on $1011$ (the number 11) is $q_0, q_1, q_2, q_2, q_2$. Five positions, three states: $q_2$ repeats. Part 8's pumping lemma rests exactly on this repeat.

### Proof by Induction {#l1-induction}

Many facts about strings hold "for every length $n$". **Induction** proves them in two steps. The **base case** proves the fact for the smallest $n$. The **inductive step** proves that if the fact holds for $n$, it also holds for $n + 1$. Then it holds for every $n$, like a row of dominoes where the first falls and each one knocks over the next.

**Claim.** If $|\Sigma| = k$, then $\Sigma^n$ has exactly $k^n$ strings, for every $n \ge 0$.

1. **Base case, $n = 0$.** $\Sigma^0 = \{\varepsilon\}$ has 1 string, and $k^0 = 1$.
2. **Inductive step.** Assume $\Sigma^n$ has $k^n$ strings. Every string of length $n + 1$ is a string of length $n$ followed by one more symbol, and different choices give different strings. So $\Sigma^{n+1}$ has $k^n \times k = k^{n+1}$ strings.
3. So the claim holds for every $n$. For $\Sigma = \{0, 1\}$ and $n = 3$: $2^3 = 8$ strings, $000$ to $111$.

**Induction on the length of a string** is the most common form in this course. Prove a fact for $\varepsilon$, then show it survives appending one symbol.

### Proof by Contradiction {#l1-contradiction}

Sometimes it is easier to show that the opposite of a claim is impossible. A **proof by contradiction** assumes the claim is false and derives something false from that assumption; so the claim must be true.

**Claim.** There are infinitely many prime numbers.

1. Assume the opposite: there are finitely many primes, $p_1, p_2, \dots, p_m$.
2. Let $N = p_1 \times p_2 \times \cdots \times p_m + 1$.
3. Dividing $N$ by any $p_i$ leaves remainder 1, so no $p_i$ divides $N$.
4. But $N > 1$, so $N$ has some prime factor, and that prime is not in the list. This contradicts the assumption that the list holds all primes.
5. So there are infinitely many primes.

For example with the list $2, 3, 5$: $N = 2 \times 3 \times 5 + 1 = 30 + 1 = 31$, which leaves remainder 1 on division by 2, 3 and 5. Part 8 proves languages non-regular by contradiction, using the pumping lemma.

### Countable and Uncountable Sets {#l1-countable}

Some infinite sets can be listed one element after another, and some cannot. A set is **countable** if it is finite, or if its elements can be listed as a first, a second, a third, and onwards. Every element must appear at some position of the list. The natural numbers $0, 1, 2, \dots$ are the model of such a list.

**$\Sigma^*$ is countable.** List the strings by length, and strings of the same length in dictionary order. Over $\{0, 1\}$:

$$
\varepsilon,\ 0,\ 1,\ 00,\ 01,\ 10,\ 11,\ 000,\ \dots
$$

Each length has finitely many strings ($2^n$ by the induction above), so every string appears after finitely many others. For example $10$ is in position 6 (counting $\varepsilon$ as 1): 1 string of length 0, then 2 of length 1, then $00$, $01$, $10$, so $1 + 2 + 3 = 6$.

**The set of all subsets of $\mathbb{N}$ is uncountable** (Cantor's diagonal argument). Suppose the subsets could be listed as $S_0, S_1, S_2, \dots$ Build a new set $D$: put $i$ in $D$ exactly when $i \notin S_i$. Then $D$ differs from $S_0$ about the number 0, from $S_1$ about 1, and in general from $S_i$ about $i$. So $D$ is a subset of $\mathbb{N}$ that is not in the list, which contradicts the assumption that the list held every subset. {{fig:l1-diagonal}} shows the argument on the first four rows.

:::diagram l1-diagonal
Cantor's diagonal argument: a table whose row $i$ marks which numbers belong to $S_i$; flipping the diagonal entries gives a set $D$ that differs from every row.
:::

:::explain
Row $i$ is the set $S_i$, and the entry in column $j$ is 1 when $j \in S_i$. The diagonal entries, where row and column numbers agree, are shaded amber. The bottom row $D$ flips each diagonal entry: 1 becomes 0 and 0 becomes 1. Find the column in which $D$ differs from $S_2$.
:::

The two facts together have a consequence for this course. A language over $\{0, 1\}$ is a subset of $\Sigma^*$, and $\Sigma^*$ can be numbered like $\mathbb{N}$, so the languages form an uncountable set. Each DFA is a finite description, so the DFAs form a countable set. So most languages are not recognized by any DFA.

### Closure of a Set under a Relation {#l1-closures}

A relation such as "goes in one move to" links pairs of things. Often we want "goes in any number of moves to", which is the closure of that relation.

A set is **closed** under an operation when applying the operation to its members never leads outside it. For example, the even numbers are closed under addition, since even plus even is even. The **reflexive transitive closure** $R^*$ of a relation $R$ is the smallest relation with three properties. It contains $R$. It relates every element to itself, which is called reflexive. And it contains $(a, c)$ whenever it contains $(a, b)$ and $(b, c)$, which is called transitive. In words: $a$ is related to $c$ in $R^*$ when $c$ can be reached from $a$ in zero or more $R$-steps.

For example, let $R$ be "goes in one move to" on the states of the no-11 DFA. Then $R$ contains $(q_0, q_0)$, $(q_0, q_1)$, $(q_1, q_0)$, $(q_1, q_2)$ and $(q_2, q_2)$. $R^*$ adds $(q_1, q_1)$, by zero steps, and $(q_0, q_2)$, by two steps through $q_1$. Nothing reaches $q_0$ or $q_1$ from $q_2$, so $(q_2, q_0)$ is not in $R^*$. The later pages use exactly this construction. "Derives in zero or more steps" and "moves in zero or more steps" are reflexive transitive closures of one step.

:::question Induction on the length of a string {#l1-q-induction}
Prove by induction on the length of $w$ the following claim about the corrected divisible-by-3 DFA. Started in $q_0$, after reading any binary string $w$, it is in the state $q_r$, where $r$ is the remainder of the number $w$ on division by 3. The empty string counts as the number 0.
:::

:::solution
**Answer.** The claim holds for every binary string. The base case is the empty string. Each appended bit keeps the claim true, because the move rule is the arithmetic of appending a bit.

**Why.**

1. **Base case, $|w| = 0$.** The only string is $\varepsilon$, the number 0, remainder 0. The machine reads nothing and stays in $q_0$. Claim true.
2. **Inductive hypothesis.** Suppose that for some $n \ge 0$, every string $w$ of length $n$ leads to $q_r$ with $r$ the remainder of $w$.
3. **Inductive step.** A string of length $n + 1$ is $wb$ with $|w| = n$ and $b$ a bit. Its number is $2x + b$ when $w$ is the number $x$, because appending a bit doubles the value and adds the bit.
4. If $x = 3m + r$, then $2x + b = 6m + 2r + b$, whose remainder on division by 3 is the remainder of $2r + b$.
5. By the hypothesis the machine is in $q_r$ after $w$, and on $b$ it moves to $q_{(2r + b) \bmod 3}$. That is exactly the remainder of $wb$. Claim true for length $n + 1$.
6. Example of the step with numbers. Take $w = 101$, the number 5, with remainder 2 and state $q_2$, and $b = 1$.
   - The new number: $2 \times 5 = 10$, and $10 + 1 = 11$, remainder 2.
   - The move from $q_2$ on 1: $2 \times 2 = 4$, and $4 + 1 = 5$, remainder 2, so it goes to $q_2$. Both give 2.

**Common wrong answer.** "Check a few strings, such as 110 and 111." Examples cannot cover the infinitely many strings; the inductive step is what covers every length.
:::

:::question A pigeonhole argument {#l1-q-pigeonhole}
A DFA has 4 states and accepts some string of length 6. Use the pigeonhole principle to show that it accepts infinitely many strings.
:::

:::solution
**Answer.** The walk on the accepted string visits some state twice. So the substring read between the two visits can be repeated any number of times, and every repetition gives a new, longer accepted string.

**Why.**

1. Let $w = a_1 \cdots a_6$ be accepted, with walk $r_0, r_1, \dots, r_6$. That is $6 + 1 = 7$ positions.
2. The DFA has only 4 states, and $7 > 4$, so by the pigeonhole principle some state appears at two positions $r_i = r_j$ with $i < j$.
3. Split $w = xyz$, where $x = a_1 \cdots a_i$, $y = a_{i+1} \cdots a_j$ and $z$ is the rest. Reading $y$ takes the machine from $r_i$ back to the same state $r_j = r_i$, and $y$ is non-empty because $i < j$.
4. So reading $y$ twice also returns to $r_i$. The string $xyyz$ has a walk that goes round the loop twice and then reads $z$ from $r_j = r_i$ exactly as $w$ did, ending in the same accept state $r_6$.
5. In the same way $xy^kz$ is accepted for every $k \ge 0$, and these strings have different lengths $6 + (k - 1)|y|$. So the language is infinite.

**Common wrong answer.** "The machine accepts infinitely many strings because it has a loop drawn on some state." A loop in the drawing is not enough: it must lie on the walk of an accepted string. The pigeonhole step is what puts it there.
:::

:::question Countably many DFAs {#l1-q-countable}
Show that the set of all DFAs over the alphabet $\{0, 1\}$ (with states named $q_0, q_1, q_2, \dots$) is countable. Then use the countable and uncountable sets of the notes to conclude that some language over $\{0, 1\}$ is not regular.
:::

:::solution
**Answer.** The DFAs can be listed by their number of states, with finitely many DFAs for each number; so they are countable. The languages over $\{0, 1\}$ are uncountable. A countable list of machines cannot cover an uncountable set of languages, so some language has no DFA.

**Why.**

1. Fix $k \ge 1$ states $q_0, \dots, q_{k-1}$, with $q_0$ the start. A DFA is then fixed by its table, $2k$ cells each holding one of $k$ states, and its set $F$ of accept states, one of $2^k$ subsets. So there are $k^{2k} \times 2^k$ DFAs with $k$ states, a finite number. For $k = 1$: $1^2 \times 2^1 = 2$ DFAs (accept nothing, or accept everything).
2. List all DFAs with 1 state, then all with 2 states, then all with 3, continuing through every number of states. Every DFA appears after finitely many others, so the set is countable.
3. The languages over $\{0, 1\}$ are the subsets of $\Sigma^*$. Listing $\Sigma^*$ as $\varepsilon, 0, 1, 00, \dots$ numbers its strings $0, 1, 2, \dots$, so its subsets match the subsets of $\mathbb{N}$, which are uncountable by Cantor's diagonal argument.
4. Each DFA recognizes one language. If every language were regular, listing the DFAs would list every language, making the languages countable. That contradicts step 3.

**Common wrong answer.** "There are infinitely many DFAs, so they can recognize every language." Both sets are infinite, but of different sizes: countable against uncountable.
:::

:::question A reflexive transitive closure {#l1-q-closure}
On the set $\{1, 2, 3, 4\}$, let $R = \{(1, 2), (2, 3), (4, 1)\}$. List every pair of $R^*$, the reflexive transitive closure, and say which pairs come from which property.
:::

:::solution
**Given.** $R = \{(1, 2), (2, 3), (4, 1)\}$ on $\{1, 2, 3, 4\}$.

**Find.** All pairs $(a, c)$ such that $c$ is reached from $a$ in zero or more $R$-steps.

**Method.** Add the reflexive pairs, keep $R$, then add the pairs reached in two, three, ... steps until nothing new appears.

1. **Zero steps (reflexive).** $(1, 1)$, $(2, 2)$, $(3, 3)$, $(4, 4)$.
2. **One step ($R$ itself).** $(1, 2)$, $(2, 3)$, $(4, 1)$.
3. **Two steps.** $1 \to 2 \to 3$ gives $(1, 3)$; $4 \to 1 \to 2$ gives $(4, 2)$.
4. **Three steps.** $4 \to 1 \to 2 \to 3$ gives $(4, 3)$.
5. **Four steps.** No path of length 4 exists: from 3 there is no step. Nothing new.

**Check.** Count by starting point: from 1 you reach $\{1, 2, 3\}$, from 2 $\{2, 3\}$, from 3 $\{3\}$, from 4 $\{4, 1, 2, 3\}$: $3 + 2 + 1 + 4 = 10$ pairs, and steps 1 to 4 listed $4 + 3 + 2 + 1 = 10$.

**Answer.** $R^* = \{(1,1), (2,2), (3,3), (4,4), (1,2), (2,3), (4,1), (1,3), (4,2), (4,3)\}$: **10** pairs.
:::

## Quick Revision: Computation and Finite Automata {slides:none} {#l1-rev-finite-automata}

:::recap Notation {#l1-rev-notation}
- An alphabet is a ==finite, non-empty== set of symbols; $\varepsilon$ is the string of length ==0==. [Notation](#l1-basic-notation)
- $\Sigma^* = \bigcup_{i \ge 0} \Sigma^i$ holds ==all strings, $\varepsilon$ included==; $\Sigma^+$ leaves out ==$\varepsilon$==. [Notation](#l1-basic-notation)
- A language over $\Sigma$ is any ==subset of $\Sigma^*$==. [Notation](#l1-basic-notation)
:::

:::recap DFAs {#l1-rev-dfa}
- A DFA is the 5-tuple ==$(Q, \Sigma, \delta, q_0, F)$== with $\delta : Q \times \Sigma \to Q$. [Definition](#l1-dfa-formal-definition)
- Deterministic: one ==unique== next state for every state and symbol, so one walk per string. [Determinism](#l1-determinism)
- Accept $w = a_1 \cdots a_n$: $r_0 = q_0$, $r_i = \delta(r_{i-1}, a_i)$, and ==$r_n \in F$== (the slide's "$r_n = F$" is an erratum). [Computation](#l1-computation)
- $L$ is regular if ==some DFA recognizes it==; $\{a^nb^n\}$ is ==not regular==. [Regular](#l1-regular-languages)
- A dump state is one from which ==no accept state can be reached==. [No 11](#l1-no11)
- Divisible by 3: from $q_r$ on bit $b$ go to ==$q_{(2r + b) \bmod 3}$==; Slide 18's $q_1 \to q_0$ arrow should be labelled ==1==. [Div by 3](#l1-div3)
:::

:::recap Complement {#l1-rev-complement}
- The complement $\overline{L}$ is ==$\Sigma^* - L$==. [Complement](#l1-complement-dfa)
- Complemented DFA: same $Q, \Sigma, \delta, q_0$, accept states ==$Q - F$==. [Complement](#l1-complement-dfa)
- The swap works only for a ==complete== DFA, not for a machine with missing moves or an NFA. [Complement](#l1-complement-dfa)
:::

:::recap Tools (not on the slides) {#l1-rev-tools}
- Pigeonhole: a walk of length $k$ in a $k$-state DFA ==repeats a state==. [Pigeonhole](#l1-pigeonhole)
- $\Sigma^*$ is ==countable==; the subsets of $\mathbb{N}$ are ==uncountable== (diagonal argument). [Countable](#l1-countable)
- $R^*$ relates $a$ to $c$ when $c$ is reached in ==zero or more== $R$-steps. [Closures](#l1-closures)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| computation | | #l1-introduction | A well-defined, step-by-step method to solve a problem. |
| finite automaton | finite automata; automaton; automata | #l1-fa-informal | A model with a fixed, finite set of states and moves between them, reading its input once from left to right. |
| state | states | #l1-fa-informal | One situation a machine can be in; a finite automaton remembers only its current state. |
| alphabet | alphabets | #l1-basic-notation | A finite, non-empty set of symbols, usually written $\Sigma$. |
| string | strings | #l1-basic-notation | A finite sequence of symbols from an alphabet. |
| empty string | $\varepsilon$ | #l1-basic-notation | The string with no symbols; its length is 0. |
| language | languages | #l1-basic-notation | Any set of strings over an alphabet, that is any subset of $\Sigma^*$. |
| deterministic finite automaton | DFA; DFAs | #l1-dfa-formal-definition | A 5-tuple $(Q, \Sigma, \delta, q_0, F)$ with exactly one next state for every state and symbol. |
| transition function | $\delta$ | #l1-dfa-formal-definition | The function $\delta : Q \times \Sigma \to Q$ giving the next state of a DFA. |
| transition table | | #l1-dfa-formal-definition | A table of a DFA's moves: one row per state, one column per symbol. |
| accept states | accept state; final states | #l1-dfa-formal-definition | The set $F$ of states in which a DFA accepts if its walk ends there. |
| recognizes | recognize; $L(M)$ | #l1-acceptance | A DFA recognizes $L$ when it accepts every string of $L$ and no other string. |
| regular | regular language; regular languages | #l1-regular-languages | A language is regular if some DFA recognizes it. |
| dump state | dead state | #l1-no11 | A state from which no accept state can be reached. |
| complement | $\overline{L}$ | #l1-complement-dfa | The strings over $\Sigma$ not in $L$: $\Sigma^* - L$. |
| complemented DFA | | #l1-complement-dfa | A DFA with its accept and non-accept states swapped; it recognizes the complement if the DFA is complete. |
| pigeonhole principle | | #l1-pigeonhole | If more than $k$ items go into $k$ boxes, some box holds at least two. |
| induction | proof by induction | #l1-induction | A proof that a fact holds for the smallest case and survives each step from $n$ to $n + 1$. |
| proof by contradiction | | #l1-contradiction | A proof that assumes the claim is false and derives something impossible. |
| countable | uncountable | #l1-countable | A set is countable if it is finite or can be listed as first, second, third, with every element appearing. |
| reflexive transitive closure | $R^*$ | #l1-closures | The relation "reachable in zero or more steps of $R$". |
| electric switch | | | hide |
| fan regulator | | | hide |
| Base case, $n = 0$. | | | hide |
| Claim. | | | hide |
:::
