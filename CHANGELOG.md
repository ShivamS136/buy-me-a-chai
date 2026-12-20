# Changelog

What changed in each release of buy-me-a-chai, written for creators running their own page. Every release is also on [GitHub Releases](https://github.com/ShivamS136/buy-me-a-chai/releases).

To get a release, run **Update from template** from your repo's Actions tab ([SETUP.md](docs/SETUP.md#keeping-up-with-the-template-optional)). Versions follow [semver](https://semver.org): a **major** bump means `chai.config.yaml` changed in a way you must act on, and its entry says exactly what to do.

**Workflow files need one extra step.** Template updates can never change files in `.github/workflows/`; GitHub doesn't let automation write there. So when a release changes one, its entry has a **Workflow file changed** box naming the file. Copy it across by hand using the two links the update gives you ([SETUP.md → Keeping up with the template](docs/SETUP.md#keeping-up-with-the-template-optional)), or set up [`TEMPLATE_PAT`](docs/SETUP.md#optional-let-updates-carry-workflow-files-too-template_pat) once so updates carry workflow files for you.

## [Unreleased]

## [1.1.4] — 2026-12-20

### Changed
- **New default chai tiers:** ☕ Cutting chai · ₹20, ☕🍪 Cutting chai + biscuit · ₹50, ☕🥟 Full chai + samosa · ₹100. They replace "Chai for me and you" and "2 chai + chips". If your `chai.config.yaml` lists its own `presets`, nothing changes for you; only pages that rely on the defaults see the new tiers.

## [1.1.3] — 2026-12-20

### Added
- **Showcase.** [SHOWCASE.md](SHOWCASE.md) lists live pages built from this template. To add yours, open a pull request on the template repo that adds one row with your page and, optionally, your repo. You can do it all in GitHub's web editor ([how](SHOWCASE.md#add-your-page)).

### Fixed
- **The footer's "Support Shivam Sharma" link works again.** Its default pointed to a page that doesn't exist; it now opens the template author's real support page. If you set `branding.maker.supportUrl` yourself, nothing changes for you.

## [1.1.2] — 2026-12-17

### Changed
- **A bigger favicon.** The browser-tab icon drops the beige circle behind the glass and is cropped tight, so the glass fills far more of the tab. On a dark browser tab its outline turns light so it stays visible.
- **A shorter glass in every icon.** The favicon, the header logo and the home-screen icon all use a slightly shorter glass. The header logo and home-screen icon keep their circle, now with the heart inside it. The social card is unchanged.
- **Setup guide:** the note that template updates can't include workflow files is now a highlighted box in SETUP.md instead of a bullet that was easy to miss.

> **Updating:** if you're already on 1.1.1's updater and never replaced `public/favicon.svg`, **Update from template** brings in the new favicon on its own. Still on an older updater? See 1.1.1 below first.

## [1.1.1] — 2026-12-17

### Fixed
- **Template updates now refresh `public/` files you never touched.** Before, the updater kept your whole `public/` folder exactly as it was, so the template's favicon and social card never reached existing pages. Now it goes file by file: files you replaced or added (your photo, your own card, your CNAME) are still kept, files you never changed are updated to the template's newest version, and a template file you deleted stays deleted. The update's pull request lists what it refreshed (ADR-051).

> [!IMPORTANT]
> **Workflow file changed: `.github/workflows/update-template.yml`.** This fix lives in the updater itself, and an update can't change its own workflow file, so it won't arrive on its own:
> 1. Copy the template's [`update-template.yml`](https://github.com/ShivamS136/buy-me-a-chai/blob/main/.github/workflows/update-template.yml) over yours, following [SETUP.md → Keeping up with the template](docs/SETUP.md#keeping-up-with-the-template-optional). The update run lists it with a link to the template's version and one to the right editor in your repo. Or set up [`TEMPLATE_PAT`](docs/SETUP.md#optional-let-updates-carry-workflow-files-too-template_pat) and skip this step for good.
> 2. Run **Update from template** again. That run also brings in v1.1.0's new favicon and social card.

### Added
- This changelog.

## [1.1.0] — 2026-12-17

### Added
- **Theme menu in the header.** Visitors pick **System / Light / Dark**. Their choice is remembered in their browser and applied before the page draws, so the wrong theme never flashes. Nothing is sent anywhere (ADR-049).
- **The chai glass is the brand.** The cutting-chai glass with its heart of steam, from the social card, is now the header logo (it follows the theme), the favicon, and a new home-screen icon (`public/apple-touch-icon.png`).

### Changed
- **`theme.mode` is now the default, not a lock.** First-time visitors still see the mode you set, but they can switch. `auto` behaves exactly as before.
- **Pay directly is a real button.** It's styled like Copy UPI ID and Save QR, with a small **experimental** tag on its corner. The caveat underneath is unchanged, and it's still mobile-only (ADR-050).
- **Cleaner header:** the "Buy Me A *Chai*" two-colour wordmark, a divider before the "Create your support page" button, and tighter spacing on small phones.

### Fixed
- **Social card glass:** `og.png`'s glass now has a visible base, and its lines no longer cross.

> **Updating from 1.0.0:** existing pages keep their old `public/favicon.svg` and `public/og.png` until you have [1.1.1]'s updater fix. Until then, copy the two files from the template's [`public/`](https://github.com/ShivamS136/buy-me-a-chai/tree/main/public) folder by hand. Skip this if you made your own.

## [1.0.0] — 2026-08-07

First public release: a zero-commission, self-hosted UPI donation page. Fork the template, edit `chai.config.yaml`, and deploy to GitHub Pages or Vercel for free. Donors pay you directly via UPI.

### Added
- **Config-driven page** from `chai.config.yaml`, validated at build time (P0.1).
- **Live UPI QR**, regenerated on every amount or note change and downloadable as a PNG (P0.5).
- **Pay zone** with QR, Copy UPI ID and a `upi://` deeplink (P0.5–P0.7).
- **Static export** that works on a GitHub Pages subpath and on Vercel (P0.8–P0.9).
- **Optional analytics**, off by default with zero network calls when disabled, plus a PostHog adapter (P0.11).
- **One-click template updates** for creators who have already deployed.

UPI QR path confirmed on GPay and PhonePe on real devices.

[Unreleased]: https://github.com/ShivamS136/buy-me-a-chai/compare/v1.1.4...HEAD
[1.1.4]: https://github.com/ShivamS136/buy-me-a-chai/compare/v1.1.3...v1.1.4
[1.1.3]: https://github.com/ShivamS136/buy-me-a-chai/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/ShivamS136/buy-me-a-chai/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/ShivamS136/buy-me-a-chai/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/ShivamS136/buy-me-a-chai/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/ShivamS136/buy-me-a-chai/releases/tag/v1.0.0
