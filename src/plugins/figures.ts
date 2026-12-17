import { defineHastPlugin } from 'satteri';

/** Turns a paragraph that holds only `![alt](src "Caption")` into <figure><img><figcaption>. */
export const figures = defineHastPlugin({
  name: 'abd-figures',
  element: {
    filter: ['p'],
    visit(node, ctx) {
      const kids = node.children.filter((c) => !(c.type === 'text' && c.value.trim() === ''));
      const img = kids[0];
      if (kids.length !== 1 || !img || img.type !== 'element' || img.tagName !== 'img') return;
      const caption = img.properties?.title;
      if (typeof caption !== 'string' || !caption.trim()) return;
      const { title: _title, ...properties } = img.properties;
      ctx.replaceNode(node, {
        type: 'element',
        tagName: 'figure',
        properties: {},
        children: [
          { ...img, properties },
          { type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: caption }] },
        ],
      });
    },
  },
});
