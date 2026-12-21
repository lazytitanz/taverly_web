import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark' | 'midnight';
export const THEMES: { id: Theme; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'midnight', label: 'Midnight' },
];

const KEY = 'taverly.theme';
const CHROME: Record<Theme, string> = { light: '#F3F3F3', dark: '#181818', midnight: '#040404' };

function current(): Theme {
  if (typeof document === 'undefined') return 'dark';
  const value = document.documentElement.dataset.theme;
  return value === 'light' || value === 'midnight' ? value : 'dark';
}

/** Mirrors the inline script in index.html: data-theme on <html>, color-scheme and the browser chrome colour. */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(current);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme === 'light' ? 'light' : 'dark';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', CHROME[theme]);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* Private mode: the choice lasts for this visit only. */
    }
  }, []);

  return { theme, setTheme };
}
