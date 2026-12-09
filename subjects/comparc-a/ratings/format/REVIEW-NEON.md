# Writer Review of Format 2 (`PROPOSAL.md`)

Reviewer perspective: AI writer (the model that wrote most of the Comparc part files). Reviewed against `BRIEF.md`, `PROPOSAL.md`, `FEATURES.md`, `PROPOSAL-B.md`, `PROPOSAL-C.md`, `ARCH-A.md`, `WRITING_BRIEF.md`, `subjects/comparc-a/web-content/part3.md` (with `part3.tex` and `topics.json`), and `subjects/comparc-b/web-content/part12.md`.

## Bottom line

Format 2 is a clear upgrade for an AI writer. Keeping prose, maths, tables, code, and worked numericals in plain Markdown while tightening the structural shell around them is the right call. Removing the duplicate TikZ caption, collapsing four side ledgers into in-file declarations, scoping `pnpm notes check <part>` to one part with a separate `pending` level, and replacing 88 KB of reference docs with a generated format card plus `pnpm notes explain` all remove real friction.

On a first pass, an AI writer can produce format 2 reliably for about 85 to 90 percent of a part file, with a handful of predictable first-pass slips concentrated in six places. Most of those slips are fixable by tightening a few ambiguities in the proposal before implementation starts.

## 1. First-pass reliability and likely failure points

### What an AI writer will get right on the first pass

- Running prose, lists, Markdown tables (`| :- |`), KaTeX inline and display maths, code fences, and worked solutions (`**Given.**` through `**Answer.**`).
- Basic flat `:::` blocks (`:::keyidea`, `:::formula`, `:::pitfall`, `:::example`, `:::steps`, `:::recap`) and `:::diagram` + `:::explain` / `:::question` + `:::solution` pairing.
- Single-source captions (writing the caption only in `parts/partN.md` and `\begin{diagram}{id}` in `parts/partN.tex` eliminates the single most tedious manual sync task).
- `{{slide:L7-9}}` once the habit forms (far less error-prone than retyping `[Slide 9](#slide:L7-9)` 40 times per part).

### Constructs most likely to go wrong on the first pass

1. **The attribute group `{#id slides=... pin=... topics=...}`**
   - **`#id` placement:** Format 1 fixed the order as `{slides:...} {pin:...} {#id}` (`#id` last). Format 2 puts `#id` first and `key=value` in any order. Writers with format 1 habits, or writers who internalize "keys in any order", will write `{slides=L7-9 #l7-id}`. Because `#id` is syntactically unambiguous (leading `#`), making its position a hard error is unnecessary friction.
   - **Colon vs equals mixing:** Attributes use `=` (`slides=L7-9`, `pin=l7-twos-wheel`), while inline references in the very next sentence use `:` (`{{slide:L7-9}}`, `{{fig:l7-twos-wheel}}`, `#slide:L7-9`). Typing `{slides:L7-9}` or `{{slide=L7-9}}` will be a common first-pass slip.
   - **Sticky vs block-scoped `slides=` on openers:** `PROPOSAL.md` 3.2 allows `slides=` on block openers (`:::question Title {#id slides=L7-9,L7-10}`) and says `fmt` moves lone `{slides=...}` lines before a block onto its opener, while also keeping scope sticky ("`slides` holds until the next `slides`"). That creates a genuine semantic trap: putting `slides=L7-5,L7-6` on a `:::question` in the middle of an `L7-8` section looks block-scoped, so a writer will not realize that the paragraph *after* `:::solution` silently stays stuck on `L7-5,L7-6`.
   - **`topics=` inheritance:** `topics.json` in comparc-a lists both `##` headings and their child `###` headings under `t13` (`l7-addition-and-overflow` and `l7-overflow-exceptions`). `PROPOSAL.md` does not say whether `topics=t13` on `##` covers its `###` children or must be repeated on every `###`.
   - **`:::diagram` vs `:::widget` opener asymmetry:** `:::diagram {#l7-overflow-flow}` moves the id inside `{#...}`, whereas `:::widget twos-adder {#l7-w-twos preset=l7-9b}` keeps the widget id positional before `{...}` and puts presets inside `{...}`. Writers used to `:::diagram l7-overflow-flow` and `:::widget twos-adder preset=l7-9b` will drop braces on widgets or put `#` on the wrong token. Also, `PROPOSAL.md` 3.3 never states whether `#inst` on `:::widget` is required or optional.

2. **The five record tables (`:::terms`, `:::skips`, `:::drops`, `:::conflicts`, `:::errata`)**
   - **Inconsistent `#` on id columns:** In `PROPOSAL.md` 3.8 and `PROPOSAL-B.md` 7.2, `:::terms` puts `#p2-demand-curve` (with `#`) in `Defined at`, while `:::conflicts` and `:::errata` put `p2-elasticity` (without `#`) in `Section`. Writing those tables back to back will guarantee `#` mismatches.
   - **Strict relative ordering (`:::terms` first, then `skips`, `drops`, `conflicts`, `errata`):** This order was flipped from `PROPOSAL-B.md` only to keep migration line numbers aligned. Enforcing a rigid order among five invisible metadata tables at the bottom of the file is a pure memory test.
   - **Fixed headers and closed `Kind` enums:** Writers will occasionally write `Reason` instead of `Note` or `Slide` instead of `Source` (in `:::errata`). For `:::skips`, mid-deck section dividers and "Questions?" slides do not obviously fit `title` or `closing`. For `:::drops`, having no `other` escape valve leaves no honest kind for a problem that is already worked verbatim on a lecture slide or is a non-lab coding/simulation task.
   - **`:::conflicts` cell grammar:** Requiring cells A and B to start with a slide key breaks whenever a conflict is between a slide and a standard textbook fact (explicitly called out in `WRITING_BRIEF.md` line 55) or a practice sheet problem (`T1.1`). The grammar of `Id` (must it use the part prefix? is it in the global id space?) and `Follows` (slide key vs `A`/`B` vs prose?) is also underspecified.
   - **Pipe `|` inside cells:** Architecture notes use `|` for bitwise OR, `||` for concatenation, `|x|` for absolute value, and `S | Exponent | Fraction` for bit slices. Any unescaped `|` inside a record or prose table cell will fracture the row.

3. **`{{todo: ...}}` slots of the outline stage**
   - **Repeated bare `{{todo}}`:** `PROPOSAL.md` 3.8 uses bare `{{todo}}` on line 221 (`**Answer.** {{todo}}`). Across 10 to 12 questions in one file, identical `{{todo}}` placeholders collide under exact-match file editing tools (`edit_file`).
   - **Unclear stage-5 legality for complex blocks:** `PROPOSAL.md` 3.5 does not state whether a `:::graph` block at stage 5 may hold `{{todo: ...}}` instead of a full JSON fence, whether `:::solution` may hold a single `{{todo: ...}}` instead of all five bold labels, or whether a lone `{slides=L7-5}` line is legal directly before a `{{todo: ...}}` paragraph (needed to pass S3 at outline time without putting a slide range on the `##` heading).

4. **`from=` on `:::question`**
   - **Name collision with `:::graph`:** On `:::question`, `from=` takes `<sheet or paper id>.<problem>` (like `T4.3` or `PP1.2`) and is omitted for writer-authored questions. Inside `:::graph` JSON, `"from"` takes a **slide key** (`"L30-27"`) or `"own"`. Writers will inevitably try `from=L7-9` or `from=own` on a `:::question`.
   - **Combined or sub-part sheet items:** Not stated whether `from=T4.3a` or `from=T4.3,T4.4` is legal when one question covers two short sheet items or a single lettered part.
   - **Double-printing provenance:** Because the page prints "From Tutorial 4, Question 3." from `from=`, a writer who still writes that sentence (or `**Q1 (...).**`, as `part12.md` did in every question) inside the question body will duplicate it on the page.

5. **Closed grammar errors on habits already present in real Comparc files**
   - Reading `part12.md` immediately shows three real habits that format 2's closed grammar either bans or leaves unspecified:
     1. **Blockquotes (`>`):** `part12.md` line 344 uses `> **Rounding note (L21-48):** ...`. Blockquotes are not in `PROPOSAL.md` 3.1's line list or `ARCH-A.md`'s block union.
     2. **Single-line display maths (`$$...$$`):** `part12.md` lines 338 and 342 write `$$\text{CPI}_{\text{pipe}} = ...$$` on one line, while `part3.md` uses three-line `$$` blocks. `PROPOSAL.md` does not say if single-line `$$...$$` is legal.
     3. **Titleless `:::question` and `:::recap`:** `part12.md` wrote `:::question {#id}` (no title, putting `**Q1 (...).**` in the body) and bare `:::recap` (no title, no `#id`). Requiring titles on both is a good improvement, provided the error message explicitly tells the writer to move the title onto the opener.

### Rewrite exercise: `part3.md` lines 129 to 246 in Format 2

Below is `## Binary Addition, Overflow, and Exceptions` (plus `### Effects of Overflow in MIPS`) from `subjects/comparc-a/web-content/part3.md` rewritten in format 2, followed by its `parts/part3.tex` entry and the exact points where I hesitated.

````md
## Binary Addition, Overflow, and Exceptions {#l7-addition-and-overflow slides=L7-9 topics=t13}

Two's complement addition adds operands bit by bit from right to left and discards any carry out of the leftmost bit. Because two's complement wraps cleanly around the wheel in {{fig:l7-twos-wheel}}, the sum is exact unless it crosses the overflow seam between $+2^{n-1} - 1$ and $-2^{n-1}$.

**Signed overflow** occurs when the true mathematical result falls outside $[-2^{n-1}, +2^{n-1} - 1]$. Notice how easy it is to spot by operand signs ({{slide:L7-9}}):

- **Different signs (addition).** Adding a positive and a negative number moves closer to zero, so overflow can **never** occur.
- **Same signs (addition).** Overflow occurs if and only if two positive numbers produce a negative sum (`MSB = 1`), or two negative numbers produce a non-negative sum (`MSB = 0`).
- **Subtraction (`A - B`).** Hardware computes `A + (-B)`. Overflow occurs if subtracting a negative from a positive gives a negative result, or subtracting a positive from a negative gives a positive result.

Hardware detects signed overflow with a single exclusive-OR (XOR) gate on the MSB carries:

:::formula Hardware signed overflow test {#l7-overflow-formula}
$$
\text{Overflow} = C_{\text{in}}(\text{MSB}) \oplus C_{\text{out}}(\text{MSB})
$$
Here $C_{\text{in}}(\text{MSB})$ is the carry entering the leftmost bit column ($C_{n-1}$), and $C_{\text{out}}(\text{MSB})$ is the carry leaving it ($C_n$). Overflow occurs if and only if these two carries differ ({{slide:L7-9}}).
:::

:::example Checking all five 4-bit additions from Slide 9 {#l7-ex-slide9-adds}
**Given.** The five 4-bit two's complement addition pairs on {{slide:L7-9}}: `0101 + 0001`, `0110 + 0101`, `1011 + 0111`, `1001 + 1010`, and `1111 + 1110`. The 4-bit signed range is $-8$ to $+7$.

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

:::widget twos-adder {#l7-w-twos-adder preset=l7-9b}
Step through `0110 + 0101` from {{slide:L7-9}} to inspect the carry into bit 3 (`C3`) versus the carry out (`C4`), then switch presets to compare all five Slide 9 additions and test subtraction.
:::

### Effects of Overflow in MIPS {#l7-overflow-exceptions slides=L7-10 topics=t13}

Not every language treats integer overflow the same way ({{slide:L7-10}}). C ignores signed integer overflow, whereas languages like Ada and Fortran can raise an error. MIPS therefore provides **two families** of addition and subtraction instructions:

- **Trap on overflow:** `add`, `addi`, `sub`. On signed overflow, hardware triggers an **exception** (also called an **interrupt**).
- **Ignore overflow:** `addu`, `addiu`, `subu`. Despite the letter `u` for "unsigned", C compilers use `addu` and `addiu` for signed C integers too, specifically to suppress overflow traps.

When a trapping instruction overflows, MIPS executes four steps ({{slide:L7-10}}):

1. Hardware saves the **Program Counter (PC)** of the offending instruction in the **Exception Program Counter (`EPC`)** and records arithmetic overflow in the **`Cause` register**.
2. Control jumps to a predefined **exception handler** address in kernel mode.
3. The handler reads `EPC` via `mfc0` (Move From Coprocessor 0) using reserved kernel registers `$k0` and `$k1` so user registers stay untouched.
4. After handling the fault, the handler either terminates the program or returns to the interrupted instruction using `jr`.

{{fig:l7-overflow-flow}} combines the MSB carry test on the left with this MIPS exception flow on the right.

:::diagram {#l7-overflow-flow}
Carry-in versus carry-out overflow detection on 0110 + 0101 (left) and the MIPS overflow exception handling flow through EPC and Cause registers (right).
:::

:::explain
The left panel traces the 4-bit sum `0110 + 0101`: green marks the carry $C_3 = 1$ entering bit 3, red marks $C_4 = 0$ leaving bit 3, and the amber box states $C_{\text{in}}(\text{MSB}) \neq C_{\text{out}}(\text{MSB})$. On the right, read top to bottom from the blue trapping instruction through the red hardware trap (`EPC` and `Cause`). Continue to the amber kernel handler (`mfc0`, `$k0`/`$k1`) and the green return (`jr`) or halt step.
:::

:::question Four-bit two's complement subtraction, overflow detection, and MIPS instructions {#l7-q-twos-sub-overflow slides=L7-9,L7-10}
Evaluate the following two 4-bit two's complement subtractions by converting `A - B` into `A + (-B)`:

- **(a)** `0101 - 1011`
- **(b)** `1011 - 1101`
- **(c)** Suppose a MIPS program runs `sub $t0, $s0, $s1` on 32-bit values that overflow, and a second program runs `subu $t0, $s0, $s1` on the exact same bits. How do the two runs differ?
:::

:::solution
**Given.** Two 4-bit two's complement subtractions: (a) `0101 - 1011` and (b) `1011 - 1101`; plus a MIPS comparison of `sub` versus `subu`.

**Find.** (a) and (b) The 4-bit result, $C_3$, $C_4$, and overflow status. (c) Runtime difference between `sub` and `subu` on overflow.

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
````

And the matching entry in `parts/part3.tex` drops the repeated caption:

```tex
\begin{diagram}{l7-overflow-flow}
\begin{tikzpicture}[font=\sffamily\small, >=Stealth]
  ...
\end{tikzpicture}
\end{diagram}
```

#### Where I hesitated during this rewrite

1. **`topics=t13` on `###`:** I added `topics=t13` to both `## Binary Addition, Overflow, and Exceptions` and `### Effects of Overflow in MIPS` because `topics.json` listed both ids, but I was unsure if putting `topics=t13` on `##` alone would suffice.
2. **Blank lines before lists:** In `part3.md` lines 133 and 184, the bullet and numbered lists started directly after a paragraph with no blank line. I inserted blank lines in the rewrite because `PROPOSAL.md` does not say whether tight paragraph-to-list transitions are legal in the closed grammar.
3. **`:::widget` braces and `#id`:** I paused on `:::widget twos-adder {#l7-w-twos-adder preset=l7-9b}`. Today's file has `:::widget twos-adder preset=l7-9b` with no braces and no instance id; `PROPOSAL.md` 3.3 omits `#id required` on `:::widget`, while 3.2 and 4 imply `#inst` is used for saved widget state.
4. **`:::diagram {#l7-overflow-flow}` vs `:::widget twos-adder {#l7-w-twos-adder ...}`:** I had to double-check which opener puts the id inside `{#...}` and which keeps it outside.
5. **`slides=L7-9,L7-10` on `:::question`:** Putting it on the opener felt much cleaner than a lone `{slides:L7-9,L7-10}` line above it, but I immediately noticed that if any prose followed `:::solution` inside `### Effects of Overflow in MIPS`, sticky scope would silently leave it mapped to `L7-9,L7-10` instead of `L7-10`.
6. **`{{slide:L7-9}}` inside block titles vs prose:** I kept plain "Slide 9" in the `:::example` title and used `{{slide:L7-9}}` in prose and inside the `:::widget` note. I was not sure whether `{{slide:...}}` is permitted inside directive titles.
7. **Notice one real detail in `part3.md` line 213:** The original text had `(a)-(b)`, which is safe (single hyphen) but visually close to an en dash habit; I changed it to `(a) and (b)` while rewriting.

## 2. Does the outline-first stage help or hinder long explanations?

### Where it helps

- **Coverage is settled before prose begins.** Knowing that every slide in a 51-slide deck (`L7-1` to `L7-51`), every topic in `plan.json`, every sheet problem (`from=`), and every `must` diagram has an assigned home removes the late-stage scramble where writers tack on rushed subsections to clear S3 or CP1.
- **Pedagogical ordering is easier to get right.** The three comparc-a pilot failures recorded in `WRITING_BRIEF.md` section 4a were largely ordering and scope failures (terms used before definition, figures placed before the worked examples whose results they show, repeated explanations across sections). Laying out headings, figures, and questions first in one file lets the writer audit concept order before committing 100 KB of prose.
- **Same-file outline beats Proposal C's separate `outline/partN.json`.** Because the outline is just an earlier state of `parts/partN.md`, a writer who discovers mid-explanation that a concept needs a motivating mini-example, a `:::pitfall`, or an extra `###` subsection can add it directly without running `--pull` / `--restore` repair commands.

### Where it can hinder, and what could pressure writers to cut explanation

1. **Slide-by-slide over-fragmentation at stage 5:** Because `pnpm notes outline <part>` enforces slide coverage (S3) before prose exists, a writer may split one cohesive idea spanning three slides into three tiny `###` subsections just to give every slide a clean heading marker (especially if `std/M2` complains about ranges like `slides=L7-4..5` on headings and lone `{slides=...}` lines before `{{todo:}}` are unclear). Choppy headings directly hurt long explanations.
2. **Abolishing the `warning` level (`PROPOSAL.md` 5.2):** This is the biggest risk to explanation quality. Today's checker has heuristic warnings that `FEATURES.md` pain point 6 explicitly notes can conflict with the writing standard (such as the 110-word figure note limit, formula repeat count, `terms/long`, and `std/M2`). If *any* prose-length or style heuristic becomes an `error` instead of a `read` item, writers will shorten figure notes, trim steps, or compress definitions just to get exit 0.
3. **Turn and context budget pressure:** Adding an extra write-check-fix loop (stage 5) before a 1,400-line draft means the writer burns context on the outline first. If writers are expected to fill detailed `{{todo: ...}}` summaries, five-label `:::solution` skeletons, and `:::graph` JSON at stage 5, they will arrive at stage 6 with heavier context and may rush later sections. Keeping stage 5 strictly skeletal (headings, ids, slides, topics, figure/question openers, skips/drops) avoids this.
4. **The `:::terms` `hide` row burden (D5):** `part3.md` has 50 `hide` rows at the bottom (42 percent of all `:::terms` rows across Comparc). Keeping automatic bold-to-term scraping creates a subtle pressure to avoid `**bold**` emphasis in prose so you do not have to maintain 50 `hide` rows.

## 3. Are the error messages and generated format card enough for self-repair?

**Mostly yes for structural errors, with four concrete gaps to close.**

### What works well

- The diagnostic format in `PROPOSAL.md` 5.3 (`ERROR file:line:col rule: found / expected`, source snippet + caret, concrete `fix:` with nearest valid id, one diagnostic per root cause, capped at 20 per rule) is ideal for an AI writer. Combined with `pnpm notes explain <rule>`, a writer can fix almost any grammar, id, slide, pin, or reference mistake on the first retry without a reviewer agent.
- Separating `pending` (planned widgets, cross-part `exports` not written yet) from `error` inside `pnpm notes check <part>` fixes one of today's worst writer traps: having to mentally filter "expected errors" out of a failing check output.

### Gaps that would stall self-repair if left unaddressed

1. **A schema-generated `FORMAT_CARD.md` needs worked examples, not just schema tables.** Tables of block names and attribute keys tell a writer what is legal, not how pieces compose. Under 10 KB is plenty of room for both the tables *and* one minimal copy-ready snippet of every tricky construct: headings with attributes, lone `{slides=...}` / `{pin=...}`, `:::diagram` + `:::explain` + `\begin{diagram}{id}`, `:::graph` with doubled `\\` in JSON, `:::widget` + `#try:`, `:::question` (`from=`) + `:::solution`, `## Quick Revision` (`role=revision`) + `:::recap`, and all five record tables.
2. **Retiring `CONTENT_FORMAT.md` drops the TikZ colour-to-hue table.** Today writers look up preamble colour names (`accent`, `warnred`, `okgreen`, `amber`, `accentlight`, etc.) and their dark-theme hue words (`blue`, `red`, `green`, `amber`) in `CONTENT_FORMAT.md` section 16. If `CONTENT_FORMAT.md` is deleted, that table must be generated onto `FORMAT_CARD.md` (and `tikz/colour` errors must name the exact replacement colour, as `PROPOSAL-B.md` 5.4 shows).
3. **Line-number fidelity for `pdflatex`, `:::graph` JSON, and `explain-checks.ts`:**
   - When a single figure is wrapped in a temporary `.tex` file for `pdflatex`, TeX error line numbers are shifted by the wrapper preamble. The figure driver must remap errors back to `parts/partN.tex:line` and surface the TeX error line cleanly, not dump raw log files.
   - While `explain-checks.ts` runs on lowered Markdown (`PROPOSAL.md` section 11 risk 2), diagnostics must print the **source** line from `parts/partN.md` (not the lowered line), or the writer's search-and-replace edits will miss.
   - `:::graph` JSON parse errors (missing comma, unescaped quote, control char from `\frac`) must map to `parts/partN.md:line:col`, not byte offset inside the fence.
4. **Visual inspection still needs full-res PNGs, not just a contact sheet.** Stage 6 writes a figure contact sheet, which is great for quick checks, but complex datapaths and pipeline diagrams (such as `l7-mul-hardware` or `l21b-branch-in-id-datapath`) have small labels whose clipping or overlap cannot be seen on a multi-figure contact sheet. Stage 6 should also emit (or link in its output) per-figure PNGs in `.cache/` or `/tmp` so the writer can inspect dense figures directly.

## 4. Anything missing for a writer (by content type)

- **Maths:** Clarify whether single-line `$$...$$` is legal alongside multi-line `$$` blocks (`part12.md` uses single-line `$$...$$`). Guarantee that lines inside `$$` blocks (`align`, `cases`, `\\`, `&`, leading `-`) are parsed as opaque TeX and never trigger list, table, or dash rules. State the `$` spacing/escaping rule for subjects with `$`-prefixed tokens (MIPS `$t0`, shell variables, currency) inside prose, captions, and `:::terms`.
- **Numericals:** Keeping bold labels (`**Given.**`, `**Find.**`, `**Method.**`, `**Check.**`, `**Answer.**`) in Markdown is right. Confirm that mixed multi-part solutions (numerical parts `(a)` and `(b)` plus conceptual part `(c)`, as in `part3.md` lines 202 to 245) pass `std/S1`. Also fix the example inconsistency: `PROPOSAL-B.md` line 470 shows a `:::example` without the `Given`/`Find`/`Method`/`Check`/`Answer` labels, which would fail `std/S1` if copied by a writer. Finally, decide what replaces blockquotes (`> **Rounding note:**` in `part12.md` line 344) for short non-erratum notes or source-addition callouts.
- **Tables:** Document how to write a literal `|` inside prose and record table cells (bitwise OR, `||`, `|x|`, `S | Exponent | Fraction`) without splitting cells. Confirm empty cells (`| term | | #id | text |`) are legal. Either show trace marks (`**F**:5`, `**H**:5`) on the format card or remove them if unused.
- **Code listings:** Confirm that `--`, `---`, `:::`, and bare `$` (`div $rs, $rt`) inside code fences are ignored by the dash check, block parser, and KaTeX check, and support four-backtick fences when code contains triple backticks. State whether a language tag is optional or checked against a fixed list (so `mips`, `verilog`, `pseudocode` do not trigger surprise errors).
- **Figures in TikZ:** Put the preamble colour table and colour-to-hue mapping on `FORMAT_CARD.md`. Check whether `fill=white` is legal in `tikz/colour` (real Comparc TikZ files such as `part3.tex` lines 71, 82, 90, 101 use `fill=white` for unshaded register boxes!). Give writers a clean per-figure PNG path alongside the contact sheet for checking dense diagrams.
- **Questions and solutions:** State explicitly in `FORMAT_CARD.md` that writers must **not** type `**Q1 (...).**` or `From Tutorial 4, Question 3.` inside `:::question`, because the title and `from=` generate them. Clarify multi-problem / sub-part `from=` syntax (`T4.3a`, `T4.3,T4.4`). Clarify block-scoped vs sticky `slides=` on `:::question`.
- **Widgets:** Clarify whether `#inst` is required on `:::widget <widget-id> {#inst key=value}` (none of the 65 existing Comparc placements have one). Guard against key-name collisions between widget presets and reserved block attributes (`slides`, `pin`, `layout`, `from`, `topics`, `role`) since both sit in the same `{...}` group. Ensure `gen/BRIEF.md` prints the promised keys/values of `widgets.planned` before their `keys.ts` files exist, otherwise writers guess keys blindly until stage 7. Allow `#try:` links to target a specific placement `#inst` when the same widget appears multiple times in one part (as `pipeline-diagram` does three times in `part12.md`).
- **Graphs:** Allow `{{todo: ...}}` in place of the `graph` JSON fence during stage 5 (`outline`). Clarify the relationship between `slides=` on the `:::graph` opener and `"from"` inside the JSON spec (and stop calling both question provenance and graph slide source `from`). Include one complete `:::graph` example with a `\\`-escaped TeX axis label on `FORMAT_CARD.md`. Have `gen/reports/<part>.md` list each own graph id as a reminder for the one-line note required in `reports/<part>.md`.

## 5. Top five concrete changes to the proposal

1. **Make `slides=` on block openers block-scoped (not sticky), allow `#id` anywhere in `{...}`, and define `topics=` inheritance.**
   - *Change:* When `slides=` appears on a non-heading block opener (`:::question`, `:::example`, `:::diagram`, `:::graph`, `:::widget`), scope it to that block (plus its paired `:::solution`/`:::explain`) and revert to the surrounding heading or lone-marker slide afterwards. Keep lone `{slides=...}` lines for sticky slide shifts before flow content, and do not have `fmt` silently move a lone `{slides=...}` onto an opener when flow content follows it. Accept `#id` in any position inside `{...}` (canonicalized to first by `fmt`). Let `topics=` on a `##` heading cover its `###` subsections unless overridden.
   - *Reason:* Sticky `slides=` on a block opener violates visual intuition and will silently mis-map paragraphs after mid-section questions or examples. Requiring `#id` first trips format-1 muscle memory for no parser gain, and unspecified `topics=` inheritance causes either duplicated tags on every `###` or missed sub-sections.

2. **Specify lightweight stage-5 (`outline`) stub rules and require labeled `{{todo: ...}}` slots.**
   - *Change:* At stage 5 (`pnpm notes outline <part>`), allow: a single `{{todo: ...}}` inside `:::solution` (no bold labels yet), a caption + `{{todo: ...}}` inside `:::graph` (no JSON fence yet), `:::diagram` with no `parts/partN.tex` or SVGs yet, omitted `:::terms`, and lone `{slides=...}` lines directly before a `{{todo: ...}}` line. Require a short label inside `{{todo: label}}` (never bare `{{todo}}`) and warn/error on duplicate todo labels in the same file (or make the scaffold emit unique ones).
   - *Reason:* Without explicit stub legality for graphs, solutions, diagrams, and lone slide lines, stage 5 either blocks on prose-stage work or forces artificial 1-slide `###` headings that fragment explanations. Unique `{{todo: label}}` slots make in-place `edit_file` filling reliable across 1,400-line files.

3. **Eliminate syntax inconsistencies across blocks and record tables (`:::widget`, `#` in record columns, `from=`, record order, `:::drops` / `:::skips` kinds).**
   - *Change:* (a) Document whether `#inst` is required on `:::widget` and prevent preset keys from colliding with `slides=`. (b) Use bare ids (no `#`) across `:::terms` `Defined at`, `:::conflicts` `Section`, and `:::errata` `Section` (or accept both and normalize in `fmt`). (c) Accept the five record blocks in any order after the last chapter and let `fmt` sort them. (d) Resolve the `from=` collision between `:::question` and `:::graph` (for example, `source=T4.3` on `:::question` or `slide="L30-27"` in `:::graph`). (e) Allow non-slide sources (such as `standard`, `textbook`, or a sheet key) in `:::conflicts` column B, specify the `Id` and `Follows` grammar, add `divider` to `:::skips`, and add `other` (with a 10-word note, matching `:::skips`) to `:::drops`.
   - *Reason:* Every one of these is an arbitrary quirk that an AI writer will get wrong on a first pass with zero benefit to readers or the compiler.

4. **Close the Markdown edge-case gaps and guarantee that prose heuristics never become blocking errors.**
   - *Change:* Explicitly define in the schema and on `FORMAT_CARD.md`: single-line `$$...$$` vs multi-line `$$` fences, opaque TeX parsing inside `$$`, tight vs blank-line list transitions, `|` escaping in table cells, `:::` / `--` immunity inside code fences, what replaces blockquotes (`>`) for short rounding/source notes, and whether `fill=white` is allowed in TikZ. In section 5.2, explicitly state the fate of every current warning (including `std/M2` heading slide ranges, which `PROPOSAL.md` 3.2 itself uses) and lock down a rule that no prose-length or style heuristic (figure note length, sentence length, formula repeats, `terms/long`) may ever be an `error`.
   - *Reason:* Real Comparc parts already use single-line `$$...$$`, blockquotes, and TikZ `fill=white`. Leaving them undefined causes surprise closed-grammar failures, and promoting any length/style warning to an `error` when warnings are removed will directly pressure writers to cut explanations to pass the gate.

5. **Make `FORMAT_CARD.md` example-driven (including the TikZ colour-to-hue map) and retire automatic term cards (D5) right after migration.**
   - *Change:* Require the generated `FORMAT_CARD.md` (<10 KB) to include one minimal valid snippet for every construct plus the generated TikZ preamble colour-to-hue table (so deleting `CONTENT_FORMAT.md` loses nothing a writer needs), ensure `std/...` and `pdflatex` diagnostics always display exact source lines in `parts/partN.md` / `parts/partN.tex`, and emit per-figure PNG paths alongside the contact sheet. On D5, switch to declared-only term cards (`:::terms` only) in a follow-up commit right after the migration proofs pass, rather than keeping automatic bold-text cards indefinitely.
   - *Reason:* Schema tables alone are not enough for reliable first-pass authoring of complex blocks like `:::graph` and TikZ colour notes. Meanwhile, automatic term cards generate 42 percent of all `:::terms` rows purely as `hide` boilerplate (50 rows in `part3.md` alone) and discourage normal bold emphasis in prose.
