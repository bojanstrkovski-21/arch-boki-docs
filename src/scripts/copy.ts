for (const pre of document.querySelectorAll<HTMLPreElement>('.prose pre')) {
  const code = pre.querySelector('code');
  if (!code || !navigator.clipboard) continue;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'copy-button';
  btn.textContent = 'Copy';
  btn.setAttribute('aria-label', 'Copy code to clipboard');
  let timer: number | undefined;
  btn.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(code.textContent ?? ''); } catch { ok = false; }
    btn.textContent = ok ? 'Copied' : 'Failed';
    clearTimeout(timer);
    timer = window.setTimeout(() => (btn.textContent = 'Copy'), 1800);
  });
  pre.append(btn);
}
