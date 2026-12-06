# Arithmetic for Computers {slides:L7-1} {#l7-arithmetic-for-computers}

Computers store numbers as fixed patterns of bits and run arithmetic with logic-gate circuits. Fixed-width integers handle whole numbers well, yet scientific calculations also need fractions and values spanning hundreds of orders of magnitude.

## IEEE 754 Floating-Point Representation {slides:L7-19} {#l7-ieee754-representation}

Fixed-width 32-bit and 64-bit integers cannot hold fractions like $0.75$ or huge values like $6.02 \times 10^{23}$. In decimal scientific notation, you write one non-zero digit before the decimal point, a fraction after it, and a power of $10$. Binary works the same way around a **binary point**, which is the base-2 equivalent of a decimal point. Because the power of $2$ lets the binary point move left or right, this format is called **floating-point** representation. Places to the right of the binary point carry negative powers of $2$: the first place is $2^{-1} = 0.5$, the second is $2^{-2} = 0.25$, and the third is $2^{-3} = 0.125$.

Take the number $2.5$. Splitting it into powers of $2$ gives $2 + 0.5 = 10.1_2$. Moving the binary point one place left gives $1.01_2 \times 2^{1}$. A binary number in this form is **normalized**: its **significand** (the number before the power of $2$) has a single `1` before the binary point, so $1.0 \le |\text{significand}| < 2.0$. The power of $2$ is the **actual exponent** $e$ (here $e = 1$).

To store such numbers in a 32-bit or 64-bit word, the Institute of Electrical and Electronics Engineers defined the **IEEE 754** standard. It specifies a 32-bit format called **single precision** and a 64-bit format called **double precision**.

:::keyidea The design behind IEEE 754 {#l7-ieee754-idea}
Pack each floating-point word left to right: sign, exponent, then fraction. Drop the leading `1.` because every normalized binary number starts with it. Add a fixed offset to the exponent so stored exponents are unsigned integers.
:::

Each word is split into three fields, numbered from the leftmost bit down to bit 0 on the right. From left to right they are the sign bit $S$, `Exponent`, and `Fraction`. {{fig:l7-ieee754-format}} shows both layouts.

:::diagram l7-ieee754-format
IEEE 754 single-precision (32-bit) and double-precision (64-bit) field layouts with bit indices and field widths.
:::

:::explain
The top strip shows a 32-bit single-precision word and the bottom strip shows a 64-bit double-precision word. Read left to right: blue marks the 1-bit sign $S$, green marks `Exponent`, and red marks `Fraction`. Grey numbers above each strip give the bit indices, and coloured labels below give each field width. Now read the double-precision strip yourself: find the bit index of $S$, the bit range of `Exponent`, and the bit range of `Fraction`.
:::

Each coloured box in {{fig:l7-ieee754-format}} holds one piece of the number:

- **Sign bit ($S$, blue).** Bit 31 in single precision, or bit 63 in double precision. Here $S = 0$ means **non-negative** (positive or zero), and $S = 1$ means **negative**. Storing the sign separately lets positive and negative numbers share the same **magnitude** (size without the sign) range.
- **`Exponent` (green).** 8 bits at positions 30 to 23 in single precision, or 11 bits at positions 62 to 52 in double precision. Rather than storing $e$ in two's complement (signed integer coding where negative numbers start with `1` bits), IEEE 754 adds a constant offset called the **Bias**. The `Exponent` field stores the unsigned integer $\text{Exponent} = e + \text{Bias}$.
- **`Fraction` (red).** 23 bits at positions 22 to 0 in single precision, or 52 bits at positions 51 to 0 in double precision. In binary, the only non-zero digit is `1`, so every normalized significand begins with `1.`. Storing that digit would waste a bit that never changes. Instead, IEEE 754 omits it as a **hidden bit** and stores only the bits after the binary point. In these notes, `Fraction` names both those stored bits and the binary value $0.\text{bits}_2$ they stand for. When hardware reads the word, it restores `"1."` in front: for $2.5$, `Fraction` stores `0100...00`, which stands for $0.01_2 = 2^{-2} = 0.25$, giving significand $1 + 0.25 = 1.25$.

Single precision uses $\text{Bias} = 2^{7} - 1 = 127$, and double precision uses $\text{Bias} = 2^{10} - 1 = 1023$. In single precision, normalized `Exponent` values run from $1$ to $254$ (as the next subsection shows). Setting $\text{Bias} = 127$ puts it just below the middle of $1$ to $254$, so negative and positive actual exponents split nearly evenly.

For our $2.5$ example ($e = +1$), single precision stores $\text{Exponent} = 1 + 127 = 128 = 1000\,0000_2$. Beyond the slides, biased notation has a hardware payoff: adding the bias turns negative normalized exponents into smaller unsigned integers than positive ones. That lets hardware compare two positive normalized numbers as ordinary unsigned integers.

Now combine all three fields of $2.5$ to recover its real value ($x$):
- Sign factor: $(-1)^0 = +1$.
- Significand: $1 + 0.25 = 1.25$.
- Power of $2$: $2^{128 - 127} = 2^{1} = 2$.
- Product: because the sign is positive, $1.25 \times 2 = 2.5$.

:::formula Normalized IEEE 754 value {#l7-ieee754-norm-formula}
$$
x = (-1)^S \times (1 + \text{Fraction}) \times 2^{(\text{Exponent} - \text{Bias})}
$$
Here $x$ is the real value, $S$ is $0$ or $1$, $\text{Fraction}$ is $0.\text{bits}_2$, $\text{Exponent}$ is the unsigned exponent field, and $\text{Bias}$ is the format's bias.
:::

### Single and Double Precision Range {slides:L7-20} {#l7-ieee754-range}

Knowing the bit widths lets you compute the smallest and largest magnitudes a normalized floating-point word can hold. [Slide 20](#slide:L7-20) and [Slide 21](#slide:L7-21) call these endpoints **Smallest value** and **Largest value**. We call them normalized magnitudes here because both signs $\pm$ exist, and [denormalized numbers](#l7-ieee754-denormalized) (special encodings with hidden bit `0`) reach even smaller magnitudes.

In single precision, the 8-bit `Exponent` runs from $0$ (`0000 0000`) to $255$ (`1111 1111`). Both all-zero and all-one patterns are reserved for special values, leaving `Exponent` $= 1$ to $254$ for normalized numbers ([Slide 20](#slide:L7-20)).

The slides print decimal approximations without showing the base-10 conversion. A power of $2$ becomes a power of $10$ through $2^m = 10^{m \times \log_{10} 2}$ (for an integer $m$, with $\log_{10} 2 \approx 0.30103$). Splitting $m \times 0.30103$ into a positive fraction plus an integer exponent gives a leading factor between $1$ and $10$, which a calculator evaluates as $10^{\text{fraction}}$.

1. **Smallest normalized magnitude in single precision.** Choose the smallest allowed exponent and the smallest fraction.
   - `Exponent` $= 0000\,0001_2 = 1$, so $e = 1 - 127 = -126$.
   - `Fraction` $= 000\ldots 00_2 = 0$, so the significand is $1 + 0 = 1.0$.
   - Base-10 exponent: $-126 \times 0.30103 \approx -37.9298 = 0.0702 - 38$.
   - On a calculator, $10^{0.0702} \approx 1.175$, so $\pm 1.0 \times 2^{-126} \approx \pm 10^{0.0702} \times 10^{-38} \approx \pm 1.175 \times 10^{-38} \approx \mathbf{\pm 1.2 \times 10^{-38}}$.

For the largest fraction, note one extra helper fact beyond the slides: in 3 bits, $0.111_2 + 0.001_2 = 1.000_2$, so $0.111_2 = 1 - 2^{-3}$. In the same way, 23 ones after the binary point equal $1 - 2^{-23}$, and 52 ones equal $1 - 2^{-52}$.

2. **Largest normalized magnitude in single precision.** Choose the largest allowed exponent and the largest fraction.
   - `Exponent` $= 1111\,1110_2 = 254$, so $e = 254 - 127 = +127$.
   - `Fraction` $= 111\ldots 11_2 = 1 - 2^{-23}$, so the significand is $1 + (1 - 2^{-23}) = 2 - 2^{-23} \approx 2.0$.
   - Approximate $2.0 \times 2^{+127} = 2^{128}$: $128 \times 0.30103 \approx 38.5318 = 0.5318 + 38$.
   - On a calculator, $10^{0.5318} \approx 3.403$, so $\pm (2 - 2^{-23}) \times 2^{+127} \approx \pm 3.403 \times 10^{+38} \approx \mathbf{\pm 3.4 \times 10^{+38}}$.

{slides:L7-21}

Double precision gives `Exponent` 11 bits, running from $0$ (`000 0000 0000`) to $2047$ (`111 1111 1111`). Reserving $0$ and $2047$ leaves `Exponent` $= 1$ to $2046$ ([Slide 21](#slide:L7-21)):

1. **Smallest normalized magnitude in double precision.**
   - `Exponent` $= 000\,0000\,0001_2 = 1$, so $e = 1 - 1023 = -1022$.
   - `Fraction` $= 000\ldots 00_2 = 0$, so the significand is $1.0$.
   - Base-10 exponent: $-1022 \times 0.30103 \approx -307.6527 = 0.3473 - 308$.
   - On a calculator, $10^{0.3473} \approx 2.225$, so $\pm 1.0 \times 2^{-1022} \approx \pm 2.225 \times 10^{-308} \approx \mathbf{\pm 2.2 \times 10^{-308}}$.
2. **Largest normalized magnitude in double precision.**
   - `Exponent` $= 111\,1111\,1110_2 = 2046$, so $e = 2046 - 1023 = +1023$.
   - `Fraction` $= 111\ldots 11_2 = 1 - 2^{-52}$, so the significand is $2 - 2^{-52} \approx 2.0$.
   - Approximate $2.0 \times 2^{+1023} = 2^{1024}$: $1024 \times 0.30103 \approx 308.2547 = 0.2547 + 308$.
   - On a calculator, $10^{0.2547} \approx 1.798$, so $\pm (2 - 2^{-52}) \times 2^{+1023} \approx \pm 1.798 \times 10^{+308} \approx \mathbf{\pm 1.8 \times 10^{+308}}$.

Adding 3 extra exponent bits (from 8 to 11) expands the decimal range from $10^{\pm 38}$ to $10^{\pm 308}$.

| Range property | Single precision | Double precision |
| :- | :-: | :-: |
| Normalized `Exponent` field | $1$ to $254$ | $1$ to $2046$ |
| Actual exponent $e$ | $-126$ to $+127$ | $-1022$ to $+1023$ |
| Normalized magnitude range | $\approx 1.2 \times 10^{-38}$ to $3.4 \times 10^{+38}$ | $\approx 2.2 \times 10^{-308}$ to $1.8 \times 10^{+308}$ |

**Check.** The smallest and largest approximations must multiply to $2^{-126} \times 2^{128} = 2^{2} = 4$ in single precision, and $2^{-1022} \times 2^{1024} = 2^{2} = 4$ in double precision:
- Single: $(1.175 \times 10^{-38}) \times (3.403 \times 10^{38}) = 1.175 \times 3.403 \approx 4.00$.
- Double: $(2.225 \times 10^{-308}) \times (1.798 \times 10^{308}) = 2.225 \times 1.798 \approx 4.00$.

Both products hit $4.00$.

### Relative Precision {slides:L7-22} {#l7-ieee754-precision}

Range tells you how large or small a number can be, while **relative precision** tells you how many significant digits stay accurate across that range. Because normalization pins the leading `1` right before the binary point, no fraction bits are spent on leading zeros. As [Slide 22](#slide:L7-22) states, **all fraction bits are significant**.

To see relative precision on real numbers (an addition beyond the slides), look at two pairs in single precision. Right at $1.0$, flipping the rightmost bit of the 23-bit `Fraction` adds $2^{-23} \approx 0.000\,000\,12$, giving the next representable number $1.000\,000\,12$. The step divided by the value is $2^{-23} / 1.0 = 2^{-23}$, and the seventh decimal place is the first that can differ. Now jump to $8.0 = 1.0_2 \times 2^{3}$: the next representable number is $(1 + 2^{-23}) \times 8 = 8 + 8 \times 2^{-23} \approx 8.000\,000\,95$. The absolute gap is 8 times wider, yet the step divided by the value is still $(8 \times 2^{-23}) / 8 = 2^{-23}$.

In general, the relative step between adjacent normalized numbers is about $2^{-23}$ in single precision and $2^{-52}$ in double precision. Why does [Slide 22](#slide:L7-22) convert $n$ fraction bits into $d$ decimal digits by multiplying by $\log_{10} 2$? A value with $d$ decimal digits can be told apart in steps of $10^{-d}$ of its size. Setting $10^{-d} = 2^{-n}$ and taking $\log_{10}$ of both sides gives $d = n \times \log_{10} 2$. The slide approximates $\log_{10} 2 \approx 0.3$ (using $0.30103$ gives 7 and 16 when rounded to whole digits):

- **Single precision ($n = 23$):** $23 \times \log_{10} 2 \approx 23 \times 0.3 = 6.9$. That captures 6 full decimal digits reliably and falls just short of 7. The slide writes: **approx 6 decimal digits of precision**.
- **Double precision ($n = 52$):** $52 \times \log_{10} 2 \approx 52 \times 0.3 = 15.6$. The slide writes: **approx 16 decimal digits of precision**.

Notice that the slide rounds $6.9$ down to 6 and $15.6$ up to 16; keep the slide's 6 and 16 in mind for exams. In practice, a calculation that needs 10 accurate decimal digits loses about $10 - 6 = 4$ digits in single precision and needs double precision instead.

### Encoding a Decimal Number into IEEE 754 {slides:L7-23} {#l7-ieee754-encoding-example}

Some fractions split into powers of $2$ by eye ($0.75 = 0.5 + 0.25$), while others do not. The slides do not teach how to convert a general fraction or write hex words, so start with those two small tools. Try converting $0.3125$ to binary by doubling it step by step:
1. $0.3125 \times 2 = 0.625$: integer digit `0`, remainder $0.625$.
2. $0.625 \times 2 = 1.25$: integer digit `1`, remainder $0.25$.
3. $0.25 \times 2 = 0.5$: integer digit `0`, remainder $0.5$.
4. $0.5 \times 2 = 1.0$: integer digit `1`, remainder $0$ (stop).

Reading the integer digits top to bottom gives $0.3125_{10} = 0.0101_2$ (check: $2^{-2} + 2^{-4} = 0.25 + 0.0625 = 0.3125$). This method is **repeated doubling**. Why does it work? Doubling a binary fraction moves its binary point one place to the right, so the digit that crosses the binary point is the next bit. Keep only the new fractional remainder for the next step, and stop when it hits $0$.

To write 32-bit or 64-bit words compactly, group the bits into 4-bit **nibbles**. Replace each nibble with one base-16 digit, called **hexadecimal** and shortened to **hex**. Digits `0` to `9` stand for $0$ to $9$, digits `A` to `F` stand for $10$ to $15$, and the prefix **`0x`** marks hex.

Before writing the general steps, encode a simple number, $+1.5$, in single precision:
1. Positive number, so $S = 0$.
2. $1.5 = 1 + 0.5 = 1.1_2 \times 2^0$, already normalized with $e = 0$.
3. `Exponent`: $0 + 127 = 127$. Because $128 = 2^7 = 1000\,0000_2$, subtracting $1$ leaves seven `1` bits: $127 = 2^7 - 1 = 0111\,1111_2$.
4. Dropping `1.` leaves `Fraction` $= 1000\ldots 00_2$ (`1` followed by 22 zeros).
5. Packing gives `0 01111111 1000...00`. Regrouping into nibbles gives `0011 1111 1100 0000 ...`, where `0011` $= 3$, `1111` $= 15 =$ `F`, and `1100` $= 12 =$ `C`, so $+1.5$ is `0x3FC0 0000`.

:::steps Encoding a finite normalized binary fraction in IEEE 754 {#l7-ieee754-encode-steps}
This procedure covers non-zero numbers whose normalized form $1.\text{fraction}_2 \times 2^e$ has $e$ in the normalized range. It requires at most 23 bits after the leading `1.` in single precision, or 52 in double.

1. **Set the sign bit $S$.** Write $S = 0$ if the number is positive, or $S = 1$ if it is negative.
2. **Convert the magnitude to binary and normalize it to $1.\text{fraction}_2 \times 2^e$.** Use powers of $2$ or repeated doubling for the fraction, and let $k$ be the number of places you move the binary point.
   - *Magnitude at least $2$:* move the binary point left by $k$ places until one `1` sits to its left; set $e = +k$.
   - *Magnitude at least $1$ and strictly less than $2$:* the binary point stays put; set $e = 0$.
   - *Magnitude strictly less than $1$:* move the binary point right by $k$ places past the first `1`; set $e = -k$.
3. **Compute `Exponent`.** Add $127$ for single precision or $1023$ for double precision to $e$. Write the sum in unsigned binary: 8 bits for single, or 11 bits for double.
4. **Build `Fraction`.** Drop the leading `1.` and pad with trailing zeros to fill all 23 single-precision bits or 52 double-precision bits.
5. **Pack the word and group into hex.** Pack $S$, `Exponent`, and `Fraction` left to right. Optionally split into 4-bit nibbles and convert each nibble to a hex digit.
:::

:::example Representing -0.75 in single and double precision {#l7-ex-neg-075}
**Given.** Decimal value $x = -0.75$ from [Slide 23](#slide:L7-23), which uses blue for $S$, green for `Exponent`, and red for `Fraction` just as {{fig:l7-ieee754-format}} does. Single precision uses 8 exponent bits, $\text{Bias} = 127$, and 23 fraction bits. Double precision uses 11 exponent bits, $\text{Bias} = 1023$, and 52 fraction bits.

**Find.** The IEEE 754 single-precision and double-precision bit patterns and hexadecimal words for $-0.75$.

**Method.** Follow the five encoding steps in order: sign, binary magnitude and normalization, `Exponent`, padded `Fraction`, then pack into hex.

1. **Set the sign bit.** Because $-0.75 < 0$, set $S = \mathbf{1}$.
2. **Convert the magnitude and normalize.** Split $0.75$ into negative powers of $2$: $0.75 = 0.5 + 0.25 = 2^{-1} + 2^{-2} = 0.11_2$. Because $0.75 < 1$, move the binary point $1$ place right past the first `1`: $0.11_2 = 1.1_2 \times 2^{-1}$. Together with the sign, $-0.75 = (-1)^1 \times 1.1_2 \times 2^{-1}$, so $e = \mathbf{-1}$.
3. **Compute `Exponent`.**
   - Single: $\text{Exponent} = -1 + 127 = 126$. Subtracting $1$ from $127 = 0111\,1111_2$ gives $\mathbf{0111\,1110_2}$.
   - Double: $\text{Exponent} = -1 + 1023 = 1022$. Because $1023 = 2^{10} - 1 = 011\,1111\,1111_2$, subtracting $1$ gives $\mathbf{011\,1111\,1110_2}$.
4. **Build `Fraction`.** Drop the leading `1.` from $1.1_2$, leaving a single `1` bit, and pad with zeros:
   - Single (23 bits): `1` followed by $23 - 1 = 22$ zeros, `1000 0000 0000 0000 0000 000`.
   - Double (52 bits): `1` followed by $52 - 1 = 51$ zeros, `1000...00`.
5. **Pack and group into hex.**
   - Single (32 bits): `1 01111110 1000...00` regroups as `1011 1111 0100 0000 0000 0000 0000 0000`. Convert the non-zero nibbles: `1011` $= 8 + 2 + 1 = 11 =$ `B`, `1111` $= 15 =$ `F`, `0100` $= 4$, giving **`0xBF40 0000`**.
   - Double (64 bits): `1 01111111110 1000...00` regroups as `1011 1111 1110 1000` followed by twelve `0000` nibbles. Convert the new non-zero nibbles: `1110` $= 8 + 4 + 2 = 14 =$ `E` and `1000` $= 8$, giving **`0xBFE8 0000 0000 0000`**.

**Check.** Decode both packed words by summing their exponent bit place values:
- Single `Exponent` `0111 1110`: $64 + 32 + 16 + 8 + 4 + 2 = 126$, so $e = 126 - 127 = -1$.
- Double `Exponent` `011 1111 1110`: $512 + 256 + 128 + 64 + 32 + 16 + 8 + 4 + 2 = 1022$, so $e = 1022 - 1023 = -1$.
- Significand from `Fraction` `1000...00`: $1 + 2^{-1} = 1 + 0.5 = 1.5$.
- Value with $S = 1$: $-1 \times 1.5 \times 2^{-1} = -1.5 / 2 = -0.75$.

**Answer.** In single precision, $-0.75$ is **`1 01111110 1000...00`** (`0xBF40 0000`), and in double precision it is **`1 01111111110 1000...00`** (`0xBFE8 0000 0000 0000`), matching both strings printed on [Slide 23](#slide:L7-23).
:::

:::widget ieee754 preset=l7-23
Inspect the bit fields of `-0.75`, then enter `+1.5` and `-6.25` to watch the sign, `Exponent`, and `Fraction` bits change while `1.` stays hidden.
:::

:::pitfall Two encoding mistakes to avoid {#l7-ieee754-encode-pitfalls}
- **Keeping the leading `1.` inside `Fraction`.** Because $1.5 = 1.1_2 \times 2^0$, it is tempting to write `1100...0` into `Fraction`. Hardware always restores another `1.` for normalized numbers, so `1100...0` decodes as $1.11_2 = 1 + 0.5 + 0.25 = 1.75$ instead of $1.5$.
- **Forgetting to add the bias to a negative exponent.** Storing $e = -1$ directly as 8-bit two's complement `1111 1111` puts `255` in `Exponent`. Because `255` is reserved, a decoder reads that word as a special encoding rather than $-0.75$.
:::

Beyond this section's slides, what happens when more than 23 single-precision bits or 52 double-precision bits follow the normalized `1.`? Notice first why the count starts at the normalized `1.`, not after the original binary point:
- $2^{-30}$ has 30 digits after its original binary point, yet normalizes to $1.0_2 \times 2^{-30}$ with all-zero `Fraction`, so single precision stores it exactly (`0x3080 0000`).
- $2^{24} + 1 = 16\,777\,217$ is a whole integer with zero digits after its binary point. Yet it normalizes to $1.000\ldots 0001_2 \times 2^{24}$ with 24 bits after `1.`, so single precision cannot fit the 24th bit without rounding.

When a normalized fraction exceeds 23 or 52 bits, run the same five steps and then **round** the extra bits. Follow $+0.1$ in single precision:
1. **Set the sign bit.** Positive, so $S = 0$.
2. **Convert and normalize.** Repeated doubling on $0.1$ gives:
   - $0.1 \times 2 = 0.2$: integer digit `0`, remainder $0.2$.
   - $0.2 \times 2 = 0.4$: integer digit `0`, remainder $0.4$.
   - $0.4 \times 2 = 0.8$: integer digit `0`, remainder $0.8$.
   - $0.8 \times 2 = 1.6$: integer digit `1`, remainder $0.6$.
   - $0.6 \times 2 = 1.2$: integer digit `1`, remainder $0.2$.
   Because remainder $0.2$ repeats step 1, $0.1_{10} = 0.0001100110011\ldots_2$. Moving the binary point $4$ places right gives $1.1001\,1001\ldots_2 \times 2^{-4}$, so $e = -4$.
3. **Compute `Exponent`.** $-4 + 127 = 123$. Subtracting $4$ from $127 = 0111\,1111_2$ gives `0111 1011`.
4. **Keep 23 fraction bits.** The first 23 bits after `1.` are `1001 1001 1001 1001 1001 100`, and the leftover bits start with `1100...`.
5. **Truncated word (cutting off the rest).** Packing `0 01111011 10011001100110011001100` and regrouping into eight nibbles gives `0011 1101 1100 1100 1100 1100 1100 1100`. Converting `0011` $= 3$, `1101` $= 13 =$ `D`, and `1100` $= 12 =$ `C` gives `0x3DCC CCCC`.
6. **Rounded word (round to nearest).** Compare the leftover bits against half of the last kept bit (`1000...0`):
   - *More than half (above `1000...0`):* add $1$ to the last kept bit. Here `1100...` is above `1000...0`, so the final nibble `1100` (`C`) becomes `1101` (`D`), giving **`0x3DCC CCCD`**.
   - *Less than half (below `1000...0`):* keep the 23 bits as they are.
   - *Exactly half (`1000...0`, a tie):* settled by the rounding rules on Slides 46 to 49. Those slides also show how hardware rounds using guard, round, and sticky bits.

**Check.** Decode `0x3DCC CCCD` back: `Exponent` `0111 1011` $= 64 + 32 + 16 + 8 + 2 + 1 = 123$, so $e = 123 - 127 = -4$. The 23-bit `Fraction` equals $5\,033\,165 / 2^{23} = 5\,033\,165 / 8\,388\,608$, so the decoded value is $(8\,388\,608 + 5\,033\,165) / (8\,388\,608 \times 16) = 13\,421\,773 / 134\,217\,728 \approx 0.100\,000\,0015$, just above $0.1$, matching a round-up.

One special case of rounding up can also carry into `Exponent`. Take $2 - 2^{-25}$ in single precision: it equals $1.111\ldots 11_2 \times 2^{0}$ with 25 ones after `1.` ($e = 0$, `Exponent` $= 127$). The first 23 kept bits are all `1`s and the leftover bits are `11` (more than half of the last kept bit). Adding $2^{-23}$ rolls all 23 ones over to $10.0_2 \times 2^0 = 1.0_2 \times 2^1$, raising `Exponent` from $127$ to $128 = 1000\,0000_2$ and resetting `Fraction` to all zeros: `0 10000000 000...00` (`0x4000 0000`, which is $2.0$).

### Denormalized Numbers {slides:L7-24} {#l7-ieee754-denormalized}

Now suppose a calculation produces $+2^{-128}$ in single precision. Its actual exponent is $-128$, which sits below the smallest normalized exponent of $-126$. That condition is **exponent underflow**: as [Slide 24](#slide:L7-24) puts it, the **exponent is too small to represent** in normalized form. Because $-128$ falls below $-126$, a normalized-only format cannot store $+2^{-128}$ at all and collapses it to $0$.

The slide asks: **How to fit exponent in representable range?**

:::keyidea The idea behind denormalized numbers {#l7-denorm-idea}
When the exponent falls below the normalized floor, stop requiring a leading `1.` and shift the fraction bits to the right instead. Each right shift raises the exponent by 1, letting the number fit at the cost of fewer significant fraction bits.
:::

Watch how $+2^{-128}$ fits into single precision. Written in normalized form, it is $1.0_2 \times 2^{-128}$, which is $2$ steps below $-126$. Shift the significand right by $2$ places and add $2$ to the exponent so the value stays the same:

$$
1.0_2 \times 2^{-128} = 0.1_2 \times 2^{-127} = 0.01_2 \times 2^{-126}
$$

Now the exponent is $-126$, the digit before the binary point is `0`, and the bits after it are `0100...00`. Notice the precision cost: two of the 23 fraction bits are spent holding that right shift instead of extra accuracy.

To signal that the hidden bit has switched from `1` to `0`, IEEE 754 pairs the reserved all-zero `Exponent` (`000...0`) with a non-zero `Fraction`. Any pattern with that combination is a **denormalized number**. In our $+2^{-128}$ case, hardware stores $S = 0$, $\text{Exponent} = 0000\,0000_2$, and $\text{Fraction} = 0100\ldots 00_2$ (`0x0020 0000`).

Beyond Slide 24, check why hardware fixes the denormalized actual exponent at $1 - \text{Bias}$ (`-126` for single, `-1022` for double) rather than $0 - \text{Bias}$ (`-127`):
- With $1 - \text{Bias} = -126$, the largest single-precision denormalized fraction (`111...11_2` $= 1 - 2^{-23}$) has value $(1 - 2^{-23}) \times 2^{-126}$. That sits one step of $2^{-23} \times 2^{-126} = 2^{-149}$ below the smallest normalized value $1.0 \times 2^{-126}$, so values shrink in equal steps down to zero, called **gradual underflow**.
- With $0 - \text{Bias} = -127$, that same largest denormalized pattern would give $(1 - 2^{-23}) \times 2^{-127} \approx 0.5 \times 2^{-126}$, leaving an empty hole from $0.5 \times 2^{-126}$ to $1.0 \times 2^{-126}$.

Setting only the rightmost fraction bit gives the smallest positive denormalized value (evaluated with a calculator):
- Single (`0x0000 0001`): the step $2^{-149}$ found just above. Base-10 exponent: $-149 \times 0.30103 \approx -44.8535 = 0.1465 - 45$, so $10^{0.1465} \times 10^{-45} \approx \mathbf{1.4 \times 10^{-45}}$.
- Double: $2^{-52} \times 2^{-1022} = 2^{-1074}$. Base-10 exponent: $-1074 \times 0.30103 \approx -323.3062 = 0.6938 - 324$, so $10^{0.6938} \times 10^{-324} \approx \mathbf{4.9 \times 10^{-324}}$.

:::formula Denormalized IEEE 754 value {#l7-ieee754-denorm-formula}
$$
x = (-1)^S \times (0 + \text{Fraction}) \times 2^{(1 - \text{Bias})}
$$
Applies when $\text{Exponent} = 0$ and $\text{Fraction} \neq 0$. For $+2^{-128}$ in single precision: $S = 0$, $\text{Fraction} = 0.01_2 = 0.25$, and $1 - \text{Bias} = 1 - 127 = -126$, giving $+0.25 \times 2^{-126} = 2^{-128}$. [Slide 25](#slide:L7-25) writes this as $(-1)^{\text{sign}} \times 0.f \times 2^{1 - \text{bias}}$, where $f$ is shorthand for `Fraction` and $0.f$ means $0 + \text{Fraction}$.
:::

:::pitfall Denormalized exponent trap {#l7-ieee754-denorm-pitfall}
- **Using $0 - \text{Bias}$ when `Exponent` $= 0$.** Because the stored exponent bits read $0$, it is tempting to plug $0$ into $\text{Exponent} - \text{Bias}$ and get $-127$. For our $+2^{-128}$ word (`0x0020 0000`, `Fraction` $= 0.25$), that mistake produces $0.25 \times 2^{-127} = 2^{-129}$, half the true value. Always use $1 - \text{Bias}$ for denormalized numbers.
:::

### The Complete IEEE 754 Encoding Table {slides:L7-25} {#l7-ieee754-encoding-table}

What should hardware return when a product overflows past $3.4 \times 10^{38}$ or divides a non-zero number by zero? What if an operation has no valid numerical answer? Reserving the all-one exponent covers those three outcomes with infinity and **Not a Number (`NaN`)**. Together with all-zero and ordinary exponents, [Slide 25](#slide:L7-25) maps every 32-bit or 64-bit word into five rows. The slide highlights the normalized row to emphasize the everyday case.

| Single `Exponent` | Single `Fraction` | Double `Exponent` | Double `Fraction` | Object represented |
| :-: | :-: | :-: | :-: | :- |
| $0$ | $0$ | $0$ | $0$ | $0$ (zero) |
| $0$ | Non-zero | $0$ | Non-zero | $\pm$ Denormalized number |
| $1$ to $254$ | Anything | $1$ to $2046$ | Anything | $\pm$ Normalized floating-point number |
| $255$ | $0$ | $2047$ | $0$ | $\pm$ Infinity |
| $255$ | Non-zero | $2047$ | Non-zero | `NaN` (Not a Number) |

- **Zero.** Normalized numbers always carry a hidden `1.`, so they can never equal zero. This row provides $+0$ when $S = 0$ and $-0$ when $S = 1$ (an addition noting signed zero).
- **Denormalized number.** Handles exponent underflow using hidden bit `0` and actual exponent $1 - \text{Bias}$.
- **Normalized floating-point number.** The standard case (Slide 25 labels this row **$\pm$Floating-point number**), using hidden bit `1` and actual exponent $\text{Exponent} - \text{Bias}$.
- **$\pm$Infinity.** Stores overflow past the largest finite magnitude, such as $10^{25} \times 10^{25} = 10^{50}$ in single precision, or non-zero division by zero (an addition: $1.0 / 0.0 = +\infty$).
- **`NaN`.** Marks an undefined operation with no valid numerical answer. [Slide 25](#slide:L7-25) lists two examples: **$\infty - \infty$** and **$0 / 0$**.

{{fig:l7-ieee754-numberline}} maps the four non-negative numerical regions onto one axis and places `NaN` in a separate box off the line.

:::diagram l7-ieee754-numberline
Positive single-precision IEEE 754 value regions on a non-linear axis, from zero through denormalized and normalized numbers to infinity, with NaN off the line.
:::

:::explain
The horizontal axis shows non-negative single-precision values increasing left to right, not drawn to scale, with negative values mirroring it when $S = 1$. Violet marks zero and infinity: the dot at $0$ on the left and the dot at $+\infty$ on the right. The violet box underneath marks `NaN`, which sits off the number line. Between $0$ and $+\infty$, the amber band holds denormalized numbers with hidden bit $0$, and the blue band holds normalized numbers with hidden bit $1$. Find the vertical line where amber meets blue: the largest denormalized value, $(1 - 2^{-23}) \times 2^{-126}$, sits immediately left of the smallest normalized value, $1.0 \times 2^{-126}$.
:::

:::example Decoding two single-precision words {#l7-ex-decode-two}
**Given.** Two 32-bit single-precision hex words, `0x40A0 0000` and `0x7F80 0000`, with single-precision $\text{Bias} = 127$.

**Find.** The IEEE 754 category and exact value of each word.

**Method.** Expand each hex digit to 4 binary bits, slice into the 1-bit $S$, 8-bit `Exponent`, and 23-bit `Fraction`, classify, and evaluate.

**(a) `0x40A0 0000`.**

1. **Expand to binary.** Convert the leading hex digits (`4` $= 0100$, `0` $= 0000$, `A` $= 10 = 1010$) followed by five `0000` nibbles: `0100 0000 1010 0000 0000 0000 0000 0000`.
2. **Slice the fields.**
   - $S = 0$.
   - $\text{Exponent} = 1000\,0001_2 = 128 + 1 = \mathbf{129}$.
   - $\text{Fraction} = 0100\,000\ldots 0_2$.
3. **Classify.** Because $1 \le 129 \le 254$, this is a **normalized number**.
4. **Compute the pieces.**
   - Sign factor: $(-1)^0 = +1$.
   - Actual exponent: $e = 129 - 127 = 2$, so $2^e = 2^2 = 4$.
   - Fraction: $2^{-2} = 0.25$, so significand $= 1 + 0.25 = 1.25$.
5. **Multiply.** Because the sign factor is $+1$, the value is $1.25 \times 4 = \mathbf{+5.0}$.

**(b) `0x7F80 0000`.**

1. **Expand to binary.** Convert the leading hex digits (`7` $= 0111$, `F` $= 1111$, `8` $= 1000$) followed by five `0000` nibbles: `0111 1111 1000 0000 0000 0000 0000 0000`.
2. **Slice the fields.**
   - $S = 0$.
   - $\text{Exponent} = 1111\,1111_2 = \mathbf{255}$.
   - `Fraction` is all zeros ($0$).
3. **Classify.** Because $\text{Exponent} = 255$, $\text{Fraction} = 0$, and $S = 0$, this is **positive infinity** ($+\infty$).

**Check.**
- **(a)** Re-encode $+5.0$: $5 = 4 + 1 = 101_2 = 1.01_2 \times 2^2$. Then $S = 0$, $\text{Exponent} = 2 + 127 = 129 = 1000\,0001_2$, and $\text{Fraction} = 0100\ldots 0_2$, packing to `0100 0000 1010 0000 ...` (`0x40A0 0000`).
- **(b)** The largest positive finite word has `Exponent` $= 254$ and 23 ones in `Fraction`, which packs to `0x7F7F FFFF`. Adding $1$ in binary carries through all 23 ones into `Exponent` $= 255$ and zeroes `Fraction`, giving `0x7F80 0000` ($+\infty$).

**Answer.** (a) Normalized number: **$+5.0$**. (b) **Positive infinity** ($+\infty$).
:::

:::steps Decoding an IEEE 754 bit pattern {#l7-ieee754-decode-steps}
1. **Expand to binary and slice the three fields.** Convert each hex digit to 4 binary bits. Slice left to right into 1 bit for $S$, 8 or 11 bits for `Exponent`, and 23 or 52 bits for `Fraction`. Read `Exponent` as an unsigned decimal integer.
2. **Classify the pattern and evaluate it.**
   - *`Exponent` $= 0$ and `Fraction` is all zeros:* the value is $+0$ when $S = 0$, or $-0$ when $S = 1$. Stop.
   - *`Exponent` $= 0$ and `Fraction` is non-zero:* it is denormalized. Evaluate it with [the denormalized value formula](#l7-ieee754-denorm-formula) and stop.
   - *`Exponent` is from $1$ to $254$ in single precision, or $1$ to $2046$ in double precision:* it is normalized. Evaluate it with [the normalized value formula](#l7-ieee754-norm-formula) and stop.
   - *`Exponent` is $255$ in single precision or $2047$ in double precision, and `Fraction` is all zeros:* the value is $+\infty$ when $S = 0$, or $-\infty$ when $S = 1$. Stop.
   - *`Exponent` is $255$ in single precision or $2047$ in double precision, and `Fraction` is non-zero:* the value is `NaN`. Stop.
:::

{slides:L7-20,L7-22}

:::question Range and precision of a 16-bit floating-point format {#l7-q-half-precision-range}
A 16-bit floating-point format follows the IEEE 754 rules with 1 sign bit $S$, a 5-bit `Exponent`, and a 10-bit `Fraction`. Both all-zero and all-one exponent patterns are reserved, and $\text{Bias} = 2^{5 - 1} - 1$.

- **(a)** Find the bias, the normalized `Exponent` range, and the actual exponent range $e$.
- **(b)** Find the smallest and largest positive normalized values, both as exact powers of $2$ and in base 10.
- **(c)** Estimate the relative precision and equivalent decimal digits of precision using $\log_{10} 2 \approx 0.3$.
:::

:::solution
**Given.** A 16-bit IEEE-style format: 1 bit for $S$, 5 bits for `Exponent`, 10 bits for `Fraction`, reserved all-zero and all-one exponents, and $\text{Bias} = 2^{5 - 1} - 1$.

**Find.** (a) Bias, normalized `Exponent` range, and actual exponent range. (b) Smallest and largest positive normalized values. (c) Relative precision and decimal digits.

**Method.** Apply the IEEE 754 bias, reserved-exponent, range, and precision rules to 5 exponent bits and 10 fraction bits.

**(a) Bias and exponent ranges.**

1. **Bias.** $\text{Bias} = 2^{4} - 1 = 16 - 1 = \mathbf{15}$.
2. **Normalized `Exponent` range.** Five bits hold $0$ (`00000`) to $2^{5} - 1 = 31$ (`11111`). Reserving $0$ and $31$ leaves **`1` to `30`**.
3. **Actual exponent $e$.** Subtract $\text{Bias} = 15$ at both ends:
   - Smallest: $e = 1 - 15 = \mathbf{-14}$.
   - Largest: $e = 30 - 15 = \mathbf{+15}$.

**(b) Smallest and largest positive normalized values.**

1. **Smallest positive normalized value.** Set `Exponent` $= 00001_2 = 1$ ($e = -14$) and `Fraction` $= 0$, giving significand $1.0$:
   - Exact binary value: $1.0 \times 2^{-14} = 1 / 16\,384$.
   - Base-10 conversion: $-14 \times 0.30103 \approx -4.2144 = 0.7856 - 5$. On a calculator, $10^{0.7856} \approx 6.104$, giving $\mathbf{\approx 6.1 \times 10^{-5}}$.
2. **Largest positive normalized value.** Set `Exponent` $= 11110_2 = 30$ ($e = +15$) and `Fraction` $= 11\,1111\,1111_2 = 1 - 2^{-10}$, giving significand $2 - 2^{-10}$:
   - Exact value: $(2 - 2^{-10}) \times 2^{15} = 2^{16} - 2^{5} = 65\,536 - 32 = \mathbf{65\,504}$.
   - Approximation using significand $\approx 2.0$: $2.0 \times 2^{15} = 2^{16} = 65\,536 \approx 6.554 \times 10^{4}$.

**(c) Relative precision and decimal digits.**

1. **Relative precision.** Ten fraction bits give a relative step of about $\mathbf{2^{-10}}$ ($1 / 1024 \approx 9.8 \times 10^{-4}$).
2. **Decimal digits.** $10 \times \log_{10} 2 \approx 10 \times 0.3 = \mathbf{3}$ decimal digits of precision.

**Check.**
- **(a) Count check:** $30$ normalized exponents split into $14$ negative ($-14$ to $-1$), $1$ zero ($0$), and $15$ positive ($1$ to $15$): $14 + 1 + 15 = 30$.
- **(b) Product check:** $2^{-14} \times 2^{16} = 2^{2} = 4$. Multiplying our decimal endpoints gives $(6.104 \times 10^{-5}) \times (6.554 \times 10^{4}) = 6.104 \times 6.554 / 10 \approx 4.00$.
- **(c) Direct check:** $2^{10} = 1024 \approx 10^{3}$, matching $3$ decimal digits without using $\log_{10} 2$.

**Answer.** (a) Bias is **$15$**, normalized `Exponent` runs from **$1$ to $30$**, and $e$ runs from **$-14$ to $+15$**. (b) Smallest positive normalized value is **$2^{-14} \approx 6.1 \times 10^{-5}$**. Largest is **$(2 - 2^{-10}) \times 2^{15} = 65\,504$**. (c) Relative precision is about **$2^{-10}$**, or about **$3$ decimal digits**.
:::

{slides:L7-23}

:::question Encoding a number larger than 2 in single and double precision {#l7-q-encode-positive}
Encode $+13.625$ in IEEE 754 representation.

- **(a)** Find the 32-bit single-precision bit string and its 8-digit hexadecimal value.
- **(b)** Find the 64-bit double-precision bit string and its 16-digit hexadecimal value.
:::

:::solution
**Given.** Decimal value $x = +13.625$, to encode in 32-bit single precision with $\text{Bias} = 127$ and 64-bit double precision with $\text{Bias} = 1023$.

**Find.** (a) The single-precision binary and hexadecimal encoding. (b) The double-precision binary and hexadecimal encoding.

**Method.** Follow the five encoding steps: set $S$, convert and normalize to $1.\text{fraction}_2 \times 2^e$, compute `Exponent`, pad `Fraction`, and pack into hex.

**(a) Single precision.**

1. **Set the sign bit.** Because $+13.625 > 0$, set $S = \mathbf{0}$.
2. **Convert the magnitude and normalize.**
   - Integer part: $13 = 8 + 4 + 1 = 2^3 + 2^2 + 2^0 = 1101_2$.
   - Fractional part by repeated doubling:
     - $0.625 \times 2 = 1.25$: integer digit `1`, remainder $0.25$.
     - $0.25 \times 2 = 0.5$: integer digit `0`, remainder $0.5$.
     - $0.5 \times 2 = 1.0$: integer digit `1`, remainder $0$ (stop), giving $0.101_2$ and $13.625 = 1101.101_2$.
   - Because $13.625 \ge 2$, move the binary point $3$ places left: $1101.101_2 = 1.101101_2 \times 2^{+3}$, so $e = \mathbf{+3}$.
3. **Compute `Exponent`.** Add $\text{Bias} = 127$: $\text{Exponent} = 3 + 127 = 130$. Split $130$ into powers of $2$: $130 = 128 + 2 = 2^7 + 2^1 = \mathbf{1000\,0010_2}$.
4. **Build `Fraction`.** Drop `1.` from $1.101101_2$, leaving `101101` (6 bits), and pad with $23 - 6 = 17$ trailing zeros: `1011 0100 0000 0000 0000 000`.
5. **Pack and convert to hex.** Pack $S$, `Exponent`, and `Fraction`: `0 10000010 10110100000000000000000`. Regroup into eight nibbles: `0100 0001 0101 1010 0000 0000 0000 0000`. Here `0100` $= 4$, `0001` $= 1$, `0101` $= 5$, and `1010` $= 10 =$ `A`, giving **`0x415A 0000`**.

**(b) Double precision.**

1. **Shared sign and normalized form.** From part (a), $S = 0$, $e = +3$, and the bits after `1.` are `101101`.
2. **Compute `Exponent`.** Add $\text{Bias} = 1023$: $\text{Exponent} = 3 + 1023 = 1026$. Split $1026$ into powers of $2$: $1026 = 1024 + 2 = 2^{10} + 2^1 = \mathbf{100\,0000\,0010_2}$.
3. **Build `Fraction`.** Pad `101101` (6 bits) with $52 - 6 = 46$ trailing zeros.
4. **Pack and convert to hex.** Pack `0 10000000010 101101` followed by 46 zeros. Regroup the top 20 bits into five nibbles: `0100` ($4$), `0000` ($0$), `0010` ($2$), `1011` (`B`), `0100` ($4$), followed by eleven `0` nibbles, giving **`0x402B 4000 0000 0000`**.

**Check.**
- **(a) Single fields from `0x415A 0000`:** $S = 0$, $\text{Exponent} = 128 + 2 = 130$, and the `1` bits in `Fraction` sit at $2^{-1}, 2^{-3}, 2^{-4}, 2^{-6}$, giving significand $1 + 0.5 + 0.125 + 0.0625 + 0.015625 = 1.703125$.
- **(a) Single value:** $2^{130 - 127} = 2^3 = 8$, and $1.703125 \times 8 = 13.625$.
- **(b) Double value from `0x402B 4000 0000 0000`:** $\text{Exponent} = 1024 + 2 = 1026$, so $2^{1026 - 1023} = 2^3 = 8$, and with the same `101101` fraction bits, $1.703125 \times 8 = 13.625$.

**Answer.** (a) Single precision: `0 10000010 10110100000000000000000` (**`0x415A 0000`**). (b) Double precision: `0 10000000010 101101` followed by 46 zeros (**`0x402B 4000 0000 0000`**).
:::

{slides:L7-25}

:::question Decoding four 32-bit IEEE 754 hexadecimal patterns {#l7-q-decode-patterns}
Each 32-bit hexadecimal word represents a single-precision IEEE 754 object. Classify each word using the encoding table and find its exact value (leave powers of $2$ unexpanded where needed).

- **(a)** `0xC194 0000`
- **(b)** `0x8060 0000`
- **(c)** `0x8000 0000`
- **(d)** `0x7FC0 0001`
:::

:::solution
**Given.** Four 32-bit single-precision hex words: (a) `0xC194 0000`, (b) `0x8060 0000`, (c) `0x8000 0000`, (d) `0x7FC0 0001`, with single-precision $\text{Bias} = 127$.

**Find.** The IEEE 754 category and exact value of each word.

**Method.** Expand each word to 32 binary bits, slice into the 1-bit $S$, 8-bit `Exponent`, and 23-bit `Fraction`, classify by the encoding table, and evaluate.

**(a) `0xC194 0000`.**

1. **Binary expansion.** `C` $= 1100$, `1` $= 0001$, `9` $= 1001$, `4` $= 0100$, giving `1100 0001 1001 0100 0000 0000 0000 0000`.
2. **Slice the fields.**
   - $S = 1$.
   - $\text{Exponent} = 1000\,0011_2 = 128 + 2 + 1 = \mathbf{131}$.
   - $\text{Fraction} = 0010\,100\ldots 0_2$.
3. **Classify.** Because $1 \le 131 \le 254$, this is a **normalized number**.
4. **Compute the pieces.**
   - Actual exponent: $e = 131 - 127 = 4$, so $2^4 = 16$.
   - Fraction: $2^{-3} + 2^{-5} = 1/8 + 1/32 = 4/32 + 1/32 = 5/32$.
   - Significand: $1 + 5/32 = 37/32$.
5. **Multiply.** Because $(-1)^1 = -1$, the value is $-(37/32) \times 16 = -37/2 = \mathbf{-18.5}$.

**(b) `0x8060 0000`.**

1. **Binary expansion.** `8` $= 1000$, `0` $= 0000$, `6` $= 0110$, giving `1000 0000 0110 0000 0000 0000 0000 0000`.
2. **Slice the fields.**
   - $S = 1$.
   - $\text{Exponent} = 0000\,0000_2 = \mathbf{0}$.
   - $\text{Fraction} = 1100\,000\ldots 0_2$.
3. **Classify.** Because $\text{Exponent} = 0$ and `Fraction` is non-zero, this is a **denormalized number**.
4. **Compute the pieces.** Hidden bit is `0` and actual exponent is $1 - 127 = -126$. Fraction: $2^{-1} + 2^{-2} = 0.5 + 0.25 = \mathbf{0.75}$.
5. **Multiply.** With $(-1)^1 = -1$: $-1 \times 0.75 \times 2^{-126} = \mathbf{-0.75 \times 2^{-126}}$ (equivalently $-3 \times 2^{-128}$).

**(c) `0x8000 0000`.**

1. **Binary expansion.** `8` $= 1000$ followed by seven `0000` nibbles: `1000 0000 0000 0000 0000 0000 0000 0000`.
2. **Slice the fields.**
   - $S = 1$.
   - $\text{Exponent} = 0000\,0000_2 = \mathbf{0}$.
   - `Fraction` is all zeros ($0$).
3. **Classify.** Because $\text{Exponent} = 0$, $\text{Fraction} = 0$, and $S = 1$, this is **negative zero** ($-0$).

**(d) `0x7FC0 0001`.**

1. **Binary expansion.** `7` $= 0111$, `F` $= 1111$, `C` $= 1100$, `1` $= 0001$, giving `0111 1111 1100 0000 0000 0000 0000 0001`.
2. **Slice the fields.**
   - $S = 0$.
   - $\text{Exponent} = 1111\,1111_2 = \mathbf{255}$.
   - $\text{Fraction} = 1000\,0000\,0000\,0000\,0000\,001_2 \neq 0$.
3. **Classify.** Because $\text{Exponent} = 255$ and `Fraction` is non-zero, this is **`NaN`** (Not a Number).

**Check.**
- **(a)** Re-encode $-18.5$ from scratch: $18.5 = 16 + 2 + 0.5 = 10010.1_2 = 1.00101_2 \times 2^4$. Then $S = 1$, $\text{Exponent} = 4 + 127 = 131 = 1000\,0011_2$, and $\text{Fraction} = 001010\ldots 0_2$, packing to `1100 0001 1001 0100 0000 0000 0000 0000` (`0xC194 0000`).
- **(b)** Shift $-0.75 \times 2^{-126}$ back to normalized form: $-0.11_2 \times 2^{-126} = -1.1_2 \times 2^{-127}$. Its exponent $-127$ is $1$ step below $-126$, so shifting right by $1$ place yields $-0.11_2 \times 2^{-126}$, matching $\text{Fraction} = 1100\ldots 0_2$ and $\text{Exponent} = 0$.
- **(c) and (d)** These two parts are table classifications with no formula evaluation to invert. As an unsigned 32-bit integer, `0x8000 0000` equals $2^{31}$ (only bit 31 is `1`, so `Exponent` and `Fraction` are `0`). Meanwhile `0x7FC0 0001` sits strictly between $+\infty$ (`0x7F80 0000`) and $2^{31}$ (`0x8000 0000`), inside the positive `NaN` range.

**Answer.** (a) Normalized number: **$-18.5$**. (b) Denormalized number: **$-0.75 \times 2^{-126}$** (or $-3 \times 2^{-128}$). (c) **Negative zero** ($-0$). (d) **`NaN`** (Not a Number).
:::

{slides:L7-19}

:::question Testing a two's complement exponent design {#l7-q-twos-complement-exponent}
A classmate proposes replacing the biased-127 exponent in single precision with an 8-bit two's complement exponent, keeping the order $S$, `Exponent`, `Fraction`. The classmate claims hardware could still compare any two positive normalized floating-point numbers as 32-bit unsigned integers. Test this claim on $+0.25$ and $+4.0$, and explain what goes wrong.
:::

:::solution
**Answer.** The classmate is wrong. With an 8-bit two's complement exponent, $+0.25$ encodes as `0x7F00 0000` while $+4.0$ encodes as `0x0100 0000`. An unsigned comparison therefore wrongly decides that $+0.25 > +4.0$. Biased notation avoids this flip because adding $127$ puts every negative actual exponent of a normalized number below every non-negative one in unsigned order.

**Why.**

1. Write $+0.25$ and $+4.0$ in normalized binary form, both with $S = 0$ and $\text{Fraction} = 000\ldots 00_2$:
   - $+0.25 = 1.0_2 \times 2^{-2}$, so $e = -2$.
   - $+4.0 = 1.0_2 \times 2^{+2}$, so $e = +2$.
2. Under the classmate's 8-bit two's complement exponent, $e = -2$ becomes `1111 1110`, which is $254$ as an unsigned integer. Meanwhile $e = +2$ becomes `0000 0010`, which is $2$ as an unsigned integer. Packing $S$, `Exponent`, and `Fraction` gives:
   - $+0.25$: `0 11111110 000...00` $\to$ `0111 1111 0000 0000 ...`, which is `0x7F00 0000`.
   - $+4.0$: `0 00000010 000...00` $\to$ `0000 0001 0000 0000 ...`, which is `0x0100 0000`.
3. Comparing those 32-bit words as unsigned integers checks the leftmost differing bit, which is bit 30 (the sign bit of the two's complement exponent). Because `1111 1110` ($254$) is greater than `0000 0010` ($2$), unsigned comparison reports `0x7F00 0000 > 0x0100 0000`, concluding $+0.25 > +4.0$.
4. Under IEEE 754 biased-127 exponents, the same two actual exponents become $-2 + 127 = 125 = 0111\,1101_2$ (`0x3E80 0000`) and $+2 + 127 = 129 = 1000\,0001_2$ (`0x4080 0000`). Since $125 < 129$, unsigned comparison reports `0x3E80 0000 < 0x4080 0000`, matching $+0.25 < +4.0$.

**Common wrong answer.** "Two's complement works fine as long as the comparator treats the 32-bit word as a signed integer instead of an unsigned integer." That still fails: both $+0.25$ and $+4.0$ have $S = 0$ in bit 31, so a 32-bit signed comparator treats both words as positive integers and still reads `0x7F00 0000 > 0x0100 0000`.
:::

## Quick Revision: IEEE 754 Representation {slides:none} {#l7-rev-ieee754}

:::recap IEEE 754 format, range, precision, and special encodings {#l7-rev-ieee754-card}
| Topic | Single precision (32 bits) | Double precision (64 bits) | Where |
| :- | :-: | :-: | :- |
| Field widths ($S$ / `Exponent` / `Fraction`) | ==1 / 8 / 23 bits== | ==1 / 11 / 52 bits== | [IEEE 754 representation](#l7-ieee754-representation) |
| Exponent bias | ==127== | ==1023== | [IEEE 754 representation](#l7-ieee754-representation) |
| Normalized value formula | ==$(-1)^S \times (1 + \text{Fraction}) \times 2^{\text{Exponent} - \text{Bias}}$== | same with $\text{Bias} = 1023$ | [IEEE 754 representation](#l7-ieee754-representation) |
| Normalized magnitude range | ==$\approx 1.2 \times 10^{-38}$ to $3.4 \times 10^{+38}$== | ==$\approx 2.2 \times 10^{-308}$ to $1.8 \times 10^{+308}$== | [Single and double range](#l7-ieee754-range) |
| Relative precision (decimal digits) | ==$2^{-23}$ (about 6 digits)== | ==$2^{-52}$ (about 16 digits)== | [Relative precision](#l7-ieee754-precision) |
| Denormalized value (`Exponent` $= 0$, `Fraction` $\neq 0$) | ==$(-1)^S \times (0 + \text{Fraction}) \times 2^{1 - \text{Bias}}$== | same with $1 - 1023 = -1022$ | [Denormalized numbers](#l7-ieee754-denormalized) |
| Special values (`Exponent` $= 0$ or all ones) | ==$0$, denormalized, $\pm\infty$, `NaN`== | same with max `Exponent` $= 2047$ | [Encoding table](#l7-ieee754-encoding-table) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| IEEE 754 | IEEE 754 standard | #l7-ieee754-representation | The standard binary floating-point format defining 32-bit single precision, 64-bit double precision, biased exponents, denormalized numbers, infinity, and NaN. |
| binary point | | #l7-ieee754-representation | The base-2 equivalent of a decimal point; places to its right carry negative powers of 2 ($2^{-1}$, $2^{-2}$, $2^{-3}$). |
| floating-point | floating point | #l7-ieee754-representation | Binary scientific-notation representation where a power of 2 lets the binary point move across very small and very large scales. |
| single precision | single-precision | #l7-ieee754-representation | The 32-bit IEEE 754 floating-point format with 1 sign bit, an 8-bit exponent (bias 127), and a 23-bit fraction. |
| double precision | double-precision | #l7-ieee754-representation | The 64-bit IEEE 754 floating-point format with 1 sign bit, an 11-bit exponent (bias 1023), and a 52-bit fraction. |
| actual exponent | | #l7-ieee754-representation | The true power of 2 in a binary scientific-notation number before adding the IEEE 754 bias. |
| significand | normalized significand | #l7-ieee754-representation | The number before the power of 2 in binary scientific notation, after restoring the hidden bit. |
| hidden bit | implicit leading bit | #l7-ieee754-representation | The leading digit before the binary point that IEEE 754 omits from storage: 1 for normalized numbers and 0 for denormalized numbers. |
| Fraction | fraction field | #l7-ieee754-representation | The stored bits to the right of the binary point in an IEEE 754 word (23 bits in single precision, 52 bits in double precision). |
| Bias | exponent bias | #l7-ieee754-representation | The fixed offset added to the actual exponent so stored exponents are unsigned integers (127 for single, 1023 for double). |
| relative precision | | #l7-ieee754-precision | The step between adjacent representable numbers divided by the number itself, about $2^{-23}$ in single precision and $2^{-52}$ in double precision. |
| nibble | nibbles | #l7-ieee754-encoding-example | A group of 4 binary bits, represented by one hexadecimal digit (`0` to `9` or `A` to `F`). |
| exponent underflow | underflow | #l7-ieee754-denormalized | The condition where a non-zero number's actual exponent is smaller than the minimum normalized exponent ($-126$ in single, $-1022$ in double). |
| gradual underflow | | #l7-ieee754-denormalized | Shrinking in equal steps from the smallest normalized value down to zero using denormalized numbers instead of jumping straight to zero. |
| denormalized number | denormalized numbers; denormalised number; denormalised numbers | #l7-ieee754-denormalized | A non-zero IEEE 754 number with all-zero exponent, hidden bit 0, and fixed actual exponent $1 - \text{Bias}$, used for gradual underflow. |
| NaN | Not a Number | #l7-ieee754-encoding-table | Special IEEE 754 encoding (all-one exponent and non-zero fraction) representing an undefined arithmetic result such as $\infty - \infty$ or $0 / 0$. |
| Exponent | | | hide |
| magnitude | | | hide |
| non-negative | | | hide |
| negative | | | hide |
| normalized | | | hide |
| normalized number | | | hide |
| Smallest value | | | hide |
| Largest value | | | hide |
| hexadecimal | | | hide |
| hex | | | hide |
| repeated doubling | | | hide |
| round | | | hide |
| approx 6 decimal digits of precision | | | hide |
| approx 16 decimal digits of precision | | | hide |
| all fraction bits are significant | | | hide |
| exponent is too small to represent | | | hide |
| How to fit exponent in representable range? | | | hide |
| positive infinity | | | hide |
| negative zero | | | hide |
:::
