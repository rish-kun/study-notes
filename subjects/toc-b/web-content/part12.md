# Decision Problems in CFG {slides:L16-1} {#l16-decision-problems-in-cfg}

A grammar describes a language that is usually infinite, so we cannot simply list its strings and look. This chapter gives algorithms that answer three questions about a context-free grammar by working on its finitely many rules. Is its language empty? Is it finite? Is a given string in it? It ends with questions about grammars that no algorithm can answer.

## Three Questions about Context-Free Languages {slides:L16-2} {#l16-questions}

Suppose a compiler writer hands you a grammar. Before using it you might ask: does it generate anything at all? Does it generate only a fixed handful of strings? Is this particular program one of its strings?

[Slide 2](#slide:L16-2) asks whether we can develop **algorithms** for these questions about context-free languages (CFLs), given as grammars:

- **Is the language empty?** (the emptiness problem)
- **Is the language finite?** (the finiteness problem)
- **Is a given string in the language?** (the membership problem)

An algorithm here means a procedure that always stops with a yes or no answer. All three questions have one, and the slides give each in turn.

## Emptiness and Finiteness {slides:L16-3} {#l16-emptiness-finiteness}

The first two questions are about the whole language, which may be infinite, so testing strings one by one would never finish. Both tests instead look at which variables can finish into terminal strings, and how the variables depend on each other.

### Emptiness: Can the Start Variable Finish? {#l16-emptiness}

$L(G)$ is empty exactly when the start variable $S$ derives no string of terminals. [Slide 3](#slide:L16-3) states the **emptiness problem**: check whether the language of a context-free grammar (CFG) is empty or not. Its method is to **remove useless symbols and productions**, as in [part 11](#l15-removing-null-unit-useless). The slide's conclusion: **if the start variable $S$ is useless, then $L(G)$ is empty**.

Of the two kinds of useless symbol, only one matters here. A variable is **generating** if it derives some string of terminals, and **non-generating** otherwise. $S$ is always reachable from itself, so "$S$ is useless" can only mean "$S$ is non-generating".

{slides:L16-4}

[Slide 4](#slide:L16-4) puts it directly: **check whether the start symbol derives any terminal string**. If it does, the language is non-empty; otherwise it is empty.

The slides do not spell out how to check this. The standard method marks variables, as follows.

:::steps Finding the generating variables {#l16-marking-steps}
A **pass** looks at every rule once, using only the marks that existed when the pass began.

1. **Mark every terminal.** A terminal is already a finished string.
2. **Do a pass.** For each rule $A \to \alpha$: if every symbol of $\alpha$ is marked, mark $A$.
   - *The pass marked a new variable:* do another pass.
   - *The pass marked nothing new:* stop. The marked variables are exactly the generating ones.
3. **Answer.**
   - *$S$ is marked:* $L(G)$ is non-empty.
   - *$S$ is not marked:* $L(G)$ is empty.
:::

The test always stops: each pass but the last marks at least one new variable, so a grammar with $k$ variables needs at most $k + 1$ passes.

### Example: A Non-Empty Language {slides:L16-5} {#l16-emptiness-example}

[Slide 5](#slide:L16-5) asks whether a grammar generates the empty language, and answers **Non-Empty Language**. Here is the marking that shows it.

**Given.** $S \to XY$, $X \to AX \mid AA$, $A \to a$, $Y \to BY \mid BB$, $B \to b$.

**Find.** Whether $L(G)$ is empty.

**Method.** Mark the terminals, then run passes until one marks nothing new; $L(G)$ is non-empty exactly when $S$ ends up marked.

Before pass 1 only $a$ and $b$ are marked. In pass 1 the rule $A \to a$ has its whole right side marked, so $A$ is marked; so is $B$ by $B \to b$. The rule $X \to AA$ waits, because $A$ was not marked when the pass began.

| Pass | Rules whose right side is fully marked | New marks | Why |
| :-: | :- | :- | :- |
| 1 | $A \to a$, $B \to b$ | $A$, $B$ | only $a$ and $b$ were marked |
| 2 | $X \to AA$, $Y \to BB$ | $X$, $Y$ | $A$ and $B$ marked in pass 1 |
| 3 | $S \to XY$ | $S$ | $X$ and $Y$ marked in pass 2 |
| 4 | the same rules | none | every variable is marked: stop |

$S$ is marked, so $L(G)$ is **non-empty**, as the slide says.

**Check.** Follow the marks back into a derivation: $S \Rightarrow XY \Rightarrow AAY \Rightarrow aAY \Rightarrow aaY \Rightarrow aaBB \Rightarrow aabB \Rightarrow aabb$. A terminal string came out, so the language holds at least $aabb$.

:::question Is this language empty? {#l16-q-empty}
Decide whether the grammar $S \to AB$, $A \to aA \mid a$, $B \to bB \mid BC$, $C \to c$ generates the empty language. Show every pass, and explain in words why the answer is right.
:::

:::solution
**Given.** $S \to AB$, $A \to aA \mid a$, $B \to bB \mid BC$, $C \to c$.

**Find.** Whether $L(G)$ is empty.

**Method.** Mark the terminals, then run passes, each using the marks from before it; $L(G)$ is empty exactly when $S$ stays unmarked.

Before pass 1, $a$, $b$ and $c$ are marked. In pass 1, $A \to a$ has its right side marked, so $A$ is marked, and $C \to c$ marks $C$. $A \to aA$ needs $A$, unmarked when the pass began.

| Pass | Rules whose right side is fully marked | New marks | Why |
| :-: | :- | :- | :- |
| start | none | $a$, $b$, $c$ | terminals are marked first |
| 1 | $A \to a$, $C \to c$ | $A$, $C$ | only terminals were marked |
| 2 | $A \to aA$, $A \to a$, $C \to c$ | none | $B \to bB$ and $B \to BC$ need $B$; $S \to AB$ needs $B$ |

Pass 2 marks nothing new, so the passes stop with $S$ unmarked.

**Check.** Both rules for $B$ keep a $B$ on their right side, so every derivation from $B$ still holds a $B$ and never finishes. $S \to AB$ is the only rule for $S$, so $S$ never finishes either.

**Answer.** $S$ is not generating, so $L(G)$ is **empty**.
:::

### Finiteness: Look for a Cycle {slides:L16-6} {#l16-finiteness}

A grammar with finitely many rules can still generate infinitely many strings, because a variable can reappear inside its own derivation. [Slide 6](#slide:L16-6) states the **finiteness problem**: check whether the language of a CFG is finite or infinite.

The idea: suppose a variable $A$ can derive a string that contains $A$ again. Then the derivation can loop as often as we like and make longer and longer strings. If no variable can ever come back, every derivation has a bounded depth, and there are only finitely many strings.

{slides:L16-7}

[Slide 7](#slide:L16-7) gives the algorithm.

:::steps The finiteness test {#l16-finiteness-steps}
1. **Reduce the grammar.** Remove the useless symbols, the $\varepsilon$ rules and the unit rules, as [part 11](#l15-removing-null-unit-useless) does. A grammar in Chomsky normal form (CNF), as defined in [part 11](#l15-cnf-definition), is already reduced in this sense.
2. **Draw the dependency graph.** One vertex per variable. For each rule $A \to \alpha$, draw an edge from $A$ to every variable that occurs in $\alpha$. (The slide calls it the transition graph, with variables as vertices and productions as edges.)
3. **Look for a cycle**, a path that returns to its start, a self loop included.
   - *There is a cycle:* the language is **infinite**.
   - *There is no cycle:* the language is **finite**.
:::

Step 1 matters, and the example of Slide 12 below shows what goes wrong without it.

### Ranks and the Longest String {slides:L16-8} {#l16-ranks}

When the language is finite, we can say how long its strings can get. [Slide 8](#slide:L16-8) asks whether the CFG generates a finite language. If it does, find the rank of each variable and the maximum length generated by the variables.

{slides:L16-9}

[Slide 9](#slide:L16-9) defines the **rank** of a variable, for a grammar whose language is finite. The slide's words: the rank of $B$ is **the length of the longest path starting from $B$**. The path runs in the dependency graph and is counted in edges. A variable with no outgoing edges has rank 0. Otherwise its rank is $1$ more than the largest rank among the variables its edges lead to. So the ranks are found from the bottom of the graph upwards.

The slide then says that a variable of rank $r$ generates strings of maximum length $2^r$. In CNF this is an **upper bound**, not the maximum itself, and these notes correct it. Reason: a variable of rank 0 has only rules $A \to a$, so its strings have length $1 = 2^0$. A variable of rank $r$ uses either $A \to a$ or $A \to BC$ with $B$ and $C$ of rank at most $r - 1$, so its strings have length at most $2^{r-1} + 2^{r-1} = 2^r$. The example below shows the bound need not be reached. (The slide also writes "generated by that string"; it means "by that variable".)

{slides:L16-10}

**Given.** The CNF grammar of Slide 8: $S \to AB$, $A \to BC \mid a$, $B \to CC \mid b$, $C \to a$. It has no useless symbols, so it is reduced.

**Find.** Whether $L(G)$ is finite; the rank of each variable; the longest string of each variable.

**Method.** Draw the dependency graph and look for a cycle; then compute ranks from the bottom up, and list the strings each variable generates.

[Slide 10](#slide:L16-10) draws the graph, and {{fig:l16-depgraph}} redraws it with the ranks of [Slide 11](#slide:L16-11).

:::diagram l16-depgraph
The dependency graph of $S \to AB$, $A \to BC \mid a$, $B \to CC \mid b$, $C \to a$ from Slides 10 and 11, with the rank of each variable beside it.
:::

:::explain
Each circle is a variable, and an arrow goes from a variable to each variable on the right side of one of its rules. $S$ is at the top with arrows to $A$ and $B$; $A$ points to $B$ and $C$; $B$ points to $C$; $C$, at the bottom, has no arrow out. The blue label beside each circle is its rank. Follow the longest path from $S$, and count its arrows: it should equal the rank of $S$.
:::

{slides:L16-11}

{pin:l16-depgraph}

Read the edges off {{fig:l16-depgraph}}. The rule $S \to AB$ gives the edges $S \to A$ and $S \to B$. The rule $A \to BC$ gives $A \to B$ and $A \to C$, and $B \to CC$ gives $B \to C$. The rule $C \to a$ gives no edge. No path returns to where it started, because every edge points down the list $S, A, B, C$. So **the language is finite**.

The ranks, from the bottom up:

1. **$C$**: no outgoing edge, so $R(C) = 0$.
2. **$B$**: one edge, to $C$: $R(B) = 1 + R(C) = 1 + 0 = 1$.
3. **$A$**: edges to $B$ and $C$; the larger rank is $R(B) = 1$: $R(A) = 1 + 1 = 2$.
4. **$S$**: edges to $A$ and $B$; the larger rank is $R(A) = 2$: $R(S) = 1 + 2 = 3$.

So the ranks are $R(S) = 3$, $R(A) = 2$, $R(B) = 1$, $R(C) = 0$, as Slide 11 shows.

The strings, from the bottom up:

1. **$C$**: $\{a\}$. Longest: 1; bound $2^0 = 1$.
2. **$B$**: $B \to b$ gives $b$; $B \to CC$ gives $a \cdot a = aa$. So $\{b, aa\}$. Longest: 2; bound $2^1 = 2$.
3. **$A$**: $A \to a$ gives $a$; $A \to BC$ gives $b \cdot a = ba$ and $aa \cdot a = aaa$. So $\{a, ba, aaa\}$. Longest: 3; bound $2^2 = 4$.
4. **$S$**: $S \to AB$ gives each string of $A$ followed by each string of $B$: $a \cdot b = ab$, $a \cdot aa = aaa$, $ba \cdot b = bab$, $ba \cdot aa = baaa$, $aaa \cdot b = aaab$, $aaa \cdot aa = aaaaa$. So $L(G) = \{ab, aaa, bab, aaab, baaa, aaaaa\}$, 6 strings. Longest: 5; bound $2^3 = 8$.

**Check.** The longest string of $S$ should be the longest of $A$ plus the longest of $B$, since $S \to AB$ is its only rule: $3 + 2 = 5$, and $aaaaa$ has length 5. Each longest length is at most its bound: $1 \le 1$, $2 \le 2$, $3 \le 4$, $5 \le 8$.

**Answer.** The language is **finite**, with ranks 3, 2, 1, 0 for $S$, $A$, $B$, $C$. The longest strings have lengths 5, 3, 2, 1: the bound $2^r$ is reached by $B$ and $C$ but not by $A$ and $S$.

### Reduce the Grammar First {slides:L16-12} {#l16-reduce-first}

The dependency graph counts every edge, even edges into variables that can never finish. Such edges can form a cycle that never produces a single string.

[Slide 12](#slide:L16-12) asks whether $S \to XY$, $X \to AA \mid YY \mid b$, $A \to BC$, $B \to AC$, $C \to BA$, $Y \to a$ generates a finite language. Look at $A$, $B$ and $C$: every rule for each of them has two of them on its right side, so none of them can ever reach terminals. They are non-generating, and step 1 removes them, together with the rule $X \to AA$ that uses $A$.

{slides:L16-13}

[Slide 13](#slide:L16-13) gives the **modified grammar**: $S \to XY$, $X \to YY \mid b$, $Y \to a$. {{fig:l16-depgraph-reduce}} shows the graph before and after.

:::diagram l16-depgraph-reduce
The dependency graph of the grammar of Slide 12 before reduction, with the cycle among the non-generating $A$, $B$, $C$ in red, and after reduction (Slide 13), with no cycle.
:::

:::explain
On the left is the original graph. The red part holds $A$, $B$ and $C$, whose arrows run round in a cycle, for example $A$ to $B$ and $B$ back to $A$; the arrow from $X$ into $A$ is dashed. On the right is the reduced graph of Slide 13: $S$ points to $X$ and $Y$, and $X$ points to $Y$. Find a cycle on the right: there is none.
:::

The reduced graph has edges $S \to X$, $S \to Y$, $X \to Y$ and no cycle, so **the language is finite**. Ranks: $R(Y) = 0$, $R(X) = 1 + 0 = 1$, $R(S) = 1 + \max(1, 0) = 2$. The strings: $Y$ gives $a$; $X$ gives $b$ or $aa$; $S \to XY$ gives $ba$ and $aaa$. So $L(G) = \{ba, aaa\}$, and the longest string has length $3 \le 2^2 = 4$.

Without step 1, the cycle $A \to B \to A$ in the original graph would have said "infinite". That answer is wrong, because the cycle sits among variables that produce nothing.

:::pitfall Two mistakes with the finiteness test
- **Testing the graph before removing non-generating variables.** On Slide 12 the cycle among $A$, $B$, $C$ would give "infinite" for a language with 2 strings.
- **Reading $2^r$ as the exact longest length, or using it outside CNF.** In Slide 8's grammar $S$ has rank 3 but its longest string has length 5, not 8. And with a rule such as $A \to aaaa$, which is not CNF, $A$ has rank 0 but a string of length 4.
:::

:::question Ranks and the longest string {#l16-q-finite-ranks}
For the CNF grammar $S \to AB$, $A \to CC \mid a$, $B \to AC \mid b$, $C \to a$: decide whether the language is finite, give the rank of every variable, and list the language with its longest string.
:::

:::solution
**Given.** $S \to AB$, $A \to CC \mid a$, $B \to AC \mid b$, $C \to a$; in CNF and with no useless symbols.

**Find.** Finite or not; the ranks; $L(G)$ and its longest string.

**Method.** Draw the dependency graph and look for a cycle; compute ranks from the bottom up; list each variable's strings from the bottom up.

1. **The edges.** $S \to AB$ gives $S \to A$ and $S \to B$. $A \to CC$ gives $A \to C$. $B \to AC$ gives $B \to A$ and $B \to C$. $C$ has no edge.
2. **Cycle?** Every edge points down the list $S, B, A, C$, so no path comes back: **finite**.
3. **Ranks**, from the bottom up:
   - $R(C) = 0$, since $C$ has no edge.
   - $R(A) = 1 + R(C) = 1 + 0 = 1$.
   - $R(B) = 1 + \max(R(A), R(C)) = 1 + 1 = 2$.
   - $R(S) = 1 + \max(R(A), R(B)) = 1 + 2 = 3$.
4. **Strings of $A$.** $A \to a$ gives $a$; $A \to CC$ gives $aa$. So $\{a, aa\}$.
5. **Strings of $B$.** $B \to b$ gives $b$; $B \to AC$ gives $a \cdot a = aa$ and $aa \cdot a = aaa$. So $\{b, aa, aaa\}$.
6. **Strings of $S$.** $S \to AB$: $a \cdot b = ab$, $a \cdot aa = aaa$, $a \cdot aaa = aaaa$, $aa \cdot b = aab$, $aa \cdot aa = aaaa$, $aa \cdot aaa = aaaaa$. The string $aaaa$ appears twice, so $L(G) = \{ab, aab, aaa, aaaa, aaaaa\}$, 5 strings.

**Check.** The longest string of $S$ is the longest of $A$ plus the longest of $B$: $2 + 3 = 5$, and $aaaaa$ has length 5. The bound for rank 3 is $2^3 = 8$, and $5 \le 8$.

**Answer.** The language is **finite**; $R(S) = 3$, $R(B) = 2$, $R(A) = 1$, $R(C) = 0$; $L(G) = \{ab, aab, aaa, aaaa, aaaaa\}$, with longest string $aaaaa$ of length 5.
:::

:::question A cycle in a reduced grammar {#l16-q-infinite}
Decide whether the CNF grammar $S \to AB$, $A \to BA \mid a$, $B \to b$ generates a finite language. If it is infinite, describe the language and show the derivations that the cycle makes possible.
:::

:::solution
**Given.** $S \to AB$, $A \to BA \mid a$, $B \to b$; in CNF and with no useless symbols.

**Find.** Finite or not, and the language.

**Method.** Draw the dependency graph and look for a cycle.

1. **The edges.** $S \to A$ and $S \to B$ from $S \to AB$; $A \to B$ and $A \to A$ from $A \to BA$; $B$ has no edge.
2. **Cycle.** The edge $A \to A$ is a self loop, which is a cycle. So the language is **infinite**.
3. **What the cycle does.** $A \Rightarrow BA \Rightarrow bA$: $A$ comes back with one more b in front. Using it $k$ times gives $A \Rightarrow^* b^kA \Rightarrow b^ka$.
4. **The language.** $S \Rightarrow AB \Rightarrow^* b^kaB \Rightarrow b^kab$, for every $k \ge 0$. So $L(G) = \{b^kab \mid k \ge 0\} = \{ab, bab, bbab, \dots\}$.

**Check.** Derive $bbab$, with $k = 2$: $S \Rightarrow AB \Rightarrow BAB \Rightarrow bAB \Rightarrow bBAB \Rightarrow bbAB \Rightarrow bbaB \Rightarrow bbab$. Its length 4 grows by 1 with each extra use of $A \to BA$, so no length bound exists.

**Answer.** The self loop on $A$ makes the language **infinite**: $L(G) = \{b^kab \mid k \ge 0\}$.
:::

:::question A cycle that does not make the language infinite {#l16-q-unit-cycle}
A classmate applies the finiteness test to $S \to A$, $A \to B \mid a$, $B \to A \mid b$ without reducing it first. The graph has the cycle $A \to B \to A$, so the classmate answers "infinite". Is that right? Explain what step 1 of the test changes here.
:::

:::solution
**Answer.** No. $L(G) = \{a, b\}$ is finite. The cycle is made of unit rules, which rename a variable without adding any symbol. Step 1 removes the unit rules, and the cycle disappears.

**Why.**

1. Follow the cycle: $A \Rightarrow B \Rightarrow A \Rightarrow B \Rightarrow \cdots$. Each step replaces one variable by one variable. The string stays one symbol long, so going round the cycle makes nothing longer.
2. The only ways to finish are $A \to a$ and $B \to b$. So from $S$ the only terminal strings are $a$ and $b$: 2 strings.
3. Removing the unit rules (as in part 11) gives $S \to a \mid b$, $A \to a \mid b$, $B \to a \mid b$. Then the dependency graph has no edges at all, hence no cycle, and the test answers finite.
4. In a reduced grammar every edge of a cycle comes from a rule that adds symbols. A rule $A \to BC$ puts the next variable of the cycle beside another variable, which generates at least one terminal. That is why a cycle there does make the strings grow.

**Common wrong answer.** "Any cycle in the graph means infinite." Only in a reduced grammar, without $\varepsilon$ rules, unit rules or useless symbols. Here, and on Slide 12, a cycle appears in a grammar with a finite language.
:::

## The Membership Problem and the CYK Algorithm {slides:L16-14} {#l16-cyk}

The third question asks about one string. It comes up every time a compiler reads a program: is this program a string of the grammar?

[Slide 14](#slide:L16-14) states the **membership problem**. We are given a CFG $G = (V, \Sigma, P, S)$ and a string $w$. Here $V$ is its finite set of variables, $\Sigma$ its alphabet of terminals, $P$ its finite set of rules and $S$ its start symbol. The question: **is $w$ in $L(G)$?** The slide reminds us that $G$ is used to generate the strings of a language.

### Why Not Try Every Parse Tree? {slides:L16-15} {#l16-membership-cost}

One idea is to try all the ways the grammar could build $w$. [Slide 15](#slide:L16-15) warns: **the number of parses for a string $w$ is exponential in the length of $w$**. So organising the search by considering all possible parse trees is really inefficient.

Here is a small case (an addition) that shows how fast the count grows. In the grammar $S \to SS \mid a$, a parse tree of $a^n$ is a way to split the string in two again and again. Let $T(n)$ be the number of trees for $a^n$. A tree for $a^n$ splits it into $a^k$ and $a^{n-k}$ at its root, for $k = 1$ to $n - 1$, so $T(n)$ is the sum of $T(k) \times T(n-k)$ over those $k$, starting from $T(1) = 1$.

1. $T(2) = T(1)T(1) = 1 \times 1 = 1$.
2. $T(3) = T(1)T(2) + T(2)T(1) = 1 + 1 = 2$.
3. $T(4) = T(1)T(3) + T(2)T(2) + T(3)T(1) = 2 + 1 + 2 = 5$.
4. $T(5) = T(1)T(4) + T(2)T(3) + T(3)T(2) + T(4)T(1) = 5 + 2 + 2 + 5 = 14$.

The counts keep growing faster and faster with $n$. The algorithm below avoids listing them.

### The Idea of CYK {slides:L16-16} {#l16-cyk-idea}

Many of those trees share pieces: the same substring is built the same way inside many larger trees. [Slide 16](#slide:L16-16) presents the **CYK algorithm**, named after Cocke, Younger and Kasami (CYK), who **independently developed** it.

- It **considers all substrings** of the input.
- It **computes a table summarising the possible parses for each substring**: for each substring, the set of variables that can derive it.
- **From the table we can quickly tell whether the input has a parse, and extract one representative parse tree.**
- It relies on **the structure of the rules of a CNF grammar**. Each rule $A \to BC$ splits a string into exactly two parts, and each rule $A \to a$ makes one terminal ([part 11](#l15-cnf-definition)). So the grammar must first be converted to CNF.
- It **uses dynamic programming**, a **table-filling algorithm**. Solve the small subproblems first and store their answers. Build each larger answer from stored ones, and never solve a subproblem twice.

Think of it like this. CYK does not ask "can $S$ make the whole string?" straight away. It first answers "which variables can make each single letter?", then "each pair of letters?", and so on up to the whole string.

### The Triangular Table {slides:L16-17} {#l16-cyk-table}

The table needs one cell for each substring, arranged so that shorter substrings are filled first. [Slide 17](#slide:L16-17) describes it for an input $w = w_1w_2 \dots w_n$.

- **Each row corresponds to one length of substring.** The bottom row holds the substrings of length 1, the row above the substrings of length 2, and the top row the whole string $w$.
- **The $i$th column corresponds to the $i$th symbol** of $w$ (the slide says the $i$th "word").
- The cell $X_{i,j}$ is the set of variables that derive the substring $w_i \dots w_j$, which starts at symbol $i$ and ends at symbol $j$. It sits in column $i$ and in row $j - i + 1$ from the bottom, the row of its length. The slide's sentence puts the cell in "the $j$th row", while saying the substring goes up to the $j$th character. Read the row as the row of length $j - i + 1$.
- **$X_{i,i}$ is the set of variables $A$ such that $A \to w_i$ is a rule of $G$.**

{slides:L16-19}

{{fig:l16-cyk-layout}} shows the layout for a string of length 5, as [Slide 19](#slide:L16-19) draws it.

:::diagram l16-cyk-layout
The CYK table for a string of length 5 (Slides 17 and 19): row $\ell$ from the bottom holds the cells $X_{i,j}$ of substrings of length $\ell = j - i + 1$, and $X_{1,5}$ at the top covers the whole string.
:::

:::explain
The input symbols $w_1$ to $w_5$ run along the bottom. Above $w_i$, column $i$ holds the cells that start at symbol $i$. The bottom row holds $X_{1,1}$ to $X_{5,5}$, the row above $X_{1,2}$ to $X_{4,5}$, and so on; the top cell $X_{1,5}$ is shaded blue. In the cell $X_{2,4}$ the bracket shows its substring $w_2w_3w_4$. Count the cells: 5, 4, 3, 2 and 1 per row.
:::

{slides:L16-18}

How is a cell above the bottom row filled? A CNF rule $A \to BC$ makes the substring $w_i \dots w_j$ by letting $B$ make a first part $w_i \dots w_k$ and $C$ make the rest $w_{k+1} \dots w_j$, for some split point $k$ with $i \le k < j$. Both parts are shorter, so their cells are already filled. [Slide 18](#slide:L16-18) lists the pairs of cells to compare:

$$
(X_{i,i}, X_{i+1,j}),\ (X_{i,i+1}, X_{i+2,j}),\ \dots,\ (X_{i,j-1}, X_{j,j})
$$

One pair per split point gives $j - i$ pairs. The slide says "compare at most $n$ pairs"; the exact number is $j - i$, at most $n - 1$.

:::steps Filling one cell $X_{i,j}$ above the bottom row {#l16-cyk-cell-steps}
1. **For each split point $k = i, i + 1, \dots, j - 1$:** take the pair $(X_{i,k}, X_{k+1,j})$ and write every two-variable string $BC$ with $B \in X_{i,k}$ and $C \in X_{k+1,j}$.
   - *One of the two cells is empty:* the pair gives no string, because an empty set joined with any set is empty.
2. **Collect the candidates.** The union of the strings of all pairs is the candidate set $Y$.
3. **Look up the rules.** $X_{i,j}$ is the set of variables $A$ with a rule $A \to BC$ whose right side $BC$ is in $Y$.
   - *No rule matches:* $X_{i,j} = \emptyset$.
:::

{{fig:l16-cyk-pairs}} shows step 1 for one cell of the example below.

:::diagram l16-cyk-pairs
How the cell $X_{2,5}$ of the baaba table is filled: its three pairs of shorter cells, one per split point, each joined to give candidate strings.
:::

:::explain
The cell being filled, $X_{2,5}$, is shaded blue. Three coloured pairs feed it, one per split point: amber joins $X_{2,2}$ with $X_{3,5}$, green joins $X_{2,3}$ with $X_{4,5}$, and violet joins $X_{2,4}$ with $X_{5,5}$. Beside each pair is the set of two-variable strings it gives. Find the strings that match a rule: $AB$, $BA$ and $BC$, the right sides of $C \to AB$, $S \to AB$, $A \to BA$ and $S \to BC$.
:::

When the top cell is filled, the slide gives the test: **if the top cell $X_{1,n}$ contains the start symbol, the string is in $L(G)$**. (The slide writes the string as "X"; it means $w$.)

### Running CYK on baaba {slides:L16-20} {#l16-cyk-baaba}

[Slide 20](#slide:L16-20) runs the algorithm on one example, and Slides 21 to 32 fill the table one cell per slide.

**Given.** The CNF grammar $G$: $S \to AB \mid BC$, $A \to BA \mid a$, $B \to CC \mid b$, $C \to AB \mid a$; the string $w = baaba$, so $n = 5$ and $w_1 = b$, $w_2 = a$, $w_3 = a$, $w_4 = b$, $w_5 = a$.

**Find.** Every cell $X_{i,j}$, and whether $baaba \in L(G)$.

**Method.** Fill the bottom row from the rules $A \to a$ and $B \to b$; fill each higher cell from its $j - i$ pairs by the steps card above; answer yes exactly when $S \in X_{1,5}$.

The right sides of two variables in $G$, with their left sides, are: $AB$ from $S$ and $C$; $BC$ from $S$; $BA$ from $A$; $CC$ from $B$. Every candidate below is looked up in this list.

{slides:L16-21..32}

{pin:l16-cyk-layout}

Keep {{fig:l16-cyk-layout}} in view while you read the steps. Each step names a cell $X_{i,j}$, and the figure shows where it sits and which shorter cells lie below it.

:::steps Filling the baaba table, one slide per step {#l16-cyk-baaba-steps}
1. **Row 1, length 1** ([Slide 22](#slide:L16-22)). $b$ comes only from $B \to b$, and $a$ from $A \to a$ and $C \to a$. So $X_{1,1} = \{B\}$, $X_{2,2} = \{A, C\}$, $X_{3,3} = \{A, C\}$, $X_{4,4} = \{B\}$, $X_{5,5} = \{A, C\}$. ([Slide 21](#slide:L16-21) shows the empty table.)
2. **$X_{1,2}$, substring $ba$** ([Slide 23](#slide:L16-23)). One pair, $(X_{1,1}, X_{2,2}) = \{B\}\{A, C\}$, gives $\{BA, BC\}$. $BA$ is the right side of $A$, $BC$ of $S$. So $X_{1,2} = \{S, A\}$.
3. **$X_{2,3}$, substring $aa$** ([Slide 24](#slide:L16-24)). $(X_{2,2}, X_{3,3}) = \{A, C\}\{A, C\}$ gives $\{AA, AC, CA, CC\}$. Only $CC$ matches, from $B$. So $X_{2,3} = \{B\}$.
4. **$X_{3,4}$, substring $ab$** ([Slide 25](#slide:L16-25)). $(X_{3,3}, X_{4,4}) = \{A, C\}\{B\}$ gives $\{AB, CB\}$. $AB$ matches, from $S$ and $C$. So $X_{3,4} = \{S, C\}$.
5. **$X_{4,5}$, substring $ba$** ([Slide 26](#slide:L16-26)). $(X_{4,4}, X_{5,5}) = \{B\}\{A, C\}$ gives $\{BA, BC\}$. So $X_{4,5} = \{S, A\}$, as for $X_{1,2}$.
6. **$X_{1,3}$, substring $baa$** ([Slide 27](#slide:L16-27)). Pair $(X_{1,1}, X_{2,3}) = \{B\}\{B\}$ gives $\{BB\}$. Pair $(X_{1,2}, X_{3,3}) = \{S, A\}\{A, C\}$ gives $\{SA, SC, AA, AC\}$. None of the five is a right side. So $X_{1,3} = \emptyset$.
7. **$X_{2,4}$, substring $aab$** ([Slide 28](#slide:L16-28)). $(X_{2,2}, X_{3,4}) = \{A, C\}\{S, C\}$ gives $\{AS, AC, CS, CC\}$; $(X_{2,3}, X_{4,4}) = \{B\}\{B\}$ gives $\{BB\}$. Only $CC$ matches, from $B$. So $X_{2,4} = \{B\}$.
8. **$X_{3,5}$, substring $aba$** ([Slide 29](#slide:L16-29)). $(X_{3,3}, X_{4,5}) = \{A, C\}\{S, A\}$ gives $\{AS, AA, CS, CA\}$; $(X_{3,4}, X_{5,5}) = \{S, C\}\{A, C\}$ gives $\{SA, SC, CA, CC\}$. Only $CC$ matches. So $X_{3,5} = \{B\}$.
9. **$X_{1,4}$, substring $baab$** ([Slide 30](#slide:L16-30)). $(X_{1,1}, X_{2,4}) = \{B\}\{B\}$ gives $\{BB\}$; $(X_{1,2}, X_{3,4}) = \{S, A\}\{S, C\}$ gives $\{SS, SC, AS, AC\}$; $(X_{1,3}, X_{4,4}) = \emptyset\{B\}$ gives nothing. None matches. So $X_{1,4} = \emptyset$.
10. **$X_{2,5}$, substring $aaba$** ([Slide 31](#slide:L16-31)). $(X_{2,2}, X_{3,5}) = \{A, C\}\{B\}$ gives $\{AB, CB\}$; $(X_{2,3}, X_{4,5}) = \{B\}\{S, A\}$ gives $\{BS, BA\}$; $(X_{2,4}, X_{5,5}) = \{B\}\{A, C\}$ gives $\{BA, BC\}$. $AB$ matches $S$ and $C$; $BA$ matches $A$; $BC$ matches $S$. So $X_{2,5} = \{S, A, C\}$.
11. **$X_{1,5}$, the whole string** ([Slide 32](#slide:L16-32)). $(X_{1,1}, X_{2,5}) = \{B\}\{S, A, C\}$ gives $\{BS, BA, BC\}$; $(X_{1,2}, X_{3,5}) = \{S, A\}\{B\}$ gives $\{SB, AB\}$; $(X_{1,3}, X_{4,5})$ and $(X_{1,4}, X_{5,5})$ give nothing, since $X_{1,3}$ and $X_{1,4}$ are empty. $BA$ matches $A$, $BC$ matches $S$, $AB$ matches $S$ and $C$. So $X_{1,5} = \{S, A, C\}$.
:::

{pin:none}

Two slides of the working write candidates that should not be there. On Slide 30 the pair $(X_{1,3}, X_{4,4})$ is $\emptyset \cdot \{B\}$, which gives no string, but the slide adds "B" to the candidate set. On Slide 32 the pairs $(X_{1,3}, X_{4,5})$ and $(X_{1,4}, X_{5,5})$ are written "$\{\emptyset, S, A\}$" and "$\{\emptyset, A, C\}$" and add $SA$ and $AC$. An empty cell joined with any cell gives nothing. The cells on the slides still come out right, because no rule has right side $B$, $SA$ or $AC$.

{{fig:l16-cyk-baaba}} shows the finished table of Slide 32.

:::diagram l16-cyk-baaba
The finished CYK table for baaba (Slide 32): the bottom row from the terminal rules, the empty cells $X_{1,3}$ and $X_{1,4}$, and $\{S, A, C\}$ at the top.
:::

:::explain
The string $b\,a\,a\,b\,a$ runs along the bottom, and each cell holds its set of variables, row 1 at the bottom and row 5 at the top. The empty cells $X_{1,3}$ and $X_{1,4}$ are grey and marked $\emptyset$. The top cell is green, because it holds $S$. Find the cell for the substring $aab$, the third row from the bottom in column 2, and read its set.
:::

Collected by rows, from the bottom:

| Row (length) | Cells from left to right |
| :- | :- |
| 1 | $\{B\}$, $\{A, C\}$, $\{A, C\}$, $\{B\}$, $\{A, C\}$ |
| 2 | $\{S, A\}$, $\{B\}$, $\{S, C\}$, $\{S, A\}$ |
| 3 | $\emptyset$, $\{B\}$, $\{B\}$ |
| 4 | $\emptyset$, $\{S, A, C\}$ |
| 5 | $\{S,A,C\}$ |

**Check.** Find a derivation of $baaba$ directly, which the table promises exists: $S \Rightarrow BC \Rightarrow bC \Rightarrow bAB \Rightarrow baB \Rightarrow baCC \Rightarrow baABC \Rightarrow baaBC \Rightarrow baabC \Rightarrow baaba$. It has $9 = 2 \times 5 - 1$ steps, as a CNF derivation of a 5-symbol string must ([part 11](#l15-cnf-definition)).

:::widget cyk-table preset=l16-baaba step=0
Fill the cells one by one. Before each cell, list its pairs yourself and predict its set; watch the widget's candidates for the two empty cells, which the slides get wrong.
:::

### The Answer and a Parse Tree from the Table {slides:L16-33} {#l16-cyk-result}

[Slide 33](#slide:L16-33) answers: **is $baaba$ in $L(G)$? Yes**, because $S$ is in the top cell $X_{1,5}$, where $n = 5$.

Slide 16 also promised that one parse tree can be read from the table. Work top down. For a variable in a cell, find a pair and a rule $A \to BC$ that put it there. Then do the same for $B$ in the left cell and $C$ in the right cell, down to the bottom row.

1. **$S$ in $X_{1,5}$.** The pair $(X_{1,1}, X_{2,5})$ gives $BC$, and $S \to BC$. So the root $S$ has children $B$ for $b$ and $C$ for $aaba$.
2. **$C$ in $X_{2,5}$.** The pair $(X_{2,2}, X_{3,5})$ gives $AB$, and $C \to AB$. So $C$ has children $A$ for $a$ and $B$ for $aba$.
3. **$B$ in $X_{3,5}$.** Of its two pairs, $(X_{3,4}, X_{5,5})$ gives $CC$, and $B \to CC$. So $B$ has children $C$ for $ab$ and $C$ for $a$.
4. **$C$ in $X_{3,4}$.** The pair $(X_{3,3}, X_{4,4})$ gives $AB$, and $C \to AB$. So $C$ has children $A$ for $a$ and $B$ for $b$.
5. **The bottom row.** Each remaining variable makes its one letter: $B \to b$, $A \to a$, $A \to a$, $B \to b$, $C \to a$.

{{fig:l16-cyk-tree}} draws the tree.

:::diagram l16-cyk-tree
A parse tree of baaba read from the CYK table, each node labelled with the cell it comes from.
:::

:::explain
The root $S$ comes from the top cell $X_{1,5}$. Each node is a variable with its cell written beside it in grey. Blue nodes split in two with a rule $A \to BC$, and green nodes make one letter. The leaves read $b\,a\,a\,b\,a$ from left to right. Find the node that comes from $X_{3,5}$ and the rule it uses.
:::

The tree has 4 blue nodes, $n - 1 = 4$ splits, and 5 green nodes, one per letter: $4 + 5 = 9$ steps, the derivation of the Check above.

Cost (an addition): the table has $5 + 4 + 3 + 2 + 1 = 15$ cells for $n = 5$, in general $n(n+1)/2$, and each cell compares at most $n - 1$ pairs. So the work grows like $n^3$, a polynomial, against the fast-growing count of parse trees.

:::question CYK on a string that is rejected {#l16-q-cyk-reject}
Run the CYK algorithm on $w = abab$ with the grammar $S \to AB \mid BC$, $A \to BA \mid a$, $B \to CC \mid b$, $C \to AB \mid a$ of Slide 20. Fill every cell, showing its pairs and candidates, and decide whether $abab \in L(G)$.
:::

:::solution
**Given.** $S \to AB \mid BC$, $A \to BA \mid a$, $B \to CC \mid b$, $C \to AB \mid a$. Their two-variable right sides: $AB$ for $S$ and $C$, $BC$ for $S$, $BA$ for $A$, $CC$ for $B$. The string $w = abab$, $n = 4$: $w_1 = a$, $w_2 = b$, $w_3 = a$, $w_4 = b$.

**Find.** Every cell $X_{i,j}$, and whether $S \in X_{1,4}$.

**Method.** Bottom row from the terminal rules; every higher cell from its $j - i$ pairs; $abab \in L(G)$ exactly when $S \in X_{1,4}$.

1. **Row 1.** $a$ comes from $A$ and $C$, $b$ from $B$: $X_{1,1} = \{A, C\}$, $X_{2,2} = \{B\}$, $X_{3,3} = \{A, C\}$, $X_{4,4} = \{B\}$.
2. **$X_{1,2}$, $ab$.** $\{A, C\}\{B\}$ gives $\{AB, CB\}$; $AB$ matches $S$ and $C$. $X_{1,2} = \{S, C\}$.
3. **$X_{2,3}$, $ba$.** $\{B\}\{A, C\}$ gives $\{BA, BC\}$; $BA$ matches $A$, $BC$ matches $S$. $X_{2,3} = \{S, A\}$.
4. **$X_{3,4}$, $ab$.** As $X_{1,2}$: $X_{3,4} = \{S, C\}$.
5. **$X_{1,3}$, $aba$.** $(X_{1,1}, X_{2,3}) = \{A, C\}\{S, A\}$ gives $\{AS, AA, CS, CA\}$; $(X_{1,2}, X_{3,3}) = \{S, C\}\{A, C\}$ gives $\{SA, SC, CA, CC\}$. Only $CC$ matches, from $B$. $X_{1,3} = \{B\}$.
6. **$X_{2,4}$, $bab$.** $(X_{2,2}, X_{3,4}) = \{B\}\{S, C\}$ gives $\{BS, BC\}$; $(X_{2,3}, X_{4,4}) = \{S, A\}\{B\}$ gives $\{SB, AB\}$. $BC$ matches $S$; $AB$ matches $S$ and $C$. $X_{2,4} = \{S, C\}$.
7. **$X_{1,4}$, $abab$.** $(X_{1,1}, X_{2,4}) = \{A, C\}\{S, C\}$ gives $\{AS, AC, CS, CC\}$; $(X_{1,2}, X_{3,4}) = \{S, C\}\{S, C\}$ gives $\{SS, SC, CS, CC\}$; $(X_{1,3}, X_{4,4}) = \{B\}\{B\}$ gives $\{BB\}$. Only $CC$ matches, from $B$. $X_{1,4} = \{B\}$.

Collected by rows from the bottom: row 1 $\{A,C\}, \{B\}, \{A,C\}, \{B\}$; row 2 $\{S,C\}, \{S,A\}, \{S,C\}$; row 3 $\{B\}, \{S,C\}$; row 4 $\{B\}$.

**Check.** Count the pairs two ways. Steps 2 to 7 used $1 + 1 + 1 + 2 + 2 + 3 = 10$ pairs. By rows: length 2 gives $3 \times 1 = 3$, length 3 gives $2 \times 2 = 4$, length 4 gives $1 \times 3 = 3$, and $3 + 4 + 3 = 10$. And the top cell $\{B\}$ fits a direct count: $B$ makes $abab$ as $CC$ with $C \Rightarrow AB \Rightarrow ab$ twice.

**Answer.** $X_{1,4} = \{B\}$ does not contain $S$, so **$abab \notin L(G)$**.
:::

:::question A parse tree from a CYK table {#l16-q-parse-tree}
For the same grammar, run CYK on $w = bab$, then read one parse tree of $bab$ from the table and write its leftmost derivation. Is the tree you found the only one?
:::

:::solution
**Given.** $S \to AB \mid BC$, $A \to BA \mid a$, $B \to CC \mid b$, $C \to AB \mid a$; $w = bab$, $n = 3$.

**Find.** The table, one parse tree with its leftmost derivation, and whether it is the only tree.

**Method.** Fill the table; then, top down, pick for $S$ in $X_{1,3}$ a pair and a rule that put it there, and repeat for each child.

1. **Row 1.** $X_{1,1} = \{B\}$, $X_{2,2} = \{A, C\}$, $X_{3,3} = \{B\}$.
2. **Row 2.** $X_{1,2}$: $\{B\}\{A, C\}$ gives $\{BA, BC\}$, so $\{S, A\}$. $X_{2,3}$: $\{A, C\}\{B\}$ gives $\{AB, CB\}$, so $\{S, C\}$.
3. **Row 3.** $(X_{1,1}, X_{2,3}) = \{B\}\{S, C\}$ gives $\{BS, BC\}$; $(X_{1,2}, X_{3,3}) = \{S, A\}\{B\}$ gives $\{SB, AB\}$. $BC$ matches $S$; $AB$ matches $S$ and $C$. $X_{1,3} = \{S, C\}$, so $bab \in L(G)$.
4. **Tree, root.** Take the pair $(X_{1,1}, X_{2,3})$ and $S \to BC$: $B$ makes $b$, $C$ makes $ab$.
5. **Tree, $C$ in $X_{2,3}$.** The pair $(X_{2,2}, X_{3,3})$ gives $AB$ and $C \to AB$: $A$ makes $a$, $B$ makes $b$.
6. **Leftmost derivation.** $S \Rightarrow BC \Rightarrow bC \Rightarrow bAB \Rightarrow baB \Rightarrow bab$: 5 steps.
7. **Another tree.** $S$ is also put in $X_{1,3}$ by the second pair, $(X_{1,2}, X_{3,3})$, with $S \to AB$: $A$ makes $ba$ by $A \to BA$, and $B$ makes $b$. Its leftmost derivation is $S \Rightarrow AB \Rightarrow BAB \Rightarrow bAB \Rightarrow baB \Rightarrow bab$.

**Check.** Both derivations have $5 = 2 \times 3 - 1$ steps, as CNF requires for a string of length 3, and both end in $bab$.

**Answer.** $X_{1,3} = \{S, C\}$, so $bab \in L(G)$. One tree is $S \to BC$, $B \to b$, $C \to AB$, $A \to a$, $B \to b$, with leftmost derivation $S \Rightarrow BC \Rightarrow bC \Rightarrow bAB \Rightarrow baB \Rightarrow bab$. It is **not the only one**: the pair $(X_{1,2}, X_{3,3})$ gives a second tree through $S \to AB$ and $A \to BA$, so $bab$ has two parse trees in this grammar.
:::

:::question How fast the work grows {#l16-q-growth}
In the grammar $S \to SS \mid a$, which is in CNF, compare two ways of deciding whether $a^6 \in L(G)$: listing all parse trees, and filling the CYK table. Use the tree counts $T(1) = 1$, $T(2) = 1$, $T(3) = 2$, $T(4) = 5$, $T(5) = 14$ found for $a^1$ to $a^5$ in the notes. Count the parse trees of $a^6$, the cells of the table and the pairs CYK compares.
:::

:::solution
**Given.** $S \to SS \mid a$; $w = a^6$, $n = 6$; $T(1) = 1$, $T(2) = 1$, $T(3) = 2$, $T(4) = 5$, $T(5) = 14$.

**Find.** $T(6)$, the number of cells, and the number of pairs compared.

**Method.** A tree of $a^6$ splits it at the root into $a^k$ and $a^{6-k}$, so $T(6)$ is the sum of $T(k)T(6-k)$ for $k = 1$ to $5$. A row of length $\ell$ has $6 - \ell + 1$ cells, and each compares $\ell - 1$ pairs.

1. **Trees.** $T(6) = T(1)T(5) + T(2)T(4) + T(3)T(3) + T(4)T(2) + T(5)T(1) = 14 + 5 + 4 + 5 + 14 = 42$.
2. **Cells.** Rows of lengths 1 to 6 hold $6, 5, 4, 3, 2, 1$ cells: $6 + 5 + 4 + 3 + 2 + 1 = 21$.
3. **Pairs.** A cell of length $\ell$ compares $\ell - 1$ pairs.
   - Length 2: 5 cells, $5 \times 1 = 5$.
   - Length 3: 4 cells, $4 \times 2 = 8$.
   - Length 4: 3 cells, $3 \times 3 = 9$.
   - Length 5: 2 cells, $2 \times 4 = 8$.
   - Length 6: 1 cell, $1 \times 5 = 5$.
   - Total: $5 + 8 + 9 + 8 + 5 = 35$.

**Check.** The cell count also follows from $n(n+1)/2$: $6 \times 7 = 42$, and $42 / 2 = 21$. The pair count is symmetric, as the five lengths pair up ($5$ with $5$, $8$ with $8$), which a slip in one row would break.

**Answer.** $a^6$ has **42** parse trees, three times the 14 of $a^5$, while CYK fills **21** cells with **35** pair comparisons. Every cell holds $\{S\}$, so $a^6 \in L(G)$.
:::

## Problems No Algorithm Solves {slides:L16-34} {#l16-undecidable}

Emptiness, finiteness and membership each have an algorithm. Some equally natural questions do not. [Slide 34](#slide:L16-34) lists **algorithmically unsolvable problems**: no algorithm answers them correctly for every input.

- **Given a CFG $G$, is $G$ ambiguous?** That is, does some string have two parse trees ([part 10](#l14-ambiguity))?
- **Given two CFGs $G_1$ and $G_2$, is $L(G_1) = L(G_2)$?**
- **Given two CFGs $G_1$ and $G_2$, is $L(G_1) \subseteq L(G_2)$?**
- **Given two CFGs $G_1$ and $G_2$, is $L(G_1) \cap L(G_2)$ non-empty?**

The slides give no proofs. The usual proofs (an addition) reduce an unsolvable problem about Turing machines to each question, with the reductions of page C. What the four share is that each speaks about infinitely many strings at once. Unlike emptiness, none has a finite object, such as a marking or a graph, that settles it. For example, the intersection of two context-free languages need not be context free ([part 16](#l20-non-closure)), so the emptiness test cannot simply be applied to it.

:::question Why testing strings cannot decide equality {#l16-q-equality}
A classmate proposes an algorithm for "$L(G_1) = L(G_2)$?". Test every string of length at most 10 for membership in both grammars, and answer "equal" if they agree on all of them. Take $G_1$: $S \to aS \mid a$, and $G_2$: $S \to aS \mid a \mid U$, $U \to aaaaaaaaaaab$ (eleven a's, then b). Show that the classmate's algorithm gives the wrong answer, and say why no length limit fixes it.
:::

:::solution
**Answer.** The algorithm answers "equal", but $a^{11}b$ is in $L(G_2)$ and not in $L(G_1)$. Whatever limit $m$ is chosen, a grammar can hide its first difference at a length above $m$. So checking finitely many strings never settles equality for all grammars.

**Why.**

1. $L(G_1) = \{a^k \mid k \ge 1\}$: each use of $S \to aS$ adds an a, and $S \to a$ ends.
2. $G_2$ generates the same strings $a^k$, and through $U$ exactly one more string, $a^{11}b$, of length $11 + 1 = 12$.
3. On every string of length at most 10 the grammars agree. Both generate the strings of a's, and neither generates a string with a b that short. So the algorithm answers "equal".
4. But $a^{11}b \in L(G_2)$ and $a^{11}b \notin L(G_1)$, because every string of $G_1$ is a's only. So $L(G_1) \ne L(G_2)$.
5. For any limit $m$, the rule $U \to a^{m+1}b$ puts the only difference at length $m + 2$, beyond the limit. No fixed limit works for every pair of grammars.

**Common wrong answer.** "Equality is decidable because membership is decidable: just compare memberships." Membership answers one string at a time, and there are infinitely many strings. Slide 34 lists equality as unsolvable.
:::

## Practice sheet problems {slides:none} {#l16-practice-sheets}

These problems apply the chapter’s methods to the tutorial sheets and practice banks.

:::question Deciding whether a CFG generates finitely many words {#l16-q-t6-3a}
From Tutorial 6, Question 3a. A context-free grammar $G$. The sheet suggests the pumping lemma. Give an algorithm that decides whether $L(G)$ is finite.
:::

:::solution
**Given.** A context-free grammar $G$. The sheet suggests the pumping lemma.

**Find.** Give an algorithm that decides whether $L(G)$ is finite.

**Method.** Look for a reachable cycle that can repeat while adding terminals.

1. Convert to CNF and discard nongenerating and unreachable variables. Set aside the optional start rule for $\varepsilon$. A grammar with no nonempty output passes the finiteness test immediately.
2. Draw an edge $A\to B$ when a binary rule for $A$ mentions $B$. A cycle reachable from the start gives a path from a variable back to itself. Every edge on it comes from a binary rule, so the other child can be finished to a nonempty terminal word. The cycle can be repeated, and then the repeated variable can be finished. This gives words of unbounded length.
3. If there is no cycle, along any path through a parse tree no variable repeats. There are at most $r$ variable nodes along a path, where $r$ is the number of remaining variables. A binary tree of that depth gives at most $2^r$ terminal leaves. There are finitely many words of bounded length over the finite terminal alphabet.
4. Return infinite on a cycle, finite otherwise. For $S\to SA\mid a$, $A\to a$, the loop yields $S\Rightarrow SA\Rightarrow SAA\Rightarrow aAA\Rightarrow aaA\Rightarrow aaa$, with lengths growing on further repetitions. In $S\to AA$, $A\to a$, only $aa$ is possible.

**Check.** For the pumping route, set $P=2^{r+1}$. Compute possible yield lengths from each variable with lengths capped at $P$. Seed lengths 0 and 1 from empty and terminal rules, and for a binary rule add each sum of child lengths capped at $P$. Iterate until no set grows. Induction on parse trees shows the start reaches the cap precisely when a word has length at least $P$. Such a tree has too many leaves to avoid a repeated variable on a path. Repeat the path segment between the two copies. Its sibling subtrees yield nonempty words, so repeating it grows the length without bound. If the cap is absent, length is bounded.

**Answer.** After CNF conversion and removal of useless variables, detect cycles in the dependency graph for nonempty derivations.
:::

:::question Deciding whether a CFG generates at least 100 words {#l16-q-t6-3b}
From Tutorial 6, Question 3b. A CFG $G$ and the threshold 100 distinct terminal words. Give an algorithm deciding whether $L(G)$ contains at least 100 strings.
:::

:::solution
**Given.** A CFG $G$ and the threshold 100 distinct terminal words.

**Find.** Give an algorithm deciding whether $L(G)$ contains at least 100 strings.

**Method.** Use the finiteness test. If needed, compute a length limit and enumerate distinct words.

1. Convert to CNF, remove useless variables, and set aside the optional empty word. If there is no nonempty yield, the language has zero or one word. Return no.
2. Test the reduced dependency graph for cycles. If there is a cycle, the language is infinite and has at least 100 words. Return yes.
3. In the acyclic case compute $M(A)$, the maximum nonempty yield length of $A$, starting at variables that have no variable children. For $A\to a$ the candidate length is 1. For $A\to BC$ it is $M(B)+M(C)$. Take the maximum candidate for each left side. Every candidate can be obtained using actual child derivations, so the maximum at the start is attained.
4. Enumerate terminal words through this maximum length, using each distinct word once. Test the empty word by the preserved start rule and nonempty words by CYK. Stop at the hundredth match and return yes. If the enumeration ends earlier, return no.

For $S\to 0\mid1$, the maximum is 1. The words $0$ and $1$ are the two matches, below 100. For $S\to SA\mid0$ and $A\to0$, the dependency cycle adds one 0 per iteration. The positive lengths from 1 through 100 already give 100 distinct words.

**Check.** As an independent check, each variable in a reduced acyclic grammar can store its distinct yields bottom-up. At a binary rule concatenate the two child sets, and union all outputs for that left side. You may stop storing at 100 distinct results. If a child reaches 100 in a usable rule, concatenation with any fixed yield from its sibling already gives 100 distinct parent yields. This detects the threshold without counting derivations that have the same terminal yield.

**Answer.** **Decidable.** The graph detects the infinite case and the bounded enumeration decides the finite case.
:::

:::question Linear-time reachability of grammar symbols {#l16-q-t6-4a}
From Tutorial 6, Question 4a. A CFG with a distinguished start variable and explicit right sides. Develop a linear-time algorithm to find which symbols appear in some sentential form.
:::

:::solution
**Given.** A CFG with a distinguished start variable and explicit right sides.

**Find.** Develop a linear-time algorithm to find which symbols appear in some sentential form.

**Method.** Scan rules reachable from the start, even when the resulting forms cannot finish.

1. Store the rules grouped by left-hand side. Mark the start $S$ and put it in a queue.
2. Remove a queued variable $A$. Scan every right side of $A$. Mark each symbol you see. Queue any variable that is being marked for the first time. Terminals are marked without being queued.
3. Stop when the queue is empty. Every newly marked symbol can be introduced by rewriting a reachable occurrence of the processed variable. Conversely, induction on the number of derivation steps shows that every introduced symbol is eventually scanned and marked.
4. Each variable is queued once, and its right sides are scanned once. With symbols indexed by integers, this takes time proportional to the grammar's explicit size.

With $S\to Ab$, $A\to A$, $B\to c$, process $S$ to mark $A,b$, then process $A$ without finding anything new. $B,c$ remain unmarked.

**Check.** The concrete sentential forms $S$ and $Ab$ already exhibit all marks in the example. Further rewrites can only apply $A\to A$. So no terminal derivation exists, yet both marked symbols genuinely occur.

**Answer.** Return the marked variables and terminals after the queue empties.
:::

:::question Linear-time nullability {#l16-q-t6-4b}
From Tutorial 6, Question 4b. A CFG with a distinguished start variable and explicit right sides. Develop a linear-time algorithm to find all nullable symbols.
:::

:::solution
**Given.** A CFG with a distinguished start variable and explicit right sides.

**Find.** Develop a linear-time algorithm to find all nullable symbols.

**Method.** Count the remaining obligations of each terminal-free rule and discharge them when a variable is proved nullable.

1. Ignore rules containing terminals. For each other rule, store its right-side length as a counter and register the rule once per right-side variable occurrence on that variable's list. A counter at zero marks its left variable nullable. Queue each such mark once.
2. Take a marked variable from the queue. For each registered occurrence of it, decrement that rule's counter. When a counter first reaches zero, mark and enqueue its left variable if new.
3. Each mark comes from a rule whose children already have empty derivations. Conversely, a derivation of the empty word has no terminal leaves other than empty-rule yields. Induction from those leaves marks every variable in that tree.
4. The initial scan and later updates together process each symbol occurrence at most twice. Queue operations are proportional to the number of variables.

With $S\to AA$, $A\to\varepsilon$, $B\to Sb$, $C\to C$, queue $A$. Its two occurrences in the start rule reduce that counter from 2 to 1 to 0. Queue $S$. The rule for $B$ contains a terminal, and $C$ never receives a mark.

**Check.** Expand $S\Rightarrow AA\Rightarrow A\Rightarrow\varepsilon$ to check the two decrements. The $b$ persists in a derivation from $B$, and a $C$ persists in a derivation from $C$.

**Answer.** **Linear time.** The final marks give the nullable variables. No terminal is nullable.
:::

:::question CYK on 011000 {#l16-q-t7-1a}
From Tutorial 7, Question 1a. $S \to AS \mid SB \mid 0 \mid 1$, $A \to AA \mid 0$, $B \to BB \mid 1$. The target word is $011000$. Use CYK to decide whether the word is generated.
:::

:::solution
**Given.** $S \to AS \mid SB \mid 0 \mid 1$, $A \to AA \mid 0$, $B \to BB \mid 1$. The target word is $011000$.

**Find.** Use CYK to decide whether the word is generated.

**Method.** Build $X_{i,j}$ from substring endpoints $i,j$, starting with individual letters. For a split after position $k$, look for eligible pairs in $X_{i,k}\times X_{k+1,j}$.

1. Use the single-letter alternatives to fill the cells where $i=j$.
2. Each split entry lists the right sides that occur in that product and in the grammar. The rightmost column collects their left sides. The candidate rules for pairs are $AS\mapsto S$, $SB\mapsto S$, $AA\mapsto A$, and $BB\mapsto B$.

| Cell | Substring | Terminal rule or matching pairs by split | Variables |
| :- | :- | :- | :- |
| $X_{1,1}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{2,2}$ | $1$ | Use $1$ rules | $\{B,S\}$ |
| $X_{3,3}$ | $1$ | Use $1$ rules | $\{B,S\}$ |
| $X_{4,4}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{5,5}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{6,6}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{1,2}$ | $01$ | $1$ gives $\{AS,SB\}$ | $\{S\}$ |
| $X_{2,3}$ | $11$ | $2$ gives $\{BB,SB\}$ | $\{B,S\}$ |
| $X_{3,4}$ | $10$ | $3$ gives $\varnothing$ | $\varnothing$ |
| $X_{4,5}$ | $00$ | $4$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{5,6}$ | $00$ | $5$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{1,3}$ | $011$ | $1$ gives $\{AS,SB\}$, $2$ gives $\{SB\}$ | $\{S\}$ |
| $X_{2,4}$ | $110$ | $2$ gives $\varnothing$, $3$ gives $\varnothing$ | $\varnothing$ |
| $X_{3,5}$ | $100$ | $3$ gives $\varnothing$, $4$ gives $\varnothing$ | $\varnothing$ |
| $X_{4,6}$ | $000$ | $4$ gives $\{AA,AS\}$, $5$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{1,4}$ | $0110$ | $1$ gives $\varnothing$, $2$ gives $\varnothing$, $3$ gives $\varnothing$ | $\varnothing$ |
| $X_{2,5}$ | $1100$ | $2$ gives $\varnothing$, $3$ gives $\varnothing$, $4$ gives $\varnothing$ | $\varnothing$ |
| $X_{3,6}$ | $1000$ | $3$ gives $\varnothing$, $4$ gives $\varnothing$, $5$ gives $\varnothing$ | $\varnothing$ |
| $X_{1,5}$ | $01100$ | $1$ gives $\varnothing$, $2$ gives $\varnothing$, $3$ gives $\varnothing$, $4$ gives $\varnothing$ | $\varnothing$ |
| $X_{2,6}$ | $11000$ | $2$ gives $\varnothing$, $3$ gives $\varnothing$, $4$ gives $\varnothing$, $5$ gives $\varnothing$ | $\varnothing$ |
| $X_{1,6}$ | $011000$ | $1$ gives $\varnothing$, $2$ gives $\varnothing$, $3$ gives $\varnothing$, $4$ gives $\varnothing$, $5$ gives $\varnothing$ | $\varnothing$ |

**Check.** $A$ generates nonempty all-zero runs and $B$ nonempty all-one runs. Starting from $0$ or $1$, $S$ can prepend zeros or append ones. So independently $L(S)=0^*1^*\setminus\{\varepsilon\}$. The word $011000$ contains a 1 followed by a 0, so it fails that description.

**Answer.** **No.** $S$ is absent from $X_{1,6}$, so $011000\notin L(G)$.
:::

:::question CYK on 100100 {#l16-q-t7-1b}
From Tutorial 7, Question 1b. $S \to AS \mid SB \mid 0 \mid 1$, $A \to AA \mid 0$, $B \to BB \mid 1$. The target word is $100100$. Use CYK to decide whether the word is generated.
:::

:::solution
**Given.** $S \to AS \mid SB \mid 0 \mid 1$, $A \to AA \mid 0$, $B \to BB \mid 1$. The target word is $100100$.

**Find.** Use CYK to decide whether the word is generated.

**Method.** Build $X_{i,j}$ from substring endpoints $i,j$, starting with individual letters. For a split after position $k$, look for eligible pairs in $X_{i,k}\times X_{k+1,j}$.

1. Use the single-letter alternatives to fill the cells where $i=j$.
2. Each split entry lists the right sides that occur in that product and in the grammar. The rightmost column collects their left sides. The candidate rules for pairs are $AS\mapsto S$, $SB\mapsto S$, $AA\mapsto A$, and $BB\mapsto B$.

| Cell | Substring | Terminal rule or matching pairs by split | Variables |
| :- | :- | :- | :- |
| $X_{1,1}$ | $1$ | Use $1$ rules | $\{B,S\}$ |
| $X_{2,2}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{3,3}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{4,4}$ | $1$ | Use $1$ rules | $\{B,S\}$ |
| $X_{5,5}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{6,6}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{1,2}$ | $10$ | $1$ gives $\varnothing$ | $\varnothing$ |
| $X_{2,3}$ | $00$ | $2$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{3,4}$ | $01$ | $3$ gives $\{AS,SB\}$ | $\{S\}$ |
| $X_{4,5}$ | $10$ | $4$ gives $\varnothing$ | $\varnothing$ |
| $X_{5,6}$ | $00$ | $5$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{1,3}$ | $100$ | $1$ gives $\varnothing$, $2$ gives $\varnothing$ | $\varnothing$ |
| $X_{2,4}$ | $001$ | $2$ gives $\{AS\}$, $3$ gives $\{AS,SB\}$ | $\{S\}$ |
| $X_{3,5}$ | $010$ | $3$ gives $\varnothing$, $4$ gives $\varnothing$ | $\varnothing$ |
| $X_{4,6}$ | $100$ | $4$ gives $\varnothing$, $5$ gives $\varnothing$ | $\varnothing$ |
| $X_{1,4}$ | $1001$ | $1$ gives $\varnothing$, $2$ gives $\varnothing$, $3$ gives $\varnothing$ | $\varnothing$ |
| $X_{2,5}$ | $0010$ | $2$ gives $\varnothing$, $3$ gives $\varnothing$, $4$ gives $\varnothing$ | $\varnothing$ |
| $X_{3,6}$ | $0100$ | $3$ gives $\varnothing$, $4$ gives $\varnothing$, $5$ gives $\varnothing$ | $\varnothing$ |
| $X_{1,5}$ | $10010$ | $1$ gives $\varnothing$, $2$ gives $\varnothing$, $3$ gives $\varnothing$, $4$ gives $\varnothing$ | $\varnothing$ |
| $X_{2,6}$ | $00100$ | $2$ gives $\varnothing$, $3$ gives $\varnothing$, $4$ gives $\varnothing$, $5$ gives $\varnothing$ | $\varnothing$ |
| $X_{1,6}$ | $100100$ | $1$ gives $\varnothing$, $2$ gives $\varnothing$, $3$ gives $\varnothing$, $4$ gives $\varnothing$, $5$ gives $\varnothing$ | $\varnothing$ |

**Check.** $A$ generates nonempty all-zero runs and $B$ nonempty all-one runs. Starting from $0$ or $1$, $S$ can prepend zeros or append ones. So independently $L(S)=0^*1^*\setminus\{\varepsilon\}$. The word $100100$ contains a 1 followed by a 0, so it fails that description.

**Answer.** **No.** $S$ is absent from $X_{1,6}$, so $100100\notin L(G)$.
:::

:::question CYK on 000000 {#l16-q-t7-1c}
From Tutorial 7, Question 1c. $S \to AS \mid SB \mid 0 \mid 1$, $A \to AA \mid 0$, $B \to BB \mid 1$. The target word is $000000$. Use CYK to decide whether the word is generated.
:::

:::solution
**Given.** $S \to AS \mid SB \mid 0 \mid 1$, $A \to AA \mid 0$, $B \to BB \mid 1$. The target word is $000000$.

**Find.** Use CYK to decide whether the word is generated.

**Method.** Build $X_{i,j}$ from substring endpoints $i,j$, starting with individual letters. For a split after position $k$, look for eligible pairs in $X_{i,k}\times X_{k+1,j}$.

1. Use the single-letter alternatives to fill the cells where $i=j$.
2. Each split entry lists the right sides that occur in that product and in the grammar. The rightmost column collects their left sides. The candidate rules for pairs are $AS\mapsto S$, $SB\mapsto S$, $AA\mapsto A$, and $BB\mapsto B$.

| Cell | Substring | Terminal rule or matching pairs by split | Variables |
| :- | :- | :- | :- |
| $X_{1,1}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{2,2}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{3,3}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{4,4}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{5,5}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{6,6}$ | $0$ | Use $0$ rules | $\{A,S\}$ |
| $X_{1,2}$ | $00$ | $1$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{2,3}$ | $00$ | $2$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{3,4}$ | $00$ | $3$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{4,5}$ | $00$ | $4$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{5,6}$ | $00$ | $5$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{1,3}$ | $000$ | $1$ gives $\{AA,AS\}$, $2$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{2,4}$ | $000$ | $2$ gives $\{AA,AS\}$, $3$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{3,5}$ | $000$ | $3$ gives $\{AA,AS\}$, $4$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{4,6}$ | $000$ | $4$ gives $\{AA,AS\}$, $5$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{1,4}$ | $0000$ | $1$ gives $\{AA,AS\}$, $2$ gives $\{AA,AS\}$, $3$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{2,5}$ | $0000$ | $2$ gives $\{AA,AS\}$, $3$ gives $\{AA,AS\}$, $4$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{3,6}$ | $0000$ | $3$ gives $\{AA,AS\}$, $4$ gives $\{AA,AS\}$, $5$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{1,5}$ | $00000$ | $1$ gives $\{AA,AS\}$, $2$ gives $\{AA,AS\}$, $3$ gives $\{AA,AS\}$, $4$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{2,6}$ | $00000$ | $2$ gives $\{AA,AS\}$, $3$ gives $\{AA,AS\}$, $4$ gives $\{AA,AS\}$, $5$ gives $\{AA,AS\}$ | $\{A,S\}$ |
| $X_{1,6}$ | $000000$ | $1$ gives $\{AA,AS\}$, $2$ gives $\{AA,AS\}$, $3$ gives $\{AA,AS\}$, $4$ gives $\{AA,AS\}$, $5$ gives $\{AA,AS\}$ | $\{A,S\}$ |

**Check.** $A$ generates nonempty all-zero runs and $B$ nonempty all-one runs. Starting from $0$ or $1$, $S$ can prepend zeros or append ones. So independently $L(S)=0^*1^*\setminus\{\varepsilon\}$. Six zeros are in that expression.

**Answer.** **Yes.** $S$ occurs in $X_{1,6}$, so $000000\in L(G)$.
:::

## Quick Revision: Decision Problems in CFG {slides:none} {#l16-rev-decision}

:::recap Emptiness and finiteness {#l16-rev-empty-finite}
- $L(G)$ is empty exactly when the start variable is ==non-generating==. [Emptiness](#l16-emptiness)
- Mark terminals, then mark $A$ when a rule $A \to \alpha$ has ==every symbol of $\alpha$ marked==. [Emptiness](#l16-emptiness)
- Finiteness: reduce the grammar, draw the ==dependency graph==, and look for a ==cycle==. [Finiteness](#l16-finiteness)
- The rank of a variable is the length of the ==longest path== from it. [Ranks](#l16-ranks)
- In CNF a variable of rank $r$ generates strings of length ==at most $2^r$==, not exactly $2^r$. [Ranks](#l16-ranks)
- Slide 8's grammar: ranks $3, 2, 1, 0$ for $S, A, B, C$; longest string of $S$ has length ==5==. [Ranks](#l16-ranks)
- Remove ==non-generating== variables before the cycle test (Slide 12). [Reduce first](#l16-reduce-first)
:::

:::recap CYK {#l16-rev-cyk}
- $X_{i,j}$ holds the variables that derive ==$w_i \dots w_j$==, in row ==$j - i + 1$== from the bottom. [Table](#l16-cyk-table)
- A cell compares ==$j - i$== pairs $(X_{i,k}, X_{k+1,j})$, one per split point. [Table](#l16-cyk-table)
- An empty cell joined with any cell gives ==no candidates==. [baaba](#l16-cyk-baaba)
- $w \in L(G)$ exactly when ==$S \in X_{1,n}$==. [Result](#l16-cyk-result)
- baaba: top cell ==$\{S, A, C\}$==, so baaba ==is in== $L(G)$. [baaba](#l16-cyk-baaba)
:::

:::recap Unsolvable problems {#l16-rev-undecidable}
- No algorithm decides whether a CFG is ==ambiguous==, whether ==$L(G_1) = L(G_2)$==, whether $L(G_1) \subseteq L(G_2)$, or whether ==$L(G_1) \cap L(G_2)$ is non-empty==. [Unsolvable](#l16-undecidable)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| emptiness problem | | #l16-emptiness | Deciding whether a grammar generates no string at all. |
| finiteness problem | | #l16-finiteness | Deciding whether a grammar generates only finitely many strings. |
| membership problem | | #l16-cyk | Deciding whether a given string is generated by a given grammar. |
| generating | | #l16-emptiness | A variable is generating if it derives some string of terminals. |
| pass | passes | #l16-emptiness | One look of the marking test over all the rules, using the marks from before it. |
| dependency graph | transition graph | #l16-finiteness | A graph with one vertex per variable and an edge from $A$ to every variable on the right side of a rule of $A$. |
| cycle | cycles | #l16-finiteness | A path in the dependency graph that returns to its start; in a reduced grammar it means the language is infinite. |
| rank | ranks | #l16-ranks | The length, in edges, of the longest path from a variable in the dependency graph of a finite language. |
| CYK algorithm | CYK | #l16-cyk-idea | A table-filling algorithm that decides membership for a grammar in Chomsky normal form. |
| dynamic programming | table-filling algorithm | #l16-cyk-idea | Solving small subproblems first, storing their answers and building larger answers from them. |
| candidate set | candidates | #l16-cyk-table | All strings $BC$ from the pairs of a CYK cell; the cell holds the variables with such a right side. |
| algorithmically unsolvable | unsolvable | #l16-undecidable | A problem no algorithm answers correctly for every input. |
| algorithms | | | hide |
| Non-Empty Language | | | hide |
| modified grammar | | | hide |
:::
