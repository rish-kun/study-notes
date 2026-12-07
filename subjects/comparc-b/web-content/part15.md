# Memory Hierarchy (slides 35 to 69) {slides:L30-35} {#l30b-memory-hierarchy}

The [direct mapped cache](#l30a-direct-mapped-cache) gives every memory block exactly one place in the cache. That keeps a hit fast, because only one place has to be checked. It also means that two busy blocks with the same place keep throwing each other out. This half of the lecture first gives a block more than one place, and counts what that costs. It then asks how a designer can make the remaining misses rarer and cheaper.

A word on names. Part 14 calls a place in the cache that holds one block an entry. Slides 35 to 41 call the same place a line, and slides 42 to 48 a cache block or an entry. These notes keep the name entry for the place, and block for the memory data copied into it. The figures of this chapter use three hues for meaning. Green marks a hit or a block just placed. Red marks a miss or a block thrown out, and blue marks the entries that are searched.

## Fully Associative Mapping {slides:L30-35} {#l30b-fully-associative}

A direct mapped cache has one weak spot: two blocks that need the same entry. This section shows the weak spot on a small case, then removes it by letting a block go into any entry.

### The Limitation of Direct Mapping {#l30b-dm-limitation}

Take a direct mapped cache with 8 entries, each holding a 1-word block. A loop reads block 0, then block 8, then block 0 again, then block 8 again, and so on. By the direct mapped rule, the entry of a block is its block number mod 8. Block 0 goes to entry $0 \bmod 8 = 0$, and block 8 goes to entry $8 \bmod 8 = 0$ as well.

So the two blocks fight over entry 0. Reading block 0 misses and loads it into entry 0. Reading block 8 misses and throws block 0 out. Reading block 0 again misses and throws block 8 out. Every access misses, while entries 1 to 7 stay empty the whole time. {{fig:l30b-dm-conflict}} shows the fight.

:::diagram l30b-dm-conflict
Blocks 0 and 8 both map to entry 0 of an 8-entry direct mapped cache, while the other seven entries stay empty (notes' drawing; slide 35 has no figure).
:::

:::explain
The left side shows the two memory blocks of the loop. The right side shows the 8 entries of the cache, numbered 0 to 7. Follow the two red arrows: both end at entry 0, because $0 \bmod 8$ and $8 \bmod 8$ are both 0. Entry 0 is red because each access throws out the block that is there. Count the grey entries marked empty: there are seven of them.
:::

Slide 35 names both effects. When a program uses two blocks that map to the same entry again and again, **cache misses are very high**. And the **cache utilization becomes low**: only a small share of the entries holds useful data. Here it is 1 entry of 8.

The slide then asks for a better mapping. It writes: **no line replacement until a line is empty**. That means no block is thrown out while an empty entry is still free. (The slide spells "devise" as "device".) The slide's answer is a mapping in which **any block of main memory can map to any line**. That is fully associative mapping.

### Any Block in Any Entry {slides:L30-36} {#l30b-fa-mapping}

In a **fully associative cache**, a block of main memory can load into any entry of the cache. In the loop of 0 and 8, block 8 can then go into entry 1 while block 0 stays in entry 0. So only the first read of each block misses. After that, every read hits.

Because a block can sit in any entry, the entry number no longer tells which block is there. So the address has no line field. Slide 36 writes that the **memory address is interpreted as tag and word**. The word field picks one word inside the block; it is the offset of part 14 counted in words. The tag is the whole rest of the address. It is the block number itself, so the slide says the **tag uniquely identifies the block of main memory**.

The figure on slide 36 names the entries $L_0$ to $L_{m-1}$, where $m$ is the number of entries in the cache. It shows one block of main memory, b words wide, with an arrow to every entry. Each entry holds a tag part, t bits wide, and a data part of b words.

{slides:L30-37}

Slide 37 gives a machine and asks for its address split.

**Given.**

| Quantity | Value |
| :- | :- |
| Cache data | 2K words |
| Main memory | 64K words |
| Block size | 4 words |
| Addressing | one address per word, since every size is given in words |

Here K means 1024.

**Find.** The widths of the tag and word fields.

**Method.** The address must name every word of memory. The word field names a word inside a block, and the tag names the block.

1. **Address width.** $64\text{K} = 64 \times 1024 = 65536$ words, and $2^{16} = 65536$. So an address has **16** bits.
2. **Word field.** A block has 4 words, and $2^2 = 4$. So the word field has **2** bits.
3. **Entries.** $2\text{K} = 2 \times 1024 = 2048$ words of data, and $2048 / 4 = \mathbf{512}$ entries. This number is not a field of the address; it is the number of tags the cache must search.
4. **Tag.** Everything that is not the word field: $16 - 2 = \mathbf{14}$ bits.

So the address splits as tag 14 bits, then word 2 bits.

**Check.** Count the memory blocks a second way: $65536 / 4 = 16384$ blocks. A 14-bit tag can name $2^{14} = 16384$ different blocks. The two counts match, so each tag names one block of memory.

:::widget cache-address preset=l30-37
Change the block size to 8 words and predict the new tag width before you look.
:::

{slides:L30-38}

Slide 38 shows how a fully associative cache looks up an address. On the slide, $s$ is the width of the tag and $w$ is the width of the word field. In the slide 37 machine, $s = 14$ and $w = 2$.

1. The tag goes to a **Compare** block. A **comparator** is a circuit that outputs 1 when two numbers are equal. The cache compares the address tag with the stored tag of every entry at the same time.
2. If one stored tag matches, the output says **hit in cache**. The word field then picks one of the 4 words of that entry.
3. If no stored tag matches, the output says **miss in cache**. The whole address, $s + w$ bits, goes to main memory.
4. Main memory sends back the block that missed. The slide calls it $B_j$, where $j$ is the block number, and writes $W(i)$ for word $i$ of memory. Block $j$ holds the words $W(4j)$ to $W(4j + 3)$, because every block has 4 words.

Searching every entry at the same time needs one comparator per entry. So the slide 37 cache needs 512 comparators, each 14 bits wide. A direct mapped cache of the same size needs one. {{fig:l30b-fa-organisation}} redraws the lookup.

:::diagram l30b-fa-organisation
A fully associative lookup for the slide 37 cache: the 14-bit tag is compared with the tags of all 512 entries at once, one comparator per entry (redraws slides 36 and 38).
:::

:::explain
Start at the address at the top, split into a 14-bit tag and a 2-bit word field. Follow the blue tag bus down: it reaches every comparator, one beside each entry. Each comparator also reads its own entry's stored tag. The comparator outputs go into one OR gate, which says hit when any one of them is 1. Find the word field arrow: it picks one of the 4 words from the entry that matched.
:::

A fully associative cache never throws a block out while an entry is free. The price is a comparator for every entry.

## Set Associative Mapping {slides:L30-39} {#l30b-set-associative-mapping}

A fully associative cache removes the fight over one entry, but it needs hundreds of comparators. A direct mapped cache needs one comparator, but its blocks fight. Set associative mapping sits between the two: a few comparators, and most of the freedom.

### Sets and Ways {#l30b-sets-and-ways}

The cache is cut into groups of entries. Each group is a **set**, and every set has the same number of entries. A block may go into any entry of one set, and only that set. A cache whose sets hold n entries each is an **n-way set associative cache**. A **way** is one entry position: way 0 is the first entry of every set, way 1 the second, and so on.

Slide 39's instance has 2 entries per set. That is **2-way set associative mapping**: a given block can be in one of the 2 entries of its set.

The set of a block is found the way part 14 found an entry, but with sets: set number = block number mod number of sets. Take the 8-entry cache again, now as 2-way. It has $8 / 2 = 4$ sets. Block 0 goes to set $0 \bmod 4 = 0$, and block 8 goes to set $8 \bmod 4 = 0$. They share set 0, but set 0 has two entries. So both blocks fit, and the loop of 0 and 8 misses only on the first read of each.

### The 2-Way Address Split {slides:L30-40} {#l30b-two-way-split}

Slide 40 takes the machine of slide 37 and makes it 2-way set associative.

**Given.**

| Quantity | Value |
| :- | :- |
| Cache data | 2K words |
| Main memory | 64K words, so 16-bit word addresses (slide 37 working, step 1) |
| Block size | 4 words, so a 2-bit word field (step 2) |
| Entries | 512 (step 3) |
| Entries per set | 2 |

**Find.** The widths of the tag, set and word fields.

**Method.** The set field must name every set. The tag holds the bits of the block number that the set field does not.

1. **Sets.** $512 / 2 = 256$ sets, and $2^8 = 256$. So the set field has **8** bits.
2. **Word field.** A block has 4 words, and $2^2 = 4$, so **2** bits.
3. **Tag.** $16 - 8 - 2 = \mathbf{6}$ bits.

So the address splits as tag 6 bits, set 8 bits, word 2 bits.

**Check.** The tag and the set field together name the block, so together they must have the 14 bits of the fully associative tag: $6 + 8 = 14$. They do.

The three mappings of this one machine can be set side by side. The direct mapped row is an addition: the slides do not work it. It has 512 entries, and $2^9 = 512$, so its line field has 9 bits.

| Mapping | Tag bits | Set or line field | Word bits | Comparators |
| :- | :-: | :-: | :-: | :-: |
| Direct mapped (addition) | $16 - 9 - 2 = 5$ | 9 bits (512 entries) | 2 | 1 |
| 2-way set associative | $16 - 8 - 2 = 6$ | 8 bits (256 sets) | 2 | 2 |
| Fully associative | $16 - 2 = 14$ | none | 2 | 512 |

Each time the ways double, the sets halve. So the set field loses one bit, and the tag gains it.

:::widget cache-address preset=l30-40
Set Blocks per set to 4, then 8, and watch one bit move from the set field to the tag each time.
:::

### The k-Way Organisation {slides:L30-41} {#l30b-k-way-organisation}

Slide 41 draws the lookup for a cache with k entries per set. Here $s$ is still the width of the whole block number, and $d$ is the width of the set field. The slide writes the address as three fields: Tag with $s - d$ bits, Set with $d$ bits, and Word with $w$ bits. In the 2-way machine, $s = 14$, $d = 8$, $s - d = 6$ and $w = 2$.

1. The set field selects one set. The slide names the entries of the cache $F_0$, $F_1$, $F_2$ and so on. Set 0 holds the entries $F_0$ to $F_{k-1}$, and Set 1 holds $F_k$ to $F_{2k-1}$.
2. The tag is compared with the k stored tags of that set at the same time. That needs k comparators, not one per entry.
3. On a hit, the word field picks the word from the entry that matched.
4. On a miss, the whole address goes to main memory. Block $B_j$ comes back and is placed in one entry of its set.

{{fig:l30b-sa-organisation}} redraws this organisation.

:::diagram l30b-sa-organisation
A k-way set associative lookup: the set field picks one row of k entries, k comparators check the tag, and a multiplexor passes the data of the way that hit (redraws slides 39 and 41).
:::

:::explain
The sets are drawn as rows and the ways as columns, each entry with a tag and a data part. Start at the set field of the address and follow it to the blue row: only that set is searched. Follow the tag bus to the k comparators under the ways. Each comparator output goes to the OR gate that says hit, and also tells the multiplexor which way's data to pass. Count the comparators: there is one per way, not one per entry.
:::

Direct mapped and fully associative mapping are the two ends of set associative mapping. A direct mapped cache is 1-way: every set holds one entry. A fully associative cache has a single set that holds every entry.

{slides:L30-40}

:::question More ways for the slide 37 machine {#l30b-q-four-way-split}
Take the machine of slides 37 and 40: 2K words of cache data, 64K words of main memory, 4-word blocks, one address per word.

- **(a)** Give the tag, set and word widths when the cache is 4-way set associative, and when it is 8-way set associative.
- **(b)** For each of the two, give the number of comparators and the total number of tag bits stored in the cache.
- **(c)** Put both next to the 2-way and fully associative versions. What happens to the tag storage as the ways grow?
:::

:::solution
**Given.** 64K words of memory, 2K words of cache data, 4 words per block, word addresses. The 2-way cache has a 6-bit tag and the fully associative cache a 14-bit tag (slides 40 and 37).

**Find.** (a) The field widths for 4 and 8 ways. (b) Comparators and tag bits. (c) The trend in tag storage.

**Method.** Sets = entries / ways. The set field is $\log_2$ of the sets, and the tag is the address width minus the set and word fields. Each entry stores one tag, and each way needs one comparator.

**(a) Field widths.**

1. **Address.** $64 \times 1024 = 65536 = 2^{16}$ words, so **16** bits.
2. **Word field.** $4 = 2^2$, so **2** bits.
3. **Entries.** $2 \times 1024 = 2048$ words, and $2048 / 4 = \mathbf{512}$ entries.
4. **4-way sets.** $512 / 4 = 128 = 2^7$, so the set field has **7** bits.
5. **4-way tag.** $16 - 7 - 2 = \mathbf{7}$ bits.
6. **8-way sets.** $512 / 8 = 64 = 2^6$, so the set field has **6** bits.
7. **8-way tag.** $16 - 6 - 2 = \mathbf{8}$ bits.

**(b) Comparators and tag storage.**

1. **4-way comparators.** One per way: **4**, each 7 bits wide.
2. **4-way tag bits.** 512 entries, one 7-bit tag each: $512 \times 7 = \mathbf{3584}$ bits.
3. **8-way comparators.** **8**, each 8 bits wide.
4. **8-way tag bits.** $512 \times 8 = \mathbf{4096}$ bits.

**(c) The comparison.**

1. **2-way tag bits.** $512 \times 6 = 3072$ bits.
2. **Fully associative tag bits.** $512 \times 14 = 7168$ bits.

| Mapping | Tag, set, word | Comparators | Tag bits stored |
| :- | :- | :-: | :-: |
| 2-way | 6, 8, 2 | 2 | 3072 |
| 4-way | 7, 7, 2 | 4 | 3584 |
| 8-way | 8, 6, 2 | 8 | 4096 |
| Fully associative | 14, none, 2 | 512 | 7168 |

Each doubling of the ways adds 1 bit to every one of the 512 tags, so 512 more tag bits.

**Check.** In every row, tag plus set must be the 14 bits of the block number: $6 + 8 = 14$, $7 + 7 = 14$, $8 + 6 = 14$, $14 + 0 = 14$. The tag bits must grow by 512 per doubling: $3584 - 3072 = 512$ and $4096 - 3584 = 512$.

**Answer.** (a) 4-way: tag **7**, set **7**, word **2** bits. 8-way: tag **8**, set **6**, word **2** bits. (b) 4-way: **4** comparators and **3584** tag bits. 8-way: **8** comparators and **4096** tag bits. (c) Every doubling of the ways moves one bit from the set field to each tag. So the tag storage grows by 512 bits per doubling, up to 7168 bits for the fully associative cache.
:::

## Associativity and Miss Rate {slides:L30-42} {#l30b-associativity}

The number of entries in a set is the cache's **associativity**, or degree of associativity. This section asks what more associativity buys and what it costs. Slide 42 sets the three schemes side by side.

| Scheme | Where a memory block may go | What is searched |
| :- | :- | :- |
| Direct mapped | one place: cache block address = memory block address mod cache size (the number of entries) | one entry |
| Set associative, n-way | any of the n entries of one set: cache set address = memory block address mod number of sets | all n entries of that set, in parallel |
| Fully associative | any entry | all entries, in parallel |

Slide 42 states the effect of more associativity in two points.

- It **reduces the miss rate**, because a block has more entries to choose from. So fewer blocks are thrown out only because their one place was taken.
- It **increases the hit time, because of the parallel search and then fetch**. The cache must first compare the tags, then pass the data of the matching entry through a multiplexor. A direct mapped cache can read its one entry without that last choice.

### Where Block 12 Can Go {slides:L30-43} {#l30b-placement-spectrum}

Slide 43 places one memory block, block 12, in an 8-entry cache three ways.

1. **Direct mapped.** The entry is $12 \bmod 8 = 4$. Only the tag of entry 4 is searched.
2. **2-way set associative.** The cache has $8 / 2 = 4$ sets, and the set is $12 \bmod 4 = 0$. Both tags of set 0 are searched.
3. **Fully associative.** Block 12 may go into any of the 8 entries, so all 8 tags are searched. The slide draws it in entry 6 as one example.

{slides:L30-44}

Slide 44 draws the same 8 entries at every degree of associativity. For an n-way cache, where $n$ is the number of entries per set, the number of sets is $8 / n$. The last column applies the set rule to block 12.

| Configuration | Sets | Set of block 12 | Tags searched |
| :- | :-: | :-: | :-: |
| One-way (direct mapped) | $8 / 1 = 8$ | $12 \bmod 8 = 4$ | 1 |
| Two-way | $8 / 2 = 4$ | $12 \bmod 4 = 0$ | 2 |
| Four-way | $8 / 4 = 2$ | $12 \bmod 2 = 0$ | 4 |
| Eight-way (fully associative) | $8 / 8 = 1$ | $12 \bmod 1 = 0$ | 8 |

{{fig:l30b-associativity-spectrum}} combines slides 43 and 44: the four shapes, with the entries block 12 may use.

:::diagram l30b-associativity-spectrum
An 8-entry cache at four degrees of associativity, with the entries that block 12 may use shaded (combines slides 43 and 44).
:::

:::explain
Each panel is the same 8 entries, regrouped into sets; a row is one set and its boxes are its ways. The blue boxes are where block 12 may go, which are also the tags the cache must search for it. Start with the one-way panel: one blue box, in set 4. Then take the two-way, four-way and eight-way panels in turn, and count the blue boxes double each time: 1, 2, 4, 8. Find the panel where block 12's set number is 0 but only half the entries are blue.
:::

### Associativity Example: Blocks 0, 8, 0, 6, 8 {slides:L30-45} {#l30b-associativity-example}

Slide 45 runs one short list of block addresses through three caches of the same size. It shows how associativity changes the number of misses.

A set associative cache needs a rule for which block to throw out when a set is full. The slide uses **LRU** (least recently used): throw out the block that has gone unused for the longest time. The slide adds a note about cost. In a 2-way cache, LRU needs only **one bit per set**. The bit records which of the two blocks was referenced most recently, so the other one is the one to throw out.

**Given.** A cache of four entries, each holding a 1-word block. The block addresses come in this order: 0, 8, 0, 6, 8. Three configurations: (1) direct mapped, (2) 2-way set associative with LRU replacement, (3) fully associative. All entries start empty.

**Find.** The number of misses in each configuration.

**Method.** For each reference, find the block's entry or set by the mod rule. A hit needs the block to be in that entry or set. On a miss the block is loaded. It takes an empty entry of its set if there is one, else it replaces the least recently used block of the set.

{slides:L30-46}

**(1) Direct mapped.** Four entries, so entry = block address mod 4. Block 0 goes to entry $0 \bmod 4 = 0$. Block 6 goes to entry $6 \bmod 4 = 2$. Block 8 goes to entry $8 \bmod 4 = 0$. The table writes a block's data as the slides do: Memory[8] is the copy of block 8. A blank cell is an empty entry.

Read the first two rows like this. Step 1 reads block 0. Entry 0 is empty, so this is a miss, and Memory[0] is loaded into entry 0. Step 2 reads block 8, which also needs entry 0. Entry 0 holds block 0, not block 8, so this is a miss too, and Memory[8] replaces Memory[0].

| Step | Block | Entry | Hit or miss | Entry 0 | Entry 1 | Entry 2 | Entry 3 | Why |
| :-: | :-: | :-: | :-: | :- | :- | :- | :- | :- |
| 1 | 0 | 0 | miss | Memory[0] | | | | entry 0 was empty |
| 2 | 8 | 0 | miss | Memory[8] | | | | entry 0 held block 0 |
| 3 | 0 | 0 | miss | Memory[0] | | | | entry 0 held block 8 |
| 4 | 6 | 2 | miss | Memory[0] | | Memory[6] | | entry 2 was empty |
| 5 | 8 | 0 | miss | Memory[8] | | Memory[6] | | entry 0 held block 0 |

Every step misses: **5 misses**, as slide 46 says. Entries 1 and 3 are never used.

{slides:L30-47}

**(2) Two-way set associative, LRU.** Four entries in sets of two give $4 / 2 = 2$ sets, so set = block address mod 2. Block 0 goes to set $0 \bmod 2 = 0$, block 6 to set $6 \bmod 2 = 0$, and block 8 to set $8 \bmod 2 = 0$. All three blocks share set 0, and set 1 stays empty all along. The column "Use order" lists the blocks of set 0 from least to most recently used. So the first block in it is the one LRU would throw out.

Read the first two rows like this. Step 1 reads block 0: set 0 is empty, so it misses and block 0 takes way 0. Step 2 reads block 8: it is not in set 0, so it misses and takes the free way 1. LRU acts for the first time in step 4. Set 0 is full with blocks 0 and 8. Block 0 was used in step 3, so block 8 is the least recently used, and block 6 replaces it.

| Step | Block | Set | Hit or miss | Set 0, way 0 | Set 0, way 1 | Use order | Why |
| :-: | :-: | :-: | :-: | :- | :- | :- | :- |
| 1 | 0 | 0 | miss | Memory[0] | | 0 | set 0 had a free way |
| 2 | 8 | 0 | miss | Memory[0] | Memory[8] | 0, 8 | set 0 had a free way |
| 3 | 0 | 0 | hit | Memory[0] | Memory[8] | 8, 0 | block 0 is in way 0 |
| 4 | 6 | 0 | miss | Memory[0] | Memory[6] | 0, 6 | set full; LRU is 8 |
| 5 | 8 | 0 | miss | Memory[8] | Memory[6] | 6, 8 | set full; LRU is 0 |

That is **4 misses** and one hit, the second read of block 0.

Slide 47 prints the caption "red indicates new entry added". The new entries on slide 47 are drawn in green, as slide 46 says in its own caption ("GREEN indicates new entry added"). The word red in the caption is a slip: follow the drawing, where green marks a new entry. Slide 48 repeats the same caption with the same slip.

{slides:L30-48}

**(3) Fully associative.** One set holds all four entries, so any block may use any free entry. Three different blocks appear, and four entries can hold all of them, so no block is ever thrown out.

| Step | Block | Hit or miss | Entry 0 | Entry 1 | Entry 2 | Entry 3 | Why |
| :-: | :-: | :-: | :- | :- | :- | :- | :- |
| 1 | 0 | miss | Memory[0] | | | | cache empty |
| 2 | 8 | miss | Memory[0] | Memory[8] | | | 8 not present; entry 1 free |
| 3 | 0 | hit | Memory[0] | Memory[8] | | | 0 is in entry 0 |
| 4 | 6 | miss | Memory[0] | Memory[8] | Memory[6] | | 6 not present; entry 2 free |
| 5 | 8 | hit | Memory[0] | Memory[8] | Memory[6] | | 8 is in entry 1 |

That is **3 misses**, with hits on the second reads of blocks 0 and 8.

So the misses are 5 for direct mapped, 4 for 2-way and 3 for fully associative.

**Check.** Count each configuration a second way.

- **Direct mapped, entry by entry.** Entry 0 sees blocks 0, 8, 0, 8. Each differs from the block before it, so all 4 miss. Entry 2 sees block 6 once, so 1 miss. In total, $4 + 1 = 5$.
- **2-way, by distinct blocks since the last use.** Look at the blocks of the set used since a block's own last use. In a 2-way LRU set, the block is still there if fewer than 2 other blocks were used. Step 3: since step 1 only block 8 was used, and $1 < 2$, so a hit. Step 5: since step 2 blocks 0 and 6 were used, and 2 is not less than 2, so a miss. Steps 1, 2 and 4 are first uses, so misses. In total, 4.
- **Fully associative, by distinct blocks.** Every block's first use must miss, and blocks 0, 8 and 6 are 3 different blocks. Four entries hold all 3, so nothing is thrown out and no other miss happens. In total, 3.

{{fig:l30b-associativity-traces}} sets the three runs side by side.

:::diagram l30b-associativity-traces
The reference list 0, 8, 0, 6, 8 on the three caches of slide 45: hit or miss at each step, and the final contents of each cache (slides 46 to 48).
:::

:::explain
Each row of five boxes is one configuration, with one box per reference in order; red is a miss and green a hit. Start with the top row: five red boxes for the direct mapped cache. In the 2-way row, find the green box at the third reference. To the right of each row are the cache's entries at the end, each marked with the step that loaded its block. Find the final contents of the 2-way set: blocks 8 and 6, loaded at steps 5 and 4.
:::

:::widget cache-trace preset=l30-46
Step through the direct mapped run and say hit or miss before each step lights, then repeat for [2-way](#try:cache-trace?preset=l30-47) and [fully associative](#try:cache-trace?preset=l30-48).
:::

### A 4-Way Set Associative Cache in Hardware {slides:L30-49} {#l30b-four-way-hardware}

Slide 49 draws a real set associative cache, as gates and wires. The fields of its address follow from its size.

**Given.** A 4-way set associative cache of 1K blocks, each block one 32-bit word (4 bytes). Addresses are 32-bit byte addresses.

**Find.** The widths of the tag, index and byte offset fields, and the hardware the lookup needs.

**Method.** The slide calls the set field the index. Sets = blocks / ways; each field width is $\log_2$ of what it must name.

1. **Sets.** $1\text{K} = 1024$ blocks, and $1024 / 4 = 256$ sets. Since $2^8 = 256$, the index has **8** bits: bits 9 to 2.
2. **Byte offset.** A block is 4 bytes, and $2^2 = 4$, so the offset has **2** bits: bits 1 to 0.
3. **Tag.** $32 - 8 - 2 = \mathbf{22}$ bits: bits 31 to 10.
4. **Hardware.** One comparator per way, so **4** comparators of 22 bits, and one **4-to-1 multiplexor**. A multiplexor is a switch with several data inputs and one output; control signals choose which input passes. Here it passes the data of one of the 4 ways.

**Check.** Slide 49 prints 22 and 8 on the two address buses, and its caption reads "1K blocks = 256 sets * 4-block set size": $256 \times 4 = 1024$.

The lookup on the slide runs in four steps.

1. The index picks the same row, the set, in all four way arrays. Each array has a valid bit (V), a tag and the data.
2. Each of the four comparators checks the address tag against its way's stored tag.
3. Each comparator output goes into an AND gate with that way's valid bit. An AND gate outputs 1 only when both its inputs are 1. So a way hits only if its tag matches and its data is valid.
4. The four AND outputs go into an OR gate, which outputs **Hit**. The same four signals tell the multiplexor which way's 32-bit data to send out as **Data**.

{{fig:l30b-four-way-hardware}} redraws slide 49.

:::diagram l30b-four-way-hardware
The 4-way set associative cache of slide 49: 256 sets, four comparators of 22 bits, AND gates with the valid bits, an OR gate for Hit and a 4-to-1 multiplexor for Data.
:::

:::explain
Start at the address at the top. The 8-bit index goes left to pick the blue row in all four arrays. The 22-bit tag goes to the four comparators. Under each array, follow its comparator into an AND gate, which also takes that way's valid bit. The four AND outputs meet in the OR gate that outputs Hit. Find the four data wires that run into the 4-to-1 multiplexor on the right; its output is the 32-bit Data.
:::

:::widget cache-address preset=l30-49
Change Blocks per set to 2 and to 8 and watch the index and tag share the 30 bits above the offset.
:::

### Miss Rate against Associativity {slides:L30-50} {#l30b-associativity-chart}

Slide 42 says that more associativity lowers the miss rate. Slide 50 shows by how much, for real programs. Its chart plots the miss rate of eight cache sizes at one-way, two-way, four-way and eight-way. The data come from the SPEC92 benchmarks, a standard set of test programs, with 32-byte blocks in every cache. Sizes are in kilobytes (KB), and 1 KB is 1024 bytes.

**Given.** The miss rates as read from the chart. Each value is read by eye, so it is about this much.

| Cache size | One-way | Two-way | Four-way | Eight-way |
| :- | :-: | :-: | :-: | :-: |
| 1 KB | 13% | 11% | 10% | 9% |
| 2 KB | 10% | 8% | 6% | 5% |
| 4 KB | 7% | 6% | 5% | 4% |
| 8 KB | 5% | 4% | 4% | 3% |
| 16 KB | 3% | 2% | 2% | 2% |
| 32 KB | 2% | 1% | 1% | 1% |
| 64 KB | 1% | 1% | 1% | 1% |
| 128 KB | 1% | 1% | 1% | 1% |

Two things can be read from the table.

**The first step helps most.** For every size, no later step is bigger than the step from one-way to two-way. Take the 1 KB row. Its first step is $13 - 11 = 2$ points. Its second is $11 - 10 = 1$ point, and its third is $10 - 9 = 1$ point.

**Small caches gain the most.** The 1 KB cache drops by $13 - 9 = 4$ points from one-way to eight-way. The 32 KB cache drops by $2 - 1 = 1$ point, and the 64 KB and 128 KB caches stay at about 1%. A large cache has room for most blocks anyway, so few blocks are thrown out only because of where they map.

{{fig:l30b-associativity-chart}} redraws the chart from the table.

:::diagram l30b-associativity-chart
Miss rate against associativity for eight cache sizes, SPEC92, 32-byte blocks (redraws slide 50).
:::

:::explain
Each curve is one cache size, labelled at its right end. Amber and violet alternate so that neighbouring curves can be told apart. Read each curve from left to right, from one-way to eight-way. Start with the top curve, 1 KB: it falls from 13% to 9%. Then look at the bottom: 64 KB and 128 KB lie on top of each other at about 1%. Find the 2 KB curve and read its four-way value, 6%.
:::

### Replacement Policy {slides:L30-51} {#l30b-replacement}

When a miss brings in a block and its set is full, one block must go. The choice depends on the mapping.

| Cache | What the slide says | Why |
| :- | :- | :- |
| Direct mapped | **no choice** | the block has one entry, so the block in it goes |
| Set associative | **prefer a non-valid entry**, if there is one; otherwise **choose among the entries in the set** | an empty entry costs nothing to fill |

Slide 51 names two ways to choose.

- **LRU** chooses the block unused for the longest time. Slide 51 rates its cost: **simple for 2-way, manageable for 4-way, too hard beyond that**. The 2-way case needs one bit per set, as slide 45 noted. With more ways the hardware must track the whole order of use in every set.
- **Random replacement** picks any block of the set, without looking at its use. The slide says it **gives approximately the same performance as LRU for high associativity**. With many ways, a random pick is seldom the block that is needed next.

A third simple policy is **FIFO** (first in, first out), an addition to the slides. It throws out the block that came into the set first, however often it was used since.

More associativity removes misses that happen only because blocks map to the same place. It costs comparators, a longer hit time, and a replacement choice the hardware must make.

{slides:L30-51}

:::question FIFO in place of LRU on the slide 45 list {#l30b-q-fifo-lru}
Take the 2-way set associative cache of slide 45: four entries holding 1-word blocks, so 2 sets, all entries empty at the start. The block addresses come in this order: 0, 8, 0, 6, 8. Replace with FIFO in place of LRU: a full set throws out the block that was loaded into it first.

- **(a)** Trace the five references and count the misses.
- **(b)** Compare with the LRU result of slide 47, and say which reference makes the difference and why.
:::

:::solution
**Given.** Four 1-word entries in 2 sets of 2; references 0, 8, 0, 6, 8; FIFO replacement; empty at the start. The LRU run of slide 47 has 4 misses.

**Find.** (a) The FIFO misses. (b) Where FIFO and LRU part ways.

**Method.** Set = block address mod 2. On a miss into a full set, throw out the block that has been in the set longest. A hit does not change the load order.

**(a) The trace.** All three blocks are even, so all go to set 0: $0 \bmod 2 = 0$, $8 \bmod 2 = 0$, $6 \bmod 2 = 0$. The column "Load order" lists the blocks of set 0 from first loaded to last loaded.

Read the first two rows like this. Step 1 reads block 0: set 0 is empty, so it is a miss and block 0 goes into way 0. Step 2 reads block 8: it is not in set 0, so it is a miss, and it takes the free way 1.

| Step | Block | Hit or miss | Way 0 | Way 1 | Load order | Why |
| :-: | :-: | :-: | :- | :- | :- | :- |
| 1 | 0 | miss | Memory[0] | | 0 | set 0 empty |
| 2 | 8 | miss | Memory[0] | Memory[8] | 0, 8 | way 1 free |
| 3 | 0 | hit | Memory[0] | Memory[8] | 0, 8 | 0 present; a hit keeps the order |
| 4 | 6 | miss | Memory[6] | Memory[8] | 8, 6 | set full; first in is 0 |
| 5 | 8 | hit | Memory[6] | Memory[8] | 8, 6 | 8 present |

So FIFO gives **3 misses**.

**(b) The difference.** The two runs agree up to step 3. At step 4 the set is full with blocks 0 and 8.

1. LRU looks at use: block 0 was used at step 3, so it throws out block 8.
2. FIFO looks at loading: block 0 was loaded first, at step 1, so it throws out block 0.
3. Step 5 asks for block 8. LRU has just thrown it out, so it misses. FIFO kept it, so it hits.

**Check.** Count FIFO's misses by blocks. Each of blocks 0, 8 and 6 misses once on first use, which is 3. There are two second uses. Block 0 comes back at step 3, before any block has left. Block 8 comes back at step 5, and the table shows it still in way 1. Both hit, so the total stays $3$.

**Answer.** (a) FIFO gives **3 misses**. (b) LRU gives 4. The difference is step 5. At step 4, LRU threw out block 8, because block 0 had just been used. But block 8 was the next block asked for. So LRU is not always better than FIFO: on this list, the recent use of block 0 was a poor guide to the future.
:::

## Multilevel Caches {slides:L30-52} {#l30b-multilevel-caches}

Every miss in the cache waits for main memory, which can take a hundred clock cycles. More associativity makes misses rarer, but each one still costs the full wait. This section adds a second cache between the first one and main memory, so that most misses wait far less.

### Why a Second Level {#l30b-why-l2}

Slide 52 lists the levels from the central processing unit (CPU) outwards.

- The **primary cache**, or first level cache (L1), is attached to the CPU. It is small, so that it can be fast.
- The **second-level cache** (L2) serves the misses of the primary cache. It is larger and slower than L1, but still faster than main memory.
- Main memory serves the misses of the L2 cache.
- The slide adds that a third level (L3) is now common, and some high end systems have a fourth (L4).

{slides:L30-53}

Slide 53 explains why the second level lowers the miss penalty. The primary cache sits on the same chip as the processor. The second-level cache is built from static random access memory (SRAM), the fast memory of part 14, and sits between main memory and L1.

1. When L1 misses, the L2 cache is accessed.
2. If the data is in L2, the miss penalty is only the access time of L2. That is much less than the main memory access time. For example, with L2 at 20 ns and main memory at 200 ns, such a miss waits a tenth as long.
3. If L2 misses too, main memory must be accessed, and the large miss penalty is paid.

With two levels, each cache can aim at a different goal.

| Level | Optimise | Why |
| :- | :- | :- |
| L1 | its **hit time** | every access starts in L1, so its hit time sets how short the clock cycle can be |
| L2 | its **miss rate** | only L1's misses reach L2, and each miss of L2 costs a main memory access |

The slide's summary: the second level **allows the first level to go for speed** without "worrying" about failure. L1 can stay small and fast, because its misses are now cheap.

### Two-Level Example {slides:L30-54} {#l30b-two-level-example}

Slide 54 measures how much a second level helps one machine. Part 14 gives the rule used here: [CPI with memory stalls](#l30a-cache-performance) is the base CPI plus the memory stall cycles per instruction.

**Given.**

| Quantity | Value |
| :- | :- |
| Clock rate | 500 MHz |
| Base CPI (all hits) | 1.0 |
| Main memory access time | 200 ns |
| Miss rate of the one cache | 5% |
| L2 access time | 20 ns |
| Miss rate to main memory with L2 added | 2% |

The slide multiplies 5% straight by the miss penalty to get stall cycles per instruction. So it treats 5% as misses per instruction. In the same way, 2% is the share of instructions that miss in both L1 and L2 and go to main memory.

**Find.** How much faster the machine is with the second-level cache.

**Method.** Each level adds one stall term, and CPI is the base CPI plus those terms:

$$
\text{CPI} = \text{base CPI} + \text{misses per instruction} \times \text{miss penalty in cycles}
$$

 Speedup = CPI without L2 / CPI with L2, since the clock and the instructions are the same.

{slides:L30-55}

1. **Clock cycle.** $1 / 500\ \text{MHz} = 1 / (500 \times 10^6)\ \text{s} = 2$ ns.
2. **Miss penalty to main memory, in cycles.** $200\ \text{ns} / 2\ \text{ns per cycle} = \mathbf{100}$ cycles.
3. **CPI with one level.** $1.0 + 0.05 \times 100 = 1.0 + 5.0 = \mathbf{6.0}$.
4. **Miss penalty to L2, in cycles.** $20\ \text{ns} / 2\ \text{ns per cycle} = \mathbf{10}$ cycles.
5. **CPI with two levels.** Every L1 miss pays 10 cycles for L2. The 2% that also miss in L2 pay 100 more for memory: $1 + 0.05 \times 10 + 0.02 \times 100 = 1 + 0.5 + 2.0 = \mathbf{3.5}$.
6. **Speedup.** $6.0 / 3.5 = \mathbf{1.71}$, to two decimals.

So the CPI falls from 6.0 to 3.5, and the machine with L2 is 1.71 times faster.

**Check.** Slide 55 also writes step 5 another way. It splits the L1 misses into two groups. The $5\% - 2\% = 3\%$ that hit in L2 pay 10 cycles. The 2% that miss in L2 pay the L2 access and the memory access, $100 + 10 = 110$ cycles:

1. $1 + 0.03 \times 10 + 0.02 \times 110$
2. $= 1 + 0.3 + 2.2$
3. $= 3.5$

The same CPI comes out, because $0.05 \times 10 = 0.03 \times 10 + 0.02 \times 10$: the 2% pay the 10 cycles in both forms.

**Answer.** Adding the second-level cache makes the machine **1.71 times faster**.

{{fig:l30b-two-level-cache}} puts the two penalties of this example on the path from the CPU to memory.

:::diagram l30b-two-level-cache
The two-level example of slides 54 and 55: an L1 miss that hits in L2 costs 10 cycles, and a miss in both levels costs 100 more cycles for main memory.
:::

:::explain
Read from the CPU on the left towards main memory on the right. The arrow from L1 to L2 carries the 5% of instructions that miss in L1, and each of them pays 10 cycles. The arrow from L2 to main memory carries the 2% that miss in both levels, and each of them pays 100 more cycles. Find the stall cycles each arrow adds per instruction: $0.05 \times 10 = 0.5$ and $0.02 \times 100 = 2.0$.
:::

:::widget cache-performance preset=l30-54
Lower the L2 access time to 10 ns and predict the new CPI before it updates.
:::

:::pitfall Mistakes on two-level CPI
- **Using 5% for the memory term.** Writing $1 + 0.05 \times 10 + 0.05 \times 100 = 1 + 0.5 + 5.0 = 6.5$ is tempting, because 5% is the only miss rate given for L1. But only the 2% that miss in both levels reach memory. The 3% that hit in L2 never pay the 100 cycles.
- **Leaving the penalty in ns.** Writing $1 + 0.05 \times 20 + 0.02 \times 200 = 1 + 1.0 + 4.0 = 6.0$ adds nanoseconds to cycles. It gives 6.0, which happens to equal the one-level CPI and hides the gain. Divide each time by the 2 ns clock cycle first.
:::

### Local and Global Miss Rates, and AMAT {slides:L30-56} {#l30b-local-global}

The 2% of the last example counts L2's misses against every instruction. One could also count them against the accesses that reach L2, which are only L1's misses. The two counts give very different numbers for the same cache, so slide 56 names both.

- The **local miss rate** of a cache is its misses divided by the memory accesses made to this cache.
- The **global miss rate** of a cache is its misses divided by all memory accesses that the CPU makes.

For L1 the two are the same, because every CPU access goes to L1. For L2 they differ, because L2 sees only L1's misses. The slide gives each rate its use. It writes: the **global miss rate is what matters to overall performance**. And it writes: the **local miss rate is a factor in evaluating the effectiveness of the L2 cache**.

A single number for a memory with two levels is the **average memory access time** (AMAT): the average number of cycles one memory access takes. Every access spends L1's hit time. The share that misses in L1 also waits for L1's miss penalty, which is the time to get the block from L2.

**Given.** Slide 56's example.

| Quantity | Value |
| :- | :- |
| Memory references | 1000 |
| Misses in L1 | 40 |
| Misses in L2 | 20 |
| L1 hit time | 1 cycle |
| L2 hit time | 10 cycles |
| L2 miss penalty (main memory) | 100 cycles |

The slide writes "For 1000 instructions" but then divides by 1000 to get a miss rate. A miss rate counts misses per memory access, so the 1000 are used here as 1000 memory references. The two are the same only if each instruction makes exactly one memory access.

**Find.** The local and global miss rates of both levels, and the AMAT.

**Method.** Local rate = misses / accesses to this cache; global rate = misses / CPU accesses. For the AMAT:

$$
\text{AMAT} = \text{Hit time}_{L1} + \text{Miss rate}_{L1} \times \text{Miss penalty}_{L1}
$$

$$
\text{Miss penalty}_{L1} = \text{Hit time}_{L2} + \text{Miss rate}_{L2} \times \text{Miss penalty}_{L2}
$$

The miss rate of L2 in the second formula is its local rate, because it applies only to the accesses that reached L2.

1. **L1, local and global.** All 1000 references reach L1: $40 / 1000 = 0.04 = \mathbf{4\%}$.
2. **L2, local.** Only L1's 40 misses reach L2: $20 / 40 = 0.5 = \mathbf{50\%}$.
3. **L2, global.** Against all CPU references: $20 / 1000 = 0.02 = \mathbf{2\%}$.
4. **Miss penalty of L1.** $10 + 0.5 \times 100 = 10 + 50 = \mathbf{60}$ cycles.
5. **AMAT.** $1 + 0.04 \times 60 = 1 + 2.4 = \mathbf{3.4}$ cycles.

So the local miss rates are 4% for L1 and 50% for L2, the global rates 4% and 2%, and the AMAT is 3.4 cycles.

**Check.** Count the cycles of all 1000 references directly. Every reference spends 1 cycle in L1: $1000 \times 1 = 1000$ cycles. The 40 that reach L2 spend 10 more each: $40 \times 10 = 400$ cycles. The 20 that reach memory spend 100 more each: $20 \times 100 = 2000$ cycles. In total, $1000 + 400 + 2000 = 3400$ cycles, and $3400 / 1000 = 3.4$ cycles per reference.

The L2 local rate of 50% looks poor, yet only 2% of all references reach memory. That is why the slide judges overall performance by the global rate. The two are tied by one product: global rate of L2 = L1's miss rate × L2's local rate, here $0.04 \times 0.5 = 0.02$.

:::widget cache-performance preset=l30-56
Halve the L2 local miss rate to 25% and say how much of the 3.4 cycles disappears.
:::

{slides:L30-56}

:::question Two levels from a local miss rate {#l30b-q-local-to-global}
A 1 GHz processor has a base CPI of 1.2 when every access hits. Main memory takes 100 ns. Its one cache misses on 4% of instructions. An L2 cache with an access time of 10 ns is added; its local miss rate is 25%.

- **(a)** Find the CPI with only the one cache.
- **(b)** Find the CPI with both levels.
- **(c)** How much faster is the machine with L2?
:::

:::solution
**Given.**

| Quantity | Value |
| :- | :- |
| Clock rate | 1 GHz |
| Base CPI | 1.2 |
| Main memory access time | 100 ns |
| L1 misses per instruction | 4% |
| L2 access time | 10 ns |
| L2 local miss rate | 25% |

**Find.** (a) CPI with one level. (b) CPI with two levels. (c) The speedup.

**Method.** CPI = base CPI + one stall term per level. Each term is the misses per instruction that reach the next level, times that level's penalty in cycles. The CPI formula needs misses per instruction. So the local L2 rate must first become a global one: global L2 rate = L1 rate × L2 local rate.

**(a) One level.**

1. **Clock cycle.** $1 / 1\ \text{GHz} = 1 / 10^9\ \text{s} = 1$ ns.
2. **Memory penalty in cycles.** $100\ \text{ns} / 1\ \text{ns per cycle} = \mathbf{100}$ cycles.
3. **CPI.** $1.2 + 0.04 \times 100 = 1.2 + 4.0 = \mathbf{5.2}$.

**(b) Two levels.**

1. **L2 penalty in cycles.** $10\ \text{ns} / 1\ \text{ns per cycle} = \mathbf{10}$ cycles.
2. **Global L2 miss rate.** $0.04 \times 0.25 = \mathbf{0.01}$, so 1% of instructions go to memory.
3. **CPI.** $1.2 + 0.04 \times 10 + 0.01 \times 100 = 1.2 + 0.4 + 1.0 = \mathbf{2.6}$.

**(c) Speedup.** $5.2 / 2.6 = \mathbf{2.0}$.

**Check.** Split the L1 misses into the $4\% - 1\% = 3\%$ that hit in L2 and pay 10 cycles, and the 1% that pay $10 + 100 = 110$ cycles:

1. $1.2 + 0.03 \times 10 + 0.01 \times 110$
2. $= 1.2 + 0.3 + 1.1$
3. $= 2.6$

**Answer.** (a) CPI **5.2** with one level. (b) CPI **2.6** with two levels. (c) The machine with L2 is **2.0 times faster**. Using the local 25% in place of the global 1% in (b) would give $1.2 + 0.4 + 25.0 = 26.6$, which is wrong.
:::

:::question AMAT with three levels {#l30b-q-amat-three-levels}
A memory has three cache levels. L1 has a hit time of 1 cycle and a miss rate of 5%. L2 has a hit time of 10 cycles and a local miss rate of 40%. L3 has a hit time of 30 cycles and a local miss rate of 25%. Main memory takes 200 cycles.

- **(a)** Find the AMAT.
- **(b)** Find the global miss rates of L2 and of L3.
:::

:::solution
**Given.**

| Level | Hit time | Local miss rate |
| :- | :-: | :-: |
| L1 | 1 cycle | 5% |
| L2 | 10 cycles | 40% |
| L3 | 30 cycles | 25% |
| Main memory | 200 cycles | none |

**Find.** (a) The AMAT. (b) The global miss rates of L2 and L3.

**Method.** Apply the AMAT rule of slide 56 from the inside out. The miss penalty of one level = hit time of the next level + that level's local miss rate × that level's miss penalty. A global rate is the product of the local rates on the way down.

**(a) AMAT.**

1. **Miss penalty of L3.** Main memory: **200** cycles.
2. **Miss penalty of L2.** $30 + 0.25 \times 200 = 30 + 50 = \mathbf{80}$ cycles.
3. **Miss penalty of L1.** $10 + 0.4 \times 80 = 10 + 32 = \mathbf{42}$ cycles.
4. **AMAT.** $1 + 0.05 \times 42 = 1 + 2.1 = \mathbf{3.1}$ cycles.

**(b) Global miss rates.**

1. **L2.** $0.05 \times 0.4 = \mathbf{0.02}$, which is 2%.
2. **L3.** $0.02 \times 0.25 = \mathbf{0.005}$, which is 0.5%.

**Check.** Add the cost of each level, weighted by the global share of accesses that reach it. All accesses reach L1, 5% reach L2, 2% reach L3 and 0.5% reach memory:

1. $1 + 0.05 \times 10 + 0.02 \times 30 + 0.005 \times 200$
2. $= 1 + 0.5 + 0.6 + 1.0$
3. $= 3.1$ cycles

**Answer.** (a) The AMAT is **3.1 cycles**. (b) The global miss rate of L2 is **2%** and that of L3 is **0.5%**.
:::

### Real Three-Level Caches {slides:L30-57} {#l30b-real-caches}

Slide 57 shows the chip of the Intel Nehalem, a processor with 4 cores. Each core is one complete CPU. The photo shows four core areas. Beside each core is a 0.5 MB L2 cache, where a megabyte (MB) is 1024 KB. Below the cores lie four 2 MB parts of one 8 MB L3 cache. The slide's caption gives each core **32 KB L1 I-cache, 32 KB L1 D-cache, 512 KB L2 cache**. The I-cache holds instructions and the D-cache holds data. And 0.5 MB is $0.5 \times 1024 = 512$ KB, as the caption says.

{slides:L30-58}

Slide 58 compares the caches of the Nehalem with those of the Opteron X4 made by Advanced Micro Devices (AMD). Three words in it are new.

- A **unified** cache holds both instructions and data.
- A **shared** cache is used by all the cores of the chip, while a per core cache belongs to one core.
- **Write-back/allocate** means write back, from part 14, together with **write-allocate**: on a write miss the block is first brought into the cache, then written there. Write-allocate is explained here as an addition; the slide only names it.

"Approx LRU" means the hardware keeps only an approximation of the use order. Slide 51 rates exact LRU as too hard beyond 4 ways, and these caches have up to 32 ways. On the slide, n/a means that the data is not available.

| Cache | Intel Nehalem | AMD Opteron X4 |
| :- | :- | :- |
| L1 I-cache (per core) | 32 KB, 64-byte blocks, 4-way, approx LRU, hit time n/a | 32 KB, 64-byte blocks, 2-way, LRU, hit time 3 cycles |
| L1 D-cache (per core) | 32 KB, 64-byte blocks, 8-way, approx LRU, write-back/allocate, hit time n/a | 32 KB, 64-byte blocks, 2-way, LRU, write-back/allocate, hit time 9 cycles |
| L2 unified (per core) | 512 KB, 64-byte blocks, 8-way, approx LRU, write-back/allocate, hit time n/a | 512 KB, 64-byte blocks, 16-way, approx LRU, write-back/allocate, hit time n/a |
| L3 unified (shared) | 8 MB, 64-byte blocks, 16-way, replacement n/a, write-back/allocate, hit time n/a | 2 MB, 64-byte blocks, 32-way, replaces the block shared by the fewest cores, write-back/allocate, hit time 32 cycles |

Every one of these caches is set associative, with between 2 and 32 ways. Take the Nehalem L1 D-cache. It holds $32 \times 1024 = 32768$ bytes in 64-byte blocks, so $32768 / 64 = 512$ blocks. With 8 ways that is $512 / 8 = 64$ sets.

Real chips stack two or three cache levels, each set associative. The first level is kept small and fast, and the later levels are large and reduce the trips to memory.

{slides:L30-58}

:::question Address fields of two real L1 data caches {#l30b-q-real-split}
Addresses are 32-bit byte addresses. Using slide 58:

- **(a)** Split the address into tag, index and offset for the Nehalem L1 D-cache: 32 KB, 64-byte blocks, 8-way.
- **(b)** Do the same for the Opteron X4 L1 D-cache: 32 KB, 64-byte blocks, 2-way.
- **(c)** How many tag comparators does each cache use on a lookup?
:::

:::solution
**Given.** 32-bit byte addresses. Both caches hold 32 KB of data in 64-byte blocks. Nehalem: 8 ways. Opteron X4: 2 ways.

**Find.** (a), (b) The tag, index and offset widths. (c) The comparators per lookup.

**Method.** Offset bits = $\log_2$ of the block size in bytes. Sets = blocks / ways, and index bits = $\log_2$ of the sets. Tag = 32 minus index minus offset. One comparator per way.

**(a) Nehalem.**

1. **Offset.** $64 = 2^6$, so **6** bits.
2. **Blocks.** $32 \times 1024 = 32768$ bytes, and $32768 / 64 = \mathbf{512}$ blocks.
3. **Sets.** $512 / 8 = 64 = 2^6$, so the index has **6** bits.
4. **Tag.** $32 - 6 - 6 = \mathbf{20}$ bits.

**(b) Opteron X4.**

1. **Offset.** The same 64-byte blocks: **6** bits.
2. **Blocks.** The same 32 KB: **512** blocks.
3. **Sets.** $512 / 2 = 256 = 2^8$, so the index has **8** bits.
4. **Tag.** $32 - 8 - 6 = \mathbf{18}$ bits.

**(c) Comparators.** Nehalem: **8**, each 20 bits wide. Opteron X4: **2**, each 18 bits wide.

**Check.** Rebuild each cache's size from the fields: sets × ways × block size. Nehalem: $2^6 \times 8 \times 64 = 64 \times 8 \times 64 = 32768$ bytes. Opteron: $2^8 \times 2 \times 64 = 256 \times 2 \times 64 = 32768$ bytes. Both are 32 KB.

**Answer.** For (a), the Nehalem splits as tag **20**, index **6** and offset **6** bits. For (b), the Opteron X4 splits as tag **18**, index **8** and offset **6** bits. For (c), the Nehalem compares **8** tags per lookup and the Opteron **2**. The Nehalem's extra ways cost it 2 index bits, which move into its tag.
:::

## Sources of Misses and Design Trade-offs {slides:L30-59} {#l30b-three-cs}

Before a designer can cut misses, it helps to know why each miss happened. Different causes have different cures. Slide 59 sorts misses into three kinds, the **3Cs**. Each kind comes with a test in brackets on the slide.

- A **compulsory miss** brings a block into the cache for the first time. It is also called a **cold start miss** or a first reference miss. The test: these are the misses that **even an infinite cache** would have.
- A **capacity miss** happens because the cache is not large enough. Some blocks are thrown out and later fetched again. The test: the misses of a **fully associative cache of the same size**, minus the compulsory misses.
- A **conflict miss** happens in a set associative or direct mapped cache when too many blocks map to one set. A block is thrown out of its full set and later fetched again. It is also called a **collision miss** or an interference miss. The test: the misses of the **N-way cache** beyond those of a fully associative cache of the same size.

The slide names a more recent fourth C, the **coherence miss**: a miss caused by keeping the caches of several processors in agreement. The slide leaves it to the lectures on multiprocessors.

Apply the tests to slide 45's list, 0, 8, 0, 6, 8, on four entries. It names three different blocks, so an infinite cache misses 3 times: 3 compulsory misses. The fully associative cache of four entries missed 3 times. So it has $3 - 3 = 0$ capacity misses. The direct mapped cache missed 5 times, so $5 - 3 = 2$ of its misses are conflict misses. The 2-way cache missed 4 times, so $4 - 3 = 1$ is a conflict miss.

{slides:L30-60}

Slide 60 matches each kind of miss with the design change that cuts it, and with what that change costs.

| Design change | Effect on miss rate | Negative effect on performance | Why |
| :- | :- | :- | :- |
| Increase cache size | **Decreases capacity misses** | **May increase access time** | more blocks fit, but a bigger array is slower to read |
| Increase associativity | **Decreases conflict misses** | **May increase access time** | a block has more entries to choose from, but more tags must be compared and chosen among |
| Increase block size | **Decreases compulsory misses** | **Increases the miss penalty** | one miss brings in more neighbouring words, but more words must be moved on each miss |

The first two costs are written "may" on the slide. The third is written as certain: a larger block always has more words to move.

Every miss is compulsory, capacity or conflict, and each kind has its own cure with its own cost.

{slides:L30-59}

:::question Classifying misses on a list that crowds one set {#l30b-q-three-cs}
A cache has four entries, each holding a 1-word block, all empty at the start. The block addresses come in this order: 1, 5, 9, 1, 5, 13, 9.

- **(a)** Count the misses for a direct mapped cache, a 2-way set associative cache with LRU, and a fully associative cache with LRU.
- **(b)** Split the direct mapped misses into compulsory, capacity and conflict misses, using the tests of slide 59.
:::

:::solution
**Given.** Four 1-word entries, empty at the start. References: 1, 5, 9, 1, 5, 13, 9. LRU in the 2-way and fully associative caches.

**Find.** (a) The misses of each configuration. (b) The 3Cs of the direct mapped misses.

**Method.** Entry or set = block address mod (number of entries or sets). A miss into a full set replaces the least recently used block. For the 3Cs: compulsory = misses of an infinite cache; capacity = misses of a fully associative cache of this size minus compulsory; conflict = the rest.

**(a) Direct mapped.** Four entries, so entry = address mod 4. $1 \bmod 4 = 1$, $5 \bmod 4 = 1$, $9 \bmod 4 = 1$, $13 \bmod 4 = 1$: every block wants entry 1.

Read the first two rows like this. Step 1 reads block 1: entry 1 is empty, so it misses and block 1 is loaded. Step 2 reads block 5: entry 1 holds block 1, so it misses and block 5 replaces block 1.

| Step | Block | Entry 1 before | Hit or miss | Entry 1 after | Why |
| :-: | :-: | :-: | :-: | :-: | :- |
| 1 | 1 | empty | miss | 1 | entry 1 empty |
| 2 | 5 | 1 | miss | 5 | entry 1 holds 1, not 5 |
| 3 | 9 | 5 | miss | 9 | entry 1 holds 5, not 9 |
| 4 | 1 | 9 | miss | 1 | entry 1 holds 9, not 1 |
| 5 | 5 | 1 | miss | 5 | entry 1 holds 1, not 5 |
| 6 | 13 | 5 | miss | 13 | entry 1 holds 5, not 13 |
| 7 | 9 | 13 | miss | 9 | entry 1 holds 13, not 9 |

Direct mapped: **7 misses**.

**(a) 2-way, LRU.** Two sets, so set = address mod 2. All four blocks are odd: $1 \bmod 2 = 1$, $5 \bmod 2 = 1$, $9 \bmod 2 = 1$, $13 \bmod 2 = 1$. So all go to set 1, which has two ways. "Use order" lists set 1 from least to most recently used.

Read the first two rows like this. Step 1: set 1 is empty, so block 1 misses and takes a way. Step 2: block 5 is not in set 1, so it misses and takes the other way.

| Step | Block | Hit or miss | Set 1 after | Use order | Why |
| :-: | :-: | :-: | :- | :- | :- |
| 1 | 1 | miss | 1 | 1 | free way |
| 2 | 5 | miss | 1, 5 | 1, 5 | free way |
| 3 | 9 | miss | 9, 5 | 5, 9 | full; LRU is 1 |
| 4 | 1 | miss | 9, 1 | 9, 1 | full; LRU is 5 |
| 5 | 5 | miss | 5, 1 | 1, 5 | full; LRU is 9 |
| 6 | 13 | miss | 5, 13 | 5, 13 | full; LRU is 1 |
| 7 | 9 | miss | 9, 13 | 13, 9 | full; LRU is 5 |

2-way: **7 misses**. Three blocks take turns in a set of two, so LRU always throws out the block needed soonest.

**(a) Fully associative, LRU.** One set of four entries.

Read the first two rows like this. Step 1: the cache is empty, so block 1 misses. Step 2: block 5 is not present, so it misses and takes a free entry.

| Step | Block | Hit or miss | Cache after | Why |
| :-: | :-: | :-: | :- | :- |
| 1 | 1 | miss | 1 | empty |
| 2 | 5 | miss | 1, 5 | free entry |
| 3 | 9 | miss | 1, 5, 9 | free entry |
| 4 | 1 | hit | 1, 5, 9 | 1 present |
| 5 | 5 | hit | 1, 5, 9 | 5 present |
| 6 | 13 | miss | 1, 5, 9, 13 | free entry |
| 7 | 9 | hit | 1, 5, 9, 13 | 9 present |

Fully associative: **4 misses**.

**(b) The 3Cs of the direct mapped misses.**

1. **Compulsory.** The list names 4 different blocks: 1, 5, 9 and 13. An infinite cache misses once on each: **4**.
2. **Capacity.** The fully associative cache of 4 entries missed 4 times: $4 - 4 = \mathbf{0}$.
3. **Conflict.** The rest of the direct mapped misses: $7 - 4 - 0 = 7 - 4 = \mathbf{3}$.

**Check.** The fully associative count needs no trace. Only 4 different blocks appear, and 4 entries hold them all, so only first uses miss: 4. For the direct mapped cache, every reference differs from the one just before it, and all share entry 1, so every reference misses: 7.

**Answer.** (a) Direct mapped **7**, 2-way **7**, fully associative **4** misses. (b) The direct mapped misses are **4 compulsory, 0 capacity and 3 conflict**. The 2-way cache does no better here, because all four blocks crowd the same set.
:::

:::question A miss that is neither compulsory nor conflict {#l30b-q-capacity}
A fully associative cache has four entries, each holding a 1-word block, with LRU replacement. It starts empty. The block addresses come in this order: 0, 1, 2, 3, 4, 0, 1.

- **(a)** Trace the list and count the misses.
- **(b)** Classify every miss as compulsory, capacity or conflict.
:::

:::solution
**Given.** One set of four entries, LRU, empty at the start. References: 0, 1, 2, 3, 4, 0, 1.

**Find.** (a) The misses. (b) Their kinds.

**Method.** A hit needs the block in the cache. A miss into a full cache replaces the least recently used block. Compulsory = first uses of blocks. Capacity = the misses of this fully associative cache beyond those. By the slide 59 test, a fully associative cache has no conflict misses.

**(a) The trace.** "Use order" lists the cache from least to most recently used.

Read the first two rows like this. Step 1: the cache is empty, so block 0 misses and is loaded. Step 2: block 1 is not present, so it misses and takes a free entry.

| Step | Block | Hit or miss | Use order after | Why |
| :-: | :-: | :-: | :- | :- |
| 1 | 0 | miss | 0 | empty |
| 2 | 1 | miss | 0, 1 | free entry |
| 3 | 2 | miss | 0, 1, 2 | free entry |
| 4 | 3 | miss | 0, 1, 2, 3 | free entry |
| 5 | 4 | miss | 1, 2, 3, 4 | full; LRU is 0 |
| 6 | 0 | miss | 2, 3, 4, 0 | full; LRU is 1 |
| 7 | 1 | miss | 3, 4, 0, 1 | full; LRU is 2 |

So all **7** references miss.

**(b) Classification.**

1. **Compulsory.** Blocks 0, 1, 2, 3 and 4 are each used for the first time once: **5**.
2. **Capacity.** The cache is fully associative, so all its misses beyond the compulsory ones are capacity misses: $7 - 5 = \mathbf{2}$. They are steps 6 and 7.
3. **Conflict.** **0**: a fully associative cache of this size is the measure itself.

**Check.** The list uses 5 different blocks and the cache holds 4, so something must be thrown out. Step 6 asks for block 0 after four other blocks (1, 2, 3, 4) were used since its last use. Four is not fewer than the 4 entries, so LRU has dropped it. Step 7 asks for block 1 after 2, 3, 4 and 0: the same count, so it misses too. These are the 2 capacity misses.

**Answer.** (a) All **7** references miss. (b) **5 compulsory, 2 capacity, 0 conflict**. More ways cannot help here; only a larger cache can.
:::

:::question A larger block, a lower miss rate, and still slower {#l30b-q-block-size-tradeoff}
A 1 KB cache misses on 22% of accesses with 16-byte blocks and on 18.5% of accesses with 64-byte blocks. A word is 4 bytes. The memory is one word wide, as in the part 14 notes on slide 29. Sending the address takes 1 cycle. Each word access takes 15 cycles, and each word transfer takes 1 cycle.

- **(a)** Find the miss penalty in cycles for each block size.
- **(b)** Find the miss stall cycles per access for each block size, and say which block size is better.
:::

:::solution
**Given.**

| Quantity | 16-byte blocks | 64-byte blocks |
| :- | :-: | :-: |
| Miss rate | 22% | 18.5% |
| Words per block, at 4 bytes per word | $16 / 4 = 4$ | $64 / 4 = 16$ |

Memory: 1 cycle for the address, 15 cycles per word access, 1 cycle per word transfer, one word at a time.

**Find.** (a) The miss penalty in cycles. (b) Stall cycles per access, and the better block size.

**Method.** Miss penalty = 1 + words × 15 + words × 1 cycles. Stall cycles per access = miss rate × miss penalty.

**(a) Miss penalties.**

1. **16-byte blocks.** $1 + 4 \times 15 + 4 \times 1 = 1 + 60 + 4 = \mathbf{65}$ cycles.
2. **64-byte blocks.** $1 + 16 \times 15 + 16 \times 1 = 1 + 240 + 16 = \mathbf{257}$ cycles.

**(b) Stall cycles per access.**

1. **16-byte blocks.** $0.22 \times 65 = \mathbf{14.3}$ cycles.
2. **64-byte blocks.** $0.185 \times 257 = \mathbf{47.5}$ cycles, to one decimal.

**Check.** Compare the two changes as ratios. The miss rate falls by a factor of $0.22 / 0.185 = 1.19$, to two decimals. The penalty grows by a factor of $257 / 65 = 3.95$, to two decimals. Since $3.95 > 1.19$, the larger block must lose.

**Answer.** For (a), the miss penalty is **65** cycles with 16-byte blocks and **257** cycles with 64-byte blocks. For (b), the stall cycles per access are **14.3** against **47.5**, so the **16-byte block is better** here. The larger block removed some compulsory misses, but on a one-word-wide memory its miss penalty grew far more.
:::

## Reducing Misses and the Miss Penalty {slides:L30-61} {#l30b-optimisations}

The 3Cs say where misses come from. The last slides of the lecture give six techniques. Some make misses rarer, some make each miss cheaper, and one makes hits cheaper.

### Victim Cache {#l30b-victim-cache}

Slide 61 asks how to keep the fast hit time of a direct mapped cache and still avoid its conflict misses. Its answer: **add a buffer to place data discarded or recently replaced from the cache**. Such a buffer is a **victim cache**. It is a small fully associative cache that holds the last few blocks thrown out of the main cache, its victims. On a miss in the main cache, the victim cache is checked before the next lower level.

Take the fight between blocks 0 and 8 over entry 0 of a direct mapped cache. When block 8 throws block 0 out, block 0 moves into the victim cache. When block 0 is asked for again, it is found there, so no trip to memory is needed.

The slide gives numbers. Jouppi (1990) found that a **4-entry victim cache removed 20% to 95% of the conflict misses** of a 4 KB direct mapped data cache. Victim caches were used in Alpha machines and in machines of Hewlett-Packard (HP). The slide writes: **used in Alpha, HP machines**. The drawing on slide 61 shows the main cache (TAGS and DATA) and, beside it, four entries. Each entry has a tag and comparator and one cache line of data. The arrows go to and from the next lower level in the hierarchy.

{slides:L30-62}

Slide 62 draws where the victim cache sits.

1. The CPU's address goes to four places: the tag array, the tag array's comparator, the data array, and the victim cache's own comparator. Each comparator is marked "=?". A tag match in the main cache needs no help from the victim cache.
2. The data array and the victim cache are joined by a two-way arrow. A block thrown out of the data array goes into the victim cache. A block found in the victim cache goes back into the data array.
3. Data from the CPU goes out through a write buffer to the lower level memory. The lower level sends missing blocks back up to the cache and the CPU.

As an addition to the slides: on a hit in the victim cache, the usual design swaps the two blocks. The block that was asked for moves into the main cache, and the block it replaces becomes the new victim. {{fig:l30b-victim-cache}} redraws slide 62.

:::diagram l30b-victim-cache
The victim cache of slide 62: a small buffer beside the data array, with its own tag comparator, checked before lower level memory.
:::

:::explain
Start at the CPU at the top right and follow its address bus. It reaches four places: the tag array, its comparator, the data array and the victim cache's comparator. The amber two-way arrow between the data array and the victim cache is where blocks move on an eviction or a victim hit. Follow the data out of the CPU through the write buffer down to lower level memory. Find the path a refill takes from lower level memory back up.
:::

{slides:L30-62}

:::question A victim cache on a two-block fight {#l30b-q-victim-trace}
A direct mapped cache has four entries of one block each. A victim cache with one entry sits beside it. On a victim cache hit, the two blocks swap. Everything starts empty. The block addresses come in this order: 0, 4, 0, 4, 0.

- **(a)** Count the misses that go to memory without the victim cache.
- **(b)** Trace the list with the victim cache and count the misses that go to memory.
:::

:::solution
**Given.** Four direct mapped entries; a 1-entry victim cache that swaps on a hit; references 0, 4, 0, 4, 0; all empty at the start.

**Find.** (a) Memory misses without the victim cache. (b) Memory misses with it.

**Method.** Entry = block address mod 4. Look in the entry first, then in the victim cache. A block thrown out of the entry goes to the victim cache. Only a block found in neither place is fetched from memory.

**(a) Without the victim cache.**

1. **Entries.** $0 \bmod 4 = 0$ and $4 \bmod 4 = 0$, so both blocks need entry 0.
2. **Misses.** Each reference differs from the one before it, so each one finds the other block in entry 0. All **5** references miss to memory.

**(b) With the victim cache.**

Read the first two rows like this. Step 1 reads block 0: entry 0 and the victim cache are empty, so it goes to memory and block 0 fills entry 0. Step 2 reads block 4: entry 0 holds block 0, and the victim cache is empty, so it goes to memory. Block 4 takes entry 0, and block 0 moves into the victim cache.

| Step | Block | Entry 0 before | Victim before | Found in | Entry 0 after | Victim after | Why |
| :-: | :-: | :-: | :-: | :- | :-: | :-: | :- |
| 1 | 0 | empty | empty | memory | 0 | empty | in neither place |
| 2 | 4 | 0 | empty | memory | 4 | 0 | in neither place; 0 is the victim |
| 3 | 0 | 4 | 0 | victim cache | 0 | 4 | victim hit: swap |
| 4 | 4 | 0 | 4 | victim cache | 4 | 0 | victim hit: swap |
| 5 | 0 | 4 | 0 | victim cache | 0 | 4 | victim hit: swap |

So **2** references go to memory.

**Check.** Only 2 different blocks appear, and entry 0 plus the victim entry hold 2 blocks. So after the first use of each block nothing is ever lost, and only the 2 first uses can go to memory.

**Answer.** (a) **5** memory misses without the victim cache. (b) **2** with it. The victim cache turned the 3 conflict misses into victim cache hits.
:::

### Hardware Prefetching {slides:L30-63} {#l30b-prefetching}

A program that misses on one block often wants the next block soon. **Hardware prefetching** fetches blocks before they are asked for, so that they are ready when the request comes.

Slide 63 starts with instructions. The **Alpha 21064 fetches 2 blocks on a miss**: the block that missed and one more. That extra block is the next one in memory, a detail added here; the slide does not name it. The extra block is placed in a **stream buffer**, a small buffer outside the cache. On a later miss the cache checks the stream buffer before going to memory. So when a program runs straight through its code, each following block is already waiting.

The idea **works with data blocks too**. The slide gives two studies.

- Jouppi (1990): one data stream buffer supplied 25% of the misses of a 4 KB cache, and four stream buffers supplied 43%.
- Palacharla and Kessler (1994), on scientific programs: 8 stream buffers supplied 50% to 70% of the misses of two 64 KB, 4-way set associative caches.

The slide gives one condition: **prefetching relies on having extra memory bandwidth that can be used without penalty**. A prefetched block uses the memory bus. If a real miss has to wait behind it, prefetching can slow the machine down.

### Read Priority over Writes {slides:L30-64} {#l30b-read-priority}

With write through, every write goes to memory through a write buffer. Part 14 introduced it: a small queue of words waiting to be written, so that the CPU need not wait for each write. Now a read miss comes along. It may want a word whose new value is still sitting in the buffer, not yet written to memory. If the read goes to memory first, it gets the old value.

Take an example with numbers of the notes' own. The write buffer holds a write of the value 7 to address 0x100. Memory still holds the old value 3 there. A read miss on the block that holds 0x100 must see 7. If it reads memory before the buffer drains, it sees 3, which is wrong. A read that must see an earlier write is a read after write (RAW) case. The slide calls this a **RAW conflict with main memory reads**.

Slide 64 gives two ways out.

1. **Wait for the write buffer to empty**, then read. That is safe but slow. The slide says it **might increase the read miss penalty**. On an old Microprocessor without Interlocked Pipeline Stages (MIPS) machine, the MIPS 1000, it did so by 50%.
2. **Check the write buffer contents before the read.** If no waiting write is to the block being read, there is no conflict. Then the read goes to memory at once, ahead of the writes. The read miss then waits only for its own access.

A write back cache has the same problem in another form. A block that was changed in the cache and not yet written to memory is called a **dirty block**. The slide uses the word without defining it. When a read miss must replace a dirty block, the dirty block has to reach memory too.

- **Normal order:** write the dirty block to memory, and then do the read.
- **Better order:** copy the dirty block to a write buffer, then do the read, and then do the write.

The CPU stalls less, because it restarts as soon as the read is done. With numbers of the notes' own, say a memory write and a memory read take 100 cycles each. In the normal order the CPU waits $100 + 100 = 200$ cycles. In the better order it waits 100 cycles, and the write finishes while the CPU runs.

### Early Restart and Critical Word First {slides:L30-65} {#l30b-early-restart}

On a miss, the CPU usually wants one word, yet the cache loads a whole block. Words come from memory one after another. Slide 65's idea: **don't wait for the full block to be loaded before restarting the CPU**.

Take a 4-word block (notes' own numbers). The first word arrives 10 cycles after the request, and each later word one cycle after the one before. Words that come in order 0, 1, 2, 3 therefore arrive in cycles 10, 11, 12 and 13. The CPU wants word 2.

- **Wait for the whole block.** The block is complete in cycle 13, so the CPU restarts after cycle 13.
- **Early restart.** As soon as the requested word arrives, send it to the CPU and let the CPU go on. Word 2 arrives in cycle 12, so the CPU restarts after cycle 12. The rest of the block still fills behind it.
- **Critical word first.** Ask memory for the missed word first, and send it to the CPU as soon as it arrives. The others follow in the order 3, 0, 1. Word 2 arrives in cycle 10, so the CPU restarts after cycle 10. The slide also calls this **wrapped fetch** and **requested word first**.

{{fig:l30b-critical-word-first}} draws the three timelines.

:::diagram l30b-critical-word-first
Filling a 4-word block when the CPU wants word 2: wait for the whole block, early restart, and critical word first (notes' drawing and numbers).
:::

:::explain
Each row is one policy, and each box is one word arriving in the cycle written above it, from 10 to 13. The green box is word 2, the word the CPU asked for. Follow each row to the blue arrow marking when the CPU restarts. In the top row it comes after cycle 13, in the middle row after cycle 12. Find the row where the words arrive in the order 2, 3, 0, 1.
:::

The slide keeps two hedges. The techniques are **generally useful only in large blocks**: with a short block, the whole block arrives soon anyway. And **spatial locality** works against them. A program tends to want the next word in order soon after, and that word may not have arrived yet. So it is **not clear** that early restart brings a benefit.

{slides:L30-65}

:::question When does the CPU restart? {#l30b-q-critical-word}
A cache has 8-word blocks, with words numbered 0 to 7. On a miss, the first word arrives from memory 20 cycles after the request. Each later word arrives 2 cycles after the one before it. The CPU wants word 5.

- **(a)** In which cycle does the CPU get word 5 if the cache waits for the whole block?
- **(b)** In which cycle with early restart, when memory sends the words in order from word 0?
- **(c)** In which cycle with critical word first?
:::

:::solution
**Given.** 8 words per block. Let $p$ be the position in which a word is sent, counting from 0. The word in position $p$ arrives in cycle $20 + 2p$. The CPU wants word 5.

**Find.** The cycle in which the CPU gets word 5 under each of the three policies.

**Method.** Find the position $p$ at which the CPU's word is sent. When the CPU waits for the whole block, use the position of the last word. Then put $p$ into $20 + 2p$.

**(a) Whole block.** The last word is sent in position 7: $20 + 2 \times 7 = 20 + 14 = \mathbf{34}$. The CPU gets word 5 in cycle 34.

**(b) Early restart.** In order from word 0, word 5 is sent in position 5: $20 + 2 \times 5 = 20 + 10 = \mathbf{30}$.

**(c) Critical word first.** Word 5 is sent first, in position 0: $20 + 2 \times 0 = 20 + 0 = \mathbf{20}$.

**Check.** List the arrival cycles in order: 20, 22, 24, 26, 28, 30, 32, 34. There are 8 of them, so the eighth, 34, ends the block. In order from word 0, word 5 is the sixth arrival, 30. The first arrival, 20, is critical word first.

**Answer.** For (a), the CPU gets word 5 in cycle **34**. For (b), with early restart, it gets it in cycle **30**. For (c), with critical word first, it gets it in cycle **20**. Critical word first saves $34 - 20 = 14$ cycles here, because the block is long.
:::

### Non-blocking Caches {slides:L30-66} {#l30b-non-blocking}

In a simple cache, a miss stops everything: while the cache waits for memory, it answers no other request. A load that would hit has to wait too. A **non-blocking cache**, or **lockup-free cache**, lets the data cache **continue to supply cache hits during a miss**.

Take an example with numbers of the notes' own. Load A misses in cycle 1 and waits 10 cycles for memory. Loads B and C come next, and both would hit. A blocking cache serves B in cycle 11 and C in cycle 12, after A's miss is over. A non-blocking cache serves B in cycle 2 and C in cycle 3, while A's miss goes on. {{fig:l30b-hit-under-miss}} draws both.

:::diagram l30b-hit-under-miss
Load A misses for 10 cycles; a blocking cache makes the hits of B and C wait, a non-blocking cache serves them during the miss (notes' drawing and numbers).
:::

:::explain
Each row is a timeline of cycles 1 to 12, one for a blocking cache and one for a non-blocking cache. The red bar is A's miss, from cycle 1 to cycle 10. Follow the green boxes of loads B and C: in the top row they come after the red bar, in the bottom row inside it. Find the cycle in which C is served in each row: 12 and 3.
:::

The slide names what a non-blocking cache needs.

- **F/E bits on registers or out-of-order execution.** B and C may run ahead only if they do not need A's data. As an addition, F/E (full/empty) bits are one bit per register that marks whether its value has arrived. An instruction that needs A's register then waits, while others go on.
- **Multi-bank memories**: memory split into banks that can work on different accesses at the same time.

The slide then names two levels of the idea.

- **Hit under miss** serves hits during one miss. It **reduces the effective miss penalty** because the cache does useful work during the miss instead of ignoring the CPU's requests.
- **Hit under multiple miss**, or **miss under miss**, also starts a second miss while the first one is still waiting. It **may further lower** the effective miss penalty by overlapping the misses. It **significantly increases the complexity of the cache controller**, since several memory accesses can be outstanding at once. It **requires multiple memory banks**, because one bank can serve only one access at a time. The **Pentium Pro allows 4 outstanding memory misses**.

### Way Prediction {slides:L30-67} {#l30b-way-prediction}

A set associative cache compares all the tags of a set at once. That takes time, and each comparison uses power. **Way prediction** guesses which way of the set holds the block, and checks only that way first. Slide 67 gives its aim: **reduce access time and power consumption while maintaining a high hit rate**.

- Instead of comparing all N tags in parallel, the cache predicts one likely way and checks only that tag.
- If the prediction is correct, the access is a fast hit.
- If the prediction is wrong, a second access checks the remaining ways. If none of them matches either, it is a miss.

Take a 4-way set. The cache guesses way 2. If the block is in way 2, one comparison finds it in the first access. If the block is in way 0, the first access finds nothing, and the second access compares ways 0, 1 and 3 and finds it. The hit rate is that of a 4-way cache, since all four ways are still searched in the end. {{fig:l30b-way-prediction}} draws the two accesses.

:::diagram l30b-way-prediction
Way prediction in one set of a 4-way cache: the first access compares only the predicted way; a wrong guess needs a second access to the other three.
:::

:::explain
The set has four ways, 0 to 3, each with a tag and data. Start at the blue way 2 with its comparator: that is the only comparison of the first access. The grey comparators of ways 0, 1 and 3 are idle then. Follow the dashed amber arrows to the second access, which compares those three ways. Count the comparisons on a wrong guess: one in the first access and three in the second.
:::

{slides:L30-67}

:::question Average hit time with way prediction {#l30b-q-way-prediction}
A 4-way set associative cache uses way prediction. On 85% of hits the predicted way is right, and the hit takes 1 cycle. On the other 15% of hits the guess is wrong, and the hit takes 2 cycles.

- **(a)** Find the average hit time.
- **(b)** Find the average number of tag comparisons per hit, and compare it with a 4-way cache without way prediction.
:::

:::solution
**Given.** 4 ways. Right guesses: 85% of hits, 1 cycle, 1 comparison. Wrong guesses: 15% of hits, 2 cycles; the second access compares the other 3 ways.

**Find.** (a) The average hit time. (b) The average comparisons per hit, against no prediction.

**Method.** Weight each case by its share of hits, then add: average = right share × right value + wrong share × wrong value.

**(a) Average hit time.** $0.85 \times 1 + 0.15 \times 2 = 0.85 + 0.30 = \mathbf{1.15}$ cycles.

**(b) Comparisons.**

1. **Right guess.** **1** comparison.
2. **Wrong guess.** $1 + 3 = \mathbf{4}$ comparisons.
3. **Average.** $0.85 \times 1 + 0.15 \times 4 = 0.85 + 0.6 = \mathbf{1.45}$ comparisons.
4. **Without prediction.** All 4 tags are compared on every access: **4**.

**Check.** Take 100 hits. 85 take 1 cycle and 15 take 2: $85 + 30 = 115$ cycles, and $115 / 100 = 1.15$. The comparisons are $85 \times 1 + 15 \times 4 = 85 + 60 = 145$, and $145 / 100 = 1.45$.

**Answer.** (a) **1.15 cycles** per hit. (b) **1.45** comparisons per hit, against **4** without prediction. The fewer comparisons are where the power saving comes from.
:::

### Inclusive and Exclusive Caches {slides:L30-68} {#l30b-inclusive-exclusive}

With two cache levels, a block in L1 may or may not also have a copy in L2. Slide 68 shows the two policies. In an **inclusive** hierarchy, every block in L1 is also in L2. In an **exclusive** hierarchy, a block is in L1 or in L2, never in both. Part 14's slide 3 states the inclusive rule for the whole hierarchy: every level is a subset of the level below it.

The slide walks both policies through the same reads, in panels (a) to (e). P is the processor; L1 has two entries and L2 four.

**Inclusive.**

1. **(a)** Both caches are empty.
2. **(b)** Read X misses: X is installed in both L1 and L2.
3. **(c)** Read Y misses: Y is installed in both L1 and L2.
4. **(d)** X is evicted from L1. It stays in L2, which still holds X and Y.
5. **(e)** Y is evicted from L2. Y must then leave L1 too, or L1 would hold a block that L2 does not. Removing it is called **back invalidation**. Only X is left, in L2.

**Exclusive.**

1. **(a)** Both caches are empty.
2. **(b)** Read X misses: X is installed in L1 only.
3. **(c)** Read Y misses: Y is installed in L1 only.
4. **(d)** X is evicted from L1 and placed in L2. L1 now holds Y and L2 holds X.

{{fig:l30b-inclusive-exclusive}} redraws the two rows of panels.

:::diagram l30b-inclusive-exclusive
Inclusive (top row) and exclusive (bottom row) cache levels after each step of slide 68.
:::

:::explain
Each panel shows the processor P, the two entries of L1 and the four entries of L2 after one step. The steps run from left to right. In the top row, follow X and Y as they appear in both levels at once. In panel (e), find the red back invalidation arrow from L2 to L1 that removes Y. In the bottom row, follow the amber arrow in panel (d) that moves X from L1 down into L2.
:::

The two policies trade capacity against simplicity. An exclusive pair holds more different blocks, since no block is stored twice. An inclusive pair answers a simpler question: is the block anywhere in the caches? Checking L2 alone tells. That second point is an addition; the slide shows only the steps.

The six techniques of this section each attack one part of the memory access time. Most of their costs come from the slides' own words.

| Technique | What it reduces | What it costs |
| :- | :- | :- |
| Victim cache | conflict misses | a small fully associative buffer and its comparators |
| Hardware prefetching | misses, by fetching early | extra memory bandwidth |
| Read priority over writes | miss penalty | checking the write buffer on every read miss |
| Early restart, critical word first | miss penalty | a more complex block fill; useful mainly for large blocks |
| Non-blocking cache | effective miss penalty | a more complex controller and multiple memory banks |
| Way prediction | hit time and power | a second access on a wrong guess |

{slides:L30-68}

:::question How much can the Nehalem's caches hold? {#l30b-q-inclusive-capacity}
Each Nehalem core has a 32 KB L1 I-cache, a 32 KB L1 D-cache and a 512 KB unified L2 cache (slide 57).

- **(a)** How many KB of different blocks can one core's L1 and L2 caches hold together if L2 is inclusive of both L1 caches?
- **(b)** How many if the levels are exclusive?
- **(c)** In the inclusive case, L2 throws out a block that is also in the L1 D-cache. What happens to the copy in L1?
:::

:::solution
**Given.** Per core: L1 I-cache 32 KB, L1 D-cache 32 KB, unified L2 512 KB.

**Find.** (a) Different data held, inclusive. (b) The same, exclusive. (c) The fate of the L1 copy.

**Method.** Inclusive: every L1 block is also in L2, so the L1 contents add no different blocks. Exclusive: no block is in two levels, so the sizes add.

**(a) Inclusive.** Everything in the two L1 caches is a copy of something in L2. The different blocks are those in L2: **512 KB**.

**(b) Exclusive.** No block is stored twice: $32 + 32 + 512 = 64 + 512 = \mathbf{576}$ KB.

**(c) The L1 copy.**

1. **Answer.** The copy in the L1 D-cache is removed too, by back invalidation.
2. **Why.** Inclusive means every L1 block is in L2. If the copy stayed in L1 after L2 dropped it, L1 would hold a block that L2 does not. The rule would be broken, as slide 68's panel (e) shows for Y.

**Check.** The exclusive pair holds more by exactly the L1 sizes: $576 - 512 = 64$ KB, which is $32 + 32$.

**Answer.** For (a), the caches hold **512 KB** of different blocks with an inclusive L2. For (b), they hold **576 KB** with exclusive levels, which is 64 KB more. For (c), the L1 copy is **removed by back invalidation**.
:::

## Quick Revision: Associativity, Multilevel Caches and Optimisations {slides:none} {#l30b-rev-associativity}

:::recap Address splits {#l30b-rev-splits}
| Cache | Tag | Set or index | Word or offset | Where |
| :- | :-: | :-: | :-: | :- |
| Slide 37, fully associative | ==14== | none | ==2== | [Any block in any entry](#l30b-fa-mapping) |
| Slide 40, 2-way | ==6== | ==8== | ==2== | [2-way split](#l30b-two-way-split) |
| Slide 49, 4-way, 1K blocks, byte addresses | ==22== | ==8== | ==2== | [4-way hardware](#l30b-four-way-hardware) |
:::

:::recap Associativity {#l30b-rev-assoc}
- Set of a block = block address mod ==number of sets==. [Sets and ways](#l30b-sets-and-ways)
- A k-way cache needs ==k== comparators; a fully associative cache needs ==one per entry==. [k-way organisation](#l30b-k-way-organisation)
- On 0, 8, 0, 6, 8 with four entries: direct mapped ==5== misses, 2-way LRU ==4==, fully associative ==3==. [Example](#l30b-associativity-example)
- More associativity: ==fewer conflict misses== and a ==longer hit time==. [Associativity](#l30b-associativity)
- LRU is simple for ==2-way==, manageable for 4-way; random is about as good as LRU at ==high associativity==. [Replacement](#l30b-replacement)
:::

:::recap Two levels {#l30b-rev-levels}
- Slide 54: CPI ==6.0== with one level, ==3.5== with two, speedup ==1.71==. [Two-level example](#l30b-two-level-example)
- L1 optimises its ==hit time==; L2 optimises its ==miss rate==. [Why a second level](#l30b-why-l2)
- Slide 56: L2 local miss rate ==50%==, global ==2%==, AMAT ==3.4== cycles. [Local and global](#l30b-local-global)
- Global rate of L2 = ==L1 miss rate × L2 local rate==. [Local and global](#l30b-local-global)
:::

:::recap The 3Cs and the fixes {#l30b-rev-fixes}
| Kind of miss | Test | Cure | Cost |
| :- | :- | :- | :- |
| Compulsory | misses of an ==infinite cache== | ==larger blocks== | larger miss penalty |
| Capacity | extra misses of a ==fully associative== cache of the same size | ==larger cache== | may increase access time |
| Conflict | extra misses of the N-way cache | ==more associativity== or a ==victim cache== | may increase access time |

Links: [3Cs](#l30b-three-cs), [victim cache](#l30b-victim-cache).
:::

:::recap Miss penalty and hit time techniques {#l30b-rev-techniques}
- Early restart sends the requested word ==as soon as it arrives==; critical word first ==fetches it first==. [Early restart](#l30b-early-restart)
- A non-blocking cache serves ==hits during a miss==; the Pentium Pro allows ==4== outstanding misses. [Non-blocking](#l30b-non-blocking)
- Way prediction checks ==one predicted way== first, to save time and power. [Way prediction](#l30b-way-prediction)
- An inclusive L2 that evicts a block also removes it from L1: ==back invalidation==. [Inclusive and exclusive](#l30b-inclusive-exclusive)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| fully associative cache | fully associative; fully associative mapping | #l30b-fa-mapping | A cache in which a memory block may load into any entry; the address is split into tag and word only. |
| comparator | comparators | #l30b-fa-mapping | A circuit that outputs 1 when two numbers are equal; a cache uses one to compare an address tag with a stored tag. |
| set | sets | #l30b-sets-and-ways | A group of cache entries; a block may go into any entry of its one set. |
| n-way set associative cache | set associative cache; set associative; 2-way set associative mapping | #l30b-sets-and-ways | A cache whose sets hold n entries each; set number = block address mod number of sets. |
| way | ways | #l30b-sets-and-ways | One entry position in every set: way 0 is the first entry of each set. |
| associativity | degree of associativity | #l30b-associativity | The number of entries in a set: 1 for direct mapped, all entries for fully associative. |
| LRU | least recently used | #l30b-associativity-example | A replacement rule that throws out the block of the set unused for the longest time. |
| primary cache | L1; first level cache | #l30b-why-l2 | The small, fast cache attached to the CPU; every memory access starts there. |
| second-level cache | L2; L2 cache | #l30b-why-l2 | A larger, slower cache that serves the misses of the primary cache and is still faster than main memory. |
| local miss rate | local miss rates | #l30b-local-global | The misses of a cache divided by the accesses made to that cache. |
| global miss rate | global miss rates | #l30b-local-global | The misses of a cache divided by all memory accesses the CPU makes. |
| average memory access time | AMAT | #l30b-local-global | Hit time of L1 plus L1's miss rate times L1's miss penalty, in cycles per access. |
| compulsory miss | cold start miss; first reference miss; compulsory | #l30b-three-cs | A miss on the first use of a block; even an infinite cache has it. |
| capacity miss | capacity | #l30b-three-cs | A miss because the cache is too small: the extra misses of a fully associative cache of the same size. |
| conflict miss | collision miss; interference miss; conflict | #l30b-three-cs | A miss because too many blocks map to one set: the extra misses of an N-way cache over a fully associative one. |
| victim cache | | #l30b-victim-cache | A small fully associative buffer holding blocks recently thrown out of the cache, checked on a miss before the next level. |
| hardware prefetching | stream buffer | #l30b-prefetching | Fetching blocks before they are asked for, into a stream buffer that is checked on a miss. |
| dirty block | dirty | #l30b-read-priority | A block in a write back cache that was changed and not yet written to memory. |
| early restart | | #l30b-early-restart | Sending the requested word to the CPU as soon as it arrives, while the rest of the block fills. |
| critical word first | wrapped fetch; requested word first | #l30b-early-restart | Asking memory for the missed word first, so the CPU can restart when it arrives. |
| non-blocking cache | lockup-free cache; hit under miss; miss under miss | #l30b-non-blocking | A cache that keeps serving hits while a miss is waiting for memory. |
| way prediction | | #l30b-way-prediction | Guessing which way of a set holds the block and checking that tag first; a wrong guess costs a second access. |
| inclusive | inclusive hierarchy | #l30b-inclusive-exclusive | Cache levels in which every block in L1 is also in L2. |
| exclusive | exclusive hierarchy | #l30b-inclusive-exclusive | Cache levels in which a block is in L1 or in L2, never in both. |
| back invalidation | | #l30b-inclusive-exclusive | In an inclusive hierarchy, removing a block from L1 when L2 throws it out. |
| cache misses are very high | | | hide |
| cache utilization becomes low | | | hide |
| hit in cache | | | hide |
| miss in cache | | | hide |
| Compare | | | hide |
| unified | | | hide |
| shared | | | hide |
| write-allocate | | | hide |
:::
