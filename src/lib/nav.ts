import type { SummaryNode } from './summary';

export type PageNode = SummaryNode & { kind: 'page'; path: string };

/** All pages in reading order (depth-first), skipping parts and separators. */
export function flattenPages(tree: SummaryNode[]): PageNode[] {
  const out: PageNode[] = [];
  const walk = (nodes: SummaryNode[]) => {
    for (const n of nodes) {
      if (n.kind === 'page' && n.path) out.push(n as PageNode);
      walk(n.children);
    }
  };
  walk(tree);
  return out;
}

export function prevNext(tree: SummaryNode[], path: string): { prev: PageNode | null; next: PageNode | null } {
  const pages = flattenPages(tree);
  const i = pages.findIndex((p) => p.path === path);
  if (i === -1) return { prev: null, next: null };
  return { prev: pages[i - 1] ?? null, next: pages[i + 1] ?? null };
}

/** Ancestors of a page from the top down, ending with the page itself. Empty if not found. */
export function trail(tree: SummaryNode[], path: string): PageNode[] {
  const find = (nodes: SummaryNode[], acc: PageNode[]): PageNode[] | null => {
    for (const n of nodes) {
      const next = n.kind === 'page' ? [...acc, n as PageNode] : acc;
      if (n.kind === 'page' && n.path === path) return next;
      const hit = find(n.children, next);
      if (hit) return hit;
    }
    return null;
  };
  return find(tree, []) ?? [];
}

/** Paths of the branches that must be open to show the given page. */
export function activePath(tree: SummaryNode[], path: string): Set<string> {
  return new Set(trail(tree, path).map((n) => n.path));
}

/** Route slug for a docs file: "index.md" is "", "guide/index.md" is "guide". */
export function pathToSlug(path: string): string {
  return path.replace(/\.md$/, '').replace(/(^|\/)index$/, '');
}
