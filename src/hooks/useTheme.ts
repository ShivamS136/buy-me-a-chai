import { useCallback, useState } from 'react';
import { config } from '../config/config.ts';
import { applyChoice, currentChoice, storeChoice, type ThemeChoice } from '../lib/theme.ts';

/**
 * The visitor's theme choice (ADR-049): starts from what is already in force — their
 * remembered pick, else the creator's `theme.mode` — and on change applies it to
 * `<html>` and remembers it. Purely local: nothing leaves the browser.
 */
export function useTheme(): readonly [ThemeChoice, (choice: ThemeChoice) => void] {
  const [choice, setChoiceState] = useState<ThemeChoice>(() => currentChoice(config.theme.mode));

  const setChoice = useCallback((next: ThemeChoice): void => {
    applyChoice(next);
    storeChoice(next);
    setChoiceState(next);
  }, []);

  return [choice, setChoice] as const;
}
