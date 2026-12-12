# Closure Properties of DCFLs, Determinism and Parsing {slides:L23-1} {#l23-closure-properties-of-dcfls-determinism}

A deterministic pushdown automaton (DPDA) has at most one move in every situation, and the languages DPDAs accept are the **deterministic context-free languages** (DCFLs), defined in [part 17](#l21-dpda-definition). Part 17 also showed that some context-free languages (CFLs), such as the even palindromes, are not DCFLs ([DCFLs](#l21-dcfl)). This chapter asks two questions about this smaller class. Which operations keep a language deterministic? And how does determinism help a compiler, which must decide quickly whether a program fits a grammar and build its parse tree?

Throughout, a DCFL $L$ is read with an end marker: $L$ is a DCFL when the language $L\#$, every string of $L$ followed by $\#$, is accepted by a DPDA by final state. The marker tells the machine that the input is over, so it can make its last decisions.

## Operations That Break DCFLs {slides:L23-2} {#l23-dcfl-closure}

Context-free languages are closed under union, concatenation and star ([part 16](#l20-closure-cfl)). For DCFLs, all three fail, because each of them can hide a choice that a deterministic machine has to make before it has seen enough input. [Slide 2](#slide:L23-2) states three failures: **DCFLs are not closed under intersection operation and Kleene Star**, and **DCFLs are not closed under union operation as well**. The slide gives no examples; here they are, as additions.

- **Intersection.** $\{a^nb^nc^m \mid n, m \ge 0\}$ and $\{a^mb^nc^n \mid n, m \ge 0\}$ are DCFLs: a DPDA pushes the $a$s and pops one per $b$, and counts nothing for the free part. Their intersection is $\{a^nb^nc^n\}$, which is not even context-free ([part 18](#l22-non-cfl-proofs)).
- **Union.** DCFLs are closed under complement, as [Closure under Complement](#l23-complement) proves. If they were also closed under union, De Morgan's law $L_1 \cap L_2 = \overline{\overline{L_1} \cup \overline{L_2}}$ would make them closed under intersection, which the previous point ruled out.
- **Kleene star.** The slide states this without proof, and the usual counterexample is beyond this course.

### Concatenation {slides:L23-3} {#l23-concatenation}

[Slide 3](#slide:L23-3) proves that **DCFLs are not closed under concatenation** with one careful example. It uses three DCFLs over $\{0, a, b, c\}$:

- $L_1 = \{a^ib^jc^k \mid i \ne j\}$ and $L_2 = \{a^ib^jc^k \mid j \ne k\}$. Each is a DCFL: a DPDA compares the two counts it cares about and skips the third.
- $L_3 = 0L_1 \cup L_2$. Also a DCFL, because the first symbol decides. A string that starts with $0$ must be in $0L_1$, and any other must be in $L_2$, so the DPDA knows from its first move which check to run.
- $L_0 = 0^*$, which is regular and so a DCFL.

The concatenation is $L_{conc} = L_0 \cdot L_3 = 0^*L_3$. Now the machine cannot tell where the 0s of $L_0$ end. A string $0abbc$ might be $0$ followed by $abbc \in L_2$, or $\varepsilon$ followed by $0abbc \in 0L_1$, and the two readings need different checks.

**Given.** $L_{conc} = 0^*(0L_1 \cup L_2)$, and the facts that DCFLs are closed under complement and under intersection with a regular language (both proved for DCFLs in Lewis and Papadimitriou; the slides use them).

**Find.** Why $L_{conc}$ is not a DCFL.

**Method.** Suppose it is, intersect it with a regular language to isolate a simpler language, and reach a contradiction.

1. **Intersect.** The slide intersects with the regular language $0a^*b^*c^*$: exactly one $0$, then $a$s, $b$s and $c$s. A string of $L_{conc}$ is $0^k$ followed by a string of $L_3$. To have exactly one $0$, either $k = 0$ and the $L_3$ string is in $0L_1$, or $k = 1$ and the $L_3$ string is in $L_2$. So $L_{conc} \cap 0a^*b^*c^* = 0L_1 \cup 0L_2$.
2. **Remove the 0.** If $0L_1 \cup 0L_2$ were a DCFL, so would $L_1 \cup L_2$ be: a DPDA for it can pretend to have read a $0$ first. (This step and the next are additions; the slide only says "which is not a DCFL".)
3. **Complement.** $L_1 \cup L_2$ is $\{a^ib^jc^k \mid \text{not } i = j = k\}$. Its complement, intersected with $a^*b^*c^*$, is $\{a^nb^nc^n\}$. By closure under complement and under intersection with a regular language, that would be a DCFL, hence context-free.
4. **Contradiction.** $\{a^nb^nc^n\}$ is not context-free, so the supposition fails.

**Check.** Test step 1 on strings. $0aabc$ is in $0L_1$, since $i = 2 \ne 1 = j$, so it is in the intersection. $00aabc$ has two 0s, so it is not in $0a^*b^*c^*$. $0abbc$ is $0$ followed by $abbc$, and $abbc$ has $j = 2 \ne 1 = k$, so it is in $0L_2$.

**Answer.** $L_{conc}$, the concatenation of the DCFLs $0^*$ and $0L_1 \cup L_2$, is **not a DCFL**, so DCFLs are not closed under concatenation. {{fig:l23-concat-chain}} shows the chain of the argument.

:::diagram l23-concat-chain
The argument of L23-3 as a chain: from $L_{conc}$, intersect with $0a^*b^*c^*$, remove the leading 0, complement and intersect with $a^*b^*c^*$, and reach $a^nb^nc^n$, which is not context-free.
:::

:::explain
Read the boxes from left to right; each arrow is one closure step that keeps a DCFL a DCFL. Start at $L_{conc}$, supposed to be a DCFL, and follow the arrows: the intersection with $0a^*b^*c^*$, the removal of the 0, then complement with a second intersection. Find the red box at the end, $\{a^nb^nc^n\}$: it is not even context-free, so the green assumption on the left must be false.
:::

## Closure under Complement {slides:L23-4} {#l23-complement}

For a deterministic finite automaton (DFA), complement is easy: swap accepting and non-accepting states. [Slide 4](#slide:L23-4) states that **DCFL are closed under complement operation** and asks how to prove it. Swapping states alone does not work for a DPDA, for two reasons.

1. **A DPDA can stop early.** It may have no move before it has read the whole input. A string on which it stops is rejected, and after swapping it is still rejected, because acceptance needs the whole input read. So that string is in neither language.
2. **ε moves after the last symbol.** After reading the last symbol, a DPDA may pass through several states by ε moves. If one of them is accepting, the string is accepted. After a swap, another of them may be accepting, so the string can be accepted by both machines.

{slides:L23-5,L23-6}

[Slides 5](#slide:L23-5) and [6](#slide:L23-6), which repeat each other, show a DPDA for $\{0^p1^p \mid p \ge 0\}$ with end marker $\#$. (The slide title writes $a^pb^p$; the machine reads 0s and 1s.) Its moves: $S \to q_0$ on "$\varepsilon, \varepsilon \mid z_0$"; loops on $q_0$ "$0, z_0 \mid 0z_0$" and "$0, 0 \mid 00$"; $q_0 \to q_1$ and a loop on $q_1$, both "$1, 0 \mid \varepsilon$"; $q_0 \to A$ and $q_1 \to A$, both "$\#, z_0 \mid z_0$"; accept state $A$.

On $10\#$ this machine moves $(S, 10\#, \varepsilon) \vdash (q_0, 10\#, z_0)$ and then stops: $q_0$ has no move on a $1$ with $z_0$ on top. Swap the accept states and the run is the same; it still stops with $10\#$ unread, and rejects. But $10$ is not in $\{0^p1^p\}$, so the complement machine should accept it. This is reason 1 in action.

### Dead Ends {slides:L23-7} {#l23-dead-ends}

The fix starts by naming the trouble spots. Let $L$ be a language such that $L\#$ is accepted by a DPDA $M$. The slide builds a DPDA $M'$ that accepts $\overline{L}\#$, **just as we did in Finite Automata**. The slide defines: **a triple $(q, a, A)$ is a dead end if there is no state $p$ and stack symbol string $\alpha$ such that the configuration $(q, a, A)$ yields $(p, \alpha)$.**

In words: $M$ is in state $q$, the next input symbol is $a$, and $A$ is on top of the stack. The triple $(q, a, A)$ is a dead end when $M$ can never get past this $a$, whatever it does. Either it has no move at all, as $(q_0, 1, z_0)$ above, or it keeps making ε moves forever without reading $a$.

The construction then has three parts:

1. **Send every dead end to a new state $R$**, which will mean "reject in $M$". Add a move into $R$ for every (state, input symbol, stack top) for which $M$ has no move.
2. **Let $R$ read the rest of the input.** $R$ empties the stack down to $z_0$, pops $z_0$, and moves to a state $R'$ that reads every remaining input symbol.
3. **Choose the accepting states of $M'$** so that each string is accepted by exactly one of $M$ and $M'$.

Part 3 is where the slides' example needs care; the example below shows why.

### Complementing the DPDA for 0^n 1^m with n not equal to m {slides:L23-8} {#l23-complement-example}

[Slide 8](#slide:L23-8) asks: for $L_1 = \{0^n1^m \mid n, m \ge 1, n \ne m\}$, design a DPDA with end marker $\#$, and complement it so that the new DPDA recognizes the complement of $L_1$. The slide's language is missing its opening brace. The DPDA is the one of [part 17](#l21-dcfl) (Slide L21-25), restated here because every move matters.

{slides:L23-9}

The DPDA $M$ for $L_1\#$, accepting by final state with $F = \{q_4, q_6\}$:

| Move | From | Label | To | What it does |
| :- | :- | :- | :- | :- |
| 1 | $q_0$ | $\varepsilon, \varepsilon \mid z_0$ | $q_1$ | push the bottom marker |
| 2, 3 | $q_1$ | $0, z_0 \mid 0z_0$ and $0, 0 \mid 00$ | $q_1$ | push one $0$ per input $0$ |
| 4 | $q_1$ | $1, 0 \mid \varepsilon$ | $q_2$ | first $1$ pops a $0$ |
| 5 | $q_2$ | $1, 0 \mid \varepsilon$ | $q_2$ | each $1$ pops a $0$ |
| 6 | $q_2$ | $1, z_0 \mid z_0$ | $q_5$ | more 1s than 0s |
| 7 | $q_5$ | $1, z_0 \mid z_0$ | $q_5$ | skip further 1s |
| 8 | $q_5$ | $\#, z_0 \mid \varepsilon$ | $q_6$ | $m > n$: accept |
| 9 | $q_2$ | $\#, 0 \mid \varepsilon$ | $q_3$ | fewer 1s than 0s |
| 10 | $q_3$ | $\varepsilon, 0 \mid \varepsilon$ | $q_3$ | pop the remaining 0s |
| 11 | $q_3$ | $\varepsilon, z_0 \mid \varepsilon$ | $q_4$ | $n > m$: accept |

:::widget pda-run preset=l21-neq input=0001#
Run the original machine on 0001# and watch it read the # into q3 and then pass to q4 by two ε moves; then try 0011# and see where it stops.
:::

{slides:L23-10..17}

:::steps Building the complement, slide by slide {#l23-complement-steps}
Each step adds the moves one slide adds. $R$ is the new rejecting state; every green move of the slides leads into it.

1. **Dead ends of $q_1$** ([Slide 10](#slide:L23-10)). $q_1 \to R$ on three dead ends. "$1, z_0 \mid z_0$" is a $1$ before any $0$, "$\#, z_0 \mid z_0$" is the empty input, and "$\#, 0 \mid \varepsilon$" is a string of 0s only.
2. **Dead ends of $q_2$** ([Slide 11](#slide:L23-11)). $q_2 \to R$ on three dead ends. "$0, z_0 \mid z_0$" and "$0, 0 \mid \varepsilon$" are a $0$ after a $1$, and "$\#, z_0 \mid z_0$" is as many 1s as 0s.
3. **Dead ends of $q_5$** ([Slide 12](#slide:L23-12)). $q_5 \to R$ on "$1, 0 \mid \varepsilon$", "$0, 0 \mid \varepsilon$", "$0, z_0 \mid z_0$" and "$\#, 0 \mid \varepsilon$".
4. **Empty the stack except $z_0$** ([Slide 13](#slide:L23-13)). A loop on $R$: "$\varepsilon, 0 \mid \varepsilon$".
5. **Pop $z_0$** ([Slides 14](#slide:L23-14) and [15](#slide:L23-15)). $R \to R'$ on "$\varepsilon, z_0 \mid \varepsilon$".
6. **Consume the rest of the input** ([Slide 16](#slide:L23-16)). Loops on $R'$: "$1, \varepsilon \mid \varepsilon$", "$0, \varepsilon \mid \varepsilon$" and "$\#, \varepsilon \mid \varepsilon$".
7. **Interchange accepting and non-accepting states** ([Slide 17](#slide:L23-17)). The slide makes every old state except $q_4$ and $q_6$ accepting, and adds $R$ and $R'$.
:::

Step 7 has an error. With the slide's choice, $q_3$ becomes accepting. On $0001\#$, which is in $L_1\#$ since $3 \ne 1$, the machine reads the $\#$ into $q_3$, so the whole input is read in an accepting state, and the complement machine accepts $0001\#$ too. The state $q_3$ is only a stop on the way to $q_4$ through ε moves, which is reason 2 of [Closure under Complement](#l23-complement). Every input ends in $\#$, and after the $\#$ the machine is in $q_3$, $q_4$, $q_6$, $R$ or $R'$. The correct accepting set is therefore $\{R, R'\}$. Making $q_0$, $q_1$, $q_2$ and $q_5$ accepting does no harm, because those states are never reached with the whole input read, but it does nothing either. {{fig:l23-complement}} shows the corrected machine.

:::diagram l23-complement
The complement of the DPDA for $0^n1^m$ with $n \ne m$ (L23-9 to L23-17), corrected: green moves lead the dead ends into R, red moves empty the stack and read the rest, and only R and R' accept.
:::

:::explain
The states and solid moves along the top and down the middle are the original DPDA; $q_4$ and $q_6$ are its old accept states, now ordinary. The green dashed moves send each dead end of $q_1$, $q_2$ and $q_5$ into $R$. Follow the red moves from $R$: the loop pops 0s, the edge to $R'$ pops $z_0$, and the loops on $R'$ read whatever input is left. Find the two double circles: $R$ and $R'$, the only accepting states.
:::

Two of the slide's green moves out of $q_5$, "$1, 0 \mid \varepsilon$" and "$\#, 0 \mid \varepsilon$", together with "$0, 0 \mid \varepsilon$", never fire: $q_5$ is entered with $z_0$ on top and never pushes, so its top is always $z_0$. They are harmless. The red loop "$\varepsilon, 0 \mid \varepsilon$" is a loop on $R$; on the slides its label sits next to $q_4$, but $q_4$ has no outgoing move.

### Running Both Machines {slides:L23-17} {pin:l23-complement} {#l23-complement-runs}

Each string with a $\#$ at the end must be accepted by exactly one of the two machines. Keep {{fig:l23-complement}} in view: each row of the runs below uses one of its moves.

**Given.** The complement machine $M'$ of {{fig:l23-complement}} with $F' = \{R, R'\}$, and two inputs: $0001\#$, whose $0001$ is in $L_1$, and $10\#$, whose $10$ is not.

**Find.** The run of $M'$ on each input and its verdict.

**Method.** Apply the one move that fits until none fits; accept when the whole input is read in $R$ or $R'$.

Read the first two rows like this. Move 1 is the ε move that pushes $z_0$. Move 2 reads the first $0$ with $z_0$ on top and pushes $0z_0$.

| Move | $0001\#$: configuration after the move | Why |
| :- | :- | :- |
| 1 | $(q_1, 0001\#, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(q_1, 001\#, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(q_1, 01\#, 00z_0)$ | $0, 0 \mid 00$ |
| 4 | $(q_1, 1\#, 000z_0)$ | $0, 0 \mid 00$ |
| 5 | $(q_2, \#, 00z_0)$ | $1, 0 \mid \varepsilon$ |
| 6 | $(q_3, \varepsilon, 0z_0)$ | $\#, 0 \mid \varepsilon$ |
| 7 | $(q_3, \varepsilon, z_0)$ | $\varepsilon, 0 \mid \varepsilon$ |
| 8 | $(q_4, \varepsilon, \varepsilon)$ | $\varepsilon, z_0 \mid \varepsilon$ |

The run never enters $R$ or $R'$, so $M'$ **rejects** $0001\#$, while $M$ accepts it in $q_4$. With the slide's accepting set, configuration 6 would already accept.

| Move | $10\#$: configuration after the move | Why |
| :- | :- | :- |
| 1 | $(q_1, 10\#, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(R, 0\#, z_0)$ | dead end of $q_1$: $1, z_0 \mid z_0$ |
| 3 | $(R', 0\#, \varepsilon)$ | $\varepsilon, z_0 \mid \varepsilon$ |
| 4 | $(R', \#, \varepsilon)$ | $0, \varepsilon \mid \varepsilon$ |
| 5 | $(R', \varepsilon, \varepsilon)$ | $\#, \varepsilon \mid \varepsilon$ |

The whole input is read in $R'$, so $M'$ **accepts** $10\#$, while $M$ stops at the $1$ and rejects.

**Check.** A program ran both machines on every string over $\{0, 1\}$ up to length 7, followed by $\#$. $M$ accepted exactly the strings of $L_1$, and $M'$ with $\{R, R'\}$ accepted exactly the others. With the slide's accepting set, $M'$ also accepted $001\#$, $0001\#$ and every other string with more 0s than 1s, all of which are in $L_1$.

**Answer.** $M'$ **rejects $0001\#$ and accepts $10\#$**; with accepting set $\{R, R'\}$ it recognizes $\overline{L_1}\#$.

{pin:none}

:::pitfall Mistakes when complementing a DPDA
- **Swapping states without adding $R$.** On $10\#$ the original machine stops at once, and so does the swapped one, so $10$ is rejected by both.
- **Making the ε stops accepting.** It is tempting to swap every state, as for a DFA. $q_3$ is reached with the whole input read on every string with more 0s than 1s, so making it accepting accepts strings of $L_1$.
:::

## Determinism and Parsing {slides:L23-18} {#l23-parsing}

A compiler must check that a program follows its language's context-free grammar (CFG) and build the parse tree, fast.

The slide defines: **Parser is an Algorithm to determine whether a given string is in the language generated by a given CFG, and, if so, to construct the parse tree of the string.**

Part 14 turns every grammar into a PDA ([CFG to PDA](#l18-cfg-to-pda)). Its stack holds the part of the sentential form still to be matched. The PDA replaces the variable on top by the right side of one of its rules. The slide notes: **A PDA is not of IMMEDIATE practical use in parsing because of its non-deterministic nature.** With two rules for the variable on top, the PDA guesses, and a program would have to try both guesses. The slide asks: **Can we make every PDA deterministic?** No: some CFLs, such as the even palindromes, have no DPDA at all ([part 17](#l21-dcfl)).

{slides:L23-19}

For a deterministic CFG, [Slide 19](#slide:L23-19) lists four kinds of PDA one can build:

- a nondeterministic PDA, the construction of part 14;
- a deterministic PDA that does not act as a parser: it says yes or no, but its moves do not follow the grammar's rules. No parse tree can be read off it;
- a deterministic PDA that acts as a **top down parser**: it builds the leftmost derivation from the start variable downwards, one rule per expansion;
- a deterministic PDA that acts as a bottom up parser: it builds the tree from the leaves up. The slides do not cover this kind further.

The rest of the chapter builds top down parsers. Its slides follow Lewis and Papadimitriou, which write the empty string as $e$; it is $\varepsilon$ in these notes, and these slides use $e$ in every transition. A transition is written $((p, a, X), (q, \gamma))$: in state $p$, read $a$, pop $X$, go to $q$ and push $\gamma$, the same as the edge label "$a, X \mid \gamma$" of [part 13](#l17-pda-formal-definition). The input ends with the marker $\$$ in place of $\#$.

One more convention differs. [Slide L17-19](#slide:L17-19) accepts either by final state or by empty stack, one mode per machine. In Lewis and Papadimitriou, followed from [Slide L23-20](#slide:L23-20) on, a PDA accepts a string when it reaches an accepting state with the whole input read and the stack empty, both at once. Every machine in the rest of this chapter accepts this way.

### Looking Ahead One Symbol {slides:L23-20} {#l23-lookahead}

Take $L = \{a^nb^n \mid n \ge 0\}$ with the grammar $S \to aSb \mid \varepsilon$. The PDA of part 14 for it is $M = (\{p, q\}, \{a, b\}, \{a, b, S\}, \Delta, p, \{q\})$ with

$$
((p, \varepsilon, \varepsilon), (q, S)), \quad ((q, \varepsilon, S), (q, aSb)), \quad ((q, \varepsilon, S), (q, \varepsilon)), \quad ((q, a, a), (q, \varepsilon)), \quad ((q, b, b), (q, \varepsilon))
$$

With $S$ on top, $M$ has two moves, $S \to aSb$ and $S \to \varepsilon$, and it does not know which. A person would look at the next input symbol: if it is $a$, the string must continue with $aSb$; if it is $b$ or the end, $S$ must vanish.

The **lookahead** idea builds this into the machine. Read the next symbol first and remember it in the state: $q_a$ means "the next symbol is $a$". Then expand the variable on top using the remembered symbol, and match the symbol with the stack when a terminal reaches the top. The transformed PDA is $M_1 = (\{p, q, q_a, q_b, q_\$\}, \{a, b\}, \{a, b, S\}, \Delta_1, p, \{q_\$\})$, with

| Transition | What it does |
| :- | :- |
| $((p, \varepsilon, \varepsilon), (q, S))$ | push the start variable |
| $((q, a, \varepsilon), (q_a, \varepsilon))$ | read an $a$ and remember it |
| $((q_a, \varepsilon, a), (q, \varepsilon))$ | the remembered $a$ matches an $a$ on top |
| $((q_a, \varepsilon, S), (q_a, aSb))$ | next symbol $a$: use $S \to aSb$ |
| $((q, b, \varepsilon), (q_b, \varepsilon))$ | read a $b$ and remember it |
| $((q_b, \varepsilon, b), (q, \varepsilon))$ | the remembered $b$ matches a $b$ on top |
| $((q_b, \varepsilon, S), (q_b, \varepsilon))$ | next symbol $b$: use $S \to \varepsilon$ |
| $((q, \$, \varepsilon), (q_\$, \varepsilon))$ | read the end marker |

In each state with each stack top there is now at most one move, so $M_1$ is deterministic.

### Tracing M1 on aabb$ {slides:L23-21} {#l23-m1-trace}

[Slide 21](#slide:L23-21) repeats $M_1$ above an empty table with the columns State, Unread input, Stack, Transition used and Rule of G. Here it is filled.

**Given.** $M_1$ of [Looking Ahead One Symbol](#l23-lookahead); the input $aabb\$$; start configuration $(p, aabb\$, \varepsilon)$.

**Find.** The run of $M_1$ and the rules of $G$ it uses.

**Method.** At each step apply the one transition that fits. A transition that replaces $S$ uses a rule of $G$; a reading or matching transition uses none.

Read the first two rows like this. Step 1 pushes $S$ without reading. Step 2 reads the first $a$ and remembers it in $q_a$; the stack does not change.

| Step | State | Unread input | Stack | Transition used | Rule of G |
| :- | :- | :- | :- | :- | :- |
| 0 | $p$ | $aabb\$$ | $\varepsilon$ | | |
| 1 | $q$ | $aabb\$$ | $S$ | $((p, \varepsilon, \varepsilon), (q, S))$ | |
| 2 | $q_a$ | $abb\$$ | $S$ | $((q, a, \varepsilon), (q_a, \varepsilon))$ | |
| 3 | $q_a$ | $abb\$$ | $aSb$ | $((q_a, \varepsilon, S), (q_a, aSb))$ | $S \to aSb$ |
| 4 | $q$ | $abb\$$ | $Sb$ | $((q_a, \varepsilon, a), (q, \varepsilon))$ | |
| 5 | $q_a$ | $bb\$$ | $Sb$ | $((q, a, \varepsilon), (q_a, \varepsilon))$ | |
| 6 | $q_a$ | $bb\$$ | $aSbb$ | $((q_a, \varepsilon, S), (q_a, aSb))$ | $S \to aSb$ |
| 7 | $q$ | $bb\$$ | $Sbb$ | $((q_a, \varepsilon, a), (q, \varepsilon))$ | |
| 8 | $q_b$ | $b\$$ | $Sbb$ | $((q, b, \varepsilon), (q_b, \varepsilon))$ | |
| 9 | $q_b$ | $b\$$ | $bb$ | $((q_b, \varepsilon, S), (q_b, \varepsilon))$ | $S \to \varepsilon$ |
| 10 | $q$ | $b\$$ | $b$ | $((q_b, \varepsilon, b), (q, \varepsilon))$ | |
| 11 | $q_b$ | $\$$ | $b$ | $((q, b, \varepsilon), (q_b, \varepsilon))$ | |
| 12 | $q$ | $\$$ | $\varepsilon$ | $((q_b, \varepsilon, b), (q, \varepsilon))$ | |
| 13 | $q_\$$ | $\varepsilon$ | $\varepsilon$ | $((q, \$, \varepsilon), (q_\$, \varepsilon))$ | |

The run ends in $q_\$$ with the input read and the stack empty: $M_1$ **accepts** $aabb\$$. The rules used, in order, are $S \to aSb$, $S \to aSb$, $S \to \varepsilon$: the leftmost derivation $S \Rightarrow aSb \Rightarrow aaSbb \Rightarrow aabb$. {{fig:l23-m1-stack}} shows the stack after each step.

:::diagram l23-m1-stack
The stack of $M_1$ after each of the 13 steps on $aabb\$$ (L23-21), with the state below each column.
:::

:::explain
Each column is the stack after one step, top at the top, and the label below it is the state. Follow the blue columns: they are the steps where a rule of $G$ replaces $S$, at steps 3, 6 and 9. Between them, a reading step and a matching step leave the stack one symbol shorter. Find the last column: it is empty, in state $q_\$$.
:::

**Check.** The rules $S \to aSb$, $S \to aSb$, $S \to \varepsilon$ derive $aabb$, so the run must use each $a$ and $b$ once in a match. That needs four reading steps for $a, a, b, b$, at steps 2, 5, 8 and 11; four matches, at steps 4, 7, 10 and 12; and one read of $\$$, at step 13. With the push of $S$ and the three rule steps that is $4 + 4 + 1 + 1 + 3 = 13$ steps.

**Answer.** $M_1$ **accepts $aabb\$$** in 13 steps, and its rule steps spell the leftmost derivation of $aabb$.

On $aab\$$ the run is the same as above up to step 9, with one $b$ fewer in the input. After step 9 the machine is in $(q_b, \$, bb)$: it matches the $b$ to reach $(q, \$, b)$, reads $\$$, and stops in $(q_\$, \varepsilon, b)$. The state is accepting, but a $b$ is left on the stack, so $M_1$ rejects $aab\$$. This is why the acceptance rule needs the empty stack as well.

The slide's $\Delta_1$ misses one case. For $n = 0$ the input is just $\$$: the run is $(p, \$, \varepsilon) \vdash (q, \$, S) \vdash (q_\$, \varepsilon, S)$, and it stops with $S$ on the stack, so $M_1$ rejects the empty string, although it is in $L$. The transition $((q_\$, \varepsilon, S), (q_\$, \varepsilon))$, meaning "next is the end: use $S \to \varepsilon$", fixes it; with it, $M_1$ accepts exactly the strings $a^nb^n\$$, checked by program up to length 8.

### When One Symbol Is Not Enough {slides:L23-22} {#l23-lookahead-limits}

Lookahead works when the next symbol always picks the rule. [Slide 22](#slide:L23-22) warns that this is not always so.

- **Not all CFLs have deterministic PDAs that can be derived from the "standard nondeterministic" one via the lookahead idea.** For example $\{ww^R \mid w \in \{a, b\}^*\}$ has no DPDA at all, as part 17 shows.
- **Even for certain deterministic CFLs, lookahead of just one symbol may not be sufficient.** The slide's example is $S \to aSA \mid \varepsilon$, $A \to abS \mid c$.

In that grammar, suppose $S$ is on top and the next symbol is $a$. Both rules of $S$ can fit. $S \to aSA$ starts with $a$. But $S \to \varepsilon$ can also be followed by an $a$, because an $A$ below may become $abS$. Two strings of the grammar show it:

- $aab$: $S \Rightarrow aSA \Rightarrow aA \Rightarrow aabS \Rightarrow aab$. The second $S$ uses $S \to \varepsilon$ with next symbol $a$.
- $aacc$: $S \Rightarrow aSA \Rightarrow aaSAA \Rightarrow aaAA \Rightarrow aacA \Rightarrow aacc$. The second $S$ uses $S \to aSA$ with next symbol $a$.

Both strings start $aa$, and at the second $S$ the next symbol is the second $a$ in both, yet the rules differ. One symbol of lookahead cannot decide.

The slide ends by announcing that some grammars have **"always observable" anomalies** that stop the lookahead idea. Left factoring and left recursion, below, are two of them, and each is removed by rewriting the grammar.

## Left Factoring and Left Recursion {slides:L23-23} {#l23-left-factoring-recursion}

[Slide 23](#slide:L23-23) gives a grammar for arithmetic expressions with identifiers, sums, products, brackets and function calls like $id(E)$:

$$
E \to E + T \mid T, \quad T \to T * F \mid F, \quad F \to (E) \mid id \mid id(E)
$$

and its nondeterministic PDA from part 14, one expansion move per rule plus $((q, a, a), (q, \varepsilon))$ for every terminal $a$. It asks for the parse with one symbol of lookahead of $id$ and of $id(id)$. Two problems appear at once.

### Left Factoring {slides:L23-24} {#l23-left-factoring}

Two rules for the same variable can start with the same symbols. With $F$ on top and $id$ next, both $F \to id$ and $F \to id(E)$ fit: they start with the same symbol, and only the symbol after $id$ decides. The fix is to read the common start first and decide afterwards. The slide writes: whenever rules of the form

$$
A \to \alpha\beta_1 \mid \alpha\beta_2 \mid \dots \mid \alpha\beta_n, \quad \alpha \ne \varepsilon, \ n \ge 2
$$

are present, replace them by

$$
A \to \alpha A', \qquad A' \to \beta_1 \mid \beta_2 \mid \dots \mid \beta_n
$$

where $A'$ is a new variable. The common start $\alpha$ is produced once, and $A'$ chooses later, when the next symbol has moved past $\alpha$.

{slides:L23-25,L23-26}

For $F$: $\alpha = id$, $\beta_1 = \varepsilon$ and $\beta_2 = (E)$. Left factoring gives $F \to id\,A$ and $A \to \varepsilon \mid (E)$, as [Slides 25](#slide:L23-25) and [26](#slide:L23-26) show; the PDA's two $F$ moves for $id$ become $((q, \varepsilon, F), (q, idA))$, $((q, \varepsilon, A), (q, \varepsilon))$ and $((q, \varepsilon, A), (q, (E)))$. Now with $A$ on top the next symbol decides: $($ means $A \to (E)$, anything else means $A \to \varepsilon$. The rule $F \to (E)$ stays, because it starts with $($, not $id$.

### Left Recursion {slides:L23-27} {#l23-left-recursion}

[Slide 27](#slide:L23-27) asks: what will the PDA do if the next input symbol is $id$ and the top of the stack is $E$? Its examples are $id$, $id + id$ and $id + id + id$.

Both $E \to E + T$ and $E \to T$ can start with $id$. The number of $E \to E + T$ steps needed is the number of $+$ signs, which lies far ahead in the input: 0 for $id$, 1 for $id + id$, 2 for $id + id + id$. Worse, $E \to E + T$ puts $E$ back on top without reading anything, so a machine that always chooses it on $id$ loops forever. A rule $A \to A\alpha$, whose right side starts with its own left side, is called **left recursive**.

{slides:L23-28}

The slide's fix: whenever rules of the form

$$
A \to A\alpha_1 \mid A\alpha_2 \mid \dots \mid A\alpha_n \mid \beta_1 \mid \beta_2 \mid \dots \mid \beta_m, \quad n > 0
$$

are present, where no $\beta_i$ starts with $A$, replace them by

$$
A \to \beta_1A' \mid \beta_2A' \mid \dots \mid \beta_mA', \qquad A' \to \alpha_1A' \mid \alpha_2A' \mid \dots \mid \alpha_nA' \mid \varepsilon
$$

(the slide drops the dots before $\alpha_nA'$). Both grammars generate the strings "one $\beta$, then any number of $\alpha$s". The old one builds them from the right end backwards; the new one builds them from the left, so the first symbol, which comes from a $\beta$, is produced first.

{slides:L23-29,L23-30}

For $E$: $\alpha_1 = +T$ and $\beta_1 = T$, so $E \to TE'$ and $E' \to +TE' \mid \varepsilon$. For $T$: $\alpha_1 = *F$ and $\beta_1 = F$, so $T \to FT'$ and $T' \to *FT' \mid \varepsilon$. [Slide 30](#slide:L23-30) strikes out the four old moves for $E$ and $T$ and marks them "???", because new moves must replace them. The grammar after both fixes, $G'$, is numbered as on Slide 32:

| No. | Rule |
| :- | :- |
| 1 | $E \to TE'$ |
| 2 | $E' \to +TE'$ |
| 3 | $E' \to \varepsilon$ |
| 4 | $T \to FT'$ |
| 5 | $T' \to *FT'$ |
| 6 | $T' \to \varepsilon$ |
| 7 | $F \to (E)$ |
| 8 | $F \to id\,A$ |
| 9 | $A \to \varepsilon$ |
| 10 | $A \to (E)$ |

Now $id + id$ has $E \Rightarrow TE'$, and the decision between $E' \to +TE'$ and $E' \to \varepsilon$ is made only when $E'$ reaches the top, with the $+$ or the end as the next symbol.

:::pitfall Mistakes with the two rewrites
- **Left factoring with an empty $\alpha$.** The rule needs $\alpha \ne \varepsilon$; with nothing in common there is nothing to factor.
- **Forgetting the $\varepsilon$ rule of $A'$.** Without $A' \to \varepsilon$ the new grammar never stops adding $\alpha$s: $E' \to +TE'$ alone would make every expression end in an endless chain of $+$.
- **Keeping the old left recursive rule.** It is tempting to add the new rules and leave $E \to E + T$. Then the PDA still has the looping choice; the old rules must go.
:::

### The Deterministic Parser M4 {slides:L23-31} {#l23-m4}

[Slide 31](#slide:L23-31) puts the lookahead idea and $G'$ together into a deterministic PDA $M_4$ that accepts $L(G)\$$:

$$
M_4 = (K, \Sigma \cup \{\$\}, V', \Delta, p, \{q_\$\}), \qquad K = \{p, q, q_{id}, q_+, q_*, q_), q_(, q_\$\}
$$

Here $\Sigma = \{id, +, *, (, )\}$, $V'$ holds the terminals and the variables of $G'$, and $q_a$ means "the next symbol is $a$". The transitions:

| Transition | For which $a$ | Rule |
| :- | :- | :- |
| $((p, \varepsilon, \varepsilon), (q, E))$ | | push $E$ |
| $((q, a, \varepsilon), (q_a, \varepsilon))$ | each $a \in \Sigma \cup \{\$\}$ | read and remember |
| $((q_a, \varepsilon, a), (q, \varepsilon))$ | each $a \in \Sigma$ | match |
| $((q_a, \varepsilon, E), (q_a, TE'))$ | each $a \in \Sigma \cup \{\$\}$ | 1 |
| $((q_+, \varepsilon, E'), (q_+, +TE'))$ | | 2 |
| $((q_a, \varepsilon, E'), (q_a, \varepsilon))$ | $a \in \{), \$\}$ | 3 |
| $((q_a, \varepsilon, T), (q_a, FT'))$ | each $a \in \Sigma \cup \{\$\}$ | 4 |
| $((q_*, \varepsilon, T'), (q_*, *FT'))$ | | 5 |
| $((q_a, \varepsilon, T'), (q_a, \varepsilon))$ | $a \in \{+, ), \$\}$ | 6 |
| $((q_(, \varepsilon, F), (q_(, (E)))$ | | 7 |
| $((q_{id}, \varepsilon, F), (q_{id}, idA))$ | | 8 |
| $((q_a, \varepsilon, A), (q_a, \varepsilon))$ | $a \in \{+, *, ), \$\}$ | 9 |
| $((q_(, \varepsilon, A), (q_(, (E)))$ | | 10 |

The sets of next symbols are chosen so that no two moves fit at once. Each $\varepsilon$ rule is used exactly when the next symbol can follow its variable. $E'$ is followed only by $)$ or the end, $T'$ by $+$, $)$ or the end, and $A$ by $+$, $*$, $)$ or the end. A compiler course calls these sets FOLLOW sets; the name is an addition.

Rules 1 and 4 are listed for every next symbol, $+$ and $\$$ included, though an expression cannot start with them. On input $+id\$$, for example, $M_4$ reads $+$, applies rules 1 and 4, and then has $F$ on top in state $q_+$, where no move fits. It stops and rejects, which is correct; the extra moves only delay the rejection.

### Parsing id*(id) {slides:L23-32} {pin:l23-parse-tree} {#l23-m4-trace}

[Slide 32](#slide:L23-32) traces $M_4$ on $id * (id)\$$ in 27 rows. {{fig:l23-parse-tree}} shows the parse tree the run builds; keep it in view while reading the rule column.

:::diagram l23-parse-tree
The parse tree of $id * (id)$ in the grammar $G'$ (L23-32), with each node labelled by the number of the rule that expands it.
:::

:::explain
The root is $E$, expanded by rule 1 into $T$ and $E'$. Follow the leftmost path down: rule 4 gives $F$ and $T'$, rule 8 gives $id$ and $A$, and rule 9 makes $A$ vanish. The right part of the tree, under $T'$ by rule 5, holds $*$, the bracketed $F$ by rule 7, and inside it a second copy of the same shape for the inner $id$. Read the rule numbers in the order a leftmost derivation expands the nodes: 1, 4, 8, 9, 5, 7, 1, 4, 8, 9, 6, 3, 6, 3.
:::

**Given.** $M_4$ of [The Deterministic Parser M4](#l23-m4), the grammar $G'$ numbered 1 to 10, and the input $id * (id)\$$.

**Find.** The run of $M_4$ and the rule of $G'$ used at each step.

**Method.** At each step apply the one transition that fits. A step that replaces a variable on top names its rule; a read or a match names none.

Read the first two rows like this. Step 1 pushes $E$. Step 2 reads $id$ and remembers it in $q_{id}$; the stack is unchanged.

| Step | State | Unread input | Stack | Rule of $G'$ |
| :- | :- | :- | :- | :- |
| 0 | $p$ | $id * (id)\$$ | $\varepsilon$ | |
| 1 | $q$ | $id * (id)\$$ | $E$ | |
| 2 | $q_{id}$ | $* (id)\$$ | $E$ | |
| 3 | $q_{id}$ | $* (id)\$$ | $TE'$ | 1 |
| 4 | $q_{id}$ | $* (id)\$$ | $FT'E'$ | 4 |
| 5 | $q_{id}$ | $* (id)\$$ | $idAT'E'$ | 8 |
| 6 | $q$ | $* (id)\$$ | $AT'E'$ | match $id$ |
| 7 | $q_*$ | $(id)\$$ | $AT'E'$ | |
| 8 | $q_*$ | $(id)\$$ | $T'E'$ | 9 |
| 9 | $q_*$ | $(id)\$$ | $*FT'E'$ | 5 |
| 10 | $q$ | $(id)\$$ | $FT'E'$ | match $*$ |
| 11 | $q_($ | $id)\$$ | $FT'E'$ | |
| 12 | $q_($ | $id)\$$ | $(E)T'E'$ | 7 |
| 13 | $q$ | $id)\$$ | $E)T'E'$ | match $($ |
| 14 | $q_{id}$ | $)\$$ | $E)T'E'$ | |
| 15 | $q_{id}$ | $)\$$ | $TE')T'E'$ | 1 |
| 16 | $q_{id}$ | $)\$$ | $FT'E')T'E'$ | 4 |
| 17 | $q_{id}$ | $)\$$ | $idAT'E')T'E'$ | 8 |
| 18 | $q$ | $)\$$ | $AT'E')T'E'$ | match $id$ |
| 19 | $q_)$ | $\$$ | $AT'E')T'E'$ | |
| 20 | $q_)$ | $\$$ | $T'E')T'E'$ | 9 (slide: 10) |
| 21 | $q_)$ | $\$$ | $E')T'E'$ | 6 |
| 22 | $q_)$ | $\$$ | $)T'E'$ | 3 |
| 23 | $q$ | $\$$ | $T'E'$ | match $)$ (slide: 6) |
| 24 | $q_\$$ | $\varepsilon$ | $T'E'$ | |
| 25 | $q_\$$ | $\varepsilon$ | $E'$ | 6 |
| 26 | $q_\$$ | $\varepsilon$ | $\varepsilon$ | 3 |

The run ends in $q_\$$ with the input read and the stack empty: $M_4$ **accepts**.

The slide's rule column has two errors, corrected in the table. At step 20 it cites rule 10, $A \to (E)$, but the stack lost $A$ and gained nothing: that is rule 9, $A \to \varepsilon$, chosen because the next symbol is $)$. At step 23 it cites rule 6, but the stack lost the bracket $)$ that was on top: that is a match, which uses no rule.

**Check.** The rules used, in order, are 1, 4, 8, 9, 5, 7, 1, 4, 8, 9, 6, 3, 6, 3. Applied in that order as a leftmost derivation:

$$
E \Rightarrow TE' \Rightarrow FT'E' \Rightarrow idAT'E' \Rightarrow idT'E' \Rightarrow id*FT'E' \Rightarrow id*(E)T'E'
$$

$$
\Rightarrow id*(TE')T'E' \Rightarrow id*(FT'E')T'E' \Rightarrow id*(idAT'E')T'E' \Rightarrow id*(idT'E')T'E'
$$

$$
\Rightarrow id*(idE')T'E' \Rightarrow id*(id)T'E' \Rightarrow id*(id)E' \Rightarrow id*(id)
$$

That is 14 steps, one per rule, and the result is the input. A program also ran $M_4$ on every token string up to length 5 and found that it accepts exactly the strings of $L(G')$.

**Answer.** $M_4$ **accepts $id * (id)\$$**, and the rules it uses form the leftmost derivation of $id * (id)$, so the parser has built the parse tree of {{fig:l23-parse-tree}}.

## Questions on DCFLs and Parsing {slides:L23-8} {#l23-questions}

These questions use the complement construction, the two grammar rewrites, the lookahead machine and $M_4$ on new inputs.

:::question Both machines on 0010# and 0111# {#l23-q-complement-runs}
Run the original DPDA $M$ for $\{0^n1^m \mid n, m \ge 1, n \ne m\}\#$ and its corrected complement $M'$ (accepting set $\{R, R'\}$) on $0010\#$ and on $0111\#$. Say which machine accepts each string.
:::

:::solution
**Given.** $M$: $q_0 \to q_1$ on "$\varepsilon, \varepsilon \mid z_0$"; $q_1$ pushes 0s; $q_1 \to q_2$ and $q_2$ loop on "$1, 0 \mid \varepsilon$"; $q_2 \to q_5$ and $q_5$ loop on "$1, z_0 \mid z_0$"; $q_5 \to q_6$ on "$\#, z_0 \mid \varepsilon$"; $q_2 \to q_3$ on "$\#, 0 \mid \varepsilon$"; $q_3$ pops 0s and goes to $q_4$ on "$\varepsilon, z_0 \mid \varepsilon$"; $F = \{q_4, q_6\}$. $M'$ adds the dead-end moves into $R$, the moves $R \to R'$, the loops on $R'$, and has $F' = \{R, R'\}$.

**Find.** The verdicts of $M$ and $M'$ on $0010\#$ and $0111\#$.

**Method.** Run the one move that fits; $M$ and $M'$ share every move of $M$, and $M'$ also has a move into $R$ where $M$ has none.

1. **$0010\#$ in $M$.** Read the first two rows like this. Move 1 pushes $z_0$. Move 2 reads the first $0$ and pushes it.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(q_1, 0010\#, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(q_1, 010\#, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(q_1, 10\#, 00z_0)$ | $0, 0 \mid 00$ |
| 4 | $(q_2, 0\#, 0z_0)$ | $1, 0 \mid \varepsilon$ |

$q_2$ has no move on a $0$, so $M$ stops with $0\#$ unread: $M$ rejects.

2. **$0010\#$ in $M'$.** Moves 1 to 4 are the same. Then the dead end $(q_2, 0, 0)$ leads to $R$ by "$0, 0 \mid \varepsilon$", giving $(R, \#, z_0)$; then $(R', \#, \varepsilon)$ by "$\varepsilon, z_0 \mid \varepsilon$"; then $(R', \varepsilon, \varepsilon)$ by "$\#, \varepsilon \mid \varepsilon$". The input is read in $R'$: $M'$ accepts.
3. **$0111\#$ in $M$.** $(q_1, 0111\#, z_0) \vdash (q_1, 111\#, 0z_0) \vdash (q_2, 11\#, z_0) \vdash (q_5, 1\#, z_0) \vdash (q_5, \#, z_0) \vdash (q_6, \varepsilon, \varepsilon)$. The input is read in $q_6$: $M$ accepts.
4. **$0111\#$ in $M'$.** The same moves, since $M$ never got stuck; it ends in $q_6$, which is not in $F'$: $M'$ rejects.

**Check.** $0010$ has a $0$ after a $1$, so it is not of the form $0^n1^m$ and must be in the complement. $0111$ is $0^11^3$ with $1 \ne 3$, so it is in $L_1$. Exactly one machine accepts each string.

**Answer.** $0010\#$: **$M$ rejects, $M'$ accepts** through $R$ and $R'$. $0111\#$: **$M$ accepts in $q_6$, $M'$ rejects**.
:::

:::question Complementing the DPDA for 0^p 1^p {#l23-q-complement-0p1p}
The DPDA of Slide 5 accepts $\{0^p1^p \mid p \ge 0\}\#$: $S \to q_0$ on "$\varepsilon, \varepsilon \mid z_0$"; loops on $q_0$ "$0, z_0 \mid 0z_0$" and "$0, 0 \mid 00$"; $q_0 \to q_1$ and a loop on $q_1$ on "$1, 0 \mid \varepsilon$"; $q_0 \to A$ and $q_1 \to A$ on "$\#, z_0 \mid z_0$"; $F = \{A\}$.

- **(a)** List the dead ends of $q_0$ and $q_1$ and the moves you add.
- **(b)** Run the complement on $001\#$ and on $01\#$.
:::

:::solution
**Given.** The DPDA of the question. Its stack alphabet is $\{0, z_0\}$ and its input alphabet $\{0, 1, \#\}$.

**Find.** (a) The dead ends and the added moves. (b) The runs on $001\#$ and $01\#$.

**Method.** For each state and each (input symbol, stack top) with no move, add a move into $R$; $R$ pops 0s, then $z_0$ into $R'$, which reads the rest; accept in $R$ and $R'$ only.

**(a) Dead ends.**

1. **$q_0$** has moves for $(0, z_0)$, $(0, 0)$, $(1, 0)$ and $(\#, z_0)$. Missing: $(1, z_0)$ and $(\#, 0)$. Add $q_0 \to R$ on "$1, z_0 \mid z_0$" and on "$\#, 0 \mid \varepsilon$".
2. **$q_1$** has moves for $(1, 0)$ and $(\#, z_0)$. Missing: $(0, 0)$, $(0, z_0)$, $(1, z_0)$ and $(\#, 0)$. Add $q_1 \to R$ on "$0, 0 \mid \varepsilon$", "$0, z_0 \mid z_0$", "$1, z_0 \mid z_0$" and "$\#, 0 \mid \varepsilon$".
3. **$R$ and $R'$.** A loop "$\varepsilon, 0 \mid \varepsilon$" on $R$; $R \to R'$ on "$\varepsilon, z_0 \mid \varepsilon$"; loops on $R'$ reading $0$, $1$ and $\#$. $F' = \{R, R'\}$.

**(b) The runs.** On $001\#$, read the first two rows like this. Move 1 pushes $z_0$. Move 2 reads the first $0$ and pushes it on $z_0$.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(q_0, 001\#, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(q_0, 01\#, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(q_0, 1\#, 00z_0)$ | $0, 0 \mid 00$ |
| 4 | $(q_1, \#, 0z_0)$ | $1, 0 \mid \varepsilon$ |
| 5 | $(R, \varepsilon, z_0)$ | dead end $(q_1, \#, 0)$: $\#, 0 \mid \varepsilon$ |

The input is read in $R$: accepted. On $01\#$: $(q_0, 01\#, z_0) \vdash (q_0, 1\#, 0z_0) \vdash (q_1, \#, z_0) \vdash (A, \varepsilon, z_0)$. $A$ is not in $F'$, and no move leaves $A$: rejected.

**Check.** $001$ has two 0s and one 1, so it is not $0^p1^p$ and belongs to the complement. $01$ is $0^11^1$, so it belongs to the original language. Each is accepted by exactly one machine.

**Answer.** (a) Dead ends $(q_0, 1, z_0)$, $(q_0, \#, 0)$, $(q_1, 0, 0)$, $(q_1, 0, z_0)$, $(q_1, 1, z_0)$, $(q_1, \#, 0)$, each sent to $R$. (b) The complement **accepts $001\#$** in $R$ and **rejects $01\#$**, which ends in $A$.
:::

:::question Is the class of DCFLs closed under union {#l23-q-union}
A classmate argues: "$L_1 = \{a^ib^jc^k \mid i \ne j\}$ and $L_2 = \{a^ib^jc^k \mid j \ne k\}$ are DCFLs, and their union is context-free, so DCFLs are closed under union." Is the classmate right?
:::

:::solution
**Answer.** No. The union is context-free, but it is not a DCFL, so this pair is in fact a counterexample to closure under union.

**Why.**

1. $L_1 \cup L_2 = \{a^ib^jc^k \mid \text{not } i = j = k\}$: a string of the form $a^ib^jc^k$ is in the union unless all three counts are equal.
2. Suppose $L_1 \cup L_2$ were a DCFL. DCFLs are closed under complement ([Closure under Complement](#l23-complement)), so its complement would be a DCFL.
3. Intersect that complement with the regular language $a^*b^*c^*$: what remains is $a^ib^jc^k$ with $i = j = k$, that is $\{a^nb^nc^n\}$. For example $aabbcc$ stays and $aabcc$ goes. DCFLs are closed under intersection with a regular language, so $\{a^nb^nc^n\}$ would be a DCFL, hence context-free.
4. It is not context-free, so the supposition fails: $L_1 \cup L_2$ is not a DCFL.
5. Context-free is not enough. Intuitively, a DPDA reading $a^ib^jc^k$ would have to decide while reading the $b$s whether to compare them with the $a$s or with the $c$s, and it cannot keep both comparisons on one stack.

**Common wrong answer.** "Context-free languages are closed under union, so DCFLs are too." DCFLs are a smaller class; closure of the larger class says nothing about the smaller one.
:::

:::question Left factoring an if-then-else grammar {#l23-q-left-factor}
The grammar $S \to iEtS \mid iEtSeS \mid a$, $E \to b$ describes "if $E$ then $S$" and "if $E$ then $S$ else $S$". Left factor it, and derive $ibtaea$ in the new grammar.
:::

:::solution
**Given.** $S \to iEtS \mid iEtSeS \mid a$ and $E \to b$.

**Find.** A left factored grammar, and a derivation of $ibtaea$ in it.

**Method.** For $A \to \alpha\beta_1 \mid \alpha\beta_2$ with $\alpha \ne \varepsilon$, write $A \to \alpha A'$ and $A' \to \beta_1 \mid \beta_2$; rules without the common start stay.

1. **The common start.** The first two rules of $S$ share $\alpha = iEtS$. After it, the first has $\beta_1 = \varepsilon$ and the second $\beta_2 = eS$.
2. **The new rules.** $S \to iEtSS' \mid a$, $S' \to \varepsilon \mid eS$, $E \to b$. The rule $S \to a$ does not start with $iEtS$, so it stays.
3. **Derivation of $ibtaea$.** $S \Rightarrow iEtSS' \Rightarrow ibtSS' \Rightarrow ibtaS' \Rightarrow ibtaeS \Rightarrow ibtaea$.

**Check.** In the old grammar the same string is $S \Rightarrow iEtSeS \Rightarrow ibtSeS \Rightarrow ibtaeS \Rightarrow ibtaea$; both derivations end in $ibtaea$. With $S$ on top and $i$ next, the new grammar has one rule, $S \to iEtSS'$; the choice moved to $S'$, made when the next symbol is $e$ or not.

**Answer.** **$S \to iEtSS' \mid a$, $S' \to eS \mid \varepsilon$, $E \to b$**, and $ibtaea$ is derived in 5 steps.
:::

:::question Removing left recursion {#l23-q-left-recursion}
Remove the left recursion from $A \to Aa \mid Ab \mid c \mid d$, give the language of both grammars in words, and derive $cab$ in the new grammar.
:::

:::solution
**Given.** $A \to Aa \mid Ab \mid c \mid d$: two left recursive rules with $\alpha_1 = a$, $\alpha_2 = b$, and two other rules with $\beta_1 = c$, $\beta_2 = d$.

**Find.** The new grammar, the language, and a derivation of $cab$.

**Method.** Replace by $A \to \beta_1A' \mid \beta_2A'$ and $A' \to \alpha_1A' \mid \alpha_2A' \mid \varepsilon$.

1. **The new grammar.** $A \to cA' \mid dA'$, $A' \to aA' \mid bA' \mid \varepsilon$.
2. **The language.** Old grammar: $A$ ends with $c$ or $d$ after adding $a$s and $b$s on the right, so a string is $c$ or $d$ followed by any string of $a$s and $b$s. The new grammar writes the $c$ or $d$ first and then the $a$s and $b$s from left to right: the same strings, $(c + d)(a + b)^*$.
3. **Derivation of $cab$.** $A \Rightarrow cA' \Rightarrow caA' \Rightarrow cabA' \Rightarrow cab$.

**Check.** In the old grammar, $A \Rightarrow Ab \Rightarrow Aab \Rightarrow cab$: three steps, building from the right end. The new derivation builds from the left and needs four steps, one more for $A' \to \varepsilon$. Both reach $cab$.

**Answer.** **$A \to cA' \mid dA'$, $A' \to aA' \mid bA' \mid \varepsilon$**; both grammars generate $(c + d)(a + b)^*$, and $cab$ is derived in 4 steps.
:::

:::question A lookahead parser for a^n b c^n {#l23-q-lookahead}
For the grammar $S \to aSc \mid b$, build the lookahead PDA in the style of $M_1$ and trace it on $aabcc\$$ and on $abcc\$$.
:::

:::solution
**Given.** $S \to aSc \mid b$, generating $\{a^nbc^n \mid n \ge 0\}$; acceptance in $q_\$$ with the input read and the stack empty.

**Find.** The lookahead PDA and its runs on $aabcc\$$ and $abcc\$$.

**Method.** Read the next symbol into $q_a$, $q_b$ or $q_c$; expand $S$ by the rule that starts with that symbol; match a terminal on top with the remembered symbol.

1. **The transitions.** $((p, \varepsilon, \varepsilon), (q, S))$; $((q, x, \varepsilon), (q_x, \varepsilon))$ for $x \in \{a, b, c, \$\}$; $((q_x, \varepsilon, x), (q, \varepsilon))$ for $x \in \{a, b, c\}$; $((q_a, \varepsilon, S), (q_a, aSc))$; $((q_b, \varepsilon, S), (q_b, b))$. With $S$ on top, $a$ next picks $aSc$ and $b$ next picks $b$; $c$ next has no rule, since no string of $S$ starts with $c$.
2. **The run on $aabcc\$$.** Read the first two rows like this. Step 1 pushes $S$. Step 2 reads $a$ into $q_a$.

| Step | State | Unread input | Stack | Rule |
| :- | :- | :- | :- | :- |
| 1 | $q$ | $aabcc\$$ | $S$ | |
| 2 | $q_a$ | $abcc\$$ | $S$ | |
| 3 | $q_a$ | $abcc\$$ | $aSc$ | $S \to aSc$ |
| 4 | $q$ | $abcc\$$ | $Sc$ | match $a$ |
| 5 | $q_a$ | $bcc\$$ | $Sc$ | |
| 6 | $q_a$ | $bcc\$$ | $aScc$ | $S \to aSc$ |
| 7 | $q$ | $bcc\$$ | $Scc$ | match $a$ |
| 8 | $q_b$ | $cc\$$ | $Scc$ | |
| 9 | $q_b$ | $cc\$$ | $bcc$ | $S \to b$ |
| 10 | $q$ | $cc\$$ | $cc$ | match $b$ |
| 11 | $q_c$ | $c\$$ | $cc$ | |
| 12 | $q$ | $c\$$ | $c$ | match $c$ |
| 13 | $q_c$ | $\$$ | $c$ | |
| 14 | $q$ | $\$$ | $\varepsilon$ | match $c$ |
| 15 | $q_\$$ | $\varepsilon$ | $\varepsilon$ | |

Accepted.

3. **The run on $abcc\$$.** Steps 1 to 4 are those of the run on $aabcc\$$ with input $abcc\$$, ending in $(q, bcc\$, Sc)$. Then $(q_b, cc\$, Sc)$, rule $S \to b$ gives $(q_b, cc\$, bc)$, the match gives $(q, cc\$, c)$, reading gives $(q_c, c\$, c)$ and the match gives $(q, c\$, \varepsilon)$. Reading the last $c$ gives $(q_c, \$, \varepsilon)$, and now no $c$ is on the stack to match: no move fits, and the machine stops with $\$$ unread. Rejected.

**Check.** $aabcc$ is $a^2bc^2$, in the language; the rules used, $S \to aSc$, $S \to aSc$, $S \to b$, give $S \Rightarrow aSc \Rightarrow aaScc \Rightarrow aabcc$. $abcc$ has one $a$ and two $c$s, so it is not in the language.

**Answer.** The machine **accepts $aabcc\$$** in 15 steps and **rejects $abcc\$$**, stuck in $q_c$ with an empty stack.
:::

:::question Why one symbol of lookahead fails here {#l23-q-not-enough}
For the grammar $S \to aSA \mid \varepsilon$, $A \to abS \mid c$ of Slide 22, a classmate proposes: "With $S$ on top, use $S \to aSA$ when the next symbol is $a$, and $S \to \varepsilon$ otherwise." Show a string of the grammar on which this rule fails.
:::

:::solution
**Answer.** The rule fails on $aab$. Its only derivation uses $S \to \varepsilon$ for the second $S$ although the next symbol is $a$, so the classmate's parser chooses $S \to aSA$ there and can never finish.

**Why.**

1. The only derivation of $aab$ is $S \Rightarrow aSA \Rightarrow aA \Rightarrow aabS \Rightarrow aab$: the first $S$ uses $aSA$, the second uses $\varepsilon$, and $A$ uses $abS$.
2. When the second $S$ is on top, the first $a$ has been matched and the next symbol is the second $a$, the start of $ab$ from $A$. The classmate's rule sees $a$ and chooses $S \to aSA$.
3. After that the stack holds $aSAA$ and the remaining input is $ab$. The $a$ matches; then an $S$ and two $A$s must produce $b$ alone. But every string of $A$ starts with $a$ or is $c$, so two $A$s cannot give $b$. The parse fails, although $aab$ is in the language.
4. The opposite rule, "use $S \to \varepsilon$ when the next symbol is $a$ at depth 2", fails on $aacc$, whose second $S$ uses $aSA$ with next symbol $a$. So no rule that sees only one next symbol works.

**Common wrong answer.** "Then the language is not a DCFL." The slide says the language is a deterministic CFL; only this way of parsing it, with one symbol of lookahead on this grammar, fails.
:::

:::question Tracing M4 on id+id and on +id {#l23-q-m4}
Trace $M_4$ of Slide 31 on $id + id\$$, giving the rule of $G'$ at each step, and then say where it stops on $+id\$$.
:::

:::solution
**Given.** $M_4$ and the numbered grammar $G'$: 1 $E \to TE'$, 2 $E' \to +TE'$, 3 $E' \to \varepsilon$, 4 $T \to FT'$, 5 $T' \to *FT'$, 6 $T' \to \varepsilon$, 7 $F \to (E)$, 8 $F \to idA$, 9 $A \to \varepsilon$, 10 $A \to (E)$. Rule 2 fires only in $q_+$; rule 3 in $q_)$ or $q_\$$; rule 6 in $q_+$, $q_)$ or $q_\$$; rule 9 in $q_+$, $q_*$, $q_)$ or $q_\$$.

**Find.** The run on $id + id\$$ with its rules, and the stopping point on $+id\$$.

**Method.** Apply the one transition that fits at each step; name the rule of each expansion.

Read the first two rows like this. Step 1 pushes $E$. Step 2 reads $id$ into $q_{id}$.

| Step | State | Unread input | Stack | Why |
| :- | :- | :- | :- | :- |
| 1 | $q$ | $id+id\$$ | $E$ | push $E$ |
| 2 | $q_{id}$ | $+id\$$ | $E$ | read and remember the next symbol |
| 3 | $q_{id}$ | $+id\$$ | $TE'$ | rule 1 |
| 4 | $q_{id}$ | $+id\$$ | $FT'E'$ | rule 4 |
| 5 | $q_{id}$ | $+id\$$ | $idAT'E'$ | rule 8 |
| 6 | $q$ | $+id\$$ | $AT'E'$ | match $id$ |
| 7 | $q_+$ | $id\$$ | $AT'E'$ | read and remember the next symbol |
| 8 | $q_+$ | $id\$$ | $T'E'$ | rule 9 |
| 9 | $q_+$ | $id\$$ | $E'$ | rule 6 |
| 10 | $q_+$ | $id\$$ | $+TE'$ | rule 2 |
| 11 | $q$ | $id\$$ | $TE'$ | match $+$ |
| 12 | $q_{id}$ | $\$$ | $TE'$ | read and remember the next symbol |
| 13 | $q_{id}$ | $\$$ | $FT'E'$ | rule 4 |
| 14 | $q_{id}$ | $\$$ | $idAT'E'$ | rule 8 |
| 15 | $q$ | $\$$ | $AT'E'$ | match $id$ |
| 16 | $q_\$$ | $\varepsilon$ | $AT'E'$ | read and remember the next symbol |
| 17 | $q_\$$ | $\varepsilon$ | $T'E'$ | rule 9 |
| 18 | $q_\$$ | $\varepsilon$ | $E'$ | rule 6 |
| 19 | $q_\$$ | $\varepsilon$ | $\varepsilon$ | rule 3 |

Accepted. On $+id\$$: $(q, +id\$, E)$, then $(q_+, id\$, E)$, rule 1 gives $TE'$ and rule 4 gives $FT'E'$. Now $F$ is on top in $q_+$, and $F$ has moves only in $q_($ and $q_{id}$: no move fits, and $M_4$ stops with $id\$$ unread. Rejected.

**Check.** The rules of the accepted run, in order, are 1, 4, 8, 9, 6, 2, 4, 8, 9, 6, 3: $E \Rightarrow TE' \Rightarrow FT'E' \Rightarrow idAT'E' \Rightarrow idT'E' \Rightarrow idE' \Rightarrow id+TE' \Rightarrow id+FT'E' \Rightarrow id+idAT'E' \Rightarrow id+idT'E' \Rightarrow id+idE' \Rightarrow id+id$, the input. $+id$ starts with $+$, and no string of $G'$ does, so it must be rejected.

**Answer.** $M_4$ **accepts $id + id\$$** with rules 1, 4, 8, 9, 6, 2, 4, 8, 9, 6, 3, and **rejects $+id\$$**, stuck with $F$ on top in $q_+$.
:::

## Practice sheet problems {slides:none} {#l23-practice-sheets}

These problems apply the chapter’s methods to the tutorial sheets and practice banks.

{{fig:l23-t9-3a-dpda}} shows the DPDA for the complement of the matched-count parity language.

:::diagram l23-t9-3a-dpda
The DPDA for the complement of the matched-count parity language.
:::

:::explain
The entering arrow marks start state $q$. Repeated circles bearing one name denote the same state, so an arrow between equal names is a loop. The double circle is final state $f$. Read each edge as input, old top and replacement. Find a missing-phase binary move now pointing to $d$. That state consumes the remaining binary symbols and reaches $f$ on $\#$.
:::

{{fig:l23-t9-3b-dpda}} shows the DPDA for the complement of the strict weighted count comparison.

:::diagram l23-t9-3b-dpda
The DPDA for the complement of the strict weighted count comparison.
:::

:::explain
The entering arrow marks start state $q$. Repeated circles bearing one name denote the same state, so an arrow between equal names is a loop. The double circle is final state $f$. Read each edge as input, old top and replacement. Find the edge on $\#$ from $q$ with top $X$. In this machine that positive balance takes the run to $j$, which rejects.
:::

{{fig:l23-t9-3c-dpda}} shows the DPDA for the complement of the outside-zero matching language.

:::diagram l23-t9-3c-dpda
The DPDA for the complement of the outside-zero matching language.
:::

:::explain
The entering arrow marks start state $e$. Repeated circles bearing one name denote the same state, so an arrow between equal names is a loop. The double circle is final state $f$. Read each edge as input, old top and replacement. Find a missing-phase binary move now pointing to $d$. That state consumes the remaining binary symbols and reaches $f$ on $\#$.
:::

:::question Complement the three Tutorial 9 DPDAs {#l23-q-t9-3}
From Tutorial 9, Question 3. The languages from Question 2 are (a) $\{0^n1^{m+n}1^m\mid m,n\ge0\}$. (b) $\{w\in\{0,1\}^*\mid \#_0(w)<2\#_1(w)\}$. (c) $\{0^n1^m0^n\mid n,m\text{ are arbitrary}\}$, using nonnegative exponents. For each language give a DPDA accepting its complement. Give a state diagram with each edge labelled $a,X/\gamma$, where $a$ is the input or $\varepsilon$, $X$ the old top, and $\gamma$ its replacement.
:::

:::solution
**Given.** The languages from Question 2 are (a) $\{0^n1^{m+n}1^m\mid m,n\ge0\}$. (b) $\{w\in\{0,1\}^*\mid \#_0(w)<2\#_1(w)\}$. (c) $\{0^n1^m0^n\mid n,m\text{ are arbitrary}\}$, using nonnegative exponents.

**Find.** For each language give a DPDA accepting its complement. Give a state diagram with each edge labelled $a,X/\gamma$, where $a$ is the input or $\varepsilon$, $X$ the old top, and $\gamma$ its replacement.

**Method.** Make each machine finish its bookkeeping and give exactly one decision on the end marker. Then reverse the two outcomes.

Use the binary input format $w\#$. A reading failure in a block phase now goes to $d$, which keeps the stack unchanged and reads to the marker. Such a failure means the original machine rejects. At the marker move to $j$ for an original success and to $f$ for an original failure. $f$ is the sole final state. Neither verdict state has outgoing moves. Pending bookkeeping state $u$ in part (b) has its forced empty move before any further input, so it cannot be mistaken for a finished decision. The diagrams give the complete reachable transitions.

**(a) Match then check parity.** {{fig:l23-t9-3a-dpda}} The two runs of 1 are adjacent, so their combined length is $n+2m$. In $q$ stack markers count the leading zeros. In $r$ each matching 1 pops a marker. A first surplus 1 puts the run in $o$ for odd surplus. Further ones toggle $o$ and $e$. In $q$ or $r$ an exposed $Z$ permits an end with zero surplus. In $e$ the positive surplus is even.

Start in $q$ with $011\#$ unread and $Z$ on the stack. After the first move $0, Z / XZ$, the state is $q$, $11\#$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $011\#$ | $Z$ | Start | Initial configuration |
| $q$ | $11\#$ | $XZ$ | $0, Z / XZ$ | Read next symbol, with stack change |
| $r$ | $1\#$ | $Z$ | $1, X / \varepsilon$ | Read next symbol, with stack change |
| $o$ | $\#$ | $Z$ | $1, Z / Z$ | Read next symbol, stack held |
| $f$ | $\varepsilon$ | $Z$ | $\#, Z / Z$ | Read next symbol, stack held |

The run accepts.

Start in $q$ with $0111\#$ unread and $Z$ on the stack. After the first move $0, Z / XZ$, the state is $q$, $111\#$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $0111\#$ | $Z$ | Start | Initial configuration |
| $q$ | $111\#$ | $XZ$ | $0, Z / XZ$ | Read next symbol, with stack change |
| $r$ | $11\#$ | $Z$ | $1, X / \varepsilon$ | Read next symbol, with stack change |
| $o$ | $1\#$ | $Z$ | $1, Z / Z$ | Read next symbol, stack held |
| $e$ | $\#$ | $Z$ | $1, Z / Z$ | Read next symbol, stack held |
| $j$ | $\varepsilon$ | $Z$ | $\#, Z / Z$ | Read next symbol, stack held |

This branch stops without satisfying acceptance.

**(b) Compare zero count with twice the one count.** {{fig:l23-t9-3b-dpda}} Positive balance means $2\#_1(w)-\#_0(w)>0$. Above $Z$, copies of $X$ store positive units and copies of $Y$ store negative units. A 0 subtracts one unit. A 1 adds a unit on its reading move and a second unit on the forced empty-input move from $u$. Addition cancels $Y$ or pushes $X$ and subtraction cancels $X$ or pushes $Y$. The end marker checks for top $X$ once the update has finished.

Start in $q$ with $00\#$ unread and $Z$ on the stack. After the first move $0, Z / YZ$, the state is $q$, $0\#$ remains, and the stack is $YZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $00\#$ | $Z$ | Start | Initial configuration |
| $q$ | $0\#$ | $YZ$ | $0, Z / YZ$ | Read next symbol, with stack change |
| $q$ | $\#$ | $YYZ$ | $0, Y / YY$ | Read next symbol, with stack change |
| $f$ | $\varepsilon$ | $YYZ$ | $\#, Y / Y$ | Read next symbol, stack held |

The run accepts.

Start in $q$ with $0101\#$ unread and $Z$ on the stack. After the first move $0, Z / YZ$, the state is $q$, $101\#$ remains, and the stack is $YZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $0101\#$ | $Z$ | Start | Initial configuration |
| $q$ | $101\#$ | $YZ$ | $0, Z / YZ$ | Read next symbol, with stack change |
| $u$ | $01\#$ | $Z$ | $1, Y / \varepsilon$ | Read next symbol, with stack change |
| $q$ | $01\#$ | $XZ$ | $\varepsilon, Z / XZ$ | Empty move, with stack change |
| $q$ | $1\#$ | $Z$ | $0, X / \varepsilon$ | Read next symbol, with stack change |
| $u$ | $\#$ | $XZ$ | $1, Z / XZ$ | Read next symbol, with stack change |
| $q$ | $\#$ | $XXZ$ | $\varepsilon, X / XX$ | Empty move, with stack change |
| $j$ | $\varepsilon$ | $XXZ$ | $\#, X / X$ | Read next symbol, stack held |

This branch stops without satisfying acceptance.

**(c) Match the outside zeros, including an empty middle.** {{fig:l23-t9-3c-dpda}} In $e,o$ the machine has seen only zeros. It pushes one marker per zero and tracks their parity. If the input ends during that phase, there has been no middle block, so an even count is necessary and sufficient. If a 1 arrives, $r$ skips the middle ones. The first trailing zero starts the pop phase $t$. With a nonempty middle, exposing $Z$ at the end in $r$ or $t$ means the exterior zero counts match. In particular $r$ with $Z$ accepts a word consisting just of ones.

Start in $e$ with $000\#$ unread and $Z$ on the stack. After the first move $0, Z / XZ$, the state is $o$, $00\#$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $e$ | $000\#$ | $Z$ | Start | Initial configuration |
| $o$ | $00\#$ | $XZ$ | $0, Z / XZ$ | Read next symbol, with stack change |
| $e$ | $0\#$ | $XXZ$ | $0, X / XX$ | Read next symbol, with stack change |
| $o$ | $\#$ | $XXXZ$ | $0, X / XX$ | Read next symbol, with stack change |
| $f$ | $\varepsilon$ | $XXXZ$ | $\#, X / X$ | Read next symbol, stack held |

The run accepts.

Start in $e$ with $00100\#$ unread and $Z$ on the stack. After the first move $0, Z / XZ$, the state is $o$, $0100\#$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $e$ | $00100\#$ | $Z$ | Start | Initial configuration |
| $o$ | $0100\#$ | $XZ$ | $0, Z / XZ$ | Read next symbol, with stack change |
| $e$ | $100\#$ | $XXZ$ | $0, X / XX$ | Read next symbol, with stack change |
| $r$ | $00\#$ | $XXZ$ | $1, X / X$ | Read next symbol, stack held |
| $t$ | $0\#$ | $XZ$ | $0, X / \varepsilon$ | Read next symbol, with stack change |
| $t$ | $\#$ | $Z$ | $0, X / \varepsilon$ | Read next symbol, with stack change |
| $j$ | $\varepsilon$ | $Z$ | $\#, Z / Z$ | Read next symbol, stack held |

This branch stops without satisfying acceptance.

**Check.** Compare the decisions with the original predicates.

- (a) The surplus of ones in $011$ is 1, so it enters $f$. For $0111$ it is 2, which goes to $j$.
- (b) The balance in $00$ is negative and the balance in $0101$ is positive. The complement includes the former and excludes the latter. It also includes the zero case.
- (c) With no 1 in $000$, the odd count fails the original. The run on $00100$ has matching outside counts, so the complement excludes it.

**Answer.** Use the three state diagrams. In each machine $f$ is the only accepting state.
:::

:::question One lookahead for words with a center marker {#l23-q-t10-3a}
From Tutorial 10, Question 3a. $S \to aSa \mid bSb \mid c$. Make a deterministic PDA that acts as a top-down parser with one lookahead symbol.
:::

:::solution
**Given.** $S \to aSa \mid bSb \mid c$.

**Find.** Make a deterministic PDA that acts as a top-down parser with one lookahead symbol.

**Method.** Read one token into the state, then expand or match the top of the stack using that cached token.

Start in $q$ with $SZ$ on the stack, top on the left. A state $q_t$ caches the already read token $t$. For each token $t$ and each stack top $X$, the reading row is $(q,t,X)\to(q_t,X)$. The following rows show all the cached-state and end-marker moves. Omitted moves reject. The marker $\#$ is appended once after the input. Accept in $f$ after it has been consumed.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_{a}$ | $\varepsilon$ | $S$ | $q_{a}$ | $aSa$ |
| $q_{b}$ | $\varepsilon$ | $S$ | $q_{b}$ | $bSb$ |
| $q_{c}$ | $\varepsilon$ | $S$ | $q_{c}$ | $c$ |
| $q_{a}$ | $\varepsilon$ | $a$ | $q$ | $\varepsilon$ |
| $q_{b}$ | $\varepsilon$ | $b$ | $q$ | $\varepsilon$ |
| $q_{c}$ | $\varepsilon$ | $c$ | $q$ | $\varepsilon$ |
| $q$ | $\#$ | $Z$ | $f$ | $Z$ |

The first letter of each right side selects a unique rule when the top is $S$. The terminal $c$ ends the wrapping phase, leaving required matching letters on the stack. A cached-state move never reads another token. If the top matches the cached terminal, it pops the top and restores $q$. Otherwise the top must have a matching production in the table. Grammar variables and terminals are disjoint, so the two possibilities cannot compete.

Start in $q$ with $aca\#$ unread and $SZ$ on the stack. After the first move $a, S / S$, the state is $q_{a}$, $ca\#$ remains, and the stack is $SZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $aca\#$ | $SZ$ | Start | Initial configuration |
| $q_{a}$ | $ca\#$ | $SZ$ | $a, S / S$ | Read next symbol, stack held |
| $q_{a}$ | $ca\#$ | $aSaZ$ | $\varepsilon, S / aSa$ | Empty move, with stack change |
| $q$ | $ca\#$ | $SaZ$ | $\varepsilon, a / \varepsilon$ | Empty move, with stack change |
| $q_{c}$ | $a\#$ | $SaZ$ | $c, S / S$ | Read next symbol, stack held |
| $q_{c}$ | $a\#$ | $caZ$ | $\varepsilon, S / c$ | Empty move, with stack change |
| $q$ | $a\#$ | $aZ$ | $\varepsilon, c / \varepsilon$ | Empty move, with stack change |
| $q_{a}$ | $\#$ | $aZ$ | $a, a / a$ | Read next symbol, stack held |
| $q$ | $\#$ | $Z$ | $\varepsilon, a / \varepsilon$ | Empty move, with stack change |
| $f$ | $\varepsilon$ | $Z$ | $\#, Z / Z$ | Read next symbol, stack held |

The run accepts.

Start in $q$ with $acb\#$ unread and $SZ$ on the stack. After the first move $a, S / S$, the state is $q_{a}$, $cb\#$ remains, and the stack is $SZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $acb\#$ | $SZ$ | Start | Initial configuration |
| $q_{a}$ | $cb\#$ | $SZ$ | $a, S / S$ | Read next symbol, stack held |
| $q_{a}$ | $cb\#$ | $aSaZ$ | $\varepsilon, S / aSa$ | Empty move, with stack change |
| $q$ | $cb\#$ | $SaZ$ | $\varepsilon, a / \varepsilon$ | Empty move, with stack change |
| $q_{c}$ | $b\#$ | $SaZ$ | $c, S / S$ | Read next symbol, stack held |
| $q_{c}$ | $b\#$ | $caZ$ | $\varepsilon, S / c$ | Empty move, with stack change |
| $q$ | $b\#$ | $aZ$ | $\varepsilon, c / \varepsilon$ | Empty move, with stack change |
| $q_{b}$ | $\#$ | $aZ$ | $b, a / a$ | Read next symbol, stack held |

This branch stops without satisfying acceptance.

**Check.** The leftmost derivation $S\Rightarrow aSa\Rightarrow aca$ confirms the accepted trace. The word $acb$ has different letters on the two sides of $c$. Wrapping always adds an identical pair, so the trace must fail.

**Answer.** Use the displayed transitions as a deterministic one-lookahead parser.
:::

:::question One lookahead for a parenthesized grammar {#l23-q-t10-3b}
From Tutorial 10, Question 3b. $S \to F \mid (S+F)$, $F \to a$. Make a deterministic PDA that acts as a top-down parser with one lookahead symbol.
:::

:::solution
**Given.** $S \to F \mid (S+F)$, $F \to a$.

**Find.** Make a deterministic PDA that acts as a top-down parser with one lookahead symbol.

**Method.** Read one token into the state, then expand or match the top of the stack using that cached token.

Start in $q$ with $SZ$ on the stack, top on the left. A state $q_t$ caches the already read token $t$. For each token $t$ and each stack top $X$, the reading row is $(q,t,X)\to(q_t,X)$. The following rows show all the cached-state and end-marker moves. Omitted moves reject. The marker $\#$ is appended once after the input. Accept in $f$ after it has been consumed.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_{a}$ | $\varepsilon$ | $S$ | $q_{a}$ | $F$ |
| $q_{(}$ | $\varepsilon$ | $S$ | $q_{(}$ | $(S+F)$ |
| $q_{a}$ | $\varepsilon$ | $F$ | $q_{a}$ | $a$ |
| $q_{a}$ | $\varepsilon$ | $a$ | $q$ | $\varepsilon$ |
| $q_{(}$ | $\varepsilon$ | $($ | $q$ | $\varepsilon$ |
| $q_{+}$ | $\varepsilon$ | $+$ | $q$ | $\varepsilon$ |
| $q_{)}$ | $\varepsilon$ | $)$ | $q$ | $\varepsilon$ |
| $q$ | $\#$ | $Z$ | $f$ | $Z$ |

If the top is $S$, lookahead $a$ chooses $F$, and lookahead opening parenthesis chooses $(S+F)$. If the top is $F$, only $a$ chooses a rule. A cached-state move never reads another token. If the top matches the cached terminal, it pops the top and restores $q$. Otherwise the top must have a matching production in the table. Grammar variables and terminals are disjoint, so the two possibilities cannot compete.

Start in $q$ with $(a+a)\#$ unread and $SZ$ on the stack. After the first move $(, S / S$, the state is $q_{(}$, $a+a)\#$ remains, and the stack is $SZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $(a+a)\#$ | $SZ$ | Start | Initial configuration |
| $q_{(}$ | $a+a)\#$ | $SZ$ | $(, S / S$ | Read next symbol, stack held |
| $q_{(}$ | $a+a)\#$ | $(S+F)Z$ | $\varepsilon, S / (S+F)$ | Empty move, with stack change |
| $q$ | $a+a)\#$ | $S+F)Z$ | $\varepsilon, ( / \varepsilon$ | Empty move, with stack change |
| $q_{a}$ | $+a)\#$ | $S+F)Z$ | $a, S / S$ | Read next symbol, stack held |
| $q_{a}$ | $+a)\#$ | $F+F)Z$ | $\varepsilon, S / F$ | Empty move, with stack change |
| $q_{a}$ | $+a)\#$ | $a+F)Z$ | $\varepsilon, F / a$ | Empty move, with stack change |
| $q$ | $+a)\#$ | $+F)Z$ | $\varepsilon, a / \varepsilon$ | Empty move, with stack change |
| $q_{+}$ | $a)\#$ | $+F)Z$ | $+, + / +$ | Read next symbol, stack held |
| $q$ | $a)\#$ | $F)Z$ | $\varepsilon, + / \varepsilon$ | Empty move, with stack change |
| $q_{a}$ | $)\#$ | $F)Z$ | $a, F / F$ | Read next symbol, stack held |
| $q_{a}$ | $)\#$ | $a)Z$ | $\varepsilon, F / a$ | Empty move, with stack change |
| $q$ | $)\#$ | $)Z$ | $\varepsilon, a / \varepsilon$ | Empty move, with stack change |
| $q_{)}$ | $\#$ | $)Z$ | $), ) / )$ | Read next symbol, stack held |
| $q$ | $\#$ | $Z$ | $\varepsilon, ) / \varepsilon$ | Empty move, with stack change |
| $f$ | $\varepsilon$ | $Z$ | $\#, Z / Z$ | Read next symbol, stack held |

The run accepts.

Start in $q$ with $(a+)\#$ unread and $SZ$ on the stack. After the first move $(, S / S$, the state is $q_{(}$, $a+)\#$ remains, and the stack is $SZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $(a+)\#$ | $SZ$ | Start | Initial configuration |
| $q_{(}$ | $a+)\#$ | $SZ$ | $(, S / S$ | Read next symbol, stack held |
| $q_{(}$ | $a+)\#$ | $(S+F)Z$ | $\varepsilon, S / (S+F)$ | Empty move, with stack change |
| $q$ | $a+)\#$ | $S+F)Z$ | $\varepsilon, ( / \varepsilon$ | Empty move, with stack change |
| $q_{a}$ | $+)\#$ | $S+F)Z$ | $a, S / S$ | Read next symbol, stack held |
| $q_{a}$ | $+)\#$ | $F+F)Z$ | $\varepsilon, S / F$ | Empty move, with stack change |
| $q_{a}$ | $+)\#$ | $a+F)Z$ | $\varepsilon, F / a$ | Empty move, with stack change |
| $q$ | $+)\#$ | $+F)Z$ | $\varepsilon, a / \varepsilon$ | Empty move, with stack change |
| $q_{+}$ | $)\#$ | $+F)Z$ | $+, + / +$ | Read next symbol, stack held |
| $q$ | $)\#$ | $F)Z$ | $\varepsilon, + / \varepsilon$ | Empty move, with stack change |
| $q_{)}$ | $\#$ | $F)Z$ | $), F / F$ | Read next symbol, stack held |

This branch stops without satisfying acceptance.

**Check.** The derivation $S\Rightarrow(S+F)\Rightarrow(F+F)\Rightarrow(a+F)\Rightarrow(a+a)$ confirms the positive trace. The rejected form leaves an empty right operand, while the rightmost $F$ always yields $a$.

**Answer.** Use the displayed transitions as a deterministic one-lookahead parser.
:::

## Quick Revision: DCFLs and Parsing {slides:none} {#l23-rev-dcfl}

:::recap Closure of DCFLs {#l23-rev-closure}
| Operation | DCFLs closed? | Where |
| :- | :- | :- |
| complement | ==yes== | [Complement](#l23-complement) |
| union, intersection, star | ==no== | [Operations](#l23-dcfl-closure) |
| concatenation | ==no==, by $0^* \cdot (0L_1 \cup L_2)$ | [Concatenation](#l23-concatenation) |

- To complement a DPDA, send every ==dead end== to a new state $R$, let $R$ ==empty the stack and read the rest==, and accept only in ==$R$ and $R'$==. [Example](#l23-complement-example)
- Slide 17 wrongly makes ==$q_3$== accepting, which accepts $0001\#$ in both machines. [Example](#l23-complement-example)
:::

:::recap Parsing {#l23-rev-parsing}
- A lookahead PDA ==reads the next symbol into its state== and then expands the variable on top by the rule that symbol picks. [Lookahead](#l23-lookahead)
- The L23 machines accept in a final state with ==the input read and the stack empty==. [Parsing](#l23-parsing)
- Left factoring: $A \to \alpha\beta_1 \mid \alpha\beta_2$ becomes ==$A \to \alpha A'$, $A' \to \beta_1 \mid \beta_2$==. [Left factoring](#l23-left-factoring)
- Left recursion: $A \to A\alpha \mid \beta$ becomes ==$A \to \beta A'$, $A' \to \alpha A' \mid \varepsilon$==. [Left recursion](#l23-left-recursion)
- On $id * (id)\$$, $M_4$ uses rules ==1, 4, 8, 9, 5, 7, 1, 4, 8, 9, 6, 3, 6, 3==, the leftmost derivation. [Trace](#l23-m4-trace)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| dead end | dead ends | #l23-dead-ends | A triple (state, next input symbol, stack top) from which a DPDA can never read that input symbol: it has no move, or only endless ε moves. |
| parser | parsers | #l23-parsing | An algorithm that decides whether a string is generated by a grammar and, if so, builds its parse tree. |
| top down parser | top down parsing | #l23-parsing | A parser that builds the leftmost derivation from the start variable downwards, one rule per expansion. |
| lookahead | look ahead; look-ahead | #l23-lookahead | Reading the next input symbol before choosing which rule to apply to the variable on top of the stack. |
| left factoring | | #l23-left-factoring | Rewriting $A \to \alpha\beta_1 \mid \alpha\beta_2$ as $A \to \alpha A'$, $A' \to \beta_1 \mid \beta_2$, so a common start is read before the choice. |
| left recursive | left recursion | #l23-left-recursion | A rule $A \to A\alpha$ whose right side starts with its own left side; it makes a top down parser loop. |
| Union | | | hide |
| Kleene star | | | hide |
| A DPDA can stop early | | | hide |
| Send every dead end to a new state $R$ | | | hide |
:::
