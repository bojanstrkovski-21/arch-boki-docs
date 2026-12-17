/**
 * Prefix a site-relative path with the configured base. Never hard-code a leading "/".
 * Page paths get a trailing slash (matching `trailingSlash: 'always'`); file paths (with an extension) do not.
 */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.replace(/^\/+/, '');
  if (clean === '') return `${base}/`;
  const isFile = /\.[a-z0-9]+$/i.test(clean);
  return `${base}/${clean}${isFile || clean.endsWith('/') ? '' : '/'}`;
}
