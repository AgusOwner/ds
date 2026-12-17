/* Juegos de palabras y conocimiento */
(function () {
  const A = Antonia, { h, rnd, shuffle, pick } = A.util;
  const BG = { sky: '#cfe1ff', blue: '#9cc9ff', pale: '#e3edff', navy: '#2f6bff', cyan: '#bfe9ff' };

  const PALABRAS = {
    Animales: ['ELEFANTE', 'JIRAFA', 'MARIPOSA', 'DELFIN', 'TORTUGA', 'COCODRILO', 'PINGUINO', 'MURCIELAGO', 'CABALLO', 'ARDILLA', 'LECHUZA', 'CANGURO', 'GAVIOTA', 'CARACOL'],
    Comida: ['CHOCOLATE', 'ESPAGUETI', 'MANZANA', 'EMPANADA', 'AGUACATE', 'SANDIA', 'PANQUEQUE', 'HELADO', 'TORTILLA', 'ENSALADA', 'MERMELADA', 'CEREZA'],
    Lugares: ['BIBLIOTECA', 'MONTAÑA', 'AEROPUERTO', 'CASTILLO', 'DESIERTO', 'PLAYA', 'ESTACION', 'VOLCAN', 'CATARATA', 'JARDIN', 'MUSEO', 'ISLA'],
    Cosas: ['PARAGUAS', 'BICICLETA', 'TELESCOPIO', 'GUITARRA', 'MOCHILA', 'LINTERNA', 'ESPEJO', 'RELOJ', 'CUADERNO', 'AUDIFONOS', 'BRUJULA', 'CAMARA']
  };

  /* ---------- Ahorcado ---------- */
  A.register({
    id: 'ahorcado', name: 'Ahorcado', cat: 'Palabras', bg: BG.sky,
    desc: 'Acierta las letras hasta completar la palabra.', how: 'Toca las letras para adivinar la palabra. Tienes 7 fallos. Cada palabra que completes suma una racha.',
    icon: '<path d="M14 62h30M24 62V12h26v10" fill="none"/><circle cx="50" cy="29" r="6" fill="#f1f6ff"/><path d="M50 35v14M50 40l-8 6M50 40l8 6M50 49l-7 10M50 49l7 10" fill="none"/>',
    start(ctx) {
      const root = ctx.root; let streak = 0, curKb = null;
      const ABC = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
      ctx.listen(window, 'keydown', (e) => { const i = ABC.indexOf(e.key.toUpperCase()); if (curKb && i >= 0 && e.key.length === 1) curKb.children[i].click(); });
      function run() {
        root.innerHTML = '';
        const cat = pick(Object.keys(PALABRAS)), word = pick(PALABRAS[cat]);
        const used = new Set(); let miss = 0, over = false;
        const art = h('div'); art.style.cssText = 'width:min(200px,50vw)';
        const hint = h('div', 'stat', 'Pista: ' + cat), wEl = h('div'); wEl.style.cssText = 'font-family:var(--serif);font-weight:800;font-size:clamp(1.6rem,7vw,2.4rem);letter-spacing:.14em;text-align:center;min-height:1.3em';
        const msg = h('div', 'msg'), kb = h('div', 'row'); kb.style.maxWidth = '460px';
        root.append(art, hint, wEl, msg, kb);
        const parts = ['<path d="M14 98h110M34 98V10h66v18" fill="none"/>', '<circle cx="100" cy="42" r="14" fill="#f1f6ff"/>', '<path d="M100 56v32" fill="none"/>', '<path d="M100 64l-18 14" fill="none"/>', '<path d="M100 64l18 14" fill="none"/>', '<path d="M100 88l-14 22" fill="none"/>', '<path d="M100 88l14 22" fill="none"/>'];
        const draw = () => {
          art.innerHTML = `<svg viewBox="0 0 140 120" stroke="#0a1b4d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none">${parts.slice(0, miss).join('')}</svg>`;
          wEl.textContent = [...word].map((c) => (used.has(c) ? c : '_')).join(' ');
        };
        const guess = (c, btn) => {
          if (over || used.has(c)) return; used.add(c); btn.disabled = true;
          if (word.includes(c)) btn.classList.add('good'); else { btn.classList.add('badk'); miss++; }
          draw();
          if ([...word].every((x) => used.has(x))) { over = true; streak++; ctx.setScore(streak); ctx.record(streak); msg.textContent = '¡Muy bien!'; msg.className = 'msg ok'; nextBtn('Siguiente palabra'); }
          else if (miss >= 7) { over = true; wEl.textContent = [...word].join(' '); msg.textContent = 'Era “' + word + '”'; msg.className = 'msg bad'; streak = 0; ctx.setScore(0); nextBtn('Intentar otra'); }
        };
        const nextBtn = (t) => { const b = h('button', 'btn', t); b.onclick = run; root.appendChild(b); b.focus(); };
        [...ABC].forEach((c) => { const b = h('button', 'key', c); b.onclick = () => guess(c, b); kb.appendChild(b); });
        curKb = kb; ctx.setScore(streak); draw();
      }
      run();
    }
  });

  /* ---------- Anagramas ---------- */
  A.register({
    id: 'anagramas', name: 'Ordena la palabra', cat: 'Palabras', bg: BG.cyan,
    desc: 'Las letras vienen revueltas. ¡Ordénalas!', how: 'Tienes 60 segundos. Toca las letras en orden (o escribe la palabra). Cada palabra correcta suma un punto.',
    icon: '<rect x="8" y="22" width="16" height="22" rx="4" fill="#f1f6ff"/><rect x="28" y="30" width="16" height="22" rx="4" fill="#2f6bff"/><rect x="48" y="18" width="16" height="22" rx="4" fill="#9cc9ff"/><text x="16" y="38" font-size="13" font-weight="800" fill="#0a1b4d" stroke="none" text-anchor="middle">S</text><text x="36" y="46" font-size="13" font-weight="800" fill="#fff" stroke="none" text-anchor="middle">O</text><text x="56" y="34" font-size="13" font-weight="800" fill="#0a1b4d" stroke="none" text-anchor="middle">L</text>',
    start(ctx) {
      const root = ctx.root;
      const ALL = Object.values(PALABRAS).flat().filter((w) => w.length <= 9 && !/Ñ/.test(w));
      let t = 60, score = 0, word = '', typed = [], tiles = [], over = false;
      const time = h('div', 'stat', 'Tiempo: 60'), slot = h('div'), pool = h('div', 'row'), msg = h('div', 'msg');
      slot.style.cssText = 'font-family:var(--serif);font-weight:800;font-size:2rem;letter-spacing:.2em;min-height:2.6rem;border-bottom:4px solid #0a1b4d;padding:0 12px;text-align:center';
      const row = h('div', 'row'), skip = h('button', 'btn alt', 'Saltar'), clr = h('button', 'btn alt', 'Borrar');
      row.append(clr, skip); root.append(time, slot, pool, row, msg);
      const next = () => {
        word = pick(ALL); typed = [];
        do { tiles = shuffle([...word]); } while (tiles.join('') === word);
        render();
      };
      const render = () => {
        slot.textContent = typed.map((i) => tiles[i]).join('') || ' ';
        pool.innerHTML = '';
        tiles.forEach((c, i) => { const b = h('button', 'key', c); b.style.cssText = 'min-width:44px;height:50px;font-size:1.2rem'; b.disabled = typed.includes(i); b.onclick = () => add(i); pool.appendChild(b); });
      };
      const add = (i) => {
        if (over || typed.includes(i)) return; typed.push(i); render();
        if (typed.length === word.length) {
          if (typed.map((k) => tiles[k]).join('') === word) { score++; ctx.setScore(score); ctx.beep(700, .1); msg.textContent = '¡Correcto!'; msg.className = 'msg ok'; next(); }
          else { msg.textContent = 'Casi. Prueba otra vez'; msg.className = 'msg bad'; typed = []; render(); }
        }
      };
      clr.onclick = () => { typed = []; render(); }; skip.onclick = () => { if (!over) { msg.textContent = 'Era ' + word; msg.className = 'msg'; next(); } };
      ctx.listen(window, 'keydown', (e) => {
        if (e.key === 'Backspace') { typed.pop(); render(); return; }
        const c = e.key.toUpperCase(); if (c.length !== 1) return;
        const i = tiles.findIndex((x, k) => x === c && !typed.includes(k)); if (i >= 0) add(i);
      });
      ctx.timer(() => { if (over) return; t--; time.textContent = 'Tiempo: ' + t; if (t <= 0) { over = true; msg.textContent = `Se acabó el tiempo: ${score} palabras`; msg.className = 'msg ok'; ctx.record(score); const b = h('button', 'btn', 'Jugar otra vez'); b.onclick = () => { t = 60; score = 0; over = false; ctx.setScore(0); msg.textContent = ''; time.textContent = 'Tiempo: 60'; b.remove(); next(); }; root.appendChild(b); } }, 1000);
      ctx.setScore(0); next();
    }
  });

  /* ---------- Mecanografía ---------- */
  const FRASES = [
    'El cielo azul se ve más bonito cuando estás de buen humor.', 'Quien busca encuentra y quien juega aprende.', 'Hoy es un buen día para empezar algo nuevo.',
    'La música suena mejor cuando se comparte con alguien.', 'Un pequeño paso cada día lleva muy lejos.', 'Las estrellas brillan más en las noches tranquilas.',
    'Con paciencia y cariño todo florece a su tiempo.', 'No hay camino corto para las cosas que valen la pena.', 'Una sonrisa a tiempo puede cambiar el día entero.',
    'El mar guarda silencios que solo entienden las olas.'
  ];
  A.register({
    id: 'tecleo', name: 'Mecanografía', cat: 'Palabras', bg: BG.blue,
    desc: 'Escribe la frase lo más rápido que puedas.', how: 'Escribe la frase tal cual aparece. Las letras mal escritas se marcan en rojo. Se mide tu velocidad en palabras por minuto.',
    icon: '<rect x="8" y="26" width="56" height="30" rx="6" fill="#f1f6ff"/><path d="M16 36h6M26 36h6M36 36h6M46 36h6M20 46h32" stroke-width="4" fill="none"/>',
    start(ctx) {
      const root = ctx.root; let round = 0, total = 0;
      function run() {
        root.innerHTML = ''; const phrase = pick(FRASES); let t0 = 0, done = false;
        const info = h('div', 'stat', `Frase ${round + 1} de 3`), box = h('div', 'panel'), inp = h('input', 'txt'), msg = h('div', 'msg');
        box.style.cssText += ';font-size:1.25rem;line-height:1.7;max-width:640px;font-family:var(--serif)';
        inp.placeholder = 'Escribe aquí…'; inp.style.width = 'min(640px,92vw)'; inp.autocomplete = 'off'; inp.autocapitalize = 'off'; inp.spellcheck = false;
        root.append(info, box, inp, msg); inp.focus();
        const draw = () => { const v = inp.value; box.innerHTML = [...phrase].map((c, i) => `<span style="${i < v.length ? (v[i] === c ? 'color:#1b47c9' : 'background:#d6404a;color:#fff;border-radius:3px') : i === v.length ? 'border-bottom:3px solid #0a1b4d' : 'opacity:.55'}">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); };
        inp.oninput = () => {
          if (done) return; if (!t0) t0 = Date.now(); draw();
          if (inp.value === phrase) {
            done = true; const min = (Date.now() - t0) / 60000, wpm = Math.round(phrase.split(' ').length / min); total += wpm; round++;
            if (round < 3) { msg.textContent = `${wpm} palabras por minuto`; msg.className = 'msg ok'; ctx.later(run, 900); }
            else { const avg = Math.round(total / 3); msg.textContent = `Promedio: ${avg} palabras por minuto`; msg.className = 'msg ok'; ctx.setScore(avg); ctx.record(avg); round = 0; total = 0; const b = h('button', 'btn', 'Otra vez'); b.onclick = run; root.appendChild(b); }
          }
        };
        draw();
      }
      ctx.setScore(0); run();
    }
  });

  /* ---------- Trivia ---------- */
  const QS = [
    ['¿Cuál es el planeta más grande del sistema solar?', 'Júpiter', ['Saturno', 'Neptuno', 'Tierra']],
    ['¿Cuántos lados tiene un hexágono?', '6', ['5', '7', '8']],
    ['¿Cuál es la capital de Perú?', 'Lima', ['Cusco', 'Arequipa', 'Quito']],
    ['¿Qué océano es el más grande?', 'Pacífico', ['Atlántico', 'Índico', 'Ártico']],
    ['¿Quién pintó la Mona Lisa?', 'Leonardo da Vinci', ['Pablo Picasso', 'Vincent van Gogh', 'Miguel Ángel']],
    ['¿Cuál es el animal terrestre más rápido?', 'Guepardo', ['León', 'Caballo', 'Antílope']],
    ['¿Cuántos huesos tiene aproximadamente un adulto?', '206', ['106', '306', '412']],
    ['¿Qué gas respiramos para vivir?', 'Oxígeno', ['Nitrógeno', 'Helio', 'Hidrógeno']],
    ['¿En qué continente está Egipto?', 'África', ['Asia', 'Europa', 'Oceanía']],
    ['¿Cuál es el río más caudaloso del mundo?', 'Amazonas', ['Nilo', 'Misisipi', 'Danubio']],
    ['¿Cuántos colores tiene el arcoíris?', '7', ['5', '6', '9']],
    ['¿Qué instrumento tiene teclas blancas y negras?', 'Piano', ['Violín', 'Flauta', 'Tambor']],
    ['¿Cuál es el metal líquido a temperatura ambiente?', 'Mercurio', ['Plomo', 'Hierro', 'Cobre']],
    ['¿Quién escribió “Don Quijote de la Mancha”?', 'Miguel de Cervantes', ['Gabriel García Márquez', 'Lope de Vega', 'Pablo Neruda']],
    ['¿Cuál es el país más grande del mundo por área?', 'Rusia', ['China', 'Canadá', 'Brasil']],
    ['¿Cuántos minutos tiene una hora?', '60', ['30', '90', '100']],
    ['¿Qué planeta es conocido como el planeta rojo?', 'Marte', ['Venus', 'Mercurio', 'Urano']],
    ['¿Cuál es el hueso más largo del cuerpo humano?', 'Fémur', ['Húmero', 'Tibia', 'Costilla']],
    ['¿De qué color se forma al mezclar azul y amarillo?', 'Verde', ['Naranja', 'Morado', 'Marrón']],
    ['¿Cuál es el idioma más hablado como lengua nativa?', 'Chino mandarín', ['Inglés', 'Español', 'Hindi']],
    ['¿Qué parte de la planta absorbe agua del suelo?', 'La raíz', ['La hoja', 'El tallo', 'La flor']],
    ['¿Cuántos jugadores hay por equipo en un partido de fútbol en cancha?', '11', ['9', '10', '12']],
    ['¿Cuál es la montaña más alta del mundo?', 'Everest', ['K2', 'Aconcagua', 'Kilimanjaro']],
    ['¿Qué animal es el más grande del planeta?', 'Ballena azul', ['Elefante africano', 'Tiburón blanco', 'Jirafa']],
    ['¿Cuál es el resultado de 12 × 12?', '144', ['124', '122', '154']],
    ['¿En qué país está la Torre Eiffel?', 'Francia', ['Italia', 'Bélgica', 'España']],
    ['¿Qué estación viene después del invierno?', 'Primavera', ['Verano', 'Otoño', 'Invierno otra vez']],
    ['¿Cuántos días tiene un año bisiesto?', '366', ['365', '364', '367']],
    ['¿Cuál es el símbolo químico del agua?', 'H₂O', ['CO₂', 'O₂', 'NaCl']],
    ['¿Qué ciudad es famosa por sus canales y góndolas?', 'Venecia', ['Roma', 'Ámsterdam', 'Florencia']],
    ['¿Cuál es la estrella más cercana a la Tierra?', 'El Sol', ['Sirio', 'Alfa Centauri', 'La Polar']],
    ['¿Cuántas cuerdas tiene una guitarra clásica?', '6', ['4', '5', '8']],
    ['¿Cuál es la capital de Argentina?', 'Buenos Aires', ['Córdoba', 'Rosario', 'Montevideo']],
    ['¿Qué mamífero puede volar?', 'Murciélago', ['Colibrí', 'Pingüino', 'Ardilla']],
    ['¿Cuál es el cuadrado de 9?', '81', ['72', '99', '18']],
    ['¿Qué órgano bombea la sangre?', 'El corazón', ['El hígado', 'El pulmón', 'El riñón']],
    ['¿Cuál es la capital de Japón?', 'Tokio', ['Kioto', 'Osaka', 'Seúl']],
    ['¿Qué lago peruano-boliviano es el navegable más alto del mundo?', 'Titicaca', ['Poopó', 'Junín', 'Ontario']],
    ['¿Cuántos continentes se cuentan habitualmente?', '7', ['5', '6', '8']],
    ['¿Cuál es el único mamífero que pone huevos?', 'Ornitorrinco', ['Delfín', 'Canguro', 'Murciélago']]
  ];
  A.register({
    id: 'trivia', name: 'Trivia', cat: 'Palabras', bg: BG.pale,
    desc: 'Preguntas de cultura general.', how: 'Responde 10 preguntas. Cada acierto suma 10 puntos. Las preguntas cambian en cada partida.',
    icon: '<circle cx="36" cy="36" r="24" fill="#f1f6ff"/><text x="36" y="48" font-size="34" font-weight="800" fill="#2f6bff" stroke="none" text-anchor="middle">?</text>',
    start(ctx) {
      const root = ctx.root;
      function run() {
        root.innerHTML = ''; const qs = shuffle(QS).slice(0, 10); let i = 0, pts = 0; ctx.setScore(0);
        const prog = h('div', 'stat'), q = h('div', 'panel'), opts = h('div'), msg = h('div', 'msg');
        q.style.cssText += ';font-family:var(--serif);font-size:1.3rem;font-weight:800;text-align:center;max-width:560px;width:100%';
        opts.style.cssText = 'display:grid;gap:10px;width:min(560px,94vw)';
        root.append(prog, q, opts, msg);
        const show = () => {
          const [text, ok, bad] = qs[i]; prog.textContent = `Pregunta ${i + 1} de 10`; q.textContent = text; opts.innerHTML = ''; msg.textContent = ''; let locked = false;
          shuffle([ok, ...bad]).forEach((o) => {
            const b = h('button', 'btn alt', o); b.style.textAlign = 'left';
            b.onclick = () => {
              if (locked) return; locked = true;
              if (o === ok) { pts += 10; ctx.setScore(pts); b.style.background = '#9cc9ff'; msg.textContent = '¡Correcto!'; msg.className = 'msg ok'; }
              else { b.style.background = '#f4b4b9'; [...opts.children].find((x) => x.textContent === ok).style.background = '#9cc9ff'; msg.textContent = 'La respuesta era ' + ok; msg.className = 'msg bad'; }
              ctx.later(() => { i++; if (i < 10) show(); else end(); }, 1300);
            };
            opts.appendChild(b);
          });
        };
        const end = () => { root.innerHTML = ''; ctx.record(pts); const m = h('div', 'msg ok', `Terminaste con ${pts} de 100 puntos`), b = h('button', 'btn', 'Jugar otra vez'); b.onclick = run; root.append(m, b); };
        show();
      }
      run();
    }
  });

  /* ---------- Adivina el número ---------- */
  A.register({
    id: 'adivina', name: 'Adivina el número', cat: 'Palabras', bg: BG.sky, lower: true,
    desc: 'Piensa cuál es entre el 1 y el 100.', how: 'Escribe un número y te diré si el secreto es mayor o menor. Gana quien lo encuentre con menos intentos.',
    icon: '<circle cx="36" cy="36" r="24" fill="#2f6bff"/><text x="36" y="46" font-size="28" font-weight="800" fill="#f1f6ff" stroke="none" text-anchor="middle">42</text>',
    start(ctx) {
      const root = ctx.root;
      function run() {
        root.innerHTML = ''; const secret = 1 + rnd(100); let tries = 0, lo = 1, hi = 100, over = false; ctx.setScore(0);
        const range = h('div', 'stat'), inp = h('input', 'txt'), go = h('button', 'btn', 'Probar'), msg = h('div', 'msg'), log = h('div', 'row');
        inp.type = 'number'; inp.inputMode = 'numeric'; inp.min = 1; inp.max = 100; inp.placeholder = '¿Cuál es?'; inp.style.width = '140px';
        const row = h('div', 'row'); row.append(inp, go); root.append(range, row, msg, log);
        const upd = () => { range.textContent = `Está entre ${lo} y ${hi}`; }; upd(); inp.focus();
        const play = () => {
          if (over) return; const n = parseInt(inp.value, 10); inp.value = '';
          if (!(n >= 1 && n <= 100)) { msg.textContent = 'Escribe un número del 1 al 100'; msg.className = 'msg bad'; return; }
          tries++; ctx.setScore(tries);
          if (n === secret) { over = true; msg.textContent = `¡Era el ${secret}! Lo lograste en ${tries} intentos.`; msg.className = 'msg ok'; ctx.record(tries); const b = h('button', 'btn', 'Otra vez'); b.onclick = run; root.appendChild(b); }
          else { if (n < secret) { lo = Math.max(lo, n + 1); msg.textContent = `${n}: es mayor ↑`; } else { hi = Math.min(hi, n - 1); msg.textContent = `${n}: es menor ↓`; } msg.className = 'msg'; upd(); inp.focus(); }
        };
        go.onclick = play; inp.onkeydown = (e) => { if (e.key === 'Enter') play(); };
      }
      run();
    }
  });
})();
