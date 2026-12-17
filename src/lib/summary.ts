export type SummaryNode = {
  kind: 'page' | 'part' | 'separator';
  title: string;
  /** Source path relative to the docs folder, e.g. "guide/index.md". Null for parts and separators. */
  path: string | null;
  children: SummaryNode[];
};

export class SummaryError extends Error {
  constructor(line: number, message: string) {
    super(`SUMMARY.md:${line}: ${message}`);
    this.name = 'SummaryError';
  }
}

const LINK = /^\[([^\]]+)\]\(([^)]+)\)\s*$/;
const ITEM = /^(\s*)[-*]\s+(.*)$/;

/**
 * Parse an mdBook-style SUMMARY.md into a tree.
 * Throws SummaryError (with a line number) on malformed lines, duplicate pages,
 * non-Markdown links, and files for which `exists` returns false.
 */
export function parseSummary(text: string, exists: (path: string) => boolean): SummaryNode[] {
  const roots: SummaryNode[] = [];
  const stack: { indent: number; node: SummaryNode }[] = [];
  const seen = new Set<string>();
  let titleSeen = false;

  const makePage = (line: number, raw: string): SummaryNode => {
    const m = LINK.exec(raw.trim());
    if (!m) throw new SummaryError(line, `expected "[Title](path.md)", got "${raw.trim()}"`);
    const title = m[1].trim();
    const path = m[2].trim().replace(/^\.\//, '');
    if (!path.endsWith('.md')) throw new SummaryError(line, `link "${path}" must point to a .md file`);
    if (seen.has(path)) throw new SummaryError(line, `"${path}" is listed more than once`);
    if (!exists(path)) throw new SummaryError(line, `file not found: ${path} (linked from "${title}")`);
    seen.add(path);
    return { kind: 'page', title, path, children: [] };
  };

  text.split(/\r?\n/).forEach((rawLine, i) => {
    const line = i + 1;
    const src = rawLine.replace(/\t/g, '    ');
    if (src.trim() === '') return;

    if (/^---+\s*$/.test(src)) {
      roots.push({ kind: 'separator', title: '', path: null, children: [] });
      stack.length = 0;
      return;
    }

    const heading = /^#\s+(.+)$/.exec(src);
    if (heading) {
      if (!titleSeen) {
        titleSeen = true;
        return;
      }
      roots.push({ kind: 'part', title: heading[1].trim(), path: null, children: [] });
      stack.length = 0;
      return;
    }

    const item = ITEM.exec(src);
    if (item) {
      const indent = item[1].length;
      const node = makePage(line, item[2]);
      while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
      if (stack.length) stack[stack.length - 1].node.children.push(node);
      else roots.push(node);
      stack.push({ indent, node });
      return;
    }

    if (src.startsWith('[')) {
      roots.push(makePage(line, src));
      stack.length = 0;
      return;
    }

    throw new SummaryError(line, `unrecognised line: "${src.trim()}"`);
  });

  return roots;
}
