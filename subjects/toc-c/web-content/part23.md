# Decidability Properties of Regular and Context-Free Languages {slides:DC1-1} {#dc1-decidability-properties-of-regular-and-c}

So far every Turing machine has worked on plain strings such as $aabb$. This chapter hands a Turing machine a whole machine or grammar as its input, and asks questions about it. Does this deterministic finite automaton (DFA) accept this string? Does this context-free grammar (CFG) generate anything at all? For each such question on the slides, we build a halting Turing machine (TM) that answers it, or see why none exists.

## Machines Written as Strings {slides:DC1-3} {#dc1-encodings}

A Turing machine reads only strings from its tape. So if we want a TM to answer "does this DFA accept $0101$?", the DFA itself must first be written down as a string.

[Slide 3](#slide:DC1-3) says it directly: **we want to encode a machine as a string**. To **encode** something means to write it as a string by a fixed rule, so that the original can be read back from the string. The slide gives the reason in bold: this lets us define **classes of machines as languages**. For example, "all DFAs whose language is empty" becomes a set of strings, one string per such DFA. A set of strings is a language, and a TM can decide it or fail to.

An encoding is a finite string, so it can only describe a machine with finitely many parts, and it must contain all of them:

1. **the list of states**, because the reader of the string must know which states exist;
2. **the input and tape alphabets**, because the rules mention symbols;
3. **the transition function**, the rule book itself;
4. **the start state and the final states**, which are the accept states, and for a TM also the reject state. This is the slide's "etc.".

Every one of these is finite: a DFA or a TM has finitely many states, symbols and rules. So the whole description fits in one finite string.

The slide fixes two names. **$\langle M \rangle$** is the encoding of a machine $M$. **$\langle M, w \rangle$** is the encoding of the machine $M$ together with a string $w$, as one string. The slide's last point reads: **we assume that the machine that uses the encoding can interpret it**. The TM that reads $\langle M \rangle$ knows the rule that was used to write it, so it can find each state and each rule in the string.

Here is one possible rule, an addition for illustration (the slides fix no particular rule). Take the DFA $D_1$ over $\{0, 1\}$ that accepts the strings ending in 1. Its start state is $q_0$ and its accept state is $q_1$. It has four transitions: from $q_0$, 0 goes to $q_0$ and 1 goes to $q_1$; from $q_1$, 0 goes to $q_0$ and 1 goes to $q_1$. Write the five parts in order, separated by `#`, and write each transition as from, symbol, to:

```text
<D1>       = q0,q1 # 0,1 # q0,0,q0;q0,1,q1;q1,0,q0;q1,1,q1 # q0 # q1
<D1, 0101> = q0,q1 # 0,1 # q0,0,q0;q0,1,q1;q1,0,q0;q1,1,q1 # q0 # q1 ## 0101
```

The second line adds the string $w = 0101$ after a double `##`. A string that does not follow the rule, such as `q0 # # 1`, is not the encoding of any DFA. The deciders below reject such strings first (an addition: the slides assume every input is a valid encoding).

{{fig:dc1-encoding}} lines up $D_1$ with the fields of its encoding.

:::diagram dc1-encoding
The DFA $D_1$ (strings ending in 1) and its encoding $\langle D_1 \rangle$, with each field of the string tied to the part of the machine it describes.
:::

:::explain
On the left is $D_1$: start state $q_0$ with the arrow from nowhere, accept state $q_1$ with a double circle, and four labelled arrows. On the right is the string $\langle D_1 \rangle$, cut into its five fields by `#`. Each field has a coloured bracket: states in blue, alphabet in grey, transitions in amber, start state in green, accept states in violet. Find the transition field and count its entries: there should be one for each arrow of the drawing.
:::

## The Universal Turing Machine {slides:DC1-4} {#dc1-universal-tm}

Every TM so far does one job: the $a^nb^n$ machine of [part 20](#tm1-anbn-machine) checks $a^nb^n$ and nothing else. A real computer is different: one machine runs any program you give it. Can one Turing machine run any Turing machine, if we give it that machine's description?

[Slide 4](#slide:DC1-4) answers yes. There is a TM $U$, the **universal Turing machine**, that takes the encoded description of any TM $M$ and its data $x$. It then **simulates** $M$ on $x$: it carries out, step by step, exactly the moves that $M$ would make on $x$. So **a universal Turing machine can simulate any other machine.**

{slides:DC1-5}

[Slide 5](#slide:DC1-5) repeats the definition and calls $U$ **a Turing machine simulator**. Slide 4 writes the input as the pair $(\langle M \rangle, \langle x \rangle)$ and Slide 5 as $\langle M, x \rangle$; both mean the description of $M$ followed by the data $x$ on $U$'s tape.

{slides:DC1-4}

The picture on Slide 4 shows this. A box labelled Universal Turing Machine reads an infinite tape holding $0\,1\,0\,0\,1\,1\,0\,0\,0$. Beside it hangs the Turing machine description: a state transition diagram with states s1 to s6 and h. The description is what $U$ consults; the tape holds the data.

How does $U$ simulate? The slides do not say; here is the usual sketch (an addition). $U$ keeps three things on its tape: a copy of $M$'s tape, the state $M$ is in, and the cell $M$'s head is on. Then it repeats one cycle:

- read the symbol under $M$'s head in the copy;
- search $\langle M \rangle$ for the rule of (that state, that symbol);
- write, move and change state in the copy as the rule says;
- if the new state is $M$'s accept state, $U$ accepts; if it is $M$'s reject state, $U$ rejects.

It is easiest to build $U$ with three tapes, one for each of these things. [Part 22](#tm3-multitape) shows how to turn it into a one-tape machine.

Here is $U$ running a machine you know: the $a^nb^n$ machine of [part 20](#tm1-anbn-machine) on $x = ab$. $U$ starts with $\langle M, ab \rangle$, sets the copy of $M$'s tape to $ab$, $M$'s state to A and $M$'s head to cell 0.

| Cycle | $M$'s state | $M$'s head | Symbol read | Rule found in $\langle M \rangle$ | Copy of $M$'s tape after | Why |
| :-: | :-: | :-: | :-: | :- | :- | :- |
| 1 | A | 0 | a | $\delta(A, a) = (B, X, R)$ | $X\underline{b}$ | mark the a |
| 2 | B | 1 | b | $\delta(B, b) = (C, Y, L)$ | $\underline{X}Y$ | mark the b, turn back |
| 3 | C | 0 | X | $\delta(C, X) = (A, X, R)$ | $X\underline{Y}$ | round ends |
| 4 | A | 1 | Y | $\delta(A, Y) = (D, Y, R)$ | $XY\underline{\sqcup}$ | no a left: check |
| 5 | D | 2 | $\sqcup$ | $\delta(D, \sqcup) = (E, \sqcup, R)$ | $XY\sqcup\underline{\sqcup}$ | E is $M$'s accept state |

In cycle 1, $U$ finds $M$ in state A reading $a$, looks up that pair in the description, and changes its copy exactly as $M$ would. In cycle 5 the new state is E, $M$'s accept state, so $U$ accepts. Each cycle of $U$ copies one move of $M$, so $U$ takes 5 cycles, the same 5 moves the formula $2n^2 + 2n + 1$ of [part 20](#tm1-anbn-machine) gives for $n = 1$: $2 + 2 + 1 = 5$.

{{fig:dc1-utm}} shows $U$ with its input and the three ways a simulation can end.

:::diagram dc1-utm
The universal TM $U$ on input $\langle M, w \rangle$: it keeps a copy of $M$'s tape, state and head, and ends by accepting, rejecting or looping exactly as $M$ does on $w$.
:::

:::explain
On the left is $U$'s input, $\langle M \rangle$ followed by $w$. In the middle is $U$, with the three things it keeps: the copy of $M$'s tape, $M$'s current state and $M$'s head cell. The dashed arrow goes back to $\langle M \rangle$, where $U$ looks up each rule. On the right are three outcomes: accept in green when $M$ accepts $w$, reject in red when $M$ rejects $w$, and loop in grey, dashed, when $M$ loops on $w$. Find the outcome that $U$ cannot turn into an answer.
:::

### The Machine H on Slide 6 {slides:DC1-6} {#dc1-machine-h}

[Slide 6](#slide:DC1-6) sets a goal. On input $\langle M, w \rangle$, build a TM called **H** that outputs "accept" if $M$ accepts $w$, and "reject" otherwise. The algorithm it gives is: simulate $M$ on $w$; $H(\langle M, w \rangle)$ is accept if $M$ accepts $w$, and reject if $M$ does not accept $w$. (The slide prints "does does not"; one "does" is a typo.)

The algorithm does what the goal asks in two of the three cases, and fails in the third.

- $M$ accepts $w$: the simulation reaches $M$'s accept state, and $H$ accepts. Correct.
- $M$ rejects $w$: the simulation reaches $M$'s reject state, and $H$ rejects. Correct.
- $M$ loops on $w$: the simulation never ends, so $H$ never gets to say "reject". It loops too.

So the machine the slide builds is the universal machine $U$. It accepts exactly the pairs $\langle M, w \rangle$ with $M$ accepting $w$, so it recognizes that language, but it is not a halting TM. In the words of [part 20](#tm1-recognizable-decidable): $U$ shows the language is Turing recognizable, not that it is decidable. This language is called $A_{TM}$, and [part 25](#ud1-atm-undecidable) proves that no TM meets Slide 6's goal: $A_{TM}$ is undecidable. Part 25 also calls its imagined decider H, so read the slide's H as "the machine we would like", not as one that exists.

:::pitfall Simulation is not a decision
- **"Simulate $M$ on $w$, and reject if it does not accept."** It is tempting because simulation looks like it always gives an answer. Take $M$ the one-state machine of [part 20](#tm1-recognizable-decidable) that moves right forever. Simulating it on $a$ runs forever, so the "reject" line is never reached.
:::

## Decidable Languages about Automata and Grammars {slides:DC1-7} {#dc1-decidable-languages}

Now that machines and grammars are strings, questions about them are languages. Each of the next slides takes one question, writes it as a language, and gives a TM that decides it. The work in each case is to make sure the TM always halts. It may only do a finite amount of work, even when the machine or grammar it reads describes an infinite language.

Every decider in this chapter starts by checking that its input is a valid encoding of the right objects, and rejects at once if not. The slides leave this step out; it is an addition that every textbook makes.

### Does a DFA Accept a String: $A_{DFA}$ {#dc1-adfa}

The first question is the simplest: given a DFA and a string, does the DFA accept the string? [Slide 7](#slide:DC1-7) writes it as the language

$$
A_{DFA} = \{\langle D, w \rangle \mid D \text{ is a DFA that accepts string } w\}
$$

The slide calls the decider **TM M**. These notes call it the $A_{DFA}$ decider, because $M$ already names any TM in $\langle M, w \rangle$. On input $\langle D, w \rangle$ it works like this:

1. **Simulate $D$ on $w$.** Start in $D$'s start state and follow one transition for each symbol of $w$.
2. **Look at the last state.** If the simulation ends in an accept state of $D$, accept $\langle D, w \rangle$. Otherwise the simulation ended in a state that is not accepting, so reject. (The slide calls it a reject state of $D$.)

Why does this always halt? A DFA reads one symbol per move and never moves back, so the simulation ends after exactly $|w|$ moves, the length of $w$. **Hence $A_{DFA}$ is decidable**, as the slide concludes.

**Given.** The DFA $D_1$ of {{fig:dc1-encoding}}: start $q_0$, accept $q_1$, and the transitions $q_0 \xrightarrow{0} q_0$, $q_0 \xrightarrow{1} q_1$, $q_1 \xrightarrow{0} q_0$, $q_1 \xrightarrow{1} q_1$. The string $w = 0101$.

**Find.** Whether the $A_{DFA}$ decider accepts $\langle D_1, 0101 \rangle$.

**Method.** Follow one transition per symbol, then test the last state.

Symbol 1 of $w$ is 0: from $q_0$, 0 goes to $q_0$. Symbol 2 is 1: from $q_0$, 1 goes to $q_1$.

| Symbol number | Symbol | State before | State after | Why |
| :-: | :-: | :-: | :-: | :- |
| 1 | 0 | $q_0$ | $q_0$ | transition $q_0 \xrightarrow{0} q_0$ |
| 2 | 1 | $q_0$ | $q_1$ | transition $q_0 \xrightarrow{1} q_1$ |
| 3 | 0 | $q_1$ | $q_0$ | transition $q_1 \xrightarrow{0} q_0$ |
| 4 | 1 | $q_0$ | $q_1$ | transition $q_0 \xrightarrow{1} q_1$ |

After $|w| = 4$ moves the simulation ends in $q_1$, an accept state.

**Check.** $D_1$ accepts exactly the strings that end in 1, and $0101$ ends in 1, so the answer must be accept.

**Answer.** The $A_{DFA}$ decider **accepts** $\langle D_1, 0101 \rangle$ after 4 simulated moves.

### Does an NFA Accept a String: $A_{NFA}$ {slides:DC1-8} {#dc1-anfa}

A nondeterministic finite automaton (NFA) may have several moves for one symbol, so "simulate it" is not one path any more. The trick on [Slide 8](#slide:DC1-8) is to turn the NFA into a DFA first and then reuse the decider we already have.

$$
A_{NFA} = \{\langle B, w \rangle \mid B \text{ is an NFA that accepts string } w\}
$$

The slide's **TM N**, here the $A_{NFA}$ decider, on input $\langle B, w \rangle$:

1. **Convert the NFA $B$ into an equivalent DFA $C$** using the subset construction (page A, the notes on NFA to DFA conversion). Each state of $C$ is a set of states of $B$.
2. **Run the $A_{DFA}$ decider on $\langle C, w \rangle$.**
3. **If it accepts, accept; else reject.**

Both steps halt. If $B$ has $k$ states, $C$ has at most $2^k$ states, one for each subset, so step 1 is a finite construction. Step 2 halts because the $A_{DFA}$ decider does. **Hence $A_{NFA}$ is decidable.**

Here is step 1 on a small NFA $B$ over $\{0, 1\}$. Its start state $p$ loops on 0 and 1, and on 1 it may also go to $r$, the accept state. So $B$ guesses that the current 1 is the last symbol. With $k = 2$ states there are at most $2^2 = 4$ subsets. The subset construction starts at $\{p\}$:

- from $\{p\}$ on 0: $p$ goes only to $p$, giving $\{p\}$;
- from $\{p\}$ on 1: $p$ goes to $p$ or $r$, giving $\{p, r\}$;
- from $\{p, r\}$ on 0: $p$ goes to $p$, $r$ has no move, giving $\{p\}$;
- from $\{p, r\}$ on 1: $p$ goes to $p$ or $r$, giving $\{p, r\}$.

Only 2 of the 4 subsets are reached, and $\{p, r\}$ is accepting because it contains $r$. Rename $\{p\}$ as $q_0$ and $\{p, r\}$ as $q_1$: this $C$ is exactly $D_1$. So on $\langle B, 0110 \rangle$ the decider runs the $A_{DFA}$ decider on $\langle D_1, 0110 \rangle$: $0110$ ends in 0, $D_1$ ends in $q_0$, and the answer is reject.

### Does a Regular Expression Generate a String: $A_{REX}$ {slides:DC1-9} {#dc1-arex}

A regular expression is a third way to describe a regular language, and [Slide 9](#slide:DC1-9) handles it with the same move: convert, then reuse.

$$
A_{REX} = \{\langle R, w \rangle \mid R \text{ is a regular expression that generates string } w\}
$$

The slide's **TM P**, here the $A_{REX}$ decider, on input $\langle R, w \rangle$:

1. **Convert the regular expression $R$ into an equivalent DFA $A$.** Page A shows how: build an NFA piece by piece from $R$, then apply the subset construction. Both are finite constructions.
2. **Run the $A_{DFA}$ decider on $\langle A, w \rangle$.**
3. **If it accepts, accept; else reject.**

**Hence $A_{REX}$ is decidable.** For example, $R = (0 \cup 1)^*1$ describes the strings that end in 1, so step 1 can produce $D_1$, and $\langle R, 0101 \rangle$ is accepted as in the $A_{DFA}$ example.

### Is a DFA's Language Empty: $E_{DFA}$ {slides:DC1-10} {#dc1-edfa}

Now the question is about a whole language, not one string. Does a DFA accept anything at all? Trying strings one by one never ends when the answer is "nothing", because there are infinitely many strings.

$$
E_{DFA} = \{\langle D \rangle \mid D \text{ is a DFA and } L(D) = \emptyset\}
$$

Here $\emptyset$ is the empty set, so $L(D) = \emptyset$ says $D$ accepts no string. A DFA accepts some string exactly when some accept state can be reached from the start state by following arrows. The symbols on such a path spell an accepted string. So the question is about paths in a finite graph, and that we can settle.

The slide's **TM T**, here the $E_{DFA}$ decider, on input $\langle D \rangle$:

1. **Check if there is any path from the start state to an accept state, using breadth first search.**
2. **If no such path exists, accept; else reject.**

Breadth first search (BFS), met in [part 22](#tm3-ntm-equivalence) on trees of configurations, works on any graph. Here it visits states in levels. Level 0 is the start state, level 1 is every new state one arrow away, and level 2 is every new state one arrow further. It continues like this and never visits a state twice. It stops when a level adds no new state. A DFA with $k$ states has at most $k$ levels, so BFS always stops.

Notice the direction of the answer: the decider **accepts** when the DFA accepts **nothing**. [Slide 10](#slide:DC1-10) adds: **notice that $E_{DFA}$ is a language**. It is a set of strings, and each string is an encoded DFA, namely one whose language is empty.

{pin:dc1-edfa-bfs}

{{fig:dc1-edfa-bfs}} draws the DFA of the next example with its BFS levels.

:::diagram dc1-edfa-bfs
The DFA $D_2$ with its BFS levels from the start state $s_0$: $s_1$ at level 1, $s_2$ at level 2, and the accept state $s_3$ never reached.
:::

:::explain
The start state $s_0$ is on the left. Each state reached by BFS is shaded blue and carries its level number in a small badge: 0 for $s_0$, 1 for $s_1$, 2 for $s_2$. The accept state $s_3$, with the double circle, is unshaded and has no badge. Its two arrows go out to $s_0$, and no arrow comes into it. Find every arrow that enters $s_3$: there are none, so no path reaches it.
:::

**Given.** The DFA $D_2$ over $\{a, b\}$: start state $s_0$, accept state $s_3$, and the transitions

| State | on a | on b |
| :- | :- | :- |
| $s_0$ | $s_1$ | $s_0$ |
| $s_1$ | $s_0$ | $s_2$ |
| $s_2$ | $s_2$ | $s_2$ |
| $s_3$ | $s_0$ | $s_0$ |

**Find.** Whether the $E_{DFA}$ decider accepts $\langle D_2 \rangle$.

**Method.** BFS from $s_0$; accept if no level contains $s_3$.

Level 0 is $s_0$ alone. Level 1: from $s_0$, a goes to $s_1$, which is new, and b goes back to $s_0$, which is seen. So level 1 is $\{s_1\}$.

| Level | States in it | Why |
| :-: | :- | :- |
| 0 | $s_0$ | the start state |
| 1 | $s_1$ | $s_0$ on a gives $s_1$, new; $s_0$ on b gives $s_0$, seen |
| 2 | $s_2$ | $s_1$ on a gives $s_0$, seen; $s_1$ on b gives $s_2$, new |
| 3 | none | $s_2$ on a and on b gives $s_2$, seen: BFS stops |

The states reached are $\{s_0, s_1, s_2\}$, and $s_3$ is not among them.

**Check.** Read the Given table by its target columns. $s_3$ appears in no "on a" or "on b" cell, so no state has an arrow into $s_3$, and no path can reach it.

**Answer.** No accept state is reachable, so $L(D_2) = \emptyset$ and the $E_{DFA}$ decider **accepts** $\langle D_2 \rangle$.

### Do Two DFAs Accept the Same Language: $EQ_{DFA}$ {slides:DC1-11} {#dc1-eqdfa}

Two DFAs may look completely different and still accept the same strings. We cannot compare them string by string, since there are infinitely many. [Slide 11](#slide:DC1-11) turns the question into an emptiness question, which $E_{DFA}$ already answers.

$$
EQ_{DFA} = \{\langle A, B \rangle \mid A \text{ and } B \text{ are DFAs and } L(A) = L(B)\}
$$

The idea: two languages are equal exactly when no string is in one and not the other. So build a DFA $C$ that accepts exactly the strings on which $A$ and $B$ disagree, and ask whether $C$ accepts nothing. The slide writes

$$
L(C) = (L(A) \cap \overline{L(B)}) \cup (\overline{L(A)} \cap L(B))
$$

The slide writes the complement with a prime, $L(B)'$; these notes write $\overline{L(B)}$. The first part holds the strings $A$ accepts and $B$ does not; the second the strings $B$ accepts and $A$ does not. This $L(C)$ is called the **symmetric difference** of $L(A)$ and $L(B)$, and the slide's key fact is

$$
L(C) = \emptyset \iff L(A) = L(B)
$$

(the slide writes "iff", short for "if and only if").

{{fig:dc1-symdiff}} draws the symmetric difference as a Venn picture.

:::diagram dc1-symdiff
The symmetric difference of $L(A)$ and $L(B)$: the strings in exactly one of the two languages, shaded, with the overlap and the outside left unshaded.
:::

:::explain
Two overlapping circles stand for $L(A)$ on the left and $L(B)$ on the right. The left crescent, in amber, is $L(A) \cap \overline{L(B)}$; the right crescent, in violet, is $\overline{L(A)} \cap L(B)$. Together they form $L(C)$. The middle overlap and the area outside both circles are unshaded: those strings get the same answer from $A$ and $B$. Find what the picture becomes when the two circles lie exactly on top of each other.
:::

The slide's **TM F**, here the $EQ_{DFA}$ decider, on input $\langle A, B \rangle$:

1. **Construct a DFA $C$ with that language.** Page A's closure properties give the tools. A DFA is complemented by swapping accept and non-accept states, and two DFAs are intersected or united by the product construction. Each step is finite.
2. **Run the $E_{DFA}$ decider on $\langle C \rangle$** to see if $L(C)$ is empty.
3. **If it accepts, accept; else reject.**

**Given.** $A = D_1$, the DFA for strings ending in 1, with start $q_0$ and accept $q_1$. $B$ is a DFA for the strings that contain at least one 1. Its start state $r_0$ means no 1 seen, and its accept state $r_1$ means a 1 seen. Its transitions are $r_0 \xrightarrow{0} r_0$ and $r_0 \xrightarrow{1} r_1$, and $r_1$ loops on 0 and 1.

**Find.** Whether the $EQ_{DFA}$ decider accepts $\langle A, B \rangle$.

**Method.** Build $C$ by the product construction. A state of $C$ is a pair of a state of $A$ and a state of $B$, and both machines move together. $C$ accepts where exactly one of the two accepts. Then run BFS on $C$.

The pair $(q_0, r_0)$ is the start. On 0, $A$ goes $q_0 \to q_0$ and $B$ goes $r_0 \to r_0$, so $(q_0, r_0)$ goes to $(q_0, r_0)$. On 1, $A$ goes $q_0 \to q_1$ and $B$ goes $r_0 \to r_1$, so it goes to $(q_1, r_1)$.

| State of $C$ | on 0 | on 1 | $A$ accepts? | $B$ accepts? | $C$ accepts? |
| :- | :- | :- | :-: | :-: | :-: |
| $(q_0, r_0)$ | $(q_0, r_0)$ | $(q_1, r_1)$ | no | no | no |
| $(q_1, r_1)$ | $(q_0, r_1)$ | $(q_1, r_1)$ | yes | yes | no |
| $(q_0, r_1)$ | $(q_0, r_1)$ | $(q_1, r_1)$ | no | yes | **yes** |

The fourth pair, $(q_1, r_0)$, is left out because no transition reaches it. BFS on $C$: level 0 is $(q_0, r_0)$; level 1 adds $(q_1, r_1)$ by a 1; level 2 adds $(q_0, r_1)$ by a 0, and that state accepts. So $L(C) \ne \emptyset$, and the path spells the string $10$.

**Check.** Run $10$ through $A$ and $B$ directly. $A$: $q_0 \xrightarrow{1} q_1 \xrightarrow{0} q_0$, not accepting, because $10$ ends in 0. $B$: $r_0 \xrightarrow{1} r_1 \xrightarrow{0} r_1$, accepting, because $10$ contains a 1. They disagree, so $10 \in L(C)$.

**Answer.** $L(C)$ is not empty, so $L(A) \ne L(B)$ and the $EQ_{DFA}$ decider **rejects** $\langle A, B \rangle$. The string $10$ shows the difference.

### Does a Grammar Generate a String: $A_{CFG}$ {slides:DC1-12} {#dc1-acfg}

Now grammars. A grammar's derivations can go on for ever: with the rules $S \to SS$ and $S \to \varepsilon$, the derivation $S \Rightarrow SS \Rightarrow SSS \Rightarrow \cdots$ never has to stop. So "try derivations until one gives $w$" never halts when $w$ is not generated. We need a limit on how long a derivation of $w$ can be.

$$
A_{CFG} = \{\langle G, w \rangle \mid G \text{ is a CFG that generates string } w\}
$$

The limit comes from **Chomsky normal form** (CNF), taught on page B. In CNF every rule has one of three shapes: $A \to BC$ with two variables, $A \to a$ with one terminal, or the start variable going to the empty string, $S \to \varepsilon$. Every CFG can be converted into an equivalent grammar in CNF.

In CNF, a derivation of a string $w$ of length $n = |w| \ge 1$ takes exactly $2n - 1$ steps. Here is why.

- A rule $A \to BC$ turns one symbol into two, so it adds 1 to the length of the sentential form. The form starts as $S$, length 1, and must reach length $n$. So exactly $n - 1$ steps use rules $A \to BC$.
- A rule $A \to a$ turns one variable into one terminal. The final string has $n$ terminals and each was made by one such step, so exactly $n$ steps use rules $A \to a$.
- In total: $(n - 1) + n = 2n - 1$ steps.

The empty string can only come from that last rule, in exactly 1 step.

The slide's **TM S**, here the $A_{CFG}$ decider, on input $\langle G, w \rangle$:

1. **Convert $G$ to an equivalent grammar in CNF**, which the slide calls $G`$. If $w = \varepsilon$, a derivation of $w$ in $G`$ has 1 step; if $w \ne \varepsilon$, it has $2|w| - 1$ steps.
2. **List all derivations with $2n - 1$ steps**, where $n = |w|$. (For $w = \varepsilon$, list the 1-step derivations.)
3. **If any of these derivations generates $w$, accept; else reject.**

Step 2 lists finitely many derivations. Each step chooses one of finitely many rules for the leftmost variable, and the number of steps is fixed. Listing only leftmost derivations is enough (an addition): every derivation of $w$ can be reordered into a leftmost one with the same number of steps. **So the decider halts, and $A_{CFG}$ is decidable.**

Three notes on the slide's notation. It prints the empty string as $\in$, which is $\varepsilon$. It writes "$\exists$ exist", meaning "there exists". It names $n = |w|$ only in step 2, though step 1 already uses $2|w| - 1$, the same number.

{pin:dc1-cnf-tree}

{{fig:dc1-cnf-tree}} shows the derivation of the example below as a tree, where the $2n - 1$ count can be seen.

:::diagram dc1-cnf-tree
The derivation of $aabb$ in the CNF grammar $G_3$ as a tree: 3 nodes that split in two (blue) and 4 nodes that turn into a terminal (green), $3 + 4 = 7$ steps.
:::

:::explain
The root $S$ is at the top. Each blue node is a variable that used a rule with two variables and has two children. Each green node is a variable that used a rule with one terminal and has one leaf below it. The leaves, read from left to right, spell $a\,a\,b\,b$. Count the blue nodes and the green nodes: 3 and 4, which are $n - 1$ and $n$ for $n = 4$.
:::

**Given.** The CNF grammar $G_3$ with start variable $S$ and rules $S \to AB \mid AC$, $C \to SB$, $A \to a$, $B \to b$. The string $w = aabb$.

**Find.** Whether the $A_{CFG}$ decider accepts $\langle G_3, aabb \rangle$.

**Method.** $n = |aabb| = 4$, so the decider lists the leftmost derivations of $2 \times 4 - 1 = 8 - 1 = 7$ steps and looks for one that ends in $aabb$.

One of the listed derivations, with the rule used at each step:

1. $S \Rightarrow AC$, by $S \to AC$ (split).
2. $AC \Rightarrow aC$, by $A \to a$ (terminal).
3. $aC \Rightarrow aSB$, by $C \to SB$ (split).
4. $aSB \Rightarrow aABB$, by $S \to AB$ (split).
5. $aABB \Rightarrow aaBB$, by $A \to a$ (terminal).
6. $aaBB \Rightarrow aabB$, by $B \to b$ (terminal).
7. $aabB \Rightarrow aabb$, by $B \to b$ (terminal).

**Check.** Count the step kinds: steps 1, 3 and 4 split, $3 = n - 1$; steps 2, 5, 6 and 7 make terminals, $4 = n$; and $3 + 4 = 7 = 2n - 1$.

**Answer.** A 7-step derivation ends in $aabb$, so the $A_{CFG}$ decider **accepts** $\langle G_3, aabb \rangle$.

{pin:none}

:::pitfall Two mistakes with $A_{CFG}$
- **Skipping the conversion to CNF.** Without CNF there is no step limit. In a grammar with $S \to SS \mid a \mid \varepsilon$, the string $a$ has derivations of 1 step ($S \Rightarrow a$), 3 steps ($S \Rightarrow SS \Rightarrow aS \Rightarrow a$) and longer, so no number of steps covers all of them.
- **Using $2n - 1$ for the empty string.** With $n = 0$ the formula gives $2 \times 0 = 0$ and $0 - 1 = -1$ steps, which means nothing. The empty string is a separate case. Only the start variable's rule for the empty string generates it, in 1 step, so the decider checks whether $G`$ has that rule.
:::

### Is a Grammar's Language Empty: $E_{CFG}$ {slides:DC1-13} {#dc1-ecfg}

Does a grammar generate any string at all? As with $E_{DFA}$, testing strings one by one never ends when the answer is no. The way out is to work backwards from the terminals and find out which variables can ever finish.

$$
E_{CFG} = \{\langle G \rangle \mid G \text{ is a CFG and } L(G) = \emptyset\}
$$

Call a variable **productive** if it can derive some string of terminals (this name is an addition; the slide just marks it). $L(G)$ is non-empty exactly when the start variable is productive. A variable is productive when it has a rule whose right-hand side (RHS) is made only of terminals and productive variables. So we can find them by marking, as [Slide 13](#slide:DC1-13) does.

The slide's **TM R**, here the $E_{CFG}$ decider, on input $\langle G \rangle$:

:::steps The marking algorithm for $E_{CFG}$ {#dc1-ecfg-steps}
A **pass** is one look over all the rules. These notes' convention: a pass tests every rule against the marks that existed when the pass began, and marks the new variables at its end.

1. **Mark all terminal symbols in $G$.** A terminal is already a finished string of one symbol.
2. **Repeat passes until a pass marks no new variable.** In each pass, look at every rule. If every symbol of its RHS is marked, mark its left-hand side (LHS) variable everywhere it occurs in $G$. The slide's example: if $A \to PQR$ is a rule and $P$, $Q$ and $R$ are all marked, mark every occurrence of $A$.
   - *A pass marks something new:* do another pass.
   - *A pass marks nothing new:* stop. Further passes would see the same marks and mark nothing either.
3. **Look at the start variable.**
   - *It is not marked:* no derivation from it can finish, so $L(G) = \emptyset$. Accept.
   - *It is marked:* it derives some terminal string. Reject.
:::

The algorithm halts: a grammar with $k$ variables can have at most $k$ passes that mark something new, and then one pass that marks nothing.

{pin:dc1-ecfg-marking}

{{fig:dc1-ecfg-marking}} shows the passes for the next example.

:::diagram dc1-ecfg-marking
The marking algorithm on the grammar $G_E$: terminals marked first, $A$ marked in pass 1, nothing new in pass 2, and the start variable $S$ left unmarked.
:::

:::explain
Each row is one rule of $G_E$. The columns are the passes: the terminals column, pass 1 and pass 2. A green tick means the rule's RHS was fully marked at the start of that pass and its LHS is newly marked. A grey tick means the RHS was fully marked but the LHS was marked already. The only green tick is on $A \to a$ in pass 1; the two rules for $A$ get grey ticks in pass 2. The variables $B$, $C$ and $S$ stay grey in every column. Find a rule for $C$ and check why it can never get a tick: its RHS always contains $C$ itself.
:::

**Given.** The grammar $G_E$ with start variable $S$, terminals $a$, $b$, $c$, and rules

- $S \to AB \mid C$
- $A \to aA \mid a$
- $B \to bB \mid AC$
- $C \to cC \mid Cb$

**Find.** Whether the $E_{CFG}$ decider accepts $\langle G_E \rangle$.

**Method.** Mark the terminals, then run passes until one marks nothing new; accept if $S$ stays unmarked.

Start: $a$, $b$ and $c$ are marked. Pass 1 tests every rule with only these marks: $A \to a$ has its whole RHS marked, so $A$ is marked at the end of pass 1. No other rule has a fully marked RHS, because each one contains $A$, $B$ or $C$, and none of those was marked when the pass began.

| Pass | Rules with a fully marked RHS | New marks | Why |
| :-: | :- | :- | :- |
| 1 | $A \to a$ | $A$ | $aA$, $AB$, $AC$ contain $A$, $B$ or $C$, unmarked at the start |
| 2 | $A \to aA$, $A \to a$ | none ($A$ already marked) | $S \to AB$ needs $B$; $B \to AC$ needs $C$; $B \to bB$ needs $B$; $C$'s rules need $C$ |

Pass 2 marks nothing new, so the passes stop. Marked variables: $A$ only.

**Check.** Argue the other way, from what the rules force. Every rule for $C$ keeps a $C$ on its right, so a derivation from $C$ always still contains a $C$ and never finishes. $B$'s rules keep a $B$ or bring in a $C$, so $B$ never finishes either. $S \to AB$ needs $B$ and $S \to C$ needs $C$, so $S$ never finishes, which agrees with $S$ unmarked.

**Answer.** $S$ is not marked, so $L(G_E) = \emptyset$ and the $E_{CFG}$ decider **accepts** $\langle G_E \rangle$.

### Do Two Grammars Generate the Same Language: $EQ_{CFG}$ {slides:DC1-14} {#dc1-eqcfg}

For DFAs, equality was decided by building the symmetric difference and testing it for emptiness. The natural next question is whether the same works for grammars.

$$
EQ_{CFG} = \{\langle G_1, G_2 \rangle \mid G_1 \text{ and } G_2 \text{ are CFGs and } L(G_1) = L(G_2)\}
$$

[Slide 14](#slide:DC1-14) states: **Not Decidable**. The slides give no proof; the usual proof reduces a known undecidable problem to it, with the method of [part 26](#ud2-mapping-reduction) (an addition). You can see why the $EQ_{DFA}$ method breaks. Page B shows that context-free languages are not closed under complement or intersection. So there is in general no grammar for $(L(G_1) \cap \overline{L(G_2)}) \cup (\overline{L(G_1)} \cap L(G_2))$, and the $E_{CFG}$ decider has nothing to test.

The slide ends with a question and no answer: **Is $EQ_{CFG}$ Turing recognizable?** The answer, an addition from the standard treatment, is **no**. It comes in two steps.

1. **The complement of $EQ_{CFG}$ is Turing recognizable.** The complement holds the pairs $\langle G_1, G_2 \rangle$ with $L(G_1) \ne L(G_2)$. A recognizer for it tries every string $w$ in **shortlex order**: shortest strings first, and strings of the same length in dictionary order. Over $\{a, b\}$ that order is $\varepsilon, a, b, aa, ab, ba, bb, aaa, \dots$ For each $w$ it runs the $A_{CFG}$ decider on $\langle G_1, w \rangle$ and on $\langle G_2, w \rangle$. If exactly one of them accepts, it accepts. Each test halts, so if the languages differ, the first string where they differ is reached after finitely many tests and the recognizer accepts. If they are equal, it runs forever, which a recognizer may do.
2. **So $EQ_{CFG}$ cannot be Turing recognizable.** A language is decidable exactly when both it and its complement are Turing recognizable: the theorem of [part 24](#dc2-complement-theorem). If $EQ_{CFG}$ were recognizable, then with step 1 it would be decidable, and the slide says it is not.

{{fig:dc1-deciders-map}} collects the eight languages of this chapter and which decider each one calls.

:::diagram dc1-deciders-map
The eight languages of DC1: the seven decidable ones with the decider each calls, and $EQ_{CFG}$, which is not decidable.
:::

:::explain
Each box is a language. Green boxes are decidable; the red box, $EQ_{CFG}$, is not. An arrow from one box to another means "its decider runs the other's decider as a step": $A_{NFA}$ and $A_{REX}$ point to $A_{DFA}$, and $EQ_{DFA}$ points to $E_{DFA}$. $A_{CFG}$ and $E_{CFG}$ have no outgoing arrow, because their deciders work directly on the grammar. Find the box with two arrows coming in.
:::

:::question Run the $E_{DFA}$ search {#dc1-q-edfa-run}
The DFA $D_3$ over $\{a, b\}$ has start state $t_0$ and accept state $t_3$, with these transitions:

| State | on a | on b |
| :- | :- | :- |
| $t_0$ | $t_1$ | $t_0$ |
| $t_1$ | $t_1$ | $t_2$ |
| $t_2$ | $t_3$ | $t_0$ |
| $t_3$ | $t_3$ | $t_3$ |

Run the $E_{DFA}$ decider on $\langle D_3 \rangle$, level by level. Does it accept or reject? If an accept state is reached, give a string that $D_3$ accepts.
:::

:::solution
**Given.** The transition table of $D_3$ above; start $t_0$; accept $t_3$.

**Find.** The BFS levels, the decider's answer, and an accepted string if there is one.

**Method.** BFS from the start state; the decider rejects as soon as an accept state is reached, and accepts if BFS stops without reaching one.

Level 0 is $t_0$. Level 1: $t_0$ on a gives $t_1$, which is new; $t_0$ on b gives $t_0$, already seen. So level 1 is $\{t_1\}$, reached by the string $a$.

| Level | States in it | Reached by | Why |
| :-: | :- | :- | :- |
| 0 | $t_0$ | $\varepsilon$ | the start state |
| 1 | $t_1$ | $a$ | $t_0$ on a gives $t_1$, new; on b gives $t_0$, seen |
| 2 | $t_2$ | $ab$ | $t_1$ on a gives $t_1$, seen; on b gives $t_2$, new |
| 3 | $t_3$ | $aba$ | $t_2$ on a gives $t_3$, new and accepting; on b gives $t_0$, seen |

Level 3 contains the accept state $t_3$, so a path exists.

**Check.** Run $aba$ through $D_3$ directly: $t_0 \xrightarrow{a} t_1 \xrightarrow{b} t_2 \xrightarrow{a} t_3$, which is accepting.

**Answer.** $t_3$ is reachable, so $L(D_3) \ne \emptyset$ and the $E_{DFA}$ decider **rejects** $\langle D_3 \rangle$. The string $aba$ is accepted by $D_3$.
:::

:::question Run the $E_{CFG}$ marking {#dc1-q-ecfg-run}
The grammar $G_Q$ has start variable $S$, terminals $a$, $b$, $c$, and rules

- $S \to AB \mid SS$
- $A \to aB \mid BC$
- $B \to b$
- $C \to AC \mid c$

Run the $E_{CFG}$ decider on $\langle G_Q \rangle$ pass by pass, using the convention that a pass tests every rule against the marks that existed when it began. Does it accept or reject? Give one string of $L(G_Q)$ if there is one.
:::

:::solution
**Given.** The four rule lines of $G_Q$ above; start $S$; terminals $a$, $b$, $c$.

**Find.** The marks after each pass, the decider's answer, and a string of $L(G_Q)$ if the language is non-empty.

**Method.** Mark the terminals. In each pass, mark the LHS of every rule whose RHS was fully marked when the pass began. Stop after a pass that marks nothing, and reject if $S$ is marked.

Start: $a$, $b$, $c$ marked. Pass 1: $B \to b$ has its RHS $b$ marked, so $B$ is marked; $C \to c$ has $c$ marked, so $C$ is marked. $A \to aB$ needs $B$, which was not yet marked when pass 1 began, so $A$ waits.

| Pass | Rules with a fully marked RHS | New marks | Why |
| :-: | :- | :- | :- |
| 1 | $B \to b$, $C \to c$ | $B$, $C$ | $aB$, $BC$, $AC$, $AB$, $SS$ contain a variable unmarked at the start |
| 2 | $A \to aB$, $A \to BC$ | $A$ | $S \to AB$ needs $A$, which is not marked yet |
| 3 | $S \to AB$ | $S$ | $S \to SS$ needs $S$, unmarked at the start of the pass |
| 4 | the same rules | none | every variable is marked already |

Pass 4 marks nothing new, so the passes stop with $S$ marked.

**Check.** Follow the marks back into a derivation: $S$ was marked by $S \to AB$, $A$ by $A \to aB$, $B$ by $B \to b$. So $S \Rightarrow AB \Rightarrow aBB \Rightarrow abB \Rightarrow abb$, and $abb \in L(G_Q)$.

**Answer.** $S$ is marked after pass 3, so $L(G_Q) \ne \emptyset$ and the $E_{CFG}$ decider **rejects** $\langle G_Q \rangle$. One string of $L(G_Q)$ is $abb$.
:::

:::question Running $A_{CFG}$ on a string that is not generated {#dc1-q-acfg-reject}
Use the CNF grammar $G_3$: $S \to AB \mid AC$, $C \to SB$, $A \to a$, $B \to b$, start variable $S$. Run the $A_{CFG}$ decider on $\langle G_3, aab \rangle$: say how many steps its derivations have, list every leftmost derivation of that length, and give the answer.
:::

:::solution
**Given.** $G_3$ with rules $S \to AB \mid AC$, $C \to SB$, $A \to a$, $B \to b$; $G_3$ is already in CNF. The string $w = aab$.

**Find.** The number of steps, every leftmost derivation with that many steps, and the decider's answer.

**Method.** With $n = |w|$, list all leftmost derivations of $2n - 1$ steps and accept if one ends in $w$.

$n = |aab| = 3$, so the decider lists derivations of $2 \times 3 - 1 = 6 - 1 = 5$ steps. A leftmost derivation always rewrites the leftmost variable.

1. **Step 1.** $S$ has two rules, so there are two branches: $S \Rightarrow AB$ and $S \Rightarrow AC$.
2. **Branch $AB$.** The only rules for $A$ and $B$ are $A \to a$ and $B \to b$, so it continues $AB \Rightarrow aB \Rightarrow ab$. After 3 steps no variable is left, so this branch has no 5-step derivation.
3. **Branch $AC$.** Step 2: $AC \Rightarrow aC$. Step 3: $C \to SB$ is the only rule for $C$, giving $aSB$. Step 4: $S$ splits two ways, giving $aABB$ or $aACB$. Step 5: the leftmost variable is $A$ in both, giving $aaBB$ or $aaCB$.

So there are exactly two 5-step leftmost derivations, ending in $aaBB$ and $aaCB$. Both still contain variables, so neither generates $aab$.

**Check.** Find $L(G_3)$ another way. $S \to AB$ gives $ab$. $S \to AC$ with $C \to SB$ gives $a\,S\,b$: one more a on the left and one more b on the right of a smaller $S$. So $L(G_3) = \{a^nb^n \mid n \ge 1\}$, every string has as many a's as b's, and $aab$ has 2 a's and 1 b.

**Answer.** The decider lists 5-step derivations, finds two, and neither ends in $aab$, so it **rejects** $\langle G_3, aab \rangle$.
:::

:::question Why the $A_{CFG}$ decider needs Chomsky normal form {#dc1-q-why-cnf}
A classmate skips step 1 of the $A_{CFG}$ decider. On input $\langle G, w \rangle$ they list the derivations of $G$ by length (1 step, 2 steps, 3 steps, ...) and accept when one ends in $w$. Take $G$ with rules $S \to aS \mid Sa \mid a$ and $w = b$. What does the classmate's machine do, and what does converting to CNF fix?
:::

:::solution
**Answer.** On $\langle G, b \rangle$ the classmate's machine never halts. Every length has more derivations to list, and none ever ends in $b$, so it never reaches "reject". Converting to CNF fixes a length, $2|w| - 1$, beyond which no derivation of $w$ can exist, so the machine can stop and reject.

**Why.**

1. In $G$ every rule produces an $a$ or keeps one: from $S$ you can only make strings of a's. So $b$ is never generated.
2. $G$ has a derivation of every length $k \ge 1$: use $S \to aS$ $k - 1$ times, then $S \to a$ once. For example $S \Rightarrow a$ has 1 step, $S \Rightarrow aS \Rightarrow aa$ has 2 steps, and $S \Rightarrow aS \Rightarrow aaS \Rightarrow aaa$ has 3 steps. There is no largest length.
3. So after listing every derivation of 1, 2, ..., 100 steps, the classmate's machine still has derivations of 101 steps to list. It cannot know that none of them gives $b$, and it keeps going for ever.
4. In CNF a derivation of a string of length $n = 1$ has exactly $2n - 1$ steps: $2 \times 1 = 2$, and $2 - 1 = 1$ step. The CNF decider lists the 1-step derivations of the converted grammar, sees that none gives $b$, and rejects.

**Common wrong answer.** "The classmate's machine is fine because $G$ has only three rules." The number of rules is finite, but the number of derivation lengths is not. What a decider needs is a bound on the length, and only the normal form gives one.
:::

:::question A decider for "accepts every string" {#dc1-q-all-dfa}
Let $ALL_{DFA} = \{\langle D \rangle \mid D \text{ is a DFA and } L(D) = \Sigma^*\}$, the DFAs that accept every string over their alphabet $\Sigma$.

- **(a)** Write a TM that decides $ALL_{DFA}$, using a decider from this chapter as a step.
- **(b)** Run it on $\langle D_1 \rangle$, the DFA for strings ending in 1.
:::

:::solution
**Given.** $D_1$, with start state $q_0$, accept state $q_1$ and transitions $q_0 \xrightarrow{0} q_0$, $q_0 \xrightarrow{1} q_1$, $q_1 \xrightarrow{0} q_0$, $q_1 \xrightarrow{1} q_1$.

**Find.** (a) A decider for $ALL_{DFA}$. (b) Its answer on $\langle D_1 \rangle$.

**Method.** $D$ accepts every string exactly when its complement accepts none, so complement $D$ and test the complement for emptiness.

**(a) The decider.** On input $\langle D \rangle$:

1. Build $D'$ from $D$ by swapping accept and non-accept states. $D'$ accepts exactly the strings $D$ rejects, because a DFA ends every input in exactly one state.
2. Run the $E_{DFA}$ decider on $\langle D' \rangle$.
3. If it accepts, accept; else reject.

Step 1 is finite and step 2 halts, so this TM halts on every input. It accepts exactly when $L(D') = \emptyset$, that is when no string is rejected by $D$, that is $L(D) = \Sigma^*$.

**(b) The run on $D_1$.** Swapping gives $D_1'$ with accept state $q_0$ and non-accept $q_1$. BFS from $q_0$: level 0 is $q_0$, which is already an accept state of $D_1'$. So a path exists (the empty one), the $E_{DFA}$ decider rejects $\langle D_1' \rangle$, and the $ALL_{DFA}$ decider rejects $\langle D_1 \rangle$.

**Check.** The path of length 0 spells the empty string. $D_1$ on $\varepsilon$ stays in $q_0$, which does not accept, and indeed $\varepsilon$ does not end in 1. So $L(D_1) \ne \Sigma^*$.

**Answer.** (a) Complement $D$, then run the $E_{DFA}$ decider and copy its answer. (b) It **rejects** $\langle D_1 \rangle$; the empty string is not accepted by $D_1$.
:::

:::question A decider for "accepts infinitely many strings" {#dc1-q-inf-dfa}
Let $INF_{DFA} = \{\langle D \rangle \mid D \text{ is a DFA and } L(D) \text{ is infinite}\}$.

- **(a)** Write a TM that decides $INF_{DFA}$.
- **(b)** Run it on the DFA $D_4$ over $\{a, b\}$ with start $u_0$, accept states $u_1$ and $u_2$, and transitions $u_0 \xrightarrow{a} u_1$, $u_0 \xrightarrow{b} u_3$, $u_1 \xrightarrow{a} u_3$, $u_1 \xrightarrow{b} u_2$, and $u_2$ and $u_3$ go to $u_3$ on both symbols.
:::

:::solution
**Given.** $D_4$ as described; $L(D_4)$ is to be tested for being infinite.

**Find.** (a) A decider for $INF_{DFA}$. (b) Its answer on $\langle D_4 \rangle$.

**Method.** $L(D)$ is infinite exactly when an accepted path can go around a cycle, because each extra trip around the cycle gives a new, longer accepted string. So look for a cycle through states that are both reachable from the start and able to reach an accept state.

**(a) The decider.** On input $\langle D \rangle$:

1. BFS from the start state: the **reachable** states.
2. BFS backwards from the accept states, following arrows in reverse: the states that can reach an accept state. Call them **useful**.
3. Keep only states that are both reachable and useful, with the arrows between them. If these arrows form a cycle (some kept state can return to itself), accept; else reject.

Each step is a search in a finite graph, so the TM halts. If a kept state $u$ lies on a cycle, a path start $\to u$, then $j$ trips around the cycle, then $u \to$ accept, is accepted for every $j = 0, 1, 2, \dots$, so $L(D)$ is infinite. If no kept state is on a cycle, every accepted path visits each state at most once. So it has at most $k - 1$ arrows for $k$ states, and only finitely many strings are accepted.

**(b) The run on $D_4$.**

1. **Reachable.** Level 0: $u_0$. Level 1: $u_1$ by a, $u_3$ by b. Level 2: $u_2$ by $u_1 \xrightarrow{b} u_2$. Reachable: $u_0$, $u_1$, $u_2$, $u_3$.
2. **Useful.** The accept states $u_1$ and $u_2$ are useful. Reversed arrows into them: $u_0 \xrightarrow{a} u_1$ makes $u_0$ useful; $u_1 \xrightarrow{b} u_2$ keeps $u_1$. Nothing leads from $u_3$ to $u_1$ or $u_2$, so $u_3$ is not useful. Useful: $u_0$, $u_1$, $u_2$.
3. **Cycles among $u_0$, $u_1$, $u_2$.** The arrows among them are $u_0 \xrightarrow{a} u_1$ and $u_1 \xrightarrow{b} u_2$; every other arrow from them goes to $u_3$. No kept state can return to itself, so there is no cycle.

**Check.** List $L(D_4)$ directly. From $u_0$, the string $a$ reaches the accept state $u_1$, and $ab$ reaches the accept state $u_2$. Any further symbol, or a first $b$, falls into $u_3$, which never accepts again. So $L(D_4) = \{a, ab\}$, which has 2 strings.

**Answer.**

- (a) Keep the states that are reachable and useful, and accept if they contain a cycle.
- (b) $D_4$ has no such cycle, so the $INF_{DFA}$ decider **rejects** $\langle D_4 \rangle$: $L(D_4) = \{a, ab\}$ is finite.
:::

:::question Using $U$ to decide $A_{DFA}$ {#dc1-q-utm-dfa}
A classmate decides $A_{DFA}$ differently. From $\langle D, w \rangle$ they build a TM $M_D$ that does what $D$ does. It moves right over its input one cell per move and follows $D$'s transitions in its state. At the first blank it enters $q_A$ if $D$'s state is accepting, and $q_R$ otherwise. Then they run the universal TM $U$ on $\langle M_D, w \rangle$ and copy its answer. Is this a decider for $A_{DFA}$? Use $D_1$ and $w = 0110$ to show how many moves $U$ simulates.
:::

:::solution
**Answer.** Yes, this is a decider. $U$ loops only when the machine it simulates loops, and $M_D$ never loops: it halts on every input after exactly $|w| + 1$ moves. So $U$ halts on every $\langle M_D, w \rangle$, with $M_D$'s answer, which is $D$'s answer.

**Why.**

1. $U$ accepts when $M_D$ accepts, rejects when $M_D$ rejects, and loops only when $M_D$ loops.
2. $M_D$ moves right on every move and never writes anything new, so after $|w|$ moves it stands on the first blank. Its next move enters $q_A$ or $q_R$. So it halts after $|w| + 1$ moves on every input.
3. For $D_1$ and $w = 0110$, $M_{D_1}$ passes $q_0, q_0, q_1, q_1, q_0$ over the four symbols ($|w| = 4$ moves) and on the blank enters $q_R$, since $q_0$ is not accepting: $4 + 1 = 5$ moves. $U$ simulates these 5 moves and rejects, the same answer as $D_1$, since $0110$ does not end in 1.
4. So the classmate's machine halts on every input and accepts exactly $A_{DFA}$. The danger of the universal machine is only in the simulated machine; here every simulated machine is a halting TM.

**Common wrong answer.** "It is not a decider, because $U$ can loop." $U$ can loop on some inputs, but only on pairs $\langle M, w \rangle$ where $M$ loops on $w$. The classmate feeds $U$ only machines of the form $M_D$, and none of those loops.
:::

:::question Finding a difference between two grammars {#dc1-q-eqcfg-complement}
Take $G_1$ with rules $S \to aS \mid b$ and $G_2$ with rules $S \to aaS \mid b$, both over $\{a, b\}$. Run the recognizer for the complement of $EQ_{CFG}$ on $\langle G_1, G_2 \rangle$. Test the strings in shortlex order, say what the $A_{CFG}$ decider answers for each grammar, and stop where the recognizer stops.
:::

:::solution
**Given.** $G_1$: $S \to aS \mid b$. $G_2$: $S \to aaS \mid b$. Shortlex order over $\{a, b\}$: $\varepsilon, a, b, aa, ab, ba, bb, \dots$

**Find.** The first string on which the two grammars disagree, and the recognizer's answer.

**Method.** For each string in shortlex order, ask the $A_{CFG}$ decider about both grammars; accept at the first string where exactly one says yes.

$G_1$ generates $a^kb$ for any $k \ge 0$: one $a$ per use of $S \to aS$, then the final $b$. $G_2$ generates $a^kb$ only for even $k$, two a's per use of $S \to aaS$. String 1, $\varepsilon$: neither grammar can derive it, since every derivation ends with the rule $S \to b$ and so produces a $b$. String 2, $a$: neither, for the same reason.

| Order | String | $G_1$ generates it? | $G_2$ generates it? | Why |
| :-: | :- | :-: | :-: | :- |
| 1 | $\varepsilon$ | no | no | every string of either grammar ends in b |
| 2 | $a$ | no | no | no b |
| 3 | $b$ | yes | yes | $k = 0$ a's, and 0 is even |
| 4 | $aa$ | no | no | no b |
| 5 | $ab$ | yes | no | $k = 1$ a's; 1 is odd, so not for $G_2$ |

At string 5 exactly one grammar generates the string, so the recognizer stops there.

**Check.** Derive $ab$ in $G_1$: $S \Rightarrow aS \Rightarrow ab$. In $G_2$ every derivation adds a's two at a time, so every string has an even number of a's before the b, and $ab$ has 1.

**Answer.** The grammars first disagree on $ab$, the 5th string in shortlex order, so the recognizer **accepts** $\langle G_1, G_2 \rangle$ after 5 tests: $L(G_1) \ne L(G_2)$.
:::

## Quick Revision: Decidability of Regular and Context-Free Languages {slides:none} {#dc1-rev-decidability}

:::recap Encodings and the universal TM {#dc1-rev-utm}
- A machine is written as a string so that classes of machines become ==languages==. [Encodings](#dc1-encodings)
- An encoding lists the ==states==, the ==alphabets==, the ==transition function== and the ==start and accept states==. [Encodings](#dc1-encodings)
- The universal TM $U$ on $\langle M, w \rangle$ ==simulates $M$ on $w$==. [Universal TM](#dc1-universal-tm)
- If $M$ loops on $w$, then $U$ ==loops==, so the slide's H ==recognizes but does not decide== the language. [Machine H](#dc1-machine-h)
:::

:::recap The eight languages {#dc1-rev-languages}
| Language | Decider's idea | Decidable? | Where |
| :- | :- | :- | :- |
| $A_{DFA}$ | ==simulate $D$ for $\lvert w \rvert$ moves== | yes | [A_DFA](#dc1-adfa) |
| $A_{NFA}$ | ==subset construction==, then the $A_{DFA}$ decider | yes | [A_NFA](#dc1-anfa) |
| $A_{REX}$ | ==convert to a DFA==, then the $A_{DFA}$ decider | yes | [A_REX](#dc1-arex) |
| $E_{DFA}$ | ==BFS for a reachable accept state==; accept if none | yes | [E_DFA](#dc1-edfa) |
| $EQ_{DFA}$ | ==symmetric difference==, then the $E_{DFA}$ decider | yes | [EQ_DFA](#dc1-eqdfa) |
| $A_{CFG}$ | ==CNF==, then all derivations of ==$2n - 1$== steps | yes | [A_CFG](#dc1-acfg) |
| $E_{CFG}$ | ==mark productive variables==; accept if $S$ unmarked | yes | [E_CFG](#dc1-ecfg) |
| $EQ_{CFG}$ | none exists | ==no==; not even ==Turing recognizable== | [EQ_CFG](#dc1-eqcfg) |
:::

:::recap Numbers to remember {#dc1-rev-numbers}
- An NFA with $k$ states gives a DFA with at most ==$2^k$== states. [A_NFA](#dc1-anfa)
- In CNF a string of length $n \ge 1$ needs exactly ==$2n - 1$== derivation steps: ==$n - 1$== splits and ==$n$== terminal steps. [A_CFG](#dc1-acfg)
- $L(C) = (L(A) \cap \overline{L(B)}) \cup (\overline{L(A)} \cap L(B))$ is empty exactly when ==$L(A) = L(B)$==. [EQ_DFA](#dc1-eqdfa)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| encode | encoding; encodings; encoded | #dc1-encodings | To write a machine or grammar as a string by a fixed rule, so that a TM can read it as input. $\langle M \rangle$ is the encoding of $M$. |
| universal Turing machine | universal TM; universal machine | #dc1-universal-tm | A TM $U$ that takes $\langle M, w \rangle$ and simulates $M$ on $w$: it accepts, rejects or loops exactly as $M$ does. |
| simulates | simulate; simulation | #dc1-universal-tm | Carries out, step by step, the moves another machine would make on its input. |
| symmetric difference | | #dc1-eqdfa | The strings in exactly one of two languages: $(L(A) \cap \overline{L(B)}) \cup (\overline{L(A)} \cap L(B))$. It is empty exactly when the languages are equal. |
| Chomsky normal form | CNF | #dc1-acfg | A grammar form with rules $A \to BC$, $A \to a$ and $S \to \varepsilon$ only. A string of length $n \ge 1$ then has derivations of exactly $2n - 1$ steps. |
| productive | productive variable | #dc1-ecfg | A variable that can derive some string of terminals. The $E_{CFG}$ decider marks exactly these. |
| pass | passes | #dc1-ecfg | One look of the marking algorithm over all the rules of the grammar, using the marks from before the pass. |
| shortlex order | shortlex | #dc1-eqcfg | Listing strings shortest first, and strings of the same length in dictionary order: $\varepsilon, a, b, aa, ab, \dots$ |
| reachable | | #dc1-q-inf-dfa | hide |
| useful | | #dc1-q-inf-dfa | hide |
| classes of machines as languages | | | hide |
| Not Decidable | | | hide |
:::
