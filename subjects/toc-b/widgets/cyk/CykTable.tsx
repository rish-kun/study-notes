// cyk-table: the CYK algorithm on a CNF grammar (L16-17 to L16-33,
// WRITING_BRIEF.md section 9). The triangular table with row 1 at the bottom
// and the input under it; each step fills one cell, row by row from the
// bottom and left to right, and shows the pairs it compares, the candidate
// right sides, the rules that match and the set; the verdict comes with the
// top cell. Keys: preset, grammar, input, step (0, a cell number or end).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { motionOK } from "@notes/lib/motion";
import { TextField } from "@notes/widgets/ui";
import {
  DEFAULT_PRESET,
  EPS,
  MAX_INPUT,
  PRESETS,
  clampStep,
  cyk,
  isPresetId,
  parseGrammar,
  parseInput,
  parseStep,
  ruleString,
  setString,
  symsString,
} from "./logic";
import type { Cell, GrammarError } from "./logic";
import { S } from "./strings";
import "./cyk.css";

interface State {
  grammar: string;
  text: string;
  /** -1 is the full table */
  step: number;
}

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));

const SUB: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉", k: "ₖ", "+": "₊" };
const sub = (v: string | number) => String(v).split("").map((c) => SUB[c] ?? c).join("");
/** "X₁,₅" for prose; cells use <sub>. */
const xName = (i: string | number, j: string | number) => `X${sub(i)},${sub(j)}`;

function fromPreset(p: WidgetPreset): State {
  const base = PRESETS[isPresetId(p.preset) ? p.preset : DEFAULT_PRESET];
  return { grammar: p.grammar ?? base.grammar, text: p.input ?? base.input, step: parseStep(p.step) };
}

export function slotTitle(p: Record<string, string>): string | undefined {
  if (!p.preset && !p.input && !p.grammar) return undefined;
  const base = PRESETS[isPresetId(p.preset) ? p.preset : DEFAULT_PRESET];
  const input = p.input ?? base.input;
  return fill(S.slotTitle, { input: input === "e" || input === "" ? EPS : input });
}

function errorText(e: GrammarError): string {
  if (e.code === "empty") return S.errEmpty;
  if (e.code === "syntax") return fill(S.errSyntax, { part: e.part });
  if (e.code === "not-cnf") return fill(S.errNotCnf, { rule: e.rule });
  return fill(S.errEps, { rule: e.rule });
}

const RUN_MS = 450;

export default function CykTable({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  const [playing, setPlaying] = useState(false);
  const lastSeq = useRef(seq);
  useEffect(() => {
    if (lastSeq.current === seq) return;
    lastSeq.current = seq;
    setPlaying(false);
    setS(fromPreset(preset));
  }, [seq, preset]);

  const pg = useMemo(() => parseGrammar(s.grammar), [s.grammar]);
  const g = pg.grammar;
  const parsed = g ? parseInput(g, s.text) : null;
  const tooLong = !!parsed && parsed.word.length > MAX_INPUT;
  const wordKey = parsed ? parsed.word.join("") : "";
  const table = useMemo(() => (g && parsed && parsed.ok && !tooLong ? cyk(g, parsed.word) : null), [g, parsed?.ok, wordKey, tooLong]);
  const total = table ? table.cells.length : 0;
  const cur = table ? clampStep(s.step, table) : 0;
  const atEnd = cur >= total;

  const go = useCallback((n: number) => setS((prev) => ({ ...prev, step: n })), []);

  useEffect(() => {
    if (!playing || !table) return;
    if (cur >= total) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => go(cur + 1), RUN_MS);
    return () => window.clearTimeout(id);
  }, [playing, cur, total, table, go]);

  const onRun = () => {
    if (!table) return;
    if (playing) return setPlaying(false);
    if (atEnd) return;
    if (!motionOK()) return go(total);
    setPlaying(true);
  };

  const btn = (label: string, onClick: () => void, off: boolean, primary = false, pressed?: boolean) => (
    <button
      type="button"
      className={primary ? "w-btn w-btn-primary" : "w-btn"}
      aria-disabled={off || undefined}
      aria-pressed={pressed}
      onClick={() => {
        if (!off) onClick();
      }}
    >
      {label}
    </button>
  );

  const current: Cell | null = table && cur > 0 ? table.cells[cur - 1] : null;
  const pairCells = new Set<string>();
  if (current)
    for (const p of current.pairs) {
      pairCells.add(`${current.i},${p.k}`);
      pairCells.add(`${p.k + 1},${current.j}`);
    }

  const inputError = !g || !parsed ? undefined : !parsed.ok ? fill(S.inputBad, { bad: parsed.bad.join(", ") }) : tooLong ? fill(S.inputLong, { max: MAX_INPUT }) : undefined;

  const n = table ? table.n : 0;
  const w = table ? table.word.join("") : "";
  let verdict: { text: string; ok: boolean } | null = null;
  if (table && g && atEnd) {
    if (n === 0) verdict = { text: fill(table.accepted ? S.verdictEmptyYes : S.verdictEmptyNo, { start: g.start }), ok: table.accepted };
    else verdict = { text: fill(table.accepted ? S.verdictYes : S.verdictNo, { start: g.start, x: xName(1, n), w }), ok: table.accepted };
  }

  const example = PRESETS[DEFAULT_PRESET];

  return (
    <div className="w-root w-cyk">
      <div className="w-controls">
        <TextField
          wide
          inputMode="text"
          label={S.grammarLabel}
          value={s.grammar}
          maxLength={200}
          onChange={(grammar) => {
            setPlaying(false);
            setS((prev) => ({ ...prev, grammar, step: 0 }));
          }}
          hint={S.grammarHint}
          error={pg.ok ? undefined : pg.errors.map(errorText).join(" ")}
          onReset={() => setS((prev) => ({ ...prev, grammar: example.grammar, step: 0 }))}
          resetLabel={S.reset}
        />
      </div>
      <div className="w-controls">
        <TextField
          inputMode="text"
          label={S.inputLabel}
          value={s.text}
          maxLength={24}
          onChange={(text) => {
            setPlaying(false);
            setS((prev) => ({ ...prev, text, step: 0 }));
          }}
          hint={g ? fill(S.inputHint, { alphabet: g.terminals.join(", "), max: MAX_INPUT }) : undefined}
          error={inputError}
          onReset={() => setS((prev) => ({ ...prev, text: example.input, step: 0 }))}
          resetLabel={S.reset}
        />
        <button
          type="button"
          className="w-btn w-btn-small w-cyk-example"
          onClick={() => {
            setPlaying(false);
            setS({ grammar: example.grammar, text: example.input, step: 0 });
          }}
        >
          {S.slideExample}
        </button>
      </div>

      {g ? (
        <div className="w-cyk-grammar">
          <p className="w-cyk-subhead">{S.grammarTitle}</p>
          <ul className="w-cyk-rules">
            {g.vars
              .filter((v) => g.rules.some((r) => r.lhs === v))
              .map((v) => (
                <li key={v} className="w-mono">
                  {v} → {g.rules.filter((r) => r.lhs === v).map((r) => (r.rhs.length ? r.rhs.join("") : EPS)).join(" | ")}
                </li>
              ))}
          </ul>
          <p className="w-cyk-muted">{fill(S.startNote, { start: g.start })}</p>
        </div>
      ) : null}

      {table && g ? (
        <>
          <div className="w-player">
            <div className="w-btns" role="group" aria-label={S.controls}>
              {btn(S.back, () => go(cur - 1), cur <= 0 || playing)}
              {btn(S.step, () => go(cur + 1), atEnd || playing, true)}
              {btn(playing ? S.pause : S.run, onRun, atEnd && !playing, false, playing)}
              {btn(
                S.restart,
                () => {
                  setPlaying(false);
                  go(0);
                },
                cur === 0 && !playing,
              )}
            </div>
            <span className="w-step-count" role="status">
              {cur === 0 ? fill(S.atStepZero, { total }) : fill(S.atStep, { n: cur, total })}
            </span>
          </div>

          {n > 0 ? (
            <div className="w-scroll">
              <table className="w-cyk-table">
                <caption className="w-cyk-muted w-cyk-caption">{S.tableCaption}</caption>
                <tbody>
                  {Array.from({ length: n }, (_, k) => n - k).map((r) => (
                    <tr key={r}>
                      <th scope="row" className="w-cyk-rowhead">
                        {fill(S.rowLabel, { r })}
                      </th>
                      {Array.from({ length: n }, (_, c) => c + 1).map((i) => {
                        const j = i + r - 1;
                        if (j > n) return <td key={i} className="w-cyk-void" aria-hidden="true" />;
                        const cell = table.at(i, j);
                        const filled = cell.order <= cur;
                        const now = current === cell;
                        const inPair = pairCells.has(`${i},${j}`);
                        return (
                          <td
                            key={i}
                            className={["w-cyk-cell", filled ? "w-cyk-filled" : "", now ? "w-cyk-now" : "", inPair ? "w-cyk-pair" : ""].join(" ")}
                            aria-label={
                              (filled ? fill(S.cellAria, { x: xName(i, j), set: setString(cell.set) }) : fill(S.cellAriaEmpty, { x: xName(i, j) })) +
                              (now ? `, ${S.cellNow}` : inPair ? `, ${S.cellPair}` : "")
                            }
                          >
                            <span className="w-cyk-name" aria-hidden="true">
                              X
                              <sub>
                                {i},{j}
                              </sub>
                            </span>
                            <span className="w-cyk-set w-mono" aria-hidden="true">
                              {filled ? setString(cell.set) : ""}
                            </span>
                            {now ? (
                              <span className="w-cyk-flag" aria-hidden="true">
                                {S.cellNow}
                              </span>
                            ) : null}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr className="w-cyk-letters">
                    <th scope="row" />
                    {table.word.map((a, i) => (
                      <td key={i} className="w-mono">
                        {a}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          ) : null}

          <div className="w-work w-cyk-work" aria-live="polite">
            {!current ? (
              n > 0 ? (
                <p>{fill(S.nothingYet, { x: xName(1, 1) })}</p>
              ) : null
            ) : (
              <CellWork cell={current} word={table.word} />
            )}
          </div>

          {verdict ? (
            <p className={verdict.ok ? "w-verdict w-cyk-ok" : "w-verdict w-verdict-warn"} role="status">
              {verdict.text}
            </p>
          ) : n > 0 ? (
            <p className="w-verdict w-cyk-muted">{fill(S.verdictLater, { x: xName(1, n) })}</p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function CellWork({ cell, word }: { cell: Cell; word: string[] }) {
  const x = xName(cell.i, cell.j);
  const subword = word.slice(cell.i - 1, cell.j).join("");
  return (
    <>
      <p className="w-cyk-subhead">{fill(S.fillingTitle, { x, sub: subword })}</p>
      {cell.terminal !== null ? (
        <p>{fill(S.rowOneLine, { t: cell.terminal })}</p>
      ) : (
        <>
          <p>
            {fill(cell.pairs.length === 1 ? S.pairsTitleOne : S.pairsTitle, {
              count: cell.pairs.length,
              a: `X${sub(cell.i)},ₖ`,
              b: `Xₖ₊₁,${sub(cell.j)}`,
              from: cell.i,
              to: cell.j - 1,
            })}
          </p>
          <ul className="w-cyk-pairs">
            {cell.pairs.map((p) => (
              <li key={p.k} className="w-mono">
                {fill(S.pairLine, { k: p.k, left: `${xName(cell.i, p.k)} ${setString(p.left)}`, right: `${xName(p.k + 1, cell.j)} ${setString(p.right)}` })}{" "}
                {p.products.length ? `= {${p.products.map(symsString).join(", ")}}` : S.pairEmpty}
              </li>
            ))}
          </ul>
        </>
      )}
      <p>
        {S.candidatesLabel}:{" "}
        <span className="w-mono">{cell.candidates.length ? `{${cell.candidates.map(symsString).join(", ")}}` : S.candidatesNone}</span>
      </p>
      <p>
        {S.matchesLabel}:{" "}
        {cell.matches.length ? <span className="w-mono">{cell.matches.map(ruleString).join(", ")}</span> : S.matchesNone}
      </p>
      <p>
        {fill(S.resultLabel, { x })} <strong className="w-mono">{setString(cell.set)}</strong>
      </p>
    </>
  );
}
