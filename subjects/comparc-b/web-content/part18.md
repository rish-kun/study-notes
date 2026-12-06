# Instruction Level Parallelism I: The Tomasulo Loop and Precise Interrupts {slides:L37-60} {#l37c-instruction-level-parallelism-i}

The [six-instruction example](#l37b-instruction-level-parallelism-i) ran a short straight piece of code on Tomasulo's machine. Real programs spend most of their time in loops. In [loop unrolling](#l37a-loop-unrolling) the compiler copied a loop body by hand and gave each copy its own registers, so the copies could overlap. This chapter asks whether Tomasulo's hardware can overlap the iterations of the plain, unchanged loop by itself. It then asks a harder question: what state is the machine in when one of those overlapped instructions raises an exception?

## The Loop Example {slides:L37-60} {#l37c-loop-example}

This section runs a five-instruction loop on Tomasulo's machine for twenty clock cycles. Watch two things: which station or buffer each instruction gets, and which tag every waiting entry names.

### The Loop and Its Assumptions {#l37c-loop-setup}

The loop multiplies every element of an array by one number, the scalar held in `F2`. Each element is a double precision number of 8 bytes. Register `R1` holds the address of the current element, and the loop walks down the array 8 bytes at a time. Slide 60 writes the loop in the older spelling that the Tomasulo tables use:

```text
Loop: LD     F0  0   R1
      MULTD  F4  F0  F2
      SD     F4  0   R1
      SUBI   R1  R1  #8
      BNEZ   R1  Loop
```

These are older spellings of familiar operations. `LD` is `L.D`, `MULTD` is `MUL.D` and `SD` is `S.D`. `SUBI` is the `DSUBUI` of the add-a-scalar loop. So the first line reads `L.D F0,0(R1)`. Each line does one job:

| Line | What it does | Why it is there |
| :- | :- | :- |
| `LD F0 0 R1` | Loads the 8-byte word at address 0 plus `R1` into `F0`. | Brings in the current element. |
| `MULTD F4 F0 F2` | Puts `F0` times `F2` into `F4`. | Scales the element by the scalar. |
| `SD F4 0 R1` | Stores `F4` at address 0 plus `R1`. | Writes the scaled element back in place. |
| `SUBI R1 R1 #8` | Subtracts 8 from `R1`. | Moves to the next element down, 8 bytes lower. |
| `BNEZ R1 Loop` | Jumps back to `Loop` while `R1` is not 0. | Ends the loop when `R1` reaches 0. |

Slide 61 starts `R1` at 80. So the loop handles the elements at 80, 72, 64 and so on down to 8, which is $80 / 8 = 10$ iterations.

The slide also sets how long each operation takes to execute. This number of clock cycles is the execution latency, the same sense as in the [six-instruction example](#l37b-instruction-level-parallelism-i). It is not the count of stall cycles that the add-a-scalar loop called latency.

**Given.** The listing above, `R1` = 80 at the start, and these execution latencies from slide 60:

| Operation | Execution latency | Slide's reason |
| :- | :- | :- |
| `MULTD` | 4 clock cycles | "This time": the six-instruction example used 10 |
| `LD` of iteration 1 | 8 clock cycles | an L1 cache miss |
| `LD` of iteration 2 | 1 clock cycle | a hit |
| `SD` | 3 clock cycles | |

A load hits when its word is already in the level 1 cache. It misses when the word must come from a slower level ([the memory hierarchy](#l30a-memory-hierarchy)). The slide asks to show 2 iterations.

**Find.** For each floating point instruction of iterations 1 and 2: the cycles in which it issues, completes execution and writes its result.

{{fig:l37c-loop-listing}} lays out the two iterations side by side, before any cycle is run.

:::diagram l37c-loop-listing
The loop body written out for iterations 1 and 2, with the address each load and store uses and the data flow inside each iteration (notes' drawing from slide 60).
:::

:::explain
Iteration 1 is drawn in violet on the left and iteration 2 in green on the right, the two colours the slides use for them. Inside each iteration, the solid arrows follow the data: the loaded value goes through `F0` to `MULTD`, and the product goes through `F4` to `SD`. The dashed grey lines join the places where both iterations use the same register name. Find the address of iteration 2's load: it is 72, because iteration 1's `SUBI` subtracted 8 from 80.
:::

The two iterations use the same names `F0` and `F4`. On a machine that waits on register names, iteration 2 would have to wait for iteration 1 to finish with them. The trace shows that Tomasulo's machine does not wait.

{slides:L37-61}

Slide 61 shows the tables at cycle 0. They are the three tables of the six-instruction example, with four changes:

| Part of slide 61 | What it holds |
| :- | :- |
| Iteration count column (ITER) | The iteration each row of the instruction status belongs to: three rows for iteration 1 and three for iteration 2. |
| Store1, Store2, Store3 ("Added Store Buffers") | Buffers for stores, with Busy, Addr and Fu. Fu names the station whose result the store will write, and later holds that value. |
| Code panel ("Instruction Loop") | The loop, with an arrow at the instruction that issues in each cycle. |
| `R1` before the register result status | The value of `R1`: 80 at cycle 0. The slide notes it is used for addresses and for iteration control. |

The integer instructions `SUBI` and `BNEZ` get no row in the instruction status and no station. The slides say only that they are **dispatched**, and the arrow in the Code panel shows when. Here dispatched means that the instruction takes its issue cycle without using a reservation station. The add stations Add1 to Add3 stay empty for the whole example, because the loop has no add. Three small labels sit above the value and tag columns, as in the six-instruction example's tables. S1 and S2 name the first and second source operands, and RS the reservation station (RS) that will supply one.

The tables write values in a short form. `R(F2)` is the value read from register `F2`. `M[80]` is the word loaded from address 80; the six-instruction example wrote such a word as `M(A1)`. `[80]*F2` is `M[80]` times the value of `F2`, the product a multiply station produces.

**Method.** The machine follows [the three stages](#l37b-three-stages), timed by these rules:

1. **Issue.** One instruction issues per cycle, in program order. A floating point instruction needs a free station or buffer of its kind. If none is free, it waits, and every instruction behind it waits too. `SUBI` and `BNEZ` each take one issue cycle.
2. **Address.** A load or store computes its address at issue, as 0 plus `R1`, and keeps it in its buffer.
3. **A load** starts in its issue cycle and completes after its execution latency: completion = issue + latency.
4. **A waiting instruction** starts in the cycle its operand is written on the common data bus (CDB) and completes latency cycles later: completion = arrival + latency. This rule covers `MULTD` waiting for its load and `SD` waiting for its product.
5. **Write.** In the cycle after completion, a load or multiply puts its result on the CDB. Every station, buffer or register whose tag field names it copies the value, and its station frees. A store writes memory in that cycle, and its buffer frees.
6. **Reuse.** A station freed in cycle $c$ takes a new instruction from cycle $c + 1$ on.

### Cycles 1 to 8: Two Iterations Issue {slides:L37-62} {#l37c-loop-issue}

In the first eight cycles nothing finishes. Every cycle issues one instruction, and the waiting entries build up a chain of tags.

**Cycle 1.** Iteration 1's `LD` is first in program order. Load1 is free, so the `LD` issues there with address $0 + 80 = 80$. The register result status now says `F0` will be written by Load1. The load starts its 8 cycles of miss.

**Cycle 2.** Iteration 1's `MULTD` needs a multiply station; Mult1 is free. Its first operand is `F0`, and `F0`'s status names Load1, so Mult1 gets Qj = Load1. Its second operand `F2` has no producer in flight, so its value is copied at once: Vk = `R(F2)`. `F4` now names Mult1.

Slides 63 to 69 continue one cycle at a time. Each cycle number in the trace links to its slide.

{slides:L37-63..69}

| Cycle | Issued | Completes | Written (CDB or memory) | `F0` | `F4` | `R1` | Why |
| :-: | :- | :- | :- | :-: | :-: | :-: | :- |
| [1](#slide:L37-62) | iteration 1 `LD` to Load1, address $0 + 80 = 80$ | none | none | Load1 | | 80 | Rules 1 and 2 |
| [2](#slide:L37-63) | iteration 1 `MULTD` to Mult1: Vk = `R(F2)`, Qj = Load1 | none | none | Load1 | Mult1 | 80 | Rule 1; `F0` names Load1 |
| [3](#slide:L37-64) | iteration 1 `SD` to Store1: address 80, Fu = Mult1 | none | none | Load1 | Mult1 | 80 | Rule 2; `F4` names Mult1 |
| [4](#slide:L37-65) | `SUBI` dispatched | none | none | Load1 | Mult1 | 80 | Rule 1; no station needed |
| [5](#slide:L37-66) | `BNEZ` dispatched | none | none | Load1 | Mult1 | 72 | The `R1` box shows `SUBI`'s result: $80 - 8 = 72$ |
| [6](#slide:L37-67) | iteration 2 `LD` to Load2, address $0 + 72 = 72$ | none | none | Load2 | Mult1 | 72 | Rules 1 and 2; `F0` now names Load2 |
| [7](#slide:L37-68) | iteration 2 `MULTD` to Mult2: Vk = `R(F2)`, Qj = Load2 | none | none | Load2 | Mult2 | 72 | `F0` names Load2. Rule 3 would complete Load2 now, $6 + 1 = 7$; the slide shows no completion |
| [8](#slide:L37-69) | iteration 2 `SD` to Store2: address 72, Fu = Mult2 | none | none | Load2 | Mult2 | 72 | Rule 2; `F4` names Mult2 |

Four of these cycles need a closer look.

- **Cycle 3, slide 64: "Implicit renaming sets up data flow graph."** A **data flow graph** draws each instruction as a node. An arrow runs from the instruction that produces a value to each one that uses it. The slide draws two such arrows: Load1 to Mult1, and Mult1 to Store1. The tags Qj = Load1 and Fu = Mult1 are exactly those arrows. Nobody drew the graph; the renaming at issue built it.
- **Cycle 5, slide 66: "And, `BNEZ` instruction."** `BNEZ` is dispatched in cycle 5, and iteration 2's `LD` issues in cycle 6. The slides never show the branch being decided. They fetch from `Loop` at once, as if the branch were predicted taken, and they do not say so. The guess is right here, because `R1` = 72 is not 0.
- **Cycle 6, slide 67: "Notice that `F0` never sees Load from location 80."** From cycle 6 on, `F0`'s status names Load2. When Load1 writes `M[80]` in cycle 10, register `F0` will not take it, because rule 5 copies a value only where the tag matches. Only Mult1, which names Load1, receives `M[80]`.
- **Cycle 7, slide 68: "Register file completely detached from computation"** and **"First and Second iteration completely overlapped."** No station waits on a register: each waits on a tag. The register file gave only `R(F2)`, copied at issue. By cycle 7 both iterations' loads and multiplies sit in stations, and iteration 2's store follows in cycle 8. All this happens while the first load is still missing.

After cycle 8, both iterations are in flight. `F0` and `F4` each have two versions on the way. The register result status shows only the newest producers, Load2 and Mult2. The older producers, Load1 and Mult1, are still named by the entries that need them: Mult1's Qj and Store1's Fu.

**Check.** Every tag in a Qj or Fu field must name a busy station that holds an earlier instruction. Mult1's Qj names Load1 (busy, iteration 1's `LD`). Mult2's Qj names Load2 (busy, issued in cycle 6, before Mult2's cycle 7). Store1's Fu names Mult1 and Store2's Fu names Mult2, both busy and both earlier. This fails if a tag was taken from the register status of the wrong cycle, for example Mult2 given Qj = Load1.

{{fig:l37c-loop-snapshot-cycle8}} shows the station tables at cycle 8 with every tag drawn as an arrow.

:::diagram l37c-loop-snapshot-cycle8
The load buffers, multiply stations, store buffers and register result status at cycle 8, with an arrow from each waiting entry to the station it names (redraws slide 69).
:::

:::explain
The three blocks in the top row are, from left to right, the store buffers, the multiply stations and the load buffers. Iteration 1's entries are violet and iteration 2's are green. Every blue arrow starts at a tag and ends at the station that will produce the value. Start at Store1's Fu and follow it into Mult1, then Mult1's Qj into Load1: that is iteration 1's data flow graph. The register row at the bottom points only at Load2 and Mult2. Find the station that no register points at although a store still waits for it: Mult1.
:::

### Cycles 9 to 11: The Loads Return {slides:L37-70} {#l37c-loads-return}

In these three cycles both loads complete and write, and the multiplies start. One of the two loads does not follow the stated latency.

**Cycle 9.** Iteration 1's `LD` completes, because it issued in cycle 1 and takes 8 cycles: $1 + 8 = 9$ (rule 3). The slide asks "Load1 completing: who is waiting?" Mult1 is, since its Qj names Load1. `SUBI` of iteration 2 is dispatched; the slide notes "Dispatching `SUBI`".

{slides:L37-71}

**Cycle 10.** Load1 writes `M[80]` on the CDB (rule 5). Mult1 copies it into Vj, its Qj clears, and the multiply starts: the Time column, the cycles still to execute, shows 4. Load1 is free again. Register `F0` does not take `M[80]`, since `F0` names Load2. `BNEZ` is dispatched, and `R1` shows $72 - 8 = 64$. The slide also prints Exec Comp 10 for iteration 2's `LD`, and asks "Load2 completing: who is waiting?" Mult2 is.

That 10 does not follow from the slides' own numbers. Slide 60 says the second load is a hit and takes 1 clock. It issued in cycle 6, so rule 3 gives completion in $6 + 1 = 7$ and a write in $7 + 1 = 8$. Slide 71 shows it completing in cycle 10, and slide 72 shows it writing in cycle 11. The slides give no reason for the three extra cycles. These notes follow the slides' numbers from here on, since every later slide is built on them.

{{fig:l37c-loop-snapshot-cycle10}} shows the tables at cycle 10, with the delayed completion marked.

:::diagram l37c-loop-snapshot-cycle10
The tables at cycle 10: Load1 has written M[80] into Mult1, which starts with Time 4, while iteration 2's load completes three cycles later than its 1-cycle hit would give (redraws slide 71).
:::

:::explain
The amber arrow is this cycle's CDB write: it runs from Load1, now free, into Mult1's row, whose Vj field now holds `M[80]`. Mult1's Time column reads 4. The blue arrows are tags that still wait: Mult2's Qj names Load2, and the stores still name Mult1 and Mult2. In the instruction status strip at the top, iteration 2's `LD` shows Exec Comp 10 in a red outline. The red note beside it says that the stated 1 clock hit gives 7. Find the register row: `F0` still names Load2, so register `F0` did not receive `M[80]`.
:::

{slides:L37-72}

**Cycle 11.** Load2 writes `M[72]`; Mult2 copies it into Vj and starts with Time 4. Mult1 counts down to 3. The slide's remark is "Next load in sequence": iteration 3's `LD` issues with address $0 + 64 = 64$, and `F0` now names its buffer.

The slide puts that load in Load3. By rule 6, Load1 was free to take it: Load1 wrote in cycle 10, so it accepts a new load from $10 + 1 = 11$. Load2 is not free yet, since it writes in this same cycle. The slides do not say how a buffer is chosen; these notes follow slide 72 and use Load3.

The slides set no latency for this third load. They do not show it finishing either: Load3 is still busy at cycle 20, the last slide.

### Cycles 12 to 16: Stalls at Issue and the Multiplies {slides:L37-73} {#l37c-loop-multiplies}

Now issue stops for four cycles, although no instruction waits for a register. The reason is a full set of stations.

**Cycle 12.** The next instruction in program order is iteration 3's `MULTD`. The slide asks "Why not issue third multiply?" A multiply needs a multiply station, and both are busy: Mult1 until it writes in cycle 15, and Mult2 until cycle 16. So the `MULTD` cannot issue. This is a structural hazard, the case of the [issue stage](#l37b-three-stages) in which no station is free. Mult1 shows Time 2 and Mult2 shows Time 3.

{slides:L37-74..77}

| Cycle | Issued | Completes | Written (CDB or memory) | `F0` | `F4` | `R1` | Why |
| :-: | :- | :- | :- | :-: | :-: | :-: | :- |
| [13](#slide:L37-74) | none: `MULTD` still waits | none | none | Load3 | Mult2 | 64 | Rule 1: no free multiply station. Times: Mult1 1, Mult2 2 |
| [14](#slide:L37-75) | none | iteration 1 `MULTD` (Mult1): $10 + 4 = 14$ | none | Load3 | Mult2 | 64 | Rule 4; Mult2 Time 1 |
| [15](#slide:L37-76) | none | iteration 2 `MULTD` (Mult2): $11 + 4 = 15$ | Mult1 writes `[80]*F2`; Store1 copies it; Mult1 frees | Load3 | Mult2 | 64 | Rules 4 and 5 |
| [16](#slide:L37-77) | iteration 3 `MULTD` to Mult1: Vk = `R(F2)`, Qj = Load3 | none | Mult2 writes `[72]*F2`; Store2 copies it; Mult2 frees | Load3 | Mult1 | 64 | Rule 6: Mult1 freed in 15, so it is free from $15 + 1 = 16$ |

The slides ask a question in three of these cycles.

- **Cycle 13: "Why not issue third store?"** Iteration 3's `SD` is behind the stalled `MULTD` in program order. Issue is in order (rule 1), so the store cannot pass it. A free buffer is not the problem: Store3 is free.
- **Cycle 14: "Mult1 completing. Who is waiting?"** Store1, whose Fu names Mult1. In cycle 15 Store1's Fu changes from the tag Mult1 to the value `[80]*F2`. Register `F4` does not take this value, because `F4` names Mult2.
- **Cycle 15: "Mult2 completing. Who is waiting?"** Store2, whose Fu names Mult2. It receives `[72]*F2` in cycle 16.

In cycle 16 two things happen at once on slide 77. Mult2's write would give register `F4` the value `[72]*F2`, and the new `MULTD` renames `F4` to Mult1 in the same cycle. The slide shows `F4` naming Mult1. The same thing happened to `F0` in cycle 11.

Slide 77 also prints 4 in Mult1's Time column, although Mult1 still waits for Load3. By rule 4 a station counts down only after its operand arrives. Slides 78 to 81 leave Mult1's Time column empty. These notes read the 4 as not yet counting; the slides do not explain it.

{{fig:l37c-loop-snapshot-cycle16}} shows the tables at cycle 16.

:::diagram l37c-loop-snapshot-cycle16
The tables at cycle 16: both stores hold their products, Mult2 is free, and iteration 3's multiply has finally issued into Mult1, where it waits for Load3 (redraws slide 77).
:::

:::explain
Read the store buffers first: Store1 and Store2 now hold values, `[80]*F2` and `[72]*F2`, in place of tags, so no blue arrow leaves them. Mult1 holds iteration 3's `MULTD`, drawn unshaded like the other iteration 3 entries. Its blue arrow points at Load3. The red note above the multiply stations marks the four cycles, 12 to 15, in which this `MULTD` waited to issue. Find the station that holds no instruction: Mult2.
:::

### Cycles 17 to 20: The Stores and the Next Iteration {slides:L37-78} {#l37c-loop-stores}

The last four cycles finish both iterations' stores, and issue moves on to iteration 4.

**Cycle 17.** Iteration 3's `SD` issues to Store3 with address 64 (rule 2: `R1` is still 64). Its Fu names Mult1, which holds iteration 3's `MULTD`.

Slides 79 to 81 finish the two stores. Each store started when its product arrived (rule 4).

{slides:L37-79..81}

| Cycle | Issued | Completes | Written (CDB or memory) | `F0` | `F4` | `R1` | Why |
| :-: | :- | :- | :- | :-: | :-: | :-: | :- |
| [18](#slide:L37-79) | `SUBI` dispatched | iteration 1 `SD` (Store1): $15 + 3 = 18$ | none | Load3 | Mult1 | 64 | Rule 4: its data arrived in cycle 15 |
| [19](#slide:L37-80) | `BNEZ` dispatched | iteration 2 `SD` (Store2): $16 + 3 = 19$ | Store1 writes memory at address 80; Store1 frees | Load3 | Mult1 | 56 | Rule 5; `R1` shows $64 - 8 = 56$ |
| [20](#slide:L37-81) | iteration 4 `LD` to Load1, address $0 + 56 = 56$ | none | Store2 writes memory at address 72; Store2 frees | Load1 | Mult1 | 56 | Rules 1 and 2; Load1 has been free since cycle 10 |

Slide 81 ends the example with "Once again: In-order issue, out-of-order execution and out-of-order completion." Here is the collected instruction status for the two iterations, as slide 81 prints it:

| Iteration | Instruction | Issue | Exec Comp | Write Result |
| :-: | :- | :-: | :-: | :-: |
| 1 | `LD F0 0 R1` | 1 | 9 | 10 |
| 1 | `MULTD F4 F0 F2` | 2 | 14 | 15 |
| 1 | `SD F4 0 R1` | 3 | 18 | 19 |
| 2 | `LD F0 0 R1` | 6 | 10 | 11 |
| 2 | `MULTD F4 F0 F2` | 7 | 15 | 16 |
| 2 | `SD F4 0 R1` | 8 | 19 | 20 |

The integer instructions were dispatched in pairs, `SUBI` and then `BNEZ`. The pairs came in cycles 4 and 5, 9 and 10, and 18 and 19, for iterations 1, 2 and 3.

The table shows each of slide 81's three claims. The Issue column runs 1, 2, 3, 6, 7, 8 in program order: in-order issue. Iteration 2's `LD` started executing in cycle 6, before iteration 1's `MULTD`, an earlier instruction, started in cycle 10: out-of-order execution. Iteration 2's `LD` also completed in cycle 10, before that same `MULTD` completed in cycle 14: out-of-order completion.

**Check.** The two multiplies can be checked by a second route, the Time column of the slides. Mult1 shows Time 4 in cycle 10 and 3, 2, 1, 0 in cycles 11 to 14 (slides 72 to 75). It reaches 0 in cycle 14, the completion the rule gave. Mult2 shows 4 in cycle 11 and reaches 0 in cycle 15 (slide 76), again matching. This fails if a multiply's start was taken as its issue cycle: that would give $2 + 4 = 6$ for Mult1. The stores have no Time column, so their check is the known value: slide 81 prints 18 and 19, the values of rule 4.

{{fig:l37c-loop-timeline}} draws the whole run as one bar per instruction.

:::diagram l37c-loop-timeline
The loop example as a timeline over cycles 1 to 20: issue, waiting, executing and writing for every instruction of iterations 1 to 4, with the stalled issue of iteration 3's multiply (notes' drawing from slides 62 to 81).
:::

:::explain
Each row is one instruction in program order, and each column one clock cycle. An I marks the issue or dispatch cycle and a W the write cycle. Grey cells are waiting and coloured cells are executing: violet for iteration 1 and green for iteration 2. The amber hatched cells on iteration 2's `LD` are cycles 8 to 10, which the stated 1 clock hit does not explain. The red cells on iteration 3's `MULTD` are cycles 12 to 15, when it could not issue. Iteration 3's `LD` stays grey from cycle 12 to the end, with the note "no latency given": the slides never show it finishing. Find the first column in which iteration 1's `LD` is still executing while iteration 2's `LD` has already issued: cycle 6.
:::

:::pitfall Two wrong readings of the loop
- **"Iteration 2 must wait for iteration 1, since both write `F0` and `F4`."** It tempts because the code reuses the names. But iteration 2's `LD` issued in cycle 6, four cycles before iteration 1's `LD` wrote anything. Each iteration's `F0` became a different tag: Load1, then Load2.
- **"Iteration 3's `MULTD` waits in cycles 12 to 15 for its operand `F0`."** Waiting for an operand happens inside a station, after issue. This `MULTD` had not issued at all, because no multiply station was free. Mult1 freed in cycle 15, and the `MULTD` issued in cycle 16, still without its operand.
:::

{slides:L37-71}

:::question The loop with the stated hit latency {#l37c-q-stated-latency-cycle12}
Run the loop example again with the stated latencies taken at their word. Iteration 2's `LD`, a hit, takes 1 clock cycle, and so does iteration 3's `LD`. Iteration 1's `LD` takes 8, `MULTD` 4 and `SD` 3, as on slide 60. Issue order and station choices are the slides': iteration 3's `LD` goes to Load3. `R1` starts at 80.

- **(a)** Give the issue, completion and write cycles of the first two iterations' `LD` and `MULTD`, as far as they are known by cycle 12.
- **(b)** Give the load buffers, multiply stations (with Time), store buffers and the register result status of `F0`, `F4` and `R1` at cycle 12.
- **(c)** Can iteration 3's `MULTD` issue in cycle 12?
:::

:::solution
**Given.**

| Instruction | Issues in | Execution latency |
| :- | :-: | :-: |
| iteration 1 `LD`, Load1, address 80 | 1 | 8 |
| iteration 1 `MULTD`, Mult1 | 2 | 4 |
| iteration 1 `SD`, Store1, address 80 | 3 | 3 |
| `SUBI`, `BNEZ` | 4, 5 | |
| iteration 2 `LD`, Load2, address 72 | 6 | 1 |
| iteration 2 `MULTD`, Mult2 | 7 | 4 |
| iteration 2 `SD`, Store2, address 72 | 8 | 3 |
| `SUBI`, `BNEZ` | 9, 10 | |
| iteration 3 `LD`, Load3, address 64 | 11 | 1 |

**Find.** (a) The cycles of the four loads and multiplies. (b) The tables at cycle 12. (c) Whether the third `MULTD` issues.

**Method.** A load completes at issue + latency. A waiting instruction completes at arrival + latency, where arrival is its operand's write cycle. Each result is written one cycle after completion, and its station frees then.

**(a) The cycles.** Read the first two rows of the run before the rest.

1. **Iteration 1 `LD`.** It issues in cycle 1, so it completes in $1 + 8 = 9$ and writes in $9 + 1 = \mathbf{10}$.
2. **Iteration 2 `LD`.** It issues in cycle 6 and hits, so it completes in $6 + 1 = 7$ and writes in $7 + 1 = \mathbf{8}$.
3. **Iteration 2 `MULTD`.** Its operand arrives with Load2's write in cycle 8, so it completes in $8 + 4 = 12$ and writes in $12 + 1 = \mathbf{13}$.
4. **Iteration 1 `MULTD`.** Its operand arrives in cycle 10, so it completes in $10 + 4 = 14$ and writes in $14 + 1 = \mathbf{15}$.
5. **Iteration 3 `LD`.** It issues in cycle 11 and hits, so it completes in $11 + 1 = \mathbf{12}$.

| Instruction | Issue | Exec Comp | Write Result |
| :- | :-: | :-: | :-: |
| iteration 1 `LD` | 1 | 9 | 10 |
| iteration 1 `MULTD` | 2 | 14 | 15 |
| iteration 2 `LD` | 6 | 7 | 8 |
| iteration 2 `MULTD` | 7 | 12 | 13 |

**(b) The tables at cycle 12.**

1. **Mult1's Time.** Mult1 started in cycle 10 and completes in 14, so in cycle 12 it shows $14 - 12 = \mathbf{2}$.
2. **Mult2's Time.** Mult2 started in cycle 8 and completes in 12, so it shows $12 - 12 = \mathbf{0}$.
3. **Load buffers.** Load1 freed in cycle 10 and Load2 in cycle 8. Load3 holds iteration 3's `LD`, which completes this cycle.
4. **Register status.** `F0` names Load3, the newest load. `F4` names Mult2, the newest multiply. `R1` shows $72 - 8 = 64$ since iteration 2's `SUBI`.

| Entry | Busy | Op or address | Vj | Vk | Qj or Fu | Time |
| :- | :-: | :- | :- | :- | :- | :-: |
| Load1 | No | | | | | |
| Load2 | No | | | | | |
| Load3 | Yes | 64 | | | | |
| Mult1 | Yes | `MULTD` | `M[80]` | `R(F2)` | | 2 |
| Mult2 | Yes | `MULTD` | `M[72]` | `R(F2)` | | 0 |
| Store1 | Yes | 80 | | | Mult1 | |
| Store2 | Yes | 72 | | | Mult2 | |
| Store3 | No | | | | | |

Register result status: `F0` = Load3, `F4` = Mult2, `R1` = 64.

**(c) The third multiply.** It needs a multiply station. Mult1 frees when it writes in cycle 15, and Mult2 when it writes in cycle 13. So it **cannot issue in cycle 12**. It can issue into Mult2 in $13 + 1 = 14$, two cycles earlier than on the slides.

**Check.** Count down Mult2's Time a second way: Time 4 in cycle 8, then 3, 2, 1, 0 in cycles 9, 10, 11, 12. That reaches 0 in cycle 12, the completion of step 3. This fails if the operand's arrival was taken as cycle 7, the load's completion, instead of cycle 8, its write.

**Answer.** (a) Iteration 2's `LD` runs 6, 7, 8 and its `MULTD` 7, 12, 13. Iteration 1's rows stay as on the slides. (b) At cycle 12, Mult1 shows Time 2 and Mult2 Time 0. `F0` names Load3 and `F4` names Mult2. (c) No: both multiply stations are busy. The third `MULTD` can issue in cycle 14.
:::

{slides:L37-73}

:::question A third multiply station {#l37c-q-third-mult-station}
Keep every cycle of iterations 1 and 2 as the slides show them. The loads write in 10 and 11, the multiplies in 15 and 16, and the stores in 19 and 20. Iteration 3's `LD` issues in cycle 11 to Load3 with address 64. Now add a third multiply station, Mult3, and assume iteration 3's `LD` hits and takes 1 clock cycle. `MULTD` takes 4 and `SD` 3.

- **(a)** In which cycles do iteration 3's `MULTD` and `SD` issue, complete and write?
- **(b)** In which cycle does iteration 4's `LD` issue, and how does that compare with slide 81?
- **(c)** Does any cycle have two results waiting for the CDB?
:::

:::solution
**Given.**

| Item | Value |
| :- | :- |
| Multiply stations | Mult1, Mult2, Mult3 |
| Mult1 busy until it writes | cycle 15 |
| Mult2 busy until it writes | cycle 16 |
| Iteration 3 `LD` | issues cycle 11, Load3, address 64, latency 1 |
| `MULTD`, `SD` latencies | 4, 3 |
| Store buffers | Store1 to Store3; Store3 free |
| CDB writes of iterations 1 and 2 | cycles 10, 11, 15, 16 |

**Find.** (a) Issue, completion and write of iteration 3's `MULTD` and `SD`. (b) The issue cycle of iteration 4's `LD`. (c) Any cycle with two results for the CDB.

**Method.** Issue one instruction per cycle in program order, when a station of the right kind is free. A waiting instruction completes at arrival + latency and writes one cycle later.

**(a) Iteration 3.** Walk issue from cycle 12.

1. **Cycle 12, `MULTD`.** Mult1 and Mult2 are busy, but Mult3 is free, so the `MULTD` issues to Mult3 with Vk = `R(F2)` and Qj = Load3.
2. **Load3.** It issued in cycle 11 with latency 1, so it completes in $11 + 1 = 12$ and writes `M[64]` in $12 + 1 = 13$.
3. **Cycle 13, `SD`.** Store3 is free, so the `SD` issues with address 64 and Fu = Mult3.
4. **`MULTD` completes.** Its operand arrives in cycle 13, so it completes in $13 + 4 = \mathbf{17}$.
5. **`MULTD` writes.** One cycle later: $17 + 1 = \mathbf{18}$.
6. **`SD` completes.** Its data arrives in cycle 18, so it completes in $18 + 3 = \mathbf{21}$.
7. **`SD` writes memory.** One cycle later: $21 + 1 = \mathbf{22}$.

| Instruction | Issue | Exec Comp | Write Result |
| :- | :-: | :-: | :-: |
| iteration 3 `MULTD` | 12 | 17 | 18 |
| iteration 3 `SD` | 13 | 21 | 22 |

**(b) Iteration 4's load.** Issue continues one instruction per cycle after the `SD` of cycle 13.

1. **Cycle 14:** `SUBI` is dispatched.
2. **Cycle 15:** `BNEZ` is dispatched.
3. **Cycle 16:** iteration 4's `LD` issues. Load1 and Load2 are free, so a load buffer is available.

On slide 81 this `LD` issued in cycle 20, so it issues $20 - 16 = \mathbf{4}$ cycles earlier.

**(c) The CDB.** List every write of a load or multiply: 10 (Load1), 11 (Load2), 13 (Load3), 15 (Mult1), 16 (Mult2), 18 (Mult3). All six cycles are different, so **no cycle has two results**. The stores write memory, not the CDB.

**Check.** Count the stalled cycles instead of walking issue. On the slides, iteration 3's `MULTD` waited 4 cycles, 12 to 15, and everything behind it waited with it. Removing that stall moves iteration 4's `LD` from 20 to $20 - 4 = 16$, the cycle of step 3 of (b). This fails if a cycle was skipped or counted twice in the issue walk.

**Answer.** (a) Iteration 3's `MULTD` issues in 12, completes in 17 and writes in 18. Its `SD` issues in 13, completes in 21 and writes in 22. (b) Iteration 4's `LD` issues in cycle 16, four cycles earlier than on slide 81. (c) No two results ever compete for the CDB in this run. The third station removes the structural stall, so issue does not stop in cycles 12 to 16.
:::

## Why Tomasulo Overlaps Loop Iterations {slides:L37-82} {#l37c-register-renaming}

The trace showed iteration 2 starting before iteration 1's load had returned, with the same register names. Slide 82 asks why that is possible, and gives three answers.

**Register renaming.** Each time an instruction issues, its destination register is renamed to the station or buffer that will produce the value. The slide says that **multiple iterations use different physical destinations for registers**. In the loop, `F0` was Load1 for iteration 1, Load2 for iteration 2 and Load3 for iteration 3. `F4` was Mult1, then Mult2, then Mult1 again once Mult1 was free. The slide calls this **dynamic loop unrolling**: the hardware gives each iteration its own registers while the program runs. [Loop unrolling](#l37a-loop-unrolling) did the same by hand, giving four copies the pairs `F0` and `F4`, `F6` and `F8`, `F10` and `F12`, `F14` and `F16`. Tomasulo's machine gets the effect without changing the code.

**Reservation stations buffer old values.** A station keeps its own copy of each operand value, so a later write to the register cannot disturb it. A write after read (WAR) hazard is exactly that danger: a later instruction writing a register before an earlier one has read it ([data dependences](#l37a-data-dependences)). The slide says the stations buffer old values, **totally avoiding the WAR stall**. For example, Mult1 and Mult2 each copied `R(F2)` at issue. If a later instruction wrote `F2`, the two multiplies would still use the old value they hold.

**A data flow graph built on the fly.** The tags form the [data flow graph](#l37c-loop-issue) of the running code, as slide 64 showed for Load1, Mult1 and Store1. Each value flows from its producer straight to its users. The register names only label which producer each user needs.

{{fig:l37c-renaming-iterations}} follows what `F0` and `F4` stand for, cycle by cycle.

:::diagram l37c-renaming-iterations
Register renaming across iterations: the station that F0 and F4 name in the register result status over cycles 1 to 20, coloured by iteration (notes' drawing from slides 62 to 81).
:::

:::explain
Each of the two rows is one register name, and the cycles run from left to right. A coloured bar shows which station the register result status names, from the cycle it was renamed until the next renaming. Violet bars belong to iteration 1, green to iteration 2, unshaded to iteration 3 and grey to iteration 4. The blue arrow marks cycle 10, when Load1 delivered `M[80]` to Mult1 although `F0` already named Load2. Find the two tags that are reused: Load1, for iterations 1 and 4, and Mult1, for iterations 1 and 3.
:::

{slides:L37-83}

Slide 83 names **two major advantages** of Tomasulo's scheme.

1. **The hazard detection logic is distributed.** There is no one central checker. Each reservation station compares the tag on the CDB with its own Qj and Qk. Suppose several instructions wait for one result, and each already holds its other operand. Then one broadcast on the CDB releases all of them in the same cycle. In the [six-instruction example](#l37b-instruction-level-parallelism-i), Load2's write in cycle 5 reached both the multiply and the subtract at once. With a central register file, the slide says, each unit would have to read the result from the registers when a register bus was free.
2. **Write after write (WAW) and WAR hazards cause no stalls.** Renaming with the stations removes the WAW case, two instructions writing one register. Storing each operand into the station as soon as it is available removes the WAR case. In the loop, iteration 2's `LD` renamed `F0` in cycle 6, while iteration 1's `MULTD` still waited for its own `F0` value. That `MULTD` got the value through its tag Load1, not from register `F0`, so the rename could not hurt it.

The thing to carry away: renaming turns a loop's reused register names into separate tags, one per iteration. So the iterations overlap without any change to the code.

:::question Name dependences between two iterations {#l37c-q-without-renaming}
Take two iterations of the loop and number the instructions in program order. Iteration 1 is `LD` (1), `MULTD` (2), `SD` (3), `SUBI` (4) and `BNEZ` (5). Iteration 2 begins `LD` (6), `MULTD` (7), `SD` (8). `BNEZ` reads `R1` only.

- **(a)** List every anti-dependence and output dependence on `F0`, `F4` and `R1` between these instructions.
- **(b)** For each one, say what in Tomasulo's machine keeps it from causing a stall.
:::

:::solution
**Answer.** There are six name dependences: two on `F0`, two on `F4` and two on `R1`. Tags remove the output dependences, values copied at issue remove the anti-dependences on `F0` and `F4`, and addresses computed at issue remove those on `R1`.

**Why.**

1. **What counts.** An anti-dependence is a later instruction writing a register that an earlier one reads (WAR). An output dependence is two instructions writing the same register (WAW). See [data dependences](#l37a-data-dependences).
2. **On `F0`.** Instruction 6 writes `F0`, which 1 also writes: output. Instruction 6 writes `F0`, which 2 reads: anti. In the trace, 6 renamed `F0` to Load2 in cycle 6, so Load1's write in cycle 10 reached Mult1 but not register `F0`. And 2 got its value through the tag Load1, never from register `F0`.
3. **On `F4`.** Instruction 7 writes `F4`, which 2 also writes: output. Instruction 7 writes `F4`, which 3 reads: anti. 7 renamed `F4` to Mult2 in cycle 7. Store1's Fu kept the tag Mult1, and in cycle 15 it took `[80]*F2` straight off the CDB.
4. **On `R1`.** Instruction 4 writes `R1`, which 1 and 3 read for their addresses: two anti-dependences. Both computed their address at issue, in cycles 1 and 3, and kept 80 in their buffers. So `SUBI` could change `R1` to 72 from cycle 5 without changing either address.
5. **The compiler's way.** Hand unrolling removed the `F0` and `F4` dependences by giving each copy new registers, such as `F6` and `F8` for the second copy. It removed the `R1` ones by keeping one `SUBI` per unrolled body and changing the offsets to 0, $-8$, $-16$ and $-24$.

**Common wrong answer.** "Iteration 2's `LD` also has a true dependence on iteration 1, so it must wait." No value flows into it from iteration 1's `LD`, `MULTD` or `SD`. Iteration 2's `LD` reads only `R1`, which `SUBI` produced in iteration 1. That is a true dependence on `SUBI`, and `SUBI` was dispatched in cycle 4, two cycles before the `LD` issued.
:::

## Precise Interrupts {slides:L37-84} {#l37c-precise-interrupts}

The loop finished instructions out of order. That is fine while every instruction succeeds. This section asks what happens when one of them cannot finish, and what the machine must guarantee then.

### The Trouble with Out-of-Order Completion {#l37c-ooo-completion}

Sometimes an instruction cannot complete normally. A divide may divide by zero, or a load may name a page that is not in memory. Such an event is an exception, the event that stops the normal run of a program ([earlier in this lecture](#l37a-instruction-level-parallelism-i)). The processor then runs a handler routine, and afterwards it may return to the program. A stop caused from outside the program, such as by a device, is usually called an **interrupt**. That split is the usual textbook one, an addition here: the slides use the two words together.

Slide 84 recalls that Tomasulo's machine had **in-order issue, out-of-order execution, and out-of-order completion**. Out-of-order completion is the problem. Take the [six-instruction example](#l37b-instruction-level-parallelism-i): the sixth instruction, `ADDD`, wrote `F6` in cycle 11. The fifth, `DIVD`, completed only in cycle 56. Suppose the divide raises an exception in cycle 56. A later instruction has then already changed a register, and the handler sees a state that no point in the program order matches.

The slide says this must be fixed: the machine needs to "fix" the out-of-order completion **so that we can find precise breakpoint in instruction stream**. A **precise breakpoint** is a clean cut in the program order. Every instruction before it has had its effect, and no instruction after it has.

### The Four Conditions {slides:L37-85} {#l37c-four-conditions}

Slide 85 states exactly what "precise" means. It uses the **architectural state**: the registers and memory that the program itself can see. A station's contents or a buffer's tag are not part of it.

A **precise interrupt** (or precise exception) is one at which the processor guarantees four things. The instruction that raised the exception is the **faulting instruction**.

1. **Every earlier instruction is done.** All instructions before the faulting one, in program order, have completed and updated the architectural state.
2. **The faulting instruction has done nothing.** It has not changed the state, and the machine knows exactly which instruction caused the exception.
3. **No later instruction has done anything.** No later instruction has executed or changed the state.
4. **Restart works.** After the handler, execution can restart from the faulting instruction.

A small case shows the conditions holding. Suppose, in the loop, iteration 1's `LD` faults in cycle 2, when only its `MULTD` has issued behind it.

- Condition 1 holds, because no instruction comes before this `LD`.
- Condition 2 holds: the `LD` has not written `F0`; it would write only in cycle 10.
- Condition 3 holds. The `MULTD` has issued, but it sits in Mult1 waiting for Load1. It has changed a station, not a register or memory.
- Condition 4 holds: `R1` is still 80, so restarting the `LD` loads address 80 again.

So issued is not the same as executed. A later instruction may sit in a station at a precise interrupt, as long as it has changed nothing the program can see.

The slide ends: this **gives the illusion that instructions always execute sequentially**, even though the processor may internally run them out of order. The program, and the handler, see the state that one-at-a-time execution would have left.

:::question Checking the four conditions on the six-instruction example {#l37c-q-precise-check}
The six-instruction example ran these instructions, in program order, with these cycles:

| Number | Instruction | Issue | Exec Comp | Write Result |
| :-: | :- | :-: | :-: | :-: |
| 1 | `L.D F6,34(R2)` | 1 | 3 | 4 |
| 2 | `L.D F2,45(R3)` | 2 | 4 | 5 |
| 3 | `MUL.D F0,F2,F4` | 3 | 15 | 16 |
| 4 | `SUB.D F8,F2,F6` | 4 | 7 | 8 |
| 5 | `DIV.D F10,F0,F6` | 5 | 56 | 57 |
| 6 | `ADD.D F6,F8,F2` | 6 | 10 | 11 |

The divide (instruction 5) raises an exception when it completes in cycle 56. Check each of the four conditions of a precise interrupt, and say whether the state is precise.
:::

:::solution
**Given.** The table in the question; the faulting instruction is 5, detected in cycle 56. A result enters the architectural state in its Write Result cycle.

**Find.** For each condition: met or not, with the reason. Then: precise or not.

**Method.** Compare each instruction's write cycle with 56, the cycle of the exception. Earlier instructions must have written by then; the faulting and later ones must not have.

1. **Condition 1, earlier instructions.** Instructions 1 to 4 wrote in cycles 4, 5, 16 and 8. All four are before 56, so condition 1 is **met**.
2. **Condition 2, the faulting instruction.** Instruction 5 would write `F10` in cycle 57, after 56. So it has not changed the state: **met**.
3. **Condition 3, later instructions.** Instruction 6 wrote `F6` in cycle 11, before 56. A later instruction has changed the state: **not met**.
4. **Condition 4, restart.** Restarting at instruction 5 runs the divide again. It reads `F6`, which should hold the value loaded by instruction 1. But instruction 6 overwrote `F6` in cycle 11 with its sum. So the restarted divide would divide by the wrong number: **not met**.

**Check.** Test condition 3 from the other side: list every register write before cycle 56, in time order, with its instruction.

- Cycle 4: `F6`, by instruction 1.
- Cycle 5: `F2`, by instruction 2.
- Cycle 8: `F8`, by instruction 4.
- Cycle 11: `F6`, by instruction 6.
- Cycle 16: `F0`, by instruction 3.

Only the write in cycle 11 comes from an instruction after 5. This fails if instruction 6's write cycle was misread as later than 56.

**Answer.** Conditions 1 and 2 are met, but 3 and 4 are not, so the state is **not precise**. The early write of `F6` by `ADD.D` both breaks condition 3 and spoils the restart of the divide.
:::

{slides:L37-71}

:::question A fault in the loop {#l37c-q-loop-fault}
In the loop example, suppose iteration 2's `LD` (address 72) raises an exception when it completes in cycle 10. Use the state of slide 71. Iteration 1's `LD` wrote in cycle 10. Iteration 1's `MULTD` completes in 14 and writes in 15, and its `SD` writes memory in 19. Iteration 2's `SUBI` was dispatched in cycle 9, and `R1` shows 64 in cycle 10. Is the state precise? Check each condition.
:::

:::solution
**Given.** Program order around the fault: iteration 1's `LD`, `MULTD`, `SD`, `SUBI`, `BNEZ`, then iteration 2's `LD` (the faulting instruction), `MULTD`, `SD`, `SUBI`.

| Instruction | Changes the architectural state in |
| :- | :- |
| iteration 1 `LD` | never: its `M[80]` reaches Mult1 in cycle 10, but register `F0` names Load2 |
| iteration 1 `MULTD` | cycle 15 |
| iteration 1 `SD` | cycle 19 (memory at 80) |
| iteration 1 `SUBI` | `R1` = 72 from cycle 5 |
| iteration 2 `LD` | would write in cycle 11 |
| iteration 2 `SUBI` | `R1` = 64 from cycle 10 |

**Find.** Whether each condition holds at cycle 10, and whether the state is precise.

**Method.** Earlier instructions must have changed the state by cycle 10; the faulting instruction and every later one must not have.

1. **Condition 1.** Iteration 1's `MULTD` changes the state only in cycle 15, and its `SD` in cycle 19. Both are earlier instructions not yet done: **not met**. Even iteration 1's `LD` has not updated register `F0`: its `M[80]` went only to Mult1, because `F0` names Load2.
2. **Condition 2.** Iteration 2's `LD` has not written; it would write in cycle 11: **met**.
3. **Condition 3.** Iteration 2's `SUBI` comes after the faulting `LD`, and it has already set `R1` to 64: **not met**.
4. **Condition 4.** A restart at iteration 2's `LD` computes its address as $0 + 64 = 64$, from the changed `R1`. It would load the element at 64, not 72: **not met**.

**Check.** Find condition 3's failure a second way, from the `R1` column of the trace. `R1` changed from 72 to 64 in cycle 10. Between the two `LD`s in program order, `R1` is written only by iteration 1's `SUBI`, which made it 72. So the change to 64 came from a `SUBI` after the second `LD`. This fails if iteration 2's `SUBI` was placed before its `LD`.

**Answer.** Only condition 2 holds, so the state is **not precise**. Unlike the six-instruction case, an earlier instruction is also unfinished here, and a later integer instruction has changed the very register the restart needs.
:::

### Precise Interrupts and Speculation {slides:L37-86} {#l37c-speculation-link}

The same difficulty comes back from a second direction: guessing. This section shows that a wrong guess and an exception need one and the same repair.

Slide 86 says that **speculation is a form of guessing**: the machine acts on a guess before it knows the guess is right. It matters most for branches, where the machine must **"take our best shot" at predicting branch direction**, for example with a [2-bit predictor](#l25-two-bit-predictor). The loop already did this. In cycle 6 the slides issued iteration 2's `LD` right after `BNEZ`, as if the branch were taken.

If the guess is wrong, the machine must back up. It has to restart at the point where it guessed wrong, as if no instruction after the branch had run. The slide says: **this is exactly same as precise exceptions!** In both cases the machine needs a state that matches one point in program order: the faulting instruction, or the mispredicted branch.

So both share one technique, which the slide calls **in-order completion or commit**. To **commit** an instruction is to make its result part of the architectural state. Instructions may still execute and finish out of order, but they commit strictly in program order. A result that is ready early waits until every earlier instruction has committed. If an exception or a wrong guess is found, every instruction after that point has not committed yet, so it can simply be thrown away. [The reorder buffer](#l42-reorder-buffer) is the hardware that does this.

{{fig:l37c-inorder-commit}} shows the three orders an instruction passes through.

:::diagram l37c-inorder-commit
In-order issue, out-of-order execution and completion, and in-order commit, drawn for the six instructions of the earlier example (notes' drawing for slides 84 to 86).
:::

:::explain
The top lane is issue, the middle lane is execution and completion, and the bottom lane is commit. Each numbered box is one instruction in program order, 1 to 6. The middle lane puts the boxes in the order they complete: 1, 2, 4, 6, 3, 5, so the arrows from the top lane cross. The arrows from the middle lane to the bottom lane cross back, because commit restores program order. Find the instruction that completes fourth but commits last: instruction 6, the add whose early write broke condition 3.
:::

:::question In-order commit for the six-instruction example {#l37c-q-commit-order}
Add a commit step to the six-instruction example, under three rules. An instruction commits at the earliest one cycle after it writes its result. It commits only after every earlier instruction has committed. At most one instruction commits per cycle. The write cycles, in program order, are 4, 5, 16, 8, 57 and 11. These rules are an addition for this question: the slides give no commit timing.

- **(a)** Give the commit cycle of each instruction.
- **(b)** In which cycle does the add's new `F6` become part of the architectural state? Why does that make the divide's exception precise?
:::

:::solution
**Given.**

| Instruction | Write Result |
| :- | :-: |
| 1 `L.D F6` | 4 |
| 2 `L.D F2` | 5 |
| 3 `MUL.D F0` | 16 |
| 4 `SUB.D F8` | 8 |
| 5 `DIV.D F10` | 57 |
| 6 `ADD.D F6` | 11 |

**Find.** (a) Six commit cycles. (b) When `F6` changes, and why the divide's exception is then precise.

**Method.** An instruction commits in the later of two cycles: one after its own write, and one after the previous instruction's commit.

**(a) Commit cycles.** Narrate the first two, then the rest the same way, each on its own line.

1. **Instruction 1.** No earlier instruction, so it commits at $4 + 1 = \mathbf{5}$.
2. **Instruction 2.** It wrote in 5, so $5 + 1 = 6$; the previous commit was 5, so $5 + 1 = 6$. Both give **6**.
3. **Instruction 3.** Write $16 + 1 = 17$; previous $6 + 1 = 7$. The later is **17**.
4. **Instruction 4.** Write $8 + 1 = 9$; previous $17 + 1 = 18$. The later is **18**: it waits 9 cycles for the multiply.
5. **Instruction 5.** Write $57 + 1 = 58$; previous $18 + 1 = 19$. The later is **58**.
6. **Instruction 6.** Write $11 + 1 = 12$; previous $58 + 1 = 59$. The later is **59**: it waits 47 cycles for the divide.

| Instruction | Write Result | Commit |
| :- | :-: | :-: |
| 1 | 4 | 5 |
| 2 | 5 | 6 |
| 3 | 16 | 17 |
| 4 | 8 | 18 |
| 5 | 57 | 58 |
| 6 | 11 | 59 |

**(b) The add's `F6`.** It enters the architectural state only when the add commits, in cycle **59**. If the divide raises its exception in cycle 56, the add has not committed. Register `F6` still holds the value loaded by instruction 1. So condition 3 holds, the restarted divide reads the right `F6`, and the state is precise.

**Check.** The commit column must be in program order and strictly rising: 5, 6, 17, 18, 58, 59 rises at every step. Each commit must also come after its own write: $5 > 4$, $6 > 5$, $17 > 16$, $18 > 8$, $58 > 57$, $59 > 11$. This fails if an instruction was committed at write + 1 while an earlier one was still uncommitted. Giving instruction 4 a commit of 9 is that mistake.

**Answer.** (a) The commit cycles are 5, 6, 17, 18, 58 and 59. (b) The add's `F6` becomes visible only in cycle 59, after the divide. So an exception of the divide in cycle 56 finds `F6` unchanged, and the state is precise. The add still executes early; only its commit waits.
:::

## Tomasulo in Summary {slides:L37-87} {#l37c-summary}

Slide 87 gathers what Tomasulo's scheme buys, and every point can be seen in the loop just traced.

Reservation stations give implicit register renaming to a larger set of registers, plus buffering of source operands. Implicit means that the program never names the stations; the hardware renames on its own. In the loop, the two names `F0` and `F4` stood for up to three load buffers and two multiply stations. The slide lists three effects.

- **It prevents registers from being the bottleneck.** The 360/91 computer, for which Tomasulo designed the scheme, had only 4 floating point registers. With so few, a compiler has no spare registers to unroll and rename as the add-a-scalar loop did. The stations supply the extra names.
- **It avoids WAR and WAW hazards**, by renaming and by the copies in the stations.
- **It allows loop unrolling in hardware**, the dynamic loop unrolling of slide 82.

**It is not limited to basic blocks.** A basic block is a straight run of code with no branch out except at its end ([instruction level parallelism](#l37a-instruction-level-parallelism-i)). Each iteration of the loop is one basic block ending in `BNEZ`, and the machine overlapped two of them. A compiler that schedules inside one basic block cannot do that alone.

**Today, it helps with cache misses as well: there is no stall for an L1 data cache miss.** Iteration 1's `LD` missed for 8 cycles. During cycles 2 to 8, seven more instructions issued instead of stalling. The slide says "today" because the 360/91 itself had no cache: slide 30 notes it came "before caches!"

**Lasting contributions.** The slide names two: dynamic scheduling, the hardware choosing the order of execution, and register renaming. Its list of the 360/91's descendants: the Pentium III, PowerPC 604, MIPS R10000, HP-PA 8000 and Alpha 21264.

{{fig:l37c-tomasulo-summary}} puts the three mechanisms on one picture of the machine.

:::diagram l37c-tomasulo-summary
Tomasulo's machine in one picture: register names replaced by station tags, operands buffered in the stations, and results broadcast on the common data bus (notes' drawing for slide 87).
:::

:::explain
The register file at the top hands out tags in place of register names: this is the renaming, label 1. The stations and buffers in the middle row hold operand values and tags until they can run: this is the buffering, label 2. The blue bus along the bottom is the CDB. It carries each result with its source tag to every station, buffer and register at once: this is the broadcast, label 3. Find the one unit that sends nothing onto the CDB: the store buffers, which write to memory instead.
:::

The thing to carry away: Tomasulo replaces register names with station tags and forwards every result over one bus. Its out-of-order completion breaks precise interrupts, and in-order commit is the repair.

## Quick Revision: The Tomasulo Loop and Precise Interrupts {slides:none} {#l37c-rev-tomasulo-loop}

:::recap The loop example {#l37c-rev-loop}
| Instruction | Issue | Exec Comp | Write | Where |
| :- | :-: | :-: | :-: | :- |
| iteration 1 `LD` | ==1== | ==9== | ==10== | [Loads return](#l37c-loads-return) |
| iteration 1 `MULTD` | ==2== | ==14== | ==15== | [Multiplies](#l37c-loop-multiplies) |
| iteration 1 `SD` | ==3== | ==18== | ==19== | [Stores](#l37c-loop-stores) |
| iteration 2 `LD` | ==6== | ==10== (stated 1 clock gives ==7==) | ==11== | [Loads return](#l37c-loads-return) |
| iteration 2 `MULTD` | ==7== | ==15== | ==16== | [Multiplies](#l37c-loop-multiplies) |
| iteration 2 `SD` | ==8== | ==19== | ==20== | [Stores](#l37c-loop-stores) |

- Iteration 3's `MULTD` waits from cycle 12 for ==a free multiply station== and issues in cycle ==16==. [Multiplies](#l37c-loop-multiplies)
- `F0` names Load1, then ==Load2==, then ==Load3==. [Issue](#l37c-loop-issue)
:::

:::recap Why iterations overlap {#l37c-rev-overlap}
- Each iteration's `F0` and `F4` become ==different tags==: dynamic ==loop unrolling==. [Renaming](#l37c-register-renaming)
- Stations ==copy operand values== at issue, so a later write cannot cause a ==WAR== stall. [Renaming](#l37c-register-renaming)
- One CDB broadcast can release ==several waiting instructions== at once. [Renaming](#l37c-register-renaming)
:::

:::recap Precise interrupts {#l37c-rev-precise}
1. Every earlier instruction has ==completed and updated the state==. [Four conditions](#l37c-four-conditions)
2. The faulting instruction has ==not changed the state==. [Four conditions](#l37c-four-conditions)
3. No later instruction has ==executed or changed the state==. [Four conditions](#l37c-four-conditions)
4. Execution can ==restart from the faulting instruction==. [Four conditions](#l37c-four-conditions)

The fix for both exceptions and wrong guesses is ==in-order commit==. [Speculation](#l37c-speculation-link)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| dispatched | dispatching | #l37c-loop-setup | The slides' word for `SUBI` and `BNEZ` taking their issue cycle without using a reservation station. |
| data flow graph | data flow dependency graph | #l37c-loop-issue | A drawing of instructions as nodes, with an arrow from each producer of a value to each user of it. |
| dynamic loop unrolling | | #l37c-register-renaming | Tomasulo's hardware giving each loop iteration its own destination tags while the program runs, as hand unrolling gives each copy new registers. |
| interrupt | interrupts | #l37c-ooo-completion | A stop of the program caused from outside, such as by a device; the slides use it together with exception. |
| precise breakpoint | | #l37c-ooo-completion | A point in program order before which every instruction has had its effect and after which none has. |
| architectural state | | #l37c-four-conditions | The registers and memory that the program can see; station contents and tags are not part of it. |
| precise interrupt | precise exception; precise interrupts | #l37c-four-conditions | An interrupt at which every earlier instruction is done, the faulting one and every later one have changed nothing, and restart is possible. |
| faulting instruction | | #l37c-four-conditions | The instruction that raised the exception. |
| speculation | speculate | #l37c-speculation-link | Acting on a guess, such as a branch prediction, before knowing whether the guess is right. |
| commit | in-order commit; in-order completion | #l37c-speculation-link | Making an instruction's result part of the architectural state, done strictly in program order. |
| totally avoiding the WAR stall | | | hide |
| two major advantages | | | hide |
| in-order completion or commit | | | hide |
:::
