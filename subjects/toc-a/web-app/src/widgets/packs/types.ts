import type { ComponentType } from "react";
import type { WidgetProps } from "../../lib/widgetBus";

// One "Try it" widget of a pack (src/widgets/packs/<pack>.ts).
export interface WidgetDef {
  id: string;
  title: string;
  blurb: string;
  /** Case-insensitive substring of a "#" or "##" heading in the content. "" keeps the widget out of the page until a :::widget places it. */
  anchor: string;
  Component: ComponentType<WidgetProps>;
  /** Optional title for a placed instance, from its :::widget presets. Falls back to `title`. */
  slotTitle?: (params: Record<string, string>) => string | undefined;
}

/** The optional `slotTitle` export of a widget component module. */
export type SlotTitle = ((params: Record<string, string>) => string | undefined) | undefined;
