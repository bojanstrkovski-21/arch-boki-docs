import { describe, expect, it } from 'vitest';
import { markdownToHtml } from 'satteri';
import { callouts } from './callouts';
import { anchors, slugify } from './anchors';
import { externalLinks } from './external-links';
import { figures } from './figures';
import { parseMeta } from './code-meta';

const html = (md: string) => markdownToHtml(md, { hastPlugins: [callouts, anchors, externalLinks, figures] }).html;

describe('callouts', () => {
  it('turns [!NOTE] into a titled callout and keeps the body', () => {
    const out = html('> [!NOTE]\n> Be careful with `code`.\n>\n> Second paragraph.');
    expect(out).toContain('class="callout callout--note"');
    expect(out).toContain('<p class="callout__title">Note</p>');
    expect(out).toContain('Be careful with <code>code</code>.');
    expect(out).toContain('Second paragraph.');
    expect(out).not.toContain('[!NOTE]');
    expect(out).not.toContain('<blockquote');
  });
  it('handles all four kinds and a marker alone on its line', () => {
    for (const k of ['note', 'tip', 'warning', 'danger']) {
      expect(html(`> [!${k.toUpperCase()}]\n> text`)).toContain(`callout--${k}`);
    }
  });
  it('leaves ordinary and unknown blockquotes alone', () => {
    expect(html('> just a quote')).toContain('<blockquote');
    expect(html('> [!BOGUS]\n> x')).toContain('<blockquote');
  });
});

describe('anchors', () => {
  it('assigns ids and links h2 to h4, not h1', () => {
    const out = html('# One\n\n## Two words\n\n### Three');
    expect(out).toContain('<h1 id="one">One</h1>');
    expect(out).toMatch(/<h2 id="two-words">Two words<a class="anchor" href="#two-words"/);
    expect(out).toContain('href="#three"');
    expect(out).not.toContain('href="#one"');
  });
  it('numbers duplicate headings like GitHub does', () => {
    const out = html('## Setup\n\n## Setup\n\n## Setup');
    expect(out).toContain('id="setup"');
    expect(out).toContain('id="setup-1"');
    expect(out).toContain('id="setup-2"');
  });
  it('slugifies punctuation and keeps letters from any script', () => {
    expect(slugify("What's new? (v2)")).toBe('whats-new-v2');
    expect(slugify('Инсталација')).toBe('инсталација');
  });
});

describe('externalLinks', () => {
  it('marks other sites and leaves own, relative and anchor links alone', () => {
    const out = html('[a](https://astro.build) [b](https://bojanstrkovski-21.github.io/arch-boki-docs/x/) [c](../x/) [d](#top) [e](mailto:a@b.c)');
    expect(out).toMatch(/<a href="https:\/\/astro.build" rel="noopener noreferrer" class="external">a<span class="visually-hidden"> \(external link\)<\/span><\/a>/);
    expect(out.match(/class="external"/g)).toHaveLength(1);
  });
});

describe('figures', () => {
  it('wraps a lone titled image in a figure and drops the title attribute', () => {
    const out = html('![Alt text](pic.png "A caption")');
    expect(out).toContain('<figure>');
    expect(out).toContain('<figcaption>A caption</figcaption>');
    expect(out).toContain('alt="Alt text"');
    expect(out).not.toContain('title=');
  });
  it('leaves untitled images and images inside text alone', () => {
    expect(html('![Alt](pic.png)')).not.toContain('<figure');
    expect(html('Text ![Alt](pic.png "T") more')).not.toContain('<figure');
  });
});

describe('parseMeta', () => {
  it('reads a title and line ranges from fence meta', () => {
    const m = parseMeta('title="site.config.ts" {2,4-6}');
    expect(m.title).toBe('site.config.ts');
    expect([...m.lines]).toEqual([2, 4, 5, 6]);
  });
  it('accepts single quotes and either part alone', () => {
    expect(parseMeta("title='a b'").title).toBe('a b');
    expect([...parseMeta('{3}').lines]).toEqual([3]);
  });
  it('ignores empty, malformed or reversed input', () => {
    expect(parseMeta(undefined)).toEqual({ lines: new Set() });
    expect([...parseMeta('{x,5-3}').lines]).toEqual([]);
  });
});
