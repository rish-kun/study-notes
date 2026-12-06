# MIPS Instruction Set {slides:L4-1} {#l4-mips-instruction-set}

Before a processor can run a program, every operation must become simple machine instructions. This chapter teaches the **MIPS** (Microcomputer without Interlocked Pipeline Stages) instruction set, a 32-bit design used across this course. Slide 4 prints "microcomputer"; the usual expansion is Microprocessor without Interlocked Pipeline Stages. Unlike the MIPS performance rate from [Lecture 1](#l1-introduction-and-cpu-performance-measure), which counts millions of instructions per second, "MIPS" from here on names this instruction set.

## MIPS Instructions, Arithmetic, and Registers {slides:L4-3} {#l4-arithmetic-registers}

A computer processor does not understand loops, functions, or expressions written in C or Java. It executes only a small vocabulary of simple steps built into its hardware. [Slide 3](#slide:L4-3) lays out the plan for this lecture: machine instructions, MIPS arithmetic, the MIPS instruction set, and worked MIPS examples.

### What Machine Instructions and MIPS Are {slides:L4-4} {#l4-instructions-isa}

**Instructions** are the language of the machine. Compared with a high-level language such as C, machine instructions are primitive and restrictive. There is no built-in `while` loop or `for` loop, and a single instruction performs only one tiny task.

An instruction set architecture (ISA), introduced in [Lecture 1](#l1-introduction-and-cpu-performance-measure), is the full list of instructions and storage locations a processor exposes to software. [Slide 4](#slide:L4-4) introduces the **MIPS ISA**, designed in the 1980s and used in products from Nippon Electric Company (NEC), Nintendo, Silicon Graphics (SGI), and Sony. Its regular, clean design makes it ideal for learning how hardware executes code.

### MIPS Arithmetic and Design Principle 1 {slides:L4-5} {#l4-mips-arithmetic}

A high-level statement can add as many variables as the programmer writes, such as `A = B + C + D;`. Hardware would become slow and complex if one instruction had to accept two, three, or ten operands.

[Slide 5](#slide:L4-5) states the MIPS rule: every arithmetic instruction takes exactly three operands in a fixed order, destination first. To compute `A = B + C`, the **assembly** (human-readable shorthand for machine instructions) reads:

```text
add $s0, $s1, $s2    # $s0 = $s1 + $s2
```

Here `#` starts a comment ignored by the machine. A **compiler** translates C or Java into assembly. It associates each program variable with a fast storage slot inside the processor called a **register**. Suppose the compiler maps `A` to `$s0`, `B` to `$s1`, `C` to `$s2`, `D` to `$s3`, `E` to `$s4`, and `F` to `$s5`.

{slides:L4-6}

[Slide 6](#slide:L4-6) translates a two-statement C sequence by breaking the longer sum into two three-operand steps:

:::example Translating a multi-variable C arithmetic sequence to MIPS {#l4-ex-c-arith}
**Given.** C code `A = B + C + D; E = F - A;`, with variables mapped to registers `$s0` (`A`), `$s1` (`B`), `$s2` (`C`), `$s3` (`D`), `$s4` (`E`), and `$s5` (`F`).

**Find.** A valid MIPS arithmetic sequence that computes `A` and `E`.

**Method.** Break any expression with more than two inputs into three-operand `add` and `sub` instructions, writing the destination register first.

1. **Compute `B + C` and place the intermediate sum in `A` (`$s0`).** Write `add $s0, $s1, $s2`, which sets `$s0` $= B + C$.
2. **Add `D` (`$s3`) into `A` (`$s0`).** Write `add $s0, $s0, $s3`, which updates `$s0` $= (B + C) + D$.
3. **Subtract `A` (`$s0`) from `F` (`$s5`) into `E` (`$s4`).** Write `sub $s4, $s5, $s0`, which sets `$s4` $= F - A$.

Collected MIPS code (matching [Slide 6](#slide:L4-6)):

```text
add $s0, $s1, $s2    # A = B + C
add $s0, $s0, $s3    # A = A + D = B + C + D
sub $s4, $s5, $s0    # E = F - A
```

**Check.** Test concrete integers: let $B = 2$, $C = 5$, $D = 3$, and $F = 20$.
- C code: $A = 2 + 5 + 3 = 10$, then $E = 20 - 10 = 10$.
- Step 1: `$s0` $= 2 + 5 = 7$.
- Step 2: `$s0` $= 7 + 3 = 10$.
- Step 3: `$s4` $= 20 - 10 = 10$.

Both routes produce $A = 10$ and $E = 10$, and `sub` puts `F` before `A` so the sign is right.

**Answer.** The three instructions are **`add $s0, $s1, $s2`**, **`add $s0, $s0, $s3`**, and **`sub $s4, $s5, $s0`**.
:::

Why force a fixed three-operand format? Variable operand counts complicate the processor's control and wiring. Simpler hardware reduces design time and manufacturing cost. [Slide 6](#slide:L4-6) captures this as **Design Principle 1: Simplicity favors regularity**. The trade-off is a slight performance penalty: high-level expressions expand into more machine instructions (denser machine code).

### Registers Versus Memory and Design Principle 2 {slides:L4-7} {#l4-registers-vs-memory}

Arithmetic instructions in MIPS take their operands only from registers, never directly from main memory. [Slide 7](#slide:L4-7) specifies exactly **32 registers**, numbered $0$ through $31$, each holding 32 bits. Choosing one of 32 registers takes 5 bits, because $2^5 = 32$.

Why stop at 32 registers instead of building 256 or 1024? A larger register bank physically occupies more silicon area on the chip. Electrical signals must travel farther across a larger structure, which increases the clock cycle time and slows every instruction. Smaller hardware is also cheaper to build. [Slide 7](#slide:L4-7) states this as **Design Principle 2: Smaller is faster**.

{slides:L4-8}

Real programs, however, hold arrays and data structures with far more than 32 values. [Slide 8](#slide:L4-8) explains how MIPS bridges the gap. Frequently used variables stay in registers, while less-used variables and large structures live in main memory. Moving less-used values out of registers into memory is called **spilling**. Dedicated **load** instructions copy data from memory into a register, and **store** instructions copy data from a register back to memory. Because only load and store touch memory while arithmetic uses registers, MIPS is a **load/store architecture**.

{{fig:l4-reg-vs-mem}} separates the fast register file inside the processor from the large main memory array outside it.

:::diagram l4-reg-vs-mem
MIPS load and store architecture: arithmetic runs only on the 32 fast registers, while load and store instructions transfer words between registers and memory.
:::

:::explain
This figure contrasts the central processing unit (CPU) on the left with main memory on the right. Inside the dashed blue CPU box, green shades the 32-entry register file. Blue shades the arithmetic logic unit (ALU) that runs `add` and `sub`. Follow the two short arrows between the ALU and the register file: arithmetic reads two register sources and writes one register result. Now follow the two long arrows crossing to the amber main memory box on the right. Amber `lw` moves a word from memory into a register, while violet `sw` moves a word from a register to memory. Check whether any arrow connects the ALU directly to main memory, and explain what that means for computing on an array element.
:::

### The 32 MIPS Registers {slides:L4-9} {#l4-mips-registers}

To help compilers and programmers share registers cleanly across procedures, MIPS assigns each register both a number (`$0` to `$31`) and a conventional name. [Slide 9](#slide:L4-9) lists the register set, shown in the **MIPS register conventions table**:

| Name | Register number | Usage |
| :- | :-: | :- |
| `$zero` | `0` | Hard-wired constant value `0` |
| `$at` | `1` | Reserved for the assembler |
| `$v0` to `$v1` | `2` to `3` | Values for results and expression evaluation |
| `$a0` to `$a3` | `4` to `7` | Arguments passed to a procedure |
| `$t0` to `$t7` | `8` to `15` | Temporaries (not preserved across calls) |
| `$s0` to `$s7` | `16` to `23` | Saved variables (preserved across calls) |
| `$t8` to `$t9` | `24` to `25` | More temporaries |
| `$k0` to `$k1` | `26` to `27` | Reserved for the operating system |
| `$gp` | `28` | Global pointer |
| `$sp` | `29` | Stack pointer |
| `$fp` | `30` | Frame pointer |
| `$ra` | `31` | Return address |

Notice three special entries on [Slide 9](#slide:L4-9). Register `$zero` (`$0`) always reads as `0` and cannot be overwritten. Register `$at` (`$1`) is reserved for the assembler, while `$k0` (`$26`) and `$k1` (`$27`) are reserved for the operating system.

:::question Translating a nested C expression to MIPS arithmetic {#l4-q-c-arith}
Translate the C statement `x = (a + b) - (c - d);` into MIPS assembly using only `add` and `sub`. Map `x` to `$s0`, `a` to `$s1`, `b` to `$s2`, `c` to `$s3`, and `d` to `$s4`. Temporaries `$t0` and `$t1` are available.
:::

:::solution
**Given.** C statement `x = (a + b) - (c - d);` with `x` in `$s0`, `a` in `$s1`, `b` in `$s2`, `c` in `$s3`, `d` in `$s4`, and temporaries `$t0`, `$t1`.

**Find.** A MIPS assembly sequence using `add` and `sub` that computes `x` without overwriting `a`, `b`, `c`, or `d`.

**Method.** Evaluate each parenthesized sub-expression into its own temporary register, then subtract the second temporary from the first into `$s0`.

1. **Compute `a + b` into `$t0`.** Write `add $t0, $s1, $s2`, giving `$t0` $= a + b$.
2. **Compute `c - d` into `$t1`.** Put `c` (`$s3`) first and `d` (`$s4`) second: `sub $t1, $s3, $s4`, giving `$t1` $= c - d$.
3. **Subtract `$t1` from `$t0` into `x` (`$s0`).** Write `sub $s0, $t0, $t1`, giving `$s0` $= (a + b) - (c - d)$.

**Check.** Test with concrete values $a = 10$, $b = 4$, $c = 9$, and $d = 2$.
- C expression: $(10 + 4) - (9 - 2) = 14 - 7 = 7$.
- Step 1: `$t0` $= 10 + 4 = 14$.
- Step 2: `$t1` $= 9 - 2 = 7$.
- Step 3: `$s0` $= 14 - 7 = 7$.

Both routes produce $7$, and none of `$s1` through `$s4` was modified.

**Answer.** The MIPS sequence is **`add $t0, $s1, $s2`**, **`sub $t1, $s3, $s4`**, **`sub $s0, $t0, $t1`**.
:::

:::question Why MIPS keeps a fixed 32-register load/store design {#l4-q-reg-count-tradeoff}
A designer proposes replacing the 32-register file in MIPS with 256 registers so fewer variables spill to memory. Using Design Principles 1 and 2 from Slides 6 and 7, state one hardware cost of 256 registers. Also explain why MIPS keeps arithmetic operands in registers rather than memory.
:::

:::solution
**Answer.** Expanding to 256 registers increases chip area and signal travel distance, lengthening the clock cycle (violating Design Principle 2: smaller is faster). It also grows every register field from 5 bits to 8 bits. Keeping arithmetic operands in registers avoids slow memory accesses and keeps arithmetic hardware regular.

**Why.**

1. With 256 registers, selecting one register requires 8 bits instead of 5, because $2^8 = 256$.
2. A register file eight times larger takes more area on the chip, so electrical signals travel farther per access and raise the clock cycle time.
3. Main memory is much larger and slower than registers. Reading arithmetic operands directly from memory would slow every `add` or `sub` and require complex variable-length addressing hardware (against Design Principle 1).

**Common wrong answer.** "More registers always make a processor faster because spilling disappears." Spilling drops, yet the slower register access can stretch the clock cycle for *every* instruction, hurting total execution time even when spills were rare.
:::

## Memory Organization, Load and Store, and Array Translation {slides:L4-10} {#l4-memory-load-store}

When a program processes an array of integers, those integers live in main memory rather than in the 32 registers. To load or store any array element, we must know how memory numbers its locations.

### Byte Addressing, Words, and Alignment {slides:L4-10} {#l4-memory-organization}

[Slide 10](#slide:L4-10) models main memory as one large single-dimension array. A **memory address** is simply an index into that array. MIPS uses **byte addressing**: each index points to one 8-bit **byte**, and consecutive addresses (`0`, `1`, `2`, `3`, ...) step one byte at a time.

{slides:L4-11}

Most integers and instructions are larger than a single byte. [Slide 11](#slide:L4-11) defines a MIPS **word** as 32 bits, or 4 bytes, matching the exact width of every MIPS register. Because a 32-bit address can index $2^{32}$ distinct bytes (addresses $0$ to $2^{32} - 1$), memory holds:

$$\text{number of words} = \frac{2^{32}\text{ bytes}}{4\text{ bytes/word}} = \frac{2^{32}}{2^2} = 2^{30}\text{ words}.$$

In MIPS, words must be **aligned**: every word starts at a byte address that is a multiple of 4 (`0`, `4`, `8`, `12`, ..., $2^{32} - 4$). [Slide 11](#slide:L4-11) asks a classic exam question: what are the least 2 significant bits of a word address? Because every multiple of 4 has no remainder when divided by 4, bits 1 and 0 of every valid word address are always **`00`**. Note that this lecture deck does not cover big-endian versus little-endian byte ordering inside a word.

{{fig:l4-byte-word-mem}} places the byte-addressed view beside the word-aligned view so you can see how groups of four bytes form 32-bit words.

:::diagram l4-byte-word-mem
Byte-addressed memory beside word-aligned 32-bit words, showing why every word address is a multiple of 4 and ends in binary 00.
:::

:::explain
This figure places individual 8-bit bytes on the left beside 32-bit aligned words in the middle and a single register on the right. Blue cells on the left show byte addresses 0 through 7, each holding 8 bits. Follow the amber bracket: bytes 0 to 3 form the amber word at address 0. Follow the violet bracket: bytes 4 to 7 form the violet word at address 4. To the left of each word box, read the binary ending (`...0000`, `...0100`, `...1000`, `...1100`). Green on the right links one 32-bit word to one 32-bit MIPS register. Look at the four binary endings in the middle column and verify which two rightmost bits never change.
:::

### Load Word and Store Word {slides:L4-12} {#l4-load-store}

To read or write a 32-bit word in memory, MIPS provides **load word** (`lw`) and **store word** (`sw`). Both compute a memory address by adding a constant byte offset to a **base register** holding the array's starting address. Because each word occupies 4 bytes, element `A[k]` of a 32-bit integer array sits at byte offset $4 \times k$ from the base of `A`.

[Slide 12](#slide:L4-12) warns about one easy slip: `lw` writes its destination register **first**, whereas `sw` writes its memory destination **last**:

- `lw $t0, 32($s3)` reads the word at byte address `$s3 + 32` and puts it into `$t0`.
- `sw $t0, 32($s3)` takes the word in `$t0` and writes it to byte address `$s3 + 32`.

:::steps Translating a C array assignment to MIPS load, arithmetic, and store {#l4-array-steps}
Applies to 32-bit integer arrays where the array base address sits in a register and the index is a known constant $k$.

1. **Convert every array index $k$ to a byte offset.** Multiply by 4 bytes per word: $\text{offset} = 4 \times k$.
2. **Load every needed array element into a temporary register.** Write `lw temp, offset(base)` for each element read on the right-hand side.
3. **Perform the arithmetic in registers only.** Run `add` or `sub` on the loaded temporaries and scalar variable registers.
4. **Store the result back to memory if the left-hand side is an array element.** Write `sw result, offset(base)`, keeping the memory destination last.
:::

[Slide 12](#slide:L4-12) walks through `A[8] = h + A[8];`, where `h` is in `$s2` and the base address of `A` is in `$s3`:

1. **Compute the byte offset for `A[8]`.** Since each word is 4 bytes, $\text{offset} = 4 \times 8 = 32$ bytes.
2. **Load `A[8]` into `$t0`.** Write `lw $t0, 32($s3)`.
3. **Add `h` (`$s2`) and `A[8]` (`$t0`).** Write `add $t0, $s2, $t0`.
4. **Store the sum back into `A[8]`.** Write `sw $t0, 32($s3)`.

### Worked Translation: Swapping Two Array Elements {slides:L4-13} {#l4-swap-example}

What if the array index is a variable `k` rather than a constant like `8`? Then the byte offset $4 \times k$ cannot be written directly inside `lw`; the program must compute the element's address at runtime.

[Slide 13](#slide:L4-13) translates the C procedure `swap(int v[], int k)` that exchanges `v[k]` and `v[k + 1]`. Register `$4` (`$a0`) holds the base address of `v[]`, and register `$5` (`$a1`) holds `k`:

```c
swap(int v[], int k) {
    int temp;
    temp   = v[k];
    v[k]   = v[k+1];
    v[k+1] = temp;
}
```

[Slide 13](#slide:L4-13) gives this seven-instruction MIPS listing:

```text
swap:
    muli $2,  $5,  4       # $2  = k * 4 (byte offset of v[k])
    add  $2,  $4,  $2      # $2  = base(v) + 4*k = address of v[k]
    lw   $15, 0($2)        # $15 = v[k]   (temp)
    lw   $16, 4($2)        # $16 = v[k+1] (next word, 4 bytes higher)
    sw   $16, 0($2)        # v[k]   = $16
    sw   $15, 4($2)        # v[k+1] = $15
    jr   $31               # return to caller using return address $31 ($ra)
```

Notice two slide notes on this early example. First, standard MIPS does not have a `muli` instruction; real MIPS multiplies `$5` by 4 using a left shift `sll $2, $5, 2` (taught later in this chapter). Second, register `$16` is `$s0`, which a full calling convention would save and restore. [Slide 13](#slide:L4-13) uses `$15` and `$16` directly before calling conventions are introduced. Also note that `jr $31` returns to the caller using the return address in `$ra` (`$31`), covered in [Procedure Call and Return Instructions](#l4-procedure-calls).

Trace `swap` on concrete values to check every line. Let `$4` $= 1000$ hold the base of `v[]` and `$5` $= 3$ hold `k`. Suppose `v[3]` $= 42$ sits at byte address `1012` and `v[4]` $= 99$ sits at byte address `1016`:

- `muli $2, $5, 4`: `$2` $= 3 \times 4 = 12$.
- `add $2, $4, $2`: `$2` $= 1000 + 12 = 1012$ (address of `v[3]`).
- `lw $15, 0($2)`: reads memory address $1012 + 0 = 1012$, so `$15` $= 42$.
- `lw $16, 4($2)`: reads memory address $1012 + 4 = 1016$, so `$16` $= 99$.
- `sw $16, 0($2)`: writes `99` to address `1012`, so `v[3]` becomes `99`.
- `sw $15, 4($2)`: writes `42` to address `1016`, so `v[4]` becomes `42`.

After `jr $31`, `v[3]` holds `99` and `v[4]` holds `42`, swapping the two words cleanly.

:::question Translating a two-array C statement to MIPS {#l4-q-c-array-translate}
Translate the C statement `B[12] = A[5] - g;` into MIPS assembly. Arrays `A` and `B` hold 32-bit integers with base addresses in `$s1` and `$s2`. Scalar `g` sits in `$s3`, and `$t0` is a temporary.
:::

:::solution
**Given.** C statement `B[12] = A[5] - g;` with base of `A` in `$s1`, base of `B` in `$s2`, `g` in `$s3`, and temporary `$t0`.

**Find.** A MIPS assembly sequence implementing `B[12] = A[5] - g;`.

**Method.** Multiply each word index by 4 to get byte offsets, load `A[5]` into `$t0`, subtract `g` in registers, and store into `B[12]`.

1. **Compute the byte offsets.**
   - For `A[5]`: $5 \times 4 = 20$ bytes.
   - For `B[12]`: $12 \times 4 = 48$ bytes.
2. **Load `A[5]` into `$t0`.** Write `lw $t0, 20($s1)`.
3. **Subtract `g` (`$s3`) from `A[5]` (`$t0`).** Write `sub $t0, $t0, $s3`, leaving `A[5] - g` in `$t0`.
4. **Store `$t0` into `B[12]`.** Write `sw $t0, 48($s2)` with the memory destination last.

**Check.** Let base of `A` be `2000`, base of `B` be `4000`, `A[5]` (at `2020`) $= 35$, and `g` $= 11$.
- C code: `B[12]` $= 35 - 11 = 24$, stored at byte address $4000 + 48 = 4048$.
- MIPS `lw` and `sub`: `lw` reads address $2000 + 20 = 2020$ (`$t0` $= 35$), and `sub` gives `$t0` $= 35 - 11 = 24$.
- MIPS `sw`: writes `24` to address $4000 + 48 = 4048$.

Both routes write `24` to `B[12]` at address `4048`.

**Answer.** The MIPS sequence is **`lw $t0, 20($s1)`**, **`sub $t0, $t0, $s3`**, **`sw $t0, 48($s2)`**.
:::

:::question Tracing memory accesses and checking word alignment {#l4-q-word-align-trace}
A byte-addressed MIPS memory starts at `$s0 = 0x1000 0000` and holds these words: `0x1000 0000` holds `12`, `0x1000 0004` holds `7`, and `0x1000 0008` holds `25`.
1. Trace the three instructions below and give the final value at `0x1000 0008`:
   `lw $t0, 0($s0)`, `lw $t1, 4($s0)`, `add $t2, $t0, $t1`, `sw $t2, 8($s0)`.
2. Explain why `lw $t3, 6($s0)` is not a valid aligned word access in MIPS.
:::

:::solution
**Given.** Base register `$s0 = 0x1000 0000`; memory words `12` at `0x1000 0000`, `7` at `0x1000 0004`, and `25` at `0x1000 0008`.

**Find.** (1) The final value stored at `0x1000 0008` after the four instructions; (2) why `lw $t3, 6($s0)` breaks word alignment.

**Method.** Compute each effective byte address as `$s0 + offset`, update registers and memory in order, and test whether address `0x1000 0006` ends in binary `00`.

1. **Trace the four instructions step by step.**
   - `lw $t0, 0($s0)`: address is `0x1000 0000` $+ 0 =$ `0x1000 0000`, so `$t0` $= 12$.
   - `lw $t1, 4($s0)`: address is `0x1000 0000` $+ 4 =$ `0x1000 0004`, so `$t1` $= 7$.
   - `add $t2, $t0, $t1`: `$t2` $= 12 + 7 = 19$.
   - `sw $t2, 8($s0)`: address is `0x1000 0000` $+ 8 =$ `0x1000 0008`, overwriting `25` with **`19`**.
2. **Test word alignment for `lw $t3, 6($s0)`.**
   - Effective byte address: `0x1000 0000` $+ 6 =$ `0x1000 0006`.
   - The last hex digit `6` is binary `0110`, whose least 2 significant bits are `10`, not `00`.
   - Equivalently, $6$ is not a multiple of 4 ($6 = 4 \times 1 + 2$), so the address starts halfway inside the word at `0x1000 0004` and violates MIPS word alignment.

**Check.** Re-check the sum $12 + 7 = 19$ and verify that offsets `0`, `4`, and `8` are multiples of 4 (`00` endings), while `6` has remainder $2$ modulo $4$.

**Answer.** (1) Memory address `0x1000 0008` holds **`19`**. (2) **`0x1000 0006` is misaligned**, because it is not a multiple of 4 (its least 2 bits are `10`).
:::

## R-Type and I-Type Instruction Encoding {slides:L4-14} {#l4-instruction-encoding}

A processor cannot read assembly names such as `add` or register names such as `$t0`. Its circuits read only binary 0s and 1s. So each assembly instruction becomes a fixed pattern of bits called a **machine instruction**.

:::keyidea Fixed-width instruction formats {#l4-encoding-keyidea}
Every MIPS instruction is 32 bits long, the same width as a register and a data word. Keeping one fixed width lets hardware fetch every instruction in a single 4-byte read (a detail added here from later hardware lectures). Instead of a separate layout for every operation, MIPS splits those 32 bits into fixed groups of bits called **fields**.
:::

Think of it like this: a machine instruction is a paper form with fixed boxes. There are no printed labels on the bits, so the box a number sits in tells the hardware what it means. Hardware identifies each of the 32 registers by its 5-bit register number from the MIPS register conventions table (for instance, `$t0` $= 8$, `$s1` $= 17$, `$s2` $= 18$).

### The R-Type Format {#l4-r-type-format}

An arithmetic instruction such as `add $t0, $s1, $s2` reads two source registers and writes one destination register. Three 5-bit register numbers take $3 \times 5 = 15$ bits, leaving $32 - 15 = 17$ bits to identify the operation and any extra details.

[Slide 14](#slide:L4-14) defines the **R-type** format ("R" for aRithmetic) to hold these instructions. It divides the 32 bits into six fields whose widths sum to $6 + 5 + 5 + 5 + 5 + 6 = 32$ bits. Taking `add $t0, $s1, $s2` as a concrete case fills the six fields:

| Field | Width | Role | Value for `add $t0, $s1, $s2` |
| :- | :-: | :- | :- |
| `op` | 6 bits | Basic operation code (**opcode**); `0` marks register arithmetic | `000000` ($0$) |
| `rs` | 5 bits | Register source: first register read (`$s1`) | `10001` ($16 + 1 = 17$) |
| `rt` | 5 bits | Register target: second register read (`$s2`) | `10010` ($16 + 2 = 18$) |
| `rd` | 5 bits | Register destination: where the result goes (`$t0`) | `01000` ($8$) |
| `shamt` | 5 bits | **Shift amount**: how many bit positions to shift (`0` for `add`) | `00000` ($0$) |
| `funct` | 6 bits | **Function field**: picks the exact R-type operation (`32` for `add`) | `100000` ($2^5 = 32$) |

Why use two fields (`op` and `funct`) to name one operation? Six bits of `op` can name at most $2^6 = 64$ basic operations. Those same 6 bits must also name `lw`, `sw`, branches, and jumps. To leave room for all of them, MIPS gives register arithmetic `op` $= 0$. Then `funct` has room for up to 64 variants of its own, such as `32` for `add`. (This design reason is added here beyond the slide.) Meanwhile, `shamt` tells shift instructions (taught later in this chapter) how far to slide a register's bits left or right. For `add`, no bits slide, so `shamt` is `0`.

Joining the six fields from left to right gives `000000 10001 10010 01000 00000 100000`. Here is a catch that trips many students. Assembly writes the destination first (`add rd, rs, rt`), while the machine instruction puts both sources first (`rs`, then `rt`) and `rd` third.

### Encoding an R-Type Instruction to Binary and Hex {slides:L4-15} {#l4-encode-r-type}

A 32-bit row of binary digits is hard to read without making a slip, so programmers write machine instructions in **hexadecimal** (base 16). The prefix `0x` marks a hexadecimal number. Each hex digit holds 4 bits, using `0` to `9` for zero to nine. Letters `A` to `F` stand for 10 to 15: `A` $= 10$, `B` $= 11$, `C` $= 12$, `D` $= 13$, `E` $= 14$, `F` $= 15$. We put a space after four hex digits (such as `0x1234 5678`) to make eight digits easier to read; the slides print all eight together.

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

{{fig:l4-r-encoding-bits}} places that joined 32-bit row above a preview of the eight 4-bit nibbles we compute in Step 4.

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

To check any R-type or I-type hex encoding independently, split the 32-bit row at the nibble border between bit 16 and bit 15. Each 16-bit half holds whole fields and whole hex digits, so both routes must produce the same decimal value. Each bit place to the left doubles a value. So a field starting $k$ bits above the bottom of its half counts $2^k$ times, giving the **16-bit check weight table**:

| Position inside its 16-bit half | Decimal weight |
| :- | :- |
| `opcode` (10 bits above bit 16) | $2^{10} = 1024$ |
| `rs` (5 bits above bit 16) | $2^5 = 32$ |
| `rt` (0 bits above bit 16) | $1$ |
| `rd` (11 bits above bit 0) | $2^{11} = 2048$ |
| `shamt` (6 bits above bit 0) | $2^6 = 64$ |
| `funct` (0 bits above bit 0) | $1$ |
| Four hex digits (left to right) | $16^3 = 4096$; $16^2 = 256$; $16^1 = 16$; $1$ |

**Check.** Value both 16-bit halves of `0x0062 2020` in decimal using the 16-bit check weight table. This check catches a wrong field width, a misread nibble, or a wrong hex digit. It cannot catch `rs` and `rt` swapped in Step 1, because both routes start from the same assignment.

- Upper 16 bits from fields: $0 \times 1024 + 3 \times 32 + 2 \times 1 = 0 + 96 + 2 = 98$.
- Upper 16 bits from `0x0062`: $6 \times 16 + 2 \times 1 = 96 + 2 = 98$.
- Lower 16 bits from fields: $4 \times 2048 + 0 \times 64 + 32 \times 1 = 8192 + 0 + 32 = 8224$.
- Lower 16 bits from `0x2020`: $2 \times 4096 + 2 \times 16 = 8192 + 32 = 8224$.

Both 16-bit halves match.

**Answer.** The binary encoding of `add $4, $3, $2` is **`0000 0000 0110 0010 0010 0000 0010 0000`** and its hexadecimal encoding is **`0x0062 2020`**.

### Why Load and Store Need the I-Type Format {slides:L4-16} {#l4-i-type-format}

Suppose we forced `lw` and `sw` into R-type to keep one uniform layout for every instruction. [Slide 16](#slide:L4-16) calls this the **regularity principle** (Design Principle 1). Because `lw` needs two registers, those take `rs` and `rt`. That leaves only a 5-bit field (`rd` or `shamt`) or 6-bit `funct` for the offset. An **unsigned** binary number holds zero or positive integers only: 5 unsigned bits reach at most $2^5 - 1 = 31$, and 6 unsigned bits reach at most $2^6 - 1 = 63$. In a 20-word array, the 20th word starts at byte $19 \times 4 = 76$, which already overflows both 31 and 63.

Here is the compromise. MIPS gives up having one layout for every instruction so that all instructions stay 32 bits long while offsets get 16 bits. [Slide 16](#slide:L4-16) names this **Design Principle 3: Good design demands a compromise**.

An **immediate** is a constant number stored directly inside the machine instruction itself, instead of in a register or memory. [Slide 16](#slide:L4-16) introduces the **I-type** format ("I" for Immediate) for data transfer instructions, which move data between memory and a register. [Slide 16](#slide:L4-16) labels bits 15 to 0 as `16 bit offset`, while [Slide 17](#slide:L4-17) and [Slide 18](#slide:L4-18) label that same field **Immediate Value**. From here on we call bits 15 to 0 `Immediate Value`.

Look at the concrete example on [Slide 16](#slide:L4-16), `lw $t0, 1002($s2)`, where `$t0` $= 8$, `$s2` $= 18$, and `lw` has `opcode` $= 35 = 32 + 2 + 1$ (`100011` in binary):

| Field | Bits | Width | Role for `lw` | Value for `lw $t0, 1002($s2)` |
| :- | :-: | :-: | :- | :- |
| `opcode` | 31 to 26 | 6 bits | Selects `lw` ($35$) | `100011` |
| `rs` | 25 to 21 | 5 bits | Base register (`$s2` $= 18$) | `10010` ($16 + 2 = 18$) |
| `rt` | 20 to 16 | 5 bits | Destination register (`$t0` $= 8$) | `01000` ($8$) |
| `Immediate Value` | 15 to 0 | 16 bits | Constant byte offset ($1002$) | `0000 0011 1110 1010` |

Because I-type has no `rd` field, the destination register `$t0` goes into `rt`, and the base register `$s2` inside parentheses goes into `rs`. In `0000 0011 1110 1010`, the `1`-bits sit at bits 9, 8, 7, 6, 5, 3, and 1, summing to $512 + 256 + 128 + 64 + 32 + 8 + 2 = 1002$. Joining the four fields gives `100011 10010 01000 0000001111101010` ($6 + 5 + 5 + 16 = 32$ bits).

{{fig:l4-r-vs-i-layout}} aligns R-type directly above I-type so you can compare the two layouts bit for bit.

:::diagram l4-r-vs-i-layout
R-type and I-type 32-bit layouts aligned by bit position, showing shared upper fields and the 16-bit immediate field.
:::

:::explain
This figure places R-type directly above I-type on a shared bit ruler from bit 31 on the left to bit 0 on the right. Read left to right from bit 31 and follow the vertical dashed guides down between the rows. Blue marks operation fields, green marks 5-bit register fields, grey marks `shamt`, and amber marks `Immediate Value`. Locate the dashed guide between bit 16 and bit 15. Check which three fields keep identical positions to its left. Then find which three R-type fields sit above the amber box and what their widths add up to.
:::

Keeping `opcode`, `rs`, and `rt` in fixed positions across bits 31 to 16 lets hardware start reading both registers while decoding the format. This reason comes from the hardware lectures, not from [Slide 16](#slide:L4-16).

### Encoding I-Type Instructions and Signed Immediates {slides:L4-17} {#l4-encode-i-type}

Encoding an I-type instruction works like R-type, with one easier part. Because the border between bits 16 and 15 sits on a nibble border, `Immediate Value` fills the last four hex digits directly. In I-type, only `opcode`, `rs`, and `rt` in bits 31 to 16 cross nibble borders. [Slide 17](#slide:L4-17) uses the same three-row picture for `lw $5, 3000($2)`. Yellow labels point to `$5` (`rt`) and `$2` (`rs`), and a blue label points to `3000` (`Immediate Value`).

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

[Slide 18](#slide:L4-18) shows the exact same three-row picture and labels for `sw $5, 3000($2)`. By the same rule as `lw`, `rs` always holds the base register (`$2`). So `$5` stays in `rt` even though `sw` reads `$5` as its source instead of writing to it. Only `opcode` changes, so we update the top bits from `lw $5, 3000($2)`:

- **Opcode change:** `sw` uses `opcode` $= 43 = 32 + 8 + 2 + 1$ (`101011` in binary) instead of `lw`'s `35` (`100011`), flipping only bit 29 from `0` to `1`.
- **Full 32-bit binary row (grouped in fours, as on [Slide 18](#slide:L4-18)):** `1010 1100 0100 0101 0000 1011 1011 1000`.
- **Hex change:** inside the first orange box, the leftmost nibble rises from `1000` (`8`) to `1010` (`A`). Bits 27 to 0 stay `C45 0BB8`, giving **`0xAC45 0BB8`** (`0xAC450BB8` on [Slide 18](#slide:L4-18)).
- **Check (upper 16 bits from fields):** $43 \times 1024 + 2 \times 32 + 5 \times 1 = 44032 + 64 + 5 = 44101$.
- **Check (upper 16 bits from `0xAC45`):** $10 \times 4096 + 12 \times 256 + 4 \times 16 + 5 \times 1 = 40960 + 3072 + 64 + 5 = 44101$.

Now imagine a program uses base register `$s1` and needs the word 4 bytes *below* it, written `lw $t0, -4($s1)`. Unsigned bits cannot store $-4$. A **signed** binary number can also be negative; its top bit tells the sign. The slide does not say how negative values are stored. We add **two's complement** here, the standard way to store negative integers where the top bit carries negative weight ($-32768$ in 16 bits). [Arithmetic for Computers](#l7-arithmetic-for-computers) covers it in full.

Work through $-4$ in 16 bits to see how it works. Sixteen bits give $2^{16} = 65536$ patterns, and all sixteen `1`-bits (`1111 1111 1111 1111`) equal $2^{16} - 1 = 65535$. Call the positive size of a negative number its **magnitude** $m$, so $-4$ has $m = 4$:

1. **Write $+4$ in 16 bits:** `0000 0000 0000 0100`.
2. **Invert every bit (`0` to `1`, `1` to `0`):** `1111 1111 1111 1011`. Each bit $b$ becomes $1 - b$, so the value becomes $65535 - 4 = 65531$.
3. **Add 1 to reach $2^{16} - 4$:** $65531 + 1 = 65532$, which in binary is `1111 1111 1111 1100` (`0xFFFC`).
4. **Why `0xFFFC` equals $-4$ by bit weights:** bit 15 carries weight $-2^{15} = -32768$ instead of $+32768$. Bits 14 to 0 sum to $65532 - 32768 = 32764$, so the total is $-32768 + 32764 = -4$.
5. **Decode `0xFFFC` back to $-4$:** bit 15 is `1`, which marks a negative value. Invert all 16 bits to get `0000 0000 0000 0011` ($3$), add 1 to get `0000 0000 0000 0100` ($4$), and attach the minus sign to get $-4$ (also $65532 - 65536 = -4$).

So for `lw $t0, -4($s1)`, `Immediate Value` is `1111 1111 1111 1100`, making the last four hex digits `FFFC`. [Slide 18](#slide:L4-18) states the signedness rule in one line: **The immediate value is signed**. Because bit 15 carries weight $-32768$ while bits 14 to 0 reach $2^{15} - 1 = 32767$, the 16-bit `Immediate Value` covers $-32768$ through $+32767$.

### General Procedure for Encoding R-Type and I-Type {#l4-encode-procedure}

In an exam, you get one assembly instruction and must produce its eight hexadecimal digits.

:::steps Encoding a MIPS R-type or I-type instruction {#l4-encode-steps}
Applies to three-register R-type arithmetic instructions and I-type `lw` or `sw` instructions.

1. **Identify the format and 6-bit `opcode`.**
   - *R-type (`add`, `sub`, and other register arithmetic):* set `opcode` to `000000` ($0$).
   - *I-type data transfer (`lw` or `sw`):* write the non-zero 6-bit `opcode` (`100011` $= 35$ for `lw`, `101011` $= 43$ for `sw`).
2. **Convert each register operand to 5-bit binary (padded with leading zeros) and place it in its field.**
   - *R-type (such as `add rd, rs, rt`):* place the second written register in `rs`, the third in `rt`, and the destination register in `rd`.
   - *I-type (`lw`/`sw rt, offset(rs)`):* place the base register inside parentheses in `rs` and the register before the comma in `rt`.
3. **Fill the remaining lower fields.**
   - *R-type, bits 10 to 0:* set 5-bit `shamt` to `00000` because no bits slide. Put the instruction's 6-bit code from the problem data (such as `32` for `add`) in `funct`.
   - *I-type, non-negative `Immediate Value` ($0$ to $+32767$):* write the offset directly in 16-bit unsigned binary; bit 15 is `0`.
   - *I-type, negative `Immediate Value` ($-32768$ to $-1$):* write magnitude $m$ in 16 bits, invert every bit to get $65535 - m$, and add 1 to get $65536 - m$. Bit 15 is `1`.
4. **Join the fields into 32 bits and cut in fours.** Join bits 31 down to 0, then slice left to right into eight 4-bit nibbles.
5. **Convert each 4-bit nibble to hexadecimal.** Replace each nibble with its hex digit (`0` to `9`, `A` to `F`) and prefix the result with `0x`.
:::

:::pitfall Three encoding mistakes to avoid {#l4-encoding-pitfalls}
- **Putting R-type registers in assembly order.** Assembly writes `rd` first. Copying operands straight into `rs`, `rt`, and `rd` on `add $6, $3, $1` puts `$6` in `rs`, `$3` in `rt`, and `$1` in `rd`. That encodes `add $1, $6, $3` instead of `add $6, $3, $1` (where `rs` $= 3$, `rt` $= 1$, `rd` $= 6$).
- **Converting fields straight to hexadecimal without regrouping.** On `add $7, $5, $1`, the six decimal fields are `0, 5, 1, 7, 0, 32`. Writing hex per field gives seven digits (`0517020`) and wrong bits. Joining all 32 bits (`000000 00101 00001 00111 00000 100000`) gives `0x00A1 3820`, where `rs` and `rt` share nibble `1010` (`A`).
- **Swapping `rs` and `rt` in `lw` or `sw`.** Assembly writes `rt` before `rs`, so on `lw $4, 16($9)` copying `$4` into `rs` and `$9` into `rt` produces `lw $9, 16($4)`. Always put the base register inside parentheses into `rs`.
:::

### Decoding a Machine Instruction Back to Assembly {#l4-decode-instruction}

In a listing of memory contents, a stored machine instruction appears as a 32-bit binary row, usually shown as eight hexadecimal digits. Decoding is not drawn on the slides. It is the same bit layout read backwards, added here so you can turn machine instructions back into assembly. Because `opcode` sits in bits 31 to 26 for both formats, reading those top six bits first picks the layout for bits 25 to 0.

Try a tiny machine instruction first: `0x8C22 0008`. Expanding each hex digit to four bits gives `1000 1100 0010 0010 0000 0000 0000 1000`. The top six bits are `100011` ($32 + 2 + 1 = 35$), which is the I-type opcode for `lw`. Slicing bits 25 to 0 by the I-type layout gives `rs` $= \texttt{00001} = 1$ (`$1`), `rt` $= \texttt{00010} = 2$ (`$2`), and `Immediate Value` $= \texttt{0000 0000 0000 1000}$. Because bit 15 is `0`, `Immediate Value` is non-negative and equals $8$. Writing `lw` in `rt, offset(rs)` order gives `lw $2, 8($1)`. Easy, right?

:::steps Decoding a 32-bit hexadecimal machine instruction to MIPS assembly {#l4-decode-steps}
Covers three-register R-type arithmetic and I-type `lw` or `sw` machine instructions (other I-type opcodes and J-type jumps come later in this chapter).

1. **Expand every hexadecimal digit to four binary bits.** Write all 32 bits from bit 31 on the left to bit 0 on the right.
2. **Read `opcode` (bits 31 to 26) to pick the format.**
   - *`opcode` is `000000` ($0$):* the instruction is **R-type**. Slice bits 25 to 0 into `rs` (5), `rt` (5), `rd` (5), `shamt` (5), and `funct` (6).
   - *`opcode` is `100011` ($35$, `lw`) or `101011` ($43$, `sw`):* the instruction is **I-type**. Slice bits 25 to 0 into `rs` (5), `rt` (5), and `Immediate Value` (16).
3. **Convert each field to decimal (and signed decimal for an I-type `Immediate Value`).**
   - *R-type:* convert `rs`, `rt`, `rd`, `shamt`, and `funct` as unsigned binary, then identify the instruction name from `funct`.
   - *I-type with bit 15 equal to `0`:* convert the 16-bit `Immediate Value` directly as a non-negative integer.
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
   - Full 32-bit row: `0000 0001 0010 1010 1000 0000 0010 0010`.
2. **Read `opcode` (bits 31 to 26).** The first six bits are `000000` $= \mathbf{0}$ (not `35` or `43`, so not `lw` or `sw`), which identifies an **R-type** instruction.
3. **Slice bits 25 to 0 into the five remaining R-type fields and convert each to decimal.**
   - `rs` (bits 25 to 21): `01001` $= 8 + 1 = \mathbf{9}$ (`$t1`).
   - `rt` (bits 20 to 16): `01010` $= 8 + 2 = \mathbf{10}$ (`$t2`).
   - `rd` (bits 15 to 11): `10000` $= \mathbf{16}$ (`$s0`).
   - `shamt` (bits 10 to 6): `00000` $= \mathbf{0}$.
   - `funct` (bits 5 to 0): `100010` $= 32 + 2 = \mathbf{34}$, which selects `sub` rather than `add` (`32`).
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

:::pitfall Decoding a negative I-type Immediate Value as unsigned {#l4-decode-neg-pitfall}
Every other field in R-type and I-type is unsigned, so bit 15 equal to `1` in `Immediate Value` is easy to miss. For `0xFFF4`, unsigned hex gives $15 \times 4096 + 15 \times 256 + 15 \times 16 + 4 = 61440 + 3840 + 240 + 4 = 65524$ instead of the signed value $65524 - 65536 = -12$.
:::

:::widget mips-encoder preset=l4-15
Try the `add`, `lw`, and `sw` presets from Slides 14 to 18, or type a hex machine instruction to decode. Predict each 4-bit nibble before checking the output.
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
3. **Encode the negative 16-bit `Immediate Value` $-24$ in two's complement.**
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
- `rt` weight (0 bits above bit 16): $1$.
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
   - Full 32-bit row: `1010 1111 1011 0000 1111 1111 1111 1000`.
2. **Read `opcode` (bits 31 to 26).** The top six bits are `101011` $= 32 + 8 + 2 + 1 = \mathbf{43}$ (not `0` for R-type and not `35` for `lw`), which selects the **I-type** instruction `sw`.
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
- `rt` weight (0 bits above bit 16): $1$.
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
A classmate proposes expanding MIPS from 32 registers to 64 registers while keeping every instruction 32 bits wide. Keep `opcode` and `funct` at 6 bits each, and keep `shamt` at 5 bits. Explain what happens to the R-type format and to the signed range of `Immediate Value` in I-type.
:::

:::solution
**Answer.** With 64 registers, the R-type format grows to 35 bits and overflows a 32-bit word by 3 bits. In I-type, the signed `Immediate Value` shrinks from 16 bits to 14 bits, cutting its offset range to one quarter ($-8192$ to $+8191$).

**Why.**

1. Selecting one register out of 64 takes 6 bits instead of 5, because $2^6 = 64$. Every register field in an instruction grows by 1 bit.
2. An R-type instruction holds three register fields (`rs`, `rt`, and `rd`), so its total width becomes $6 + 6 + 6 + 6 + 5 + 6 = 35$ bits. That exceeds a 32-bit word by $35 - 32 = 3$ bits, so R-type cannot fit unless `opcode`, `shamt`, or `funct` gives up 3 bits.
3. An I-type instruction holds two register fields (`rs` and `rt`) plus the 6-bit `opcode`, which takes $6 + 6 + 6 = 18$ bits. That leaves only $32 - 18 = 14$ bits for the signed `Immediate Value`.
4. A 14-bit signed two's complement integer runs from $-2^{13} = -8192$ through $2^{13} - 1 = +8191$, compared with $-32768$ through $+32767$ for 16 bits. That shrinks the offset reach by a factor of $2^2 = 4$, illustrating Design Principle 3 (good design demands a compromise).

**Common wrong answer.** "Doubling from 32 to 64 registers adds only 1 extra bit, so I-type keeps a 15-bit immediate and R-type needs only 33 bits." That forgets that *every* register field grows by 1 bit. I-type has two register fields, so `Immediate Value` loses 2 bits and drops to 14. R-type has three register fields, so its total grows by 3 bits to 35.
:::

## Conditional Branches, Unconditional Jumps, and SPIM {slides:L4-19} {#l4-branches-jumps}

Sequential execution runs one instruction after another at addresses `0`, `4`, `8`, and so on. Real programs need `if` statements and loops that skip or repeat blocks of code based on a test.

### Conditional Branches and PC-Relative Addressing {slides:L4-19} {#l4-conditional-branch}

Decision-making instructions alter **control flow** by changing which instruction executes next. [Slide 19](#slide:L4-19) introduces the two MIPS **conditional branch** instructions, both using the I-type format:

- `beq $t0, $t1, Label` (**branch on equal**, `opcode` $= 4$, binary `000100`): jump to `Label` if `$t0` equals `$t1`; otherwise continue to the next instruction.
- `bne $t0, $t1, Label` (**branch on not equal**, `opcode` $= 5$, binary `000101`): jump to `Label` if `$t0` does not equal `$t1`; otherwise continue.

Take `if (i == j) h = i + j;` with `i` in `$s0`, `j` in `$s1`, and `h` in `$s3`. [Slide 19](#slide:L4-19) tests the *opposite* condition so the body sits right after the branch:

```text
    bne $s0, $s1, Label    # skip the body when i != j
    add $s3, $s0, $s1      # runs only when i == j
Label: ...
```

[Slide 19](#slide:L4-19) also shows `beq $t0, $t1, Label` with a byte displacement of `100` bytes from `PC + 4`. Because each MIPS instruction is 4 bytes wide, the 16-bit field stores $100 / 4 = 25$ words (`0000 0000 0001 1001`), giving `000100 01000 01001 0000000000011001` (`0x1109 0019`).

{slides:L4-20}

Why not store the full target address inside the branch instruction? [Slide 20](#slide:L4-20) points out the size limit: a 16-bit field is far too small to reach across a $2^{32}$-byte address space. The **program counter** (**PC**) is the special register holding the byte address of the current instruction. Just as `lw` adds its offset to a base register, a branch adds its offset to `PC`. This scheme is **PC-relative addressing**. It works well because of the **principle of locality**: most branches (such as loops and `if` statements) jump to instructions close to the current `PC`.

{slides:L4-21}

[Slide 21](#slide:L4-21) extends that reach by a factor of 4. Because every MIPS instruction is one aligned 4-byte word, the branch field counts **words** instead of bytes. Hardware multiplies the signed offset by 4. Furthermore, hardware increments `PC` early in the execution cycle to `PC + 4` (pointing to the next sequential instruction). That yields the exact MIPS branch equations:

$$\text{branch destination address} = (\text{PC} + 4) + (4 \times \text{offset})$$

$$\text{offset} = \frac{\text{branch destination address} - \text{PC} - 4}{4}.$$

{slides:L4-22}

[Slide 22](#slide:L4-22) illustrates this with `beq $0, $9, 40`, where `40` is the byte distance past `PC + 4`. Dividing by 4 gives a signed word offset of $40 / 4 = 10$ (`0000 0000 0000 1010`). Filling the I-type fields gives `opcode` $= 4$ (`000100`), `rs` $= 0$ (`00000`), `rt` $= 9$ (`01001`), and `Immediate Value` $= 10$ (`0000 0000 0000 1010`), which groups into `0001 0000 0000 1001 0000 0000 0000 1010`, or **`0x1009 000A`**.

{{fig:l4-branch-target}} traces how hardware combines `PC + 4` with `4 * offset` for `beq $0, $9, 40`.

:::diagram l4-branch-target
PC-relative branch target calculation: the signed 16-bit word offset is multiplied by 4 and added to PC + 4, illustrated with the Slide 22 beq encoding.
:::

:::explain
This figure traces the branch address calculation for `beq $0, $9, 40` (`0x1009 000A`) from top to bottom. The top strip splits the I-type instruction into blue `opcode` (`4`), green registers (`rs = $0`, `rt = $9`), and the amber 16-bit word offset (`10`). On the middle left, blue `PC` steps right into the grey `PC + 4` box. On the middle right, follow the amber arrow down into the amber multiply-by-4 box that scales word offset `10` into `40` bytes. Both paths meet at the green plus circle and produce the green target formula at the bottom. Check what happens to the bottom address if the amber word offset changes from `+10` to `-1`.
:::

:::steps Computing a branch offset or branch target address {#l4-branch-steps}
Applies to I-type conditional branches (`beq` with `opcode` $= 4$ and `bne` with `opcode` $= 5$).

1. **Always start from `PC + 4`, not `PC`.** Add 4 bytes to the byte address of the branch instruction itself.
2. **To encode a branch to a known target address:**
   - Subtract `PC + 4` from the target byte address to get the signed byte distance.
   - Divide that byte distance by 4 to get the signed 16-bit word `offset` (negative for backward branches, encoded in two's complement).
   - Place `opcode`, `rs`, `rt`, and `offset` into the I-type layout (`beq`/`bne` list `rs` first and `rt` second).
3. **To decode a branch's target address from machine code:**
   - Read the signed 16-bit `offset` from bits 15 to 0.
   - Multiply `offset` by 4 to get signed bytes, and add to `PC + 4`.
:::

### Unconditional Jumps and J-Type Addressing {slides:L4-23} {#l4-unconditional-jump}

An `if`/`else` statement needs to skip the `else` block unconditionally once the `if` body finishes. [Slide 23](#slide:L4-23) introduces the unconditional **jump** instruction `j Label` and translates `if (i != j) h = i + j; else h = i - j;` (`h` in `$s3`, `i` in `$s4`, `j` in `$s5`):

```text
        beq $s4, $s5, Lab1     # if i == j, jump to the else block
        add $s3, $s4, $s5      # h = i + j
        j   Lab2               # skip the else block
Lab1:   sub $s3, $s4, $s5      # h = i - j
Lab2:   ...
```

Unlike `beq` and `bne`, `j` needs no register operands at all. [Slide 23](#slide:L4-23) defines the **J-type** format ("J" for Jump), which keeps only two fields. Bits 31 to 26 hold the 6-bit `opcode` (`000010` $= 2$ for `j`), and bits 25 to 0 hold a 26-bit word address, totaling $6 + 26 = 32$ bits. Like branches, jump addresses are word-aligned: for `j Label` at byte address `100`, [Slide 23](#slide:L4-23) divides by 4 to store `25` (`00000000000000000000011001`), producing `000010 00000000000000000000011001` (`0x0800 0019`).

{slides:L4-24}

A 26-bit word address expands to 28 byte-address bits once hardware appends two `00` bits on the right (multiplying by 4). Where do the missing top 4 bits of a 32-bit address come from? [Slide 24](#slide:L4-24) gives the **pseudodirect addressing** rule. Instruction `j` replaces the lower 28 bits of `PC` with `A00` (where `A` is the 26-bit address field). It never changes the upper 4 bits of `PC`. In standard MIPS hardware, those upper 4 bits come from `PC + 4`, matching `PC` everywhere except on the last word of a partition.

For example, if `PC` $= \texttt{1011}X$ (where $X$ is 28 bits), `j` replaces `PC` with $\texttt{1011}A\texttt{00}$. Because those 4 upper bits hold $2^4 = 16$ distinct patterns, the $2^{32}$-byte address space splits into 16 partitions of $2^{28}\text{ bytes} = 256$ megabytes (MB) each. Within one partition, every address shares the same upper 4 bits. If a program crosses a 256 MB partition boundary, `j` cannot reach across it. Instead, the program must load the full 32-bit target address into a register and use `jr` (jump register). Therefore, the operating system always tries to load a program inside a single partition.

{{fig:l4-j-type-jump}} diagrams how `j` builds the 32-bit target address from the old `PC` and the 26-bit jump field.

:::diagram l4-j-type-jump
J-type pseudodirect jump addressing: the 26-bit word address is shifted left by 2 bits and joined to the upper 4 bits of PC, keeping jumps inside one 256 MB partition.
:::

:::explain
This figure aligns the J-type instruction at the top, the old 32-bit `PC` in the middle, and the new target `PC` at the bottom. Blue marks the 6-bit `opcode` (`j = 2`) and violet marks the 26-bit word address $A$. Follow the green arrow down on the left. The upper 4 bits (`1011`) pass straight from the old `PC` into bits 31 to 28 of the new `PC`. Follow the violet arrow from $A$ into bits 27 to 2, and notice the amber `00` bits appended at bits 1 and 0 for word alignment. Read the green banner at the bottom. Check how many partitions the upper 4 bits create and which instruction crosses between them.
:::

:::widget mips-encoder preset=l4-22
Try the `beq` and `j` presets from Slides 19, 22, and 23. You can also set a custom `pc` address to see how branch offsets and jump targets encode.
:::

### Simulating MIPS Programs with SPIM {slides:L4-25} {#l4-spim}

Students rarely run MIPS assembly directly on a physical MIPS chip during lab work. [Slide 25](#slide:L4-25) introduces **SPIM** (the simulator named by spelling MIPS backwards), a freely available online tool. SPIM provides five core capabilities:

- Reads MIPS assembly language files and translates them into machine language.
- Executes the resulting machine language instructions.
- Displays the live contents of all registers and main memory.
- Works as a debugger supporting breakpoints and single-stepping.
- Provides basic OS-like services, such as simple input and output.

:::question Computing a backward branch offset and hex encoding {#l4-q-backward-branch}
The instruction `bne $s1, $s2, Loop` sits at byte address `PC = 0x0040 0024`, and label `Loop` is at byte address `0x0040 0010`. Compute the signed 16-bit word offset and the full 8-digit hexadecimal encoding of this instruction. Use `bne` `opcode` $= 5$, `$s1` $= 17$, and `$s2` $= 18$.
:::

:::solution
**Given.** Instruction `bne $s1, $s2, Loop` at `PC = 0x0040 0024`; target `Loop = 0x0040 0010`; `bne` `opcode` $= 5$; `$s1` $= 17$; `$s2` $= 18$.

**Find.** The signed 16-bit word offset and the 8-digit hexadecimal encoding of `bne $s1, $s2, Loop`.

**Method.** Compute `PC + 4` and divide the signed byte distance by 4 to get the negative word offset. Encode that offset in 16-bit two's complement, join all I-type fields, and convert to hex.

1. **Compute `PC + 4` and the signed word offset.**
   - $\text{PC} + 4 = \texttt{0x0040 0024} + 4 = \texttt{0x0040 0028}$.
   - Byte distance from `PC + 4` to `Loop`: $\texttt{0x0040 0010} - \texttt{0x0040 0028} = 16 - 40 = -24$ bytes.
   - Word offset: $\text{offset} = -24 / 4 = \mathbf{-6}$ words.
2. **Encode `opcode`, `rs`, and `rt` in binary.** In `bne rs, rt, offset`, `$s1` is `rs` and `$s2` is `rt`:
   - `opcode` (6 bits, $5 = 4 + 1$): `000101`.
   - `rs` (5 bits, $17 = 16 + 1$): `10001`.
   - `rt` (5 bits, $18 = 16 + 2$): `10010`.
3. **Encode $-6$ in 16-bit two's complement.**
   - Write $+6 = 4 + 2$ in 16 bits: `0000 0000 0000 0110`.
   - Invert every bit: `1111 1111 1111 1001`.
   - Add 1 (binary `1001 + 1 = 1010`): `1111 1111 1111 1010` (`0xFFFA`).
4. **Join the four fields and slice into eight nibbles.**
   - Joined 32-bit row: `000101 10001 10010 1111111111111010`.
   - Grouped in fours: `0001 0110 0011 0010 1111 1111 1111 1010`.
   - Hex digits: `0001` $= 1$, `0110` $= 6$, `0011` $= 3$, `0010` $= 2$, `1111` $= \text{F}$, `1111` $= \text{F}$, `1111` $= \text{F}$, `1010` $= \text{A}$.
   - Encoding: **`0x1632 FFFA`**.

**Check.** Recompute the target from the formula and check both 16-bit halves in decimal:
- Target check: $(\text{PC} + 4) + (4 \times (-6)) = \texttt{0x0040 0028} - 24 = \texttt{0x0040 0010}$ (matches `Loop`).
- Upper 16 bits from fields: $5 \times 1024 + 17 \times 32 + 18 \times 1 = 5120 + 544 + 18 = 5682$.
- Upper 16 bits from `0x1632`: $1 \times 4096 + 6 \times 256 + 3 \times 16 + 2 \times 1 = 4096 + 1536 + 48 + 2 = 5682$.
- Lower 16 bits from `0xFFFA`: $15 \times 4096 + 15 \times 256 + 15 \times 16 + 10 \times 1 = 61440 + 3840 + 240 + 10 = 65530$; signed $65530 - 65536 = -6$.

**Answer.** The signed 16-bit word offset is **$-6$** (`0xFFFA`) and the hexadecimal encoding is **`0x1632 FFFA`**.
:::

:::question Decoding a J-type target and checking the 256 MB partition limit {#l4-q-jump-partition}
A MIPS processor executes the J-type machine instruction `0x0810 0020` located at `PC = 0x2000 0008`.
1. Compute the 32-bit jump target byte address in hexadecimal.
2. Can any `j` instruction at `PC = 0x2000 0008` jump directly to `0x3000 0080`? Explain why or why not, and name the instruction needed instead.
:::

:::solution
**Given.** J-type instruction `0x0810 0020` at `PC = 0x2000 0008`; candidate far address `0x3000 0080`.

**Find.** (1) The 32-bit target address of `0x0810 0020`; (2) whether `j` can reach `0x3000 0080` from `PC = 0x2000 0008`.

**Method.** Extract the 26-bit word address from `0x0810 0020`, append `00`, and attach the upper 4 bits of `PC`. Then compare upper 4 bits for the partition test.

1. **Compute the 32-bit jump target of `0x0810 0020`.**
   - Expand `0x0810 0020` to 32 bits: `0000 1000 0001 0000 0000 0000 0010 0000`.
   - Top 6 bits: `000010` $= 2$, confirming `j`.
   - Lower 26 bits (`A`): `00 0001 0000 0000 0000 0000 100000` (hex `0x010 0020`).
   - Append two `00` bits on the right (multiplying by 4) to form the lower 28 bits: `0000 0100 0000 0000 0000 1000 0000`, which is `040 0080` in hex.
   - Keep the upper 4 bits of `PC = 0x2000 0008`, which are `0010` (hex digit `2`).
   - Combine upper 4 bits and lower 28 bits: **`0x2040 0080`**.
2. **Test whether `j` can reach `0x3000 0080`.**
   - Current `PC = 0x2000 0008` has upper 4 bits `0010` (hex `2`, partition 2).
   - Target `0x3000 0080` has upper 4 bits `0011` (hex `3`, partition 3).
   - Because `j` never changes the upper 4 bits of `PC`, it cannot cross from partition 2 to partition 3.
   - Instead, load the full 32-bit address `0x3000 0080` into a register and jump using **`jr`**.

**Check.** Multiply each non-zero hex digit of `0x010 0020` by 4: $1 \times 4 = 4$ and $2 \times 4 = 8$, giving `0x040 0080`. Prepending `2` gives `0x2040 0080`, whose last hex digit `0` ends in `00`.

**Answer.** (1) The jump target is **`0x2040 0080`**. (2) **No**, because `0x3000 0080` lies in a different 256 MB partition (`0011` versus `0010`). Load the target into a register and use **`jr`**.
:::

## Immediates, Large Constants, Logical, Shift, and Set-Less-Than Instructions {slides:L4-26} {#l4-immediates-logical}

Programs constantly add small numbers like `1` or `4`, pack bit fields, and test whether one integer is smaller than another. This section covers the immediate, shift, bitwise logical, and comparison instructions that handle those jobs.

### Small Constants and Immediate Operands {slides:L4-26} {#l4-immediate-operands}

[Slide 26](#slide:L4-26) notes that small constants make up roughly **50% of operands** in real programs, as in `A = A + 5;`, `B = B + 1;`, or `C = C - 18;`. Two naive ideas fail. Hard-wiring a register for every constant (like `$zero` for `0`) wastes the 32-register budget. Placing every small constant in memory adds a slow `lw` before every arithmetic step.

{slides:L4-27}

MIPS solves this by putting the constant directly inside the instruction as an I-type immediate operand. That gives immediate instructions `addi`, `slti`, `andi`, and `ori` for add, set-less-than, AND, and OR. [Slide 27](#slide:L4-27) states this as **Design Principle 4: Make the common case fast**.

For example, [Slide 27](#slide:L4-27) encodes `addi $sp, $sp, 4` (`$sp = $sp + 4`), using `addi` `opcode` $= 8$ (`001000`) and `$sp` $= 29$ (`11101`):

- Fields: `opcode` $= \texttt{001000}$ ($8$), `rs` $= \texttt{11101}$ ($29$), `rt` $= \texttt{11101}$ ($29$), `Immediate Value` $= \texttt{0000 0000 0000 0100}$ ($4$).
- Joined 32-bit row (grouped in fours): `0010 0011 1011 1101 0000 0000 0000 0100`, which is **`0x23BD 0004`**.
- Check (upper 16 bits): fields $8 \times 1024 + 29 \times 32 + 29 \times 1 = 8192 + 928 + 29 = 9149$; hex `0x23BD` $= 2 \times 4096 + 3 \times 256 + 11 \times 16 + 13 \times 1 = 8192 + 768 + 176 + 13 = 9149$.

Notice also that MIPS does not need a separate `subi` instruction: because `addi` treats its 16-bit immediate as signed, subtracting 18 is simply `addi $s2, $s2, -18`.

:::widget mips-encoder preset=l4-27
Inspect the `addi $sp, $sp, 4` preset from Slide 27, or test a negative immediate such as `addi,s2,s2,-18` to see its two's complement lower half.
:::

### Building 32-Bit Constants with lui and ori {slides:L4-28} {#l4-large-constants}

An I-type `Immediate Value` holds only 16 bits, so a single instruction cannot load an arbitrary 32-bit constant into a register. [Slide 28](#slide:L4-28) loads a 32-bit constant in two instructions:

1. **Load the upper 16 bits with `lui` (load upper immediate).** Writing `lui $t0, upper16` copies `upper16` into bits 31 to 16 of `$t0` and fills bits 15 to 0 with zeros.
2. **Insert the lower 16 bits with `ori` (OR immediate).** Writing `ori $t0, $t0, lower16` zero-extends `lower16` to 32 bits (placing 16 zeros in bits 31 to 16) and performs a bitwise OR with `$t0`. That puts `lower16` into bits 15 to 0 while leaving the upper 16 bits untouched.

[Slide 28](#slide:L4-28) illustrates both steps with the 16-bit binary pattern `1010101010101010` (`0xAAAA`; the slide prints binary directly for readability, while an assembler takes `0xAAAA`):

```text
lui $t0, 0xAAAA        # $t0 = 1010101010101010 0000000000000000
ori $t0, $t0, 0xAAAA   # $t0 = 1010101010101010 1010101010101010
```

{{fig:l4-lui-ori}} shows how `lui` and `ori` fill the two halves of `$t0` step by step.

:::diagram l4-lui-ori
Building a 32-bit constant in two steps: lui loads the upper 16 bits and clears the lower 16 bits, then ori inserts the lower 16 bits without altering the upper half.
:::

:::explain
This figure tracks the 32 bits of `$t0` through `lui` at the top and `ori` below. In Step 1, blue shades the upper 16 bits loaded by `lui` (`0xAAAA`), while grey shades the lower 16 bits filled with zeros. In Step 2, the two aligned bars above the horizontal line show the old `$t0` and the zero-extended amber lower immediate (`0xAAAA`). Below the line, green shows the bitwise OR result holding `0xAAAA AAAA`. Look at the upper 16 bits of the `OR imm` row. Verify why `ori` never changes the blue upper half even when bit 15 of the lower constant is `1`.
:::

{slides:L4-29}

[Slide 29](#slide:L4-29) pauses here to summarize the core instruction set covered so far across all three formats (**Core MIPS instructions checkpoint table**):

| Instruction | Format | Meaning |
| :- | :-: | :- |
| `add $s1, $s2, $s3` | R | `$s1 = $s2 + $s3` |
| `sub $s1, $s2, $s3` | R | `$s1 = $s2 - $s3` |
| `lw $s1, 100($s2)` | I | `$s1 = Memory[$s2 + 100]` |
| `sw $s1, 100($s2)` | I | `Memory[$s2 + 100] = $s1` |
| `bne $s4, $s5, Lab1` | I | Next instruction is at `Lab1` if `$s4 != $s5` |
| `beq $s4, $s5, Lab2` | I | Next instruction is at `Lab2` if `$s4 == $s5` |
| `j Lab3` | J | Next instruction is at `Lab3` |

### Shift and Bitwise Logical Operations {slides:L4-30} {#l4-logical-shift}

Sometimes a program must inspect or change individual bits inside a 32-bit word rather than treating the word as one integer. [Slide 30](#slide:L4-30) lists the seven MIPS logical and shift instructions alongside their C and Java operators:

| Operation | C | Java | MIPS |
| :- | :-: | :-: | :- |
| Shift left | `<<` | `<<` | `sll` |
| Shift right (logical) | `>>` | `>>>` | `srl` |
| Bitwise AND | `&` | `&` | `and`, `andi` |
| Bitwise OR | `\|` | `\|` | `or`, `ori` |
| Bitwise NOT | `~` | `~` | `nor` (with `$zero`) |

Why does MIPS omit a dedicated `not` instruction? Keeping a 3-operand `nor` (NOT-OR) instruction preserves R-type regularity: computing `nor $t0, $t1, $zero` computes $\overline{\texttt{\$t1} \lor 0} = \overline{\texttt{\$t1}}$, giving bitwise NOT with zero extra hardware.

{slides:L4-31}

[Slide 31](#slide:L4-31) explains the two R-type **shift instructions**, which finally use the 5-bit `shamt` field introduced in [The R-Type Format](#l4-r-type-format):

- **Shift left logical (`sll`):** shifts bits left by `shamt` ($i$) places and fills the vacated right bits with `0`. Shifting left by $i$ bits multiplies by $2^i$ (provided no significant `1`-bits shift off the left end).
- **Shift right logical (`srl`):** shifts bits right by `shamt` ($i$) places and fills the vacated left bits with `0`. Shifting right logically by $i$ bits divides by $2^i$ for **unsigned** integers only (for negative signed numbers, filling bit 31 with `0` flips the sign to positive).

{slides:L4-32}

[Slide 32](#slide:L4-32) traces both shifts on `$s0` $= 8_{10}$ (`0000 0000 0000 0000 0000 0000 0000 1000`):

- `sll $t2, $s0, 2` slides the `1` from bit 3 to bit 5 and appends `00` on the right, giving `... 0010 0000` $= 32_{10}$ ($8 \times 2^2 = 32$).
- `srl $t3, $s0, 2` slides the `1` from bit 3 to bit 1 and inserts `00` on the left, giving `... 0000 0010` $= 2_{10}$ ($8 / 2^2 = 2$).

{{fig:l4-shift-bits}} shows the exact bit movement and 0-bit fill for both instructions.

:::diagram l4-shift-bits
Logical shift left and shift right by 2 bits on the lower 8 bits of register s0 holding 8, showing 0-bit fill on the vacated end.
:::

:::explain
This figure shows the lower 8 bits of `$s0` at the top, followed by `sll $t2, $s0, 2` in the middle and `srl $t3, $s0, 2` at the bottom. Blue highlights the original bit pattern of `8`. Green boxes the two `0` bits inserted on the right by `sll`, and violet boxes the two `0` bits inserted on the left by `srl`. Follow the blue arrow above the middle row to see the `1`-bit slide two boxes left from `8` to `32`. Follow the violet arrow above the bottom row to see it slide two boxes right from `8` to `2`. Check why `srl` works for unsigned division by 4 but fails if bit 31 of a negative signed integer was `1`.
:::

{slides:L4-33}

**Bitwise AND** (`and`, `andi`) selects chosen bits from a word and clears all other bits to `0`, an operation called **masking**. A bit in the result is `1` only where both inputs hold `1`. [Slide 33](#slide:L4-33) computes `and $t0, $t1, $t2` using `$t2` $= \texttt{0x0000 0DC0}$ and mask `$t1` $= \texttt{0x0000 3C00}$ (which has `1`s only in bits 13 to 10). Only bits 11 and 10 are `1` in both registers, so `$t0` becomes `0x0000 0C00`.

[Slide 33](#slide:L4-33) highlights a vital immediate rule. In `andi $1, $2, 100`, the 16-bit constant is **zero-extended** (padded with sixteen `0`s on the left) to 32 bits before the bitwise AND. The same zero-extension applies to `ori`, whereas `addi` and `slti` sign-extend their 16-bit constant.

{slides:L4-34}

**Bitwise OR** (`or`, `ori`) sets chosen bits to `1` while leaving all other bits unchanged. A bit in the result is `1` wherever *either* input holds `1`. [Slide 34](#slide:L4-34) runs `or $t0, $t1, $t2` on the same two values (`$t2` $= \texttt{0x0000 0DC0}$ and `$t1` $= \texttt{0x0000 3C00}`), setting bits 13 and 12 to `1` while preserving bits 11 to 0 of `$t2` to yield `0x0000 3DC0`.

{{fig:l4-and-or-mask}} aligns the lower 16 bits of `$t2`, `$t1`, `and $t0`, and `or $t0` so you can compare masking and bit-setting column by column.

:::diagram l4-and-or-mask
Bitwise AND masking and OR bit-setting on the lower 16 bits of registers t2 and t1 from Slides 33 and 34, highlighting bits 13 to 10 where the mask holds 1s.
:::

:::explain
This figure stacks the lower 16 bits of `$t2` and `$t1` above the blue `and` result and green `or` result. The vertical amber band marks bits 13 to 10, the four bit positions where `$t1` holds `1`s. Outside the amber band, every bit of `$t1` is `0`. So the blue `and` row drops to `0`, while the green `or` row copies `$t2` unchanged. Inside the amber band, compare bit 13 and bit 12 across all four rows and check why `and` produces `00` there while `or` produces `11`.
:::

### Set on Less Than and Building Branch-Less-Than {slides:L4-35} {#l4-slt}

MIPS omits a single hardware instruction for "branch if less than" (`blt`). Comparing and branching in one cycle would lengthen the clock period. Instead, [Slide 35](#slide:L4-35) provides **set on less than** (`slt` in R-type and `slti` in I-type). It sets the destination register to `1` if the test is true and `0` otherwise:

- `slt rd, rs, rt`: if (`rs < rt`) set `rd = 1`; else set `rd = 0`.
- `slti rt, rs, constant`: if (`rs < constant`) set `rt = 1`; else set `rt = 0`.

Combining `slt` with `bne` (or `beq`) implements any inequality branch. [Slide 35](#slide:L4-35) synthesizes `blt $s1, $s2, L` in two instructions:

```text
slt $t0, $s1, $s2     # $t0 = 1 if $s1 < $s2, else $t0 = 0
bne $t0, $zero, L     # branch to L when $t0 != 0 (meaning $s1 < $s2)
```

:::question Loading a 32-bit constant with lui and ori instead of addi {#l4-q-lui-ori}
Write a two-instruction MIPS sequence to load the 32-bit constant `0x3C05 80F2` into register `$t1`. Explain what wrong 32-bit value would end up in `$t1` if you mistakenly used `addi $t1, $t1, 0x80F2` for the second instruction instead of `ori`.
:::

:::solution
**Given.** Target 32-bit constant `0x3C05 80F2` to be loaded into `$t1`.

**Find.** The two-instruction `lui`/`ori` sequence, and the wrong value produced if `addi` replaces `ori`.

**Method.** Split `0x3C05 80F2` into its upper and lower 16-bit halves, load them with `lui` then `ori`, and test sign-extension under `addi`.

1. **Split the 32-bit constant into two 16-bit halves.**
   - Upper 16 bits (bits 31 to 16): `0x3C05`.
   - Lower 16 bits (bits 15 to 0): `0x80F2`.
2. **Write the `lui` and `ori` instructions.**
   - `lui $t1, 0x3C05` sets `$t1` $= \texttt{0x3C05 0000}$.
   - `ori $t1, $t1, 0x80F2` zero-extends `0x80F2` to `0x0000 80F2` and ORs it into `$t1`, giving `0x3C05 80F2`.
3. **Compute what happens if `addi` is used instead of `ori`.**
   - The top hex digit of `0x80F2` is `8` (`1000`), so bit 15 is `1`.
   - `addi` sign-extends `0x80F2` to `0xFFFF 80F2`, which is the negative value $33010 - 65536 = -32526$ (since `0x80F2` $= 8 \times 4096 + 15 \times 16 + 2 = 32768 + 240 + 2 = 33010$).
   - Adding `0xFFFF 80F2` to `0x3C05 0000` borrows 1 from the upper half (`0x3C05 - 1 = 0x3C04`), producing **`0x3C04 80F2`** instead of `0x3C05 80F2`.

**Check.** In 32-bit arithmetic, `0x3C05 0000` $+ (-32526) =$ `0x3C05 0000` $- \texttt{0x7F0E} =$ `0x3C04 80F2`, confirming that the upper half drops by `1`. With `ori`, `0x3C05 0000 | 0x0000 80F2 = 0x3C05 80F2`.

**Answer.** Use **`lui $t1, 0x3C05`** followed by **`ori $t1, $t1, 0x80F2`**. Using `addi` sign-extends `0x80F2` as negative (`0xFFFF 80F2`) and produces the wrong value **`0x3C04 80F2`**.
:::

:::question Tracing shift, zero-extended mask, slti, and branch {#l4-q-shift-mask-slt}
Register `$s0` initially holds `0x0000 02B8`. Trace these four MIPS instructions and state the final values of `$t0`, `$t1`, and `$t2`, and whether the branch to `Target` is taken:

```text
srl  $t0, $s0, 3
andi $t1, $t0, 0x000F
slti $t2, $t1, 10
bne  $t2, $zero, Target
```
:::

:::solution
**Given.** Initial `$s0 = 0x0000 02B8` and the four-instruction sequence (`srl`, `andi`, `slti`, `bne`).

**Find.** Values of `$t0`, `$t1`, and `$t2`, and whether `bne` branches to `Target`.

**Method.** Convert the lower 12 bits of `$s0` to binary, shift right logically by 3, and mask with `0x000F`. Then evaluate `slti` and `bne`.

1. **Expand `0x02B8` to 12-bit binary.**
   - `2` $= \texttt{0010}$, `B` ($11$) $= \texttt{1011}$, `8` $= \texttt{1000}$, giving `0010 1011 1000`.
2. **Execute `srl $t0, $s0, 3`.**
   - Drop the rightmost 3 bits (`000`) and fill three `0`s on the left: `0000 0101 0111`.
   - Convert nibbles to hex: `0101` $= 5$, `0111` $= 7$, so `$t0` $= \texttt{0x0000 0057}$ ($5 \times 16 + 7 = 80 + 7 = 87$).
3. **Execute `andi $t1, $t0, 0x000F`.**
   - Zero-extending `0x000F` gives `0x0000 000F`, which keeps only bits 3 to 0 (`0111`) and clears all upper bits.
   - So `$t1` $= \texttt{0x0000 0007}$ ($7$).
4. **Execute `slti $t2, $t1, 10`.**
   - Test `$t1 < 10`: $7 < 10$ is true, so `$t2` $= \mathbf{1}$.
5. **Execute `bne $t2, $zero, Target`.**
   - Compare `$t2` ($1$) with `$zero` ($0$): $1 \ne 0$, so the branch to `Target` is **taken**.

**Check.** Convert `0x02B8` directly to decimal: $2 \times 256 + 11 \times 16 + 8 = 512 + 176 + 8 = 696$. Dividing unsigned `696` by $2^3 = 8$ gives $696 / 8 = 87$ (`0x57`), matching `$t0`. Remainder of $87$ modulo $16$ is $87 - 80 = 7$, matching `$t1`. Since $7 < 10$, `$t2 = 1` and `bne` is taken.

**Answer.** **`$t0 = 0x0000 0057` (`87`)**, **`$t1 = 7`**, **`$t2 = 1`**, and the branch to `Target` is **taken**.
:::

## Procedure Calls, Addressing Modes, and MIPS Overview {slides:L4-36} {#l4-procedures-modes}

Breaking a program into reusable procedures requires jumping to a procedure and later returning to the exact instruction after the call. MIPS handles calls and returns with three jump instructions, completing the five addressing modes of the entire ISA.

### Procedure Call and Return Instructions {slides:L4-36} {#l4-procedure-calls}

Calling a procedure requires both jumping to its first instruction and remembering where to resume afterwards. [Slide 36](#slide:L4-36) introduces the MIPS call-and-return pair:

- **Procedure call (`jal ProcedureLabel`, J-type):** **jump and link** saves the address of the following instruction (`PC + 4`) into return address register `$ra` (`$31`), then jumps to `ProcedureLabel`.
- **Procedure return (`jr $ra`, R-type):** **jump register** copies the 32-bit address in `$ra` into `PC`, returning control right after the `jal`. Because `jr` works with any register, it also supports **computed jumps** (such as `case`/`switch` tables and cross-partition jumps).

{slides:L4-37}

When the procedure address itself sits in a register (such as a function pointer), MIPS provides **jump and link register** (`jalr`). [Slide 37](#slide:L4-37) shows that both `jalr` and `jr` use R-type with `opcode` $= 0$, `rt` $= 0$, and `shamt` $= 0$. The jump target register sits in `rs` (`r2` denotes `$2` and `r31` denotes `$31`):

- **`jalr r2`:** short for `jalr r31, r2`. It sets `rs` $= 2$ (`00010`), default link register `rd` $= 31$ (`11111`), and `funct` $= 9$ (`001001`). Joined 32-bit row: `000000 00010 00000 11111 00000 001001` = **`0x0040 F809`**.
- **`jr r2`:** sets `rs` $= 2$ (`00010`), `rd` $= 0$ (`00000`, no return address saved), and `funct` $= 8$ (`001000`). Joined 32-bit row: `000000 00010 00000 00000 00000 001000` = **`0x0040 0008`**.

{{fig:l4-jal-jr-flow}} pairs the caller-to-callee control flow of `jal` and `jr $ra` with the R-type bit strips of `jalr r2` and `jr r2`.

:::diagram l4-jal-jr-flow
Procedure call and return with jal and jr ra, alongside the R-type bit fields of jalr r2 and jr r2 from Slide 37.
:::

:::explain
The top half shows control moving from the blue Caller box to the violet Procedure box and back. Follow arrow 1 in blue as `jal Proc` jumps to `Proc`, while the amber `save` arrow simultaneously stores `PC + 4` into the amber `$ra` box. At the end of `Proc`, follow arrow 2 in green as `jr $ra` reads `$ra` and returns to the green `PC + 4` slot in the caller. Below, compare the two R-type bit strips for `jalr r2` and `jr r2`, where blue marks `opcode` and `funct`, green marks `rs`, and amber marks `rd`. Find the only two fields whose bits differ between `jalr r2` and `jr r2`.
:::

:::widget mips-encoder preset=l4-37-jalr
Compare the `l4-37-jalr` and `l4-37-jr` presets from Slide 37, or test `jr,ra` to see how changing `rs` from `$2` to `$31` updates the upper nibbles.
:::

### The Five MIPS Addressing Modes {slides:L4-38} {#l4-addressing-modes}

An **addressing mode** is the rule an instruction uses to locate its operand or next instruction address. Every instruction in this chapter uses one of the five MIPS addressing modes shown on [Slide 38](#slide:L4-38):

1. **Immediate addressing:** the operand is a constant stored inside the instruction itself (for example, `addi $sp, $sp, 4`).
2. **Register addressing:** the operand is a register named by a 5-bit field in the instruction (for example, `add $s0, $s1, $s2` or `jr $ra`).
3. **Base addressing:** the operand sits in memory at the sum of base register `rs` and a signed 16-bit byte offset (for example, `lw` or `lb`).
4. **PC-relative addressing:** the target instruction address is the sum of `PC + 4` and the signed 16-bit word offset multiplied by 4 (for example, `beq` and `bne`).
5. **Pseudodirect addressing:** the target joins the upper 4 bits of `PC`, the 26-bit jump address, and two `00` bits (for example, `j` and `jal`).

{{fig:l4-addressing-modes}} redraws all five addressing modes from [Slide 38](#slide:L4-38) in one stack so you can compare how each reaches its register or memory word.

:::diagram l4-addressing-modes
The five MIPS addressing modes from Slide 38, showing how each mode locates its operand or next instruction address.
:::

:::explain
This figure stacks the five MIPS addressing modes from 1 at the top to 5 at the bottom. Blue marks `op` and PC-relative paths, green marks register fields and register operands, amber marks immediates and base-addressed data, and violet marks pseudodirect jump targets. In modes 3 and 4, a circled plus adds an offset to a base register or `PC + 4` before indexing memory on the right. In mode 5, the violet concatenation circle joins the upper 4 bits of `PC` with the 26-bit address field instead of adding. Compare mode 3 and mode 4 side by side and name the two things that change when moving from base addressing to PC-relative addressing.
:::

### MIPS Format Overview and Instruction Summary {slides:L4-39} {#l4-mips-overview}

Every MIPS instruction is 32 bits wide and fits into just three clean formats (**R-type**, **I-type**, and **J-type**). [Slide 39](#slide:L4-39) highlights how this regularity removes unnecessary baggage in hardware. {{fig:l4-three-formats}} aligns all three formats on one 31-to-0 ruler.

:::diagram l4-three-formats
All three 32-bit MIPS instruction formats aligned from bit 31 to bit 0: R-type, I-type, and J-type.
:::

:::explain
This figure aligns R-type on top, I-type in the middle, and J-type at the bottom under one shared 31-to-0 bit ruler. Blue marks `opcode` and `funct`, green marks 5-bit register fields, and grey marks `shamt`. Amber marks the 16-bit immediate or offset, and violet marks the 26-bit jump word address. Follow the vertical dashed guide between bit 26 and bit 25 straight down through all three rows. Check which single field stays in identical bit positions across all three formats so hardware can always identify the format first.
:::

{slides:L4-40}

[Slide 40](#slide:L4-40) collects the core instructions taught in this lecture, adding **load byte** (`lb`) and **store byte** (`sb`) alongside `lw` and `sw`. The slide heading prints "MIPS Assembly Language-Summay", a typo for "Summary". Together they form the **Complete MIPS assembly summary table**:

| Category | Instruction | Example | Meaning | Comments |
| :- | :- | :- | :- | :- |
| Arithmetic | add | `add $s1, $s2, $s3` | `$s1 = $s2 + $s3` | Three operands; data in registers |
| Arithmetic | subtract | `sub $s1, $s2, $s3` | `$s1 = $s2 - $s3` | Three operands; data in registers |
| Arithmetic | add immediate | `addi $s1, $s2, 100` | `$s1 = $s2 + 100` | Used to add constants |
| Data transfer | load word | `lw $s1, 100($s2)` | `$s1 = Memory[$s2 + 100]` | Word from memory to register |
| Data transfer | store word | `sw $s1, 100($s2)` | `Memory[$s2 + 100] = $s1` | Word from register to memory |
| Data transfer | load byte | `lb $s1, 100($s2)` | `$s1 = Memory[$s2 + 100]` | Byte from memory to register |
| Data transfer | store byte | `sb $s1, 100($s2)` | `Memory[$s2 + 100] = $s1` | Byte from register to memory |
| Data transfer | load upper immediate | `lui $s1, 100` | `$s1 = 100 * 2^{16}` | Loads constant in upper 16 bits |
| Conditional branch | branch on equal | `beq $s1, $s2, 25` | if (`$s1 == $s2`) go to `PC + 4 + 100` | Equal test; PC-relative branch |
| Conditional branch | branch on not equal | `bne $s1, $s2, 25` | if (`$s1 != $s2`) go to `PC + 4 + 100` | Not equal test; PC-relative |
| Conditional branch | set on less than | `slt $s1, $s2, $s3` | if (`$s2 < $s3`) `$s1 = 1`; else `0` | Compare less than; for `beq`, `bne` |
| Conditional branch | set less than imm. | `slti $s1, $s2, 100` | if (`$s2 < 100`) `$s1 = 1`; else `0` | Compare less than constant |
| Unconditional jump | jump | `j 2500` | go to `10000` | Jump to target address |
| Unconditional jump | jump register | `jr $ra` | go to `$ra` | For switch, procedure return |
| Unconditional jump | jump and link | `jal 2500` | `$ra = PC + 4`; go to `10000` | For procedure call |

:::question Tracing a procedure call with jal and encoding jr ra {#l4-q-jal-jr-trace}
A caller sits at byte address `0x0040 0010` with initial `$a0 = 6` and `$a1 = 4`:

```text
0x0040 0010:  jal  Helper
0x0040 0014:  addi $s0, $v0, 5

0x0040 0080:  Helper: add $v0, $a0, $a1
0x0040 0084:          add $v0, $v0, $v0
0x0040 0088:          jr  $ra
```

1. Trace the program and give the value saved in `$ra`, the final value of `$v0`, and the final value of `$s0`.
2. Encode `jr $ra` into its 8-digit hexadecimal R-type machine instruction (use `$ra` $= 31$, `opcode` $= 0$, `rt` $= 0$, `rd` $= 0$, `shamt` $= 0$, `funct` $= 8$).
:::

:::solution
**Given.** Caller at `0x0040 0010`, `Helper` at `0x0040 0080`, `$a0 = 6`, `$a1 = 4`; `jr` R-type codes `opcode` $= 0$, `rs` $= 31$, `rt` $= 0$, `rd` $= 0$, `shamt` $= 0$, `funct` $= 8$.

**Find.** (1) `$ra`, `$v0`, and `$s0` after `0x0040 0014` completes; (2) 8-digit hexadecimal encoding of `jr $ra`.

**Method.** Trace `PC` and registers step by step through `jal`, `Helper`, `jr $ra`, and `addi`. Then pack the six R-type fields of `jr $ra` into hex.

1. **Trace the procedure call and return.**
   - `0x0040 0010` (`jal Helper`): saves `PC + 4` $= \texttt{0x0040 0010} + 4 =$ **`0x0040 0014`** into `$ra`, then sets `PC = 0x0040 0080`.
   - `0x0040 0080` (`add $v0, $a0, $a1`): `$v0` $= 6 + 4 = 10$.
   - `0x0040 0084` (`add $v0, $v0, $v0`): `$v0` $= 10 + 10 =$ **`20`**.
   - `0x0040 0088` (`jr $ra`): copies `$ra` (`0x0040 0014`) back into `PC`.
   - `0x0040 0014` (`addi $s0, $v0, 5`): `$s0` $= 20 + 5 =$ **`25`**.
2. **Encode `jr $ra` in R-type.**
   - Fields in binary: `opcode` $= \texttt{000000}$ ($0$), `rs` $= \texttt{11111}$ ($31$), `rt` $= \texttt{00000}$ ($0$), `rd` $= \texttt{00000}$ ($0$), `shamt` $= \texttt{00000}$ ($0$), `funct` $= \texttt{001000}$ ($8$).
   - Joined 32-bit row: `000000 11111 00000 00000 00000 001000`.
   - Grouped in fours: `0000 0011 1110 0000 0000 0000 0000 1000`.
   - Hex digits: `0000` $= 0$, `0011` $= 3$, `1110` $= \text{E}$, `0000` $= 0$, `0000` $= 0$, `0000` $= 0$, `0000` $= 0$, `1000` $= 8$, giving **`0x03E0 0008`**.

**Check.** Verify `Helper` doubles `$a0 + $a1`: $6 + 4 = 10$, then $2 \times 10 = 20$, and $20 + 5 = 25$. Verify `0x03E0 0008` by 16-bit weights:
- Upper 16 bits from fields: $0 \times 1024 + 31 \times 32 + 0 \times 1 = 0 + 992 + 0 = 992$.
- Upper 16 bits from `0x03E0`: $3 \times 256 + 14 \times 16 + 0 = 768 + 224 = 992$.
- Lower 16 bits: `funct` $= 8$ matches `0x0008`.

**Answer.** (1) **`$ra = 0x0040 0014`**, **`$v0 = 20`**, and **`$s0 = 25`**; (2) `jr $ra` encodes to **`0x03E0 0008`**.
:::

:::question Matching MIPS instructions to formats and addressing modes {#l4-q-addressing-modes}
Classify each of the five instructions below by its MIPS format (R-type, I-type, or J-type) and its primary addressing mode from Slide 38:
1. `ori $t0, $t0, 15`
2. `sub $s0, $t1, $t2`
3. `lb $t1, 12($s3)`
4. `bne $s0, $s1, Exit`
5. `jal Helper`
:::

:::solution
**Answer.** (1) `ori`: I-type, immediate addressing; (2) `sub`: R-type, register addressing; (3) `lb`: I-type, base addressing; (4) `bne`: I-type, PC-relative addressing; (5) `jal`: J-type, pseudodirect addressing.

**Why.**

1. `ori $t0, $t0, 15` stores the constant `15` directly inside its 16-bit I-type `Immediate Value` field (immediate addressing).
2. `sub $s0, $t1, $t2` reads and writes only 5-bit register fields in R-type (register addressing).
3. `lb $t1, 12($s3)` computes a memory byte address by adding offset `12` to base register `$s3` in I-type (base addressing).
4. `bne $s0, $s1, Exit` adds four times its signed 16-bit I-type word offset to `PC + 4` (PC-relative addressing).
5. `jal Helper` joins the upper 4 bits of `PC`, its 26-bit J-type word address, and two trailing `00` bits (pseudodirect addressing).

**Common wrong answer.** Classifying `bne` as pseudodirect addressing or `jal` as PC-relative addressing. Conditional branches (`beq`, `bne`) are I-type and add a signed word offset to `PC + 4`, which is PC-relative. Jumps (`j`, `jal`) are J-type and replace the lower 28 bits of `PC`, which is pseudodirect.
:::

## Quick Revision: MIPS Instruction Set {slides:none} {#l4-rev-mips}

:::recap Arithmetic, registers, and memory organization {#l4-rev-arith-mem}
| Concept | Key fact to recall | Where |
| :- | :- | :- |
| Design Principle 1 | ==Simplicity favors regularity==: arithmetic uses exactly 3 register operands, destination first. | [MIPS arithmetic](#l4-mips-arithmetic) |
| Design Principle 2 | ==Smaller is faster==: 32 registers (5-bit IDs) keep signal paths short and clock cycles fast. | [Registers vs memory](#l4-registers-vs-memory) |
| Load/store architecture | Arithmetic runs only on ==registers==; only `lw`/`sw` (and `lb`/`sb`) access main memory. | [Registers vs memory](#l4-registers-vs-memory) |
| Reserved registers | `$zero` (`$0`) is constant `0`; ==`$at` (`$1`)== is for the assembler; ==`$k0` and `$k1`== (`$26`, `$27`) are for the OS. | [MIPS registers](#l4-mips-registers) |
| Byte addressing and words | 1 word $= \text{==4 bytes = 32 bits==}$; $2^{32}$ bytes hold ==$2^{30}$ aligned words==; word addresses end in ==`00`==. | [Memory organization](#l4-memory-organization) |
| Load vs store syntax | `lw` puts destination ==first==; `sw` puts memory destination ==last==; index $k$ has byte offset ==$4k$==. | [Load and store](#l4-load-store) |
:::

:::recap R-type and I-type instruction encoding {#l4-rev-encoding}
| Concept | Key fact to recall | Where |
| :- | :- | :- |
| Instruction width | Every MIPS instruction is ==32 bits== long, divided into fixed-width fields. | [Encoding](#l4-instruction-encoding) |
| R-type fields (31 to 0) | `opcode` (==6==), `rs` (==5==), `rt` (==5==), `rd` (==5==), `shamt` (==5==), `funct` (==6==); `opcode` is ==`000000`== and `funct` picks the variant (`add` is ==32==). | [R-type format](#l4-r-type-format) |
| R-type operand order | Assembly `add rd, rs, rt` maps to binary order ==`rs, rt, rd`== (destination moves third). | [R-type format](#l4-r-type-format) |
| Design Principle 3 | ==Good design demands a compromise==: keep 32-bit instructions while adding I-type for 16-bit offsets. | [I-type format](#l4-i-type-format) |
| Load and store opcodes | `lw` has `opcode` ==35 (`100011`)== with `rt` as destination; `sw` has `opcode` ==43 (`101011`)== with `rt` as source. | [Encoding I-type](#l4-encode-i-type) |
| Signed 16-bit range | Two's complement from ==$-32768$ to $+32767$== ($-2^{15}$ to $2^{15} - 1$). | [Encoding I-type](#l4-encode-i-type) |
| Hex conversion rule | Join all 32 bits first, then cut left to right into ==eight 4-bit nibbles== before converting to hex. | [Encoding R-type](#l4-encode-r-type) |
:::

:::recap Branches, jumps, immediates, logical ops, and procedures {#l4-rev-control-logical}
| Concept | Key fact to recall | Where |
| :- | :- | :- |
| Branch destination | ==$(\text{PC} + 4) + (4 \times \text{offset})$== (PC-relative; `beq` `opcode` $= 4$, `bne` `opcode` $= 5$). | [Conditional branch](#l4-conditional-branch) |
| Jump destination | J-type (`j` `opcode` $= 2$) replaces lower 28 bits of `PC` with ==`A00`==; stays in one ==256 MB== partition (use `jr` to cross). | [Unconditional jump](#l4-unconditional-jump) |
| Design Principle 4 | ==Make the common case fast==: small constants (~50% of operands) sit inside immediate instructions (`addi`, `andi`, `ori`, `slti`). | [Immediate operands](#l4-immediate-operands) |
| 32-bit constants | Load upper 16 bits with ==`lui`== (clears lower 16), then insert lower 16 bits with zero-extended ==`ori`==. | [Large constants](#l4-large-constants) |
| Shifts and masks | `sll` multiplies by $2^i$; `srl` divides unsigned by $2^i$; `and`/`andi` (==zero-extended==) mask bits; `or`/`ori` set bits; `nor` with `$zero` gives NOT. | [Logical and shift](#l4-logical-shift) |
| Less-than branch | Synthesize `blt $s1, $s2, L` with ==`slt $t0, $s1, $s2`== followed by ==`bne $t0, $zero, L`==. | [Set on less than](#l4-slt) |
| Procedure calls | ==`jal`== (J-type) saves `PC + 4` in `$ra` and jumps; ==`jr $ra`== (R-type, `funct` $= 8$) returns; ==`jalr`== (R-type, `funct` $= 9$, default `rd` $= 31$) calls via register. | [Procedure calls](#l4-procedure-calls) |
| Five addressing modes | ==Immediate==, ==Register==, ==Base==, ==PC-relative==, and ==Pseudodirect==. | [Addressing modes](#l4-addressing-modes) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| MIPS | | #l4-mips-instruction-set | Microcomputer (usually Microprocessor) without Interlocked Pipeline Stages: the 32-bit instruction set taught from Lecture 4 onward, distinct from the MIPS rate of Lecture 1. |
| MIPS ISA | | #l4-instructions-isa | The 32-bit instruction set architecture designed in the 1980s and used across this course. |
| assembly | assembly language | #l4-mips-arithmetic | Human-readable shorthand for machine instructions, such as `add`, `sub`, `lw`, and `sw`. |
| register | registers | #l4-mips-arithmetic | One of the 32 fast 32-bit storage slots inside the MIPS processor, numbered 0 to 31 (5-bit IDs). |
| Design Principle 1 | Simplicity favors regularity; regularity principle | #l4-mips-arithmetic | Keeping instruction formats and operand counts fixed (such as 3 operands for MIPS arithmetic) simplifies hardware and cuts cost. |
| Design Principle 2 | Smaller is faster | #l4-registers-vs-memory | Limiting the register file to 32 registers keeps chip area small, signal paths short, and clock cycles fast. |
| spilling | | #l4-registers-vs-memory | Moving less-frequently used variables from registers out into main memory when 32 registers are not enough. |
| load/store architecture | | #l4-registers-vs-memory | An ISA where arithmetic operates only on registers and only dedicated load and store instructions access memory. |
| byte addressing | | #l4-memory-organization | Memory numbering where every consecutive address points to one 8-bit byte. |
| word | words | #l4-memory-organization | The 32-bit (4-byte) data and instruction unit of MIPS, matching the width of every MIPS register. |
| aligned | word aligned | #l4-memory-organization | Requiring every 4-byte word to start at a byte address that is a multiple of 4 (ending in binary `00`). |
| base register | | #l4-load-store | The register (`rs`) holding the starting memory address to which an I-type load or store adds its byte offset. |
| machine instruction | machine instructions | #l4-instruction-encoding | The 32-bit binary pattern that encodes one assembly instruction for the processor hardware to fetch and execute. |
| fields | field; instruction fields | #l4-instruction-encoding | Fixed-width slices of a 32-bit machine instruction, such as `opcode`, `rs`, `rt`, `rd`, `shamt`, `funct`, or `Immediate Value`. |
| opcode | op; operation code | #l4-r-type-format | The 6-bit field in bits 31 to 26 that identifies the instruction format and basic operation (`0` for R-type, `35` for `lw`, `43` for `sw`, `4` for `beq`, `2` for `j`). |
| R-type | R-type format | #l4-r-type-format | The 32-bit MIPS format for register arithmetic, shifts, and register jumps: `opcode` (6), `rs` (5), `rt` (5), `rd` (5), `shamt` (5), `funct` (6). |
| shift amount | shamt | #l4-r-type-format | The 5-bit R-type field (bits 10 to 6) giving how many bit positions `sll` or `srl` shifts a register (`0` for non-shift instructions). |
| function field | funct | #l4-r-type-format | The 6-bit R-type field (bits 5 to 0) selecting the exact R-type operation when `opcode` is `0` (for example, `32` for `add`, `34` for `sub`, `8` for `jr`, `9` for `jalr`). |
| nibble | nibbles | #l4-encode-r-type | A group of 4 consecutive binary bits corresponding to one hexadecimal digit (`0` to `F`). |
| Design Principle 3 | Good design demands a compromise | #l4-i-type-format | Keeping every MIPS instruction 32 bits wide while introducing I-type so offsets get 16 bits instead of 5 or 6. |
| immediate | immediates | #l4-i-type-format | A constant number stored directly inside the machine instruction itself rather than in a register or memory. |
| I-type | I-type format | #l4-i-type-format | The 32-bit MIPS format for loads, stores, branches, and immediates: `opcode` (6), `rs` (5), `rt` (5), `Immediate Value` (16). |
| Immediate Value | 16 bit offset | #l4-i-type-format | The 16-bit constant in bits 15 to 0 of an I-type instruction (signed from $-32768$ to $+32767$ for loads, stores, branches, `addi`, and `slti`; zero-extended for `andi` and `ori`). |
| two's complement | | #l4-encode-i-type | Signed binary representation where the top bit carries negative weight ($-2^{15} = -32768$ in 16 bits); negate by inverting all bits and adding 1. |
| PC-relative addressing | | #l4-conditional-branch | Addressing mode for `beq` and `bne` that computes the target as $(\text{PC} + 4) + (4 \times \text{offset})$. |
| J-type | J-type format | #l4-unconditional-jump | The 32-bit MIPS format for `j` and `jal`: 6-bit `opcode` plus 26-bit word address. |
| pseudodirect addressing | | #l4-unconditional-jump | Addressing mode for `j` and `jal` that joins the upper 4 bits of `PC` with the 26-bit word address and `00`, staying within one 256 MB partition. |
| Design Principle 4 | Make the common case fast | #l4-immediate-operands | Encoding frequent small constants (~50% of operands) directly inside immediate instructions to avoid extra loads or constant registers. |
| zero-extended | zero-extension | #l4-logical-shift | Padding a 16-bit immediate with sixteen `0` bits on the left to form 32 bits, used by `andi` and `ori`. |
| addressing mode | addressing modes | #l4-addressing-modes | The rule an instruction uses to compute its operand or next instruction address (Immediate, Register, Base, PC-relative, or Pseudodirect in MIPS). |
| Instructions | | | hide |
| compiler | | | hide |
| 32 registers | | | hide |
| load | | | hide |
| store | | | hide |
| MIPS register conventions table | | | hide |
| memory address | | | hide |
| byte | | | hide |
| load word | | | hide |
| store word | | | hide |
| hexadecimal | | | hide |
| 16-bit check weight table | | | hide |
| unsigned | | | hide |
| signed | | | hide |
| magnitude | | | hide |
| The immediate value is signed | | | hide |
| control flow | | | hide |
| conditional branch | | | hide |
| branch on equal | | | hide |
| branch on not equal | | | hide |
| PC | | | hide |
| program counter | | | hide |
| principle of locality | | | hide |
| jump | | | hide |
| never changes the upper 4 bits | | | hide |
| SPIM | | | hide |
| 50% of operands | | | hide |
| Core MIPS instructions checkpoint table | | | hide |
| shift instructions | | | hide |
| Shift left logical | | | hide |
| Shift right logical | | | hide |
| Bitwise AND | | | hide |
| masking | | | hide |
| Bitwise OR | | | hide |
| set on less than | | | hide |
| Procedure call | | | hide |
| jump and link | | | hide |
| Procedure return | | | hide |
| jump register | | | hide |
| computed jumps | | | hide |
| jump and link register | | | hide |
| Immediate addressing | | | hide |
| Register addressing | | | hide |
| Base addressing | | | hide |
| load byte | | | hide |
| store byte | | | hide |
| Complete MIPS assembly summary table | | | hide |
:::
