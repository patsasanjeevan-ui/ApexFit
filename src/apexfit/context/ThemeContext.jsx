import { useState, useEffect } from 'react';
import { ThemeCtx } from './themeContextStore.js';

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('fw_theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('fw_theme', theme);
  }, [theme]);

  return (
    <ThemeCtx.Provider value={{ theme, toggle: () => setTheme(t => t === 'dark' ? 'light' : 'dark') }}>
      {children}
    </ThemeCtx.Provider>
  );
}
