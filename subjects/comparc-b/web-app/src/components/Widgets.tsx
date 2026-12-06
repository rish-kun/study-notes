import { Component } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { DOC, PLACED_WIDGETS, WIDGET_SLOTS } from '../lib/content';
import type { Block } from '../lib/parser';
import { usePreset } from '../lib/widgetBus';
import { resetWidget, setAuthoredPreset, useWidgetMemo } from '../lib/widgetMemory';
import type { WidgetPreset, WidgetProps } from '../lib/widgetBus';
import { Blocks } from './Render';

export interface WidgetDef {
  id: string;
  title: string;
  blurb: string;
  anchor: string; // "" keeps the widget out of the page until a :::widget places it
  Component: ComponentType<WidgetProps>;
  // Optional title for a placed instance, from its :::widget presets (for
  // example an instance locked to one tab). Falls back to `title`.
  slotTitle?: (params: Record<string, string>) => string | undefined;
}

// Guarded import: the glob simply matches nothing while src/widgets/index.ts
// does not exist, so the build passes with or without the widget package.
const mods = import.meta.glob('../widgets/index.{ts,tsx}', { eager: true }) as Record<string, any>;

export const WIDGETS: WidgetDef[] = Object.values(mods)
  .flatMap((m) => (m && Array.isArray(m.WIDGETS) ? m.WIDGETS : []))
  .filter((w: any) => w && typeof w.id === 'string' && w.Component);

const WIDGET_BY_ID = new Map(WIDGETS.map((w) => [w.id, w]));

// Live instance titles (src/widgets/titles.ts): a widget whose title follows
// what it is showing publishes it under its DOM id. Without the package the
// hook is a constant stub, so the hook order never changes.
const noTitle = (_domId: string): string | null => null;
const useLiveTitle: (domId: string) => string | null =
  Object.values(mods)
    .map((m) => (m && typeof m.useInstanceTitle === 'function' ? m.useInstanceTitle : null))
    .find(Boolean) || noTitle;

// heading id -> widgets shown at the end of that chapter intro or section.
// A widget that the content places with :::widget is shown only there, so it
// never appears here or in the Playground.
export const WIDGETS_AT: Record<string, WidgetDef[]> = {};
export const WIDGETS_UNPLACED: WidgetDef[] = [];

for (const w of WIDGETS) {
  if (PLACED_WIDGETS.has(w.id)) continue;
  const needle = String(w.anchor || '').trim().toLowerCase();
  if (!needle) continue;
  let home: string | null = null;
  outer: for (const ch of DOC.chapters) {
    if (ch.title.toLowerCase().includes(needle)) {
      home = ch.id;
      break;
    }
    for (const s of ch.sections) {
      if (s.title.toLowerCase().includes(needle)) {
        home = s.id;
        break outer;
      }
    }
  }
  if (home) (WIDGETS_AT[home] ||= []).push(w);
  else WIDGETS_UNPLACED.push(w);
}

// Widgets that appear somewhere in the page (by heading, in the Playground, or
// through a :::widget block), for lists such as the sidebar's Playground.
export const WIDGETS_SHOWN: WidgetDef[] = WIDGETS.filter(
  (w) => String(w.anchor || '').trim() !== '' || PLACED_WIDGETS.has(w.id),
);

// DOM id of the instance a list entry should jump to: the first placed slot
// when the content places the widget, else the heading based panel.
export const widgetDomId = (w: WidgetDef): string => {
  const slot = WIDGET_SLOTS.find((s) => s.widget === w.id);
  return slot ? slot.domId : `widget-${w.id}`;
};

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return <p className="tryit-error">This simulator could not start. The notes are not affected.</p>;
    }
    return this.props.children;
  }
}

// Mounts one widget with its preset channel: the initial preset of the instance
// with any preset sent by a "#try:" link laid over it.
function Instance({ w, domId, initial }: { w: WidgetDef; domId: string; initial: WidgetPreset }) {
  setAuthoredPreset(domId, initial); // the key its saved inputs are kept under (lib/widgetMemory.ts)
  const { preset, seq } = usePreset(domId, initial);
  return (
    <Boundary>
      <w.Component preset={preset} seq={seq} domId={domId} />
    </Boundary>
  );
}

const NO_PRESET: WidgetPreset = {};

export function WidgetPanels({ at, list }: { at?: string; list?: WidgetDef[] }) {
  const items = list || (at ? WIDGETS_AT[at] : undefined);
  if (!items || !items.length) return null;
  return (
    <>
      {items.map((w) => {
        const domId = `widget-${w.id}`;
        return (
          <section key={w.id} id={domId} className="tryit" aria-label={`Try it: ${w.title}`}>
            <header className="tryit-head">
              <p className="tryit-kicker">Try it</p>
              <h4 className="tryit-title">{w.title}</h4>
              {w.blurb && <p className="tryit-blurb">{w.blurb}</p>}
              <ResetExample domId={domId} />
            </header>
            <div className="tryit-body">
              <Instance w={w} domId={domId} initial={NO_PRESET} />
            </div>
          </section>
        );
      })}
    </>
  );
}

// "Reset example" in an instance's header, while its inputs differ from the
// example it shows (lib/widgetMemory.ts, UX round 3 item E). After a reload
// it also says that the last inputs are back.
function ResetExample({ domId }: { domId: string }) {
  const memo = useWidgetMemo(domId);
  if (!memo) return null;
  return (
    <p className="tryit-memo">
      {memo === 'restored' && <span className="tryit-memo-text">Your last inputs are back.</span>}
      <button type="button" className="tryit-reset" onClick={() => resetWidget(domId)}>
        Reset example
      </button>
    </p>
  );
}

// Presets that narrow an instance (to some algorithms or to one tab). The
// generic blurb names everything the widget can do, so it is hidden for them.
const LOCKING_KEYS = ['algos', 'tab'];

function tryHref(widget: string, params: Record<string, string>): string {
  const q = Object.entries(params)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  return `try:${widget}${q ? `?${q}` : ''}`;
}

const warned = new Set<string>();

// One placed instance of a widget (a :::widget block). Nested renders (peek,
// Revise, previews) must not mount a second instance with the same DOM id, so
// they get a chip that opens the instance in the notes instead.
export function WidgetSlot({ b, nested }: { b: Extract<Block, { t: 'widget' }>; nested?: boolean }): ReactNode {
  const w = WIDGET_BY_ID.get(b.widget);
  const domId = b.domId || `widget-${b.widget}`;
  const params = b.params || {};

  if (nested) {
    if (!w) return null;
    return (
      <p className="w-slot-chip">
        <a
          className="xref xref-try"
          href={`#${domId}`}
          data-xref={tryHref(b.widget, params)}
          data-kind="try"
          data-slot={domId}
        >
          Open the simulator in the notes
        </a>
      </p>
    );
  }

  if (!w) {
    if (!warned.has(b.widget)) {
      warned.add(b.widget);
      console.warn(`[widgets] unknown widget "${b.widget}" in a :::widget block`);
    }
    return null;
  }

  return <PlacedSlot w={w} domId={domId} params={params} note={b.note} />;
}

// The header of a placed instance: the kicker "Try it", the title, then the
// :::widget note as plain muted text. The title follows what the instance is
// showing when the widget publishes one (page replacement), else it comes
// from the instance's presets.
function PlacedSlot({
  w,
  domId,
  params,
  note,
}: {
  w: WidgetDef;
  domId: string;
  params: Record<string, string>;
  note: Block[] | undefined;
}) {
  const live = useLiveTitle(domId);
  const title = live || (w.slotTitle && w.slotTitle(params)) || w.title;
  const locked = LOCKING_KEYS.some((k) => k in params);
  const hasNote = Array.isArray(note) && note.length > 0;

  return (
    <section id={domId} className="tryit tryit-slot" aria-label={`Try it: ${title}`} data-widget={w.id}>
      <header className="tryit-head">
        <p className="tryit-kicker">Try it</p>
        <h4 className="tryit-title">{title}</h4>
        {hasNote ? (
          <div className="tryit-blurb w-try-note">
            <Blocks blocks={note!} nested />
          </div>
        ) : !locked && w.blurb ? (
          <p className="tryit-blurb">{w.blurb}</p>
        ) : null}
        <ResetExample domId={domId} />
      </header>
      <div className="tryit-body">
        <Instance w={w} domId={domId} initial={params} />
      </div>
    </section>
  );
}
