# Time and Space Complexity, P, NP and co-NP {slides:CX1-1} {#cx1-time-and-space-complexity-p-np-and-co-np}

The parts on decidability asked whether a machine can solve a problem at all. A decider that needs a billion years on a short input is no use in practice, though. This chapter starts complexity theory. It measures how many steps and how much tape a Turing machine (TM) needs, and groups problems by those costs into classes.

{slides:CX1-2}

[Slide CX1-2](#slide:CX1-2) lists the plan. It starts with the limits of decidability and the time and space complexity of TMs. Then come the deterministic and nondeterministic complexity classes, and last the classes P and NP (nondeterministic polynomial time).

## From Possible to Efficient {slides:CX1-3} {#cx1-possible-efficient}

Sorting a list of a thousand numbers takes a computer far less than a second. Trying every order of the thousand numbers would take longer than the age of the universe. Both methods decide the same problem, so decidability alone cannot tell them apart.

[Slide CX1-3](#slide:CX1-3) puts the two questions side by side. In **computability theory** we ask: is it possible to solve problem $L$? In **complexity theory** we ask: is it possible to solve problem $L$ efficiently? The decidability parts of this page asked the first question. From here on, only decidable problems are studied, and the question is how much they cost.

### Counting Steps {slides:CX1-4} {#cx1-steps}

To say "efficiently" we need a unit of cost. [Slide CX1-4](#slide:CX1-4) writes: **A step of a Turing machine is one event where the TM takes a transition.** One step reads a symbol, writes one, moves the head and changes state. In [part 21](#tm2-configurations) one step turned one configuration into the next.

The slide notes two things. Running a TM on different inputs might take a different number of steps. And the number of steps is sensitive to the length of the input. A longer input usually takes more steps, because the machine has to read it. So the slide asks how to come up with a consistent measure of a machine's running time. The answer, on the next slide, is to measure the steps as a function of the input length.

## Running Time of a Turing Machine {slides:CX1-5} {#cx1-running-time}

One number per input is too much information: there are $2^n$ binary inputs of length $n$. One number per length is what we want. For each length we take the slowest input, so that the number is a promise for every input of that length.

[Slide CX1-5](#slide:CX1-5) writes:

**The time complexity of a TM M is a function (typically denoted f (n)) that measures the worst-case number of steps M takes on any input of length n.**
 Here $n$ is the length of the input. **Worst-case** means the largest number of steps over all inputs of that length. The slide adds that if $M$ loops on some input of length $k$, then $f(k) = \infty$: no finite number bounds that length. So only machines that halt on every input, deciders, have a finite time complexity.

The slide then claims: **TM has time complexity f (n) = n + 1.** Any input of length $n$ of the form $01010\dots$ halts after $n + 1$ steps, and some inputs may take less time, but time complexity considers the worst case. The slide draws no machine. Here is one that fits its claim, an addition of these notes: a TM that checks whether its input alternates $0101\dots$, starting with 0.

{{fig:cx1-alt-machine}} draws the machine.

:::diagram cx1-alt-machine
A machine with time complexity $n + 1$ (an addition; CX1-5 draws none): it accepts the strings $0101\dots$ that alternate and start with 0, and rejects at the first symbol out of place.
:::

:::explain
Start at state $q_0$, which expects a 0; state $q_1$ expects a 1. Each green edge reads the expected symbol and moves right, so on $01010$ the head walks once over the input. The edges to $q_A$ fire on the blank after the input. Any symbol that is not the expected one has no edge, so it goes to $q_R$ at once. Find the step at which the machine stops on $011$.
:::

On an input that alternates correctly, the machine takes one step per input symbol. It takes one more step to read the blank after the input: $n + 1$ steps in all. On any other input it stops at the first wrong symbol, earlier.

**Given.** The machine of the figure: $\delta(q_0, 0) = (q_1, 0, R)$, $\delta(q_1, 1) = (q_0, 1, R)$, $\delta(q_0, \sqcup) = \delta(q_1, \sqcup) = (q_A, \sqcup, R)$; every other pair goes to $q_R$, which counts as one step.

**Find.** The number of steps on every input of length 1, 2 and 3, and the time complexity for those lengths.

**Method.** Count one step per symbol read until the machine reaches $q_A$ or $q_R$; the time complexity of a length is the largest count among its inputs.

The first row: on $0$, step 1 is $q_0$ reading 0 and moving right, and step 2 is $q_1$ reading the blank and accepting. The second row: on $1$, $q_0$ reads 1, which it does not expect, and rejects at step 1.

| Length $n$ | Input | Where it stops | Steps |
| :- | :- | :- | :- |
| 1 | $0$ | blank, accept | $1 + 1 = 2$ |
| 1 | $1$ | first symbol, reject | $1$ |
| 2 | $00$ | second symbol, reject | $2$ |
| 2 | $01$ | blank, accept | $2 + 1 = 3$ |
| 2 | $10$ | first symbol, reject | $1$ |
| 2 | $11$ | first symbol, reject | $1$ |
| 3 | $010$ | blank, accept | $3 + 1 = 4$ |
| 3 | $011$ | third symbol, reject | $3$ |
| 3 | $000$, $001$ | second symbol, reject | $2$ |
| 3 | $100$, $101$, $110$, $111$ | first symbol, reject | $1$ |

The largest count for each length: $f(1) = \max(2, 1) = \mathbf{2}$, $f(2) = \max(2, 3, 1, 1) = \mathbf{3}$, and $f(3) = \max(4, 3, 2, 1) = \mathbf{4}$.

**Check.** The formula $f(n) = n + 1$ gives $1 + 1 = 2$, $2 + 1 = 3$ and $3 + 1 = 4$, the three maxima. In each length the maximum is reached by the alternating input $0$, $01$, $010$, which is the slide's "of the form $01010\dots$".

## Running Time, Space and O-Notation {slides:CX1-6} {#cx1-definitions}

An exact step count such as $3n^2 + 5n + 2$ depends on small details of how a machine is written. Two people who write the same algorithm get slightly different counts. What matters is how fast the count grows, and O-notation keeps only that.

**O-notation** (an addition: the slides use it without defining it). For functions $g$ and $t$ from natural numbers to natural numbers, $g(n) = O(t(n))$ means that there are constants $c > 0$ and $n_0$ such that $g(n) \le c \cdot t(n)$ for every $n \ge n_0$. In words: from some length on, $g$ is at most a constant times $t$. So $O$ ignores constant factors and the slower-growing terms.

For example, $3n^2 + 5n + 2 = O(n^2)$, with $c = 4$ and $n_0 = 6$:

1. **At $n = 6$.** $3 \times 36 + 5 \times 6 + 2 = 108 + 30 + 2 = 140$, and $4 \times 36 = 144$, so $140 \le 144$.
2. **For larger $n$.** $3n^2 + 5n + 2 \le 4n^2$ exactly when $5n + 2 \le n^2$. At $n = 6$, $5 \times 6 + 2 = 32 \le 36$, and from there $n^2$ grows faster than $5n + 2$, so the inequality stays true.
3. **Why $n_0$ is needed.** At $n = 5$, $3 \times 25 + 5 \times 5 + 2 = 75 + 25 + 2 = 102$, but $4 \times 25 = 100$, so the bound fails there. $O$ allows a few small lengths to break it.

[Slide CX1-6](#slide:CX1-6) gives the definitions for a deterministic TM $M$. The **running time** of $M$ is $t : \mathbb{N} \to \mathbb{N}$ if for every input $x \in \Sigma^*$, $M$ halts in at most $O(t(|x|))$ steps. The **space required** by $M$ is $s : \mathbb{N} \to \mathbb{N}$ if for every input $x$, $M$ uses at most $O(s(|x|))$ cells of its work tape. Here $\mathbb{N}$ is the set of natural numbers and $|x|$ the length of $x$. The slides used $f(n)$ for the exact worst-case count on CX1-5 and use $t(n)$ for a bound from here on. The letter $f$ comes back later for a different thing, a map between graphs.

The slide adds three remarks:

- **The 3-tape model.** The machine has a read-only input tape, a work tape and an output tape. These are [multitape machines](#tm3-multitape), as in the TM with output of part 26. Space counts only the work tape. So a machine can read a long input and still use little space. For example, one that counts the 1s of its input in binary needs only about $\log_2 n$ work cells for an input of length $n$.
- **A function of the input length.** Every resource is measured against $n = |x|$, never against the particular input.
- **O hides constants and lower terms.** For example, $3n^2 + 5n + 2$ steps is reported as running time $n^2$.

## Complexity Classes {slides:CX1-7} {#cx1-classes}

Once each machine has a running time, problems can be sorted by the cheapest machine that solves them. A **complexity class** is the set of all languages that some machine of a given kind decides within a given bound.

[Slide CX1-7](#slide:CX1-7) defines two for deterministic machines, for functions $t, s : \mathbb{N} \to \mathbb{N}$:

$$
TIME(t(n)) = \{ L \mid \exists \text{ a deterministic TM } M \text{ having running time } t(n) \text{ s.t. } L = L(M) \}
$$

$$
SPACE(s(n)) = \{ L \mid \exists \text{ a deterministic TM requiring } s(n) \text{ space s.t. } L = L(M) \}
$$

For example, the alternating language of CX1-5 is in $TIME(n)$: its machine runs in $n + 1$ steps, and $n + 1 = O(n)$ with $c = 2$ and $n_0 = 1$, because $n + 1 \le 2n$ once $n \ge 1$.

### Nondeterministic Machines {slides:CX1-8} {#cx1-nondeterministic}

A [nondeterministic TM](#tm3-ntm) has a tree of computations, one path per sequence of choices. So its time must bound every path, not just one.

[Slide CX1-8](#slide:CX1-8) writes, for a nondeterministic TM $N$: its **running time** is $t$ if for every input $x$, **every computation path in N halts in at most $O(t(|x|))$ steps**. Its **space** is $s$ if every computation path of $N$ uses at most $O(s(|x|))$ cells on its work tape. So the depth of the whole computation tree is bounded, and a path that would run forever is not allowed.

{slides:CX1-9}

[Slide CX1-9](#slide:CX1-9) defines the matching classes for a nondeterministic Turing machine (NDTM), the slides' short form:

$$
NTIME(t(n)) = \{ L \mid \exists \text{ an NDTM } N \text{ having running time } t(n) \text{ s.t. } L = L(N) \}
$$

$$
NSPACE(s(n)) = \{ L \mid \exists \text{ an NDTM } N \text{ using } s(n) \text{ space s.t. } L = L(N) \}
$$

{{fig:cx1-four-classes}} puts the four classes side by side.

:::diagram cx1-four-classes
The four complexity classes of CX1-7 and CX1-9: deterministic or nondeterministic machine, bounded in time or in work-tape space.
:::

:::explain
The rows are the kind of machine and the columns the resource that is bounded. The top row holds the deterministic classes of CX1-7, the bottom row the nondeterministic ones of CX1-9. In the bottom row the bound applies to every path of the computation tree, as the small tree in each cell shows. Find the cell for "a nondeterministic machine whose every path halts within $n^2$ steps".
:::

## The Classes P and NP {slides:CX1-10} {#cx1-p-and-np}

A running time of $n^2$ or $n^3$ grows slowly enough that doubling the input only multiplies the time by 4 or 8. A running time of $2^n$ doubles with every extra symbol. The line between the two is the line the course draws between efficient and inefficient.

:::keyidea P and NP in plain words
P holds the problems a machine can solve in polynomial time. NP holds the problems whose "yes" answers can be checked in polynomial time, when someone hands you a proof.
:::

[Slide CX1-10](#slide:CX1-10) defines the two classes:

$$
P = \bigcup_{k \ge 0} TIME(n^k) \qquad NP = \bigcup_{k \ge 0} NTIME(n^k)
$$

The sign $\bigcup_{k \ge 0}$ means the union over all $k = 0, 1, 2, \dots$. So $L$ is in P when some deterministic TM decides it in time $O(n^k)$ for some fixed $k$: in **polynomial time**. And $L$ is in NP when some nondeterministic TM decides it in polynomial time. For example, the alternating language is in $TIME(n^1)$, so it is in P. The letter $k$ here is an exponent; the slides also use $k$ for the size of a clique, below.

The slide adds:

**P is widely recognized as the class of problems having an efficient solution.**

Its examples are matrix multiplication, sorting an array, computing the minimum spanning tree (MST) and shortest paths. The slide also writes:

**NP is said to be the class of problems whose solutions can be verified efficiently.**

Its example is the Sudoku problem; the slide spells it "suduco". Given a filled grid, checking every row, column and box is quick, even though finding the filling may be hard. The slide says "widely recognized" and "is said to be": these are the usual readings of the definitions, not theorems.

Every problem in P is in NP: a deterministic TM is a nondeterministic TM that never has a choice, so $TIME(n^k) \subseteq NTIME(n^k)$ for every $k$, and so $P \subseteq NP$.

### Verifiers and Certificates {slides:CX1-11} {#cx1-verifiers}

NP was defined with a nondeterministic machine, which nobody can build. [Slide CX1-11](#slide:CX1-11) gives an equivalent definition with an ordinary deterministic machine and a hint.

The slide writes: **$L \in \Sigma^*$ is said to be in NP if ∃ constants $c > 0$ and $k \ge 0$ and a deterministic poly time TM V (also known as Verifier) s.t. ∀x ∈ Σ\*,**

$$
x \in L \iff \exists y \in \Sigma^*,\ |y| \le c\,n^k,\ V(x, y) = 1
$$

Here $n = |x|$. "$L \in \Sigma^*$" should read $L \subseteq \Sigma^*$, since $L$ is a set of strings; that is a slip on the slide.

- The **verifier** $V$ is a deterministic machine that runs in polynomial time and takes two strings: the input $x$ and a string $y$.
- The **certificate**, or proof, $y$ is a string whose length is at most a polynomial in $|x|$.

The condition has two directions. If $x \in L$, some short certificate makes $V$ say 1. If $x \notin L$, no certificate at all makes $V$ say 1: $V$ cannot be fooled.

{{fig:cx1-verifier}} draws a verifier.

:::diagram cx1-verifier
A verifier $V$ takes the input $x$ and a certificate $y$ of length at most $c\,n^k$, runs in polynomial time, and outputs 1 or 0.
:::

:::explain
Two arrows enter the box: the input $x$ and the certificate $y$. The box is a deterministic machine with a polynomial clock. The green output 1 means "this $y$ proves $x \in L$". Read the two notes under the box: for $x \in L$ some $y$ gives 1, and for $x \notin L$ every $y$ gives 0. Find the condition on the length of $y$.
:::

Why do the two definitions of NP agree? Here is a sketch, as an addition. A nondeterministic machine can guess $y$ one symbol at a time and then run $V$, so a verifier gives a nondeterministic TM. In the other direction, the certificate can be the list of choices that an accepting path of the nondeterministic TM makes. $V$ then replays that one path deterministically.

### Graph Isomorphism: Verifying a Certificate {slides:CX1-12} {#cx1-graph-isomorphism}

Two drawings can show the same network with the vertices renamed and moved around. Trying every renaming is a slow way to decide whether two graphs are the same up to renaming. Checking one renaming that someone gives you is quick.

[Slide CX1-12](#slide:CX1-12) defines it for graphs $G_1 = (V_1, E_1)$ and $G_2 = (V_2, E_2)$, with $V$ the vertices and $E$ the edges. $G_1 \cong G_2$, read "$G_1$ is isomorphic to $G_2$", if there exists a **bijective** function $f : V_1 \to V_2$ such that for all $u, v \in V_1$,

$$
(u, v) \in E_1 \iff (f(u), f(v)) \in E_2
$$

A function is bijective when it pairs every vertex of $V_1$ with exactly one vertex of $V_2$, and uses every vertex of $V_2$ exactly once. It is a one-to-one renaming. The condition says that the renaming keeps edges as edges and non-edges as non-edges.

{slides:CX1-13}

[Slide CX1-13](#slide:CX1-13) states the problem $GI = \{\langle G_1, G_2 \rangle \mid G_1 \text{ and } G_2 \text{ are graphs and } G_1 \cong G_2\}$ and gives the NP algorithm: on input $\langle G_1, G_2 \rangle$, the certificate is the function $f : V_1 \to V_2$.

{slides:CX1-14}

[Slide CX1-14](#slide:CX1-14) gives the verifier, on input $\langle G_1, G_2, f \rangle$:

:::steps The verifier for graph isomorphism {#cx1-gi-steps}
1. **Check that $f$ is a bijection.** Every vertex of $V_1$ has an image, and no two vertices share one, and every vertex of $V_2$ is used. If not, reject.
2. **Check every pair.** For every pair $u, v \in V_1$, check that $(u, v) \in E_1$ exactly when $(f(u), f(v)) \in E_2$.
3. **Decide.** If the check fails for any pair, reject; else accept.
:::

{slides:CX1-15}

[Slide CX1-15](#slide:CX1-15) repeats the problem, the certificate and the verifier on one slide. The verifier runs in polynomial time: with $m$ vertices there are $m(m - 1)/2$ pairs, and each pair needs two edge lookups. {{fig:cx1-iso-example}} shows a certificate being checked.

:::diagram cx1-iso-example
Two drawings of a path on four vertices, $G_1$ on vertices 1 to 4 and $G_2$ on vertices a to d, with the certificate $f$: 1 to b, 2 to d, 3 to a, 4 to c.
:::

:::explain
The left graph is $G_1$, a path 1, 2, 3, 4. The right graph is $G_2$, drawn differently. The dashed arrows are the certificate $f$. Follow the edge from 2 to 3 in $G_1$ and its image: $f(2) = d$ and $f(3) = a$, and $d$ and $a$ are joined in $G_2$. Find the pair of $G_1$ whose image is the pair b and c, and check that neither pair is an edge.
:::

**Given.** $G_1$: vertices $1, 2, 3, 4$, edges $\{1,2\}$, $\{2,3\}$, $\{3,4\}$. $G_2$: vertices $a, b, c, d$, edges $\{b,d\}$, $\{d,a\}$, $\{a,c\}$. The certificate $f(1) = b$, $f(2) = d$, $f(3) = a$, $f(4) = c$.

**Find.** The verifier's answer.

**Method.** Step 1 of the card, then the edge test for each pair of the 4 vertices: $4 \times 3 = 12$ ordered pairs, and $12 / 2 = 6$ pairs.

Step 1: the images $b, d, a, c$ are four different vertices and use all of $V_2$, so $f$ is a bijection. Step 2, one row per pair:

| Pair in $G_1$ | Edge in $G_1$? | Image pair | Edge in $G_2$? | Why |
| :- | :- | :- | :- | :- |
| $1, 2$ | yes | $b, d$ | yes | both edges: passes |
| $1, 3$ | no | $b, a$ | no | both non-edges: passes |
| $1, 4$ | no | $b, c$ | no | both non-edges: passes |
| $2, 3$ | yes | $d, a$ | yes | both edges: passes |
| $2, 4$ | no | $d, c$ | no | both non-edges: passes |
| $3, 4$ | yes | $a, c$ | yes | both edges: passes |

All 6 pairs pass, so **the verifier accepts**: $\langle G_1, G_2 \rangle \in GI$.

**Check.** Count edges another way: $G_1$ has 3 edges and the "yes" rows of the image column are 3, one for each edge of $G_2$. A bijection that keeps all pairs must match the edge counts, and $3 = 3$.

## The Clique Problem and Its Certificate {slides:CX1-16} {#cx1-clique-certificate}

In a network of people, a group in which everyone knows everyone else is a **clique**. Finding a large one by trying all groups is slow, but checking a proposed group is quick: look at each pair once.

In graph terms, a clique of size $k$ is a set of $k$ vertices with an edge between every two of them. It is a complete graph on $k$ vertices inside $G$. [Slide CX1-16](#slide:CX1-16) defines $Clique = \{\langle G, k \rangle \mid G \text{ has a complete graph of size} \ge k\}$. Here $k$ is a size, not the exponent of $n^k$ on CX1-10. A clique of size at least $k$ contains one of size exactly $k$, so it is enough to look for exactly $k$.

The NP algorithm: on input $\langle G, k \rangle$, the certificate is a set of vertices $U = \{v_1, v_2, \dots, v_k\}$. The verifier, on input $\langle G, k, U \rangle$:

1. For every pair of vertices $v_i, v_j \in U$ with $i \ne j$, check that $(v_i, v_j) \in E$.
2. If this check fails for any pair, reject; else accept.

The slide's verifier leaves out one check that it needs: that $U$ really is a set of $k$ different vertices of $G$. Without it, a certificate with one vertex, which has no pairs to fail, would be accepted for any $k$. These notes add it as step 0: check that $U$ holds $k$ distinct vertices of $G$, else reject. With $m$ vertices, the verifier checks $k(k - 1)/2 \le m^2$ pairs, so it runs in polynomial time.

{{fig:cx1-clique-example}} shows a graph and a certificate.

:::diagram cx1-clique-example
A graph on vertices 1 to 5 with the certificate $U = \{2, 3, 4\}$ for $k = 3$ marked in green, and its three pairs.
:::

:::explain
The five vertices and six edges are the graph $G$. The green vertices form the certificate $U$, and the green edges are the three pairs the verifier checks. Each green pair is an edge, so the certificate is accepted. Find the other set of three vertices that would also pass, and the edge that stops vertex 1 from joining $\{2, 3, 4\}$.
:::

**Given.** $G$ with vertices $1, 2, 3, 4, 5$ and edges $\{1,2\}$, $\{1,3\}$, $\{2,3\}$, $\{2,4\}$, $\{3,4\}$, $\{4,5\}$. The input $\langle G, 3 \rangle$ and the certificate $U = \{2, 3, 4\}$.

**Find.** The verifier's answer.

**Method.** Step 0, then one edge test for each pair of $U$: $3 \times 2 = 6$ ordered pairs, and $6 / 2 = 3$ pairs.

Step 0: $2, 3, 4$ are three distinct vertices of $G$, and $k = 3$. The pairs:

1. **$2, 3$.** $\{2, 3\}$ is an edge: passes.
2. **$2, 4$.** $\{2, 4\}$ is an edge: passes.
3. **$3, 4$.** $\{3, 4\}$ is an edge: passes.

All 3 pairs pass, so **the verifier accepts** $\langle G, 3, U \rangle$, and $\langle G, 3 \rangle \in Clique$.

**Check.** A clique of size 3 is a triangle. Starting from vertex 4, its neighbours are 2, 3 and 5. Of these, 2 and 3 are joined, and 5 is joined to neither, so $\{2, 3, 4\}$ is the only triangle through 4. The certificate is that triangle.

:::pitfall Mistakes with certificates
- **Thinking the verifier must find the certificate.** It is tempting because a decider must find the answer. The verifier is handed $y$ and only checks it; finding it is the hard part that NP leaves out.
- **Trusting a certificate without checking its size.** With the slide's clique verifier alone, $U = \{5\}$ passes for $k = 3$, since it has no pairs. Step 0 rejects it.
- **Thinking a failed certificate proves "no".** One wrong $U$ only says that this $U$ is not a clique. $x \notin L$ means that every $y$ fails.
:::

## co-NP and the Open Questions {slides:CX1-17} {#cx1-co-np}

NP gives short proofs for "yes" answers. Some problems have short proofs for their "no" answers instead. Take cliques. To convince someone that a graph has a clique of size 50, you show it. To convince them that it has none, you would apparently have to rule out every group of 50.

[Slide CX1-17](#slide:CX1-17) defines **co-NP** as the class of all problems $X$ such that $\overline{X} \in NP$, where $\overline{X}$ is the complement of $X$; the slide writes X\` for it. The slide then says what that means for proofs. If $L$ is in co-NP, there is a polynomial time certifier, or verifier, $C$ such that:

- for $s \notin L$ there is a proof $t$ of size polynomial in $|s|$ such that $C(s, t)$ correctly says NO;
- for $s \in L$ there is no proof $t$ for which $C(s, t)$ will say NO.

So **co-NP has checkable proofs for strings NOT in the language**, as the slide stresses. The verifier $C$ is the NP verifier of $\overline{L}$: a string $s \notin L$ is in $\overline{L}$, which has a certificate.

For example, take $NoClique = \{\langle G, k \rangle \mid G \text{ has no clique of size } k\}$. Its complement is $Clique$, which is in NP, so $NoClique$ is in co-NP. For the graph of {{fig:cx1-clique-example}}, $\langle G, 3 \rangle \notin NoClique$, and the proof $t = \{2, 3, 4\}$ makes $C$ say NO. For $\langle G, 4 \rangle$, which is in $NoClique$, no proof makes $C$ say NO, because $G$ has no four vertices that are all joined.

{slides:CX1-18}

[Slide CX1-18](#slide:CX1-18) writes co-NP $= \{L \mid \overline{L} \in NP\}$ and asks two questions that nobody has answered:

- **Is NP = P?** We know $P \subseteq NP$. Nobody knows whether every problem with efficiently checkable proofs can also be solved efficiently.
- **Is NP = co-NP?** Nobody knows whether every problem with short "yes" proofs also has short "no" proofs.

The slide's picture, redrawn in {{fig:cx1-p-np-conp}}, shows the classes as most researchers believe them to be. NP and co-NP are two overlapping ovals, and P lies inside their overlap.

:::diagram cx1-p-np-conp
The relationship of CX1-18: NP and co-NP overlap, and P lies inside their overlap. Whether the ovals are really different is open.
:::

:::explain
The red oval is NP and the blue oval co-NP, as on the slide. Their overlap is $NP \cap co\text{-}NP$, and the green circle inside it is P. If P = NP were true, the three would collapse into one region. Find the region for a problem with short proofs for both its "yes" and its "no" answers.
:::

Why P sits inside both ovals is proved, even though the rest is open. $P \subseteq NP$ was shown above. And P is closed under complement: a polynomial time decider for $L$ with its answers swapped decides $\overline{L}$ in the same time. So if $L \in P$, then $\overline{L} \in P \subseteq NP$, which means $L \in co\text{-}NP$.

## Questions on Complexity {slides:CX1-16} {#cx1-questions}

These questions use running times, O-notation, verifiers and certificates.

:::question The running time of the equal counts machine {#cx1-q-running-time}
The equal counts machine of [TM2-11](#slide:TM2-11) crosses off one 0 and one 1 per round. In a round, state A walks right to the first unmarked symbol and B or D walks right to a partner. Then C walks left to the blank before the input. On the inputs $0^j1^j$ it takes 7, 19, 37 and 61 steps for $j = 1, 2, 3, 4$.

- **(a)** Show that on every input of length $n$ it takes at most $\tfrac{3}{2}n^2 + 2n + 1$ steps.
- **(b)** Give its running time in O-notation, and check the bound of (a) against the four counts.
:::

:::solution
**Given.** One round: A walks right, B or D walks right, C walks left, then one step back onto the input. At most $n/2$ rounds mark all $n$ symbols. Step counts 7, 19, 37, 61 for $n = 2, 4, 6, 8$.

**Find.** (a) An upper bound on the steps. (b) The running time in O-notation, checked against the counts.

**Method.** Bound each walk by the length of the tape it can cross, then multiply by the number of rounds.

**(a) The bound.**

1. **One round.** A's walk is at most $n$ moves, and B's or D's at most $n$ moves. C's walk back to the blank is at most $n + 1$ moves, and 1 more move steps from the blank onto the input. So one round takes at most $n + n + (n + 1) + 1 = 3n + 2$ steps.
2. **Rounds.** Each completed round marks 2 cells, so at most $n/2$ rounds complete.
3. **The last pass.** After the last round A walks over at most $n$ marks and then reads the blank: at most $n + 1$ steps. A run that rejects ends with a failed round instead, of at most $2n + 1$ steps, and it has completed fewer rounds. Counting the same way gives a smaller total; for $n = 3$ it is at most $11 + 7 = 18$ steps, one round and one failed round.
4. **Total.** $(n/2)(3n + 2) + (n + 1) = \tfrac{3}{2}n^2 + n + n + 1 = \tfrac{3}{2}n^2 + 2n + 1$.

**(b) O-notation.** $\tfrac{3}{2}n^2 + 2n + 1 \le 3n^2$ once $\tfrac{3}{2}n^2 \ge 2n + 1$, which holds from $n = 2$ on ($6 \ge 5$). So the running time is $\mathbf{O(n^2)}$.

**Check.** The bound against the counts:

- $n = 2$: $\tfrac{3}{2} \times 4 + 4 + 1 = 6 + 5 = 11 \ge 7$.
- $n = 4$: $\tfrac{3}{2} \times 16 + 8 + 1 = 24 + 9 = 33 \ge 19$.
- $n = 6$: $\tfrac{3}{2} \times 36 + 12 + 1 = 54 + 13 = 67 \ge 37$.
- $n = 8$: $\tfrac{3}{2} \times 64 + 16 + 1 = 96 + 17 = 113 \ge 61$.

The differences of the counts, $19 - 7 = 12$, $37 - 19 = 18$, $61 - 37 = 24$, grow by 6 each time, so the counts themselves grow like a square, as $O(n^2)$ says.

**Answer.** (a) At most $\tfrac{3}{2}n^2 + 2n + 1$ steps on every input of length $n$. (b) The running time is $O(n^2)$, so the language is in $TIME(n^2)$ and in P.
:::

:::question Reading O-notation {#cx1-q-o-notation}
- **(a)** Show that $5n^3 + 100n = O(n^3)$ by giving $c$ and $n_0$.
- **(b)** Is $n^3 = O(n^2)$?
:::

:::solution
**Given.** The definition: $g(n) = O(t(n))$ when some $c > 0$ and $n_0$ give $g(n) \le c \cdot t(n)$ for every $n \ge n_0$.

**Find.** (a) Constants for $5n^3 + 100n \le c\,n^3$. (b) Whether constants exist for $n^3 \le c\,n^2$.

**Method.** Compare the terms one by one; for (b), find where every fixed $c$ fails.

**(a)** Take $c = 6$. Then $5n^3 + 100n \le 6n^3$ exactly when $100n \le n^3$, that is $100 \le n^2$, that is $n \ge 10$. So $n_0 = 10$.

- At $n = 10$: $5 \times 1000 + 100 \times 10 = 5000 + 1000 = 6000$ and $6 \times 1000 = 6000$, so $6000 \le 6000$.
- At $n = 9$: $5 \times 729 + 900 = 3645 + 900 = 4545$ and $6 \times 729 = 4374$, so the bound fails, which is why $n_0 = 10$.

**(b)** The claim: no.

**Why.**

1. $n^3 \le c\,n^2$ is the same as $n \le c$ for $n \ge 1$.
2. Whatever $c$ is chosen, every $n > c$ breaks it, for example $n = c + 1$.
3. So no pair $c$, $n_0$ works, and $n^3 \ne O(n^2)$.

**Common wrong answer.** "Yes, because $O$ ignores the exponent like a constant." $O$ ignores constant factors, not growth: $n^3 / n^2 = n$ grows without bound.

**Check.** (a) At $n = 20$: $5 \times 8000 + 2000 = 42000 \le 6 \times 8000 = 48000$. (b) With $c = 100$: at $n = 101$, $101^3 = 1030301$ and $100 \times 101^2 = 1020100$, and $1030301 > 1020100$.

**Answer.** (a) $5n^3 + 100n = O(n^3)$ with $c = 6$ and $n_0 = 10$. (b) **No**: $n^3$ is not $O(n^2)$.
:::

:::question Checking an isomorphism certificate {#cx1-q-iso-check}
$G_1$ has vertices $1, 2, 3, 4$ and edges $\{1,2\}$, $\{1,3\}$, $\{1,4\}$ (a star with centre 1). $G_2$ has vertices $a, b, c, d$ and edges $\{a,c\}$, $\{b,c\}$, $\{c,d\}$.

- **(a)** Run the verifier of CX1-14 on the certificate $f(1) = a$, $f(2) = b$, $f(3) = c$, $f(4) = d$.
- **(b)** Give a certificate that the verifier accepts, and run it.
:::

:::solution
**Given.** $E_1 = \{\{1,2\}, \{1,3\}, \{1,4\}\}$ and $E_2 = \{\{a,c\}, \{b,c\}, \{c,d\}\}$. Two certificates.

**Find.** (a) The verifier's answer on the first certificate. (b) An accepted certificate.

**Method.** Check that $f$ is a bijection, then test the 6 pairs of $V_1$ until one fails.

**(a) The first certificate.** Step 1: $a, b, c, d$ are all different and use all of $V_2$, so $f$ is a bijection. The first row: $\{1, 2\}$ is an edge of $G_1$ and its image $\{a, b\}$ is not an edge of $G_2$, so the check fails.

| Pair in $G_1$ | Edge in $G_1$? | Image pair | Edge in $G_2$? | Why |
| :- | :- | :- | :- | :- |
| $1, 2$ | yes | $a, b$ | no | edge sent to a non-edge: fails |

The check fails for a pair, so the verifier **rejects**. That does not show $G_1 \not\cong G_2$; it shows only that this $f$ is wrong.

**(b) An accepted certificate.** The centre of $G_1$, vertex 1, has 3 edges, and in $G_2$ only $c$ has 3 edges. So send $1$ to $c$: $f(1) = c$, $f(2) = a$, $f(3) = b$, $f(4) = d$. Step 1: $c, a, b, d$ are four different vertices, so $f$ is a bijection. The first row: $\{1, 2\}$ goes to $\{c, a\}$, an edge, so it passes. The second row: $\{1, 3\}$ goes to $\{c, b\}$, an edge.

| Pair in $G_1$ | Edge in $G_1$? | Image pair | Edge in $G_2$? | Why |
| :- | :- | :- | :- | :- |
| $1, 2$ | yes | $c, a$ | yes | both edges: passes |
| $1, 3$ | yes | $c, b$ | yes | both edges: passes |
| $1, 4$ | yes | $c, d$ | yes | both edges: passes |
| $2, 3$ | no | $a, b$ | no | both non-edges: passes |
| $2, 4$ | no | $a, d$ | no | both non-edges: passes |
| $3, 4$ | no | $b, d$ | no | both non-edges: passes |

All 6 pairs pass, so the verifier **accepts**.

**Check.** Count the edges at each vertex. $G_1$ has 3, 1, 1, 1 at vertices 1, 2, 3, 4, and their images $c, a, b, d$ have 3, 1, 1, 1 in $G_2$. A correct isomorphism must keep these counts, and here it does.

**Answer.** (a) The verifier **rejects** at the pair $1, 2$. (b) $f(1) = c$, $f(2) = a$, $f(3) = b$, $f(4) = d$ is **accepted**, so $G_1 \cong G_2$.
:::

:::question Checking clique certificates {#cx1-q-clique-check}
$G$ has vertices $1$ to $6$ and edges $\{1,2\}$, $\{1,3\}$, $\{1,4\}$, $\{2,3\}$, $\{2,4\}$, $\{3,4\}$, $\{4,5\}$, $\{5,6\}$. Run the clique verifier, with its step 0, on:

- **(a)** $\langle G, 4 \rangle$ with $U = \{1, 2, 3, 4\}$;
- **(b)** $\langle G, 4 \rangle$ with $U = \{2, 3, 4, 5\}$;
- **(c)** $\langle G, 4 \rangle$ with $U = \{4, 5\}$.
:::

:::solution
**Given.** The graph $G$ above, $k = 4$, and three certificates.

**Find.** The verifier's answer on each.

**Method.** Step 0: $U$ must hold $k$ distinct vertices of $G$. Then test every pair of $U$ until one fails: $4 \times 3 = 12$ ordered pairs, and $12 / 2 = 6$ pairs.

**(a) $U = \{1, 2, 3, 4\}$.** Step 0 passes: 4 distinct vertices. The pairs:

1. $\{1, 2\}$: edge, passes.
2. $\{1, 3\}$: edge, passes.
3. $\{1, 4\}$: edge, passes.
4. $\{2, 3\}$: edge, passes.
5. $\{2, 4\}$: edge, passes.
6. $\{3, 4\}$: edge, passes.

All 6 pass: **accept**.

**(b) $U = \{2, 3, 4, 5\}$.** Step 0 passes. The pairs, in order:

1. $\{2, 3\}$: edge, passes.
2. $\{2, 4\}$: edge, passes.
3. $\{2, 5\}$: not an edge, fails.

A pair fails: **reject**.

**(c) $U = \{4, 5\}$.** Step 0 fails: $U$ has 2 vertices, not $k = 4$. **Reject**. Without step 0, the one pair $\{4, 5\}$ is an edge and the slide's verifier would have accepted.

**Check.**

- (a) The edge list has 6 edges inside $\{1, 2, 3, 4\}$: $\{1,2\}$, $\{1,3\}$, $\{1,4\}$, $\{2,3\}$, $\{2,4\}$, $\{3,4\}$. A clique of 4 needs $4 \times 3 = 12$ ordered pairs, that is $12 / 2 = 6$ edges.
- (b) Vertex 5 has only the edges $\{4,5\}$ and $\{5,6\}$, so it can join no clique of size 4.

**Answer.** (a) **Accept**: $\{1, 2, 3, 4\}$ is a clique of size 4. (b) **Reject** at the pair $\{2, 5\}$. (c) **Reject** at step 0, because $U$ is too small.
:::

:::question Composite numbers are in NP {#cx1-q-composite}
$Composite = \{\langle m \rangle \mid m \text{ is a natural number with a factor } d,\ 1 < d < m\}$, with $m$ written in binary.

- **(a)** Give a certificate and a polynomial time verifier.
- **(b)** Run your verifier on $m = 91$ with the certificate $d = 7$, and on $m = 91$ with $d = 6$.
:::

:::solution
**Given.** $Composite$, with $m$ in binary, so the input length is $n \approx \log_2 m$ bits. The inputs $(91, 7)$ and $(91, 6)$.

**Find.** (a) A certificate and a verifier. (b) The verifier's answers.

**Method.** The certificate is a factor; the verifier checks its range and divides.

**(a) The verifier.** The certificate is a number $d$, written in binary, so $|d| \le n$. $V(\langle m \rangle, d)$:

1. Check $1 < d < m$; if not, reject.
2. Divide $m$ by $d$. If the remainder is 0, accept; else reject.

Long division of two $n$-bit numbers takes $O(n^2)$ bit operations, so $V$ runs in polynomial time. If $m$ is composite, its factor $d$ makes $V$ accept. If $m$ is not composite, no $d$ in range divides it, so no certificate works.

**(b) Two runs.**

1. **$d = 7$.** $1 < 7 < 91$. $91 = 7 \times 13 + 0$, since $7 \times 13 = 91$. Remainder 0: **accept**.
2. **$d = 6$.** $1 < 6 < 91$. $6 \times 15 = 90$, and $91 - 90 = 1$. Remainder 1: **reject**.

**Check.** $13 \times 7 = 70 + 21 = 91$, a second route to the product. The rejection in run 2 does not say 91 is prime, only that 6 is not a factor; run 1 shows 91 is composite.

**Answer.** (a) Certificate: a factor $d$ with $1 < d < m$; verifier: check the range and divide. (b) It **accepts** with $d = 7$ and **rejects** with $d = 6$; $91 \in Composite$.
:::

:::question A problem in co-NP {#cx1-q-co-np}
$NoClique = \{\langle G, k \rangle \mid G \text{ has no clique of size } k\}$. Use the graph of {{q:cx1-q-clique-check}}.

- **(a)** Explain why $NoClique \in$ co-NP.
- **(b)** Is $\langle G, 4 \rangle \in NoClique$? Is $\langle G, 5 \rangle \in NoClique$? For the one that is not, give the proof $t$ and what $C$ says.
:::

:::solution
**Given.** The definition co-NP $= \{L \mid \overline{L} \in NP\}$, the clique verifier with step 0, and the graph of the clique question, whose largest clique is $\{1, 2, 3, 4\}$.

**Find.** (a) Why $NoClique$ is in co-NP. (b) Membership for $k = 4$ and $k = 5$, and a proof for the one outside $NoClique$.

**Method.** Show the complement is in NP; then use the clique verifier as $C$, reading "accept" as "NO, not in $NoClique$".

**(a)** The complement of $NoClique$, among pairs $\langle G, k \rangle$, is $Clique$. $Clique$ is in NP by CX1-16. So $NoClique \in$ co-NP.

**(b) Two inputs.**

1. **$k = 4$.** $\{1, 2, 3, 4\}$ is a clique of size 4 ({{q:cx1-q-clique-check}}, part (a)), so $\langle G, 4 \rangle \notin NoClique$. The proof is $t = \{1, 2, 3, 4\}$, and $C(\langle G, 4 \rangle, t)$ correctly says **NO**.
2. **$k = 5$.** A clique of size 5 would need 5 vertices with 4 neighbours each inside it. Vertices 5 and 6 have at most 2 edges each, so a 5-clique would have to use only $\{1, 2, 3, 4\}$, which has 4 vertices. So $G$ has no clique of size 5, and $\langle G, 5 \rangle \in NoClique$. No proof makes $C$ say NO.

**Check.** Count the edges at each vertex: 1, 2, 3 have 3 each, 4 has 4, 5 has 2 and 6 has 1. A 5-clique needs 5 vertices with at least 4 edges each, and only vertex 4 has that many, so (b) step 2 is confirmed.

**Answer.** (a) Its complement $Clique$ is in NP, so $NoClique \in$ **co-NP**. (b) $\langle G, 4 \rangle \notin NoClique$, with proof $t = \{1, 2, 3, 4\}$ on which $C$ says NO; $\langle G, 5 \rangle \in NoClique$, and no proof exists.
:::

:::question If P were equal to NP {#cx1-q-p-np}
Suppose someone proved P = NP. Show that then NP = co-NP as well.
:::

:::solution
**Answer.** If P = NP, then NP is closed under complement, because P is; and a class closed under complement equals its co-class. So NP = co-NP.

**Why.**

1. P is closed under complement: swap the answers of a polynomial time decider for $L$ and you get one for $\overline{L}$, with the same running time.
2. Take any $L \in NP$. Under the assumption, $L \in P$, so $\overline{L} \in P = NP$. By the definition of co-NP, $\overline{L} \in NP$ means $L \in$ co-NP. So $NP \subseteq$ co-NP.
3. Take any $L \in$ co-NP. Then $\overline{L} \in NP = P$, so $L = \overline{\overline{L}} \in P = NP$. So co-NP $\subseteq NP$.
4. Both inclusions give NP = co-NP.
5. For example, $Clique \in NP$ would then be in P. So $NoClique$ would be in P too, decided by swapping answers. Then $NoClique$ would be in NP, with the empty certificate, checked by running that decider.

**Common wrong answer.** "NP = co-NP is a separate open question, so P = NP says nothing about it." The two questions are linked: P = NP forces NP = co-NP. The converse is not known, so the questions are still different.
:::

:::question Time bounds space {#cx1-q-time-space}
A deterministic 3-tape TM runs in time $t(n)$. Explain why it uses at most about $t(n)$ cells of its work tape, so that $TIME(t(n)) \subseteq SPACE(t(n))$. Give the number for a machine that takes 50 steps on an input.
:::

:::solution
**Answer.** In one step the work tape head moves at most one cell, so in $t(n)$ steps it can visit at most $t(n) + 1$ cells. So a machine with running time $t(n)$ uses $O(t(n))$ space, and every language in $TIME(t(n))$ is in $SPACE(t(n))$.

**Why.**

1. The work tape head starts on one cell.
2. Each step moves it at most one cell left or right, so after $j$ steps it has seen at most $j + 1$ cells.
3. A machine that halts within $t(n)$ steps therefore uses at most $t(n) + 1 = O(t(n))$ work cells.
4. For a run of 50 steps: at most $50 + 1 = 51$ work cells.
5. The input tape is not counted, as CX1-6 says, so reading a long input does not add to the space.

**Common wrong answer.** "Space can be larger than time, because the machine may jump to a far cell." A TM head moves one cell per step; it cannot jump, so it cannot reach a cell more than $t(n)$ steps away.
:::

## Quick Revision: Complexity {slides:none} {#cx1-rev-complexity}

:::recap Running time and classes {#cx1-rev-time}
- The time complexity of $M$ is the ==worst-case== number of steps over all inputs of length $n$; if $M$ loops on some input of length $k$, it is ==$\infty$== there. [Running time](#cx1-running-time)
- The alternating machine takes ==$n + 1$== steps on $01010\dots$: $f(3)$ is ==$4$==. [Running time](#cx1-running-time)
- $g(n) = O(t(n))$ means $g(n) \le c \cdot t(n)$ for all $n \ge n_0$; $3n^2 + 5n + 2 = O(n^2)$ with $c = 4$ and $n_0$ equal to ==$6$==. [O-notation](#cx1-definitions)
- Space counts only the ==work tape== of the 3-tape model. [O-notation](#cx1-definitions)
- $P = \bigcup_{k \ge 0} TIME(n^k)$ and $NP = \bigcup_{k \ge 0}$ ==$NTIME(n^k)$==. [P and NP](#cx1-p-and-np)
:::

:::recap Verifiers and co-NP {#cx1-rev-np}
| Problem | Certificate | The verifier checks | Where |
| :- | :- | :- | :- |
| $GI$ | ==a bijection $f : V_1 \to V_2$== | every pair keeps edges and non-edges | [Graph isomorphism](#cx1-graph-isomorphism) |
| $Clique$ | ==a set $U$ of $k$ vertices== | $k$ distinct vertices, every pair an edge | [Clique](#cx1-clique-certificate) |
| $NoClique$ (co-NP) | a clique of size $k$, proving ==NO== | the clique verifier | [co-NP](#cx1-co-np) |
:::

:::recap The open questions {#cx1-rev-open}
- Known: $P \subseteq NP$ and $P \subseteq$ ==co-NP==. [co-NP](#cx1-co-np)
- Open: is ==NP = P==? Is ==NP = co-NP==? [co-NP](#cx1-co-np)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| computability theory | | #cx1-possible-efficient | The study of which problems a Turing machine can solve at all. |
| complexity theory | | #cx1-possible-efficient | The study of how many steps and how much tape a Turing machine needs to solve a problem. |
| step | steps | #cx1-steps | One transition of a Turing machine. |
| time complexity | | #cx1-running-time | The largest number of steps a machine takes on any input of length $n$, as a function of $n$. |
| worst-case | worst case | #cx1-running-time | The largest value over all inputs of one length. |
| O-notation | big O; O | #cx1-definitions | $g(n) = O(t(n))$ when $g(n) \le c \cdot t(n)$ for some constant $c$ and every $n$ from some $n_0$ on. |
| running time | | #cx1-definitions | A function $t$ such that the machine halts within $O(t(|x|))$ steps on every input $x$; for a nondeterministic TM, on every path. |
| space required | space | #cx1-definitions | A function $s$ such that the machine uses at most $O(s(|x|))$ work-tape cells on every input $x$. |
| complexity class | complexity classes | #cx1-classes | The set of languages that some machine of a given kind decides within a given time or space bound. |
| polynomial time | poly time | #cx1-p-and-np | A running time of $O(n^k)$ for some fixed $k$. |
| P | | #cx1-p-and-np | The languages decided by a deterministic TM in polynomial time. |
| NP | | #cx1-p-and-np | The languages decided by a nondeterministic TM in polynomial time; equivalently, those with polynomial time verifiers. |
| verifier | verifiers | #cx1-verifiers | A deterministic polynomial time machine $V(x, y)$ that checks a certificate $y$ for the input $x$. |
| certificate | certificates; proof | #cx1-verifiers | A string $y$ of polynomial length that convinces the verifier that $x$ is in the language. |
| bijective | bijection | #cx1-graph-isomorphism | A function that pairs every element of one set with exactly one element of the other, using each once. |
| graph isomorphism | isomorphic; GI | #cx1-graph-isomorphism | Two graphs are isomorphic when a bijection between their vertices keeps edges as edges and non-edges as non-edges. |
| clique | cliques | #cx1-clique-certificate | A set of vertices with an edge between every two of them. |
| co-NP | co NP | #cx1-co-np | The languages whose complement is in NP; their "no" answers have short checkable proofs. |
:::
