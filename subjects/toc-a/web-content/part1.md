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

A finite automaton can also answer a yes-or-no question about a **string**, a finite sequence of symbols. A **language** is a set of strings over a given set of symbols. The [deterministic finite automaton](#l1-dfa-formal-definition) (DFA) on [Slide 8](#slide:L1-8) accepts the language of binary strings whose value is divisible by 4.

A binary number is divisible by 4 exactly when its last two bits are 00. Treat any missing leading bits as 0s. Since $4 = 2^2$, every bit to the left of that pair has a place value that is a multiple of 4. The machine has one state per pair, 00, 01, 10 and 11. On reading a new bit, it drops the older of its two bits and appends the new one. {{fig:l1-div4}} redraws it.

:::diagram l1-div4
The DFA of Slide 8 for binary numbers divisible by 4: four states named by the last two bits read, start and accept state 00.
:::

:::explain
The state 00 at the top left has the start arrow and a double circle. It is where the machine starts, and it is the one accepting state. Each arrow is labelled with the bit read. Read every arrow as "keep the newer bit, append the new one". From 01 the bit 1 leads to 11, and the bit 0 leads to 10. Find the two arrows that enter 00.
:::

{pin:l1-div4}

**Given.** The [divisible-by-4 DFA](#fig:l1-div4) starts and accepts at 00. From state $xy$, reading bit $c$ takes it to state $yc$. The inputs are $1100$, the number 12, and $110$, the number 6.

**Find.** Whether each input is accepted.

**Method.** Start in 00, follow one arrow per bit, and accept if the last state is 00.

In the first row, reading 1 from 00 keeps the newer 0 and appends 1, giving 01. In the second row, the next 1 keeps the newer 1 from 01 and appends 1, giving 11.

| Bit read | State before | State after | Why |
| :-: | :-: | :-: | :- |
| 1 | 00 | 01 | last two bits are now 0, 1 |
| 1 | 01 | 11 | last two bits 1, 1 |
| 0 | 11 | 10 | last two bits 1, 0 |
| 0 | 10 | 00 | last two bits 0, 0 |

On $1100$ the machine ends in 00, so it accepts. On $110$ it stops after the first three rows, in state 10, which is not accepting, so it rejects.

**Check.** Compute the numbers: $1100$ is $8 + 4 = 12$ and $12 = 3 \times 4$; $110$ is $4 + 2 = 6$, and $6 = 4 + 2$ leaves remainder 2. So 12 is divisible by 4 and 6 is not, matching the two runs.

**Answer.** The DFA **accepts** $1100$ and **rejects** $110$.

The **empty string**, written $\varepsilon$ (epsilon), has zero symbols. With no bits to read, the machine stays in 00 and accepts. Its starting pair of 0s treats this input as the number 0.

:::widget fa-run preset=l1-div4 input=1100 step=0
Step through 1100 and say the last two bits before each move; the lit state should always match them. Then try 110.
:::

## Basic Notation {slides:L1-9} {#l1-basic-notation}

To define a machine exactly we need exact words for its input. [Slide 9](#slide:L1-9) gives them.

- An **alphabet** is a finite, non-empty set of **symbols**. It is usually written with the Greek letter $\Sigma$, sigma, or $\Gamma$, gamma. Examples: $\{0, 1\}$ and $\{a, b, \dots, z\}$.
- The string $0110$ is over the alphabet $\{0, 1\}$ because all its symbols come from that set.
- Some later slides print $\in$ where they mean the empty string $\varepsilon$. In those labels, read it as epsilon.
- The **length** of a string is its number of symbols, written $|w|$. For example $|0110| = 4$ and $|\varepsilon| = 0$.

{slides:L1-10}

[Slide 10](#slide:L1-10) builds sets of strings from these.

- $\Sigma^i$ is the set of all strings over $\Sigma$ of length $i$. Over $\Sigma = \{0, 1\}$: $\Sigma^0 = \{\varepsilon\}$, $\Sigma^1 = \{0, 1\}$, $\Sigma^2 = \{00, 01, 10, 11\}$.
- $\Sigma^*$ is the set of **all** strings over $\Sigma$, of every length, $\varepsilon$ included:
$$
\Sigma^* = \bigcup_{i \ge 0} \Sigma^i = \Sigma^0 \cup \Sigma^1 \cup \Sigma^2 \cup \cdots
$$
- $\Sigma^+$ is the set of all **non-empty** strings: the same union, starting at $i = 1$, so $\Sigma^+ = \Sigma^* \setminus \{\varepsilon\}$.
- With this notation, a language over $\Sigma$ is written $L \subseteq \Sigma^*$. It may be finite, such as $\{01, 10\}$, empty, or infinite. The slide notes that $L$ can be $\Sigma^*$ itself.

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
**Answer.** The walk on the accepted string visits some state twice. Each extra copy of the nonempty substring between those visits gives a longer accepted string.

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

## DFA Practice from the Sheets {slides:none} {#l1-sheet-practice}

These problems use states to keep a count, check positions, remember recent symbols, or model a controller.

:::question First 1 and last 0 {#l1-q-t1-1a}
From Tutorial 1, Question 1a. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\{w\mid w\text{ begins with }1\text{ and ends with }0\}$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\{w\mid w\text{ begins with }1\text{ and ends with }0\}$.

**Find.** A DFA for the specified language.

**Method.** Check the first bit once, then remember the most recent bit.

At $S$ we have no first bit yet. A first 0 makes the condition fail permanently, so it leads to $D$. After a first 1, $A$ means that the latest bit is 1 and $B$ means it is 0. Reading another bit replaces that latest bit, so from either $A$ or $B$, 0 leads to $B$ and 1 leads to $A$.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to S$ | $D$ | $A$ |
| $A$ | $B$ | $A$ |
| $B$ (accept) | $B$ | $A$ |
| $D$ | $D$ | $D$ |

Before reading $110$, the state is $S$. On the first $1$, the table gives $A$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $1$ | $1$ | $A$ | $\delta(S,1)$ |
| $1$ | $11$ | $A$ | $\delta(A,1)$ |
| $0$ | $110$ | $B$ | $\delta(A,0)$ |

$110$ is accepted.

Before reading $010$, the state is $S$. On the first $0$, the table gives $D$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $0$ | $0$ | $D$ | $\delta(S,0)$ |
| $1$ | $01$ | $D$ | $\delta(D,1)$ |
| $0$ | $010$ | $D$ | $\delta(D,0)$ |

$010$ is rejected.

**Check.** Compare the outside bits directly. $110$ has outside bits 1 and 0. $010$ starts with 0, so its last 0 cannot qualify it.

**Answer.** **Start** $S$. **Accept set** $\{B\}$.
:::

{{fig:l1-t1-1a}} draws the transitions in the solution.

:::diagram l1-t1-1a
DFA for Tutorial 1, Question 1a.
:::

:::explain
The entry arrow marks $S$. The accept set is $\{B\}$, and double circles mark its members. Follow the arrows on $010$ and locate the state where the run ends.
:::

:::question At least three 1s {#l1-q-t1-1b}
From Tutorial 1, Question 1b. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\{w\mid w\text{ contains at least three }1\text{s}\}$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\{w\mid w\text{ contains at least three }1\text{s}\}$.

**Find.** A DFA for the specified language.

**Method.** Count the 1s until the count reaches three.

Start at $q_0$ with zero 1s. Before $q_3$, a 1 raises the count by one and a 0 leaves it fixed. At $q_3$ the threshold is already met, so either bit leaves it met. This lets $q_3$ stand for three or more 1s.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to q_0$ | $q_0$ | $q_1$ |
| $q_1$ | $q_1$ | $q_2$ |
| $q_2$ | $q_2$ | $q_3$ |
| $q_3$ (accept) | $q_3$ | $q_3$ |

Before reading $10101$, the state is $q_0$. On the first $1$, the table gives $q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $q_0$ | Initial state or start closure |
| $1$ | $1$ | $q_1$ | $\delta(q_0,1)$ |
| $0$ | $10$ | $q_1$ | $\delta(q_1,0)$ |
| $1$ | $101$ | $q_2$ | $\delta(q_1,1)$ |
| $0$ | $1010$ | $q_2$ | $\delta(q_2,0)$ |
| $1$ | $10101$ | $q_3$ | $\delta(q_2,1)$ |

$10101$ is accepted.

Before reading $10100$, the state is $q_0$. On the first $1$, the table gives $q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $q_0$ | Initial state or start closure |
| $1$ | $1$ | $q_1$ | $\delta(q_0,1)$ |
| $0$ | $10$ | $q_1$ | $\delta(q_1,0)$ |
| $1$ | $101$ | $q_2$ | $\delta(q_1,1)$ |
| $0$ | $1010$ | $q_2$ | $\delta(q_2,0)$ |
| $0$ | $10100$ | $q_2$ | $\delta(q_2,0)$ |

$10100$ is rejected.

**Check.** Mark the positions of the 1s directly. They are 1, 3 and 5 in $10101$, and 1 and 3 in $10100$.

**Answer.** **Start** $q_0$. **Accept set** $\{q_3\}$.
:::

{{fig:l1-t1-1b}} draws the transitions in the solution.

:::diagram l1-t1-1b
DFA for Tutorial 1, Question 1b.
:::

:::explain
The entry arrow marks $q_0$. The accept set is $\{q_3\}$, and double circles mark its members. Follow the arrows on $10100$ and locate the state where the run ends.
:::

:::question Find a copy of 0101 {#l1-q-t1-1c}
From Tutorial 1, Question 1c. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\{w\mid w\text{ contains }0101\text{ as a substring}\}$, equivalently $w=x0101y$ for $x,y\in\Sigma^*$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\{w\mid w\text{ contains }0101\text{ as a substring}\}$, equivalently $w=x0101y$ for $x,y\in\Sigma^*$.

**Find.** A DFA for the specified language.

**Method.** Keep the longest suffix of the input so far that is a prefix of $0101$, until a whole copy is found.

States $A,B,C,D$ remember the suffixes $\varepsilon,0,01,010$, respectively. Extending $01$ with 1 leaves no matching suffix, so $C$ goes to $A$. Extending $010$ with 0 leaves a final 0, so $D$ goes to $B$. A 1 from $D$ completes the pattern and reaches $E$. Stay at $E$ because later input cannot erase an occurrence.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to A$ | $B$ | $A$ |
| $B$ | $B$ | $C$ |
| $C$ | $D$ | $A$ |
| $D$ | $B$ | $E$ |
| $E$ (accept) | $E$ | $E$ |

Before reading $00101$, the state is $A$. On the first $0$, the table gives $B$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $A$ | Initial state or start closure |
| $0$ | $0$ | $B$ | $\delta(A,0)$ |
| $0$ | $00$ | $B$ | $\delta(B,0)$ |
| $1$ | $001$ | $C$ | $\delta(B,1)$ |
| $0$ | $0010$ | $D$ | $\delta(C,0)$ |
| $1$ | $00101$ | $E$ | $\delta(D,1)$ |

$00101$ is accepted.

Before reading $01001$, the state is $A$. On the first $0$, the table gives $B$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $A$ | Initial state or start closure |
| $0$ | $0$ | $B$ | $\delta(A,0)$ |
| $1$ | $01$ | $C$ | $\delta(B,1)$ |
| $0$ | $010$ | $D$ | $\delta(C,0)$ |
| $0$ | $0100$ | $B$ | $\delta(D,0)$ |
| $1$ | $01001$ | $C$ | $\delta(B,1)$ |

$01001$ is rejected.

**Check.** List the length-four windows. $00101$ has $0010$ and $0101$. $01001$ has $0100$ and $1001$. This checks the fallback that preserves a final 0.

**Answer.** **Start** $A$. **Accept set** $\{E\}$.
:::

{{fig:l1-t1-1c}} draws the transitions in the solution.

:::diagram l1-t1-1c
DFA for Tutorial 1, Question 1c.
:::

:::explain
The entry arrow marks $A$. The accept set is $\{E\}$, and double circles mark its members. Follow the arrows on $01001$ and locate the state where the run ends.
:::

:::question Check bit three {#l1-q-t1-1d}
From Tutorial 1, Question 1d. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\{w\mid |w|\ge 3\text{ and the third symbol of }w\text{ is }0\}$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\{w\mid |w|\ge 3\text{ and the third symbol of }w\text{ is }0\}$.

**Find.** A DFA for the specified language.

**Method.** Count the first two bits, then use the third to make a permanent decision.

Before the decision, $q_i$ means that exactly $i$ bits have been read. The first two bits advance that count regardless of their values. From $q_2$, 0 fixes a yes in $Y$ and 1 fixes a no in $D$. Both verdicts persist because no later bit changes position three.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to q_0$ | $q_1$ | $q_1$ |
| $q_1$ | $q_2$ | $q_2$ |
| $q_2$ | $Y$ | $D$ |
| $Y$ (accept) | $Y$ | $Y$ |
| $D$ | $D$ | $D$ |

Before reading $1101$, the state is $q_0$. On the first $1$, the table gives $q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $q_0$ | Initial state or start closure |
| $1$ | $1$ | $q_1$ | $\delta(q_0,1)$ |
| $1$ | $11$ | $q_2$ | $\delta(q_1,1)$ |
| $0$ | $110$ | $Y$ | $\delta(q_2,0)$ |
| $1$ | $1101$ | $Y$ | $\delta(Y,1)$ |

$1101$ is accepted.

Before reading $0010$, the state is $q_0$. On the first $0$, the table gives $q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $q_0$ | Initial state or start closure |
| $0$ | $0$ | $q_1$ | $\delta(q_0,0)$ |
| $0$ | $00$ | $q_2$ | $\delta(q_1,0)$ |
| $1$ | $001$ | $D$ | $\delta(q_2,1)$ |
| $0$ | $0010$ | $D$ | $\delta(D,0)$ |

$0010$ is rejected.

**Check.** Index the bits from the left. The third bits of $1101$ and $0010$ are 0 and 1, respectively. A shorter input never reaches $Y$.

**Answer.** **Start** $q_0$. **Accept set** $\{Y\}$.
:::

{{fig:l1-t1-1d}} draws the transitions in the solution.

:::diagram l1-t1-1d
DFA for Tutorial 1, Question 1d.
:::

:::explain
The entry arrow marks $q_0$. The accept set is $\{Y\}$, and double circles mark its members. Follow the arrows on $0010$ and locate the state where the run ends.
:::

:::question First bit and length parity {#l1-q-t1-1e}
From Tutorial 1, Question 1e. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\{w\mid w\text{ starts with }0\text{ and has odd length, or starts with }1\text{ and has even length}\}$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\{w\mid w\text{ starts with }0\text{ and has odd length, or starts with }1\text{ and has even length}\}$.

**Find.** A DFA for the specified language.

**Method.** After the first bit, remember whether the current length meets that bit’s condition.

State $S$ has read nothing. A first 0 makes length one qualify, so it leads to $Y$. A first 1 makes length one fail, so it leads to $N$. After that, appending either bit changes the parity. In each of the two first-bit cases this flips whether the length qualifies.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to S$ | $Y$ | $N$ |
| $Y$ (accept) | $N$ | $N$ |
| $N$ | $Y$ | $Y$ |

Before reading $1010$, the state is $S$. On the first $1$, the table gives $N$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $1$ | $1$ | $N$ | $\delta(S,1)$ |
| $0$ | $10$ | $Y$ | $\delta(N,0)$ |
| $1$ | $101$ | $N$ | $\delta(Y,1)$ |
| $0$ | $1010$ | $Y$ | $\delta(N,0)$ |

$1010$ is accepted.

Before reading $100$, the state is $S$. On the first $1$, the table gives $N$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $1$ | $1$ | $N$ | $\delta(S,1)$ |
| $0$ | $10$ | $Y$ | $\delta(N,0)$ |
| $0$ | $100$ | $N$ | $\delta(Y,0)$ |

$100$ is rejected.

**Check.** Both inputs start with 1. $1010$ has length four and qualifies, while $100$ has length three and fails. A one-bit check of $0$ gives yes, as required by the other case.

**Answer.** **Start** $S$. **Accept set** $\{Y\}$.
:::

{{fig:l1-t1-1e}} draws the transitions in the solution.

:::diagram l1-t1-1e
DFA for Tutorial 1, Question 1e.
:::

:::explain
The entry arrow marks $S$. The accept set is $\{Y\}$, and double circles mark its members. Follow the arrows on $100$ and locate the state where the run ends.
:::

:::question Avoid the substring 110 {#l1-q-t1-1f}
From Tutorial 1, Question 1f. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\{w\mid w\text{ does not contain }110\text{ as a substring}\}$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\{w\mid w\text{ does not contain }110\text{ as a substring}\}$.

**Find.** A DFA for the specified language.

**Method.** Remember the current run of 1s up to two until a 0 follows a run long enough.

State $A$ means no trailing 1, $B$ means one trailing 1, and $C$ means two or more. A 0 from $A$ or $B$ clears the trailing run. A 0 from $C$ completes $110$ and goes to the permanent rejecting state $D$. Before that event the string is allowed to end at $A$, $B$ or $C$.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to A$ (accept) | $A$ | $B$ |
| $B$ (accept) | $A$ | $C$ |
| $C$ (accept) | $D$ | $C$ |
| $D$ | $D$ | $D$ |

Before reading $1011$, the state is $A$. On the first $1$, the table gives $B$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $A$ | Initial state or start closure |
| $1$ | $1$ | $B$ | $\delta(A,1)$ |
| $0$ | $10$ | $A$ | $\delta(B,0)$ |
| $1$ | $101$ | $B$ | $\delta(A,1)$ |
| $1$ | $1011$ | $C$ | $\delta(B,1)$ |

$1011$ is accepted.

Before reading $1110$, the state is $A$. On the first $1$, the table gives $B$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $A$ | Initial state or start closure |
| $1$ | $1$ | $B$ | $\delta(A,1)$ |
| $1$ | $11$ | $C$ | $\delta(B,1)$ |
| $1$ | $111$ | $C$ | $\delta(C,1)$ |
| $0$ | $1110$ | $D$ | $\delta(C,0)$ |

$1110$ is rejected.

**Check.** Inspect the length-three windows. $1011$ has $101$ and $011$. $1110$ has $111$ and $110$. This catches a missed occurrence when a 0 follows more than two 1s.

**Answer.** **Start** $A$. **Accept set** $\{A, B, C\}$.
:::

{{fig:l1-t1-1f}} draws the transitions in the solution.

:::diagram l1-t1-1f
DFA for Tutorial 1, Question 1f.
:::

:::explain
The entry arrow marks $A$. The accept set is $\{A, B, C\}$, and double circles mark its members. Follow the arrows on $1110$ and locate the state where the run ends.
:::

:::question Length at most five {#l1-q-t1-1g}
From Tutorial 1, Question 1g. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\{w\mid |w|\le 5\}$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\{w\mid |w|\le 5\}$.

**Find.** A DFA for the specified language.

**Method.** Count symbols until the sixth one makes the string too long.

State $q_i$ for $0\le i\le 5$ records length $i$. Either bit adds one to the length. The step from $q_5$ to $q_6$ crosses the limit. From then on, length is at least six and cannot fall, so $q_6$ loops on both bits.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to q_0$ (accept) | $q_1$ | $q_1$ |
| $q_1$ (accept) | $q_2$ | $q_2$ |
| $q_2$ (accept) | $q_3$ | $q_3$ |
| $q_3$ (accept) | $q_4$ | $q_4$ |
| $q_4$ (accept) | $q_5$ | $q_5$ |
| $q_5$ (accept) | $q_6$ | $q_6$ |
| $q_6$ | $q_6$ | $q_6$ |

Before reading $01010$, the state is $q_0$. On the first $0$, the table gives $q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $q_0$ | Initial state or start closure |
| $0$ | $0$ | $q_1$ | $\delta(q_0,0)$ |
| $1$ | $01$ | $q_2$ | $\delta(q_1,1)$ |
| $0$ | $010$ | $q_3$ | $\delta(q_2,0)$ |
| $1$ | $0101$ | $q_4$ | $\delta(q_3,1)$ |
| $0$ | $01010$ | $q_5$ | $\delta(q_4,0)$ |

$01010$ is accepted.

Before reading $010101$, the state is $q_0$. On the first $0$, the table gives $q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $q_0$ | Initial state or start closure |
| $0$ | $0$ | $q_1$ | $\delta(q_0,0)$ |
| $1$ | $01$ | $q_2$ | $\delta(q_1,1)$ |
| $0$ | $010$ | $q_3$ | $\delta(q_2,0)$ |
| $1$ | $0101$ | $q_4$ | $\delta(q_3,1)$ |
| $0$ | $01010$ | $q_5$ | $\delta(q_4,0)$ |
| $1$ | $010101$ | $q_6$ | $\delta(q_5,1)$ |

$010101$ is rejected.

**Check.** Count positions directly. The first input stops after five positions and the second after six. This tests the two sides of the length cutoff.

**Answer.** **Start** $q_0$. **Accept set** $\{q_0, q_1, q_2, q_3, q_4, q_5\}$.
:::

{{fig:l1-t1-1g}} draws the transitions in the solution.

:::diagram l1-t1-1g
DFA for Tutorial 1, Question 1g.
:::

:::explain
The entry arrow marks $q_0$. The accept set is $\{q_0, q_1, q_2, q_3, q_4, q_5\}$, and double circles mark its members. Follow the arrows on $010101$ and locate the state where the run ends.
:::

:::question Exclude two exact words {#l1-q-t1-1h}
From Tutorial 1, Question 1h. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\Sigma^*\setminus\{11,111\}$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\Sigma^*\setminus\{11,111\}$.

**Find.** A DFA for the specified language.

**Method.** Follow the prefixes of $111$ until it is clear that the input cannot equal either excluded word.

State $q_i$ records exactly $i$ copies of 1 so far, for $i$ from 0 to 3. The excluded counts are two and three when the input ends there. A 0 makes equality to either word impossible, as does a fourth 1. These moves lead to $Y$, where future bits cannot change the outcome.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to q_0$ (accept) | $Y$ | $q_1$ |
| $q_1$ (accept) | $Y$ | $q_2$ |
| $q_2$ | $Y$ | $q_3$ |
| $q_3$ | $Y$ | $Y$ |
| $Y$ (accept) | $Y$ | $Y$ |

Before reading $1111$, the state is $q_0$. On the first $1$, the table gives $q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $q_0$ | Initial state or start closure |
| $1$ | $1$ | $q_1$ | $\delta(q_0,1)$ |
| $1$ | $11$ | $q_2$ | $\delta(q_1,1)$ |
| $1$ | $111$ | $q_3$ | $\delta(q_2,1)$ |
| $1$ | $1111$ | $Y$ | $\delta(q_3,1)$ |

$1111$ is accepted.

Before reading $111$, the state is $q_0$. On the first $1$, the table gives $q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $q_0$ | Initial state or start closure |
| $1$ | $1$ | $q_1$ | $\delta(q_0,1)$ |
| $1$ | $11$ | $q_2$ | $\delta(q_1,1)$ |
| $1$ | $111$ | $q_3$ | $\delta(q_2,1)$ |

$111$ is rejected.

**Check.** Compare the complete words with the two exclusions. $1111$ is longer than either exclusion. $111$ equals the second exclusion.

**Answer.** **Start** $q_0$. **Accept set** $\{q_0, q_1, Y\}$.
:::

{{fig:l1-t1-1h}} draws the transitions in the solution.

:::diagram l1-t1-1h
DFA for Tutorial 1, Question 1h.
:::

:::explain
The entry arrow marks $q_0$. The accept set is $\{q_0, q_1, Y\}$, and double circles mark its members. Follow the arrows on $111$ and locate the state where the run ends.
:::

:::question Test the odd positions {#l1-q-t1-1i}
From Tutorial 1, Question 1i. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\{w\mid\text{every odd position of }w\text{ is a }1\}$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\{w\mid\text{every odd position of }w\text{ is a }1\}$.

**Find.** A DFA for the specified language.

**Method.** Alternate which position is due, and reject permanently when a 0 appears at an odd position.

State $O$ expects an odd position next, including position one at the start. A 1 passes that check and reaches $E$. State $E$ expects an even position and takes either bit back to $O$. Accept at either position state because all positions read so far passed. State $D$ remembers a failed odd position.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to O$ (accept) | $D$ | $E$ |
| $E$ (accept) | $O$ | $O$ |
| $D$ | $D$ | $D$ |

Before reading $101$, the state is $O$. On the first $1$, the table gives $E$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $O$ | Initial state or start closure |
| $1$ | $1$ | $E$ | $\delta(O,1)$ |
| $0$ | $10$ | $O$ | $\delta(E,0)$ |
| $1$ | $101$ | $E$ | $\delta(O,1)$ |

$101$ is accepted.

Before reading $100$, the state is $O$. On the first $1$, the table gives $E$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $O$ | Initial state or start closure |
| $1$ | $1$ | $E$ | $\delta(O,1)$ |
| $0$ | $10$ | $O$ | $\delta(E,0)$ |
| $0$ | $100$ | $D$ | $\delta(O,0)$ |

$100$ is rejected.

**Check.** Read only positions one and three. $101$ gives 1 and 1. $100$ gives 1 and 0. The input may end just after an odd position.

**Answer.** **Start** $O$. **Accept set** $\{O, E\}$.
:::

{{fig:l1-t1-1i}} draws the transitions in the solution.

:::diagram l1-t1-1i
DFA for Tutorial 1, Question 1i.
:::

:::explain
The entry arrow marks $O$. The accept set is $\{O, E\}$, and double circles mark its members. Follow the arrows on $100$ and locate the state where the run ends.
:::

:::question Two bounded counts {#l1-q-t1-1j}
From Tutorial 1, Question 1j. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\{w\mid w\text{ contains at least two }0\text{s and at most one }1\}$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\{w\mid w\text{ contains at least two }0\text{s and at most one }1\}$.

**Find.** A DFA for the specified language.

**Method.** Track the count of 0s up to two and the count of 1s up to one.

In $q_{zo}$, $z$ is the 0-count capped at two and $o$ is the 1-count. On 0, increase $z$ unless it is already two. On the first 1, change $o$ to one. The second 1 sends the run to $D$, since the upper bound is lost for good. Accept the two states with $z=2$.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to q_{00}$ | $q_{10}$ | $q_{01}$ |
| $q_{10}$ | $q_{20}$ | $q_{11}$ |
| $q_{20}$ (accept) | $q_{20}$ | $q_{21}$ |
| $q_{01}$ | $q_{11}$ | $D$ |
| $q_{11}$ | $q_{21}$ | $D$ |
| $q_{21}$ (accept) | $q_{21}$ | $D$ |
| $D$ | $D$ | $D$ |

Before reading $010$, the state is $q_{00}$. On the first $0$, the table gives $q_{10}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $q_{00}$ | Initial state or start closure |
| $0$ | $0$ | $q_{10}$ | $\delta(q_{00},0)$ |
| $1$ | $01$ | $q_{11}$ | $\delta(q_{10},1)$ |
| $0$ | $010$ | $q_{21}$ | $\delta(q_{11},0)$ |

$010$ is accepted.

Before reading $0110$, the state is $q_{00}$. On the first $0$, the table gives $q_{10}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $q_{00}$ | Initial state or start closure |
| $0$ | $0$ | $q_{10}$ | $\delta(q_{00},0)$ |
| $1$ | $01$ | $q_{11}$ | $\delta(q_{10},1)$ |
| $1$ | $011$ | $D$ | $\delta(q_{11},1)$ |
| $0$ | $0110$ | $D$ | $\delta(D,0)$ |

$0110$ is rejected.

**Check.** Tally by symbol. $010$ has two 0s and one 1. $0110$ has two 0s and two 1s, so meeting the lower bound does not save it.

**Answer.** **Start** $q_{00}$. **Accept set** $\{q_{20}, q_{21}\}$.
:::

{{fig:l1-t1-1j}} draws the transitions in the solution.

:::diagram l1-t1-1j
DFA for Tutorial 1, Question 1j.
:::

:::explain
The entry arrow marks $q_{00}$. The accept set is $\{q_{20}, q_{21}\}$, and double circles mark its members. Follow the arrows on $0110$ and locate the state where the run ends.
:::

:::question Two allowed inputs {#l1-q-t1-1k}
From Tutorial 1, Question 1k. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\{\varepsilon,0\}$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\{\varepsilon,0\}$.

**Find.** A DFA for the specified language.

**Method.** Give the empty string and the single 0 their own accepting states.

$S$ represents the empty string. Its 0 move reaches $Z$, the single allowed nonempty word. Its 1 move rules out both words. From $Z$, either further bit also rules out both words, so go to $D$ and stay.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to S$ (accept) | $Z$ | $D$ |
| $Z$ (accept) | $D$ | $D$ |
| $D$ | $D$ | $D$ |

Before reading $0$, the state is $S$. On the first $0$, the table gives $Z$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $0$ | $0$ | $Z$ | $\delta(S,0)$ |

$0$ is accepted.

Before reading $00$, the state is $S$. On the first $0$, the table gives $Z$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $0$ | $0$ | $Z$ | $\delta(S,0)$ |
| $0$ | $00$ | $D$ | $\delta(Z,0)$ |

$00$ is rejected.

**Check.** Compare the complete inputs with the two allowed strings. $0$ is on the list and $00$ is absent. Ending before the first bit leaves the run at an accepting start.

**Answer.** **Start** $S$. **Accept set** $\{S, Z\}$.
:::

{{fig:l1-t1-1k}} draws the transitions in the solution.

:::diagram l1-t1-1k
DFA for Tutorial 1, Question 1k.
:::

:::explain
The entry arrow marks $S$. The accept set is $\{S, Z\}$, and double circles mark its members. Follow the arrows on $00$ and locate the state where the run ends.
:::

:::question Even 0s or exactly two 1s {#l1-q-t1-1l}
From Tutorial 1, Question 1l. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\{w\mid w\text{ contains an even number of }0\text{s or exactly two }1\text{s}\}$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\{w\mid w\text{ contains an even number of }0\text{s or exactly two }1\text{s}\}$.

**Find.** A DFA for the specified language.

**Method.** Keep zero parity and count the 1s to the first value above two.

In $q_{zo}$, $z$ is the remainder of the 0-count modulo two. The $o$ index counts 1s until three, with three meaning three or more. A 0 swaps the two parity states in its column. A 1 advances the count in its row, saturating at three. Mark the even row and the column for exactly two 1s because either condition suffices.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to q_{00}$ (accept) | $q_{10}$ | $q_{01}$ |
| $q_{10}$ | $q_{00}$ | $q_{11}$ |
| $q_{01}$ (accept) | $q_{11}$ | $q_{02}$ |
| $q_{11}$ | $q_{01}$ | $q_{12}$ |
| $q_{02}$ (accept) | $q_{12}$ | $q_{03}$ |
| $q_{12}$ (accept) | $q_{02}$ | $q_{13}$ |
| $q_{03}$ (accept) | $q_{13}$ | $q_{03}$ |
| $q_{13}$ | $q_{03}$ | $q_{13}$ |

Before reading $011$, the state is $q_{00}$. On the first $0$, the table gives $q_{10}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $q_{00}$ | Initial state or start closure |
| $0$ | $0$ | $q_{10}$ | $\delta(q_{00},0)$ |
| $1$ | $01$ | $q_{11}$ | $\delta(q_{10},1)$ |
| $1$ | $011$ | $q_{12}$ | $\delta(q_{11},1)$ |

$011$ is accepted.

Before reading $0111$, the state is $q_{00}$. On the first $0$, the table gives $q_{10}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $q_{00}$ | Initial state or start closure |
| $0$ | $0$ | $q_{10}$ | $\delta(q_{00},0)$ |
| $1$ | $01$ | $q_{11}$ | $\delta(q_{10},1)$ |
| $1$ | $011$ | $q_{12}$ | $\delta(q_{11},1)$ |
| $1$ | $0111$ | $q_{13}$ | $\delta(q_{12},1)$ |

$0111$ is rejected.

**Check.** Count directly. $011$ has one 0 and two 1s, so the second test passes. $0111$ has one 0 and three 1s, so both tests fail. On $00111$, the first test alone passes.

**Answer.** **Start** $q_{00}$. **Accept set** $\{q_{00}, q_{01}, q_{02}, q_{12}, q_{03}\}$.
:::

{{fig:l1-t1-1l}} draws the transitions in the solution.

:::diagram l1-t1-1l
DFA for Tutorial 1, Question 1l.
:::

:::explain
The entry arrow marks $q_{00}$. The accept set is $\{q_{00}, q_{01}, q_{02}, q_{12}, q_{03}\}$, and double circles mark its members. Follow the arrows on $0111$ and locate the state where the run ends.
:::

:::question The empty language {#l1-q-t1-1m}
From Tutorial 1, Question 1m. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\emptyset$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\emptyset$.

**Find.** A DFA for the specified language.

**Method.** Use a state that rejects and loops so that a run is defined on any binary input.

At the start $S$ rejects the empty string. Either bit returns to $S$. Thus by induction on the input length the run ends there for every string.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to S$ | $S$ | $S$ |

Before reading $01$, the state is $S$. On the first $0$, the table gives $S$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $0$ | $0$ | $S$ | $\delta(S,0)$ |
| $1$ | $01$ | $S$ | $\delta(S,1)$ |

$01$ is rejected.

**Check.** Any accepted string would need to end in a member of the accept set. That set is empty, so an accepted trace is impossible.

**Answer.** **Start** $S$. **Accept set** $\emptyset$. Its language is **empty**.
:::

{{fig:l1-t1-1m}} draws the transitions in the solution.

:::diagram l1-t1-1m
DFA for Tutorial 1, Question 1m.
:::

:::explain
The entry arrow marks $S$. The accept set is $\emptyset$, and double circles mark its members. Follow the arrows on $01$ and locate the state where the run ends.
:::

:::question All nonempty strings {#l1-q-t1-1n}
From Tutorial 1, Question 1n. Give a state diagram of a DFA over $\Sigma=\{0,1\}$ that recognizes $\Sigma^*\setminus\{\varepsilon\}$.
:::

:::solution
**Given.** The alphabet $\Sigma=\{0,1\}$ and the target $\Sigma^*\setminus\{\varepsilon\}$.

**Find.** A DFA for the specified language.

**Method.** Distinguish zero bits read from at least one bit read.

The start state $S$ represents zero bits and rejects. Either first bit leads to $Y$. Both loops at $Y$ preserve the fact that at least one bit has been read.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to S$ | $Y$ | $Y$ |
| $Y$ (accept) | $Y$ | $Y$ |

Before reading $10$, the state is $S$. On the first $1$, the table gives $Y$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $1$ | $1$ | $Y$ | $\delta(S,1)$ |
| $0$ | $10$ | $Y$ | $\delta(Y,0)$ |

$10$ is accepted.

Before reading $\varepsilon$, the state is $S$. The input ends there.

$\varepsilon$ is rejected.

**Check.** Compare lengths directly. $10$ has length two and belongs to the language. The empty string has length zero and is precisely the excluded case.

**Answer.** **Start** $S$. **Accept set** $\{Y\}$.
:::

{{fig:l1-t1-1n}} draws the transitions in the solution.

:::diagram l1-t1-1n
DFA for Tutorial 1, Question 1n.
:::

:::explain
The entry arrow marks $S$. The accept set is $\{Y\}$, and double circles mark its members. Follow the arrows on $\varepsilon$ and locate the state where the run ends.
:::

:::question Collect the prefixes of three words {#l1-q-pp-1}
From Practice Problems, Question 1. A string $\beta\in\Sigma^*$ is a prefix of $\alpha\in\Sigma^*$ if $\alpha=\beta\gamma$ for some $\gamma\in\Sigma^*$. The prefixes of $abaa$ are $\varepsilon,a,ab,aba,abaa$. If $L=\{aab,bab,abab\}$, what is $\operatorname{prefix}(L)$, the set of prefixes of all strings in $L$?
:::

:::solution
**Given.** $L=\{aab,bab,abab\}$. The sheet’s example includes both the empty and full prefix.

**Find.** The union of the prefix sets of the three words.

**Method.** Cut each word at every boundary, including before its first letter and after its last.

1. Make one row for each word. Cut before its first letter to get $\varepsilon$. The next cut in the $aab$ row keeps the first $a$.
2. Continue by increasing the cut length by one letter until it reaches the end of each word. Collect the distinct entries by column.

| Word | Length 0 | Length 1 | Length 2 | Length 3 | Length 4 |
| :- | :- | :- | :- | :- | :- |
| $aab$ | $\varepsilon$ | $a$ | $aa$ | $aab$ | |
| $bab$ | $\varepsilon$ | $b$ | $ba$ | $bab$ | |
| $abab$ | $\varepsilon$ | $a$ | $ab$ | $aba$ | $abab$ |

The prefix $a$ from the first and third rows goes into the set once.

**Check.** Work backwards by stripping the final letter from each full word. The new words are $aa,ba,aba$. Strip again to get $a,b,ab$. The only shorter words these generate are $a$ and $\varepsilon$, already accounted for.

**Answer.** **$\operatorname{prefix}(L)=\{\varepsilon,a,b,aa,ab,ba,aab,aba,bab,abab\}$.**
:::

:::question At most one switch of letter {#l1-q-pp-2}
From Practice Problems, Question 2. Construct a DFA with at most six states for strings over $\{a,b\}$ with any number of $a$s followed by any number of $b$s, or any number of $b$s followed by any number of $a$s.
:::

:::solution
**Given.** Alphabet $\{a,b\}$, either block order and a limit of six states. Either block may have length zero.

**Find.** A DFA for the specified language.

**Method.** Remember whether the string is empty, in its first block, in its second block, or past its second block.

From the empty state $S$, the first letter chooses $A$ for an $a$ block or $B$ for a $b$ block. Repeating that letter keeps the first block. A switch gives $X$ for an $a$ block followed by a $b$ block, and $Y$ for the opposite order. The next switch would require a third block, so it goes to $D$. All states except $D$ describe an allowed block order.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to S$ (accept) | $A$ | $B$ |
| $A$ (accept) | $A$ | $X$ |
| $B$ (accept) | $Y$ | $B$ |
| $X$ (accept) | $D$ | $X$ |
| $Y$ (accept) | $Y$ | $D$ |
| $D$ | $D$ | $D$ |

Before reading $baaa$, the state is $S$. On the first $b$, the table gives $B$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $b$ | $b$ | $B$ | $\delta(S,b)$ |
| $a$ | $ba$ | $Y$ | $\delta(B,a)$ |
| $a$ | $baa$ | $Y$ | $\delta(Y,a)$ |
| $a$ | $baaa$ | $Y$ | $\delta(Y,a)$ |

$baaa$ is accepted.

Before reading $aaba$, the state is $S$. On the first $a$, the table gives $A$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $a$ | $a$ | $A$ | $\delta(S,a)$ |
| $a$ | $aa$ | $A$ | $\delta(A,a)$ |
| $b$ | $aab$ | $X$ | $\delta(A,b)$ |
| $a$ | $aaba$ | $D$ | $\delta(X,a)$ |

$aaba$ is rejected.

**Check.** Split at changes of letter. $baaa$ gives $b$ and $aaa$, so it has one switch. $aaba$ gives $aa$, $b$ and $a$, so it has two. The rows $S,A,B,X,Y,D$ meet the bound of six.

**Answer.** **Start** $S$. **Accept set** $\{S, A, B, X, Y\}$.
:::

:::question Two tests at opposite ends {#l1-q-pp-3}
From Practice Problems, Question 3. Construct a DFA for $L_1$ over $\{0,1\}$. A string $\beta$ is in $L_1$ if and only if $|\beta|>2$, its second symbol is 0, and its second-last symbol is 1.
:::

:::solution
**Given.** Binary inputs of length greater than two with second bit 0 and second-last bit 1.

**Find.** A DFA for the specified language.

**Method.** Check the second bit first, then shift a window that remembers the last two bits.

State $S$ waits for the first bit and $P$ for the second. The second bit 1 fails permanently, so go to $D$. On 0, enter $R_{00}$. At this point the first bit can be discarded: the string has length two and must reject, and the next window needs only the actual final bit 0.

Once the window moves again, its two bits are the actual last two bits. At $R_{xy}$, appending $z$ drops $x$ and gives $R_{yz}$. Hence the two accepting windows start with 1. Neither can be reached on a length-three string, where the second and second-last bit coincide and would need two different values.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to S$ | $P$ | $P$ |
| $P$ | $R_{00}$ | $D$ |
| $R_{00}$ | $R_{00}$ | $R_{01}$ |
| $R_{01}$ | $R_{10}$ | $R_{11}$ |
| $R_{10}$ (accept) | $R_{00}$ | $R_{01}$ |
| $R_{11}$ (accept) | $R_{10}$ | $R_{11}$ |
| $D$ | $D$ | $D$ |

Before reading $1010$, the state is $S$. On the first $1$, the table gives $P$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $1$ | $1$ | $P$ | $\delta(S,1)$ |
| $0$ | $10$ | $R_{00}$ | $\delta(P,0)$ |
| $1$ | $101$ | $R_{01}$ | $\delta(R_{00},1)$ |
| $0$ | $1010$ | $R_{10}$ | $\delta(R_{01},0)$ |

$1010$ is accepted.

Before reading $1100$, the state is $S$. On the first $1$, the table gives $P$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $1$ | $1$ | $P$ | $\delta(S,1)$ |
| $1$ | $11$ | $D$ | $\delta(P,1)$ |
| $0$ | $110$ | $D$ | $\delta(D,0)$ |
| $0$ | $1100$ | $D$ | $\delta(D,0)$ |

$1100$ is rejected.

**Check.** Read the indexed positions without a machine. $1010$ has second bit 0 and third bit 1. $1100$ has second bit 1, so an early rejection is correct.

**Answer.** **Start** $S$. **Accept set** $\{R_{10}, R_{11}\}$.
:::

:::question Balance the occurrences of 01 and 10 {#l1-q-pp-4}
From Practice Problems, Question 4. Construct a DFA for $L_3=\{\alpha\in\{0,1\}^*\mid\alpha\text{ has equal numbers of occurrences of }01\text{ and }10\}$.
:::

:::solution
**Given.** Occurrences of $01$ and $10$ at adjacent positions in a binary string.

**Find.** A DFA for the specified language.

**Method.** Use the first and last bits to test whether the changes between bits balance.

A switch from 0 to 1 contributes one $01$, and a switch back contributes one $10$. Switches alternate. When first and last bits agree, the switches pair off. When the ends differ, the first type of switch occurs once more. The empty string has zero of both.

At $S$ no bit has been read. The first bit sets both indices in $Q_{xy}$. Here $x$ is the first bit and $y$ the most recent one. Each new bit changes $y$ and leaves $x$ fixed. Thus $S$ and the equal-index states accept.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to S$ (accept) | $Q_{00}$ | $Q_{11}$ |
| $Q_{00}$ (accept) | $Q_{00}$ | $Q_{01}$ |
| $Q_{01}$ | $Q_{00}$ | $Q_{01}$ |
| $Q_{10}$ | $Q_{10}$ | $Q_{11}$ |
| $Q_{11}$ (accept) | $Q_{10}$ | $Q_{11}$ |

Before reading $01010$, the state is $S$. On the first $0$, the table gives $Q_{00}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $0$ | $0$ | $Q_{00}$ | $\delta(S,0)$ |
| $1$ | $01$ | $Q_{01}$ | $\delta(Q_{00},1)$ |
| $0$ | $010$ | $Q_{00}$ | $\delta(Q_{01},0)$ |
| $1$ | $0101$ | $Q_{01}$ | $\delta(Q_{00},1)$ |
| $0$ | $01010$ | $Q_{00}$ | $\delta(Q_{01},0)$ |

$01010$ is accepted.

Before reading $0101$, the state is $S$. On the first $0$, the table gives $Q_{00}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $0$ | $0$ | $Q_{00}$ | $\delta(S,0)$ |
| $1$ | $01$ | $Q_{01}$ | $\delta(Q_{00},1)$ |
| $0$ | $010$ | $Q_{00}$ | $\delta(Q_{01},0)$ |
| $1$ | $0101$ | $Q_{01}$ | $\delta(Q_{00},1)$ |

$0101$ is rejected.

**Check.** List the length-two windows. $01010$ has $01,10,01,10$, giving two of each. $0101$ has $01,10,01$, giving two of the first and one of the second.

**Answer.** **Start** $S$. **Accept set** $\{S, Q_{00}, Q_{11}\}$.
:::

:::question Two a symbols and a multiple of three {#l1-q-rq-a5}
From Practice Questions on Regular Languages, first list, Question 5. Make a DFA for strings in $\{a,b\}^*$ with exactly two $a$s and length divisible by 3.
:::

:::solution
**Given.** Alphabet $\{a,b\}$. The two tests are the exact $a$-count and divisibility of the length.

**Find.** A DFA for the specified language.

**Method.** Count the $a$s until a third one arrives, and keep the length remainder modulo three.

At $Q_{ir}$, $i$ is the actual $a$-count so far and $r$ is the length remainder. Either letter adds one to length, so advance the second index from 0 to 1 to 2 to 0. A $b$ leaves the first index fixed. An $a$ increases it until a third $a$ forces permanent rejection in $D$. The required indices meet at $Q_{20}$.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to Q_{00}$ | $Q_{11}$ | $Q_{01}$ |
| $Q_{01}$ | $Q_{12}$ | $Q_{02}$ |
| $Q_{02}$ | $Q_{10}$ | $Q_{00}$ |
| $Q_{10}$ | $Q_{21}$ | $Q_{11}$ |
| $Q_{11}$ | $Q_{22}$ | $Q_{12}$ |
| $Q_{12}$ | $Q_{20}$ | $Q_{10}$ |
| $Q_{20}$ (accept) | $D$ | $Q_{21}$ |
| $Q_{21}$ | $D$ | $Q_{22}$ |
| $Q_{22}$ | $D$ | $Q_{20}$ |
| $D$ | $D$ | $D$ |

Before reading $aab$, the state is $Q_{00}$. On the first $a$, the table gives $Q_{11}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_{00}$ | Initial state or start closure |
| $a$ | $a$ | $Q_{11}$ | $\delta(Q_{00},a)$ |
| $a$ | $aa$ | $Q_{22}$ | $\delta(Q_{11},a)$ |
| $b$ | $aab$ | $Q_{20}$ | $\delta(Q_{22},b)$ |

$aab$ is accepted.

Before reading $abaabb$, the state is $Q_{00}$. On the first $a$, the table gives $Q_{11}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_{00}$ | Initial state or start closure |
| $a$ | $a$ | $Q_{11}$ | $\delta(Q_{00},a)$ |
| $b$ | $ab$ | $Q_{12}$ | $\delta(Q_{11},b)$ |
| $a$ | $aba$ | $Q_{20}$ | $\delta(Q_{12},a)$ |
| $a$ | $abaa$ | $D$ | $\delta(Q_{20},a)$ |
| $b$ | $abaab$ | $D$ | $\delta(D,b)$ |
| $b$ | $abaabb$ | $D$ | $\delta(D,b)$ |

$abaabb$ is rejected.

**Check.** Count directly. $aab$ has two $a$s in three positions. $abaabb$ has length six but has three $a$s, so even the right length cannot rescue it.

**Answer.** **Start** $Q_{00}$. **Accept set** $\{Q_{20}\}$.
:::

:::question Increment bits starting at the low end {#l1-q-rq-a17}
From Practice Questions on Regular Languages, first list, Question 17. Design a DFA in the Mealy model that increments a binary number by 1. Read the least significant bit first and the most significant bit last.
:::

:::solution
**Given.** A finite input of binary digits, least significant bit first. A Mealy machine writes an output bit as it reads an input bit.

**Find.** A bit-output machine for adding 1, including a possible extra high bit.

**Method.** Store the carry into the next column of the addition.

Start at $C_1$ with an incoming carry of 1. The state $C_0$ means there is no carry. Add the input bit to that carry. The output is the remainder modulo 2 and the next carry is the quotient on division by 2.

| State | Read 0, write and go to | Read 1, write and go to |
| :- | :- | :- |
| $\to C_1$ | $1,C_0$ (sum 1) | $0,C_1$ (sum 2) |
| $C_0$ | $0,C_0$ (sum 0) | $1,C_0$ (sum 1) |

The sheet calls it a DFA in the Mealy model. Here the result is an output string, so accepting states play no role in deciding the sum. At end of input, append a high 1 if still in $C_1$. A strict Mealy machine has no move at end of input. To get the extra bit with ordinary moves, ask the input source to send one high padding 0.

For input $110$ in read order, start with carry 1. The first input 1 gives sum 2, so the first output is 0 and the carry stays 1.

| Input bit | Carry before | Sum | Output | Carry after | Why |
| :- | :- | :- | :- | :- | :- |
| Start | 1 | | | 1 | Add one to the input. |
| 1 | 1 | $1+1=2$ | 0 | 1 | Two occupies the next column. |
| 1 | 1 | $1+1=2$ | 0 | 1 | The next 1 produces a carry again. |
| 0 | 1 | $0+1=1$ | 1 | 0 | The sum fits in this column. |

For the overflow case $11$, start at $C_1$. The first 1 writes 0 and leaves the carry at 1.

| Input bit | Carry before | Sum | Output | Carry after | Why |
| :- | :- | :- | :- | :- | :- |
| Start | 1 | | | 1 | Add one to the input. |
| 1 | 1 | $1+1=2$ | 0 | 1 | Carry forward. |
| 1 | 1 | $1+1=2$ | 0 | 1 | Carry beyond the last supplied bit. |
| Padding 0 | 1 | $0+1=1$ | 1 | 0 | Write the carry as the new high bit. |

The overflow case shows why returning just the two zeros would give the wrong number.

**Check.** Read the input $11$ in ordinary order. Its value is $2+1=3$. The output in ordinary order is $100$, value 4, which equals $3+1$. Input $110$ in read order has the same value because its last bit is a high 0.

**Answer.** **Start in $C_1$ and use the two carry states in the table.** For fixed-width output, omit the final high bit and interpret the result modulo the corresponding power of two.
:::

:::question Compare two residues {#l1-q-rq-a19}
From Practice Questions on Regular Languages, first list, Question 19. Draw a DFA over $\Sigma=\{a,b\}$ for $L=\{w\mid n_a(w)\bmod 3>n_b(w)\bmod 3\}$.
:::

:::solution
**Given.** $n_a(w)$ and $n_b(w)$ count the occurrences of $a$ and $b$, respectively. The comparison uses their remainders modulo three.

**Find.** A DFA for the specified language.

**Method.** Give each pair of remainders its own state.

Begin at $Q_{00}$ with both counts zero. In $Q_{ij}$, $i$ is the $a$ remainder and $j$ the $b$ remainder. On $a$ advance $i$ and retain $j$. On $b$ retain $i$ and advance $j$. In either coordinate, advancing from 2 gives 0 because adding one to 2 reaches 3. Mark the states with strictly larger first coordinate.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to Q_{00}$ | $Q_{10}$ | $Q_{01}$ |
| $Q_{01}$ | $Q_{11}$ | $Q_{02}$ |
| $Q_{02}$ | $Q_{12}$ | $Q_{00}$ |
| $Q_{10}$ (accept) | $Q_{20}$ | $Q_{11}$ |
| $Q_{11}$ | $Q_{21}$ | $Q_{12}$ |
| $Q_{12}$ | $Q_{22}$ | $Q_{10}$ |
| $Q_{20}$ (accept) | $Q_{00}$ | $Q_{21}$ |
| $Q_{21}$ (accept) | $Q_{01}$ | $Q_{22}$ |
| $Q_{22}$ | $Q_{02}$ | $Q_{20}$ |

Before reading $aab$, the state is $Q_{00}$. On the first $a$, the table gives $Q_{10}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_{00}$ | Initial state or start closure |
| $a$ | $a$ | $Q_{10}$ | $\delta(Q_{00},a)$ |
| $a$ | $aa$ | $Q_{20}$ | $\delta(Q_{10},a)$ |
| $b$ | $aab$ | $Q_{21}$ | $\delta(Q_{20},b)$ |

$aab$ is accepted.

Before reading $aaab$, the state is $Q_{00}$. On the first $a$, the table gives $Q_{10}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_{00}$ | Initial state or start closure |
| $a$ | $a$ | $Q_{10}$ | $\delta(Q_{00},a)$ |
| $a$ | $aa$ | $Q_{20}$ | $\delta(Q_{10},a)$ |
| $a$ | $aaa$ | $Q_{00}$ | $\delta(Q_{20},a)$ |
| $b$ | $aaab$ | $Q_{01}$ | $\delta(Q_{00},b)$ |

$aaab$ is rejected.

**Check.** For $aab$ the remainders are 2 and 1. For $aaab$ the remainders are 0 and 1 because the three $a$s leave remainder 0. This checks that a larger count can have a smaller remainder.

**Answer.** **Start** $Q_{00}$. **Accept set** $\{Q_{10}, Q_{20}, Q_{21}\}$.
:::

{{fig:l1-rq-a19}} draws the transitions in the solution.

:::diagram l1-rq-a19
DFA for the comparison of the two symbol count remainders.
:::

:::explain
The left panel shows $a$ moves and the right panel shows $b$ moves. Each state appears once in each panel. The entry arrows mark $Q_{00}$ and the double circles mark pairs with a larger first remainder. Follow any run by using the same state label when switching panels. Find the $a$ arrow that wraps from first remainder 2 to 0.
:::

:::question Encode rooted R1-trees {#l1-q-rq-b7}
From Practice Questions on Regular Languages, second list, Question 7. An R1-tree has two children at every interior node. Its left child is always a leaf with value 0 or 1. Is there a regular language in bijection with the R1-trees? If so, give a formal DFA and a state transition diagram. Otherwise give a proof.
:::

:::solution
**Given.** An R1-tree has the given left-leaf labels. The final leaf on the right spine carries no additional data in this encoding. A bijection is an encoding with one word per tree and one tree per word.

**Find.** A DFA for the specified language.

**Method.** Read the values of successive left leaves as you follow right children, then record the terminal leaf.

The right children form a single chain because each left child is a leaf. Write its left-leaf values from the root downward as a bit string, then write the terminal marker $\#$ when you reach a leaf on the right. A tree without an interior node is represented by $\#$.

Decode by making one interior node per bit. Attach a left leaf labelled by that bit and continue with the next bit at its right child. The final marker supplies the leaf that ends the chain. Encoding the decoded tree reads the same bits in order. Decoding the encoded tree restores the labels and the only possible shape, so these two operations are inverses.

The formal machine is $(\{S,F,D\},\{0,1,\#\},\delta,S,\{F\})$, with $\delta$ below. $S$ reads the chain, $F$ has read its end marker, and $D$ means input occurred after the marker.

| State | On $0$ | On $1$ | On $\#$ |
| :- | :- | :- | :- |
| $\to S$ | $S$ | $S$ | $F$ |
| $F$ (accept) | $D$ | $D$ | $D$ |
| $D$ | $D$ | $D$ | $D$ |

Before reading $01\#$, the state is $S$. On the first $0$, the table gives $S$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $0$ | $0$ | $S$ | $\delta(S,0)$ |
| $1$ | $01$ | $S$ | $\delta(S,1)$ |
| $\#$ | $01\#$ | $F$ | $\delta(S,\#)$ |

$01\#$ is accepted.

Before reading $0\#1$, the state is $S$. On the first $0$, the table gives $S$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $0$ | $0$ | $S$ | $\delta(S,0)$ |
| $\#$ | $0\#$ | $F$ | $\delta(S,\#)$ |
| $1$ | $0\#1$ | $D$ | $\delta(F,1)$ |

$0\#1$ is rejected.

**Check.** Decode the accepted word into a root whose left leaf is 0 and whose right child has left leaf 1 and right leaf terminal. The rejected word stops the chain after 0 and then tries to add another interior node after the terminal leaf.

**Answer.** **Start** $S$. **Accept set** $\{F\}$.
:::

{{fig:l1-rq-b7}} draws the transitions in the solution.

:::diagram l1-rq-b7
DFA for Practice Questions on Regular Languages, second list, Question 7.
:::

:::explain
The entry arrow marks $S$. The accept set is $\{F\}$, and double circles mark its members. Follow the arrows on $0\#1$ and locate the state where the run ends.
:::

:::question Control a library robot {#l1-q-rq-b8a}
From Practice Questions on Regular Languages, second list, Question 8a. Suppose a robot should wander randomly through the library. If it finds a book off the shelves, it should take it to the book return bin. If it runs low on energy, it should go to an open outlet and plug in for 30 minutes. Give the formal definition and a state transition diagram of a reasonable DFA to control this behavior.
:::

:::solution
**Given.** The wandering, book return and charging tasks. The charger reports when a 30-minute interval has elapsed.

**Find.** A formal DFA and state diagram for the robot’s event-driven controller.

**Method.** Keep the current task and retain the fact that the robot holds a book during a charge.

Let $r$ report a random route choice for a wandering step, $b$ a book found, $k$ a bin reached, $l$ low energy, $o$ an open outlet reached, and $t$ 30 minutes elapsed since plugging in. The route chooser supplies the random choices. Given the events, the state updates are deterministic. Treat simultaneous events in low-energy-first order.

State $W$ wanders, and a book event picks up the book and enters $B$, which heads for the return bin. Arrival there returns the book and moves back to $W$. A low-energy event leaves either task for $O_i$, which heads for an outlet. Here $i=1$ carries the book and $i=0$ carries none. Arrival at an outlet starts the timer and enters $C_i$, which stays plugged in until $t$. Then the robot unplugs and resumes the task remembered by $i$.

A self-loop means continue the current task, with a new wandering step on $r$ at $W$. The start is $W$ with no book. Choose $F=\{W\}$ to mark event sequences that end ready to wander. Sequences ending elsewhere are valid work in progress.

The input alphabet is $\{r,b,k,l,o,t\}$, the states are $\{W,B,O_0,O_1,C_0,C_1\}$, and $\delta$ is given below.

| State | On $r$ | On $b$ | On $k$ | On $l$ | On $o$ | On $t$ |
| :- | :- | :- | :- | :- | :- | :- |
| $\to W$ (accept) | $W$ | $B$ | $W$ | $O_0$ | $W$ | $W$ |
| $B$ | $B$ | $B$ | $W$ | $O_1$ | $B$ | $B$ |
| $O_0$ | $O_0$ | $O_0$ | $O_0$ | $O_0$ | $C_0$ | $O_0$ |
| $O_1$ | $O_1$ | $O_1$ | $O_1$ | $O_1$ | $C_1$ | $O_1$ |
| $C_0$ | $C_0$ | $C_0$ | $C_0$ | $C_0$ | $C_0$ | $W$ |
| $C_1$ | $C_1$ | $C_1$ | $C_1$ | $C_1$ | $C_1$ | $B$ |

Before reading $rlotbk$, the state is $W$. On the first $r$, the table gives $W$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $W$ | Initial state or start closure |
| $r$ | $r$ | $W$ | $\delta(W,r)$ |
| $l$ | $rl$ | $O_0$ | $\delta(W,l)$ |
| $o$ | $rlo$ | $C_0$ | $\delta(O_0,o)$ |
| $t$ | $rlot$ | $W$ | $\delta(C_0,t)$ |
| $b$ | $rlotb$ | $B$ | $\delta(W,b)$ |
| $k$ | $rlotbk$ | $W$ | $\delta(B,k)$ |

The event sequence ends at $W$, so the DFA accepts.

Before reading $blot$, the state is $W$. On the first $b$, the table gives $B$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $W$ | Initial state or start closure |
| $b$ | $b$ | $B$ | $\delta(W,b)$ |
| $l$ | $bl$ | $O_1$ | $\delta(B,l)$ |
| $o$ | $blo$ | $C_1$ | $\delta(O_1,o)$ |
| $t$ | $blot$ | $B$ | $\delta(C_1,t)$ |

The event sequence ends at $B$, so the DFA rejects.

**Check.** Read the second event log as an inventory check. Picking up the book adds one and no bin-arrival event removes it. Charging therefore ends with the book still aboard, so a return to wandering would be premature.

**Answer.** **$(\{W,B,O_0,O_1,C_0,C_1\},\{r,b,k,l,o,t\},\delta,W,\{W\})$**, with the transition table above.
:::

{{fig:l1-rq-b8a}} draws the transitions in the solution.

:::diagram l1-rq-b8a
State transitions of the library robot controller.
:::

:::explain
The entry arrow and double circle mark the wandering state $W$. The top row handles charging without a book and the bottom row handles charging with a book. Follow $l,o,t$ from $B$ to find the task that resumes.
:::

:::question Extend the library robot to handle faults {#l1-q-rq-b8b}
From Practice Questions on Regular Languages, second list, Question 8b. Give a method for adding states and transitions to the library robot in part (a) to deal with problems such as people blocking its path or essential sensors failing.
:::

:::solution
**Given.** The robot in part (a) has alphabet $\{r,b,k,l,o,t\}$, start $W$, and the following task states. Introduce reports $u$ for a blocked travel path, $v$ for a clear path, $f$ for an essential sensor failure, and $s$ for sensor health restored after testing.

**Find.** A finite rule for adding fault and recovery transitions while preserving the original tasks.

**Method.** Save the current task when the robot stops and keep separate flags for a blocked path and failed sensing.

| State | On $r$ | On $b$ | On $k$ | On $l$ | On $o$ | On $t$ |
| :- | :- | :- | :- | :- | :- | :- |
| $\to W$ (accept) | $W$ | $B$ | $W$ | $O_0$ | $W$ | $W$ |
| $B$ | $B$ | $B$ | $W$ | $O_1$ | $B$ | $B$ |
| $O_0$ | $O_0$ | $O_0$ | $O_0$ | $O_0$ | $C_0$ | $O_0$ |
| $O_1$ | $O_1$ | $O_1$ | $O_1$ | $O_1$ | $C_1$ | $O_1$ |
| $C_0$ | $C_0$ | $C_0$ | $C_0$ | $C_0$ | $C_0$ | $W$ |
| $C_1$ | $C_1$ | $C_1$ | $C_1$ | $C_1$ | $C_1$ | $B$ |

For each old state $q$, use the extended state $(q,i,j)$. Bit $i$ records a blocked path and $j$ records unusable sensors. The start is $(W,0,0)$. A report changes just the specified flag. The rules below cover all states and events.

| Event | State after $(q,i,j)$ |
| :- | :- |
| $u$ | $(q,1,j)$ |
| $v$ | $(q,0,j)$ |
| $f$ | $(q,i,1)$ |
| $s$ | $(q,i,0)$ |
| Original event $x$, with $i=j=0$ | $(\delta(q,x),0,0)$ |
| Original event $x$, with $i=1$ or $j=1$ | $(q,i,j)$ |

Hold motion while either flag is set. In the model, station timers and services are resumed when the flags clear, and relevant status reports are then sent again. Keep $(W,0,0)$ as the accepting state.

Before reading $burfsvk$, start at $(W,0,0)$. The first $b$ picks up a book, so the saved task becomes $B$.

| Event | New state | Why |
| :- | :- | :- |
| $b$ | $(B,0,0)$ | Pick up the book. |
| $u$ | $(B,1,0)$ | Set the blocked flag. |
| $r$ | $(B,1,0)$ | The robot is paused. |
| $f$ | $(B,1,1)$ | Set the sensor flag as well. |
| $s$ | $(B,1,0)$ | The sensor recovers, but the path remains blocked. |
| $v$ | $(B,0,0)$ | Clear the remaining flag. |
| $k$ | $(W,0,0)$ | Return the book and accept. |

Before reading $bu$, start at $(W,0,0)$. The $b$ enters $(B,0,0)$ again. The $u$ makes $(B,1,0)$ the final state of this run, so it rejects.

**Check.** Remove reports that take place during pauses and run the resulting task log. The first log has the task events $bk$, one pickup and one return. The second has just $b$, so it still owes a return and has an unresolved blockage.

**Answer.** **Use two independent flags and the transition table above.** The flags let one fault clear while the other keeps the robot paused.
:::

:::question Schedule calls for a four-floor elevator {#l1-q-rq-b9}
From Practice Questions on Regular Languages, second list, Question 9. Give the formal definition and state diagram of a DFA controlling a four-floor elevator. It must handle button presses requesting up or down from any floor at any time. Discuss your design choices and the role of time. Defend the input alphabet, transitions, start state and final states.
:::

:::solution
**Given.** The four floors form $I=\{1,2,3,4\}$. Take up and down buttons to be landing calls. An arrival serves both calls at that landing by opening the door. Use a separate time event to let the controller travel or wait.

**Find.** A DFA over button and time events whose states determine the next floor and the calls still due.

**Method.** Keep a set of pending floors and travel in the current direction while there is a call ahead.

The state is $(i,d,P)$. Here $i\in I$ is the current floor, $d\in\{U,D\}$ is the last travel direction, and $P\subseteq I\setminus\{i\}$ is the set of pending floors. Use all such triples. Start at $(1,U,\emptyset)$ and let the accept set be the states with $P=\emptyset$. Acceptance here means the controller has cleared its calls.

The alphabet is $\{U_j,D_j\mid j\in I\}\cup\{t\}$. A button event tells the floor and direction requested. This collective-stop model remembers the floor, since opening there serves the landing's calls. A tick $t$ means that the controller can move one floor. Movement and door actions occur at ticks or on a call at the current floor. Between ticks, button events can be queued even during travel. Assume no door delay in the model, or have the tick source wait for the door cycle to finish.

When $P$ is nonempty, let $d'$ be $d$ if there is a pending floor ahead in direction $d$. Otherwise let $d'$ be the other direction. Then let $j$ be the adjacent floor in direction $d'$. It lies in $I$ because at least one pending floor lies ahead in that direction. The cases below define every transition.

| Event and condition | Next state | Action |
| :- | :- | :- |
| $U_i$ or $D_i$ | $(i,d,P)$ | Open at the current floor. |
| $U_j$ or $D_j$, $j\ne i$ | $(i,d,P\cup\{j\})$ | Store the call. |
| $t$, $P=\emptyset$ | $(i,d,P)$ | Wait. |
| $t$, $P\ne\emptyset$ | $(j,d',P\setminus\{j\})$ | Move one floor and open if $j\in P$. |

Each sweep travels towards one end until the calls ahead run out. It then reverses if calls remain. A pending floor is served when the elevator reaches it, since that arrival removes it from the set.

For a run with events $U_4,t,D_1,t,t,t,t,t$, start at $(1,U,\emptyset)$. The first button stores floor 4 without moving the car.

| Event | State after | Why |
| :- | :- | :- |
| $U_4$ | $(1,U,\{4\})$ | Store floor 4. |
| $t$ | $(2,U,\{4\})$ | Move up. |
| $D_1$ | $(2,U,\{1,4\})$ | Store a call behind the car. |
| $t$ | $(3,U,\{1,4\})$ | There is a call ahead. |
| $t$ | $(4,U,\{1\})$ | Open at 4 and remove its call. |
| $t$ | $(3,D,\{1\})$ | No call ahead, so reverse. |
| $t$ | $(2,D,\{1\})$ | Move down. |
| $t$ | $(1,D,\emptyset)$ | Open at 1 and accept. |

For a run ending early, start at $(1,U,\emptyset)$. On $D_3$, store floor 3 and enter $(1,U,\{3\})$. A tick takes it to $(2,U,\{3\})$. The sequence rejects because a call is still waiting.

**Check.** Check floor distance against the call log. The first run must go three floors from 1 to 4, then three from 4 to 1, so it needs six ticks to clear both calls. The second calls floor 3 from floor 1 and supplies one tick, which is one short.

**Answer.** **The DFA uses state $(i,d,P)$, start $(1,U,\emptyset)$, and accepts exactly when $P=\emptyset$.** The table specifies its four kinds of transition.
:::

{{fig:l1-rq-b9}} draws the transitions in the solution.

:::diagram l1-rq-b9
State diagram schema for the four-floor elevator.
:::

:::explain
Each box contains the states with one current floor $i$. The entry arrow marks $(1,U,\emptyset)$. A request changes the pending set within a box. A tick either waits in that box or moves along a floor arrow. Within a box, its states with $P=\emptyset$ accept. Find the box reached by the first moving tick from floor 1.
:::

:::question Track the least significant sum bit {#l1-q-rq-b20}
From Practice Questions on Regular Languages, second list, Question 20. Design a finite state machine that finds the least significant bit in the sum of two binary numbers. Use $\Sigma=\{00,01,10,11\}$ for the serial pairs of input bits. The machine must be in a final state when the least significant bit of the present sum is 1. The sheet notes that finite state machines can extend the addition technique to further sum bits.
:::

:::solution
**Given.** One symbol gives two bits in the same column. Use least significant pairs first for the primary construction. The sheet leaves the order implicit, so the table also covers most significant pairs first when “present sum” means the sum of the two prefixes received.

**Find.** A finite state machine whose final states represent sum bit 1.

**Method.** A sum is odd exactly when one summand is odd and the other even.

The pairs $01$ and $10$ have unequal bits and give an odd column sum. The pairs $00$ and $11$ give an even sum. Columns above the units column have even place values, so they contribute an even amount regardless of carries.

For least significant first, the first pair fixes the result. State $S$ waits for it. State $E$ means the sum bit is 0 and $O$ means it is 1. Start in $S$ and accept at $O$. For most significant first, the latest pair is the units column of the prefixes seen so far. Use just $E,O$, initially $E$, and again accept at $O$.

| Read order | State | $00$ | $01$ | $10$ | $11$ |
| :- | :- | :- | :- | :- | :- |
| Low first | $\to S$ | $E$ | $O$ | $O$ | $E$ |
| Low first | $E$ | $E$ | $E$ | $E$ | $E$ |
| Low first | $O$ | $O$ | $O$ | $O$ | $O$ |
| High first | $\to E$ | $E$ | $O$ | $O$ | $E$ |
| High first | $O$ | $E$ | $O$ | $O$ | $E$ |

1. **Low first.** Start in $S$ for the low-first pair sequence $(01,11)$. The $01$ enters $O$ and $11$ stays at $O$, so the run accepts. For $(11,01)$ in this order the first pair takes $S$ to $E$, and the second keeps it there, so the run rejects.

2. **High first.** Read the two pair sequences in high-first order. $(01,11)$ takes $E$ to $O$ and then to $E$, so it rejects. $(11,01)$ takes $E$ to $E$ and then to $O$, so it accepts. Adding further bits of the sum requires also tracking the carry into the next column, which A17 illustrates.

**Check.** Convert the low-first $(01,11)$ to numbers 2 and 3, giving $2+3=5$, odd. For low-first $(11,01)$ the numbers are 1 and 3, giving $1+3=4$, even. Reversing the pair order for either example gives its corresponding high-first input.

**Answer.** **For low-first input use the three-state machine and accept in $O$.** In high-first order, use the two-state rule that updates the sum bit after every pair.
:::

:::question Both symbol counts divisible by three {#l1-q-rq-c1}
From Practice Questions on Regular Languages, third list, Question 1. Construct a DFA for $L=\{w\in\{a,b\}^*\mid n_a(w)\bmod 3=n_b(w)\bmod 3=0\}$.
:::

:::solution
**Given.** $n_a(w)$ and $n_b(w)$ are the counts of $a$ and $b$ in $w$.

**Find.** A DFA for the specified language.

**Method.** Keep the count of each symbol modulo three, accepting just when both residues are zero.

At $Q_{ij}$, $i$ records the $a$ remainder and $j$ the $b$ remainder. Start with no letters at $Q_{00}$. An $a$ advances $i$ but leaves $j$ fixed, and a $b$ advances $j$ but leaves $i$ fixed. Since $2+1=3$, an advance from 2 returns that coordinate to 0.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to Q_{00}$ (accept) | $Q_{10}$ | $Q_{01}$ |
| $Q_{01}$ | $Q_{11}$ | $Q_{02}$ |
| $Q_{02}$ | $Q_{12}$ | $Q_{00}$ |
| $Q_{10}$ | $Q_{20}$ | $Q_{11}$ |
| $Q_{11}$ | $Q_{21}$ | $Q_{12}$ |
| $Q_{12}$ | $Q_{22}$ | $Q_{10}$ |
| $Q_{20}$ | $Q_{00}$ | $Q_{21}$ |
| $Q_{21}$ | $Q_{01}$ | $Q_{22}$ |
| $Q_{22}$ | $Q_{02}$ | $Q_{20}$ |

Before reading $ababab$, the state is $Q_{00}$. On the first $a$, the table gives $Q_{10}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_{00}$ | Initial state or start closure |
| $a$ | $a$ | $Q_{10}$ | $\delta(Q_{00},a)$ |
| $b$ | $ab$ | $Q_{11}$ | $\delta(Q_{10},b)$ |
| $a$ | $aba$ | $Q_{21}$ | $\delta(Q_{11},a)$ |
| $b$ | $abab$ | $Q_{22}$ | $\delta(Q_{21},b)$ |
| $a$ | $ababa$ | $Q_{02}$ | $\delta(Q_{22},a)$ |
| $b$ | $ababab$ | $Q_{00}$ | $\delta(Q_{02},b)$ |

$ababab$ is accepted.

Before reading $aaab$, the state is $Q_{00}$. On the first $a$, the table gives $Q_{10}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_{00}$ | Initial state or start closure |
| $a$ | $a$ | $Q_{10}$ | $\delta(Q_{00},a)$ |
| $a$ | $aa$ | $Q_{20}$ | $\delta(Q_{10},a)$ |
| $a$ | $aaa$ | $Q_{00}$ | $\delta(Q_{20},a)$ |
| $b$ | $aaab$ | $Q_{01}$ | $\delta(Q_{00},b)$ |

$aaab$ is rejected.

**Check.** Count $a$ and $b$ directly. $ababab$ has three of each. $aaab$ has three $a$s and one $b$, so the second count fails.

**Answer.** **Start** $Q_{00}$. **Accept set** $\{Q_{00}\}$.
:::

:::question An initial block followed by a residue condition {#l1-q-rq-c2}
From Practice Questions on Regular Languages, third list, Question 2. Construct a DFA for $L=\{a^nb^m\mid n\ge 1,\ m\bmod 3=1\}$.
:::

:::solution
**Given.** The input has an $a$ block with $n\ge 1$. Its $b$ block must leave remainder one modulo three.

**Find.** A DFA for the specified language.

**Method.** Verify the block order and count the $b$s modulo three.

Start at $S$. A first $a$ enters $A$, where further $a$s are allowed. A first $b$ fails because the $a$ block would be missing. After the first $b$ from $A$, the states $B_1,B_2,B_0$ track the residue by cycling on $b$. An $a$ from there reverses the required block order, so it goes to $D$.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to S$ | $A$ | $D$ |
| $A$ | $A$ | $B_1$ |
| $B_1$ (accept) | $D$ | $B_2$ |
| $B_2$ | $D$ | $B_0$ |
| $B_0$ | $D$ | $B_1$ |
| $D$ | $D$ | $D$ |

Before reading $aabbbb$, the state is $S$. On the first $a$, the table gives $A$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $a$ | $a$ | $A$ | $\delta(S,a)$ |
| $a$ | $aa$ | $A$ | $\delta(A,a)$ |
| $b$ | $aab$ | $B_1$ | $\delta(A,b)$ |
| $b$ | $aabb$ | $B_2$ | $\delta(B_1,b)$ |
| $b$ | $aabbb$ | $B_0$ | $\delta(B_2,b)$ |
| $b$ | $aabbbb$ | $B_1$ | $\delta(B_0,b)$ |

$aabbbb$ is accepted.

Before reading $aaabbb$, the state is $S$. On the first $a$, the table gives $A$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $a$ | $a$ | $A$ | $\delta(S,a)$ |
| $a$ | $aa$ | $A$ | $\delta(A,a)$ |
| $a$ | $aaa$ | $A$ | $\delta(A,a)$ |
| $b$ | $aaab$ | $B_1$ | $\delta(A,b)$ |
| $b$ | $aaabb$ | $B_2$ | $\delta(B_1,b)$ |
| $b$ | $aaabbb$ | $B_0$ | $\delta(B_2,b)$ |

$aaabbb$ is rejected.

**Check.** Split into blocks. $aabbbb$ has $n=2$ and $m=4=3+1$. $aaabbb$ has $n=3$ and $m=3$, whose residue is zero.

**Answer.** **Start** $S$. **Accept set** $\{B_1\}$.
:::

:::question A two-letter word and its reverse {#l1-q-rq-c3}
From Practice Questions on Regular Languages, third list, Question 3. Construct a DFA for the language written $L=\{ww^R\mid |w|=2,\ \Sigma=\{a,b\}^*\}$.
:::

:::solution
**Given.** The source writes $\Sigma=\{a,b\}^*$. The alphabet is $\{a,b\}$ and the star gives the set of words over it. The superscript $R$ reverses the symbols of a word.

**Find.** A DFA for the specified language.

**Method.** Read the first two letters, then demand those letters in reverse order.

The first letter takes $S$ to $A$ on $a$ or $B$ on $b$. After two letters, $P,Q,R,T$ mean the prefix is $aa,ab,ba,bb$, respectively. The third must match the second. Thus $P,R$ require $a$, and $Q,T$ require $b$.

After a correct third letter, $X$ means the fourth must be $a$ and $Y$ means it must be $b$, as determined by the first letter. The correct fourth letter reaches $F$. A mismatch or any fifth letter goes to $D$.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to S$ | $A$ | $B$ |
| $A$ | $P$ | $Q$ |
| $B$ | $R$ | $T$ |
| $P$ | $X$ | $D$ |
| $Q$ | $D$ | $X$ |
| $R$ | $Y$ | $D$ |
| $T$ | $D$ | $Y$ |
| $X$ | $F$ | $D$ |
| $Y$ | $D$ | $F$ |
| $F$ (accept) | $D$ | $D$ |
| $D$ | $D$ | $D$ |

Before reading $baab$, the state is $S$. On the first $b$, the table gives $B$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $b$ | $b$ | $B$ | $\delta(S,b)$ |
| $a$ | $ba$ | $R$ | $\delta(B,a)$ |
| $a$ | $baa$ | $Y$ | $\delta(R,a)$ |
| $b$ | $baab$ | $F$ | $\delta(Y,b)$ |

$baab$ is accepted.

Before reading $baba$, the state is $S$. On the first $b$, the table gives $B$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $b$ | $b$ | $B$ | $\delta(S,b)$ |
| $a$ | $ba$ | $R$ | $\delta(B,a)$ |
| $b$ | $bab$ | $D$ | $\delta(R,b)$ |
| $a$ | $baba$ | $D$ | $\delta(D,a)$ |

$baba$ is rejected.

**Check.** List the four words by reversing the four possible first halves. They are $aaaa,abba,baab,bbbb$. Only the first traced input appears on the list.

**Answer.** **Start** $S$. **Accept set** $\{F\}$.
:::

:::question Put b in the second position {#l1-q-rq-c4}
From Practice Questions on Regular Languages, third list, Question 4. Construct a minimal DFA over $\{a,b\}$ whose second symbol from the left is $b$.
:::

:::solution
**Given.** Alphabet $\{a,b\}$. The second symbol must exist and be $b$.

**Find.** A DFA for the specified language.

**Method.** Count the positions until the second letter determines the result.

Before deciding, $Q_i$ records that $i$ letters have been read, with $Q_0$ the start. Reading 1 letter takes it to $Q_1$. From there, $b$ goes to $Y$ and $a$ goes to $D$. Continuing after that point does not change the letter already tested.

For minimality, all counting states are reached by taking prefixes of $a^{1}$. The prefix $a^{2}$ reaches $D$, and $a^{1}b$ reaches $Y$. Two prefixes reaching the same state would agree on whether every common continuation makes them accept. From $Q_i$ the shortest accepting continuation has length $2-i$, since the remaining count can be filled by $a$ up to the final required $b$. From $Y$ the shortest length is 0 and from $D$ no continuation works. For any two different such distances, a shortest continuation for the smaller one separates the states. Thus the construction needs all $4$ states.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to Q_0$ | $Q_1$ | $Q_1$ |
| $Q_1$ | $D$ | $Y$ |
| $Y$ (accept) | $Y$ | $Y$ |
| $D$ | $D$ | $D$ |

Before reading $bba$, the state is $Q_0$. On the first $b$, the table gives $Q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_0$ | Initial state or start closure |
| $b$ | $b$ | $Q_1$ | $\delta(Q_0,b)$ |
| $b$ | $bb$ | $Y$ | $\delta(Q_1,b)$ |
| $a$ | $bba$ | $Y$ | $\delta(Y,a)$ |

$bba$ is accepted.

Before reading $aaa$, the state is $Q_0$. On the first $a$, the table gives $Q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_0$ | Initial state or start closure |
| $a$ | $a$ | $Q_1$ | $\delta(Q_0,a)$ |
| $a$ | $aa$ | $D$ | $\delta(Q_1,a)$ |
| $a$ | $aaa$ | $D$ | $\delta(D,a)$ |

$aaa$ is rejected.

**Check.** Read position 2 in the given inputs directly. It is $b$ in $bba$ and $a$ in $aaa$. The empty continuation separates $Y$ from any unfinished count.

**Answer.** **Start** $Q_0$. **Accept set** $\{Y\}$.
:::

:::question Put b in the third position {#l1-q-rq-c5}
From Practice Questions on Regular Languages, third list, Question 5. Construct a minimal DFA over $\{a,b\}$ whose third symbol from the left is $b$.
:::

:::solution
**Given.** Alphabet $\{a,b\}$. The third symbol must exist and be $b$.

**Find.** A DFA for the specified language.

**Method.** Count the positions until the third letter determines the result.

Before deciding, $Q_i$ records that $i$ letters have been read, with $Q_0$ the start. Reading 2 letters takes it to $Q_2$. From there, $b$ goes to $Y$ and $a$ goes to $D$. Continuing after that point does not change the letter already tested.

For minimality, all counting states are reached by taking prefixes of $a^{2}$. The prefix $a^{3}$ reaches $D$, and $a^{2}b$ reaches $Y$. Two prefixes reaching the same state would agree on whether every common continuation makes them accept. From $Q_i$ the shortest accepting continuation has length $3-i$, since the remaining count can be filled by $a$ up to the final required $b$. From $Y$ the shortest length is 0 and from $D$ no continuation works. For any two different such distances, a shortest continuation for the smaller one separates the states. Thus the construction needs all $5$ states.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to Q_0$ | $Q_1$ | $Q_1$ |
| $Q_1$ | $Q_2$ | $Q_2$ |
| $Q_2$ | $D$ | $Y$ |
| $Y$ (accept) | $Y$ | $Y$ |
| $D$ | $D$ | $D$ |

Before reading $aabb$, the state is $Q_0$. On the first $a$, the table gives $Q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_0$ | Initial state or start closure |
| $a$ | $a$ | $Q_1$ | $\delta(Q_0,a)$ |
| $a$ | $aa$ | $Q_2$ | $\delta(Q_1,a)$ |
| $b$ | $aab$ | $Y$ | $\delta(Q_2,b)$ |
| $b$ | $aabb$ | $Y$ | $\delta(Y,b)$ |

$aabb$ is accepted.

Before reading $bbab$, the state is $Q_0$. On the first $b$, the table gives $Q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_0$ | Initial state or start closure |
| $b$ | $b$ | $Q_1$ | $\delta(Q_0,b)$ |
| $b$ | $bb$ | $Q_2$ | $\delta(Q_1,b)$ |
| $a$ | $bba$ | $D$ | $\delta(Q_2,a)$ |
| $b$ | $bbab$ | $D$ | $\delta(D,b)$ |

$bbab$ is rejected.

**Check.** Read position 3 in the given inputs directly. It is $b$ in $aabb$ and $a$ in $bbab$. The empty continuation separates $Y$ from any unfinished count.

**Answer.** **Start** $Q_0$. **Accept set** $\{Y\}$.
:::

:::question Match each a with the very next b {#l1-q-rq-c6}
From Practice Questions on Regular Languages, third list, Question 6. Construct a minimal DFA over $\{a,b\}$ in which every $a$ is followed by a $b$.
:::

:::solution
**Given.** Alphabet $\{a,b\}$. Read “followed by” as “immediately followed by”.

**Find.** A DFA for the specified language.

**Method.** Remember if the previous letter creates an obligation for the next one.

State $S$ has no pending obligation. A $b$ leaves it there and an $a$ enters $P$, which now requires a $b$. Reading that $b$ discharges the obligation and returns to $S$. Another $a$ violates the obligation and enters $D$. Ending at $P$ leaves an unmatched $a$.

To show minimality, $S,P,D$ are reached on $\varepsilon,a,aa$. The empty continuation accepts from $S$ only. The continuation $b$ accepts from $P$ but rejects from $D$. These tests separate every pair, so even a differently named machine needs three distinct states.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to S$ (accept) | $P$ | $S$ |
| $P$ | $D$ | $S$ |
| $D$ | $D$ | $D$ |

Before reading $bab$, the state is $S$. On the first $b$, the table gives $S$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $b$ | $b$ | $S$ | $\delta(S,b)$ |
| $a$ | $ba$ | $P$ | $\delta(S,a)$ |
| $b$ | $bab$ | $S$ | $\delta(P,b)$ |

$bab$ is accepted.

Before reading $aba$, the state is $S$. On the first $a$, the table gives $P$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $a$ | $a$ | $P$ | $\delta(S,a)$ |
| $b$ | $ab$ | $S$ | $\delta(P,b)$ |
| $a$ | $aba$ | $P$ | $\delta(S,a)$ |

$aba$ is rejected.

**Check.** Group $bab$ into $b$ and $ab$. Each group meets the requirement. $aba$ has an $ab$ followed by an $a$ whose required successor is missing.

**Answer.** **Start** $S$. **Accept set** $\{S\}$.
:::

:::question Forbid the adjacent pair ab {#l1-q-rq-c7}
From Practice Questions on Regular Languages, third list, Question 7. Construct a minimal DFA over $\{a,b\}$ in which an $a$ is never followed by a $b$.
:::

:::solution
**Given.** Alphabet $\{a,b\}$. The forbidden pair is an $a$ immediately followed by $b$.

**Find.** A DFA for the specified language.

**Method.** Once the first $a$ appears, allow further $a$s but reject a later $b$.

At $S$ we have read only $b$s, so a $b$ keeps $S$. The first $a$ moves to $A$. More $a$s leave us there. The first $b$ after that run of $a$s is immediately preceded by $a$, so it sends the run to $D$ forever.

The prefixes $\varepsilon,a,ab$ reach $S,A,D$. The empty continuation distinguishes $D$ from the two accepting states. The continuation $b$ distinguishes $S$ from $A$: $b$ is allowed after $\varepsilon$ and $ab$ is forbidden after $a$. Thus all three states are required.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to S$ (accept) | $A$ | $S$ |
| $A$ (accept) | $A$ | $D$ |
| $D$ | $D$ | $D$ |

Before reading $bbaa$, the state is $S$. On the first $b$, the table gives $S$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $b$ | $b$ | $S$ | $\delta(S,b)$ |
| $b$ | $bb$ | $S$ | $\delta(S,b)$ |
| $a$ | $bba$ | $A$ | $\delta(S,a)$ |
| $a$ | $bbaa$ | $A$ | $\delta(A,a)$ |

$bbaa$ is accepted.

Before reading $baab$, the state is $S$. On the first $b$, the table gives $S$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $b$ | $b$ | $S$ | $\delta(S,b)$ |
| $a$ | $ba$ | $A$ | $\delta(S,a)$ |
| $a$ | $baa$ | $A$ | $\delta(A,a)$ |
| $b$ | $baab$ | $D$ | $\delta(A,b)$ |

$baab$ is rejected.

**Check.** Cut each string at the end of its initial $b$ block. $bbaa$ has only $a$s left. $baab$ has $aab$ left and the final pair $ab$ violates the rule.

**Answer.** **Start** $S$. **Accept set** $\{S, A\}$.
:::

:::question Require ab at the start and a separate ba at the end {#l1-q-rq-c8}
From Practice Questions on Regular Languages, third list, Question 8. Construct a minimal DFA for $L=\{abwba\mid w\in\{a,b\}^*\}$.
:::

:::solution
**Given.** The initial $ab$ and the terminal $ba$ are separate, with a possibly empty middle word.

**Find.** A DFA for the specified language.

**Method.** Require the initial two letters, then watch for the final $ba$ in the remaining input.

State $S$ requires $a$ first and $A$ requires $b$ second. Failure goes to $D$. After reading $ab$, enter $N$ with no letters yet in the remainder. State $B$ means the remainder ends in $b$. Appending $a$ at $B$ completes $ba$ and reaches the accepting state $Y$. Another $a$ spoils this suffix, while a $b$ gives a new chance to form $ba$.

All six states occur, on $\varepsilon,a,ab,abb,abba,b$ in the table’s order. Their shortest accepting continuations have lengths 4, 3, 2, 1, 0 and no finite value, respectively. The first two still need the missing prefix letters. $N$ needs $ba$, $B$ needs just $a$, and $Y$ is already final. A continuation attaining the smaller of any pair of finite distances distinguishes those states, and it also distinguishes its state from $D$.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to S$ | $A$ | $D$ |
| $A$ | $D$ | $N$ |
| $N$ | $N$ | $B$ |
| $B$ | $Y$ | $B$ |
| $Y$ (accept) | $N$ | $B$ |
| $D$ | $D$ | $D$ |

Before reading $ababa$, the state is $S$. On the first $a$, the table gives $A$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $a$ | $a$ | $A$ | $\delta(S,a)$ |
| $b$ | $ab$ | $N$ | $\delta(A,b)$ |
| $a$ | $aba$ | $N$ | $\delta(N,a)$ |
| $b$ | $abab$ | $B$ | $\delta(N,b)$ |
| $a$ | $ababa$ | $Y$ | $\delta(B,a)$ |

$ababa$ is accepted.

Before reading $aba$, the state is $S$. On the first $a$, the table gives $A$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $a$ | $a$ | $A$ | $\delta(S,a)$ |
| $b$ | $ab$ | $N$ | $\delta(A,b)$ |
| $a$ | $aba$ | $N$ | $\delta(N,a)$ |

$aba$ is rejected.

**Check.** After removing the first two letters, $ababa$ leaves $aba$, which ends in $ba$. The shorter $aba$ leaves just $a$, so the middle $b$ cannot be used twice.

**Answer.** **Start** $S$. **Accept set** $\{Y\}$.
:::

:::question Cycle through three length residues {#l1-q-rq-c9}
From Practice Questions on Regular Languages, third list, Question 9. Construct a DFA over $\{a,b\}$ for strings with $|w|\bmod 3=0$.
:::

:::solution
**Given.** The alphabet is $\{a,b\}$ and the test is on total length.

**Find.** A DFA for the specified language.

**Method.** Keep the length remainder on division by three.

State $Q_i$ records remainder $i$. Initially length is 0 and the state is $Q_0$. Each letter adds one, so both columns advance through $Q_0,Q_1,Q_2$ and return to $Q_0$. Accept when the remaining count beyond complete groups of three is zero.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to Q_0$ (accept) | $Q_1$ | $Q_1$ |
| $Q_1$ | $Q_2$ | $Q_2$ |
| $Q_2$ | $Q_0$ | $Q_0$ |

Before reading $baa$, the state is $Q_0$. On the first $b$, the table gives $Q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_0$ | Initial state or start closure |
| $b$ | $b$ | $Q_1$ | $\delta(Q_0,b)$ |
| $a$ | $ba$ | $Q_2$ | $\delta(Q_1,a)$ |
| $a$ | $baa$ | $Q_0$ | $\delta(Q_2,a)$ |

$baa$ is accepted.

Before reading $abab$, the state is $Q_0$. On the first $a$, the table gives $Q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_0$ | Initial state or start closure |
| $a$ | $a$ | $Q_1$ | $\delta(Q_0,a)$ |
| $b$ | $ab$ | $Q_2$ | $\delta(Q_1,b)$ |
| $a$ | $aba$ | $Q_0$ | $\delta(Q_2,a)$ |
| $b$ | $abab$ | $Q_1$ | $\delta(Q_0,b)$ |

$abab$ is rejected.

**Check.** Make groups of three without using the DFA. $baa$ makes one full group. $abab$ leaves one letter after its first group.

**Answer.** **Start** $Q_0$. **Accept set** $\{Q_0\}$.
:::

:::question Accept if at least one count is even {#l1-q-rq-c10}
From Practice Questions on Regular Languages, third list, Question 10. Construct a minimal DFA over $\{a,b\}$ for strings where the $a$ count is even, the $b$ count is even, or both are even.
:::

:::solution
**Given.** The two divisibility tests use the counts of $a$ and $b$ modulo two.

**Find.** A DFA for the specified language.

**Method.** Keep both parities and reject just the pair in which both counts are odd.

State $Q_{ij}$ stores the $a$ parity $i$ and $b$ parity $j$. Start at $Q_{00}$ and flip the corresponding bit at each letter. The four pairs are reachable on $\varepsilon,b,a,ab$, respectively.

To distinguish any two different pairs, choose a suffix that takes the first pair to $Q_{11}$. This suffix contains an $a$ if the first coordinate is zero and a $b$ if the second is zero. It flips the same coordinates from either state, so the other pair still differs in at least one coordinate. That one accepts while the first rejects. The four reachable states therefore require four distinct memories.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to Q_{00}$ (accept) | $Q_{10}$ | $Q_{01}$ |
| $Q_{01}$ (accept) | $Q_{11}$ | $Q_{00}$ |
| $Q_{10}$ (accept) | $Q_{00}$ | $Q_{11}$ |
| $Q_{11}$ | $Q_{01}$ | $Q_{10}$ |

Before reading $abba$, the state is $Q_{00}$. On the first $a$, the table gives $Q_{10}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_{00}$ | Initial state or start closure |
| $a$ | $a$ | $Q_{10}$ | $\delta(Q_{00},a)$ |
| $b$ | $ab$ | $Q_{11}$ | $\delta(Q_{10},b)$ |
| $b$ | $abb$ | $Q_{10}$ | $\delta(Q_{11},b)$ |
| $a$ | $abba$ | $Q_{00}$ | $\delta(Q_{10},a)$ |

$abba$ is accepted.

Before reading $abbb$, the state is $Q_{00}$. On the first $a$, the table gives $Q_{10}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_{00}$ | Initial state or start closure |
| $a$ | $a$ | $Q_{10}$ | $\delta(Q_{00},a)$ |
| $b$ | $ab$ | $Q_{11}$ | $\delta(Q_{10},b)$ |
| $b$ | $abb$ | $Q_{10}$ | $\delta(Q_{11},b)$ |
| $b$ | $abbb$ | $Q_{11}$ | $\delta(Q_{10},b)$ |

$abbb$ is rejected.

**Check.** Count directly. $abba$ has two of each. $abbb$ has one $a$ and three $b$s, both odd.

**Answer.** **Start** $Q_{00}$. **Accept set** $\{Q_{00}, Q_{01}, Q_{10}\}$.
:::

:::question Start with a and avoid aa {#l1-q-rq-c11}
From Practice Questions on Regular Languages, third list, Question 11. Construct a DFA for strings over $\{a,b\}$ that start with $a$ and contain no consecutive $a$s.
:::

:::solution
**Given.** Alphabet $\{a,b\}$, required first letter $a$ and forbidden substring $aa$.

**Find.** A DFA for the specified language.

**Method.** Check the first letter, then remember whether the previous letter was $a$.

Start in $S$. A first $b$ sends the run to $D$. Once the first $a$ is read, state $A$ means the last letter is $a$, so the next $a$ makes the forbidden pair and leads to $D$. A $b$ leads to $B$, which can precede either letter without making $aa$. The states $A$ and $B$ accept because the start test has passed and no forbidden pair has formed.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to S$ | $A$ | $D$ |
| $A$ (accept) | $D$ | $B$ |
| $B$ (accept) | $A$ | $B$ |
| $D$ | $D$ | $D$ |

Before reading $abab$, the state is $S$. On the first $a$, the table gives $A$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $a$ | $a$ | $A$ | $\delta(S,a)$ |
| $b$ | $ab$ | $B$ | $\delta(A,b)$ |
| $a$ | $aba$ | $A$ | $\delta(B,a)$ |
| $b$ | $abab$ | $B$ | $\delta(A,b)$ |

$abab$ is accepted.

Before reading $abaa$, the state is $S$. On the first $a$, the table gives $A$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $a$ | $a$ | $A$ | $\delta(S,a)$ |
| $b$ | $ab$ | $B$ | $\delta(A,b)$ |
| $a$ | $aba$ | $A$ | $\delta(B,a)$ |
| $a$ | $abaa$ | $D$ | $\delta(A,a)$ |

$abaa$ is rejected.

**Check.** Check the start and list the adjacent pairs. Both strings start with $a$. $abab$ has $ab,ba,ab$, while $abaa$ has $ab,ba,aa$.

**Answer.** **Start** $S$. **Accept set** $\{A, B\}$.
:::

:::question Two ordered blocks of even total length {#l1-q-rq-c14}
From Practice Questions on Regular Languages, third list, Question 14. Design a DFA for $L=\{a^mb^n\mid m+n\text{ is even}\}$.
:::

:::solution
**Given.** Alphabet $\{a,b\}$, nonnegative exponents, and even total length.

**Find.** A DFA for the specified language.

**Method.** Track length parity together with whether the $b$ block has started.

At $A_i$ no $b$ has appeared and length parity is $i$. Start in $A_0$ because the empty prefix has even length. Another $a$ stays in the $A$ pair of states and flips the parity. The first $b$ flips it and moves into the $B$ pair. Further $b$s flip the parity there. An $a$ at a $B$ state goes to $D$ because the block order has failed. The accepting states are the two live states with parity 0.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to A_0$ (accept) | $A_1$ | $B_1$ |
| $A_1$ | $A_0$ | $B_0$ |
| $B_0$ (accept) | $D$ | $B_1$ |
| $B_1$ | $D$ | $B_0$ |
| $D$ | $D$ | $D$ |

Before reading $aabb$, the state is $A_0$. On the first $a$, the table gives $A_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $A_0$ | Initial state or start closure |
| $a$ | $a$ | $A_1$ | $\delta(A_0,a)$ |
| $a$ | $aa$ | $A_0$ | $\delta(A_1,a)$ |
| $b$ | $aab$ | $B_1$ | $\delta(A_0,b)$ |
| $b$ | $aabb$ | $B_0$ | $\delta(B_1,b)$ |

$aabb$ is accepted.

Before reading $aab$, the state is $A_0$. On the first $a$, the table gives $A_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $A_0$ | Initial state or start closure |
| $a$ | $a$ | $A_1$ | $\delta(A_0,a)$ |
| $a$ | $aa$ | $A_0$ | $\delta(A_1,a)$ |
| $b$ | $aab$ | $B_1$ | $\delta(A_0,b)$ |

$aab$ is rejected.

**Check.** Split $aabb$ as two $a$s and two $b$s, giving $2+2=4$. Split $aab$ as two $a$s and one $b$, giving $2+1=3$.

**Answer.** **Start** $A_0$. **Accept set** $\{A_0, B_0\}$.
:::

:::question Two ordered blocks of odd total length {#l1-q-rq-c15}
From Practice Questions on Regular Languages, third list, Question 15. Design a DFA for $L=\{a^mb^n\mid m+n\text{ is odd}\}$.
:::

:::solution
**Given.** Alphabet $\{a,b\}$, nonnegative exponents, and odd total length.

**Find.** A DFA for the specified language.

**Method.** Track length parity together with whether the $b$ block has started.

At $A_i$ no $b$ has appeared and length parity is $i$. Start in $A_0$ because the empty prefix has even length. Another $a$ stays in the $A$ pair of states and flips the parity. The first $b$ flips it and moves into the $B$ pair. Further $b$s flip the parity there. An $a$ at a $B$ state goes to $D$ because the block order has failed. The accepting states are the two live states with parity 1.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to A_0$ | $A_1$ | $B_1$ |
| $A_1$ (accept) | $A_0$ | $B_0$ |
| $B_0$ | $D$ | $B_1$ |
| $B_1$ (accept) | $D$ | $B_0$ |
| $D$ | $D$ | $D$ |

Before reading $bbb$, the state is $A_0$. On the first $b$, the table gives $B_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $A_0$ | Initial state or start closure |
| $b$ | $b$ | $B_1$ | $\delta(A_0,b)$ |
| $b$ | $bb$ | $B_0$ | $\delta(B_1,b)$ |
| $b$ | $bbb$ | $B_1$ | $\delta(B_0,b)$ |

$bbb$ is accepted.

Before reading $abbaa$, the state is $A_0$. On the first $a$, the table gives $A_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $A_0$ | Initial state or start closure |
| $a$ | $a$ | $A_1$ | $\delta(A_0,a)$ |
| $b$ | $ab$ | $B_0$ | $\delta(A_1,b)$ |
| $b$ | $abb$ | $B_1$ | $\delta(B_0,b)$ |
| $a$ | $abba$ | $D$ | $\delta(B_1,a)$ |
| $a$ | $abbaa$ | $D$ | $\delta(D,a)$ |

$abbaa$ is rejected.

**Check.** The string $bbb$ has length three and its initial $a$ block is empty. The string $abbaa$ also has odd length, but its last two letters follow a $b$, so no split into the required blocks is possible.

**Answer.** **Start** $A_0$. **Accept set** $\{A_1, B_1\}$.
:::

:::question Binary divisibility by two {#l1-q-rq-c16}
From Practice Questions on Regular Languages, third list, Question 16. Construct a DFA for strings over $\{0,1\}$ which are divisible by 2 when interpreted as binary numbers.
:::

:::solution
**Given.** Read most significant bit first and allow leading zeros. As in the running remainder convention, the empty input has value zero.

**Find.** A DFA for the specified language.

**Method.** The low bit controls the parity because higher binary positions have even place values.

State $E$ means the current value is even and $O$ means it is odd. Begin in $E$ for value zero. Appending bit $b$ to value $v$ produces $2v+b$. Since $2v$ is even, bit 0 leads to $E$ and bit 1 leads to $O$, regardless of the previous state.

If only nonempty binary numerals are allowed, add a rejecting start state whose 0 move enters $E$ and whose 1 move enters $O$. Leave the two remainder rows as they are.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to E$ (accept) | $E$ | $O$ |
| $O$ | $E$ | $O$ |

Before reading $1010$, the state is $E$. On the first $1$, the table gives $O$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $E$ | Initial state or start closure |
| $1$ | $1$ | $O$ | $\delta(E,1)$ |
| $0$ | $10$ | $E$ | $\delta(O,0)$ |
| $1$ | $101$ | $O$ | $\delta(E,1)$ |
| $0$ | $1010$ | $E$ | $\delta(O,0)$ |

$1010$ is accepted.

Before reading $1011$, the state is $E$. On the first $1$, the table gives $O$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $E$ | Initial state or start closure |
| $1$ | $1$ | $O$ | $\delta(E,1)$ |
| $0$ | $10$ | $E$ | $\delta(O,0)$ |
| $1$ | $101$ | $O$ | $\delta(E,1)$ |
| $1$ | $1011$ | $O$ | $\delta(O,1)$ |

$1011$ is rejected.

**Check.** With place values, $1010$ is $8+2=10$, and $1011$ is $8+2+1=11$. The first is divisible by 2 and the second is odd.

**Answer.** **Start** $E$. **Accept set** $\{E\}$.
:::

:::question Binary divisibility by three {#l1-q-rq-c17}
From Practice Questions on Regular Languages, third list, Question 17. Construct a DFA for strings over $\{0,1\}$ which are divisible by 3 when interpreted as binary numbers.
:::

:::solution
**Given.** Read the high bit first, allow leading zeros and assign value zero to the empty input as in the chapter.

**Find.** A DFA for the specified language.

**Method.** Replace the remainder $r$ by $(2r+b)\bmod 3$ on the next bit $b$.

If the previous value is $3k+r$, the new value is $2(3k+r)+b=6k+2r+b$. The multiple $6k$ contributes no remainder. Start at $Q_0$ for value zero. Each $Q_r$ stores remainder $r$.

1. From $Q_0$ doubling gives $2\cdot0=0$. On bit 0 the total is $0+0=0$, so stay at $Q_0$.
2. From $Q_0$ on bit 1 the total is $0+1=1$, so go to $Q_1$.
3. From $Q_1$ doubling gives $2\cdot1=2$. On bit 0 the total is $2+0=2$, so go to $Q_2$.
4. From $Q_1$ on bit 1 the total is $2+1=3$. This is divisible by three, so go to $Q_0$.
5. From $Q_2$ doubling gives $2\cdot2=4$. On bit 0 the total is $4+0=4$.
6. The total 4 leaves remainder 1 because $4=3+1$, so go to $Q_1$.
7. From $Q_2$ on bit 1 the total is $4+1=5$. It leaves remainder 2 because $5=3+2$, so go to $Q_2$.

If only nonempty numerals count, add a rejecting start with outgoing edges equal to those from $Q_0$. Keep $Q_0$ accepting for nonempty multiples.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to Q_0$ (accept) | $Q_0$ | $Q_1$ |
| $Q_1$ | $Q_2$ | $Q_0$ |
| $Q_2$ | $Q_1$ | $Q_2$ |

Before reading $1001$, the state is $Q_0$. On the first $1$, the table gives $Q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_0$ | Initial state or start closure |
| $1$ | $1$ | $Q_1$ | $\delta(Q_0,1)$ |
| $0$ | $10$ | $Q_2$ | $\delta(Q_1,0)$ |
| $0$ | $100$ | $Q_1$ | $\delta(Q_2,0)$ |
| $1$ | $1001$ | $Q_0$ | $\delta(Q_1,1)$ |

$1001$ is accepted.

Before reading $1010$, the state is $Q_0$. On the first $1$, the table gives $Q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_0$ | Initial state or start closure |
| $1$ | $1$ | $Q_1$ | $\delta(Q_0,1)$ |
| $0$ | $10$ | $Q_2$ | $\delta(Q_1,0)$ |
| $1$ | $101$ | $Q_2$ | $\delta(Q_2,1)$ |
| $0$ | $1010$ | $Q_1$ | $\delta(Q_2,0)$ |

$1010$ is rejected.

**Check.** Using binary place values, $1001$ is $8+1=9=3\cdot3$. The value of $1010$ is $8+2=10=3\cdot3+1$.

**Answer.** **Start** $Q_0$. **Accept set** $\{Q_0\}$.
:::

:::question Start and end with the same letters {#l1-q-rq-c18}
From Practice Questions on Regular Languages, third list, Question 18. Draw a DFA for strings over $\{a,b\}$ whose starting and ending symbols are the same.
:::

:::solution
**Given.** Alphabet $\{a,b\}$. Require a nonempty word so its two ends exist. Compare those ends for letters that are the same.

**Find.** A DFA for the specified language.

**Method.** Fix the first letter and replace the recorded last letter with each new one.

State $S$ has no letters to compare. Reading $a$ enters $Q_{aa}$, and reading $b$ enters $Q_{bb}$. In $Q_{xy}$, $x$ is the first letter and $y$ is the last. On $a$ go to $Q_{xa}$, and on $b$ go to $Q_{xb}$. The two indices determine whether the ends are the same.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to S$ | $Q_{aa}$ | $Q_{bb}$ |
| $Q_{aa}$ (accept) | $Q_{aa}$ | $Q_{ab}$ |
| $Q_{ab}$ | $Q_{aa}$ | $Q_{ab}$ |
| $Q_{ba}$ | $Q_{ba}$ | $Q_{bb}$ |
| $Q_{bb}$ (accept) | $Q_{ba}$ | $Q_{bb}$ |

Before reading $abba$, the state is $S$. On the first $a$, the table gives $Q_{aa}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $a$ | $a$ | $Q_{aa}$ | $\delta(S,a)$ |
| $b$ | $ab$ | $Q_{ab}$ | $\delta(Q_{aa},b)$ |
| $b$ | $abb$ | $Q_{ab}$ | $\delta(Q_{ab},b)$ |
| $a$ | $abba$ | $Q_{aa}$ | $\delta(Q_{ab},a)$ |

$abba$ is accepted.

Before reading $abab$, the state is $S$. On the first $a$, the table gives $Q_{aa}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $a$ | $a$ | $Q_{aa}$ | $\delta(S,a)$ |
| $b$ | $ab$ | $Q_{ab}$ | $\delta(Q_{aa},b)$ |
| $a$ | $aba$ | $Q_{aa}$ | $\delta(Q_{ab},a)$ |
| $b$ | $abab$ | $Q_{ab}$ | $\delta(Q_{aa},b)$ |

$abab$ is rejected.

**Check.** Inspect the outside letters directly. The input $abba$ has ends $a$ and $a$. The input $abab$ has ends $a$ and $b$.

**Answer.** **Start** $S$. **Accept set** $\{Q_{aa}, Q_{bb}\}$.
:::

{{fig:l1-rq-c18}} draws the transitions in the solution.

:::diagram l1-rq-c18
DFA for Practice Questions on Regular Languages, third list, Question 18.
:::

:::explain
The entry arrow marks $S$. The accept set is $\{Q_{aa}, Q_{bb}\}$, and double circles mark its members. Follow the arrows on $abab$ and locate the state where the run ends.
:::

:::question Start and end with different letters {#l1-q-rq-c19}
From Practice Questions on Regular Languages, third list, Question 19. Draw a DFA for strings over $\{a,b\}$ whose starting and ending symbols are different.
:::

:::solution
**Given.** Alphabet $\{a,b\}$. Require a nonempty word so its two ends exist. Compare those ends for letters that are different.

**Find.** A DFA for the specified language.

**Method.** Fix the first letter and replace the recorded last letter with each new one.

State $S$ has no letters to compare. Reading $a$ enters $Q_{aa}$, and reading $b$ enters $Q_{bb}$. In $Q_{xy}$, $x$ is the first letter and $y$ is the last. On $a$ go to $Q_{xa}$, and on $b$ go to $Q_{xb}$. The two indices determine whether the ends are different.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to S$ | $Q_{aa}$ | $Q_{bb}$ |
| $Q_{aa}$ | $Q_{aa}$ | $Q_{ab}$ |
| $Q_{ab}$ (accept) | $Q_{aa}$ | $Q_{ab}$ |
| $Q_{ba}$ (accept) | $Q_{ba}$ | $Q_{bb}$ |
| $Q_{bb}$ | $Q_{ba}$ | $Q_{bb}$ |

Before reading $aab$, the state is $S$. On the first $a$, the table gives $Q_{aa}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $a$ | $a$ | $Q_{aa}$ | $\delta(S,a)$ |
| $a$ | $aa$ | $Q_{aa}$ | $\delta(Q_{aa},a)$ |
| $b$ | $aab$ | $Q_{ab}$ | $\delta(Q_{aa},b)$ |

$aab$ is accepted.

Before reading $aba$, the state is $S$. On the first $a$, the table gives $Q_{aa}$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $S$ | Initial state or start closure |
| $a$ | $a$ | $Q_{aa}$ | $\delta(S,a)$ |
| $b$ | $ab$ | $Q_{ab}$ | $\delta(Q_{aa},b)$ |
| $a$ | $aba$ | $Q_{aa}$ | $\delta(Q_{ab},a)$ |

$aba$ is rejected.

**Check.** Inspect the outside letters directly. The input $aab$ has ends $a$ and $b$. The input $aba$ has ends $a$ and $a$.

**Answer.** **Start** $S$. **Accept set** $\{Q_{ab}, Q_{ba}\}$.
:::

{{fig:l1-rq-c19}} draws the transitions in the solution.

:::diagram l1-rq-c19
DFA for Practice Questions on Regular Languages, third list, Question 19.
:::

:::explain
The entry arrow marks $S$. The accept set is $\{Q_{ab}, Q_{ba}\}$, and double circles mark its members. Follow the arrows on $aba$ and locate the state where the run ends.
:::

:::question Exclude specified lengths from a unary language {#l1-q-rq-c20}
From Practice Questions on Regular Languages, third list, Question 20. Design a DFA for words $a^n$ with $n\ge 0$ and $n\ne 3$.
:::

:::solution
**Given.** The alphabet is $\{a\}$. The excluded lengths are 3.

**Find.** A DFA for the specified language.

**Method.** Count up to the first length above every exclusion.

For $i<4$, state $Q_i$ means exactly $i$ symbols have been read. Each $a$ increases the length by one. From $Q_4$ the count is already beyond every excluded length, so later input stays there. Begin at $Q_0$ and mark the rows whose lengths are allowed.

| State | On $a$ |
| :- | :- |
| $\to Q_0$ (accept) | $Q_1$ |
| $Q_1$ (accept) | $Q_2$ |
| $Q_2$ (accept) | $Q_3$ |
| $Q_3$ | $Q_4$ |
| $Q_4$ (accept) | $Q_4$ |

Before reading $aaaa$, the state is $Q_0$. On the first $a$, the table gives $Q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_0$ | Initial state or start closure |
| $a$ | $a$ | $Q_1$ | $\delta(Q_0,a)$ |
| $a$ | $aa$ | $Q_2$ | $\delta(Q_1,a)$ |
| $a$ | $aaa$ | $Q_3$ | $\delta(Q_2,a)$ |
| $a$ | $aaaa$ | $Q_4$ | $\delta(Q_3,a)$ |

$aaaa$ is accepted.

Before reading $aaa$, the state is $Q_0$. On the first $a$, the table gives $Q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_0$ | Initial state or start closure |
| $a$ | $a$ | $Q_1$ | $\delta(Q_0,a)$ |
| $a$ | $aa$ | $Q_2$ | $\delta(Q_1,a)$ |
| $a$ | $aaa$ | $Q_3$ | $\delta(Q_2,a)$ |

$aaa$ is rejected.

**Check.** The test strings have lengths four and three. Only three is on the exclusion list.

**Answer.** **Start** $Q_0$. **Accept set** $\{Q_0, Q_1, Q_2, Q_4\}$.
:::

:::question Exclude specified lengths from a unary language {#l1-q-rq-c21}
From Practice Questions on Regular Languages, third list, Question 21. Design a DFA for words $a^n$ with $n\ge 0$ and $n\ne 2$ and $n\ne 4$.
:::

:::solution
**Given.** The alphabet is $\{a\}$. The excluded lengths are 2, 4.

**Find.** A DFA for the specified language.

**Method.** Count up to the first length above every exclusion.

For $i<5$, state $Q_i$ means exactly $i$ symbols have been read. Each $a$ increases the length by one. From $Q_5$ the count is already beyond every excluded length, so later input stays there. Begin at $Q_0$ and mark the rows whose lengths are allowed.

| State | On $a$ |
| :- | :- |
| $\to Q_0$ (accept) | $Q_1$ |
| $Q_1$ (accept) | $Q_2$ |
| $Q_2$ | $Q_3$ |
| $Q_3$ (accept) | $Q_4$ |
| $Q_4$ | $Q_5$ |
| $Q_5$ (accept) | $Q_5$ |

Before reading $aaa$, the state is $Q_0$. On the first $a$, the table gives $Q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_0$ | Initial state or start closure |
| $a$ | $a$ | $Q_1$ | $\delta(Q_0,a)$ |
| $a$ | $aa$ | $Q_2$ | $\delta(Q_1,a)$ |
| $a$ | $aaa$ | $Q_3$ | $\delta(Q_2,a)$ |

$aaa$ is accepted.

Before reading $aaaa$, the state is $Q_0$. On the first $a$, the table gives $Q_1$.

| Symbol read | Prefix read | State after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $Q_0$ | Initial state or start closure |
| $a$ | $a$ | $Q_1$ | $\delta(Q_0,a)$ |
| $a$ | $aa$ | $Q_2$ | $\delta(Q_1,a)$ |
| $a$ | $aaa$ | $Q_3$ | $\delta(Q_2,a)$ |
| $a$ | $aaaa$ | $Q_4$ | $\delta(Q_3,a)$ |

$aaaa$ is rejected.

**Check.** The test lengths are three and four. Three avoids both exclusions, while four is the second excluded length.

**Answer.** **Start** $Q_0$. **Accept set** $\{Q_0, Q_1, Q_3, Q_5\}$.
:::

:::question Count DFAs with fixed state and symbol names {#l1-q-rq-d9}
From Practice Questions on Regular Languages, fourth list, Question 9. How many DFAs exist with $n$ states over an alphabet of $m$ input symbols?
:::

:::solution
**Given.** Fix a labelled set of $n\ge1$ states and a fixed alphabet of $m$ named symbols. Count complete DFAs, allowing unreachable states.

**Find.** The number of choices of a transition function, start state and accepting set.

**Method.** Count the choices for independent parts of the five-tuple and multiply them.

1. **Transition function.** Its table has one row per state and one column per symbol, so there are $nm$ cells. Each cell chooses any of the $n$ states as its destination. Filling the cells independently gives $n^{nm}$ tables.
2. **Start.** Choose one state from the $n$ states. This choice has no effect on which tables are allowed.
3. **Acceptance.** Each of the $n$ states is either included in the accepting set or excluded. This gives $2^n$ accepting sets independently of the table and start.

Together the count is $n^{nm}\cdot n\cdot 2^n$. If the convention fixes a designated label as the start in advance, the factor $n$ disappears. Counting machines up to renaming or restricting them to reachable states would be a different enumeration.

**Check.** Check $n=2,m=1$ directly. Name the states $A,B$. The two destinations in the sole column can be $AA,AB,BA,BB$. Each table has either start and has the four accepting choices $\emptyset,\{A\},\{B\},\{A,B\}$. The total $4\cdot2\cdot4=32$ agrees with the formula.

**Answer.** **$n^{nm+1}2^n$ complete DFAs on fixed labelled sets.**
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
| string | strings | #l1-div4 | A finite sequence of symbols from an alphabet. |
| empty string | $\varepsilon$ | #l1-div4 | The string with zero symbols. |
| language | languages | #l1-div4 | A set of strings over a given alphabet. |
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
