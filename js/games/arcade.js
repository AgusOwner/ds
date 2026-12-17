/* Juegos de arcade y reflejos (con canvas) */
(function () {
  const A = Antonia, { h, rnd, shuffle, pick, fmtTime } = A.util;
  const BG = { sky: '#cfe1ff', blue: '#9cc9ff', pale: '#e3edff', navy: '#2f6bff', cyan: '#bfe9ff' };
  const INK = '#0a1b4d', PAPER = '#f1f6ff', SKY = '#9cc9ff', COB = '#2f6bff';

  function makeCanvas(root, w, hh, maxW) {
    const c = document.createElement('canvas'); c.className = 'game'; c.width = w; c.height = hh;
    const cw = Math.min(maxW || w, window.innerWidth - 24, (window.innerHeight - 260) * w / hh > 220 ? (window.innerHeight - 260) * w / hh : 220);
    c.style.width = cw + 'px'; c.style.height = (cw * hh / w) + 'px'; root.appendChild(c);
    const px = (e) => { const r = c.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return [(t.clientX - r.left) * w / r.width, (t.clientY - r.top) * hh / r.height]; };
    return { c, g: c.getContext('2d'), px };
  }
  const overlay = (g, w, hh, t1, t2) => { g.fillStyle = 'rgba(10,27,77,.78)'; g.fillRect(0, 0, w, hh); g.fillStyle = PAPER; g.textAlign = 'center'; g.font = '800 26px Fraunces,Georgia,serif'; g.fillText(t1, w / 2, hh / 2 - 6); g.font = '500 15px DM Sans,sans-serif'; g.fillText(t2 || '', w / 2, hh / 2 + 22); };
  const startBtn = (root, label, fn) => { const b = h('button', 'btn', label); b.onclick = fn; root.appendChild(b); return b; };

  /* ---------- Snake ---------- */
  A.register({
    id: 'snake', name: 'La serpiente', cat: 'Arcade', bg: BG.blue,
    desc: 'Come manzanas y crece sin chocar.', how: 'Usa las flechas, desliza el dedo sobre el tablero o toca los botones. No choques con las paredes ni contigo misma.',
    icon: '<path d="M14 54h28V34h16V18" fill="none" stroke-width="10" stroke="#0a1b4d"/><path d="M14 54h28V34h16V18" fill="none" stroke-width="5" stroke="#2f6bff"/><circle cx="58" cy="14" r="5" fill="#f1f6ff"/>',
    start(ctx) {
      const N = 18, S = 20, { c, g } = makeCanvas(ctx.root, N * S, N * S, 380);
      let snake, dir, nd, food, score, over, acc, speed, started;
      const reset = () => { snake = [[9, 9], [8, 9], [7, 9]]; dir = nd = [1, 0]; score = 0; over = false; acc = 0; speed = .14; started = false; place(); ctx.setScore(0); };
      const place = () => { do { food = [rnd(N), rnd(N)]; } while (snake.some((s) => s[0] === food[0] && s[1] === food[1])); };
      const turn = (d) => { const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[d]; if (v && (v[0] !== -dir[0] || v[1] !== -dir[1])) { nd = v; started = true; } if (over && d) { /* reinicia con tecla */ } };
      const draw = () => {
        g.fillStyle = '#0d2260'; g.fillRect(0, 0, c.width, c.height);
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if ((i + j) % 2) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(i * S, j * S, S, S); }
        g.fillStyle = PAPER; g.beginPath(); g.arc(food[0] * S + S / 2, food[1] * S + S / 2, S * .36, 0, 7); g.fill();
        snake.forEach((s, i) => { g.fillStyle = i ? COB : SKY; g.fillRect(s[0] * S + 1, s[1] * S + 1, S - 2, S - 2); });
        if (!started && !over) overlay(g, c.width, c.height, 'Listo', 'Mueve para empezar');
        if (over) overlay(g, c.width, c.height, 'Fin del juego', `Puntos: ${score}`);
      };
      ctx.loop((dt) => {
        if (started && !over) { acc += dt; while (acc > speed) { acc -= speed; dir = nd; const hd = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
          if (hd[0] < 0 || hd[1] < 0 || hd[0] >= N || hd[1] >= N || snake.some((s) => s[0] === hd[0] && s[1] === hd[1])) { over = true; ctx.record(score); break; }
          snake.unshift(hd); if (hd[0] === food[0] && hd[1] === food[1]) { score++; ctx.setScore(score); speed = Math.max(.06, speed - .003); place(); ctx.beep(600, .06); } else snake.pop(); } }
        draw();
      });
      ctx.keys(turn); ctx.swipe(c, turn); ctx.root.appendChild(ctx.dpad(turn)); startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ---------- Tetris ---------- */
  const SHAPES = { I: [[1, 1, 1, 1]], O: [[1, 1], [1, 1]], T: [[0, 1, 0], [1, 1, 1]], S: [[0, 1, 1], [1, 1, 0]], Z: [[1, 1, 0], [0, 1, 1]], J: [[1, 0, 0], [1, 1, 1]], L: [[0, 0, 1], [1, 1, 1]] };
  const TCOL = { I: '#bfe9ff', O: '#f1f6ff', T: '#6a5cff', S: '#2f6bff', Z: '#9cc9ff', J: '#1b47c9', L: '#00a6d6' };
  A.register({
    id: 'tetris', name: 'Bloques', cat: 'Arcade', bg: BG.navy,
    desc: 'Encaja las piezas y limpia líneas.', how: 'Mueve con ← →, gira con ↑, baja con ↓ y deja caer con espacio. Cada línea completa desaparece y suma puntos.',
    icon: '<rect x="14" y="14" width="14" height="14" fill="#9cc9ff"/><rect x="28" y="14" width="14" height="14" fill="#9cc9ff"/><rect x="28" y="28" width="14" height="14" fill="#9cc9ff"/><rect x="28" y="42" width="14" height="14" fill="#9cc9ff"/><rect x="42" y="42" width="14" height="14" fill="#f1f6ff"/><rect x="14" y="42" width="14" height="14" fill="#f1f6ff"/>',
    start(ctx) {
      const W = 10, H = 20, S = 24, { c, g } = makeCanvas(ctx.root, W * S, H * S, 250);
      let grid, cur, nxt, score, lines, over, acc, started;
      const rot = (m) => m[0].map((_, i) => m.map((r) => r[i]).reverse());
      const newP = () => { const k = nxt || pick(Object.keys(SHAPES)); nxt = pick(Object.keys(SHAPES)); return { k, m: SHAPES[k], x: Math.floor((W - SHAPES[k][0].length) / 2), y: 0 }; };
      const hit = (p, m, x, y) => m.some((r, i) => r.some((v, j) => v && (x + j < 0 || x + j >= W || y + i >= H || (y + i >= 0 && grid[y + i][x + j]))));
      const reset = () => { grid = Array.from({ length: H }, () => Array(W).fill(0)); nxt = null; cur = newP(); score = 0; lines = 0; over = false; acc = 0; started = false; ctx.setScore(0); };
      const lock = () => { cur.m.forEach((r, i) => r.forEach((v, j) => { if (v) grid[cur.y + i][cur.x + j] = cur.k; })); let n = 0; for (let y = H - 1; y >= 0; y--) if (grid[y].every(Boolean)) { grid.splice(y, 1); grid.unshift(Array(W).fill(0)); n++; y++; } if (n) { lines += n; score += [0, 100, 300, 500, 800][n]; ctx.setScore(score); ctx.beep(500 + n * 100, .12); } cur = newP(); if (hit(cur, cur.m, cur.x, cur.y)) { over = true; ctx.record(score); } };
      const move = (dx) => { if (!over && !hit(cur, cur.m, cur.x + dx, cur.y)) cur.x += dx; };
      const down = () => { if (over) return false; if (!hit(cur, cur.m, cur.x, cur.y + 1)) { cur.y++; return true; } lock(); return false; };
      const spin = () => { const m = rot(cur.m); for (const k of [0, -1, 1, -2, 2]) if (!hit(cur, m, cur.x + k, cur.y)) { cur.m = m; cur.x += k; return; } };
      const act = (d) => { started = true; if (d === 'left') move(-1); else if (d === 'right') move(1); else if (d === 'up') spin(); else if (d === 'down') { down(); score++; ctx.setScore(score); } else if (d === 'space') { while (down()); } };
      const cell = (x, y, col) => { g.fillStyle = col; g.fillRect(x * S + 1, y * S + 1, S - 2, S - 2); g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(x * S + 1.5, y * S + 1.5, S - 3, S - 3); };
      ctx.loop((dt) => {
        if (started && !over) { acc += dt; const sp = Math.max(.08, .6 - Math.floor(lines / 8) * .06); if (acc > sp) { acc = 0; down(); } }
        g.fillStyle = '#0d2260'; g.fillRect(0, 0, c.width, c.height);
        grid.forEach((r, y) => r.forEach((v, x) => { if (v) cell(x, y, TCOL[v]); }));
        if (!over) { let gy = cur.y; while (!hit(cur, cur.m, cur.x, gy + 1)) gy++; cur.m.forEach((r, i) => r.forEach((v, j) => { if (v) { g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect((cur.x + j) * S + 1, (gy + i) * S + 1, S - 2, S - 2); } })); cur.m.forEach((r, i) => r.forEach((v, j) => { if (v) cell(cur.x + j, cur.y + i, TCOL[cur.k]); })); }
        if (!started && !over) overlay(g, c.width, c.height, 'Bloques', 'Toca una flecha para empezar');
        if (over) overlay(g, c.width, c.height, 'Fin del juego', `Puntos: ${score}`);
      });
      ctx.keys(act);
      const pad = h('div', 'row'); [['⟲', 'up'], ['←', 'left'], ['↓', 'down'], ['→', 'right'], ['⤓', 'space']].forEach(([t, d]) => { const b = h('button', 'key', t); b.style.cssText = 'min-width:56px;height:52px;font-size:1.25rem;touch-action:manipulation'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); act(d); }); pad.appendChild(b); });
      ctx.root.appendChild(pad); startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ---------- Pong ---------- */
  A.register({
    id: 'pong', name: 'Pong', cat: 'Arcade', bg: BG.sky,
    desc: 'Rebota la bola y vence a la máquina.', how: 'Mueve tu paleta (abajo) con el dedo, el ratón o las flechas ← →. Marca puntos; pierdes si ella llega a 5.',
    icon: '<rect x="22" y="10" width="28" height="6" rx="3" fill="#f1f6ff"/><rect x="22" y="56" width="28" height="6" rx="3" fill="#2f6bff"/><circle cx="40" cy="36" r="5" fill="#9cc9ff"/>',
    start(ctx) {
      const W = 320, Hh = 440, { c, g, px } = makeCanvas(ctx.root, W, Hh, 340), PW = 64;
      let me, cpu, ball, vx, vy, mine, hers, started, over;
      const serve = (d) => { ball = [W / 2, Hh / 2]; const a = (Math.random() - .5) * 1.0; vx = 190 * Math.sin(a); vy = 250 * d; };
      const reset = () => { me = cpu = W / 2; mine = hers = 0; started = false; over = false; serve(1); ctx.setScore(0); };
      const mv = (e) => { e.preventDefault(); me = Math.max(PW / 2, Math.min(W - PW / 2, px(e)[0])); started = true; };
      ctx.listen(c, 'pointermove', mv); ctx.listen(c, 'touchmove', mv, { passive: false }); ctx.listen(c, 'pointerdown', mv);
      let key = 0; ctx.listen(window, 'keydown', (e) => { if (e.key === 'ArrowLeft') { key = -1; started = true; } if (e.key === 'ArrowRight') { key = 1; started = true; } }); ctx.listen(window, 'keyup', () => { key = 0; });
      ctx.loop((dt) => {
        if (started && !over) {
          me = Math.max(PW / 2, Math.min(W - PW / 2, me + key * 330 * dt));
          ball[0] += vx * dt; ball[1] += vy * dt;
          if (ball[0] < 8 || ball[0] > W - 8) { vx = -vx; ball[0] = Math.max(8, Math.min(W - 8, ball[0])); }
          cpu += Math.max(-1, Math.min(1, (ball[0] - cpu) / 14)) * 165 * dt;
          if (vy > 0 && ball[1] > Hh - 30 && ball[1] < Hh - 18 && Math.abs(ball[0] - me) < PW / 2 + 6) { vy = -Math.min(520, Math.abs(vy) * 1.06); vx += (ball[0] - me) * 5; ball[1] = Hh - 30; ctx.beep(440, .05); }
          if (vy < 0 && ball[1] < 30 && ball[1] > 18 && Math.abs(ball[0] - cpu) < PW / 2 + 6) { vy = Math.min(520, Math.abs(vy) * 1.04); vx += (ball[0] - cpu) * 4; ball[1] = 30; ctx.beep(330, .05); }
          if (ball[1] < -10) { mine++; ctx.setScore(mine); ctx.record(mine); started = false; serve(1); }
          if (ball[1] > Hh + 10) { hers++; started = false; serve(-1); if (hers >= 5) over = true; }
        }
        g.fillStyle = '#0d2260'; g.fillRect(0, 0, W, Hh); g.setLineDash([8, 10]); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, Hh / 2); g.lineTo(W, Hh / 2); g.stroke(); g.setLineDash([]);
        g.fillStyle = SKY; g.fillRect(cpu - PW / 2, 18, PW, 10); g.fillStyle = PAPER; g.fillRect(me - PW / 2, Hh - 28, PW, 10);
        g.beginPath(); g.arc(ball[0], ball[1], 7, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '800 22px DM Sans,sans-serif'; g.textAlign = 'left'; g.fillText('Ella ' + hers, 10, Hh / 2 - 12); g.fillText('Tú ' + mine, 10, Hh / 2 + 28);
        if (!started && !over) overlay(g, W, Hh, 'Pong', 'Mueve tu paleta para empezar');
        if (over) overlay(g, W, Hh, 'Perdiste', `Marcaste ${mine} puntos`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ---------- Rompe ladrillos ---------- */
  A.register({
    id: 'ladrillos', name: 'Rompe ladrillos', cat: 'Arcade', bg: BG.cyan,
    desc: 'Rompe todos los ladrillos con la bola.', how: 'Mueve la paleta con el dedo, el ratón o las flechas. Cada ladrillo suma 10 puntos. Tienes 3 vidas.',
    icon: '<rect x="10" y="12" width="20" height="9" fill="#2f6bff"/><rect x="32" y="12" width="20" height="9" fill="#9cc9ff"/><rect x="21" y="23" width="20" height="9" fill="#f1f6ff"/><rect x="43" y="23" width="20" height="9" fill="#2f6bff"/><circle cx="36" cy="46" r="4" fill="#0a1b4d"/><rect x="24" y="58" width="24" height="5" rx="2" fill="#0a1b4d"/>',
    start(ctx) {
      const W = 320, Hh = 440, { c, g, px } = makeCanvas(ctx.root, W, Hh, 340), COLS = 8, ROWS = 6, BW = W / COLS;
      let pad, ball, vx, vy, bricks, lives, score, started, over, won, PW;
      const reset = () => { pad = W / 2; PW = 64; bricks = Array.from({ length: ROWS }, () => Array(COLS).fill(1)); lives = 3; score = 0; started = false; over = won = false; ball = [W / 2, Hh - 50]; vx = 0; vy = 0; ctx.setScore(0); };
      const launch = () => { if (!started && !over) { started = true; vx = (Math.random() - .5) * 160; vy = -300; } };
      const mv = (e) => { e.preventDefault(); pad = Math.max(PW / 2, Math.min(W - PW / 2, px(e)[0])); if (!started) ball[0] = pad; }; ctx.listen(c, 'pointermove', mv); ctx.listen(c, 'touchmove', mv, { passive: false }); ctx.listen(c, 'pointerdown', (e) => { mv(e); launch(); });
      let key = 0; ctx.listen(window, 'keydown', (e) => { if (e.key === 'ArrowLeft') key = -1; if (e.key === 'ArrowRight') key = 1; if (e.key === ' ') launch(); }); ctx.listen(window, 'keyup', () => { key = 0; });
      const shade = ['#f1f6ff', '#bfe9ff', '#9cc9ff', '#6fb0ff', '#4a95ff', '#2f6bff'];
      ctx.loop((dt) => {
        pad = Math.max(PW / 2, Math.min(W - PW / 2, pad + key * 360 * dt)); if (!started) ball[0] = pad;
        if (started && !over) {
          ball[0] += vx * dt; ball[1] += vy * dt;
          if (ball[0] < 6 || ball[0] > W - 6) { vx = -vx; ball[0] = Math.max(6, Math.min(W - 6, ball[0])); } if (ball[1] < 6) { vy = Math.abs(vy); ball[1] = 6; }
          if (vy > 0 && ball[1] > Hh - 34 && ball[1] < Hh - 20 && Math.abs(ball[0] - pad) < PW / 2 + 6) { vy = -Math.abs(vy); vx = (ball[0] - pad) * 7; ctx.beep(500, .04); }
          const r = Math.floor((ball[1] - 40) / 20), q = Math.floor(ball[0] / BW);
          if (r >= 0 && r < ROWS && q >= 0 && q < COLS && bricks[r][q]) { bricks[r][q] = 0; vy = -vy; score += 10; ctx.setScore(score); ctx.record(score); ctx.beep(700, .04); if (bricks.flat().every((v) => !v)) { over = won = true; } }
          if (ball[1] > Hh + 8) { lives--; started = false; ball = [pad, Hh - 50]; vx = vy = 0; if (lives <= 0) over = true; }
        }
        g.fillStyle = '#0d2260'; g.fillRect(0, 0, W, Hh);
        bricks.forEach((row, r) => row.forEach((v, q) => { if (v) { g.fillStyle = shade[r]; g.fillRect(q * BW + 2, 40 + r * 20 + 2, BW - 4, 16); } }));
        g.fillStyle = PAPER; g.fillRect(pad - PW / 2, Hh - 30, PW, 10); g.beginPath(); g.arc(ball[0], ball[1], 6, 0, 7); g.fill();
        g.font = '700 14px DM Sans,sans-serif'; g.textAlign = 'right'; g.fillText('Vidas: ' + lives, W - 8, 20);
        if (!started && !over) overlay(g, W, Hh, 'Rompe ladrillos', 'Toca para lanzar la bola');
        if (over) overlay(g, W, Hh, won ? '¡Los rompiste todos!' : 'Fin del juego', `Puntos: ${score}`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ---------- Vuelo (tipo flappy) ---------- */
  A.register({
    id: 'vuelo', name: 'Vuelo de papel', cat: 'Arcade', bg: BG.sky,
    desc: 'Mantén el avioncito entre las torres.', how: 'Toca la pantalla, haz clic o pulsa espacio para subir. Pasa entre los huecos sin tocar nada.',
    icon: '<path d="M10 40l50-24-14 40-12-14z" fill="#f1f6ff"/><path d="M34 42l12-26" fill="none"/>',
    start(ctx) {
      const W = 320, Hh = 460, { c, g } = makeCanvas(ctx.root, W, Hh, 340);
      let y, vy, pipes, score, over, started, t;
      const reset = () => { y = Hh / 2; vy = 0; pipes = []; score = 0; over = false; started = false; t = 0; ctx.setScore(0); };
      const flap = () => { if (over) return; started = true; vy = -330; ctx.beep(500, .04); };
      ctx.listen(c, 'pointerdown', (e) => { e.preventDefault(); flap(); }); ctx.keys((d) => { if (d === 'space' || d === 'up') flap(); });
      ctx.loop((dt) => {
        if (started && !over) {
          t += dt; vy += 900 * dt; y += vy * dt;
          if (!pipes.length || pipes[pipes.length - 1].x < W - 170) pipes.push({ x: W + 20, gap: 90 + rnd(40), top: 70 + rnd(Hh - 270), ok: false });
          pipes.forEach((p) => { p.x -= 120 * dt; if (!p.ok && p.x + 26 < 70) { p.ok = true; score++; ctx.setScore(score); ctx.record(score); } if (70 + 10 > p.x && 70 - 10 < p.x + 52 && (y - 8 < p.top || y + 8 > p.top + p.gap)) over = true; });
          pipes = pipes.filter((p) => p.x > -60); if (y > Hh - 10 || y < 0) over = true; if (over) ctx.record(score);
        }
        const sk = g.createLinearGradient(0, 0, 0, Hh); sk.addColorStop(0, '#1b47c9'); sk.addColorStop(1, '#9cc9ff'); g.fillStyle = sk; g.fillRect(0, 0, W, Hh);
        g.fillStyle = 'rgba(255,255,255,.5)'; [[40, 90, 22], [200, 150, 28], [270, 60, 18]].forEach(([x, yy, r]) => { g.beginPath(); g.arc(((x - t * 20) % (W + 60) + W + 60) % (W + 60) - 30, yy, r, 0, 7); g.fill(); });
        pipes.forEach((p) => { g.fillStyle = INK; g.fillRect(p.x, 0, 52, p.top); g.fillRect(p.x, p.top + p.gap, 52, Hh); g.fillStyle = COB; g.fillRect(p.x + 4, 0, 44, p.top - 4); g.fillRect(p.x + 4, p.top + p.gap + 4, 44, Hh); });
        g.save(); g.translate(70, y); g.rotate(Math.max(-.5, Math.min(.9, vy / 500))); g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(16, 0); g.lineTo(-14, -11); g.lineTo(-8, 0); g.lineTo(-14, 11); g.closePath(); g.fill(); g.stroke(); g.restore();
        g.fillStyle = PAPER; g.font = '800 34px Fraunces,Georgia,serif'; g.textAlign = 'center'; g.fillText(score, W / 2, 56);
        if (!started && !over) overlay(g, W, Hh, 'Vuelo de papel', 'Toca para despegar');
        if (over) overlay(g, W, Hh, 'Te estrellaste', `Pasaste ${score} torres`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ---------- Atrapa estrellas ---------- */
  A.register({
    id: 'estrellas', name: 'Atrapa estrellas', cat: 'Arcade', bg: BG.navy,
    desc: 'Recoge estrellas y esquiva las rocas.', how: 'Mueve la canasta con el dedo, el ratón o las flechas. Cada estrella suma un punto; si una roca te toca pierdes una vida (tienes 3).',
    icon: '<path d="M36 10l7 16 17 2-13 11 4 17-15-9-15 9 4-17-13-11 17-2z" fill="#f1f6ff"/><path d="M20 62h32l-4-10H24z" fill="#9cc9ff"/>',
    start(ctx) {
      const W = 320, Hh = 440, { c, g, px } = makeCanvas(ctx.root, W, Hh, 340);
      let bx, items, score, lives, over, started, spawn, t;
      const reset = () => { bx = W / 2; items = []; score = 0; lives = 3; over = false; started = false; spawn = 0; t = 0; ctx.setScore(0); };
      const mv = (e) => { e.preventDefault(); bx = Math.max(26, Math.min(W - 26, px(e)[0])); started = true; }; ctx.listen(c, 'pointermove', mv); ctx.listen(c, 'touchmove', mv, { passive: false }); ctx.listen(c, 'pointerdown', mv);
      let key = 0; ctx.listen(window, 'keydown', (e) => { if (e.key === 'ArrowLeft') { key = -1; started = true; } if (e.key === 'ArrowRight') { key = 1; started = true; } }); ctx.listen(window, 'keyup', () => { key = 0; });
      const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
      ctx.loop((dt) => {
        if (started && !over) {
          t += dt; bx = Math.max(26, Math.min(W - 26, bx + key * 360 * dt)); spawn -= dt;
          if (spawn <= 0) { spawn = Math.max(.35, .85 - t / 80); items.push({ x: 16 + rnd(W - 32), y: -10, rock: Math.random() < .28, v: 110 + rnd(60) + t * 2 }); }
          items.forEach((it) => { it.y += it.v * dt; if (it.y > Hh - 44 && it.y < Hh - 18 && Math.abs(it.x - bx) < 32) { it.dead = true; if (it.rock) { lives--; ctx.beep(150, .15, 'square'); if (lives <= 0) { over = true; ctx.record(score); } } else { score++; ctx.setScore(score); ctx.record(score); ctx.beep(800, .05); } } if (it.y > Hh + 20) it.dead = true; });
          items = items.filter((i) => !i.dead);
        }
        const sk = g.createLinearGradient(0, 0, 0, Hh); sk.addColorStop(0, '#07133a'); sk.addColorStop(1, '#1b47c9'); g.fillStyle = sk; g.fillRect(0, 0, W, Hh);
        g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 24; i++) g.fillRect((i * 97) % W, (i * 61 + t * 12) % Hh, 2, 2);
        items.forEach((it) => { if (it.rock) { g.fillStyle = '#5a6a9a'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(it.x - 12, it.y + 8); g.lineTo(it.x - 8, it.y - 10); g.lineTo(it.x + 6, it.y - 12); g.lineTo(it.x + 13, it.y + 4); g.lineTo(it.x + 2, it.y + 12); g.closePath(); g.fill(); g.stroke(); } else { g.fillStyle = PAPER; star(it.x, it.y, 13); } });
        g.fillStyle = SKY; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(bx - 28, Hh - 40); g.lineTo(bx + 28, Hh - 40); g.lineTo(bx + 20, Hh - 16); g.lineTo(bx - 20, Hh - 16); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = PAPER; g.font = '700 15px DM Sans,sans-serif'; g.textAlign = 'right'; g.fillText('Vidas: ' + lives, W - 8, 22);
        if (!started && !over) overlay(g, W, Hh, 'Atrapa estrellas', 'Mueve la canasta para empezar');
        if (over) overlay(g, W, Hh, 'Fin del juego', `Atrapaste ${score} estrellas`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ---------- Topos ---------- */
  A.register({
    id: 'topos', name: 'Atrapa al topo', cat: 'Reflejos', bg: BG.pale,
    desc: 'Toca los topos antes de que se escondan.', how: 'Tienes 30 segundos. Cada topo que toques suma un punto. Cada vez salen más rápido.',
    icon: '<ellipse cx="36" cy="54" rx="22" ry="8" fill="#0a1b4d"/><path d="M20 54c0-20 6-30 16-30s16 10 16 30z" fill="#2f6bff"/><circle cx="30" cy="38" r="2.5" fill="#f1f6ff" stroke="none"/><circle cx="42" cy="38" r="2.5" fill="#f1f6ff" stroke="none"/><ellipse cx="36" cy="44" rx="4" ry="3" fill="#9cc9ff"/>',
    start(ctx) {
      const root = ctx.root; let score, t, active, playing;
      const info = h('div', 'stat', 'Tiempo: 30'), bd = h('div', 'grid-b'), msg = h('div', 'msg'), go = h('button', 'btn', 'Empezar');
      const size = Math.min(360, window.innerWidth - 40); bd.style.cssText = `grid-template-columns:repeat(3,1fr);width:${size}px;gap:10px`;
      const holes = [...Array(9)].map((_, i) => { const b = h('button'); b.style.cssText = `aspect-ratio:1;border-radius:50%;border:3px solid #0a1b4d;background:radial-gradient(circle at 50% 70%,#0d2260 55%,#cfe1ff 56%);position:relative;overflow:hidden`; b.setAttribute('aria-label', 'Agujero ' + (i + 1)); b.onclick = () => hit(i); bd.appendChild(b); return b; });
      root.append(info, bd, msg, go);
      const show = () => { holes.forEach((b) => { b.innerHTML = ''; }); if (active >= 0) holes[active].innerHTML = '<span style="position:absolute;inset:18% 14% 0;background:#2f6bff;border:3px solid #0a1b4d;border-radius:50% 50% 0 0;display:grid;place-items:center;font-size:1.6rem;color:#f1f6ff">••</span>'; };
      const hit = (i) => { if (!playing || i !== active) return; score++; ctx.setScore(score); ctx.beep(700, .05); active = -1; show(); };
      const tick = () => { if (!playing) return; let n; do { n = rnd(9); } while (n === active); active = n; show(); ctx.later(tick, Math.max(380, 900 - score * 22)); };
      go.onclick = () => { score = 0; t = 30; playing = true; active = -1; ctx.setScore(0); msg.textContent = ''; go.disabled = true; info.textContent = 'Tiempo: 30'; tick(); };
      ctx.timer(() => { if (!playing) return; t--; info.textContent = 'Tiempo: ' + t; if (t <= 0) { playing = false; active = -1; show(); go.disabled = false; go.textContent = 'Otra vez'; msg.textContent = `¡Atrapaste ${score} topos!`; msg.className = 'msg ok'; ctx.record(score); } }, 1000);
    }
  });

  /* ---------- Reflejos ---------- */
  A.register({
    id: 'reflejos', name: 'Prueba de reflejos', cat: 'Reflejos', bg: BG.cyan, lower: true, fmt: (n) => n + ' ms', fmtScore: (n) => n + ' ms',
    desc: '¿Qué tan rápida eres?', how: 'Espera a que el cuadro cambie de color y toca lo más rápido que puedas. Son 5 intentos; se promedia tu tiempo. Si tocas antes, ese intento no cuenta.',
    icon: '<circle cx="36" cy="38" r="24" fill="#f1f6ff"/><path d="M36 38V22M36 38l10 6" fill="none" stroke-width="4"/><path d="M30 10h12" fill="none" stroke-width="5"/>',
    start(ctx) {
      const root = ctx.root; let round = 0, times = [], state = 'idle', tStart = 0, to;
      const box = h('button'); box.style.cssText = 'width:min(420px,92vw);height:260px;border:3px solid #0a1b4d;border-radius:18px;font:800 1.4rem var(--serif);box-shadow:4px 4px 0 #0a1b4d;color:#f1f6ff;background:#1b47c9';
      const msg = h('div', 'msg'); root.append(box, msg); ctx.cleanup(() => clearTimeout(to));
      const set = (bg, text) => { box.style.background = bg; box.style.color = bg === '#f1f6ff' ? '#0a1b4d' : '#f1f6ff'; box.textContent = text; };
      const wait = () => { state = 'wait'; set('#0a1b4d', 'Espera…'); to = setTimeout(() => { state = 'go'; tStart = performance.now(); set('#f1f6ff', '¡Ahora!'); }, 1200 + rnd(2800)); };
      set('#1b47c9', 'Toca para empezar'); ctx.setScore(0);
      box.onpointerdown = (e) => {
        e.preventDefault();
        if (state === 'idle' || state === 'done') { round = 0; times = []; msg.textContent = ''; wait(); }
        else if (state === 'wait') { clearTimeout(to); state = 'idle'; set('#d6404a', 'Muy pronto. Toca para repetir'); }
        else if (state === 'go') {
          const ms = Math.round(performance.now() - tStart); times.push(ms); round++; msg.textContent = `${ms} ms`; msg.className = 'msg';
          if (round < 5) { set('#2f6bff', `${ms} ms · toca para seguir (${round}/5)`); state = 'idle2'; } else { const avg = Math.round(times.reduce((a, b) => a + b) / 5); ctx.setScore(avg); ctx.record(avg); msg.textContent = `Promedio: ${avg} ms`; msg.className = 'msg ok'; set('#1b47c9', 'Toca para jugar otra vez'); state = 'done'; }
        } else if (state === 'idle2') wait();
      };
    }
  });

  /* ---------- Simón ---------- */
  A.register({
    id: 'simon', name: 'Simón dice', cat: 'Reflejos', bg: BG.blue,
    desc: 'Repite la secuencia de luces y sonidos.', how: 'Mira la secuencia y repítela tocando los colores en el mismo orden. Cada ronda añade un paso más.',
    icon: '<path d="M36 10a26 26 0 0 1 26 26H36z" fill="#2f6bff"/><path d="M62 36a26 26 0 0 1-26 26V36z" fill="#9cc9ff"/><path d="M36 62A26 26 0 0 1 10 36h26z" fill="#f1f6ff"/><path d="M10 36A26 26 0 0 1 36 10v26z" fill="#1b47c9"/>',
    start(ctx) {
      const root = ctx.root, COL = [['#2f6bff', '#8fb2ff', 262], ['#00a6d6', '#8fe3f7', 330], ['#6a5cff', '#c0b9ff', 392], ['#1b47c9', '#9fb7f2', 523]];
      let seq = [], idx = 0, playing = false, accept = false;
      const msg = h('div', 'msg', 'Toca “Empezar”'), bd = h('div'), size = Math.min(320, window.innerWidth - 40); bd.style.cssText = `display:grid;grid-template-columns:1fr 1fr;gap:10px;width:${size}px`;
      const pads = COL.map((c, i) => { const b = h('button'); b.style.cssText = `aspect-ratio:1;border-radius:${['100% 14px 14px 14px', '14px 100% 14px 14px', '14px 14px 14px 100%', '14px 14px 100% 14px'][i]};background:${c[0]};border:3px solid #0a1b4d;transition:background .1s`; b.setAttribute('aria-label', 'Color ' + (i + 1)); b.onclick = () => press(i); bd.appendChild(b); return b; });
      const go = h('button', 'btn', 'Empezar'); root.append(msg, bd, go);
      const flash = async (i) => { pads[i].style.background = COL[i][1]; ctx.beep(COL[i][2], .3, 'triangle', .12); await A.util.sleep(320); pads[i].style.background = COL[i][0]; await A.util.sleep(120); };
      let alive = true; ctx.cleanup(() => { alive = false; });
      const round = async () => { accept = false; seq.push(rnd(4)); idx = 0; msg.textContent = 'Mira…'; msg.className = 'msg'; await A.util.sleep(500); for (const s of seq) { if (!alive) return; await flash(s); } msg.textContent = 'Tu turno'; accept = true; };
      const press = async (i) => {
        if (!accept) return; flash(i);
        if (i !== seq[idx]) { accept = false; msg.textContent = `Fallaste. Llegaste a la ronda ${seq.length}`; msg.className = 'msg bad'; ctx.record(seq.length - 1); go.disabled = false; go.textContent = 'Otra vez'; return; }
        idx++; if (idx === seq.length) { ctx.setScore(seq.length); ctx.record(seq.length); accept = false; msg.textContent = '¡Bien!'; msg.className = 'msg ok'; await A.util.sleep(700); if (alive) round(); }
      };
      go.onclick = () => { seq = []; ctx.setScore(0); go.disabled = true; round(); };
    }
  });

  /* ---------- Laberinto ---------- */
  A.register({
    id: 'laberinto', name: 'Laberinto', cat: 'Arcade', bg: BG.pale, lower: true, fmt: fmtTime, fmtScore: fmtTime,
    desc: 'Encuentra la salida lo más rápido posible.', how: 'Mueve el punto con las flechas, deslizando el dedo o con los botones, desde la esquina de arriba hasta la meta de abajo.',
    icon: '<path d="M10 10h52v52H10zM22 10v28h14M36 22h14v28H26M50 62V50" fill="none"/><circle cx="16" cy="16" r="3" fill="#2f6bff"/>',
    start(ctx) {
      const root = ctx.root; let lv = 1, curMv = () => {}, tick = () => {}; ctx.timer(() => tick(), 1000);
      ctx.keys((d) => curMv(d));
      function run() {
        root.innerHTML = '';
        const n = [8, 12, 16][lv], row = h('div', 'row'); ['Pequeño', 'Mediano', 'Grande'].forEach((l, i) => { const b = h('button', 'btn' + (i === lv ? '' : ' alt'), l); b.onclick = () => { lv = i; run(); }; row.appendChild(b); }); root.appendChild(row);
        const cells = Array.from({ length: n }, () => Array.from({ length: n }, () => ({ w: [1, 1, 1, 1], seen: false }))); // arriba, derecha, abajo, izquierda
        const st = [[0, 0]]; cells[0][0].seen = true; const D = [[-1, 0], [0, 1], [1, 0], [0, -1]];
        while (st.length) { const [r, q] = st[st.length - 1], op = D.map((d, i) => [r + d[0], q + d[1], i]).filter(([y, x]) => y >= 0 && x >= 0 && y < n && x < n && !cells[y][x].seen); if (!op.length) { st.pop(); continue; } const [y, x, i] = pick(op); cells[r][q].w[i] = 0; cells[y][x].w[(i + 2) % 4] = 0; cells[y][x].seen = true; st.push([y, x]); }
        const S = 28, { c, g } = makeCanvas(root, n * S + 8, n * S + 8, 400); let p = [0, 0], t0 = 0, done = false; const msg = h('div', 'msg'); root.appendChild(msg);
        const draw = () => {
          g.fillStyle = PAPER; g.fillRect(0, 0, c.width, c.height); g.save(); g.translate(4, 4); g.fillStyle = SKY; g.fillRect((n - 1) * S + 3, (n - 1) * S + 3, S - 6, S - 6);
          g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
          cells.forEach((row, r) => row.forEach((cl, q) => { const x = q * S, y = r * S; if (cl.w[0]) { g.moveTo(x, y); g.lineTo(x + S, y); } if (cl.w[1]) { g.moveTo(x + S, y); g.lineTo(x + S, y + S); } if (cl.w[2]) { g.moveTo(x, y + S); g.lineTo(x + S, y + S); } if (cl.w[3]) { g.moveTo(x, y); g.lineTo(x, y + S); } })); g.stroke();
          g.fillStyle = COB; g.beginPath(); g.arc(p[1] * S + S / 2, p[0] * S + S / 2, S * .3, 0, 7); g.fill(); g.restore();
        };
        const mv = (d) => { if (done) return; const i = ['up', 'right', 'down', 'left'].indexOf(d); if (i < 0 || cells[p[0]][p[1]].w[i]) return; if (!t0) t0 = Date.now(); p = [p[0] + D[i][0], p[1] + D[i][1]]; draw(); if (p[0] === n - 1 && p[1] === n - 1) { done = true; const s = Math.max(1, Math.round((Date.now() - t0) / 1000)); msg.textContent = `¡Salida encontrada en ${fmtTime(s)}!`; msg.className = 'msg ok'; ctx.setScore(s); if (lv === 1) ctx.record(s); } };
        curMv = mv; ctx.swipe(c, mv); root.appendChild(ctx.dpad(mv)); const nw = h('button', 'btn alt', 'Otro laberinto'); nw.onclick = run; root.appendChild(nw);
        tick = () => { if (t0 && !done) ctx.setScore(Math.round((Date.now() - t0) / 1000)); }; ctx.setScore(0); draw();
      }
      run();
    }
  });
})();
