// The widget registry: the packs named in config.widgetPacks (project.config.ts),
// supplied by the virtual module that vite.config.js builds. A pack that the
// config does not name is never imported, so its widgets are not in the page,
// the search index or the bundle.
import "./widgets.css";
import { PACK_WIDGETS } from "virtual:notes-widget-packs";
import type { WidgetDef } from "./packs/types";

export type { WidgetDef } from "./packs/types";
export { useInstanceTitle } from "./titles";

export const WIDGETS: WidgetDef[] = PACK_WIDGETS;
