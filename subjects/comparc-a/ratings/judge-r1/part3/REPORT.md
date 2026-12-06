# Judge report: part3, round 1, version A

Section scored: `## IEEE 754 Floating-Point Representation` (`A/part3.md` lines 5 to 332, all six `###` subsections, the worked example, three questions, two figures, one widget line). Pilot range: slides L7-19 to L7-25. The chapter opener (line 3) and the term cards are read in context with this section. `## Quick Revision: IEEE 754 Representation` gets the recap line only.

Read: the model explanation (README and four screenshots), `RUBRIC.md` v3.3, `EXPLANATION_SPEC.md` v3, `ASSIGNMENT.md`, `sources/SLIDES.md`, the slide images L7-19 to L7-25 (and L7-18 for context), both drawings rendered to `render/*.png`. `ASSIGNMENT.md` lists no conflict between sources, so there is no "other version" to name. Every number was recomputed with `render/recompute.py`.

## Verdict

**Not a pass. Score after caps: 5.0. Score before caps: 7.4. Lowest criteria: B, E, F and G at 7.**

Two things block it, and they are independent:

1. **Cap at 5.0 (wrong fact, rubric cap rule 4: a general claim that holds only under a condition the sentence leaves out).** Line 95: "The general procedure handles any non-zero normalized decimal number." Run the section's own steps card on $0.1$: step 2 gives a binary fraction that never ends, and step 4 says only "pad the remaining bits on the right with zeros. Use 23 fraction bits". The card has no rule for bits beyond the 23rd, so it does not handle $0.1$, $0.2$, $0.3$ or most other decimal numbers.
2. **Even with the cap repaired, 7.4 is below 9.0 and four criteria are below 8.**

All numbers are right. No source point of L7-19 to L7-25 is missing.

## Scores

| Criterion | Score | One-line reason |
| :- | :-: | :- |
| A. Idea before formalism | 8 | Problem first in every subsection and the formula comes last, but the first figure shows the formula before any field is explained, the decode card has no worked run before it, and the encode card and its example use different step orders. |
| B. Worked numbers complete | 7 | Full Given, Find, Method, Check, Answer in three blocks, but six decimal values have no source, several `=` do two or three operations, the range calculation has no check, and two checks only read the answer back. |
| C. Reasons and questions | 8 | Steps carry reasons and all three questions take new paths, but the decode procedure has no worked example in the text and its zero branch is never run. |
| D. Source points explained | 8 | Every point present with a reason or instance; two slide tokens changed without a word (the slide's "Smallest value", the colours of Slide 23). |
| E. Language | 7 | Five or more terms used before or without definition (limit: at most 7), one over-claim, a label with two meanings, stiff tone. |
| F. Prose economy | 7 | Two repeats, four announcement sentences, and six places where a needed sentence is missing. |
| G. Figures | 7 | Second figure note says "amber meets blue" and the drawing shows a gap; first figure note uses Bias before its definition and gives nothing to find; figure colours contradict Slide 23. |

Average: $(8 + 7 + 8 + 8 + 7 + 7 + 7)/7 = 52/7 = 7.4$.

Limits applied: E at most 7 (term before definition in three or more places); F at most 8 (two repeats). Neither changes a score already given. Limit on C for an unfired branch: not applied, see the branch table (the zero branch is stated with its bit patterns, though never decoded).

Caps: wrong fact, 5.0. Missing source point: none. B at 4 or below: no. Redo test with original inputs: passed. Criterion at 6 or below: none.

**Section score: 7.4 before caps, 5.0 after.**

## Evidence per criterion, with the smallest change that raises it

### A. Idea before formalism: 8

- Good: "Now suppose a calculation produces $+2^{-128}$ in single precision. Its actual exponent is $-128$, which sits below the smallest normalized exponent of $-126$." Problem, idea box, small case, mechanism, formula last. The encode card also follows its smallest case ("Try a simple case first: $+1.5$").
- Slip 1: the first figure sits before "Here is how each field works" and its drawing already prints "Normalized value: $(-1)^S \times (1 + \text{Fraction}) \times 2^{\text{Exponent} - \text{Bias}}$". The formula reaches the reader before any field is explained.
- Slip 2: the decode steps card (line 199) has no decode run from a bit pattern before it in the text. The only earlier run is hidden in the **Check.** of the worked example.
- Slip 3: the card orders the steps sign, normalize, biased exponent, fraction. The example whose Method says "Follow the four normalized encoding steps" then does fraction (step 4) before exponent (steps 5 and 6) and has seven steps.
- Slip 4: the opening paragraph has a symbol form ("$\pm 1.\text{fraction}_2 \times 2^{e}$") and three abstract "design problems" before any number is written in binary.
- Smallest change: move the first figure below the three field bullets, or drop the formula row from it; put one decode run in numbers before the decode card; give card and example one step order.

### B. Worked numbers are complete: 7

- Good: "Split $0.75$ into negative powers of $2$: $0.75 = 0.5 + 0.25 = 2^{-1} + 2^{-2} = \mathbf{0.11_2}$."
- No visible source: "$\pm 1.0 \times 2^{-126} = \pm 1.175 \times 10^{-38}$" (also written with `=` for a rounded value). The same holds for $3.403 \times 10^{+38}$, $2.225 \times 10^{-308}$, $1.798 \times 10^{+308}$, $1.4 \times 10^{-45}$ and $4.9 \times 10^{-324}$. A student cannot redo any of these from the notes.
- Several operations in one `=`: "$(-1)^1 \times (1 + 0.5) \times 2^{126 - 127} = -1.5 \times 2^{-1}$" (lines 31, 130, 131) and "$(-1)^1 \times (1 + 5/32) \times 2^4 = -(37/32) \times 16$" (line 280). Each does a sign, a sum and a power at once.
- Hex in one hop: "`1 01111110 10000000000000000000000` $= \text{\texttt{1011 1111 0100 0000 0000 0000 0000 0000}}_2 =$ **`0xBF40 0000`**". Eight nibble conversions, none written.
- "`Fraction` $= 111\ldots 11_2 = 1 - 2^{-23}$" (line 52): no reason given.
- The range calculation (lines 44 to 76) has no **Check.**
- Checks (c) and (d) of Question 2 read the same bits again ("the top 9 bits are `1 11111111` (`0xFF8`) and all lower 23 bits are `0`, confirming $-\infty$"). No mistake in the working would make them fail.
- Smallest change: show one decimal conversion in full and say the others follow the same three hops (written out each time); split the multi-operation lines; add a check to the range block.

### C. Reasons at every step, questions that teach something new: 8

- Good: "**Normalize.** The magnitude is at least $2$, so shift the binary point $3$ places left to leave one `1` before it".
- Good: Question 3 asks for the failure of a two's complement exponent, which the text states only as a conclusion and never shows; its solution uses fresh numbers ($+0.5$, $+2.0$) and names a real wrong answer.
- Gap 1: decoding is a procedure, and the text gives it a card but no worked example. The first full decode from hex the student sees is the solution of Question 2.
- Gap 2: the zero branch of the decode card is never run. The text only states "$+0$ for $S = 0$ (`0x0000 0000`) and $-0$ for $S = 1$ (`0x8000 0000`)".
- Gap 3: "Because the exponent bits are fixed at zero as a tag, hardware fixes the actual exponent at $1 - \text{Bias}$." The "because" gives no reason; the reason comes one paragraph later, and the case against $0 - \text{Bias}$ only in the pitfall.
- Gap 4: the title "Why biased exponents beat two's complement for hardware comparison" gives away the result of a question that says "Test this claim".
- Smallest change: add a short worked decode before the card that fires the normalized branch and the zero branch; retitle Question 3.

### D. Source points explained, not restated: 8

- Good: "[Slide 25](#slide:L7-25) writes the same equation as $(-1)^{\text{sign}} \times 0.f \times 2^{1 - \text{bias}}$, where $f$ is shorthand for `Fraction`" and "(Slide 25 labels this row **$\pm$Floating-point number**)". Additions are mostly labelled ("an addition explaining the slide's formula").
- Changed without a word: Slides 20 and 21 say "Smallest value" and "Largest value"; the notes say "Smallest normalized magnitude" and never give the slide's token or say why the slide's wording is loose (denormalized numbers are smaller).
- Changed without a word: Slide 23 colours the sign blue, the exponent green and the fraction red. The notes' own figure colours the sign red, the exponent blue and the fraction green, and nothing maps one to the other.
- Thin: "Single precision uses $\text{Bias} = 127$ across 8 bits": no reason for the value 127.
- Unlabelled additions: the hex forms, $\pm 0$, the comparison claim of line 29.
- Smallest change: one sentence for each of the two unmapped tokens.

### E. Language: 7 (limit applied)

- Good: "Each right shift raises the exponent by 1, letting the number fit at the cost of fewer significant fraction bits."
- Terms before or without definition: see the list under "Confusing order and terms" below (normalized, Bias, binary point, nibbles, `0x`, gradual underflow, two's complement). Three or more places, so the limit holds.
- Two meanings: "its magnitude part, called the **significand**" (line 28) against "Smallest normalized magnitude" (line 46), where magnitude means the whole value.
- Unclear phrase: "any non-zero normalized decimal number" (a decimal number is not normalized).
- Noun stack: "every negative normalized actual exponent" (line 318).
- Three names for one action: "Concatenate" (line 104), "Join" (line 124), "Pack".
- Tone: "Each row serves a specific hardware role", "takes four mechanical steps". Few friendly turn markers compared with the model.
- Smallest change: define each listed term in the sentence where it first appears.

### F. Prose economy, both ways: 7

- Good: no praise, no padding inside the worked blocks.
- Repeats: two (see the repeat scan).
- Announcements: four (see "Useless prose" below).
- Missing sentences: six (see "Thin spots" below).
- Smallest change: cut the four announcements and use the freed space for the missing conversions.

### G. Figures walk with the text: 7

- Figure 2 note against its drawing: "Find the boundary where amber meets blue". In `l7-ieee754-numberline.svg` the amber box ends, a stretch of bare axis follows, and the blue box starts further right, each with its own bracket. Amber never meets blue. The drawing so shows a gap at exactly the place where the text says "values shrink smoothly toward zero instead of jumping over a gap".
- Figure 2 lead sentence: "places all five single-precision cases for $S = 0$ along one axis", while its note says "`NaN`, which does not sit anywhere on the number line".
- Figure 1 note: accurate against the drawing (red $S$, blue Exponent, green Fraction, grey bit numbers 31, 30, 23, 22, 0 and 63, 62, 52, 51, 0, three tinted boxes). It uses "$\text{Bias} = 127$" and "the normalized value formula" before the text defines either, and it reads the single strip out in full, so nothing is left to find.
- Colours of Figure 1 contradict Slide 23 (see D).
- Widget line: inside the block, says what to try and what to watch, not repeated in the prose. Good.
- Slide 25's grid is also a Markdown table. Good.
- Smallest change: redraw the two bands touching (or change the note to "the two labels on either side of the short gap name neighbouring values"); end the first note with something to find on the double strip.

## Source points (L7-19 to L7-25)

| Slide | Point | Verdict |
| :- | :- | :- |
| 19 | Field picture: S, Exponent, Fraction, left to right | explained |
| 19 | "single: 8 bits, double: 11 bits" over Exponent | explained |
| 19 | "single: 23 bits, double: 52 bits" over Fraction | explained |
| 19 | $x = (-1)^S \times (1 + \text{Fraction}) \times 2^{(\text{Exponent} - \text{Bias})}$ | explained (run on numbers at line 31) |
| 19 | S: sign bit (0 non-negative, 1 negative) | explained, thin (adds only bit positions) |
| 19 | Normalize significand: $1.0 \le |\text{significand}| < 2.0$ | explained |
| 19 | Significand is Fraction with the "1." restored | explained |
| 19 | Exponent: actual exponent + Bias | explained (reason and instance) |
| 19 | Single: Bias = 127; Double: Bias = 1023 | explained by instance; no reason for the values |
| 20 | Exponents 00000000 and 11111111 are reserved | explained |
| 20 | Smallest: Exponent 00000001, $1 - 127 = -126$ | explained; slide token "Smallest value" not given |
| 20 | Fraction 000...00, significand = 1.0 | explained |
| 20 | $\pm 1.0 \times 2^{-126} \approx \pm 1.2 \times 10^{-38}$ | present; decimal value restated without working |
| 20 | Largest: Exponent 11111110, $254 - 127 = +127$ | explained |
| 20 | Fraction 111...11, significand $\approx 2.0$ | explained (adds $2 - 2^{-23}$) |
| 20 | $\pm 2.0 \times 2^{+127} \approx \pm 3.4 \times 10^{+38}$ | present; decimal value restated without working |
| 21 | The same seven points for double (0000...00, 1111...11, $-1022$, $+1023$, $2.2 \times 10^{-308}$, $1.8 \times 10^{+308}$) | explained, same remarks |
| 22 | Relative precision | explained |
| 22 | All fraction bits are significant | explained (reason given) |
| 22 | Single: approx $2^{-23}$ | explained, hedge kept ("about") |
| 22 | $23 \times \log_{10} 2 \approx 23 \times 0.3 \approx 6$ decimal digits | explained (derivation labelled as an addition) |
| 22 | Double: approx $2^{-52}$ | explained |
| 22 | $52 \times \log_{10} 2 \approx 52 \times 0.3 \approx 16$ decimal digits | explained ("rounds this up") |
| 23 | Represent $-0.75$ | explained |
| 23 | $-0.75 = (-1)^1 \times 1.1_2 \times 2^{-1}$ | explained (steps 2 and 3) |
| 23 | S = 1 | explained |
| 23 | Fraction = $1000\ldots00_2$ | explained |
| 23 | Exponent = $-1$ + Bias | explained |
| 23 | Single: $-1 + 127 = 126 = 01111110_2$ | explained |
| 23 | Double: $-1 + 1023 = 1022 = 01111111110_2$ | explained |
| 23 | Single: 1011111101000...00 | explained (matches) |
| 23 | Double: 1011111111101000...00 | explained (matches) |
| 23 | Colour of each field in the two bit strings | present as spacing; colours not mapped |
| 24 | Used to handle exponent underflow (exponent is too small to represent) | explained |
| 24 | How to fit exponent in representable range? Shift fraction to the right | explained (shown on $2^{-128}$) |
| 24 | Exponent = 000...0, hidden bit is 0 | explained |
| 24 | $x = (-1)^S \times (0 + \text{Fraction}) \times 2^{1 - \text{Bias}}$ | explained |
| 25 | Table header: Single Precision, Double Precision, Object Represented | explained |
| 25 | Row 0, 0: 0 (zero) | explained |
| 25 | Row 0, Non-zero: $\pm$Denormalized number | explained |
| 25 | Row 1-254 / 1-2046, Anything: $\pm$Floating-point number | explained, token mapped |
| 25 | Row 255 / 2047, 0: $\pm$Infinity | explained |
| 25 | Row 255 / 2047, Non-zero: NaN (Not a Number) | explained |
| 25 | NaN: (infinity - infinity), or 0/0 | explained |
| 25 | Denormalized number = $(-1)^{\text{sign}} \times 0.f \times 2^{1 - \text{bias}}$ | explained, token mapped |

Missing: none. Slide markers: one per slide, each on its heading or alone on the line before its content. Correct.

## Numbers that failed recomputation

None. Recomputed and correct: all eleven hex words (`0xBF40 0000`, `0xBFE8 0000 0000 0000`, `0x3FC0 0000`, `0x415A 0000`, `0x402B 4000 0000 0000`, `0x0020 0000`, `0x0000 0001`, `0x3F00 0000`, `0x4000 0000`, `0x7F80 0000`, `0x0080 0000`), the four decodes of Question 2 ($-18.5$, $-0.75 \times 2^{-126} = -3 \times 2^{-128}$, $-\infty$, NaN), every binary form (126, 1022, 127, 130, 1026, 131), the six range values, $2^{-149} \approx 1.4 \times 10^{-45}$, $2^{-1074} \approx 4.9 \times 10^{-324}$, $6.9$, $6.92$, $15.6$, $15.65$, the fraction string lengths (23 bits each), the padding counts (22, 51, 17, 46), $1.703125 \times 8 = 13.625$, $5/32$, $37/2$, $1.11_2 = 1.75$.

Small slips that are not wrong numbers, listed for repair:

- Line 49, 53, 62, 66: a rounded decimal value follows `=` where the slide has $\approx$.
- Line 304: the minus sign is dropped mid-line ("yields $0.11_2 \times 2^{-126}$").
- Line 305: "the top 9 bits are `1 11111111` (`0xFF8`)". `0xFF8` is 12 bits; its top 9 are the ones meant.

Every line of the worked example ($-0.75$) was recomputed and matches Slide 23.

## The checks, by the fail test

| Check | A mistake that would make it fail | Counts? |
| :- | :- | :- |
| Worked example, single | A wrong bit in `0111 1110` (place values would not add to 126), a wrong $e$, a `1` kept in `Fraction` | Yes |
| Worked example, double | Uses "$1023 - 1 = 1022$", the same shortcut as step 6, and never reads the 11 bits | Weak |
| Question 1 (a), (b) | Wrong exponent bits, wrong fraction bits, wrong shift count | Yes |
| Question 2 (a) | Re-encodes $-18.5$ from scratch: any wrong field | Yes |
| Question 2 (b) | Using $-127$ in place of $-126$ | Yes |
| Question 2 (c), (d) | None: the same bits are read a second time | No |
| Range block | No check written | Missing |

The worked example never compares with the bit strings printed on Slide 23, which is the strongest check available (a known value).

## Claim check

| Line | Claim (strong word) | Verdict |
| :-: | :- | :- |
| 7 | "integers cannot hold fractions like $0.75$ or values as large as $6.02 \times 10^{23}$" | Holds ($2^{64} \approx 1.8 \times 10^{19}$) |
| 7 | "three design problems" (count) | Holds: three listed |
| 12 | "every normalized binary number starts with it" | Holds |
| 28 | "the only non-zero digit is `1`, so every normalized significand begins with `1.`" | Holds |
| 29 | "smaller exponents have smaller unsigned bit patterns than larger ones" | Holds; backed by one instance in Question 3 |
| 29 | "hardware can compare two positive normalized numbers using ordinary unsigned integer comparison" | Holds, condition written |
| 31 | "to read any normalized IEEE 754 word" | Holds |
| 42 | "Two exponent bit patterns cannot be used for normalized numbers" | Holds |
| 46 to 66 | "Smallest", "Largest" normalized magnitude | Holds (the next smaller exponent, 0, is reserved) |
| 80 | "no fraction bits are spent on leading zeros"; "**all fraction bits are significant**" | Holds, tied to normalization; line 145 states the denormalized exception |
| 82 | "about $2^{-23}$ ... and $2^{-52}$" | Holds, slide hedge kept |
| 86 | "captures 6 full decimal digits reliably" | Not backed on the page (true) |
| 89 | "loses its last 4 digits in single precision" | Not backed: no $10 - 6 = 4$, and the "approx" of the slide is gone here |
| 93 | "four mechanical steps" (count) | Holds for the card; the example then has seven |
| **95** | "The general procedure handles **any** non-zero normalized decimal number." | **Needs a condition, so wrong as written.** Other side: card step 4, "Drop the leading `1.` and pad the remaining bits on the right with zeros. Use 23 fraction bits". For $0.1$ the remaining bits never end and the card has no rule. The true single-precision pattern, `0x3DCC CCCD`, needs rounding, which this section does not teach. |
| 142 | "every non-zero magnitude smaller than $2^{-126}$ would collapse straight to $0$" | Not backed (a supposition; plausible) |
| 145 | "Each right shift raises the exponent by 1" | Holds (chain at line 151) |
| 156 | "Any pattern with that combination is a **denormalized number**" | Holds (table row 2) |
| 158 | "the largest positive single-precision denormalized number"; "exactly one step of ... $2^{-149}$ below"; "the smallest positive" | Hold |
| 169 | "every 32-bit or 64-bit word maps to one of five kinds of object" | Holds: the five rows cover every exponent and fraction |
| 169 | "With both reserved exponent patterns assigned" | Order stop: the all-ones pattern is assigned only below this sentence |
| 181 | "Normalized numbers always carry a hidden `1.`, so they can never equal zero" | Holds |
| 185 | "two standard examples" (count) | Holds |
| 187 | "places all five single-precision cases ... along one axis" | Two readings; against the note "`NaN`, which does not sit anywhere on the number line". Wording stop, no cap |
| 194 | "Find the boundary where amber meets blue" | **Contradicted by the drawing**: the bands do not touch. The two values named are right. Scored under G, listed for repair |
| 209 | "Three mistakes" (count) | Holds |
| 210 | "Hardware always restores another `1.` for normalized numbers" | Holds |
| 211 | "That cuts every single-precision denormalized value in half"; "Always use $1 - \text{Bias}$" | Hold (for denormalized numbers, as the bullet says) |
| 212 | "reads `Exponent = 255` as infinity or `NaN`" | Holds |
| 308 | Answer states: normalized, denormalized, negative infinity, NaN | Hold against each part's step 3 |
| 318 | "puts every negative normalized actual exponent below every non-negative one in unsigned order" | Holds ($-126$ to $-1$ map to 1 to 126; 0 to 127 map to 127 to 254) |
| 328 | "the leftmost differing bit, which is bit 30" | Holds |
| 331 | "a 32-bit signed comparator treats both words as positive integers" | Holds |

Slide hedges: every $\approx$ and "approx" of Slides 20 to 22 is kept where the slide is reported.

## Repeat scan

| Main idea | Home | Views | Repeats |
| :- | :- | :- | :- |
| Three fields and their widths | Lines 15 to 29, Figure 1 | Plain (idea box), formal (formula box), collection (table at line 70) | None |
| Hidden bit | Line 28 | Plain (idea box), mistake (pitfall 1) | None; lines 182 and 183 are references |
| Biased exponent and why | Line 29 | Plain (idea box), mistake (pitfall 3), practice (Question 3) | None |
| The case $-0.75$ | Worked example, lines 109 to 134 | Shown | **Repeat 1.** The introduction already walks this case in pieces: "`Fraction` starting with `1000...0` means $0.1_2 = 0.5$" (line 28), "$-1 + 127 = 126 = 0111\,1110_2$" (line 29), and the full decode "$(-1)^1 \times (1 + 0.5) \times 2^{126 - 127} = -1.5 \times 2^{-1} = -0.75$" (line 31). The example's Check then prints that chain again word for word (line 130). Keep the worked example; give the introduction a different small case. |
| Range of single and double | Lines 44 to 66 | Collection (table), picture (Figure 2 labels) | None |
| Precision, 6 and 16 digits | Lines 82 to 87 | Formal ($d = n \times \log_{10} 2$) | None; each product is computed twice ("$23 \times 0.3 = 6.9$, or $23 \times 0.30103 = 6.92$"), one would do |
| Encoding procedure | Card at line 97 | Shown ($+1.5$, then $-0.75$), practice (Question 1) | The list "sign, normalized binary, biased exponent, and packed fraction" stands at line 93, in the card and in the Method line; the line 93 copy is an announcement |
| Denormalized numbers, $1 - \text{Bias}$ | Lines 148 to 158 | Plain (idea box), formal (formula box, tied to the example), mistake (pitfall 2), practice (Question 2 b) | None |
| The five kinds of pattern | Table at line 171 | Picture (Figure 2), procedure (decode card) | **Repeat 2.** Within 35 lines the five conditions are written out in full three times: the table, the bullet heads ("**`NaN` (`Exponent = 255` in single or `2047` in double; `Fraction` non-zero).**") and the five branches of the card. Keep the table and the card; let each bullet name its row and give only the role. |

Two repeats: F is at most 8.

## Branch table (path check)

Encoding card:

| Id | Branch | Fired in the text | Fired in a question |
| :- | :- | :- | :- |
| E1 | $S = 0$ | Small case $+1.5$ | Question 1 |
| E2 | $S = 1$ | Worked example | |
| E3 | Magnitude at least 2: shift left, $e = +k$ | | Question 1 ($k = 3$) |
| E4 | Magnitude from 1 to below 2: $e = 0$ | Small case $+1.5$ | |
| E5 | Magnitude below 1: shift right, $e = -k$ | Worked example ($k = 1$) | |
| E6 | Single: bias 127, 8 and 23 bits | Both | Question 1 (a) |
| E7 | Double: bias 1023, 11 and 52 bits | Worked example | Question 1 (b) |

Decoding card:

| Id | Branch | Fired in the text | Fired in a question |
| :- | :- | :- | :- |
| D1 | Exponent 0, Fraction 0: zero | Stated only (`0x0000 0000`, `0x8000 0000`), never decoded | |
| D2 | Exponent 0, Fraction non-zero: denormalized | $+2^{-128}$, built in the encode direction | Question 2 (b) |
| D3 | Exponent 1 to 254: normalized | Inside the Check of the worked example | Question 2 (a) |
| D4 | Exponent 255, Fraction 0: infinity | | Question 2 (c) |
| D5 | Exponent 255, Fraction non-zero: NaN | | Question 2 (d) |

Paths:

| Block | Path, or the argument asked for | New against the rows above |
| :- | :- | :- |
| Small case $+1.5$ | E1, E4, E6 | First row |
| Worked example $-0.75$ | E2, E5, E6, E7 | Sign, shift direction, double |
| Question 1, $+13.625$ | E1, E3, E6, E7 | E3, and an integer part |
| Question 2 | D3, D2, D4, D5 | A procedure with no worked example; four branches |
| Question 3 (conceptual) | Why a two's complement exponent breaks unsigned comparison | The text states the benefit of the bias and never shows the failure |

No solution replays a worked trace. No two rows share a path. D1 is the only branch that is never run.

## Cold read: where I stopped

1. Line 12 (idea box): "every normalized binary number". Normalized is defined 16 lines later.
2. Lines 18 and 22: "exponent biases", "$\text{Bias} = 127$". Bias is defined at line 29.
3. Figure 1: the formula is in the drawing before any field has been explained.
4. Line 28: "its magnitude part, called the **significand**". What is a magnitude part?
5. Line 28: "$0.1_2 = 0.5$". Nothing has said what a digit after the binary point is worth.
6. Line 31: "In our small case with $S = 1$". No earlier sentence chose $S = 1$; and "the equation gives" comes before the equation.
7. Line 49: where does $1.175 \times 10^{-38}$ come from?
8. Line 52: why is $111\ldots11_2$ equal to $1 - 2^{-23}$?
9. Line 95: "non-zero normalized decimal number".
10. Lines 114 to 123: the Method says four steps, the working has seven and puts the fraction before the exponent.
11. Line 124: "4-bit hex nibbles".
12. Line 156: "Because the exponent bits are fixed at zero as a tag, hardware fixes the actual exponent at $1 - \text{Bias}$." Why 1?
13. Line 169: "With both reserved exponent patterns assigned". Only one has been.
14. Line 187 and Figure 2: "all five ... along one axis", then NaN is off the axis; "amber meets blue", and it does not.
15. Line 212: "a normalized number near $-0.75$". It is $-0.75$ itself.

## Redo test

- **Original inputs** ($-0.75$, solution covered, using only the card and the text above it): succeeded. $S = 1$; $0.11_2 = 1.1_2 \times 2^{-1}$; $-1 + 127 = 126$; `1 01111110 1000...0`.
- **Changed inputs, another branch** ($-6.25$, magnitude at least 2): succeeded from the notes alone. $110.01_2 = 1.1001_2 \times 2^{2}$; $2 + 127 = 129 = 1000\,0001_2$; `1 10000001 1001000...0`, `0xC0C8 0000` (matches the script).
- **Changed inputs, decode of a double** (`0xC030 0000 0000 0000`): succeeded with the decode card: $S = 1$, Exponent $= 1027$, $e = 4$, Fraction $= 0$, value $-16$.
- **Changed inputs, a number that is not a short sum of powers of 2** ($+0.1$): the notes do not tell me what to do. There is no method for a binary fraction that cannot be seen by splitting, and no rule for bits beyond the 23rd. This is the case behind the capped claim.
- **Range in decimal for other widths**: the exponent arithmetic can be redone; the step from $2^{e}$ to a power of 10 cannot.

## Delete test: ten sentences by position

| # | Line | Sentence | Loses |
| :-: | :-: | :- | :- |
| 1 | 7 | "Fixed-width 32-bit and 64-bit integers cannot hold fractions like $0.75$ or values as large as $6.02 \times 10^{23}$." | The problem. Keep |
| 2 | 42 | "Knowing the bit widths lets you calculate the smallest and largest magnitudes a normalized floating-point word can hold." | Place. Keep |
| 3 | 68 | "Adding 3 extra exponent bits (from 8 to 11) raises the largest exponent from $+127$ to $+1023$ ..." | A consequence. Keep |
| 4 | 107 | "Now apply the procedure to the lecture's worked example on [Slide 23]." | Nothing but the link; the block has its own title. **Fails** |
| 5 | 142 | "That condition is **exponent underflow**." | A term. Keep |
| 6 | 169 | "These include infinity and **Not a Number (`NaN`)**." | A definition at first use. Keep |
| 7 | 197 | "To decode a 32-bit or 64-bit IEEE 754 pattern by hand, classify its exponent and fraction first, then apply the matching formula." | The plain idea before the card. Keep |
| 8 | 238 | "Drop the leading `1.` from $1.101101_2$, leaving `101101` (6 bits), and pad with $23 - 6 = 17$ trailing zeros" | A step. Keep |
| 9 | 272 | The Method line of Question 2 | The rule. Keep |
| 10 | 304 | Check (b) of Question 2 | A checkpoint. Keep |

One of ten fails.

## Useless prose and repeats that could be cut with no loss

- Line 25: "Here is how each field works:"
- Line 95: "The general procedure handles any non-zero normalized decimal number." (an announcement above a titled card, and the capped claim)
- Line 107: "Now apply the procedure to the lecture's worked example on [Slide 23]." (keep the link in the example's first line)
- Line 179: "Each row serves a specific hardware role:"
- Line 93: "takes four mechanical steps: sign, normalized binary, biased exponent, and packed fraction" (the card and the Method line say it)
- Line 31 against line 130: the same decode chain twice (Repeat 1).
- Lines 181 to 185: the conditions in the bullet heads (Repeat 2).
- Lines 86 and 87: the second product of each pair ("or $23 \times 0.30103 = 6.92$") if the first is kept, or the reverse.
- Line 3 (chapter opener, read in context): "This chapter covers how hardware represents integers ..." is a sentence about the document.

## Thin spots and skipped steps

1. **Powers of 2 to powers of 10.** "$\pm 1.0 \times 2^{-126} = \pm 1.175 \times 10^{-38}$" and five more values have no working. The section owns the tool one page later ($\log_{10} 2 \approx 0.30103$): $126 \times 0.30103 = 37.93$, so $2^{-126} = 10^{-37.93} = 10^{0.07} \times 10^{-38} \approx 1.2 \times 10^{-38}$.
2. **Place values after the binary point.** "$0.1_2 = 0.5$" appears with no sentence saying that the first place is worth $2^{-1}$, the second $2^{-2}$.
3. **A fraction that does not end.** No method for $0.1$ or $0.3$, and no word on what happens to bits past the 23rd, not even "later slides round them".
4. **Hex.** "then group into 4-bit hex nibbles" and "Convert each hex digit to 4 binary bits" with no digit shown (`1011` is `B`).
5. **Why 127.** No reason for the value of the bias (it sits in the middle of 1 to 254, so $e$ runs from $-126$ to $+127$).
6. **Why $1 - \text{Bias}$.** Line 158 shows that $1 - \text{Bias}$ leaves no gap, but the gap that $0 - \text{Bias}$ would leave is shown only in the pitfall, 50 lines later.
7. **"`Fraction` $= 111\ldots11_2 = 1 - 2^{-23}$"**: no reason.
8. **"loses its last 4 digits"**: no $10 - 6 = 4$.
9. **The range block has no check**, and the decode procedure has no worked example and no run of its zero branch.
10. **Several operations per `=`** in the four value lines quoted under B.

## Confusing order and terms used before definition

- "normalized": used in the idea box (line 12), defined at line 28.
- "Bias": used in the caption and note of Figure 1 (lines 18, 22), defined at line 29.
- "normalized value formula": named in the note (line 22), shown at line 33.
- "binary point": used from line 28 on, never defined.
- "nibbles": line 124, never defined. `0x`: line 93, never introduced.
- "two's complement": line 29, no reminder (an earlier part of this unit, not yet written).
- "gradual underflow": only in the term card of "denormalized number", never taught.
- "magnitude part" for the significand against "magnitude" for the whole value.
- `Fraction` is both a bit string ("$\text{Fraction} = 1000\ldots00_2$") and a value ("$\text{Fraction} = 0.5$"). Line 37 maps the two; say it where the field is first described.
- Order: Figure 1 before the field bullets; card order against example order; "With both reserved exponent patterns assigned" before the second is assigned; the three pitfalls stand after the decode card, far from the encoding example in which two of them could be made.

## Figure notes against the drawings

| Figure | Note against drawing | Three parts |
| :- | :- | :- |
| `l7-ieee754-format` | Every statement matches: strips, colours, bit numbers, widths, biases, three tinted boxes | Shows: yes. How to read: yes. One thing to find: no (the single strip is read out, the double strip is left without a prompt) |
| `l7-ieee754-numberline` | Dots at $0$ and $+\infty$, violet NaN box, amber and blue bands, all labels and values match. "where amber meets blue" does not: the bands are apart | Shows: yes. How to read: yes. One thing to find: yes, but the place named does not exist in the drawing |

Both drawings were opened and read (renders in `render/`).

## Quick Revision: IEEE 754 Representation (recap line only)

**Recall:** pass. All seven rows are facts the section taught (widths, bias, both formulas, range, precision, the special patterns). **Correctness:** pass. Every value was recomputed: 1 / 8 / 23, 1 / 11 / 52, 127, 1023, both ranges, $2^{-23}$ and about 6 digits, $2^{-52}$ and about 16 digits, $1 - 1023 = -1022$, 2047. **Links:** pass. Each of the five anchors exists and lands on the subsection that teaches the row.

**Recap verdict: pass.** One note for the teaching section, not the recap: the term card of "denormalized number" says "used for gradual underflow", a term the section never defines.

## Short checklist: the "no" answers

2 (problem before definition: yes, but the idea box uses an undefined term). 3 (no decode case before the decode card). 6 (range block has no Check). 7 (several operations per `=` in four lines). 8 (six decimal values without a source). 12 (checks (c) and (d) cannot fail). 14 (zero branch never run). 17 (two slide tokens unmapped). 18 (terms before definition). 19 (magnitude, `Fraction`). 21 (one sample sentence fails; needed sentences missing). 22 and 23 (two repeats). 24 (line 95). 25 (first note lacks a thing to find; Bias in the note before its definition). 26 (colours against Slide 23; "meets" against the drawing). All others: yes, including 27 (every number correct).

## Top 5 fixes to reach 10

1. **Repair the claim behind the cap, and close the hole it points at.** Cut "The general procedure handles any non-zero normalized decimal number." Title and scope the card for numbers whose binary form ends within 23 (or 52) bits after the leading `1.`. Add one sentence, with $0.1$ as the instance, saying that a longer fraction must be rounded and that the unit's later slides teach how. Add the method for turning a decimal fraction into binary when it cannot be split by eye.
2. **Write every missing operation.** One full conversion of $2^{-126}$ to a power of 10 using $\log_{10} 2$, and the same three hops written for the other five values, with $\approx$ where the value is rounded. One operation per `=` in the four value lines. The place values $2^{-1}$, $2^{-2}$ before "$0.1_2 = 0.5$". The reason for $1 - 2^{-23}$. Each hex digit beside its four bits the first time. A check for the range block.
3. **Fix the two figures.** Redraw the number line with the amber and blue bands touching, or rewrite the note to match the gap; change the lead sentence so NaN is not "along one axis". Move Figure 1 below the field bullets (or define Bias first and drop the formula row), end its note with something to find on the double strip, and either use Slide 23's colours (sign blue, exponent green, fraction red) or map the two schemes in one sentence.
4. **Give decoding its worked example and make the two procedures consistent.** Before the decode card, decode one normalized word and one zero word in numbers, in Recipe N form. Give the encode card and the $-0.75$ example the same step order and the same count of steps. Move each pitfall next to the example it speaks of. Retitle Question 3 so it does not give the result. Replace checks (c) and (d) of Question 2 with tests that can fail, and compare the worked example with Slide 23's printed strings.
5. **Define every term at first use and remove the two repeats.** Define normalized, Bias, binary point, nibble, `0x`, and "gradual underflow" (or drop it from the card); give the reminder for two's complement; stop calling the significand a "magnitude part"; map the slide's "Smallest value" and "Largest value". Use a small case other than $-0.75$ in the introduction so the worked example and its check are not a second pass. Let the five bullets under the table name their row and give only the role. Cut the announcements at lines 25, 93, 107 and 179.
