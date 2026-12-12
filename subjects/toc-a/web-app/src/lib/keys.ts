// How keys are named in hints (tooltips, toasts, the shortcut sheet, the
// slides window's key list). No imports, so any module can use it.
//
// Vimium and similar extensions take plain single keys (f, o, L, [[, ]] and
// more), so every slides hint names the Option form first: the Option glyph
// on a Mac (⌥O, ⌥⇧L), Alt+ elsewhere (Alt+O, Alt+Shift+L). The plain key
// follows as the alternative.

export const IS_MAC =
  typeof navigator !== 'undefined' &&
  /mac|iphone|ipad/i.test(
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.platform || '',
  );
export const MOD_ALT = IS_MAC ? 'Option' : 'Alt';
export const MOD_CMD = IS_MAC ? 'Cmd' : 'Ctrl';

/** The Option (Mac) or Alt form of a key: altKey('O') is "⌥O" or "Alt+O"; altKey('L', true) is "⌥⇧L" or "Alt+Shift+L". */
export function altKey(k: string, shift = false): string {
  return IS_MAC ? `⌥${shift ? '⇧' : ''}${k}` : `Alt+${shift ? 'Shift+' : ''}${k}`;
}

// The character of a plain key press, lower case (lib/shortcuts.ts):
// event.key when it is one character (every layout gives its own characters
// there), else the US position of event.code, else a position name carried in
// event.key ("KeyH", "BracketRight"), else the legacy keyCode of a letter.
// Some synthesized or remapped events carry "Unidentified", "Dead" or a
// position name instead of the character (UX round 3: the plain ] in Helium;
// QA1 of the section pins: the plain h and l). The Option forms match on
// event.code and never had this problem.
const CODE_CHAR: Record<string, string> = { BracketRight: ']', BracketLeft: '[', Period: '.', Slash: '/' };
export function plainChar(e: { key?: string; code?: string; keyCode?: number }): string {
  const key = e.key || '';
  if (key.length === 1) return key.toLowerCase();
  for (const name of [e.code || '', key]) {
    if (CODE_CHAR[name]) return CODE_CHAR[name];
    const m = /^Key([A-Z])$/.exec(name);
    if (m) return m[1].toLowerCase();
  }
  const kc = e.keyCode || 0;
  return !e.code && kc >= 65 && kc <= 90 ? String.fromCharCode(kc + 32) : '';
}

/** "⌥O or o": the Option form first, then the plain key. */
export function keyHint(plain: string, shift = false): string {
  const k = plain.length === 1 ? plain.toUpperCase() : plain;
  return `${altKey(k, shift)} or ${shift ? `Shift+${k}` : plain}`;
}
