# Automatic section pins {#autopin-fixture}

:::diagram l14-tree-000111
The parse tree of 000111 in G1: S to 0S1, three times down the middle, and then S to epsilon.
:::

:::explain
Start at the root $S$ at the top. It has three children, $0$, $S$ and $1$, because the rule $S \to 0S1$ was used there. Follow the middle $S$ down: the same rule is used twice more, and the lowest $S$ has the single child $\varepsilon$. Read the leaves from left to right, skipping $\varepsilon$: they spell $000111$.
:::

### Properties of Parse Trees {slides:L14-7} {#l14-tree-properties}

The trees above were read informally. [Slide 7](#slide:L14-7) lists the rules every parse tree obeys, so that you can check a drawing.

- **Every internal node of the tree is labelled by a variable.** An internal node is one with children. Only variables get replaced, so only variables have children: in {{fig:l14-tree-000111}} every node with children is an $S$.
- **Every leaf node is labelled either by a terminal or by $\varepsilon$.** A leaf has no children, so it is something that was never replaced. A finished tree has no variable left as a leaf, because its leaf string must be a string of terminals.
- **If a leaf is labelled $\varepsilon$, then it is the only child of its parent.** An $\varepsilon$ leaf comes from a rule $A \to \varepsilon$, whose right side has nothing else in it. In {{fig:l14-tree-000111}} the $\varepsilon$ hangs alone under the lowest $S$.
- **If an internal node is labelled $A$ and its children are labelled $X_1, X_2, \dots, X_k$ in order from left to right, then $A \to X_1X_2 \dots X_k$ is a rule in the CFG.** This is the link between the tree and the grammar. The root of {{fig:l14-tree-000111}} has children $0, S, 1$, and $S \to 0S1$ is a rule of $G_1$.

## CYK working {#cyk-working}

:::diagram l16-cyk-layout
The position of each cell in a CYK table.
:::

{pin:none}

Two slides of the working write candidates that should not be there. On Slide 30 the pair $(X_{1,3}, X_{4,4})$ is $\emptyset \cdot \{B\}$, which gives no string, but the slide adds "B" to the candidate set. On Slide 32 the pairs $(X_{1,3}, X_{4,5})$ and $(X_{1,4}, X_{5,5})$ are written "$\{\emptyset, S, A\}$" and "$\{\emptyset, A, C\}$" and add $SA$ and $AC$. An empty cell joined with any cell gives nothing. The cells on the slides still come out right, because no rule has right side $B$, $SA$ or $AC$.

Keep {{fig:l16-cyk-layout}} in view while reading the correction. {#cyk-stop-first}

Read the two pairs for the corrected cell.

Follow [the cell layout](#fig:l16-cyk-layout) to the shorter cells. {#cyk-stop-last}

## CYK in the next section {#cyk-next}

Follow {{fig:l16-cyk-layout}} down the columns. {#cyk-next-first}

Compare the facing cells in the same row.

Read the top cell in {{fig:l16-cyk-layout}}. {#cyk-next-last}
