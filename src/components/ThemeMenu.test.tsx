import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { THEME_STORAGE_KEY } from '../lib/theme.ts';
import { strings } from '../strings.ts';
import { ThemeMenu } from './ThemeMenu.tsx';

const trigger = (): HTMLElement => screen.getByRole('button', { name: /^Theme:/ });

describe('ThemeMenu', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-theme');
    localStorage.clear();
  });

  it("starts on the creator's default and names it on the trigger", () => {
    // The example config ships `theme.mode: auto`, i.e. System.
    render(<ThemeMenu />);
    expect(trigger()).toHaveAccessibleName(strings.themeButtonLabel(strings.themeSystem));
    expect(trigger()).toHaveTextContent(strings.themeMenuLabel);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it("starts on the visitor's remembered pick", () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    render(<ThemeMenu />);
    expect(trigger()).toHaveAccessibleName(strings.themeButtonLabel(strings.themeDark));
  });

  it('offers System, Light and Dark, with the one in force checked', async () => {
    const user = userEvent.setup();
    render(<ThemeMenu />);
    await user.click(trigger());

    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    const items = screen.getAllByRole('menuitemradio');
    expect(items.map((item) => item.textContent)).toEqual([
      strings.themeSystem,
      strings.themeLight,
      strings.themeDark,
    ]);
    expect(screen.getByRole('menuitemradio', { name: strings.themeSystem })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    // Focus lands on the checked item.
    expect(items[0]).toHaveFocus();
  });

  it('applies, remembers and announces a pick, then closes back to the trigger', async () => {
    const user = userEvent.setup();
    render(<ThemeMenu />);
    await user.click(trigger());
    await user.click(screen.getByRole('menuitemradio', { name: strings.themeDark }));

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger()).toHaveAccessibleName(strings.themeButtonLabel(strings.themeDark));
    expect(trigger()).toHaveFocus();

    // Back to System clears the pin so the OS decides again.
    await user.click(trigger());
    await user.click(screen.getByRole('menuitemradio', { name: strings.themeSystem }));
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system');
  });

  it('is fully keyboard-operable', async () => {
    const user = userEvent.setup();
    render(<ThemeMenu />);
    trigger().focus();

    await user.keyboard('{ArrowDown}');
    const items = screen.getAllByRole('menuitemradio');
    expect(items[0]).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(items[1]).toHaveFocus();
    await user.keyboard('{ArrowUp}{ArrowUp}'); // wraps to the end
    expect(items[2]).toHaveFocus();
    await user.keyboard('{Home}');
    expect(items[0]).toHaveFocus();
    await user.keyboard('{End}');
    expect(items[2]).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    expect(document.documentElement.dataset.theme).toBeUndefined();

    // Enter opens; Enter on an item picks it.
    await user.keyboard('{Enter}{ArrowDown}{Enter}');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('closes on Tab and on a click outside', async () => {
    const user = userEvent.setup();
    render(
      <>
        <ThemeMenu />
        <button type="button">elsewhere</button>
      </>,
    );

    await user.click(trigger());
    await user.keyboard('{Tab}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    await user.click(trigger());
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'elsewhere' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    // Clicking the trigger again toggles it shut.
    await user.click(trigger());
    await user.click(trigger());
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
