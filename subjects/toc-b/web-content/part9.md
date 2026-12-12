# Context-Free Grammars {slides:L12-1} {#l12-context-free-grammars}

Finite automata cannot count: page A shows that no deterministic finite automaton (DFA) accepts $\{0^n1^n \mid n \ge 0\}$. This chapter meets a different way to describe a language. A machine reads a string and says yes or no. A **grammar** instead is a set of rewriting rules that builds the strings of the language one step at a time. The grammars of this chapter, the context-free grammars, describe every regular language and many more, such as $0^n1^n$ and balanced brackets.

## Why Grammars {slides:L12-2} {#l12-why-cfg}

Think of the bracket structure of a program. Every `(` must be closed by a matching `)`, and brackets can sit inside brackets to any depth. A DFA has finitely many states, so it cannot keep track of an unlimited depth. We need a description that can nest.

[Slide 2](#slide:L12-2) gives the goal: to describe **a larger class of languages than regular languages**. The tool is the **context-free grammar** (CFG), also called simply a grammar. The slide says a CFG is "a model to recognize languages". These notes say a grammar **generates** a language, and keep "recognizes" and "accepts" for machines, because a grammar never reads an input: it produces strings. Slides 6, 7 and 11 also say a grammar "accepts" a language; read that as "generates" throughout.

The slide names the main use: **programming languages and compiler design**. The syntax of a programming language, with its nested brackets, blocks and expressions, is written as a CFG. A compiler checks a program against that grammar.

## The Parts of a Grammar {slides:L12-3} {#l12-informal}

A grammar works with two kinds of symbols and a list of rules. [Slide 3](#slide:L12-3) describes the symbols.

- **Terminal symbols** are like the input alphabet of an automaton: the letters the final strings are made of, such as 0 and 1.
- **Variables**, also called **non-terminals**, are a second kind of symbol. A variable stands for a part of a string that is not built yet. It can be replaced by a string of terminals and variables. Variables are usually written as uppercase letters such as $S$, $A$, $B$. Each variable **generates a set of strings**: all the terminal strings it can be turned into.

{slides:L12-4}

[Slide 4](#slide:L12-4) adds the other two parts.

- **Substitution rules**, also called **productions** or simply **rules**, say how a variable may be replaced. A rule is written $A \to w$: the left-hand side is the variable to replace, and the right-hand side is the replacement. For example $S \to 0S1$ says "an $S$ may be replaced by $0S1$".
- The **start variable** is the special variable where every computation begins. It plays the part of the start state of a finite automaton.

Several rules with the same left-hand side are grouped with a bar: $S \to 0S1 \mid \varepsilon$ means the two rules $S \to 0S1$ and $S \to \varepsilon$. Here $\varepsilon$ is the empty string; the slides print it as $\in$.

## Generating a String {slides:L12-5} {#l12-process}

A grammar produces a string by repeated replacement. It is like filling in a form: start from a blank outline and fill in parts until nothing is left blank. [Slide 5](#slide:L12-5) gives the process in three steps.

:::steps Generating a string from a grammar {#l12-process-steps}
1. **Write down the start variable as the current string.**
2. **Pick a variable in the current string and replace it with the right-hand side of one of its rules.**
3. **Repeat step 2 until no variable is left.** The current string is then made only of terminals, and it is a string the grammar generates.
   - *Some variable has a rule to use:* go back to step 2.
   - *No variable is left:* stop.
:::

Each replacement is one step, written with a double arrow $\Rightarrow$. These notes keep the single arrow $\to$ for rules. Slides 6 and 7 write the steps with $\to$ too; read every such line as a step $\Rightarrow$.

### Example: $\{0^n1^n \mid n \ge 0\}$ {slides:L12-6} {#l12-example-0n1n}

The first example builds strings of 0s followed by the same number of 1s. [Slide 6](#slide:L12-6) gives a grammar with terminals $\{0, 1\}$, one variable $S$, the rules $S \to 0S1$ and $S \to \varepsilon$, and start symbol $S$. Each use of $S \to 0S1$ wraps one more 0 on the left and one more 1 on the right of the $S$. The rule $S \to \varepsilon$ makes the $S$ disappear.

{{fig:l12-derivation-000111}} shows the slide's derivation of $000111$, one step per row.

:::diagram l12-derivation-000111
The derivation of $000111$ from $S \to 0S1 \mid \varepsilon$: three uses of $S \to 0S1$, each adding a 0 and a 1 around $S$, then $S \to \varepsilon$.
:::

:::explain
Read the rows from top to bottom. Each row is the current string after one step, and the rule used is written on the right. In every row the variable $S$ is shaded blue and the symbols added by the last step are amber. The last row holds no variable, so the process stops there. Count the 0s and the 1s in the last row: both counts should be 3, one per use of $S \to 0S1$.
:::

**Given.** $S \to 0S1 \mid \varepsilon$, start $S$.

**Find.** A derivation of $000111$.

**Method.** Use $S \to 0S1$ once for each 0 you need, then $S \to \varepsilon$.

1. $S \Rightarrow 0S1$, by $S \to 0S1$.
2. $0S1 \Rightarrow 00S11$, by $S \to 0S1$.
3. $00S11 \Rightarrow 000S111$, by $S \to 0S1$.
4. $000S111 \Rightarrow 000111$, by $S \to \varepsilon$.

**Check.** The grammar only ever adds a 0 and a 1 together. So every string it makes has as many 0s as 1s, with the 0s first. $000111$ has $3$ zeros and $3$ ones, and 4 steps is $3 + 1$: three wrapping steps and one ending step.

The slide concludes that the grammar generates $L = \{0^n1^n \mid n \ge 0\}$: $n$ uses of $S \to 0S1$ and one use of $S \to \varepsilon$ give $0^n1^n$. With $n = 0$ the derivation is just $S \Rightarrow \varepsilon$. This is a language page A proved is not regular, so grammars already go beyond finite automata.

### Example: $\{0^p1^{2p} \mid p \ge 0\}$ {slides:L12-7} {#l12-example-0p12p}

[Slide 7](#slide:L12-7) uses three variables to give each 0 two 1s. The terminals are $\{0, 1\}$, the variables $\{S, A, B\}$, the start symbol $S$, and the rules are

$$
S \to ASB \mid \varepsilon \qquad A \to 0 \qquad B \to 11
$$

Each use of $S \to ASB$ places one $A$ on the left and one $B$ on the right; each $A$ later becomes one 0 and each $B$ becomes two 1s.

The slide derives $001111$ in six lines, but one of them, from $0ASBB$ to $00BB$, applies two rules at once: $A \to 0$ and $S \to \varepsilon$. That is an erratum: a step uses exactly one rule. Here is the derivation with one rule per step.

1. $S \Rightarrow ASB$, by $S \to ASB$.
2. $ASB \Rightarrow 0SB$, by $A \to 0$.
3. $0SB \Rightarrow 0ASBB$, by $S \to ASB$.
4. $0ASBB \Rightarrow 00SBB$, by $A \to 0$.
5. $00SBB \Rightarrow 00BB$, by $S \to \varepsilon$.
6. $00BB \Rightarrow 0011B$, by $B \to 11$.
7. $0011B \Rightarrow 001111$, by $B \to 11$.

**Check.** $S \to ASB$ was used twice, so there are $2$ $A$s and $2$ $B$s, giving $2$ zeros and $2 \times 2 = 4$ ones: $001111$ has 2 zeros and 4 ones. The count of steps is 2 for $S \to ASB$, 2 for $A \to 0$, 2 for $B \to 11$ and 1 for $S \to \varepsilon$: $2 + 2 + 2 + 1 = 7$.

So the grammar generates $\{0^p1^{2p} \mid p \ge 0\}$, as the slide says.

## Formal Definition of a CFG {slides:L12-8} {#l12-cfg-formal-definition}

The examples used words such as "variable" and "rule" informally. To prove things about grammars, we need them as exact mathematical objects.

[Slide 8](#slide:L12-8) defines a CFG as a **4-tuple** $(V, \Sigma, P, S)$:

| Part | What it is | In the grammar of Slide 7 |
| :- | :- | :- |
| $V$ | a non-empty finite set of **variables** | $\{S, A, B\}$ |
| $\Sigma$ | a finite set of **terminals**, disjoint from $V$ | $\{0, 1\}$ |
| $P$ | a finite set of rules, $P \subseteq V \times (V \cup \Sigma)^*$ | $S \to ASB$, $S \to \varepsilon$, $A \to 0$, $B \to 11$ |
| $S$ | the **start variable**, $S \in V$ | $S$ |

"Disjoint" means no symbol is both a variable and a terminal, so you can always tell which symbols still need replacing. The notation $P \subseteq V \times (V \cup \Sigma)^*$ says each rule is a pair. On the left is one variable; on the right is any string of variables and terminals, the empty string included. The slide writes $\{V \cup \Sigma\}^*$ with braces; it means the same set.

{{fig:l12-cfg-parts}} labels the four parts on the grammar of Slide 7.

:::diagram l12-cfg-parts
The four parts of a CFG labelled on the grammar of Slide 7: the variables $V$, the terminals $\Sigma$, the rules $P$ and the start variable $S$.
:::

:::explain
The rules are written in the middle. Every variable is in a blue box and every terminal in an amber box; the start variable has a thicker green outline. The labels on the right collect them: $V$ lists the blue symbols, $\Sigma$ the amber ones, and $P$ the four rules, counted separately. Find the rule whose right-hand side holds no symbol at all.
:::

Why is it called context free? Every rule has a single variable on its left, and it may be used wherever that variable appears, whatever symbols stand beside it. The surroundings, the context, never matter. The Chomsky hierarchy below shows grammars whose rules do depend on the context.

### Yields and Derives {slides:L12-9} {#l12-yields-derives}

The process of Slide 5 needs exact names for "one step" and "many steps". [Slide 9](#slide:L12-9) gives them.

- **Yields in one step.** Let $A \in V$, let $u, v \in (V \cup \Sigma)^*$ be any strings of variables and terminals, and let $A \to w$ be a rule. Then $uAv$ **yields** $uwv$, written $uAv \Rightarrow uwv$. The variable $A$ is replaced by $w$, and the parts $u$ and $v$ on either side stay as they are.
- **Derives.** For $u, v \in (V \cup \Sigma)^*$, $u$ **derives** $v$, written $u \Rightarrow^* v$, if $u = v$, or if there is a sequence $u_1, u_2, \dots, u_k$ with $k \ge 0$ such that $u \Rightarrow u_1 \Rightarrow u_2 \Rightarrow \dots \Rightarrow u_k \Rightarrow v$.

So $\Rightarrow^*$ means "in zero or more steps". The case $u = v$ is zero steps, and $k = 0$ is one step, $u \Rightarrow v$. The slide prints the star of $\Rightarrow^*$ on the line above the arrow.

For example, with the grammar of Slide 6: in $0S1$, take $u = 0$, $A = S$, $v = 1$ and the rule $S \to 0S1$. Then $0S1 \Rightarrow 00S11$, one step. And $S \Rightarrow^* 000111$, by the four steps of the derivation above.

### The Language of a Grammar {slides:L12-10} {#l12-language-of-cfg}

A grammar derives many strings, some still holding variables. Its language keeps only the finished ones. [Slide 10](#slide:L12-10) defines the **language of $G$**:

$$
L(G) = \{w \in \Sigma^* \mid S \Rightarrow^* w\}
$$

the strings of terminals that the start variable derives in zero or more steps. The slide reads $S \Rightarrow^* w$ as "$S$ yields $w$ in zero or more steps"; these notes call that "derives", and keep "yields" for one step. A string such as $0S1$ is derived from $S$ but is not in $L(G)$, because it still contains a variable.

A language $L \subseteq \Sigma^*$ is a **context-free language** (CFL) if there is a CFG $G$ with $L = L(G)$. So $\{0^n1^n \mid n \ge 0\}$ and $\{0^p1^{2p} \mid p \ge 0\}$ are context-free languages, by the grammars of Slides 6 and 7.

## Designing Context-Free Grammars {slides:L12-11} {#l12-designing-cfgs}

Designing a grammar means turning a description of a language into rules. The usual trick is to find how a string of the language is built from smaller strings of the same kind. Then write one rule per way of building.

### Some a's, Then Between One and Two b's per a {#l12-design-bounds}

[Slide 11](#slide:L12-11) asks for a CFG that generates

$$
L_1 = \{a^nb^m \mid n \ge 0,\ n \le m \le 2n\}
$$

the strings of a's followed by b's, where each a is matched by either one or two b's. The slide lists $\varepsilon$, $ab$, $aabbb$, $aaabbbb$, $aaaabbbbbb$ as examples. Check one: $aabbb$ has $n = 2$ and $m = 3$, and $2 \le 3 \le 4$.

The idea: pair each a with a block of one or two b's, nested from the outside in, as in $0^n1^n$. The slide's grammar is

$$
S \to ASB \mid \varepsilon \qquad A \to a \qquad B \to bb \mid b
$$

Each use of $S \to ASB$ adds one $A$ and one $B$; each $A$ becomes one a, and each $B$ becomes b or bb, whichever its a needs. {{fig:l12-pairing}} shows the pairing for $aabbb$.

:::diagram l12-pairing
How $aabbb$ fits $L_1$: the outer a is paired with the last b, the inner a with the two b's in the middle, as the rule $S \to ASB$ nests them.
:::

:::explain
The string $aabbb$ is drawn as five cells. Two arcs pair each a with its block of b's. The outer arc, in blue, joins the first a to the last b. The inner arc, in amber, joins the second a to the two middle b's. The arcs nest inside each other, as the rule $S \to ASB$ nests $A$ and $B$ around $S$. Find the a whose $B$ used the rule $B \to bb$.
:::

**Given.** $S \to ASB \mid \varepsilon$, $A \to a$, $B \to bb \mid b$; the string $aabbb$.

**Find.** A derivation of $aabbb$.

**Method.** Use $S \to ASB$ once per a, end with $S \to \varepsilon$, then choose for each $B$ the block that makes the count right.

1. $S \Rightarrow ASB$, by $S \to ASB$.
2. $ASB \Rightarrow aSB$, by $A \to a$.
3. $aSB \Rightarrow aASBB$, by $S \to ASB$.
4. $aASBB \Rightarrow aaSBB$, by $A \to a$.
5. $aaSBB \Rightarrow aaBB$, by $S \to \varepsilon$.
6. $aaBB \Rightarrow aabbB$, by $B \to bb$.
7. $aabbB \Rightarrow aabbb$, by $B \to b$.

**Check.** Two $B$s give between $2 \times 1 = 2$ and $2 \times 2 = 4$ b's; this derivation chose $2 + 1 = 3$, and $aabbb$ has 3 b's.

The grammar generates exactly $L_1$. With $n$ uses of $S \to ASB$, there are $n$ a's and $n$ blocks of one or two b's. So the number of b's is at least $n \times 1 = n$ and at most $n \times 2 = 2n$. Every number in between is reached by choosing how many blocks are bb.

### Equal Numbers of 0s and 1s {slides:L12-12} {#l12-design-equal}

Now the 0s and 1s can come in any order, so they cannot be built from the outside in. [Slide 12](#slide:L12-12) asks for

$$
L_2 = \{w \in \{0, 1\}^* \mid \#_0(w) = \#_1(w)\}
$$

where $\#_0(w)$ is the number of 0s in $w$ and $\#_1(w)$ the number of 1s. The slide lists $\varepsilon$, $01$, $10$, $0101$, $110001$.

The grammar is

$$
S \to 1S0S \mid 0S1S \mid \varepsilon
$$

Why it works: every rule adds one 0 and one 1 together, or nothing, so every derived string has equal counts. In the other direction, a non-empty string with equal counts starts with a 1 or a 0. Its first symbol is matched by the first later point where the counts of 0s and 1s become equal again. The part between them and the part after them each have equal counts, which is the shape $1S0S$ or $0S1S$. The reason for "every such string" is an addition; the slide states the grammar only.

**Given.** $S \to 1S0S \mid 0S1S \mid \varepsilon$; the string $0101$.

**Find.** A derivation of $0101$, always replacing the leftmost variable.

**Method.** The first symbol is 0, so start with $S \to 0S1S$, then split the rest the same way.

1. $S \Rightarrow 0S1S$, by $S \to 0S1S$.
2. $0S1S \Rightarrow 01S$, by $S \to \varepsilon$ on the first $S$.
3. $01S \Rightarrow 010S1S$, by $S \to 0S1S$.
4. $010S1S \Rightarrow 0101S$, by $S \to \varepsilon$.
5. $0101S \Rightarrow 0101$, by $S \to \varepsilon$.

**Check.** $S \to 0S1S$ was used twice, so the string has $2$ zeros and $2$ ones, and $0101$ has 2 of each.

### Balanced Brackets {slides:L12-13} {#l12-design-balanced}

Balanced brackets are the nesting that finite automata cannot follow. [Slide 13](#slide:L12-13) asks for

$$
L_3 = \{w \in \{[, ]\}^* \mid w \text{ is balanced}\}
$$

A string is **balanced** when every `[` is closed by a later `]`, and no `]` comes before its `[`. Reading left to right, the number of `]` never gets ahead of the number of `[`, and at the end the two numbers are equal. The slide lists $\varepsilon$, `[]`, `[[]]`, `[][]`.

The grammar is

$$
S \to [S] \mid SS \mid \varepsilon
$$

It has one rule for each way to build a balanced string. Wrap a balanced string in a pair of brackets, put two balanced strings side by side, or take nothing.

**Given.** $S \to [S] \mid SS \mid \varepsilon$; the string `[[]][]`.

**Find.** A derivation of `[[]][]`.

**Method.** The string is two balanced blocks side by side, `[[]]` and `[]`, so start with $S \to SS$.

1. $S \Rightarrow SS$, by $S \to SS$.
2. $SS \Rightarrow [S]S$, by $S \to [S]$.
3. $[S]S \Rightarrow [[S]]S$, by $S \to [S]$.
4. $[[S]]S \Rightarrow [[\,]]S$, by $S \to \varepsilon$.
5. $[[\,]]S \Rightarrow [[\,]][S]$, by $S \to [S]$.
6. $[[\,]][S] \Rightarrow [[\,]][\,]$, by $S \to \varepsilon$.

**Check.** Read `[[]][]` left to right and keep a count, +1 for `[` and −1 for `]`: $1, 2, 1, 0, 1, 0$. It never goes below 0 and ends at 0, so the string is balanced, as the derivation promised.

:::pitfall Two mistakes in designing grammars
- **Building the two halves separately.** For $L_1$ it is tempting to write $S \to XY$, $X \to aX \mid \varepsilon$, $Y \to bY \mid bbY \mid \varepsilon$. That grammar makes the a's and the b's independently, so it also makes $abbbbb$, with $1$ a and $5$ b's, where $5 > 2 \times 1$. The counts must be tied together inside one rule, as $S \to ASB$ does.
- **Forgetting the empty string.** In $L_1$ the case $n = 0$ forces $m = 0$, so $\varepsilon \in L_1$. Without $S \to \varepsilon$ the derivation could never stop, and the grammar would generate nothing at all.
:::

### Practice Problems from the Slides {slides:L12-14} {#l12-practice}

[Slide 14](#slide:L12-14) gives three languages to design grammars for. Each is a question below. Part (a) as printed reads $3n \le m \le 5m$; the last letter is a typo for $3n \le m \le 5n$. As printed, $m \le 5m$ always holds, so the condition would only be $m \ge 3n$. These notes follow $3n \le m \le 5n$, which matches the pattern of Slide 11.

:::question Between three and five b's per a {#l12-q-practice-a}
From Slide L12-14, problem (a): construct a CFG for $L = \{a^nb^m \mid n \ge 0,\ 3n \le m \le 5n\}$ (the slide prints $5m$, a typo for $5n$). Derive the string $abbbb$ and check it.
:::

:::solution
**Given.** $L = \{a^nb^m \mid n \ge 0,\ 3n \le m \le 5n\}$; the string $abbbb$.

**Find.** A CFG for $L$ and a derivation of $abbbb$.

**Method.** Pair each a with a block of 3, 4 or 5 b's, nested from the outside in.

1. **The grammar.** $S \to aSbbb \mid aSbbbb \mid aSbbbbb \mid \varepsilon$. Each rule other than $S \to \varepsilon$ adds one a on the left and 3, 4 or 5 b's on the right of the $S$.
2. **Why it is exactly $L$.** With $n$ uses of the non-empty rules there are $n$ a's, followed by $n$ blocks of 3 to 5 b's. So $m$ is at least $3n$ and at most $5n$, and every value in between is reached by choosing the block sizes. With $n = 0$ only $\varepsilon$ is made, and $L$ contains only $\varepsilon$ with $n = 0$, since $0 \le m \le 0$.
3. **The derivation.** $abbbb$ has $n = 1$ and $m = 4$, so use the 4-b rule once: $S \Rightarrow aSbbbb$, by $S \to aSbbbb$; then $aSbbbb \Rightarrow abbbb$, by $S \to \varepsilon$.

**Check.** $abbbb$ has $1$ a and $4$ b's, and $3 \times 1 = 3 \le 4 \le 5 = 5 \times 1$.

**Answer.** $S \to aSbbb \mid aSbbbb \mid aSbbbbb \mid \varepsilon$. It derives $abbbb$ in 2 steps: $S \Rightarrow aSbbbb \Rightarrow abbbb$.
:::

:::question Strictly more b's than a's, at most twice as many {#l12-q-practice-b}
From Slide L12-14, problem (b): construct a CFG for $L = \{a^nb^m \mid n \ge 0,\ n < m \le 2n\}$. Say which small strings are in $L$, derive $aabbb$, and explain why $ab$ is not generated.
:::

:::solution
**Given.** $L = \{a^nb^m \mid n \ge 0,\ n < m \le 2n\}$.

**Find.** A CFG, the smallest strings of $L$, a derivation of $aabbb$, and why $ab \notin L(G)$.

**Method.** Start from the grammar of Slide 11 for $n \le m \le 2n$, then force at least one a to take two b's, which makes $m > n$.

1. **Small cases.** $n = 0$ needs $0 < m \le 0$, which no $m$ satisfies, so $\varepsilon \notin L$ and every string of $L$ has an a. $n = 1$ needs $1 < m \le 2$, so $m = 2$: $abb$. $n = 2$ allows $m = 3$ or $m = 4$: $aabbb$, $aabbbb$.
2. **The grammar.** $S \to aSb \mid aSbb \mid abb$. The derivation must end with $S \to abb$, which is the one a that surely gets two b's. Every other a gets one or two b's.
3. **Why it is exactly $L$.** With $k$ uses of $aSb$ or $aSbb$ before the final $abb$, there are $n = k + 1$ a's. The b's number $2$ from the last rule plus between $k$ and $2k$ from the others: from $k + 2 = n + 1$ to $2k + 2 = 2n$. That is $n < m \le 2n$.
4. **The derivation of $aabbb$.** $S \Rightarrow aSb$, by $S \to aSb$; then $aSb \Rightarrow aabbb$, by $S \to abb$.
5. **Why not $ab$.** Every derivation ends with $S \to abb$, which already gives 2 b's for the a it adds. $ab$ has 1 a and only 1 b.

**Check.** $aabbb$ has $n = 2$ and $m = 3$, and $2 < 3 \le 4$. $ab$ has $n = 1$ and $m = 1$, and $1 < 1$ is false, so $ab \notin L$, which agrees with step 5.

**Answer.** $S \to aSb \mid aSbb \mid abb$. The shortest string is $abb$; $aabbb$ is derived as $S \Rightarrow aSb \Rightarrow aabbb$; $ab$ is not generated because the last rule always gives two b's.
:::

:::question b's equal to a's plus c's {#l12-q-practice-c}
From Slide L12-14, problem (c): construct a CFG for $L = \{a^nb^mc^l \mid m = n + l,\ l, m, n \ge 0\}$, and derive $abbbcc$.
:::

:::solution
**Given.** $L = \{a^nb^mc^l \mid m = n + l\}$; the string $abbbcc$.

**Find.** A CFG and a derivation of $abbbcc$.

**Method.** Split the b's into the first $n$, which match the a's, and the last $l$, which match the c's: $a^nb^mc^l = a^nb^n \, b^lc^l$. Build each half as $0^n1^n$ is built, and put them side by side.

1. **The grammar.** $S \to XY$, $X \to aXb \mid \varepsilon$, $Y \to bYc \mid \varepsilon$. $X$ generates $a^nb^n$ and $Y$ generates $b^lc^l$.
2. **Why it is exactly $L$.** $XY$ gives $a^nb^n b^lc^l = a^nb^{n+l}c^l$, which has $m = n + l$. Every string of $L$ splits this way, so every one is generated.
3. **The derivation.** $abbbcc$ has $n = 1$, $m = 3$, $l = 2$, so $X$ makes $ab$ and $Y$ makes $bbcc$.
   1. $S \Rightarrow XY$, by $S \to XY$.
   2. $XY \Rightarrow aXbY$, by $X \to aXb$.
   3. $aXbY \Rightarrow abY$, by $X \to \varepsilon$.
   4. $abY \Rightarrow abbYc$, by $Y \to bYc$.
   5. $abbYc \Rightarrow abbbYcc$, by $Y \to bYc$.
   6. $abbbYcc \Rightarrow abbbcc$, by $Y \to \varepsilon$.

**Check.** $abbbcc$ has $1$ a, $3$ b's and $2$ c's, and $1 + 2 = 3$.

**Answer.** $S \to XY$, $X \to aXb \mid \varepsilon$, $Y \to bYc \mid \varepsilon$; it derives $abbbcc$ in the 6 steps above.
:::

:::question Deriving a string that starts with 1 {#l12-q-derive-equal}
In the grammar $S \to 1S0S \mid 0S1S \mid \varepsilon$ of Slide 12, give a leftmost derivation of $110001$, one rule per step. Then explain why the grammar can never derive $100$.
:::

:::solution
**Given.** $S \to 1S0S \mid 0S1S \mid \varepsilon$; the strings $110001$ and $100$.

**Find.** A leftmost derivation of $110001$, and why $100$ is not derived.

**Method.** Match the first symbol with the first later point where the counts become equal. The part between and the part after then each have equal counts, and each is an $S$.

1. **The split.** $110001$ starts with 1. Counting $+1$ for 1 and $-1$ for 0: $1, 2, 1, 0, -1, 0$. The count first returns to 0 after the 4th symbol. So the first 1 is matched by the 0 in position 4, the middle part is $10$ and the rest is $01$: $1 \cdot 10 \cdot 0 \cdot 01$, the shape $1S0S$.
2. **The derivation.**
   1. $S \Rightarrow 1S0S$, by $S \to 1S0S$.
   2. $1S0S \Rightarrow 11S0S0S$, by $S \to 1S0S$ on the first $S$ (the middle part $10$).
   3. $11S0S0S \Rightarrow 110S0S$, by $S \to \varepsilon$.
   4. $110S0S \Rightarrow 1100S$, by $S \to \varepsilon$.
   5. $1100S \Rightarrow 11000S1S$, by $S \to 0S1S$ (the last part $01$).
   6. $11000S1S \Rightarrow 110001S$, by $S \to \varepsilon$.
   7. $110001S \Rightarrow 110001$, by $S \to \varepsilon$.
3. **Why not $100$.** Every rule adds one 0 and one 1 together, or nothing. So every derived string has as many 0s as 1s. $100$ has 2 zeros and 1 one.

**Check.** $110001$ has $3$ ones and $3$ zeros, and the derivation used the two non-empty rules $2 + 1 = 3$ times, each adding one 0 and one 1.

**Answer.** The 7-step leftmost derivation above gives $110001$. $100$ cannot be derived, because the grammar keeps the counts of 0s and 1s equal and $100$ has $2 \ne 1$.
:::

:::question One more a than b {#l12-q-one-extra-a}
Design a CFG for $\{w \in \{a, b\}^* \mid \#_a(w) = \#_b(w) + 1\}$, the strings with exactly one more a than b. Explain why it works, and derive $baa$.
:::

:::solution
**Given.** The language of strings over $\{a, b\}$ with one more a than b; the string $baa$.

**Find.** A CFG, the reason it is right, and a derivation of $baa$.

**Method.** Cut such a string at the extra a, into two parts that each have equal counts. Reuse the equal-count grammar of Slide 12 for the parts.

1. **The cut.** Read the string left to right with a count, $+1$ for a and $-1$ for b. It starts at 0 and ends at $+1$. Take the first a that brings the count from 0 to $+1$ for the first time. Before it the count is back at 0, so the part before has equal counts. After it the count goes from $+1$ to $+1$, so the part after has equal counts too.
2. **The grammar.** $S \to TaT$, with $T \to aTbT \mid bTaT \mid \varepsilon$ generating the strings with equal counts, as on Slide 12 with a, b in place of 0, 1.
3. **Why it is exactly the language.** $TaT$ adds one a to two equal-count parts, so it has one more a than b. By step 1 every string of the language has this shape.
4. **The derivation of $baa$.** The count is $-1, 0, +1$: the a that first reaches $+1$ is the third symbol. So the part before is $ba$ and the part after is empty.
   1. $S \Rightarrow TaT$, by $S \to TaT$.
   2. $TaT \Rightarrow bTaTaT$, by $T \to bTaT$.
   3. $bTaTaT \Rightarrow baTaT$, by $T \to \varepsilon$.
   4. $baTaT \Rightarrow baaT$, by $T \to \varepsilon$.
   5. $baaT \Rightarrow baa$, by $T \to \varepsilon$.

**Check.** $baa$ has $2$ a's and $1$ b, and $2 = 1 + 1$.

**Answer.** $S \to TaT$, $T \to aTbT \mid bTaT \mid \varepsilon$; it derives $baa$ in the 5 steps above.
:::

:::question The language of a grammar {#l12-q-language}
What language does the grammar $S \to aS \mid Sb \mid \varepsilon$ generate? Prove both directions, and give a derivation of $aab$.
:::

:::solution
**Answer.** It generates $a^*b^* = \{a^ib^j \mid i, j \ge 0\}$: any number of a's followed by any number of b's.

**Why.**

1. **Every derived string is in $a^*b^*$.** At every step the current string has the form $a^iSb^j$: it starts as $S$, with $i = j = 0$. $S \to aS$ adds an a just left of $S$, making $a^{i+1}Sb^j$, and $S \to Sb$ adds a b just right of $S$, making $a^iSb^{j+1}$. $S \to \varepsilon$ ends with $a^ib^j$.
2. **Every string of $a^*b^*$ is derived.** For $a^ib^j$, use $S \to aS$ $i$ times, $S \to Sb$ $j$ times, then $S \to \varepsilon$.
3. **The derivation of $aab$**, with $i = 2$ and $j = 1$: $S \Rightarrow aS \Rightarrow aaS \Rightarrow aaSb \Rightarrow aab$, using $S \to aS$, $S \to aS$, $S \to Sb$, $S \to \varepsilon$.
4. **No b comes before an a.** In $a^iSb^j$ every a is left of $S$ and every b is right of it, so $ba$ is never derived.

**Common wrong answer.** "It generates every string over $\{a, b\}$, since it can add an a or a b at any time." The a's are always added on the left of $S$ and the b's on the right, so the order is fixed: $ba$ has no derivation.
:::

## The Chomsky Hierarchy {slides:L12-15} {#l12-chomsky-hierarchy}

Context-free grammars have a single variable on the left of every rule. Allowing more on the left gives more powerful grammars, and restricting the right gives weaker ones. The Chomsky hierarchy sorts grammars by the form of their rules.

[Slide 15](#slide:L12-15) says that in the 1950s **Noam Chomsky** structured a hierarchy of formal languages. It is based on the properties of the grammars needed to generate them. He classified grammars into **four types**, Type 3, Type 2, Type 1 and Type 0, by the form of their production rules.

### Languages, Machines and Grammars {slides:L12-16} {#l12-hierarchy-table}

[Slide 16](#slide:L12-16) lists each type with its class of languages, the machine that recognizes that class, and the grammar that generates it.

| Type | Language class | Machine | Grammar |
| :- | :- | :- | :- |
| Type 3 | regular languages | finite automaton (FA) | regular grammar, also called restricted grammar |
| Type 2 | context-free languages | pushdown automaton (PDA) | context-free grammar |
| Type 1 | context-sensitive languages | linear bounded automaton (LBA) | context-sensitive grammar |
| Type 0 | recursively enumerable languages | Turing machine (TM) | unrestricted grammar |

The machines below the first row are new here. A **pushdown automaton** is a finite automaton with a stack, taught in [part 13](#l17-pushdown-automaton). A **Turing machine** has an unlimited tape it can read and write in both directions (page C). A **linear bounded automaton** is a Turing machine whose tape is limited to the length of its input (an addition; the slides only name it).

{slides:L12-17}

[Slide 17](#slide:L12-17) draws the classes as nested sets and writes $Type_{i+1} \subseteq Type_i$ for $i = 0, 1, 2$. So every regular language is context free, every context-free language is context sensitive, and every context-sensitive language is recursively enumerable. {{fig:l12-hierarchy-sets}} redraws it.

:::diagram l12-hierarchy-sets
The Chomsky hierarchy as nested sets, Type 3 innermost, with the machine that recognizes each class, from Slides 16 and 17.
:::

:::explain
Four nested boxes, from the outside in. Type 0, recursively enumerable, is grey. Type 1, context sensitive, is violet. Type 2, context free, is blue. Type 3, regular, is green. The red label at the bottom of each box names its machine: Turing machine, linear bounded automaton, pushdown automaton, finite automaton. One example language sits in each ring. Find the ring holding $\{0^n1^n\}$: it is context free but not regular.
:::

The inclusions are strict: each class has languages the next one in lacks. This is an addition to the slides. $\{0^n1^n \mid n \ge 0\}$ is context free but not regular (page A). $\{a^nb^nc^n \mid n \ge 1\}$ is context sensitive but not context free, as [part 18](#l22-non-cfl-proofs) shows.

### The Four Rule Forms {slides:L12-18} {#l12-rule-forms}

Slides 18 to 21 build one picture box by box, from the innermost type outwards, and each box writes its rule form. In the forms, $V$ is the set of variables, $T$ the set of terminals (the slides write $V + T$ for $V \cup T$), and $(V + T)^*$ any string of them.

**Type 3, regular grammar** ([Slide 18](#slide:L12-18)). Rules $A \to xB \mid Bx \mid x$ with $A, B \in V$ and $x \in \Sigma^*$, a string of terminals. So each right-hand side holds at most one variable, at one end. For example, $S \to abS \mid \varepsilon$ is Type 3: $abS$ is $xB$ with $x = ab$, and $\varepsilon$ is $x$ with $x$ empty. It generates $(ab)^*$.

{slides:L12-19}

**Type 2, context-free grammar** ([Slide 19](#slide:L12-19)). Rules $A \to \alpha$ with $\alpha \in (V + T)^*$: one variable on the left, anything on the right. Every grammar of this chapter so far is Type 2. $S \to 0S1 \mid \varepsilon$ is Type 2 but not Type 3, because $0S1$ has terminals on both sides of its variable.

{slides:L12-20}

**Type 1, context-sensitive grammar** ([Slide 20](#slide:L12-20)). Rules $\alpha A \beta \to \alpha \gamma \beta$ with $A \in V$, $\alpha, \beta \in (V + T)^*$ and $\gamma \in (V + T)^+$, a non-empty string. The variable $A$ may be replaced by $\gamma$ only when $\alpha$ stands on its left and $\beta$ on its right: that is the context. Because $\gamma$ is non-empty, a rule never shortens the string, and the slide states this as $|LHS| \le |RHS|$. For example $aAb \to aBcb$ replaces $A$ by $Bc$, but only between an $a$ and a $b$.

The slide notes that **in Type 1, the start variable can derive $\varepsilon$, unlike the other variables**. Without that, no Type 1 grammar could generate the empty string. The slide leaves out a condition, and these notes add it as an erratum: the rule $S \to \varepsilon$ is allowed only when $S$ appears on **no right-hand side**. Otherwise $S$ could be erased in the middle of a derivation, and strings could shrink. For example, $S \to aSb \mid \varepsilon$ uses $S \to \varepsilon$ with $S$ on a right-hand side, so it is not Type 1 (it is Type 2).

{slides:L12-21}

**Type 0, unrestricted grammar** ([Slide 21](#slide:L12-21)). Rules $\alpha A \beta \to \gamma$ with $A \in V$ and $\alpha, \beta, \gamma \in (V + T)^*$: any string containing at least one variable may be replaced by any string, the empty one included. For example $aAb \to b$ is Type 0: it shrinks three symbols to one.

{{fig:l12-rule-forms}} puts the four forms in their nested boxes, with the Type 3 form corrected as explained next.

:::diagram l12-rule-forms
The four rule forms of Slides 18 to 21 in nested boxes, Type 3 innermost, with the Type 3 form corrected: all rules right linear or all left linear.
:::

:::explain
The outer grey box holds the Type 0 form, and the violet box inside it the Type 1 form with its length condition. The blue box holds the Type 2 form, and the green box at the centre the corrected Type 3 form. Each box also names the machine for its class at the bottom. The amber note inside the green box gives the correction: one grammar may not mix $A \to xB$ with $A \to Bx$. Find the one form whose left-hand side is a single variable with nothing beside it, other than Type 3.
:::

### Correcting the Regular Grammar Form {#l12-type3-erratum}

Slide 18 lists $A \to xB \mid Bx \mid x$ together, as if one grammar could use both $xB$ and $Bx$. That is an erratum. A grammar that mixes them can generate a language that is not regular. Take

$$
S \to aT \qquad T \to Sb \mid b
$$

Each rule has a slide form: $aT$ is $xB$, $Sb$ is $Bx$, and $b$ is $x$. But the grammar alternates: $S$ adds an a on the left, then $T$ adds a b on the right.

1. $S \Rightarrow aT$, by $S \to aT$.
2. $aT \Rightarrow aSb$, by $T \to Sb$.
3. $aSb \Rightarrow aaTb$, by $S \to aT$.
4. $aaTb \Rightarrow aabb$, by $T \to b$.

Every derivation adds a's and b's in pairs, so the language is $\{a^nb^n \mid n \ge 1\}$, which page A shows is not regular.

Here is the correct definition, a standard one that the slides compress. A **regular grammar** is either **right linear**, with all rules of the forms $A \to xB$ and $A \to x$, or **left linear**, with all rules of the forms $A \to Bx$ and $A \to x$. Both kinds generate exactly the regular languages.

### Classifying Grammars {slides:L12-22} {#l12-classify}

To classify a grammar, check every rule against the forms from the innermost out, and take the highest type number that every rule satisfies. [Slide 22](#slide:L12-22) asks for the highest type of three grammars.

**Given.**

| Grammar | Rules |
| :- | :- |
| 1 | $S \to AB$, $A \to a$, $B \to b$ |
| 2 | $S \to aSAc \mid abc$, $cA \to Bc$, $B \to a$ |
| 3 | $S \to aSAc \mid a$, $CAa \to Bc$, $B \to abc$ |

**Find.** The highest type of each grammar.

**Method.** Test each rule against Type 3, then 2, then 1, then 0; the grammar's type is the highest one all its rules pass.

1. **Grammar 1.** $A \to a$ and $B \to b$ are of the form $A \to x$, Type 3. But $S \to AB$ has two variables on the right, which no Type 3 form allows. Every rule has one variable on the left, so all are Type 2. **Highest type: 2.**
2. **Grammar 2.** $cA \to Bc$ has two symbols on the left, so it is not Type 2. Its length test: $|cA| = 2 \le 2 = |Bc|$, and every other rule has one symbol on the left and a longer or equal right side. So all rules pass $|LHS| \le |RHS|$. **Highest type: 1.**
3. **Grammar 3.** $CAa \to Bc$ has $|CAa| = 3 > 2 = |Bc|$: it shrinks the string, so it fails Type 1. Every rule has a variable on its left, so the grammar is Type 0. **Highest type: 0.**

The slide's answers are Type 2, Type 1 and Type 0, the same.

**Check.** Test the deciding rule of each grammar once more against the type above it. Grammar 1: is $S \to AB$ right linear or left linear? No, it has two variables. Grammar 2: is $cA \to Bc$ of the form "one variable on the left"? No. Grammar 3: is $3 \le 2$? No.

One remark on grammar 2. $cA \to Bc$ passes the length test that Slide 20 prints. But it is not of the stricter form $\alpha A \beta \to \alpha \gamma \beta$, because the $c$ beside $A$ does not stay in place. These notes follow the slide's length test. The two definitions give the same class of languages (a standard fact, added here).

:::pitfall Type of a grammar against class of a language
- **Concluding from a grammar's type that the language is no simpler.** Grammar 1 of Slide 22 is Type 2, yet its language is $\{ab\}$, a regular language: the Type 3 grammar $S \to ab$ generates it. The type of one grammar says what form its rules have. A language belongs to Type $i$ when **some** grammar of Type $i$ generates it.
:::

:::question Classify four grammars {#l12-q-classify}
Give the highest type (0 to 3) of each grammar, naming the rule that decides it.

- **(a)** $S \to aA \mid b$, $A \to aA \mid \varepsilon$
- **(b)** $S \to aSb \mid ab$
- **(c)** $S \to aSBc \mid abc$, $cB \to Bc$, $bB \to bb$
- **(d)** $S \to AB$, $AB \to BA$, $A \to a$, $B \to \varepsilon$
:::

:::solution
**Given.** The four grammars. The forms of Slides 18 to 21, with Type 3 corrected to all right linear or all left linear. Type 1 allows $S \to \varepsilon$ only for a start variable on no right-hand side.

**Find.** The highest type of each grammar, and the deciding rule.

**Method.** Test every rule from Type 3 outwards; the grammar's type is the highest type all its rules pass.

1. **Grammar (a).** $S \to aA$ and $A \to aA$ are $A \to xB$; $S \to b$ is $A \to x$; $A \to \varepsilon$ is $A \to x$ with $x = \varepsilon$. All rules are right linear, so it is **Type 3**. It generates $\{a^n \mid n \ge 1\} \cup \{b\}$.
2. **Grammar (b).** $S \to aSb$ has terminals on both sides of $S$, so it is neither right nor left linear. It has one variable on the left, so it is **Type 2**. It generates $\{a^nb^n \mid n \ge 1\}$.
3. **Grammar (c).** $cB \to Bc$ and $bB \to bb$ have two symbols on the left, so the grammar is not Type 2. The lengths are $|cB| = 2 \le 2 = |Bc|$ and $|bB| = 2 \le 2 = |bb|$, and the $S$ rules have 1 symbol on the left. No rule erases anything, so it is **Type 1**.
4. **Grammar (d).** $AB \to BA$ has two symbols on the left, so it is not Type 2. $B \to \varepsilon$ shrinks a variable that is not the start variable: $|B| = 1 > 0$. So it fails Type 1 and is **Type 0**.

**Check.** Test each deciding rule against the next type up.

- (a) Type 3 is the highest type, so nothing is above it.
- (b) $aSb$ is not of the form $xB$ or $Bx$.
- (c) $cB$ is not a single variable.
- (d) $1 \le 0$ is false.

**Answer.** (a) **Type 3**, (b) **Type 2**, (c) **Type 1**, (d) **Type 0**.
:::

:::question A grammar that mixes left and right linear rules {#l12-q-mixed-linear}
Take the grammar $S \to 0A \mid \varepsilon$, $A \to S1$.

- **(a)** Find $L(G)$ and derive $0011$.
- **(b)** Every rule matches one of the forms printed on Slide 18. Why is $L(G)$ still not regular?
- **(c)** Change the rule $A \to S1$ to $A \to 1S$. What language do you get, and why is it regular?
:::

:::solution
**Given.** $G$: $S \to 0A \mid \varepsilon$, $A \to S1$; page A: $\{0^n1^n \mid n \ge 0\}$ is not regular.

**Find.** (a) $L(G)$ and a derivation of $0011$. (b) Why $L(G)$ is not regular. (c) The language after the change, and why it is regular.

**Method.** Follow what each rule adds and where.

**(a) The language.** $S \to 0A$ adds a 0 on the left, and $A \to S1$ then adds a 1 on the right of the next $S$. So the rules add a 0 and a 1 in pairs, nested, until $S \to \varepsilon$. $L(G) = \{0^n1^n \mid n \ge 0\}$.

1. $S \Rightarrow 0A$, by $S \to 0A$.
2. $0A \Rightarrow 0S1$, by $A \to S1$.
3. $0S1 \Rightarrow 00A1$, by $S \to 0A$.
4. $00A1 \Rightarrow 00S11$, by $A \to S1$.
5. $00S11 \Rightarrow 0011$, by $S \to \varepsilon$.

**(b) Why not regular.** $0A$ is the form $xB$, $S1$ is the form $Bx$, and $\varepsilon$ is $x$. But the grammar uses both $xB$ and $Bx$, so it is neither right linear nor left linear. A grammar must use one kind only to be regular. $L(G) = \{0^n1^n\}$ is not regular by page A, which shows the printed form is too generous.

**(c) After the change.** The grammar is $S \to 0A \mid \varepsilon$, $A \to 1S$: all rules are $A \to xB$ or $A \to x$, so it is right linear. The rules now add $01$ at the right end each time: $S \Rightarrow 0A \Rightarrow 01S \Rightarrow 010A \Rightarrow 0101S \Rightarrow 0101$. The language is $(01)^* = \{\varepsilon, 01, 0101, \dots\}$. It is regular: a right linear grammar is a nondeterministic finite automaton (NFA) in disguise, an addition to the slides. Make one state per variable, $S$ and $A$; the rule $S \to 0A$ is an arrow from $S$ to $A$ on 0, $A \to 1S$ an arrow from $A$ to $S$ on 1, and $S \to \varepsilon$ makes $S$ accepting. That NFA accepts $(01)^*$.

**Check.**

- (a) $0011$ has $2$ zeros then $2$ ones, and the derivation used $S \to 0A$ twice.
- (c) Run $0101$ on the NFA: $S \xrightarrow{0} A \xrightarrow{1} S \xrightarrow{0} A \xrightarrow{1} S$, which is accepting. Run $0011$: $S \xrightarrow{0} A$, and $A$ has no arrow on 0, so it is rejected, as it should be.

**Answer.**

- (a) $L(G) = \{0^n1^n \mid n \ge 0\}$; $0011$ is derived in 5 steps.
- (b) The grammar mixes $xB$ and $Bx$ rules, so it is not a regular grammar, and its language is not regular.
- (c) With $A \to 1S$ the language is $(01)^*$, regular because the grammar is right linear.
:::

## Practice sheet problems {slides:none} {#l12-practice-sheets}

These problems apply the chapter’s methods to the tutorial sheets and practice banks.

:::question Wrapping around an empty center {#l12-q-t5-1a}
From Tutorial 5, Question 1a. $S \to aSa \mid bSb \mid \varepsilon$. Describe the language generated by the grammar.
:::

:::solution
**Given.** $S \to aSa \mid bSb \mid \varepsilon$.

**Find.** Describe the language generated by the grammar.

**Method.** Read the terminals added on either side of the current variable.

Each recursive step puts identical symbols at opposite ends. The stopping rule leaves an empty center. Conversely, strip the equal outer symbols of any even palindrome until you reach the empty word. Reverse those choices to obtain its derivation.

1. $S \Rightarrow aSa$.
2. $aSa \Rightarrow abSba$.
3. $abSba \Rightarrow abba$.

**Check.** The independently described word $ab(ab)^R$ equals $abba$. Trying $aba$ leaves the center $b$, where the grammar needs the empty word.

**Answer.** $L(G)=\{ww^R\mid w\in\{a,b\}^*\}$.
:::

:::question Wrapping around a single letter {#l12-q-t5-1b}
From Tutorial 5, Question 1b. $S \to aSa \mid bSb \mid a \mid b$. Describe the language generated by the grammar.
:::

:::solution
**Given.** $S \to aSa \mid bSb \mid a \mid b$.

**Find.** Describe the language generated by the grammar.

**Method.** Separate the wrapping rules from the rules that stop.

The wrappers match opposite positions. Termination supplies a single $a$ or $b$. To generate any odd palindrome, remove matching ends until one symbol is left. Use that symbol as the stopping rule and the removed pairs as wrappers.

1. $S \Rightarrow aSa$.
2. $aSa \Rightarrow abSba$.
3. $abSba \Rightarrow ababa$.

**Check.** The word $ababa$ reads identically in reverse and has odd length. On $abba$, stripping $a,a$ and $b,b$ leaves no center symbol.

**Answer.** $L(G)=\{w x w^R\mid w\in\{a,b\}^*,\ x\in\{a,b\}\}$.
:::

:::question Opposite symbols across the center {#l12-q-t5-1c}
From Tutorial 5, Question 1c. $S \to aSb \mid bSa \mid \varepsilon$. Describe the language generated by the grammar.
:::

:::solution
**Given.** $S \to aSb \mid bSa \mid \varepsilon$.

**Find.** Describe the language generated by the grammar.

**Method.** Read the outside pair generated by each recursive choice.

The pair is either $a,b$ or $b,a$, and the base gives no center. Thus the right half is the reverse of the first half with letters exchanged. Conversely, use the first half to select the wrappers in order. Each opposite end is then forced.

1. $S \Rightarrow aSb$.
2. $aSb \Rightarrow aaSbb$.
3. $aaSbb \Rightarrow aabb$.

**Check.** Exchange $a$ and $b$ in $aa$ and reverse to get $bb$. Trying $abba$ fails at the first pair because its ends are equal.

**Answer.** $L(G)=\{w\overline{w}^{R}\mid w\in\{a,b\}^*\}$, where the bar exchanges the two letters.
:::

:::question A grammar with one change of variable {#l12-q-t5-1d}
From Tutorial 5, Question 1d. $S \to aSa \mid bSb \mid aAb \mid bAa$, $A \to aAa \mid bAb \mid a \mid b \mid \varepsilon$. Describe the language generated by the grammar.
:::

:::solution
**Given.** $S \to aSa \mid bSb \mid aAb \mid bAa$, $A \to aAa \mid bAb \mid a \mid b \mid \varepsilon$.

**Find.** Describe the language generated by the grammar.

**Method.** Compare the pairs made before, during, and after the change from $S$ to $A$.

$S$ wraps with matching letters until it must switch to $A$ through one mismatched pair. $A$ wraps with matching letters and then leaves an empty or one-letter center. Conversely, wrap the matching pairs outside the mismatch with $S$, switch at the mismatch, and wrap the inner matching pairs with $A$.

1. $S \Rightarrow aSa$.
2. $aSa \Rightarrow abAaa$.
3. $abAaa \Rightarrow abaa$.

**Check.** Reading $abaa$ from both ends, the outer $a,a$ matches and the inner $b,a$ differs. In $abba$ both pairs match, so the required switch has nowhere to occur.

**Answer.** The language consists of binary-alphabet words over $\{a,b\}$ with exactly one mismatched mirror pair.
:::

:::question Building a word from its left end {#l12-q-t5-1e}
From Tutorial 5, Question 1e. $S \to aS \mid bS \mid a$. Describe the language generated by the grammar.
:::

:::solution
**Given.** $S \to aS \mid bS \mid a$.

**Find.** Describe the language generated by the grammar.

**Method.** Identify what can appear before the terminal rule.

You may write either letter at each recursive step, leaving a variable on the right. The last rule writes $a$. Conversely, write the desired prefix letter by letter and then use the last rule.

1. $S \Rightarrow bS$.
2. $bS \Rightarrow baS$.
3. $baS \Rightarrow baa$.

**Check.** The regular expression $(a\mid b)^*a$ gives $baa$. Trying $bab$ would require the remaining $S$ to terminate with $b$.

**Answer.** $L(G)=\{a,b\}^*a$.
:::

:::question Concatenation inside a grammar {#l12-q-t5-1f}
From Tutorial 5, Question 1f. $S \to SS \mid bS \mid a$. Describe the language generated by the grammar.
:::

:::solution
**Given.** $S \to SS \mid bS \mid a$.

**Find.** Describe the language generated by the grammar.

**Method.** Induct on the parse tree for soundness, then find a derivation for each target word.

The leaf rule gives $a$. Prefixing $b$ preserves the last $a$, and joining two words ending in $a$ preserves it too. For the converse, split the word immediately after every $a$. Each piece is a run of $b$ symbols followed by one $a$. Build the pieces with $S\to bS\mid a$ and join them with $S\to SS$.

1. $S \Rightarrow SS$.
2. $SS \Rightarrow bSS$.
3. $bSS \Rightarrow baS$.
4. $baS \Rightarrow babS$.
5. $babS \Rightarrow baba$.

**Check.** The block expression $(b^*a)^+$ parses $baba$ as two copies of $ba$. The word $bab$ leaves a trailing $b$ without any terminating $a$.

**Answer.** $L(G)=\{a,b\}^*a$.
:::

:::question A separator between subtrees {#l12-q-t5-1g}
From Tutorial 5, Question 1g. $S \to SaS \mid b$. Describe the language generated by the grammar.
:::

:::solution
**Given.** $S \to SaS \mid b$.

**Find.** Describe the language generated by the grammar.

**Method.** Read the terminal leaves and the separators between the two children.

The rule $S\to b$ makes one block. If both children alternate beginning and ending with $b$, putting $a$ between them gives another word of that shape. Conversely, a word $b(ab)^r$ with $r>0$ splits after its first $b$ and the next $a$. Derive the first $b$ on the left and the shorter alternating word on the right.

1. $S \Rightarrow SaS$.
2. $SaS \Rightarrow baS$.
3. $baS \Rightarrow baSaS$.
4. $baSaS \Rightarrow babaS$.
5. $babaS \Rightarrow babab$.

**Check.** $babab$ has three $b$ symbols separated by two single $a$ symbols. Trying $bb$ would require the first split to have an $a$ that the input lacks.

**Answer.** $L(G)=b(ab)^*$.
:::

:::question Two variables that alternate {#l12-q-t5-1h}
From Tutorial 5, Question 1h. $S \to aT \mid bT \mid \varepsilon$, $T \to aS \mid bS$. Describe the language generated by the grammar.
:::

:::solution
**Given.** $S \to aT \mid bT \mid \varepsilon$, $T \to aS \mid bS$.

**Find.** Describe the language generated by the grammar.

**Method.** Track the parity of the length written before the variable.

You begin in $S$ with length zero. Writing a letter from $S$ changes to $T$, and writing from $T$ changes back to $S$. The stopping rule belongs to $S$. For any even word, follow its letters and stop at the next visit to $S$ after the last one.

1. $S \Rightarrow bT$.
2. $bT \Rightarrow baS$.
3. $baS \Rightarrow babT$.
4. $babT \Rightarrow babbS$.
5. $babbS \Rightarrow babb$.

**Check.** Grouping $babb$ as $ba$ and $bb$ gives two two-letter steps. Trying $bab$ forces a stop in $T$, which requires another letter.

**Answer.** $L(G)=(\{a,b\}^2)^*$.
:::

:::question The first block pays for two later blocks {#l12-q-t5-2a}
From Tutorial 5, Question 2a. $\{a^i b^j c^k\mid i=j+k\}$ with nonnegative exponents. Give a context-free grammar for the language.
:::

:::solution
**Given.** $\{a^i b^j c^k\mid i=j+k\}$ with nonnegative exponents.

**Find.** Give a context-free grammar for the language.

**Method.** Give each required pairing or free block its own set of rules.

$S \to aSc \mid B$, $B \to aBb \mid \varepsilon$.

$S$ wraps $a,c$ for the $k$ pairs, then switches to $B$, which wraps $a,b$ for the $j$ pairs. This yields $a^k(a^jb^j)c^k$. Choose the recursion counts $k$ and $j$ to obtain any desired word.

1. $S \Rightarrow aSc$.
2. $aSc \Rightarrow aBc$.
3. $aBc \Rightarrow aaBbc$.
4. $aaBbc \Rightarrow aabc$.

Trying $abc$ requires two wraps for the $b$ and $c$ but supplies one $a$.

**Check.** $aabc$ has $2=1+1$, and in $abc$ the count gives $1<1+1$.

**Answer.** The displayed productions with start variable $S$ generate the required language.
:::

:::question The middle block pays for both sides {#l12-q-t5-2b}
From Tutorial 5, Question 2b. $\{a^i b^j c^k\mid j=i+k\}$ with nonnegative exponents. Give a context-free grammar for the language.
:::

:::solution
**Given.** $\{a^i b^j c^k\mid j=i+k\}$ with nonnegative exponents.

**Find.** Give a context-free grammar for the language.

**Method.** Give each required pairing or free block its own set of rules.

$S \to AB$, $A \to aAb \mid \varepsilon$, $B \to bBc \mid \varepsilon$.

$A$ generates $i$ outer pairs $a,b$ and $B$ generates $k$ pairs $b,c$. The touching $b$ runs combine. Every admissible triple fixes the two recursion counts independently.

1. $S \Rightarrow AB$.
2. $AB \Rightarrow aAbB$.
3. $aAbB \Rightarrow abB$.
4. $abB \Rightarrow abbBc$.
5. $abbBc \Rightarrow abbc$.

Trying $abc$ needs two $b$ symbols, one for each outer letter.

**Check.** Split $abbc$ after its first $b$ to obtain $ab$ and $bc$, each with equal counts.

**Answer.** The displayed productions with start variable $S$ generate the required language.
:::

:::question Two choices for the middle count {#l12-q-t5-2c}
From Tutorial 5, Question 2c. $\{a^i b^j c^k\mid j=i\text{ or }j=k\}$ with nonnegative exponents. Give a context-free grammar for the language.
:::

:::solution
**Given.** $\{a^i b^j c^k\mid j=i\text{ or }j=k\}$ with nonnegative exponents.

**Find.** Give a context-free grammar for the language.

**Method.** Give each required pairing or free block its own set of rules.

$S \to AC \mid DB$, $A \to aAb \mid \varepsilon$, $B \to bBc \mid \varepsilon$, $C \to cC \mid \varepsilon$, $D \to aD \mid \varepsilon$.

$AC$ matches $a,b$ before a free $c$ run. $DB$ starts with a free $a$ run and matches $b,c$. Any target word qualifies for at least one of those choices. The recursion counts come from the fixed block lengths.

1. $S \Rightarrow DB$.
2. $DB \Rightarrow aDB$.
3. $aDB \Rightarrow aB$.
4. $aB \Rightarrow abBc$.
5. $abBc \Rightarrow abc$.

Trying $abbc$ forces $j=2$ but both $i$ and $k$ are 1, so neither start choice works.

**Check.** $abc$ can also use $S\Rightarrow AC\Rightarrow aAbC\Rightarrow abC\Rightarrow abcC\Rightarrow abc$.

**Answer.** The displayed productions with start variable $S$ generate the required language.
:::

:::question Match the first count to either later count {#l12-q-t5-2d}
From Tutorial 5, Question 2d. $\{a^i b^j c^k\mid i=j\text{ or }i=k\}$ with nonnegative exponents. Give a context-free grammar for the language.
:::

:::solution
**Given.** $\{a^i b^j c^k\mid i=j\text{ or }i=k\}$ with nonnegative exponents.

**Find.** Give a context-free grammar for the language.

**Method.** Give each required pairing or free block its own set of rules.

$S \to AC \mid D$, $A \to aAb \mid \varepsilon$, $B \to bB \mid \varepsilon$, $C \to cC \mid \varepsilon$, $D \to aDc \mid B$.

$AC$ pairs $a,b$ and adds free $c$ symbols. The second branch wraps $a,c$ around $B$, which generates the middle run. For coverage, select the branch for an equality that holds and use that common count as the number of wraps.

1. $S \Rightarrow D$.
2. $D \Rightarrow aDc$.
3. $aDc \Rightarrow aBc$.
4. $aBc \Rightarrow abBc$.
5. $abBc \Rightarrow abbBc$.
6. $abbBc \Rightarrow abbc$.

Trying $aabccc$ fails because the first count 2 equals neither 1 nor 3.

**Check.** In $abbc$ the outside counts are both 1. The arbitrary center contains two $b$ symbols.

**Answer.** The displayed productions with start variable $S$ generate the required language.
:::

:::question Two strict comparisons {#l12-q-t5-2e}
From Tutorial 5, Question 2e. $\{a^i b^j c^k\mid i<j\text{ or }i>k\}$ with nonnegative exponents. Give a context-free grammar for the language.
:::

:::solution
**Given.** $\{a^i b^j c^k\mid i<j\text{ or }i>k\}$ with nonnegative exponents.

**Find.** Give a context-free grammar for the language.

**Method.** Give each required pairing or free block its own set of rules.

$S \to AC \mid ED$, $A \to aAb \mid B$, $B \to bB \mid b$, $C \to cC \mid \varepsilon$, $E \to aE \mid a$, $D \to aDc \mid F$, $F \to bF \mid \varepsilon$.

$AC$ uses $A$ to wrap matched $a,b$ around one or more surplus $b$ symbols and $C$ for free $c$ symbols. $ED$ uses $E$ for one or more extra $a$ symbols and $D$ to wrap matched $a,c$ around a free $b$ block. Conversely, the surplus is respectively $j-i$ or $i-k$ in a valid branch.

1. $S \Rightarrow AC$.
2. $AC \Rightarrow aAbC$.
3. $aAbC \Rightarrow aBbC$.
4. $aBbC \Rightarrow abbC$.
5. $abbC \Rightarrow abbcC$.
6. $abbcC \Rightarrow abbc$.

Trying $abc$ requires a surplus in one branch. Both comparisons are ties.

**Check.** $abbc$ satisfies $1<2$ even though $1>1$ fails, so a single successful branch suffices.

**Answer.** The displayed productions with start variable $S$ generate the required language.
:::

:::question At most two a symbols per b {#l12-q-t5-2f}
From Tutorial 5, Question 2f. $\{a^i b^j\mid i\le 2j\}$ with nonnegative exponents. Give a context-free grammar for the language.
:::

:::solution
**Given.** $\{a^i b^j\mid i\le 2j\}$ with nonnegative exponents.

**Find.** Give a context-free grammar for the language.

**Method.** Give each required pairing or free block its own set of rules.

$S \to Sb \mid aSb \mid aaSb \mid \varepsilon$.

Each wrap supplies one $b$ and capacity for zero, one, or two $a$ symbols. For a desired $i$, use $\lfloor i/2\rfloor$ wraps of size two, one of size one if $i$ is odd, and fill the $j$ wraps with size zero.

1. $S \Rightarrow aaSb$.
2. $aaSb \Rightarrow aaaSbb$.
3. $aaaSbb \Rightarrow aaabb$.

Trying $aaab$ runs out of $b$ symbols after one wrap, which supplies at most two $a$ symbols.

**Check.** Reading $aaabb$ as $i=3$ and $j=2$ gives $i\le 4$. The base also permits the boundary pair $(0,0)$.

**Answer.** The displayed productions with start variable $S$ generate the required language.
:::

:::question Strictly below the two-per-b bound {#l12-q-t5-2g}
From Tutorial 5, Question 2g. $\{a^i b^j\mid i<2j\}$ with nonnegative exponents. Give a context-free grammar for the language.
:::

:::solution
**Given.** $\{a^i b^j\mid i<2j\}$ with nonnegative exponents.

**Find.** Give a context-free grammar for the language.

**Method.** Give each required pairing or free block its own set of rules.

$S \to aaSb \mid Tb \mid aTb$, $T \to Tb \mid aTb \mid aaTb \mid \varepsilon$.

$S$ continues with full-size wraps until it chooses a wrap of size zero or one. $T$ allows any wrap afterwards. A target word has a decomposition into at most two $a$ symbols per $b$ as in the capacity argument. At least one wrap must be short, because equality would result if all were full.

1. $S \Rightarrow aaSb$.
2. $aaSb \Rightarrow aaaTbb$.
3. $aaaTbb \Rightarrow aaabb$.

Trying $aab$ gives a single full wrap and leaves $S$ with no stopping rule.

**Check.** The accepted counts satisfy $3<2\cdot2$. At $(2,1)$ the two sides are equal.

**Answer.** The displayed productions with start variable $S$ generate the required language.
:::

:::question One or two b symbols per a {#l12-q-t5-2h}
From Tutorial 5, Question 2h. $\{a^i b^j\mid i\le j\le 2i\}$ with nonnegative exponents. Give a context-free grammar for the language.
:::

:::solution
**Given.** $\{a^i b^j\mid i\le j\le 2i\}$ with nonnegative exponents.

**Find.** Give a context-free grammar for the language.

**Method.** Give each required pairing or free block its own set of rules.

$S \to aSb \mid aSbb \mid \varepsilon$.

Choose one wrap per $a$. Each contributes one mandatory $b$. Use the two-$b$ rule on $j-i$ of the $i$ wraps, which is possible exactly under the given bounds.

1. $S \Rightarrow aSbb$.
2. $aSbb \Rightarrow aaSbbb$.
3. $aaSbbb \Rightarrow aabbb$.

Trying $abbb$ needs three $b$ symbols from a single wrap.

**Check.** $aabbb$ has two mandatory $b$ symbols and one extra, with capacity for two extra.

**Answer.** The displayed productions with start variable $S$ generate the required language.
:::

:::question A strict surplus of ones {#l12-q-cp-1}
From Practice Questions on CFG/PDA, Question 1. $L=\{0^i1^j0^k\mid j>i+k\}$. The sheet gives $001111100$ as an example in $L$. Give a CFG for $L$.
:::

:::solution
**Given.** $L=\{0^i1^j0^k\mid j>i+k\}$. The sheet gives $001111100$ as an example in $L$.

**Find.** Give a CFG for $L$.

**Method.** Match each outside zero to a one. Put the surplus between the two matching blocks.

$S \to ADB$, $A \to 0A1 \mid \varepsilon$, $D \to 1D \mid 1$, $B \to 1B0 \mid \varepsilon$. $A$ contributes $0^i1^i$, $D$ contributes $1^d$ with $d\ge1$, and $B$ contributes $1^k0^k$. Conversely, for any given triple choose $d=j-i-k$.

1. $S \Rightarrow ADB$.
2. $ADB \Rightarrow 0A1DB$.
3. $0A1DB \Rightarrow 00A11DB$.
4. $00A11DB \Rightarrow 0011DB$.
5. $0011DB \Rightarrow 00111B$.
6. $00111B \Rightarrow 001111B0$.
7. $001111B0 \Rightarrow 0011111B00$.
8. $0011111B00 \Rightarrow 001111100$.

For $010$, both outer zeroes need matches. The sole one cannot serve both and leave a surplus.

**Check.** $001111100$ has five ones and four zeroes, split two on each side.

**Answer.** Use the displayed production set starting from $S$. The strict condition is enforced by $D$.
:::

{{fig:l12-cp-2-dfa}} shows the three-state DFA from Practice Questions on CFG/PDA, Question 2.

:::diagram l12-cp-2-dfa
The three-state DFA from Practice Questions on CFG/PDA, Question 2.
:::

:::explain
The entering arrow marks $q_0$ and the double ring marks final state $q_2$. Start at $q_0$. Follow two arrows labelled 0 to reach $q_2$. Find the arrow labelled 1 that sends you back to $q_0$.
:::

:::question Turn a DFA into a grammar {#l12-q-cp-2}
From Practice Questions on CFG/PDA, Question 2. {{fig:l12-cp-2-dfa}} gives the DFA with start $q_0$ and accepting state $q_2$. Construct a context-free grammar for the DFA.
:::

:::solution
**Given.** {{fig:l12-cp-2-dfa}} gives the DFA with start $q_0$ and accepting state $q_2$.

**Find.** Construct a context-free grammar for the DFA.

**Method.** Use a variable for each state, an input production for each arrow and an empty production at a final state.

Use $A,B,C$ for $q_0,q_1,q_2$ respectively. Start at $A$. The grammar is $A \to 0B \mid 1A$, $B \to 0C \mid 1A$, $C \to 0C \mid 1A \mid \varepsilon$. In a form $uX$, the terminal prefix $u$ is the path read so far, and $X$ records its endpoint. Induct on path length to keep this correspondence in both directions. A derivation stops precisely at $C$.

| Read so far | State |
| :- | :- |
| $\varepsilon$ | $q_0$ |
| $1$ | $q_0$ |
| $10$ | $q_1$ |
| $100$ | $q_2$ |

1. $A \Rightarrow 1A$.
2. $1A \Rightarrow 10B$.
3. $10B \Rightarrow 100C$.
4. $100C \Rightarrow 100$. On $101$, the DFA moves $q_0,q_0,q_1,q_0$. The grammar reaches $101A$, where it needs another input symbol before it can stop.

**Check.** The DFA state tracks whether the final run of zeroes has length zero, one, or at least two. Thus $100$ passes the suffix test and $101$ fails.

**Answer.** The grammar starting at $A$ generates exactly the words ending in $00$.
:::

:::question The complement of matched blocks {#l12-q-cp-4}
From Practice Questions on CFG/PDA, Question 4. The language $\{a^nb^n\mid n\ge0\}$ over $\{a,b\}$. Give a CFG for its complement.
:::

:::solution
**Given.** The language $\{a^nb^n\mid n\ge0\}$ over $\{a,b\}$.

**Find.** Give a CFG for its complement.

**Method.** Separate words violating block order from ordered words with unequal counts.

$S \to UbaU \mid AD \mid DB$, $U \to aU \mid bU \mid \varepsilon$, $A \to aA \mid a$, $B \to bB \mid b$, $D \to aDb \mid \varepsilon$. A word that has a $b$ before an $a$ contains an adjacent $ba$ at some change of letter, so the first branch covers every order violation. In $a^ib^j$, branch $AD$ gives a strict surplus of $a$ and $DB$ gives a strict surplus of $b$. For an ordered word with unequal counts, put $\min(i,j)$ pairs into $D$ and the surplus into $A$ or $B$.

1. $S \Rightarrow DB$.
2. $DB \Rightarrow aDbB$.
3. $aDbB \Rightarrow abB$.
4. $abB \Rightarrow abb$. Trying $ab$ blocks in each branch. It has no adjacent $ba$, while both surplus rules force an extra letter.

**Check.** The omitted words must have no $ba$ and no count surplus. These conditions force exactly the ordered equal-count words, including $\varepsilon$.

**Answer.** The displayed grammar generates the complement over the stated alphabet.
:::

:::question Regular expressions as a language {#l12-q-cp-5a}
From Practice Questions on CFG/PDA, Question 5a. The terminal set is $\{0,1,(,),\cup,*,\varnothing,e\}$. These are the symbols of regular expressions over $\{0,1\}$. Design a CFG with these terminals that generates exactly the regular expressions.
:::

:::solution
**Given.** The terminal set is $\{0,1,(,),\cup,*,\varnothing,e\}$. These are the symbols of regular expressions over $\{0,1\}$.

**Find.** Design a CFG with these terminals that generates exactly the regular expressions.

**Method.** Use separate variables for union, concatenation, star, and atoms.

$E$ is the start and builds union lists of concatenations $C$. Each $C$ joins one or more factors $F$. A factor is an atom $P$ with zero or more postfix stars. An atom is a parenthesized expression or a single expression token. The symbol $e$ is a terminal that denotes the empty word in a regular expression.

$E \to E\\cup C \mid C$, $C \to CF \mid F$, $F \to F^* \mid P$, $P \to (E) \mid 0 \mid 1 \mid \\varnothing \mid e$.

1. $E \Rightarrow E\cup C$.
2. $E\cup C \Rightarrow C\cup C$.
3. $C\cup C \Rightarrow F\cup C$.
4. $F\cup C \Rightarrow P\cup C$.
5. $P\cup C \Rightarrow 0\cup C$.
6. $0\cup C \Rightarrow 0\cup F$.
7. $0\cup F \Rightarrow 0\cup F^*$.
8. $0\cup F^* \Rightarrow 0\cup P^*$.
9. $0\cup P^* \Rightarrow 0\cup 1^*$. Trying $0\cup$ leaves a required $C$ after the union sign. $C$ always supplies at least one atom.

**Check.** An operator scan of $0\cup 1^*$ sees an atom on the left and a starred atom on the right. More generally, split an expression at its outermost unions, split each segment into factors, peel stars, and recurse inside parentheses. This recovers the production choices and proves coverage. Each rule preserves valid expression syntax, giving the other inclusion.

**Answer.** Start at $E$ in the displayed grammar.
:::

:::question Postfix expressions {#l12-q-cp-7}
From Practice Questions on CFG/PDA, Question 7. The binary operators are $+,-,*,/$. A variable name is written as $\mathrm{id}$ and an integer literal as $\mathrm{lit}$. Give a CFG for the postfix expressions, then derive $\mathrm{id}\ \mathrm{lit}\ \mathrm{id}\ +\ *$.
:::

:::solution
**Given.** The binary operators are $+,-,*,/$. A variable name is written as $\mathrm{id}$ and an integer literal as $\mathrm{lit}$.

**Find.** Give a CFG for the postfix expressions, then derive $\mathrm{id}\ \mathrm{lit}\ \mathrm{id}\ +\ *$.

**Method.** Generate an operand directly, or generate the two subexpressions before their operator.

$E \to EE+ \mid EE- \mid EE* \mid EE/ \mid \mathrm{id} \mid \mathrm{lit}$. By induction, each operator rule forms a valid expression from two valid operands. Conversely, a non-atomic postfix expression ends with the root operation. Generate the expressions for its left and right operands, then use that operation on their results.

1. $E \Rightarrow EE*$.
2. $EE* \Rightarrow \mathrm{id}\ E*$.
3. $\mathrm{id}\ E* \Rightarrow \mathrm{id}\ EE+*$.
4. $\mathrm{id}\ EE+* \Rightarrow \mathrm{id}\ \mathrm{lit}\ E+*$.
5. $\mathrm{id}\ \mathrm{lit}\ E+* \Rightarrow \mathrm{id}\ \mathrm{lit}\ \mathrm{id}+*$. Trying $\mathrm{id}\ +$ leaves one required operand missing in the $EE+$ branch.

**Check.** In a postfix evaluation, the three operand tokens build stack heights 1, 2, and 3. The plus consumes two and leaves one, giving height 2. The product gives height 1. In $\mathrm{id}\ +$ the plus underflows.

**Answer.** Use $E$ as the start variable. The listed derivation yields the requested expression.
:::

:::question Match the total across four blocks {#l12-q-cp-18}
From Practice Questions on CFG/PDA, Question 18. $L=\{a^ib^jc^md^n\mid i+j=m+n\}$ with nonnegative exponents. Give a CFG for $L$.
:::

:::solution
**Given.** $L=\{a^ib^jc^md^n\mid i+j=m+n\}$ with nonnegative exponents.

**Find.** Give a CFG for $L$.

**Method.** Imagine the left half as a stack of letters that must be paired with the right half in reverse order.

$S \to aSd \mid U \mid V$, $U \to aUc \mid B$, $V \to bVd \mid B$, $B \to bBc \mid \varepsilon$. Use outer $a,d$ pairs until one of those blocks is exhausted. If $d$ runs out, $U$ pairs remaining $a$ with $c$ and $B$ pairs $b,c$. If $a$ runs out, $V$ pairs remaining $d$ with $b$ and $B$ handles the rest. When both run out together, take an immediate switch to $B$. Every rule adds equally to both totals and the nesting preserves block order.

1. $S \Rightarrow aSd$.
2. $aSd \Rightarrow aUd$.
3. $aUd \Rightarrow aaUcd$.
4. $aaUcd \Rightarrow aaBcd$.
5. $aaBcd \Rightarrow aabBccd$.
6. $aabBccd \Rightarrow aabccd$. Trying $abcdd$ fails. Three right-side letters force three left-side partners, and the input supplies two.

**Check.** The terminal split $aab\cdot ccd$ has length three on each side. Pairing from the boundary gives $b,c$ then $a,c$ then $a,d$, matching the nested rules.

**Answer.** The displayed grammar starting at $S$ generates the language.
:::

:::question Ordered blocks with a lower bound {#l12-q-cp-20}
From Practice Questions on CFG/PDA, Question 20. $L=\{a^nb^m\mid n\le m,\ m\ge481\}$. Decide whether $L$ is context-free and justify your answer.
:::

:::solution
**Given.** $L=\{a^nb^m\mid n\le m,\ m\ge481\}$.

**Find.** Decide whether $L$ is context-free and justify your answer.

**Method.** Split on whether the paired prefix count already reaches the lower bound.

$S \to a^{481}Pb^{481}$, $P \to aPb \mid B$, $B \to bB \mid \varepsilon$. Include $S\to a^ib^{481}B$ for each integer $i$ from 0 through 480. Exponents in the rules abbreviate fixed strings. For $n\ge481$, the first branch supplies 481 pairs, then $P$ supplies $n-481$ more and $B$ supplies $m-n$ extra $b$ symbols. For $n<481$, choose the alternative with $i=n$ and use $B$ for $m-481$ extra $b$ symbols.

1. $S \Rightarrow a^{480}b^{481}B$.
2. $a^{480}b^{481}B \Rightarrow a^{480}b^{481}$. For $a^{480}b^{480}$ the first branch demands too many $a$ symbols, and the alternative for 480 demands one more $b$.

**Check.** The grammar $P\to aPb\mid B$, $B\to bB\mid\varepsilon$ gives $n\le m$. Independently intersect with the regular language $a^*b^{481}b^*$ to impose the floor. This also checks that $a^{481}b^{481}$ is on the included boundary.

**Answer.** **Yes.** The finite production set above generates $L$.
:::

:::question Words that are not squares {#l12-q-cp-27}
From Practice Questions on CFG/PDA, Question 27. The alphabet is $\{a,b\}$. A square has the form $ww$ for some word $w$. Design a CFG for all words that are not squares.
:::

:::solution
**Given.** The alphabet is $\{a,b\}$. A square has the form $ww$ for some word $w$.

**Find.** Design a CFG for all words that are not squares.

**Method.** Accept odd lengths outright. For even lengths, mark one pair of differing symbols separated by half the word length.

$S \to O \mid AB \mid BA$, $O \to aaO \mid abO \mid baO \mid bbO \mid a \mid b$, $A \to aAa \mid aAb \mid bAa \mid bAb \mid a$, $B \to aBa \mid aBb \mid bBa \mid bBb \mid b$. $O$ gives precisely the odd lengths by adding any two letters at a time. $A$ and $B$ generate arbitrary odd blocks with center letter $a$ and $b$, respectively. In two odd blocks of lengths $2r+1,2s+1$, the centers are separated by $r+s+1$, half the total length. So $AB$ and $BA$ each exhibit a mismatch between the two halves. Conversely, a nonsquare of length $2h$ has different letters at positions $i$ and $h+i$ for some $1\le i\le h$. Cut after position $2i-1$. The two resulting odd blocks have those positions as centers.

1. $S \Rightarrow AB$.
2. $AB \Rightarrow aAbB$.
3. $aAbB \Rightarrow aabB$.
4. $aabB \Rightarrow aabb$. For $abab$, the only odd cuts are after positions 1 and 3. The respective pairs of centers are $a,a$ and $b,b$, so both branches fail.

**Check.** Comparing halves directly gives $aa\ne bb$ for $aabb$ and $ab=ab$ for $abab$. The empty word is a square, and no rule generates it.

**Answer.** Use the displayed grammar with start $S$.
:::

:::question Blocks introduced by a recursive rule {#l12-q-cp-28}
From Practice Questions on CFG/PDA, Question 28. $S \to abScT \mid abcT$, $T \to bT \mid b$. The alphabet is $\{a,b,c\}$ and the start is $S$. Describe the language.
:::

:::solution
**Given.** $S \to abScT \mid abcT$, $T \to bT \mid b$. The alphabet is $\{a,b,c\}$ and the start is $S$.

**Find.** Describe the language.

**Method.** Write down what a recursive layer contributes on both sides of $S$.

Each recursive step writes $ab$ on the left and keeps $cT$ on the right. The stopping step supplies one additional $ab$ and one additional $cT$. Each $T$ generates a positive number of $b$ symbols by looping on $bT$ and ending on $b$. Conversely, choose one fewer recursive step than the number of $ab$ blocks and then choose the length of each $b$ run.

1. $S \Rightarrow abScT$.
2. $abScT \Rightarrow ababcTcT$.
3. $ababcTcT \Rightarrow ababcbTcT$.
4. $ababcbTcT \Rightarrow ababcbbcT$.
5. $ababcbbcT \Rightarrow ababcbbcb$. Trying $ababcb$ forces two $ab$ blocks but leaves room for just one $cT$ block.

**Check.** $ababcbbcb$ splits as $ab\cdot ab\cdot cbb\cdot cb$. The two groups of each kind give a match irrespective of their differing $b$ counts.

**Answer.** $L=\{(ab)^r(cb^{k_1})\cdots(cb^{k_r})\mid r\ge1,\ k_1,\ldots,k_r\ge1\}$.
:::

:::question A grammar with two start choices {#l12-q-cp-30}
From Practice Questions on CFG/PDA, Question 30. $S \to AA \mid B$, $A \to 0A \mid A0 \mid 1$, $B \to 0B00 \mid 1$. The start is $S$ and the terminals are 0 and 1. The language generated by this grammar is ______.
:::

:::solution
**Given.** $S \to AA \mid B$, $A \to 0A \mid A0 \mid 1$, $B \to 0B00 \mid 1$. The start is $S$ and the terminals are 0 and 1.

**Find.** The language generated by this grammar is ______.

**Method.** Compute the yield of each auxiliary variable before combining them.

$A$ can add zeroes independently to either end before stopping at one 1. Two copies give arbitrary zero runs before, between and after two ones. For the converse, allocate the middle run entirely to the first copy and choose the remaining runs from the input. Each wrap of $B$ adds one leading zero and two trailing zeroes, and its base is 1. Any word of that ratio is obtained by wrapping once per leading zero.

1. $S \Rightarrow B$.
2. $B \Rightarrow 0B00$.
3. $0B00 \Rightarrow 0100$. Trying $0010$ eliminates $AA$ by its single 1. In $B$, two leading zeroes require four trailing zeroes, so that branch fails.

**Common wrong answer.** Taking just the branch with two ones ignores $S\to B$. Counting only ones would incorrectly include $0010$.

**Check.** The answer includes $11$ via $S\Rightarrow AA\Rightarrow 1A\Rightarrow 11$, and $0100$ has trailing-to-leading zero ratio $2:1$.

**Answer.** $\{0^i10^j10^k\mid i,j,k\ge0\}\cup\{0^i10^{2i}\mid i\ge0\}$.
:::

{{fig:l12-rq-a13-dfa}} shows the DFA from Practice Questions on Regular Languages, first list, Question 13.

:::diagram l12-rq-a13-dfa
The DFA from Practice Questions on Regular Languages, first list, Question 13.
:::

:::explain
Start at $q_0$. The double circles $q_2,q_3,q_4$ are accepting. The state $q_5$ has a loop on either input and traps a failed path. Find the two different paths from $q_2$ to $q_4$, one direct and one through $q_3$.
:::

:::question Read the language of a DFA {#l12-q-rq-a13}
From Practice Questions on Regular Languages, first list, Question 13. {{fig:l12-rq-a13-dfa}} gives the DFA. Which language does the DFA accept? Specify a regular grammar for it.
:::

:::solution
**Given.** {{fig:l12-rq-a13-dfa}} gives the DFA.

**Find.** Which language does the DFA accept? Specify a regular grammar for it.

**Method.** Follow the accepting paths, then translate each arrow into a right-linear production.

1. You must first pass from $q_0$ through $q_1$ to $q_2$, reading $a^+b$.
2. You can stop at $q_2$, read further $a$ symbols in $q_3$, or read a trailing $b$ run in $q_4$. After reaching $q_4$, an $a$ leads to the trap. Thus $a^+ba^*b^*$ describes the accepting paths.

$Q_0 \to aQ_1 \mid bQ_5$, $Q_1 \to aQ_1 \mid bQ_2$, $Q_2 \to aQ_3 \mid bQ_4 \mid \varepsilon$, $Q_3 \to aQ_3 \mid bQ_4 \mid \varepsilon$, $Q_4 \to aQ_5 \mid bQ_4 \mid \varepsilon$, $Q_5 \to aQ_5 \mid bQ_5$. $Q_0$ starts. When a path reads $x$ from $q_i$ to $q_j$, the corresponding production is $Q_i\to xQ_j$. Final states get the terminating rules, so reading a path and deriving its label are equivalent.

| Read so far | State |
| :- | :- |
| $\varepsilon$ | $q_0$ |
| $a$ | $q_1$ |
| $ab$ | $q_2$ |
| $aba$ | $q_3$ |
| $abab$ | $q_4$ |
| $ababa$ | $q_5$ | The prefix $abab$ accepts. The whole word $ababa$ ends in the trap and rejects.

**Check.** The accepting word $abab$ splits as $a\cdot b\cdot a\cdot b$. In $ababa$ the last $a$ appears after the trailing $b$ run has begun.

**Answer.** The language is $a^+ba^*b^*$ and the displayed grammar is right-linear.
:::

{{fig:l12-rq-a20-nfa}} shows the NFA from Practice Questions on Regular Languages, first list, Question 20.

:::diagram l12-rq-a20-nfa
The NFA from Practice Questions on Regular Languages, first list, Question 20.
:::

:::explain
The arrow into $q_0$ starts the machine and the double ring marks $q_3$. The arrow labelled $\lambda$ consumes no input. Find the loop from $q_3$ back to $q_3$ that reads $ab$ by first taking the $\lambda$ arrow.
:::

:::question A right-linear grammar for an NFA {#l12-q-rq-a20}
From Practice Questions on Regular Languages, first list, Question 20. {{fig:l12-rq-a20-nfa}} gives the NFA. Convert it to a right-linear grammar.
:::

:::solution
**Given.** {{fig:l12-rq-a20-nfa}} gives the NFA.

**Find.** Convert it to a right-linear grammar.

**Method.** Translate consuming arrows directly and copy outgoing choices across the empty-input arrow.

1. $Q_i$ stands for state $q_i$, and $Q_0$ starts. From $q_3$, you may stop or take $\lambda$ to $q_1$ and then read $a$ or $b$.
2. Copy those letter choices into the $Q_3$ rules. The copied transitions represent an empty arrow followed by one input arrow, so each expands to a valid path and every accepting path has a matching derivation.

$Q_0 \to aQ_1$, $Q_1 \to bQ_1 \mid aQ_2$, $Q_2 \to bQ_3$, $Q_3 \to aQ_2 \mid bQ_1 \mid \varepsilon$.

On $aabab$, the NFA takes $q_0\xrightarrow{a}q_1\xrightarrow{a}q_2\xrightarrow{b}q_3\xrightarrow{\lambda}q_1\xrightarrow{a}q_2\xrightarrow{b}q_3$. The grammar derives $Q_0\Rightarrow aQ_1\Rightarrow aaQ_2\Rightarrow aabQ_3\Rightarrow aabaQ_2\Rightarrow aababQ_3\Rightarrow aabab$. On $aba$, the only path ends at $q_2$ after $q_0\xrightarrow a q_1\xrightarrow b q_1\xrightarrow a q_2$, and it needs a final $b$.

**Check.** The paths have the expression $a(b^*ab)^+$. It parses $aabab$ as $a\cdot ab\cdot ab$, while $aba$ does not end with $ab$.

**Answer.** The displayed productions form a right-linear grammar starting at $Q_0$.
:::

## Quick Revision: Context-Free Grammars {slides:none} {#l12-rev-cfg}

:::recap Grammars and derivations {#l12-rev-grammars}
- A CFG is a 4-tuple $(V, \Sigma, P, S)$: ==variables==, ==terminals==, ==rules== and the ==start variable==. [Formal definition](#l12-cfg-formal-definition)
- Every rule has ==a single variable== on its left. [Formal definition](#l12-cfg-formal-definition)
- $uAv \Rightarrow uwv$ is one step (==yields==); $\Rightarrow^*$ is ==zero or more== steps (derives). [Yields and derives](#l12-yields-derives)
- $L(G)$ is the set ==$\{w \in \Sigma^* \mid S \Rightarrow^* w\}$==. [Language](#l12-language-of-cfg)
- A grammar ==generates== a language; a machine recognizes or accepts it. [Why grammars](#l12-why-cfg)
:::

:::recap Grammars to know {#l12-rev-examples}
| Language | Grammar | Where |
| :- | :- | :- |
| $0^n1^n$, $n \ge 0$ | ==$S \to 0S1 \mid \varepsilon$== | [Slide 6](#l12-example-0n1n) |
| $0^p1^{2p}$ | $S \to ASB \mid \varepsilon$, $A \to 0$, ==$B \to 11$== | [Slide 7](#l12-example-0p12p) |
| $a^nb^m$, $n \le m \le 2n$ | $S \to ASB \mid \varepsilon$, $A \to a$, ==$B \to bb \mid b$== | [Slide 11](#l12-design-bounds) |
| equal 0s and 1s | ==$S \to 1S0S \mid 0S1S \mid \varepsilon$== | [Slide 12](#l12-design-equal) |
| balanced brackets | ==$S \to [S] \mid SS \mid \varepsilon$== | [Slide 13](#l12-design-balanced) |
:::

:::recap The Chomsky hierarchy {#l12-rev-hierarchy}
| Type | Rule form | Machine | Where |
| :- | :- | :- | :- |
| 3 | all ==$A \to xB \mid x$== or all $A \to Bx \mid x$ | ==finite automaton== | [Rule forms](#l12-rule-forms) |
| 2 | ==$A \to \alpha$== | ==pushdown automaton== | [Rule forms](#l12-rule-forms) |
| 1 | $\alpha A \beta \to \alpha \gamma \beta$, ==$\lvert LHS \rvert \le \lvert RHS \rvert$== | ==linear bounded automaton== | [Rule forms](#l12-rule-forms) |
| 0 | $\alpha A \beta \to \gamma$, any $\gamma$ | ==Turing machine== | [Rule forms](#l12-rule-forms) |

- $S \to \varepsilon$ is allowed in Type 1 only when ==$S$ is on no right-hand side==. [Rule forms](#l12-rule-forms)
- Mixing $xB$ and $Bx$ rules can give ==$\{a^nb^n\}$==, which is not regular. [Correction](#l12-type3-erratum)
- A grammar's highest type is the highest type that ==every rule== satisfies. [Classifying](#l12-classify)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| grammar | grammars | #l12-context-free-grammars | A set of rewriting rules that generates the strings of a language step by step. |
| context-free grammar | context-free grammars; CFG; CFGs | #l12-why-cfg | A grammar whose every rule replaces one variable by a string of variables and terminals, whatever surrounds it. |
| generates | generate; generated | #l12-why-cfg | What a grammar does to a language: it produces its strings. Machines recognize or accept. |
| terminal symbols | terminals; terminal | #l12-informal | The letters the final strings are made of; they are never replaced. |
| variables | variable; non-terminals; non-terminal | #l12-informal | Symbols that stand for unbuilt parts of a string and are replaced by rules. |
| substitution rules | rules; rule; productions; production | #l12-informal | A rule $A \to w$ says the variable $A$ may be replaced by the string $w$. |
| start variable | start symbol | #l12-informal | The variable from which every derivation begins. |
| yields | yield | #l12-yields-derives | $uAv \Rightarrow uwv$: one step that replaces one variable by the right side of one of its rules. |
| derives | derive; derivation; derivations | #l12-yields-derives | $u \Rightarrow^* v$: $v$ is reached from $u$ in zero or more steps. |
| language of G | $L(G)$ | #l12-language-of-cfg | The set of terminal strings the start variable derives. |
| context-free language | context-free languages; CFL; CFLs | #l12-language-of-cfg | A language generated by some context-free grammar. |
| balanced | | #l12-design-balanced | A bracket string where reading left to right the closing brackets never outnumber the opening ones, and the counts end equal. |
| Chomsky hierarchy | | #l12-chomsky-hierarchy | The four types of grammars, Type 0 to Type 3, sorted by the form of their rules. |
| regular grammar | regular grammars; restricted grammar; Type 3 grammar | #l12-type3-erratum | A grammar whose rules are all right linear or all left linear. It generates exactly the regular languages. |
| right linear | | #l12-type3-erratum | A grammar whose rules all have the form $A \to xB$ or $A \to x$, with $x$ a string of terminals. |
| left linear | | #l12-type3-erratum | A grammar whose rules all have the form $A \to Bx$ or $A \to x$, with $x$ a string of terminals. |
| context-sensitive grammar | Type 1 grammar | #l12-rule-forms | A grammar with rules $\alpha A \beta \to \alpha \gamma \beta$, $\gamma$ non-empty, so no rule shortens the string. |
| unrestricted grammar | Type 0 grammar | #l12-rule-forms | A grammar whose rules replace any string containing a variable by any string. |
| pushdown automaton | pushdown automata; PDA | #l12-hierarchy-table | A finite automaton with a stack; it recognizes the context-free languages. |
| linear bounded automaton | LBA | #l12-hierarchy-table | A Turing machine whose tape is limited to the length of its input; it recognizes the context-sensitive languages. |
| 4-tuple | | #l12-cfg-formal-definition | hide |
| Noam Chomsky | | | hide |
| four types | | | hide |
| Type 3, regular grammar | | | hide |
:::
