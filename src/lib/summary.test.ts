import { describe, expect, it } from 'vitest';
import { parseSummary, SummaryError } from './summary';
import { activePath, flattenPages, pathToSlug, prevNext, trail } from './nav';

const all = () => true;

const SAMPLE = `# Summary

[Introduction](index.md)

# User guide

- [Getting started](getting-started/index.md)
  - [Install](getting-started/install.md)
  - [First project](getting-started/first-project.md)
    - [Layout](getting-started/first-project/layout.md)
- [Guide](guide/index.md)

---

- [Appendix](appendix.md)
`;

describe('parseSummary', () => {
  const tree = parseSummary(SAMPLE, all);

  it('keeps part titles, separators and pages in order', () => {
    expect(tree.map((n) => n.kind)).toEqual(['page', 'part', 'page', 'page', 'separator', 'page']);
    expect(tree[1].title).toBe('User guide');
  });

  it('nests by indentation to three levels', () => {
    const gs = tree[2];
    expect(gs.children.map((c) => c.title)).toEqual(['Install', 'First project']);
    expect(gs.children[1].children[0].path).toBe('getting-started/first-project/layout.md');
  });

  it('fails on a missing file with the line number and the path', () => {
    const exists = (p: string) => p !== 'guide/index.md';
    expect(() => parseSummary(SAMPLE, exists)).toThrow(/SUMMARY\.md:11: file not found: guide\/index\.md/);
  });

  it('fails on duplicates, non-markdown links and junk lines', () => {
    expect(() => parseSummary('# S\n- [A](a.md)\n- [B](a.md)\n', all)).toThrow(/more than once/);
    expect(() => parseSummary('# S\n- [A](a.html)\n', all)).toThrow(/must point to a \.md/);
    expect(() => parseSummary('# S\nhello\n', all)).toThrow(SummaryError);
  });
});

describe('nav', () => {
  const tree = parseSummary(SAMPLE, all);

  it('flattens in reading order', () => {
    expect(flattenPages(tree).map((p) => p.path)).toEqual([
      'index.md',
      'getting-started/index.md',
      'getting-started/install.md',
      'getting-started/first-project.md',
      'getting-started/first-project/layout.md',
      'guide/index.md',
      'appendix.md',
    ]);
  });

  it('gives prev/next across levels and at the ends', () => {
    expect(prevNext(tree, 'getting-started/first-project/layout.md')).toMatchObject({
      prev: { path: 'getting-started/first-project.md' },
      next: { path: 'guide/index.md' },
    });
    expect(prevNext(tree, 'index.md').prev).toBeNull();
    expect(prevNext(tree, 'appendix.md').next).toBeNull();
  });

  it('builds the breadcrumb trail and the open branches', () => {
    const p = 'getting-started/first-project/layout.md';
    expect(trail(tree, p).map((n) => n.title)).toEqual(['Getting started', 'First project', 'Layout']);
    expect(activePath(tree, p).has('getting-started/index.md')).toBe(true);
    expect(trail(tree, 'nope.md')).toEqual([]);
  });

  it('maps files to route slugs', () => {
    expect(pathToSlug('index.md')).toBe('');
    expect(pathToSlug('guide/index.md')).toBe('guide');
    expect(pathToSlug('guide/themes.md')).toBe('guide/themes');
  });
});
