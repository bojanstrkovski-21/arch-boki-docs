/* Two copies of the TOC exist (rail and inline); CSS shows one, so every id maps to a list of links. */
const links = new Map<string, HTMLAnchorElement[]>();
document.querySelectorAll<HTMLAnchorElement>('.toc a[href^="#"]').forEach((a) => {
  const id = decodeURIComponent(a.hash.slice(1));
  links.set(id, [...(links.get(id) ?? []), a]);
});
const headings = [...links.keys()].map((id) => document.getElementById(id)).filter((h): h is HTMLElement => h !== null);

if (headings.length) {
  let ticking = false;
  const mark = () => {
    ticking = false;
    /* current = last heading above 30% of the viewport; at the very bottom of the page, the last heading */
    const line = innerHeight * 0.3;
    const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const above = headings.filter((h) => h.getBoundingClientRect().top <= line);
    const current = atBottom ? headings[headings.length - 1] : (above[above.length - 1] ?? headings[0]);
    links.forEach((list, id) => list.forEach((a) => (id === current.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))));
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(mark); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  mark();
}
