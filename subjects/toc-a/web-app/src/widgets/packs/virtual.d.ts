// Made by vite.config.js from config.widgetPacks: the WIDGETS arrays of the
// active packs, concatenated in config order. Packs not named are never imported.
declare module "virtual:notes-widget-packs" {
  import type { WidgetDef } from "./types";
  export const PACK_WIDGETS: WidgetDef[];
  export const PACK_NAMES: string[];
}
