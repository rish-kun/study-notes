// Token sets of every notes theme: the four that ship today (copied from
// web-app/src/styles.css) and the three proposed in ../SPEC.md. contrast.mjs
// reads this file; the SPEC's token tables are copied from here.

export const THEMES = {
  light: {
    kind: 'light', shipped: true,
    bg: '#fbfaf7', surface: '#ffffff', surface2: '#f3f1eb', text: '#1d1c1a', muted: '#5d5a53', border: '#e0dcd2',
    accent: '#1f5f8b', accentSoft: '#e5eef5', ok: '#2e7d4f', okSoft: '#e4f1e9', warn: '#b23b3b', warnSoft: '#f8e8e6',
    amber: '#b7791f', amberSoft: '#f8efdb', violet: '#5e4fa2', violetSoft: '#eeebf7', hit: '#d9eede', fault: '#f6d6d2',
    paper: '#fffefb', paperInk: '#1d1c1a', paperBorder: '#e0dcd2', mark: '#ffe08a', onAccent: '#ffffff', switchThumb: '#ffffff',
  },
  paper: {
    kind: 'light', shipped: true,
    bg: '#f4ecd8', surface: '#f9f3e3', surface2: '#ece2c9', text: '#3a2e21', muted: '#6b5c48', border: '#dccfb0',
    accent: '#1f5f8b', accentSoft: '#dfe5e4', ok: '#3d6b36', okSoft: '#e2e5c6', warn: '#a43a28', warnSoft: '#f2d8c8',
    amber: '#7f550b', amberSoft: '#f0dfb5', violet: '#66508d', violetSoft: '#ebe1d8', hit: '#dbe3c1', fault: '#efcdbb',
    paper: '#fbf6e8', paperInk: '#3a2e21', paperBorder: '#dccfb0', mark: '#f0cb63', onAccent: '#ffffff', switchThumb: '#fffaf0',
  },
  sepia: {
    kind: 'light',
    bg: '#e8dabb', surface: '#efe4ca', surface2: '#dccba6', text: '#2e2316', muted: '#594a36', border: '#c9b68f',
    accent: '#1a527a', accentSoft: '#d0d6cb', ok: '#2f5a29', okSoft: '#d3d8ae', warn: '#8f2f1f', warnSoft: '#e8c6ad',
    amber: '#6b4504', amberSoft: '#e5ce98', violet: '#57427d', violetSoft: '#ddcfc0', hit: '#cbd5a9', fault: '#e3bda2',
    paper: '#f3ead4', paperInk: '#2e2316', paperBorder: '#c9b68f', mark: '#e6bb45', onAccent: '#ffffff', switchThumb: '#fff8ea',
  },
  dark: {
    kind: 'dark', shipped: true,
    bg: '#15171a', surface: '#1c1f23', surface2: '#24282e', text: '#e9e6e0', muted: '#a5a199', border: '#32373e',
    accent: '#80b6dc', accentSoft: '#1b2e3c', ok: '#74c394', okSoft: '#182e21', warn: '#e58e88', warnSoft: '#381f1e',
    amber: '#dcaa58', amberSoft: '#332914', violet: '#ab9de3', violetSoft: '#27233c', hit: '#1f3c2a', fault: '#4c2623',
    paper: '#f3f0e9', paperInk: '#1d1c1a', paperBorder: '#3a3f46', mark: '#7a5c00', onAccent: '#0f171d', switchThumb: '#ffffff',
  },
  dusk: {
    kind: 'dark',
    bg: '#1e1a16', surface: '#26211c', surface2: '#302a24', text: '#dcd2c2', muted: '#a69a88', border: '#40382f',
    accent: '#93b7d1', accentSoft: '#25303a', ok: '#86bd8f', okSoft: '#202e20', warn: '#e39484', warnSoft: '#3b221d',
    amber: '#d9aa5e', amberSoft: '#362b15', violet: '#b5a5dd', violetSoft: '#2c2638', hit: '#263b25', fault: '#4b2721',
    paper: '#ece4d5', paperInk: '#1d1c1a', paperBorder: '#473e34', mark: '#6a4f08', onAccent: '#12181d', switchThumb: '#efe7d8',
  },
  night: {
    kind: 'dark', shipped: true,
    bg: '#0b0b0c', surface: '#131416', surface2: '#1b1c1f', text: '#d8d5ce', muted: '#918d85', border: '#303338',
    accent: '#79abd2', accentSoft: '#11212e', ok: '#6ab489', okSoft: '#10231a', warn: '#dc847e', warnSoft: '#2b1615',
    amber: '#cf9f50', amberSoft: '#271e0e', violet: '#a194d8', violetSoft: '#1e1b2e', hit: '#15301f', fault: '#3b1d1b',
    paper: '#e6e2d9', paperInk: '#1d1c1a', paperBorder: '#2c2f33', mark: '#5c4500', onAccent: '#0a1118', switchThumb: '#e6e3dc',
  },
  contrast: {
    kind: 'dark',
    bg: '#000000', surface: '#000000', surface2: '#1a1a1a', text: '#ffffff', muted: '#cfcfcf', border: '#7a7a7a',
    accent: '#8fd0ff', accentSoft: '#0b2a40', ok: '#7ee2a0', okSoft: '#062b15', warn: '#ffa198', warnSoft: '#3d100c',
    amber: '#ffc857', amberSoft: '#352500', violet: '#cbbcff', violetSoft: '#211845', hit: '#0e3a1e', fault: '#521612',
    paper: '#ffffff', paperInk: '#000000', paperBorder: '#7a7a7a', mark: '#6b5000', onAccent: '#000000', switchThumb: '#ffffff',
  },
};

export const ORDER = ['light', 'paper', 'sepia', 'dark', 'dusk', 'night', 'contrast'];
