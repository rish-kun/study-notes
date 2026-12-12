import type { ReactNode } from 'react';

function Svg({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const IconMenu = () => (
  <Svg>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </Svg>
);
export const IconSearch = ({ size }: { size?: number }) => (
  <Svg size={size}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </Svg>
);
export const IconClose = () => (
  <Svg>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);
export const IconSun = () => (
  <Svg>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5" />
  </Svg>
);
export const IconMoon = () => (
  <Svg>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </Svg>
);
export const IconSystem = () => (
  <Svg>
    <rect x="3" y="4.5" width="18" height="12" rx="1.5" />
    <path d="M9 20h6M12 16.5V20" />
  </Svg>
);
export const IconCheck = ({ size }: { size?: number }) => (
  <Svg size={size}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
);
export const IconChevron = ({ size }: { size?: number }) => (
  <Svg size={size}>
    <path d="m9 6 6 6-6 6" />
  </Svg>
);
export const IconLeft = () => (
  <Svg size={22}>
    <path d="m15 5-7 7 7 7" />
  </Svg>
);
export const IconRight = () => (
  <Svg size={22}>
    <path d="m9 5 7 7-7 7" />
  </Svg>
);
export const IconUp = () => (
  <Svg>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </Svg>
);
export const IconExpand = () => (
  <Svg size={16}>
    <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
  </Svg>
);
export const IconLink = () => (
  <Svg size={16}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" />
  </Svg>
);
export const IconFocus = () => (
  <Svg>
    <path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4" />
  </Svg>
);
// Slides: a 4:3 frame with a title line and two bullet lines.
export const IconSlides = ({ size }: { size?: number }) => (
  <Svg size={size}>
    <rect x="3" y="5" width="18" height="13.5" rx="1.6" />
    <path d="M7 9.5h10M7 12.5h6.5M7 15h4.5" />
  </Svg>
);
// Open in a separate window: a frame with a second frame stepping out of it.
export const IconWindow = ({ size = 16 }: { size?: number }) => (
  <Svg size={size}>
    <rect x="3.5" y="8" width="12.5" height="10" rx="1.4" />
    <path d="M8 8V5.5A1.5 1.5 0 0 1 9.5 4h9A1.5 1.5 0 0 1 20 5.5v7a1.5 1.5 0 0 1-1.5 1.5H16" />
  </Svg>
);
export const IconPrev = ({ size = 16 }: { size?: number }) => (
  <Svg size={size}>
    <path d="m14.5 6-6 6 6 6" />
  </Svg>
);
export const IconNext = ({ size = 16 }: { size?: number }) => (
  <Svg size={size}>
    <path d="m9.5 6 6 6-6 6" />
  </Svg>
);
// Pin: a push pin; filled while the diagram is pinned.
export const IconPin = ({ size = 16, filled = false }: { size?: number; filled?: boolean }) => (
  <Svg size={size}>
    <path d="M9 3.5h6l-1 5.5 3.2 3.2V14H6.8v-1.8L10 9 9 3.5Z" fill={filled ? 'currentColor' : 'none'} />
    <path d="M12 14v6.5" />
  </Svg>
);
// Details: three lines of text.
export const IconNote = ({ size = 16 }: { size?: number }) => (
  <Svg size={size}>
    <path d="M5 7h14M5 12h14M5 17h9" />
  </Svg>
);
// Pin with a slash: unpin (one diagram, or all of them).
export const IconPinOff = ({ size = 16 }: { size?: number }) => (
  <Svg size={size}>
    <path d="M9 3.5h6l-1 5.5 3.2 3.2V14H6.8v-1.8L10 9 9 3.5Z" />
    <path d="M12 14v6.5M4 4l16 16" />
  </Svg>
);
// One or all pinned diagrams: three stacked frames.
export const IconStack = ({ size = 16 }: { size?: number }) => (
  <Svg size={size}>
    <rect x="4" y="3.5" width="16" height="5" rx="1.2" />
    <rect x="4" y="9.5" width="16" height="5" rx="1.2" />
    <rect x="4" y="15.5" width="16" height="5" rx="1.2" />
  </Svg>
);
// Go to source: an arrow into a page of text.
export const IconSource = ({ size = 16 }: { size?: number }) => (
  <Svg size={size}>
    <path d="M13 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V11" />
    <path d="M14 10l6-6M15.5 4H20v4.5M8.5 14h5M8.5 17h7" />
  </Svg>
);
// Fill height: a frame with arrows to its top and bottom edges.
export const IconFill = ({ size = 16 }: { size?: number }) => (
  <Svg size={size}>
    <path d="M4 3.5h16M4 20.5h16M12 6.5v11M9 9l3-2.5L15 9M9 15l3 2.5 3-2.5" />
  </Svg>
);
