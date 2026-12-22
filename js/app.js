/* the header, the footer, and moving between the two views */
(() => {
  const $ = s => document.querySelector(s), views = { seal: HUB.seal, life: HUB.life }; let now;
  $('#seal').innerHTML = [[46, 12], [36, 12], [26, 12]].map(([r, n], q) => { let d = ''; for (let k = 0; k <= 720; k++) { const a = k / 720 * Math.PI * 2, z = r + 5 * Math.cos(n * a + q * Math.PI); d += (k ? 'L' : 'M') + (z * Math.cos(a)).toFixed(1) + ' ' + (z * Math.sin(a)).toFixed(1); } return `<path d="${d}"/>`; }).join('');
  $('#year').textContent = new Date().getFullYear();
  /* the address remembers the view, so the browser's Back button returns to it from a tool */
  function show(name, write = true) {
    if (name === now) return; now = name;
    for (const [k, v] of Object.entries(views)) { v.view.classList.toggle('now', k === name); v.view.inert = k !== name; }
    document.querySelectorAll('.views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === name));
    $('#tip').textContent = views[name].tip; if (write) history.replaceState(null, '', name === 'life' ? '#life' : location.pathname + location.search); views[name].show();
  }
  const read = () => show(location.hash === '#life' ? 'life' : 'seal', false);
  $('.views').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { show(b.dataset.view); if (e.detail) b.blur(); } });
  $('.home').addEventListener('click', e => { e.preventDefault(); scrollTo(0, 0); document.activeElement.blur(); views.life.home(); views.seal.home(); show('seal'); });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === '1') show('seal'); else if (e.key === '2') show('life'); else views[now].key(e); });
  addEventListener('hashchange', read); read();
})();
