# Property of Languages and Rice's Theorem {slides:UD3-1} {#ud3-property-of-languages-and-rices-theorem}

[Part 26](#ud2-reductions) proved, one reduction at a time, that some questions about machines have no decider. Two of them are "is the language of this machine empty?" and "is it regular?". Each proof built a new machine $M'$ by hand. This chapter proves them all at once. Rice's theorem says that every question about the language of a Turing machine (TM) is undecidable, as long as the question is not trivial. After it, you can settle a new question of this kind in a few lines, by checking two conditions.

## Properties of Languages {slides:UD3-2} {#ud3-properties}

Think of a yes or no question you could ask about any language: "does it contain the string 01001?", "is it empty?". A property of languages is such a question, written as a function.

[Slide UD3-2](#slide:UD3-2) writes: **A property of a language is a function, $P$ : {set of all languages} → {0, 1}.** For a language $L$, $P(L) = 1$ means $L$ **satisfies** $P$, and $P(L) = 0$ means $L$ does not satisfy $P$. The slide gives three examples:

| Property $P$ | $P(\emptyset)$ | $P(\{01001\})$ | $P(\{0, 1\}^*)$ |
| :- | :-: | :-: | :-: |
| the language contains the string $01001$ | $0$ | $1$ | $1$ |
| the language is empty | $1$ | $0$ | $0$ |
| the language has $340$ strings | $0$ | $0$ | $0$ |

Read the first row like this: the empty language $\emptyset$ holds no string, so it does not contain $01001$ and $P(\emptyset) = 0$. The language $\{01001\}$ holds exactly that string, so $P = 1$. The language of all strings over $\{0, 1\}$ holds it too, so $P = 1$. In the last row none of the three languages has exactly 340 strings; $\{0, 1\}^*$ has infinitely many. A language that does have 340 strings, such as $\{0, 00, \dots, 0^{340}\}$, gets the value 1.

What matters is that $P$ looks only at the language, the set of strings, and never at a machine. So two machines with the same language always get the same answer: if $L(M_1) = L(M_2)$, then $P(L(M_1)) = P(L(M_2))$.

The slide's second statement picks out the properties that Rice's theorem is about. The slide writes:

**A property $P$ is said to be a non-trivial property of languages of Turing machines if there exists two TMs $M_1$ and $M_2$ such that $P(L(M_1)) = 0$ and $P(L(M_2)) = 1$.**

 So some machine's language has the property and some machine's language does not. A property that is true for the language of every TM, or false for all of them, is **trivial**. A decider for it can answer without reading its input.

For "contains 01001", a machine $M_1$ that rejects every input has $L(M_1) = \emptyset$, so $P(L(M_1)) = 0$. A machine $M_2$ that accepts exactly $01001$ has $P(L(M_2)) = 1$. So this property is non-trivial. By contrast, "the language is Turing recognizable" is trivial for languages of Turing machines. The language of every TM is Turing recognizable by definition, so no $M_1$ with value 0 exists.

{{fig:ud3-property-function}} draws a property as a function.

:::diagram ud3-property-function
A property $P$ maps each language to 0 or 1: here "contains 01001", with three languages of Turing machines on the left and their values on the right.
:::

:::explain
The left column holds three languages, each the language of some Turing machine; the right holds the two values. Follow the arrows: $\emptyset$ goes to 0, and the two languages that contain $01001$ go to 1. Because arrows reach both values, the property is non-trivial. Find the language you would add to make an arrow from a fourth language to 0 that is not empty.
:::

## Rice's Theorem {slides:UD3-3} {#ud3-rices-theorem}

Here is the problem Rice's theorem settles. You are handed the code $\langle M \rangle$ of a Turing machine and asked whether $L(M)$ has some property $P$. Can a machine answer that for every $\langle M \rangle$? For any non-trivial $P$, the answer is no.

:::keyidea Rice's theorem in plain words
No algorithm can decide, from a machine's code, any non-trivial fact about the language the machine recognizes.
:::

[Slide UD3-3](#slide:UD3-3) states it. The slide writes: **Statement: Let $P$ be a non-trivial property of languages of TMs. Then the language $L_P = \{\langle M \rangle \mid L(M)$ satisfies $P\}$ is undecidable.** Here $L_P$ is the set of codes of the machines whose language has the property. It then restates it: **In other words, any non-trivial property of recursive enumerable language is undecidable.** "Recursively enumerable" is the slides' older name for Turing recognizable ([TM1-19](#slide:TM1-19)), and the languages of TMs are exactly those. "The property is undecidable" is short for "$L_P$ is undecidable".

For example, with $P$ = "contains 01001", $L_P = \{\langle M \rangle \mid 01001 \in L(M)\}$. Rice's theorem says no halting TM accepts exactly the codes of the machines that accept $01001$.

The proof is a [mapping reduction](#ud2-mapping-reduction) from $A_{TM}$, the language of pairs $\langle M, w \rangle$ where $M$ accepts $w$, which [part 25](#ud1-atm-undecidable) proved undecidable. By the [corollary on reductions](#ud2-reduction-corollary), if $A_{TM} \le_m L_P$, then $L_P$ is undecidable too. The proof splits into two cases by the value $P(\emptyset)$, the property's answer for the empty language.

### Case 1: P of the Empty Language Is 0 {slides:UD3-4} {#ud3-case-1}

[Slide UD3-4](#slide:UD3-4) takes **Case 1: $P(\emptyset) = 0$**. $P$ is non-trivial, so some language of a TM satisfies it. The slide writes: **Since P is a non-trivial property, there exists a TM N such that $P(L(N)) = 1$.** The goal is $A_{TM} \le_m L_P$: a computable function $f$ that turns any pair $\langle M, w \rangle$ into a machine code $\langle M' \rangle$ such that

$$
M \text{ accepts } w \iff L(M') \text{ satisfies } P
$$

The slides write the new machine M\` (M with a backquote); these notes write $M'$.

:::keyidea The trick of Case 1
Build $M'$ so that its language is one of two languages: $L(N)$, which satisfies $P$, when $M$ accepts $w$, and $\emptyset$, which does not, otherwise.
:::

{slides:UD3-5}

[Slide UD3-5](#slide:UD3-5) gives $f$. On input $\langle M, w \rangle$, $f$ writes out a machine $M'$ that, on its own input $x$, does this:

1. Simulate $M$ on $w$.
2. If $M$ accepts $w$, simulate $N$ on $x$. If $N$ accepts, accept; if $N$ rejects, reject.
3. If $M$ rejects $w$, reject.

The output of $f$ is $\langle M' \rangle$. The slide notes that $M'$ has the descriptions of $N$, $M$ and $w$ **hardcoded** into it: they are written into $M'$'s own rules, not given as input. Its only input is $x$.

Why is $f$ computable? $f$ never runs $M$ or $N$. It only writes down the code of a machine built from three fixed pieces, $\langle M \rangle$, $w$ and $\langle N \rangle$. Copying them into a template always finishes, even when $M$ would loop on $w$. The looping, if any, happens later, inside $M'$, when someone runs it.

{{fig:ud3-mprime-case1}} draws $M'$.

:::diagram ud3-mprime-case1
The machine $M'$ that $f$ builds in Case 1 of Rice's proof: on input $x$ it first simulates $M$ on the hardcoded $w$, and only if $M$ accepts does it run $N$ on $x$.
:::

:::explain
The dashed box is $M'$. The grey label in its lower corner lists the hardcoded parts $\langle M \rangle$, $w$ and $\langle N \rangle$, and the only arrow from outside is the input $x$. Follow the green path: $M$ accepts $w$, then $N$ decides about $x$. Follow the red path: $M$ rejects $w$, and $M'$ rejects $x$ whatever $x$ is. The dashed loop is $M$ never stopping on $w$. Find the path on which $x$ is never read.
:::

{slides:UD3-6}

[Slide UD3-6](#slide:UD3-6) proves that $f$ is a reduction. The slide writes: **M accepts w ⇒ L(M\`) = L(N) ⇒ L(M\`) satisfies P.** Every input $x$ gets past step 1, and then $M'$ answers exactly as $N$ does. And: **M does not accept w ⇒ L(M\`) = ∅ ⇒ L(M\`) does not satisfy P.** If $M$ rejects $w$, $M'$ rejects every $x$. If $M$ loops on $w$, $M'$ loops on every $x$, which also accepts nothing, so $L(M') = \emptyset$ in this case too; the slide's "does not accept" covers both. $P(\emptyset) = 0$ in Case 1, so $L(M')$ does not satisfy $P$. Together: $M$ accepts $w$ exactly when $L(M')$ satisfies $P$, so $A_{TM} \le_m L_P$, and $L_P$ is undecidable.

Here is the construction run on a property and a machine you know.

**Given.** $P$ = "the language contains $01001$", with $P(\emptyset) = 0$. $N$ is a machine that accepts exactly the string $01001$, so $P(L(N)) = 1$. $M$ is the equal counts machine of [TM2-11](#slide:TM2-11), run on its own two-sided tape. It accepts the strings with as many 0s as 1s and rejects all others.

**Find.** $f(\langle M, w \rangle)$ and $L(M')$ for $w = 10$ and for $w = 001$, and whether each $\langle M' \rangle$ is in $L_P$.

**Method.** $M$'s answer on $w$ decides $L(M')$: $L(N)$ if $M$ accepts $w$, $\emptyset$ otherwise. Then apply $P$.

1. **$w = 10$.** $10$ has one 0 and one 1, so $M$ accepts it. So $M'$ runs $N$ on every $x$, and $L(M') = L(N) = \{01001\}$. That language contains $01001$, so $P(L(M')) = \mathbf{1}$ and $\langle M' \rangle \in L_P$.
2. **$w = 001$.** $001$ has two 0s and one 1, so $M$ rejects it. So $M'$ rejects every $x$, and $L(M') = \emptyset$. That language does not contain $01001$, so $P(L(M')) = \mathbf{0}$ and $\langle M' \rangle \notin L_P$.

**Check.** The reduction must match membership in $A_{TM}$. $\langle M, 10 \rangle \in A_{TM}$ and step 1 gave $\langle M' \rangle \in L_P$. $\langle M, 001 \rangle \notin A_{TM}$ and step 2 gave $\langle M' \rangle \notin L_P$. Both agree, as $x \in A_{TM} \iff f(x) \in L_P$ requires.

So a decider for $L_P$ would tell you, for every $\langle M, w \rangle$, whether $M$ accepts $w$: build $M'$, then ask the decider. Part 25 showed that no such test exists, so no decider for $L_P$ exists either.

### Case 2: P of the Empty Language Is 1 {slides:UD3-7} {#ud3-case-2}

In Case 1 the empty language was the "no" answer. When the empty language satisfies $P$, the same $M'$ fails. If $M$ does not accept $w$, then $L(M') = \emptyset$ now satisfies $P$; if $M$ accepts $w$, then $L(M') = L(N)$ satisfies $P$ too. So membership in $L_P$ would tell nothing about $M$ and $w$. [Slide UD3-7](#slide:UD3-7) handles **Case 2: $P(\emptyset) = 1$** by turning it into Case 1.

The **complement property** $\overline{P}$ gives the opposite answer to $P$ for every language: $\overline{P}(L) = 1$ exactly when $P(L) = 0$. The slide writes it P\` (P with a backquote). Two facts about it:

- $\overline{P}$ is non-trivial too. The machines $M_1$ and $M_2$ that show $P$ is non-trivial show it for $\overline{P}$, with their values swapped.
- $P(\emptyset) = 1$, so $\overline{P}(\emptyset) = 0$, which is the condition of Case 1.

So Case 1 applies to $\overline{P}$, and the slide concludes $A_{TM} \le_m L_{\overline{P}}$: there is a computable $f$ with $\langle M, w \rangle \in A_{TM} \iff f(\langle M, w \rangle) \in L_{\overline{P}}$.

{slides:UD3-8}

[Slide UD3-8](#slide:UD3-8) brings this back to $P$ in three steps.

1. **Complement both sides.** The slide writes $A_{TM} \le_m L_{\overline{P}} \Rightarrow \overline{A_{TM}} \le_m \overline{L_{\overline{P}}}$. The same function $f$ works. The condition $x \in A_{TM} \iff f(x) \in L_{\overline{P}}$ says the two memberships are both true or both false. So the two non-memberships are both true or both false too: $x \notin A_{TM} \iff f(x) \notin L_{\overline{P}}$. That is $x \in \overline{A_{TM}} \iff f(x) \in \overline{L_{\overline{P}}}$.
2. **Name the complement.** $L_{\overline{P}}$ holds the codes $\langle M \rangle$ with $P(L(M)) = 0$, so its complement holds those with $P(L(M)) = 1$, which is $L_P$. The slide writes this as $\overline{\{\langle M \rangle \mid P(L(M)) = 0\}} = \{\langle M \rangle \mid P(L(M)) = 1\}$, with the bar over the whole first set. Its second line has a stray closing bracket, "P(L(M) = 1}}"; the intended set is the one written here. Taking complements this way treats every string as the code of some Turing machine, which is the usual convention. A badly formed string is read as a machine that rejects everything.
3. **Conclude.** So $\overline{A_{TM}} \le_m L_P$, and since $\overline{A_{TM}}$ is undecidable, $L_P$ is undecidable. In fact $\overline{A_{TM}}$ is not even Turing recognizable (part 25), so by the [corollary](#ud2-reduction-corollary) $L_P$ is not Turing recognizable in Case 2. The slide stops at "undecidable".

{{fig:ud3-case2-chain}} draws the chain of Case 2.

:::diagram ud3-case2-chain
Case 2 of Rice's proof: Case 1 applied to the complement property $\overline{P}$ gives $A_{TM} \le_m L_{\overline{P}}$; complementing both sides with the same $f$ gives $\overline{A_{TM}} \le_m L_P$.
:::

:::explain
Read the boxes from left to right. The first box is the assumption $P(\emptyset) = 1$; the arrow to the second box switches to $\overline{P}$, whose value on $\emptyset$ is 0. The third box is Case 1's result for $\overline{P}$. The arrow to the fourth box complements both sides, and the fifth box is the conclusion about $L_P$. Find the box where the same function $f$ is used again, and say what changes about it there.
:::

Here is the case worked for "the language is empty", whose $L_P$ is $E_{TM}$, the codes of machines with an empty language.

**Given.** $P$ = "the language is empty", so $P(\emptyset) = 1$ and $L_P = E_{TM}$.

**Find.** Which case applies, the complement property, a machine $N$ for Case 1, and the conclusion about $E_{TM}$.

**Method.** Compute $P(\emptyset)$, switch to $\overline{P}$, build Case 1 for $\overline{P}$, then complement.

1. **The case.** $\emptyset$ is empty, so $P(\emptyset) = 1$: Case 2.
2. **The complement property.** $\overline{P}$ = "the language is not empty", with $\overline{P}(\emptyset) = 0$.
3. **The machine $N$.** Any machine with a non-empty language works; take $N$ that accepts every input, so $\overline{P}(L(N)) = 1$.
4. **Case 1 for $\overline{P}$.** $M'$ runs $M$ on $w$ and then accepts every $x$. So $L(M')$ is all strings when $M$ accepts $w$, and $\emptyset$ otherwise. That gives $A_{TM} \le_m L_{\overline{P}}$, where $L_{\overline{P}}$ is the codes of machines with a non-empty language.
5. **Complement.** $\overline{A_{TM}} \le_m E_{TM}$, so $E_{TM}$ is not Turing recognizable.

**Check.** [Slide UD2-11](#slide:UD2-11) of part 26 proves the same statement, $\overline{A_{TM}} \le_m E_{TM}$, with a different $M'$ that accepts only $w$. Rice's route and part 26's route reach the same conclusion.

### Applying Rice's Theorem {slides:UD3-9} {#ud3-applications}

Rice's theorem turns a whole family of questions into a check of two conditions. [Slide UD3-9](#slide:UD3-9) lists three languages to apply it to.

:::steps Applying Rice's theorem to a language of machine codes {#ud3-apply-steps}
1. **Is it a property of the language?** Write the language as $\{\langle M \rangle \mid P(L(M)) = 1\}$ for some $P$. Test: two machines with the same language must always be both in or both out.
   - *Yes:* go to step 2.
   - *No:* Rice's theorem does not apply. The language may still be decidable or undecidable; another argument is needed.
2. **Is $P$ non-trivial?** Find a machine whose language satisfies $P$ and one whose language does not.
   - *Both exist:* go to step 3.
   - *One is missing:* $P$ is trivial and $L_P$ is decidable: a machine that always accepts, or always rejects, decides it.
3. **Which case?** Compute $P(\emptyset)$.
   - *$P(\emptyset) = 0$ (Case 1):* $A_{TM} \le_m L_P$, so $L_P$ is undecidable.
   - *$P(\emptyset) = 1$ (Case 2):* $\overline{A_{TM}} \le_m L_P$, so $L_P$ is undecidable and not Turing recognizable.
:::

{{fig:ud3-rice-flow}} draws the card as a flowchart.

:::diagram ud3-rice-flow
Deciding whether Rice's theorem applies to a language of machine codes, and what it gives: language property, non-trivial, then the value on the empty language.
:::

:::explain
Start at the top box and answer each question in turn. A "no" at the first diamond leads to the grey box: Rice's theorem says nothing. A "no" at the second diamond leads to the green box: the language is decidable. At the third diamond the two outcomes are the two cases of the proof, in red. Find the box you reach for "the language is empty".
:::

**Given.** The three languages of UD3-9:

- $EPS_{TM} = \{\langle M \rangle \mid \varepsilon \in L(M)\}$: $M$ accepts the empty string. The slide writes "EPSilon" for $\varepsilon$.
- $Three_{TM} = \{\langle M \rangle \mid |L(M)| \le 3\}$: $M$ accepts at most 3 strings.
- $FIN_{TM} = \{\langle M \rangle \mid L(M) \text{ is finite}\}$: $M$ accepts finitely many strings.

**Find.** For each, the steps card's answers and the conclusion.

**Method.** Run the three steps of the card on each language.

| Language | Step 1: about $L(M)$ only? | Step 2: a "yes" machine and a "no" machine | Step 3: $P(\emptyset)$ | Conclusion |
| :- | :- | :- | :- | :- |
| $EPS_{TM}$ | yes: it asks whether $\varepsilon$ is in the set | yes: accepts everything; no: rejects everything | $\varepsilon \notin \emptyset$, so $0$ | Case 1: undecidable |
| $Three_{TM}$ | yes: it counts the set | yes: rejects everything ($0 \le 3$); no: accepts everything (infinitely many) | $\lvert \emptyset \rvert = 0 \le 3$, so $1$ | Case 2: undecidable, not Turing recognizable |
| $FIN_{TM}$ | yes: it asks whether the set is finite | yes: rejects everything; no: accepts everything | $\emptyset$ is finite, so $1$ | Case 2: undecidable, not Turing recognizable |

**Check.** In each row the "yes" machine and the "no" machine get different values of $P$, which is what step 2 needs.

- $EPS_{TM}$: $\varepsilon$ is in $\{0, 1\}^*$ but not in $\emptyset$.
- $Three_{TM}$: $0 \le 3$, but an infinite set has more than 3 strings.
- $FIN_{TM}$: $\emptyset$ is finite and $\{0, 1\}^*$ is not.

:::pitfall Three mistakes with Rice's theorem
- **Applying it to a property of the machine.** "$M$ has at most 5 states" is tempting to treat like "$L(M)$ has at most 5 strings". But two machines with the same language can have 3 states or 200. So the first is not a property of the language, and it is in fact decidable: read the code and count.
- **Concluding "decidable" when Rice's theorem does not apply.** Step 1 failing only means this theorem gives no answer. "$M$ halts on the empty input" is not a property of $L(M)$, and it is still undecidable.
- **Forgetting that a trivial property gives a decidable $L_P$.** "$L(M)$ is Turing recognizable" holds for every $M$, so $L_P$ contains every code and a machine that accepts everything decides it.
:::

## Questions on Rice's Theorem {slides:UD3-9} {#ud3-questions}

The questions apply the steps card and the two cases of the proof to new languages and new constructions.

:::question Does Rice's theorem apply? {#ud3-q-applies}
For each language, say whether Rice's theorem applies. If it does, say what it gives; if it does not, say whether the language is decidable and why.

- **(a)** $\{\langle M \rangle \mid M \text{ has at most 5 states}\}$
- **(b)** $\{\langle M \rangle \mid 01001 \in L(M)\}$
- **(c)** $\{\langle M \rangle \mid L(M) \text{ is Turing recognizable}\}$
- **(d)** $\{\langle M \rangle \mid M \text{ on input } \varepsilon \text{ runs at least 10 steps}\}$
:::

:::solution
**Given.** Four languages of machine codes.

**Find.** For each: whether Rice's theorem applies, and what can be concluded.

**Method.** Run the steps card on each language. Step 1 asks whether the language depends on $L(M)$ only, step 2 whether $P$ is non-trivial, and step 3 for $P(\emptyset)$.

**(a) Number of states.**

1. Take a machine with 3 states, start, accept and reject, that rejects every input at once. Take also a copy of it with 200 extra states that are never reached.
2. Both have the language $\emptyset$, but the first is in the set and the second is not. So step 1 fails: this is a property of the machine, and Rice's theorem does not apply.
3. The language is **decidable**: read the code $\langle M \rangle$, count the states, and compare with 5.

**(b) Contains 01001.**

1. Step 1: it asks only whether $01001$ is in the set $L(M)$.
2. Step 2: a machine that accepts exactly $01001$ gives 1, and a machine that rejects everything gives 0.
3. Step 3: $01001 \notin \emptyset$, so $P(\emptyset) = 0$, Case 1. Rice's theorem gives **undecidable**.

**(c) Turing recognizable.**

1. Step 1: it is about $L(M)$ only.
2. Step 2 fails. $L(M)$ is Turing recognizable for every TM $M$, by the definition of Turing recognizable, so no machine gives 0. The property is trivial and Rice's theorem does not apply.
3. The language holds every code, so a machine that accepts every input decides it: **decidable**.

**(d) Runs 10 steps on $\varepsilon$.**

1. Take two machines with the language $\emptyset$. One rejects at its first step. The other moves right 20 times and then rejects.
2. The second is in the set and the first is not, so step 1 fails and Rice's theorem does not apply.
3. The language is **decidable**: simulate $M$ on $\varepsilon$ for at most 10 steps, and accept exactly when it has not halted before step 10. That always finishes.

**Check.**

- (a) and (d) are decidable by a bounded check, and both failed step 1, as the pitfall predicts for a property of the machine.
- (b) is the property of the text's Case 1 run, which reached the same case.
- (c) is the trivial property of the pitfall.

**Answer.**

- (a) Rice's theorem does not apply; the language is **decidable** by counting states.
- (b) Rice's theorem applies, Case 1: **undecidable**.
- (c) Rice's theorem does not apply, because the property is trivial; **decidable**.
- (d) Rice's theorem does not apply; **decidable** by simulating 10 steps.
:::

:::question Rice's theorem for regular languages {#ud3-q-reg}
$REG_{TM} = \{\langle M \rangle \mid L(M) \text{ is regular}\}$. Apply Rice's theorem: check its conditions, give the case, and state the strongest conclusion. Compare with what part 26 proves on [UD2-19](#slide:UD2-19).
:::

:::solution
**Given.** $P$ = "the language is regular", and $L_P = REG_{TM}$.

**Find.** The conditions, the case and the conclusion about $REG_{TM}$.

**Method.** Run the steps card.

1. **Step 1.** Whether a set of strings is regular depends only on the set, so two machines with the same language are both in or both out. It is a property of $L(M)$.
2. **Step 2.** A machine that rejects every input has language $\emptyset$, which is regular: $P = 1$. Some machine accepts exactly $\{0^n1^n \mid n \ge 0\}$, for example a variant of the $a^nb^n$ machine of part 20. Its language is not regular, by the pumping lemma of page A, so $P = 0$. So $P$ is non-trivial.
3. **Step 3.** $\emptyset$ is regular, so $P(\emptyset) = 1$: Case 2.
4. **Conclusion.** Case 2 gives $\overline{A_{TM}} \le_m REG_{TM}$, so $REG_{TM}$ is undecidable and not Turing recognizable.

**Check.** UD2-19 to UD2-21 prove $\overline{A_{TM}} \le_m REG_{TM}$ directly, with an $M'$ whose language is $\emptyset$ or $\{0^n1^n\}$. That is the same statement reached in step 4, by a hand-built reduction instead of the theorem.

**Answer.** Rice's theorem applies, in **Case 2** ($P(\emptyset) = 1$): $REG_{TM}$ is **undecidable and not Turing recognizable**, as part 26 also shows.
:::

:::question Building f for "at least two strings" {#ud3-q-build-f}
Let $P$ = "the language has at least two strings".

- **(a)** Which case of the proof applies, and which machine $N$ would you hardcode?
- **(b)** $M$ is the equal counts machine of TM2-11. Give $L(M')$ and say whether $\langle M' \rangle \in L_P$ for $w = 0011$ and for $w = 0$.
- **(c)** $M$ is a machine that loops on $w$. What is $L(M')$?
:::

:::solution
**Given.** $P$ = "at least two strings". The equal counts machine accepts exactly the strings with as many 0s as 1s and rejects the rest. A machine $M$ that loops on $w$.

**Find.** (a) The case and $N$. (b) $L(M')$ and membership in $L_P$ for $w = 0011$ and $w = 0$. (c) $L(M')$ when $M$ loops on $w$.

**Method.** Case 1's $M'$ has $L(M') = L(N)$ when $M$ accepts $w$, and $L(M') = \emptyset$ when $M$ rejects or loops.

**(a) The case.** $\emptyset$ has 0 strings and $0 < 2$, so $P(\emptyset) = 0$: **Case 1**. $N$ must satisfy $P$; take $N$ that accepts exactly the two strings $0$ and $1$, so $L(N) = \{0, 1\}$ has 2 strings.

**(b) Two runs.**

1. **$w = 0011$.** Two 0s and two 1s, so $M$ accepts. $L(M') = L(N) = \{0, 1\}$, which has 2 strings, so $P = \mathbf{1}$ and $\langle M' \rangle \in L_P$.
2. **$w = 0$.** One 0 and no 1, so $M$ rejects. $L(M') = \emptyset$, which has 0 strings, so $P = \mathbf{0}$ and $\langle M' \rangle \notin L_P$.

**(c) A loop.** $M'$ starts every input $x$ by simulating $M$ on $w$, which never ends. So $M'$ accepts no $x$, and $L(M') = \mathbf{\emptyset}$. $\langle M, w \rangle \notin A_{TM}$, and $\langle M' \rangle \notin L_P$, as the reduction needs.

**Check.** In every part, $\langle M, w \rangle \in A_{TM}$ held exactly when $\langle M' \rangle \in L_P$: yes and yes for $0011$; no and no for $0$; no and no for the loop.

**Answer.** (a) **Case 1**, with $N$ accepting exactly $\{0, 1\}$. (b) For $0011$, $L(M') = \{0, 1\}$ and $\langle M' \rangle \in L_P$; for $0$, $L(M') = \emptyset$ and $\langle M' \rangle \notin L_P$. (c) $L(M') = \emptyset$.
:::

:::question Case 2 for Three_TM, step by step {#ud3-q-three}
Prove that $Three_{TM} = \{\langle M \rangle \mid |L(M)| \le 3\}$ is not Turing recognizable by following Case 2 of the proof: give $\overline{P}$, a machine $N$, the machine $M'$, and the final reduction.
:::

:::solution
**Given.** $P$ = "at most 3 strings", $L_P = Three_{TM}$. $\overline{A_{TM}}$ is not Turing recognizable (part 25).

**Find.** $\overline{P}$, $N$, $M'$, and a reduction that proves $Three_{TM}$ not Turing recognizable.

**Method.** Case 2: switch to $\overline{P}$, build Case 1's $M'$ for it, then complement both sides.

1. **The case.** $|\emptyset| = 0 \le 3$, so $P(\emptyset) = 1$: Case 2.
2. **The complement property.** $\overline{P}$ = "more than 3 strings", and $\overline{P}(\emptyset) = 0$.
3. **The machine $N$.** $N$ accepts every input, so $L(N)$ is infinite and has more than 3 strings: $\overline{P}(L(N)) = 1$.
4. **The machine $M'$.** On input $x$: simulate $M$ on $w$; if $M$ accepts, accept $x$ (that is $N$'s answer); if $M$ rejects, reject.
5. **Case 1 for $\overline{P}$.** If $M$ accepts $w$, $L(M')$ is all strings, so $\overline{P} = 1$. If not, $L(M') = \emptyset$, so $\overline{P} = 0$. So $A_{TM} \le_m L_{\overline{P}}$ by $f(\langle M, w \rangle) = \langle M' \rangle$.
6. **Complement.** The same $f$ gives $\overline{A_{TM}} \le_m \overline{L_{\overline{P}}} = Three_{TM}$: $M$ does not accept $w$ exactly when $L(M') = \emptyset$, which has $0 \le 3$ strings.
7. **Conclusion.** $\overline{A_{TM}}$ is not Turing recognizable, so by the corollary $Three_{TM}$ is not Turing recognizable.

**Check.** Test step 6 on both kinds of input. If $M$ accepts $w$, $\langle M, w \rangle \notin \overline{A_{TM}}$ and $L(M')$ is infinite, so $\langle M' \rangle \notin Three_{TM}$. If $M$ does not accept $w$, $\langle M, w \rangle \in \overline{A_{TM}}$ and $|L(M')| = 0$, so $\langle M' \rangle \in Three_{TM}$.

**Answer.** With $\overline{P}$ = "more than 3 strings", $N$ accepting everything and $M'$ as in step 4, the same $f$ gives $\overline{A_{TM}} \le_m Three_{TM}$, so $Three_{TM}$ is **not Turing recognizable**.
:::

:::question Does the order inside M' matter? {#ud3-q-order}
A classmate builds Case 1's $M'$ the other way round: on input $x$, first simulate $N$ on $x$; if $N$ accepts, then simulate $M$ on $w$ and accept if $M$ accepts; otherwise reject. Is this still a reduction from $A_{TM}$ to $L_P$?
:::

:::solution
**Answer.** Yes. The new $M'$ accepts $x$ exactly when $N$ accepts $x$ and $M$ accepts $w$, so its language is still $L(N)$ when $M$ accepts $w$ and $\emptyset$ otherwise.

**Why.**

1. Suppose $M$ accepts $w$. On an $x$ that $N$ accepts, $M'$ then runs $M$ on $w$, which accepts, so $M'$ accepts $x$. On an $x$ that $N$ rejects or loops on, $M'$ does not accept. So $L(M') = L(N)$.
2. Suppose $M$ does not accept $w$. Then no $x$ is accepted: either $N$ fails on $x$, or $M$ rejects or loops on $w$ afterwards. So $L(M') = \emptyset$.
3. These are the two languages of the slide's proof, so the condition "$M$ accepts $w$ exactly when $L(M')$ satisfies $P$" holds again.
4. For example, with $N$ accepting exactly $01001$ and $M$ the equal counts machine with $w = 10$: on $x = 01001$, $N$ accepts and then $M$ accepts $10$, so $M'$ accepts; on $x = 11$, $N$ rejects, so $M'$ rejects. $L(M') = \{01001\}$, the same as with the slide's order.
5. $f$ still only writes code, so it is still computable.

**Common wrong answer.** "$M$ must run first, or $M'$ might accept before checking $M$." In the classmate's machine $M'$ never accepts before $M$ has accepted $w$; it only rejects early, and rejecting early cannot add a string to $L(M')$.
:::

:::question Undecidable, but recognizable? {#ud3-q-recognizable}
Rice's theorem shows that $EPS_{TM}$ and $Three_{TM}$ are both undecidable.

- **(a)** Show that $EPS_{TM}$ is Turing recognizable by giving a recognizer.
- **(b)** Explain why no recognizer exists for $Three_{TM}$, and why the case of the proof predicts the difference.
:::

:::solution
**Given.** $EPS_{TM}$, in Case 1 with $P(\emptyset) = 0$, and $Three_{TM}$, in Case 2 with $P(\emptyset) = 1$. Both are undecidable.

**Find.** (a) A recognizer for $EPS_{TM}$. (b) Why $Three_{TM}$ has none, and how the case predicts it.

**Method.** (a) Simulate the machine on the one string that matters. (b) Use Case 2's reduction and the corollary.

**(a) A recognizer.** On input $\langle M \rangle$: simulate $M$ on $\varepsilon$; if $M$ accepts, accept; if $M$ rejects, reject.

1. If $\varepsilon \in L(M)$, $M$ accepts $\varepsilon$ after finitely many steps, so the recognizer accepts $\langle M \rangle$.
2. If $\varepsilon \notin L(M)$, $M$ rejects or loops, so the recognizer rejects or loops, and never accepts.
3. So it accepts exactly $EPS_{TM}$. It is not a decider, because it loops when $M$ loops on $\varepsilon$.

**(b) No recognizer.** The claim: $Three_{TM}$ is not Turing recognizable, and Case 2 is what shows it.

**Why.**

1. Case 2 gives $\overline{A_{TM}} \le_m Three_{TM}$ ({{q:ud3-q-three}} builds it).
2. $\overline{A_{TM}}$ is not Turing recognizable (part 25), so by the corollary neither is $Three_{TM}$.
3. Case 1 gives only $A_{TM} \le_m L_P$, and $A_{TM}$ is Turing recognizable, so the corollary gives "undecidable" and nothing more. That leaves room for a recognizer, as (a) found for $EPS_{TM}$.
4. In words: to confirm $\varepsilon \in L(M)$ you wait for one accept. To confirm $|L(M)| \le 3$ you would have to be sure that no fourth string is ever accepted, which waiting never proves.

**Common wrong answer.** "Undecidable means not recognizable." $EPS_{TM}$ is undecidable yet recognizable, as (a) shows.

**Check.**

- (a) Test on a machine that accepts every input. It accepts $\varepsilon$ at once, so the recognizer accepts, and indeed $\varepsilon$ is in its language.
- (b) The case split matches the table of the text: $EPS_{TM}$ is Case 1, $Three_{TM}$ is Case 2.

**Answer.**

- (a) Simulate $M$ on $\varepsilon$ and accept if it accepts: $EPS_{TM}$ is **Turing recognizable**.
- (b) Case 2 gives $\overline{A_{TM}} \le_m Three_{TM}$, so $Three_{TM}$ is **not Turing recognizable**; Case 1 gives only undecidability.
:::

:::question The same reduction works for the complements {#ud3-q-complement-f}
Let $A$ be the strings over $\{0, 1\}$ of even length, $B$ the strings that end with 0, and $f(x) = x0$ if $|x|$ is even and $f(x) = x1$ if $|x|$ is odd.

- **(a)** Check $x \in A \iff f(x) \in B$ for $x = 01$ and $x = 011$.
- **(b)** Check $x \in \overline{A} \iff f(x) \in \overline{B}$ for the same two strings, and explain why the same $f$ always works for the complements.
:::

:::solution
**Given.** $A$ = even length, $B$ = ends with 0, $f(x) = x0$ for even $|x|$ and $x1$ for odd $|x|$. Strings $01$ and $011$.

**Find.** (a) The reduction condition for $A$ and $B$ on both strings. (b) The condition for $\overline{A}$ and $\overline{B}$, and why it always holds.

**Method.** Compute $f(x)$, then test the four memberships.

**(a) For $A$ and $B$.**

1. **$x = 01$.** $|01| = 2$, even, so $01 \in A$ and $f(01) = 010$. $010$ ends with 0, so $010 \in B$. Both sides are true.
2. **$x = 011$.** $|011| = 3$, odd, so $011 \notin A$ and $f(011) = 0111$. $0111$ ends with 1, so $0111 \notin B$. Both sides are false.

**(b) For the complements.**

1. **$x = 01$.** $01 \notin \overline{A}$ and $010 \notin \overline{B}$: both false.
2. **$x = 011$.** $011 \in \overline{A}$ and $0111 \in \overline{B}$: both true.

Why it always works: $x \in A \iff f(x) \in B$ says the two statements are both true or both false. Negating both keeps them equal, so $x \notin A \iff f(x) \notin B$, which is $x \in \overline{A} \iff f(x) \in \overline{B}$. Nothing about $f$ changes, so $f$ is still computable. This is the step $A_{TM} \le_m L_{\overline{P}} \Rightarrow \overline{A_{TM}} \le_m \overline{L_{\overline{P}}}$ of UD3-8.

**Check.** A third string, $x = 0$: $|0| = 1$ is odd, so $0 \notin A$, and $f(0) = 01 \notin B$. Both false, so $0 \in \overline{A}$ and $01 \in \overline{B}$: both true, as (b) predicts.

**Answer.** (a) $01 \in A$ and $010 \in B$; $011 \notin A$ and $0111 \notin B$. (b) $01 \notin \overline{A}$ and $010 \notin \overline{B}$; $011 \in \overline{A}$ and $0111 \in \overline{B}$. The **same $f$** works because an "if and only if" stays true when both sides are negated.
:::

:::question Not a property of the language, yet undecidable {#ud3-q-not-rice}
Let $HALT_\varepsilon = \{\langle M \rangle \mid M \text{ halts on the empty input}\}$.

- **(a)** Show that this is not a property of $L(M)$, using two machines with the same language.
- **(b)** A classmate concludes: "Rice's theorem does not apply, so $HALT_\varepsilon$ is decidable." Is that right?
:::

:::solution
**Answer.** (a) Two machines with the language $\emptyset$ disagree: one halts on $\varepsilon$ and one loops on it. So the set depends on the machine. (b) No: Rice's theorem not applying gives no conclusion at all, and $HALT_\varepsilon$ is in fact undecidable.

**Why.**

1. Let $M_1$ reject every input at its first step: $L(M_1) = \emptyset$, and $M_1$ halts on $\varepsilon$, so $\langle M_1 \rangle \in HALT_\varepsilon$.
2. Let $M_2$ move right forever on every input: it accepts nothing, so $L(M_2) = \emptyset$, but it never halts on $\varepsilon$, so $\langle M_2 \rangle \notin HALT_\varepsilon$.
3. Same language, different answers: step 1 of the steps card fails, and Rice's theorem does not apply.
4. Rice's theorem only lists undecidable languages; a language it does not cover can be either. Here a reduction from the [halting problem](#ud1-halting-problem) settles it: from $\langle M, w \rangle$, build $M_w$ that erases its input, writes $w$ and runs $M$. Then $M$ halts on $w \iff M_w$ halts on $\varepsilon$. So $HALT_\varepsilon$ is undecidable.

**Common wrong answer.** The classmate's sentence. "Does not apply" means the theorem is silent, not that the answer is "decidable".
:::

## Quick Revision: Rice's Theorem {slides:none} {#ud3-rev-rice}

:::recap Properties and the theorem {#ud3-rev-theorem}
- A property of languages is a function from languages to ==$\{0, 1\}$==; $L$ satisfies $P$ when $P(L) = 1$. [Properties](#ud3-properties)
- $P$ is non-trivial when ==some TM's language satisfies it and some TM's language does not==. [Properties](#ud3-properties)
- Rice's theorem: for every non-trivial $P$, $L_P = \{\langle M \rangle \mid L(M)$ satisfies $P\}$ is ==undecidable==. [Rice's theorem](#ud3-rices-theorem)
:::

:::recap The proof {#ud3-rev-proof}
| Case | Reduction | Conclusion | Where |
| :- | :- | :- | :- |
| $P(\emptyset) = 0$ | ==$A_{TM} \le_m L_P$==, with $M'$ = "run $M$ on $w$, then $N$ on $x$" | undecidable | [Case 1](#ud3-case-1) |
| $P(\emptyset) = 1$ | ==$\overline{A_{TM}} \le_m L_P$==, through $\overline{P}$ and complements | undecidable, ==not Turing recognizable== | [Case 2](#ud3-case-2) |
:::

:::recap The applications of UD3-9 {#ud3-rev-apps}
- $EPS_{TM}$: $P(\emptyset)$ is ==$0$==, so undecidable (but Turing recognizable). [Applications](#ud3-applications)
- $Three_{TM}$ and $FIN_{TM}$: $P(\emptyset)$ is ==$1$==, so ==not Turing recognizable==. [Applications](#ud3-applications)
- "$M$ has at most 5 states" is a property of the ==machine==, so Rice does not apply; it is ==decidable==. [Applications](#ud3-applications)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| property of a language | property of languages; property; properties | #ud3-properties | A function $P$ from languages to $\{0, 1\}$; it may look at the set of strings only, never at a machine. |
| satisfies | satisfy | #ud3-properties | A language $L$ satisfies a property $P$ when $P(L) = 1$. |
| non-trivial property | non-trivial | #ud3-properties | A property that the language of some TM satisfies and the language of some other TM does not. |
| trivial | trivial property | #ud3-properties | A property that the languages of all TMs satisfy, or none do; its $L_P$ is decidable. |
| Rice's theorem | Rice | #ud3-rices-theorem | For every non-trivial property $P$ of languages of TMs, the set of codes $\langle M \rangle$ whose $L(M)$ satisfies $P$ is undecidable. |
| $L_P$ | | #ud3-rices-theorem | The set of codes $\langle M \rangle$ of the Turing machines whose language satisfies the property $P$. |
| complement property | $\overline{P}$; P\` | #ud3-case-2 | The property that gives the opposite answer: $\overline{P}(L) = 1$ exactly when $P(L) = 0$. |
| $EPS_{TM}$ | EPS | #ud3-applications | The codes of the TMs that accept the empty string; undecidable by Rice's theorem, Case 1. |
| $Three_{TM}$ | | #ud3-applications | The codes of the TMs that accept at most 3 strings; not Turing recognizable by Case 2. |
| $FIN_{TM}$ | | #ud3-applications | The codes of the TMs whose language is finite; not Turing recognizable by Case 2. |
| $REG_{TM}$ | | #ud3-questions | The codes of the TMs whose language is regular; not Turing recognizable by Case 2. |
| $HALT_\varepsilon$ | | #ud3-questions | The codes of the TMs that halt on the empty input; not a property of the language, yet undecidable. |
| $E_{TM}$ | | #ud3-case-2 | The codes of the TMs whose language is empty; Case 2 of Rice's theorem shows it is not Turing recognizable. |
| Case 1 | | #ud3-case-1 | The case $P(\emptyset) = 0$ of Rice's proof, which gives $A_{TM} \le_m L_P$. |
| Case 2 | | #ud3-case-2 | The case $P(\emptyset) = 1$ of Rice's proof, which gives the complement of $A_{TM}$ reducing to $L_P$. |
:::
