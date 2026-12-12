// The reference M2 behind the interface the sheet scripts use.
import { M2, createDarkener2, regionMap, classColours } from './m2.mjs';
import { keepMask } from '../../../web-app/src/lib/slideDark.ts';
export function makeM2(palette, opts = {}) {
  const { palette: _p, ...o } = opts;
  const C = { ...M2, ...o, night: { ...M2.night, ...(o.night ?? {}) } };
  const d = createDarkener2(palette, C);
  const cc = classColours(palette, C);
  return {
    C,
    pass(src, dst, w, h, plan, dbg) {
      d(src, dst, w, h, plan);
      if (dbg && plan !== 'keep') {
        const m = plan && (plan.img?.length || plan.box?.length) ? keepMask(src, w, h, plan, 4) : null;
        const map = regionMap(src, w, h, m, C);
        dbg.phi = dbg.cls = map ? Uint8Array.from(map.cls) : new Uint8Array(w * h);
      }
    },
    outS: cc.stroke, outM: cc.band, outG: cc.ground, outL: cc.figure, polG: cc.polarity,
  };
}
