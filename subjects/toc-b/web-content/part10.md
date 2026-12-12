# Grammars: Derivations, Parse Trees and Ambiguity {slides:L14-1} {#l14-grammars-derivations-parse-trees-and-amb}

A context-free grammar from [part 9](#l12-cfg-formal-definition) produces a string by replacing variables, one rule at a time. Part 9 asked which strings a grammar can produce. This chapter asks how it produces them. It asks in which order the variables are replaced, how the whole production is drawn as one tree, and what it means when one string has two different trees.

## Derivations and Sentential Forms {slides:L14-2} {#l14-derivations}

Take the grammar $S \to AB$, $A \to a$, $B \to b$. To produce $ab$ you must replace $S$, then $A$ and $B$. After the first step you hold $AB$, which has two variables, and nothing in the grammar says which one to replace first. This section names the pieces of that process.

The slide writes: **Derivation is the process of deriving the strings from the Given Grammar.** A **derivation** starts at the start variable and applies one rule per step. Each step replaces one variable by the right side of one of its rules, until only terminals are left. Each step is written with $\Rightarrow$, the "yields in one step" of [part 9](#l12-cfg-formal-definition). The arrow $\to$ is kept for the rules themselves.

Every string that appears along the way, variables and terminals mixed, is a **sentential form**. In the derivation $S \Rightarrow AB \Rightarrow aB \Rightarrow ab$, the sentential forms are $S$, $AB$, $aB$ and $ab$. The last one has no variable left, so it is a string of the language. The slide puts it this way: **In each step of substitution, we get the sentential form of the Grammar.**

The slide ends with an open question about rules whose right hand side (RHS) holds several variables. The slide writes: **which variable must be chosen for replacement?** In $AB$ either variable may go first. Replacing $B$ first gives $S \Rightarrow AB \Rightarrow Ab \Rightarrow ab$, a second derivation of the same string. Both are correct derivations; they differ only in order. Leftmost and rightmost derivations turn the order into a rule.

## Leftmost and Rightmost Derivations {slides:L14-3} {#l14-leftmost-rightmost}

Two derivations that differ only in the order of their steps are tiring to compare. A fixed order removes that freedom, so each way of building a string gets written in one standard way.

:::keyidea Leftmost and rightmost
A **leftmost derivation** always replaces the leftmost variable of the current sentential form. A **rightmost derivation** always replaces the rightmost one.
:::

The slide writes: **Replace only the leftmost non-terminal by some production rule at each step**, and the same with "rightmost". A non-terminal is the slide's other word for a variable. The rule says nothing about which rule to use for that variable; that choice stays free. It only fixes which variable is replaced.

In the grammar $S \to AB$, $A \to a$, $B \to b$, the two orders of the last section are exactly these two kinds:

- **Leftmost:** $S \Rightarrow AB \Rightarrow aB \Rightarrow ab$. In $AB$ the leftmost variable is $A$, so $A$ goes first.
- **Rightmost:** $S \Rightarrow AB \Rightarrow Ab \Rightarrow ab$. In $AB$ the rightmost variable is $B$, so $B$ goes first.

A sentential form with one variable leaves no choice of variable: its only variable is both the leftmost and the rightmost. So a derivation in which every sentential form has at most one variable is leftmost and rightmost at once. {{fig:l14-left-right}} shows that both derivations above build the same tree, the kind of picture explained under Parse Trees.

:::diagram l14-left-right
The leftmost and the rightmost derivation of ab in the grammar S to AB, A to a, B to b, step by step, beside the one parse tree they both build.
:::

:::explain
The left column is the leftmost derivation and the middle column the rightmost one; in each row the blue variable is the one replaced in that step. Compare row 2 of the two columns: the leftmost derivation replaces $A$, the rightmost replaces $B$. Both columns end with $ab$. Find the tree on the right: it has one node for each rule used, and it is the same tree for both columns.
:::

## Parse Trees {slides:L14-4} {#l14-parse-trees}

A derivation is a list, and the same rules can be listed in many orders. What really matters is which rule was applied to which variable. A picture that shows only that, and forgets the order, is the parse tree.

A context-free grammar (CFG) is the kind of grammar of part 9.

The slide writes: **A parse tree for a string w with respect to a CFG G is a rooted, ordered tree that represents the derivation of w with respect to the grammar.** Rooted means it has one top node, the start variable. Ordered means the children of each node are kept in left to right order: swapping two children gives a different tree. Each node that is replaced by a rule gets one child for each symbol of that rule's right side.

The slide adds that the tree represents the "syntactic" structure of the string. It shows how the string splits into parts, as a sentence splits into subject and verb. And: **in a parse tree concatenating the symbols from left to right gives the original string.** Read the leaves from left to right, skipping every $\varepsilon$ leaf, and you get $w$. These notes call this string the tree's **leaf string**. (The slides write the empty string $\varepsilon$ as ∈; both mean the same.)

### The Parse Tree of 000111 {slides:L14-5} {#l14-tree-000111}

[Slide 5](#slide:L14-5) draws the tree of $000111$ in the grammar

$$
G_1: \quad S \to 0S1 \mid \varepsilon
$$

from [part 9](#l12-designing-cfgs), which generates $\{0^n1^n \mid n \ge 0\}$. {{fig:l14-tree-000111}} redraws it.

:::diagram l14-tree-000111
The parse tree of 000111 in G1: S to 0S1, three times down the middle, and then S to epsilon.
:::

:::explain
Start at the root $S$ at the top. It has three children, $0$, $S$ and $1$, because the rule $S \to 0S1$ was used there. Follow the middle $S$ down: the same rule is used twice more, and the lowest $S$ has the single child $\varepsilon$. Read the leaves from left to right, skipping $\varepsilon$: they spell $000111$.
:::

**Given.** $G_1$: $S \to 0S1 \mid \varepsilon$, and the string $000111$.

**Find.** The parse tree, built from the derivation.

**Method.** Each derivation step replaces one variable $A$ by a right side $X_1 \dots X_k$; in the tree, the node $A$ gets the children $X_1, \dots, X_k$.

1. **Step 1,** $S \Rightarrow 0S1$: the root $S$ gets the children $0$, $S$, $1$.
2. **Step 2,** $0S1 \Rightarrow 00S11$: the middle $S$ of level 1 gets the children $0$, $S$, $1$.
3. **Step 3,** $00S11 \Rightarrow 000S111$: the middle $S$ of level 2 gets the children $0$, $S$, $1$.
4. **Step 4,** $000S111 \Rightarrow 000111$: the middle $S$ of level 3 gets the single child $\varepsilon$.

**Check.** The leaves, left to right, are $0, 0, 0, \varepsilon, 1, 1, 1$. Skipping $\varepsilon$ gives $000111$, the string we wanted. The tree has 4 nodes labelled $S$, one for each of the 4 derivation steps.

**Answer.** The tree is the one in {{fig:l14-tree-000111}}: **three levels of $S \to 0S1$ and one $S \to \varepsilon$ at the bottom.**

### Two Parse Trees for 011010 {slides:L14-6} {pin:l14-trees-011010} {#l14-trees-011010}

Can one string have two different trees in one grammar? [Slide 6](#slide:L14-6) shows that it can, in the grammar

$$
G_2: \quad S \to 1S0S \mid 0S1S \mid \varepsilon
$$

the equal 0s and 1s grammar of [part 9](#l12-designing-cfgs). It draws two trees for $011010$. {{fig:l14-trees-011010}} redraws both.

:::diagram l14-trees-011010
Two different parse trees for 011010 in G2 (L14-6): on the left the right child of the root and its right child both use S to 1S0S; on the right the right child of the root uses S to 1S0S and its middle child uses S to 0S1S.
:::

:::explain
In both trees the root uses $S \to 0S1S$ and its first $S$ goes straight to $\varepsilon$, so both start with $0\,1$. Look at the blue node, the root's last $S$, which uses $S \to 1S0S$ in both trees. Then follow where the remaining $10$ comes from. On the left it comes from the blue node's last $S$, through a second $1S0S$. On the right it comes from the blue node's middle $S$, through $0S1S$. Find the amber node in each tree: it is the second rule used below the blue node, $1S0S$ on the left and $0S1S$ on the right.
:::

Read the two trees in words.

- **Left tree.** Root: $S \to 0S1S$. Its first $S \to \varepsilon$. Its last $S \to 1S0S$, whose first $S \to \varepsilon$ and whose last $S \to 1S0S$ with both children $S \to \varepsilon$. The leaf string is $0 \cdot 1 \cdot (1 \cdot 0 \cdot (1 \cdot 0)) = 011010$.
- **Right tree.** Root: $S \to 0S1S$. Its first $S \to \varepsilon$. Its last $S \to 1S0S$, whose first $S \to 0S1S$ with both children $S \to \varepsilon$, and whose last $S \to \varepsilon$. The leaf string is $0 \cdot 1 \cdot (1 \cdot (0 \cdot 1) \cdot 0) = 011010$.

Both trees have the root, the root's two $S$ children and four more nodes labelled $S$: 7 nodes labelled $S$ each, so each tree uses 7 rules. They differ in where the inner $1S0S$ hangs its second part: under the last $S$ on the left, under the middle $S$ on the right.

A tree fixes which rule is used at each node but not the order of the steps. Listing the nodes in one fixed order turns a tree into one derivation. The leftmost order is the usual one: always expand the leftmost unexpanded variable, which visits the tree top down and left to right. (This correspondence is an addition to the slides; [Slide 10](#slide:L14-10) uses it.)

**Given.** The two trees of {{fig:l14-trees-011010}}.

**Find.** The leftmost derivation of each tree.

**Method.** At each step replace the leftmost variable, using the rule that the tree shows at that node.

The leftmost derivation of the left tree:

1. $S \Rightarrow 0S1S$ (root).
2. $0S1S \Rightarrow 01S$ (root's first $S \to \varepsilon$).
3. $01S \Rightarrow 011S0S$ (root's last $S \to 1S0S$).
4. $011S0S \Rightarrow 0110S$ (its first $S \to \varepsilon$).
5. $0110S \Rightarrow 01101S0S$ (its last $S \to 1S0S$).
6. $01101S0S \Rightarrow 011010S$ (first $S \to \varepsilon$).
7. $011010S \Rightarrow 011010$ (last $S \to \varepsilon$).

The leftmost derivation of the right tree:

1. $S \Rightarrow 0S1S$ (root).
2. $0S1S \Rightarrow 01S$ (root's first $S \to \varepsilon$).
3. $01S \Rightarrow 011S0S$ (root's last $S \to 1S0S$).
4. $011S0S \Rightarrow 0110S1S0S$ (its first $S \to 0S1S$).
5. $0110S1S0S \Rightarrow 01101S0S$ (first $S \to \varepsilon$).
6. $01101S0S \Rightarrow 011010S$ (next $S \to \varepsilon$).
7. $011010S \Rightarrow 011010$ (last $S \to \varepsilon$).

The two lists agree for three steps and split at step 4. In $011S0S$ the leftmost variable is the first $S$, and the left tree gives it $\varepsilon$ while the right tree gives it $0S1S$.

**Check.** Each derivation has 7 steps, one for each of the 7 nodes labelled $S$ in its tree. And each step replaces the first $S$ of its sentential form, so both are leftmost.

**Answer.** $011010$ has **two different leftmost derivations** in $G_2$, one for each tree: they split at step 4, where $011S0S$ becomes $0110S$ in one and $0110S1S0S$ in the other.

### Properties of Parse Trees {slides:L14-7} {#l14-tree-properties}

The trees above were read informally. [Slide 7](#slide:L14-7) lists the rules every parse tree obeys, so that you can check a drawing.

- **Every internal node of the tree is labelled by a variable.** An internal node is one with children. Only variables get replaced, so only variables have children: in {{fig:l14-tree-000111}} every node with children is an $S$.
- **Every leaf node is labelled either by a terminal or by $\varepsilon$.** A leaf has no children, so it is something that was never replaced. A finished tree has no variable left as a leaf, because its leaf string must be a string of terminals.
- **If a leaf is labelled $\varepsilon$, then it is the only child of its parent.** An $\varepsilon$ leaf comes from a rule $A \to \varepsilon$, whose right side has nothing else in it. In {{fig:l14-tree-000111}} the $\varepsilon$ hangs alone under the lowest $S$.
- **If an internal node is labelled $A$ and its children are labelled $X_1, X_2, \dots, X_k$ in order from left to right, then $A \to X_1X_2 \dots X_k$ is a rule in the CFG.** This is the link between the tree and the grammar. The root of {{fig:l14-tree-000111}} has children $0, S, 1$, and $S \to 0S1$ is a rule of $G_1$.

:::pitfall Mistakes when drawing parse trees
- **Writing a variable as a leaf.** It is tempting to stop drawing once the string "looks" right. A leaf $S$ means the derivation is not finished, so the drawing is not a parse tree of any string.
- **Hanging $\varepsilon$ beside other children.** It is tempting to draw $S \to 0S1$ at the bottom with $\varepsilon$ added as a fourth child. No rule of $G_1$ has $0$, $S$, $1$ and $\varepsilon$ on one right side; the last $S$ gets its own single child $\varepsilon$.
:::

## Ambiguity {slides:L14-8} {#l14-ambiguity}

Different derivations of one string can mean two different things. Sometimes they are the same tree written in two orders, like the leftmost and rightmost derivations of $ab$. Sometimes they are different trees, like the two trees of $011010$. Only the second case matters, because a compiler reads meaning from the tree. This section separates the two cases.

### One Derivation Only in G1 {slides:L14-8} {#l14-g1-unique}

The slide defines: **The derivation of a string w with respect to a CFG is a sequence of substitutions that yields w starting from the start variable.** Its example is $000111$ in $G_1$:

$$
S \Rightarrow 0S1 \Rightarrow 00S11 \Rightarrow 000S111 \Rightarrow 000111
$$

This is the derivation that built {{fig:l14-tree-000111}}. The slide observes that it is the only one. Its reason: **the string generated in each intermediate step has exactly one variable**. (The slide says "on the RHS"; it means in each sentential form.) With one variable there is no choice of which variable to replace. And the choice of rule is forced too: $S \to 0S1$ must be used as long as more symbols are missing, and $S \to \varepsilon$ exactly once at the end. So the slide concludes: **Every string in $L(G_1)$ has exactly one derivation.** For $0^n1^n$ that derivation uses $S \to 0S1$ exactly $n$ times and then $S \to \varepsilon$ once, $n + 1$ steps in all; for $n = 3$ that is $3 + 1 = 4$ steps, the four arrows above.

### Three Derivations of 0101 {slides:L14-9} {#l14-derivations-0101}

$G_2$ allows two variables in one sentential form, so it allows choices. [Slide 9](#slide:L14-9) gives three derivations of $0101$ in $G_2$ and asks which are leftmost. In each line the variable replaced in the next step is the one the slide colours.

**Given.** $G_2$: $S \to 1S0S \mid 0S1S \mid \varepsilon$, and the slide's three derivations:

| | The derivation |
| :- | :- |
| Derivation 1 | $S \Rightarrow 0S1S \Rightarrow 01S \Rightarrow 010S1S \Rightarrow 0101S \Rightarrow 0101$ |
| Derivation 2 | $S \Rightarrow 0S1S \Rightarrow 0S10S1S \Rightarrow 0S101S \Rightarrow 0S101 \Rightarrow 0101$ |
| Derivation 3 | $S \Rightarrow 0S1S \Rightarrow 01S0S1S \Rightarrow 010S1S \Rightarrow 0101S \Rightarrow 0101$ |

**Find.** For each derivation: is it leftmost, is it rightmost, and which tree does it build?

**Method.** In each step, find the variable that was replaced, and compare it with the first and the last variable of the sentential form.

1. **Derivation 1.** Step 2 turns the first $S$ of $0S1S$ into $\varepsilon$, the leftmost. Step 3 expands the only $S$ of $01S$. Steps 4 and 5 remove the first and then the only $S$. Every step uses the leftmost variable: **leftmost**. Step 2 is not the rightmost variable, so it is not rightmost.
2. **Derivation 2.** Step 2 expands the last $S$ of $0S1S$, the rightmost. Step 3 turns $0S10S1S$ into $0S101S$: it removes the middle $S$, the second of three. That is neither the leftmost nor the rightmost, so derivation 2 is **neither leftmost nor rightmost**.
3. **Derivation 3.** Step 2 expands the first $S$ of $0S1S$ by $1S0S$, giving $01S0S1S$. Steps 3, 4 and 5 then remove the three $S$s from left to right. Every step uses the leftmost variable: **leftmost**.

Collected: derivations 1 and 3 are leftmost; derivation 2 is neither.

Now the trees. Derivations 1 and 2 use the same rules on the same nodes: the root takes $0S1S$, its first $S$ takes $\varepsilon$, and its last $S$ takes $0S1S$ with two $\varepsilon$ children. They differ only in order, so they build **one tree**. Derivation 3 gives $1S0S$ to the root's first $S$ and $\varepsilon$ to the root's last $S$, a **different tree**. {{fig:l14-derivs-0101}} puts the two leftmost derivations beside their trees.

:::diagram l14-derivs-0101
The two leftmost derivations of 0101 in G2 (L14-9) beside their parse trees: derivation 1 hangs 0S1S under the root's last S, derivation 3 hangs 1S0S under the root's first S.
:::

:::explain
Each half shows one leftmost derivation above its tree. In both trees the root uses $S \to 0S1S$. Follow the blue node. On the left it is the root's last $S$, which builds $01$ at the end. On the right it is the root's first $S$, which builds $10$ in the middle. Find in each tree the $S$ children that go straight to $\varepsilon$, and count them: three in each tree.
:::

**Check.** Read each tree's leaf string. Left: $0 \cdot \varepsilon \cdot 1 \cdot (0 \cdot \varepsilon \cdot 1 \cdot \varepsilon) = 0101$. Right: $0 \cdot (1 \cdot \varepsilon \cdot 0 \cdot \varepsilon) \cdot 1 \cdot \varepsilon = 0101$. Each tree has 5 nodes labelled $S$, matching the 5 steps of its derivation.

**Answer.** Derivations 1 and 3 are **two different leftmost derivations** of $0101$, from two different trees; derivation 2 is a third order of the first tree.

Slide 9 says only that derivation 2 "is not" leftmost. It is not rightmost either, because its step 3 removes the middle $S$. The rightmost derivation of the same tree is $S \Rightarrow 0S1S \Rightarrow 0S10S1S \Rightarrow 0S10S1 \Rightarrow 0S101 \Rightarrow 0101$.

The slide then defines: **we can say that w is ambiguous with respect to G since w has at least 2 leftmost derivations with respect to G. Otherwise we say that w is unambiguous.** So $0101$ is an **ambiguous string** in $G_2$. Counting only leftmost derivations is what makes this test fair. Derivations 1 and 2 are two derivations of one tree, but only derivation 1 is leftmost, so a mere change of order is not counted as ambiguity.

### Ambiguous Grammars and Inherent Ambiguity {slides:L14-10} {#l14-ambiguous-grammars}

One ambiguous string is enough to make the whole grammar suspect. The slide writes: **A CFG G is said to be ambiguous if it generates some string ambiguously.**

- **$G_1$ is unambiguous**: by [One Derivation Only in G1](#l14-g1-unique), every string of $L(G_1)$ has exactly one derivation, so it has one leftmost derivation.
- **$G_2$ is ambiguous**: $0101$ has two leftmost derivations, and so does $011010$.

Being ambiguous is a property of the grammar, not of every string in it. In $G_2$, the string $0110$ has only one leftmost derivation, $S \Rightarrow 0S1S \Rightarrow 01S \Rightarrow 011S0S \Rightarrow 0110S \Rightarrow 0110$, so it is unambiguous, while $G_2$ as a whole is ambiguous.

The slide's second bullet ties the two definitions together.

The slide writes: **Let G be a grammar and $w \in L(G)$. w is unambiguous with respect to G if and only if w has a unique parse tree with respect to G.** It holds because trees and leftmost derivations match one to one. Each tree gives exactly one leftmost derivation, by expanding its nodes in leftmost order, as in [Two Parse Trees for 011010](#l14-trees-011010). Each leftmost derivation builds exactly one tree. (This matching is an addition: the slides state the result without it.) So "two leftmost derivations" and "two parse trees" are two ways to show the same ambiguity.

A language can have both ambiguous and unambiguous grammars. Add two useless rules to $G_1$: $S \to 0S1 \mid T \mid \varepsilon$, $T \to \varepsilon$. It still generates $\{0^n1^n \mid n \ge 0\}$, but the empty string now has two trees, $S \Rightarrow \varepsilon$ and $S \Rightarrow T \Rightarrow \varepsilon$. So the same language has the unambiguous grammar $G_1$ and this ambiguous one. When every grammar for a language is ambiguous, the language itself is to blame. A context-free language (CFL) can be to blame. The slide writes: **A CFL is said to be inherently ambiguous if all CFGs that accept the language are ambiguous.** "Accept" here means generate: a grammar generates a language, and an automaton accepts it. The slides give no example. A standard one is $\{a^ib^jc^k \mid i = j \text{ or } j = k\}$: every grammar for it has two trees for some $a^nb^nc^n$, one for each reason the string belongs. This example is an addition; its proof is beyond this course.

:::pitfall Mistakes with ambiguity
- **Counting any two derivations.** It is tempting to call $0101$ ambiguous because derivations 1 and 2 differ. They are one tree in two orders. Only two leftmost derivations, or two trees, show ambiguity.
- **"Ambiguous grammar" means every string is ambiguous.** One ambiguous string is enough. $G_2$ is ambiguous although $0110$ has only one tree.
- **"Ambiguous language" from one ambiguous grammar.** One ambiguous grammar says nothing about the language: $\{0^n1^n \mid n \ge 0\}$ has the ambiguous grammar with $T \to \varepsilon$ above and the unambiguous $G_1$.
:::

## Questions on Derivations and Ambiguity {slides:L14-11} {#l14-questions}

The first question is the exercise of [Slide 11](#slide:L14-11). The others use the leftmost and rightmost orders, parse trees and the two tests for ambiguity.

:::question From Slide L14-11: are these grammars ambiguous {#l14-q-slide-11}
From Slide L14-11. Check whether each grammar is ambiguous or not. The slide calls them G1 and G2; here they are $G_3$ and $G_4$, since $G_1$ and $G_2$ already name the grammars of slides 5 and 6.

- **(a)** $G_3$: $S \to SS \mid a$.
- **(b)** $G_4$: $S \to aSb \mid SS \mid \varepsilon$.
:::

:::solution
**Given.** $G_3$: $S \to SS \mid a$. $G_4$: $S \to aSb \mid SS \mid \varepsilon$. A grammar is ambiguous when some string has two different leftmost derivations, or two different parse trees.

**Find.** (a) Whether $G_3$ is ambiguous. (b) Whether $G_4$ is ambiguous.

**Method.** Look for a short string with two different trees; write a leftmost derivation for each tree.

**(a) $G_3$ and the string aaa.** The root uses $S \to SS$, so the string splits into two parts, each from one $S$. With three $a$s there are two splits, $a \cdot aa$ and $aa \cdot a$.

1. **Split $aa \cdot a$:** the root's first $S \to SS$ builds $aa$. Leftmost derivation: $S \Rightarrow SS \Rightarrow SSS \Rightarrow aSS \Rightarrow aaS \Rightarrow aaa$.
2. **Split $a \cdot aa$:** the root's second $S \to SS$ builds $aa$. Leftmost derivation: $S \Rightarrow SS \Rightarrow aS \Rightarrow aSS \Rightarrow aaS \Rightarrow aaa$.

The two derivations differ at step 2: the first applies $S \to SS$ to the leftmost $S$, the second applies $S \to a$ to it. So $aaa$ has two leftmost derivations.

**(b) $G_4$ and the string ab.**

1. **Tree 1:** the root uses $S \to aSb$ and its middle $S \to \varepsilon$. Leftmost derivation: $S \Rightarrow aSb \Rightarrow ab$.
2. **Tree 2:** the root uses $S \to SS$; its first $S \to aSb$ with middle $S \to \varepsilon$, and its second $S \to \varepsilon$. Leftmost derivation: $S \Rightarrow SS \Rightarrow aSbS \Rightarrow abS \Rightarrow ab$.

The two derivations differ at step 1: $S \to aSb$ against $S \to SS$. So $ab$ has two leftmost derivations. In fact $G_4$ gives $ab$ infinitely many trees, because $S \to SS$ followed by $S \to \varepsilon$ can be inserted again and again.

**Check.**

- (a): each derivation ends with $aaa$, and each uses $S \to SS$ twice and $S \to a$ three times, $2 + 3 = 5$ steps, matching its 5 arrows.
- (b): tree 1 has 2 nodes labelled $S$ and its derivation 2 steps; tree 2 has 4 nodes labelled $S$ and its derivation 4 steps.

**Answer.** (a) $G_3$ is **ambiguous**: $aaa$ has two parse trees. (b) $G_4$ is **ambiguous**: $ab$ has two parse trees. The slide gives no answer; these answers are an addition.
:::

The two trees of $aaa$ from that solution are drawn in {{fig:l14-trees-aaa}}.

:::diagram l14-trees-aaa
Two parse trees of aaa in S to SS or a (L14-11): on the left the root's first S splits again, on the right the root's second S splits again.
:::

:::explain
Both roots use $S \to SS$. Follow the blue node in each tree, the $S$ that uses $S \to SS$ a second time. On the left it is the root's first child, so the string groups as $(aa)a$. On the right it is the root's second child, so it groups as $a(aa)$. Find the three leaves $a$ in each tree and read them left to right: both read $aaa$.
:::

The two trees of $ab$ in $G_4$ are drawn in {{fig:l14-trees-ab}}.

:::diagram l14-trees-ab
Two parse trees of ab in S to aSb or SS or epsilon (L14-11): on the left the root uses S to aSb, on the right the root uses S to SS.
:::

:::explain
The blue roots are where the two trees differ: the left root uses $S \to aSb$, the right root uses $S \to SS$. Follow the right tree's first child: it builds $ab$ by $S \to aSb$, and the second child adds nothing, through $S \to \varepsilon$. Find the $\varepsilon$ leaves and count them: one on the left, two on the right.
:::

:::question An unambiguous grammar for the same language {#l14-q-unambiguous-a}
$G_3$: $S \to SS \mid a$ is ambiguous. Give an unambiguous grammar that generates the same language, and show that the string $aaa$ now has exactly one leftmost derivation.
:::

:::solution
**Given.** $G_3$: $S \to SS \mid a$, which generates $\{a\}^+$, all strings of one or more $a$s.

**Find.** An unambiguous grammar for $\{a\}^+$, and the leftmost derivations of $aaa$ in it.

**Method.** Build the string in only one way: one $a$ at a time from the left, so that no string can be split in two ways.

1. **The grammar.** $G_5$: $S \to aS \mid a$. Each $S$ writes one $a$, then either continues with $S$ or stops.
2. **Same language.** Using $S \to aS$ exactly $k$ times and then $S \to a$ gives $a^{k+1}$, for every $k \ge 0$: all strings $a, aa, aaa, \dots$ and nothing else, since only $a$s are ever written.
3. **Derivations of $aaa$.** Every sentential form has exactly one variable, the $S$ at the end. The string has 3 symbols, so the derivation must use $S \to aS$ twice and $S \to a$ once, in that order: $S \Rightarrow aS \Rightarrow aaS \Rightarrow aaa$.
4. **Why there is no other.** At each step the only choice is the rule. Using $S \to a$ before the third $a$ ends the string too short; using $S \to aS$ a third time makes it too long. So the derivation of step 3 is the only one.

**Check.** The derivation of step 3 has 3 steps and writes one $a$ per step, $1 + 1 + 1 = 3$ symbols. In $G_3$ the same string took 5 steps along two different trees.

**Answer.** $G_5$: **$S \to aS \mid a$** generates $\{a\}^+$, and $aaa$ has **exactly one** leftmost derivation, $S \Rightarrow aS \Rightarrow aaS \Rightarrow aaa$. The same argument works for $a^n$ with any $n \ge 1$, so $G_5$ is unambiguous, and $\{a\}^+$ is not inherently ambiguous.
:::

:::question Leftmost and rightmost derivations in a two variable grammar {#l14-q-left-right}
The grammar $G_6$ has the rules $S \to AB$, $A \to aA \mid \varepsilon$, $B \to bB \mid \varepsilon$. Give the leftmost and the rightmost derivation of $aab$, and draw the parse tree. Are the two derivations two different trees?
:::

:::solution
**Given.** $G_6$: $S \to AB$, $A \to aA \mid \varepsilon$, $B \to bB \mid \varepsilon$. The string $aab$: two $a$s from $A$, one $b$ from $B$.

**Find.** The leftmost derivation, the rightmost derivation and the parse tree of $aab$.

**Method.** Leftmost: always replace the leftmost variable; rightmost: always the rightmost. $A$ must use $A \to aA$ twice and $A \to \varepsilon$ once; $B$ must use $B \to bB$ once and $B \to \varepsilon$ once.

**Leftmost derivation.**

1. $S \Rightarrow AB$.
2. $AB \Rightarrow aAB$: $A$ is leftmost.
3. $aAB \Rightarrow aaAB$: $A$ is leftmost.
4. $aaAB \Rightarrow aaB$: $A \to \varepsilon$.
5. $aaB \Rightarrow aabB$: $B$ is now the only variable.
6. $aabB \Rightarrow aab$: $B \to \varepsilon$.

**Rightmost derivation.**

1. $S \Rightarrow AB$.
2. $AB \Rightarrow AbB$: $B$ is rightmost.
3. $AbB \Rightarrow Ab$: $B \to \varepsilon$.
4. $Ab \Rightarrow aAb$: $A$ is now the only variable.
5. $aAb \Rightarrow aaAb$.
6. $aaAb \Rightarrow aab$: $A \to \varepsilon$.

**The tree.** Root $S$ with children $A$ and $B$. The left $A$ has children $a$, $A$; that $A$ has children $a$, $A$; the last $A$ has the single child $\varepsilon$. The right $B$ has children $b$, $B$; that $B$ has the single child $\varepsilon$.

**Check.** Both derivations use the same six rules: $S \to AB$, $A \to aA$ twice, $A \to \varepsilon$, $B \to bB$ and $B \to \varepsilon$. They apply them to the same nodes, in different orders. Reading the tree's leaves gives $a, a, \varepsilon, b, \varepsilon$, which is $aab$.

**Answer.** The leftmost derivation is $S \Rightarrow AB \Rightarrow aAB \Rightarrow aaAB \Rightarrow aaB \Rightarrow aabB \Rightarrow aab$, and the rightmost is $S \Rightarrow AB \Rightarrow AbB \Rightarrow Ab \Rightarrow aAb \Rightarrow aaAb \Rightarrow aab$. They are **one tree** in two orders, so they show no ambiguity.
:::

:::question Is 1100 ambiguous in G2 {#l14-q-1100}
In $G_2$: $S \to 1S0S \mid 0S1S \mid \varepsilon$, find every parse tree of $1100$, and say whether $1100$ is an ambiguous string.
:::

:::solution
**Given.** $G_2$: $S \to 1S0S \mid 0S1S \mid \varepsilon$, and the string $1100$.

**Find.** All parse trees of $1100$, and whether it is ambiguous.

**Method.** Decide the root's rule from the first symbol, then find every way to split the rest among the root's two $S$ children. Every $S$ generates a string with equal numbers of 0s and 1s.

1. **The root's rule.** The string starts with $1$, and $S \to 0S1S$ writes $0$ first, so the root uses $S \to 1S0S$. The string is $1 \cdot x \cdot 0 \cdot y = 1100$, where $x$ comes from the first $S$ and $y$ from the second.
2. **Possible splits.** Removing the first $1$ leaves $100 = x\,0\,y$. The candidates for the $0$ written by the root:
   - the $0$ at position 2 of $100$: then $x = 1$ and $y = 0$. $x = 1$ has one 1 and no 0, so no $S$ generates it; this split fails.
   - the $0$ at position 3: then $x = 10$ and $y = \varepsilon$. Both have equal counts; this split may work.
3. **The child for $x = 10$.** It starts with $1$, so it uses $S \to 1S0S$ with both children $\varepsilon$: $1 \cdot \varepsilon \cdot 0 \cdot \varepsilon = 10$. No other way: $S \to 0S1S$ starts with $0$.
4. **The child for $y = \varepsilon$.** Only $S \to \varepsilon$ gives the empty string, because the other two rules write two symbols.

So there is exactly one tree: root $S \to 1S0S$, first child $S \to 1S0S$ with two $\varepsilon$ children, second child $S \to \varepsilon$. Its leftmost derivation is $S \Rightarrow 1S0S \Rightarrow 11S0S0S \Rightarrow 110S0S \Rightarrow 1100S \Rightarrow 1100$.

**Check.** The tree's leaves read $1, 1, \varepsilon, 0, \varepsilon, 0, \varepsilon$, which is $1100$. The tree has 4 nodes labelled $S$, and the derivation has 4 steps.

**Answer.** $1100$ has **exactly one parse tree** in $G_2$, so it is **unambiguous**, although $G_2$ is an ambiguous grammar.
:::

:::question Two rightmost derivations of 011010 {#l14-q-rightmost}
Ambiguity was defined with leftmost derivations. Show that $011010$ also has two different rightmost derivations in $G_2$: $S \to 1S0S \mid 0S1S \mid \varepsilon$. Say which tree of Slide 6 each one builds.
:::

:::solution
**Given.** $G_2$: $S \to 1S0S \mid 0S1S \mid \varepsilon$. The two trees of $011010$ on Slide 6. Left tree: root $0S1S$, first $S \to \varepsilon$, last $S \to 1S0S$ whose first $S \to \varepsilon$ and last $S \to 1S0S$ with two $\varepsilon$ children. Right tree: the same down to the last $S \to 1S0S$, whose first $S \to 0S1S$ with two $\varepsilon$ children and whose last $S \to \varepsilon$.

**Find.** A rightmost derivation for each tree.

**Method.** At each step replace the rightmost variable, using the rule the tree shows at that node.

**Left tree.**

1. $S \Rightarrow 0S1S$ (root).
2. $0S1S \Rightarrow 0S11S0S$ (root's last $S \to 1S0S$).
3. $0S11S0S \Rightarrow 0S11S01S0S$ (its last $S \to 1S0S$).
4. $0S11S01S0S \Rightarrow 0S11S01S0$ (last $S \to \varepsilon$).
5. $0S11S01S0 \Rightarrow 0S11S010$ (next $S \to \varepsilon$).
6. $0S11S010 \Rightarrow 0S11010$ (next $S \to \varepsilon$).
7. $0S11010 \Rightarrow 011010$ (root's first $S \to \varepsilon$).

**Right tree.**

1. $S \Rightarrow 0S1S$ (root).
2. $0S1S \Rightarrow 0S11S0S$ (root's last $S \to 1S0S$).
3. $0S11S0S \Rightarrow 0S11S0$ (its last $S \to \varepsilon$).
4. $0S11S0 \Rightarrow 0S110S1S0$ (its first $S \to 0S1S$).
5. $0S110S1S0 \Rightarrow 0S110S10$ (last $S \to \varepsilon$).
6. $0S110S10 \Rightarrow 0S11010$ (next $S \to \varepsilon$).
7. $0S11010 \Rightarrow 011010$ (root's first $S \to \varepsilon$).

The two derivations split at step 3: in $0S11S0S$ the rightmost $S$ gets $1S0S$ on the left and $\varepsilon$ on the right.

**Check.** Each derivation has 7 steps, one per node labelled $S$ of its tree, as the leftmost derivations of the same trees have. In every step of both, no variable stands to the right of the one replaced.

**Answer.** $011010$ has **two different rightmost derivations**, one for each tree of Slide 6. Two trees give two rightmost derivations just as they give two leftmost ones, so either kind of derivation shows ambiguity.
:::

:::question Two derivations, one tree {#l14-q-one-tree}
A classmate looks at the grammar $S \to AB$, $A \to a$, $B \to b$ and says: "The string $ab$ has two derivations, $S \Rightarrow AB \Rightarrow aB \Rightarrow ab$ and $S \Rightarrow AB \Rightarrow Ab \Rightarrow ab$, so this grammar is ambiguous." Is the classmate right?
:::

:::solution
**Answer.** No. The two derivations build the same parse tree, so they are one way of generating $ab$ written in two orders. The grammar is unambiguous: every string it generates has exactly one leftmost derivation.

**Why.**

1. The first derivation is leftmost and the second is rightmost. Both apply $S \to AB$ at the root, $A \to a$ at the left child and $B \to b$ at the right child.
2. A parse tree records which rule is applied at which node, and not the order. Both derivations give the root two children $A$, $B$, with the leaves $a$ and $b$ under them: one tree.
3. The definition counts leftmost derivations. $ab$ has only one: after $S \Rightarrow AB$ the leftmost variable is $A$, and its only rule is $A \to a$; then $B$ has only $B \to b$.
4. The grammar generates only $ab$, because each variable has one rule. So every string of the language has one leftmost derivation, and the grammar is unambiguous.

**Common wrong answer.** "Two derivations means ambiguous." Many derivations are just reorderings of one tree. Only two leftmost derivations, or two trees, count.
:::

:::question The classic expression grammar {#l14-q-expression}
The grammar $E \to E{+}E \mid E{*}E \mid a$ describes sums and products of $a$s.

- **(a)** Show that it is ambiguous, using the string $a{+}a{*}a$.
- **(b)** The grammar $E \to E{+}T \mid T$, $T \to T{*}F \mid F$, $F \to a$ generates the same strings. Give the leftmost derivation of $a{+}a{*}a$ in it, and say which grouping its tree gives.
:::

:::solution
**Given.** $G_7$: $E \to E{+}E \mid E{*}E \mid a$. $G_8$: $E \to E{+}T \mid T$, $T \to T{*}F \mid F$, $F \to a$. The string $a{+}a{*}a$.

**Find.** (a) Two leftmost derivations of $a{+}a{*}a$ in $G_7$. (b) Its leftmost derivation in $G_8$ and the grouping.

**Method.** Two different leftmost derivations show ambiguity. A tree's grouping is read from its root: the root's rule is the operation done last.

**(a) Two derivations in $G_7$.**

1. **Root $E \to E{+}E$:** $E \Rightarrow E{+}E \Rightarrow a{+}E \Rightarrow a{+}E{*}E \Rightarrow a{+}a{*}E \Rightarrow a{+}a{*}a$. The product sits under the $+$, so this tree groups $a{+}(a{*}a)$.
2. **Root $E \to E{*}E$:** $E \Rightarrow E{*}E \Rightarrow E{+}E{*}E \Rightarrow a{+}E{*}E \Rightarrow a{+}a{*}E \Rightarrow a{+}a{*}a$. The sum sits under the $*$, so this tree groups $(a{+}a){*}a$.

The two differ at step 1, so $G_7$ is ambiguous. The two trees mean different things: with $a = 2$, the first gives $2 + (2 \times 2) = 2 + 4 = 6$ and the second $(2 + 2) \times 2 = 4 \times 2 = 8$.

**(b) The derivation in $G_8$.**

1. $E \Rightarrow E{+}T$: a sum is split at its last $+$.
2. $E{+}T \Rightarrow T{+}T$.
3. $T{+}T \Rightarrow F{+}T$.
4. $F{+}T \Rightarrow a{+}T$.
5. $a{+}T \Rightarrow a{+}T{*}F$.
6. $a{+}T{*}F \Rightarrow a{+}F{*}F$.
7. $a{+}F{*}F \Rightarrow a{+}a{*}F$.
8. $a{+}a{*}F \Rightarrow a{+}a{*}a$.

The root uses $E \to E{+}T$, and the product $a{*}a$ is built inside the $T$ on the right, so the tree groups $a{+}(a{*}a)$: products before sums.

**Check.**

- (a): the two step 1s use different rules at the root, $E \to E{+}E$ and $E \to E{*}E$, so the trees differ.
- (b): at step 1 the alternative $E \Rightarrow T$ cannot work, because a $T$ never produces a $+$; so the root's rule is forced. The derivation has 8 steps for 8 nodes labelled with variables: the root $E$, the $E$ below it, then $T$ and $F$ on the left, and on the right two $T$s and two $F$s.

**Answer.** (a) $G_7$ is **ambiguous**: $a{+}a{*}a$ has two leftmost derivations, grouping $a{+}(a{*}a)$ and $(a{+}a){*}a$. (b) In $G_8$ the only leftmost derivation is the 8 step one above, and its tree groups **$a{+}(a{*}a)$**.
:::

:::question Which drawings are parse trees {#l14-q-tree-properties}
For $G_1$: $S \to 0S1 \mid \varepsilon$, a classmate draws three trees for $01$. Say for each whether it is a parse tree, naming the property of Slide 7 it breaks if it is not.

- **(a)** Root $S$ with children $0$, $S$, $1$; that $S$ has the single child $\varepsilon$.
- **(b)** Root $S$ with children $0$, $S$, $1$, $\varepsilon$.
- **(c)** Root $S$ with children $0$, $S$, $1$, and nothing below that $S$.
:::

:::solution
**Given.** $G_1$: $S \to 0S1 \mid \varepsilon$. The properties of Slide 7: internal nodes are variables; leaves are terminals or $\varepsilon$; an $\varepsilon$ leaf is its parent's only child; a node $A$ with children $X_1 \dots X_k$ needs the rule $A \to X_1 \dots X_k$.

**Find.** (a), (b), (c): is each drawing a parse tree, and if not, which property fails.

**Method.** Check every node against the four properties.

**(a) The first drawing.**

1. The root has children $0$, $S$, $1$, and $S \to 0S1$ is a rule of $G_1$.
2. The inner $S$ has the single child $\varepsilon$, and $S \to \varepsilon$ is a rule.
3. Every leaf is $0$, $1$ or $\varepsilon$, and the $\varepsilon$ has no sibling.

So it is **a parse tree**; its leaf string is $0 \cdot \varepsilon \cdot 1 = 01$.

**(b) The second drawing.**

1. The root has four children, $0$, $S$, $1$, $\varepsilon$, and $G_1$ has no rule $S \to 0S1\varepsilon$ with four right side symbols.
2. The $\varepsilon$ leaf has three siblings, so it is not the only child of its parent.
3. The middle $S$ has no children, so a variable is a leaf.

So it is **not a parse tree**.

**(c) The third drawing.**

1. The root has children $0$, $S$, $1$, which matches the rule $S \to 0S1$.
2. The middle $S$ has no children, so it is a leaf labelled with a variable. That breaks "every leaf is a terminal or $\varepsilon$".

So it is **not a parse tree**: the derivation stopped at $0S1$, before the string was finished.

**Check.** Only (a) has the leaf string $01$ made of terminals alone. In (c) the leaves read $0S1$, which is not a string of the language.

**Answer.** (a) **is** a parse tree of $01$. (b) **is not**: no rule $S \to 0S1\varepsilon$, an $\varepsilon$ with siblings, and a variable leaf. (c) **is not**: a variable leaf.
:::

## Practice sheet problems {slides:none} {#l14-practice-sheets}

These problems apply the chapter’s methods to the tutorial sheets and practice banks.

:::question A grammar for either of two equalities {#l14-q-cp-3}
From Practice Questions on CFG/PDA, Question 3. $A=\{a^ib^jc^k\mid i,j,k\ge0,\ i=j\text{ or }j=k\}$. Give a CFG for $A$. Is your grammar ambiguous? Explain.
:::

:::solution
**Given.** $A=\{a^ib^jc^k\mid i,j,k\ge0,\ i=j\text{ or }j=k\}$.

**Find.** Give a CFG for $A$. Is your grammar ambiguous? Explain.

**Method.** Give a separate start choice to each equality. Look for a word that can use either choice.

$S \to PC \mid DQ$, $P \to aPb \mid \varepsilon$, $Q \to bQc \mid \varepsilon$, $C \to cC \mid \varepsilon$, $D \to aD \mid \varepsilon$. $PC$ pairs $a,b$ before appending free $c$ symbols. $DQ$ first supplies free $a$ symbols and then pairs $b,c$. For either equality, use its common count as the number of wraps. The word $abc$ satisfies both equalities. Here are its two leftmost derivations, with each step expanding the first variable.

1. $S \Rightarrow PC$.
2. $PC \Rightarrow aPbC$.
3. $aPbC \Rightarrow abC$.
4. $abC \Rightarrow abcC$.
5. $abcC \Rightarrow abc$.

1. $S \Rightarrow DQ$.
2. $DQ \Rightarrow aDQ$.
3. $aDQ \Rightarrow aQ$.
4. $aQ \Rightarrow abQc$.
5. $abQc \Rightarrow abc$. An attempted derivation of $abbc$ fails before the end. The $PC$ branch can match one $b$ to the one $a$, and the $DQ$ branch can match one $b$ to the one $c$. Both leave the second $b$ unexplained.

**Common wrong answer.** Two start alternatives alone do not prove ambiguity. A witness word has to arise from both choices, as $abc$ does here.

**Check.** The two parse trees for $abc$ differ at the root, where one has children $P,C$ and the other $D,Q$. This independently distinguishes their structures.

**Answer.** The displayed CFG generates $A$ and is ambiguous.
:::

:::question Derive and parse a regular expression {#l14-q-cp-5b}
From Practice Questions on CFG/PDA, Question 5b. The terminal set is $\{0,1,(,),\cup,*,\varnothing,e\}$. These are the symbols of regular expressions over $\{0,1\}$. The target is $(0\cup(10)^*1)^*$. Using the grammar from Question 5a ({{q:l12-q-cp-5a}}), give a derivation and the corresponding parse tree.
:::

:::solution
**Given.** The terminal set is $\{0,1,(,),\cup,*,\varnothing,e\}$. These are the symbols of regular expressions over $\{0,1\}$. The target is $(0\cup(10)^*1)^*$.

**Find.** Using the grammar from Question 5a ({{q:l12-q-cp-5a}}), give a derivation and the corresponding parse tree.

**Method.** Apply the syntax productions from the outside in and expand the leftmost variable each time.

$E \to E\\cup C \mid C$, $C \to CF \mid F$, $F \to F^* \mid P$, $P \to (E) \mid 0 \mid 1 \mid \\varnothing \mid e$.

The outer star belongs to $F$. Its argument is a parenthesized $E$. Inside those parentheses the union joins $0$ and a concatenation of two factors, $(10)^*$ and $1$.

1. $E \Rightarrow C$.
2. $C \Rightarrow F$.
3. $F \Rightarrow F^*$.
4. $F^* \Rightarrow P^*$.
5. $P^* \Rightarrow (E)^*$.
6. $(E)^* \Rightarrow (E\cup C)^*$.
7. $(E\cup C)^* \Rightarrow (C\cup C)^*$.
8. $(C\cup C)^* \Rightarrow (F\cup C)^*$.
9. $(F\cup C)^* \Rightarrow (P\cup C)^*$.
10. $(P\cup C)^* \Rightarrow (0\cup C)^*$.
11. $(0\cup C)^* \Rightarrow (0\cup CF)^*$.
12. $(0\cup CF)^* \Rightarrow (0\cup FF)^*$.
13. $(0\cup FF)^* \Rightarrow (0\cup F^*F)^*$.
14. $(0\cup F^*F)^* \Rightarrow (0\cup P^*F)^*$.
15. $(0\cup P^*F)^* \Rightarrow (0\cup(E)^*F)^*$.
16. $(0\cup(E)^*F)^* \Rightarrow (0\cup(C)^*F)^*$.
17. $(0\cup(C)^*F)^* \Rightarrow (0\cup(CF)^*F)^*$.
18. $(0\cup(CF)^*F)^* \Rightarrow (0\cup(FF)^*F)^*$.
19. $(0\cup(FF)^*F)^* \Rightarrow (0\cup(PF)^*F)^*$.
20. $(0\cup(PF)^*F)^* \Rightarrow (0\cup(1F)^*F)^*$.
21. $(0\cup(1F)^*F)^* \Rightarrow (0\cup(1P)^*F)^*$.
22. $(0\cup(1P)^*F)^* \Rightarrow (0\cup(10)^*F)^*$.
23. $(0\cup(10)^*F)^* \Rightarrow (0\cup(10)^*P)^*$.
24. $(0\cup(10)^*P)^* \Rightarrow (0\cup(10)^*1)^*$.

In this tree notation a parent is followed by its ordered children in brackets. The quoted parentheses, star and union signs are terminal leaves.

```text
E[C[F[
  F[P["(", E[
    E[C[F[P[0]]]],
    "∪",
    C[C[F[F[P["(", E[C[C[F[P[1]]], F[P[0]]]], ")"]], "*"]], F[P[1]]]
  ], ")"]],
  "*"
]]]
```

Deleting the final right parenthesis before the outer star makes the derivation get stuck. The outer atom still needs its closing parenthesis, and no rule for a parenthesized atom drops it.

**Check.** Read the leaves from left to right. They are opening parenthesis, 0, union, opening parenthesis, 1, 0, closing parenthesis, star, 1, closing parenthesis, star.

**Answer.** The leftmost derivation and its ordered tree both yield the target expression.
:::

:::question Bounds on the height of a derivation tree {#l14-q-cp-9}
From Practice Questions on CFG/PDA, Question 9. In a CFG $G=(V,T,S,P)$ each production is $A\to v$ with $|v|=k$ for a fixed $k>1$. Take $w\in L(G)$ and let $h$ be the height in edges of a derivation tree of $w$. Show $\log_k |w|\le h\le (|w|-1)/(k-1)$.
:::

:::solution
**Given.** In a CFG $G=(V,T,S,P)$ each production is $A\to v$ with $|v|=k$ for a fixed $k>1$. Take $w\in L(G)$ and let $h$ be the height in edges of a derivation tree of $w$.

**Find.** Show $\log_k |w|\le h\le (|w|-1)/(k-1)$.

**Method.** Bound the leaves from above by depth, then count how many leaves are required by the internal nodes.

1. A subtree of height zero has one leaf. A subtree of height at most $d>0$ has at most $k$ children, each with at most $k^{d-1}$ leaves by induction. So it has at most $k^d$ leaves. With $d=h$, the leaves are the $|w|$ terminal occurrences and $\log_k|w|\le h$.
2. Let $I$ be the count of internal nodes. Every internal node contributes $k$ outgoing edges, giving $kI$ edges. Every node except the root has one incoming edge, giving $I+|w|-1$ edges.
3. Thus $(k-1)I=|w|-1$. A root-to-leaf path of length $h$ visits $h$ internal nodes. Hence $h\le I=(|w|-1)/(k-1)$.

**Check.** A complete tree of depth $h$ has $k^h$ leaves. A tree made by continuing just one child at each level gains $k-1$ leaves per expansion from an initial single leaf, giving $1+h(k-1)$. These attain the two bounds and check their direction.

**Answer.** $\log_k |w|\le h\le (|w|-1)/(k-1)$ for any such derivation tree.
:::

:::question Are the two programming grammars context-free? {#l14-q-cp-26}
From Practice Questions on CFG/PDA, Question 26. Both grammars have $\mathrm{stmnt}\to\mathrm{WHILE}(\mathrm{expr})\,\mathrm{stmnt}\mid\mathrm{OTHER}$ and $\mathrm{expr}\to\mathrm{ID}$. Grammar $G_2$ additionally has $\mathrm{expr}\to\mathrm{expr}+\mathrm{expr}\mid\mathrm{expr}*\mathrm{expr}$. Capitalized names denote terminal tokens. Which of the two grammars are context-free? Give a reason.
:::

:::solution
**Given.** Both grammars have $\mathrm{stmnt}\to\mathrm{WHILE}(\mathrm{expr})\,\mathrm{stmnt}\mid\mathrm{OTHER}$ and $\mathrm{expr}\to\mathrm{ID}$. Grammar $G_2$ additionally has $\mathrm{expr}\to\mathrm{expr}+\mathrm{expr}\mid\mathrm{expr}*\mathrm{expr}$. Capitalized names denote terminal tokens.

**Find.** Which of the two grammars are context-free? Give a reason.

**Method.** Inspect the left side of every rule and identify punctuation used in the language.

1. Each statement rule rewrites the single variable $\mathrm{stmnt}$. Each expression rule rewrites the single variable $\mathrm{expr}$, including the two recursive expression rules of $G_2$.
2. Literal parentheses and the operators on the right are terminal punctuation. The uppercase words are the named terminals. A single variable on the left allows rewriting regardless of its neighbors.

3. For instance, in $G_2$, apply the statement rule to get $\mathrm{WHILE}(\mathrm{expr})\mathrm{stmnt}$, expand the expression with $+$, replace its two expression variables with $\mathrm{ID}$ one at a time, then replace $\mathrm{stmnt}$ with $\mathrm{OTHER}$. In $G_1$, the attempt to get the same word fails at the first expression expansion because the only choice is $\mathrm{ID}$.

**Common wrong answer.** Rejecting $G_2$ because its expressions can be ambiguous confuses a property of parse trees with the required form of a production.

**Check.** As a separate test, $G_2$ can assign two structures to the expression with three operands joined by plus. Either plus can be the root. That does not affect the form of any left-hand side.

**Answer.** **Both $G_1$ and $G_2$ are CFGs.**
:::

## Quick Revision: Derivations, Parse Trees and Ambiguity {slides:none} {#l14-rev-ambiguity}

:::recap Derivations and trees {#l14-rev-trees}
- A leftmost derivation replaces ==the leftmost variable== at every step; a rightmost one ==the rightmost==. [Leftmost and rightmost](#l14-leftmost-rightmost)
- Every string in the middle of a derivation is a ==sentential form==. [Derivations](#l14-derivations)
- In a parse tree every internal node is ==a variable==, every leaf is ==a terminal or $\varepsilon$==, and an $\varepsilon$ leaf is ==the only child== of its parent. [Properties](#l14-tree-properties)
- A node $A$ with children $X_1 \dots X_k$ needs the rule ==$A \to X_1 \dots X_k$==. [Properties](#l14-tree-properties)
- The leaves read left to right, skipping $\varepsilon$, give ==the string==. [Parse trees](#l14-parse-trees)
:::

:::recap Ambiguity {#l14-rev-amb}
| Statement | True or false | Where |
| :- | :- | :- |
| A string is ambiguous when it has two leftmost derivations | ==true== | [0101](#l14-derivations-0101) |
| Two derivations of a string always show ambiguity | ==false==: they may be one tree | [0101](#l14-derivations-0101) |
| Two leftmost derivations and two parse trees are the same test | ==true== | [Ambiguous grammars](#l14-ambiguous-grammars) |
| $S \to 0S1 \mid \varepsilon$ is ambiguous | ==false== | [G1](#l14-g1-unique) |
| $S \to 1S0S \mid 0S1S \mid \varepsilon$ is ambiguous | ==true==, for example $0101$ | [Ambiguous grammars](#l14-ambiguous-grammars) |
| A language is inherently ambiguous when ==every== grammar for it is ambiguous | true | [Ambiguous grammars](#l14-ambiguous-grammars) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| sentential form | sentential forms | #l14-derivations | Any string of variables and terminals that appears in a derivation from the start variable. |
| leftmost derivation | leftmost derivations; leftmost | #l14-leftmost-rightmost | A derivation that replaces the leftmost variable of the sentential form at every step. |
| rightmost derivation | rightmost derivations; rightmost | #l14-leftmost-rightmost | A derivation that replaces the rightmost variable of the sentential form at every step. |
| parse tree | parse trees | #l14-parse-trees | A rooted, ordered tree for a string: the root is the start variable, each internal node and its children form a rule, and the leaves read left to right give the string. |
| leaf string | | #l14-parse-trees | The string read off a parse tree's leaves from left to right, with every $\varepsilon$ skipped. |
| internal node | internal nodes | #l14-tree-properties | A node of a tree that has children; in a parse tree it is always labelled by a variable. |
| leaf | leaves | #l14-tree-properties | A node with no children; in a parse tree it is a terminal or $\varepsilon$. |
| ambiguous string | ambiguous | #l14-derivations-0101 | A string with at least two different leftmost derivations, or two parse trees, in a grammar. |
| ambiguous grammar | ambiguous grammars | #l14-ambiguous-grammars | A grammar that generates at least one string ambiguously. |
| unambiguous | unambiguous grammar | #l14-ambiguous-grammars | Having exactly one parse tree: said of a string, or of a grammar in which every string has one. |
| inherently ambiguous | inherent ambiguity | #l14-ambiguous-grammars | Said of a context-free language whose every grammar is ambiguous. |
| one tree | | | hide |
| different tree | | | hide |
| neither leftmost nor rightmost | | | hide |
| exactly one | | | hide |
:::
