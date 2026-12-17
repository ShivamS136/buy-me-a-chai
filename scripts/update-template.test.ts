// @vitest-environment node
/**
 * The template-update merge, run for real (ADR-051).
 *
 * `update-template.yml` is the only path most creators have to new template
 * releases, and its `public/` rule is easy to get subtly wrong in either direction:
 * too protective and template files (favicon, social card) freeze at whatever
 * version a fork started with; too eager and a creator's own card is overwritten.
 *
 * So this extracts the exact shell block between the workflow's
 * `>>> merge-and-keep-yours` / `<<< merge-and-keep-yours` markers and runs it
 * against throwaway git repos: a template with history, and a fork made the way
 * "Use this template" makes one — a snapshot with NO shared history.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const WORKFLOW = resolve('.github/workflows/update-template.yml');

/** The marked block, de-indented out of the YAML `run: |` scalar. */
const mergeBlock = (): string => {
  const lines = readFileSync(WORKFLOW, 'utf8').split('\n');
  const start = lines.findIndex((l) => l.includes('# >>> merge-and-keep-yours'));
  const end = lines.findIndex((l) => l.includes('# <<< merge-and-keep-yours'));
  if (start < 0 || end <= start) throw new Error('merge-and-keep-yours markers not found');
  const body = lines.slice(start, end + 1);
  const indent = Math.min(
    ...body.filter((l) => l.trim() !== '').map((l) => l.length - l.trimStart().length),
  );
  return body.map((l) => l.slice(indent)).join('\n');
};

// Isolated from the developer's own git config (signing, hooks, default branch…).
const GIT_ENV = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', args, { cwd, env: GIT_ENV, encoding: 'utf8' });

type Files = Readonly<Record<string, string | Buffer | null>>;

/** Writes (or, for `null`, deletes) files, then commits everything. */
const commit = (repo: string, files: Files, message: string): void => {
  for (const [path, content] of Object.entries(files)) {
    const full = join(repo, path);
    if (content === null) {
      rmSync(full, { force: true });
    } else {
      mkdirSync(dirname(full), { recursive: true });
      writeFileSync(full, content);
    }
  }
  git(repo, 'add', '-A');
  git(repo, 'commit', '-q', '--allow-empty', '-m', message);
};

/** A tiny binary blob, so PNG-like files exercise git's binary merge path. */
const png = (tag: string): Buffer =>
  Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 1]), Buffer.from(tag)]);

const read = (repo: string, path: string): string | null =>
  existsSync(join(repo, path)) ? readFileSync(join(repo, path)).toString('latin1') : null;

const TEMPLATE_V1: Files = {
  'chai.config.yaml': 'creator: example\n',
  'src/app.ts': 'export const v = 1;\n',
  'public/favicon.svg': '<svg>v1</svg>\n',
  'public/og.png': png('og-v1'),
};

const TEMPLATE_V2: Files = {
  'src/app.ts': 'export const v = 2;\n',
  'public/favicon.svg': '<svg>v2</svg>\n',
  'public/og.png': png('og-v2'),
  'public/apple-touch-icon.png': png('touch-v1'),
};

let tmp = '';
afterEach(() => {
  if (tmp !== '') rmSync(tmp, { recursive: true, force: true });
  tmp = '';
});

/**
 * A template at v1, a fork snapshotted from it (no shared history) and then
 * customised, and the template moved on to v2. Returns both repo paths.
 */
const setup = (customise: Files): { template: string; fork: string } => {
  tmp = mkdtempSync(join(tmpdir(), 'chai-update-'));
  const template = join(tmp, 'template');
  const fork = join(tmp, 'fork');
  for (const repo of [template, fork]) {
    mkdirSync(repo);
    git(repo, 'init', '-q', '-b', 'main');
  }
  commit(template, TEMPLATE_V1, 'template v1');
  commit(fork, TEMPLATE_V1, 'Initial commit'); // "Use this template": a snapshot
  commit(fork, customise, 'my changes');
  commit(template, TEMPLATE_V2, 'template v2');
  git(fork, 'remote', 'add', 'template', template);
  return { template, fork };
};

/** Runs the workflow's block in the fork, commits, and returns $PUBLIC_UPDATED. */
const update = (fork: string): string => {
  git(fork, 'fetch', '--no-tags', '--quiet', 'template');
  // The report goes to a file: git itself prints to stdout during the merge.
  const report = join(tmp, 'public-updated.txt');
  execFileSync(
    'bash',
    ['-c', `set -euo pipefail\n${mergeBlock()}\nprintf '%s' "$PUBLIC_UPDATED" > "$REPORT"`],
    { cwd: fork, env: { ...GIT_ENV, REPORT: report }, stdio: 'ignore' },
  );
  const out = readFileSync(report, 'utf8');
  git(fork, 'add', '-A');
  git(fork, 'commit', '-q', '--allow-empty', '-m', 'chore: update from template');
  return out;
};

describe('update-template: merge-and-keep-yours', () => {
  it('updates template files the creator never touched, on the very first update', () => {
    const { fork } = setup({ 'chai.config.yaml': 'creator: me\n' });

    const updated = update(fork);

    expect(read(fork, 'public/favicon.svg')).toBe('<svg>v2</svg>\n');
    expect(read(fork, 'public/og.png')).toBe(png('og-v2').toString('latin1'));
    // New in the template → added.
    expect(read(fork, 'public/apple-touch-icon.png')).toBe(png('touch-v1').toString('latin1'));
    // Code follows the template; the config is always the creator's.
    expect(read(fork, 'src/app.ts')).toBe('export const v = 2;\n');
    expect(read(fork, 'chai.config.yaml')).toBe('creator: me\n');
    // The report lists what it overwrote — not the file it merely added.
    expect(updated).toContain('`public/favicon.svg`');
    expect(updated).toContain('`public/og.png`');
    expect(updated).not.toContain('apple-touch-icon');
  });

  it("keeps a file the creator replaced, and the creator's own files", () => {
    const { fork } = setup({
      'public/og.png': png('my-card'),
      'public/avatar.png': png('me'),
      'public/CNAME': 'chai.example.com\n',
      'public/my photo.png': png('spaces'),
    });

    const updated = update(fork);

    expect(read(fork, 'public/og.png')).toBe(png('my-card').toString('latin1'));
    expect(read(fork, 'public/avatar.png')).toBe(png('me').toString('latin1'));
    expect(read(fork, 'public/CNAME')).toBe('chai.example.com\n');
    expect(read(fork, 'public/my photo.png')).toBe(png('spaces').toString('latin1'));
    // The untouched favicon still updates alongside.
    expect(read(fork, 'public/favicon.svg')).toBe('<svg>v2</svg>\n');
    expect(updated).not.toContain('og.png');
  });

  it('keeps a template file the creator deleted deleted, even when the template changed it', () => {
    const { fork } = setup({ 'public/og.png': null });

    update(fork);

    expect(read(fork, 'public/og.png')).toBeNull();
    expect(read(fork, 'public/favicon.svg')).toBe('<svg>v2</svg>\n');
  });

  it('keeps working on later updates, once the fork shares history with the template', () => {
    const { template, fork } = setup({});
    update(fork);
    // After the first update the creator customises the favicon; the template moves on.
    commit(fork, { 'public/favicon.svg': '<svg>mine</svg>\n' }, 'my favicon');
    commit(
      template,
      { 'public/favicon.svg': '<svg>v3</svg>\n', 'public/og.png': png('og-v3') },
      'v3',
    );

    const updated = update(fork);

    expect(read(fork, 'public/favicon.svg')).toBe('<svg>mine</svg>\n');
    expect(read(fork, 'public/og.png')).toBe(png('og-v3').toString('latin1'));
    expect(updated).toBe('- `public/og.png`\n');
  });

  it('reports nothing when the template has no public/ changes for the creator', () => {
    const { template, fork } = setup({});
    update(fork);
    commit(template, { 'src/app.ts': 'export const v = 3;\n' }, 'code only');

    expect(update(fork)).toBe('');
    expect(read(fork, 'src/app.ts')).toBe('export const v = 3;\n');
  });
});
