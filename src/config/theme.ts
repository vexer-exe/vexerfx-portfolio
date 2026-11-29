export interface ThemeState {
  ink: string;
  primary: string;
  light: string;
  background: string;
}

export interface ThemePreset extends ThemeState {
  name: string;
}

export const DEFAULT_THEME: ThemeState = {
  ink: '#0a1a3d',
  primary: '#3664ae',
  light: '#9bc1ff',
  background: '#ffffff',
};

export const THEME_PRESETS: ThemePreset[] = [
  {
    name: 'Reference Blue',
    ink: '#0a1a3d',
    primary: '#3664ae',
    light: '#9bc1ff',
    background: '#ffffff',
  },
  {
    name: 'Violet',
    ink: '#1e103c',
    primary: '#6d28d9',
    light: '#c4b5fd',
    background: '#ffffff',
  },
  {
    name: 'Emerald',
    ink: '#062c22',
    primary: '#059669',
    light: '#6ee7b7',
    background: '#ffffff',
  },
  {
    name: 'Monochrome Black',
    ink: '#111111',
    primary: '#404040',
    light: '#d4d4d4',
    background: '#ffffff',
  },
  {
    name: 'Crimson',
    ink: '#350a0a',
    primary: '#dc2626',
    light: '#fca5a5',
    background: '#ffffff',
  },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [10, 26, 61];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function applyThemeState(theme: ThemeState) {
  const root = document.documentElement;
  const [ir, ig, ib] = hexToRgb(theme.ink);
  const [pr, pg, pb] = hexToRgb(theme.primary);
  const [lr, lg, lb] = hexToRgb(theme.light);
  const [br, bg, bb] = hexToRgb(theme.background);

  root.style.setProperty('--fs-ink', theme.ink);
  root.style.setProperty('--fs-ink-2', theme.primary);
  root.style.setProperty('--fs-ink-rgb', `${ir}, ${ig}, ${ib}`);

  root.style.setProperty('--fs-blue', theme.primary);
  root.style.setProperty('--fs-blue-rgb', `${pr}, ${pg}, ${pb}`);

  root.style.setProperty('--fs-sky', theme.light);
  root.style.setProperty('--fs-sky-rgb', `${lr}, ${lg}, ${lb}`);

  root.style.setProperty('--fs-bg', theme.background);
  root.style.setProperty('--fs-bg-rgb', `${br}, ${bg}, ${bb}`);
}
