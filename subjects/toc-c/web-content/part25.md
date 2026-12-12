# Undecidability and the Halting Problem {slides:UD1-1} {#ud1-undecidability-and-the-halting-problem}

Most languages met so far, such as $a^nb^n$, the palindromes and $A_{DFA}$, have had a Turing machine that decides them. This chapter shows that the luck runs out. Some languages have no recognizer at all. Some natural questions about machines have no decider, such as "does this machine accept this string?" and "does this machine halt?". To say "no machine can do this" about all machines at once, we need a way to talk about all machines. We list them, one after another, as numbers.

## The Church-Turing Thesis {slides:UD1-2} {#ud1-church-turing}

A proof that "no Turing machine answers this question" would matter little if some other kind of computer could answer it. So before proving limits of Turing machines, the course states why those limits are limits of computing in general.

:::keyidea The Church-Turing thesis
Whatever can be computed by a step-by-step procedure, by any method at all, can be computed by a Turing machine.
:::

The slide writes: **Anything that can be computed can be computed using a Turing machine.** It then explains the meaning in its own words.

The slide writes: **Our notion of algorithms as being a step-by-step procedure of solving a problem, is the same as that of Turing machine algorithms.** So "algorithm" and "Turing machine" name the same thing: a problem has an algorithm exactly when some Turing machine (TM) solves it.

Why believe it? The evidence on this page is that every richer model met so far computes nothing new. [Multi-tape machines](#tm3-multitape) and [nondeterministic machines](#tm3-ntm-equivalence) recognize exactly the languages a one tape machine recognizes. The random access machine of part 22 and the mu-recursive functions of part 24 compute exactly what Turing machines compute. Each model was invented separately, and each turned out to be equal to the Turing machine.

Why is it called a thesis and not a theorem? A theorem is proved from definitions. "Anything that can be computed" has no mathematical definition: it means any procedure a person or a device could ever carry out. So the statement cannot be proved, only supported by evidence. It would fall if someone built a device that computes something no TM can. The rest of the chapter uses it like this: when we prove that no TM decides a language, the thesis tells us that no algorithm of any kind decides it.

## Writing Every Turing Machine as a Number {slides:UD1-3} {#ud1-numbering}

To argue about all Turing machines at once, we want to line them up in one list: a first machine, a second, a third, and so on. A machine is a picture of states and arrows, which cannot be lined up directly. A string can.

[Slide 3](#slide:UD1-3) starts from a fact: **Every TM has a finite description (states, transition function, etc.).** A TM has finitely many states, finitely many tape symbols and finitely many rules, so all of it can be written down as a finite string. How to write a machine as a string, its encoding $\langle M \rangle$, is taught in [part 23](#dc1-universal-tm). This slide adds one step: the string can always be turned into a string of bits, a **finite string over {0, 1}**.

Suppose the written description uses $k$ different symbols. Give each symbol its own bit string, all of the same length, and replace every symbol by its bit string. For example, a description written with the $k = 4$ symbols `q`, `1`, `,` and `#` can use the codes `00`, `01`, `10` and `11`. Then `q1#` becomes `00` `01` `11`, that is $000111$. Since every code has length 2, the bit string can be cut back into codes and read back. In general, $k$ symbols need codes of $\lceil \log_2 k \rceil$ bits, the smallest length $\ell$ with $2^\ell \ge k$ (this length rule is an addition). The slide writes the bit string of $M$ as $\langle M \rangle$ too: **We denote this description of a TM M as \<M\> which implies the encodings of M.**

{slides:UD1-4}

[Slide 4](#slide:UD1-4) turns each bit string into a natural number. Reading the bit string as a binary number does not quite work: $01$ and $1$ would both be the number 1, so the leading zeros would be lost. The slide's fix: **Append a 1 to the left of the string (to distinguish between preceding 0's) and convert it to decimal.** The extra 1 keeps every leading zero in place.

**Given.** The bit string $0010$.

**Find.** Its number.

**Method.** Write a 1 in front of the string and read the result as a binary number, adding the place values of its 1s.

1. **Append.** $1 + 0010$ gives $10010$.
2. **Place values.** From the left, the five places are worth $16, 8, 4, 2, 1$. The 1s stand in the places worth 16 and 2.
3. **Add.** $16 + 2 = \mathbf{18}$.

**Check.** Go back from 18 by halving: $18 = 2 \times 9 + 0$, $9 = 2 \times 4 + 1$, $4 = 2 \times 2 + 0$, $2 = 2 \times 1 + 0$, $1 = 2 \times 0 + 1$. The remainders read from the last to the first are $10010$; removing the front 1 gives $0010$ back.

**Answer.** The bit string $0010$ gets the number **18**.

Not every number comes from the encoding of a machine. With the 2-bit codes above, an encoding has even length, so the bit string $001$ is not the encoding of anything; its number is $1001_2 = 8 + 1 = 9$. The slide covers this case.

The slide writes: **If a natural number does not correspond to any TM then associate it with some fixed TM (say a TM that accepts all strings).** So number 9 names the fixed machine.

After this rule, two things hold, as the slide says. **Every natural number corresponds to some TM**, its own machine or the fixed one. **For every TM there is at least one natural number representing it**: the number of its encoding. Many numbers can name the same machine, since all the numbers of invalid strings name the fixed TM. The slide calls this a **surjective function** from the natural numbers to the set of all TMs: a map that reaches every TM, possibly more than once. The machine with number $i$ is written $M_i$, for $i \ge 1$. The number 1 is the empty bit string with a 1 in front.

{{fig:ud1-numbering}} shows the whole chain for one machine.

:::diagram ud1-numbering
From a Turing machine to its number: the written description, the bit string after replacing each symbol by its code, the 1 appended on the left, and the number read in binary.
:::

:::explain
Read the four boxes from left to right. The first holds a short description written with the four symbols, and the second the same description with every symbol replaced by its 2-bit code. The amber 1 in the third box is the 1 the slide appends on the left. Follow the last arrow to the number, and check one place value yourself: the leftmost 1 of $10010$ is worth 16.
:::

## A Language No Turing Machine Recognizes {slides:UD1-5} {#ud1-diagonalization}

There are as many Turing machines as natural numbers, one list $M_1, M_2, M_3, \dots$. Each recognizes one language. Is every language one of them? [Slide 5](#slide:UD1-5) says no: **There exists a language that is not Turing recognizable.** It builds one, called $L_d$.

The construction needs the strings in a list too. The slide writes **Let $s_1, s_2, \dots$ be the lexicographic ordering of all binary strings**. Here this means the shortest strings first, and strings of the same length in dictionary order:

| $i$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| :- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| $s_i$ | $\varepsilon$ | $0$ | $1$ | $00$ | $01$ | $10$ | $11$ | $000$ |

Shortest first is needed. Pure dictionary order would put $0, 00, 000, \dots$ first, and the string $1$ would never get a place in the list. The table also shows a pattern, an addition to the slides. The string $s_i$ is $i$ in binary with its front 1 removed, which is the numbering of [Slide 4](#slide:UD1-4) run backwards.

The language is

$$
L_d = \{ s_i \mid M_i \text{ does not accept } s_i \}
$$

In words: the $i$-th string goes into $L_d$ exactly when the $i$-th machine does not accept it, whether that machine rejects it or loops on it.

### The Diagonal of the Table {slides:UD1-6} {#ud1-diagonal-table}

[Slide 6](#slide:UD1-6) puts all the machines and all the strings into one table. Row $i$ is the machine $M_i$, column $j$ is the string $s_j$, and the entry is

$$
O_{ij} = \begin{cases} 1 & \text{if } M_i \text{ accepts } s_j \\ 0 & \text{otherwise} \end{cases}
$$

So row $i$ lists, string by string, the language $L(M_i)$. The slide fills in the first three rows and columns:

| | $s_1$ | $s_2$ | $s_3$ |
| :- | :-: | :-: | :-: |
| $M_1$ | $1$ | $0$ | $0$ |
| $M_2$ | $1$ | $1$ | $0$ |
| $M_3$ | $0$ | $1$ | $0$ |

{pin:ud1-diagonal}

The slide's rule is **Add strings $s_j$ s.t. $O_{jj} = 0$**: $L_d$ takes $s_j$ exactly when the diagonal entry of row $j$ is 0. {{fig:ud1-diagonal}} draws the table with the diagonal marked.

:::diagram ud1-diagonal
The table O of UD1-6: rows are the machines, columns the strings, the diagonal entries marked, and below them the flipped diagonal, which is the row of $L_d$.
:::

:::explain
Rows are machines $M_1$ to $M_3$ and columns are strings $s_1$ to $s_3$. Follow the amber cells from the top left down to the right: they are the diagonal entries $O_{11}$, $O_{22}$, $O_{33}$. The extra row at the bottom, in blue, is $L_d$: each of its entries is the amber entry above it, flipped. Find the column where the $L_d$ row has a 1: it is $s_3$, because $O_{33} = 0$.
:::

**Given.** The table of [Slide 6](#slide:UD1-6), with $s_1 = \varepsilon$, $s_2 = 0$, $s_3 = 1$.

**Find.** Which of $s_1, s_2, s_3$ are in $L_d$, and why $L_d$ is none of the rows $M_1, M_2, M_3$.

**Method.** $s_j \in L_d$ exactly when $O_{jj} = 0$. Then compare the $L_d$ row with each machine's row at that machine's own diagonal place.

1. **$s_1$.** $O_{11} = 1$: $M_1$ accepts $s_1$, so $s_1 \notin L_d$.
2. **$s_2$.** $O_{22} = 1$: $M_2$ accepts $s_2$, so $s_2 \notin L_d$.
3. **$s_3$.** $O_{33} = 0$: $M_3$ does not accept $s_3$, so $s_3 \in L_d$.

So, among the first three strings, $L_d$ holds only $s_3 = 1$. Its row in the table, the flipped diagonal, is $[0, 0, 1]$.

**Check.** Compare the $L_d$ row $[0, 0, 1]$ with each machine's row at the machine's own column. $M_1$ has 1 at $s_1$, $L_d$ has 0. $M_2$ has 1 at $s_2$, $L_d$ has 0. $M_3$ has 0 at $s_3$, $L_d$ has 1. Each machine disagrees with $L_d$ on at least one string, so none of the three recognizes $L_d$.

**Answer.** Among $s_1$, $s_2$, $s_3$, **only $s_3 = 1$ is in $L_d$**, and $L_d$ differs from $L(M_i)$ at the string $s_i$, for $i = 1, 2, 3$.

### Why No Machine Recognizes L_d {slides:UD1-7} {#ud1-ld-proof}

The check above works for three rows, and the same move works for every row: $L_d$ was built to disagree with machine $M_i$ on the string $s_i$. [Slide 7](#slide:UD1-7) turns this into a proof by contradiction.

1. **Suppose** $L_d$ is Turing recognizable. Then some TM recognizes it, and every TM is in the list, so $L_d = L(M_i)$ for some number $i$.
2. **Ask about $s_i$.** Either $M_i$ accepts $s_i$ or it does not.
3. **If $M_i$ accepts $s_i$**, then by the definition of $L_d$, $s_i \notin L_d$. But $L_d = L(M_i)$, so $s_i \notin L(M_i)$: $M_i$ does not accept $s_i$. The slide writes this chain: $M_i$ accepts $s_i \Rightarrow s_i \notin L_d \Rightarrow s_i \notin L(M_i) \Rightarrow M_i$ does not accept $s_i$.
4. **If $M_i$ does not accept $s_i$**, then $s_i \in L_d = L(M_i)$, so $M_i$ accepts $s_i$. The slide leaves this second case out; it follows the same way.
5. **Both cases contradict themselves**, so the supposition was false: $L_d$ is not Turing recognizable.

This proof is called **diagonalization**, because it reads the diagonal of the table and flips it. Think of it like this: a list of guests at a party, and a new guest who disagrees with guest number $i$ about seat number $i$. The new guest cannot be anyone already on the list.

:::pitfall Mistakes with the diagonal argument
- **Putting $s_j$ into $L_d$ when $O_{jj} = 1$.** It is tempting to collect the 1s of the diagonal. That language, $\{s_i \mid M_i \text{ accepts } s_i\}$, agrees with each $M_i$ at $s_i$, so the argument proves nothing about it; it is in fact Turing recognizable.
- **Thinking "does not accept" means "rejects".** A machine that loops on $s_i$ also does not accept it, so $s_i \in L_d$. Leaving the looping case out would change the language.
:::

## The Language A_TM {slides:UD1-8} {#ud1-atm}

$L_d$ is a strange language, built only to beat the list. The next language is a question everyone wants answered: given a machine and a string, does the machine accept the string? [Slide 8](#slide:UD1-8) defines

$$
A_{TM} = \{ \langle M, w \rangle \mid M \text{ accepts } w \}
$$

the set of pairs, written as one string $\langle M, w \rangle$, in which the machine $M$ accepts the string $w$.

The slide says **It is easy to show that $A_{TM}$ is Turing recognizable.** The recognizer, on input $\langle M, w \rangle$, simulates $M$ on $w$; if $M$ accepts $w$ it accepts, and if $M$ rejects $w$ it rejects. This is the universal machine of [part 23](#dc1-universal-tm). The slide's two lines leave out the third case: if $M$ loops on $w$, the simulation loops too. That is allowed for a recognizer, because a pair with $M$ looping is not in $A_{TM}$, and a recognizer may loop on strings outside its language. It is exactly why this machine is not a decider.

### A_TM Is Undecidable {slides:UD1-9} {#ud1-atm-undecidable}

Could a cleverer machine than the simulator decide $A_{TM}$, by spotting the loops in advance? [Slide 9](#slide:UD1-9) proves that no machine can. The proof is by contradiction again, and it reuses the trick of the diagonal: a machine run on its own description.

**Suppose** $A_{TM}$ is decidable. Then there is a halting TM $H$ that, on input $\langle M, w \rangle$, **accepts if $M$ accepts $w$ and rejects if $M$ does not accept $w$**. Here "does not accept" covers both rejecting and looping: $H$ itself always halts. {{fig:ud1-h-box}} draws $H$ as the slide does, as a closed box with two exits.

:::diagram ud1-h-box
The supposed decider $H$ for $A_{TM}$ (UD1-9): input the pair of M and w, an accept exit when M accepts w and a reject exit when M does not accept w.
:::

:::explain
The input $\langle M, w \rangle$ enters from the left. Follow the two exits on the right: the green one, accept, is taken when $M$ accepts $w$, and the red one, reject, when $M$ does not. The slide labels them Y and N. Find the exit $H$ takes when $M$ loops on $w$: the red one, because looping is a way of not accepting.
:::

{slides:UD1-10}

[Slide 10](#slide:UD1-10) uses $H$ to build a new machine $N$.

:::steps The machine N built from H {#ud1-n-steps}
$N$ takes one input, the encoding $\langle M \rangle$ of a machine.

1. **Make the pair.** Write $\langle M, \langle M \rangle \rangle$: the machine $M$, with its own description as the input string.
2. **Ask H.** Simulate $H$ on $\langle M, \langle M \rangle \rangle$. A description of $H$ is built into $N$, so $N$ can do this.
3. **Answer the opposite.**
   - *$H$ rejects*, meaning $M$ does not accept $\langle M \rangle$: $N$ accepts.
   - *$H$ accepts*, meaning $M$ accepts $\langle M \rangle$: $N$ rejects.
:::

$H$ always halts, so $N$ always halts too. The slide notes: **Note that the machine H is a halting TM, hence N is also a halting TM.**

Run $N$ on two machines first, to see it work. Let $M_{all}$ accept every string. Then $M_{all}$ accepts $\langle M_{all} \rangle$, so $H$ accepts the pair, and $N$ rejects $\langle M_{all} \rangle$. Let $M_{loop}$ loop on every string. Then $M_{loop}$ does not accept $\langle M_{loop} \rangle$, so $H$ rejects the pair, and $N$ accepts $\langle M_{loop} \rangle$. On each machine, $N$ does the opposite of what that machine does on its own description.

{slides:UD1-11}

{pin:ud1-n-machine}

Now the slide asks the question that breaks it: **what happens when the machine N is provided with the input \<N\>?** {{fig:ud1-n-machine}} redraws [Slide 11](#slide:UD1-11).

:::diagram ud1-n-machine
The machine N of UD1-10 and UD1-11: it turns its input M into the pair of M and its own description, runs H on it, and swaps H's two answers.
:::

:::explain
The outer box is $N$ and the inner box is $H$. The input $\langle M \rangle$ enters $N$ on the left and becomes the pair $\langle M, \langle M \rangle \rangle$ on its way into $H$. Follow $H$'s accept exit, "M accepts $\langle M \rangle$": it leaves $N$ as reject. Follow $H$'s reject exit: it leaves $N$ as accept. Find the crossing of the two exits, which is where $N$ swaps the answers.
:::

Feed $N$ its own description. There are two cases, and both are impossible.

| Case | What H does on $\langle N, \langle N \rangle \rangle$ | What N then does on $\langle N \rangle$ | Why it is impossible |
| :- | :- | :- | :- |
| $N$ accepts $\langle N \rangle$ | $H$ is correct, so it accepts | $N$ rejects | $N$ would both accept and reject $\langle N \rangle$ |
| $N$ does not accept $\langle N \rangle$ | $H$ is correct, so it rejects | $N$ accepts | $N$ would both accept and not accept $\langle N \rangle$ |

The slide writes the two cases as one chain: $N$ accepts $\langle N \rangle \iff H$ rejects $\langle N, \langle N \rangle \rangle \iff N$ does not accept $\langle N \rangle$. A statement equivalent to its own opposite is a contradiction. The only thing supposed was that $H$ exists, so $H$ does not exist. **Hence $A_{TM}$ is undecidable.**

This is the diagonal argument again. Put the machines in the rows and their descriptions in the columns. $N$ is built to disagree with every machine $M$ on the input $\langle M \rangle$, so it cannot be a row of the table. Yet $N$ is a TM, so it must be a row. The two proofs differ in what is concluded. For $L_d$ the contradiction shows that no TM recognizes it. For $A_{TM}$ it shows that the supposed decider $H$ cannot exist, while a recognizer does exist.

{pin:none}

:::pitfall Mistakes with the proof
- **"N is fed $\langle N, \langle N \rangle \rangle$."** It is tempting because $H$ takes pairs. $N$ takes one description, $\langle N \rangle$; it builds the pair itself before calling $H$.
- **"The contradiction shows that $N$ loops."** $N$ was built from a halting $H$, so it halts on every input. The contradiction is not about $N$ running forever; it shows that $H$, and so $N$, cannot exist.
:::

## The Complement of A_TM {slides:UD1-12} {#ud1-atm-complement}

We now know two facts about $A_{TM}$ that pull in opposite directions. [Slide 12](#slide:UD1-12) puts them together:

- $A_{TM}$ is undecidable ([A_TM Is Undecidable](#ud1-atm-undecidable));
- $A_{TM}$ is Turing recognizable ([The Language A_TM](#ud1-atm));
- **hence, $\overline{A_{TM}}$ is not Turing recognizable.**

The slides write the complement of $L$ as L\`; these notes write $\overline{L}$, the set of strings that are not in $L$. The third line follows from the complement theorem of [part 24](#dc2-complement-theorem): $L$ is decidable exactly when both $L$ and $\overline{L}$ are Turing recognizable. If $\overline{A_{TM}}$ were Turing recognizable, both $A_{TM}$ and $\overline{A_{TM}}$ would be, and the theorem would make $A_{TM}$ decidable, which it is not.

The same reasoning works for any language, and the slide states it as a rule:

:::formula Proposition (UD1-12) {#ud1-proposition}
If a language $L$ is undecidable and Turing recognizable, then $\overline{L}$ is not Turing recognizable.
:::

So $\overline{A_{TM}}$, the set of pairs $\langle M, w \rangle$ where $M$ does not accept $w$, has no recognizer at all. Saying "yes" for a pair where $M$ loops on $w$ would need knowing that $M$ never accepts, and no machine can always know that.

## Relationship of the Classes {slides:UD1-13} {#ud1-classes}

With $A_{TM}$ and its complement placed, the languages of the whole course fit into one picture. [Slide 13](#slide:UD1-13) first defines one more class:

$$
\text{co-Turing recognizable} = \{ L \mid \overline{L} \text{ is Turing recognizable} \}
$$

A language is co-Turing recognizable when its complement has a recognizer. For example, $\overline{A_{TM}}$ is co-Turing recognizable, because its complement $A_{TM}$ is Turing recognizable. {{fig:ud1-classes}} redraws the slide's picture.

:::diagram ud1-classes
The classes of languages (UD1-13): Turing recognizable and co-Turing recognizable overlap in the decidable languages, which contain the context-free, deterministic context-free and regular languages; $A_{TM}$ and its complement sit outside the overlap.
:::

:::explain
The blue oval on the left is the Turing recognizable languages and the amber oval on the right the co-Turing recognizable ones. Their overlap is the green region, the decidable languages, and inside it the nested ovals hold the context-free languages (CFL), the deterministic context-free languages (DCFL) and the regular languages. Find $A_{TM}$ in the blue part outside the overlap, and $\overline{A_{TM}}$ in the amber part outside it.
:::

Read the picture region by region.

- **The overlap is exactly the decidable languages.** That is the complement theorem of [part 24](#dc2-complement-theorem) as a picture: both the language and its complement are recognizable exactly when the language is decidable.
- **Inside the decidable languages** sit the regular languages, inside the deterministic context-free languages (DCFL, the languages of deterministic pushdown automata from page B), inside the context-free languages (CFL). Every CFL is decidable, because [part 23](#dc1-decidable-languages) gives a decider for membership in a context-free grammar (CFG).
- **$A_{TM}$ is in the Turing recognizable oval only.** It is recognizable but not decidable.
- **$\overline{A_{TM}}$ is in the co-Turing recognizable oval only.** It is not recognizable, but its complement is.
- **Outside both ovals** lie languages that are neither, which the slide does not draw. This is an addition: such languages exist, but none is needed in this chapter.

## The Halting Problem {slides:UD1-14} {#ud1-halting-problem}

A programmer would often like to know whether a program halts on its input, before running it forever. For Turing machines this question is a language too. [Slide 14](#slide:UD1-14) defines

$$
H_{TM} = \{ \langle M, w \rangle \mid M \text{ halts on } w \}
$$

where "halts" means $M$ ends in its accept state or in its reject state; it does not loop. This is the **halting problem**. It differs from $A_{TM}$ only in the pairs where $M$ rejects $w$: those are in $H_{TM}$ and not in $A_{TM}$.

The slide's plan is a new kind of proof: **if the halting problem is decidable then $A_{TM}$ is also decidable**. That would contradict [A_TM Is Undecidable](#ud1-atm-undecidable), so the halting problem must be undecidable. In words: a decider for $H_{TM}$ would be a tool strong enough to build a decider for $A_{TM}$, and no such decider exists.

### Building a Decider for A_TM from One for H_TM {slides:UD1-15} {#ud1-halting-proof}

This slide carries out the plan: it turns a decider for the halting problem into a decider for $A_{TM}$. [Slide 15](#slide:UD1-15) reuses the letter $H$ for a different machine: here $H$ is a decider for $H_{TM}$, not for $A_{TM}$. Suppose such an $H$ exists. The slide builds from it a machine $H'$ (written H\` on the slide) for $A_{TM}$.

:::steps The machine H' on input the pair of M and w {#ud1-hprime-steps}
$H'$ has $H$ built in.

1. **Input.** Read $\langle M, w \rangle$, where $M$ is a TM and $w$ a string.
2. **Ask H.** Simulate $H$ on $\langle M, w \rangle$.
   - *$H$ rejects:* $M$ does not halt on $w$, so $M$ does not accept $w$. Reject.
   - *$H$ accepts:* $M$ halts on $w$. Go to step 3.
3. **Run M.** Simulate $M$ on $w$.
   - *$M$ accepts $w$:* accept.
   - *$M$ rejects $w$:* reject.
:::

{pin:ud1-h-prime}

The slide does not number its steps; it refers to them as "Step 2" and "Step 3", which are steps 2 and 3 here. {{fig:ud1-h-prime}} draws $H'$.

:::diagram ud1-h-prime
The machine H' of UD1-15: it asks the halting decider H first, rejects if M does not halt on w, and otherwise simulates M on w and copies its answer.
:::

:::explain
The input $\langle M, w \rangle$ enters on the left and goes first to $H$. Follow $H$'s reject exit: it leaves $H'$ at once as reject, in red. Follow $H$'s accept exit into the box "simulate $M$ on $w$", whose two exits become $H'$'s accept, in green, and reject. Find the path that a pair with $M$ looping on $w$ takes: it ends at $H$'s reject exit and never enters the simulation box.
:::

The key point is that step 3 always ends. The slide writes: **Observe that when we simulate M on w in the above algorithm it will always halt. This is because if M does not halt on w then H rejects in Step 2 itself and we do not proceed to Step 3.** Here is $H'$ on the three kinds of pair.

| $M$ on $w$ | $H$ on $\langle M, w \rangle$ | Step 3 | $H'$ answers | Correct for $A_{TM}$? |
| :- | :- | :- | :- | :- |
| accepts | accepts (it halts) | $M$ accepts | accept | yes: $\langle M, w \rangle \in A_{TM}$ |
| rejects | accepts (it halts) | $M$ rejects | reject | yes: $\langle M, w \rangle \notin A_{TM}$ |
| loops | rejects (it does not halt) | not reached | reject | yes: $\langle M, w \rangle \notin A_{TM}$ |

In every row $H'$ halts and gives the right answer, so $H'$ would be a halting TM that decides $A_{TM}$. That contradicts [A_TM Is Undecidable](#ud1-atm-undecidable). So the supposed $H$ cannot exist: **$H_{TM}$ is undecidable**.

The slide's second bullet reads "H is a halting TM for $A_{TM}$ (which is a contradiction)". The machine that decides $A_{TM}$ is $H'$, not $H$: $H$ decides $H_{TM}$. This is an erratum, corrected here.

{pin:none}

:::pitfall Mistakes with the halting problem
- **Skipping step 2 and simulating $M$ at once.** It is tempting because step 3 alone gives the right answer when $M$ halts. When $M$ loops on $w$, the simulation never ends and $H'$ is not a decider; step 2 is what removes the looping pairs first.
- **Proving it the wrong way round.** It is tempting to show "a decider for $A_{TM}$ gives a decider for $H_{TM}$". That would only matter if $A_{TM}$ were decidable; to prove $H_{TM}$ undecidable, the known undecidable problem $A_{TM}$ must be the one that gets the decider built for it.
:::

## Questions on Undecidability {slides:UD1-4} {#ud1-questions}

These questions use the numbering of Turing machines, the diagonal argument, the proposition about complements and the halting problem.

:::question The number of a machine, both ways {#ud1-q-number}
Machines are numbered as on Slide 4: put a 1 in front of the bit string and read it in binary. Each symbol of a description is coded by 2 bits, so a valid encoding has even length.

- **(a)** Which number does the bit string $0110$ get?
- **(b)** Which bit string has the number 13, and which machine is $M_{13}$?
- **(c)** Which number does the empty bit string get?
:::

:::solution
**Given.** The numbering of Slide 4: number $=$ the value of "1 followed by the bit string" in binary. Valid encodings have even length; every other number names the fixed TM that accepts every string.

**Find.** (a) The number of $0110$. (b) The bit string of 13 and the machine $M_{13}$. (c) The number of the empty bit string.

**Method.** Forwards: append a 1 on the left and add the place values. Backwards: write the number in binary and remove the front 1.

**(a) Forwards.** Append: $1 + 0110$ gives $10110$. The places from the left are worth $16, 8, 4, 2, 1$, and the 1s stand at 16, 4 and 2: $16 + 4 + 2 = \mathbf{22}$.

**(b) Backwards.** Halve 13 and keep the remainders: $13 = 2 \times 6 + 1$, $6 = 2 \times 3 + 0$, $3 = 2 \times 1 + 1$, $1 = 2 \times 0 + 1$. Read from the last remainder to the first: $1101$. Remove the front 1: the bit string is $\mathbf{101}$. It has length 3, which is odd, so it is not a valid encoding, and $M_{13}$ is the fixed TM that accepts every string.

**(c) The empty string.** Append a 1 to nothing: the string $1$, worth $\mathbf{1}$.

**Check.**

- (a): halving 22 gives remainders $0, 1, 1, 0, 1$ from the first to the last; read backwards they give $10110$, and without the front 1, $0110$.
- (b): $1101_2 = 8 + 4 + 0 + 1 = 13$.
- (c): the number 1 in binary is $1$; removing the front 1 leaves nothing, the empty string.

**Answer.** (a) $0110$ gets the number **22**. (b) 13 is $1101$ in binary, so its bit string is $101$. That is no valid encoding, so $M_{13}$ is **the fixed accept-all TM**. (c) The empty bit string gets the number **1**.
:::

:::question The diagonal argument on a four by four table {#ud1-q-diagonal}
The first four rows and columns of the table $O_{ij}$ (1 when $M_i$ accepts $s_j$) are:

| | $s_1$ | $s_2$ | $s_3$ | $s_4$ |
| :- | :-: | :-: | :-: | :-: |
| $M_1$ | $0$ | $1$ | $1$ | $0$ |
| $M_2$ | $1$ | $1$ | $0$ | $0$ |
| $M_3$ | $0$ | $0$ | $0$ | $1$ |
| $M_4$ | $1$ | $0$ | $1$ | $1$ |

- **(a)** Which of $s_1, s_2, s_3, s_4$ are in $L_d$? Write them as binary strings.
- **(b)** For each of $M_1$ to $M_4$, name a string on which it disagrees with $L_d$.
:::

:::solution
**Given.** The four by four table above; $s_1 = \varepsilon$, $s_2 = 0$, $s_3 = 1$, $s_4 = 00$ in the shortest-first order; $L_d = \{s_i \mid M_i \text{ does not accept } s_i\}$.

**Find.** (a) The strings among $s_1$ to $s_4$ that are in $L_d$. (b) A string of disagreement for each machine.

**Method.** $s_j \in L_d$ exactly when the diagonal entry $O_{jj}$ is 0, so the $L_d$ row is the diagonal flipped.

**(a) The diagonal.**

1. $O_{11} = 0$: $M_1$ does not accept $s_1$, so $s_1 \in L_d$.
2. $O_{22} = 1$: $M_2$ accepts $s_2$, so $s_2 \notin L_d$.
3. $O_{33} = 0$: $M_3$ does not accept $s_3$, so $s_3 \in L_d$.
4. $O_{44} = 1$: $M_4$ accepts $s_4$, so $s_4 \notin L_d$.

Collected, the $L_d$ row is $[1, 0, 1, 0]$: $L_d$ holds $s_1 = \varepsilon$ and $s_3 = 1$.

**(b) Disagreements.** Each machine disagrees with $L_d$ at its own diagonal string.

1. $M_1$ at $s_1$: $M_1$ has 0, $L_d$ has 1.
2. $M_2$ at $s_2$: $M_2$ has 1, $L_d$ has 0.
3. $M_3$ at $s_3$: $M_3$ has 0, $L_d$ has 1.
4. $M_4$ at $s_4$: $M_4$ has 1, $L_d$ has 0.

**Check.** Compare the $L_d$ row $[1, 0, 1, 0]$ with each whole row: $M_1$ is $[0, 1, 1, 0]$, $M_2$ is $[1, 1, 0, 0]$, $M_3$ is $[0, 0, 0, 1]$ and $M_4$ is $[1, 0, 1, 1]$. None of the four rows equals $[1, 0, 1, 0]$, as the diagonal disagreements require.

**Answer.** (a) **$L_d$ holds $\varepsilon$ and $1$** among the first four strings. (b) $M_i$ disagrees with $L_d$ on $s_i$: $M_1$ on $\varepsilon$, $M_2$ on $0$, $M_3$ on $1$ and $M_4$ on $00$.
:::

:::question What if the diagonal is not flipped {#ud1-q-unflipped}
A classmate defines $L_a = \{ s_i \mid M_i \text{ accepts } s_i \}$, the strings on the diagonal with a 1, and says: "The same proof shows $L_a$ is not Turing recognizable either." Is the classmate right? Explain, and say whether $L_a$ is Turing recognizable.
:::

:::solution
**Answer.** No. The proof needs $L_d$ to disagree with $M_i$ at $s_i$, and $L_a$ agrees with every $M_i$ there, so the proof gets no contradiction. In fact $L_a$ is Turing recognizable.

**Why.**

1. Suppose $L_a = L(M_i)$ and ask about $s_i$. If $M_i$ accepts $s_i$, then $s_i \in L_a = L(M_i)$: no contradiction. If $M_i$ does not accept $s_i$, then $s_i \notin L_a$: no contradiction either. Both cases are consistent.
2. In the table of the previous question, the $L_a$ row is the diagonal itself, $[0, 1, 0, 1]$. It equals no row there, but nothing forces it to differ from every row: it agrees with $M_2$ at $s_2$ and with $M_4$ at $s_4$.
3. A recognizer for $L_a$: on input $s$, find its position $i$ in the list by writing a 1 in front of $s$ and reading it in binary. Build $M_i$ by decoding $s$ itself, or take the fixed TM if $s$ is no valid encoding. Then simulate $M_i$ on $s$. Accept if it accepts. For example, $s = 1$ has position $11_2 = 3$, so the recognizer simulates $M_3$ on $1$.
4. This recognizer accepts exactly the $s_i$ that $M_i$ accepts, so $L_a$ is Turing recognizable. And $L_a$ is the complement of $L_d$, so $L_d$ is co-Turing recognizable.

**Common wrong answer.** "Any language defined from the diagonal is not recognizable." Only the flipped diagonal is forced to differ from every row. The plain diagonal is recognized by simulating, like $A_{TM}$.
:::

:::question The complement of the halting problem {#ud1-q-halt-complement}
Show that $\overline{H_{TM}}$, the set of pairs $\langle M, w \rangle$ where $M$ does not halt on $w$, is not Turing recognizable.
:::

:::solution
**Answer.** $H_{TM}$ is Turing recognizable and undecidable, so by the proposition of Slide 12 its complement $\overline{H_{TM}}$ is not Turing recognizable.

**Why.**

1. **$H_{TM}$ is Turing recognizable.** On input $\langle M, w \rangle$, simulate $M$ on $w$, and accept as soon as $M$ halts, whether $M$ accepted or rejected. For example, if $M$ rejects $w$ after 7 steps, this machine accepts $\langle M, w \rangle$ after simulating those 7 steps. If $M$ loops on $w$, it loops too, which a recognizer may do on a pair outside $H_{TM}$.
2. **$H_{TM}$ is undecidable**, by Slide 15.
3. **The proposition** says: undecidable and Turing recognizable together imply that the complement is not Turing recognizable. So $\overline{H_{TM}}$ is not Turing recognizable.
4. **Directly, from the complement theorem:** if $\overline{H_{TM}}$ had a recognizer too, both $H_{TM}$ and its complement would be recognizable, and $H_{TM}$ would be decidable, against step 2.

**Common wrong answer.** "Simulate $M$ on $w$ and accept if it never halts." This machine never reaches the moment to accept. After any number of simulated steps, a machine that halts later and a machine that loops look the same so far.
:::

:::question N on three different inputs {#ud1-q-n-runs}
Assume, as on Slide 9, a halting TM $H$ that decides $A_{TM}$, and build $N$ from it as on Slide 10. Let $M_{all}$ accept every string, $M_{rej}$ reject every string at its first step, and $M_{even}$ accept exactly the strings of even length.

- **(a)** What does $N$ do on $\langle M_{rej} \rangle$?
- **(b)** What does $N$ do on $\langle M_{even} \rangle$, if the encoding $\langle M_{even} \rangle$ has length 40?
- **(c)** Why do (a) and (b) give no contradiction, while the input $\langle N \rangle$ does?
:::

:::solution
**Given.** $H$ accepts $\langle M, w \rangle$ when $M$ accepts $w$ and rejects it otherwise, always halting. $N$ on $\langle M \rangle$ runs $H$ on $\langle M, \langle M \rangle \rangle$ and answers the opposite. $M_{rej}$ rejects everything; $M_{even}$ accepts exactly the even-length strings; $\lvert \langle M_{even} \rangle \rvert = 40$.

**Find.** (a) $N$ on $\langle M_{rej} \rangle$. (b) $N$ on $\langle M_{even} \rangle$. (c) Why only $\langle N \rangle$ gives a contradiction.

**Method.** Work out what $M$ does on its own description, then what $H$ says, then flip it.

**(a) $N$ on $\langle M_{rej} \rangle$.**

1. $M_{rej}$ rejects every string, so it does not accept $\langle M_{rej} \rangle$.
2. So $H$ rejects $\langle M_{rej}, \langle M_{rej} \rangle \rangle$.
3. So $N$ **accepts** $\langle M_{rej} \rangle$.

**(b) $N$ on $\langle M_{even} \rangle$.**

1. $\langle M_{even} \rangle$ has length 40, and $40 = 2 \times 20$ is even, so $M_{even}$ accepts it.
2. So $H$ accepts $\langle M_{even}, \langle M_{even} \rangle \rangle$.
3. So $N$ **rejects** $\langle M_{even} \rangle$.

**(c) Why only $\langle N \rangle$.** In (a) and (b), $N$ disagrees with another machine about that machine's own description: $N$ accepts where $M_{rej}$ rejects, and rejects where $M_{even}$ accepts. Two different machines may disagree, so nothing breaks. On $\langle N \rangle$, $N$ must disagree with itself: it accepts $\langle N \rangle$ exactly when it does not accept $\langle N \rangle$. A machine cannot disagree with itself, so $H$, from which $N$ was built, cannot exist.

**Check.**

- (a): $N$'s answer must be the opposite of $M_{rej}$'s on $\langle M_{rej} \rangle$: $M_{rej}$ rejects, $N$ accepts.
- (b): $N$'s answer must be the opposite of $M_{even}$'s on $\langle M_{even} \rangle$: $M_{even}$ accepts, $N$ rejects.

**Answer.** (a) $N$ **accepts** $\langle M_{rej} \rangle$. (b) $N$ **rejects** $\langle M_{even} \rangle$. (c) On another machine's description, $N$ only disagrees with that machine. On its own description it would have to disagree with itself, which is the contradiction.
:::

:::question Decide H_TM from a decider for A_TM {#ud1-q-atm-to-halt}
Slide 15 shows that a decider for $H_{TM}$ would give a decider for $A_{TM}$. Show the other direction in words: suppose a halting TM $A$ decides $A_{TM}$, and build from it a halting TM that decides $H_{TM}$. Check your machine on a pair where $M$ rejects $w$.
:::

:::solution
**Answer.** Ask $A$ twice: once whether $M$ accepts $w$, and once whether the machine $M'$, which is $M$ with its accept and reject states swapped, accepts $w$. $M$ halts on $w$ exactly when one of the two answers is yes.

**Why.**

1. **The swap.** From $\langle M \rangle$, write $\langle M' \rangle$: the same machine, with $q_A$ and $q_R$ exchanged. Every run of $M'$ is a run of $M$ with the last state renamed, so $M'$ accepts $w$ exactly when $M$ rejects $w$, and $M'$ loops exactly when $M$ loops.
2. **The machine $D$**, on input $\langle M, w \rangle$: run $A$ on $\langle M, w \rangle$; if it accepts, accept. Otherwise run $A$ on $\langle M', w \rangle$; if it accepts, accept. Otherwise reject.
3. **$D$ always halts**, because it only runs the halting machine $A$, at most twice, and writing $\langle M' \rangle$ is a finite rewrite of the string $\langle M \rangle$.
4. **$D$ is right.** If $M$ accepts $w$, the first question says yes. If $M$ rejects $w$, the first says no and the second says yes. If $M$ loops on $w$, both say no, and $D$ rejects, which is right because $M$ does not halt.
5. **The pair with $M$ rejecting $w$.** Take $M = M_{rej}$, which rejects every string, and $w = 01$. $A$ rejects $\langle M_{rej}, 01 \rangle$. $M_{rej}'$ accepts every string, so $A$ accepts $\langle M_{rej}', 01 \rangle$, and $D$ accepts: indeed $M_{rej}$ halts on $01$.

So $H_{TM}$ and $A_{TM}$ are tied together: a decider for either would give a decider for the other. Since $A_{TM}$ has none, neither has.

**Common wrong answer.** "Run $A$ on $\langle M, w \rangle$, accept if it accepts and reject otherwise." That rejects every pair where $M$ rejects $w$, although $M$ halts there; it decides $A_{TM}$ again, not $H_{TM}$.
:::

:::question Placing languages in the class picture {#ud1-q-classes}
Place each language in the picture of Slide 13 (Turing recognizable only, co-Turing recognizable only, decidable, or outside both), with a one-line reason: (a) $A_{DFA}$, (b) $H_{TM}$, (c) $\overline{H_{TM}}$, (d) $L_d$, (e) $\{a^nb^nc^n \mid n \ge 1\}$.
:::

:::solution
**Answer.** (a) decidable; (b) Turing recognizable only; (c) co-Turing recognizable only; (d) co-Turing recognizable only; (e) decidable but not context-free.

**Why.**

1. **$A_{DFA}$** has a decider ([part 23](#dc1-decidable-languages)), so it is in the overlap, the decidable region.
2. **$H_{TM}$** has a recognizer, which simulates and accepts when $M$ halts. By Slide 15 it has no decider, so it is in the Turing recognizable oval only.
3. **$\overline{H_{TM}}$** is not recognizable (the previous questions), but its complement $H_{TM}$ is, so it is in the co-Turing recognizable oval only.
4. **$L_d$** is not recognizable (Slide 7). Its complement $\{s_i \mid M_i \text{ accepts } s_i\}$ is recognizable, by simulating $M_i$ on $s_i$; for example the string $1$ is $s_3$, so the recognizer runs $M_3$ on $1$. So $L_d$ is in the co-Turing recognizable oval only.
5. **$\{a^nb^nc^n\}$** has a Turing machine that crosses off one $a$, one $b$ and one $c$ per round and always halts, so it is decidable. It is not context-free (the CFL pumping lemma on page B), so it sits in the decidable region but outside the CFL oval.

**Common wrong answer.** "$L_d$ is outside both ovals, because it is not recognizable." Not being recognizable puts a language outside the left oval only. $L_d$'s complement is recognizable, so $L_d$ is inside the right oval.
:::

:::question What the Church-Turing thesis claims {#ud1-q-thesis}
A classmate says: "The Church-Turing thesis is proved in this course: multi-tape and nondeterministic machines were shown to be no stronger than one tape machines." Say what the thesis claims, what those results do show, and why the thesis is not a theorem.
:::

:::solution
**Answer.** The thesis claims that every function computable by any step-by-step procedure is computable by a Turing machine. The results about multi-tape and nondeterministic machines prove only that those two models equal the Turing machine. They support the thesis but cannot prove it, because "any step-by-step procedure" has no mathematical definition.

**Why.**

1. **What a theorem needs.** A theorem compares precisely defined objects. "Multi-tape TM" and "one tape TM" are both defined, so their equivalence is a theorem.
2. **What the thesis compares.** It compares the Turing machine with "anything that can be computed", which includes procedures nobody has defined yet. There is nothing precise to prove it from.
3. **What the evidence counts.** Each model shown equal to the TM adds one case: multi-tape, nondeterministic, random access, mu-recursive functions. That is four separately defined models, all equal. The four cases make the thesis believable, but a fifth model could in principle disagree.
4. **What it is used for.** With the thesis, "no TM decides $A_{TM}$" becomes "no algorithm decides $A_{TM}$".

**Common wrong answer.** "It is a theorem because no one has found a counterexample." No counterexample is evidence, not a proof; a statement about every possible kind of computation cannot be checked case by case.
:::

## Quick Revision: Undecidability {slides:none} {#ud1-rev-undecidability}

:::recap Definitions and numbers {#ud1-rev-defs}
- The Church-Turing thesis: anything that can be computed can be computed by ==a Turing machine==; it is a thesis because "computed" has ==no mathematical definition==. [Thesis](#ud1-church-turing)
- A machine's number: put ==a 1 in front of its bit string== and read it in binary; $0010$ gets ==18==. [Numbering](#ud1-numbering)
- A number that encodes no machine names ==a fixed TM==, so the map from numbers to TMs is ==surjective==. [Numbering](#ud1-numbering)
- $L_d = \{ s_i \mid$ ==$M_i$ does not accept $s_i$==$\}$; $s_j \in L_d$ exactly when ==$O_{jj} = 0$==. [Diagonalization](#ud1-diagonalization)
- $A_{TM} = \{\langle M, w \rangle \mid$ ==$M$ accepts $w$==$\}$ and $H_{TM} = \{\langle M, w \rangle \mid$ ==$M$ halts on $w$==$\}$. [Halting problem](#ud1-halting-problem)
:::

:::recap Which language is where {#ud1-rev-where}
| Language | Turing recognizable? | Decidable? | Where |
| :- | :- | :- | :- |
| $L_d$ | ==no== | no | [Diagonalization](#ud1-diagonalization) |
| $A_{TM}$ | ==yes==, by simulation | ==no== | [A_TM](#ud1-atm-undecidable) |
| $\overline{A_{TM}}$ | ==no== | no | [Complement](#ud1-atm-complement) |
| $H_{TM}$ | yes | ==no== | [Halting problem](#ud1-halting-proof) |
:::

:::recap The proofs in one line each {#ud1-rev-proofs}
- $A_{TM}$ undecidable: build $N$ that runs $H$ on ==$\langle M, \langle M \rangle \rangle$== and answers the opposite; then $N$ on ==$\langle N \rangle$== contradicts itself. [Proof](#ud1-atm-undecidable)
- Proposition: undecidable and Turing recognizable imply ==the complement is not Turing recognizable==. [Proposition](#ud1-atm-complement)
- $H_{TM}$ undecidable: a decider $H$ for $H_{TM}$ gives $H'$, which runs $M$ on $w$ only ==after $H$ says it halts==, and so decides ==$A_{TM}$==. [Proof](#ud1-halting-proof)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| Church-Turing thesis | Church Turing thesis | #ud1-church-turing | The claim that anything computable by a step-by-step procedure is computable by a Turing machine; supported by evidence, not provable. |
| surjective function | surjective | #ud1-numbering | A map that reaches every member of its target set at least once; here, every TM has at least one number. |
| lexicographic ordering | shortest-first order | #ud1-diagonalization | The list of all binary strings by length, and in dictionary order within one length: $\varepsilon, 0, 1, 00, 01, \dots$ |
| diagonalization | diagonal argument | #ud1-ld-proof | Building an object that differs from the $i$-th item of a list in the $i$-th place, so it is not in the list. |
| $L_d$ | | #ud1-diagonalization | The language $\{s_i \mid M_i$ does not accept $s_i\}$; no Turing machine recognizes it. |
| $A_{TM}$ | | #ud1-atm | The language of pairs $\langle M, w \rangle$ where the TM $M$ accepts $w$; Turing recognizable but undecidable. |
| halting problem | $H_{TM}$ | #ud1-halting-problem | The language of pairs $\langle M, w \rangle$ where $M$ halts on $w$, by accepting or rejecting; it is undecidable. |
| finite string over {0, 1} | | | hide |
:::
