export interface FigureSize {
  w: number;
  h: number;
}

/** The SVG dimensions used by the inline figure, in points. */
export function svgFigureSize(src: string): FigureSize | null {
  const tag = /<svg\b[^>]*>/.exec(src)?.[0] || '';
  let w = parseFloat(/\swidth="([\d.]+)/.exec(tag)?.[1] || '0');
  let h = parseFloat(/\sheight="([\d.]+)/.exec(tag)?.[1] || '0');
  const vb = /viewBox="([^"]+)"/.exec(tag)?.[1].split(/[\s,]+/).map(Number);
  if ((!w || !h) && vb && vb.length === 4) {
    w = vb[2];
    h = vb[3];
  }
  return w > 0 || h > 0 ? { w: w || 480, h: h || 300 } : null;
}

/** Nominal size for an SVG-free graph, using the aspect from its spec. */
export function graphFigureSize(src: string): FigureSize {
  const aspect = /"aspect"\s*:\s*"(\w+)"/.exec(src)?.[1];
  return aspect === 'wide' ? { w: 480, h: 270 } : aspect === 'square' ? { w: 400, h: 400 } : { w: 480, h: 320 };
}

// The screen layout draws SVGs at up to two pixels per point. Use a
// representative desktop art column for wide figures, without measuring
// and laying out every figure when the page opens.
const PIN_ART_WIDTH = 600;
export function estimatePinFigureHeight(size: FigureSize | null): number | undefined {
  return size ? size.h * Math.min(2, PIN_ART_WIDTH / size.w) : undefined;
}
