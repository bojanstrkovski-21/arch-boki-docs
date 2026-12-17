import { siteConfig, themeStorageKey, fontStorageKey, sidebarHiddenKey } from '../../site.config';

/**
 * Inline script that runs in <head> before first paint. It applies the saved (or default)
 * theme and font (and the collapsed-sidebar flag) to <html> so there is no flash, and marks the page as `js` so the settings
 * control is only shown when it can work.
 */
export function initScript(): string {
  const modes: Record<string, string> = {};
  for (const t of siteConfig.themes) modes[t.id] = t.mode;
  const cfg = {
    t: themeStorageKey,
    f: fontStorageKey,
    h: sidebarHiddenKey,
    dt: siteConfig.defaultTheme,
    df: siteConfig.defaultFont,
    m: modes,
    s: siteConfig.systemTheme,
    fonts: siteConfig.fontChoices.map((c) => c.id),
  };
  return `(function(c){var d=document.documentElement;d.classList.add('js');try{` +
    `var t=localStorage.getItem(c.t)||c.dt,f=localStorage.getItem(c.f)||c.df;` +
    `if(t!=='system'&&!c.m[t])t=c.dt;if(c.fonts.indexOf(f)<0)f=c.df;` +
    `var r=t==='system'?(matchMedia('(prefers-color-scheme: light)').matches?c.s.light:c.s.dark):t;` +
    `d.dataset.theme=r;d.dataset.mode=c.m[r];d.dataset.font=f;if(localStorage.getItem(c.h)==='1')d.dataset.sidebar='hidden';}catch(e){}})(${JSON.stringify(cfg)});`;
}
