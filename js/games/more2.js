/* Más juegos (2/2) */
(function () {
  const A = Antonia, { h, rnd, shuffle, pick, fmtTime } = A.util;
  const BG = { sky: '#cfe1ff', blue: '#9cc9ff', pale: '#e3edff', navy: '#2f6bff', cyan: '#bfe9ff' };
  const INK = '#0a1b4d', PAPER = '#f1f6ff', SKY = '#9cc9ff', COB = '#2f6bff';
  function makeCanvas(root, w, hh, maxW) {
    const c = document.createElement('canvas'); c.className = 'game'; c.width = w; c.height = hh;
    const cw = Math.min(maxW || w, window.innerWidth - 24); c.style.width = cw + 'px'; c.style.height = (cw * hh / w) + 'px'; root.appendChild(c);
    const px = (e) => { const r = c.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return [(t.clientX - r.left) * w / r.width, (t.clientY - r.top) * hh / r.height]; };
    return { c, g: c.getContext('2d'), px };
  }
  const overlay = (g, w, hh, t1, t2) => { g.fillStyle = 'rgba(10,27,77,.78)'; g.fillRect(0, 0, w, hh); g.fillStyle = PAPER; g.textAlign = 'center'; g.font = '800 26px Fraunces,Georgia,serif'; g.fillText(t1, w / 2, hh / 2 - 6); g.font = '500 15px DM Sans,sans-serif'; g.fillText(t2 || '', w / 2, hh / 2 + 22); };
  const startBtn = (root, label, fn) => { const b = h('button', 'btn alt', label); b.onclick = fn; root.appendChild(b); return b; };
  const lvlBtns = (parent, labels, cur, on) => { const r = h('div', 'row'); labels.forEach((l, i) => { const b = h('button', 'btn' + (i === cur ? '' : ' alt'), l); b.onclick = () => on(i); r.appendChild(b); }); parent.appendChild(r); };

  /* ---------- 41. Nonograma ---------- */
  A.register({
    id: 'nonograma', name: 'Nonograma', cat: 'Ingenio', bg: BG.cyan, lower: true, fmt: fmtTime, fmtScore: fmtTime,
    desc: 'Pinta casillas siguiendo las pistas.', how: 'Los números dicen cuántas casillas seguidas van pintadas en cada fila y columna. Toca para pintar; toca otra vez para marcar con una cruz y otra para limpiar.',
    icon: '<rect x="10" y="10" width="52" height="52" rx="4" fill="#f1f6ff"/><rect x="24" y="24" width="12" height="12" fill="#2f6bff"/><rect x="36" y="36" width="12" height="12" fill="#2f6bff"/><rect x="48" y="24" width="12" height="12" fill="#2f6bff"/><rect x="24" y="48" width="12" height="12" fill="#2f6bff"/>',
    start(ctx) {
      const root = ctx.root; let lv = 0, curTick = () => {}; ctx.timer(() => curTick(), 1000);
      const clue = (a) => { const o = []; let k = 0; a.forEach((v) => { if (v) k++; else if (k) { o.push(k); k = 0; } }); if (k) o.push(k); return o.length ? o : [0]; };
      function run() {
        root.innerHTML = ''; lvlBtns(root, ['5×5', '7×7', '10×10'], lv, (i) => { lv = i; run(); });
        const n = [5, 7, 10][lv]; let sol; do { sol = Array.from({ length: n }, () => Array.from({ length: n }, () => (Math.random() < .55 ? 1 : 0))); } while (sol.flat().filter(Boolean).length < n * 2);
        const rc = sol.map(clue), cc = [...Array(n)].map((_, c) => clue(sol.map((r) => r[c]))); const st = Array.from({ length: n }, () => Array(n).fill(0)); let t0 = Date.now(), done = false;
        const cs = Math.min(36, Math.floor((window.innerWidth - 110) / n)); const wrap = h('div'); wrap.style.cssText = `display:grid;grid-template-columns:auto repeat(${n},${cs}px);gap:2px;align-items:center`; const msg = h('div', 'msg'); root.append(wrap, msg);
        const ok = () => st.every((r, i) => JSON.stringify(clue(r.map((v) => (v === 1 ? 1 : 0)))) === JSON.stringify(rc[i])) && [...Array(n)].every((_, c) => JSON.stringify(clue(st.map((r) => (r[c] === 1 ? 1 : 0)))) === JSON.stringify(cc[c]));
        const draw = () => {
          wrap.innerHTML = ''; wrap.appendChild(h('div')); cc.forEach((c) => { const d = h('div', '', c.join('<br>')); d.style.cssText = `font:700 ${cs * .36}px var(--sans);text-align:center;line-height:1.05;color:${INK};align-self:end`; wrap.appendChild(d); });
          for (let r = 0; r < n; r++) { const d = h('div', '', rc[r].join(' ')); d.style.cssText = `font:700 ${cs * .38}px var(--sans);text-align:right;padding-right:6px;white-space:nowrap`; wrap.appendChild(d);
            for (let c = 0; c < n; c++) { const b = h('button', '', st[r][c] === 2 ? '✕' : ''); b.style.cssText = `width:${cs}px;height:${cs}px;border:2px solid ${INK};border-radius:5px;background:${st[r][c] === 1 ? COB : '#fff'};color:#0a1b4d88;font-weight:800;${(c + 1) % 5 === 0 && c < n - 1 ? 'margin-right:4px;' : ''}`; b.setAttribute('aria-label', 'Casilla'); b.onclick = () => { if (done) return; st[r][c] = (st[r][c] + 1) % 3; draw(); if (ok()) { done = true; const s = Math.round((Date.now() - t0) / 1000); msg.textContent = `¡Dibujo completo en ${fmtTime(s)}!`; msg.className = 'msg ok'; ctx.setScore(s); ctx.record(s); } }; wrap.appendChild(b); } }
        };
        curTick = () => { if (!done) ctx.setScore(Math.round((Date.now() - t0) / 1000)); }; ctx.setScore(0); draw();
        const nw = h('button', 'btn alt', 'Otro dibujo'); nw.onclick = run; root.appendChild(nw);
      }
      run();
    }
  });

  /* ---------- 42. Esquiva el tráfico ---------- */
  A.register({
    id: 'trafico', name: 'Esquiva el tráfico', cat: 'Arcade', bg: BG.sky,
    desc: 'Cambia de carril y evita los choques.', how: 'Toca la mitad izquierda o derecha de la pista, o usa las flechas, para cambiar de carril. Aguanta lo más que puedas.',
    icon: '<rect x="14" y="8" width="44" height="56" fill="#0a1b4d"/><path d="M28 10v52M44 10v52" stroke="#f1f6ff" stroke-dasharray="6 6" fill="none" stroke-width="2"/><rect x="18" y="18" width="12" height="18" rx="3" fill="#9cc9ff"/><rect x="42" y="40" width="12" height="18" rx="3" fill="#2f6bff"/>',
    start(ctx) {
      const W = 300, Hh = 460, L = 3, LW = W / L, { c, g, px } = makeCanvas(ctx.root, W, Hh, 330);
      let lane, x, cars, over, started, dist, spawn, speed, off;
      const reset = () => { lane = 1; x = lane * LW + LW / 2; cars = []; over = false; started = false; dist = 0; spawn = 0; speed = 220; off = 0; ctx.setScore(0); };
      const go = (d) => { if (over) return; started = true; if (d === 'left') lane = Math.max(0, lane - 1); if (d === 'right') lane = Math.min(L - 1, lane + 1); };
      ctx.keys(go); ctx.listen(c, 'pointerdown', (e) => { e.preventDefault(); go(px(e)[0] < W / 2 ? 'left' : 'right'); });
      ctx.loop((dt) => {
        if (started && !over) { dist += speed * dt / 20; speed = Math.min(520, 220 + dist * 1.2); off = (off + speed * dt) % 40; x += (lane * LW + LW / 2 - x) * Math.min(1, dt * 14); spawn -= dt; if (spawn <= 0) { spawn = Math.max(.35, 1 - dist / 400); const ln = rnd(L); if (!cars.some((q) => q.y < 60 && q.l !== ln && cars.filter((z) => z.y < 160).length >= 2)) cars.push({ l: ln, y: -60, col: pick(['#2f6bff', '#9cc9ff', '#6a5cff', '#00a6d6']) }); }
          cars.forEach((q) => { q.y += speed * .8 * dt; if (q.y > Hh - 110 && q.y < Hh - 30 && Math.abs(q.l * LW + LW / 2 - x) < 30) over = true; }); cars = cars.filter((q) => q.y < Hh + 60); ctx.setScore(Math.floor(dist)); if (over) { ctx.record(Math.floor(dist)); ctx.beep(120, .3, 'sawtooth'); } }
        g.fillStyle = INK; g.fillRect(0, 0, W, Hh); g.strokeStyle = PAPER; g.lineWidth = 3; g.setLineDash([20, 20]); g.lineDashOffset = -off; for (let i = 1; i < L; i++) { g.beginPath(); g.moveTo(i * LW, 0); g.lineTo(i * LW, Hh); g.stroke(); } g.setLineDash([]);
        const car = (cx, cy, col) => { g.fillStyle = col; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.roundRect(cx - 20, cy - 36, 40, 72, 8); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(cx - 13, cy - 18, 26, 14); };
        cars.forEach((q) => car(q.l * LW + LW / 2, q.y, q.col)); car(x, Hh - 70, PAPER);
        g.fillStyle = PAPER; g.font = '800 22px DM Sans,sans-serif'; g.textAlign = 'left'; g.fillText(Math.floor(dist) + ' m', 10, 28);
        if (!started && !over) overlay(g, W, Hh, 'Esquiva el tráfico', 'Toca un lado para empezar');
        if (over) overlay(g, W, Hh, '¡Choque!', `Recorriste ${Math.floor(dist)} m`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ---------- 43. Defensa estelar ---------- */
  A.register({
    id: 'estelar', name: 'Defensa estelar', cat: 'Arcade', bg: BG.navy,
    desc: 'Dispara a las naves invasoras.', how: 'Mueve tu nave con el dedo, el ratón o las flechas; dispara sola. Cada nave destruida suma un punto. Si una llega abajo o te toca, pierdes una vida (tienes 3).',
    icon: '<path d="M36 10l14 38H22z" fill="#f1f6ff"/><rect x="30" y="50" width="12" height="8" fill="#2f6bff"/><circle cx="18" cy="18" r="5" fill="#9cc9ff"/><circle cx="54" cy="26" r="5" fill="#9cc9ff"/>',
    start(ctx) {
      const W = 320, Hh = 440, { c, g, px } = makeCanvas(ctx.root, W, Hh, 340);
      let sx, shots, foes, score, lives, over, started, fire, spawn, t;
      const reset = () => { sx = W / 2; shots = []; foes = []; score = 0; lives = 3; over = false; started = false; fire = 0; spawn = 0; t = 0; ctx.setScore(0); };
      const mv = (e) => { e.preventDefault(); sx = Math.max(18, Math.min(W - 18, px(e)[0])); started = true; }; ctx.listen(c, 'pointermove', mv); ctx.listen(c, 'touchmove', mv, { passive: false }); ctx.listen(c, 'pointerdown', mv);
      let key = 0; ctx.listen(window, 'keydown', (e) => { if (e.key === 'ArrowLeft') { key = -1; started = true; } if (e.key === 'ArrowRight') { key = 1; started = true; } }); ctx.listen(window, 'keyup', () => { key = 0; });
      ctx.loop((dt) => {
        if (started && !over) {
          t += dt; sx = Math.max(18, Math.min(W - 18, sx + key * 330 * dt)); fire -= dt; if (fire <= 0) { fire = .28; shots.push({ x: sx, y: Hh - 50 }); }
          spawn -= dt; if (spawn <= 0) { spawn = Math.max(.35, 1.0 - t / 70); foes.push({ x: 20 + rnd(W - 40), y: -20, v: 55 + rnd(35) + t * 1.2, ph: Math.random() * 6 }); }
          shots.forEach((s) => { s.y -= 460 * dt; }); foes.forEach((f) => { f.y += f.v * dt; f.x += Math.sin(t * 2 + f.ph) * 40 * dt; });
          shots.forEach((s) => foes.forEach((f) => { if (!f.dead && !s.dead && Math.abs(s.x - f.x) < 17 && Math.abs(s.y - f.y) < 16) { f.dead = s.dead = true; score++; ctx.setScore(score); ctx.record(score); ctx.beep(300, .05, 'square'); } }));
          foes.forEach((f) => { if (!f.dead && (f.y > Hh - 10 || (Math.abs(f.x - sx) < 22 && f.y > Hh - 62))) { f.dead = true; lives--; ctx.beep(110, .2, 'sawtooth'); if (lives <= 0) { over = true; ctx.record(score); } } });
          shots = shots.filter((s) => !s.dead && s.y > -10); foes = foes.filter((f) => !f.dead);
        }
        const sk = g.createLinearGradient(0, 0, 0, Hh); sk.addColorStop(0, '#07133a'); sk.addColorStop(1, '#143aa8'); g.fillStyle = sk; g.fillRect(0, 0, W, Hh);
        g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 30; i++) g.fillRect((i * 83) % W, (i * 47 + t * 40 * (1 + i % 3)) % Hh, 2, 2);
        g.fillStyle = SKY; shots.forEach((s) => g.fillRect(s.x - 2, s.y - 8, 4, 12));
        foes.forEach((f) => { g.fillStyle = '#6a5cff'; g.strokeStyle = PAPER; g.lineWidth = 2; g.beginPath(); g.moveTo(f.x - 16, f.y - 8); g.lineTo(f.x + 16, f.y - 8); g.lineTo(f.x, f.y + 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = PAPER; g.fillRect(f.x - 3, f.y - 4, 6, 5); });
        g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(sx, Hh - 62); g.lineTo(sx + 18, Hh - 20); g.lineTo(sx, Hh - 30); g.lineTo(sx - 18, Hh - 20); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = PAPER; g.font = '700 15px DM Sans,sans-serif'; g.textAlign = 'right'; g.fillText('Vidas: ' + lives, W - 8, 22);
        if (!started && !over) overlay(g, W, Hh, 'Defensa estelar', 'Mueve tu nave para empezar');
        if (over) overlay(g, W, Hh, 'Fin del juego', `Naves destruidas: ${score}`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ---------- 44. Memoria de números ---------- */
  A.register({
    id: 'digitos', name: 'Memoria de números', cat: 'Reflejos', bg: BG.pale,
    desc: '¿Cuántos dígitos puedes recordar?', how: 'Se muestra un número unos segundos. Cuando desaparezca, escríbelo. Cada acierto añade un dígito más.',
    icon: '<text x="36" y="32" font-size="18" font-weight="800" fill="#2f6bff" stroke="none" text-anchor="middle">4 8 1</text><text x="36" y="56" font-size="18" font-weight="800" fill="#0a1b4d" stroke="none" text-anchor="middle">? ? ?</text>',
    start(ctx) {
      const root = ctx.root;
      function run() {
        root.innerHTML = ''; let n = 3, best = 0; ctx.setScore(0);
        const lab = h('div', 'stat'), num = h('div'), inp = h('input', 'txt'), ok = h('button', 'btn', 'Comprobar'), msg = h('div', 'msg'); num.style.cssText = 'font:800 3rem var(--serif);letter-spacing:.12em;min-height:4.2rem;word-break:break-all;text-align:center'; inp.inputMode = 'numeric'; inp.autocomplete = 'off'; inp.style.cssText = 'font-size:1.6rem;text-align:center;width:min(300px,86vw)';
        const row = h('div', 'row'); row.append(inp, ok); root.append(lab, num, row, msg); let code = '', accept = false;
        const round = () => { code = ''; for (let i = 0; i < n; i++) code += i ? rnd(10) : 1 + rnd(9); lab.textContent = `${n} dígitos`; num.textContent = code; inp.value = ''; inp.disabled = true; ok.disabled = true; accept = false; msg.textContent = 'Memoriza…'; msg.className = 'msg'; ctx.later(() => { num.textContent = '• '.repeat(n).trim(); inp.disabled = false; ok.disabled = false; accept = true; msg.textContent = 'Ahora escríbelo'; inp.focus(); }, 1100 + n * 450); };
        const check = () => { if (!accept) return; accept = false; if (inp.value.trim() === code) { best = n; ctx.setScore(n); ctx.record(n); n++; msg.textContent = '¡Correcto!'; msg.className = 'msg ok'; ctx.later(round, 700); } else { num.textContent = code; msg.textContent = `Era ${code}. Llegaste a ${best} dígitos`; msg.className = 'msg bad'; const b = h('button', 'btn', 'Otra vez'); b.onclick = run; root.appendChild(b); } };
        ok.onclick = check; inp.onkeydown = (e) => { if (e.key === 'Enter') check(); }; round();
      }
      run();
    }
  });

  /* ---------- 45. Bingo ---------- */
  A.register({
    id: 'bingo', name: 'Bingo', cat: 'Mesa', bg: BG.blue, lower: true, fmt: (n) => n + ' bolas', fmtScore: (n) => n,
    desc: 'Marca los números que van saliendo.', how: 'Cada pocos segundos sale una bola. Si tienes ese número en tu cartón, tócalo. Completa una fila, columna o diagonal con los menos números posibles.',
    icon: '<circle cx="36" cy="36" r="24" fill="#f1f6ff"/><text x="36" y="45" font-size="26" font-weight="800" fill="#2f6bff" stroke="none" text-anchor="middle">B7</text>',
    start(ctx) {
      const root = ctx.root;
      function run() {
        root.innerHTML = ''; const L = 'BINGO', card = [...Array(5)].map((_, c) => shuffle([...Array(15)].map((_, i) => c * 15 + i + 1)).slice(0, 5)); const rows = [...Array(5)].map((_, r) => card.map((col) => col[r])); rows[2][2] = 0;
        const mk = rows.map((r) => r.map((v) => v === 0)); const bag = shuffle([...Array(75)].map((_, i) => i + 1)); const called = new Set(); let last = null, over = false, ballN = 0; ctx.setScore(0);
        const ball = h('div'); ball.style.cssText = `width:96px;height:96px;border-radius:50%;border:3px solid ${INK};background:${PAPER};display:grid;place-items:center;font:800 1.8rem var(--serif);box-shadow:3px 3px 0 ${INK}`; ball.textContent = '…';
        const hist = h('div', 'row'); hist.style.maxWidth = '420px'; const bd = h('div'); const size = Math.min(360, window.innerWidth - 30); bd.style.cssText = `display:grid;grid-template-columns:repeat(5,1fr);gap:5px;width:${size}px`; const msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Nuevo cartón'); nw.onclick = run; root.append(ball, hist, bd, msg, nw);
        const draw = () => { bd.innerHTML = ''; [...L].forEach((ch) => { const d = h('div', '', ch); d.style.cssText = 'text-align:center;font:800 1.3rem var(--serif);color:#1b47c9'; bd.appendChild(d); }); rows.forEach((r, i) => r.forEach((v, j) => { const b = h('button', 'cellb', v || '★'); b.style.cssText = `font-size:${size / 5 * .36}px;background:${mk[i][j] ? COB : '#fff'};color:${mk[i][j] ? '#fff' : INK};border-radius:10px`; b.onclick = () => tap(i, j); bd.appendChild(b); })); };
        const win = () => { const T = (f) => f(); for (let i = 0; i < 5; i++) { if (mk[i].every(Boolean)) return true; if (mk.every((r) => r[i])) return true; } return mk.every((r, i) => r[i]) || mk.every((r, i) => r[4 - i]); };
        const tap = (i, j) => { if (over || !rows[i][j] || mk[i][j]) return; if (!called.has(rows[i][j])) { ctx.toast('Ese número aún no ha salido'); return; } mk[i][j] = true; draw(); if (win()) { over = true; ctx.setScore(ballN); ctx.record(ballN); msg.textContent = `¡BINGO! con ${ballN} bolas`; msg.className = 'msg ok'; } };
        const draw1 = () => { if (over) return; if (!bag.length) { over = true; msg.textContent = 'Se acabaron las bolas'; return; } const n = bag.pop(); called.add(n); ballN++; last = n; ball.textContent = L[Math.floor((n - 1) / 15)] + n; ctx.setScore(ballN); hist.innerHTML = ''; [...called].slice(-8, -1).forEach((v) => hist.appendChild(h('span', 'stat', v))); };
        ctx.timer(() => { if (rows && document.body.contains(bd)) draw1(); }, 3000); draw1(); draw();
      }
      run();
    }
  });

  /* ---------- 46. Gemas ---------- */
  A.register({
    id: 'gemas', name: 'Gemas', cat: 'Ingenio', bg: BG.cyan,
    desc: 'Combina tres o más gemas iguales.', how: 'Toca una gema y luego una vecina para intercambiarlas. Junta tres o más del mismo color en línea. Tienes 25 movimientos.',
    icon: '<path d="M36 12l22 14-22 36-22-36z" fill="#9cc9ff"/><path d="M14 26h44M26 26l10 36 10-36M36 12l-10 14M36 12l10 14" fill="none"/>',
    start(ctx) {
      const root = ctx.root, N = 7, COLS = ['#0a1b4d', '#2f6bff', '#9cc9ff', '#00a6d6', '#6a5cff'], SH = ['●', '◆', '■', '▲', '★']; let alive = true; ctx.cleanup(() => { alive = false; });
      function run() {
        root.innerHTML = ''; let g, sel = null, moves = 25, score = 0, busy = false; ctx.setScore(0);
        const rnd5 = () => rnd(5); const init = () => { g = Array.from({ length: N }, () => Array.from({ length: N }, rnd5)); while (find().length) g = g.map((r) => r.map(rnd5)); };
        const find = () => { const s = new Set(); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const v = g[r][c]; if (v < 0) continue; if (c < N - 2 && g[r][c + 1] === v && g[r][c + 2] === v) [0, 1, 2].forEach((k) => s.add(r * N + c + k)); if (r < N - 2 && g[r + 1][c] === v && g[r + 2][c] === v) [0, 1, 2].forEach((k) => s.add((r + k) * N + c)); } return [...s]; };
        const size = Math.min(400, window.innerWidth - 16); const info = h('div', 'stat'), bd = h('div'); bd.style.cssText = `display:grid;grid-template-columns:repeat(${N},1fr);width:${size}px;gap:3px;background:#0a1b4d;padding:4px;border-radius:12px;border:3px solid ${INK}`; const msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Nueva partida'); nw.onclick = run; root.append(info, bd, msg, nw);
        const draw = () => { info.textContent = `Movimientos: ${moves}`; bd.innerHTML = ''; g.forEach((row, r) => row.forEach((v, c) => { const b = h('button', '', v >= 0 ? SH[v] : ''); b.style.cssText = `aspect-ratio:1;border-radius:10px;background:${v >= 0 ? COLS[v] : 'transparent'};color:${v === 0 ? PAPER : v === 2 ? INK : '#fff'};font-size:${size / N * .5}px;border:2px solid ${sel && sel[0] === r && sel[1] === c ? '#fff' : 'transparent'};transform:${sel && sel[0] === r && sel[1] === c ? 'scale(.88)' : 'none'}`; b.setAttribute('aria-label', 'Gema'); b.onclick = () => tap(r, c); bd.appendChild(b); })); };
        const settle = async () => { let m; let chain = 0; while ((m = find()).length) { chain++; m.forEach((k) => { g[Math.floor(k / N)][k % N] = -1; }); score += m.length * 10 * chain; ctx.setScore(score); ctx.beep(500 + chain * 120, .1); draw(); await A.util.sleep(220); if (!alive) return; for (let c = 0; c < N; c++) { const col = []; for (let r = N - 1; r >= 0; r--) if (g[r][c] >= 0) col.push(g[r][c]); while (col.length < N) col.push(rnd5()); for (let r = N - 1; r >= 0; r--) g[r][c] = col[N - 1 - r]; } draw(); await A.util.sleep(220); if (!alive) return; } };
        const tap = async (r, c) => {
          if (busy || moves <= 0) return; if (!sel) { sel = [r, c]; draw(); return; }
          const [r0, c0] = sel; if (r0 === r && c0 === c) { sel = null; draw(); return; } if (Math.abs(r0 - r) + Math.abs(c0 - c) !== 1) { sel = [r, c]; draw(); return; }
          sel = null; busy = true; [g[r0][c0], g[r][c]] = [g[r][c], g[r0][c0]];
          if (!find().length) { draw(); await A.util.sleep(200); if (!alive) return; [g[r0][c0], g[r][c]] = [g[r][c], g[r0][c0]]; draw(); busy = false; return; }
          moves--; draw(); await A.util.sleep(120); await settle(); if (!alive) return; busy = false; draw();
          if (moves <= 0) { msg.textContent = `Fin del juego. Puntos: ${score}`; msg.className = 'msg ok'; ctx.record(score); }
        };
        init(); draw();
      }
      run();
    }
  });

  /* ---------- 47. Hi-Q (solitario de fichas) ---------- */
  A.register({
    id: 'hiq', name: 'Solitario de fichas', cat: 'Ingenio', bg: BG.pale, lower: true, fmt: (n) => (n === 1 ? '1 ficha' : n + ' fichas'), fmtScore: (n) => n,
    desc: 'Salta fichas hasta que quede solo una.', how: 'Toca una ficha y luego un hueco a dos casillas (en línea recta) con una ficha en medio: la ficha saltada desaparece. Intenta dejar solo una.',
    icon: '<circle cx="20" cy="36" r="7" fill="#2f6bff"/><circle cx="36" cy="36" r="7" fill="#2f6bff"/><circle cx="52" cy="36" r="7" fill="none" stroke-dasharray="4 3"/><path d="M20 24c8-10 24-10 32 0" fill="none"/>',
    start(ctx) {
      const root = ctx.root, VALID = (r, c) => (r >= 2 && r <= 4) || (c >= 2 && c <= 4);
      function run() {
        root.innerHTML = ''; const b = Array.from({ length: 7 }, (_, r) => Array.from({ length: 7 }, (_, c) => (VALID(r, c) ? 1 : -1))); b[3][3] = 0; let sel = null, left = 32; ctx.setScore(left);
        const size = Math.min(380, window.innerWidth - 20); const bd = h('div'); bd.style.cssText = `display:grid;grid-template-columns:repeat(7,1fr);width:${size}px;gap:4px`; const msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Reiniciar'); nw.onclick = run; root.append(bd, msg, nw);
        const can = () => { for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if (b[r][c] === 1) for (const [dr, dc] of [[0, 2], [2, 0], [0, -2], [-2, 0]]) { const y = r + dr, x = c + dc; if (y >= 0 && y < 7 && x >= 0 && x < 7 && b[y][x] === 0 && b[r + dr / 2][c + dc / 2] === 1) return true; } return false; };
        const draw = () => { bd.innerHTML = ''; b.forEach((row, r) => row.forEach((v, c) => { const d = h('button'); d.style.cssText = `aspect-ratio:1;border-radius:50%;${v < 0 ? 'visibility:hidden;' : ''}background:${v === 1 ? (sel && sel[0] === r && sel[1] === c ? SKY : COB) : '#cfe1ff'};border:3px solid ${INK};${v === 0 ? 'box-shadow:inset 2px 2px 0 #9fb7f2;' : ''}`; d.setAttribute('aria-label', 'Casilla'); d.onclick = () => tap(r, c); bd.appendChild(d); })); };
        const tap = (r, c) => {
          if (b[r][c] === 1) { sel = [r, c]; draw(); return; } if (b[r][c] !== 0 || !sel) return; const [sr, sc] = sel, dr = r - sr, dc = c - sc;
          if ((Math.abs(dr) === 2 && dc === 0) || (Math.abs(dc) === 2 && dr === 0)) { const my = sr + dr / 2, mx = sc + dc / 2; if (b[my][mx] === 1) { b[sr][sc] = 0; b[my][mx] = 0; b[r][c] = 1; sel = null; left--; ctx.setScore(left); draw(); if (left === 1) { msg.textContent = '¡Perfecto! Queda una sola ficha'; msg.className = 'msg ok'; ctx.record(1); } else if (!can()) { msg.textContent = `Sin jugadas. Quedaron ${left} fichas`; msg.className = 'msg bad'; ctx.record(left); } } }
        };
        draw();
      }
      run();
    }
  });

  /* ---------- 48. Cuenta rápido ---------- */
  A.register({
    id: 'cuenta', name: 'Cuenta rápido', cat: 'Reflejos', bg: BG.sky,
    desc: 'Cuenta los puntos antes de que desaparezcan.', how: 'Los puntos aparecen un instante. Elige cuántos viste. Son 10 rondas y cada vez hay más puntos.',
    icon: '<circle cx="22" cy="22" r="5" fill="#2f6bff"/><circle cx="46" cy="18" r="5" fill="#2f6bff"/><circle cx="36" cy="38" r="5" fill="#2f6bff"/><circle cx="18" cy="52" r="5" fill="#2f6bff"/><circle cx="54" cy="50" r="5" fill="#2f6bff"/>',
    start(ctx) {
      const root = ctx.root;
      function run() {
        root.innerHTML = ''; let r = 0, pts = 0, n = 0; ctx.setScore(0);
        const info = h('div', 'stat'), box = h('div'), opts = h('div', 'row'), msg = h('div', 'msg'); const size = Math.min(340, window.innerWidth - 30); box.style.cssText = `position:relative;width:${size}px;height:${size * .75}px;background:#0d2260;border:3px solid ${INK};border-radius:14px`; root.append(info, box, opts, msg);
        const round = () => {
          r++; info.textContent = `Ronda ${r} de 10`; n = 3 + Math.floor(r * .9) + rnd(3); box.innerHTML = ''; opts.innerHTML = ''; msg.textContent = '';
          const pts2 = []; let guard = 0; while (pts2.length < n && guard++ < 500) { const x = 6 + Math.random() * 88, y = 8 + Math.random() * 84; if (pts2.every(([a, b2]) => Math.hypot(a - x, (b2 - y) * .75) > 9)) pts2.push([x, y]); } n = pts2.length;
          pts2.forEach(([x, y]) => { const d = h('i'); d.style.cssText = `position:absolute;left:${x}%;top:${y}%;width:16px;height:16px;margin:-8px;border-radius:50%;background:${PAPER}`; box.appendChild(d); });
          ctx.later(() => { box.innerHTML = '<span style="position:absolute;inset:0;display:grid;place-items:center;color:#9cc9ff;font:800 2.4rem var(--serif)">¿Cuántos?</span>'; const set = new Set([n]); while (set.size < 4) set.add(Math.max(1, n + rnd(7) - 3)); shuffle([...set]).forEach((v) => { const b = h('button', 'btn alt', v); b.style.minWidth = '64px'; b.onclick = () => { if (opts.dataset.done) return; opts.dataset.done = 1; if (v === n) { pts++; ctx.setScore(pts); msg.textContent = '¡Correcto!'; msg.className = 'msg ok'; } else { msg.textContent = `Eran ${n}`; msg.className = 'msg bad'; } ctx.later(() => { if (r < 10) { delete opts.dataset.done; round(); } else { box.innerHTML = ''; opts.innerHTML = ''; msg.textContent = `Terminaste: ${pts} de 10`; msg.className = 'msg ok'; ctx.record(pts); const a = h('button', 'btn', 'Otra vez'); a.onclick = run; opts.appendChild(a); } }, 900); }; opts.appendChild(b); }); }, 900 + n * 40);
        };
        round();
      }
      run();
    }
  });

  /* ---------- 49. Teclas de piano ---------- */
  A.register({
    id: 'piano', name: 'Teclas de piano', cat: 'Reflejos', bg: BG.blue,
    desc: 'Toca las teclas oscuras que caen.', how: 'Toca solo las teclas oscuras antes de que lleguen abajo. Si tocas un lugar vacío o dejas pasar una, pierdes. Cada vez va más rápido.',
    icon: '<rect x="10" y="10" width="52" height="52" rx="4" fill="#f1f6ff"/><path d="M23 10v52M36 10v52M49 10v52" fill="none" stroke-width="2"/><rect x="14" y="14" width="9" height="26" fill="#0a1b4d"/><rect x="40" y="30" width="9" height="26" fill="#0a1b4d"/>',
    start(ctx) {
      const W = 280, Hh = 460, L = 4, LW = W / L, TH = 110, NOTES = [262, 294, 330, 349, 392, 440, 494, 523], { c, g, px } = makeCanvas(ctx.root, W, Hh, 320);
      let tiles, score, over, started, speed, nextY, ni;
      const reset = () => { tiles = []; score = 0; over = false; started = false; speed = 170; nextY = -TH; ni = 0; for (let i = 0; i < 6; i++) { tiles.push({ l: rnd(L), y: nextY, hit: false }); nextY -= TH; } ctx.setScore(0); };
      const tap = (e) => { e.preventDefault(); if (over) return; started = true; const [x, y] = px(e), l = Math.floor(x / LW); const t = tiles.filter((q) => q.l === l && !q.hit && y >= q.y && y <= q.y + TH)[0]; if (t) { t.hit = true; score++; ctx.setScore(score); ctx.record(score); ctx.beep(NOTES[(ni++) % 8], .18, 'triangle', .12); speed = Math.min(520, 170 + score * 4); } else { over = true; ctx.record(score); ctx.beep(100, .25, 'sawtooth'); } };
      ctx.listen(c, 'pointerdown', tap);
      ctx.loop((dt) => {
        if (started && !over) { tiles.forEach((q) => { q.y += speed * dt; }); const top = Math.min(...tiles.map((q) => q.y)); if (top > -TH + 0) { tiles.push({ l: rnd(L), y: top - TH, hit: false }); } if (tiles.some((q) => !q.hit && q.y > Hh)) { over = true; ctx.record(score); ctx.beep(100, .25, 'sawtooth'); } tiles = tiles.filter((q) => q.y < Hh + TH); }
        g.fillStyle = PAPER; g.fillRect(0, 0, W, Hh); g.strokeStyle = '#9fb7f2'; g.lineWidth = 2; for (let i = 1; i < L; i++) { g.beginPath(); g.moveTo(i * LW, 0); g.lineTo(i * LW, Hh); g.stroke(); }
        tiles.forEach((q) => { g.fillStyle = q.hit ? SKY : INK; g.fillRect(q.l * LW + 3, q.y + 3, LW - 6, TH - 6); });
        g.fillStyle = COB; g.font = '800 34px Fraunces,Georgia,serif'; g.textAlign = 'center'; g.fillText(score, W / 2, 50);
        if (!started && !over) overlay(g, W, Hh, 'Teclas de piano', 'Toca una tecla oscura');
        if (over) overlay(g, W, Hh, 'Fin de la melodía', `Teclas: ${score}`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ---------- 50. Pixel art ---------- */
  A.register({
    id: 'pixel', name: 'Pixel art', cat: 'Ingenio', bg: BG.cyan,
    desc: 'Dibuja pixel a pixel y guárdalo.', how: 'Elige un color y toca o arrastra sobre la cuadrícula. Con la goma borras. Cuando termines, pulsa “Guardar imagen”.',
    icon: '<rect x="10" y="10" width="52" height="52" rx="4" fill="#f1f6ff"/><rect x="22" y="22" width="14" height="14" fill="#2f6bff"/><rect x="36" y="36" width="14" height="14" fill="#9cc9ff"/><rect x="36" y="22" width="14" height="14" fill="#0a1b4d"/>',
    start(ctx) {
      const root = ctx.root, N = 16, PAL = ['#0a1b4d', '#1b47c9', '#2f6bff', '#00a6d6', '#9cc9ff', '#cfe1ff', '#6a5cff', '#f1f6ff', '#d6404a', '#1f9d6b'], KEY = 'antonia.pixel';
      let col = '#2f6bff', draw = false, data; try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!data || data.length !== N * N) data = Array(N * N).fill('');
      const size = Math.min(384, window.innerWidth - 24), cs = size / N; const bd = h('div'); bd.style.cssText = `display:grid;grid-template-columns:repeat(${N},1fr);width:${size}px;height:${size}px;border:3px solid ${INK};background:#fff;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:4px 4px 0 ${INK}`;
      const cells = data.map((v, i) => { const d = h('div'); d.style.cssText = `background:${v || ((Math.floor(i / N) + i) % 2 ? '#f4f8ff' : '#e6eefc')}`; bd.appendChild(d); return d; });
      const paint = (i, v) => { data[i] = v; cells[i].style.background = v || ((Math.floor(i / N) + i) % 2 ? '#f4f8ff' : '#e6eefc'); try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };
      const at = (e) => { const r = bd.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / cs), y = Math.floor((e.clientY - r.top) / cs); return x >= 0 && y >= 0 && x < N && y < N ? y * N + x : -1; };
      const act = (e) => { const i = at(e); if (i >= 0) paint(i, col === 'erase' ? '' : col); };
      bd.addEventListener('pointerdown', (e) => { draw = true; bd.setPointerCapture(e.pointerId); act(e); }); bd.addEventListener('pointermove', (e) => { if (draw) act(e); }); bd.addEventListener('pointerup', () => { draw = false; });
      const pal = h('div', 'row'); const mk = () => { pal.innerHTML = ''; [...PAL, 'erase'].forEach((p) => { const b = h('button', '', p === 'erase' ? '⌫' : ''); b.style.cssText = `width:36px;height:36px;border-radius:50%;border:3px solid ${p === col ? '#fff' : INK};outline:${p === col ? '3px solid ' + INK : 'none'};background:${p === 'erase' ? '#fff' : p};font-weight:800`; b.setAttribute('aria-label', p === 'erase' ? 'Goma' : 'Color'); b.onclick = () => { col = p; mk(); }; pal.appendChild(b); }); }; mk();
      const row = h('div', 'row'), clr = h('button', 'btn alt', 'Borrar todo'), sv = h('button', 'btn', 'Guardar imagen'); row.append(clr, sv); root.append(bd, pal, row);
      clr.onclick = () => { data.forEach((_, i) => paint(i, '')); };
      sv.onclick = () => { const cv = document.createElement('canvas'); cv.width = cv.height = N * 20; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); data.forEach((v, i) => { if (v) { g.fillStyle = v; g.fillRect((i % N) * 20, Math.floor(i / N) * 20, 20, 20); } }); const a = document.createElement('a'); a.download = 'mi-dibujo.png'; a.href = cv.toDataURL('image/png'); a.click(); ctx.toast('Imagen guardada'); };
    }
  });
})();
