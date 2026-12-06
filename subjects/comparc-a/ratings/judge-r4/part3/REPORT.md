# Judge report: part3, round 4, version A

Section scored: `## IEEE 754 Floating-Point Representation` in `A/part3.md` (lines 5 to 504, with its five `###` subsections, two worked examples, two steps cards and four questions). The Quick Revision section (lines 506 to 558) gets the recap line only. Line numbers below are lines of `A/part3.md`.

Read: the model explanation (README and four screenshots), `RUBRIC.md`, `EXPLANATION_SPEC.md`, `ASSIGNMENT.md`, `sources/SLIDES.md`, and the slide images L7-18 to L7-25. Both drawings were opened as images (`render/l7-ieee754-format.svg.png`, `render/l7-ieee754-numberline.svg.png`). Every number was recomputed with `render/recompute.py`. `ASSIGNMENT.md` lists no conflicts between sources.

## Verdict

**Not a pass. Score 8.4 before limits and caps, 8.4 after. No cap applies. Lowest criterion: 8 (B, C, E and F).**

Every source point of slides L7-19 to L7-25 is present and explained, and every number is right. What blocks the pass is small and local: a few hops that are not shown (the field slicing in every decode, the source of one number, the reason "half" is `1000...0`), one rounding branch that never runs with numbers, a first question that runs the text's own derivation on other widths, two repeats, and about ten places where the wording made me stop.

| Criterion | Score | Limit applied |
| :- | :-: | :- |
| A. Idea before formalism | 9 | none |
| B. Worked numbers complete | 8 | none |
| C. Reasons, and questions that teach something new | 8 | none (see the branch table) |
| D. Source points explained | 9 | none |
| E. Language | 8 | none (fewer than three terms used before definition) |
| F. Prose economy, both ways | 8 | two repeats: F at most 8 |
| G. Figures walk with the text | 9 | none |
| **Average** | **8.4** | (59 / 7 = 8.43) |

Caps checked: wrong number, step order or fact: none found. Missing source point: none. Working that cannot be followed: none. Redo test failed with the original inputs: no, it succeeded. Criterion at 6 or below: none.

**Quick Revision recap line: pass** (details at the end).

## Criteria, with evidence and the smallest change

**A. Idea before formalism: 9.** The section runs problem, plain idea, small case, mechanism, formula. It opens with "Fixed-width 32-bit and 64-bit integers cannot hold fractions like $0.75$ or huge values like $6.02 \times 10^{23}$" (line 7), builds $2.5 = 10.1_2 = 1.01_2 \times 2^{1}$ before any field is named, and the formula box comes last, after the four-line decode of $2.5$ (lines 37 to 48). The encode card follows its smallest case ($+1.5$, lines 126 to 131), and the denormalized subsection opens on a case ($+2^{-128}$, line 210) before the term. Three order slips keep it from 10:
- Line 33 uses a fact the reader does not have yet: "In single precision, normalized `Exponent` values run from $1$ to $254$ (as the next subsection shows)." The reserved patterns are taught at line 54.
- Line 56 gives the base-10 conversion as a general rule ("$2^m = 10^{m \times \log_{10} 2}$ ... Splitting $m \times 0.30103$ into a positive fraction plus an integer exponent ...") before one number has gone through it.
- Line 183 asks "what happens when more than 23 single-precision bits ... follow the normalized `1.`?" and then turns aside ("Notice first why the count starts at the normalized `1.`") for two bullets before the answer starts at line 187.

Smallest change: move the "why 127" sentence to just after line 54; start line 56 with the $-126$ case in numbers and state the rule after it; put the $2^{-30}$ and $2^{24} + 1$ bullets after the $0.1$ walk, or give them their own lead sentence.

**B. Worked numbers complete: 8.** Both `:::example` blocks and all four solutions carry Given, Find, Method, working, Check and Answer, and nearly every line is one chain with its source, for example "`1011` $= 8 + 2 + 1 = 11 =$ `B`" (line 162) and "$(2 - 2^{-10}) \times 2^{15} = 2^{16} - 2^{5} = 65\,536 - 32 = \mathbf{65\,504}$" (line 353). The redo test succeeded with new inputs. Four things hold it at 8:
- A number with no source, and a hop that does two operations: "The 23-bit `Fraction` equals $5\,033\,165 / 2^{23}$ ... so the decoded value is $(8\,388\,608 + 5\,033\,165) / (8\,388\,608 \times 16) = 13\,421\,773 / 134\,217\,728$" (line 204). Nothing on the page says where $5\,033\,165$ comes from or why the divisor is multiplied by 16, and the whole check is one paragraph with five equations.
- The slicing hop is never shown in a decode. Line 284 ends with the nibbles "`0100 0000 1010 0000 0000 0000 0000 0000`" and line 287 starts with "$\text{Exponent} = 1000\,0001_2$". The eight exponent bits straddle three nibbles (`100` + `0000` + `1`), and the reader has to regroup them alone. The same hop is silent in (b) and in all four parts of the decode question (lines 434 to 438, 448 to 452, 459 to 463, 468 to 472).
- The check of the $-0.75$ example decodes the bit fields only (lines 165 to 169). A wrong hex digit in step 5 (`B`, `F`, `4`, `E`, `8`) would pass it. The comparison with the slide's printed strings sits in the Answer line, not under Check.
- The check for parts (c) and (d) of the decode question (line 478) rests on a fact the notes never state (every pattern between `0x7F80 0000` and `0x8000 0000` has `Exponent` 255 and a non-zero `Fraction`).

Smallest change: write the re-sliced word once in each decode (`0 | 1000 0001 | 010 0000 0000 0000 0000 0000`); give $5\,033\,165$ a source or replace that check (see fix 2); move "matches the strings on Slide 23" under Check and have it name the hex digits.

**C. Reasons at every step, questions that teach something new: 8.** Steps carry their reason ("Because $0.75 < 1$, move the binary point $1$ place right past the first `1`", line 154; "Because $\text{Exponent} = 0$ and `Fraction` is non-zero, this is a **denormalized number**", line 453), the rounding decision lists its three candidates (lines 199 to 202), and the conceptual question is a good one: the text only says that the bias lets hardware compare, and the question makes the reader break the two's complement design with $+0.25$ and $+4.0$ and names a real wrong answer. Every branch of both steps cards fires with numbers. Two things hold it at 8:
- The first question (lines 324 to 367) runs the text's range and precision derivation in the same order (bias, exponent range, smallest, largest, digits) on a 5-bit exponent and a 10-bit fraction. The text has already run that derivation twice (single, double). Only the exact value $65\,504$ and the count check are new. It is not a replay under the limit (other numbers, no trace), so no limit is applied, but it is the anchor-7 case "a question follows the same path as a worked example with other numbers" in a mild form.
- In the rounding list, "*Less than half (below `1000...0`):* keep the 23 bits as they are" (line 201) never runs with a number, in the text or in a question. The tie branch is sent to Slides 46 to 49, which is expected for this pilot. The list is not a `:::steps` card, so the steps-card limit is not triggered; the gap is counted here.

Smallest change: turn the first question into one the text has not answered (for example: for the 16-bit format, find the largest and smallest denormalized values and the gap to the smallest normalized value; or: how many exponent bits does a format need to reach $10^{\pm 100}$), and add one encode with a non-terminating fraction that rounds down ($+0.7$ gives `0x3F33 3333`).

**D. Source points explained, not restated: 9.** Every point of L7-19 to L7-25 is found, in plain words first, with a reason or an instance. Slide tokens are kept and mapped: "[Slide 20] and [Slide 21] call these endpoints **Smallest value** and **Largest value**. We call them normalized magnitudes here because both signs $\pm$ exist" (line 52); "Slide 25 labels this row **$\pm$Floating-point number**" (line 261); "$f$ is shorthand for `Fraction` and $0.f$ means $0 + \text{Fraction}$" (line 240). Slide hedges survive ("significand ... $\approx 2.0$", "about $2^{-23}$"), and the slide's uneven rounding is pointed out: "the slide rounds $6.9$ down to 6 and $15.6$ up to 16" (line 112). Additions are labelled ("Beyond the slides", "an addition"). For 10: line 30 states "The `Exponent` field stores the unsigned integer $\text{Exponent} = e + \text{Bias}$" with no "for a normalized number", although the section later teaches the exception ($\text{Exponent} = 0$ with $e = 1 - \text{Bias}$); and the slide's answer to its own question, **Shift fraction to the right**, appears only reworded inside the idea box (line 215), not as the slide's words after the quoted question at line 212.

**E. Language: 8.** Sentences are mostly short and exact, terms are defined where they first appear ("**magnitude** (size without the sign)", "two's complement (signed integer coding where negative numbers start with `1` bits)", nibble, hex, hidden bit), and there are no em or en dashes. I stopped on wording in about ten places (full list under "Cold read"). The ones that matter: "Each word is split into three fields, numbered from the leftmost bit down to bit 0 on the right" (line 17: the bits are numbered, not the fields); "Because remainder $0.2$ repeats step 1" (line 195: step 1 of that list is "Set the sign bit"); "a positive fraction ... $10^{\text{fraction}}$" (line 56: "fraction" now means the fractional part of a logarithm, in a section where `Fraction` is a field); "inside the positive `NaN` range" (line 478: never defined). The tone is correct but stiffer than the student's model: the first paragraph packs five ideas, and there is no "Think of it like this" anywhere. Smallest change: repair the ten stops listed below.

**F. Prose economy, both ways: 8 (limit: two repeats).** The ten-sentence sample passes 10 of 10. The repeat scan finds two repeats (the sum $1 + 0.25 = 1.25$ worked at line 31 and again at line 39; the two table bullets at lines 260 and 261 that retell the two formula boxes). Outside the sample, three sentences fail the delete test, and there are six places where a needed sentence is missing (list under "Thin spots"). Smallest change: cut the two repeats and the three sentences, and spend the space on the six missing ones.

**G. Figures walk with the text: 9.** Both drawings match their notes (checked against the renders, see "Figure notes against their drawings"). Each figure has an introducing sentence, a three-part note and one thing to find ("find the bit index of $S$, the bit range of `Exponent`, and the bit range of `Fraction`", line 24; "Find the vertical line where amber meets blue", line 272). Names and colours agree between text, table and figure, the slide's table is also a Markdown table, and the widget carries its one line inside its block and nowhere else. For 10: the number line is shown one subsection after the argument it draws (the "empty hole" and gradual underflow, lines 229 to 230, are told with no picture), and its note leaves four printed marks unexplained (the tick values $2^{-149}$ and $(2 - 2^{-23}) \times 2^{127}$ and the two decimal values in brackets under them).

## Source points (slides L7-19 to L7-25, from the images)

| # | Slide | Point | Where in the notes | Verdict |
| :-: | :- | :- | :- | :- |
| 1 | 19 | Strip: S, Exponent, Fraction | line 17, figure, lines 29 to 31 | explained |
| 2 | 19 | single: 8 bits, double: 11 bits (Exponent) | line 30, figure | explained |
| 3 | 19 | single: 23 bits, double: 52 bits (Fraction) | line 31, figure | explained |
| 4 | 19 | $x = (-1)^S \times (1 + \text{Fraction}) \times 2^{(\text{Exponent} - \text{Bias})}$ | formula box, lines 43 to 48, after the $2.5$ case | explained |
| 5 | 19 | S: sign bit (0 non-negative, 1 negative) | line 29, "positive or zero" added | explained |
| 6 | 19 | Normalize significand: $1.0 \le |\text{significand}| < 2.0$ | line 9 | explained |
| 7 | 19 | Significand is Fraction with the "1." restored | line 31 | explained |
| 8 | 19 | Exponent: actual exponent + Bias | line 30 | explained (condition "normalized" not written) |
| 9 | 19 | Single: Bias = 127; Double: Bias = 1023 | line 33, with $2^{7} - 1$ and $2^{10} - 1$ | explained |
| 10 | 20 | Exponents 00000000 and 11111111 are reserved | line 54 | explained |
| 11 | 20 | Smallest value: Exponent 00000001, $1 - 127 = -126$ | line 59 | explained |
| 12 | 20 | Fraction 000...00, significand = 1.0 | line 60 | explained |
| 13 | 20 | $\pm 1.0 \times 2^{-126} \approx \pm 1.2 \times 10^{-38}$ | lines 61 to 62, conversion shown | explained |
| 14 | 20 | Largest value: Exponent 11111110, $254 - 127 = +127$ | line 67 | explained |
| 15 | 20 | Fraction 111...11, significand $\approx 2.0$ | lines 64 and 68, hedge kept | explained |
| 16 | 20 | $\pm 2.0 \times 2^{+127} \approx \pm 3.4 \times 10^{+38}$ | lines 69 to 70 | explained |
| 17 | 21 | Exponents 0000...00 and 1111...11 are reserved | line 74 | explained |
| 18 | 21 | Smallest: 00000000001, $1 - 1023 = -1022$, significand 1.0 | lines 77 to 78 | explained |
| 19 | 21 | $\pm 1.0 \times 2^{-1022} \approx \pm 2.2 \times 10^{-308}$ | lines 79 to 80 | explained |
| 20 | 21 | Largest: 11111111110, $2046 - 1023 = +1023$, significand $\approx 2.0$ | lines 82 to 83 | explained |
| 21 | 21 | $\pm 2.0 \times 2^{+1023} \approx \pm 1.8 \times 10^{+308}$ | lines 84 to 85 | explained |
| 22 | 22 | Relative precision | lines 103 to 107 | explained |
| 23 | 22 | All fraction bits are significant | line 103, with the reason | explained |
| 24 | 22 | Single: approx $2^{-23}$ | lines 105 and 107, "about" kept | explained |
| 25 | 22 | $23 \times \log_{10} 2 \approx 23 \times 0.3 \approx 6$ decimal digits | lines 107 and 109 | explained |
| 26 | 22 | Double: approx $2^{-52}$ | line 107 | explained |
| 27 | 22 | $52 \times \log_{10} 2 \approx 52 \times 0.3 \approx 16$ decimal digits | line 110 | explained |
| 28 | 23 | Represent $-0.75$; $-0.75 = (-1)^1 \times 1.1_2 \times 2^{-1}$ | example, step 2 | explained |
| 29 | 23 | S = 1 | step 1 | explained |
| 30 | 23 | Fraction = 1000...00 | step 4 | explained |
| 31 | 23 | Exponent = $-1$ + Bias; Single 126 = 01111110; Double 1022 = 01111111110 | step 3 | explained |
| 32 | 23 | Single: 1 01111110 1000...00; Double: 1 01111111110 1000...00 | step 5 and Answer | explained |
| 33 | 23 | Colours of the bits (blue, green, red) | Given, line 147 | explained |
| 34 | 24 | Used to handle exponent underflow (exponent is too small to represent) | line 210 | explained |
| 35 | 24 | How to fit exponent in representable range? | line 212 | explained |
| 36 | 24 | Shift fraction to the right | lines 215 and 218 to 224 | explained (slide's words not marked) |
| 37 | 24 | Exponent = 000...0, hidden bit is 0 | line 226 | explained |
| 38 | 24 | $x = (-1)^S \times (0 + \text{Fraction}) \times 2^{1 - \text{Bias}}$ | formula box, line 238 | explained |
| 39 | 25 | Table: five rows, single and double columns | table, lines 251 to 257 | explained |
| 40 | 25 | Highlighted row "1-254, Anything, $\pm$Floating-point number" | lines 249 and 261 | explained |
| 41 | 25 | NaN: (infinity - infinity), or 0/0 | line 263 | explained |
| 42 | 25 | Denormalized number = $(-1)^{\text{sign}} * 0.f * 2^{1 - \text{bias}}$ | line 240, mapped | explained |

No point is missing and none is only restated.

## Numbers that failed recomputation

None. Recomputed by script (`render/recompute.py`), all correct:

- Hex words: $+1.5$ = `0x3FC0 0000`; $-0.75$ = `0xBF40 0000` and `0xBFE8 0000 0000 0000`; $2^{-30}$ = `0x3080 0000`; $0.1$ truncated `0x3DCC CCCC`, rounded `0x3DCC CCCD`; $2 - 2^{-25}$ rounds to `0x4000 0000`; $2^{-128}$ = `0x0020 0000`; $5.0$ = `0x40A0 0000`; $+\infty$ = `0x7F80 0000`; largest finite `0x7F7F FFFF`; $13.625$ = `0x415A 0000` and `0x402B 4000 0000 0000`; $-18.5$ = `0xC194 0000`; `0x8060 0000` = $-0.75 \times 2^{-126}$ = $-3 \times 2^{-128}$; `0x8000 0000` = $-0$; `0x7FC0 0001` is NaN; $0.25$ = `0x3E80 0000`; $4.0$ = `0x4080 0000`; the two's complement words `0x7F00 0000` and `0x0100 0000`.
- Conversions with $0.30103$: $-37.9298$, $38.5318$, $-307.6527$, $308.2547$, $-44.8535$, $-323.3062$, $-4.2144$; the leading factors $1.175$, $3.403$ ($10^{0.5318} = 3.40252$), $2.225$, $1.798$, $1.4$, $4.9$, $6.104$.
- Checks: $1.175 \times 3.403 = 3.9985$; $2.225 \times 1.798 = 4.0006$; $6.104 \times 6.554 / 10 = 4.0006$; all round to $4.00$.
- Precision: $2^{-23} = 1.19 \times 10^{-7}$; $8 \times 2^{-23} = 9.54 \times 10^{-7}$; $23 \times 0.3 = 6.9$; $52 \times 0.3 = 15.6$; with $0.30103$: $6.92$ and $15.65$.
- The $0.1$ check: `Fraction` as an integer is `0x4CCCCD` $= 5\,033\,165$; $13\,421\,773 / 134\,217\,728 = 0.100\,000\,001\,49$.
- 16-bit format: bias 15, exponents 1 to 30, $e$ from $-14$ to $+15$, $2^{-14} = 6.1035 \times 10^{-5}$, largest $65\,504$, $1/1024 = 9.77 \times 10^{-4}$.
- Every line of the $-0.75$ example and of the $13.625$ solution was reworked by hand as well.

## Claim check

| Line | The sentence (strong word) | Verdict |
| :-: | :- | :- |
| 7 | "integers cannot hold ... huge values like $6.02 \times 10^{23}$" (cannot) | Holds: $2^{64} \approx 1.8 \times 10^{19}$. |
| 14 | "every normalized binary number starts with it" (every) | Holds, by the definition at line 9. |
| 30 | "The `Exponent` field stores the unsigned integer $\text{Exponent} = e + \text{Bias}$" (general rule, no strong word) | Needs a condition. True for normalized numbers, which is the paragraph's subject and what Slide 19 says. The section's own exception: line 228, "fixes the denormalized actual exponent at $1 - \text{Bias}$". Read in context it is not false, so no cap; add "for a normalized number". |
| 31 | "the only non-zero digit is `1`, so every normalized significand begins with `1.`" (only, every) | Holds. |
| 33 | "negative and positive actual exponents split nearly evenly" (count) | Holds ($126$ negative, $127$ positive) but the count is not written here; the first question writes it for 5 bits. |
| 35 | "That lets hardware compare two positive normalized numbers as ordinary unsigned integers" | Holds, condition written; shown with numbers in the last question. |
| 54 | "Both all-zero and all-one patterns are reserved" (both) | Holds: Slide 20, and the table at lines 253 to 257. |
| 95 | "must multiply to ... $= 4$" (must) | Holds; recomputed. |
| 103 | "**all fraction bits are significant**" (all) | Holds for normalized numbers; the sentence before gives that condition, and line 215 gives the contrast for denormalized numbers. |
| 105 | "the seventh decimal place is the first that can differ" (first) | Holds at $1.0$, which is where the sentence speaks. |
| 107 | "the relative step ... is about $2^{-23}$" | Holds; the slide's "approx" is kept. |
| 109 | "captures 6 full decimal digits reliably" (reliably) | True, not backed by anything on the page. Thin; cut "reliably" or leave as the slide's 6. |
| 122 | "stop when it hits $0$" (procedure exit) | Needs a condition: for $0.1$ the remainder never hits $0$ (line 195). The second exit is given 70 lines later, in one case only. |
| 134 | "It requires at most 23 bits after the leading `1.`" (at most) | Holds; this is the exact reach of the five steps, and the case outside it is run at lines 187 to 202. |
| 180 | "Hardware always restores another `1.` for normalized numbers" (always) | Holds, condition written. |
| 185 | "single precision cannot fit the 24th bit without rounding" (cannot) | Holds: $2^{24} + 1$ stored as a float is $16\,777\,216$. |
| 199 to 202 | three cases: more than half, less than half, exactly half | Holds; the three cases cover every leftover. |
| 210 | "a normalized-only format cannot store $+2^{-128}$ at all and collapses it to $0$" (cannot, at all) | Holds for the format the sentence supposes. |
| 215 | "Each right shift raises the exponent by 1" (each) | Holds: the chain at line 221. |
| 226 | "Any pattern with that combination is a **denormalized number**" (any) | Holds: row 2 of the table. |
| 229 | "values shrink in equal steps down to zero" (equal) | True, backing thin: only the one step at the join is computed. One sentence is missing (every denormalized number has the same exponent $-126$, so neighbours always differ by $2^{-149}$). |
| 244 | "Always use $1 - \text{Bias}$ for denormalized numbers" (always) | Holds. |
| 249 | "maps every 32-bit or 64-bit word into five rows" (every, count) | Holds: `Exponent` 0, 1 to 254, 255, each with `Fraction` zero or non-zero. Five rows counted. |
| 249 | "those three outcomes" (count) | Holds: overflow, non-zero divided by zero, no valid answer. |
| 259 | "Normalized numbers always carry a hidden `1.`, so they can never equal zero" (always, never) | Holds. |
| 265 | "the four non-negative numerical regions" (count) | Holds against the drawing: zero, denormalized, normalized, infinity. |
| 272 | "the largest denormalized value ... sits immediately left of the smallest normalized value" | Holds against the drawing and line 229. |
| 307 | "The largest positive finite word ... packs to `0x7F7F FFFF`" (largest) | Holds. |
| 490 | "adding $127$ puts every negative actual exponent of a normalized number below every non-negative one in unsigned order" (every) | Holds: $-126..-1$ map to $1..126$, $0..127$ map to $127..254$. |
| 503 | "a 32-bit signed comparator treats both words as positive integers" (both) | Holds: bit 31 is 0 in both. |
| Answers | "Positive infinity", "Negative zero", "`NaN`", "Denormalized number", "Normalized number" | Each agrees with the last line of its own working. |

Slide hedges: "$\approx 2.0$" (Slides 20, 21) and "approx" (Slide 22) are all kept. No contradiction between two sentences of the section was found. Counts checked and right: twelve, eleven, seven and five zero nibbles; 22, 51, 17 and 46 padding zeros; 25 ones; 30 digits; five encoding steps; two encoding mistakes; two pairs.

## Repeat scan

| # | Main idea | Home | Other places | Verdict |
| :-: | :- | :- | :- | :- |
| 1 | Hidden bit: the leading `1.` is not stored | line 31 | idea box line 14 (plain); $+1.5$ step 4 (shown); pitfall line 179 (mistake); card step 4, line 259 (references) | no repeat |
| 2 | Bias: store $e + \text{Bias}$ as an unsigned integer | lines 30 and 33 | idea box (plain); line 35 (shown); pitfall line 180 (mistake); last question (practice) | no repeat |
| 3 | Decoding $2.5$ from its three fields | lines 37 to 41 | line 31: "which stands for $0.01_2 = 2^{-2} = 0.25$, giving significand $1 + 0.25 = 1.25$" | **Repeat 1.** The same sum is worked at line 31 and again at line 39 ("Significand: $1 + 0.25 = 1.25$"). Keep the list; end line 31 at "$= 0.25$". |
| 4 | Reserved patterns, normalized `Exponent` 1 to 254 | line 54 | line 33 (used before its home); table row 3; decode card | no repeat; an order slip |
| 5 | Range endpoints | lines 58 to 85 | one collection (table, lines 89 to 93); number line labels; "past $3.4 \times 10^{38}$" (reference) | no repeat |
| 6 | Power of 2 to power of 10 | line 56 | lines 61, 69, 79, 84, 233, 234, 351 | repeated work written every time, not a repeat |
| 7 | Relative precision, 6 and 16 digits | lines 105 to 110 | first question, part (c) (practice) | no repeat |
| 8 | The five encoding steps | card, lines 133 to 144 | $+1.5$ (small case); $-0.75$ (shown); $13.625$ (practice); $0.1$ (new path: rounding) | no repeat |
| 9 | Denormalized: hidden bit 0, exponent $1 - \text{Bias}$ | lines 218 to 230 | formula box (formal); pitfall line 244 (mistake); decode question (b) (practice); line 260: "Handles exponent underflow using hidden bit `0` and actual exponent $1 - \text{Bias}$"; line 261: "using hidden bit `1` and actual exponent $\text{Exponent} - \text{Bias}$" | **Repeat 2.** Lines 260 and 261 retell the two formula boxes in the formal view. Keep the slide-label mapping of line 261 and a one-clause link; cut the rest. |
| 10 | The five classes of the table | table and bullets, lines 251 to 263 | decode card (the same rows as an order of tests, with the sign and the formula to use); example (b); decode question | candidate, not counted: the card is the only place the rows become a procedure |

Two repeats: F is at most 8.

## Branch table (path check)

| Id | Branch or exit | Fired in the text | Fired in a question |
| :- | :- | :- | :- |
| E1 | Encode step 1: positive, $S = 0$ | $+1.5$ (line 127), $0.1$ | $13.625$ |
| E2 | Encode step 1: negative, $S = 1$ | $-0.75$ example | none |
| E3 | Step 2: magnitude at least 2, point moves left | $2.5$ at line 9, informally | $13.625$ ($e = +3$) |
| E4 | Step 2: magnitude from 1 to below 2, $e = 0$ | $+1.5$ | none |
| E5 | Step 2: magnitude below 1, point moves right | $-0.75$, $0.1$ | none |
| R1 | Rounding: leftover more than half, add 1 | $0.1$ (line 200) | none |
| R2 | Rounding: leftover less than half, keep | **never fired with numbers** | none |
| R3 | Rounding: exact tie | sent to Slides 46 to 49 (outside this pilot, expected) | none |
| R4 | Rounding up carries into `Exponent` | $2 - 2^{-25}$ (line 206) | none |
| D1 | Decode: `Exponent` 0, `Fraction` 0: zero | none | decode question (c), with $S = 1$ |
| D2 | Decode: `Exponent` 0, `Fraction` non-zero: denormalized | $+2^{-128}$ in the formula box (line 240) | decode question (b) |
| D3 | Decode: `Exponent` 1 to 254: normalized | example (a); $2.5$ | decode question (a), negative |
| D4 | Decode: `Exponent` 255, `Fraction` 0: infinity | example (b) | none |
| D5 | Decode: `Exponent` 255, `Fraction` non-zero: NaN | none | decode question (d) |

Both steps cards have every branch fired. R2 sits in a numbered list of the flow, not in a steps card, so the steps-card limit is not applied; it is counted under C. No decode of a 64-bit word is run anywhere (the card says "8 or 11 bits", "254 ... or 2046").

Paths of the questions:

| Block | Path, or the argument asked for | New against the text? |
| :- | :- | :- |
| Question 1 (16-bit format) | bias, exponent range, smallest, largest, digits: the order of lines 54 to 110, on 5 and 10 bits | Mostly not. New: the exact largest value $65\,504$ and the count check. Not a replay under the limit (other numbers), but the same path. |
| Question 2 ($13.625$) | E1, E3 | Yes: E3 with a 4-bit integer part and a 3-bit fraction, in both formats. |
| Question 3 (four words) | D3 (negative), D2, D1, D5 | Yes: fires D1, D2 and D5, which no worked example fired. |
| Question 4 (two's complement exponent) | Why the exponent is biased and not two's complement | Yes: the text states that the bias allows an unsigned compare; it never shows the other design failing. Fresh numbers, and a real wrong answer. |

## Cold read: where I stopped

1. Line 17: "Each word is split into three fields, numbered from the leftmost bit down to bit 0 on the right." The bits are numbered, not the fields.
2. Line 33: "(as the next subsection shows)". A fact used before it is taught, behind a forward pointer in a bracket.
3. Line 56: "Splitting $m \times 0.30103$ into a positive fraction plus an integer exponent gives a leading factor between $1$ and $10$, which a calculator evaluates as $10^{\text{fraction}}$." General rule before a number; "fraction" and "exponent" used with new meanings.
4. Line 103: "**relative precision** tells you how many significant digits stay accurate across that range". The bold term is not defined as what the next paragraph computes (the step divided by the value). The plain definition exists only in the term card at line 533.
5. Line 133: card title "Encoding a finite normalized binary fraction in IEEE 754". A noun stack, and "finite" is not explained.
6. Line 195: "Because remainder $0.2$ repeats step 1". Step 1 of this list is "Set the sign bit". It means the first doubling line. The repeating block (`0011`) is not marked, and the general rule (a remainder that comes back means the digits repeat from there) is left to the reader.
7. Line 199: "Compare the leftover bits against half of the last kept bit (`1000...0`)". No reason why `1000...0` is half.
8. Line 204: "$5\,033\,165$". Where from?
9. Line 229: "(`111...11_2` $= 1 - 2^{-23}$)". The base mark is inside the code span, so it shows as the raw text `_2`.
10. Line 249: "when a product overflows past $3.4 \times 10^{38}$ or divides a non-zero number by zero". The product does not divide.
11. Line 262: "or non-zero division by zero". A noun stack; it means a non-zero number divided by zero.
12. Lines 286 to 288 (and each decode after it): the hop from eight nibbles to the three fields.
13. Line 478: "`0x7FC0 0001` sits strictly between $+\infty$ (`0x7F80 0000`) and $2^{31}$ (`0x8000 0000`), inside the positive `NaN` range". One word is named by its float meaning and the other by its integer value, and "positive `NaN` range" is new.

Terms used before a definition: "finite" (lines 133, 262, 307), "positive `NaN` range" (line 478). "Unsigned integer" (line 14) belongs to the integer slides of this unit, which are not written yet; when they are, it needs a link and a five-word reminder. That is fewer than three, so the E limit does not apply.

## Redo test

**Original inputs: succeeded.** With the solution of the $-0.75$ example covered, the card alone gives $S = 1$; $0.75 = 0.11_2$; one place right, $e = -1$; `Exponent` $126$ and $1022$; `Fraction` `1000...0`; `0xBF40 0000` and `0xBFE8 0000 0000 0000`.

**Changed inputs so that other rules fire:**

- $-6.25$ (negative with the left-shift branch, a pair the notes never run together): $110.01_2 = 1.1001_2 \times 2^{2}$, `Exponent` $129 = 1000\,0001_2$, word `1 10000001 1001000...0` = `0xC0C8 0000`. Correct (script). The notes told me every move.
- $+0.3$, a fraction that does not terminate, more than half left over: doubling gives `0`, `1`, `0`, `0`, `1`, `1` with remainder $0.2$ coming back, so $0.3 = 0.0\,1001\,1001\ldots_2 = 1.0011\,0011\ldots_2 \times 2^{-2}$; `Exponent` $125 = 0111\,1101_2$; the 23 kept bits are `0011 0011 0011 0011 0011 001`, the leftover starts `10011...`, which is above `1000...0`, so add 1: `...010`. Word `0x3E99 999A`. Correct.
- $+0.7$, a fraction that does not terminate, less than half left over (the branch the notes never run): $0.7 = 0.1\,0110\,0110\ldots_2 = 1.0110\,0110\ldots_2 \times 2^{-1}$; `Exponent` $126$; kept bits `0110 0110 0110 0110 0110 011`, leftover starts `00110...`, below `1000...0`, so keep. Word `0x3F33 3333`. Correct.
- Decode `0xBE20 0000` with the card: $S = 1$, `Exponent` $0111\,1100_2 = 124$, $e = -3$, `Fraction` $= 0.25$, value $-1.25 \times 2^{-3} = -0.15625$. Correct.

Where the notes did not tell me what to do: (1) which doubling line a returning remainder points at, and that the digits repeat from there (line 195 gives it for $0.1$ only, as "step 1"); (2) how to see "below `1000...0`" at a glance (the first leftover bit is `0`), and why `1000...0` is half; (3) how to cut eight nibbles into 1, 8 and 23 bits in a decode. Each cost a pause, none stopped the work.

## Delete test: ten sentences by position

| Line | Sentence | The reader loses |
| :-: | :- | :- |
| 7 | "Fixed-width 32-bit and 64-bit integers cannot hold fractions like $0.75$ or huge values like $6.02 \times 10^{23}$." | the problem |
| 58 | "Choose the smallest allowed exponent and the smallest fraction." | a reason for the two picks |
| 107 | "In general, the relative step between adjacent normalized numbers is about $2^{-23}$ in single precision and $2^{-52}$ in double precision." | a fact (the rule after its case) |
| 157 | "Because $1023 = 2^{10} - 1 = 011\,1111\,1111_2$, subtracting $1$ gives ..." | a reason and a step |
| 210 | "Now suppose a calculation produces $+2^{-128}$ in single precision." | a picture (the case) |
| 259 | "Normalized numbers always carry a hidden `1.`, so they can never equal zero." | a reason for the zero row |
| 307 | "The largest positive finite word has `Exponent` $= 254$ and 23 ones in `Fraction`, which packs to `0x7F7F FFFF`." | a checkpoint |
| 358 | "Ten fraction bits give a relative step of about $\mathbf{2^{-10}}$ ..." | a step |
| 407 | "Single fields from `0x415A 0000`: $S = 0$, $\text{Exponent} = 128 + 2 = 130$, ..." | a checkpoint |
| 459 | "`8` $= 1000$ followed by seven `0000` nibbles: ..." | a step |

All ten pass.

## Useless prose and repeats that could be cut without losing explanation

- Line 31, the tail "$= 2^{-2} = 0.25$, giving significand $1 + 0.25 = 1.25$": worked again at line 39 (Repeat 1). End the bullet at "stands for $0.01_2 = 0.25$".
- Line 260: "**Denormalized number.** Handles exponent underflow using hidden bit `0` and actual exponent $1 - \text{Bias}$." The previous subsection in one sentence (Repeat 2). One clause with a link is enough.
- Line 261, the tail "using hidden bit `1` and actual exponent $\text{Exponent} - \text{Bias}$": same repeat. Keep "The standard case (Slide 25 labels this row **$\pm$Floating-point number**)".
- Line 33: "(as the next subsection shows)". A pointer forward; it goes away when the sentence moves after line 54.
- Line 478: "These two parts are table classifications with no formula evaluation to invert." A remark about the solution. Cut it and start with the test.
- Borderline, keep or merge: line 99, "Both products hit $4.00$." (both lines above already end in "$\approx 4.00$"; it is the verdict of the check, as "The two totals match" is in the model).

## Thin spots: passages still too thin or skipping a step

1. **Field slicing in every decode** (lines 286 to 288, 299 to 302, 435 to 438, 449 to 452, 460 to 463, 469 to 472). The word is expanded into nibbles and the fields then appear. Missing line: the same 32 bits regrouped as `0 | 1000 0001 | 010 0000 0000 0000 0000 0000`.
2. **Why `1000...0` is half** (line 199). Missing sentence: the first leftover bit is worth half of the last kept bit, so a leftover that starts with `1` and has any later `1` is more than half, and one that starts with `0` is less than half.
3. **The "less than half" case** (line 201). Named, never followed with numbers. $+0.7$ gives `0x3F33 3333`.
4. **The source of $5\,033\,165$ and of "$\times 16$"** (line 204). Either show it ($2^{22} + 2^{19} + \ldots$ is not a hand calculation) or check another way: the truncated word is below $0.1$ and the rounded word above, and the rounded one is nearer because the leftover was more than half.
5. **A remainder that comes back** (lines 122 and 195). Line 122 gives one exit ("stop when it hits $0$"). Missing sentence there: if a remainder you have already seen comes back, the digits repeat from that line forever; that case is worked below.
6. **"Equal steps down to zero"** (line 229). Only the step at the join is computed. Missing sentence: every denormalized number uses the same exponent $-126$, so any two neighbours differ by $2^{-149}$.
7. **Relative precision in one sentence** (line 103): the step to the next number, divided by the number.
8. **Double precision past the first example**: no 64-bit word is decoded, and no rounding to 52 bits is run ($0.1$ gives `0x3FB9 9999 9999 999A`).
9. **Step 3 of the encode card** (line 141): "Write the sum in unsigned binary". The two ways the examples do it (subtract from $127 = 0111\,1111_2$; split into powers of 2) are not named in the card.

## Confusing order, and terms used before definition

- Line 33 needs line 54 (reserved patterns) and comes 21 lines before it.
- Line 56: rule before case.
- Lines 183 to 187: question, aside, then the answer.
- The number line (line 267) draws the join of the two bands that lines 229 to 230 argue about; it is shown one subsection later.
- "step 1" at line 195 has two meanings in its own list; "fraction" at line 56 is not `Fraction`.
- `Fraction` names both the stored bits and their value; this is said once at line 31 and follows the slides' own double use, so it is not a finding.
- "finite" and "positive `NaN` range" are never defined.

## Figure notes against their drawings

**`l7-ieee754-format`** (two strips). Every statement of the note is true of the drawing: top strip 32 bits, bottom strip 64 bits; blue box $S$, green box `Exponent`, red box `Fraction`; grey numbers above (31, 30, 23, 22, 0 and 63, 62, 52, 51, 0); coloured widths below (1 bit, 8 bits, 23 bits; 1 bit, 11 bits, 52 bits). The thing to find (bit index of $S$ and the two ranges in the double strip) can be read off the drawing: 63, 62 to 52, 51 to 0. The note uses only words defined above it. The figure comes before the bullets that read from it.

**`l7-ieee754-numberline`**. True of the drawing: axis from $0$ to $+\infty$ with an arrow; violet dots at $0$ and $+\infty$ with "Exponent = 0, Fraction = 0" and "Exponent = 255, Fraction = 0"; amber band "Denormalized", "Exponent = 0, Fraction $\ne$ 0, hidden bit = 0"; blue band "Normalized", "Exponent = 1 to 254, hidden bit = 1"; a vertical line where amber meets blue, with $(1 - 2^{-23}) \times 2^{-126}$ to its left and $1.0 \times 2^{-126}$ to its right; a violet box below for NaN, "not on the number line". The values in the drawing are right ($2^{-149} \approx 1.4 \times 10^{-45}$, $\approx 1.2 \times 10^{-38}$, $\approx 3.4 \times 10^{38}$). Not explained by the note: the tick $2^{-149}$ at the left edge of amber, the tick $(2 - 2^{-23}) \times 2^{127}$ at the right edge of blue, and the decimal values in brackets. "Negative values mirroring it when $S = 1$" is the note's statement; the drawing shows the positive side only, which the note says.

**Widget** (line 175): one line, inside the block, says what to try and what to watch, and gives away no question's result. Nothing above it says it again.

## Short checklist (only the "no" answers)

- 3 (small case before the general rule): no at line 56.
- 7 (one operation per `=`): no at line 204.
- 8 (every number traceable): no at line 204 ($5\,033\,165$).
- 10 (reason wherever it changes): no at line 199 and at the slicing step of each decode.
- 13 (every question takes a new path): no for the first question.
- 14 (every branch fired with numbers): yes for both steps cards; no for the "less than half" line of the rounding list.
- 18 (every term defined at first use): no for "finite" and "positive `NaN` range".
- 19 (one name, one meaning): no for "step 1" (line 195) and "fraction" (line 56).
- 21 (no needed sentence missing): no, nine places above.
- 22 and 23 (one home; each case worked once): no, two repeats.

All other items: yes.

## Quick Revision: IEEE 754 Representation (recap line)

**Pass.**

- *Recall:* every cloze is a fact the section taught (field widths, biases, both value formulas, the four range endpoints, $2^{-23}$ and $2^{-52}$ with 6 and 16 digits, the special values). Nothing new.
- *Correctness:* every number and formula is right, and each agrees with the section and the slides. The term cards agree with the section (checked all sixteen with text).
- *Links:* all five targets exist and land on the part that teaches the row (`#l7-ieee754-representation`, `#l7-ieee754-range`, `#l7-ieee754-precision`, `#l7-ieee754-denormalized`, `#l7-ieee754-encoding-table`); the four "Defined at" anchors of the term cards exist.
- For polish, not a failure: the cloze "==$2^{-23}$ (about 6 digits)==" drops the slide's "approx" in front of $2^{-23}$; the section and the term card keep it.

## Top 5 fixes to bring the section to 10

1. **Show the slicing in every decode.** After each binary expansion add one line with the same bits regrouped as sign, 8 exponent bits and 23 fraction bits, for example `0 | 1000 0001 | 010 0000 0000 0000 0000 0000`, and read the three fields from that line. Do it in example (a) and (b) and in all four parts of the decode question. (Raises B and C.)
2. **Finish the rounding walk.** Say why `1000...0` is half of the last kept bit. Replace "repeats step 1" with "is the remainder of the first doubling, so the digits `0011` repeat from here". Add to line 122 the second exit (a remainder that comes back). Run a "less than half" case with numbers ($+0.7$, `0x3F33 3333`), best as a new question so that it also fires a branch nothing has fired. Give $5\,033\,165$ and "$\times 16$" a source, or check by the truncated and rounded neighbours instead, one equation per line. (Raises B, C and F.)
3. **Give the first question a new path.** Keep the 16-bit format but ask what the text has not derived: its largest and smallest denormalized values and the step between them, the gap argument at the join, or the inverse (how many exponent bits reach $10^{\pm 100}$). The bias and exponent range can stay as part (a). (Raises C.)
4. **Repair the order.** Move "why 127" to after the reserved patterns (line 54). Lead the base-10 conversion with the $-126$ case in numbers, then state the rule, and call the two parts "the whole part" and "the part after the point" so that "fraction" and "exponent" keep one meaning. Put the $2^{-30}$ and $2^{24} + 1$ aside after the $0.1$ walk. Show the number line, or its two bands, at the gradual underflow paragraph (lines 229 to 230), and explain its four remaining marks in the note. (Raises A and G.)
5. **Cut the two repeats and repair the wording stops.** End line 31 at "$= 0.25$"; reduce lines 260 and 261 to the slide label and a link. Fix line 17 (bits are numbered), line 30 (add "for a normalized number"), line 103 (define relative precision as the step divided by the value), line 133 (card title), line 229 (`_2` inside a code span), lines 249 and 262 (grammar), and rewrite the check for (c) and (d) at line 478 in the notes' own terms. Add the slide's own words **Shift fraction to the right** after its question at line 212. While there, split the five ideas of the opening paragraph and add one "Think of it like this" where it helps (the bias as a shifted zero mark, for instance). (Raises D, E and F.)
