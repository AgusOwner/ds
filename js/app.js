/* Pantalla principal y pantalla de juego */
(function () {
  const A = Antonia, $ = (id) => document.getElementById(id);
  const CATS = ['Todos', 'Ingenio', 'Palabras', 'Mesa', 'Arcade', 'Reflejos', 'Cocina', 'Favoritos'];
  let cat = 'Todos', q = '', ctx = null, current = null;

  function saludo() {
    const h = new Date().getHours();
    return (h < 6 ? 'Buenas noches' : h < 13 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches') + ', ' + A.nombre;
  }

  function renderStats() {
    const played = Object.values(A.db.played).reduce((a, b) => a + b, 0);
    const recs = Object.keys(A.db.best).length;
    $('stats').innerHTML =
      `<span class="stat">${A.games.length} juegos</span>` +
      `<span class="stat">${played} partidas jugadas</span>` +
      `<span class="stat">${recs} récords</span>`;
  }

  function renderChips() {
    const box = $('chips'); box.innerHTML = '';
    CATS.forEach((c) => {
      const b = A.util.h('button', 'chip' + (c === cat ? ' on' : ''), c);
      b.onclick = () => { cat = c; renderChips(); renderGrid(); };
      box.appendChild(b);
    });
  }

  const fmtBest = (g, n) => !n ? '' : 'Récord: ' + (g.fmt ? g.fmt(n) : n);

  function renderGrid() {
    const grid = $('grid'); grid.innerHTML = '';
    const t = q.trim().toLowerCase();
    const list = A.games.filter((g) =>
      (cat === 'Todos' || (cat === 'Favoritos' ? A.isFav(g.id) : g.cat === cat)) &&
      (!t || (g.name + ' ' + g.desc).toLowerCase().includes(t)));
    if (!list.length) { grid.appendChild(A.util.h('p', 'vacio', cat === 'Favoritos' && !t ? 'Aún no tienes favoritos. Toca la estrella de un juego.' : 'No encontré ese juego.')); return; }
    list.forEach((g) => {
      const card = A.util.h('div', 'card');
      card.tabIndex = 0; card.setAttribute('role', 'button'); card.setAttribute('aria-label', 'Jugar ' + g.name);
      card.innerHTML = `<div class="ico" style="background:${g.bg}">${A.util.svg(g.icon)}</div>
        <h3>${g.name}</h3><p>${g.desc}</p><span class="rec">${fmtBest(g, A.bestOf(g.id))}</span>`;
      const fav = A.util.h('button', 'fav' + (A.isFav(g.id) ? ' on' : ''), A.isFav(g.id) ? '★' : '☆');
      fav.setAttribute('aria-label', 'Marcar favorito');
      fav.onclick = (e) => { e.stopPropagation(); A.toggleFav(g.id); fav.classList.toggle('on'); fav.textContent = A.isFav(g.id) ? '★' : '☆'; if (cat === 'Favoritos') renderGrid(); };
      card.appendChild(fav);
      card.onclick = () => { location.hash = '#/' + g.id; };
      card.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); } };
      grid.appendChild(card);
    });
  }

  function showBest(g) { $('p-best').textContent = A.bestOf(g.id) ? (g.fmt ? g.fmt(A.bestOf(g.id)) : A.bestOf(g.id)) : '–'; }

  function open(id) {
    const g = A.games.find((x) => x.id === id);
    if (!g) return close();
    if (ctx) ctx.destroy();
    current = g;
    $('hub').hidden = true; $('play').hidden = false;
    $('p-titulo').textContent = g.name; $('p-how').textContent = g.how;
    $('p-score').textContent = '0'; showBest(g);
    const stage = $('stage'); stage.innerHTML = '';
    window.scrollTo(0, 0);
    A.bumpPlayed(g.id);
    ctx = A.makeCtx(g, stage, {
      score: (n) => { $('p-score').textContent = g.fmtScore ? g.fmtScore(n) : n; },
      best: () => showBest(g)
    });
    try { g.start(ctx); } catch (e) { console.error(e); stage.innerHTML = '<p class="msg bad">Ups, este juego tuvo un problema.</p>'; }
  }

  function close() {
    if (ctx) { ctx.destroy(); ctx = null; }
    current = null;
    $('play').hidden = true; $('hub').hidden = false;
    renderStats(); renderGrid();
  }

  function route() {
    const id = location.hash.replace(/^#\//, '');
    id ? open(id) : close();
  }

  $('volver').onclick = () => { if (location.hash) location.hash = ''; else close(); };
  $('buscar').oninput = (e) => { q = e.target.value; renderGrid(); };
  window.addEventListener('hashchange', route);

  $('nombre').textContent = A.nombre;
  document.title = 'Los juegos de ' + A.nombre;
  $('saludo').textContent = saludo();
  renderStats(); renderChips(); renderGrid();
  route();
})();
