// cnf-steps: the conversion of a grammar to Chomsky normal form, one stage
// at a time (L15-8 to L15-45, WRITING_BRIEF.md section 9). Each stage shows
// the grammar with the rules it added and removed marked, the facts it used
// (nullable variables, unit pairs, useless variables, new variables), and a
// test box that runs the original and the current grammar on a string.
// Keys: preset (l15-ex1, l15-ex2, l15-prac), stage (start, null, unit,
// useless, long, terminals, end).
import { useEffect, useMemo, useRef } from "react";
import type { WidgetPreset, WidgetProps } from "@notes/lib/widgetBus";
import { useSavedState } from "@notes/lib/widgetMemory";
import { Seg, TextField } from "@notes/widgets/ui";
import {
  DEFAULT_PRESET,
  EPS,
  MAX_TEST,
  PRESETS,
  PRESET_IDS,
  STAGE_IDS,
  convert,
  generates,
  isPresetId,
  isStageId,
  parseGrammar,
  parseTest,
  rhsString,
  rulesOf,
  sameRule,
  terminalsOf,
} from "./logic";
import type { Grammar, PresetId, Rule, StageId } from "./logic";
import { S } from "./strings";
import "./cnf.css";

interface State {
  preset: PresetId;
  stage: StageId;
  grammar: string;
  test: string;
}

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));

function fromPreset(p: WidgetPreset): State {
  const preset = isPresetId(p.preset) ? p.preset : DEFAULT_PRESET;
  return { preset, stage: isStageId(p.stage) ? p.stage : "start", grammar: PRESETS[preset].grammar, test: PRESETS[preset].test };
}

export function slotTitle(p: Record<string, string>): string | undefined {
  if (!p.preset && !p.stage) return undefined;
  const preset = isPresetId(p.preset) ? p.preset : DEFAULT_PRESET;
  const stage = isStageId(p.stage) ? p.stage : "start";
  return fill(S.slotTitle, { name: S.presets[preset].name, stage: S.stages[stage].title });
}

const list = (xs: string[]) => (xs.length ? xs.join(", ") : S.none);

export default function CnfSteps({ preset, seq, domId }: WidgetProps) {
  const [s, setS] = useSavedState(domId, preset, seq, fromPreset);
  const lastSeq = useRef(seq);
  useEffect(() => {
    if (lastSeq.current === seq) return;
    lastSeq.current = seq;
    setS(fromPreset(preset));
  }, [seq, preset]);

  const p = PRESETS[s.preset];
  const own = s.grammar.replace(/\s+/g, "") !== p.grammar;
  const parsedGrammar = useMemo(() => parseGrammar(s.grammar), [s.grammar]);
  const conv = useMemo(
    () => (parsedGrammar ? convert(parsedGrammar, own ? "left" : p.side, own ? "P" : p.from) : null),
    [parsedGrammar, own, p],
  );

  const k = STAGE_IDS.indexOf(s.stage);
  const stage = conv ? conv.stages[k] : null;
  const prev: Grammar | null = conv ? (k === 0 || s.stage === "end" ? conv.original : conv.stages[k - 1].grammar) : null;
  const setStage = (id: StageId) => setS((x) => ({ ...x, stage: id }));

  const terms = conv ? terminalsOf(conv.original) : [];
  const test = parseTest(terms, s.test);
  const testTooLong = test.word.length > MAX_TEST || s.test.replace(/\s+/g, "").length > MAX_TEST;
  const testOk = !!conv && !!stage && test.bad.length === 0 && !testTooLong;
  const inOriginal = testOk && conv ? generates(conv.original, test.word) : false;
  const inCurrent = testOk && stage ? generates(stage.grammar, test.word) : false;
  const shownWord = test.word.length ? test.word.join("") : EPS;

  const info = S.stages[s.stage];
  const s0 = conv ? conv.stages[0].grammar.start : "S0";
  const facts: string[] = [];
  if (stage) {
    if (stage.id === "null") facts.push(stage.nullable!.length ? fill(S.factNullable, { list: stage.nullable!.join(", ") }) : S.factNullableNone);
    if (stage.id === "unit")
      facts.push(stage.unitPairs!.length ? fill(S.factUnit, { list: stage.unitPairs!.map(([a, b]) => `(${a}, ${b})`).join(", ") }) : S.factUnitNone);
    if (stage.id === "useless") {
      if (!stage.nonGenerating!.length && !stage.unreachable!.length) facts.push(S.factUselessNone);
      else {
        facts.push(fill(S.factNonGen, { list: list(stage.nonGenerating!) }));
        facts.push(fill(S.factUnreach, { list: list(stage.unreachable!) }));
      }
    }
    if (stage.id === "long" || stage.id === "terminals")
      facts.push(stage.newVars!.length ? fill(S.factNew, { list: stage.newVars!.map((r) => `${r.lhs} → ${rhsString(r.rhs)}`).join(", ") }) : S.factNewNone);
  }

  return (
    <div className="w-root w-cnf">
      <div className="w-controls">
        <Seg
          label={S.presetLabel}
          value={s.preset}
          options={PRESET_IDS.map((id) => ({ value: id, label: S.presets[id].short }))}
          onChange={(id) => setS((x) => ({ ...x, preset: id, grammar: PRESETS[id].grammar, test: PRESETS[id].test }))}
        />
      </div>
      <div className="w-controls">
        <TextField
          wide
          inputMode="text"
          label={S.ownLabel}
          value={s.grammar}
          maxLength={200}
          onChange={(grammar) => setS((x) => ({ ...x, grammar }))}
          hint={own && parsedGrammar ? `${S.ownHint} ${S.ownNote}` : S.ownHint}
          error={parsedGrammar ? undefined : S.ownBad}
          onReset={() => setS((x) => ({ ...x, grammar: PRESETS[x.preset].grammar }))}
          resetLabel={S.ownReset}
        />
      </div>

      {conv && stage && prev ? (
        <>
          <div className="w-controls">
            <Seg label={S.stageLabel} value={s.stage} options={STAGE_IDS.map((id) => ({ value: id, label: S.stages[id].short }))} onChange={setStage} />
          </div>
          <div className="w-player">
            <div className="w-btns" role="group" aria-label={S.stageControls}>
              <button
                type="button"
                className="w-btn"
                aria-disabled={k <= 0 || undefined}
                onClick={() => {
                  if (k > 0) setStage(STAGE_IDS[k - 1]);
                }}
              >
                {S.prev}
              </button>
              <button
                type="button"
                className="w-btn w-btn-primary"
                aria-disabled={k >= STAGE_IDS.length - 1 || undefined}
                onClick={() => {
                  if (k < STAGE_IDS.length - 1) setStage(STAGE_IDS[k + 1]);
                }}
              >
                {S.next}
              </button>
            </div>
            <span className="w-step-count" role="status">
              {fill(S.stageCount, { n: k + 1, total: STAGE_IDS.length })}
            </span>
          </div>

          <div className="w-work w-cnf-work" aria-live="polite">
            <p className="w-cnf-subhead">{info.title}</p>
            <p>{fill(info.what, { s0, old: conv.original.start })}</p>
            {facts.map((f, i) => (
              <p key={i} className="w-mono w-cnf-fact">
                {f}
              </p>
            ))}
          </div>

          <div className="w-cnf-panels">
            <GrammarBox title={S.originalTitle} g={conv.original} />
            {s.stage === "end" ? (
              <GrammarBox title={S.finalTitle} g={stage.grammar} />
            ) : (
              <GrammarBox
                title={fill(S.currentTitle, { stage: info.title })}
                g={stage.grammar}
                prev={prev}
                added={stage.added}
                removed={stage.removed}
              />
            )}
          </div>
          {s.stage !== "end" ? (
            <p className="w-cnf-muted">
              {stage.added.length || stage.removed.length
                ? `${S.legend} ${fill(S.countLine, { added: stage.added.length, removed: stage.removed.length })}`
                : S.noChange}
            </p>
          ) : null}

          <div className="w-controls">
            <TextField
              inputMode="text"
              label={S.testLabel}
              value={s.test}
              maxLength={24}
              onChange={(t) => setS((x) => ({ ...x, test: t }))}
              hint={fill(S.testHint, { alphabet: terms.join(", "), max: MAX_TEST })}
              error={test.bad.length ? fill(S.testBad, { bad: test.bad.join(", ") }) : testTooLong ? fill(S.testLong, { max: MAX_TEST }) : undefined}
              onReset={() => setS((x) => ({ ...x, test: PRESETS[x.preset].test }))}
              resetLabel={S.ownReset}
            />
          </div>
          {testOk ? (
            <div className="w-work w-cnf-test" role="status">
              <p>{fill(S.testOriginal, { verdict: fill(inOriginal ? S.yes : S.no, { w: shownWord }) })}</p>
              <p>
                {fill(S.testCurrent, {
                  where: s.stage === "end" ? S.testWhereEnd : fill(S.testWhereStage, { n: k + 1 }),
                  verdict: fill(inCurrent ? S.yes : S.no, { w: shownWord }),
                })}
              </p>
              <p className={inOriginal === inCurrent ? "w-cnf-ok" : "w-verdict-warn"}>{inOriginal === inCurrent ? S.agree : S.disagree}</p>
            </div>
          ) : null}
          <p className="w-cnf-muted">{S.testNote}</p>
        </>
      ) : null}
    </div>
  );
}

function GrammarBox(props: { title: string; g: Grammar; prev?: Grammar; added?: Rule[]; removed?: Rule[] }) {
  const { g, prev } = props;
  const added = props.added ?? [];
  const removed = props.removed ?? [];
  // every variable of the previous grammar and this one, in order
  const vars: string[] = [];
  for (const v of [...(prev ? prev.vars : []), ...g.vars]) if (!vars.includes(v)) vars.push(v);
  if (prev) vars.sort((a, b) => order(g, prev, a) - order(g, prev, b));
  const lines = vars
    .map((v) => ({ v, now: rulesOf(g, v), gone: removed.filter((r) => r.lhs === v) }))
    .filter((l) => l.now.length || l.gone.length);
  return (
    <div className="w-cnf-box">
      <p className="w-cnf-subhead">{props.title}</p>
      {lines.length ? (
        <ul className="w-cnf-rules">
          {lines.map((l) => (
            <li key={l.v} className="w-mono">
              <span className={l.now.length ? "w-cnf-lhs" : "w-cnf-lhs w-cnf-del"}>{l.v}</span> →{" "}
              {[
                ...l.now.map((r) => {
                  const isNew = added.some((a) => sameRule(a, r));
                  return (
                    <span key={`n${rhsString(r.rhs)}`} className={isNew ? "w-cnf-alt w-cnf-add" : "w-cnf-alt"}>
                      {isNew ? <span className="w-sr">{S.srAdded}</span> : null}
                      {rhsString(r.rhs)}
                      {isNew ? (
                        <span className="w-cnf-tag" aria-hidden="true">
                          {S.tagNew}
                        </span>
                      ) : null}
                    </span>
                  );
                }),
                ...l.gone.map((r) => (
                  <span key={`d${rhsString(r.rhs)}`} className="w-cnf-alt w-cnf-del">
                    <span className="w-sr">{S.srRemoved}</span>
                    {rhsString(r.rhs)}
                  </span>
                )),
              ].flatMap((el, i) => (i === 0 ? [el] : [<span key={`s${i}`} className="w-cnf-bar"> | </span>, el]))}
            </li>
          ))}
        </ul>
      ) : (
        <p className="w-cnf-muted">{S.emptyGrammar}</p>
      )}
    </div>
  );
}

/** Position of a variable: its place in the new grammar, else after its place in the old one. */
function order(g: Grammar, prev: Grammar, v: string): number {
  const i = g.vars.indexOf(v);
  if (i >= 0) return i;
  const j = prev.vars.indexOf(v);
  // a removed variable keeps its old place among the survivors
  const before = prev.vars.slice(0, j).filter((x) => g.vars.includes(x));
  return before.length ? g.vars.indexOf(before[before.length - 1]) + 0.5 : -0.5;
}
