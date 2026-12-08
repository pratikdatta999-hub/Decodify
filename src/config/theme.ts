import type { Theme, ThemeName } from '@/types';

/**
 * Visual themes. A level picks one with `"theme": "cave"`.
 *
 * Colours are plain numbers so you can pass them straight to Phaser.
 * Add a theme here and it is instantly usable in any level JSON.
 */
export const THEMES: Record<ThemeName, Theme> = {
  meadow: {
    sky: 0x7dc4e8,
    hillFar: 0x9fd39a,
    hillNear: 0x6fb56a,
    cloud: 0xf6fbff,
    accent: 0x3f8f4a,
  },
  cave: {
    sky: 0x151626,
    hillFar: 0x24263f,
    hillNear: 0x323554,
    cloud: 0x4b4e73,
    accent: 0x8f7bd8,
    dark: true,
  },
  dusk: {
    sky: 0x3b2b57,
    hillFar: 0x5b3f74,
    hillNear: 0x7c4f7e,
    cloud: 0xf0b8a8,
    accent: 0xe38f5c,
  },
  night: {
    sky: 0x0e172c,
    hillFar: 0x1a2847,
    hillNear: 0x263a60,
    cloud: 0x8fa8d8,
    accent: 0x7ef2d0,
    dark: true,
  },
  cyber: {
    sky: 0x090f1a,
    hillFar: 0x122238,
    hillNear: 0x18304d,
    cloud: 0x2de2e6,
    accent: 0x00f5d4,
    dark: true,
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}
