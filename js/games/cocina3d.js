/* Cocina 3D de Antonia: una cocina chilena en 3D, con personaje */
(function () {
  const A = Antonia, { h, rnd, pick } = A.util;
  const KEY = 'antonia.cocina3d.v1';
  const TURNO = 150, MAXLV = 8;
  const durTurno = (lv) => TURNO + (lv - 1) * 12;
  const metaTurno = (lv) => 36 + lv * 26;

  /* ---------- datos ---------- */
  const EMO = { tomate: '🍅', cebolla: '🧅', palta: '🥑', limon: '🍋', pescado: '🐟', carne: '🥩', zapallo: '🎃', harina: '🌾', pan: '🥖', vienesa: '🌭', mote: '🥣', huesillo: '🍑',
    papa: '🥔', choclo: '🌽', porotos: '🫘', queso: '🧀', huevo: '🥚', leche: '🥛', manjar: '🍯', bistec: '🍖', chorizo: '🥓', jamon: '🐖', machas: '🦪', cilantro: '🌿' };
  const NOM = { tomate: 'Tomate', cebolla: 'Cebolla', palta: 'Palta', limon: 'Limón', pescado: 'Pescado', carne: 'Carne molida', zapallo: 'Zapallo', harina: 'Harina', pan: 'Pan', vienesa: 'Vienesa', mote: 'Mote', huesillo: 'Huesillo',
    papa: 'Papa', choclo: 'Choclo', porotos: 'Porotos', queso: 'Queso', huevo: 'Huevo', leche: 'Leche', manjar: 'Manjar', bistec: 'Bistec', chorizo: 'Chorizo', jamon: 'Jamón', machas: 'Machas', cilantro: 'Cilantro' };
  /* 16 cajas al frente y 4 a cada lado */
  const CAJAS_FRENTE = ['tomate', 'cebolla', 'palta', 'limon', 'cilantro', 'papa', 'choclo', 'zapallo', 'carne', 'bistec', 'pescado', 'machas', 'porotos', 'queso', 'huevo', 'leche'];
  const CAJAS_IZQ = ['pan', 'harina', 'manjar', 'mote'];
  const CAJAS_DER = ['vienesa', 'chorizo', 'jamon', 'huesillo'];
  const CHOP = ['tomate', 'cebolla', 'palta', 'zapallo', 'carne', 'pescado', 'limon', 'papa', 'choclo', 'queso', 'cilantro'];
  const COOK_ING = { vienesa: 'stove', bistec: 'stove', chorizo: 'stove' };
  const R = (id, name, lvl, price, req, cook, emo) => ({ id, name, lvl, price, req, cook, emo });
  const RECS = [
    R('ensalada', 'Ensalada chilena', 1, 14, [['tomate', 'chopped'], ['cebolla', 'chopped']], null, '🥗'),
    R('mote', 'Mote con huesillo', 1, 14, [['mote', 'raw'], ['huesillo', 'raw']], null, '🍑'),
    R('alfajor', 'Alfajor', 1, 16, [['harina', 'raw'], ['manjar', 'raw']], null, '🍪'),
    R('completo', 'Completo', 2, 24, [['pan', 'raw'], ['vienesa', 'cooked'], ['palta', 'chopped']], null, '🌭'),
    R('choripan', 'Choripán', 2, 22, [['pan', 'raw'], ['chorizo', 'cooked']], null, '🥖'),
    R('pebre', 'Pan con pebre', 2, 28, [['pan', 'raw'], ['tomate', 'chopped'], ['cebolla', 'chopped'], ['cilantro', 'chopped']], null, '🍅'),
    R('empqueso', 'Empanada de queso', 2, 26, [['queso', 'chopped'], ['harina', 'raw']], 'oven', '🧀'),
    R('sopaipillas', 'Sopaipillas', 3, 22, [['zapallo', 'chopped'], ['harina', 'raw']], 'stove', '🫓'),
    R('calzones', 'Calzones rotos', 3, 24, [['harina', 'raw'], ['huevo', 'raw']], 'stove', '🥨'),
    R('leche', 'Leche asada', 3, 26, [['leche', 'raw'], ['huevo', 'raw']], 'oven', '🍮'),
    R('jarpa', 'Barros Jarpa', 3, 32, [['pan', 'raw'], ['jamon', 'raw'], ['queso', 'chopped']], 'oven', '🧀'),
    R('luco', 'Barros Luco', 3, 34, [['pan', 'raw'], ['bistec', 'cooked'], ['queso', 'chopped']], null, '🍔'),
    R('italiano', 'Churrasco italiano', 3, 40, [['pan', 'raw'], ['bistec', 'cooked'], ['palta', 'chopped'], ['tomate', 'chopped']], null, '🥙'),
    R('empanada', 'Empanada de pino', 4, 30, [['carne', 'chopped'], ['cebolla', 'chopped'], ['harina', 'raw']], 'oven', '🥟'),
    R('ceviche', 'Ceviche', 4, 34, [['pescado', 'chopped'], ['limon', 'chopped'], ['cebolla', 'chopped']], null, '🐟'),
    R('humitas', 'Humitas', 4, 36, [['choclo', 'chopped'], ['choclo', 'chopped'], ['cebolla', 'chopped']], 'stove', '🫔'),
    R('papas', 'Pastel de papas', 4, 38, [['carne', 'chopped'], ['papa', 'chopped'], ['cebolla', 'chopped']], 'oven', '🥧'),
    R('charquican', 'Charquicán', 4, 46, [['carne', 'chopped'], ['papa', 'chopped'], ['zapallo', 'chopped'], ['huevo', 'raw']], 'stove', '🍳'),
    R('pchoclo', 'Pastel de choclo', 5, 50, [['carne', 'chopped'], ['cebolla', 'chopped'], ['choclo', 'chopped'], ['huevo', 'raw']], 'oven', '🌽'),
    R('cazuela', 'Cazuela', 5, 52, [['carne', 'chopped'], ['papa', 'chopped'], ['zapallo', 'chopped'], ['choclo', 'chopped']], 'stove', '🍲'),
    R('porotos', 'Porotos granados', 5, 48, [['porotos', 'raw'], ['choclo', 'chopped'], ['zapallo', 'chopped'], ['cebolla', 'chopped']], 'stove', '🫘'),
    R('machas', 'Machas a la parmesana', 6, 42, [['machas', 'raw'], ['queso', 'chopped']], 'oven', '🦪'),
    R('caldillo', 'Caldillo de congrio', 6, 52, [['pescado', 'chopped'], ['papa', 'chopped'], ['cebolla', 'chopped'], ['cilantro', 'chopped']], 'stove', '🐟'),
    R('paila', 'Paila marina', 6, 54, [['machas', 'raw'], ['pescado', 'chopped'], ['cebolla', 'chopped'], ['cilantro', 'chopped']], 'stove', '🦐'),
    R('pantrucas', 'Pantrucas', 6, 50, [['harina', 'raw'], ['carne', 'chopped'], ['papa', 'chopped'], ['zapallo', 'chopped']], 'stove', '🍜'),
    R('curanto', 'Curanto en olla', 7, 64, [['machas', 'raw'], ['papa', 'chopped'], ['chorizo', 'cooked'], ['carne', 'chopped']], 'stove', '🥘'),
    R('asado', 'Asado con ensalada', 8, 62, [['bistec', 'cooked'], ['chorizo', 'cooked'], ['vienesa', 'cooked'], ['tomate', 'chopped']], null, '🔥')
  ];
  RECS.forEach((r) => { r.time = Math.round((34 + 8 * r.req.length + (r.cook ? 7 : 0))); });
  const REC = {}; RECS.forEach((r) => (REC[r.id] = r));
  const ESTADO = { chopped: 'picado', cooked: 'cocido', burnt: 'quemado', rawdish: 'crudo', ready: 'listo', raw: '' };
  const CLIENTES = ['Don Lucho', 'Doña Rosa', 'Camila', 'Pancho', 'Javiera', 'Tío Chelo', 'Vicente', 'Fran', 'Tía Gloria', 'Nacho'];
  const SKIN = [0xf4c9a0, 0xe8b088, 0xc98e63, 0xf0bf98, 0xd9a077, 0xb97a52];
  const HAIRC = [0x2b1b14, 0x5a3420, 0xa9703f, 0xd8d8d8, 0x1c1c2e, 0x7a2e1e];
  const SHIRTC = [0x2f6bff, 0x9cc9ff, 0x1b47c9, 0x00a3b8, 0x6d8bff, 0x4a7bd6, 0xf1f6ff, 0x7aa5e8];

  const CSS = `
  .c3{--o:cubic-bezier(.23,1,.32,1);position:relative;width:min(100%,640px);height:min(78vh,720px);min-height:420px;margin:0 auto;border:3px solid #0a1b4d;border-radius:20px;overflow:hidden;box-shadow:5px 5px 0 #0a1b4d;background:#bcd6ff;color:#0a1b4d;font-family:'DM Sans',system-ui,sans-serif;touch-action:none;-webkit-user-select:none;user-select:none}
  .c3 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  .c3 *{box-sizing:border-box}
  .c3 button{font:inherit;color:inherit;cursor:pointer;transition:transform 160ms var(--o),box-shadow 160ms var(--o),opacity 160ms var(--o),background-color 160ms var(--o)}
  .c3 button:active:not(:disabled){transform:scale(.96)}
  .c3 .top{position:absolute;left:10px;right:10px;top:10px;display:flex;gap:8px;align-items:center;pointer-events:none}
  .c3 .pill{display:inline-flex;align-items:center;gap:6px;background:#f1f6ff;border:2.5px solid #0a1b4d;border-radius:999px;padding:5px 12px;font-weight:800;font-size:.9rem;box-shadow:2px 2px 0 #0a1b4d;font-variant-numeric:tabular-nums;white-space:nowrap}
  .c3 .meta{flex:1;min-width:0;background:#f1f6ff;border:2.5px solid #0a1b4d;border-radius:14px;padding:4px 10px 6px;box-shadow:2px 2px 0 #0a1b4d}
  .c3 .meta small{display:flex;justify-content:space-between;font-weight:800;font-size:.7rem;margin-bottom:3px}
  .c3 .meta .prog{height:9px;border:2px solid #0a1b4d;border-radius:9px;background:#fff;overflow:hidden}
  .c3 .meta .prog b{display:block;height:100%;background:#2f6bff;transform-origin:left;transition:transform 300ms var(--o)}
  .c3 .btn-p{pointer-events:auto;width:40px;height:40px;border-radius:50%;border:2.5px solid #0a1b4d;background:#f1f6ff;box-shadow:2px 2px 0 #0a1b4d;font-weight:800;display:grid;place-items:center;font-size:1rem}
  .c3 .ords{position:absolute;left:10px;right:10px;top:62px;display:flex;gap:7px;pointer-events:none}
  .c3 .oc{flex:1 1 0;max-width:25%;min-width:0;background:#f1f6ff;border:2.5px solid #0a1b4d;border-radius:12px;padding:3px 4px 5px;text-align:center;box-shadow:2px 2px 0 #0a1b4d;animation:c3in 340ms var(--o) both;transition:opacity 220ms var(--o),transform 220ms var(--o)}
  .c3 .oc.fuera{opacity:0;transform:translateY(-6px) scale(.94)}
  .c3 .oc .dish{width:100%;max-width:44px;display:block;margin:-3px auto -5px}
  .c3 .oc b{display:block;font-size:.66rem;line-height:1.05;margin:0 0 2px}
  .c3 .oc .ing{display:flex;justify-content:center;gap:2px;font-size:.8rem;line-height:1;margin-bottom:3px;flex-wrap:wrap}
  .c3 .oc .ing i{font-style:normal;position:relative}
  .c3 .oc .ing i s{position:absolute;right:-3px;bottom:-4px;font-size:.5rem;text-decoration:none}
  .c3 .oc .pac{height:6px;border:1.5px solid #0a1b4d;border-radius:9px;background:#fff;overflow:hidden}
  .c3 .oc .pac b{display:block;height:100%;margin:0;background:#2f6bff;transform-origin:left}
  .c3 .oc.urge .pac b{background:#e8483c}
  .c3 .oc.urge{animation:c3in 340ms var(--o) both,c3urge 900ms ease-in-out 340ms infinite}
  @keyframes c3in{from{opacity:0;transform:translateY(-10px) scale(.95)}}
  @keyframes c3urge{50%{transform:translateY(-2px)}}
  .c3 .llevo{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:#f1f6ff;border:2.5px solid #0a1b4d;border-radius:999px;padding:6px 16px;font-weight:800;box-shadow:2px 2px 0 #0a1b4d;display:flex;gap:8px;align-items:center;pointer-events:none;transition:opacity 200ms var(--o),transform 200ms var(--o);font-size:.95rem}
  .c3 .llevo.vacio{opacity:.0;transform:translateX(-50%) translateY(8px)}
  .c3 .llevo em{font-style:normal;font-size:1.4rem;line-height:1}
  .c3 .joy{position:absolute;left:0;bottom:0;width:58%;height:55%;touch-action:none}
  .c3 .joy .base{position:absolute;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;border:3px solid #0a1b4d;background:#f1f6ffaa;opacity:0;transition:opacity 160ms var(--o);pointer-events:none}
  .c3 .joy .knob{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:#2f6bff;border:3px solid #0a1b4d}
  .c3 .joy.on .base{opacity:1}
  .c3 .joy .hint{position:absolute;left:20px;bottom:20px;width:88px;height:88px;border-radius:50%;border:3px dashed #0a1b4d55;display:grid;place-items:center;font-size:1.5rem;opacity:.7;pointer-events:none;transition:opacity 200ms var(--o)}
  .c3 .joy.on .hint{opacity:0}
  .c3 .act{position:absolute;right:18px;bottom:18px;width:92px;height:92px;border-radius:50%;border:3px solid #0a1b4d;background:#2f6bff;color:#f1f6ff;box-shadow:4px 4px 0 #0a1b4d;font-size:2.3rem;display:grid;place-items:center;touch-action:none}
  .c3 .act:active{box-shadow:1px 1px 0 #0a1b4d}
  .c3 .act small{position:absolute;bottom:-20px;font-size:.7rem;font-weight:800;color:#0a1b4d;left:0;right:0;text-align:center}
  .c3 .toast{position:absolute;left:50%;top:48%;transform:translateX(-50%);background:#0a1b4d;color:#f1f6ff;border-radius:12px;padding:8px 14px;font-weight:700;font-size:.88rem;pointer-events:none;animation:c3t 1500ms var(--o) forwards;white-space:nowrap;z-index:5}
  @keyframes c3t{0%{opacity:0;transform:translate(-50%,8px)}12%{opacity:1;transform:translate(-50%,0)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-10px)}}
  .c3 .ov{position:absolute;inset:0;background:#0a1b4dcc;display:grid;place-items:center;padding:14px;z-index:6;animation:c3f 240ms var(--o) both;overflow:auto}
  @keyframes c3f{from{opacity:0}}
  .c3 .tarj{width:min(100%,420px);background:#f1f6ff;border:3px solid #0a1b4d;border-radius:18px;box-shadow:4px 4px 0 #0a1b4d;padding:18px 16px;text-align:center;animation:c3up 320ms var(--o) both}
  @keyframes c3up{from{opacity:0;transform:translateY(14px) scale(.97)}}
  .c3 .tarj h2{margin:0 0 4px;font-family:Fraunces,Georgia,serif;font-size:1.5rem;line-height:1.1}
  .c3 .tarj p{margin:4px 0 10px;font-size:.92rem}
  .c3 .pasos{text-align:left;margin:10px 0 14px;display:grid;gap:8px}
  .c3 .pasos div{display:flex;gap:10px;align-items:center;font-size:.9rem;font-weight:600;line-height:1.25}
  .c3 .pasos span{flex:none;width:34px;height:34px;border-radius:10px;border:2px solid #0a1b4d;background:#bfe0ff;display:grid;place-items:center;font-size:1.2rem}
  .c3 .rl{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 14px}
  .c3 .rl div{background:#fff;border:2px solid #0a1b4d;border-radius:12px;padding:2px 4px 6px;font-weight:800;font-size:.76rem;line-height:1.1}
  .c3 .rl .dish{width:100%;max-width:90px;display:block;margin:0 auto}
  .c3 .rl small{display:block;font-weight:700;font-size:.9rem;margin-top:2px}
  .c3 .go{display:block;width:100%;border:3px solid #0a1b4d;border-radius:14px;background:#2f6bff;color:#f1f6ff;font-weight:800;font-size:1.1rem;padding:13px;box-shadow:3px 3px 0 #0a1b4d;margin-top:8px}
  .c3 .go.alt{background:#fff;color:#0a1b4d}
  .c3 .go:active{box-shadow:1px 1px 0 #0a1b4d}
  .c3 .data{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:12px 0}
  .c3 .data div{background:#fff;border:2px solid #0a1b4d;border-radius:12px;padding:7px 2px;box-shadow:2px 2px 0 #0a1b4d}
  .c3 .data b{display:block;font-size:1.3rem}
  .c3 .data small{font-weight:700;opacity:.7;font-size:.7rem}
  .c3 .cuenta{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;z-index:5}
  .c3 .cuenta b{font-family:Fraunces,Georgia,serif;font-size:7rem;color:#f1f6ff;-webkit-text-stroke:4px #0a1b4d;paint-order:stroke fill;animation:c3c 900ms var(--o) both}
  @keyframes c3c{from{opacity:0;transform:scale(1.6)}30%{opacity:1}to{opacity:0;transform:scale(.9)}}
  .c3 .cargando{position:absolute;inset:0;display:grid;place-items:center;font-weight:800;text-align:center;padding:20px}

  .c3 .ov{place-items:start center}
  .c3 .ov>.tarj{margin:auto}
  .c3 .tarj.grande{width:min(100%,600px)}
  .c3 .tarj .peq{font-weight:800;font-size:.78rem;margin:8px 0 4px;opacity:.7;text-transform:none}
  .c3 .tarj .fila{display:flex;gap:8px;justify-content:center;margin-top:12px}
  .c3 .tarj .fila .go{margin-top:0;flex:1 1 0}
  .c3 .tarj .go.sec{background:#f1f6ff;color:#0a1b4d}
  .c3 .oc img.dish,.c3 .oc .dish.emo{width:46px;height:46px;max-width:none;margin:-4px auto -6px;display:block;object-fit:contain;font-size:1.9rem;line-height:46px}
  .c3 .rl img.dish,.c3 .libro img.dish{width:64px;height:64px;object-fit:contain;display:block;margin:0 auto}
  .c3 .rl .dish.emo,.c3 .libro .dish.emo{display:block;font-size:2.4rem;line-height:64px;text-align:center}
  .c3 .libro{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin:8px 0 4px;text-align:center}
  .c3 .libro .rec{background:#fff;border:2px solid #0a1b4d;border-radius:12px;padding:6px 4px 7px;box-shadow:2px 2px 0 #0a1b4d}
  .c3 .libro .rec b{display:block;font-size:.74rem;line-height:1.1;min-height:2.2em;display:flex;align-items:center;justify-content:center}
  .c3 .libro .rec .ing{display:flex;justify-content:center;gap:3px;flex-wrap:wrap;font-size:.95rem;margin:3px 0 2px}
  .c3 .libro .rec .ing i{font-style:normal;position:relative}
  .c3 .libro .rec .ing i s{position:absolute;right:-4px;bottom:-5px;font-size:.55rem;text-decoration:none}
  .c3 .libro .rec small{font-weight:800;font-size:.7rem}
  .c3 .libro .rec.bloq{opacity:.55;filter:grayscale(.7)}
  .c3 .libro-ov{z-index:8}
  .c3 .tarj p .ing{display:inline-flex}
  .c3 .tarj p .ing i{font-style:normal}
  .c3 .pasos{gap:6px;margin:8px 0 10px}
  .c3 .ov .rl{margin:8px 0 10px}
  .c3 .ov .rl img.dish{width:56px;height:56px}
  .c3 .tarj .fila{position:sticky;bottom:4px;padding-top:6px;background:linear-gradient(#f1f6ff00,#f1f6ff 22%)}
  .c3 .guia{position:absolute;left:50%;bottom:124px;transform:translateX(-50%) translateY(10px);width:max-content;max-width:calc(100% - 28px);background:#ffe27a;color:#0a1b4d;border:2.5px solid #0a1b4d;border-radius:16px;padding:7px 14px;font-weight:800;font-size:.9rem;line-height:1.25;text-align:center;box-shadow:2px 2px 0 #0a1b4d;opacity:0;pointer-events:none;transition:opacity 220ms var(--o),transform 220ms var(--o);z-index:4}
  .c3 .guia.on{opacity:1;transform:translateX(-50%)}
  .c3 .guia em{font-style:normal;margin-right:6px;font-size:1.15rem;vertical-align:-1px}
  .c3 .flecha{position:absolute;left:0;top:0;width:56px;height:56px;margin:-28px 0 0 -28px;pointer-events:none;opacity:0;transition:opacity 200ms var(--o);z-index:4}
  .c3 .flecha.on{opacity:1}
  .c3 .flecha svg{width:100%;height:100%;overflow:visible;animation:c3n 800ms ease-in-out infinite}
  .c3 .act.pulsa{animation:c3p 1000ms ease-out infinite}
  @keyframes c3n{0%,100%{transform:translateX(-4px)}50%{transform:translateX(6px)}}
  @keyframes c3p{0%{box-shadow:4px 4px 0 #0a1b4d,0 0 0 0 #ffd23fee}100%{box-shadow:4px 4px 0 #0a1b4d,0 0 0 18px #ffd23f00}}
  @media (prefers-reduced-motion:reduce){.c3 .flecha svg{animation:none}.c3 .act.pulsa{animation:none;box-shadow:4px 4px 0 #0a1b4d,0 0 0 6px #ffd23f}.c3 .guia{transition:opacity 200ms ease}}
  @media (prefers-reduced-motion:reduce){.c3 .oc,.c3 .tarj,.c3 .ov{animation:c3f 200ms ease both}.c3 .oc.urge{animation:none}.c3 .cuenta b{animation:c3f 400ms ease both}.c3 button{transition:none}}
  `;

  /* ---------- texturas (se crean con canvas) ---------- */
  function canvasTex(THREE, w, hh, draw, opt) {
    const c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    if (opt && opt.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(opt.repeat[0], opt.repeat[1]); }
    return t;
  }
  const rr = (g, x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  /* ================= JUEGO ================= */
  A.register({
    id: 'cocina3d', name: 'Cocina 3D', cat: 'Cocina', bg: '#9cc9ff',
    desc: 'Camina por la cocina como chef, pica, cocina y sirve a tus clientes.',
    how: 'Mueve a Antonia con el joystick (o con las flechas / WASD). Toca el botón de la mano (o la barra espaciadora) para tomar, poner y servir. Toma ingredientes de las cajas, pícalos en la tabla, cocínalos si hace falta, arma el plato en la mesa azul y llévalo al mostrador antes de que el cliente se aburra. Si te quedas sin saber qué hacer, el lugar al que debes ir se ilumina.',
    icon: '<path d="M16 34q-8-2-8-11t10-9q2-7 12-7t12 7q10 0 10 9t-8 11z" fill="#f1f6ff"/><rect x="18" y="34" width="32" height="20" rx="3" fill="#2f6bff"/><path d="M26 34v20M42 34v20" fill="none" stroke-width="2"/><path d="M12 60h44" stroke-width="4"/>',
    start(ctx) {
      if (!document.getElementById('c3-css')) { const st = document.createElement('style'); st.id = 'c3-css'; st.textContent = CSS; document.head.appendChild(st); }
      const wrap = h('div', 'c3'); ctx.root.appendChild(wrap);
      wrap.innerHTML = '<div class="cargando">Preparando la cocina…</div>';
      let dead = false, disposeAll = () => {};
      ctx.cleanup(() => { dead = true; disposeAll(); });
      import('../vendor/three.min.js').then((THREE) => { if (!dead) iniciar(THREE); }).catch((e) => {
        console.error(e); wrap.innerHTML = '<div class="cargando">No se pudo cargar el 3D en este navegador.<br>Prueba con otro navegador.</div>';
      });

      function iniciar(THREE) {
        const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        let S = { coins: 0, level: 1, best: 0, turnos: 0, visto: false };
        try { const g = JSON.parse(localStorage.getItem(KEY) || 'null'); if (g) S = Object.assign(S, g); } catch (e) {}
        const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

        /* ---------- renderer / escena ---------- */
        wrap.innerHTML = '';
        let renderer;
        try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
        catch (e) { wrap.innerHTML = '<div class="cargando">Tu navegador no permite gráficos 3D.<br>Prueba con otro.</div>'; return; }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
        wrap.appendChild(renderer.domElement);
        const scene = new THREE.Scene(); scene.background = new THREE.Color(0xa9c9f5); scene.fog = new THREE.Fog(0xa9c9f5, 30, 60);
        const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
        const hemi = new THREE.HemisphereLight(0xeaf2ff, 0x8aa0cf, 1.15); scene.add(hemi);
        const sun = new THREE.DirectionalLight(0xfff0d8, 2.1); sun.position.set(6, 13, 8); sun.castShadow = true;
        sun.shadow.mapSize.set(2560, 2560); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 11, bottom: -11, near: 1, far: 45 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
        scene.add(sun);
        const lamp = new THREE.PointLight(0xffd9a0, 18, 14, 1.6); lamp.position.set(0, 4.4, -1); scene.add(lamp);

        const disposables = [];
        const trk = (o) => { disposables.push(o); return o; };
        const M = {}; // materiales
        const lam = (c, o) => { const k = c + JSON.stringify(o || {}); return M[k] || (M[k] = trk(new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {})))); };
        const box = (w, hh, d, mat, x, y, z, shadow) => { const m = new THREE.Mesh(trk(new THREE.BoxGeometry(w, hh, d)), mat); m.position.set(x || 0, y || 0, z || 0); if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; } return m; };
        const cyl = (r1, r2, hh, mat, seg, x, y, z) => { const m = new THREE.Mesh(trk(new THREE.CylinderGeometry(r1, r2, hh, seg || 20)), mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = true; return m; };
        const sph = (r, mat, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(trk(new THREE.SphereGeometry(r, 18, 14)), mat); m.position.set(x || 0, y || 0, z || 0); m.scale.set(sx || 1, sy || 1, sz || 1); m.castShadow = true; return m; };
        const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

        /* ---------- sprites de texto / emoji ---------- */
        const TEX = {};
        function etiqueta(texto, opt) {
          opt = opt || {}; const k = 'L' + texto + JSON.stringify(opt); if (TEX[k]) return TEX[k];
          const t = canvasTex(THREE, 256, 96, (g, w, hh) => {
            g.clearRect(0, 0, w, hh);
            g.font = `800 ${opt.size || 40}px 'DM Sans','Noto Color Emoji',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
            const tw = Math.min(w - 16, g.measureText(texto).width + 36);
            rr(g, (w - tw) / 2, 12, tw, hh - 24, 22); g.fillStyle = opt.bg || '#f1f6ff'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#0a1b4d'; g.stroke();
            g.fillStyle = opt.color || '#0a1b4d'; g.fillText(texto, w / 2, hh / 2 + 2);
          });
          return (TEX[k] = trk(t));
        }
        function emojiTex(e) {
          const k = 'E' + e; if (TEX[k]) return TEX[k];
          return (TEX[k] = trk(canvasTex(THREE, 128, 128, (g, w, hh) => { g.clearRect(0, 0, w, hh); g.font = "92px 'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, w / 2, hh / 2 + 6); })));
        }
        function humoTex() {
          if (TEX.humo) return TEX.humo;
          return (TEX.humo = trk(canvasTex(THREE, 64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); })));
        }
        const sprite = (tex, w, hh, y) => { const s = new THREE.Sprite(trk(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))); s.scale.set(w, hh, 1); if (y != null) s.position.y = y; return s; };

        /* ---------- partículas ---------- */
        const fx = [];
        function chispa(tex, x, y, z, o) {
          o = o || {};
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: o.op == null ? 1 : o.op }));
          s.position.set(x, y, z); const sz = o.size || .4; s.scale.set(sz, sz, 1); scene.add(s);
          fx.push({ s, vx: o.vx || 0, vy: o.vy == null ? 1.4 : o.vy, vz: o.vz || 0, life: 0, max: o.life || .8, grow: o.grow || 0, sz, op: o.op == null ? 1 : o.op, g: o.g || 0 });
        }
        function actualizarFx(dt) {
          for (let i = fx.length - 1; i >= 0; i--) {
            const p = fx[i]; p.life += dt; const t = p.life / p.max;
            if (t >= 1) { scene.remove(p.s); p.s.material.dispose(); fx.splice(i, 1); continue; }
            p.vy -= p.g * dt; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
            const k = p.sz * (1 + p.grow * t); p.s.scale.set(k, k, 1); p.s.material.opacity = p.op * (1 - t * t);
          }
        }
        const confeti = (x, y, z, em, n) => { if (reduce) return; for (let i = 0; i < n; i++) chispa(emojiTex(pick(em)), x, y, z, { vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 2, vz: (Math.random() - .5) * 3, life: .9, size: .3, g: 6 }); };

        /* ---------- personas (estilo bloques) ---------- */
        const caras = {};
        function cara(mood, skin, ch) {
          const k = mood + skin + (ch ? 'f' : ''); if (caras[k]) return caras[k];
          const t = canvasTex(THREE, 128, 128, (g, w) => {
            g.fillStyle = '#' + skin.toString(16).padStart(6, '0'); g.fillRect(0, 0, w, w);
            g.fillStyle = '#ff8fa3'; g.globalAlpha = .4; g.beginPath(); g.arc(30, 84, 11, 0, 7); g.arc(98, 84, 11, 0, 7); g.fill(); g.globalAlpha = 1;
            g.strokeStyle = '#2a1a14'; g.fillStyle = '#2a1a14'; g.lineWidth = 6; g.lineCap = 'round';
            if (mood === 'feliz') { g.beginPath(); g.moveTo(32, 62); g.quadraticCurveTo(42, 48, 52, 62); g.moveTo(76, 62); g.quadraticCurveTo(86, 48, 96, 62); g.stroke(); if (ch) { g.beginPath(); g.moveTo(31, 59); g.lineTo(23, 53); g.moveTo(97, 59); g.lineTo(105, 53); g.stroke(); } g.beginPath(); g.moveTo(44, 84); g.quadraticCurveTo(64, 112, 84, 84); g.closePath(); g.fillStyle = '#b8344f'; g.fill(); g.stroke(); }
            else if (mood === 'enojo') { g.beginPath(); g.arc(44, 66, 6, 0, 7); g.arc(84, 66, 6, 0, 7); g.fill(); g.beginPath(); g.moveTo(28, 46); g.lineTo(56, 56); g.moveTo(100, 46); g.lineTo(72, 56); g.stroke(); g.beginPath(); g.moveTo(46, 98); g.quadraticCurveTo(64, 84, 82, 98); g.stroke(); }
            else { g.beginPath(); g.ellipse(44, 64, 7, 10, 0, 0, 7); g.ellipse(84, 64, 7, 10, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(46, 60, 2.6, 0, 7); g.arc(86, 60, 2.6, 0, 7); g.fill(); if (ch) { g.beginPath(); g.moveTo(35, 56); g.lineTo(27, 49); g.moveTo(38, 52); g.lineTo(34, 44); g.moveTo(93, 56); g.lineTo(101, 49); g.moveTo(90, 52); g.lineTo(94, 44); g.stroke(); g.strokeStyle = '#d4506b'; g.lineWidth = 7; } g.beginPath(); g.moveTo(46, 90); g.quadraticCurveTo(64, 104, 82, 90); g.stroke(); }
          });
          return (caras[k] = trk(t));
        }
        function persona(o) {
          const ch = !!o.chica;
          const g = new THREE.Group(), skinM = lam(o.skin), shirt = lam(o.shirt), pants = lam(o.pants || 0x24366b);
          const piernas = [], brazos = [];
          [-1, 1].forEach((s) => {
            const p = new THREE.Group(); p.position.set(s * (ch ? .17 : .19), .62, 0);
            const l = box(ch ? .28 : .32, .5, ch ? .3 : .34, pants, 0, -.25, 0); const zap = box(ch ? .31 : .35, .14, ch ? .38 : .42, lam(0xf1f6ff), 0, -.57, .03); p.add(l, zap); g.add(p); piernas.push(p);
            const a = new THREE.Group(); a.position.set(s * (ch ? .49 : .54), 1.5, 0);
            const aw = ch ? .22 : .26;
            const br = box(aw, .64, ch ? .24 : .28, o.apron ? skinM : shirt, 0, -.28, 0); const manga = box(aw + .02, .26, ch ? .26 : .3, shirt, 0, -.04, 0); const mano = sph(ch ? .12 : .14, skinM, 0, -.64, 0);
            a.add(br, manga, mano); g.add(a); brazos.push(a);
          });
          g.add(box(ch ? .72 : .82, .92, ch ? .4 : .44, shirt, 0, 1.08, 0));
          if (o.apron && ch) {
            const az = lam(0x2f6bff), azo = lam(0x1b47c9);
            g.add(box(.6, .66, .06, az, 0, .96, .22)); g.add(box(.46, .2, .07, azo, 0, 1.2, .25));
            g.add(box(.08, .3, .05, az, -.2, 1.4, .2), box(.08, .3, .05, az, .2, 1.4, .2));
            g.add(box(.74, .08, .44, azo, 0, .86, 0));
            const falda = cyl(.52, .72, .46, az, 4, 0, .65, 0); falda.rotation.y = Math.PI / 4; g.add(falda);
            const dobl = cyl(.72, .74, .06, azo, 4, 0, .44, 0); dobl.rotation.y = Math.PI / 4; g.add(dobl);
          } else if (o.apron) { g.add(box(.82, .66, .06, lam(0x2f6bff), 0, .96, .24)); g.add(box(.5, .22, .07, lam(0x1b47c9), 0, 1.22, .27)); g.add(box(.84, .08, .46, lam(0x1b47c9), 0, .86, 0)); }
          const matCara = new THREE.MeshLambertMaterial({ map: cara('neutral', o.skin, ch) }); disposables.push(matCara);
          const mats = [skinM, skinM, skinM, skinM, matCara, skinM];
          const cabeza = new THREE.Mesh(trk(new THREE.BoxGeometry(.72, .72, .72)), mats); cabeza.position.y = 1.9; cabeza.castShadow = true; g.add(cabeza);
          const hairM = lam(o.hair);
          if (o.pelo === 'lacia') {
            /* pelo largo y lacio: cae recto por la espalda y enmarca la cara, con flequillo */
            cabeza.add(box(.8, .2, .8, hairM, 0, .33, -.02));
            cabeza.add(box(.82, 1.28, .13, hairM, 0, -.27, -.41));
            cabeza.add(box(.1, .66, .44, hairM, -.41, .02, -.14), box(.1, .66, .44, hairM, .41, .02, -.14));
            cabeza.add(box(.76, .13, .07, hairM, 0, .285, .375), box(.18, .22, .07, hairM, -.29, .22, .375));
            cabeza.add(box(.1, .14, .05, lam(0x2f6bff), .3, .2, .41));
          } else if (o.pelo !== 'calvo') {
            cabeza.add(box(.78, .22, .78, hairM, 0, .32, -.02)); cabeza.add(box(.78, o.pelo === 'largo' ? .72 : .4, .16, hairM, 0, o.pelo === 'largo' ? -.1 : .12, -.32));
            if (o.pelo === 'largo') { cabeza.add(box(.14, .5, .5, hairM, -.38, .02, -.08)); cabeza.add(box(.14, .5, .5, hairM, .38, .02, -.08)); }
            if (o.pelo === 'cola') { cabeza.add(sph(.15, hairM, 0, .22, -.5)); cabeza.add(box(.14, .5, .14, hairM, 0, -.1, -.48)); }
          }
          if (o.sombrero === 'chef') {
            const ch2 = new THREE.Group(); const w = lam(0xffffff);
            ch2.add(cyl(.38, .38, .42, w, 24, 0, .56, 0)); ch2.add(sph(.46, w, 0, .96, 0, 1, .7, 1)); ch2.add(sph(.28, w, .24, .98, .1)); ch2.add(sph(.28, w, -.24, .98, -.08)); ch2.add(cyl(.385, .385, .1, lam(0x2f6bff), 24, 0, .38, 0));
            if (o.pelo === 'lacia') ch2.position.y = .07; cabeza.add(ch2);
          }
          if (o.gorro) { cabeza.add(box(.8, .2, .8, lam(o.gorro), 0, .38, 0)); cabeza.add(box(.8, .06, .36, lam(o.gorro), 0, .3, .5)); }
          if (o.lentes) { const lm = lam(0x0a1b4d); cabeza.add(box(.24, .2, .03, lm, -.17, .04, .37), box(.24, .2, .03, lm, .17, .04, .37), box(.12, .04, .03, lm, 0, .06, .37)); }
          g.userData = { piernas, brazos, cabeza, matCara, skin: o.skin, chica: ch };
          return g;
        }
        const mood = (p, m) => { p.userData.matCara.map = cara(m, p.userData.skin, p.userData.chica); p.userData.matCara.needsUpdate = true; };

        /* ---------- ingredientes y platos en 3D ---------- */
        const COL = { tomate: 0xe8483c, cebolla: 0xd8b4e6, palta: 0x6aa84a, limon: 0xf4d34e, pescado: 0x9cc0ea, carne: 0xe58a8a, zapallo: 0xf59a3a, harina: 0xf6f0e4, pan: 0xe3b06a, vienesa: 0xd9544f, mote: 0xe9dcb4, huesillo: 0xf29a52,
          papa: 0xc9a06a, choclo: 0xf2cf45, porotos: 0xd88a8a, queso: 0xf8d65a, huevo: 0xfaf3e0, leche: 0xf8fbff, manjar: 0x9a5a22, bistec: 0xc9564e, chorizo: 0x9d3a2e, jamon: 0xf2a3ab, machas: 0xf0e4d4, cilantro: 0x4fae52 };
        const COLP = { papa: 0xf0dfa8, pescado: 0xf4eadb, carne: 0xd9726c };
        const mezcla = (c, t, k) => { const a = new THREE.Color(c), b = new THREE.Color(t); return a.lerp(b, k).getHex(); };
        const tono = (id, st) => (st === 'burnt' ? 0x1d1a18 : st === 'cooked' ? mezcla(COL[id], 0x7a4a22, .5) : st === 'chopped' && COLP[id] ? COLP[id] : COL[id]);
        function ingMesh(id, st) {
          const g = new THREE.Group(), c = tono(id, st), m = lam(c);
          if (st === 'chopped') {
            const n = 6; for (let i = 0; i < n; i++) {
              const a = i / n * 6.28, r = .13 + (i % 2) * .05;
              let piece;
              if (id === 'tomate') piece = cyl(.09, .09, .035, m, 12, 0, 0, 0);
              else if (id === 'cebolla') { piece = new THREE.Mesh(trk(new THREE.TorusGeometry(.07, .022, 8, 14)), m); piece.rotation.x = Math.PI / 2; piece.castShadow = true; }
              else if (id === 'palta') piece = box(.14, .05, .08, m, 0, 0, 0);
              else if (id === 'limon') piece = cyl(.1, .1, .03, lam(0xf6e05e), 14, 0, 0, 0);
              else if (id === 'choclo') piece = sph(.045, m, 0, 0, 0);
              else if (id === 'cilantro') piece = box(.09, .015, .06, m, 0, 0, 0);
              else if (id === 'queso') piece = box(.1, .08, .1, lam(0xf8d65a), 0, 0, 0);
              else if (id === 'papa') piece = box(.1, .09, .1, lam(0xf0dfa8), 0, 0, 0);
              else if (id === 'pescado') piece = box(.11, .07, .09, lam(0xf6ede0), 0, 0, 0);
              else piece = box(.1, .09, .1, m, 0, 0, 0);
              piece.position.set(Math.cos(a) * r, .05 + (i > 3 ? .05 : 0), Math.sin(a) * r); piece.rotation.y = a; g.add(piece);
            }
            return g;
          }
          switch (id) {
            case 'tomate': g.add(sph(.2, m, 0, .2, 0)); g.add(cyl(.07, .09, .03, lam(0x3f9a46), 8, 0, .4, 0)); break;
            case 'cebolla': g.add(sph(.21, m, 0, .19, 0, 1, .85, 1)); g.add(cyl(.01, .05, .14, lam(0xe7d6b0), 8, 0, .4, 0)); break;
            case 'palta': g.add(sph(.2, m, 0, .24, 0, .85, 1.25, .85)); break;
            case 'limon': g.add(sph(.17, m, 0, .15, 0, 1.3, .95, .95)); break;
            case 'pescado': { g.add(sph(.2, m, 0, .16, 0, 1.7, .6, .55)); const tail = cyl(.0, .15, .2, m, 3, -.4, .16, 0); tail.rotation.z = Math.PI / 2; g.add(tail); g.add(sph(.03, lam(0x0a1b4d), .24, .24, .08)); break; }
            case 'carne': g.add(box(.4, .14, .3, m, 0, .09, 0)); g.add(box(.3, .02, .06, lam(0xfbe9e4), 0, .17, .02)); break;
            case 'zapallo': g.add(sph(.26, m, 0, .2, 0, 1, .8, 1)); g.add(cyl(.03, .04, .1, lam(0x4a8a3a), 6, 0, .42, 0)); break;
            case 'harina': g.add(box(.34, .42, .22, m, 0, .21, 0)); g.add(box(.36, .05, .24, lam(0xcfa66a), 0, .36, 0)); break;
            case 'pan': { const p = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.12, .36, 6, 12)), m); p.rotation.z = Math.PI / 2; p.position.y = .14; p.castShadow = true; g.add(p); break; }
            case 'vienesa': { const p = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.065, .4, 6, 10)), m); p.rotation.z = Math.PI / 2; p.position.y = .08; p.castShadow = true; g.add(p); break; }
            case 'mote': g.add(cyl(.2, .15, .13, lam(0xffffff), 18, 0, .07, 0)); for (let i = 0; i < 7; i++) g.add(sph(.045, m, Math.cos(i) * .09, .15, Math.sin(i * 1.7) * .09)); break;
            case 'huesillo': g.add(sph(.17, m, 0, .17, 0)); g.add(box(.02, .22, .3, lam(mezcla(c, 0x7a3a1a, .4)), 0, .17, 0)); break;
            case 'papa': g.add(sph(.2, m, 0, .17, 0, 1.2, .8, .95)); for (let i = 0; i < 4; i++) g.add(sph(.02, lam(0x7d5c32), Math.cos(i * 1.7) * .17, .22 + (i % 2) * .05, Math.sin(i * 1.7) * .13)); break;
            case 'choclo': { const co = cyl(.11, .11, .44, m, 14, 0, .13, 0); co.rotation.z = Math.PI / 2; g.add(co); for (let i = 0; i < 3; i++) { const hj = box(.26, .012, .09, lam(0x6fae4a), -.1, .15, 0); hj.rotation.x = i * 1.05 - .5; hj.position.set(-.1, .13 + Math.sin(i * 1.05 - .5) * .02, 0); hj.rotation.z = .08; g.add(hj); } break; }
            case 'porotos': for (let i = 0; i < 3; i++) { const v = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.05, .24, 4, 8)), lam(i % 2 ? 0xe39a8a : 0xc9d98a)); v.rotation.z = Math.PI / 2 + (i - 1) * .35; v.position.set(0, .06 + i * .045, (i - 1) * .09); v.castShadow = true; g.add(v); } break;
            case 'queso': { const w = cyl(.22, .22, .17, m, 3, 0, .09, 0); w.rotation.y = .3; g.add(w); for (let i = 0; i < 3; i++) g.add(sph(.025, lam(0xe2b32c), Math.cos(i * 2.3) * .09, .17, Math.sin(i * 2.3) * .08)); break; }
            case 'huevo': [[-.1, .06], [.12, -.08]].forEach((q, i) => g.add(sph(.12, m, q[0], .13, q[1], .86, 1.15, .86))); break;
            case 'leche': g.add(box(.22, .34, .2, m, 0, .17, 0)); g.add(box(.23, .1, .21, lam(0x2f6bff), 0, .12, 0)); g.add(cyl(.0, .15, .1, lam(0xdfeaff), 4, 0, .39, 0)); break;
            case 'manjar': g.add(cyl(.17, .17, .2, lam(0xa4622a), 18, 0, .1, 0)); g.add(cyl(.18, .18, .05, lam(0x2f6bff), 18, 0, .22, 0)); break;
            case 'bistec': g.add(box(.44, .06, .3, m, 0, .05, 0)); g.add(box(.44, .062, .05, lam(0xfbe9e4), 0, .052, .13)); break;
            case 'chorizo': [-.09, .09].forEach((z, i) => { const v = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.07, .3, 6, 10)), m); v.rotation.z = Math.PI / 2; v.position.set(0, .08, z); v.castShadow = true; g.add(v); }); g.add(cyl(.01, .01, .18, lam(0xe8d9b0), 6, .2, .08, 0)); break;
            case 'jamon': for (let i = 0; i < 2; i++) g.add(box(.42, .035, .3, lam(i ? 0xf5b2b8 : c), 0, .04 + i * .04, i * .02)); break;
            case 'machas': for (let i = 0; i < 3; i++) { const sh = sph(.15, m, Math.cos(i * 2.1) * .12, .08 + i * .01, Math.sin(i * 2.1) * .1, 1, .55, .8); sh.rotation.y = i; g.add(sh); } break;
            case 'cilantro': for (let i = 0; i < 6; i++) { const lf = sph(.1, m, Math.cos(i * 1.05) * .07, .12 + (i % 2) * .05, Math.sin(i * 1.05) * .07, 1, .25, 1.1); lf.rotation.y = i; lf.rotation.z = Math.cos(i) * .4; g.add(lf); } g.add(cyl(.012, .012, .16, lam(0x3f8a43), 5, 0, .06, 0)); break;
          }
          return g;
        }
        const DS = { side: THREE.DoubleSide };
        const lathe = (pts, mat, seg) => { const m = new THREE.Mesh(trk(new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(q[0], q[1])), seg || 28)), mat); m.castShadow = true; m.receiveShadow = true; return m; };
        const tor = (r, t, mat, x, y, z, rx) => { const m = new THREE.Mesh(trk(new THREE.TorusGeometry(r, t, 8, 28)), mat); m.rotation.x = rx == null ? Math.PI / 2 : rx; m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; return m; };
        const SINPLATO = ['paila', 'curanto', 'asado'];
        function platoBase(g, conPlato) { if (conPlato === false) return; g.add(cyl(.42, .36, .06, lam(0xffffff), 28, 0, .03, 0)); const r = new THREE.Mesh(trk(new THREE.TorusGeometry(.4, .028, 8, 32)), lam(0x2f6bff)); r.rotation.x = Math.PI / 2; r.position.y = .06; g.add(r); }
        function platoMesh(id, st) {
          const g = new THREE.Group(), crudo = st === 'rawdish', quem = st === 'burnt';
          const c = (v) => (quem ? 0x1d1a18 : crudo ? mezcla(v, 0xf0e6cc, .7) : v);
          const L = (v, o) => lam(c(v), o);
          if (id === 'mote') {
            g.add(cyl(.2, .17, .6, lam(0xffffff, { transparent: true, opacity: .4 }), 20, 0, .3, 0));
            g.add(cyl(.18, .16, .46, lam(0xf3b25a), 20, 0, .25, 0)); g.add(sph(.12, lam(0xf58a4b), .02, .33, 0));
            for (let i = 0; i < 6; i++) g.add(sph(.04, lam(0xe9dcb4), Math.cos(i * 1.1) * .1, .12 + i * .045, Math.sin(i * 1.1) * .1));
            const popote = cyl(.012, .012, .5, lam(0x2f6bff), 6, .08, .55, 0); popote.rotation.z = -.25; g.add(popote); return g;
          }
          if (!SINPLATO.includes(id)) platoBase(g);
          if (id === 'ensalada') {
            for (let i = 0; i < 7; i++) g.add(sph(.1, lam(0x6fbf5f), Math.cos(i * .9) * .2, .12 + (i % 2) * .04, Math.sin(i * .9) * .2, 1.3, .55, 1));
            for (let i = 0; i < 4; i++) g.add(cyl(.1, .1, .035, lam(0xe8483c), 14, Math.cos(i * 1.6 + .5) * .16, .2, Math.sin(i * 1.6 + .5) * .16));
            for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(trk(new THREE.TorusGeometry(.07, .02, 8, 14)), lam(0xb06cd1)); t.rotation.x = Math.PI / 2; t.position.set(Math.cos(i * 2.2) * .1, .24, Math.sin(i * 2.2) * .1); g.add(t); }
          } else if (id === 'completo') {
            const pan = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.12, .44, 6, 12)), lam(c(0xe7b26b))); pan.rotation.z = Math.PI / 2; pan.position.y = .2; pan.castShadow = true; g.add(pan);
            const vi = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.07, .5, 6, 10)), lam(c(0xc4473f))); vi.rotation.z = Math.PI / 2; vi.position.y = .3; g.add(vi);
            g.add(box(.5, .05, .12, lam(c(0x6fbf5f)), 0, .37, 0)); for (let i = 0; i < 4; i++) g.add(sph(.045, lam(c(0xe8483c)), -.18 + i * .12, .4, .02 * (i % 2 ? 1 : -1)));
            for (let i = 0; i < 5; i++) g.add(sph(.03, lam(0xfffbea), -.2 + i * .1, .42, 0));
          } else if (id === 'sopaipillas') {
            [[-.14, 0, -.08], [.12, 0, -.1], [0, 0, .14]].forEach((p, i) => g.add(cyl(.2, .2, .05, lam(c(0xf0a23a)), 20, p[0], .1 + i * .03, p[2])));
            if (!crudo) for (let i = 0; i < 6; i++) g.add(sph(.02, lam(0xb9650f), Math.cos(i * 1.2) * .2, .17, Math.sin(i * 1.2) * .2));
          } else if (id === 'empanada') {
            const e = new THREE.Mesh(trk(new THREE.SphereGeometry(.3, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)), lam(c(0xe2a14b))); e.scale.set(1.2, .8, .9); e.position.y = .06; e.castShadow = true; g.add(e);
            const bo = new THREE.Mesh(trk(new THREE.TorusGeometry(.3, .025, 8, 24, Math.PI)), lam(c(0xc98a3a))); bo.rotation.x = Math.PI / 2; bo.scale.set(1.2, 1, 1); bo.position.y = .07; g.add(bo);
          } else if (id === 'ceviche') {
            const b = new THREE.Mesh(trk(new THREE.SphereGeometry(.34, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), lam(0xdce9ff, { side: THREE.DoubleSide })); b.position.y = .32; g.add(b);
            g.add(cyl(.3, .3, .03, lam(0xeaf5e4), 22, 0, .16, 0));
            for (let i = 0; i < 6; i++) g.add(box(.1, .09, .1, lam(0xfaf6ee), Math.cos(i * 1.1) * .15, .22 + (i % 2) * .05, Math.sin(i * 1.1) * .15));
            for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(trk(new THREE.TorusGeometry(.07, .02, 8, 14)), lam(0xb06cd1)); t.rotation.x = Math.PI / 2; t.position.set(Math.cos(i * 2.4) * .08, .3, Math.sin(i * 2.4) * .08); g.add(t); }
            g.add(cyl(.1, .1, .03, lam(0xf4d34e), 14, .16, .33, .08));
          } else if (id === 'alfajor') {
            [[-.13, .06, .05, 0], [.14, .06, -.06, .6]].forEach(([x, y, z, r]) => {
              const a = new THREE.Group(); a.position.set(x, y, z); a.rotation.y = r;
              a.add(cyl(.2, .2, .055, L(0xe6c288), 24, 0, .03, 0)); a.add(cyl(.185, .185, .075, L(0x8f5420), 24, 0, .095, 0)); a.add(cyl(.2, .2, .055, L(0xe6c288), 24, 0, .16, 0));
              a.add(tor(.19, .02, L(0xfdfaf0), 0, .095, 0));
              for (let k = 0; k < 7; k++) a.add(sph(.014, L(0xffffff), Math.cos(k * 2.4) * .12, .195, Math.sin(k * 2.4) * .12));
              g.add(a);
            });
          } else if (id === 'pebre') {
            [[-.15, .1, -.06, .3], [-.1, .1, .14, -.2]].forEach(([x, y, z, r]) => { const pn = box(.34, .08, .24, L(0xe3b06a), x, y, z); pn.rotation.y = r; g.add(pn); const tp = box(.34, .02, .24, L(0xc98a3a), x, y + .045, z); tp.rotation.y = r; g.add(tp); });
            const cu = lathe([[0, 0], [.08, 0], [.17, .08], [.2, .16], [.18, .16], [.15, .07], [.07, .03], [0, .03]], lam(0xffffff, DS)); cu.position.set(.17, .06, -.02); g.add(cu);
            g.add(tor(.195, .014, lam(0x2f6bff), .17, .22, -.02));
            g.add(cyl(.165, .165, .03, L(0xd9483c), 18, .17, .2, -.02));
            for (let k = 0; k < 9; k++) { const a = k * 2.4, rr2 = .04 + (k % 4) * .028; g.add(k % 3 === 0 ? box(.045, .04, .045, L(0xe8483c), .17 + Math.cos(a) * rr2, .225, -.02 + Math.sin(a) * rr2) : k % 3 === 1 ? sph(.022, L(0xf1e6f5), .17 + Math.cos(a) * rr2, .225, -.02 + Math.sin(a) * rr2) : box(.05, .012, .035, L(0x4fae52), .17 + Math.cos(a) * rr2, .225, -.02 + Math.sin(a) * rr2)); }
          } else if (id === 'choripan') {
            const pan = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.13, .46, 6, 12)), L(0xe7b26b)); pan.rotation.z = Math.PI / 2; pan.position.y = .2; pan.castShadow = true; g.add(pan);
            g.add(box(.5, .02, .1, L(0xc98a3a), 0, .322, 0, false));
            const ch = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.075, .56, 6, 10)), L(0xa0392a)); ch.rotation.z = Math.PI / 2; ch.position.set(0, .34, 0); ch.castShadow = true; g.add(ch);
            for (let i = 0; i < 5; i++) g.add(box(.03, .02, .1, L(0x4a1810), -.22 + i * .11, .413, 0, false));
            for (let i = 0; i < 4; i++) g.add(sph(.03, L(i % 2 ? 0xe8483c : 0x4fae52), -.15 + i * .1, .4, .07 * (i % 2 ? 1 : -1)));
          } else if (id === 'empqueso') {
            const emp = (sc) => { const e = new THREE.Group(); const m = new THREE.Mesh(trk(new THREE.SphereGeometry(.3, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)), L(0xe2a14b)); m.scale.set(1.2, .8, .9); m.castShadow = true; e.add(m); const bo = new THREE.Mesh(trk(new THREE.TorusGeometry(.3, .025, 8, 24, Math.PI)), L(0xc98a3a)); bo.rotation.x = Math.PI / 2; bo.scale.set(1.2, 1, 1); bo.position.y = .01; e.add(bo); for (let t = 0; t < 3; t++) { const th = .6 + t * .8; e.add(sph(.045, L(0xf8d65a), Math.cos(th) * .36, .02, Math.sin(th) * .3, 1, .6, 1)); } e.scale.setScalar(sc); return e; };
            const e1 = emp(.62); e1.position.set(-.14, .06, -.08); e1.rotation.y = .2; const e2 = emp(.62); e2.position.set(.16, .06, .08); e2.rotation.y = Math.PI - .3; g.add(e1, e2);
          } else if (id === 'calzones') {
            [[-.14, -.1, .4, 0], [.14, -.08, -.5, 0], [-.04, .14, .1, 0], [.04, 0, .9, 1]].forEach(([x, z, r, up]) => {
              const q = new THREE.Group(); q.position.set(x, .09 + up * .06, z); q.rotation.y = r;
              q.add(box(.3, .045, .13, L(0xe8a84a), 0, 0, 0)); const tw = box(.26, .045, .11, L(0xdf9a3a), 0, .015, 0); tw.rotation.y = .5; q.add(tw); q.add(box(.05, .05, .16, L(0xb9701f), 0, .02, 0));
              for (let k = 0; k < 5; k++) q.add(sph(.012, L(0xffffff), (k - 2) * .06, .045, ((k * 7) % 3 - 1) * .035));
              g.add(q);
            });
          } else if (id === 'leche') {
            const cu = lathe([[0, 0], [.12, 0], [.26, .05], [.31, .2], [.285, .2], [.24, .08], [.1, .04], [0, .04]], lam(0xffffff, DS)); cu.position.y = .06; g.add(cu);
            g.add(tor(.3, .018, lam(0x2f6bff), 0, .26, 0));
            g.add(cyl(.275, .275, .03, L(0xf2cf6a), 24, 0, .22, 0));
            [[.05, .04, .1], [-.1, -.04, .09], [.1, -.1, .07], [-.05, .1, .08], [.0, -.12, .05]].forEach(([x, z, r]) => g.add(cyl(r, r, .012, L(0x8a4a16), 14, x, .238, z)));
            for (let k = 0; k < 8; k++) g.add(sph(.012, L(0x5a2e10), Math.cos(k * 2.3) * .2, .245, Math.sin(k * 2.3) * .2));
          } else if (id === 'jarpa') {
            const tri = (r, hh, col, x, y, z, rot) => { const t = cyl(r, r, hh, L(col), 3, x, y, z); t.rotation.y = rot; return t; };
            [[-.12, .05, .4], [.16, -.1, -.8]].forEach(([x, z, r]) => {
              g.add(tri(.27, .05, 0xd9a04a, x, .09, z, r)); g.add(tri(.25, .03, 0xf0a0a8, x, .13, z, r)); g.add(tri(.26, .025, 0xf8d65a, x, .16, z, r + .15)); g.add(tri(.27, .05, 0xe0a850, x, .2, z, r));
              for (let k = 0; k < 3; k++) g.add(sph(.03, L(0xf8d65a), x + Math.cos(r + k * 2.1) * .2, .15, z + Math.sin(r + k * 2.1) * .2, 1, .6, 1));
            });
          } else if (id === 'luco') {
            g.add(cyl(.27, .27, .09, L(0xe3b06a), 24, 0, .1, 0));
            [-.1, 0, .1].forEach((z, i) => { const b = box(.44, .035, .12, L(0x7a3a22), 0, .16 + i * .02, z); b.rotation.y = (i - 1) * .12; g.add(b); });
            g.add(box(.5, .02, .4, L(0xf8d65a), 0, .215, 0)); g.add(sph(.045, L(0xf8d65a), .26, .19, .1, 1, .6, 1)); g.add(sph(.04, L(0xf8d65a), -.25, .18, -.1, 1, .6, 1));
            const top = new THREE.Mesh(trk(new THREE.SphereGeometry(.27, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2)), L(0xe7b26b)); top.scale.set(1, .55, 1); top.position.set(.06, .235, -.09); top.rotation.z = .1; top.castShadow = true; g.add(top);
            for (let k = 0; k < 6; k++) g.add(sph(.011, L(0xfff3d0), .06 + Math.cos(k * 2.4) * .12, .37 - Math.abs(Math.cos(k * 2.4)) * .02, -.09 + Math.sin(k * 2.4) * .1));
          } else if (id === 'italiano') {
            const pan = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.14, .5, 6, 12)), L(0xe7b26b)); pan.rotation.z = Math.PI / 2; pan.position.y = .2; pan.castShadow = true; g.add(pan);
            g.add(box(.62, .04, .2, L(0x7a3a22), 0, .34, 0));
            for (let i = 0; i < 3; i++) { const t = cyl(.07, .07, .03, L(0xe8483c), 14, -.25 + i * .06, .38 + i * .008, (i - 1) * .03); t.rotation.z = .2; g.add(t); }
            for (let i = 0; i < 4; i++) g.add(sph(.04, L(0xfffbea), -.02 + i * .045, .385, ((i % 2) - .5) * .06, 1, .7, 1));
            [0, 1].forEach((i) => g.add(box(.1, .05, .15, L(0x6aa84a), .15 + i * .1, .385, 0)));
          } else if (id === 'humitas') {
            const hus = (x, z, r) => {
              const q = new THREE.Group(); q.position.set(x, .14, z); q.rotation.y = r;
              q.add(box(.4, .14, .24, L(0xc9b878), 0, 0, 0)); q.add(box(.42, .015, .05, L(0x9a8a4a), 0, .075, 0));
              [-1, 1].forEach((sx) => { const cn = cyl(0, .12, .14, L(0xb7a566), 4, sx * .27, 0, 0); cn.rotation.z = -sx * Math.PI / 2; cn.rotation.y = .78; q.add(cn); });
              q.add(box(.03, .16, .26, L(0x7a5a2a), 0, 0, 0)); return q;
            };
            g.add(hus(-.12, -.1, .2), hus(.1, .17, -.25));
            g.add(box(.26, .012, .16, L(0xa9c46a), .17, .09, -.2)); g.add(sph(.1, L(0xf4d65a), .17, .1, -.2, 1.2, .5, .9));
          } else if (id === 'papas') {
            const bw = lathe([[0, 0], [.15, 0], [.3, .05], [.37, .15], [.34, .15], [.28, .06], [.12, .03], [0, .03]], L(0xb5532f, DS)); bw.position.y = .06; g.add(bw);
            g.add(tor(.36, .02, L(0x8a3a1c), 0, .21, 0)); g.add(cyl(.33, .33, .04, L(0xf3dfa6), 26, 0, .18, 0));
            [[.1, .08, .09], [-.12, -.05, .08], [.0, -.16, .07], [-.14, .14, .06], [.18, -.1, .06]].forEach(([x, z, r]) => g.add(cyl(r, r, .012, L(0xc9953f), 14, x, .205, z)));
            for (let k = 0; k < 6; k++) g.add(box(.5, .012, .012, L(0xe0c47a), 0, .208, -.2 + k * .08));
          } else if (id === 'charquican') {
            g.add(sph(.32, L(0xd98a3a), 0, .1, 0, 1.1, .5, 1.05));
            [[-.15, .1], [.12, .14], [.0, -.15], [-.2, -.1], [.2, -.04]].forEach(([x, z], i) => g.add(box(.09, .07, .09, L(i % 2 ? 0x7a3a22 : 0xf0a840), x, .2, z)));
            for (let k = 0; k < 7; k++) g.add(sph(.025, L(0x6fbf5f), Math.cos(k * 2.2) * .24, .19, Math.sin(k * 2.2) * .22));
            g.add(sph(.16, L(0xfffdf6), .02, .27, -.02, 1.1, .14, .95)); g.add(sph(.065, L(0xf6b800), .03, .3, -.02, 1, .8, 1));
          } else if (id === 'pchoclo') {
            const bw = lathe([[0, 0], [.15, 0], [.3, .06], [.38, .2], [.35, .2], [.28, .08], [.12, .03], [0, .03]], L(0xb5532f, DS)); bw.position.y = .06; g.add(bw);
            g.add(tor(.37, .022, L(0x8a3a1c), 0, .26, 0)); g.add(cyl(.34, .34, .05, L(0xf2c744), 26, 0, .23, 0));
            [[.1, .08, .09], [-.12, -.05, .08], [.0, -.16, .07], [-.14, .14, .06], [.18, -.1, .06], [.05, .2, .05]].forEach(([x, z, r]) => g.add(cyl(r, r, .012, L(0xb8741f), 14, x, .258, z)));
            for (let k = 0; k < 11; k++) g.add(sph(.03, L(0xf6d355), Math.cos(k * 2.1) * (.08 + (k % 4) * .06), .262, Math.sin(k * 2.1) * (.08 + (k % 4) * .06)));
            g.add(sph(.06, L(0x3f8a43), .12, .275, .0, 1.4, .25, 1)); g.add(sph(.05, L(0x4fa84a), .0, .275, .13, 1.4, .25, 1));
          } else if (id === 'cazuela') {
            const bw = lathe([[0, 0], [.14, 0], [.3, .1], [.36, .26], [.33, .26], [.27, .12], [.12, .05], [0, .05]], lam(0xffffff, DS)); bw.position.y = .06; g.add(bw);
            g.add(tor(.345, .02, lam(0x2f6bff), 0, .32, 0)); g.add(cyl(.32, .32, .02, L(0xe8b45a), 24, 0, .29, 0));
            g.add(sph(.12, L(0xeccb86), -.12, .3, .08, 1.1, .8, 1)); const mz = cyl(.07, .07, .22, L(0xf6d246), 12, .1, .33, .1); mz.rotation.z = Math.PI / 2; mz.rotation.y = .5; g.add(mz);
            const sq = box(.12, .08, .12, L(0xf59a3a), .06, .32, -.14); sq.rotation.y = .5; g.add(sq); g.add(box(.14, .09, .1, L(0xb5654a), -.14, .33, -.1));
            for (let k = 0; k < 9; k++) g.add(sph(.02, L(0x4fa84a), Math.cos(k * 2.4) * .2, .31, Math.sin(k * 2.4) * .2));
          } else if (id === 'porotos') {
            const bw = lathe([[0, 0], [.14, 0], [.3, .1], [.36, .26], [.33, .26], [.27, .12], [.12, .05], [0, .05]], lam(0xffffff, DS)); bw.position.y = .06; g.add(bw);
            g.add(tor(.345, .02, lam(0x2f6bff), 0, .32, 0)); g.add(sph(.31, L(0xd9a47a), 0, .27, 0, 1, .38, 1));
            for (let k = 0; k < 14; k++) g.add(sph(.04, L(k % 2 ? 0xeab6a0 : 0xd98a6a), Math.cos(k * 2.4) * (.06 + (k % 5) * .045), .37, Math.sin(k * 2.4) * (.06 + (k % 5) * .045), 1.3, .8, 1));
            for (let k = 0; k < 10; k++) g.add(sph(.025, L(0xf5d442), Math.cos(k * 1.9 + 1) * (.05 + (k % 4) * .05), .38, Math.sin(k * 1.9 + 1) * (.05 + (k % 4) * .05)));
            for (let k = 0; k < 4; k++) g.add(box(.07, .06, .07, L(0xf59a3a), Math.cos(k * 1.6) * .17, .385, Math.sin(k * 1.6) * .17));
            g.add(sph(.06, L(0x3f8a43), .08, .4, .05, 1.4, .25, 1));
          } else if (id === 'machas') {
            [[-.17, -.1, .3], [.17, -.08, -.3], [0, .17, .05]].forEach(([x, z, r]) => {
              const q = new THREE.Group(); q.position.set(x, .07, z); q.rotation.y = r;
              const sh = sph(.2, L(0xeadcc8), 0, .03, 0, 1, .32, .85); q.add(sh);
              for (let k = 0; k < 5; k++) { const rb = box(.012, .01, .17, L(0xcdbba0), (k - 2) * .07, .09, 0, false); rb.rotation.y = (k - 2) * .18; q.add(rb); }
              q.add(cyl(.15, .15, .02, L(0xf1b94a), 18, 0, .1, 0)); q.add(sph(.05, L(0xf4a23a), .03, .11, 0, 1, .4, 1));
              for (let k = 0; k < 4; k++) q.add(sph(.02, L(0xb5731f), (k - 1.5) * .06, .118, k % 2 ? .04 : -.04)); q.add(sph(.02, L(0x4fae52), -.06, .122, .05));
              g.add(q);
            });
          } else if (id === 'caldillo') {
            const bw = lathe([[0, 0], [.14, 0], [.3, .1], [.36, .26], [.33, .26], [.27, .12], [.12, .05], [0, .05]], L(0xb5532f, DS)); bw.position.y = .06; g.add(bw);
            g.add(tor(.345, .02, L(0x8a3a1c), 0, .32, 0)); g.add(cyl(.32, .32, .02, L(0xe5c485), 24, 0, .29, 0));
            const pz = box(.24, .1, .14, L(0xf6e9d6), -.04, .33, .02); pz.rotation.y = .3; g.add(pz); const sk = box(.245, .02, .145, L(0x8a8a9a), -.04, .385, .02); sk.rotation.y = .3; g.add(sk);
            [[.14, .1], [.12, -.12], [-.18, -.12]].forEach(([x, z]) => g.add(box(.09, .08, .09, L(0xf0dfa8), x, .32, z)));
            [[.05, .16], [-.1, .14]].forEach(([x, z]) => g.add(tor(.06, .014, L(0xc9a0d8), x, .31, z)));
            for (let k = 0; k < 3; k++) g.add(box(.04, .04, .04, L(0xe8483c), -.2 + k * .06, .31, .15));
            for (let k = 0; k < 8; k++) g.add(box(.05, .012, .035, L(0x4fae52), Math.cos(k * 2.4) * .2, .305, Math.sin(k * 2.4) * .2));
          } else if (id === 'paila') {
            const pa = lathe([[0, 0], [.16, 0], [.36, .06], [.46, .16], [.43, .16], [.33, .08], [.14, .04], [0, .04]], L(0xb5532f, DS)); pa.position.y = .02; g.add(pa);
            [-1, 1].forEach((sx) => g.add(box(.14, .04, .07, L(0x8a3a1c), sx * .5, .17, 0)));
            g.add(cyl(.38, .38, .02, L(0xe0653a), 26, 0, .12, 0));
            [[-.15, .05, .2], [.0, -.14, -.3], [.18, .08, .9], [-.08, .2, .5], [.2, -.1, 0]].forEach(([x, z, r]) => { const m = sph(.09, L(0x2a3050), x, .16, z, 1.25, .5, .65); m.rotation.y = r; g.add(m); });
            [[.1, .16, .6], [-.22, -.1, 1.4], [.0, 0, .2]].forEach(([x, z, r]) => { const m = sph(.085, L(0xeadcc8), x, .15, z, 1, .45, .85); m.rotation.y = r; g.add(m); });
            [[.2, .0], [-.12, -.2]].forEach(([x, z]) => g.add(box(.16, .07, .12, L(0xf6e9d6), x, .15, z)));
            for (let k = 0; k < 7; k++) g.add(box(.05, .012, .035, L(0x4fae52), Math.cos(k * 2.4) * .26, .14, Math.sin(k * 2.4) * .26));
            g.add(cyl(.07, .07, .03, L(0xf4d34e), 14, .3, .2, .22));
          } else if (id === 'pantrucas') {
            const bw = lathe([[0, 0], [.14, 0], [.3, .1], [.36, .26], [.33, .26], [.27, .12], [.12, .05], [0, .05]], lam(0xffffff, DS)); bw.position.y = .06; g.add(bw);
            g.add(tor(.345, .02, lam(0x2f6bff), 0, .32, 0)); g.add(cyl(.32, .32, .02, L(0xe6b765), 24, 0, .29, 0));
            for (let k = 0; k < 7; k++) { const d = box(.2, .015, .14, L(0xf5ecd0), Math.cos(k * 1.1) * .15, .305 + (k % 3) * .012, Math.sin(k * 1.1) * .15); d.rotation.y = k * 1.3; d.rotation.z = Math.sin(k) * .15; g.add(d); }
            g.add(box(.09, .08, .09, L(0xf0dfa8), .1, .32, .12)); g.add(box(.1, .08, .08, L(0xb5654a), -.12, .32, -.08)); g.add(box(.08, .07, .08, L(0xf59a3a), .0, .32, -.17));
            for (let k = 0; k < 7; k++) g.add(box(.045, .012, .03, L(0x4fae52), Math.cos(k * 2.4) * .22, .31, Math.sin(k * 2.4) * .22));
          } else if (id === 'curanto') {
            const po = lathe([[0, 0], [.18, 0], [.38, .08], [.44, .34], [.41, .34], [.35, .12], [.16, .05], [0, .05]], L(0x3a4466, DS)); g.add(po);
            g.add(tor(.425, .025, L(0x6d7aa3), 0, .34, 0)); [-1, 1].forEach((sx) => { const asa = tor(.07, .018, L(0x6d7aa3), sx * .46, .28, 0, 0); g.add(asa); });
            [[-.1, .05, .3], [.15, -.12, 1.2], [.1, .15, 2.2]].forEach(([x, z, r]) => { const l = sph(.17, L(0x6fbf5f), x, .31, z, 1.3, .25, 1.1); l.rotation.y = r; g.add(l); });
            [[-.2, -.1], [.05, .2], [.22, .05]].forEach(([x, z], i) => { const m = sph(.09, L(0xeadcc8), x, .37, z, 1, .5, .85); m.rotation.y = i; g.add(m); });
            [[-.02, -.05], [.18, -.18], [-.22, .13]].forEach(([x, z]) => g.add(sph(.09, L(0xe3c88a), x, .39, z, 1.1, .85, 1)));
            [[-.1, .18, .4], [.1, -.04, -.5]].forEach(([x, z, r]) => { const v = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.05, .2, 4, 8)), L(0x9d3a2e)); v.rotation.z = Math.PI / 2; v.rotation.y = r; v.position.set(x, .41, z); v.castShadow = true; g.add(v); });
            g.add(box(.14, .09, .12, L(0x8a4a30), .0, .4, -.2));
          } else if (id === 'asado') {
            g.add(box(.95, .05, .66, L(0xa8743a), 0, .03, 0)); g.add(box(.95, .012, .66, L(0x8a5a26), 0, .06, 0, false));
            const bi = box(.42, .07, .28, L(0x7a3a22), -.2, .1, -.02); bi.rotation.y = .15; g.add(bi);
            for (let k = 0; k < 3; k++) { const gm = box(.03, .012, .3, L(0x2e140c), -.2 + (k - 1) * .09, .138, -.02); gm.rotation.y = .15; g.add(gm); }
            const ch = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.065, .34, 6, 10)), L(0xa0392a)); ch.rotation.z = Math.PI / 2; ch.position.set(.12, .12, -.2); ch.castShadow = true; g.add(ch);
            const vi = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.055, .3, 6, 10)), L(0xd9544f)); vi.rotation.z = Math.PI / 2; vi.position.set(.14, .11, .08); vi.castShadow = true; g.add(vi);
            for (let k = 0; k < 3; k++) { g.add(box(.025, .01, .12, L(0x4a1810), .02 + k * .09, .182, -.2, false)); }
            [[.33, .2], [.22, .24], [.3, .1]].forEach(([x, z], i) => g.add(cyl(.07, .07, .03, L(0xe8483c), 14, x, .09 + i * .02, z)));
            g.add(tor(.06, .014, L(0xc9a0d8), .36, .1, -.05)); g.add(sph(.05, L(0x4fae52), -.38, .1, .22, 1.3, .4, 1));
          }
          return g;
        }
        const itemMesh = (it) => (it.k === 'dish' ? platoMesh(it.id, it.st) : ingMesh(it.id, it.st));
        const itemEmo = (it) => (it.k === 'dish' ? REC[it.id].emo : EMO[it.id]);
        const itemNom = (it) => (it.k === 'dish' ? REC[it.id].name : NOM[it.id]);

        /* miniaturas 3D de cada plato (para pedidos y recetario) */
        function hacerThumbs() {
          let r2 = null;
          try {
            const N = 176, cv = document.createElement('canvas'); cv.width = cv.height = N;
            r2 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
            r2.setPixelRatio(1); r2.setSize(N, N, false); r2.setClearColor(0x000000, 0);
            const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff, 0xa8c0ee, 1.9));
            const dl = new THREE.DirectionalLight(0xfff3dc, 2.2); dl.position.set(2.5, 5, 3.5); sc.add(dl);
            const cam = new THREE.PerspectiveCamera(26, 1, .1, 30);
            RECS.forEach((rc) => {
              const m = platoMesh(rc.id, 'ready'); sc.add(m); m.updateMatrixWorld(true);
              const bb = new THREE.Box3().setFromObject(m), ctr = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
              const rad = Math.max(sz.x, sz.z) * .5 + sz.y * .3 + .04, d = rad / Math.tan(THREE.MathUtils.degToRad(13)) * 1.0;
              cam.position.set(ctr.x, ctr.y + d * .74, ctr.z + d * .67); cam.lookAt(ctr.x, ctr.y - .03, ctr.z);
              r2.render(sc, cam); THUMB[rc.id] = cv.toDataURL('image/png'); sc.remove(m);
              m.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
            });
          } catch (e) { console.warn('miniaturas 3D no disponibles', e); }
          try { if (r2) { r2.dispose(); r2.forceContextLoss(); } } catch (e) {}
        }

        /* ---------- cocina ---------- */
        const stations = [];
        const ALTO = .95;
        const bars = [];
        function barra(x, y, z, ancho) {
          const g = new THREE.Group(); g.position.set(x, y, z);
          const bg = new THREE.Mesh(trk(new THREE.PlaneGeometry(ancho + .1, .2)), trk(new THREE.MeshBasicMaterial({ color: 0x0a1b4d, depthTest: false, transparent: true })));
          const fm = trk(new THREE.MeshBasicMaterial({ color: 0x2f6bff, depthTest: false, transparent: true }));
          const fl = new THREE.Mesh(trk(new THREE.PlaneGeometry(ancho, .1)), fm); fl.position.z = .001; fl.geometry.translate(ancho / 2, 0, 0); fl.position.x = -ancho / 2;
          bg.renderOrder = 10; fl.renderOrder = 11;
          const ic = new THREE.Sprite(trk(new THREE.SpriteMaterial({ map: emojiTex('🍳'), transparent: true, depthTest: false, depthWrite: false })));
          ic.scale.set(.52, .52, 1); ic.position.set(0, .4, 0); ic.renderOrder = 12; ic.visible = false;
          g.add(bg, fl, ic); g.visible = false; scene.add(g);
          const b = { g, fl, fm, set(v, c, emo) { g.visible = true; fl.scale.x = Math.max(.001, Math.min(1, v)); if (c != null) fm.color.setHex(c); if (emo) { ic.material.map = emojiTex(emo); ic.visible = true; } else ic.visible = false; }, hide() { g.visible = false; } };
          bars.push(b); return b;
        }
        const glowMat = trk(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .0, depthWrite: false }));

        let _hl = null;
        const HLTEX = () => _hl || (_hl = trk(canvasTex(THREE, 128, 128, (g, w) => { rr(g, 6, 6, w - 12, w - 12, 22); g.fillStyle = 'rgba(255,214,90,.42)'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffd23f'; g.stroke(); })));
        function base(type, x, z, hw, hd, o) {
          o = o || {};
          const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
          const st = { type, x, z, hw, hd, g, item: null, itemG: null, nombre: o.nombre || type, extra: o };
          const hl = new THREE.Mesh(trk(new THREE.PlaneGeometry(hw * 2 + .55, hd * 2 + .55)), trk(new THREE.MeshBasicMaterial({ map: HLTEX(), transparent: true, opacity: 0, depthWrite: false })));
          hl.rotation.x = -Math.PI / 2; hl.position.y = .02; g.add(hl); st.hl = hl;
          st.anchor = new THREE.Vector3(0, ALTO, 0);
          stations.push(st); return st;
        }
        function mueble(st, topColor, bodyColor) {
          const { hw, hd, g } = st;
          g.add(box(hw * 2, .86, hd * 2, lam(bodyColor || 0x3d6fe0), 0, .43, 0));
          const tope = box(hw * 2 + .06, .09, hd * 2 + .06, lam(topColor || 0xf4efe6), 0, .9, 0); g.add(tope);
          g.add(box(hw * 2 + .02, .06, hd * 2 + .02, lam(0x1b3d9a), 0, .03, 0));
          const puertas = Math.max(1, Math.round(hw * 2 / .75));
          for (let i = 0; i < puertas; i++) { const px = -hw + (i + .5) * (hw * 2 / puertas); g.add(box(hw * 2 / puertas - .1, .62, .03, lam(0x5b8cf0), px, .45, hd + .005, false)); g.add(sph(.035, lam(0xf1f6ff), px + (hw * 2 / puertas) / 2 - .16, .55, hd + .035)); }
        }

        /* cajas de ingredientes: 16 al frente y 4 a cada lado */
        const caja = (id, x, z) => {
          const st = base('caja', x, z, .5, .5, { id });
          st.g.add(box(1, .62, .98, lam(0xb8803f), 0, .31, 0));
          for (let k = 0; k < 3; k++) st.g.add(box(1.02, .08, .1, lam(0x8a5a26), 0, .12 + k * .22, .5, false));
          st.g.add(box(1.02, .62, .06, lam(0x9a6a30), 0, .31, -.46, false));
          for (let k = 0; k < 3; k++) { const m = ingMesh(id, 'raw'); m.position.set((k - 1) * .3, .62, (k % 2 ? .12 : -.14)); m.rotation.y = k * 1.7; m.scale.setScalar(.95); m.traverse((o) => { o.castShadow = false; }); st.g.add(m); }
          st.g.add(sprite(etiqueta(NOM[id], { size: 36 }), 1.1, .41, 1.3));
        };
        CAJAS_FRENTE.forEach((id, i) => caja(id, -9 + i * 1.2, 3.3));
        CAJAS_IZQ.forEach((id, i) => caja(id, -9.25, -2.0 + i * 1.2));
        CAJAS_DER.forEach((id, i) => caja(id, 9.25, -2.0 + i * 1.2));
        /* mostradores de entrega (fondo) */
        const SLOTS = [-6.8, -3.4, 0, 3.4, 6.8];
        SLOTS.forEach((x, i) => {
          const st = base('entrega', x, -3.6, 1.1, .6, { slot: i }); mueble(st, 0x9cc9ff, 0x2f6bff);
          st.g.add(box(2.2, .02, .16, lam(0xf1f6ff), 0, .96, .22, false));
          const cam = cyl(.1, .13, .06, lam(0xd9a53a), 14, .78, .98, .1), bola = sph(.08, lam(0xf0c24a), .78, 1.05, .1); st.g.add(cam, bola);
          st.anchor.set(-.2, ALTO + .05, .05);
        });
        /* fila central */
        [[-6.1, 'tabla'], [-4.7, 'tabla'], [-3.35, 'estufa'], [-2.05, 'estufa'], [-.7, 'horno'], [.7, 'horno'], [2.3, 'mesa'], [4.1, 'mesa'], [5.9, 'mesa']].forEach(([x, tipo]) => {
          if (tipo === 'tabla') {
            const st = base('tabla', x, -.4, .7, .6); mueble(st, 0xf4efe6); st.g.add(box(1.0, .05, .66, lam(0xd9a766), 0, .96, 0)); st.g.add(box(1.0, .02, .66, lam(0xc08a4a), 0, .99, 0, false));
            const k = new THREE.Group(); k.position.set(.45, 1.05, .15); k.add(box(.5, .02, .1, lam(0xdfe8f5), 0, 0, 0), box(.18, .04, .08, lam(0x2a1a14), .3, 0, 0)); st.g.add(k); st.knife = k;
            st.bar = barra(x, 2.55, -.4, 1.0); st.anchor.set(0, 1.0, 0);
          } else if (tipo === 'estufa') {
            const st = base('estufa', x, -.4, .65, .6); st.g.add(box(1.3, .86, 1.2, lam(0x2b3555), 0, .43, 0)); st.g.add(box(1.34, .09, 1.24, lam(0x161d36), 0, .9, 0));
            [-.3, .3].forEach((bx) => { const r = new THREE.Mesh(trk(new THREE.TorusGeometry(.2, .035, 8, 20)), lam(0x6d7aa3)); r.rotation.x = Math.PI / 2; r.position.set(bx, .96, 0); st.g.add(r); });
            const flama = new THREE.Mesh(trk(new THREE.CircleGeometry(.17, 18)), trk(new THREE.MeshBasicMaterial({ color: 0xff8a2e, transparent: true, opacity: .0 }))); flama.rotation.x = -Math.PI / 2; flama.position.set(-.3, .97, 0); st.g.add(flama); st.flama = flama;
            const sar = cyl(.27, .22, .1, lam(0x3a4466), 20, -.3, 1.02, 0); st.g.add(sar); st.g.add(box(.4, .04, .07, lam(0x1a1f35), -.72, 1.04, 0));
            for (let k = 0; k < 4; k++) st.g.add(cyl(.045, .045, .03, lam(0xc8d3ee), 10, -.5 + k * .33, .8, hdz(.6)));
            st.bar = barra(x, 2.6, -.4, 1.0); st.anchor.set(-.3, 1.08, 0); st.cook = 'stove'; st.cookT = 5.5; st.burnT = 6;
          } else if (tipo === 'horno') {
            const st = base('horno', x, -.4, .7, .6); st.g.add(box(1.4, .86, 1.2, lam(0x2b3555), 0, .43, 0)); st.g.add(box(1.44, .09, 1.24, lam(0x161d36), 0, .9, 0));
            const vid = new THREE.Mesh(trk(new THREE.PlaneGeometry(.9, .46)), trk(new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: .15 }))); vid.position.set(0, .45, .606); st.g.add(vid); st.vid = vid;
            st.g.add(box(.96, .52, .03, lam(0x10162b), 0, .45, .59, false)); st.g.add(box(.9, .04, .06, lam(0xc8d3ee), 0, .78, .64, false));
            st.g.add(box(.9, .03, .9, lam(0x9aa6c8), 0, .985, 0, false));
            st.bar = barra(x, 2.6, -.4, 1.0); st.anchor.set(0, 1.0, 0); st.cook = 'oven'; st.cookT = 7; st.burnT = 6;
          } else {
            const st = base('mesa', x, -.4, .9, .6, { slots: [] }); mueble(st, 0x9cc9ff, 0x3d6fe0);
            st.g.add(box(1.84, .015, .5, lam(0xf1f6ff), 0, .955, 0, false));
            st.items = []; st.slotX = [-.63, -.21, .21, .63]; st.itemsG = []; st.bar = barra(x, 2.3, -.4, 1.0);
          }
        });
        function hdz(v) { return v; }
        /* basureros */
        [-7.7, 7.7].forEach((bx) => { const st = base('basura', bx, -.4, .45, .45); st.g.add(cyl(.42, .34, .86, lam(0x6d88c9), 20, 0, .43, 0)); st.g.add(cyl(.46, .46, .08, lam(0x4a68b0), 20, 0, .9, 0)); st.g.add(box(.2, .06, .08, lam(0x2f4a8a), 0, .98, 0)); st.g.add(sprite(etiqueta('🗑️ Basura', { size: 34 }), 1.3, .49, 1.55)); });
        /* etiquetas de zonas */
        const zona = (txt, x, z) => { const s = sprite(etiqueta(txt, { size: 34, bg: '#bfe0ff' }), 1.5, .56, 1.9); s.position.set(x, 1.9, z); scene.add(s); };
        zona('🔪 Picar', -5.4, .55); zona('🍳 Estufa', -2.7, .55); zona('🔥 Horno', 0, .55); zona('🍽️ Armar', 4.1, .55);

        /* ---------- ambiente ---------- */
        {
          const piso = new THREE.Mesh(trk(new THREE.PlaneGeometry(19.8, 11)), lam(0xffffff, { map: canvasTex(THREE, 256, 256, (g, w) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#bcd4f7' : '#f1f6ff'; g.fillRect(i * 128, j * 128, 128, 128); } g.strokeStyle = '#8fb0e6'; g.lineWidth = 4; g.strokeRect(0, 0, w, w); g.strokeRect(128, 0, 1, 256); g.strokeRect(0, 128, 256, 1); }, { repeat: [9.9, 5.5] }) }));
          piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, .2); piso.receiveShadow = true; scene.add(piso);
          const suelo = new THREE.Mesh(trk(new THREE.PlaneGeometry(90, 90)), lam(0x3c63c9)); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -.05; scene.add(suelo);
          const azulejo = canvasTex(THREE, 256, 256, (g, w) => {
            g.fillStyle = '#f1f6ff'; g.fillRect(0, 0, w, w);
            for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
              const x = i * 128, y = j * 128; g.fillStyle = (i + j) % 2 ? '#2f6bff' : '#9cc9ff'; g.fillRect(x + 6, y + 6, 116, 116);
              g.fillStyle = '#f1f6ff'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + 64 + Math.cos(k * 1.57) * 22, y + 64 + Math.sin(k * 1.57) * 22, 14, 14, 0, 0, 7); g.fill(); }
              g.fillStyle = (i + j) % 2 ? '#9cc9ff' : '#2f6bff'; g.beginPath(); g.arc(x + 64, y + 64, 10, 0, 7); g.fill();
            }
          }, { repeat: [9.6, 2.2] });
          const pared = new THREE.Mesh(trk(new THREE.PlaneGeometry(19.8, 4.8)), lam(0xffffff, { map: azulejo })); pared.position.set(0, 2.4, -5.65); pared.receiveShadow = true; scene.add(pared);
          scene.add(box(20, .3, .4, lam(0x1b47c9), 0, .15, -5.5, false), box(20, .26, .5, lam(0x1b47c9), 0, 4.8, -5.45, false));
          [-10.1, 10.1].forEach((x) => { scene.add(box(.4, 4.8, 10.8, lam(0x2f6bff), x, 2.4, -.2)); });
          [-9.85, 9.85].forEach((x) => { scene.add(box(.3, 1.1, 10, lam(0x3d6fe0), x, .55, -.1)); });
          scene.add(box(20, .5, .4, lam(0x1b47c9), 0, .25, 5.7), box(20, .9, .3, lam(0x2f6bff), 0, .45, 5.95));
          /* ventanas */
          [-8.2, -4.9, 4.9, 8.2].forEach((x) => {
            const v = new THREE.Mesh(trk(new THREE.PlaneGeometry(2.1, 1.7)), trk(new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 128, 128, (g, w) => { const gr = g.createLinearGradient(0, 0, 0, w); gr.addColorStop(0, '#7fb2ff'); gr.addColorStop(1, '#e3f0ff'); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.fillStyle = '#ffffffcc'; g.beginPath(); g.ellipse(40, 40, 22, 9, 0, 0, 7); g.ellipse(86, 64, 26, 10, 0, 0, 7); g.fill(); g.fillStyle = '#4a7bd6'; g.beginPath(); g.moveTo(0, 110); g.lineTo(30, 80); g.lineTo(64, 104); g.lineTo(96, 70); g.lineTo(128, 100); g.lineTo(128, 128); g.lineTo(0, 128); g.fill(); }) })));
            v.position.set(x, 2.7, -5.6); scene.add(v);
            const mk = lam(0xf1f6ff); scene.add(box(2.4, .14, .16, mk, x, 3.62, -5.55, false), box(2.4, .14, .16, mk, x, 1.78, -5.55, false), box(.14, 1.9, .16, mk, x - 1.13, 2.7, -5.55, false), box(.14, 1.9, .16, mk, x + 1.13, 2.7, -5.55, false), box(.1, 1.8, .14, mk, x, 2.7, -5.55, false), box(2.2, .1, .14, mk, x, 2.7, -5.55, false));
            scene.add(box(2.6, .1, .4, lam(0xb8803f), x, 1.72, -5.4));
            for (let k = 0; k < 2; k++) { scene.add(cyl(.17, .15, .3, lam(0xe86a5a), 14, x - .5 + k * .8, 1.92, -5.4)); scene.add(sph(.2, lam(0x4aa14a), x - .5 + k * .8, 2.2, -5.4, 1, .8, 1)); }
          });
          /* letrero y bandera */
          const letrero = new THREE.Mesh(trk(new THREE.PlaneGeometry(3.6, 1.1)), trk(new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 512, 160, (g, w, hh) => { rr(g, 8, 8, w - 16, hh - 16, 28); g.fillStyle = '#f1f6ff'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#0a1b4d'; g.stroke(); g.fillStyle = '#1b47c9'; g.font = "800 52px Fraunces,Georgia,serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('La cocina de Antonia', w / 2, hh / 2 + 4); }) })));
          letrero.position.set(0, 4.0, -5.55); scene.add(letrero);
          const bandera = new THREE.Mesh(trk(new THREE.PlaneGeometry(1.2, .8)), trk(new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 192, 128, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 192, 64); g.fillStyle = '#d5342b'; g.fillRect(0, 64, 192, 64); g.fillStyle = '#0039a6'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 17, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill(); }) })));
          bandera.position.set(-3.3, 4.0, -5.55); scene.add(bandera); scene.add(cyl(.03, .03, .1, lam(0x0a1b4d), 6, -3.3, 4.5, -5.5)); const band2 = bandera.clone(); band2.position.x = 3.3; scene.add(band2);
          /* estantes */
          [[-6.2, 3.3], [6.2, 3.3]].forEach(([x, y]) => { /* sobre ventanas no */ });
          const shelf = (x, y) => { scene.add(box(2.4, .1, .4, lam(0xb8803f), x, y, -5.4)); for (let k = 0; k < 5; k++) { scene.add(cyl(.13, .13, .26 + (k % 2) * .1, lam([0xf1f6ff, 0x9cc9ff, 0xf4d34e, 0xe86a5a, 0x6fbf5f][k]), 12, x - .9 + k * .45, y + .2, -5.4)); } };
          shelf(-1.9, 3.0); shelf(1.9, 3.0);
          /* luces colgantes */
          const luces = [];
          for (let i = 0; i < 22; i++) { const x = -9.6 + i * .915, y = 4.45 - Math.sin(i / 16 * Math.PI) * -.0 - Math.sin((i % 4) / 4 * Math.PI) * .12; const b = sph(.09, trk(new THREE.MeshBasicMaterial({ color: [0xfff1c2, 0xbfe0ff, 0xffe1a8][i % 3] })), x, y, -5.2); scene.add(b); luces.push(b); }
          scene.userData.luces = luces;
          /* alfombra y plantas */
          const alf = new THREE.Mesh(trk(new THREE.PlaneGeometry(4.6, 2.4)), trk(new THREE.MeshLambertMaterial({ map: canvasTex(THREE, 256, 128, (g, w, hh) => { g.fillStyle = '#2f6bff'; g.fillRect(0, 0, w, hh); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#9cc9ff' : '#f1f6ff'; g.fillRect(14 + i * 6, 14 + i * 6, w - 28 - i * 12, hh - 28 - i * 12); g.fillStyle = i % 2 ? '#f1f6ff' : '#2f6bff'; g.fillRect(16 + i * 6, 16 + i * 6, w - 32 - i * 12, hh - 32 - i * 12); } }) })));
          alf.rotation.x = -Math.PI / 2; alf.position.set(-.4, .015, 1.75); alf.receiveShadow = true; scene.add(alf);
          [[-9.6, 4.6], [9.6, 4.6], [-9.55, -4.3], [9.55, -4.3]].forEach(([x, z]) => { scene.add(cyl(.34, .26, .5, lam(0xe86a5a), 14, x, .25, z)); for (let k = 0; k < 6; k++) scene.add(sph(.28, lam(k % 2 ? 0x4aa14a : 0x6fbf5f), x + Math.cos(k * 1.1) * .22, .75 + (k % 3) * .22, z + Math.sin(k * 1.1) * .22, 1, 1.2, 1)); });
          /* ollas colgando */
          [[-9.3, -5.1], [9.3, -5.1], [-6.55, -5.1], [6.55, -5.1]].forEach(([x, z]) => { scene.add(cyl(.01, .01, .8, lam(0x0a1b4d), 4, x, 4.25, z)); scene.add(cyl(.3, .24, .22, lam(0x6d7aa3), 16, x, 3.85, z)); });
        }

        /* ---------- jugadora ---------- */
        const p = { x: 0, z: 2, vx: 0, vz: 0, yaw: 0, fx: 0, fz: -1, t: 0, work: 0, arms: 0 };
        p.mesh = persona({ skin: 0xf0bf98, shirt: 0xffffff, hair: 0x3b2418, pelo: 'lacia', sombrero: 'chef', apron: true, chica: true });
        p.mesh.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
        { const nm = sprite(etiqueta('Antonia', { size: 46, bg: '#2f6bff', color: '#f1f6ff' }), 1.9, .72, 3.65); p.mesh.add(nm); }
        p.hold = new THREE.Group(); p.hold.position.set(0, 1.5, .72); p.mesh.add(p.hold); scene.add(p.mesh);
        p.mesh.position.set(p.x, 0, p.z);

        /* ---------- estado de juego ---------- */
        const G = { mode: 'intro', t: TURNO, earned: 0, served: 0, lost: 0, goal: 0, clientes: [], spawnT: 1, held: null, pausa: false, id: 0, idle: 0 };
        let target = null, heldMesh = null;
        const keys = {}; let jv = { x: 0, y: 0 };

        const toast = (txt) => { const t = h('div', 'toast', txt); wrap.appendChild(t); ctx.later(() => t.remove(), 1550); };
        const unlocked = () => RECS.filter((r) => r.lvl <= S.level);
        const THUMB = {};
        const dishImg = (r) => (THUMB[r.id] ? `<img class="dish" src="${THUMB[r.id]}" alt="" draggable="false">` : `<span class="dish emo">${r.emo}</span>`);
        const rtxt = (r) => r.req.map(([id, st]) => `<i>${EMO[id]}${st === 'chopped' ? '<s>🔪</s>' : st === 'cooked' ? '<s>🍳</s>' : ''}</i>`).join('') + (r.cook ? `<i>${r.cook === 'oven' ? '🔥' : '🍳'}</i>` : '');

        /* ---------- HUD ---------- */
        const top = h('div', 'top');
        top.innerHTML = '<span class="pill" id="c3t">2:30</span><div class="meta"><small><span>Meta del turno</span><span id="c3c">0 / 0</span></small><div class="prog"><b id="c3b" style="transform:scaleX(0)"></b></div></div>';
        const blibro = h('button', 'btn-p', '📖'); blibro.setAttribute('aria-label', 'Recetario'); const bpause = h('button', 'btn-p', '⏸'); bpause.setAttribute('aria-label', 'Pausa'); top.append(blibro, bpause);
        const ords = h('div', 'ords');
        const llevo = h('div', 'llevo vacio', '');
        const joy = h('div', 'joy'); joy.innerHTML = '<div class="hint">🕹️</div><div class="base"><div class="knob"></div></div>';
        const act = h('button', 'act', '✋<small>Tomar / dejar</small>'); act.setAttribute('aria-label', 'Tomar o dejar');
        const guiaEl = h('div', 'guia', '');
        const flechaEl = h('div', 'flecha', '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M6 20h26V8l18 20-18 20V36H6z" fill="#ffd23f" stroke="#0a1b4d" stroke-width="3.5" stroke-linejoin="round"/></svg>');
        wrap.append(top, ords, llevo, guiaEl, flechaEl, joy, act);
        const elT = top.querySelector('#c3t'), elC = top.querySelector('#c3c'), elB = top.querySelector('#c3b');
        let secMostrado = -1;
        function hud() {
          const s = Math.max(0, Math.ceil(G.t)); if (s !== secMostrado) { secMostrado = s; elT.textContent = A.util.fmtTime(s); }
          elC.textContent = G.earned + ' / ' + G.goal; elB.style.transform = 'scaleX(' + Math.min(1, G.earned / Math.max(1, G.goal)) + ')';
        }
        function chipLlevo() {
          if (!G.held) { llevo.classList.add('vacio'); return; }
          const e = ESTADO[G.held.st]; llevo.innerHTML = `<em>${itemEmo(G.held)}</em><span>${itemNom(G.held)}${e ? ' · ' + e : ''}</span>`; llevo.classList.remove('vacio');
        }
        function cartas() {
          ords.innerHTML = '';
          G.clientes.filter((c) => !c.sale).forEach((c) => {
            const r = c.rec, d = h('div', 'oc');
            d.innerHTML = `${dishImg(r)}<b>${r.name}</b><div class="ing">${rtxt(r)}</div><div class="pac"><b></b></div>`;
            c.card = d; c.cbar = d.querySelector('.pac b'); ords.appendChild(d);
          });
        }

        /* ---------- ítems en estaciones ---------- */
        function ponerMesh(st, it) {
          if (st.itemG) { st.g.remove(st.itemG); st.itemG = null; }
          if (!it) return;
          const m = itemMesh(it); m.position.copy(st.anchor); st.g.add(m); st.itemG = m;
          if (st.type === 'estufa' || st.type === 'horno') m.scale.setScalar(.85);
        }
        function redibujarMesa(st) {
          st.itemsG.forEach((m) => st.g.remove(m)); st.itemsG = [];
          st.items.forEach((it, i) => { const m = itemMesh(it); m.position.set(st.slotX[i], ALTO + .02, 0); m.scale.setScalar(it.k === 'dish' ? .9 : .7); st.g.add(m); st.itemsG.push(m); });
        }
        function sostener(it) {
          G.held = it;
          if (heldMesh) { p.hold.remove(heldMesh); heldMesh = null; }
          if (it) { heldMesh = itemMesh(it); heldMesh.scale.setScalar(.75); heldMesh.position.y = -.15; p.hold.add(heldMesh); }
          chipLlevo();
        }
        const clave = (it) => it.id + ':' + it.st;
        const firma = (r) => r.req.map(([i, s2]) => i + ':' + s2);
        RECS.forEach((r) => { r.set = firma(r); r.firma = r.set.slice().sort().join('|'); });
        const esSub = (a2, b2) => { if (a2.set.length >= b2.set.length) return false; const pool = b2.set.slice(); for (const k of a2.set) { const i = pool.indexOf(k); if (i < 0) return false; pool.splice(i, 1); } return true; };
        const exacta = (st) => { if (!st.items.length) return null; const k = st.items.map(clave).sort().join('|'); return unlocked().find((r) => r.firma === k) || null; };
        const ambigua = (r) => !!r && unlocked().some((b2) => esSub(r, b2));
        function intentarArmar(st, manual) {
          const r = exacta(st); if (!r) return false;
          if (!manual && ambigua(r)) return false;
          st.items = [{ k: 'dish', id: r.id, st: r.cook ? 'rawdish' : 'ready' }]; redibujarMesa(st);
          ctx.beep(780, .12, 'sine', .06); ctx.later(() => ctx.beep(990, .14, 'sine', .06), 90);
          confeti(st.x + st.slotX[0], 1.4, st.z, ['✨', '⭐'], 7); toast('¡Listo: ' + r.name + '!'); return true;
        }

        /* ---------- interacción ---------- */
        function cercano() {
          let best = null, bd = 1e9;
          for (const st of stations) {
            const cx = Math.max(st.x - st.hw, Math.min(p.x, st.x + st.hw)), cz = Math.max(st.z - st.hd, Math.min(p.z, st.z + st.hd));
            const dx = cx - p.x, dz = cz - p.z, d = Math.hypot(dx, dz); if (d > .95) continue;
            const dot = d < .01 ? 1 : (dx * p.fx + dz * p.fz) / d; if (d > .5 && dot < .2) continue;
            const score = d - dot * .35; if (score < bd) { bd = score; best = st; }
          }
          return best;
        }
        function accion() {
          if (G.mode !== 'juego') return;
          const st = target; if (!st) { if (G.held) toast('Acércate a una estación'); return; }
          const hd = G.held;
          if (st.type === 'caja') { if (hd) { toast('Ya llevas algo en las manos'); return; } sostener({ k: 'ing', id: st.extra.id, st: 'raw' }); ctx.beep(520, .06, 'triangle', .05); return; }
          if (st.type === 'basura') { if (!hd) return; sostener(null); ctx.beep(200, .12, 'triangle', .05); confeti(st.x, 1.3, st.z, ['💨'], 3); return; }
          if (st.type === 'tabla') {
            if (!st.item) { if (!hd) return; if (hd.k !== 'ing' || hd.st !== 'raw' || !CHOP.includes(hd.id)) { toast(hd.k === 'dish' ? 'Eso no se pica' : 'Este ingrediente no se pica'); return; } st.item = hd; st.prog = 0; sostener(null); ponerMesh(st, st.item); ctx.beep(440, .05, 'triangle', .05); }
            else { if (hd) { toast('Tienes las manos ocupadas'); return; } sostener(st.item); st.item = null; ponerMesh(st, null); st.bar.hide(); ctx.beep(520, .05, 'triangle', .05); }
            return;
          }
          if (st.type === 'estufa' || st.type === 'horno') {
            if (!st.item) {
              if (!hd) return;
              const ok = hd.k === 'ing' ? (hd.st === 'raw' && COOK_ING[hd.id] === st.cook) : (hd.st === 'rawdish' && REC[hd.id].cook === st.cook);
              if (!ok) { toast(hd.st === 'burnt' ? 'Eso está quemado: a la basura' : 'Eso no se cocina aquí'); return; }
              st.item = hd; st.item.t = 0; sostener(null); ponerMesh(st, st.item); ctx.beep(460, .06, 'triangle', .05);
            } else { if (hd) { toast('Tienes las manos ocupadas'); return; } sostener(st.item); st.item = null; ponerMesh(st, null); st.bar.hide(); ctx.beep(520, .05, 'triangle', .05); }
            return;
          }
          if (st.type === 'mesa') {
            if (hd) {
              if (hd.st === 'burnt') { toast('Eso está quemado: a la basura'); return; }
              if (hd.st === 'rawdish' || hd.st === 'ready') { if (st.items.length) { toast('La mesa tiene que estar libre'); return; } }
              else if (st.items.length && st.items[0].k === 'dish') { toast('Recoge primero el plato'); return; }
              if (st.items.length >= 4) { toast('La mesa está llena'); return; }
              st.items.push(hd); sostener(null); redibujarMesa(st); ctx.beep(500, .05, 'triangle', .05); intentarArmar(st);
            } else if (st.items.length) { if (intentarArmar(st, true)) { sostener(st.items.pop()); redibujarMesa(st); return; } const it = st.items.pop(); sostener(it); redibujarMesa(st); ctx.beep(520, .05, 'triangle', .05); }
            return;
          }
          if (st.type === 'entrega') {
            if (!hd) return;
            if (hd.k !== 'dish') { toast('Aquí se entregan platos armados'); return; }
            if (hd.st !== 'ready') { toast(hd.st === 'burnt' ? 'Ese plato se quemó' : 'Ese plato aún está crudo'); return; }
            entregar(hd);
          }
        }
        const firmaEstado = () => (G.held ? clave(G.held) : '-') + '|' + stations.map((st) => (st.item ? clave(st.item) : st.items ? st.items.map(clave).join(',') : '')).join(';');
        function interactuar() { const a = firmaEstado(); accion(); if (firmaEstado() !== a) G.idle = 0; }
        function entregar(it) {
          const c = G.clientes.filter((x) => !x.sale && x.rec.id === it.id).sort((a, b) => a.pat / a.max - b.pat / b.max)[0];
          if (!c) { toast('Nadie pidió ' + REC[it.id].name); return; }
          const frac = Math.max(0, c.pat / c.max), propina = Math.round(c.rec.price * .6 * frac), pago = c.rec.price + propina;
          G.earned += pago; G.served++; S.coins += pago; guardar(); ctx.setScore(G.earned);
          sostener(null); c.sale = 'feliz'; c.saleT = 0; mood(c.mesh, 'feliz');
          confeti(c.x, 2.8, c.z, ['❤️', '🪙', '⭐'], 9); chispa(etiqueta('+' + pago + ' 🪙', { size: 40, bg: '#f1f6ff' }), c.x, 3.3, c.z + .3, { size: 1.3, vy: 1.1, life: 1.1, grow: .2 });
          ctx.beep(880, .12, 'sine', .07); ctx.later(() => ctx.beep(1175, .16, 'sine', .07), 110);
          c.cbar && (c.card.classList.add('fuera')); hud();
        }

        /* ---------- clientes ---------- */
        function nuevoCliente() {
          const libres = SLOTS.map((x, i) => i).filter((i) => !G.clientes.some((c) => c.slot === i && !c.fuera));
          if (!libres.length) return;
          const slot = pick(libres), rec = pick((() => { const l = unlocked(), a = []; l.forEach((r) => { for (let i = 0; i < (r.lvl === S.level ? 3 : 1); i++) a.push(r); }); return a; })());
          const mesh = persona({ skin: pick(SKIN), shirt: pick(SHIRTC), hair: pick(HAIRC), pelo: pick(['corto', 'largo', 'calvo', 'cola']), gorro: Math.random() < .25 ? 0x2f6bff : null, lentes: Math.random() < .3 });
          const nombre = pick(CLIENTES);
          const x = SLOTS[slot], z = -4.85, pat = Math.round(rec.time * (1 - .02 * (S.level - 1)));
          mesh.position.set(x, -1.4, z); scene.add(mesh);
          const burbuja = sprite(etiqueta(rec.emo, { size: 50 }), 1.1, .42, 0); burbuja.position.set(0, 3.45, 0); mesh.add(burbuja);
          const nom = sprite(etiqueta(nombre, { size: 30, bg: '#bfe0ff' }), 1.5, .56, 3.0); mesh.add(nom);
          const bar = barra(x, 2.8, z + .3, .9);
          const c = { slot, rec, mesh, x, z, pat, max: pat, nombre, nace: 0, bar, burbuja, sale: null };
          G.clientes.push(c); cartas(); ctx.beep(900, .07, 'sine', .04);
        }
        function quitarCliente(c) { c.fuera = true; scene.remove(c.mesh); bars.splice(bars.indexOf(c.bar), 1); scene.remove(c.bar.g); G.clientes = G.clientes.filter((x) => x !== c); cartas(); }

        /* ---------- turno ---------- */
        function reiniciarCocina() {
          G.clientes.slice().forEach(quitarCliente);
          stations.forEach((st) => { st.item = null; if (st.itemG) { st.g.remove(st.itemG); st.itemG = null; } if (st.bar) st.bar.hide(); if (st.items) { st.items = []; redibujarMesa(st); } });
          sostener(null); p.x = 0; p.z = 2; p.vx = p.vz = 0; p.fx = 0; p.fz = -1; p.yaw = Math.PI; p.mesh.position.set(0, 0, 2);
          G.t = durTurno(S.level); G.earned = 0; G.served = 0; G.lost = 0; G.goal = metaTurno(S.level); G.spawnT = 1.2; G.idle = 0; secMostrado = -1; hud(); cartas();
        }
        function overlay(html) { const o = h('div', 'ov', html); wrap.appendChild(o); return o; }
        function recetario(volver) {
          const o = overlay(`<div class="tarj grande"><h2>📖 Recetario</h2><p>Qué lleva cada plato. <span class="ing"><i>🔪</i></span> picado · <span class="ing"><i>🍳</i></span> cocido o a la estufa · <span class="ing"><i>🔥</i></span> al horno</p><div class="libro">${RECS.map((r) => { const bq = r.lvl > S.level; return `<div class="rec${bq ? ' bloq' : ''}">${dishImg(r)}<b>${r.name}</b><div class="ing">${bq ? '🔒 Nivel ' + r.lvl : rtxt(r)}</div><small>${bq ? '' : '🪙 ' + r.price}</small></div>`; }).join('')}</div><button class="go">Volver</button></div>`);
          o.classList.add('libro-ov'); o.querySelector('.go').onclick = () => { o.remove(); if (volver) volver(); };
        }
        function abrirLibro() {
          if (G.mode === 'juego') { G.mode = 'pausa'; recetario(() => { if (G.mode === 'pausa') G.mode = 'juego'; }); }
          else if (G.mode === 'pausa') recetario();
        }
        blibro.onclick = abrirLibro;
        function presentar() {
          G.mode = 'intro'; reiniciarCocina();
          const nuevas = RECS.filter((r) => r.lvl === S.level);
          const pasos = S.visto ? '' : `<div class="pasos"><div><span>🕹️</span>Mueve a Antonia con el joystick de la izquierda (o con las flechas).</div><div><span>✋</span>El botón de la mano toma y deja cosas en la estación que tienes enfrente.</div><div><span>🔪</span>Deja el ingrediente en la tabla y quédate cerca: se pica solo.</div><div><span>🍳</span>La estufa y el horno cocinan, pero ¡no los dejes quemar!</div><div><span>🍽️</span>Arma el plato en la mesa azul y llévalo al mostrador.</div><div><span>💡</span>Si no sabes qué hacer, espera: el lugar al que ir se ilumina.</div></div>`;
          const o = overlay(`<div class="tarj"><h2>Turno ${S.turnos + 1} · Nivel ${S.level}</h2><p>Meta: <b>${G.goal} monedas</b> en ${A.util.fmtTime(durTurno(S.level))}</p>${pasos}<p class="peq">${S.level === 1 ? 'Recetas de este nivel' : 'Recetas nuevas'}</p><div class="rl">${nuevas.map((r) => `<div>${dishImg(r)}<b>${r.name}</b><small class="ing">${rtxt(r)}</small></div>`).join('')}</div><div class="fila"><button class="go sec">📖 Recetario</button><button class="go ya">¡A cocinar!</button></div></div>`);
          o.querySelector('.ya').onclick = () => { S.visto = true; guardar(); o.remove(); cuenta(); };
          o.querySelector('.sec').onclick = () => { o.style.visibility = 'hidden'; recetario(() => { o.style.visibility = ''; }); };
        }
        function cuenta() {
          G.mode = 'cuenta'; let n = 3;
          const paso = () => { const c = h('div', 'cuenta', `<b>${n || '¡Ya!'}</b>`); wrap.appendChild(c); ctx.beep(n ? 440 : 880, .15, 'sine', .07); ctx.later(() => c.remove(), 950); if (n === 0) { G.mode = 'juego'; return; } n--; ctx.later(paso, 800); };
          paso();
        }
        function terminar() {
          G.mode = 'fin'; const gano = G.earned >= G.goal, antes = S.level; S.turnos++; if (gano && S.level < MAXLV) S.level++;
          S.best = Math.max(S.best, G.earned); guardar(); ctx.record(G.earned);
          const nuevas = RECS.filter((r) => r.lvl > antes && r.lvl <= S.level);
          const o = overlay(`<div class="tarj"><h2>${gano ? '¡Turno ganado!' : 'Turno terminado'}</h2><p>${gano ? (S.level > antes ? '¡Subiste al nivel ' + S.level + '!' : 'Llegaste a la meta') : 'La meta era de ' + G.goal + ' monedas. ¡Otra vez, chef!'}</p><div class="data"><div><b>${G.earned}</b><small>monedas</small></div><div><b>${G.served}</b><small>servidos</small></div><div><b>${G.lost}</b><small>se fueron</small></div></div>${nuevas.length ? '<p><b>' + (nuevas.length > 1 ? 'Recetas nuevas:' : 'Receta nueva:') + '</b> ' + nuevas.map((r) => r.emo + ' ' + r.name).join(', ') + '</p>' : ''}<button class="go">Siguiente turno</button></div>`);
          o.querySelector('.go').onclick = () => { o.remove(); presentar(); };
          ctx.beep(gano ? 990 : 330, .3, 'sine', .07); if (gano) confeti(p.x, 2.5, p.z, ['🎉', '⭐', '✨'], 14);
        }
        function pausar(v) {
          if (G.mode !== 'juego' && G.mode !== 'pausa') return;
          if (v === false || G.mode === 'pausa') { G.mode = 'juego'; wrap.querySelectorAll('.ov.pausa').forEach((x) => x.remove()); return; }
          G.mode = 'pausa'; const o = overlay('<div class="tarj"><h2>En pausa</h2><p>Los clientes esperan, pero el reloj está detenido.</p><div class="fila"><button class="go sec">📖 Recetario</button><button class="go ya">Seguir cocinando</button></div></div>'); o.classList.add('pausa'); o.querySelector('.ya').onclick = () => pausar(false); o.querySelector('.sec').onclick = () => recetario();
        }
        bpause.onclick = () => pausar();

        /* ---------- controles ---------- */
        act.onpointerdown = (e) => { e.preventDefault(); interactuar(); };
        act.onclick = (e) => { if (e.detail === 0) interactuar(); };
        const base_ = joy.querySelector('.base'), knob = joy.querySelector('.knob'); let jid = null, jo = null;
        const mueveJoy = (e) => { const r = joy.getBoundingClientRect(), dx = e.clientX - r.left - jo.x, dy = e.clientY - r.top - jo.y, d = Math.hypot(dx, dy), m = 46, k = d > m ? m / d : 1; knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; jv = { x: Math.max(-1, Math.min(1, dx / m)), y: Math.max(-1, Math.min(1, dy / m)) }; };
        joy.onpointerdown = (e) => { if (jid != null) return; e.preventDefault(); jid = e.pointerId; try { joy.setPointerCapture(jid); } catch (er) {} const r = joy.getBoundingClientRect(); jo = { x: e.clientX - r.left, y: e.clientY - r.top }; base_.style.left = jo.x + 'px'; base_.style.top = jo.y + 'px'; joy.classList.add('on'); mueveJoy(e); };
        joy.onpointermove = (e) => { if (e.pointerId === jid) mueveJoy(e); };
        const finJoy = (e) => { if (e.pointerId !== jid) return; jid = null; jv = { x: 0, y: 0 }; knob.style.transform = ''; joy.classList.remove('on'); };
        joy.onpointerup = finJoy; joy.onpointercancel = finJoy;
        ctx.listen(window, 'keydown', (e) => {
          if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
          const k = e.key.toLowerCase();
          if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'w', 'a', 's', 'd'].includes(k)) e.preventDefault();
          if (k === 'escape') { pausar(); return; }
          if ((k === ' ' || k === 'e' || k === 'enter') && !e.repeat) { interactuar(); return; }
          keys[k] = true;
        });
        ctx.listen(window, 'keyup', (e) => { keys[e.key.toLowerCase()] = false; });
        ctx.listen(window, 'blur', () => { for (const k in keys) keys[k] = false; if (G.mode === 'juego') pausar(); });

        /* ---------- tamaño y cámara ---------- */
        const cam = { x: 0, z: 1.5 };
        function medir() {
          const w = wrap.clientWidth, hh = wrap.clientHeight; if (!w || !hh) return;
          renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.setViewOffset(w, hh, 0, -(hh > 560 ? 54 : 40), w, hh); camera.updateProjectionMatrix();
        }
        const ro = new ResizeObserver(medir); ro.observe(wrap); medir();
        function colocarCamara(dt, instant) {
          const asp = camera.aspect, W = cam.over ? 21.5 : asp < .8 ? 10.6 : asp < 1.4 ? 13 : 16.5, hf = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * asp);
          const dist = (W / 2) / Math.tan(hf / 2), el = THREE.MathUtils.degToRad(57);
          const lim = Math.max(0, (19.8 - W) / 2); const tx = Math.max(-lim, Math.min(lim, p.x * .95)), tz = Math.max(-.4, Math.min(2.4, p.z * .5 + .2));
          const k = instant ? 1 : 1 - Math.exp(-5 * dt); cam.x += (tx - cam.x) * k; cam.z += (tz - cam.z) * k;
          camera.position.set(cam.x, dist * Math.sin(el), cam.z + dist * Math.cos(el)); camera.lookAt(cam.x, 0, cam.z);
        }
        colocarCamara(0, true);

        /* ---------- guía: qué toca hacer ahora ---------- */
        const GU = { q: false, st: null, paso: null, v: 0, texto: '' };
        const _v = new THREE.Vector3();
        const geoAnillo = {};
        function anillo(w, d) {
          const k = w.toFixed(2) + 'x' + d.toFixed(2); if (geoAnillo[k]) return geoAnillo[k];
          const forma = (a, b, r) => { const sh = new THREE.Shape(), x = -a / 2, y = -b / 2; sh.moveTo(x + r, y); sh.lineTo(x + a - r, y); sh.quadraticCurveTo(x + a, y, x + a, y + r); sh.lineTo(x + a, y + b - r); sh.quadraticCurveTo(x + a, y + b, x + a - r, y + b); sh.lineTo(x + r, y + b); sh.quadraticCurveTo(x, y + b, x, y + b - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y); return sh; };
          const sh = forma(w + .75, d + .75, .38); sh.holes.push(new THREE.Path(forma(w + .4, d + .4, .24).getPoints(8)));
          return (geoAnillo[k] = trk(new THREE.ShapeGeometry(sh, 8)));
        }
        const mk = { g: new THREE.Group(), st: null };
        mk.g.visible = false; scene.add(mk.g);
        mk.matAnillo = trk(new THREE.MeshBasicMaterial({ color: 0xffa800, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
        mk.matOnda = trk(new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
        mk.anillo = new THREE.Mesh(anillo(1, 1), mk.matAnillo); mk.anillo.rotation.x = -Math.PI / 2; mk.anillo.position.y = .04;
        mk.onda = new THREE.Mesh(anillo(1, 1), mk.matOnda); mk.onda.rotation.x = -Math.PI / 2; mk.onda.position.y = .035;
        mk.matCol = trk(new THREE.MeshBasicMaterial({ map: trk(canvasTex(THREE, 8, 128, (g, w, hh) => { const gr = g.createLinearGradient(0, hh, 0, 0); gr.addColorStop(0, 'rgba(255,200,40,.85)'); gr.addColorStop(1, 'rgba(255,205,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); })), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
        mk.col = new THREE.Mesh(trk(new THREE.CylinderGeometry(.5, .5, 2.6, 28, 1, true)), mk.matCol); mk.col.position.y = 1.3;
        mk.flecha = new THREE.Sprite(trk(new THREE.SpriteMaterial({ map: trk(canvasTex(THREE, 128, 160, (g) => { g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#0a1b4d'; g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(40, 10); g.lineTo(88, 10); g.lineTo(88, 74); g.lineTo(116, 74); g.lineTo(64, 148); g.lineTo(12, 74); g.lineTo(40, 74); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(49, 22, 11, 44); })), transparent: true, depthTest: false, depthWrite: false, opacity: 0 })));
        mk.flecha.scale.set(.8, 1, 1); mk.flecha.renderOrder = 20;
        mk.matDisco = trk(new THREE.MeshBasicMaterial({ map: trk(canvasTex(THREE, 128, 128, (g, w) => { const gr = g.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, 'rgba(255,214,70,0)'); gr.addColorStop(.6, 'rgba(255,200,40,.5)'); gr.addColorStop(1, 'rgba(255,200,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); })), transparent: true, opacity: 0, depthWrite: false }));
        mk.disco = new THREE.Mesh(trk(new THREE.PlaneGeometry(1, 1)), mk.matDisco); mk.disco.rotation.x = -Math.PI / 2; mk.disco.position.y = .03;
        mk.g.add(mk.disco, mk.onda, mk.anillo, mk.col, mk.flecha);
        function colocarMarca(st) {
          mk.st = st; mk.g.position.set(st.x, 0, st.z);
          const w = st.hw * 2, d = st.hd * 2; mk.anillo.geometry = mk.onda.geometry = anillo(w, d);
          mk.col.scale.set((w + .5) / 1, 1, (d + .5) / 1); mk.disco.scale.set(w + 2.4, d + 2.4, 1); mk.flecha.userData.y = st.type === 'caja' ? 2.45 : 3.15;
        }

        const dist2 = (st) => Math.hypot(st.x - p.x, st.z - p.z);
        const delTipo = (t) => stations.filter((s) => s.type === t);
        const masCerca = (arr) => arr.slice().sort((a, b) => dist2(a) - dist2(b))[0] || null;
        const pedidosVivos = () => G.clientes.filter((c) => !c.sale).sort((a, b) => a.pat / a.max - b.pat / b.max);
        /* lo que ya hay en la cocina y servirá para algún plato, con el estado que tendrá cuando termine */
        function enCocina() {
          const out = [];
          const add = (it, fin) => { if (!it || it.st === 'burnt') return; out.push(it.k === 'dish' ? 'D:' + it.id : it.id + ':' + (fin || it.st)); };
          stations.forEach((s) => {
            if (s.type === 'tabla') add(s.item, 'chopped');
            else if (s.type === 'estufa' || s.type === 'horno') add(s.item, 'cooked');
            else if (s.type === 'mesa') s.items.forEach((it) => add(it));
          });
          return out;
        }
        /* reparte lo que hay entre los pedidos (el más urgente primero) y dice qué falta para cada uno */
        function repartir(pool, pedidos) {
          return pedidos.map((c) => {
            const i = pool.indexOf('D:' + c.rec.id); if (i >= 0) { pool.splice(i, 1); return { c, falta: [] }; }
            const falta = []; c.rec.set.forEach((k) => { const j = pool.indexOf(k); if (j >= 0) pool.splice(j, 1); else falta.push(k); });
            return { c, falta };
          });
        }
        const libre = (tipo) => { const L = delTipo(tipo), l = L.filter((s) => !s.item); return masCerca(l.length ? l : L); };
        const ocupadas = (tipo) => !delTipo(tipo).some((s) => !s.item);
        function mesaPara(rec) {
          const L = delTipo('mesa').filter((s) => s.items.length < 4 && !s.items.some((i) => i.k === 'dish'));
          if (!L.length) return masCerca(delTipo('mesa'));
          const puntos = (s) => {
            let sc = dist2(s) * .01; if (!rec) return sc;
            const pool = rec.set.slice(); for (const it of s.items) { const j = pool.indexOf(clave(it)); if (j < 0) return sc + 5; pool.splice(j, 1); }
            return sc + (s.items.length ? -2 : -1);
          };
          return L.slice().sort((a, b) => puntos(a) - puntos(b))[0];
        }
        const paso = (st, lejos, cerca, extra) => (st ? Object.assign({ st, lejos, cerca }, extra) : null);
        const basura = () => masCerca(delTipo('basura'));
        function pasoConItem(hd) {
          const pedidos = pedidosVivos(), asg = repartir(enCocina(), pedidos);
          if (hd.st === 'burnt') return paso(basura(), '💨 Se quemó: tíralo a la basura', 'tirarlo a la basura');
          if (hd.k === 'dish') {
            if (hd.st === 'ready') {
              const c = pedidos.find((x) => x.rec.id === hd.id);
              if (!c) return paso(basura(), '🤔 Nadie pidió este plato: a la basura', 'tirarlo a la basura');
              return paso(delTipo('entrega').find((e) => e.extra.slot === c.slot), '🍽️ ¡Llévaselo al cliente que lo pidió!', 'entregar el plato');
            }
            const t = REC[hd.id].cook === 'oven' ? 'horno' : 'estufa';
            return paso(libre(t), t === 'horno' ? '🔥 Este plato va al horno' : '🍳 Este plato va a la estufa', t === 'horno' ? 'ponerlo en el horno' : 'ponerlo en la estufa');
          }
          let est = null, rec = null;
          for (const a of asg) { const k = a.falta.find((x) => x.startsWith(hd.id + ':')); if (k) { est = k.split(':')[1]; rec = a.c.rec; break; } }
          if (!est) { rec = unlocked().find((r) => r.set.includes(hd.id + ':' + hd.st)) || unlocked().find((r) => r.set.some((k) => k.startsWith(hd.id + ':'))); if (rec) est = rec.set.find((k) => k === hd.id + ':' + hd.st) ? hd.st : rec.set.find((k) => k.startsWith(hd.id + ':')).split(':')[1]; }
          if (!est) return paso(basura(), '🤔 Ningún pedido lleva esto: a la basura', 'tirarlo a la basura');
          const nom = NOM[hd.id].toLowerCase();
          if (est === hd.st) return paso(mesaPara(rec), `🍽️ Pon ${nom} en la mesa azul`, 'ponerlo en la mesa azul');
          if (hd.st === 'raw' && est === 'chopped') return paso(libre('tabla'), ocupadas('tabla') ? '⏳ Las tablas están ocupadas: espera a que terminen' : `🔪 Pon ${nom} en la tabla para picarlo`, 'ponerlo en la tabla', { espera: ocupadas('tabla') });
          if (hd.st === 'raw' && est === 'cooked') { const t = COOK_ING[hd.id] === 'oven' ? 'horno' : 'estufa'; return paso(libre(t), ocupadas(t) ? '⏳ La estufa está ocupada: espera a que termine' : `🍳 Cocina ${nom} en la estufa`, 'ponerlo en la estufa', { espera: ocupadas(t) }); }
          return paso(basura(), '🤔 Esto no sirve para los pedidos: a la basura', 'tirarlo a la basura');
        }
        function pasoLibre() {
          const listoSt = (it) => (it.k === 'dish' ? 'ready' : 'cooked');
          const listos = stations.filter((s) => s.item && ((s.type === 'tabla' && s.item.st === 'chopped') || ((s.type === 'estufa' || s.type === 'horno') && (s.item.st === listoSt(s.item) || s.item.st === 'burnt'))));
          if (listos.length) {
            const urg = (s) => (s.item.st === 'burnt' ? 2 : s.type === 'tabla' ? 1 : 0);
            const s = listos.sort((a, b) => urg(a) - urg(b) || dist2(a) - dist2(b))[0];
            if (s.item.st === 'burnt') return paso(s, '💨 Se quemó: sácalo y tíralo', 'sacar lo quemado');
            if (s.type === 'tabla') return paso(s, '🔪 Ya está picado: recógelo', 'recoger lo picado');
            return paso(s, '✅ ¡Está listo! Recógelo antes de que se queme', 'recogerlo');
          }
          const conPlato = stations.find((s) => s.type === 'mesa' && s.items.some((i) => i.k === 'dish'));
          if (conPlato) { const d = conPlato.items[0]; return paso(conPlato, d.st === 'ready' ? '🍽️ Recoge el plato terminado' : '🍽️ Recoge el plato para cocinarlo', 'recoger el plato'); }
          const lista = stations.find((s) => { if (s.type !== 'mesa') return false; const r = exacta(s); return r && ambigua(r); });
          if (lista) return paso(lista, '🧑‍🍳 Con las manos vacías, toca la mesa para armar el plato', 'armar el plato (con las manos vacías)');
          const asg = repartir(enCocina(), pedidosVivos());
          /* lo que falta, empezando por lo que hay que picar o cocinar; solo si queda una tabla o estufa libre para eso */
          const puesto = (k) => { const [id, e] = k.split(':'); return e === 'chopped' ? 'tabla' : e === 'cooked' ? (COOK_ING[id] === 'oven' ? 'horno' : 'estufa') : null; };
          const hayLibre = (t) => !t || delTipo(t).some((s) => !s.item);
          for (const a of asg) {
            const k = a.falta.slice().sort((x, y) => (x.endsWith(':raw') ? 1 : 0) - (y.endsWith(':raw') ? 1 : 0)).find((x) => hayLibre(puesto(x)));
            if (k) { const id = k.split(':')[0]; return paso(stations.find((s) => s.type === 'caja' && s.extra.id === id), `${EMO[id]} Toma ${NOM[id].toLowerCase()} de su caja`, 'tomar ' + NOM[id].toLowerCase()); }
          }
          const enProceso = stations.filter((s) => s.item && ((s.type === 'tabla' && s.item.st === 'raw') || ((s.type === 'estufa' || s.type === 'horno') && s.item.st !== 'burnt')));
          if (enProceso.length) { const s = masCerca(enProceso); return paso(s, s.type === 'tabla' ? '🔪 Quédate cerca de la tabla: se está picando' : '⏳ Espera: se está cocinando', '', { espera: true }); }
          return null;
        }
        const siguientePaso = () => (G.held ? pasoConItem(G.held) : pasoLibre());

        let acumGuia = 0;
        function flechaBorde(st) {
          const w = wrap.clientWidth, hh = wrap.clientHeight; if (!w || !hh) return false;
          camera.updateMatrixWorld(); _v.set(st.x, 1.2, st.z).project(camera);
          const sx = (_v.x * .5 + .5) * w, sy = (-_v.y * .5 + .5) * hh, l = 28, r = w - 28, t = 100, bo = hh - 130;
          if (sx >= l && sx <= r && sy >= t && sy <= bo) return false;
          const cx = w / 2, cy = (t + bo) / 2, dx = sx - cx, dy = sy - cy;
          const k = Math.min(dx > 0 ? (r - cx) / dx : dx < 0 ? (l - cx) / dx : 1e9, dy > 0 ? (bo - cy) / dy : dy < 0 ? (t - cy) / dy : 1e9);
          flechaEl.style.transform = `translate(${(cx + dx * k).toFixed(1)}px,${(cy + dy * k).toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`;
          return true;
        }
        function guiar(dt) {
          const umbral = S.turnos < 1 ? 3.5 : 8; let hay = null;
          if (G.mode === 'juego') {
            G.idle += dt; acumGuia += dt;
            if (G.idle >= umbral) {
              if (G.idle - dt < umbral) acumGuia = 1;
              if (acumGuia >= .2) { acumGuia = 0; try { GU.paso = siguientePaso(); } catch (e) { console.error(e); GU.paso = null; } }
              hay = GU.paso;
            } else GU.paso = null;
          } else GU.paso = null;
          GU.q = !!(hay && hay.st);
          if (GU.q) { GU.st = hay.st; if (mk.st !== hay.st) colocarMarca(hay.st); }
          GU.v += ((GU.q ? 1 : 0) - GU.v) * (1 - Math.exp(-9 * dt));
          const v = GU.v; mk.g.visible = v > .02;
          if (mk.g.visible) {
            const pul = reduce ? .5 : .5 + .5 * Math.sin(tiempo * 5), f = reduce ? 1 : (tiempo * 1.1) % 1;
            mk.matAnillo.opacity = v * (.6 + .35 * pul); mk.matOnda.opacity = v * (1 - f) * .75; mk.onda.scale.set(1 + f * .3, 1 + f * .3, 1);
            mk.matCol.opacity = v * (.7 + .3 * pul); mk.matDisco.opacity = v * (.65 + .35 * pul); mk.flecha.material.opacity = v;
            mk.flecha.position.y = (mk.flecha.userData.y || 3) + (reduce ? 0 : Math.sin(tiempo * 5) * .14);
          }
          const cerca = GU.q && target === hay.st;
          if (GU.q) { const t = cerca && !hay.espera ? '✋ Toca ahora para ' + hay.cerca : hay.lejos; if (t !== GU.texto) { GU.texto = t; guiaEl.textContent = t; } }
          guiaEl.classList.toggle('on', GU.q);
          act.classList.toggle('pulsa', GU.q && cerca && !hay.espera);
          flechaEl.classList.toggle('on', GU.q && !cerca && !hay.espera && flechaBorde(hay.st));
        }

        /* ---------- bucle ---------- */
        let tiempo = 0, aviso = 0;
        const chocan = (nx, nz) => {
          const r = .36; if (nx < -9.5 || nx > 9.5 || nz < -2.55 || nz > 4.7) return true;
          for (const st of stations) { if (nx > st.x - st.hw - r && nx < st.x + st.hw + r && nz > st.z - st.hd - r && nz < st.z + st.hd + r) return true; }
          return false;
        };
        function actualizarJugadora(dt) {
          let ix = jv.x, iz = jv.y;
          if (Math.hypot(ix, iz) < .18) { ix = iz = 0; ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0); iz = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0); }
          let l = Math.hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; l = 1; }
          if (G.mode !== 'juego') { ix = iz = 0; l = 0; }
          const sp = 5.3, k = 1 - Math.exp(-14 * dt);
          p.vx += (ix * sp - p.vx) * k; p.vz += (iz * sp - p.vz) * k;
          let nx = p.x + p.vx * dt, nz = p.z + p.vz * dt;
          if (!chocan(nx, p.z)) p.x = nx; else p.vx = 0; if (!chocan(p.x, nz)) p.z = nz; else p.vz = 0;
          const v = Math.hypot(p.vx, p.vz);
          if (l > .1) { p.fx = ix / l; p.fz = iz / l; const ty = Math.atan2(p.fx, p.fz); let d = ty - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d * (1 - Math.exp(-16 * dt)); }
          p.t += dt * (2 + v * 1.9); const sw = Math.sin(p.t) * Math.min(1, v / 3.5);
          const m = p.mesh, u = m.userData; m.position.set(p.x, Math.abs(Math.sin(p.t)) * .06 * Math.min(1, v / 3.5), p.z); m.rotation.y = p.yaw;
          u.piernas[0].rotation.x = sw * .9; u.piernas[1].rotation.x = -sw * .9;
          const sost = G.held ? 1 : 0; p.arms += (sost - p.arms) * (1 - Math.exp(-12 * dt));
          const trab = p.work ? Math.sin(tiempo * 16) * .5 : 0;
          u.brazos[0].rotation.x = -sw * .8 * (1 - p.arms) - p.arms * 1.25 + trab; u.brazos[1].rotation.x = sw * .8 * (1 - p.arms) - p.arms * 1.25 - trab;
          u.brazos[0].rotation.z = p.arms * -.1; u.brazos[1].rotation.z = p.arms * .1;
          u.cabeza.rotation.y = Math.sin(tiempo * 1.3) * .05;
        }
        function actualizarEstaciones(dt) {
          p.work = 0;
          for (const st of stations) {
            if (st.type === 'tabla') {
              const it = st.item;
              if (it && it.st === 'raw') {
                const cerca = Math.hypot(p.x - st.x, p.z - st.z) < 2.3;
                if (cerca) { st.prog += dt / 2.5; p.work = 1; st.knife.rotation.z = Math.sin(tiempo * 16) * .35; st.knife.position.y = 1.05 + Math.abs(Math.sin(tiempo * 16)) * .07; st.acc = (st.acc || 0) + dt; if (st.acc > .22) { st.acc = 0; chispa(emojiTex('·'), st.x, 1.25, st.z, { size: .16, vy: 1.4, vx: (Math.random() - .5) * 1.2, life: .5, op: .0 }); if (!reduce) chispa(humoTex(), st.x + (Math.random() - .5) * .4, 1.15, st.z, { size: .22, vy: .9, life: .5, op: .7 }); ctx.beep(300 + Math.random() * 80, .03, 'square', .02); } }
                st.bar.set(st.prog, 0x2f6bff, itemEmo(it));
                if (st.prog >= 1) { it.st = 'chopped'; ponerMesh(st, it); st.bar.hide(); st.knife.rotation.z = 0; st.knife.position.y = 1.05; ctx.beep(760, .1, 'sine', .06); confeti(st.x, 1.3, st.z, ['✨'], 5); }
              } else if (!it) { st.knife.rotation.z = 0; st.knife.position.y = 1.05; }
            } else if (st.type === 'mesa') {
              const rx = exacta(st);
              if (rx && ambigua(rx)) st.bar.set(1, 0x4cc46a, rx.emo); else if (st.bar.g.visible) st.bar.hide();
            } else if (st.type === 'estufa' || st.type === 'horno') {
              const it = st.item; let encendido = false;
              if (it) {
                it.t += dt; encendido = true;
                const listoSt = it.k === 'dish' ? 'ready' : 'cooked', crudoSt = it.k === 'dish' ? 'rawdish' : 'raw';
                if (it.st === crudoSt) { st.bar.set(it.t / st.cookT, 0xf59a3a, itemEmo(it)); if (it.t >= st.cookT) { it.st = listoSt; ponerMesh(st, it); ctx.beep(1040, .14, 'sine', .07); confeti(st.x, 1.5, st.z, ['✨', '😋'], 5); } }
                else if (it.st === listoSt) {
                  const rest = st.cookT + st.burnT - it.t; st.bar.set(rest / st.burnT, rest < 2.4 ? (Math.sin(tiempo * 16) > 0 ? 0xe8483c : 0xffb4ab) : 0x4cc46a, itemEmo(it));
                  if (rest < 2.4) { aviso += dt; if (aviso > .4) { aviso = 0; ctx.beep(900, .06, 'square', .04); if (!reduce) chispa(emojiTex('❗'), st.x, 2.3, st.z + .2, { size: .5, vy: .3, life: .45 }); } }
                  if (rest <= 0) { it.st = 'burnt'; ponerMesh(st, it); ctx.beep(150, .4, 'sawtooth', .06); toast('¡Se quemó!'); }
                } else if (it.st === 'burnt') { st.bar.set(1, 0x222018, '💨'); if (Math.random() < dt * 4 && !reduce) chispa(humoTex(), st.x + (Math.random() - .5) * .3, 1.2, st.z, { size: .5, vy: .9, life: 1.1, grow: 1.5, op: .8 }); }
                if (!reduce && it.st !== 'burnt' && Math.random() < dt * 3) chispa(humoTex(), st.x + (st.type === 'estufa' ? -.3 : 0) + (Math.random() - .5) * .3, 1.2, st.z, { size: .3, vy: .8, life: .9, grow: 1.4, op: .45 });
              } else if (st.bar.g.visible) st.bar.hide();
              if (st.flama) st.flama.material.opacity = encendido ? .55 + Math.sin(tiempo * 14) * .25 : 0;
              if (st.vid) st.vid.material.opacity = encendido ? .55 + Math.sin(tiempo * 9) * .15 : .15;
            }
            const es = (st === target && G.mode === 'juego') || (GU.q && st === GU.st);
            st.hl.material.opacity += ((es ? .45 + Math.sin(tiempo * 7) * .12 : 0) - st.hl.material.opacity) * (1 - Math.exp(-18 * dt));
          }
        }
        function actualizarClientes(dt) {
          for (const c of G.clientes.slice()) {
            c.nace += dt; const m = c.mesh, e = ease(c.nace / .5);
            if (!c.sale) {
              m.position.y = -1.4 * (1 - e); m.rotation.y = 0; c.pat -= dt; const f = Math.max(0, c.pat / c.max);
              c.bar.g.position.set(c.x, 2.85 + m.position.y, c.z + .35); c.bar.set(f, f < .3 ? 0xe8483c : f < .6 ? 0xf5b03a : 0x4cc46a);
              if (c.cbar) { c.cbar.style.transform = 'scaleX(' + f + ')'; c.card.classList.toggle('urge', f < .28); }
              if (f < .3 && c.mesh.userData.matCara.map !== cara('enojo', c.mesh.userData.skin)) mood(c.mesh, 'enojo');
              m.userData.brazos[0].rotation.x = 0; m.userData.cabeza.rotation.z = Math.sin(tiempo * 1.7 + c.slot) * .04;
              if (c.pat <= 0) { c.sale = 'enojo'; c.saleT = 0; G.lost++; mood(m, 'enojo'); confeti(c.x, 2.8, c.z, ['😠', '💢'], 4); ctx.beep(160, .3, 'sawtooth', .05); if (c.card) c.card.classList.add('fuera'); }
            } else {
              c.saleT += dt;
              if (c.sale === 'feliz') { m.position.y = Math.abs(Math.sin(c.saleT * 9)) * .35 * Math.max(0, 1 - c.saleT / 1.0); m.userData.brazos.forEach((a, i) => { a.rotation.x = -2.6 + Math.sin(tiempo * 14 + i) * .3; }); }
              c.bar.hide(); c.burbuja.visible = false;
              if (c.saleT > (c.sale === 'feliz' ? 1.2 : .9)) { const s = ease((c.saleT - (c.sale === 'feliz' ? 1.2 : .9)) / .4); m.position.y = -1.6 * s; if (s >= 1) quitarCliente(c); }
            }
          }
        }
        function actualizar(dt) {
          tiempo += dt;
          if (G.mode === 'juego') {
            G.t -= dt; hud();
            G.spawnT -= dt; const tope = Math.min(4, 1 + Math.ceil(S.level / 2));
            if (G.spawnT <= 0 && G.t > 10 && G.clientes.filter((c) => !c.sale).length < tope) { nuevoCliente(); G.spawnT = Math.max(9, 18 - S.level * 1.2) + Math.random() * 3; }
            if (G.t <= 0) terminar();
          }
          const activo = G.mode === 'juego' || G.mode === 'cuenta' || G.mode === 'intro' || G.mode === 'fin';
          const dtj = G.mode === 'pausa' ? 0 : dt;
          actualizarJugadora(dtj);
          if (G.mode === 'juego') { target = cercano(); actualizarEstaciones(dt); } else { target = null; if (G.mode !== 'pausa') actualizarEstaciones(0); }
          if (activo || G.mode === 'pausa') actualizarClientes(G.mode === 'pausa' ? 0 : dt);
          actualizarFx(dt);
          const luces = scene.userData.luces; if (luces) luces.forEach((b, i) => { const s = 1 + Math.sin(tiempo * 2 + i) * .18; b.scale.setScalar(s); });
          bars.forEach((b) => { if (b.g.visible) b.g.quaternion.copy(camera.quaternion); });
          colocarCamara(dt);
          guiar(dt);
        }
        ctx.loop((dt) => { actualizar(dt); renderer.render(scene, camera); });

        wrap.__dbg = { guiar, siguientePaso, GU, mk, over: (v) => { cam.over = v; colocarCamara(0, true); }, sim: (sec) => { for (let t = 0; t < sec; t += .05) actualizar(.05); }, render: () => renderer.render(scene, camera), RECS, REC, G, p, S, stations, interactuar, sostener, nuevoCliente, presentar, cuenta, terminar, THREE, camera, ponerMesh, redibujarMesa };
        disposeAll = () => {
          try { ro.disconnect(); } catch (e) {}
          disposables.forEach((d) => { try { d.dispose(); } catch (e) {} });
          try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) {}
        };
        hacerThumbs();
        presentar();
      }
    }
  });
})();
