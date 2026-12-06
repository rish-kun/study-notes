# Instruction Level Parallelism II: Speculation and Multiple Issue {slides:L42-1} {#l42-instruction-level-parallelism-ii}

Tomasulo's algorithm lets instructions run out of order, but it still stops at a branch whose outcome is not known yet. The instructions after the branch can be fetched and issued, but none of them may execute. This chapter asks two questions. How can a processor run past a branch safely, and undo the work if its guess was wrong? And how can it start more than one instruction in each clock cycle?

The title slide names another course, Advanced Computer Architecture. This course teaches the deck as Lectures 42 and 43, so these notes treat it like any other lecture.

{slides:L42-2}

Slide 2 lists eight topics, and five of them have slides in this deck. This chapter follows those five in order: speculation, the speculative Tomasulo example, memory aliases (the memory hazards of slide 20), exceptions, and multiple issue with very long instruction words. The other three, "Increasing instruction bandwidth", "Register Renaming vs. Reorder Buffer" and "Value Prediction", have no slide in the deck. So these notes do not cover them.

## Hardware Speculation {slides:L42-3} {#l42-speculation}

Think of a branch that waits for a slow result. In this chapter's example, the branch `BNEZ F2,Exit` needs `F2` from a divide, and a divide took 40 cycles in the Lecture 37 example. The [Tomasulo machine](#l37b-tomasulo-organization) can fetch and issue the instructions after the branch. But it may not execute them until the branch is decided, so they wait for the divide too.

**Hardware speculation** removes that wait. The hardware guesses the outcome of the branch. Then it runs the instructions on the guessed path as if the guess were right. If the guess was right, their work is already done when the branch is decided. If it was wrong, the hardware throws their work away and starts again on the right path.

The problem it attacks has a name from Lecture 37. An instruction is control dependent on a branch when the branch decides whether it runs at all ([Lecture 37](#l37a-instruction-level-parallelism-i)). The slide writes: **Overcome control dependence by hardware speculating on outcome of branches and executing program as if guesses were correct**.

Slide 3 then sets two machines side by side, and they differ in one word:

| Machine | What it does with the instructions after a branch it has predicted |
| :- | :- |
| with speculation | fetches, issues **and executes** them, as if branch predictions were always correct |
| with dynamic scheduling only | fetches and issues them, but does not execute them until the branch is decided |

Slide 3 calls the result **essentially a data flow execution model**: an operation executes as soon as its operands are available. Program order no longer decides when an operation runs; the arrival of its inputs does. For example, the load `LD F4,0(R3)` after the branch needs only `R3`. So under speculation it can run long before the divide in front of it has finished.

{slides:L42-4}

Slide 4 names the three parts that hardware speculation is built from. Each part answers a different question, and two of them were taught earlier on this page.

| Part | The question it answers | Taught in |
| :- | :- | :- |
| 1. Dynamic branch prediction | Which instructions should run next? It chooses the path to execute. | [2-bit predictor](#l25-two-bit-predictor), [correlating predictors](#l25-correlating-predictors) |
| 2. Speculation | May they run before the branch is decided? Yes, because the machine can undo the effects of a wrongly speculated sequence. | this chapter |
| 3. Dynamic scheduling | In what order do they run? It schedules different combinations of basic blocks. | [Tomasulo organisation](#l37b-tomasulo-organization) |

A basic block is a run of instructions with no branch into it except at its start and no branch out except at its end. On this chapter's example, the predictor guesses that `BNEZ` is not taken. Speculation lets the block after the branch, `LD F4`, `ADDD F0` and `SD`, execute before `BNEZ` is decided. Dynamic scheduling then mixes those instructions with the ones before the branch, which belong to another basic block. {{fig:l42-speculation-components}} shows the three parts handing work to one another.

:::diagram l42-speculation-components
The three parts of hardware speculation (slide 4): the branch predictor chooses the path, speculation runs it before the branch is decided and can undo it, and dynamic scheduling orders instructions from several basic blocks.
:::

:::explain
The three boxes are the three parts of slide 4, in the slide's order from left to right. Follow the arrows: the predictor hands a guessed path to speculation, and speculation hands instructions from both sides of the branch to dynamic scheduling. The red dashed arrow that returns from the right-hand box to the middle one is the undo path, taken when the guess turns out wrong. Find the box whose label says what makes undoing possible.
:::

Speculation is a promise in two halves: run the guessed path now, and keep the power to take every effect of it back.

## Adding Speculation to Tomasulo {slides:L42-5} {#l42-speculative-tomasulo}

In the Tomasulo machine of Lecture 37, an instruction that finishes writes its result straight into the register file. With speculation that is a problem. Suppose `ADDD F0,F4,F6`, which comes after the branch, writes `F0` and the branch then turns out to be mispredicted. Register `F0` now holds a value that should never exist, and nothing remembers the old one.

The fix is to separate executing from finishing. An instruction may execute early, but it may change the register file or memory only when it is no longer speculative. That is the moment when every branch before it has been decided as predicted. The slide calls this extra step **instruction commit**. For example, `ADDD F0,F4,F6` may compute its sum early, but register `F0` keeps its old value until `BNEZ` is known to be predicted correctly.

A result that is finished but not committed needs somewhere to wait. Slide 5 adds a set of buffers for it, the **reorder buffer** (ROB). The reorder buffer has a second job. It passes results between instructions that may be speculated. For example, `ADDD F0,F4,F6` takes its `F4` from the waiting result of `LD F4,0(R3)`, before that load has committed.

Committing results in program order is the technique that Lecture 37 named for [precise interrupts](#l37c-precise-interrupts). The reorder buffer is the hardware that builds it.

Speculation adds one step, commit, and one structure, the reorder buffer, where finished results wait for it.

## The Reorder Buffer {slides:L42-6} {#l42-reorder-buffer}

The reorder buffer is the new structure that slide 5 adds to Tomasulo's machine. It changes where finished results wait, and who hands operands to the instructions that need them.

### Why a Reorder Buffer {#l42-why-rob}

Slide 6 starts from Tomasulo's algorithm: once an instruction writes its result, any instruction issued after that finds the result in the register file. With speculation, the register file is not updated until the instruction commits. The slide gives the reason: only then **we know definitively that the instruction should execute**.

This leaves a gap. Between the end of an instruction's execution and its commit, its result exists but is not in the register file. During that gap the reorder buffer supplies the result to any instruction that needs it. So the reorder buffer is a source of operands, just as the reservation stations (RS) are in Tomasulo's algorithm.

The **architectural registers** are the registers the instructions name, such as `F0` to `F30`. The slide writes that the ROB **extends architectured registers like RS**. Both hold values that, for a while, stand in for a register.

| Question | Tomasulo (Lecture 37) | Tomasulo with speculation |
| :- | :- | :- |
| When is the register file written? | at Write Result, as soon as the result is on the common data bus | at commit, when the instruction is no longer speculative |
| Who supplies an operand that is computed but not yet in the register file? | the common data bus, at the moment of the write | the reorder buffer, for the whole gap until commit |
| What extends the architectural registers? | the reservation stations | the reservation stations and the reorder buffer |

The common data bus (CDB) is the bus on which a finished unit sends its result to every waiting unit ([Tomasulo organisation](#l37b-tomasulo-organization)).

### The Four Fields of an Entry {slides:L42-7} {#l42-rob-entry}

Each instruction gets one entry in the reorder buffer when it issues. The entry must say what kind of instruction it is, where its result goes, what the result is, and whether the result is ready yet. So slide 7 gives every entry four fields.

Three instructions of this chapter's example show the fields. The load `LD F0,10(R2)` reads the memory word at address 10 + `R2` into `F0`. The store `SD F4,0(R3)` writes `F4` to memory at address 0 + `R3`. The branch `BNEZ F2,Exit` jumps to `Exit` when `F2` is not zero. An ALU operation is one done by the arithmetic logic unit (ALU), such as an add.

| Field | What it holds (slide 7) | For `LD F0,10(R2)` | For `SD F4,0(R3)` | For `BNEZ F2,Exit` |
| :- | :- | :- | :- | :- |
| 1. **Instruction type** | a branch, a store, or a register operation (an ALU operation or a load) | register operation | store | branch |
| 2. **Destination** | the register number for loads and ALU operations; the memory address for stores | `F0` | the address 0 + `R3` | none: a branch has no destination result |
| 3. **Value** | the instruction's result, kept here until the instruction commits | empty until the load reads memory | the value of `F4` to be stored | none |
| 4. **Ready** | whether the instruction has completed execution and the value is ready | N at issue, Y once the word arrives | N at issue, Y once the value is in | N until the branch is decided |

{{fig:l42-rob-entry}} draws one entry and how the slides print it.

:::diagram l42-rob-entry
One reorder buffer entry with its four fields (slide 7), filled for the load LD F0,10(R2) just after it issues, and the four columns in which the snapshot slides print an entry.
:::

:::explain
The upper row is the entry as slide 7 defines it: instruction type, destination, value and ready, each in its own box. The lower row is how slides 11 to 18 print the same entry, in the order destination, value, instruction, Done?. Follow the arrows from the upper boxes to the lower columns: the instruction column stands for the type field, and the Done? column is the ready field. Find the value box: it is empty, because the load has only just issued.
:::

### How the Reorder Buffer Works {slides:L42-8} {#l42-rob-operation}

The reorder buffer must let instructions finish in any order but commit in program order. Slide 8 says how it does that in four points.

1. **It holds instructions in first in, first out (FIFO) order, exactly as issued.** So the oldest instruction leaves first. The oldest entry is the **head** of the buffer, and the newest is the **tail**. In this chapter's example `LD F0,10(R2)` sits at the head and `SD F4,0(R3)` at the tail.
2. **Completed results go into the reorder buffer.** From there the buffer supplies operands to other instructions between execution complete and commit. So, as slide 8 writes, it acts as **more registers like RS**.
3. **Results are tagged with the reorder buffer number instead of the reservation station.** In Lecture 37 a waiting operand named the station that would produce it. Now it names the producer's reorder buffer entry, such as ROB1. The entry lives until commit, while the station is freed at Write Result.
4. **Instructions commit from the head.** At commit, the value at the head is placed in its register, or in memory for a store, and the entry leaves the buffer.

As a result, speculated instructions are easy to undo on a mispredicted branch or on an exception. Nothing they did has reached a register or memory yet. Their entries are simply removed. {{fig:l42-tomasulo-rob}} redraws the machine of slides 8 and 11.

:::diagram l42-tomasulo-rob
Tomasulo's machine with a reorder buffer (slides 8 and 11): instructions enter the reorder buffer and the reservation stations in order, results return over the common data bus into both, and only the head of the reorder buffer writes the registers or memory.
:::

:::explain
Start at the floating point instruction queue at the top left: each instruction goes both to a free reorder buffer entry and to a reservation station, or to the load buffer. Follow the results along the green common data bus at the bottom: it feeds the waiting stations and, on the right, climbs back into the reorder buffer. The blue commit path leaves the head of the reorder buffer, the oldest entry ROB1 at the bottom, and goes to the registers and to memory. Find the Dest column of the stations: it holds the number of the reorder buffer entry that will receive the result.
:::

Slide 8's small drawing labels both floating point (FP) units "FP Adder". Slides 11 to 18 draw the same machine with FP adders on the left and FP multipliers on the right. These notes follow slides 11 to 18. The snapshot slides also draw a short red line under the ROB7 label, which the slides do not explain.

The reorder buffer keeps every finished but uncommitted result in program order, and releases results only from its head.

## The Four Steps of Speculative Tomasulo {slides:L42-9} {#l42-four-steps}

With a reorder buffer, each instruction passes through four steps instead of the [three steps of Lecture 37](#l37b-three-stages). The first three are the old steps with small changes. The fourth step, commit, is new.

Take the first two instructions of the example. `LD F0,10(R2)` issues and gets reorder buffer entry ROB1. Then `ADDD F10,F4,F0` issues and gets ROB2. Its operand `F4` is ready, but `F0` is not, so its station records "waiting for ROB1". When the load finishes, it sends its result over the common data bus. The add's station copies it, and so does ROB1. The add can now execute. Later, when ROB1 is at the head and ready, the load commits: register `F0` receives the value and ROB1 is removed.

:::steps The four steps of speculative Tomasulo (slide 9) {#l42-four-steps-card}
Each instruction runs these four steps in order. Slide 9 titles the list "Recall", because steps 1 to 3 come from Lecture 37.

1. **Issue.** Take the next instruction from the floating point operation queue. Slide 9 notes that this step is sometimes called **dispatch**. That is wider than the "dispatched" of the Lecture 37 loop example, which meant an integer instruction taking its issue cycle without a reservation station.
   - *If a reservation station and a reorder buffer slot are both free:* issue it. Send it the operands that are ready, and the reorder buffer number of its destination.
   - *If either is full:* the instruction stays in the queue, and the instructions behind it wait too.
2. **Execute.** The slide labels this step execute (EX).
   - *Both operands are in the station:* execute. Waiting for operands this way is what checks read after write (RAW) hazards.
   - *An operand is missing:* watch the common data bus for the result that carries its tag.
3. **Write result.** The slide labels this step write back (WB). Write the result on the common data bus to every waiting unit and to the reorder buffer. Mark the reservation station available.
4. **Commit.** Slide 9 notes that this step is sometimes called **graduation**. Only the instruction at the head may commit, and only when its result is present.
   - *A register operation:* update the register with the result and remove the entry.
   - *A store:* write the value to memory and remove the entry.
   - *A correctly predicted branch:* remove the entry.
   - *A mispredicted branch:* flush the reorder buffer, that is, remove every entry after the branch.
:::

Two changes against Lecture 37 are worth seeing side by side. Step 3 now writes into the reorder buffer, not into the register file. And step 4 is the only step that changes the registers or memory. {{fig:l42-four-steps}} draws the four steps as a flow.

:::diagram l42-four-steps
The four steps of speculative Tomasulo (slide 9) as a flow, with the condition for each step and the flush that a mispredicted branch causes at commit.
:::

:::explain
Read the four boxes from left to right, Issue to Commit, with the condition for each step written under its box. Only the green Commit box has an arrow to the registers and memory: no earlier step touches them. Follow the red dashed arrow from Commit back to the reorder buffer: it is the flush that a mispredicted branch causes. Find the box that marks the reservation station free.
:::

Execution order follows the data; commit order follows the program.

## The Speculative Example {slides:L42-10} {#l42-speculative-example}

The slides now run one short program through the machine, snapshot by snapshot. The program has a branch in the middle, so it shows instructions from after the branch executing before the branch is decided.

### The Listing {#l42-example-listing}

Slide 10 prints the program in a column format, with no commas:

```text
       LD    F0   10 R2
       ADDD  F10  F4 F0
       DIVD  F2   F10 F6
       BNEZ  F2   Exit
       LD    F4   0  R3
       ADDD  F0   F4 F9
       SD    F4   0  R3
       ...
Exit:
```

The snapshot slides write the same instructions in the usual form, such as `LD F0,10(R2)`. `LD`, `ADDD`, `DIVD` and `SD` are the older spellings of `L.D`, `ADD.D`, `DIV.D` and `S.D`: they name the same operations. The snapshots write the store as `ST 0(R3),F4`, which is the same store as `SD F4 0 R3`.

| Entry | Instruction | What it does |
| :- | :- | :- |
| ROB1 | `LD F0,10(R2)` | loads the word at address 10 + `R2` into `F0` |
| ROB2 | `ADDD F10,F4,F0` | `F10` gets `F4` + `F0` |
| ROB3 | `DIVD F2,F10,F6` | `F2` gets `F10` / `F6` |
| ROB4 | `BNEZ F2,Exit` | jumps to `Exit` if `F2` is not zero |
| ROB5 | `LD F4,0(R3)` | loads the word at address 0 + `R3` into `F4` |
| ROB6 | `ADDD F0,F4,F6` | `F0` gets `F4` + `F6` |
| ROB7 | `SD F4,0(R3)` | stores `F4` at address 0 + `R3` |

Slide 10 writes the sixth instruction as `ADDD F0 F4 F9`. Every snapshot that shows it (slides 14 to 18) writes `ADDD F0,F4,F6`, and its station reads its second operand as `R(F6)`. The two cannot both be right, and the snapshots are the part that is worked through. So these notes follow the snapshots and use `F6`. The widget's preset uses `F6` as well.

The slides issue the three instructions after `BNEZ` before the branch is decided. So the machine has guessed that the branch is not taken: that `F2` will be zero and execution falls through to the next line.

Five dependences decide the order in which things can happen. Each is a true dependence: one instruction reads what an earlier one writes ([dependences](#l37a-data-dependences)).

1. `ADDD F10,F4,F0` needs `F0` from the first load.
2. `DIVD F2,F10,F6` needs `F10` from that add.
3. `BNEZ F2,Exit` needs `F2` from the divide.
4. `ADDD F0,F4,F6` needs `F4` from the second load.
5. The store needs the value of `F4` from the second load too.

The last three instructions come after the branch, so they are speculative. They depend only on the second load, not on the chain through the divide. So nothing stops them from running early.

### Snapshots One to Eight {slides:L42-11} {#l42-rob-snapshots}

The eight slides 11 to 18 show the machine after one or more events each. They print no cycle numbers, so these notes call them the first to the eighth snapshot.

**Given.** The listing above and an empty machine.

**Find.** What each snapshot changes in the reorder buffer, the reservation stations and the load buffers.

**Method.** Read each slide against the one before it, using the four steps. The reorder buffer is drawn from ROB1 at the bottom up to ROB7 at the top. ROB1 is the oldest entry, the head, and ROB7 the newest. A station's Dest column holds the reorder buffer number its result goes to.

The stations write their operands in a short notation:

| Notation | Meaning | Example |
| :- | :- | :- |
| `R(F4)` | the value read from register `F4` at issue: the operand is ready | `ADDD R(F4),ROB1` |
| a reorder buffer number | the operand is not ready; it will come from that entry's instruction | `ROB1` in the same station |
| `M[x]` | the word read from memory at address x | `M[10]` |
| `<val2>` | the slides' placeholder for the result of the second add | ROB6's value |

The slide prints the address in a load buffer as `10+R2`, meaning 10 + `R2`.

In the **first snapshot** ([Slide 11](#slide:L42-11)), `LD F0,10(R2)` has issued. It holds ROB1, with destination `F0` and Done N. Its load buffer row reads `1 10+R2`: the 1 is its reorder buffer number, and 10 + `R2` is the address it will read.

{slides:L42-12}

In the **second snapshot** ([Slide 12](#slide:L42-12)), `ADDD F10,F4,F0` has issued into ROB2, destination `F10`, Done N. Its add station reads `2 ADDD R(F4),ROB1`. Register `F4` held a final value, so the station copied it. Register `F0` is still waiting for the load, so the station names ROB1 instead.

{slides:L42-13..18}

The whole walk, one row per snapshot:

| Snapshot | Event | Reorder buffer after it | Stations and load buffers after it |
| :- | :- | :- | :- |
| 1 ([Slide 11](#slide:L42-11)) | `LD F0,10(R2)` issues | ROB1: `F0`, N | load buffer: `1 10+R2` |
| 2 ([Slide 12](#slide:L42-12)) | `ADDD F10,F4,F0` issues | ROB2: `F10`, N | add station: `2 ADDD R(F4),ROB1` |
| 3 ([Slide 13](#slide:L42-13)) | `DIVD F2,F10,F6` issues | ROB3: `F2`, N | multiply station: `3 DIVD ROB2,R(F6)` |
| 4 ([Slide 14](#slide:L42-14)) | three issue: `BNEZ`, `LD F4,0(R3)`, `ADDD F0,F4,F6` | ROB4: no destination, N; ROB5: `F4`, N; ROB6: `F0`, N | load buffer: `5 0+R3`; add station: `6 ADDD ROB5,R(F6)` |
| 5 ([Slide 15](#slide:L42-15)) | `ST 0(R3),F4` issues | ROB7: value field `ROB5`, N | no change |
| 6 ([Slide 16](#slide:L42-16)) | the second load writes its result | ROB5: value `M[10]`, Y; ROB7: value `M[10]`, Y | load buffer 5 free; add station 6: `ADDD M[10],R(F6)` |
| 7 ([Slide 17](#slide:L42-17)) | `ADDD F0,F4,F6` writes its result | ROB6: value `<val2>`, Done `Ex` | add station 6 free |
| 8 ([Slide 18](#slide:L42-18)) | none; the slide asks "What about memory hazards???" | no change | no change |

Four things in the table need a word each.

- **Fourth snapshot.** Register `F0` now has two pending writers, ROB1 and ROB6. The first add, issued before ROB6, names ROB1. A reader issued after ROB6 would name ROB6 and get the newer value. This is [register renaming](#l37c-register-renaming) done with reorder buffer numbers.
- **Fifth snapshot.** The store's value is not ready, so its value field holds the tag `ROB5`: it waits for the second load. Its destination column shows `--`, the same token the branch shows. By slide 7 a store's destination is a memory address, here 0 + `R3`; the snapshots leave that column unfilled.
- **Sixth snapshot.** The slides write the second load's value as `M[10]`, the word at address 10. The load reads address 0 + `R3`, so its value is the word at 0 + `R3`. That is address 10 only if `R3` holds 10, and the slides give no value for `R3`. These notes keep the slides' label `M[10]` for "the value the second load read".
- **Seventh snapshot.** The slides never define the `Ex` in ROB6's Done column. It stands where Y or N stands in the other rows. Two readings fit the deck. It may mean "executed", so the value is ready. Or it may mark an exception that the add raised and that the entry records, which slide 21 describes. Under either reading, ROB6 cannot change `F0` before it reaches the head.

So after the eighth snapshot the reorder buffer, from the head, reads:

| Entry | ROB1 | ROB2 | ROB3 | ROB4 | ROB5 | ROB6 | ROB7 |
| :- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Done | N | N | N | N | Y | `Ex` | Y |

Nothing has committed. The head, ROB1, is not done, so ROB5, ROB6 and ROB7 must wait although they have finished executing.

**Check.** A tag must always name an older entry, because an instruction can only wait for one issued before it. The table has four tags:

- ROB2's station names ROB1, and $1 < 2$.
- ROB3's station names ROB2, and $2 < 3$.
- ROB6's station names ROB5, and $5 < 6$.
- ROB7's value field names ROB5, and $5 < 7$.

Each tag is a smaller number than the entry that names it. A station that had copied the newest writer of `F0`, ROB6, into the first add would fail this check.

The slides also show that the first load is slower than the second: ROB1 is still not done when ROB5 is. They give no latency for either. {{fig:l42-rob-snapshots}} draws the state after the eighth snapshot. In this chapter's reorder buffer drawings, blue marks the head, green a ready entry, amber the `Ex` entry and red a flushed entry.

:::diagram l42-rob-snapshots
The reorder buffer, stations and load buffer after the eighth snapshot (slides 17 and 18): ROB5 and ROB7 are ready and ROB6 shows Ex, but the head ROB1 is not done, so nothing can commit.
:::

:::explain
The reorder buffer is drawn as on the slides, with the oldest entry ROB1 at the bottom and the newest, ROB7, at the top. The blue outline marks the head, ROB1. Green rows are ready (Y), and the amber row is ROB6 with its Ex; the grey rows are not done. Under the buffer are the two busy stations and the busy load buffer row. Find the entry whose value the add station `2 ADDD R(F4),ROB1` still waits for: it is the blue head.
:::

:::pitfall Two mistakes with the snapshots
- **"A ready entry commits at once."** It is tempting because ROB5 has its value. But only the head commits. ROB1 is not done after the eighth snapshot, so ROB5 waits, and so do ROB6 and ROB7.
- **"`ADDD F0,F4,F6` has overwritten register `F0`."** It wrote its result on the bus in the seventh snapshot, which feels like writing the register. But the result sits in ROB6's value field. Register `F0` changes only when ROB6 commits, after ROB1 to ROB5.
:::

### Cycle Numbers for the Snapshots (an Addition) {#l42-snapshot-timeline}

The slides print no cycle numbers, so the question "in which cycle does each entry commit?" has no answer on the slides. This subsection adds one. Every number in it comes from rules and latencies that these notes assume, stated here.

**Given.** The seven instructions of the listing, issued one per cycle in cycles 1 to 7. The assumed execution latencies, in cycles: load 2, add 2, divide 40, store 1, branch 1. The first load is assumed to miss in the cache and take 20 cycles, so that it is still running when the second load finishes, as the snapshots show.

**Find.** For each entry: the cycle it starts executing, completes, writes its result and commits.

**Method.** These four rules, the ones the tomasulo widget follows:

1. **Start:** one cycle after the later of two events, the issue and the write of its last missing operand.
2. **Complete:** start + latency − 1, because execution fills `latency` cycles beginning with the start cycle.
3. **Write:** complete + 1. A store or a branch sends nothing on the bus; its entry turns Y in that cycle.
4. **Commit:** the later of write + 1 and the commit of the entry before it + 1, because only the head commits, one entry per cycle.

ROB1, the first load, needs only `R2`, which is ready at issue in cycle 1. So it starts in cycle 2 and runs for 20 cycles, cycles 2 to 21, which makes cycle 21 its last. ROB2, the first add, waits for `F0`, which ROB1 writes in cycle 22, so the add starts in cycle 23. Every row follows the same rules:

| Entry | Issue | Start = 1 + later of issue and operand write | Complete = start + latency − 1 | Write = complete + 1 | Commit = later of write + 1 and previous commit + 1 |
| :- | :-: | :-: | :-: | :-: | :-: |
| ROB1 `LD F0` | 1 | $1 + 1 = 2$ | $2 + 20 - 1 = 22 - 1 = 21$ | $21 + 1 = 22$ | $22 + 1 = 23$, no entry before it |
| ROB2 `ADDD F10` | 2 | $22 + 1 = 23$, after ROB1's write | $23 + 2 - 1 = 25 - 1 = 24$ | $24 + 1 = 25$ | $\max(25 + 1, 23 + 1) = \max(26, 24) = 26$ |
| ROB3 `DIVD F2` | 3 | $25 + 1 = 26$, after ROB2's write | $26 + 40 - 1 = 66 - 1 = 65$ | $65 + 1 = 66$ | $\max(66 + 1, 26 + 1) = \max(67, 27) = 67$ |
| ROB4 `BNEZ` | 4 | $66 + 1 = 67$, after ROB3's write | $67 + 1 - 1 = 68 - 1 = 67$ | $67 + 1 = 68$ | $\max(68 + 1, 67 + 1) = \max(69, 68) = 69$ |
| ROB5 `LD F4` | 5 | $5 + 1 = 6$, `R3` ready at issue | $6 + 2 - 1 = 8 - 1 = 7$ | $7 + 1 = 8$ | $\max(8 + 1, 69 + 1) = \max(9, 70) = 70$ |
| ROB6 `ADDD F0` | 6 | $8 + 1 = 9$, after ROB5's write | $9 + 2 - 1 = 11 - 1 = 10$ | $10 + 1 = 11$ | $\max(11 + 1, 70 + 1) = \max(12, 71) = 71$ |
| ROB7 `SD` | 7 | $8 + 1 = 9$, after ROB5's write | $9 + 1 - 1 = 10 - 1 = 9$ | $9 + 1 = 10$ | $\max(10 + 1, 71 + 1) = \max(11, 72) = 72$ |

Read against the slides, these rules place the snapshots at these cycles:

| Snapshot | Cycle, by these rules | Why that cycle |
| :- | :-: | :- |
| first | 1 | ROB1 issues |
| second | 2 | ROB2 issues |
| third | 3 | ROB3 issues |
| fourth | 6 | ROB6, the last of its three, issues |
| fifth | 7 | ROB7 issues; ROB5 has completed but not yet written |
| sixth | 10 | ROB7 turns Y; ROB6 has not written yet |
| seventh and eighth | 11 | ROB6 writes `<val2>` |

The fourth snapshot shows three issues at once, which are cycles 4, 5 and 6. The slides skip cycles 8 and 9, in which ROB5 is ready but ROB7 is not yet.

**Check.** Compare the rules with the sixth snapshot, whose Done column the timeline did not use. At the end of cycle 10 the rules give:

- ROB5 wrote in cycle 8, and $8 \le 10$, so Y.
- ROB7 turned Y in cycle 10, so Y.
- ROB6 writes only in cycle 11, and $11 > 10$, so N.
- ROB1 writes only in cycle 22, and $22 > 10$, so N.

Slide 16 shows exactly Y, Y, N, N for these four entries. A start taken from the issue alone would have let ROB6 finish in cycle 8, and then slide 16 would show it as Y.

The second load wrote its result in cycle 8 but commits only in cycle 70, after the divide and the branch. A long wait at the head holds every later entry, however early it finished.

:::widget tomasulo preset=l42-10 rob=1
Step through the preset, then change the first line to `LD F0,10(R2) @20` and step to cycles 10 and 11 to meet the sixth and seventh snapshots; watch the commit column fill strictly from ROB1 upwards.
:::

{slides:L42-18}

:::question The head finally finishes {#l42-q-rob-next}
Start from the state after the eighth snapshot of the speculative example. Then two events happen, one after the other. First, `LD F0,10(R2)` (ROB1) writes its result on the common data bus; call the word it read `M[10+R2]`. Second, the machine commits once. Give the reorder buffer, the busy reservation stations and load buffers, and every register the events change, after each event.
:::

:::solution
**Given.** The state after the eighth snapshot:

| Entry | Destination | Value | Instruction | Done |
| :- | :- | :- | :- | :- |
| ROB1 (head) | `F0` | | `LD F0,10(R2)` | N |
| ROB2 | `F10` | | `ADDD F10,F4,F0` | N |
| ROB3 | `F2` | | `DIVD F2,F10,F6` | N |
| ROB4 | none | | `BNEZ F2,<...>` | N |
| ROB5 | `F4` | `M[10]` | `LD F4,0(R3)` | Y |
| ROB6 | `F0` | `<val2>` | `ADDD F0,F4,F6` | `Ex` |
| ROB7 | none drawn | `M[10]` | `ST 0(R3),F4` | Y |

Busy: add station `2 ADDD R(F4),ROB1`, multiply station `3 DIVD ROB2,R(F6)`, load buffer `1 10+R2`.

**Find.** The state after the write of ROB1, and after the next commit.

**Method.** Write result sends the value to every unit that names ROB1 and to ROB1 itself, and frees the producer's buffer. Commit takes the head only, if it is ready, and writes its register.

1. **Event 1, the write.** The add station named ROB1, so it takes the value from the bus. Both of its operands are now present, so the add can start executing. The divide names ROB2, not ROB1, so it keeps waiting. Load buffer 1 has finished, so it is freed.
2. **Event 2, the commit.** Only the head may commit, and ROB1 is the head and is ready. So register `F0` receives `M[10+R2]` and the entry leaves.

The two events as one table:

| Event | Reorder buffer | Stations and load buffers | Registers | Why |
| :- | :- | :- | :- | :- |
| 1. ROB1 writes | ROB1: value `M[10+R2]`, Y; ROB2 to ROB7 unchanged | load buffer 1 free; add station 2 becomes `ADDD R(F4),M[10+R2]`; multiply station 3 unchanged | none changed | Write result reaches the reorder buffer and the stations, never the register file |
| 2. one commit | ROB1 removed; ROB2 is the new head, Done N | as after event 1 | `F0` = `M[10+R2]` | ROB1 was at the head and ready, so it commits |

After event 2, no second commit can follow in the next cycle. The new head, ROB2, is not done.

**Check.** Count the entries. Seven entries were in the buffer, one committed, and none issued, so $7 - 1 = 6$ remain: ROB2 to ROB7. The newest writer of `F0` is still ROB6. So a later instruction that reads `F0` must wait for ROB6, not use the value just committed; a solution that marked `F0` as final would fail this test.

**Answer.** After the write, ROB1 holds **`M[10+R2]` with Done Y**, the first add has both operands, and no register has changed. After the commit, **register `F0` = `M[10+R2]`**, ROB1 is gone and ROB2 is the head, still not done.
:::

## Recovery, Memory Hazards and Exceptions {slides:L42-19} {#l42-recovery}

The reorder buffer has one rule: results leave only from the head, in program order. This section shows that one rule handling three surprises: a wrong branch guess, a load and a store that touch the same memory word, and an exception.

### Recovering from a Mispredicted Branch {#l42-mispredict-recovery}

Suppose the guess was wrong. Then every instruction after the branch was on the wrong path, and its work must vanish. Slide 19 gives the recovery in three points.

1. **Flush the reorder buffer of every entry that appears after the mispredicted branch.** Their results were never placed in a register or in memory, so no register or memory word needs repairing.
2. **Entries before the branch are allowed to continue.** They were on the right path whatever the branch does.
3. **Restart the fetch at the correct successor of the branch.** That is the instruction the branch really leads to.

Slide 19 adds that a slot of the reorder buffer becomes free when its instruction commits or is flushed. So a flush also makes room for the instructions of the right path.

Slide 9 places the flush at commit, when the branch reaches the head. Slide 19 flushes the entries after the branch and lets the earlier ones continue. Both end in the same state: everything before the branch commits, and nothing after it does.

In the example, the slides fetched the fall-through path, so they predicted `BNEZ` not taken. Suppose the divide's result makes `F2` non-zero. Then the branch is taken, and the prediction was wrong. ROB5 to ROB7, the second load, the second add and the store, are flushed. ROB1 to ROB3 stay and commit normally. Registers `F4` and `F0` and the memory word at 0 + `R3` were never changed by the flushed instructions. Fetch restarts at `Exit`. {{fig:l42-mispredict-flush}} draws this flush.

:::diagram l42-mispredict-flush
Recovery from the mispredicted BNEZ: the entries after the branch, ROB5 to ROB7, are flushed, the entries before it continue, and fetch restarts at Exit.
:::

:::explain
The reorder buffer is drawn with the oldest entry, ROB1, at the bottom. The red entries ROB5 to ROB7, crossed out, are the ones after the branch, and the flush removes them. The grey entries ROB1 to ROB3 stay and commit in order, and ROB4 is the branch itself. Follow the arrow from the branch entry to the instruction fetch box: it restarts at Exit. Count the entries that survive: four, ROB1 to ROB4.
:::

{slides:L42-19}

:::question What commit does for each kind of entry {#l42-q-commit-cases}
Take the reorder buffer of the speculative example once all seven entries are done. For each of these, say what changes in the registers, in memory and in the reorder buffer when the entry commits at the head.

- **(a)** ROB2, `ADDD F10,F4,F0`, whose value is $s$.
- **(b)** ROB7, `ST 0(R3),F4`, whose value is `M[10]`, with `R3` = 200.
- **(c)** ROB4, `BNEZ F2,Exit`, first when it was predicted correctly, then when it was mispredicted. ROB5 to ROB7 are still in the buffer.
:::

:::solution
**Given.** Entries ROB1 to ROB7 of the example, all done. ROB2 holds the sum $s$ for `F10`. ROB7 is a store with value `M[10]` and address 0 + `R3`, where `R3` = 200. ROB4 is the branch, predicted not taken.

**Find.** (a), (b) and (c): the changes that each commit makes.

**Method.** Commit acts by the entry's instruction type, the first field of slide 7. A register operation writes its register, a store writes memory, and a branch writes nothing but checks its prediction, as slide 9 says.

**(a) A register operation.** ROB2's type is register operation, with destination `F10`. So commit writes **`F10` = $s$** in the register file. The entry is removed and ROB3 becomes the head. Memory does not change.

**(b) A store.** ROB7's type is store. Its address is $0 + 200 = \mathbf{200}$. So commit writes the value `M[10]` into the memory word at address 200. No register changes. The entry is removed, which empties the buffer of this example.

**(c) A branch.** A branch has no destination, so it never writes a register or memory.

- *Predicted correctly:* commit only removes ROB4. ROB5 becomes the head, and the speculative entries ROB5 to ROB7 are now on the right path.
- *Mispredicted:* commit flushes every entry after the branch, ROB5 to ROB7. Their values, and ROB6's `Ex` mark, are thrown away and never reach `F4`, `F0` or memory. Fetch restarts at `Exit`.

**Check.** Count what each commit wrote: (a) one register and no memory word, (b) no register and one memory word, (c) nothing in either case. That matches slide 7's types: register operations have register destinations, stores have memory destinations, and branches have none. A solution that let the store write a register, or the branch write anything, would fail this count.

**Answer.** (a) Register **`F10` receives $s$** and ROB2 leaves. (b) **Memory word 200 receives `M[10]`** and ROB7 leaves; no register changes. (c) Predicted correctly, ROB4 just leaves; mispredicted, it **flushes ROB5 to ROB7** and fetch restarts at `Exit`, with no register or memory changed by them.
:::

### Memory Hazards under Speculation {slides:L42-20} {#l42-memory-hazards}

The eighth snapshot asks a question: "What about memory hazards???". Registers are protected by the reorder buffer, but loads and stores also touch memory. Can a speculated store update memory out of order, or can a load read a word too early?

Two instructions are a **memory alias** when their addresses, computed from different registers, refer to the same memory location. For example, `ST 0(R3),F4` with `R3` = 200 and a later `LD F6,8(R1)` with `R1` = 192 are aliases: $0 + 200 = 200$ and $8 + 192 = 200$. Whether two addresses alias is known only once both are computed, while the program runs.

**Write after write (WAW) and write after read (WAR) through memory disappear.** The slide gives the reason: memory is actually updated in order. A store writes memory only when it is at the head of the reorder buffer. At that moment no earlier load or store can still be pending, because all of them have committed. So a store can never overwrite a word before an earlier store has written it, or before an earlier load has read it.

**Read after write (RAW) through memory is kept by two restrictions** (slide 20). A load executes in two steps: first it computes its effective address, base register plus offset, and then it accesses memory.

1. A load may not start its second step, the memory access, while any active reorder buffer entry holding a store has a destination equal to the load's address.
2. Loads compute their effective addresses in program order with respect to all earlier stores.

Together they ensure that a load of a location written by an earlier store cannot access memory until the store has written the data. In the alias above, `LD F6,8(R1)` computes 200. The store's entry is still active with destination 200, so by restriction 1 the load may not read memory yet. It waits until the store has written the word.

{slides:L42-20}

:::question May the load read memory? {#l42-q-memory-alias}
The reorder buffer holds a store `ST 0(R3),F4` with `R3` = 100, issued before a load `LD F8,0(R5)`. The load is ready to access memory. For each case, say whether it may, and which rule decides.

- **(a)** `R5` = 104, and the store has not committed.
- **(b)** The store's own address has not been computed yet.
- **(c)** `R5` = 100, and the store has already committed and left the reorder buffer.
:::

:::solution
**Given.** A store at address 0 + `R3`, with `R3` = 100, older than a load at address 0 + `R5`. Slide 20's two restrictions.

**Find.** For (a), (b) and (c): whether the load may access memory now.

**Method.** Restriction 1: no memory access while an active reorder buffer entry holding a store has the same address as the load. Restriction 2: a load computes its address in program order with respect to all earlier stores.

**(a) Different addresses.** The store's address is $0 + 100 = 100$. The load's address is $0 + 104 = 104$. The store's entry is active, but $104 \ne 100$, so restriction 1 does not hold the load back. **The load may access memory.**

**(b) Unknown store address.** The store is earlier in program order and its address is not computed yet. By restriction 2, the load's address computation must not run ahead of it, so the load cannot be checked against the store. **The load must wait** until the store's address is known.

**(c) Same address, store committed.** The load's address is $0 + 100 = 100$, equal to the store's. But restriction 1 counts only active entries, and the store has committed, so memory word 100 already holds the stored value. **The load may access memory**, and it reads the new value.

**Check.** Test each answer against slide 20's goal: a load of a word written by an earlier store must not read it before the store has written. (a) The store writes word 100 and the load reads word 104, so no earlier write is missed. (b) The load could alias word 100, so letting it go could miss the write. (c) The write has already happened.

**Answer.** (a) **Yes**: the addresses 104 and 100 differ. (b) **No**: restriction 2 makes it wait until the store's address is known. (c) **Yes**: the matching store has already written memory and is no longer an active entry.
:::

### Exceptions under Speculation {slides:L42-21} {#l42-exceptions}

An exception, such as a divide by zero, stops the normal run of a program. If a speculated instruction raises one, and the branch before it turns out mispredicted, the exception should never have happened. And when an exception is real, the machine must stop at a clean point.

Slide 21 notes that speculation and [precise interrupts](#l37c-precise-interrupts) need the same thing. A precise interrupt leaves the machine as if every instruction before the faulting one had finished and none after it had changed anything. If we speculate and are wrong, we must back up and restart at the point where we predicted wrongly. Both are solved by one technique: **in-order completion and in-order commit**.

The rule for exceptions follows from it. An exception is not recognised until the instruction that caused it is ready to commit at the head of the reorder buffer. If a speculated instruction raises an exception, the exception is only recorded in its reorder buffer entry. The slide adds that this is why reorder buffers are used in all new processors.

Take ROB6, `ADDD F0,F4,F6`, and suppose it raised an exception when it executed. The exception is held in ROB6, and nothing happens yet.

- If the branch turns out mispredicted, ROB6 is flushed with ROB5 and ROB7. The exception disappears, and it never stops the program.
- If the branch was predicted correctly, ROB1 to ROB5 commit first. Then ROB6 reaches the head, and the exception is raised there. Every earlier instruction has finished, and ROB7, the later store, has not written memory. That is a precise state.

{slides:L42-21}

:::question What a write at once would break {#l42-q-why-in-order}
Take the machine of Lecture 37, where Write Result writes the register file at once, and suppose it also ran past `BNEZ` as the snapshots do. So `ADDD F0,F4,F6`, after the branch, writes its result `<val2>` while the first load is still running. Explain what goes wrong if the divide then gives `F2` = 3.
:::

:::solution
**Answer.** Without a reorder buffer, register `F0` would receive `<val2>` at once. With `F2` = 3 the branch is taken, so `ADDD F0,F4,F6` should never have run. But `F0` has already lost its correct value, and nothing remains to undo the write.

**Why.**

1. In Lecture 37's machine, Write Result puts the value in the register file in the same step that puts it on the bus. So when the second add writes, register `F0` becomes `<val2>`.
2. The divide gives `F2` = 3, and $3 \ne 0$, so `BNEZ` is taken. The prediction "not taken" was wrong, and the second add, the second load and the store were all on the wrong path. So `F0` should end with the first load's value.
3. The first load, `LD F0,10(R2)`, writes later. But `F0`'s register result status names the second add, its newest writer. So by Lecture 37's rule only the waiting stations take the load's value, and register `F0` keeps `<val2>`.
4. The second load has already written `F4` too. A machine without a reorder buffer has no record of the old values of `F4` or `F0`, so it cannot restore the state of the branch point. With a reorder buffer, `<val2>` would sit in ROB6, and flushing ROB5 to ROB7 would leave both registers untouched.

**Common wrong answer.** "It is fine, because the first load writes `F0` later and repairs it." The load's value never reaches register `F0`, because the register result status already names the add. And no instruction before the branch writes `F4` again, so nothing in the listing repairs it.
:::

:::question An exception before the branch {#l42-q-exception-before-branch}
In the speculative example, suppose `F6` = 0, so `DIVD F2,F10,F6` (ROB3) raises a divide by zero exception when it executes. ROB1, ROB2 and the speculated ROB5 to ROB7 have all finished executing.

- **(a)** At what moment is the exception recognised, and which entries commit before it?
- **(b)** What happens to ROB4 to ROB7, and does the branch prediction matter?
- **(c)** Which registers and memory words have changed when the exception handler starts?
:::

:::solution
**Given.** The seven entries of the example. ROB3, the divide, records a divide by zero exception. ROB1, ROB2, ROB5, ROB6 and ROB7 are done. ROB4, the branch, needs `F2` from ROB3.

**Find.** (a) When the exception is recognised and what commits first. (b) The fate of ROB4 to ROB7. (c) The state the handler sees.

**Method.** An exception is recognised only when its entry is at the head and ready to commit (slide 21). Then no instruction after it may change the state, so every later entry is removed.

**(a) When.** Commit goes from the head, in order:

1. **ROB1** is at the head and done, so it commits and writes `F0`.
2. **ROB2** is now the head and done, so it commits and writes `F10`.
3. **ROB3** is now the head and ready to commit, so its recorded exception is recognised at this moment.

So **two entries commit first: ROB1 and ROB2**.

**(b) The later entries.** The branch cannot be resolved before the exception, because the divide has produced no valid `F2`. Every entry after ROB3, from ROB4 to ROB7, is removed and never commits. So **the prediction does not matter**: the speculated work is thrown away either way, as it would be after a misprediction.

**(c) The state.** Registers `F0` and `F10` hold the committed values of ROB1 and ROB2. `F2` is unchanged, because ROB3 never commits. `F4` and the second `F0` write never happen, because ROB5 and ROB6 were removed, and memory word 0 + `R3` keeps its old value, because the store never commits. **Two registers have changed, `F0` and `F10`, and no memory word.**

**Check.** Test the state against the meaning of a precise interrupt. Every instruction before the divide has finished: ROB1 and ROB2, which is $3 - 1 = 2$ entries. The divide has changed nothing. No instruction after it has changed anything: ROB4 to ROB7, which is $7 - 3 = 4$ entries, all removed. So the state is precise, and the handler can restart at the divide.

**Answer.** (a) The exception is recognised when **ROB3 reaches the head**, after ROB1 and ROB2 commit. (b) **ROB4 to ROB7 are removed** whatever the prediction was. (c) Only **`F0` and `F10`** have changed, and memory is untouched.
:::

:::keyidea One rule for three surprises
- **A wrong branch:** flush every entry after the branch, and fetch from the right target.
- **A store and a load to the same word:** memory changes only when the store is at the head; a load waits while an active store has its address, or an earlier store's address is unknown.
- **An exception:** record it in the entry, and raise it only when the entry reaches the head.
:::

## Multiple Issue: Getting CPI below 1 {slides:L42-22} {#l42-multiple-issue}

Every machine so far issues at most one instruction per clock cycle. Then even with no stall at all, a program of 100 instructions needs at least 100 cycles. So with one issue per cycle, clock cycles per instruction (CPI) can never go below 1. To go faster, a processor must issue several instructions in the same cycle.

### Four Ways to Issue More per Cycle {#l42-issue-flavours}

Slide 22 lists four ways to issue more than one operation per cycle. They differ in where the independent operations come from and who finds them.

| Approach | What it does (slide 22) | Slide 22's examples |
| :- | :- | :- |
| Vector processing | codes independent loops explicitly as operations on large vectors of numbers | multimedia instructions, being added to many processors |
| Superscalar | issues a varying number of instructions per cycle, 1 to 8, scheduled by the compiler or by the hardware (Tomasulo) | International Business Machines (IBM) PowerPC, Sun UltraSparc, Digital Equipment Corporation (DEC) Alpha, Pentium 4 |
| very long instruction word (VLIW) | issues a fixed number of instructions, 4 to 16, scheduled by the compiler, which puts operations into wide templates | Intel Architecture-64 (IA-64), with 64 bit addresses |
| Parallel processing | runs separate instruction streams on separate processors | Intel Core 2 Duo |


Slide 22 ends with a remark on how speed is quoted. Designers expected multiple issue to succeed, so they began to quote **instructions per clock cycle** (IPC) instead of CPI. IPC is $1 / \text{CPI}$. For example, a CPI of 0.5 means two instructions finish per cycle, an IPC of $1 / 0.5 = 2$.

{slides:L42-23}

Slide 23 restates the limit: **CPI ≥ 1 if issue only 1 instruction every clock cycle**. **Multiple issue**, issuing more than one instruction per cycle, comes in three flavours:

| Flavour | Instructions issued per cycle | Execution order | Who schedules |
| :- | :- | :- | :- |
| statically scheduled superscalar | varying | in order | the compiler |
| dynamically scheduled superscalar | varying | out of order | the hardware, as in Tomasulo |
| VLIW (very long instruction word) | fixed | as the compiler placed them | the compiler |

A **superscalar** processor is one that issues a varying number of instructions per cycle. A **VLIW** processor issues a fixed number, formatted either as one large instruction or as a fixed instruction packet. The parallelism among the instructions is shown explicitly by the instruction itself. Slide 23's example is the Intel and Hewlett-Packard (HP) Itanium.

A fixed width has a cost when the compiler cannot fill it. Suppose a VLIW instruction has 4 slots, and in some cycle only 3 independent operations are available. Then the fourth slot holds a `nop`, an instruction that does nothing. A superscalar processor would simply issue 3 instructions in that cycle.

### A Dual-Issue MIPS Pipeline {slides:L42-24} {#l42-dual-issue-pipeline}

The simplest multiple issue machine starts two instructions per cycle. Slide 24 builds one from the five stage pipeline of the MIPS (Microprocessor without Interlocked Pipeline Stages) instruction set: instruction fetch (IF), instruction decode (ID), execute (EX), memory access (MEM) and write back (WB).

Slide 24's superscalar MIPS issues 2 instructions per cycle: **1 FP and 1 anything**. That is, one floating point arithmetic instruction and one instruction of any other kind, such as an integer operation, a load, a store or a branch. Two changes make room for the pair:

- **Fetch 64 bits per clock cycle.** A MIPS instruction is 32 bits, so 64 bits are $64 / 32 = 2$ instructions.
- **More ports for the register files.** Both instructions read and write registers in the same cycle, so the files need more read and write paths.

{{fig:l42-dual-issue-pipeline}} redraws the pipeline table of slide 24.

:::diagram l42-dual-issue-pipeline
The dual-issue MIPS pipeline of slide 24: an integer instruction and a floating point instruction enter IF together in every cycle, so three pairs finish in cycles 5, 6 and 7.
:::

:::explain
Each row is one instruction and each column one clock cycle, from 1 to 7. Blue rows are integer instructions and violet rows floating point instructions, as slide 24 colours them red and green. Read down one column: in cycle 1, two instructions are in IF together. Follow the WB boxes along the bottom right: one pair writes back in each of cycles 5, 6 and 7.
:::

Count the cycles for these six instructions; this count is the notes' own. The pairs enter IF in cycles 1, 2 and 3. The last pair then needs the 4 remaining stages, so it finishes in cycle $3 + 4 = 7$. Issued one at a time, the sixth instruction would enter IF in cycle 6 and finish in cycle $6 + 4 = 10$.

Once the pipeline is full, one pair finishes every cycle. So each instruction costs $1 / 2 = 0.5$ cycles: the ideal CPI is 0.5, an IPC of 2.

### Scheduling for Static Dual Issue {slides:L42-25} {#l42-static-scheduling}

In a statically scheduled machine the hardware does not reorder anything. So the compiler must choose which instructions go together. Slide 25 lists what it must do:

- **It must remove some or all hazards**, because a statically scheduled machine executes in order, and the hardware will not reorder around a hazard.
- **It reorders instructions into issue packets.** An **issue packet** is the group of instructions that issue together in one cycle.
- **There are no dependences within a packet**, because both instructions read their registers in the same cycle, so one cannot use the other's result.
- **There may be some dependences between packets.** The rules vary between instruction sets, so the compiler must know them.
- **It pads with `nop` if necessary**, when no suitable instruction fills a slot.

For example, `addu $t0,$t0,$s2` and `sw $t0,0($s1)` cannot share a packet, because the store needs the `$t0` that the add writes.

{slides:L42-26}

Slide 26 shows the datapath of a MIPS processor with static dual issue. Its pairing rule differs from slide 24. Each packet holds one ALU or branch instruction and one load or store, in place of slide 24's one floating point and one other instruction. Both are dual issue; the instructions that may be paired differ.

Reading the drawing, the second slot adds these parts:

| Part | Why the second slot needs it |
| :- | :- |
| a second ALU, which the slide draws in blue | the load or store computes its address while the other ALU runs the ALU or branch instruction |
| a second sign-extend unit, also blue on the slide | each instruction of the packet may carry its own 16 bit offset or immediate |
| more register file ports: four reads and two writes, counted from the drawing | each instruction reads up to two registers and may write one |
| two instructions out of the instruction memory | the packet is fetched together |

The multiplexor in front of the program counter (PC) also takes the constant 80000180. That is the address 0x80000180 to which a MIPS processor jumps on an exception. The adder beside the PC is labelled 4. A packet is two 4 byte instructions, 8 bytes, so moving from one packet to the next needs PC + 8; the drawing does not show that change. {{fig:l42-static-dual-issue}} redraws the datapath with the two slots in two colours.

:::diagram l42-static-dual-issue
MIPS with static dual issue (slide 26, simplified): one packet holds an ALU or branch instruction (blue slot) and a load or store (violet slot), with a second ALU for addresses, a second sign-extend unit and a register file with four read and two write ports.
:::

:::explain
Read from left to right through the pipeline registers, drawn as tall grey bars. The blue slot runs the ALU or branch instruction through the upper ALU. The violet slot runs the load or store: its own ALU computes the address, and the data memory is reached only from that slot. Look at the register file in the middle: four read outputs leave it, two for each slot, and two write paths return to it. Find the constant 80000180 at the multiplexor in front of the PC.
:::

{slides:L42-25}

:::question Packing a loop into dual-issue packets {#l42-q-dual-issue}
A MIPS machine issues packets of one ALU or branch instruction and one load or store, as on slide 26. A packet holds no dependence of any kind, anti-dependences included. A load's result can be used by an instruction issued 2 cycles after the load or later. An ALU result can be used in the next packet. The loop branch must be in the last packet. Schedule this loop body, adjusting any offset you need to:

```text
Loop: lw   $t0,0($s1)
      addu $t0,$t0,$s2
      sw   $t0,0($s1)
      addi $s1,$s1,-4
      bne  $s1,$zero,Loop
```

Give the packets, the cycles per iteration, and the IPC.
:::

:::solution
**Given.** Five instructions: `lw` is a load, `addu` and `addi` are ALU instructions, `sw` is a store and `bne` a branch. A packet has one ALU or branch slot and one load or store slot. These rules hold:

- A load's user issues 2 or more cycles after the load.
- An ALU result is usable in the next packet.
- No dependence of any kind sits inside a packet.
- `bne` is in the last packet.

**Find.** The packets, the cycles per iteration and the IPC.

**Method.** Place each instruction in the earliest packet that has a free slot of its kind and respects every dependence. Then IPC = instructions / cycles.

1. **Cycle 1.** `lw $t0,0($s1)` takes the load or store slot. `addi` cannot join it: `lw` reads `$s1` and `addi` writes it, an anti-dependence inside the packet. `addu` needs the load's `$t0`. So the ALU slot holds `nop`.
2. **Cycle 2.** `addi $s1,$s1,-4` takes the ALU slot. `addu` cannot come yet, since the load issued in cycle 1 and $1 + 2 = 3$. The store needs `addu`'s result, so the load or store slot holds `nop`.
3. **Cycle 3.** `addu $t0,$t0,$s2` takes the ALU slot, the first cycle allowed after the load. The store needs `addu`'s `$t0`, so it cannot share this packet; that slot holds `nop`.
4. **Cycle 4.** `bne $s1,$zero,Loop` takes the ALU or branch slot: `$s1` was ready after cycle 2. The store goes beside it and reads the `$t0` written in cycle 3. `addi` has already lowered `$s1` by 4, so the store's offset becomes $0 + 4 = 4$: `sw $t0,4($s1)`.

| Cycle | ALU or branch slot | Load or store slot |
| :-: | :- | :- |
| 1 | `nop` | `lw $t0,0($s1)` |
| 2 | `addi $s1,$s1,-4` | `nop` |
| 3 | `addu $t0,$t0,$s2` | `nop` |
| 4 | `bne $s1,$zero,Loop` | `sw $t0,4($s1)` |

The iteration takes **4 cycles** for 5 instructions, so IPC $= 5 / 4 = \mathbf{1.25}$. The CPI is $4 / 5 = 0.8$.

**Check.** Find the shortest possible schedule by another route, the chain of dependences. `lw` issues in cycle 1 at the earliest. `addu` needs its result, so cycle $1 + 2 = 3$ at the earliest. `sw` needs `addu`'s result, so cycle $3 + 1 = 4$ at the earliest. No schedule can finish the store before cycle 4, so 4 cycles is the best. The address check: the store must write the old `$s1` + 0. With the new `$s1` = old − 4, it uses $(\text{old} - 4) + 4 = \text{old}$, the same word.

**Answer.** The loop runs in **4 cycles per iteration** with the packets of the table, which gives **IPC 1.25** (CPI 0.8). Only one packet out of four has both slots filled.
:::

:::question Fixed width against varying width {#l42-q-vliw-slots}
A loop body has 6 operations. Its dependences allow exactly 2 independent operations in each cycle, so it needs 3 cycles of 2 operations each.

- **(a)** On a VLIW machine whose instructions have 4 slots, how many slots does the code hold, and how many of them are `nop`?
- **(b)** On a statically scheduled superscalar machine that issues 2 instructions per cycle, how many packets and how many `nop` slots?
- **(c)** One of the 6 operations is a load that misses in the cache. Why does a dynamically scheduled superscalar machine lose less time here than the machines of (a) and (b)?
:::

:::solution
**Given.** 6 operations, at most 2 independent ones per cycle, 3 cycles. (a) a VLIW machine with 4 slots per instruction. (b) a static superscalar machine with 2 slots per packet. (c) a load miss.

**Find.** (a) Slots and `nop` slots on the VLIW machine. (b) Packets and `nop` slots on the 2-wide machine. (c) Why out-of-order execution helps on a miss.

**Method.** Slots in the code = cycles × slots per instruction; `nop` slots = slots − operations.

**(a) VLIW.** The dependences still allow only 2 operations per cycle, so the code needs 3 wide instructions.

1. Slots: $3 \times 4 = \mathbf{12}$.
2. `nop` slots: $12 - 6 = \mathbf{6}$.

**(b) Static superscalar, 2 wide.** It also needs 3 packets.

1. Slots: $3 \times 2 = \mathbf{6}$.
2. `nop` slots: $6 - 6 = \mathbf{0}$.

**(c) The load miss.** A dynamically scheduled machine executes out of order, so independent work goes on during the miss.

**Why.**

1. The static superscalar machine executes in order, as slide 23 says, and the VLIW machine runs operations exactly as the compiler placed them. If an instruction needs the missed load's value, it cannot run, and every instruction behind it waits too.
2. Say the miss costs 20 cycles. Then those machines add about 20 idle cycles to the 3.
3. A dynamically scheduled machine keeps issuing. The instructions that do not need the load execute during the miss, just as `LD F4,0(R3)` ran ahead of the slow first load in this chapter's example.

**Common wrong answer.** "The dynamic machine makes the miss shorter." The miss itself lasts just as long. The dynamic machine only fills the waiting time with other work.

**Check.** (a) The 6 operations plus 6 `nop` slots fill $6 + 6 = 12$ slots, which is 3 instructions of 4 slots. (b) The 6 operations alone fill 3 packets of 2. (c) If no instruction is independent of the load, the dynamic machine waits too: the gain comes only from independent work.

**Answer.** (a) **12 slots, 6 of them `nop`**: half the VLIW code is padding. (b) **3 packets with no `nop`**. (c) The dynamic machine **keeps working during the miss**. The in-order machines stall behind the instruction that needs the load.
:::

Issuing two instructions per cycle halves the ideal CPI only if two independent instructions are found for each cycle. A static machine relies on the compiler to find them, a dynamic one on the hardware.

## Quick Revision: Speculation and Multiple Issue {slides:none} {#l42-rev-speculation}

:::recap Speculation {#l42-rev-spec}
- Three parts: ==dynamic branch prediction== chooses the path, ==speculation== runs it and can undo it, ==dynamic scheduling== orders instructions from several basic blocks. [Hardware speculation](#l42-speculation)
- The new step that writes registers or memory, only when an instruction is no longer speculative: ==commit==. [Adding speculation](#l42-speculative-tomasulo)
- The four steps: ==Issue==, ==Execute==, ==Write result==, ==Commit==; issue needs a free station and a free ==reorder buffer slot==. [Four steps](#l42-four-steps)
:::

:::recap The reorder buffer {#l42-rev-rob}
| Field | Holds | Where |
| :- | :- | :- |
| instruction type | ==branch, store or register operation== | [Entry](#l42-rob-entry) |
| destination | ==register number, or memory address for a store== | [Entry](#l42-rob-entry) |
| value | ==the result until commit== | [Entry](#l42-rob-entry) |
| ready | ==execution complete, value ready== (the slides' Done?) | [Entry](#l42-rob-entry) |

- Between completion and commit, operands come from the ==reorder buffer==. [Why a reorder buffer](#l42-why-rob)
- Only the ==head== commits; a ready entry behind an unfinished head ==waits==. [Snapshots](#l42-rob-snapshots)
- A mispredicted branch: ==flush every entry after it== and restart fetch at the correct successor. [Recovery](#l42-mispredict-recovery)
:::

:::recap Memory and exceptions {#l42-rev-memory}
- WAW and WAR through memory vanish because a store writes memory only at the ==head== of the reorder buffer. [Memory hazards](#l42-memory-hazards)
- A load may not access memory while an active store entry has the ==same address==, and loads compute addresses ==in program order== with respect to earlier stores. [Memory hazards](#l42-memory-hazards)
- An exception is recognised only when its instruction is ==ready to commit==; until then it is ==recorded in the reorder buffer entry==. [Exceptions](#l42-exceptions)
:::

:::recap Multiple issue {#l42-rev-multiple}
| Flavour | Issued per cycle | Execution | Scheduled by |
| :- | :- | :- | :- |
| static superscalar | ==varying== | ==in order== | ==compiler== |
| dynamic superscalar | ==varying== | ==out of order== | ==hardware== |
| VLIW | ==fixed== | as placed | ==compiler== |

- IPC = ==$1 / \text{CPI}$==; one issue per cycle means CPI ==≥ 1==. [Four ways](#l42-issue-flavours)
- Slide 26's dual issue packet: one ==ALU or branch== instruction and one ==load or store==, with no dependence ==inside a packet==. [Static scheduling](#l42-static-scheduling)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| hardware speculation | speculating | #l42-speculation | Guessing a branch outcome and fetching, issuing and executing the instructions on the guessed path, with the power to undo them if the guess was wrong. |
| data flow execution | data flow execution model | #l42-speculation | Executing each operation as soon as its operands are available, whatever its place in program order. |
| instruction commit | graduation | #l42-speculative-tomasulo | Slide 5's name for commit: the step in which an instruction that is no longer speculative updates the register file or memory. |
| reorder buffer | ROB; reorder buffers | #l42-speculative-tomasulo | Buffers that hold finished but uncommitted results in program order, supply them as operands, and release them only from the head. |
| architectural registers | architectured registers | #l42-why-rob | The registers that instructions name, such as F0 to F30. |
| instruction type | | #l42-rob-entry | The reorder buffer field saying whether an entry is a branch, a store, or a register operation (an ALU operation or a load). |
| destination | destination field | #l42-rob-entry | The reorder buffer field naming where the result goes: a register number, or a memory address for a store; a branch has none. |
| value | value field | #l42-rob-entry | The reorder buffer field that holds an instruction's result until the instruction commits. |
| ready | ready field; Done? | #l42-rob-entry | The reorder buffer field saying that the instruction has completed execution and its value is ready. |
| head | head of the reorder buffer | #l42-rob-operation | The oldest entry of the reorder buffer, and the only one that may commit. |
| tail | | #l42-rob-operation | The newest entry of the reorder buffer, where the next instruction to issue is placed. |
| dispatch | | #l42-four-steps | Slide 9's other name for the whole issue step of speculative Tomasulo; in the Lecture 37 loop example, dispatched meant taking an issue cycle without a reservation station. |
| memory alias | memory aliases; aliases | #l42-memory-hazards | Two instructions whose addresses, computed from different registers, refer to the same memory location. |
| instructions per clock cycle | IPC | #l42-issue-flavours | Instructions finished per clock cycle, $1 / \text{CPI}$; a CPI of 0.5 is an IPC of 2. |
| multiple issue | multiple-issue | #l42-issue-flavours | Issuing more than one instruction in a clock cycle, which lets CPI go below 1. |
| superscalar | superscalar processor; superscalar processors | #l42-issue-flavours | A processor that issues a varying number of instructions per cycle, scheduled by the compiler (static) or the hardware (dynamic). |
| VLIW | very long instruction word | #l42-issue-flavours | A processor that issues a fixed number of operations per cycle, placed by the compiler into one wide instruction or a fixed packet. |
| issue packet | issue packets; packet | #l42-static-scheduling | The group of instructions that issue together in one cycle on a statically scheduled machine. |
| we know definitively that the instruction should execute | | | hide |
| extends architectured registers like RS | | | hide |
| more registers like RS | | | hide |
| essentially a data flow execution model | | | hide |
| in-order completion and in-order commit | | | hide |
| 1 FP and 1 anything | | | hide |
| Fetch 64 bits per clock cycle | | | hide |
| More ports for the register files | | | hide |
| CPI ≥ 1 if issue only 1 instruction every clock cycle | | | hide |
| Overcome control dependence by hardware speculating on outcome of branches and executing program as if guesses were correct | | | hide |
:::
