# Introduction and CPU Performance Measurement {slides:L1-1} {#l1-introduction-and-cpu-performance-measure}

A computer architect designs hardware to run programs quickly, reliably and at reasonable cost. Understanding why one computer runs a program faster than another links hardware technology to clear time-based performance measures.

## Course Scope, Technology Trends and Moore's Law {slides:L1-3} {#l1-technology-trends}

[Slide 3](#slide:L1-3) opens with the course agenda: course administration, course overview, an introduction to computer technology and computer performance.

{slides:L1-4}

[Slide 4](#slide:L1-4) sets the semester logistics. Lab sessions begin on 18 August 2026. The evaluation weights are Midsem Exam at $30\%$, Lab Exam at $22\%$, Lab Participation at $3\%$ and Comprehensive Exam at $45\%$ ($30 + 22 + 3 + 45 = 100\%$). The two course textbooks shown on [Slide 4](#slide:L1-4) are Patterson and Hennessy's *Computer Organization and Design* and Samir Palnitkar's *Verilog* hardware description language (HDL) guide.

### From Vacuum Tubes to Moore's Law {slides:L1-5} {#l1-moores-law}

Computing hardware has changed rapidly over a few decades. [Slide 5](#slide:L1-5) summarizes four technology generations in sequence: vacuum tubes gave way to discrete transistors, then integrated circuits, and finally very large-scale integration (VLSI). In under $20$ years, hardware cost fell by a factor of $2000$ while performance rose by more than a factor of $2000$.

{slides:L1-6}

Why did chip capacity expand so rapidly? In 1965, Gordon Moore (a former Intel chief executive) observed a steady doubling trend that became known as **Moore's Law** ([Slide 6](#slide:L1-6)). **The number of transistors in an integrated circuit will double every two years.** Imagine a chip with $1000$ transistors in year $0$. After $2$ years it holds $2 \times 1000 = 2000$ transistors, after $4$ years it holds $2 \times 2000 = 4000$, and after $6$ years it holds $2 \times 4000 = 8000$. Repeating a constant multiplication every fixed time step is exponential growth.

:::keyidea Exponential doubling looks straight on a log scale {#l1-moores-law-idea}
Moore's Law is an empirical observation of transistor doubling every two years, not a law of physics. On a logarithmic vertical axis, steady doubling draws a straight upward line, yet physical limits eventually bend it.
:::

Gordon Moore himself warned about those limits on [Slide 6](#slide:L1-6). **It cannot continue forever, because pushing exponentials out eventually meets disaster.**

{slides:L1-7}

[Slide 7](#slide:L1-7) plots microprocessor transistor counts across five decades, from the Intel 4004 in 1971 to modern billion-transistor processors.

{slides:L1-8}

[Slide 8](#slide:L1-8) places that microprocessor curve alongside memory chips from $1\text{ K}$ to $4\text{ G}$. {{fig:l1-moores-law-trend}} redraws the microprocessor trend from [Slide 7](#slide:L1-7) and [Slide 8](#slide:L1-8) on a logarithmic scale.

:::diagram l1-moores-law-trend
Moore's Law trend redrawn from Slides 7 and 8: transistor counts per chip on a logarithmic vertical scale from 1970 to 2020.
:::

:::explain
The vertical axis multiplies by $10$ at each major grid line from $10^3$ up to $10^{10}$ transistors per chip, while the horizontal axis advances linearly by decade from 1970 to 2020. The green dashed line marks exact doubling every $2$ years starting from the 4004 in 1971. Follow the blue microprocessor points from 4004 through 8086, i386, Pentium and Pentium 4 to modern chips. Compare the blue points against the green dashed line to see how closely real chips tracked exponential doubling for nearly five decades.
:::

### Uniprocessor Performance, Feature Size and Transistor Cost {slides:L1-9} {#l1-perf-feature-cost}

More transistors per chip allowed computer architects to build faster single-core processors, called **uniprocessors**. Yet single-core speed did not grow at one fixed rate forever. [Slide 9](#slide:L1-9) tracks uniprocessor performance from 1978 to 2018 relative to the VAX-11/780 (set to $1$ in 1978). {{fig:l1-uniprocessor-perf}} redraws those five growth eras from [Slide 9](#slide:L1-9).

:::diagram l1-uniprocessor-perf
Single-core uniprocessor performance relative to the VAX-11/780 from 1978 to 2018, redrawn from Slide 9 with its five growth eras.
:::

:::explain
Five coloured bands divide the timeline from 1978 to 2018 by annual single-core growth rate on a logarithmic vertical scale. From 1978 to 1986 in blue, performance grew at $25\%$ per year from the VAX-11/780 at $1$ to $5$. From 1986 to 2003 in green, growth peaked at $52\%$ per year, reaching $6043$ with the Pentium 4. Look at the amber band at $23\%$ per year, the violet band at $12\%$ per year and the red band at $3.5\%$ per year to see the curve flatten near $49{,}935$.
:::

{slides:L1-10}

How did manufacturers pack billions of transistors onto one chip while making each transistor far cheaper? [Slide 10](#slide:L1-10) tracks **feature size**, the physical dimension of a single transistor on a chip. Between 1960 and 2010, feature size shrank from $100\ \mu\text{m}$ (the width of a human hair) past a red blood cell at $7\ \mu\text{m}$ and a virus at $0.1\ \mu\text{m}$ toward $0.03\ \mu\text{m}$. [Slide 10](#slide:L1-10) notes the current node at $0.003\ \mu\text{m}$, which equals $3\text{ nm}$ ($1\ \mu\text{m} = 1000\text{ nm}$).

{slides:L1-11}

Shrinking transistors lets one silicon wafer hold vastly more switches, so [Slide 11](#slide:L1-11) shows average transistor cost dropping from about $\$1$ in 1968 to under $\$0.000001$ by 2002.

{slides:L1-6}

:::question Estimating transistor growth under Moore's Law {#l1-q-moore-doubling}
Suppose a microprocessor built in 1995 contains $2.5 \times 10^6$ transistors.

- **(a)** Assuming transistor counts double strictly every $2$ years under Moore's Law, how many transistors would a chip built in 2005 contain?
- **(b)** Look at the five eras in {{fig:l1-uniprocessor-perf}}. Why did single-core performance growth drop from $52\%$ per year to $3.5\%$ per year after 2015 even though transistor counts kept rising?
:::

:::solution
**Given.** Initial transistor count $N_0 = 2.5 \times 10^6$ in year $1995$, target year $2005$, and a doubling period of $2$ years.

**Find.** (a) Predicted transistor count in 2005. (b) Why single-core speed slowed despite rising transistor counts.

**Method.** Count the number of two-year doubling periods between 1995 and 2005, compute the power of $2$, and multiply by $N_0$. Then contrast transistor count scaling with the uniprocessor trend in {{fig:l1-uniprocessor-perf}}.

**(a) Transistor count in 2005.**

1. **Elapsed years:** $2005 - 1995 = 10\text{ years}$.
2. **Number of doubling periods:** $10 / 2 = 5\text{ doublings}$.
3. **Growth factor:** $2^5 = 32$.
4. **Predicted transistor count:** $2.5 \times 10^6 \times 32 = \mathbf{80 \times 10^6}$ ($80\text{ million transistors}$).

**(b) Why single-core performance slowed.**

1. Transistor counts rose exponentially, yet turning extra transistors into a faster single core ran into heat, power and instruction-level parallelism limits.
2. As Gordon Moore noted on [Slide 6](#slide:L1-6), exponential trends cannot continue indefinitely without hitting physical barriers.
3. Because a single core could no longer scale at $52\%$ per year, single-core growth stepped down through $23\%$ and $12\%$ to $3.5\%$ per year, pushing architects toward multicore designs.

**Common wrong answer.** "In $10$ years the count increases by $2 \times 5 = 10$ times, giving $25 \times 10^6$ transistors." That mistakes exponential doubling ($2^5 = 32$) for linear addition ($2 \times 5 = 10$). Each two-year step doubles the previous chip's count, not the 1995 starting count.

**Check.** Double $2.5 \times 10^6$ step by step five times: $5 \times 10^6$ (1997), $10 \times 10^6$ (1999), $20 \times 10^6$ (2001), $40 \times 10^6$ (2003), and $80 \times 10^6$ (2005). Matches step 4.

**Answer.** (a) The 2005 chip would hold **$80 \times 10^6$ transistors**.

(b) Single-core performance slowed to $3.5\%$ per year because physical power, heat and single-thread limits stopped extra transistors from translating directly into faster single-core execution.
:::

## Computer Components and the Instruction Set Interface {slides:L1-12} {#l1-components-and-isa}

Modern chips contain millions or billions of transistors, far too many to understand one switch at a time. Computer architects tame that complexity by splitting a computer into five structural components and separating software from hardware with a strict interface.

### Five Classic Components and Our Focus {slides:L1-12} {#l1-five-components-focus}

Every computer, from an embedded controller to a server, has the same **five classic components** shown on [Slide 12](#slide:L1-12): **input**, **output**, **memory**, **datapath** and **control**. Input devices such as a keyboard and mouse bring data in, and output devices such as a display and printer send results out. Memory holds instructions and data across main dynamic random-access memory (DRAM), fast static random-access memory (SRAM) cache, and secondary storage including disk, compact disc (CD) and digital versatile disc (DVD). Inside the **central processing unit** (CPU), also called the **processor**, the **datapath** performs arithmetic and stores active values in registers. The **control** unit directs the datapath, memory and input/output (I/O) devices using control signals. {{fig:l1-five-components}} shows how those five pieces connect.

:::diagram l1-five-components
The five classic components of a computer from Slide 12: input, output, memory, and the processor split into control and datapath.
:::

:::explain
The blue outer box on the left groups the two processor components: control in violet on top and datapath in blue below. Follow the violet downward arrow for control signals and the blue upward arrow for status signals returning from datapath to control. On the right sit input in green, output in amber and memory in red. Trace the red arrows between the processor and memory: addresses travel one way from processor to memory, while data travels in both directions.
:::

{slides:L1-13}

[Slide 13](#slide:L1-13) explains where this course concentrates. We study how computers work, what makes a design good or poor, how to build a processor, and modern issues such as caches and pipelines. Because a processor's datapath and control are built from millions of transistors, understanding a CPU at the transistor level is impossible without layers of abstraction.

### The Instruction Set Interface and Computer Architecture {slides:L1-14} {#l1-isa-and-architecture}

The single most important abstraction boundary in a computer sits between software and hardware. That boundary is the **instruction set architecture** (ISA), called the **instruction set** on [Slide 14](#slide:L1-14). The ISA is the contract between software and hardware: it defines the machine instructions, registers, memory addressing and data types visible to a programmer or compiler.

:::keyidea The ISA decouples software from hardware {#l1-isa-idea}
Any hardware implementation that obeys the same ISA can run the same compiled programs without change. Software authors target the ISA once, while hardware designers freely redesign the circuits underneath for higher speed or lower cost.
:::

[Slide 14](#slide:L1-14) lists six well-known ISAs: 80x86 (Pentium and K6), PowerPC, Digital Equipment Corporation (DEC) Alpha, the [MIPS instruction set](#l4-mips-instruction-set), Scalable Processor Architecture (SPARC) and Hewlett-Packard (HP).

{slides:L1-15}

[Slide 15](#slide:L1-15) defines **computer architecture** as the combination of two halves: the ISA plus **machine organization** (the hardware structures below the ISA, such as datapath, control, caches and pipelines). {{fig:l1-isa-layers}} redraws the full stack around the ISA boundary from [Slide 15](#slide:L1-15).

:::diagram l1-isa-layers
Layers around the instruction set architecture boundary from Slide 15, separating software above from machine organization below.
:::

:::explain
Start at the wide green bar in the middle, which marks the instruction set architecture boundary. Look above it to the blue software layers: applications at the top, the operating system below them, and compilers alongside firmware resting directly on the ISA. Look below the green bar to trace machine organization: amber blocks for the instruction set processor, I/O system, datapath and control, and violet blocks beneath them for digital design, circuit design and physical transistor layout.
:::

{slides:L1-16}

[Slide 16](#slide:L1-16) maps the semester's course outline directly onto these layers. The topics move from performance issues and a specific ISA to computer arithmetic and building an arithmetic logic unit (ALU). The second half covers processor construction, pipelining, memory (caches and virtual memory) and I/O.

{slides:L1-15}

:::question Distinguishing ISA changes from machine organization changes {#l1-q-isa-vs-org}
A processor team proposes four changes for the next generation of an existing processor family:

1. Doubling the size of the on-chip SRAM cache.
2. Adding a new machine instruction for fused multiply-add.
3. Increasing the number of architectural registers visible to assembly code from $16$ to $32$.
4. Replacing a slow adder circuit inside the datapath with a faster adder circuit.

- **(a)** Classify each change as an ISA change or a machine organization change, with a one-line reason.
- **(b)** Which changes let existing compiled binaries from the older processor run unmodified, and why?
:::

:::solution
**Given.** Four proposed processor changes: (1) larger cache, (2) new machine instruction, (3) more architectural registers, (4) faster internal adder circuit.

**Find.** (a) Classification of each change into ISA or machine organization. (b) Compatibility with older compiled binaries.

**Method.** Apply the ISA boundary from {{fig:l1-isa-layers}}: anything that changes the programmer-visible instructions, registers or binary encoding belongs to the ISA; internal hardware changes hidden beneath the ISA belong to machine organization.

**(a) Classification.**

1. **Doubling SRAM cache size: machine organization.** Cache capacity changes speed, not the instruction meanings or programmer-visible registers.
2. **Adding a fused multiply-add instruction: ISA.** Adding a machine instruction changes the list of operations the processor defines for software.
3. **Changing architectural registers from $16$ to $32$: ISA.** Register names and register bit fields inside instructions are part of the software-hardware contract.
4. **Replacing the internal adder circuit: machine organization.** The same add instruction still produces the same result; only the internal datapath circuit changes.

**(b) Running older compiled binaries unmodified.**

1. **Changes 1 and 4 (machine organization)** keep the ISA intact, so older binaries run unmodified and typically run faster.
2. **Change 2 (adding an instruction)** keeps older binaries runnable if all old opcodes remain supported, though older binaries cannot use the new instruction without recompilation.
3. **Change 3 (changing register count from $16$ to $32$):** Register fields inside machine instructions widen from $4$ bits to $5$ bits, breaking binary compatibility unless the old encoding is preserved separately.

**Common wrong answer.** "Doubling the cache is an ISA change because programs run faster." Speed alone does not define the ISA. The ISA specifies *what* instructions compute and which registers exist, whereas machine organization governs *how* hardware executes them.

**Check.** Verify against {{fig:l1-isa-layers}}: cache and adder circuits sit in the amber and violet layers below the green ISA bar, whereas instructions and architectural registers sit on the green ISA bar itself.

**Answer.** (a) Changes 1 and 4 are **machine organization** changes; changes 2 and 3 are **ISA** changes.

(b) Changes 1 and 4 always preserve unmodified binary compatibility; change 2 preserves it if old encodings remain intact; change 3 generally breaks binary compatibility by altering register fields.
:::

## Defining Performance, Execution Time and Performance Equation I {slides:L1-17} {#l1-defining-performance}

Marketing sheets quote clock speeds, core counts and cache sizes, yet none of those numbers alone tells you how quickly your program finishes. [Slide 17](#slide:L1-17) explains why architects study performance carefully. Measuring, reporting and summarizing performance helps engineers make intelligent design choices and see through marketing hype. It also separates hardware effects from operating-system effects and reveals how an ISA shapes program speed.

### Response Time, Throughput and Elapsed versus CPU Time {slides:L1-18} {#l1-time-and-throughput}

Before measuring speed, you must decide what "faster" means. [Slide 18](#slide:L1-18) illustrates this with four commercial airplanes: Boeing 777, Boeing 747, British Aircraft Corporation (BAC) / Sud Concorde and Douglas DC-8-50.

| Metric on Slide 18 | Best airplane | Approximate winning value |
| :- | :- | :-: |
| Passenger capacity | Boeing 747 | $470\text{ passengers}$ |
| Cruising range | Douglas DC-8-50 | $8720\text{ miles}$ |
| Cruising speed | BAC/Sud Concorde | $1350\text{ mph}$ |
| Passenger throughput ($\text{passengers} \times \text{mph}$) | Boeing 747 | $286{,}700\text{ passenger-mph}$ |

{slides:L1-19}

No single airplane wins every metric. The Concorde delivers one traveler across the ocean quickest, while the Boeing 747 moves the most passenger-miles per hour. Computers have the exact same two views of performance ([Slide 19](#slide:L1-19)):

- **Response time** (also called **elapsed time** or **latency**): how long one job takes from start to finish. Individual users care about response time, such as waiting for a database query.
- **Throughput**: how much total work the machine completes per unit time, or how many jobs finish in a given interval. Data-center operators care about throughput.

{slides:L1-20}

Both metrics are anchored in time. To isolate processor speed cleanly, [Slide 20](#slide:L1-20) splits total elapsed time into parts:

- **Elapsed time**: total wall-clock response time from start to finish, including CPU time, memory access delays, waiting for I/O devices and time spent running other programs.
- **CPU time**: time the processor spends actively working on a given job, excluding I/O wait time and other programs. It splits into **user CPU time**, which runs the program's own instructions, and **system CPU time**, which runs operating-system work for that program.

In this course, [Slide 20](#slide:L1-20) sets our focus to user CPU time, called **CPU execution time** ($T_{\text{CPU}}$) or simply execution time. {{fig:l1-elapsed-vs-cpu-time}} shows how elapsed time divides into these components.

:::diagram l1-elapsed-vs-cpu-time
Elapsed time versus CPU execution time from Slide 20: total response time splits into user CPU time, system CPU time and wait time.
:::

:::explain
The full horizontal bar represents total elapsed time from start to finish. Inside it, user CPU time in green and system CPU time in blue together form CPU time, marked by the blue brace underneath. The grey block on the right covers memory stalls, I/O wait and other programs sharing the machine, which are excluded from CPU time. Our performance equations target the green user CPU time segment.
:::

### Relative Performance {slides:L1-21} {#l1-relative-performance}

Shorter execution time means higher performance. [Slide 21](#slide:L1-21) therefore defines **performance** as the reciprocal of execution time, $\text{Performance} = 1 / T_{\text{CPU}}$. Imagine Computer X finishes a program in $5\text{ s}$ and Computer Y finishes the same program in $10\text{ s}$. Computer X takes half the time, so it is $10\text{ s} / 5\text{ s} = 2$ times faster.

:::formula Relative performance {#l1-rel-perf-formula}
$$
\text{Performance} = \frac{1}{T_{\text{CPU}}}, \qquad \frac{\text{Performance}_X}{\text{Performance}_Y} = \frac{T_{\text{CPU},Y}}{T_{\text{CPU},X}} = n
$$
Saying "X is $n$ times faster than Y" means this ratio equals $n$, also called **relative performance** (or speedup, an addition used later in Amdahl's Law). When both execution times are equal, relative performance is $1.0$ and neither computer is faster.
:::

:::example Relative performance from Slide 21 {#l1-ex-rel-perf}
**Given.** From [Slide 21](#slide:L1-21), a program takes $T_{\text{CPU},X} = 10\text{ s}$ on Computer X and $T_{\text{CPU},Y} = 15\text{ s}$ on Computer Y.

**Find.** Which computer is faster, and by what factor.

**Method.** Compare execution times (smaller is faster), then divide the slower time by the faster time.

1. **Compare execution times:** $10\text{ s} < 15\text{ s}$, so Computer X is faster.
2. **Relative performance:**
$$
\frac{\text{Performance}_X}{\text{Performance}_Y} = \frac{T_{\text{CPU},Y}}{T_{\text{CPU},X}} = \frac{15\text{ s}}{10\text{ s}} = \mathbf{1.5}
$$

**Check.** Compute performance rates directly: $\text{Performance}_X = 1 / 10 = 0.10\text{ programs/s}$ and $\text{Performance}_Y = 1 / 15 \approx 0.0667\text{ programs/s}$. Their ratio is $0.10 / (1 / 15) = 0.10 \times 15 = 1.5$.

**Answer.** **Computer X is 1.5 times faster than Computer Y.**
:::

:::widget cpu-time preset=l1-21
Change Computer Y's time from 15 s down to 10 s and then to 8 s to watch the relative performance pass 1.0 and flip the winner.
:::

### Clock Cycle, Clock Rate and Performance Equation I {slides:L1-22} {#l1-clock-and-perf-eq-1}

Inside digital hardware, events do not occur at arbitrary instants. A periodic electrical signal called the clock coordinates every register update, stepping the processor forward one **clock cycle** (one tick) at a time ([Slide 22](#slide:L1-22)). Two reciprocal numbers describe that clock:

- **Clock cycle time** ($T_c$, also called **clock period**): the duration of one clock cycle, typically measured in microseconds ($\mu\text{s} = 10^{-6}\text{ s}$), nanoseconds ($\text{ns} = 10^{-9}\text{ s}$) or picoseconds ($\text{ps} = 10^{-12}\text{ s}$). For example, $250\text{ ps} = 0.25\text{ ns} = 250 \times 10^{-12}\text{ s}$.
- **Clock rate** ($f$, also called **clock frequency**): the number of clock cycles per second, measured in megahertz ($\text{MHz} = 10^6\text{ cycles/s}$) or gigahertz ($\text{GHz} = 10^9\text{ cycles/s}$), where $f = 1 / T_c$. For example, $10\text{ GHz} = 10 \times 10^9\text{ cycles/s}$.

{{fig:l1-clock-signal}} illustrates one clock period, the computation window inside each cycle, and state updates at each rising edge from [Slide 22](#slide:L1-22).

:::diagram l1-clock-signal
Clock signal from Slide 22 showing one clock cycle (clock period), data transfer and computation, and state updates at each rising edge.
:::

:::explain
Start at the blue square wave at the top, which marks clock cycles advancing from left to right. Follow the blue double-headed arrow spanning one full clock period $T_c = 1 / f$ between two consecutive rising edges, with $250\text{ ps} = 0.25\text{ ns}$ matching $4\text{ GHz}$. Look below the wave to see amber blocks showing data transfer and computation between edges. At each dashed vertical rising-edge line, locate a green hexagon where the processor updates its stored state.
:::

{slides:L1-23}

If a program requires $500$ clock cycles and each clock cycle lasts $2\text{ ns}$, the processor spends $500 \times 2\text{ ns} = 1000\text{ ns}$ running it. Dividing by $1000\text{ ns}/\mu\text{s}$ converts $1000\text{ ns}$ to $1\ \mu\text{s}$. [Slide 23](#slide:L1-23) writes this relationship in units first and then as **Performance Equation I**:

$$
\frac{\text{seconds}}{\text{program}} = \frac{\text{cycles}}{\text{program}} \times \frac{\text{seconds}}{\text{cycle}}
$$

:::formula Performance Equation I {#l1-perf-eq-1-formula}
$$
T_{\text{CPU}} = \text{CPU clock cycles} \times T_c = \frac{\text{CPU clock cycles}}{f}
$$
In our small example, $500\text{ cycles}$ at $T_c = 2\text{ ns}$ ($f = 500\text{ MHz}$) gives $T_{\text{CPU}} = 1000\text{ ns}$.
:::

[Slide 23](#slide:L1-23) draws an immediate design lesson from Performance Equation I. To improve performance, you can reduce the program's clock cycles or shorten the clock cycle time. Raising the clock rate often forces more clock cycles, so a designer must trade off clock rate against cycle count.

{slides:L1-24}

:::example Designing a faster clock from Slide 24 {#l1-ex-clock-target}
**Given.** From [Slide 24](#slide:L1-24), Computer A runs a program in $T_{\text{CPU},A} = 10\text{ s}$ with a $f_A = 2\text{ GHz}$ ($2 \times 10^9\text{ cycles/s}$) clock. We are designing Computer B to finish in $T_{\text{CPU},B} = 6\text{ s}$, knowing that the faster-clock design requires $1.2$ times as many clock cycles as Computer A.

**Find.** The required clock rate $f_B$ of Computer B.

**Method.** Use Performance Equation I to find Computer A's total clock cycles, multiply by $1.2$ to get Computer B's clock cycles, then divide by the $6\text{ s}$ target time.

1. **Computer A clock cycles:** $\text{Cycles}_A = T_{\text{CPU},A} \times f_A = 10\text{ s} \times 2 \times 10^9\text{ cycles/s} = \mathbf{20 \times 10^9\text{ cycles}}$.
2. **Computer B clock cycles:** $\text{Cycles}_B = 1.2 \times 20 \times 10^9\text{ cycles} = \mathbf{24 \times 10^9\text{ cycles}}$.
3. **Required clock rate on Computer B:** $f_B = (24 \times 10^9\text{ cycles}) / 6\text{ s} = 4 \times 10^9\text{ cycles/s} = \mathbf{4\text{ GHz}}$.

**Check.** Use ratios without computing total cycles: Computer B needs $1.2$ times as many cycles in $6 / 10 = 0.6$ of the time. The clock-rate factor is $1.2 / 0.6 = 2.0$, so $f_B = 2.0 \times 2\text{ GHz} = 4\text{ GHz}$.

**Answer.** **Computer B requires a 4 GHz clock**, double Computer A's clock rate, to overcome the $20\%$ rise in clock cycles and still cut time from $10\text{ s}$ to $6\text{ s}$.
:::

:::widget cpu-time preset=l1-24
Increase the cycle factor from 1.2 toward 1.5 and see how much higher Computer B's clock rate must climb to hold the 6 s target.
:::

### Why Cycles Differ from Instructions and Single-Metric Traps {slides:L1-25} {#l1-cycles-vs-instructions}

Can we assume that the number of clock cycles equals the number of executed instructions? [Slide 25](#slide:L1-25) answers no and lists three hardware reasons:

- Multiplication takes more time than addition.
- Floating-point (FP) operations take longer than integer operations.
- Accessing memory takes more time than accessing registers.

Because different instructions take different durations, a timeline of instructions does not line up one-to-one with clock cycles. [Slide 25](#slide:L1-25) adds an important design point: changing the clock cycle time often changes how many clock cycles various instructions need, because it changes the hardware design.

{slides:L1-26}

[Slide 26](#slide:L1-26) ties the vocabulary together. A running program involves three quantities: a number of machine instructions, a number of clock cycles and a number of seconds. Three rates connect them: cycle time in seconds per cycle, clock rate in cycles per second, and average cycles per instruction (CPI). A floating-point intensive program often has a higher average CPI.

{slides:L1-27}

Finally, [Slide 27](#slide:L1-27) tests five candidate variables and asks whether any single one can serve as a performance measure by itself:

| Candidate variable on Slide 27 | Can it measure performance alone? | Why not |
| :- | :-: | :- |
| Number of cycles to execute program | No | Ignores clock cycle time $T_c$ |
| Number of cycles per second ($f$) | No | Ignores total cycles and instruction count |
| Average cycles per instruction ($\text{CPI}$) | No | Ignores instruction count and $T_c$ |
| Number of instructions in program ($\text{IC}$) | No | Ignores average $\text{CPI}$ and $T_c$ |
| Average instructions per second | No | Ignores instruction count (see MIPS rate) |

Only CPU execution time combines all the factors into a reliable verdict.

{slides:L1-19}

:::question Response time versus throughput under two hardware upgrades {#l1-q-response-vs-throughput}
A server runs single-threaded batch jobs that each take $10\text{ s}$ of CPU execution time on one processor core. Two upgrades are proposed:

- **Upgrade 1:** Replace the single core with a faster core that runs each job in $5\text{ s}$.
- **Upgrade 2:** Keep the original core and add a second identical core, so two independent jobs can run in parallel.

- **(a)** For a workload of $2$ independent jobs arriving together, find the response time of each job and the server throughput (in jobs per minute) before upgrading and under both upgrades.
- **(b)** Which upgrade improves response time, which improves throughput, and why?
:::

:::solution
**Given.** Baseline server: $1$ core, $10\text{ s}$ per job. Upgrade 1: $1$ core, $5\text{ s}$ per job. Upgrade 2: $2$ cores, $10\text{ s}$ per job. Two independent jobs arrive at $t = 0\text{ s}$.

**Find.** (a) Response time per job and throughput in jobs per minute for Baseline, Upgrade 1 and Upgrade 2. (b) Which metric each upgrade improves and why.

**Method.** Trace when Job 1 and Job 2 finish on each configuration to get response times, then compute throughput as $\text{jobs finished} / \text{total time}$ converted to jobs per minute ($60\text{ s/min}$).

**(a) Response times and throughputs.**

1. **Baseline ($1$ core, $10\text{ s/job}$):** Job 1 finishes at $10\text{ s}$; Job 2 waits and finishes at $10 + 10 = 20\text{ s}$. Throughput is $60\text{ s/min} / 10\text{ s/job} = \mathbf{6\text{ jobs/min}}$.
2. **Upgrade 1 ($1$ faster core, $5\text{ s/job}$):** Job 1 finishes at $5\text{ s}$; Job 2 finishes at $5 + 5 = 10\text{ s}$. Throughput is $60\text{ s/min} / 5\text{ s/job} = \mathbf{12\text{ jobs/min}}$.
3. **Upgrade 2 ($2$ original cores, $10\text{ s/job}$):** Both jobs start at $t = 0\text{ s}$ and finish together at $10\text{ s}$. Two jobs finish every $10\text{ s}$, so throughput is $2 \times (60 / 10) = 2 \times 6 = \mathbf{12\text{ jobs/min}}$.

Collected comparison for two jobs arriving together:

| Configuration | Job 1 response time | Job 2 response time | Throughput |
| :- | :-: | :-: | :-: |
| Baseline | $10\text{ s}$ | $20\text{ s}$ | $6\text{ jobs/min}$ |
| Upgrade 1 (faster core) | $5\text{ s}$ | $10\text{ s}$ | $12\text{ jobs/min}$ |
| Upgrade 2 (two cores) | $10\text{ s}$ | $10\text{ s}$ | $12\text{ jobs/min}$ |

**(b) Which upgrade improves which metric.**

1. **Upgrade 1 improves both response time and throughput.** Cutting a single job from $10\text{ s}$ to $5\text{ s}$ halves individual latency and doubles jobs completed per minute.
2. **Upgrade 2 improves throughput without improving single-job response time.** A single job still takes $10\text{ s}$ on one core, yet two cores double the total work completed per minute.

**Common wrong answer.** "Adding a second identical core halves the response time of a single job." A single-threaded job runs on only one core at a time, so a second core cannot shorten its $10\text{ s}$ execution time.

**Check.** Compare total time to clear $12$ jobs: Baseline needs $12 \times 10 = 120\text{ s}$ ($6\text{ jobs/min}$); Upgrade 1 needs $12 \times 5 = 60\text{ s}$ ($12\text{ jobs/min}$); Upgrade 2 runs $6$ pairs of $10\text{ s}$ each, needing $6 \times 10 = 60\text{ s}$ ($12\text{ jobs/min}$).

**Answer.** (a) Baseline achieves $6\text{ jobs/min}$ ($10\text{ s}$ single-job response); Upgrade 1 achieves **$12\text{ jobs/min}$** and cuts single-job response time to **$5\text{ s}$**; Upgrade 2 achieves **$12\text{ jobs/min}$** while keeping single-job response time at **$10\text{ s}$**.

(b) **Upgrade 1 improves both response time and throughput**, whereas **Upgrade 2 improves throughput only** for single-threaded jobs.
:::

{slides:L1-24}

:::question Maximum cycle penalty allowed by a clock-rate increase {#l1-q-clock-tradeoff-cycles}
Computer A runs a program in $12\text{ s}$ of CPU execution time at a clock rate of $3\text{ GHz}$. A redesigned Computer B raises the clock rate to $4.5\text{ GHz}$, which multiplies the program's clock cycle count by a factor $k$.

- **(a)** What is the largest value of $k$ for which Computer B is at least as fast as Computer A?
- **(b)** If the redesign actually yields $k = 1.25$, find Computer B's CPU execution time and its relative performance compared to Computer A.
:::

:::solution
**Given.** Computer A: $T_{\text{CPU},A} = 12\text{ s}$, $f_A = 3\text{ GHz}$ ($3 \times 10^9\text{ cycles/s}$). Computer B: $f_B = 4.5\text{ GHz}$ ($4.5 \times 10^9\text{ cycles/s}$), $\text{Cycles}_B = k \times \text{Cycles}_A$.

**Find.** (a) Maximum $k$ such that $T_{\text{CPU},B} \le T_{\text{CPU},A}$. (b) $T_{\text{CPU},B}$ and relative performance at $k = 1.25$.

**Method.** Use Performance Equation I ($T_{\text{CPU}} = \text{Cycles} / f$) to set $T_{\text{CPU},B} = T_{\text{CPU},A}$ and solve for $k$, then evaluate $T_{\text{CPU},B}$ at $k = 1.25$.

**(a) Maximum cycle factor $k$.**

1. **Computer A clock cycles:** $\text{Cycles}_A = 12\text{ s} \times 3 \times 10^9\text{ cycles/s} = 36 \times 10^9\text{ cycles}$.
2. **Computer B execution time in terms of $k$:**
$$
T_{\text{CPU},B} = \frac{k \times 36 \times 10^9\text{ cycles}}{4.5 \times 10^9\text{ cycles/s}} = \frac{36 k}{4.5}\text{ s} = 8 k\text{ s}
$$
3. **Set the tie condition ($T_{\text{CPU},B} = 12\text{ s}$):** $8 k = 12$, so $k = 12 / 8 = \mathbf{1.5}$. Any $k > 1.5$ makes Computer B slower than Computer A.

**(b) Execution time and relative performance at $k = 1.25$.**

1. **Computer B clock cycles:** $1.25 \times 36 \times 10^9\text{ cycles} = 45 \times 10^9\text{ cycles}$.
2. **Computer B execution time:** $T_{\text{CPU},B} = (45 \times 10^9\text{ cycles}) / (4.5 \times 10^9\text{ cycles/s}) = 45 / 4.5 = \mathbf{10\text{ s}}$.
3. **Relative performance:** $T_{\text{CPU},A} / T_{\text{CPU},B} = 12\text{ s} / 10\text{ s} = \mathbf{1.2}$.

**Check.** Compare ratios directly without computing cycles: clock rate increases by $4.5 / 3 = 1.5$, so the maximum tolerable cycle multiplier is exactly $1.5$. At $k = 1.25$, relative performance is $1.5 / 1.25 = 150 / 125 = 6 / 5 = 1.2$, giving $T_{\text{CPU},B} = 12\text{ s} / 1.2 = 10\text{ s}$.

**Answer.** (a) Computer B stays at least as fast as Computer A up to **$k = 1.5$** (a $50\%$ increase in clock cycles).

(b) At $k = 1.25$, Computer B runs in **$10\text{ s}$**, which is **$1.2$ times faster** than Computer A.
:::

## CPI, the Second Performance Equation and the MIPS Rate {slides:L1-28} {#l1-cpi-performance-equation-mips}

Performance Equation I counts total clock cycles, which is awkward for a programmer or compiler writer because software is written in machine instructions rather than raw clock ticks. As [Slide 25](#slide:L1-25) showed, different instructions take different numbers of clock cycles. Knowing only how many instructions a program runs therefore leaves out how much work each instruction costs.

### Deriving the Second Performance Equation {#l1-perf-eq-2}

To turn a count of instructions into seconds of CPU execution time, we split total clock cycles into two pieces. Those pieces are how many instructions execute and how many clock cycles each instruction takes on average.

Imagine a program that executes $1000$ instructions, where each instruction takes $2$ clock cycles on average and each clock cycle lasts $1\text{ ns}$. The program needs $1000 \times 2 = 2000\text{ cycles}$ in total. Multiplying by $1\text{ ns}$ per cycle gives $2000 \times 1\text{ ns} = 2000\text{ ns}$. Since $1\ \mu\text{s} = 1000\text{ ns}$, dividing gives $2000 / 1000\ \mu\text{s} = 2\ \mu\text{s}$.

:::keyidea Three factors control CPU execution time {#l1-three-factors-idea}
CPU execution time equals the number of instructions run, times the average cycles per instruction, times the length of one cycle. Improving one factor can still slow a program down if another factor increases by a larger proportion.
:::

Two new quantities join $T_{\text{CPU}}$, $T_c$ and $f$ from earlier in this chapter:

- **Instruction count** (IC): the total number of machine instructions executed while running the program, written $\text{IC}$ in equations.
- **Average cycles per instruction** (CPI): the average number of clock cycles required per executed instruction, written $\text{CPI}$ in equations.

[Slide 28](#slide:L1-28) asks you to derive this rule from Performance Equation I, which multiplies CPU clock cycles by clock cycle time:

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

Think of it like this: timing a walk multiplies three numbers together. Count the steps as instruction count, beats per step as average CPI, and seconds per beat as clock cycle time. Keep in mind the hardware caveat from [Slide 25](#slide:L1-25): shortening $T_c$ in a real processor often changes the hardware design, which can change $\text{CPI}$ at the same time.

Since $T_c = 1 / f$, multiplying by $T_c$ is the same as dividing by clock rate $f$.

:::formula Performance Equation II {#l1-perf-eq-2-formula}
$$
T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c = \frac{\text{IC} \times \text{CPI}}{f}
$$
In our small example, $\text{IC} = 1000$, $\text{CPI} = 2$ and $T_c = 1\text{ ns}$ (giving $f = 1 / 10^{-9}\text{ s} = 1\text{ GHz}$), which yields $T_{\text{CPU}} = 2000\text{ ns}$.
:::

### Comparing Two Computers with the Same Instruction Set {slides:L1-29} {#l1-cpi-example-1}

Two computers can share the same instruction set yet differ in speed: one may have a shorter clock cycle while the other needs fewer cycles per instruction. Because both run the same compiled binary for the same instruction set, their instruction count $\text{IC}$ is identical and cancels when taking relative performance.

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

**Check.** Compare the clock-cycle and CPI ratios separately:
- Clock-cycle advantage of Computer A: $20\text{ ns} / 10\text{ ns} = 2.0$.
- CPI disadvantage of Computer A: $2.0 / 1.2 = 20 / 12 = 5 / 3$.
- Combined relative performance of Computer A: $2.0 / (5 / 3) = (2.0 \times 3) / 5 = 6 / 5 = 1.2$.

**Answer.** **Computer A is 1.2 times faster than Computer B.** Having a lower CPI did not make Computer B faster because its clock cycle was twice as long.
:::

:::widget cpu-time preset=l1-29
Lower Computer B's clock cycle time from 20 ns toward 15 ns and watch which computer wins as the execution times cross.
:::

### Weighted Average CPI Across Instruction Classes {slides:L1-30} {#l1-weighted-cpi}

Inside a real program, simple operations such as integer addition finish faster than multiplications or memory loads. Rather than tracking each instruction individually, we group instructions into classes that share the same **class CPI** ($\text{CPI}_i$, the cycles needed by each instruction in class $i$).

Imagine a tiny program with $3$ integer adds at class CPI $1$ and $1$ multiply at class CPI $5$. The $3$ adds use $3 \times 1 = 3\text{ cycles}$ and the $1$ multiply uses $1 \times 5 = 5\text{ cycles}$, giving $3 + 5 = 8\text{ cycles}$ across $3 + 1 = 4$ instructions. Dividing $8$ cycles by $4$ instructions gives an average CPI of $2.0$. You can reach the same result with fractions of all executed instructions: adds make up $3 / 4 = 0.75$ of the program and multiplies make up $1 / 4 = 0.25$. Weighting each class CPI by its fraction gives $(1 \times 0.75) + (5 \times 0.25) = 0.75 + 1.25 = 2.0$.

:::keyidea Weight each class by how often it runs {#l1-weighted-cpi-idea}
A program's average CPI weights each class CPI by its fraction of executed instructions, not by averaging the class CPIs equally.
:::

In general, suppose a program has $n$ instruction classes, where every instruction in class $i$ has class CPI $\text{CPI}_i$. On [Slide 30](#slide:L1-30), the executed count of class $i$ is written **Instruction Count**$_i$ (shortened to $\text{IC}_i$ here). Its fraction of all executed instructions is $\text{IC}_i / \text{IC}$, which these notes call $F_i$. The counts route and the fractions route agree because dividing the total clock-cycle sum by $\text{IC}$ divides each class product by $\text{IC}$, turning $\text{IC}_i / \text{IC}$ into $F_i$.

:::steps Computing weighted average CPI {#l1-weighted-cpi-steps}
1. **List every instruction class.** Record the $n$ classes with each class CPI $\text{CPI}_i$ and either its count $\text{IC}_i$ or its fraction $F_i$.
2. **Compute the average CPI.**
   - *When instruction counts $\text{IC}_i$ are given:* add the counts to get total $\text{IC}$. Multiply each class CPI $\text{CPI}_i$ by its count $\text{IC}_i$, add the products to get total clock cycles, and divide by $\text{IC}$.
   - *When fractions $F_i$ are given:* check whether the fractions sum to $1$ ($100\%$). If they sum to less than $1$ and one remaining class is unstated, subtract their sum from $1$ to get its fraction; if no class is missing or the sum exceeds $1$, stop and check the table for an error. Then multiply each class CPI $\text{CPI}_i$ by its fraction $F_i$ and add the products.
:::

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

**Given.** From [Slide 31](#slide:L1-31), a compiler designer compares two code sequences using classes A, B and C on one particular computer, so both share one clock cycle time $T_c$. The slide's table is turned here so that instruction classes appear as rows, and note that [Slide 31](#slide:L1-31) prints its own worked results ($10$, $2.0$, $9$ and $1.5$) below the table:

| Class | Class CPI ($\text{CPI}_i$) | IC in Sequence 1 | IC in Sequence 2 |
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
The figure splits CPI Example-2 into two panels. Blue stands for Class A at class CPI $1$, amber for Class B at class CPI $2$ and red for Class C at class CPI $3$. Start at Panel (a), which stacks instruction counts: Sequence 2 reaches $6$ instructions and extends past Sequence 1's $5$. Next look at Panel (b), where each block is its count times its class CPI. Sequence 2 ends at $9$ cycles (its label is green), one cycle short of Sequence 1's $10$ cycles. Check the red Class C block in Panel (b): Sequence 1 spends $6$ cycles there while Sequence 2 spends $3$, saving $3$ cycles. The blue Class A block grows from $2$ to $4$ cycles and Class B stays at $2$ cycles, so the net saving is $3 - 2 = 1$ cycle.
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
- **Averaging class CPIs without weights.** Computing $(1 + 2 + 3)/3 = 6/3 = 2.0$ is tempting because you skip the instruction counts. On Sequence 1 that plain average happens to give the true value $2.0$ only by coincidence because Class A and Class C run equally often ($2$ each). On Sequence 2 it predicts $6 \times 2.0 = 12\text{ cycles}$, reversing which sequence uses fewer cycles against Sequence 1's $10\text{ cycles}$.
- **Assuming fewer instructions means faster execution.** A shorter instruction list feels like less work. In CPI Example-2, Sequence 1 has fewer instructions, yet its expensive Class C instructions make it need more cycles than Sequence 2.
:::

### The MIPS Rate and Why It Can Mislead {slides:L1-32} {#l1-mips-rate}

Instead of timing a program in seconds, you can count how many millions of instructions a computer finishes each second. That measure is **millions of instructions per second** (MIPS). [Slide 32](#slide:L1-32) writes **Million of instructions per second** and says it specifies the instruction execution rate, meaning how fast instructions finish. Watch for two meanings of the word MIPS in this course. Here, the **MIPS rate** is that speed metric, and a number followed by $\text{MIPS}$ (such as $50\text{ MIPS}$) means a MIPS rate of $50$. Later lectures use MIPS for the [MIPS instruction set architecture](#l4-mips-instruction-set).

Imagine a computer that executes $200 \times 10^6$ instructions in $0.5\text{ s}$. Dividing $200 \times 10^6$ by $0.5\text{ s}$ gives $400 \times 10^6$ instructions per second. Dividing by $10^6$ converts that rate into millions per second, giving $400\text{ MIPS}$.

:::keyidea What the MIPS rate actually measures {#l1-mips-rate-idea}
The MIPS rate measures how quickly a processor finishes instructions, not how quickly it finishes a program.
:::

[Slide 32](#slide:L1-32) defines the MIPS rate as instruction count divided by the product of execution time (CPU execution time in our notation) and $10^6$. The slide also writes: **Faster computer have higher MIPS rating.** (The slide says rating; it is the same number as MIPS rate.) That claim is safe only when both computers execute the same instruction count. With different counts it may hold or fail; [Slide 33](#slide:L1-33) is the deck's own case where it fails.

To see why, substitute $T_{\text{CPU}} = (\text{IC} \times \text{CPI}) / f$ into the definition of MIPS rate (an algebraic form derived here, not printed on Slide 32):

$$
\text{MIPS rate} = \frac{\text{IC}}{T_{\text{CPU}} \times 10^6} = \frac{\text{IC}}{\frac{\text{IC} \times \text{CPI}}{f} \times 10^6} = \frac{\text{IC} \times f}{\text{IC} \times \text{CPI} \times 10^6} = \frac{f}{\text{CPI} \times 10^6}
$$

Both consequences follow immediately from that chain. When two computers execute the same instruction count $\text{IC}$, a shorter $T_{\text{CPU}}$ always makes $\text{IC} / (T_{\text{CPU}} \times 10^6)$ larger, so the faster computer always has the higher MIPS rate. When two computers execute different instruction counts, the final expression $f / (\text{CPI} \times 10^6)$ cannot see $\text{IC}$ at all, so the MIPS rate can point to the slower computer.

:::formula MIPS rate {#l1-mips-rate-formula}
$$
\text{MIPS rate} = \frac{\text{IC}}{T_{\text{CPU}} \times 10^6} = \frac{f}{\text{CPI} \times 10^6}
$$
In our small example, $\text{IC} = 200 \times 10^6$ and $T_{\text{CPU}} = 0.5\text{ s}$, giving $400\text{ MIPS}$.
:::

:::example Verifying the equal-count case on CPI Example-1 {#l1-ex-mips-equal-ic}
**Given.** From CPI Example-1 ([Slide 29](#slide:L1-29)), both computers run the same instruction count $\text{IC}$, with Computer A at $T_{c,A} = 10\text{ ns}$ and $\text{CPI}_A = 2.0$, and Computer B at $T_{c,B} = 20\text{ ns}$ and $\text{CPI}_B = 1.2$.

**Find.** Each computer's MIPS rate, and confirm that the faster computer has the higher MIPS rate.

**Method.** Convert each $T_c$ to clock rate via $f = 1 / T_c$, then apply $\text{MIPS rate} = f / (\text{CPI} \times 10^6)$.

1. **Computer A clock rate:** $T_{c,A} = 10 \times 10^{-9}\text{ s/cycle}$, so $f_A = 1 / (10 \times 10^{-9}\text{ s/cycle}) = 100 \times 10^6\text{ cycles/s} = \mathbf{100\text{ MHz}}$.
2. **Computer A MIPS rate:** $(100 \times 10^6\text{ cycles/s}) / (2.0 \times 10^6) = 100 / 2.0 = \mathbf{50\text{ MIPS}}$.
3. **Computer B clock rate:** $T_{c,B} = 20 \times 10^{-9}\text{ s/cycle}$, so $f_B = 1 / (20 \times 10^{-9}\text{ s/cycle}) = 50 \times 10^6\text{ cycles/s} = \mathbf{50\text{ MHz}}$.
4. **Computer B MIPS rate:** $(50 \times 10^6\text{ cycles/s}) / (1.2 \times 10^6) = 50 / 1.2 = 250 / 6 \approx \mathbf{41.67\text{ MIPS}}$.

**Check.** Take the MIPS-rate ratio: $50 / (250 / 6) = (50 \times 6) / 250 = 300 / 250 = 1.2$. That matches the relative performance $1.2$ found in CPI Example-1.

**Answer.** **Computer A achieves 50 MIPS and Computer B achieves 41.67 MIPS.** With equal instruction counts, the faster computer (Computer A) indeed has the higher MIPS rate.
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

**Find.** Which computer is faster for this program, by what factor, and which has the higher MIPS rate.

**Method.** Compute each computer's CPU execution time from $T_{\text{CPU}} = (\text{IC} \times \text{CPI}) / f$ to find the faster computer, then compute and compare both MIPS rates via $\text{IC} / (T_{\text{CPU}} \times 10^6)$.

1. **Computer A clock cycles:** $10 \times 10^9 \times 1.0 = \mathbf{10 \times 10^9\text{ cycles}}$.
2. **Computer A execution time:** $(10 \times 10^9\text{ cycles}) / (4 \times 10^9\text{ cycles/s}) = 10 / 4 = \mathbf{2.5\text{ s}}$.
3. **Computer B clock cycles:** $8 \times 10^9 \times 1.1 = \mathbf{8.8 \times 10^9\text{ cycles}}$.
4. **Computer B execution time:** $(8.8 \times 10^9\text{ cycles}) / (4 \times 10^9\text{ cycles/s}) = 8.8 / 4 = \mathbf{2.2\text{ s}}$.
5. **Faster computer and relative performance:** Because $2.2\text{ s} < 2.5\text{ s}$, Computer B is faster by $2.5\text{ s} / 2.2\text{ s} = 25 / 22 \approx \mathbf{1.14}$.
6. **Computer A MIPS rate:** $(10 \times 10^9) / (2.5 \times 10^6) = 10{,}000 / 2.5 = \mathbf{4000\text{ MIPS}}$.
7. **Computer B MIPS rate:** $(8 \times 10^9) / (2.2 \times 10^6) = 8000 / 2.2 = 40{,}000 / 11 \approx \mathbf{3636.36\text{ MIPS}}$.
8. **Compare MIPS rates:** Because $4000 > 3636.36$, **Computer A** has the higher MIPS rate.

Collected results:

| Computer | CPU execution time ($T_{\text{CPU}}$) | MIPS rate |
| :- | :-: | :-: |
| Computer A | $2.5\text{ s}$ | $4000\text{ MIPS}$ |
| Computer B | $2.2\text{ s}$ | $3636.36\text{ MIPS}$ |

**Check.**
- Relative performance via clock cycles (same $f$): $(10 \times 10^9) / (8.8 \times 10^9) = 100 / 88 = 25 / 22 \approx 1.14$.
- Computer A MIPS rate via $f / (\text{CPI} \times 10^6)$: $(4 \times 10^9) / (1.0 \times 10^6) = 4000\text{ MIPS}$.
- Computer B MIPS rate via $f / (\text{CPI} \times 10^6)$: $(4 \times 10^9) / (1.1 \times 10^6) = 4000 / 1.1 \approx 3636.36\text{ MIPS}$.

**Answer.** **Computer B is faster by a factor of about 1.14**, finishing in $2.2\text{ s}$ against Computer A's $2.5\text{ s}$. Yet **Computer A has the higher MIPS rate** at **4000 MIPS** against Computer B's **3636.36 MIPS**. Computer B has a higher CPI, $1.1$ against $1.0$, yet it runs $8$ billion instructions where Computer A runs $10$ billion, leaving fewer total clock cycles ($8.8 \times 10^9$ against $10 \times 10^9$).
:::

:::widget cpu-time preset=l1-33
Raise Computer B's instruction count from 8 billion toward 10 billion and watch where the execution times flip while the MIPS rates stay unchanged.
:::

:::pitfall Comparing machines from MIPS rates alone {#l1-mips-pitfall}
- **Ranking two computers when an exam prints only their MIPS rates.** Without knowing whether both machines execute the same instruction count, you cannot tell which computer finishes the program sooner. Always check $\text{IC}$ or compute $T_{\text{CPU}}$ before declaring a winner.
:::

### Revisiting CPI Example-2 {slides:L1-34} {#l1-cpi-example-2-revisit}

CPI Example-2 found the instruction counts and average CPIs of two code sequences, but did not yet ask which sequence finishes sooner. [Slide 34](#slide:L1-34) returns to that table and puts **particular computer** in bold to stress that $T_c$ stays the same. It asks three questions: which sequence executes the most instructions, which will be faster, and what is the CPI of each.

**Given.** From the collected table of CPI Example-2, Sequence 1 has $\text{IC} = 5$, $10\text{ cycles}$ and $\text{CPI} = 2.0$; Sequence 2 has $\text{IC} = 6$, $9\text{ cycles}$ and $\text{CPI} = 1.5$; both share one clock cycle time $T_c$.

**Find.** Most instructions, faster sequence (and speedup), and both average CPIs.

**Method.** Read instruction counts and average CPIs from CPI Example-2, then write each execution time as clock cycles times $T_c$ so $T_c$ cancels.

1. **Most instructions:** Because $6 > 5$, **Sequence 2** executes the most instructions.
2. **Average CPIs:** **2.0** for Sequence 1 and **1.5** for Sequence 2.
3. **Faster sequence:** By Performance Equation I, Sequence 1 takes $10 \times T_c$ and Sequence 2 takes $9 \times T_c$. Because $T_c$ cancels:
$$
\frac{T_{\text{CPU},\text{Seq 1}}}{T_{\text{CPU},\text{Seq 2}}} = \frac{10 \times T_c}{9 \times T_c} = \frac{10}{9} \approx \mathbf{1.11}
$$

**Check.** Rebuild both cycle totals from $\text{IC} \times \text{CPI}$: Sequence 1 uses $5 \times 2.0 = 10\text{ cycles}$ and Sequence 2 uses $6 \times 1.5 = 9\text{ cycles}$, confirming $10 / 9 \approx 1.11$.

**Answer.** **Sequence 2 executes the most instructions ($6$), is faster by a factor of about $1.11$, and has average CPI $1.5$ against Sequence 1's $2.0$.**

Placed side by side, these three examples show why no single factor in Performance Equation II decides speed alone. In CPI Example-2, Sequence 2's instruction count is $6 / 5 = 1.2$ times Sequence 1's, yet its average CPI is smaller by a larger factor ($2.0 / 1.5 = 4 / 3 \approx 1.33$). In the MIPS Rate Example, Computer B's average CPI is $1.1 / 1.0 = 1.1$ times Computer A's, yet Computer A's instruction count is larger by $10 / 8 = 1.25$. Even a shorter clock cycle can lose: in CPI Example-1, if Computer B's cycle time were $15\text{ ns}$ instead of $20\text{ ns}$, then $1.2 \times 15\text{ ns} = 18\text{ ns} < 20\text{ ns}$, so Computer B would beat Computer A's shorter $10\text{ ns}$ clock cycle.

### Performance Summary: What Affects Each Factor {slides:L1-35} {#l1-performance-summary}

Because $T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c$, every software and hardware layer influences execution time through specific factors. [Slide 35](#slide:L1-35) summarizes which factors each level controls:

| Design level on Slide 35 | Affects $\text{IC}$ | Affects $\text{CPI}$ | Affects $T_c$ | Why |
| :- | :-: | :-: | :-: | :- |
| Algorithm | Yes | Possibly | No | Determines how many operations are needed and can shift the mix of slow vs fast operations |
| Programming language | Yes | Yes | No | Language features (such as virtual calls or bounds checks) shape the instructions emitted |
| Compiler | Yes | Yes | No | Optimization and instruction selection change both instruction count and class mix |
| Instruction set architecture (ISA) | Yes | Yes | Yes | Defines instruction complexity, which affects code count, cycle cost per instruction and clock speed |

Notice that software choices (algorithm, language and compiler) can change $\text{IC}$ and $\text{CPI}$, whereas only the ISA and underlying hardware organization can change the clock cycle time $T_c$.

{slides:L1-30}

:::question Weighted CPI with a missing class fraction and a clock-rate target {#l1-q-mix-and-target}
A program of $4 \times 10^9$ instructions runs on Computer X, which has a $2.5\text{ GHz}$ clock. Its instructions fall into four classes: Arithmetic makes up $40\%$ with class CPI $1$, Load makes up $25\%$ with class CPI $4$, Store makes up $20\%$ with class CPI $2$, and the remaining instructions are Branch with class CPI $3$.

- **(a)** Find the Branch fraction, Computer X's weighted average CPI, and Computer X's CPU execution time.
- **(b)** Computer Y shares the same ISA and compiled program, lowering Load class CPI from $4$ to $2$ with all other class CPIs unchanged. What clock rate must Computer Y have to run $1.8$ times faster than Computer X?
:::

:::solution
**Given.** $\text{IC} = 4 \times 10^9$ instructions on both computers; Computer X has $f_X = 2.5\text{ GHz} = 2.5 \times 10^9\text{ cycles/s}$; Computer Y must run $1.8$ times faster than Computer X. Three class fractions are given ($0.40$, $0.25$, $0.20$) and Branch accounts for the rest.

| Instruction class | Fraction ($F_i$) | Class CPI on X | Class CPI on Y |
| :- | :-: | :-: | :-: |
| Arithmetic | $0.40$ | $1$ | $1$ |
| Load | $0.25$ | $4$ | $2$ |
| Store | $0.20$ | $2$ | $2$ |
| Branch | $1 - 0.85 = 0.15$ | $3$ | $3$ |

**Find.** (a) $F_{\text{Branch}}$, $\text{CPI}_X$ and $T_{\text{CPU},X}$. (b) Computer Y's required clock rate $f_Y$.

**Method.** Apply the fractions branch of the weighted CPI steps (using the missing-class subtraction to find $F_{\text{Branch}}$), then use Performance Equation II, $T_{\text{CPU}} = (\text{IC} \times \text{CPI}) / f$.

**(a) Branch fraction, Computer X weighted CPI and execution time.**

1. **Sum given fractions:** $0.40 + 0.25 + 0.20 = 0.85$. Because $0.85 < 1.00$ and Branch is the one unstated class, $F_{\text{Branch}} = 1.00 - 0.85 = \mathbf{0.15}$ ($15\%$).
2. **Weighted average CPI on X:** $\text{CPI}_X = (1 \times 0.40) + (4 \times 0.25) + (2 \times 0.20) + (3 \times 0.15) = 0.40 + 1.00 + 0.40 + 0.45 = \mathbf{2.25}$.
3. **Total clock cycles on X:** $4 \times 10^9 \times 2.25 = \mathbf{9.0 \times 10^9\text{ cycles}}$.
4. **CPU execution time on X:** $T_{\text{CPU},X} = (9.0 \times 10^9\text{ cycles}) / (2.5 \times 10^9\text{ cycles/s}) = 9.0 / 2.5 = \mathbf{3.6\text{ s}}$.

**(b) Computer Y required clock rate.**

1. **Weighted average CPI on Y:** $\text{CPI}_Y = (1 \times 0.40) + (2 \times 0.25) + (2 \times 0.20) + (3 \times 0.15) = 0.40 + 0.50 + 0.40 + 0.45 = \mathbf{1.75}$.
2. **Total clock cycles on Y:** $4 \times 10^9 \times 1.75 = \mathbf{7.0 \times 10^9\text{ cycles}}$.
3. **Target execution time on Y:** Because $1.8$ times faster means $T_{\text{CPU},X} / T_{\text{CPU},Y} = 1.8$, divide $3.6\text{ s}$ (from part (a), step 4) by $1.8$: $T_{\text{CPU},Y} = 3.6\text{ s} / 1.8 = \mathbf{2.0\text{ s}}$.
4. **Required clock rate on Y:** $f_Y = (\text{IC} \times \text{CPI}_Y) / T_{\text{CPU},Y} = (7.0 \times 10^9\text{ cycles}) / 2.0\text{ s} = 3.5 \times 10^9\text{ cycles/s} = \mathbf{3.5\text{ GHz}}$.

**Check.**
- Part (a) Arithmetic count: $0.40 \times 4 \times 10^9 = 1.6 \times 10^9$.
- Part (a) Load count: $0.25 \times 4 \times 10^9 = 1.0 \times 10^9$.
- Part (a) Store count: $0.20 \times 4 \times 10^9 = 0.8 \times 10^9$.
- Part (a) Branch count: $0.15 \times 4 \times 10^9 = 0.6 \times 10^9$.
- Part (a) total cycles from counts: $(1.6 \times 1 + 1.0 \times 4 + 0.8 \times 2 + 0.6 \times 3) \times 10^9 = (1.6 + 4.0 + 1.6 + 1.8) \times 10^9 = 9.0 \times 10^9\text{ cycles}$.
- Part (b) CPI drop from lowering Load class CPI by $2$ on fraction $0.25$: $2 \times 0.25 = 0.50$, giving $\text{CPI}_Y = 2.25 - 0.50 = 1.75$.
- Part (b) CPI speedup: $2.25 / 1.75 = 9 / 7$, so the clock-rate factor is $1.8 / (9 / 7) = 12.6 / 9 = 1.4$.
- Part (b) required clock rate: $1.4 \times 2.5\text{ GHz} = 3.5\text{ GHz}$.

**Answer.** (a) Branch accounts for **$15\%$** ($0.15$), Computer X has an average CPI of **2.25**, and it runs in **3.6 s**.

(b) Computer Y needs a **3.5 GHz** clock rate to run $1.8$ times faster.
:::

{slides:L1-33}

:::question MIPS-rate comparison when instruction counts differ {#l1-q-mips-boundary}
Suppose Computer P has a MIPS rate $1.25$ times as high as Computer Q for the same program.

- **(a)** By what factor can Computer P's instruction count exceed Computer Q's before the two computers tie on CPU execution time?
- **(b)** Take Computer Q at $4 \times 10^9$ instructions and $2000\text{ MIPS}$, and Computer P at $2500\text{ MIPS}$. Test one count for P below the tie and one above it. Then state when a higher MIPS rate still picks the faster computer despite unequal counts.
:::

:::solution
**Given.** $\text{MIPS}_P / \text{MIPS}_Q = 1.25$, where $\text{MIPS}_P$ and $\text{MIPS}_Q$ are the MIPS rates of Computer P and Computer Q, and $\text{IC}_P$ and $\text{IC}_Q$ are their total instruction counts. In part (b), $\text{IC}_Q = 4 \times 10^9$, $\text{MIPS}_Q = 2000\text{ MIPS}$ and $\text{MIPS}_P = 2500\text{ MIPS}$.

**Find.** (a) The ratio $\text{IC}_P / \text{IC}_Q$ at which $T_{\text{CPU},P} = T_{\text{CPU},Q}$. (b) Execution times for one count below the tie and one above it, and the general rule.

**Method.** Rearrange $\text{MIPS rate} = \text{IC} / (T_{\text{CPU}} \times 10^6)$ into $T_{\text{CPU}} = \text{IC} / (\text{MIPS rate} \times 10^6)$ and compare $T_{\text{CPU},P} / T_{\text{CPU},Q}$ against $1.0$.

**(a) Tie factor for instruction count.**

1. **Execution-time ratio:** cancel $10^6$ first, then group counts and MIPS rates:
$$
\frac{T_{\text{CPU},P}}{T_{\text{CPU},Q}} = \frac{\text{IC}_P / (\text{MIPS}_P \times 10^6)}{\text{IC}_Q / (\text{MIPS}_Q \times 10^6)} = \frac{\text{IC}_P / \text{MIPS}_P}{\text{IC}_Q / \text{MIPS}_Q} = \frac{\text{IC}_P / \text{IC}_Q}{\text{MIPS}_P / \text{MIPS}_Q}
$$
2. **Set the tie condition ($T_{\text{CPU},P} / T_{\text{CPU},Q} = 1.0$):** substituting $\text{MIPS}_P / \text{MIPS}_Q = 1.25$ gives $(\text{IC}_P / \text{IC}_Q) / 1.25 = 1.0$, so $\text{IC}_P / \text{IC}_Q = 1.0 \times 1.25 = \mathbf{1.25}$.

**(b) Testing both sides of the tie and the general rule.** We choose two test counts for P on opposite sides of the tie: $4.5 \times 10^9$ below the tie, and $6 \times 10^9$ above it.

1. **Confirm MIPS-rate ratio:** $2500 / 2000 = 25 / 20 = 1.25$.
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
2. In the below-tie row, P's count ratio is $1.125$, staying below its MIPS-rate ratio of $1.25$, so P wins.
3. In the above-tie row, P's count ratio is $1.5$, exceeding $1.25$, so P loses.

**Common wrong answer.** "Whenever two computers have different instruction counts, the higher MIPS rate always picks the slower computer." That claim tempts because Slide 33 shows unequal counts making the higher MIPS rate lose. Step 4 proves unequal counts alone are not enough: P still wins whenever its count ratio stays below its MIPS-rate ratio.

**Check.**
- Tie count check: at $5 \times 10^9$ instructions, $T_{\text{CPU},P} = (5 \times 10^9) / (2500 \times 10^6) = 5000 / 2500 = 2.0\text{ s}$, matching $T_{\text{CPU},Q}$.
- Below-tie ratio check: $T_{\text{CPU},P} / T_{\text{CPU},Q} = 1.125 / 1.25 = 0.9$, giving $0.9 \times 2.0\text{ s} = 1.8\text{ s}$.
- Above-tie ratio check: $T_{\text{CPU},P} / T_{\text{CPU},Q} = 1.5 / 1.25 = 1.2$, giving $1.2 \times 2.0\text{ s} = 2.4\text{ s}$.

**Answer.** (a) Computer P can run up to **1.25** times as many instructions as Computer Q before they tie.

(b) At $4.5 \times 10^9$ instructions, P takes **1.8 s** and beats Q's **2.0 s**. At $6 \times 10^9$ instructions, P takes **2.4 s** and loses. With unequal counts, the higher MIPS rate still picks the faster computer whenever its instruction-count ratio is strictly less than its MIPS-rate ratio.
:::

{slides:L1-35}

:::question Compiler optimization trade-off and what controls clock cycle time {#l1-q-compiler-vs-isa}
A new compiler optimization reduces a program's executed instruction count by $20\%$ on an existing processor, while raising the program's average CPI from $1.5$ to $1.8$.

- **(a)** Does the optimized binary run faster or slower than the original binary, and by what factor?
- **(b)** Why did the compiler optimization leave $T_c$ unchanged, and which design level from [Slide 35](#slide:L1-35) can affect all three factors ($\text{IC}$, $\text{CPI}$ and $T_c$)?
:::

:::solution
**Given.** Both binaries run on the same processor so $T_c$ is unchanged. The optimization reduces instruction count by $20\%$, giving $\text{IC}_{\text{new}} = 0.80 \times \text{IC}_{\text{old}}$, while average CPI changes from $\text{CPI}_{\text{old}} = 1.5$ to $\text{CPI}_{\text{new}} = 1.8$.

**Find.** (a) Whether the optimized binary is faster or slower, and the relative performance factor. (b) Why $T_c$ stays fixed and which level controls all three factors.

**Method.** Form the ratio $T_{\text{CPU},\text{old}} / T_{\text{CPU},\text{new}}$ from Performance Equation II so $\text{IC}_{\text{old}}$ and $T_c$ both cancel.

**(a) Speedup of the optimized binary.**

1. **Old execution time:** $T_{\text{CPU},\text{old}} = \text{IC}_{\text{old}} \times 1.5 \times T_c$.
2. **New execution time:** $T_{\text{CPU},\text{new}} = 0.80 \times \text{IC}_{\text{old}} \times 1.8 \times T_c = \mathbf{1.44 \times \text{IC}_{\text{old}} \times T_c}$.
3. **Compare times:** Because $1.44 < 1.5$, the optimized binary is faster.
4. **Relative performance:**
$$
\frac{T_{\text{CPU},\text{old}}}{T_{\text{CPU},\text{new}}} = \frac{1.5 \times \text{IC}_{\text{old}} \times T_c}{1.44 \times \text{IC}_{\text{old}} \times T_c} = \frac{1.5}{1.44} = \frac{150}{144} = \frac{25}{24} \approx \mathbf{1.042}
$$

**(b) Clock cycle time and the four design levels.**

1. A compiler emits machine instructions for fixed existing hardware, so it cannot alter the chip's physical clock period $T_c$.
2. Only the **instruction set architecture (ISA)** level on [Slide 35](#slide:L1-35) affects $\text{IC}$, $\text{CPI}$ and $T_c$ together, because ISA complexity shapes both how many instructions a program takes and how fast the underlying hardware clock can run.

**Check.** Test with a concrete program of $\text{IC}_{\text{old}} = 100$ instructions at $T_c = 1\text{ ns}$: old time is $100 \times 1.5 = 150\text{ ns}$; new count is $80$ instructions and new time is $80 \times 1.8 = 144\text{ ns}$; ratio is $150 / 144 = 25 / 24 \approx 1.042$.

**Answer.** (a) The optimized binary is **faster by a factor of $25/24$ (about $1.042$, or $4.2\%$ faster)**.

(b) A compiler targets fixed hardware so $T_c$ stays unchanged; the **ISA** is the level on [Slide 35](#slide:L1-35) that affects $\text{IC}$, $\text{CPI}$ and $T_c$.
:::

## Benchmarks and SPEC {slides:L1-36} {#l1-benchmarks-and-spec}

Performance equations measure one program on one machine, yet buyers want to know how a computer performs across realistic daily work. Choosing the wrong test program can make a weak processor look strong, so architects standardize on curated program collections called **benchmarks**.

### Real Applications, Benchmark Suites and SPEC History {slides:L1-36} {#l1-spec-overview}

[Slide 36](#slide:L1-36) states that performance is best determined by running a real application typical of the expected workload, such as compilers, editors, scientific software or graphics. When exact user applications are unavailable, engineers run standardized **benchmark suites**. [Slide 36](#slide:L1-36) lists four classic suites: Perfect Club for application codes, Livermore Loops with $24$ loop kernels, Linpack for linear algebra, and the **Standard Performance Evaluation Corporation** (SPEC) for a mix of industry programs.

{slides:L1-37}

SPEC is the most widely cited CPU benchmark body ([Slide 37](#slide:L1-37)). Although sponsored by industry, SPEC is independent and self-managed, so both developers and hardware vendors trust its scores. It publishes strict testing guidelines, updates its suites periodically by dropping outdated benchmarks and adding relevant ones, and maintains specialized suites for different application classes.

{slides:L1-38}

[Slide 38](#slide:L1-38) traces four early generations of SPEC CPU suites, showing two clear trends: splitting integer work from floating-point work, and tightening compiler-flag rules to stop vendors from tuning flags unfairly per program:

| SPEC generation | Composition | Compiler flag rule |
| :- | :- | :- |
| SPEC CPU89 | $10$ programs yielding one combined number | Early single-suite rules |
| SPEC CPU92 | CINT92 ($6$ integer) and CFP92 ($14$ FP) | Flags could differ per program |
| SPEC CPU95 | CINT95 ($8$ integer) and CFP95 ($10$ FP) | Single flag setting for all programs |
| SPEC CPU2000 | CINT2000 ($12$ integer) and CFP2000 ($14$ FP) | Single flag setting; C, C++, Fortran 77 and 90 |

### Integer and Floating-Point Components: CINT2000 and CFP2000 {slides:L1-39} {#l1-cint-cfp}

Splitting integer and floating-point workloads matters because desktop, database and compiler tasks stress integer arithmetic and branches, whereas scientific simulations stress floating-point pipelines and memory bandwidth.

- **CINT2000** ([Slide 39](#slide:L1-39)) contains $12$ integer programs ($11$ written in C and $1$ in C++, `252.eon`). Its workloads span compression (`164.gzip`, `256.bzip2`), field-programmable gate array (FPGA) placement (`175.vpr`), C compilation (`176.gcc`), scheduling (`181.mcf`), chess (`186.crafty`), word parsing (`197.parser`), ray tracing (`252.eon`), Perl scripting (`253.perlbmk`), group theory (`254.gap`), database (`255.vortex`) and VLSI routing (`300.twolf`).

{slides:L1-40}

- **CFP2000** ([Slide 40](#slide:L1-40)) contains $14$ floating-point programs ($4$ in C, $6$ in Fortran 77 and $4$ in Fortran 90). Its workloads cover quantum chromodynamics (`168.wupwise`), shallow water modeling (`171.swim`), multigrid solving (`172.mgrid`), partial differential equations (`173.applu`), 3D graphics (`177.mesa`), fluid dynamics (`178.galgel`), neural networks (`179.art`), seismic simulation (`183.equake`), image recognition (`187.facerec`), chemistry (`188.ammp`), primality testing (`189.lucas`), finite-element crash analysis (`191.fma3d`), nuclear physics (`200.sixtrack`) and meteorology (`301.apsi`).

### SPEC CPU2006 and Summarizing Ratios with the Geometric Mean {slides:L1-41} {#l1-spec-geomean}

[Slide 41](#slide:L1-41) moves to **SPEC CPU2006** (with integer suite CINT2006 and floating-point suite CFP2006). SPEC CPU2006 measures elapsed time on programs chosen to have negligible I/O, so elapsed time focuses directly on CPU performance. Each benchmark's execution time $T_i$ is normalized against a fixed reference computer's time $T_{\text{ref},i}$ to form a dimensionless **SPECRatio**:

$$
\text{SPECRatio}_i = \frac{T_{\text{ref},i}}{T_i}
$$

A higher SPECRatio means the tested computer ran faster than the reference machine. Suppose a suite has $2$ benchmarks where Computer X achieves SPECRatios of $4$ and $9$. Rather than averaging $(4 + 9) / 2 = 13 / 2 = 6.5$, SPEC multiplies the ratios and takes the $n$th root: $\sqrt{4 \times 9} = \sqrt{36} = 6.0$. That root of the product is the **geometric mean** ([Slide 41](#slide:L1-41)).

:::keyidea Why SPEC summarizes ratios with the geometric mean {#l1-geomean-idea}
When you summarize normalized ratios using the geometric mean, dividing Computer B's geometric mean by Computer A's cancels the reference machine completely. Changing the reference computer never flips which machine wins or by how much.
:::

:::formula Geometric mean of SPEC execution-time ratios {#l1-geomean-formula}
$$
\text{Geometric mean} = \sqrt[n]{\prod_{i=1}^{n} \text{Execution time ratio}_i}
$$
In our two-benchmark example ($n = 2$), ratios $4$ and $9$ give $\sqrt{4 \times 9} = 6.0$.
:::

{slides:L1-42}

[Slide 42](#slide:L1-42) demonstrates three algebraic properties of the geometric mean on the $14$ SPECfp2000 programs. It normalizes Advanced Micro Devices (AMD) Opteron and Intel Itanium 2 against a Sun Microsystems (SUN) Ultra 5 reference computer.

:::example SPECfp2000 comparison on Slide 42: Opteron versus Itanium 2 {#l1-ex-spec-slide42}
**Given.** From [Slide 42](#slide:L1-42), execution times and SPECRatios on $14$ SPECfp2000 programs using the SUN Ultra 5 as reference (three representative rows plus the slide's $14$-program geometric means):

| Benchmark | Ultra 5 ($T_{\text{ref},i}$) | Opteron ($T_{\text{Op},i}$) | Opteron SPECRatio | Itanium 2 ($T_{\text{It},i}$) | Itanium 2 SPECRatio | $T_{\text{Op},i} / T_{\text{It},i}$ | $\text{It} / \text{Op}$ SPECRatio |
| :- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| `wupwise` | $1600\text{ s}$ | $51.5\text{ s}$ | $31.06$ | $56.1\text{ s}$ | $28.53$ | $0.92$ | $0.92$ |
| `equake` | $1300\text{ s}$ | $72.6\text{ s}$ | $17.92$ | $36.3\text{ s}$ | $35.78$ | $2.00$ | $2.00$ |
| `apsi` | $2600\text{ s}$ | $150.0\text{ s}$ | $17.36$ | $231.0\text{ s}$ | $11.27$ | $0.65$ | $0.65$ |
| **Geometric mean ($14$)** | | | **$20.86$** | | **$27.12$** | **$1.30$** | **$1.30$** |

(Note: individual cells in the textbook table on [Slide 42](#slide:L1-42) show minor rounding from unrounded reference times, such as $1600 / 51.5 = 31.07$ vs printed $31.06$, while all three overall geometric means match to two decimal places.)

**Find.** Verify the three boxes on [Slide 42](#slide:L1-42) for `equake` and for the $14$-program geometric means.

**Method.** Check the per-program ratio cancellation, then divide the two geometric means and compare against the geometric mean of the execution-time ratios.

1. **Per-program cancellation on `equake`:** $\text{SPECRatio}_{\text{It}} / \text{SPECRatio}_{\text{Op}} = (T_{\text{ref}} / T_{\text{It}}) / (T_{\text{ref}} / T_{\text{Op}}) = T_{\text{Op}} / T_{\text{It}} = 72.6\text{ s} / 36.3\text{ s} = \mathbf{2.00}$. The reference time $T_{\text{ref}} = 1300\text{ s}$ cancels out, matching $35.78 / 17.92 \approx 2.00$.
2. **Ratio of geometric means across all $14$ programs:** $\text{GM}_{\text{It}} / \text{GM}_{\text{Op}} = 27.12 / 20.86 \approx \mathbf{1.30}$.
3. **Compare with geometric mean of execution-time ratios:** The slide's $T_{\text{Op},i} / T_{\text{It},i}$ column has geometric mean **$1.30$**, identical to step 2.

**Check.** Verify the same cancellation on `wupwise`: $51.5\text{ s} / 56.1\text{ s} \approx 0.918 \approx 0.92$, and $28.53 / 31.06 \approx 0.919 \approx 0.92$.

**Answer.** Across SPECfp2000, **Itanium 2 is $1.30$ times faster than Opteron** by geometric mean. All three properties from [Slide 42](#slide:L1-42) hold: the choice of reference computer is irrelevant in ratios, each execution-time ratio equals the SPECRatio ratio, and the ratio of geometric means equals the geometric mean of the performance ratios.
:::

{{fig:l1-spec-geomean-props}} summarizes how the SUN Ultra 5 reference drops out of the Opteron versus Itanium 2 ratio.

:::diagram l1-spec-geomean-props
SPECfp2000 geometric mean properties from Slide 42: normalizing against the SUN Ultra 5 and taking the ratio cancels the reference computer.
:::

:::explain
Start at the grey SUN Ultra 5 reference box on the left, which supplies $T_{\text{ref},i}$ to both computers. The blue Opteron box normalizes to a geometric mean of $20.86$, and the amber Itanium 2 box normalizes to $27.12$. Follow both arrows into the green comparison box on the right: dividing $27.12$ by $20.86$ yields $1.30$, which equals the geometric mean of $T_{\text{Op},i} / T_{\text{It},i}$ with $T_{\text{ref},i}$ gone.
:::

{slides:L1-42}

:::question Reference independence: geometric mean versus arithmetic mean {#l1-q-geomean-reference}
Computers X and Y run a two-benchmark suite with these execution times:

| Benchmark | Computer X | Computer Y | Reference R1 | Reference R2 |
| :- | :-: | :-: | :-: | :-: |
| Benchmark 1 | $10\text{ s}$ | $40\text{ s}$ | $40\text{ s}$ | $160\text{ s}$ |
| Benchmark 2 | $25\text{ s}$ | $25\text{ s}$ | $100\text{ s}$ | $100\text{ s}$ |

- **(a)** Compute each computer's geometric mean SPECRatio under Reference R1 and again under Reference R2, and verify that the ratio $\text{GM}_X / \text{GM}_Y$ stays unchanged.
- **(b)** Repeat the comparison using the arithmetic mean of the SPECRatios under R1 and R2. Why does the arithmetic mean fail as a summary of normalized ratios?
:::

:::solution
**Given.** Execution times for X ($10\text{ s}$, $25\text{ s}$) and Y ($40\text{ s}$, $25\text{ s}$), normalized against R1 ($40\text{ s}$, $100\text{ s}$) and R2 ($160\text{ s}$, $100\text{ s}$).

**Find.** (a) Geometric means and their ratio under R1 and R2. (b) Arithmetic means and their ratio under R1 and R2, plus the reason arithmetic mean fails.

**Method.** Compute $\text{SPECRatio}_i = T_{\text{ref},i} / T_i$ for each benchmark under both references, then evaluate both $\sqrt{r_1 \times r_2}$ and $(r_1 + r_2) / 2$.

**(a) Geometric means under R1 and R2.**

1. **Computer X SPECRatios under R1:** $40 / 10 = 4$ and $100 / 25 = 4$.
2. **Computer Y SPECRatios under R1:** $40 / 40 = 1$ and $100 / 25 = 4$.
3. **Geometric means under R1:** $\text{GM}_X = \sqrt{4 \times 4} = 4.0$, and $\text{GM}_Y = \sqrt{1 \times 4} = 2.0$.
4. **Geometric-mean ratio under R1:** $\text{GM}_X / \text{GM}_Y = 4.0 / 2.0 = \mathbf{2.0}$.
5. **Computer X SPECRatios under R2:** $160 / 10 = 16$ and $100 / 25 = 4$.
6. **Computer Y SPECRatios under R2:** $160 / 40 = 4$ and $100 / 25 = 4$.
7. **Geometric means under R2:** $\text{GM}_X = \sqrt{16 \times 4} = \sqrt{64} = 8.0$, and $\text{GM}_Y = \sqrt{4 \times 4} = 4.0$.
8. **Geometric-mean ratio under R2:** $\text{GM}_X / \text{GM}_Y = 8.0 / 4.0 = \mathbf{2.0}$.

**(b) Arithmetic means under R1 and R2.**

1. **Arithmetic means under R1:** $\text{AM}_X = (4 + 4) / 2 = 8 / 2 = 4.0$, and $\text{AM}_Y = (1 + 4) / 2 = 5 / 2 = 2.5$.
2. **Arithmetic-mean ratio under R1:** $\text{AM}_X / \text{AM}_Y = 4.0 / 2.5 = \mathbf{1.6}$.
3. **Arithmetic means under R2:** $\text{AM}_X = (16 + 4) / 2 = 20 / 2 = 10.0$, and $\text{AM}_Y = (4 + 4) / 2 = 8 / 2 = 4.0$.
4. **Arithmetic-mean ratio under R2:** $\text{AM}_X / \text{AM}_Y = 10.0 / 4.0 = \mathbf{2.5}$.
5. **Why arithmetic mean fails:** Making Reference R2 four times slower on Benchmark 1 inflated Benchmark 1's weight inside the sum. That shifted the ratio from $1.6$ to $2.5$ even though neither X nor Y changed.

**Check.** Compute the geometric mean of direct time ratios $T_Y / T_X$ without any reference: Benchmark 1 gives $40 / 10 = 4$, Benchmark 2 gives $25 / 25 = 1$, and $\sqrt{4 \times 1} = \sqrt{4} = 2.0$, matching part (a) under both R1 and R2.

**Answer.** (a) Under R1, $\text{GM}_X = 4.0$ and $\text{GM}_Y = 2.0$, giving ratio **2.0**. Under R2, $\text{GM}_X = 8.0$ and $\text{GM}_Y = 4.0$, again giving ratio **2.0**. The comparison ratio is independent of the reference computer.

(b) The arithmetic-mean ratio changes from **1.6** under R1 to **2.5** under R2, proving that arithmetic means of normalized ratios depend arbitrarily on the choice of reference machine.
:::

## Amdahl's Law {slides:L1-43} {#l1-amdahls-law}

Speeding up one part of a computer does not speed up the whole program by the same factor unless the entire program uses that part. [Slide 43](#slide:L1-43) states the pitfall that **Amdahl's Law** addresses: improving one aspect of a computer and expecting a proportional improvement in overall performance.

### The Unimproved Fraction Limits Speedup {slides:L1-43} {#l1-amdahl-formula}

Imagine a $10\text{ s}$ program that spends $4\text{ s}$ on matrix math and $6\text{ s}$ on everything else. If a hardware upgrade makes matrix math $2$ times faster, the matrix part drops from $4\text{ s}$ to $4 / 2 = 2\text{ s}$. The other $6\text{ s}$ are unaffected, so the new total time is $2 + 6 = 8\text{ s}$. Overall speedup is $10\text{ s} / 8\text{ s} = 1.25$, far below $2$.

:::keyidea The unaffected part sets a hard floor on execution time {#l1-amdahl-idea}
An improvement only shrinks the fraction of execution time that uses the faster hardware. Even making the affected part infinitely fast can never remove the unaffected time.
:::

{slides:L1-44}

Note a reuse of one symbol from the slides. Earlier in this chapter $f$ meant clock rate; on [Slide 44](#slide:L1-44), $f$ is reused to mean the **fraction of original execution time** affected by the improvement ($0 \le f \le 1$). In this Amdahl's Law section, $f$ always means that affected time fraction, and $P$ is the improvement factor of the affected part ($P > 1$).

Let original execution time be $T_{\text{old}} = T_{\text{affected}} + T_{\text{unaffected}}$, where $T_{\text{affected}} = f \times T_{\text{old}}$ and $T_{\text{unaffected}} = (1 - f) \times T_{\text{old}}$. Speeding up the affected part by factor $P$ gives the improved execution time ([Slide 44](#slide:L1-44)):

$$
T_{\text{improved}} = \frac{T_{\text{affected}}}{P} + T_{\text{unaffected}} = \frac{f \times T_{\text{old}}}{P} + (1 - f) \times T_{\text{old}} = T_{\text{old}} \times \left((1 - f) + \frac{f}{P}\right)
$$

Dividing $T_{\text{old}}$ by $T_{\text{improved}}$ cancels $T_{\text{old}}$ and gives Amdahl's Law for overall speedup:

:::formula Amdahl's Law {#l1-amdahl-law-formula}
$$
T_{\text{improved}} = \frac{T_{\text{affected}}}{P} + T_{\text{unaffected}}, \qquad \text{Speedup} = \frac{T_{\text{old}}}{T_{\text{improved}}} = \frac{1}{(1 - f) + \frac{f}{P}}
$$
In our $10\text{ s}$ example, $f = 4 / 10 = 0.4$ and $P = 2$, giving $T_{\text{improved}} = 4 / 2 + 6 = 2 + 6 = 8\text{ s}$ and $\text{Speedup} = 1 / (0.6 + 0.2) = 1 / 0.8 = 1.25$.
:::

:::example Amdahl's Law Example-1 from Slide 44 {#l1-ex-amdahl-1}
**Given.** From [Slide 44](#slide:L1-44), floating-point (FP) instructions are improved to run $P = 2$ times faster, and only $10\%$ of actual instructions are FP. Note that the slide treats this $10\%$ directly as the affected execution-time fraction $f = 0.10$ (implicitly assuming FP and non-FP instructions have the same average CPI).

**Find.** Overall program speedup.

**Method.** Substitute $f = 0.10$ and $P = 2$ into $\text{Speedup} = 1 / ((1 - f) + f / P)$.

1. **Unaffected fraction:** $1 - f = 1 - 0.10 = 0.90$.
2. **Improved affected fraction:** $f / P = 0.10 / 2 = 0.05$.
3. **New relative execution time:** $0.90 + 0.05 = 0.95$.
4. **Overall speedup:**
$$
\text{Speedup} = \frac{1}{0.95} = \frac{100}{95} = \frac{20}{19} \approx \mathbf{1.053}
$$

**Check.** Test on a $100\text{ s}$ program: $T_{\text{affected}} = 10\text{ s}$ and $T_{\text{unaffected}} = 90\text{ s}$. After $2\times$ improvement, $T_{\text{improved}} = 10 / 2 + 90 = 5 + 90 = 95\text{ s}$, giving $100 / 95 = 20 / 19 \approx 1.053$.

**Answer.** **Overall speedup is $20 / 19 \approx 1.053$** (only about a $5.3\%$ gain), because $90\%$ of the program's time was untouched.
:::

:::widget amdahl preset=l1-44
Slide the improvement factor from 2 toward 20 while keeping f at 0.10, and watch how quickly the overall speedup flattens near 1.11.
:::

### Solving Backwards and the Unreachable Speedup Limit {slides:L1-45} {#l1-amdahl-example-2}

[Slide 45](#slide:L1-45) reverses the question: given a target overall speedup, how fast must we make the affected part? It also shows when a target becomes impossible.

:::example Amdahl's Law Example-2 from Slide 45 {#l1-ex-amdahl-2}
**Given.** From [Slide 45](#slide:L1-45), a program runs in $T_{\text{old}} = 100\text{ s}$, with multiplication responsible for $T_{\text{affected}} = 80\text{ s}$. The remaining time is $T_{\text{unaffected}} = 100\text{ s} - 80\text{ s} = 20\text{ s}$.

**Find.** (a) The improvement factor $P$ needed on multiplication for $4\times$ overall speedup. (b) Whether $5\times$ overall speedup is possible by improving multiplication alone.

**Method.** Compute the target total time $T_{\text{improved}} = T_{\text{old}} / \text{target speedup}$, then solve $T_{\text{improved}} = T_{\text{affected}} / P + T_{\text{unaffected}}$ for $P$.

**(a) Achieving $4\times$ overall speedup.**

1. **Target execution time:** $T_{\text{improved}} = 100\text{ s} / 4 = 25\text{ s}$.
2. **Time left for multiplication:** $25\text{ s} - 20\text{ s} = 5\text{ s}$.
3. **Solve for $P$:** $80\text{ s} / P = 5\text{ s}$, so $P = 80 / 5 = \mathbf{16}$.

**(b) Testing $5\times$ overall speedup.**

1. **Target execution time:** $T_{\text{improved}} = 100\text{ s} / 5 = 20\text{ s}$.
2. **Time left for multiplication:** $20\text{ s} - 20\text{ s} = 0\text{ s}$.
3. **Solve for $P$:** $80\text{ s} / P = 0\text{ s}$ has no finite solution. Even as $P \to \infty$, multiplication still takes positive time, so total time stays strictly above $20\text{ s}$ and **$5\times$ overall speedup is impossible**.

**Check.** Use the fraction form with $f = 80 / 100 = 0.80$ and $1 - f = 0.20$:
- Part (a): at $P = 16$, $\text{Speedup} = 1 / (0.20 + 0.80 / 16) = 1 / (0.20 + 0.05) = 1 / 0.25 = 4.0$.
- Part (b): as $P \to \infty$, $f / P \to 0$, so the unreachable upper bound is $1 / (1 - f) = 1 / 0.20 = 5.0$.

**Answer.** (a) Multiplication must be made **$16$ times faster** to run the program $4$ times faster.

(b) **$5\times$ overall speedup is impossible** by speeding up multiplication alone, because the unaffected $20\text{ s}$ floor caps speedup strictly below $5$.
:::

{{fig:l1-amdahl-bars}} visualizes both parts of Example-2, showing why the $20\text{ s}$ unaffected block forms a hard wall.

:::diagram l1-amdahl-bars
Amdahl's Law from Slides 43 and 45: shrinking the affected 80 s part cannot remove the unaffected 20 s floor, capping overall speedup below 5.
:::

:::explain
The top bar shows the original $100\text{ s}$ run split into $20\text{ s}$ unaffected in blue and $80\text{ s}$ of multiply time in amber. In the middle bar, speeding up multiplication by $P = 16$ follows the red arrow down to the $5\text{ s}$ red bar, bringing total time to $25\text{ s}$ for a $4\times$ speedup. Look at the dashed blue vertical line through all three rows: even in the bottom limit ($P \to \infty$), the $20\text{ s}$ blue bar never shrinks, making $5\times$ speedup unreachable.
:::

:::widget amdahl preset=l1-45-4x
Change the target overall speedup from 4 toward 4.5 and watch how steeply the required improvement factor P climbs as the goal nears 5.
:::

:::widget amdahl preset=l1-45-5x
Compare this unreachable 5x goal against the 20 s unaffected bar to see why no finite improvement factor can satisfy it.
:::

[Slide 45](#slide:L1-45) summarizes the lesson cleanly. **Performance improvement from using the faster mode is limited by the fraction of the faster mode that can be applied.** In practice, this guides architects to make the common case fast: spend design effort on the operations that consume the largest share of execution time.

:::pitfall Two traps when applying Amdahl's Law {#l1-amdahl-pitfalls}
- **Plugging in an instruction fraction when classes have different CPIs.** In Amdahl's Law, $f$ is the fraction of *execution time*, not instruction count. If floating-point instructions are $20\%$ of instructions but take $4$ cycles each while integer instructions take $1$ cycle, FP takes $50\%$ of execution time, not $20\%$.
- **Treating $1 / (1 - f)$ as an achievable speedup.** Setting $P \to \infty$ gives the asymptotic ceiling $1 / (1 - f)$. Because real hardware always takes nonzero time on the affected work, no finite improvement can actually reach $1 / (1 - f)$.
:::

{slides:L1-44}

:::question Choosing between a modest speedup on a large part and a huge speedup on a small part {#l1-q-amdahl-compare-two}
A program runs in $200\text{ s}$ on a baseline processor. Two mutually exclusive hardware upgrades are proposed:

- **Option A:** Speeds up a stage that currently takes $120\text{ s}$ by a factor of $3$.
- **Option B:** Speeds up a different stage that currently takes $60\text{ s}$ by a factor of $10$.

- **(a)** Compute the new execution time and overall speedup for Option A and Option B. Which upgrade wins?
- **(b)** Could Option B ever beat Option A if its improvement factor were increased from $10$ to any arbitrarily large finite value? Justify with a number.
:::

:::solution
**Given.** $T_{\text{old}} = 200\text{ s}$. Option A: $T_{\text{affected},A} = 120\text{ s}$, $P_A = 3$. Option B: $T_{\text{affected},B} = 60\text{ s}$, $P_B = 10$.

**Find.** (a) Improved execution times, overall speedups and the better option. (b) Whether any improvement factor on Option B can beat Option A.

**Method.** Apply $T_{\text{improved}} = T_{\text{affected}} / P + T_{\text{unaffected}}$ to both options, then compute Option B's asymptotic ceiling as $P_B \to \infty$.

**(a) Comparing Option A and Option B.**

1. **Option A unaffected time:** $200\text{ s} - 120\text{ s} = 80\text{ s}$.
2. **Option A improved time:** $120\text{ s} / 3 + 80\text{ s} = 40\text{ s} + 80\text{ s} = \mathbf{120\text{ s}}$.
3. **Option A overall speedup:** $200\text{ s} / 120\text{ s} = 5 / 3 \approx \mathbf{1.67}$.
4. **Option B unaffected time:** $200\text{ s} - 60\text{ s} = 140\text{ s}$.
5. **Option B improved time:** $60\text{ s} / 10 + 140\text{ s} = 6\text{ s} + 140\text{ s} = \mathbf{146\text{ s}}$.
6. **Option B overall speedup:** $200\text{ s} / 146\text{ s} = 100 / 73 \approx \mathbf{1.37}$.
7. **Compare:** Because $120\text{ s} < 146\text{ s}$ ($1.67 > 1.37$), **Option A** wins.

**(b) Upper limit of Option B.**

1. **Time floor for Option B:** Even as $P_B \to \infty$, the unaffected $140\text{ s}$ remains, so $T_B > 140\text{ s}$.
2. **Speedup ceiling for Option B:** $200\text{ s} / 140\text{ s} = 10 / 7 \approx \mathbf{1.43}$.
3. **Compare against Option A:** Option B's unreachable ceiling ($1.43$) stays below Option A's achieved speedup ($1.67$). **No finite speedup on Option B can ever beat Option A.**

**Check.** Verify via fraction form: Option A has $f_A = 120 / 200 = 0.60$, giving $1 / (0.40 + 0.60 / 3) = 1 / 0.60 = 5 / 3 \approx 1.67$. Option B has $f_B = 60 / 200 = 0.30$, giving ceiling $1 / (1 - 0.30) = 1 / 0.70 = 10 / 7 \approx 1.43$.

**Answer.** (a) **Option A wins**, cutting execution time to **$120\text{ s}$** with speedup **$1.67$**, against Option B's **$146\text{ s}$** with speedup **$1.37$**.

(b) **No.** Option B's speedup is capped strictly below **$1.43$** ($10/7$), which can never reach Option A's $1.67$.
:::

{slides:L1-45}

:::question Connecting instruction mix, execution-time fraction and Amdahl's Law {#l1-q-amdahl-cpi-fraction}
A program executes $20\%$ floating-point (FP) instructions with class CPI $4$ and $80\%$ integer instructions with class CPI $1$.

- **(a)** Find the baseline weighted average CPI and the fraction of *execution time* spent on FP instructions.
- **(b)** A hardware redesign speeds up FP instructions by $4\times$ (lowering FP class CPI from $4$ to $1$) without changing clock cycle time $T_c$ or instruction count $\text{IC}$. Compute the overall speedup using Amdahl's Law, and verify it directly using the new weighted average CPI.
:::

:::solution
**Given.** Instruction fractions are $F_{\text{FP}} = 0.20$ at class CPI $4$ and $F_{\text{Int}} = 0.80$ at class CPI $1$. Redesign improves FP by $P = 4$ (FP class CPI becomes $4 / 4 = 1$), with $\text{IC}$ and $T_c$ unchanged.

**Find.** (a) Baseline average CPI and FP execution-time fraction $f$. (b) Overall speedup via Amdahl's Law and verification via weighted CPI.

**Method.** Compute each class's contribution to baseline CPI to find $f$ (ratio of FP cycles to total cycles), apply Amdahl's Law with $P = 4$, then cross-check with $\text{CPI}_{\text{old}} / \text{CPI}_{\text{new}}$.

**(a) Baseline CPI and FP execution-time fraction.**

1. **FP cycles per instruction:** $4 \times 0.20 = 0.80$.
2. **Integer cycles per instruction:** $1 \times 0.80 = 0.80$.
3. **Baseline weighted average CPI:** $\text{CPI}_{\text{old}} = 0.80 + 0.80 = \mathbf{1.60}$.
4. **FP fraction of execution time:** Because $\text{IC}$ and $T_c$ are shared, execution time is proportional to cycles per instruction:
$$
f = \frac{0.80}{1.60} = \mathbf{0.50} \quad (50\%)
$$

**(b) Overall speedup via Amdahl's Law and CPI check.**

1. **Amdahl's Law speedup ($f = 0.50$, $P = 4$):**
$$
\text{Speedup} = \frac{1}{(1 - 0.50) + \frac{0.50}{4}} = \frac{1}{0.50 + 0.125} = \frac{1}{0.625} = \frac{1000}{625} = \frac{8}{5} = \mathbf{1.6}
$$

**Common wrong answer.** "Since $20\%$ of instructions are FP, set $f = 0.20$ to get $1 / (0.80 + 0.20 / 4) = 1 / 0.85 \approx 1.18$." That error confuses instruction fraction ($0.20$) with execution-time fraction ($0.50$). Because each FP instruction costs $4$ cycles against $1$ cycle for integer, the $20\%$ FP instructions actually consume half of the processor's time.

**Check.** Recompute directly from Performance Equation II using the new FP class CPI of $1$:
- New average CPI: $\text{CPI}_{\text{new}} = (1 \times 0.20) + (1 \times 0.80) = 0.20 + 0.80 = 1.00$.
- Because $\text{IC}$ and $T_c$ are unchanged, $\text{Speedup} = \text{CPI}_{\text{old}} / \text{CPI}_{\text{new}} = 1.60 / 1.00 = 1.6$. Matches Amdahl's Law exactly.

**Answer.** (a) Baseline average CPI is **1.60**, and FP instructions consume **$50\%$** ($f = 0.50$) of execution time.

(b) Speeding up FP instructions by $4\times$ yields an overall speedup of **1.6**.
:::

## Quick Revision: Introduction and CPU Performance Measurement {slides:none} {#l1-rev-intro-perf}

:::recap Technology, computer structure and Performance Equation I {#l1-rev-card-1}
| Concept | Key formula or rule | Where |
| :- | :- | :- |
| Moore's Law | Transistor count per chip ==doubles roughly every 2 years== (empirical trend, bounded by physical limits) | [Moore's Law](#l1-moores-law) |
| Five classic components | ==Input, Output, Memory, Datapath and Control== (Datapath + Control = Processor) | [Five components](#l1-five-components-focus) |
| Computer architecture | ==ISA + Machine Organization== (ISA is the software-hardware contract) | [ISA and architecture](#l1-isa-and-architecture) |
| Response time vs throughput | Response time is ==time for one job==; throughput is ==total work per unit time== | [Time and throughput](#l1-time-and-throughput) |
| Relative performance | X is $n$ times faster than Y when ==$T_{\text{CPU},Y} / T_{\text{CPU},X} = n$== | [Relative performance](#l1-relative-performance) |
| Performance Equation I | ==$T_{\text{CPU}} = \text{CPU clock cycles} \times T_c = \text{CPU clock cycles} / f$== | [Performance Equation I](#l1-clock-and-perf-eq-1) |
:::

:::recap Performance Equation II, MIPS rate, SPEC and Amdahl's Law {#l1-rev-card-2}
| Concept | Key formula or rule | Where |
| :- | :- | :- |
| Performance Equation II | ==$T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c = (\text{IC} \times \text{CPI}) / f$== | [Performance Equation II](#l1-perf-eq-2) |
| Weighted average CPI | ==$\text{CPI} = \sum (\text{CPI}_i \times \text{IC}_i) / \text{IC} = \sum (\text{CPI}_i \times F_i)$== | [Weighted average CPI](#l1-weighted-cpi) |
| MIPS rate | ==$\text{MIPS rate} = \text{IC} / (T_{\text{CPU}} \times 10^6) = f / (\text{CPI} \times 10^6)$==; safe alone only when $\text{IC}$ matches | [MIPS rate](#l1-mips-rate) |
| What affects $T_c$ | Algorithm, language and compiler affect $\text{IC}$ and $\text{CPI}$; ==only ISA and hardware affect $T_c$== | [Performance summary](#l1-performance-summary) |
| SPEC geometric mean | ==$\sqrt[n]{\prod \text{SPECRatio}_i}$==; ratios of geometric means cancel the reference machine | [SPEC geometric mean](#l1-spec-geomean) |
| Amdahl's Law | ==$\text{Speedup} = 1 / ((1 - f) + f / P)$==; bounded strictly below $1 / (1 - f)$ | [Amdahl's Law](#l1-amdahl-formula) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| Moore's Law | | #l1-moores-law | Empirical observation by Gordon Moore (1965) that transistors per integrated circuit double roughly every two years. |
| uniprocessor | single-core processor | #l1-perf-feature-cost | A processor with a single execution core running one instruction stream. |
| feature size | | #l1-perf-feature-cost | Physical size of an individual transistor on an integrated circuit, shrinking from micrometers to nanometers. |
| five classic components | | | hide |
| central processing unit | CPU; processor | #l1-five-components-focus | The active hardware core of a computer, composed of the datapath and the control unit. |
| datapath | | #l1-five-components-focus | The processor hardware that holds registers and performs arithmetic and data movement. |
| control | control unit | #l1-five-components-focus | The processor hardware that generates control signals directing the datapath, memory and I/O devices. |
| instruction set architecture | ISA; instruction set | #l1-isa-and-architecture | The hardware-software interface defining machine instructions, registers, data types and memory addressing. |
| computer architecture | | #l1-isa-and-architecture | The combination of instruction set architecture (ISA) and machine organization. |
| machine organization | | #l1-isa-and-architecture | The hardware implementation below the ISA, including datapath, control, caches, pipelines and circuits. |
| response time | latency | #l1-time-and-throughput | Total time from start to finish required to complete a single job. |
| throughput | | #l1-time-and-throughput | Total amount of work or number of jobs a computer completes per unit time. |
| elapsed time | wall-clock time | #l1-time-and-throughput | Total response time of a task, including CPU time, memory stalls, I/O wait and other programs. |
| CPU execution time | CPU time; execution time | #l1-time-and-throughput | Time the processor spends actively executing a program's instructions, excluding I/O wait and other programs. |
| relative performance | speedup | #l1-relative-performance | Ratio of two computers' performances, equal to the inverse ratio of their CPU execution times. |
| clock cycle | clock tick | #l1-clock-and-perf-eq-1 | One tick of the processor's internal clock; hardware state updates cycle by cycle. |
| clock cycle time | cycle time; clock period | #l1-clock-and-perf-eq-1 | Duration of one processor clock cycle ($T_c$), measured in picoseconds, nanoseconds or microseconds. |
| clock rate | clock frequency | #l1-clock-and-perf-eq-1 | Number of clock cycles per second ($f = 1 / T_c$), measured in MHz or GHz. |
| Performance Equation I | | #l1-clock-and-perf-eq-1 | CPU execution time equals CPU clock cycles multiplied by clock cycle time ($T_{\text{CPU}} = \text{Cycles} \times T_c$). |
| instruction count | IC | #l1-perf-eq-2 | Total number of machine instructions executed while running a program. |
| average CPI | CPI; cycles per instruction | #l1-perf-eq-2 | Average number of clock cycles required per executed instruction for a program. |
| Performance Equation II | second performance equation | #l1-perf-eq-2 | The three-factor equation $T_{\text{CPU}} = \text{IC} \times \text{CPI} \times T_c = (\text{IC} \times \text{CPI}) / f$. |
| weighted average CPI | class CPI | #l1-weighted-cpi | Program CPI found by weighting each class CPI by its fraction of executed instructions. |
| MIPS rate | millions of instructions per second | #l1-mips-rate | Instruction execution rate equal to $\text{IC} / (T_{\text{CPU}} \times 10^6)$; distinct from the MIPS instruction set. |
| SPEC | Standard Performance Evaluation Corporation; benchmark suites; SPECRatio; geometric mean | #l1-spec-overview | Independent industry body that maintains standard CPU benchmark suites summarized by the geometric mean of normalized ratios. |
| Amdahl's Law | | #l1-amdahl-formula | Law stating that overall speedup from improving a time fraction $f$ by factor $P$ is $1 / ((1 - f) + f / P)$, capped below $1 / (1 - f)$. |
| Sequence 1 | | | hide |
| Sequence 2 | | | hide |
| Computer A | | | hide |
| Computer B | | | hide |
| particular computer | | | hide |
| Input | | | hide |
| Output | | | hide |
| Memory | | | hide |
| user CPU time | | | hide |
| system CPU time | | | hide |
| CINT2000 | | | hide |
| CFP2000 | | | hide |
| SPEC CPU2006 | | | hide |
| Option A | | | hide |
| Option B | | | hide |
| Upgrade 1 | | | hide |
| Upgrade 2 | | | hide |
:::
