# Non-Regular Languages {slides:L11-1} {#l11-non-regular-languages}

Some languages need more memory than any finite automaton has. This chapter proves that such languages exist and gives two tools for showing that a given language is one of them. The first tool is the pumping lemma, a property that every regular language has. The second is closure: if a regular operation turns a language into a known non-regular one, the language itself cannot be regular.

## The Limits of Finite Automata {slides:L11-2} {#l11-limits}

A DFA ([part 1](#l1-dfa-formal-definition)) remembers the input read so far only through its current state, and it has finitely many states. [Slide 2](#slide:L11-2) draws the consequence:

- **Not every language is regular.** The slide writes "Every language is not regular"; it means that some languages are not regular, not that none is.
- **Non-regular languages cannot be recognized by a finite automaton.** That is the definition: a language is regular when some DFA recognizes it ([part 1](#l1-dfa-formal-definition)).

Why should such languages exist at all? Every DFA is a finite description, so the DFAs can be listed one by one: there are countably many ([part 1](#l1-infinite-sets-proofs-closures)). The languages over $\{0, 1\}$ are the subsets of $\{0, 1\}^*$, and there are uncountably many of them, by the diagonal argument of the same section. So most languages have no DFA.

A concrete suspect is $L_1 = \{0^n1^n \mid n \ge 0\}$: some 0s followed by the same number of 1s. To check a string, a machine must remember how many 0s it has read, and that number has no upper bound. A DFA with 10 states cannot tell $0^{11}$ from some shorter run of 0s. The pumping lemma turns this intuition into a proof.

## The Pumping Lemma {slides:L11-3} {#l11-pumping-lemma}

The pumping lemma describes a property shared by every regular language. [Slide 3](#slide:L11-3) calls it the usual technique for proving non-regularity, a theorem "traditionally called the pumping lemma". The property is this. **Every long enough string of the language contains a section that can be repeated any number of times, and the result stays in the language.** Repeating the section is called **pumping** it.

{slides:L11-4}

:::keyidea The pumping lemma (Slide 4)
If $L$ is a regular language, then there is a constant $p$, the **pumping length**, such that every string $w \in L$ with $|w| \ge p$ can be split into three parts, $w = xyz$, with

1. $|y| > 0$: the pumped part is not empty;
2. $|xy| \le p$: the pumped part lies within the first $p$ symbols of $w$;
3. for every $i \ge 0$, $xy^iz \in L$.
:::

Here $y^i$ means $i$ copies of $y$ glued together, with $y^0 = \varepsilon$. So $xy^0z = xz$ deletes $y$, $xy^1z = w$, and $xy^2z = xyyz$ repeats it once.

Read the order of the words carefully. The lemma promises one constant $p$ for the language. Then, for each long string $w$, it promises some split $x, y, z$, which may depend on $w$. Then that one split must work for every $i$.

For example, take the regular language $(01)^*$, whose strings are $\varepsilon$, $01$, $0101$, $010101$ and every longer repeat of $01$. Every nonempty string in it starts with $01$, so the split $x = \varepsilon$, $y = 01$, $z$ the rest works: deleting or repeating the leading $01$ gives another string of the form $(01)^k$. So $(01)^*$ satisfies the lemma with $p = 2$.

### Why the Lemma Holds {slides:L11-10} {#l11-pumping-proof}

The proof finds the repeated section inside the DFA. A long string must make the machine visit some state twice, and the input read between the two visits can be repeated. [Slide 10](#slide:L11-10) restates the lemma.

{slides:L11-11..12}

Let $D = (Q, \Sigma, \delta, q_0, F)$ be a DFA for $L$, and set $p = |Q|$, the number of states. Take any $w \in L$ with $|w| = t \ge p$. Reading $w$, the DFA passes through $t + 1$ states $q_0, q_1, \dots, q_t$, where $q_k$ is the state after the first $k$ symbols. Here the names $q_0, \dots, q_t$ list the walk, so two of them can be the same state of $D$. Since $w \in L$, the last state $q_t$ is in $F$.

1. **Find a repeat.** Look at the first $p + 1$ states of the walk, $q_0, q_1, \dots, q_p$. That is $p + 1$ positions but only $p$ different states, so by the pigeonhole principle ([part 1](#l1-infinite-sets-proofs-closures)) two positions hold the same state: $q_m = q_n$ with $0 \le m < n \le p$.
2. **Cut $w$ at the repeat.** $x$ is the first $m$ symbols, which take the DFA from $q_0$ to $q_m$. $y$ is the next $n - m$ symbols, which take it from $q_m$ round a loop back to $q_n = q_m$. $z$ is the rest, which takes it from $q_n$ to $q_t$.
3. **Check the three conditions** ([Slide 11](#slide:L11-11), [Slide 12](#slide:L11-12)). Since $m < n$, we have $|y| = n - m > 0$. The second visit occurs at $n \le p$, so $|xy| = n \le p$. After reading $x$, the DFA is in $q_m$. The loop returns it to $q_m$ for any number $i \ge 0$ of copies of $y$. Then $z$ takes it to $q_t \in F$, so $xy^iz \in L$.

{{fig:l11-loop-path}} draws the walk and the loop.

:::diagram l11-loop-path
The proof of Slide 11: the walk of the DFA on $w = xyz$. $x$ leads from $q_0$ to $q_m$, $y$ goes round a loop back to $q_n = q_m$, and $z$ leads on to the accept state $q_t$. The repeat is found among the first $p + 1$ states, so $|xy| \le p$.
:::

:::explain
The top row is the path of Slide 11. A blue arrow labelled $x$ leads from $q_0$ to the state $q_m = q_n$, which has an amber loop labelled $y$. A green arrow labelled $z$ leads on to the double circle $q_t$. The bottom row lists the walk $q_0$ to $q_t$ as boxes; the first $p + 1$ boxes are bracketed, and the two equal states inside the bracket are amber. Find where the bracket ends, and check that both amber boxes lie inside it.
:::

**An erratum on Slide 11.** The slide applies the pigeonhole principle to the whole walk and gets $0 \le m < n \le t$, where $t = |w|$. That finds a loop, but $n$ may be as large as $t$, so it does not give $|xy| \le p$. The fix is step 1 above: look only at the first $p + 1$ states, so that $n \le p$. The slide's last line, "$xy_iz \in L$", is a typo for $xy^iz \in L$.

### Pumping in a Real DFA {#l11-pumping-in-dfa}

The proof is a recipe, so it can be run on an actual DFA. Take the DFA of [Slide L1-18](#slide:L1-18) for binary numbers divisible by 3, corrected in part 1. Its states $q_0, q_1, q_2$ stand for the remainders 0, 1, 2, with $q_0$ the start and accept state, so $p = 3$. Each move takes remainder $r$ and bit $b$ to the remainder of $2r + b$.

**Given.** $w = 110$, the number 6, so $w \in L$ and $|w| = 3 \ge p$.

**Find.** The split $x, y, z$ that the proof gives.

**Method.** Run the walk, find the first repeat among the first $p + 1 = 4$ states, and cut there.

1. **Walk.** $q_0 \xrightarrow{1} q_1 \xrightarrow{1} q_0 \xrightarrow{0} q_0$. The four states are $q_0, q_1, q_0, q_0$.
2. **Repeat.** The first repeat is $q_0$ at positions 0 and 2, so $m = 0$ and $n = 2$.
3. **Cut.** $x = \varepsilon$, the first 0 symbols; $y = 11$, symbols 1 and 2; $z = 0$, the rest.

**Check.** Pump. $i = 0$ gives $0$, the number 0, divisible by 3. $i = 2$ gives $11110$, the number 30, and $30 = 3 \times 10$. $i = 3$ gives $1111110$, the number 126, and $126 = 3 \times 42$. All three are in the language, as the proof says.

**Answer.** $x = \varepsilon$, $y = 11$, $z = 0$, with $|y| = 2 > 0$ and $|xy| = 2 \le 3$.

:::widget fa-run preset=l1-mod3 input=110
Step through 110 and write down the state after each symbol. Watch for the first state that comes back: the symbols read between its two visits are $y$.
:::

## Proving a Language Non-Regular {slides:L11-5} {#l11-non-regular-proofs}

To prove that a language is not regular, we use the lemma backwards. If a language fails the property, it cannot be regular. [Slide 5](#slide:L11-5) writes this **contrapositive form** with the symbols $\forall$, "for all", and $\exists$, "there exists". Let $L \subseteq \Sigma^*$. Suppose that

- for every $p \ge 0$,
- there is a string $w \in L$ with $|w| \ge p$,
- such that for every split $w = xyz$ with $|xy| \le p$ and $|y| > 0$,
- there is an $i \ge 0$ with $xy^iz \notin L$.

Then $L$ is not regular.

Each "for all" of the lemma has become "there exists", and each "there exists" has become "for all". That is how a statement is negated.

{slides:L11-6}

[Slide 6](#slide:L11-6) reads the four lines as a game between you and an **opponent** who claims $L$ is regular. The opponent moves on the "for all" lines, so you must answer every possible move. You move on the "there exists" lines, so you pick what suits you. {{fig:l11-game}} shows the four moves.

:::diagram l11-game
The contrapositive as a game (Slide 6): the opponent picks $p$, you pick $w$, the opponent picks the split, you pick $i$. You win, and $L$ is not regular, if $xy^iz \notin L$ for every possible move of the opponent.
:::

:::explain
The four moves run from top to bottom. Red boxes on the left are the opponent's: the number $p$, then the split $x, y, z$. Green boxes on the right are yours: the string $w$, then the number $i$. Each box lists the rule its move must obey. Find the two rules the opponent's split must obey, and the box where you win.
:::

The game tells you what a proof must contain:

:::steps A pumping proof that $L$ is not regular {#l11-pumping-steps}
1. **Take $p$ as unknown.** Assume $L$ is regular with pumping length $p$. Never give $p$ a value: the opponent chooses it.
2. **Choose $w$.** Pick one string $w \in L$ with $|w| \ge p$, written in terms of $p$, such as $0^p1^p$. Choose it so that the first $p$ symbols are all alike, if you can.
3. **List every split.** Using $|xy| \le p$ and $|y| > 0$, describe what $y$ can be.
   - *All splits give one kind of $y$* (for example $y = 0^t$ with $1 \le t \le p$): one case.
   - *$y$ can be of several kinds:* write one case for each kind.
4. **Choose $i$ in each case.** Pick $i$, often 0 or 2, and show that $xy^iz \notin L$. Pumping up ($i = 2$) adds symbols; pumping down ($i = 0$) removes them. One of the two may keep the string in $L$, so try the other.
5. **Conclude.** Every split fails, so $L$ does not have the property of the lemma, and $L$ is not regular.
:::

### Example: $0^n1^n$ {slides:L11-7} {#l11-zero-n-one-n}

The first example on the slides is the language of the limits section. [Slide 7](#slide:L11-7) proves that $L_1 = \{0^n1^n \mid n \ge 0\}$ is not regular.

**Given.** $L_1 = \{0^n1^n \mid n \ge 0\}$.

**Find.** A proof that $L_1$ is not regular.

**Method.** The steps card. Choose $w$ so that the first $p$ symbols are 0s; then $y$ can only be 0s.

1. **$p$.** The opponent gives $p \ge 1$.
2. **$w$.** Choose $w = 0^p1^p$. It is in $L_1$ (with $n = p$), and $|w| = 2p \ge p$.
3. **Splits.** The first $p$ symbols of $w$ are all 0s, and $|xy| \le p$, so $x$ and $y$ consist only of 0s. With $|y| > 0$: $y = 0^t$ for some $t$ with $1 \le t \le p$. This is the only case.
4. **$i$.** Choose $i = 0$: $xy^0z = xz = 0^{p - t}1^p$. Since $t \ge 1$, it has fewer 0s than 1s, so $xz \notin L_1$.
5. **Conclude.** Every allowed split fails, so $L_1$ is not regular.

{{fig:l11-split}} shows steps 3 and 4.

:::diagram l11-split
The split of $w = 0^p1^p$ (Slide 7): $|xy| \le p$ puts $x$ and $y$ inside the first $p$ symbols, which are all 0s. Deleting $y$ ($i = 0$) leaves fewer 0s than 1s.
:::

:::explain
The top strip is $w$: $p$ blue cells of 0, then $p$ grey cells of 1. A bracket over the first $p$ cells holds $x$ and the amber block $y$; $z$ is everything after $y$. The bottom strip is $xz$, with the amber block removed. Count the 0 cells and the 1 cells of the bottom strip.
:::

**Check.** Play one round with numbers: $p = 3$, $w = 000111$. The splits allowed have $y$ among $0$, $00$, $000$, inside the first three symbols. With $y = 00$, $i = 0$ gives $0111$, which has 1 zero and 3 ones: not in $L_1$. With $i = 2$ instead, $y = 00$ gives $00000111$, with 5 zeros and 3 ones, also not in $L_1$. So $i = 2$ would work too.

**Answer.** $L_1$ is not regular: for $w = 0^p1^p$, every allowed $y$ is $0^t$ with $t \ge 1$, and $xz = 0^{p-t}1^p \notin L_1$.

The slide writes the result as $0^r1^p$ with $r = p - |y| \ne p$, and ends "$L$ is not regular", meaning $L_1$.

### Example: $a^lb^mc^n$ with $l + m \le n$ {slides:L11-8} {#l11-albmcn}

Here pumping down would not work, so the proof pumps up. [Slide 8](#slide:L11-8) proves that $L_2 = \{a^lb^mc^n \mid l + m \le n\}$ is not regular.

**Given.** $L_2 = \{a^lb^mc^n \mid l + m \le n\}$: some $a$s, then $b$s, then at least as many $c$s as $a$s and $b$s together.

**Find.** A proof that $L_2$ is not regular.

**Method.** The steps card, with $w$ on the edge of the language: exactly as many $c$s as $a$s and $b$s together, so one extra $a$ breaks it.

1. **$p$.** The opponent gives $p$.
2. **$w$.** Choose $w = a^pb^pc^{2p}$. It is in $L_2$ because $p + p = 2p \le 2p$, and $|w| = 4p \ge p$.
3. **Splits.** The first $p$ symbols are $a$s, so $y = a^t$ for some $t$ with $1 \le t \le p$. One case.
4. **$i$.** Choose $i = 2$: $xy^2z = a^{p+t}b^pc^{2p}$. Now $l + m = p + t + p$, which is more than $2p = n$ because $t \ge 1$. So $xy^2z \notin L_2$.
5. **Conclude.** $L_2$ is not regular.

**Check.** Why not $i = 0$? It gives $a^{p-t}b^pc^{2p}$, with $l + m = 2p - t \le 2p$: still in $L_2$. Deleting $a$s only makes the condition easier to meet, so the proof must add $a$s. With numbers: $p = 2$, $w = aabbcccc$, $y = a$; $i = 2$ gives $aaabbcccc$ with $3 + 2 = 5 > 4$.

**Answer.** $L_2$ is not regular: $w = a^pb^pc^{2p}$, $y = a^t$, and $i = 2$ gives $a^{p+t}b^pc^{2p} \notin L_2$.

The slide writes the result as "$|a| + |b| > |c|$", meaning the number of $a$s plus the number of $b$s is more than the number of $c$s.

### Example by Closure: Equal 0s and 1s {slides:L11-9} {#l11-equal-count}

A second route avoids pumping altogether. It reuses a language already proved non-regular. [Slide 9](#slide:L11-9) proves that $L_3 = \{w \in \{0, 1\}^* \mid w \text{ has as many 0s as 1s}\}$ is not regular.

**Given.** $L_3$, and the fact that $L_1 = \{0^n1^n\}$ is not regular.

**Find.** A proof that $L_3$ is not regular.

**Method.** Intersect $L_3$ with a regular language to get $L_1$, then use closure under intersection ([part 6](#l9-complement-intersection)): the intersection of two regular languages is regular.

1. **The intersection.** $L(0^*1^*)$ is the set of strings made of 0s followed by 1s. A string in both $L(0^*1^*)$ and $L_3$ has the form $0^n1^m$ with $n = m$. So $L(0^*1^*) \cap L_3 = L_1$.
2. **Suppose $L_3$ is regular.** $L(0^*1^*)$ is regular, since a regular expression describes it. So their intersection $L_1$ would be regular.
3. **Contradiction.** $L_1$ is not regular (Slide 7). So the supposition is false: $L_3$ is not regular.

**Check.** Test the intersection on strings. $0011$ is in both, and it is in $L_1$. $0101$ is in $L_3$ but not in $L(0^*1^*)$. $001$ is in $L(0^*1^*)$ but not in $L_3$. Both are correctly left out of $L_1$.

**Answer.** $L_3$ is not regular, because $L(0^*1^*) \cap L_3 = L_1$ and regular languages are closed under intersection. {{fig:l11-closure}} draws the argument.

:::diagram l11-closure
The closure argument of Slide 9: if $L_3$ were regular, then $L(0^*1^*) \cap L_3 = L_1$ would be regular too, but $L_1$ is not regular.
:::

:::explain
Two boxes on the left feed an intersection box. The upper box, green, holds $L(0^*1^*)$, which is regular. The lower box, amber, holds $L_3$, assumed regular. The arrow out of the intersection leads to a red box holding $L_1$ with the note "not regular (Slide 7)". Find the box whose assumption the red box contradicts.
:::

:::pitfall The closure argument runs one way
- **Wrong direction.** "$L_1$ is a subset of $L_3$, and $L_1$ is not regular, so $L_3$ is not regular" is false reasoning. $L_1$ is also a subset of $\{0, 1\}^*$, which is regular. Only operations under which regular languages are closed, such as intersection with a regular language, carry the argument.
- **Intersecting with a non-regular language.** The language you intersect with must be known to be regular, here $L(0^*1^*)$.
:::

### Example: Primes {slides:L11-13} {#l11-primes}

The last slide example uses a large value of $i$ that depends on $w$. [Slide 13](#slide:L11-13) proves that $L_4 = \{0^r \mid r \text{ is prime}\}$ is not regular. The slide writes the language with $p$ as the prime, so it calls the pumping constant $q$ instead; we do the same here.

**Given.** $L_4 = \{0^r \mid r \text{ is prime}\}$; pumping constant $q$.

**Find.** A proof that $L_4$ is not regular.

**Method.** Choose $i$ so that the pumped length has a factor that is easy to see.

1. **$q$.** The opponent gives $q$.
2. **$w$.** Choose a prime $r \ge q$ and $w = 0^r$. Such a prime exists, because there are infinitely many primes.
3. **Splits.** Every symbol is 0, so $y = 0^t$ for some $t \ge 1$. One case. (Here even $|xy| \le q$ is not needed.)
4. **$i$.** Choose $i = r + 1$. Then $y^i$ adds $i - 1 = r$ extra copies of $y$, each of length $t$, so the length becomes $r + rt$. Factor it: $r + rt = r(1 + t)$. Here $r \ge 2$ and $1 + t \ge 2$, so $r(1 + t)$ is not prime, and $xy^iz \notin L_4$.
5. **Conclude.** $L_4$ is not regular.

**Check.** With numbers: $q = 3$, $r = 5$, $w = 0^5$, and say $y = 00$, so $t = 2$. Then $i = 6$ and the length is $5 + 5 \times 2$, that is $5 + 10 = 15$. And $15 = 5 \times 3$, not prime. Any other $t$ gives $5(1 + t)$, a multiple of 5 larger than 5.

**Answer.** $L_4$ is not regular: $xy^{r+1}z = 0^{r(1+t)}$ has a composite length.

## Practice: Pumping and Closure Proofs {slides:none} {#l11-practice}

These questions run the steps card on new languages, use the closure route, take the proof apart, and find the flaws in two wrong proofs.

:::question Squares {#l11-q-squares}
Prove that $L = \{0^{n^2} \mid n \ge 0\}$, the strings of 0s whose length is a perfect square, is not regular.
:::

:::solution
**Given.** $L = \{0^{n^2} \mid n \ge 0\}$: lengths $0, 1, 4, 9, 16, \dots$

**Find.** A pumping proof that $L$ is not regular.

**Method.** Pump up once and show that the new length falls strictly between two neighbouring squares.

1. **$p$.** The opponent gives $p \ge 1$.
2. **$w$.** Choose $w = 0^{p^2}$, in $L$, with $|w| = p^2 \ge p$.
3. **Splits.** $y = 0^t$ with $1 \le t \le p$, because $|y| > 0$ and $|y| \le |xy| \le p$. One case.
4. **$i = 2$.** The length becomes $p^2 + t$. Since $t \ge 1$, it is more than $p^2$. Since $t \le p$, it is at most $p^2 + p$, which is less than $p^2 + 2p + 1 = (p + 1)^2$. A length strictly between $p^2$ and $(p+1)^2$ is not a square, so $xy^2z \notin L$.
5. **Conclude.** $L$ is not regular.

**Check.** $p = 3$: $w = 0^9$, $t$ is 1, 2 or 3, and the pumped lengths are 10, 11, 12, all between $9$ and $16$. This step uses $t \le p$: without $|xy| \le p$, $t$ could be 7, and $9 + 7 = 16$ is a square.

**Answer.** $L$ is not regular: $0^{p^2 + t}$ with $1 \le t \le p$ has a length strictly between $p^2$ and $(p + 1)^2$.
:::

:::question The language $ww$ {#l11-q-ww}
Prove that $L = \{ww \mid w \in \{0, 1\}^*\}$, the strings made of some string written twice, is not regular.
:::

:::solution
**Given.** $L = \{ww \mid w \in \{0, 1\}^*\}$, for example $0101$ (with $w = 01$) and $00$.

**Find.** A pumping proof that $L$ is not regular.

**Method.** Choose a string whose first $p$ symbols are 0s and which has a 1 in each half, so that deleting 0s from the first half cannot be matched.

1. **$p$.** The opponent gives $p$.
2. **$w$.** Choose $s = 0^p10^p1$, which is $uu$ with $u = 0^p1$. It is in $L$, and $|s| = 2p + 2 \ge p$.
3. **Splits.** The first $p$ symbols are 0s, so $y = 0^t$ with $1 \le t \le p$, inside the first block of 0s. One case.
4. **$i = 0$.** $xz = 0^{p - t}10^p1$. Suppose it were $vv$ for some $v$. It ends in 1, so $v$ ends in 1; it has exactly two 1s, so each $v$ has one 1, at its end. Then the first $v$ is $0^{p - t}1$ and the second is $0^p1$. These differ because $t \ge 1$. So $xz \notin L$.
5. **Conclude.** $L$ is not regular.

**Check.** $p = 2$: $s = 001001$, $y$ is $0$ or $00$. With $y = 0$, $xz = 01001$, of odd length 5, so not $vv$. With $y = 00$, $xz = 1001$, whose halves $10$ and $01$ differ. Both fail, as step 4 says. The string $0^{2p}$, which is also in $L$, would be a bad choice: the opponent picks $y = 00$, and every pumped string $0^{2p + 2(i - 1)}$ is still in $L$.

**Answer.** $L$ is not regular: with $s = 0^p10^p1$, deleting $y = 0^t$ gives $0^{p-t}10^p1$, which is not of the form $vv$.
:::

:::question Pumping down {#l11-q-more-as}
Prove that $L = \{a^nb^m \mid n > m\}$ is not regular. Explain why pumping up fails for your $w$.
:::

:::solution
**Given.** $L = \{a^nb^m \mid n > m\}$: more $a$s than $b$s, $a$s first.

**Find.** A pumping proof, and the reason $i = 2$ does not work.

**Method.** Put $w$ on the edge of $L$: one more $a$ than $b$s. Then removing any $a$ breaks the condition.

1. **$p$.** The opponent gives $p$.
2. **$w$.** Choose $w = a^{p+1}b^p$, in $L$ since $p + 1 > p$, with $|w| = 2p + 1 \ge p$.
3. **Splits.** The first $p$ symbols are $a$s, so $y = a^t$ with $1 \le t \le p$. One case.
4. **$i = 0$.** $xz = a^{p + 1 - t}b^p$. Since $t \ge 1$, the number of $a$s is at most $p$, which is not more than the $p$ $b$s. So $xz \notin L$.
5. **Conclude.** $L$ is not regular.

**Check.** $i = 2$ gives $a^{p + 1 + t}b^p$, with even more $a$s: still in $L$. So pumping up proves nothing here, and only $i = 0$ works. With $p = 2$: $w = aaabb$, $y = a$ gives $xz = aabb$, with 2 $a$s and 2 $b$s, not in $L$.

**Answer.** $L$ is not regular: with $w = a^{p+1}b^p$ and $i = 0$, $xz = a^{p+1-t}b^p$ has at most as many $a$s as $b$s. Pumping up only adds $a$s, which keeps the string in $L$.
:::

:::question Palindromes {#l11-q-palindromes}
A palindrome reads the same forwards and backwards, like $0110$. Prove that the set of palindromes over $\{0, 1\}$ is not regular.
:::

:::solution
**Given.** $L = \{w \in \{0, 1\}^* \mid w \text{ equals its reverse}\}$.

**Find.** A pumping proof that $L$ is not regular.

**Method.** Choose a palindrome with a single 1 in the middle; pumping the 0s before it moves the 1 off centre.

1. **$p$.** The opponent gives $p$.
2. **$w$.** Choose $w = 0^p10^p$, a palindrome, with $|w| = 2p + 1 \ge p$.
3. **Splits.** $y = 0^t$ with $1 \le t \le p$, inside the first block of 0s. One case.
4. **$i = 2$.** $xy^2z = 0^{p + t}10^p$. Its only 1 has $p + t$ zeros before it and $p$ after. The reverse is $0^p10^{p + t}$, a different string because $t \ge 1$. So $xy^2z \notin L$.
5. **Conclude.** $L$ is not regular.

**Check.** $p = 2$: $w = 00100$. With $y = 0$, pumping up gives $000100$, whose reverse is $001000$: different. With $y = 00$, it gives $0000100$, whose reverse is $0010000$: different. $i = 0$ works too: $0^{p - t}10^p$ is also lopsided.

**Answer.** The palindromes are not a regular language: $0^{p+t}10^p$ is not a palindrome.
:::

:::question Every case of $y$ {#l11-q-three-cases}
Prove again that $L_1 = \{0^n1^n \mid n \ge 0\}$ is not regular, this time **without** using the condition $|xy| \le p$. With only $|y| > 0$, list every case of where $y$ can lie in $w = 0^p1^p$, and choose $i$ in each.
:::

:::solution
**Given.** $L_1$, $w = 0^p1^p$, and the split rule $|y| > 0$ only.

**Find.** A choice of $i$ that breaks every possible $y$.

**Method.** $y$ is a nonempty block of $w$. Sort the blocks by the symbols they contain, and pump up in each case.

1. **Case 1: $y$ is only 0s,** $y = 0^t$ with $t \ge 1$. Then $i = 2$ gives $0^{p + t}1^p$: more 0s than 1s, not in $L_1$.
2. **Case 2: $y$ is only 1s,** $y = 1^t$ with $t \ge 1$. Then $i = 2$ gives $0^p1^{p + t}$: more 1s than 0s, not in $L_1$.
3. **Case 3: $y$ contains both,** $y = 0^a1^b$ with $a \ge 1$ and $b \ge 1$, crossing the border. Then $i = 2$ repeats $y$, giving $\dots 0^a1^b0^a1^b \dots$, in which a 1 comes before a 0. Every string of $L_1$ has all its 0s before its 1s, so this one is not in $L_1$.
4. **Conclude.** No split survives $i = 2$, so $L_1$ is not regular.

**Check.** The three cases cover every nonempty block: a block either stays in the 0s, stays in the 1s, or crosses from one to the other. For $p = 2$, $w = 0011$, the 10 nonempty blocks, taken by position, are $0$, $00$, $001$, $0011$, $0$, $01$, $011$, $1$, $11$ and $1$. A program pumped each with $i = 2$ and none of the results is in $L_1$. The condition $|xy| \le p$ would remove cases 2 and 3 at once.

**Answer.** With $i = 2$, a $y$ of 0s unbalances the counts, a $y$ of 1s unbalances them the other way, and a $y$ across the border puts a 1 before a 0. $L_1$ is not regular.
:::

:::question Unequal counts, by closure {#l11-q-closure-unequal}
Use closure properties, not pumping, to prove that $L = \{0^n1^m \mid n \ne m\}$ is not regular. You may use that $L_1 = \{0^n1^n\}$ is not regular, and that regular languages are closed under complement and intersection.
:::

:::solution
**Given.** $L = \{0^n1^m \mid n \ne m\}$; $L_1$ not regular; closure under complement and intersection ([part 6](#l9-complement-intersection)).

**Find.** A proof that $L$ is not regular.

**Method.** Build $L_1$ from $L$ and regular languages with operations that keep regularity; then $L$ regular would make $L_1$ regular.

1. **Complement.** $\overline{L}$ is every string over $\{0, 1\}$ that is not of the form $0^n1^m$ with $n \ne m$. It contains $0^n1^n$ for every $n$, and also every string not of the form $0^*1^*$, such as $10$.
2. **Intersect with $L(0^*1^*)$.** That removes the strings not of the form $0^n1^m$. What is left is $0^n1^m$ with $n = m$. So $\overline{L} \cap L(0^*1^*) = L_1$.
3. **Suppose $L$ is regular.** Then $\overline{L}$ is regular by closure under complement. And $\overline{L} \cap L(0^*1^*)$ is regular by closure under intersection with a regular language. That is $L_1$, which is not regular: a contradiction.
4. **Conclude.** $L$ is not regular.

**Check.** Test step 2 on strings. $0011$ is not in $L$, so it is in $\overline{L}$, and it is in $L(0^*1^*)$: kept, and it is in $L_1$. $001$ is in $L$, so not in $\overline{L}$: removed. $10$ is in $\overline{L}$ but not in $L(0^*1^*)$: removed.

**Answer.** $L$ is not regular, since $\overline{L} \cap L(0^*1^*) = \{0^n1^n\}$.
:::

:::question The pumping length of a DFA {#l11-q-dfa-split}
Take the divisible-by-3 DFA of [Slide L1-18](#slide:L1-18), as corrected in part 1. Its states $q_0, q_1, q_2$ stand for the remainders, and $q_0$ is the start and accept state. Let $w = 1001$, the number 9. (a) What pumping length does the proof give? (b) Find the split $x, y, z$ of the proof. (c) Check two pumped strings.
:::

:::solution
**Given.** The moves $q_r \xrightarrow{b} q_{(2r + b) \bmod 3}$; $w = 1001$.

**Find.** $p$, the split, and two pumped strings.

**Method.** $p$ is the number of states. Run the walk, find the first repeat among the first $p + 1$ states, and cut there.

1. **(a)** The DFA has 3 states, so $p = 3$, and $|w| = 4 \ge 3$.
2. **Walk.** Each move takes remainder $r$ and bit $b$ to the remainder of $2r + b$.
   - From $q_0$ on $1$: $2 \times 0 = 0$, $0 + 1 = 1$, so $q_1$.
   - From $q_1$ on $0$: $2 \times 1 = 2$, so $q_2$.
   - From $q_2$ on $0$: $2 \times 2 = 4$, remainder 1, so $q_1$.
   - From $q_1$ on $1$: $2 \times 1 = 2$, $2 + 1 = 3$, remainder 0, so $q_0$.
   - The walk is $q_0, q_1, q_2, q_1, q_0$.
3. **(b) Repeat.** The first four states are $q_0, q_1, q_2, q_1$; $q_1$ repeats at positions 1 and 3. So $m = 1$, $n = 3$: $x = 1$, $y = 00$, $z = 1$.
4. **(c) Pump.** $i = 0$ gives $11$, the number 3. $i = 2$ gives $100001$, the number 33, and $33 = 3 \times 11$.

**Check.** $|y| = 2 > 0$ and $|xy| = 3 \le 3$. The walk ends in $q_0$, the accept state, as it must for $9 = 3 \times 3$. The loop on $00$ takes $q_1$ to $q_2$ and back to $q_1$.

**Answer.** (a) $p = 3$. (b) $x = 1$, $y = 00$, $z = 1$. (c) $11$ (3) and $100001$ (33) are both divisible by 3.
:::

:::question Spot the flaw: the prover chose the split {#l11-q-flaw-split}
A student "proves" that $L(0^*1^*)$, the strings of 0s followed by 1s, is not regular: "Let $p$ be the pumping length. Take $w = 0^p1^p$. Split it as $x = 0^{p-1}$, $y = 01$, $z = 1^{p-1}$. Then $xy^2z = 0^{p-1}01011^{p-1}$ has a 1 before a 0, so it is not in the language. So $L(0^*1^*)$ is not regular." Find the flaws.
:::

:::solution
**Answer.** The proof has two flaws. The split is the opponent's move, so the proof must handle every allowed split, not one chosen by the prover. And the chosen split breaks the rule $|xy| \le p$, because $|xy| = p + 1$. The conclusion is also false: $L(0^*1^*)$ is described by a regular expression, so it is regular.

**Why.**

1. In the contrapositive, the line "for every split $w = xyz$" belongs to the opponent (Slide 6). A proof that picks one split shows only that this split fails.
2. Here $x = 0^{p-1}$ and $y = 01$, so $|xy| = p - 1 + 2 = p + 1 > p$. The lemma never promises anything about such a split.
3. An allowed split has $y = 0^t$ inside the first $p$ symbols. Every pumped string $0^{p - t + it}1^p$ is still 0s followed by 1s, so it stays in the language. The opponent wins with this split.

**Common wrong answer.** "The flaw is the choice $w = 0^p1^p$." That choice is legal: $w$ is in the language and long enough. It is the split that the prover had no right to choose.
:::

:::question Spot the flaw: a fixed string {#l11-q-flaw-fixed-w}
Another student writes: "To show $L_1 = \{0^n1^n\}$ is not regular, take $w = 0011$. Every split with $|y| > 0$ and $|xy| \le p$ makes $y$ a block of 0s, and $i = 0$ gives fewer 0s than 1s." What is wrong, and how is it fixed?
:::

:::solution
**Answer.** The string $w = 0011$ does not depend on $p$, so it is not long enough for every $p$ the opponent may choose. The fix is to write $w$ in terms of $p$: $w = 0^p1^p$, as on Slide 7.

**Why.**

1. The opponent picks $p$ first, and $w$ must satisfy $|w| \ge p$. If the opponent picks $p = 10$, then $|0011| = 4 < 10$, and the lemma says nothing about $0011$.
2. Also, if $p \ge 3$, the claim "$y$ is a block of 0s" fails: $|xy| \le p$ then allows $y$ to reach into the 1s of $0011$.
3. With $w = 0^p1^p$, both problems disappear: $|w| = 2p \ge p$ for every $p$, and the first $p$ symbols are always 0s.

**Common wrong answer.** "It is fine because $0011$ is in $L_1$." Membership is only half the rule; the length condition $|w| \ge p$ must hold for the unknown $p$.
:::

:::question Pumping does not prove regularity {#l11-q-converse}
A student checks a language $L$ and finds that every long string of $L$ can be pumped as the lemma says. They conclude that $L$ is regular. Is the conclusion justified?
:::

:::solution
**Answer.** No. Regular languages have the pumping property, and some non-regular languages have it too.

**Why.**

1. **Counterexample (an addition).** Let $L = \{a^r b^s c^t \mid r,s,t \ge 0 \text{ and } (r = 1 \implies s = t)\}$. Its strings have their letters in $a,b,c$ order. When there is exactly one $a$, the counts of $b$ and $c$ must match.
2. **Why $L$ is non-regular.** If $L$ were regular, its intersection with the regular language of $ab^*c^*$ would be regular. The intersection is $\{ab^n c^n \mid n \ge 0\}$. Apply the [homomorphism](#l9-reversal-homomorphism) that erases $a$ and keeps $b$ and $c$. Its image would be regular by closure under homomorphism. The image is $\{b^n c^n \mid n \ge 0\}$, which is the [non-regular language of Slide 7](#l11-zero-n-one-n) with $0,1$ renamed to $b,c$. Renaming $b,c$ back would make the language of Slide 7 regular, a contradiction.
3. **Why $L$ pumps with $p = 2$.** Take $w \in L$ with $|w| \ge 2$. In each case, $x = \varepsilon$ and $z$ is what follows the chosen $y$. We take one or two initial copies of the same letter, so $0 < |y| = |xy| \le 2$. Replacing $y$ by $i$ copies keeps the letters in $a,b,c$ order for all $i \ge 0$.
   - **Zero $a$s.** Pump the first letter, either $b$ or $c$. The result still has zero $a$s, so the counts of $b$ and $c$ are free to differ.
   - **One $a$.** Pump that $a$. The result has $i$ copies of $a$. When $i = 1$, the original equal counts of $b$ and $c$ still hold. For any other $i$, the counts are free to differ.
   - **Two $a$s.** Pump $aa$. The result has $2i$ copies of $a$, an even number. The condition for exactly one $a$ never applies.
   - **At least three $a$s.** Pump the first $a$. The result has $r - 1 + i \ge 2$ copies of $a$, including when $i = 0$. The counts of $b$ and $c$ are free to differ.
4. To show a language is regular, give a DFA, a nondeterministic finite automaton (NFA) or a regular expression for it, or build it from regular languages with closure properties.

**Common wrong answer.** "Testing $i = 2$ is enough to check a pumping split." If you pump the first $a$ of $aab$, doubling it gives $aaab \in L$ but deleting it gives $ab \notin L$.
:::

:::question Regular or not? {#l11-q-classify}
For each language over $\{0, 1\}$, say whether it is regular, with a reason. (a) $\{0^n1^n \mid n \le 100\}$. (b) $\{0^n1^m \mid n, m \ge 0\}$. (c) The strings with as many occurrences of $01$ as of $10$. (d) $\{0^n1^n \mid n \ge 0\} \cup \{0, 1\}^*$.
:::

:::solution
**Answer.** (a) Regular. (b) Regular. (c) Regular. (d) Regular. Only languages that need an unbounded count are non-regular, and none of these does.

**Why.**

1. **(a)** It has 101 strings, a finite language. Every finite language is regular: a regular expression lists the strings joined by $\cup$. The bound $n \le 100$ means no unbounded counting is needed.
2. **(b)** It is $L(0^*1^*)$, given by a regular expression.
3. **(c)** In a string, the blocks of 0s and 1s alternate. Each $01$ is a change from 0 to 1 and each $10$ a change from 1 to 0, and the changes alternate. So the two counts are equal exactly when the string starts and ends with the same symbol, or has length at most 1. That is a regular language: a DFA remembers the first symbol and the last one read. A program checked this on every string up to length 12.
4. **(d)** The union is all of $\{0, 1\}^*$, since every string is already in the second set. $\{0, 1\}^*$ is regular.

**Common wrong answer.** "(c) is not regular, because it compares two counts, like $L_3$." Here the counts can differ by at most one, so the machine never has to count.
:::

:::question Where the proof looks for the repeat {#l11-q-erratum}
Slide 11 finds the repeated state anywhere in the walk, $0 \le m < n \le t$. A student says this proves the lemma just as well. What condition does that version fail to prove, and which proof on the slides would break without it?
:::

:::solution
**Answer.** It fails to prove $|xy| \le p$. The repeat could be near the end of the walk, with $n$ close to $t = |w|$, so $|xy| = n$ could be much larger than $p$. The proofs of Slide 7 for $0^n1^n$ and of Slide 8 for $a^lb^mc^n$ both use $|xy| \le p$ to say that $y$ lies in the first block.

**Why.**

1. In the proof, $|xy| = n$, the position of the second visit.
2. Searching the whole walk only promises $n \le t$. Searching the first $p + 1$ states promises $n \le p$, by the pigeonhole principle on $p + 1$ positions and $p$ states.
3. Without $|xy| \le p$, the opponent may choose $y$ in the 1s of $0^p1^p$, or across the border, and the one-line proof of Slide 7 no longer covers every split ({{q:l11-q-three-cases}} shows the extra cases).

**Common wrong answer.** "The condition $|xy| \le p$ is only a convenience." The lemma states it, and proofs rely on it; a proof of the lemma that does not deliver it proves a weaker lemma.
:::

## Tutorial and Question Bank Practice {slides:none} {#l11-sheet-practice}

The tutorial and question bank problems use the methods from this chapter.

:::question Removing unequal blocks {#l11-q-t3-4a}
From Tutorial 3, Question 4a. Take as given that $E=\{0^n1^n\mid n\ge0\}$ is not regular. Use operations that preserve regularity to transform $\{0^i1^j\mid i\ne j\}$ into $E$, and prove that the given language is not regular.
:::

:::solution
**Given.** Let $U=\{0^i1^j\mid i,j\ge0,\ i\ne j\}$. The language $E$ is nonregular.

**Find.** A transformation to $E$ and a contradiction.

**Method.** Subtract the unequal strings from the regular language of all ordered strings.

1. $0^*1^*$ contains every ordered word $0^i1^j$. On subtracting $U$, it loses the words with $i\ne j$ and keeps those with $i=j$. Therefore $L(0^*1^*)\setminus U=E$.
2. If $U$ were regular, closure under difference would make $E$ regular. This contradicts the premise.
3. The transformation keeps $0011$: it is ordered and the two counts agree. It discards $001$ because the counts are unequal and the word is in $U$.

**Check.** Within $0^*1^*$, $E$ and $U$ are disjoint and their union is the whole language. The disjointness and full union give the same difference identity.

**Answer.** $U$ is **not regular**.
:::

:::question Merging two types of symbol {#l11-q-t3-4b}
From Tutorial 3, Question 4b. Take as given that $E=\{0^n1^n\mid n\ge0\}$ is not regular. Use operations that preserve regularity to transform $\{0^n1^m2^{n-m}\mid n\ge m\ge0\}$ into $E$, and prove that the given language is not regular.
:::

:::solution
**Given.** Let $K=\{0^n1^m2^{n-m}\mid n\ge m\ge0\}$. The target $E$ is nonregular.

**Find.** A closure transformation to $E$.

**Method.** Apply the homomorphism that keeps $0,1$ and replaces each $2$ by $1$.

1. A word of $K$ becomes $0^n1^{m+(n-m)}=0^n1^n$. Conversely, each word $0^n1^n$ has a preimage: take $m=n$ so that there are no $2$s.
2. For $0012$ the transformation copies $001$ and changes the last $2$ to $1$, producing $0011$. The output $001$ has no preimage in $K$: a candidate would have two zeros and just one later symbol, whereas $m+(2-m)=2$.
3. If $K$ were regular, its homomorphic image would be regular, contradicting the given status of $E$.

**Check.** For any target $0^n1^n$, the preimages of the required form replace a terminal run of $1$s of length $r$ by $2$s. With $0\le r\le n$, the resulting counts are $n,n-r,r$, which meet the original condition.

**Answer.** $K$ is **not regular**.
:::

:::question Unary perfect square lengths {#l11-q-t4-2a}
From Tutorial 4, Question 2a. Prove that the language $\{0^n\mid n\text{ is a perfect square}\}$ is not regular.
:::

:::solution
**Given.** A string is in the language when its length is a square.

**Find.** A nonregularity proof.

**Method.** Pump up inside a square-length word and bound the increase by less than the gap to the next square.

1. If the language were regular, let $p\ge1$ be its pumping length. Choose $s=0^{p^2}$. Its length is at least $p$.
2. Take an arbitrary split $s=xyz$ satisfying $|xy|\le p$ and $|y|>0$. Then $y=0^t$ for some $1\le t\le p$.
3. Pump with exponent 2. The length is $p^2+t$. It exceeds $p^2$ and is at most $p^2+p$. The next square is $(p+1)^2=p^2+2p+1$, strictly larger.
4. Thus every legal split fails when pumped twice, contrary to the lemma.

**Check.** In a unary DFA with $d$ states, the run must enter a cycle by length $d$. For any accepted length beyond $d$, following one cycle of length at most $d$ yields another accepted length. Squares eventually have gaps exceeding $d$.

**Answer.** The language is **not regular**.
:::

:::question Unary perfect cube lengths {#l11-q-t4-2b}
From Tutorial 4, Question 2b. Prove that the language $\{0^n\mid n\text{ is a perfect cube}\}$ is not regular.
:::

:::solution
**Given.** Accepted lengths are cubes of nonnegative integers.

**Find.** A nonregularity proof.

**Method.** Choose a cube length and pump a short piece to move inside the gap after it.

1. Assume regularity and take a pumping length $p\ge1$. Use $s=0^{p^3}$, which has length at least $p$.
2. For each split $s=xyz$ with $|xy|\le p$ and $|y|>0$, write $y=0^t$ with $1\le t\le p$. Then $xy^2z$ has length $p^3+t>p^3$.
3. The difference to the next cube is $(p+1)^3-p^3=3p^2+3p+1$. Since this exceeds $p$, the pumped length is below the next cube. Hence the split fails.

**Check.** The same impossibility follows from bounded gaps in the accepted tail of a unary DFA. Once the run cycles with period $d>0$, each sufficiently late accepted length has another accepted length $d$ later. The displayed cube gaps eventually exceed $d$.

**Answer.** The language is **not regular**.
:::

:::question Unary power-of-two lengths {#l11-q-t4-2c}
From Tutorial 4, Question 2c. Prove that $\{0^n\mid n\text{ is a power of }2\}$ is not regular.
:::

:::solution
**Given.** Accepted lengths have form $2^k$ for nonnegative integers $k$.

**Find.** A nonregularity proof.

**Method.** Pump a word whose length is a power of two strictly greater than the pumping bound.

1. Assume regularity and let $p\ge1$ be the pumping length. Choose $2^k>p$ and take $s=0^{2^k}$.
2. In every split allowed by $|xy|\le p$ and $|y|>0$, the piece pumped is $0^t$ with $1\le t\le p$.
3. The length of $xy^2z$ is $2^k+t$. Since $0<t<2^k$, it lies strictly between $2^k$ and $2^{k+1}$. So the lemma's required split does not exist.

**Check.** A unary DFA in a cycle of period $d$ would accept a second length $2^k+d$ after any late accepted $2^k$. Taking $2^k>d$ makes the next power too far away.

**Answer.** The language is **not regular**.
:::

:::question Binary perfect square lengths {#l11-q-t4-2d}
From Tutorial 4, Question 2d. Prove that the set of binary strings whose length is a perfect square is not regular.
:::

:::solution
**Given.** Let $K$ contain all strings over $\{0,1\}$ of square length.

**Find.** A nonregularity proof for $K$.

**Method.** Retain only strings made of zeros by intersecting with the regular language $0^*$.

1. Every word of $K\cap L(0^*)$ has only zeros and retains its square length. Every all-zero square-length word is in both sets.
2. Hence the intersection is the unary square-length language. For example, $0000$ survives, $0101$ fails the zero-only restriction and $000$ fails the square-length restriction.
3. The unary square language is nonregular by {{q:l11-q-t4-2a}}. If $K$ were regular, the intersection of two regular languages would be regular.

**Check.** Use the pumping lemma directly on $0^{p^2}$ for a proposed pumping length $p$. Pumping twice adds $t$ with $1\le t\le p$, which stays below $(p+1)^2$ and exceeds $p^2$.

**Answer.** $K$ is **not regular**.
:::

:::question A word repeated {#l11-q-t4-2e}
From Tutorial 4, Question 2e. Prove that the set of binary strings of the form $ww$ is not regular.
:::

:::solution
**Given.** The two halves must be copies of the same binary word $w$.

**Find.** A nonregularity proof.

**Method.** Choose halves with one $1$ each. Pump down to shorten the zero run in the first half.

1. Assume regularity with pumping length $p\ge1$. The word $s=0^p10^p1$ is the square of $0^p1$ and has length at least $p$.
2. For every split $s=xyz$ with $|xy|\le p$ and $|y|>0$, $y=0^t$ with $1\le t\le p$.
3. Pump down to get $0^{p-t}10^p1$. If it were a square, each half would contain one $1$ because the whole word has two. The second half ends in $1$, so the first half would also end in its sole $1$. The only possible two halves would be $0^{p-t}1$ and $0^p1$, which differ.
4. Hence no legal split pumps, contradicting the lemma.

**Check.** Take distinct nonnegative $i,j$. The prefixes $0^i1$ and $0^j1$ are distinguished by the suffix $0^i1$. Only the first concatenation has matching halves by the two-$1$ argument. Infinitely many such prefixes cannot lead to distinct states in a finite machine.

**Answer.** The language is **not regular**.
:::

:::question A word followed by its reverse {#l11-q-t4-2f}
From Tutorial 4, Question 2f. Prove that the set of binary strings of the form $ww^R$ is not regular, where $w^R$ is the reversal of $w$.
:::

:::solution
**Given.** Each string $ww^R$ is an even-length palindrome.

**Find.** A nonregularity proof.

**Method.** Put a pair of central ones between matching zero runs and pump inside the first zero run.

1. Assume a pumping length $p\ge1$. Choose $s=0^p110^p$, which uses $w=0^p1$.
2. In any allowed split $s=xyz$, the bounds $|xy|\le p$ and $|y|>0$ force $y=0^t$ with $1\le t\le p$.
3. Set the pumping exponent to zero. The result $0^{p-t}110^p$ has its first $1$ after $p-t$ zeros. Its last $1$ has $p$ zeros after it. Reversal would interchange those lengths, so the word is no longer a palindrome.

**Check.** The prefixes $0^i11$ for nonnegative $i$ require distinct DFA states. Appending $0^i$ to the prefix indexed by $i$ gives an even palindrome. Appending it to a prefix indexed by any $j\ne i$ gives mismatched zero runs.

**Answer.** The language is **not regular**.
:::

:::question A word followed by its bitwise complement {#l11-q-t4-2g}
From Tutorial 4, Question 2g. Prove that the set of binary strings of the form $w\overline{w}$ is not regular. Here $\overline{w}$ swaps zeros and ones. For example, $\overline{011}=100$, so $011100$ belongs to the language.
:::

:::solution
**Given.** Each $0$ in the first half contributes a $1$ at the corresponding position in the second half, and each $1$ contributes a $0$.

**Find.** A nonregularity proof.

**Method.** Use the necessary condition that the total numbers of zeros and ones agree.

1. Suppose the pumping length is $p\ge1$. Take $s=0^p1^p$, whose second half complements its first.
2. For any split with $|xy|\le p$ and $|y|>0$, the part $y$ consists of $t$ zeros with $1\le t\le p$.
3. Pump down. The result contains $p-t$ zeros and $p$ ones, breaking the necessary condition.

**Check.** Intersecting with $0^*1^*$ yields exactly $\{0^n1^n\mid n\ge0\}$. Equal counts are necessary, and for these ordered words they suffice because $1^n$ complements $0^n$. Thus closure under intersection gives a second contradiction.

**Answer.** The language is **not regular**.
:::

:::question A final block as long as the first half {#l11-q-t4-2h}
From Tutorial 4, Question 2h. Prove that the set of strings $w1^n$, where $w$ is binary and $|w|=n$, is not regular.
:::

:::solution
**Given.** The total length is $2n$, and at least its last $n$ symbols must be ones.

**Find.** A nonregularity proof.

**Method.** Start with just enough final ones and lengthen the first zero run.

1. Assume the pumping length is $p\ge1$. Choose $s=0^p1^p$, using $w=0^p$ and $n=p$.
2. Every split with $|xy|\le p$ and $|y|>0$ has $y=0^t$ with $1\le t\le p$.
3. Pump twice to get $0^{p+t}1^p$. If $t$ is odd then $2p+t$ is odd and there is no midpoint. If $t$ is even then the required number of trailing ones is $p+t/2>p$, so the word fails.

**Check.** The prefixes $0^i$, for nonnegative $i$, are pairwise distinguishable. For $i<j$, append $1^i$. The first result is in the language. The second has too few trailing ones for half its length or else has odd length.

**Answer.** The language is **not regular**.
:::

:::question A reversal with an intervening word {#l11-q-rq-a4}
From Practice Questions on Regular Languages, first list, Question 4. Let $L=\{wxw^R\mid w,x\in\{0,1\}^+\}$. Is $L$ regular?
:::

:::solution
**Given.** Both $w$ and $x$ are nonempty. The superscript $R$ reverses the order of symbols.

**Find.** A regularity verdict with justification.

**Method.** Identify the necessary endpoint and length conditions, then try using a one-symbol $w$ to show they suffice.

1. In $wxw^R$ the last symbol equals the first. The total length is at least $1+1+1=3$.
2. Conversely, in a string with matching endpoints and length at least 3, take the first symbol as $w$. The last symbol is $w^R$ and the nonempty middle is $x$.
3. With $U=0+1$, the middle uses $UU^*$. The word $010$ takes $w=0$ and $x=1$. The word $00$ has matching endpoints but leaves an empty middle.

**Check.** The fourth-list version asks for an expression when this language is regular. A near copy of the bank also identifies it as regular. The expression $0UU^*0+1UU^*1$ independently encodes the minimum length and matching endpoints.

**Answer.** **Yes**, the language is regular.
:::

:::question A nonregular language that satisfies the pumping condition {#l11-q-rq-b6}
From Practice Questions on Regular Languages, second list, Question 6. Let $F=\{a^ib^jc^k\mid i,j,k\ge0,\ \text{if }i=1\text{ then }j=k\}$.

- **(a)** Show that $F$ is not regular.
- **(b)** Give a pumping length $p$ and show that $F$ satisfies the pumping lemma's three conditions for this $p$.
- **(c)** Explain why (a) and (b) do not contradict the pumping lemma.
:::

:::solution
**Given.** The equality of the last two counts is imposed precisely when there is one initial $a$.

**Find.** A nonregularity proof, a valid pumping bound and the implication connecting the two.

**Method.** Restrict to the branch $i=1$ for nonregularity. Choose a pumpable piece for each possible initial $a$ count.

**(a) Restriction.**

1. If $F$ were regular, $F\cap L(ab^*c^*)=\{ab^jc^j\mid j\ge0\}$ would be regular.
2. The homomorphism $a\mapsto\varepsilon$, $b\mapsto0$, $c\mapsto1$ would then give $\{0^j1^j\mid j\ge0\}$. Every equal pair has a preimage with one $a$. This contradicts the known nonregularity of the equal-block language.

**(b) Splits.**

1. Take a word of length at least $p=2$. In each row use $x=\varepsilon$, take the displayed prefix for $y$, and put the rest in $z$. Thus $|y|>0$ and $|xy|\le2$. Let $t$ be the pumping exponent.

| Original count $i$ | Take $y$ | Why $xy^tz\in F$ for every $t\ge0$ |
| :- | :- | :- |
| $0$ | first letter, $b$ if present and $c$ otherwise | The word stays ordered and still has no $a$. |
| $1$ | $a$ | The new count is $t$. When $t=1$ the already equal counts of $b,c$ stay equal. |
| $2$ | $aa$ | The new count is $2t$, which never equals $1$. |
| $i\ge3$ | $a$ | The new count is $i-1+t\ge2$. |

For example, $aabbc$ uses $y=aa$, with the word $bbc$ at $t=0$ and $aaaabbc$ at $t=2$. Taking $y=a$ here would instead produce $abbc$ at $t=0$, which fails.

**(c) Logic.**

1. The lemma says that regularity implies existence of such a bound and splits. A language that meets the pumping condition can still be nonregular.

**Check.** For (a), the prefixes $ab^j$ are pairwise distinguishable in $F$ via the suffix $c^j$. For (b), pumping preserves order and the only row that can reach count 1 has $j=k$ from the original input. For (c), the same $F$ witnesses why reversing the implication fails.

**Answer.** (a) $F$ is **not regular**. (b) **$p=2$** works. (c) The pumping condition is necessary for regular languages.
:::

:::question Regularity of a separated reverse {#l11-q-rq-d5}
From Practice Questions on Regular Languages, fourth list, Question 5. Is $L=\{wxw^R\mid w,x\in\{0,1\}^+\}$ regular? If it is, give a regular expression. Here $w^R$ reverses $w$.
:::

:::solution
**Given.** The outer word and the intervening word must both have positive length.

**Find.** A regularity decision and a regular expression if one exists.

**Method.** Express all witnesses using one-symbol outer words. A longer witness gives a shorter one by leaving its extra letters in the middle.

1. Suppose $w=au$ for a symbol $a$. Then $wxw^R=a(uxu^R)a$. The new middle stays nonempty because $x$ was nonempty.
2. Thus union over $a=0$ and $a=1$. For either choice, every nonempty middle is valid by choosing the outer word to be that one symbol.
3. In $01110$, the outer zeros leave $111$ in the middle. The word $01111$ fails the matching endpoints. The word $11$ fails the length requirement.

**Check.** The short words give a boundary test. The expression accepts precisely the four length-three strings $000,010,101,111$ and rejects every binary string of shorter length, as forced by $|w|,|x|\ge1$.

**Answer.** **Regular**, with expression $0(0+1)(0+1)^*0+1(0+1)(0+1)^*1$.
:::

:::question Two equally long pieces {#l11-q-rq-d15}
From Practice Questions on Regular Languages, fourth list, Question 15. Is $L=\{xy\mid x,y\in\{0,1\}^*,\ |x|=|y|\}$ regular? If yes, give a regular expression.
:::

:::solution
**Given.** The two pieces can be arbitrary; the lengths must agree.

**Find.** A regularity verdict and expression.

**Method.** A word can be split at its midpoint precisely when its length is even.

1. If it has the required split, the length is $|x|+|y|=2|x|$.
2. If it has length $2n$, choose the first $n$ symbols as $x$ and the last $n$ as $y$. This also works with $n=0$.
3. A pair of arbitrary bits is $(0+1)(0+1)$. Repeat the pair. For $1011$ take the pairs $10$ and $11$. For $101$ the final bit has no partner.

**Check.** Flipping a parity marker at each bit returns it to even after reading $1011$ and leaves it odd after reading $101$. This tracks length without guessing a split.

**Answer.** **Regular**, with expression $((0+1)(0+1))^*$.
:::

:::question Equal counts with and without a separator {#l11-q-rq-d20}
From Practice Questions on Regular Languages, fourth list, Question 20. Let $A=\{xy\mid x,y\in\{a,b\}^*,\ \#_a(x)=\#_b(y)\}$ and $B=\{x\$y\mid x,y\in\{a,b\}^*,\ \#_a(x)=\#_b(y)\}$. These are languages over $\{a,b,\$\}$. Here $\#_a$ and $\#_b$ count occurrences of the indicated letter. Which languages are regular? Justify the answer and give an expression for each regular language.
:::

:::solution
**Given.** The split can move in $A$. In $B$ the dollar sign fixes the split.

**Find.** The status of $A,B$ and any required expression.

**Method.** Follow the difference of the two counts as the split moves. For the fixed split, use a restriction to expose an equal-block language.

1. For any input over $\{a,b\}$, begin with the split before the first symbol. The difference $\#_a(x)-\#_b(y)$ is then nonpositive. At the split after the last symbol it is nonnegative.
2. Moving the split past $a$ increases $\#_a(x)$ by one. Moving it past $b$ decreases $\#_b(y)$ by one. Either move increases the difference by one, so the split reaches zero. On $abba$, the differences are $-2,-1,0,1,2$, and the zero uses $ab$ and $ba$. A word with a dollar sign cannot be formed by $xy$ here.
3. Intersect $B$ with $L(a^*\$b^*)$. The result is precisely $\{a^n\$b^n\mid n\ge0\}$. Both directions follow from the separator fixing the two counted blocks. For instance $aa\$bb$ survives, while $aa\$b$ fails the count.
4. Map $a$ to $0$, $b$ to $1$ and $\$$ to $\varepsilon$. The resulting language is $\{0^n1^n\mid n\ge0\}$. If $B$ were regular, the intersection and homomorphic image would be regular.

**Check.** For $A$, put the split after exactly the total number of $b$s, say $r$. There are $r$ symbols before it, and the $b$s there plus those after it also total $r$, so the $a$s before it equal the $b$s after it. For $B$, distinct prefixes $a^i\$$ and $a^j\$$ are separated by the suffix $b^i$, proving directly that a DFA needs infinitely many states.

**Answer.** $A$ is **regular**, with expression $(a+b)^*$. $B$ is **not regular**.
:::

## Quick Revision: Non-Regular Languages {slides:none} {#l11-rev-non-regular}

:::recap The lemma {#l11-rev-lemma}
- Regular $L$ has a pumping length $p$: every $w \in L$ with $|w| \ge p$ splits as $xyz$ with $|y| > 0$, ==$|xy| \le p$== and $xy^iz \in L$ for all $i \ge 0$. [Lemma](#l11-pumping-lemma)
- The proof takes $p$ = the ==number of states== of a DFA for $L$. [Proof](#l11-pumping-proof)
- The repeat is found among the first ==$p + 1$== states, which gives $|xy| \le p$. [Proof](#l11-pumping-proof)
- The lemma can only show a language is ==not regular==. [Converse](#l11-q-converse)
:::

:::recap The game {#l11-rev-game}
- The opponent picks $p$ and ==the split==; you pick $w$ and $i$. [Game](#l11-non-regular-proofs)
- $w$ must be in $L$, have $|w| \ge p$, and be written ==in terms of $p$==. [Fixed string](#l11-q-flaw-fixed-w)
- Treat ==every case== of $y$ that $|xy| \le p$ allows. [Cases](#l11-q-three-cases)
:::

:::recap The examples {#l11-rev-examples}
| Language | $w$ | $y$ | $i$ |
| :- | :- | :- | :- |
| $0^n1^n$ | $0^p1^p$ | $0^t$ | ==0== |
| $a^lb^mc^n$, $l + m \le n$ | $a^pb^pc^{2p}$ | $a^t$ | ==2== |
| primes $0^r$ | $0^r$, $r \ge q$ prime | $0^t$ | ==$r + 1$== |
| equal 0s and 1s | by closure: $\cap\, L(0^*1^*)$ gives ==$0^n1^n$== | | |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| non-regular language | non-regular; non-regular languages; nonregularity | #l11-limits | A language that no DFA recognizes. |
| pumping lemma | | #l11-pumping-lemma | Every regular language has a $p$ such that each string of length at least $p$ splits as $xyz$, with $y$ nonempty in the first $p$ symbols, and every $xy^iz$ stays in the language. |
| pumping length | pumping constant | #l11-pumping-lemma | The constant $p$ of the pumping lemma; the proof uses the number of states of a DFA. |
| pumping | pump; pumped | #l11-pumping-lemma | Replacing $y$ by $y^i$: deleting it for $i = 0$, repeating it for $i \ge 2$. |
| contrapositive form | contrapositive | #l11-non-regular-proofs | The pumping lemma turned round: if every $p$ has a long string that no allowed split can pump, the language is not regular. |
| opponent | | #l11-non-regular-proofs | In the pumping game, the player who picks $p$ and the split; your proof must beat every choice. |
| palindrome | palindromes | #l11-q-palindromes | A string that equals its reverse, such as $0110$. |
| Not every language is regular. | | | hide |
| Non-regular languages cannot be recognized by a finite automaton. | | | hide |
| Therefore $\delta(q_0, xy^iz) = q_t$, and $xy^iz \in L$. | | | hide |
:::
