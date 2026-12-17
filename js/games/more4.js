/* Arcade nuevos: Burbujas, Corta frutas, Come puntos, Saltos, Aro, Mini golf */
(function () {
  const A = Antonia, { h, rnd, shuffle, pick } = A.util;
  const BG = { sky: '#cfe1ff', blue: '#9cc9ff', pale: '#e3edff', navy: '#2f6bff', cyan: '#bfe9ff' };
  const INK = '#0a1b4d', PAPER = '#f1f6ff', SKY = '#9cc9ff', COB = '#2f6bff';
  function makeCanvas(root, w, hh, maxW) {
    const c = document.createElement('canvas'); c.className = 'game'; c.width = w; c.height = hh;
    const cw = Math.min(maxW || w, window.innerWidth - 24, Math.max(220, (window.innerHeight - 250) * w / hh)); c.style.width = cw + 'px'; c.style.height = (cw * hh / w) + 'px'; root.appendChild(c);
    const px = (e) => { const r = c.getBoundingClientRect(); const t = e.touches && e.touches[0] ? e.touches[0] : e; return [(t.clientX - r.left) * w / r.width, (t.clientY - r.top) * hh / r.height]; };
    return { c, g: c.getContext('2d'), px };
  }
  const overlay = (g, w, hh, t1, t2) => { g.fillStyle = 'rgba(10,27,77,.78)'; g.fillRect(0, 0, w, hh); g.fillStyle = PAPER; g.textAlign = 'center'; g.font = '800 26px Fraunces,Georgia,serif'; g.fillText(t1, w / 2, hh / 2 - 6); g.font = '500 15px DM Sans,sans-serif'; g.fillText(t2 || '', w / 2, hh / 2 + 22); };
  const startBtn = (root, label, fn) => { const b = h('button', 'btn alt', label); b.onclick = fn; root.appendChild(b); return b; };

  /* ======================= BURBUJAS ======================= */
  A.register({
    id: 'burbujas', name: 'Burbujas', cat: 'Arcade', bg: BG.sky,
    desc: 'Apunta, dispara y revienta grupos de colores.', how: 'Mueve el dedo o el ratón para apuntar y suelta para disparar. Junta 3 o más burbujas del mismo color para reventarlas; las que queden colgando también caen. Cada pocos disparos baja una fila nueva.',
    icon: '<circle cx="22" cy="22" r="10" fill="#2f6bff"/><circle cx="42" cy="22" r="10" fill="#9cc9ff"/><circle cx="32" cy="40" r="10" fill="#f1f6ff"/><circle cx="52" cy="40" r="10" fill="#2f6bff"/><path d="M36 66V54" stroke-width="5"/>',
    start(ctx) {
      const W = 320, Hh = 470, R = 16, RH = 28, MAXR = 14, COLS = 10, CL = ['#2f6bff', '#9cc9ff', '#f1f6ff', '#00c2d6', '#8a6cff'], { c, g, px } = makeCanvas(ctx.root, W, Hh, 340);
      let grid, off, ball, nextCol, ang, score, over, started, shots, pops, falling;
      const cols = (r) => ((r + off) % 2 ? COLS - 1 : COLS), cx = (r, k) => R + k * 2 * R + ((r + off) % 2) * R, cy = (r) => R + r * RH;
      const newRow = () => Array.from({ length: COLS }, () => rnd(5)); const fixRow = (row, r) => row.map((v, k) => (k < cols(r) ? v : -1));
      const reset = () => { off = 0; grid = []; for (let r = 0; r < MAXR + 2; r++) grid.push(Array(COLS).fill(-1)); for (let r = 0; r < 6; r++) grid[r] = fixRow(newRow(), r); score = 0; over = false; started = false; shots = 0; ball = null; falling = []; ang = -Math.PI / 2; nextCol = pickCol(); ctx.setScore(0); };
      const pickCol = () => { const pres = new Set(); grid.forEach((row) => row.forEach((v) => { if (v >= 0) pres.add(v); })); const a = [...pres]; return a.length ? pick(a) : rnd(5); };
      const nbrs = (r, k) => { const o = [[r, k - 1], [r, k + 1]]; if ((r + off) % 2 === 0) o.push([r - 1, k - 1], [r - 1, k], [r + 1, k - 1], [r + 1, k]); else o.push([r - 1, k], [r - 1, k + 1], [r + 1, k], [r + 1, k + 1]); return o.filter(([a, b]) => a >= 0 && a < grid.length && b >= 0 && b < cols(a)); };
      const fire = () => { if (over || ball) return; started = true; ball = { x: W / 2, y: Hh - 34, vx: Math.cos(ang) * 620, vy: Math.sin(ang) * 620, col: nextCol }; nextCol = pickCol(); };
      const aim = (e) => { const [x, y] = px(e); let a = Math.atan2(y - (Hh - 34), x - W / 2); a = Math.max(-Math.PI + .18, Math.min(-.18, a > 0 ? (x < W / 2 ? -Math.PI + .18 : -.18) : a)); ang = a; };
      ctx.listen(c, 'pointermove', (e) => { e.preventDefault(); aim(e); }); ctx.listen(c, 'pointerdown', (e) => { e.preventDefault(); aim(e); try { c.setPointerCapture(e.pointerId); } catch (er) {} }); ctx.listen(c, 'pointerup', (e) => { e.preventDefault(); aim(e); fire(); }); ctx.listen(c, 'touchmove', (e) => e.preventDefault(), { passive: false });
      ctx.keys((d) => { if (d === 'left') ang = Math.max(-Math.PI + .18, ang - .08); if (d === 'right') ang = Math.min(-.18, ang + .08); if (d === 'space' || d === 'up') fire(); });
      const stick = () => {
        let r = Math.max(0, Math.round((ball.y - R) / RH)), k = Math.max(0, Math.min(cols(r) - 1, Math.round((ball.x - R - ((r + off) % 2) * R) / (2 * R))));
        if (grid[r][k] >= 0) { let best = null, bd = 1e9; nbrs(r, k).forEach(([a, b]) => { if (grid[a][b] < 0) { const d = Math.hypot(cx(a, b) - ball.x, cy(a) - ball.y); if (d < bd) { bd = d; best = [a, b]; } } }); if (!best) { over = true; ctx.record(score); return; } [r, k] = best; }
        if (r >= grid.length - 1) { over = true; ctx.record(score); return; }
        grid[r][k] = ball.col; const col = ball.col; ball = null; shots++;
        const seen = new Set([r + ',' + k]), st = [[r, k]]; while (st.length) { const [a, b] = st.pop(); nbrs(a, b).forEach(([y, x]) => { if (grid[y][x] === col && !seen.has(y + ',' + x)) { seen.add(y + ',' + x); st.push([y, x]); } }); }
        if (seen.size >= 3) { seen.forEach((s) => { const [a, b] = s.split(',').map(Number); falling.push({ x: cx(a, b), y: cy(a), vy: -120, col: grid[a][b], life: .5, pop: true }); grid[a][b] = -1; }); score += seen.size * 10; ctx.beep(500 + seen.size * 40, .1);
          const keep = new Set(), q = []; for (let b = 0; b < cols(0); b++) if (grid[0][b] >= 0) { keep.add('0,' + b); q.push([0, b]); } while (q.length) { const [a, b] = q.pop(); nbrs(a, b).forEach(([y, x]) => { if (grid[y][x] >= 0 && !keep.has(y + ',' + x)) { keep.add(y + ',' + x); q.push([y, x]); } }); }
          grid.forEach((row, a) => row.forEach((v, b) => { if (v >= 0 && !keep.has(a + ',' + b)) { falling.push({ x: cx(a, b), y: cy(a), vy: 0, col: v, life: 2 }); grid[a][b] = -1; score += 20; } })); ctx.setScore(score); ctx.record(score);
          if (grid.every((row) => row.every((v) => v < 0))) { for (let q2 = 0; q2 < 5; q2++) grid[q2] = fixRow(newRow(), q2); }
        } else if (shots % 6 === 0) { grid.pop(); off = 1 - off; grid.unshift(fixRow(newRow(), 0)); }
        for (let a = grid.length - 2; a < grid.length; a++) if (grid[a].some((v) => v >= 0)) over = true; if (over) ctx.record(score);
        nextCol = pickCol();
      };
      const bub = (x, y, col, r) => { g.fillStyle = CL[col]; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r || R - 1, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x - 5, y - 5, 3.5, 0, 7); g.fill(); };
      ctx.loop((dt) => {
        if (ball && !over) { const steps = 4; for (let s = 0; s < steps && ball; s++) { ball.x += ball.vx * dt / steps; ball.y += ball.vy * dt / steps; if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx); } if (ball.x > W - R) { ball.x = W - R; ball.vx = -Math.abs(ball.vx); }
          let hit = ball.y <= R; if (!hit) for (let r = 0; r < grid.length && !hit; r++) for (let k = 0; k < cols(r); k++) if (grid[r][k] >= 0 && Math.hypot(cx(r, k) - ball.x, cy(r) - ball.y) < 2 * R - 4) { hit = true; break; } if (hit) stick(); } }
        falling.forEach((f) => { f.vy += 900 * dt; f.y += f.vy * dt; f.life -= dt; }); falling = falling.filter((f) => f.life > 0 && f.y < Hh + 20);
        g.fillStyle = '#0d2260'; g.fillRect(0, 0, W, Hh); g.strokeStyle = 'rgba(255,255,255,.25)'; g.setLineDash([6, 8]); g.lineWidth = 2; g.beginPath(); g.moveTo(0, cy(grid.length - 2) - R); g.lineTo(W, cy(grid.length - 2) - R); g.stroke(); g.setLineDash([]);
        grid.forEach((row, r) => row.forEach((v, k) => { if (v >= 0) bub(cx(r, k), cy(r), v); })); falling.forEach((f) => { g.globalAlpha = Math.min(1, f.life * 2); bub(f.x, f.y, f.col, f.pop ? R + 3 : R - 1); g.globalAlpha = 1; });
        if (!ball && !over) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.setLineDash([4, 8]); g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, Hh - 34); g.lineTo(W / 2 + Math.cos(ang) * 150, Hh - 34 + Math.sin(ang) * 150); g.stroke(); g.setLineDash([]); bub(W / 2, Hh - 34, nextCol); }
        if (ball) bub(ball.x, ball.y, ball.col);
        g.fillStyle = PAPER; g.font = '800 18px DM Sans,sans-serif'; g.textAlign = 'left'; g.fillText(score, 10, Hh - 12); g.textAlign = 'right'; g.fillText(`Baja en ${6 - (shots % 6)}`, W - 10, Hh - 12);
        if (!started && !over) overlay(g, W, Hh, 'Burbujas', 'Apunta y suelta para disparar');
        if (over) overlay(g, W, Hh, 'Fin del juego', `Puntos: ${score}`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ======================= CORTA FRUTAS ======================= */
  A.register({
    id: 'frutas', name: 'Corta frutas', cat: 'Arcade', bg: BG.cyan,
    desc: 'Desliza el dedo para partir las frutas en el aire.', how: 'Desliza sobre las frutas para partirlas. Si dejas caer una pierdes una vida (tienes 3). ¡Evita las bombas!',
    icon: '<circle cx="34" cy="38" r="20" fill="#f1f6ff"/><path d="M16 58L58 14" stroke="#2f6bff" stroke-width="5" fill="none"/><circle cx="34" cy="38" r="5" fill="#9cc9ff" stroke="none"/>',
    start(ctx) {
      const W = 320, Hh = 460, { c, g, px } = makeCanvas(ctx.root, W, Hh, 340), TYPES = [['#ff9f1c', '#ffd08a'], ['#7fd957', '#d6f5a8'], ['#e84855', '#ffb3b8'], ['#8a6cff', '#d4c9ff'], ['#2f6bff', '#b5ccff']];
      let items, parts, trail, score, lives, over, started, spawn, t, last;
      const reset = () => { items = []; parts = []; trail = []; score = 0; lives = 3; over = false; started = false; spawn = 0; t = 0; last = null; ctx.setScore(0); };
      const launch = () => { const n = 1 + rnd(Math.min(4, 1 + Math.floor(t / 20))); for (let i = 0; i < n; i++) { const x = 40 + rnd(W - 80); items.push({ x, y: Hh + 30, vx: (W / 2 - x) * (.25 + Math.random() * .4), vy: -(560 + rnd(140)), r: 24, ty: Math.random() < .14 + Math.min(.1, t / 300) ? -1 : rnd(5), cut: false, rot: 0, vr: (Math.random() - .5) * 6 }); } };
      const seg = (a, b, it) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1; let u = ((it.x - a[0]) * dx + (it.y - a[1]) * dy) / l2; u = Math.max(0, Math.min(1, u)); return Math.hypot(a[0] + u * dx - it.x, a[1] + u * dy - it.y) < it.r + 4; };
      const mv = (e) => { e.preventDefault(); if (over) return; const p = px(e); started = true; trail.push([p[0], p[1], 0]); if (last) items.forEach((it) => { if (!it.cut && seg(last, p, it)) { it.cut = true; if (it.ty < 0) { over = true; ctx.record(score); ctx.beep(90, .4, 'sawtooth'); } else { score++; ctx.setScore(score); ctx.record(score); ctx.beep(520 + rnd(200), .07); for (let k = 0; k < 2; k++) parts.push({ x: it.x, y: it.y, vx: (k ? 1 : -1) * (80 + rnd(60)) + it.vx * .3, vy: it.vy * .4, ty: it.ty, a: Math.atan2(p[1] - last[1], p[0] - last[0]), k, life: 1.2 }); } } }); last = p; };
      ctx.listen(c, 'pointerdown', (e) => { last = null; mv(e); }); ctx.listen(c, 'pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') mv(e); }); ctx.listen(c, 'pointerup', () => { last = null; }); ctx.listen(c, 'touchmove', (e) => e.preventDefault(), { passive: false });
      ctx.loop((dt) => {
        if (started && !over) { t += dt; spawn -= dt; if (spawn <= 0) { spawn = Math.max(.55, 1.3 - t / 60); launch(); }
          items.forEach((it) => { it.vy += 760 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt; if (!it.cut && it.y > Hh + 40 && it.vy > 0) { it.cut = true; if (it.ty >= 0) { lives--; if (lives <= 0) { over = true; ctx.record(score); } } } }); items = items.filter((it) => !it.cut && it.y < Hh + 60); }
        parts.forEach((p) => { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }); parts = parts.filter((p) => p.life > 0); trail.forEach((q) => { q[2] += dt; }); trail = trail.filter((q) => q[2] < .18);
        const sk = g.createLinearGradient(0, 0, 0, Hh); sk.addColorStop(0, '#1b47c9'); sk.addColorStop(1, '#0a1b4d'); g.fillStyle = sk; g.fillRect(0, 0, W, Hh);
        items.forEach((it) => { g.save(); g.translate(it.x, it.y); g.rotate(it.rot); if (it.ty < 0) { g.fillStyle = '#10142a'; g.strokeStyle = '#d6404a'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, it.r - 2, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#d6404a'; g.font = '800 22px DM Sans,sans-serif'; g.textAlign = 'center'; g.fillText('✕', 0, 8); } else { const [a, b] = TYPES[it.ty]; g.fillStyle = a; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, it.r, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(-8, -8, 6, 0, 7); g.fill(); } g.restore(); });
        parts.forEach((p) => { const [a, b] = TYPES[p.ty]; g.save(); g.translate(p.x, p.y); g.rotate(p.a + p.life * (p.k ? 3 : -3)); g.globalAlpha = Math.min(1, p.life * 2); g.fillStyle = a; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 24, p.k ? 0 : Math.PI, p.k ? Math.PI : Math.PI * 2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = b; g.beginPath(); g.arc(0, 0, 17, p.k ? 0 : Math.PI, p.k ? Math.PI : Math.PI * 2); g.closePath(); g.fill(); g.restore(); });
        for (let i = 1; i < trail.length; i++) { g.strokeStyle = `rgba(255,255,255,${1 - trail[i][2] / .18})`; g.lineWidth = 6 * (1 - trail[i][2] / .18) + 1; g.lineCap = 'round'; g.beginPath(); g.moveTo(trail[i - 1][0], trail[i - 1][1]); g.lineTo(trail[i][0], trail[i][1]); g.stroke(); }
        g.fillStyle = PAPER; g.font = '800 30px Fraunces,Georgia,serif'; g.textAlign = 'left'; g.fillText(score, 12, 40); g.font = '700 16px DM Sans,sans-serif'; g.textAlign = 'right'; g.fillText('Vidas: ' + lives, W - 10, 28);
        if (!started && !over) overlay(g, W, Hh, 'Corta frutas', 'Desliza el dedo para empezar');
        if (over) overlay(g, W, Hh, 'Fin del juego', `Frutas cortadas: ${score}`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ======================= COME PUNTOS ======================= */
  const MAZE = [
    '###################', '#........#........#', '#o##.###.#.###.##o#', '#.................#', '#.##.#.#####.#.##.#', '#....#...#...#....#', '####.###.#.###.####', '####.#.......#.####', '####.#.##.##.#.####',
    '......#.....#......', '####.#.#####.#.####', '####.#.......#.####', '####.#.#####.#.####', '#........#........#', '#.##.###.#.###.##.#', '#o.#.....P.....#.o#', '##.#.#.#####.#.#.##', '#....#...#...#....#', '#.######.#.######.#', '#.................#', '###################'
  ];
  A.register({
    id: 'comepuntos', name: 'Come puntos', cat: 'Arcade', bg: BG.pale,
    desc: 'Recorre el laberinto, esquiva fantasmas y come todo.', how: 'Mueve con las flechas, deslizando el dedo o los botones. Come todos los puntos. Las bolitas grandes dejan a los fantasmas asustados unos segundos: ¡cómetelos! Tienes 3 vidas.',
    icon: '<path d="M60 36a24 24 0 1 1-6-16L36 36z" fill="#9cc9ff"/><circle cx="38" cy="22" r="3" fill="#0a1b4d" stroke="none"/><circle cx="62" cy="60" r="3" fill="#2f6bff" stroke="none"/>',
    start(ctx) {
      const TW = 19, TH = 21, T = 18, W = TW * T, Hh = TH * T, { c, g } = makeCanvas(ctx.root, W, Hh, 360);
      let map, dots, pl, ghosts, score, lives, over, started, power, level, want, dying, flash;
      const wall = (x, y) => { if (y === 9 && (x < 0 || x >= TW)) return false; return x < 0 || y < 0 || x >= TW || y >= TH || map[y][x] === '#'; };
      const wrap = (x) => (x + TW) % TW;
      const mk = (x, y, dx, dy) => ({ x, y, dx, dy, p: 0, nx: x, ny: y });
      const load = () => { map = MAZE.map((r) => r.split('')); dots = 0; map.forEach((r) => r.forEach((v) => { if (v === '.' || v === 'o') dots++; })); const p0 = MAZE.findIndex((r) => r.includes('P')); map[p0][MAZE[p0].indexOf('P')] = ' '; };
      const place = () => { pl = mk(9, 15, 0, 0); want = [0, 0]; ghosts = [[8, 9, '#8a6cff', 0], [9, 9, '#00c2d6', 1], [10, 9, '#f1f6ff', 2]].map(([x, y, col, k], i) => Object.assign(mk(x, y, 0, -1), { col, k, home: [x, y], dead: 0, wait: 1.2 + i * 2 })); power = 0; };
      const reset = () => { level = 1; score = 0; lives = 3; over = false; started = false; dying = 0; load(); place(); ctx.setScore(0); };
      const can = (e, dx, dy) => !wall(e.x + dx, e.y + dy);
      const setNext = (e) => { e.nx = wrap(e.x + e.dx); e.ny = e.y + e.dy; };
      const turn = (d) => { const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[d]; if (!v) return; want = v; started = true;
        if (!pl.dx && !pl.dy) { if (can(pl, v[0], v[1])) { pl.dx = v[0]; pl.dy = v[1]; setNext(pl); pl.p = 0; } }
        else if (pl.dx === -v[0] && pl.dy === -v[1]) { const ox = pl.x, oy = pl.y; pl.x = pl.nx; pl.y = pl.ny; pl.nx = ox; pl.ny = oy; pl.p = 1 - pl.p; pl.dx = v[0]; pl.dy = v[1]; } };
      const stepEnt = (e, speed, dt, onArrive) => { if (!e.dx && !e.dy) { onArrive(e); if (e.dx || e.dy) setNext(e); return; } e.p += speed * dt; while (e.p >= 1) { e.p -= 1; e.x = e.nx; e.y = e.ny; onArrive(e); if (!e.dx && !e.dy) { e.p = 0; break; } setNext(e); } };
      const arrivePl = (e) => { const v = map[e.y][e.x]; if (v === '.') { map[e.y][e.x] = ' '; score += 10; dots--; ctx.setScore(score); ctx.record(score); } else if (v === 'o') { map[e.y][e.x] = ' '; score += 50; dots--; power = 6.5; ghosts.forEach((q) => { if (!q.dead) { q.dx = -q.dx; q.dy = -q.dy; setNext(q); q.p = 1 - q.p; } }); ctx.setScore(score); ctx.record(score); ctx.beep(300, .15); }
        if (want[0] || want[1]) { if (can(e, want[0], want[1])) { e.dx = want[0]; e.dy = want[1]; } else if (!can(e, e.dx, e.dy)) { e.dx = 0; e.dy = 0; } } else if (!can(e, e.dx, e.dy)) { e.dx = 0; e.dy = 0; } };
      const arriveG = (q) => { const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => can(q, dx, dy) && !(dx === -q.dx && dy === -q.dy)); if (!opts.length) { q.dx = -q.dx; q.dy = -q.dy; return; }
        let tx = pl.x, ty = pl.y; if (q.dead) { tx = q.home[0]; ty = q.home[1]; } if (q.k === 1) { tx += pl.dx * 4; ty += pl.dy * 4; } if (q.k === 2 && Math.hypot(q.x - pl.x, q.y - pl.y) > 7) { tx = pl.x; ty = pl.y; } else if (q.k === 2) { tx = 1; ty = 19; }
        let ch; if ((power > 0 && !q.dead) || Math.random() < .15) ch = pick(opts); else ch = opts.reduce((b, o) => (Math.hypot(q.x + o[0] - tx, q.y + o[1] - ty) < Math.hypot(q.x + b[0] - tx, q.y + b[1] - ty) ? o : b)); q.dx = ch[0]; q.dy = ch[1]; };
      const pos = (e) => [(e.x + e.dx * e.p + .5) * T, (e.y + e.dy * e.p + .5) * T];
      ctx.keys(turn); ctx.swipe(c, turn); ctx.root.appendChild(ctx.dpad(turn));
      ctx.loop((dt) => {
        if (started && !over && !dying) {
          power = Math.max(0, power - dt); stepEnt(pl, 6.3 + level * .15, dt, arrivePl);
          ghosts.forEach((q) => { if (q.wait > 0) { q.wait -= dt; if (q.wait <= 0) { q.x = 9; q.y = 9; q.nx = 9; q.ny = 9; q.dx = 0; q.dy = -1; setNext(q); q.p = 0; } return; } if (q.dead && q.x === q.home[0] && q.y === q.home[1] && !q.p) { q.dead = 0; q.wait = .5; } stepEnt(q, q.dead ? 9 : power > 0 ? 3.4 : 4.9 + level * .25, dt, arriveG);
            const [gx, gy] = pos(q), [ax, ay] = pos(pl); if (Math.hypot(gx - ax, gy - ay) < T * .7 && !q.dead) { if (power > 0) { q.dead = 1; score += 200; ctx.setScore(score); ctx.record(score); ctx.beep(700, .15); } else { dying = 1.1; lives--; ctx.beep(130, .4, 'sawtooth'); } } });
          if (dots <= 0) { level++; load(); place(); started = false; }
        } else if (dying) { dying -= dt; if (dying <= 0) { dying = 0; if (lives <= 0) { over = true; ctx.record(score); } else { place(); started = false; } } }
        g.fillStyle = '#07133a'; g.fillRect(0, 0, W, Hh);
        for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const v = map[y][x]; if (v === '#') { g.fillStyle = '#1b47c9'; g.fillRect(x * T + 1, y * T + 1, T - 2, T - 2); g.fillStyle = '#143aa8'; g.fillRect(x * T + 4, y * T + 4, T - 8, T - 8); } else if (v === '.') { g.fillStyle = PAPER; g.fillRect(x * T + T / 2 - 1.5, y * T + T / 2 - 1.5, 3, 3); } else if (v === 'o') { g.fillStyle = SKY; g.beginPath(); g.arc(x * T + T / 2, y * T + T / 2, 5 + Math.sin(performance.now() / 200) * 1.2, 0, 7); g.fill(); } }
        const [px0, py0] = pos(pl); const mouth = (Math.sin(performance.now() / 70) + 1) * .22 * (pl.dx || pl.dy ? 1 : .3); const base = Math.atan2(pl.dy || 0, pl.dx || 1);
        if (!(dying && Math.floor(dying * 8) % 2)) { g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(px0, py0); g.arc(px0, py0, T * .46, base + mouth, base + Math.PI * 2 - mouth); g.closePath(); g.fill(); g.stroke(); }
        ghosts.forEach((q) => { if (q.wait > 0 && !started) { } const [gx, gy] = pos(q); const fr = power > 0 && !q.dead; const blink = fr && power < 2 && Math.floor(power * 6) % 2; g.fillStyle = q.dead ? 'transparent' : fr ? (blink ? '#fff' : '#3b4fb8') : q.col; g.strokeStyle = INK; g.lineWidth = 2; if (!q.dead) { g.beginPath(); g.arc(gx, gy - 1, T * .44, Math.PI, 0); g.lineTo(gx + T * .44, gy + T * .42); for (let i = 3; i >= 0; i--) g.lineTo(gx - T * .44 + i * (T * .88 / 3) + (i % 2 ? 0 : 0), gy + T * (i % 2 ? .3 : .42)); g.closePath(); g.fill(); g.stroke(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(gx - 3.5, gy - 2, 3, 0, 7); g.arc(gx + 3.5, gy - 2, 3, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(gx - 3.5 + q.dx * 1.4, gy - 2 + q.dy * 1.4, 1.5, 0, 7); g.arc(gx + 3.5 + q.dx * 1.4, gy - 2 + q.dy * 1.4, 1.5, 0, 7); g.fill(); });
        g.fillStyle = PAPER; g.font = '700 12px DM Sans,sans-serif'; g.textAlign = 'left'; g.fillText('Vidas: ' + lives + '   Nivel ' + level, 6, Hh - 4);
        if (!started && !over) overlay(g, W, Hh, level > 1 ? '¡Siguiente nivel!' : 'Come puntos', 'Muévete para empezar');
        if (over) overlay(g, W, Hh, 'Fin del juego', `Puntos: ${score}`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ======================= SALTOS ======================= */
  A.register({
    id: 'saltos', name: 'Saltos', cat: 'Arcade', bg: BG.blue,
    desc: 'Rebota de plataforma en plataforma sin parar de subir.', how: 'Tu personaje rebota solo. Muévelo a izquierda y derecha con el dedo, el ratón o las flechas. Las plataformas azul claro se mueven; las blancas se rompen al pisarlas. Si caes, pierdes.',
    icon: '<rect x="14" y="52" width="30" height="7" rx="3" fill="#f1f6ff"/><rect x="30" y="34" width="28" height="7" rx="3" fill="#9cc9ff"/><circle cx="26" cy="38" r="9" fill="#2f6bff"/><circle cx="23" cy="36" r="2" fill="#f1f6ff" stroke="none"/>',
    start(ctx) {
      const W = 320, Hh = 480, { c, g, px } = makeCanvas(ctx.root, W, Hh, 340);
      let p, plats, cam, over, started, best, target, key, t;
      const gen = (y) => { const k = Math.random(); plats.push({ x: rnd(W - 60), y, w: 60, type: k < .18 ? 1 : k < .3 ? 2 : 0, dir: Math.random() < .5 ? 1 : -1, gone: false }); };
      const reset = () => { p = { x: W / 2, y: Hh - 80, vy: -640, vx: 0 }; plats = [{ x: W / 2 - 40, y: Hh - 40, w: 80, type: 0, dir: 1 }]; for (let y = Hh - 120; y > -200; y -= 70 + rnd(40)) gen(y); cam = 0; over = false; started = false; best = 0; target = null; key = 0; t = 0; ctx.setScore(0); };
      const mv = (e) => { e.preventDefault(); target = px(e)[0]; started = true; }; ctx.listen(c, 'pointermove', mv); ctx.listen(c, 'pointerdown', mv); ctx.listen(c, 'touchmove', mv, { passive: false });
      ctx.listen(window, 'keydown', (e) => { if (e.key === 'ArrowLeft') { key = -1; target = null; started = true; } if (e.key === 'ArrowRight') { key = 1; target = null; started = true; } }); ctx.listen(window, 'keyup', () => { key = 0; });
      ctx.loop((dt) => {
        if (started && !over) {
          t += dt; if (target !== null) { const d = target - p.x; p.vx = Math.max(-340, Math.min(340, d * 8)); } else p.vx = key * 300; p.x += p.vx * dt; if (p.x < -14) p.x = W + 14; if (p.x > W + 14) p.x = -14;
          const oy = p.y; p.vy += 1250 * dt; p.y += p.vy * dt;
          plats.forEach((pl) => { if (pl.type === 1) { pl.x += pl.dir * 70 * dt; if (pl.x < 0 || pl.x + pl.w > W) pl.dir = -pl.dir; } if (!pl.gone && p.vy > 0 && oy + 14 <= pl.y + 3 && p.y + 14 >= pl.y && p.x + 10 > pl.x && p.x - 10 < pl.x + pl.w) { if (pl.type === 2) { pl.gone = true; ctx.beep(180, .1, 'square'); } else { p.vy = -640; ctx.beep(520, .05); } } });
          if (p.y < Hh * .42) { const d = Hh * .42 - p.y; p.y += d; cam += d; plats.forEach((q) => { q.y += d; }); }
          plats = plats.filter((q) => q.y < Hh + 30 && !q.gone); let top = Math.min(...plats.map((q) => q.y)); while (top > -80) { top -= 60 + rnd(30 + Math.min(40, cam / 100)); gen(top); }
          const sc = Math.floor(cam / 10); if (sc > best) { best = sc; ctx.setScore(best); ctx.record(best); } if (p.y > Hh + 40) { over = true; ctx.record(best); ctx.beep(100, .4, 'sawtooth'); }
        }
        const sk = g.createLinearGradient(0, 0, 0, Hh); sk.addColorStop(0, '#1b47c9'); sk.addColorStop(1, '#9cc9ff'); g.fillStyle = sk; g.fillRect(0, 0, W, Hh);
        plats.forEach((q) => { g.fillStyle = q.type === 1 ? SKY : q.type === 2 ? '#fff' : '#0a1b4d'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(q.x, q.y, q.w, 12, 6); g.fill(); g.stroke(); if (q.type === 2) { g.beginPath(); g.moveTo(q.x + 22, q.y); g.lineTo(q.x + 28, q.y + 12); g.moveTo(q.x + 40, q.y); g.lineTo(q.x + 34, q.y + 12); g.stroke(); } });
        g.fillStyle = COB; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, 14, 0, 7); g.fill(); g.stroke(); g.fillStyle = PAPER; g.beginPath(); g.arc(p.x - 4, p.y - 3, 3.5, 0, 7); g.arc(p.x + 5, p.y - 3, 3.5, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(p.x - 3.5, p.y - 3, 1.5, 0, 7); g.arc(p.x + 5.5, p.y - 3, 1.5, 0, 7); g.fill();
        g.fillStyle = PAPER; g.font = '800 30px Fraunces,Georgia,serif'; g.textAlign = 'left'; g.fillText(best, 12, 40);
        if (!started && !over) overlay(g, W, Hh, 'Saltos', 'Mueve para empezar a subir');
        if (over) overlay(g, W, Hh, 'Caíste', `Altura: ${best}`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ======================= ARO (baloncesto) ======================= */
  A.register({
    id: 'aro', name: 'Aro', cat: 'Arcade', bg: BG.navy,
    desc: 'Tira la pelota y encesta antes de que acabe el tiempo.', how: 'Arrastra hacia atrás desde la pelota, como una honda, y suelta para lanzar. La línea de puntos te muestra la trayectoria. Tienes 60 segundos y el aro cambia de lugar tras cada canasta.',
    icon: '<circle cx="26" cy="46" r="12" fill="#2f6bff"/><path d="M14 46h24M26 34v24" fill="none" stroke-width="2"/><path d="M40 22h22" stroke-width="5" fill="none"/><path d="M42 24l4 14h10l4-14" fill="none"/>',
    start(ctx) {
      const W = 320, Hh = 460, BR = 13, G = 950, { c, g, px } = makeCanvas(ctx.root, W, Hh, 340);
      let ball, hoop, score, time, over, started, drag, state, rest, flash, dead;
      const newHoop = () => { hoop = { x: 150 + rnd(110), y: 140 + rnd(110) }; };
      const resetBall = () => { ball = { x: 56, y: Hh - 70, vx: 0, vy: 0, fly: false, scored: false }; rest = 0; drag = null; };
      const reset = () => { score = 0; time = 60; over = false; started = false; flash = 0; newHoop(); resetBall(); ctx.setScore(0); };
      ctx.listen(c, 'pointerdown', (e) => { e.preventDefault(); const p = px(e); if (!ball.fly && !over && Math.hypot(p[0] - ball.x, p[1] - ball.y) < 60) { drag = p; started = true; try { c.setPointerCapture(e.pointerId); } catch (er) {} } }); ctx.listen(c, 'pointermove', (e) => { if (drag) { e.preventDefault(); drag = px(e); } }); ctx.listen(c, 'touchmove', (e) => e.preventDefault(), { passive: false });
      ctx.listen(c, 'pointerup', () => { if (drag && !ball.fly) { let vx = (ball.x - drag[0]) * 7, vy = (ball.y - drag[1]) * 7; const sp = Math.hypot(vx, vy), mx = 1000; if (sp > mx) { vx *= mx / sp; vy *= mx / sp; } if (sp > 120) { ball.vx = vx; ball.vy = vy; ball.fly = true; ctx.beep(300, .05); } } drag = null; });
      ctx.timer(() => { if (started && !over) { time--; if (time <= 0) { over = true; ctx.record(score); } } }, 1000);
      const rimHit = (rx, ry) => { const dx = ball.x - rx, dy = ball.y - ry, d = Math.hypot(dx, dy); if (d < BR + 4 && d > 0) { const nx = dx / d, ny = dy / d, vn = ball.vx * nx + ball.vy * ny; if (vn < 0) { ball.vx -= 1.65 * vn * nx; ball.vy -= 1.65 * vn * ny; } ball.x = rx + nx * (BR + 4); ball.y = ry + ny * (BR + 4); ctx.beep(200, .04); } };
      ctx.loop((dt) => {
        if (ball.fly && !over) { for (let s = 0; s < 3; s++) { const d = dt / 3, oy = ball.y; ball.vy += G * d; ball.x += ball.vx * d; ball.y += ball.vy * d; if (ball.x < BR) { ball.x = BR; ball.vx = -ball.vx * .7; } if (ball.x > W - BR) { ball.x = W - BR; ball.vx = -ball.vx * .7; }
            rimHit(hoop.x - 32, hoop.y); rimHit(hoop.x + 32, hoop.y); if (ball.x + BR > hoop.x + 40 && ball.x < hoop.x + 48 && ball.y > hoop.y - 62 && ball.y < hoop.y + 6 && ball.vx > 0) { ball.x = hoop.x + 40 - BR; ball.vx = -ball.vx * .6; }
            if (!ball.scored && ball.vy > 0 && oy < hoop.y && ball.y >= hoop.y && Math.abs(ball.x - hoop.x) < 27) { ball.scored = true; score++; flash = .5; ctx.setScore(score); ctx.record(score); ctx.beep(700, .15); ctx.later(() => { newHoop(); }, 500); }
            if (ball.y > Hh - BR) { ball.y = Hh - BR; ball.vy = -ball.vy * .55; ball.vx *= .9; if (Math.abs(ball.vy) < 60) ball.vy = 0; } }
          if (ball.y >= Hh - BR - 1 && Math.abs(ball.vy) < 70 || ball.scored && ball.y > hoop.y + 90) { rest += dt; if (rest > (ball.scored ? .25 : .9)) resetBall(); } else rest = 0; }
        flash = Math.max(0, flash - dt);
        const sk = g.createLinearGradient(0, 0, 0, Hh); sk.addColorStop(0, '#1b47c9'); sk.addColorStop(1, '#0a1b4d'); g.fillStyle = sk; g.fillRect(0, 0, W, Hh); g.fillStyle = '#143aa8'; g.fillRect(0, Hh - 14, W, 14);
        g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 3; g.fillRect(hoop.x + 40, hoop.y - 62, 8, 68); g.strokeRect(hoop.x + 40, hoop.y - 62, 8, 68); g.strokeStyle = flash ? '#fff' : '#ff8a3d'; g.lineWidth = 5; g.beginPath(); g.moveTo(hoop.x - 32, hoop.y); g.lineTo(hoop.x + 32, hoop.y); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(hoop.x - 30 + i * 15, hoop.y); g.lineTo(hoop.x - 18 + i * 9, hoop.y + 34); g.stroke(); }
        if (drag && !ball.fly) { let vx = (ball.x - drag[0]) * 7, vy = (ball.y - drag[1]) * 7; const sp = Math.hypot(vx, vy); if (sp > 1000) { vx *= 1000 / sp; vy *= 1000 / sp; } g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 1; i <= 16; i++) { const tt = i * .055; g.beginPath(); g.arc(ball.x + vx * tt, ball.y + vy * tt + .5 * G * tt * tt, 3, 0, 7); g.fill(); } }
        g.fillStyle = '#ff8a3d'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(ball.x, ball.y, BR, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(ball.x - BR, ball.y); g.lineTo(ball.x + BR, ball.y); g.moveTo(ball.x, ball.y - BR); g.lineTo(ball.x, ball.y + BR); g.stroke();
        g.fillStyle = PAPER; g.font = '800 30px Fraunces,Georgia,serif'; g.textAlign = 'left'; g.fillText(score, 12, 40); g.font = '700 18px DM Sans,sans-serif'; g.textAlign = 'right'; g.fillText(time + ' s', W - 12, 36);
        if (!started && !over) overlay(g, W, Hh, 'Aro', 'Arrastra la pelota hacia atrás y suelta');
        if (over) overlay(g, W, Hh, '¡Se acabó el tiempo!', `Canastas: ${score}`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ======================= MINI GOLF ======================= */
  const HOLES = [
    { s: [160, 410], h: [160, 60], w: [] },
    { s: [60, 410], h: [260, 60], w: [[100, 200, 160, 16]] },
    { s: [160, 410], h: [160, 50], w: [[0, 300, 220, 16], [100, 160, 220, 16]] },
    { s: [50, 405], h: [270, 60], w: [[140, 130, 40, 170], [0, 300, 110, 16]] },
    { s: [40, 410], h: [288, 60], w: [[80, 0, 16, 300], [160, 140, 16, 300], [240, 0, 16, 300]] },
    { s: [160, 410], h: [160, 190], w: [[60, 100, 200, 14], [60, 100, 14, 200], [246, 100, 14, 200]] }
  ];
  A.register({
    id: 'golf', name: 'Mini golf', cat: 'Arcade', bg: BG.cyan, lower: true, fmt: (n) => n + ' golpes', fmtScore: (n) => n,
    desc: 'Mete la bola en el hoyo en 6 recorridos distintos.', how: 'Arrastra hacia atrás desde la bola y suelta para golpear; cuanto más lejos arrastres, más fuerte. Rebota en las paredes. Si la bola va muy rápido pasa de largo el hoyo. Gana el que use menos golpes en total.',
    icon: '<rect x="8" y="8" width="56" height="56" rx="6" fill="#9cc9ff"/><circle cx="48" cy="22" r="6" fill="#0a1b4d"/><circle cx="22" cy="50" r="5" fill="#f1f6ff"/><path d="M24 46L44 26" stroke-dasharray="4 4" fill="none"/>',
    start(ctx) {
      const W = 320, Hh = 440, BR = 8, { c, g, px } = makeCanvas(ctx.root, W, Hh, 340);
      let lvl, ball, strokes, total, drag, done, over, sunk, hole;
      const load = (i) => { lvl = i; hole = HOLES[i]; ball = { x: hole.s[0], y: hole.s[1], vx: 0, vy: 0 }; strokes = 0; done = false; sunk = 0; drag = null; };
      const reset = () => { total = 0; over = false; load(0); ctx.setScore(0); };
      const moving = () => Math.hypot(ball.vx, ball.vy) > 5;
      ctx.listen(c, 'pointerdown', (e) => { e.preventDefault(); const p = px(e); if (!moving() && !done && !over && Math.hypot(p[0] - ball.x, p[1] - ball.y) < 60) { drag = p; try { c.setPointerCapture(e.pointerId); } catch (er) {} } }); ctx.listen(c, 'pointermove', (e) => { if (drag) { e.preventDefault(); drag = px(e); } }); ctx.listen(c, 'touchmove', (e) => e.preventDefault(), { passive: false });
      ctx.listen(c, 'pointerup', () => { if (drag) { const vx = (ball.x - drag[0]) * 4.2, vy = (ball.y - drag[1]) * 4.2, sp = Math.hypot(vx, vy), mx = 620; const k = sp > mx ? mx / sp : 1; if (sp > 40) { ball.vx = vx * k; ball.vy = vy * k; strokes++; total++; ctx.setScore(total); ctx.beep(260, .06); } } drag = null; });
      const collide = (r) => { const [rx, ry, rw, rh] = r, nx = Math.max(rx, Math.min(ball.x, rx + rw)), ny = Math.max(ry, Math.min(ball.y, ry + rh)); let dx = ball.x - nx, dy = ball.y - ny, d = Math.hypot(dx, dy); if (d < BR) { if (d === 0) { dx = ball.x - (rx + rw / 2); dy = ball.y - (ry + rh / 2); d = Math.hypot(dx, dy) || 1; } const ux = dx / d, uy = dy / d, vn = ball.vx * ux + ball.vy * uy; if (vn < 0) { ball.vx -= 1.8 * vn * ux; ball.vy -= 1.8 * vn * uy; } ball.x = nx + ux * BR; ball.y = ny + uy * BR; } };
      const next = () => { if (lvl + 1 < HOLES.length) load(lvl + 1); else { over = true; ctx.record(total); } };
      ctx.loop((dt) => {
        if (moving() && !done) { for (let s = 0; s < 4; s++) { const d = dt / 4; ball.x += ball.vx * d; ball.y += ball.vy * d; if (ball.x < BR) { ball.x = BR; ball.vx = -ball.vx * .9; } if (ball.x > W - BR) { ball.x = W - BR; ball.vx = -ball.vx * .9; } if (ball.y < BR) { ball.y = BR; ball.vy = -ball.vy * .9; } if (ball.y > Hh - BR) { ball.y = Hh - BR; ball.vy = -ball.vy * .9; } hole.w.forEach(collide);
            const dh = Math.hypot(ball.x - hole.h[0], ball.y - hole.h[1]); if (dh < 11 && Math.hypot(ball.vx, ball.vy) < 330) { done = true; sunk = 1; ctx.beep(600, .2); ctx.later(next, 1200); break; } }
          const f = Math.exp(-1.25 * dt); ball.vx *= f; ball.vy *= f; if (Math.hypot(ball.vx, ball.vy) < 12) { ball.vx = ball.vy = 0; } }
        if (done && sunk) { ball.x += (hole.h[0] - ball.x) * Math.min(1, dt * 12); ball.y += (hole.h[1] - ball.y) * Math.min(1, dt * 12); }
        g.fillStyle = '#2d9e6b'; g.fillStyle = '#4a8bf0'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#5b9bff'; for (let i = 0; i < 12; i++) g.fillRect(0, i * 40, W, 20);
        g.fillStyle = INK; g.beginPath(); g.arc(hole.h[0], hole.h[1], 11, 0, 7); g.fill(); g.strokeStyle = PAPER; g.lineWidth = 3; g.beginPath(); g.moveTo(hole.h[0], hole.h[1]); g.lineTo(hole.h[0], hole.h[1] - 34); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(hole.h[0], hole.h[1] - 34); g.lineTo(hole.h[0] + 16, hole.h[1] - 28); g.lineTo(hole.h[0], hole.h[1] - 22); g.fill();
        hole.w.forEach(([x, y, w, hh]) => { g.fillStyle = '#0a1b4d'; g.fillRect(x, y, w, hh); g.fillStyle = '#9cc9ff'; g.fillRect(x + 2, y + 2, w - 4, hh - 4); });
        g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(0, 0, W, Hh);
        if (drag && !moving()) { const vx = (ball.x - drag[0]) * 4.2, vy = (ball.y - drag[1]) * 4.2, sp = Math.hypot(vx, vy), k = sp > 620 ? 620 / sp : 1; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(ball.x, ball.y); g.lineTo(ball.x + vx * k * .35, ball.y + vy * k * .35); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(10,27,77,.6)'; g.beginPath(); g.moveTo(ball.x, ball.y); g.lineTo(drag[0], drag[1]); g.stroke(); }
        g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(ball.x, ball.y, sunk ? 5 : BR, 0, 7); g.fill(); g.stroke();
        g.fillStyle = INK; g.font = '800 15px DM Sans,sans-serif'; g.textAlign = 'left'; g.fillText(`Hoyo ${lvl + 1} de ${HOLES.length}`, 12, 24); g.textAlign = 'right'; g.fillText(`Golpes: ${strokes}`, W - 12, 24);
        if (done) { g.fillStyle = INK; g.font = '800 26px Fraunces,Georgia,serif'; g.textAlign = 'center'; g.fillText(strokes === 1 ? '¡Hoyo en uno!' : '¡Al hoyo!', W / 2, Hh / 2); }
        if (over) overlay(g, W, Hh, '¡Recorrido completo!', `Total: ${total} golpes`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });
})();
