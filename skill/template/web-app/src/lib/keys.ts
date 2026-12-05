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

/** "⌥O or o": the Option form first, then the plain key. */
export function keyHint(plain: string, shift = false): string {
  const k = plain.length === 1 ? plain.toUpperCase() : plain;
  return `${altKey(k, shift)} or ${shift ? `Shift+${k}` : plain}`;
}
