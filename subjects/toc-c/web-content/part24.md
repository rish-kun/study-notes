# Closure of Decidable and Recognizable Languages {slides:DC2-1} {#dc2-closure-of-decidable-and-recognizable-la}

Suppose you already have a machine for one language and a machine for another. Can you build, without starting from scratch, a machine for the strings in either language, or in both? This chapter answers that question for the two classes of [part 20](#tm1-recognizable-decidable): the decidable languages and the Turing recognizable languages. The answer is often yes, but the way you combine the machines depends on whether they are sure to stop. The chapter ends with the theorem that ties the two classes together. A language is decidable exactly when it and its complement are both Turing recognizable.

## Union of Decidable Languages {slides:DC2-2} {#dc2-union-decidable}

Take two languages that halting machines decide, and ask for a machine for their union. Each machine always stops with a yes or a no, so the simplest plan works: ask one, then ask the other.

A class of languages is **closed under** an operation when the operation, applied to languages of the class, always gives a language of the class. "Decidable languages are closed under union" means: if $L_1$ and $L_2$ are decidable, so is $L_1 \cup L_2$, the set of strings in $L_1$ or in $L_2$ or in both.

[Slide DC2-2](#slide:DC2-2) proves it by building the machine. $M_1$ and $M_2$ are halting TMs (machines that accept or reject every input, never loop) with $L(M_1) = L_1$ and $L(M_2) = L_2$. The new machine $M$ works like this. The slide writes: **Given an input x, simulate $M_1$ on x. If $M_1$ accepts then accept, else simulate $M_2$ on x. If $M_2$ accepts then accept else reject.**

"Simulate $M_1$ on $x$" means that $M$ carries out the steps of $M_1$ on its own tape, as the [universal TM](#dc1-universal-tm) does, and watches for $M_1$'s answer.

Here is a small case. Let $L_1$ be the strings over $\{0, 1\}$ that start with 0, and $L_2$ the strings that end with 1. Both are decidable: a machine reads one end of the input and stops. On $x = 11$, $M_1$ reads the first symbol, a 1, and rejects; so $M$ runs $M_2$, which reads the last symbol, a 1, and accepts. So $M$ accepts $11$, and indeed $11 \in L_2$. On $x = 10$, $M_1$ rejects and then $M_2$ rejects, so $M$ rejects, and $10$ is in neither language.

Why is $M$ itself a halting TM? $M_1$ stops on every input, so $M$ always gets past its first step. $M_2$ stops on every input too, so $M$ always reaches an answer. And $M$ accepts exactly when $M_1$ or $M_2$ accepts, so $L(M) = L_1 \cup L_2$, as the slide concludes. A halting TM decides $L_1 \cup L_2$, so the union is decidable.

## Union of Turing Recognizable Languages {slides:DC2-3} {#dc2-union-recognizable}

Now drop the promise that the machines stop. [Slide DC2-3](#slide:DC2-3) takes two Turing recognizable languages $L_1$ and $L_2$, with TMs $M_1$ and $M_2$ such that $L(M_1) = L_1$ and $L(M_2) = L_2$. The slide writes: **for strings that do not belong to these languages, the corresponding machines may not even halt.** A recognizer must accept every string of its language, but on any other string it may reject or loop.

So the machine of DC2-2 breaks. The slide writes: **The previous design of machine will not work because we can have a scenario where $M_2$ accepts x but $M_1$ loops forever.** Take such an $x$: it is in $L_2$, so it is in $L_1 \cup L_2$. But $M$ starts by simulating $M_1$, which never stops, so $M$ never gets to ask $M_2$ and never accepts $x$. Then $L(M)$ misses $x$, and $M$ does not recognize the union.

:::keyidea Take turns
When a machine may loop, never wait for it to finish before asking the other one. Give each machine one step in turn, so that whichever one accepts, the combined machine sees it.
:::

### Running Two Machines in Parallel {slides:DC2-4} {#dc2-parallel}

[Slide DC2-4](#slide:DC2-4) builds the machine that takes turns. The slide writes: **Design of Machine M: Simultaneously simulate $M_1$ and $M_2$ on input x.** It then says what "simultaneously" means: $M$ executes one step of $M_1$, then one step of $M_2$, then again one step of $M_1$, and so on. These notes call this running the two machines **in parallel**; some books call it dovetailing. $M$ needs to remember two configurations, one for each machine, which is easy with two tapes, as on [multitape machines](#tm3-multitape).

The slide gives the rules for when $M$ stops:

- If either $M_1$ or $M_2$ accepts $x$, $M$ accepts.
- If both reject, $M$ rejects.
- If one machine rejects and the other loops, $M$ loops too.

After one machine rejects, $M$ simply goes on with the other alone, because that one may still accept. So $L(M) = L_1 \cup L_2$. A string in either language is accepted by one of the two machines after finitely many of its own steps, and $M$ reaches that step. $M$ is a recognizer, not a decider, because it may loop. That is allowed for a Turing recognizable language.

{{fig:dc2-union-machines}} sets the two designs side by side.

:::diagram dc2-union-machines
Two ways to combine $M_1$ and $M_2$ for a union: one after the other, which needs halting machines (left), and in parallel, one step each in turn, which works for recognizers (right).
:::

:::explain
The left panel runs $M_1$ to its end and only then starts $M_2$: the red arrow marks where $M$ is stuck if $M_1$ loops. The right panel shows the two machines as two lanes. The numbered steps alternate between the lanes, so both machines move forward even when one of them never stops. Find the step number at which $M_2$ makes its third step.
:::

Here is the case that broke DC2-2's machine, run with steps counted.

**Given.** An input $x$ on which $M_1$ loops and $M_2$ accepts at its own step 3.

**Find.** Whether $M$ accepts $x$, and after how many simulated steps.

**Method.** $M$ alternates: its odd steps are steps of $M_1$, its even steps are steps of $M_2$. It stops when a rule of DC2-4 fires.

The first row: $M$'s step 1 is $M_1$'s step 1, and $M_1$ does not stop. The second row: $M$'s step 2 is $M_2$'s step 1, and $M_2$ does not stop either.

| Step of $M$ | Machine | Its own step | Why |
| :- | :- | :- | :- |
| 1 | $M_1$ | 1 | runs on |
| 2 | $M_2$ | 1 | runs on |
| 3 | $M_1$ | 2 | runs on |
| 4 | $M_2$ | 2 | runs on |
| 5 | $M_1$ | 3 | runs on |
| 6 | $M_2$ | 3 | accepts, so $M$ accepts |

So **$M$ accepts $x$ after 6 simulated steps**, even though $M_1$ never stops.

**Check.** $M_2$'s step $k$ is $M$'s step $2k$, because each pair of steps of $M$ holds one step of each machine. For $k = 3$ that gives $2 \times 3 = 6$, the step in the last row.

:::pitfall Mistakes with the union machines
- **Using the one-after-the-other machine for recognizers.** It is tempting because it is shorter. It fails exactly on a string that $M_1$ loops on and $M_2$ accepts, as in the 6-step run, where it would never reach $M_2$.
- **Stopping when one machine rejects.** If $M_1$ rejects $x$, $x$ may still be in $L_2$. $M$ must go on with $M_2$; it rejects only when both have rejected.
:::

## Concatenation of Turing Recognizable Languages {slides:DC2-5} {#dc2-concatenation}

Joining two languages end to end gives a new kind of problem. The machine is given one string and must find where the first part ends. The **concatenation** $L_1 \cdot L_2$ is the set of strings $x_1x_2$ with $x_1 \in L_1$ and $x_2 \in L_2$. The machine is given $x$ in one piece and does not know where $x_1$ ends and $x_2$ begins.

:::keyidea Guess the cut
Guess where to cut $x$ into two parts, then check the first part with $M_1$ and the second with $M_2$. A nondeterministic machine can make every guess at once, on different branches.
:::

[Slide DC2-5](#slide:DC2-5) uses a [nondeterministic TM](#tm3-ntm) $M$. On input $x$ it does this:

1. Nondeterministically partition $x = x_1x_2$: each branch picks one place to cut.
2. Simulate $M_1$ on $x_1$. If $M_1$ rejects, then reject.
3. If $M_1$ accepts, simulate $M_2$ on $x_2$. If $M_2$ accepts then accept, else reject.

So $L(M) = L_1 \cdot L_2$, as the slide concludes. A nondeterministic machine accepts when some branch accepts. So "reject" in steps 2 and 3 ends only that one branch. A branch on which $M_1$ or $M_2$ loops just runs forever without stopping the others. A string of length $n$ has $n + 1$ places to cut: before the first symbol, between two symbols, or after the last.

{{fig:dc2-concat-split}} draws the branches for one input.

:::diagram dc2-concat-split
The nondeterministic machine for $L_1 \cdot L_2$ on $x = 0111$, with $L_1 = \{0^n1^n \mid n \ge 1\}$ and $L_2 = \{1\}^+$: one branch per cut, five in all, and the one branch that accepts.
:::

:::explain
The root is the start of the run, and each of the five arrows below it is one guess of where to cut $0111$. Under each branch, read $x_1$ and $x_2$ and then the outcome: red where $M_1$ or $M_2$ fails, green where both accept. Find the branch that cuts after the second symbol and check that $01 \in L_1$ and $11 \in L_2$.
:::

**Given.** $L_1 = \{0^n1^n \mid n \ge 1\}$ and $L_2 = \{1\}^+$, the strings of one or more 1s, with recognizers $M_1$ and $M_2$ that reject the strings outside their language. The input is $x = 0111$.

**Find.** The outcome of each branch, and whether $M$ accepts $0111$.

**Method.** List every cut of $x$; on each branch run $M_1$ on $x_1$ and, if it accepts, $M_2$ on $x_2$.

The first row cuts before the first symbol: $x_1$ is the empty string, which is not in $L_1$ because $n \ge 1$, so $M_1$ rejects and the branch rejects. The second row cuts after the first symbol: $x_1 = 0$ has one 0 and no 1, so $M_1$ rejects.

| Branch | $x_1$ | $x_2$ | $M_1$ on $x_1$ | $M_2$ on $x_2$ | Branch result |
| :- | :- | :- | :- | :- | :- |
| 1 | empty | $0111$ | rejects | not run | reject |
| 2 | $0$ | $111$ | rejects | not run | reject |
| 3 | $01$ | $11$ | accepts ($n = 1$) | accepts | **accept** |
| 4 | $011$ | $1$ | rejects (one 0, two 1s) | not run | reject |
| 5 | $0111$ | empty | rejects (one 0, three 1s) | not run | reject |

Branch 3 accepts, so **$M$ accepts $0111$**.

**Check.** Write the string the other way round: $0111 = 01 \cdot 11$, with $01 = 0^11^1 \in L_1$ and $11 \in L_2$, so $0111 \in L_1 \cdot L_2$. The table has $4 + 1 = 5$ rows, one per cut of a string of length 4.

The slide stops at a nondeterministic machine. That is enough, because every nondeterministic TM has an [equivalent deterministic TM](#tm3-ntm-equivalence), so $L_1 \cdot L_2$ is Turing recognizable.

## Intersection of Turing Recognizable Languages {slides:DC2-6} {#dc2-intersection}

For the intersection $L_1 \cap L_2$, the strings in both languages, the machine must hear "yes" from both. Here a loop does no harm, as the steps below show.

[Slide DC2-6](#slide:DC2-6) takes recognizers $M_1$ and $M_2$ for $L_1$ and $L_2$. The machine $M$ on input $x$:

1. Simulate $M_1$ on $x$. If $M_1$ rejects, then reject.
2. If $M_1$ accepts, simulate $M_2$ on $x$. If $M_2$ accepts then accept, else reject.

So $L(M) = L_1 \cap L_2$. Why can the machines be run one after the other here? If $M_1$ loops on $x$, then $x \notin L_1$, so $x$ is not in the intersection, and $M$ is allowed not to accept it. The same holds when $M_2$ loops. A string in both languages makes $M_1$ accept and then $M_2$ accept, both after finitely many steps.

When $M_1$ and $M_2$ are halting TMs, this same $M$ is a halting TM as well, because each of its two stages stops. So the decidable languages are closed under intersection too. That last remark is an addition; the slide treats only recognizable languages.

## Complement of Decidable Languages {slides:DC2-7} {#dc2-complement-decidable}

The **complement** of $L$ is the set of all strings over the same alphabet that are not in $L$. These notes write it $\overline{L}$; the slides write L\` (L with a backquote), and they name the machine for it M\`, written $M'$ here. To decide $\overline{L}$ you just need the opposite answer.

[Slide DC2-7](#slide:DC2-7) assumes that $L$ is decidable via a halting TM $M$. The machine $M'$, on input $x$, simulates $M$ on $x$. The slide writes: **If M accepts then reject else accept.** So $L(M') = \overline{L}$, and $M'$ halts whenever $M$ does, which is always. So the decidable languages are closed under complement.

For example, let $M$ decide the strings over $\{0, 1\}$ that start with 0. On $x = 10$, $M$ rejects, so $M'$ accepts, and $10$ is indeed in the complement: it does not start with 0.

Here the promise that $M$ halts is what makes "else accept" work. If $M$ were only a recognizer and looped on some $x \notin L$, then $M'$ would wait forever and never reach "else accept", although $x \in \overline{L}$. So this machine gives nothing for recognizable languages, and the next slide says that in general no machine can do it.

## Complement of Turing Recognizable Languages {slides:DC2-8} {#dc2-complement-recognizable}

[Slide DC2-8](#slide:DC2-8) makes two statements. The first: **Turing recognizable languages are not closed under complement operation.** There is a Turing recognizable language whose complement is not Turing recognizable. The slide does not give the example. It is $A_{TM}$, the language of pairs $\langle M, w \rangle$ where $M$ accepts $w$. [Part 25](#ud1-atm-undecidable) shows that $A_{TM}$ is Turing recognizable but $\overline{A_{TM}}$ is not, and it uses the complement theorem below to do so.

### The Complement Theorem {slides:DC2-8} {#dc2-complement-theorem}

A recognizer for $L$ says "yes" for the strings in $L$ but may say nothing for the others. A recognizer for $\overline{L}$ says "yes" for exactly those others. Each one covers the silence of the other.

:::keyidea Two recognizers make a decider
Run a recognizer for $L$ and a recognizer for $\overline{L}$ in parallel. Every string is in one of the two languages, so one of the machines accepts it. Which machine accepts tells you whether the string is in $L$.
:::

The second statement of DC2-8 is the theorem. The slide writes: **Theorem: A language L is decidable if both L and L\` are Turing recognizable.** The proof on [DC2-9](#slide:DC2-9) shows both directions, so the theorem is really "if and only if". This is the form these notes use:

:::formula The complement theorem {#dc2-complement-theorem-box}
$L$ is decidable $\iff$ both $L$ and $\overline{L}$ are Turing recognizable.
:::

The slide's "if" is an erratum: [Slide DC2-8](#slide:DC2-8) states one direction, while [Slide DC2-9](#slide:DC2-9) proves both, and both are true.

{slides:DC2-9}

[Slide DC2-9](#slide:DC2-9), headed "Proof Idea", proves the two directions.

**Only if: decidable gives two recognizers.** If $L$ is decidable, then $L$ is Turing recognizable, because a halting TM is a TM. Decidable languages are closed under complement ([DC2-7](#slide:DC2-7)), so $\overline{L}$ is decidable too, and so Turing recognizable.

**If: two recognizers give a decider.** Suppose $L$ is Turing recognizable via a TM $M$, and $\overline{L}$ via a TM $M'$. The slide writes "L is Turing recognizable via a TM M\`", with $L$ where $\overline{L}$ is meant; that is a slip, corrected here. The new machine $D$ does this. The slide writes: **Given an input x, simulate x on both the machines M and M\` simultaneously.** That is, $D$ runs $M$ and $M'$ on $x$ in parallel, one step each in turn, as on [DC2-4](#dc2-parallel).

- If $M$ accepts, $D$ accepts.
- If $M'$ accepts, $D$ rejects.

Why does $D$ always stop? The slide writes: **since the string x either belongs to L\` or L therefore one of the two machines must accept x.** If $x \in L$, $M$ accepts it after finitely many steps; if $x \in \overline{L}$, $M'$ does. In parallel, $D$ reaches that step. And both cannot accept, because no string is in $L$ and in $\overline{L}$ at once. So $D$ halts on every input, accepts exactly the strings of $L$, and decides $L$.

{{fig:dc2-complement-parallel}} draws the machine $D$.

:::diagram dc2-complement-parallel
The decider $D$ of DC2-9: the recognizers $M$ for $L$ and $M'$ for $\overline{L}$ run in parallel on $x$; an accept by $M$ means accept, an accept by $M'$ means reject.
:::

:::explain
The input $x$ enters on the left and is given to both machines, which take turns step by step. Follow the green path: $M$ accepts, so $D$ accepts. Follow the red path: $M'$ accepts, so $D$ rejects. The dashed lines are loops, which are allowed for each machine on the strings that are not in its language. Find the one combination of outcomes that the drawing marks as impossible, and say why.
:::

**Given.** A recognizer $M$ for $L$ and a recognizer $M'$ for $\overline{L}$. On a string $x$, $M$ loops and $M'$ accepts at its own step 4.

**Find.** What $D$ answers and after how many simulated steps.

**Method.** $D$'s odd steps are steps of $M$ and its even steps are steps of $M'$; it stops when either machine accepts.

The first row: $D$'s step 1 is $M$'s step 1, and $M$ runs on. The second row: $D$'s step 2 is $M'$'s step 1, and $M'$ runs on.

| Step of $D$ | Machine | Its own step | Why |
| :- | :- | :- | :- |
| 1 | $M$ | 1 | runs on |
| 2 | $M'$ | 1 | runs on |
| 3 | $M$ | 2 | runs on |
| 4 | $M'$ | 2 | runs on |
| 5 | $M$ | 3 | runs on |
| 6 | $M'$ | 3 | runs on |
| 7 | $M$ | 4 | runs on |
| 8 | $M'$ | 4 | accepts, so $D$ rejects |

So **$D$ rejects $x$ after 8 simulated steps**: $x \notin L$.

**Check.** $M'$'s step $k$ is $D$'s step $2k$, so its step 4 is $D$'s step $2 \times 4 = 8$. And $M$ looping on $x$ fits: $x \notin L$, so $M$ is allowed never to accept it.

The theorem places every language in a picture with three overlapping classes, drawn in {{fig:dc2-class-picture}}. A language whose complement is Turing recognizable is called **co-Turing-recognizable** (the name is an addition; the slides do not use it). The theorem says that the decidable languages are exactly the languages that are both Turing recognizable and co-Turing-recognizable.

:::diagram dc2-class-picture
The decidable languages are exactly the overlap of the Turing recognizable and the co-Turing-recognizable languages; $A_{TM}$ lies in one class only and $\overline{A_{TM}}$ in the other only.
:::

:::explain
The blue oval holds the Turing recognizable languages and the amber oval the co-Turing-recognizable ones. Their overlap, in green, is the decidable languages, as the complement theorem says; it holds two examples, $\{a^nb^nc^n\}$ and $A_{DFA}$ from [part 23](#dc1-decidable-languages). $A_{TM}$ sits in the blue part outside the overlap, and its complement in the amber part outside it. Find where a language goes whose complement is decidable, and use the closure of decidable languages under complement to explain it.
:::

A consequence that later parts use: if $L$ is Turing recognizable but not decidable, then $\overline{L}$ is not Turing recognizable. Otherwise both would be recognizable, and the theorem would make $L$ decidable.

:::pitfall Mistakes with complements
- **Building $M'$ for a recognizer by swapping accept and reject.** It is tempting because it works for deciders. On a string where $M$ loops, the swapped machine loops too, so it never accepts that string although the string is in $\overline{L}$.
- **Running $M$ to the end and then $M'$.** It is tempting because the union of decidable languages works that way. If $x \notin L$ and $M$ loops on it, $D$ never reaches $M'$, and $D$ is not a decider.
:::

## Questions on Closure {slides:DC2-2} {#dc2-closure-questions}

These questions use the machines of this chapter; each one needs a machine or a count of steps written out.

:::question Concatenation of decidable languages {#dc2-q-decidable-concat}
Let $L_1 = \{0\}^+$, the strings of one or more 0s, and $L_2 = \{1\}^+$, both over $\{0, 1\}$ and both decidable.

- **(a)** Show that the decidable languages are closed under concatenation by describing a halting TM for $L_1 \cdot L_2$ that uses no nondeterminism.
- **(b)** Run your machine on $0011$ and on $010$, listing every cut it tries.
:::

:::solution
**Given.** Halting TMs $M_1$ and $M_2$ that decide $L_1 = \{0\}^+$ and $L_2 = \{1\}^+$. Inputs $0011$ and $010$.

**Find.** (a) A deterministic halting TM for $L_1 \cdot L_2$. (b) Its run on $0011$ and on $010$.

**Method.** Try the $n + 1$ cuts of an input of length $n$ one after another; on each, run $M_1$ on $x_1$ and, if it accepts, $M_2$ on $x_2$.

**(a) The machine.** $M$ on input $x$ of length $n$:

1. For each cut $k = 0, 1, \dots, n$, let $x_1$ be the first $k$ symbols and $x_2$ the rest.
2. Run $M_1$ on $x_1$. If it accepts, run $M_2$ on $x_2$. If that accepts too, accept.
3. If no cut has led to accept, reject.

$M_1$ and $M_2$ halt on every input, so each cut takes finitely many steps. There are $n + 1$ cuts, so $M$ halts. It accepts exactly when some cut has $x_1 \in L_1$ and $x_2 \in L_2$, so $L(M) = L_1 \cdot L_2$, and $M$ is a halting TM.

**(b) The two runs.** On $0011$, the first row is the cut $k = 0$: $x_1$ is empty, which has no 0, so $M_1$ rejects. The second row is $k = 1$: $x_1 = 0 \in L_1$, so $M_1$ accepts, but $x_2 = 011$ contains a 0, so $M_2$ rejects.

| Cut $k$ | $x_1$ | $x_2$ | $M_1$ | $M_2$ | Why |
| :- | :- | :- | :- | :- | :- |
| 0 | empty | $0011$ | rejects | not run | $x_1$ has no 0: next cut |
| 1 | $0$ | $011$ | accepts | rejects | $x_2$ holds a 0: next cut |
| 2 | $00$ | $11$ | accepts | accepts | both parts fit: **accept** |

$M$ **accepts** $0011$ at the third cut and does not try the rest.

On $010$:

| Cut $k$ | $x_1$ | $x_2$ | $M_1$ | $M_2$ | Why |
| :- | :- | :- | :- | :- | :- |
| 0 | empty | $010$ | rejects | not run | $x_1$ has no 0: next cut |
| 1 | $0$ | $10$ | accepts | rejects | $x_2$ holds a 0: next cut |
| 2 | $01$ | $0$ | rejects | not run | $x_1$ holds a 1: next cut |
| 3 | $010$ | empty | rejects | not run | $x_1$ holds a 1: no cut left |

All $3 + 1 = 4$ cuts fail, so $M$ **rejects** $010$.

**Check.** $L_1 \cdot L_2 = \{0^i1^j \mid i, j \ge 1\}$. $0011 = 0^21^2$ is of that form. $010$ has a 0 after a 1, so it is not.

**Answer.**

- (a) Try every cut in turn with the two deciders. There are finitely many cuts and each try halts, so the machine is a halting TM for $L_1 \cdot L_2$.
- (b) It **accepts** $0011$ at the cut $00 \mid 11$ and **rejects** $010$ after trying all 4 cuts.
:::

:::question Does the order of the two machines matter? {#dc2-q-order}
$M_1$ accepts the strings over $\{0, 1\}$ that start with 0 and loops on every other string. $M_2$ accepts the strings that end with 1 and loops on every other string. A classmate says: "DC2-2's machine fails for recognizers only because it runs $M_1$ first. Run $M_2$ first and it recognizes $L(M_1) \cup L(M_2)$." Is the classmate right?
:::

:::solution
**Answer.** No. Running $M_2$ first fails on a string that $M_2$ loops on and $M_1$ accepts, such as $00$. Only running the two machines in parallel works for both orders of failure.

**Why.**

1. $00$ starts with 0, so $00 \in L(M_1)$ and $00$ is in the union.
2. $00$ ends with 0, so $M_2$ loops on it.
3. The classmate's machine starts with $M_2$ and waits for its answer. It waits forever, never runs $M_1$, and never accepts $00$.
4. The original order fails in the mirror case: $11$ is in $L(M_2)$, but $M_1$ loops on it.
5. In parallel, $M_1$ accepts $00$ after reading one symbol and $M_2$ accepts $11$ after reaching the end, while the other machine just runs on. So the parallel machine accepts both strings.

**Common wrong answer.** "The problem is the order, so pick the better order." For every fixed order there is a string that the first machine loops on and the second accepts. So every fixed order fails on some input.
:::

:::question Counting the steps of the parallel union machine {#dc2-q-parallel-count}
$M$ is the parallel union machine of DC2-4. Its odd steps are steps of $M_1$ and its even steps are steps of $M_2$. After one machine stops, $M$ runs the other alone.

- **(a)** On input $x$, $M_1$ rejects at its own step 4 and $M_2$ accepts at its own step 6. What does $M$ answer, and after how many simulated steps?
- **(b)** On input $y$, $M_1$ rejects at its own step 2 and $M_2$ rejects at its own step 5. What does $M$ answer, and after how many simulated steps?
:::

:::solution
**Given.** (a) $M_1$ rejects $x$ at its step 4, $M_2$ accepts $x$ at its step 6. (b) $M_1$ rejects $y$ at its step 2, $M_2$ rejects $y$ at its step 5. $M$ alternates $M_1$, $M_2$, $M_1$, ..., and runs the other machine alone once one has stopped.

**Find.** (a) and (b) $M$'s answer and the number of simulated steps.

**Method.** Number $M$'s steps and say which machine each one belongs to; apply the rules of DC2-4: accept when one accepts, reject when both have rejected.

**(a) Reject, then accept.** The first row: $M$'s step 1 is $M_1$'s step 1. The second row: $M$'s step 2 is $M_2$'s step 1.

| Step of $M$ | Machine | Its own step | Why |
| :- | :- | :- | :- |
| 1 | $M_1$ | 1 | runs on |
| 2 | $M_2$ | 1 | runs on |
| 3 | $M_1$ | 2 | runs on |
| 4 | $M_2$ | 2 | runs on |
| 5 | $M_1$ | 3 | runs on |
| 6 | $M_2$ | 3 | runs on |
| 7 | $M_1$ | 4 | rejects; $M$ goes on with $M_2$ alone |
| 8 | $M_2$ | 4 | runs on |
| 9 | $M_2$ | 5 | runs on |
| 10 | $M_2$ | 6 | accepts, so $M$ accepts |

**(b) Both reject.** The first two rows are the same kind as in (a): $M_1$'s step 1, then $M_2$'s step 1.

| Step of $M$ | Machine | Its own step | Why |
| :- | :- | :- | :- |
| 1 | $M_1$ | 1 | runs on |
| 2 | $M_2$ | 1 | runs on |
| 3 | $M_1$ | 2 | rejects; $M$ goes on with $M_2$ alone |
| 4 | $M_2$ | 2 | runs on |
| 5 | $M_2$ | 3 | runs on |
| 6 | $M_2$ | 4 | runs on |
| 7 | $M_2$ | 5 | rejects; both have rejected, so $M$ rejects |

**Check.** Once both machines have stopped, $M$ has simulated every step of each, so its count is the sum of their counts. (a) $4 + 6 = 10$. (b) $2 + 5 = 7$. Both match the last rows.

**Answer.** (a) $M$ **accepts** $x$ after **10** simulated steps. (b) $M$ **rejects** $y$ after **7** simulated steps.
:::

:::question A shortcut for the complement theorem's decider {#dc2-q-decider-shortcut}
$M$ recognizes $L$ and $M'$ recognizes $\overline{L}$. On a string $x$, $M$ rejects at its own step 3 and $M'$ accepts at its own step 7. The decider $D$ of DC2-9 runs them in parallel, $M$ first, and after one stops it runs the other alone.

- **(a)** Following DC2-9's rules (accept when $M$ accepts, reject when $M'$ accepts), when does $D$ stop and what does it answer?
- **(b)** A classmate adds two rules: reject as soon as $M$ rejects, and accept as soon as $M'$ rejects. Is the new $D$ still a correct decider for $L$, and when does it stop on $x$?
:::

:::solution
**Given.** $L(M) = L$, $L(M') = \overline{L}$. On $x$: $M$ rejects at its step 3, $M'$ accepts at its step 7. $D$ alternates $M$, $M'$, and runs the other machine alone once one has stopped.

**Find.** (a) $D$'s answer and stopping step under DC2-9's rules. (b) Whether the two extra rules keep $D$ correct, and its stopping step with them.

**Method.** Number $D$'s steps by machine, as for the union machine; a rule fires when its machine reaches the given step.

**(a) DC2-9's rules.** The first row: $D$'s step 1 is $M$'s step 1. The second row: $D$'s step 2 is $M'$'s step 1.

| Step of $D$ | Machine | Its own step | Why |
| :- | :- | :- | :- |
| 1 | $M$ | 1 | runs on |
| 2 | $M'$ | 1 | runs on |
| 3 | $M$ | 2 | runs on |
| 4 | $M'$ | 2 | runs on |
| 5 | $M$ | 3 | rejects; no rule fires, $D$ goes on with $M'$ |
| 6 | $M'$ | 3 | runs on |
| 7 | $M'$ | 4 | runs on |
| 8 | $M'$ | 5 | runs on |
| 9 | $M'$ | 6 | runs on |
| 10 | $M'$ | 7 | accepts, so $D$ rejects |

$D$ **rejects** $x$ at step **10**.

**(b) The shortcut.** The claim: yes, $D$ stays a correct decider, and on $x$ it rejects at step 5.

**Why.**

1. If $M$ rejects $x$, then $M$ does not accept $x$, so $x \notin L(M) = L$. So "reject" is the right answer for $x$.
2. In the same way, if $M'$ rejects $x$, then $x \notin \overline{L}$, so $x \in L$, and "accept" is right.
3. The extra rules only make $D$ stop earlier with the answer it would give anyway, so $D$ still halts on every input and decides $L$.
4. On $x$, $M$ rejects at $D$'s step 5, so the new $D$ rejects there, 5 steps sooner than in (a).

**Common wrong answer.** "When $M$ rejects, $D$ must still wait for $M'$, because only an accept is a sure answer." A reject from a recognizer is sure as well: a recognizer never rejects a string of its own language.

**Check.**

- (a) The count is $3 + 7 = 10$, the sum of the two machines' steps, which matches the last row.
- (b) $M$ takes the odd steps, so its step $k$ is $D$'s step $2k - 1$. For $k = 3$: $2 \times 3 = 6$ and $6 - 1 = 5$.

**Answer.** (a) $D$ **rejects** $x$ after **10** steps. (b) Yes, the shortcut is correct, and on $x$ it **rejects** after **5** steps.
:::

:::question Closure under difference {#dc2-q-difference}
The difference $L_1 - L_2$ is the set of strings in $L_1$ and not in $L_2$.

- **(a)** Are the decidable languages closed under difference? Give the machine.
- **(b)** Are the Turing recognizable languages closed under difference? Use $L_1 = \Sigma^*$, the set of all strings, and $L_2 = A_{TM}$, which is Turing recognizable but whose complement is not ([part 25](#ud1-atm-undecidable)).
:::

:::solution
**Given.** Decidable or Turing recognizable $L_1$ and $L_2$. For (b): $L_1 = \Sigma^*$, which a machine that accepts at once decides, and $L_2 = A_{TM}$, Turing recognizable with $\overline{A_{TM}}$ not Turing recognizable.

**Find.** (a) Whether decidable languages are closed under difference, with a machine. (b) Whether Turing recognizable languages are.

**Method.** Write the difference with operations whose closure is known: $L_1 - L_2 = L_1 \cap \overline{L_2}$.

**(a) Decidable.** The claim: yes.

**Why.**

1. $L_2$ is decidable, so $\overline{L_2}$ is decidable, by swapping the answers of its decider ([DC2-7](#slide:DC2-7)).
2. $L_1$ and $\overline{L_2}$ are decidable, so their intersection is decidable, by running their deciders one after the other.
3. As one machine: on $x$, run $M_1$; if it rejects, reject. Otherwise run $M_2$; if $M_2$ accepts, reject, and if $M_2$ rejects, accept. Both stages halt, so this is a halting TM for $L_1 - L_2$.

For example, let $L_1$ be the strings that start with 0 and $L_2$ the strings that end with 1. The string $00$ makes $M_1$ accept and $M_2$ reject, so it is accepted: $00$ starts with 0 and does not end with 1.

**(b) Recognizable.** The claim: no.

**Why.**

1. Every string is in $\Sigma^*$, so $\Sigma^* - A_{TM}$ is the set of strings not in $A_{TM}$, which is $\overline{A_{TM}}$.
2. $\Sigma^*$ and $A_{TM}$ are both Turing recognizable.
3. If the class were closed under difference, $\overline{A_{TM}}$ would be Turing recognizable. Part 25 shows it is not.
4. So one pair of recognizable languages has a difference that is not recognizable, and the class is not closed under difference.

**Common wrong answer.** "Use the machine of (a) with recognizers." On a string where $M_2$ loops, the machine never learns that $x \notin L_2$, so it never accepts $x$, although $x$ may be in $L_1 - L_2$.

**Check.**

- (a) The example $00$ starts with 0 and does not end with 1, so $00 \in L_1 - L_2$. That matches the machine's accept.
- (b) Setting $L_1 = \Sigma^*$ in $L_1 \cap \overline{L_2}$ gives $\overline{L_2}$, the same result as step 1.

**Answer.** (a) **Yes**: run the decider for $L_1$, then the decider for $L_2$ with its answer swapped. (b) **No**: $\Sigma^* - A_{TM} = \overline{A_{TM}}$ is not Turing recognizable.
:::

{slides:DC2-6}

:::question Two machines accepting the same input {#dc2-q-ts11-4}
From Tutorial Sheets #11, Question 4. Let $L_3=\{M\mathbin{\#}N\mathbin{\#}x\mid M,N\text{ are Turing machines over }\Sigma,\ x\in\Sigma^*,\text{ and both }M\text{ and }N\text{ accept }x\}$. Is $L_3$ recursively enumerable? Justify your answer.
:::

:::solution
**Given.** A purported encoding $M\mathbin{\#}N\mathbin{\#}x$, where the first two fields are machine descriptions and the last is the common input. Treat the delimiters as part of a format that can be parsed. “Recursively enumerable” means Turing recognizable. For the traces use machines over $\{a,b\}$. $M$ accepts a word whose first letter is a. $N$ accepts if the last letter is b. Neither accepts the empty word.

Here are the rules for the two examples. A triple gives the next state, symbol written and head direction. In the entries with $s$, $s$ is the symbol read and is written back unchanged. The halting states $q_A$ and $q_R$ accept and reject.

| Machine and state | Read a | Read b | Read $\sqcup$ |
| :- | :- | :- | :- |
| $M$ start $m$ | $(q_A,s,R)$ | $(q_R,s,R)$ | $(q_R,s,R)$ |
| $N$ start $n_0$ | $(n_0,s,R)$ | $(n_1,s,R)$ | $(q_R,s,R)$ |
| $N$ state $n_1$ | $(n_0,s,R)$ | $(n_1,s,R)$ | $(q_A,s,R)$ |

**Find.** Whether a recognizer exists for $L_3$.

**Method.** Simulate copies of both machines on $x$ and record which ones have accepted.

1. Parse all three fields. If the descriptions are invalid or $x$ is outside $\Sigma^*$, reject. Otherwise initialize two saved configurations, each with its own copy of $x$. A saved configuration records the simulated machine's current state, head location and tape.
2. In each round, advance each nonhalting simulation by one transition, using the transition table from its description. Keep an accepting simulation at its accepting configuration. Use the outcomes in this table.

| Outcomes found by the end of the round | What the recognizer does |
| :- | :- |
| Either simulation has rejected | Reject. |
| Both have accepted | Accept. |
| No rejection, and at least one simulation has yet to halt | Continue to the next round. |

If the encoded input belongs to $L_3$, each accepting run takes a finite number of steps. By the later acceptance, the recognizer has recorded both. If one machine rejects, the recognizer rejects. If neither rejects and one or both loop, the acceptance condition never holds. The recognizer then runs indefinitely, which is allowed on a word outside its language.

On input $x=ab$, in round 1 $M$ reads a and accepts while $N$ remains in $n_0$. In round 2 $M$ stays accepted while $N$ reads b and enters $n_1$. On input $x=aa$, $M$ again accepts in the first round, and $N$ stays in $n_0$ on both letters.

| $x$ | Round | $M$ after the round | $N$ after the round | Why |
| :- | -: | :- | :- | :- |
| `ab` | 1 | $q_A$ | $n_0$ | $M$ accepts on the first a. $N$ has seen an a. |
| `ab` | 2 | $q_A$ | $n_1$ | $N$ reads b and remembers it as the last letter seen. |
| `ab` | 3 | $q_A$ | $q_A$ | $N$ reads blank in $n_1$, so the recognizer accepts. |
| `aa` | 1 | $q_A$ | $n_0$ | The first a gives $M$ its answer. |
| `aa` | 2 | $q_A$ | $n_0$ | The second a leaves $N$ in $n_0$. |
| `aa` | 3 | $q_A$ | $q_R$ | $N$ reads blank in $n_0$, so the recognizer rejects. |

**Check.** The two example languages are $a(a\mid b)^*$ and $(a\mid b)^*b$. Their intersection requires a first a and a last b, so it contains `ab` and excludes `aa`. This would catch a recognizer that reported success as soon as the first machine accepted.

**Answer.** **Yes.** A recognizer for $L_3$ accepts after seeing acceptance in both simulations.
:::

{slides:DC2-5}

:::question Closure under Kleene star {#dc2-q-ts11-5}
From Tutorial Sheets #11, Question 5. Prove or disprove that decidable languages and Turing recognizable languages are closed under the Kleene star operation.
:::

:::solution
**Given.** A machine $M$ for a language $L$. The star $L^*$ consists of all strings obtained by concatenating a finite list of words from $L$. The empty list gives $\varepsilon$. For both traces use $L=\{ab\}$ and the inputs `abab` and `aba`.

**Find.** Whether $L^*$ is decidable whenever $L$ is decidable, and recognizable whenever $L$ is recognizable.

**Method.** Try the finitely many ways to cut the input into nonempty factors. With a recognizer, give every cut a share of simulation time.

1. Accept $\varepsilon$ at once. For a nonempty input of length $n$, discard empty factors from any proposed factorization. This preserves the concatenation, so it is enough to choose whether to cut at each of the $n-1$ gaps between letters. Each choice defines a list of at most $n$ nonempty factors.
2. **If $M$ decides $L$.** For each list, run $M$ on its factors. As soon as one factor rejects, go on to the next list. Accept the input if every factor in some list accepts. Reject if the lists run out. The list count and the number of factors per list are finite, and each simulation halts, so this is a decider.
3. **If $M$ recognizes $L$.** Keep a saved run for each factor in each list. In a round, advance every unfinished run of every surviving list by one move. Discard a list as soon as one of its runs rejects. Keep completed acceptances recorded and accept if some list has accepted at every factor. If all lists are discarded, reject. Otherwise keep running rounds. Each round uses a finite number of simulations, so every unfinished run on a surviving list advances.
4. **Why these rules recognize the star.** A list of accepted factors gives an actual concatenation from $L^*$. Conversely if the word belongs to $L^*$, its factorization is among the lists. Every factor of that list accepts in a finite number of steps. In the decider case the search reaches that list after finitely many earlier tests. In the recognizer case the list survives, and each run reaches its accepting state after enough rounds. A word outside $L^*$ has no list of accepting factors, so neither machine accepts it.

The example factor tester starts at $r_0$. It uses the following tape transitions, where $s$ is the symbol read, and writes $s$ back while moving right in every entry. The table shows the next state. Use $B=q_R$ for the decider version and $B=r_\infty$ for the recognizer version. The state $r_\infty$ moves right forever. $q_A$ and $q_R$ halt.

| State | a | b | Blank |
| :- | :- | :- | :- |
| $r_0$ | $r_1$ | $B$ | $B$ |
| $r_1$ | $B$ | $r_2$ | $B$ |
| $r_2$ | $B$ | $B$ | $q_A$ |
| $r_\infty$ | $r_\infty$ | $r_\infty$ | $r_\infty$ |

For the decider, visit the cut choices in order of their binary masks, with 1 denoting a cut. On `abab` the no-cut list tries the whole word. Its first two letters reach $r_2$ and the third letter is a, so it rejects. The next list tries `aba` first. That factor has the same first three letters and rejects at the same state.

| Input | Factors tried under a cut choice | Decider's result for that choice |
| :- | :- | :- |
| `abab` | `abab` | Reject the list on the third letter of the factor. |
| `abab` | `aba`, `b` | Reject the list on `aba`. |
| `abab` | `ab`, `ab` | Both factors read a, b and then blank. Accept the input. |
| `aba` | `aba` | Reject the list on the third letter of the factor. |
| `aba` | `ab`, `a` | The first factor accepts. The second ends in a blank in $r_1$ and rejects. |
| `aba` | `a`, `ba` | The first factor ends in a blank in $r_1$ and rejects. |
| `aba` | `a`, `b`, `a` | The first factor rejects. The lists are exhausted, so reject the input. |

With the recognizer version on `abab`, each copy of `ab` in the successful list reaches $r_1$ in round 1 and $r_2$ in round 2. In round 3 both read blank and accept, so the star recognizer accepts. The no-cut list enters $r_\infty$ that round. On `aba`, the no-cut list enters $r_\infty$ in round 3. The `ab`, `a` list gets one acceptance in round 3, but its `a` run entered $r_\infty$ in round 2. The other two lists each begin with `a`, which also starts looping in round 2. No list can finish successfully, and the recognizer keeps running.

**Check.** In this example $L^*$ consists of zero or more copies of the fixed block `ab`. The word `abab` is two copies. The word `aba` has odd length and cannot be made of blocks of length 2. Trying the no-cut recognizer to completion first would stall on the even word despite its valid factorization.

**Answer.** **Both classes are closed under Kleene star.** Use finite enumeration of cuts with a decider. With a recognizer, share simulation time across the factorizations.
:::

## Quick Revision: Closure Properties {slides:none} {#dc2-rev-closure}

:::recap Which class is closed under which operation {#dc2-rev-closure-table}
| Operation | Decidable | Turing recognizable | Where |
| :- | :- | :- | :- |
| union | ==yes==: run one decider, then the other | ==yes==: run the two in ==parallel== | [Union](#dc2-union-recognizable) |
| intersection | ==yes== | ==yes==: one after the other is enough | [Intersection](#dc2-intersection) |
| concatenation | ==yes==: try all $n + 1$ cuts | ==yes==: guess the cut nondeterministically | [Concatenation](#dc2-concatenation) |
| complement | ==yes==: swap accept and reject | ==no== | [Complement](#dc2-complement-recognizable) |
:::

:::recap The complement theorem {#dc2-rev-complement}
- $L$ is decidable ==if and only if== $L$ and $\overline{L}$ are both Turing recognizable. [The theorem](#dc2-complement-theorem)
- The decider runs the two recognizers ==in parallel==: an accept by the recognizer for $L$ means ==accept==, an accept by the one for $\overline{L}$ means ==reject==. [The theorem](#dc2-complement-theorem)
- If $L$ is Turing recognizable but not decidable, then $\overline{L}$ is ==not Turing recognizable==. [The theorem](#dc2-complement-theorem)
- In parallel, while both machines run, the second machine's step $k$ is the combined machine's step ==$2k$==. [Running in parallel](#dc2-parallel)
:::

# Unrestricted Grammars {slides:DC2-10} {#dc2-grammars-chapter}

The context-free grammars of page B have a single variable on the left of every rule. So a rule can never look at the symbols around the variable it rewrites. That is why no context-free grammar generates $\{a^nb^nc^n \mid n > 0\}$ (page B's pumping lemma for context-free languages shows it). This chapter lifts the restriction. A rule may rewrite a whole group of symbols, and the grammars that result can generate exactly the languages Turing machines recognize.

## Unrestricted Grammars and Turing Machines {slides:DC2-10} {#dc2-unrestricted-grammars}

[Slide DC2-10](#slide:DC2-10), headed "Unrestricted Grammars (Type 0 Grammars)", defines the grammar as a tuple $G = (\Sigma, V, S, P)$:

- $\Sigma$ is the set of **terminal** symbols, the letters of the strings the grammar generates;
- $V$ is the set of **variables**, also called non-terminals, with $V \cap \Sigma = \emptyset$, so no symbol is both;
- $S \in V$ is the start symbol;
- $P$ is a finite set of rules, also called productions.

The slide writes: **Each production is of the form α → β for any α, β ∈ (V ∪ Σ)\* with α containing at least one non-terminal symbol.** So both sides may be any strings of terminals and variables, and the right side may even be empty. The only demand is that the left side holds a variable. For example, $CA \to AC$ is a rule: it swaps two variables. So is $aB \to ab$: it rewrites $B$ only when an $a$ stands just left of it.

The slide adds that such a production can also be written $\gamma A \delta \to \beta$, with $A \in V$ and $\beta, \gamma, \delta \in (V \cup \Sigma)^*$. This just names the variable that the left side must contain: $A$, with whatever stands left of it ($\gamma$) and right of it ($\delta$). In $aB \to ab$, $\gamma = a$, $A = B$, $\delta$ is empty and $\beta = ab$.

A derivation works as on page B. A **sentential form** is any string of terminals and variables reached from the start symbol. One step picks a rule $\alpha \to \beta$, finds $\alpha$ somewhere in the sentential form, and replaces it by $\beta$. $L(G)$ is the set of strings of terminals only that can be derived from $S$. "Type 0" is the name of these grammars in the Chomsky hierarchy, where context-free grammars are type 2 and regular grammars type 3. That ranking is an addition; the slides give only the name.

:::keyidea Rules with context
A rule of an unrestricted grammar can look at the symbols around the one it rewrites, and can move symbols past each other. With that, a grammar can sort symbols and check counts, as a Turing machine does on its tape.
:::

### A Grammar for a^n b^n c^n {slides:DC2-11} {#dc2-anbncn-grammar}

[Slide DC2-11](#slide:DC2-11) designs an unrestricted grammar for $L = \{a^nb^nc^n \mid n > 0\}$. The slide writes the start symbol S\` (S with a backquote), here $S'$. Its rules, grouped by their job:

| Group | Rules | Job |
| :- | :- | :- |
| Start | $S' \to FS$ | put a marker $F$ at the front |
| Build | $S \to ABCS \mid ABC$ | make $n$ copies of $ABC$, so equal numbers of $A$, $B$ and $C$ |
| Sort | $CA \to AC$, $BA \to AB$, $CB \to BC$ | move every $A$ left of every $B$ and $C$, and every $B$ left of every $C$ |
| Convert | $FA \to a$, $aA \to aa$, $aB \to ab$, $bB \to bb$, $bC \to bc$, $cC \to cc$ | turn variables into letters, left to right |

The slide also lists $A \to a$ and puts a red cross over it: the rule is struck out, and the grammar does not have it. The reason comes out below.

:::steps Deriving $a^nb^nc^n$ in the DC2-11 grammar {#dc2-anbncn-steps}
1. **Start.** $S' \Rightarrow FS$.
2. **Build.** Use $S \to ABCS$ $n - 1$ times and then $S \to ABC$ once. The form is now $F(ABC)^n$.
3. **Sort.** Use the three swap rules until the form is $FA^nB^nC^n$. Each swap moves an $A$ left past a $B$ or $C$, or a $B$ left past a $C$.
4. **Convert.** Use $FA \to a$ on the first $A$, then $aA \to aa$ for the other $A$s, then $aB \to ab$ and $bB \to bb$ for the $B$s, then $bC \to bc$ and $cC \to cc$ for the $C$s. Each rule turns the variable just right of the last letter into a letter.
:::

For $n = 1$ no sorting is needed. $S' \Rightarrow FS \Rightarrow FABC$ by the two first rules; then $FA \to a$ gives $aBC$, $aB \to ab$ gives $abC$, and $bC \to bc$ gives $abc$. That is 5 steps, and $abc \in L$.

For $n = 2$ the sorting step does real work.

**Given.** The rules of DC2-11 without $A \to a$, and the target string $aabbcc$.

**Find.** A complete derivation of $aabbcc$ from $S'$.

**Method.** Follow the steps card with $n = 2$: build $F(ABC)^2$, sort it to $FAABBCC$, then convert left to right.

The first line applies $S' \to FS$ to the start symbol. The second line rewrites the $S$ by $S \to ABCS$, which adds the first $ABC$ and keeps an $S$ for later.

| Line | Sentential form | Rule used |
| :- | :- | :- |
| 0 | $S'$ | start symbol |
| 1 | $FS$ | $S' \to FS$ |
| 2 | $FABCS$ | $S \to ABCS$ |
| 3 | $FABCABC$ | $S \to ABC$ |
| 4 | $FABACBC$ | $CA \to AC$ |
| 5 | $FAABCBC$ | $BA \to AB$ |
| 6 | $FAABBCC$ | $CB \to BC$ |
| 7 | $aABBCC$ | $FA \to a$ |
| 8 | $aaBBCC$ | $aA \to aa$ |
| 9 | $aabBCC$ | $aB \to ab$ |
| 10 | $aabbCC$ | $bB \to bb$ |
| 11 | $aabbcC$ | $bC \to bc$ |
| 12 | $aabbcc$ | $cC \to cc$ |

So $S' \Rightarrow \dots \Rightarrow aabbcc$ in **12** steps, and $aabbcc$ is in $L(G)$.

**Check.** Count the steps by phase: 1 start step, 2 build steps, one for each $ABC$, then 3 swaps and 6 conversions, one for each letter. That is $1 + 2 + 3 + 6 = 12$, the last line number.

{{fig:dc2-aabbcc-derivation}} shows the same twelve steps, with the part each rule rewrites marked.

:::diagram dc2-aabbcc-derivation
The derivation of $aabbcc$ in the grammar of DC2-11: build, sort and convert, with the symbols each rule rewrites marked on every line.
:::

:::explain
Read the sentential forms from top to bottom; the rule on the right of each line is the one that produced it. In each line a box marks the symbols that the rule just wrote. Blue boxes are the build rules and amber boxes the three swaps of the sorting phase. Green boxes are the conversions, which move from left to right. Find the line where $F$ disappears and name the rule that removes it.
:::

**Why the grammar makes nothing else.** The grammar must also generate no string outside $L$. Three facts show it.

1. **Equal counts.** The build rules make $A$, $B$ and $C$ in equal numbers, and each conversion rule turns exactly one variable into one letter: $A$ into $a$, $B$ into $b$, $C$ into $c$. So every string of letters has as many $a$s as $b$s as $c$s.
2. **Letters grow from the left.** No rule creates a letter except next to $F$ ($FA \to a$) or just right of a letter. $F$ starts at the front and never moves. So the letters always form one block at the front of the sentential form.
3. **The order is forced.** Look at which variable each letter lets you convert next. After an $a$ comes an $A$ or a $B$ ($aA$, $aB$); after a $b$ comes a $B$ or a $C$ ($bB$, $bC$); after a $c$ only a $C$ ($cC$). So the block of letters always reads $a \dots a\,b \dots b\,c \dots c$, with at least one $a$, because the first conversion is $FA \to a$.

A string of letters only is therefore $a^ib^jc^k$ with $i = j = k$ by fact 1, and $i \ge 1$, so it is in $L$. Some derivations get stuck. When no rule applies and a variable is left, that derivation gives no string at all, so it adds nothing to $L(G)$.

Now the struck-out rule. With $A \to a$, an $A$ could become an $a$ anywhere, not just next to the block of letters, and fact 2 would fail. For example, from line 3, $FABCABC$, the rule $A \to a$ on the second $A$ gives $FABCaBC$. Then $FA \to a$, $aB \to ab$, $bC \to bc$ give $abcaBC$, and $aB \to ab$, $bC \to bc$ give $abcabc$. That string has two of each letter in the wrong order, so it is not in $L$. The slide is right to strike the rule out.

### A Second Example, and Where It Fails {slides:DC2-12} {#dc2-second-grammar}

[Slide DC2-12](#slide:DC2-12) asks for a grammar for a second language and uses the same build and sort rules with new conversion rules. Its language is printed as $L = \{a^nw^na^n \mid w = \{a,b\}^+, n > 0\}$. Read literally, "$w^n$" would be one string $w$ repeated $n$ times, but the grammar cannot produce repeats of a whole string. What the grammar is built for is $L_2 = \{a^nxa^n \mid x \in \{a, b\}^n, n > 0\}$: $n$ letters $a$, then $n$ letters that are each $a$ or $b$, then $n$ letters $a$. These notes read the slide's language that way, and that reading is not certain.

The rules on the slide are $S' \to FS$, $S \to ABCS \mid ABC$, the three swaps $CA \to AC$, $BA \to AB$, $CB \to BC$, and these conversions:

| Variable | Rules that convert it | It becomes |
| :- | :- | :- |
| $A$ | $FA \to a$, $aA \to aa$ | $a$ |
| $B$ | $aB \to aa$, $aB \to ab$, $bB \to ba$, $bB \to bb$ | $a$ or $b$, freely |
| $C$ | $bC \to ba$, $aC \to aa$ | $a$ |

So the intended plan is the plan of DC2-11: build, sort, and convert $A^nB^nC^n$ left to right into $a^n$, then $n$ free letters, then $a^n$. For example, $aabbaa$ (with $n = 2$ and $x = bb$) comes out as $S' \Rightarrow FS \Rightarrow FABCS \Rightarrow FABCABC$, then the swaps $CA \to AC$, $BA \to AB$, $CB \to BC$ give $FAABBCC$, and the conversions $FA \to a$, $aA \to aa$, $aB \to ab$, $bB \to bb$, $bC \to ba$, $aC \to aa$ give $aABBCC$, $aaBBCC$, $aabBCC$, $aabbCC$, $aabbaC$, $aabbaa$.

But the grammar as drawn also makes strings outside $L_2$. The trouble is that a $B$ may become $a$, and then the rules $aA \to aa$ and $aC \to aa$ can fire on an $A$ or $C$ that was never sorted into place. For example, start from $FABCABC$ and convert without sorting:

| Line | Sentential form | Rule used |
| :- | :- | :- |
| 0 | $FABCABC$ | (after $S' \to FS$, $S \to ABCS$, $S \to ABC$) |
| 1 | $aBCABC$ | $FA \to a$ |
| 2 | $abCABC$ | $aB \to ab$ |
| 3 | $abaABC$ | $bC \to ba$ |
| 4 | $abaaBC$ | $aA \to aa$ |
| 5 | $abaaaC$ | $aB \to aa$ |
| 6 | $abaaaa$ | $aC \to aa$ |

The result $abaaaa$ has length 6, so $n$ would be 2, but its first two letters are $ab$, not $aa$. So $abaaaa \notin L_2$, and the slide's grammar does not match its language. A search over all derivations up to length 9 finds every string of $L_2$ and 35 strings outside it. This is an erratum in the slide; {{q:dc2-q-fix-grammar}} repairs the grammar.

### From Grammars to Machines and Back {slides:DC2-13} {#dc2-grammar-tm-equivalence}

The two examples show a grammar sorting and checking, as a machine does. [Slide DC2-13](#slide:DC2-13) says that the two models are equally strong. The slide writes: **Given an unrestricted grammar G, there exists a Turing machine M such that L (M) = L (G).** And: **Given a Turing machine M, there exists an unrestricted grammar G such that L (G) = L (M).** So the languages of unrestricted grammars are exactly the Turing recognizable languages.

The slide gives no proof. The ideas are these (an addition, from the standard textbook treatment):

- **Grammar to machine.** A machine can list all derivations of $G$ in order of length, one step more each round, and accept $w$ when some derivation ends in $w$. A nondeterministic machine can instead guess one derivation. If $w \in L(G)$ the search finds it after finitely many steps. If $w \notin L(G)$ the search may run forever, so this machine recognizes $L(G)$ but need not decide it.
- **Machine to grammar.** The grammar's sentential forms imitate configurations $u\boxed{q}v$ of [part 21](#tm2-configurations). It first generates a start configuration together with a copy of the input. Then it has rules such as $qX \to Yp$ for a right move $\delta(q, X) = (p, Y, R)$, which rewrite one configuration into the next. When the accept state appears, rules erase everything but the copy of the input.

## Primitive Recursive and mu-Recursive Functions {slides:none} {#dc2-recursive-functions}

This section is not on the slides: it comes from the course handout (lectures 29 and 30) and its textbook, Lewis and Papadimitriou, section 4.7. Grammars are one model that turns out as strong as Turing machines. This section gives another, built from functions on the natural numbers $0, 1, 2, \dots$ instead of machines or rules.

The problem is to describe "computable" without any machine. Start from a few functions that are clearly computable. Then allow only ways of combining them that clearly keep them computable.

**The basic functions.**

- The **zero** function gives 0 for every input: $zero(n) = 0$.
- The **successor** function adds one: $succ(n) = n + 1$.
- The **projections** pick one of their inputs: $id_{k,j}(n_1, \dots, n_k) = n_j$. For example $id_{3,2}(4, 7, 9) = 7$.

**Composition** builds a function by putting functions into other functions, such as $f(n) = succ(succ(n))$, which adds 2.

**Primitive recursion** defines a function of $(n, m)$ by saying what it gives for $m = 0$ and how to get the value at $m + 1$ from the value at $m$:

$$
f(n, 0) = g(n), \qquad f(n, m + 1) = h(n, m, f(n, m))
$$

Here $g$ and $h$ are functions already built. A function is **primitive recursive** when it can be built from the basic functions by composition and primitive recursion, used any finite number of times.

**Addition** is the first example. $plus(n, 0) = n$ and $plus(n, m + 1) = succ(plus(n, m))$: to add $m + 1$, add $m$ and then one more. Here $g = id_{1,1}$, and $h(n, m, r) = succ(id_{3,3}(n, m, r))$, which is $r + 1$.

**Given.** The two equations for $plus$, and the inputs $n = 2$, $m = 3$.

**Find.** $plus(2, 3)$.

**Method.** Start from $plus(2, 0) = 2$ and apply $plus(2, m + 1) = succ(plus(2, m))$ for $m = 0, 1, 2$.

1. **$m = 0$.** $plus(2, 0) = \mathbf{2}$, by the first equation.
2. **$m = 1$.** $plus(2, 1) = succ(plus(2, 0)) = succ(2) = \mathbf{3}$.
3. **$m = 2$.** $plus(2, 2) = succ(plus(2, 1)) = succ(3) = \mathbf{4}$.
4. **$m = 3$.** $plus(2, 3) = succ(plus(2, 2)) = succ(4) = \mathbf{5}$.

**Check.** $2 + 3 = 5$ by ordinary addition.

The other standard examples follow the same pattern, each using functions built before it:

| Function | $m = 0$ | Step from $m$ to $m + 1$ | Example |
| :- | :- | :- | :- |
| $mult(n, m) = n \times m$ | $mult(n, 0) = 0$ | $mult(n, m + 1) = plus(mult(n, m), n)$ | $mult(2, 3)$: $0$, then $0 + 2 = 2$, $2 + 2 = 4$, $4 + 2 = 6$ |
| $pred(m)$, one less, but $0$ stays $0$ | $pred(0) = 0$ | $pred(m + 1) = m$ | $pred(5) = 4$, $pred(0) = 0$ |
| $n \dot{-} m$ (monus), $n - m$ but never below $0$ | $n \dot{-} 0 = n$ | $n \dot{-} (m + 1) = pred(n \dot{-} m)$ | $5 \dot{-} 2$: $5$, then $4$, then $3$; $2 \dot{-} 3$: $2$, $1$, $0$, $0$ |

Every primitive recursive function is **total**: it has a value for every input. The basic functions are total. A composition of total functions is total. And primitive recursion gives $f(n, 0)$ at once and each next value from the one before, so $f(n, m)$ is reached after $m$ steps for every $m$. So primitive recursion can never produce a function that "runs forever" on some input.

That is also its limit. A Turing machine may loop, so it computes functions that are undefined on some inputs. Also, some total computable functions grow too fast to be primitive recursive; a standard example is Ackermann's function. The extra tool is **minimalization**, written $\mu$:

$$
f(n) = \mu m\,[\,g(n, m) = 0\,] = \text{the least } m \text{ with } g(n, m) = 0
$$

To compute it, try $m = 0, 1, 2, \dots$ in turn until $g(n, m) = 0$. If no such $m$ exists the search never ends, and $f(n)$ is undefined, just as a machine loops. Some textbooks search for the value 1 instead of 0, and the idea is the same. For example, $half(n) = \mu m\,[\,(n + 1) \dot{-} 2(m + 1) = 0\,]$ gives $n/2$ rounded down. For $n = 5$: at $m = 0$, $6 \dot{-} 2 = 4$; at $m = 1$, $6 \dot{-} 4 = 2$; at $m = 2$, $6 \dot{-} 6 = 0$. So $half(5) = 2$.

The **mu-recursive** functions are the functions built from the basic functions by composition, primitive recursion and minimalization. The theorem of this section, from the textbook: a function is mu-recursive exactly when some Turing machine computes it. So, like unrestricted grammars, this model is exactly as strong as the Turing machine. That is one more piece of evidence for the [Church Turing thesis](#ud1-church-turing).

:::pitfall Mistakes with recursive functions
- **Taking ordinary subtraction as primitive recursive on the natural numbers.** It is tempting because it looks simpler. But $2 - 3$ is not a natural number, so the function would leave the set; monus stops at 0: $2 \dot{-} 3 = 0$.
- **Thinking minimalization always gives a value.** If $g(n, m)$ is never 0, the search runs forever and $f(n)$ is undefined, which is exactly what makes mu-recursive functions able to match machines that loop.
:::

## Questions on Grammars and Functions {slides:DC2-11} {#dc2-grammar-questions}

These questions use the grammars of DC2-11 and DC2-12 and the functions of the last section.

:::question A derivation that gets stuck {#dc2-q-stuck}
In the grammar of DC2-11 (without the struck-out rule $A \to a$), start from the sentential form $FABCABC$.

- **(a)** Apply $FA \to a$, then $aB \to ab$, then $bC \to bc$, using no swap rule. Show that the form you reach cannot become a string of letters.
- **(b)** Which swap rule, used before any conversion, lets the same start reach $aabbcc$, and what is its first step?
:::

:::solution
**Given.** The DC2-11 rules: $CA \to AC$, $BA \to AB$, $CB \to BC$, $FA \to a$, $aA \to aa$, $aB \to ab$, $bB \to bb$, $bC \to bc$, $cC \to cc$ (and $S' \to FS$, $S \to ABCS \mid ABC$). The start form $FABCABC$.

**Find.** (a) The form after three conversions, and why it is stuck. (b) The swap that must come first.

**Method.** At each line, list the rules whose left side occurs in the form. A form with variables and no such rule can never become a string of letters.

**(a) Converting too early.** The first line applies $FA \to a$, which turns $FA$ into $a$. The second applies $aB \to ab$ to the $aB$ at the front.

| Line | Sentential form | Why |
| :- | :- | :- |
| 0 | $FABCABC$ | start |
| 1 | $aBCABC$ | $FA \to a$ |
| 2 | $abCABC$ | $aB \to ab$ |
| 3 | $abcABC$ | $bC \to bc$ |

Now test every rule against $abcABC$:

- $CA \to AC$: the form contains no $CA$, because the $C$ is now the letter $c$. Fails.
- $BA \to AB$: no $BA$. Fails.
- $CB \to BC$: no $CB$; the form has $BC$. Fails.
- $FA \to a$: no $F$ left. Fails.
- $aA \to aa$, $aB \to ab$: no lowercase $a$ just before a variable. Fail.
- $bB \to bb$, $bC \to bc$: no $b$ just before a variable. Fail.
- $cC \to cc$: the $c$ is followed by $A$, not $C$. Fails.
- $S \to \dots$: no $S$ left. Fails.

No rule applies, and three variables are left, so this derivation can never end in a string of letters.

**(b) The swap that must come first.** In $FABCABC$ the second $A$ has $C$ just left of it, so $CA \to AC$ applies, giving $FABACBC$. From there $BA \to AB$ and $CB \to BC$ give $FAABBCC$, and six conversions give $aabbcc$, as in the derivation of the text.

**Check.**

- (a) Fact 3 of the text predicts the block without testing every rule. The last letter is $c$, after a $c$ only a $C$ can be converted, and the variable after it is an $A$.
- (b) From $FABACBC$, the lines 5 to 12 of the derivation in the text reach $aabbcc$ with 2 more swaps and 6 conversions.

**Answer.** (a) The derivation reaches $abcABC$, where **no rule applies**, so it is stuck with variables left. (b) **$CA \to AC$** must come first: $FABCABC \Rightarrow FABACBC$.
:::

:::question Repairing the DC2-12 grammar {#dc2-q-fix-grammar}
The DC2-12 grammar is meant for $L_2 = \{a^nxa^n \mid x \in \{a, b\}^n, n > 0\}$ but also makes strings such as $abaaaa$. Replace its conversion rules by rules that use a marker moving from left to right, so that the grammar makes exactly $L_2$. Then derive $aabbaa$ in your grammar.
:::

:::solution
**Given.** The build and sort rules of DC2-12: $S' \to FS$, $S \to ABCS \mid ABC$, $CA \to AC$, $BA \to AB$, $CB \to BC$. The target language $L_2$ and the string $aabbaa$.

**Find.** New conversion rules, and a derivation of $aabbaa$.

**Method.** Let the marker walk from left to right over the variables, turning each one into a letter as it passes. The marker changes its name when it passes from the $A$s to the $B$s, and again from the $B$s to the $C$s. Each name converts only one kind of variable, so the marker checks the order, not the letters.

**The new rules.** $F$ converts $A$s, $K$ converts $B$s, $N$ converts $C$s:

| Rule | Job |
| :- | :- |
| $FA \to aF$ | turn an $A$ into $a$ and move on |
| $FB \to aK$, $FB \to bK$ | the first $B$ becomes $a$ or $b$; switch to $K$ |
| $KB \to aK$, $KB \to bK$ | each further $B$ becomes $a$ or $b$ |
| $KC \to aN$ | the first $C$ becomes $a$; switch to $N$ |
| $NC \to aN$ | each further $C$ becomes $a$ |
| $N \to \varepsilon$ | remove the marker at the end ($\varepsilon$ is the empty string) |

**Why only $L_2$.**

1. The build rules make $n$ copies each of $A$, $B$, $C$, and each conversion turns one variable into one letter, so the string has length $3n$.
2. The marker converts the variable just right of it, and $F$ reads only $A$, $K$ only $B$, $N$ only $C$. So if any $A$ stands after a $B$, or any $B$ after a $C$, the marker meets a variable it cannot convert and that variable stays forever.
3. So a string of letters comes only from the sorted form $FA^nB^nC^n$. It gives $a^n$, then $n$ letters chosen by the $B$ rules, then $a^n$: a string of $L_2$.
4. If $N \to \varepsilon$ is used before the last $C$, the $C$s left have no marker and stay, so that derivation gives no string.

A search over all derivations up to length 10 gives exactly the 14 strings of $L_2$ of length 3, 6 and 9 and nothing else.

**The derivation of $aabbaa$.** The first lines build and sort, as in the text: $S' \Rightarrow FS \Rightarrow FABCS \Rightarrow FABCABC$, then $CA \to AC$, $BA \to AB$, $CB \to BC$ give $FAABBCC$. The conversions:

| Line | Sentential form | Rule used |
| :- | :- | :- |
| 0 | $FAABBCC$ | after building and sorting |
| 1 | $aFABBCC$ | $FA \to aF$ |
| 2 | $aaFBBCC$ | $FA \to aF$ |
| 3 | $aabKBCC$ | $FB \to bK$ |
| 4 | $aabbKCC$ | $KB \to bK$ |
| 5 | $aabbaNC$ | $KC \to aN$ |
| 6 | $aabbaaN$ | $NC \to aN$ |
| 7 | $aabbaa$ | $N \to \varepsilon$ |

**Check.** $aabbaa = a^2 \cdot bb \cdot a^2$ with $x = bb \in \{a, b\}^2$, so it is in $L_2$. The bad string $abaaaa$ has length 6, so $n = 2$ and the second letter comes from an $A$. In the new grammar only $F$ converts an $A$, and it writes $a$, so the $b$ in second place cannot appear.

**Answer.** The conversion rules $FA \to aF$; $FB \to aK \mid bK$; $KB \to aK \mid bK$; $KC \to aN$; $NC \to aN$; $N \to \varepsilon$ make exactly $L_2$, and $aabbaa$ is derived in 7 conversion steps after building and sorting.
:::

:::question Primitive recursive definitions {#dc2-q-primrec}
- **(a)** Define $exp(n, m) = n^m$ by primitive recursion, using $mult$, and compute $exp(2, 3)$ step by step.
- **(b)** Define the absolute difference $diff(n, m)$, the distance between $n$ and $m$, using monus and $plus$, and compute $diff(3, 7)$ and $diff(7, 3)$.
:::

:::solution
**Given.** The primitive recursive functions $mult$, $plus$ and monus $\dot{-}$, with $n \dot{-} m = n - m$ when $n \ge m$ and $0$ otherwise.

**Find.** (a) A definition of $exp$ and the value $exp(2, 3)$. (b) A definition of $diff$ and the values $diff(3, 7)$ and $diff(7, 3)$.

**Method.** (a) Give the value at $m = 0$ and the step from $m$ to $m + 1$. (b) Compose functions already known.

**(a) Powers.** $n^0 = 1$, and $n^{m + 1} = n^m \times n$. So

$$
exp(n, 0) = 1, \qquad exp(n, m + 1) = mult(exp(n, m), n)
$$

The constant 1 is $succ(zero(n))$, a composition of basic functions.

1. **$m = 0$.** $exp(2, 0) = \mathbf{1}$.
2. **$m = 1$.** $exp(2, 1) = mult(exp(2, 0), 2) = mult(1, 2) = \mathbf{2}$.
3. **$m = 2$.** $exp(2, 2) = mult(exp(2, 1), 2) = mult(2, 2) = \mathbf{4}$.
4. **$m = 3$.** $exp(2, 3) = mult(exp(2, 2), 2) = mult(4, 2) = \mathbf{8}$.

**(b) Distance.** Monus gives $n - m$ when $n \ge m$ and 0 otherwise, so at most one of $n \dot{-} m$ and $m \dot{-} n$ is not 0, and that one is the distance:

$$
diff(n, m) = plus(n \dot{-} m,\ m \dot{-} n)
$$

1. **$diff(3, 7)$.** $3 \dot{-} 7 = 0$ and $7 \dot{-} 3 = 4$, so $diff(3, 7) = plus(0, 4) = \mathbf{4}$.
2. **$diff(7, 3)$.** $7 \dot{-} 3 = 4$ and $3 \dot{-} 7 = 0$, so $diff(7, 3) = plus(4, 0) = \mathbf{4}$.

**Check.** (a) $2 \times 2 \times 2 = 8$. (b) On a number line, 3 and 7 are $7 - 3 = 4$ apart, in either order.

**Answer.** (a) $exp(n, 0) = 1$, $exp(n, m + 1) = mult(exp(n, m), n)$, and $exp(2, 3) = \mathbf{8}$. (b) $diff(n, m) = plus(n \dot{-} m, m \dot{-} n)$, and $diff(3, 7) = diff(7, 3) = \mathbf{4}$.
:::

:::question A minimalization that is not total {#dc2-q-mu}
Let $f(n) = \mu m\,[\,diff(m + 3, n) = 0\,]$, with $diff$ the absolute difference of {{q:dc2-q-primrec}}.

- **(a)** Compute $f(5)$ by trying $m = 0, 1, 2, \dots$.
- **(b)** What happens for $f(1)$? Is $f$ primitive recursive?
:::

:::solution
**Given.** $f(n)$ is the least $m$ with $diff(m + 3, n) = 0$, that is, with $m + 3 = n$. $diff(p, q)$ is the distance between $p$ and $q$.

**Find.** (a) $f(5)$. (b) The behaviour of $f(1)$, and whether $f$ is primitive recursive.

**Method.** Try $m = 0, 1, 2, \dots$ in turn and stop at the first $m$ with $diff(m + 3, n) = 0$.

**(a) $f(5)$.**

- $m = 0$: $diff(0 + 3, 5) = diff(3, 5) = 2$. Not 0.
- $m = 1$: $diff(1 + 3, 5) = diff(4, 5) = 1$. Not 0.
- $m = 2$: $diff(2 + 3, 5) = diff(5, 5) = 0$. Stop.

So $f(5) = \mathbf{2}$.

**(b) $f(1)$.** The claim: $f(1)$ is undefined, so $f$ is not total and not primitive recursive.

**Why.**

1. For every $m$, $m + 3 \ge 3 > 1$, so $diff(m + 3, 1) = m + 3 - 1 = m + 2 \ge 2$, never 0.
2. So the search tries $m = 0, 1, 2, \dots$ forever: $f(1)$ has no value, as a machine that loops gives no output.
3. Every primitive recursive function is total, so $f$ is not primitive recursive. It is mu-recursive, because it is built by minimalization from primitive recursive functions.

**Common wrong answer.** "$f(1) = 0$, because the search starts at 0." The search returns an $m$ only when the condition holds, and here it never does.

**Check.** (a) $2 + 3 = 5$, so $m = 2$ satisfies the condition, and $m = 0$ and $m = 1$ give $3$ and $4$, not 5, so 2 is the least. (b) The same rule gives $f(n) = n - 3$ for $n \ge 3$, and $1 < 3$.

**Answer.** (a) $f(5) = \mathbf{2}$. (b) $f(1)$ is **undefined**: the search never stops. So $f$ is **not** primitive recursive, but it is mu-recursive.
:::

## Quick Revision: Unrestricted Grammars and Recursive Functions {slides:none} {#dc2-rev-grammars}

:::recap Unrestricted grammars {#dc2-rev-grammar-card}
- In an unrestricted grammar each rule is $\alpha \to \beta$, where the left side $\alpha$ contains ==at least one variable==. [Definition](#dc2-unrestricted-grammars)
- The DC2-11 grammar builds $(ABC)^n$, ==sorts== it with $CA \to AC$, $BA \to AB$, $CB \to BC$, and converts it ==left to right== starting with $FA \to a$. [The example](#dc2-anbncn-grammar)
- The derivation of $aabbcc$ takes ==12== steps: 1 start, 2 build, 3 swaps, 6 conversions. [The example](#dc2-anbncn-grammar)
- The struck-out rule $A \to a$ would let the grammar make ==$abcabc$==. [The example](#dc2-anbncn-grammar)
- Unrestricted grammars generate exactly the ==Turing recognizable== languages. [DC2-13](#dc2-grammar-tm-equivalence)
:::

:::recap Recursive functions (not on the slides) {#dc2-rev-functions}
- The basic functions are ==zero==, ==successor== and the ==projections==. [Recursive functions](#dc2-recursive-functions)
- Primitive recursion: $f(n, 0) = g(n)$ and $f(n, m + 1)$ is ==$h(n, m, f(n, m))$==. [Recursive functions](#dc2-recursive-functions)
- Every primitive recursive function is ==total==; minimalization can give a function that is ==undefined== on some inputs. [Recursive functions](#dc2-recursive-functions)
- $5 \dot{-} 2$ is ==$3$== and $2 \dot{-} 3$ is ==$0$==. [Recursive functions](#dc2-recursive-functions)
- The mu-recursive functions are exactly the functions ==Turing machines compute==. [Recursive functions](#dc2-recursive-functions)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| closed under | closure; closed | #dc2-union-decidable | A class of languages is closed under an operation when applying the operation to languages of the class always gives a language of the class. |
| in parallel | parallel; simultaneously; dovetailing | #dc2-parallel | Running two machines by giving each one step in turn, so that neither has to finish before the other moves. |
| concatenation | | #dc2-concatenation | $L_1 \cdot L_2$: the strings $x_1x_2$ with $x_1 \in L_1$ and $x_2 \in L_2$. |
| complement | $\overline{L}$ | #dc2-complement-decidable | All strings over the alphabet that are not in $L$; the slides mark it with a backquote after the L. |
| complement theorem | | #dc2-complement-theorem | $L$ is decidable if and only if $L$ and its complement are both Turing recognizable. |
| co-Turing-recognizable | co-recognizable | #dc2-complement-theorem | A language whose complement is Turing recognizable. |
| unrestricted grammar | unrestricted grammars; type 0 grammar; type 0 grammars | #dc2-unrestricted-grammars | A grammar whose rules $\alpha \to \beta$ may have any strings on both sides, as long as the left side contains a variable. |
| terminal | terminals | #dc2-unrestricted-grammars | A letter of the strings a grammar generates. |
| variables | variable; non-terminal; non-terminals | #dc2-unrestricted-grammars | The symbols of a grammar that rules rewrite; they never appear in a generated string. |
| sentential form | sentential forms | #dc2-unrestricted-grammars | Any string of terminals and variables reached from the start symbol by applying rules. |
| primitive recursive | primitive recursive function; primitive recursive functions | #dc2-recursive-functions | Built from zero, successor and projections by composition and primitive recursion; every such function is total. |
| primitive recursion | | #dc2-recursive-functions | Defining $f(n, 0) = g(n)$ and $f(n, m + 1) = h(n, m, f(n, m))$ from functions $g$ and $h$ already built. |
| zero | zero function | #dc2-recursive-functions | The basic function that gives 0 for every input. |
| successor | successor function; succ | #dc2-recursive-functions | The basic function $succ(n) = n + 1$. |
| projections | projection; $id_{k,j}$ | #dc2-recursive-functions | The basic functions that return one of their inputs: $id_{k,j}(n_1, \dots, n_k) = n_j$. |
| total | | #dc2-recursive-functions | A function that has a value for every input. |
| minimalization | $\mu$ | #dc2-recursive-functions | $\mu m [g(n, m) = 0]$: the least $m$ with $g(n, m) = 0$, undefined if there is none. |
| mu-recursive | mu-recursive functions | #dc2-recursive-functions | Built from the basic functions by composition, primitive recursion and minimalization; exactly the functions Turing machines compute. |
:::
