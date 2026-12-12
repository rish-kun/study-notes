# Equivalence of NFA and DFA {slides:L5-1} {#l5-equivalence-of-nfa-and-dfa}

A nondeterministic finite automaton (NFA), as [part 2](#l4-nfa-formal-definition) defined it, may have several moves to choose from, or ε moves that read nothing. It accepts a string when some path through it accepts. A deterministic finite automaton (DFA), as [part 1](#l1-dfa-formal-definition) defined it, has exactly one move for each state and symbol. So it follows one path on each string. An NFA is often much easier to design, but a DFA is what a simple program or circuit can run directly. This chapter shows that the choice costs nothing: for every NFA there is a DFA that accepts exactly the same strings. The method that builds it is the **subset construction**.

## The Subset Construction {slides:L5-2} {#l5-subset-construction}

Picture yourself running an NFA by hand on a long string. At every symbol it may split into several paths, and you have to keep track of all of them. A DFA cannot split, so it seems to have less power. The question of [Slide L5-2](#slide:L5-2) is whether a DFA can always do the same job.

:::keyidea A DFA can remember a set
You never need to follow the paths of an NFA one by one. It is enough to know which states the NFA could be in right now. A DFA can keep that set in its state, because an NFA has only finitely many sets of states.
:::

### Every DFA Is Already an NFA {#l5-dfa-is-nfa}

One direction is easy, and the slide states it first: **Every DFA is also an NFA**. Write $\delta$ for the transition function, $q$ for a state and $x$ for an input symbol. A DFA move $\delta(q, x) = q'$ says "from $q$, on symbol $x$, go to $q'$". Read as an NFA move, it is the set $\{q'\}$ with one element, and the DFA has no ε moves. So the same diagram is an NFA with one path for each string, and it accepts the same language. For example, the DFA of part 1 that accepts binary numbers divisible by 4 is already an NFA. So NFAs recognize every language that DFAs recognize. The rest of this chapter is about the other direction.

### Remembering a Set of States {#l5-set-of-states}

Here is a small NFA to watch. It reads strings over $\{a, b\}$ and should accept those that end in $ab$. State $q_0$ loops on both symbols. On an $a$ it may also guess that the final $ab$ starts here and move to $q_1$. State $q_1$ moves to the accept state $q_2$ on $b$.

{{fig:l5-endsab-nfa}} draws it.

:::diagram l5-endsab-nfa
The ends-in-ab NFA: $q_0$ loops on $a$ and $b$, guesses the final $ab$ with an $a$ move to $q_1$, and $q_1$ reaches the accept state $q_2$ on $b$.
:::

:::explain
The start arrow enters $q_0$ on the left, and the double green circle $q_2$ is the only accept state. State $q_0$ has two arrows labelled $a$, the loop and the arrow to $q_1$, so on an $a$ the NFA has a choice. Find the state that has no move at all.
:::

Now run it on $aab$ and keep, after each symbol, the set of states that some path can be in. These are the **live states**.

- Before reading anything, only $q_0$ is live: $\{q_0\}$.
- The first $a$: from $q_0$ the paths go to $q_0$ (loop) and to $q_1$, so the live states are $\{q_0, q_1\}$.
- The second $a$: $q_0$ again gives $q_0$ and $q_1$. State $q_1$ has no $a$ move, so that path dies. The live states stay $\{q_0, q_1\}$.
- The $b$: $q_0$ loops to $q_0$, and $q_1$ moves to $q_2$. The live states are $\{q_0, q_2\}$.

The set at the end contains the accept state $q_2$, so some path accepts, and $aab$ is accepted. Notice what you needed to remember: only the current set, never the history of each path. There are $2^3 = 8$ possible sets of the three states, a finite number. So a DFA with one state per set can do this bookkeeping. Each such DFA state is a **subset state**, written as the set itself, like $\{q_0, q_1\}$.

### Building the DFA {#l5-building}

To build the DFA, we compute, for each subset state and each symbol, which subset state comes next. The work goes into a **subset table**: one **row** per subset state, one column per symbol. We start from the row of the start state and add a row only when a move produces a set we have not seen. So the table holds only the subset states that some string reaches from the start, the **reachable subsets**.

:::steps The subset construction for an NFA without ε moves
Here $N$ is the NFA, $q_0$ its start state and $\Sigma$ its alphabet.

1. **Start row.** The first row of the table is $\{q_0\}$.
2. **Fill the next row.** Take the first row $A$ whose cells are still empty. For each symbol $x$ of $\Sigma$, follow the $x$ arrows of every state in $A$ and unite all the states they reach.
   - *The union is not yet a row:* write it in the cell and add it as a new row at the bottom.
   - *The union is already a row:* write it in the cell; no new row.
   - *No state of $A$ has an $x$ arrow:* the union is the empty set $\emptyset$. It becomes a row like any other set, the **empty set state**, and both its cells are $\emptyset$, because no path is left to move.
3. **Repeat or stop.** Go back to step 2 while some row still has empty cells. Stop when every row has a move on every symbol. The table cannot grow forever. An NFA with $n$ states has only $2^n$ sets of states, so it has at most $2^n$ rows.
4. **Accept states.** A row is an accept state of the DFA when it contains at least one accept state of $N$.
:::

Here is the card run on the ends-in-ab NFA.

**Given.** The ends-in-ab NFA over $\Sigma = \{a, b\}$, start state $q_0$, accept state $q_2$, no ε moves. Its moves:

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $q_0$ | $\{q_0, q_1\}$ | $\{q_0\}$ |
| $q_1$ | $\emptyset$ | $\{q_2\}$ |
| $q_2$ | $\emptyset$ | $\emptyset$ |

**Find.** The subset table of the equivalent DFA and its accept states.

**Method.** Start from the row $\{q_0\}$; for each row and symbol, unite the moves of the row's states, and add each new set as a row.

Step 1 fills the $a$ cell of row $\{q_0\}$. Only $q_0$ is in the row, and its $a$ moves give $\{q_0, q_1\}$; that set is new, so it becomes row 2. Step 2 fills the $b$ cell: $q_0$ on $b$ gives $\{q_0\}$, which is row 1 already, so nothing is added.

| Step | Row and symbol | Moves of the row's states | Union | Why |
| :- | :- | :- | :- | :- |
| 1 | $\{q_0\}$, $a$ | $q_0 \to \{q_0, q_1\}$ | $\{q_0, q_1\}$ | New set: row 2 |
| 2 | $\{q_0\}$, $b$ | $q_0 \to \{q_0\}$ | $\{q_0\}$ | Already row 1 |
| 3 | $\{q_0, q_1\}$, $a$ | $q_0 \to \{q_0, q_1\}$, $q_1 \to \emptyset$ | $\{q_0, q_1\} \cup \emptyset = \{q_0, q_1\}$ | $q_1$ has no $a$ move; already row 2 |
| 4 | $\{q_0, q_1\}$, $b$ | $q_0 \to \{q_0\}$, $q_1 \to \{q_2\}$ | $\{q_0\} \cup \{q_2\} = \{q_0, q_2\}$ | Two states contribute; new set: row 3 |
| 5 | $\{q_0, q_2\}$, $a$ | $q_0 \to \{q_0, q_1\}$, $q_2 \to \emptyset$ | $\{q_0, q_1\} \cup \emptyset = \{q_0, q_1\}$ | Already row 2 |
| 6 | $\{q_0, q_2\}$, $b$ | $q_0 \to \{q_0\}$, $q_2 \to \emptyset$ | $\{q_0\} \cup \emptyset = \{q_0\}$ | Already row 1; no row is left with empty cells, so stop |

So the subset table is:

| Row | On $a$ | On $b$ | Accept state? |
| :- | :- | :- | :- |
| $\{q_0\}$ (start) | $\{q_0, q_1\}$ | $\{q_0\}$ | No: no $q_2$ |
| $\{q_0, q_1\}$ | $\{q_0, q_1\}$ | $\{q_0, q_2\}$ | No: no $q_2$ |
| $\{q_0, q_2\}$ | $\{q_0, q_1\}$ | $\{q_0\}$ | Yes: holds $q_2$ |

No empty set state appeared. Every row contains $q_0$, and $q_0$ has a move on both symbols, so no union can be empty here. Only 3 of the 8 sets are reachable.

{{fig:l5-endsab-dfa}} draws the DFA of this table.

:::diagram l5-endsab-dfa
The DFA built from the ends-in-ab NFA: three subset states, with $\{q_0, q_2\}$ the only accept state.
:::

:::explain
Each oval is one row of the subset table, and each arrow is one cell. The double green oval $\{q_0, q_2\}$ is the accept state: the DFA is there exactly when the last two symbols read were $ab$. Follow the arrows for $abab$ from the start and find where you end.
:::

**Check.** Two strings, followed on both machines.

1. $aab$: the NFA path $q_0 \xrightarrow{a} q_0 \xrightarrow{a} q_1 \xrightarrow{b} q_2$ accepts. The DFA goes $\{q_0\} \to \{q_0, q_1\} \to \{q_0, q_1\} \to \{q_0, q_2\}$ and ends in an accept state. Both accept.
2. $aba$: every NFA path that reaches $q_2$ is stuck when the last $a$ comes, because $q_2$ has no moves, so no path accepts. The DFA goes $\{q_0\} \to \{q_0, q_1\} \to \{q_0, q_2\} \to \{q_0, q_1\}$, which is not an accept state. Both reject.

**Answer.** The DFA has **3 states**, $\{q_0\}$, $\{q_0, q_1\}$ and $\{q_0, q_2\}$, with $\{q_0, q_2\}$ the only accept state. It accepts exactly the strings that end in $ab$, as the NFA does.

### The Construction in Exam Words {#l5-formal}

Slide L5-2 states the result as a theorem. Let $N = (Q, \Sigma, \delta, q_0, F)$ be an NFA, with states $Q$, alphabet $\Sigma$, moves $\delta$, start state $q_0$ and accept states $F$. Then we can construct a DFA $M = (Q', \Sigma, \delta', q_0', F')$ such that $L(N) = L(M)$, where $L(N)$ is the language that $N$ recognizes. Two automata that recognize the same language are called **equivalent**. The slide writes the primes as a backtick, Q\` and δ\`. It names the DFA $M$ in the theorem but **D** in the next line ("Construction of D"). Both letters mean the same machine, and these notes call it $M$.

The construction, with each part tied to the ends-in-ab example:

- **$Q' = 2^Q$.** The states of $M$ are all subsets of $Q$. With $Q = \{q_0, q_1, q_2\}$ there are $2^3 = 8$ of them.
- **$\delta'(A, x) = \bigcup_{r \in A} \delta(r, x)$**, for every subset $A \subseteq Q$ and symbol $x \in \Sigma$. Follow the $x$ moves of every state $r$ of $A$ and unite them. In step 4 above, $\delta'(\{q_0, q_1\}, b) = \delta(q_0, b) \cup \delta(q_1, b) = \{q_0\} \cup \{q_2\} = \{q_0, q_2\}$. The slide calls the symbol $a$. Our examples use $a$ as a letter of the alphabet, so these notes write $x$ for "any symbol".
- **$q_0' = \{q_0\}$.** The DFA starts in the set holding only the NFA's start state. This holds for an NFA without ε moves; [ε moves](#l5-epsilon-closure) change it.
- **$F' = \{A \subseteq Q \mid A \cap F \ne \emptyset\}$.** A subset is accepting when it shares at least one state with $F$. Here $F = \{q_2\}$, so the accepting subsets are the four that contain $q_2$. The slide writes the empty set as $\phi$.

The formal $M$ has all $2^n$ subsets as states, where $n$ is the number of states of $N$. The ends-in-ab subset table built only the reachable ones. Leaving out the others changes no run, because a DFA run starts at $q_0'$ and only ever visits subset states that moves lead to. The slides draw only the reachable part on L5-5, and these notes do the same.

**Why the DFA accepts the same strings.** This proof sketch is an addition; the slide gives the theorem without proof. Claim: after $M$ reads a string $w$, its state is exactly the set of live states of $N$ after $w$. It holds for the empty string, because $M$ starts in $\{q_0\}$ and $N$ starts in $q_0$. Suppose it holds for $w$, with live states $A$. A path of $N$ that reads one more symbol $x$ must step from some $r \in A$ to a state of $\delta(r, x)$. So the live states after $wx$ are $\bigcup_{r \in A} \delta(r, x)$, which is $\delta'(A, x)$, the state of $M$. By induction on the length of $w$ ([part 1](#l1-infinite-sets-proofs-closures) teaches induction), the claim holds for every string. Now $N$ accepts $w$ when some path ends in a state of $F$. That happens exactly when the final set meets $F$, which is exactly when $M$ ends in a state of $F'$.

So NFAs and DFAs recognize the same languages: a language is regular exactly when some NFA recognizes it. This consequence is not on the slide, but it is what the title "equivalence" means, and later chapters lean on it.

:::pitfall Three mistakes in the subset construction
- **Accepting only when every state is accepting.** It is tempting to read $F'$ as "all states of $A$ are in $F$". But one accepting path is enough for $N$, so one accept state in $A$ is enough. In the ends-in-ab table, $\{q_0, q_2\}$ holds the non-accept state $q_0$ and is still accepting.
- **Moving only one state of the row.** In step 4 the union needs both $q_0$ and $q_1$. Moving only $q_0$ gives $\{q_0\}$ and loses the path that reaches $q_2$, so $ab$ would be rejected.
- **Dropping the empty set state.** When some union is empty, $\emptyset$ is a real row. Without it the DFA has a missing move. Then it is no longer a DFA in the sense of part 1, which needs a move for every state and symbol.
:::

## Handling ε Moves {slides:L5-3} {#l5-epsilon-closure}

Look at the NFA of [Slide L5-4](#slide:L5-4), drawn in {{fig:l5-sipser-nfa}}. It has an ε arrow from state 1 to state 3. Run the card of the last section on the string $a$. It starts in $\{1\}$, and state 1 has no $a$ arrow, so the DFA ends in $\emptyset$ and rejects. But the NFA accepts $a$: it takes the ε arrow to 3 without reading anything, then reads $a$ back to the accept state 1. The card missed the states that ε arrows reach for free.

:::diagram l5-sipser-nfa
The NFA of L5-4 over $\{a, b\}$: start and accept state 1, an ε arrow from 1 to 3, state 2 looping on $a$, and arrows $1 \xrightarrow{b} 2$, $2 \xrightarrow{a, b} 3$ and $3 \xrightarrow{a} 1$.
:::

:::explain
State 1 at the top is the start state, so the arrow from nowhere enters it. It is also the only accept state, drawn as the double green circle. The amber arrow is the only ε arrow. Find the state that has two different arrows labelled $a$, so that it can split on an $a$.
:::

:::keyidea Follow the ε arrows every time
Whenever the NFA could be in a state, it could also be in every state that ε arrows lead to from there, without reading anything. So the DFA must add those states at the start and again after every symbol.
:::

### The ε-Closure {#l5-closure-def}

The states you reach for free form a set with its own name. Start from a set $R$ of states and follow ε arrows only, as many as you like, zero included. Every state you can reach this way is in the **ε-closure** of $R$, written $E(R)$.

Small cases from the NFA of L5-4:

- $E(\{1\}) = \{1, 3\}$. State 1 is in it with zero ε moves. The ε arrow from 1 adds 3. State 3 has no ε arrow, so nothing more is added.
- $E(\{2\}) = \{2\}$, because no ε arrow leaves 2. In the same way $E(\{3\}) = \{3\}$.
- $E(\{2, 3\}) = E(\{2\}) \cup E(\{3\}) = \{2\} \cup \{3\} = \{2, 3\}$: the closure of a set is the union of the closures of its states.
- $E(\emptyset) = \emptyset$: with no state to start from, nothing is reached.

In this NFA one round of following ε arrows was enough. When the ε arrows form a chain, the closure needs more rounds, so the procedure keeps going until nothing new appears.

:::steps Computing the ε-closure $E(R)$
1. **Start.** Put every state of $R$ into the closure. Zero ε moves reach them, so $R \subseteq E(R)$ always.
2. **Follow.** Take a state of the closure whose ε arrows you have not followed yet. Add every state its ε arrows lead to.
   - *It has no ε arrow:* nothing is added.
3. **Repeat or stop.** Go back to step 2 while some state in the closure has unfollowed ε arrows. Stop when every state in it has been followed. This always ends, because the NFA has finitely many states.
:::

The slide writes the same thing as a formula:

$$E(R) = \bigcup_{r \in R} \{t \mid t \text{ is reachable from } r \text{ using 0 or more } \varepsilon \text{ transitions}\}$$

For each state $r$ of $R$, take every state $t$ that some path of ε arrows leads to from $r$, and unite these sets. "0 or more" is what puts $r$ itself in. The slides print ε with the glyph ∈, as in "∈-closure" and "∈ transitions". The same glyph also keeps its usual meaning, "is an element of", in $r \in R$ and in $a \in \Sigma$ on L5-2. Tell them apart by place: in front of a set name it means membership; as an arrow label or in "∈ transitions" it means ε. In the words of part 1's [closures](#l1-infinite-sets-proofs-closures), $E$ is the reflexive transitive closure of the ε arrows, applied to the states of $R$.

### The New Move Rule and the New Start State {#l5-new-rule}

The slide says: **We will re-define δ\` to accommodate ∈ transitions.** The new rule is

$$\delta'(A, x) = \bigcup_{r \in A} E(\delta(r, x))$$

For each state $r$ of $A$, follow its $x$ arrows, then follow ε arrows from where they land, and unite everything. A state $t$ is reachable by ε arrows from a union exactly when it is reachable from one member of the union. So you may also unite first and take one closure: $\delta'(A, x) = E\left(\bigcup_{r \in A} \delta(r, x)\right)$. Slide L5-5 computes it this way, and so do these notes, because one closure is less work than several.

The ε arrows also matter before the first symbol. The slide pictures the NFA run with **fingers**: one finger on each live state, moved along the arrows as symbols are read. So the start state must change. The slide writes:

**Additionally, we need to modify the start state of DFA M to move the fingers initially to all possible states that can be reached from the start state of NFA N along the ∈ arrows.**

**Changing $q_0' = E(\{q_0\})$ achieves this effect.** The accept states $F'$ stay as before: the subsets that contain an accept state of $N$.

There is no closure before the move. The start state is a closure, and every result of $\delta'$ is a closure. So each row already holds every state its ε arrows reach, and the $x$ arrows of all of them are followed.

Try the string $a$ again. The start state is $E(\{1\}) = \{1, 3\}$. On $a$, state 1 has no arrow and state 3 goes to 1, so the union is $\emptyset \cup \{1\} = \{1\}$. Its closure is $E(\{1\}) = \{1, 3\}$, which contains the accept state 1. The DFA now accepts $a$, as the NFA does. The empty string is accepted too, because the start state $\{1, 3\}$ already contains 1.

The card of [the subset construction](#l5-building) needs only two changes for an NFA with ε moves:

1. **Start row:** $E(\{q_0\})$ in place of $\{q_0\}$.
2. **Each cell:** the closure $E$ of the union in place of the union itself.

Everything else, new rows, the empty set state, the stop rule and the accept test, stays the same.

:::pitfall Where the ε arrows get lost
- **Taking the closure only at the start.** The ε arrows can fire after any symbol, not only at the beginning. Take the string $bbaa$ in the NFA of L5-4. With closures it goes $\{1, 3\} \to \{2\} \to \{3\} \to \{1, 3\} \to \{1, 3\}$ and is accepted. Without the closure after each move, the third symbol gives $\{1\}$, then the fourth gives $\emptyset$, and the string is wrongly rejected.
- **Following input arrows inside the closure.** $E$ follows ε arrows only. Adding 2 to $E(\{1\})$ because of the arrow $1 \xrightarrow{b} 2$ would let the DFA reach 2 without reading a $b$.
- **Forgetting that $R \subseteq E(R)$.** "0 or more" ε moves includes zero. Writing $E(\{1\}) = \{3\}$ loses state 1, and with it the accept state of the start.
:::

### Worked Example: the NFA of L5-4 {slides:L5-4} {pin:l5-sipser-nfa} {#l5-sipser-example}

Slides L5-4 and L5-5 convert the NFA of {{fig:l5-sipser-nfa}} into a DFA. Keep the figure in view: every cell below reads the arrows of one state off it.

**Given.** The NFA of L5-4: states $\{1, 2, 3\}$, alphabet $\{a, b\}$, start state 1, accept states $F = \{1\}$. Its moves, with a column for ε:

| State | On $a$ | On $b$ | On $\varepsilon$ |
| :- | :- | :- | :- |
| 1 | $\emptyset$ | $\{2\}$ | $\{3\}$ |
| 2 | $\{2, 3\}$ | $\{3\}$ | $\emptyset$ |
| 3 | $\{1\}$ | $\emptyset$ | $\emptyset$ |

**Find.** The reachable part of the equivalent DFA, its start state and its accept states.

**Method.** Start from $E(\{1\})$; each cell is $\delta'(A, x) = E\left(\bigcup_{r \in A} \delta(r, x)\right)$, and each new set becomes a row.

1. **Closures of single states.** $E(\{1\}) = \{1, 3\}$ by the ε arrow $1 \to 3$. $E(\{2\}) = \{2\}$ and $E(\{3\}) = \{3\}$, because no ε arrow leaves 2 or 3.
2. **Start state.** $q_0' = E(\{1\}) = \{1, 3\}$. This is row 1. It contains the accept state 1, so the DFA accepts the empty string.
3. **Fill the rows.** Twelve moves, row by row, $a$ before $b$.

Step 1 fills the $a$ cell of row 1, $\{1, 3\}$. State 1 has no $a$ arrow and state 3 has one to 1, so the union is $\{1\}$. The ε arrow from 1 adds 3, giving $\{1, 3\}$: the closure added a state, and the result is row 1 itself. Step 2 fills the $b$ cell of row 1. State 1 goes to 2 and state 3 has no $b$ arrow, so the union is $\{2\}$. No ε arrow leaves 2, so the result is $\{2\}$, a new set: row 2.

| Step | Row and symbol | Moves of the row's states | Union | $E$ of the union | Why |
| :- | :- | :- | :- | :- | :- |
| 1 | $\{1, 3\}$, $a$ | $1 \to \emptyset$, $3 \to \{1\}$ | $\emptyset \cup \{1\} = \{1\}$ | $E(\{1\}) = \{1, 3\}$ | Closure adds 3; row 1 |
| 2 | $\{1, 3\}$, $b$ | $1 \to \{2\}$, $3 \to \emptyset$ | $\{2\} \cup \emptyset = \{2\}$ | $E(\{2\}) = \{2\}$ | New: row 2 |
| 3 | $\{2\}$, $a$ | $2 \to \{2, 3\}$ | $\{2, 3\}$ | $E(\{2, 3\}) = \{2, 3\}$ | New: row 3 |
| 4 | $\{2\}$, $b$ | $2 \to \{3\}$ | $\{3\}$ | $E(\{3\}) = \{3\}$ | New: row 4 |
| 5 | $\{2, 3\}$, $a$ | $2 \to \{2, 3\}$, $3 \to \{1\}$ | $\{2, 3\} \cup \{1\} = \{1, 2, 3\}$ | $E(\{1, 2, 3\}) = \{1, 2, 3\}$ | Two states contribute; new: row 5 |
| 6 | $\{2, 3\}$, $b$ | $2 \to \{3\}$, $3 \to \emptyset$ | $\{3\} \cup \emptyset = \{3\}$ | $E(\{3\}) = \{3\}$ | Row 4 |
| 7 | $\{3\}$, $a$ | $3 \to \{1\}$ | $\{1\}$ | $E(\{1\}) = \{1, 3\}$ | Closure adds 3; row 1 |
| 8 | $\{3\}$, $b$ | $3 \to \emptyset$ | $\emptyset$ | $E(\emptyset) = \emptyset$ | No $b$ arrow: new empty set state, row 6 |
| 9 | $\{1, 2, 3\}$, $a$ | $1 \to \emptyset$, $2 \to \{2, 3\}$, $3 \to \{1\}$ | $\emptyset \cup \{2, 3\} \cup \{1\} = \{1, 2, 3\}$ | $E(\{1, 2, 3\}) = \{1, 2, 3\}$ | Row 5 |
| 10 | $\{1, 2, 3\}$, $b$ | $1 \to \{2\}$, $2 \to \{3\}$, $3 \to \emptyset$ | $\{2\} \cup \{3\} \cup \emptyset = \{2, 3\}$ | $E(\{2, 3\}) = \{2, 3\}$ | Row 3 |
| 11 | $\emptyset$, $a$ | no state to move | $\emptyset$ | $\emptyset$ | The empty set state stays: row 6 |
| 12 | $\emptyset$, $b$ | no state to move | $\emptyset$ | $\emptyset$ | Row 6; every row is full, so stop |

In step 9 the union of three sets is written in one line. It is one kind of operation, a union, so it is one hop.

{{fig:l5-subset-table}} shows how the table grew: which cell found each new row.

:::diagram l5-subset-table
The subset table of the L5-4 NFA, built row by row: each cell carries the number of the step that filled it, and each new set is tagged with the row it created.
:::

:::explain
Read the rows from top to bottom, in the order they were found. A small number in a cell is its step in the table of twelve moves. A cell shaded amber found a new set, and its tag names the row that set became. A plain cell landed on a row that already existed. Find the cell that created the empty set state, and read its step number.
:::

**Collect.** The DFA:

| DFA state | On $a$ | On $b$ | Accept state? |
| :- | :- | :- | :- |
| $\{1, 3\}$ (start) | $\{1, 3\}$ | $\{2\}$ | Yes: holds 1 |
| $\{2\}$ | $\{2, 3\}$ | $\{3\}$ | No |
| $\{2, 3\}$ | $\{1, 2, 3\}$ | $\{3\}$ | No |
| $\{3\}$ | $\{1, 3\}$ | $\emptyset$ | No |
| $\{1, 2, 3\}$ | $\{1, 2, 3\}$ | $\{2, 3\}$ | Yes: holds 1 |
| $\emptyset$ | $\emptyset$ | $\emptyset$ | No |

**What L5-4 lists, and the two subsets that are missing.** Slide L5-4 lists the full state set $Q' = 2^Q$. The slide's state set is $\{\emptyset, \{1\}, \{2\}, \{3\}, \{1, 2\}, \{1, 3\}, \{2, 3\}, \{1, 2, 3\}\}$, which is $2^3 = 8$ subsets. Its start state is $E(\{1\}) = \{1, 3\}$, as in step 2. Its accept states are the four subsets that contain 1: $\{\{1\}, \{1, 2\}, \{1, 3\}, \{1, 2, 3\}\}$. Our table has 6 rows, so two subsets never appeared: $\{1\}$ and $\{1, 2\}$. They are **unreachable subsets**. The reason: every row is a closure, and any closure that contains 1 also contains 3, through the ε arrow. Both $\{1\}$ and $\{1, 2\}$ contain 1 without 3, so no move can ever produce them. The Union column confirms it: step 7 produced the set $\{1\}$, but its closure turned it into $\{1, 3\}$. Two of the four accepting subsets of L5-4, $\{1\}$ and $\{1, 2\}$, are among the unreachable ones, so the drawn DFA has two accept states.

{slides:L5-5}

[Slide L5-5](#slide:L5-5) draws the NFA beside the reachable DFA and prints **Few Entries of transition function**. Each is one of our steps. The slide writes the union sign as a capital U in places, and δ\` for $\delta'$:

1. Step 1: $\delta'(\{1, 3\}, a) = E(\delta(1, a) \cup \delta(3, a)) = E(\emptyset \cup \{1\}) = E(\{1\}) = \{1, 3\}$.
2. Step 3: $\delta'(\{2\}, a) = E(\delta(2, a)) = E(\{2, 3\}) = \{2, 3\}$.
3. Step 5: $\delta'(\{2, 3\}, a) = E(\delta(2, a) \cup \delta(3, a)) = E(\{2, 3\} \cup \{1\}) = E(\{1, 2, 3\}) = \{1, 2, 3\}$.
4. Step 8: $\delta'(\{3\}, b) = E(\delta(3, b)) = E(\emptyset) = \emptyset$.

All four agree with our table. {{fig:l5-sipser-dfa}} redraws the DFA of L5-5.

:::diagram l5-sipser-dfa
The DFA of L5-5 built from the L5-4 NFA: six subset states, start state $\{1, 3\}$, accept states $\{1, 3\}$ and $\{1, 2, 3\}$, and the empty set state looping on $a$ and $b$.
:::

:::explain
The start arrow enters $\{1, 3\}$ on the left. The two double green ovals are the accept states. The grey oval $\emptyset$ on the right is the empty set state: once there, no path of the NFA is alive. Every oval has exactly one arrow for $a$ and one for $b$, so this is a DFA. Follow $b$, $a$, $a$ from the start and name the oval where you stop.
:::

**Check.** Two strings, each followed path by path on the NFA and then on the DFA.

1. $baa$. The NFA path $1 \xrightarrow{b} 2 \xrightarrow{a} 3 \xrightarrow{a} 1$ ends in the accept state 1. The DFA goes $\{1, 3\} \xrightarrow{b} \{2\} \xrightarrow{a} \{2, 3\} \xrightarrow{a} \{1, 2, 3\}$, an accept state. Both accept.
2. $ba$. The NFA has three paths. $1 \xrightarrow{b} 2 \xrightarrow{a} 2$ ends in 2, and $1 \xrightarrow{b} 2 \xrightarrow{a} 3$ ends in 3, from which no ε arrow leads on. The path that starts $1 \xrightarrow{\varepsilon} 3$ dies at once, because 3 has no $b$ arrow. No path ends in 1, so the NFA rejects. The DFA goes $\{1, 3\} \xrightarrow{b} \{2\} \xrightarrow{a} \{2, 3\}$, not an accept state. Both reject.

**Answer.** The DFA has **6 reachable states**: $\{1, 3\}$ (the start), $\{2\}$, $\{2, 3\}$, $\{3\}$, $\{1, 2, 3\}$ and $\emptyset$. Its accept states are $\{1, 3\}$ and $\{1, 2, 3\}$. The subsets $\{1\}$ and $\{1, 2\}$ of L5-4 are unreachable and are left out.

:::widget subset-step preset=l5-sipser
Step through the twelve moves. Before each one, name the union and say whether its closure will add a state.
:::

:::widget fa-run preset=l5-sipser input=bbaa
Run $bbaa$ and watch the live states after each symbol. Each set you see is a state of the DFA; note where the ε arrow lights state 3.
:::

## Practice Problems of Slide L5-6 {slides:L5-6} {#l5-practice}

[Slide L5-6](#slide:L5-6) gives two NFAs to convert and prints no answers. It asks: **Convert the following NFA to an equivalent DFA using the subset-construction procedure. Take {a, b} as the input alphabet. Draw the state-transition diagram/transition table notation of your DFA.** The slide says "the following NFA" but draws two. The two questions below are the two NFAs, solved in full. The slide prints ε as ε here, not as ∈.

{{fig:l5-prac-nfas}} redraws both NFAs.

:::diagram l5-prac-nfas
The two practice NFAs of L5-6 over $\{a, b\}$: on the left, states 0, 1, 2 with accept state 2 and an ε arrow from 2 back to 0; on the right, states 0 to 4 with accept states 3 and 4 and ε arrows $1 \to 3$ and $2 \to 4$.
:::

:::explain
Both start in state 0. The amber arrows are the ε arrows and the double green circles are the accept states. On the left, the ε arrow runs from the accept state back to the start. On the right, the top branch reads $a$s and the bottom branch reads $b$s. Find, on the right, the state you reach from 0 by $a$ and then a free ε move.
:::

:::question From Slide L5-6, left NFA: convert it to a DFA {#l5-q-prac-left}
From Slide L5-6, take the left NFA of {{fig:l5-prac-nfas}}: states 0, 1, 2 over $\{a, b\}$, start state 0, accept state 2. Its arrows are $0 \xrightarrow{a} 1$, a loop on $a$ at 1, $1 \xrightarrow{b} 2$, a loop on $b$ at 2, and $2 \xrightarrow{\varepsilon} 0$.

(a) Convert it to an equivalent DFA by the subset construction, showing every ε-closure, and give the transition table.

(b) Say in words which strings the DFA accepts.
:::

:::solution
**Given.** The left NFA of L5-6: states $\{0, 1, 2\}$, alphabet $\{a, b\}$, start state 0, accept states $F = \{2\}$.

| State | On $a$ | On $b$ | On $\varepsilon$ |
| :- | :- | :- | :- |
| 0 | $\{1\}$ | $\emptyset$ | $\emptyset$ |
| 1 | $\{1\}$ | $\{2\}$ | $\emptyset$ |
| 2 | $\emptyset$ | $\{2\}$ | $\{0\}$ |

**Find.** (a) The reachable DFA and its table. (b) Its language in words.

**Method.** Start from $E(\{0\})$; each cell is $\delta'(A, x) = E\left(\bigcup_{r \in A} \delta(r, x)\right)$; a row is accepting when it contains 2.

**(a) The DFA.**

1. **Closures.** $E(\{0\}) = \{0\}$ and $E(\{1\}) = \{1\}$, because no ε arrow leaves 0 or 1. $E(\{2\}) = \{0, 2\}$, because of the ε arrow $2 \to 0$; state 0 has no ε arrow, so nothing more is added.
2. **Start state.** $q_0' = E(\{0\}) = \{0\}$, row 1. It does not contain 2, so the empty string is rejected.
3. **Fill the rows**, $a$ before $b$.

Step 1 fills the $a$ cell of row 1, $\{0\}$: state 0 goes to 1, and $E(\{1\}) = \{1\}$ is new, so it becomes row 2. Step 2 fills the $b$ cell: state 0 has no $b$ arrow, so the union is $\emptyset$, and the empty set state becomes row 3.

| Step | Row and symbol | Moves of the row's states | Union | $E$ of the union | Why |
| :- | :- | :- | :- | :- | :- |
| 1 | $\{0\}$, $a$ | $0 \to \{1\}$ | $\{1\}$ | $E(\{1\}) = \{1\}$ | New: row 2 |
| 2 | $\{0\}$, $b$ | $0 \to \emptyset$ | $\emptyset$ | $E(\emptyset) = \emptyset$ | No $b$ arrow: new, row 3 |
| 3 | $\{1\}$, $a$ | $1 \to \{1\}$ | $\{1\}$ | $E(\{1\}) = \{1\}$ | Row 2 |
| 4 | $\{1\}$, $b$ | $1 \to \{2\}$ | $\{2\}$ | $E(\{2\}) = \{0, 2\}$ | Closure adds 0; new: row 4 |
| 5 | $\emptyset$, $a$ | no state to move | $\emptyset$ | $E(\emptyset) = \emptyset$ | Row 3 |
| 6 | $\emptyset$, $b$ | no state to move | $\emptyset$ | $E(\emptyset) = \emptyset$ | Row 3 |
| 7 | $\{0, 2\}$, $a$ | $0 \to \{1\}$, $2 \to \emptyset$ | $\{1\} \cup \emptyset = \{1\}$ | $E(\{1\}) = \{1\}$ | Row 2 |
| 8 | $\{0, 2\}$, $b$ | $0 \to \emptyset$, $2 \to \{2\}$ | $\emptyset \cup \{2\} = \{2\}$ | $E(\{2\}) = \{0, 2\}$ | Row 4; every row is full, so stop |

So the DFA is:

| DFA state | On $a$ | On $b$ | Accept state? |
| :- | :- | :- | :- |
| $\{0\}$ (start) | $\{1\}$ | $\emptyset$ | No |
| $\{1\}$ | $\{1\}$ | $\{0, 2\}$ | No |
| $\emptyset$ | $\emptyset$ | $\emptyset$ | No |
| $\{0, 2\}$ | $\{1\}$ | $\{0, 2\}$ | Yes: holds 2 |

It has 4 states. The other $2^3 - 4 = 8 - 4 = 4$ subsets, $\{2\}$, $\{0, 1\}$, $\{1, 2\}$ and $\{0, 1, 2\}$, are unreachable.

**(b) The language.** A string must start with $a$, because $\{0\}$ goes to $\emptyset$ on $b$. The DFA is in the accept state $\{0, 2\}$ exactly after a $b$ that follows the first $a$. An $a$ always leads to $\{1\}$, which is not accepting. So the DFA accepts the strings that **start with $a$ and end with $b$**.

**Check.** Two strings, each on the NFA path by path and then on the DFA.

1. $aabab$: the NFA path $0 \xrightarrow{a} 1 \xrightarrow{a} 1 \xrightarrow{b} 2 \xrightarrow{\varepsilon} 0 \xrightarrow{a} 1 \xrightarrow{b} 2$ ends in 2 and accepts. The DFA goes $\{0\} \to \{1\} \to \{1\} \to \{0, 2\} \to \{1\} \to \{0, 2\}$ and accepts.
2. $aba$: after $ab$ the NFA is in 2, or in 0 by the ε arrow. On the last $a$, state 2 has no $a$ arrow and 0 goes to 1, which is not accepting; 1 has no ε arrow. So no path accepts. The DFA goes $\{0\} \to \{1\} \to \{0, 2\} \to \{1\}$ and rejects.

**Answer.** (a) The DFA has **4 states**: $\{0\}$ (start), $\{1\}$, $\emptyset$ and $\{0, 2\}$. Only $\{0, 2\}$ is accepting. (b) It accepts exactly the strings over $\{a, b\}$ that start with $a$ and end with $b$.
:::

{{fig:l5-prac1-dfa}} draws the DFA of this solution.

:::diagram l5-prac1-dfa
The DFA for the left NFA of L5-6: start state $\{0\}$, accept state $\{0, 2\}$, and the empty set state reached by a first $b$.
:::

:::explain
The start arrow enters $\{0\}$. The double green oval $\{0, 2\}$ is the only accept state, and the grey oval $\emptyset$ is the empty set state. Find the loop on $\{0, 2\}$ and say which symbol keeps the DFA accepting.
:::

:::widget subset-step preset=l5-prac1
Replay the eight moves and compare each with your table; at move 4 watch the closure add state 0.
:::

:::question From Slide L5-6, right NFA: convert it to a DFA {#l5-q-prac-right}
From Slide L5-6, take the right NFA of {{fig:l5-prac-nfas}}: states 0 to 4 over $\{a, b\}$, start state 0, accept states 3 and 4. Its arrows are $0 \xrightarrow{a} 1$, $0 \xrightarrow{b} 2$, a loop on $a$ at 1, $1 \xrightarrow{\varepsilon} 3$, a loop on $b$ at 3, a loop on $b$ at 2, $2 \xrightarrow{\varepsilon} 4$ and a loop on $a$ at 4.

(a) Convert it to an equivalent DFA by the subset construction, showing every ε-closure, and give the transition table.

(b) How many of the subsets of its states are unreachable?

(c) Say in words which strings it accepts.
:::

:::solution
**Given.** The right NFA of L5-6: states $\{0, 1, 2, 3, 4\}$, alphabet $\{a, b\}$, start state 0, accept states $F = \{3, 4\}$.

| State | On $a$ | On $b$ | On $\varepsilon$ |
| :- | :- | :- | :- |
| 0 | $\{1\}$ | $\{2\}$ | $\emptyset$ |
| 1 | $\{1\}$ | $\emptyset$ | $\{3\}$ |
| 2 | $\emptyset$ | $\{2\}$ | $\{4\}$ |
| 3 | $\emptyset$ | $\{3\}$ | $\emptyset$ |
| 4 | $\{4\}$ | $\emptyset$ | $\emptyset$ |

**Find.** (a) The reachable DFA and its table. (b) The number of unreachable subsets. (c) The language in words.

**Method.** Start from $E(\{0\})$; each cell is $\delta'(A, x) = E\left(\bigcup_{r \in A} \delta(r, x)\right)$; a row is accepting when it contains 3 or 4.

**(a) The DFA.**

1. **Closures.** $E(\{1\}) = \{1, 3\}$ by the ε arrow $1 \to 3$, and $E(\{2\}) = \{2, 4\}$ by the ε arrow $2 \to 4$. States 3 and 4 have no ε arrows. So $E(\{0\}) = \{0\}$, $E(\{3\}) = \{3\}$ and $E(\{4\}) = \{4\}$.
2. **Start state.** $q_0' = E(\{0\}) = \{0\}$, row 1. It holds neither 3 nor 4, so the empty string is rejected.
3. **Fill the rows**, $a$ before $b$.

Step 1 fills the $a$ cell of row 1: state 0 goes to 1, and the closure adds 3, giving the new set $\{1, 3\}$, row 2. It is accepting, and only because of the closure: the input arrow reached 1, and the ε arrow brought in the accept state 3. Step 2 fills the $b$ cell in the same way: 0 goes to 2, the closure adds 4, and $\{2, 4\}$ is row 3.

| Step | Row and symbol | Moves of the row's states | Union | $E$ of the union | Why |
| :- | :- | :- | :- | :- | :- |
| 1 | $\{0\}$, $a$ | $0 \to \{1\}$ | $\{1\}$ | $E(\{1\}) = \{1, 3\}$ | Closure adds 3; new: row 2 |
| 2 | $\{0\}$, $b$ | $0 \to \{2\}$ | $\{2\}$ | $E(\{2\}) = \{2, 4\}$ | Closure adds 4; new: row 3 |
| 3 | $\{1, 3\}$, $a$ | $1 \to \{1\}$, $3 \to \emptyset$ | $\{1\} \cup \emptyset = \{1\}$ | $E(\{1\}) = \{1, 3\}$ | Row 2 |
| 4 | $\{1, 3\}$, $b$ | $1 \to \emptyset$, $3 \to \{3\}$ | $\emptyset \cup \{3\} = \{3\}$ | $E(\{3\}) = \{3\}$ | New: row 4 |
| 5 | $\{2, 4\}$, $a$ | $2 \to \emptyset$, $4 \to \{4\}$ | $\emptyset \cup \{4\} = \{4\}$ | $E(\{4\}) = \{4\}$ | New: row 5 |
| 6 | $\{2, 4\}$, $b$ | $2 \to \{2\}$, $4 \to \emptyset$ | $\{2\} \cup \emptyset = \{2\}$ | $E(\{2\}) = \{2, 4\}$ | Row 3 |
| 7 | $\{3\}$, $a$ | $3 \to \emptyset$ | $\emptyset$ | $E(\emptyset) = \emptyset$ | No $a$ arrow: new, row 6 |
| 8 | $\{3\}$, $b$ | $3 \to \{3\}$ | $\{3\}$ | $E(\{3\}) = \{3\}$ | Row 4 |
| 9 | $\{4\}$, $a$ | $4 \to \{4\}$ | $\{4\}$ | $E(\{4\}) = \{4\}$ | Row 5 |
| 10 | $\{4\}$, $b$ | $4 \to \emptyset$ | $\emptyset$ | $E(\emptyset) = \emptyset$ | Row 6 |
| 11 | $\emptyset$, $a$ | no state to move | $\emptyset$ | $E(\emptyset) = \emptyset$ | Row 6 |
| 12 | $\emptyset$, $b$ | no state to move | $\emptyset$ | $E(\emptyset) = \emptyset$ | Row 6; every row is full, so stop |

So the DFA is:

| DFA state | On $a$ | On $b$ | Accept state? |
| :- | :- | :- | :- |
| $\{0\}$ (start) | $\{1, 3\}$ | $\{2, 4\}$ | No |
| $\{1, 3\}$ | $\{1, 3\}$ | $\{3\}$ | Yes: holds 3 |
| $\{2, 4\}$ | $\{4\}$ | $\{2, 4\}$ | Yes: holds 4 |
| $\{3\}$ | $\emptyset$ | $\{3\}$ | Yes: holds 3 |
| $\{4\}$ | $\{4\}$ | $\emptyset$ | Yes: holds 4 |
| $\emptyset$ | $\emptyset$ | $\emptyset$ | No |

**(b) Unreachable subsets.** The NFA has 5 states, so it has $2^5 = 32$ subsets. The table has 6 rows, so $32 - 6 = 26$ subsets are unreachable.

**(c) The language.** After the first symbol the DFA is in an accept state, and it leaves the accept states only for $\emptyset$. From $\{1, 3\}$, more $a$s keep it there, a $b$ moves it to $\{3\}$, and $\{3\}$ allows only more $b$s. The bottom branch is the same with $a$ and $b$ swapped. So it accepts two kinds of string. The first kind is one or more $a$s followed by any number of $b$s. The second is one or more $b$s followed by any number of $a$s.

**Check.** Two strings, each on the NFA path by path and then on the DFA.

1. $aabb$: the NFA path $0 \xrightarrow{a} 1 \xrightarrow{a} 1 \xrightarrow{\varepsilon} 3 \xrightarrow{b} 3 \xrightarrow{b} 3$ ends in 3 and accepts. The DFA goes $\{0\} \to \{1, 3\} \to \{1, 3\} \to \{3\} \to \{3\}$ and accepts.
2. $aba$: after $a$ the NFA is in 1 or 3. On $b$, 1 has no $b$ arrow and 3 stays in 3. On the last $a$, 3 has no $a$ arrow, so every path dies. The DFA goes $\{0\} \to \{1, 3\} \to \{3\} \to \emptyset$ and rejects.

**Answer.** (a) The DFA has **6 states**. All but $\{0\}$ and $\emptyset$ are accept states.

(b) **26** of the 32 subsets are unreachable.

(c) It accepts a nonempty block of one letter followed by any block of the other letter.
:::

{{fig:l5-prac2-dfa}} draws the DFA of this solution.

:::diagram l5-prac2-dfa
The DFA for the right NFA of L5-6: from the start state $\{0\}$, an $a$ branch through $\{1, 3\}$ and $\{3\}$ and a $b$ branch through $\{2, 4\}$ and $\{4\}$, with the empty set state shared.
:::

:::explain
The four double green ovals are the accept states; only $\{0\}$ and the grey $\emptyset$ are not accepting. The top branch keeps accepting while the input is $a$s then $b$s, and the bottom branch while it is $b$s then $a$s. Find the arrow that leaves $\{4\}$ for $\emptyset$ and say which symbol it reads.
:::

:::widget subset-step preset=l5-prac2
Replay the twelve moves; at moves 1 and 2 watch an accept state enter the row only through the closure.
:::

## More Questions on the Subset Construction {slides:L5-4} {#l5-questions}

The worked examples left some paths of the construction untried. These questions take them: a chain of ε arrows, a run that dies, and a larger NFA from part 2. Two more ask for arguments about the accept states and the empty set state.

{{fig:l5-chain-nfa}} draws the NFA of the first question.

:::diagram l5-chain-nfa
A chain NFA over $\{a, b\}$: $p_1$ loops on $a$, $p_2$ loops on $b$, $p_3$ loops on $a$, with ε arrows $p_1 \to p_2$ and $p_2 \to p_3$; $p_1$ is the start state and $p_3$ the only accept state.
:::

:::explain
The two amber arrows are ε arrows, one after the other, so from $p_1$ two free moves reach $p_3$. The double green circle $p_3$ is the only accept state. Find every state you can reach from $p_2$ without reading anything.
:::

:::question A chain of ε arrows {#l5-q-chain}
Take the NFA of {{fig:l5-chain-nfa}}: states $p_1, p_2, p_3$ over $\{a, b\}$, start state $p_1$, accept state $p_3$. Its arrows are a loop on $a$ at $p_1$, $p_1 \xrightarrow{\varepsilon} p_2$, a loop on $b$ at $p_2$, $p_2 \xrightarrow{\varepsilon} p_3$, and a loop on $a$ at $p_3$.

(a) Compute the ε-closure of each single state, round by round.

(b) Convert the NFA to a DFA by the subset construction.

(c) Does the NFA accept the empty string? How many of the subsets of its states are unreachable?
:::

:::solution
**Given.** The chain NFA: states $\{p_1, p_2, p_3\}$, alphabet $\{a, b\}$, start state $p_1$, accept states $F = \{p_3\}$.

| State | On $a$ | On $b$ | On $\varepsilon$ |
| :- | :- | :- | :- |
| $p_1$ | $\{p_1\}$ | $\emptyset$ | $\{p_2\}$ |
| $p_2$ | $\emptyset$ | $\{p_2\}$ | $\{p_3\}$ |
| $p_3$ | $\{p_3\}$ | $\emptyset$ | $\emptyset$ |

**Find.** (a) $E(\{p_1\})$, $E(\{p_2\})$, $E(\{p_3\})$. (b) The reachable DFA. (c) Whether ε is accepted, and the number of unreachable subsets.

**Method.** The closure follows ε arrows until a round adds nothing; each DFA cell is $\delta'(A, x) = E\left(\bigcup_{r \in A} \delta(r, x)\right)$.

**(a) Closures.**

1. $E(\{p_1\})$, round 0: $\{p_1\}$, since zero ε moves reach $p_1$.
2. Round 1: the ε arrow of $p_1$ adds $p_2$, giving $\{p_1, p_2\}$.
3. Round 2: $p_2$ has not been followed yet, and its ε arrow adds $p_3$, giving $\{p_1, p_2, p_3\}$.
4. Round 3: $p_3$ has no ε arrow, so nothing is added and $E(\{p_1\}) = \{p_1, p_2, p_3\}$. Stopping after round 1 would miss $p_3$.
5. $E(\{p_2\})$: round 1 adds $p_3$, and round 2 adds nothing, so $E(\{p_2\}) = \{p_2, p_3\}$.
6. $E(\{p_3\}) = \{p_3\}$, because $p_3$ has no ε arrow.

**(b) The DFA.** The start state is $E(\{p_1\}) = \{p_1, p_2, p_3\}$, row 1.

Step 1 fills the $a$ cell of row 1: $p_1$ goes to $p_1$, $p_2$ has no $a$ arrow, and $p_3$ goes to $p_3$, so the union is $\{p_1, p_3\}$. Its closure brings back $p_2$ through the chain, giving row 1 again. Step 2 fills the $b$ cell: only $p_2$ moves, to $p_2$, and the closure adds $p_3$, giving the new row $\{p_2, p_3\}$.

| Step | Row and symbol | Moves of the row's states | Union | $E$ of the union | Why |
| :- | :- | :- | :- | :- | :- |
| 1 | $\{p_1, p_2, p_3\}$, $a$ | $p_1 \to \{p_1\}$, $p_2 \to \emptyset$, $p_3 \to \{p_3\}$ | $\{p_1\} \cup \emptyset \cup \{p_3\} = \{p_1, p_3\}$ | $E(\{p_1, p_3\}) = \{p_1, p_2, p_3\}$ | Closure adds $p_2$; row 1 |
| 2 | $\{p_1, p_2, p_3\}$, $b$ | $p_1 \to \emptyset$, $p_2 \to \{p_2\}$, $p_3 \to \emptyset$ | $\emptyset \cup \{p_2\} \cup \emptyset = \{p_2\}$ | $E(\{p_2\}) = \{p_2, p_3\}$ | Closure adds $p_3$; new: row 2 |
| 3 | $\{p_2, p_3\}$, $a$ | $p_2 \to \emptyset$, $p_3 \to \{p_3\}$ | $\emptyset \cup \{p_3\} = \{p_3\}$ | $E(\{p_3\}) = \{p_3\}$ | New: row 3 |
| 4 | $\{p_2, p_3\}$, $b$ | $p_2 \to \{p_2\}$, $p_3 \to \emptyset$ | $\{p_2\} \cup \emptyset = \{p_2\}$ | $E(\{p_2\}) = \{p_2, p_3\}$ | Row 2 |
| 5 | $\{p_3\}$, $a$ | $p_3 \to \{p_3\}$ | $\{p_3\}$ | $E(\{p_3\}) = \{p_3\}$ | Row 3 |
| 6 | $\{p_3\}$, $b$ | $p_3 \to \emptyset$ | $\emptyset$ | $E(\emptyset) = \emptyset$ | No $b$ arrow: new, row 4 |
| 7 | $\emptyset$, $a$ | no state to move | $\emptyset$ | $E(\emptyset) = \emptyset$ | Row 4 |
| 8 | $\emptyset$, $b$ | no state to move | $\emptyset$ | $E(\emptyset) = \emptyset$ | Row 4; every row is full, so stop |

| DFA state | On $a$ | On $b$ | Accept state? |
| :- | :- | :- | :- |
| $\{p_1, p_2, p_3\}$ (start) | $\{p_1, p_2, p_3\}$ | $\{p_2, p_3\}$ | Yes: holds $p_3$ |
| $\{p_2, p_3\}$ | $\{p_3\}$ | $\{p_2, p_3\}$ | Yes: holds $p_3$ |
| $\{p_3\}$ | $\{p_3\}$ | $\emptyset$ | Yes: holds $p_3$ |
| $\emptyset$ | $\emptyset$ | $\emptyset$ | No |

**(c) The empty string and the unreachable subsets.** The start state $\{p_1, p_2, p_3\}$ holds the accept state $p_3$, which only the two ε arrows reach. So the empty string is accepted. The NFA has $2^3 = 8$ subsets and the table has 4 rows, so $8 - 4 = 4$ subsets are unreachable: $\{p_1\}$, $\{p_2\}$, $\{p_1, p_2\}$ and $\{p_1, p_3\}$. Each of them misses a state that its own ε arrows reach, so it is not a closure and no move can produce it.

**Check.** Two strings on the NFA path by path and on the DFA.

1. $aba$: the path $p_1 \xrightarrow{a} p_1 \xrightarrow{\varepsilon} p_2 \xrightarrow{b} p_2 \xrightarrow{\varepsilon} p_3 \xrightarrow{a} p_3$ accepts. The DFA goes $\{p_1, p_2, p_3\} \to \{p_1, p_2, p_3\} \to \{p_2, p_3\} \to \{p_3\}$ and accepts.
2. $bab$: after $ba$ every live path is in $p_3$, since only $p_3$ reads that $a$. The last $b$ finds no $b$ arrow at $p_3$, so all paths die. The DFA goes $\{p_1, p_2, p_3\} \to \{p_2, p_3\} \to \{p_3\} \to \emptyset$ and rejects.

**Answer.** (a) $E(\{p_1\}) = \{p_1, p_2, p_3\}$ after two rounds. $E(\{p_2\}) = \{p_2, p_3\}$ and $E(\{p_3\}) = \{p_3\}$. 

(b) The DFA has **4 states**, all accepting except $\emptyset$.

(c) **Yes**, the empty string is accepted, and **4** of the 8 subsets are unreachable.
:::

:::question Two strings on the L5-4 machines {#l5-q-two-strings}
Take the NFA of L5-4 and the DFA built from it in the worked example. For each of the strings $abba$ and $babb$, decide whether the NFA accepts it by looking at its paths. Then run the DFA and show that it gives the same answer.
:::

:::solution
**Given.** The NFA of L5-4: start state 1, accept states $\{1\}$, and these moves.

| State | On $a$ | On $b$ | On $\varepsilon$ |
| :- | :- | :- | :- |
| 1 | $\emptyset$ | $\{2\}$ | $\{3\}$ |
| 2 | $\{2, 3\}$ | $\{3\}$ | $\emptyset$ |
| 3 | $\{1\}$ | $\emptyset$ | $\emptyset$ |

The DFA, start state $\{1, 3\}$, accept states $\{1, 3\}$ and $\{1, 2, 3\}$:

| DFA state | On $a$ | On $b$ |
| :- | :- | :- |
| $\{1, 3\}$ | $\{1, 3\}$ | $\{2\}$ |
| $\{2\}$ | $\{2, 3\}$ | $\{3\}$ |
| $\{2, 3\}$ | $\{1, 2, 3\}$ | $\{3\}$ |
| $\{3\}$ | $\{1, 3\}$ | $\emptyset$ |
| $\{1, 2, 3\}$ | $\{1, 2, 3\}$ | $\{2, 3\}$ |
| $\emptyset$ | $\emptyset$ | $\emptyset$ |

**Find.** The verdict of each machine on $abba$ and on $babb$.

**Method.** The NFA accepts when some path ends in 1; it rejects when every path dies or ends elsewhere. The DFA follows one arrow per symbol and accepts when it ends in an accept state.

1. **$abba$ on the NFA.** State 1 has no $a$ arrow, so the first $a$ needs the ε arrow first: $1 \xrightarrow{\varepsilon} 3 \xrightarrow{a} 1$. Then $1 \xrightarrow{b} 2 \xrightarrow{b} 3 \xrightarrow{a} 1$. This path ends in the accept state 1, so the NFA **accepts**.
2. **$babb$ on the NFA.** The first $b$: from 1 the only $b$ arrow goes to 2, and the path through the ε arrow dies, since 3 has no $b$ arrow. The $a$: 2 goes to 2 or to 3. The third symbol, $b$: from 2 the path goes to 3; from 3 it dies. The fourth symbol, $b$: the one remaining path is in 3, which has no $b$ arrow, so it dies. No path survives, so the NFA **rejects**.

The DFA runs, one row per symbol. Row 1 reads the first $a$ of $abba$: from $\{1, 3\}$ the table gives $\{1, 3\}$, the same state. Row 2 reads the $b$: from $\{1, 3\}$ the table gives $\{2\}$.

| Symbol read | $abba$: DFA state | $babb$: DFA state | Why |
| :- | :- | :- | :- |
| start | $\{1, 3\}$ | $\{1, 3\}$ | Start state |
| 1st | $\{1, 3\}$ | $\{2\}$ | Row $\{1, 3\}$: $a$ gives $\{1, 3\}$, $b$ gives $\{2\}$ |
| 2nd | $\{2\}$ | $\{2, 3\}$ | Row $\{1, 3\}$ on $b$; row $\{2\}$ on $a$ |
| 3rd | $\{3\}$ | $\{3\}$ | Row $\{2\}$ on $b$; row $\{2, 3\}$ on $b$ |
| 4th | $\{1, 3\}$ | $\emptyset$ | Row $\{3\}$: $a$ gives $\{1, 3\}$, $b$ gives $\emptyset$ |

3. **$abba$ on the DFA** ends in $\{1, 3\}$, an accept state: **accepts**, as the NFA does.
4. **$babb$ on the DFA** ends in $\emptyset$, which is not an accept state and loops on both symbols: **rejects**, as the NFA does.

**Check.** The live states of the NFA after each symbol, read off steps 1 and 2, must equal the DFA states. For $babb$ they are $\{2\}$, then $\{2, 3\}$, then $\{3\}$, then no state: the DFA column. For $abba$, after the last $a$ the NFA is in 1 and, by the ε arrow, in 3: the set $\{1, 3\}$, the last DFA state. A wrong cell in the DFA table would break one of these matches.

**Answer.** Both machines **accept $abba$** and both **reject $babb$**. The rejection of $babb$ ends in the empty set state, where no path of the NFA is left alive.
:::

:::question The NFA of part 2's computation tree {#l5-q-tree}
Part 2 traced an NFA over $\{0, 1\}$ with states $q_1, q_2, q_3, q_4$, start state $q_1$ and accept state $q_4$. Its moves are: $q_1$ loops on 0 and 1, $q_1 \xrightarrow{1} q_2$, $q_2 \xrightarrow{0} q_3$, $q_2 \xrightarrow{\varepsilon} q_3$, $q_3 \xrightarrow{1} q_4$, and $q_4$ loops on 0 and 1.

(a) Convert it to a DFA by the subset construction, showing every closure.

(b) Run your DFA on $010110$ and say whether it is accepted.
:::

:::solution
**Given.** The NFA: states $\{q_1, q_2, q_3, q_4\}$, alphabet $\{0, 1\}$, start state $q_1$, accept states $F = \{q_4\}$.

| State | On 0 | On 1 | On $\varepsilon$ |
| :- | :- | :- | :- |
| $q_1$ | $\{q_1\}$ | $\{q_1, q_2\}$ | $\emptyset$ |
| $q_2$ | $\{q_3\}$ | $\emptyset$ | $\{q_3\}$ |
| $q_3$ | $\emptyset$ | $\{q_4\}$ | $\emptyset$ |
| $q_4$ | $\{q_4\}$ | $\{q_4\}$ | $\emptyset$ |

**Find.** (a) The reachable DFA. (b) The DFA run on $010110$ and its verdict.

**Method.** Start from $E(\{q_1\})$; each cell is $\delta'(A, x) = E\left(\bigcup_{r \in A} \delta(r, x)\right)$; a row is accepting when it contains $q_4$.

**(a) The DFA.**

1. **Closures.** $E(\{q_2\}) = \{q_2, q_3\}$ by the ε arrow $q_2 \to q_3$, and $q_3$ has no ε arrow. The other states have no ε arrows, so $E(\{q_1\}) = \{q_1\}$, $E(\{q_3\}) = \{q_3\}$, $E(\{q_4\}) = \{q_4\}$.
2. **Start state.** $q_0' = E(\{q_1\}) = \{q_1\}$, row 1.
3. **Fill the rows**, 0 before 1.

Step 1 fills the 0 cell of row 1: $q_1$ goes to $q_1$, so the result is row 1 itself. Step 2 fills the 1 cell: $q_1$ goes to $q_1$ and $q_2$, and the closure adds $q_3$, giving the new row $\{q_1, q_2, q_3\}$.

| Step | Row and symbol | Union of the moves | $E$ of the union | Why |
| :- | :- | :- | :- | :- |
| 1 | $\{q_1\}$, 0 | $\{q_1\}$ | $E(\{q_1\}) = \{q_1\}$ | Row 1 |
| 2 | $\{q_1\}$, 1 | $\{q_1, q_2\}$ | $E(\{q_1, q_2\}) = \{q_1, q_2, q_3\}$ | Closure adds $q_3$; new: row 2 |
| 3 | $\{q_1, q_2, q_3\}$, 0 | $\{q_1\} \cup \{q_3\} \cup \emptyset = \{q_1, q_3\}$ | $E(\{q_1, q_3\}) = \{q_1, q_3\}$ | New: row 3 |
| 4 | $\{q_1, q_2, q_3\}$, 1 | $\{q_1, q_2\} \cup \emptyset \cup \{q_4\} = \{q_1, q_2, q_4\}$ | $E(\{q_1, q_2, q_4\}) = \{q_1, q_2, q_3, q_4\}$ | Closure adds $q_3$; new: row 4 |
| 5 | $\{q_1, q_3\}$, 0 | $\{q_1\} \cup \emptyset = \{q_1\}$ | $E(\{q_1\}) = \{q_1\}$ | Row 1 |
| 6 | $\{q_1, q_3\}$, 1 | $\{q_1, q_2\} \cup \{q_4\} = \{q_1, q_2, q_4\}$ | $E(\{q_1, q_2, q_4\}) = \{q_1, q_2, q_3, q_4\}$ | Row 4 |
| 7 | $\{q_1, q_2, q_3, q_4\}$, 0 | $\{q_1\} \cup \{q_3\} \cup \emptyset \cup \{q_4\} = \{q_1, q_3, q_4\}$ | $E(\{q_1, q_3, q_4\}) = \{q_1, q_3, q_4\}$ | New: row 5 |
| 8 | $\{q_1, q_2, q_3, q_4\}$, 1 | $\{q_1, q_2\} \cup \emptyset \cup \{q_4\} \cup \{q_4\} = \{q_1, q_2, q_4\}$ | $E(\{q_1, q_2, q_4\}) = \{q_1, q_2, q_3, q_4\}$ | Row 4 |
| 9 | $\{q_1, q_3, q_4\}$, 0 | $\{q_1\} \cup \emptyset \cup \{q_4\} = \{q_1, q_4\}$ | $E(\{q_1, q_4\}) = \{q_1, q_4\}$ | New: row 6 |
| 10 | $\{q_1, q_3, q_4\}$, 1 | $\{q_1, q_2\} \cup \{q_4\} \cup \{q_4\} = \{q_1, q_2, q_4\}$ | $E(\{q_1, q_2, q_4\}) = \{q_1, q_2, q_3, q_4\}$ | Row 4 |
| 11 | $\{q_1, q_4\}$, 0 | $\{q_1\} \cup \{q_4\} = \{q_1, q_4\}$ | $E(\{q_1, q_4\}) = \{q_1, q_4\}$ | Row 6 |
| 12 | $\{q_1, q_4\}$, 1 | $\{q_1, q_2\} \cup \{q_4\} = \{q_1, q_2, q_4\}$ | $E(\{q_1, q_2, q_4\}) = \{q_1, q_2, q_3, q_4\}$ | Row 4; every row is full, so stop |

| DFA state | On 0 | On 1 | Accept state? |
| :- | :- | :- | :- |
| $\{q_1\}$ (start) | $\{q_1\}$ | $\{q_1, q_2, q_3\}$ | No |
| $\{q_1, q_2, q_3\}$ | $\{q_1, q_3\}$ | $\{q_1, q_2, q_3, q_4\}$ | No |
| $\{q_1, q_3\}$ | $\{q_1\}$ | $\{q_1, q_2, q_3, q_4\}$ | No |
| $\{q_1, q_2, q_3, q_4\}$ | $\{q_1, q_3, q_4\}$ | $\{q_1, q_2, q_3, q_4\}$ | Yes: holds $q_4$ |
| $\{q_1, q_3, q_4\}$ | $\{q_1, q_4\}$ | $\{q_1, q_2, q_3, q_4\}$ | Yes: holds $q_4$ |
| $\{q_1, q_4\}$ | $\{q_1, q_4\}$ | $\{q_1, q_2, q_3, q_4\}$ | Yes: holds $q_4$ |

No row is $\emptyset$: every row contains $q_1$, which has a move on both symbols. So this DFA needs no empty set state, although the NFA has an ε move.

**(b) The run on $010110$.** One DFA state per symbol, from the table:

| Symbols read | DFA state | Why |
| :- | :- | :- |
| none | $\{q_1\}$ | Start state |
| $0$ | $\{q_1\}$ | Row $\{q_1\}$ on 0 |
| $01$ | $\{q_1, q_2, q_3\}$ | Row $\{q_1\}$ on 1 |
| $010$ | $\{q_1, q_3\}$ | Row $\{q_1, q_2, q_3\}$ on 0 |
| $0101$ | $\{q_1, q_2, q_3, q_4\}$ | Row $\{q_1, q_3\}$ on 1 |
| $01011$ | $\{q_1, q_2, q_3, q_4\}$ | Row $\{q_1, q_2, q_3, q_4\}$ on 1 |
| $010110$ | $\{q_1, q_3, q_4\}$ | Row $\{q_1, q_2, q_3, q_4\}$ on 0 |

The first row: before any symbol the DFA is in its start state $\{q_1\}$. The second: reading 0 from $\{q_1\}$, the table gives $\{q_1\}$ again. The run ends in $\{q_1, q_3, q_4\}$, which holds $q_4$, so $010110$ is accepted.

**Check.** Part 2's computation tree of $010110$ for this NFA ends with a branch in $q_4$, so the NFA accepts it. Its live states after each symbol, from the first to the sixth, are $\{q_1\}$, $\{q_1, q_2, q_3\}$, $\{q_1, q_3\}$, $\{q_1, q_2, q_3, q_4\}$, $\{q_1, q_2, q_3, q_4\}$ and $\{q_1, q_3, q_4\}$: the DFA column above, row for row.

**Answer.** (a) The DFA has **6 states** and no empty set state. Three are accepting: $\{q_1, q_2, q_3, q_4\}$, $\{q_1, q_3, q_4\}$ and $\{q_1, q_4\}$. (b) The run ends in $\{q_1, q_3, q_4\}$, so $010110$ is **accepted**.
:::

:::widget subset-step preset=l4-tree
Replay the twelve moves of this conversion; at moves 2 and 4 watch the closure add $q_3$.
:::

:::question Complementing a DFA without its empty set state {#l5-q-complement}
A classmate builds the DFA of L5-5 from the NFA of L5-4. They delete the empty set state $\emptyset$ and its arrows, saying "it can never accept, so it does nothing". Then they swap accept and non-accept states, as in part 1, to get a DFA for the complement of the language. Is their machine right?
:::

:::solution
**Answer.** No. After the deletion, the DFA has a missing move, from $\{3\}$ on $b$. The swap of part 1 is proved for a DFA with a move on every symbol from every state, and that condition now fails. Their machine rejects strings such as $bbb$ that belong to the complement.

**Why.**

1. In the DFA of L5-5, $\{3\}$ goes to $\emptyset$ on $b$. Deleting $\emptyset$ leaves $\{3\}$ with no move on $b$, so a run that reads $b$ in $\{3\}$ stops and rejects.
2. The original DFA rejects $bbb$: it goes $\{1, 3\} \to \{2\} \to \{3\} \to \emptyset$, and $\emptyset$ is not an accept state. So $bbb$ is in the complement.
3. The classmate's machine reads $b$, $b$ and reaches $\{3\}$. On the third $b$ it has no move, so it stops and rejects $bbb$.
4. So their machine rejects a string of the complement, and it is wrong. The swap of [part 1](#l1-complement-dfa) needs a complete DFA.
5. With $\emptyset$ kept, the swap makes $\emptyset$ an accept state, and the run of $bbb$ ends there and accepts, as it should.

**Common wrong answer.** "The empty set state is a dead state, and dead states never change the language." That is true for the DFA as built: no run that reaches $\emptyset$ ever accepts. After the swap, $\emptyset$ becomes an accept state that collects every string the original rejected by running out of paths. Deleting it loses exactly those strings.
:::

:::question The wrong accept test {#l5-q-wrong-accept}
A classmate writes the accept states of the subset DFA as $\{A \subseteq Q \mid A \subseteq F\}$: a subset accepts only when every state in it is accepting. They apply this to the DFA of L5-5, built from the NFA of L5-4 with $F = \{1\}$. Which of its six states become accept states, and what goes wrong with the strings $a$ and $bbb$?
:::

:::solution
**Answer.** Only $\emptyset$ becomes an accept state, because no other reachable row lies inside $\{1\}$. The classmate's DFA then rejects $a$, which the NFA accepts, and accepts $bbb$, which the NFA rejects. It accepts exactly the strings on which every path of the NFA has died, and none of the strings the NFA accepts.

**Why.**

1. Test each of the six rows against $A \subseteq \{1\}$. The rows $\{1, 3\}$ and $\{1, 2, 3\}$ contain 3, and $\{2\}$, $\{2, 3\}$ and $\{3\}$ contain 2 or 3, so none of these five lies inside $\{1\}$.
2. The empty set $\emptyset$ lies inside every set, because it has no element that could fail the test. So $\emptyset \subseteq \{1\}$, and $\emptyset$ is the classmate's only accept state.
3. On $a$, the DFA goes $\{1, 3\} \to \{1, 3\}$. That row holds the end of the accepting path $1 \xrightarrow{\varepsilon} 3 \xrightarrow{a} 1$, but it is not accepting under the classmate's rule. So $a$ is wrongly rejected.
4. On $bbb$, the DFA goes $\{1, 3\} \to \{2\} \to \{3\} \to \emptyset$. Every path of the NFA has died, yet the run ends in the classmate's accept state. So $bbb$ is wrongly accepted.
5. The NFA accepts when some path ends in an accept state. The row holds the ends of all paths, so one accept state in the row is enough: $A \cap F \ne \emptyset$.

**Common wrong answer.** "Under the classmate's rule the DFA accepts fewer strings, but the ones it accepts are right." The empty set passes the test $A \subseteq F$ with nothing in it, so the DFA accepts strings like $bbb$ that the NFA rejects.
:::

## Quick Revision: Equivalence of NFA and DFA {slides:none} {#l5-rev-equivalence}

:::recap The construction {#l5-rev-construction}
- Every DFA is also an ==NFA==; the subset construction gives the other direction, so $L(N) = L(M)$. [Exam words](#l5-formal)
- $Q'$ is ==$2^Q$==, all subsets of the NFA's states; an NFA with 3 states gives ==8== subsets. [Exam words](#l5-formal)
- Without ε moves: $q_0'$ is ==$\{q_0\}$== and $\delta'(A, x)$ is ==$\bigcup_{r \in A} \delta(r, x)$==. [Exam words](#l5-formal)
- $F'$ holds the subsets $A$ with ==$A \cap F \ne \emptyset$==: one accept state in the set is enough. [Exam words](#l5-formal)
- The table grows from the start row; a set that no move produces is ==unreachable== and is left out. [Building the DFA](#l5-building)
:::

:::recap ε moves {#l5-rev-epsilon}
- $E(R)$ holds every state reachable from $R$ by ==zero or more== ε moves, so $R \subseteq E(R)$. [ε-closure](#l5-closure-def)
- With ε moves, $\delta'(A, x)$ is ==$E\left(\bigcup_{r \in A} \delta(r, x)\right)$== and $q_0'$ is ==$E(\{q_0\})$==. [New rule](#l5-new-rule)
- In the slides' notation the glyph ∈ stands for ==ε==. [ε-closure](#l5-closure-def)
:::

:::recap The examples {#l5-rev-examples}
| NFA | Start state | Reachable DFA states | Accept states | Where |
| :- | :- | :- | :- | :- |
| L5-4 | ==$\{1, 3\}$== | ==6==; $\{1\}$ and $\{1, 2\}$ unreachable | $\{1, 3\}$, ==$\{1, 2, 3\}$== | [Worked example](#l5-sipser-example) |
| L5-6, left | $\{0\}$ | ==4== | ==$\{0, 2\}$== | [Practice](#l5-practice) |
| L5-6, right | $\{0\}$ | 6 | all but $\{0\}$ and ==$\emptyset$== | [Practice](#l5-practice) |
| ends in $ab$ | $\{q_0\}$ | ==3==, no $\emptyset$ | $\{q_0, q_2\}$ | [Building the DFA](#l5-building) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| subset construction | subset-construction procedure | #l5-equivalence-of-nfa-and-dfa | The method that turns an NFA into an equivalent DFA whose states are sets of the NFA's states. |
| live states | live state | #l5-set-of-states | The set of NFA states that some path can be in after the symbols read so far. |
| subset state | subset states | #l5-set-of-states | A state of the DFA built by the subset construction; it is a set of NFA states, written like $\{1, 3\}$. |
| subset table | | #l5-building | The table the subset construction fills: one row per subset state found, one column per symbol. |
| row | rows | #l5-building | One subset state of the subset table, with its move on each symbol. |
| reachable subsets | reachable subset | #l5-building | The subset states that some string leads to from the start state; the table holds only these. |
| empty set state | $\emptyset$ | #l5-building | The subset state $\emptyset$: no path of the NFA is alive, and every move from it returns to it. |
| equivalent | equivalent automata | #l5-formal | Two automata are equivalent when they recognize the same language. |
| subset move | $\delta'$ | #l5-formal | The DFA move of the subset construction: $\delta'(A, x)$ unites the $x$ moves of the states of $A$, and with ε moves takes the closure. |
| start subset | $q_0'$ | #l5-formal | The start state of the subset DFA: $\{q_0\}$ without ε moves, $E(\{q_0\})$ with them. |
| accepting subsets | $F'$ | #l5-formal | The subsets that contain at least one accept state of the NFA. |
| ε-closure | $E(R)$; ∈-closure | #l5-closure-def | The set of states reachable from a state of $R$ by zero or more ε moves; it always contains $R$. |
| fingers | finger | #l5-new-rule | A picture of an NFA run: one finger on each live state, moved along the arrows of each symbol. |
| unreachable subsets | unreachable subset | #l5-sipser-example | Subsets of the NFA's states that no string leads to from the start state; the drawn DFA leaves them out. |
| ends-in-ab NFA | | #l5-set-of-states | The three state NFA of these notes that accepts the strings over $\{a, b\}$ ending in $ab$. |
| Collect. | | | hide |
| Few Entries of transition function | | | hide |
:::
