/* Juegos de ingenio */
(function () {
  const A = Antonia, { h, rnd, shuffle, fmtTime } = A.util;
  const BG = { sky: '#cfe1ff', blue: '#9cc9ff', pale: '#e3edff', navy: '#2f6bff', cyan: '#bfe9ff' };
  const timeFmt = (n) => fmtTime(n);

  /* Pequeño ayudante: botones de nivel */
  function levelButtons(parent, labels, current, onPick) {
    const row = h('div', 'row');
    labels.forEach((l, i) => {
      const b = h('button', 'btn' + (i === current ? '' : ' alt'), l);
      b.onclick = () => onPick(i);
      row.appendChild(b);
    });
    parent.appendChild(row);
  }

  /* ---------- 1. Rompecabezas ---------- */
  function drawScene(c) {
    const s = c.width, g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, s); sky.addColorStop(0, '#1b47c9'); sky.addColorStop(1, '#9cc9ff');
    g.fillStyle = sky; g.fillRect(0, 0, s, s);
    g.fillStyle = '#f1f6ff'; g.beginPath(); g.arc(s * .74, s * .24, s * .1, 0, 7); g.fill();
    g.fillStyle = 'rgba(241,246,255,.9)';
    [[.2, .2, .07], [.28, .18, .09], [.36, .21, .06], [.5, .38, .05], [.56, .36, .07]].forEach(([x, y, r]) => { g.beginPath(); g.arc(s * x, s * y, s * r, 0, 7); g.fill(); });
    g.fillStyle = '#0d2a7a'; g.beginPath(); g.moveTo(0, s * .7); g.quadraticCurveTo(s * .3, s * .45, s * .6, s * .7); g.quadraticCurveTo(s * .8, s * .55, s, s * .68); g.lineTo(s, s); g.lineTo(0, s); g.fill();
    g.fillStyle = '#0a1b4d'; g.beginPath(); g.moveTo(0, s * .82); g.quadraticCurveTo(s * .5, s * .66, s, s * .84); g.lineTo(s, s); g.lineTo(0, s); g.fill();
    g.fillStyle = '#f1f6ff'; g.fillRect(s * .4, s * .66, s * .2, s * .16);
    g.fillStyle = '#2f6bff'; g.beginPath(); g.moveTo(s * .37, s * .67); g.lineTo(s * .5, s * .55); g.lineTo(s * .63, s * .67); g.fill();
    g.fillStyle = '#0a1b4d'; g.fillRect(s * .47, s * .72, s * .06, s * .1);
    for (let i = 0; i < 14; i++) { g.fillStyle = '#f1f6ff'; g.fillRect(s * ((i * 37) % 100) / 100, s * (((i * 53) % 40) / 100 + .02), 3, 3); }
    g.strokeStyle = '#0a1b4d'; g.lineWidth = 6; g.strokeRect(0, 0, s, s);
    return c.toDataURL();
  }
  A.register({
    id: 'rompecabezas', name: 'Rompecabezas', cat: 'Ingenio', bg: BG.sky, lower: true, fmt: timeFmt, fmtScore: timeFmt,
    desc: 'Arma la imagen intercambiando piezas.', how: 'Toca una pieza y luego otra para intercambiarlas. Termina cuando la imagen esté completa.',
    icon: '<rect x="12" y="12" width="22" height="22" rx="3" fill="#2f6bff"/><rect x="38" y="12" width="22" height="22" rx="3" fill="#f1f6ff"/><rect x="12" y="38" width="22" height="22" rx="3" fill="#f1f6ff"/><rect x="38" y="38" width="22" height="22" rx="3" fill="#2f6bff"/><circle cx="36" cy="36" r="6" fill="#9cc9ff"/>',
    start(ctx) {
      const root = ctx.root; let n = 3, curTick = () => {};
      const cv = document.createElement('canvas'); cv.width = cv.height = 360; const img = drawScene(cv);
      function run() {
        root.innerHTML = '';
        levelButtons(root, ['3×3', '4×4', '5×5'], n - 3, (i) => { n = i + 3; run(); });
        const size = Math.min(420, window.innerWidth - 40);
        const board = h('div', 'grid-b'); board.style.cssText = `grid-template-columns:repeat(${n},1fr);width:${size}px;height:${size}px;gap:3px`;
        const msg = h('div', 'msg'); const pre = h('button', 'btn alt', 'Mezclar otra vez');
        root.append(board, msg, pre);
        let order, sel = -1, t0 = Date.now(), done = false, moves = 0;
        const mix = () => { do { order = shuffle([...Array(n * n).keys()]); } while (order.every((v, i) => v === i)); sel = -1; t0 = Date.now(); done = false; moves = 0; msg.textContent = ''; msg.className = 'msg'; draw(); };
        const draw = () => {
          board.innerHTML = '';
          order.forEach((p, i) => {
            const d = h('button', 'cellb'); const x = p % n, y = Math.floor(p / n);
            d.style.cssText = `background-image:url(${img});background-size:${n * 100}% ${n * 100}%;background-position:${n > 1 ? x / (n - 1) * 100 : 0}% ${y / (n - 1) * 100}%;padding:0;border-radius:4px;${i === sel ? 'outline:4px solid #f1f6ff;outline-offset:-4px;transform:scale(.93)' : ''}`;
            d.setAttribute('aria-label', 'Pieza ' + (i + 1));
            d.onclick = () => {
              if (done) return;
              if (sel < 0) sel = i;
              else { [order[sel], order[i]] = [order[i], order[sel]]; sel = -1; moves++; }
              draw();
              if (order.every((v, k) => v === k)) {
                done = true; const sec = Math.round((Date.now() - t0) / 1000);
                msg.textContent = `¡Lo lograste en ${fmtTime(sec)}! (${moves} movimientos)`; msg.className = 'msg ok'; ctx.record(sec); ctx.setScore(sec);
              }
            };
            board.appendChild(d);
          });
        };
        pre.onclick = mix; mix();
        curTick = () => { if (!done) ctx.setScore(Math.round((Date.now() - t0) / 1000)); };
      }
      ctx.timer(() => curTick(), 1000); run();
    }
  });

  /* ---------- 2. Puzzle deslizante ---------- */
  A.register({
    id: 'deslizante', name: 'Puzzle deslizante', cat: 'Ingenio', bg: BG.blue, lower: true,
    desc: 'Ordena los números moviendo el hueco.', how: 'Toca una ficha junto al hueco para moverla. También sirven las flechas. Gana quien use menos movimientos.',
    icon: '<rect x="10" y="10" width="52" height="52" rx="6" fill="#f1f6ff"/><rect x="14" y="14" width="14" height="14" fill="#2f6bff"/><rect x="29" y="14" width="14" height="14" fill="#2f6bff"/><rect x="44" y="14" width="14" height="14" fill="#2f6bff"/><rect x="14" y="29" width="14" height="14" fill="#2f6bff"/><rect x="29" y="29" width="14" height="14" fill="#2f6bff"/><rect x="14" y="44" width="14" height="14" fill="#2f6bff"/><rect x="44" y="44" width="14" height="14" fill="#2f6bff"/>',
    start(ctx) {
      const root = ctx.root; let n = 3, state, moves, done;
      const wrap = h('div'); wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:14px';
      root.appendChild(wrap);
      function run() {
        wrap.innerHTML = '';
        levelButtons(wrap, ['3×3', '4×4', '5×5'], n - 3, (i) => { n = i + 3; run(); });
        const size = Math.min(380, window.innerWidth - 40);
        const board = h('div', 'grid-b'); board.style.cssText = `grid-template-columns:repeat(${n},1fr);width:${size}px;height:${size}px`;
        const msg = h('div', 'msg'); wrap.append(board, msg);
        state = [...Array(n * n).keys()].map((v) => (v + 1) % (n * n)); // 0 = hueco, al final
        let blank = n * n - 1; moves = 0; done = false;
        for (let i = 0; i < n * n * 25; i++) {
          const nb = neighbors(blank); const m = nb[rnd(nb.length)];
          [state[blank], state[m]] = [state[m], state[blank]]; blank = m;
        }
        function neighbors(b) { const r = Math.floor(b / n), c = b % n, o = []; if (r > 0) o.push(b - n); if (r < n - 1) o.push(b + n); if (c > 0) o.push(b - 1); if (c < n - 1) o.push(b + 1); return o; }
        const draw = () => {
          board.innerHTML = '';
          state.forEach((v, i) => {
            const d = h('button', 'cellb', v || '');
            d.style.fontSize = (size / n * 0.4) + 'px';
            if (!v) { d.style.visibility = 'hidden'; } else { d.style.background = (v % 2 ? '#2f6bff' : '#1b47c9'); d.style.color = '#fff'; }
            d.onclick = () => move(i); board.appendChild(d);
          });
        };
        const move = (i) => {
          if (done || !neighbors(blank).includes(i)) return;
          [state[blank], state[i]] = [state[i], state[blank]]; blank = i; moves++; ctx.setScore(moves); draw();
          if (state.every((v, k) => v === (k + 1) % (n * n))) { done = true; msg.textContent = `¡Listo en ${moves} movimientos!`; msg.className = 'msg ok'; ctx.record(moves); }
        };
        ctx.setScore(0); draw();
        run.move = (dir) => { // la flecha mueve la ficha hacia esa dirección
          const r = Math.floor(blank / n), c = blank % n;
          const t = { left: [r, c + 1], right: [r, c - 1], up: [r + 1, c], down: [r - 1, c] }[dir];
          if (t && t[0] >= 0 && t[0] < n && t[1] >= 0 && t[1] < n) move(t[0] * n + t[1]);
        };
      }
      run(); ctx.keys((d) => run.move && run.move(d));
    }
  });

  /* ---------- 3. Memoria de cartas ---------- */
  A.register({
    id: 'memoria', name: 'Memoria de cartas', cat: 'Ingenio', bg: BG.pale, lower: true,
    desc: 'Encuentra todas las parejas.', how: 'Voltea dos cartas. Si son iguales se quedan; si no, recuerda dónde estaban.',
    icon: '<rect x="10" y="14" width="24" height="34" rx="4" fill="#2f6bff" transform="rotate(-8 22 31)"/><rect x="36" y="18" width="24" height="34" rx="4" fill="#f1f6ff" transform="rotate(8 48 35)"/><path d="M48 28l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#9cc9ff"/>',
    start(ctx) {
      const root = ctx.root; let lv = 1;
      const SY = ['★', '♥', '☾', '♪', '✿', '☀', '❄', '☂', '⚓', '✈', '☘', '♞', '♛', '✦', '☕', '♣', '⚑', '✂'];
      function run() {
        root.innerHTML = '';
        levelButtons(root, ['Fácil', 'Medio', 'Difícil'], lv, (i) => { lv = i; run(); });
        const [cols, rows] = [[4, 3], [4, 4], [6, 5]][lv], pairs = cols * rows / 2;
        const size = Math.min(520, window.innerWidth - 24);
        const board = h('div', 'grid-b'); board.style.cssText = `grid-template-columns:repeat(${cols},1fr);width:${size}px;gap:${lv === 2 ? 5 : 8}px`;
        const msg = h('div', 'msg'); root.append(board, msg);
        const deck = shuffle(shuffle(SY).slice(0, pairs).flatMap((s) => [s, s]));
        let open = [], matched = 0, moves = 0, lock = false; ctx.setScore(0);
        deck.forEach((s) => {
          const c = h('button', 'cellb'); c.style.cssText = `font-size:${size / cols * (lv === 2 ? .38 : .45)}px;background:#1b47c9;color:#1b47c9;transition:transform .2s,background .2s`;
          c.dataset.s = s; c.setAttribute('aria-label', 'Carta');
          c.onclick = () => {
            if (lock || c.dataset.up || c.dataset.ok) return;
            c.dataset.up = 1; c.style.background = '#f1f6ff'; c.style.color = '#0a1b4d'; c.textContent = s; open.push(c);
            if (open.length === 2) {
              moves++; ctx.setScore(moves); const [a, b] = open;
              if (a.dataset.s === b.dataset.s) {
                [a, b].forEach((x) => { x.dataset.ok = 1; x.style.background = '#9cc9ff'; delete x.dataset.up; }); open = []; matched++;
                if (matched === pairs) { msg.textContent = `¡Todas las parejas en ${moves} intentos!`; msg.className = 'msg ok'; ctx.record(moves + lv * 1000 * 0); }
              } else {
                lock = true; ctx.later(() => { [a, b].forEach((x) => { delete x.dataset.up; x.style.background = '#1b47c9'; x.style.color = '#1b47c9'; x.textContent = ''; }); open = []; lock = false; }, 800);
              }
            }
          };
          board.appendChild(c);
        });
      }
      run();
    }
  });

  /* ---------- 4. Sudoku ---------- */
  A.register({
    id: 'sudoku', name: 'Sudoku', cat: 'Ingenio', bg: BG.cyan, lower: true, fmt: timeFmt, fmtScore: timeFmt,
    desc: 'Completa la cuadrícula del 1 al 9.', how: 'Elige una casilla y toca un número. Cada fila, columna y cuadro de 3×3 lleva del 1 al 9 sin repetir.',
    icon: '<rect x="10" y="10" width="52" height="52" rx="4" fill="#f1f6ff"/><path d="M27 10v52M45 10v52M10 27h52M10 45h52" stroke-width="2"/><text x="19" y="23" font-size="12" font-weight="800" fill="#2f6bff" stroke="none" text-anchor="middle">5</text><text x="36" y="40" font-size="12" font-weight="800" fill="#0a1b4d" stroke="none" text-anchor="middle">3</text><text x="53" y="57" font-size="12" font-weight="800" fill="#2f6bff" stroke="none" text-anchor="middle">8</text>',
    start(ctx) {
      const root = ctx.root; let lvl = 0, curPut = () => {}, curTick = () => {};
      ctx.listen(window, 'keydown', (e) => { if (e.key >= '1' && e.key <= '9') curPut(+e.key); else if (e.key === 'Backspace' || e.key === '0') curPut(0); });
      ctx.timer(() => curTick(), 1000);
      function gen(k) {
        const base = 3, side = 9, pat = (r, c) => (base * (r % base) + Math.floor(r / base) + c) % side;
        const shuf = (a) => shuffle(a), rb = shuf([0, 1, 2]), rows = [], cols = [];
        shuf([0, 1, 2]).forEach((g) => rb.forEach((r) => rows.push(g * 3 + r)));
        shuf([0, 1, 2]).forEach((g) => shuf([0, 1, 2]).forEach((c) => cols.push(g * 3 + c)));
        const nums = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        const sol = rows.map((r) => cols.map((c) => nums[pat(r, c)]));
        const puz = sol.map((r) => r.slice()); let rem = k;
        const cells = shuffle([...Array(81).keys()]);
        for (const i of cells) { if (rem-- <= 0) break; puz[Math.floor(i / 9)][i % 9] = 0; }
        return { sol, puz };
      }
      function run() {
        root.innerHTML = '';
        levelButtons(root, ['Fácil', 'Medio', 'Difícil'], lvl, (i) => { lvl = i; run(); });
        const { sol, puz } = gen([38, 46, 52][lvl]);
        const g = puz.map((r) => r.slice()), given = puz.map((r) => r.map((v) => v > 0));
        let sel = null, mistakes = 0, t0 = Date.now(), done = false;
        const size = Math.min(430, window.innerWidth - 20);
        const board = h('div'); board.style.cssText = `display:grid;grid-template-columns:repeat(9,1fr);width:${size}px;border:3px solid #0a1b4d;border-radius:8px;overflow:hidden;background:#0a1b4d;gap:1px`;
        const msg = h('div', 'msg'); const padRow = h('div', 'row'); padRow.style.maxWidth = size + 'px';
        root.append(board, padRow, msg);
        const draw = () => {
          board.innerHTML = '';
          for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
            const v = g[r][c], d = h('button', '', v || '');
            const bad = v && !given[r][c] && v !== sol[r][c];
            const same = sel && v && g[sel[0]][sel[1]] === v;
            const inLine = sel && (sel[0] === r || sel[1] === c || (Math.floor(sel[0] / 3) === Math.floor(r / 3) && Math.floor(sel[1] / 3) === Math.floor(c / 3)));
            d.style.cssText = `aspect-ratio:1;font-weight:${given[r][c] ? 800 : 600};font-size:${size / 9 * .5}px;color:${bad ? '#d6404a' : given[r][c] ? '#0a1b4d' : '#1b47c9'};background:${sel && sel[0] === r && sel[1] === c ? '#9cc9ff' : same ? '#bfe9ff' : inLine ? '#e3edff' : '#fff'};${c % 3 === 2 && c < 8 ? 'margin-right:2px;' : ''}${r % 3 === 2 && r < 8 ? 'margin-bottom:2px;' : ''}`;
            d.onclick = () => { sel = [r, c]; draw(); };
            board.appendChild(d);
          }
        };
        const put = (n) => {
          if (!sel || done || given[sel[0]][sel[1]]) return;
          g[sel[0]][sel[1]] = n;
          if (n && n !== sol[sel[0]][sel[1]]) { mistakes++; msg.textContent = `Errores: ${mistakes}`; msg.className = 'msg bad'; } else msg.textContent = '';
          draw();
          if (g.every((row, r) => row.every((v, c) => v === sol[r][c]))) { done = true; const s = Math.round((Date.now() - t0) / 1000); msg.textContent = `¡Sudoku resuelto en ${fmtTime(s)}!`; msg.className = 'msg ok'; ctx.record(s + (lvl === 0 ? 0 : 0)); }
        };
        for (let n = 1; n <= 9; n++) { const b = h('button', 'key', n); b.onclick = () => put(n); padRow.appendChild(b); }
        const er = h('button', 'key', '⌫'); er.onclick = () => put(0); padRow.appendChild(er);
        curPut = put; curTick = () => { if (!done) ctx.setScore(Math.round((Date.now() - t0) / 1000)); };
        draw();
      }
      run();
    }
  });

  /* ---------- 5. Sopa de letras ---------- */
  const SOPAS = [
    ['AZUL', 'CIELO', 'ESTRELLA', 'LUNA', 'OCEANO', 'NUBE', 'MAR', 'ONDA'],
    ['MUSICA', 'BAILAR', 'CANTAR', 'GUITARRA', 'RITMO', 'MELODIA', 'PIANO', 'CORO'],
    ['SOL', 'PLAYA', 'ARENA', 'BRISA', 'VERANO', 'ISLA', 'CORAL', 'OLAS'],
    ['LIBRO', 'LECTURA', 'CUENTO', 'POEMA', 'PAGINA', 'TINTA', 'LETRA', 'NOVELA']
  ];
  A.register({
    id: 'sopa', name: 'Sopa de letras', cat: 'Palabras', bg: BG.sky, lower: true, fmt: timeFmt, fmtScore: timeFmt,
    desc: 'Encuentra las palabras escondidas.', how: 'Toca la primera letra de una palabra y luego la última. Pueden estar en horizontal, vertical o diagonal.',
    icon: '<rect x="10" y="10" width="52" height="52" rx="6" fill="#f1f6ff"/><text x="36" y="30" font-size="13" font-weight="800" fill="#0a1b4d" stroke="none" text-anchor="middle">A B C</text><rect x="14" y="34" width="44" height="12" rx="6" fill="#9cc9ff"/><text x="36" y="44" font-size="13" font-weight="800" fill="#0a1b4d" stroke="none" text-anchor="middle">M A R</text><text x="36" y="58" font-size="13" font-weight="800" fill="#2f6bff" stroke="none" text-anchor="middle">S O L</text>',
    start(ctx) {
      const root = ctx.root, N = 10; let curTick = () => {}; ctx.timer(() => curTick(), 1000);
      let sopaIdx = rnd(SOPAS.length);
      function build(words) {
        const grid = Array.from({ length: N }, () => Array(N).fill('')), dirs = [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0], [1, -1]];
        const placed = [];
        for (const w of words) {
          for (let tries = 0; tries < 200; tries++) {
            const [dr, dc] = dirs[rnd(dirs.length)], r = rnd(N), c = rnd(N), er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
            if (er < 0 || er >= N || ec < 0 || ec >= N) continue;
            let ok = true; for (let i = 0; i < w.length; i++) { const x = grid[r + dr * i][c + dc * i]; if (x && x !== w[i]) { ok = false; break; } }
            if (!ok) continue;
            for (let i = 0; i < w.length; i++) grid[r + dr * i][c + dc * i] = w[i];
            placed.push({ w, r, c, dr, dc }); break;
          }
        }
        const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        grid.forEach((row) => row.forEach((_, i) => { if (!row[i]) row[i] = L[rnd(26)]; }));
        return { grid, placed };
      }
      function run() {
        root.innerHTML = '';
        const { grid, placed } = build(SOPAS[sopaIdx]);
        const found = new Set(), foundCells = new Set(); let start = null, t0 = Date.now(), done = false;
        const size = Math.min(400, window.innerWidth - 24);
        const board = h('div'); board.style.cssText = `display:grid;grid-template-columns:repeat(${N},1fr);gap:2px;width:${size}px`;
        const list = h('div', 'row'); const msg = h('div', 'msg'); const nx = h('button', 'btn alt', 'Otra sopa');
        root.append(board, list, msg, nx);
        const draw = () => {
          board.innerHTML = '';
          grid.forEach((row, r) => row.forEach((ch, c) => {
            const k = r * N + c, d = h('button', 'cellb', ch);
            d.style.cssText = `font-size:${size / N * .5}px;border-radius:6px;background:${foundCells.has(k) ? '#9cc9ff' : start && start[0] === r && start[1] === c ? '#2f6bff' : '#fff'};color:${start && start[0] === r && start[1] === c ? '#fff' : '#0a1b4d'}`;
            d.onclick = () => tap(r, c); board.appendChild(d);
          }));
          list.innerHTML = '';
          placed.forEach((p) => list.appendChild(h('span', 'stat', found.has(p.w) ? `<s>${p.w}</s>` : p.w)));
        };
        const tap = (r, c) => {
          if (done) return;
          if (!start) { start = [r, c]; draw(); return; }
          const hit = placed.find((p) => !found.has(p.w) && ((p.r === start[0] && p.c === start[1] && p.r + p.dr * (p.w.length - 1) === r && p.c + p.dc * (p.w.length - 1) === c) || (p.r + p.dr * (p.w.length - 1) === start[0] && p.c + p.dc * (p.w.length - 1) === start[1] && p.r === r && p.c === c)));
          start = null;
          if (hit) { found.add(hit.w); for (let i = 0; i < hit.w.length; i++) foundCells.add((hit.r + hit.dr * i) * N + hit.c + hit.dc * i); ctx.beep(660, .1); }
          draw();
          if (found.size === placed.length) { done = true; const s = Math.round((Date.now() - t0) / 1000); msg.textContent = `¡Todas las palabras en ${fmtTime(s)}!`; msg.className = 'msg ok'; ctx.record(s); }
        };
        nx.onclick = () => { sopaIdx = (sopaIdx + 1) % SOPAS.length; run(); };
        curTick = () => { if (!done) ctx.setScore(Math.round((Date.now() - t0) / 1000)); };
        draw();
      }
      run();
    }
  });

  /* ---------- 6. Apaga las luces ---------- */
  A.register({
    id: 'luces', name: 'Apaga las luces', cat: 'Ingenio', bg: BG.navy, lower: true,
    desc: 'Deja todo el tablero apagado.', how: 'Cada toque cambia esa luz y las cuatro de sus lados. Apaga todas con los menos movimientos posibles.',
    icon: '<rect x="10" y="10" width="52" height="52" rx="6" fill="#0a1b4d"/><circle cx="24" cy="24" r="6" fill="#9cc9ff"/><circle cx="48" cy="24" r="6" fill="#2f6bff"/><circle cx="36" cy="36" r="6" fill="#9cc9ff"/><circle cx="24" cy="48" r="6" fill="#2f6bff"/><circle cx="48" cy="48" r="6" fill="#9cc9ff"/>',
    start(ctx) {
      const root = ctx.root, N = 5;
      function run() {
        root.innerHTML = '';
        const s = Array.from({ length: N }, () => Array(N).fill(false));
        const flip = (r, c) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const y = r + a, x = c + b; if (y >= 0 && y < N && x >= 0 && x < N) s[y][x] = !s[y][x]; });
        for (let i = 0; i < 12; i++) flip(rnd(N), rnd(N));
        if (s.flat().every((v) => !v)) flip(2, 2);
        let moves = 0, done = false; ctx.setScore(0);
        const size = Math.min(360, window.innerWidth - 40);
        const board = h('div', 'grid-b'); board.style.cssText = `grid-template-columns:repeat(${N},1fr);width:${size}px;gap:6px`;
        const msg = h('div', 'msg'), again = h('button', 'btn alt', 'Nuevo tablero'); again.onclick = run;
        root.append(board, msg, again);
        const draw = () => {
          board.innerHTML = '';
          s.forEach((row, r) => row.forEach((on, c) => {
            const b = h('button', 'cellb'); b.style.cssText = `border-radius:14px;background:${on ? '#9cc9ff' : '#0d2260'};box-shadow:${on ? '0 0 16px #9cc9ff' : 'none'}`;
            b.setAttribute('aria-label', on ? 'Luz encendida' : 'Luz apagada');
            b.onclick = () => { if (done) return; flip(r, c); moves++; ctx.setScore(moves); draw(); if (s.flat().every((v) => !v)) { done = true; msg.textContent = `¡Todo apagado en ${moves} movimientos!`; msg.className = 'msg ok'; ctx.record(moves); } };
            board.appendChild(b);
          }));
        };
        draw();
      }
      run();
    }
  });

  /* ---------- 7. Torre de Hanoi ---------- */
  A.register({
    id: 'hanoi', name: 'Torre de Hanoi', cat: 'Ingenio', bg: BG.pale, lower: true, fmt: (n) => (n === 1 ? 'perfecto' : '+' + (n - 1)),
    desc: 'Pasa los discos a otra varilla.', how: 'Toca una varilla para tomar el disco de arriba y otra para soltarlo. Nunca pongas uno grande sobre uno pequeño.',
    icon: '<rect x="8" y="56" width="56" height="6" rx="3" fill="#0a1b4d"/><rect x="34" y="14" width="4" height="42" fill="#0a1b4d"/><rect x="18" y="46" width="36" height="8" rx="4" fill="#2f6bff"/><rect x="24" y="36" width="24" height="8" rx="4" fill="#9cc9ff"/><rect x="29" y="26" width="14" height="8" rx="4" fill="#f1f6ff"/>',
    start(ctx) {
      const root = ctx.root; let n = 4;
      function run() {
        root.innerHTML = '';
        levelButtons(root, ['3 discos', '4 discos', '5 discos', '6 discos'], n - 3, (i) => { n = i + 3; run(); });
        const pegs = [[...Array(n).keys()].map((i) => n - i), [], []]; let hold = null, moves = 0, done = false; ctx.setScore(0);
        const msg = h('div', 'msg'), wrap = h('div'); wrap.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(480px,94vw)';
        root.append(wrap, msg);
        const draw = () => {
          wrap.innerHTML = '';
          pegs.forEach((p, i) => {
            const b = h('button'); b.style.cssText = `height:${n * 30 + 50}px;display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-start;gap:2px;padding-bottom:6px;background:${hold === i ? '#cfe1ff' : '#f1f6ff'};border:2px solid #0a1b4d;border-radius:12px;position:relative;box-shadow:3px 3px 0 #0a1b4d`;
            b.setAttribute('aria-label', 'Varilla ' + (i + 1));
            b.insertAdjacentHTML('beforeend', `<span style="position:absolute;bottom:0;top:12px;width:6px;background:#0a1b4d;border-radius:3px"></span>`);
            p.forEach((d, k) => { const top = hold === i && k === p.length - 1; b.insertAdjacentHTML('beforeend', `<span style="position:relative;z-index:1;width:${30 + d * (60 / n) * 1.0}%;height:26px;border-radius:13px;border:2px solid #0a1b4d;background:hsl(${215 - d * 6},85%,${70 - d * 5}%);${top ? 'transform:translateY(-8px)' : ''}"></span>`); });
            b.onclick = () => click(i); wrap.appendChild(b);
          });
        };
        const click = (i) => {
          if (done) return;
          if (hold === null) { if (pegs[i].length) hold = i; }
          else {
            if (hold !== i) {
              const d = pegs[hold][pegs[hold].length - 1], top = pegs[i][pegs[i].length - 1];
              if (!top || d < top) { pegs[i].push(pegs[hold].pop()); moves++; ctx.setScore(moves); }
              else { msg.textContent = 'Ese disco no cabe ahí'; msg.className = 'msg bad'; ctx.later(() => { msg.textContent = ''; }, 1200); }
            }
            hold = null;
          }
          draw();
          if (pegs[2].length === n) { done = true; const best = 2 ** n - 1; msg.textContent = `¡Resuelto en ${moves} movimientos! (mínimo posible: ${best})`; msg.className = 'msg ok'; ctx.record(moves - best + 1); }
        };
        draw();
      }
      run();
    }
  });

  /* ---------- 8. Inunda el tablero ---------- */
  A.register({
    id: 'inunda', name: 'Inunda el tablero', cat: 'Ingenio', bg: BG.blue,
    desc: 'Pinta todo del mismo color.', how: 'Empiezas desde la esquina superior izquierda. Elige un color para expandir tu zona. Tienes pocos movimientos.',
    icon: '<rect x="10" y="10" width="52" height="52" rx="6" fill="#f1f6ff"/><rect x="10" y="10" width="26" height="26" fill="#2f6bff"/><rect x="36" y="10" width="26" height="13" fill="#2f6bff"/><rect x="10" y="36" width="13" height="26" fill="#9cc9ff"/><rect x="36" y="36" width="26" height="26" fill="#0a1b4d"/>',
    start(ctx) {
      const root = ctx.root, N = 12, MAX = 22, COL = ['#0a1b4d', '#2f6bff', '#9cc9ff', '#00a6d6', '#6a5cff', '#f1f6ff'];
      function run() {
        root.innerHTML = '';
        const g = Array.from({ length: N }, () => Array.from({ length: N }, () => rnd(6)));
        let left = MAX, done = false; ctx.setScore(left);
        const size = Math.min(380, window.innerWidth - 36);
        const board = h('div'); board.style.cssText = `display:grid;grid-template-columns:repeat(${N},1fr);width:${size}px;border:3px solid #0a1b4d;border-radius:8px;overflow:hidden`;
        const pal = h('div', 'row'), msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Nuevo tablero'); nw.onclick = run;
        root.append(board, pal, msg, nw);
        const draw = () => { board.innerHTML = ''; g.forEach((r) => r.forEach((v) => { const c = h('div'); c.style.cssText = `aspect-ratio:1;background:${COL[v]}`; board.appendChild(c); })); };
        const fill = (c) => {
          const old = g[0][0]; if (c === old || done) return;
          const st = [[0, 0]]; const seen = new Set();
          while (st.length) { const [r, q] = st.pop(), k = r * N + q; if (seen.has(k) || r < 0 || q < 0 || r >= N || q >= N || g[r][q] !== old) continue; seen.add(k); g[r][q] = c; st.push([r + 1, q], [r - 1, q], [r, q + 1], [r, q - 1]); }
          left--; ctx.setScore(left); draw();
          if (g.every((r) => r.every((v) => v === c))) { done = true; msg.textContent = `¡Lo lograste con ${left} movimientos de sobra!`; msg.className = 'msg ok'; ctx.record(left + 1); }
          else if (left <= 0) { done = true; msg.textContent = 'Se acabaron los movimientos'; msg.className = 'msg bad'; }
        };
        COL.forEach((c, i) => { const b = h('button', 'key'); b.style.cssText = `background:${c};width:46px;height:46px;border-radius:50%`; b.setAttribute('aria-label', 'Color ' + (i + 1)); b.onclick = () => fill(i); pal.appendChild(b); });
        draw();
      }
      run();
    }
  });
})();
