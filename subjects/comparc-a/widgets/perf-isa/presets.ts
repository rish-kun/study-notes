// Presets of the perf-isa widgets: each is a named bundle of the widget's
// other keys (PROPOSAL.md sections 2.1 to 2.5). A key written beside a preset
// overrides that one value. Plain data: no imports, so logic.check.ts can
// load it with plain node.

export type PresetTable = Record<string, Record<string, string>>;

export const CPU_PRESETS: PresetTable = {
  "l1-21": { times: "10,15" },
  "l1-24": { target: "2GHz:10:6:1.2" },
  "l1-29": { a: "2.0:10ns", b: "1.2:20ns" },
  "l1-33": { a: "10e9:1.0:4GHz", b: "8e9:1.1:4GHz" },
};
export const CPU_DEFAULT = "l1-29";

export const CPI_PRESETS: PresetTable = {
  "l1-31": { cpi: "1,2,3", mix: "2,1,2", mix2: "4,1,1" },
  "l16-12": { cpi: "5,4,4,3,3", mix: "22,11,49,16,2", names: "load,store,rtype,branch,jump" },
  "l21-48-multi": { cpi: "5,4,3,3,4", mix: "23,13,19,2,43", names: "load,store,branch,jump,alu", cycle: "2" },
  "l21-48-pipe": { cpi: "1.5,1,1.25,2,1", mix: "23,13,19,2,43", names: "load,store,branch,jump,alu", cycle: "2" },
};
/** The no keys preset of weighted-cpi on each page (section 1, rule 6). */
export const CPI_DEFAULT_A = "l1-31";
export const CPI_DEFAULT_B = "l21-48-pipe";

export const AMDAHL_PRESETS: PresetTable = {
  "l1-44": { f: "0.1", p: "2" },
  "l1-45-4x": { total: "100", part: "80", goal: "4" },
  "l1-45-5x": { total: "100", part: "80", goal: "5" },
};
export const AMDAHL_DEFAULT = "l1-44";

export const MIPS_PRESETS: PresetTable = {
  "l4-14": { asm: "add,t0,s1,s2" },
  "l4-15": { asm: "add,4,3,2" },
  "l4-16": { asm: "lw,t0,1002,s2" },
  "l4-17": { asm: "lw,5,3000,2" },
  "l4-18": { asm: "sw,5,3000,2" },
  "l4-19": { asm: "beq,t0,t1,25" },
  "l4-22": { asm: "beq,0,9,10" },
  "l4-23": { asm: "j,25" },
  "l4-27": { asm: "addi,sp,sp,4" },
  "l4-37-jalr": { asm: "jalr,2" },
  "l4-37-jr": { asm: "jr,2" },
};
export const MIPS_DEFAULT = "l4-15";

export const IEEE_PRESETS: PresetTable = {
  "l7-23": { value: "-0.75" },
  "l7-20-min": { hex: "0x00800000" },
  "l7-20-max": { hex: "0x7F7FFFFF" },
  "l7-35": { mul: "0x83C00000,0x70400000" },
};
export const IEEE_DEFAULT = "l7-23";

/**
 * The keys a widget works from: the named preset with the other keys laid
 * over it; with no keys at all (or only an unknown preset name) the default
 * preset; otherwise the keys as given.
 */
export function resolvePreset(p: Record<string, string>, table: PresetTable, def: string): Record<string, string> {
  const rest: Record<string, string> = {};
  for (const [k, v] of Object.entries(p || {})) if (k !== "preset" && v !== "") rest[k] = v;
  const name = p ? p.preset : undefined;
  if (name && table[name]) return { ...table[name], ...rest };
  if (Object.keys(rest).length === 0) return { ...table[def] };
  return rest;
}
