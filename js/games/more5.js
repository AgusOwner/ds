/* Puzzles nuevos: Sokoban, Conecta colores, Conecta parejas */
(function () {
  const A = Antonia, { h, rnd, shuffle, pick, fmtTime } = A.util;
  const BG = { sky: '#cfe1ff', blue: '#9cc9ff', pale: '#e3edff', navy: '#2f6bff', cyan: '#bfe9ff' };
  const INK = '#0a1b4d', PAPER = '#f1f6ff', SKY = '#9cc9ff', COB = '#2f6bff';
  const lvlBtns = (parent, labels, cur, on) => { const r = h('div', 'row'); labels.forEach((l, i) => { const b = h('button', 'btn' + (i === cur ? '' : ' alt'), l); b.onclick = () => on(i); r.appendChild(b); }); parent.appendChild(r); };

  /* ======================= SOKOBAN ======================= */
  A.register({
    id: 'sokoban', name: 'Empuja las cajas', cat: 'Ingenio', bg: BG.pale,
    desc: 'Lleva cada caja a su lugar marcado.', how: 'Mueve con las flechas, deslizando el dedo o los botones. Solo puedes empujar una caja a la vez y no puedes jalarlas. Cada rompecabezas es nuevo y siempre tiene solución. Si te atascas, deshaz el movimiento.',
    icon: '<rect x="10" y="10" width="52" height="52" rx="4" fill="#cfe1ff"/><rect x="18" y="22" width="20" height="20" fill="#2f6bff"/><path d="M18 22l20 20M38 22L18 42" fill="none" stroke-width="2"/><circle cx="52" cy="50" r="5" fill="none" stroke-dasharray="3 2"/><circle cx="52" cy="22" r="6" fill="#0a1b4d"/>',
    start(ctx) {
      const root = ctx.root, S = 8; let lv = 0, solved = 0, cur = () => {}; ctx.keys((d) => cur(d));
      function gen(k) {
        for (let tries = 0; tries < 400; tries++) {
          const wall = Array.from({ length: S }, (_, r) => Array.from({ length: S }, (_, c) => r === 0 || c === 0 || r === S - 1 || c === S - 1));
          for (let i = 0; i < 4 + rnd(4); i++) wall[1 + rnd(S - 2)][1 + rnd(S - 2)] = true;
          const free = []; for (let r = 1; r < S - 1; r++) for (let c = 1; c < S - 1; c++) if (!wall[r][c]) free.push([r, c]);
          if (free.length < k + 12) continue; const sh = shuffle(free); const goals = sh.slice(0, k).map(([r, c]) => [r, c]); let boxes = goals.map((g) => g.slice()); let pr = sh[k][0], pc = sh[k][1]; const bx = (r, c) => boxes.findIndex((b) => b[0] === r && b[1] === c);
          if (bx(pr, pc) >= 0) continue;
          for (let st = 0; st < 260; st++) { const [dr, dc] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), nr = pr + dr, nc = pc + dc; if (wall[nr][nc] || bx(nr, nc) >= 0) continue; const behind = bx(pr - dr, pc - dc); if (behind >= 0 && Math.random() < .8) { boxes[behind] = [pr, pc]; } pr = nr; pc = nc; }
          const off = boxes.filter((b) => !goals.some((g) => g[0] === b[0] && g[1] === b[1])).length; if (off < k) continue;
          const stuck = boxes.some(([r, c]) => (wall[r - 1][c] || wall[r + 1][c]) && (wall[r][c - 1] || wall[r][c + 1]) && !goals.some((g) => g[0] === r && g[1] === c)); if (stuck) continue;
          return { wall, goals, boxes, pr, pc };
        }
        return null;
      }
      function run() {
        root.innerHTML = ''; lvlBtns(root, ['2 cajas', '3 cajas', '4 cajas'], lv, (i) => { lv = i; run(); });
        let L = null; while (!L) L = gen(2 + lv); const wall = L.wall, goals = L.goals; let boxes = L.boxes.map((b) => b.slice()), p = [L.pr, L.pc], moves = 0, done = false; const hist = [];
        const size = Math.min(380, window.innerWidth - 24), cs = size / S; const bd = h('div'); bd.style.cssText = `display:grid;grid-template-columns:repeat(${S},1fr);width:${size}px;border:3px solid ${INK};border-radius:8px;overflow:hidden;touch-action:none;box-shadow:4px 4px 0 ${INK}`;
        const info = h('div', 'stat'), msg = h('div', 'msg'), row = h('div', 'row'), und = h('button', 'btn alt', 'Deshacer'), nw = h('button', 'btn alt', 'Otro rompecabezas'), rs = h('button', 'btn alt', 'Reiniciar'); row.append(und, rs, nw);
        root.append(info, bd, msg, ctx.dpad((d) => mv(d)), row);
        const isGoal = (r, c) => goals.some((g) => g[0] === r && g[1] === c), boxAt = (r, c) => boxes.findIndex((b) => b[0] === r && b[1] === c);
        const draw = () => { bd.innerHTML = ''; for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) { const d = h('div'); d.style.cssText = `aspect-ratio:1;position:relative;background:${wall[r][c] ? '#1b47c9' : (r + c) % 2 ? '#e3edff' : '#d5e3fb'};${wall[r][c] ? 'border:2px solid #0a1b4d;box-sizing:border-box' : ''}`;
            if (isGoal(r, c)) d.innerHTML += `<i style="position:absolute;inset:32%;border-radius:50%;border:3px dashed ${COB}"></i>`;
            if (boxAt(r, c) >= 0) d.innerHTML += `<i style="position:absolute;inset:10%;border-radius:6px;background:${isGoal(r, c) ? '#00c2d6' : COB};border:3px solid ${INK};display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800;font-size:${cs * .4}px">${isGoal(r, c) ? '✓' : '✕'}</i>`;
            if (p[0] === r && p[1] === c) d.innerHTML += `<i style="position:absolute;inset:14%;border-radius:50%;background:${INK};border:3px solid #fff"></i>`;
            bd.appendChild(d); } info.textContent = `Movimientos: ${moves} · Resueltos: ${solved}`; };
        const mv = (d) => { if (done) return; const [dr, dc] = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[d] || [0, 0]; if (!dr && !dc) return; const nr = p[0] + dr, nc = p[1] + dc; if (wall[nr][nc]) return; const bi = boxAt(nr, nc); const snap = { p: p.slice(), boxes: boxes.map((b) => b.slice()) };
          if (bi >= 0) { const br = nr + dr, bc = nc + dc; if (wall[br][bc] || boxAt(br, bc) >= 0) return; boxes[bi] = [br, bc]; } hist.push(snap); p = [nr, nc]; moves++; draw();
          if (boxes.every((b) => isGoal(b[0], b[1]))) { done = true; solved++; ctx.setScore(solved); ctx.record(solved); msg.textContent = `¡Resuelto en ${moves} movimientos!`; msg.className = 'msg ok'; ctx.beep(660, .15); ctx.later(run, 1600); } };
        und.onclick = () => { if (done || !hist.length) return; const s = hist.pop(); p = s.p; boxes = s.boxes; moves = Math.max(0, moves - 1); draw(); };
        const keep = L; rs.onclick = () => { boxes = keep.boxes.map((b) => b.slice()); p = [keep.pr, keep.pc]; moves = 0; hist.length = 0; done = false; msg.textContent = ''; draw(); }; nw.onclick = run;
        cur = mv; ctx.swipe(bd, mv); ctx.setScore(solved); draw();
      }
      run();
    }
  });

  /* ======================= CONECTA COLORES (Flow) ======================= */
  const FC = ['#2f6bff', '#00c2d6', '#8a6cff', '#f1f6ff', '#ff8a3d', '#e84855', '#7fd957', '#ffd34d'];
  A.register({
    id: 'flow', name: 'Conecta colores', cat: 'Ingenio', bg: BG.cyan,
    desc: 'Une cada par de puntos sin que los caminos se crucen.', how: 'Arrastra desde un punto hasta el otro del mismo color. Los caminos no pueden cruzarse, y para ganar tienes que llenar todas las casillas del tablero. Si cruzas otro camino, lo cortas.',
    icon: '<circle cx="16" cy="16" r="6" fill="#2f6bff"/><circle cx="56" cy="56" r="6" fill="#2f6bff"/><path d="M16 16v26h24v14h16" stroke="#2f6bff" stroke-width="7" fill="none"/><circle cx="56" cy="16" r="6" fill="#f1f6ff"/><circle cx="16" cy="56" r="6" fill="#f1f6ff"/>',
    start(ctx) {
      const root = ctx.root; let lv = 1, solved = 0;
      function genPaths(n, k) {
        let path = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) path.push(r % 2 ? r * n + (n - 1 - c) : r * n + c);
        const nb = (i) => { const r = Math.floor(i / n), c = i % n, o = []; if (r > 0) o.push(i - n); if (r < n - 1) o.push(i + n); if (c > 0) o.push(i - 1); if (c < n - 1) o.push(i + 1); return o; };
        for (let it = 0; it < n * n * 40; it++) { if (Math.random() < .5) path.reverse(); const head = path[path.length - 1], opts = nb(head).filter((x) => x !== path[path.length - 2]); const x = pick(opts), idx = path.indexOf(x); path = path.slice(0, idx + 1).concat(path.slice(idx + 1).reverse()); }
        const total = n * n; const cuts = new Set(); while (cuts.size < k - 1) { const cpt = 2 + rnd(total - 3); if ([...cuts].every((q) => Math.abs(q - cpt) >= 3) && cpt >= 3 && total - cpt >= 3) cuts.add(cpt); }
        const sorted = [...cuts].sort((a, b) => a - b), segs = []; let st = 0; sorted.concat([total]).forEach((e) => { segs.push(path.slice(st, e)); st = e; }); return segs;
      }
      function run() {
        root.innerHTML = ''; lvlBtns(root, ['5×5', '6×6', '7×7'], lv, (i) => { lv = i; run(); });
        const n = 5 + lv, k = 4 + lv; const segs = genPaths(n, k), dotAt = Array(n * n).fill(-1); const ends = segs.map((s) => [s[0], s[s.length - 1]]); ends.forEach((e, i) => { dotAt[e[0]] = i; dotAt[e[1]] = i; });
        const paths = ends.map(() => []), owner = Array(n * n).fill(-1); let drawing = -1, done = false;
        const size = Math.min(380, window.innerWidth - 24), cs = size / n; const cv = document.createElement('canvas'); cv.width = cv.height = 600; cv.className = 'game'; cv.style.cssText = `width:${size}px;height:${size}px;touch-action:none;background:#0d2260`;
        const info = h('div', 'stat'), msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Otro tablero'); nw.onclick = run; root.append(info, cv, msg, nw); const g = cv.getContext('2d'), U = 600 / n;
        const complete = (i) => paths[i].length > 1 && paths[i][0] !== undefined && ends[i].includes(paths[i][0]) && ends[i].includes(paths[i][paths[i].length - 1]) && paths[i][0] !== paths[i][paths[i].length - 1];
        const draw = () => { g.fillStyle = '#0d2260'; g.fillRect(0, 0, 600, 600); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * U, 0); g.lineTo(i * U, 600); g.moveTo(0, i * U); g.lineTo(600, i * U); g.stroke(); }
          paths.forEach((p, i) => { if (p.length < 1) return; g.strokeStyle = FC[i]; g.lineWidth = U * .38; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = .95; g.beginPath(); p.forEach((q, j) => { const x = (q % n + .5) * U, y = (Math.floor(q / n) + .5) * U; j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.globalAlpha = 1; });
          ends.forEach((e, i) => e.forEach((q) => { g.fillStyle = FC[i]; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc((q % n + .5) * U, (Math.floor(q / n) + .5) * U, U * .3, 0, 7); g.fill(); g.stroke(); }));
          const filled = owner.filter((v) => v >= 0).length, conn = ends.filter((_, i) => complete(i)).length; info.textContent = `Conectados ${conn}/${k} · Casillas ${filled}/${n * n}`; };
        const clearPath = (i, from) => { for (let j = from; j < paths[i].length; j++) owner[paths[i][j]] = -1; paths[i].length = from; };
        const cellAt = (e) => { const r = cv.getBoundingClientRect(); const x = Math.floor((e.clientX - r.left) / r.width * n), y = Math.floor((e.clientY - r.top) / r.height * n); return x >= 0 && y >= 0 && x < n && y < n ? y * n + x : -1; };
        const adj = (a, b) => (Math.abs(a - b) === n) || (Math.abs(a - b) === 1 && Math.floor(a / n) === Math.floor(b / n));
        cv.onpointerdown = (e) => { e.preventDefault(); if (done) return; const q = cellAt(e); if (q < 0) return; cv.setPointerCapture(e.pointerId);
          if (dotAt[q] >= 0) { drawing = dotAt[q]; clearPath(drawing, 0); paths[drawing] = [q]; owner[q] = drawing; } else if (owner[q] >= 0) { const i = owner[q], idx = paths[i].indexOf(q); clearPath(i, idx + 1); drawing = i; } else drawing = -1; draw(); };
        cv.onpointermove = (e) => { if (drawing < 0 || done) return; const q = cellAt(e); const p = paths[drawing]; if (q < 0 || !p.length) return; const last = p[p.length - 1]; if (q === last || !adj(q, last)) return;
          const closed = p.length > 1 && dotAt[last] === drawing && last !== p[0]; if (closed) return;
          const idx = p.indexOf(q); if (idx >= 0) { clearPath(drawing, idx + 1); draw(); return; }
          if (dotAt[q] >= 0 && dotAt[q] !== drawing) return;
          if (owner[q] >= 0 && owner[q] !== drawing) { const o = owner[q], at = paths[o].indexOf(q); clearPath(o, at); }
          p.push(q); owner[q] = drawing; if (dotAt[q] === drawing) { ctx.beep(600, .08); } draw();
          if (ends.every((_, i) => complete(i)) && owner.every((v) => v >= 0)) { done = true; drawing = -1; solved++; ctx.setScore(solved); ctx.record(solved); msg.textContent = '¡Tablero completo!'; msg.className = 'msg ok'; ctx.beep(700, .2); ctx.later(run, 1600); } };
        cv.onpointerup = () => { drawing = -1; }; ctx.setScore(solved); draw();
      }
      run();
    }
  });

  /* ======================= CONECTA PAREJAS (tipo Mahjong) ======================= */
  const SYM = ['★', '♥', '♦', '♣', '♠', '☀', '☾', '♪', '✿', '⚑', '✈', '☂'], SCOL = ['#2f6bff', '#e84855', '#00a6d6', '#0a1b4d', '#6a5cff', '#ff8a3d', '#1b47c9', '#00a67a', '#c13a9a', '#d6404a', '#2f6bff', '#0a1b4d'];
  A.register({
    id: 'conecta', name: 'Conecta parejas', cat: 'Ingenio', bg: BG.blue, lower: true, fmt: fmtTime, fmtScore: fmtTime,
    desc: 'Une dos fichas iguales con una línea de hasta 2 giros.', how: 'Toca una ficha y luego otra igual. Se quitan si puedes unirlas con una línea recta que gire como máximo dos veces sin atravesar otras fichas (puede rodear el tablero). Despeja todo lo más rápido que puedas.',
    icon: '<rect x="10" y="12" width="20" height="26" rx="4" fill="#f1f6ff"/><rect x="42" y="34" width="20" height="26" rx="4" fill="#f1f6ff"/><text x="20" y="31" font-size="16" font-weight="800" fill="#2f6bff" stroke="none" text-anchor="middle">★</text><text x="52" y="53" font-size="16" font-weight="800" fill="#2f6bff" stroke="none" text-anchor="middle">★</text><path d="M30 25h14v9" fill="none" stroke-dasharray="4 3"/>',
    start(ctx) {
      const root = ctx.root, R = 8, C = 6; let curTick = () => {}; ctx.timer(() => curTick(), 1000);
      function run() {
        root.innerHTML = ''; let grid = []; const types = shuffle([...Array(12).keys()].flatMap((i) => [i, i, i, i])); for (let r = 0; r < R + 2; r++) { grid.push(Array(C + 2).fill(-1)); } let k = 0; for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) grid[r][c] = types[k++];
        let sel = null, t0 = Date.now(), done = false, hintPair = null, shuffles = 3, line = null;
        const size = Math.min(400, window.innerWidth - 20), cs = size / (C + 2); const bd = h('div'); bd.style.cssText = `display:grid;grid-template-columns:repeat(${C + 2},1fr);width:${size}px;position:relative;background:#e3edff;border:3px solid ${INK};border-radius:10px;box-shadow:4px 4px 0 ${INK}`;
        const msg = h('div', 'msg'), row = h('div', 'row'), hint = h('button', 'btn alt', 'Pista'), sh = h('button', 'btn alt', 'Mezclar (3)'); row.append(hint, sh); root.append(bd, msg, row);
        const connect = (a, b) => { // BFS con giros; devuelve camino o null
          const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]; const q = []; const best = {}; dirs.forEach((d, i) => { q.push([a[0], a[1], i, 0, [[a[0], a[1]]]]); });
          while (q.length) { const [r, c, d, t, path] = q.shift(); for (let nd = 0; nd < 4; nd++) { const nt = t + (nd === d ? 0 : 1); if (nt > 2) continue; if (path.length === 1 && nd !== d) continue; const nr = r + dirs[nd][0], nc = c + dirs[nd][1]; if (nr < 0 || nc < 0 || nr >= R + 2 || nc >= C + 2) continue; const np = [...path, [nr, nc]]; if (nr === b[0] && nc === b[1]) return np; if (grid[nr][nc] !== -1) continue; const key = nr + ',' + nc + ',' + nd; if (best[key] !== undefined && best[key] <= nt) continue; best[key] = nt; q.push([nr, nc, nd, nt, np]); } }
          return null; };
        const findPair = () => { const cells = []; for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) if (grid[r][c] >= 0) cells.push([r, c]); for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) if (grid[cells[i][0]][cells[i][1]] === grid[cells[j][0]][cells[j][1]] && connect(cells[i], cells[j])) return [cells[i], cells[j]]; return null; };
        const draw = () => { bd.innerHTML = ''; for (let r = 0; r < R + 2; r++) for (let c = 0; c < C + 2; c++) { const v = grid[r][c], d = h('button'); d.style.cssText = `aspect-ratio:1;${v < 0 ? 'visibility:hidden;' : ''}`; if (v >= 0) { const on = sel && sel[0] === r && sel[1] === c, hp = hintPair && hintPair.some((p) => p[0] === r && p[1] === c); d.innerHTML = `<i style="display:grid;place-items:center;position:absolute;inset:4%;border-radius:8px;background:${on ? '#9cc9ff' : hp ? '#fff3b0' : PAPER};border:2.5px solid ${INK};font-style:normal;font-weight:800;font-size:${cs * .55}px;color:${SCOL[v]};box-shadow:2px 2px 0 ${INK}">${SYM[v]}</i>`; d.style.position = 'relative'; d.setAttribute('aria-label', 'Ficha'); d.onclick = () => tap(r, c); } bd.appendChild(d); }
          if (line) { const NS = 'http://www.w3.org/2000/svg'; bd.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 ${C + 2} ${R + 2}" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"><polyline fill="none" stroke="#e84855" stroke-width=".1" stroke-linecap="round" stroke-linejoin="round" points="${line.map((p) => (p[1] + .5) + ',' + (p[0] + .5)).join(' ')}"/></svg>`); } };
        const left = () => grid.flat().filter((v) => v >= 0).length;
        const tap = (r, c) => { if (done || line) return; hintPair = null; if (!sel) { sel = [r, c]; draw(); return; } if (sel[0] === r && sel[1] === c) { sel = null; draw(); return; }
          if (grid[sel[0]][sel[1]] === grid[r][c]) { const path = connect(sel, [r, c]); if (path) { line = path; const a = sel; sel = null; draw(); ctx.beep(620, .08); ctx.later(() => { grid[a[0]][a[1]] = -1; grid[r][c] = -1; line = null; draw(); if (!left()) { done = true; const s = Math.max(1, Math.round((Date.now() - t0) / 1000)); msg.textContent = `¡Todo despejado en ${fmtTime(s)}!`; msg.className = 'msg ok'; ctx.setScore(s); ctx.record(s); } else if (!findPair()) { reshuffle(true); } }, 280); return; } }
          sel = [r, c]; draw(); };
        const reshuffle = (auto) => { const vals = []; for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) if (grid[r][c] >= 0) vals.push(grid[r][c]); const spots = []; for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) if (grid[r][c] >= 0) spots.push([r, c]); for (let tries = 0; tries < 60; tries++) { const v = shuffle(vals); spots.forEach(([r, c], i) => { grid[r][c] = v[i]; }); if (findPair()) break; } sel = null; hintPair = null; msg.textContent = auto ? 'No había jugadas: mezclé las fichas' : ''; msg.className = 'msg'; draw(); };
        hint.onclick = () => { if (done) return; hintPair = findPair(); draw(); }; sh.onclick = () => { if (done || shuffles <= 0) return; shuffles--; sh.textContent = `Mezclar (${shuffles})`; reshuffle(false); };
        curTick = () => { if (!done) ctx.setScore(Math.round((Date.now() - t0) / 1000)); }; ctx.setScore(0); if (!findPair()) reshuffle(true); draw();
      }
      run();
    }
  });
})();
