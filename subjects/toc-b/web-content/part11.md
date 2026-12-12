# Chomsky Normal Form of CFG {slides:L15-1} {#l15-chomsky-normal-form-of-cfg}

A context-free grammar (CFG) may have rules of any shape. Its right sides can be long, some rules erase a variable, and some only rename one variable into another. That freedom makes grammars easy to write but hard to reason about. This chapter shows that every context-free grammar can be rewritten, without changing its language, so that every rule has one of two tiny shapes. That shape is the Chomsky Normal Form (CNF), and later algorithms, such as the membership test of the next lecture, rely on it.

## Normal Forms {slides:L15-2} {#l15-normal-forms}

Two grammars for the same language can look very different. An algorithm that reads grammars is much simpler if it may assume that every rule has one fixed shape.

[Slide L15-2](#slide:L15-2) writes:

**A CFG is said to be in Normal form when every production rule of grammar has some specific form/restrictions.**

It adds a condition: **these restrictions should not hamper the language generating power of the CFG.** In other words, a normal form is useful only if every context-free language (CFL) still has a grammar in that form. A restriction that lost some languages would make the grammars easier to read but less powerful.

{slides:L15-3}

[Slide L15-3](#slide:L15-3) says that grammars are often required in a normal form, and names the one this chapter studies. The slide writes:

**One of the simplest and most useful normal forms is known as the Chomsky Normal Form (CNF).**
 The slide's title for this step is "Simplification of CFG", because reaching the normal form also removes rules that do nothing useful.

## The Chomsky Normal Form {slides:L15-4} {#l15-cnf-definition}

The aim is a grammar in which every step of a derivation does one simple thing. Each step either splits one variable into exactly two, or turns one variable into one letter.

:::keyidea Two shapes only
In CNF every rule either replaces a variable by exactly two variables, or replaces a variable by exactly one terminal. The only exception is $S \to \varepsilon$ for the start variable, when the language contains the empty string.
:::

[Slide L15-4](#slide:L15-4) gives the definition. A context-free grammar is in CNF if every rule is of the form

$$
A \to BC \qquad \text{or} \qquad A \to a
$$

where $a$ is any terminal and $A$, $B$ and $C$ are any variables, with three conditions:

- $B$ and $C$ may not be the start variable: $B, C \in V - \{S\}$, where $V$ is the set of variables of [the 4-tuple](#l12-cfg-formal-definition) and $S$ the start variable.
- The rule $S \to \varepsilon$ is allowed when the language contains the empty string. The slides write the empty string as ∈; these notes write $\varepsilon$.
- So $\varepsilon$ may appear only as the right side of the start variable, and every other right side is exactly 2 variables or a single terminal.

For example, the grammar $S \to AB$, $A \to AB \mid a$, $B \to b$ is in CNF: $AB$ is two variables, neither of them the start variable, and $a$ and $b$ are single terminals. The grammar $S \to aB$, $B \to b$ is not: $aB$ mixes a terminal and a variable. Nor is $S \to ABC$, with three variables, or $A \to B$, which is a single variable.

### Why CNF: Exactly 2n − 1 Steps {slides:L15-5} {#l15-why-cnf}

In a general grammar a derivation of a short string can be very long. Unit rules rename variables back and forth, and ε rules create variables only to erase them again. In CNF this cannot happen, and the length of a derivation is fixed by the length of the string.

[Slide L15-5](#slide:L15-5) writes: **The key advantage is that in Chomsky Normal Form, every derivation of a string of n letters has exactly 2n − 1 steps.** This holds for $n \ge 1$; the empty string, when the language has it, takes 1 step, $S \Rightarrow \varepsilon$.

Here is why, counting how a step changes the sentential form.

1. A derivation starts from one symbol, the start variable, and ends with $n$ terminals.
2. A step $A \to BC$ replaces one variable by two, so the form grows by 1 symbol. To grow from 1 symbol to $n$ symbols takes exactly $n - 1$ such steps.
3. A step $A \to a$ replaces one variable by one terminal, so the form keeps its length and gains one terminal. Each of the $n$ terminals is made by exactly one such step: $n$ steps.
4. No other rule exists, so the total is $(n - 1) + n = 2n - 1$.

For example, in the CNF grammar $S \to AB$, $A \to AB \mid a$, $B \to b$, the string $abb$ has $n = 3$:

$$
S \Rightarrow AB \Rightarrow ABB \Rightarrow aBB \Rightarrow abB \Rightarrow abb
$$

That is 5 steps: 2 of the form $A \to BC$ ($S \to AB$, $A \to AB$) and 3 of the form $A \to a$, and $2 \times 3 - 1 = 6 - 1 = 5$.

The slide draws the consequence:

**one can determine if a string is in the language by exhaustive search of all derivations.**
 For a string $w$ of length $n$, list every derivation with exactly $2n - 1$ steps. There are finitely many, because each step chooses among finitely many rules and positions. If one of them ends in $w$, then $w$ is in the language; if none does, it is not. The slide admits that this worst case **is somehow larger but at least it is solvable**. The number of derivations grows exponentially with $n$, so the search always ends but is slow.

### Binary Parse Trees and CYK {slides:L15-6} {#l15-binary-trees}

A [parse tree](#l14-parse-trees) of a CNF grammar has a very regular shape, which the slide points out.

[Slide L15-6](#slide:L15-6) writes: **CNF grammar will also generate a Binary Parse Tree.** Each node for a rule $A \to BC$ has exactly two children, both variables, and each node for a rule $A \to a$ has exactly one child, a leaf. So the part of the tree made of variables is a binary tree. The slide adds a remark about the Cocke Younger Kasami (CYK) algorithm:

**This form of grammar is generally used by "CYK" algorithm for membership problem of CFG.**

That algorithm, taught in [the next lecture](#l16-cyk), fills a table from the binary splits of the string.

{{fig:l15-binary-tree}} draws the tree of the derivation of $abb$ above.

:::diagram l15-binary-tree
The parse tree of $abb$ in the CNF grammar $S \to AB$, $A \to AB \mid a$, $B \to b$: every variable has two variable children or one terminal child.
:::

:::explain
The root is $S$. The blue nodes use a rule $A \to BC$ and have exactly two children; the green nodes use a rule $A \to a$ and have exactly one leaf below them. Read the leaves from left to right to get $abb$. Count the blue nodes and the green nodes, and check that they are $n - 1 = 2$ and $n = 3$.
:::

## Every CFL Has a CNF Grammar {slides:L15-7} {#l15-cnf-theorem}

Knowing that CNF is convenient is useless unless every context-free language has such a grammar. [Slide L15-7](#slide:L15-7) says it does: **Every CFL has a CFG in CNF form.**

The slide states it as a theorem with an algorithm:

**There is an algorithm to construct a grammar G\` in CNF that is equivalent to a CFG G.**

G\` is the slide's way of writing $G'$, a second grammar. Equivalent means that $L(G') = L(G)$. The slide explains how:

**The algorithm has several stages wherein rules that violate the conditions are replaced with equivalent ones that are satisfactory.**
 Each stage removes one kind of bad rule and adds rules that do the same job in an allowed shape, so the language never changes.

The method slides number six stages, L15-8 to L15-24. [Slide L15-25](#slide:L15-25) summarises them as three. The worked example of L15-26 to L15-36 labels its stages Step 1 to Step 5, because it skips useless symbols. These notes use the six stages of the method slides throughout. {{fig:l15-pipeline}} shows the six stages and how the other two numberings map onto them.

:::diagram l15-pipeline
The six stages of the CNF conversion, as the method slides number them, with the three-step summary of L15-25 and the five steps of the worked example mapped onto them.
:::

:::explain
Read the boxes from left to right: each is one stage, with the kind of rule it removes. The amber brackets above group them as the summary of L15-25 does. Its Step 1 is stage 1, its Step 2 the three cleaning stages, and its Step 3 the last two. The labels below give the step numbers that the worked example uses; stage 4 has none there, because the example has no useless symbols. Find the stage that the worked example calls "Step 4".
:::

## Removing ε Rules, Unit Rules and Useless Symbols {slides:L15-8} {#l15-removing-null-unit-useless}

The first four stages clean the grammar. They do not yet give the two CNF shapes. But they remove every rule that would spoil them: rules that erase, rules that only rename, and variables that serve no purpose.

### Stage 1: A New Start Variable {slides:L15-8} {#l15-stage1}

In CNF the start variable may not appear on a right side. Many grammars break this, for example $S \to ASB$, where $S$ calls itself.

[Slide L15-8](#slide:L15-8) names the stage.

{slides:L15-9}

[Slide L15-9](#slide:L15-9) gives it:

**First, we add a new start variable $S_0$ and the rule $S_0 \to S$, where S was the original start variable.**

The language does not change, because $S_0$ can do nothing but become $S$. The slide adds that **this change guarantees that the start variable doesn't occur on the right-hand side of any rule**. That holds because $S_0$ is brand new, so no rule mentions it on the right.

### Stage 2: Removing ε Rules {slides:L15-10} {#l15-stage2}

A rule $A \to \varepsilon$ lets a variable vanish in the middle of a derivation. CNF allows that only for the start variable, so every other ε rule must go, without losing the strings it helped to make.

[Slide L15-10](#slide:L15-10) names the stage.

{slides:L15-11}

[Slide L15-11](#slide:L15-11) gives it. Remove an ε rule $A \to \varepsilon$, where $A$ is not the start variable. Then, for every occurrence of $A$ on the right side of a rule, add a new rule with that occurrence deleted. The slide's example, with $u$, $v$, $u_1$, $u_2$, $u_3$ standing for any strings:

| Before | After removing $A \to \varepsilon$ |
| :- | :- |
| $A \to \varepsilon$ | (removed) |
| $B \to uAv$ | $B \to uAv \mid uv$ |
| $C \to u_1Au_2Au_3$ | $C \to u_1Au_2Au_3 \mid u_1u_2Au_3 \mid u_1Au_2u_3 \mid u_1u_2u_3$ |

The new rules do in one step what "use $A$, then let $A$ vanish" did in two, so the language is unchanged. Each occurrence of $A$ may be kept or deleted on its own. So a right side with 2 occurrences gives $2 \times 2 = 4$ versions, as in the row for $C$, and one with $k$ occurrences gives $2^k$. The slide calls the result an **ε-free CFG**.

Two points the slide leaves to the example (additions):

- Removing $A \to \varepsilon$ can create a new ε rule. If $B \to A$, deleting $A$ gives $B \to \varepsilon$, which must then be removed in turn. A variable that can derive $\varepsilon$ is called **nullable**: here $A$ and then $B$.
- A rule that has already been removed is not added back. And a version that would be $S \to S$ is left out, because it changes nothing.

### Stage 3: Removing Unit Rules {slides:L15-12} {#l15-stage3}

A **unit rule** has a single variable on the right, such as $A \to B$. It only renames one variable into another, which CNF does not allow.

[Slide L15-12](#slide:L15-12) names the stage.

{slides:L15-13}

[Slide L15-13](#slide:L15-13) gives it. Remove a unit rule $A \to B$. Then, whenever a rule $B \to u$ appears, add the new rule $A \to u$. Repeat until no unit rules remain. The new rules let $A$ jump straight to whatever $B$ could become, so no string is lost.

{slides:L15-14}

[Slide L15-14](#slide:L15-14) shows it on the smallest case. The grammar has $A \to B$ and $B \to u$. Removing $A \to B$ leaves $B \to u$ and adds $A \to u$. A derivation $A \Rightarrow B \Rightarrow u$ of two steps becomes $A \Rightarrow u$ in one.

If a copied rule is itself a unit rule, it is removed in turn by the same method. A unit rule that was already removed is not added back.

### Stage 4: Removing Useless Symbols {slides:L15-15} {#l15-stage4}

Some variables can never take part in making a string of terminals. Their rules only make the grammar bigger, so they are removed.

[Slide L15-15](#slide:L15-15) names the stage.

{slides:L15-16}

[Slide L15-16](#slide:L15-16) names the two kinds of useless symbol:

- A **non-generating** symbol is a variable that cannot derive any string of terminals. The slide writes: **Eliminate the variables which can't derive any terminal symbols from the given grammar.**
- A **non-reachable** symbol is a variable that never appears in any sentential form, because no derivation from the start variable reaches it. The slide writes: **Remove the variables which are never present in sentential form of grammar.**

Removing a variable means removing every rule that has it on either side. After both removals the grammar has no useless symbols.

The order matters: remove non-generating symbols first, then non-reachable ones. Removing a non-generating variable deletes rules, and that can leave another variable that is no longer reached from the start. The two examples of the slides show this.

{slides:L15-17}

[Slide L15-17](#slide:L15-17) works the first example.

**Given.** $S \to AB \mid a$, $A \to BC \mid b$, $B \to BD$, $D \to a$. The variable $C$ has no rules.

**Find.** The grammar with no useless symbols.

**Method.** Remove non-generating variables, then non-reachable ones.

1. **Generating variables.** $S \to a$ and $D \to a$ reach terminals at once, and $A \to b$ too. $B \to BD$ needs $B$ itself, so $B$ never finishes, and $C$ has no rule. Non-generating: $\mathbf{B}$ and $\mathbf{C}$.
2. **Remove them.** $S \to AB$ and $A \to BC$ go, and so does $B \to BD$. Left: $S \to a$, $A \to b$, $D \to a$.
3. **Reachable variables.** From $S$ the only rule is $S \to a$, which mentions no variable. So $A$ and $D$ are non-reachable.
4. **Remove them.** Left: $\mathbf{S \to a}$.

**Check.** Do it in the other order. From $S$, the rules reach $A$ and $B$ ($S \to AB$), then $C$ ($A \to BC$) and $D$ ($B \to BD$): every variable is reachable, so nothing goes. Then removing the non-generating $B$ and $C$ leaves $S \to a$, $A \to b$, $D \to a$, in which $A$ and $D$ are useless but still there. The wrong order leaves two useless variables, which is why the slide's order is the right one.

{slides:L15-18}

[Slide L15-18](#slide:L15-18) works a second example in the same order.

**Given.** $S \to ABC \mid BaB$, $A \to aA \mid aaa \mid BaC$, $B \to bBb \mid a$, $C \to CA \mid AC$.

**Find.** The grammar with no useless symbols.

**Method.** Remove non-generating variables, then non-reachable ones.

1. **Generating variables.** $B \to a$ and $A \to aaa$ make terminals. $S \to BaB$ then makes terminals too. Every rule of $C$ needs $C$ again, so $C$ is non-generating.
2. **Remove $C$.** $S \to ABC$ and $A \to BaC$ go, and both rules of $C$. Left: $S \to BaB$, $A \to aA \mid aaa$, $B \to bBb \mid a$.
3. **Reachable variables.** From $S \to BaB$ only $B$ is reached, and $B$'s rules mention only $B$. So $A$ is non-reachable.
4. **Remove $A$.** Left: $\mathbf{S \to BaB}$, $\mathbf{B \to bBb \mid a}$.

**Check.** The result still makes strings: $S \Rightarrow BaB \Rightarrow aaB \Rightarrow aaa$, and $B \Rightarrow bBb \Rightarrow bab$. In the other order, $A$ is reachable before $C$ is removed ($S \to ABC$), so $A \to aA \mid aaa$ would survive as an unreachable leftover.

{{fig:l15-useless-order}} draws both orders for the first example.

:::diagram l15-useless-order
Useless symbols in the grammar of L15-17, removed in the right order (non-generating first, top) and in the wrong order (non-reachable first, bottom).
:::

:::explain
Each row is one order, read from left to right. In each box, the rules in red are the ones the next arrow removes. In the top row $B$ and $C$, which cannot make terminals, go first, and then $A$ and $D$, which the start can no longer reach; only $S \to a$ is left, in green. In the bottom row the reachability test finds nothing to remove, and after $B$ and $C$ go, $A$ and $D$ stay behind in the amber box. Find the two rules that the wrong order leaves in the grammar.
:::

### Where the Grammar Stands Now {slides:L15-19} {#l15-after-cleaning}

After stages 2, 3 and 4 the grammar has no ε rules except possibly for the start, no unit rules and no useless symbols. [Slide L15-19](#slide:L15-19) describes what is left: every rule is now

- $A \to a$, a single terminal, or
- $A \to \alpha$, where $\alpha$ is a string of **two or more** terminals or variables.

A right side cannot be one variable, because unit rules are gone, and it cannot be empty, because ε rules are gone.

{slides:L15-20}

[Slide L15-20](#slide:L15-20) states this as a theorem. If $L$ is a context-free language, then there is a CFG for $L - \{\varepsilon\}$ that has no ε productions, no unit productions and no useless symbols. So every right side is either a single terminal or has length at least 2. The theorem speaks of $L - \{\varepsilon\}$ because a grammar with no ε rule at all cannot make the empty string. When $\varepsilon \in L$, the conversion keeps the one rule $S_0 \to \varepsilon$, which CNF allows.

:::pitfall Mistakes in the cleaning stages
- **Forgetting the ε rules that removal creates.** In a grammar with $B \to A$ and $A \to \varepsilon$, removing $A \to \varepsilon$ adds $B \to \varepsilon$. It is tempting to stop after the original ε rules, but $B \to \varepsilon$ must go too.
- **Deleting only some occurrences.** For $C \to u_1Au_2Au_3$ all $2^2 = 4$ versions are needed. Keeping only $u_1u_2u_3$ loses the strings where just one $A$ vanishes.
- **Removing unreachable symbols first.** In L15-17 that order leaves $A \to b$ and $D \to a$ behind.
:::

## The Full Conversion {slides:L15-21} {#l15-cnf-conversion}

After cleaning, a right side is either one terminal or two or more symbols. Two problems remain: right sides longer than two, and terminals standing beside other symbols. The last two stages fix them.

### Stage 5: Shortening Long Right Sides {slides:L15-21} {#l15-stage5}

A rule such as $A \to BCD$ has three symbols on the right, and CNF allows two. The idea is to split off one symbol at a time, handing the rest to a new variable.

[Slide L15-21](#slide:L15-21) names the stage.

{slides:L15-22}

[Slide L15-22](#slide:L15-22) gives it. Replace each rule $A \to u_1u_2 \cdots u_k$, with $k \ge 3$ and each $u_i$ a variable or a terminal, by the chain

$$
A \to u_1A_1, \quad A_1 \to u_2A_2, \quad A_2 \to u_3A_3, \quad \dots, \quad A_{k-2} \to u_{k-1}u_k
$$

The $A_i$ are new variables, one set for each long rule. The chain makes exactly the same string: $A \Rightarrow u_1A_1 \Rightarrow u_1u_2A_2 \Rightarrow \dots \Rightarrow u_1 \cdots u_k$. A rule of length $k$ becomes $k - 1$ rules of length 2, with $k - 2$ new variables. For example, $A \to BCD$ has $k = 3$: it becomes $A \to BA_1$ and $A_1 \to CD$, with $3 - 2 = 1$ new variable.

{{fig:l15-shorten-chain}} shows the chain as a tree.

:::diagram l15-shorten-chain
Shortening $A \to u_1u_2u_3u_4$ by the chain of L15-22: $A \to u_1A_1$, $A_1 \to u_2A_2$, $A_2 \to u_3u_4$, so each node has two children.
:::

:::explain
The left side is the one long rule, with four children under $A$. The right side is the chain: each new variable, in blue, takes the first symbol of what is left and hands the rest down. Read the leaves of both sides from left to right and check that they are the same four symbols. Count the new variables and compare with $k - 2$.
:::

### Stage 6: Terminals in Pairs {slides:L15-23} {#l15-stage6}

After shortening, a right side of length 2 may still hold a terminal, as in $A \to aB$. CNF allows a terminal only alone.

[Slide L15-23](#slide:L15-23) names the stage.

{slides:L15-24}

[Slide L15-24](#slide:L15-24) gives it. If there is a rule $A \to uv$ where $u$ or $v$ is a terminal, say $u$, replace it by $A \to Uv$ and add the rule $U \to u$, where $U$ is a new variable. Repeat until no such rule remains. One new variable per terminal is enough, shared by every rule that needs that terminal. For example, $A \to aB$ becomes $A \to UB$ with $U \to a$, and $A \to ab$ becomes $A \to UV$ with $U \to a$ and $V \to b$.

### The Three-Step Summary {slides:L15-25} {#l15-summary}

[Slide L15-25](#slide:L15-25) sums up the conversion in three steps. Step 1 introduces a new start symbol. Step 2 eliminates ε rules, unit rules and useless symbols. Step 3 takes care of rules with more than two terminals or variables on the right side. Its Step 2 is stages 2, 3 and 4 of these notes, and its Step 3 is stages 5 and 6.

:::steps Converting a CFG to CNF {#l15-cnf-steps}
1. **Stage 1, new start.** Add $S_0 \to S$.
2. **Stage 2, ε rules.** While some rule $A \to \varepsilon$ with $A \ne S_0$ remains: remove it, and for each occurrence of $A$ on a right side add the version with that occurrence deleted.
   - *A version would be $X \to X$:* leave it out.
   - *A version would re-create an ε rule already removed:* leave it out.
   - *$S_0$ becomes nullable:* keep $S_0 \to \varepsilon$.
3. **Stage 3, unit rules.** While some rule $A \to B$ remains: remove it, and for each rule $B \to u$ add $A \to u$, unless that is a unit rule already removed.
4. **Stage 4, useless symbols.** Remove the non-generating variables, then the non-reachable ones, with every rule that mentions them.
5. **Stage 5, shortening.** Replace each rule with 3 or more symbols on the right by a chain of rules with 2.
6. **Stage 6, terminals.** In each right side of length 2, replace each terminal $a$ by a new variable $U_a$, and add $U_a \to a$ once.
:::

### Example 1, Stage by Stage {slides:L15-26} {#l15-example1}

The worked example of the slides converts one grammar all the way, one slide per change. The slides label the stages Step 1 to Step 5; the stage numbers of these notes are given beside them.

**Given.** The grammar of [Slide L15-26](#slide:L15-26):

$$
S \to ASB \mid ab \qquad A \to aASA \mid a \mid \varepsilon \qquad B \to SbS \mid A \mid bb
$$

**Find.** An equivalent grammar in CNF.

**Method.** Run the six stages of the steps card in order.

1. **Stage 1, new start (slide Step 1, [L15-26](#slide:L15-26)).** Add $S_0 \to S$. The other rules stay.

{slides:L15-27}

2. **Stage 2, ε rules (slide Step 2).** The nullable variables are $A$ ($A \to \varepsilon$) and then $B$ ($B \to A$). $S$ is not nullable: both its rules need a terminal ($ab$) or $S$ itself ($ASB$).
   - **Remove $A \to \varepsilon$ ([L15-27](#slide:L15-27), Step 2a).** $S \to ASB$ has one $A$: add $S \to SB$. $A \to aASA$ has two $A$s: delete the first, the second, or both, giving $aSA$, $aAS$ and $aS$. $B \to A$ gives $B \to \varepsilon$, a new ε rule. Now $S \to ASB \mid ab \mid SB$, $A \to aASA \mid a \mid aSA \mid aAS \mid aS$, $B \to SbS \mid bb \mid A \mid \varepsilon$.

{slides:L15-28}

   - **Remove $B \to \varepsilon$ ([L15-28](#slide:L15-28), Step 2b).** $S \to ASB$ gives $S \to AS$; $S \to SB$ would give $S \to S$, which is left out, as the slide notes. No other rule has $B$. Now $S \to ASB \mid ab \mid SB \mid AS$ and $B \to SbS \mid bb \mid A$.

{slides:L15-29}

3. **Stage 3, unit rules (slide Step 3).** The unit rules are $S_0 \to S$ and $B \to A$.
   - **Remove $S_0 \to S$ ([L15-29](#slide:L15-29), Step 3a).** $S_0$ gets all of $S$'s rules: $S_0 \to ASB \mid ab \mid SB \mid AS$.

{slides:L15-30}

   - **Remove $B \to A$ ([L15-30](#slide:L15-30), Step 3b).** $B$ gets all of $A$'s rules: $B \to SbS \mid bb \mid aASA \mid a \mid aSA \mid aAS \mid aS$.
4. **Stage 4, useless symbols (not on the slides).** Every variable generates a string ($S \to ab$, $A \to a$, $B \to bb$) and every variable is reached from $S_0$ ($S_0 \to ASB$). Nothing changes, which is why the slides skip this stage.

{slides:L15-31}

5. **Stage 5, shortening (slide Step 4).** The long right sides are $ASB$, $aASA$, $aSA$, $aAS$ and $SbS$. The slides group pairs instead of building the chain of L15-22; both are valid, because each new variable stands for exactly two symbols.
   - **$P \to AS$ ([L15-31](#slide:L15-31)).** $ASB$ becomes $PB$, $aASA$ becomes $aPA$, and $aAS$ becomes $aP$.

{slides:L15-32}

   - **$Q \to PA$ ([L15-32](#slide:L15-32)).** $aPA$ becomes $aQ$.

{slides:L15-33}

   - **$R \to SA$ ([L15-33](#slide:L15-33)).** $aSA$ becomes $aR$.

{slides:L15-34}

   - **$T \to Sb$ ([L15-34](#slide:L15-34)).** $SbS$ becomes $TS$.

{slides:L15-35}

6. **Stage 6, terminals (slide Step 5, [L15-35](#slide:L15-35)).** Add $U \to a$ and $V \to b$. Then $ab$ becomes $UV$, $bb$ becomes $VV$, $aQ$, $aR$, $aP$, $aS$ become $UQ$, $UR$, $UP$, $US$, and $T \to Sb$ becomes $T \to SV$. The rules $A \to a$ and $B \to a$ stay: a single terminal is allowed.

{slides:L15-36}

The final grammar, as on [Slide L15-36](#slide:L15-36):

| Variable | Rules |
| :- | :- |
| $S_0$ | $PB \mid UV \mid SB \mid AS$ |
| $S$ | $PB \mid UV \mid SB \mid AS$ |
| $A$ | $UQ \mid a \mid UR \mid UP \mid US$ |
| $B$ | $TS \mid VV \mid UQ \mid a \mid UR \mid UP \mid US$ |
| $P$ | $AS$ |
| $Q$ | $PA$ |
| $R$ | $SA$ |
| $T$ | $SV$ |
| $U$ | $a$ |
| $V$ | $b$ |

In this example $P$ and $V$ are names of new variables; they have nothing to do with the rule set $P$ and the variable set $V$ of the 4-tuple.

**Check.** Every right side is two variables other than $S_0$, or one terminal, so the grammar is in CNF. For the language, derive $aab$ in both grammars. In the original: $S \Rightarrow ASB \Rightarrow aSB \Rightarrow aabB \Rightarrow aab$, using $A \to a$, $S \to ab$ and $B \to \varepsilon$ through $B \to A \to \varepsilon$. In the final grammar: $S_0 \Rightarrow AS \Rightarrow aS \Rightarrow aUV \Rightarrow aaV \Rightarrow aab$, which is $2 \times 3 - 1 = 6 - 1 = 5$ steps. A program comparing all strings up to length 10 finds the same 555 strings in both grammars.

{{fig:l15-ex1-stages}} shows the grammar after each stage that changes it, side by side.

:::diagram l15-ex1-stages
Example 1 of L15-26 after each stage: the grammar after the new start, after $\varepsilon$ removal, after unit removal, after shortening and after terminal replacement, with the rules each stage added in green.
:::

:::explain
Read the columns from left to right; each is the whole grammar after one stage, and the stage name is on top. Green rules are the ones that stage added; rules it removed are gone from the next column. Stage 4 has no column because nothing changes there. Find the column where $B$ first gets the rules of $A$, and name the unit rule whose removal caused it.
:::

:::widget cnf-steps preset=l15-ex1 stage=start
Step through the stages and, before each one, name the rules you expect it to add. Then test a string such as aab in both grammars.
:::

:::pitfall Mistakes in the last two stages
- **Turning $A \to a$ into $A \to U$.** It is tempting to replace every terminal. A single terminal on its own is already allowed, and $A \to U$ would be a new unit rule.
- **Shortening before removing unit rules.** A unit rule left in place can, once removed, copy long right sides into new places, which would then need shortening again.
- **Using $S_0$ on a right side.** A new variable such as $P \to AS$ may use $S$, but never $S_0$, which must stay off every right side.
:::

## A Second Example {slides:L15-37} {#l15-example2}

The second worked example of the slides is smaller, but it shows two things the first did not. It has a unit rule whose target is the start variable, and ε removal creates a new ε rule.

**Given.** The grammar of [Slide L15-37](#slide:L15-37):

$$
S \to ASA \mid aB \qquad A \to B \mid S \qquad B \to b \mid \varepsilon
$$

**Find.** An equivalent grammar in CNF.

**Method.** Run the six stages of the steps card in order.

1. **Stage 1, new start ([L15-37](#slide:L15-37)).** Add $S_0 \to S$.

{slides:L15-38}

2. **Stage 2, ε rules.** $B$ is nullable ($B \to \varepsilon$), and then $A$ ($A \to B$). $S$ is not: $aB$ needs $a$, and $ASA$ needs $S$.
   - **Remove $B \to \varepsilon$ ([L15-38](#slide:L15-38)).** $S \to aB$ gives $S \to a$. $A \to B$ gives $A \to \varepsilon$, a new ε rule. Now $S \to ASA \mid aB \mid a$, $A \to B \mid S \mid \varepsilon$, $B \to b$.

{slides:L15-39}

   - **Remove $A \to \varepsilon$ ([L15-39](#slide:L15-39)).** $S \to ASA$ has two $A$s: delete the first, the second or both, giving $SA$, $AS$ and $S$; the last is $S \to S$ and is left out. Now $S \to ASA \mid aB \mid a \mid SA \mid AS$, $A \to B \mid S$.

{slides:L15-40}

3. **Stage 3, unit rules.** The unit rules are $S_0 \to S$, $A \to B$ and $A \to S$.
   - **Remove $S_0 \to S$ ([L15-40](#slide:L15-40)).** $S_0 \to ASA \mid aB \mid a \mid SA \mid AS$.

{slides:L15-41}

   - **Remove $A \to B$ ([L15-41](#slide:L15-41)).** $B$'s only rule is $B \to b$, so $A \to S \mid b$.

{slides:L15-42}

   - **Remove $A \to S$ ([L15-42](#slide:L15-42)).** $A$ gets all of $S$'s rules: $A \to b \mid ASA \mid aB \mid a \mid SA \mid AS$.
4. **Stage 4, useless symbols (not on the slides).** Every variable generates ($S \to a$, $A \to b$, $B \to b$) and is reached from $S_0$. Nothing changes.

{slides:L15-43}

5. **Stage 5, shortening ([L15-43](#slide:L15-43)).** Only $ASA$ is long. Add $C \to SA$, and $ASA$ becomes $AC$ in the rules of $S_0$, $S$ and $A$.

{slides:L15-44}

6. **Stage 6, terminals ([L15-44](#slide:L15-44)).** Only $aB$ has a terminal beside a variable. Add $D \to a$, and $aB$ becomes $DB$.

The final grammar, as on L15-44:

| Variable | Rules |
| :- | :- |
| $S_0$ | $AC \mid DB \mid a \mid SA \mid AS$ |
| $S$ | $AC \mid DB \mid a \mid SA \mid AS$ |
| $A$ | $b \mid AC \mid DB \mid a \mid SA \mid AS$ |
| $B$ | $b$ |
| $C$ | $SA$ |
| $D$ | $a$ |

**Check.** Derive $ab$ in both grammars. Original: $S \Rightarrow aB \Rightarrow ab$. Final: $S_0 \Rightarrow DB \Rightarrow aB \Rightarrow ab$, which is $2 \times 2 - 1 = 4 - 1 = 3$ steps. A program comparing all strings up to length 10 finds the same 2036 strings in both grammars.

{{fig:l15-ex2-stages}} shows the stages of the second example.

:::diagram l15-ex2-stages
Example 2 of L15-37 after each stage: new start, $\varepsilon$ removal (with the new rule $A \to \varepsilon$ and its removal), unit removal, shortening and terminal replacement.
:::

:::explain
The columns are the grammar after each stage, left to right; green rules were added by that stage. In the ε column, the rule $A \to \varepsilon$ appears in amber because it was created and then removed within the same stage. Find the column where $A$ gains the rules of $S$, and the one rule of $A$ there that $S$ does not have.
:::

:::widget cnf-steps preset=l15-ex2 stage=start
Step through the stages and watch the ε column: find the moment $A \to \varepsilon$ appears and the moment it is removed again.
:::

## Questions on CNF {slides:L15-45} {#l15-questions}

The first question is the practice problem of the slides; the others take the stages apart one at a time.

:::question Converting the grammar of L15-45 {#l15-q-practice}
From Slide L15-45. Convert the following CFG into CNF, showing the grammar after every stage:

$$
S \to aXbX \qquad X \to aY \mid bY \mid \varepsilon \qquad Y \to X \mid c
$$
:::

:::solution
**Given.** $S \to aXbX$, $X \to aY \mid bY \mid \varepsilon$, $Y \to X \mid c$, with start variable $S$.

**Find.** An equivalent grammar in CNF.

**Method.** The six stages: new start, ε rules, unit rules, useless symbols, shortening, terminals.

1. **Stage 1, new start.** Add $S_0 \to S$.
2. **Stage 2, ε rules.** $X$ is nullable ($X \to \varepsilon$), and then $Y$ ($Y \to X$). $S$ is not: $aXbX$ needs $a$ and $b$.
   - **Remove $X \to \varepsilon$.** $S \to aXbX$ has two $X$s: delete the first, the second or both, giving $abX$, $aXb$ and $ab$. $Y \to X$ gives $Y \to \varepsilon$, a new ε rule. Now $S \to aXbX \mid abX \mid aXb \mid ab$, $X \to aY \mid bY$, $Y \to X \mid c \mid \varepsilon$.
   - **Remove $Y \to \varepsilon$.** $X \to aY$ gives $X \to a$, and $X \to bY$ gives $X \to b$. Now $X \to aY \mid bY \mid a \mid b$ and $Y \to X \mid c$.
3. **Stage 3, unit rules.** The unit rules are $S_0 \to S$ and $Y \to X$.
   - **Remove $S_0 \to S$.** $S_0 \to aXbX \mid abX \mid aXb \mid ab$.
   - **Remove $Y \to X$.** $Y$ gets $X$'s rules: $Y \to aY \mid bY \mid a \mid b \mid c$.
4. **Stage 4, useless symbols.** Every variable generates ($S \to ab$, $X \to a$, $Y \to c$). But $S$ now appears on no right side: it was reached only through $S_0 \to S$, which stage 3 removed. So $S$ is non-reachable, and its four rules go. Unlike the two slide examples, this stage removes something here.
5. **Stage 5, shortening.** The long right sides are $aXbX$, $abX$ and $aXb$. Add $W \to bX$ and $Z \to aX$. Then $aXbX = (aX)(bX)$ becomes $ZW$, $abX = a(bX)$ becomes $aW$, and $aXb = (aX)b$ becomes $Zb$.
6. **Stage 6, terminals.** Add $U \to a$ and $V \to b$. Then $aW$ becomes $UW$, $Zb$ becomes $ZV$, $ab$ becomes $UV$, $W \to bX$ becomes $W \to VX$, $Z \to aX$ becomes $Z \to UX$, and $aY$, $bY$ become $UY$, $VY$.

The final grammar:

| Variable | Rules |
| :- | :- |
| $S_0$ | $ZW \mid UW \mid ZV \mid UV$ |
| $X$ | $UY \mid VY \mid a \mid b$ |
| $Y$ | $UY \mid VY \mid a \mid b \mid c$ |
| $Z$ | $UX$ |
| $W$ | $VX$ |
| $U$ | $a$ |
| $V$ | $b$ |

**Check.** Derive $abcb$ in both grammars. In the original the second $X$ vanishes: $S \Rightarrow aXbX \Rightarrow abYbX \Rightarrow abcbX \Rightarrow abcb$, using $X \to bY$, $Y \to c$ and $X \to \varepsilon$. In the final grammar the rule $S_0 \to ZV$ is the version with that $X$ deleted: $S_0 \Rightarrow ZV \Rightarrow UXV \Rightarrow aXV \Rightarrow aVYV \Rightarrow abYV \Rightarrow abcV \Rightarrow abcb$. That is 7 steps, and $2 \times 4 - 1 = 8 - 1 = 7$. A program comparing all strings up to length 10 finds the same 3561 strings in both grammars.

**Answer.** $S_0 \to ZW \mid UW \mid ZV \mid UV$, $X \to UY \mid VY \mid a \mid b$, $Y \to UY \mid VY \mid a \mid b \mid c$, $Z \to UX$, $W \to VX$, $U \to a$, $V \to b$. The old start $S$ is removed in stage 4 as non-reachable.
:::

:::widget cnf-steps preset=l15-prac stage=start
After you have done the question by hand, step through the stages and compare each one with your own grammar. The widget may group the long rules differently.
:::

:::question Nullable variables and the empty string {#l15-q-nullable}
Remove the ε rules from $S \to AB \mid aS$, $A \to aA \mid \varepsilon$, $B \to bB \mid \varepsilon$, after adding the new start $S_0 \to S$. Say which variables are nullable, and whether the CNF grammar needs $S_0 \to \varepsilon$.
:::

:::solution
**Given.** $S_0 \to S$, $S \to AB \mid aS$, $A \to aA \mid \varepsilon$, $B \to bB \mid \varepsilon$.

**Find.** The nullable variables, the grammar without ε rules other than for $S_0$, and whether $S_0 \to \varepsilon$ stays.

**Method.** Find nullable variables by rounds: a variable is nullable if it has a rule whose right side is empty or made only of nullable variables. Then delete nullable occurrences in every way.

1. **Round 1.** $A \to \varepsilon$ and $B \to \varepsilon$: $A$ and $B$ are nullable.
2. **Round 2.** $S \to AB$ is made of nullable variables: $S$ is nullable.
3. **Round 3.** $S_0 \to S$: $S_0$ is nullable. No other rule gives a new one, so the nullable set is $\{A, B, S, S_0\}$.
4. **Delete occurrences.**
   - $S \to AB$: keep both, drop $A$, drop $B$: $AB \mid B \mid A$; dropping both gives $S \to \varepsilon$, which is not added for $S$.
   - $S \to aS$: $aS \mid a$.
   - $A \to aA$: $aA \mid a$. $B \to bB$: $bB \mid b$.
   - $S_0 \to S$: dropping $S$ gives $S_0 \to \varepsilon$, which stays, because $S_0$ is the start variable.
5. **Result.** $S_0 \to S \mid \varepsilon$, $S \to AB \mid A \mid B \mid aS \mid a$, $A \to aA \mid a$, $B \to bB \mid b$.

**Check.** The original makes $\varepsilon$ by $S \Rightarrow AB \Rightarrow B \Rightarrow \varepsilon$, so $\varepsilon \in L$ and the result must make it too: $S_0 \Rightarrow \varepsilon$. The original makes $ab$ by $S \Rightarrow AB \Rightarrow aAB \Rightarrow aB \Rightarrow abB \Rightarrow ab$; the result makes it by $S_0 \Rightarrow S \Rightarrow AB \Rightarrow aB \Rightarrow ab$.

**Answer.** Nullable: $A$, $B$, $S$ and $S_0$. The grammar keeps **$S_0 \to \varepsilon$**, because the language contains the empty string; no other variable has an ε rule.
:::

:::question Unit rules in a cycle {#l15-q-unit}
Remove all unit rules from $S \to A \mid ab$, $A \to B \mid a$, $B \to A \mid bb$.
:::

:::solution
**Given.** $S \to A \mid ab$, $A \to B \mid a$, $B \to A \mid bb$, with the cycle $A \to B \to A$.

**Find.** An equivalent grammar with no unit rules.

**Method.** For each variable, find every variable it reaches by unit rules alone; give it the non-unit rules of all of them.

1. **Unit reach of $S$.** $S \to A$, and $A \to B$: $S$ reaches $A$ and $B$.
2. **Unit reach of $A$.** $A \to B$, and $B \to A$ leads back: $A$ reaches $B$.
3. **Unit reach of $B$.** $B \to A$: $B$ reaches $A$.
4. **Non-unit rules.** $S$: $ab$. $A$: $a$. $B$: $bb$.
5. **Collect.** $S \to ab \mid a \mid bb$. $A \to a \mid bb$. $B \to bb \mid a$.

**Check.** The original makes exactly 3 strings: $S \Rightarrow ab$; $S \Rightarrow A \Rightarrow a$; $S \Rightarrow A \Rightarrow B \Rightarrow bb$. Nothing else, since $A$ and $B$ only rename each other. The result makes the same 3 strings from $S$, each in one step.

**Answer.** $S \to ab \mid a \mid bb$, $A \to a \mid bb$, $B \to bb \mid a$. The cycle $A \to B \to A$ disappears. Removing one rule at a time with the slide's method gives the same result, as long as a removed unit rule is never added back.
:::

:::question Useless symbols in both orders {#l15-q-useless}
Remove the useless symbols from $S \to AB \mid c$, $A \to a$, $B \to BC$, $C \to b$, first in the order of L15-16 and then in the opposite order.
:::

:::solution
**Given.** $S \to AB \mid c$, $A \to a$, $B \to BC$, $C \to b$.

**Find.** The grammar after removing non-generating then non-reachable symbols, and after the opposite order.

**Method.** Non-generating: no derivation to terminals. Non-reachable: not reached from $S$.

**Right order.**

1. **Non-generating.** $S \to c$, $A \to a$, $C \to b$ generate. $B \to BC$ needs $B$: $B$ is non-generating. Remove it: $S \to AB$ and $B \to BC$ go. Left: $S \to c$, $A \to a$, $C \to b$.
2. **Non-reachable.** From $S \to c$ nothing is reached, so $A$ and $C$ go. Left: $S \to c$.

**Opposite order.**

1. **Non-reachable.** $S \to AB$ reaches $A$ and $B$, and $B \to BC$ reaches $C$: all reachable, nothing goes.
2. **Non-generating.** $B$ goes, with $S \to AB$ and $B \to BC$. Left: $S \to c$, $A \to a$, $C \to b$.

**Check.** Both grammars generate only $c$, so the language is the same. But in the second, $A$ and $C$ are still useless: nothing from $S$ reaches them.

**Answer.** The right order gives **$S \to c$**. The opposite order leaves $S \to c$, $A \to a$, $C \to b$, with two useless variables still in the grammar.
:::

:::question Counting derivation steps {#l15-q-steps}
- **(a)** In the final CNF grammar of Example 1, derive $abbb$ and count the steps.
- **(b)** How many steps does a derivation of a string of 7 letters take in a CNF grammar? How many of them use a rule $A \to BC$?
:::

:::solution
**Given.** The final grammar of Example 1: $S_0 \to PB \mid UV \mid SB \mid AS$, $S \to PB \mid UV \mid SB \mid AS$, $B \to TS \mid VV \mid \dots$, $U \to a$, $V \to b$, and the others. The fact: $2n - 1$ steps, $n - 1$ of the form $A \to BC$.

**Find.** (a) A derivation of $abbb$ and its length. (b) The counts for $n = 7$.

**Method.** (a) Plan with the original grammar, $abbb = (ab)(bb)$ from $S \to SB$, $S \to ab$, $B \to bb$, then translate. (b) Use the formula.

**(a)**

1. $S_0 \Rightarrow SB$ by $S_0 \to SB$.
2. $\Rightarrow UVB$ by $S \to UV$.
3. $\Rightarrow aVB$ by $U \to a$.
4. $\Rightarrow abB$ by $V \to b$.
5. $\Rightarrow abVV$ by $B \to VV$.
6. $\Rightarrow abbV$ by $V \to b$.
7. $\Rightarrow abbb$ by $V \to b$.

That is **7** steps for $n = 4$: 3 steps of the form $A \to BC$ (lines 1, 2, 5) and 4 of the form $A \to a$.

**(b)** $2 \times 7 - 1 = 14 - 1 = \mathbf{13}$ steps, of which $7 - 1 = \mathbf{6}$ use $A \to BC$ and $7$ use $A \to a$.

**Check.** (a) $2 \times 4 - 1 = 8 - 1 = 7$, the count of the lines. (b) $6 + 7 = 13$.

**Answer.** (a) **7 steps**. (b) **13 steps**, 6 of them of the form $A \to BC$.
:::

:::question Is it in CNF? {#l15-q-is-cnf}
The start variable is $S$ in each grammar. Say whether each is in CNF, and name the rule that breaks it if not.

- **(a)** $S \to AB \mid \varepsilon$, $A \to a$, $B \to b$
- **(b)** $S \to AS \mid a$, $A \to a$
- **(c)** $S \to AB$, $A \to a \mid \varepsilon$, $B \to b$
- **(d)** $S \to aB \mid b$, $B \to b$
:::

:::solution
**Given.** Four grammars, start variable $S$.

**Find.** For each, in CNF or not, and the rule at fault.

**Method.** Test every rule: two variables other than $S$, or one terminal, or $S \to \varepsilon$.

1. **(a)** $AB$: two variables, not $S$. $a$, $b$: single terminals. $S \to \varepsilon$: allowed for the start. **In CNF.**
2. **(b)** $S \to AS$ has $S$ on its right side, which CNF forbids. **Not in CNF.** Stage 1, a new start $S_0$, fixes it.
3. **(c)** $A \to \varepsilon$ is an ε rule of a variable that is not the start. **Not in CNF.**
4. **(d)** $S \to aB$ mixes a terminal and a variable. **Not in CNF.** Stage 6 fixes it: $S \to UB$ with $U \to a$.

**Check.** In (a) the language is $\{ab, \varepsilon\}$ and contains the empty string, which is the case in which $S \to \varepsilon$ is allowed.

**Answer.** (a) **Yes**. (b) **No**: $S \to AS$. (c) **No**: $A \to \varepsilon$. (d) **No**: $S \to aB$.
:::

:::question Shortening with the chain {#l15-q-shorten}
Use the chain method of L15-22, then stage 6, to put the rule $A \to aBcDE$ into CNF. Count the new variables.
:::

:::solution
**Given.** One rule $A \to aBcDE$, with $k = 5$ symbols on the right.

**Find.** CNF rules that replace it, and the number of new variables.

**Method.** Stage 5: the chain $A \to u_1A_1$, ..., $A_{k-2} \to u_{k-1}u_k$. Stage 6: a variable for each terminal in a pair.

1. **Chain.** $A \to aA_1$, $A_1 \to BA_2$, $A_2 \to cA_3$, $A_3 \to DE$. That is $k - 1 = 4$ rules with $k - 2 = 3$ new variables.
2. **Terminals.** $a$ and $c$ sit beside variables. Add $U_a \to a$ and $U_c \to c$; then $A \to U_aA_1$ and $A_2 \to U_cA_3$.
3. **Result.** $A \to U_aA_1$, $A_1 \to BA_2$, $A_2 \to U_cA_3$, $A_3 \to DE$, $U_a \to a$, $U_c \to c$.

**Check.** Derive from $A$ to the five symbols: $A \Rightarrow U_aA_1 \Rightarrow aA_1 \Rightarrow aBA_2 \Rightarrow aBU_cA_3 \Rightarrow aBcA_3 \Rightarrow aBcDE$. The result is the original right side, $aBcDE$.

**Answer.** Six rules: $A \to U_aA_1$, $A_1 \to BA_2$, $A_2 \to U_cA_3$, $A_3 \to DE$, $U_a \to a$, $U_c \to c$, with **5** new variables: 3 from the chain and 2 for terminals.
:::

:::question Why ε rules go before unit rules {#l15-q-order}
A classmate removes unit rules first and ε rules second, on the grammar $S_0 \to S$, $S \to AB \mid a$, $A \to a$, $B \to b \mid \varepsilon$. Show what goes wrong, and why the order of the slides avoids it.
:::

:::solution
**Answer.** Removing ε rules can create new unit rules, so a grammar cleaned of unit rules first can have unit rules again at the end. Removing ε rules first means that unit removal sees every unit rule the conversion will ever have.

**Why.**

1. **The classmate's order, units first.** The only unit rule is $S_0 \to S$. Removing it gives $S_0 \to AB \mid a$, $S \to AB \mid a$, $A \to a$, $B \to b \mid \varepsilon$.
2. **Then ε rules.** $B$ is nullable. Deleting it from $S_0 \to AB$ gives $S_0 \to A$, and from $S \to AB$ gives $S \to A$. Both are new unit rules, and the unit stage is already over, so the grammar is not in CNF.
3. **The slides' order, ε rules first.** Removing $B \to \varepsilon$ gives $S \to AB \mid A \mid a$, with $S_0 \to S$ still there.
4. **Then units.** Removing $S_0 \to S$ gives $S_0 \to AB \mid A \mid a$; removing $S_0 \to A$ and $S \to A$ copies $A \to a$, which is already there. Result: $S_0 \to AB \mid a$, $S \to AB \mid a$, $A \to a$, $B \to b$, with no unit rules left.

**Common wrong answer.** "The order does not matter, because each stage only removes its own kind of rule." Each stage can also add rules, and ε removal shortens right sides, which can leave a single variable: a unit rule.
:::

:::question Why the start variable stays off the right side {#l15-q-start}
CNF allows $S_0 \to \varepsilon$ but forbids $S_0$ on any right side. Using the grammar $S_0 \to S_0S_0 \mid a \mid \varepsilon$, which breaks this rule, show what goes wrong with the count of derivation steps.
:::

:::solution
**Answer.** If $S_0$ could appear inside a derivation, the rule $S_0 \to \varepsilon$ could erase it there. Then a derivation could grow and shrink, and a string would have derivations of many different lengths, not exactly $2n - 1$.

**Why.**

1. The string $a$ has $n = 1$, so the CNF count promises $2 \times 1 - 1 = 2 - 1 = 1$ step: $S_0 \Rightarrow a$.
2. In this grammar there is also $S_0 \Rightarrow S_0S_0 \Rightarrow aS_0 \Rightarrow a$, which takes 3 steps, by erasing the second $S_0$.
3. And $S_0 \Rightarrow S_0S_0 \Rightarrow S_0S_0S_0 \Rightarrow aS_0S_0 \Rightarrow aS_0 \Rightarrow a$ takes 5. The length has no bound.
4. With $S_0$ kept off every right side, $S_0 \to \varepsilon$ can only be the whole derivation, of the empty string, and every other derivation follows the count.

**Common wrong answer.** "The rule $S_0 \to \varepsilon$ is the problem, so CNF should forbid it." Without it, a grammar in CNF could never generate the empty string; the fix is to keep $S_0$ off the right sides, which stage 1 does.
:::

## Practice sheet problems {slides:none} {#l15-practice-sheets}

These problems apply the chapter’s methods to the tutorial sheets and practice banks.

:::question Remove empty productions {#l15-q-t6-1a}
From Tutorial 6, Question 1a. $S \to ABC \mid BaB$, $A \to aA \mid BaC \mid aaa$, $B \to bBb \mid a \mid D$, $C \to CA \mid AC$, $D \to \varepsilon$. Eliminate $\varepsilon$-productions.
:::

:::solution
**Given.** $S \to ABC \mid BaB$, $A \to aA \mid BaC \mid aaa$, $B \to bBb \mid a \mid D$, $C \to CA \mid AC$, $D \to \varepsilon$.

**Find.** Eliminate the empty productions.

**Method.** Mark variables that can vanish, then make alternatives for each independent nullable occurrence.

1. $D\to\varepsilon$ makes $D$ nullable. $B\to D$ makes $B$ nullable. Every rule of $A$ contains a terminal. Each $C$ rule requires another $C$. Each start alternative requires a nonnullable variable or a terminal. The nullable set is $\{B,D\}$.
2. In $S\to ABC$, omitting $B$ adds $AC$. In $S\to BaB$, omitting the left, right, or both copies adds $aB$, $Ba$, and $a$.
3. In $A\to BaC$, omitting $B$ adds $aC$. In $B\to bBb$, omitting $B$ adds $bb$. Omitting $D$ from $B\to D$ would give an empty production, so exclude that candidate along with $D\to\varepsilon$.
4. The resulting rules are $S \to ABC \mid AC \mid BaB \mid aB \mid Ba \mid a$, $A \to aA \mid BaC \mid aC \mid aaa$, $B \to bBb \mid bb \mid a \mid D$, $C \to CA \mid AC$. $D$ has no productions.

**Check.** For an independent check, $S\Rightarrow BaB\Rightarrow DaB\Rightarrow aB\Rightarrow aD\Rightarrow a$ in the original, and $S\to a$ accounts for that whole deletion pattern in one step. Expanding that omission back into the original tree shows how to lift new rules, while contracting empty subtrees gives the reverse direction.

**Answer.** Use the resulting grammar. The original start symbol is nonnullable, so no empty production needs to survive.
:::

:::question Remove unit productions after empty steps {#l15-q-t6-1b}
From Tutorial 6, Question 1b. $S \to ABC \mid BaB$, $A \to aA \mid BaC \mid aaa$, $B \to bBb \mid a \mid D$, $C \to CA \mid AC$, $D \to \varepsilon$. After eliminating empty productions as in Question 1a, eliminate any unit productions in the resulting grammar.
:::

:::solution
**Given.** $S \to ABC \mid BaB$, $A \to aA \mid BaC \mid aaa$, $B \to bBb \mid a \mid D$, $C \to CA \mid AC$, $D \to \varepsilon$. After Question 1a the rules are $S \to ABC \mid AC \mid BaB \mid aB \mid Ba \mid a$, $A \to aA \mid BaC \mid aC \mid aaa$, $B \to bBb \mid bb \mid a \mid D$, $C \to CA \mid AC$. $D$ has no productions.

**Find.** Eliminate any unit productions in the resulting grammar.

**Method.** For each variable copy the non-unit alternatives of variables reachable along unit arrows.

1. $B\to D$ is the only unit arrow. $D$ contributes no non-unit alternatives because its empty rule was removed. No other variable has a distinct unit descendant.
2. Erase $B\to D$ and leave $D$ without productions.

$S \to ABC \mid AC \mid BaB \mid aB \mid Ba \mid a$, $A \to aA \mid BaC \mid aC \mid aaa$, $B \to bBb \mid bb \mid a$, $C \to CA \mid AC$. $D$ has no productions.

**Check.** Any derivation using $B\to D$ at this stage keeps a $D$ forever. Deleting that rule removes no terminal yield. For example, $S\Rightarrow aB\Rightarrow aa$ uses two surviving rules.

**Answer.** Use the displayed grammar without $B	o D$.
:::

:::question Remove useless symbols {#l15-q-t6-1c}
From Tutorial 6, Question 1c. $S \to ABC \mid BaB$, $A \to aA \mid BaC \mid aaa$, $B \to bBb \mid a \mid D$, $C \to CA \mid AC$, $D \to \varepsilon$. After eliminating empty and unit productions as in Questions 1a and 1b, eliminate any useless symbols in the resulting grammar.
:::

:::solution
**Given.** $S \to ABC \mid BaB$, $A \to aA \mid BaC \mid aaa$, $B \to bBb \mid a \mid D$, $C \to CA \mid AC$, $D \to \varepsilon$. After Question 1b the rules are $S \to ABC \mid AC \mid BaB \mid aB \mid Ba \mid a$, $A \to aA \mid BaC \mid aC \mid aaa$, $B \to bBb \mid bb \mid a$, $C \to CA \mid AC$. $D$ has no productions.

**Find.** Eliminate any useless symbols in the resulting grammar.

**Method.** Remove variables that cannot reach terminal words. Then test reachability among the surviving rules.

1. $S,A,B$ produce $a,aaa,a$ directly. $C$ cannot disappear because both its rules preserve a $C$. $D$ has no rules.
2. Discard $C,D$ and rules mentioning them. The remaining start choices are $BaB,aB,Ba,a$. Then $A$ is unreachable, since none of those start choices or the $B$ rules introduce $A$.
3. Keep the following rules. $S \to BaB \mid aB \mid Ba \mid a$, $B \to bBb \mid bb \mid a$.

**Check.** In an attempted use of $ABC$ or $AC$, the rightmost $C$ survives indefinitely. The surviving branch has a terminating witness $S\Rightarrow BaB\Rightarrow aaB\Rightarrow aaa$. This checks why removing $A$ does not eliminate $aaa$.

**Answer.** Keep just $S,B$ and the displayed productions.
:::

:::question Put the reduced grammar in CNF {#l15-q-t6-1d}
From Tutorial 6, Question 1d. $S \to ABC \mid BaB$, $A \to aA \mid BaC \mid aaa$, $B \to bBb \mid a \mid D$, $C \to CA \mid AC$, $D \to \varepsilon$. After the reductions in Questions 1a through 1c, put the resulting grammar in Chomsky normal form.
:::

:::solution
**Given.** $S \to ABC \mid BaB$, $A \to aA \mid BaC \mid aaa$, $B \to bBb \mid a \mid D$, $C \to CA \mid AC$, $D \to \varepsilon$. After Question 1c the rules are $S \to BaB \mid aB \mid Ba \mid a$, $B \to bBb \mid bb \mid a$.

**Find.** Put the resulting grammar into Chomsky normal form.

**Method.** Replace terminals in long right sides by helper variables, then split triples into two-variable rules.

1. Let $U\to a$ and $V\to b$. Then $BaB,aB,Ba$ become $BUB,UB,BU$. The $B$ alternatives $bBb,bb$ become $VBV,VV$. Keep the single-terminal alternatives unchanged.
2. Use $H\to UB$ and $K\to BV$ for the last two variable occurrences of $BUB$ and $VBV$ respectively.
3. The resulting rules are $S \to BH \mid UB \mid BU \mid a$, $H \to UB$, $B \to VK \mid VV \mid a$, $K \to BV$, $U \to a$, $V \to b$.

1. $S \Rightarrow BH$.
2. $BH \Rightarrow aH$.
3. $aH \Rightarrow aUB$.
4. $aUB \Rightarrow aaB$.
5. $aaB \Rightarrow aaVK$.
6. $aaVK \Rightarrow aabK$.
7. $aabK \Rightarrow aabBV$.
8. $aabBV \Rightarrow aabVVV$.
9. $aabVVV \Rightarrow aabbVV$.
10. $aabbVV \Rightarrow aabbbV$.
11. $aabbbV \Rightarrow aabbbb$. The attempted word $b$ cannot use the lone terminal alternative $a$, and the remaining start choices require an $a$ through $U$.

**Check.** Contracting the $H,K,U,V$ helpers recovers the old rules. For the trace, $S\Rightarrow BaB\Rightarrow aaB\Rightarrow aabBb\Rightarrow aabbbb$ in the reduced grammar.

**Answer.** The displayed grammar is in CNF with start $S$.
:::

:::question Balanced parentheses directly in CNF {#l15-q-t6-2}
From Tutorial 6, Question 2. The language consists of all balanced parenthesis strings. Design a CNF grammar. You need not start with a particular non-CNF grammar.
:::

:::solution
**Given.** The language consists of all balanced parenthesis strings.

**Find.** Design a CNF grammar. You need not start with a particular non-CNF grammar.

**Method.** Separate the empty word from nonempty balanced words, then encode wrapping and concatenation.

$B$ generates the nonempty balanced words. It can make one pair with $LR$, wrap a nonempty balanced word with $LX$ and $X\to BR$, or join two nonempty balanced words with $BB$. The start $S$ copies those three choices and can also produce the empty word. The variables $L$ and $R$ supply the literal parentheses.

$S \to LR \mid LX \mid BB \mid \varepsilon$, $B \to LR \mid LX \mid BB$, $X \to BR$, $L \to ($, $R \to )$.

1. $S \Rightarrow LX$.
2. $LX \Rightarrow (X$.
3. $(X \Rightarrow (BR$.
4. $(BR \Rightarrow (LRR$.
5. $(LRR \Rightarrow ((RR$.
6. $((RR \Rightarrow (()R$.
7. $(()R \Rightarrow (())$. Trying $())$ fails: an initial pair could leave a final unmatched close, and no $B$ starts with a close.

**Check.** In a nonempty balanced word, find where the first opening parenthesis is closed. The inside is empty or shorter and balanced, and so is the remaining suffix. This decomposition supplies the wrapping and joining choices by induction. Reading the rules in the other direction preserves balancedness.

**Answer.** Use the displayed CNF grammar. The start symbol is absent from all right sides.
:::

:::question CNF for two nullable variables {#l15-q-cp-8}
From Practice Questions on CFG/PDA, Question 8. $A \to BAB \mid ABA \mid B \mid \varepsilon$, $B \to 00 \mid \varepsilon$. Take $A$ as the start. Convert this grammar into an equivalent CFG in CNF.
:::

:::solution
**Given.** $A \to BAB \mid ABA \mid B \mid \varepsilon$, $B \to 00 \mid \varepsilon$. Take $A$ as the start.

**Find.** Convert this grammar into an equivalent CFG in CNF.

**Method.** Keep the empty word through a fresh start, exhaust nullable omissions and unit paths, then put each non-unit alternative in CNF.

1. Add $S\to A$. Both original variables are nullable. In $BAB$, deleting one occurrence yields $AB,BB,BA$. In $ABA$ it yields $BA,AA,AB$. Deleting two yields the single variables already represented by $A$ or $B$. The fresh start alone receives an empty alternative.
2. The non-unit, nonempty alternatives of $A$ are $BAB,ABA,AB,BA,AA,BB$. Its unit rules go to $A$ and $B$, so it also inherits $00$ from $B$. The fresh start inherits all seven alternatives through $A$. The surviving nonempty alternative of $B$ is $00$. All three variables are useful.
3. Let $U\to0$, $X\to AB$ and $Y\to BA$. Then the final grammar is $S \to BX \mid AY \mid AB \mid BA \mid AA \mid BB \mid UU \mid \varepsilon$, $A \to BX \mid AY \mid AB \mid BA \mid AA \mid BB \mid UU$, $B \to UU$, $U \to 0$, $X \to AB$, $Y \to BA$.

1. $S \Rightarrow BB$.
2. $BB \Rightarrow UUB$.
3. $UUB \Rightarrow 0UB$.
4. $0UB \Rightarrow 00B$.
5. $00B \Rightarrow 00UU$.
6. $00UU \Rightarrow 000U$.
7. $000U \Rightarrow 0000$. The attempt to derive $0$ cannot use a direct terminal rule at $S$. Each added unit of output from $A$ or $B$ has two zeroes.

**Check.** In the old grammar every terminal yield is even-length and $A\to BAB$ can prepend two zeroes while the right $B$ vanishes. The new $S\to\varepsilon$, $S\to UU$ and $S\to BA$ cover the empty case, the single pair and larger even lengths, respectively, with $A$ able to repeat $BA$ before using $UU$.

**Answer.** Use the displayed grammar with new start $S$.
:::

## Quick Revision: Chomsky Normal Form {slides:none} {#l15-rev-cnf}

:::recap The form {#l15-rev-form}
- Every CNF rule is ==$A \to BC$== or ==$A \to a$==, with $B$, $C$ not the start variable; $S \to \varepsilon$ only when ==$\varepsilon \in L$==. [CNF](#l15-cnf-definition)
- A string of $n \ge 1$ letters takes exactly ==$2n - 1$== steps: ==$n - 1$== of the form $A \to BC$ and $n$ of the form $A \to a$. [Why CNF](#l15-why-cnf)
- CNF parse trees are ==binary==, and CYK uses them. [Binary trees](#l15-binary-trees)
:::

:::recap The six stages {#l15-rev-stages}
| Stage | What it removes | How | Where |
| :- | :- | :- | :- |
| 1 | start on a right side | add ==$S_0 \to S$== | [Stage 1](#l15-stage1) |
| 2 | ε rules | add every version with nullable occurrences ==deleted== | [Stage 2](#l15-stage2) |
| 3 | unit rules $A \to B$ | copy ==$B$'s rules== to $A$ | [Stage 3](#l15-stage3) |
| 4 | useless symbols | ==non-generating first==, then non-reachable | [Stage 4](#l15-stage4) |
| 5 | right sides of length 3 or more | a chain of ==$k - 2$== new variables | [Stage 5](#l15-stage5) |
| 6 | terminals in pairs | $U \to a$ and replace $a$ by ==$U$== | [Stage 6](#l15-stage6) |
:::

:::recap The examples {#l15-rev-examples}
- Example 1 needs the new variables $P$, $Q$, $R$, $T$ for shortening and ==$U \to a$, $V \to b$== for terminals. [Example 1](#l15-example1)
- In Example 2, ε removal creates ==$A \to \varepsilon$==, which is then removed too. [Example 2](#l15-example2)
- In the practice grammar of L15-45, stage 4 removes ==$S$==, which only $S_0 \to S$ had reached. [Questions](#l15-questions)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| normal form | normal forms | #l15-normal-forms | A restriction on the shape of every rule of a grammar that still lets every context-free language be generated. |
| Chomsky Normal Form | CNF | #l15-cnf-definition | Every rule is $A \to BC$ or $A \to a$, with $B$, $C$ not the start variable; $S \to \varepsilon$ only when the language contains $\varepsilon$. |
| binary parse tree | binary | #l15-binary-trees | A parse tree in which each variable has two variable children or one terminal child, as every CNF tree does. |
| ε rule | ε rules; null production; null productions; ε-rule | #l15-stage2 | A rule $A \to \varepsilon$ that lets a variable vanish. |
| ε-free CFG | ε-free | #l15-stage2 | A grammar with no ε rule, except possibly for the start variable. |
| nullable | nullable variable; nullable variables | #l15-stage2 | A variable that can derive the empty string. |
| unit rule | unit rules; unit production; unit productions | #l15-stage3 | A rule $A \to B$ whose right side is a single variable. |
| useless symbol | useless symbols; useless | #l15-stage4 | A variable that can take part in no derivation of a string of terminals from the start. |
| non-generating | non-generating symbol | #l15-stage4 | A variable that cannot derive any string of terminals. |
| non-reachable | non-reachable symbol; unreachable | #l15-stage4 | A variable that no derivation from the start variable reaches. |
| shortening | | #l15-stage5 | Stage 5: replacing a right side of length $k \ge 3$ by a chain of $k - 1$ rules of length 2 with $k - 2$ new variables. |
| new start variable | $S_0$ | #l15-stage1 | The variable $S_0$ with the rule $S_0 \to S$, added so that the start never appears on a right side. |
| equivalent | equivalent grammar | #l15-cnf-theorem | Two grammars are equivalent when they generate the same language. |
| exhaustive search | | #l15-why-cnf | Deciding membership by listing every derivation of $2n - 1$ steps; it always ends but is slow. |
:::
