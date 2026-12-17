import { defineHastPlugin } from 'satteri';

export const calloutTypes = { note: 'Note', tip: 'Tip', warning: 'Warning', danger: 'Danger' } as const;
const marker = /^\[!(NOTE|TIP|WARNING|DANGER)\][ \t]*\n?/i;

/** Turns `> [!NOTE]` blockquotes into `<div class="callout callout--note">` with a visible title. */
export const callouts = defineHastPlugin({
  name: 'abd-callouts',
  element: {
    filter: ['blockquote'],
    visit(node, ctx) {
      const kids = node.children;
      const first = kids.find((c) => c.type === 'element');
      if (!first || first.type !== 'element' || first.tagName !== 'p') return;
      const lead = first.children[0];
      if (!lead || lead.type !== 'text') return;
      const m = marker.exec(lead.value);
      if (!m) return;
      const kind = m[1].toLowerCase() as keyof typeof calloutTypes;
      const rest = lead.value.slice(m[0].length);
      const restOfFirst = [...(rest ? [{ type: 'text' as const, value: rest }] : []), ...first.children.slice(1)];
      const body = kids.flatMap((c) => (c === first ? (restOfFirst.length ? [{ ...first, children: restOfFirst }] : []) : [c]));
      ctx.replaceNode(node, {
        type: 'element',
        tagName: 'div',
        properties: { className: ['callout', `callout--${kind}`] },
        children: [
          { type: 'element', tagName: 'p', properties: { className: ['callout__title'] }, children: [{ type: 'text', value: calloutTypes[kind] }] },
          ...body,
        ],
      });
    },
  },
});
