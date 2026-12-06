# Judge report: part3-r2, version A, section "IEEE 754 Floating-Point Representation"

File scored: `A/part3.md`, the `##` section at lines 5 to 411 with its six `###` subsections, three questions and two figures. The chapter opener (lines 1 to 3) was read with it. The Quick Revision section (lines 413 to 459) gets only its recap line, near the end.

Read first: the model explanation (README and four screenshots), `RUBRIC.md` v3, `EXPLANATION_SPEC.md` v3, `ASSIGNMENT.md`, `sources/SLIDES.md`, and the slide images L7-19 to L7-25 (opened as pictures; the formulas on L7-19 and L7-24 and the table on L7-25 are pictures). Both drawings were opened: rendered from `A/diagrams/*.svg` with Quick Look into `render/l7-ieee754-format.svg.png` and `render/l7-ieee754-numberline.svg.png`. Criterion G is scored on the drawings themselves. Nothing was installed. No conflicts between sources are listed in `ASSIGNMENT.md`.

## Verdict

**Not a pass. Section score 8.1 before caps and 8.1 after caps (no cap applies). Lowest criterion: F at 7.**

| Criterion | Score | Limit applied |
| :- | :-: | :- |
| A. Idea before formalism | 8 | none |
| B. Worked numbers complete | 8 | none |
| C. Reasons, and questions that teach something new | 8 | at most 8: an exit of the encoding steps card is never fired with numbers |
| D. Source points explained | 9 | none |
| E. Language | 8 | none (two clear uses before definition, not three) |
| F. Prose economy, both ways | 7 | at most 7: the repeat scan finds three repeats |
| G. Figures walk with the text | 9 | none |

Average: (8 + 8 + 8 + 9 + 8 + 7 + 9) / 7 = 57 / 7 = 8.14, so 8.1.

Caps tested: wrong number, wrong step order or wrong fact (none found, see the two closest calls under "Claim check"); missing source point (none); criterion B at 4 or below (no); redo test failed with the original inputs (no, it succeeded); any criterion at 6 or below (no). No cap applies.

What blocks the pass: the score is below 9.0, and F is below 8. Every number in the section is right, every slide point of L7-19 to L7-25 is present and explained, and both figure notes match their drawings. The section loses its marks on three things: the encoding procedure is never run on a fraction that needs repeated doubling or rounding, three ideas are told twice, and several passages are denser than the student's model.

## Scores with evidence

### A. Idea before formalism: 8

Evidence for the high side: the section opens with the problem and a small case before any field or formula. "Fixed-width 32-bit and 64-bit integers cannot hold fractions like $0.75$ or huge values like $6.02 \times 10^{23}$." Then "Take the number $2.5$", which is carried through all three fields, recombined, and only then followed by the formula box. The denormalized subsection is a full Recipe C: problem ("Now suppose a calculation produces $+2^{-128}$ in single precision"), idea box, small case, mechanism, formula last and tied to the case, then the pitfall. The decoding steps card follows its worked example ("To see decoding in action before writing the general steps").

Evidence for the slips:

- Relative Precision has no small concrete case. It goes from "Changing the rightmost bit ... shifts the significand by $2^{-23}$" to the general rule with $n$ and $d$: "Setting $10^{-d} = 2^{-n}$ and taking $\log_{10}$ of both sides gives $d = n \times \log_{10} 2$". No pair of neighbouring numbers is ever shown.
- In the range subsection the general rule comes before its first use in numbers: "To turn a power of $2$, written $2^m$ for an integer $m$, into a decimal power of $10$, use $2^m = 10^{m \times \log_{10} 2}$".
- Repeated doubling is given as a general rule first ("Multiply the fraction by $2$ and record the integer digit"), and its only run is the case that never ends ($0.1$). The reader never sees it stop.
- The smallest full encoding before the steps card ($+1.5$) is packed inside the paragraph about hexadecimal notation, as an example of hex, not as the first encoding.
- In the encoding table subsection the table arrives before the need for infinity and `NaN` is stated (the need comes in the bullets after the table).

Smallest change: give Relative Precision one concrete pair (see fix 3), run repeated doubling once on a fraction that ends before the $0.1$ case, and put the $+1.5$ encoding in its own short lines before the card.

### B. Worked numbers are complete: 8

Evidence for the high side: the worked example and all three solutions carry **Given.**, **Find.**, **Method.**, working, **Check.** and **Answer.** Hops are single: "`1011` $= 8 + 2 + 1 = 11 =$ `B`", "$2^{-3} + 2^{-5} = 1/8 + 1/32 = 4/32 + 1/32 = 5/32$", "$-(37/32) \times 16 = -37/2 = \mathbf{-18.5}$". Repeated work is written every time (four range endpoints, each with its own conversion). The checks take another route: the range check multiplies smallest by largest and expects $4$; the encoding check decodes the packed words by place values; the decoding checks re-encode.

Evidence for the gaps:

- Numbers with no visible source. "$\pm 10^{0.0702} \times 10^{-38} \approx \pm 1.175 \times 10^{-38}$": the text never says how $10^{0.0702}$ becomes $1.175$ (a calculator step, in six places). "$127 = 0111\,1111_2$" is used three times and never explained (seven ones, because $127 = 2^7 - 1$).
- The first regrouping the reader sees skips its hop. For $+1.5$: "Packing the bits gives `0011 1111 1100 0000 ...`", with no `0 01111111 1000...` before it. The worked example later shows the hop properly.
- A check that cannot fail. Decoding example, part (b): "Flipping only bit 31 (`0x8000 0000`) of $+0$ (`0x0000 0000`) leaves all 31 lower bits zero, confirming $-0$." No slip in the working would make this fail; it restates the answer.
- The redo test with a fraction that does not end stops at the last step (see "Redo test").

Smallest change: add "on a calculator" (or a two-line table of the six values) to the conversion rule, one sentence for $127$, the missing regroup hop, and a part (b) whose check can fail.

### C. Reasons at every step, and questions that teach something new: 8 (limit: at most 8)

Evidence for the high side: steps carry their reason ("Because $0.75 < 1$, shift the binary point $1$ place right past the first `1`"; "Because $1 \le 131 \le 254$, this is a **normalized number**"). Question 1 changes sign, shift direction and adds an integer part. Question 2 fires three decode branches that no worked example fired (denormalized, infinity, `NaN`). Question 3 has the full conceptual form with a real common wrong answer ("as long as the comparator treats the 32-bit word as a signed integer"), which is then refuted with the same two words.

Evidence for the limit and the slips:

- The encoding card names an exit that nothing fires: "Longer fractions follow the same steps, then round at bit 23 or 52." No worked example, question or small case reaches bit 23. The exit of repeated doubling ("stop when the remainder hits $0$") is never fired either: every conversion in the section is done by eye with powers of $2$. Rubric limit: C is at most 8.
- Branch "Magnitude at least $1$ and strictly less than $2$" is fired only by the one-sentence $+1.5$ case in prose.
- Question 3 is partly answered by the text. Pitfall 2 already shows "Storing $e = -1$ directly as 8-bit two's complement `1111 1111` puts `255` in `Exponent`", and step 2 of the solution uses the same case: "$e = -1$ becomes `1111 1111`, which is $255$ as an unsigned integer". The comparison argument itself is new, so this is not a replay, but the case is not fresh.

Smallest change: one question (or a second worked example) that needs repeated doubling to its end and one that runs past bit 23 (fix 1), and a Question 3 pair with exponents the pitfall did not use (for example $+0.25$ and $+4.0$).

### D. Source points are explained, not restated: 9

Evidence: every point of L7-19 to L7-25 is in a recipe part with a reason or an instance (list below). Slide wording is given after the plain statement and in bold: "As Slide 22 states, **all fraction bits are significant**", "the **exponent is too small to represent**". Notation changes are mapped once: "Slide 20 and Slide 21 call these endpoints **Smallest value** and **Largest value**. We call them normalized magnitudes here because both signs $\pm$ exist"; "(Slide 25 labels this row **$\pm$Floating-point number**)"; "Slide 25 writes this as $(-1)^{\text{sign}} \times 0.f \times 2^{1 - \text{bias}}$, where $f$ is shorthand for `Fraction`". The slide hedges are kept ("significand ... $\approx 2.0$", "**approx 6 decimal digits of precision**"). Nine additions are labelled as additions. The picture table of L7-25 is given as a Markdown table, cell for cell.

Why not 10: the encoding-table bullets for the denormalized and normalized rows are one-clause glosses, and the highlighted row of the slide table (the dark band on the 1-254 row) is not mentioned as the slide's own emphasis. The slide's rounding of $6.9$ down to $6$ and $15.6$ up to $16$ is described but not called what it is: the slide rounds in two different directions.

Smallest change: one clause, "the slide rounds $6.9$ down and $15.6$ up; remember the slide's 6 and 16".

### E. Language a first-time reader can follow: 8

Evidence for the high side: most terms are defined in the sentence that first uses them (binary point, normalized, significand, actual exponent, hidden bit, Bias, nibble, exponent underflow, gradual underflow, `NaN`). The double use of `Fraction` is declared once: "In these notes, `Fraction` names both those stored bits and the binary value $0.\text{bits}_2$ they stand for." Turn markers exist: "Here is the catch:", "Now suppose", "Watch how".

Evidence for the stops (each is listed again under "Cold read"):

- A dense bullet. The **Biased Exponent** bullet holds nine sentences: the definition, both formats, the $2.5$ instance and the reason.
- A sentence of about 40 words with a bracket: "For example, take $+1.5$ in single precision: $S = 0$, $1.5 = 1 + 0.5 = 1.1_2 \times 2^0$ ($e = 0$), $\text{Exponent} = 0 + 127 = 127 = 0111\,1111_2$, and $\text{Fraction} = 1000\ldots 00_2$."
- Uses before definition: "non-number" and the meaning of `Exponent = 255` in pitfall 2 (defined 40 lines later, as `NaN`); "shifted exponent" in the idea box, one sentence before the offset is explained; "$1$ to $254$" in the bias bullet, before the reserved patterns are introduced; "hex" as a short form in the steps card, never introduced as short for hexadecimal; "$S \in \{0, 1\}$" with an unexplained sign. Two are clear cases (non-number, $1$ to $254$), the others are soft, so the limit for three or more is not applied.
- Three wordings with two readings (repair, no cap; see "Claim check"): "whose binary fraction ends within 23 or 52 bits", "sits at the midpoint of $1$ to $254$", "The largest negative finite single-precision word".
- Two names for one thing: "non-number" and `NaN`; "shifted exponent", "Biased Exponent", "biased `Exponent`" and "stored **Exponent** field".
- Tone is stiffer than the student's model: "Each row solves a distinct hardware need", "Hardware reports overflow cleanly instead of wrapping to a wrong finite value".

Smallest change: split the bias bullet and the $+1.5$ sentence, replace "non-number" by "one of the special values of the table below", and repair the three wordings.

### F. Prose economy, both ways: 7 (limit: at most 7)

Evidence: the repeat scan finds three repeats (below), one sentence of the sample of ten fails the delete test and one half fails, and four places lack scaffolding the reader needs. Sentence by sentence there is little useless prose, which is why this is 7 and not lower.

Smallest change: fix 4 (the repeats and the two announcements) and fixes 1 and 3 (the thin spots).

### G. Figures walk with the text: 9

Evidence: both figures have an introducing sentence and a three-part note with one thing to find. "Now read the double-precision strip yourself: locate the bit index of $S$, the bit range and bias of `Exponent`, and the bit range of `Fraction`." "Find the vertical line where amber meets blue: the largest denormalized value, $(1 - 2^{-23}) \times 2^{-126}$, sits immediately left of the smallest normalized value, $1.0 \times 2^{-126}$." Both notes match their drawings (checked below). Text, table, figure and widget use the same names (`Exponent`, `Fraction`, hidden bit, Denormalized, Normalized). The widget has one line inside its block and the prose above does not say it again.

Why not 10: the format figure sits about 20 lines after the layout it draws is built. The three field bullets give "Bit 31 in single precision, or bit 63 in double precision" and the widths, the $2.5$ case is recombined, the formula box follows, and only then the figure. No line reads a value off the figure before it is shown, so the limit is not applied, but the bit ranges of `Exponent` and `Fraction` (30 to 23, 22 to 0) exist only in the drawing and the reader needs them while reading the bullets.

Smallest change: move the figure to just after "Each word is split into three fields", or keep it and add the two bit ranges to the bullets.

## Source points (L7-19 to L7-25)

| # | Slide | Point | Verdict |
| :-: | :- | :- | :- |
| 1 | L7-19 | Field strip: S, Exponent, Fraction; single 8 and 23 bits, double 11 and 52 bits | explained (bullets, figure, reason for each field) |
| 2 | L7-19 | $x = (-1)^S \times (1 + \text{Fraction}) \times 2^{(\text{Exponent} - \text{Bias})}$ (picture) | explained (formula box after the $2.5$ case, every symbol named) |
| 3 | L7-19 | S: sign bit ($0$: non-negative, $1$: negative) | explained (with the reason for a separate bit) |
| 4 | L7-19 | Normalize significand: $1.0 \le$ \|significand\| $< 2.0$ | explained (from $2.5 = 1.01_2 \times 2^1$) |
| 5 | L7-19 | Significand is Fraction with the "1." restored | explained (hidden bit, with $0.25$ to $1.25$) |
| 6 | L7-19 | Exponent: actual exponent + Bias | explained (reason: unsigned compare; instance $1 + 127 = 128$) |
| 7 | L7-19 | Single: Bias = 127; Double: Bias = 1023 | explained ($2^7 - 1$, $2^{10} - 1$) |
| 8 | L7-20 | Exponents 00000000 and 11111111 are reserved | explained |
| 9 | L7-20 | Smallest value: Exponent 00000001, $1 - 127 = -126$, Fraction 000...00, significand $1.0$, $\pm 1.0 \times 2^{-126} \approx \pm 1.2 \times 10^{-38}$ | explained (with the decimal conversion) |
| 10 | L7-20 | Largest value: Exponent 11111110, $254 - 127 = +127$, Fraction 111...11, significand $\approx 2.0$, $\pm 2.0 \times 2^{+127} \approx \pm 3.4 \times 10^{+38}$ | explained (hedge kept; $1 - 2^{-23}$ derived) |
| 11 | L7-21 | Exponents 0000...00 and 1111...11 are reserved | explained |
| 12 | L7-21 | Smallest value: 00000000001, $1 - 1023 = -1022$, $\pm 1.0 \times 2^{-1022} \approx \pm 2.2 \times 10^{-308}$ | explained |
| 13 | L7-21 | Largest value: 11111111110, $2046 - 1023 = +1023$, $\pm 2.0 \times 2^{+1023} \approx \pm 1.8 \times 10^{+308}$ | explained |
| 14 | L7-22 | Relative precision; all fraction bits are significant | explained (reason: no bits spent on leading zeros) |
| 15 | L7-22 | Single: approx $2^{-23}$; $23 \times \log_{10} 2 \approx 23 \times 0.3 \approx 6$ decimal digits | explained (derivation of the formula; $6.9$ shown) |
| 16 | L7-22 | Double: approx $2^{-52}$; $52 \times 0.3 \approx 16$ decimal digits | explained ($15.6$, "the slide rounds this up") |
| 17 | L7-23 | Represent $-0.75$; $-0.75 = (-1)^1 \times 1.1_2 \times 2^{-1}$ | explained (worked example, step 2) |
| 18 | L7-23 | $S = 1$; Fraction $= 1000...00_2$; Exponent $= -1 +$ Bias | explained (steps 1, 3, 4) |
| 19 | L7-23 | Single: $-1 + 127 = 126 = 01111110_2$; Double: $-1 + 1023 = 1022 = 01111111110_2$ | explained |
| 20 | L7-23 | Single: 1011111101000...00; Double: 1011111111101000...00 (colour coded) | explained (quoted in the check; the colours are carried into the figure) |
| 21 | L7-24 | Used to handle exponent underflow (exponent is too small to represent) | explained ($+2^{-128}$) |
| 22 | L7-24 | How to fit exponent in representable range? Shift fraction to the right | explained (idea box, then the three-term chain) |
| 23 | L7-24 | Exponent = 000...0, so hidden bit is 0 | explained |
| 24 | L7-24 | $x = (-1)^S \times (0 + \text{Fraction}) \times 2^{1 - \text{Bias}}$ (picture) | explained (formula box, tied to $+2^{-128}$; reason for $1 - \text{Bias}$) |
| 25 | L7-25 | Encoding table, five rows, both formats (picture) | explained (Markdown table, one bullet per row) |
| 26 | L7-25 | NaN: (infinity - infinity), or 0/0 | explained |
| 27 | L7-25 | Denormalized number $= (-1)^{\text{sign}} * 0.f * 2^{1 - \text{bias}}$ | explained (mapped to the formula box) |

Missing: none. Restated: none. Slides outside L7-19 to L7-25 are not judged.

## Recomputed numbers

Every number of the section was recomputed by script (Python `struct` for the bit patterns, direct arithmetic for the rest). **No number failed.**

| Item | Notes | Recomputed |
| :- | :- | :- |
| $2.5$ fields | Exponent $128 = 1000\,0000_2$, Fraction `0100...00` | `0x4020 0000`: agrees |
| $+1.5$ | `0x3FC0 0000` | agrees |
| $-0.75$ | `0xBF40 0000`, `0xBFE8 0000 0000 0000`; 22 and 51 zeros; twelve zero nibbles | agrees |
| $+13.625$ | `0x415A 0000`, `0x402B 4000 0000 0000`; 17 and 46 zeros; eleven zero nibbles; $1.703125 \times 8$ | agrees |
| `0x40A0 0000`, `0x8000 0000` | $+5.0$, $-0$ | agrees |
| `0xC194 0000` | $-18.5$ ($5/32$, $37/32$) | agrees |
| `0x8060 0000` | $-0.75 \times 2^{-126} = -3 \times 2^{-128}$ | agrees |
| `0xFF80 0000`, `0x7FC0 0001` | $-\infty$, `NaN` | agrees |
| $+2^{-128}$ | `0x0020 0000`, $0.25 \times 2^{-126}$ | agrees |
| Hex checks | `0xFF7F FFFF + 1 = 0xFF80 0000`; `0x7FC0 0001 - 0x7F80 0000 = 0x0040 0001` | agrees |
| Question 3 words | `0x7F80 0000`, `0x0080 0000`, `0x3F00 0000`, `0x4000 0000` | agrees |
| $-126 \times 0.30103$ | $-37.9298$; $10^{0.0702} \approx 1.175$ | $-37.92978$; $1.1754$ |
| $128 \times 0.30103$ | $38.5318$; $10^{0.5318} \approx 3.403$ | $38.53184$; $3.4025$ |
| $-1022 \times 0.30103$ | $-307.6527$; $10^{0.3473} \approx 2.225$ | $-307.65266$; $2.2248$ |
| $1024 \times 0.30103$ | $308.2547$; $10^{0.2547} \approx 1.798$ | $308.25472$; $1.7976$ |
| $-149 \times 0.30103$ | $-44.8535$; $1.4 \times 10^{-45}$ | $-44.85347$; $1.4012$ |
| $-1074 \times 0.30103$ | $-323.3062$; $4.9 \times 10^{-324}$ | $-323.30622$; $4.9408$ |
| Range check | $1.175 \times 3.403 \approx 4.00$; $2.225 \times 1.798 \approx 4.00$ | $3.9985$; $4.0006$ |
| Precision | $23 \times 0.3 = 6.9$; $52 \times 0.3 = 15.6$ | agrees ($6.92$ and $15.65$ with $0.30103$) |
| $0.1$ by doubling | `0.0001100110011...` | agrees |
| Gap argument | largest denormalized is $2^{-149}$ below $2^{-126}$ | agrees exactly |
| Place-value sums | $126$, $1022$ | agrees |

Every line of the $-0.75$ worked example and of Question 1 was recomputed as well. Every decimal endpoint agrees with the slide's printed value.

Fail test of each **Check.**:

| Check | A mistake that makes it fail | Counts |
| :- | :- | :-: |
| Range, product equals $4$ | using $0 - 127$ for the smallest exponent gives a product of $2$ | yes |
| $-0.75$, decode by place values | leaving the leading `1` in `Fraction` decodes to $-0.875$ | yes |
| $-0.75$, compare with Slide 23 | any wrong bit | yes, but it is a second check of a one-phase example |
| Decode example (a), re-encode | a wrong exponent gives another hex word | yes |
| Decode example (b) | none: it restates the answer | no |
| Question 1 (a) and (b), decode | a wrong pad or nibble gives another value | yes |
| Question 2 (a), re-encode | yes | yes |
| Question 2 (b), shift back | using $-127$ gives `Fraction` `0110...` | yes |
| Question 2 (c), boundary add | a wrong field cut would not sit next to the largest finite word | yes |
| Question 2 (d), boundary subtract | yes, but it uses hex subtraction, which the notes never teach | yes |

## Reach of the procedures against the general claims

This is the check asked for by name. The procedures were listed by what they can actually process, then each general claim was held against that reach.

**The encoding steps card** (steps 1 to 5). Its real reach: a non-zero number whose normalized form $1.\text{fraction}_2 \times 2^e$ has $e$ in $-126$ to $+127$ (or $-1022$ to $+1023$) and at most 23 (or 52) bits after the leading `1.`. Outside that reach: zero; an exponent below the range (handled in the denormalized subsection by $+2^{-128}$); an exponent above the range (only named: "Signals overflow past the largest finite magnitude"); more than 23 or 52 bits after the `1.` (only named: "then round at bit 23 or 52").

| Claim | Against the reach | Verdict |
| :- | :- | :- |
| "This procedure covers non-zero decimal numbers whose normalized exponent fits in the normalized range and whose binary fraction ends within 23 or 52 bits." | True when "binary fraction" means the bits after the leading `1.` of the normalized form, as step 2 of the card writes it ("$1.\text{fraction}_2 \times 2^e$"). False when it means the digits after the binary point of the number, which is how the paragraph just above uses the words ("binary fraction conversion", "$0.1_{10} = 0.0001100110011\ldots_2$"). Counter case: $16\,777\,217 = 2^{24} + 1$ is non-zero, has $e = 24$, and has no digits after its binary point, yet its normalized form has 24 bits after the `1.`, so step 4 cannot "pad". Hardware stores $16\,777\,216$. | Two natural readings, one true and one false: a wording stop under E, listed for repair, no cap. This is the closest call of the report. |
| "`Fraction` holds only 23 bits in single precision or 52 in double precision. Any longer binary fraction must be rounded" | Same two readings. Counter case under the paragraph's own use of the words: $2^{-30}$ has 30 digits after the binary point and is stored exactly (`0x3080 0000`, `Fraction` all zeros). | Needs its condition ("after normalizing, counted from the leading `1.`"). Wording stop under E, no cap. |
| "Longer fractions follow the same steps, then round at bit 23 or 52." | The section never says how to round, so the steps cannot be finished for such a number (see the redo test). Rounding up can also carry into the exponent, which "the same steps, then round" leaves out. | A pointer to slides outside the range (46 to 49): wording stop, no cap. Thin spot under F and unfired exit under C. |
| Card title: "Encoding a finite binary fraction in IEEE 754" | Matches the card's reach under the true reading. | holds |
| Step 2: three cases by magnitude (at least $2$; at least $1$ and strictly less than $2$; strictly less than $1$) | Covers every non-zero magnitude once. | holds |

**The decoding steps card.** Its five cases ($0$ with zero fraction; $0$ with non-zero fraction; $1$ to $254$ or $1$ to $2046$; $255$ or $2047$ with zero fraction; $255$ or $2047$ with non-zero fraction) cover every 32-bit and 64-bit pattern exactly once. The claim "completing a five-row map for every 32-bit or 64-bit word" holds.

**The decimal conversion rule** ($2^m = 10^{m \times 0.30103}$). Used six times with negative and positive $m$; the split "$-37.9298 = 0.0702 - 38$" covers the negative case. Holds.

**Repeated doubling.** The rule is complete, but its one run ($0.1$) never reaches its stop condition, and no number in the section is ever converted with it.

## Claim check

| Sentence (strong word in it) | Verdict |
| :- | :- |
| "Fixed-width 32-bit and 64-bit integers cannot hold fractions like $0.75$ or huge values like $6.02 \times 10^{23}$." | holds ($2^{64} \approx 1.8 \times 10^{19}$) |
| "Drop the leading `1.` because every normalized binary number starts with it." | holds |
| "In binary, the only non-zero digit is `1`, so every normalized significand begins with `1.`" | holds |
| "Storing the sign in its own bit lets positive and negative numbers share the exact same magnitude range." | holds |
| "$\text{Bias} = 2^{7} - 1 = 127$, which sits at the midpoint of $1$ to $254$ so negative and positive exponents split nearly evenly." | needs a word: the midpoint of $1$ and $254$ is $127.5$. The same sentence says "nearly evenly", and the section's table gives $-126$ to $+127$ (126 negative exponents, 127 positive), so the loose reading is the natural one. Wording stop, no cap. Repair: "just below the middle of $1$ to $254$". Also "$1$ to $254$" has no source yet at this line. |
| "That lets hardware compare two positive normalized numbers as ordinary unsigned integers" | holds; Question 3 backs it for one pair |
| "In general, any normalized IEEE 754 word evaluates through one formula." | holds |
| "Two exponent patterns are reserved for special values such as zero and infinity: all zeros and all ones." | holds (L7-20) |
| "Both products hit $4.00$, confirming both the powers of $10$ and the leading decimal digits." | holds for the two values used; "confirming" is a little strong, since two errors that cancel would pass |
| "no fraction bits are spent on leading zeros" and "**all fraction bits are significant**" | holds for normalized numbers; consistent with "at the cost of fewer significant fraction bits" later |
| "That captures 6 full decimal digits reliably and falls just short of 7." | holds |
| "(using the closer value $0.30103$ gives the same rounded counts)" | holds: $6.92$ and $15.65$ give the slide's 6 and 16 in the same way |
| "many ordinary decimal fractions never hit $0$ in binary" and "goes on forever" | backed by the repeat at the fifth doubling |
| "Any longer binary fraction must be rounded" | needs a condition (see the reach table) |
| Steps card lead: "This procedure covers ..." | two readings (see the reach table) |
| Pitfall: "Hardware always restores another `1.` for normalized numbers" | holds, condition written |
| Pitfall: "A decoder reads `Exponent = 255` as infinity or a non-number, instead of $-0.75$." | holds (for this word it is `NaN`, since `Fraction` is non-zero); uses the table before it is shown |
| Count: "Two encoding mistakes to avoid" | two, both mistakes |
| "Without another encoding, every non-zero magnitude below $2^{-126}$ would jump straight to $0$" | true, backed by nothing on the page: thin spot |
| "Each right shift raises the exponent by 1" | holds (the chain $2^{-128}$, $2^{-127}$, $2^{-126}$) |
| "Any pattern with that combination is a **denormalized number**." | holds (L7-25) |
| "so values shrink in equal steps down to zero" | holds: steps of $2^{-149}$ |
| "Always use $1 - \text{Bias}$ for denormalized numbers." | holds |
| "Normalized numbers always carry a hidden `1.`, so they can never equal zero." | holds |
| Count: "a five-row map", "the four non-negative numerical regions" | five rows; zero, denormalized, normalized, infinity: four |
| "Hardware reports overflow cleanly instead of wrapping to a wrong finite value." | true, not backed on the page |
| "The largest negative finite single-precision word is `0xFF7F FFFF`" | two readings: "largest negative" also means closest to zero. Wording stop. Repair: "the most negative finite word". |
| Question 3 Answer: "adding $127$ puts every negative actual exponent of a normalized number below every non-negative one in unsigned order" | holds: $-126$ to $-1$ map to $1$ to $126$, $0$ to $+127$ map to $127$ to $254$ |
| Question 3: "which is bit 30 (the sign bit of the two's complement exponent)" | holds |
| Answers held against their last lines: $-0.75$ words, $+13.625$ words, the four categories of Question 2 | all hold |
| Slide hedges: "significand $\approx 2.0$", "approx $2^{-23}$", "approx 6 decimal digits" | all kept ("about $2^{-23}$", the bold quotes) |

Contradictions between two sentences of the section: none found. Wrong facts: none found.

## Repeat scan

| Idea | Home | Other places | Mark |
| :- | :- | :- | :- |
| Field widths and bias values | field bullets (lines 19 to 21) | figure labels (figure view); formula box note; range table rows 1 and 2; Given of each example (allowed) | **Repeat 1**: the range table rows "Sign / Exponent / Fraction bits" and "Bias" are a second collection of facts the bullets and the figure already collected. Keep the three rows that are new (field range, $e$ range, magnitude range). |
| Hidden bit | `Fraction` bullet | idea box (plain view), pitfall 1 (mistake view), zero bullet (new consequence) | views, no repeat |
| Normalized formula | formula box | $2.5$ recombination (shown view), figure, decoding card (procedure needs it) | views and one reference |
| The $2.5$ case | lines 9 to 27 | none | "Significand: $1 + 0.25 = 1.25$" is computed in the bullet and again in the recombination: step and collection, allowed |
| Range endpoints | the four computed items | summary table (the one collection), check, figure labels | allowed |
| Why a bias and not two's complement | bias bullet | pitfall 2 (mistake view), Question 3 (practice view) | views; but both use $e = -1$ and `1111 1111` $= 255$ |
| Encoding $-0.75$ | worked example | check, Answer | **Repeat 2**: two checks in a one-phase example ("First compare directly with Slide 23 ... Second, decode both packed words"). The standard allows one. Keep the decode; fold the slide comparison into one clause of it or of the Answer. |
| Denormalizing $+2^{-128}$ | lines 188 to 196 | formula box (formal view tied to the case), pitfall (mistake view) | views, no repeat |
| $1 - \text{Bias}$, not $0 - \text{Bias}$ | lines 198 to 200 | pitfall (mistake view), figure note (ties the fact to the boundary line) | views, no repeat |
| Signed zero, `0x8000 0000` is $-0$ | zero bullet: "$-0$ when $S = 1$ (`0x8000 0000`, an addition noting signed zero)" | decoding example part (b) decodes `0x8000 0000` to $-0$; its check says it a third time | **Repeat 3**: a case the text has just stated with the same word is walked through as a worked part. Keep the bullet; give part (b) a word the text has not decoded (for example `0x7F80 0000`, which also fires the $+\infty$ side that nothing fires). |
| Encoding-table rows for denormalized and normalized | their own subsections | one-clause bullets under the table | references |

Three repeats, so F is at most 7.

## Branch table and paths

Encoding card and its tools:

| Id | Branch or exit | Fired in the text or a worked example | Fired in a question |
| :- | :- | :- | :- |
| E1a | Sign positive | $2.5$, $+1.5$ (prose) | Question 1 |
| E1b | Sign negative | $-0.75$ worked example | Question 2 check (a) |
| E2a | Magnitude at least $2$: shift left | $2.5$ (one place, not packed) | Question 1 (three places) |
| E2b | Magnitude from $1$ to below $2$: no shift | $+1.5$ (one sentence in prose) | none |
| E2c | Magnitude below $1$: shift right | $-0.75$ (one place) | Question 3 ($+0.5$) |
| E2d | Fraction by powers of $2$ | every case | every case |
| E2e | Fraction by repeated doubling, remainder reaches $0$ | **never** | **never** |
| E2f | Fraction by repeated doubling, remainder repeats | $0.1$, stopped before any encoding | never |
| E3 | Single and double bias | $-0.75$ | Question 1 |
| EX1 | More than 23 or 52 bits: round | **never** | **never** |
| EX2 | Exponent below the range: denormalize | $+2^{-128}$ | Question 2 (b), decode side |
| EX3 | Exponent above the range: infinity | named only | Question 2 (c), decode side |

Decoding card:

| Id | Branch | Worked example | Question |
| :- | :- | :- | :- |
| D1 | Zero | part (b), $-0$ | none ($+0$ only stated) |
| D2 | Denormalized | none ($+2^{-128}$ in the formula box) | Question 2 (b) |
| D3 | Normalized | part (a), $+5.0$ | Question 2 (a), $-18.5$ |
| D4 | Infinity | none | Question 2 (c), $-\infty$ |
| D5 | `NaN` | none | Question 2 (d) |

Paths:

| Block | Path, or the argument asked for | New against the rows above |
| :- | :- | :- |
| $2.5$ small case | E1a, E2a, single, not packed | first row |
| $+1.5$ small case | E1a, E2b, single, packed to hex | no shift, hex |
| $-0.75$ worked example | E1b, E2c, single and double | sign, right shift, double |
| Decoding example | D3, D1 | first decode rows |
| Question 1 ($+13.625$) | E1a, E2a with a four-bit integer part, single and double | integer part, six-bit fraction; same branches as the $2.5$ case, which was never packed |
| Question 2 | D3, D2, D4, D5 | D2, D4, D5 |
| Question 3 (conceptual) | what breaks when the exponent is stored in two's complement | the text states the benefit of the bias and never runs the alternative; the case $e = -1$ is reused from pitfall 2 |

Unfired with numbers: E2e, EX1, and E2b outside one prose sentence. No solution replays a worked trace. Question 2 (a) follows the steps of decoding example (a) with a negative sign; the question as a whole takes new paths, so no limit is applied for it.

## Cold read: where I stopped

1. Line 14, idea box: "shifted exponent" appears before the offset is explained two sentences later. "Shift" is also used for moving the binary point in the paragraph just above.
2. Line 21: "which sits at the midpoint of $1$ to $254$". Where does $1$ to $254$ come from? The reserved patterns are introduced 30 lines later.
3. Line 21 as a whole: nine sentences in one bullet; I lost the thread between the double-precision bias and the reason for a bias.
4. Line 35: "$S \in \{0, 1\}$": the sign $\in$ is not explained.
5. Line 50: "denormalized numbers (coming shortly)": a later term, with enough said to follow the point but no link.
6. Line 54: the conversion rule in symbols before any number is converted.
7. Line 62: how does $10^{0.0702}$ become $1.175$?
8. Line 104: "the relative step": relative to what? The division by the value is never written (it is only in the term card).
9. Line 124: "(repeats from step 2)": the five lines are bullets, not numbered steps.
10. Line 128: the $+1.5$ sentence (about 40 words), and the jump from its fields to "`0011 1111 1100 0000 ...`".
11. Line 128 and line 153: "$127 = 0111\,1111_2$": why?
12. Line 131: "whose binary fraction ends within 23 or 52 bits": the fraction of the number, or the bits after the `1.`?
13. Line 140: "group into hex": short form not introduced.
14. Line 177: "infinity or a non-number": which is it, and why does $255$ mean that? The table is 40 lines later.
15. Line 244: "on a non-linear scale": not explained (the bands are not drawn to scale).
16. Line 258: "Convert the non-zero hex digits: `4` $= 0100$, `0` $= 0000$": the list includes the zero digit.
17. Line 384: "The largest negative finite single-precision word".
18. Line 385: hex subtraction in a check; the notes taught hex digits, not hex arithmetic.

## Redo test

**Original inputs (Question 1, $+13.625$, solution covered).** Sign $0$. $13 = 8 + 4 + 1 = 1101_2$. $0.625$ by repeated doubling: $1.25$ gives `1`, $0.5$ gives `0`, $1.0$ gives `1`, remainder $0$, so $0.101_2$. Shift left three places, $e = +3$. $3 + 127 = 130 = 128 + 2 = 1000\,0010_2$ (by place values, as the worked example's check does). Pad `101101` with 17 zeros, pack, regroup: `0x415A 0000`. Double: $1026 = 1024 + 2$, `0x402B 4000 0000 0000`. Both agree with the solution. **Succeeded from the notes alone.**

**Changed inputs, another rule fires ($-0.15625$, a fraction that needs five doublings and a three-place right shift).** Doubling: $0.3125$ `0`, $0.625$ `0`, $1.25$ `1`, $0.5$ `0`, $1.0$ `1`, so $0.00101_2 = 1.01_2 \times 2^{-3}$. $-3 + 127 = 124 = 64 + 32 + 16 + 8 + 4 = 0111\,1100_2$. Pack `1 01111100 0100...0`, regroup `1011 1110 0010 0000 ...`: `0xBE20 0000`. Correct. **Succeeded.** The notes never show a doubling run that ends, so I had to trust the stop rule unseen.

**Changed inputs, a fraction that does not end ($+0.1$ in single precision).** The notes give the bits: $0.0001100110011\ldots_2$. Shift right four places: $1.100110011\ldots_2 \times 2^{-4}$. $-4 + 127 = 123 = 0111\,1011_2$. The first 23 bits after the `1.` are `1001 1001 1001 1001 1001 100`, and the bits that follow are `1100...`. The card says "then round at bit 23". **Here the notes do not say what to do.** Cutting gives `0x3DCC CCCC`; hardware stores `0x3DCC CCCD`. The section says rounding "is taught later in this lecture on Slides 46 to 49", which are outside the pilot. So for a fraction that does not end, the reader gets the sign, the exponent and 22 certain fraction bits, and cannot fix the last bit. The same gap appears for $+0.3$ (`0x3E99 999A`) and for double precision (`0x3FB9 9999 9999 999A`).

**Changed inputs, decoding (`0x0000 0001`, `0x7F80 0000`).** The card gives $2^{-23} \times 2^{-126} = 2^{-149}$ and $+\infty$. **Succeeded.**

## Delete test on ten sentences, and thin spots

| # | Sentence | What the reader loses |
| :-: | :- | :- |
| 1 | "Binary works the same way around a **binary point**, which is the base-2 equivalent of a decimal point." | a fact: stays |
| 2 | "Single precision uses 8 exponent bits with $\text{Bias} = 2^{7} - 1 = 127$, which sits at the midpoint ..." | a fact and a reason: stays (wording to repair) |
| 3 | "We call them normalized magnitudes here because both signs $\pm$ exist, and denormalized numbers (coming shortly) reach even smaller magnitudes." | the notation map: stays |
| 4 | "Adding 3 extra exponent bits (from 8 to 11) expands the decimal range from $10^{\pm 38}$ to $10^{\pm 308}$." | a consequence: stays |
| 5 | "So a calculation that needs 10 accurate decimal digits loses about $10 - 6 = 4$ digits in single precision and needs double precision instead." | an instance: stays |
| 6 | "Any longer binary fraction must be rounded, which is taught later in this lecture on Slides 46 to 49." | a fact: stays (condition to add) |
| 7 | "First compare directly with Slide 23: it prints `1011111101000...00` for single ..." | a checkpoint: stays, as the one check or as one clause |
| 8 | "Each row solves a distinct hardware need:" | nothing: **fails** |
| 9 | "To see decoding in action before writing the general steps, decode two single-precision words by hand: a normalized word and a zero word." | the first half is about the document; the second half gives the place: **half fails** |
| 10 | Question 2 check (b): "Shift $-0.75 \times 2^{-126}$ back to normalized form ..." | a checkpoint: stays |

Outside the sample, two more announcements: "In general, any normalized IEEE 754 word evaluates through one formula." (above a box with that title) and "Converting a decimal number to IEEE 754 bits uses two small tools (additions beyond the slides): binary fraction conversion and hexadecimal notation."

Thin spots, where a sentence is missing:

1. **A fraction that does not end is never encoded.** The $0.1$ run stops at "which goes on forever", and the card's exit "then round at bit 23 or 52" is named and never followed with numbers.
2. **Repeated doubling is never seen to stop.** No run reaches "stop when the remainder hits $0$".
3. **Relative precision has no pair of numbers.** "So the relative step between adjacent representable numbers is about $2^{-23}$" is a claim with no case: the neighbour of $1.0$ is never written, and the division of the step by the value is never shown.
4. **$10^{0.0702} \approx 1.175$ has no source**, in six places.
5. **"$127 = 0111\,1111_2$" has no reason.**
6. **Overflow to infinity is named and not shown** ("Signals overflow past the largest finite magnitude"): no number is given that is too large.
7. "Without another encoding, every non-zero magnitude below $2^{-126}$ would jump straight to $0$": a "would" with nothing behind it.

## Figure notes against their drawings

**`l7-ieee754-format`.** The drawing has a single-precision strip (bit numbers 31, 30, 23, 22, 0 in grey above; blue $S$, green Exponent, red Fraction; "1 bit", "8 bits (Bias = 127)", "23 bits" below), a double-precision strip (63, 62, 52, 51, 0; "11 bits (Bias = 1023)", "52 bits") and a bottom row "Normalized value:" with three tinted boxes $(-1)^S$, $(1 + \text{Fraction})$, $2^{\text{Exponent} - \text{Bias}}$ in the field colours. Every sentence of the note is true of the drawing: "Grey numbers above each strip give the bit indices, and coloured labels below give field widths and biases", "The three tinted boxes along the bottom trace how each coloured field enters the normalized value formula". The thing to find (bit index of $S$, bit range and bias of `Exponent`, bit range of `Fraction` on the double strip) can be read off: 63; 62 to 52 and 1023; 51 to 0. The sentence before the figure says the colours match Slide 23; they do (blue sign, green exponent, red fraction on the slide). No mismatch.

**`l7-ieee754-numberline`.** The drawing has an axis with an arrow, a violet dot labelled $0$ ("Exponent = 0, Fraction = 0") on the left, an amber band "Denormalized" ("Exponent = 0, Fraction $\neq$ 0, hidden bit = 0"), a blue band "Normalized" ("Exponent = 1 to 254, hidden bit = 1"), a violet dot $+\infty$ ("Exponent = 255, Fraction = 0"), and a violet box "NaN (not on the number line): Exponent = 255, Fraction $\neq$ 0". Under the bands: $2^{-149}$ ($\approx 1.4 \times 10^{-45}$), $(1 - 2^{-23}) \times 2^{-126}$, then right of the boundary line $1.0 \times 2^{-126}$ ($\approx 1.2 \times 10^{-38}$) and $(2 - 2^{-23}) \times 2^{127}$ ($\approx 3.4 \times 10^{38}$). Every sentence of the note is true of the drawing, and the thing to find sits exactly where the note says: the two labels on either side of the line where amber meets blue. All four values agree with the text. One small point: the note says "Violet marks the reserved special values", while the amber band also uses a reserved exponent pattern; "Violet marks zero, infinity and `NaN`" would be exact.

**Widget line** (`:::widget ieee754 preset=l7-23`): "Inspect the bit fields of `-0.75`, then enter `+1.5` and `-6.25` to watch the sign, biased exponent, and fraction bits change while `1.` stays hidden." It says what to try and what to watch, it is inside the block, the prose above does not say it again, and it gives away no question result. Passes. ($+1.5$ is already encoded in the text; $-6.25$ is new.)

## Lists asked for

**Useless prose or repeats that can go without losing explanation:**

- "Each row solves a distinct hardware need:"
- "In general, any normalized IEEE 754 word evaluates through one formula."
- "To see decoding in action before writing the general steps," (keep the rest of the sentence)
- The first two rows of the range table ("Sign / Exponent / Fraction bits", "Bias").
- One of the two checks of the $-0.75$ example ("First compare directly with Slide 23 ...", or fold it into the Answer).
- Decoding example part (b) and its check, as written: "Flipping only bit 31 (`0x8000 0000`) of $+0$ (`0x0000 0000`) leaves all 31 lower bits zero, confirming $-0$." Replace the word decoded.
- In the formula box note, "$\text{Bias}$ is $127$ for single precision or $1023$ for double precision" can become a reference ("the Bias of the format").

**Too thin, or skipping steps:**

- "Longer fractions follow the same steps, then round at bit 23 or 52."
- "So $0.1_{10} = 0.0001100110011\ldots_2$, which goes on forever." (the encoding is never finished)
- "So the relative step between adjacent representable numbers is about $2^{-23}$ in single precision and $2^{-52}$ in double precision."
- "$\pm 10^{0.0702} \times 10^{-38} \approx \pm 1.175 \times 10^{-38}$"
- "Packing the bits gives `0011 1111 1100 0000 ...`"
- "$\text{Exponent} = 0 + 127 = 127 = 0111\,1111_2$"
- "Signals overflow past the largest finite magnitude"

**Confusing order, or terms before their definition:**

- "which sits at the midpoint of $1$ to $254$" (before the reserved patterns)
- "A decoder reads `Exponent = 255` as infinity or a non-number" (before the encoding table)
- "Pack each floating-point word left to right: sign, shifted exponent, then fraction." (before the offset)
- "denormalized numbers (coming shortly)"
- "group into hex"
- The format figure after the bullets and the formula that describe it.
- The encoding table before the reason for infinity and `NaN`.
- The $+1.5$ encoding inside the hexadecimal paragraph.

## Short checklist: the "no" answers

- 3 (small case before the general rule): no for Relative Precision, for the decimal conversion rule and for repeated doubling.
- 8 (every number traceable): no for $10^{0.0702}$ and the five like it, and for $127 = 0111\,1111_2$.
- 12 (every check could fail): no for decoding example part (b).
- 13 (conceptual question asks for an argument the text has not made, on a fresh case): partly; the case $e = -1$, `1111 1111`, $255$ is in pitfall 2.
- 14 (every branch and exit fired): no for the rounding exit and for the end of repeated doubling.
- 18 (every term defined at first use): no for "non-number", "shifted exponent", "hex", $\in$.
- 19 (one name, one thing): no for `NaN` and "non-number".
- 20 (one idea, about 25 words): no for the bias bullet and the $+1.5$ sentence.
- 21 (delete test, no missing sentence): no (one and a half of ten; seven thin spots).
- 22 and 23 (one home, each case once): no (three repeats).
- 24 (strong sentences hold): no for three wordings with two readings; no wrong fact.
- 25 (figure before the first line that reads from it): yes by the letter; the format figure is late.

All other items: yes. Item 27: every number was recomputed and found correct.

## Quick Revision: IEEE 754 Representation (recap line only)

**Pass.** Recall: all seven rows are facts the chapter taught (field widths, bias, normalized formula, normalized range, relative precision with its digit counts, denormalized formula, the special values); nothing new. Correctness: every cloze and number is right ($1 / 8 / 23$, $1 / 11 / 52$, $127$, $1023$, both ranges, $2^{-23}$ with about 6 digits, $2^{-52}$ with about 16 digits, $1 - 1023 = -1022$, maximum `Exponent` $2047$). Links: all five targets exist and land on the subsection that teaches the row (`#l7-ieee754-representation`, `#l7-ieee754-range`, `#l7-ieee754-precision`, `#l7-ieee754-denormalized`, `#l7-ieee754-encoding-table`). The term cards under it were read with the sections that define them: every definition is correct and every "Defined at" anchor exists.

## Top 5 fixes to reach 10

1. **Run the encoding on a fraction that needs doubling, and on one that does not end.** Add one worked case (or replace Question 1 by a question with two parts) so that both unfired exits fire. First a fraction that ends after several doublings, for example $-0.15625$: doubling gives `0`, `0`, `1`, `0`, `1` and stops, $1.01_2 \times 2^{-3}$, `0xBE20 0000`. Then finish $+0.1$ in single precision: $1.1001\,1001\ldots_2 \times 2^{-4}$, `Exponent` $= 123 = 0111\,1011_2$, the 23 bits kept (`1001 1001 1001 1001 1001 100`), the bits left over (`1100...`), the word if the rest is cut (`0x3DCC CCCC`) and the word hardware stores (`0x3DCC CCCD`), with one sentence that the choice between them is the rounding rule of Slides 46 to 49. This lifts the limit on C, closes thin spots 1 and 2, and makes the redo test succeed for a fraction that does not end.
2. **State the reach of the card on the normalized form, and repair the three loose wordings.** Card lead: "This procedure covers a non-zero number whose normalized form $1.\text{fraction}_2 \times 2^e$ has $e$ inside the normalized range and at most 23 bits after the `1.` in single precision, or 52 in double." Line 126: "If more than 23 (or 52) bits follow the leading `1.`, the rest must be rounded." Give the two cases that show why the count starts at the `1.`: $2^{-30}$ is stored exactly, $2^{24} + 1$ is not. Also "just below the middle of $1$ to $254$" (after saying why $0$ and $255$ are set aside, or with a clause that says so), and "the most negative finite word".
3. **Give Relative Precision a concrete pair before the formula.** For example: the number after $1.0$ in single precision is $1 + 2^{-23} \approx 1.000\,000\,12$, so the seventh decimal place is the first that can differ; near $8$ the step is $8 \times 2^{-23}$, eight times larger, and step divided by value is still $2^{-23}$. Then the $n$ and $d$ derivation. Say in one clause that the slide rounds $6.9$ down and $15.6$ up.
4. **Remove the three repeats and the check that cannot fail.** Drop the two duplicate rows of the range table. Keep one check in the $-0.75$ example. Change decoding example part (b) to a word the text has not already decoded (`0x7F80 0000` fires $+\infty$, which nothing fires) with a check that can fail (the largest finite word plus one). Cut "Each row solves a distinct hardware need:" and "In general, any normalized IEEE 754 word evaluates through one formula." Use exponents other than $-1$ in Question 3 (for example $+0.25$ and $+4.0$) so its case is not the one in pitfall 2.
5. **Unpack the dense places and fix the order.** Split the **Biased Exponent** bullet into definition, the two formats, the $2.5$ instance and the reason. Take $+1.5$ out of the hexadecimal paragraph and write it as five short lines with the hop `0 01111111 1000...00` to `0011 1111 1100 0000 ...`, as the smallest case before the card. Add one sentence for $127 = 2^7 - 1 = 0111\,1111_2$ and one that $10^{0.0702}$ is a calculator step. Replace "infinity or a non-number" by words the reader has at that point. Introduce "hex" as the short form once. Move the format figure up to the sentence "Each word is split into three fields", or add the bit ranges 30 to 23 and 22 to 0 (62 to 52 and 51 to 0) to the bullets. Before the encoding table, say in one sentence each what $1.0 / 0.0$ and $0 / 0$ should return, so the need for infinity and `NaN` comes before their rows.
