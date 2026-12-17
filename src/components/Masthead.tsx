import { Globe } from 'lucide-react';
import type { JSX } from 'react';
import { config } from '../config/config.ts';
import { withReferral } from '../lib/referral.ts';
import { resolveSocial } from '../lib/social.ts';
import { strings } from '../strings.ts';
import { ChaiMark } from './ChaiMark.tsx';
import { ThemeMenu } from './ThemeMenu.tsx';

const { project } = config.branding;

/**
 * The masthead (ADR-026): the project's locked brand bar, identical on every fork.
 *
 * It is the page's banner landmark, and it frames the creator's content as "made
 * with buy me a chai". Deliberately *not* an <h1> — the creator's name downstream is
 * the page's single heading, so this wordmark is plain text (a logotype).
 *
 * The right side carries one CTA — "Create your support page" — pointing at GitHub's
 * use-this-template flow rather than the bare repo: a visitor who likes this page is
 * one click from having their own. It is referral-tagged, so it doubles as the signal
 * that measures clone-driven traffic (ADR-027). The maker's support link lives only in
 * the footer, so the masthead stays a clean brand bar. The inner width tracks the page
 * shell so the wordmark lines up with the profile column.
 *
 * The theme menu (ADR-049) sits just *before* the CTA: a utility control, so it
 * yields the far edge — the strongest spot in the bar — to the one link that converts.
 */

/** The repo's brand glyph (GitHub, GitLab, …), or a globe if the host is unmapped. */
const repoGlyph = (): JSX.Element => {
  const resolved = resolveSocial(project.repoUrl);
  if (resolved.kind === 'brand' && resolved.brand !== null) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[18px] w-[18px]">
        <path d={resolved.brand.path} />
      </svg>
    );
  }
  return <Globe aria-hidden="true" className="h-[18px] w-[18px]" />;
};

export function Masthead(): JSX.Element {
  return (
    <header className="border-b border-chai-line">
      {/* Two variants of one CTA. "Create your support page" is a full phrase that
          cannot share a narrow row with the wordmark, so below `lg` it collapses to
          the bare glyph. Exactly one is ever displayed, so only one reaches the
          accessibility tree — the other is `display:none`. */}
      <div className="mx-auto flex w-full max-w-[480px] gap-3 px-4 py-3 items-center justify-between lg:max-w-[1040px]">
        {/* "Chai" uses accent-strong, not accent: at this size the wordmark is
            normal text, and the plain accent only clears AA for large text (ADR-018). */}
        <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[16px] font-semibold tracking-[-0.01em] text-chai-ink">
          <ChaiMark className="h-10 w-10 shrink-0 text-chai-ink" />
          <span>
            {strings.brandNameLead}{' '}
            <span className="text-chai-accent-strong">{strings.brandNameAccent}</span>
          </span>
        </span>

        {/* Setting, then a hairline, then the CTA: the divider keeps the theme menu
            reading as a control rather than a second call to action. */}
        <div className="-mr-2 flex items-center gap-1 lg:mr-0 lg:gap-3">
          <ThemeMenu />
          <span aria-hidden="true" className="h-5 w-px bg-chai-line" />
          <a
            href={withReferral(project.templateUrl, 'masthead', project.name)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={strings.externalLink(strings.createYourPage)}
            className="hidden lg:inline-flex h-10 items-center gap-2 rounded-full border border-chai-line px-4 text-[14px] font-semibold text-chai-ink transition-colors hover:border-chai-accent hover:text-chai-accent-strong"
          >
            {repoGlyph()}
            {strings.createYourPage}
          </a>
          <a
            href={withReferral(project.templateUrl, 'masthead', project.name)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={strings.externalLink(strings.createYourPage)}
            className="inline-flex lg:hidden h-10 items-center px-2 text-chai-ink transition-colors hover:text-chai-accent-strong"
          >
            {repoGlyph()}
          </a>
        </div>
      </div>
    </header>
  );
}
