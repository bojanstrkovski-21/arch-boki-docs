import type { FontChoice, FontFamily } from '../../site.config';

/** @font-face rules for every configured face. `resolve` maps a public/ path to a base-aware URL. */
export function fontFaceCss(fonts: readonly FontFamily[], resolve: (path: string) => string): string {
  return fonts
    .flatMap((f) =>
      f.files.map(
        (file) =>
          `@font-face{font-family:"${f.family}";src:url("${resolve(file.path)}") format("woff2");` +
          `font-weight:${file.weight};font-style:${file.style ?? 'normal'};font-display:swap}`,
      ),
    )
    .join('\n');
}

/** One [data-font] rule per body-font choice, so the dropdown only flips an attribute. */
export function fontChoiceCss(choices: readonly FontChoice[]): string {
  return choices.map((c) => `:root[data-font="${c.id}"]{--font-body:${c.stack}}`).join('\n');
}
