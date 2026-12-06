# Introduction and CPU Performance Measurement {slides:L1-1} {#l1-introduction-and-cpu-performance-measure}

A computer architect needs clear ways to measure how fast a central processing unit (CPU) runs a program. This chapter introduces the main hardware performance trends and the basic parts of a computer. It then develops the equations that compare processors and code sequences by execution time.

## CPI, the Second Performance Equation and the MIPS Rate {slides:L1-28} {#l1-cpi-performance-equation-mips}

Counting how many clock ticks a program needs tells you its run time once you know how long one tick lasts. That view is awkward for a programmer or compiler writer, because software is written in instructions, not raw clock ticks. Different instructions also take different numbers of clock ticks to finish. Knowing only how many instructions a program runs therefore leaves out how much work each instruction costs.

:::keyidea Three factors control CPU execution time {#l1-three-factors-idea}
A program's execution time is the product of three factors: instruction count, average cycles per instruction and clock cycle time. Improving one factor can still slow a program down if another factor grows by a larger proportion.
:::

### Deriving the Second Performance Equation {#l1-perf-eq-2}

To connect software instructions to wall-clock time, we split total clock cycles into two pieces. First, name the five quantities this section uses:

- **CPU execution time** ($T_{\text{CPU}}$): the time the processor spends running a program's instructions, in seconds.
- **Clock cycle time** ($T_c$): the duration of one clock cycle, in seconds, nanoseconds ($\text{ns} = 10^{-9}\text{ s}$) or picoseconds ($\text{ps} = 10^{-12}\text{ s}$).
- **Clock rate** ($f$): the number of clock cycles per second, measured in $\text{MHz}$ ($10^6\text{ cycles/s}$) or $\text{GHz}$ ($10^9\text{ cycles/s}$), where $f = 1 / T_c$.
- **Instruction count** (IC): the total number of machine instructions executed while running the program, written $\text{IC}$ in equations.
- **Average cycles per instruction** (CPI): the average number of clock cycles required per executed instruction, written $\text{CPI}$ in equations.

Start with a small concrete case. Suppose a program executes $1000$ instructions, each instruction takes $2$ clock cycles on average, and each clock cycle lasts $1\text{ ns}$. The program needs $1000 \times 2 = 2000\text{ cycles}$ in total. Multiplying by $1\text{ ns}$ per cycle gives $2000 \times 1\text{ ns} = 2000\text{ ns}$, or $2\ \mu\text{s}$ ($2$ microseconds).

[Slide 28](#slide:L1-28) derives this three-factor rule from Performance Equation I. That earlier equation states that CPU execution time equals total CPU clock cycles multiplied by clock cycle time:

$$
\frac{\text{seconds}}{\text{program}} = \frac{\text{cycles}}{\text{program}} \times \frac{\text{seconds}}{\text{cycle}}
$$

Total clock cycles equal the number of executed instructions multiplied by the average cycles per instruction:

$$
\frac{\text{cycles}}{\text{program}} = \frac{\text{instructions}}{\text{program}} \times \frac{\text{cycles}}{\text{instruction}}
$$

Substituting this product into Performance Equation I gives **Performance Equation II**:

$$
\frac{\text{seconds}}{\text{program}} = \frac{\text{instructions}}{\text{program}} \times \frac{\text{cycles}}{\text{instruction}} \times \frac{\text{seconds}}{\text{cycle}}
$$

Check the units across the right-hand side. Instructions in the first numerator cancel with instruction in the second denominator. Cycles in the second numerator cancel with cycle in the third denominator, leaving seconds per program. {{fig:l1-perf-eq-breakdown}} puts the three factors, the unit cancellations and our small case side by side.

:::diagram l1-perf-eq-breakdown
Breakdown of Performance Equation II into instruction count, average CPI and clock cycle time, with unit cancellation and the small example.
:::

:::explain
The top row breaks CPU execution time in green into three factors. They are instruction count in blue, average CPI in amber and clock cycle time in violet. Read left to right along the grey dashed arcs on top to see instructions cancel first and cycles cancel next. The blue brace under the blue and amber boxes groups $\text{IC} \times \text{CPI}$ back into CPU clock cycles from Performance Equation I. In the bottom row, trace the small example across the four columns. Multiply $1000$ instructions in the blue box by $2$ cycles per instruction in the amber box to get $2000$ cycles under the brace. Then multiply by $1\text{ ns}$ per cycle in the violet box to read $2000\text{ ns}$, or $2\ \mu\text{s}$, in the green box.
:::

Think of it like this: timing a walk takes three numbers multiplied together. Count the steps as instruction count, heartbeats per step as average CPI, and seconds per heartbeat as clock cycle time. The analogy breaks at one point. In a processor, shortening the clock cycle often changes the hardware design, which can change how many cycles instructions need.

Since $T_c = 1 / f$, multiplying by $T_c$ is the same as dividing by clock rate $f$. Both forms of the equation appear in exam problems.

:::formula Performance Equation II {#l1-perf-eq-2-formula}
$$
T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c = \frac{\text{IC} \times \text{CPI}}{f}
$$
In our small example, $\text{IC} = 1000$, $\text{CPI} = 2$ and $T_c = 1\text{ ns}$ (so $f = 1\text{ GHz}$), giving $T_{\text{CPU}} = 2000\text{ ns}$.
:::

### Comparing Two Computers with the Same Instruction Set {slides:L1-29} {#l1-cpi-example-1}

A computer with a shorter clock cycle can still need more cycles per instruction than a rival machine. To decide which machine finishes a program sooner, we use **relative performance**, where performance equals $1 / T_{\text{CPU}}$. Saying Machine 1 is faster than Machine 2 by a speedup factor $S$ means $\text{Performance}_1 / \text{Performance}_2 = T_{\text{CPU},2} / T_{\text{CPU},1} = S$.

:::example CPI Example-1: comparing Computer A and Computer B {#l1-ex-cpi-1}
**Given.** From [Slide 29](#slide:L1-29), two computers run the same program compiled for the same instruction set, so both execute the same instruction count $\text{IC}$.

| Machine | Clock cycle time ($T_c$) | Average $\text{CPI}$ |
| :- | :-: | :-: |
| Computer A | $10\text{ ns}$ | $2.0$ |
| Computer B | $20\text{ ns}$ | $1.2$ |

**Find.** Which computer is faster for this program, and by what factor.

**Method.** Compute each computer's CPU execution time from $T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c$, identify the smaller time as faster, and divide the slower time by the faster time so $\text{IC}$ cancels.

1. **Computer A execution time:** $T_{\text{CPU},A} = \text{IC} \times 2.0 \times 10\text{ ns} = \mathbf{20 \times \text{IC}\text{ ns}}$.
2. **Computer B execution time:** $T_{\text{CPU},B} = \text{IC} \times 1.2 \times 20\text{ ns} = \mathbf{24 \times \text{IC}\text{ ns}}$.
3. **Compare times:** Because $\text{IC} > 0$, we have $20 \times \text{IC}\text{ ns} < 24 \times \text{IC}\text{ ns}$, so Computer A finishes first.
4. **Relative performance:**
$$
\frac{\text{Performance}_A}{\text{Performance}_B} = \frac{T_{\text{CPU},B}}{T_{\text{CPU},A}} = \frac{24 \times \text{IC}\text{ ns}}{20 \times \text{IC}\text{ ns}} = \frac{24}{20} = \mathbf{1.2}
$$

**Check.** Compare the two factor ratios separately. Computer A's clock cycle is $20\text{ ns} / 10\text{ ns} = 2.0$ times shorter than Computer B's, while Computer A uses $2.0 / 1.2 = 5/3$ times as many cycles per instruction. Combining both ratios gives $2.0 / (5/3) = 2.0 \times (3/5) = 6/5 = 1.2$, matching step 4.

**Answer.** **Computer A is 1.2 times faster than Computer B.** Having a lower CPI did not make Computer B faster because its clock cycle was twice as long.
:::

:::widget cpu-time preset=l1-29
Lower Computer B's clock cycle time from 20 ns toward 15 ns and watch which machine wins as the execution times cross.
:::

### Weighted Average CPI Across Instruction Classes {slides:L1-30} {#l1-weighted-cpi}

Inside a real program, simple operations such as integer addition finish faster than multiplications or memory loads. Rather than tracking each instruction individually, we group instructions into $n$ classes, where every instruction in class $i$ takes $\text{CPI}_i$ clock cycles.

Take a tiny program with $3$ integer adds that take $1$ cycle each and $1$ multiply that takes $5$ cycles. The $3$ adds use $3 \times 1 = 3\text{ cycles}$ and the $1$ multiply uses $1 \times 5 = 5\text{ cycles}$, giving $3 + 5 = 8\text{ cycles}$ across $3 + 1 = 4$ instructions. Dividing $8$ cycles by $4$ instructions gives an average CPI of $2.0$. Taking a plain unweighted average of $1$ and $5$ would give $(1 + 5)/2 = 6/2 = 3.0$, which is wrong because adds run three times as often as multiplies.

:::keyidea Weight each class by how often it runs {#l1-weighted-cpi-idea}
A program's average CPI weights each instruction class by its share of executed instructions, not by averaging the class cycle counts equally.
:::

On [Slide 30](#slide:L1-30), the executed count of class $i$ is written **Instruction Count**$_i$ (shortened to $\text{IC}_i$ here), and its fraction of all executed instructions is $F_i = \text{IC}_i / \text{IC}$. Exam problems supply either raw counts $\text{IC}_i$ or mix percentages $F_i$.

:::steps Computing weighted average CPI and comparing execution times {#l1-weighted-cpi-steps}
Use this sequence whether the problem gives raw instruction counts or mix percentages.

1. **List every instruction class.** Record the $n$ classes with each class's cycle count $\text{CPI}_i$ and either its executed count $\text{IC}_i$ or its fraction $F_i$.
2. **Compute average CPI.**
   - *When instruction counts $\text{IC}_i$ are given:* add the counts to get total $\text{IC}$, compute $\text{Clock Cycles} = \sum_{i=1}^{n} (\text{CPI}_i \times \text{IC}_i)$, and divide $\text{CPI} = \text{Clock Cycles} / \text{IC}$.
   - *When fractions or percentages $F_i$ are given:* check that all $F_i$ add to $1$ ($100\%$), then compute $\text{CPI} = \sum_{i=1}^{n} (\text{CPI}_i \times F_i)$.
3. **Compare execution times.**
   - *Same computer (identical $T_c$):* compare total clock cycles directly, because $T_c$ cancels in the ratio.
   - *Different computers or different clocks:* compute $T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c$ (or $\text{IC} \times \text{CPI} / f$) for each machine before taking the ratio.
:::

Putting both forms from [Slide 30](#slide:L1-30) together gives the **weighted average CPI** formulas.

:::formula Total clock cycles and weighted average CPI {#l1-weighted-cpi-formula}
$$
\text{Clock Cycles} = \sum_{i=1}^{n} \left(\text{CPI}_i \times \text{IC}_i\right)
$$
$$
\text{CPI} = \frac{\text{Clock Cycles}}{\text{IC}} = \sum_{i=1}^{n} \left(\text{CPI}_i \times \frac{\text{IC}_i}{\text{IC}}\right)
$$
In our tiny program ($n = 2$), $\text{CPI}_1 = 1$ with $\text{IC}_1 = 3$ ($F_1 = 0.75$) and $\text{CPI}_2 = 5$ with $\text{IC}_2 = 1$ ($F_2 = 0.25$), giving $8\text{ cycles}$ and $\text{CPI} = 2.0$.
:::

### Worked Example: Comparing Two Code Sequences {slides:L1-31} {#l1-cpi-example-2}

A compiler can translate the same source program into different sequences of machine instructions on one computer. {{fig:l1-cpi-seq-compare}} shows the two code sequences from [Slide 31](#slide:L1-31), where the sequence with more instructions finishes in fewer clock cycles.

:::diagram l1-cpi-seq-compare
CPI Example-2 from Slide 31: instruction counts (top) and total clock cycles (bottom) for Sequence 1 and Sequence 2 by instruction class.
:::

:::explain
The figure splits the Slide 31 comparison into two panels. Blue stands for Class A at $1$ cycle per instruction, amber for Class B at $2$ cycles and red for Class C at $3$ cycles. Start at Panel (a), which stacks instruction counts: Sequence 2 reaches $6$ instructions and extends past Sequence 1's $5$. Next look at Panel (b), where each bar scales by cycle cost. Sequence 2 shrinks to $9$ cycles in green, finishing ahead of Sequence 1's $10$ cycles. Check the red Class C block in Panel (b). Cutting Class C from $6$ cycles to $3$ saves $3$ cycles, while the blue Class A block grows from $2$ to $4$ cycles. That leaves a net saving of $1$ cycle.
:::

:::example CPI Example-2: two code sequences on one computer {#l1-ex-cpi-2}
**Given.** From [Slide 31](#slide:L1-31), a compiler designer compares two code sequences using instruction classes A, B and C. Both sequences run on one particular computer, so they share one clock cycle time $T_c$.

| Class | CPI for class ($\text{CPI}_i$) | IC in Sequence 1 | IC in Sequence 2 |
| :- | :-: | :-: | :-: |
| Class A | $1$ | $2$ | $4$ |
| Class B | $2$ | $1$ | $1$ |
| Class C | $3$ | $2$ | $1$ |

**Find.** Total instruction count, total clock cycles and weighted average CPI for each sequence.

**Method.** Follow the counts branch of the weighted CPI steps: sum $\text{IC}_i$ for total $\text{IC}$, sum $\text{CPI}_i \times \text{IC}_i$ for total clock cycles, and divide clock cycles by $\text{IC}$.

1. **Sequence 1 instruction count:** $\text{IC}_1 = 2 + 1 + 2 = \mathbf{5}$.
2. **Sequence 1 clock cycles:** $(2 \times 1) + (1 \times 2) + (2 \times 3) = 2 + 2 + 6 = \mathbf{10\text{ cycles}}$.
3. **Sequence 1 average CPI:** $10 / 5 = \mathbf{2.0}$.
4. **Sequence 2 instruction count:** $\text{IC}_2 = 4 + 1 + 1 = \mathbf{6}$.
5. **Sequence 2 clock cycles:** $(4 \times 1) + (1 \times 2) + (1 \times 3) = 4 + 2 + 3 = \mathbf{9\text{ cycles}}$.
6. **Sequence 2 average CPI:** $9 / 6 = \mathbf{1.5}$.

Collected results:

| Sequence | Total $\text{IC}$ | Total clock cycles | Average $\text{CPI}$ |
| :- | :-: | :-: | :-: |
| Sequence 1 | $5$ | $10\text{ cycles}$ | $2.0$ |
| Sequence 2 | $6$ | $9\text{ cycles}$ | $1.5$ |

**Check.**
- Sequence 1 class fractions from $2/5$, $1/5$ and $2/5$ are $0.4$, $0.2$ and $0.4$.
- Sequence 1 fraction-weighted CPI: $(1 \times 0.4) + (2 \times 0.2) + (3 \times 0.4) = 0.4 + 0.4 + 1.2 = 2.0$.
- Sequence 1 cycles from that CPI: $5 \times 2.0 = 10\text{ cycles}$.
- Trade-off to Sequence 2 removes $1$ Class C instruction and adds $2$ Class A instructions, changing $\text{IC}$ to $5 + 2 - 1 = 7 - 1 = 6$.
- That same swap removes $3$ cycles and adds $2$ cycles, changing total cycles to $10 + 2 - 3 = 12 - 3 = 9\text{ cycles}$.

**Answer.** **Sequence 1 runs 5 instructions in 10 cycles, with an average CPI of 2.0.** **Sequence 2 runs 6 instructions in 9 cycles, with an average CPI of 1.5.**
:::

:::widget weighted-cpi preset=l1-31
Change Sequence 2's Class A count from 4 to 5 and watch whether adding one more fast instruction still beats Sequence 1 on total cycles.
:::

### The MIPS Rate and Why It Can Mislead {slides:L1-32} {#l1-mips-rate}

Instead of reporting execution time in seconds, hardware vendors often report millions of instructions per second (MIPS). Watch for two meanings of that name in this course. Here, the **MIPS rate** ([Slide 32](#slide:L1-32) writes **Million of instructions per second**) specifies an instruction execution rate. From Lecture 4 onward, MIPS also names the processor instruction set architecture we study. These notes write "MIPS rate" for the speed metric so the two never mix.

Try a small concrete case first. Suppose a computer executes $200 \times 10^6$ instructions in $0.5\text{ s}$. Dividing $200 \times 10^6$ by $0.5\text{ s}$ gives $400 \times 10^6$ instructions per second, or a MIPS rate of $400$.

:::keyidea What the MIPS rate actually measures {#l1-mips-rate-idea}
The MIPS rate measures how quickly a processor retires instructions, not how quickly it finishes the program. A higher MIPS rate reliably identifies the faster computer only when both computers execute the same number of instructions.
:::

[Slide 32](#slide:L1-32) defines the MIPS rate as instruction count divided by execution time times $10^6$. The slide writes: **Faster computer have higher MIPS rating.** To see when that statement holds and when it fails, substitute $T_{\text{CPU}} = (\text{IC} \times \text{CPI}) / f$ into the definition:

$$
\text{MIPS rate} = \frac{\text{IC}}{T_{\text{CPU}} \times 10^6} = \frac{\text{IC}}{\left(\dfrac{\text{IC} \times \text{CPI}}{f}\right) \times 10^6} = \frac{f}{\text{CPI} \times 10^6}
$$

Notice that $\text{IC}$ cancels out completely. When two computers run the same instruction count $\text{IC}$ for a program, a shorter $T_{\text{CPU}}$ always makes $\text{IC} / (T_{\text{CPU}} \times 10^6)$ larger. In that case, the faster computer has the higher MIPS rate. Whenever two computers (or two compiler outputs) execute different instruction counts, the MIPS rate ignores that difference and can point to the slower option.

:::formula MIPS rate {#l1-mips-rate-formula}
$$
\text{MIPS rate} = \frac{\text{IC}}{T_{\text{CPU}} \times 10^6} = \frac{f}{\text{CPI} \times 10^6}
$$
In our small example, $\text{IC} = 200 \times 10^6$ and $T_{\text{CPU}} = 0.5\text{ s}$, giving $\text{MIPS rate} = (200 \times 10^6) / (0.5 \times 10^6) = 200 / 0.5 = 400\text{ MIPS}$.
:::

### Worked Example: When a Higher MIPS Rate Loses {slides:L1-33} {#l1-mips-example}

[Slide 33](#slide:L1-33) tests the Slide 32 claim directly. Two computers run the same program at the same $4\text{ GHz}$ clock rate, but with different instruction counts and CPIs.

:::example MIPS Rate Example: Computer A versus Computer B {#l1-ex-mips-rate}
**Given.** From [Slide 33](#slide:L1-33), measurements for a given program on two computers:

| Measurement | Computer A | Computer B |
| :- | :-: | :-: |
| Instruction count ($\text{IC}$) | $10 \times 10^9$ ($10\text{ billion}$) | $8 \times 10^9$ ($8\text{ billion}$) |
| Clock rate ($f$) | $4\text{ GHz}$ ($4 \times 10^9\text{ cycles/s}$) | $4\text{ GHz}$ ($4 \times 10^9\text{ cycles/s}$) |
| Average $\text{CPI}$ | $1.0$ | $1.1$ |

**Find.** Which computer is faster for this program, by what factor, and each computer's MIPS rate.

**Method.** Compute each computer's CPU execution time from $T_{\text{CPU}} = (\text{IC} \times \text{CPI}) / f$ to find the faster machine, then compute each MIPS rate from $\text{IC} / (T_{\text{CPU}} \times 10^6)$.

1. **Computer A clock cycles:** $10 \times 10^9 \times 1.0 = \mathbf{10 \times 10^9\text{ cycles}}$.
2. **Computer A execution time:** $(10 \times 10^9\text{ cycles}) / (4 \times 10^9\text{ cycles/s}) = 10 / 4 = \mathbf{2.5\text{ s}}$.
3. **Computer B clock cycles:** $8 \times 10^9 \times 1.1 = \mathbf{8.8 \times 10^9\text{ cycles}}$.
4. **Computer B execution time:** $(8.8 \times 10^9\text{ cycles}) / (4 \times 10^9\text{ cycles/s}) = 8.8 / 4 = \mathbf{2.2\text{ s}}$.
5. **Faster computer and speedup:** Because $2.2\text{ s} < 2.5\text{ s}$, Computer B is faster by $2.5\text{ s} / 2.2\text{ s} = 25 / 22 \approx \mathbf{1.14}$.
6. **Computer A MIPS rate:** $(10 \times 10^9) / (2.5 \times 10^6) = 10{,}000 / 2.5 = \mathbf{4000\text{ MIPS}}$.
7. **Computer B MIPS rate:** $(8 \times 10^9) / (2.2 \times 10^6) = 8000 / 2.2 = 40{,}000 / 11 \approx \mathbf{3636.36\text{ MIPS}}$.

Collected results:

| Machine | Execution time ($T_{\text{CPU}}$) | MIPS rate |
| :- | :-: | :-: |
| Computer A | $2.5\text{ s}$ | $4000\text{ MIPS}$ |
| Computer B | $2.2\text{ s}$ | $3636.36\text{ MIPS}$ |

**Check.**
- Clock cycle time at $4\text{ GHz}$: $T_c = 1 / (4 \times 10^9\text{ cycles/s}) = 0.25\text{ ns}$.
- Computer A execution time via $T_c$: $10 \times 10^9 \times 1.0 \times 0.25 \times 10^{-9}\text{ s} = 2.5\text{ s}$.
- Computer B execution time via $T_c$: $8 \times 10^9 \times 1.1 \times 0.25 \times 10^{-9}\text{ s} = 8 \times 0.275\text{ s} = 2.2\text{ s}$.
- Computer A MIPS rate via $f / (\text{CPI} \times 10^6)$: $(4 \times 10^9) / (1.0 \times 10^6) = 4000\text{ MIPS}$.
- Computer B MIPS rate via $f / (\text{CPI} \times 10^6)$: $(4 \times 10^9) / (1.1 \times 10^6) = 4000 / 1.1 \approx 3636.36\text{ MIPS}$.

**Answer.** **Computer B is faster by a factor of about 1.14**, finishing in $2.2\text{ s}$ against Computer A's $2.5\text{ s}$. Yet Computer A has the higher MIPS rate at **4000 MIPS** against Computer B's **3636.36 MIPS**. Computer B wins because it needs $10 - 8 = 2$ billion fewer instructions for the same program.
:::

:::widget cpu-time preset=l1-33
Raise Computer B's instruction count from 8 billion toward 10 billion and watch where the execution times flip while the MIPS rates stay unchanged.
:::

### Revisiting the Two Code Sequences {slides:L1-34} {#l1-cpi-example-2-revisit}

[Slide 34](#slide:L1-34) returns to the two sequences from [Slide 31](#slide:L1-31) and puts **particular computer** in bold to stress that $T_c$ does not change between them. Using the values collected in CPI Example-2, we answer the three questions on [Slide 34](#slide:L1-34) directly:

1. **Which code sequence executes the most instructions?** **Sequence 2** executes $6$ instructions against Sequence 1's $5$.
2. **Which will be faster?** Since both run on the same computer, $T_c$ cancels in the execution-time ratio, so total clock cycles decide the winner. **Sequence 2 is faster** because $9\text{ cycles} < 10\text{ cycles}$, giving a speedup of $10 / 9 \approx \mathbf{1.11}$.
3. **What is the CPI for each sequence?** Sequence 1 has an average CPI of **2.0**, and Sequence 2 has an average CPI of **1.5**.

Placed side by side, [Slide 33](#slide:L1-33) and [Slide 34](#slide:L1-34) show why no single factor in Performance Equation II decides speed alone. In CPI Example-2, Sequence 2 wins despite a higher instruction count because its average CPI falls more sharply. In the MIPS Rate Example, Computer B wins despite a higher average CPI and lower MIPS rate because its instruction count falls more sharply.

:::pitfall Three mistakes to avoid {#l1-cpi-mips-pitfalls}
- **Averaging class CPIs without weights.** Computing $(1 + 2 + 3)/3 = 6/3 = 2.0$ is tempting because you skip the instruction counts. For Sequence 2 on Slide 31, that wrong CPI predicts $6 \times 2.0 = 12\text{ cycles}$ instead of $9\text{ cycles}$, making Sequence 1 ($10\text{ cycles}$) look faster when Sequence 2 actually wins.
- **Choosing the computer with the higher MIPS rate.** A larger speed rating looks better at first glance. On Slide 33, Computer A reaches $4000\text{ MIPS}$ against Computer B's $3636.36\text{ MIPS}$, yet Computer A finishes slower ($2.5\text{ s}$ against $2.2\text{ s}$) because it executes $10$ billion instructions instead of $8$ billion.
- **Assuming fewer instructions means faster execution.** A shorter instruction list feels like less work. On Slide 34, Sequence 1 has $5$ instructions against Sequence 2's $6$, yet Sequence 1 spends $6$ cycles on two Class C instructions and takes $10\text{ cycles}$ against Sequence 2's $9\text{ cycles}$.
:::

{slides:L1-30}

:::question Weighted CPI from an instruction mix and a clock-rate target {#l1-q-mix-and-target}
A program of $4 \times 10^9$ instructions runs on Computer X, which has a $2.5\text{ GHz}$ clock. The instructions fall into four classes with this mix:

| Instruction class | Share of instructions ($F_i$) | $\text{CPI}_i$ |
| :- | :-: | :-: |
| Arithmetic | $40\%$ | $1$ |
| Load | $25\%$ | $4$ |
| Store | $20\%$ | $2$ |
| Branch | $15\%$ | $3$ |

- **(a)** Find Computer X's weighted average CPI and its CPU execution time for this program.
- **(b)** Computer Y uses the same instruction set and runs the same compiled program with the same mix. A redesign lowers Load CPI from $4$ to $2$ while leaving the other three class CPIs unchanged. What clock rate must Computer Y have to run $1.8$ times faster than Computer X?
:::

:::solution
**Given.** Total instruction count $\text{IC} = 4 \times 10^9$ on both computers; Computer X clock rate $f_X = 2.5\text{ GHz} = 2.5 \times 10^9\text{ cycles/s}$; instruction mix $F_{\text{Arith}} = 0.40$ ($\text{CPI} = 1$), $F_{\text{Load}} = 0.25$ ($\text{CPI} = 4$ on X, $2$ on Y), $F_{\text{Store}} = 0.20$ ($\text{CPI} = 2$), $F_{\text{Branch}} = 0.15$ ($\text{CPI} = 3$); target speedup of Y over X is $1.8$.

**Find.** (a) Computer X's weighted average CPI and CPU execution time. (b) Computer Y's required clock rate $f_Y$.

**Method.** Use the percentages branch of the weighted CPI formula, $\text{CPI} = \sum (\text{CPI}_i \times F_i)$, and Performance Equation II, $T_{\text{CPU}} = (\text{IC} \times \text{CPI}) / f$.

**(a) Computer X weighted CPI and execution time.** First verify the shares sum to $1$, then weight each class CPI and divide total cycles by $f_X$.

1. **Check mix total:** $0.40 + 0.25 + 0.20 + 0.15 = 1.00$ ($100\%$).
2. **Weighted average CPI on X:** $\text{CPI}_X = (1 \times 0.40) + (4 \times 0.25) + (2 \times 0.20) + (3 \times 0.15) = 0.40 + 1.00 + 0.40 + 0.45 = \mathbf{2.25}$.
3. **Total clock cycles on X:** $4 \times 10^9 \times 2.25 = \mathbf{9.0 \times 10^9\text{ cycles}}$.
4. **CPU execution time on X:** $T_{\text{CPU},X} = (9.0 \times 10^9\text{ cycles}) / (2.5 \times 10^9\text{ cycles/s}) = 9.0 / 2.5 = \mathbf{3.6\text{ s}}$.

**(b) Computer Y required clock rate.** Compute Computer Y's new average CPI, find the target execution time $T_{\text{CPU},Y} = T_{\text{CPU},X} / 1.8$, and solve $f_Y = (\text{IC} \times \text{CPI}_Y) / T_{\text{CPU},Y}$.

1. **Weighted average CPI on Y:** $\text{CPI}_Y = (1 \times 0.40) + (2 \times 0.25) + (2 \times 0.20) + (3 \times 0.15) = 0.40 + 0.50 + 0.40 + 0.45 = \mathbf{1.75}$.
2. **Total clock cycles on Y:** $4 \times 10^9 \times 1.75 = \mathbf{7.0 \times 10^9\text{ cycles}}$.
3. **Target execution time on Y:** $T_{\text{CPU},Y} = 3.6\text{ s} / 1.8 = \mathbf{2.0\text{ s}}$.
4. **Required clock rate on Y:** $f_Y = (7.0 \times 10^9\text{ cycles}) / 2.0\text{ s} = 3.5 \times 10^9\text{ cycles/s} = \mathbf{3.5\text{ GHz}}$.

**Check.**
- Part (a) class counts out of $4 \times 10^9$: Arithmetic $1.6 \times 10^9$, Load $1.0 \times 10^9$, Store $0.8 \times 10^9$ and Branch $0.6 \times 10^9$.
- Part (a) total cycles from those counts: $(1.6 \times 1 + 1.0 \times 4 + 0.8 \times 2 + 0.6 \times 3) \times 10^9 = (1.6 + 4.0 + 1.6 + 1.8) \times 10^9 = 9.0 \times 10^9\text{ cycles}$.
- Part (a) cycle time $T_{c,X} = 1 / (2.5 \times 10^9\text{ cycles/s}) = 0.4\text{ ns}$, so $T_{\text{CPU},X} = 9.0 \times 10^9 \times 0.4 \times 10^{-9}\text{ s} = 3.6\text{ s}$.
- Part (b) CPI reduction: cutting Load CPI by $2$ on $25\%$ of instructions drops CPI by $2 \times 0.25 = 0.50$, giving $2.25 - 0.50 = 1.75$.
- Part (b) CPI speedup factor: $2.25 / 1.75 = 9 / 7$.
- Part (b) required clock-rate factor: $1.8 / (9 / 7) = 1.8 \times 7 / 9 = 12.6 / 9 = 1.4$.
- Part (b) required clock rate: $1.4 \times 2.5\text{ GHz} = 3.5\text{ GHz}$.

**Answer.** (a) Computer X has an average CPI of **2.25** and runs in **3.6 s**.

(b) Computer Y needs a **3.5 GHz** clock rate to run $1.8$ times faster.
:::

{slides:L1-33}

:::question Can a higher MIPS rate be slower on the same computer? {#l1-q-mips-same-machine}
A classmate says: "On one fixed computer with one clock rate, a sequence with a higher MIPS rate must finish faster."

Is the classmate right? Explain why or why not, and back your answer with a concrete numerical case on a single $3\text{ GHz}$ computer using instruction classes with CPI $1$ and CPI $3$.
:::

:::solution
**Answer.** The classmate is wrong. Fixing the hardware still lets a compiler trade a few slow instructions for many fast ones, raising the MIPS rate while lengthening run time. That happens because the MIPS rate ignores instruction count.

**Why.**

1. On a computer with a fixed clock rate $f$, the MIPS rate equals $f / (\text{CPI} \times 10^6)$. Because $f$ is fixed, raising the MIPS rate means only one thing: lowering the average CPI.
2. Lowering average CPI does not reduce execution time if the compiler adds enough extra instructions to increase the product $\text{IC} \times \text{CPI}$.
3. Consider two code sequences that perform the same task on one $3\text{ GHz}$ ($3 \times 10^9\text{ cycles/s}$) computer:
   - **Code P** uses $2 \times 10^9$ instructions of a $3$-cycle class. Its total cycles are $2 \times 10^9 \times 3 = 6 \times 10^9\text{ cycles}$. Its execution time is $(6 \times 10^9\text{ cycles}) / (3 \times 10^9\text{ cycles/s}) = 2.0\text{ s}$, and its MIPS rate is $(2 \times 10^9) / (2.0 \times 10^6) = 2000 / 2.0 = 1000\text{ MIPS}$.
   - **Code Q** replaces those with $9 \times 10^9$ instructions of a $1$-cycle class. Its total cycles are $9 \times 10^9 \times 1 = 9 \times 10^9\text{ cycles}$. Its execution time is $(9 \times 10^9\text{ cycles}) / (3 \times 10^9\text{ cycles/s}) = 3.0\text{ s}$, and its MIPS rate is $(9 \times 10^9) / (3.0 \times 10^6) = 9000 / 3.0 = 3000\text{ MIPS}$.
4. Code Q achieves $3000\text{ MIPS}$ against Code P's $1000\text{ MIPS}$, which is three times higher. Yet Code Q runs in $3.0\text{ s}$ against Code P's $2.0\text{ s}$, so it is slower on the exact same computer.

**Common wrong answer.** "On one fixed computer with one clock rate, a sequence with a higher MIPS rate must finish faster." Keeping the computer fixed fixes the clock rate $f$, not the instruction count $\text{IC}$. A compiler can emit many fast instructions that lower CPI and raise the MIPS rate while increasing total clock cycles.
:::

## Quick Revision: CPI, Performance Equation II and the MIPS Rate {slides:none} {#l1-rev-cpi-mips}

:::recap Core equations and rules {#l1-rev-cpi-mips-card}
| Concept | Key formula or rule | Where |
| :- | :- | :- |
| Performance Equation II | ==$T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c = (\text{IC} \times \text{CPI}) / f$== | [Performance Equation II](#l1-perf-eq-2) |
| Relative performance | Machine 1 is $S$ times faster than Machine 2 when ==$T_{\text{CPU},2} / T_{\text{CPU},1} = S$== | [CPI Example-1](#l1-cpi-example-1) |
| Weighted average CPI | ==$\text{CPI} = \sum (\text{CPI}_i \times \text{IC}_i) / \text{IC} = \sum (\text{CPI}_i \times F_i)$== | [Weighted average CPI](#l1-weighted-cpi) |
| Two sequences on one machine | Clock cycle time $T_c$ cancels, so ==fewer total clock cycles wins== | [Revisit](#l1-cpi-example-2-revisit) |
| MIPS rate | ==$\text{MIPS rate} = \text{IC} / (T_{\text{CPU}} \times 10^6) = f / (\text{CPI} \times 10^6)$== | [MIPS rate](#l1-mips-rate) |
| When higher MIPS rate misleads | Reliably ranks two machines only when ==$\text{IC}$ is the same== | [MIPS Rate Example](#l1-mips-example) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| CPU execution time | execution time | #l1-perf-eq-2 | Time the processor spends running a program's instructions, excluding I/O waits and other programs. |
| clock cycle time | cycle time; clock period | #l1-perf-eq-2 | Duration of one processor clock tick, typically in nanoseconds or picoseconds. |
| clock rate | clock frequency | #l1-perf-eq-2 | Number of clock cycles per second, equal to $1 / T_c$ and measured in MHz or GHz. |
| instruction count | IC | #l1-perf-eq-2 | Total number of machine instructions executed while running a program. |
| average CPI | CPI; cycles per instruction | #l1-perf-eq-2 | Average number of clock cycles required per executed instruction for a program. |
| Performance Equation II | second performance equation | #l1-perf-eq-2 | The three-factor equation $T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c = (\text{IC} \times \text{CPI}) / f$. |
| relative performance | | #l1-cpi-example-1 | Ratio of two computers' performances, equal to the inverse ratio of their execution times. |
| weighted average CPI | | #l1-weighted-cpi | Program CPI found by weighting each instruction class's CPI by its share of executed instructions. |
| MIPS rate | millions of instructions per second | #l1-mips-rate | Instruction execution rate equal to $\text{IC} / (T_{\text{CPU}} \times 10^6)$; distinct from the MIPS instruction set. |
| Sequence 1 | | | hide |
| Sequence 2 | | | hide |
| Computer A | | | hide |
| Computer B | | | hide |
| Code P | | | hide |
| Code Q | | | hide |
| particular computer | | | hide |
:::
