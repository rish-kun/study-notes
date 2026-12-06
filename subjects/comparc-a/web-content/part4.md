# ALU Design {slides:L10-1} {#l10-alu-design}

Every arithmetic, logical and comparison instruction in a processor flows through its arithmetic logic unit (ALU). Building a 32-bit ALU becomes straightforward when you design one 1-bit slice and replicate it 32 times with clean control wiring.

## One-Bit Logic Unit and the Full Adder {slides:L10-3} {#l10-logic-unit-and-adder}

[Slide 3](#slide:L10-3) sets the target for this chapter: designing a 32-bit ALU for six core instructions of the [MIPS instruction set](#l4-mips-instruction-set), namely `add`, `and`, `sub`, `or`, `slt` and `beq`. Rather than designing one huge 32-bit circuit all at once, we build up one function at a time inside a single 1-bit slice and then connect 32 slices together.

### Building a One-Bit Logic Unit with a Multiplexor {slides:L10-4} {#l10-logic-unit}

[Slide 4](#slide:L10-4) starts with the simplest pair of operations: bitwise `and` and bitwise `or` on 32-bit registers. Each output bit depends only on the matching input bits $a_i$ and $b_i$. We can therefore design one 1-bit logic unit with inputs $a$, $b$ and an operation selector, then place 32 identical copies side by side.

How does one circuit choose between two computed outputs? It computes both results in parallel and picks the wanted one with a **multiplexor** (a selector switch driven by a control input).

{slides:L10-5}

[Slide 5](#slide:L10-5) wires the 1-bit logic unit with a 2-to-1 multiplexor. Input $a$ and input $b$ feed both an `AND` gate for $a \cdot b$ and an `OR` gate for $a + b$. The `AND` output enters multiplexor input $0$, the `OR` output enters input $1$, and the 1-bit `Operation` control line chooses which one drives `Result`: `Operation = 0` selects `and`, and `Operation = 1` selects `or`. Replicating that unit 32 times with one shared `Operation` wire handles 32-bit registers with no wires between adjacent bits. {{fig:l10-logic-unit-mux}} shows the 1-bit unit on the left and the 32 parallel units on the right.

:::diagram l10-logic-unit-mux
One-bit logic unit for AND and OR using a 2-to-1 multiplexor (left) and 32 parallel units for 32-bit MIPS registers (right), from Slides 4 and 5.
:::

:::explain
Start on the left inside the dashed box. Inputs $a$ and $b$ branch to both the blue `AND` gate and the violet `OR` gate, which always evaluate in parallel. Follow their outputs into inputs $0$ and $1$ of the amber multiplexor, where the amber `Operation` line picks which value reaches the green `Result` wire. Look at the right side to see 32 identical blue slices driven by one shared `Operation` line with no carry connections between units.
:::

:::keyidea Compute in parallel, then select with a multiplexor {#l10-mux-idea}
A multi-function ALU does not switch gates off. Every operation block computes its output continuously, and a multiplexor selects which output becomes `Result`.
:::

### The One-Bit Full Adder {slides:L10-6} {#l10-full-adder-unit}

Bitwise `and` and `or` never pass information from one bit column to the next, whereas binary addition does: adding two bits at column $i$ can produce a carry into column $i + 1$. [Slide 6](#slide:L10-6) notes three practical hardware design goals before choosing a gate circuit: avoid too many inputs on a single gate, avoid too many gate levels in series, and keep the circuit clear to understand.

To add two 1-bit inputs $a$ and $b$ together with an incoming carry $c_{\text{in}}$ (`CarryIn`), we build a **full adder** with two 1-bit outputs: `Sum` and `CarryOut` ($c_{\text{out}}$). Think of counting how many of the three input bits ($a$, $b$, $c_{\text{in}}$) equal $1$: `Sum` is $1$ when that count is odd ($1$ or $3$), and `CarryOut` is $1$ when at least two of the three inputs equal $1$ ($2$ or $3$). Listing all $2^3 = 8$ input combinations gives the full adder truth table:

| $a$ | $b$ | $c_{\text{in}}$ | Count of $1$s | $\text{Sum}$ | $c_{\text{out}}$ |
| :-: | :-: | :-: | :-: | :-: | :-: |
| $0$ | $0$ | $0$ | $0$ | $0$ | $0$ |
| $0$ | $0$ | $1$ | $1$ | $1$ | $0$ |
| $0$ | $1$ | $0$ | $1$ | $1$ | $0$ |
| $0$ | $1$ | $1$ | $2$ | $0$ | $1$ |
| $1$ | $0$ | $0$ | $1$ | $1$ | $0$ |
| $1$ | $0$ | $1$ | $2$ | $0$ | $1$ |
| $1$ | $1$ | $0$ | $2$ | $0$ | $1$ |
| $1$ | $1$ | $1$ | $3$ | $1$ | $1$ |

Reading the four rows where $\text{Sum} = 1$ gives the sum-of-products equation on [Slide 6](#slide:L10-6), which simplifies cleanly using **exclusive OR** (XOR), written $\oplus$. Reading the rows where $c_{\text{out}} = 1$ gives the three pairwise product terms (majority logic).

:::formula One-bit full adder equations {#l10-full-adder-formula}
$$
\text{Sum} = a \cdot \overline{b} \cdot \overline{c_{\text{in}}} + \overline{a} \cdot b \cdot \overline{c_{\text{in}}} + \overline{a} \cdot \overline{b} \cdot c_{\text{in}} + a \cdot b \cdot c_{\text{in}} = a \oplus b \oplus c_{\text{in}}
$$
$$
c_{\text{out}} = a \cdot b + a \cdot c_{\text{in}} + b \cdot c_{\text{in}}
$$
For $a = 1$, $b = 1$ and $c_{\text{in}} = 0$, we get $\text{Sum} = 1 \oplus 1 \oplus 0 = 0$ and $c_{\text{out}} = 1 + 0 + 0 = 1$, representing $1 + 1 = 10_2$.
:::

{{fig:l10-full-adder}} draws the full adder block symbol from [Slide 6](#slide:L10-6) beside its gate-level implementation.

:::diagram l10-full-adder
One-bit full adder from Slide 6: block symbol on the left and gate-level implementation of Sum and CarryOut on the right.
:::

:::explain
Start at the amber `+` block on the left, which takes $a$, $b$ and blue `CarryIn` ($c_{\text{in}}$) and outputs green `Sum` and red `CarryOut` ($c_{\text{out}}$). Look to the right for the gates inside it. Two green `XOR` gates in series compute $a \oplus b \oplus c_{\text{in}}$ along the top path. Below them, three blue `AND` gates compute the pairwise products $a \cdot b$, $a \cdot c_{\text{in}}$ and $b \cdot c_{\text{in}}$, feeding a red 3-input `OR` gate to produce $c_{\text{out}}$.
:::

{slides:L10-6}

:::question Verifying full adder equations and carry independence {#l10-q-full-adder-verify}
Consider the 1-bit full adder equations from [Slide 6](#slide:L10-6).

- **(a)** Evaluate both the four-term sum-of-products equation for $\text{Sum}$ and the compact $\text{XOR}$ form $a \oplus b \oplus c_{\text{in}}$, along with $c_{\text{out}}$, for $(a, b, c_{\text{in}}) = (1, 0, 1)$ and $(1, 1, 1)$.
- **(b)** Why can 32 copies of the 1-bit logic unit for `and` and `or` operate with zero wires between slices, whereas 32 copies of the full adder cannot?
:::

:::solution
**Given.** Two input triples for a 1-bit full adder: Case 1 has $(a, b, c_{\text{in}}) = (1, 0, 1)$ and Case 2 has $(a, b, c_{\text{in}}) = (1, 1, 1)$.

**Find.** (a) $\text{Sum}$ by both formulas and $c_{\text{out}}$ for both triples. (b) Why `and`/`or` need no inter-slice wires while addition does.

**Method.** Substitute each triple into the four minterms of $\text{Sum}$, into $a \oplus b \oplus c_{\text{in}}$, and into $c_{\text{out}} = a \cdot b + a \cdot c_{\text{in}} + b \cdot c_{\text{in}}$.

**(a) Evaluating both triples.**

1. **Case 1 $(1, 0, 1)$, sum-of-products $\text{Sum}$:** $(1 \cdot 1 \cdot 0) + (0 \cdot 0 \cdot 0) + (0 \cdot 1 \cdot 1) + (1 \cdot 0 \cdot 1) = 0 + 0 + 0 + 0 = \mathbf{0}$.
2. **Case 1 $(1, 0, 1)$, XOR $\text{Sum}$:** $1 \oplus 0 \oplus 1 = 1 \oplus 1 = \mathbf{0}$.
3. **Case 1 $(1, 0, 1)$, carry out:** $c_{\text{out}} = (1 \cdot 0) + (1 \cdot 1) + (0 \cdot 1) = 0 + 1 + 0 = \mathbf{1}$.
4. **Case 2 $(1, 1, 1)$, sum-of-products $\text{Sum}$:** $(1 \cdot 0 \cdot 0) + (0 \cdot 1 \cdot 0) + (0 \cdot 0 \cdot 1) + (1 \cdot 1 \cdot 1) = 0 + 0 + 0 + 1 = \mathbf{1}$.
5. **Case 2 $(1, 1, 1)$, XOR $\text{Sum}$:** $1 \oplus 1 \oplus 1 = 0 \oplus 1 = \mathbf{1}$.
6. **Case 2 $(1, 1, 1)$, carry out:** $c_{\text{out}} = (1 \cdot 1) + (1 \cdot 1) + (1 \cdot 1) = 1 + 1 + 1 = \mathbf{1}$.

**(b) Why logic units need no wires between slices.**

1. In bitwise `and` and `or`, output bit $i$ depends strictly on $a_i$ and $b_i$; bit column $i - 1$ never affects column $i$.
2. In binary addition, whenever column $i - 1$ sums to $2$ or $3$, it produces a carry bit $c_i = 1$ that must enter column $i$'s full adder to get the correct sum bit.

**Check.** Add the three bits in binary: Case 1 gives $1 + 0 + 1 = 2 = 10_2$ ($c_{\text{out}} = 1$, $\text{Sum} = 0$); Case 2 gives $1 + 1 + 1 = 3 = 11_2$ ($c_{\text{out}} = 1$, $\text{Sum} = 1$). Both match steps 1 to 6.

**Answer.** (a) For $(1, 0, 1)$, **$\text{Sum} = 0$ and $c_{\text{out}} = 1$**; for $(1, 1, 1)$, **$\text{Sum} = 1$ and $c_{\text{out}} = 1$**. Both forms of $\text{Sum}$ agree.

(b) Bitwise `and` and `or` are independent across bit positions, whereas binary addition passes carries from each bit column to the next higher bit column.
:::

## Building the 32-Bit Ripple-Carry ALU with Subtraction {slides:L10-7} {#l10-ripple-alu-and-sub}

With both the logic gates and the full adder in hand, [Slide 7](#slide:L10-7) combines them inside one 1-bit ALU slice and links 32 slices into a 32-bit ALU. [Slide 8](#slide:L10-8) then adds subtraction without building a separate subtractor circuit.

### One-Bit ALU for AND, OR, ADD and the 32-Bit Ripple-Carry Chain {slides:L10-7} {#l10-ripple-carry}

Adding the full adder to our 1-bit logic unit gives three candidate outputs: `AND` on input $0$, `OR` on input $1$, and the full adder's `Sum` on input $2$. Selecting among three inputs requires a 2-bit `Operation` control line ($00_2 = 0$, $01_2 = 1$, $10_2 = 2$; input $11_2 = 3$ is left free for `slt` shortly). {{fig:l10-alu-1bit-add}} shows this 1-bit slice from [Slide 7](#slide:L10-7).

:::diagram l10-alu-1bit-add
One-bit ALU supporting AND (0), OR (1) and ADD (2) selected by a 2-bit Operation control line, from Slide 7.
:::

:::explain
Start at the left inputs $a$ and $b$, which split to feed the blue `AND` gate, the violet `OR` gate and the green `Adder` block together. Follow the blue `CarryIn` wire from the top into the adder and the red `CarryOut` wire leaving the bottom. All three unit outputs enter inputs $0$, $1$ and $2$ of the amber multiplexor, where the 2-bit amber `Operation` line selects the green `Result`.
:::

To build a 32-bit ALU, we stack 32 copies of this 1-bit slice, from `ALU0` at the **least significant bit** (LSB) to `ALU31` at the most significant bit (MSB). The 2-bit `Operation` bus broadcasts to all 32 slices simultaneously, while `CarryOut` of each slice connects directly to `CarryIn` of the next higher slice (`ALU0` to `ALU1`, `ALU1` to `ALU2`, up to `ALU31`). Because a carry generated at bit $0$ can propagate stage by stage across all 32 slices, this structure is called a **ripple-carry ALU** ([Slide 7](#slide:L10-7)). {{fig:l10-ripple-32bit}} draws this 32-bit carry chain.

:::diagram l10-ripple-32bit
Thirty-two-bit ripple-carry ALU from Slide 7: 32 copies of the 1-bit ALU chained from CarryOut to the next CarryIn.
:::

:::explain
Trace the red carry arrows from left to right starting at `CarryIn` ($c_0$) into blue `ALU0`, passing $c_1$, $c_2$ and onward through $c_{31}$ into `ALU31` to produce `CarryOut` ($c_{32}$). Along the top, the amber 2-bit `Operation` bus drops into every slice in parallel alongside its bit pair $a_i$ and $b_i$. Look along the bottom to read the 32 green output bits $\text{Result}_0$ through $\text{Result}_{31}$.
:::

### Adding Subtraction with Binvert {slides:L10-8} {#l10-subtraction-binvert}

How should the ALU compute $a - b$? From [Arithmetic for Computers](#l7-arithmetic-for-computers), negating a two's complement integer takes one shortcut: invert every bit of $b$ and add $1$, so $a - b = a + (-b) = a + \overline{b} + 1$.

[Slide 8](#slide:L10-8) turns that shortcut directly into hardware with almost no extra gates. Inside every 1-bit slice, we insert an inverter (`NOT` gate) and a 2-to-1 multiplexor on input $b$, controlled by a 1-bit signal called **`Binvert`**:

- When `Binvert = 0`, the multiplexor passes $b$ unchanged (for `and`, `or` and `add`).
- When `Binvert = 1`, the multiplexor passes $\overline{b}$ into the slice's gates and full adder.

To supply the `$+1$` of two's complement negation, we simultaneously set `CarryIn` of the least significant slice (`ALU0`) to $1$. That single bit enters column $0$'s full adder, computing $a + \overline{b} + 1 = a - b$ using the exact same 32-bit adder hardware! {{fig:l10-alu-1bit-binvert}} shows the extended 1-bit slice from [Slide 8](#slide:L10-8).

:::diagram l10-alu-1bit-binvert
One-bit ALU extended with Binvert and a 2-to-1 multiplexor on input b to support two's complement subtraction, from Slide 8.
:::

:::explain
Start at input $b$ on the bottom left. It feeds input $0$ of the red 2-to-1 multiplexor directly and passes through the red `NOT` gate into input $1$, controlled by the red `Binvert` line from the top. Follow the red wire leaving that multiplexor upward to see that the chosen value ($b$ or $\overline{b}$) drives the blue `AND` gate, the violet `OR` gate and the green `Adder`, whose outputs still go to the amber `Operation` multiplexor.
:::

{slides:L10-8}

:::question Tracing a 4-bit ripple-carry subtraction slice by slice {#l10-q-trace-4bit-sub}
A 4-bit ripple-carry ALU computes $6 - 3$ in two's complement (`a = 0110`, `b = 0011`) with `Binvert = 1`, `CarryIn` ($c_0$) $= 1$, and `Operation = 10` (`add` path).

- **(a)** Trace every slice from `ALU0` (LSB) to `ALU3` (MSB), recording $a_i$, $b_i$, $\overline{b_i}$, $c_{\text{in},i}$, $\text{Sum}_i$ and $c_{\text{out},i}$ in a table, and state the 4-bit signed result.
- **(b)** At `ALU3`, `CarryOut` ($c_4$) equals $1$. Does that carry out mean signed overflow occurred? Explain why or why not.
:::

:::solution
**Given.** 4-bit signed inputs $a = +6 = 0110_2$ and $b = +3 = 0011_2$; subtraction control settings `Binvert = 1`, $c_0 = 1$, `Operation = 10`.

**Find.** (a) Bit-by-bit ripple trace across `ALU0` to `ALU3` and the 4-bit result. (b) Whether $c_4 = 1$ indicates signed overflow.

**Method.** Invert every bit of $b$ to get $\overline{b}$, then evaluate $\text{Sum}_i = a_i \oplus \overline{b_i} \oplus c_{\text{in},i}$ and $c_{\text{out},i} = a_i \cdot \overline{b_i} + a_i \cdot c_{\text{in},i} + \overline{b_i} \cdot c_{\text{in},i}$ from bit $0$ to bit $3$.

**(a) Slice-by-slice ripple trace.**

1. **Bitwise inversion of $b = 0011_2$:** $\overline{b} = \mathbf{1100_2}$ ($\overline{b_3}\overline{b_2}\overline{b_1}\overline{b_0} = 1, 1, 0, 0$).
2. **`ALU0` ($a_0 = 0$, $\overline{b_0} = 0$, $c_0 = 1$):** $\text{Sum}_0 = 0 \oplus 0 \oplus 1 = 1$, $c_1 = 0$.
3. **`ALU1` ($a_1 = 1$, $\overline{b_1} = 0$, $c_1 = 0$):** $\text{Sum}_1 = 1 \oplus 0 \oplus 0 = 1$, $c_2 = 0$.
4. **`ALU2` ($a_2 = 1$, $\overline{b_2} = 1$, $c_2 = 0$):** $\text{Sum}_2 = 1 \oplus 1 \oplus 0 = 0$, $c_3 = 1$.
5. **`ALU3` ($a_3 = 0$, $\overline{b_3} = 1$, $c_3 = 1$):** $\text{Sum}_3 = 0 \oplus 1 \oplus 1 = 0$, $c_4 = 1$.

Collected ripple trace:

| Slice | $a_i$ | $b_i$ | $\overline{b_i}$ | $c_{\text{in},i}$ | $\text{Sum}_i$ | $c_{\text{out},i}$ |
| :- | :-: | :-: | :-: | :-: | :-: | :-: |
| `ALU0` | $0$ | $1$ | $0$ | $1$ | $1$ | $0$ |
| `ALU1` | $1$ | $1$ | $0$ | $0$ | $1$ | $0$ |
| `ALU2` | $1$ | $0$ | $1$ | $0$ | $0$ | $1$ |
| `ALU3` | $0$ | $0$ | $1$ | $1$ | $0$ | $1$ |

Reading $\text{Sum}_3\text{Sum}_2\text{Sum}_1\text{Sum}_0$ gives **$0011_2 = +3$**.

**(b) Why $c_4 = 1$ is not signed overflow.**

1. In two's complement subtraction ($a + \overline{b} + 1$), a carry out of the MSB is normal whenever $a \ge b$ in unsigned magnitude, and it is discarded.
2. Signed overflow happens only when the carry into the MSB differs from the carry out of the MSB. Here $c_{\text{in},3} = 1$ and $c_{\text{out},3} = 1$, so $c_{\text{in},3} \oplus c_{\text{out},3} = 1 \oplus 1 = \mathbf{0}$ (no overflow).

**Check.** Compute $-3$ directly in 4-bit two's complement: $\overline{0011} + 1 = 1100 + 0001 = 1101_2$. Adding $0110_2 + 1101_2 = 10011_2$; dropping the 5th carry bit leaves $0011_2 = +3$, which equals $6 - 3$.

**Answer.** (a) The 4-bit ALU outputs **$0011_2$ ($+3$)** with carry chain $c_0..c_4 = 1, 0, 0, 1, 1$.

(b) **No.** Because $c_{\text{in},3} = c_{\text{out},3} = 1$, no signed overflow occurred; the MSB carry out is simply dropped in two's complement subtraction.
:::

## Tailoring the ALU for slt, Overflow and Equality {slides:L10-9} {#l10-slt-overflow-equality}

A general arithmetic unit can already run `and`, `or`, `add` and `sub`. To complete the six MIPS instructions on [Slide 3](#slide:L10-3), we still need two MIPS-specific comparisons: set-on-less-than (`slt`) and test for equality (`beq`).

### Supporting Set-on-Less-Than (slt) {slides:L10-9} {#l10-slt-support}

Consider `slt $t0, $t3, $t4` ([Slide 9](#slide:L10-9)), which sets `$t0` to $1$ when `$t3` is less than `$t4` as signed two's complement integers, and to $0$ otherwise. The algebraic idea is simple: $rs < rt \iff rs - rt < 0$. Because the ALU can already subtract $rs - rt$, it might seem enough to check the MSB (sign bit) of $rs - rt$, which is $1$ for every negative two's complement number.

That simple sign check works ONLY when subtraction does not overflow! When signed subtraction overflows, the result wraps past the representable range and flips the sign bit to the opposite value (see [Arithmetic for Computers](#l7-arithmetic-for-computers)). [Slide 9](#slide:L10-9) states the two exact cases after computing $rs - rt$:

- **If no overflow:** $rs < rt \iff \text{MSB}(rs - rt) = 1$.
- **If overflow:** $rs < rt \iff \text{MSB}(rs - rt) = 0$.

Notice that flipping a bit whenever an `Overflow` flag is $1$ is the exact definition of `XOR`! That gives the single hardware equation for the **`Set` bit** computed inside `ALU31` ([Slide 9](#slide:L10-9)):

:::formula Set bit for slt {#l10-set-bit-formula}
$$
\text{Set} = \text{MSB}(rs - rt) \oplus \text{Overflow}
$$
When `Overflow = 0`, $\text{Set} = \text{MSB}(rs - rt)$; when `Overflow = 1`, $\text{Set} = \overline{\text{MSB}(rs - rt)}$.
:::

:::example Two 4-bit slt comparisons from Slide 9: no overflow versus overflow {#l10-ex-slt-slide9}
**Given.** From [Slide 9](#slide:L10-9), two 4-bit two's complement subtractions (4-bit signed range is $-8$ to $+7$):
- Case A: $5 - 6$, where $+5 = 0101_2$ and $+6 = 0110_2$.
- Case B: $-7 - 6$, where $-7 = 1001_2$ and $+6 = 0110_2$.

**Find.** The 4-bit subtraction result, whether overflow occurs, and the `Set` bit for `slt` in each case.

**Method.** Negate $+6$ in 4-bit two's complement ($-6 = \overline{0110} + 1 = 1001 + 1 = 1010_2$), add to $a$, check whether the true difference fits in $[-8, +7]$ (and verify via $c_{\text{in},3} \oplus c_{\text{out},3}$), then compute $\text{Set} = \text{Sum}_3 \oplus \text{Overflow}$.

1. **Case A ($5 - 6$) binary sum:** $0101_2 + 1010_2 = \mathbf{1111_2}$ ($-1$), with MSB carries $c_{\text{in},3} = 0$ and $c_{\text{out},3} = 0$.
2. **Case A overflow and `Set`:** $\text{Overflow} = 0 \oplus 0 = 0$; since $\text{Sum}_3 = 1$, $\text{Set} = 1 \oplus 0 = \mathbf{1}$.
3. **Case B ($-7 - 6$) binary sum:** $1001_2 + 1010_2 = 10011_2$, leaving 4-bit sum $\mathbf{0011_2}$ ($+3$), with MSB carries $c_{\text{in},3} = 0$ and $c_{\text{out},3} = 1$.
4. **Case B overflow and `Set`:** $\text{Overflow} = 0 \oplus 1 = 1$ (true answer $-13$ is outside $[-8, +7]$); since $\text{Sum}_3 = 0$, $\text{Set} = 0 \oplus 1 = \mathbf{1}$.

**Check.** Compare the original signed numbers directly: in Case A, $5 < 6$ is true so `slt` must output $1$; in Case B, $-7 < 6$ is also true so `slt` must output $1$. Without XORing `Overflow` in Case B, the wrapped sign bit $\text{Sum}_3 = 0$ would wrongly report $0$!

**Answer.** Case A gives sum **$1111_2$** (`Overflow = 0`, **`Set = 1`**). Case B gives wrapped sum **$0011_2$** (`Overflow = 1`, **`Set = 1`**). Both correctly yield `slt` result $0001_2$.
:::

:::widget twos-adder preset=l10-9a
Inspect 5 minus 6 bit by bit and check that CarryIn to the MSB and CarryOut of the MSB are both 0, so Overflow is 0 and Set equals Sum3.
:::

:::widget twos-adder preset=l10-9b
Inspect minus 7 minus 6 and watch CarryIn to the MSB (0) differ from CarryOut (1), raising Overflow to 1 and flipping Sum3 (0) into Set = 1.
:::

How does that single `Set` bit from `ALU31` become the 32-bit `slt` output $000\dots001_2$ or $000\dots000_2$?

{slides:L10-10}

[Slide 10](#slide:L10-10) uses the free input $3$ (`Operation = 11`) of every 1-bit slice's 4-to-1 multiplexor and labels it **`Less`**:

- On `ALU1` through `ALU31` (the 31 upper bits), `Less` is hardwired permanently to $0$, so bits $1$ through $31$ of `Result` are always $0$ during `slt`.
- On `ALU0` (the LSB), `Less` receives the `Set` wire routed back from `ALU31`, so $\text{Result}_0 = \text{Set}$.

Watch for one subtle diagram detail explicitly warned about on [Slide 10](#slide:L10-10). The classic textbook drawing inside `ALU31` taps `Set` straight off the adder's `Sum` output without drawing the `XOR` gate with `Overflow`. [Slide 10](#slide:L10-10) corrects that drawing in text, reminding us that `Set` is NOT the raw adder output: it must be $\text{Sum}_{31} \oplus \text{Overflow}$. Notice also that while [Slide 10](#slide:L10-10) writes "most significant Result bit", it means the MSB **adder sum bit** ($\text{Sum}_{31}$), because during `slt` the mux output $\text{Result}_{31}$ is hardwired to `Less` $= 0$. {{fig:l10-slt-msb-lsb}} draws both slice types with the corrected `XOR` gate included in `ALU31`.

:::diagram l10-slt-msb-lsb
One-bit ALU slices for slt from Slides 10 and 11: bits 0 to 30 with Less input (left) and bit 31 with overflow detection and Set output (right).
:::

:::explain
Start on the left (`ALU0` to `ALU30`), where the amber multiplexor now has four inputs ($0$ to $3$) and red `Less` enters input $3$. Look at the right panel (`ALU31`), where input $3$ is tied to $0$, a red `Overflow det.` block computes $c_{\text{in},31} \oplus c_{\text{out},31}$, and a violet `XOR` gate combines green $\text{Sum}_{31}$ with red `Overflow` to drive the violet `Set` output back to `ALU0`.
:::

### Overflow Detection and the Equality Test for beq {slides:L10-11} {#l10-overflow-and-beq}

[Slide 11](#slide:L10-11) asks how `ALU31` builds its overflow detection block and invites you to verify the formula:

:::formula Hardware overflow detection in ALU31 {#l10-overflow-formula}
$$
\text{Overflow} = c_{\text{in},31} \oplus c_{\text{out},31}
$$
Signed two's complement overflow occurs if and only if the carry into the MSB differs from the carry out of the MSB.
:::

Verify this rule across every sign combination of the two inputs entering `ALU31` (let $x$ be $a_{31}$ and $y$ be $b_{31}$ for `add`, or $\overline{b_{31}}$ for `sub`):

| Sign bits entering `ALU31` ($x, y$) | $c_{\text{in},31}$ | $\text{Sum}_{31}$ | $c_{\text{out},31}$ | $c_{\text{in},31} \oplus c_{\text{out},31}$ | True signed overflow? |
| :-: | :-: | :-: | :-: | :-: | :- |
| Positive + Positive ($0, 0$) | $0$ | $0$ | $0$ | $0$ | No (sum stays positive) |
| Positive + Positive ($0, 0$) | $1$ | $1$ | $0$ | **$1$** | **Yes** (sign flipped to negative) |
| Negative + Negative ($1, 1$) | $0$ | $0$ | $1$ | **$1$** | **Yes** (sign flipped to positive) |
| Negative + Negative ($1, 1$) | $1$ | $1$ | $1$ | $0$ | No (sum stays negative) |
| Opposite signs ($0, 1$ or $1, 0$) | $0$ | $1$ | $0$ | $0$ | No (opposite signs never overflow) |
| Opposite signs ($0, 1$ or $1, 0$) | $1$ | $0$ | $1$ | $0$ | No (opposite signs never overflow) |

Every single row matches! Because `ALU31` already receives $c_{\text{in},31}$ and computes $c_{\text{out},31}$, overflow detection costs just one `XOR` gate inside `ALU31`.

Next, [Slide 11](#slide:L10-11) turns to the branch-on-equal instruction `beq $t5, $t6, Label`. Just like `slt`, equality reuses subtraction: $rs = rt \iff rs - rt = 0$. Two 32-bit registers are equal if and only if subtracting them produces all 32 `Result` bits equal to $0$.

{slides:L10-12}

[Slide 12](#slide:L10-12) adds two final refinements to complete the 32-bit MIPS ALU:

1. **Combining `Binvert` and `ALU0`'s `CarryIn` into `Bnegate`:** Across all five ALU operations, `Binvert` and `ALU0`'s `CarryIn` are always both $0$ for `and`, `or` and `add`, or both $1$ for `sub` and `slt`. Merging them into one 1-bit control wire called **`Bnegate`** simplifies the control interface to just $3$ bits (`Bnegate` plus 2-bit `Operation`).
2. **Adding the `Zero` flag for equality:** Feeding all 32 output wires from `Result0` through `Result31` into a 32-input `NOR` gate (a 32-input `OR` gate followed by an inverter) produces a 1-bit output called **`Zero`**:
$$
\text{Zero} = \overline{\text{Result}_0 + \text{Result}_1 + \cdots + \text{Result}_{31}}
$$
`Zero = 1` if and only if every one of the 32 result bits is $0$. During `beq`, the processor runs `sub` (`Bnegate = 1`, `Operation = 10`) and branches whenever `Zero = 1`.

{{fig:l10-complete-32bit-alu}} assembles the complete 32-bit MIPS ALU from [Slide 12](#slide:L10-12).

:::diagram l10-complete-32bit-alu
Complete 32-bit MIPS ALU from Slide 12 combining Bnegate, the Set-to-Less loop for slt, overflow detection and the 32-input NOR gate for Zero.
:::

:::explain
Start at the top left where the red `Bnegate` wire simultaneously feeds `CarryIn` at the top of `ALU0` and the `Binvert` input of every blue slice from `ALU0` to `ALU31`. Follow the amber 2-bit `Operation` bus feeding all slices from the right, and trace the violet `Set` wire looping from `ALU31` all the way around to `ALU0`'s `Less` input while `ALU1` through `ALU31` tie `Less` to $0$. On the right, all 32 green `Result` lines enter the blue 32-input `NOR` gate to generate the blue `Zero` output, while `ALU31` outputs red `Overflow`.
:::

To hide internal wiring when building a full processor datapath in later chapters, [Slide 12](#slide:L10-12) packages this circuit into a single V-notch ALU symbol controlled by its 3-bit `ALU control lines` table. {{fig:l10-alu-symbol-control}} shows both the symbol and the exact control table from [Slide 12](#slide:L10-12). Later chapters extend this 3-bit code with an `Ainvert` bit for `nor`, making 4 control lines, while this lecture uses the 3 lines below.

:::diagram l10-alu-symbol-control
Standard 32-bit MIPS ALU symbol (left) and the 3-bit ALU control line table (right) from Slide 12.
:::

:::explain
Look at the blue V-notch ALU symbol on the left. Two 32-bit operands $a$ and $b$ enter from the left, while the 3-bit amber `ALU operation` control bus enters from the top. `Zero`, 32-bit `Result`, `Overflow` and `CarryOut` leave on the right and bottom. Read the table on the right row by row to see how `Bnegate` ($0$ or $1$) and 2-bit `Operation` ($00$ to $11$) select each of the five functions (`and`, `or`, `add`, `sub`, `slt`).
:::

:::pitfall Common mistakes with ALU control and flags {#l10-alu-pitfalls}
- **Using `Operation = 11` with `Bnegate = 0` for `slt`.** Because `slt` tests $rs - rt < 0$, the adder inside the ALU MUST subtract. Setting `Bnegate = 0` adds $rs + rt$ instead of subtracting, producing a garbage `Set` bit.
- **Confusing `Zero` with `Result = 0` on `slt`.** During `beq`, `Zero = 1` means `$t5 == $t6` because `$t5 - $t6 = 0`. During `slt`, `Zero = 1` means `Result = 0`, which happens when `$t3 >= $t4` (not less than).
:::

### Hardware Realities: Parallel Gates, Fan-In and Critical Path {slides:L10-13} {#l10-hardware-realities}

[Slide 13](#slide:L10-13) closes by stepping back from logic equations to physical hardware performance:

- **All gates are always working:** Even when `Operation = 00` selects `AND`, the `OR` gate, the full adder, the overflow `XOR` and the 32-input `NOR` still receive voltages and switch continuously.
- **Fan-in limits gate speed:** The speed of an individual logic gate depends on its **fan-in** (its number of inputs). A 32-input `OR` gate cannot be built as one flat gate without being slow; real hardware builds it as a tree of smaller gates.
- **Critical path sets circuit delay:** The total delay of a combinational circuit is governed by its **critical path**, the longest chain of gates in series from any input to any output.
- **Organization drives hardware speed:** In our 32-bit ripple-carry ALU, a carry from `ALU0` may ripple through all 32 full adders to `ALU31`, making addition linear in word width. Smarter hardware organization (such as carry-lookahead adders that predict carries in parallel) cuts that critical path dramatically, just as better algorithms speed up software.

{slides:L10-12}

:::question Setting ALU control lines and explaining Bnegate {#l10-q-control-lines}
Using the 3-bit ALU control interface (`Bnegate` and 2-bit `Operation`) from [Slide 12](#slide:L10-12):

- **(a)** Complete the control settings, active output-mux input ($0$ to $3$), and the role of the `Zero` flag for each instruction: `and`, `or`, `add`, `sub`, `slt` and `beq`.
- **(b)** Suppose a designer tried to support `nor` ($\overline{a + b} = \overline{a} \cdot \overline{b}$) by inverting both $a$ and $b$ (`Ainvert = 1`, `Binvert = 1`, `Operation = 00`). Would keeping `Binvert` tied permanently to `ALU0`'s `CarryIn` break `nor`? Explain why or why not.
:::

:::solution
**Given.** The 32-bit MIPS ALU from {{fig:l10-complete-32bit-alu}} and {{fig:l10-alu-symbol-control}}, with 3 control bits (`Bnegate`, `Operation[1:0]`).

**Find.** (a) Control lines, mux input, and `Zero` role for all six instructions. (b) Whether tying `Binvert` to `ALU0`'s `CarryIn` breaks `nor`.

**Method.** Map each instruction to its required datapath inside the ALU (`AND`, `OR`, `Adder`, or `Less`), and check whether `CarryIn` affects the `AND` gate during `nor`.

**(a) Control line table for all six MIPS instructions.**

| MIPS instruction | `Bnegate` | `Operation` | Active mux input | Role of `Zero` flag |
| :- | :-: | :-: | :-: | :- |
| `and` | `0` | `00` | `0` (`AND`) | Unused (equals $1$ if bitwise result is $0$) |
| `or` | `0` | `01` | `1` (`OR`) | Unused (equals $1$ if bitwise result is $0$) |
| `add` | `0` | `10` | `2` (`Adder`) | Unused (equals $1$ if sum is $0$) |
| `sub` | `1` | `10` | `2` (`Adder`) | Unused (equals $1$ if difference is $0$) |
| `slt` | `1` | `11` | `3` (`Less`) | Unused (`Result` is $1$ or $0$) |
| `beq` | `1` | `10` | `2` (`Adder`) | **Tested by branch logic** ($1 \iff rs = rt$) |

**(b) Effect of `Bnegate = 1` on `nor` via De Morgan's law.**

1. Setting `Ainvert = 1`, `Bnegate = 1` and `Operation = 00` drives $\overline{a}$ and $\overline{b}$ into the `AND` gate, producing $\overline{a} \cdot \overline{b} = \overline{a + b}$ at mux input $0$.
2. Because `Bnegate = 1` also forces `ALU0`'s `CarryIn = 1`, the full adder computes $\overline{a} + \overline{b} + 1$ at mux input $2$, yet `Operation = 00` selects mux input $0$ and ignores the adder output completely.
3. Therefore, keeping `Binvert` tied to `ALU0`'s `CarryIn` as `Bnegate` does **not** break `nor`!

**Check.** Verify De Morgan's law on all four bit pairs $(a, b)$: $(0,0) \to 1 \cdot 1 = 1$; $(0,1) \to 1 \cdot 0 = 0$; $(1,0) \to 0 \cdot 1 = 0$; $(1,1) \to 0 \cdot 0 = 0$, matching `NOR` in every row.

**Answer.** (a) Control bits (`Bnegate`, `Operation`) are `0 00` (`and`), `0 01` (`or`), `0 10` (`add`), `1 10` (`sub` and `beq`), and `1 11` (`slt`), with `beq` reading the `Zero` flag.

(b) **No, it does not break `nor`**, because `Operation = 00` selects the `AND` gate output and ignores the full adder's carry chain.
:::

{slides:L10-9}

:::question Tracing 4-bit slt with positive-minus-negative overflow {#l10-q-trace-4bit-slt-overflow}
A 4-bit MIPS ALU executes `slt` with inputs $a = +6$ (`0110`) and $b = -5$ (`1011`).

- **(a)** Trace the internal subtraction `a - b` (`Bnegate = 1`, `Operation = 11`) slice by slice from `ALU0` to `ALU3`, recording $\overline{b_i}$, $c_{\text{in},i}$, $\text{Sum}_i$ and $c_{\text{out},i}$.
- **(b)** Compute `Overflow`, `Set` and the final 4-bit `Result` output by the ALU, and verify that it matches the true signed comparison $+6 < -5$.
:::

:::solution
**Given.** 4-bit two's complement operands $a = +6 = 0110_2$ and $b = -5 = 1011_2$; `slt` control bits `Bnegate = 1` (`Binvert = 1`, $c_0 = 1$) and `Operation = 11` (selects `Less`).

**Find.** (a) Full ripple-carry subtraction trace across `ALU0` to `ALU3`. (b) `Overflow`, `Set` and 4-bit `Result`.

**Method.** Invert $b$, ripple carries from `ALU0` to `ALU3`, compute $\text{Overflow} = c_{\text{in},3} \oplus c_{\text{out},3}$ and $\text{Set} = \text{Sum}_3 \oplus \text{Overflow}$, then route `Set` to `ALU0`'s `Less` while setting `ALU1..3`'s `Less` to $0$.

**(a) Internal subtraction trace ($a + \overline{b} + 1$).**

1. **Bitwise inversion of $b = 1011_2$:** $\overline{b} = \mathbf{0100_2}$ ($\overline{b_3}\overline{b_2}\overline{b_1}\overline{b_0} = 0, 1, 0, 0$).
2. **`ALU0` ($a_0 = 0$, $\overline{b_0} = 0$, $c_0 = 1$):** $\text{Sum}_0 = 0 \oplus 0 \oplus 1 = 1$, $c_1 = 0$.
3. **`ALU1` ($a_1 = 1$, $\overline{b_1} = 0$, $c_1 = 0$):** $\text{Sum}_1 = 1 \oplus 0 \oplus 0 = 1$, $c_2 = 0$.
4. **`ALU2` ($a_2 = 1$, $\overline{b_2} = 1$, $c_2 = 0$):** $\text{Sum}_2 = 1 \oplus 1 \oplus 0 = 0$, $c_3 = 1$.
5. **`ALU3` ($a_3 = 0$, $\overline{b_3} = 0$, $c_3 = 1$):** $\text{Sum}_3 = 0 \oplus 0 \oplus 1 = 1$, $c_4 = 0$.

Collected subtraction trace:

| Slice | $a_i$ | $\overline{b_i}$ | $c_{\text{in},i}$ | $\text{Sum}_i$ | $c_{\text{out},i}$ |
| :- | :-: | :-: | :-: | :-: | :-: |
| `ALU0` | $0$ | $0$ | $1$ | $1$ | $0$ |
| `ALU1` | $1$ | $0$ | $0$ | $1$ | $0$ |
| `ALU2` | $1$ | $1$ | $0$ | $0$ | $1$ |
| `ALU3` | $0$ | $0$ | $1$ | $1$ | $0$ |

The 4-bit adder sum is $1011_2$, which looks negative ($-5$) because $+6 - (-5) = 6 + 5 = +11$ overflowed the 4-bit maximum $+7$.

**(b) Computing `Overflow`, `Set` and `Result`.**

1. **Overflow bit:** $\text{Overflow} = c_{\text{in},3} \oplus c_{\text{out},3} = 1 \oplus 0 = \mathbf{1}$.
2. **Set bit:** $\text{Set} = \text{Sum}_3 \oplus \text{Overflow} = 1 \oplus 1 = \mathbf{0}$.
3. **Final 4-bit `Result` (`Operation = 11` selects `Less`):** $\text{Result}_3 = 0$, $\text{Result}_2 = 0$, $\text{Result}_1 = 0$, and $\text{Result}_0 = \text{Set} = 0$, giving **$\text{Result} = 0000_2$** ($0$).

**Common wrong answer.** "Since $\text{Sum} = 1011_2$ has MSB $1$, output `slt` $= 0001_2$." That ignores signed overflow: $+6 - (-5) = 6 + 5 = +11$ wrapped into negative range, flipping the sign bit from $0$ to $1$. XORing with `Overflow = 1` restores the true verdict $0$.

**Check.** Compare $+6$ and $-5$ directly: $+6 < -5$ is false, so `slt` must return $0000_2$. Matches step 3.

**Answer.** (a) The internal subtraction produces $\text{Sum} = 1011_2$ with carries $c_0..c_4 = 1, 0, 0, 1, 0$.

(b) **`Overflow = 1`**, **`Set = 0`**, and the ALU outputs **$\text{Result} = 0000_2$**, correctly confirming $+6 < -5$ is false.
:::

{slides:L10-10}

:::question Why slt routes Set from ALU31 to ALU0 and why Sum31 matters {#l10-q-why-set-from-msb}
Examine the `slt` wiring in {{fig:l10-slt-msb-lsb}} and {{fig:l10-complete-32bit-alu}}.

- **(a)** Why must `Set` be generated in `ALU31` and sent back to `ALU0`'s `Less` input while `ALU1` through `ALU31` tie `Less` to $0$?
- **(b)** Describe the specific failure caused by each of these two wiring bugs inside `ALU31`:
  1. Wiring `Set` directly to $\text{Sum}_{31}$ (skipping the `Overflow` XOR gate).
  2. Wiring `Set` to $\text{Result}_{31}$ after the 4-to-1 multiplexor instead of $\text{Sum}_{31}$ before the multiplexor.
:::

:::solution
**Given.** The 32-bit MIPS ALU `slt` loop from [Slide 10](#slide:L10-10) and {{fig:l10-slt-msb-lsb}}.

**Find.** (a) Why `Set` originates at `ALU31` and lands at `ALU0`. (b) Failure mode of each of the two wiring bugs.

**Method.** Trace where the sign of $rs - rt$ lives (MSB) versus where the numeric value $1$ lives in a 32-bit integer (LSB), then test both wiring bugs on concrete `slt` cases.

**(a) Why `Set` goes from `ALU31` to `ALU0`.**

1. **Where the answer is known (`ALU31`):** In two's complement, the sign of $rs - rt$ and signed overflow are both determined strictly at the most significant slice (`ALU31`), so no lower slice knows whether $rs < rt$.
2. **Where the answer must appear (`ALU0`):** MIPS `slt` writes the integer $1$ for true or $0$ for false, so the least significant bit carries the verdict while the 31 upper bits stay zero. Routing `Set` to `ALU0`'s `Less` input and grounding all upper `Less` wires produces that 32-bit word directly.

**(b) Failure of each wiring bug.**

1. **Bug 1 (`Set = Sum31`, omitting `Overflow` XOR):** Whenever $rs - rt$ overflows, $\text{Sum}_{31}$ has the wrong sign bit, so `slt` returns the exact opposite answer. For example, on $-7 - 6$ in 4 bits (`0011`, overflow), $\text{Sum}_3 = 0$, so `slt` wrongly reports $0$ even though $-7 < 6$.
2. **Bug 2 (`Set = Result31 XOR Overflow`, tapping after the mux):** During `slt`, `Operation = 11` selects input $3$ (`Less = 0`) on `ALU31`'s multiplexor, forcing $\text{Result}_{31} = 0$ unconditionally! Then `Set` reduces to $0 \oplus \text{Overflow} = \text{Overflow}$, so every non-overflowing comparison like $5 < 6$ (`Overflow = 0`) wrongly outputs `Set = 0`!

**Check.** Test Bug 2 on $5 - 6$ (`Sum3 = 1`, `Overflow = 0`, `Less3 = 0`): true `Set` is $1 \oplus 0 = 1$, whereas Bug 2 computes $\text{Result}_3 \oplus \text{Overflow} = 0 \oplus 0 = 0$ (wrong).

**Answer.** (a) `ALU31` is the only slice that knows the sign and overflow of $rs - rt$, while `ALU0` is the only bit that can be $1$ in the 32-bit integer $0$ or $1$.

(b) Bug 1 fails whenever $rs - rt$ overflows (flipping the answer); Bug 2 forces the mux input to $0$, turning `Set` into `Overflow` and breaking every non-overflowing less-than test.
:::

{slides:L10-13}

:::question Comparing critical-path delays across ALU operations {#l10-q-critical-path-zero}
Suppose a 32-bit ripple-carry MIPS ALU has these gate delays along its paths:

- `Binvert` multiplexor stage (including `NOT` gate): $2$ gate delays.
- `AND` or `OR` gate inside a slice: $1$ gate delay.
- Each 1-bit full adder (producing `Sum` and `CarryOut`): $2$ gate delays per slice.
- Output 4-to-1 multiplexor inside a slice: $1$ gate delay.
- `Overflow` detection (`XOR`) plus `Set` (`XOR`) inside `ALU31`: $2$ gate delays total.
- 32-input `NOR` tree computing `Zero`: $3$ gate delays.

- **(a)** Compute the worst-case critical-path delay in gate delays for `and`, `add`, `slt` until `Result0` is valid, and `beq` until `Zero` is valid.
- **(b)** Why is `and` more than $15$ times faster than `add`, and why do `slt` and `beq` take even longer than `add`?
:::

:::solution
**Given.** Stage delays: `Binvert` $= 2$, `AND`/`OR` $= 1$, 1-bit full adder $= 2$ across $32$ slices, output mux $= 1$, `Overflow` + `Set` $= 2$, 32-input `NOR` $= 3$.

**Find.** (a) Critical-path gate delays for `and`, `add`, `slt` and `beq`. (b) Architectural reason for the speed gap.

**Method.** Trace the longest series chain of gates from inputs ($a$, $b$) to the required final output for each operation, adding delays sequentially.

**(a) Worst-case critical-path delays.**

1. **`and` (`Binvert` $\to$ `AND` $\to$ output mux):** $2 + 1 + 1 = 3 + 1 = \mathbf{4\text{ gate delays}}$.
2. **32-stage ripple-carry adder delay:** $32 \times 2 = 64\text{ gate delays}$.
3. **`add` (`Binvert` $\to$ 32 adders $\to$ output mux):** $2 + 64 + 1 = 66 + 1 = \mathbf{67\text{ gate delays}}$.
4. **`slt` (`Binvert` $\to$ 32 adders $\to$ `Overflow` + `Set` $\to$ `ALU0` output mux):** $2 + 64 + 2 + 1 = 68 + 1 = \mathbf{69\text{ gate delays}}$.
5. **`beq` (`Binvert` $\to$ 32 adders $\to$ output mux $\to$ 32-input `NOR`):** $2 + 64 + 1 + 3 = 67 + 3 = \mathbf{70\text{ gate delays}}$.

Collected comparison:

| Operation | Final output needed | Critical-path delay |
| :- | :- | :-: |
| `and` | `Result[31:0]` | $4\text{ gate delays}$ |
| `add` | `Result[31:0]` | $67\text{ gate delays}$ |
| `slt` | `Result0` (from `Set`) | $69\text{ gate delays}$ |
| `beq` | `Zero` | $70\text{ gate delays}$ |

**(b) Why the delays differ so sharply.**

1. In `and`, all 32 slices work completely in parallel with no carry ripple, so delay stays constant regardless of word width ($67 / 4 = 16.75$ times faster than `add`).
2. In `add`, a carry can ripple serially across all 32 slices (`ALU0` to `ALU31`), dominating the path with $64$ of the $67$ gate delays.
3. Both `slt` and `beq` must wait for the entire 32-bit subtraction to finish at `ALU31` before computing `Set` (which loops back to `ALU0`'s mux) or feeding all 32 result bits through the 32-input `NOR` tree for `Zero`.

**Check.** Compare the extra delay over `add` at $67$ gate delays: `slt` adds `Overflow` plus `Set` ($67 + 2 = 69$), and `beq` adds the 32-input `NOR` ($67 + 3 = 70$). Both match steps 3 to 5.

**Answer.** (a) Critical-path delays are **$4$** (`and`), **$67$** (`add`), **$69$** (`slt`) and **$70$ gate delays** (`beq`).

(b) `and` avoids carry propagation completely, whereas `add`, `slt` and `beq` pay for the 32-stage carry ripple, and `slt`/`beq` add extra logic after `ALU31` finishes.
:::

## Quick Revision: ALU Design {slides:none} {#l10-rev-alu-design}

:::recap Building blocks, ripple carry and MIPS ALU control {#l10-rev-card-1}
| Concept | Key formula or rule | Where |
| :- | :- | :- |
| 1-bit logic unit | Compute `AND` and `OR` in parallel; ==select output with a multiplexor== | [Logic unit](#l10-logic-unit) |
| 1-bit full adder | ==$\text{Sum} = a \oplus b \oplus c_{\text{in}}$==; ==$c_{\text{out}} = a b + a c_{\text{in}} + b c_{\text{in}}$== | [Full adder](#l10-full-adder-unit) |
| 32-bit ripple-carry ALU | Chain `CarryOut` of `ALU0..30` to `CarryIn` of `ALU1..31`; ==share `Operation` bus== | [Ripple-carry ALU](#l10-ripple-carry) |
| Two's complement subtraction | Set ==`Binvert = 1` and `ALU0` `CarryIn = 1`== ($a + \overline{b} + 1$), merged into **`Bnegate`** | [Subtraction](#l10-subtraction-binvert) |
| Overflow detection (`ALU31`) | ==$\text{Overflow} = c_{\text{in},31} \oplus c_{\text{out},31}$== | [Overflow and beq](#l10-overflow-and-beq) |
| `slt` support | ==$\text{Set} = \text{Sum}_{31} \oplus \text{Overflow}$== routed to `ALU0` `Less`; `ALU1..31` `Less` $= 0$ | [Supporting slt](#l10-slt-support) |
| `beq` Zero flag | ==32-input `NOR` of `Result[31:0]`==; `Zero = 1` iff all 32 result bits are $0$ | [Overflow and beq](#l10-overflow-and-beq) |
| 3-bit ALU control lines | `0 00` `and`, `0 01` `or`, `0 10` `add`, `1 10` `sub`/`beq`, `1 11` `slt` | [Overflow and beq](#l10-overflow-and-beq) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| multiplexor | mux | #l10-logic-unit | Combinational selector switch that routes one of several data inputs to its output based on control bits. |
| full adder | 1-bit full adder | #l10-full-adder-unit | Combinational circuit adding $a$, $b$ and $c_{\text{in}}$ to produce $\text{Sum} = a \oplus b \oplus c_{\text{in}}$ and $c_{\text{out}} = ab + ac_{\text{in}} + bc_{\text{in}}$. |
| exclusive OR | XOR | #l10-full-adder-unit | Boolean operation ($\oplus$) that outputs $1$ when an odd number of its inputs equal $1$. |
| least significant bit | LSB | #l10-ripple-carry | Bit position $0$ of a binary word, handled by slice `ALU0` in a 32-bit ALU. |
| ripple-carry ALU | ripple-carry adder | #l10-ripple-carry | Multi-bit ALU formed by chaining `CarryOut` of each 1-bit slice into `CarryIn` of the next higher slice. |
| Binvert | | #l10-subtraction-binvert | Control bit driving a 2-to-1 multiplexor on input $b$ to pass either $b$ ($0$) or $\overline{b}$ ($1$). |
| Set bit | Set | #l10-slt-support | Bit computed in `ALU31` as $\text{Sum}_{31} \oplus \text{Overflow}$ and routed back to `ALU0`'s `Less` input for `slt`. |
| Less input | Less | #l10-slt-support | Input $3$ of each 1-bit ALU's output multiplexor: wired to `Set` at `ALU0` and hardwired to $0$ at `ALU1` to `ALU31`. |
| overflow detection | | #l10-overflow-and-beq | Logic in `ALU31` computing $c_{\text{in},31} \oplus c_{\text{out},31}$ to flag signed two's complement overflow. |
| Bnegate | | #l10-overflow-and-beq | Single ALU control bit combining `Binvert` and `ALU0`'s `CarryIn` (both $0$ for `and`/`or`/`add`, both $1$ for `sub`/`slt`). |
| Zero flag | Zero | #l10-overflow-and-beq | Single-bit ALU output computed by a 32-input `NOR` over `Result[31:0]`, equal to $1$ iff all 32 result bits are $0$. |
| ALU control lines | | #l10-overflow-and-beq | Control bits (`Bnegate` and 2-bit `Operation` in L10) selecting whether the ALU performs `and`, `or`, `add`, `sub` or `slt`. |
| fan-in | | #l10-hardware-realities | Number of inputs to a single logic gate; higher fan-in slows the gate. |
| critical path | | #l10-hardware-realities | Longest chain of logic gates in series from any input to any output, setting the circuit's worst-case delay. |
| Result | | | hide |
| CarryIn | | | hide |
| CarryOut | | | hide |
| Operation | | | hide |
| ALU0 | | | hide |
| ALU31 | | | hide |
| Case A | | | hide |
| Case B | | | hide |
:::
