/* Juegos de mesa nuevos: Batalla naval, Damas, Timbiriche, Cartas de colores */
(function () {
  const A = Antonia, { h, rnd, shuffle, pick, sleep } = A.util;
  const BG = { sky: '#cfe1ff', blue: '#9cc9ff', pale: '#e3edff', navy: '#2f6bff', cyan: '#bfe9ff' };
  const INK = '#0a1b4d', PAPER = '#f1f6ff', SKY = '#9cc9ff', COB = '#2f6bff';
  const lvlBtns = (parent, labels, cur, on) => { const r = h('div', 'row'); labels.forEach((l, i) => { const b = h('button', 'btn' + (i === cur ? '' : ' alt'), l); b.onclick = () => on(i); r.appendChild(b); }); parent.appendChild(r); };

  /* ======================= BATALLA NAVAL ======================= */
  A.register({
    id: 'batalla', name: 'Batalla naval', cat: 'Mesa', bg: BG.sky, lower: true, fmt: (n) => n + ' disparos', fmtScore: (n) => n,
    desc: 'Hunde la flota enemiga antes que ella hunda la tuya.', how: 'Toca el radar para disparar. Hundes un barco cuando aciertas todas sus casillas. Después dispara ella. Gana quien hunda primero toda la flota; tu récord son los disparos que necesitaste.',
    icon: '<path d="M8 44h56l-8 12H16z" fill="#2f6bff"/><rect x="30" y="26" width="16" height="18" fill="#f1f6ff"/><path d="M38 12v14M38 14l12 5-12 5" fill="#9cc9ff"/><path d="M6 62c8-5 14 5 22 0s14 5 22 0 14 5 20 0" fill="none"/>',
    start(ctx) {
      const root = ctx.root, N = 10, SHIPS = [5, 4, 3, 3, 2]; let wins = 0; let alive = true; ctx.cleanup(() => { alive = false; });
      const place = () => {
        const g = Array(N * N).fill(-1), ships = [];
        SHIPS.forEach((len, id) => { for (let t = 0; t < 500; t++) { const hz = Math.random() < .5, r = rnd(hz ? N : N - len + 1), c = rnd(hz ? N - len + 1 : N), cells = []; for (let i = 0; i < len; i++) cells.push((r + (hz ? 0 : i)) * N + c + (hz ? i : 0)); if (cells.every((k) => g[k] < 0)) { cells.forEach((k) => { g[k] = id; }); ships.push({ len, cells, hits: 0 }); return; } } });
        return { g, ships };
      };
      function run() {
        root.innerHTML = ''; const en = place(), me = place(), eS = Array(N * N).fill(0), mS = Array(N * N).fill(0); let shots = 0, over = false, busy = false, queue = []; ctx.setScore(0);
        const big = Math.min(340, window.innerWidth - 24), small = 190;
        const t1 = h('div', 'stat', 'Radar enemigo'), rad = h('div'), t2 = h('div', 'stat', 'Tu flota'), mine = h('div'), msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Nueva partida');
        const gridCss = (w) => `display:grid;grid-template-columns:repeat(${N},1fr);width:${w}px;gap:1px;background:#0a1b4d;border:3px solid #0a1b4d;border-radius:8px`;
        rad.style.cssText = gridCss(big); mine.style.cssText = gridCss(small); nw.onclick = run; root.append(msg, t1, rad, t2, mine, nw);
        const sunk = (b, k) => { const s = b.ships[b.g[k]]; return s && s.hits === s.len; };
        const draw = () => {
          rad.innerHTML = ''; mine.innerHTML = '';
          for (let k = 0; k < N * N; k++) {
            const d = h('button'); const s = eS[k]; d.style.cssText = `aspect-ratio:1;background:${s === 2 ? (sunk(en, k) ? '#0a1b4d' : '#d6404a') : '#cfe1ff'};display:grid;place-items:center;font-size:${big / N * .6}px;color:#fff`;
            d.textContent = s === 1 ? '•' : s === 2 ? '✕' : ''; if (s === 1) d.style.color = '#2f6bff'; d.setAttribute('aria-label', 'Disparar'); d.onclick = () => fire(k); rad.appendChild(d);
            const m = h('div'); const ms = mS[k]; m.style.cssText = `aspect-ratio:1;background:${me.g[k] >= 0 ? (ms === 2 ? '#d6404a' : '#2f6bff') : '#cfe1ff'};display:grid;place-items:center;font-size:${small / N * .7}px;color:#fff`; m.textContent = ms === 1 ? '•' : ms === 2 ? '✕' : ''; if (ms === 1) m.style.color = '#2f6bff'; mine.appendChild(m);
          }
        };
        const fire = (k) => {
          if (over || busy || eS[k]) return; shots++; ctx.setScore(shots);
          if (en.g[k] >= 0) { eS[k] = 2; const s = en.ships[en.g[k]]; s.hits++; ctx.beep(380, .08); msg.textContent = s.hits === s.len ? `¡Hundiste un barco de ${s.len}!` : '¡Tocado!'; msg.className = 'msg ok'; }
          else { eS[k] = 1; msg.textContent = 'Agua'; msg.className = 'msg'; ctx.beep(220, .06); }
          draw(); if (en.ships.every((s) => s.hits === s.len)) { over = true; wins++; msg.textContent = `¡Ganaste con ${shots} disparos!`; msg.className = 'msg ok'; ctx.record(shots); return; }
          busy = true; ctx.later(cpu, 650);
        };
        const nbrs = (k) => { const r = Math.floor(k / N), c = k % N, o = []; if (r > 0) o.push(k - N); if (r < N - 1) o.push(k + N); if (c > 0) o.push(k - 1); if (c < N - 1) o.push(k + 1); return o; };
        const retarget = () => { queue = []; mS.forEach((v, k) => { if (v === 2 && !sunk(me, k)) nbrs(k).forEach((x) => { if (!mS[x] && !queue.includes(x)) queue.push(x); }); }); };
        const cpu = () => {
          let k; while (queue.length && mS[queue[0]]) queue.shift();
          if (queue.length) k = queue.shift(); else { const free = []; for (let i = 0; i < N * N; i++) if (!mS[i]) free.push(i); const par = free.filter((i) => ((i >> 0) % N + Math.floor(i / N)) % 2 === 0); k = pick(par.length ? par : free); }
          let text;
          if (me.g[k] >= 0) { mS[k] = 2; const s = me.ships[me.g[k]]; s.hits++; text = s.hits === s.len ? `Ella hundió tu barco de ${s.len}` : 'Ella te tocó'; retarget(); if (!queue.length) { /* sin pistas */ } if (queue.length === 0 && s.hits < s.len) retarget(); }
          else { mS[k] = 1; text = 'Ella falló'; }
          draw(); msg.textContent = text; msg.className = 'msg bad';
          if (me.ships.every((s) => s.hits === s.len)) { over = true; msg.textContent = 'Hundió toda tu flota. Perdiste'; msg.className = 'msg bad'; }
          busy = false;
        };
        draw(); msg.textContent = 'Dispara tú primero'; msg.className = 'msg';
      }
      run();
    }
  });

  /* ======================= DAMAS ======================= */
  const gm = { ids: null };
  const dIn = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  function dSeqs(b, i) { // todas las jugadas completas de la ficha en i
    const p = b[i], col = p.toLowerCase(), king = p !== col, r0 = i >> 3, c0 = i & 7, out = [];
    const dirs = king ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : col === 'w' ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
    const rec = (r, c, pieceKing, board, path, caps) => {
      let any = false;
      const ds = pieceKing ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : dirs;
      for (const [dr, dc] of ds) {
        const r1 = r + dr, c1 = c + dc, r2 = r + 2 * dr, c2 = c + 2 * dc;
        if (!dIn(r2, c2)) continue; const m = board[r1 * 8 + c1];
        if (m && m.toLowerCase() !== col && !board[r2 * 8 + c2]) {
          any = true; const nb = board.slice(); nb[r1 * 8 + c1] = null; const promote = !pieceKing && ((col === 'w' && r2 === 0) || (col === 'b' && r2 === 7));
          if (promote) out.push({ path: [...path, r2 * 8 + c2], caps: [...caps, r1 * 8 + c1], promo: true }); else rec(r2, c2, pieceKing, nb, [...path, r2 * 8 + c2], [...caps, r1 * 8 + c1]);
        }
      }
      if (!any && caps.length) out.push({ path, caps, promo: false });
    };
    const b2 = b.slice(); b2[i] = null; rec(r0, c0, king, b2, [i], []);
    return out;
  }
  function dMoves(b, col) {
    const caps = [], simple = [];
    for (let i = 0; i < 64; i++) { const p = b[i]; if (!p || p.toLowerCase() !== col) continue; dSeqs(b, i).forEach((s) => caps.push(s)); }
    if (caps.length) return caps;
    for (let i = 0; i < 64; i++) { const p = b[i]; if (!p || p.toLowerCase() !== col) continue; const r = i >> 3, c = i & 7, king = p !== col, dirs = king ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : col === 'w' ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]; dirs.forEach(([dr, dc]) => { if (dIn(r + dr, c + dc) && !b[(r + dr) * 8 + c + dc]) { const t = (r + dr) * 8 + c + dc; simple.push({ path: [i, t], caps: [], promo: !king && ((col === 'w' && r + dr === 0) || (col === 'b' && r + dr === 7)) }); } }); }
    return simple;
  }
  const dApply = (b, m) => { const n = b.slice(), from = m.path[0], to = m.path[m.path.length - 1]; let p = n[from]; n[from] = null; m.caps.forEach((k) => { n[k] = null; }); if (m.promo) p = p.toUpperCase(); n[to] = p; return n; };
  function dEval(b) { let s = 0; for (let i = 0; i < 64; i++) { const p = b[i]; if (!p) continue; const r = i >> 3, king = p === p.toUpperCase(), w = p.toLowerCase() === 'w'; let v = king ? 170 : 100 + (w ? (7 - r) : r) * 4; if (!king && (i & 7) % 7 === 0) v += 4; s += w ? v : -v; } return s; }
  function dSearch(b, col, d, al, be) {
    const ms = dMoves(b, col); if (!ms.length) return -99999 - d; if (d === 0) return (col === 'w' ? 1 : -1) * dEval(b);
    let best = -Infinity; ms.sort((x, y) => y.caps.length - x.caps.length);
    for (const m of ms) { const v = -dSearch(dApply(b, m), col === 'w' ? 'b' : 'w', d - 1, -be, -al); if (v > best) best = v; if (v > al) al = v; if (al >= be) break; } return best;
  }
  A.register({
    id: 'damas', name: 'Damas', cat: 'Mesa', bg: BG.blue,
    desc: 'El clásico de fichas: captura y corona reinas.', how: 'Tú llevas las fichas claras y avanzas hacia arriba en diagonal. Si puedes capturar, estás obligada a hacerlo. Al llegar al otro extremo tu ficha se corona y puede moverse en las dos direcciones.',
    icon: '<rect x="8" y="8" width="56" height="56" rx="6" fill="#cfe1ff"/><path d="M8 36h28v28H8zM36 8h28v28H36z" fill="#2f6bff" stroke="none"/><circle cx="22" cy="22" r="9" fill="#0a1b4d"/><circle cx="50" cy="50" r="9" fill="#f1f6ff"/>',
    start(ctx) {
      const root = ctx.root; let lvl = 1, wins = 0;
      function run() {
        root.innerHTML = ''; lvlBtns(root, ['Fácil', 'Medio', 'Difícil'], lvl, (i) => { lvl = i; run(); });
        let b = Array(64).fill(null); for (let i = 0; i < 64; i++) { const r = i >> 3, c = i & 7; if ((r + c) % 2) { if (r < 3) b[i] = 'b'; else if (r > 4) b[i] = 'w'; } }
        let sel = -1, opts = [], over = false, busy = false, last = null;
        const size = Math.min(430, window.innerWidth - 16); const bd = h('div'); bd.style.cssText = `display:grid;grid-template-columns:repeat(8,1fr);width:${size}px;border:3px solid ${INK};border-radius:6px;overflow:hidden;box-shadow:4px 4px 0 ${INK}`;
        const msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Nueva partida'); nw.onclick = run; root.append(bd, msg, nw);
        const draw = () => {
          bd.innerHTML = ''; const mv = !over && !busy ? dMoves(b, 'w') : []; const movable = new Set(mv.map((m) => m.path[0]));
          for (let i = 0; i < 64; i++) { const r = i >> 3, c = i & 7, p = b[i], d = h('button'); const dark = (r + c) % 2; const tg = opts.some((m) => m.path[m.path.length - 1] === i);
            d.style.cssText = `aspect-ratio:1;position:relative;display:grid;place-items:center;background:${i === sel ? '#ffffff' : last && last.includes(i) ? '#7fb0ff' : dark ? '#2f6bff' : '#e3edff'}`; d.setAttribute('aria-label', 'Casilla');
            if (p) { const white = p.toLowerCase() === 'w', king = p === p.toUpperCase(); d.innerHTML = `<i style="width:78%;height:78%;border-radius:50%;background:${white ? PAPER : INK};border:3px solid ${white ? INK : '#9cc9ff'};box-shadow:${movable.has(i) && !busy ? '0 0 0 3px #fff' : 'none'};display:grid;place-items:center;font-style:normal;font-weight:800;color:${white ? INK : '#9cc9ff'};font-size:${size / 8 * .4}px">${king ? '♛' : ''}</i>`; }
            if (tg) d.insertAdjacentHTML('beforeend', '<u style="position:absolute;inset:34%;border-radius:50%;background:#fff;opacity:.85"></u>');
            d.onclick = () => click(i); bd.appendChild(d); }
          const w = b.filter((p) => p && p.toLowerCase() === 'w').length, k = b.filter((p) => p && p.toLowerCase() === 'b').length; if (!over && !busy) { msg.textContent = `Tú ${w} · Ella ${k}${mv.some((m) => m.caps.length) ? ' · debes capturar' : ''}`; msg.className = 'msg'; }
        };
        const finish = () => { if (!dMoves(b, 'b').length) { over = true; wins++; ctx.setScore(wins); ctx.record(wins); msg.textContent = '¡Ganaste!'; msg.className = 'msg ok'; draw(); return true; } if (!dMoves(b, 'w').length) { over = true; msg.textContent = 'Te quedaste sin jugadas. Perdiste'; msg.className = 'msg bad'; draw(); return true; } return false; };
        const cpu = () => { busy = true; draw(); ctx.later(() => { const ms = dMoves(b, 'b'); let best = null, bv = -Infinity; const depth = [1, 3, 6][lvl]; shuffle(ms).forEach((m) => { const v = -dSearch(dApply(b, m), 'w', depth - 1, -Infinity, Infinity) + Math.random() * (lvl === 0 ? 120 : 2); if (v > bv) { bv = v; best = m; } }); if (best) { b = dApply(b, best); last = [best.path[0], best.path[best.path.length - 1]]; } busy = false; sel = -1; opts = []; if (!finish()) draw(); }, 450); };
        const click = (i) => {
          if (over || busy) return; const mv = dMoves(b, 'w');
          if (sel >= 0) { const m = opts.find((o) => o.path[o.path.length - 1] === i); if (m) { b = dApply(b, m); last = [m.path[0], i]; sel = -1; opts = []; if (!finish()) cpu(); else draw(); return; } }
          const mine = mv.filter((m) => m.path[0] === i); if (mine.length) { sel = i; opts = mine; } else { sel = -1; opts = []; } draw();
        };
        ctx.setScore(wins); draw();
      }
      run();
    }
  });

  /* ======================= TIMBICHE (puntos y cajas) ======================= */
  A.register({
    id: 'cajas', name: 'Puntos y cajas', cat: 'Mesa', bg: BG.cyan,
    desc: 'Une los puntos y quédate con más cuadros.', how: 'Por turnos, toca una línea entre dos puntos. Quien cierra el cuarto lado de un cuadro se lo queda y juega otra vez. Gana quien tenga más cuadros.',
    icon: '<circle cx="16" cy="16" r="4" fill="#0a1b4d"/><circle cx="56" cy="16" r="4" fill="#0a1b4d"/><circle cx="16" cy="56" r="4" fill="#0a1b4d"/><circle cx="56" cy="56" r="4" fill="#0a1b4d"/><path d="M20 16h32M16 20v32M20 56h32" fill="none" stroke="#2f6bff" stroke-width="5"/><rect x="22" y="22" width="28" height="28" fill="#9cc9ff" stroke="none"/>',
    start(ctx) {
      const root = ctx.root, B = 5; let wins = 0, alive = true; ctx.cleanup(() => { alive = false; });
      function run() {
        root.innerHTML = ''; const hl = Array.from({ length: B + 1 }, () => Array(B).fill(0)), vl = Array.from({ length: B }, () => Array(B + 1).fill(0)), own = Array.from({ length: B }, () => Array(B).fill(0)); let turn = 1, over = false, busy = false; ctx.setScore(0);
        const S = 56, P = 22, W = B * S + P * 2; const info = h('div', 'stat'), msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Nueva partida'); nw.onclick = run; const wrap = h('div'); wrap.style.cssText = `width:${Math.min(W + 40, window.innerWidth - 20)}px;max-width:360px`;
        root.append(info, wrap, msg, nw);
        const sides = (r, c) => (hl[r][c] ? 1 : 0) + (hl[r + 1][c] ? 1 : 0) + (vl[r][c] ? 1 : 0) + (vl[r][c + 1] ? 1 : 0);
        const score = () => { let a = 0, z = 0; own.forEach((r) => r.forEach((v) => { if (v === 1) a++; else if (v === 2) z++; })); return [a, z]; };
        const draw = () => {
          let s = `<svg viewBox="0 0 ${W} ${W}" style="width:100%;touch-action:manipulation">`;
          for (let r = 0; r < B; r++) for (let c = 0; c < B; c++) if (own[r][c]) s += `<rect x="${P + c * S + 3}" y="${P + r * S + 3}" width="${S - 6}" height="${S - 6}" rx="6" fill="${own[r][c] === 1 ? '#2f6bff' : '#0a1b4d'}"/><text x="${P + c * S + S / 2}" y="${P + r * S + S / 2 + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${own[r][c] === 1 ? 'Tú' : 'Ella'}</text>`;
          for (let r = 0; r <= B; r++) for (let c = 0; c < B; c++) { const x = P + c * S, y = P + r * S; s += `<line x1="${x + 5}" y1="${y}" x2="${x + S - 5}" y2="${y}" stroke="${hl[r][c] === 1 ? '#2f6bff' : hl[r][c] === 2 ? '#0a1b4d' : '#c5d4f2'}" stroke-width="${hl[r][c] ? 7 : 4}" stroke-linecap="round"/>${hl[r][c] ? '' : `<line data-t="h" data-r="${r}" data-c="${c}" x1="${x}" y1="${y}" x2="${x + S}" y2="${y}" stroke="transparent" stroke-width="26" style="cursor:pointer"/>`}`; }
          for (let r = 0; r < B; r++) for (let c = 0; c <= B; c++) { const x = P + c * S, y = P + r * S; s += `<line x1="${x}" y1="${y + 5}" x2="${x}" y2="${y + S - 5}" stroke="${vl[r][c] === 1 ? '#2f6bff' : vl[r][c] === 2 ? '#0a1b4d' : '#c5d4f2'}" stroke-width="${vl[r][c] ? 7 : 4}" stroke-linecap="round"/>${vl[r][c] ? '' : `<line data-t="v" data-r="${r}" data-c="${c}" x1="${x}" y1="${y}" x2="${x}" y2="${y + S}" stroke="transparent" stroke-width="26" style="cursor:pointer"/>`}`; }
          for (let r = 0; r <= B; r++) for (let c = 0; c <= B; c++) s += `<circle cx="${P + c * S}" cy="${P + r * S}" r="6" fill="#0a1b4d"/>`;
          wrap.innerHTML = s + '</svg>'; wrap.querySelectorAll('[data-t]').forEach((el) => { el.onclick = () => play(el.dataset.t, +el.dataset.r, +el.dataset.c, 1); });
          const [a, z] = score(); info.textContent = `Tú ${a} · Ella ${z}`; ctx.setScore(a);
        };
        const play = (t, r, c, who) => {
          if (over || (who === 1 && busy)) return; if ((t === 'h' ? hl[r][c] : vl[r][c])) return; (t === 'h' ? hl : vl)[r][c] = who; let got = 0;
          const chk = (rr, cc) => { if (rr >= 0 && rr < B && cc >= 0 && cc < B && !own[rr][cc] && sides(rr, cc) === 4) { own[rr][cc] = who; got++; } };
          if (t === 'h') { chk(r - 1, c); chk(r, c); } else { chk(r, c - 1); chk(r, c); }
          draw(); const [a, z] = score();
          if (a + z === B * B) { over = true; if (a > z) { wins++; ctx.record(a - z); msg.textContent = `¡Ganaste ${a} a ${z}!`; msg.className = 'msg ok'; } else if (a < z) { msg.textContent = `Ella gana ${z} a ${a}`; msg.className = 'msg bad'; } else { msg.textContent = 'Empate'; msg.className = 'msg'; } return; }
          if (!got) turn = who === 1 ? 2 : 1; if (turn === 2) { busy = true; msg.textContent = 'Juega ella…'; msg.className = 'msg'; ctx.later(cpu, 450); } else { busy = false; msg.textContent = got ? 'Cerraste un cuadro: juegas otra vez' : 'Tu turno'; msg.className = 'msg ok'; }
        };
        const cpu = () => {
          if (over) return; const edges = []; for (let r = 0; r <= B; r++) for (let c = 0; c < B; c++) if (!hl[r][c]) edges.push(['h', r, c]); for (let r = 0; r < B; r++) for (let c = 0; c <= B; c++) if (!vl[r][c]) edges.push(['v', r, c]);
          const cells = (e) => (e[0] === 'h' ? [[e[1] - 1, e[2]], [e[1], e[2]]] : [[e[1], e[2] - 1], [e[1], e[2]]]).filter(([r, c]) => r >= 0 && r < B && c >= 0 && c < B);
          const take = edges.filter((e) => cells(e).some(([r, c]) => sides(r, c) === 3)); let e;
          if (take.length) e = pick(take); else { const safe = edges.filter((x) => cells(x).every(([r, c]) => sides(r, c) < 2)); if (safe.length) e = pick(safe); else { let best = null, bv = 99; shuffle(edges).forEach((x) => { const v = cells(x).reduce((s2, [r, c]) => s2 + (sides(r, c) === 2 ? 1 : 0), 0); if (v < bv) { bv = v; best = x; } }); e = best; } }
          busy = false; play(e[0], e[1], e[2], 2);
        };
        draw(); msg.textContent = 'Tu turno'; msg.className = 'msg';
      }
      run();
    }
  });

  /* ======================= CARTAS DE COLORES ======================= */
  const CC = ['#2f6bff', '#00a6d6', '#6a5cff', '#0a1b4d'], CN = ['Azul', 'Celeste', 'Violeta', 'Marino'];
  A.register({
    id: 'cartas', name: 'Cartas de colores', cat: 'Mesa', bg: BG.navy,
    desc: 'Quédate sin cartas antes que tus rivales.', how: 'Juega una carta del mismo color o del mismo número o símbolo. Hay saltos, cambios de sentido, +2 y comodines. Si no puedes jugar, roba. Gana quien se quede sin cartas.',
    icon: '<rect x="10" y="14" width="30" height="42" rx="5" fill="#9cc9ff" transform="rotate(-10 25 35)"/><rect x="30" y="14" width="30" height="42" rx="5" fill="#f1f6ff" transform="rotate(8 45 35)"/><text x="45" y="42" font-size="20" font-weight="800" fill="#2f6bff" stroke="none" text-anchor="middle">7</text>',
    start(ctx) {
      const root = ctx.root; let wins = 0, alive = true; ctx.cleanup(() => { alive = false; });
      const label = (c) => (c.v <= 9 ? c.v : c.v === 10 ? '⊘' : c.v === 11 ? '⇄' : c.v === 12 ? '+2' : c.v === 13 ? '★' : '+4');
      const cardEl = (c, small) => { const d = h('div'); d.style.cssText = `width:${small ? 40 : 56}px;height:${small ? 58 : 82}px;border-radius:9px;border:2.5px solid ${INK};display:grid;place-items:center;font:800 ${small ? 1.05 : 1.5}rem var(--sans);color:#fff;flex:none;background:${c.c === 4 ? `conic-gradient(${CC[0]} 0 25%,${CC[1]} 0 50%,${CC[2]} 0 75%,${CC[3]} 0)` : CC[c.c]};text-shadow:0 1px 2px #0007`; d.textContent = label(c); return d; };
      function run() {
        root.innerHTML = ''; let deck = []; for (let c = 0; c < 4; c++) { deck.push({ c, v: 0 }); for (let v = 1; v <= 9; v++) deck.push({ c, v }, { c, v }); for (let v = 10; v <= 12; v++) deck.push({ c, v }, { c, v }); } for (let i = 0; i < 4; i++) deck.push({ c: 4, v: 13 }, { c: 4, v: 14 }); deck = shuffle(deck);
        const hands = [[], [], []]; for (let i = 0; i < 7; i++) hands.forEach((hh) => hh.push(deck.pop())); let top; do { top = deck.pop(); } while (top.c === 4); let discard = [top], cur = top.c, turn = 0, dir = 1, over = false, waitHuman = false, drew = false, pickColor = false; ctx.setScore(wins);
        const names = ['Tú', 'Sofi', 'Luna']; const opp = h('div', 'row'), mid = h('div', 'row'), hand = h('div'), msg = h('div', 'msg'), act = h('div', 'row'), nw = h('button', 'btn alt', 'Nueva partida'); nw.onclick = run;
        hand.style.cssText = 'display:flex;gap:6px;overflow-x:auto;max-width:100%;padding:8px 6px 12px;min-height:100px'; root.append(opp, mid, msg, hand, act, nw);
        const drawCard = () => { if (!deck.length) { const t = discard.pop(); deck = shuffle(discard); discard = [t]; } return deck.pop(); };
        const ok = (c) => c.c === 4 || c.c === cur || c.v === discard[discard.length - 1].v;
        const render = () => {
          opp.innerHTML = ''; [1, 2].forEach((i) => { const s = h('span', 'stat', `${names[i]}: ${hands[i].length} cartas${turn === i && !over ? ' ◀' : ''}`); opp.appendChild(s); });
          mid.innerHTML = ''; const pile = h('button'); pile.style.cssText = `width:56px;height:82px;border-radius:9px;border:2.5px solid ${INK};background:repeating-linear-gradient(45deg,#1b47c9,#1b47c9 6px,#0a1b4d 6px,#0a1b4d 12px);color:#fff;font-weight:800`; pile.textContent = 'Robar'; pile.disabled = !(turn === 0 && waitHuman && !drew); pile.onclick = humanDraw; const tc = cardEl({ c: discard[discard.length - 1].c === 4 ? cur : discard[discard.length - 1].c, v: discard[discard.length - 1].v }); tc.style.outline = `4px solid ${CC[cur]}55`; mid.append(pile, tc); const cs = h('span', 'stat', 'Color: ' + CN[cur]); mid.appendChild(cs);
          hand.innerHTML = ''; hands[0].forEach((c, i) => { const e = cardEl(c); e.style.cursor = 'pointer'; if (!(turn === 0 && waitHuman && ok(c))) e.style.opacity = '.45'; e.onclick = () => humanPlay(i); hand.appendChild(e); });
          act.innerHTML = ''; if (pickColor) { CC.forEach((col, i) => { const b = h('button', 'btn', CN[i]); b.style.cssText = `background:${col};color:#fff`; b.onclick = () => { const cb = pickColor; pickColor = false; cb(i); }; act.appendChild(b); }); } else if (turn === 0 && waitHuman && drew) { const p = h('button', 'btn alt', 'Pasar turno'); p.onclick = () => { waitHuman = false; next(); }; act.appendChild(p); }
        };
        const next = async () => {
          if (over || !alive) return; turn = (turn + dir + 3) % 3; render(); if (turn === 0) { waitHuman = true; drew = false; msg.textContent = 'Tu turno'; msg.className = 'msg'; render(); return; }
          msg.textContent = `Juega ${names[turn]}…`; msg.className = 'msg'; await sleep(900); if (!alive || over) return; cpuTurn();
        };
        const effect = async (c, chosen, who) => {
          const t = c.v; if (c.c === 4) cur = chosen; else cur = c.c; let skip = false;
          if (t === 11) { dir = -dir; msg.textContent = 'Cambio de sentido'; } else if (t === 10) { skip = true; msg.textContent = 'Salto'; } else if (t === 12 || t === 14) { const n = (turn + dir + 3) % 3, k = t === 12 ? 2 : 4; for (let i = 0; i < k; i++) hands[n].push(drawCard()); skip = true; msg.textContent = `${names[n]} roba ${k}`; }
          if (hands[who].length === 0) { over = true; render(); if (who === 0) { wins++; ctx.setScore(wins); ctx.record(wins); msg.textContent = '¡Ganaste la partida!'; msg.className = 'msg ok'; } else { msg.textContent = `${names[who]} se quedó sin cartas. Perdiste`; msg.className = 'msg bad'; } return; }
          if (skip) turn = (turn + dir + 3) % 3; next();
        };
        const humanPlay = (i) => { if (!(turn === 0 && waitHuman)) return; const c = hands[0][i]; if (!ok(c)) return; hands[0].splice(i, 1); discard.push(c); waitHuman = false; if (c.c === 4) { pickColor = (ch) => { effect(c, ch, 0); }; render(); msg.textContent = 'Elige un color'; } else { render(); effect(c, 0, 0); } };
        const humanDraw = () => { if (!(turn === 0 && waitHuman) || drew) return; const c = drawCard(); hands[0].push(c); drew = true; msg.textContent = ok(c) ? 'Puedes jugar la carta que robaste, o pasar' : 'No sirve. Pasa el turno'; render(); };
        const cpuTurn = () => {
          const hd = hands[turn], who = turn; let idx = hd.findIndex((c) => ok(c) && c.c !== 4); if (idx < 0) idx = hd.findIndex((c) => c.c === 4 && c.v === 13); if (idx < 0) idx = hd.findIndex((c) => c.c === 4);
          if (idx < 0) { const c = drawCard(); hd.push(c); if (ok(c)) idx = hd.length - 1; else { msg.textContent = `${names[who]} roba y pasa`; render(); next(); return; } }
          const c = hd.splice(idx, 1)[0]; discard.push(c); let chosen = cur; if (c.c === 4) { const cnt = [0, 0, 0, 0]; hd.forEach((x) => { if (x.c < 4) cnt[x.c]++; }); chosen = cnt.indexOf(Math.max(...cnt)); } msg.textContent = `${names[who]} juega ${c.c === 4 ? 'comodín → ' + CN[chosen] : ''}`; render(); effect(c, chosen, who);
        };
        render(); turn = 0; waitHuman = true; msg.textContent = 'Tu turno'; render();
      }
      run();
    }
  });
})();
