# MIPS Instruction Set {slides:L4-1} {#l4-mips-instruction-set}

Before a processor can run a program, every operation must become simple machine instructions. This chapter teaches the **MIPS** (Microcomputer without Interlocked Pipeline Stages) instruction set, a 32-bit design used across this course. Unlike the MIPS performance rate from [Lecture 1](#l1-introduction-and-cpu-performance-measure), which counts millions of instructions per second, "MIPS" from here on names this instruction set.

## R-Type and I-Type Instruction Encoding {slides:L4-14} {#l4-instruction-encoding}

A processor cannot read assembly names such as `add` or register names such as `$t0`. Its circuits only read binary 0s and 1s. So every assembly instruction is packed into a fixed 32-bit pattern called a **machine instruction**. Hardware then splits those 32 bits apart at fixed bit positions.

:::keyidea Fixed-width instruction formats {#l4-encoding-keyidea}
Every MIPS instruction is 32 bits long, the same width as a register and a data word. Instead of a separate layout for every operation, MIPS splits those 32 bits into fixed groups of bits called **fields**. Those fields follow a small set of standard formats.
:::

Because instructions share the 32-bit word size of data and registers, they sit in the same memory as data. The processor fetches them one 32-bit word at a time. Hardware also identifies registers by number rather than by name. MIPS has 32 registers, numbered $0$ to $31$, so selecting any one register takes 5 bits because $2^5 = 32$. For example, in `add $t0, $s1, $s2`, register `$t0` is 8, `$s1` is 17, and `$s2` is 18.

### The R-Type Format {#l4-r-type-format}

An arithmetic instruction such as `add $t0, $s1, $s2` reads two source registers and writes one destination register. Three register numbers take $3 \times 5 = 15$ bits, leaving $32 - 15 = 17$ bits to identify the operation and any extra parameters.

[Slide 14](#slide:L4-14) defines the **R-type** format ("R" for aRithmetic) to hold these instructions. Every instruction begins with an operation code, called the **opcode** (labelled `op` on Slide 14). R-type divides the 32-bit word into six fields whose widths total $6 + 5 + 5 + 5 + 5 + 6 = 32$ bits. Taking `add $t0, $s1, $s2` (`$t0 = 8`, `$s1 = 17`, `$s2 = 18`) as a concrete case gives these six field values:

| Field | Width | Role | Value for `add $t0, $s1, $s2` |
| :- | :-: | :- | :- |
| `op` | 6 bits | Basic operation code (`opcode`); `0` selects the R-type group | `000000` ($0$) |
| `rs` | 5 bits | First register source operand (`$s1`) | `10001` ($16 + 1 = 17$) |
| `rt` | 5 bits | Second register source operand (`$s2`) | `10010` ($16 + 2 = 18$) |
| `rd` | 5 bits | Register destination operand (`$t0`) | `01000` ($8$) |
| `shamt` | 5 bits | Shift amount; `0` for `add` because no bits are shifted | `00000` ($0$) |
| `funct` | 6 bits | Function field; selects the variant of the R-type operation (`add`) | `100000` ($2^5 = 32$) |

Joining the six fields from left to right gives the 32-bit binary instruction `000000 10001 10010 01000 00000 100000`. Notice two design details right away. First, `op` is `000000` for `add` and other R-type operations, while `funct` selects the specific variant (`32` means `add`). Second, assembly writes the destination first (`add rd, rs, rt`), whereas the machine word puts the two sources first (`rs`, then `rt`) and the destination (`rd`) third.

### Encoding an R-Type Instruction to Binary and Hex {slides:L4-15} {#l4-encode-r-type}

Reading 32 raw binary digits by eye is error-prone, so programmers write machine instructions as eight hexadecimal digits. [Slide 15](#slide:L4-15) numbers the 32 bit positions from bit 31 on the left down to bit 0 on the right. Notice one label change across slides: [Slide 14](#slide:L4-14) writes `op`, while [Slide 15](#slide:L4-15), [Slide 17](#slide:L4-17), and [Slide 18](#slide:L4-18) write `opcode` for bits 31 to 26. From here on we use `opcode`.

| Field | `opcode` | `rs` | `rt` | `rd` | `shamt` | `funct` |
| :- | :-: | :-: | :-: | :-: | :-: | :-: |
| Bit positions | 31 to 26 | 25 to 21 | 20 to 16 | 15 to 11 | 10 to 6 | 5 to 0 |
| Width | 6 bits | 5 bits | 5 bits | 5 bits | 5 bits | 6 bits |

Each hexadecimal digit represents one 4-bit group, called a **nibble**. Because R-type fields are 5 or 6 bits wide, the 4-bit nibble boundaries do not line up with the field borders. You cannot convert each field directly to hexadecimal. Instead, write all 32 bits together first, then slice them from left to right into eight 4-bit nibbles.

{{fig:l4-r-encoding-bits}} maps `add $4, $3, $2` from [Slide 15](#slide:L4-15) into its six fields and then regroups the same 32 bits into eight nibbles.

:::diagram l4-r-encoding-bits
Bit layout of the R-type encoding for adding registers 3 and 2 into register 4, showing the operand reorder and the 4-bit nibble regrouping for hexadecimal.
:::

:::explain
This figure lays out the 32 bits of `add $4, $3, $2` by R-type fields at the top and by 4-bit nibbles at the bottom. Start at the top assembly line and follow the green arrows. Destination `$4` moves right into `rd`, while `$3` and `$2` land in `rs` and `rt`. Blue shades the operation fields (`opcode` and `funct`), green shades the three 5-bit register fields, and grey shades `shamt`. Drop down the dashed vertical guides to see field borders cross the alternating blue and grey nibble boxes. Find the third nibble from the left, outlined in blue across bits 23 to 20. It joins the last three bits `011` of `rs` with the first bit `0` of `rt` to form `0110`, giving the hex digit `6`.
:::

:::example Encoding `add $4, $3, $2` to binary and hexadecimal {#l4-ex-encode-add}
**Given.** The R-type instruction `add $4, $3, $2` from [Slide 15](#slide:L4-15), with `opcode` $= 0$, `shamt` $= 0$, and `funct` $= 32$ for `add`.

**Find.** The 32-bit binary encoding and its 8-digit hexadecimal encoding.

**Method.** Map `add rd, rs, rt` into the six R-type fields at their exact bit widths, join all 32 bits, and regroup into eight 4-bit nibbles.

1. **Assign each operand to its R-type field.** In `add $4, $3, $2`, destination `$4` goes to `rd` $= 4$, first source `$3` goes to `rs` $= 3$, and second source `$2` goes to `rt` $= 2$.
2. **Convert each field to binary at its exact width.**
   - `opcode` (6 bits, $0$): `000000`.
   - `rs` (5 bits, $3 = 2 + 1$): `00011`.
   - `rt` (5 bits, $2$): `00010`.
   - `rd` (5 bits, $4$): `00100`.
   - `shamt` (5 bits, $0$): `00000`.
   - `funct` (6 bits, $32 = 2^5$): `100000`.
3. **Concatenate all six fields from bit 31 down to bit 0.** Joining the fields gives `000000 00011 00010 00100 00000 100000`, a full 32-bit word.
4. **Regroup into eight 4-bit nibbles and convert each nibble to hex.**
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

**Check.** Compare the upper 16 bits and lower 16 bits by base-10 positional weights, without binary. Inside the upper halfword (bits 31 to 16), `opcode` sits $26 - 16 = 10$ bits up ($2^{10} = 1024$) and `rs` sits $21 - 16 = 5$ bits up ($2^5 = 32$). Inside the lower halfword (bits 15 to 0), `rd` sits at bit 11 ($2^{11} = 2048$) and `shamt` sits at bit 6 ($2^6 = 64$). Four hex digits carry place weights $16^3 = 4096$, $16^2 = 256$, $16^1 = 16$, and $1$.

- Upper halfword from fields: $0 \times 1024 + 3 \times 32 + 2 = 0 + 96 + 2 = 98$.
- Upper halfword from `0x0062`: $6 \times 16 + 2 = 96 + 2 = 98$.
- Lower halfword from fields: $4 \times 2048 + 0 \times 64 + 32 = 8192 + 0 + 32 = 8224$.
- Lower halfword from `0x2020`: $2 \times 4096 + 2 \times 16 = 8192 + 32 = 8224$.

Both halfwords match, and the hexadecimal string matches [Slide 15](#slide:L4-15).

**Answer.** The binary encoding of `add $4, $3, $2` is **`0000 0000 0110 0010 0010 0000 0010 0000`** and its hexadecimal encoding is **`0x0062 2020`**. Notice how `rs` and `rt` blend into the third nibble `6`, proving why fields must be joined before converting to hex.
:::

### Why Load and Store Need the I-Type Format {slides:L4-16} {#l4-i-type-format}

Load word (`lw`) and store word (`sw`) compute a memory address by adding a constant byte offset to a base register. Under regularity (keeping one layout for every instruction), that offset would have to fit inside a 5-bit or 6-bit R-type field. Five unsigned bits reach at most $2^5 - 1 = 31$, and six unsigned bits reach at most $2^6 - 1 = 63$. Even a small array of 20 four-byte words spans $20 \times 4 = 80$ bytes, which already overflows both widths.

MIPS solves this without making load and store instructions wider than 32 bits. Instead, it keeps every instruction 32 bits long and adds a second format that trades three small fields for one wide offset field. [Slide 16](#slide:L4-16) names this trade-off **Design Principle 3: Good design demands a compromise**.

The new layout is the **I-type** format ("I" for Immediate). It keeps `opcode`, `rs`, and `rt` in bits 31 to 16, matching R-type bit for bit. The remaining three fields (`rd`, `shamt`, and `funct`) merge into one 16-bit offset field in bits 15 to 0, since $5 + 5 + 6 = 16$. Keeping `opcode`, `rs`, and `rt` aligned lets hardware start reading both registers before it finishes decoding the format.

{{fig:l4-r-vs-i-layout}} aligns the R-type and I-type bit layouts directly above each other so you can see what stays fixed and what merges.

:::diagram l4-r-vs-i-layout
R-type and I-type 32-bit layouts aligned by bit position, showing shared upper fields and the 16-bit immediate field.
:::

:::explain
This figure places R-type directly above I-type on a shared bit ruler from bit 31 on the left to bit 0 on the right. Read left to right from bit 31 and follow the vertical dashed guides down between the rows. Blue marks operation fields, green marks 5-bit register fields, grey marks `shamt`, and amber marks the 16-bit immediate field. Locate the dashed guide between bit 16 and bit 15. To its left, `opcode`, `rs`, and `rt` keep identical positions in both formats. To its right, green `rd`, grey `shamt`, and blue `funct` merge into one 16-bit amber `Immediate Value` box.
:::

Look at the concrete example on [Slide 16](#slide:L4-16): `lw $t0, 1002($s2)`, where `$t0` is register 8, `$s2` is register 18, and `lw` has `opcode` $= 35 = 32 + 2 + 1 = \texttt{100011}_2$. Because I-type has no `rd` field, the destination register `$t0` goes into `rt`. The base register `$s2`, written inside parentheses, goes into `rs`.

| Field | Bits | Width | Role for `lw` | Value for `lw $t0, 1002($s2)` |
| :- | :-: | :-: | :- | :- |
| `opcode` | 31 to 26 | 6 bits | Selects `lw` ($35$) | `100011` |
| `rs` | 25 to 21 | 5 bits | Base address register (`$s2` $= 18$) | `10010` ($16 + 2 = 18$) |
| `rt` | 20 to 16 | 5 bits | Destination register (`$t0` $= 8$) | `01000` ($8$) |
| `16 bit offset` | 15 to 0 | 16 bits | Constant byte offset ($1002$) | `0000 0011 1110 1010` |

Check the offset bits: $512 + 256 + 128 + 64 + 32 + 8 + 2 = 1002$. Joining the four fields gives `100011 10010 01000 0000001111101010` ($6 + 5 + 5 + 16 = 32$ bits). Notice one practical detail about 1002: $4 \times 250 + 2 = 1000 + 2 = 1002$, so 1002 is not a multiple of 4. In a running MIPS program, `$s2` would have to hold an address that makes `$s2 + 1002` a multiple of 4 for word alignment. The bit format itself still encodes any 16-bit integer directly into bits 15 to 0.

### Encoding I-Type Instructions and Signed Immediates {slides:L4-17} {#l4-encode-i-type}

Encoding an I-type instruction to hexadecimal uses the same bit-31-to-0 layout and 4-bit grouping as R-type. Notice one label change on the slides: [Slide 16](#slide:L4-16) calls bits 15 to 0 the `16 bit offset`. [Slide 17](#slide:L4-17) and [Slide 18](#slide:L4-18) call the same field **Immediate Value** (or `Immediate` in the callout). Because this field occupies bits 15 to 0, its 16 bits line up with the lower four hex digits. In I-type, only `opcode`, `rs`, and `rt` in bits 31 to 16 cross nibble boundaries.

:::example Encoding `lw $5, 3000($2)` to binary and hexadecimal {#l4-ex-encode-lw}
**Given.** The I-type instruction `lw $5, 3000($2)` from [Slide 17](#slide:L4-17), with `lw` `opcode` $= 35$.

**Find.** The 32-bit binary encoding and its 8-digit hexadecimal encoding.

**Method.** Fill the four I-type fields (`opcode`, `rs`, `rt`, and 16-bit immediate), join all 32 bits, and regroup into eight 4-bit nibbles.

1. **Assign each operand to its I-type field.** In `lw $5, 3000($2)`, base register `$2` goes to `rs` $= 2$, destination `$5` goes to `rt` $= 5$, and the offset goes to `Immediate Value` $= 3000$.
2. **Convert each field to binary at its exact width.**
   - `opcode` (6 bits, $35 = 32 + 2 + 1$): `100011`.
   - `rs` (5 bits, $2$): `00010`.
   - `rt` (5 bits, $5 = 4 + 1$): `00101`.
   - `Immediate Value` (16 bits, $3000 = 2048 + 512 + 256 + 128 + 32 + 16 + 8$): `0000 1011 1011 1000`.
3. **Concatenate all four fields from bit 31 down to bit 0.** Joining the fields gives `100011 00010 00101 0000101110111000`, a full 32-bit word.
4. **Regroup into eight 4-bit nibbles and convert each nibble to hex.**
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

**Check.** Verify both 16-bit halfwords using decimal positional weights (`opcode` weight $2^{10} = 1024$, `rs` weight $2^5 = 32$, and the immediate directly in the lower halfword).

- Upper halfword from fields: $35 \times 1024 + 2 \times 32 + 5 = 35840 + 64 + 5 = 35909$.
- Upper halfword from `0x8C45`: $8 \times 4096 + 12 \times 256 + 4 \times 16 + 5 = 32768 + 3072 + 64 + 5 = 35909$.
- Lower halfword from `0x0BB8`: $11 \times 256 + 11 \times 16 + 8 = 2816 + 176 + 8 = 3000$.

Both halfwords match the original fields, and the hex matches [Slide 17](#slide:L4-17).

**Answer.** The binary encoding of `lw $5, 3000($2)` is **`1000 1100 0100 0101 0000 1011 1011 1000`** and its hexadecimal encoding is **`0x8C45 0BB8`**.
:::

{slides:L4-18}

Now compare `sw $5, 3000($2)` on [Slide 18](#slide:L4-18) with the `lw` instruction we just encoded. In `sw`, register `$5` is the **source** register whose word is written to memory, not the destination. Even so, `$5` still occupies `rt` and `$2` stays in `rs` as the base register. Only `opcode` changes: `sw` uses `opcode` $= 43 = 32 + 8 + 2 + 1 = \texttt{101011}_2$ instead of `lw`'s `35` (`100011`). That flips one bit, bit 29, from `0` to `1`. The leftmost nibble rises from `1000` (`8`) to `1010` (`A`), while bits 27 to 0 stay `C45 0BB8`. So the encoding becomes **`0xAC45 0BB8`** (printed `0xAC450BB8` on [Slide 18](#slide:L4-18)). An upper-halfword check confirms it: $43 \times 1024 + 2 \times 32 + 5 = 44032 + 64 + 5 = 44101$, and `0xAC45` equals $10 \times 4096 + 12 \times 256 + 4 \times 16 + 5 = 40960 + 3072 + 64 + 5 = 44101$.

At the bottom of [Slide 18](#slide:L4-18), a key rule stands out: **The immediate value is signed**. In MIPS, signed integers use **two's complement**, which [Arithmetic for Computers](#l7-arithmetic-for-computers) covers in full. For a 16-bit immediate, the leftmost bit (bit 15) carries weight $-2^{15} = -32768$ instead of $+32768$. That negative top weight gives a signed range from $-2^{15} = -32768$ through $2^{15} - 1 = +32767$. A negative offset lets `lw` and `sw` access words at addresses *below* the base register in `rs`.

To handle negative 16-bit immediates right now without waiting for Lecture 7, use this two-way rule with magnitude $m$ ($1 \le m \le 32768$), shown on $-4$:

- **Encoding a negative immediate $-m$:** write $+m$ in 16-bit binary, invert every bit (`0` to `1`, `1` to `0`), and add 1. Equivalently, encode $65536 - m$ as an unsigned 16-bit number. For $-4$: $+4$ is `0000 0000 0000 0100`, inverting gives `1111 1111 1111 1011`, and adding 1 gives `1111 1111 1111 1100` (`0xFFFC`). Check via $65536 - 4 = 65532$: `0xFFFC` $= 15 \times 4096 + 15 \times 256 + 15 \times 16 + 12 = 61440 + 3840 + 240 + 12 = 65532$.
- **Decoding a 16-bit immediate whose bit 15 is `1`:** bit 15 equal to `1` signals a negative number. Invert all 16 bits and add 1 to find the magnitude $m$, then attach a minus sign. Equivalently, subtract $65536$ from the unsigned 16-bit value: $65532 - 65536 = -4$.

Putting R-type and I-type together gives one general encoding procedure.

:::steps Encoding a MIPS R-type or I-type instruction {#l4-encode-steps}
Use this five-step sequence to encode a three-register R-type arithmetic instruction or an I-type load or store instruction.

1. **Identify the format and 6-bit `opcode`.**
   - *R-type (`add`, `sub`, and other register arithmetic):* set `opcode` to `000000` ($0$).
   - *I-type data transfer (`lw` or `sw`):* write the non-zero 6-bit `opcode` (`100011` $= 35$ for `lw`, `101011` $= 43$ for `sw`).
2. **Convert each register operand to a 5-bit number and place it in its field.**
   - *R-type (`op rd, rs, rt`):* place the second written register in `rs`, the third in `rt`, and the destination register in `rd`.
   - *I-type (`lw`/`sw rt, offset(rs)`):* place the base register inside parentheses in `rs` and the register before the comma in `rt`.
3. **Fill bits 15 to 0.**
   - *R-type:* set 5-bit `shamt` to `00000` (no bits are shifted) and put the 6-bit function code in `funct`.
   - *I-type, non-negative immediate ($0$ to $+32767$):* write the offset directly in 16-bit unsigned binary (bit 15 is `0`).
   - *I-type, negative immediate ($-32768$ to $-1$):* write the magnitude in 16 bits, invert every bit, and add 1 (bit 15 is `1`).
4. **Join the fields into 32 bits and regroup in fours.** Verify that the field widths sum to 32, concatenate bits 31 down to 0, then slice left to right into eight 4-bit nibbles.
5. **Convert each 4-bit nibble to hexadecimal.** Replace each nibble with its hex digit (`0` to `9`, `A` to `F`) and prefix the result with `0x`.
:::

### Decoding a Machine Word Back to Assembly {#l4-decode-instruction}

In a raw memory dump, a stored instruction appears as a 32-bit binary pattern, usually displayed as an eight-digit hexadecimal number. To recover the assembly instruction, you run the bit slicing in reverse. Because `opcode` sits in bits 31 to 26 for both formats, reading those top six bits first selects the layout for bits 25 to 0.

Try a tiny word first: `0x8C22 0008`. Expanding each hex digit to four bits gives `1000 1100 0010 0010 0000 0000 0000 1000`. The top six bits are `100011` ($32 + 2 + 1 = 35$), which is the I-type opcode for `lw`. Slicing bits 25 to 0 by the I-type layout gives `rs` $= \texttt{00001} = 1$ (`$1`), `rt` $= \texttt{00010} = 2$ (`$2`), and `Immediate Value` $= \texttt{0000 0000 0000 1000}$. Because bit 15 is `0`, the immediate is non-negative and equals $8$. Writing `lw` in `rt, offset(rs)` order gives `lw $2, 8($1)`.

:::steps Decoding a 32-bit hexadecimal word to MIPS assembly {#l4-decode-steps}
Use this four-step sequence to decode a three-register R-type arithmetic word or an I-type load or store word.

1. **Expand every hexadecimal digit to four binary bits.** Write all 32 bits from bit 31 on the left to bit 0 on the right.
2. **Read `opcode` (bits 31 to 26) to pick the format.**
   - *`opcode` is `000000` ($0$):* the instruction is **R-type**. Slice bits 25 to 0 into `rs` (5), `rt` (5), `rd` (5), `shamt` (5), and `funct` (6).
   - *`opcode` is `100011` ($35$, `lw`) or `101011` ($43$, `sw`):* the instruction is **I-type**. Slice bits 25 to 0 into `rs` (5), `rt` (5), and `Immediate Value` (16). Later in this chapter you will meet other I-type opcodes and the J-type jump format.
3. **Convert each field to decimal (and signed decimal for an I-type immediate).**
   - *R-type:* convert `rs`, `rt`, `rd`, `shamt`, and `funct` as unsigned binary, then identify the instruction name from `funct`.
   - *I-type with bit 15 equal to `0`:* convert the 16-bit immediate directly as a non-negative integer.
   - *I-type with bit 15 equal to `1`:* invert all 16 bits and add 1 for the magnitude $m$, then write $-m$. Equivalently, subtract $65536$ from the unsigned 16-bit value.
4. **Write the assembly instruction in MIPS operand order.**
   - *R-type:* write the instruction name followed by `rd, rs, rt` (destination first).
   - *I-type load or store:* write the instruction name, then `rt`, then `offset(rs)` (base register inside parentheses).
:::

Now decode an R-type word that uses `sub`. Standard MIPS assigns `funct` $= 34$ to `sub`. We add that standard code here outside Slides 14 to 18 so you can practice decoding an operation other than `add`.

:::example Decoding `0x012A 8022` to MIPS assembly {#l4-ex-decode-sub}
**Given.** Machine word `0x012A 8022`. Reference codes: `opcode` $= 0$ with `funct` $= 32$ is `add`, and `funct` $= 34$ is `sub` (standard MIPS code); `opcode` $= 35$ is `lw`; `opcode` $= 43$ is `sw`. Register names: `$t1` $= 9$, `$t2` $= 10$, `$s0` $= 16$.

**Find.** The MIPS assembly instruction encoded by `0x012A 8022`.

**Method.** Expand each hex digit to four bits, read `opcode` to pick the format, slice and convert the fields, and write MIPS operand order.

1. **Expand each hexadecimal digit to 4 binary bits.**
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

**Check.** Compute both 16-bit halfwords from the decoded decimal fields and compare against `0x012A 8022` directly.

- Upper halfword from fields: $0 \times 1024 + 9 \times 32 + 10 = 0 + 288 + 10 = 298$.
- Upper halfword from `0x012A`: $1 \times 256 + 2 \times 16 + 10 = 256 + 32 + 10 = 298$.
- Lower halfword from fields: $16 \times 2048 + 0 \times 64 + 34 = 32768 + 0 + 34 = 32802$.
- Lower halfword from `0x8022`: $8 \times 4096 + 2 \times 16 + 2 = 32768 + 32 + 2 = 32802$.

Both halfwords match `0x012A 8022` exactly.

**Answer.** The word `0x012A 8022` decodes to **`sub $s0, $t1, $t2`** (or `sub $16, $9, $10`).
:::

:::widget mips-encoder preset=l4-15
Load presets `l4-15`, `l4-17`, and `l4-18`, or enter a hex word to decode. Predict each 4-bit nibble before checking the output.
:::

:::pitfall Three encoding and decoding mistakes to avoid {#l4-encoding-pitfalls}
- **Putting R-type registers in assembly order.** Assembly writes `rd` first, so it is tempting to copy operands straight into `rs`, `rt`, and `rd`. On `add $4, $3, $2`, placing `$4` in `rs`, `$3` in `rt`, and `$2` in `rd` encodes `add $2, $4, $3` (`0x0083 1020`) instead of `0x0062 2020`.
- **Converting fields straight to hexadecimal without regrouping.** Because `opcode` and `funct` are 6 bits wide and register fields are 5 bits wide, field-by-field hex breaks alignment. On `add $4, $3, $2`, `rs = 3` and `rt = 2` share the third nibble (`0110` $= 6$), which field-by-field conversion misses.
- **Reading a negative I-type immediate as unsigned, or swapping `rs` and `rt`.** When bit 15 is `1`, reading `0xFFFC` as unsigned gives $+65532$ instead of $-4$. In `lw $5, 3000($2)`, placing `$5` in `rs` and `$2` in `rt` uses `$5` as the base address instead of `$2`.
:::

:::keyidea R-type and I-type formats in exam words {#l4-encoding-summary}
- **R-type:** six fields across 32 bits (`opcode`, `rs`, `rt`, `rd`, `shamt`, `funct`) with widths $6, 5, 5, 5, 5, 6$. For three-register arithmetic instructions, assembly `op rd, rs, rt` reorders to `rs, rt, rd` in binary.
- **I-type:** four fields across 32 bits (`opcode`, `rs`, `rt`, `Immediate Value`) with widths $6, 5, 5, 16$. The 16-bit immediate is signed two's complement, covering $-32768$ to $+32767$.
- **Design Principle 3:** good design demands a compromise. MIPS keeps every instruction 32 bits wide and shares bits 31 to 16 across both formats while adding I-type for wide offsets.
:::

{slides:L4-18}

:::question Encoding a store-word instruction with a negative offset {#l4-q-encode-neg-sw}
Encode the MIPS instruction `sw $t5, -24($s2)` into its 32-bit binary word (grouped in fours) and its 8-digit hexadecimal encoding. Use `sw` `opcode` $= 43$, `$t5` $= 13$, and `$s2` $= 18$.
:::

:::solution
**Given.** Instruction `sw $t5, -24($s2)`, with `sw` `opcode` $= 43$, `$t5` $= 13$, `$s2` $= 18$, and signed offset $-24$.

**Find.** The 32-bit binary encoding and 8-digit hexadecimal encoding of `sw $t5, -24($s2)`.

**Method.** Map `sw rt, offset(rs)` into the I-type fields (`opcode`, `rs`, `rt`, signed 16-bit `Immediate Value`), join all 32 bits, and regroup into eight 4-bit nibbles.

1. **Assign each operand to its I-type field.** Base register `$s2` goes to `rs` $= 18$, store source `$t5` goes to `rt` $= 13$, and offset $-24$ goes to `Immediate Value`.
2. **Convert the upper three fields to binary at their exact widths.**
   - `opcode` (6 bits, $43 = 32 + 8 + 2 + 1$): `101011`.
   - `rs` (5 bits, $18 = 16 + 2$): `10010`.
   - `rt` (5 bits, $13 = 8 + 4 + 1$): `01101`.
3. **Encode the negative 16-bit immediate $-24$ in two's complement.**
   - Write $+24 = 16 + 8$ in 16 bits: `0000 0000 0001 1000`.
   - Invert every bit: `1111 1111 1110 0111`.
   - Add 1 (binary `0111 + 1 = 1000`): `1111 1111 1110 1000`.
4. **Concatenate all four fields from bit 31 down to bit 0.** Joining the fields gives `101011 10010 01101 1111111111101000`, a full 32-bit word.
5. **Regroup into eight 4-bit nibbles and convert each nibble to hex.**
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

**Check.** Verify both 16-bit halfwords by decimal positional weights, and test the lower halfword against $65536 - 24$.

- Upper halfword from fields: $43 \times 1024 + 18 \times 32 + 13 = 44032 + 576 + 13 = 44621$.
- Upper halfword from `0xAE4D`: $10 \times 4096 + 14 \times 256 + 4 \times 16 + 13 = 40960 + 3584 + 64 + 13 = 44621$.
- Lower halfword from `0xFFE8`: $15 \times 4096 + 15 \times 256 + 14 \times 16 + 8 = 61440 + 3840 + 224 + 8 = 65512$.
- Signed check: $65512 - 65536 = -24$.

Both halfwords match the fields and offset.

**Answer.** The binary encoding of `sw $t5, -24($s2)` is **`1010 1110 0100 1101 1111 1111 1110 1000`** and its hexadecimal encoding is **`0xAE4D FFE8`**.
:::

:::question Decoding a hexadecimal instruction word {#l4-q-decode-word}
Decode the 32-bit MIPS machine word `0xAFB0 FFF8` into MIPS assembly. Use these reference codes: `opcode` $= 0$ with `funct` $= 32$ is `add`; `opcode` $= 35$ is `lw`; `opcode` $= 43$ is `sw`; register `$s0` $= 16$ and `$sp` $= 29$.
:::

:::solution
**Given.** Machine word `0xAFB0 FFF8`; opcodes `0` (`funct` $= 32$ for `add`), `35` (`lw`), `43` (`sw`); registers `$s0` $= 16$, `$sp` $= 29$.

**Find.** The MIPS assembly instruction represented by `0xAFB0 FFF8`.

**Method.** Expand each hex digit to four bits, inspect `opcode` to pick the format, slice and decode every field, and write the assembly instruction.

1. **Expand each hexadecimal digit to 4 binary bits.**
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
5. **Write the instruction in `sw rt, offset(rs)` order.** Put `rt` (`$s0`) first and `rs` (`$sp`) inside parentheses: **`sw $s0, -8($sp)`**.

Collected fields: `opcode` $= 43$ (`sw`), `rs` $= 29$ (`$sp`), `rt` $= 16$ (`$s0`), `Immediate Value` $= -8$.

**Check.** Test the decoded `sw` opcode, registers, and signed offset against the upper and lower 16-bit halfwords of `0xAFB0 FFF8`.

- Upper halfword from fields: $43 \times 1024 + 29 \times 32 + 16 = 44032 + 928 + 16 = 44976$.
- Upper halfword from `0xAFB0`: $10 \times 4096 + 15 \times 256 + 11 \times 16 + 0 = 40960 + 3840 + 176 + 0 = 44976$.
- Lower halfword from `0xFFF8`: $15 \times 4096 + 15 \times 256 + 15 \times 16 + 8 = 61440 + 3840 + 240 + 8 = 65528$.
- Signed check: $65528 - 65536 = -8$.

Both halfwords match `0xAFB0 FFF8` exactly.

**Answer.** The word `0xAFB0 FFF8` decodes to **`sw $s0, -8($sp)`** (or `sw $16, -8($29)`).
:::

{slides:L4-16}

:::question Doubling the MIPS register file inside a 32-bit instruction {#l4-q-64-registers}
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
| Instruction width | Every MIPS instruction is ==32 bits== long; each of the 32 registers takes ==5 bits== ($2^5 = 32$). | [Encoding](#l4-instruction-encoding) |
| R-type fields (31 to 0) | `opcode` (==6==), `rs` (==5==), `rt` (==5==), `rd` (==5==), `shamt` (==5==), `funct` (==6==); `opcode` is ==`000000`== and `funct` selects the variant (`add` is ==32==). | [R-type format](#l4-r-type-format) |
| R-type operand order | Assembly `add rd, rs, rt` maps to binary order ==`rs, rt, rd`== (destination moves third). | [Encoding R-type](#l4-encode-r-type) |
| I-type fields (31 to 0) | `opcode` (==6==), `rs` (==5==, base), `rt` (==5==, dest for `lw` / source for `sw`), `Immediate Value` (==16 bits, signed==). | [I-type format](#l4-i-type-format) |
| Signed 16-bit range | Two's complement from ==$-32768$ to $+32767$== ($-2^{15}$ to $2^{15} - 1$). | [Signed immediates](#l4-encode-i-type) |
| Load and store opcodes | `lw` has `opcode` ==35 (`100011`)==; `sw` has `opcode` ==43 (`101011`)==. | [Encoding I-type](#l4-encode-i-type) |
| Hex conversion rule | Join all 32 bits first, then regroup left to right into ==eight 4-bit nibbles== before converting to hex. | [Encoding R-type](#l4-encode-r-type) |
| Decoding first step | Expand hex to 32 bits and read ==`opcode` (bits 31 to 26)== first to identify the format. | [Decoding](#l4-decode-instruction) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| MIPS | | #l4-mips-instruction-set | Microcomputer without Interlocked Pipeline Stages: the 32-bit instruction set architecture taught from Lecture 4 onward (distinct from the MIPS performance rate of Lecture 1). |
| machine instruction | machine instructions; machine word | #l4-instruction-encoding | The 32-bit binary pattern that encodes one assembly instruction for the processor hardware to fetch and execute. |
| fields | field; instruction fields | #l4-instruction-encoding | Fixed-width slices of a 32-bit machine instruction, such as `opcode`, `rs`, `rt`, `rd`, `shamt`, `funct`, or the 16-bit immediate. |
| opcode | op; operation code | #l4-r-type-format | The 6-bit field in bits 31 to 26 that identifies the instruction format and basic operation (`000000` for R-type, `100011` for `lw`, `101011` for `sw`). |
| R-type | R-type format | #l4-r-type-format | The 32-bit MIPS instruction format for register arithmetic, split into `opcode` (6), `rs` (5), `rt` (5), `rd` (5), `shamt` (5), and `funct` (6). |
| nibble | nibbles | #l4-encode-r-type | A group of 4 consecutive binary bits, corresponding to one hexadecimal digit (`0` to `F`). |
| I-type | I-type format | #l4-i-type-format | The 32-bit MIPS instruction format for data transfers and immediates, split into `opcode` (6), `rs` (5), `rt` (5), and a signed 16-bit immediate. |
| Immediate Value | 16 bit offset; immediate | #l4-encode-i-type | The signed 16-bit constant in bits 15 to 0 of an I-type instruction, covering integers from $-32768$ to $+32767$. |
| two's complement | | #l4-encode-i-type | Signed binary representation in which the most significant bit carries negative weight ($-2^{15} = -32768$ in 16 bits); negate by inverting all bits and adding 1. |
| Design Principle 3 | Good design demands a compromise | #l4-i-type-format | Keeping every MIPS instruction 32 bits wide while introducing I-type so offsets get 16 bits instead of 5 or 6, trading format uniformity for fixed instruction length. |
| source | | | hide |
| The immediate value is signed | | | hide |
:::
