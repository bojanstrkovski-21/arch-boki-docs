import type { ShikiConfig } from 'astro';

type Transformer = NonNullable<ShikiConfig['transformers']>[number];

export interface FenceMeta {
  title?: string;
  lines: Set<number>;
}

/** Reads ` ```ts title="x.ts" {2,4-6} ` fence meta: a quoted title and highlighted line numbers or ranges. */
export function parseMeta(raw: string | undefined): FenceMeta {
  const meta: FenceMeta = { lines: new Set() };
  if (!raw) return meta;
  const title = /\btitle=(?:"([^"]*)"|'([^']*)')/.exec(raw);
  if (title) meta.title = title[1] ?? title[2];
  const ranges = /\{([\d,\s-]+)\}/.exec(raw);
  if (ranges) {
    for (const part of ranges[1].split(',')) {
      const [a, b] = part.trim().split('-').map(Number);
      if (!Number.isInteger(a)) continue;
      const end = Number.isInteger(b) && b >= a ? b : a;
      for (let n = a; n <= end; n++) meta.lines.add(n);
    }
  }
  return meta;
}

/** Shiki transformer: adds class "highlighted" to chosen lines and a title bar above the block. */
export const codeMeta: Transformer = {
  name: 'abd-code-meta',
  line(node, line) {
    if (parseMeta(this.options.meta?.__raw).lines.has(line)) this.addClassToHast(node, 'highlighted');
  },
  root(root) {
    const { title } = parseMeta(this.options.meta?.__raw);
    if (!title) return;
    root.children = [
      {
        type: 'element',
        tagName: 'div',
        properties: { class: 'code-block' },
        children: [
          { type: 'element', tagName: 'div', properties: { class: 'code-title' }, children: [{ type: 'text', value: title }] },
          ...(root.children as never[]),
        ],
      },
    ];
  },
};
