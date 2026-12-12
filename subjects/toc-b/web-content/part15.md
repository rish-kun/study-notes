# Equivalence of CFG and PDA: PDA to CFG {slides:L19-1} {#l19-equivalence-of-cfg-and-pda-pda-to-cfg}

[Part 14](#l18-cfg-to-pda) shows one half of a big result. Every context-free grammar (CFG) has a pushdown automaton (PDA) that accepts the same language, by empty stack. This chapter shows the other half. From any PDA that accepts by empty stack, we can build a CFG that generates the same language. Together, the two halves say that CFGs and PDAs describe exactly the same languages, the context-free languages.

## Configurations of a PDA {slides:L19-2} {#l19-configurations}

To talk about a PDA's run step by step, we need a snapshot that holds everything that matters at one moment. A state alone is not enough, because the stack and the unread input change too.

[Slide 2](#slide:L19-2) calls this snapshot an **instantaneous description** (ID). These notes call it a **configuration**, the same thing. A configuration is a triple $(q, w, \gamma)$:

- $q$ is the **current state**;
- $w$ is the **remainder of the input**, the part not yet read;
- $\gamma$ is the **current stack contents**, written as a string **from top to bottom**: its leftmost symbol is on top.

The slide writes the stack string as $y$; these notes write $\gamma$.

One move of the PDA turns one configuration into the next. Suppose $\delta(q, a, X)$ contains $(p, \beta)$: in state $q$, reading $a$ with $X$ on top of the stack, the PDA may go to state $p$, pop $X$ and push the string $\beta$. Then for any rest of input $w$ and any rest of stack $\gamma$:

$$
(q, aw, X\gamma) \vdash (p, w, \beta\gamma)
$$

The sign $\vdash$, called the **turnstile**, means one move, and $\vdash^*$ means zero or more moves. The slide draws them as `|---` and `|---*`. It writes the rule with $A$ for the pushed string and $B$ for the rest of the stack: $(q, aw, XB) \vdash (p, w, AB)$. These notes use $\beta$ and $\gamma$ there, because $A$ and $B$ are stack symbols in the examples below. The slide's first line, $(q, a, X) \vdash (p, \varepsilon, A)$, is the case with nothing more to read and nothing below $X$. (The slide prints $\varepsilon$ as $\in$.)

Here is a small case, on the one-state PDA of Slide 7 below, which has the moves $\delta(q, 0, Z) \ni (q, AZ)$, $\delta(q, 1, A) \ni (q, \varepsilon)$ and $\delta(q, \varepsilon, Z) \ni (q, \varepsilon)$. On input $01$ with $Z$ at the bottom of the stack:

$$
(q, 01, Z) \vdash (q, 1, AZ) \vdash (q, \varepsilon, Z) \vdash (q, \varepsilon, \varepsilon)
$$

The first move reads 0, pops $Z$ and pushes $AZ$, so $A$ sits on top. The second reads 1 and pops $A$. The third reads nothing and pops $Z$. The input is used up and the stack is empty, so the PDA accepts $01$ by empty stack ([part 13](#l17-acceptance)). In one line: $(q, 01, Z) \vdash^* (q, \varepsilon, \varepsilon)$.

## The Idea: One Variable per Popping Event {slides:L19-3} {#l19-pop-idea}

A grammar has no stack and no states, so we must find something in the PDA's run that a variable can stand for. The trick is to watch one stack symbol from the moment it is on top until the moment it is gone.

[Slide 3](#slide:L19-3) says the construction uses variables that each represent an **event**. The event is **the net popping of some symbol $X$ from the stack**. It comes with a change of state, from some $p$ at the beginning to some $q$ at the end. The end is the moment when $X$ has finally been replaced by $\varepsilon$ on the stack. "Net" popping means that in between, the PDA may push other symbols on top of $X$ and pop them again. What counts is that the stack ends one symbol shorter than it began, with $X$ gone.

In the run on $01$ above, take $X = Z$. It starts on top in state $q$, the moves push $A$ over it and pop $A$ again, and then pop $Z$, ending in state $q$. The input read during this event is $01$. So the event "pop $Z$, from $q$ to $q$" reads $01$.

{{fig:l19-pop-event}} draws one such event.

:::diagram l19-pop-event
The event $[q A p]$: the PDA starts in state $q$ with $A$ on top of the stack, reads a string $w$, may push and pop other symbols above $A$ meanwhile, and ends in state $p$ with $A$ gone and the stack below it untouched.
:::

:::explain
Read the picture from left to right. On the left the stack has $A$ on top, shaded blue, above the grey rest of the stack, and the state is $q$. In the middle, other symbols in amber are pushed above $A$ and later popped, while the input $w$ is read. On the right $A$ is gone, the grey part is exactly as before, and the state is $p$. Find the part of the stack that never changes during the event.
:::

## The PDA to CFG Construction {slides:L19-4} {#l19-pda-to-cfg}

Now each such event becomes a variable, and each PDA move becomes grammar rules that say how one event breaks into smaller ones.

[Slide 4](#slide:L19-4) starts from a PDA $M = (K, \Sigma, \Gamma, \delta, q_0, \emptyset)$ that **accepts $L$ by empty stack**. Here $K$ is the set of states, $\Sigma$ the input alphabet, $\Gamma$ the stack alphabet, $\delta$ the transitions and $q_0$ the start state. The last entry, $\emptyset$, says there are no final states, since acceptance is by empty stack. The rules below also use the bottom-of-stack symbol $z_0$, which is on the stack when the run starts; Slide 9 lists it in a 7-tuple $(K, \Sigma, \Gamma, \delta, q_0, z_0, \emptyset)$. So this construction uses the 7-tuple with $z_0$, unlike the 6-tuple of [part 13](#l17-pda-formal-definition), where a first move pushes $z_0$.

The goal is a grammar $G = (N, T, P, S)$ with $L(G) = L(M)$. Its parts:

- **Variables**: $N = \{S\} \cup \{[q A p] \mid q, p \in K,\ A \in \Gamma\}$. Besides $S$ there is one variable for each state $q$, stack symbol $A$ and state $p$. So there are $|K| \times |K| \times |\Gamma| + 1$ variables. The slides write the variable as $[q, A, p]$ or $[qAp]$; both mean the same.
- **Terminals**: $T = \Sigma$, the input alphabet.

The slide states the meaning of each variable, which is the key to the whole construction:

$$
[q A p] \Rightarrow^* w \text{ in } G \iff \text{in } M, \text{ there is a run from state } q \text{ to state } p \text{ that reads } w \text{ and pops } A
$$

where "pops $A$" means the net popping of Slide 3. (The slide prints the star of $\Rightarrow^*$ above the arrow.)

### The Rules {slides:L19-5} {#l19-pda-to-cfg-rules}

[Slide 5](#slide:L19-5) gives the productions $P$, one kind per kind of move.

:::steps Building the rules of $G$ from the PDA $M$ {#l19-construction-steps}
1. **Start rules.** For each state $p \in K$, add $S \to [q_0\, z_0\, p]$. The PDA accepts $w$ when $(q_0, w, z_0) \vdash^* (p, \varepsilon, \varepsilon)$ for some state $p$: the whole run is the event "pop $z_0$, from $q_0$ to $p$". Since $p$ can be any state, there is one start rule per state.
2. **Rules from each transition.** Take each transition, one at a time. Let $x$ be what it reads, an input symbol or $\varepsilon$.
   - *A popping transition*, $\delta(q, x, A)$ contains $(p, \varepsilon)$: add $[q A p] \to x$. Reading $x$ and popping $A$ in one move is a complete event from $q$ to $p$.
   - *A pushing transition*, $\delta(q, x, A)$ contains $(p, B_1B_2 \dots B_m)$ with $B_1$ on top: add, **for every choice of states** $q_2, q_3, \dots, q_{m+1} \in K$, the rule
     $$
     [q A q_{m+1}] \to x\,[p\, B_1\, q_2]\,[q_2\, B_2\, q_3] \cdots [q_m\, B_m\, q_{m+1}]
     $$
     With $|K|$ states and $m$ pushed symbols, that is $|K|^m$ rules for this one transition.
3. **Stop** when every transition has been used. Then simplify: remove the useless variables and their rules ([part 11](#l15-removing-null-unit-useless)).
:::

The slide shows the second kind first with empty slots, $[q, A, \_] \to x\,[p, B_1, \_]\,[\_, B_2, \_] \cdots [\_, B_m, \_]$, and then with the slots filled by $q_2, \dots, q_{m+1}$. The empty slots are the states we do not know in advance, which is why every choice is added.

### Reading a Pushing Rule {slides:L19-6} {#l19-push-rule}

The pushing rule looks complicated, but it says something natural. [Slide 6](#slide:L19-6) reads it in words. **One way to pop $A$ and go from state $q$ to state $q_{m+1}$ is to read $x$**, which may be $\varepsilon$. Then use some input to pop $B_1$ while going from state $p$ to state $q_2$. Then read some more input that pops $B_2$ while going from $q_2$ to $q_3$, and so on.

After the move, $B_1$ is on top, then $B_2$ under it, down to $B_m$. To get rid of all of them, the PDA must first pop $B_1$ completely, then $B_2$, and so on, in that order. A stack is only ever popped from the top. Each of these is one event, and the state where one event ends is the state where the next begins. That is why the states are chained: $q_2$ ends the first bracket and starts the second, $q_3$ ends the second and starts the third. Nobody knows in advance which states the run will pass through. So the construction adds a rule for each possible chain, and the useless ones are removed later.

Think of it like this: the variable $[q A p]$ is a promise "starting in $q$, I can make $A$ disappear and end in $p$". A pushing move turns one promise into a sequence of smaller promises, one per pushed symbol. Their start and end states must line up like dominoes.

## Example: A One-State PDA {slides:L19-7} {#l19-one-state-example}

With a single state every chain of states is the same, so the construction is easy to follow. [Slide 7](#slide:L19-7) takes the PDA $P_N = (\{q\}, \{0, 1\}, \{Z, A, B\}, \delta_N, q, Z)$, where $Z$ marks the bottom of the stack (the role of $z_0$), and asks for the grammar $G = (V, \{0, 1\}, P, S)$. {{fig:l19-one-state-pda}} redraws its diagram.

:::diagram l19-one-state-pda
The one-state PDA $P_N$ of Slide 7: seven loops on state $q$, three that pop (blue) and four that push (green), labelled read, pop, push.
:::

:::explain
The single state $q$ has the start arrow and seven loop labels, each written read, pop, then push after the bar. The blue labels pop and push nothing: 0 with $B$ on top, 1 with $A$ on top, and $\varepsilon$ with $Z$ on top. The green labels push: $0, Z \mid AZ$ and $0, A \mid AA$ push an $A$; $1, Z \mid BZ$ and $1, B \mid BB$ push a $B$. Find the only label that reads nothing.
:::

The slide writes each label as `0, Z/AZ`: read 0, pop $Z$, push the string $AZ$. These notes write `0, Z | AZ`. The machine keeps the surplus on the stack: $A$s count extra 0s and $B$s count extra 1s. A 0 cancels a $B$ and a 1 cancels an $A$. When the counts are equal, only $Z$ is left, and the $\varepsilon$ move pops it.

{slides:L19-8}

[Slide 8](#slide:L19-8) builds the grammar. With one state $q$ and three stack symbols there are $1 \times 1 \times 3 = 3$ bracket variables, and $3 + 1 = 4$ with $S$: $V = \{S, [qZq], [qAq], [qBq]\}$. The rules, each with the transition it comes from:

| Rule | From the transition | Kind |
| :- | :- | :- |
| $S \to [qZq]$ | start: $q_0 = q$, $z_0 = Z$ | start |
| $[qZq] \to 0\,[qAq]\,[qZq]$ | $\delta_N(q, 0, Z) \ni (q, AZ)$ | push 2 |
| $[qZq] \to 1\,[qBq]\,[qZq]$ | $\delta_N(q, 1, Z) \ni (q, BZ)$ | push 2 |
| $[qAq] \to 0\,[qAq]\,[qAq]$ | $\delta_N(q, 0, A) \ni (q, AA)$ | push 2 |
| $[qBq] \to 1\,[qBq]\,[qBq]$ | $\delta_N(q, 1, B) \ni (q, BB)$ | push 2 |
| $[qAq] \to 1$ | $\delta_N(q, 1, A) \ni (q, \varepsilon)$ | pop |
| $[qBq] \to 0$ | $\delta_N(q, 0, B) \ni (q, \varepsilon)$ | pop |
| $[qZq] \to \varepsilon$ | $\delta_N(q, \varepsilon, Z) \ni (q, \varepsilon)$ | pop |

Each push of 2 symbols gives $|K|^2 = 1^2 = 1$ rule, because the only state choice is $q$. The slide prints rules 2 to 5 with a doubled bracket, "0[[qAq]"; that is a typo for $0\,[qAq]$.

The grammar generates exactly the strings with as many 0s as 1s, which is the language of $P_N$. This was checked by program for every string up to length 10. Read each variable as its event: $[qAq]$ is "get rid of one surplus 0". It needs one more 1, possibly after more 0s that each need their own 1.

**Given.** The grammar of Slide 8 and the string $0110$.

**Find.** A leftmost derivation of $0110$, and the matching PDA run.

**Method.** Follow the PDA: each pushing move is a pushing rule, each popping move a popping rule.

1. $S \Rightarrow [qZq]$, by the start rule.
2. $[qZq] \Rightarrow 0\,[qAq]\,[qZq]$: reading 0 with $Z$ on top pushes $AZ$.
3. $0\,[qAq]\,[qZq] \Rightarrow 01\,[qZq]$: reading 1 with $A$ on top pops $A$.
4. $01\,[qZq] \Rightarrow 011\,[qBq]\,[qZq]$: reading 1 with $Z$ on top pushes $BZ$.
5. $011\,[qBq]\,[qZq] \Rightarrow 0110\,[qZq]$: reading 0 with $B$ on top pops $B$.
6. $0110\,[qZq] \Rightarrow 0110$: the $\varepsilon$ move pops $Z$.

**Check.** Run the PDA on $0110$: $(q, 0110, Z) \vdash (q, 110, AZ) \vdash (q, 10, Z) \vdash (q, 0, BZ) \vdash (q, \varepsilon, Z) \vdash (q, \varepsilon, \varepsilon)$. Its 5 moves use the same 5 transitions, in the same order, as derivation steps 2 to 6.

## Example: A Two-State PDA {slides:L19-9} {#l19-two-state-example}

With two states the chains of states matter, and many of the rules turn out useless. [Slide 9](#slide:L19-9) takes the PDA $M = (\{q_0, q_1\}, \{0, 1\}, \{z_0, X\}, \delta, q_0, z_0, \emptyset)$, a 7-tuple with $z_0$, with these transitions:

| Number | Transition | What it does |
| :-: | :- | :- |
| 1 | $\delta(q_0, 0, z_0) = (q_0, Xz_0)$ | first 0: push $X$ over $z_0$ |
| 2 | $\delta(q_0, 0, X) = (q_0, XX)$ | each further 0: push another $X$ |
| 3 | $\delta(q_0, 1, X) = (q_1, \varepsilon)$ | first 1: pop an $X$, go to $q_1$ |
| 4 | $\delta(q_1, 1, X) = (q_1, \varepsilon)$ | each further 1: pop an $X$ |
| 5 | $\delta(q_1, \varepsilon, X) = (q_1, \varepsilon)$ | pop an $X$ without reading |
| 6 | $\delta(q_1, \varepsilon, z_0) = (q_1, \varepsilon)$ | pop $z_0$: the stack is empty |

The machine pushes one $X$ per 0, pops one $X$ per 1, and may pop leftover $X$s without reading. So it accepts by empty stack the strings $0^n1^m$ with $1 \le m \le n$: at least one 1 is needed to reach $q_1$, and at most one 1 per 0.

Here is the run on $0001$, which accepts:

$$
(q_0, 0001, z_0) \vdash (q_0, 001, Xz_0) \vdash (q_0, 01, XXz_0) \vdash (q_0, 1, XXXz_0) \vdash (q_1, \varepsilon, XXz_0) \vdash (q_1, \varepsilon, Xz_0) \vdash (q_1, \varepsilon, z_0) \vdash (q_1, \varepsilon, \varepsilon)
$$

The moves use transitions 1, 2, 2, 3, 5, 5 and 6: three pushes, one popping read, and three pops without reading. {{fig:l19-run-0001}} shows the stack after each move.

:::diagram l19-run-0001
The run of the Slide 9 PDA on 0001: the stack after each of the 7 moves, with the transition used, ending empty.
:::

:::explain
Each column is the stack after one move, drawn top up, with the move number and transition below it. $X$s are blue and $z_0$ is grey. The first three columns grow by one $X$ each, through transitions 1, 2 and 2. Move 4 reads the 1 and pops an $X$. Moves 5 and 6 pop $X$s without reading, by transition 5, and move 7 pops $z_0$. Find the tallest stack and count its $X$s: one per 0 read.
:::

### The Variables {slides:L19-10} {#l19-two-state-variables}

[Slide 10](#slide:L19-10) lists the variables. Two states and two stack symbols give $2 \times 2 \times 2 = 8$ bracket variables, plus $S$: $8 + 1 = 9$.

| | end in $q_0$ | end in $q_1$ |
| :- | :- | :- |
| start $q_0$, pop $z_0$ | $[q_0 z_0 q_0]$ | $[q_0 z_0 q_1]$ |
| start $q_1$, pop $z_0$ | $[q_1 z_0 q_0]$ | $[q_1 z_0 q_1]$ |
| start $q_0$, pop $X$ | $[q_0 X q_0]$ | $[q_0 X q_1]$ |
| start $q_1$, pop $X$ | $[q_1 X q_0]$ | $[q_1 X q_1]$ |

### Start Rules and Popping Rules {slides:L19-11} {#l19-two-state-pop-rules}

[Slide 11](#slide:L19-11) adds the start rules, one per state: $S \to [q_0 z_0 q_0]$ and $S \to [q_0 z_0 q_1]$.

{slides:L19-12}

[Slide 12](#slide:L19-12) adds one rule for each popping transition, 3 to 6. A popping transition from $q$ to $p$ that reads $x$ and pops $A$ gives $[q A p] \to x$.

| Transition | Rule |
| :-: | :- |
| 3: $\delta(q_0, 1, X) = (q_1, \varepsilon)$ | $[q_0 X q_1] \to 1$ |
| 4: $\delta(q_1, 1, X) = (q_1, \varepsilon)$ | $[q_1 X q_1] \to 1$ |
| 5: $\delta(q_1, \varepsilon, X) = (q_1, \varepsilon)$ | $[q_1 X q_1] \to \varepsilon$ |
| 6: $\delta(q_1, \varepsilon, z_0) = (q_1, \varepsilon)$ | $[q_1 z_0 q_1] \to \varepsilon$ |

### Pushing Rules {slides:L19-13} {#l19-two-state-push-rules}

Transitions 1 and 2 each push 2 symbols, so each gives $|K|^2 = 2^2 = 4$ rules, one per choice of the two unknown states. [Slide 13](#slide:L19-13) shows the pattern for transition 1 with blank slots, $[q_0 z_0 \_] \to 0\,[q_0 X \_]\,[\_ z_0 \_]$, written four times.

{slides:L19-14}

For transition 1, $\delta(q_0, 0, z_0) = (q_0, Xz_0)$: the PDA reads 0 in $q_0$, replaces $z_0$ by $X$ over $z_0$, and stays in $q_0$. So the pattern is $[q_0 z_0 r_2] \to 0\,[q_0 X r_1]\,[r_1 z_0 r_2]$, where $r_1$ is the state in which the $X$ is gone and $r_2$ the state in which the new $z_0$ is gone. [Slide 14](#slide:L19-14) fills the four choices.

{slides:L19-15}

For transition 2, $\delta(q_0, 0, X) = (q_0, XX)$, the pattern is $[q_0 X r_2] \to 0\,[q_0 X r_1]\,[r_1 X r_2]$. [Slide 15](#slide:L19-15) shows it with blank slots, and [Slide 16](#slide:L19-16) fills the four choices.

{slides:L19-16}

{{fig:l19-push-rules}} lays out all eight rules by their state choices.

:::diagram l19-push-rules
The 8 pushing rules of transitions 1 and 2 (Slides 13 to 16), one row per choice of the states $r_1$ and $r_2$; rules that use a variable ending in $q_0$ are crossed out in red, because they turn out useless.
:::

:::explain
The left half is transition 1 and the right half transition 2. Each row fixes $r_1$, the state after the first pushed symbol is gone, and $r_2$, the state at the end. The amber $r_1$ appears twice in each rule: it ends the first bracket and starts the second. Rules whose brackets include a variable ending in $q_0$ are struck through in red; the two clean rows, with $r_1 = r_2 = q_1$, survive. Find the surviving rule of transition 2.
:::

| $r_1$ | $r_2$ | From transition 1 | From transition 2 |
| :- | :- | :- | :- |
| $q_0$ | $q_0$ | $[q_0 z_0 q_0] \to 0\,[q_0 X q_0]\,[q_0 z_0 q_0]$ | $[q_0 X q_0] \to 0\,[q_0 X q_0]\,[q_0 X q_0]$ |
| $q_1$ | $q_0$ | $[q_0 z_0 q_0] \to 0\,[q_0 X q_1]\,[q_1 z_0 q_0]$ | $[q_0 X q_0] \to 0\,[q_0 X q_1]\,[q_1 X q_0]$ |
| $q_0$ | $q_1$ | $[q_0 z_0 q_1] \to 0\,[q_0 X q_0]\,[q_0 z_0 q_1]$ | $[q_0 X q_1] \to 0\,[q_0 X q_0]\,[q_0 X q_1]$ |
| $q_1$ | $q_1$ | $[q_0 z_0 q_1] \to 0\,[q_0 X q_1]\,[q_1 z_0 q_1]$ | $[q_0 X q_1] \to 0\,[q_0 X q_1]\,[q_1 X q_1]$ |

So the grammar has $2 + 4 + 4 + 4 = 14$ rules: 2 start rules, 4 popping rules and 8 pushing rules.

### Removing Useless Variables {slides:L19-17} {#l19-useless}

Most of the bracket variables describe events that can never happen, and their rules only get in the way. A variable is useful only if it is generating, deriving some terminal string ([part 11](#l15-removing-null-unit-useless)). So mark the generating variables. First mark those with a rule whose right side is all terminals. Then, pass by pass, mark those with a rule whose right side is all terminals and marked variables.

| Pass | Newly marked | By the rule | Why |
| :-: | :- | :- | :- |
| 1 | $[q_0 X q_1]$, $[q_1 X q_1]$, $[q_1 z_0 q_1]$ | $[q_0 X q_1] \to 1$, $[q_1 X q_1] \to 1$, $[q_1 z_0 q_1] \to \varepsilon$ | right sides of terminals only |
| 2 | $[q_0 z_0 q_1]$ | $[q_0 z_0 q_1] \to 0\,[q_0 X q_1]\,[q_1 z_0 q_1]$ | both brackets marked in pass 1 |
| 3 | $S$ | $S \to [q_0 z_0 q_1]$ | marked in pass 2 |
| 4 | none | | every remaining rule has an unmarked bracket |

The variables never marked are the non-generating ones:

- $[q_1 X q_0]$ and $[q_1 z_0 q_0]$: **no rule at all** has them on the left. Nothing ever takes the machine from $q_1$ back to $q_0$.
- $[q_0 X q_0]$: both its rules contain $[q_0 X q_0]$ or $[q_1 X q_0]$ again.
- $[q_0 z_0 q_0]$: both its rules contain $[q_0 z_0 q_0]$ or $[q_1 z_0 q_0]$.

[Slide 17](#slide:L19-17) lists three useless symbols, $[q_0 z_0 q_0]$, $[q_0 X q_0]$ and $[q_1 z_0 q_0]$, and crosses out the 7 rules that use them. It leaves out $[q_1 X q_0]$, which is just as useless: it has no rule at all. That is an erratum, but it changes no rule, since the only rule using $[q_1 X q_0]$ is $[q_0 X q_0] \to 0\,[q_0 X q_1]\,[q_1 X q_0]$, already crossed out because of $[q_0 X q_0]$. All four useless variables end in $q_0$: once the machine leaves $q_0$ it never returns, so no event can end there.

The rules that survive are $14 - 7 = 7$.

### The Final Grammar {slides:L19-18} {#l19-final-grammar}

After the useless variables go, the grammar is small enough to rename. [Slide 18](#slide:L19-18) gives the **final grammar** and a modified grammar with short names: $A = [q_0 z_0 q_1]$, $B = [q_0 X q_1]$, $C = [q_1 X q_1]$, $D = [q_1 z_0 q_1]$.

| Final grammar | Modified grammar |
| :- | :- |
| $S \to [q_0 z_0 q_1]$ | $S \to A$ |
| $[q_0 X q_1] \to 1$ | $B \to 1$ |
| $[q_1 X q_1] \to 1$ | $C \to 1$ |
| $[q_1 X q_1] \to \varepsilon$ | $C \to \varepsilon$ |
| $[q_1 z_0 q_1] \to \varepsilon$ | $D \to \varepsilon$ |
| $[q_0 z_0 q_1] \to 0\,[q_0 X q_1]\,[q_1 z_0 q_1]$ | $A \to 0BD$ |
| $[q_0 X q_1] \to 0\,[q_0 X q_1]\,[q_1 X q_1]$ | $B \to 0BC$ |

Grouped: $S \to A$, $A \to 0BD$, $B \to 1 \mid 0BC$, $C \to 1 \mid \varepsilon$, $D \to \varepsilon$. It generates exactly $\{0^n1^m \mid 1 \le m \le n\}$, the language of the PDA (checked by program up to length 12). The reason: $B$ makes $0^k\,1\,C^k$, and each $C$ is 1 or nothing, so $B$ gives $0^k$ followed by between $1$ and $k + 1$ ones; $A$ adds one more 0 in front.

**Given.** The modified grammar; the strings $0001$ and $0011$.

**Find.** Leftmost derivations of both.

**Method.** Use $B \to 0BC$ once for each 0 after the first, end $B$ with $B \to 1$, then make each $C$ a 1 or $\varepsilon$ to get the right number of 1s.

For $0001$, with three 0s and one 1:

1. $S \Rightarrow A$.
2. $A \Rightarrow 0BD$.
3. $0BD \Rightarrow 00BCD$, by $B \to 0BC$.
4. $00BCD \Rightarrow 000BCCD$, by $B \to 0BC$.
5. $000BCCD \Rightarrow 0001CCD$, by $B \to 1$.
6. $0001CCD \Rightarrow 0001CD$, by $C \to \varepsilon$. Move 5 pops the first leftover $X$ without reading.
7. $0001CD \Rightarrow 0001D$, by $C \to \varepsilon$. Move 6 pops the second leftover $X$ without reading.
8. $0001D \Rightarrow 0001$, by $D \to \varepsilon$.

For $0011$, with two 0s and two 1s:

1. $S \Rightarrow A$.
2. $A \Rightarrow 0BD$.
3. $0BD \Rightarrow 00BCD$, by $B \to 0BC$.
4. $00BCD \Rightarrow 001CD$, by $B \to 1$.
5. $001CD \Rightarrow 0011D$, by $C \to 1$.
6. $0011D \Rightarrow 0011$, by $D \to \varepsilon$.

**Check.** In the [run on $0001$](#fig:l19-run-0001), compare the two $C \to \varepsilon$ expansions with the silent pops in columns 5 and 6. The last rule $D \to \varepsilon$ matches transition 6, which pops $z_0$ in column 7.

On $0011$, the first three moves reach $q_1$ with one 1 unread and $X$ on top. This is the first configuration where two transitions fit.

| Move or choice | Configuration after | Transition | Why |
| :- | :- | :-: | :- |
| Start | $(q_0, 0011, z_0)$ | | Start with $z_0$ on the stack. |
| 1 | $(q_0, 011, Xz_0)$ | 1 | Read 0 and push $X$ over $z_0$. |
| 2 | $(q_0, 11, XXz_0)$ | 2 | Read 0 and push a second $X$. |
| 3 | $(q_1, 1, Xz_0)$ | 3 | Read the first 1 and pop $X$. |
| Choice before move 4 | $(q_1, 1, Xz_0)$ | 4 or 5 | With $X$ on top, either read the 1 or pop without reading. |
| Read the 1, move 4 | $(q_1, \varepsilon, z_0)$ | 4 | Read the last 1 and pop $X$. |
| Read the 1, move 5 | $(q_1, \varepsilon, \varepsilon)$ | 6 | Pop $z_0$. The input and stack are empty. |
| Silent pop, move 4 | $(q_1, 1, z_0)$ | 5 | Pop $X$ and leave the 1 unread. |
| Silent pop, move 5 | $(q_1, 1, \varepsilon)$ | 6 | Pop $z_0$. The stack is empty and the 1 is still unread. |

The branch that reads the 1 establishes acceptance of $0011$. Its transition 4 matches $C \to 1$ in step 5 of the derivation. After the silent pop, the sole move just removes $z_0$, so that branch has no way to read the remaining 1.

:::pitfall Two mistakes in the construction
- **Choosing only "sensible" state chains.** It is tempting to write only the pushing rules that look right. But you cannot tell in advance which chains a run will use; the method is to add all $|K|^m$ and remove the useless ones afterwards. In this example the 4 rules of transition 1 included 3 useless ones and 1 needed one, and only the marking tells which.
- **Removing only the variables that have bad rules.** A variable with no rules at all, like $[q_1 X q_0]$, is also non-generating. Leaving it in changes nothing here, but in another grammar a rule using it would wrongly survive.
:::

:::question Configurations of a run {#l19-q-configurations}
For the PDA of Slide 9, write the sequence of configurations, with $\vdash$, for the input $011$, and say whether it is accepted by empty stack. Then do the same for $0011$ after replacing transition 5 by nothing (delete $\delta(q_1, \varepsilon, X) = (q_1, \varepsilon)$).
:::

:::solution
**Given.** Both runs start in $q_0$ with $z_0$ on the stack. For $011$, use all six transitions below. For $0011$, delete transition 5. Acceptance by empty stack requires all input read and the stack empty.

| Number | Transition |
| :-: | :- |
| 1 | $\delta(q_0, 0, z_0) = (q_0, Xz_0)$ |
| 2 | $\delta(q_0, 0, X) = (q_0, XX)$ |
| 3 | $\delta(q_0, 1, X) = (q_1, \varepsilon)$ |
| 4 | $\delta(q_1, 1, X) = (q_1, \varepsilon)$ |
| 5 | $\delta(q_1, \varepsilon, X) = (q_1, \varepsilon)$ |
| 6 | $\delta(q_1, \varepsilon, z_0) = (q_1, \varepsilon)$ |

**Find.** Both runs, configuration by configuration, and the answers.

**Method.** A configuration $(q, w, \gamma)$ gives the state $q$, unread input $w$ and stack $\gamma$ with its top at the left. Match the state, next input symbol and stack top to a transition. An $\varepsilon$ in the input slot reads nothing. In these two runs, at most one transition fits at each step.

**Run on $011$.** Move 1: in $q_0$ with 0 next and $z_0$ on top, transition 1 pushes $X$ over $z_0$: $(q_0, 011, z_0) \vdash (q_0, 11, Xz_0)$. Move 2: in $q_0$ with 1 next and $X$ on top, transition 3 pops $X$ and goes to $q_1$: $(q_1, 1, z_0)$.

| Move | Configuration after | Transition | Why |
| :-: | :- | :-: | :- |
| start | $(q_0, 011, z_0)$ | | start state, bottom marker |
| 1 | $(q_0, 11, Xz_0)$ | 1 | 0 with $z_0$ on top |
| 2 | $(q_1, 1, z_0)$ | 3 | 1 with $X$ on top |
| 3 | $(q_1, 1, \varepsilon)$ | 6 | only move with $z_0$ on top |

After move 3 the stack is empty but a 1 is still unread, and with an empty stack no transition applies. The other choice at move 3 does not exist: in $q_1$ with 1 next and $z_0$ on top, only transition 6 fits. So $011$ is **rejected**.

**Run on $0011$ without transition 5.** Move 1 reads the first 0 with $z_0$ on top and pushes $X$ over it. Move 2 reads the second 0 with $X$ on top and replaces it with $XX$.

| Move | Configuration after | Transition | Why |
| :-: | :- | :-: | :- |
| start | $(q_0, 0011, z_0)$ | | |
| 1 | $(q_0, 011, Xz_0)$ | 1 | first 0 |
| 2 | $(q_0, 11, XXz_0)$ | 2 | second 0 |
| 3 | $(q_1, 1, Xz_0)$ | 3 | first 1 |
| 4 | $(q_1, \varepsilon, z_0)$ | 4 | With transition 5 deleted, the move reads the second 1 and pops $X$. |
| 5 | $(q_1, \varepsilon, \varepsilon)$ | 6 | pop $z_0$ |

All input is read and the stack is empty: **accepted**.

**Check.** $011$ has one 0 and two 1s, so $m = 2 > 1 = n$, outside $\{0^n1^m \mid 1 \le m \le n\}$, which agrees with the rejection. $0011$ has $n = m = 2$; it never needed transition 5, so deleting it leaves the run intact.

**Answer.** $(q_0, 011, z_0) \vdash (q_0, 11, Xz_0) \vdash (q_1, 1, z_0) \vdash (q_1, 1, \varepsilon)$, stuck: $011$ is **rejected**. Without transition 5, $(q_0, 0011, z_0) \vdash^* (q_1, \varepsilon, \varepsilon)$ in 5 moves: $0011$ is **accepted**.
:::

:::question Converting a PDA for $0^n1^n$ {#l19-q-convert}
Take the PDA of Slide 9 without transition 5, so it has transitions 1, 2, 3, 4 and 6 only. Convert it to a CFG by the construction, remove the useless variables, rename, and give the language. Check the grammar on $0011$ and on $001$.
:::

:::solution
**Given.** $M' = (\{q_0, q_1\}, \{0, 1\}, \{z_0, X\}, \delta, q_0, z_0, \emptyset)$ with $\delta(q_0, 0, z_0) = (q_0, Xz_0)$, $\delta(q_0, 0, X) = (q_0, XX)$, $\delta(q_0, 1, X) = (q_1, \varepsilon)$, $\delta(q_1, 1, X) = (q_1, \varepsilon)$, $\delta(q_1, \varepsilon, z_0) = (q_1, \varepsilon)$.

**Find.** The CFG, simplified and renamed; $L(M')$; checks on $0011$ and $001$.

**Method.** Start rules, one rule per popping transition, $2^2 = 4$ rules per pushing transition; then mark generating variables and drop the rest.

1. **Start rules.** $S \to [q_0 z_0 q_0] \mid [q_0 z_0 q_1]$.
2. **Popping rules.** $[q_0 X q_1] \to 1$, $[q_1 X q_1] \to 1$, $[q_1 z_0 q_1] \to \varepsilon$. There is no $[q_1 X q_1] \to \varepsilon$ any more.
3. **Pushing rules.** The same 8 rules as for the full machine: $[q_0 z_0 r_2] \to 0\,[q_0 X r_1]\,[r_1 z_0 r_2]$ and $[q_0 X r_2] \to 0\,[q_0 X r_1]\,[r_1 X r_2]$ for $r_1, r_2 \in \{q_0, q_1\}$.
4. **Generating variables.** Pass 1 marks $[q_0 X q_1]$, $[q_1 X q_1]$, $[q_1 z_0 q_1]$; pass 2 marks $[q_0 z_0 q_1]$; pass 3 marks $S$. The variables ending in $q_0$ stay unmarked: $[q_1 X q_0]$ and $[q_1 z_0 q_0]$ have no rules, and every rule of $[q_0 X q_0]$ and $[q_0 z_0 q_0]$ contains a variable ending in $q_0$.
5. **Renamed.** With $A = [q_0 z_0 q_1]$, $B = [q_0 X q_1]$, $C = [q_1 X q_1]$, $D = [q_1 z_0 q_1]$: $S \to A$, $A \to 0BD$, $B \to 1 \mid 0BC$, $C \to 1$, $D \to \varepsilon$.
6. **The language.** Now $C$ is always 1, so $B$ gives $0^k\,1\,1^k = 0^k1^{k+1}$, and $A$ gives $0^{k+1}1^{k+1}$. So $L = \{0^n1^n \mid n \ge 1\}$: without transition 5 the machine cannot drop leftover $X$s.

**Check.** $0011$: $S \Rightarrow A \Rightarrow 0BD \Rightarrow 00BCD \Rightarrow 001CD \Rightarrow 0011D \Rightarrow 0011$, generated, and the PDA run in {{q:l19-q-configurations}} accepted it. $001$: after $A \Rightarrow 0BD$, using $B \to 1$ gives $01$, and using $B \to 0BC$ first gives at least $0011$; no derivation gives $001$. On the PDA, $(q_0, 001, z_0) \vdash (q_0, 01, Xz_0) \vdash (q_0, 1, XXz_0) \vdash (q_1, \varepsilon, Xz_0)$, and with $X$ on top and nothing to read no transition applies: rejected.

**Answer.** $S \to A$, $A \to 0BD$, $B \to 1 \mid 0BC$, $C \to 1$, $D \to \varepsilon$, which generates $\{0^n1^n \mid n \ge 1\}$; $0011$ is generated and $001$ is not, matching the machine.
:::

:::question Counting variables and rules {#l19-q-count}
A PDA has 3 states, a stack alphabet of 2 symbols, and among its transitions one that pushes 3 symbols, $\delta(q, a, A) \ni (p, B_1B_2B_3)$. How many variables does the construction create, how many start rules, and how many rules come from that one transition? Write one of them out in full.
:::

:::solution
**Given.** $|K| = 3$ states, say $\{s, t, u\}$ with start state $s$; $|\Gamma| = 2$; one transition $\delta(q, a, A) \ni (p, B_1B_2B_3)$ with $m = 3$.

**Find.** The number of variables, of start rules, and of rules from the transition; one such rule.

**Method.** Variables: one $[q A p]$ per state, stack symbol and state, plus $S$. Start rules: one per state. A push of $m$ symbols: one rule per choice of the $m$ unknown states.

1. **Variables.** $3 \times 3 \times 2 = 18$ bracket variables, and $18 + 1 = 19$ with $S$.
2. **Start rules.** One per final state of the run: $S \to [s\, z_0\, s]$, $S \to [s\, z_0\, t]$, $S \to [s\, z_0\, u]$: $3$ rules.
3. **Rules from the transition.** The unknown states are $q_2$, $q_3$ and $q_4$, each one of 3 states: $3 \times 3 \times 3 = 27$ rules.
4. **One rule.** With $q_2 = t$, $q_3 = u$, $q_4 = s$: $[q\, A\, s] \to a\,[p\, B_1\, t]\,[t\, B_2\, u]\,[u\, B_3\, s]$.

**Check.** The formula $|K|^m$ gives $3^3 = 27$, and the rule in step 4 has 3 brackets, one per pushed symbol, with the states chained $p \to t \to u \to s$.

**Answer.** **19** variables, **3** start rules, and **27** rules from the one transition, such as $[q A s] \to a\,[p B_1 t]\,[t B_2 u]\,[u B_3 s]$.
:::

:::question Why a variable needs its end state {#l19-q-end-state}
A classmate suggests simpler variables: $[q A]$, meaning "starting in $q$, pop $A$", with no end state. For the PDA of Slide 9, explain what goes wrong, using the variables $[q_0 X q_0]$ and $[q_0 X q_1]$.
:::

:::solution
**Answer.** Without the end state, the grammar cannot make the pushed symbols' events meet. The state where one popping event ends must be the state where the next one begins. $[q_0 X q_1]$ is a real event and $[q_0 X q_0]$ is impossible; a single variable $[q_0 X]$ would merge them and lose the information about where the run continues.

**Why.**

1. Transition 1 replaces $z_0$ by $X$ over $z_0$. The run must pop the $X$ and then pop $z_0$. Popping $z_0$ is only possible in $q_1$ (transition 6), so the $X$ event must end in $q_1$.
2. In the construction this shows: $[q_0 z_0 q_1] \to 0\,[q_0 X q_1]\,[q_1 z_0 q_1]$ is the useful rule, and $[q_0 X q_1] \Rightarrow 1$ is a real event (transition 3 reads 1 and ends in $q_1$).
3. $[q_0 X q_0]$ is non-generating: no run pops an $X$ and comes back to $q_0$, because no transition leads from $q_1$ to $q_0$.
4. With only $[q_0 X]$, the rule for transition 1 would be $[q_0 z_0] \to 0\,[q_0 X]\,[? \, z_0]$, and the second variable needs to know in which state the $X$ event ended. The name $[q_0 X]$ does not say, so the grammar could follow an $X$ event with a $z_0$ event that starts in the wrong state.
5. For a one-state machine, such as Slide 7's, the end state is always $q$, so nothing is lost there. The problem appears as soon as there are two states.

**Common wrong answer.** "The end state can be read off the transition." The transition says where the machine goes after its own move, $q_0$ for transition 1. Where it is when the pushed $X$ is finally popped depends on later moves, which is exactly what the end state of $[q_0 X q_1]$ records.
:::

{slides:L19-19}

:::question The practice PDA with bottom marker ⊥ {#l19-q-practice}
From Slide L19-19: convert the PDA $(\{q\}, \{0, 1\}, \{\bot, A, B\}, \delta, q, \emptyset)$, which accepts by empty stack, into a CFG, and simplify the result. Its transitions are $\delta(q, 0, \bot) = (q, A\bot)$, $\delta(q, 1, \bot) = (q, B\bot)$, $\delta(q, 0, A) = (q, AA)$, $\delta(q, 1, B) = (q, BB)$, $\delta(q, 1, A) = (q, \varepsilon)$, $\delta(q, 0, B) = (q, \varepsilon)$ and $\delta(q, \varepsilon, \bot) = (q, \varepsilon)$. Here $\bot$ is the bottom-of-stack symbol.
:::

:::solution
**Given.** One state $q$; stack alphabet $\{\bot, A, B\}$ with $\bot$ at the bottom at the start; the seven transitions above.

**Find.** The CFG of the construction, simplified.

**Method.** One state means every bracket is $[q\, Y\, q]$ and each push of 2 symbols gives $1^2 = 1$ rule; then rename.

1. **Variables.** $1 \times 1 \times 3 = 3$ brackets, and $3 + 1 = 4$ with $S$: $[q \bot q]$, $[q A q]$, $[q B q]$.
2. **Start rule.** $S \to [q \bot q]$.
3. **Pushing rules.**
   - $\delta(q, 0, \bot) = (q, A\bot)$ gives $[q \bot q] \to 0\,[q A q]\,[q \bot q]$.
   - $\delta(q, 1, \bot) = (q, B\bot)$ gives $[q \bot q] \to 1\,[q B q]\,[q \bot q]$.
   - $\delta(q, 0, A) = (q, AA)$ gives $[q A q] \to 0\,[q A q]\,[q A q]$.
   - $\delta(q, 1, B) = (q, BB)$ gives $[q B q] \to 1\,[q B q]\,[q B q]$.
4. **Popping rules.** $[q A q] \to 1$, $[q B q] \to 0$, $[q \bot q] \to \varepsilon$.
5. **Useless variables.** Pass 1 marks $[q A q]$, $[q B q]$ and $[q \bot q]$ by their popping rules; pass 2 marks $S$. All are generating, and all are reachable from $S$, so nothing is removed.
6. **Renamed.** Let $S$ stand for $[q \bot q]$ after the unit rule $S \to [q \bot q]$ is folded in, $A$ for $[q A q]$ and $B$ for $[q B q]$: $S \to 0AS \mid 1BS \mid \varepsilon$, $A \to 0AA \mid 1$, $B \to 1BB \mid 0$.

**Check.** This is the machine of Slide 7 with $Z$ written $\bot$, and the grammar is Slide 8's with the same renaming. Derive $10$: $S \Rightarrow 1BS \Rightarrow 10S \Rightarrow 10$. Run the PDA: $(q, 10, \bot) \vdash (q, 0, B\bot) \vdash (q, \varepsilon, \bot) \vdash (q, \varepsilon, \varepsilon)$, accepted. Both agree, and $10$ has one 0 and one 1.

**Answer.** $S \to 0AS \mid 1BS \mid \varepsilon$, $A \to 0AA \mid 1$, $B \to 1BB \mid 0$: the strings with as many 0s as 1s.
:::

## Quick Revision: PDA to CFG {slides:none} {#l19-rev-pda-to-cfg}

:::recap Configurations {#l19-rev-configurations}
- A configuration $(q, w, \gamma)$ holds the ==state==, the ==unread input== and the ==stack, top first==. [Configurations](#l19-configurations)
- If $\delta(q, a, X)$ contains $(p, \beta)$, then $(q, aw, X\gamma) \vdash$ ==$(p, w, \beta\gamma)$==. [Configurations](#l19-configurations)
- The slides' "ID" (instantaneous description) is the same as a ==configuration==. [Configurations](#l19-configurations)
:::

:::recap The construction {#l19-rev-construction}
- $[q A p] \Rightarrow^* w$ exactly when $M$ can go from $q$ to $p$ reading $w$ and ==popping $A$==. [Construction](#l19-pda-to-cfg)
- Start rules: ==$S \to [q_0\, z_0\, p]$== for every state $p$. [Rules](#l19-pda-to-cfg-rules)
- A popping transition $\delta(q, x, A) \ni (p, \varepsilon)$ gives ==$[q A p] \to x$==. [Rules](#l19-pda-to-cfg-rules)
- A push of $m$ symbols gives ==$\lvert K \rvert^m$== rules, one per chain of states. [Rules](#l19-pda-to-cfg-rules)
- Number of variables: ==$\lvert K \rvert^2 \lvert \Gamma \rvert + 1$==. [Construction](#l19-pda-to-cfg)
:::

:::recap The Slide 9 example {#l19-rev-example}
- 9 variables, ==14== rules before simplifying. [Pushing rules](#l19-two-state-push-rules)
- Useless: $[q_0 z_0 q_0]$, $[q_0 X q_0]$, $[q_1 z_0 q_0]$ and ==$[q_1 X q_0]$==, which the slide misses. [Useless](#l19-useless)
- Final: $S \to A$, $A \to 0BD$, ==$B \to 1 \mid 0BC$==, $C \to 1 \mid \varepsilon$, $D \to \varepsilon$. [Final grammar](#l19-final-grammar)
- The language is ==$\{0^n1^m \mid 1 \le m \le n\}$==. [Final grammar](#l19-final-grammar)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| instantaneous description | ID | #l19-configurations | The slides' name for a configuration $(q, w, \gamma)$ of a PDA: its state, the unread input, and the stack written top first. |
| turnstile | | #l19-configurations | The sign $\vdash$ for one move of a PDA between configurations; $\vdash^*$ means zero or more moves. |
| event | events | #l19-pop-idea | The net popping of one stack symbol, from a start state to an end state, while the stack below it is untouched. |
| net popping | | #l19-pop-idea | Popping a symbol after any symbols pushed above it have been popped again. |
| bracket variable | bracket variables | #l19-pda-to-cfg | A grammar variable $[q A p]$ that derives exactly the strings read while $M$ goes from $q$ to $p$ and pops $A$. |
| start rules | start rule | #l19-pda-to-cfg-rules | The rules $S \to [q_0\, z_0\, p]$, one for each state $p$. |
| popping rule | popping rules | #l19-pda-to-cfg-rules | The rule $[q A p] \to x$ made from a transition that reads $x$ and pops $A$ in one move. |
| pushing rule | pushing rules | #l19-pda-to-cfg-rules | A rule $[q A q_{m+1}] \to x\,[p B_1 q_2] \cdots [q_m B_m q_{m+1}]$ made from a push of $m$ symbols, for each chain of states. |
| final grammar | | #l19-final-grammar | The grammar left after removing useless variables, here renamed with single letters. |
| no rule at all | | | hide |
:::
