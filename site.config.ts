export interface FontFile {
  /** Path under public/, e.g. "fonts/Inter-Variable.woff2". */
  path: string;
  /** CSS font-weight: "400", "700" or a variable range such as "100 900". */
  weight: string;
  style?: 'normal' | 'italic';
}
export interface FontFamily {
  family: string;
  files: FontFile[];
}
export interface FontChoice {
  id: string;
  label: string;
  /** CSS font stack assigned to --font-body when this choice is active. */
  stack: string;
}
export interface ThemeInfo {
  id: string;
  label: string;
  mode: 'light' | 'dark';
}

export const siteConfig = {
  title: 'ArchBoki Docs',
  site: 'https://bojanstrkovski-21.github.io',
  base: '/arch-boki-docs/',
  repoUrl: 'https://github.com/bojanstrkovski-21/arch-boki-docs',

  /** Each id needs a matching src/themes/<id>.css scoped to [data-theme="<id>"]. */
  themes: [
    { id: 'archboki', label: 'Archboki (dark)', mode: 'dark' },
    { id: 'arcadia', label: 'Arcadia (light)', mode: 'light' },
  ] satisfies ThemeInfo[],
  defaultTheme: 'archboki',
  /** The "System" choice follows the OS colour scheme and picks one of these. */
  systemTheme: { dark: 'archboki', light: 'arcadia' },

  /** Faces to self-host. @font-face rules are generated from this list at build time. */
  fonts: [
    { family: 'Inter', files: [{ path: 'fonts/Inter-Variable.woff2', weight: '100 900' }] },
    {
      family: 'MesloLGS Nerd Font Mono',
      files: [
        { path: 'fonts/MesloLGSNerdFontMono-Regular.woff2', weight: '400' },
        { path: 'fonts/MesloLGSNerdFontMono-Bold.woff2', weight: '700' },
      ],
    },
    { family: 'Architects Daughter', files: [{ path: 'fonts/ArchitectsDaughter-Regular.woff2', weight: '400' }] },
  ] satisfies FontFamily[],
  /** Preloaded because they are used above the fold. Keep this to one or two files. */
  preloadFonts: ['fonts/Inter-Variable.woff2'],

  /** Body-font options shown in the settings dropdown. */
  fontChoices: [
    { id: 'inter', label: 'Inter', stack: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif' },
    { id: 'meslo', label: 'MesloLGS Nerd Font Mono', stack: '"MesloLGS Nerd Font Mono", ui-monospace, monospace' },
  ] satisfies FontChoice[],
  defaultFont: 'inter',

  /** Landing page (layout: home) shows the sidebar when true. A page's `sidebar` frontmatter overrides this. */
  homeSidebar: false,
} as const;

export const themeStorageKey = 'abd-theme';
export const fontStorageKey = 'abd-font';
export const sidebarHiddenKey = 'abd-sidebar-hidden';
export const sidebarOpenKey = 'abd-sidebar-open';
export const sidebarScrollKey = 'abd-sidebar-scroll';
