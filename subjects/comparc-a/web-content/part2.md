# MIPS Instruction Set {slides:L4-1} {#l4-mips-instruction-set}

Before a processor can run a program, every operation must become simple machine instructions. This chapter teaches the **MIPS** (Microcomputer without Interlocked Pipeline Stages) instruction set, a 32-bit design used across this course. Slide 4 prints "microcomputer"; the usual expansion is Microprocessor without Interlocked Pipeline Stages. Unlike the MIPS performance rate from [Lecture 1](#l1-introduction-and-cpu-performance-measure), which counts millions of instructions per second, "MIPS" from here on names this instruction set.

## R-Type and I-Type Instruction Encoding {slides:L4-14} {#l4-instruction-encoding}

A processor cannot read assembly names such as `add` or register names such as `$t0`. Its circuits read only binary 0s and 1s. So each assembly instruction becomes a fixed pattern of bits called a **machine instruction**. Hardware then splits those bits apart at fixed positions.

:::keyidea Fixed-width instruction formats {#l4-encoding-keyidea}
Every MIPS instruction is 32 bits long, the same width as a register and a data word. Keeping one fixed width lets hardware fetch every instruction in a single 4-byte read (a detail added here from later hardware lectures). Instead of a separate layout for every operation, MIPS splits those 32 bits into fixed groups of bits called **fields**.
:::

Think of it like this: a machine instruction is a paper form with fixed boxes. There are no printed labels on the bits, so the box a number sits in tells the hardware what it means.

Hardware also identifies registers by number rather than by name. MIPS has 32 registers, numbered $0$ to $31$, so selecting any one register takes 5 bits because $2^5 = 32$. For example, in `add $t0, $s1, $s2`, register `$t0` is 8, `$s1` is 17, and `$s2` is 18.

### The R-Type Format {#l4-r-type-format}

An arithmetic instruction such as `add $t0, $s1, $s2` reads two source registers and writes one destination register. Three register numbers take $3 \times 5 = 15$ bits, leaving $32 - 15 = 17$ bits to identify the operation and any extra details.

[Slide 14](#slide:L4-14) defines the **R-type** format ("R" for aRithmetic) to hold these instructions. It divides the 32 bits into six fields whose widths sum to $6 + 5 + 5 + 5 + 5 + 6 = 32$ bits. Taking `add $t0, $s1, $s2` (`$t0 = 8`, `$s1 = 17`, `$s2 = 18`) as a concrete case fills the six fields:

| Field | Width | Role (name and slide label) | Value for `add $t0, $s1, $s2` |
| :- | :-: | :- | :- |
| `op` | 6 bits | Basic operation code (**opcode**); `0` marks register arithmetic | `000000` ($0$) |
| `rs` | 5 bits | Register source: first register read (`$s1`) | `10001` ($16 + 1 = 17$) |
| `rt` | 5 bits | Register target: second register read (`$s2`) | `10010` ($16 + 2 = 18$) |
| `rd` | 5 bits | Register destination: where the result goes (`$t0`) | `01000` ($8$) |
| `shamt` | 5 bits | **Shift amount**: how many bit positions to shift (`0` for `add`) | `00000` ($0$) |
| `funct` | 6 bits | **Function field**: picks the exact R-type operation (`32` for `add`) | `100000` ($2^5 = 32$) |

Why use two fields (`op` and `funct`) to name one operation? Six bits of `op` can name at most $2^6 = 64$ basic operations. Those same 6 bits must also name `lw`, `sw`, branches, and jumps. To leave room for all of them, MIPS gives register arithmetic `op` $= 0$. Then `funct` provides 64 arithmetic variants of its own, such as `32` for `add`. (This design reason is added here beyond the slide.) Meanwhile, `shamt` tells shift instructions (taught later in this lecture) how far to slide a register's bits left or right. For `add`, no bits slide, so `shamt` is `0`.

Joining the six fields from left to right gives `000000 10001 10010 01000 00000 100000`. Here is a catch that trips many students. Assembly writes the destination first (`add rd, rs, rt`), while the machine instruction puts both sources first (`rs`, then `rt`) and `rd` third.

### Encoding an R-Type Instruction to Binary and Hex {slides:L4-15} {#l4-encode-r-type}

A row of 32 binary digits is hard to read without making a slip, so programmers write machine instructions in hexadecimal. The prefix `0x` marks a hexadecimal number. Each hex digit holds 4 bits, using `0` to `9` for zero to nine. Letters `A` to `F` stand for 10 to 15: `A` $= 10$, `B` $= 11$, `C` $= 12$, `D` $= 13$, `E` $= 14$, `F` $= 15$. We put a space after four hex digits (such as `0x1234 5678`) to make eight digits easier to read; the slides print all eight together.

[Slide 15](#slide:L4-15) numbers the 32 bit positions from bit 31 on the left down to bit 0 on the right. While [Slide 14](#slide:L4-14) and [Slide 16](#slide:L4-16) write `op`, [Slide 15](#slide:L4-15), [Slide 17](#slide:L4-17), and [Slide 18](#slide:L4-18) write `opcode` for bits 31 to 26. From here on we use `opcode`.

| Field | `opcode` | `rs` | `rt` | `rd` | `shamt` | `funct` |
| :- | :-: | :-: | :-: | :-: | :-: | :-: |
| Bit positions | 31 to 26 | 25 to 21 | 20 to 16 | 15 to 11 | 10 to 6 | 5 to 0 |

Each 4-bit group is called a **nibble**. Now look at where the field boxes end. Four of the five internal field borders in R-type fall inside a nibble. Only the border between bits 16 and 15 lands on a nibble border. For instance, in `add $t0, $s1, $s2`, bits 23 to 20 join the last three bits of `rs` (`001`) with the first bit of `rt` (`1`) into `0011`. So you cannot convert each field directly to hexadecimal. Join all 32 bits first, then cut them left to right into eight nibbles.

[Slide 15](#slide:L4-15) draws this in three rows. The top row is an empty 32-bit ruler. Yellow labels point to `$4`, `$3`, and `$2` to mark them as `rd`, `rs`, and `rt` above the filled middle row of 32 bits. The bottom row uses alternating orange boxes to group those 32 bits into fours for hex.

**Given.** The R-type instruction `add $4, $3, $2` from [Slide 15](#slide:L4-15), with `opcode` $= 0$, `shamt` $= 0$, and `funct` $= 32$ for `add`.

**Find.** The 32-bit binary encoding and its 8-digit hexadecimal encoding.

**Method.** Map `add rd, rs, rt` into the six R-type fields, pad each field on the left, join all 32 bits, and cut into eight nibbles.

1. **Assign each operand to its R-type field.** Destination `$4` goes to `rd` $= 4$, first source `$3` goes to `rs` $= 3$, and second source `$2` goes to `rt` $= 2$.
2. **Convert each decimal field to binary and pad with leading zeros.** Hardware cuts the 32 bits at fixed positions, so a short field would shift every bit after it. Pad on the left with zeros to reach each field's exact width:
   - `opcode` (6 bits, $0$): `000000`.
   - `rs` (5 bits, $3 = 2 + 1$): `00011`.
   - `rt` (5 bits, $2$): `00010`.
   - `rd` (5 bits, $4$): `00100`.
   - `shamt` (5 bits, $0$): `00000`.
   - `funct` (6 bits, $32 = 2^5$): `100000`.
3. **Join all six fields from bit 31 down to bit 0.** Putting the six bit strings side by side gives `000000 00011 00010 00100 00000 100000`, which is the filled middle row on [Slide 15](#slide:L4-15).

{{fig:l4-r-encoding-bits}} places that joined 32-bit row directly above the eight 4-bit nibbles we convert in Step 4.

:::diagram l4-r-encoding-bits
Bit layout of the R-type encoding for adding registers 3 and 2 into register 4, showing the operand reorder and the 4-bit nibble regrouping for hexadecimal.
:::

:::explain
This figure shows the 32 bits of `add $4, $3, $2` by R-type fields on top and by 4-bit nibbles below. Start at the top assembly line and follow the green arrows. Destination `$4` moves right into `rd`, while `$3` and `$2` land in `rs` and `rt`. In the top strip, blue shades the operation fields (`opcode` and `funct`), green shades the three 5-bit register fields, and grey shades `shamt`. In the bottom strip, the alternating violet and grey outlines only separate adjacent 4-bit nibbles. Follow the dashed vertical guides from the field borders down to the top edge of the nibble row. Notice that the guide between bit 16 and bit 15 is the only field border that lands cleanly on a nibble border. Find the seventh nibble from the left, outlined in violet across bits 7 to 4. Check which two fields it joins across the dashed guide between bits 6 and 5.
:::

4. **Cut the joined 32 bits into eight 4-bit nibbles and convert each to hex.** Each nibble matches one box in the bottom row of [Slide 15](#slide:L4-15):
   - Bits 31 to 28: `0000` $= \mathbf{0}$.
   - Bits 27 to 24: `0000` $= \mathbf{0}$.
   - Bits 23 to 20: `0110` $= 4 + 2 = \mathbf{6}$.
   - Bits 19 to 16: `0010` $= \mathbf{2}$.
   - Bits 15 to 12: `0010` $= \mathbf{2}$.
   - Bits 11 to 8: `0000` $= \mathbf{0}$.
   - Bits 7 to 4: `0010` $= \mathbf{2}$.
   - Bits 3 to 0: `0000` $= \mathbf{0}$.

Collected encoding:

- Binary (grouped in fours): `0000 0000 0110 0010 0010 0000 0010 0000`.
- Hexadecimal: `0x0062 2020` (printed without a space as `0x00622020` on [Slide 15](#slide:L4-15)).

**Check.** Bit 16 and bit 15 form the only place where a field border and a hex digit border meet. So each 16-bit half holds whole fields and whole hex digits, letting us value both halves in decimal by two routes. Inside the upper 16 bits, `rt` is the lowest field, so its decimal value counts as it is. Field `rs` sits 5 bit places higher, so its value counts $2^5 = 32$ times. Field `opcode` sits 10 bit places higher, so its value counts $2^{10} = 1024$ times. The lower 16 bits work the same way, giving our **16-bit check weight table**. This check catches a wrong field width, a misread nibble, or a wrong hex digit (both routes share the initial register assignment):

| Position | Decimal weight |
| :- | :- |
| `opcode` (10 bits above bit 16) | $2^{10} = 1024$ |
| `rs` (5 bits above bit 16) | $2^5 = 32$ |
| `rt` (bottom of upper 16 bits) | $1$ |
| `rd` (bit 11 of lower 16 bits) | $2^{11} = 2048$ |
| `shamt` (bit 6 of lower 16 bits) | $2^6 = 64$ |
| `funct` (bit 0 of lower 16 bits) | $1$ |
| Four hex digits (left to right) | $16^3 = 4096$; $16^2 = 256$; $16^1 = 16$; $1$ |

- Upper 16 bits from fields: $0 \times 1024 + 3 \times 32 + 2 \times 1 = 0 + 96 + 2 = 98$.
- Upper 16 bits from `0x0062`: $6 \times 16 + 2 \times 1 = 96 + 2 = 98$.
- Lower 16 bits from fields: $4 \times 2048 + 0 \times 64 + 32 \times 1 = 8192 + 0 + 32 = 8224$.
- Lower 16 bits from `0x2020`: $2 \times 4096 + 2 \times 16 = 8192 + 32 = 8224$.

Both 16-bit halves match.

**Answer.** The binary encoding of `add $4, $3, $2` is **`0000 0000 0110 0010 0010 0000 0010 0000`** and its hexadecimal encoding is **`0x0062 2020`**.

### Why Load and Store Need the I-Type Format {slides:L4-16} {#l4-i-type-format}

Load word (`lw`) and store word (`sw`) compute a memory address by adding a constant byte offset to a **base register**. Suppose we forced `lw` and `sw` into R-type to keep one uniform layout for every instruction. [Slide 16](#slide:L4-16) calls this the **regularity principle**, referring to Design Principle 1 on [Slide 6](#slide:L4-6) ("Simplicity favors regularity"). Because `lw` needs two registers, those take `rs` and `rt`. That leaves only the 5-bit `rd` or `shamt` field, or the 6-bit `funct` field, for the offset. An **unsigned** binary number holds zero or positive integers only: 5 unsigned bits reach at most $2^5 - 1 = 31$, and 6 unsigned bits reach at most $2^6 - 1 = 63$. In a 20-word array, each word takes 4 bytes, so the 20th word starts at byte $19 \times 4 = 76$, which already overflows both 31 and 63.

Here is the compromise. MIPS gives up having one layout for every instruction so that all instructions stay 32 bits long while offsets get 16 bits. [Slide 16](#slide:L4-16) names this **Design Principle 3: Good design demands a compromise**.

An **immediate** is a constant number stored directly inside the machine instruction itself, instead of in a register or memory. [Slide 16](#slide:L4-16) introduces the **I-type** format ("I" for Immediate) for data transfer instructions. Look first at its concrete example, `lw $t0, 1002($s2)`, where `$t0` is register 8, `$s2` is register 18, and `lw` has `opcode` $= 35 = 32 + 2 + 1$ (`100011` in binary):

| Field | Bits | Width | Role for `lw` | Value for `lw $t0, 1002($s2)` |
| :- | :-: | :-: | :- | :- |
| `opcode` | 31 to 26 | 6 bits | Selects `lw` ($35$) | `100011` |
| `rs` | 25 to 21 | 5 bits | Base register (`$s2` $= 18$) | `10010` ($16 + 2 = 18$) |
| `rt` | 20 to 16 | 5 bits | Destination register (`$t0` $= 8$) | `01000` ($8$) |
| `16 bit offset` | 15 to 0 | 16 bits | Constant byte offset ($1002$) | `0000 0011 1110 1010` |

Because I-type has no `rd` field, the destination register `$t0` goes into `rt`, and the base register `$s2` inside parentheses goes into `rs`. In the offset `0000 0011 1110 1010`, the `1`-bits sit at bits 9, 8, 7, 6, 5, 3, and 1, summing to $512 + 256 + 128 + 64 + 32 + 8 + 2 = 1002$. Joining the four fields gives `100011 10010 01000 0000001111101010` ($6 + 5 + 5 + 16 = 32$ bits).

[Slide 16](#slide:L4-16) labels bits 15 to 0 as `16 bit offset`, while [Slide 17](#slide:L4-17) and [Slide 18](#slide:L4-18) label the same field **Immediate Value**. {{fig:l4-r-vs-i-layout}} aligns R-type directly above I-type so you can compare the two layouts bit for bit.

:::diagram l4-r-vs-i-layout
R-type and I-type 32-bit layouts aligned by bit position, showing shared upper fields and the 16-bit immediate field.
:::

:::explain
This figure places R-type directly above I-type on a shared bit ruler from bit 31 on the left to bit 0 on the right. Read left to right from bit 31 and follow the vertical dashed guides down between the rows. Blue marks operation fields, green marks 5-bit register fields, grey marks `shamt`, and amber marks the 16-bit offset field. Locate the dashed guide between bit 16 and bit 15. To its left, `opcode`, `rs`, and `rt` keep identical positions in both formats. To its right, green `rd`, grey `shamt`, and blue `funct` merge into one 16-bit amber box labelled `16-bit offset (Immediate Value)`.
:::

Reading from {{fig:l4-r-vs-i-layout}}, bits 31 to 16 keep `opcode`, `rs`, and `rt` in fixed positions, matching R-type bit for bit. Bits 15 to 0 merge `rd`, `shamt`, and `funct` ($5 + 5 + 6 = 16$ bits) into one 16-bit offset field. Keeping `opcode`, `rs`, and `rt` fixed lets hardware start reading both registers while decoding the format. This reason comes from the hardware lectures, not from this slide.

### Encoding I-Type Instructions and Signed Immediates {slides:L4-17} {#l4-encode-i-type}

Encoding an I-type instruction works like R-type, with one easier part. Because the border between bits 16 and 15 sits on a nibble border, the 16-bit immediate fills the last four hex digits directly. In I-type, only `opcode`, `rs`, and `rt` in bits 31 to 16 cross nibble borders. [Slide 17](#slide:L4-17) uses the same three-row picture for `lw $5, 3000($2)`. Yellow labels point to `$5` (`rt`) and `$2` (`rs`), and a blue label points to `3000` (`Immediate Value`).

:::example Encoding `lw $5, 3000($2)` to binary and hexadecimal {#l4-ex-encode-lw}
**Given.** The I-type instruction `lw $5, 3000($2)` from [Slide 17](#slide:L4-17), with `lw` `opcode` $= 35$.

**Find.** The 32-bit binary encoding and its 8-digit hexadecimal encoding.

**Method.** Fill the four I-type fields (`opcode`, `rs`, `rt`, and `Immediate Value`), join all 32 bits, and cut into eight 4-bit nibbles.

1. **Assign each operand to its I-type field.** Base register `$2` goes to `rs` $= 2$, destination `$5` goes to `rt` $= 5$, and the offset goes to `Immediate Value` $= 3000$.
2. **Convert the upper three fields to binary, padding each on the left to its exact width as in the `add` example.**
   - `opcode` (6 bits, $35 = 32 + 2 + 1$): `100011`.
   - `rs` (5 bits, $2$): `00010`.
   - `rt` (5 bits, $5 = 4 + 1$): `00101`.
3. **Convert `3000` to 16-bit binary by subtracting the largest fitting power of 2 at each step.** For bit position $k$, each power $2^k$ that fits sets bit $k$ to `1`; skipped powers leave bit $k$ at `0`.
   - Bits 15 to 12 stay `0`, because $2^{12} = 4096$ is larger than $3000$.
   - $3000 - 2048 = \mathbf{952}$ (sets bit 11, since $2^{11} = 2048$).
   - Bit 10 stays `0`, because $2^{10} = 1024$ does not fit in $952$.
   - $952 - 512 = \mathbf{440}$ (sets bit 9, since $2^9 = 512$).
   - $440 - 256 = \mathbf{184}$ (sets bit 8, since $2^8 = 256$).
   - $184 - 128 = \mathbf{56}$ (sets bit 7, since $2^7 = 128$).
   - Bit 6 stays `0`, because $2^6 = 64$ does not fit in $56$.
   - $56 - 32 = \mathbf{24}$ (sets bit 5, since $2^5 = 32$).
   - $24 - 16 = \mathbf{8}$ (sets bit 4, since $2^4 = 16$).
   - $8 - 8 = \mathbf{0}$ (sets bit 3, since $2^3 = 8$; bits 2, 1, and 0 stay `0`).
   - Reading bits 15 down to 0 gives `0000 1011 1011 1000`.
4. **Join the four I-type fields.** Writing `opcode`, `rs`, `rt`, and `Immediate Value` in order gives `100011 00010 00101 0000101110111000` (the filled middle row on [Slide 17](#slide:L4-17)).
5. **Cut into eight 4-bit nibbles and convert each to hex.** Each nibble matches one orange-outlined or unshaded box in the bottom row of [Slide 17](#slide:L4-17):
   - Bits 31 to 28: `1000` $= \mathbf{8}$.
   - Bits 27 to 24: `1100` $= 8 + 4 = 12 = \mathbf{\text{C}}$.
   - Bits 23 to 20: `0100` $= \mathbf{4}$.
   - Bits 19 to 16: `0101` $= 4 + 1 = \mathbf{5}$.
   - Bits 15 to 12: `0000` $= \mathbf{0}$.
   - Bits 11 to 8: `1011` $= 8 + 2 + 1 = 11 = \mathbf{\text{B}}$.
   - Bits 7 to 4: `1011` $= 8 + 2 + 1 = 11 = \mathbf{\text{B}}$.
   - Bits 3 to 0: `1000` $= \mathbf{8}$.

Collected encoding:

- Binary (grouped in fours): `1000 1100 0100 0101 0000 1011 1011 1000`.
- Hexadecimal: `0x8C45 0BB8` (printed as `0x8C450BB8` on [Slide 17](#slide:L4-17)).

**Check.** Recompute both 16-bit halves in decimal using the 16-bit check weight table.

- Upper 16 bits from fields: $35 \times 1024 + 2 \times 32 + 5 \times 1 = 35840 + 64 + 5 = 35909$.
- Upper 16 bits from `0x8C45`: $8 \times 4096 + 12 \times 256 + 4 \times 16 + 5 \times 1 = 32768 + 3072 + 64 + 5 = 35909$.
- Lower 16 bits from `0x0BB8`: $11 \times 256 + 11 \times 16 + 8 \times 1 = 2816 + 176 + 8 = 3000$.

Both 16-bit halves match the original fields.

**Answer.** The binary encoding of `lw $5, 3000($2)` is **`1000 1100 0100 0101 0000 1011 1011 1000`** and its hexadecimal encoding is **`0x8C45 0BB8`**.
:::

{slides:L4-18}

[Slide 18](#slide:L4-18) shows the exact same three-row picture and labels for `sw $5, 3000($2)`. By the same rule as `lw`, `rs` always holds the base register (`$2`). So `$5` stays in `rt` even though `sw` reads `$5` as its **source** instead of writing to it. Only `opcode` changes, so we update the top bits from `lw $5, 3000($2)`:

- **Opcode change:** `sw` uses `opcode` $= 43 = 32 + 8 + 2 + 1$ (`101011` in binary) instead of `lw`'s `35` (`100011`), flipping only bit 29 from `0` to `1`.
- **Full 32-bit binary row (grouped in fours, as on [Slide 18](#slide:L4-18)):** `1010 1100 0100 0101 0000 1011 1011 1000`.
- **Hex change:** inside the first orange box, the leftmost nibble rises from `1000` (`8`) to `1010` (`A`). Bits 27 to 0 stay `C45 0BB8`, giving **`0xAC45 0BB8`** (`0xAC450BB8` on [Slide 18](#slide:L4-18)).
- **Check (upper 16 bits from fields):** $43 \times 1024 + 2 \times 32 + 5 \times 1 = 44032 + 64 + 5 = 44101$.
- **Check (upper 16 bits from `0xAC45`):** $10 \times 4096 + 12 \times 256 + 4 \times 16 + 5 \times 1 = 40960 + 3072 + 64 + 5 = 44101$.

Now imagine a program uses base register `$s1` and needs the word 4 bytes *below* it, written `lw $t0, -4($s1)`. Unsigned bits cannot store $-4$. A **signed** binary number can hold negative integers by reserving one bit for the sign. The slide does not say how negative values are stored. We add **two's complement** here, the standard way to store negative integers where the top bit counts as negative ($-32768$ in 16 bits). [Arithmetic for Computers](#l7-arithmetic-for-computers) covers it in full.

Work through $-4$ in 16 bits to see how it works. Sixteen bits give $2^{16} = 65536$ patterns, and all sixteen `1`-bits (`1111 1111 1111 1111`) equal $2^{16} - 1 = 65535$. Call the positive size of a negative number its **magnitude** $m$, so $-4$ has $m = 4$:

1. **Write $+4$ in 16 bits:** `0000 0000 0000 0100`.
2. **Invert every bit (`0` to `1`, `1` to `0`):** `1111 1111 1111 1011`. That subtracts $4$ from all-ones: $65535 - 4 = 65531$.
3. **Add 1 to reach $2^{16} - 4$:** $65531 + 1 = 65532$, which in binary is `1111 1111 1111 1100` (`0xFFFC`).
4. **Why `0xFFFC` equals $-4$ by bit weights:** bit 15 carries weight $-2^{15} = -32768$ instead of $+32768$. Bits 14 to 0 sum to $65532 - 32768 = 32764$, so the total is $-32768 + 32764 = -4$.
5. **Decode `0xFFFC` back to $-4$:** bit 15 is `1`, which marks a negative value. Invert all 16 bits to get `0000 0000 0000 0011` ($3$), add 1 to get `0000 0000 0000 0100` ($4$), and put back the minus sign to get $-4$ (also $65532 - 65536 = -4$).

[Slide 18](#slide:L4-18) states this rule in one line: **The immediate value is signed**. Because of that negative top weight, bits 14 to 0 reach $2^{15} - 1 = 32767$, so the 16-bit `Immediate Value` covers $-32768$ through $+32767$.

### General Procedure for Encoding R-Type and I-Type {#l4-encode-procedure}

In an exam, you get one assembly instruction and must produce its eight hexadecimal digits. One five-step procedure handles both three-register R-type arithmetic instructions and I-type load or store instructions.

:::steps Encoding a MIPS R-type or I-type instruction {#l4-encode-steps}
1. **Identify the format and 6-bit `opcode`.**
   - *R-type (`add`, `sub`, and other register arithmetic):* set `opcode` to `000000` ($0$).
   - *I-type data transfer (`lw` or `sw`):* write the non-zero 6-bit `opcode` (`100011` $= 35$ for `lw`, `101011` $= 43$ for `sw`).
2. **Convert each register operand to 5-bit binary (padded with leading zeros) and place it in its field.**
   - *R-type (such as `add rd, rs, rt`):* place the second written register in `rs`, the third in `rt`, and the destination register in `rd`.
   - *I-type (`lw`/`sw rt, offset(rs)`):* place the base register inside parentheses in `rs` and the register before the comma in `rt`.
3. **Fill the remaining lower fields.**
   - *R-type, bits 10 to 0:* set 5-bit `shamt` to `00000` because no bits slide. Put the instruction's 6-bit code from the problem data (such as `32` for `add` or `34` for `sub`) in the function field `funct`.
   - *I-type, non-negative immediate ($0$ to $+32767$):* write the offset directly in 16-bit unsigned binary; bit 15 is `0`.
   - *I-type, negative immediate ($-32768$ to $-1$):* write magnitude $m$ in 16 bits, invert every bit to get $65535 - m$, and add 1 to get $65536 - m$. Bit 15 is `1`.
4. **Join the fields into 32 bits and cut in fours.** Join bits 31 down to 0, then slice left to right into eight 4-bit nibbles.
5. **Convert each 4-bit nibble to hexadecimal.** Replace each nibble with its hex digit (`0` to `9`, `A` to `F`) and prefix the result with `0x`.
:::

### Decoding a Machine Instruction Back to Assembly {#l4-decode-instruction}

In a listing of memory contents, a stored machine instruction appears as a 32-bit binary pattern, usually shown as eight hexadecimal digits. Decoding is not drawn on the slides. It is the same bit layout read backwards, added here so you can turn machine instructions back into assembly. Because `opcode` sits in bits 31 to 26 for both formats, reading those top six bits first picks the layout for bits 25 to 0.

Try a tiny machine instruction first: `0x8C22 0008`. Expanding each hex digit to four bits gives `1000 1100 0010 0010 0000 0000 0000 1000`. The top six bits are `100011` ($32 + 2 + 1 = 35$), which is the I-type opcode for `lw`. Slicing bits 25 to 0 by the I-type layout gives `rs` $= \texttt{00001} = 1$ (`$1`), `rt` $= \texttt{00010} = 2$ (`$2`), and `Immediate Value` $= \texttt{0000 0000 0000 1000}$. Because bit 15 is `0`, the immediate is non-negative and equals $8$. Writing `lw` in `rt, offset(rs)` order gives `lw $2, 8($1)`. Easy, right?

:::steps Decoding a 32-bit hexadecimal machine instruction to MIPS assembly {#l4-decode-steps}
Covers three-register R-type arithmetic and I-type `lw` or `sw` machine instructions (other I-type opcodes and J-type jumps come later in this chapter).

1. **Expand every hexadecimal digit to four binary bits.** Write all 32 bits from bit 31 on the left to bit 0 on the right.
2. **Read `opcode` (bits 31 to 26) to pick the format.**
   - *`opcode` is `000000` ($0$):* the instruction is **R-type**. Slice bits 25 to 0 into `rs` (5), `rt` (5), `rd` (5), `shamt` (5), and `funct` (6).
   - *`opcode` is `100011` ($35$, `lw`) or `101011` ($43$, `sw`):* the instruction is **I-type**. Slice bits 25 to 0 into `rs` (5), `rt` (5), and `Immediate Value` (16).
3. **Convert each field to decimal (and signed decimal for an I-type immediate).**
   - *R-type:* convert `rs`, `rt`, `rd`, `shamt`, and `funct` as unsigned binary, then identify the instruction name from `funct`.
   - *I-type with bit 15 equal to `0`:* convert the 16-bit immediate directly as a non-negative integer.
   - *I-type with bit 15 equal to `1`:* invert all 16 bits and add 1 to find magnitude $m$, then write $-m$. Equivalently, subtract $2^{16} = 65536$ from the unsigned 16-bit value.
4. **Write the assembly instruction in MIPS operand order.**
   - *R-type:* write the instruction name followed by `rd, rs, rt` (destination first).
   - *I-type load or store:* write the instruction name, then `rt`, then `offset(rs)` (base register inside parentheses).
:::

Now decode an R-type machine instruction that uses `sub`. Standard MIPS assigns `funct` $= 34$ to `sub`, a standard code not on the slides, supplied here so you can decode an operation other than `add`.

:::example Decoding `0x012A 8022` to MIPS assembly {#l4-ex-decode-sub}
**Given.** Machine instruction `0x012A 8022`. Reference codes: `opcode` $= 0$ with `funct` $= 32$ is `add`, and `funct` $= 34$ is `sub`; `opcode` $= 35$ is `lw`; `opcode` $= 43$ is `sw`. Register names: `$t1` $= 9$, `$t2` $= 10$, `$s0` $= 16$.

**Find.** The MIPS assembly instruction encoded by `0x012A 8022`.

**Method.** Expand each hex digit to four bits, read `opcode` to pick the format, slice and convert the fields, and write MIPS operand order.

1. **Expand each hexadecimal digit to 4 binary bits.** Each hex digit holds 4 bits, so expand all eight digits first to rebuild the 32-bit row:
   - `0` $= \texttt{0000}$, `1` $= \texttt{0001}$, `2` $= \texttt{0010}$, `A` ($10 = 8 + 2$) $= \texttt{1010}$.
   - `8` $= \texttt{1000}$, `0` $= \texttt{0000}$, `2` $= \texttt{0010}$, `2` $= \texttt{0010}$.
   - Full 32-bit string: `0000 0001 0010 1010 1000 0000 0010 0010`.
2. **Read `opcode` (bits 31 to 26).** The first six bits are `000000` $= \mathbf{0}$, which identifies an **R-type** instruction.
3. **Slice bits 25 to 0 into the five remaining R-type fields and convert each to decimal.**
   - `rs` (bits 25 to 21): `01001` $= 8 + 1 = \mathbf{9}$ (`$t1`).
   - `rt` (bits 20 to 16): `01010` $= 8 + 2 = \mathbf{10}$ (`$t2`).
   - `rd` (bits 15 to 11): `10000` $= \mathbf{16}$ (`$s0`).
   - `shamt` (bits 10 to 6): `00000` $= \mathbf{0}$.
   - `funct` (bits 5 to 0): `100010` $= 32 + 2 = \mathbf{34}$ (`sub`).
4. **Assemble in R-type operand order (`rd, rs, rt`).** Put destination `$s0` first, then `$t1`, then `$t2`: **`sub $s0, $t1, $t2`**.

Collected fields: `opcode` $= 0$, `rs` $= 9$ (`$t1`), `rt` $= 10$ (`$t2`), `rd` $= 16$ (`$s0`), `shamt` $= 0$, `funct` $= 34$ (`sub`).

**Check.** Recompute both 16-bit halves in decimal using the 16-bit check weight table.

- Upper 16 bits from fields: $0 \times 1024 + 9 \times 32 + 10 \times 1 = 0 + 288 + 10 = 298$.
- Upper 16 bits from `0x012A`: $1 \times 256 + 2 \times 16 + 10 \times 1 = 256 + 32 + 10 = 298$.
- Lower 16 bits from fields: $16 \times 2048 + 0 \times 64 + 34 \times 1 = 32768 + 0 + 34 = 32802$.
- Lower 16 bits from `0x8022`: $8 \times 4096 + 2 \times 16 + 2 \times 1 = 32768 + 32 + 2 = 32802$.

Both 16-bit halves match `0x012A 8022` exactly.

**Answer.** The machine instruction `0x012A 8022` decodes to **`sub $s0, $t1, $t2`** (or `sub $16, $9, $10`).
:::

:::widget mips-encoder preset=l4-15
Try the `add`, `lw`, and `sw` presets from Slides 15, 17, and 18, or enter a hex machine instruction to decode. Predict each 4-bit nibble before checking the output.
:::

:::pitfall Four encoding and decoding mistakes to avoid {#l4-encoding-pitfalls}
- **Putting R-type registers in assembly order.** Assembly writes `rd` first, so it is tempting to copy operands straight into `rs`, `rt`, and `rd`. On `add $6, $3, $1`, that puts `$6` in `rs`, `$3` in `rt`, and `$1` in `rd`. The machine then runs `add $1, $6, $3` (`0x00C3 0820`) instead of `0x0061 3020`.
- **Converting fields straight to hexadecimal without regrouping.** Each field is already a number, so writing hex digits per field looks faster. On `add $7, $5, $1`, turning fields `0, 5, 1, 7, 0, 32` straight into hex gives `0517020`, only seven digits and wrong bits. Joining all 32 bits first gives `0x00A1 3820`, where `rs` and `rt` share the nibble `1010` (`A`).
- **Reading a negative I-type immediate as unsigned.** Every other field in R-type and I-type is unsigned, so bit 15 equal to `1` is easy to miss. For `0xFFF4`, unsigned hex gives $15 \times 4096 + 15 \times 256 + 15 \times 16 + 4 = 61440 + 3840 + 240 + 4 = 65524$ instead of $65524 - 65536 = -12$.
- **Swapping `rs` and `rt` in `lw` or `sw`.** Assembly writes `rt` before `rs`, so it is tempting to put the first register into the first register field `rs`. On `lw $4, 16($9)`, swapping `rs` and `rt` gives `0x8C89 0010` (`lw $9, 16($4)`) instead of `0x8D24 0010`. That reads memory using the wrong base register.
:::

{slides:L4-18}

:::question Encoding a store-word instruction with a negative offset {#l4-q-encode-neg-sw}
Encode the MIPS instruction `sw $t5, -24($s2)` into its 32-bit binary machine instruction (grouped in fours) and its 8-digit hexadecimal encoding. Use `sw` `opcode` $= 43$, `$t5` $= 13$, and `$s2` $= 18$.
:::

:::solution
**Given.** Instruction `sw $t5, -24($s2)`, with `sw` `opcode` $= 43$, `$t5` $= 13$, `$s2` $= 18$, and signed offset $-24$.

**Find.** The 32-bit binary encoding and 8-digit hexadecimal encoding of `sw $t5, -24($s2)`.

**Method.** Fill the I-type fields (`opcode`, `rs`, `rt`, signed 16-bit `Immediate Value`), join all 32 bits, and cut into eight 4-bit nibbles.

1. **Assign each operand to its I-type field.** In `sw rt, offset(rs)`, the register inside parentheses is the base register (`rs`) and the register before the comma goes into `rt`. So `$s2` goes to `rs` $= 18$, `$t5` goes to `rt` $= 13$, and offset $-24$ goes to `Immediate Value`.
2. **Encode `opcode`, `rs`, and `rt` in binary with leading-zero padding.** Hardware cuts fixed bit positions, so pad each binary number on the left to its exact width:
   - `opcode` (6 bits, $43 = 32 + 8 + 2 + 1$): `101011`.
   - `rs` (5 bits, $18 = 16 + 2$): `10010`.
   - `rt` (5 bits, $13 = 8 + 4 + 1$): `01101`.
3. **Encode the negative 16-bit immediate $-24$ in two's complement.**
   - Write $+24 = 16 + 8$ in 16 bits: `0000 0000 0001 1000`.
   - Invert every bit (giving $65535 - 24$): `1111 1111 1110 0111`.
   - Add 1 (binary `0111 + 1 = 1000`, giving $65536 - 24$): `1111 1111 1110 1000`.
4. **Join the four `sw` fields.** Because the fields are 6, 5, 5, and 16 bits wide while a hex digit is 4 bits, we join all 32 bits first: `101011 10010 01101 1111111111101000`.
5. **Cut into eight 4-bit nibbles and convert each to hex.** Slicing the joined 32-bit row from left to right gives eight 4-bit nibbles:
   - Bits 31 to 28: `1010` $= 8 + 2 = 10 = \mathbf{\text{A}}$.
   - Bits 27 to 24: `1110` $= 8 + 4 + 2 = 14 = \mathbf{\text{E}}$.
   - Bits 23 to 20: `0100` $= \mathbf{4}$.
   - Bits 19 to 16: `1101` $= 8 + 4 + 1 = 13 = \mathbf{\text{D}}$.
   - Bits 15 to 12: `1111` $= 8 + 4 + 2 + 1 = 15 = \mathbf{\text{F}}$.
   - Bits 11 to 8: `1111` $= 8 + 4 + 2 + 1 = 15 = \mathbf{\text{F}}$.
   - Bits 7 to 4: `1110` $= 8 + 4 + 2 = 14 = \mathbf{\text{E}}$.
   - Bits 3 to 0: `1000` $= \mathbf{8}$.

Collected encoding:

- Binary (grouped in fours): `1010 1110 0100 1101 1111 1111 1110 1000`.
- Hexadecimal: `0xAE4D FFE8`.

**Check.** Recompute both 16-bit halves in decimal:

- `opcode` weight (10 bits above bit 16): $2^{10} = 1024$.
- `rs` weight (5 bits above bit 16): $2^5 = 32$.
- `rt` weight (bottom of upper 16 bits): $1$.
- Hex digit weights (left to right): $16^3 = 4096$, $16^2 = 256$, $16^1 = 16$, $1$. Sixteen bits span $2^{16} = 65536$.
- Upper 16 bits from fields: $43 \times 1024 + 18 \times 32 + 13 \times 1 = 44032 + 576 + 13 = 44621$.
- Upper 16 bits from `0xAE4D`: $10 \times 4096 + 14 \times 256 + 4 \times 16 + 13 \times 1 = 40960 + 3584 + 64 + 13 = 44621$.
- Lower 16 bits from `0xFFE8`: $15 \times 4096 + 15 \times 256 + 14 \times 16 + 8 \times 1 = 61440 + 3840 + 224 + 8 = 65512$.
- Signed check: $65512 - 65536 = -24$.

Both 16-bit halves match the fields and offset.

**Answer.** The binary encoding of `sw $t5, -24($s2)` is **`1010 1110 0100 1101 1111 1111 1110 1000`** and its hexadecimal encoding is **`0xAE4D FFE8`**.
:::

:::question Decoding a hexadecimal machine instruction {#l4-q-decode-word}
Decode the 32-bit MIPS machine instruction `0xAFB0 FFF8` into MIPS assembly. Use these reference codes: `opcode` $= 0$ with `funct` $= 32$ is `add`; `opcode` $= 35$ is `lw`; `opcode` $= 43$ is `sw`. Register numbers: `$t0` $= 8$, `$s0` $= 16$, `$s1` $= 17$, and `$sp` $= 29$.
:::

:::solution
**Given.** Machine instruction `0xAFB0 FFF8`; opcodes `0` (`funct` $= 32$ for `add`), `35` (`lw`), `43` (`sw`); registers `$t0` $= 8$, `$s0` $= 16$, `$s1` $= 17$, `$sp` $= 29$.

**Find.** The MIPS assembly instruction represented by `0xAFB0 FFF8`.

**Method.** Expand each hex digit to four bits, read `opcode` to pick the format, slice and decode every field, and write the assembly instruction.

1. **Expand each hexadecimal digit to 4 binary bits.** Each hex digit encodes 4 bits, so expand all eight digits first to rebuild the 32-bit row:
   - `A` ($10$) $= \texttt{1010}$, `F` ($15$) $= \texttt{1111}$, `B` ($11$) $= \texttt{1011}$, `0` $= \texttt{0000}$.
   - `F` ($15$) $= \texttt{1111}$, `F` ($15$) $= \texttt{1111}$, `F` ($15$) $= \texttt{1111}$, `8` $= \texttt{1000}$.
   - Full 32-bit string: `1010 1111 1011 0000 1111 1111 1111 1000`.
2. **Read `opcode` (bits 31 to 26).** The top six bits are `101011` $= 32 + 8 + 2 + 1 = \mathbf{43}$, which selects the **I-type** instruction `sw`.
3. **Slice and convert the register fields `rs` and `rt`.**
   - `rs` (bits 25 to 21): `11101` $= 16 + 8 + 4 + 1 = \mathbf{29}$, which is base register `$sp`.
   - `rt` (bits 20 to 16): `10000` $= \mathbf{16}$, which is source register `$s0`.
4. **Decode the signed 16-bit `Immediate Value` (bits 15 to 0).** The bits are `1111 1111 1111 1000`. Because bit 15 is `1`, the value is negative.
   - Invert all 16 bits: `0000 0000 0000 0111`.
   - Add 1 (binary `0111 + 1 = 1000`): `0000 0000 0000 1000` $= 8$.
   - Attach the minus sign: $\mathbf{-8}$.
5. **Write the instruction in `sw rt, offset(rs)` order.** I-type load and store syntax puts `rt` before the comma and base register `rs` inside parentheses, giving **`sw $s0, -8($sp)`**.

Collected fields: `opcode` $= 43$ (`sw`), `rs` $= 29$ (`$sp`), `rt` $= 16$ (`$s0`), `Immediate Value` $= -8$.

**Check.** Test the decoded `sw` fields against both 16-bit halves of `0xAFB0 FFF8` in decimal:

- `opcode` weight (10 bits above bit 16): $2^{10} = 1024$.
- `rs` weight (5 bits above bit 16): $2^5 = 32$.
- `rt` weight (bottom of upper 16 bits): $1$.
- Hex digit weights (left to right): $16^3 = 4096$, $16^2 = 256$, $16^1 = 16$, $1$. Sixteen bits span $2^{16} = 65536$.
- Upper 16 bits from fields: $43 \times 1024 + 29 \times 32 + 16 \times 1 = 44032 + 928 + 16 = 44976$.
- Upper 16 bits from `0xAFB0`: $10 \times 4096 + 15 \times 256 + 11 \times 16 + 0 \times 1 = 40960 + 3840 + 176 + 0 = 44976$.
- Lower 16 bits from `0xFFF8`: $15 \times 4096 + 15 \times 256 + 15 \times 16 + 8 \times 1 = 61440 + 3840 + 240 + 8 = 65528$.
- Signed check: $65528 - 65536 = -8$.

Both 16-bit halves match `0xAFB0 FFF8` exactly.

**Answer.** The machine instruction `0xAFB0 FFF8` decodes to **`sw $s0, -8($sp)`** (or `sw $16, -8($29)`).
:::

{slides:L4-16}

:::question Doubling the MIPS set of registers inside a 32-bit instruction {#l4-q-64-registers}
A classmate proposes expanding MIPS from 32 registers to 64 registers while keeping every instruction 32 bits wide. Keep `opcode` and `funct` at 6 bits each, and keep `shamt` at 5 bits. Explain what happens to the R-type format and to the signed range of the I-type immediate field.
:::

:::solution
**Answer.** With 64 registers, the R-type format grows to 35 bits and overflows a 32-bit word by 3 bits. In I-type, the signed immediate shrinks from 16 bits to 14 bits, cutting its offset range to one quarter ($-8192$ to $+8191$).

**Why.**

1. Selecting one register out of 64 takes 6 bits instead of 5, because $2^6 = 64$. Every register field in an instruction grows by 1 bit.
2. An R-type instruction holds three register fields (`rs`, `rt`, and `rd`), so its total width becomes $6 + 6 + 6 + 6 + 5 + 6 = 35$ bits. That exceeds a 32-bit word by $35 - 32 = 3$ bits, so R-type cannot fit unless `opcode`, `shamt`, or `funct` gives up 3 bits.
3. An I-type instruction holds two register fields (`rs` and `rt`) plus the 6-bit `opcode`, which takes $6 + 6 + 6 = 18$ bits. That leaves only $32 - 18 = 14$ bits for the signed immediate.
4. A 14-bit signed two's complement integer runs from $-2^{13} = -8192$ through $2^{13} - 1 = +8191$, compared with $-32768$ through $+32767$ for 16 bits. That shrinks the offset reach by a factor of $2^2 = 4$, illustrating Design Principle 3 (good design demands a compromise).

**Common wrong answer.** "Doubling from 32 to 64 registers adds only 1 extra bit, so I-type keeps a 15-bit immediate and R-type needs only 33 bits." That forgets that *every* register field grows by 1 bit. I-type has two register fields, so the immediate loses 2 bits and drops to 14. R-type has three register fields, so its total grows by 3 bits to 35.
:::

## Quick Revision: MIPS Instruction Set {slides:none} {#l4-rev-mips}

:::recap R-type and I-type instruction encoding {#l4-rev-encoding}
| Concept | Key fact to recall | Where |
| :- | :- | :- |
| Instruction width | Every MIPS instruction is ==32 bits== long; choosing one of the 32 registers takes ==5 bits== ($2^5 = 32$). | [Encoding](#l4-instruction-encoding) |
| R-type fields (31 to 0) | `opcode` (==6==), `rs` (==5==), `rt` (==5==), `rd` (==5==), `shamt` (==5==), `funct` (==6==); `opcode` is ==`000000`== and `funct` selects the variant (`add` is ==32==). | [R-type format](#l4-r-type-format) |
| R-type operand order | Assembly `add rd, rs, rt` maps to binary order ==`rs, rt, rd`== (destination moves third). | [R-type format](#l4-r-type-format) |
| I-type fields (31 to 0) | `opcode` (==6==), `rs` (==5==, base register), `rt` (==5==), `16 bit offset` / `Immediate Value` (==16 bits==). | [I-type format](#l4-i-type-format) |
| Load and store opcodes | `lw` has `opcode` ==35 (`100011`)== with `rt` as destination; `sw` has `opcode` ==43 (`101011`)== with `rt` as source. | [Encoding I-type](#l4-encode-i-type) |
| Signed 16-bit range | Two's complement from ==$-32768$ to $+32767$== ($-2^{15}$ to $2^{15} - 1$). | [Encoding I-type](#l4-encode-i-type) |
| Hex conversion rule | Join all 32 bits first, then cut left to right into ==eight 4-bit nibbles== before converting to hex. | [Encoding R-type](#l4-encode-r-type) |
| Decoding first step | Expand hex to 32 bits and read ==`opcode` (bits 31 to 26)== first to identify the format. | [Decoding](#l4-decode-instruction) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| MIPS | | #l4-mips-instruction-set | Microcomputer (usually Microprocessor) without Interlocked Pipeline Stages: the 32-bit instruction set taught from Lecture 4 onward, distinct from the MIPS rate of Lecture 1. |
| machine instruction | machine instructions | #l4-instruction-encoding | The 32-bit binary pattern that encodes one assembly instruction for the processor hardware to fetch and execute. |
| fields | field; instruction fields | #l4-instruction-encoding | Fixed-width slices of a 32-bit machine instruction, such as `opcode`, `rs`, `rt`, `rd`, `shamt`, `funct`, or the 16-bit immediate. |
| opcode | op; operation code | #l4-r-type-format | The 6-bit field in bits 31 to 26 that identifies the instruction format and basic operation (`000000` for R-type, `100011` for `lw`, `101011` for `sw`). |
| R-type | R-type format | #l4-r-type-format | The 32-bit MIPS instruction format for register arithmetic, split into `opcode` (6), `rs` (5), `rt` (5), `rd` (5), `shamt` (5), and `funct` (6). |
| shift amount | shamt | #l4-r-type-format | The 5-bit R-type field (bits 10 to 6) telling shift instructions how many bit positions to slide a value; `0` for non-shift instructions like `add`. |
| function field | funct | #l4-r-type-format | The 6-bit R-type field (bits 5 to 0) that selects the exact arithmetic operation when `opcode` is `000000` (for example, `32` for `add`). |
| nibble | nibbles | #l4-encode-r-type | A group of 4 consecutive binary bits, corresponding to one hexadecimal digit (`0` to `F`). |
| base register | | #l4-i-type-format | The register (`rs`) holding the starting memory address to which an I-type load or store adds its byte offset. |
| unsigned | | #l4-i-type-format | A binary number representation that holds zero or positive integers only. |
| signed | | #l4-encode-i-type | A binary number representation that holds negative, zero, and positive integers by reserving one bit for the sign. |
| immediate | immediates | #l4-i-type-format | A constant number stored directly inside the machine instruction itself rather than in a register or memory. |
| I-type | I-type format | #l4-i-type-format | The 32-bit MIPS instruction format for data transfers and immediates, split into `opcode` (6), `rs` (5), `rt` (5), and a 16-bit immediate. |
| Immediate Value | 16 bit offset | #l4-i-type-format | The 16-bit constant in bits 15 to 0 of an I-type instruction (signed from $-32768$ to $+32767$ for loads and stores). |
| two's complement | | #l4-encode-i-type | Signed binary representation in which the top bit carries negative weight ($-2^{15} = -32768$ in 16 bits); negate by inverting all bits and adding 1. |
| magnitude | | #l4-encode-i-type | The positive size of a negative number without its minus sign (for example, $-4$ has magnitude $4$). |
| Design Principle 3 | Good design demands a compromise | #l4-i-type-format | Keeping every MIPS instruction 32 bits wide while introducing I-type so offsets get 16 bits instead of 5 or 6, trading format uniformity for fixed length. |
| regularity principle | | | hide |
| 16-bit check weight table | | | hide |
| source | | | hide |
| The immediate value is signed | | | hide |
:::
