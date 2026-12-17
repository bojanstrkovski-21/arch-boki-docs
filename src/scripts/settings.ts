import { themeStorageKey, fontStorageKey } from '../../site.config';

const wrap = document.querySelector<HTMLElement>('.settings');
const toggle = document.querySelector<HTMLButtonElement>('#settings-toggle');
const panel = document.querySelector<HTMLElement>('#settings-panel');

if (wrap && toggle && panel) {
  const root = document.documentElement;
  const radios = (name: string) => [...panel.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)];
  const modeOf = (id: string) => radios('theme').find((r) => r.value === id)?.dataset.mode ?? 'dark';
  const read = (key: string, fallback: string) => {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  };
  const write = (key: string, value: string) => {
    try { localStorage.setItem(key, value); } catch { /* storage unavailable: choice lasts for this page only */ }
  };
  const mq = matchMedia('(prefers-color-scheme: light)');

  const applyTheme = (choice: string) => {
    const resolved = choice === 'system'
      ? (mq.matches ? wrap.dataset.systemLight! : wrap.dataset.systemDark!)
      : choice;
    root.dataset.theme = resolved;
    root.dataset.mode = modeOf(resolved);
  };

  let theme = read(themeStorageKey, wrap.dataset.defaultTheme!);
  let font = read(fontStorageKey, wrap.dataset.defaultFont!);
  if (!radios('theme').some((r) => r.value === theme)) theme = wrap.dataset.defaultTheme!;
  if (!radios('font').some((r) => r.value === font)) font = wrap.dataset.defaultFont!;
  for (const r of radios('theme')) r.checked = r.value === theme;
  for (const r of radios('font')) r.checked = r.value === font;

  panel.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.name === 'theme') {
      theme = input.value;
      write(themeStorageKey, theme);
      applyTheme(theme);
    } else if (input.name === 'font') {
      font = input.value;
      write(fontStorageKey, font);
      root.dataset.font = font;
    }
  });

  mq.addEventListener('change', () => { if (theme === 'system') applyTheme('system'); });

  const setOpen = (open: boolean) => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener("click", () => setOpen(Boolean(panel.hidden)));
  document.addEventListener('click', (e) => {
    if (!panel.hidden && !wrap.contains(e.target as Node)) setOpen(false);
  });
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
}
