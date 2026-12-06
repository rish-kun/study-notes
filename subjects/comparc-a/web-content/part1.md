# Introduction and CPU Performance Measurement {slides:L1-1} {#l1-introduction-and-cpu-performance-measure}

A computer architect needs clear ways to measure how fast a central processing unit (CPU) runs a program. Comparing two computers or two compiled versions of the same program depends on linking hardware speed to the instructions a program executes.

## CPI, the Second Performance Equation and the MIPS Rate {slides:L1-28} {#l1-cpi-performance-equation-mips}

A processor steps forward one **clock cycle** (one tick of its internal clock) at a time. Counting how many clock cycles a program needs gives the time the processor spends running it once you know how long one cycle lasts. That count is awkward for a programmer or compiler writer, because software is written in instructions, not raw clock cycles. Different instructions can also take different numbers of cycles to finish. Knowing only how many instructions a program runs therefore leaves out how much work each instruction costs.

### Deriving the Second Performance Equation {#l1-perf-eq-2}

To turn a count of instructions into seconds of processor time, we split total clock cycles into two pieces. Those pieces are how many instructions execute and how many clock cycles each instruction takes on average.

Imagine a program that executes $1000$ instructions, where each instruction takes $2$ clock cycles on average and each clock cycle lasts $1$ nanosecond ($1\text{ ns} = 10^{-9}\text{ s}$). The program needs $1000 \times 2 = 2000\text{ cycles}$ in total. Multiplying by $1\text{ ns}$ per cycle gives $2000 \times 1\text{ ns} = 2000\text{ ns}$, or $2\ \mu\text{s}$ ($2$ microseconds).

:::keyidea Three factors control processor time {#l1-three-factors-idea}
Processor time equals the number of instructions run, times the average cycles per instruction, times the length of one cycle. Improving one factor can still slow a program down if another factor grows by a larger proportion.
:::

To write this relationship as an equation, name the five quantities this section uses:

- **CPU execution time** ($T_{\text{CPU}}$): the time the processor spends running a program's instructions, in seconds.
- **Clock cycle time** ($T_c$): the duration of one clock cycle, in seconds, nanoseconds ($\text{ns} = 10^{-9}\text{ s}$) or picoseconds ($\text{ps} = 10^{-12}\text{ s}$).
- **Clock rate** ($f$): the number of clock cycles per second, measured in $\text{MHz}$ ($10^6\text{ cycles/s}$) or $\text{GHz}$ ($10^9\text{ cycles/s}$), where $f = 1 / T_c$.
- **Instruction count** (IC): the total number of machine instructions executed while running the program, written $\text{IC}$ in equations.
- **Average cycles per instruction** (CPI): the average number of clock cycles required per executed instruction, written $\text{CPI}$ in equations.

[Slide 28](#slide:L1-28) asks you to derive this rule from Performance Equation I. That equation multiplies CPU clock cycles by clock cycle time:

$$
\frac{\text{seconds}}{\text{program}} = \frac{\text{cycles}}{\text{program}} \times \frac{\text{seconds}}{\text{cycle}}
$$

Each executed instruction uses a number of clock cycles. Total clock cycles therefore equal executed instructions times average cycles per instruction, just as $1000 \times 2 = 2000$ in our small example:

$$
\frac{\text{cycles}}{\text{program}} = \frac{\text{instructions}}{\text{program}} \times \frac{\text{cycles}}{\text{instruction}}
$$

Substituting this product into Performance Equation I gives **Performance Equation II**:

$$
\frac{\text{seconds}}{\text{program}} = \frac{\text{instructions}}{\text{program}} \times \frac{\text{cycles}}{\text{instruction}} \times \frac{\text{seconds}}{\text{cycle}}
$$

Check the units across the right-hand side. Instructions in the first numerator cancel with instruction in the second denominator. Cycles in the second numerator cancel with cycle in the third denominator, leaving seconds per program. {{fig:l1-perf-eq-breakdown}} puts the three factors, the unit cancellations and our small example side by side.

:::diagram l1-perf-eq-breakdown
Breakdown of Performance Equation II into instruction count, average CPI and clock cycle time, with unit cancellation and the small example.
:::

:::explain
The top row breaks CPU execution time in green into three factors. They are instruction count in blue, average CPI in amber and clock cycle time in violet. Read left to right along the grey dashed arcs on top to see instructions cancel first and cycles cancel next. The blue brace under the blue and amber boxes groups $\text{IC} \times \text{CPI}$ back into CPU clock cycles from Performance Equation I. In the bottom row, multiply the blue box by the amber box: $1000 \times 2 = 2000$ cycles, the quantity the blue brace names in the top row. Then multiply by the violet box to check the green total at the right.
:::

Think of it like this: timing a walk takes three numbers multiplied together. Count the steps as instruction count, heartbeats per step as average CPI, and seconds per heartbeat as clock cycle time. The analogy breaks here: in a processor, shortening the clock cycle often changes the hardware design, which can change how many cycles instructions need.

Since $T_c = 1 / f$, multiplying by $T_c$ is the same as dividing by clock rate $f$.

:::formula Performance Equation II {#l1-perf-eq-2-formula}
$$
T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c = \frac{\text{IC} \times \text{CPI}}{f}
$$
In our small example, $\text{IC} = 1000$, $\text{CPI} = 2$ and $T_c = 1\text{ ns}$ (so $f = 1\text{ GHz}$), giving $T_{\text{CPU}} = 2000\text{ ns}$.
:::

### Comparing Two Computers with the Same Instruction Set {slides:L1-29} {#l1-cpi-example-1}

Two computers can share the same **instruction set** (the list of machine instructions a processor understands) yet differ in speed. One may have a shorter clock cycle while the other needs fewer cycles per instruction. Imagine Computer 1 finishes a program in $5\text{ s}$ and Computer 2 finishes the same program in $10\text{ s}$. Computer 1 takes half the time, so it is $10\text{ s} / 5\text{ s} = 2$ times faster.

We express this ratio as **relative performance** (also called speedup), where performance equals $1 / T_{\text{CPU}}$. Saying Computer 1 is faster than Computer 2 by a factor $S$ means $\text{Performance}_1 / \text{Performance}_2 = T_{\text{CPU},2} / T_{\text{CPU},1} = S$. If both execution times are equal, relative performance is $1.0$ and neither computer is faster.

:::example CPI Example-1: comparing Computer A and Computer B {#l1-ex-cpi-1}
**Given.** From [Slide 29](#slide:L1-29), two computers run the same compiled program for the same instruction set, so both execute the same instruction count $\text{IC}$.

| Computer | Clock cycle time ($T_c$) | Average $\text{CPI}$ |
| :- | :-: | :-: |
| Computer A | $10\text{ ns}$ | $2.0$ |
| Computer B | $20\text{ ns}$ | $1.2$ |

**Find.** Which computer is faster for this program, and by what factor.

**Method.** Compute each computer's CPU execution time from $T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c$. Identify the smaller time as faster, then divide the slower time by the faster time so $\text{IC}$ cancels.

1. **Computer A execution time:** $T_{\text{CPU},A} = \text{IC} \times 2.0 \times 10\text{ ns} = \mathbf{20 \times \text{IC}\text{ ns}}$.
2. **Computer B execution time:** $T_{\text{CPU},B} = \text{IC} \times 1.2 \times 20\text{ ns} = \mathbf{24 \times \text{IC}\text{ ns}}$.
3. **Compare times:** Because $\text{IC} > 0$, we have $20 \times \text{IC}\text{ ns} < 24 \times \text{IC}\text{ ns}$, so Computer A finishes first.
4. **Relative performance:**
$$
\frac{\text{Performance}_A}{\text{Performance}_B} = \frac{T_{\text{CPU},B}}{T_{\text{CPU},A}} = \frac{24 \times \text{IC}\text{ ns}}{20 \times \text{IC}\text{ ns}} = \frac{24}{20} = \mathbf{1.2}
$$

Collected: $T_{\text{CPU},A} = 20 \times \text{IC}\text{ ns}$, $T_{\text{CPU},B} = 24 \times \text{IC}\text{ ns}$, relative performance $1.2$ in favour of Computer A.

**Check.** Compare the clock-cycle and CPI ratios separately:
- Clock-cycle advantage of Computer A: $20\text{ ns} / 10\text{ ns} = 2.0$.
- CPI disadvantage of Computer A: $2.0 / 1.2 = 5 / 3$.
- Combined relative performance of Computer A: $2.0 / (5 / 3) = (2.0 \times 3) / 5 = 6 / 5 = 1.2$.

**Answer.** **Computer A is 1.2 times faster than Computer B.** Having a lower CPI did not make Computer B faster because its clock cycle was twice as long.
:::

:::widget cpu-time preset=l1-29
Lower Computer B's clock cycle time from 20 ns toward 15 ns and watch which computer wins as the execution times cross.
:::

### Weighted Average CPI Across Instruction Classes {slides:L1-30} {#l1-weighted-cpi}

Inside a real program, simple operations such as integer addition finish faster than multiplications or memory loads. Rather than tracking each instruction individually, we group instructions into classes that take the same number of clock cycles.

Imagine a tiny program with $3$ integer adds that take $1$ cycle each and $1$ multiply that takes $5$ cycles. The $3$ adds use $3 \times 1 = 3\text{ cycles}$ and the $1$ multiply uses $1 \times 5 = 5\text{ cycles}$, giving $3 + 5 = 8\text{ cycles}$ across $3 + 1 = 4$ instructions. Dividing $8$ cycles by $4$ instructions gives an average CPI of $2.0$. You can reach the same result with fractions of all executed instructions. Adds make up $3 / 4 = 0.75$ of the program, and multiplies make up $1 / 4 = 0.25$. Weighting each class by its fraction gives $(1 \times 0.75) + (5 \times 0.25) = 0.75 + 1.25 = 2.0$. Taking a plain unweighted average of $1$ and $5$ would give $(1 + 5)/2 = 6/2 = 3.0$, which is wrong because adds run three times as often as multiplies.

:::keyidea Weight each class by how often it runs {#l1-weighted-cpi-idea}
A program's average CPI weights each instruction class by its fraction of executed instructions, not by averaging the class cycle counts equally.
:::

In general, suppose a program has $n$ instruction classes, where every instruction in class $i$ takes $\text{CPI}_i$ clock cycles. On [Slide 30](#slide:L1-30), the executed count of class $i$ is written **Instruction Count**$_i$ (shortened to $\text{IC}_i$ here). Its fraction of all executed instructions is $\text{IC}_i / \text{IC}$, which these notes call $F_i$.

:::steps Computing weighted average CPI {#l1-weighted-cpi-steps}
1. **List every instruction class.** Record the $n$ classes with each class's cycle count $\text{CPI}_i$ and either its count $\text{IC}_i$ or its fraction $F_i$.
2. **Compute total cycles and average CPI.**
   - *When instruction counts $\text{IC}_i$ are given:* add the counts to get total $\text{IC}$. Multiply each class's $\text{CPI}_i$ by its count $\text{IC}_i$ and add the products to get total clock cycles. Divide total clock cycles by $\text{IC}$.
   - *When fractions $F_i$ are given:* confirm that all fractions sum to $1$ ($100\%$). Multiply each class's $\text{CPI}_i$ by its fraction $F_i$ and add the products.
:::

Divide each product in total clock cycles by total $\text{IC}$. Each class then adds its cycle count times its fraction, $\text{CPI}_i \times F_i$.

:::formula Total clock cycles and weighted average CPI {#l1-weighted-cpi-formula}
$$
\text{Clock Cycles} = \sum_{i=1}^{n} \left(\text{CPI}_i \times \text{IC}_i\right)
$$
$$
\text{CPI} = \frac{\text{Clock Cycles}}{\text{IC}} = \sum_{i=1}^{n} \left(\text{CPI}_i \times \frac{\text{IC}_i}{\text{IC}}\right) = \sum_{i=1}^{n} \left(\text{CPI}_i \times F_i\right)
$$
In our tiny program ($n = 2$), $\text{CPI}_1 = 1$ with $\text{IC}_1 = 3$ ($F_1 = 0.75$) and $\text{CPI}_2 = 5$ with $\text{IC}_2 = 1$ ($F_2 = 0.25$), giving $8\text{ cycles}$ and **weighted average CPI** $2.0$.
:::

### CPI Example-2: Comparing Two Code Sequences {slides:L1-31} {#l1-cpi-example-2}

A compiler can translate the same source program into different sequences of machine instructions on one computer.

**Given.** From [Slide 31](#slide:L1-31), a compiler designer compares two code sequences using classes A, B and C. Both run on one particular computer, sharing one clock cycle time $T_c$. The slide's table is turned here so that instruction classes appear as rows:

| Class | CPI for class ($\text{CPI}_i$) | IC in Sequence 1 | IC in Sequence 2 |
| :- | :-: | :-: | :-: |
| Class A | $1$ | $2$ | $4$ |
| Class B | $2$ | $1$ | $1$ |
| Class C | $3$ | $2$ | $1$ |

**Find.** Total instruction count, total clock cycles and weighted average CPI for each sequence.

**Method.** Follow the counts branch of the weighted CPI steps: sum $\text{IC}_i$ for total $\text{IC}$, add each class's cycles (written as $\text{IC}_i \times \text{CPI}_i$ on the slide), and divide by $\text{IC}$.

1. **Sequence 1 instruction count:** $\text{IC} = 2 + 1 + 2 = \mathbf{5}$.
2. **Sequence 1 clock cycles:** $(2 \times 1) + (1 \times 2) + (2 \times 3) = 2 + 2 + 6 = \mathbf{10\text{ cycles}}$.
3. **Sequence 1 average CPI:** $10 / 5 = \mathbf{2.0}$.
4. **Sequence 2 instruction count:** $\text{IC} = 4 + 1 + 1 = \mathbf{6}$.
5. **Sequence 2 clock cycles:** $(4 \times 1) + (1 \times 2) + (1 \times 3) = 4 + 2 + 3 = \mathbf{9\text{ cycles}}$.
6. **Sequence 2 average CPI:** $9 / 6 = \mathbf{1.5}$.

Collected results:

| Sequence | Total $\text{IC}$ | Total clock cycles | Average $\text{CPI}$ |
| :- | :-: | :-: | :-: |
| Sequence 1 | $5$ | $10\text{ cycles}$ | $2.0$ |
| Sequence 2 | $6$ | $9\text{ cycles}$ | $1.5$ |

{{fig:l1-cpi-seq-compare}} draws those instruction counts and cycle totals side by side.

:::diagram l1-cpi-seq-compare
CPI Example-2 from Slide 31: instruction counts (top) and total clock cycles (bottom) for Sequence 1 and Sequence 2 by instruction class.
:::

:::explain
The figure splits CPI Example-2 into two panels. Blue stands for Class A at $1$ cycle per instruction, amber for Class B at $2$ cycles and red for Class C at $3$ cycles. Start at Panel (a), which stacks instruction counts: Sequence 2 reaches $6$ instructions and extends past Sequence 1's $5$. Next look at Panel (b), where each bar scales by cycle cost. Sequence 2 ends at $9$ cycles (its label is green), one cycle short of Sequence 1's $10$ cycles. Check the red Class C block in Panel (b). Sequence 1 spends $6$ cycles there while Sequence 2 spends $3$, saving $3$ cycles. The blue Class A block grows from $2$ to $4$ cycles, leaving a net saving of $1$ cycle.
:::

**Check.** Recompute both average CPIs from class fractions:
- Sequence 1 class fractions from $2/5$, $1/5$ and $2/5$ are $0.4$, $0.2$ and $0.4$.
- Sequence 1 fraction-weighted CPI: $(1 \times 0.4) + (2 \times 0.2) + (3 \times 0.4) = 0.4 + 0.4 + 1.2 = 2.0$.
- Sequence 2 fraction-weighted CPI: $(1 \times 4/6) + (2 \times 1/6) + (3 \times 1/6) = 4/6 + 2/6 + 3/6 = 9/6 = 1.5$.

**Answer.** **Sequence 1 runs 5 instructions in 10 cycles, with an average CPI of 2.0.** **Sequence 2 runs 6 instructions in 9 cycles, with an average CPI of 1.5.** Sequence 2 executes more instructions than Sequence 1, yet uses fewer total clock cycles.

:::widget weighted-cpi preset=l1-31
Change Sequence 2's Class A count from 4 to 5 and watch whether adding one more fast instruction still beats Sequence 1 on total cycles.
:::

:::pitfall Two mistakes when comparing code sequences {#l1-cpi-pitfalls}
- **Averaging class CPIs without weights.** Computing $(1 + 2 + 3)/3 = 6/3 = 2.0$ is tempting because you skip the instruction counts. On Sequence 2, that wrong CPI predicts $6 \times 2.0 = 12\text{ cycles}$, reversing which sequence has the lower cycle total against Sequence 1's $10\text{ cycles}$.
- **Assuming fewer instructions means faster execution.** A shorter instruction list feels like less work. In CPI Example-2, Sequence 1 has fewer instructions, yet its expensive Class C instructions make it need more cycles than Sequence 2.
:::

### The MIPS Rate and Why It Can Mislead {slides:L1-32} {#l1-mips-rate}

Instead of timing a program in seconds, you can count how many millions of instructions a computer finishes each second. That measure is **millions of instructions per second** (MIPS). [Slide 32](#slide:L1-32) writes **Million of instructions per second** and says it specifies the instruction execution rate, meaning how fast instructions finish. Watch for two meanings of the word MIPS in this course. Here, the **MIPS rate** is that speed metric. Later lectures use MIPS for the [MIPS instruction set architecture](#l4-mips-instruction-set) (the design of a processor's instructions and registers). These notes write "MIPS rate" for the speed metric so the two never mix.

Imagine a computer that executes $200 \times 10^6$ instructions in $0.5\text{ s}$. Dividing $200 \times 10^6$ by $0.5\text{ s}$ gives $400 \times 10^6$ instructions per second. Dividing by $10^6$ converts that rate into millions per second, giving a MIPS rate of $400$.

:::keyidea What the MIPS rate actually measures {#l1-mips-rate-idea}
The MIPS rate measures how quickly a processor finishes instructions, not how quickly it finishes a program.
:::

[Slide 32](#slide:L1-32) defines the MIPS rate as instruction count divided by the product of CPU execution time and $10^6$. The slide writes: **Faster computer have higher MIPS rating.** (The slide says rating; it is the same number as MIPS rate.) That claim is safe only when both computers execute the same instruction count. With different counts it may hold or fail; [Slide 33](#slide:L1-33) is the deck's own case where it fails.

Substituting $T_{\text{CPU}} = (\text{IC} \times \text{CPI}) / f$ into $\text{IC} / (T_{\text{CPU}} \times 10^6)$ puts $\text{IC}$ in both numerator and denominator, so $\text{IC}$ cancels to leave $f / (\text{CPI} \times 10^6)$. When two computers execute the same instruction count $\text{IC}$, a shorter $T_{\text{CPU}}$ always makes $\text{IC} / (T_{\text{CPU}} \times 10^6)$ larger, so the faster computer has the higher MIPS rate.

Check that equal-count case on CPI Example-1. Using $T_c$ and $\text{CPI}$ from its Given table, find each computer's MIPS rate via $f = 1 / T_c$ and $f / (\text{CPI} \times 10^6)$:

1. **Computer A clock rate:** $T_c = 10\text{ ns} = 10 \times 10^{-9}\text{ s/cycle}$, so $f_A = 1 / (10 \times 10^{-9}\text{ s/cycle}) = 0.1 \times 10^9\text{ cycles/s} = 100 \times 10^6\text{ cycles/s} = \mathbf{100\text{ MHz}}$.
2. **Computer A MIPS rate:** with $\text{CPI}_A = 2.0$, $(100 \times 10^6\text{ cycles/s}) / (2.0 \times 10^6) = 100 / 2.0 = \mathbf{50\text{ MIPS}}$.
3. **Computer B clock rate:** $T_c = 20\text{ ns} = 20 \times 10^{-9}\text{ s/cycle}$, so $f_B = 1 / (20 \times 10^{-9}\text{ s/cycle}) = 0.05 \times 10^9\text{ cycles/s} = 50 \times 10^6\text{ cycles/s} = \mathbf{50\text{ MHz}}$.
4. **Computer B MIPS rate:** with $\text{CPI}_B = 1.2$, $(50 \times 10^6\text{ cycles/s}) / (1.2 \times 10^6) = 50 / 1.2 = 250 / 6 \approx \mathbf{41.67\text{ MIPS}}$.
5. **MIPS ratio:** $50 / (250 / 6) = (50 \times 6) / 250 = 300 / 250 = \mathbf{1.2}$, matching the relative performance of CPI Example-1.

Collected: Computer A reaches $50\text{ MIPS}$ and Computer B reaches $41.67\text{ MIPS}$, a ratio of $1.2$. Computer A is faster and has the higher MIPS rate, so with equal counts the slide's bullet holds.

Notice that $\text{IC}$ cancels out completely in $f / (\text{CPI} \times 10^6)$. Whenever two computers execute different instruction counts, the MIPS rate ignores that difference and can point to the slower option.

:::formula MIPS rate {#l1-mips-rate-formula}
$$
\text{MIPS rate} = \frac{\text{IC}}{T_{\text{CPU}} \times 10^6} = \frac{f}{\text{CPI} \times 10^6}
$$
In our small example, $\text{IC} = 200 \times 10^6$ and $T_{\text{CPU}} = 0.5\text{ s}$, giving a MIPS rate of $400$.
:::

### Worked Example: When a Higher MIPS Rate Loses {slides:L1-33} {#l1-mips-example}

Unlike CPI Example-1, two computers can use different instruction sets or compilers. The same program then becomes a different number of instructions on each computer. When both run at the same clock rate, which computer finishes first, and which one shows the higher MIPS rate?

:::example MIPS Rate Example: Computer A versus Computer B {#l1-ex-mips-rate}
**Given.** From [Slide 33](#slide:L1-33), measurements for a given program on two new computers. The slides reuse the names Computer A and Computer B, so these are not the pair from CPI Example-1:

| Measurement | Computer A | Computer B |
| :- | :-: | :-: |
| Instruction count ($\text{IC}$) | $10 \times 10^9$ ($10\text{ billion}$) | $8 \times 10^9$ ($8\text{ billion}$) |
| Clock rate ($f$) | $4\text{ GHz}$ ($4 \times 10^9\text{ cycles/s}$) | $4\text{ GHz}$ ($4 \times 10^9\text{ cycles/s}$) |
| Average $\text{CPI}$ | $1.0$ | $1.1$ |

**Find.** Which computer is faster for this program, by what factor, and each computer's MIPS rate.

**Method.** Compute each computer's CPU execution time from $T_{\text{CPU}} = (\text{IC} \times \text{CPI}) / f$ to find the faster computer, then compute each MIPS rate from $\text{IC} / (T_{\text{CPU}} \times 10^6)$.

1. **Computer A clock cycles:** $10 \times 10^9 \times 1.0 = \mathbf{10 \times 10^9\text{ cycles}}$.
2. **Computer A execution time:** $(10 \times 10^9\text{ cycles}) / (4 \times 10^9\text{ cycles/s}) = 10 / 4 = \mathbf{2.5\text{ s}}$.
3. **Computer B clock cycles:** $8 \times 10^9 \times 1.1 = \mathbf{8.8 \times 10^9\text{ cycles}}$.
4. **Computer B execution time:** $(8.8 \times 10^9\text{ cycles}) / (4 \times 10^9\text{ cycles/s}) = 8.8 / 4 = \mathbf{2.2\text{ s}}$.
5. **Faster computer and relative performance:** Because $2.2\text{ s} < 2.5\text{ s}$, Computer B is faster by $2.5\text{ s} / 2.2\text{ s} = 25 / 22 \approx \mathbf{1.14}$.
6. **Computer A MIPS rate:** $(10 \times 10^9) / (2.5 \times 10^6) = 10{,}000 / 2.5 = \mathbf{4000\text{ MIPS}}$.
7. **Computer B MIPS rate:** $(8 \times 10^9) / (2.2 \times 10^6) = 8000 / 2.2 = 40{,}000 / 11 \approx \mathbf{3636.36\text{ MIPS}}$.

Collected results:

| Computer | CPU execution time ($T_{\text{CPU}}$) | MIPS rate |
| :- | :-: | :-: |
| Computer A | $2.5\text{ s}$ | $4000\text{ MIPS}$ |
| Computer B | $2.2\text{ s}$ | $3636.36\text{ MIPS}$ |

**Check.**
- Execution times, cycle time at $4\text{ GHz}$: $T_c = 1 / (4 \times 10^9\text{ cycles/s}) = 0.25 \times 10^{-9}\text{ s} = 0.25\text{ ns}$.
- Execution times, Computer A via $T_c$: $10 \times 10^9 \times 1.0 \times 0.25 \times 10^{-9}\text{ s} = 10 \times 1.0 \times 0.25\text{ s} = 10 \times 0.25\text{ s} = 2.5\text{ s}$.
- Execution times, Computer B via $T_c$: $8 \times 10^9 \times 1.1 \times 0.25 \times 10^{-9}\text{ s} = 8 \times 1.1 \times 0.25\text{ s} = 8 \times 0.275\text{ s} = 2.2\text{ s}$.
- MIPS rates, Computer A via $f / (\text{CPI} \times 10^6)$: $(4 \times 10^9) / (1.0 \times 10^6) = 4000\text{ MIPS}$.
- MIPS rates, Computer B via $f / (\text{CPI} \times 10^6)$: $(4 \times 10^9) / (1.1 \times 10^6) = 4000 / 1.1 \approx 3636.36\text{ MIPS}$.

**Answer.** **Computer B is faster by a factor of about 1.14**, finishing in $2.2\text{ s}$ against Computer A's $2.5\text{ s}$. Yet Computer A has the higher MIPS rate at **4000 MIPS** against Computer B's **3636.36 MIPS**. Computer B has a higher CPI, $1.1$ against $1.0$. Yet its drop from $10$ billion to $8$ billion instructions leaves fewer clock cycles, $8.8 \times 10^9$ against $10 \times 10^9$.
:::

:::widget cpu-time preset=l1-33
Raise Computer B's instruction count from 8 billion toward 10 billion and watch where the execution times flip while the MIPS rates stay unchanged.
:::

:::pitfall Choosing the higher MIPS rate {#l1-mips-pitfall}
- **Picking the computer with the higher MIPS rate.** A larger speed rating looks better at first glance. In the MIPS Rate Example, that choice picks Computer A even though Computer B finishes the program sooner with fewer instructions.
:::

### Revisiting CPI Example-2 {slides:L1-34} {#l1-cpi-example-2-revisit}

CPI Example-2 found the instruction counts and average CPIs of two code sequences, but did not yet ask which sequence finishes sooner. [Slide 34](#slide:L1-34) returns to that table and puts **particular computer** in bold to stress that $T_c$ stays the same. It asks three questions: which sequence executes the most instructions, which will be faster, and what is the CPI of each.

From the collected table of CPI Example-2, **Sequence 2** executes the most instructions. The average CPIs are **2.0** for Sequence 1 and **1.5** for Sequence 2. By Performance Equation I, execution time equals clock cycles times $T_c$, so Sequence 1 takes $10 \times T_c$ and Sequence 2 takes $9 \times T_c$. Because $T_c$ is the same for both sequences, it cancels in the ratio:

$$
\frac{T_{\text{CPU},\text{Seq 1}}}{T_{\text{CPU},\text{Seq 2}}} = \frac{10 \times T_c}{9 \times T_c} = \frac{10}{9} \approx \mathbf{1.11}
$$

So **Sequence 2 is faster** by a factor of about $1.11$. Placed side by side, [Slide 33](#slide:L1-33) and [Slide 34](#slide:L1-34) show why no single factor in Performance Equation II decides speed alone. In CPI Example-2, Sequence 2's instruction count grows by $6 / 5 = 1.2$, while its average CPI falls by a larger factor of $2.0 / 1.5 = 4 / 3 \approx 1.33$. In the MIPS Rate Example, Computer B's average CPI rises by $1.1 / 1.0 = 1.1$, while its instruction count falls by a larger factor of $10 / 8 = 1.25$.

{slides:L1-30}

:::question Weighted CPI from class fractions and a clock-rate target {#l1-q-mix-and-target}
A program of $4 \times 10^9$ instructions runs on Computer X, which has a $2.5\text{ GHz}$ clock. The instructions fall into four classes (Arithmetic, memory Load, memory Store and Branch) with these fractions:

| Instruction class | Fraction of instructions ($F_i$) | $\text{CPI}_i$ |
| :- | :-: | :-: |
| Arithmetic | $40\%$ ($0.40$) | $1$ |
| Load | $25\%$ ($0.25$) | $4$ |
| Store | $20\%$ ($0.20$) | $2$ |
| Branch | $15\%$ ($0.15$) | $3$ |

- **(a)** Find Computer X's weighted average CPI and its CPU execution time for this program.
- **(b)** Computer Y uses the same instruction set and runs the same compiled program with the same class fractions. A redesign lowers Load CPI from $4$ to $2$ while leaving the other three class CPIs unchanged. What clock rate must Computer Y have to run $1.8$ times faster than Computer X?
:::

:::solution
**Given.** Both computers execute $\text{IC} = 4 \times 10^9$ instructions; Computer X has clock rate $f_X = 2.5\text{ GHz} = 2.5 \times 10^9\text{ cycles/s}$; Computer Y must run $1.8$ times faster than Computer X.

| Instruction class | Fraction ($F_i$) | $\text{CPI}_i$ on X | $\text{CPI}_i$ on Y |
| :- | :-: | :-: | :-: |
| Arithmetic | $0.40$ | $1$ | $1$ |
| Load | $0.25$ | $4$ | $2$ |
| Store | $0.20$ | $2$ | $2$ |
| Branch | $0.15$ | $3$ | $3$ |

**Find.** (a) Computer X's weighted average CPI and CPU execution time. (b) Computer Y's required clock rate $f_Y$.

**Method.** Use the fractions branch of the weighted CPI steps, $\text{CPI} = \sum (\text{CPI}_i \times F_i)$, and Performance Equation II, $T_{\text{CPU}} = (\text{IC} \times \text{CPI}) / f$.

**(a) Computer X weighted CPI and execution time.** Apply the fractions branch and Performance Equation II to Computer X.

1. **Check fraction total:** $0.40 + 0.25 + 0.20 + 0.15 = 1.00$ ($100\%$).
2. **Weighted average CPI on X:** $\text{CPI}_X = (1 \times 0.40) + (4 \times 0.25) + (2 \times 0.20) + (3 \times 0.15) = 0.40 + 1.00 + 0.40 + 0.45 = \mathbf{2.25}$.
3. **Total clock cycles on X:** $4 \times 10^9 \times 2.25 = \mathbf{9.0 \times 10^9\text{ cycles}}$.
4. **CPU execution time on X:** $T_{\text{CPU},X} = (9.0 \times 10^9\text{ cycles}) / (2.5 \times 10^9\text{ cycles/s}) = 9.0 / 2.5 = \mathbf{3.6\text{ s}}$.

**(b) Computer Y required clock rate.** Recompute average CPI with the lower Load CPI, then solve Performance Equation II for $f_Y$.

1. **Weighted average CPI on Y:** $\text{CPI}_Y = (1 \times 0.40) + (2 \times 0.25) + (2 \times 0.20) + (3 \times 0.15) = 0.40 + 0.50 + 0.40 + 0.45 = \mathbf{1.75}$.
2. **Total clock cycles on Y:** $4 \times 10^9 \times 1.75 = \mathbf{7.0 \times 10^9\text{ cycles}}$.
3. **Target execution time on Y:** Because $1.8$ times faster means $T_{\text{CPU},X} / T_{\text{CPU},Y} = 1.8$, divide $3.6\text{ s}$ (from part (a), step 4) by $1.8$: $T_{\text{CPU},Y} = 3.6\text{ s} / 1.8 = \mathbf{2.0\text{ s}}$.
4. **Required clock rate on Y:** Rearranging Performance Equation II gives $f_Y = (\text{IC} \times \text{CPI}_Y) / T_{\text{CPU},Y} = (7.0 \times 10^9\text{ cycles}) / 2.0\text{ s} = 3.5 \times 10^9\text{ cycles/s} = \mathbf{3.5\text{ GHz}}$.

**Check.**
- Part (a) Arithmetic count: $0.40 \times 4 \times 10^9 = 1.6 \times 10^9$.
- Part (a) Load count: $0.25 \times 4 \times 10^9 = 1.0 \times 10^9$.
- Part (a) Store count: $0.20 \times 4 \times 10^9 = 0.8 \times 10^9$.
- Part (a) Branch count: $0.15 \times 4 \times 10^9 = 0.6 \times 10^9$.
- Part (a) total cycles from those counts: $(1.6 \times 1 + 1.0 \times 4 + 0.8 \times 2 + 0.6 \times 3) \times 10^9 = (1.6 + 4.0 + 1.6 + 1.8) \times 10^9 = 9.0 \times 10^9\text{ cycles}$.
- Part (a) cycle time: $T_{c,X} = 1 / (2.5 \times 10^9\text{ cycles/s}) = 0.4 \times 10^{-9}\text{ s} = 0.4\text{ ns}$.
- Part (a) execution time via $T_{c,X}$: $9.0 \times 10^9 \times 0.4 \times 10^{-9}\text{ s} = 9.0 \times 0.4\text{ s} = 3.6\text{ s}$.
- Part (b) CPI drop from lowering Load CPI by $2$ on fraction $0.25$: $2 \times 0.25 = 0.50$.
- Part (b) resulting CPI on Y: $2.25 - 0.50 = 1.75$.
- Part (b) CPI relative performance factor: $2.25 / 1.75 = 9 / 7$.
- Part (b) required clock-rate factor: $1.8 / (9 / 7) = (1.8 \times 7) / 9 = 12.6 / 9 = 1.4$.
- Part (b) required clock rate: $1.4 \times 2.5\text{ GHz} = 3.5\text{ GHz}$.

**Answer.** (a) Computer X has an average CPI of **2.25** and runs in **3.6 s**.

(b) Computer Y needs a **3.5 GHz** clock rate to run $1.8$ times faster.
:::

{slides:L1-33}

:::question When a higher MIPS rate still wins with more instructions {#l1-q-mips-boundary}
Suppose Computer P has a MIPS rate $1.25$ times as high as Computer Q for the same program.

- **(a)** By what factor can Computer P's instruction count exceed Computer Q's before the two computers tie on CPU execution time?
- **(b)** Take Computer Q at $4 \times 10^9$ instructions and $2000\text{ MIPS}$, and Computer P at $2500\text{ MIPS}$. Test one count for P below the tie and one above it. Then state when a higher MIPS rate still picks the faster computer despite unequal counts.
:::

:::solution
**Given.** $\text{MIPS}_P / \text{MIPS}_Q = 1.25$, where $\text{MIPS}_P$ and $\text{MIPS}_Q$ are the MIPS rates of Computer P and Computer Q, and $\text{IC}_P$ and $\text{IC}_Q$ are their total instruction counts. In part (b), $\text{IC}_Q = 4 \times 10^9$, $\text{MIPS}_Q = 2000\text{ MIPS}$ and $\text{MIPS}_P = 2500\text{ MIPS}$.

**Find.** (a) The ratio $\text{IC}_P / \text{IC}_Q$ at which $T_{\text{CPU},P} = T_{\text{CPU},Q}$. (b) Execution times for one count below the tie and one above it, and the general rule.

**Method.** Rearrange $\text{MIPS rate} = \text{IC} / (T_{\text{CPU}} \times 10^6)$ into $T_{\text{CPU}} = \text{IC} / (\text{MIPS rate} \times 10^6)$ and compare the ratio $T_{\text{CPU},P} / T_{\text{CPU},Q}$ against $1.0$.

**(a) Tie factor for instruction count.** Divide $T_{\text{CPU},P}$ by $T_{\text{CPU},Q}$ so the $10^6$ factors cancel:

1. **Execution-time ratio:**
$$
\frac{T_{\text{CPU},P}}{T_{\text{CPU},Q}} = \frac{\text{IC}_P / (\text{MIPS}_P \times 10^6)}{\text{IC}_Q / (\text{MIPS}_Q \times 10^6)} = \frac{\text{IC}_P / \text{IC}_Q}{\text{MIPS}_P / \text{MIPS}_Q}
$$
2. **Set the tie condition ($T_{\text{CPU},P} / T_{\text{CPU},Q} = 1.0$):** substituting $\text{MIPS}_P / \text{MIPS}_Q = 1.25$ gives $(\text{IC}_P / \text{IC}_Q) / 1.25 = 1.0$, so $\text{IC}_P / \text{IC}_Q = 1.0 \times 1.25 = \mathbf{1.25}$.

**(b) Testing both sides of the tie and the general rule.** First find Computer Q's execution time and P's tie count, then test one count below the tie and one above it.

1. **Confirm MIPS ratio:** $2500 / 2000 = 25 / 20 = 1.25$.
2. **Computer Q execution time:** $T_{\text{CPU},Q} = (4 \times 10^9) / (2000 \times 10^6) = 4000 / 2000 = \mathbf{2.0\text{ s}}$.
3. **Tie count for Computer P:** $1.25 \times 4 \times 10^9 = \mathbf{5 \times 10^9}$ instructions.
4. **Below the tie ($\text{IC}_P = 4.5 \times 10^9$):** $T_{\text{CPU},P} = (4.5 \times 10^9) / (2500 \times 10^6) = 4500 / 2500 = 9 / 5 = \mathbf{1.8\text{ s}}$. Because $1.8\text{ s} < 2.0\text{ s}$, Computer P still finishes faster even though it runs more instructions than Q.
5. **Above the tie ($\text{IC}_P = 6 \times 10^9$):** $T_{\text{CPU},P} = (6 \times 10^9) / (2500 \times 10^6) = 6000 / 2500 = 12 / 5 = \mathbf{2.4\text{ s}}$. Because $2.4\text{ s} > 2.0\text{ s}$, Computer P finishes slower and the higher MIPS rate misleads.

Collected comparison against Computer Q ($T_{\text{CPU},Q} = 2.0\text{ s}$):

| Case | $\text{IC}_P$ | Count ratio $\text{IC}_P / \text{IC}_Q$ | $T_{\text{CPU},P}$ | Faster computer |
| :- | :-: | :-: | :-: | :- |
| Below tie | $4.5 \times 10^9$ | $4.5 / 4 = 1.125$ | $1.8\text{ s}$ | Computer P |
| At tie | $5 \times 10^9$ | $5 / 4 = 1.25$ | $2.0\text{ s}$ | Tie |
| Above tie | $6 \times 10^9$ | $6 / 4 = 1.5$ | $2.4\text{ s}$ | Computer Q |

**Why.**
1. From step 1 of part (a), $T_{\text{CPU},P} < T_{\text{CPU},Q}$ holds whenever $\text{IC}_P / \text{IC}_Q < \text{MIPS}_P / \text{MIPS}_Q$.
2. In the below-tie row, P's count ratio is $1.125$, which stays below its MIPS ratio of $1.25$, so P wins.
3. In the above-tie row, P's count ratio is $1.5$, which exceeds $1.25$, so P loses.

**Common wrong answer.** "Whenever two computers have different instruction counts, the higher MIPS rate always picks the slower computer." That claim tempts because Slide 33 shows unequal counts making the higher MIPS rate lose. Step 4 proves unequal counts alone are not enough. Computer P runs more instructions than Q, yet stays faster whenever its count ratio stays below its MIPS ratio.

**Check.**
- Part (a) tie count check: at $5 \times 10^9$ instructions, $T_{\text{CPU},P} = (5 \times 10^9) / (2500 \times 10^6) = 5000 / 2500 = 2.0\text{ s}$, matching $T_{\text{CPU},Q}$.
- Part (b) below-tie ratio check: $T_{\text{CPU},P} / T_{\text{CPU},Q} = 1.125 / 1.25 = 0.9$, giving $0.9 \times 2.0\text{ s} = 1.8\text{ s}$.
- Part (b) above-tie ratio check: $T_{\text{CPU},P} / T_{\text{CPU},Q} = 1.5 / 1.25 = 1.2$, giving $1.2 \times 2.0\text{ s} = 2.4\text{ s}$.

**Answer.** (a) Computer P can run up to **1.25** times as many instructions as Computer Q before they tie.

(b) At $4.5 \times 10^9$ instructions, P takes **1.8 s** and still beats Q's **2.0 s**; at $6 \times 10^9$ instructions, P takes **2.4 s** and loses. With unequal counts, the higher MIPS rate still picks the faster computer whenever its instruction-count ratio is strictly less than its MIPS-rate ratio.
:::

## Quick Revision: CPI, Performance Equation II and the MIPS Rate {slides:none} {#l1-rev-cpi-mips}

:::recap Core equations and rules {#l1-rev-cpi-mips-card}
| Concept | Key formula or rule | Where |
| :- | :- | :- |
| Performance Equation II | ==$T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c = (\text{IC} \times \text{CPI}) / f$== | [Performance Equation II](#l1-perf-eq-2) |
| Relative performance | Computer 1 is $S$ times faster than Computer 2 when ==$T_{\text{CPU},2} / T_{\text{CPU},1} = S$== | [CPI Example-1](#l1-cpi-example-1) |
| Weighted average CPI | ==$\text{CPI} = \sum (\text{CPI}_i \times \text{IC}_i) / \text{IC} = \sum (\text{CPI}_i \times F_i)$== | [Weighted average CPI](#l1-weighted-cpi) |
| Two sequences on one computer | Clock cycle time $T_c$ cancels, so ==fewer total clock cycles wins== | [Revisit](#l1-cpi-example-2-revisit) |
| MIPS rate | ==$\text{MIPS rate} = \text{IC} / (T_{\text{CPU}} \times 10^6) = f / (\text{CPI} \times 10^6)$== | [MIPS rate](#l1-mips-rate) |
| When a higher MIPS rate can be trusted | Safe without checking counts only when ==$\text{IC}$ is the same== | [MIPS rate](#l1-mips-rate) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| CPU execution time | execution time | #l1-perf-eq-2 | Time the processor spends running a program's instructions, excluding I/O waits and other programs. |
| clock cycle time | cycle time; clock period | #l1-perf-eq-2 | Duration of one processor clock cycle, typically in nanoseconds or picoseconds. |
| clock cycle | clock tick | #l1-cpi-performance-equation-mips | One tick of the processor's internal clock; hardware steps forward cycle by cycle. |
| clock rate | clock frequency | #l1-perf-eq-2 | Number of clock cycles per second, equal to $1 / T_c$ and measured in MHz or GHz. |
| instruction count | IC | #l1-perf-eq-2 | Total number of machine instructions executed while running a program. |
| average CPI | CPI; cycles per instruction | #l1-perf-eq-2 | Average number of clock cycles required per executed instruction for a program. |
| Performance Equation II | second performance equation | #l1-perf-eq-2 | The three-factor equation $T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c = (\text{IC} \times \text{CPI}) / f$. |
| relative performance | speedup | #l1-cpi-example-1 | Ratio of two computers' performances, equal to the inverse ratio of their CPU execution times. |
| instruction set | | #l1-cpi-example-1 | The list of machine instructions that a processor understands and can execute. |
| weighted average CPI | | #l1-weighted-cpi | Program CPI found by weighting each instruction class's CPI by its fraction of executed instructions. |
| MIPS rate | millions of instructions per second | #l1-mips-rate | Instruction execution rate equal to $\text{IC} / (T_{\text{CPU}} \times 10^6)$; distinct from the MIPS instruction set. |
| Sequence 1 | | | hide |
| Sequence 2 | | | hide |
| Computer A | | | hide |
| Computer B | | | hide |
| particular computer | | | hide |
:::
