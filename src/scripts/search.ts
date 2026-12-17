const root = document.querySelector<HTMLElement>('.search');
const toggle = document.querySelector<HTMLButtonElement>('#search-toggle');
const dialog = document.querySelector<HTMLDialogElement>('#search-dialog');
const input = document.querySelector<HTMLInputElement>('#search-input');
const statusEl = document.querySelector<HTMLElement>('#search-status');
const list = document.querySelector<HTMLUListElement>('#search-results');

if (root && toggle && dialog && input && statusEl && list) {
  const base = root.dataset.pagefindBase!;
  const maxResults = 8;
  let pagefind: Promise<any> | undefined;
  const load = () => (pagefind ??= import(/* @vite-ignore */ `${base}pagefind/pagefind.js`));

  let timer = 0;
  let latest = 0;
  const run = async () => {
    const query = input.value.trim();
    const id = ++latest;
    list.replaceChildren();
    if (!query) {
      statusEl.textContent = '';
      return;
    }
    statusEl.textContent = 'Searching…';
    let found: { url: string; title: string; excerpt: string }[];
    try {
      const pf = await load();
      const search = await pf.search(query);
      found = await Promise.all(
        search.results.slice(0, maxResults).map(async (r: any) => {
          const d = await r.data();
          return { url: String(d.url), title: d.meta?.title ?? d.url, excerpt: d.excerpt };
        }),
      );
      if (id !== latest) return;
      statusEl.textContent = found.length
        ? `${search.results.length} result${search.results.length === 1 ? '' : 's'}`
        : `No results for "${query}"`;
    } catch {
      if (id !== latest) return;
      statusEl.textContent = 'Search is not available. It needs a built site: run npm run build, then npm run preview.';
      return;
    }
    for (const f of found) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = f.url;
      const title = document.createElement('span');
      title.className = 'search__title';
      title.textContent = f.title;
      const excerpt = document.createElement('span');
      excerpt.className = 'search__excerpt';
      excerpt.innerHTML = f.excerpt;
      a.append(title, excerpt);
      li.append(a);
      list.append(li);
    }
  };

  const open = () => {
    if (dialog.open) return;
    dialog.showModal();
    input.select();
    load().catch(() => {});
  };

  toggle.addEventListener('click', open);
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(run, 150);
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
    else if ((e.target as Element).closest('.search__results a')) dialog.close();
  });
  dialog.addEventListener('keydown', (e) => {
    const stops: HTMLElement[] = [input, ...list.querySelectorAll<HTMLAnchorElement>('a')];
    const at = stops.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') dialog.close();
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (stops.length < 2) return;
      e.preventDefault();
      const next = (at + (e.key === 'ArrowDown' ? 1 : -1) + stops.length) % stops.length;
      stops[next].focus();
    } else if (e.key === 'Enter' && document.activeElement === input && stops[1]) {
      e.preventDefault();
      stops[1].click();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented) return;
    const t = e.target as HTMLElement;
    const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
    if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey) && !e.altKey) {
      e.preventDefault();
      open();
    } else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      open();
    }
  });
}
