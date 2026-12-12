# Regular Expressions {slides:L6-1} {#l6-regular-expressions}

A deterministic finite automaton (DFA) describes a language by a machine you have to run. Often you want something shorter that you can write in one line, as a search box in a text editor accepts `a*b`. This chapter builds such one-line descriptions, the **regular expressions**, from three operations on languages, and shows how to design them, read them and simplify them.

## The Regular Operations {slides:L6-2} {#l6-regular-operations}

Before writing expressions we need ways to combine languages into bigger ones. Think of a language as a bag of words. We can pour two bags together, or glue a word from one bag to a word from another. We can also glue together as many words from one bag as we like.

[Slide 2](#slide:L6-2) defines these three **regular operations** for languages $A, B \subseteq \Sigma^*$.

- **Union**: $A \cup B = \{x \mid x \in A \text{ or } x \in B\}$, every string in either language. With $A = \{0, 01\}$ and $B = \{01, 1\}$: $A \cup B = \{0, 01, 1\}$, which holds 3 strings, because $01$ is in both and is listed once.
- **Concatenation**: $A \cdot B = \{xy \mid x \in A \text{ and } y \in B\}$, every string made of one string of $A$ followed by one string of $B$. It is also written $AB$. With the same $A$ and $B$: $0 \cdot 01 = 001$, $0 \cdot 1 = 01$, $01 \cdot 01 = 0101$, $01 \cdot 1 = 011$, so $AB = \{001, 01, 0101, 011\}$, which holds $2 \times 2 = 4$ strings.
- **Star**: $A^* = \{x_1x_2 \cdots x_k \mid k \ge 0 \text{ and each } x_i \in A\}$, every string made by gluing together any number of strings of $A$, repeats allowed. With $k = 0$ nothing is glued, which gives $\varepsilon$; so $\varepsilon \in A^*$ for every $A$, even $A = \emptyset$.

The slide's concatenation example is $A = \{a, b\}$ and $B = \{1, 2, 3, \dots\}$, giving $AB = \{a1, b1, a2, b2, a3, b3, \dots\}$. Read it only as an illustration of the operation: $B$ has infinitely many symbols, but an alphabet is finite ([part 1](#l1-basic-notation)).

### Building Strings of $\{10, 001\}^*$ {#l6-star-example}

The star is the operation that makes languages infinite, so it is worth seeing one star unpacked. The slide's star example is $A = \{10, 001\}$, with

$$
A^* = \{\varepsilon, 10, 001, 1010, 10001, 001001, 00110, \dots\}
$$

Each listed string splits into pieces from $A$. {{fig:l6-star-pieces}} shows the splits.

:::diagram l6-star-pieces
Strings of $\{10, 001\}^*$ from Slide 2, each cut into pieces from $\{10, 001\}$: the blue pieces are $10$ and the amber pieces are $001$.
:::

:::explain
Each row is one string of $A^*$, with its number of pieces $k$ on the left. The string is drawn as boxes, one box per piece: blue boxes hold $10$, amber boxes hold $001$. The empty row, $k = 0$, is $\varepsilon$. Find the row for $00110$ and read its two pieces in order.
:::

To test whether a string is in $\{10, 001\}^*$, read it from the left. A string of $A^*$ can only start with $10$ or with $001$, because those are the only pieces. On $00110$ the start $00$ rules out $10$, so the first piece is $001$; the rest $10$ is one more piece. So $00110 = 001 \cdot 10$, two pieces. On $0010$ the first piece must again be $001$, and the rest $0$ is neither $10$ nor $001$, so $0010 \notin A^*$.

## What a Regular Expression Is {slides:L6-3} {#l6-re-intro}

Writing $\{10, 001\}^*$ with set brackets is clumsy, and a program cannot easily read it. A regular expression writes the same thing as a short string of symbols and operators.

[Slide 3](#slide:L6-3) describes a **regular expression** (RE) as a way of describing a language by a string. It is an algebraic representation of a regular language, written with operators for the regular operations. The slide notes its uses in **designing compilers and text editors**. A compiler's scanner recognizes keywords and numbers by regular expressions, and the search-and-replace of an editor takes a regular expression as its pattern.

## The Formal Definition {slides:L6-4} {#l6-re-formal-definition}

To use expressions in proofs, we need to know exactly which strings of symbols are expressions and which language each one stands for. The definition is **inductive**: it lists the smallest expressions, then the ways to build bigger ones from smaller ones.

[Slide 4](#slide:L6-4) says $R$ is a regular expression if $R$ is one of these:

| Form | The expression | The language $L(R)$ |
| :- | :- | :- |
| 1 | $a$, for a symbol $a \in \Sigma$ | $\{a\}$ |
| 2 | $\varepsilon$ | $\{\varepsilon\}$, the language holding only the empty string |
| 3 | $\emptyset$ | $\emptyset$, the empty language, with no strings at all |
| 4 | $(R_1 \cup R_2)$ | $L(R_1) \cup L(R_2)$ |
| 5 | $(R_1 \circ R_2)$ | $L(R_1) \cdot L(R_2)$ |
| 6 | $(R_1^*)$ | $(L(R_1))^*$ |
| 7 | $(R_1)$ | $L(R_1)$: brackets change nothing |

Here $R_1$ and $R_2$ are regular expressions already built. The sign $\circ$ is concatenation. Forms 1 to 3 are the base cases, and forms 4 to 7 build bigger expressions from smaller ones.

Keep forms 2 and 3 apart: $\varepsilon$ stands for a language with **one** string, the empty one, and $\emptyset$ for a language with **no** strings.

Here is the definition building one expression step by step, $(0 \cup 1)^*1$ over $\{0, 1\}$:

1. $0$ and $1$ are expressions by form 1, with languages $\{0\}$ and $\{1\}$.
2. $(0 \cup 1)$ is an expression by form 4: $\{0\} \cup \{1\} = \{0, 1\}$.
3. $(0 \cup 1)^*$ is an expression by form 6: $\{0, 1\}^*$, all binary strings.
4. $(0 \cup 1)^*1$ is an expression by form 5: every binary string followed by a 1, that is, the strings that end in 1.

### Shorthands {slides:L6-5} {#l6-shorthands}

Some expressions come up so often that they get short names. [Slide 5](#slide:L6-5) gives them, for $\Sigma = \{0, 1\}$.

- **$\Sigma$** is shorthand for the expression $(0 \cup 1)$. In general, for any alphabet, $\Sigma$ describes **all strings of length 1**.
- **$\Sigma^*$** then describes **all strings** over the alphabet.
- **$\Sigma^*1$** describes the strings that **end with 1**, the expression built in four steps above.
- **$(0\Sigma^*) \cup (\Sigma^*1)$** describes the strings that **start with 0 or end with 1**. The first part makes a 0 followed by anything; the second makes anything followed by a 1. For example $0$ is in it through the first part, $11$ through the second, and $10$ through neither.

### Unique Language, Dropped Dot and Precedence {slides:L6-6} {#l6-precedence}

An expression is a string of symbols, so we must agree how to read it without brackets everywhere. [Slide 6](#slide:L6-6) gives three rules.

**Each expression has one language, but not the other way round.** For every regular expression $R$ there is a unique language $L(R)$. The **converse is not true**: one language can have many expressions. For example, $0^*$ and $0^*0^*$ both describe all strings of 0s, and $(0 \cup 1)^*$ and $(0^*1^*)^*$ both describe all binary strings.

**The concatenation dot is usually dropped**: $ab$ means $a \circ b$.

**Precedence**, from highest to lowest:

1. brackets $(\ )$;
2. **Kleene closure** $^*$ (the star) and **positive closure** $^+$;
3. concatenation;
4. union.

So, as in arithmetic where $2 + 3 \times 4$ means $2 + (3 \times 4)$, the star binds tighter than concatenation, and concatenation tighter than union. The **positive closure** $R^+$ means one or more copies, $RR^*$: unlike $R^*$, it does not add $\varepsilon$ unless $R$ itself contains it.

{{fig:l6-expression-tree}} shows how precedence groups the expression $0 \cup 10^*$.

:::diagram l6-expression-tree
The expression tree of $0 \cup 10^*$: the star applies only to the last 0, concatenation joins 1 with $0^*$, and union is applied last.
:::

:::explain
The tree is read from the bottom up: each node applies its operator to the subtrees below it. The star, in blue, sits lowest and applies to the single 0 under it. The concatenation node, in amber, joins 1 and $0^*$. The union, at the root in green, joins 0 with everything else. Find the operator applied last, and say why the star does not apply to $10$.
:::

So $0 \cup 10^*$ means $0 \cup (1(0^*))$, the language $\{0, 1, 10, 100, \dots\}$: the string $0$, or a 1 followed by any number of 0s. It does **not** mean $((0 \cup 1)0)^*$, which would contain $1010$; in $0 \cup 10^*$ the string $1010$ is impossible, because after the 1 only 0s may follow.

**The empty set under the star.** The slide adds that $\emptyset^* = \{\varepsilon\}$. By the definition of star with $k = 0$, gluing nothing gives $\varepsilon$; and there is nothing in $\emptyset$ to glue for $k \ge 1$. The slide stresses that $\emptyset$ is the expression for the empty set $\{\}$, which **does not contain $\varepsilon$**. So $\emptyset$ has 0 strings while $\emptyset^*$ has 1.

:::pitfall Two mistakes with precedence and the empty set
- **Reading $01^*$ as $(01)^*$.** The star binds only to the symbol just before it. $01^*$ is $\{0, 01, 011, \dots\}$ and does not contain $0101$, while $(01)^*$ does; $(01)^*$ contains $\varepsilon$ and $01^*$ does not.
- **Treating $\emptyset$ like $\varepsilon$.** Concatenating with $\varepsilon$ changes nothing: $0\varepsilon$ is $0$. Concatenating with $\emptyset$ destroys everything: $0\emptyset$ is the empty language, because there is no string in $\emptyset$ to put after the 0 (an addition to the slides).
:::

## Designing Regular Expressions {slides:L6-7} {#l6-re-examples}

Designing an expression means describing the strings of a language as pieces that repeat or choose. A good method is to say in words what every string of the language looks like, as a pattern of fixed parts and repeated parts. Then translate each part.

[Slide 7](#slide:L6-7) gives six languages over $\Sigma = \{0, 1\}$ with their expressions. The slide writes union as $+$; these notes write $\cup$, and keep $+$ as a superscript for positive closure only.

| Language | Expression | How the expression is built |
| :- | :- | :- |
| exactly one 1 | $0^*10^*$ | any 0s, the one 1, any 0s |
| at most one 1 | $0^*(1 \cup \varepsilon)0^*$ | the same, but the 1 may be left out |
| length divisible by 3 | $(\Sigma\Sigma\Sigma)^*$ | blocks of exactly 3 symbols |
| a 1 in every odd position, odd length | $1((0 \cup 1)1)^*$ | a 1, then pairs "any symbol, then 1" |
| every 0 followed by at least one 1 | $1^*(01^+)^*$ | leading 1s, then blocks "0 and one or more 1s" |
| even length | $(\Sigma\Sigma)^*$ | blocks of exactly 2 symbols |

All six were checked by program against their languages on every string up to length 9.

Here is one design worked from zero, the fifth row, which uses positive closure.

**Given.** $L = \{w \in \{0, 1\}^* \mid \text{every 0 in } w \text{ is followed by at least one } 1\}$.

**Find.** A regular expression for $L$, with a test on a string inside and one outside.

**Method.** Cut every string of $L$ just before each 0, and describe the pieces.

1. Before the first 0 there can only be 1s, any number: $1^*$.
2. Each 0 must be followed directly by a 1, and then more 1s may come before the next 0. So from each 0 up to the next 0 the piece is a 0 and one or more 1s: $01^+$.
3. There can be any number of such pieces, including none: $(01^+)^*$.
4. Together: $1^*(01^+)^*$.

**Check.** Test $1011$: $1^*$ takes $1$, then one piece $011$. In $L$: yes, its only 0 is followed by 1. Test $0110$: after $1^*$ takes nothing, the piece $011$ fits, but the last $0$ would need a 1 after it. Not in $L$: its last 0 has nothing after it. Both answers agree.

**Answer.** $1^*(01^+)^*$, as on the slide.

:::pitfall Forgetting the empty string or the edges
- **Using $(01)^*$ for "every 0 followed by a 1".** It misses $1$, $11$ and $0111$, because it forces the string to alternate. Test the edges of a language: the empty string, strings with no 0 at all, and strings with long runs.
:::

## Algebraic Identities {slides:L6-8} {#l6-re-identities}

Since one language can have many expressions, we want rules that turn one expression into another with the same language, just as algebra turns $2(x + y)$ into $2x + 2y$. Two expressions are **equal**, written $R = S$, when $L(R) = L(S)$.

[Slide 8](#slide:L6-8) lists eight identities; the slide writes union as $+$. Each one holds because of what the operations do to strings:

| Identity | Name | Why it holds |
| :- | :- | :- |
| $R_1 \cup (R_2 \cup R_3) = (R_1 \cup R_2) \cup R_3$ | union is associative | both sides are the strings in at least one of the three |
| $R_1(R_2R_3) = (R_1R_2)R_3$ | concatenation is associative | both sides glue one string of each, in the order 1, 2, 3 |
| $R_1(R_2 \cup R_3) = R_1R_2 \cup R_1R_3$ | left distributive | a string of $R_1$ followed by one of $R_2$ or of $R_3$ |
| $(R_1 \cup R_2)R_3 = R_1R_3 \cup R_2R_3$ | right distributive | the same, with the choice in front |
| $R_1 \cup R_2 = R_2 \cup R_1$ | union is commutative | "in $A$ or in $B$" is "in $B$ or in $A$" |
| $(R_1^*)^* = R_1^*$ | star is idempotent | gluing together strings that are already glued pieces of $R_1$ gives glued pieces of $R_1$ |
| $R_1\varepsilon = \varepsilon R_1 = R_1$ | $\varepsilon$ is the identity for concatenation | gluing the empty string on either side changes nothing |
| $R_1 \cup \emptyset = R_1$ | $\emptyset$ is the identity for union | adding no strings changes nothing |

**Concatenation is not commutative.** The list has $R_1 \cup R_2 = R_2 \cup R_1$ but no such rule for concatenation, and rightly: $01$ and $10$ are different expressions with different languages, $\{01\}$ against $\{10\}$.

Here is the left distributive law checked on languages. Take $R_1 = 0$, $R_2 = 1$, $R_3 = 00$:

1. Left side: $L(R_2 \cup R_3) = \{1, 00\}$, so $L(0(1 \cup 00)) = \{01, 000\}$.
2. Right side: $L(01) = \{01\}$ and $L(000) = \{000\}$, so $L(01 \cup 000) = \{01, 000\}$.
3. The two sets are the same.

And a use of the identities to simplify, step by step:

$$
(\varepsilon 1 \cup \emptyset)(0^*)^*
$$

1. $\varepsilon 1 = 1$, since $\varepsilon$ is the identity for concatenation.
2. $1 \cup \emptyset = 1$, since $\emptyset$ is the identity for union.
3. $(0^*)^* = 0^*$, since star is idempotent.
4. So the expression equals $10^*$: a 1 followed by any number of 0s.

:::pitfall Two identities that look true and are not
- **$(R_1 \cup R_2)^* = R_1^* \cup R_2^*$.** Take $R_1 = 0$ and $R_2 = 1$: the left side contains $01$, but $0^* \cup 1^*$ holds only strings of one symbol repeated, so it does not.
- **$R_1R_2 = R_2R_1$.** Concatenation keeps order: $0 \cdot 1$ gives $01$ and $1 \cdot 0$ gives $10$.
:::

## Example: E-mail Addresses {slides:L6-9} {#l6-email}

Regular expressions are used to check that typed input has the right shape, and an e-mail address is the classic case. [Slide 9](#slide:L6-9) takes the alphabet $\Sigma = \{a, ., @\}$, where the symbol $a$ stands for "some letter" (in the examples also a digit), and gives the expression

$$
aa^*(.aa^*)^*@aa^*.aa^*(.aa^*)^*
$$

Here the dot is a **symbol of the alphabet**, the full stop typed in an address. It is not the concatenation dot of Slide 2, which this expression leaves out everywhere. {{fig:l6-email}} cuts the expression into its parts.

:::diagram l6-email
The e-mail expression of Slide 9 cut into parts: a name of one or more words separated by dots, the symbol @, and a domain of at least two words separated by dots, matched against first.middle.last@mail.site.org.
:::

:::explain
The top row is the expression, split into five coloured parts. Blue is the first word $aa^*$, amber the optional further words $(.aa^*)^*$, grey the $@$. Green is the first two words of the domain, $aa^*.aa^*$, and violet the optional further domain words. The bottom row shows the same colours on the example address. Find the part that forces at least one dot after the $@$.
:::

The parts, from the left:

- $aa^*$: one or more letters, a word. Written $a^+$ with positive closure.
- $(.aa^*)^*$: any number of further words, each after a dot. So the name before $@$ is one or more words joined by dots.
- $@$: exactly one at-sign.
- $aa^*.aa^*$: at least two words joined by a dot, such as `cs.stanford`.
- $(.aa^*)^*$: any number of further domain words.

**Given.** The expression; the slide's three addresses, with each letter or digit written as $a$.

**Find.** Whether each address fits.

**Method.** Split each address at the $@$ and match the parts.

1. `cs103@cs.stanford.edu`: the name `cs103` is one word, $aa^*$ with no dots. The domain `cs.stanford.edu` is `cs`, then `.stanford`, which with `cs` makes $aa^*.aa^*$, then `.edu`, one more word for $(.aa^*)^*$. **Fits.**
2. `first.middle.last@mail.site.org`: the name is `first`, then two more words `.middle`, `.last`. The domain is `mail.site` and one more word `.org`. **Fits.**
3. `barack.obama@whitehouse.gov`: the name is `barack` and `.obama`; the domain is `whitehouse.gov` with no further words. **Fits.**

**Check.** Every word in every match has at least one letter, as $aa^*$ requires, and each address has exactly one $@$. An address such as `a@a` fails, because the domain has no dot.

**Answer.** All three addresses of the slide are in the language of the expression.

{slides:L6-7}

:::question Design: containing 101 {#l6-q-contains-101}
Write a regular expression over $\{0, 1\}$ for the strings that contain $101$ as a substring. Then test it on $11011$ and $1001$.
:::

:::solution
**Given.** $L = \{w \in \{0, 1\}^* \mid 101 \text{ is a substring of } w\}$.

**Find.** An expression for $L$ and two tests.

**Method.** A string contains $101$ exactly when it is "anything, then $101$, then anything".

1. "Anything" is $\Sigma^* = (0 \cup 1)^*$.
2. So the expression is $(0 \cup 1)^*101(0 \cup 1)^*$.
3. **$11011$.** Take $(0 \cup 1)^*$ as $1$, then $101$ at positions 2 to 4, then $(0 \cup 1)^*$ as $1$. It fits.
4. **$1001$.** The only 1s are at positions 1 and 4, with $00$ between them, so no $1$, $0$, $1$ appear side by side. It does not fit.

**Check.** Search $11011$ for $101$ directly: positions 2, 3, 4 hold $1, 0, 1$. In $1001$ the three-symbol windows are $100$ and $001$, neither $101$.

**Answer.** $(0 \cup 1)^*101(0 \cup 1)^*$; $11011$ is in the language and $1001$ is not.
:::

:::question Design: no two 0s in a row {#l6-q-no00}
Write a regular expression over $\{0, 1\}$ for the strings with no two consecutive 0s ($00$ never appears). Explain each part, and check that $\varepsilon$, $0$ and $10101$ are described and $1001$ is not.
:::

:::solution
**Given.** $L = \{w \in \{0, 1\}^* \mid 00 \text{ is not a substring of } w\}$.

**Find.** An expression with an explanation, and four checks.

**Method.** Every 0 except possibly the last symbol must be followed by a 1. Cut the string into blocks "1" and "01", with possibly one 0 at the very end.

1. Blocks that may repeat are $1$, a 1 alone, and $01$, a 0 with the 1 that must follow it: $(1 \cup 01)^*$.
2. The string may end with one 0 that has nothing after it: $(0 \cup \varepsilon)$.
3. Together: $(1 \cup 01)^*(0 \cup \varepsilon)$.
4. $\varepsilon$: zero blocks, and $\varepsilon$ at the end. Described.
5. $0$: zero blocks, then the final $0$. Described.
6. $10101$: blocks $1$, $01$, $01$, and $\varepsilon$ at the end. Described.
7. $1001$: after the block $1$, the next symbols are $0, 0$; a block starting with 0 must be $01$, and the final 0 must be the last symbol. Neither fits, so not described.

**Check.** A program compared the expression with "no $00$" on every string up to length 10, and they agree. Directly, $1001$ contains $00$ at positions 2 and 3.

**Answer.** $(1 \cup 01)^*(0 \cup \varepsilon)$.
:::

:::question Design: an even number of 0s {#l6-q-even-zeros}
Write a regular expression over $\{0, 1\}$ for the strings with an even number of 0s (zero counts as even). Test it on $0110$ and $0100$.
:::

:::solution
**Given.** $L = \{w \in \{0, 1\}^* \mid \text{the number of 0s in } w \text{ is even}\}$.

**Find.** An expression and two tests.

**Method.** Group the 0s in pairs. Each pair, with the 1s around it, is a block; 1s can come anywhere.

1. A block from just after one pair to the end of the next pair: $1^*01^*0$, which is some 1s, a 0, some 1s, a 0.
2. Any number of blocks: $(1^*01^*0)^*$. This covers everything up to the last 0.
3. Some 1s may follow the last 0: $1^*$.
4. Together: $(1^*01^*0)^*1^*$.
5. **$0110$.** One block: $1^*$ takes nothing, $0$, $1^*$ takes $11$, $0$. Then the final $1^*$ takes nothing. Fits.
6. **$0100$.** One block takes $010$, as $0$, then $1$, then $0$. The last $0$ is left over, and it is neither a whole block nor a 1 for the final $1^*$. It does not fit.

**Check.** Count 0s directly: $0110$ has 2, even; $0100$ has 3, odd. Each block adds exactly two 0s and the final $1^*$ adds none, so a string with an odd count can never fit.

**Answer.** $(1^*01^*0)^*1^*$; $0110$ is in the language and $0100$ is not.
:::

:::question The language of an expression {#l6-q-language-of}
Describe in words the language of $0^*(10^*10^*)^*$ over $\{0, 1\}$, and justify your answer. Is $1001$ in it? Is $10101$?
:::

:::solution
**Answer.** The language is the binary strings with an even number of 1s. $1001$ is in it, with two 1s; $10101$ is not, with three 1s.

**Why.**

1. $0^*$ contributes only 0s.
2. Each copy of $10^*10^*$ contributes exactly two 1s, with any 0s after each.
3. So every string of the expression has $2 \times k$ ones for $k$ copies: an even number.
4. Conversely, take a string with an even number of 1s. It splits as its leading 0s, then pairs of 1s, each 1 followed by the 0s up to the next 1. That is exactly $0^*$ followed by copies of $10^*10^*$.
5. $1001$: $0^*$ takes nothing, one copy takes $1$, $00$, $1$, and the last $0^*$ takes nothing. In it.
6. $10101$ has three 1s. Any match uses whole copies with two 1s each, so it would need $3 = 2k$, which no whole number $k$ satisfies. Not in it.

**Common wrong answer.** "Strings that start with 0s and then alternate 1 and 0s." The 0s inside each copy may be any number, including none: $0011$ is in the language although it has two 1s side by side.
:::

{slides:L6-4}

:::question Is the string described? {#l6-q-membership}
Let $R = (0 \cup 10)^*1^*$. For each of $10010$, $1011$, $0110$ and $100110$, say whether it is in $L(R)$, giving the split that matches or the reason none can.
:::

:::solution
**Given.** $R = (0 \cup 10)^*1^*$: pieces $0$ or $10$, any number of them, then any number of 1s.

**Find.** Membership of the four strings.

**Method.** Read from the left. In the first part, a 0 is a piece by itself and a 1 must be followed by a 0 to form $10$. Once a 1 is not followed by a 0, the rest must be all 1s.

1. **$10010$.** Pieces $10$, $0$, $10$; the final $1^*$ takes nothing. **In $L(R)$.**
2. **$1011$.** Piece $10$; then $11$ is not $0$ or $10$, so the first part stops and $1^*$ takes $11$. **In $L(R)$.**
3. **$0110$.** Piece $0$; then $11$ starts, which cannot be pieces, so $1^*$ must take the rest, $110$. It ends in 0, so it is not all 1s. **Not in $L(R)$.**
4. **$100110$.** Pieces $10$, $0$; then $110$ remains, the same situation as in item 3. **Not in $L(R)$.**

**Check.** A program matched $R$ against the four strings and gave in, in, out, out. In words: once two 1s appear in a row, the expression allows only 1s after them; $0110$ and $100110$ both have a 0 after $11$.

**Answer.** $10010$ and $1011$ are in $L(R)$; $0110$ and $100110$ are not.
:::

{slides:L6-8}

:::question Simplify with the identities {#l6-q-simplify}
Simplify $(\varepsilon 0 \cup \emptyset)\,1(\varepsilon \cup \emptyset)\,(1^*)^*$ step by step, naming the identity of Slide 8 used at each step.
:::

:::solution
**Given.** $(\varepsilon 0 \cup \emptyset)\,1(\varepsilon \cup \emptyset)\,(1^*)^*$.

**Find.** A simpler expression with the same language.

**Method.** Apply one identity per step, from the inside out.

1. $\varepsilon 0 = 0$: $\varepsilon$ is the identity for concatenation. The expression becomes $(0 \cup \emptyset)\,1(\varepsilon \cup \emptyset)(1^*)^*$.
2. $0 \cup \emptyset = 0$: $\emptyset$ is the identity for union. It becomes $0\,1(\varepsilon \cup \emptyset)(1^*)^*$.
3. $\varepsilon \cup \emptyset = \varepsilon$: the same identity. It becomes $01\varepsilon(1^*)^*$.
4. $1\varepsilon = 1$: $\varepsilon$ is the identity for concatenation. It becomes $01(1^*)^*$.
5. $(1^*)^* = 1^*$: star is idempotent. It becomes $011^*$.

**Check.** Read the original as a language directly. The first bracket can only give $0$, and the middle gives $1$. The third bracket gives only $\varepsilon$, and the last gives any number of 1s. So its strings are $0$, then at least one 1: $\{01, 011, 0111, \dots\}$, which is $L(011^*)$.

**Answer.** $011^*$, which can also be written $01^+$.
:::

{slides:L6-6}

:::question Why precedence matters {#l6-q-precedence}
A classmate reads $01^* \cup 1$ as "any number of copies of $01$, or a single 1". Show with two strings that this reading gives a different language from the real one, and give the bracketing that matches the classmate's reading.
:::

:::solution
**Answer.** By precedence, $01^* \cup 1$ means $(0(1^*)) \cup 1$: a 0 followed by any number of 1s, or the single string 1. The classmate's reading is $(01)^* \cup 1$. The string $0101$ is in the classmate's language but not in the real one, and $011$ is in the real one but not in the classmate's.

**Why.**

1. The star binds tighter than concatenation, so in $01^*$ it applies only to the 1.
2. Concatenation binds tighter than union, so the union is applied last.
3. **$0101$.** Real language: after the first 0 only 1s may follow, but $0101$ has a second 0. Not in it. Classmate's language: two copies of $01$. In it.
4. **$011$.** Real language: 0 then two 1s. In it. Classmate's language: copies of $01$ would put a 0 before each 1. Not in it.
5. Also $\varepsilon$ is in $(01)^* \cup 1$ but not in $01^* \cup 1$.

**Common wrong answer.** "Concatenation and star have the same priority, so read left to right." Slide 6 puts the star above concatenation, as multiplication sits above addition in arithmetic.
:::

{slides:L6-8}

:::question Star does not split over union {#l6-q-star-union}
A classmate claims $(0 \cup 1)^* = 0^* \cup 1^*$, "because the star applies to each part". Decide whether the claim holds, and give an identity that is true about these expressions.
:::

:::solution
**Answer.** The claim is false: $01$ is in $L((0 \cup 1)^*)$ but not in $L(0^* \cup 1^*)$. A true statement is $(0 \cup 1)^* = (0^*1^*)^*$: both describe all binary strings.

**Why.**

1. $(0 \cup 1)^*$ glues any number of pieces, each a 0 or a 1, in any order. With pieces $0$ then $1$ it gives $01$.
2. $0^* \cup 1^*$ is either a run of 0s or a run of 1s. A string in it never contains both symbols, and $01$ contains both.
3. So the two languages differ, and the claimed identity fails.
4. $(0^*1^*)^*$ describes every binary string: any single symbol is a piece $0^*1^*$ with one part empty, and gluing such pieces makes any string. A program confirmed this on all strings up to length 10.
5. So the star does not distribute over union, but it absorbs inner stars: $(0^*1^*)^* = (0 \cup 1)^*$.

**Common wrong answer.** "Slide 8's distributive law gives it." The distributive laws are about concatenation over union, $R_1(R_2 \cup R_3)$, not about the star.
:::

{slides:L6-9}

:::question Testing the e-mail expression {#l6-q-email}
With the alphabet $\{a, ., @\}$ and the expression $aa^*(.aa^*)^*@aa^*.aa^*(.aa^*)^*$ of Slide 9, decide for each string whether it is described: $a@a.a$, $a.a@a$, $aa..a@a.a$ and $a.aa@aaa.a.a$. For each one that fails, name the part of the expression it breaks.
:::

:::solution
**Given.** The expression: name $aa^*(.aa^*)^*$, then $@$, then domain $aa^*.aa^*(.aa^*)^*$.

**Find.** Which of the four strings are described.

**Method.** Split at the $@$, then match the name and the domain separately; each word between dots must have at least one $a$.

1. **$a@a.a$.** Name $a$: one word. Domain $a.a$: two words joined by a dot, as $aa^*.aa^*$ needs. **Described.**
2. **$a.a@a$.** Name $a.a$: fine. Domain $a$: one word, but the domain needs at least two words joined by a dot. **Not described**: it breaks $aa^*.aa^*$.
3. **$aa..a@a.a$.** In the name, after $aa$ comes $.$, which must be followed by a word $aa^*$, but the next symbol is another $.$. **Not described**: it breaks $(.aa^*)^*$, since a word between the two dots would be empty.
4. **$a.aa@aaa.a.a$.** Name $a$ and $.aa$. Domain $aaa.a$ for the two required words, then $.a$ as one further word. **Described.**

**Check.** A program matched the expression against the four strings and gave described, not, not, described.

**Answer.** $a@a.a$ and $a.aa@aaa.a.a$ are described; $a.a@a$ is not, because the domain needs a dot, and $aa..a@a.a$ is not, because it has an empty word between two dots.
:::

## Tutorial and Question Bank Practice {slides:none} {#l6-sheet-practice}

The tutorial and question bank problems use the methods from this chapter.

:::question Odd number of zeros {#l6-q-t2-3a}
From Tutorial 2, Question 3a. Write a regular expression for the set of strings with an odd number of $0$s.
:::

:::solution
**Given.** The alphabet is $\{0,1\}$ and the number of zeros must be odd.

**Find.** A regular expression for the language.

**Method.** Isolate the first zero, then group the rest in pairs. Allow any number of ones between zeros.

1. Write $1^*01^*$ for the first zero and the ones on either side.
2. Each additional pair of zeros contributes $01^*01^*$. Repeat that pair with a star.
3. The string $101001$ fits as $101$ followed by the pair $001$. For $1001$, the first zero leaves a single zero to account for. A pair needs two, so the match fails.

**Check.** Reading $101001$ flips the parity at positions 2, 4 and 5. It ends odd. Reading $1001$ flips at positions 2 and 3 and ends even.

**Answer.** $1^*01^*(01^*01^*)^*$.
:::

:::question Avoiding 1101 {#l6-q-t2-3b}
From Tutorial 2, Question 3b. Write a regular expression for the set of binary strings that do not contain $1101$.
:::

:::solution
**Given.** The forbidden substring is $1101$.

**Find.** A regular expression over $\{0,1\}$.

**Method.** Split a string into consecutive runs of ones followed by runs of zeros. A run is a maximal block of the same symbol.

1. A zero that starts a block may stand alone as the token $0$. A run of one $1$ followed by a zero can use $10$.
2. A run of at least two ones that leads to another run of ones needs at least two intervening zeros. Such a piece is $111^*000^*$. With a single intervening zero, the last two preceding ones and the next one would make $1101$.
3. Repeat these three types of piece. At the end use $1^*$ for a last run of ones, or $111^*0$ for a run of at least two ones followed by one final zero. A final zero after fewer ones is already covered by the repeated pieces.
4. $11100110$ fits as $11100$ followed by the tail $110$. For $11101$, the long initial run is followed by one zero and then another one. The long repeated piece needs two zeros and neither tail can take that suffix.

**Check.** A direct scan of $11100110$ gives the windows $1110$, $1100$, $1001$, $0011$ and $0110$. In $11101$, the last four symbols are $1101$.

**Answer.** $(0+10+111^*000^*)^*(1^*+111^*0)$.
:::

:::question Even block then odd block {#l6-q-rq-a3}
From Practice Questions on Regular Languages, first list, Question 3. Find a regular expression for strings over $\{a,b\}$ with an even number of $0$s followed by an odd number of $1$s.
:::

:::solution
**Given.** The sheet names $\{a,b\}$ and then describes blocks of $0$s and $1$s.

**Find.** The expression under the literal reading and under the corresponding relabelling.

**Method.** An even block consists of pairs. An odd block consists of one symbol and then pairs.

1. Over the stated alphabet there cannot be a $1$, so the literal language is empty.
2. With $a$ corresponding to $0$ and $b$ corresponding to $1$, use $(aa)^*$ for the first block and $b(bb)^*$ for the second.
3. The relabelled expression reads $aabbb$ as $aa$, $b$, $bb$. It rejects $aabb$ because selecting the first $b$ leaves a single $b$.

**Check.** Counting directly gives block lengths $2$ and $3$ for $aabbb$, and $2$ and $2$ for $aabb$. Over $\{0,1\}$ the same pairing gives $(00)^*1(11)^*$.

**Answer.** The literal result is $\emptyset$. For even $a$s followed by odd $b$s use $(aa)^*b(bb)^*$.
:::

:::question Alternating symbols {#l6-q-rq-a7}
From Practice Questions on Regular Languages, first list, Question 7. Write a regular expression in which no two $a$s and no two $b$s occur together.
:::

:::solution
**Given.** The letters are $a$ and $b$. Equal neighbours are forbidden.

**Find.** A regular expression for the allowed strings.

**Method.** Group the letters into pairs from the left, using the first letter to determine the order.

1. If the string starts with $a$, each complete pair is $ab$. Any unpaired last symbol is $a$, giving $(ab)^*(\varepsilon+a)$.
2. For a start with $b$, pairs are $ba$ and any extra symbol is $b$, giving $(ba)^*(\varepsilon+b)$. Zero pairs and no extra symbol cover $\varepsilon$.
3. $ababa$ uses two $ab$ pairs then $a$. $abba$ cannot use the first branch because after $ab$ the next symbol is $b$. The second branch cannot start with $a$.

**Check.** The successive pairs of neighbours in $ababa$ are $ab,ba,ab,ba$. In $abba$ the middle pair is $bb$.

**Answer.** $(ab)^*(\varepsilon+a)+(ba)^*(\varepsilon+b)$.
:::

:::question Ordered blocks of odd total length {#l6-q-rq-a8}
From Practice Questions on Regular Languages, first list, Question 8. Write a regular expression for $L=\{0^m1^n\mid m+n\text{ is odd}\}$.
:::

:::solution
**Given.** The exponents $m,n$ are nonnegative. Zeros precede ones.

**Find.** An expression for the strings of odd total length.

**Method.** A sum of two counts is odd when one count is even and the other is odd.

1. For $m$ even and $n$ odd use $(00)^*1(11)^*$.
2. For $m$ odd and $n$ even use $0(00)^*(11)^*$.
3. $00011$ fits branch 2 as $0$, $00$, $11$. In $0011$ each block is even, so neither branch fits.

**Check.** The two branches also describe the strings in $0^*1^*$ that belong to $((0+1)(0+1))^*(0+1)$. The latter expression groups the whole input into pairs plus one symbol, independently of the block boundary.

**Answer.** $(00)^*1(11)^*+0(00)^*(11)^*$.
:::

:::question Comparing expressions by their pieces {#l6-q-rq-a9}
From Practice Questions on Regular Languages, first list, Question 9. Consider $P=((01)^*+1)^*$ and $Q=(01)^*(1(01)^*)^*$. Choose the relation between them.

- **(a)** $P=Q$.
- **(b)** $P$ is a subset of $Q$.
- **(c)** $Q$ is a subset of $P$.
- **(d)** None.
:::

:::solution
**Given.** Both expressions use pieces $01$ and $1$. Compare the languages they describe.

**Find.** The most precise option.

**Method.** Group consecutive $01$ pieces together. A separate $1$ marks the start of each later group.

1. A string in $P$ is a sequence of $01$ and $1$ pieces, since each $(01)^*$ block can be opened into individual pairs. Group the $01$ pieces before the first separate $1$ into the first $(01)^*$ in $Q$. Group the pieces after each separate $1$ up to the next separate $1$ into that $1$'s $(01)^*$.
2. A string in $Q$ uses only $01$ and $1$ pieces after opening the groups, so it is in $P$.
3. $01101$ uses $01$, $1$, $01$ in $P$ and $01$, $1(01)$ in $Q$. In $0100$ the trailing $0$ cannot finish a piece in either expression.

**Check.** Both expressions recognize precisely the strings in which every $0$ is immediately followed by $1$. Pair each zero with its next symbol, then take unpaired ones as singleton pieces.

**Common wrong answer.** Option (b) interpreted as strict inclusion. A group beginning with $1$ may have zero pairs after it, which lets $Q$ represent consecutive singleton ones as well.

**Answer.** **(a)**. If subset means $\subseteq$, (b) and (c) also hold as consequences of equality.
:::

:::question Suffix 101 without substring 010 {#l6-q-rq-a14}
From Practice Questions on Regular Languages, first list, Question 14. Write a regular expression over $\{0,1\}$ for strings ending in $101$ and containing no substring $010$.
:::

:::solution
**Given.** The required suffix is $101$. A forbidden $010$ consists of a single one between zeros.

**Find.** One expression satisfying both conditions.

**Method.** Reserve the last $01$. The prefix before it ends in $1$, and every run of ones between zero runs needs at least two ones.

1. If the prefix has no zeros, it is $11^*$.
2. If the prefix has zeros, begin with any leading ones $1^*$. A nonempty zero run contributes $00^*$, and its following ones contribute $111^*$. Those ones are between the present zeros and either another zero run or the reserved final $01$. Repeat the zero and one pair of runs at least once.
3. Attach $01$ to either prefix. For example, $01101$ uses $011$ then $01$. The string $0101$ would need the prefix $01$, whose one run is too short.

**Check.** The windows in $01101$ are $011$, $110$ and $101$. The last is the required ending. In $0101$ the first window is $010$.

**Answer.** $(11^*+1^*(00^*111^*)(00^*111^*)^*)01$.
:::

:::question Describing an optional b and repeated blocks {#l6-q-rq-b4}
From Practice Questions on Regular Languages, second list, Question 4. What language does $(b+\varepsilon)(a+ab)^*$ generate?
:::

:::solution
**Given.** The front factor is $b+\varepsilon$ and the repeated pieces are $a$ and $ab$.

**Find.** A description in words.

**Method.** Read each $a$ as an opportunity to take one following $b$. The front factor can contribute a leading $b$ without a preceding $a$.

1. An expansion is an optional $b$, then any sequence of $a$ and $ab$. There is no $bb$ within a piece or across a boundary because each repeated piece starts with $a$.
2. Conversely, take a binary-letter string over $\{a,b\}$ with no $bb$. Remove a leading $b$ if present. Scan the rest from left to right. Pair each $a$ with the next letter if it is $b$, and otherwise use a singleton $a$. Every remaining $b$ gets paired because it follows an $a$.
3. $baab$ splits as $b$, $a$, $ab$. In $abb$ the $ab$ piece leaves an unmatched $b$.

**Check.** Directly scanning adjacent letters finds no $bb$ in $baab$ and finds it at positions 2 and 3 of $abb$. The empty string uses no leading symbol and no repeated pieces.

**Answer.** All strings over $\{a,b\}$ with no two consecutive $b$s.
:::

:::question One b in an odd length {#l6-q-rq-d1}
From Practice Questions on Regular Languages, fourth list, Question 1. Write a regular expression for $L=\{w\in\{a,b\}^*\mid |w|\text{ is odd and }w\text{ has exactly one }b\}$.
:::

:::solution
**Given.** A string with one $b$ has form $a^ib a^j$ for nonnegative $i,j$.

**Find.** A regular expression for odd total length.

**Method.** Remove the $b$ from the count. The total number of $a$s must be even.

1. If both $a$ blocks are even, use $(aa)^*b(aa)^*$.
2. If both are odd, give each side one extra $a$, using $a(aa)^*ba(aa)^*$.
3. $aabaa$ uses two even blocks. $ab$ has an odd left block and an even right block, so neither branch fits.

**Check.** $aabaa$ has length $2+1+2=5$ and contains one $b$. $ab$ also contains one $b$, but its length is $1+1=2$.

**Answer.** $(aa)^*b(aa)^*+a(aa)^*ba(aa)^*$.
:::

:::question No adjacent copies {#l6-q-rq-d4}
From Practice Questions on Regular Languages, fourth list, Question 4. Write a regular expression for $L=\{w\in\{a,b\}^*\mid w\text{ contains neither }aa\text{ nor }bb\}$.
:::

:::solution
**Given.** Two adjacent copies of either letter are forbidden.

**Find.** An expression that includes $\varepsilon$.

**Method.** Set aside a possible leading $b$ and a possible trailing $a$. The middle can then be built from $ab$ blocks.

1. If the string starts with $b$, remove that $b$. What remains is empty or starts with $a$.
2. Read each available $ab$ pair. Alternation forces the next symbol to be $a$ after a pair, so the only possible leftover is a final $a$.
3. $bab$ takes the leading $b$ and one pair. In $baab$, removing the leading $b$ gives $aab$. That remainder cannot be exhausted by pairs and an optional final $a$.

**Check.** Each $ab$ pair has unlike letters. At a join between pairs, or between the leading $b$ and a pair, or between a pair and the trailing $a$, the join is $ba$. With zero pairs, the only possible two-letter result is $ba$.

**Answer.** $(\varepsilon+b)(ab)^*(\varepsilon+a)$.
:::

{{fig:l6-rq-d7-source}} shows the drawing supplied with the question.

:::diagram l6-rq-d7-source
Unary automaton for the order of a language.
:::

:::explain
The start arrow enters $S$, which accepts. The first $0$ reaches the double circle $A$. Follow the two curved $0$ edges between $A$ and $B$ for later symbols.
:::

:::question Order of a unary language {#l6-q-rq-d7}
From Practice Questions on Regular Languages, fourth list, Question 7. Let $L^0=\{\varepsilon\}$ and $L^i=L^{i-1}\cdot L$ for $i>0$, where $\cdot$ means concatenation. The order is the least $k$ such that $L^k=L^{k+1}$. For $L_1$ accepted by {{fig:l6-rq-d7-source}}, the order of $L_1$ is \_\_\_\_.
:::

:::solution
**Given.** The unary machine starts in an accepting state, reaches a second accepting state on $0$, then alternates between that state and a rejecting state on each further $0$.

**Find.** The first pair of equal consecutive powers.

**Method.** Concatenating unary strings adds their lengths.

1. The lengths in $L_1$ are $0$ and the positive odd integers. The run on $000$ visits start, accept, reject, accept. The run on $00$ ends at the rejecting state.
2. $L_1^0\ne L_1^1$ since $0$ as a string is in $L_1$ and not in $\{\varepsilon\}$.
3. $L_1^1\ne L_1^2$ since $00$ is formed by concatenating $0$ and $0$.
4. For $L_1^2$, length zero uses two empty strings, positive odd lengths use one odd-length string and $\varepsilon$, and a positive even length $2t$ uses lengths $1$ and $2t-1$. Thus $L_1^2=0^*$.
5. Appending a word of $L_1$ to a word of $0^*$ stays unary. Since $\varepsilon\in L_1$, every word in $0^*$ is retained as well. So $L_1^3=L_1^2$.

**Check.** In expression form $L_1$ is $\varepsilon+0(00)^*$. Its square includes both $(00)^*$ and $0(00)^*$, which together cover $0^*$.

**Common wrong answer.** $1$. Including the empty string lets $L_1^2$ preserve $L_1$, but allows new even lengths as well.

**Answer.** The order is **2**.
:::

:::question Expressions for two sets {#l6-q-rq-d10}
From Practice Questions on Regular Languages, fourth list, Question 10. Write regular expressions for $S_1=\{(a^n)^m\mid n\le m,\ m\ge0\}$ and $S_2=\{a^nb^n\mid n\ge1\}\cup\{a^nb^m\mid n\ge1,\ m\ge1\}$. The symbol $\cup$ denotes union.
:::

:::solution
**Given.** The first set takes $m$ copies of a block of length $n$. The second set combines ordered blocks of equal positive lengths with ordered blocks of arbitrary positive lengths.

**Find.** One regular expression for each set.

**Method.** Look for a simple way to generate every length in the first set. In the second, compare the two terms by inclusion.

**(a) The unary set.**

1. Length $0$ uses $n=m=0$. For a positive length $t$, take $n=1$ and $m=t$, so $1\le t$ and $(a^1)^t=a^t$. Every allowed pair produces only letters $a$.
2. For example, $aaa$ uses $n=1,m=3$, and $ab$ cannot be produced.

**(b) The union.**

1. Each string in the first term also occurs in the second by taking $m=n$. The union therefore has independent positive $a$ and $b$ blocks, expressed by $aa^*bb^*$. The string $aab$ uses $aa$ and $b$. The string $aba$ tries to return to an $a$ after the first $b$.

**Check.** (a) The recurrence $a^{t+1}=a^ta$ from $\varepsilon$ gives all and only the words of $a^*$. (b) On isolating the first $a$ and the last $b$ in a word of the second term, the middle has form $a^*b^*$, giving the equivalent $aa^*b^*b$.

**Answer.** $S_1$ is described by $a^*$ and $S_2$ by $aa^*bb^*$.
:::

:::question Even difference of counts {#l6-q-rq-d12}
From Practice Questions on Regular Languages, fourth list, Question 12. Is $L=\{a^mb^n\mid m-n\text{ is even}\}$ regular? If so, give a regular expression.
:::

:::solution
**Given.** Nonnegative $m,n$ count two ordered blocks.

**Find.** A regularity verdict and, if regular, an expression.

**Method.** The difference is even when the block lengths have the same parity.

1. If $m,n$ are both even, use $(aa)^*(bb)^*$.
2. If both are odd, use $a(aa)^*b(bb)^*$.
3. $abbb$ fits with one $a$ and three $b$s. $aab$ has an even first block and odd second block, so neither term fits.

**Check.** The total length has the same parity as $m-n$ because their difference is $2n$. Among ordered strings, the same condition therefore follows by grouping the entire word into pairs.

**Answer.** Yes. $(aa)^*(bb)^*+a(aa)^*b(bb)^*$.
:::

:::question Comparing star and plus {#l6-q-rq-d14}
From Practice Questions on Regular Languages, fourth list, Question 14. Which of the following is always correct? Here $\Sigma$ is the input alphabet, $L$ is a language over it, and $R$ is a regular expression.

- **(a)** $\Sigma^*\setminus\{\varepsilon\}=\Sigma^+$.
- **(b)** $L^*\setminus\{\varepsilon\}=L^+$.
- **(c)** $R^*\setminus\{\varepsilon\}=R^+$, comparing the languages denoted by the expressions.
:::

:::solution
**Given.** Star allows zero or more factors and plus requires one or more. The factors in $\Sigma^+$ are individual alphabet symbols. In (a) the sheet closes the singleton of $\varepsilon$ with a parenthesis. Read it as a closing brace.

**Find.** The equality that holds for all choices.

**Method.** Check which side can contain $\varepsilon$. A nonempty word of a star already needs at least one factor.

1. In (a), each factor has length one, so a positive number of them gives a nonempty word. Conversely, every nonempty word has a first symbol and so uses at least one factor.
2. In (b), take $L=\{\varepsilon\}$. Then $L^+=\{\varepsilon\}$ using one empty factor, while $L^*\setminus\{\varepsilon\}=\emptyset$.
3. In (c), take $R=\varepsilon$. Its denoted language gives the same counterexample.

**Check.** If $\varepsilon\notin L$, every concatenation of positively many $L$ words has positive length. Thus (b) and (c) become valid precisely when their factors cannot produce $\varepsilon$. Alphabet symbols meet that condition.

**Common wrong answer.** All three. Requiring one factor can still give length zero when that factor is the empty string.

**Answer.** **(a)** is always correct.
:::

:::question Ordered blocks longer than five {#l6-q-rq-d18}
From Practice Questions on Regular Languages, fourth list, Question 18. Is $L=\{a^nb^mc^p\mid n+m+p>5\}$ regular? Justify your answer.
:::

:::solution
**Given.** The input is in $a^*b^*c^*$ and its length must exceed 5.

**Find.** A proof of regularity or nonregularity.

**Method.** Fix the first six letters of the ordered word, then allow an appropriate ordered suffix.

1. Each choice of nonnegative $i,j,k$ with $i+j+k=6$ gives a prefix $a^ib^jc^k$. There are finitely many choices because each count is at most 6.
2. If $k>0$, attach $c^*$. If $k=0$ and $j>0$, attach $b^*c^*$. If $j=k=0$, attach $a^*b^*c^*$. In each case the suffix preserves order.
3. Take the union over all those prefixes. Every generated word is ordered and has at least six letters. Conversely, every eligible word has such a six-letter prefix and can use its corresponding suffix.
4. $aabbccc$ uses $aabbcc$ followed by $c$. The string $aabcc$ has length 5 and cannot supply a six-letter prefix.

**Check.** An expression can instead group the exponents by the first block that makes the total reach six. Use $a^6a^*b^*c^*$, or $a^ib^{6-i}b^*c^*$ with $0\le i\le5$, or $a^ib^jc^{6-i-j}c^*$ with $i+j\le5$. These are a finite union and cover the three possible blocks that reach the threshold.

**Answer.** The language is **regular**.
:::

## Quick Revision: Regular Expressions {slides:none} {#l6-rev-regex}

:::recap Operations and definition {#l6-rev-definition}
- Union: in $A$ ==or== in $B$; concatenation: a string of $A$ ==followed by== a string of $B$; star: ==any number, zero included,== of strings of $A$ glued. [Operations](#l6-regular-operations)
- $\varepsilon \in A^*$ for every $A$, so ==$\emptyset^* = \{\varepsilon\}$==. [Precedence](#l6-precedence)
- Base expressions: $a$, ==$\varepsilon$== (one string) and ==$\emptyset$== (no strings). [Definition](#l6-re-formal-definition)
- Precedence, high to low: brackets, ==star and $^+$==, ==concatenation==, ==union==. [Precedence](#l6-precedence)
- One expression has ==one== language; one language has ==many== expressions. [Precedence](#l6-precedence)
:::

:::recap Expressions to know (over $\{0, 1\}$) {#l6-rev-examples}
| Language | Expression | Where |
| :- | :- | :- |
| exactly one 1 | ==$0^*10^*$== | [Examples](#l6-re-examples) |
| at most one 1 | ==$0^*(1 \cup \varepsilon)0^*$== | [Examples](#l6-re-examples) |
| every 0 followed by a 1 | ==$1^*(01^+)^*$== | [Examples](#l6-re-examples) |
| even length | ==$(\Sigma\Sigma)^*$== | [Examples](#l6-re-examples) |
| starts with 0 or ends with 1 | ==$(0\Sigma^*) \cup (\Sigma^*1)$== | [Shorthands](#l6-shorthands) |
:::

:::recap Identities {#l6-rev-identities}
- $R_1\varepsilon$ and $\varepsilon R_1$ both equal ==$R_1$==; $R_1 \cup \emptyset$ equals ==$R_1$==; $(R_1^*)^*$ equals ==$R_1^*$==. [Identities](#l6-re-identities)
- Union is commutative; concatenation is ==not==. [Identities](#l6-re-identities)
- $(R_1 \cup R_2)^*$ is ==not== $R_1^* \cup R_2^*$. [Identities](#l6-re-identities)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| regular operations | regular operation | #l6-regular-operations | Union, concatenation and star: the three ways of combining languages used by regular expressions. |
| union | | #l6-regular-operations | $A \cup B$: the strings in $A$ or in $B$. The slides also write it $+$. |
| concatenation | | #l6-regular-operations | $AB$: every string of $A$ followed by a string of $B$. |
| star | Kleene closure; Kleene star | #l6-regular-operations | $A^*$: all strings made by gluing together zero or more strings of $A$; it always contains $\varepsilon$. |
| positive closure | | #l6-precedence | $R^+ = RR^*$: one or more copies of strings of $R$. |
| regular expression | regular expressions; RE | #l6-re-intro | A string of symbols and operators that describes a language, built by the inductive definition of Slide 4. |
| inductive | inductive definition | #l6-re-formal-definition | A definition that lists the smallest cases, then the rules that build bigger cases from smaller ones. |
| empty language | | #l6-re-formal-definition | The language with no strings at all; different from $\{\varepsilon\}$, which has one. |
| precedence | | #l6-precedence | The order in which operators bind: star, then concatenation, then union, with brackets first. |
| expression tree | | #l6-precedence | A tree showing how an expression is grouped: each node applies an operator to the subtrees below it. |
| algebraic identities | identity; identities | #l6-re-identities | Rules that rewrite an expression into another with the same language. |
| distributive | left distributive; right distributive | #l6-re-identities | $R_1(R_2 \cup R_3) = R_1R_2 \cup R_1R_3$, and the same with the choice in front. |
| idempotent | | #l6-re-identities | $(R^*)^* = R^*$: starring twice gives nothing new. |
| equal | | #l6-re-identities | hide |
:::
