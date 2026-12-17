import { defineHastPlugin } from 'satteri';
import { siteConfig } from '../../site.config';

const ownHost = new URL(siteConfig.site).host;

function isExternal(href: unknown): boolean {
  if (typeof href !== 'string' || !/^https?:\/\//i.test(href)) return false;
  try {
    return new URL(href).host !== ownHost;
  } catch {
    return false;
  }
}

/** Marks links to other sites: rel="noopener noreferrer", class "external" (arrow drawn by CSS) and a hidden "(external link)" for screen readers. */
export const externalLinks = defineHastPlugin({
  name: 'abd-external-links',
  element: {
    filter: ['a'],
    visit(node, ctx) {
      if (!isExternal(node.properties?.href)) return;
      ctx.setProperty(node, 'rel', 'noopener noreferrer');
      ctx.setProperty(node, 'className', ['external']);
      ctx.appendChild(node, {
        type: 'element',
        tagName: 'span',
        properties: { className: ['visually-hidden'] },
        children: [{ type: 'text', value: ' (external link)' }],
      });
    },
  },
});
