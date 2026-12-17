import { sidebarHiddenKey, sidebarOpenKey, sidebarScrollKey } from '../../site.config';

const sidebar = document.querySelector<HTMLElement>('#sidebar');
const toggle = document.querySelector<HTMLButtonElement>('#sidebar-toggle');
const backdrop = document.querySelector<HTMLElement>('.sidebar-backdrop');
const closeBtn = document.querySelector<HTMLButtonElement>('.sidebar__close');

if (sidebar && toggle && backdrop && closeBtn) {
  const root = document.documentElement;
  const store = (kind: 'local' | 'session') => {
    const get = (k: string) => { try { return (kind === 'local' ? localStorage : sessionStorage).getItem(k); } catch { return null; } };
    const set = (k: string, v: string) => { try { (kind === 'local' ? localStorage : sessionStorage).setItem(k, v); } catch { /* storage unavailable */ } };
    return { get, set };
  };
  const local = store('local');
  const session = store('session');
  const mobile = matchMedia('(max-width: 52rem)');

  /* branches: parents of the current page are always open, other branches follow the saved choice */
  let saved: Record<string, boolean> = {};
  try { saved = JSON.parse(local.get(sidebarOpenKey) ?? '{}') ?? {}; } catch { saved = {}; }
  const branches = [...sidebar.querySelectorAll<HTMLElement>('li[data-path]')];
  const setBranch = (li: HTMLElement, open: boolean) => {
    li.dataset.open = String(open);
    li.querySelector(':scope > .sidebar__row > .sidebar__toggle')?.setAttribute('aria-expanded', String(open));
  };
  for (const li of branches) {
    const onTrail = li.dataset.open === 'true' || li.querySelector('[aria-current="page"]') !== null;
    setBranch(li, onTrail || saved[li.dataset.path!] === true);
  }
  sidebar.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('.sidebar__toggle');
    if (!btn) return;
    const li = btn.closest<HTMLElement>('li[data-path]')!;
    const open = li.dataset.open !== 'true';
    setBranch(li, open);
    saved[li.dataset.path!] = open;
    local.set(sidebarOpenKey, JSON.stringify(saved));
  });

  /* scroll: restore the last position, then make sure the current page is visible */
  const nav = sidebar;
  const savedTop = Number(session.get(sidebarScrollKey));
  if (savedTop > 0) nav.scrollTop = savedTop;
  const current = sidebar.querySelector<HTMLElement>('[aria-current="page"]');
  if (current) {
    const box = nav.getBoundingClientRect();
    const rect = current.getBoundingClientRect();
    if (rect.top < box.top || rect.bottom > box.bottom) current.scrollIntoView({ block: 'center' });
  }
  const saveScroll = () => session.set(sidebarScrollKey, String(nav.scrollTop));
  nav.addEventListener('scroll', () => { clearTimeout(timer); timer = setTimeout(saveScroll, 100); });
  let timer: ReturnType<typeof setTimeout>;
  addEventListener('pagehide', saveScroll);

  /* one header button: collapses the sidebar on desktop, opens the drawer on narrow screens */
  const outside = () => [...document.querySelectorAll<HTMLElement>('.site-header, .doc-main, .site-footer, .skip-link')];
  const focusables = () => [...sidebar.querySelectorAll<HTMLElement>('a[href], button')].filter((el) => el.offsetParent !== null);

  const syncToggle = () => {
    const expanded = mobile.matches ? sidebar.classList.contains('is-open') : root.dataset.sidebar !== 'hidden';
    toggle.setAttribute('aria-expanded', String(expanded));
  };
  const openDrawer = () => {
    sidebar.classList.add('is-open');
    backdrop.hidden = false;
    for (const el of outside()) el.inert = true;
    syncToggle();
    (current ?? focusables()[0])?.focus();
  };
  const closeDrawer = (returnFocus: boolean) => {
    if (!sidebar.classList.contains('is-open')) return;
    sidebar.classList.remove('is-open');
    backdrop.hidden = true;
    for (const el of outside()) el.inert = false;
    syncToggle();
    if (returnFocus) toggle.focus();
  };

  toggle.addEventListener('click', () => {
    if (mobile.matches) {
      sidebar.classList.contains('is-open') ? closeDrawer(true) : openDrawer();
    } else {
      const hide = root.dataset.sidebar !== 'hidden';
      if (hide) root.dataset.sidebar = 'hidden'; else delete root.dataset.sidebar;
      local.set(sidebarHiddenKey, hide ? '1' : '0');
      syncToggle();
    }
  });
  closeBtn.addEventListener('click', () => closeDrawer(true));
  backdrop.addEventListener('click', () => closeDrawer(true));
  sidebar.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) closeDrawer(false); });
  sidebar.addEventListener('keydown', (e) => {
    if (!sidebar.classList.contains('is-open')) return;
    if (e.key === 'Escape') { closeDrawer(true); return; }
    if (e.key !== 'Tab') return;
    const items = focusables();
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  mobile.addEventListener('change', () => { closeDrawer(false); syncToggle(); });
  syncToggle();
}
