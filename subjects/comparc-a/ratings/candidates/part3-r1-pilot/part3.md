# Arithmetic for Computers {slides:L7-1} {#l7-arithmetic-for-computers}

Computers store numbers as fixed groups of bits and perform arithmetic with circuits built from logic gates. This chapter covers how hardware represents integers and non-integer real numbers, how it computes with them, and how it limits rounding error.

## IEEE 754 Floating-Point Representation {slides:L7-19} {#l7-ieee754-representation}

Fixed-width 32-bit and 64-bit integers cannot hold fractions like $0.75$ or values as large as $6.02 \times 10^{23}$. In decimal scientific notation, you write a number as one non-zero digit before the point, a fraction after it, and a power of $10$. Binary scientific notation works in the same way, written as $\pm 1.\text{fraction}_2 \times 2^{e}$, where $e$ is the **actual exponent**. Packing that number into a 32-bit or 64-bit word creates three design problems. Hardware needs fixed boundaries for the sign, exponent, and fraction. It needs to store negative exponents without breaking simple numeric comparison. It also wants as much accuracy as those bits can buy.

The Institute of Electrical and Electronics Engineers defines the **IEEE 754** standard to solve those three problems. It specifies a 32-bit layout called **single precision** and a 64-bit layout called **double precision**.

:::keyidea The design behind IEEE 754 {#l7-ieee754-idea}
Pack each floating-point word in order from left to right: sign, shifted exponent, then fraction. Drop the leading `1.` because every normalized binary number starts with it. Shift the exponent upward by a fixed offset so stored exponents are unsigned integers.
:::

Each word is split into three fields, numbered from the leftmost bit down to bit 0 on the right. The leftmost bit is the **sign bit** ($S$), followed by the stored **Exponent** field and the stored **Fraction** field. {{fig:l7-ieee754-format}} shows both layouts and how the three fields combine into the real value $x$.

:::diagram l7-ieee754-format
IEEE 754 single-precision (32-bit) and double-precision (64-bit) field layouts with bit indices, field widths, and exponent biases.
:::

:::explain
The two horizontal strips show a 32-bit single-precision word on top and a 64-bit double-precision word underneath. Read each strip from left to right: red marks the 1-bit sign $S$, blue marks the Exponent, and green marks the Fraction. Grey numbers along the top edge label bit positions, and coloured labels underneath give each field width and bias. Follow the single-precision strip: bit 31 is $S$, bits 30 to 23 hold the 8-bit Exponent with $\text{Bias} = 127$, and bits 22 to 0 hold the 23-bit Fraction. The three tinted boxes along the bottom show how each coloured field enters the normalized value formula.
:::

Here is how each field works:

- **Sign bit.** This is 1 bit at the far left: bit 31 in single precision, or bit 63 in double precision. Here $S = 0$ means the number is **non-negative** (positive or zero), and $S = 1$ means it is **negative**.
- **Normalized significand and `Fraction`.** A binary floating-point number is **normalized** when its magnitude part, called the **significand**, satisfies $1.0 \le |\text{significand}| < 2.0$. In binary, the only non-zero digit is `1`, so every normalized significand begins with `1.` followed by fraction bits. Storing that leading `1` would waste a bit on a digit that never changes. Instead, IEEE 754 omits it as a **hidden bit**. Only the bits after the binary point go into `Fraction`: 23 bits in single precision, or 52 bits in double precision. Hardware restores `"1."` when reading the word. For example, a `Fraction` starting with `1000...0` means $0.1_2 = 0.5$, giving the significand $1.1_2 = 1 + 0.5 = 1.5$.
- **Biased `Exponent`.** Rather than storing the actual exponent $e$ in two's complement, IEEE 754 adds a fixed offset called the **Bias** and stores the unsigned integer $\text{Exponent} = e + \text{Bias}$. Single precision uses $\text{Bias} = 127$ across 8 bits, and double precision uses $\text{Bias} = 1023$ across 11 bits. For instance, $e = -1$ is stored in single precision as $-1 + 127 = 126 = 0111\,1110_2$. Adding the bias shifts negative actual exponents up into non-negative unsigned integers, so smaller exponents have smaller unsigned bit patterns than larger ones. Because the fields sit in order from sign to exponent to fraction, hardware can compare two positive normalized numbers using ordinary unsigned integer comparison.

Put the three fields into one equation to read any normalized IEEE 754 word. In our small case with $S = 1$, $\text{Fraction} = 0.5$, single $\text{Exponent} = 126$, and $\text{Bias} = 127$, the equation gives $(-1)^1 \times (1 + 0.5) \times 2^{126 - 127} = -1.5 \times 2^{-1} = -0.75$.

:::formula Normalized IEEE 754 value {#l7-ieee754-norm-formula}
$$
x = (-1)^S \times (1 + \text{Fraction}) \times 2^{(\text{Exponent} - \text{Bias})}
$$
Here $x$ is the real value, $S \in \{0, 1\}$, and $\text{Fraction}$ is $0.\text{bits}_2$ from the fraction field. $\text{Exponent}$ is the unsigned exponent field, and $\text{Bias}$ is $127$ for single precision or $1023$ for double precision.
:::

### Single and Double Precision Range {slides:L7-20} {#l7-ieee754-range}

Knowing the bit widths lets you calculate the smallest and largest magnitudes a normalized floating-point word can hold. Two exponent bit patterns cannot be used for normalized numbers: all zeros and all ones are reserved for special values such as zero and infinity.

In single precision, the 8-bit `Exponent` runs from $0$ (`0000 0000`) to $255$ (`1111 1111`). Reserving $0$ and $255$ leaves stored exponents from $1$ to $254$ for normalized numbers ([Slide 20](#slide:L7-20)):

1. **Smallest normalized magnitude in single precision.** Choose the smallest allowed exponent and the smallest fraction.
   - `Exponent` $= 0000\,0001_2 = 1$, so $e = 1 - 127 = -126$.
   - `Fraction` $= 000\ldots 00_2 = 0$, so the significand is $1 + 0 = 1.0$.
   - Value: $\pm 1.0 \times 2^{-126} = \pm 1.175 \times 10^{-38} \approx \mathbf{\pm 1.2 \times 10^{-38}}$.
2. **Largest normalized magnitude in single precision.** Choose the largest allowed exponent and the largest fraction.
   - `Exponent` $= 1111\,1110_2 = 254$, so $e = 254 - 127 = +127$.
   - `Fraction` $= 111\ldots 11_2 = 1 - 2^{-23}$, so the significand is $1 + (1 - 2^{-23}) = 2 - 2^{-23} \approx 2.0$.
   - Value: $\pm (2 - 2^{-23}) \times 2^{+127} \approx \pm 2.0 \times 2^{+127} = \pm 3.403 \times 10^{+38} \approx \mathbf{\pm 3.4 \times 10^{+38}}$.

{slides:L7-21}

Double precision gives the exponent 11 bits, which run from $0$ (`000 0000 0000`) to $2047$ (`111 1111 1111`). Reserving $0$ and $2047$ leaves stored exponents from $1$ to $2046$ ([Slide 21](#slide:L7-21)):

1. **Smallest normalized magnitude in double precision.**
   - `Exponent` $= 000\,0000\,0001_2 = 1$, so $e = 1 - 1023 = -1022$.
   - `Fraction` $= 000\ldots 00_2 = 0$, so the significand is $1.0$.
   - Value: $\pm 1.0 \times 2^{-1022} = \pm 2.225 \times 10^{-308} \approx \mathbf{\pm 2.2 \times 10^{-308}}$.
2. **Largest normalized magnitude in double precision.**
   - `Exponent` $= 111\,1111\,1110_2 = 2046$, so $e = 2046 - 1023 = +1023$.
   - `Fraction` $= 111\ldots 11_2 = 1 - 2^{-52}$, so the significand is $2 - 2^{-52} \approx 2.0$.
   - Value: $\pm (2 - 2^{-52}) \times 2^{+1023} \approx \pm 2.0 \times 2^{+1023} = \pm 1.798 \times 10^{+308} \approx \mathbf{\pm 1.8 \times 10^{+308}}$.

Adding 3 extra exponent bits (from 8 to 11) raises the largest exponent from $+127$ to $+1023$, expanding the decimal range from $10^{\pm 38}$ to $10^{\pm 308}$.

| Property | Single precision (32 bits) | Double precision (64 bits) |
| :- | :-: | :-: |
| Sign / Exponent / Fraction bits | $1 / 8 / 23$ | $1 / 11 / 52$ |
| Bias | $127$ | $1023$ |
| Normalized `Exponent` field | $1$ to $254$ | $1$ to $2046$ |
| Actual exponent $e$ | $-126$ to $+127$ | $-1022$ to $+1023$ |
| Normalized magnitude range | $\approx 1.2 \times 10^{-38}$ to $3.4 \times 10^{+38}$ | $\approx 2.2 \times 10^{-308}$ to $1.8 \times 10^{+308}$ |

### Relative Precision {slides:L7-22} {#l7-ieee754-precision}

Range tells you how large or small a number can be, while **relative precision** tells you how many significant digits stay accurate across that range. Because normalization pins the leading `1` directly before the binary point, no fraction bits are spent on leading zeros. As [Slide 22](#slide:L7-22) states, **all fraction bits are significant**.

Changing the rightmost bit of a 23-bit single-precision `Fraction` shifts the significand by $2^{-23}$, while the significand itself lies between $1.0$ and $2.0$. So the relative step between adjacent representable numbers is about $2^{-23}$ in single precision and $2^{-52}$ in double precision.

Suppose a format has $n$ fraction bits and gives $d$ equivalent decimal digits of precision. Setting $10^{-d} = 2^{-n}$ and taking $\log_{10}$ of both sides gives $d = n \times \log_{10} 2$ (an addition explaining the slide's formula). Using $\log_{10} 2 \approx 0.30103 \approx 0.3$:

- **Single precision ($n = 23$):** $23 \times \log_{10} 2 \approx 23 \times 0.3 = 6.9$, or $23 \times 0.30103 = 6.92$. That captures 6 full decimal digits reliably and falls just short of a full 7th digit. [Slide 22](#slide:L7-22) writes: **approx 6 decimal digits of precision**.
- **Double precision ($n = 52$):** $52 \times \log_{10} 2 \approx 52 \times 0.3 = 15.6$, or $52 \times 0.30103 = 15.65$. [Slide 22](#slide:L7-22) rounds this up and writes: **approx 16 decimal digits of precision**.

In practice, a calculation that needs 10 accurate decimal digits loses its last 4 digits in single precision and needs double precision instead.

### Encoding a Decimal Number into IEEE 754 {slides:L7-23} {#l7-ieee754-encoding-example}

Converting a non-zero decimal number into IEEE 754 bits takes four mechanical steps: sign, normalized binary, biased exponent, and packed fraction. Try a simple case first: $+1.5$. It is positive ($S = 0$), and $1.5 = 1 + 0.5 = 1.1_2 \times 2^0$, which is already normalized with $e = 0$. In single precision, $\text{Exponent} = 0 + 127 = 127 = 0111\,1111_2$, and dropping `1.` leaves $\text{Fraction} = 1000\ldots 00_2$, giving `0 01111111 1000...00` (`0x3FC0 0000`).

The general procedure handles any non-zero normalized decimal number.

:::steps Encoding a normalized decimal number {#l7-ieee754-encode-steps}
1. **Set the sign bit $S$.** Write $S = 0$ if the number is positive, or $S = 1$ if it is negative.
2. **Convert the magnitude to binary and normalize it to $1.\text{fraction}_2 \times 2^e$.** Let $k$ be the number of places you shift the binary point.
   - *Magnitude at least $2$:* shift the binary point left by $k$ places until one `1` sits to its left; set $e = +k$.
   - *Magnitude at least $1$ and strictly less than $2$:* the binary point stays put; set $e = 0$.
   - *Magnitude strictly less than $1$:* shift the binary point right by $k$ places past the first `1`; set $e = -k$.
3. **Compute the biased `Exponent`.** Add $127$ for single precision or $1023$ for double precision to $e$. Convert the sum to an 8-bit unsigned binary integer for single precision, or an 11-bit one for double precision.
4. **Form `Fraction` and pack the word.** Drop the leading `1.` and pad the remaining bits on the right with zeros. Use 23 fraction bits for single precision, or 52 for double precision. Concatenate $S$, `Exponent`, and `Fraction` from left to right.
:::

Now apply the procedure to the lecture's worked example on [Slide 23](#slide:L7-23).

:::example Representing -0.75 in single and double precision {#l7-ex-neg-075}
**Given.** Decimal value $x = -0.75$. Single precision uses 8 exponent bits, $\text{Bias} = 127$, and 23 fraction bits. Double precision uses 11 exponent bits, $\text{Bias} = 1023$, and 52 fraction bits.

**Find.** The IEEE 754 single-precision and double-precision bit patterns for $-0.75$.

**Method.** Follow the four normalized encoding steps: sign, normalized binary form, biased exponent, and padded fraction.

1. **Sign bit.** Because $-0.75 < 0$, set $S = \mathbf{1}$.
2. **Binary magnitude.** Split $0.75$ into negative powers of $2$: $0.75 = 0.5 + 0.25 = 2^{-1} + 2^{-2} = \mathbf{0.11_2}$.
3. **Normalize.** The magnitude is less than $1$, so shift the binary point $1$ place right to put the first `1` before it: $0.11_2 = 1.1_2 \times 2^{-1}$. Together with the sign, $-0.75 = (-1)^1 \times 1.1_2 \times 2^{-1}$, so $e = \mathbf{-1}$.
4. **Fraction bits.** Drop the leading `1.` from $1.1_2$, leaving a single `1` bit. Pad on the right with zeros:
   - Single (23 bits): `1` followed by 22 zeros, written `1000 0000 0000 0000 0000 000`.
   - Double (52 bits): `1` followed by 51 zeros, written `1000...00`.
5. **Single-precision biased exponent.** Add $\text{Bias} = 127$: $\text{Exponent} = -1 + 127 = 126$. Write $126$ in 8-bit binary ($126 = 127 - 1 = 0111\,1111_2 - 1$): $\mathbf{0111\,1110_2}$.
6. **Double-precision biased exponent.** Add $\text{Bias} = 1023$: $\text{Exponent} = -1 + 1023 = 1022$. Write $1022$ in 11-bit binary ($1022 = 1023 - 1 = 011\,1111\,1111_2 - 1$): $\mathbf{011\,1111\,1110_2}$.
7. **Pack both words.** Join $S$, `Exponent`, and `Fraction` in order, then group into 4-bit hex nibbles:
   - Single (32 bits): `1 01111110 10000000000000000000000` $= \text{\texttt{1011 1111 0100 0000 0000 0000 0000 0000}}_2 =$ **`0xBF40 0000`**.
   - Double (64 bits): `1 01111111110 1000...00` $= \text{\texttt{1011 1111 1110 1000}}_2$ followed by 48 zeros $=$ **`0xBFE8 0000 0000 0000`**.

**Check.** Decode both packed words with the normalized formula to confirm each recovers $-0.75$:
- Single exponent and fraction: from `0xBF40 0000`, `Exponent` is `0111 1110` $= 64 + 32 + 16 + 8 + 4 + 2 = 126$, and `Fraction` is $2^{-1} = 0.5$.
- Single value: $(-1)^1 \times (1 + 0.5) \times 2^{126 - 127} = -1.5 \times 2^{-1} = -0.75$.
- Double value: from `0xBFE8 0000 0000 0000`, `Exponent` is $1023 - 1 = 1022$, so $(-1)^1 \times (1 + 0.5) \times 2^{1022 - 1023} = -1.5 \times 2^{-1} = -0.75$.

**Answer.** In single precision, $-0.75$ is **`1 01111110 1000...00`** (`0xBF40 0000`). In double precision, $-0.75$ is **`1 01111111110 1000...00`** (`0xBFE8 0000 0000 0000`).
:::

:::widget ieee754 preset=l7-23
Inspect the bit fields of `-0.75`, then enter `+1.5` and `-6.25` to watch the sign, biased exponent, and fraction bits change while `1.` stays hidden.
:::

### Denormalized Numbers {slides:L7-24} {#l7-ieee754-denormalized}

Now suppose a calculation produces $+2^{-128}$ in single precision. Its actual exponent is $-128$, which sits below the smallest normalized exponent of $-126$. That condition is **exponent underflow**. [Slide 24](#slide:L7-24) describes it as an **exponent too small to represent** in normalized form. Without another representation, every non-zero magnitude smaller than $2^{-126}$ would collapse straight to $0$, erasing the difference between tiny non-zero numbers and exact zero.

:::keyidea The idea behind denormalized numbers {#l7-denorm-idea}
When the exponent falls below the normalized floor, stop requiring a leading `1.` and shift the fraction bits to the right instead. Each right shift raises the exponent by 1, letting the number fit at the cost of fewer significant fraction bits.
:::

Watch how $+2^{-128}$ fits into single precision. Written in normalized form, it is $1.0_2 \times 2^{-128}$, which is $2$ steps below the floor $-126$. Shift the significand right by $2$ places and add $2$ to the exponent so the value does not change:

$$
1.0_2 \times 2^{-128} = 0.1_2 \times 2^{-127} = 0.01_2 \times 2^{-126}
$$

Now the exponent is $-126$, the leading digit before the binary point is `0`, and the bits after the binary point are `0100...00`.

To signal that the hidden bit has switched from `1` to `0`, IEEE 754 pairs the reserved all-zero `Exponent` (`000...0`) with a non-zero `Fraction`. Any pattern with that combination is a **denormalized number**. Because the exponent bits are fixed at zero as a tag, hardware fixes the actual exponent at $1 - \text{Bias}$. That gives $1 - 127 = -126$ in single precision and $1 - 1023 = -1022$ in double precision. In our $+2^{-128}$ case, hardware stores $S = 0$, $\text{Exponent} = 0000\,0000_2$, and $\text{Fraction} = 0100\ldots 00_2$ (`0x0020 0000`).

Notice why the fixed exponent is $1 - \text{Bias}$ and not $0 - \text{Bias}$ (an addition showing the boundary values). With `Exponent` $= 0$ and `Fraction` $= 111\ldots 11_2 = 1 - 2^{-23}$, the largest positive single-precision denormalized number is $(1 - 2^{-23}) \times 2^{-126}$. That sits exactly one step of $2^{-23} \times 2^{-126} = 2^{-149}$ below the smallest normalized number $1.0 \times 2^{-126}$, so values shrink smoothly toward zero instead of jumping over a gap. Setting only the rightmost fraction bit (`0x0000 0001`) gives the smallest positive single-precision denormalized value, $2^{-23} \times 2^{-126} = 2^{-149} \approx 1.4 \times 10^{-45}$. In double precision, the smallest positive denormalized value is $2^{-52} \times 2^{-1022} = 2^{-1074} \approx 4.9 \times 10^{-324}$.

:::formula Denormalized IEEE 754 value {#l7-ieee754-denorm-formula}
$$
x = (-1)^S \times (0 + \text{Fraction}) \times 2^{(1 - \text{Bias})}
$$
Applies when $\text{Exponent} = 0$ and $\text{Fraction} \neq 0$. For $+2^{-128}$ in single precision: $S = 0$, $\text{Fraction} = 0.01_2 = 0.25$, and $1 - \text{Bias} = 1 - 127 = -126$, giving $+0.25 \times 2^{-126} = 2^{-128}$. [Slide 25](#slide:L7-25) writes the same equation as $(-1)^{\text{sign}} \times 0.f \times 2^{1 - \text{bias}}$, where $f$ is shorthand for `Fraction` and $0.f$ means $0 + \text{Fraction}$.
:::

### The Complete IEEE 754 Encoding Table {slides:L7-25} {#l7-ieee754-encoding-table}

With both reserved exponent patterns assigned, every 32-bit or 64-bit word maps to one of five kinds of object. These include infinity and **Not a Number (`NaN`)**. [Slide 25](#slide:L7-25) summarizes all five cases in one encoding table.

| Single `Exponent` | Single `Fraction` | Double `Exponent` | Double `Fraction` | Object represented |
| :-: | :-: | :-: | :-: | :- |
| $0$ | $0$ | $0$ | $0$ | $0$ (zero) |
| $0$ | Non-zero | $0$ | Non-zero | $\pm$ Denormalized number |
| $1$ to $254$ | Anything | $1$ to $2046$ | Anything | $\pm$ Normalized floating-point number |
| $255$ | $0$ | $2047$ | $0$ | $\pm$ Infinity |
| $255$ | Non-zero | $2047$ | Non-zero | `NaN` (Not a Number) |

Each row serves a specific hardware role:

- **Zero (`Exponent = 0`, `Fraction = 0`).** Normalized numbers always carry a hidden `1.`, so they can never equal zero. Reserving all zeros in both fields gives $+0$ for $S = 0$ (`0x0000 0000`) and $-0$ for $S = 1$ (`0x8000 0000`).
- **Denormalized number (`Exponent = 0`, `Fraction` non-zero).** Handles exponent underflow using hidden bit `0` and actual exponent $1 - \text{Bias}$.
- **Normalized floating-point number (`Exponent` $= 1$ to $254$ in single, or $1$ to $2046$ in double).** This is the standard case (Slide 25 labels this row **$\pm$Floating-point number**), using hidden bit `1` and actual exponent $\text{Exponent} - \text{Bias}$.
- **$\pm$Infinity (`Exponent = 255` in single or `2047` in double; `Fraction = 0`).** Represents a value that overflows past the largest finite magnitude, or results from dividing a non-zero number by zero (an addition for context: $1.0 / 0.0 = +\infty$). Giving infinity its own bit pattern lets hardware signal overflow cleanly instead of wrapping around to a wrong finite number.
- **`NaN` (`Exponent = 255` in single or `2047` in double; `Fraction` non-zero).** Marks the result of an operation with no valid numerical answer. [Slide 25](#slide:L7-25) gives two standard examples: **$\infty - \infty$** and **$0 / 0$**.

{{fig:l7-ieee754-numberline}} places all five single-precision cases for $S = 0$ along one axis.

:::diagram l7-ieee754-numberline
Positive single-precision IEEE 754 value regions on a non-linear axis, from zero through denormalized and normalized numbers to infinity.
:::

:::explain
The horizontal axis shows positive single-precision values increasing from left to right on a non-linear scale, with negative values mirroring it when $S = 1$. Violet marks the reserved special values: the dot at $0$ on the left and the dot at $+\infty$ on the right. The violet box underneath marks `NaN`, which does not sit anywhere on the number line. Between $0$ and $+\infty$, the amber band holds denormalized numbers with hidden bit $0$, and the blue band holds normalized numbers with hidden bit $1$. Find the boundary where amber meets blue: the largest denormalized value, $(1 - 2^{-23}) \times 2^{-126}$, sits right next to the smallest normalized value, $1.0 \times 2^{-126}$.
:::

To decode a 32-bit or 64-bit IEEE 754 pattern by hand, classify its exponent and fraction first, then apply the matching formula.

:::steps Decoding an IEEE 754 bit pattern {#l7-ieee754-decode-steps}
1. **Expand to binary and split the three fields.** Convert each hex digit to 4 binary bits. Slice left to right into 1 bit for $S$, 8 or 11 bits for `Exponent`, and 23 or 52 bits for `Fraction`. Read `Exponent` as an unsigned decimal integer.
2. **Classify the pattern and evaluate it.**
   - *`Exponent` $= 0$ and `Fraction` is all zeros:* the value is $+0$ when $S = 0$, or $-0$ when $S = 1$. Stop.
   - *`Exponent` $= 0$ and `Fraction` is non-zero:* it is denormalized. Evaluate $(-1)^S \times (0 + \text{Fraction}) \times 2^{1 - \text{Bias}}$ and stop.
   - *`Exponent` is from $1$ to $254$ in single precision, or $1$ to $2046$ in double precision:* it is normalized. Evaluate $(-1)^S \times (1 + \text{Fraction}) \times 2^{\text{Exponent} - \text{Bias}}$ and stop.
   - *`Exponent` is $255$ in single precision or $2047$ in double precision, and `Fraction` is all zeros:* the value is $+\infty$ when $S = 0$, or $-\infty$ when $S = 1$. Stop.
   - *`Exponent` is $255$ in single precision or $2047$ in double precision, and `Fraction` is non-zero:* the value is `NaN`. Stop.
:::

:::pitfall Three mistakes to avoid in IEEE 754 encoding and decoding {#l7-ieee754-pitfalls}
- **Keeping the leading `1.` inside `Fraction`.** The normalized binary value is $1.1_2$, so it is tempting to write `1100...0` into `Fraction`. Hardware always restores another `1.` for normalized numbers, so storing `1100...0` decodes as $1.11_2 = 1.75$ instead of $1.5$.
- **Using $0 - \text{Bias}$ for a denormalized number.** Because the stored `Exponent` field equals `0`, plugging `0` into the normalized exponent formula gives $0 - 127 = -127$. That cuts every single-precision denormalized value in half, turning the largest one into $(1 - 2^{-23}) \times 2^{-127} \approx 0.5 \times 2^{-126}$ instead of $(1 - 2^{-23}) \times 2^{-126}$. Always use $1 - \text{Bias}$.
- **Forgetting to add the bias when encoding a negative exponent.** Storing $e = -1$ directly as 8-bit two's complement `1111 1111` puts `255` in the `Exponent` field. A decoder reads `Exponent = 255` as infinity or `NaN`, not as a normalized number near $-0.75$.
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

**Method.** Set $S$, convert the magnitude to normalized binary $1.\text{fraction}_2 \times 2^e$, compute $\text{Exponent} = e + \text{Bias}$ in binary, drop the hidden `1.`, and pack the fields.

**(a) Single precision.**

1. **Sign bit.** Because $+13.625 > 0$, set $S = \mathbf{0}$.
2. **Integer part in binary.** Split $13$ into powers of $2$: $13 = 8 + 4 + 1 = 2^3 + 2^2 + 2^0 = \mathbf{1101_2}$.
3. **Fractional part in binary.** Split $0.625$ into negative powers of $2$: $0.625 = 0.5 + 0.125 = 2^{-1} + 2^{-3} = \mathbf{0.101_2}$. Combining both parts gives $13.625 = 1101.101_2$.
4. **Normalize.** The magnitude is at least $2$, so shift the binary point $3$ places left to leave one `1` before it: $1101.101_2 = 1.101101_2 \times 2^{+3}$. Thus $e = \mathbf{+3}$.
5. **Single-precision biased exponent.** Add $\text{Bias} = 127$: $\text{Exponent} = 3 + 127 = 130$. Split $130$ into powers of $2$: $130 = 128 + 2 = 2^7 + 2^1 = \mathbf{1000\,0010_2}$.
6. **Single-precision fraction.** Drop the leading `1.` from $1.101101_2$, leaving `101101` (6 bits), and pad with $23 - 6 = 17$ trailing zeros: `1011 0100 0000 0000 0000 000`.
7. **Pack and convert to hex.** Concatenate $S$, `Exponent`, and `Fraction`: `0 10000010 10110100000000000000000`. Regroup into eight 4-bit nibbles: `0100 0001 0101 1010 0000 0000 0000 0000`, which gives **`0x415A 0000`**.

**(b) Double precision.**

1. **Shared sign and normalized form.** From part (a), $S = 0$, $e = +3$, and the bits after `1.` are `101101`.
2. **Double-precision biased exponent.** Add $\text{Bias} = 1023$: $\text{Exponent} = 3 + 1023 = 1026$. Split $1026$ into powers of $2$: $1026 = 1024 + 2 = 2^{10} + 2^1 = \mathbf{100\,0000\,0010_2}$.
3. **Double-precision fraction.** Pad `101101` (6 bits) with $52 - 6 = 46$ trailing zeros.
4. **Pack and convert to hex.** Concatenate $S$, `Exponent`, and `Fraction`: `0 10000000010 101101` followed by 46 zeros. Regroup the first 20 bits into five 4-bit nibbles: `0100 0000 0010 1011 0100` (`402B4`), followed by eleven `0` nibbles, giving **`0x402B 4000 0000 0000`**.

**Check.**
- **(a) Single fields from `0x415A 0000`:** $S = 0$, $\text{Exponent} = 128 + 2 = 130$, and the `1` bits in `Fraction` sit at $2^{-1}, 2^{-3}, 2^{-4}, 2^{-6}$, giving significand $1 + 0.5 + 0.125 + 0.0625 + 0.015625 = 1.703125$.
- **(a) Single value:** $1.703125 \times 2^{130 - 127} = 1.703125 \times 8 = 13.625$.
- **(b) Double value from `0x402B 4000 0000 0000`:** $S = 0$, $\text{Exponent} = 1024 + 2 = 1026$, and the fraction bits are again `101101`, giving $1.703125 \times 2^{1026 - 1023} = 1.703125 \times 8 = 13.625$.

**Answer.** (a) Single precision: `0 10000010 10110100000000000000000` (**`0x415A 0000`**). (b) Double precision: `0 10000000010 101101` followed by 46 zeros (**`0x402B 4000 0000 0000`**).
:::

{slides:L7-25}

:::question Decoding four 32-bit IEEE 754 hexadecimal patterns {#l7-q-decode-patterns}
Each 32-bit hexadecimal word represents a single-precision IEEE 754 object. Classify each word using the encoding table and find its exact value (leave powers of $2$ unexpanded where needed).

- **(a)** `0xC194 0000`
- **(b)** `0x8060 0000`
- **(c)** `0xFF80 0000`
- **(d)** `0x7FC0 0001`
:::

:::solution
**Given.** Four 32-bit single-precision hexadecimal words: (a) `0xC194 0000`, (b) `0x8060 0000`, (c) `0xFF80 0000`, (d) `0x7FC0 0001`, with single-precision $\text{Bias} = 127$.

**Find.** The IEEE 754 category and exact value of each word.

**Method.** Expand each word to 32 binary bits, slice into the 1-bit $S$, 8-bit `Exponent`, and 23-bit `Fraction`, classify by the encoding table, and evaluate.

**(a) `0xC194 0000`.**

1. **Binary expansion.** `1100 0001 1001 0100 0000 0000 0000 0000`.
2. **Slice the fields.** $S = 1$, $\text{Exponent} = 1000\,0011_2 = 128 + 2 + 1 = \mathbf{131}$, and $\text{Fraction} = 0010\,100\ldots 0_2$.
3. **Classify.** Because $1 \le 131 \le 254$, this is a **normalized number**.
4. **Exponent and fraction value.** Actual exponent $e = 131 - 127 = 4$; $\text{Fraction} = 2^{-3} + 2^{-5} = 1/8 + 1/32 = 4/32 + 1/32 = \mathbf{5/32}$.
5. **Evaluate.** $(-1)^1 \times (1 + 5/32) \times 2^4 = -(37/32) \times 16 = -37/2 = \mathbf{-18.5}$.

**(b) `0x8060 0000`.**

1. **Binary expansion.** `1000 0000 0110 0000 0000 0000 0000 0000`.
2. **Slice the fields.** $S = 1$, $\text{Exponent} = 0000\,0000_2 = \mathbf{0}$, and $\text{Fraction} = 1100\,000\ldots 0_2$.
3. **Classify.** Because $\text{Exponent} = 0$ and `Fraction` is non-zero, this is a **denormalized number**.
4. **Exponent and fraction value.** The hidden bit is `0` and the actual exponent is $1 - 127 = -126$; $\text{Fraction} = 2^{-1} + 2^{-2} = 0.5 + 0.25 = \mathbf{0.75}$.
5. **Evaluate.** $(-1)^1 \times (0 + 0.75) \times 2^{-126} = \mathbf{-0.75 \times 2^{-126}}$ (equivalently $-3 \times 2^{-128}$).

**(c) `0xFF80 0000`.**

1. **Binary expansion.** `1111 1111 1000 0000 0000 0000 0000 0000`.
2. **Slice the fields.** $S = 1$, $\text{Exponent} = 1111\,1111_2 = \mathbf{255}$, and `Fraction` is all zeros ($0$).
3. **Classify.** Because $\text{Exponent} = 255$, $\text{Fraction} = 0$, and $S = 1$, this is **negative infinity** ($-\infty$).

**(d) `0x7FC0 0001`.**

1. **Binary expansion.** `0111 1111 1100 0000 0000 0000 0000 0001`.
2. **Slice the fields.** $S = 0$, $\text{Exponent} = 1111\,1111_2 = \mathbf{255}$, and $\text{Fraction} = 1000\,0000\,0000\,0000\,0000\,001_2 \neq 0$.
3. **Classify.** Because $\text{Exponent} = 255$ and `Fraction` is non-zero, this is **`NaN`** (Not a Number).

**Check.**
- **(a)** Re-encode $-18.5$ from scratch: $18.5 = 16 + 2 + 0.5 = 10010.1_2 = 1.00101_2 \times 2^4$. Then $S = 1$, $\text{Exponent} = 4 + 127 = 131 = 1000\,0011_2$, and $\text{Fraction} = 001010\ldots 0_2$, packing to `1100 0001 1001 0100 0000 0000 0000 0000` (`0xC194 0000`).
- **(b)** Shift $-0.75 \times 2^{-126}$ back to normalized form: $-0.11_2 \times 2^{-126} = -1.1_2 \times 2^{-127}$. Its exponent $-127$ is $1$ step below $-126$, so shifting right by $1$ place yields $0.11_2 \times 2^{-126}$, matching $\text{Fraction} = 1100\ldots 0_2$ and $\text{Exponent} = 0$.
- **(c)** In `0xFF80 0000`, the top 9 bits are `1 11111111` (`0xFF8`) and all lower 23 bits are `0`, confirming $-\infty$.
- **(d)** In `0x7FC0 0001`, bit 31 is `0` and bits 30 to 23 are all `1`. Bits 22 and 0 are `1`, so `Fraction` is non-zero, confirming `NaN`.

**Answer.** (a) Normalized number: **$-18.5$**. (b) Denormalized number: **$-0.75 \times 2^{-126}$** (or $-3 \times 2^{-128}$). (c) **Negative infinity** ($-\infty$). (d) **`NaN`** (Not a Number).
:::

{slides:L7-19}

:::question Why biased exponents beat two's complement for hardware comparison {#l7-q-twos-complement-exponent}
A classmate proposes replacing the biased-127 exponent in single precision with an 8-bit two's complement exponent, keeping the order $S$, `Exponent`, `Fraction`. The classmate claims hardware could still compare any two positive normalized floating-point numbers as 32-bit unsigned integers. Test this claim on $+0.5$ and $+2.0$, and explain what goes wrong.
:::

:::solution
**Answer.** The classmate is wrong. With an 8-bit two's complement exponent, $+0.5$ produces a larger 32-bit unsigned integer (`0x7F80 0000`) than $+2.0$ (`0x0080 0000`), so an unsigned comparison wrongly decides that $+0.5 > +2.0$. Biased notation avoids this flip because adding $127$ puts every negative normalized actual exponent below every non-negative one in unsigned order.

**Why.**

1. Write $+0.5$ and $+2.0$ in normalized binary form, both with $S = 0$ and $\text{Fraction} = 000\ldots 00_2$:
   - $+0.5 = 1.0_2 \times 2^{-1}$, so $e = -1$.
   - $+2.0 = 1.0_2 \times 2^{+1}$, so $e = +1$.
2. Under the classmate's 8-bit two's complement exponent, $e = -1$ becomes `1111 1111`, which is $255$ as an unsigned integer. Meanwhile $e = +1$ becomes `0000 0001`, which is $1$ as an unsigned integer. Packing $S$, `Exponent`, and `Fraction` gives:
   - $+0.5$: `0 11111111 000...00`, which is `0x7F80 0000`.
   - $+2.0$: `0 00000001 000...00`, which is `0x0080 0000`.
3. Comparing those 32-bit words as unsigned integers checks the leftmost differing bit, which is bit 30 (the sign bit of the two's complement exponent). Because `1111 1111` ($255$) is greater than `0000 0001` ($1$), unsigned comparison reports `0x7F80 0000 > 0x0080 0000`, concluding $+0.5 > +2.0$.
4. Under IEEE 754 biased-127 exponents, the same two actual exponents become $-1 + 127 = 126 = 0111\,1110_2$ (`0x3F00 0000`) and $+1 + 127 = 128 = 1000\,0000_2$ (`0x4000 0000`). Since $126 < 128$, unsigned comparison reports `0x3F00 0000 < 0x4000 0000`, matching $+0.5 < +2.0$.

**Common wrong answer.** "Two's complement works fine as long as the comparator treats the 32-bit word as a signed integer instead of an unsigned integer." That still fails: both $+0.5$ and $+2.0$ have $S = 0$ in bit 31, so a 32-bit signed comparator treats both words as positive integers and still reads `0x7F80 0000 > 0x0080 0000`.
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
| single precision | single-precision | #l7-ieee754-representation | The 32-bit IEEE 754 floating-point format with 1 sign bit, an 8-bit exponent (bias 127), and a 23-bit fraction. |
| double precision | double-precision | #l7-ieee754-representation | The 64-bit IEEE 754 floating-point format with 1 sign bit, an 11-bit exponent (bias 1023), and a 52-bit fraction. |
| actual exponent | | #l7-ieee754-representation | The true power of 2 in a binary scientific-notation number before adding the IEEE 754 bias. |
| significand | normalized significand | #l7-ieee754-representation | The magnitude part of a binary floating-point number after restoring the hidden bit before the binary point. |
| hidden bit | implicit leading bit | #l7-ieee754-representation | The leading digit before the binary point that IEEE 754 omits from storage: 1 for normalized numbers and 0 for denormalized numbers. |
| Fraction | fraction field | #l7-ieee754-representation | The stored bits to the right of the binary point in an IEEE 754 word (23 bits in single precision, 52 bits in double precision). |
| Bias | exponent bias | #l7-ieee754-representation | The fixed offset added to the actual exponent so every stored exponent is an unsigned integer (127 for single, 1023 for double). |
| relative precision | | #l7-ieee754-precision | The step between adjacent representable numbers divided by the number itself, about $2^{-23}$ in single precision and $2^{-52}$ in double precision. |
| exponent underflow | underflow | #l7-ieee754-denormalized | The condition where a non-zero number's actual exponent is smaller than the minimum normalized exponent ($-126$ in single, $-1022$ in double). |
| denormalized number | denormalized numbers; denormalised number; denormalised numbers | #l7-ieee754-denormalized | A non-zero IEEE 754 number with all-zero exponent, hidden bit 0, and fixed actual exponent $1 - \text{Bias}$, used for gradual underflow. |
| NaN | Not a Number | #l7-ieee754-encoding-table | Special IEEE 754 encoding (all-one exponent and non-zero fraction) representing an undefined arithmetic result such as $\infty - \infty$ or $0 / 0$. |
| sign bit | | | hide |
| Exponent | | | hide |
| non-negative | | | hide |
| negative | | | hide |
| normalized | | | hide |
| normalized number | | | hide |
| approx 6 decimal digits of precision | | | hide |
| approx 16 decimal digits of precision | | | hide |
| all fraction bits are significant | | | hide |
| exponent too small to represent | | | hide |
| negative infinity | | | hide |
:::
