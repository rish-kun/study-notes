# Reductions {slides:UD2-1} {#ud2-reductions}

Proving a language undecidable from scratch is hard: [part 25](#ud1-atm-undecidable) needed a diagonal argument to do it once, for $A_{TM}$. This chapter shows how to reuse that one hard proof. If a known hard problem can be turned into a new problem by a simple translation, the new problem must be at least as hard. That translation is called a **reduction**, and with it one undecidable language gives us many more.

## Two Undecidable Problems to Start From {slides:UD2-2} {#ud2-known-problems}

Every reduction starts from a problem we already know is hard. [Slide 2](#slide:UD2-2) recalls the two that part 25 settles.

- The **membership problem**: $A_{TM} = \{\langle M, w \rangle \mid M \text{ is a TM that accepts } w\}$. It asks whether a given Turing machine (TM) accepts a given string. [Part 25](#ud1-atm-undecidable) proves it undecidable. Its complement $\overline{A_{TM}}$ is not even Turing recognizable, also shown [there](#ud1-atm-undecidable).
- The **halting problem**: $H_{TM} = \{\langle M, w \rangle \mid M \text{ is a TM that halts on } w\}$. It asks whether the TM stops at all, by accepting or rejecting. It is undecidable too, as [part 25](#ud1-halting-problem) shows.

The slides of this deck use $\overline{A_{TM}}$, written $A_{TM}`$ on the slides, as their starting point most of the time. These notes write every complement with a bar: $\overline{L}$ for the slide's $L`$.

## What a Reduction Is {slides:UD2-3} {#ud2-reduction-idea}

Suppose you can read a map but have never been to a city. You can still get around it, because getting around has been turned into map reading. [Slide 3](#slide:UD2-3) calls this **converting one problem to another**.

Its four examples all have the same shape. Problem A **reduces to** problem B when a way to solve B gives a way to solve A.

- **Going around in a city reduces to the ability to read a map.** Read the map, and the route follows.
- **Getting good grades reduces to solving problems.** Practise solving problems, and the grades follow.
- **Finding the maximum or minimum reduces to sorting.** Sort the list $5, 2, 9$ into $2, 5, 9$; the minimum is the first entry, 2, and the maximum the last, 9.
- **Multiplication reduces to addition, by doing it several times.** $3 \times 4 = 4 + 4 + 4 = 12$.

Notice the direction. "A reduces to B" means B is the tool and A is the job. Knowing how to add gives you multiplication; knowing how to multiply does not, by itself, give you addition in this sense.

## Turing Machines with Output {slides:UD2-4} {#ud2-tm-output}

So far a TM answered only yes or no. To translate one problem into another, a machine must produce a new string as its answer: the translated input.

[Slide 4](#slide:UD2-4) says that from now on we also discuss TMs that **compute a general function**, as opposed to outputting just accept or reject. Such a TM has three tapes:

- a **read-only input tape**, which holds the input and is never changed;
- a **read-write work tape**, scratch space for the computation;
- a **write-only output tape**, where the answer is written.

A TM with several tapes is no stronger than one with a single tape, by the simulation of [part 22](#tm3-multitape). So the three tapes only make the description easier.

{slides:UD2-5}

[Slide 5](#slide:UD2-5) adds the details.

- **The output tape is write-only, so its head moves only from left to right.** The machine writes its answer one symbol after another and never goes back to change it.
- **There is a special halting state.** As soon as the TM enters it, the computation stops. Whatever string is then on the output tape is **the output** of the TM on that input.
- **$M(x)$ denotes the output of $M$ on $x$.**
- **A TM with output** is a TM with input, work and output tapes that computes a string $y \in \Sigma^*$ before entering the halting state. It does this for every $x \in \Sigma^*$, which the slide writes $\forall x$, so it halts on every input. (The slide prints "halting sate"; it means state.)

{{fig:ud2-tm-output}} shows the three tapes for a small example: a machine that outputs the last symbol of its input.

:::diagram ud2-tm-output
A TM with output: a read-only input tape, a read-write work tape and a write-only output tape whose head moves only to the right, shown with input $bba$ and output $a$.
:::

:::explain
The finite control is in the middle, with three heads. The input tape at the top holds $bba$ and is grey: the machine may read it but not change it. The work tape in the middle is blue and can be read and written. The output tape at the bottom is green; its head has a single arrow to the right, because it may only move that way. Here the machine has written $a$ there. Find the input symbol that was copied to the output.
:::

Here is that machine run by hand. On input $bba$ it moves its input head right until it reads the blank after the input. Cells 0, 1 and 2 hold b, b, a, and cell 3 holds the blank. It steps back to cell 2, reads $a$, writes $a$ on the output tape and enters the halting state. So $M(bba) = a$. On the empty input there is no last symbol; this machine is built to write $b$ then, so $M(\varepsilon) = b$.

## Mapping Reductions {slides:UD2-6} {#ud2-mapping-reduction}

A reduction between two languages translates inputs. It sends every "yes" string of the first language to a "yes" string of the second, and every "no" string to a "no" string. A machine must be able to carry out the translation.

[Slide 6](#slide:UD2-6) gives two definitions.

- A function $f : \Sigma^* \to \Sigma^*$ is **computable** if there is a TM $M$ with an output tape such that, for every $x \in \Sigma^*$, $M$ halts with $f(x)$ written on its output tape. ($\exists$ on the slide means "there exists".)
- A language $L_1$ **reduces** to a language $L_2$ if there is a computable function $f$ such that, for every $x \in \Sigma^*$,

$$
x \in L_1 \iff f(x) \in L_2
$$

This is written $L_1 \le_m L_2$, and $f$ is called the **reduction function**. The double arrow $\iff$ ("if and only if") holds two promises: strings of $L_1$ land in $L_2$, and strings outside $L_1$ land outside $L_2$.

Here is a small case. Take $\Sigma = \{a, b\}$, $L_1 = \{w \mid w \text{ ends in } a\}$ and $L_2 = \{a\}$, the language holding the one string $a$. Let $f$ be the function of the output machine above: $f(w)$ is the last symbol of $w$, and $f(\varepsilon) = b$.

The rows illustrate how $f$ pairs a yes answer with a yes answer and a no answer with a no answer.

| $x$ | $x \in L_1$? | $f(x)$ | $f(x) \in L_2$? | Why the answers match |
| :- | :-: | :- | :-: | :- |
| $\varepsilon$ | no | $b$ | no | no last symbol; $f$ writes $b$ |
| $a$ | yes | $a$ | yes | last symbol $a$ |
| $ab$ | no | $b$ | no | last symbol $b$ |
| $ba$ | yes | $a$ | yes | last symbol $a$ |
| $bba$ | yes | $a$ | yes | last symbol $a$ |

**Proof.** Every string over $\{a,b\}$ is empty or has $a$ or $b$ as its last symbol.

- **Empty string.** It has no last symbol, so $\varepsilon \notin L_1$. Its output is $b$, which is outside $L_2$.
- **Ends in $a$.** It is in $L_1$. Its output is $a$, which is in $L_2$.
- **Ends in $b$.** It is outside $L_1$. Its output is $b$, which is outside $L_2$.

The output machine halts because it scans the finite input to its first blank, then handles the empty case or writes the last symbol. The three cases give $x \in L_1 \iff f(x) \in L_2$ for every $x$, so $L_1 \le_m L_2$.

The slide adds three notes about the function.

- **$f$ is a function, so every string is mapped to some string.** The three cases give an output for each input.
- **But not every string in $L_2$ or in $\overline{L_2}$ needs a pre-image**, that is, a string that $f$ maps onto it. The string $aa$ is in $\overline{L_2}$, yet $f$ never outputs $aa$, because it always outputs one symbol.
- **The m in $\le_m$ stands for "many-to-one".** Many strings may go to the same output: $a$, $ba$ and $bba$ all go to $a$.

### The Picture of a Mapping Reduction {slides:UD2-7} {#ud2-mapping-picture}

[Slide 7](#slide:UD2-7) draws the definition, and {{fig:ud2-mapping}} redraws it.

:::diagram ud2-mapping
A mapping reduction $f$ from Slide 7: the strings of $L_1$ go into $L_2$, the strings of $\overline{L_1}$ go into $\overline{L_2}$, and each lands in a smaller oval because not every string has a pre-image.
:::

:::explain
The left box is $\Sigma^*$, all strings, cut into $L_1$ on top and $\overline{L_1}$ below. The right box is $\Sigma^*$ again, cut into $L_2$ on top and $\overline{L_2}$ below. The blue lines from the top half of the left box end on a small oval inside $L_2$. The amber lines from the bottom half end on a small oval inside $\overline{L_2}$. No line crosses from top to bottom. Find the part of $L_2$ outside its oval: those strings are never an output of $f$.
:::

The [arrows between the lower halves](#fig:ud2-mapping) show why **the same $f$ also reduces $\overline{L_1}$ to $\overline{L_2}$**. This is an addition the later parts use. The definition says $x \in L_1 \iff f(x) \in L_2$, so also $x \notin L_1 \iff f(x) \notin L_2$, which is $x \in \overline{L_1} \iff f(x) \in \overline{L_2}$. In the small case above, $ab \notin L_1$ and $f(ab) = b \notin L_2$.

## Using a Reduction: Proposition, Pattern and Corollary {slides:UD2-8} {#ud2-reduction-corollary}

A reduction is useful because it carries answers from one language to the other. If we can decide $L_2$, we can decide $L_1$ by translating first.

[Slide 8](#slide:UD2-8) states the **proposition**: if $L_1 \le_m L_2$ and $L_2$ is decidable, then $L_1$ is decidable.

**Proof.** Let $f$ be the computable function with $x \in L_1 \iff f(x) \in L_2$ for every $x$, and let $M$ be a decider for $L_2$. The slide builds a decider for $L_1$:

1. Given $x \in \Sigma^*$, first compute $f(x)$.
2. Simulate $M$ on $f(x)$.
3. If $M$ accepts, accept; else reject.

It halts on every $x$: step 1 halts because $f$ is computable, and step 2 halts because $M$ is a decider. It answers correctly: it accepts $x$ exactly when $M$ accepts $f(x)$, that is when $f(x) \in L_2$, that is, by the reduction, when $x \in L_1$.

With the small case: a decider for $L_2 = \{a\}$ just checks that its input is the single letter $a$. On $x = bba$, step 1 computes $f(bba) = a$, step 2 accepts, so $bba$ is accepted, and indeed $bba$ ends in $a$.

The same construction with a recognizer $M$ for $L_2$ gives a recognizer for $L_1$ (an addition, needed for the corollary below). It still accepts exactly when $f(x) \in L_2$; it may loop when $f(x) \notin L_2$, which a recognizer is allowed to do.

### The General Pattern {slides:UD2-9} {#ud2-general-pattern}

[Slide 9](#slide:UD2-9) draws the proof as a machine, and {{fig:ud2-pattern}} redraws it.

:::diagram ud2-pattern
The general pattern of Slide 9: machine $H$ computes $f(w)$ from its input $w$ and passes it to the subroutine machine $R$, whose yes or no becomes $H$'s answer.
:::

:::explain
The large blue box is machine $H$. Its input $w$ enters from the left into the box "Compute $f$", which hands $f(w)$ to the amber box, the subroutine machine $R$. $R$'s two exits, YES in green and NO in red, leave $H$ as its answers. Find what $H$ does with $w$ itself after $f(w)$ is computed: nothing, because only $f(w)$ goes on.
:::

The slide writes the machine in words: $H$ = "On input $w$: transform the input $w$ into $f(w)$; run machine $R$ on $f(w)$; if $R$ accepts $f(w)$, then $H$ accepts $w$; if $R$ rejects $f(w)$, then $H$ rejects $w$." Here $R$ plays the part of $M$ on Slide 8, a machine for $L_2$, and $H$ is the machine for $L_1$. Think of it like this: $H$ is a translator who passes your question on to an expert, $R$, and repeats the expert's answer.

### The Corollary {slides:UD2-10} {#ud2-corollary}

The proposition carries "decidable" from $L_2$ back to $L_1$. Turned round, it carries "undecidable" forward from $L_1$ to $L_2$, and that is how reductions prove new languages hard.

[Slide 10](#slide:UD2-10) states the **corollary**. Let $L_1 \le_m L_2$.

- **If $L_1$ is undecidable, then $L_2$ is undecidable.** If $L_2$ were decidable, the proposition would make $L_1$ decidable.
- **If $L_1$ is not Turing recognizable, then $L_2$ is not Turing recognizable.** If $L_2$ were recognizable, the recognizer version of the construction would make $L_1$ recognizable.

The slide adds the intuition: if $L_1 \le_m L_2$, then **$L_1$ is not harder than $L_2$**. In other words, a solution to $L_2$ would give a solution to $L_1$.

:::steps Proving a language hard by a reduction {#ud2-reduction-steps}
These are the steps every example below follows. $L$ is the new language, and $K$ the known hard one.

1. **Choose $K$.** For "undecidable", take $K = A_{TM}$ or another undecidable language. For "not Turing recognizable", take $K = \overline{A_{TM}}$ or another language already known to be not recognizable.
2. **Write $K \le_m L$, in this direction.** The known language is on the left. The other direction proves nothing about $L$.
3. **Build $f$.** Describe what $f$ outputs on a well-formed input. It usually writes the description of a new machine with the input's parts built in. For malformed strings, test the encoding and choose a fixed output with the required membership. For example, malformed strings are outside $E_{TM}$ but inside $\overline{A_{TM}}$.
4. **Prove $x \in K \Rightarrow f(x) \in L$.**
5. **Prove $x \notin K \Rightarrow f(x) \notin L$.** Where membership depends on a machine's run, check whether it accepts, rejects or loops. Account for malformed strings in whichever implication applies to them.
6. **Conclude with the corollary.**
   - *$K$ undecidable:* $L$ is undecidable.
   - *$K$ not Turing recognizable:* $L$ is not Turing recognizable.
:::

:::question Which conclusion follows {#ud2-q-which-conclusion}
For each fact, say what follows about the language $L$, and why. If nothing follows, say so.

- **(a)** $A_{TM} \le_m L$.
- **(b)** $\overline{A_{TM}} \le_m L$.
- **(c)** $L \le_m A_{DFA}$, where $A_{DFA}$ is decidable.
- **(d)** $L \le_m A_{TM}$.
- **(e)** $A_{DFA} \le_m L$.
:::

:::solution
**Answer.**

- (a) $L$ is undecidable.
- (b) $L$ is not Turing recognizable, and so also undecidable.
- (c) $L$ is decidable.
- (d) $L$ is Turing recognizable.
- (e) Nothing follows.

**Why.**

1. (a) $A_{TM}$ is undecidable and is on the left of $\le_m$, so the corollary's first bullet gives: $L$ is undecidable.
2. (b) $\overline{A_{TM}}$ is not Turing recognizable, so the corollary's second bullet gives: $L$ is not Turing recognizable. A decidable language is recognizable, so $L$ is not decidable either.
3. (c) The decidable language is on the right, so the proposition gives: $L$ is decidable.
4. (d) $A_{TM}$ is Turing recognizable, by the universal TM of [part 23](#dc1-universal-tm). The recognizer version of the proposition gives: $L$ is Turing recognizable.
5. (e) A decidable language on the left says only that $L$ is at least as hard as an easy problem. For example, the decidable $\{a\}$ and the undecidable $A_{TM}$ both satisfy it: $A_{DFA} \le_m \{a\}$ by sending $\langle D, w \rangle$ to $a$ when $D$ accepts $w$ and to $b$ otherwise, which $f$ can compute because $A_{DFA}$ is decidable. And $A_{DFA} \le_m A_{TM}$ by sending $\langle D, w \rangle$ to $\langle M_D, w \rangle$, where $M_D$ is a TM that runs $D$ ([part 23](#dc1-decidable-languages)).

**Common wrong answer.** "(d) shows $L$ is undecidable, because $A_{TM}$ is undecidable." In (d) $A_{TM}$ is on the right. A hard language on the right gives no lower bound for $L$: the decidable $L_1$ of the small case of this chapter also reduces to $A_{TM}$.
:::

:::question Why the direction matters {#ud2-q-direction}
A classmate wants to prove that $\{a^nb^n \mid n \ge 1\}$ is undecidable. They write: "Let $f(w) = \langle M, w \rangle$, where $M$ is the $a^nb^n$ machine of part 20. Then $w \in \{a^nb^n\} \iff f(w) \in A_{TM}$. Since $A_{TM}$ is undecidable, so is $\{a^nb^n\}$." Is the reduction correct, and does the conclusion follow?
:::

:::solution
**Answer.** The reduction is correct: it shows $\{a^nb^n \mid n \ge 1\} \le_m A_{TM}$. The conclusion is wrong, because the reduction points the wrong way. The language is in fact decidable.

**Why.**

1. $f$ is computable: it writes the fixed description $\langle M \rangle$ followed by $w$, and halts.
2. The equivalence holds. For $w = aabb$, $M$ accepts $aabb$ (in 13 moves, [part 20](#tm1-anbn-machine)), so $f(aabb) \in A_{TM}$. For $w = aab$, $M$ rejects, so $f(aab) \notin A_{TM}$.
3. But the corollary needs the known hard language on the left: $A_{TM} \le_m L$. Here $A_{TM}$ is on the right, and the proposition only says that a decider for $A_{TM}$ would give one for $\{a^nb^n\}$. No decider for $A_{TM}$ exists, so this gives nothing.
4. The $a^nb^n$ machine halts on every input ([part 20](#tm1-recognizable-decidable)), so $\{a^nb^n \mid n \ge 1\}$ is decidable. A proof of the opposite must contain a mistake, and this is it.

**Common wrong answer.** "Any reduction between $L$ and an undecidable language makes $L$ undecidable." Only $K \le_m L$ with $K$ hard does that. Every Turing recognizable language reduces to $A_{TM}$, the easy ones included.
:::

:::question A reduction between two decidable languages {#ud2-q-parity}
Let $\Sigma = \{0, 1\}$. Let $L_1$ be the strings with an even number of 1s, and $L_2 = \{w \mid w \text{ has even length}\}$. Let $f(w) = 1^k$, where $k$ is the number of 1s in $w$.

- **(a)** Check $x \in L_1 \iff f(x) \in L_2$ on the inputs $\varepsilon$, $0$, $1$, $0110$ and $1011$.
- **(b)** Is $f$ many-to-one here? Which strings of $\overline{L_2}$ have no pre-image?
- **(c)** Use the decider for $L_2$ and $f$, as on Slide 8, to decide whether $1011 \in L_1$.
:::

:::solution
**Given.** $L_1$: even number of 1s. $L_2$: even length. $f(w) = 1^k$ with $k$ the number of 1s in $w$.

**Find.** (a) The check on five inputs. (b) Whether $f$ is many-to-one, and strings of $\overline{L_2}$ with no pre-image. (c) The Slide 8 decider's answer on $1011$.

**Method.** For each $x$, count its 1s to get $f(x)$, then compare "$x \in L_1$" with "$f(x) \in L_2$".

**(a) The check.** For $x = \varepsilon$: no 1s, so $k = 0$ and $f(\varepsilon) = \varepsilon$, of length 0, which is even. For $x = 0$: again $k = 0$ and $f(0) = \varepsilon$.

| $x$ | 1s in $x$ | $x \in L_1$? | $f(x)$ | $f(x) \in L_2$? | Why |
| :- | :-: | :-: | :- | :-: | :- |
| $\varepsilon$ | 0 | yes | $\varepsilon$ | yes | 0 ones; length 0 is even |
| $0$ | 0 | yes | $\varepsilon$ | yes | 0 ones; length 0 is even |
| $1$ | 1 | no | $1$ | no | 1 one; length 1 is odd |
| $0110$ | 2 | yes | $11$ | yes | $0 + 1 + 1 + 0 = 2$ ones; length 2 is even |
| $1011$ | 3 | no | $111$ | no | $1 + 0 + 1 + 1 = 3$ ones; length 3 is odd |

The two yes/no columns agree in all 5 rows. The number of 1s in $x$ is the length of $f(x)$, so they agree on every input.

**(b) Many-to-one.** Yes: $\varepsilon$ and $0$ both map to $\varepsilon$, and so would $00$, $000$ and every string of 0s. Every output is a string of 1s, so a string of $\overline{L_2}$ that contains a 0, such as $010$ of length 3, has no pre-image.

**(c) The decider.** Step 1 computes $f(1011) = 111$. Step 2 runs the even-length decider on $111$: its length 3 is odd, so it rejects. Step 3 rejects $1011$.

**Check.** Count the 1s of $1011$ directly: $1 + 0 + 1 + 1 = 3$, which is odd, so $1011 \notin L_1$.

**Answer.** (a) The equivalence holds on all five inputs. (b) $f$ is many-to-one; strings containing a 0, such as $010$, have no pre-image. (c) The decider **rejects** $1011$.
:::

## $E_{TM}$: Is a Machine's Language Empty? {slides:UD2-11} {#ud2-etm}

For deterministic finite automata (DFAs), emptiness was decidable by a search of the state graph ([part 23](#dc1-decidable-languages)). For Turing machines, a search cannot work, because a TM can run for ever on one input. The slides now prove that this question is not even Turing recognizable.

[Slide 11](#slide:UD2-11) introduces

$$
E_{TM} = \{\langle M \rangle \mid M \text{ is a TM and } L(M) = \emptyset\}
$$

and claims $\overline{A_{TM}} \le_m E_{TM}$. The plan: build a computable $f$ that takes $\langle M, w \rangle$ and outputs a description $\langle M' \rangle$ such that

$$
M \text{ does not accept } w \iff L(M') = \emptyset
$$

The slide writes the new machine as $M`$; these notes write $M'$.

### The Reduction Function for $E_{TM}$ {slides:UD2-12} {#ud2-etm-f}

The trick is to build a machine whose whole language depends on one hidden question: does $M$ accept $w$? [Slide 12](#slide:UD2-12) gives $f$.

**Input** $\langle M, w \rangle$. **Output** $\langle M' \rangle$, where $M'$ on input $x$ does this:

1. Simulate $M$ on $w$. ($M'$ has the descriptions of $M$ and $w$ **hardcoded**, that is, written into its own rules, so it needs nothing from its input to do this.)
2. If $M$ accepts $w$, accept if $x = w$.
3. Else reject.

$f$ itself never runs $M$. It only writes out the rules of $M'$, with $\langle M \rangle$ and $w$ copied in, and halts. That is a fixed text-copying job, so $f$ is computable even though $M'$ may run for ever.

{{fig:ud2-etm-machine}} draws $M'$.

:::diagram ud2-etm-machine
The machine $M'$ built by $f$ for $E_{TM}$: it ignores its input $x$ until it has simulated $M$ on the hardcoded $w$, and accepts only $x = w$, and only if $M$ accepted $w$.
:::

:::explain
Input $x$ enters on the left. The first box simulates $M$ on $w$; both $M$ and $w$ sit inside $M'$, in the shaded strip. Three arrows leave it: "$M$ accepts $w$" goes on to the test $x = w$; "$M$ rejects $w$" goes to reject, in red; "$M$ loops on $w$" is grey and dashed and goes nowhere. The test $x = w$ sends yes to accept in green and no to reject. Find every path to accept: there is one, and it needs both "$M$ accepts $w$" and "$x = w$".
:::

**Proof of correctness**, as on the slide, with the loop case added.

- **$M$ does not accept $w$ $\Rightarrow$ $L(M') = \emptyset$.** If $M$ rejects $w$, then $M'$ rejects every $x$. If $M$ loops on $w$, then $M'$ loops on every $x$ at step 1. Either way $M'$ accepts no input. The slides mention only rejecting; the loop case gives $L(M') = \emptyset$ too, because a machine that loops on $x$ does not accept $x$.
- **$M$ accepts $w$ $\Rightarrow$ $L(M') = \{w\}$.** Then $M'$ accepts exactly the input $x = w$, so $L(M')$ holds one string and is not empty.
- **Therefore** $M$ does not accept $w \iff L(M') = \emptyset$, which is $\langle M, w \rangle \in \overline{A_{TM}} \iff f(\langle M, w \rangle) \in E_{TM}$. **Hence $\overline{A_{TM}} \le_m E_{TM}$.**

One detail the slides leave out (an addition): $\overline{A_{TM}}$ also contains every string that is not of the form $\langle M, w \rangle$. $f$ maps each such string to the description of a machine that rejects everything, which is in $E_{TM}$, so the equivalence holds for those strings too.

**Conclusion.** $\overline{A_{TM}}$ is not Turing recognizable ([part 25](#ud1-atm-undecidable)). By the corollary, **$E_{TM}$ is not Turing recognizable**, as the slide concludes.

Here is $f$ on three concrete inputs, with $M_1$ the $a^nb^n$ machine of [part 20](#tm1-anbn-machine) and $M_{loop}$ the one-state machine of [part 20](#tm1-recognizable-decidable) that moves right for ever.

| Input to $f$ | What $M$ does on $w$ | $L(M')$ | In $\overline{A_{TM}}$? | Output in $E_{TM}$? |
| :- | :- | :- | :-: | :-: |
| $\langle M_1, ab \rangle$ | accepts | $\{ab\}$ | no | no |
| $\langle M_1, aab \rangle$ | rejects | $\emptyset$ | yes | yes |
| $\langle M_{loop}, a \rangle$ | loops | $\emptyset$ | yes | yes |

In each row the last two columns agree, which is exactly what $\le_m$ asks.

:::pitfall Two mistakes with this reduction
- **Letting $f$ run $M$ on $w$ to decide what to output.** It is tempting to write "if $M$ accepts $w$, output a machine with a non-empty language". But on $\langle M_{loop}, a \rangle$ that $f$ would wait for ever, so it is not computable. $f$ only builds $M'$; the simulation happens later, inside $M'$.
- **Reading "$L(M') = \emptyset$" as "$M'$ rejects every input".** In the third row $M'$ rejects nothing: it loops on every input. Its language is still empty, because it accepts nothing.
:::

:::question The language of all strings {#ud2-q-all-tm}
Let $ALL_{TM} = \{\langle M \rangle \mid M \text{ is a TM and } L(M) = \Sigma^*\}$. Show $A_{TM} \le_m ALL_{TM}$: give $f$, prove both directions including the case where $M$ loops on $w$, and state what follows about $ALL_{TM}$. Then give $f$'s answer on $\langle M_1, aab \rangle$, where $M_1$ is the $a^nb^n$ machine.
:::

:::solution
**Given.** $A_{TM} = \{\langle M, w \rangle \mid M \text{ accepts } w\}$, undecidable. $ALL_{TM}$ as defined. $M_1$ accepts exactly $\{a^nb^n \mid n \ge 1\}$ and halts on every input.

**Find.** A computable $f$ with $\langle M, w \rangle \in A_{TM} \iff f(\langle M, w \rangle) \in ALL_{TM}$, the conclusion, and $f(\langle M_1, aab \rangle)$.

**Method.** Build an $M'$ that ignores its input and copies $M$'s answer on $w$, so its language is everything or nothing.

1. **The function.** On input $\langle M, w \rangle$, $f$ outputs $\langle M' \rangle$, where $M'$ on input $x$: simulates $M$ on the hardcoded $w$, and accepts if $M$ accepts $w$. If $M$ rejects $w$, $M'$ rejects. $f$ only writes this description, so it is computable. On a string not of the form $\langle M, w \rangle$, $f$ outputs a machine that rejects everything.
2. **$\langle M, w \rangle \in A_{TM} \Rightarrow L(M') = \Sigma^*$.** $M$ accepts $w$, so on every $x$ the simulation ends in accept, and $M'$ accepts $x$.
3. **$\langle M, w \rangle \notin A_{TM} \Rightarrow L(M') \ne \Sigma^*$.** If $M$ rejects $w$, $M'$ rejects every $x$, so $L(M') = \emptyset$. If $M$ loops on $w$, $M'$ loops on every $x$, so again $L(M') = \emptyset$. A string not of the form $\langle M, w \rangle$ is not in $A_{TM}$ and is sent to a machine with $L = \emptyset$. And $\emptyset \ne \Sigma^*$, because $\Sigma^*$ contains $\varepsilon$.
4. **The conclusion.** $A_{TM}$ is undecidable, so by the corollary **$ALL_{TM}$ is undecidable**.
5. **The concrete input.** $M_1$ rejects $aab$, since $aab$ has 2 a's and 1 b. So $f(\langle M_1, aab \rangle)$ is a machine that rejects every input; its language is $\emptyset$.

**Check.** On the concrete input, compare both sides: $\langle M_1, aab \rangle \notin A_{TM}$, and $\emptyset \ne \Sigma^*$, so $f(\langle M_1, aab \rangle) \notin ALL_{TM}$. Both sides say no.

**Answer.** $A_{TM} \le_m ALL_{TM}$ by the $f$ above, so **$ALL_{TM}$ is undecidable**. On $\langle M_1, aab \rangle$, $f$ outputs a machine whose language is $\emptyset$, which is not in $ALL_{TM}$.
:::

## $EQ_{TM}$: Do Two Machines Have the Same Language? {slides:UD2-13} {#ud2-eqtm}

Once one language is known to be hard, it can be the starting point of the next reduction. [Slide 13](#slide:UD2-13) uses $E_{TM}$, just shown not Turing recognizable, to treat

$$
EQ_{TM} = \{\langle M_1, M_2 \rangle \mid M_1, M_2 \text{ are TMs and } L(M_1) = L(M_2)\}
$$

The claim is $E_{TM} \le_m EQ_{TM}$: a computable $f$ that takes $\langle M \rangle$ and outputs $\langle M_1, M_2 \rangle$ with $L(M) = \emptyset \iff L(M_1) = L(M_2)$.

{slides:UD2-14}

[Slide 14](#slide:UD2-14) gives $f$ on a valid description $\langle M \rangle$. First check the syntax of the input. A malformed input is outside $E_{TM}$. Map it to $\langle M_\varepsilon, M_{rej} \rangle$, where $M_\varepsilon$ accepts just $\varepsilon$ and $M_{rej}$ rejects every string. Their languages differ, so the output is outside $EQ_{TM}$.

For a valid description, use these steps.

1. Set $M_1 := M$: the first output machine is $M$ itself.
2. Construct a TM $M_2$ that rejects all inputs, so $L(M_2) = \emptyset$.

**Output** $\langle M_1, M_2 \rangle$. Checking the syntax and writing the appropriate descriptions are computable, so $f$ is computable on every input.

{slides:UD2-15}

**Proof of correctness** ([Slide 15](#slide:UD2-15)). The slide writes one chain:

$$
L(M) = \emptyset \iff L(M_1) = \emptyset \iff L(M_1) = L(M_2)
$$

The first $\iff$ holds because $M_1$ is $M$. The second holds because $L(M_2) = \emptyset$, so "$L(M_1)$ equals $L(M_2)$" says exactly "$L(M_1)$ is empty". Therefore $L(M) = \emptyset \iff L(M_1) = L(M_2)$, and **hence $E_{TM} \le_m EQ_{TM}$**.

The slide adds "**similarly, other direction can also be proved**". Each $\iff$ in the chain is two implications, left to right and right to left. The argument above covers both, since each step says two statements are equal. These notes read the slide's remark this way. (It cannot mean $EQ_{TM} \le_m E_{TM}$, which the slides never claim.)

Since $E_{TM}$ is not Turing recognizable, the corollary gives: **$EQ_{TM}$ is not Turing recognizable.**

For example, with $M = M_1$ the $a^nb^n$ machine, $f(\langle M_1 \rangle) = \langle M_1, M_{rej} \rangle$, writing $M_{rej}$ for the machine that rejects everything. $L(M_1) = \{a^nb^n \mid n \ge 1\} \ne \emptyset$, and $L(M_1) \ne \emptyset = L(M_{rej})$: both sides say no.

## $CON_{TM}$: Is One Language the Concatenation of Two Others? {slides:UD2-16} {#ud2-contm}

The same copying trick works for a question about concatenation. The **concatenation** of two languages, $A \cdot B$, is the set of strings $uv$ with $u \in A$ and $v \in B$ (page A). [Slide 16](#slide:UD2-16) defines

$$
CON_{TM} = \{\langle M_1, M_2, M_3 \rangle \mid M_1, M_2, M_3 \text{ are TMs and } L(M_1) = L(M_2) \cdot L(M_3)\}
$$

and claims $EQ_{TM} \le_m CON_{TM}$. The input is a pair $\langle N_1, N_2 \rangle$; the slide uses the letters $N_1, N_2$ for the input machines so that $M_1, M_2, M_3$ can name the output. We need $L(N_1) = L(N_2) \iff L(M_1) = L(M_2) \cdot L(M_3)$.

{slides:UD2-17}

**The function** ([Slide 17](#slide:UD2-17)). First check whether the input encodes a pair of machines. A malformed string is outside $EQ_{TM}$. Output $\langle M_\varepsilon,M_{rej},M_\varepsilon \rangle$. The first language is $\{\varepsilon\}$, while the concatenation of the last two is $\emptyset \cdot \{\varepsilon\} = \emptyset$. The output is therefore outside $CON_{TM}$.

For a valid pair $\langle N_1, N_2 \rangle$, use these steps.

1. Set $M_1 := N_1$ and $M_2 := N_2$.
2. Set $M_3 := M_\varepsilon$, so $L(M_3) = \{\varepsilon\}$.

Output $\langle M_1, M_2, M_3 \rangle$. The syntax check and both ways of writing an output halt.

{slides:UD2-18}

**Proof of correctness** ([Slide 18](#slide:UD2-18)). Concatenating with $\{\varepsilon\}$ changes nothing: $u\varepsilon = u$ for every string $u$, so $L(N_2) \cdot \{\varepsilon\} = L(N_2)$. Hence

$$
L(N_1) = L(N_2) \iff L(N_1) = L(N_2) \cdot \{\varepsilon\} \iff L(M_1) = L(M_2) \cdot L(M_3)
$$

and **$EQ_{TM} \le_m CON_{TM}$**. The slide prints the subscripts out of place, $E_{QTM}$ and an unsubscripted TM after the last name, a typesetting slip for the reduction just proved. Since $EQ_{TM}$ is not Turing recognizable, **$CON_{TM}$ is not Turing recognizable.**

{{fig:ud2-copy-reductions}} puts the two copying reductions side by side.

:::diagram ud2-copy-reductions
The two reductions that copy their input machines: $f$ for $E_{TM} \le_m EQ_{TM}$ adds a machine with empty language, and $f$ for $EQ_{TM} \le_m CON_{TM}$ adds a machine with language $\{\varepsilon\}$.
:::

:::explain
Each row is one reduction function, input on the left and output on the right. The machines copied unchanged are blue. The one new machine in each output is amber: $M_2$ with $L = \emptyset$ in the top row, $M_3$ with $L = \{\varepsilon\}$ in the bottom row. Under each output is the condition the output satisfies. Find the new machine whose language leaves the other language unchanged when concatenated with it.
:::

:::question A subset question about machines {#ud2-q-sub-tm}
Let $SUB_{TM} = \{\langle M_1, M_2 \rangle \mid M_1, M_2 \text{ are TMs and } L(M_1) \subseteq L(M_2)\}$. Give a reduction $E_{TM} \le_m SUB_{TM}$, prove both directions, and say what follows. Then give the output for $\langle M_1 \rangle$, with $M_1$ the $a^nb^n$ machine, and check it.
:::

:::solution
**Given.** $E_{TM}$, not Turing recognizable (this chapter). $SUB_{TM}$ as defined. $L(M_1) = \{a^nb^n \mid n \ge 1\}$.

**Find.** A computable $f$ with $L(M) = \emptyset \iff f(\langle M \rangle) \in SUB_{TM}$; the conclusion; $f(\langle M_1 \rangle)$.

**Method.** Copy $M$ and pair it with a machine whose language is empty: a language is a subset of $\emptyset$ exactly when it is empty.

1. **The function.** On a valid $\langle M \rangle$, output $\langle M, M_{rej} \rangle$, where $L(M_{rej}) = \emptyset$. A malformed string is outside $E_{TM}$, so output $\langle M_\varepsilon, M_{rej} \rangle$. This pair is outside $SUB_{TM}$ because $\varepsilon \notin L(M_{rej})$. Checking the syntax and writing the output make $f$ computable.
2. **$L(M) = \emptyset \Rightarrow L(M) \subseteq L(M_{rej})$.** The empty set is a subset of every set, $\emptyset$ included.
3. **$L(M) \ne \emptyset \Rightarrow L(M) \not\subseteq L(M_{rej})$.** $L(M)$ holds some string $u$, and $u \notin \emptyset$.
4. **The conclusion.** $E_{TM} \le_m SUB_{TM}$ and $E_{TM}$ is not Turing recognizable, so **$SUB_{TM}$ is not Turing recognizable**.
5. **The concrete input.** $f(\langle M_1 \rangle) = \langle M_1, M_{rej} \rangle$.

**Check.** $ab \in L(M_1)$ (accepted in 5 moves in part 20) and $ab \notin \emptyset$, so $L(M_1) \not\subseteq L(M_{rej})$ and the output is not in $SUB_{TM}$. On the other side $L(M_1) \ne \emptyset$, so $\langle M_1 \rangle \notin E_{TM}$. Both sides say no.

**Answer.** $f(\langle M \rangle) = \langle M, M_{rej} \rangle$ shows $E_{TM} \le_m SUB_{TM}$, so **$SUB_{TM}$ is not Turing recognizable**. For $M_1$ the output is $\langle M_1, M_{rej} \rangle$, correctly outside $SUB_{TM}$.
:::

## $REG_{TM}$: Is a Machine's Language Regular? {slides:UD2-19} {#ud2-regtm}

Now a question about the kind of language a machine has. [Slide 19](#slide:UD2-19) defines

$$
REG_{TM} = \{\langle M \rangle \mid M \text{ is a TM and } L(M) \text{ is regular}\}
$$

and claims $\overline{A_{TM}} \le_m REG_{TM}$, by a computable $f$ from $\langle M, w \rangle$ to $\langle M' \rangle$ with: $M$ does not accept $w \iff L(M')$ is regular.

The idea is the same as for $E_{TM}$, with one change. When $M$ accepts $w$, the language of $M'$ should become one that is **not** regular, so that "regular" and "$M$ does not accept $w$" line up.

{slides:UD2-20}

**The function** ([Slide 20](#slide:UD2-20)). Input $\langle M, w \rangle$. Output $\langle M' \rangle$, where $M'$, with $M$ and $w$ hardcoded, on input $x$:

1. Simulates $M$ on $w$.
2. If $M$ accepts $w$, checks whether $x$ has the form $0^n1^n$. If so it accepts, else it rejects.
3. If $M$ rejects $w$, rejects.

{{fig:ud2-reg-machine}} draws $M'$.

:::diagram ud2-reg-machine
The machine $M'$ built by $f$ for $REG_{TM}$: after simulating $M$ on the hardcoded $w$, it accepts exactly the inputs of the form $0^n1^n$, and only if $M$ accepted $w$.
:::

:::explain
The layout is the same as for $E_{TM}$: input $x$ on the left, the simulation of $M$ on $w$ first, and three exits. Here the exit "$M$ accepts $w$" leads to the test "is $x$ of the form $0^n1^n$?" in place of "$x = w$". Rejecting is red, accepting is green, and the dashed grey loop exit goes nowhere. Find the box that makes this $M'$ differ from the $E_{TM}$ one.
:::

{slides:UD2-21}

**Proof of correctness** ([Slide 21](#slide:UD2-21)), with the loop case added.

- **$M$ does not accept $w$ $\Rightarrow$ $L(M') = \emptyset$, which is regular.** If $M$ rejects $w$, $M'$ rejects every $x$. If $M$ loops on $w$, $M'$ loops on every $x$, and still accepts nothing (the slides cover only rejecting). The empty language is regular: a DFA with no accept state recognizes it.
- **$M$ accepts $w$ $\Rightarrow$ $L(M') = \{0^n1^n \mid n \ge 0\}$, which is not regular.** That language is not regular by the pumping lemma for regular languages (page A). Including $n = 0$, the empty string, does not change this.
- **Therefore** $M$ does not accept $w \iff L(M')$ is regular. **Hence $\overline{A_{TM}} \le_m REG_{TM}$**, and since $\overline{A_{TM}}$ is not Turing recognizable, **$REG_{TM}$ is not Turing recognizable**.

As for $E_{TM}$, strings that are not of the form $\langle M, w \rangle$ belong to $\overline{A_{TM}}$ and must go into $REG_{TM}$. $f$ maps them to a machine that rejects everything, whose language $\emptyset$ is regular.

With $M_1$, the $a^nb^n$ machine: $f(\langle M_1, ab \rangle)$ gives an $M'$ with $L(M') = \{0^n1^n \mid n \ge 0\}$, not regular, and indeed $M_1$ accepts $ab$. $f(\langle M_1, aab \rangle)$ gives $L(M') = \emptyset$, regular, and indeed $M_1$ does not accept $aab$.

The slide ends with a remark about context-free languages (CFLs). It reads: **a similar approach can be used to show that checking whether the language of a TM is a CFL or not is undecidable**. {{q:ud2-q-cfl-tm}} carries this out.

{{fig:ud2-chain}} collects the reductions of this chapter.

:::diagram ud2-chain
The reductions of this deck as a chain: from $\overline{A_{TM}}$ to $E_{TM}$, then to $EQ_{TM}$ and $CON_{TM}$, and from $\overline{A_{TM}}$ to $REG_{TM}$; each arrow passes on "not Turing recognizable".
:::

:::explain
Each box is a language; red boxes are not Turing recognizable. The source of everything, on the left, is $\overline{A_{TM}}$, marked with the fact from part 25. Each arrow is one reduction $\le_m$, labelled with the slides it comes from, and points from the known language to the new one. Follow the longest path: $\overline{A_{TM}}$ to $E_{TM}$ to $EQ_{TM}$ to $CON_{TM}$. Find the arrow whose function builds a machine that checks $0^n1^n$.
:::

:::question Is a machine's language context free? {#ud2-q-cfl-tm}
Let $CFL_{TM} = \{\langle M \rangle \mid M \text{ is a TM and } L(M) \text{ is context free}\}$. Follow the $REG_{TM}$ reduction to show $\overline{A_{TM}} \le_m CFL_{TM}$: give $M'$, prove both directions, including the loop case, and state the conclusion.
:::

:::solution
**Given.** $\overline{A_{TM}}$ is not Turing recognizable (part 25). $\{a^nb^nc^n \mid n \ge 0\}$ is not context free, by the pumping lemma for context-free languages (page B). $\emptyset$ is context free: a grammar with no rules for its start variable generates nothing.

**Find.** A computable $f$ with $\langle M, w \rangle \in \overline{A_{TM}} \iff f(\langle M, w \rangle) \in CFL_{TM}$, and the conclusion.

**Method.** As for $REG_{TM}$, but when $M$ accepts $w$ the language of $M'$ must be one that is not context free. $0^n1^n$ will not do, because it is context free.

1. **The function.** On $\langle M, w \rangle$, $f$ outputs $\langle M' \rangle$, where $M'$ on input $x$ simulates $M$ on the hardcoded $w$. If $M$ accepts $w$, $M'$ accepts $x$ when $x$ has the form $a^nb^nc^n$, and rejects otherwise. If $M$ rejects $w$, $M'$ rejects. Strings not of the form $\langle M, w \rangle$ go to a machine that rejects everything. $f$ only writes descriptions, so it is computable.
2. **$M$ does not accept $w$ $\Rightarrow$ $L(M') = \emptyset$.** If $M$ rejects $w$, $M'$ rejects every $x$; if $M$ loops on $w$, $M'$ loops on every $x$. Either way $M'$ accepts nothing, and $\emptyset$ is context free.
3. **$M$ accepts $w$ $\Rightarrow$ $L(M') = \{a^nb^nc^n \mid n \ge 0\}$**, which is not context free.
4. **The conclusion.** $M$ does not accept $w \iff L(M')$ is context free, so $\overline{A_{TM}} \le_m CFL_{TM}$, and by the corollary **$CFL_{TM}$ is not Turing recognizable**, so in particular it is undecidable.

**Check.** Take $M_1$, the $a^nb^n$ machine. On $\langle M_1, ab \rangle$, $M_1$ accepts, so $L(M') = \{a^nb^nc^n\}$, not context free: both sides say no. On $\langle M_1, aab \rangle$, $M_1$ rejects, so $L(M') = \emptyset$, context free: both sides say yes.

**Common wrong answer.** "Reuse the $REG_{TM}$ machine unchanged." Its $\{0^n1^n\}$ is context free, so then $L(M')$ is context free in both cases, and the equivalence fails whenever $M$ accepts $w$.

**Answer.** $f(\langle M, w \rangle) = \langle M' \rangle$ with the test $x = a^nb^nc^n$ shows $\overline{A_{TM}} \le_m CFL_{TM}$, so **$CFL_{TM}$ is not Turing recognizable**, and checking whether a TM's language is context free is undecidable.
:::

:::question The complement of $E_{TM}$ {#ud2-q-ne-tm}
The chapter shows $E_{TM}$ is not Turing recognizable. Show that its complement $\overline{E_{TM}}$, the machines that accept at least one string, is Turing recognizable, and conclude whether $\overline{E_{TM}}$ is decidable. Show the first few rounds of your recognizer on a machine $M$ that accepts only the string $ab$, over $\Sigma = \{a, b\}$.
:::

:::solution
**Answer.** $\overline{E_{TM}}$ is Turing recognizable: run $M$ on all strings at once, a few steps at a time, and accept as soon as one run accepts. It is not decidable, because then $E_{TM}$, its complement, would be decidable too.

**Why.**

1. Running $M$ on the strings one after another fails: if $M$ loops on $\varepsilon$, the recognizer never gets to $ab$. So it **dovetails**, the method of [part 24](#dc2-closure-of-decidable-and-recognizable-la): in round $i$ it runs $M$ for $i$ steps on each of the first $i$ strings in shortlex order $\varepsilon, a, b, aa, ab, \dots$
2. Suppose $M$ accepts some string $u$ in $t$ steps, and $u$ is the $j$-th string in the order. Then in every round $i$ with $i \ge t$ and $i \ge j$, the run on $u$ reaches acceptance. So the recognizer accepts.
3. If $L(M) = \emptyset$, no run ever accepts, and the recognizer runs for ever, which a recognizer may do.
4. On the machine $M$ that accepts only $ab$, $ab$ is the 5th string of the order. Rounds 1 to 4 do not try $ab$ at all, since round $i$ tries only the first $i$ strings. From round 5 on, $ab$ is tried with $i \ge 5$ steps; as soon as $i$ reaches the number of steps $M$ needs on $ab$, the recognizer accepts.
5. If $\overline{E_{TM}}$ were decidable, swapping accept and reject in its decider would decide $E_{TM}$, which is not even Turing recognizable. So $\overline{E_{TM}}$ is recognizable but not decidable.

**Common wrong answer.** "$E_{TM}$ is not recognizable, so its complement is not recognizable either." Complements do not share recognizability. Here the complement is recognizable, just as $A_{TM}$ is recognizable while $\overline{A_{TM}}$ is not.
:::

{slides:UD2-11}

:::question Machines that halt on exactly 2024 inputs {#ud2-q-ts11-3}
From Tutorial Sheets #11, Question 3. Give the reduction $\overline{H_{TM}}\le_m L_r$, where $L_r=\{\langle M\rangle\mid M\text{ is a Turing machine that halts on exactly }2024\text{ input strings}\}$. Construct the reduction function and prove it correct to show that $L_r$ is not Turing recognizable. Use the indicated reduction without Rice’s theorem.
:::

:::solution
**Given.** $H_{TM}$ is the language of encoded pairs $\langle M,w\rangle$ on which $M$ halts on $w$. Halting includes acceptance or rejection. The complement $\overline{H_{TM}}$ is not Turing recognizable. Indeed $H_{TM}$ is recognizable by simulation and is undecidable. A recognizer for its complement would allow the two recognizers to be run in parallel to decide $H_{TM}$, by waiting for whichever one accepts.

**Find.** A total computable function $f$ with $y\in\overline{H_{TM}}$ exactly when $f(y)\in L_r$.

**Method.** Make the output machine halt immediately on a fixed set of 2024 inputs. Let the source computation control whether the output machine halts outside that set.

Pick the binary input alphabet for the constructed machines. Set $S=\{0^i\mid 0\le i<2024\}$. The exponents run from 0 through 2023. Distinct exponents give distinct lengths, so the set has $(2023-0)+1=2023+1=2024$ strings including $\varepsilon$. Membership in $S$ is decided by scanning the word and checking that it consists entirely of 0s and has length below 2024.

On a valid input $y=\langle M,w\rangle$, $f$ writes the description of a machine $N$ with $M$ and $w$ fixed inside it. On its own input $x$, $N$ follows this procedure.

| Case | What $N$ does |
| :- | :- |
| $x\in S$ | Accept after the finite membership test. |
| $x\notin S$ and the simulation of $M$ on $w$ halts | Halt and reject $x$. |
| $x\notin S$ and the simulation of $M$ on $w$ is still running | Continue simulating. |

The test for $S$ happens first. Thus the last two rows apply only after the first test says no. $f$ can write these instructions with a copy of the encoded machine and the fixed input without running $M$ at all. If $y$ is malformed, $f$ instead writes a fixed machine that accepts on $S$ and runs forever outside $S$. Parsing is finite, so $f$ is total and computable.

1. **Valid source pair with a looping run.** $M$ never halts on $w$. The output machine halts precisely on $S$. So $y\in\overline{H_{TM}}$ and $f(y)\in L_r$.
2. **Valid source pair with a halting run.** $N$ halts on $S$ by its first rule. It also halts on every string outside $S$ because each simulation there eventually stops. There is an extra halting input $0^{2024}$, so $N$ already has more than 2024 halting inputs. Thus $y\notin\overline{H_{TM}}$ and $f(y)\notin L_r$. This holds whether $M$ accepted or rejected.
3. **Malformed source string.** It is outside $H_{TM}$ and hence in its complement. The fixed output halts on precisely $S$, so it lands in $L_r$.

For traces, let $w=\varepsilon$. In the first case take a source machine that moves right forever, writing back each symbol. In the second use a source machine that moves right once and rejects, also writing back the symbol it reads. Those rules apply on both binary letters and on blank.

| Source machine on $w$ | Output run on $\varepsilon$ | Output run on $0^{2024}$ | Reduction outcome |
| :- | :- | :- | :- |
| Move right forever | Passes the $S$ test and accepts. | Fails the $S$ test. Each simulated step moves right again, so the output loops. | The output is in $L_r$. |
| Move right and reject | Passes the $S$ test and accepts. | Fails the $S$ test. After one simulated step the source rejects, so the output halts and rejects. | The output is outside $L_r$. |

Since $f$ preserves membership in both directions, a recognizer for $L_r$ could be run on $f(y)$ to recognize $\overline{H_{TM}}$. That contradicts the given nonrecognizability.

**Check.** In the looping case, the halting set has one word at each length from 0 through 2023 and none at later lengths. In the halting case, even at length 2024 alone there are $2^{2024}$ binary words, all outside $S$ and all halting. Disregarding the reject halt would leave the second case with only the original 2024 halting inputs.

**Answer.** The computable function $f$ shows $\overline{H_{TM}}\le_m L_r$. Therefore $L_r$ is **not Turing recognizable**.
:::

{slides:UD2-8}

:::question Reducing acceptance to halting {#ud2-q-ts11-6a}
From Tutorial Sheets #11, Question 6a. Prove by a reduction that $HALT=\{\langle M,w\rangle\mid M\text{ is a Turing machine and }M\text{ halts on }w\}$ is undecidable.
:::

:::solution
**Given.** The acceptance problem $A_{TM}=\{\langle M,w\rangle\mid M\text{ accepts }w\}$ is undecidable. $HALT$ includes a pair when the machine either accepts or rejects its input.

**Find.** A reduction proving $HALT$ undecidable.

**Method.** Use $A_{TM}$ as the source. Change source rejection into an infinite run in the target.

For valid $y=\langle M,w\rangle$ output $f(y)=\langle N,w\rangle$. The machine $N$ on its input $x$ simulates $M$ on $x$ and uses the following rules.

| Outcome of simulated $M$ on $x$ | Behavior of $N$ on $x$ |
| :- | :- |
| Accept | Halt and accept. |
| Reject | Enter a state that moves right forever on every tape symbol, writing each symbol back. |
| Still running | Continue the simulation for the next step. |

For a malformed source string, output a fixed pair consisting of a machine that moves right forever and its empty input. The conversion halts because it validates the encoding and builds a fixed simulation wrapper around the supplied machine description. It need not discover whether that simulation will halt.

1. If $M$ accepts $w$, the simulation sees acceptance at a finite step, so $N$ halts on $w$. The source and target pairs are both members.
2. If $M$ rejects $w$, $N$ moves right forever after seeing rejection. The source and target pairs are both outside their languages.
3. If $M$ loops on $w$, the simulation never reports a halting state. So $N$ keeps simulating forever, and neither pair belongs to its language.
4. If the source input is malformed, it is outside $A_{TM}$ and the fixed target is outside $HALT$.

For a trace take a source machine $J$ on the alphabet $\{a,b\}$. Its one running state is its start. Each move writes back the scanned symbol and moves right, entering $q_A$ on a and $q_R$ on b or blank. On `a` the simulated first move reaches $q_A$, so the wrapper halts. On `b` the first move reaches $q_R$, so the wrapper enters its right-moving state. The next step moves right on blank and leaves the wrapper in that state, and all later steps do the same.

**Check.** Read $J$'s accepted words from its single test. They are the words beginning with a. The wrapped machine's halting set has the same description because reaching $q_R$ in the simulation makes the wrapper move right without a stopping rule. In particular $J$ itself halts on `b`. Using $J$ unchanged as the target would incorrectly make that pair a yes instance of $HALT$.

If $HALT$ had a decider, run it on the output of $f$. The four cases show that this would decide $A_{TM}$, a contradiction.

**Answer.** $A_{TM}\le_m HALT$, so $HALT$ is **undecidable**.
:::

## Quick Revision: Reductions {slides:none} {#ud2-rev-reductions}

:::recap Definitions {#ud2-rev-definitions}
- A TM with output has a read-only ==input== tape, a read-write ==work== tape and a write-only ==output== tape. [TM with output](#ud2-tm-output)
- $f$ is computable if some TM with output ==halts with $f(x)$ on its output tape for every $x$==. [Mapping reductions](#ud2-mapping-reduction)
- $L_1 \le_m L_2$ means a computable $f$ with ==$x \in L_1 \iff f(x) \in L_2$== for every $x$. [Mapping reductions](#ud2-mapping-reduction)
- The m in $\le_m$ stands for ==many-to-one==. [Mapping reductions](#ud2-mapping-reduction)
- The same $f$ also gives ==$\overline{L_1} \le_m \overline{L_2}$==. [Picture](#ud2-mapping-picture)
:::

:::recap What a reduction proves {#ud2-rev-conclusions}
| If $L_1 \le_m L_2$ and | then | Where |
| :- | :- | :- |
| $L_2$ is decidable | $L_1$ is ==decidable== | [Proposition](#ud2-reduction-corollary) |
| $L_1$ is undecidable | $L_2$ is ==undecidable== | [Corollary](#ud2-corollary) |
| $L_1$ is not Turing recognizable | $L_2$ is ==not Turing recognizable== | [Corollary](#ud2-corollary) |
:::

:::recap The reductions on the slides {#ud2-rev-examples}
| Reduction | $f$ outputs | Conclusion | Where |
| :- | :- | :- | :- |
| $\overline{A_{TM}} \le_m E_{TM}$ | $M'$: if $M$ accepts $w$, accept ==only $x = w$== | $E_{TM}$ ==not Turing recognizable== | [E_TM](#ud2-etm-f) |
| $E_{TM} \le_m EQ_{TM}$ | $\langle M, M_2 \rangle$ with $L(M_2) =$ ==$\emptyset$== | $EQ_{TM}$ not Turing recognizable | [EQ_TM](#ud2-eqtm) |
| $EQ_{TM} \le_m CON_{TM}$ | $\langle N_1, N_2, M_3 \rangle$ with $L(M_3) =$ ==$\{\varepsilon\}$== | $CON_{TM}$ not Turing recognizable | [CON_TM](#ud2-contm) |
| $\overline{A_{TM}} \le_m REG_{TM}$ | $M'$: if $M$ accepts $w$, accept ==$0^n1^n$== | $REG_{TM}$ not Turing recognizable | [REG_TM](#ud2-regtm) |

- When $M$ loops on $w$, $M'$ loops on every input, and $L(M') =$ ==$\emptyset$==. [E_TM](#ud2-etm-f)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| reduction | reductions; reduces to; reduces | #ud2-reduction-idea | Turning one problem into another, so that a way to solve the second gives a way to solve the first. |
| TM with output | TMs with output | #ud2-tm-output | A TM with a read-only input tape, a read-write work tape and a write-only output tape, which halts on every input with its answer on the output tape. |
| output | | #ud2-tm-output | The string on the output tape when a TM with output enters its halting state; written $M(x)$. |
| computable | computable function | #ud2-mapping-reduction | A function $f$ is computable if some TM with output halts on every $x$ with $f(x)$ on its output tape. |
| reduction function | | #ud2-mapping-reduction | The computable function $f$ in a mapping reduction, with $x \in L_1 \iff f(x) \in L_2$. |
| mapping reduction | many-to-one reduction | #ud2-mapping-reduction | $L_1 \le_m L_2$: a computable $f$ with $x \in L_1$ exactly when $f(x) \in L_2$, for every string $x$. |
| pre-image | pre-images | #ud2-mapping-reduction | A string that $f$ maps onto a given string. Not every string needs one. |
| proposition | | #ud2-reduction-corollary | If $L_1 \le_m L_2$ and $L_2$ is decidable, then $L_1$ is decidable. |
| corollary | | #ud2-corollary | If $L_1 \le_m L_2$ and $L_1$ is undecidable (or not Turing recognizable), then so is $L_2$. |
| hardcoded | | #ud2-etm-f | Written into a machine's own rules, so the machine needs nothing from its input to use it. |
| dovetails | | | hide |
| membership problem | | #ud2-known-problems | The language $A_{TM}$: does a given TM accept a given string. It is undecidable. |
| Proof. | | | hide |
:::
