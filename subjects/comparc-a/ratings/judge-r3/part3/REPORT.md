# Judge report: part3, round 3, version A

Section scored: `## IEEE 754 Floating-Point Representation` (`A/part3.md` lines 5 to 431, with its five `###` subsections, two examples, two steps cards, three questions, two figures and one widget). The `## Quick Revision: IEEE 754 Representation` section gets the recap line only. Line numbers below are lines of `A/part3.md`.

Read for this report: the model explanation folder (README and four screenshots), `RUBRIC.md`, `EXPLANATION_SPEC.md`, `ASSIGNMENT.md`, `sources/SLIDES.md`, the slide images L7-18 to L7-25 (and the text of L7-46 to L7-49 for the rounding pointer), and both drawings. The drawings were rendered to `render/l7-ieee754-format.svg.png` and `render/l7-ieee754-numberline.svg.png` and read as pictures, so criterion G is scored on the drawings, not only on the notes. The recomputation script is `render/recompute.py`.

## Verdict in one paragraph

**Not a pass. Section score 8.1 before limits and caps, 8.1 after. Lowest criterion: F (prose economy) at 7.** No cap applies: every number recomputes correctly, every source point of L7-19 to L7-25 is present and explained, and the redo test succeeds with the original inputs. The section fails on the pass line itself (9.0 needed, no criterion below 8). What holds it down is not errors but finish: three ideas are told twice, a handful of steps have no reason (the base-10 conversion, repeated doubling), the non-terminating example is the least complete worked case on the page, the first figure arrives after the text that builds it, and one exit named in the encoding card is never run with numbers. The Quick Revision recap passes its recap line.

## Scores

| Criterion | Score | One-line reason | Evidence (quoted) | Smallest change that raises it |
| :- | :-: | :- | :- | :- |
| A. Idea before formalism | 9 | Every subsection runs problem, plain idea, small case, mechanism, formula last; two order slips. | Good: "Take the number $2.5$. Splitting it into powers of $2$ gives $2 + 0.5 = 10.1_2$." comes 24 lines before the formula box. Slip: the card at line 134 says "Longer normalized fractions follow the same steps, then round at bit 23 or 52" before any case has rounded (the $0.1$ case is at line 150). | Move the two rounding sentences out of the card preamble to after the $0.1$ case. List the three field bullets in layout order ($S$, `Exponent`, `Fraction`). |
| B. Worked numbers complete | 8 | The two boxed examples and the solutions are full Recipe N; the flow cases are less complete. | Line 160: "Cutting off the leftover bits packs to `0 01111011 10011001100110011001100`, or `0x3DCC CCCC` (`0011` $= 3$, `1101` $= 13 =$ `D`, `1100` $= 12 =$ `C`)" skips the regrouped nibble string that every other encoding writes, and joins truncating and rounding in one step. The $0.1$ case has no check. | Write the regrouped string, split step 5 in two, add a decode-back check for `0x3DCC CCCD`. |
| C. Reasons at every step, questions that teach | 8 | Questions all take new paths and the conceptual one is model quality; three steps have no reason and one named exit is never fired. Limit applied (at most 8). | Line 61: "Turn $2^{-126}$ into base 10 using $\log_{10} 2 \approx 0.30103$ (an addition): $-126 \times 0.30103 \approx -37.9298 = 0.0702 - 38$." The identity that justifies multiplying is never written. Line 134: "Rounding up can carry into `Exponent` if all kept fraction bits are `1`." Nothing on the page runs it. | State $2^m = 10^{m \times \log_{10} 2}$ once; say why doubling yields the next bit; fire the carry case with numbers or drop the sentence. |
| D. Source points explained | 9 | All 51 points found, plain words first, slide tokens kept in bold, notation changes mapped, the slide's uneven rounding pointed out. | "Notice that the slide rounds $6.9$ down to 6 and $15.6$ up to 16; keep the slide's 6 and 16 in mind for exams." and "(Slide 25 labels this row **$\pm$Floating-point number**)". | Quote Slide 24's own question once ("The slide asks: **How to fit exponent in representable range?**") so the token can be found. |
| E. Language | 8 | Mostly short and exact; a few opaque phrases, several over-long box lines, three names for one field, twelve "(an addition)" brackets. | Line 160: "The leftover bits `1100...` exceed half a step in the 23rd bit (`1000...`)." Line 417: "With an 8-bit two's complement exponent, $+0.25$ produces a larger 32-bit unsigned integer (`0x7F00 0000`) than $+4.0$ (`0x0100 0000`), so an unsigned comparison wrongly decides that $+0.25 > +4.0$." (32 words, two brackets). | Split the long Answer and Check lines; one name for the exponent field; say "more than half of the last kept bit". |
| F. Prose economy, both ways | 7 | Sample of ten passes, but the repeat scan finds three repeats and the cold read finds at least three places where a needed sentence is missing. Limit applied (at most 7). | Line 23: "Because the all-zero and all-one exponent patterns are reserved for special values, 8-bit normalized exponents run from $1$ to $254$." Line 56: "Reserving $0$ and $255$ leaves $1$ to $254$ for normalized numbers". | Make line 23 a reference of one clause; merge the two tellings of the infinity and NaN instances; refer to the formula boxes by name in the decode card; add the missing reasons listed under C. |
| G. Figures walk with the text | 8 | Both notes match their drawings and have the three parts; the format figure sits 20 lines after the bullets that build what it draws. Limit applied (at most 8). | Line 17 to 21 give every bit position in prose ("Bit 31 in single precision", "positions 22 to 0", "positions 30 to 23"); the figure that draws them is introduced at line 40, after the formula box. | Move `l7-ieee754-format` to directly after "Each word is split into three fields" and let the bullets point into it. |

## Section score

- Before limits: A 9, B 8, C 8, D 9, E 8, F 7, G 8.
- Limits on single criteria:
  - "A branch or exit of a steps card is never fired with numbers": C at most 8. Applied (the carry into `Exponent`, line 134). C was 8 already.
  - "The repeat scan finds three or more repeats": F at most 7. Applied. F was 7 already on the thin spots alone.
  - "A figure comes after the lines that read from it": G at most 8. Applied to the format figure. G was 8 already.
  - "A term is used before its definition in three or more places": not triggered (see the list of stops; I count one clear case inside the pilot's range and two borderline ones).
  - Replay limit: not triggered. No solution replays a worked trace.
- Average: (9 + 8 + 8 + 9 + 8 + 7 + 8) / 7 = 57 / 7 = **8.1**.
- Caps: wrong number, wrong step order or wrong fact: none found. Missing source point: none. Criterion B at 4 or below: no. Redo test failed with original inputs: no. Criterion at 6 or below: none. **No cap.**
- **After limits and caps: 8.1. Not a pass** (below 9.0; F is below 8).

## Source points of L7-19 to L7-25

Read from the slide images. "Explained" means plain words plus at least one of reason, consequence, instance or contrast.

| # | Slide | Point | Verdict | Where |
| :-: | :- | :- | :- | :- |
| 1 | L7-19 | Picture: strip `S`, `Exponent`, `Fraction` | explained | lines 17 to 21, figure |
| 2 | L7-19 | single: 8 bits, double: 11 bits | explained | line 21 |
| 3 | L7-19 | single: 23 bits, double: 52 bits | explained | line 20 |
| 4 | L7-19 | $x = (-1)^S \times (1 + \text{Fraction}) \times 2^{(\text{Exponent} - \text{Bias})}$ | explained | lines 27 to 38, run on $2.5$ first |
| 5 | L7-19 | S: sign bit (0 non-negative, 1 negative) | explained | line 19 |
| 6 | L7-19 | Normalize significand: $1.0 \le |\text{significand}| < 2.0$ | explained | line 9 |
| 7 | L7-19 | Significand is Fraction with the "1." restored | explained | line 20 |
| 8 | L7-19 | Exponent: actual exponent + Bias | explained | lines 21, 25 |
| 9 | L7-19 | Single: Bias = 127; Double: Bias = 1023 | explained | line 23, with the reason for 127 |
| 10 | L7-20 | Exponents 00000000 and 11111111 are reserved | explained (told twice) | lines 23, 56 |
| 11 | L7-20 | Smallest value: Exponent 00000001, actual exponent $1 - 127 = -126$ | explained | line 59 |
| 12 | L7-20 | Fraction 000...00, significand = 1.0 | explained | line 60 |
| 13 | L7-20 | $\pm 1.0 \times 2^{-126} \approx \pm 1.2 \times 10^{-38}$ | explained | lines 61, 62 |
| 14 | L7-20 | Largest value: Exponent 11111110, $254 - 127 = +127$ | explained | line 67 |
| 15 | L7-20 | Fraction 111...11, significand $\approx 2.0$ (hedge kept) | explained | line 68 |
| 16 | L7-20 | $\pm 2.0 \times 2^{+127} \approx \pm 3.4 \times 10^{+38}$ | explained | lines 69, 70 |
| 17 | L7-21 | Exponents 0000...00 and 1111...11 are reserved | explained | line 74 |
| 18 | L7-21 | Smallest: 00000000001, $1 - 1023 = -1022$ | explained | line 77 |
| 19 | L7-21 | Fraction 000...00, significand = 1.0 | explained | line 78 |
| 20 | L7-21 | $\pm 1.0 \times 2^{-1022} \approx \pm 2.2 \times 10^{-308}$ | explained | lines 79, 80 |
| 21 | L7-21 | Largest: 11111111110, $2046 - 1023 = +1023$ | explained | line 82 |
| 22 | L7-21 | Fraction 111...11, significand $\approx 2.0$ | explained | line 83 |
| 23 | L7-21 | $\pm 2.0 \times 2^{+1023} \approx \pm 1.8 \times 10^{+308}$ | explained | lines 84, 85 |
| 24 | L7-22 | Relative precision | explained | lines 103 to 107 |
| 25 | L7-22 | All fraction bits are significant | explained | line 103 |
| 26 | L7-22 | Single: approx $2^{-23}$ (hedge kept as "about") | explained | lines 105, 107 |
| 27 | L7-22 | $23 \times \log_{10} 2 \approx 23 \times 0.3 \approx 6$ decimal digits | explained | lines 107, 109 |
| 28 | L7-22 | Double: approx $2^{-52}$ | explained | line 107 |
| 29 | L7-22 | $52 \times 0.3 \approx 16$ decimal digits | explained | line 110 |
| 30 | L7-23 | Represent $-0.75$ | explained | example, line 162 |
| 31 | L7-23 | $-0.75 = (-1)^1 \times 1.1_2 \times 2^{-1}$ | explained | step 2 |
| 32 | L7-23 | S = 1 | explained | step 1 |
| 33 | L7-23 | Fraction = $1000\ldots00_2$ | explained | step 4 |
| 34 | L7-23 | Exponent = $-1$ + Bias | explained | step 3 |
| 35 | L7-23 | Single: $-1 + 127 = 126 = 01111110_2$ | explained | step 3 |
| 36 | L7-23 | Double: $-1 + 1023 = 1022 = 01111111110_2$ | explained | step 3 |
| 37 | L7-23 | Single: 1011111101000...00 | explained | step 5, Answer |
| 38 | L7-23 | Double: 1011111111101000...00 | explained | step 5, Answer |
| 39 | L7-23 | Colours of the bit strings (blue sign, green exponent, red fraction) | explained | line 40, figure |
| 40 | L7-24 | Used to handle exponent underflow (exponent is too small to represent) | explained | line 201 |
| 41 | L7-24 | How to fit exponent in representable range? Shift fraction to the right | explained (the slide's question is not quoted) | lines 203 to 213 |
| 42 | L7-24 | Exponent = 000...0, hidden bit is 0 | explained | line 215 |
| 43 | L7-24 | $x = (-1)^S \times (0 + \text{Fraction}) \times 2^{1 - \text{Bias}}$ | explained | lines 217 to 230 |
| 44 | L7-25 | Table headings (Single, Double, Object represented; Exponent, Fraction) | explained | table, line 240 |
| 45 | L7-25 | 0, 0: 0 (zero) | explained | line 248 |
| 46 | L7-25 | 0, Non-zero: $\pm$ Denormalized number | explained | line 249 |
| 47 | L7-25 | 1-254 and 1-2046, Anything: $\pm$ Floating-point number (highlighted row) | explained, relabel mapped | lines 238, 250 |
| 48 | L7-25 | 255 and 2047, 0: $\pm$ Infinity | explained | line 251 |
| 49 | L7-25 | 255 and 2047, Non-zero: NaN (Not a Number) | explained | line 252 |
| 50 | L7-25 | NaN: (infinity - infinity), or 0/0 | explained | line 252 |
| 51 | L7-25 | Denormalized number = $(-1)^{\text{sign}} \times 0.f \times 2^{1 - \text{bias}}$ | explained, token mapped | line 229 |

Missing: none. Restated only: none. The slide table matches the notes' table cell by cell.

## Recomputation

Every number in the section was recomputed with `render/recompute.py` (Python `struct` for the bit patterns, exact fractions for the denormalized values) and by hand for the working lines. **No number failed.**

- Encodings: $2.5$ (`Exponent` 128), $+1.5$ = `0x3FC0 0000`, $2^{-30}$ = `0x3080 0000`, $2^{24} + 1$ rounds to $16\,777\,216$, $0.1$ truncates to `0x3DCC CCCC` and rounds to `0x3DCC CCCD`, $-0.75$ = `0xBF40 0000` and `0xBFE8 0000 0000 0000`, $2^{-128}$ = `0x0020 0000`, $+13.625$ = `0x415A 0000` and `0x402B 4000 0000 0000`.
- Decodings: `0x40A0 0000` = $+5.0$, `0x7F80 0000` = $+\infty$, `0x7F7F FFFF` is the largest finite word, `0xC194 0000` = $-18.5$, `0x8060 0000` = $-0.75 \times 2^{-126} = -3 \times 2^{-128}$, `0x8000 0000` = $-0$, `0x7FC0 0001` is NaN, `0x0000 0001` = $2^{-149}$.
- Question 3: two's complement words `0x7F00 0000` and `0x0100 0000`; biased words `0x3E80 0000` and `0x4080 0000`. All four right.
- Base-10 conversions: $-126 \times 0.30103 = -37.9298$, $10^{0.0702} = 1.1755$; $128 \times 0.30103 = 38.5318$, $10^{0.5318} = 3.4025$ (the notes' $3.403$ is the same to three places); $-1022 \times 0.30103 = -307.6527$, $10^{0.3473} = 2.225$; $1024 \times 0.30103 = 308.2547$, $10^{0.2547} = 1.798$; $-149 \times 0.30103 = -44.8535$, $10^{0.1465} = 1.401$; $-1074 \times 0.30103 = -323.3062$, $10^{0.6938} = 4.941$. True values: $1.1755 \times 10^{-38}$, $3.4028 \times 10^{38}$, $2.2251 \times 10^{-308}$, $1.7977 \times 10^{308}$, $1.4013 \times 10^{-45}$, $4.9407 \times 10^{-324}$.
- Range check: $1.175 \times 3.403 = 3.9985$ and $2.225 \times 1.798 = 4.0006$, both $4.00$ to two places.
- Precision: $2^{-23} = 1.19 \times 10^{-7}$; next number after $8.0$ is $8.000\,000\,954$; $23 \times 0.3 = 6.9$; $52 \times 0.3 = 15.6$.
- Every bit string was counted: each 23-bit `Fraction` string has 23 bits, each packed single word 32, each packed double word 64.
- Every line of the $-0.75$ example was redone by hand: $0.75 = 0.11_2$, $e = -1$, $126 = 0111\,1110_2$, $1022 = 011\,1111\,1110_2$, 22 and 51 padding zeros, both hex words, both sums of the check ($126$ and $1022$).

Checks and the mistake each would catch:

| Check | Fails if | Counts? |
| :- | :- | :- |
| Range (line 95): smallest times largest is 4 | an exponent or a leading digit is wrong in either endpoint | yes |
| $-0.75$ example: decode by place values | the exponent pattern or the fraction bit is wrong | yes (decoding by place values is a different route from "subtract 1 from 127") |
| Decode example (a): re-encode $+5.0$ | a field was sliced or evaluated wrongly | yes |
| Decode example (b): largest finite word plus 1 | `Exponent` was misread as 254 | yes, but it brings in a new fact inside a check |
| Question 1: decode both words to $13.625$ | any bit of exponent or fraction is wrong | yes |
| Question 2 (a), (b) | wrong fraction sum, wrong exponent rule | yes |
| Question 2 (c): "Clearing bit 0 leaves `0x8000 0000` ... confirming $-0$" | nothing I can name: it reads the same three fields again | **no** |
| Question 2 (d): compare with $+\infty$ bit by bit | a mis-expanded hex digit | weak |

## Claim check

| Line | Sentence (strong word) | Verdict |
| :-: | :- | :- |
| 7 | "integers cannot hold fractions like $0.75$ or huge values like $6.02 \times 10^{23}$" | holds ($2^{64} \approx 1.8 \times 10^{19}$) |
| 14 | "every normalized binary number starts with it" | holds |
| 19 | "share the exact same magnitude range" | holds |
| 20 | "the only non-zero digit is `1`, so every normalized significand begins with `1.`" | holds |
| 20 | "a bit that never changes" | holds for normalized numbers, which the sentence names |
| 23 | "8-bit normalized exponents run from $1$ to $254$" | holds (Slide 20) |
| 23 | "negative and positive actual exponents split nearly evenly" | holds: 126 negative, 127 positive |
| 25 | "lets hardware compare two positive normalized numbers as ordinary unsigned integers" | holds, condition written |
| 56 | "leaves $1$ to $254$ for normalized numbers" | holds |
| 87 | "expands the decimal range from $10^{\pm 38}$ to $10^{\pm 308}$" | holds |
| 95 | "must multiply to ... $4$" | holds to two places |
| 103 | "**all fraction bits are significant**" | holds, slide wording |
| 105 | "the seventh decimal place is the first that can differ" | holds at $1.0$, where the sentence stands |
| 107 | "about $2^{-23}$" | holds, slide hedge kept |
| 107 | "(using $0.30103$ gives the same rounded counts)" | two readings: whole digits (7 and 16, true) or one decimal ($15.65$ rounds to $15.7$, not $15.6$). Wording stop, no cap |
| 109 | "captures 6 full decimal digits reliably and falls just short of 7" | holds |
| 134 | "It requires at most 23 bits after the leading `1.`" | holds |
| 134 | "Rounding up can carry into `Exponent` if all kept fraction bits are `1`" | true, not backed by anything on the page (thin spot) |
| 147 | "single precision stores it exactly" | holds |
| 148 | "single precision rounds it to $16\,777\,216$" | true for round to nearest even; it is a tie and the page gives no reason. Rounding belongs to L7-46 to L7-49, so wording stop, no cap |
| 160 | "That is what IEEE 754 hardware stores" | holds for rounding to nearest, named in the sentence before; Slide 49 lists three other methods. Pointer outside the range: wording stop, no cap |
| 195 | "Hardware always restores another `1.` for normalized numbers" | holds, condition written |
| 196 | "a decoder reads that word as one of the special encodings" | holds (it is a NaN) |
| 201 | "cannot store $+2^{-128}$ at all and must collapse it to $0$" | true; "must" is not backed on the page (thin) |
| 215 | "Any pattern with that combination is a **denormalized number**" | holds |
| 218 | "values shrink in equal steps down to zero" | holds: steps of $2^{-149}$ |
| 219 | "leaving an empty hole from $0.5 \times 2^{-126}$ to $1.0 \times 2^{-126}$" | holds |
| 221 | "the smallest positive denormalized value" | holds |
| 233 | "Always use $1 - \text{Bias}$ for denormalized numbers" | holds |
| 238 | "maps every 32-bit or 64-bit word into five rows" | holds: the five conditions cover every pattern |
| 238 | "handles both cases" | count: the two questions name three cases (overflow, $1.0 / 0.0$, undefined). Wording stop |
| 248 | "always carry a hidden `1.`, so they can never equal zero" | holds |
| 254 | "the four non-negative numerical regions" | count holds: zero, denormalized, normalized, infinity |
| 261 | "sits immediately left of the smallest normalized value" | holds, and the drawing shows it |
| 194 | "Two encoding mistakes" | count holds |
| 294, 407 | state words in the Answers (normalized, denormalized, negative zero, positive infinity, NaN) | each matches the last step of its part |
| 417 | "The classmate is wrong." and "every negative actual exponent of a normalized number below every non-negative one" | holds: $-126$ to $-1$ map to $1$ to $126$, $0$ to $127$ map to $127$ to $254$ |
| 430 | "still reads `0x7F00 0000 > 0x0100 0000`" | holds |

Slide hedges: "significand $\approx 2.0$" kept; "approx $2^{-23}$" kept as "about"; "$\approx 6$ decimal digits" quoted. **No contradiction found, so no quoted pair is needed.**

## Repeat scan

| Main idea | Home | Other places | Verdict |
| :- | :- | :- | :- |
| Three fields, their widths and bit positions | bullets, lines 19 to 21 | key idea line 14 (plain view); figure (picture); Given of the example; decode card step 1 (reference) | no repeat |
| Hidden bit | `Fraction` bullet, line 20 | key idea line 14 (plain view, same reason in the same words: candidate); pitfall line 195 (mistake view); line 248 (new consequence) | candidate, accepted as plain view |
| Bias and why biased | lines 21 to 25 | Question 3 (practice view, argument from the other side) | no repeat |
| Exponents $0$ and $255$ reserved, $1$ to $254$ normalized | line 56 (Slide 20) | line 23: "Because the all-zero and all-one exponent patterns are reserved for special values, 8-bit normalized exponents run from $1$ to $254$." | **Repeat 1.** Same fact, same form, both in full. Keep line 56; at line 23 keep one clause ("normalized exponents run from 1 to 254, as the range section shows") |
| Normalized value formula | $2.5$ walk (shown) and formula box line 33 (formal) | figure boxes (picture); table bullet line 250 (reference); decode card line 302 writes the formula in full again | **Repeat 3** (mildest): formal view twice, with the denormalized one below |
| Denormalized formula, $1 - \text{Bias}$ | $2^{-128}$ case (shown), formula box line 225 (formal, tied to the case) | pitfall line 233 (mistake view); table bullet line 249 (reference); decode card line 301 writes it in full again; Question 2 (b) (practice) | part of Repeat 3. Keep the boxes; in the card write "evaluate with the denormalized value formula" and "the normalized value formula" as links |
| Range endpoints | steps lines 58 to 85 | table line 89 (collection); check; figure labels | no repeat (three appearances) |
| Infinity and NaN, with their instances | bullets lines 251, 252 | opening line 238: "a product like $10^{25} \times 10^{25} = 10^{50}$ overflows ... or when code divides $1.0 / 0.0$? ... $0 / 0$ or $\infty - \infty$ ... Reserving the all-one exponent handles both cases by adding infinity and **Not a Number (`NaN`)**" | **Repeat 2.** The opening already answers its own questions; the bullets then give the same four instances again. Keep the questions in the opening without the answer sentence, or keep the instances only in the bullets |
| Step $2^{-149}$ | line 218: "one step of $2^{-23} \times 2^{-126} = 2^{-149}$" | line 222: "$2^{-23} \times 2^{-126} = 2^{-149}$" | candidate: the same product computed twice four lines apart. At line 222 write "the step $2^{-149}$ from above" |
| Encoding procedure | card line 133 | $+1.5$ (smallest case), $0.1$ (new branch), $-0.75$ (slide's example), Question 1 (practice) | no repeat: each run fires different branches |
| Problem statement (integers cannot hold fractions or huge values) | line 7 | chapter opener line 3 says it in general words one paragraph earlier | candidate, outside the section proper |

Firm repeats: **3** (1 and 2 are clear, 3 is mild). The limit "three or more repeats: F at most 7" is applied. If a later judge rules repeat 3 a view, F stays at 7 on the thin spots listed below.

## Branch tables (path check)

Encoding card (`#l7-ieee754-encode-steps`):

| Id | Branch or exit | Fired in the text | Fired in a question |
| :- | :- | :- | :- |
| E1 | Step 1, positive | $+1.5$, $0.1$ | Question 1 |
| E2 | Step 1, negative | $-0.75$ example | |
| E3 | Step 2, magnitude at least 2 | (only the informal $2.5$ before the card) | Question 1 ($k = 3$) |
| E4 | Step 2, at least 1 and below 2 | $+1.5$ | |
| E5 | Step 2, below 1 | $-0.75$ ($k = 1$), $0.1$ ($k = 4$) | |
| E6 | Step 3, single | all | Question 1 (a) |
| E7 | Step 3, double | $-0.75$ | Question 1 (b) |
| E8 | Step 4, fraction fits, pad with zeros | $+1.5$, $-0.75$ | Question 1 |
| E9 | Preamble: fraction too long, round | $0.1$ (round up only) | |
| E10 | Preamble: "Rounding up can carry into `Exponent`" | **nothing** | **nothing** |

Decoding card (`#l7-ieee754-decode-steps`):

| Id | Branch | Fired in the text | Fired in a question |
| :- | :- | :- | :- |
| D1 | `Exponent` 0, `Fraction` 0: zero | | Question 2 (c), $-0$ |
| D2 | `Exponent` 0, `Fraction` non-zero: denormalized | (the $2^{-128}$ case in the formula box) | Question 2 (b) |
| D3 | `Exponent` 1 to 254: normalized | example (a) | Question 2 (a), negative with a two-bit fraction |
| D4 | all ones, `Fraction` 0: infinity | example (b) | |
| D5 | all ones, `Fraction` non-zero: NaN | | Question 2 (d) |

Paths:

| Block | Path, or the argument asked for | New against the rows above |
| :- | :- | :- |
| $+1.5$ small case | E1, E4, E6, E8 | first row |
| $0.1$ case | E1, E5, E6, E9 | E5, E9 |
| $-0.75$ example | E2, E5, E6 and E7, E8 | E2, E7 |
| Decode example | D3, D4 | first decode row |
| Question 1 | E1, E3, E6 and E7, E8 | E3, with an integer part and repeated doubling together |
| Question 2 | D3, D2, D1, D5 | D2, D1, D5 |
| Question 3 (conceptual) | What breaks if the exponent is two's complement | The text says biased exponents make unsigned comparison work; it never shows the other design failing. New argument, fresh case ($0.25$ and $4.0$), common wrong answer named |

Findings: E10 is never fired (limit on C). The round-down and tie sides of E9 are not fired either, but the card hands rounding to Slides 46 to 49, which is the expected pointer for this pilot. No question replays a worked path. There is no question on the range or precision calculations (thin under C; the spec gives every calculation at least one question).

## Redo test

1. **Original inputs.** Covered the solution of the $-0.75$ example and encoded it from the card alone: $S = 1$; $0.75 = 0.11_2 = 1.1_2 \times 2^{-1}$ by the "strictly less than 1" branch; $126 = 0111\,1110_2$ and $1022 = 011\,1111\,1110_2$; `Fraction` `1` then zeros; `0xBF40 0000` and `0xBFE8 0000 0000 0000`. **Succeeded.**
2. **Changed inputs, another branch.** $-6.25$: $110.01_2 = 1.1001_2 \times 2^{2}$ by the "at least 2" branch, `Exponent` $129$, word `0xC0C8 0000` (double `0xC019 0000 0000 0000`). Matches the script. **Succeeded** from the card alone.
3. **A number whose binary fraction does not terminate.** $+0.3$ in single precision, using only lines 150 to 160 as the pattern: doubling gives $0.0\,1001\,1001\ldots_2$, normalized $1.0011\,0011\ldots_2 \times 2^{-2}$, `Exponent` $125 = 0111\,1101_2$, first 23 bits `0011 0011 0011 0011 0011 001`, leftover `1001...`, above `1000...`, so add 1: `0x3E99 999A`. Matches the script. **Succeeded.** Also $0.1$ in double: `0x3FB9 9999 9999 999A`, succeeded.
4. **Where the notes did not tell me what to do.** $+0.7$: the leftover bits start with `0011...`, below half. The page only shows the case "exceed half a step", so "leave the kept bits as they are" has to be inferred from the words "rounding to nearest" (`0x3F33 3333`). A leftover of exactly `1000...0` (a tie) is not covered at all; the card points to Slides 46 to 49 for it. And when all kept bits are `1` and the rounding goes up, the card says a carry "can" reach `Exponent` but never shows the result.
5. **Decoding with changed inputs.** `0x0000 0001` (smallest denormalized), `0xFF80 0000` ($-\infty$), `0x3EA0 0000` ($0.3125$): all decoded from the decode card alone.

## Delete test (ten sentences by position) and thin spots

| Line | Sentence | What the reader loses | Verdict |
| :-: | :- | :- | :- |
| 9 | "Splitting it into powers of $2$ gives $2 + 0.5 = 10.1_2$." | picture | keep |
| 52 | "[Slide 20] and [Slide 21] call these endpoints **Smallest value** and **Largest value**." | place (the slide's token) | keep |
| 95 | "**Check.** The smallest and largest approximations must multiply to ..." | checkpoint | keep |
| 138 | "*Magnitude at least $2$:* move the binary point left by $k$ places ..." | fact | keep |
| 181 | "**Check.** Decode both packed words by summing their exponent bit place values:" | checkpoint (names the other route) | keep |
| 229 | "Applies when $\text{Exponent} = 0$ and $\text{Fraction} \neq 0$." | fact (condition) | keep |
| 267 | "**Given.** Two 32-bit single-precision hex words ..." | fact | keep |
| 310 | "Encode $+13.625$ in IEEE 754 representation." | the question | keep |
| 355 | "Classify each word using the encoding table and find its exact value ..." | the question | keep |
| 398 | "**Slice the fields.** $S = 0$, $\text{Exponent} = 1111\,1111_2 = \mathbf{255}$, ..." | fact | keep |

Ten of ten pass. Useless prose found outside the sample is listed in the next section.

Places where a needed sentence is missing:

1. Line 61: why the exponent is multiplied by $\log_{10} 2$. The identity $2^m = 10^{m \times \log_{10} 2}$ is never written, and nothing says that the split into "$0.0702 - 38$" is there to get a leading digit between 1 and 10.
2. Line 122: why doubling produces the bits. One sentence is missing: doubling moves the binary point one place to the right, so the digit that crosses it is the next bit.
3. Line 134 and line 160: the carry into `Exponent` is named and never followed; the cases "leftover below half" and "exactly half" are not stated even as a pointer of one clause.
4. Line 107: "Setting $10^{-d} = 2^{-n}$" has no reason (a number with $d$ decimal digits has steps of $10^{-d}$ relative to its size).
5. Line 204: "at the cost of fewer significant fraction bits" is not shown on the $2^{-128}$ case (two of the 23 bits are now leading zeros).
6. Line 148: "rounds it to $16\,777\,216$" gives no reason why down and not up.
7. Lines 150 to 160: the $0.1$ case ends with no check.

## Cold-read stops

| Line | Where I stopped | Kind |
| :-: | :- | :- |
| 14 | "floating-point word": the term is never defined in this file. It belongs to L7-18, which is not yet written, so it is noted and not weighed | term before definition |
| 17 to 21 | Line 14 says "sign, offset exponent, then fraction"; the bullets come as Sign, Fraction, Biased Exponent | order |
| 14, 21 | "offset exponent", "**Biased Exponent**", "the stored **Exponent** field", "biased `Exponent`": one field, several names | name |
| 19 | "magnitude" is used here and 20 times after, never glossed (size without the sign) | term |
| 20 | "`Fraction` names both those stored bits and the binary value" : one label, two declared meanings (the slide does the same, and the notes say so, which the standard allows) | name |
| 40 | "the same field colours as [Slide 23]": the reader is four slides before Slide 23 | pointer forward |
| 40 | The figure comes after the bullets that describe every bit position | figure placement |
| 54 | The helper fact stands before step 1, which does not use it; step 2 does | block placement |
| 61 | Why multiply by $0.30103$, why "$0.0702 - 38$" | missing reason |
| 64 | "those same three hops": I had to count which three | wording |
| 107 | "the same rounded counts" | two readings |
| 122 | Why the integer digit is the next bit | missing reason |
| 134 | "round at bit 23 or 52" and the carry, before any case rounds | card before its case |
| 156 | "(repeats the four-bit cycle `0011` from the second doubling)" | dense |
| 160 | "exceed half a step in the 23rd bit (`1000...`)"; no regrouped nibble string; two operations in one step | wording, skipped hop |
| 196 | "one of the special encodings in the table ahead": names a table the reader has not reached | pointer forward |
| 238 | "handles both cases" after three cases | count |
| 276, 373 | Three results sliced in one line ($S$, `Exponent`, `Fraction`) | step line |
| 292, 404, 417 | Sentences of 30 words and more with two brackets | length |

## Figures and widget

- **`l7-ieee754-format`.** Drawing: a 32-bit strip and a 64-bit strip; $S$ in blue, `Exponent` in green, `Fraction` in red; grey indices 31, 30, 23, 22, 0 and 63, 62, 52, 51, 0; labels "1 bit", "8 bits (Bias = 127)", "23 bits", "11 bits (Bias = 1023)", "52 bits"; a bottom row of three tinted boxes $(-1)^S$, $(1 + \text{Fraction})$, $2^{\text{Exponent} - \text{Bias}}$. The note says exactly this ("Grey numbers above each strip give the bit indices, and coloured labels below give field widths and biases. The three tinted boxes along the bottom trace how each coloured field enters the normalized value formula.") and every statement matches the drawing. Three parts present: what it shows, how to read it, a thing to find ("locate the bit index of $S$, the bit range and bias of `Exponent`, and the bit range of `Fraction`"). The claim "same field colours as Slide 23" is true (blue 1, green exponent bits, red fraction bits on the slide). Faults: placement (above), and the bottom row shows the formula a second time directly under the formula box.
- **`l7-ieee754-numberline`.** Drawing: an axis with a violet dot at $0$ (`Exponent` = 0, `Fraction` = 0), an amber band "Denormalized" (`Exponent` = 0, `Fraction` not 0, hidden bit = 0), a blue band "Normalized" (`Exponent` = 1 to 254, hidden bit = 1), a violet dot at $+\infty$ (`Exponent` = 255, `Fraction` = 0), tick labels $2^{-149}$ ($\approx 1.4 \times 10^{-45}$), $(1 - 2^{-23}) \times 2^{-126}$, $1.0 \times 2^{-126}$ ($\approx 1.2 \times 10^{-38}$), $(2 - 2^{-23}) \times 2^{127}$ ($\approx 3.4 \times 10^{38}$), and a violet box "NaN (not on the number line): `Exponent` = 255, `Fraction` not 0". The note matches on every point, including the thing to find ("the vertical line where amber meets blue"). Every label was taught before the figure. Placement is right: after the table and its bullets, with an introducing sentence. Small point: blue means $S$ in the first figure and the normalized band in the second.
- **Widget (`ieee754 preset=l7-23`).** The one line is inside the block: "Inspect the bit fields of `-0.75`, then enter `+1.5` and `-6.25` to watch the sign, biased exponent, and fraction bits change while `1.` stays hidden." It says what to try and what to watch, is not said again in the prose above, and gives away no question. Good. ($-6.25$ = `0xC0C8 0000`, so the preset value is a fair one.)
- The slide's table is also a Markdown table. Pass.

## Lists asked for

### Useless prose or repeats that can be cut without losing explanation

1. Line 264: "Decode two single-precision words by hand first: one normalized word and one infinity word." An announcement of a block whose title says the same.
2. Line 23, first half: "Because the all-zero and all-one exponent patterns are reserved for special values, 8-bit normalized exponents run from $1$ to $254$." Told again at line 56. Keep one clause here.
3. Line 238, last answer sentence, or the instances in lines 251 and 252: "$10^{50}$", "$1.0 / 0.0$", "$0 / 0$", "$\infty - \infty$" each appear twice within 15 lines.
4. Lines 301 and 302: both value formulas written in full inside the decode card; name the two formula boxes.
5. Line 222: "$2^{-23} \times 2^{-126} = 2^{-149}$" four lines after the same product.
6. Line 99, second half: "which catches a slip in either exponent or leading digit." This is the writer's hand-in note for the check, not something the student needs.
7. Twelve brackets "(an addition ...)" at lines 25, 54, 61, 105, 107, 116, 124, 146, 217, 221, 248, 251. The label is required once per addition, but as written it is the most frequent phrase of the section. Where a whole paragraph is an addition, one clause at its start is enough ("The slides do not show this:").
8. Line 40 and the figure's bottom row: the formula appears in the box and again in the drawing right under it. Solved by moving the figure up (fix 4).

### Passages still too thin or skipping steps

1. Line 61: "Turn $2^{-126}$ into base 10 using $\log_{10} 2 \approx 0.30103$ (an addition): $-126 \times 0.30103 \approx -37.9298 = 0.0702 - 38$." Missing: $2^{-126} = 10^{-126 \times \log_{10} 2}$, and why the fraction is made positive.
2. Line 122: "Multiply the fractional part by $2$ and record the integer digit (`0` or `1`) as the next binary bit." What, not why.
3. Line 160: "packs to `0 01111011 10011001100110011001100`, or `0x3DCC CCCC`". The eight nibbles `0011 1101 1100 1100 1100 1100 1100 1100` are not written; truncating and rounding share one step; no check follows.
4. Line 134: "Rounding up can carry into `Exponent` if all kept fraction bits are `1`." Named, never run.
5. Line 160: only "exceed half" is shown. One clause each for "below half: keep the bits" and "exactly half: Slides 46 to 49" would close the redo gap.
6. Line 107: "Setting $10^{-d} = 2^{-n}$ and taking $\log_{10}$ of both sides".
7. Line 148: "so single precision rounds it to $16\,777\,216$."
8. Line 204: "at the cost of fewer significant fraction bits."
9. Lines 50 to 112: no question on range or precision. A made-up small format would be a new path (fix 5).
10. Question 2, checks (c) and (d): they read the same fields again and do not test anything.

### Confusing order, or terms used before their definition

1. Lines 19 to 21: bullets in the order Sign, Fraction, Biased Exponent, against the layout order stated at line 14 and drawn in the figure.
2. Line 40: the format figure after the bullets and the formula, not where the layout is built.
3. Line 54: the helper fact two blocks before the step that uses it.
4. Line 134: the card's rounding sentences before the $0.1$ case; "round" is used as an operation before it is shown.
5. Lines 126 to 188: the slide's own example ($-0.75$) is the third encoding the reader meets. The order small case, card, non-terminating case, slide example is defensible, but the slide panel shows L7-23 from line 114 while the reader works through $0.3125$, $1.5$, $2^{-30}$ and $0.1$ first.
6. Line 196: "the table ahead".
7. Line 40: "the same field colours as [Slide 23]" before Slide 23.
8. Line 14: "floating-point" (owned by L7-18, not yet written). Line 19: "magnitude".
9. Step notation changes: "integer digit `0`, remainder $0.625$" at line 117, "$\to$ `0`, remainder $0.2$" at line 152. And the $0.1$ case sets $S$ in its step 2, while the card sets it in step 1.

## Quick Revision: IEEE 754 Representation (recap line only)

- **Recall:** pass. All seven rows are facts the section taught (field widths, biases, normalized formula, normalized range, relative precision with digit counts, denormalized formula, the special values). Nothing new.
- **Correctness:** pass. $1 / 8 / 23$ and $1 / 11 / 52$; $127$ and $1023$; both formulas; $1.2 \times 10^{-38}$ to $3.4 \times 10^{38}$ and $2.2 \times 10^{-308}$ to $1.8 \times 10^{308}$; $2^{-23}$ with about 6 digits and $2^{-52}$ with about 16; $1 - 1023 = -1022$; maximum `Exponent` $2047$. All right.
- **Links:** pass. `#l7-ieee754-representation`, `#l7-ieee754-range`, `#l7-ieee754-precision`, `#l7-ieee754-denormalized` and `#l7-ieee754-encoding-table` all exist and each lands on the block that teaches its row.
- **Recap verdict: pass.** The term cards under it were read with the section: all fifteen card texts are correct, and every "Defined at" anchor exists.

## Short checklist

| # | Question | Answer |
| :-: | :- | :- |
| 1 | Every heading opens with a plain sentence | yes |
| 2 | Problem before definition | yes |
| 3 | Small case before the general rule and before every steps card | no: the rounding sentences of the encode card (line 134) precede the $0.1$ case |
| 4 | Formal statement last, in one place, tied to the example | no: both formulas again in the decode card (lines 301, 302) |
| 5 | Steps are a real sequence, alternatives inside one step | yes |
| 6 | Every worked example has all seven parts | no: the $0.1$ case (lines 150 to 160) has no check; boxed examples and solutions yes |
| 7 | One chain per line, one operation per `=` | no: lines 160, 276, 373 |
| 8 | Every number traceable | yes |
| 9 | Repeated work written every time | yes |
| 10 | Each step says why | no: lines 61, 107, 122 |
| 11 | Decisions show candidates | yes (each classification shows its test) |
| 12 | Every check could fail | no: Question 2 checks (c) and (d) |
| 13 | Every question takes a new path | yes |
| 14 | Every branch and exit fired | no: carry into `Exponent` (line 134) |
| 15 | Parts lettered once, questions after their methods | yes |
| 16 | Every slide point adds something | yes |
| 17 | Notation changes mapped once | yes |
| 18 | Every term defined at first use | no: "floating-point" (line 14), "magnitude" (line 19), "round" as an operation (line 134) |
| 19 | One name, one meaning | no: the exponent field has three names; `Fraction` has two declared meanings |
| 20 | One idea per sentence, about 25 words | no: lines 238, 292, 404, 417 |
| 21 | Sample passes the delete test, no needed sentence missing | sample yes; missing sentences no (seven listed) |
| 22 | One home per idea | no: three repeats |
| 23 | Every case worked once, results at most three times | yes |
| 24 | Strong sentences hold, slide hedges kept | yes (three wording stops, none inside the slide range) |
| 25 | Figures before the lines that read them, three-part notes, widget line inside | no for the format figure's place; notes and widget yes |
| 26 | Same names in text, tables, figures, widget | yes |
| 27 | Every number recomputed and correct | yes |

## Verdict

**Not a pass.** Score before limits and caps 8.1; after limits and caps **8.1**; no cap applied; lowest criterion **F = 7** (B, C, E and G at 8; A and D at 9). The pass line is 9.0 with no criterion below 8.

What is already at the standard and should not be touched: the denormalized subsection (problem on $2^{-128}$, shift shown, the two choices of exponent compared, pitfall with numbers), the $-0.75$ example, Question 3 with its common wrong answer, the note on the slide's uneven rounding of $6.9$ and $15.6$, the remark on $2^{-30}$ and $2^{24} + 1$, and both figure notes.

## Top 5 fixes that would bring it to 10

1. **Tell each idea once (F, limit removed).** Line 23: keep only "normalized exponents run from 1 to 254" as a clause and leave the reserving to line 56. Line 238: end the opening on the questions and let the bullets answer, or keep the four instances only in the opening. Decode card lines 301 and 302: "evaluate it with the denormalized value formula" and "with the normalized value formula", as links to the two boxes. Line 222: "the step $2^{-149}$ found above". Cut line 264. Cut the second half of line 99.
2. **Add the three missing reasons (C, F).** Before line 61, one sentence: "A power of 2 becomes a power of 10 through $2^m = 10^{m \times \log_{10} 2}$; we then split the exponent so that the first factor lies between 1 and 10." At line 122: "Doubling moves the binary point one place to the right, so the digit that crosses it is the next bit." At line 107: "A value with $d$ decimal digits can be told apart in steps of $10^{-d}$ of its size, so we set $10^{-d} = 2^{-n}$."
3. **Finish the $0.1$ case and fire or drop the carry (B, C limit removed, A).** Write the eight nibbles before the hex. Make truncating step 5 and rounding step 6. State the three outcomes in one line each: leftover above `1000...` adds 1, below it keeps the bits, exactly `1000...0` is the tie that Slides 46 to 49 settle. Add a check that decodes `0x3DCC CCCD` back (`Exponent` $123$, so $2^{-4}$; the value comes to $0.100\,000\,0015$, just above $0.1$, as a rounding up must). Then either run the carry with numbers on $2 - 2^{-25}$ (25 ones after `1.`, leftover `11` is above half, the 23 kept ones roll over, the result is $1.0_2 \times 2^{1}$ = `0x4000 0000`) or delete the sentence. Move both rounding sentences out of the card preamble to this place.
4. **Put the format figure where the layout is built (G limit removed, A, E).** Move `l7-ieee754-format` and its note to directly after line 17, drop the reference to Slide 23's colours to a clause in the $-0.75$ example where Slide 23 is open, and order the bullets $S$, `Exponent`, `Fraction` so each one points at its box. Use one name for the field: "the `Exponent` field (the slide's **Exponent**), which stores the biased exponent", and gloss "magnitude" once.
5. **Add the missing practice and tidy the box lines (C, B, E).** One question on range and precision that takes a new path, for example a 16-bit format with 5 exponent bits and 10 fraction bits: bias $2^4 - 1 = 15$, normalized `Exponent` $1$ to $30$, smallest $2^{-14} \approx 6.1 \times 10^{-5}$, largest $(2 - 2^{-10}) \times 2^{15} = 65\,504$, about $10 \times 0.3 = 3$ digits. Replace checks (c) and (d) of Question 2 with one line that says these two parts are classifications with nothing to compute, or test them by a real second route. Split the 30-word lines (417, 292, 404, 238), put each sliced field on its own line in the solutions (276, 373), replace "half a step in the 23rd bit" by "more than half of the last kept bit", fix "the same rounded counts" (say "7 and 16 when rounded to whole digits") and "both cases", and thin the twelve "(an addition)" brackets to one clause per added paragraph.
