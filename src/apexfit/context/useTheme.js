import { useContext } from 'react';
import { ThemeCtx } from './themeContextStore.js';

export function useTheme() {
  return useContext(ThemeCtx);
}
