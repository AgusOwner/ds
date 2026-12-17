/* Más juegos (1/2) */
(function () {
  const A = Antonia, { h, rnd, shuffle, pick } = A.util;
  const BG = { sky: '#cfe1ff', blue: '#9cc9ff', pale: '#e3edff', navy: '#2f6bff', cyan: '#bfe9ff' };
  const INK = '#0a1b4d', PAPER = '#f1f6ff', SKY = '#9cc9ff', COB = '#2f6bff';
  const lvlBtns = (parent, labels, cur, on) => { const r = h('div', 'row'); labels.forEach((l, i) => { const b = h('button', 'btn' + (i === cur ? '' : ' alt'), l); b.onclick = () => on(i); r.appendChild(b); }); parent.appendChild(r); };
  function makeCanvas(root, w, hh, maxW) {
    const c = document.createElement('canvas'); c.className = 'game'; c.width = w; c.height = hh;
    const cw = Math.min(maxW || w, window.innerWidth - 24); c.style.width = cw + 'px'; c.style.height = (cw * hh / w) + 'px'; root.appendChild(c);
    const px = (e) => { const r = c.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return [(t.clientX - r.left) * w / r.width, (t.clientY - r.top) * hh / r.height]; };
    return { c, g: c.getContext('2d'), px };
  }
  const overlay = (g, w, hh, t1, t2) => { g.fillStyle = 'rgba(10,27,77,.78)'; g.fillRect(0, 0, w, hh); g.fillStyle = PAPER; g.textAlign = 'center'; g.font = '800 26px Fraunces,Georgia,serif'; g.fillText(t1, w / 2, hh / 2 - 6); g.font = '500 15px DM Sans,sans-serif'; g.fillText(t2 || '', w / 2, hh / 2 + 22); };
  const startBtn = (root, label, fn) => { const b = h('button', 'btn alt', label); b.onclick = fn; root.appendChild(b); return b; };

  /* ---------- 31. Salta (corredor) ---------- */
  A.register({
    id: 'salta', name: 'Salta, ' + A.nombre, cat: 'Arcade', bg: BG.sky,
    desc: 'Corre y salta los obstáculos.', how: 'Toca la pantalla, pulsa espacio o la flecha ↑ para saltar. Cuanto más lejos llegues, más rápido va.',
    icon: '<rect x="8" y="54" width="56" height="4" fill="#0a1b4d"/><rect x="14" y="30" width="16" height="22" rx="4" fill="#2f6bff"/><rect x="42" y="38" width="8" height="16" fill="#9cc9ff"/><rect x="38" y="44" width="16" height="4" fill="#9cc9ff"/>',
    start(ctx) {
      const W = 480, Hh = 200, G = 160, { c, g } = makeCanvas(ctx.root, W, Hh, 520);
      let y, vy, obs, dist, speed, over, started, t;
      const reset = () => { y = G; vy = 0; obs = []; dist = 0; speed = 230; over = false; started = false; t = 0; ctx.setScore(0); };
      const jump = () => { if (over) return; started = true; if (y >= G) { vy = -520; ctx.beep(520, .05); } };
      ctx.listen(c, 'pointerdown', (e) => { e.preventDefault(); jump(); }); ctx.keys((d) => { if (d === 'up' || d === 'space') jump(); });
      ctx.loop((dt) => {
        if (started && !over) {
          t += dt; dist += speed * dt / 10; speed = Math.min(520, 230 + dist * .6); vy += 1500 * dt; y = Math.min(G, y + vy * dt); if (y >= G) vy = 0;
          const last = obs[obs.length - 1]; if (!last || last.x < W - 200 - rnd(260)) obs.push({ x: W + 20, w: 14 + rnd(22), h: 24 + rnd(30) });
          obs.forEach((o) => { o.x -= speed * dt; if (60 + 12 > o.x && 60 - 12 < o.x + o.w && y > G - o.h) over = true; }); obs = obs.filter((o) => o.x > -60);
          ctx.setScore(Math.floor(dist)); if (over) ctx.record(Math.floor(dist));
        }
        g.fillStyle = '#cfe1ff'; g.fillRect(0, 0, W, Hh); g.fillStyle = PAPER; [[60, 40, 18], [250, 60, 22], [400, 34, 16]].forEach(([x, yy, r]) => { g.beginPath(); g.arc(((x - t * 25) % (W + 80) + W + 80) % (W + 80) - 40, yy, r, 0, 7); g.arc(((x - t * 25) % (W + 80) + W + 80) % (W + 80) - 24, yy + 4, r * .8, 0, 7); g.fill(); });
        g.fillStyle = INK; g.fillRect(0, G + 2, W, Hh - G); g.fillStyle = COB; obs.forEach((o) => { g.fillRect(o.x, G - o.h, o.w, o.h + 2); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(o.x, G - o.h, o.w, o.h + 2); });
        g.fillStyle = COB; g.strokeStyle = INK; g.lineWidth = 3; g.fillRect(48, y - 28, 24, 28); g.strokeRect(48, y - 28, 24, 28); g.fillStyle = PAPER; g.fillRect(62, y - 22, 5, 5);
        const leg = Math.floor(t * 12) % 2 && y >= G ? 4 : 0; g.fillStyle = INK; g.fillRect(52, y, 6, 4 + leg * 0); g.fillRect(62, y - leg, 6, 4);
        g.fillStyle = INK; g.font = '800 18px DM Sans,sans-serif'; g.textAlign = 'right'; g.fillText(Math.floor(dist) + ' m', W - 10, 24);
        if (!started && !over) overlay(g, W, Hh, 'Salta, ' + A.nombre, 'Toca para correr y saltar');
        if (over) overlay(g, W, Hh, 'Tropezaste', `Llegaste a ${Math.floor(dist)} m`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ---------- 32. Adivina la palabra (tipo Wordle) ---------- */
  const W5 = 'PLAYA NUBES LIBRO TIGRE CARTA MUNDO FLORES LUNAR SALTO NOCHE PIANO VERDE BRISA CALOR DULCE FUEGO GRANO HUEVO JUEGO LLAVE MANGO NIEVE OLIVA PERRO QUESO RADIO SILLA TRIGO UVAS VIAJE ZORRO ARBOL BAILE CAMPO DADOS ESTAR FELIZ GATOS HOGAR ISLAS JARRA KOALA LIMON MESAS NUBES PAPEL PLATO RELOJ SALSA TARDE VIDRIO AMIGO BESOS CIELO DANZA FIRMA GLOBO HIELO IDEAS LAPIZ MELON NOVIA ORDEN PLUMA RAYOS SUEÑO TECHO UNIDO VELAS LETRA PIEZA REINA TORRE ALFIL PEON'.split(' ').filter((w) => w.length === 5 && !/Ñ/.test(w));
  A.register({
    id: 'wordle', name: 'Adivina la palabra', cat: 'Palabras', bg: BG.cyan,
    desc: 'Descubre la palabra de 5 letras en 6 intentos.', how: 'Escribe una palabra de 5 letras. Azul: letra bien puesta. Celeste: está en la palabra pero en otro lugar. Gris: no está.',
    icon: '<rect x="8" y="14" width="14" height="14" rx="3" fill="#2f6bff"/><rect x="25" y="14" width="14" height="14" rx="3" fill="#9cc9ff"/><rect x="42" y="14" width="14" height="14" rx="3" fill="#cfd6e6"/><rect x="8" y="32" width="14" height="14" rx="3" fill="#2f6bff"/><rect x="25" y="32" width="14" height="14" rx="3" fill="#2f6bff"/><rect x="42" y="32" width="14" height="14" rx="3" fill="#9cc9ff"/>',
    start(ctx) {
      const root = ctx.root; let streak = 0, cur = null;
      ctx.listen(window, 'keydown', (e) => { if (cur) cur(e.key); });
      function run() {
        root.innerHTML = ''; const word = pick(W5); let rows = [], guess = '', over = false;
        const bd = h('div'); bd.style.cssText = 'display:grid;gap:6px;'; const msg = h('div', 'msg'), kb = h('div', 'row'); kb.style.maxWidth = '460px';
        root.append(bd, msg, kb); const state = {};
        const score = (g) => { const res = Array(5).fill('x'), left = [...word]; [...g].forEach((ch, i) => { if (ch === word[i]) { res[i] = 'g'; left[i] = null; } }); [...g].forEach((ch, i) => { if (res[i] === 'x') { const k = left.indexOf(ch); if (k >= 0) { res[i] = 'y'; left[k] = null; } } }); return res; };
        const col = { g: [COB, '#fff'], y: [SKY, INK], x: ['#b9c2d8', INK] };
        const draw = () => {
          bd.innerHTML = '';
          for (let r = 0; r < 6; r++) { const row = h('div'); row.style.cssText = 'display:grid;grid-template-columns:repeat(5,52px);gap:6px';
            for (let i = 0; i < 5; i++) { const cell = h('div'); let t = '', st = null; if (r < rows.length) { t = rows[r].g[i]; st = rows[r].s[i]; } else if (r === rows.length) t = guess[i] || '';
              cell.textContent = t; cell.style.cssText = `height:52px;display:grid;place-items:center;font:800 1.5rem var(--sans);border:2px solid ${INK};border-radius:8px;background:${st ? col[st][0] : '#fff'};color:${st ? col[st][1] : INK}`; row.appendChild(cell); } bd.appendChild(row); }
        };
        const submit = () => {
          if (guess.length < 5 || over) return; const s = score(guess); rows.push({ g: guess, s }); [...guess].forEach((ch, i) => { const rank = { g: 3, y: 2, x: 1 }; if (!state[ch] || rank[s[i]] > rank[state[ch]]) state[ch] = s[i]; });
          const w = guess === word; guess = ''; paintKb(); draw();
          if (w) { over = true; streak++; ctx.setScore(streak); ctx.record(streak); msg.textContent = `¡Era ${word}!`; msg.className = 'msg ok'; again('Siguiente palabra'); }
          else if (rows.length === 6) { over = true; streak = 0; ctx.setScore(0); msg.textContent = `La palabra era ${word}`; msg.className = 'msg bad'; again('Intentar otra'); }
        };
        const again = (t) => { const b = h('button', 'btn', t); b.onclick = run; root.appendChild(b); };
        const press = (k) => { if (over) return; if (k === 'Enter') submit(); else if (k === 'Backspace') { guess = guess.slice(0, -1); draw(); } else if (/^[a-zA-ZñÑ]$/.test(k) && guess.length < 5) { guess += k.toUpperCase(); draw(); } };
        const paintKb = () => { kb.innerHTML = ''; [...'QWERTYUIOPASDFGHJKLÑZXCVBNM'].forEach((ch) => { const b = h('button', 'key', ch); if (state[ch]) { b.style.background = col[state[ch]][0]; b.style.color = col[state[ch]][1]; } b.onclick = () => press(ch); kb.appendChild(b); }); const e = h('button', 'key', 'OK'); e.style.minWidth = '54px'; e.onclick = submit; const d = h('button', 'key', '⌫'); d.onclick = () => press('Backspace'); kb.append(d, e); };
        cur = press; paintKb(); draw(); ctx.setScore(streak);
      }
      run();
    }
  });

  /* ---------- 33. Mastermind ---------- */
  A.register({
    id: 'mastermind', name: 'Código secreto', cat: 'Ingenio', bg: BG.pale, lower: true,
    desc: 'Descifra la combinación de 4 colores.', how: 'Toca los círculos para cambiar su color y pulsa “Probar”. Punto oscuro: color y lugar correctos. Punto claro: color correcto en otro lugar. Tienes 10 intentos.',
    icon: '<circle cx="20" cy="22" r="7" fill="#2f6bff"/><circle cx="40" cy="22" r="7" fill="#9cc9ff"/><circle cx="20" cy="46" r="7" fill="#f1f6ff"/><circle cx="40" cy="46" r="7" fill="#0a1b4d"/><circle cx="56" cy="34" r="4" fill="#0a1b4d"/>',
    start(ctx) {
      const root = ctx.root, COLS = ['#0a1b4d', '#2f6bff', '#9cc9ff', '#00a6d6', '#6a5cff', '#f1f6ff'];
      function run() {
        root.innerHTML = ''; const code = [0, 0, 0, 0].map(() => rnd(6)); let cur = [-1, -1, -1, -1], hist = [], over = false; ctx.setScore(0);
        const bd = h('div'); bd.style.cssText = 'display:grid;gap:6px'; const msg = h('div', 'msg'), go = h('button', 'btn', 'Probar'), nw = h('button', 'btn alt', 'Nuevo código'); nw.onclick = run;
        const row = h('div', 'row'); row.append(go, nw); root.append(bd, msg, row);
        const dot = (c, s) => `<span style="display:inline-block;width:${s}px;height:${s}px;border-radius:50%;border:2px solid ${INK};background:${c < 0 ? '#fff' : COLS[c]};margin:0 3px"></span>`;
        const peg = (b, w) => `<span style="display:inline-grid;grid-template-columns:repeat(2,10px);gap:2px;margin-left:8px;vertical-align:middle">${[...Array(4)].map((_, i) => `<i style="width:10px;height:10px;border-radius:50%;border:1.5px solid ${INK};background:${i < b ? INK : i < b + w ? SKY : 'transparent'}"></i>`).join('')}</span>`;
        const draw = () => {
          bd.innerHTML = ''; hist.forEach((hh) => { const d = h('div', 'panel'); d.style.padding = '6px 10px'; d.innerHTML = hh.g.map((c) => dot(c, 28)).join('') + peg(hh.b, hh.w); bd.appendChild(d); });
          if (!over) { const d = h('div', 'panel'); d.style.cssText += ';padding:6px 10px;background:#fff'; cur.forEach((c, i) => { const b = h('button'); b.innerHTML = dot(c, 30); b.setAttribute('aria-label', 'Círculo ' + (i + 1)); b.onclick = () => { cur[i] = (cur[i] + 1) % 6; draw(); }; d.appendChild(b); }); bd.appendChild(d); }
        };
        go.onclick = () => {
          if (over) return; if (cur.includes(-1)) { msg.textContent = 'Completa los 4 círculos'; msg.className = 'msg bad'; return; }
          let b = 0, w = 0; const cl = [], gl = []; cur.forEach((c, i) => { if (c === code[i]) b++; else { cl.push(code[i]); gl.push(c); } }); gl.forEach((c) => { const k = cl.indexOf(c); if (k >= 0) { w++; cl.splice(k, 1); } });
          hist.push({ g: cur.slice(), b, w }); ctx.setScore(hist.length); msg.textContent = '';
          if (b === 4) { over = true; msg.textContent = `¡Código descifrado en ${hist.length} intentos!`; msg.className = 'msg ok'; ctx.record(hist.length); }
          else if (hist.length >= 10) { over = true; msg.innerHTML = 'Era ' + code.map((c) => dot(c, 20)).join(''); msg.className = 'msg bad'; }
          draw();
        };
        draw();
      }
      run();
    }
  });

  /* ---------- 34. Reversi ---------- */
  A.register({
    id: 'reversi', name: 'Reversi', cat: 'Mesa', bg: BG.blue,
    desc: 'Encierra las fichas rivales y voltéalas.', how: 'Colocas una ficha clara de modo que atrapes fichas oscuras en línea; se voltean. Gana quien tenga más fichas al final. Los puntos marcan tus jugadas posibles.',
    icon: '<rect x="8" y="8" width="56" height="56" rx="6" fill="#2f6bff"/><circle cx="28" cy="28" r="9" fill="#f1f6ff"/><circle cx="44" cy="28" r="9" fill="#0a1b4d"/><circle cx="28" cy="44" r="9" fill="#0a1b4d"/><circle cx="44" cy="44" r="9" fill="#f1f6ff"/>',
    start(ctx) {
      const root = ctx.root, D = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
      const flips = (b, r, c, p) => { if (b[r][c]) return []; const out = []; D.forEach(([dr, dc]) => { let y = r + dr, x = c + dc; const t = []; while (y >= 0 && y < 8 && x >= 0 && x < 8 && b[y][x] === -p) { t.push([y, x]); y += dr; x += dc; } if (t.length && y >= 0 && y < 8 && x >= 0 && x < 8 && b[y][x] === p) out.push(...t); }); return out; };
      const moves = (b, p) => { const o = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const f = flips(b, r, c, p); if (f.length) o.push([r, c, f]); } return o; };
      const W = (r, c) => { const e = (r === 0 || r === 7), f = (c === 0 || c === 7); return e && f ? 30 : (e || f) ? 4 : ((r === 1 || r === 6) || (c === 1 || c === 6)) ? -3 : 1; };
      function run() {
        root.innerHTML = ''; const b = Array.from({ length: 8 }, () => Array(8).fill(0)); b[3][3] = b[4][4] = -1; b[3][4] = b[4][3] = 1; let turn = 1, over = false, busy = false;
        const size = Math.min(430, window.innerWidth - 16); const bd = h('div'); bd.style.cssText = `display:grid;grid-template-columns:repeat(8,1fr);width:${size}px;gap:2px;background:#0a1b4d;border:3px solid #0a1b4d;border-radius:8px;box-shadow:4px 4px 0 #0a1b4d`;
        const msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Nueva partida'); nw.onclick = run; root.append(bd, msg, nw);
        const count = () => { let a = 0, z = 0; b.forEach((r) => r.forEach((v) => { if (v === 1) a++; else if (v === -1) z++; })); return [a, z]; };
        const draw = () => { bd.innerHTML = ''; const mv = turn === 1 && !over ? moves(b, 1) : []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const d = h('button'); d.style.cssText = 'aspect-ratio:1;background:#2f6bff;display:grid;place-items:center'; const v = b[r][c]; if (v) d.innerHTML = `<i style="width:80%;height:80%;border-radius:50%;background:${v === 1 ? PAPER : INK};border:2px solid ${INK}"></i>`; else if (mv.some((m) => m[0] === r && m[1] === c)) d.innerHTML = '<i style="width:26%;height:26%;border-radius:50%;background:#9cc9ff"></i>'; d.setAttribute('aria-label', 'Casilla'); d.onclick = () => play(r, c); bd.appendChild(d); } const [a, z] = count(); ctx.setScore(a); if (!over) { msg.textContent = `Tú ${a} · Ella ${z}`; msg.className = 'msg'; } };
        const finish = () => { over = true; const [a, z] = count(); msg.textContent = a > z ? `¡Ganaste ${a} a ${z}!` : a < z ? `Perdiste ${a} a ${z}` : `Empate ${a} a ${z}`; msg.className = 'msg ' + (a > z ? 'ok' : a < z ? 'bad' : ''); if (a > z) ctx.record(a); };
        const next = (p) => { if (moves(b, p).length) { turn = p; return true; } if (moves(b, -p).length) { turn = -p; msg.textContent = (p === 1 ? 'No tienes jugadas, pasa tu turno' : 'Ella no tiene jugadas, juegas otra vez'); return false; } return null; };
        const cpu = () => { busy = true; ctx.later(() => { const ms = moves(b, -1); if (!ms.length) { busy = false; return; } let best = null, bv = -1e9; ms.forEach(([r, c, f]) => { const v = W(r, c) * 3 + f.length + Math.random() * 2; if (v > bv) { bv = v; best = [r, c, f]; } }); b[best[0]][best[1]] = -1; best[2].forEach(([y, x]) => { b[y][x] = -1; }); draw(); const n = next(1); busy = false; if (n === null) { finish(); draw(); } else if (n === false) { turn = -1; draw(); cpu(); } else draw(); }, 450); };
        const play = (r, c) => { if (over || busy || turn !== 1) return; const f = flips(b, r, c, 1); if (!f.length) return; b[r][c] = 1; f.forEach(([y, x]) => { b[y][x] = 1; }); const n = next(-1); draw(); if (n === null) { finish(); draw(); } else cpu(); };
        draw();
      }
      run();
    }
  });

  /* ---------- 35. Palillos (Nim) ---------- */
  A.register({
    id: 'palillos', name: 'Los 21 palillos', cat: 'Mesa', bg: BG.cyan,
    desc: 'No tomes el último palillo.', how: 'Por turnos, cada jugador toma 1, 2 o 3 palillos. Quien tome el último palillo pierde. Tú empiezas.',
    icon: '<path d="M16 54l4-34M26 54l2-34M36 54v-34M46 54l-2-34M56 54l-4-34" stroke-width="5" fill="none"/>',
    start(ctx) {
      const root = ctx.root; let wins = 0;
      function run() {
        root.innerHTML = ''; let left = 21, over = false, busy = false;
        const sticks = h('div'); sticks.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:420px;min-height:90px'; const msg = h('div', 'msg'), row = h('div', 'row');
        [1, 2, 3].forEach((n) => { const b = h('button', 'btn', 'Tomar ' + n); b.onclick = () => take(n); row.appendChild(b); }); const nw = h('button', 'btn alt', 'Nueva partida'); nw.onclick = run; root.append(sticks, msg, row, nw);
        const draw = () => { sticks.innerHTML = ''; for (let i = 0; i < left; i++) { const s = h('i'); s.style.cssText = `width:10px;height:78px;border-radius:5px;background:${i === left - 1 ? '#d6404a' : COB};border:2px solid ${INK}`; sticks.appendChild(s); } msg.textContent = over ? msg.textContent : `Quedan ${left}`; };
        const take = (n) => {
          if (over || busy || n > left) return; left -= n; draw(); if (left === 0) { over = true; msg.textContent = 'Tomaste el último. Pierdes'; msg.className = 'msg bad'; return; }
          busy = true; ctx.later(() => { let t = (left - 1) % 4; if (t === 0 || Math.random() < .12) t = 1 + rnd(Math.min(3, left)); t = Math.min(t, left); left -= t; msg.textContent = `Ella toma ${t}`; draw(); busy = false; if (left === 0) { over = true; wins++; ctx.setScore(wins); ctx.record(wins); msg.textContent = 'Ella tomó el último. ¡Ganaste!'; msg.className = 'msg ok'; } }, 600);
        };
        draw(); ctx.setScore(wins);
      }
      run();
    }
  });

  /* ---------- 36. Mayor o menor ---------- */
  A.register({
    id: 'mayormenor', name: 'Mayor o menor', cat: 'Mesa', bg: BG.pale,
    desc: 'Adivina si la siguiente carta es mayor o menor.', how: 'Mira la carta y apuesta si la próxima será mayor o menor. Cada acierto suma a tu racha; si es igual, no pasa nada.',
    icon: '<rect x="12" y="16" width="22" height="32" rx="4" fill="#f1f6ff"/><rect x="38" y="24" width="22" height="32" rx="4" fill="#2f6bff"/><path d="M23 54v10M18 60l5 5 5-5" fill="none"/>',
    start(ctx) {
      const root = ctx.root; const RK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SU = ['♠', '♥', '♦', '♣'];
      let streak = 0, cur = rnd(13);
      const card = h('div'); const msg = h('div', 'msg', 'Elige'), row = h('div', 'row'); const hi = h('button', 'btn', 'Mayor ↑'), lo = h('button', 'btn', 'Menor ↓'); row.append(lo, hi); root.append(card, msg, row);
      const paint = (i, back) => { const s = SU[(i * 3 + streak) % 4]; card.style.cssText = `width:130px;height:186px;border:3px solid ${INK};border-radius:14px;box-shadow:4px 4px 0 ${INK};display:grid;place-items:center;font:800 3.4rem var(--serif);background:${PAPER};color:${s === '♥' || s === '♦' ? COB : INK}`; card.innerHTML = `${RK[i]}<span style="font-size:2rem">${s}</span>`; };
      const guess = (up) => { let n; do { n = rnd(13); } while (false); const old = cur; cur = n; paint(n); if (n === old) { msg.textContent = 'Igual: nadie gana ni pierde'; msg.className = 'msg'; } else if ((n > old) === up) { streak++; msg.textContent = '¡Acertaste!'; msg.className = 'msg ok'; ctx.setScore(streak); ctx.record(streak); } else { msg.textContent = `Fallaste. Racha final: ${streak}`; msg.className = 'msg bad'; streak = 0; ctx.setScore(0); } };
      hi.onclick = () => guess(true); lo.onclick = () => guess(false); ctx.setScore(0); paint(cur);
    }
  });

  /* ---------- 37. Mate rápida ---------- */
  A.register({
    id: 'materapida', name: 'Mate rápida', cat: 'Reflejos', bg: BG.sky,
    desc: 'Resuelve cuentas en 45 segundos.', how: 'Escribe el resultado y pulsa Enter (o “Ok”). Cuantas más aciertes, más difíciles se vuelven.',
    icon: '<text x="36" y="46" font-size="30" font-weight="800" fill="#2f6bff" stroke="none" text-anchor="middle">7×8</text>',
    start(ctx) {
      const root = ctx.root; let t, score, playing = false, ans;
      const info = h('div', 'stat', 'Tiempo: 45'), q = h('div'); q.style.cssText = 'font:800 3rem var(--serif);min-height:4rem'; const inp = h('input', 'txt'); inp.type = 'number'; inp.inputMode = 'numeric'; inp.style.cssText = 'font-size:1.6rem;width:150px;text-align:center'; const ok = h('button', 'btn', 'Ok'), msg = h('div', 'msg'), go = h('button', 'btn blue', 'Empezar'); const row = h('div', 'row'); row.append(inp, ok); root.append(info, q, row, msg, go);
      const make = () => { const lvl = Math.min(3, Math.floor(score / 5)), op = pick(lvl === 0 ? ['+', '-'] : ['+', '-', '×']); let a, b; if (op === '×') { a = 2 + rnd(5 + lvl * 3); b = 2 + rnd(9); ans = a * b; } else if (op === '+') { a = 5 + rnd(20 + lvl * 40); b = 5 + rnd(20 + lvl * 40); ans = a + b; } else { a = 20 + rnd(40 + lvl * 50); b = 3 + rnd(a - 5); ans = a - b; } q.textContent = `${a} ${op} ${b}`; inp.value = ''; inp.focus(); };
      const sub = () => { if (!playing || inp.value === '') return; if (+inp.value === ans) { score++; ctx.setScore(score); msg.textContent = ''; } else { msg.textContent = `Era ${ans}`; msg.className = 'msg bad'; } make(); };
      ok.onclick = sub; inp.onkeydown = (e) => { if (e.key === 'Enter') sub(); };
      go.onclick = () => { score = 0; t = 45; playing = true; ctx.setScore(0); go.disabled = true; msg.textContent = ''; info.textContent = 'Tiempo: 45'; make(); };
      ctx.timer(() => { if (!playing) return; t--; info.textContent = 'Tiempo: ' + t; if (t <= 0) { playing = false; q.textContent = ''; go.disabled = false; go.textContent = 'Otra vez'; msg.textContent = `¡Resolviste ${score} cuentas!`; msg.className = 'msg ok'; ctx.record(score); } }, 1000);
      ctx.setScore(0);
    }
  });

  /* ---------- 38. Colores confusos (Stroop) ---------- */
  A.register({
    id: 'stroop', name: 'Colores confusos', cat: 'Reflejos', bg: BG.cyan,
    desc: 'Elige el color de la tinta, no la palabra.', how: 'Aparece el nombre de un color escrito con otro color. Toca el botón del color con que está pintada la palabra. Tienes 30 segundos.',
    icon: '<text x="36" y="34" font-size="20" font-weight="800" fill="#2f6bff" stroke="none" text-anchor="middle">ROJO</text><text x="36" y="56" font-size="20" font-weight="800" fill="#0a1b4d" stroke="none" text-anchor="middle">AZUL</text>',
    start(ctx) {
      const root = ctx.root, C = [['AZUL', '#2f6bff'], ['ROJO', '#d6404a'], ['VERDE', '#1f9d6b'], ['NEGRO', '#0a1b4d']]; let t, score, playing = false, ink;
      const info = h('div', 'stat', 'Tiempo: 30'), w = h('div'); w.style.cssText = 'font:800 3.6rem var(--serif);min-height:5rem'; const row = h('div', 'row'), msg = h('div', 'msg'), go = h('button', 'btn blue', 'Empezar');
      C.forEach(([n, col], i) => { const b = h('button', 'btn alt', n); b.style.minWidth = '88px'; b.onclick = () => ans(i); row.appendChild(b); }); root.append(info, w, row, msg, go);
      const make = () => { const word = rnd(4); do { ink = rnd(4); } while (ink === word && Math.random() < .8); w.textContent = C[word][0]; w.style.color = C[ink][1]; };
      const ans = (i) => { if (!playing) return; if (i === ink) { score++; ctx.setScore(score); msg.textContent = ''; } else { msg.textContent = 'Ese no era'; msg.className = 'msg bad'; } make(); };
      go.onclick = () => { score = 0; t = 30; playing = true; ctx.setScore(0); go.disabled = true; msg.textContent = ''; info.textContent = 'Tiempo: 30'; make(); };
      ctx.timer(() => { if (!playing) return; t--; info.textContent = 'Tiempo: ' + t; if (t <= 0) { playing = false; w.textContent = ''; go.disabled = false; go.textContent = 'Otra vez'; msg.textContent = `¡${score} aciertos!`; msg.className = 'msg ok'; ctx.record(score); } }, 1000);
      ctx.setScore(0);
    }
  });

  /* ---------- 39. Torre de bloques ---------- */
  A.register({
    id: 'torre', name: 'Torre de bloques', cat: 'Arcade', bg: BG.blue,
    desc: 'Apila bloques lo más alto que puedas.', how: 'Toca (o pulsa espacio) para soltar el bloque que se mueve. Lo que sobresale se corta, así que cada vez la torre es más angosta.',
    icon: '<rect x="14" y="48" width="44" height="10" fill="#0a1b4d"/><rect x="18" y="38" width="36" height="10" fill="#2f6bff"/><rect x="22" y="28" width="30" height="10" fill="#9cc9ff"/><rect x="26" y="18" width="22" height="10" fill="#f1f6ff"/>',
    start(ctx) {
      const W = 300, Hh = 460, BH = 26, { c, g } = makeCanvas(ctx.root, W, Hh, 330);
      let stack, cur, dir, speed, over, started, score, camY;
      const reset = () => { stack = [{ x: 60, w: 180 }]; cur = { x: 0, w: 180 }; dir = 1; speed = 130; over = false; started = false; score = 0; camY = 0; ctx.setScore(0); };
      const drop = () => {
        if (over) return; if (!started) { started = true; return; }
        const top = stack[stack.length - 1], l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w), w = r - l;
        if (w <= 2) { over = true; ctx.record(score); return; }
        const perfect = Math.abs(cur.x - top.x) < 3; stack.push(perfect ? { x: top.x, w: top.w } : { x: l, w }); score++; ctx.setScore(score); ctx.record(score); ctx.beep(400 + score * 20, .06);
        speed = Math.min(300, 130 + score * 6); cur = { x: dir > 0 ? 0 : W - stack[stack.length - 1].w, w: stack[stack.length - 1].w };
      };
      ctx.listen(c, 'pointerdown', (e) => { e.preventDefault(); drop(); }); ctx.keys((d) => { if (d === 'space') drop(); });
      ctx.loop((dt) => {
        if (started && !over) { cur.x += dir * speed * dt; if (cur.x < 0) { cur.x = 0; dir = 1; } if (cur.x + cur.w > W) { cur.x = W - cur.w; dir = -1; } }
        const targetCam = Math.max(0, (stack.length - 8) * BH); camY += (targetCam - camY) * Math.min(1, dt * 5);
        const sk = g.createLinearGradient(0, 0, 0, Hh); sk.addColorStop(0, '#1b47c9'); sk.addColorStop(1, '#9cc9ff'); g.fillStyle = sk; g.fillRect(0, 0, W, Hh);
        const base = Hh - 40 + camY; stack.forEach((b, i) => { g.fillStyle = `hsl(${220 - (i * 4) % 40},${70 + (i % 3) * 8}%,${58 - (i % 6) * 3}%)`; g.fillRect(b.x, base - (i + 1) * BH, b.w, BH - 2); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(b.x, base - (i + 1) * BH, b.w, BH - 2); });
        if (!over) { g.fillStyle = PAPER; g.fillRect(cur.x, base - (stack.length + 1) * BH, cur.w, BH - 2); g.strokeStyle = INK; g.strokeRect(cur.x, base - (stack.length + 1) * BH, cur.w, BH - 2); }
        g.fillStyle = PAPER; g.font = '800 34px Fraunces,Georgia,serif'; g.textAlign = 'center'; g.fillText(score, W / 2, 50);
        if (!started && !over) overlay(g, W, Hh, 'Torre de bloques', 'Toca para empezar');
        if (over) overlay(g, W, Hh, 'Se cayó', `Altura: ${score}`);
      });
      startBtn(ctx.root, 'Reiniciar', reset); reset();
    }
  });

  /* ---------- 40. Tubos de colores ---------- */
  A.register({
    id: 'tubos', name: 'Tubos de colores', cat: 'Ingenio', bg: BG.pale, lower: true,
    desc: 'Ordena los colores, uno por tubo.', how: 'Toca un tubo y luego otro para verter. Solo se vierte sobre el mismo color o un tubo vacío. Gana cuando cada tubo tenga un solo color.',
    icon: '<rect x="12" y="12" width="14" height="48" rx="7" fill="#f1f6ff"/><rect x="29" y="12" width="14" height="48" rx="7" fill="#f1f6ff"/><rect x="46" y="12" width="14" height="48" rx="7" fill="#f1f6ff"/><rect x="14" y="40" width="10" height="18" rx="5" fill="#2f6bff" stroke="none"/><rect x="31" y="32" width="10" height="26" rx="5" fill="#9cc9ff" stroke="none"/><rect x="48" y="48" width="10" height="10" rx="5" fill="#0a1b4d" stroke="none"/>',
    start(ctx) {
      const root = ctx.root, COLS = ['#0a1b4d', '#2f6bff', '#9cc9ff', '#00a6d6', '#6a5cff', '#d6404a'];
      function run() {
        root.innerHTML = ''; const n = 5; let pool = shuffle([...COLS.slice(0, n)].flatMap((c) => [c, c, c, c])); const tubes = [...Array(n)].map((_, i) => pool.slice(i * 4, i * 4 + 4)); tubes.push([], []); let sel = -1, moves = 0, over = false; ctx.setScore(0);
        const bd = h('div'); bd.style.cssText = 'display:flex;flex-wrap:wrap;gap:14px;justify-content:center;max-width:460px'; const msg = h('div', 'msg'), nw = h('button', 'btn alt', 'Nuevo juego'); nw.onclick = run; root.append(bd, msg, nw);
        const draw = () => { bd.innerHTML = ''; tubes.forEach((t, i) => { const b = h('button'); b.style.cssText = `width:50px;height:176px;border:3px solid ${INK};border-radius:0 0 25px 25px;background:${i === sel ? '#cfe1ff' : '#fff'};display:flex;flex-direction:column-reverse;gap:2px;padding:3px;transform:${i === sel ? 'translateY(-10px)' : 'none'};transition:transform .1s`; b.setAttribute('aria-label', 'Tubo ' + (i + 1)); t.forEach((c) => b.insertAdjacentHTML('beforeend', `<i style="height:38px;border-radius:8px;background:${c};border:2px solid ${INK}"></i>`)); b.onclick = () => click(i); bd.appendChild(b); }); };
        const click = (i) => {
          if (over) return; if (sel < 0) { if (tubes[i].length) sel = i; } else { if (sel !== i) { const a = tubes[sel], b = tubes[i], col = a[a.length - 1]; if (b.length < 4 && (!b.length || b[b.length - 1] === col)) { while (a.length && a[a.length - 1] === col && b.length < 4) b.push(a.pop()); moves++; ctx.setScore(moves); } } sel = -1; }
          draw(); if (tubes.every((t) => !t.length || (t.length === 4 && t.every((c) => c === t[0])))) { over = true; msg.textContent = `¡Ordenados en ${moves} movimientos!`; msg.className = 'msg ok'; ctx.record(moves); }
        };
        draw();
      }
      run();
    }
  });
})();
