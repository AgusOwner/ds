/* Núcleo: registro de juegos, guardado local y utilidades */
(function () {
  const games = [];
  const KEY = 'antonia.v1';
  let db = { best: {}, played: {}, fav: {} };
  try { db = Object.assign(db, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };

  const util = {
    rnd: (n) => Math.floor(Math.random() * n),
    pick: (a) => a[Math.floor(Math.random() * a.length)],
    shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    fmtTime: (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); },
    h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; },
    svg: (inner) => '<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg" stroke="#0a1b4d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + inner + '</svg>'
  };

  let audio;
  function beep(freq, dur, type, vol) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.value = vol || 0.08;
      o.connect(g); g.connect(audio.destination);
      o.start(); g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + (dur || 0.15));
      o.stop(audio.currentTime + (dur || 0.15) + 0.02);
    } catch (e) {}
  }

  function toast(text) {
    const t = document.getElementById('toast');
    t.textContent = text; t.classList.add('on');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2200);
  }

  /* Contexto que recibe cada juego. Todo lo que se registre aquí se limpia solo al salir. */
  function makeCtx(game, root, hooks) {
    const cleanups = [];
    let rafId = 0, running = true;
    const ctx = {
      root, util, beep, toast,
      get best() { return db.best[game.id] || 0; },
      cleanup(fn) { cleanups.push(fn); },
      listen(target, type, fn, opts) { target.addEventListener(type, fn, opts); cleanups.push(() => target.removeEventListener(type, fn, opts)); },
      timer(fn, ms) { const id = setInterval(fn, ms); cleanups.push(() => clearInterval(id)); return id; },
      later(fn, ms) { const id = setTimeout(fn, ms); cleanups.push(() => clearTimeout(id)); return id; },
      loop(fn) {
        let last = performance.now();
        const step = (now) => {
          if (!running) return;
          const dt = Math.min(0.05, (now - last) / 1000); last = now;
          fn(dt);
          rafId = requestAnimationFrame(step);
        };
        rafId = requestAnimationFrame(step);
        return () => cancelAnimationFrame(rafId);
      },
      setScore(n) { hooks.score(n); },
      /* Guarda el récord. Con game.lower=true gana el valor más pequeño. */
      record(n) {
        const old = db.best[game.id];
        const better = game.lower ? (!old || n < old) : (!old || n > old);
        if (n > 0 && better) { db.best[game.id] = n; save(); hooks.best(n); toast('¡Nuevo récord!'); }
      },
      /* Un teclado sencillo: flechas/WASD → 'left','right','up','down' */
      keys(fn) {
        const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down', A: 'left', D: 'right', W: 'up', S: 'down', ' ': 'space' };
        ctx.listen(window, 'keydown', (e) => {
          if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
          const k = map[e.key]; if (!k) return;
          e.preventDefault(); fn(k, e);
        });
      },
      /* Gestos de deslizar sobre un elemento */
      swipe(el, fn) {
        let sx, sy;
        ctx.listen(el, 'touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
        ctx.listen(el, 'touchend', (e) => {
          const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
        }, { passive: true });
        ctx.listen(el, 'touchmove', (e) => e.preventDefault(), { passive: false });
      },
      /* Botones táctiles de dirección */
      dpad(fn) {
        const p = util.h('div', 'pad');
        const spec = [['', ''], ['↑', 'up'], ['', ''], ['←', 'left'], ['↓', 'down'], ['→', 'right']];
        spec.forEach(([t, d]) => {
          const b = util.h('button', '', t);
          if (!d) { b.style.visibility = 'hidden'; }
          else {
            const go = (e) => { e.preventDefault(); fn(d); };
            b.addEventListener('pointerdown', go);
          }
          p.appendChild(b);
        });
        return p;
      },
      destroy() {
        running = false; cancelAnimationFrame(rafId);
        cleanups.splice(0).forEach((f) => { try { f(); } catch (e) {} });
      }
    };
    return ctx;
  }

  window.Antonia = {
    nombre: 'Antonia', // <- cambia el nombre aquí (una sola línea)
    register(g) { games.push(g); },
    games, util, beep, toast, makeCtx,
    db, save,
    bestOf: (id) => db.best[id] || 0,
    bumpPlayed(id) { db.played[id] = (db.played[id] || 0) + 1; save(); },
    isFav: (id) => !!db.fav[id],
    toggleFav(id) { db.fav[id] ? delete db.fav[id] : (db.fav[id] = 1); save(); }
  };
})();
