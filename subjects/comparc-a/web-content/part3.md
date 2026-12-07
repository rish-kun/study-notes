# Arithmetic for Computers {slides:L7-1} {#l7-arithmetic-for-computers}

Computers store every number as a fixed pattern of bits and run arithmetic with logic-gate circuits.

{slides:L7-3}

This chapter follows the agenda of [Lecture 7](#slide:L7-1) on [Slide 3](#slide:L7-3): unsigned and signed integers, addition and overflow, shift-add multiplication, and restoring division. It then covers IEEE 754 floating point, floating-point addition and multiplication, Microprocessor without Interlocked Pipeline Stages (MIPS) floating-point hardware, and accurate rounding.

## Unsigned and Two's Complement Integers {slides:L7-4} {#l7-unsigned-and-twos-complement}

As [Slide 4](#slide:L7-4) outlines, computer arithmetic answers three questions: how binary represents numbers, how integer circuits operate, and how hardware handles real values. Every integer operation runs inside a 32-bit **ALU** (Arithmetic Logic Unit) that takes two 32-bit inputs `a` and `b`, an `operation` selector, and produces a 32-bit `result`.

{slides:L7-5}

An $n$-bit **unsigned integer** represents non-negative whole numbers only ([Slide 5](#slide:L7-5)). Each bit $x_i$ at position $i$ (numbered $n - 1$ on the left down to $0$ on the right) carries a positive power of $2$:

:::formula Unsigned binary integer value {#l7-unsigned-formula}
$$
x = x_{n-1} 2^{n-1} + x_{n-2} 2^{n-2} + \dots + x_1 2^1 + x_0 2^0
$$
Here each $x_i$ is `0` or `1`, and $n$ is the word width in bits. In 32-bit MIPS, unsigned values run from $0$ to $2^{32} - 1 = 4\,294\,967\,295$.
:::

Try the 4-bit example from [Slide 5](#slide:L7-5): `1011` in unsigned binary has `1` bits at positions $3$, $1$, and $0$. Summing those powers gives $2^3 + 2^1 + 2^0 = 8 + 2 + 1 = 11$.

### Two's Complement Signed Integers {slides:L7-6} {#l7-twos-complement}

Unsigned binary cannot store negative numbers. Instead of adding a separate sign bit that creates two zeros, MIPS uses **two's complement** representation ([Slide 6](#slide:L7-6)). The leftmost bit is the **most significant bit (MSB)** at position $n - 1$, and it carries a **negative** weight of $-2^{n-1}$.

:::keyidea The design behind two's complement {#l7-twos-idea}
Give the leftmost bit weight $-2^{n-1}$ while every bit to its right keeps positive weight. Then zero has a single pattern, negative numbers start with `1`, and signed addition uses the exact same binary adder circuit as unsigned addition.
:::

:::formula Two's complement signed integer value {#l7-twos-formula}
$$
x = -x_{n-1} 2^{n-1} + x_{n-2} 2^{n-2} + \dots + x_1 2^1 + x_0 2^0
$$
An $n$-bit two's complement word covers $-2^{n-1}$ to $+2^{n-1} - 1$. In 32-bit MIPS, that range runs from $-2\,147\,483\,648$ (`0x8000 0000`) to $+2\,147\,483\,647$ (`0x7FFF FFFF`).
:::

Think of two's complement like a car odometer that rolls backward past `0000` to `1111` ($-1$). {{fig:l7-twos-wheel}} displays all 16 patterns of a 4-bit two's complement word around a circle.

:::diagram l7-twos-wheel
Four-bit two's complement number wheel showing non-negative values (0 to +7), negative values (-8 to -1), and the wrap seam where signed overflow occurs.
:::

:::explain
Read clockwise around the wheel to add 1 at each dot, or counter-clockwise to subtract 1. The blue arc on the right holds the eight non-negative numbers (`0000` to `0111`, values $0$ to $+7$), all starting with `0`. The red arc on the left holds the eight negative numbers (`1000` to `1111`, values $-8$ to $-1$), all starting with `1`. Crossing the green dotted line at the top from `1111` ($-1$) to `0000` ($0$) is normal arithmetic, while crossing the amber dashed seam at the bottom between `+7` and `-8` causes signed overflow.
:::

Check the 32-bit example from [Slide 6](#slide:L7-6): `1111 1111 1111 1111 1111 1111 1111 1100`. Bit 31 contributes $-2^{31} = -2\,147\,483\,648$. Bits 30 down to 2 are all `1`, contributing $2^{31} - 4 = +2\,147\,483\,644$. Adding both parts gives $-2\,147\,483\,648 + 2\,147\,483\,644 = -4$.

{slides:L7-7}

[Slide 7](#slide:L7-7) lists the MIPS 32-bit two's complement boundary table and states one key rule. **Negative integers are exactly those that have leftmost bit 1.**

| 32-bit binary pattern | Hexadecimal | Signed decimal value | Role |
| :- | :-: | -: | :- |
| `0000 0000 ... 0000 0000` | `0x0000 0000` | $0$ | Unique zero |
| `0000 0000 ... 0000 0001` | `0x0000 0001` | $+1$ | Smallest positive |
| `0111 1111 ... 1111 1111` | `0x7FFF FFFF` | $+2\,147\,483\,647$ | Largest positive ($2^{31} - 1$) |
| `1000 0000 ... 0000 0000` | `0x8000 0000` | $-2\,147\,483\,648$ | Most negative ($-2^{31}$) |
| `1111 1111 ... 1111 1110` | `0xFFFF FFFE` | $-2$ | Two below zero |
| `1111 1111 ... 1111 1111` | `0xFFFF FFFF` | $-1$ | All ones |

Notice the asymmetry at the bottom of the range: there is one more negative integer ($-2^{31}$) than positive integer ($+2^{31} - 1$) because `0` uses one of the `MSB = 0` patterns.

### Negation and Sign Extension {slides:L7-8} {#l7-twos-operations}

[Slide 8](#slide:L7-8) gives two hardware shortcuts that work for every $n$-bit two's complement integer:

1. **Negation shortcut.** Invert every bit (`0` becomes `1`, `1` becomes `0`) and add `1`. Why does this work? For any bit pattern $x$ and its bitwise complement $\bar{x}$, every bit position sums to `1`, so $x + \bar{x} = 111\ldots 1_2 = -1$. Rearranging gives $-x = \bar{x} + 1$.
2. **Sign extension shortcut.** To widen an $n$-bit signed integer to more than $n$ bits, replicate the original **MSB** across every new bit to its left. For a positive number, copying `0` leaves the sum unchanged. For a negative number, replacing $-2^{n-1}$ with $-2^n + 2^{n-1}$ gives the exact same value because $-2^n + 2^{n-1} = -2^{n-1}$.

{{fig:l7-sign-ext}} shows both shortcuts on 4-bit $+2$ (`0010`) and $-2$ (`1110`).

:::diagram l7-sign-ext
Sign extension from 4 bits to 8 bits by replicating the most significant bit, and the two's complement negation shortcut (invert all bits and add 1).
:::

:::explain
Follow the top panel left to right: blue highlights the `0` MSB of `+2` (`0010`), which copies left four times to build 8-bit `0000 0010`. Red highlights the `1` MSB of `-2` (`1110`), which copies left four times to build 8-bit `1111 1110`. In the bottom panel, trace the blue box `0010` (`+2`) as it flips to the amber one's complement `1101` (`-3`), then adds `0001` to reach the red negated value `1110` (`-2`).
:::

:::pitfall Unsigned versus signed extension {#l7-pitfall-sign-ext}
- **Zero-extending a negative number.** Padding 4-bit `1110` ($-2$) on the left with zeros yields `0000 1110`, which equals $+14$ instead of $-2$. MIPS uses sign extension for signed loads and arithmetic immediates (`lb`, `lh`, `addi`), and zero extension for unsigned loads and logical immediates (`lbu`, `lhu`, `andi`, `ori`).
- **Negating the most negative value.** Inverting 4-bit `1000` ($-8$) gives `0111`, and adding `1` produces `1000` ($-8$) again, because $+8$ cannot fit in 4-bit two's complement.
:::

{slides:L7-5,L7-6,L7-8}

:::question Interpreting, sign-extending, and negating two's complement bits {#l7-q-twos-ops}
Answer all three parts using the two's complement rules.

- **(a)** Interpret the 8-bit pattern `1110 1011` first as an unsigned integer and then as an 8-bit two's complement signed integer.
- **(b)** Sign-extend the 4-bit signed integer `1011` to 8 bits, and verify that both widths hold the same decimal value.
- **(c)** Apply the negation shortcut to the 4-bit signed integer `1000` ($-8$). Explain why the result does not equal $+8$.
:::

:::solution
**Given.** An 8-bit pattern `1110 1011`, a 4-bit signed pattern `1011`, and the 4-bit boundary pattern `1000`.

**Find.** (a) Unsigned and signed values of `1110 1011`. (b) 8-bit sign-extended value of `1011`. (c) Result of negating `1000` in 4 bits and the reason it fails.

**Method.** Apply the unsigned and two's complement weight formulas, copy the MSB for sign extension, and run invert-plus-1 for negation.

**(a) Interpreting `1110 1011`.**

1. **Unsigned value.** Sum the powers of $2$ where the bits are `1` (positions $7, 6, 5, 3, 1, 0$): $128 + 64 + 32 + 8 + 2 + 1 = \mathbf{235}$.
2. **Signed value.** Flip the weight of bit $7$ from $+128$ to $-128$: $-128 + 64 + 32 + 8 + 2 + 1 = -128 + 107 = \mathbf{-21}$.

**(b) Sign-extending `1011` from 4 bits to 8 bits.**

1. **Check 4-bit value.** Bit 3 has weight $-8$, so `1011` $= -8 + 2 + 1 = \mathbf{-5}$.
2. **Replicate MSB (`1`).** Fill bits 7 to 4 with `1`, producing **`1111 1011`**.
3. **Check 8-bit value.** $-128 + 64 + 32 + 16 + 8 + 2 + 1 = -128 + 123 = \mathbf{-5}$.

**(c) Negating 4-bit `1000` ($-8$).**

1. **Invert all bits.** `1000` becomes `0111`.
2. **Add `0001`.** `0111 + 0001` $= \mathbf{1000}$ ($-8$).
3. **Reason.** A 4-bit two's complement word ranges from $-8$ to $+7$. Because $+8$ exceeds the maximum $+7$, negating $-8$ overflows back to $-8$.

**Check.** For part (a), use the negation shortcut on `1110 1011`: inverting gives `0001 0100` ($20$), and adding `1` gives `0001 0101` ($16 + 4 + 1 = 21$), confirming `1110 1011` $= -21$. Also $235 - 256 = -21$.

**Answer.** (a) Unsigned: **$235$**; signed: **$-21$**. (b) **`1111 1011`**, both equal to **$-5$**. (c) Inverting and adding `1` returns **`1000` ($-8$)** because $+8$ is outside the 4-bit range $-8$ to $+7$.
:::

## Binary Addition, Overflow, and Exceptions {slides:L7-9} {#l7-addition-and-overflow}

Two's complement addition adds operands bit by bit from right to left and discards any carry out of the leftmost bit. Because two's complement wraps cleanly around the wheel in {{fig:l7-twos-wheel}}, the sum is exact unless it crosses the overflow seam between $+2^{n-1} - 1$ and $-2^{n-1}$.

**Signed overflow** occurs when the true mathematical result falls outside $[-2^{n-1}, +2^{n-1} - 1]$. Notice how easy it is to spot by operand signs ([Slide 9](#slide:L7-9)):
- **Different signs (addition).** Adding a positive and a negative number moves closer to zero, so overflow can **never** occur.
- **Same signs (addition).** Overflow occurs if and only if two positive numbers produce a negative sum (`MSB = 1`), or two negative numbers produce a non-negative sum (`MSB = 0`).
- **Subtraction (`A - B`).** Hardware computes `A + (-B)`. Overflow occurs if subtracting a negative from a positive gives a negative result, or subtracting a positive from a negative gives a positive result.

Hardware detects signed overflow with a single exclusive-OR (XOR) gate on the MSB carries:

:::formula Hardware signed overflow test {#l7-overflow-formula}
$$
\text{Overflow} = C_{\text{in}}(\text{MSB}) \oplus C_{\text{out}}(\text{MSB})
$$
Here $C_{\text{in}}(\text{MSB})$ is the carry entering the leftmost bit column ($C_{n-1}$), and $C_{\text{out}}(\text{MSB})$ is the carry leaving it ($C_n$). Overflow occurs if and only if these two carries differ ([Slide 9](#slide:L7-9)).
:::

:::example Checking all five 4-bit additions from Slide 9 {#l7-ex-slide9-adds}
**Given.** The five 4-bit two's complement addition pairs on [Slide 9](#slide:L7-9): `0101 + 0001`, `0110 + 0101`, `1011 + 0111`, `1001 + 1010`, and `1111 + 1110`. The 4-bit signed range is $-8$ to $+7$.

**Find.** The 4-bit sum, carries $C_3$ and $C_4$ into and out of bit 3, and whether signed overflow occurs for each pair.

**Method.** Add column by column from bit 0 to bit 3, record $C_3$ and $C_4$, and test $C_3 \neq C_4$.

1. **`0101 + 0001` ($+5 + 1$).** Column addition gives `0110` ($+6$) with $C_3 = 0$ and $C_4 = 0$. Because $C_3 = C_4$, no overflow occurs.
2. **`0110 + 0101` ($+6 + 5$).** Bit 2 adds `1 + 1 = 10`, sending $C_3 = 1$ into bit 3. Bit 3 adds `0 + 0 + 1 = 01`, giving sum `1011` ($-5$) and $C_4 = 0$. Because $C_3 \neq C_4$, signed overflow occurs.
3. **`1011 + 0111` ($-5 + 7$).** Column addition gives `0010` ($+2$) with $C_3 = 1$ and $C_4 = 1$. Opposite signs never overflow, and $C_3 = C_4$.
4. **`1001 + 1010` ($-7 + (-6)$).** Bit 2 sends $C_3 = 0$ into bit 3. Bit 3 adds `1 + 1 + 0 = 10`, giving sum `0011` ($+3$) and $C_4 = 1$. Because $C_3 \neq C_4$, signed overflow occurs.
5. **`1111 + 1110` ($-1 + (-2)$).** Column addition gives `1101` ($-3$) with $C_3 = 1$ and $C_4 = 1$. Even though a carry leaves bit 3, $C_3 = C_4$ so the sum is exact.

| Pair | Signed sum | 4-bit sum | MSB carries | Overflow? |
| :-: | :-: | :-: | :-: | :- |
| `0101 + 0001` | $+5 + 1 = +6$ | `0110` ($+6$) | $C_3 = 0$, $C_4 = 0$ | No ($C_3 = C_4$) |
| `0110 + 0101` | $+6 + 5 = +11$ | `1011` ($-5$) | $C_3 = 1$, $C_4 = 0$ | **Yes** ($+11 > +7$) |
| `1011 + 0111` | $-5 + 7 = +2$ | `0010` ($+2$) | $C_3 = 1$, $C_4 = 1$ | No (opposite signs) |
| `1001 + 1010` | $-7 + (-6) = -13$ | `0011` ($+3$) | $C_3 = 0$, $C_4 = 1$ | **Yes** ($-13 < -8$) |
| `1111 + 1110` | $-1 + (-2) = -3$ | `1101` ($-3$) | $C_3 = 1$, $C_4 = 1$ | No ($C_3 = C_4$) |

**Check.** Wrap the two out-of-range exact sums by $16$: $11 - 16 = -5$ matches `1011`, and $-13 + 16 = +3$ matches `0011`. The three non-overflowing sums ($+6$, $+2$, $-3$) all lie inside $[-8, +7]$.

**Answer.** Overflow occurs on **`0110 + 0101`** and **`1001 + 1010`** only; the other three sums are exact.
:::

:::widget twos-adder preset=l7-9b
Step through `0110 + 0101` from Slide 9 to inspect the carry into bit 3 (`C3`) versus the carry out (`C4`), then switch presets to compare all five Slide 9 additions and test subtraction.
:::

### Effects of Overflow in MIPS {slides:L7-10} {#l7-overflow-exceptions}

Not every language treats integer overflow the same way ([Slide 10](#slide:L7-10)). C ignores signed integer overflow, whereas languages like Ada and Fortran can raise an error. MIPS therefore provides **two families** of addition and subtraction instructions:

- **Trap on overflow:** `add`, `addi`, `sub`. On signed overflow, hardware triggers an **exception** (also called an **interrupt**).
- **Ignore overflow:** `addu`, `addiu`, `subu`. Despite the letter `u` for "unsigned", C compilers use `addu` and `addiu` for signed C integers too, specifically to suppress overflow traps.

When a trapping instruction overflows, MIPS executes four steps ([Slide 10](#slide:L7-10)):
1. Hardware saves the **Program Counter (PC)** of the offending instruction in the **Exception Program Counter (`EPC`)** and records arithmetic overflow in the **`Cause` register**.
2. Control jumps to a predefined **exception handler** address in kernel mode.
3. The handler reads `EPC` via `mfc0` (Move From Coprocessor 0) using reserved kernel registers `$k0` and `$k1` so user registers stay untouched.
4. After handling the fault, the handler either terminates the program or returns to the interrupted instruction using `jr`.

{{fig:l7-overflow-flow}} combines the MSB carry test on the left with this MIPS exception flow on the right.

:::diagram l7-overflow-flow
Carry-in versus carry-out overflow detection on 0110 + 0101 (left) and the MIPS overflow exception handling flow through EPC and Cause registers (right).
:::

:::explain
The left panel traces the 4-bit sum `0110 + 0101`: green marks the carry $C_3 = 1$ entering bit 3, red marks $C_4 = 0$ leaving bit 3, and the amber box states $C_{\text{in}}(\text{MSB}) \neq C_{\text{out}}(\text{MSB})$. On the right, read top to bottom from the blue trapping instruction through the red hardware trap (`EPC` and `Cause`). Continue to the amber kernel handler (`mfc0`, `$k0`/`$k1`) and the green return (`jr`) or halt step.
:::

{slides:L7-9,L7-10}

:::question Four-bit two's complement subtraction, overflow detection, and MIPS instructions {#l7-q-twos-sub-overflow}
Evaluate the following two 4-bit two's complement subtractions by converting `A - B` into `A + (-B)`:

- **(a)** `0101 - 1011`
- **(b)** `1011 - 1101`
- **(c)** Suppose a MIPS program runs `sub $t0, $s0, $s1` on 32-bit values that overflow, and a second program runs `subu $t0, $s0, $s1` on the exact same bits. How do the two runs differ?
:::

:::solution
**Given.** Two 4-bit two's complement subtractions: (a) `0101 - 1011` and (b) `1011 - 1101`; plus a MIPS comparison of `sub` versus `subu`.

**Find.** (a)-(b) The 4-bit result, $C_3$, $C_4$, and overflow status. (c) Runtime difference between `sub` and `subu` on overflow.

**Method.** Negate `B` using invert-plus-1, add `A + (-B)` column by column, and test $C_3 \neq C_4$.

**(a) `0101 - 1011` ($+5 - (-5)$).**

1. **Negate `B = 1011`.** Invert to `0100`, add `1` to get `-B = 0101` ($+5$).
2. **Add `0101 + 0101`.**
   - Bit 0: `1 + 1 = 0`, carry $C_1 = 1$.
   - Bit 1: `0 + 0 + 1 = 1`, carry $C_2 = 0$.
   - Bit 2: `1 + 1 + 0 = 0`, carry $C_3 = 1$.
   - Bit 3: `0 + 0 + 1 = 1`, carry $C_4 = 0$.
3. **Read result and overflow.** Result is **`1010`** ($-6$). Because $C_3 = 1 \neq C_4 = 0$, **signed overflow occurs** (true answer $+10 > +7$).

**(b) `1011 - 1101` ($-5 - (-3)$).**

1. **Negate `B = 1101`.** Invert to `0010`, add `1` to get `-B = 0011` ($+3$).
2. **Add `1011 + 0011`.**
   - Bit 0: `1 + 1 = 0`, carry $C_1 = 1$.
   - Bit 1: `1 + 1 + 1 = 1`, carry $C_2 = 1$.
   - Bit 2: `0 + 0 + 1 = 1`, carry $C_3 = 0$.
   - Bit 3: `1 + 0 + 0 = 1`, carry $C_4 = 0$.
3. **Read result and overflow.** Result is **`1110`** ($-2$). Because $C_3 = C_4 = 0$, **no overflow occurs**.

**(c) MIPS `sub` versus `subu`.**

- `sub` detects $C_{31} \neq C_{32}$, leaves `$t0` unwritten, saves the PC in `EPC`, records arithmetic overflow in `Cause`, and jumps to the kernel exception handler.
- `subu` writes the wrapped 32-bit difference straight into `$t0` and continues to the next instruction with no exception.

**Check.** In (a), subtracting $-5$ from $5$ adds $5$: $5 + 5 = 10$, and wrapping by $16$ gives $10 - 16 = -6$, matching `1010`. In (b), $-5 + 3 = -2$, inside $[-8, +7]$, matching `1110` ($-8 + 4 + 2 = -2$).

**Answer.** (a) **`1010`** ($-6$), **overflow** ($C_3 = 1, C_4 = 0$). (b) **`1110`** ($-2$), **no overflow** ($C_3 = 0, C_4 = 0$). (c) `sub` traps to the exception handler via `EPC`/`Cause`, whereas `subu` wraps silently and writes `$t0`.
:::

## Binary Multiplication and MIPS Multiply {slides:L7-11} {#l7-multiplication}

Multiplying two $n$-bit integers produces a product up to $2n$ bits wide (for example, two 32-bit operands produce a 64-bit product). On paper, binary multiplication works just like base-10 long multiplication, except each multiplier bit is only `0` or `1` ([Slide 11](#slide:L7-11)):
- If the current multiplier bit is `1`, place a shifted copy of the **multiplicand**.
- If the current multiplier bit is `0`, place a row of zeros.

Take Slide 11's example `1000 x 1001` ($8 \times 9 = 72$):
- Bit 0 of `1001` is `1`: partial product `1000`.
- Bits 1 and 2 are `0`: partial products `00000` and `000000`.
- Bit 3 is `1`: partial product `1000000`.
- Summing `1000 + 1000000` gives `0100 1000` ($64 + 8 = 72$).

### Shift-Add Multiplier Hardware {slides:L7-12} {#l7-shift-add-multiplier}

The first multiplier on [Slide 11](#slide:L7-11) mimics long multiplication directly with a 64-bit **Multiplicand** register and a 64-bit ALU. Each cycle, it tests the **least significant bit (LSB)** of the 32-bit **Multiplier**, conditionally adds the Multiplicand into a 64-bit **Product** register, shifts Multiplicand left, and shifts Multiplier right. That design wastes silicon because half the 64-bit Multiplicand and half the 64-bit ALU are always zeros.

[Slide 12](#slide:L7-12) introduces the **refined shift-add multiplier**, which cuts the ALU and Multiplicand register in half:

:::keyidea The idea behind the refined shift-add multiplier {#l7-mul-refined-idea}
Hold the 32-bit Multiplicand fixed and shift the 64-bit Product register right instead. Because the unused right half of Product shrinks by 1 bit per step while the Multiplier shrinks by 1 bit per step, store the Multiplier directly inside the right half of Product!
:::

{{fig:l7-mul-hardware}} shows the refined hardware on the left and its 32-repetition control flowchart on the right.

:::diagram l7-mul-hardware
Refined 32-bit shift-add multiplier hardware (left) and its 32-repetition control flowchart (right).
:::

:::explain
Read the hardware on the left first: the blue 32-bit Multiplicand and amber left half of the 64-bit Product feed the green 32-bit ALU. The red right half holds the initial 32-bit Multiplier, and its rightmost bit (`Product0`) feeds the purple Control test. Follow the flowchart on the right from Start into the purple `Test Product0` diamond. Take the green `= 1` branch to add Multiplicand to the left half, or the blue `= 0` branch to skip adding. Both paths then shift the 64-bit Product right 1 bit and loop through the amber diamond for 32 repetitions.
:::

:::example Tracing 1000 times 1001 on the 4-bit refined multiplier {#l7-ex-mul-trace}
**Given.** 4-bit Multiplicand `1000` ($8$) and 4-bit Multiplier `1001` ($9$) from [Slide 11](#slide:L7-11), running on a 4-bit version of the refined hardware on [Slide 12](#slide:L7-12) (8-bit Product register, 4 repetitions).

**Find.** The 8-bit Product register after each repetition and the final product.

**Method.** Initialize `Product = 0000 1001`. In each repetition, test the rightmost bit (`Product0`): if `1`, add `1000` to the left 4 bits; then shift the 8-bit Product (including any carry out of bit 7) right by 1 bit.

1. **Start.** `Product = 0000 1001`.
2. **Repetition 1.** `Product0 = 1`. Add `1000` to left half `0000` $\to$ `1000 1001`. Shift right 1 bit $\to$ **`0100 0100`**.
3. **Repetition 2.** `Product0 = 0`. No add. Shift right 1 bit $\to$ **`0010 0010`**.
4. **Repetition 3.** `Product0 = 0`. No add. Shift right 1 bit $\to$ **`0001 0001`**.
5. **Repetition 4.** `Product0 = 1`. Add `1000` to left half `0001` $\to$ `1001 0001`. Shift right 1 bit $\to$ **`0100 1000`**.

**Check.** Decode `0100 1000`: $2^6 + 2^3 = 64 + 8 = 72$. Independently, $8 \times 9 = 72$.

**Answer.** Final 8-bit Product is **`0100 1000`** ($72$).
:::

{{fig:l7-mul-trace}} shows this register evolution visually row by row.

:::diagram l7-mul-trace
Step-by-step register trace of 1000 times 1001 (8 times 9 = 72) on the 4-bit refined shift-add multiplier.
:::

:::explain
Each row shows the 8-bit Product register split into its amber left half and red right half after one repetition. Notice how the original multiplier bits (`1001`) shift out of the rightmost position one by one while the partial sum builds up from the left, ending inside the green box at `0100 1000` ($72$).
:::

:::widget mul-div-stepper preset=l7-11
Step through `1000 x 1001` one repetition at a time on the refined multiplier, then set Multiplicand to 11, Multiplier to 5 and Operand width to 4 to watch carries enter the left half and shift right.
:::

### Multiplication in MIPS {slides:L7-13} {#l7-mips-multiply}

Because multiplying two 32-bit registers creates a 64-bit product, MIPS provides two dedicated 32-bit product registers outside the general-purpose register file ([Slide 13](#slide:L7-13)):
- **`HI`**: holds the most-significant 32 bits of the 64-bit product.
- **`LO`**: holds the least-significant 32 bits of the 64-bit product.

| Instruction | Type | Operation |
| :- | :-: | :- |
| `mult $rs, $rt` | Hardware | Signed 32-bit multiply; writes 64-bit product into `HI` and `LO` |
| `multu $rs, $rt` | Hardware | Unsigned 32-bit multiply; writes 64-bit product into `HI` and `LO` |
| `mfhi $rd` | Hardware (R-type) | Move from `HI` into general register `$rd` |
| `mflo $rd` | Hardware (R-type) | Move from `LO` into general register `$rd` |
| `mul $rd, $rs, $rt` | Pseudo (Slide 13) | Multiply without overflow check; puts lower 32 bits into `$rd` |
| `mulo` / `mulou` | Pseudo | Three-operand signed / unsigned multiply with overflow check |

{slides:L7-11,L7-12,L7-13}

:::question Tracing refined shift-add multiplication and MIPS HI/LO registers {#l7-q-mul-trace}
- **(a)** Trace `1011 x 0101` ($11 \times 5$) step by step on the 4-bit refined shift-add multiplier (8-bit Product register, 4 repetitions), showing the Product register after each add and shift.
- **(b)** Suppose MIPS runs `multu $s0, $s1` with `$s0 = 0x0001 0000` ($2^{16}$) and `$s1 = 0x0001 0000` ($2^{16}$). What 32-bit hex values end up in `HI` and `LO`, and what single value would `mul $t0, $s0, $s1` write into `$t0`?
:::

:::solution
**Given.** (a) 4-bit Multiplicand `1011` ($11$) and Multiplier `0101` ($5$). (b) Two 32-bit operands equal to `0x0001 0000` ($2^{16}$).

**Find.** (a) Product register at each of the 4 repetitions. (b) `HI`, `LO`, and `$t0` after `mul`.

**Method.** Run the refined multiplier loop (`Product0` test, conditional add to left half, 1-bit right shift) for 4 steps, then compute $2^{16} \times 2^{16}$ in 64-bit hex.

**(a) Refined 4-bit trace of `1011 x 0101`.**

1. **Start.** `Product = 0000 0101`.
2. **Repetition 1.** `Product0 = 1`. Add `1011` to left half `0000` $\to$ `1011 0101`. Shift right 1 bit $\to$ **`0101 1010`**.
3. **Repetition 2.** `Product0 = 0`. No add. Shift right 1 bit $\to$ **`0010 1101`**.
4. **Repetition 3.** `Product0 = 1`. Add `1011` to left half `0010`: `0010 + 1011 = 1101`, giving `1101 1101`. Shift right 1 bit $\to$ **`0110 1110`**.
5. **Repetition 4.** `Product0 = 0`. No add. Shift right 1 bit $\to$ **`0011 0111`**.

**(b) 32-bit MIPS `multu` and `mul`.**

1. **64-bit product.** $2^{16} \times 2^{16} = 2^{32}$, which in 64-bit hex is `0x0000 0001 0000 0000`.
2. **`HI` and `LO`.** Upper 32 bits go to `HI` = **`0x0000 0001`**, and lower 32 bits go to `LO` = **`0x0000 0000`**.
3. **Pseudo-instruction `mul`.** Copies only the lower 32 bits (`LO`) into `$t0` without trapping, so `$t0` receives **`0x0000 0000`** (silently losing the upper bit!).

**Check.** For (a), `0011 0111` $= 32 + 16 + 4 + 2 + 1 = 55$, matching $11 \times 5 = 55$. For (b), $2^{16} = 65\,536$, and $65\,536^2 = 4\,294\,967\,296 = 1 \times 2^{32} + 0$.

**Answer.** (a) Final 8-bit Product is **`0011 0111`** ($55$). (b) `HI = 0x0000 0001`, `LO = 0x0000 0000`, and `mul` writes **`0x0000 0000`** into `$t0`.
:::

## Binary Division and MIPS Divide {slides:L7-14} {#l7-division}

Integer division takes a **Dividend** and a non-zero **Divisor** and produces two outputs: a **Quotient** and a **Remainder** ([Slide 14](#slide:L7-14)). Every valid integer division obeys the identity:

:::formula Division identity {#l7-div-identity}
$$
\text{Dividend} = \text{Quotient} \times \text{Divisor} + \text{Remainder}
$$
For unsigned integers, $0 \le \text{Remainder} < \text{Divisor}$.
:::

On paper, binary long division uses the exact same "junior school" method as base 10 ([Slide 14](#slide:L7-14)), except each quotient digit can only be `0` or `1`:
- Check whether the shifted divisor fits into the current partial dividend.
- If it fits (difference $\ge 0$), write quotient bit `1` and keep the difference.
- If it does not fit (difference $< 0$), write quotient bit `0` and keep the partial dividend unchanged.

On Slide 14's example `1001010` ($74$) divided by `1000` ($8$), `1000` fits into `1001` once, giving quotient bit `1` and remainder `1`. It fails on `10` (`0`) and `101` (`0`), then fits into `1010` once, leaving quotient `1001` ($9$) and remainder `10` ($2$). Check: $9 \times 8 = 72$, and $72 + 2 = 74$.

### Restoring Division Hardware {slides:L7-16} {#l7-division-hardware}

Unlike a human who can tell by eye whether the divisor fits, hardware tests by **subtracting first** and checking the sign ([Slide 16](#slide:L7-16)). If the subtraction goes negative, hardware **restores** the Remainder by adding the Divisor back. This method is **restoring division**.

In the first hardware version on [Slide 16](#slide:L7-16), an $n$-bit Divisor starts in the **left half** of a $2n$-bit Divisor register, while the Dividend starts in a $2n$-bit Remainder register. The $n$-bit Quotient starts at `0`, and the loop runs **$n + 1$ repetitions** (33 repetitions for 32-bit MIPS) so the Divisor aligns at every bit position from $n$ down to $0$.

{slides:L7-17}

[Slide 17](#slide:L7-17) then introduces **refined division hardware**: hold the 32-bit Divisor fixed, shrink the ALU to 32 bits, and shift the 64-bit Remainder left while inserting each Quotient bit on the right. Notice Slide 17's takeaway. **It looks a lot like a multiplier, so the same hardware can be used for both.**

{{fig:l7-div-hardware}} puts both dividers side by side.

:::diagram l7-div-hardware
Side-by-side comparison of the first restoring division hardware (64-bit Divisor and ALU, left) and the refined division hardware (32-bit Divisor and ALU, right).
:::

:::explain
Compare the two panels side by side. On the left, a blue 64-bit Divisor shifts right and subtracts inside a green 64-bit ALU from an amber 64-bit Remainder, while purple Control shifts bits into a separate red 32-bit Quotient register. On the right, the blue Divisor and green ALU shrink to 32 bits, and the red 32-bit Quotient shares the right half of the 64-bit Remainder register, matching the refined multiplier in {{fig:l7-mul-hardware}}.
:::

{{fig:l7-div-flowchart}} shows the restoring algorithm flowchart alongside the full 5-repetition trace of `74 / 8`.

:::diagram l7-div-flowchart
Restoring division algorithm flowchart (left) and the 5-repetition trace of 1001010 divided by 1000 (74 divided by 8 = 9 remainder 2, right).
:::

:::explain
Read the flowchart top to bottom: blue subtracts the Divisor from Remainder, then purple checks whether Remainder $\ge 0$. On the green Yes branch, shift Quotient left and set LSB to `1`; on the red No branch, restore Remainder by adding Divisor back, shift Quotient left, and set LSB to `0`. Amber then shifts Divisor right 1 bit for the next repetition. On the right, the 5-repetition table traces `0100 1010` ($74$) divided by `1000` ($8$), highlighting the two green keep steps (reps 2 and 5) that build Quotient `1001` ($9$) and Remainder `0010` ($2$).
:::

:::example Tracing 74 divided by 8 on the restoring divider {#l7-ex-div-trace}
**Given.** Dividend `0100 1010` ($74$) in an 8-bit Remainder register and 4-bit Divisor `1000` ($8$) loaded into the left half of an 8-bit Divisor register (`1000 0000` $= 128$), from [Slide 14](#slide:L7-14) and [Slide 16](#slide:L7-16).

**Find.** Quotient and Remainder after $n + 1 = 5$ repetitions.

**Method.** Subtract Divisor from Remainder; if $\ge 0$, keep and shift `1` into Quotient; if $< 0$, restore Remainder and shift `0` into Quotient; then shift Divisor right 1 bit.

1. **Rep 1 (`Div = 1000 0000 = 128`).** $74 - 128 = -54 < 0$: restore `Rem = 0100 1010`, `Q = 0000`, shift Div $\to$ `0100 0000` ($64$).
2. **Rep 2 (`Div = 0100 0000 = 64`).** $74 - 64 = 10 \ge 0$: keep `Rem = 0000 1010`, `Q = 0001`, shift Div $\to$ `0010 0000` ($32$).
3. **Rep 3 (`Div = 0010 0000 = 32`).** $10 - 32 = -22 < 0$: restore `Rem = 0000 1010`, `Q = 0010`, shift Div $\to$ `0001 0000` ($16$).
4. **Rep 4 (`Div = 0001 0000 = 16`).** $10 - 16 = -6 < 0$: restore `Rem = 0000 1010`, `Q = 0100`, shift Div $\to$ `0000 1000` ($8$).
5. **Rep 5 (`Div = 0000 1000 = 8`).** $10 - 8 = 2 \ge 0$: keep **`Rem = 0000 0010`** ($2$), **`Q = 1001`** ($9$).

**Check.** Substitute into the division identity: $\text{Quotient} \times \text{Divisor} + \text{Remainder} = 9 \times 8 + 2 = 72 + 2 = 74$, and $0 \le 2 < 8$.

**Answer.** Quotient is **`1001`** ($9$) and Remainder is **`0010`** ($2$).
:::

:::widget mul-div-stepper preset=l7-14
Step through `74 / 8` on the restoring divider of Slide 16 to watch every subtract, restore, and shift, then choose Divide and set Dividend to 11, Divisor to 3 and Operand width to 4.
:::

### Division in MIPS {slides:L7-15} {#l7-mips-divide}

MIPS reuses the exact same `HI` and `LO` registers for division ([Slide 15](#slide:L7-15)), storing the **Remainder in `HI`** and the **Quotient in `LO`**:

- **Hardware `div $rs, $rt` and `divu $rs, $rt`**: signed and unsigned division of `$rs` by `$rt`, placing Remainder in `HI` and Quotient in `LO`. Hardware **ignores overflow and divide-by-zero** in both cases.
- **Pseudo-instructions `div $rd, $rs, $rt` and `divu $rd, $rs, $rt`**: three-operand shorthands that put the quotient into `$rd`. Signed `div` checks overflow in software, whereas unsigned `divu` does not. [Slide 15](#slide:L7-15) shows the core expansion:

```mips
div  $rs, $rt   # Perform signed division, result in LO (quotient) and HI (remainder)
mflo $rd        # Move quotient (LO) into $rd
```

[Slide 15](#slide:L7-15) adds a critical warning for programmers. **MIPS software must check the divisor to discover division by zero as well as overflow.** For example, dividing $-2^{31}$ by $-1$ produces $+2^{31}$, which overflows 32-bit two's complement.

{slides:L7-14,L7-15,L7-16}

:::question Step-by-step restoring division trace and MIPS HI/LO placement {#l7-q-div-trace}
Divide `1011` ($11$) by `0011` ($3$) using the 4-bit restoring division hardware (8-bit Remainder and Divisor registers, 4-bit Quotient, 5 repetitions).

- **(a)** Show the Divisor, Remainder (after keep or restore), and Quotient after each of the 5 repetitions.
- **(b)** Verify the result with the division identity, and state which MIPS register (`HI` or `LO`) receives each value after `div $s0, $s1`.
:::

:::solution
**Given.** 4-bit Dividend `1011` ($11$) in 8-bit `Rem = 0000 1011`, 4-bit Divisor `0011` ($3$) in the left half of 8-bit `Div = 0011 0000` ($48$), and `Q = 0000`.

**Find.** (a) Trace of all 5 repetitions. (b) Identity check and MIPS `HI`/`LO` mapping.

**Method.** Run 5 repetitions of subtract, test sign, keep-or-restore, shift `Q` left with `1`/`0`, and shift `Div` right 1 bit.

**(a) Five-repetition restoring trace.**

1. **Rep 1 (`Div = 0011 0000 = 48`).** $11 - 48 = -37 < 0$: restore `Rem = 0000 1011`, `Q = 0000`, next `Div = 0001 1000` ($24$).
2. **Rep 2 (`Div = 0001 1000 = 24`).** $11 - 24 = -13 < 0$: restore `Rem = 0000 1011`, `Q = 0000`, next `Div = 0000 1100` ($12$).
3. **Rep 3 (`Div = 0000 1100 = 12`).** $11 - 12 = -1 < 0$: restore `Rem = 0000 1011`, `Q = 0000`, next `Div = 0000 0110` ($6$).
4. **Rep 4 (`Div = 0000 0110 = 6`).** $11 - 6 = 5 \ge 0$: keep `Rem = 0000 0101` ($5$), `Q = 0001`, next `Div = 0000 0011` ($3$).
5. **Rep 5 (`Div = 0000 0011 = 3`).** $5 - 3 = 2 \ge 0$: keep **`Rem = 0000 0010`** ($2$), **`Q = 0011`** ($3$).

**(b) Identity check and MIPS registers.**

- **Identity check:** $\text{Quotient} \times \text{Divisor} + \text{Remainder} = 3 \times 3 + 2 = 9 + 2 = 11$, and $0 \le 2 < 3$.
- **MIPS `div $s0, $s1`:** `LO` receives the Quotient **`3`** (`0x0000 0003`), and `HI` receives the Remainder **`2`** (`0x0000 0002`).

**Check.** Run binary long division of `1011` by `11`: `11` fits into `101` once with remainder `10`. Bring down `1` to form `101`, where `11` fits once more with remainder `10`, giving quotient `11` ($3$) and remainder `10` ($2$).

**Answer.** (a) Final Quotient **`0011`** ($3$) and Remainder **`0010`** ($2$). (b) Since $3 \times 3 = 9$ and $9 + 2 = 11$, the identity holds; `LO` gets **`3`** and `HI` gets **`2`**.
:::

## IEEE 754 Floating-Point Representation {slides:L7-18} {#l7-ieee754-representation}

Fixed-width 32-bit and 64-bit integers cannot store fractions like $0.75$ or huge quantities like $6.02 \times 10^{23}$. As [Slide 18](#slide:L7-18) explains, computers represent non-integers in binary scientific notation around a **binary point** (the base-2 equivalent of a decimal point). Because the power of $2$ lets the binary point move left or right, this representation is called **floating-point (FP)**.

In decimal scientific notation, [Slide 18](#slide:L7-18) contrasts **normalized** numbers (exactly one non-zero digit before the point, such as $-2.34 \times 10^{56}$) against unnormalized forms ($+0.002 \times 10^{-4}$ or $+987.02 \times 10^{9}$). In binary, places right of the binary point carry negative powers of $2$: $2^{-1} = 0.5$, $2^{-2} = 0.25$, and $2^{-3} = 0.125$. A normalized binary floating-point number therefore always has the form $\pm 1.\text{xxxxxxx}_2 \times 2^{\text{yyyy}}$ (single `1` before the binary point).

Take the number $2.5$. Splitting it into powers of $2$ gives $2 + 0.5 = 10.1_2$. Moving the binary point one place left gives $1.01_2 \times 2^{1}$. Here the **significand** (the number before the power of $2$) is $1.01_2$, and the **actual exponent** is $e = 1$.

{slides:L7-19}

To store floating-point values uniformly across computers, the Institute of Electrical and Electronics Engineers defined the **IEEE 754** standard ([Slide 18](#slide:L7-18), [Slide 19](#slide:L7-19)). It specifies two core formats corresponding to C's `float` and `double` types: 32-bit **single precision** and 64-bit **double precision**.

:::keyidea The design behind IEEE 754 {#l7-ieee754-idea}
Pack each floating-point word left to right: sign, exponent, then fraction. Drop the leading `1.` because every normalized binary number starts with it. Add a fixed offset to the exponent so stored exponents are unsigned integers.
:::

Each word splits into three fields, with its 32 or 64 bits numbered from left to right down to bit 0 ([Slide 19](#slide:L7-19)). From left to right they are the sign bit $S$, `Exponent`, and `Fraction`. {{fig:l7-ieee754-format}} shows both layouts.

:::diagram l7-ieee754-format
IEEE 754 single-precision (32-bit) and double-precision (64-bit) field layouts with bit indices and field widths.
:::

:::explain
The top strip shows a 32-bit single-precision word and the bottom strip shows a 64-bit double-precision word. Read left to right: blue marks the 1-bit sign $S$, green marks `Exponent`, and red marks `Fraction`. Grey numbers above each strip give the bit indices, and coloured labels below give each field width. Now read the double-precision strip yourself: find the bit index of $S$, the bit range of `Exponent`, and the bit range of `Fraction`.
:::

Think of the exponent offset like measuring temperature in Kelvin instead of Celsius: shifting the zero mark upward turns negative numbers into positive unsigned integers while keeping their order unchanged. Each coloured box in {{fig:l7-ieee754-format}} holds one piece of the number:

- **Sign bit ($S$, blue).** Bit 31 in single precision, or bit 63 in double precision. Here $S = 0$ means **non-negative** (positive or zero), and $S = 1$ means **negative**. Storing the sign separately lets positive and negative numbers share the same **magnitude** (size without the sign) range.
- **`Exponent` (green).** 8 bits at positions 30 to 23 in single precision, or 11 bits at positions 62 to 52 in double precision. Rather than storing $e$ in two's complement, IEEE 754 adds a constant offset called the **Bias**. For a normalized number, `Exponent` stores the [unsigned integer](#l7-unsigned-and-twos-complement) $\text{Exponent} = e + \text{Bias}$: single precision uses $\text{Bias} = 2^{7} - 1 = 127$, and double precision uses $\text{Bias} = 2^{10} - 1 = 1023$.
- **`Fraction` (red).** 23 bits at positions 22 to 0 in single precision, or 52 bits at positions 51 to 0 in double precision. Because every normalized binary significand begins with `1.`, IEEE 754 omits that unchanging digit as a **hidden bit** and stores only the bits after the binary point. In these notes, `Fraction` names both those stored bits and the value $0.\text{bits}_2$ they stand for: for $2.5$, `Fraction` stores `0100...00`, which stands for $0.01_2 = 2^{-2} = 0.25$.

For our $2.5$ example ($e = +1$), single precision stores $\text{Exponent} = 1 + 127 = 128 = 1000\,0000_2$. Beyond the slides, biased notation has a hardware payoff: adding the bias turns negative normalized exponents into smaller unsigned integers than positive ones, so hardware can compare two positive normalized numbers as ordinary unsigned integers.

Now combine all three fields of $2.5$ to recover its real value ($x$):
- Sign factor: $(-1)^0 = +1$.
- Significand: $1 + 0.25 = 1.25$.
- Power of $2$: $2^{128 - 127} = 2^{1} = 2$.
- Product: because the sign is positive, $1.25 \times 2 = 2.5$.

:::formula Normalized IEEE 754 value {#l7-ieee754-norm-formula}
$$
x = (-1)^S \times (1 + \text{Fraction}) \times 2^{(\text{Exponent} - \text{Bias})}
$$
Here $x$ is the real value, $S$ is $0$ or $1$, $\text{Fraction}$ is $0.\text{bits}_2$, $\text{Exponent}$ is the unsigned exponent field, and $\text{Bias}$ is the format's bias.
:::

### Single and Double Precision Range {slides:L7-20} {#l7-ieee754-range}

Knowing the bit widths lets you compute the smallest and largest magnitudes a normalized floating-point word can hold. [Slide 20](#slide:L7-20) and [Slide 21](#slide:L7-21) call these endpoints **Smallest value** and **Largest value**. We call them normalized magnitudes here because both signs $\pm$ exist, and [denormalized numbers](#l7-ieee754-denormalized) (special encodings with hidden bit `0`) reach even smaller magnitudes.

In single precision, the 8-bit `Exponent` runs from $0$ (`0000 0000`) to $255$ (`1111 1111`). Both all-zero and all-one patterns are reserved for special values, leaving `Exponent` $= 1$ to $254$ for normalized numbers ([Slide 20](#slide:L7-20)). That is why IEEE 754 sets $\text{Bias} = 127$: sitting near the middle of $1$ to $254$, it splits actual exponents nearly evenly into $-126$ through $+127$.

1. **Smallest normalized magnitude in single precision.** Choose the smallest allowed exponent and the smallest fraction.
   - `Exponent` $= 0000\,0001_2 = 1$, so $e = 1 - 127 = -126$.
   - `Fraction` $= 000\ldots 00_2 = 0$, so the significand is $1 + 0 = 1.0$.
   - To write $2^{-126}$ in base 10, multiply $-126$ by $\log_{10} 2 \approx 0.30103$: $-126 \times 0.30103 \approx -37.9298$. Split that into a positive part after the point ($0.0702$) plus a whole part ($-38$), so $2^{-126} = 10^{0.0702 - 38}$.
   - On a calculator, $10^{0.0702} \approx 1.175$, giving $\pm 1.0 \times 2^{-126} \approx \pm 1.175 \times 10^{-38} \approx \mathbf{\pm 1.2 \times 10^{-38}}$.

In general, any power $2^m$ converts to base 10 through $2^m = 10^{m \times \log_{10} 2}$. Split $m \times 0.30103$ into a positive part after the point, giving a factor between $1$ and $10$, plus a whole part giving the power of $10$. For the largest fraction, note also that in 3 bits, $0.111_2 + 0.001_2 = 1.000_2$, so $0.111_2 = 1 - 2^{-3}$. In the same way, 23 ones after the binary point equal $1 - 2^{-23}$, and 52 ones equal $1 - 2^{-52}$.

2. **Largest normalized magnitude in single precision.** Choose the largest allowed exponent and the largest fraction.
   - `Exponent` $= 1111\,1110_2 = 254$, so $e = 254 - 127 = +127$.
   - `Fraction` $= 111\ldots 11_2 = 1 - 2^{-23}$, so the significand is $1 + (1 - 2^{-23}) = 2 - 2^{-23} \approx 2.0$.
   - Approximate $2.0 \times 2^{+127} = 2^{128}$: $128 \times 0.30103 \approx 38.5318 = 0.5318 + 38$.
   - On a calculator, $10^{0.5318} \approx 3.403$, giving $\pm (2 - 2^{-23}) \times 2^{+127} \approx \pm 3.403 \times 10^{+38} \approx \mathbf{\pm 3.4 \times 10^{+38}}$.

{slides:L7-21}

Double precision gives `Exponent` 11 bits, running from $0$ (`000 0000 0000`) to $2047$ (`111 1111 1111`). Reserving $0$ and $2047$ leaves `Exponent` $= 1$ to $2046$ ([Slide 21](#slide:L7-21)):

1. **Smallest normalized magnitude in double precision.**
   - `Exponent` $= 000\,0000\,0001_2 = 1$, so $e = 1 - 1023 = -1022$.
   - `Fraction` $= 000\ldots 00_2 = 0$, so the significand is $1.0$.
   - Base-10 exponent: $-1022 \times 0.30103 \approx -307.6527 = 0.3473 - 308$.
   - On a calculator, $10^{0.3473} \approx 2.225$, giving $\pm 1.0 \times 2^{-1022} \approx \pm 2.225 \times 10^{-308} \approx \mathbf{\pm 2.2 \times 10^{-308}}$.
2. **Largest normalized magnitude in double precision.**
   - `Exponent` $= 111\,1111\,1110_2 = 2046$, so $e = 2046 - 1023 = +1023$.
   - `Fraction` $= 111\ldots 11_2 = 1 - 2^{-52}$, so the significand is $2 - 2^{-52} \approx 2.0$.
   - Approximate $2.0 \times 2^{+1023} = 2^{1024}$: $1024 \times 0.30103 \approx 308.2547 = 0.2547 + 308$.
   - On a calculator, $10^{0.2547} \approx 1.798$, giving $\pm (2 - 2^{-52}) \times 2^{+1023} \approx \pm 1.798 \times 10^{+308} \approx \mathbf{\pm 1.8 \times 10^{+308}}$.

Adding 3 extra exponent bits (from 8 to 11) expands the decimal range from $10^{\pm 38}$ to $10^{\pm 308}$.

| Range property | Single precision | Double precision |
| :- | :-: | :-: |
| Normalized `Exponent` field | $1$ to $254$ | $1$ to $2046$ |
| Actual exponent $e$ | $-126$ to $+127$ | $-1022$ to $+1023$ |
| Normalized magnitude range | $\approx 1.2 \times 10^{-38}$ to $3.4 \times 10^{+38}$ | $\approx 2.2 \times 10^{-308}$ to $1.8 \times 10^{+308}$ |

**Check.** The smallest and largest approximations must multiply to $2^{-126} \times 2^{128} = 2^{2} = 4$ in single precision, and $2^{-1022} \times 2^{1024} = 2^{2} = 4$ in double precision:
- Single: $(1.175 \times 10^{-38}) \times (3.403 \times 10^{38}) = 1.175 \times 3.403 \approx 4.00$.
- Double: $(2.225 \times 10^{-308}) \times (1.798 \times 10^{308}) = 2.225 \times 1.798 \approx 4.00$.

### Relative Precision {slides:L7-22} {#l7-ieee754-precision}

Range tells you how large or small a number can be. **Relative precision** is the step to the next representable number divided by the number itself, which tells you how many significant digits stay accurate across that range. Because normalization pins the leading `1` right before the binary point, no fraction bits are spent on leading zeros. As [Slide 22](#slide:L7-22) states, **all fraction bits are significant**.

To see relative precision on concrete numbers (an addition beyond the slides), look at two pairs in single precision. Right at $1.0$, flipping the rightmost bit of the 23-bit `Fraction` adds $2^{-23} \approx 0.000\,000\,12$, giving the next representable number $1.000\,000\,12$. The step divided by the value is $2^{-23} / 1.0 = 2^{-23}$, and the seventh decimal place is the first that can differ. Now jump to $8.0 = 1.0_2 \times 2^{3}$: the next representable number is $(1 + 2^{-23}) \times 8 = 8 + 8 \times 2^{-23} \approx 8.000\,000\,95$. The absolute gap is 8 times wider, yet the step divided by the value is still $(8 \times 2^{-23}) / 8 = 2^{-23}$.

In general, the relative step between adjacent normalized numbers is about $2^{-23}$ in single precision and $2^{-52}$ in double precision. To convert $n$ fraction bits into $d$ decimal digits, set $10^{-d} = 2^{-n}$ and take $\log_{10}$ of both sides: $d = n \times \log_{10} 2$. [Slide 22](#slide:L7-22) uses $\log_{10} 2 \approx 0.3$ (using $0.30103$ gives 7 and 16 when rounded):

- **Single precision ($n = 23$):** $23 \times \log_{10} 2 \approx 23 \times 0.3 = 6.9$. That captures 6 full decimal digits and falls just short of 7. The slide writes: **approx 6 decimal digits of precision**.
- **Double precision ($n = 52$):** $52 \times \log_{10} 2 \approx 52 \times 0.3 = 15.6$. The slide writes: **approx 16 decimal digits of precision**.

Keep the slide's 6 and 16 in mind for exams. In practice, a calculation that needs 10 accurate decimal digits loses about $10 - 6 = 4$ digits in single precision and needs double precision instead.

### Encoding a Decimal Number into IEEE 754 {slides:L7-23} {#l7-ieee754-encoding-example}

Some fractions split into powers of $2$ by eye ($0.75 = 0.5 + 0.25$), while others do not. Try converting $0.3125$ to binary by doubling it step by step:
1. $0.3125 \times 2 = 0.625$: integer digit `0`, remainder $0.625$.
2. $0.625 \times 2 = 1.25$: integer digit `1`, remainder $0.25$.
3. $0.25 \times 2 = 0.5$: integer digit `0`, remainder $0.5$.
4. $0.5 \times 2 = 1.0$: integer digit `1`, remainder $0$ (stop).

Reading the integer digits top to bottom gives $0.3125_{10} = 0.0101_2$ (check: $2^{-2} + 2^{-4} = 0.25 + 0.0625 = 0.3125$). This method is **repeated doubling**: each doubling moves the binary point one place right, so the digit crossing the point is the next bit. Keep only the fractional remainder for the next step. Stop when the remainder hits $0$ (a **finite** binary fraction), or when a remainder repeats and starts a repeating bit cycle.

To write 32-bit or 64-bit words compactly, group the bits into 4-bit **nibbles**. Replace each nibble with one base-16 digit, called **hexadecimal** and shortened to **hex**. Digits `0` to `9` stand for $0$ to $9$, digits `A` to `F` stand for $10$ to $15$, and the prefix **`0x`** marks hex.

Before writing the general steps, encode $+1.5$ in single precision:
1. Positive number, so $S = 0$.
2. $1.5 = 1 + 0.5 = 1.1_2 \times 2^0$, already normalized with $e = 0$.
3. `Exponent`: $0 + 127 = 127$. Because $128 = 2^7 = 1000\,0000_2$, subtracting $1$ leaves seven `1` bits: $127 = 2^7 - 1 = 0111\,1111_2$.
4. Dropping `1.` leaves `Fraction` $= 1000\ldots 00_2$ (`1` followed by 22 zeros).
5. Packing gives `0 01111111 1000...00`. Regrouping into nibbles gives `0011 1111 1100 0000 ...`, where `0011` $= 3$, `1111` $= 15 =$ `F`, and `1100` $= 12 =$ `C`, so $+1.5$ is `0x3FC0 0000`.

:::steps Encoding a binary fraction that fits in the field {#l7-ieee754-encode-steps}
This procedure covers non-zero numbers whose normalized form $1.\text{fraction}_2 \times 2^e$ has $e$ in the normalized range and at most 23 bits after `1.` in single precision (or 52 in double).

1. **Set the sign bit $S$.** Write $S = 0$ if positive, or $S = 1$ if negative.
2. **Convert the magnitude to binary and normalize to $1.\text{fraction}_2 \times 2^e$.** Use powers of $2$ or repeated doubling, and let $k$ be the number of places the binary point moves.
   - *Magnitude at least $2$:* move the point left by $k$ places until one `1` sits to its left; set $e = +k$.
   - *Magnitude at least $1$ and less than $2$:* the point stays put; set $e = 0$.
   - *Magnitude less than $1$:* move the point right by $k$ places past the first `1`; set $e = -k$.
3. **Compute `Exponent`.** Add $127$ in single precision or $1023$ in double precision to $e$. Write the sum in 8-bit or 11-bit unsigned binary, either by subtracting $|e|$ from `0111 1111` when $e < 0$ or by splitting the sum into powers of $2$.
4. **Build `Fraction`.** Drop the leading `1.` and pad with trailing zeros to fill 23 single-precision bits or 52 double-precision bits.
5. **Pack the word and group into hex.** Pack $S$, `Exponent`, and `Fraction` left to right, then split into 4-bit nibbles for hex.
:::

:::example Representing -0.75 in single and double precision {#l7-ex-neg-075}
**Given.** Decimal value $x = -0.75$ from [Slide 23](#slide:L7-23), which uses blue for $S$, green for `Exponent`, and red for `Fraction` just as {{fig:l7-ieee754-format}} does. Single precision uses $\text{Bias} = 127$, 8 exponent bits, and 23 fraction bits; double uses $\text{Bias} = 1023$, 11 exponent bits, and 52 fraction bits.

**Find.** The IEEE 754 single-precision and double-precision bit patterns and hexadecimal words for $-0.75$.

**Method.** Follow the five encoding steps in order: sign, normalized binary magnitude, `Exponent`, padded `Fraction`, then pack into hex.

1. **Set the sign bit.** Because $-0.75 < 0$, set $S = \mathbf{1}$.
2. **Convert the magnitude and normalize.** Split $0.75 = 0.5 + 0.25 = 0.11_2$. Because $0.75 < 1$, move the binary point $1$ place right past the first `1`: $0.11_2 = 1.1_2 \times 2^{-1}$, so $e = \mathbf{-1}$.
3. **Compute `Exponent`.**
   - Single: $\text{Exponent} = -1 + 127 = 126$. Subtracting $1$ from $127 = 0111\,1111_2$ gives $\mathbf{0111\,1110_2}$.
   - Double: $\text{Exponent} = -1 + 1023 = 1022$. Subtracting $1$ from $1023 = 011\,1111\,1111_2$ gives $\mathbf{011\,1111\,1110_2}$.
4. **Build `Fraction`.** Drop `1.` from $1.1_2$, leaving a single `1` bit, and pad with zeros:
   - Single (23 bits): `1` followed by 22 zeros, `1000 0000 0000 0000 0000 000`.
   - Double (52 bits): `1` followed by 51 zeros, `1000...00`.
5. **Pack and group into hex.**
   - Single (32 bits): `1 01111110 1000...00` regroups as `1011 1111 0100 0000 0000 0000 0000 0000`. Converting `1011` (`B`), `1111` (`F`), `0100` (`4`) gives **`0xBF40 0000`**.
   - Double (64 bits): `1 01111111110 1000...00` regroups as `1011 1111 1110 1000` followed by twelve `0000` nibbles. Converting `1110` (`E`) and `1000` (`8`) gives **`0xBFE8 0000 0000 0000`**.

**Check.** Expand `0xBF40 0000` back into `1 | 0111 1110 | 100 0000...` and `0xBFE8 0000 0000 0000` into `1 | 011 1111 1110 | 1000...`:
- Single `Exponent`: $64 + 32 + 16 + 8 + 4 + 2 = 126$, so $e = 126 - 127 = -1$.
- Double `Exponent`: $512 + 256 + 128 + 64 + 32 + 16 + 8 + 4 + 2 = 1022$, so $e = 1022 - 1023 = -1$.
- Significand from `Fraction` `1000...00`: $1 + 2^{-1} = 1.5$; with $S = 1$, $-1 \times 1.5 \times 2^{-1} = -0.75$. Both packed strings also match [Slide 23](#slide:L7-23).

**Answer.** Single precision: **`1 01111110 1000...00`** (`0xBF40 0000`). Double precision: **`1 01111111110 1000...00`** (`0xBFE8 0000 0000 0000`).
:::

:::widget ieee754 preset=l7-23
Inspect the bit fields of `-0.75`, then enter `+1.5` and `-13.625` to watch the sign, `Exponent`, and `Fraction` bits change while `1.` stays hidden.
:::

:::pitfall Two encoding mistakes to avoid {#l7-ieee754-encode-pitfalls}
- **Keeping the leading `1.` inside `Fraction`.** Because $1.5 = 1.1_2 \times 2^0$, it is tempting to write `1100...0` into `Fraction`. Hardware always restores another `1.` for normalized numbers, so `1100...0` decodes as $1.11_2 = 1.75$ instead of $1.5$.
- **Forgetting to add the bias to a negative exponent.** Storing $e = -1$ directly as 8-bit two's complement `1111 1111` puts `255` in `Exponent`. Because `255` is reserved, a decoder reads that word as a special encoding rather than $-0.75$.
:::

Beyond Slide 23, what happens when a normalized binary fraction has more than 23 single-precision bits (or 52 double-precision bits)? You run the same five steps and then **round** the leftover bits. Follow $+0.1$ in single precision:
1. **Set the sign bit.** Positive, so $S = 0$.
2. **Convert and normalize.** Repeated doubling on $0.1$ gives:
   - $0.1 \times 2 = 0.2$: integer digit `0`, remainder $0.2$.
   - $0.2 \times 2 = 0.4$: integer digit `0`, remainder $0.4$.
   - $0.4 \times 2 = 0.8$: integer digit `0`, remainder $0.8$.
   - $0.8 \times 2 = 1.6$: integer digit `1`, remainder $0.6$.
   - $0.6 \times 2 = 1.2$: integer digit `1`, remainder $0.2$.
   Because $0.2$ is the remainder of the first doubling, the four digits `0011` repeat forever: $0.1_{10} = 0.0001100110011\ldots_2$. Moving the binary point $4$ places right gives $1.1001\,1001\ldots_2 \times 2^{-4}$, so $e = -4$.
3. **Compute `Exponent`.** $-4 + 127 = 123$. Subtracting $4$ from $127 = 0111\,1111_2$ gives `0111 1011`.
4. **Keep 23 fraction bits.** The first 23 bits after `1.` are `1001 1001 1001 1001 1001 100`, and the leftover bits start with `1100...`.
5. **Truncated word.** Packing `0 01111011 10011001100110011001100` and regrouping into nibbles gives `0011 1101 1100 1100 1100 1100 1100 1100` (`0x3DCC CCCC`).
6. **Rounded word (round to nearest).** The first leftover bit sits one place right of the 23rd bit, worth exactly half of that last kept bit, so `1000...0` is exact halfway:
   - *More than half (starts with `1` plus any later `1`):* add $1$ to the last kept bit. Here `1100...` is above `1000...0`, so the final nibble `C` becomes `D`, giving **`0x3DCC CCCD`**.
   - *Less than half (starts with `0`):* keep the 23 bits unchanged. For example, $+0.7$ has leftover `00110...`, so it stays `0x3F33 3333`.
   - *Exactly half (`1000...0`, a tie):* settled by the rounding rules in [Accurate Arithmetic](#l7-accurate-arithmetic).

**Check.** Compare the two neighbours of $0.1$ at $e = -4$. The truncated word `0x3DCC CCCC` equals $\approx 0.099\,999\,9940$, off by $-6.0 \times 10^{-9}$, whereas the rounded word `0x3DCC CCCD` equals $\approx 0.100\,000\,0015$, off by $+1.5 \times 10^{-9}$. Because $1.5 \times 10^{-9} < 6.0 \times 10^{-9}$, `0x3DCC CCCD` is four times closer to $0.1$.

Notice two edge cases of bit counting and rounding:
- **Where bit counting starts.** $2^{-30}$ has 30 digits after its original binary point yet normalizes to $1.0_2 \times 2^{-30}$ (exact: `0x3080 0000`). By contrast, $2^{24} + 1 = 16\,777\,217$ is a whole integer yet normalizes to $1.000\ldots 0001_2 \times 2^{24}$ (24 bits after `1.`), so single precision must round it.
- **Carry into `Exponent`.** For $2 - 2^{-25} = 1.111\ldots 11_2 \times 2^0$ (25 ones after `1.`), the 23 kept bits are all `1`s and the leftover `11` rounds up. Adding $2^{-23}$ rolls all 23 ones over to $10.0_2 \times 2^0 = 1.0_2 \times 2^1$, raising `Exponent` from $127$ to $128$ and giving `0x4000 0000` ($2.0$).

### Denormalized Numbers {slides:L7-24} {#l7-ieee754-denormalized}

Now suppose a calculation produces $+2^{-128}$ in single precision. Its actual exponent is $-128$, below the smallest normalized exponent of $-126$. That condition is **exponent underflow**: as [Slide 24](#slide:L7-24) puts it, the **exponent is too small to represent** in normalized form. A normalized-only format cannot store $+2^{-128}$ at all and collapses it to $0$.

[Slide 24](#slide:L7-24) asks: **How to fit exponent in representable range?** The slide's answer is direct: **Shift fraction to the right**.

:::keyidea The idea behind denormalized numbers {#l7-denorm-idea}
When the exponent falls below the normalized floor, drop the hidden `1.` and shift the fraction bits right instead. Each right shift raises the exponent by 1, letting the number fit at the cost of fewer significant fraction bits.
:::

Watch how $+2^{-128}$ fits into single precision. Written in normalized form, $1.0_2 \times 2^{-128}$ sits $2$ steps below $-126$. Shift the significand right by $2$ places and add $2$ to the exponent:

$$
1.0_2 \times 2^{-128} = 0.1_2 \times 2^{-127} = 0.01_2 \times 2^{-126}
$$

Now the exponent is $-126$, the digit before the binary point is `0`, and the bits after it are `0100...00`. Two of the 23 fraction bits are spent holding that shift instead of extra precision.

To signal that the hidden bit has switched from `1` to `0`, IEEE 754 pairs the reserved all-zero `Exponent` (`000...0`) with a non-zero `Fraction`. Any pattern with that combination is a **denormalized number**. For $+2^{-128}$, hardware stores $S = 0$, $\text{Exponent} = 0000\,0000_2$, and $\text{Fraction} = 0100\ldots 00_2$ (`0x0020 0000`).

Why does hardware fix the denormalized actual exponent at $1 - \text{Bias}$ (`-126` for single, `-1022` for double) rather than $0 - \text{Bias}$ (`-127`)?
- With $1 - \text{Bias} = -126$, every denormalized number shares exponent $-126$, so consecutive values differ by a constant step of $2^{-23} \times 2^{-126} = 2^{-149}$. The largest denormalized value, $(1 - 2^{-23}) \times 2^{-126}$ (where `Fraction` is $111\ldots 11_2$), sits exactly one step of $2^{-149}$ below the smallest normalized value $1.0 \times 2^{-126}$. Values therefore shrink in equal steps down to zero, called **gradual underflow**.
- With $0 - \text{Bias} = -127$, that same largest denormalized pattern would give $(1 - 2^{-23}) \times 2^{-127} \approx 0.5 \times 2^{-126}$, leaving an empty hole from $0.5 \times 2^{-126}$ to $1.0 \times 2^{-126}$.

Setting only the rightmost fraction bit gives the smallest positive denormalized value:
- Single (`0x0000 0001`): $2^{-149}$. Base-10 exponent: $-149 \times 0.30103 \approx -44.8535 = 0.1465 - 45$, so $10^{0.1465} \times 10^{-45} \approx \mathbf{1.4 \times 10^{-45}}$.
- Double: $2^{-52} \times 2^{-1022} = 2^{-1074}$. Base-10 exponent: $-1074 \times 0.30103 \approx -323.3062 = 0.6938 - 324$, so $10^{0.6938} \times 10^{-324} \approx \mathbf{4.9 \times 10^{-324}}$.

:::formula Denormalized IEEE 754 value {#l7-ieee754-denorm-formula}
$$
x = (-1)^S \times (0 + \text{Fraction}) \times 2^{(1 - \text{Bias})}
$$
Applies when $\text{Exponent} = 0$ and $\text{Fraction} \neq 0$. For $+2^{-128}$ in single precision: $S = 0$, $\text{Fraction} = 0.01_2 = 0.25$, and $1 - \text{Bias} = -126$, giving $+0.25 \times 2^{-126} = 2^{-128}$. [Slide 25](#slide:L7-25) writes $(-1)^{\text{sign}} \times 0.f \times 2^{1 - \text{bias}}$.
:::

:::pitfall Denormalized exponent trap {#l7-ieee754-denorm-pitfall}
- **Using $0 - \text{Bias}$ when `Exponent` $= 0$.** Plugging `0` into $\text{Exponent} - \text{Bias}$ gives $-127$ instead of $-126$. For `0x0020 0000` (`Fraction` $= 0.25$), that error yields $0.25 \times 2^{-127} = 2^{-129}$, half the true value $+2^{-128}$.
:::

### The Complete IEEE 754 Encoding Table {slides:L7-25} {#l7-ieee754-encoding-table}

What should hardware return when a product overflows past $3.4 \times 10^{38}$ or a calculation divides a non-zero number by zero? What if an operation has no valid numerical answer? Reserving the all-one exponent covers those outcomes with infinity and **Not a Number (`NaN`)**. [Slide 25](#slide:L7-25) maps every 32-bit or 64-bit word into five rows:

| Single `Exponent` | Single `Fraction` | Double `Exponent` | Double `Fraction` | Object represented |
| :-: | :-: | :-: | :-: | :- |
| $0$ | $0$ | $0$ | $0$ | $0$ (zero) |
| $0$ | Non-zero | $0$ | Non-zero | $\pm$ Denormalized number |
| $1$ to $254$ | Anything | $1$ to $2046$ | Anything | $\pm$ Floating-point number (normalized) |
| $255$ | $0$ | $2047$ | $0$ | $\pm$ Infinity |
| $255$ | Non-zero | $2047$ | Non-zero | `NaN` (Not a Number) |

- **Zero.** Normalized numbers carry a hidden `1.` and can never equal zero; this row provides $+0$ ($S = 0$) and $-0$ ($S = 1$).
- **Denormalized number.** Uses the [denormalized formula](#l7-ieee754-denorm-formula) for gradual underflow.
- **$\pm$Floating-point number.** Slide 25's label for the everyday normalized row using the [normalized formula](#l7-ieee754-norm-formula).
- **$\pm$Infinity.** Records overflow past the largest finite magnitude (such as $10^{25} \times 10^{25} = 10^{50}$ in single precision) or dividing a non-zero number by zero ($1.0 / 0.0 = +\infty$).
- **`NaN`.** Marks an undefined operation with no valid numerical answer; [Slide 25](#slide:L7-25) lists **$\infty - \infty$** and **$0 / 0$**.

{{fig:l7-ieee754-numberline}} maps all four non-negative numerical regions onto one axis and places `NaN` off the line.

:::diagram l7-ieee754-numberline
Positive single-precision IEEE 754 value regions on a non-linear axis, from zero through denormalized and normalized numbers to infinity, with NaN off the line.
:::

:::explain
Read the horizontal axis left to right for non-negative single-precision values, not drawn to scale, with negative values mirroring it when $S = 1$. Purple marks zero (`0`) on the left, $+\infty$ on the right, and `NaN` in the box underneath (off the number line). The amber band holds denormalized numbers from $2^{-149}$ ($\approx 1.4 \times 10^{-45}$) up to $(1 - 2^{-23}) \times 2^{-126}$. Immediately across the vertical border, the blue band holds normalized numbers from $1.0 \times 2^{-126}$ ($\approx 1.2 \times 10^{-38}$) up to $(2 - 2^{-23}) \times 2^{127}$ ($\approx 3.4 \times 10^{38}$).
:::

:::example Decoding two single-precision words {#l7-ex-decode-two}
**Given.** Two 32-bit single-precision hex words, `0x40A0 0000` and `0x7F80 0000`, with $\text{Bias} = 127$.

**Find.** The IEEE 754 category and exact value of each word.

**Method.** Expand each hex digit to 4 binary bits, regroup explicitly as `S | Exponent | Fraction`, classify, and evaluate.

**(a) `0x40A0 0000`.**

1. **Expand to binary.** `4` $= 0100$, `0` $= 0000$, `A` $= 1010$, followed by five `0000` nibbles: `0100 0000 1010 0000 0000 0000 0000 0000`.
2. **Slice the fields.** Regroup into 1, 8, and 23 bits: `0 | 1000 0001 | 010 0000 0000 0000 0000 0000`.
   - $S = 0$, $\text{Exponent} = 1000\,0001_2 = 128 + 1 = \mathbf{129}$, $\text{Fraction} = 0100\,000\ldots 0_2$.
3. **Classify.** Because $1 \le 129 \le 254$, this is a **normalized number**.
4. **Compute the pieces.**
   - Actual exponent: $e = 129 - 127 = 2$, so $2^2 = 4$.
   - Fraction: $2^{-2} = 0.25$, so significand $= 1 + 0.25 = 1.25$.
5. **Multiply.** With $(-1)^0 = +1$, the value is $1.25 \times 4 = \mathbf{+5.0}$.

**(b) `0x7F80 0000`.**

1. **Expand to binary.** `7` $= 0111$, `F` $= 1111$, `8` $= 1000$, followed by five `0000` nibbles: `0111 1111 1000 0000 0000 0000 0000 0000`.
2. **Slice the fields.** Regroup into 1, 8, and 23 bits: `0 | 1111 1111 | 000 0000 0000 0000 0000 0000`.
   - $S = 0$, $\text{Exponent} = 1111\,1111_2 = \mathbf{255}$, and `Fraction` is all zeros ($0$).
3. **Classify.** Because $\text{Exponent} = 255$, $\text{Fraction} = 0$, and $S = 0$, this is **positive infinity** ($+\infty$).

**Check.**
- **(a)** Re-encode $+5.0$: $5 = 101_2 = 1.01_2 \times 2^2$, so $S = 0$, $\text{Exponent} = 2 + 127 = 129 = 1000\,0001_2$, and $\text{Fraction} = 0100\ldots 0_2$, packing to `0x40A0 0000`.
- **(b)** The largest positive finite word (`Exponent = 254`, 23 ones in `Fraction`) is `0x7F7F FFFF`. Adding `1` carries across all 23 ones into `Exponent = 255` and zeroes `Fraction`, producing `0x7F80 0000` ($+\infty$).

**Answer.** (a) Normalized number: **$+5.0$**. (b) **Positive infinity** ($+\infty$).
:::

:::steps Decoding an IEEE 754 bit pattern {#l7-ieee754-decode-steps}
1. **Expand to binary and slice the three fields.** Convert each hex digit to 4 bits and regroup left to right as `S | Exponent | Fraction` (1, 8, and 23 bits in single; 1, 11, and 52 bits in double). Read `Exponent` as an unsigned decimal integer.
2. **Classify and evaluate.**
   - *`Exponent` $= 0$ and `Fraction` $= 0$:* $+0$ when $S = 0$, or $-0$ when $S = 1$.
   - *`Exponent` $= 0$ and `Fraction` $\neq 0$:* denormalized; apply the [denormalized formula](#l7-ieee754-denorm-formula).
   - *`Exponent` in $1$ to $254$ for single or $1$ to $2046$ for double:* normalized; apply the [normalized formula](#l7-ieee754-norm-formula).
   - *`Exponent` $= 255$ for single or $2047$ for double, with `Fraction` $= 0$:* $+\infty$ when $S = 0$, or $-\infty$ when $S = 1$.
   - *`Exponent` $= 255$ for single or $2047$ for double, with `Fraction` $\neq 0$:* `NaN`.
:::

{slides:L7-20,L7-22,L7-24}

:::question Half-precision denormalized spacing and choosing exponent width {#l7-q-half-precision-design}
A 16-bit IEEE-style format has 1 sign bit $S$, a 5-bit `Exponent` ($\text{Bias} = 2^{4} - 1 = 15$, reserving `0` and `31`), and a 10-bit `Fraction`.

- **(a)** Find the smallest positive normalized value, the smallest positive denormalized value, and the largest positive denormalized value as exact powers of $2$. Verify that the step from the largest denormalized value to the smallest normalized value equals the denormalized spacing.
- **(b)** Suppose a custom scientific format must represent positive normalized values up to at least $10^{+100}$. What is the smallest number of exponent bits $k$ (with standard bias $2^{k-1} - 1$ and reserved all-zero and all-one exponents) that meets this requirement?
:::

:::solution
**Given.** (a) A 16-bit format (1 sign, 5 exponent, 10 fraction, $\text{Bias} = 15$). (b) Target normalized maximum $\ge 10^{100}$ with $k$ exponent bits.

**Find.** (a) Smallest normalized, smallest and largest denormalized values, and the gap at the boundary. (b) Minimum exponent width $k$.

**Method.** Apply the normalized and denormalized formulas with $\text{Bias} = 15$ and 10 fraction bits; for (b), convert $10^{100}$ into a power of $2$ using $\log_2 10 \approx 3.32193$.

**(a) Half-precision boundary values.**

1. **Smallest positive normalized value.** `Exponent` $= 1$ gives $e = 1 - 15 = -14$, and `Fraction` $= 0$, so value is $1.0 \times 2^{-14} = \mathbf{2^{-14}}$.
2. **Smallest positive denormalized value.** `Exponent` $= 0$ fixes actual exponent $1 - 15 = -14$. Setting only the 10th fraction bit gives `Fraction` $= 2^{-10}$, so value is $2^{-10} \times 2^{-14} = \mathbf{2^{-24}}$.
3. **Largest positive denormalized value.** All 10 fraction bits `1` give `Fraction` $= 1 - 2^{-10}$, so value is $(1 - 2^{-10}) \times 2^{-14} = \mathbf{2^{-14} - 2^{-24}}$ (equivalently $1023 \times 2^{-24}$).
4. **Boundary step.** Subtract largest denormalized from smallest normalized: $2^{-14} - (2^{-14} - 2^{-24}) = \mathbf{2^{-24}}$, matching the constant denormalized step.

**(b) Minimum exponent width $k$ for $10^{100}$.**

1. **Required power of $2$.** Since $10^{100} = 2^{100 \log_2 10}$ and $\log_2 10 \approx 3.32193$, we need $2^{e_{\max} + 1} \ge 2^{332.19}$, so $e_{\max} \ge 332$.
2. **Maximum actual exponent for $k$ bits.** Largest normalized `Exponent` is $2^k - 2$, and $\text{Bias} = 2^{k-1} - 1$, so $e_{\max} = (2^k - 2) - (2^{k-1} - 1) = 2^{k-1} - 1$.
3. **Test $k$.**
   - $k = 9$: $e_{\max} = 2^8 - 1 = 255 < 332$ (too small: $2^{256} \approx 1.2 \times 10^{77}$).
   - $k = 10$: $e_{\max} = 2^9 - 1 = 511 \ge 332$ (meets target!).

**Check.** For (a), count the 1024 equal steps from $0$ to $2^{-14}$: $1024 \times 2^{-24} = 2^{10} \times 2^{-24} = 2^{-14}$. For (b), with $k = 10$, $2^{512}$ has base-10 exponent $512 \times 0.30103 \approx 154.1 > 100$, while $k = 9$ reaches only $256 \times 0.30103 \approx 77.1 < 100$.

**Answer.** (a) Smallest normalized: **$2^{-14}$**; smallest denormalized: **$2^{-24}$**; largest denormalized: **$2^{-14} - 2^{-24}$** (boundary gap is **$2^{-24}$**). (b) Minimum exponent width is **$k = 10$ bits**.
:::

{slides:L7-23}

:::question Encoding +0.7 (round-down case) and -13.625 into IEEE 754 {#l7-q-encode-round-and-mixed}
Encode each decimal value into IEEE 754 representation:

- **(a)** Encode $+0.7$ into 32-bit single precision (showing the leftover bits and rounding decision) and write its 8-digit hex word.
- **(b)** Encode $-13.625$ into both 32-bit single precision and 64-bit double precision (exact binary and hex words).
:::

:::solution
**Given.** Decimal values $+0.7$ and $-13.625$, single-precision $\text{Bias} = 127$, and double-precision $\text{Bias} = 1023$.

**Find.** (a) Rounded single-precision hex word for $+0.7$. (b) Single-precision and double-precision hex words for $-13.625$.

**Method.** Follow the encoding steps; for $+0.7$, use repeated doubling to find the repeating bit cycle and compare the leftover tail against halfway (`1000...0`).

**(a) Single precision for $+0.7$.**

1. **Sign bit.** Positive, so $S = \mathbf{0}$.
2. **Repeated doubling on $0.7$.**
   - $0.7 \times 2 = 1.4$: digit `1`, remainder $0.4$.
   - $0.4 \times 2 = 0.8$: digit `0`, remainder $0.8$.
   - $0.8 \times 2 = 1.6$: digit `1`, remainder $0.6$.
   - $0.6 \times 2 = 1.2$: digit `1`, remainder $0.2$.
   - $0.2 \times 2 = 0.4$: digit `0`, remainder $0.4$ (repeats step 1's remainder!).
   So $0.7_{10} = 0.1\,0110\,0110\,0110\ldots_2$. Shifting the binary point $1$ place right gives $1.0110\,0110\,0110\ldots_2 \times 2^{-1}$, so $e = \mathbf{-1}$.
3. **Compute `Exponent`.** $-1 + 127 = 126 = \mathbf{0111\,1110_2}$.
4. **Keep 23 fraction bits and round.** The first 23 bits after `1.` are `0110 0110 0110 0110 0110 011`, and the leftover tail starts with `00110...`. Because the leftover begins with `0`, it is strictly **less than half**, so keep the 23 bits unchanged!
5. **Pack into hex.** `0 | 0111 1110 | 011 0011 0011 0011 0011 0011` regroups into `0011 1111 0011 0011 0011 0011 0011 0011`, giving **`0x3F33 3333`**.

**(b) Single and double precision for $-13.625$.**

1. **Sign and binary magnitude.** Because $-13.625$ is negative, $S = 1$.
   - Integer part: $13 = 8 + 4 + 1 = 1101_2$.
   - Fractional part: $0.625 = 0.5 + 0.125 = 0.101_2$, giving $1101.101_2$.
   - Shift the binary point $3$ places left: $1.101101_2 \times 2^{+3}$, so $e = \mathbf{+3}$.
2. **Single precision.** $\text{Exponent} = 3 + 127 = 130 = 128 + 2 = 1000\,0010_2$. `Fraction` is `101101` padded with 17 zeros. Packing `1 | 1000 0010 | 101 1010 0000...` regroups to `1100 0001 0101 1010 0000...`, giving **`0xC15A 0000`**.
3. **Double precision.** $\text{Exponent} = 3 + 1023 = 1026 = 1024 + 2 = 100\,0000\,0010_2$. `Fraction` is `101101` padded with 46 zeros. Packing `1 | 100 0000 0010 | 1011 0100...` regroups to `1100 0000 0010 1011 0100` followed by eleven `0` nibbles, giving **`0xC02B 4000 0000 0000`**.

**Check.** For (a), note that $0.7 = 7 \times 0.1$; since $0.1_{10} = 0.000110011\ldots_2$, $7 \times 0.1$ starts $0.10110\ldots_2 \approx 0.5 + 0.125 + 0.0625 + 0.0078 = 0.6953$, confirming the leading bits and `0x3F33 3333` $\approx 0.699\,999\,988$. For (b), decode `0xC15A 0000`: $-(1 + 0.5 + 0.125 + 0.0625 + 0.015625) \times 2^3 = -1.703125 \times 8 = -13.625$.

**Answer.** (a) $+0.7$ in single precision: **`0x3F33 3333`**. (b) $-13.625$ in single precision: **`0xC15A 0000`**; in double precision: **`0xC02B 4000 0000 0000`**.
:::

{slides:L7-25}

:::question Decoding four 32-bit IEEE 754 hexadecimal patterns {#l7-q-decode-patterns}
Classify each single-precision IEEE 754 hex word using the encoding table and find its exact value (leave powers of $2$ unexpanded where needed):

- **(a)** `0xC194 0000`
- **(b)** `0x8060 0000`
- **(c)** `0x8000 0000`
- **(d)** `0x7FC0 0001`
:::

:::solution
**Given.** Four single-precision hex words with $\text{Bias} = 127$: `0xC194 0000`, `0x8060 0000`, `0x8000 0000`, and `0x7FC0 0001`.

**Find.** Category and exact value of each word.

**Method.** Expand each hex word to 32 bits, regroup as `S | Exponent | Fraction`, classify by the encoding table, and evaluate.

**(a) `0xC194 0000`.**

1. **Expand and slice.** `1100 0001 1001 0100 0000 0000 0000 0000` regroups as `1 | 1000 0011 | 001 0100 0000 0000 0000 0000`.
   - $S = 1$, $\text{Exponent} = 1000\,0011_2 = 128 + 2 + 1 = \mathbf{131}$, $\text{Fraction} = 0010\,100\ldots 0_2$.
2. **Classify.** Normalized ($1 \le 131 \le 254$). Actual exponent is $e = 131 - 127 = 4$, so $2^4 = 16$.
3. **Compute significand.** Fraction is $2^{-3} + 2^{-5} = 1/8 + 1/32 = 5/32$, so significand is $1 + 5/32 = 37/32$.
4. **Multiply.** Because $S = 1$, the negative product is $-37 \times 16 / 32 = -37 / 2 = \mathbf{-18.5}$.

**(b) `0x8060 0000`.**

1. **Expand and slice.** `1000 0000 0110 0000 0000 0000 0000 0000` regroups as `1 | 0000 0000 | 110 0000 0000 0000 0000 0000`.
   - $S = 1$, $\text{Exponent} = \mathbf{0}$, $\text{Fraction} = 1100\,000\ldots 0_2 \neq 0$.
2. **Classify and evaluate.** Denormalized (`Exponent = 0`, `Fraction` $\neq 0$). Hidden bit is `0`, actual exponent is $1 - 127 = -126$, and `Fraction` $= 0.5 + 0.25 = 0.75$. With $S = 1$, value is **$-0.75 \times 2^{-126}$** (or $-3 \times 2^{-128}$).

**(c) `0x8000 0000`.**

1. **Expand and slice.** `1000 0000 0000 0000 0000 0000 0000 0000` regroups as `1 | 0000 0000 | 000 0000 0000 0000 0000 0000`.
   - $S = 1$, $\text{Exponent} = \mathbf{0}$, `Fraction` $= 0$.
2. **Classify.** **Negative zero** ($-0$).

**(d) `0x7FC0 0001`.**

1. **Expand and slice.** `0111 1111 1100 0000 0000 0000 0000 0001` regroups as `0 | 1111 1111 | 100 0000 0000 0000 0000 0001`.
   - $S = 0$, $\text{Exponent} = \mathbf{255}$, `Fraction` $\neq 0$.
2. **Classify.** **`NaN`** (Not a Number).

**Check.**
- **(a)** Re-encode $-18.5$: $18.5 = 16 + 2 + 0.5 = 10010.1_2 = 1.00101_2 \times 2^4$, giving $S = 1$, $\text{Exponent} = 131$, $\text{Fraction} = 001010\ldots 0_2$ $\to$ `0xC194 0000`.
- **(b)** Rewrite $-3 \times 2^{-128}$ as $-1.1_2 \times 2^{-127}$. Its exponent $-127$ is $1$ below $-126$, so shifting right by 1 gives $-0.11_2 \times 2^{-126}$, confirming `Fraction` $= 1100\ldots 0_2$.
- **(c) and (d)** Flip bit 31 of `0x8000 0000` to `0` and you get `0x0000 0000` ($+0$), confirming `-0`. Subtract `0x7F80 0000` ($+\infty$) from `0x7FC0 0001` and you get `0x0040 0001` ($\neq 0$, confined to bits 22 to 0), confirming `Exponent = 255` with non-zero `Fraction` (`NaN`).

**Answer.** (a) Normalized: **$-18.5$**. (b) Denormalized: **$-0.75 \times 2^{-126}$**. (c) **Negative zero** ($-0$). (d) **`NaN`**.
:::

{slides:L7-19}

:::question Testing a two's complement exponent design {#l7-q-twos-complement-exponent}
A classmate proposes replacing the biased-127 exponent in single precision with an 8-bit two's complement exponent, keeping the order $S$, `Exponent`, `Fraction`. The classmate claims hardware could still compare any two positive normalized floating-point numbers as 32-bit unsigned integers. Test this claim on $+0.25$ and $+4.0$, and explain what goes wrong.
:::

:::solution
**Answer.** The classmate is wrong. With an 8-bit two's complement exponent, $+0.25$ encodes as `0x7F00 0000` while $+4.0$ encodes as `0x0100 0000`, so unsigned comparison wrongly concludes $+0.25 > +4.0$. Biased notation avoids this flip because adding $127$ places every negative normalized exponent below every non-negative one in unsigned order.

**Why.**

1. **Normalize both values.** Both have $S = 0$ and `Fraction` $= 000\ldots 00_2$:
   - $+0.25 = 1.0_2 \times 2^{-2}$ ($e = -2$).
   - $+4.0 = 1.0_2 \times 2^{+2}$ ($e = +2$).
2. **Encode under two's complement exponent.** Here $e = -2$ becomes `1111 1110`, which equals $254$ unsigned, and $e = +2$ becomes `0000 0010`, which equals $2$ unsigned. Packing `S | Exponent | Fraction` gives:
   - $+0.25$: `0 | 1111 1110 | 000...00` $\to$ `0111 1111 0000 ...` (`0x7F00 0000`).
   - $+4.0$: `0 | 0000 0010 | 000...00` $\to$ `0000 0001 0000 ...` (`0x0100 0000`).
3. **Compare unsigned.** Because `0x7F00 0000 > 0x0100 0000`, the unsigned comparator reports $+0.25 > +4.0$.
4. **Compare under IEEE 754 biased-127.** $-2 + 127 = 125$ (`0x3E80 0000`) and $+2 + 127 = 129$ (`0x4080 0000`). Now `0x3E80 0000 < 0x4080 0000`, matching $+0.25 < +4.0$.

**Common wrong answer.** "Switching to a 32-bit signed comparator fixes it." That still fails: both words have $S = 0$ in bit 31, so a signed comparator also treats both as positive and still reports `0x7F00 0000 > 0x0100 0000`.
:::

## Floating-Point Addition and Multiplication {slides:L7-26} {#l7-fp-arithmetic}

Unlike integer arithmetic, floating-point operands carry separate exponents, so hardware cannot simply feed two raw 32-bit words into one integer adder. Both floating-point addition and floating-point multiplication follow structured multi-step algorithms that keep the result normalized and rounded.

### Floating-Point Addition: Decimal and Binary {slides:L7-26} {#l7-fp-addition}

You cannot add $9.999 \times 10^1$ and $1.610 \times 10^{-1}$ directly until both share the same power of $10$. Floating-point addition follows four stages ([Slide 26](#slide:L7-26), [Slide 27](#slide:L7-27)):

:::steps Floating-point addition algorithm {#l7-fp-add-steps}
1. **Align points.** Shift the significand of the number with the **smaller exponent** right by the exponent difference so both exponents match.
2. **Add significands.** Add (or subtract, if signs differ) the aligned significands.
3. **Normalize and check overflow/underflow.** Shift the sum left or right until it has one non-zero digit before the point, adjusting the exponent by the same count. Check whether the new exponent overflows or underflows.
4. **Round and renormalize if necessary.** Round the significand to the format's width. If rounding carries out (for example, `1.111` rounding up to `10.00`), shift right once more and increment the exponent.
:::

{slides:L7-27}

:::example Floating-point addition in decimal and binary (Slides 26 and 27) {#l7-ex-fp-add}
**Given.** (a) 4-digit decimal sum $9.999 \times 10^1 + 1.610 \times 10^{-1}$ ([Slide 26](#slide:L7-26)). (b) 4-bit binary sum $1.000_2 \times 2^{-1} + (-1.110_2 \times 2^{-2})$ ([Slide 27](#slide:L7-27)).

**Find.** The normalized, rounded sum for each case.

**Method.** Apply the four floating-point addition steps in order.

**(a) Decimal example ($9.999 \times 10^1 + 1.610 \times 10^{-1}$).**

1. **Align decimal points.** The smaller exponent is $-1$, which is $1 - (-1) = 2$ below $1$. Shift $1.610$ right by $2$ places: $0.0161 \times 10^1$ (truncated to 4 digits as $0.016 \times 10^1$ on Slide 26).
2. **Add significands.** $9.999 + 0.016 = 10.015$, giving $10.015 \times 10^1$.
3. **Normalize.** Shift right by $1$ place and increment the exponent: $1.0015 \times 10^2$.
4. **Round to 4 digits.** $1.0015$ rounds up to **`1.002 x 10^2`** (already normalized).

**(b) Binary example ($1.000_2 \times 2^{-1} + (-1.110_2 \times 2^{-2})$).**

1. **Align binary points.** The smaller exponent is $-2$, which is $1$ below $-1$. Shift $-1.110_2$ right by $1$ place: $-0.111_2 \times 2^{-1}$.
2. **Add significands.** $1.000_2 + (-0.111_2) = 0.001_2$, giving $0.001_2 \times 2^{-1}$.
3. **Normalize.** Shift $0.001_2$ left by $3$ places and subtract $3$ from the exponent: $1.000_2 \times 2^{-1 - 3} = 1.000_2 \times 2^{-4}$ (no overflow or underflow).
4. **Round.** Exact in 4 bits, so no change: **`1.000_2 x 2^-4`** ($0.0625$).

**Check.** In decimal, (a) is $99.99 + 0.161 = 100.151$, which rounds to 4 significant digits as $100.2 = 1.002 \times 10^2$. In (b), $1.000_2 \times 2^{-1} = 0.5$ and $-1.110_2 \times 2^{-2} = -1.75 / 4 = -0.4375$, and $0.5 - 0.4375 = 0.0625 = 2^{-4}$.

**Answer.** (a) **$1.002 \times 10^2$**. (b) **$1.000_2 \times 2^{-4} = 0.0625$**.
:::

### Floating-Point Addition Hardware {slides:L7-28} {#l7-fp-add-hardware}

[Slides 28 to 33](#slide:L7-28) build the floating-point addition hardware one stage at a time, matching every step of the algorithm:

1. **Compare exponents ([Slide 28](#slide:L7-28)).** A **Small ALU** subtracts the two 8-bit exponents to compute the **Exponent difference** and sends it to **Control**.

{slides:L7-29}

2. **Shift smaller significand right ([Slide 29](#slide:L7-29)).** Control drives three multiplexers: one picks the larger exponent, one sends the smaller significand into **Shift right**, and one passes the larger significand straight through.

{slides:L7-30}

3. **Add significands ([Slide 30](#slide:L7-30)).** A **Big ALU** adds or subtracts the aligned significands (24 bits in single precision plus extra rounding bits).

{slides:L7-31}

4. **Normalize ([Slide 31](#slide:L7-31)).** A **Shift left or right** unit shifts the Big ALU output into `1.fraction` form while an **Increment or decrement** unit updates the chosen exponent by the shift amount.

{slides:L7-32,L7-33}

5. **Round and renormalize ([Slide 32](#slide:L7-32), [Slide 33](#slide:L7-33)).** **Rounding hardware** rounds the normalized significand. When rounding creates a carry out of all fraction ones, the feedback loop returns the sum to Normalize for one final right shift and exponent bump.

{{fig:l7-fp-add-hw}} shows all five stages connected in one datapath.

:::diagram l7-fp-add-hw
Five-stage floating-point addition hardware datapath: exponent comparison, right shift for alignment, significand addition, normalization, and rounding with renormalization feedback.
:::

:::explain
Read top to bottom through the five numbered stages on the right. Green marks the Small ALU and Increment/decrement exponent path, while blue marks the Shift right and Normalize shifters. Red marks the Big ALU that adds or subtracts significands, and amber marks Control driving the muxes, shifters, and rounder. Purple marks Rounding hardware plus the dashed renormalization loop back into Normalize when rounding carries out.
:::

Because floating-point addition needs exponent comparison, variable shifting, wide addition, normalization, and rounding, it is far more complex and takes more clock cycles than integer addition.

### Floating-Point Multiplication {slides:L7-34} {#l7-fp-multiplication}

Floating-point multiplication is simpler than addition because exponents do **not** need alignment before multiplying! Instead, hardware processes the sign, exponent, and significands in parallel ([Slide 34](#slide:L7-34)):

:::steps Floating-point multiplication algorithm {#l7-fp-mul-steps}
1. **Add exponents and subtract Bias.** Because both stored exponents include one copy of `Bias`, adding them produces $(e_1 + \text{Bias}) + (e_2 + \text{Bias}) = e_1 + e_2 + 2 \times \text{Bias}$. Subtract `Bias` once so the result keeps exactly one `Bias` (Slide 34's check: $(5 + 127) + (2 + 127) - 127 = 7 + 127$).
2. **Multiply the significands (mantissas).** Multiply $1.M_1 \times 1.M_2$ as unsigned binary fractions. Because each factor is in $[1, 2)$, their product always lies in $[1, 4)$.
3. **Normalize.** If the product is $\ge 2$ (starts with `10.` or `11.`), shift right by 1 bit and add `1` to the exponent. Check for exponent overflow or underflow.
4. **Round and renormalize if necessary.** Round to 23 or 52 fraction bits; if rounding carries out, shift right 1 bit and increment the exponent again.
5. **Set the sign bit.** Set $S = 0$ if both operands have the same sign, or $S = 1$ if their signs differ ($S = S_1 \oplus S_2$).
:::

{slides:L7-35,L7-36,L7-37,L7-38,L7-39,L7-40}

:::example Tracing the six-step FP multiply example (Slides 35 to 40) {#l7-ex-fp-mul}
**Given.** Two IEEE 754 single-precision operands from [Slide 35](#slide:L7-35) ($\text{Bias} = 127$):
- Operand 1 (`0x83C0 0000`): `1 | 0000 0111 | 1000...00` ($-1.5 \times 2^{7 - 127} = -1.5 \times 2^{-120}$).
- Operand 2 (`0x7040 0000`): `0 | 1110 0000 | 1000...00` ($+1.5 \times 2^{224 - 127} = +1.5 \times 2^{+97}$).

**Find.** The single-precision product bit pattern and real value.

**Method.** Walk through the exact sequence of [Slides 36 to 40](#slide:L7-36): add exponents, subtract Bias, multiply mantissas, normalize, and set sign.

1. **Add biased exponents ([Slide 36](#slide:L7-36)).** `0000 0111` ($7$) $+$ `1110 0000` ($224$) $= 1110\,0111_2 = \mathbf{231}$.
2. **Subtract Bias ([Slide 37](#slide:L7-37)).** `1110 0111` ($231$) $-$ `0111 1111` ($127$) $= 0110\,1000_2 = \mathbf{104}$.
3. **Multiply mantissas ([Slide 38](#slide:L7-38)).** Restore the hidden `1.` on both operands: $1.1000_2 \times 1.1000_2 = \mathbf{10.0100_2}$ ($1.5 \times 1.5 = 2.25$).
4. **Normalize ([Slide 39](#slide:L7-39)).** Because $10.0100_2 \ge 2$, shift right 1 position to $1.0010_2$ (stored `Fraction` $= 0010\,00\ldots 0_2$) and add `1` to `Exponent`: $104 + 1 = 105 = \mathbf{0110\,1001_2}$.
5. **Set sign bit ([Slide 40](#slide:L7-40)).** Signs are `1` and `0` (different), so $S = \mathbf{1}$.

**Check.** Multiply the actual values directly: $(-1.5 \times 2^{-120}) \times (1.5 \times 2^{97}) = -2.25 \times 2^{-23} = -1.125 \times 2^{-22}$. Check our encoded exponent: $105 - 127 = -22$, and `Fraction` `0010...00` gives $1 + 2^{-3} = 1.125$, matching $-1.125 \times 2^{-22}$!

**Answer.** **`1 | 0110 1001 | 001 0000 0000 0000 0000 0000`** (`0xB490 0000`), equal to **$-1.125 \times 2^{105 - 127}$** ($-1.125 \times 2^{-22}$).
:::

{{fig:l7-fp-mul-steps}} summarizes all five lanes of this calculation in one picture.

:::diagram l7-fp-mul-steps
Step-by-step IEEE 754 floating-point multiplication pipeline on -1.5 times 2 to the -120 and 1.5 times 2 to the 97.
:::

:::explain
Read top to bottom from the two operand registers. The blue lane computes the sign via XOR (`1 XOR 0 = 1`), the green lane adds the biased exponents (`7 + 224 = 231`) and subtracts `127` to get `104`, and the red lane multiplies the mantissas (`1.1 x 1.1 = 10.01`). The amber Normalize box shifts `10.01` right to `1.001` and increments `104` to `105`, assembling the purple final word `0xB490 0000`.
:::

:::widget ieee754 preset=l7-35
Walk through Slide 35's multiplication (`0x83C0 0000` times `0x7040 0000`), then test `-2.75 x 1.25` (`mul=0xC0300000,0x3FA00000`) to see a product that needs no normalization shift.
:::

{slides:L7-27,L7-33}

:::question Binary floating-point addition and rounding-triggered renormalization {#l7-q-fp-add-renorm}
- **(a)** Compute $1.5 + (-0.1875)$ in IEEE 754 single precision step by step, and give the final 8-digit hex word.
- **(b)** Using 4-bit binary significands (3 fraction bits after `1.`) and round-to-nearest-even, compute $1.111_2 \times 2^0 + 1.000_2 \times 2^{-4}$. Explain why this sum triggers the renormalization feedback path on Slide 33.
:::

:::solution
**Given.** (a) Single-precision operands $1.5$ and $-0.1875$. (b) 4-bit significand sum $1.111_2 \times 2^0 + 1.000_2 \times 2^{-4}$.

**Find.** (a) Single-precision hex word of the sum. (b) Normalized, rounded result and why renormalization triggers.

**Method.** Follow the four floating-point addition steps: align points, add/subtract significands, normalize, and round (renormalizing if rounding carries out).

**(a) Single precision: $1.5 + (-0.1875)$.**

1. **Normalize operands.** $1.5 = 1.100_2 \times 2^0$ (`Exponent = 127`), and $-0.1875 = -(0.125 + 0.0625) = -0.0011_2 = -1.100_2 \times 2^{-3}$ (`Exponent = 124`).
2. **Align binary points.** Exponent difference is $0 - (-3) = 3$. Shift $-1.100_2$ right by 3 places: $-0.0011_2 \times 2^0$.
3. **Subtract significands.** $1.1000_2 - 0.0011_2 = \mathbf{1.0101_2}$, giving $1.0101_2 \times 2^0$.
4. **Normalize and pack.** Already normalized ($e = 0$, `Exponent` $= 127 = 0111\,1111_2$, $S = 0$, `Fraction` $= 0101\,00\ldots 0_2$). Packing `0 | 0111 1111 | 010 1000 0000...` gives **`0x3FA8 0000`**.

**(b) 4-bit binary sum triggering Slide 33's renormalization loop.**

1. **Align binary points.** Shift $1.000_2 \times 2^{-4}$ right by 4 places: $0.0001_2 \times 2^0$.
2. **Add significands.** $1.111_2 + 0.0001_2 = 1.1111_2 \times 2^0$ (already normalized before rounding).
3. **Round to 3 fraction bits.** The discarded 4th bit is `1` (exact halfway between odd `1.111` and even `10.00`). Round-to-nearest-even adds $0.001_2$, carrying across every `1` bit to produce `10.00_2 x 2^0`.
4. **Renormalize.** Because `10.00_2` is unnormalized, hardware sends it back through the Slide 33 feedback loop: shift right 1 bit and add 1 to the exponent, giving **`1.000_2 x 2^1`** ($2.0$).

**Check.** In (a), $1.5 - 0.1875 = 1.3125 = 1 + 0.25 + 0.0625 = 1.0101_2$, matching `0x3FA8 0000`. In (b), $1.875 + 0.0625 = 1.9375$, halfway between odd $1.875$ and even $2.0$, so nearest-even picks $2.0 = 1.000_2 \times 2^1$.

**Answer.** (a) **`0x3FA8 0000`** ($1.3125$). (b) **`1.000_2 x 2^1`** ($2.0$); rounding up all `1`s produced `10.00_2`, forcing a second normalization right shift and exponent increment.
:::

{slides:L7-34,L7-35,L7-40}

:::question IEEE 754 floating-point multiplication (no-renorm case and overflow check) {#l7-q-fp-mul-practice}
- **(a)** Multiply $-2.75$ (`0xC030 0000`) by $+1.25$ (`0x3FA0 0000`) in IEEE 754 single precision using the five multiplication steps, and write the final 8-digit hex word.
- **(b)** Does the single-precision product $(1.5 \times 2^{80}) \times (1.5 \times 2^{60})$ overflow? Show the biased exponent after normalization.
:::

:::solution
**Given.** (a) $-2.75$ (`1 | 1000 0000 | 0110...`) and $+1.25$ (`0 | 0111 1111 | 0100...`). (b) $1.5 \times 2^{80}$ times $1.5 \times 2^{60}$ in single precision (max normalized `Exponent = 254`, $e_{\max} = +127$).

**Find.** (a) Single-precision hex product of $-2.75 \times 1.25$. (b) Overflow status and normalized biased exponent of $(1.5 \times 2^{80}) \times (1.5 \times 2^{60})$.

**Method.** Add biased exponents and subtract 127, multiply `1.Fraction` values, normalize only if product $\ge 2$, and XOR the signs.

**(a) Single-precision product of $-2.75 \times 1.25$.**

1. **Add exponents and subtract Bias.** Sum the biased exponents: $128 + 127 = 255$. Subtract Bias: $255 - 127 = \mathbf{128}$ (`1000 0000`).
2. **Multiply significands.** $1.011_2 \times 1.010_2$:
   - $1.011_2 \times 1 = 1.01100_2$.
   - $1.011_2 \times 0.01_2 = 0.01011_2$.
   - Sum: $1.01100_2 + 0.01011_2 = \mathbf{1.10111_2}$.
3. **Normalize.** Because $1.10111_2 < 2$, it is **already normalized** (no shift and `Exponent` stays $128$).
4. **Sign and pack.** $S = 1 \oplus 0 = \mathbf{1}$, `Exponent` $= 1000\,0000_2$, `Fraction` $= 1011\,1000\ldots 0_2$. Packing `1 | 1000 0000 | 101 1100 0000...` regroups to `1100 0000 0101 1100 0000...`, giving **`0xC05C 0000`**.

**(b) Overflow check on $(1.5 \times 2^{80}) \times (1.5 \times 2^{60})$.**

1. **Biased exponents.** $E_1 = 80 + 127 = 207$ and $E_2 = 60 + 127 = 187$.
2. **Add and subtract Bias.** Sum $207 + 187 = 394$, then subtract Bias: $394 - 127 = 267$ (actual exponent $+140$).
3. **Multiply and normalize.** $1.5 \times 1.5 = 2.25 = 10.01_2$, which shifts right to $1.001_2 \times 2^1$.
4. **Update biased exponent.** Adding $1$ gives $267 + 1 = \mathbf{268}$ ($e = +141$).
5. **Overflow check.** Because $268 > 254$ ($+141 > +127$), **yes, it overflows** to $+\infty$ (`0x7F80 0000`).

**Check.** In (a), $-2.75 \times 1.25 = -3.4375$. Decode `0xC05C 0000`: $-(1 + 1/2 + 1/8 + 1/16 + 1/32) \times 2^1 = -(55/32) \times 2 = -55/16 = -3.4375$. In (b), $e = 80 + 60 + 1 = 141 > 127$.

**Answer.** (a) **`0xC05C 0000`**, equal to $-3.4375$ with no normalization shift. (b) **Yes, it overflows** to $+\infty$ with normalized biased exponent $268 > 254$.
:::

## MIPS Floating-Point Hardware and Instructions {slides:L7-41} {#l7-mips-fp}

MIPS separates floating-point hardware from integer hardware by placing floating-point execution inside **Coprocessor 1** ([Slide 41](#slide:L7-41)). Both units share the same Instruction Memory and Data Memory, while keeping separate register files and arithmetic units.

{slides:L7-42}

[Slide 42](#slide:L7-42) details the registers inside Coprocessor 1:

- **32 floating-point registers (`$f0` to `$f31`), each 32 bits wide.** Single-precision instructions use any single register (`$f0` to `$f31`).
- **16 double-precision register pairs.** A 64-bit double-precision value occupies an **even-odd pair** of adjacent 32-bit registers (`$f0`/`$f1`, `$f2`/`$f3`, ..., `$f30`/`$f31`), always named by its **even** register number ([Slide 44](#slide:L7-44)).
- **Control/status register (`FCR31`).** Stores the condition-code bit set by FP comparisons, selects the active IEEE rounding mode, and records FP exception flags.
- **Implementation/revision register (`FCR0`).** Identifies the floating-point unit type and hardware revision number.

{{fig:l7-mips-fp-hw}} maps both the integer datapath and Coprocessor 1 side by side.

:::diagram l7-mips-fp-hw
MIPS integer datapath (blue) and floating-point coprocessor 1 datapath (red) sharing instruction memory and data memory, with paired double-precision registers and FCR31/FCR0.
:::

:::explain
Follow the green dotted arrows from Instruction Memory into the blue integer register file (`HI`/`LO`, Integer ALU, Integer Multiplier) at top. They also feed the red floating-point register file (`$f0` to `$f31`, `FCR31`/`FCR0`, FP Adder, FP Multiplier) below. Notice the green dotted `EA` (effective address) arrow from the Integer ALU to Data Memory: even floating-point loads and stores compute their address with an integer base register.
:::

### MIPS Floating-Point Instructions {slides:L7-43} {#l7-mips-fp-instructions}

[Slide 43](#slide:L7-43) groups MIPS floating-point instructions into six categories: computation (`add`, `sub`, `mul`, `div`, `sqrt`, absolute value, negate), loads and stores, register moves, format conversions, comparisons, and branches.

{slides:L7-44,L7-45}

Suffix `.s` denotes single precision and `.d` denotes double precision ([Slide 44](#slide:L7-44), [Slide 45](#slide:L7-45)):

| Category | Instructions | Example (Slides 44 and 45) | Behaviour |
| :- | :- | :- | :- |
| Single arithmetic | `add.s`, `sub.s`, `mul.s`, `div.s` | `add.s $f0, $f1, $f6` | `$f0 = $f1 + $f6` (32-bit float) |
| Double arithmetic | `add.d`, `sub.d`, `mul.d`, `div.d` | `mul.d $f4, $f4, $f6` | Pair `$f4/$f5 = $f4/$f5 * $f6/$f7` |
| FP compare | `c.eq.s`, `c.lt.s`, `c.le.s` (and `.d`) | `c.lt.s $f3, $f4` | Sets or clears FP condition-code bit in `FCR31` |
| FP branch | `bc1t`, `bc1f` | `bc1t TargetLabel` | Branch if Coprocessor 1 condition bit is true / false |
| Single load/store | `lwc1`, `swc1` | `lwc1 $f2, 100($s2)` | Load / store 32-bit word between `$f2` and `Mem[$s2 + 100]` |
| Double load/store | `ldc1`, `sdc1` | `ldc1 $f2, 100($s2)` | Load / store 64-bit double into pair `$f2/$f3` |

Notice two important hardware rules on [Slide 43](#slide:L7-43) and [Slide 45](#slide:L7-45):
1. **Base registers are always integer registers.** In `lwc1 $f2, 100($s2)` and `sdc1 $f2, 100($s2)`, the integer ALU adds `100 + $s2` to produce the effective address (`EA`), while data moves straight between Data Memory and Coprocessor 1.
2. **Comparison and branching take two instructions.** Unlike integer `beq`/`bne`, floating-point comparisons (`c.lt.s`, `c.eq.d`) write a condition-code bit in `FCR31`, and a separate branch (`bc1t` or `bc1f`) tests that bit.

:::pitfall Odd register names in double-precision instructions {#l7-pitfall-odd-fpr}
- **Using an odd FP register with `.d` or `ldc1`/`sdc1`.** Writing `mul.d $f3, $f2, $f4` is illegal in MIPS because double-precision pairs must always be addressed by their **even** register (`$f0`, `$f2`, `$f4`, ..., `$f30`).
:::

{slides:L7-42,L7-44,L7-45}

:::question Writing a double-precision MIPS comparison and branch sequence {#l7-q-mips-fp-code}
Three IEEE 754 double-precision variables `a`, `b`, and `c` sit consecutively in memory starting at base address `$s0` (`a` at offset `0`, `b` at offset `8`, `c` at offset `16`).

- **(a)** Write the MIPS floating-point assembly sequence for `if (a * b < c) goto L1;` using only valid double-precision register pairs.
- **(b)** Why is `ldc1 $f1, 8($s0)` illegal here, and which register holds the result of `c.lt.d` before `bc1t` runs?
:::

:::solution
**Given.** Double-precision `a`, `b`, `c` at `0($s0)`, `8($s0)`, `16($s0)`; statement `if (a * b < c) goto L1;`.

**Find.** (a) Valid MIPS FP assembly sequence. (b) Reason `ldc1 $f1, 8($s0)` is invalid and where the compare bit lives.

**Method.** Load each 8-byte double with `ldc1` into even registers (`$f0`, `$f2`, `$f4`), multiply with `mul.d`, compare with `c.lt.d`, and branch with `bc1t`.

**(a) MIPS FP assembly sequence.**

1. **Load all three doubles into even pairs.** Each 64-bit double spans 8 bytes, so use offsets `0`, `8`, and `16` off integer base register `$s0`: `ldc1 $f0, 0($s0)`, `ldc1 $f2, 8($s0)`, and `ldc1 $f4, 16($s0)`.
2. **Multiply and compare.** Compute `a * b` in pair `$f6/$f7` with `mul.d $f6, $f0, $f2`, then set the FP condition bit with `c.lt.d $f6, $f4`.
3. **Branch if true.** Jump to `L1` with `bc1t L1`:

```mips
ldc1   $f0, 0($s0)    # $f0/$f1 = a
ldc1   $f2, 8($s0)    # $f2/$f3 = b
ldc1   $f4, 16($s0)   # $f4/$f5 = c
mul.d  $f6, $f0, $f2  # $f6/$f7 = a * b
c.lt.d $f6, $f4       # set Coprocessor 1 condition bit if (a * b) < c
bc1t   L1             # branch to L1 if condition bit is true
```

**(b) Register pairing and condition bit.**

1. **Why `ldc1 $f1, 8($s0)` is illegal:** Every 64-bit double occupies an even-odd pair named by its **even** register. `$f1` is the odd half of `$f0/$f1`, so it cannot start a double-precision operand.
2. **Where the compare result lives:** `c.lt.d` sets or clears the FP condition-code bit inside **`FCR31`** (the Coprocessor 1 control/status register), which `bc1t` reads.

**Check.** Every register in `.d` and `ldc1` instructions (`$f0`, `$f2`, `$f4`, `$f6`) is even, every offset increases by 8 bytes (64 bits), and `$s0` is an integer base register.

**Answer.** (a) Use `ldc1` into `$f0`, `$f2`, `$f4`, then `mul.d $f6, $f0, $f2`, `c.lt.d $f6, $f4`, and `bc1t L1`. (b) `$f1` is odd (not an even pair name); `c.lt.d` writes the condition-code bit in **`FCR31`**.
:::

## Accurate Arithmetic, Guard/Round/Sticky Bits, and Rounding Modes {slides:L7-46} {#l7-accurate-arithmetic}

Integers represent every whole number between their minimum and maximum with zero gaps ([Slide 46](#slide:L7-46)). Floating-point numbers cannot represent every real number, so hardware must approximate and round intermediate results.

If hardware truncated shifted bits immediately during alignment, additions could lose accuracy by 1 or more units in the last place. To keep intermediate calculations accurate, IEEE 754 keeps two extra bits immediately to the right of the significand ([Slide 46](#slide:L7-46)):
- **Guard (`G`)**: the first extra bit to the right of the significand, preserving precision during intermediate shifts and normalization.
- **Round (`R`)**: the second extra bit, helping identify the nearest representable value.

{slides:L7-47}

Watch Slide 47's 3-digit decimal example: add $2.56 \times 10^0$ to $2.34 \times 10^2$ ([Slide 47](#slide:L7-47)).
- **With guard and round digits:** Aligning $2.56 \times 10^0$ right by 2 places gives $0.02\mathbf{56} \times 10^2$. Adding gives $2.3400 + 0.0256 = 2.36\mathbf{56} \times 10^2$. Because the two extra digits `56` exceed `50` (`0` to `49` round down, `51` to `99` round up, `50` is a tie), the sum rounds up to **`2.37 x 10^2`**.
- **Without guard and round digits (answering Slide 47's question):** Shifting $2.56$ right drops `56` immediately, leaving $0.02 \times 10^2$. Adding gives $2.34 + 0.02 = \mathbf{2.36 \times 10^2}$, missing the true nearest value by $0.01 \times 10^2$!

### Better Precision with the Sticky Bit {slides:L7-48} {#l7-sticky-bit}

Guard and round bits alone still fail on one subtle case: separating an exact tie from a value just above halfway. In decimal that is `50` versus `5004`, and in binary it is `10` versus `10001`.

[Slide 48](#slide:L7-48) illustrates this with $2.34 \times 10^2 + 2.5004 \times 10^0$ keeping 3 decimal digits:
- **With guard and round only:** Shifting drops `04`, leaving $2.3400 + 0.0250 = 2.3650 \times 10^2$. Hardware mistakes `50` for an exact tie and rounds to the even digit `6`, yielding **$2.36 \times 10^2$**.
- **With a sticky bit (`S`):** Add one third bit to the right of Round that latches to `1` whenever **any** non-zero bit is shifted past the Round position (the logical OR of all dropped bits). Because `04` is non-zero, `sticky = 1`, telling hardware that the tail `50+` is strictly above halfway. Hardware therefore rounds up to the true nearest value **`2.37 x 10^2`**!

:::keyidea Why three extra bits (G, R, S) are enough for exact rounding {#l7-grs-idea}
Guard (`G`) holds the half-ULP bit (and enters the significand if normalization shifts left by 1), Round (`R`) holds the quarter-ULP bit, and Sticky (`S`) collapses every bit further right into one OR bit. Together, `G`, `R`, and `S` give the exact same rounding result as carrying infinitely many bits!
:::

{{fig:l7-grs-bits}} shows the `1.Fraction | G | R | S` layout and contrasts Slide 48's sum without and with Sticky.

:::diagram l7-grs-bits
Extended intermediate significand with guard (G), round (R), and sticky (S) bits (top), and why sticky breaks ties on 2.340000 + 0.025004 (bottom).
:::

:::explain
The top strip places green `G`, amber `R`, and red `S` immediately right of the stored fraction bits, with every shifted-out bit ORed into `S`. The bottom panel compares Slide 48's addition: the amber box (without sticky) loses `04` and misreads `2.3650` as an exact tie (`2.36`), whereas the green box sets `sticky = 1` so hardware knows `2.3650+` sits above halfway and rounds to `2.37`.
:::

### IEEE 754 Rounding Modes {slides:L7-49} {#l7-rounding-modes}

IEEE 754 defines **four rounding modes** ([Slide 49](#slide:L7-49)), selectable in `FCR31`:

| IEEE 754 mode | Rule | Slide 49 example (`1.00100` to 2 frac bits) | Negative example (`-1.01100` to 2 frac bits) |
| :- | :- | :-: | :-: |
| **Truncate** (toward $0$) | Drop discarded bits | `1.00` | `-1.01` |
| **Round up** (toward $+\infty$) | Move to next greater representable value | `1.01` | `-1.01` |
| **Round down** (toward $-\infty$) | Move to next smaller representable value | `1.00` | `-1.10` |
| **Round-to-nearest-even** | Nearest value; exact ties choose LSB `= 0` | `1.00` (`1.01100 -> 1.10`) | `-1.10` |

Why is **round-to-nearest-even** the IEEE 754 default? On Slide 49's two halfway binary examples (keeping 2 fractional bits, where discarded `100` is exact halfway):
- `1.00100` sits midway between even `1.00` (LSB `0`) and odd `1.01`, so it rounds down to **`1.00`**.
- `1.01100` sits midway between odd `1.01` and even `1.10` (LSB `0`), so it rounds up to **`1.10`**.

Because half of all ties round up and half round down, round-to-nearest-even **produces zero average bias** over long sequences of calculations ([Slide 49](#slide:L7-49)).

{{fig:l7-rounding-modes}} visualizes all four modes on Slide 49's positive ties and on a negative tie so you can see why **Truncate** and **Round down** split on negative numbers.

:::diagram l7-rounding-modes
The four IEEE 754 rounding modes applied to positive halfway values (1.00100 and 1.01100 from Slide 49) and a negative halfway value (-1.01100) when keeping 2 fractional bits.
:::

:::explain
Compare the top and bottom axes side by side. On the top axis, Slide 49's red dots `1.00100` and `1.01100` sit midway between `1.00`, `1.01`, and `1.10`, with blue, green, and purple arrows marking each mode's destination. On the bottom axis, `-1.01100` ($-1.375$) sits midway between even `-1.10` and odd `-1.01`. Green arrows show Truncate and Round up moving right toward `-1.01`, while purple arrows show Round down and Round-to-nearest-even moving left toward `-1.10`.
:::

{slides:L7-47,L7-48,L7-49}

:::question Binary guard/round/sticky addition and rounding a negative tie {#l7-q-grs-and-rounding}
- **(a)** Using 4-bit binary significands with 3 fraction bits after `1.` and round-to-nearest-even, compute $1.000_2 \times 2^0 + 1.001_2 \times 2^{-4}$ first with **guard and round bits only** (no sticky), and then with **guard, round, and sticky bits**.
- **(b)** Apply all four IEEE 754 rounding modes to the negative binary value $-1.01100_2$ when keeping 2 fractional bits. State which two modes disagree here even though they agreed on positive $+1.00100_2$.
:::

:::solution
**Given.** (a) Binary addition $1.000_2 \times 2^0 + 1.001_2 \times 2^{-4}$ keeping 3 fraction bits. (b) Negative binary number $-1.01100_2$ ($-1.375$) keeping 2 fraction bits.

**Find.** (a) Rounded sums without and with the sticky bit. (b) Results under all four IEEE 754 rounding modes and the differing pair.

**Method.** Shift the smaller operand right by 4 places, track `G`, `R`, and `S`, and apply the four rounding definitions to $-1.01100_2$ between $-1.10_2$ ($-1.50$) and $-1.01_2$ ($-1.25$).

**(a) Binary addition with `G`, `R`, and `S`.**

1. **Exact alignment.** Shifting $1.001_2$ right by 4 places gives $0.000\,1001_2 \times 2^0$.
2. **Identify extra bits.** Keeping 3 fraction bits (`000`):
   - `G` (4th bit) $= 1$.
   - `R` (5th bit) $= 0$.
   - Shifted-out bits past `R` are `01` (contains a `1`), so `S` $= \mathbf{1}$.
3. **Without sticky (`G=1, R=0`).** Sum reads `1.000 | 10`, which looks like an exact halfway tie between even `1.000` and odd `1.001`. Nearest-even keeps even **`1.000_2 x 2^0`** ($1.0$).
4. **With sticky (`G=1, R=0, S=1`).** Sticky records the dropped `1`, so `1.000 | 101` is strictly above halfway. Nearest-even rounds up to **`1.001_2 x 2^0`** ($1.125$).

**(b) All four rounding modes on $-1.01100_2$ ($-1.375$).**

- **Truncate (toward $0$):** drop `100` $\to$ **`-1.01`** ($-1.25$).
- **Round up (toward $+\infty$):** next greater value is **`-1.01`** ($-1.25$).
- **Round down (toward $-\infty$):** next smaller value is **`-1.10`** ($-1.50$).
- **Round-to-nearest-even:** exact halfway tie between odd `-1.01` and even `-1.10` chooses even LSB `0` $\to$ **`-1.10`** ($-1.50$).
- **Modes that split:** **Truncate** and **Round down** agree on positive numbers (`+1.00100 -> +1.00`) but disagree on negative numbers (`-1.01100` gives `-1.01` under Truncate versus `-1.10` under Round down).

**Check.** In (a), convert the fractions to decimals: $1/16 = 0.0625$ and $1/128 = 0.0078125$, so $1 + 0.0625 + 0.0078125 = 1.0703125$. The midpoint between $1.000$ and $1.125$ is $1.0625$; since $1.0703125 > 1.0625$, $1.125$ (`1.001`) is closer.

**Answer.** (a) Without sticky: **`1.000_2 x 2^0`**; with sticky: **`1.001_2 x 2^0`**. (b) Truncate **`-1.01`**, Round up **`-1.01`**, Round down **`-1.10`**, Nearest-even **`-1.10`**; Truncate and Round down split on negative numbers.
:::

### Looking Ahead: ALU Design {slides:L7-50} {#l7-next-alu}

[Slide 50](#slide:L7-50) points directly to the next lecture: **ALU Design**. That lecture builds the 1-bit and 32-bit adder, logic gates, overflow detector, and `slt` circuit that implement the integer operations covered in this chapter.

## Quick Revision: Arithmetic for Computers {slides:none} {#l7-rev-arithmetic}

:::recap Integer representation, overflow, multiply, and divide {#l7-rev-integers-card}
| Topic | Key rule or hardware fact | Where |
| :- | :- | :- |
| 32-bit unsigned range | ==$0$ to $2^{32} - 1 = 4\,294\,967\,295$== | [Unsigned integers](#l7-unsigned-and-twos-complement) |
| 32-bit two's complement range | ==$-2^{31}$ ($-2\,147\,483\,648$) to $+2^{31} - 1$ ($+2\,147\,483\,647$)== | [Two's complement](#l7-twos-complement) |
| Negation & sign extension | ==Invert all bits and add 1; replicate MSB to the left== | [Two's complement ops](#l7-twos-operations) |
| Signed overflow rule | ==$C_{\text{in}}(\text{MSB}) \neq C_{\text{out}}(\text{MSB})$== | [Addition and overflow](#l7-addition-and-overflow) |
| MIPS trap vs ignore | ==`add`/`addi`/`sub` trap via `EPC`/`Cause`; `addu`/`addiu`/`subu` ignore== | [Overflow exceptions](#l7-overflow-exceptions) |
| Refined shift-add multiplier | ==32-bit ALU, 64-bit Product (starts with Multiplier in right half), 32 reps== | [Shift-add multiplier](#l7-shift-add-multiplier) |
| MIPS `mult` / `div` registers | ==`mult`: `HI` = upper 32, `LO` = lower 32; `div`: `HI` = Remainder, `LO` = Quotient== | [MIPS multiply](#l7-mips-multiply), [MIPS divide](#l7-mips-divide) |
| Restoring division | ==Subtract Divisor; if $< 0$, restore and shift `0` into `Q`, else shift `1`== | [Division hardware](#l7-division-hardware) |
:::

:::recap IEEE 754 representation, FP arithmetic, MIPS FP, and rounding {#l7-rev-ieee754-card}
| Topic | Key rule or value | Where |
| :- | :- | :- |
| Single / double field widths | ==1 / 8 / 23 bits (Bias 127) and 1 / 11 / 52 bits (Bias 1023)== | [IEEE 754 representation](#l7-ieee754-representation) |
| Normalized value formula | ==$(-1)^S \times (1 + \text{Fraction}) \times 2^{\text{Exponent} - \text{Bias}}$== | [IEEE 754 representation](#l7-ieee754-representation) |
| Normalized magnitude range | ==$\approx 1.2 \times 10^{-38}$ to $3.4 \times 10^{+38}$ (single); $2.2 \times 10^{-308}$ to $1.8 \times 10^{+308}$ (double)== | [Single and double range](#l7-ieee754-range) |
| Relative precision | ==$\approx 2^{-23}$ (approx 6 decimal digits) and $\approx 2^{-52}$ (approx 16 digits)== | [Relative precision](#l7-ieee754-precision) |
| Denormalized value (`Exp = 0, Frac != 0`) | ==$(-1)^S \times (0 + \text{Fraction}) \times 2^{1 - \text{Bias}}$== | [Denormalized numbers](#l7-ieee754-denormalized) |
| Special values (`Exp = 0` or all ones) | ==$0$, denormalized, $\pm\infty$, `NaN` ($\infty - \infty$, $0 / 0$)== | [Encoding table](#l7-ieee754-encoding-table) |
| FP addition steps | ==Align smaller exponent right, add significands, normalize, round (+ renorm)== | [FP addition](#l7-fp-addition) |
| FP multiplication steps | ==Add exponents minus Bias, multiply mantissas, normalize, round, XOR signs== | [FP multiplication](#l7-fp-multiplication) |
| MIPS FP registers & ops | ==32 x 32-bit (`$f0` to `$f31`), 16 even-odd `.d` pairs, `FCR31`, `lwc1`/`ldc1`, `c.xx.s`/`bc1t`== | [MIPS FP hardware](#l7-mips-fp) |
| Accurate rounding bits & modes | ==Guard (`G`), Round (`R`), Sticky (`S` = OR of dropped bits); default round-to-nearest-even== | [Accurate arithmetic](#l7-accurate-arithmetic) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| ALU | Arithmetic Logic Unit | #l7-unsigned-and-twos-complement | Combinational circuit that performs integer arithmetic and logic operations on 32-bit operands. |
| unsigned integer | unsigned integers | #l7-unsigned-and-twos-complement | Binary integer coding where every bit carries a positive power of 2 ($0$ to $2^{n} - 1$). |
| most significant bit | MSB | #l7-twos-complement | The leftmost bit of a binary word (bit $n - 1$); determines the sign in two's complement. |
| signed overflow | overflow | #l7-addition-and-overflow | Condition where an integer arithmetic result falls outside $[-2^{n-1}, 2^{n-1} - 1]$, detected by $C_{\text{in}}(\text{MSB}) \neq C_{\text{out}}(\text{MSB})$. |
| Exception Program Counter | EPC | #l7-overflow-exceptions | Coprocessor 0 register that saves the address of the instruction causing an exception such as arithmetic overflow. |
| refined shift-add multiplier | shift-add multiplier | #l7-shift-add-multiplier | Multiplier hardware using a 32-bit ALU and a 64-bit Product register initialized with the Multiplier in its right half. |
| restoring division | | #l7-division-hardware | Division algorithm that subtracts Divisor from Remainder and adds Divisor back whenever the difference goes negative. |
| IEEE 754 | IEEE 754 standard | #l7-ieee754-representation | Standard binary floating-point format defining 32-bit single precision, 64-bit double precision, biased exponents, denormalized numbers, infinity, and NaN. |
| binary point | | #l7-ieee754-representation | Base-2 equivalent of a decimal point; places to its right carry negative powers of 2 ($2^{-1}, 2^{-2}, 2^{-3}$). |
| floating-point | floating point | #l7-ieee754-representation | Binary scientific-notation representation where a power of 2 lets the binary point move across wide scales. |
| single precision | single-precision | #l7-ieee754-representation | 32-bit IEEE 754 format with 1 sign bit, 8-bit exponent (bias 127), and 23-bit fraction. |
| double precision | double-precision | #l7-ieee754-representation | 64-bit IEEE 754 format with 1 sign bit, 11-bit exponent (bias 1023), and 52-bit fraction. |
| significand | mantissa | #l7-ieee754-representation | Number before the power of 2 in binary scientific notation, including the hidden leading bit. |
| hidden bit | implicit leading bit | #l7-ieee754-representation | Leading digit before the binary point omitted from IEEE 754 storage: 1 for normalized, 0 for denormalized. |
| Bias | exponent bias | #l7-ieee754-representation | Fixed offset added to the actual exponent so stored exponents are unsigned integers (127 single, 1023 double). |
| relative precision | | #l7-ieee754-precision | Step between adjacent representable numbers divided by the number itself ($\approx 2^{-23}$ single, $\approx 2^{-52}$ double). |
| denormalized number | denormalized numbers | #l7-ieee754-denormalized | Non-zero IEEE 754 value with `Exponent = 0`, hidden bit `0`, and actual exponent $1 - \text{Bias}$ for gradual underflow. |
| gradual underflow | | #l7-ieee754-denormalized | Shrinking in equal steps from the smallest normalized value down to zero using denormalized numbers. |
| NaN | Not a Number | #l7-ieee754-encoding-table | Special IEEE 754 encoding (`Exponent` all ones, `Fraction` non-zero) for undefined results such as $\infty - \infty$ or $0 / 0$. |
| Coprocessor 1 | | #l7-mips-fp | MIPS floating-point unit holding `$f0` to `$f31`, `FCR31`, `FCR0`, and the FP adder and multiplier. |
| Guard | guard bit | #l7-accurate-arithmetic | First extra bit right of the significand during FP operations, preserving precision across shifts. |
| Round | round bit | #l7-accurate-arithmetic | Second extra bit right of the significand used alongside Guard to locate the nearest representable value. |
| sticky bit | Sticky | #l7-sticky-bit | Third extra bit equal to the logical OR of all non-zero bits shifted past Round, breaking apparent halfway ties. |
| round-to-nearest-even | | #l7-rounding-modes | Default IEEE 754 rounding mode that rounds exact halfway ties to the neighbour with LSB `0` for zero average bias. |
| Exponent | | | hide |
| Fraction | | | hide |
| actual exponent | | | hide |
| non-negative | | | hide |
| negative | | | hide |
| normalized | | | hide |
| normalized number | | | hide |
| Smallest value | | | hide |
| Largest value | | | hide |
| hex | | | hide |
| repeated doubling | | | hide |
| finite | | | hide |
| exponent underflow | | | hide |
| positive infinity | | | hide |
| negative zero | | | hide |
| exception | | | hide |
| interrupt | | | hide |
| Cause | | | hide |
| exception handler | | | hide |
| multiplicand | | | hide |
| Dividend | | | hide |
| Divisor | | | hide |
| Quotient | | | hide |
| Remainder | | | hide |
| HI | | | hide |
| LO | | | hide |
| FCR31 | | | hide |
| FCR0 | | | hide |
| Small ALU | | | hide |
| Big ALU | | | hide |
| Exponent difference | | | hide |
| Shift right | | | hide |
| Shift left or right | | | hide |
| Increment or decrement | | | hide |
| Rounding hardware | | | hide |
| Truncate | | | hide |
| Round up | | | hide |
| Round down | | | hide |
| Negative integers are exactly those that have leftmost bit 1 | | | hide |
| all fraction bits are significant | | | hide |
| approx 6 decimal digits of precision | | | hide |
| approx 16 decimal digits of precision | | | hide |
| exponent is too small to represent | | | hide |
| How to fit exponent in representable range? | | | hide |
| Shift fraction to the right | | | hide |
| looks a lot like a multiplier | | | hide |
| same hardware can be used for both | | | hide |
| MIPS software must check the divisor to discover division by zero as well as overflow | | | hide |
| produces zero average bias | | | hide |
| ALU Design | | | hide |
:::
