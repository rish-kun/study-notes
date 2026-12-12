# NP-Completeness {slides:CX2-1} {#cx2-np-completeness}

[Part 28](#cx1-p-and-np) defined P and nondeterministic polynomial time (NP) and left open whether they are equal. This chapter finds the hardest problems inside NP, the NP-complete ones. They are connected so tightly that a fast algorithm for any one of them would give a fast algorithm for every problem in NP. The tool that connects them is the polynomial time reduction. The deck's title slide calls the topic "Complexity Classes".

## Recap: P, NP and co-NP {slides:CX2-2} {#cx2-recap}

The deck opens with [Slide CX2-2](#slide:CX2-2), which repeats CX1-18 word for word, so [co-NP and the open questions](#cx1-co-np) are not taught again here. In short: co-NP is the set of languages whose complement is in NP, and nobody knows whether NP = P or whether NP = co-NP. This chapter attacks the first question from a new side. It shows that NP has problems that are as hard as all of NP put together.

## Polynomial Time Reductions {slides:CX2-3} {#cx2-np-complete}

Suppose you can solve one problem quickly and want to solve another. If every question of the second kind can be quickly rewritten as a question of the first kind with the same answer, you are done. That rewriting is a reduction.

:::keyidea A reduction carries speed
If $L_1$ reduces to $L_2$ by a fast translation, then a fast solver for $L_2$ gives a fast solver for $L_1$: translate, then solve. So $L_2$ is at least as hard as $L_1$.
:::

[Slide CX2-3](#slide:CX2-3) defines it. $L_1$ **polynomial time reduces** to $L_2$, written $L_1 \le_p L_2$, if there is a polynomial time computable function $f : \Sigma^* \to \Sigma^*$ such that

$$
x \in L_1 \iff f(x) \in L_2
$$

This is the [mapping reduction](#ud2-mapping-reduction) of part 26 with one more demand: $f$ must be computed in polynomial time, not just computed. The "if and only if" asks two things: strings of $L_1$ go into $L_2$, and strings outside $L_1$ go outside $L_2$.

For example, let $L_1$ be the binary strings with an even number of 1s and $L_2$ the binary strings that end with 0. The function $f(x) = x0$ if $x$ has an even number of 1s and $f(x) = x1$ otherwise is computed in one pass over $x$, so in polynomial time. For $x = 101$, with two 1s, $f(101) = 1010$, which ends with 0: both sides true. For $x = 1$, with one 1, $f(1) = 11$, which ends with 1: both sides false.

### NP-Hard and NP-Complete {slides:CX2-4} {#cx2-np-hard}

[Slide CX2-4](#slide:CX2-4) repeats the definition of $\le_p$ and builds two classes on it.

- A language $L \subseteq \Sigma^*$ is **NP-hard** if every language in NP reduces to it: for all $L' \in NP$, $L' \le_p L$. The slide writes L\` for this $L'$; here the prime marks another language, not a complement.
- $L$ is **NP-complete** if $L$ is NP-hard and $L \in NP$.

So an NP-hard problem is at least as hard as every problem in NP, but need not be in NP itself. An NP-complete problem is NP-hard and also in NP: one of the hardest problems inside NP.

### Theorem 1: An NP-Complete Problem in P {slides:CX2-5} {#cx2-theorem-1}

[Slide CX2-5](#slide:CX2-5) states **Theorem 1: If L is NP-complete, then L ∈ P if and only if P = NP.** It is why NP-complete problems matter: one of them decides the whole P = NP question.

The slide proves the harder direction: if $L \in P$, then every $L' \in NP$ is in P. Take $L' \in NP$. $L$ is NP-hard, so $L' \le_p L$ via a function $f$ computed in time $p(n)$, a polynomial. $L \in P$, so a machine $M$ decides $L$ in time $q(n)$, another polynomial. The decider $N$ for $L'$, on input $x$:

1. Compute $f(x)$.
2. Simulate $M$ on $f(x)$.
3. If $M$ accepts $f(x)$, accept $x$; otherwise reject $x$.

$N$ is correct because $x \in L' \iff f(x) \in L$. And it runs in polynomial time: step 1 takes $p(n)$ steps, and it writes at most one symbol per step, so $|f(x)| \le p(n)$. Step 2 then takes at most $q(p(n))$ steps, a polynomial of a polynomial, which is a polynomial. So $L' \in P$ for every $L' \in NP$: $NP \subseteq P$, and with $P \subseteq NP$ from part 28, P = NP.

The other direction, not written on the slide, is short: if P = NP, then $L \in NP = P$.

{{fig:cx2-decider}} draws the decider $N$.

:::diagram cx2-decider
The decider $N$ of Theorem 1: it translates $x$ by the reduction $f$ in time $p(n)$, then runs the polynomial time decider $M$ for $L$ on $f(x)$ and copies its answer.
:::

:::explain
The input $x$ enters on the left. The first box computes $f(x)$, whose length is at most $p(n)$. The second box is $M$, the fast decider for $L$, run on $f(x)$. Its answer is $N$'s answer. The labels under the boxes are their running times; find the total time and say why it is a polynomial.
:::

### Theorem 2: Passing On Hardness {slides:CX2-6} {#cx2-theorem-2}

Proving NP-hardness from the definition means reducing every problem of NP, which is hopeless one by one. Theorem 2 lets you reduce from just one problem already known to be NP-hard.

[Slide CX2-6](#slide:CX2-6) states **Theorem 2: if $L_1 \le_p L_2$ and $L_1$ is NP-hard then $L_2$ is also NP-hard.** It first proves a lemma: reductions chain.

**Lemma.** If $L_1 \le_p L_2$ via $f$ and $L_2 \le_p L_3$ via $g$, then $L_1 \le_p L_3$ via $h(x) = g(f(x))$.

- If $x \in L_1$, then $f(x) \in L_2$, so $h(x) = g(f(x)) \in L_3$.
- If $x \notin L_1$, then $f(x) \notin L_2$, so $h(x) \notin L_3$.
- $h$ is computable in polynomial time, because $f$ and $g$ are: run $f$, then $g$ on its output, as in the time count of Theorem 1.

{slides:CX2-7}

[Slide CX2-7](#slide:CX2-7) then proves Theorem 2. Take any $L' \in NP$. $L_1$ is NP-hard, so $L' \le_p L_1$. By assumption $L_1 \le_p L_2$. By the lemma, $L' \le_p L_2$. That holds for every $L' \in NP$, so $L_2$ is NP-hard.

{{fig:cx2-reduction-chain}} draws the chain.

:::diagram cx2-reduction-chain
Theorem 2 by the lemma: any $L'$ in NP reduces to $L_1$ by $f$, $L_1$ reduces to $L_2$ by $g$, so $L'$ reduces to $L_2$ by $h = g \circ f$.
:::

:::explain
Read the three boxes from left to right: $L'$, any language in NP; $L_1$, known NP-hard; $L_2$, the new language. The arrows $f$ and $g$ are reductions, and the long arrow underneath is their composition $h$. Find which arrow comes from the assumption of Theorem 2 and which from $L_1$ being NP-hard.
:::

:::steps Proving a new problem NP-complete {#cx2-np-complete-steps}
1. **Show $X \in NP$.** Give a certificate and a polynomial time verifier.
2. **Pick a known NP-complete problem $Y$.** This chapter invokes Cook-Levin for the Boolean satisfiability problem (SAT) and proves NP-completeness for 3SAT, Clique and Ind Set.
3. **Give a polynomial time $f$ with $y \in Y \iff f(y) \in X$.** The direction is from the known problem to the new one.
4. **Prove both directions** of the "if and only if", and that $f$ runs in polynomial time.
5. **Conclude.** By Theorem 2, $X$ is NP-hard; with step 1, $X$ is NP-complete.
:::

## The First NP-Complete Problem: SAT {slides:CX2-8} {#cx2-sat}

Theorem 2 passes hardness along, but it needs a first NP-hard problem to start from. That first one must be proved NP-hard from the definition, by reducing every problem in NP to it.

[Slide CX2-8](#slide:CX2-8) invokes the **Cook-Levin theorem**: SAT is NP-complete. That is, SAT is in NP, and every problem in NP reduces to SAT in polynomial time. Cook proved the result in 1971 and Levin independently in 1973. We use the theorem as a starting point and prove the reductions that follow.

### Boolean Formulas and Satisfiability {slides:CX2-9} {#cx2-formulas}

A Boolean formula is a yes or no statement built from variables, such as "it is raining" ($x_1$), with AND, OR and NOT. SAT asks: can the variables be set so that the whole statement is true?

[Slide CX2-9](#slide:CX2-9) defines a **Boolean formula** inductively over Boolean variables and the gates AND ($\land$), OR ($\lor$) and NOT (a bar over the variable). Inductively means: a variable is a formula, and gates applied to formulas give formulas. The slide writes a formula as ∅, the sign of the empty set; these notes write $\phi$. Its examples are $(x_1 \lor \overline{x_2}) \land x_3$ and

$$
\phi = (x_1 \lor \overline{x_2}) \land (\overline{x_3} \lor \overline{x_1}) \land (\overline{x_2} \lor x_4)
$$

A **truth assignment** $\tau$ gives each variable the value 0 or 1. A formula is **satisfiable** if some truth assignment $\tau$ makes it 1: $\phi(\tau) = 1$.

**Given.** The formula $\phi$ above and the slide's assignment $\tau$: $x_1 = 0$, $x_2 = 1$, $x_3 = 1$, $x_4 = 1$.

**Find.** $\phi(\tau)$.

**Method.** NOT flips a value; OR is 1 when at least one input is 1; AND is 1 when every input is 1. Evaluate each bracket, then the AND.

1. **First bracket.** $\overline{x_2} = \overline{1} = 0$, so $x_1 \lor \overline{x_2} = 0 \lor 0 = \mathbf{0}$.
2. **Second bracket.** $\overline{x_3} = 0$ and $\overline{x_1} = 1$, so $0 \lor 1 = \mathbf{1}$.
3. **Third bracket.** $\overline{x_2} = 0$ and $x_4 = 1$, so $0 \lor 1 = \mathbf{1}$.
4. **The AND.** $0 \land 1 \land 1 = \mathbf{0}$.

So $\phi(\tau) = 0$, as the slide says. That does not make $\phi$ unsatisfiable: $\tau'$ with $x_1 = 1$, $x_2 = 0$, $x_3 = 0$, $x_4 = 0$ gives $1 \lor 1 = 1$, then $1 \lor 0 = 1$, then $1 \lor 0 = 1$, and $1 \land 1 \land 1 = 1$. So $\phi$ is satisfiable.

**Check.** Read the first bracket in words: it is false only when $x_1 = 0$ and $x_2 = 1$, which is exactly the slide's $\tau$; one false bracket makes the AND false.

{{fig:cx2-formula-eval}} draws the evaluation as a tree of gates.

:::diagram cx2-formula-eval
The formula $(x_1 \lor \overline{x_2}) \land (\overline{x_3} \lor \overline{x_1}) \land (\overline{x_2} \lor x_4)$ of CX2-9 as a tree of gates, evaluated under $x_1 = 0$, $x_2 = 1$, $x_3 = 1$, $x_4 = 1$.
:::

:::explain
The leaves at the bottom are the variables with their values; NOT gates sit just above the variables they negate. Each gate shows its value, green for 1 and red for 0. Follow the left OR gate: both its inputs are 0, so it is 0, and the AND at the top is then 0. Find the two OR gates that are 1 and the input that makes each one 1.
:::

### Literals, Clauses and 3CNF {slides:CX2-10} {#cx2-3cnf}

SAT allows any shape of formula. A fixed shape is easier to reduce from, and 3SAT asks for one.

[Slide CX2-10](#slide:CX2-10) defines:

- a **literal** is a variable or its negation, such as $x_1$ or $\overline{x_1}$;
- a **clause** is an OR of literals, such as $(x_1 \lor \overline{x_2} \lor x_3)$;
- a **3CNF formula** is an AND of clauses where each clause has 3 literals; the name comes from conjunctive normal form (CNF), an AND of ORs;
- $3SAT = \{\phi \mid \phi \text{ is a satisfiable 3CNF formula}\}$.

A 3CNF formula is 1 exactly when every clause has at least one literal that is 1. For example, $(x_1 \lor \overline{x_2} \lor x_3) \land (\overline{x_1} \lor x_3 \lor \overline{x_4}) \land (x_2 \lor \overline{x_3} \lor x_4)$ is a 3CNF formula with 3 clauses. With every variable 0, the true literals are $\overline{x_2}$ in clause 1, $\overline{x_1}$ and $\overline{x_4}$ in clause 2, and $\overline{x_3}$ in clause 3, so it is satisfiable.

### SAT Is in NP, and SAT Reduces to 3SAT {slides:CX2-11} {#cx2-sat-np}

[Slide CX2-11](#slide:CX2-11) shows why SAT is in NP. The certificate is a truth assignment $\tau$. The verifier evaluates $\phi$ under $\tau$, gate by gate, and accepts exactly when $\phi(\tau) = 1$. This takes polynomial time in the formula and assignment lengths.

The slide leaves $SAT \le_p 3SAT$ as an exercise starting from any Boolean formula. Distribution can make that formula exponentially long. In an OR of $n$ pairs $(a_i \land b_i)$, distribution gives one clause for each choice of $a_i$ or $b_i$ from every pair. The $n$ independent choices give $2^n$ clauses.

### Encoding the Gates of Any Boolean Formula {#cx2-gate-encoding}

We can keep the formula small by naming the output of each gate. This is a **Tseitin encoding**, added here to fill in the reduction on CX2-11. Give each operator occurrence a fresh variable, meaning a name unused anywhere else in the formula or the encoding. Clauses make each new variable agree with its gate's output.

For example, if $p$ names the output of $a \land b$, setting $p=1$ requires both $a=1$ and $b=1$. The clauses $(\overline p\lor a)$ and $(\overline p\lor b)$ enforce those requirements. When $a=b=1$, the clause $(p\lor\overline a\lor\overline b)$ forces $p=1$.

In the gate rules, $u$ and $v$ are the inputs and $z$ is the output. An input is either an original variable or the output variable of a gate inside this one.

| Required output | Clauses to include |
| :- | :- |
| AND, $z=u\land v$ | $(\overline z\lor u)$, $(\overline z\lor v)$, $(z\lor\overline u\lor\overline v)$ |
| OR, $z=u\lor v$ | $(z\lor\overline u)$, $(z\lor\overline v)$, $(\overline z\lor u\lor v)$ |
| NOT, $z=\overline u$ | $(z\lor u)$, $(\overline z\lor\overline u)$ |

For OR, either true input forces $z=1$ by the first two clauses. The third clause requires a true input whenever $z=1$. For NOT, the first clause forces $z=1$ when $u=0$. The second forces $z=0$ when $u=1$. Together with the AND argument, these rules allow exactly the correct output for each gate.

The **root** is the output of the whole formula. Add a clause containing just that output to force it to 1. To get exactly three literal occurrences per clause, repeat a literal in any shorter clause. Repeating a literal leaves the truth value of the OR unchanged. If the input is just $a$, there are no gates and $a$ is the root. The output is $(a\lor a\lor a)$.

:::example Encoding $(a\land b)\lor c$ {#cx2-encode-example}
**Given.** The formula $(a\land b)\lor c$ on variables $a$, $b$ and $c$.

**Find.** A 3CNF formula that has a satisfying assignment exactly when the given formula does.

**Method.** Name the gate outputs, enforce the gate rules and the root value, then pad the short clauses.

1. **Name the AND output $p$.** Its inputs are $a$ and $b$. The clauses are $(\overline p\lor a)$, $(\overline p\lor b)$ and $(p\lor\overline a\lor\overline b)$.
2. **Name the OR output $r$.** Its inputs are $p$ and $c$. The clauses are $(r\lor\overline p)$, $(r\lor\overline c)$ and $(\overline r\lor p\lor c)$.
3. **Force the root.** The OR gives the value of the whole formula, so add the single-literal clause $(r)$.
4. **Pad.** Repeat the last literal in each two-literal clause. Write the root clause as $(r\lor r\lor r)$.

**Check.** Set $a=b=0$ and $c=1$. The original formula evaluates to $(0\land 0)\lor 1=1$. In the padded formula the first two clauses hold by $\overline p$ with $p=0$. The third holds by $\overline a$, the next two by $r=1$, the sixth by $c$, and the root clause by $r$. This tests that the encoding allows $c$ alone to make the OR true.

**Answer.** The **3CNF formula** is

$$
\begin{aligned}
&(\overline p\lor a\lor a)\land(\overline p\lor b\lor b)
 \land(p\lor\overline a\lor\overline b)\\
{}\land{}&(r\lor\overline p\lor\overline p)\land(r\lor\overline c\lor\overline c)
 \land(\overline r\lor p\lor c)\land(r\lor r\lor r).
\end{aligned}
$$
:::

:::steps Reducing SAT to 3SAT {#cx2-sat-to-3sat-steps}
1. **Read the input as a formula.** If the syntax is malformed, as in $a\land$ with its missing right input, output the fixed 3CNF $(z\lor z\lor z)\land(\overline z\lor\overline z\lor\overline z)$. It is unsatisfiable because it requires $z=1$ and $z=0$.
2. **Encode gates from the inside out.** For each operator occurrence, give its output a fresh variable and add its row of gate clauses. The inside gates already have names when an outside gate needs their outputs as inputs.
3. **Force the root to 1.** Add the clause containing just the root.
4. **Pad the short clauses.** Repeat the last literal until each clause has three literal occurrences, then output their conjunction.
:::

**From SAT to 3SAT.** Start with a satisfying assignment of the original variables. Evaluate the gates from the inside out and assign each new variable that gate's value. The gate clauses then hold, and so does the root clause because the formula evaluates to 1.

**From 3SAT to SAT.** Take a satisfying assignment of the output clauses and keep its values for the original variables. At an innermost gate, the clauses force the output to agree with its inputs. Applying the same argument outward forces the root to agree with the original formula's value. The root clause forces that value to 1.

For a formula with $g$ gates, the table gives at most three clauses per gate. The root adds one clause, giving at most $3g+1$ clauses and $3(3g+1)$ literal occurrences after padding. Parsing the formula, assigning fresh names and writing these clauses take polynomial time. Thus $SAT \le_p 3SAT$. The assignment verifier also works on 3CNF, so $3SAT \in NP$. Together with SAT's NP-hardness and Theorem 2, this makes 3SAT NP-complete.

### Splitting a Clause That Is Already in CNF {#cx2-split-clause}

If you already have a long clause, you can split it directly. For a clause with four literals $l_1$, $l_2$, $l_3$ and $l_4$, introduce one fresh variable $z$.

$$
(l_1 \lor l_2 \lor l_3 \lor l_4) \quad \longrightarrow \quad (l_1 \lor l_2 \lor z) \land (\overline{z} \lor l_3 \lor l_4)
$$

1. **If the old clause is 1**, some $l_i$ is 1. If it is $l_1$ or $l_2$, set $z = 0$: the first new clause holds by that literal, the second by $\overline{z} = 1$. If it is $l_3$ or $l_4$, set $z = 1$: the first holds by $z$, the second by that literal.
2. **If the old clause is 0**, all four literals are 0. Then the first new clause needs $z = 1$ and the second needs $\overline{z} = 1$, that is $z = 0$. No value of $z$ does both, so the new pair is 0.

For any fixed values of the original literals, the new pair has a satisfying choice of $z$ exactly when the old clause is true.

## 3SAT Reduces to Clique {slides:CX2-12} {#cx2-sat-to-clique}

A clique is a graph problem and 3SAT is a logic problem, yet they are the same problem in disguise. In a satisfying assignment, you pick one true literal from each clause, and these picks must never contradict each other. "Picks that never contradict each other" is exactly "vertices that are all joined".

:::keyidea The clause graph
Make one vertex per literal of each clause, and join two vertices when they lie in different clauses and do not contradict each other. Then choosing one true literal per clause is the same as choosing a clique with one vertex per clause.
:::

[Slide CX2-12](#slide:CX2-12) recalls $Clique = \{\langle G, k \rangle \mid G \text{ has a complete graph of size} \ge k\}$, already shown to be in NP on [CX1-16](#cx1-clique-certificate), with the verifier of part 28 and its step 0. It shows $3SAT \le_p Clique$ by this function $f$:

- **Input:** $\phi = (l_{11} \lor l_{12} \lor l_{13}) \land (l_{21} \lor l_{22} \lor l_{23}) \land \dots \land (l_{m1} \lor l_{m2} \lor l_{m3})$, a 3CNF formula with $m$ clauses. $l_{ij}$ is the $j$th literal of clause $i$.
- **Vertices:** $V = \{v_{ij} \mid 1 \le i \le m, 1 \le j \le 3\}$, one vertex for each literal place. The slide writes $V_{ij}$; these notes write $v_{ij}$ so that $V$ stays the set.
- **Edges:** $v_{ij}$ and $v_{i'j'}$ are joined when $i \ne i'$, the two literals lie in different clauses, and $l_{ij}$ is not the negation of $l_{i'j'}$.
- **Output:** $\langle G, k \rangle$ with $k = m$.

The slide prints the edge condition as $l_{ij} \ne l_{i'j'}$, with no negation bar. Taken literally that would join $x_1$ to $\overline{x_1}$ and refuse to join $x_3$ to $x_3$, the opposite of what the proof needs. The intended condition is "$l_{ij}$ is not the negation of $l_{i'j'}$", which these notes follow. The function $f$ runs in polynomial time: $3m$ vertices and at most $3m \times 3m$ pairs to test.

### The Example of CX2-13, and Why It Works {slides:CX2-13} {pin:cx2-clause-graph} {#cx2-sat-clique-proof}

[Slide CX2-13](#slide:CX2-13), headed "Proof of Correctness", gives the formula

$$
\phi = (x_1 \lor \overline{x_2} \lor x_3) \land (\overline{x_1} \lor x_3 \lor \overline{x_4}) \land (x_2 \lor \overline{x_3} \lor x_4)
$$

with $m = 3$ clauses, so $k = 3$. Its literals, read from the image (the bars are lost in the slide's text), name the vertices:

| Clause $i$ | $v_{i1}$ | $v_{i2}$ | $v_{i3}$ |
| :- | :- | :- | :- |
| 1 | $x_1$ | $\overline{x_2}$ | $x_3$ |
| 2 | $\overline{x_1}$ | $x_3$ | $\overline{x_4}$ |
| 3 | $x_2$ | $\overline{x_3}$ | $x_4$ |

**Given.** The clause table above and the edge rule of CX2-12.

**Find.** The number of edges of $G$.

**Method.** Two clauses give $3 \times 3 = 9$ pairs; remove the pairs of complementary literals.

1. **Clauses 1 and 2.** Complementary pairs: $x_1$ and $\overline{x_1}$. That is 1, so $9 - 1 = \mathbf{8}$ edges.
2. **Clauses 1 and 3.** Complementary pairs: $\overline{x_2}$ and $x_2$; $x_3$ and $\overline{x_3}$. That is 2, so $9 - 2 = \mathbf{7}$ edges.
3. **Clauses 2 and 3.** Complementary pairs: $x_3$ and $\overline{x_3}$; $\overline{x_4}$ and $x_4$. That is 2, so $9 - 2 = \mathbf{7}$ edges.
4. **Total.** $8 + 7 + 7 = \mathbf{22}$ edges on $9$ vertices.

**Check.** Count from the other side: there are $9 \times 6 / 2 = 54 / 2 = 27$ pairs of vertices in different clauses, and $1 + 2 + 2 = 5$ complementary pairs among them, so $27 - 5 = 22$.

{{fig:cx2-clause-graph}} draws the graph with the clique for the all-zero assignment.

:::diagram cx2-clause-graph
The clause graph of the CX2-13 formula: three groups of three vertices, 22 edges, and in green the clique $v_{12}$, $v_{21}$, $v_{32}$ given by the assignment with every variable 0.
:::

:::explain
Each group of three vertices is one clause, labelled with its literals. Vertices of the same group have no edge between them. The 22 edges include the three green sides of the highlighted triangle and $22-3=19$ grey edges. The triangle joins $\overline{x_2}$ in clause 1, $\overline{x_1}$ in clause 2 and $\overline{x_3}$ in clause 3. Find the vertex of clause 2 that has no edge to $x_1$ in clause 1, and say which rule removes it.
:::

**From an assignment to a clique.** The slide argues: if $\phi$ is satisfiable, a truth assignment gives the value 1 to at least one literal per clause. **This set of 1 literals from every clause gives a complete graph**, and since there are $m$ clauses, a complete graph of size $m$.

1. **The assignment.** Take every variable 0. Clause 1 has $\overline{x_2} = 1$, clause 2 has $\overline{x_1} = 1$ (and $\overline{x_4} = 1$), clause 3 has $\overline{x_3} = 1$.
2. **One pick per clause.** $v_{12}$ ($\overline{x_2}$), $v_{21}$ ($\overline{x_1}$), $v_{32}$ ($\overline{x_3}$).
3. **They are joined.** The three are in different clauses. Two true literals can never be complementary, because a literal and its negation cannot both be 1. Follow the [three green edges](#fig:cx2-clause-graph): $\overline{x_2}$ with $\overline{x_1}$, $\overline{x_2}$ with $\overline{x_3}$, and $\overline{x_1}$ with $\overline{x_3}$.
4. **So** $\{v_{12}, v_{21}, v_{32}\}$ is a clique of size $3 = m$, and $\langle G, 3 \rangle \in Clique$.

**From a clique to an assignment.** The slide proves only the direction above; "if and only if" needs this one too (an addition).

1. Vertices of the same clause are never joined, so a clique of size $m$ has exactly one vertex in each of the $m$ clauses.
2. Its literals are pairwise joined, so no two are complementary. So it is possible to set each of them to 1 at once: for a literal $x_i$ set $x_i = 1$, for $\overline{x_i}$ set $x_i = 0$. Give every other variable any value.
3. Each clause then has its chosen literal equal to 1, so every clause is 1 and $\phi$ is satisfied.

For example, $\{v_{11}, v_{22}, v_{33}\}$, with literals $x_1$, $x_3$, $x_4$, is a clique: no two are complementary. Setting $x_1 = 1$, $x_3 = 1$, $x_4 = 1$ and $x_2 = 0$ makes clause 1 true by $x_1$, clause 2 by $x_3$ and clause 3 by $x_4$.

**Check.** A search over all 16 assignments finds 10 that satisfy $\phi$, and a search over all triples of vertices finds 13 cliques of size 3. Every one of those cliques gives a satisfying assignment by the rule above, and the formula is satisfiable, as $\langle G, 3 \rangle \in Clique$ requires.

So $\phi \in 3SAT \iff \langle G, m \rangle \in Clique$, and $3SAT \le_p Clique$. 3SAT is NP-complete and Clique is in NP, so by Theorem 2, **Clique is NP-complete**.

:::widget sat-clique preset=cx2-13 assign=0000
Change the bits of the assignment one at a time and watch which clique appears. Then set 0100 and find the clause that no vertex can cover.
:::

:::pitfall Mistakes with the clause graph
- **Joining vertices of the same clause.** It is tempting because they look like "true literals" too. But then a clique could take two literals from one clause and none from another. A clique of size $m$ would no longer give one true literal per clause.
- **Reading the slide's edge rule literally.** "$l_{ij} \ne l_{i'j'}$" would join $x_1$ in clause 1 to $\overline{x_1}$ in clause 2. A clique could then pick both, and no assignment makes both true.
- **Reducing in the wrong direction.** To show Clique is NP-hard, the reduction goes from the known problem, 3SAT, to Clique. Reducing Clique to 3SAT shows only that Clique is no harder than 3SAT.
:::

## Independent Set {slides:CX2-14} {#cx2-ind-set}

A clique is a group where everyone is joined; an independent set is a group where nobody is joined. Swapping edges and non-edges turns one into the other.

An **independent set** in $G$ is a set of vertices with no edge between any two of them. [Slide CX2-14](#slide:CX2-14) defines $Ind\ Set = \{\langle G, k \rangle \mid G \text{ has an independent set of size} \ge k\}$ and shows $Clique \le_p Ind\ Set$ by $\langle G, k \rangle \mapsto \langle G', k' \rangle$, where

- $V(G') = V(G)$, the same vertices;
- $E(G') = \{\{u, v\} \mid \{u, v\} \notin E(G)\}$, every pair that is not an edge of $G$, the **complement graph**;
- $k' = k$.

A set $S$ is a clique in $G$ exactly when every pair of $S$ is an edge of $G$. That happens exactly when no pair of $S$ is an edge of $G'$, that is, when $S$ is independent in $G'$. Building $G'$ means testing each of the at most $m^2$ pairs of $m$ vertices, so $f$ runs in polynomial time. The slide concludes: **Hence, Ind Set is NP-hard.** It adds that Ind Set can easily be shown to be in NP, so Ind Set is NP-complete as well. The certificate is the set, and the verifier checks that no pair of it is an edge.

For example, take $G$ with vertices $1, 2, 3, 4$ and edges $\{1,2\}$, $\{1,3\}$, $\{2,3\}$, $\{3,4\}$. Of the $4 \times 3 / 2$ pairs, that is $12 / 2 = 6$ pairs, 4 are edges, so $G'$ has $6 - 4 = 2$ edges: $\{1,4\}$ and $\{2,4\}$. The clique $\{1, 2, 3\}$ of $G$ has no edge in $G'$, so it is an independent set of size 3 in $G'$. {{fig:cx2-complement-graph}} draws both graphs.

:::diagram cx2-complement-graph
Clique to independent set: the graph $G$ with the clique $\{1, 2, 3\}$ in green, and its complement $G'$, where the same three vertices form an independent set.
:::

:::explain
The left graph is $G$ and the right one is its complement $G'$, on the same four vertices. Every pair of vertices is an edge in exactly one of the two. The green vertices are $1$, $2$ and $3$ in both: joined to each other on the left, not joined at all on the right. Find the two edges of $G'$ and check that both end at vertex 4.
:::

## Relationship between Complexity Classes {slides:CX2-15} {#cx2-classes}

The chapter can now place every class in one picture. [Slide CX2-15](#slide:CX2-15) has no text besides its title; {{fig:cx2-class-picture}} redraws it.

:::diagram cx2-class-picture
The relationship of CX2-15: P inside NP, NP-hard overlapping NP, and NP-complete as the overlap of NP and NP-hard, drawn as if P and NP were different.
:::

:::explain
The left circle is NP, with P as a small circle inside it. The right circle is NP-hard. Their overlap is NP-complete: problems that are in NP and NP-hard, such as SAT, 3SAT, Clique and Ind Set. The part of NP-hard outside NP holds problems at least as hard as NP that are not in NP themselves. Find the region where $A_{TM}$ of part 25 would go, given that it is NP-hard but undecidable.
:::

The picture shows P apart from NP-complete. By Theorem 1 that is right only if P $\ne$ NP: if P = NP, every NP-complete problem would be in P. The slide draws the picture that most researchers expect, and it is not proved. $A_{TM}$ is NP-hard because any $L \in NP$ reduces to it by $x \mapsto \langle M_L, x \rangle$, where $M_L$ is a decider for $L$; that is an addition.

{{fig:cx2-reduction-map}} collects the chain of reductions of this chapter.

:::diagram cx2-reduction-map
The chain of NP-completeness proofs: every NP problem reduces to SAT (Cook Levin), then $SAT \le_p 3SAT \le_p Clique \le_p Ind\ Set$, each step by a slide of CX2.
:::

:::explain
Read the boxes from left to right. Each arrow is a polynomial time reduction, labelled with the slide that gives it. The first box, all of NP, reaches SAT by the Cook Levin theorem. By Theorem 2, each box to the right of SAT is NP-hard because an arrow enters it. Find the arrow that builds the clause graph.
:::

## Questions on NP-Completeness {slides:CX2-13} {#cx2-questions}

These questions use reductions, the clause graph and the theorems of this chapter.

:::question Evaluating a formula {#cx2-q-evaluate}
For $\phi = (x_1 \lor \overline{x_2}) \land (\overline{x_3} \lor \overline{x_1}) \land (\overline{x_2} \lor x_4)$ of CX2-9:

- **(a)** Evaluate $\phi$ under $x_1 = 1$, $x_2 = 0$, $x_3 = 1$, $x_4 = 0$.
- **(b)** Find a satisfying assignment with $x_1 = 0$.
:::

:::solution
**Given.** $\phi$ above; (a) the assignment $1, 0, 1, 0$ for $x_1, x_2, x_3, x_4$; (b) the condition $x_1 = 0$.

**Find.** (a) $\phi(\tau)$. (b) A satisfying assignment with $x_1 = 0$.

**Method.** Evaluate each bracket, then the AND; for (b), make each bracket true in turn.

**(a)**

1. **First bracket.** $\overline{x_2} = 1$, so $x_1 \lor \overline{x_2} = 1 \lor 1 = \mathbf{1}$.
2. **Second bracket.** $\overline{x_3} = 0$ and $\overline{x_1} = 0$, so $0 \lor 0 = \mathbf{0}$.
3. **Third bracket.** $\overline{x_2} = 1$, so $1 \lor 0 = \mathbf{1}$.
4. **The AND.** $1 \land 0 \land 1 = \mathbf{0}$.

**(b)**

1. **First bracket.** With $x_1 = 0$, it needs $\overline{x_2} = 1$, so $x_2 = 0$.
2. **Second bracket.** $\overline{x_1} = 1$, so it is true whatever $x_3$ is; take $x_3 = 0$.
3. **Third bracket.** $\overline{x_2} = 1$ by step 1, so it is true whatever $x_4$ is; take $x_4 = 0$.

So $x_1 = x_2 = x_3 = x_4 = 0$: the brackets are $0 \lor 1 = 1$, $1 \lor 1 = 1$, $1 \lor 0 = 1$, and $1 \land 1 \land 1 = 1$.

**Check.**

- (a) The second bracket says "not both $x_1$ and $x_3$", and $\tau$ sets both to 1, so it must fail.
- (b) The first bracket forces $x_2 = 0$ once $x_1 = 0$; any $x_2 = 1$ would make it $0 \lor 0 = 0$.

**Answer.** (a) $\phi = \mathbf{0}$, because the second bracket is 0. (b) $x_1 = x_2 = x_3 = x_4 = 0$ satisfies $\phi$.
:::

:::question Encoding a formula with NOT {#cx2-q-split}
Convert $\overline{(a\lor b)}\land a$ to 3CNF by giving each gate its own variable. Use the output clauses to decide whether the formula is satisfiable.
:::

:::solution
**Given.** $\overline{(a\lor b)}\land a$ on variables $a$ and $b$.

**Find.** A 3CNF encoding and its satisfiability.

**Method.** Make each gate's output agree with its inputs by adding clauses. Force the root true, then repeat literals in short clauses.

1. **Encode OR with output $p$.** When $a=1$ or $b=1$, $(p\lor\overline a)$ or $(p\lor\overline b)$ forces $p=1$. The clause $(\overline p\lor a\lor b)$ makes $p=1$ require a true input.
2. **Encode NOT with output $q$.** The clause $(q\lor p)$ forces $q=1$ when $p=0$. The clause $(\overline q\lor\overline p)$ forces $q=0$ when $p=1$.
3. **Encode AND with output $r$.** The clauses $(\overline r\lor q)$ and $(\overline r\lor a)$ require both inputs to be true when $r=1$. The clause $(r\lor\overline q\lor\overline a)$ forces $r=1$ when both inputs are true.
4. **Force and pad the output.** Add $(r)$ and repeat the last literal in each clause shorter than three. In gate order, the resulting conjunction is

$$
\begin{aligned}
& (p\lor\overline a\lor\overline a)\land(p\lor\overline b\lor\overline b)
\land(\overline p\lor a\lor b)\\
{}\land{}& (q\lor p\lor p)\land(\overline q\lor\overline p\lor\overline p)\\
{}\land{}& (\overline r\lor q\lor q)\land(\overline r\lor a\lor a)
\land(r\lor\overline q\lor\overline a)\land(r\lor r\lor r).
\end{aligned}
$$

The root clause forces $r=1$. The AND clauses then force $q=a=1$. With $a=1$ the first OR clause forces $p=1$, so the second NOT clause is false.

**Check.** Evaluate the original formula by cases. With $a=0$ its final AND has a false input. With $a=1$, the OR is true for either value of $b$, so the NOT is false.

**Answer.** The padded conjunction has $3+2+3+1=9$ clauses and is **unsatisfiable**.
:::

:::question Building a clause graph {#cx2-q-build-graph}
- **(a)** Build the clause graph of $\phi_1 = (x_1 \lor x_2 \lor \overline{x_3}) \land (\overline{x_1} \lor \overline{x_2} \lor x_3)$, count its edges, find a clique of size 2 and read an assignment from it.
- **(b)** Build the clause graph of $\phi_2 = (x_1 \lor x_1 \lor x_1) \land (\overline{x_1} \lor \overline{x_1} \lor \overline{x_1})$ and explain what it shows.
:::

:::solution
**Given.** $\phi_1$ and $\phi_2$, each with $m = 2$ clauses, so $k = 2$. The edge rule: different clauses, not complementary.

**Find.** (a) The edges, a 2-clique and its assignment. (b) The graph of $\phi_2$ and its meaning.

**Method.** List the $3 \times 3 = 9$ cross pairs and remove the complementary ones.

**(a) $\phi_1$.** The vertices: $v_{11} = x_1$, $v_{12} = x_2$, $v_{13} = \overline{x_3}$, $v_{21} = \overline{x_1}$, $v_{22} = \overline{x_2}$, $v_{23} = x_3$.

1. **Complementary pairs.** $x_1$ and $\overline{x_1}$; $x_2$ and $\overline{x_2}$; $\overline{x_3}$ and $x_3$. That is 3.
2. **Edges.** $9 - 3 = \mathbf{6}$.
3. **A clique.** $v_{11}$ ($x_1$) and $v_{23}$ ($x_3$) are in different clauses and not complementary, so they are joined: a clique of size 2.
4. **The assignment.** $x_1 = 1$, $x_3 = 1$, and $x_2 = 0$. Clause 1: $x_1 = 1$. Clause 2: $x_3 = 1$. Both true.

**(b) $\phi_2$.** Every vertex of clause 1 is $x_1$ and every vertex of clause 2 is $\overline{x_1}$, so all 9 cross pairs are complementary: $9 - 9 = 0$ edges. A clique of size 2 needs one edge, so $\langle G, 2 \rangle \notin Clique$. That matches $\phi_2$: it asks for $x_1 = 1$ and $x_1 = 0$ at once, so it is unsatisfiable.

**Check.** (a) Evaluate $\phi_1$ under $1, 0, 1$: clause 1 is $1 \lor 0 \lor 0 = 1$ and clause 2 is $0 \lor 1 \lor 1 = 1$. (b) Try both values: $x_1 = 1$ makes clause 2 $0 \lor 0 \lor 0 = 0$; $x_1 = 0$ makes clause 1 $0$.

**Answer.** (a) **6** edges; the clique $\{v_{11}, v_{23}\}$ gives $x_1 = 1$, $x_3 = 1$, $x_2 = 0$, which satisfies $\phi_1$. (b) **No edges**, so no clique of size 2, matching that $\phi_2$ is unsatisfiable.
:::

:::question Reading an assignment from a clique {#cx2-q-read-clique}
Use the [clause graph of CX2-13](#fig:cx2-clause-graph) to answer these questions.

- **(a)** Is $\{v_{13}, v_{22}, v_{31}\}$ a clique? If so, give the assignment it yields and check it.
- **(b)** Is $\{v_{11}, v_{21}, v_{31}\}$ a clique?
:::

:::solution
**Given.** The clause table of CX2-13: $v_{13} = x_3$, $v_{22} = x_3$, $v_{31} = x_2$, $v_{11} = x_1$, $v_{21} = \overline{x_1}$. The edge rule.

**Find.** (a) Whether the first set is a clique, and its assignment. (b) Whether the second set is.

**Method.** Test the 3 pairs of each set for "different clauses and not complementary".

**(a)**

1. $v_{13}$, $v_{22}$: clauses 1 and 2; $x_3$ and $x_3$ are equal, not complementary. Joined.
2. $v_{13}$, $v_{31}$: clauses 1 and 3; $x_3$ and $x_2$. Joined.
3. $v_{22}$, $v_{31}$: clauses 2 and 3; $x_3$ and $x_2$. Joined.

A clique of size 3. Its assignment: $x_3 = 1$, $x_2 = 1$, and say $x_1 = 0$, $x_4 = 0$. Clause 1 is true by $x_3$, clause 2 by $x_3$, clause 3 by $x_2$.

**(b)** $v_{11}$ is $x_1$ and $v_{21}$ is $\overline{x_1}$: complementary, so not joined. **Not a clique**, and indeed no assignment makes $x_1$ and $\overline{x_1}$ both true.

**Check.** (a) Evaluate the whole formula under $x_1 = 0$, $x_2 = 1$, $x_3 = 1$, $x_4 = 0$: clause 1 $0 \lor 0 \lor 1 = 1$, clause 2 $1 \lor 1 \lor 1 = 1$, clause 3 $1 \lor 0 \lor 0 = 1$. This is $0110$, one of the 10 satisfying assignments.

**Answer.** (a) **Yes**; it gives $x_2 = 1$, $x_3 = 1$ (others free), which satisfies $\phi$. (b) **No**: $v_{11}$ and $v_{21}$ are complementary.
:::

:::question Clique to independent set {#cx2-q-ind-set}
$G$ has vertices $1, 2, 3, 4, 5$ and edges $\{1,2\}$, $\{1,3\}$, $\{1,4\}$, $\{2,3\}$, $\{4,5\}$.

- **(a)** Build $G'$ for the reduction of CX2-14.
- **(b)** Use it to decide whether $G$ has a clique of size 3 and whether $G'$ has an independent set of size 3. Check that the answers agree.
:::

:::solution
**Given.** $G$ with 5 vertices and 5 edges, and $k = 3$.

**Find.** (a) $G'$. (b) A 3-clique of $G$ and a 3-independent set of $G'$.

**Method.** $G'$ has every pair that $G$ does not have; then a set is a clique in $G$ exactly when it is independent in $G'$.

**(a) $G'$.**

1. **All pairs.** $5 \times 4 = 20$ ordered pairs, so $20 / 2 = 10$ pairs.
2. **Edges of $G'$.** $10 - 5 = 5$ pairs: $\{1,5\}$, $\{2,4\}$, $\{2,5\}$, $\{3,4\}$, $\{3,5\}$.

**(b) The answers.**

1. **In $G$.** $\{1, 2, 3\}$: the pairs $\{1,2\}$, $\{1,3\}$, $\{2,3\}$ are all edges of $G$. A clique of size 3.
2. **In $G'$.** The same set: none of $\{1,2\}$, $\{1,3\}$, $\{2,3\}$ is in the list of (a). An independent set of size 3.
3. Both are yes, as $\langle G, 3 \rangle \in Clique \iff \langle G', 3 \rangle \in Ind\ Set$ requires.

**Check.** Every pair is in exactly one of $G$ and $G'$: $5 + 5 = 10$, the number of pairs.

**Answer.** (a) $E(G') = \{\{1,5\}, \{2,4\}, \{2,5\}, \{3,4\}, \{3,5\}\}$. (b) $\{1, 2, 3\}$ is a **clique of size 3** in $G$ and an **independent set of size 3** in $G'$.
:::

:::question Vertex cover is NP-complete {#cx2-q-vertex-cover}
A **vertex cover** of $G$ is a set $C$ of vertices that touches every edge. $VC = \{\langle G, k \rangle \mid G \text{ has a vertex cover of size} \le k\}$. Prove that $VC$ is NP-complete by reducing from Ind Set. Then test the reduction on the graph $G$ of the text's independent set example: vertices 1 to 4, edges $\{1,2\}$, $\{1,3\}$, $\{2,3\}$, $\{3,4\}$.
:::

:::solution
**Given.** Ind Set is NP-complete (CX2-14). A graph on $n$ vertices. The test graph with $n = 4$.

**Find.** A proof that $VC \in NP$, a reduction $Ind\ Set \le_p VC$, and a test of it.

**Method.** The steps card: membership in NP, then a reduction from the known problem, both directions, then Theorem 2.

1. **$VC \in NP$.** The certificate is the set $C$. The verifier checks $|C| \le k$ and, for each edge, that one of its ends is in $C$: one pass over the edges, polynomial time.
2. **The reduction.** $f(\langle G, k \rangle) = \langle G, n - k \rangle$, where $n$ is the number of vertices. It only subtracts, so it runs in polynomial time.
3. **Independent gives cover.** If $S$ is independent, no edge has both ends in $S$, so every edge has an end outside $S$. So $V - S$ is a vertex cover, of size $n - |S| \le n - k$ when $|S| \ge k$.
4. **Cover gives independent.** If $C$ is a vertex cover, no edge has both ends outside $C$, so $V - C$ is independent, of size $n - |C| \ge n - (n - k) = k$ when $|C| \le n - k$.
5. **Conclusion.** Steps 3 and 4 give $\langle G, k \rangle \in Ind\ Set \iff \langle G, n - k \rangle \in VC$. By Theorem 2 $VC$ is NP-hard, and with step 1 it is NP-complete.

**The test.** In the test graph, $\{1, 4\}$ is independent: $\{1, 4\}$ is not an edge. With $k = 2$, $f$ gives $n - k = 4 - 2 = 2$. Then $V - S = \{2, 3\}$ should cover every edge:

- $\{1,2\}$: contains 2. Covered.
- $\{1,3\}$: contains 3. Covered.
- $\{2,3\}$: contains both. Covered.
- $\{3,4\}$: contains 3. Covered.

**Check.** $|\{2, 3\}| = 2 \le 2$, as $\langle G, 2 \rangle \in VC$ requires, and removing $\{2, 3\}$ leaves $\{1, 4\}$, the independent set we started from.

**Answer.** $VC \in NP$ by checking a given cover, and $Ind\ Set \le_p VC$ by $\langle G, k \rangle \mapsto \langle G, n - k \rangle$, so **$VC$ is NP-complete**; on the test graph the independent set $\{1, 4\}$ gives the cover $\{2, 3\}$ of size 2.
:::

:::question If an NP-complete problem were fast {#cx2-q-consequence}
A classmate announces an algorithm that decides Ind Set in time $O(n^4)$. What would follow for SAT, and for P and NP?
:::

:::solution
**Answer.** SAT would be in P, and P would equal NP, by Theorem 1, because Ind Set is NP-complete.

**Why.**

1. Ind Set is NP-complete (CX2-14), and the classmate's algorithm puts it in P.
2. Theorem 1: an NP-complete problem is in P exactly when P = NP. So P = NP.
3. Directly for SAT: the chain $SAT \le_p 3SAT \le_p Clique \le_p Ind\ Set$ composes, by the lemma of CX2-6, into one polynomial time reduction $h$ from SAT to Ind Set.
4. A SAT decider: compute $h(\phi)$, then run the $O(n^4)$ algorithm on it. If $h$ takes $p(n)$ steps, its output has length at most $p(n)$, and the whole run takes at most $p(n) + c \cdot p(n)^4$ steps, a polynomial.

**Common wrong answer.** "It would only show Ind Set is easy, not SAT." The reductions carry the speed back along the chain: every problem that reduces to Ind Set becomes easy, and every NP problem does.
:::

:::question Which way should the reduction go? {#cx2-q-direction}
To show that a new problem $X$ is NP-hard, a classmate gives a polynomial time reduction $X \le_p SAT$. What does that show, and what should the reduction be?
:::

:::solution
**Answer.** $X \le_p SAT$ shows only that $X$ is no harder than SAT, which for an $X$ in NP is already known from the Cook Levin theorem. To show $X$ NP-hard, the reduction must go the other way: $SAT \le_p X$, or from any other NP-complete problem to $X$.

**Why.**

1. $A \le_p B$ means a fast solver for $B$ gives one for $A$. So $X \le_p SAT$ turns a SAT solver into an $X$ solver: a statement about how hard $X$ is at most.
2. NP-hardness of $X$ says every NP problem reduces to $X$. By Theorem 2 it is enough that one NP-hard problem reduces to $X$, which needs the arrow into $X$.
3. For example, $Composite$ of part 28 is in NP, so $Composite \le_p SAT$ by Cook Levin. That says nothing about whether $Composite$ is NP-hard. In fact it is in P, by a result from 2002 (an addition here), and it would be NP-hard only if P = NP.

**Common wrong answer.** "Any reduction between $X$ and SAT links them, so either direction proves $X$ is as hard as SAT." The direction is the whole content. The arrow points from the problem that is at most as hard to the one that is at least as hard.
:::

:::question Composing two reductions {#cx2-q-compose-time}
$f$ reduces $L_1$ to $L_2$ and runs in $n^2$ steps on inputs of length $n$. $g$ reduces $L_2$ to $L_3$ and runs in $m^3$ steps on inputs of length $m$.

- **(a)** Bound the number of steps of $h(x) = g(f(x))$ on an input of length $n$.
- **(b)** Compute the bound for $n = 10$.
:::

:::solution
**Given.** $f$ takes $n^2$ steps; $g$ takes $m^3$ steps on length $m$. A machine writes at most one output symbol per step.

**Find.** (a) A bound on the steps of $h$. (b) Its value at $n = 10$.

**Method.** Run $f$, bound the length of its output, then run $g$ on that output.

**(a)**

1. **Running $f$.** $n^2$ steps, so $f(x)$ has length at most $n^2$.
2. **Running $g$.** On an input of length at most $n^2$: at most $(n^2)^3 = n^6$ steps.
3. **Total.** At most $n^2 + n^6$ steps, a polynomial, so $h$ is a polynomial time reduction.

**(b)**

1. $10^2 = 100$.
2. $10^6 = 1000000$.
3. $100 + 1000000 = \mathbf{1000100}$.

**Check.** The second stage dominates: $n^6 / n^2 = n^4 = 10^4 = 10000$ times more steps than the first at $n = 10$, and $1000000 / 100 = 10000$.

**Answer.** (a) At most $n^2 + n^6$ steps. (b) At most **1000100** steps for $n = 10$.
:::

:::question Is it in NP, NP-hard, or both? {#cx2-q-classify}
Place each language in the picture of CX2-15 as "in NP only", "NP-complete" or "NP-hard only", and give the reason.

- **(a)** $3SAT$
- **(b)** the strings over $\{0,1\}$ of even length
- **(c)** $A_{TM}$
:::

:::solution
**Answer.** (a) NP-complete. (b) In P, so in NP; it is NP-hard only if P = NP. (c) NP-hard only: not in NP, because it is undecidable.

**Why.**

1. **(a)** $3SAT \in NP$ by the assignment certificate of CX2-11, and NP-hard by $SAT \le_p 3SAT$ and Theorem 2.
2. **(b)** A machine reads the input once and counts parity: $n + 1$ steps, so it is in P and in NP. If it were NP-hard, Theorem 1 would give P = NP, so placing it outside NP-complete is what the picture assumes.
3. **(c)** Every $L \in NP$ reduces to $A_{TM}$ by $x \mapsto \langle M_L, x \rangle$, with $M_L$ a decider for $L$; writing $\langle M_L, x \rangle$ takes polynomial time. So $A_{TM}$ is NP-hard. Every NP language is decidable, and $A_{TM}$ is not (part 25), so $A_{TM} \notin NP$.

**Common wrong answer.** "NP-hard means in NP and hard." NP-hard says nothing about membership in NP; $A_{TM}$ is NP-hard and not even decidable.
:::

## Quick Revision: NP-Completeness {slides:none} {#cx2-rev-np-complete}

:::recap Definitions and theorems {#cx2-rev-defs}
- $L_1 \le_p L_2$: a ==polynomial time== computable $f$ with $x \in L_1 \iff f(x) \in L_2$. [Reductions](#cx2-np-complete)
- NP-hard: ==every== $L' \in NP$ reduces to $L$. NP-complete: NP-hard ==and in NP==. [NP-hard](#cx2-np-hard)
- Theorem 1: an NP-complete $L$ is in P ==if and only if P = NP==. [Theorem 1](#cx2-theorem-1)
- Theorem 2: if $L_1 \le_p L_2$ and $L_1$ is NP-hard, then ==$L_2$ is NP-hard==; reductions compose: $h$ is ==$g \circ f$==. [Theorem 2](#cx2-theorem-2)
:::

:::recap The chain of CX2 {#cx2-rev-chain}
| Step | How | Where |
| :- | :- | :- |
| every NP problem $\le_p$ SAT | invoke the ==Cook-Levin theorem== | [SAT](#cx2-sat) |
| SAT $\le_p$ 3SAT | ==one fresh variable per gate==, clauses enforcing the gates and the root, then padding | [SAT to 3SAT](#cx2-gate-encoding) |
| 3SAT $\le_p$ Clique | clause graph, edges between ==different clauses, not complementary==, $k = m$ | [3SAT to Clique](#cx2-sat-to-clique) |
| Clique $\le_p$ Ind Set | the ==complement graph==, $k' = k$ | [Ind Set](#cx2-ind-set) |
:::

:::recap The CX2-13 example {#cx2-rev-example}
- The clause graph has ==9== vertices and ==22== edges; $k$ is ==$3$==. [The example](#cx2-sat-clique-proof)
- All variables 0 gives the clique $v_{12}$, $v_{21}$, ==$v_{32}$==. [The highlighted triangle](#fig:cx2-clause-graph)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| polynomial time reduces | polynomial time reduction; polynomial time reductions | #cx2-np-complete | $L_1 \le_p L_2$: a polynomial time computable $f$ with $x \in L_1$ exactly when $f(x) \in L_2$. |
| NP-hard | NP hard | #cx2-np-hard | A language to which every language in NP reduces in polynomial time; it need not be in NP. |
| NP-complete | NP complete | #cx2-np-hard | A language that is NP-hard and in NP. |
| Boolean formula | Boolean formulas; formula | #cx2-formulas | A formula built from Boolean variables with AND, OR and NOT. |
| truth assignment | assignment | #cx2-formulas | A choice of 0 or 1 for each Boolean variable. |
| satisfiable | satisfiability | #cx2-formulas | A formula is satisfiable when some truth assignment makes it 1. |
| SAT | | #cx2-sat | The language of satisfiable Boolean formulas. Its NP-completeness comes from the Cook-Levin theorem. |
| literal | literals | #cx2-3cnf | A variable or its negation, such as $x_1$ or its barred form. |
| clause | clauses | #cx2-3cnf | An OR of literals. |
| 3CNF formula | 3CNF; 3 CNF | #cx2-3cnf | An AND of clauses with 3 literals each. |
| 3SAT | | #cx2-3cnf | The language of satisfiable 3CNF formulas. SAT reduces to it by encoding gate outputs in clauses and forcing the root true. |
| Tseitin encoding | | #cx2-gate-encoding | Give each gate a fresh output variable and enforce its operation with clauses. Forcing the root true preserves satisfiability. |
| clause graph | | #cx2-sat-to-clique | The graph of the 3SAT to Clique reduction: one vertex per literal place, edges between non-contradicting literals of different clauses. |
| independent set | independent sets; Ind Set | #cx2-ind-set | A set of vertices with no edge between any two of them. |
| complement graph | | #cx2-ind-set | The graph on the same vertices whose edges are exactly the pairs that are not edges of the original. |
| vertex cover | | #cx2-questions | A set of vertices that touches every edge of a graph. |
:::
