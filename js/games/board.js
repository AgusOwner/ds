/* Juegos de mesa y estrategia */
(function () {
  const A = Antonia, { h, rnd, shuffle, pick, fmtTime } = A.util;
  const BG = { sky: '#cfe1ff', blue: '#9cc9ff', pale: '#e3edff', navy: '#2f6bff', cyan: '#bfe9ff' };
  const lvlBtns = (parent, labels, cur, on) => { const r = h('div', 'row'); labels.forEach((l, i) => { const b = h('button', 'btn' + (i === cur ? '' : ' alt'), l); b.onclick = () => on(i); r.appendChild(b); }); parent.appendChild(r); };

  /* ======================= AJEDREZ ======================= */
  const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
  const GLYPH = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
  const inb = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  function initial() {
    const b = Array(64).fill(null), back = 'RNBQKBNR';
    for (let c = 0; c < 8; c++) { b[c] = 'b' + back[c]; b[8 + c] = 'bP'; b[48 + c] = 'wP'; b[56 + c] = 'w' + back[c]; }
    return b;
  }
  function pseudo(b, col) {
    const out = [], D = { N: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], K: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] };
    const sl = (r, c, dirs, from) => dirs.forEach(([dr, dc]) => { let y = r + dr, x = c + dc; while (inb(y, x)) { const t = b[y * 8 + x]; if (!t) out.push([from, y * 8 + x]); else { if (t[0] !== col) out.push([from, y * 8 + x]); break; } y += dr; x += dc; } });
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (!p || p[0] !== col) continue; const r = i >> 3, c = i & 7, t = p[1];
      if (t === 'P') {
        const d = col === 'w' ? -1 : 1, st = col === 'w' ? 6 : 1;
        if (inb(r + d, c) && !b[(r + d) * 8 + c]) { out.push([i, (r + d) * 8 + c]); if (r === st && !b[(r + 2 * d) * 8 + c]) out.push([i, (r + 2 * d) * 8 + c]); }
        [-1, 1].forEach((dc) => { if (inb(r + d, c + dc)) { const q = b[(r + d) * 8 + c + dc]; if (q && q[0] !== col) out.push([i, (r + d) * 8 + c + dc]); } });
      } else if (t === 'N' || t === 'K') D[t].forEach(([dr, dc]) => { if (inb(r + dr, c + dc)) { const q = b[(r + dr) * 8 + c + dc]; if (!q || q[0] !== col) out.push([i, (r + dr) * 8 + c + dc]); } });
      else { if (t !== 'B') sl(r, c, [[1, 0], [-1, 0], [0, 1], [0, -1]], i); if (t !== 'R') sl(r, c, [[1, 1], [1, -1], [-1, 1], [-1, -1]], i); }
    }
    return out;
  }
  const doMove = (b, [f, t]) => { const n = b.slice(); let p = n[f]; if (p[1] === 'P' && ((p[0] === 'w' && t < 8) || (p[0] === 'b' && t >= 56))) p = p[0] + 'Q'; n[t] = p; n[f] = null; return n; };
  const kingSq = (b, col) => b.indexOf(col + 'K');
  const inCheck = (b, col) => { const k = kingSq(b, col); if (k < 0) return true; const o = col === 'w' ? 'b' : 'w'; return pseudo(b, o).some((m) => m[1] === k); };
  const legal = (b, col) => pseudo(b, col).filter((m) => !inCheck(doMove(b, m), col));
  function evaluate(b) {
    let s = 0;
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (!p) continue; const r = i >> 3, c = i & 7, cen = 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)) + 0; // 0..3
      let v = VAL[p[1]] + (p[1] === 'N' || p[1] === 'B' ? cen * 8 : p[1] === 'P' ? cen * 3 + (p[0] === 'w' ? (6 - r) : (r - 1)) * 4 : 0);
      s += p[0] === 'w' ? v : -v;
    }
    return s;
  }
  function search(b, col, depth, alpha, beta) { // negamax: valor desde el punto de vista de 'col'
    if (depth === 0) return (col === 'w' ? 1 : -1) * evaluate(b);
    const ms = legal(b, col);
    if (!ms.length) return inCheck(b, col) ? -99999 - depth : 0;
    ms.sort((x, y) => (b[y[1]] ? VAL[b[y[1]][1]] : 0) - (b[x[1]] ? VAL[b[x[1]][1]] : 0));
    let best = -Infinity;
    for (const m of ms) { const v = -search(doMove(b, m), col === 'w' ? 'b' : 'w', depth - 1, -beta, -alpha); if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break; }
    return best;
  }
  function bestMove(b, col, depth, noise) {
    const ms = shuffle(legal(b, col)); let best = null, bv = -Infinity;
    for (const m of ms) { const v = -search(doMove(b, m), col === 'w' ? 'b' : 'w', depth - 1, -Infinity, Infinity) + Math.random() * noise; if (v > bv) { bv = v; best = m; } }
    return best;
  }
  A.register({
    id: 'ajedrez', name: 'Ajedrez', cat: 'Mesa', bg: BG.pale,
    desc: 'Juega contra la computadora.', how: 'Tú llevas las blancas. Toca una pieza y luego su destino. Los peones se coronan reina solos. (Sin enroque ni captura al paso.)',
    icon: '<path d="M22 58h28M26 58c0-10 2-14 4-18-6-3-8-9-6-15 2-5 8-8 14-6 6 2 10 8 8 14-1 4-4 6-6 7 2 4 3 8 3 18z" fill="#f1f6ff"/><circle cx="40" cy="28" r="2" fill="#0a1b4d"/>',
    start(ctx) {
      const root = ctx.root; let lvl = 1, wins = 0;
      function run() {
        root.innerHTML = '';
        lvlBtns(root, ['Fácil', 'Medio', 'Difícil'], lvl, (i) => { lvl = i; run(); });
        let b = initial(), sel = -1, targets = [], over = false, busy = false, last = null, my = 'w';
        const size = Math.min(440, window.innerWidth - 16);
        const bd = h('div'); bd.style.cssText = `display:grid;grid-template-columns:repeat(8,1fr);width:${size}px;border:3px solid #0a1b4d;border-radius:6px;overflow:hidden;box-shadow:4px 4px 0 #0a1b4d`;
        const msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Nueva partida'); nw.onclick = run; root.append(bd, msg, nw);
        const draw = () => {
          bd.innerHTML = ''; const chk = inCheck(b, 'w') ? kingSq(b, 'w') : inCheck(b, 'b') ? kingSq(b, 'b') : -1;
          for (let i = 0; i < 64; i++) {
            const r = i >> 3, c = i & 7, p = b[i], d = h('button');
            const tg = targets.includes(i);
            d.style.cssText = `aspect-ratio:1;position:relative;font-size:${size / 8 * .74}px;line-height:1;background:${i === sel ? '#ffe08a' : i === chk ? '#f4a3aa' : (last && (last[0] === i || last[1] === i)) ? '#8fb8ff' : (r + c) % 2 ? '#5b8def' : '#e3edff'}`;
            if (p) { d.innerHTML = `<span style="color:${p[0] === 'w' ? '#fff' : '#0a1b4d'};text-shadow:${p[0] === 'w' ? '0 0 2px #0a1b4d,0 0 2px #0a1b4d,1px 1px 0 #0a1b4d,-1px -1px 0 #0a1b4d' : '0 0 1px #fff'}">${GLYPH[p[1]]}&#xFE0E;</span>`; }
            if (tg) d.insertAdjacentHTML('beforeend', `<i style="position:absolute;inset:34%;border-radius:50%;background:${p ? 'transparent' : '#0a1b4d88'};${p ? 'inset:6%;border:4px solid #0a1b4d88' : ''}"></i>`);
            d.setAttribute('aria-label', 'Casilla ' + 'abcdefgh'[c] + (8 - r)); d.onclick = () => click(i); bd.appendChild(d);
          }
        };
        const finish = (col) => {
          const ms = legal(b, col);
          if (ms.length) { if (inCheck(b, col)) { msg.textContent = col === 'w' ? 'Estás en jaque' : 'Jaque a la computadora'; msg.className = 'msg bad'; } else msg.textContent = ''; return false; }
          over = true;
          if (inCheck(b, col)) { if (col === 'b') { wins++; ctx.setScore(wins); ctx.record(wins); msg.textContent = '¡Jaque mate, ganaste!'; msg.className = 'msg ok'; } else { msg.textContent = 'Jaque mate. Otra vez será'; msg.className = 'msg bad'; } }
          else { msg.textContent = 'Tablas (rey ahogado)'; msg.className = 'msg'; }
          return true;
        };
        const ai = () => {
          busy = true; msg.textContent = 'Pensando…'; msg.className = 'msg';
          ctx.later(() => {
            const m = bestMove(b, 'b', [1, 2, 3][lvl], [250, 25, 0][lvl]);
            if (m) { b = doMove(b, m); last = m; }
            busy = false; msg.textContent = ''; if (!finish('w')) { /* turno de ella */ } draw();
          }, 250);
        };
        const click = (i) => {
          if (over || busy) return; const p = b[i];
          if (sel >= 0 && targets.includes(i)) { const m = [sel, i]; b = doMove(b, m); last = m; sel = -1; targets = []; draw(); if (!finish('b')) ai(); return; }
          if (p && p[0] === my) { sel = i; targets = legal(b, my).filter((m) => m[0] === i).map((m) => m[1]); } else { sel = -1; targets = []; }
          draw();
        };
        draw();
      }
      ctx.setScore(0); run();
    }
  });

  /* ======================= TRES EN RAYA ======================= */
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const winner = (s) => { for (const [a, b, c] of LINES) if (s[a] && s[a] === s[b] && s[a] === s[c]) return s[a]; return s.every(Boolean) ? 'T' : null; };
  function mm(s, turn) { const w = winner(s); if (w) return w === 'O' ? 1 : w === 'X' ? -1 : 0; let best = turn === 'O' ? -2 : 2; for (let i = 0; i < 9; i++) if (!s[i]) { s[i] = turn; const v = mm(s, turn === 'O' ? 'X' : 'O'); s[i] = ''; best = turn === 'O' ? Math.max(best, v) : Math.min(best, v); } return best; }
  A.register({
    id: 'tresenraya', name: 'Tres en raya', cat: 'Mesa', bg: BG.cyan,
    desc: 'Alinea tres antes que la máquina.', how: 'Tú eres la X. Alinea tres en horizontal, vertical o diagonal. Ganar suma 3 puntos y empatar suma 1. En “Imposible” solo puedes empatar.',
    icon: '<path d="M26 10v52M46 10v52M10 26h52M10 46h52" fill="none"/><path d="M13 13l10 10M23 13L13 23" stroke="#2f6bff" stroke-width="4"/><circle cx="36" cy="36" r="6" fill="none" stroke="#0a1b4d"/>',
    start(ctx) {
      const root = ctx.root; let lvl = 0, pts = 0;
      function run() {
        root.innerHTML = ''; lvlBtns(root, ['Normal', 'Imposible'], lvl, (i) => { lvl = i; run(); });
        const s = Array(9).fill(''), msg = h('div', 'msg'), bd = h('div', 'grid-b'); let over = false;
        const size = Math.min(330, window.innerWidth - 40); bd.style.cssText = `grid-template-columns:repeat(3,1fr);width:${size}px;gap:8px`;
        const nw = h('button', 'btn alt', 'Otra partida'); nw.onclick = run; root.append(bd, msg, nw);
        const draw = () => { bd.innerHTML = ''; s.forEach((v, i) => { const c = h('button', 'cellb', v); c.style.cssText = `font-size:${size / 3 * .6}px;border-radius:14px;color:${v === 'X' ? '#2f6bff' : '#0a1b4d'}`; c.onclick = () => play(i); bd.appendChild(c); }); };
        const end = () => { const w = winner(s); if (!w) return false; over = true; if (w === 'X') { pts += 3; msg.textContent = '¡Ganaste!'; msg.className = 'msg ok'; } else if (w === 'O') { msg.textContent = 'Gana la máquina'; msg.className = 'msg bad'; } else { pts += 1; msg.textContent = 'Empate'; msg.className = 'msg'; } ctx.setScore(pts); ctx.record(pts); return true; };
        const play = (i) => {
          if (over || s[i]) return; s[i] = 'X'; draw(); if (end()) return;
          ctx.later(() => {
            const free = s.map((v, k) => (v ? -1 : k)).filter((k) => k >= 0); let m;
            if (lvl === 0 && Math.random() < 0.45) m = pick(free);
            else { let bv = -3; free.forEach((k) => { s[k] = 'O'; const v = mm(s, 'X'); s[k] = ''; if (v > bv || (v === bv && Math.random() < .4)) { bv = v; m = k; } }); }
            s[m] = 'O'; draw(); end();
          }, 300);
        };
        draw();
      }
      ctx.setScore(0); run();
    }
  });

  /* ======================= CUATRO EN LÍNEA ======================= */
  A.register({
    id: 'cuatro', name: 'Cuatro en línea', cat: 'Mesa', bg: BG.blue,
    desc: 'Deja caer fichas y conecta cuatro.', how: 'Toca una columna para soltar tu ficha. Conecta cuatro en horizontal, vertical o diagonal antes que la máquina.',
    icon: '<rect x="8" y="12" width="56" height="48" rx="6" fill="#2f6bff"/><circle cx="22" cy="26" r="6" fill="#f1f6ff"/><circle cx="36" cy="26" r="6" fill="#f1f6ff"/><circle cx="50" cy="26" r="6" fill="#9cc9ff"/><circle cx="22" cy="46" r="6" fill="#9cc9ff"/><circle cx="36" cy="46" r="6" fill="#9cc9ff"/><circle cx="50" cy="46" r="6" fill="#f1f6ff"/>',
    start(ctx) {
      const root = ctx.root, R = 6, C = 7; let wins = 0, lvl = 1;
      const four = (g, p) => { for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { let k = 0; for (; k < 4; k++) { const y = r + dr * k, x = c + dc * k; if (y < 0 || y >= R || x < 0 || x >= C || g[y][x] !== p) break; } if (k === 4) return true; } return false; };
      const drop = (g, c, p) => { for (let r = R - 1; r >= 0; r--) if (!g[r][c]) { g[r][c] = p; return r; } return -1; };
      const score = (g) => { let s = 0; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { let a = 0, b = 0, e = 0; for (let k = 0; k < 4; k++) { const y = r + dr * k, x = c + dc * k; if (y < 0 || y >= R || x < 0 || x >= C) { a = b = -9; break; } const v = g[y][x]; if (v === 2) a++; else if (v === 1) b++; else e++; } if (a > 0 && b === 0) s += a * a * a; if (b > 0 && a === 0) s -= b * b * b * 1.3; } for (let r = 0; r < R; r++) if (g[r][3] === 2) s += 3; return s; };
      function ab(g, d, al, be, p) {
        if (four(g, 2)) return 10000 + d; if (four(g, 1)) return -10000 - d; if (d === 0) return score(g);
        const cols = [3, 2, 4, 1, 5, 0, 6].filter((c) => !g[0][c]); if (!cols.length) return 0;
        if (p === 2) { let v = -Infinity; for (const c of cols) { const r = drop(g, c, 2); v = Math.max(v, ab(g, d - 1, al, be, 1)); g[r][c] = 0; al = Math.max(al, v); if (al >= be) break; } return v; }
        let v = Infinity; for (const c of cols) { const r = drop(g, c, 1); v = Math.min(v, ab(g, d - 1, al, be, 2)); g[r][c] = 0; be = Math.min(be, v); if (al >= be) break; } return v;
      }
      function run() {
        root.innerHTML = ''; lvlBtns(root, ['Fácil', 'Medio', 'Difícil'], lvl, (i) => { lvl = i; run(); });
        const g = Array.from({ length: R }, () => Array(C).fill(0)); let over = false, busy = false;
        const size = Math.min(420, window.innerWidth - 20); const bd = h('div'); bd.style.cssText = `display:grid;grid-template-columns:repeat(${C},1fr);gap:4px;width:${size}px;background:#1b47c9;padding:8px;border:3px solid #0a1b4d;border-radius:14px;box-shadow:4px 4px 0 #0a1b4d`;
        const msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Otra partida'); nw.onclick = run; root.append(bd, msg, nw);
        const draw = () => { bd.innerHTML = ''; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const d = h('button'); const v = g[r][c]; d.style.cssText = `aspect-ratio:1;border-radius:50%;border:2px solid #0a1b4d;background:${v === 1 ? '#f1f6ff' : v === 2 ? '#0a1b4d' : '#0d2a7a'}`; d.setAttribute('aria-label', 'Columna ' + (c + 1)); d.onclick = () => play(c); bd.appendChild(d); } };
        const check = () => { if (four(g, 1)) { over = true; wins++; ctx.setScore(wins); ctx.record(wins); msg.textContent = '¡Cuatro en línea, ganaste!'; msg.className = 'msg ok'; return true; } if (four(g, 2)) { over = true; msg.textContent = 'Gana la máquina'; msg.className = 'msg bad'; return true; } if (g[0].every(Boolean)) { over = true; msg.textContent = 'Empate'; msg.className = 'msg'; return true; } return false; };
        const play = (c) => {
          if (over || busy || g[0][c]) return; drop(g, c, 1); draw(); if (check()) return; busy = true;
          ctx.later(() => {
            const cols = [0, 1, 2, 3, 4, 5, 6].filter((x) => !g[0][x]); let best = pick(cols);
            if (lvl > 0 || Math.random() < .3) { let bv = -Infinity; const depth = lvl === 1 ? 3 : 5; for (const x of shuffle(cols)) { const r = drop(g, x, 2); const v = ab(g, depth, -Infinity, Infinity, 1); g[r][x] = 0; if (v > bv) { bv = v; best = x; } } }
            drop(g, best, 2); busy = false; draw(); check();
          }, 250);
        };
        draw();
      }
      ctx.setScore(0); run();
    }
  });

  /* ======================= 2048 ======================= */
  A.register({
    id: '2048', name: '2048', cat: 'Mesa', bg: BG.sky,
    desc: 'Une números iguales hasta llegar a 2048.', how: 'Desliza el dedo o usa las flechas. Los números iguales se suman al chocar.',
    icon: '<rect x="10" y="10" width="52" height="52" rx="8" fill="#2f6bff"/><text x="36" y="43" font-size="20" font-weight="800" fill="#f1f6ff" stroke="none" text-anchor="middle">2048</text>',
    start(ctx) {
      const root = ctx.root, N = 4; let g, score, over;
      const size = Math.min(380, window.innerWidth - 30);
      const bd = h('div'); bd.style.cssText = `display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:${size}px;padding:8px;background:#1b47c9;border:3px solid #0a1b4d;border-radius:14px;touch-action:none;box-shadow:4px 4px 0 #0a1b4d`;
      const msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Nueva partida');
      root.append(bd, msg, ctx.dpad(move), nw);
      const COL = { 0: '#2f6bff', 2: '#f1f6ff', 4: '#d5e5ff', 8: '#9cc9ff', 16: '#6fb0ff', 32: '#4a95ff', 64: '#2f6bff', 128: '#1b47c9', 256: '#143aa8', 512: '#0f2e86', 1024: '#0a1b4d', 2048: '#0a1b4d' };
      const add = () => { const e = []; g.forEach((r, i) => r.forEach((v, j) => { if (!v) e.push([i, j]); })); if (e.length) { const [i, j] = pick(e); g[i][j] = Math.random() < .9 ? 2 : 4; } };
      const draw = () => { bd.innerHTML = ''; g.forEach((r) => r.forEach((v) => { const c = h('div', '', v || ''); c.style.cssText = `aspect-ratio:1;border-radius:10px;display:grid;place-items:center;font-weight:800;font-size:${size / 4 * (v > 999 ? .27 : .36)}px;background:${v ? COL[Math.min(v, 2048)] || '#0a1b4d' : '#0d2a7a'};color:${v > 4 && v < 16 ? '#0a1b4d' : v > 4 ? '#fff' : '#0a1b4d'};border:${v ? '2px solid #0a1b4d' : '0'}`; bd.appendChild(c); })); };
      const line = (a) => { const t = a.filter(Boolean); for (let i = 0; i < t.length - 1; i++) if (t[i] === t[i + 1]) { t[i] *= 2; score += t[i]; t.splice(i + 1, 1); } while (t.length < N) t.push(0); return t; };
      function move(d) {
        if (over) return; const before = JSON.stringify(g); let m = g.map((r) => r.slice());
        if (d === 'left') m = m.map(line); else if (d === 'right') m = m.map((r) => line(r.slice().reverse()).reverse());
        else { const cols = [0, 1, 2, 3].map((c) => m.map((r) => r[c])); const o = cols.map((col) => (d === 'up' ? line(col) : line(col.slice().reverse()).reverse())); m = m.map((r, i) => r.map((_, j) => o[j][i])); }
        if (JSON.stringify(m) === before) return; g = m; add(); draw(); ctx.setScore(score); ctx.record(score);
        if (g.flat().includes(2048)) { msg.textContent = '¡Llegaste a 2048! Puedes seguir.'; msg.className = 'msg ok'; }
        const can = g.some((r, i) => r.some((v, j) => !v || (g[i][j + 1] === v) || (g[i + 1] && g[i + 1][j] === v)));
        if (!can) { over = true; msg.textContent = 'Sin movimientos. Puntos: ' + score; msg.className = 'msg bad'; }
      }
      const reset = () => { g = Array.from({ length: N }, () => Array(N).fill(0)); score = 0; over = false; add(); add(); msg.textContent = ''; ctx.setScore(0); draw(); };
      nw.onclick = reset; ctx.keys((d) => move(d)); ctx.swipe(bd, move); reset();
    }
  });

  /* ======================= BUSCAMINAS ======================= */
  A.register({
    id: 'buscaminas', name: 'Buscaminas', cat: 'Mesa', bg: BG.pale, lower: true, fmt: fmtTime, fmtScore: fmtTime,
    desc: 'Descubre el campo sin pisar una mina.', how: 'Toca para descubrir. Los números cuentan las minas vecinas. Activa el modo bandera para marcar dónde crees que hay una mina.',
    icon: '<circle cx="36" cy="38" r="14" fill="#0a1b4d"/><path d="M36 16v-4M36 64v-4M14 38h-4M62 38h-4M20 22l-3-3M52 54l-3-3M52 22l3-3M20 54l-3 3" fill="none"/><circle cx="31" cy="33" r="3" fill="#f1f6ff" stroke="none"/>',
    start(ctx) {
      const root = ctx.root; let lv = 0, curTick = () => {}; ctx.timer(() => curTick(), 1000);
      const CFG = [[9, 9, 10], [12, 12, 22], [14, 14, 38]];
      function run() {
        root.innerHTML = ''; lvlBtns(root, ['Fácil', 'Medio', 'Difícil'], lv, (i) => { lv = i; run(); });
        const [R, C, M] = CFG[lv]; let mines = null, open, flag, over = false, flagMode = false, t0 = 0, started = false;
        open = Array.from({ length: R }, () => Array(C).fill(false)); flag = Array.from({ length: R }, () => Array(C).fill(false));
        const size = Math.min(430, window.innerWidth - 16), cs = size / C;
        const info = h('div', 'row'), cnt = h('span', 'stat', 'Minas: ' + M), fb = h('button', 'btn alt', 'Modo bandera: no'), msg = h('div', 'msg');
        info.append(cnt, fb);
        const bd = h('div'); bd.style.cssText = `display:grid;grid-template-columns:repeat(${C},1fr);width:${size}px;gap:2px;user-select:none;-webkit-user-select:none;touch-action:manipulation`;
        const nw = h('button', 'btn alt', 'Nueva partida'); nw.onclick = run; root.append(info, bd, msg, nw);
        fb.onclick = () => { flagMode = !flagMode; fb.textContent = 'Modo bandera: ' + (flagMode ? 'sí' : 'no'); fb.classList.toggle('blue', flagMode); };
        const nb = (r, c) => { const o = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a || b) && r + a >= 0 && r + a < R && c + b >= 0 && c + b < C) o.push([r + a, c + b]); return o; };
        const place = (sr, sc) => { mines = Array.from({ length: R }, () => Array(C).fill(0)); let k = 0; while (k < M) { const r = rnd(R), c = rnd(C); if (mines[r][c] || (Math.abs(r - sr) <= 1 && Math.abs(c - sc) <= 1)) continue; mines[r][c] = 1; k++; } };
        const num = (r, c) => nb(r, c).filter(([a, b]) => mines[a][b]).length;
        const NC = ['', '#2f6bff', '#0f8a6a', '#d6404a', '#1b2a8a', '#8a2a2a', '#0a8aa8', '#0a1b4d', '#555'];
        const draw = () => {
          bd.innerHTML = '';
          for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
            const d = h('button'); let t = '', bg = '#5b8def', col = '#0a1b4d';
            if (open[r][c]) { bg = '#f1f6ff'; if (mines && mines[r][c]) { t = '✹'; bg = '#f4a3aa'; } else { const n = num(r, c); if (n) { t = n; col = NC[n]; } } }
            else if (flag[r][c]) t = '⚑'; else if (over && mines && mines[r][c]) { t = '✹'; bg = '#cfe1ff'; }
            d.textContent = t; d.style.cssText = `aspect-ratio:1;font-weight:800;font-size:${cs * .55}px;background:${bg};color:${flag[r][c] && !open[r][c] ? '#fff' : col};border-radius:4px;border:1px solid #0a1b4d66`;
            d.setAttribute('aria-label', 'Casilla'); d.onclick = () => tap(r, c);
            d.oncontextmenu = (e) => { e.preventDefault(); toggleFlag(r, c); };
            let lp; d.onpointerdown = () => { lp = setTimeout(() => { lp = 'done'; toggleFlag(r, c); }, 450); }; d.onpointerup = d.onpointerleave = () => { if (lp !== 'done') clearTimeout(lp); };
            const oc = d.onclick; d.onclick = () => { if (lp === 'done') { lp = null; return; } oc(); };
            bd.appendChild(d);
          }
        };
        const toggleFlag = (r, c) => { if (over || open[r][c]) return; flag[r][c] = !flag[r][c]; cnt.textContent = 'Minas: ' + (M - flag.flat().filter(Boolean).length); draw(); };
        const reveal = (r, c) => { const st = [[r, c]]; while (st.length) { const [y, x] = st.pop(); if (open[y][x] || flag[y][x]) continue; open[y][x] = true; if (!num(y, x)) nb(y, x).forEach((p) => st.push(p)); } };
        const tap = (r, c) => {
          if (over) return; if (flagMode) { toggleFlag(r, c); return; } if (flag[r][c] || open[r][c]) return;
          if (!mines) { place(r, c); t0 = Date.now(); started = true; }
          if (mines[r][c]) { over = true; open[r][c] = true; msg.textContent = '¡Boom! Inténtalo otra vez'; msg.className = 'msg bad'; draw(); return; }
          reveal(r, c);
          if (open.flat().filter(Boolean).length === R * C - M) { over = true; const s = Math.round((Date.now() - t0) / 1000); msg.textContent = `¡Campo despejado en ${fmtTime(s)}!`; msg.className = 'msg ok'; ctx.setScore(s); ctx.record(s + lv * 0); }
          draw();
        };
        curTick = () => { if (started && !over) ctx.setScore(Math.round((Date.now() - t0) / 1000)); };
        ctx.setScore(0); draw();
      }
      run();
    }
  });

  /* ======================= VEINTIUNO ======================= */
  A.register({
    id: 'veintiuno', name: 'Veintiuno', cat: 'Mesa', bg: BG.blue,
    desc: 'Acércate a 21 sin pasarte.', how: 'Pide cartas para sumar lo más cerca posible de 21. Si te pasas pierdes. La banca se planta en 17. Empiezas con 100 fichas.',
    icon: '<rect x="12" y="14" width="30" height="42" rx="5" fill="#f1f6ff" transform="rotate(-10 27 35)"/><rect x="30" y="16" width="30" height="42" rx="5" fill="#2f6bff" transform="rotate(8 45 37)"/><text x="45" y="44" font-size="16" font-weight="800" fill="#f1f6ff" stroke="none" text-anchor="middle">21</text>',
    start(ctx) {
      const root = ctx.root; let chips = 100, bet = 10;
      const SU = ['♠', '♥', '♦', '♣'], RK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
      const total = (hand) => { let t = 0, a = 0; hand.forEach((c) => { const r = c.r; if (r === 'A') { a++; t += 11; } else t += 'JQK'.includes(r) ? 10 : +r; }); while (t > 21 && a-- > 0) t -= 10; return t; };
      const card = (c, hide) => `<span style="display:inline-grid;place-items:center;width:46px;height:64px;margin:3px;border-radius:8px;border:2px solid #0a1b4d;font-weight:800;font-size:1.05rem;background:${hide ? 'repeating-linear-gradient(45deg,#2f6bff,#2f6bff 6px,#1b47c9 6px,#1b47c9 12px)' : '#f1f6ff'};color:${c.s === '♥' || c.s === '♦' ? '#2f6bff' : '#0a1b4d'}">${hide ? '' : c.r + '<br>' + c.s}</span>`;
      function menu(note) {
        root.innerHTML = ''; ctx.setScore(chips);
        if (chips <= 0) { const m = h('div', 'msg bad', 'Te quedaste sin fichas'), b = h('button', 'btn', 'Empezar de nuevo'); b.onclick = () => { chips = 100; menu(); }; root.append(m, b); return; }
        const t = h('div', 'stat', 'Fichas: ' + chips), m = h('div', 'msg', note || 'Elige tu apuesta'), r = h('div', 'row');
        [5, 10, 25].forEach((v) => { const b = h('button', 'btn' + (v === bet ? '' : ' alt'), v); b.disabled = v > chips; b.onclick = () => { bet = v; menu(note); }; r.appendChild(b); });
        if (bet > chips) bet = chips;
        const go = h('button', 'btn blue', 'Repartir'); go.onclick = deal; root.append(t, m, r, go);
        if (note && note.startsWith('Ganaste')) m.className = 'msg ok'; else if (note) m.className = 'msg bad';
      }
      function deal() {
        const deck = shuffle(SU.flatMap((s) => RK.map((r) => ({ s, r })))); const P = [deck.pop(), deck.pop()], D = [deck.pop(), deck.pop()]; let over = false;
        root.innerHTML = '';
        const dl = h('div'), dt = h('div', 'stat'), pl = h('div'), pt = h('div', 'stat'), row = h('div', 'row'), msg = h('div', 'msg');
        const hit = h('button', 'btn', 'Pedir'), stand = h('button', 'btn alt', 'Plantarse'); row.append(hit, stand);
        root.append(h('div', 'stat', `Apuesta: ${bet}`), dt, dl, pt, pl, row, msg);
        const draw = (reveal) => { dl.innerHTML = D.map((c, i) => card(c, !reveal && i === 1)).join(''); dt.textContent = 'Banca: ' + (reveal ? total(D) : '?'); pl.innerHTML = P.map((c) => card(c)).join(''); pt.textContent = 'Tú: ' + total(P); };
        const end = (res, text) => { over = true; draw(true); let d = res === 'win' ? bet : res === 'bj' ? Math.round(bet * 1.5) : res === 'lose' ? -bet : 0; chips += d; ctx.record(chips); ctx.setScore(chips); row.innerHTML = ''; msg.textContent = text; msg.className = 'msg ' + (d > 0 ? 'ok' : d < 0 ? 'bad' : ''); const b = h('button', 'btn', 'Siguiente mano'); b.onclick = () => menu(); root.appendChild(b); };
        hit.onclick = () => { if (over) return; P.push(deck.pop()); draw(); if (total(P) > 21) end('lose', 'Te pasaste de 21'); else if (total(P) === 21) stand.click(); };
        stand.onclick = () => { if (over) return; while (total(D) < 17) D.push(deck.pop()); const p = total(P), d = total(D); if (d > 21) end('win', 'La banca se pasó. ¡Ganaste!'); else if (p > d) end('win', `¡Ganaste! ${p} contra ${d}`); else if (p < d) end('lose', `Pierdes: ${p} contra ${d}`); else end('push', 'Empate'); };
        draw(false); if (total(P) === 21) end('bj', '¡Veintiuno natural! Pago 3 a 2');
      }
      menu();
    }
  });

  /* ======================= PIEDRA, PAPEL O TIJERA ======================= */
  A.register({
    id: 'ppt', name: 'Piedra, papel o tijera', cat: 'Mesa', bg: BG.cyan,
    desc: 'Clásico contra la computadora.', how: 'Elige una mano. Cada victoria suma a tu racha; si pierdes, la racha vuelve a cero. ¡Intenta superar tu récord!',
    icon: '<circle cx="22" cy="30" r="12" fill="#f1f6ff"/><rect x="36" y="18" width="22" height="26" rx="3" fill="#9cc9ff"/><path d="M26 48l22 14M26 62l22-14" stroke-width="5" fill="none"/>',
    start(ctx) {
      const root = ctx.root, OP = ['Piedra', 'Papel', 'Tijera'], IC = ['●', '▭', '✂']; let streak = 0;
      const out = h('div'); out.style.cssText = 'display:flex;gap:20px;align-items:center;justify-content:center;font-size:3.2rem;min-height:110px;font-family:var(--serif);font-weight:800';
      const msg = h('div', 'msg', 'Elige tu mano'), row = h('div', 'row');
      OP.forEach((o, i) => { const b = h('button', 'btn', `<span style="font-size:1.6rem;display:block">${IC[i]}</span>${o}`); b.style.minWidth = '96px'; b.onclick = () => play(i); row.appendChild(b); });
      root.append(out, msg, row); ctx.setScore(0);
      function play(me) {
        const cpu = rnd(3), r = (me - cpu + 3) % 3; // 0 empate, 1 gana yo, 2 pierdo
        out.innerHTML = `<div style="text-align:center"><div style="font-size:.9rem;font-family:var(--sans)">Tú</div><div>${IC[me]}</div></div><div style="font-size:1.4rem">vs</div><div style="text-align:center"><div style="font-size:.9rem;font-family:var(--sans)">Ella</div><div>${IC[cpu]}</div></div>`;
        if (r === 1) { streak++; msg.textContent = `${OP[me]} gana a ${OP[cpu]}. ¡Punto!`; msg.className = 'msg ok'; ctx.record(streak); }
        else if (r === 2) { msg.textContent = `${OP[cpu]} gana a ${OP[me]}. Racha perdida`; msg.className = 'msg bad'; streak = 0; }
        else { msg.textContent = 'Empate'; msg.className = 'msg'; }
        ctx.setScore(streak);
      }
    }
  });
})();
