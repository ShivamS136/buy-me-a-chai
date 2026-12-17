import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { contrastRatio, parseCssColor, type Rgb } from '../config/css-color.ts';
import {
  ACCENT_STYLE_ID,
  accentThemeCss,
  applyChoice,
  applyTheme,
  choiceFromMode,
  currentChoice,
  readStoredChoice,
  storeChoice,
  THEME_STORAGE_KEY,
} from './theme.ts';

const WHITE: Rgb = { r: 255, g: 255, b: 255, a: 1 };
const DARK_SURFACE: Rgb = { r: 0x24, g: 0x1b, b: 0x14, a: 1 };

/** Pulls a token's hex out of a specific selector block in the generated CSS. */
const tokenIn = (css: string, selector: RegExp, token: string): Rgb | null => {
  const block = selector.exec(css)?.[1];
  if (block === undefined) return null;
  const hex = new RegExp(`${token}:(#[0-9a-f]{6})`, 'i').exec(block)?.[1];
  if (hex === undefined) return null;
  const parsed = parseCssColor(hex);
  return parsed.kind === 'rgb' ? parsed.rgb : null;
};

const LIGHT_ROOT = /:root\{([^}]*)\}/;
const FORCED_DARK = /:root\[data-theme="dark"\]\{([^}]*)\}/;

describe('accentThemeCss', () => {
  it('returns null for the built-in accent, in any equivalent notation', () => {
    expect(accentThemeCss('#C4622D')).toBeNull();
    expect(accentThemeCss('#c4622d')).toBeNull();
    expect(accentThemeCss('rgb(196 98 45)')).toBeNull();
  });

  it('returns null for an unparseable accent (the build fails on it anyway)', () => {
    expect(accentThemeCss('definitely-not-a-color')).toBeNull();
  });

  it('emits light, auto-dark and forced-dark blocks for a custom accent', () => {
    const css = accentThemeCss('#2563eb') ?? '';
    expect(css).toContain(':root{');
    expect(css).toContain('@media (prefers-color-scheme:dark){:root:not([data-theme="light"])');
    expect(css).toContain(':root[data-theme="dark"]');
  });

  it('darkens -strong until white text clears AA on the light surface', () => {
    const css = accentThemeCss('#ff8800') ?? '';
    const strong = tokenIn(css, LIGHT_ROOT, '--chai-accent-strong');
    expect(strong).not.toBeNull();
    if (strong !== null) {
      expect(contrastRatio(strong, WHITE)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('lifts the accent until it clears AA on the dark surface', () => {
    // A deep blue is unreadable on the dark brew until lifted.
    const css = accentThemeCss('#1e3a8a') ?? '';
    const accent = tokenIn(css, FORCED_DARK, '--chai-accent');
    expect(accent).not.toBeNull();
    if (accent !== null) {
      expect(contrastRatio(accent, DARK_SURFACE)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('uses color-mix() for a modern color function it cannot parse to RGB', () => {
    const css = accentThemeCss('oklch(0.7 0.15 40)') ?? '';
    expect(css).toContain('color-mix(in oklab, oklch(0.7 0.15 40)');
  });
});

describe('applyTheme', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-theme');
    document.getElementById(ACCENT_STYLE_ID)?.remove();
    localStorage.clear();
  });

  it("lets the visitor's stored choice override the creator's mode", () => {
    storeChoice('light');
    applyTheme({ mode: 'dark', accent: '#C4622D' });
    expect(document.documentElement.dataset.theme).toBe('light');

    storeChoice('system');
    applyTheme({ mode: 'dark', accent: '#C4622D' });
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it('stamps data-theme for a forced mode', () => {
    applyTheme({ mode: 'dark', accent: '#C4622D' });
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('clears a previously forced data-theme when the mode is auto', () => {
    document.documentElement.dataset.theme = 'dark';
    applyTheme({ mode: 'auto', accent: '#C4622D' });
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it('injects an accent stylesheet for a custom accent and removes it for the default', () => {
    applyTheme({ mode: 'auto', accent: '#2563eb' });
    const style = document.getElementById(ACCENT_STYLE_ID);
    expect(style).not.toBeNull();
    expect(style?.textContent ?? '').toContain('--chai-accent:');

    applyTheme({ mode: 'auto', accent: '#C4622D' });
    expect(document.getElementById(ACCENT_STYLE_ID)).toBeNull();
  });
});

describe('visitor theme choice', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-theme');
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("maps the creator's mode to a menu choice", () => {
    expect(choiceFromMode('auto')).toBe('system');
    expect(choiceFromMode('light')).toBe('light');
    expect(choiceFromMode('dark')).toBe('dark');
  });

  it("falls back to the creator's mode until the visitor picks", () => {
    expect(readStoredChoice()).toBeNull();
    expect(currentChoice('dark')).toBe('dark');
    storeChoice('system');
    expect(currentChoice('dark')).toBe('system');
  });

  it('ignores a stored value that is not a choice', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'sepia');
    expect(readStoredChoice()).toBeNull();
    expect(currentChoice('auto')).toBe('system');
  });

  it('treats unavailable storage as "no choice", and survives failing writes', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(readStoredChoice()).toBeNull();
    expect(() => storeChoice('dark')).not.toThrow();
  });

  it('stamps light/dark and clears for system', () => {
    applyChoice('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    applyChoice('system');
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it("keeps index.html's pre-paint script on the same storage key", () => {
    // The inline script cannot import the constant, so a rename would silently
    // bring the flash back. This is what holds the two in step.
    const html = readFileSync('index.html', 'utf8');
    expect(html).toContain(`localStorage.getItem('${THEME_STORAGE_KEY}')`);
  });
});
