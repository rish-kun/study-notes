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
