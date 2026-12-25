/* La cocina de Antonia: restaurante de cocina chilena */
(function () {
  const A = Antonia, { h, rnd, shuffle, pick } = A.util;
  const INK = '#0a1b4d';
  const KEY = 'antonia.cocina.v1';
  const TURNO = 90, MAXLV = 6;

  /* ---------- datos ---------- */
  const ING = {
    harina: '🌾', zapallo: '🎃', tomate: '🍅', cebolla: '🧅', cilantro: '🌿', limón: '🍋', sal: '🧂', aceite: '🫒',
    huesillo: '🍑', mote: '🥣', azúcar: '🍬', pan: '🥖', vienesa: '🌭', palta: '🥑', mayo: '🫙', carne: '🥩',
    huevo: '🥚', choclo: '🌽', pollo: '🍗', papa: '🥔', zanahoria: '🥕', porotos: '🫘', arroz: '🍚', leche: '🥛',
    canela: '🍂', manjar: '🍯', aceituna: '⚫', queso: '🧀', camarón: '🦐', mantequilla: '🧈', albahaca: '🍃', nuez: '🌰', pescado: '🐟'
  };
  const T = (say, n, icon) => ({ t: 'tap', say, n, icon });
  const I = (say, need, extra) => ({ t: 'ing', say, need, extra });
  const F = (say, zone) => ({ t: 'heat', say, zone });
  const DISHES = [
    { id: 'sopaipillas', name: 'Sopaipillas', lvl: 1, base: 12, desc: 'Masa de zapallo frita. Con pebre o bajo la lluvia, mejor.', steps: [I('Junta los ingredientes', ['harina', 'zapallo', 'sal'], ['tomate', 'limón', 'pollo']), T('Amasa la masa', 10, '🤲'), F('Fríe hasta que doren', .24)] },
    { id: 'ensalada', name: 'Ensalada chilena', lvl: 1, base: 10, desc: 'Tomate con cebolla y cilantro. La de todos los asados.', steps: [T('Pica el tomate y la cebolla', 12, '🔪'), I('Aliña la ensalada', ['tomate', 'cebolla', 'cilantro', 'aceite'], ['arroz', 'canela', 'leche'])] },
    { id: 'mote', name: 'Mote con huesillo', lvl: 1, base: 14, desc: 'El refresco de verano: durazno deshidratado y mote.', steps: [I('Prepara el vaso', ['mote', 'huesillo', 'azúcar'], ['pan', 'queso', 'carne']), T('Revuelve el jugo', 8, '🥄')] },
    { id: 'completo', name: 'Completo', lvl: 2, base: 20, desc: 'Pan, vienesa, tomate, palta y mayo. Un clásico.', steps: [I('Arma el pan', ['pan', 'vienesa', 'tomate', 'palta', 'mayo'], ['canela', 'nuez', 'arroz']), T('Pica el tomate y la palta', 10, '🔪'), F('Calienta la vienesa', .22)] },
    { id: 'empanada', name: 'Empanada de pino', lvl: 2, base: 24, desc: 'De pino, al horno, con su aceituna y su huevo.', steps: [I('Prepara el pino', ['harina', 'carne', 'cebolla', 'aceituna', 'huevo'], ['leche', 'canela', 'papa']), T('Pica la cebolla', 12, '🔪'), T('Arma y cierra las empanadas', 8, '👐'), F('Al horno', .2)] },
    { id: 'pan', name: 'Pan amasado', lvl: 3, base: 18, desc: 'Recién salido del horno, ¡con mantequilla!', steps: [I('Junta los ingredientes', ['harina', 'sal', 'mantequilla'], ['tomate', 'palta', 'carne']), T('Amasa con ganas', 16, '🤲'), F('Al horno', .2)] },
    { id: 'humita', name: 'Humitas', lvl: 3, base: 22, desc: 'Choclo molido con albahaca, envuelto en su hoja.', steps: [I('Prepara el relleno', ['choclo', 'cebolla', 'albahaca', 'mantequilla'], ['camarón', 'canela', 'huevo']), T('Muele el choclo', 14, '🌽'), F('Cuece las humitas', .2)] },
    { id: 'alfajor', name: 'Alfajores', lvl: 3, base: 20, desc: 'Dos galletas y mucho manjar.', steps: [I('Mezcla la masa', ['harina', 'mantequilla', 'huevo', 'azúcar'], ['carne', 'cebolla', 'pollo']), T('Estira la masa', 12, '🫓'), F('Hornea las galletas', .2), T('Rellena con manjar', 8, '🍯')] },
    { id: 'pastel', name: 'Pastel de choclo', lvl: 4, base: 36, desc: 'Pino, pollo y una cubierta de choclo gratinado.', steps: [I('Reúne los ingredientes', ['choclo', 'carne', 'cebolla', 'pollo', 'aceituna', 'huevo'], ['limón', 'canela', 'nuez', 'arroz']), T('Muele el choclo', 14, '🌽'), T('Prepara el pino', 12, '🔪'), F('Gratina al horno', .17)] },
    { id: 'cazuela', name: 'Cazuela', lvl: 4, base: 34, desc: 'Caldo de campo con choclo, zapallo y papa.', steps: [I('Elige para la olla', ['pollo', 'papa', 'zapallo', 'choclo', 'arroz'], ['canela', 'manjar', 'nuez', 'camarón']), T('Pica las verduras', 14, '🔪'), F('Hierve a fuego lento', .18)] },
    { id: 'charquican', name: 'Charquicán', lvl: 4, base: 30, desc: 'Guiso de verduras con carne. Con huevo frito, claro.', steps: [I('Junta los ingredientes', ['papa', 'zapallo', 'carne', 'cebolla', 'zanahoria'], ['manjar', 'canela', 'nuez']), T('Pica todo', 12, '🔪'), F('Sofríe', .18), T('Machaca las papas', 10, '🥔')] },
    { id: 'cevichepe', name: 'Ceviche peruano', lvl: 4, base: 38, desc: 'Pescado fresco en leche de tigre, con camote y choclo.', steps: [I('Elige los ingredientes', ['pescado', 'limón', 'cebolla', 'ají', 'camote'], ['canela', 'manjar', 'harina', 'leche']), T('Corta el pescado en cubos', 12, '🔪'), T('Exprime el limón y mezcla', 10, '🍋')] },
    { id: 'cevichecl', name: 'Ceviche chileno', lvl: 4, base: 34, desc: 'Reineta o merluza con limón, cebolla morada y cilantro.', steps: [I('Prepara el ceviche', ['pescado', 'limón', 'cebolla', 'cilantro', 'ají'], ['canela', 'azúcar', 'harina', 'leche']), T('Corta el pescado', 12, '🔪'), T('Deja que el limón lo cocine: revuelve', 10, '🥄')] },
    { id: 'porotos', name: 'Porotos granados', lvl: 5, base: 32, desc: 'Porotos frescos con choclo y albahaca.', steps: [I('Prepara la olla', ['porotos', 'choclo', 'zapallo', 'albahaca', 'cebolla'], ['canela', 'manjar', 'nuez', 'pescado']), T('Desgrana el choclo', 12, '🌽'), F('Cocina a fuego suave', .18)] },
    { id: 'arroz', name: 'Arroz con leche', lvl: 5, base: 26, desc: 'Cremoso y con canela.', steps: [I('Junta los ingredientes', ['arroz', 'leche', 'azúcar', 'canela'], ['carne', 'cebolla', 'tomate', 'palta']), F('Cocina a fuego bajo', .2), T('Revuelve sin parar', 14, '🥄')] },
    { id: 'leche', name: 'Leche asada', lvl: 5, base: 30, desc: 'Flan casero con su costra dorada.', steps: [I('Mezcla la crema', ['leche', 'huevo', 'azúcar', 'canela'], ['carne', 'palta', 'cebolla', 'papa']), T('Bate bien', 14, '🥄'), F('Al horno', .17)] },
    { id: 'calzones', name: 'Calzones rotos', lvl: 5, base: 28, desc: 'Masa frita con azúcar flor, para la tarde.', steps: [I('Prepara la masa', ['harina', 'huevo', 'azúcar', 'mantequilla'], ['carne', 'tomate', 'cebolla']), T('Amasa', 14, '🤲'), T('Corta y haz el nudo', 8, '✂️'), F('Fríe', .17)] },
    { id: 'milhojas', name: 'Torta mil hojas', lvl: 6, base: 46, desc: 'Capas finitas con manjar. La reina de los cumpleaños.', steps: [I('Reúne los ingredientes', ['harina', 'mantequilla', 'manjar', 'nuez', 'azúcar'], ['carne', 'cebolla', 'tomate', 'pollo']), T('Estira las hojas', 16, '🫓'), F('Hornea las hojas', .15), T('Arma las capas con manjar', 14, '🍯')] },
    { id: 'paila', name: 'Paila marina', lvl: 6, base: 60, desc: 'Un plato para la chef: caldo con mariscos y cariño.', steps: [I('Elige del mar', ['camarón', 'pescado', 'cebolla', 'cilantro', 'limón'], ['canela', 'manjar', 'nuez', 'azúcar']), T('Pica y prepara', 14, '🔪'), F('Hierve el caldo', .15), T('Sirve con cuidado', 8, '🥄')] }
  ];
  const DISH = {}; DISHES.forEach((d) => (DISH[d.id] = d));

  const MEJORAS = [
    { id: 'cuchillo', nom: 'Cuchillo afilado', ico: '🔪', info: 'Menos toques para picar y amasar', costos: [60, 140, 260] },
    { id: 'sarten', nom: 'Sartén buena', ico: '🍳', info: 'El punto de cocción es más ancho', costos: [60, 140, 260] },
    { id: 'horno', nom: 'Horno de leña', ico: '🔥', info: 'La cocción va más lenta y es más fácil', costos: [80, 160, 280] },
    { id: 'delantal', nom: 'Delantal nuevo', ico: '👕', info: 'Los clientes esperan más', costos: [50, 120, 220] },
    { id: 'decor', nom: 'Decoración', ico: '🪴', info: 'Más propinas', costos: [70, 150, 270] }
  ];

  const CLIENTES = [
    ['Don Lucho', 0], ['Doña Rosa', 1], ['Camila', 2], ['Pancho', 3], ['Javiera', 4], ['Tío Chelo', 5], ['Vicente', 6], ['Fran', 7], ['Tía Gloria', 8], ['Nacho', 9]
  ];
  const FRASES = {
    3: ['¡Buenísimo, chef!', '¡Bacán!', 'Está de rechupete', 'Mejor que el de mi abuela', '¡Qué rico, po!'],
    2: ['Rico, rico', 'Muy bien, gracias', 'Está bueno, sí'],
    1: ['Mmm… le faltó algo', 'Medio apurado, ¿no?', 'Se podía mejorar']
  };

  /* ---------- dibujos ---------- */
  const SKIN = ['#f4c9a0', '#e8b088', '#c98e63', '#f0bf98', '#d9a077', '#b97a52'];
  const HAIR = ['#2b1b14', '#5a3420', '#a9703f', '#d8d8d8', '#1c1c2e', '#7a2e1e'];
  const SHIRT = ['#2f6bff', '#9cc9ff', '#1b47c9', '#00a3b8', '#6d8bff', '#4a7bd6'];
  function avatar(seed, mood) {
    const sk = SKIN[seed % SKIN.length], hr = HAIR[(seed * 3 + 1) % HAIR.length], sh = SHIRT[(seed * 5 + 2) % SHIRT.length], st = seed % 5;
    let hair = '';
    if (st === 0) hair = `<path d="M16 26 Q16 11 30 11 Q44 11 44 26 Q40 18 30 18 Q20 18 16 26Z" fill="${hr}"/>`;
    else if (st === 1) hair = `<path d="M15 32 Q13 10 30 10 Q47 10 45 32 L41 32 Q42 18 30 17 Q18 18 19 32Z" fill="${hr}"/>`;
    else if (st === 2) hair = `<circle cx="30" cy="9" r="6" fill="${hr}"/><path d="M16 25 Q17 11 30 12 Q43 11 44 25 Q38 17 30 18 Q22 17 16 25Z" fill="${hr}"/>`;
    else if (st === 3) hair = `<path d="M17 22 Q20 14 30 14 Q40 14 43 22 Q36 17 30 18 Q24 17 17 22Z" fill="${hr}"/>`;
    else hair = `<path d="M15 28 Q14 10 30 10 Q46 10 45 28 Q43 16 30 16 Q17 16 15 28Z" fill="${hr}"/><path d="M15 26 Q12 38 17 44 L20 36Z" fill="${hr}"/>`;
    const gl = seed % 3 === 1 ? '<g fill="none" stroke="#0a1b4d" stroke-width="1.4"><circle cx="25" cy="27" r="4"/><circle cx="35" cy="27" r="4"/><path d="M29 27h2"/></g>' : '';
    const eyes = mood === 'love' ? '<path d="M23 27q2-3 4 0M33 27q2-3 4 0" fill="none" stroke="#0a1b4d" stroke-width="1.6" stroke-linecap="round"/>'
      : mood === 'bad' ? '<path d="M22 24l5 2M38 24l-5 2" stroke="#0a1b4d" stroke-width="1.6" stroke-linecap="round"/><circle cx="25" cy="28" r="1.6" fill="#0a1b4d"/><circle cx="35" cy="28" r="1.6" fill="#0a1b4d"/>'
      : '<circle cx="25" cy="27" r="1.7" fill="#0a1b4d"/><circle cx="35" cy="27" r="1.7" fill="#0a1b4d"/>';
    const mouth = mood === 'bad' ? '<path d="M26 36q4-3 8 0" fill="none" stroke="#0a1b4d" stroke-width="1.7" stroke-linecap="round"/>'
      : mood === 'love' ? '<path d="M25 33q5 6 10 0z" fill="#c2415a" stroke="#0a1b4d" stroke-width="1.4" stroke-linejoin="round"/>'
      : '<path d="M26 34q4 3 8 0" fill="none" stroke="#0a1b4d" stroke-width="1.7" stroke-linecap="round"/>';
    return `<svg class="av" viewBox="0 0 60 60" stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M7 60Q7 44 30 44Q53 44 53 60Z" fill="${sh}"/><rect x="26" y="36" width="8" height="10" rx="3" fill="${sk}"/><circle cx="30" cy="26" r="13" fill="${sk}"/>${hair}<g stroke="none">${eyes}</g>${gl}<g stroke="none" fill="none">${mouth}</g><circle cx="22" cy="33" r="2.4" fill="#ff8fa3" stroke="none" opacity=".45"/><circle cx="38" cy="33" r="2.4" fill="#ff8fa3" stroke="none" opacity=".45"/></svg>`;
  }
  const CHEF = `<svg class="av chef" viewBox="0 0 60 60" stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M7 60Q7 44 30 44Q53 44 53 60Z" fill="#fff"/><path d="M22 44l8 8 8-8" fill="#2f6bff"/><rect x="26" y="36" width="8" height="10" rx="3" fill="#f0bf98"/><circle cx="30" cy="28" r="12.5" fill="#f0bf98"/><path d="M17 27Q16 16 30 16Q44 16 43 27Q38 21 30 21Q22 21 17 27Z" fill="#3b2418"/><path d="M45 30Q51 40 44 47L41 37Z" fill="#3b2418"/><path d="M17 20Q13 9 22 8Q24 2 30 4Q36 2 38 8Q47 9 43 20Z" fill="#fff"/><path d="M17 20h26" stroke-width="2"/><circle cx="25" cy="29" r="1.7" fill="${INK}" stroke="none"/><circle cx="35" cy="29" r="1.7" fill="${INK}" stroke="none"/><path d="M26 35q4 3 8 0" fill="none" stroke-width="1.7" stroke-linecap="round"/><circle cx="22" cy="34" r="2.4" fill="#ff8fa3" stroke="none" opacity=".5"/><circle cx="38" cy="34" r="2.4" fill="#ff8fa3" stroke="none" opacity=".5"/></svg>`;

  const PLATO = (inner) => `<svg class="dish" viewBox="0 0 120 100" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="60" cy="86" rx="46" ry="7" fill="${INK}" opacity=".12" stroke="none"/><ellipse cx="60" cy="64" rx="50" ry="26" fill="#fff"/><ellipse cx="60" cy="63" rx="38" ry="18" fill="#eaf1ff" stroke-width="1.5"/>${inner}</svg>`;
  const DOTS = (pts, c, r) => pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${r || 1.6}" fill="${c}" stroke="none"/>`).join('');
  const ART = {
    sopaipillas: () => PLATO(`<ellipse cx="44" cy="62" rx="19" ry="12" fill="#f0a23a"/><ellipse cx="74" cy="58" rx="19" ry="12" fill="#e8942c"/><ellipse cx="60" cy="70" rx="19" ry="11" fill="#f4b04d"/>${DOTS([[40, 59], [50, 64], [70, 55], [80, 60], [56, 68], [66, 72]], '#b9650f')}`),
    ensalada: () => PLATO(`<ellipse cx="60" cy="62" rx="30" ry="14" fill="#b8e08a"/><circle cx="46" cy="58" r="8" fill="#e8483c"/><circle cx="62" cy="54" r="8" fill="#ef5a47"/><circle cx="74" cy="62" r="8" fill="#e8483c"/><path d="M44 66q8-8 16 0M62 68q8-8 16 0" stroke="#7c4fa6" stroke-width="2.4" fill="none"/>${DOTS([[52, 62], [66, 60], [56, 70], [48, 54], [72, 54]], '#3f9a46', 2.4)}`),
    mote: () => `<svg class="dish" viewBox="0 0 120 100" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="60" cy="90" rx="34" ry="5" fill="${INK}" opacity=".12" stroke="none"/><path d="M34 22h52l-6 62q-1 6-8 6H48q-7 0-8-6z" fill="#fff6e6"/><path d="M37 38h46l-4 46q-1 4-6 4H47q-5 0-6-4z" fill="#f3b25a" stroke="none"/><path d="M38 38h44" stroke-width="2"/><circle cx="52" cy="62" r="10" fill="#f58a4b"/><path d="M52 52q4 10 0 20" stroke-width="1.6"/>${DOTS([[66, 70], [72, 60], [62, 78], [74, 74], [58, 50], [68, 52]], '#e8d9b0', 3.2)}<path d="M34 22h52" stroke-width="3"/></svg>`,
    completo: () => PLATO(`<rect x="20" y="52" width="80" height="22" rx="11" fill="#e7b26b"/><rect x="24" y="42" width="72" height="14" rx="7" fill="#6fbf5f"/><circle cx="38" cy="45" r="5" fill="#e8483c"/><circle cx="58" cy="43" r="5" fill="#ef5a47"/><circle cx="80" cy="45" r="5" fill="#e8483c"/><path d="M26 49q6-6 12 0t12 0 12 0 12 0 12 0" stroke="#fff" stroke-width="3.2" fill="none"/>`),
    empanada: () => PLATO(`<path d="M20 70Q22 30 60 28Q98 30 100 70Z" fill="#e2a14b"/><path d="M26 66Q30 36 60 34" stroke="#f6c677" stroke-width="3" fill="none"/><path d="M24 70h72" stroke-dasharray="4 4" stroke-width="2.2"/><ellipse cx="64" cy="50" rx="6" ry="4" fill="#c97a2a" stroke="none" opacity=".6"/>${DOTS([[50, 56], [76, 58], [58, 44]], '#b86a1c', 2)}`),
    pan: () => PLATO(`<circle cx="44" cy="62" r="19" fill="#d89a4e"/><circle cx="76" cy="60" r="19" fill="#c98b40"/><path d="M34 54l20 10M34 64l20-10M66 52l20 10M66 62l20-10" stroke="#8a5a22" stroke-width="2" fill="none"/>`),
    humita: () => PLATO(`<path d="M26 66Q28 40 60 40Q92 40 94 66Q60 80 26 66Z" fill="#a8d884"/><path d="M34 62Q60 52 86 62" stroke="#6fa74a" stroke-width="2" fill="none"/><path d="M40 70Q60 60 80 70" stroke="#6fa74a" stroke-width="2" fill="none"/><ellipse cx="60" cy="48" rx="12" ry="6" fill="#f3d36a"/>${DOTS([[54, 48], [60, 46], [66, 49], [58, 51]], '#d9a92a')}`),
    alfajor: () => PLATO(`<circle cx="46" cy="64" r="18" fill="#e6b778"/><circle cx="46" cy="58" r="18" fill="#a8662b"/><circle cx="46" cy="52" r="18" fill="#ecc486"/><circle cx="78" cy="66" r="14" fill="#e6b778"/><circle cx="78" cy="61" r="14" fill="#a8662b"/><circle cx="78" cy="56" r="14" fill="#ecc486"/>${DOTS([[42, 48], [50, 50], [46, 54], [76, 52], [82, 56]], '#fff', 1.8)}`),
    pastel: () => PLATO(`<ellipse cx="60" cy="62" rx="40" ry="20" fill="#b0623a"/><ellipse cx="60" cy="60" rx="33" ry="15" fill="#f1c24a"/>${DOTS([[44, 58], [58, 52], [72, 60], [52, 66], [68, 54], [78, 62]], '#9a5a1e', 4)}<path d="M40 60q8-6 16 0M60 64q8-6 16 0" stroke="#d99a22" stroke-width="2" fill="none"/>`),
    cazuela: () => PLATO(`<path d="M22 56h76q-2 28-38 28T22 56z" fill="#fff" stroke="${INK}"/><ellipse cx="60" cy="56" rx="38" ry="12" fill="#e8b04a"/><rect x="44" y="46" width="22" height="10" rx="5" fill="#f4d34e" transform="rotate(-12 55 51)"/><circle cx="74" cy="56" r="7" fill="#f1dfae"/><rect x="38" y="56" width="12" height="9" rx="3" fill="#f59a3a"/>${DOTS([[56, 62], [66, 50], [48, 62]], '#4aa14a', 3)}<path d="M26 56q34 12 68 0" stroke="#2f6bff" stroke-width="3" fill="none"/>`),
    charquican: () => PLATO(`<ellipse cx="60" cy="60" rx="34" ry="16" fill="#b8793e"/>${DOTS([[44, 58], [58, 54], [72, 60], [52, 66], [66, 66]], '#e08a3a', 4)}${DOTS([[48, 62], [76, 56]], '#6aa84a', 3)}<ellipse cx="62" cy="52" rx="15" ry="8" fill="#fff"/><circle cx="62" cy="51" r="5" fill="#f5b72e" stroke-width="1.6"/>`),
    cevichepe: () => PLATO(`<ellipse cx="60" cy="62" rx="36" ry="16" fill="#f4f0d8"/><ellipse cx="60" cy="62" rx="30" ry="12" fill="#e9f3d2" stroke-width="1.6"/><rect x="40" y="52" width="11" height="9" rx="2" fill="#fffaf0" transform="rotate(-10 45 56)"/><rect x="56" y="50" width="11" height="9" rx="2" fill="#fff" transform="rotate(8 61 54)"/><rect x="70" y="58" width="11" height="9" rx="2" fill="#fffaf0"/><rect x="48" y="62" width="11" height="9" rx="2" fill="#fff" transform="rotate(-6 53 66)"/><path d="M42 58q8-8 16-2M60 66q8-6 14 0" stroke="#a24fb5" stroke-width="3" fill="none"/><circle cx="82" cy="54" r="7" fill="#f59a3a"/><circle cx="34" cy="64" r="5" fill="#f59a3a" stroke-width="1.8"/>${DOTS([[86, 66], [90, 60], [30, 56], [76, 70]], '#f3d36a', 3)}${DOTS([[52, 56], [68, 62]], '#4aa14a', 2.4)}<path d="M92 72q4-6 9-2q-4 6-9 2z" fill="#f4d34e" stroke-width="1.8"/>`),
    cevichecl: () => PLATO(`<ellipse cx="60" cy="62" rx="36" ry="16" fill="#eaf5e4"/><rect x="38" y="54" width="12" height="9" rx="2" fill="#fff" transform="rotate(-8 44 58)"/><rect x="54" y="50" width="12" height="9" rx="2" fill="#fffaf0" transform="rotate(10 60 54)"/><rect x="70" y="56" width="12" height="9" rx="2" fill="#fff"/><rect x="48" y="63" width="12" height="9" rx="2" fill="#fffaf0" transform="rotate(-4 54 67)"/><rect x="64" y="65" width="12" height="9" rx="2" fill="#fff" transform="rotate(6 70 69)"/><path d="M40 58q8-8 16-2M66 54q8-6 14 2M50 70q8-6 14 0" stroke="#a24fb5" stroke-width="3" fill="none"/>${DOTS([[46, 52], [60, 60], [74, 66], [38, 66], [84, 58]], '#3f9a46', 2.6)}<path d="M84 72q6-10 14-4q-2 10-14 4z" fill="#f4d34e" stroke-width="1.8"/>`),
    porotos: () => PLATO(`<path d="M22 56h76q-2 28-38 28T22 56z" fill="#fff"/><ellipse cx="60" cy="56" rx="38" ry="12" fill="#b4573d"/>${DOTS([[42, 56], [50, 60], [58, 54], [66, 60], [74, 55], [82, 58], [54, 64], [70, 64]], '#8a3a26', 4)}${DOTS([[46, 52], [62, 58], [78, 60]], '#f3d36a', 3)}<rect x="52" y="50" width="12" height="8" rx="3" fill="#f59a3a"/><path d="M26 56q34 12 68 0" stroke="#2f6bff" stroke-width="3" fill="none"/>`),
    arroz: () => PLATO(`<path d="M30 52h60q-2 28-30 28T30 52z" fill="#fff"/><ellipse cx="60" cy="52" rx="30" ry="10" fill="#fff4d6"/><ellipse cx="60" cy="52" rx="22" ry="6" fill="none" stroke="#a8662b" stroke-width="2" stroke-dasharray="2 4"/>${DOTS([[50, 51], [60, 49], [70, 52], [58, 54], [66, 54]], '#a8662b', 2)}<path d="M30 60q30 8 60 0" stroke="#2f6bff" stroke-width="3" fill="none"/>`),
    leche: () => PLATO(`<path d="M28 58l8-20h48l8 20z" fill="#f6dfa0"/><path d="M28 58h64v6q0 8-8 8H36q-8 0-8-8z" fill="#f1c97a"/><path d="M36 38h48l6 14H30z" fill="#b8742a"/>${DOTS([[44, 44], [60, 42], [76, 46], [54, 48]], '#8a5116', 3)}`),
    calzones: () => PLATO(`<path d="M24 66q10-22 22-8t0 8q-10-4-22 0z" fill="#e8a64a"/><path d="M52 56q12-22 24-8t-2 10q-10-4-22-2z" fill="#f0b254"/><path d="M60 72q10-14 24-6t0 8q-12-2-24-2z" fill="#e39a3c"/>${DOTS([[36, 58], [64, 50], [76, 68], [44, 64], [70, 58]], '#fff', 2.2)}`),
    milhojas: () => PLATO(`<rect x="28" y="36" width="64" height="9" rx="3" fill="#ecc486"/><rect x="28" y="45" width="64" height="7" fill="#a8662b"/><rect x="28" y="52" width="64" height="9" rx="1" fill="#ecc486"/><rect x="28" y="61" width="64" height="7" fill="#a8662b"/><rect x="28" y="68" width="64" height="9" rx="3" fill="#ecc486"/><path d="M28 36q32-10 64 0" fill="#fff" stroke-width="2"/>${DOTS([[40, 39], [56, 38], [74, 39], [48, 55], [70, 56]], '#fff', 1.6)}`),
    paila: () => PLATO(`<path d="M22 56h76q-2 28-38 28T22 56z" fill="#fff"/><ellipse cx="60" cy="56" rx="38" ry="12" fill="#f08a4b"/><path d="M42 54q6-10 12-2t-2 6" fill="#ff9bb0"/><path d="M62 52q7-10 13-2t-3 6" fill="#ff9bb0"/>${DOTS([[50, 62], [72, 62], [60, 58], [82, 56]], '#4aa14a', 3)}<path d="M84 46q4-8 9 0q4 8-9 14q-13-6-9-14q5-8 9 0z" fill="#e8483c" stroke-width="1.8" transform="translate(-8 -4) scale(.8)"/><path d="M26 56q34 12 68 0" stroke="#2f6bff" stroke-width="3" fill="none"/>`)
  };
  const art = (id) => (ART[id] || ART.sopaipillas)();
  A.cocinaArt = art;
  const estrellas = (n, total) => '★'.repeat(n) + '☆'.repeat((total || 3) - n);

  /* ---------- estilos ---------- */
  const CSS = `
  .ck{--o:cubic-bezier(.23,1,.32,1);--io:cubic-bezier(.77,0,.175,1);position:relative;width:min(100%,560px);margin:0 auto;border:3px solid ${INK};border-radius:20px;overflow:hidden;box-shadow:5px 5px 0 ${INK};background:#eaf1ff;color:${INK};font-family:'DM Sans',system-ui,sans-serif;-webkit-user-select:none;user-select:none;touch-action:manipulation}
  .ck *{box-sizing:border-box}
  .ck button{font:inherit;color:inherit;cursor:pointer;transition:transform 160ms var(--o),box-shadow 160ms var(--o),background-color 160ms var(--o),opacity 160ms var(--o)}
  .ck button:active:not(:disabled){transform:scale(.97)}
  .ck button:disabled{opacity:.45;cursor:default}
  .ck .azulejo{background-color:#1b47c9;background-image:linear-gradient(#ffffff1a 2px,transparent 2px),linear-gradient(90deg,#ffffff1a 2px,transparent 2px);background-size:36px 36px}
  .ck .pantalla{animation:ck-in 260ms var(--o) both}
  @keyframes ck-in{from{opacity:0;transform:translateY(10px)}}
  .ck .titulo{font-family:Fraunces,Georgia,serif;font-weight:800;letter-spacing:-.01em}
  /* inicio */
  .ck .portada{padding:26px 20px 22px;color:#f1f6ff;text-align:center;border-bottom:3px solid ${INK};position:relative}
  .ck .portada .chefbox{width:104px;height:104px;margin:0 auto 6px;background:#bfe0ff;border:3px solid ${INK};border-radius:50%;box-shadow:3px 3px 0 ${INK};overflow:hidden;display:grid;place-items:end center}
  .ck .portada .chefbox svg{width:92%;height:92%;margin-bottom:-2px}
  .ck .portada h2{font-size:1.7rem;line-height:1.1;margin:12px 0 4px}
  .ck .portada p{margin:0;opacity:.88;font-size:.95rem}
  .ck .vapor{position:absolute;left:50%;top:10px;width:90px;margin-left:-45px;height:30px;pointer-events:none}
  .ck .vapor i{position:absolute;bottom:0;width:12px;height:12px;border-radius:50%;background:#f1f6ff;opacity:0;animation:ck-vapor 3.2s var(--o) infinite}
  @keyframes ck-vapor{0%{opacity:0;transform:translateY(8px) scaleY(.6)}30%{opacity:.5}100%{opacity:0;transform:translateY(-22px) scaleY(1.2)}}
  .ck .cuerpo{padding:16px}
  .ck .fila{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:14px}
  .ck .pill{display:inline-flex;align-items:center;gap:6px;background:#fff;border:2px solid ${INK};border-radius:999px;padding:5px 13px;font-weight:800;font-size:.92rem;box-shadow:2px 2px 0 ${INK}}
  .ck .boton{display:block;width:100%;text-align:center;border:3px solid ${INK};border-radius:16px;padding:14px 18px;font-weight:800;font-size:1.05rem;background:#fff;box-shadow:4px 4px 0 ${INK};margin-bottom:12px}
  .ck .boton.grande{background:#2f6bff;color:#f1f6ff;font-size:1.2rem;padding:17px}
  .ck .boton small{display:block;font-weight:600;opacity:.8;font-size:.8rem;margin-top:2px}
  @media (hover:hover) and (pointer:fine){.ck .boton:hover:not(:disabled){transform:translate(-1px,-2px);box-shadow:5px 6px 0 ${INK}}}
  .ck .boton:active:not(:disabled){box-shadow:1px 1px 0 ${INK}}
  .ck .meta{height:12px;border:2px solid ${INK};border-radius:99px;background:#fff;overflow:hidden}
  .ck .meta b{display:block;height:100%;background:#2f6bff;transform-origin:left;transition:transform 400ms var(--o)}
  /* turno */
  .ck .hud{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#f1f6ff;border-bottom:3px solid ${INK}}
  .ck .hud .reloj{font-weight:800;font-variant-numeric:tabular-nums;min-width:48px}
  .ck .hud .grow{flex:1;min-width:0}
  .ck .hud small{display:flex;justify-content:space-between;font-weight:700;font-size:.74rem;margin-bottom:3px}
  .ck .pedidos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:12px 12px 10px;min-height:128px}
  .ck .ped{position:relative;background:#f1f6ff;border:2.5px solid ${INK};border-radius:14px;padding:6px 6px 8px;text-align:center;box-shadow:3px 3px 0 ${INK};animation:ck-llega 360ms var(--o) both;transition:transform 160ms var(--o),box-shadow 160ms var(--o),opacity 200ms var(--o)}
  @keyframes ck-llega{from{opacity:0;transform:translateY(14px) scale(.95)}}
  .ck .ped.sel{background:#fff;box-shadow:3px 3px 0 #2f6bff,0 0 0 3px #2f6bff;transform:translateY(-3px)}
  .ck .ped.fuera{opacity:0;transform:scale(.94) translateY(6px);pointer-events:none}
  .ck .ped .cara{width:46px;height:46px;margin:0 auto;display:block}
  .ck .ped .av{width:100%;height:100%;display:block}
  .ck .ped .nom{font-size:.7rem;font-weight:700;opacity:.7;line-height:1.1;margin-top:1px}
  .ck .ped .quiere{font-size:.78rem;font-weight:800;line-height:1.1;margin:2px 0 5px;min-height:1.7em;display:grid;place-items:center}
  .ck .ped .pac{height:7px;border:1.5px solid ${INK};border-radius:99px;background:#fff;overflow:hidden}
  .ck .ped .pac b{display:block;height:100%;background:#2f6bff;transform-origin:left;will-change:transform}
  .ck .ped.urge .pac b{background:#e8483c}
  .ck .ped.urge{animation:ck-llega 360ms var(--o) both,ck-urge 900ms ease-in-out 360ms infinite}
  @keyframes ck-urge{50%{transform:translateY(-2px)}}
  .ck .hueco{border:2.5px dashed #ffffff66;border-radius:14px;min-height:112px;display:grid;place-items:center;color:#ffffffaa;font-size:.8rem;font-weight:700}
  .ck .estacion{position:relative;background:#f1f6ff;border-top:3px solid ${INK};padding:14px 14px 18px;min-height:260px}
  .ck .est-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
  .ck .est-top h3{margin:0;font-size:1.1rem}
  .ck .pasos{display:flex;gap:5px}
  .ck .pasos i{width:22px;height:8px;border-radius:9px;border:1.5px solid ${INK};background:#fff;transition:background-color 200ms var(--o)}
  .ck .pasos i.ok{background:#2f6bff}
  .ck .pasos i.act{background:#9cc9ff}
  .ck .dice{font-weight:800;font-size:1.02rem;margin:2px 0 12px}
  .ck .ayuda{font-size:.82rem;opacity:.75;text-align:center;margin-top:10px}
  .ck .vacia-est{display:grid;place-items:center;text-align:center;min-height:180px;font-weight:700;opacity:.7;padding:20px}
  .ck .ingr{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}
  .ck .ing{border:2.5px solid ${INK};border-radius:14px;background:#fff;padding:7px 2px 6px;box-shadow:2px 2px 0 ${INK};text-align:center;font-size:.72rem;font-weight:700;line-height:1.15}
  .ck .ing em{display:block;font-style:normal;font-size:1.7rem;line-height:1.2}
  .ck .ing.ok{background:#bfe0ff;transform:scale(.94);box-shadow:none;pointer-events:none}
  .ck .ing.ok em{animation:ck-pop 300ms var(--o)}
  @keyframes ck-pop{40%{transform:scale(1.25)}}
  .ck .ing.mal{animation:ck-shake 300ms var(--o);background:#ffd4d0}
  @keyframes ck-shake{20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}
  .ck .lista{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:12px}
  .ck .chipi{border:2px solid ${INK};border-radius:99px;padding:3px 10px;font-size:.78rem;font-weight:800;background:#fff;transition:background-color 200ms var(--o)}
  .ck .chipi.ok{background:#bfe0ff;text-decoration:line-through;opacity:.6}
  .ck .toca{position:relative;display:grid;place-items:center;margin:6px auto 4px;width:176px;height:176px}
  .ck .toca svg.anillo{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
  .ck .toca circle{fill:none;stroke-width:9}
  .ck .toca .fondo{stroke:#d7e5ff}
  .ck .toca .prog{stroke:#2f6bff;stroke-linecap:round;transition:stroke-dashoffset 160ms var(--o)}
  .ck .toca button{position:relative;width:130px;height:130px;border-radius:50%;border:3px solid ${INK};background:#fff;box-shadow:4px 4px 0 ${INK};font-size:3.4rem;line-height:1;display:grid;place-items:center;touch-action:manipulation}
  .ck .toca button:active{box-shadow:1px 1px 0 ${INK}}
  .ck .chispa{position:absolute;left:50%;top:30%;font-size:1.2rem;pointer-events:none;animation:ck-chispa 700ms var(--o) forwards}
  @keyframes ck-chispa{to{opacity:0;transform:translate(var(--dx),-70px) scale(.8)}}
  .ck .pista{position:relative;height:38px;border:3px solid ${INK};border-radius:99px;background:#fff;overflow:hidden;margin:20px 0 16px}
  .ck .zona{position:absolute;top:0;bottom:0;background:#79d68a;border-left:2px solid ${INK};border-right:2px solid ${INK}}
  .ck .aguja{position:absolute;top:-2px;bottom:-2px;left:0;width:8px;border-radius:5px;background:${INK};will-change:transform}
  .ck .pista.bien{animation:ck-ok 400ms var(--o)}
  .ck .pista.mal{animation:ck-mal 400ms var(--o)}
  @keyframes ck-ok{0%{background:#79d68a}100%{background:#fff}}
  @keyframes ck-mal{0%{background:#ff9b92}100%{background:#fff}}
  .ck .ya{display:block;margin:0 auto;border:3px solid ${INK};border-radius:99px;background:#2f6bff;color:#f1f6ff;font-weight:800;font-size:1.2rem;padding:13px 40px;box-shadow:4px 4px 0 ${INK}}
  .ck .ya:active{box-shadow:1px 1px 0 ${INK}}
  .ck .flota{position:absolute;left:50%;top:44%;font-family:Fraunces,Georgia,serif;font-weight:800;font-size:1.5rem;color:#1b47c9;pointer-events:none;animation:ck-flota 1000ms var(--o) forwards;white-space:nowrap}
  @keyframes ck-flota{0%{opacity:0;transform:translate(-50%,10px) scale(.9)}20%{opacity:1}100%{opacity:0;transform:translate(-50%,-60px)}}
  .ck .servido{position:absolute;inset:0;background:#f1f6ff;display:grid;place-items:center;text-align:center;padding:14px;animation:ck-fade 220ms var(--o) both;z-index:3}
  @keyframes ck-fade{from{opacity:0}}
  .ck .servido .dish{width:190px;display:block;margin:0 auto;animation:ck-sirve 520ms cubic-bezier(.34,1.4,.64,1) both}
  @keyframes ck-sirve{from{opacity:0;transform:translateY(24px) scale(.88)}}
  .ck .servido .est{font-size:2rem;letter-spacing:4px;color:#2f6bff;text-shadow:1px 1px 0 ${INK};margin:2px 0}
  .ck .servido .est span{display:inline-block;animation:ck-estrella 420ms cubic-bezier(.34,1.4,.64,1) both}
  .ck .servido .est span:nth-child(2){animation-delay:90ms}
  .ck .servido .est span:nth-child(3){animation-delay:180ms}
  @keyframes ck-estrella{from{opacity:0;transform:scale(.6) rotate(-20deg)}}
  .ck .servido .est .no{color:#bcd0f5;text-shadow:none}
  .ck .servido .dicho{font-weight:700;margin:4px 0 2px}
  .ck .servido .pago{font-weight:800;font-size:1.15rem}
  /* mejoras y recetario */
  .ck .barra{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#f1f6ff;border-bottom:3px solid ${INK}}
  .ck .barra h3{margin:0;flex:1;font-size:1.15rem}
  .ck .volver{border:2px solid ${INK};background:#fff;border-radius:99px;padding:5px 14px;font-weight:800;box-shadow:2px 2px 0 ${INK}}
  .ck .mej{display:flex;align-items:center;gap:12px;background:#fff;border:2.5px solid ${INK};border-radius:14px;padding:10px 12px;box-shadow:3px 3px 0 ${INK};margin-bottom:12px}
  .ck .mej .ic{font-size:1.9rem;width:46px;height:46px;display:grid;place-items:center;background:#eaf1ff;border:2px solid ${INK};border-radius:12px}
  .ck .mej .tx{flex:1;min-width:0}
  .ck .mej b{display:block;font-size:.98rem}
  .ck .mej small{display:block;opacity:.75;font-size:.78rem;line-height:1.25}
  .ck .mej .pips{display:flex;gap:4px;margin-top:5px}
  .ck .mej .pips i{width:16px;height:8px;border-radius:9px;border:1.5px solid ${INK};background:#fff;transition:background-color 240ms var(--o)}
  .ck .mej .pips i.on{background:#2f6bff}
  .ck .mej button{border:2.5px solid ${INK};border-radius:12px;background:#2f6bff;color:#f1f6ff;font-weight:800;padding:8px 12px;box-shadow:2px 2px 0 ${INK};white-space:nowrap}
  .ck .mej button:disabled{background:#d7e5ff;color:${INK}}
  .ck .libro{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .ck .rec{background:#fff;border:2.5px solid ${INK};border-radius:14px;padding:6px 8px 9px;box-shadow:3px 3px 0 ${INK};text-align:center;position:relative}
  .ck .rec .dish{width:100%;max-width:130px;display:block;margin:0 auto}
  .ck .rec b{display:block;font-size:.9rem;line-height:1.15}
  .ck .rec .st{color:#2f6bff;font-size:.95rem;letter-spacing:2px;text-shadow:.5px .5px 0 ${INK}}
  .ck .rec small{display:block;font-size:.72rem;opacity:.75;line-height:1.25;margin-top:2px}
  .ck .rec.bloq{background:#d7e5ff}
  .ck .rec.bloq .dish{filter:grayscale(1) brightness(.75);opacity:.45}
  .ck .rec.bloq .cand{position:absolute;left:0;right:0;top:34%;font-weight:800}
  /* resultado */
  .ck .res{padding:22px 18px;text-align:center;color:#f1f6ff;border-bottom:3px solid ${INK};position:relative;overflow:hidden}
  .ck .res h2{margin:6px 0 4px;font-size:1.6rem}
  .ck .res .grande{font-family:Fraunces,Georgia,serif;font-size:2.6rem;font-weight:800;line-height:1}
  .ck .data{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:14px 0}
  .ck .data div{background:#fff;border:2px solid ${INK};border-radius:12px;padding:8px 4px;text-align:center;box-shadow:2px 2px 0 ${INK}}
  .ck .data b{display:block;font-size:1.35rem}
  .ck .data small{font-weight:700;opacity:.7;font-size:.72rem}
  .ck .nuevas{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:12px}
  .ck .nuevas span{background:#fff;border:2px solid ${INK};border-radius:12px;padding:4px 10px;font-weight:800;font-size:.85rem;box-shadow:2px 2px 0 ${INK};animation:ck-llega 400ms var(--o) both}
  .ck .conf{position:absolute;top:-12px;width:9px;height:14px;border-radius:2px;opacity:0;animation:ck-conf 1900ms var(--o) forwards}
  @keyframes ck-conf{0%{opacity:1;transform:translateY(0) rotate(0)}100%{opacity:0;transform:translate(var(--dx),300px) rotate(540deg)}}
  .ck .aviso{position:absolute;left:12px;right:12px;bottom:12px;background:${INK};color:#f1f6ff;padding:9px 12px;border-radius:12px;font-weight:700;font-size:.88rem;text-align:center;animation:ck-in 240ms var(--o) both;z-index:4}
  @media (prefers-reduced-motion:reduce){
    .ck .pantalla,.ck .ped,.ck .servido .dish,.ck .servido .est span,.ck .nuevas span,.ck .aviso{animation:ck-fade 200ms ease both}
    .ck .vapor i,.ck .ped.urge,.ck .conf,.ck .chispa{animation:none;display:none}
    .ck .ing.ok em,.ck .ing.mal{animation:none}
    .ck .flota{animation:ck-fade 600ms ease both}
    .ck button{transition:none}
  }`;

  /* ---------- juego ---------- */
  A.register({
    id: 'cocina', name: 'La cocina de Antonia', cat: 'Cocina', bg: '#bfe0ff',
    desc: 'Atiende un restaurante chileno: cocina, sirve y sube de nivel.',
    how: 'Toca un pedido para cocinarlo. Elige los ingredientes correctos, pica y amasa tocando, y para la cocción toca "¡Ya!" cuando la aguja esté en la zona verde. Cuanto mejor el plato y más rápido, más monedas. Con las monedas compras mejoras. Cada turno dura 90 segundos y tiene una meta.',
    icon: '<path d="M16 34q-8-2-8-11t10-9q2-7 12-7t12 7q10 0 10 9t-8 11z" fill="#f1f6ff"/><rect x="18" y="34" width="32" height="20" rx="3" fill="#2f6bff"/><path d="M26 34v20M34 34v20M42 34v20" fill="none" stroke-width="2"/>',
    start(ctx) {
      if (!document.getElementById('ck-css')) { const st = document.createElement('style'); st.id = 'ck-css'; st.textContent = CSS; document.head.appendChild(st); }
      const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      let S = { coins: 0, level: 1, up: { cuchillo: 0, sarten: 0, horno: 0, delantal: 0, decor: 0 }, book: {}, turnos: 0 };
      try { const g = JSON.parse(localStorage.getItem(KEY) || 'null'); if (g) S = Object.assign(S, g, { up: Object.assign(S.up, g.up || {}) }); } catch (e) {}
      const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

      const wrap = h('div', 'ck'); ctx.root.appendChild(wrap);
      let sh = null, sel = null, heatEl = null, tocaEl = null, mode = 'home', secShown = -1;

      const vapor = () => '<div class="vapor"><i style="left:12px;animation-delay:0s"></i><i style="left:42px;animation-delay:1s"></i><i style="left:70px;animation-delay:2s"></i></div>';
      const volver = (fn) => { const b = h('button', 'volver', '← Volver'); b.onclick = fn; return b; };
      const unlocked = () => DISHES.filter((d) => d.lvl <= S.level);

      /* ----- inicio ----- */
      function home() {
        mode = 'home'; sh = null; sel = null; heatEl = null; tocaEl = null;
        const meta = 40 + S.level * 25;
        wrap.innerHTML = '';
        const p = h('div', 'pantalla');
        p.innerHTML = `<div class="portada azulejo">${vapor()}<div class="chefbox">${CHEF}</div><h2 class="titulo">La cocina de ${A.nombre}</h2><p>Cocina chilena · Nivel ${S.level}${S.level >= MAXLV ? ' (el más alto)' : ''}</p></div>
        <div class="cuerpo"><div class="fila"><span class="pill">🪙 ${S.coins}</span><span class="pill">${unlocked().length} de ${DISHES.length} recetas</span><span class="pill">Turnos: ${S.turnos}</span></div></div>`;
        const cu = p.querySelector('.cuerpo');
        const b1 = h('button', 'boton grande', `Abrir el restaurante<small>Meta del turno: ${meta} monedas</small>`); b1.onclick = () => turno();
        const b2 = h('button', 'boton', 'Mejoras de la cocina'); b2.onclick = mejoras;
        const b3 = h('button', 'boton', 'Recetario'); b3.onclick = libro;
        cu.append(b1, b2, b3);
        wrap.appendChild(p);
      }

      /* ----- mejoras ----- */
      function mejoras() {
        mode = 'mejoras';
        wrap.innerHTML = '';
        const p = h('div', 'pantalla');
        const bar = h('div', 'barra'); bar.appendChild(volver(home)); bar.appendChild(h('h3', 'titulo', 'Mejoras')); const co = h('span', 'pill', '🪙 ' + S.coins); bar.appendChild(co);
        const cu = h('div', 'cuerpo');
        MEJORAS.forEach((m) => {
          const lv = S.up[m.id] || 0, max = lv >= 3, costo = m.costos[lv];
          const row = h('div', 'mej');
          row.innerHTML = `<div class="ic">${m.ico}</div><div class="tx"><b>${m.nom}</b><small>${m.info}</small><div class="pips">${[0, 1, 2].map((i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>`;
          const b = h('button', '', max ? 'Al máximo' : '🪙 ' + costo); b.disabled = max || S.coins < costo;
          b.onclick = () => { S.coins -= costo; S.up[m.id] = lv + 1; guardar(); ctx.beep(660, .1, 'sine', .06); mejoras(); };
          row.appendChild(b); cu.appendChild(row);
        });
        p.append(bar, cu); wrap.appendChild(p);
      }

      /* ----- recetario ----- */
      function libro() {
        mode = 'libro';
        wrap.innerHTML = '';
        const p = h('div', 'pantalla');
        const bar = h('div', 'barra'); bar.appendChild(volver(home)); bar.appendChild(h('h3', 'titulo', 'Recetario'));
        const cu = h('div', 'cuerpo'), g = h('div', 'libro');
        DISHES.forEach((d) => {
          const ok = d.lvl <= S.level, c = h('div', 'rec' + (ok ? '' : ' bloq'));
          c.innerHTML = art(d.id) + `<b>${ok ? d.name : '???'}</b>` + (ok ? `<div class="st">${estrellas(S.book[d.id] || 0)}</div><small>${d.desc}</small>` : `<div class="cand">Nivel ${d.lvl}</div><small>&nbsp;</small>`);
          g.appendChild(c);
        });
        cu.appendChild(g); p.append(bar, cu); wrap.appendChild(p);
      }

      /* ----- turno ----- */
      function turno() {
        mode = 'turno';
        const lv = S.level;
        sh = { t: TURNO, earned: 0, served: 0, lost: 0, goal: 40 + lv * 25, orders: [], spawn: .8, id: 0, over: false };
        sel = null;
        wrap.innerHTML = '';
        const p = h('div', 'pantalla');
        p.innerHTML = `<div class="azulejo"><div class="hud"><span class="reloj" id="ckT">1:30</span><div class="grow"><small><span>Meta del turno</span><span id="ckC">0 / ${sh.goal}</span></small><div class="meta"><b id="ckM" style="transform:scaleX(0)"></b></div></div></div><div class="pedidos" id="ckP"></div></div><div class="estacion" id="ckE"></div>`;
        wrap.appendChild(p);
        sh.pedidos = p.querySelector('#ckP'); sh.est = p.querySelector('#ckE');
        for (let i = 0; i < 3; i++) sh.pedidos.appendChild(h('div', 'hueco', '')); // marcadores
        secShown = -1; hud(); estacion();
      }
      function hud() {
        const m = Math.ceil(sh.t), t = wrap.querySelector('#ckT'); if (t && m !== secShown) { secShown = m; t.textContent = A.util.fmtTime(m); }
        const c = wrap.querySelector('#ckC'), b = wrap.querySelector('#ckM');
        if (c) c.textContent = sh.earned + ' / ' + sh.goal;
        if (b) b.style.transform = 'scaleX(' + Math.min(1, sh.earned / sh.goal) + ')';
      }

      const patMax = () => Math.max(24, 46 - S.level * 2) * (1 + .18 * S.up.delantal);
      function nuevoPedido() {
        const pool = unlocked(), peso = [];
        pool.forEach((d) => { for (let i = 0; i < (d.lvl === S.level ? 3 : 1); i++) peso.push(d); });
        const dish = pick(peso), cl = pick(CLIENTES), o = { id: ++sh.id, dish, cl, i: 0, errs: 0, pat: patMax(), patMax: patMax() };
        const card = h('div', 'ped');
        card.innerHTML = `<div class="cara">${avatar(cl[1], 'ok')}</div><div class="nom">${cl[0]}</div><div class="quiere">${dish.name}</div><div class="pac"><b></b></div>`;
        card.onclick = () => elegir(o);
        o.el = card; o.bar = card.querySelector('.pac b');
        const slot = [...sh.pedidos.children].find((c) => c.classList.contains('hueco'));
        if (slot) sh.pedidos.replaceChild(card, slot); else sh.pedidos.appendChild(card);
        sh.orders.push(o);
        if (!sel) elegir(o);
        ctx.beep(880, .07, 'sine', .04);
      }
      function quitar(o) {
        sh.orders = sh.orders.filter((x) => x !== o);
        o.el.classList.add('fuera');
        ctx.later(() => { if (o.el.parentNode) { const v = h('div', 'hueco', ''); o.el.parentNode.replaceChild(v, o.el); } }, reduce ? 0 : 210);
        if (sel === o) { sel = null; const n = sh.orders[0]; if (n) elegir(n); else estacion(); }
      }
      function elegir(o) {
        if (sh.over) return;
        sel = o; sh.orders.forEach((x) => x.el.classList.toggle('sel', x === o)); estacion();
      }

      /* ----- estación ----- */
      function estacion() {
        heatEl = null; tocaEl = null;
        const e = sh.est; e.innerHTML = '';
        if (!sel) { e.appendChild(h('div', 'vacia-est', 'Esperando clientes…<br>Cuando llegue un pedido, tócalo para empezar.')); return; }
        const o = sel, st = o.dish.steps[o.i];
        const top = h('div', 'est-top');
        top.innerHTML = `<h3 class="titulo">${o.dish.name}</h3><div class="pasos">${o.dish.steps.map((s, i) => `<i class="${i < o.i ? 'ok' : i === o.i ? 'act' : ''}"></i>`).join('')}</div>`;
        e.appendChild(top);
        e.appendChild(h('div', 'dice', st.say));
        if (st.t === 'ing') stepIng(e, o, st); else if (st.t === 'tap') stepTap(e, o, st); else stepHeat(e, o, st);
      }
      function sigue(o) {
        if (o.hecho || sh.over) return;
        o.i++;
        if (o.i >= o.dish.steps.length) servir(o); else if (sel === o) estacion();
      }
      function aviso(txt) {
        const a = h('div', 'aviso', txt); sh.est.appendChild(a); ctx.later(() => a.remove(), 1400);
      }

      function stepIng(e, o, st) {
        if (!o.opts || o.optsI !== o.i) { o.optsI = o.i; o.opts = shuffle(st.need.concat(shuffle(st.extra).slice(0, Math.max(2, 8 - st.need.length)))).slice(0, 8); o.got = {}; }
        const lista = h('div', 'lista'); st.need.forEach((n) => lista.appendChild(h('span', 'chipi' + (o.got[n] ? ' ok' : ''), n)));
        const g = h('div', 'ingr');
        o.opts.forEach((n) => {
          const b = h('button', 'ing' + (o.got[n] ? ' ok' : ''), `<em>${ING[n]}</em>${n}`);
          b.onclick = () => {
            if (st.need.includes(n)) {
              o.got[n] = 1; b.classList.add('ok'); ctx.beep(700 + Object.keys(o.got).length * 80, .08, 'sine', .05);
              [...lista.children].forEach((c) => { if (c.textContent === n) c.classList.add('ok'); });
              if (st.need.every((x) => o.got[x])) ctx.later(() => { if (sel === o && o.i === o.optsI) sigue(o); }, reduce ? 0 : 280);
            } else {
              o.errs += 1; b.classList.remove('mal'); void b.offsetWidth; b.classList.add('mal'); ctx.beep(180, .12, 'square', .04); aviso('Ese no va en este plato');
            }
          };
          g.appendChild(b);
        });
        e.append(lista, g, h('div', 'ayuda', 'Toca solo los ingredientes de la lista.'));
      }

      function stepTap(e, o, st) {
        const need = Math.max(4, Math.round(st.n * (1 - .13 * S.up.cuchillo)));
        if (o.tapI !== o.i) { o.tapI = o.i; o.taps = 0; }
        const C = 2 * Math.PI * 78;
        const box = h('div', 'toca');
        box.innerHTML = `<svg class="anillo" viewBox="0 0 176 176"><circle class="fondo" cx="88" cy="88" r="78"/><circle class="prog" cx="88" cy="88" r="78" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - o.taps / need)}"/></svg>`;
        const b = h('button', '', st.icon); b.setAttribute('aria-label', st.say);
        const prog = box.querySelector('.prog');
        const hit = () => {
          if (sel !== o || o.tapI !== o.i || o.taps >= need) return;
          o.taps++; prog.style.strokeDashoffset = C * (1 - Math.min(1, o.taps / need));
          ctx.beep(380 + o.taps * 14, .05, 'triangle', .04);
          if (!reduce) { const c = h('span', 'chispa', pick(['✨', '·', '✦'])); c.style.setProperty('--dx', (rnd(80) - 40) + 'px'); box.appendChild(c); ctx.later(() => c.remove(), 720); }
          if (o.taps >= need) { b.disabled = true; ctx.later(() => { if (sel === o) sigue(o); }, reduce ? 0 : 240); }
        };
        b.onpointerdown = (ev) => { ev.preventDefault(); hit(); };
        b.onclick = (ev) => { if (ev.detail === 0) hit(); };
        box.appendChild(b); tocaEl = b;
        e.append(box, h('div', 'ayuda', 'Toca el botón una y otra vez.'));
      }

      function stepHeat(e, o, st) {
        const w = Math.min(.5, st.zone * (1 + .22 * S.up.sarten)), c = .22 + Math.random() * .56;
        o.heat = { pos: 0, dir: 1, c, w, v: (.72 + S.level * .07) * (1 - .1 * S.up.horno), done: false };
        const pista = h('div', 'pista');
        pista.innerHTML = `<div class="zona" style="left:${(c - w / 2) * 100}%;width:${w * 100}%"></div><div class="aguja"></div>`;
        heatEl = { o, pista, aguja: pista.querySelector('.aguja'), ancho: 0 };
        const b = h('button', 'ya', '¡Ya!');
        const act = () => {
          const H = o.heat; if (H.done || sel !== o) return; H.done = true;
          const d = Math.abs(H.pos - H.c);
          let msg, ok;
          if (d <= H.w / 2) { ok = true; msg = '¡En su punto!'; ctx.beep(880, .14, 'sine', .06); }
          else if (d <= H.w / 2 + .1) { ok = true; o.errs += .5; msg = 'Casi, casi'; ctx.beep(520, .1, 'sine', .05); }
          else { ok = false; o.errs += 1; msg = H.pos > H.c ? '¡Se pasó!' : '¡Quedó crudo!'; ctx.beep(160, .2, 'sawtooth', .04); }
          pista.classList.add(ok ? 'bien' : 'mal'); flota(msg); b.disabled = true;
          ctx.later(() => { if (sel === o) sigue(o); }, reduce ? 200 : 650);
        };
        b.onpointerdown = (ev) => { ev.preventDefault(); act(); };
        b.onclick = (ev) => { if (ev.detail === 0) act(); };
        e.append(pista, b, h('div', 'ayuda', 'Toca cuando la aguja esté en la zona verde.'));
        ctx.later(() => { if (heatEl) heatEl.ancho = pista.clientWidth - 8; }, 0);
      }
      function flota(txt) {
        const f = h('div', 'flota', txt); sh.est.appendChild(f); ctx.later(() => f.remove(), 1050);
      }

      function servir(o) {
        if (o.hecho) return;
        const stars = o.errs < 1 ? 3 : o.errs < 2 ? 2 : 1, frac = Math.max(0, o.pat / o.patMax);
        const base = Math.round(o.dish.base * stars / 3), propina = Math.round(o.dish.base * .5 * frac * (1 + .25 * S.up.decor));
        const pago = Math.max(1, base + propina);
        sh.earned += pago; sh.served++; S.coins += pago;
        if ((S.book[o.dish.id] || 0) < stars) S.book[o.dish.id] = stars;
        guardar(); hud();
        const mood = stars === 3 ? 'love' : stars === 2 ? 'ok' : 'bad';
        const cara = o.el.querySelector('.cara'); if (cara) cara.innerHTML = avatar(o.cl[1], mood);
        ctx.beep(stars === 3 ? 988 : 660, .2, 'sine', .07);
        const v = h('div', 'servido');
        v.innerHTML = `${art(o.dish.id)}<div class="est">${[0, 1, 2].map((i) => `<span class="${i < stars ? '' : 'no'}">★</span>`).join('')}</div><div class="dicho">${o.cl[0]}: «${pick(FRASES[stars])}»</div><div class="pago">+${pago} 🪙${propina ? ` <small>(propina ${propina})</small>` : ''}</div>`;
        sh.est.appendChild(v);
        o.hecho = true; heatEl = null;
        const fin = () => { v.remove(); quitar(o); if (!sel && !sh.orders.length) estacion(); };
        sel = o; // mantiene el panel hasta que cierre
        ctx.later(() => { sel = null; fin(); if (!sel) { const n = sh.orders[0]; if (n) elegir(n); else estacion(); } }, reduce ? 900 : 1500);
      }

      function perdido(o) {
        sh.lost++; o.el.querySelector('.cara').innerHTML = avatar(o.cl[1], 'bad'); ctx.beep(150, .25, 'sawtooth', .04);
        const eraSel = sel === o; quitar(o); if (eraSel) { sel = null; const n = sh.orders[0]; if (n) elegir(n); else estacion(); }
        if (sh.est) aviso(o.cl[0] + ' se fue sin comer');
      }

      /* ----- resultado ----- */
      function terminar() {
        sh.over = true; mode = 'fin';
        const gano = sh.earned >= sh.goal, antes = S.level;
        S.turnos++; if (gano && S.level < MAXLV) S.level++;
        guardar(); ctx.record(sh.earned); ctx.setScore(sh.earned);
        const nuevas = DISHES.filter((d) => d.lvl > antes && d.lvl <= S.level);
        wrap.innerHTML = '';
        const p = h('div', 'pantalla');
        const sube = gano && S.level > antes;
        p.innerHTML = `<div class="res azulejo"><div class="titulo">${gano ? '¡Turno ganado!' : 'Turno terminado'}</div><div class="grande">${sh.earned} 🪙</div><div>${gano ? (sube ? '¡Subiste al nivel ' + S.level + '!' : 'Llegaste a la meta') : 'La meta era ' + sh.goal + ' monedas. ¡Otra vez, chef!'}</div></div>
        <div class="cuerpo"><div class="data"><div><b>${sh.served}</b><small>servidos</small></div><div><b>${sh.lost}</b><small>se fueron</small></div><div><b>${S.coins}</b><small>monedas</small></div></div></div>`;
        const res = p.querySelector('.res'), cu = p.querySelector('.cuerpo');
        if (sube && !reduce) for (let i = 0; i < 26; i++) { const c = h('i', 'conf'); c.style.left = rnd(100) + '%'; c.style.background = pick(['#2f6bff', '#9cc9ff', '#f1f6ff', '#00c2d6', '#ffffff']); c.style.setProperty('--dx', (rnd(120) - 60) + 'px'); c.style.animationDelay = rnd(500) + 'ms'; res.appendChild(c); }
        if (nuevas.length) { const n = h('div', 'nuevas'); nuevas.forEach((d, i) => { const s = h('span', '', '🆕 ' + d.name); s.style.animationDelay = (200 + i * 90) + 'ms'; n.appendChild(s); }); cu.insertBefore(n, cu.firstChild); }
        const b1 = h('button', 'boton grande', gano && S.level < MAXLV + 0 ? 'Siguiente turno' : 'Jugar otro turno'); b1.onclick = turno;
        const b2 = h('button', 'boton', 'Mejoras de la cocina'); b2.onclick = mejoras;
        const b3 = h('button', 'boton', 'Volver al inicio'); b3.onclick = home;
        cu.append(b1, b2, b3); wrap.appendChild(p);
        ctx.beep(gano ? 880 : 330, .3, 'sine', .06);
      }

      /* ----- bucle ----- */
      ctx.loop((dt) => {
        if (mode !== 'turno' || !sh || sh.over) return;
        sh.t -= dt; hud();
        sh.spawn -= dt;
        if (sh.spawn <= 0 && sh.t > 8 && sh.orders.filter((o) => !o.hecho).length < 3) { nuevoPedido(); sh.spawn = Math.max(5.5, 10 - S.level * .8) + Math.random() * 2; }
        sh.orders.slice().forEach((o) => {
          if (o.hecho) return;
          o.pat -= dt;
          o.bar.style.transform = 'scaleX(' + Math.max(0, o.pat / o.patMax) + ')';
          o.el.classList.toggle('urge', o.pat / o.patMax < .28);
          if (o.pat <= 0) perdido(o);
        });
        if (heatEl && sel === heatEl.o && !heatEl.o.heat.done) {
          const H = heatEl.o.heat; H.pos += H.dir * H.v * dt;
          if (H.pos >= 1) { H.pos = 1; H.dir = -1; } else if (H.pos <= 0) { H.pos = 0; H.dir = 1; }
          if (!heatEl.ancho) heatEl.ancho = heatEl.pista.clientWidth - 8;
          heatEl.aguja.style.transform = 'translateX(' + (H.pos * heatEl.ancho) + 'px)';
        }
        if (sh.t <= 0) terminar();
      });

      home();
    }
  });
})();
