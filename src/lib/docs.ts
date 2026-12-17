import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseSummary, type SummaryNode } from './summary';

const DOCS_DIR = join(process.cwd(), 'src', 'content', 'docs');

/** Read and validate SUMMARY.md. Throws (failing the build) on a broken link. */
export function loadSummary(): SummaryNode[] {
  const text = readFileSync(join(DOCS_DIR, 'SUMMARY.md'), 'utf8');
  return parseSummary(text, (p) => existsSync(join(DOCS_DIR, p)));
}
