# Closure under Regular Operations {slides:L9-1} {#l9-closure-under-regular-operations}

You can now build a finite automaton for a language. You also know that deterministic finite automata (DFAs) and nondeterministic finite automata (NFAs) recognize the same languages, by [the subset construction](#l5-subset-construction). This chapter asks what happens when you combine regular languages. If two languages are regular, is their union regular? Their intersection? The reverse of every string? For each operation the answer comes with a construction: a recipe that takes automata for the parts and builds an automaton for the result.

## What Closure Means {slides:L9-2} {#l9-closure-meaning}

Add two whole numbers and you always get a whole number. Divide them and you may not: $1 / 2$ is not whole. Mathematicians say the whole numbers are closed under addition but not under division. [Slide L9-2](#slide:L9-2) uses the same word for languages.

:::keyidea Closed under an operation
The regular languages are closed under an operation when that operation, applied to regular languages, always gives a regular language. To prove it, you build an automaton for the result out of automata for the inputs.
:::

The slide gives two wordings. Here is the first:

**Closure properties on regular languages are defined as certain operations on regular language which are guaranteed to produce regular language.**

And the second:

**Closure refers to some operation on a language, resulting in a new language that is of same "type" as originally operated on i.e., regular.**

 "Guaranteed" is the important word. One lucky example is not enough; the result must be regular for every choice of regular inputs. Part 1 used the same word for [a set closed under a relation](#l1-infinite-sets-proofs-closures): applying the operation never takes you out of the set.

This chapter shows closure under eight operations: union, concatenation, star, complement, intersection, difference, reversal and homomorphism. It also shows one operation under which the regular languages are not closed: taking a subset.

## Union, Concatenation and Star {slides:L9-3} {#l9-closure-regular-operations}

[Part 4](#l6-regular-operations) defined the three regular operations on languages: union, concatenation and star. A string of $L_1 \cdot L_2$ is a string of $L_1$ followed by a string of $L_2$. A string of $L_1^*$ is zero or more strings of $L_1$ joined together. Suppose you have an NFA for $L_1$ and an NFA for $L_2$. Can you always build an NFA for each of these three languages?

[Slide L9-3](#slide:L9-3) states the answer. **Theorem: If L1 and L2 are regular language, then L1 ∪ L2, L1 . L2 and L1\* are also regular.** The slide writes concatenation with a dot, $L_1 . L_2$, and the picture on L9-5 labels the union $L_1 + L_2$; these notes write $L_1 \cdot L_2$ and $L_1 \cup L_2$.

:::keyidea Glue the machines with ε moves
Keep the NFAs for $L_1$ and $L_2$ unchanged, add a new start state and a new accept state, and join everything with ε moves. The ε moves let the new machine choose, for free, which old machine to run and when to move from one to the next.
:::

### One Start State and One Accept State {slides:L9-4} {#l9-setup}

The constructions are easiest to draw when each NFA has exactly one start state and exactly one accept state. The slide says: **For a regular language, we can assume that there is a NFA accepting it with a unique start and accept state.**

Every NFA has one start state by definition. One accept state costs one new state. Add a new state $f$, draw an ε move from every old accept state to $f$, and make $f$ the only accept state. A path that used to end in an old accept state can now take one free ε move to $f$. No other path reaches $f$, so the language does not change. This short argument is an addition; the slide only states the assumption.

[Slide L9-4](#slide:L9-4) then fixes the names. $N_1$ and $N_2$ are NFAs with $L_1 = L(N_1)$ and $L_2 = L(N_2)$. $N_1$ has start state $q_1$ and accept state $f_1$; $N_2$ has start state $q_2$ and accept state $f_2$. The slide calls this a **Constructive Proof**: it proves that a regular result exists by actually building its automaton.

All three constructions below are run on the same two small NFAs. $N_1$ has the arrow $q_1 \xrightarrow{a} f_1$ and a loop on $b$ at $f_1$, so $L_1$ is "one $a$, then any number of $b$s". $N_2$ has the arrow $q_2 \xrightarrow{b} f_2$ and a loop on $a$ at $f_2$, so $L_2$ is "one $b$, then any number of $a$s". {{fig:l9-base-nfas}} draws them.

:::diagram l9-base-nfas
The two example NFAs: $N_1$ accepts one $a$ followed by any number of $b$s, and $N_2$ accepts one $b$ followed by any number of $a$s. Each has one start state and one accept state.
:::

:::explain
Each NFA sits in its own box, as on the slides. The start arrow enters $q_1$ and $q_2$, and the double green circles $f_1$ and $f_2$ are the accept states. Find the loop that lets $N_1$ accept $abbb$.
:::

### Union {slides:L9-5} {#l9-union}

A string is in $L_1 \cup L_2$ when it is in $L_1$ or in $L_2$. Run on a string, the new machine does not know in advance which of the two it is. So it guesses: at the start it jumps, without reading anything, into $N_1$ or into $N_2$. If either guess leads to acceptance, the string is accepted.

[Slide L9-5](#slide:L9-5) draws the construction:

:::steps Building an NFA for $L_1 \cup L_2$
1. **New start state.** Add a state $q$ and make it the start state.
2. **Two guesses.** Draw ε moves $q \to q_1$ and $q \to q_2$.
3. **New accept state.** Add a state $r$; draw ε moves $f_1 \to r$ and $f_2 \to r$. Make $r$ the only accept state, so $f_1$ and $f_2$ stop being accept states.
:::

The result again has one start state and one accept state, so it can be fed into another construction. {{fig:l9-union-nfa}} shows it for the example NFAs.

:::diagram l9-union-nfa
The union NFA for the example: a new start state $q$ with $\varepsilon$ moves into $N_1$ and $N_2$, and $\varepsilon$ moves from $f_1$ and $f_2$ to the new accept state $r$.
:::

:::explain
The amber arrows are the four new ε moves; everything inside the dashed boxes is copied from $N_1$ and $N_2$ unchanged. The slides print each ε with the glyph ∈. Find the two ε moves that make the guess at the start.
:::

**Given.** The union NFA of {{fig:l9-union-nfa}} and the string $baa$.

**Find.** Whether the union NFA accepts $baa$.

**Method.** Track the live states after each symbol. Follow the arrows for the symbol, then every ε move from where they land, as in [the ε-closure of part 3](#l5-epsilon-closure).

Before any symbol, the live states are $q$ and, by the two ε moves, $q_1$ and $q_2$: the set $\{q, q_1, q_2\}$. Reading $b$: $q_1$ has no $b$ arrow, so the path into $N_1$ dies; $q_2$ moves to $f_2$, and the ε move adds $r$, giving $\{f_2, r\}$.

| Symbols read | Live states | Why |
| :- | :- | :- |
| none | $\{q, q_1, q_2\}$ | Start $q$, plus its two ε moves |
| $b$ | $\{f_2, r\}$ | $q_1$ has no $b$ arrow; $q_2 \xrightarrow{b} f_2$; $f_2 \xrightarrow{\varepsilon} r$ |
| $ba$ | $\{f_2, r\}$ | $f_2$ loops on $a$; $f_2 \xrightarrow{\varepsilon} r$; $r$ has no arrows |
| $baa$ | $\{f_2, r\}$ | The same loop and ε move again |

**Check.** Read $baa$ directly against $L_2$: one $b$, then two $a$s. So $baa \in L_2$, and hence $baa \in L_1 \cup L_2$.

**Answer.** The live states end with $r$, so the union NFA **accepts** $baa$, through the copy of $N_2$.

### Concatenation {slides:L9-6} {#l9-concatenation}

A string is in $L_1 \cdot L_2$ when it splits into two pieces, the first in $L_1$ and the second in $L_2$. The new machine has to find the split point. It runs $N_1$ on the start of the string. Whenever $N_1$ is in its accept state, it may jump for free to the start of $N_2$ and run $N_2$ on the rest.

[Slide L9-6](#slide:L9-6) draws the construction:

:::steps Building an NFA for $L_1 \cdot L_2$
1. **New start state.** Add a state $q$ with an ε move $q \to q_1$.
2. **The jump.** Draw an ε move $f_1 \to q_2$, and let $f_1$ stop being an accept state.
3. **New accept state.** Add a state $r$ with an ε move $f_2 \to r$. Make $r$ the only accept state.
:::

{{fig:l9-concat-nfa}} shows it for the example NFAs.

:::diagram l9-concat-nfa
The concatenation NFA for the example: $q \to q_1$, then $N_1$, then the $\varepsilon$ move $f_1 \to q_2$ into $N_2$, then $f_2 \to r$.
:::

:::explain
Read it left to right. The first box must accept the first piece, the ε move between the boxes is the split, and the second box must accept the rest. Find the state where the machine is when it may choose between reading another $b$ in $N_1$ and jumping to $N_2$.
:::

**Given.** The concatenation NFA of {{fig:l9-concat-nfa}} and the string $abba$.

**Find.** Whether it accepts $abba$, and at which split.

**Method.** Track the live states; a jump to $N_2$ is possible each time $f_1$ is live.

Before any symbol, the live states are $q$ and, by its ε move, $q_1$. Reading $a$: $q_1$ moves to $f_1$, and the ε move $f_1 \to q_2$ adds $q_2$, so the live states are $\{f_1, q_2\}$. This is the choice point: the split could come after $a$.

| Symbols read | Live states | Why |
| :- | :- | :- |
| none | $\{q, q_1\}$ | Start $q$, plus $q \xrightarrow{\varepsilon} q_1$ |
| $a$ | $\{f_1, q_2\}$ | $q_1 \xrightarrow{a} f_1$; $f_1 \xrightarrow{\varepsilon} q_2$ |
| $ab$ | $\{f_1, q_2, f_2, r\}$ | $f_1$ loops on $b$ and jumps again to $q_2$; $q_2 \xrightarrow{b} f_2$; $f_2 \xrightarrow{\varepsilon} r$ |
| $abb$ | $\{f_1, q_2, f_2, r\}$ | $f_1$ loops on $b$ and jumps to $q_2$; $q_2 \xrightarrow{b} f_2$; $f_2$ has no $b$ arrow; $f_2 \xrightarrow{\varepsilon} r$ |
| $abba$ | $\{f_2, r\}$ | $f_1$ and $q_2$ have no $a$ arrow; $f_2$ loops on $a$; $f_2 \xrightarrow{\varepsilon} r$ |

**Check.** Find the split by hand. The accepting path stays in $N_1$ for $ab$, jumps, and lets $N_2$ read $ba$. Indeed $ab \in L_1$, with one $a$ and one $b$, and $ba \in L_2$, with one $b$ and one $a$. The other splits fail: after $a$, the rest $bba$ starts with two $b$s, which $L_2$ forbids; after $abb$, the rest $a$ does not start with $b$.

**Answer.** The concatenation NFA **accepts** $abba$, split as $ab$ followed by $ba$.

### Star {slides:L9-7} {#l9-star}

A string is in $L_1^*$ when it is made of zero or more pieces, each in $L_1$. Zero pieces gives the empty string ε, so ε is always in $L_1^*$. The new machine runs $N_1$ on the first piece; each time $N_1$ accepts, it may jump back to $q_1$ and start the next piece, or stop.

[Slide L9-7](#slide:L9-7) draws the construction for a one-arrow case, $N_1$ with the single arrow $q_1 \xrightarrow{a} f_1$, so $L_1 = \{a\}$. The slide's captions read **NFA for L1 = a** and **NFA for L1 = a\***; the second means the NFA for $L_1^* = a^*$. The same four ε moves work for any $N_1$:

:::steps Building an NFA for $L_1^*$
1. **New start state.** Add a state $q$ with an ε move $q \to q_1$.
2. **Loop back.** Draw an ε move $f_1 \to q_1$, so that after one piece another can start.
3. **New accept state.** Add a state $r$ with an ε move $f_1 \to r$. Make $r$ the only accept state.
4. **Zero pieces.** Draw an ε move $q \to r$, so that the empty string is accepted.
:::

On the slide's example, $q \to q_1 \xrightarrow{a} f_1 \to r$ accepts $a$, the loop back gives $aa$, $aaa$ and so on, and $q \to r$ accepts ε. So the NFA accepts exactly $a^*$. {{fig:l9-star-nfa}} shows the construction for the example $N_1$ instead.

:::diagram l9-star-nfa
The star NFA for the example $N_1$: a new start state $q$, $\varepsilon$ moves $q \to q_1$, $f_1 \to q_1$ (back), $f_1 \to r$ and $q \to r$, with $r$ the only accept state.
:::

:::explain
The ε move above the box goes back from $f_1$ to $q_1$ to start another piece. The long ε move along the bottom, from $q$ to $r$, is the path for zero pieces. Find the path that accepts the empty string.
:::

**Given.** The star NFA of {{fig:l9-star-nfa}}, built from $N_1$ (one $a$, then any number of $b$s), and the strings $aba$ and $ba$.

**Find.** Whether it accepts each of them.

**Method.** Track the live states; each time $f_1$ is live, a new piece may start or the run may stop.

Before any symbol, $q$ is live, and its ε moves add $q_1$ and $r$: the set $\{q, q_1, r\}$. It contains $r$, so the empty string is accepted. Reading $a$: $q_1$ moves to $f_1$, and the ε moves from $f_1$ add $q_1$ and $r$, giving $\{f_1, q_1, r\}$.

| Symbols read | Live states | Why |
| :- | :- | :- |
| none | $\{q, q_1, r\}$ | Start $q$; $q \xrightarrow{\varepsilon} q_1$; $q \xrightarrow{\varepsilon} r$ |
| $a$ | $\{f_1, q_1, r\}$ | $q_1 \xrightarrow{a} f_1$; $f_1 \xrightarrow{\varepsilon} q_1$; $f_1 \xrightarrow{\varepsilon} r$ |
| $ab$ | $\{f_1, q_1, r\}$ | $f_1$ loops on $b$; $q_1$ has no $b$ arrow; the two ε moves from $f_1$ |
| $aba$ | $\{f_1, q_1, r\}$ | $q_1 \xrightarrow{a} f_1$ starts a second piece; $f_1$ has no $a$ arrow; the two ε moves from $f_1$ |

So $aba$ is accepted. For $ba$, the first symbol $b$ finds no $b$ arrow at $q$, $q_1$ or $r$, so every path dies, and $ba$ is rejected.

**Check.** Split by hand: $aba$ is $ab$ followed by $a$, two pieces of $L_1$. Every piece of $L_1$ starts with $a$, so a nonempty string of $L_1^*$ starts with $a$, and $ba$ cannot be in $L_1^*$.

**Answer.** The star NFA **accepts $aba$** (two pieces, $ab$ and $a$) and **rejects $ba$**.

:::pitfall Shortcuts that break the constructions
- **Star without a new start state.** It is tempting to skip $q$: make $q_1$ an accept state for the empty string and add $f_1 \to q_1$. When some arrow leads back into $q_1$, a path can now stop in $q_1$ in the middle of a piece. A question below shows a string that this shortcut wrongly accepts.
- **Concatenation that keeps $f_1$ accepting.** Then the machine accepts every string of $L_1$ alone, with no second piece. In the example, $a$ would be accepted although $a \notin L_1 \cdot L_2$: every string of $L_2$ starts with $b$.
- **Union by merging $q_1$ and $q_2$ into one state.** If an arrow returns to $q_1$ inside $N_1$, the merged state lets a path continue with the arrows of $N_2$, which mixes the two machines.
:::

## Complement, Intersection and Difference {slides:L9-8} {#l9-complement-intersection}

Union, concatenation and star were built with NFAs. The next three operations, complement, intersection and difference, are about strings that are *not* accepted, and an NFA is awkward there. An NFA rejects a string only when every path fails, so "swap accept and reject" is not a local change. These constructions start from a DFA.

### Complement {#l9-complement}

The complement of $L$ holds every string over the alphabet that is not in $L$. [Slide L9-8](#slide:L9-8) writes it as **L\` = Σ\* − L**, with a backtick; these notes write $\overline{L}$, as [part 1](#l1-complement-dfa) does. The slide states: **If L is regular then L\` is also regular.**

{slides:L9-9}

[Slide L9-9](#slide:L9-9) gives the construction. **Let D = (Q, Σ, δ, q0, F) be some DFA for L.** Then **D\` = (Q, Σ, δ, q0, Q − F)** is a DFA for $\overline{L}$. Everything is kept except the accept states, which become all the other states, $Q - F$.

Why it works: a DFA has exactly one run on each string. That run ends in a state of $F$ when the string is in $L$, and in a state of $Q - F$ when it is not. Swapping the two sets swaps the verdict on every string. This needs a move for every state and symbol, as part 1 showed. A missing move would make the run stop, and the string would be rejected by both machines.

Here is a DFA to complement: it accepts the strings over $\{a, b\}$ that end in $ab$. It is the DFA that [the subset construction](#l5-subset-construction) built in part 3, with its states renamed $s_0$, $s_1$, $s_2$. State $s_0$ means "no progress towards $ab$", $s_1$ means "the last symbol was $a$", and $s_2$ means "the last two symbols were $ab$".

| State | On $a$ | On $b$ | In $F$? | In $Q - F$? |
| :- | :- | :- | :- | :- |
| $s_0$ (start) | $s_1$ | $s_0$ | No | Yes |
| $s_1$ | $s_1$ | $s_2$ | No | Yes |
| $s_2$ | $s_1$ | $s_0$ | Yes | No |

So $D$ accepts in $s_2$, and $\overline{D}$ accepts in $s_0$ and $s_1$. Take the string $aba$: the run is $s_0 \xrightarrow{a} s_1 \xrightarrow{b} s_2 \xrightarrow{a} s_1$. It ends in $s_1$, so $D$ rejects $aba$ and $\overline{D}$ accepts it. That is right, because $aba$ does not end in $ab$. {{fig:l9-complement-dfa}} draws both machines.

:::diagram l9-complement-dfa
The ends-in-ab DFA $D$ (left) and its complement $\overline{D}$ (right): the same states and moves, with the accept states swapped.
:::

:::explain
The two drawings have identical arrows. Only the double green circles move: $s_2$ on the left, $s_0$ and $s_1$ on the right. Find the state where both machines end on the string $ab$, and say which machine accepts.
:::

### Intersection {slides:L9-10} {#l9-intersection}

The intersection of two languages holds the strings that are in both. [Slide L9-10](#slide:L9-10) writes **A ∩ B = { x | x ∈ A and x ∈ B}**, where ∈ means "is an element of". It then states:

**If L1 and L2 are regular, then L1 ∩ L2 is also regular.**

{slides:L9-11}

[Slide L9-11](#slide:L9-11) proves it without building anything new, using **De Morgan's law**: the intersection is the complement of the union of the complements,

$$L_1 \cap L_2 = \overline{\overline{L_1} \cup \overline{L_2}}$$

A small case shows why. Take the universe $\{1, 2, 3, 4\}$ with $A = \{1, 2\}$ and $B = \{2, 3\}$. Then $\overline{A} = \{3, 4\}$ and $\overline{B} = \{1, 4\}$. Their union is $\{3, 4\} \cup \{1, 4\} = \{1, 3, 4\}$, the elements missing from at least one set. Its complement is $\{2\}$, the elements missing from neither, which is $A \cap B$.

The slide's chain of reasons:

1. $\overline{L_1}$ and $\overline{L_2}$ are regular, by closure under complement.
2. $\overline{L_1} \cup \overline{L_2}$ is regular, by closure under union.
3. Its complement, $L_1 \cap L_2$, is regular, by closure under complement again.

So **regular languages are closed under intersection operation**.

The proof is short, but the automaton it describes is long to build. A union NFA must become a DFA through the subset construction before it can be complemented. A direct construction, the **product construction**, is quicker. It is an addition; the slides prove intersection only by De Morgan's law.

:::keyidea Run both DFAs at once
A DFA can keep two states in its memory: one of $D_1$ and one of $D_2$. Each symbol moves both. At the end, the string is in both languages exactly when both parts are accepting.
:::

:::steps The product construction for $L_1 \cap L_2$
1. **States.** Pairs $(p, s)$, with $p$ a state of $D_1$ and $s$ a state of $D_2$.
2. **Start state.** The pair of the two start states.
3. **Moves.** On symbol $x$, move each part by its own DFA: $(p, s) \xrightarrow{x} (\delta_1(p, x), \delta_2(s, x))$.
4. **Accept states.** The pairs whose two parts are both accept states.
:::

**Given.** Two DFAs over $\{a, b\}$.

- $D_1$ accepts the strings with an even number of $a$s. State $E$ (start, accepting) means "even so far" and $O$ means "odd so far"; $a$ swaps them and $b$ keeps them.
- $D_2$ accepts the strings that end in $b$. Its start state $X$ means "the last symbol was not $b$". Its accept state $Y$ means "the last symbol was $b$". Every $a$ leads to $X$ and every $b$ to $Y$.

**Find.** The product DFA for $L(D_1) \cap L(D_2)$, and its verdict on $abab$ and $ab$.

**Method.** Move both parts of the pair on each symbol; accept the pairs that are accepting in both.

Row 1 of the product is the start pair $(E, X)$. On $a$, $E$ goes to $O$ and $X$ stays $X$, giving $(O, X)$. On $b$, $E$ stays $E$ and $X$ goes to $Y$, giving $(E, Y)$.

| Pair | On $a$ | On $b$ | Accepting? | Why |
| :- | :- | :- | :- | :- |
| $(E, X)$ (start) | $(O, X)$ | $(E, Y)$ | No | $X$ is not accepting in $D_2$ |
| $(E, Y)$ | $(O, X)$ | $(E, Y)$ | Yes | $E$ and $Y$ both accept |
| $(O, X)$ | $(E, X)$ | $(O, Y)$ | No | $O$ and $X$ both reject |
| $(O, Y)$ | $(E, X)$ | $(O, Y)$ | No | $O$ is not accepting in $D_1$ |

{{fig:l9-product-dfa}} draws this product DFA.

:::diagram l9-product-dfa
The product DFA for the strings with an even number of $a$s that end in $b$: four pair states, start $(E, X)$, and $(E, Y)$ the only accept state.
:::

:::explain
The left part of each pair counts the $a$s and the right part remembers the last symbol. Every $a$ arrow changes the left part, and the right part follows the symbol just read. Find the arrows that enter the accept state $(E, Y)$ and say which symbol they all read.
:::

The runs:

1. $abab$: $(E, X) \xrightarrow{a} (O, X) \xrightarrow{b} (O, Y) \xrightarrow{a} (E, X) \xrightarrow{b} (E, Y)$. It ends in the accept state, so $abab$ is **accepted**.
2. $ab$: $(E, X) \xrightarrow{a} (O, X) \xrightarrow{b} (O, Y)$. It ends in a non-accepting pair, so $ab$ is **rejected**.

**Check.** Read the strings against the two conditions directly. $abab$ has two $a$s, an even number, and ends in $b$: in both languages. $ab$ has one $a$, an odd number, so it is not in $L(D_1)$, although it ends in $b$.

**Answer.** The product DFA has **4 states** with $(E, Y)$ the only accept state. It accepts $abab$ and rejects $ab$.

### Difference {slides:L9-12} {#l9-difference}

The difference $A - B$ holds the strings of $A$ that are not in $B$. [Slide L9-12](#slide:L9-12) writes **A − B = { x | x ∈ A and x ∉ B}**. Being "not in $B$" means being in $\overline{B}$, so the slide rewrites it as an intersection: $A - B = A \cap \overline{B}$. **If L1 and L2 are regular, then L1 − L2 is also regular**, because $L_1 - L_2 = L_1 \cap \overline{L_2}$, and both complement and intersection keep a language regular.

With the product construction, only the accept states change. For $L(D_1) - L(D_2)$ a pair must accept in $D_1$ and reject in $D_2$. In the product table that is only $(E, X)$: "an even number of $a$s, and not ending in $b$". For example, $aa$ runs $(E, X) \xrightarrow{a} (O, X) \xrightarrow{a} (E, X)$ and is accepted. It has two $a$s and ends in $a$, so it is in $L(D_1)$ and not in $L(D_2)$.

:::pitfall Complementing the wrong machine
- **Swapping the accept states of an NFA.** An NFA accepts when some path accepts. After the swap, a string with one accepting and one rejecting path is still accepted, so the swap does not give the complement. Convert to a DFA first.
- **Swapping in a DFA with a missing move.** A run that gets stuck rejects in both machines, so that string is in neither language. Add a dead state first, as [part 1](#l1-complement-dfa) shows.
- **Reading $L_1 - L_2$ as $L_2 - L_1$.** The order matters: $aa$ is in $L(D_1) - L(D_2)$, but not in $L(D_2) - L(D_1)$, because $aa$ does not end in $b$.
:::

## Reversal, Subsets and Homomorphism {slides:L9-13} {#l9-reversal-homomorphism}

The last operations change the strings themselves. Reversal reads every string backwards. A homomorphism replaces each symbol by a string. Between them, the slides look at one operation that does not keep a language regular.

### Reversing a String and a Language {#l9-reversal-def}

[Slide L9-13](#slide:L9-13) defines the reverse of a string. If $w = a_1 a_2 \dots a_n$, then $\text{rev}(w) = a_n a_{n-1} \dots a_1$: the same symbols in the opposite order. For example, $\text{rev}(aab) = baa$, and $\text{rev}(\varepsilon) = \varepsilon$. The slide writes the dots of these strings as dashes.

For a language $L \subseteq \Sigma^*$, the slide defines **rev(L) = {w ∈ Σ\* | rev(w) ∈ L}**: the strings whose reverse is in $L$. Reversing a string twice gives it back, so this is the same as reversing every string of $L$. For example, if $L$ is "ends in $ab$", then $\text{rev}(L)$ is "starts with $ba$".

### The Reversal NFA {slides:L9-14} {#l9-reversal-nfa}

[Slide L9-14](#slide:L9-14) states: **If L is regular then, rev(L) is also regular.** It starts from a DFA $D = (Q, \Sigma, \delta, q_0, F)$ for $L$. The idea: an accepting run of $D$ goes from $q_0$ to a state of $F$. Run it backwards, from the accept state to $q_0$, and the symbols come in reverse order. So turn every arrow round, start at the old accept states, and accept at the old start state.

:::keyidea Turn every arrow round
Reverse every arrow of the DFA, start where it used to accept, and accept where it used to start. An accepting path of the new machine is an accepting run of the old one read backwards.
:::

{slides:L9-15}

[Slide L9-15](#slide:L9-15) draws a part of a DFA $N$ and its reversal $N'$, and gives the formal definition. **N\` = (Q\`, Σ, δ\`, q0\`, F\`)** where:

- **Q\` = Q ∪ {q1}**: one new state. The slide calls it $q_1$, but it is not a state of $D$, and a DFA may well have its own $q_1$. These notes call the new state $s$.
- $\delta'(q, a) = \{r \mid \delta(r, a) = q\}$: from $q$ on symbol $a$, go to every state $r$ that $D$ moves from to $q$ on $a$. Several states may move into $q$ on the same symbol, so $N'$ can have several choices. It is an NFA even though $D$ is a DFA.
- **δ\`(q1, ∈) = {A | A ∈ F}**: ε moves from the new state to every old accept state. In the picture these are the two ε arrows from $q_1$ to $A_1$ and $A_2$.
- **F\` = {q0}**: the old start state is the only accept state.
- **Then L(N\`) = rev(L).**

The slide's tuple names the start state $q_0'$ but never defines it; it is the new state, as the arrow into $q_1$ in the picture shows. The new state is needed because $D$ may have several accept states, and an NFA has one start state. The slide draws the old DFA as "N" although L9-14 calls it $D$.

:::steps Building the reversal NFA of a DFA $D$
1. **New start state.** Add a state $s$, with an ε move from $s$ to every accept state of $D$.
2. **Reverse the arrows.** For every move $\delta(r, a) = q$ of $D$, draw the arrow $q \xrightarrow{a} r$ in the new machine.
3. **Accept state.** Make the old start state $q_0$ the only accept state.
:::

**Given.** The ends-in-ab DFA $D$ of the complement section: start $s_0$, accept state $s_2$, and moves $\delta(s_0, a) = s_1$, $\delta(s_0, b) = s_0$, $\delta(s_1, a) = s_1$, $\delta(s_1, b) = s_2$, $\delta(s_2, a) = s_1$, $\delta(s_2, b) = s_0$.

**Find.** The reversal NFA $N'$ and its verdict on $bab$ and $ab$.

**Method.** $\delta'(q, x) = \{r \mid \delta(r, x) = q\}$ for every state $q$ and symbol $x$; add $s$ with an ε move to $s_2$; accept in $s_0$.

1. **$\delta'(s_0, a)$.** No move of $D$ on $a$ enters $s_0$, so $\delta'(s_0, a) = \emptyset$.
2. **$\delta'(s_0, b)$.** $\delta(s_0, b) = s_0$ and $\delta(s_2, b) = s_0$, so $\delta'(s_0, b) = \{s_0, s_2\}$.
3. **$\delta'(s_1, a)$.** $\delta(s_0, a)$, $\delta(s_1, a)$ and $\delta(s_2, a)$ are all $s_1$, so $\delta'(s_1, a) = \{s_0, s_1, s_2\}$.
4. **$\delta'(s_1, b)$.** No move of $D$ on $b$ enters $s_1$, so $\delta'(s_1, b) = \emptyset$.
5. **$\delta'(s_2, a)$.** No move of $D$ on $a$ enters $s_2$, so $\delta'(s_2, a) = \emptyset$.
6. **$\delta'(s_2, b)$.** Only $\delta(s_1, b) = s_2$, so $\delta'(s_2, b) = \{s_1\}$.
7. **The new state.** $\delta'(s, \varepsilon) = \{s_2\}$, the one accept state of $D$; the accept state of $N'$ is $s_0$.

{{fig:l9-reversal-nfa}} draws $D$ and $N'$ side by side.

:::diagram l9-reversal-nfa
The ends-in-ab DFA $D$ (left) and its reversal NFA $N'$ (right): every arrow turned round, a new start state $s$ with an $\varepsilon$ move to $s_2$, and $s_0$ the only accept state.
:::

:::explain
Match each arrow on the right with the arrow on the left that it reverses: same symbol, opposite direction. State $s_1$ on the right has three arrows labelled $a$ leaving it, one for each $a$ arrow that entered it on the left. Find the one ε move and say which state it enters.
:::

The runs, tracking the live states:

1. $bab$: start $\{s, s_2\}$. On $b$, $s_2$ goes to $s_1$: $\{s_1\}$. On $a$, $s_1$ goes to $s_0$, $s_1$ and $s_2$: $\{s_0, s_1, s_2\}$. On $b$, $s_0$ goes to $s_0$ and $s_2$, $s_1$ has no $b$ arrow, and $s_2$ goes to $s_1$: $\{s_0, s_1, s_2\}$. This holds $s_0$, so $bab$ is **accepted**.
2. $ab$: start $\{s, s_2\}$. On $a$, neither $s$ nor $s_2$ has an $a$ arrow, so every path dies and $ab$ is **rejected**.

**Check.** Reverse the strings and run $D$. $\text{rev}(bab) = bab$, and $D$ runs $s_0 \xrightarrow{b} s_0 \xrightarrow{a} s_1 \xrightarrow{b} s_2$, accepting. $\text{rev}(ab) = ba$, and $D$ runs $s_0 \xrightarrow{b} s_0 \xrightarrow{a} s_1$, rejecting. Both verdicts match $N'$.

**Answer.** $N'$ accepts $bab$ and rejects $ab$. It recognizes $\text{rev}(L)$, the strings that start with $ba$.

### Subsets: Not a Closure Property {slides:L9-16} {#l9-subset}

Not every operation keeps a language regular. [Slide L9-16](#slide:L9-16) says **Regular languages are not closed under subset operation**, and explains: **The subset of a language may or may not be regular.**

Its example is a chain of three languages over $\{a, b\}$:

$$\{a^nb^n \mid n \ge 1\} \subseteq L(a^*b^*) \subseteq L((a \cup b)^*)$$

The slide writes the union in $(a + b)^*$ as +. The two outer languages are regular, because regular expressions describe them. The inner one, $\{a^nb^n \mid n \ge 1\}$, is **not regular**: no finite automaton can count an unbounded number of $a$s. [Part 8](#l11-non-regular-languages) proves this with the pumping lemma. So a subset of the regular language $L((a \cup b)^*)$ need not be regular. Other subsets of it are regular, such as $L(a^*b^*)$ itself, which is why the slide says "may or may not".

"Not closed under subset" is a different kind of statement from the closure properties above. No operation turns a language into one particular subset; a language has many subsets. The precise reading is: **a subset of a regular language need not be regular**. {{fig:l9-subset-nest}} shows the chain.

:::diagram l9-subset-nest
The three nested languages of L9-16: $\{a^nb^n \mid n \ge 1\}$ inside $L(a^*b^*)$ inside $L((a \cup b)^*)$; the two outer ones are regular and the inner one is not.
:::

:::explain
Each oval holds the ones inside it. The two outer ovals are green, regular; the inner one is red, not regular. Find a string that lies in the middle oval but not in the inner one.
:::

### Homomorphism {slides:L9-17} {#l9-homomorphism}

A homomorphism is a code that replaces every symbol by a fixed string. [Slide L9-17](#slide:L9-17) takes two alphabets, Σ and Γ (the slide prints the second as γ). **A homomorphism is a map h: Σ → Γ\***: it gives each symbol of Σ a string over Γ. It extends to strings symbol by symbol. If $w = a_1 a_2 a_3 \dots a_n$ is a string in $\Sigma^*$, then $h(w) = h(a_1) h(a_2) \dots h(a_n)$.

{slides:L9-18}

[Slide L9-18](#slide:L9-18) says it again in words:

**A homomorphism on an alphabet is a function that gives a string for each symbol in that alphabet.**

Its example is $h(0) = ab$ and $h(1) = \varepsilon$. A symbol may be sent to the empty string, and then it simply disappears. Applied to $01010$:

$$h(01010) = h(0)\,h(1)\,h(0)\,h(1)\,h(0) = ab \cdot \varepsilon \cdot ab \cdot \varepsilon \cdot ab = ababab$$

For a language $L$, $h(L) = \{h(w) \mid w \in L\}$ is the set of codes of its strings.

### Closure under Homomorphism {slides:L9-19} {#l9-homomorphism-closure}

If $L$ is regular, is the set of its codes regular? [Slide L9-19](#slide:L9-19) says yes:

**If L is a regular language, and h is a homomorphism on its alphabet, then h(L) = {h(w) | w is in L} is also a regular language.**

The proof uses a regular expression instead of an automaton. Every regular language has a regular expression; [part 5](#l7-regular-expressions-and-their-equivalenc) proves that regular expressions and finite automata describe the same languages. The slide abbreviates regular expression (RE). Its proof reads:

**Proof: Let E be a regular expression for L. Apply h to each symbol in E. Language of resulting RE is h(L).**

 Replacing each symbol $a$ by the string $h(a)$ keeps the shape of the expression: its unions, concatenations and stars. A string matched by $E$ is built from symbols chosen by that shape, and the same choices in the new expression build exactly its code. The slide uses $E$ for the expression. It has nothing to do with the ε-closure $E(R)$ of part 3.

{slides:L9-20}

**Given.** [Slide L9-20](#slide:L9-20): $h(0) = ab$ and $h(1) = \varepsilon$, and $L$ is the language of the regular expression $01^* \cup 10^*$. The slide writes $01^* + 10^*$.

**Find.** A regular expression for $h(L)$, as simple as possible.

**Method.** Replace each symbol by its code, then simplify with the [identities of part 4](#l6-re-identities).

1. **Substitute.** $0$ becomes $ab$ and $1$ becomes $\varepsilon$, so $01^* \cup 10^*$ becomes $ab\varepsilon^* \cup \varepsilon(ab)^*$. The 0 under the star is replaced by $ab$ as one unit, so it becomes $(ab)^*$. The slide image shows these ε symbols as ∈. The extracted text drops them and prints "ab\* + (ab)\*", which would wrongly read as $ab^*$.
2. **Star of ε.** $\varepsilon^* = \varepsilon$: repeating the empty string any number of times gives the empty string. So $ab\varepsilon^* = ab\varepsilon$.
3. **ε is the identity.** $\varepsilon E = E \varepsilon = E$ for any regular expression $E$. So $ab\varepsilon = ab$ and $\varepsilon(ab)^* = (ab)^*$.
4. **Collect.** $ab\varepsilon^* \cup \varepsilon(ab)^* = ab \cup (ab)^*$.
5. **Absorb.** $ab$ is $(ab)^1$, one of the strings of $(ab)^*$, so $L(ab) \subseteq L((ab)^*)$. A union with a subset adds nothing: $ab \cup (ab)^* = (ab)^*$.

{slides:L9-21}

[Slide L9-21](#slide:L9-21) does these steps in its bullets. One equation there is split across two bullets. The bullet `Thus, abε* + ε(ab)* = abε + ε` continues in the next bullet, `(ab)* = ab + (ab)*`. Together they are one chain: $ab\varepsilon^* \cup \varepsilon(ab)^* = ab\varepsilon \cup \varepsilon(ab)^* = ab \cup (ab)^*$. Read as two separate lines, the first would claim that the result is $ab\varepsilon \cup \varepsilon$, which is wrong.

**Check.** Apply $h$ to the strings of $L$ directly. A string of $01^*$ is $0$ followed by $k$ ones, and its code is $ab$, since every 1 vanishes. A string of $10^*$ is $1$ followed by $k$ zeros, and its code is $(ab)^k$ for $k = 0, 1, 2, \dots$. Together the codes are $ab$ and every $(ab)^k$, which is exactly $L((ab)^*)$.

**Answer.** A regular expression for $h(L)$ is $(ab)^*$.

## Questions on Closure {slides:L9-3} {#l9-questions}

These questions try the constructions on new machines. They also use closure as a tool, to show that a language is not regular.

:::question The star shortcut {#l9-q-star-shortcut}
$N$ has two states: the start state $q_1$ and the only accept state $f_1$. Its arrows are $q_1 \xrightarrow{a} f_1$ and $f_1 \xrightarrow{b} q_1$. So $L(N)$ holds $a$, $aba$, $ababa$ and so on. To get an NFA for $L(N)^*$, a classmate skips the new start state. They make $q_1$ an accept state too, for the empty string, and add an ε move $f_1 \to q_1$. Does their NFA recognize $L(N)^*$?
:::

:::solution
**Answer.** No. Their NFA accepts $ab$, which is not in $L(N)^*$. The arrow $f_1 \xrightarrow{b} q_1$ leads back into $q_1$, so a path can stop in the now accepting $q_1$ halfway through a piece.

**Why.**

1. Every string of $L(N)$ ends in $a$: the only way into the accept state $f_1$ is the arrow $q_1 \xrightarrow{a} f_1$.
2. So every nonempty string of $L(N)^*$ ends in $a$, because its last piece is a string of $L(N)$. In particular $ab \notin L(N)^*$.
3. The classmate's NFA accepts $ab$ by the path $q_1 \xrightarrow{a} f_1 \xrightarrow{b} q_1$, which ends in the accept state $q_1$.
4. In the construction of L9-7, the new start state $q$ has no arrow coming into it. So a path can end in an accept state only through $f_1 \to r$, at the end of a whole piece, or by the ε move $q \to r$, which reads nothing. The string $ab$ can do neither.

**Common wrong answer.** "Making the start state accepting is just the same as adding $q \to r$." It is the same only when no arrow enters the start state. Here $f_1 \xrightarrow{b} q_1$ enters it, and it lets $ab$ be accepted.
:::

:::question Union and concatenation of two given NFAs {#l9-q-union-concat}
$N_3$ accepts the strings over $\{a, b\}$ that end in $a$: start state $t_1$ loops on $a$ and $b$, and $t_1 \xrightarrow{a} g_1$, with $g_1$ the only accept state. $N_4$ accepts the strings that contain at least one $b$: start state $t_2$ loops on $a$, $t_2 \xrightarrow{b} g_2$, and the accept state $g_2$ loops on $a$ and $b$.

(a) Build the union NFA by the construction of L9-5 and decide whether it accepts $ba$.

(b) Build the concatenation NFA $L(N_3) \cdot L(N_4)$ by the construction of L9-6 and decide whether it accepts $ba$ and $aba$.
:::

:::solution
**Given.** $N_3$: start $t_1$, accept $g_1$; moves $t_1 \xrightarrow{a} \{t_1, g_1\}$, $t_1 \xrightarrow{b} \{t_1\}$. $N_4$: start $t_2$, accept $g_2$; moves $t_2 \xrightarrow{a} \{t_2\}$, $t_2 \xrightarrow{b} \{g_2\}$, $g_2 \xrightarrow{a, b} \{g_2\}$. The strings $ba$ and $aba$.

**Find.** (a) The union NFA and its verdict on $ba$. (b) The concatenation NFA and its verdicts on $ba$ and $aba$.

**Method.** Add the new states and ε moves of each construction, then track the live states, following ε moves after each symbol.

**(a) Union.** Add a start state $q$ with ε moves to $t_1$ and $t_2$, and an accept state $r$ with ε moves from $g_1$ and $g_2$.

The first row: before any symbol, $q$ and its ε moves give $\{q, t_1, t_2\}$. The second row: on $b$, $t_1$ loops to $t_1$ and $t_2$ moves to $g_2$, whose ε move adds $r$.

| Symbols read | Live states | Why |
| :- | :- | :- |
| none | $\{q, t_1, t_2\}$ | Start $q$; $q \xrightarrow{\varepsilon} t_1$; $q \xrightarrow{\varepsilon} t_2$ |
| $b$ | $\{t_1, g_2, r\}$ | $t_1 \xrightarrow{b} t_1$; $t_2 \xrightarrow{b} g_2$; $g_2 \xrightarrow{\varepsilon} r$ |
| $ba$ | $\{t_1, g_1, g_2, r\}$ | $t_1 \xrightarrow{a} t_1, g_1$; $g_2$ loops on $a$; both $g_1$ and $g_2$ move to $r$ by ε |

$ba$ is accepted, and by both copies at once: it ends in $a$ and it contains a $b$.

**(b) Concatenation.** Add a start state $q$ with an ε move to $t_1$; add the ε move $g_1 \to t_2$, with $g_1$ no longer accepting; add an accept state $r$ with the ε move $g_2 \to r$.

The first row: before any symbol, the live states are $q$ and $t_1$. The second row of $ba$: on $b$, only $t_1$ has a $b$ arrow, a loop.

| Symbols read | $ba$: live states | $aba$: live states | Why |
| :- | :- | :- | :- |
| none | $\{q, t_1\}$ | $\{q, t_1\}$ | Start $q$; $q \xrightarrow{\varepsilon} t_1$ |
| 1st | $\{t_1\}$ | $\{t_1, g_1, t_2\}$ | $ba$: $t_1 \xrightarrow{b} t_1$. $aba$: $t_1 \xrightarrow{a} t_1, g_1$; $g_1 \xrightarrow{\varepsilon} t_2$ |
| 2nd | $\{t_1, g_1, t_2\}$ | $\{t_1, g_2, r\}$ | $ba$: $t_1 \xrightarrow{a} t_1, g_1$; $g_1 \xrightarrow{\varepsilon} t_2$. $aba$: $t_1 \xrightarrow{b} t_1$; $t_2 \xrightarrow{b} g_2$; $g_2 \xrightarrow{\varepsilon} r$ |
| 3rd | (ended) | $\{t_1, g_1, t_2, g_2, r\}$ | $aba$: $t_1 \xrightarrow{a} t_1, g_1$; $g_1 \xrightarrow{\varepsilon} t_2$; $g_2$ loops on $a$; $g_2 \xrightarrow{\varepsilon} r$ |

$ba$ ends without $r$: **rejected**. $aba$ ends with $r$: **accepted**.

**Check.** Split by hand. For $aba$, the split $a$ then $ba$ works: $a$ ends in $a$, and $ba$ contains a $b$. For $ba$, the first piece must end in $a$, so it is $ba$ itself, and the second piece is then ε, which contains no $b$. No split works, so $ba \notin L(N_3) \cdot L(N_4)$, although $ba$ is in both $L(N_3)$ and $L(N_4)$.

**Answer.** (a) The union NFA **accepts** $ba$. (b) The concatenation NFA **rejects $ba$** and **accepts $aba$**.
:::

:::question A product DFA for three operations {#l9-q-product}
$D_3$ accepts the strings over $\{a, b\}$ that contain at least one $b$: its start state $N$ means "no $b$ yet", and its accept state $H$ means "has a $b$". $N$ goes to $N$ on $a$ and to $H$ on $b$; $H$ stays on both symbols. $D_4$ accepts the strings of odd length. Its start state $e$ means "even length so far", its accept state $o$ means "odd", and each symbol swaps them.

(a) Build the product DFA of $D_3$ and $D_4$.

(b) Give its accept states for $L(D_3) \cap L(D_4)$, for $L(D_3) - L(D_4)$, and for $L(D_3) \cup L(D_4)$.

(c) Run it on $ab$ and say which of the three languages contain $ab$.
:::

:::solution
**Given.** $D_3$: $\delta_3(N, a) = N$, $\delta_3(N, b) = H$, $\delta_3(H, a) = \delta_3(H, b) = H$; start $N$; accept $H$. $D_4$: $\delta_4(e, x) = o$ and $\delta_4(o, x) = e$ for both symbols $x$; start $e$; accept $o$. The string $ab$.

**Find.** (a) The product table. (b) Three accept sets. (c) The run on $ab$ and the three verdicts.

**Method.** A pair moves each part by its own DFA; the accept states depend only on which parts accept.

**(a) The product.** The start pair is $(N, e)$. On $a$, $N$ stays $N$ and $e$ becomes $o$, giving $(N, o)$. On $b$, $N$ becomes $H$ and $e$ becomes $o$, giving $(H, o)$.

| Pair | On $a$ | On $b$ |
| :- | :- | :- |
| $(N, e)$ (start) | $(N, o)$ | $(H, o)$ |
| $(N, o)$ | $(N, e)$ | $(H, e)$ |
| $(H, e)$ | $(H, o)$ | $(H, o)$ |
| $(H, o)$ | $(H, e)$ | $(H, e)$ |

**(b) The accept states.**

1. **Intersection:** both parts accept, so $H$ and $o$: only $(H, o)$.
2. **Difference $L(D_3) - L(D_4)$:** $D_3$ accepts and $D_4$ rejects, so $H$ and $e$: only $(H, e)$.
3. **Union:** at least one part accepts. $(H, e)$, $(H, o)$ and $(N, o)$ qualify; only $(N, e)$ does not.

**(c) The run on $ab$.** $(N, e) \xrightarrow{a} (N, o) \xrightarrow{b} (H, e)$. The run ends in $(H, e)$. That pair is in the difference set and in the union set, but not in the intersection set.

**Check.** Read $ab$ against the two conditions: it contains a $b$, so it is in $L(D_3)$; its length is 2, even, so it is not in $L(D_4)$. Hence it is in the difference and the union, and not in the intersection, as the run says.

**Answer.** (a) The product has **4 pairs**; the table is above. (b) Intersection: $\{(H, o)\}$. Difference: $\{(H, e)\}$. Union: $\{(N, o), (H, e), (H, o)\}$. (c) $ab$ ends in $(H, e)$, so it is in $L(D_3) - L(D_4)$ and in $L(D_3) \cup L(D_4)$, but **not** in $L(D_3) \cap L(D_4)$.
:::

:::question Reversing a DFA with two accept states {#l9-q-reverse}
Part 1 built a DFA over $\{0, 1\}$ for the strings that begin and end with the same symbol. Its moves are: $q_0 \xrightarrow{0} q_1$, $q_0 \xrightarrow{1} q_2$; $q_1$ loops on 0 and $q_1 \xrightarrow{1} q_3$; $q_3$ loops on 1 and $q_3 \xrightarrow{0} q_1$; $q_2$ loops on 1 and $q_2 \xrightarrow{0} q_4$; $q_4$ loops on 0 and $q_4 \xrightarrow{1} q_2$. Its start state is $q_0$, and its accept states are $q_1$ and $q_2$.

(a) Build the reversal NFA by the construction of L9-15, calling the new state $s$.

(b) Run it on $0110$ and on $01$.

(c) Explain why this NFA must recognize the same language as the DFA.
:::

:::solution
**Given.** The DFA above, with $F = \{q_1, q_2\}$ and start state $q_0$. The strings $0110$ and $01$.

**Find.** (a) The moves of the reversal NFA. (b) Its verdicts on $0110$ and $01$. (c) Why its language equals the DFA's.

**Method.** $\delta'(q, x) = \{r \mid \delta(r, x) = q\}$; the new state $s$ has ε moves to every accept state; the old start state $q_0$ is the only accept state.

**(a) The moves.** For each state and symbol, list the states whose move enters it.

1. **Into $q_1$ on 0:** $\delta(q_0, 0) = q_1$, $\delta(q_1, 0) = q_1$, $\delta(q_3, 0) = q_1$, so $\delta'(q_1, 0) = \{q_0, q_1, q_3\}$.
2. **Into $q_2$ on 1:** $\delta(q_0, 1) = q_2$, $\delta(q_2, 1) = q_2$, $\delta(q_4, 1) = q_2$, so $\delta'(q_2, 1) = \{q_0, q_2, q_4\}$.
3. **Into $q_3$ on 1:** $\delta(q_1, 1) = q_3$, $\delta(q_3, 1) = q_3$, so $\delta'(q_3, 1) = \{q_1, q_3\}$.
4. **Into $q_4$ on 0:** $\delta(q_2, 0) = q_4$, $\delta(q_4, 0) = q_4$, so $\delta'(q_4, 0) = \{q_2, q_4\}$.
5. **Every other pair is empty.** No move enters $q_0$ at all, no move enters $q_1$ or $q_4$ on 1, and no move enters $q_2$ or $q_3$ on 0.
6. **The new state.** $\delta'(s, \varepsilon) = \{q_1, q_2\}$, because the DFA has two accept states. The accept state of the NFA is $q_0$.

**(b) The runs.** The first row: at the start, $s$ and its two ε moves give $\{s, q_1, q_2\}$. The second row of $0110$: on 0, $q_1$ goes to $q_0$, $q_1$ and $q_3$, and $q_2$ has no 0 arrow.

| Symbols read | $0110$: live states | Why |
| :- | :- | :- |
| none | $\{s, q_1, q_2\}$ | $s \xrightarrow{\varepsilon} q_1$ and $s \xrightarrow{\varepsilon} q_2$ |
| $0$ | $\{q_0, q_1, q_3\}$ | Move 1; $q_2$ has no 0 arrow |
| $01$ | $\{q_1, q_3\}$ | Move 3 from $q_3$; $q_0$ and $q_1$ have no 1 arrow |
| $011$ | $\{q_1, q_3\}$ | Move 3 again from $q_3$; $q_1$ has no 1 arrow |
| $0110$ | $\{q_0, q_1, q_3\}$ | Move 1 from $q_1$; $q_3$ has no 0 arrow |

The last set holds $q_0$, so $0110$ is **accepted**. For $01$, the live states after 0 are $\{q_0, q_1, q_3\}$ and after 1 they are $\{q_1, q_3\}$, without $q_0$, so $01$ is **rejected**.

**(c) Why the language is the same.** The NFA recognizes $\text{rev}(L)$, by L9-15. A string begins and ends with the same symbol exactly when its reverse does, because reversing swaps the first and last symbols. So $\text{rev}(L) = L$ here.

**Check.** Run the DFA itself: $0110$ goes $q_0 \to q_1 \to q_3 \to q_3 \to q_1$ and is accepted; $01$ goes $q_0 \to q_1 \to q_3$ and is rejected. Both verdicts match the NFA, as (c) says they must.

**Answer.** (a) The non-empty moves are the four sets listed and $\delta'(s, \varepsilon) = \{q_1, q_2\}$. The accept state is $q_0$.

(b) It **accepts $0110$** and **rejects $01$**. (c) Reversal keeps the first and last symbols as a pair, so this language is its own reverse.
:::

:::question A homomorphism that collapses an expression {#l9-q-hom}
Let $h(a) = 0$ and $h(b) = 00$, and let $L = L(a^*b^*)$.

(a) Compute $h(abb)$.

(b) Find the simplest regular expression you can for $h(L)$.
:::

:::solution
**Given.** $h(a) = 0$, $h(b) = 00$, and $L = L(a^*b^*)$: some $a$s followed by some $b$s.

**Find.** (a) $h(abb)$. (b) A simple regular expression for $h(L)$.

**Method.** Replace each symbol by its code, in the string and in the expression; then compare the languages.

**(a) The string.** $h(abb) = h(a)\,h(b)\,h(b) = 0 \cdot 00 \cdot 00 = 00000$, five 0s.

**(b) The expression.**

1. **Substitute.** $a^*b^*$ becomes $0^*(00)^*$.
2. **Count the 0s.** A string of $0^*(00)^*$ is $i$ zeros followed by $2j$ zeros, so it is $0^{i + 2j}$ for some $i, j \ge 0$.
3. **Every length occurs.** Any length $n \ge 0$ is reached with $i = n$ and $j = 0$. So every string of 0s is in the language, and nothing else is.
4. **Simplify.** $L(0^*(00)^*) = L(0^*)$, so a regular expression for $h(L)$ is $0^*$.

**Check.** From the strings of $L$: $\varepsilon \mapsto \varepsilon$, $a \mapsto 0$, $b \mapsto 00$, $aab \mapsto 0000$, $abb \mapsto 00000$. The lengths 0, 1, 2, 4 and 5 all appear, and $aaa \mapsto 000$ gives length 3, as $0^*$ predicts.

**Answer.** (a) $h(abb) = 00000$. (b) $h(L) = L(0^*)$.
:::

:::question Unequal blocks are not regular {#l9-q-nonregular}
Let $L = \{a^nb^m \mid n \ne m\}$ over $\{a, b\}$: some $a$s followed by a different number of $b$s. Assume, as Slide L9-16 states, that $\{a^nb^n \mid n \ge 1\}$ is not regular. Use closure properties to show that $L$ is not regular.
:::

:::solution
**Answer.** If $L$ were regular, then $\overline{L} \cap L(aa^*bb^*)$ would be regular by closure under complement and intersection. But that language is $\{a^nb^n \mid n \ge 1\}$, which is not regular. So $L$ is not regular.

**Why.**

1. **Suppose $L$ is regular.** We look for a contradiction.
2. **Complement.** Then $\overline{L}$ is regular, by closure under complement. $\overline{L}$ holds every string over $\{a, b\}$ that is not of the form $a^nb^m$ with $n \ne m$. That means strings such as $ba$, with some $b$ before an $a$, and the strings $a^nb^n$, including ε.
3. **Intersection.** $L(aa^*bb^*)$ is regular: it is "at least one $a$, then at least one $b$". By closure under intersection, $\overline{L} \cap L(aa^*bb^*)$ is regular.
4. **What the intersection is.** A string of $L(aa^*bb^*)$ has the form $a^nb^m$ with $n, m \ge 1$. It is in $\overline{L}$ exactly when $n = m$. So the intersection is $\{a^nb^n \mid n \ge 1\}$. For example, $aabb$ is in it, while $aab$ is not, because $2 \ne 1$ puts $aab$ in $L$.
5. **Contradiction.** Step 3 says this language is regular, and L9-16 says it is not. So the assumption of step 1 is false, and $L$ is not regular.

**Common wrong answer.** "$L$ is regular because it is a subset of the regular language $L(a^*b^*)$." Being a subset of a regular language proves nothing; L9-16 is exactly the warning that a subset may fail to be regular.
:::

:::question A regular union of two parts {#l9-q-union-converse}
A classmate says: "Regular languages are closed under union, so if $L_1 \cup L_2$ is regular, then $L_1$ and $L_2$ must both be regular." Is this right?
:::

:::solution
**Answer.** No. Closure under union says that regular parts give a regular union. It says nothing in the other direction, and a regular union can have parts that are not regular.

**Why.**

1. Take $L_1 = \{a^nb^n \mid n \ge 1\}$, which is not regular by L9-16.
2. Take $L_2 = \overline{L_1}$, every string over $\{a, b\}$ that is not in $L_1$. It is not regular either: if it were, its complement $L_1$ would be regular by closure under complement.
3. Their union is $L_1 \cup \overline{L_1} = \{a, b\}^*$, every string, the language of $(a \cup b)^*$. It is regular.
4. For example, $aabb$ comes from $L_1$ and $aab$ from $L_2$. Every string lands in exactly one of the two parts, and together they cover everything.

**Common wrong answer.** "A closure property works in both directions." A closure property is an "if, then": if the inputs are regular, then the result is regular. Its converse, from the result back to the inputs, is a different statement, and here it is false.
:::

## Tutorial and Question Bank Practice {slides:none} {#l9-sheet-practice}

The tutorial and question bank problems use the methods from this chapter.

:::question Alternating two strings {#l9-q-t4-3}
From Tutorial 4, Question 3. For equal-length strings $w=a_1\cdots a_n$ and $x=b_1\cdots b_n$, define $\operatorname{alt}(w,x)=a_1b_1\cdots a_nb_n$. For languages $L,M$, let $\operatorname{alt}(L,M)$ contain all such strings with $w\in L$ and $x\in M$. Prove that it is regular if $L$ and $M$ are regular.
:::

:::solution
**Given.** Take complete DFAs for $L,M$ over a common alphabet $\Sigma$. If their original alphabets differ, extend each using a rejecting state for symbols outside its alphabet. Write their transition functions as $\delta_L,\delta_M$.

**Find.** A finite automaton for the interleavings and a proof that it recognizes exactly those strings.

**Method.** Use two remembered states and a turn bit so odd and even input positions go to different machines.

1. A state $(p,q,L)$ expects the next symbol for the first machine. A state $(p,q,M)$ expects it for the second machine. Here $p$ and $q$ range over the component states. Start with both start states and turn $L$. Accept when both components accept and the turn has returned to $L$.

| Current state | Next state on $c\in\Sigma$ |
| :- | :- |
| $(p,q,L)$ | $(\delta_L(p,c),q,M)$ |
| $(p,q,M)$ | $(p,\delta_M(q,c),L)$ |

2. The invariant after each input prefix is that $p$ reads its odd positions and $q$ reads its even positions. Initially both subsequences are empty. Each table row extends exactly one subsequence and switches the turn. An accepting run has even length, so the subsequences have equal lengths and are accepted by their own machines. Conversely, any prescribed interleaving processes the two source words and ends with the correct turn and two accepting states.
3. Try $L=0^*$ and $M=1^*$ over $\{0,1\}$. In each component, $G$ is initial and accepting. State $X$ rejects.

| Component and state | $0$ | $1$ |
| :- | :- | :- |
| $L$: $G$ | $G$ | $X$ |
| $L$: $X$ | $X$ | $X$ |
| $M$: $G$ | $X$ | $G$ |
| $M$: $X$ | $X$ | $X$ |

The interleaving $0101$ visits $(G,G,L)$, $(G,G,M)$, $(G,G,L)$, $(G,G,M)$, $(G,G,L)$ and accepts. The input $010$ visits the first four states of that trace and fails at turn $M$.

**Check.** In the sample, retrieving odd and even positions yields $00$ and $11$ for $0101$, and $00$ and $1$ for $010$. The second pair of lengths differs despite both components accepting their subsequences.

**Answer.** The finite turn-tracking DFA recognizes $\operatorname{alt}(L,M)$, so the operation preserves regularity.
:::

:::question Intersection of divisibility conditions {#l9-q-rq-a11}
From Practice Questions on Regular Languages, first list, Question 11. Construct a DFA $F_1$ for binary words whose zero count is divisible by $3$ and whose one count is divisible by $5$. Construct a DFA $F_2$ for words with an even zero count and odd one count. Construct $F_3$ for their intersection.
:::

:::solution
**Given.** A count changes only when its own symbol is read.

**Find.** The three DFAs, including their start states, accepting states and transition functions.

**Method.** State $(i,j)$ stores the zero count modulo $r$ and the one count modulo $s$. The state set consists of every pair with $0\le i<r$ and $0\le j<s$.

| State | $0$ | $1$ |
| :- | :- | :- |
| $(i,j)$ | $((i+1)\bmod r,j)$ | $(i,(j+1)\bmod s)$ |

1. For $F_1$, use $(r,s)=(3,5)$, start $(0,0)$ and accept $(0,0)$. This gives $3\cdot5=15$ states.
2. For $F_2$, use $(r,s)=(2,2)$, start $(0,0)$ and accept $(0,1)$. This gives $2\cdot2=4$ states.
3. The zero count meets both conditions precisely at multiples of 6, since 2 and 3 are coprime. A multiple of 5 is odd precisely when it has remainder 5 modulo 10. Thus for $F_3$ use $(r,s)=(6,10)$, start $(0,0)$ and accept $(0,5)$. The indexed table specifies the moves of all $6\cdot10=60$ states.
4. On $0^61^5$, the table visits $(k\bmod r,0)$ after the first $k$ zeros for each $k=0,\ldots,6$. After the next $j$ ones it visits $(0,j\bmod s)$ for each $j=1,\ldots,5$. It ends in the accepting state of each machine. On $0^51^5$ the runs instead visit $(k\bmod r,0)$ through $k=5$, then $(5\bmod r,j\bmod s)$ through $j=5$. The final zero residues are $2,1,5$, so all three reject.

**Check.** In the direct product of $F_1,F_2$, the pair of zero residues is recovered from $i\bmod3,i\bmod2$, and the pair of one residues from $j\bmod5,j\bmod2$. Two different $i$ values in $0$ through $5$ cannot share both residues, since their difference would be divisible by 6. The same argument uses 10 for $j$. The product therefore has the same runs and acceptance as the $F_3$ table.

**Answer.** The indexed table with the three parameter and acceptance choices gives $F_1,F_2,F_3$.
:::

:::question Suffixes of a regular language {#l9-q-rq-b1a}
From Practice Questions on Regular Languages, second list, Question 1a. Let $L$ be regular over $\Sigma$. Is $\operatorname{suff}(L)=\{v\mid \exists u\in\Sigma^*:\ uv\in L\}$ regular? Justify your answer.
:::

:::solution
**Given.** Let $D$ be a DFA for $L$, with states $Q$, transition function $\delta$, start $q_0$ and accepting set $F$. Let $R$ be the states reachable from $q_0$ by some word.

**Find.** Whether the suffix language is regular.

**Method.** Guess the state reached after the unknown prefix $u$, then simulate the known suffix $v$.

1. Take a new NFA start $s$ and keep the old accepting set $F$. The following indexed table gives its moves for each $a\in\Sigma$.

| State | $a\in\Sigma$ | $\varepsilon$ |
| :- | :- | :- |
| $s$ (start) | $\emptyset$ | $R$ |
| $q\in Q$ | $\{\delta(q,a)\}$ | $\emptyset$ |

2. If a word $uv$ is accepted, the run after $u$ is in $R$. From there reading $v$ reaches acceptance, so the new NFA can accept $v$. Conversely, if the NFA accepts $v$ via a state in $R$, a word $u$ reaching that state exists by definition. The old DFA accepts $uv$.
3. For $L=L(ab^*)$, the original states are $I$ before the required $a$, $A$ after it with only $b$s since, and $X$ for failure. For the suffix NFA add an empty move from a fresh start to all three states, which are reached in the original machine by $\varepsilon$, $a$ and $b$.

| Original state | $a$ | $b$ |
| :- | :- | :- |
| $I$ (start) | $A$ | $X$ |
| $A$ (accept) | $X$ | $A$ |
| $X$ | $X$ | $X$ |

On $bb$, the initial empty closure is $\{s,I,A,X\}$, including the fresh start $s$. After the first $b$ it is $\{A,X\}$, and after the second it stays there and accepts. On $ba$, the second letter instead takes both live states to $X$, which rejects.

**Check.** The suffixes of a word $ab^k$ either keep its leading $a$, giving $ab^k$, or drop it, giving some $b^j$ with $0\le j\le k$. This also gives $ab^*+b^*$ for the sample.

**Answer.** $\operatorname{suff}(L)$ is **regular**.
:::

:::question Middle thirds of a regular language {#l9-q-rq-b1b}
From Practice Questions on Regular Languages, second list, Question 1b. Let $L$ be regular over $\Sigma$. Is $\operatorname{mid\text{-}thirds}(L)=\{v\mid\exists u,w:\ |u|=|v|=|w|\text{ and }uvw\in L\}$ regular? Justify your answer.
:::

:::solution
**Given.** Let $(Q,\Sigma,\delta,q_0,F)$ be a DFA for $L$. The hidden prefix and suffix must both have the same length as the input $v$.

**Find.** A regularity decision and a recognizing construction if possible.

**Method.** Read $v$ while updating the reachable-prefix states, the states that can finish in the remaining number of steps, and the action of $v$ itself.

1. A state is $(P,B,f)$, where $P,B\subseteq Q$ and $f:Q\to Q$. After reading $n$ letters, $P$ holds states reachable by some length-$n$ word from $q_0$. The set $B$ holds states with some length-$n$ route into $F$. The map $f$ gives the destination of the specific word read when started in any state.
2. Start at $(\{q_0\},F,\mathrm{id})$. On one more input letter $c$, define the three updates by the indexed table. Accept a state when $f(P)\cap B\ne\emptyset$.

| State | Next state on $c\in\Sigma$ |
| :- | :- |
| $(P,B,f)$ | $(\{\delta(p,a)\mid p\in P,\ a\in\Sigma\},\ \{q\in Q\mid \exists a\in\Sigma:\delta(q,a)\in B\},\ q\mapsto\delta(f(q),c))$ |

3. The first update appends any one letter to the guessed prefix. The second prepends any one letter to a possible suffix. The third appends the actual input letter. Starting from the length-zero data, these updates preserve all three meanings. If $f(P)$ meets $B$, a prefix reaches its chosen $p$, the input leads to $f(p)$, and a suffix from there reaches $F$. Conversely, an accepting triple $uvw$ supplies a $p$ and $f(p)$ meeting the test.
4. Try $L=0^*$ over $\{0,1\}$.

| Original state | $0$ | $1$ |
| :- | :- | :- |
| $G$ (start and accept) | $G$ | $X$ |
| $X$ | $X$ | $X$ |

The initial state of the new machine is $(\{G\},\{G\},\mathrm{id})$. After any single input letter $P=\{G,X\}$ and $B=\{G\}$. On $0$ the new map keeps $G$ and $X$, so the state accepts. On $1$ it sends both to $X$, so the state rejects.

**Check.** In the sample, the witness for $0$ is $000$. No possible enclosing thirds can remove the $1$ in the rejected example. The construction also handles zero length: its initial acceptance test reduces to $q_0\in F$, as the three pieces must then all be empty.

**Answer.** The construction uses finite sets and finitely many maps, so $\operatorname{mid\text{-}thirds}(L)$ is **regular**.
:::

:::question What a regular union implies {#l9-q-rq-b3a}
From Practice Questions on Regular Languages, second list, Question 3a. If $A$ and $A\cup B$ are regular, must $B$ be regular? Justify your answer.
:::

:::solution
**Answer.** **No.** A regular set can already contain all of a nonregular set, so taking their union may hide it.

**Why.**

1. Take $A=\{0,1\}^*$ and $B=\{0^n1^n\mid n\ge0\}$. The expression $(0+1)^*$ describes $A$. Since $B\subseteq A$, the union is $A$.
2. The prefixes $0^n$ must reach distinct states in a DFA for $B$. If $0^i$ and $0^j$ with $i\ne j$ led to the same state, the common continuation $1^i$ would give the same verdict. It must accept $0^i1^i$ and reject $0^j1^i$.
3. A finite machine cannot assign distinct states to infinitely many prefixes, so $B$ is nonregular.

**Check.** Subtracting $A$ from $A\cup B$ produces $B\setminus A$, which is empty in this example even though $B$ contains $01$. The union facts therefore do not recover the elements of $B$ inside $A$.

**Common wrong answer.** Yes, by difference closure. The difference recovers $B$ only when $A$ and $B$ are disjoint.
:::

:::question An infinite union {#l9-q-rq-b13}
From Practice Questions on Regular Languages, second list, Question 13. Let $P$ be infinite and countable, and associate a language $L_p$ with each $p\in P$. Show by example that the family of regular languages is not closed under $\bigcup_{p\in P}L_p$.
:::

:::solution
**Answer.** Take $P=\{0,1,2,\ldots\}$ and $L_p=\{0^p1^p\}$. The languages are regular individually and their union is nonregular.

**Why.**

1. For each fixed $p$, the expression consisting of $p$ zeros and then $p$ ones describes the singleton. For $p=0$ use $\varepsilon$. For example, $L_2$ contains just $0011$.
2. Every word in the union comes from some singleton and has equal ordered blocks. Conversely, $0^n1^n$ occurs in the singleton indexed by $n$.
3. If a DFA had $d$ states, two of the $d+1$ prefixes $\varepsilon,0,\ldots,0^d$ would reach the same state. For distinct lengths $i,j$ of those prefixes, suffix $1^i$ accepts after $0^i$ and rejects after $0^j$. This contradicts the shared state.

**Check.** Each finite initial subunion has a finite expression, consisting of the alternatives indexed from 0 to its final index. Those expressions require no unbounded matching of counts. In the infinite union the suffix witnesses yield as many distinguishable prefixes as desired.

**Common wrong answer.** Apply closure under binary union repeatedly. Any finite number of such operations yields a finite subunion, which misses every singleton indexed beyond its maximum.
:::

:::question One inserted symbol {#l9-q-rq-b15}
From Practice Questions on Regular Languages, second list, Question 15. For a regular language $L$ over $\Sigma$, let $\operatorname{insert}(L)=\{uav\mid a\in\Sigma,\ uv\in L\}$. This allows one spurious symbol at any position in an original pattern.

- **(a)** Given an NFA for $L$, show how to construct one for $\operatorname{insert}(L)$.
- **(b)** Discuss a pattern recognizer for $\operatorname{insert}(L)$ that takes a regular expression for $L$ as input.
:::

:::solution
**Given.** The original NFA starts at $q_0$, has accepting set $F$ and transition sets $\Delta(q,a)$ including possible $\varepsilon$ moves.

**Find.** The extended NFA and the matching procedure.

**Method.** Give each state a copy for before the insertion and a copy for after it.

**(a) Construction.** State $(q,i)$ is at original state $q$, with $i$ recording whether the extra symbol was consumed. For a set $U$ of original states, write $U_i=\{(q,i)\mid q\in U\}$. Use the following transition table and accept $F_1$, starting at $(q_0,0)$.

| State | $a\in\Sigma$ | $\varepsilon$ |
| :- | :- | :- |
| $(q,0)$ | $\Delta(q,a)_0\cup\{(q,1)\}$ | $\Delta(q,\varepsilon)_0$ |
| $(q,1)$ | $\Delta(q,a)_1$ | $\Delta(q,\varepsilon)_1$ |

Every accepting path crosses exactly once. Deleting the crossed symbol yields an accepting original path. Conversely, choose any original accepting path for $uv$. Between the segments reading $u$ and $v$, use its current state to cross on $a$. This also permits insertion before the first or after the last symbol.

**(b) Matcher.** Convert the input expression to an NFA, then build the two copies. Maintain the set of live states, closing under $\varepsilon$ moves at the start and after each symbol. Accept a whole candidate pattern when the final set intersects $F_1$. To look for matches inside a larger string, apply this test to candidate substrings.

For $L=\{ab\}$, the example NFA starts at $A$ and accepts at $C$.

| State | $a$ | $b$ | $\varepsilon$ |
| :- | :- | :- | :- |
| $A$ | $\{B\}$ | $\emptyset$ | $\emptyset$ |
| $B$ | $\emptyset$ | $\{C\}$ | $\emptyset$ |
| $C$ | $\emptyset$ | $\emptyset$ | $\emptyset$ |

1. On $abb$ begin at $\{A_0\}$. The first $a$ can be read or skipped, giving $\{B_0,A_1\}$. After the first $b$ the live set is $\{C_0,B_1\}$. After the final $b$ the live set is $\{C_1\}$, which accepts.
2. On $baa$ begin at $\{A_0\}$. The $b$ has to be skipped, giving $\{A_1\}$. On the first $a$ the live set is $\{B_1\}$. On the last $a$ the set is empty, so the word rejects.

**Check.** Deleting either of the last two symbols from $abb$ gives $ab$. The deletions from $baa$ give $aa$ or $ba$, neither $ab$. Testing individual deletions gives a second way to validate the matcher.

**Answer.** Use the two-copy NFA and simulate it on candidate strings after converting the original expression.
:::

:::question Closure under concatenation {#l9-q-rq-b19}
From Practice Questions on Regular Languages, second list, Question 19. Show in detail that if $A,B$ are regular then $A\circ B$ is regular. Construct an automaton $C$ and show both $w\in A\circ B\Rightarrow w\in L(C)$ and $w\in L(C)\Rightarrow w\in A\circ B$.
:::

:::solution
**Given.** The sheet restates the second step with "$A\circ B$ is regular" as its premise. Use the original premise that $A$ and $B$ are regular, because recognizing their concatenation is what the construction must prove. Choose disjointly named DFAs for $A,B$ with state sets $Q_A,Q_B$, start states $s_A,s_B$, transitions $\delta_A,\delta_B$ and accepting sets $F_A,F_B$.

**Find.** A machine recognizing the concatenation, with both inclusions proved.

**Method.** Let the automaton guess the split by moving from a final state of the first DFA to the start of the second without consuming a symbol.

| State of $C$ | $a\in\Sigma$ | $\varepsilon$ |
| :- | :- | :- |
| $p\in F_A$ | $\{\delta_A(p,a)\}$ | $\{s_B\}$ |
| $p\in Q_A\setminus F_A$ | $\{\delta_A(p,a)\}$ | $\emptyset$ |
| $q\in Q_B$ | $\{\delta_B(q,a)\}$ | $\emptyset$ |

1. Start in $s_A$ and accept at states in $F_B$. If $w=uv$ with $u\in A,v\in B$, follow the first DFA on $u$, take the empty move to $s_B$, then follow the second DFA on $v$ into $F_B$.
2. Conversely, an accepting run starts in the first copy and finishes in the second. It crosses once, because there are no edges back. The input before the crossing leads from $s_A$ to $F_A$ and the rest leads from $s_B$ to $F_B$. Thus the word is in $A\circ B$. The argument allows either piece to be empty.
3. For $A=\{a\}$ and $B=\{b\}$, the component tables are as follows.

| State | $a$ | $b$ |
| :- | :- | :- |
| $A_0$ (first start) | $A_1$ | $X_A$ |
| $A_1$ (first accept) | $X_A$ | $X_A$ |
| $X_A$ | $X_A$ | $X_A$ |
| $B_0$ (second start) | $X_B$ | $B_1$ |
| $B_1$ (second accept) | $X_B$ | $X_B$ |
| $X_B$ | $X_B$ | $X_B$ |

In $C$ there is an added $\varepsilon$ move from $A_1$ to $B_0$, and only $B_1$ accepts. On $ab$ the live sets are $\{A_0\}$, $\{A_1,B_0\}$, $\{X_A,B_1\}$ and it accepts. On $aa$ the last set is instead $\{X_A,X_B\}$, which rejects.

**Check.** The regular expressions for $A$ and $B$ can also be concatenated. In the sample the result is $ab$, which has a successful cut after the first letter. Neither cut after one letter of $aa$ nor either empty-sided cut works.

**Answer.** $L(C)=A\circ B$, so regular languages are closed under concatenation.
:::

:::question A right quotient of expressions {#l9-q-rq-d11}
From Practice Questions on Regular Languages, fourth list, Question 11. Let $L_1=L(a^*baa^*)$ and $L_2=L(ab^*)$. Give the regular expression corresponding to the right quotient $L_3=L_1/L_2$.
:::

:::solution
**Given.** The right quotient consists of words $u$ for which some $v\in L_2$ makes $uv\in L_1$.

**Find.** An expression for those prefixes $u$.

**Method.** Determine what a possible suffix from $L_2$ can look like at the end of an $L_1$ word.

1. Every word in $L_1$ ends in $a$. A word of $L_2$ begins with $a$ and can then have $b$s. If it has any $b$, it ends in $b$ and cannot be a suffix. Thus the only viable suffix is $a$.
2. Removing the last $a$ from $a^ib a^j$, where $j\ge1$, leaves $a^ib a^{j-1}$. Conversely, appending $a$ to any word of $a^*ba^*$ creates a valid $L_1$ word.
3. For example, $aab$ is kept because $aaba$ matches $L_1$. The prefix $aa$ has no $b$, and the only viable suffix $a$ cannot supply one.

**Check.** A word of the quotient has exactly one $b$ because its viable extension adds only an $a$. Over $\{a,b\}$ every word with exactly one $b$ decomposes into $a$ runs on its two sides.

**Answer.** $a^*ba^*$.
:::

:::question Counting nonempty prefixes {#l9-q-rq-d13}
From Practice Questions on Regular Languages, fourth list, Question 13. Let $L=\{\texttt{bitspilani}\}$ over $\Sigma=\{a,b,i,l,n,t,p,s\}$. Set $L_1=\operatorname{prefix}(L)$ and $L_2=L_1/\Sigma^*$, using right quotient. Assume $L_1,L_2$ exclude the empty string. The number of strings in $L_2$ is \_\_\_\_.
:::

:::solution
**Given.** A prefix starts at the beginning of the word. The quotient keeps nonempty strings that can be extended by a word in $\Sigma^*$ into $L_1$.

**Find.** The size of $L_2$.

**Method.** Check whether extending to a prefix can create any new nonempty prefixes.

1. Every $u\in L_1$ is in $L_2$ by choosing the extension $\varepsilon\in\Sigma^*$.
2. If $uv\in L_1$ then $uv$ is a prefix of $\texttt{bitspilani}$, and its own nonempty prefix $u$ also is. Thus no new nonempty words are added.
3. For each length from 1 to 10 there is one prefix and different lengths give different strings. For example, $\texttt{bits}$ extends to $\texttt{bitspi}$, whereas $\texttt{pilani}$ cannot be extended to anything starting with $\texttt{bits}$.

**Check.** Listing the prefixes gives $\texttt{b}$, $\texttt{bi}$, $\texttt{bit}$, $\texttt{bits}$, $\texttt{bitsp}$, $\texttt{bitspi}$, $\texttt{bitspil}$, $\texttt{bitspila}$, $\texttt{bitspilan}$ and $\texttt{bitspilani}$.

**Common wrong answer.** **11**. The defining assumption removes the length-zero word from the result, even though an extension is allowed to be empty.

**Answer.** **10**.
:::

## Quick Revision: Closure Properties {slides:none} {#l9-rev-closure}

:::recap The constructions {#l9-rev-constructions}
| Operation | Start from | Construction | Where |
| :- | :- | :- | :- |
| $L_1 \cup L_2$ | NFAs | new start $q$ with ε moves to ==$q_1$ and $q_2$==; ε moves from $f_1$, $f_2$ to new accept $r$ | [Union](#l9-union) |
| $L_1 \cdot L_2$ | NFAs | ε moves $q \to q_1$, ==$f_1 \to q_2$==, $f_2 \to r$ | [Concatenation](#l9-concatenation) |
| $L_1^*$ | NFA | ε moves $q \to q_1$, $f_1 \to q_1$, $f_1 \to r$ and ==$q \to r$== | [Star](#l9-star) |
| $\overline{L}$ | complete ==DFA== | accept states become ==$Q - F$== | [Complement](#l9-complement) |
| $L_1 \cap L_2$ | regular languages | ==$\overline{\overline{L_1} \cup \overline{L_2}}$==, or the product DFA | [Intersection](#l9-intersection) |
| $L_1 - L_2$ | regular languages | ==$L_1 \cap \overline{L_2}$== | [Difference](#l9-difference) |
| $\text{rev}(L)$ | DFA | reverse every arrow; new start with ε moves to the old ==accept states==; accept at ==$q_0$== | [Reversal](#l9-reversal-nfa) |
| $h(L)$ | regular expression | apply $h$ to ==each symbol== of the expression | [Homomorphism](#l9-homomorphism-closure) |
:::

:::recap Facts to recall {#l9-rev-facts}
- Closure means the operation is ==guaranteed== to give a regular language for every regular input. [Closure](#l9-closure-meaning)
- The reversal of a DFA is in general an ==NFA==, because several arrows can enter one state on the same symbol. [Reversal](#l9-reversal-nfa)
- A subset of a regular language ==need not== be regular: $\{a^nb^n \mid n \ge 1\} \subseteq L((a \cup b)^*)$. [Subsets](#l9-subset)
- With $h(0) = ab$ and $h(1) = \varepsilon$, $h(01010)$ is ==$ababab$==. [Homomorphism](#l9-homomorphism)
- With the same $h$, the image of $01^* \cup 10^*$ simplifies to ==$(ab)^*$==. [Closure under homomorphism](#l9-homomorphism-closure)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| closed under | closure property; closure properties; closed | #l9-closure-meaning | The regular languages are closed under an operation when the operation, applied to regular languages, always gives a regular language. |
| constructive proof | | #l9-setup | A proof that something exists by building it; here, building the automaton for the result. |
| new start state | | #l9-union | A state added to a construction as its start state, joined to the old machines by ε moves. |
| intersection | $\cap$ | #l9-intersection | The strings that are in both languages. |
| De Morgan's law | | #l9-intersection | $L_1 \cap L_2 = \overline{\overline{L_1} \cup \overline{L_2}}$: the intersection is the complement of the union of the complements. |
| product construction | product DFA | #l9-intersection | A DFA whose states are pairs of states of two DFAs, one part moved by each; it runs both DFAs at once. |
| set difference | difference; $L_1 - L_2$ | #l9-difference | The strings of $L_1$ that are not in $L_2$; it equals $L_1 \cap \overline{L_2}$. |
| reverse | rev; $\text{rev}(w)$; reversal | #l9-reversal-def | The string with the same symbols in the opposite order; $\text{rev}(L)$ holds the strings whose reverse is in $L$. |
| reversal NFA | | #l9-reversal-nfa | The NFA built from a DFA by reversing every arrow, starting at the old accept states and accepting at the old start state. |
| subset operation | | #l9-subset | Taking a subset of a language; a subset of a regular language need not be regular. |
| homomorphism | $h$ | #l9-homomorphism | A map that gives each symbol of one alphabet a string over another, extended to strings symbol by symbol. |
| image | $h(L)$ | #l9-homomorphism | The set $\{h(w) \mid w \in L\}$ of the codes of the strings of $L$. |
| Given. | | | hide |
:::
