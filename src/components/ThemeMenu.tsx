import { Check, ChevronDown, type LucideIcon, Monitor, Moon, Sun, SunMoon } from 'lucide-react';
import {
  type JSX,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { useTheme } from '../hooks/useTheme.ts';
import { THEME_CHOICES, type ThemeChoice } from '../lib/theme.ts';
import { strings } from '../strings.ts';

const OPTIONS: Readonly<
  Record<ThemeChoice, { readonly label: string; readonly Icon: LucideIcon }>
> = {
  system: { label: strings.themeSystem, Icon: Monitor },
  light: { label: strings.themeLight, Icon: Sun },
  dark: { label: strings.themeDark, Icon: Moon },
};

/**
 * The masthead's theme picker (ADR-049): System / Light / Dark.
 *
 * WAI-ARIA menu-button pattern with radio items, so a screen reader hears both the
 * options and which one is in force. The trigger always shows the same sun-and-moon
 * glyph (it names the control, not the state) and carries the choice in its name ("Theme: Dark", which starts with the visible "Theme" text,
 * so voice control users can say what they see). Visually it is icon, label and a small
 * caret — not a round button, so it reads as a quiet control beside the CTA — and
 * the open panel carries an arrow pointing back up at it. Keyboard: Enter/Space/↓/↑ open onto an item,
 * ↑/↓/Home/End move, Enter/Space pick, Escape closes back to the trigger, Tab closes
 * and moves on. A click outside closes it too.
 */
export function ThemeMenu(): JSX.Element {
  const [choice, setChoice] = useTheme();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const focusItem = useCallback((index: number): void => {
    const count = THEME_CHOICES.length;
    itemRefs.current[((index % count) + count) % count]?.focus();
  }, []);

  const close = useCallback((returnFocus: boolean): void => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  // Focus lands on the item in force when the menu opens (pending: set by the opener).
  const pendingFocus = useRef<number | null>(null);
  useEffect(() => {
    if (open && pendingFocus.current !== null) {
      focusItem(pendingFocus.current);
      pendingFocus.current = null;
    }
  }, [open, focusItem]);

  // A pointer press anywhere outside the menu dismisses it.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent): void => {
      if (!rootRef.current?.contains(event.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, close]);

  const openAt = (index: number): void => {
    pendingFocus.current = index;
    setOpen(true);
  };

  const checkedIndex = THEME_CHOICES.indexOf(choice);

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openAt(checkedIndex);
    }
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const current = itemRefs.current.indexOf(document.activeElement as HTMLButtonElement);
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusItem(current + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusItem(current - 1);
        break;
      case 'Home':
        event.preventDefault();
        focusItem(0);
        break;
      case 'End':
        event.preventDefault();
        focusItem(THEME_CHOICES.length - 1);
        break;
      case 'Escape':
        event.preventDefault();
        close(true);
        break;
      case 'Tab':
        close(false);
        break;
      default:
        break;
    }
  };

  const pick = (next: ThemeChoice): void => {
    setChoice(next);
    close(true);
  };

  const currentLabel = OPTIONS[choice].label;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={strings.themeButtonLabel(currentLabel)}
        onClick={() => (open ? close(false) : openAt(checkedIndex))}
        onKeyDown={onTriggerKeyDown}
        className="inline-flex h-10 items-center gap-1.5 px-2 text-[14px] font-semibold text-chai-ink transition-colors hover:text-chai-accent-strong"
      >
        <SunMoon aria-hidden="true" className="h-[18px] w-[18px]" />
        {/* Below 360px (the smallest phones) the word would push the wordmark onto
            two lines, so only there the glyph stands alone; the name still says it. */}
        <span className="hidden min-[360px]:inline">{strings.themeMenuLabel}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={strings.themeMenuLabel}
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 top-full z-20 mt-2.5 min-w-40 rounded-xl border border-chai-line bg-chai-surface p-1 shadow-lg"
        >
          {/* The pointer: a rotated square sharing the panel's surface and border,
              aimed at the caret. The caret is the trigger's last child (px-2 + 14px),
              so its centre sits 15px from the right edge whatever the label's width;
              the 12px square's centre lands there at right: 9px. */}
          <span
            aria-hidden="true"
            className="absolute -top-1.5 right-2.25 h-3 w-3 rotate-45 border-l border-t border-chai-line bg-chai-surface"
          />
          {THEME_CHOICES.map((option, index) => {
            const { Icon, label } = OPTIONS[option];
            const checked = option === choice;
            return (
              <button
                key={option}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                tabIndex={-1}
                onClick={() => pick(option)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[14px] text-chai-ink transition-colors hover:bg-chai-accent-soft focus-visible:bg-chai-accent-soft ${checked ? 'font-semibold' : ''}`}
              >
                <Icon aria-hidden="true" className="h-4 w-4 text-chai-muted" />
                <span className="flex-1">{label}</span>
                {checked && <Check aria-hidden="true" className="h-4 w-4 text-chai-accent" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
