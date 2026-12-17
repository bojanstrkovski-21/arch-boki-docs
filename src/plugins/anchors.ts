import { defineHastPlugin } from 'satteri';

/** GitHub-style slug: lowercase, drop punctuation, spaces to hyphens. */
export function slugify(text: string): string {
  return text.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}_\s-]/gu, '').replace(/\s/g, '-');
}

/**
 * Gives every heading its id (Astro's own id plugin runs after user plugins but keeps ids that exist,
 * so the table of contents uses these too), then appends an empty permalink (the "#" is drawn by CSS so it stays out of the heading text Astro collects for the TOC) to h2 to h4.
 * A factory, so duplicate counts start fresh for each document.
 */
export const anchors = () => {
  const seen = new Map<string, number>();
  return defineHastPlugin({
    name: 'abd-anchors',
    element: {
      filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
      visit(node, ctx) {
        let id = node.properties?.id;
        if (typeof id !== 'string' || !id) {
          const base = slugify(ctx.textContent(node)) || 'section';
          const n = seen.get(base) ?? 0;
          seen.set(base, n + 1);
          id = n === 0 ? base : `${base}-${n}`;
          ctx.setProperty(node, 'id', id);
        }
        if (!['h2', 'h3', 'h4'].includes(node.tagName)) return;
        ctx.appendChild(node, {
          type: 'element',
          tagName: 'a',
          properties: { className: ['anchor'], href: `#${id}`, ariaLabel: `Link to section: ${ctx.textContent(node)}` },
          children: [],
        });
      },
    },
  });
};
