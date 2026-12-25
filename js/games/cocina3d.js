/* Cocina 3D de Antonia: una cocina chilena en 3D, con personaje */
(function () {
  const A = Antonia, { h, rnd, pick } = A.util;
  const KEY = 'antonia.cocina3d.v1';
  const TURNO = 150, MAXLV = 8;
  const durTurno = (lv) => TURNO + (lv - 1) * 12;
  const metaTurno = (lv) => 36 + lv * 26;

  /* ---------- datos ---------- */
  const EMO = { tomate: '🍅', cebolla: '🧅', palta: '🥑', limon: '🍋', pescado: '🐟', carne: '🥩', zapallo: '🎃', harina: '🌾', pan: '🥖', vienesa: '🌭', mote: '🥣', huesillo: '🍑', cordero: '🐑',
    papa: '🥔', choclo: '🌽', porotos: '🫘', queso: '🧀', huevo: '🥚', leche: '🥛', manjar: '🍯', bistec: '🍖', chorizo: '🥓', jamon: '🐖', machas: '🦪', cilantro: '🌿' };
  const NOM = { tomate: 'Tomate', cebolla: 'Cebolla', palta: 'Palta', limon: 'Limón', pescado: 'Pescado', carne: 'Carne molida', zapallo: 'Zapallo', harina: 'Harina', pan: 'Pan', vienesa: 'Vienesa', mote: 'Mote', huesillo: 'Huesillo', cordero: 'Cordero',
    papa: 'Papa', choclo: 'Choclo', porotos: 'Porotos', queso: 'Queso', huevo: 'Huevo', leche: 'Leche', manjar: 'Manjar', bistec: 'Bistec', chorizo: 'Chorizo', jamon: 'Jamón', machas: 'Machas', cilantro: 'Cilantro' };
  /* 17 cajas al frente y 4 a cada lado (las paredes dejan pasillo para dar la vuelta a la fila central) */
  const CAJAS_FRENTE = ['tomate', 'cebolla', 'palta', 'limon', 'cilantro', 'papa', 'choclo', 'zapallo', 'carne', 'bistec', 'pescado', 'machas', 'porotos', 'queso', 'huevo', 'leche', 'cordero'];
  const CAJAS_IZQ = ['pan', 'harina', 'manjar', 'mote'];
  const CAJAS_DER = ['vienesa', 'chorizo', 'jamon', 'huesillo'];
  const CHOP = ['tomate', 'cebolla', 'palta', 'zapallo', 'carne', 'pescado', 'limon', 'papa', 'choclo', 'queso', 'cilantro'];
  const COOK_ING = { vienesa: 'stove', bistec: 'stove', chorizo: 'stove', cordero: 'oven' };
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
    R('ceviche', 'Ceviche', 2, 34, [['pescado', 'chopped'], ['limon', 'chopped'], ['cebolla', 'chopped']], null, '🐟'),
    R('humitas', 'Humitas', 4, 36, [['choclo', 'chopped'], ['choclo', 'chopped'], ['cebolla', 'chopped']], 'stove', '🫔'),
    R('papas', 'Pastel de papas', 4, 38, [['carne', 'chopped'], ['papa', 'chopped'], ['cebolla', 'chopped']], 'oven', '🥧'),
    R('charquican', 'Charquicán', 4, 46, [['carne', 'chopped'], ['papa', 'chopped'], ['zapallo', 'chopped'], ['huevo', 'raw']], 'stove', '🍳'),
    R('pchoclo', 'Pastel de choclo', 5, 50, [['carne', 'chopped'], ['cebolla', 'chopped'], ['choclo', 'chopped'], ['huevo', 'raw']], 'oven', '🌽'),
    R('cazuela', 'Cazuela', 5, 52, [['carne', 'chopped'], ['papa', 'chopped'], ['zapallo', 'chopped'], ['choclo', 'chopped']], 'stove', '🍲'),
    R('porotos', 'Porotos granados', 5, 48, [['porotos', 'raw'], ['choclo', 'chopped'], ['zapallo', 'chopped'], ['cebolla', 'chopped']], 'stove', '🫘'),
    R('machas', 'Machas a la parmesana', 6, 42, [['machas', 'raw'], ['queso', 'chopped']], 'oven', '🦪'),
    R('caldillo', 'Caldillo de congrio', 5, 52, [['pescado', 'chopped'], ['papa', 'chopped'], ['cebolla', 'chopped'], ['cilantro', 'chopped']], 'stove', '🐟'),
    R('paila', 'Paila marina', 6, 54, [['machas', 'raw'], ['pescado', 'chopped'], ['cebolla', 'chopped'], ['cilantro', 'chopped']], 'stove', '🦐'),
    R('pantrucas', 'Pantrucas', 4, 50, [['harina', 'raw'], ['carne', 'chopped'], ['papa', 'chopped'], ['zapallo', 'chopped']], 'stove', '🍜'),
    R('curanto', 'Curanto en olla', 7, 64, [['machas', 'raw'], ['papa', 'chopped'], ['chorizo', 'cooked'], ['carne', 'chopped']], 'stove', '🥘'),
    R('cordero', 'Cordero al palo', 8, 70, [['cordero', 'cooked'], ['papa', 'chopped'], ['tomate', 'chopped']], null, '🍖'),
    R('asado', 'Asado con ensalada', 5, 62, [['bistec', 'cooked'], ['chorizo', 'cooked'], ['vienesa', 'cooked'], ['tomate', 'chopped']], null, '🔥'),
    R('chorrillana', 'Chorrillana', 5, 58, [['papa', 'chopped'], ['bistec', 'cooked'], ['cebolla', 'chopped'], ['huevo', 'raw']], 'stove', '🍟')
  ];
  RECS.sort((a, b) => a.lvl - b.lvl);
  RECS.forEach((r) => { r.time = Math.round((34 + 8 * r.req.length + (r.cook ? 7 : 0))); });
  const REC = {}; RECS.forEach((r) => (REC[r.id] = r));
  const ESTADO = { chopped: 'picado', cooked: 'cocido', burnt: 'quemado', rawdish: 'crudo', ready: 'listo', raw: '' };
  /* punto de cocción: jugoso paga menos, a punto paga más; un toque final (cilantro o limón) suma otro poco */
  const QM = { jugoso: .85, punto: 1.2, cocido: 1 };
  const calidad = (it) => { const a = (it.pre || []).slice(); if (it.q) a.push(QM[it.q]); const m = a.length ? a.reduce((x, y) => x + y, 0) / a.length : 1; return m * (it.toque ? 1.1 : 1); };
  const FLAM = ['estufa', 'horno', 'tabla', 'mesa'], IGN = 7, SPREAD = 6.5, ALCANCE = 3.3;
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
  .c3 .oc{position:relative}
  .c3 .oc .mn{position:absolute;left:-5px;top:-7px;width:18px;height:18px;border-radius:50%;background:#2f6bff;color:#f1f6ff;border:2px solid #0a1b4d;font-style:normal;font-weight:800;font-size:.62rem;line-height:14px;text-align:center;z-index:1}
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
  .c3 .salto{position:absolute;right:calc(18px + 92px + 14px + var(--sr,0px));bottom:calc(30px + var(--sb,0px));width:62px;height:62px;border-radius:50%;border:3px solid #0a1b4d;background:#9cc9ff;color:#0a1b4d;box-shadow:3px 3px 0 #0a1b4d;font-size:1.6rem;display:grid;place-items:center;touch-action:none;transition:transform 120ms var(--o),box-shadow 120ms var(--o)}
  .c3 .salto:active{transform:translate(2px,2px) scale(.96);box-shadow:1px 1px 0 #0a1b4d}
  .c3 .salto small{position:absolute;bottom:-19px;font-size:.68rem;font-weight:800;color:#0a1b4d;left:-8px;right:-8px;text-align:center}
  .c3.short .salto{width:50px;height:50px;font-size:1.3rem;right:calc(18px + 72px + 12px + var(--sr,0px));bottom:calc(20px + var(--sb,0px))}
  .c3.short .salto small{display:none}
  .c3{-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
  .c3.full{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;min-height:0;max-width:none;margin:0;border:0;border-radius:0;box-shadow:none;z-index:9999;--st:env(safe-area-inset-top,0px);--sr:env(safe-area-inset-right,0px);--sb:env(safe-area-inset-bottom,0px);--sl:env(safe-area-inset-left,0px)}
  .c3.full.rot{transform-origin:0 0;--st:env(safe-area-inset-right,0px);--sr:env(safe-area-inset-bottom,0px);--sb:env(safe-area-inset-left,0px);--sl:env(safe-area-inset-top,0px)}
  html.c3-bloq,html.c3-bloq body{overflow:hidden!important;overscroll-behavior:none;height:100%}
  @media (max-height:520px){.c3:not(.full){min-height:0;height:calc(100vh - 84px)}}
  @media (max-width:700px){.c3:not(.full){border-radius:16px;box-shadow:4px 4px 0 #0a1b4d}}
  .c3 .top{left:calc(10px + var(--sl,0px));right:calc(10px + var(--sr,0px));top:calc(10px + var(--st,0px))}
  .c3 .ords{left:calc(10px + var(--sl,0px));right:calc(10px + var(--sr,0px));top:calc(62px + var(--st,0px))}
  .c3 .joy{left:var(--sl,0px);bottom:var(--sb,0px)}
  .c3 .act{right:calc(18px + var(--sr,0px));bottom:calc(18px + var(--sb,0px))}
  .c3.full .ov{padding:calc(14px + var(--st,0px)) calc(14px + var(--sr,0px)) calc(14px + var(--sb,0px)) calc(14px + var(--sl,0px))}
  .c3 .llevo{bottom:calc(14px + var(--sb,0px))}
  .c3 .btn-p{flex:none;touch-action:manipulation}
  .c3.narrow .top{gap:6px}
  .c3.narrow .btn-p{width:36px;height:36px;font-size:.92rem}
  .c3.narrow .pill{padding:4px 9px;font-size:.82rem}
  .c3.narrow .meta small span:first-child{display:none}
  .c3.narrow .meta small{justify-content:flex-end}
  .c3.short .top{top:calc(6px + var(--st,0px))}
  .c3.short .btn-p{width:34px;height:34px;font-size:.88rem}
  .c3.short .pill{padding:3px 9px;font-size:.8rem}
  .c3.short .meta{padding:2px 8px 4px}
  .c3.short .ords{top:calc(46px + var(--st,0px));gap:6px}
  .c3.short .ords{flex-direction:column;align-items:flex-start;right:auto;width:160px;gap:5px}
  .c3.short .oc{max-width:none;width:100%;flex:none;display:grid;grid-template-columns:36px 1fr;column-gap:6px;align-items:center;text-align:left;padding:3px 6px 4px 4px}
  .c3.short .oc img.dish,.c3.short .oc .dish.emo{grid-row:1/4;grid-column:1;width:34px;height:34px;line-height:34px;margin:0}
  .c3.short .oc>b{grid-column:2;font-size:.64rem;margin:0}
  .c3.short .oc .ing{grid-column:2;justify-content:flex-start;margin:0 0 2px;font-size:.7rem}
  .c3.short .oc .pac{grid-column:2}
  .c3.short .oc .mn{left:-6px;top:-6px}
  .c3.short .act{width:72px;height:72px;font-size:1.9rem;bottom:calc(14px + var(--sb,0px))}
  .c3.short .act small{display:none}
  .c3.short .guia{bottom:calc(60px + var(--sb,0px));font-size:.8rem;padding:5px 11px}
  .c3.short .llevo{bottom:calc(10px + var(--sb,0px));padding:3px 12px}
  .c3.short .joy .hint{width:72px;height:72px;left:24px;bottom:16px}
  .c3.short .tarj{padding:12px 14px;width:min(100%,520px)}
  .c3.short .tarj h2{font-size:1.25rem}
  .c3.short .tarj .fila{position:static;background:none}
  .c3.short .cuenta b{font-size:4.6rem}
  .c3.short .toast{top:40%}
  .c3 .vista{display:flex;gap:6px;margin:-2px 0 10px}
  .c3 .vista button{flex:1 1 0;border:2px solid #0a1b4d;border-radius:10px;background:#bfe0ff;color:#0a1b4d;font-weight:800;font-size:.76rem;padding:7px 6px;min-height:38px;line-height:1.1;box-shadow:2px 2px 0 #0a1b4d}
  .c3 .vista button.on{background:#2f6bff;color:#f1f6ff}
  .c3 .vtip{display:none;margin:-4px 0 8px;font-size:.72rem;font-weight:700;opacity:.7}
  @media (pointer:coarse){.c3 .vtip{display:block}}
  @media (pointer:fine){.c3 .vr,.c3 .brot{display:none}}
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
  .c3 .guia{position:absolute;left:50%;bottom:calc(124px + var(--sb,0px));transform:translateX(-50%) translateY(10px);width:max-content;max-width:calc(100% - 28px);background:#ffe27a;color:#0a1b4d;border:2.5px solid #0a1b4d;border-radius:16px;padding:7px 14px;font-weight:800;font-size:.9rem;line-height:1.25;text-align:center;box-shadow:2px 2px 0 #0a1b4d;opacity:0;pointer-events:none;transition:opacity 220ms var(--o),transform 220ms var(--o);z-index:4}
  .c3 .guia.on{opacity:1;transform:translateX(-50%)}
  .c3 .guia em{font-style:normal;margin-right:6px;font-size:1.15rem;vertical-align:-1px}
  .c3 .flecha{position:absolute;left:0;top:0;width:56px;height:56px;margin:-28px 0 0 -28px;pointer-events:none;opacity:0;transition:opacity 200ms var(--o);z-index:4}
  .c3 .flecha.on{opacity:1}
  .c3 .flecha svg{width:100%;height:100%;overflow:visible;animation:c3n 800ms ease-in-out infinite}
  .c3 .act.pulsa{animation:c3p 1000ms ease-out infinite}
  @keyframes c3n{0%,100%{transform:translateX(-4px)}50%{transform:translateX(6px)}}
  @keyframes c3p{0%{box-shadow:4px 4px 0 #0a1b4d,0 0 0 0 #ffd23fee}100%{box-shadow:4px 4px 0 #0a1b4d,0 0 0 18px #ffd23f00}}
  .c3 .tarj .fila.tres{flex-wrap:wrap}
  .c3 .tarj .fila.tres .go.sec{flex:1 1 28%;font-size:.82rem;padding-left:8px;padding-right:8px}
  .c3 .tarj .fila.tres .go.ya{flex:1 1 100%}
  .c3 .hist{display:flex;gap:10px;align-items:center;text-align:left;margin:6px 0 12px}
  .c3 .hist .mapa{flex:none;width:112px;height:auto;max-height:230px}
  .c3 .hist .mapa .late{animation:c3latir 1100ms ease-in-out infinite;transform-box:fill-box;transform-origin:center}
  @keyframes c3latir{50%{transform:scale(1.28)}}
  .c3 .hist .tx{min-width:0;flex:1}
  .c3 .hist .tx p{margin:0 0 8px;font-size:.9rem;line-height:1.35}
  .c3 .hist .tx .peq{margin:6px 0 4px}
  .c3 .chips{display:flex;flex-wrap:wrap;gap:5px}
  .c3 .chips span{background:#fff;border:2px solid #0a1b4d;border-radius:999px;padding:2px 8px;font-weight:800;font-size:.72rem;line-height:1.3}
  .c3 .viaje{font-weight:800;background:#ffe27a;border:2.5px solid #0a1b4d;border-radius:12px;padding:6px 10px;box-shadow:2px 2px 0 #0a1b4d}
  .c3 .mon{margin:2px 0 6px}
  .c3.vest-on>*:not(canvas):not(.ov){visibility:hidden}
  .c3 .ov.ves{background:transparent;place-items:end center;grid-template-columns:minmax(0,1fr);padding:0;overflow:hidden;pointer-events:none}
  .c3 .ves .vp{min-width:0;max-width:100%}
  .c3 .ves .vp{pointer-events:auto;width:min(100%,520px);background:#f1f6ff;border:3px solid #0a1b4d;border-bottom:0;border-radius:20px 20px 0 0;box-shadow:0 -5px 0 #0a1b4d2e;padding:10px 12px calc(12px + var(--sb,0px));animation:c3up 320ms var(--o) both}
  .c3 .ves .vh{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:.98rem}
  .c3 .ves .who{display:flex;gap:4px;background:#dfeaff;border:2.5px solid #0a1b4d;border-radius:999px;padding:2px}
  .c3 .ves .who button{border:0;background:transparent;color:#0a1b4d;font-weight:800;font-size:.84rem;padding:5px 12px;border-radius:999px;min-height:32px;white-space:nowrap}
  .c3 .ves .who button.on{background:#2f6bff;color:#f1f6ff;box-shadow:1px 2px 0 #0a1b4d}
  .c3.narrow .ves .who button{font-size:.76rem;padding:4px 8px;min-height:30px}
  .c3 .ves .vh span{white-space:nowrap;font-weight:800;background:#ffe27a;border:2px solid #0a1b4d;border-radius:999px;padding:2px 10px;font-size:.84rem}
  .c3 .ves .vtabs,.c3 .ves .vopts{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
  .c3 .ves .vtabs::-webkit-scrollbar,.c3 .ves .vopts::-webkit-scrollbar{display:none}
  .c3 .ves .vtabs{padding:2px 1px 8px}
  .c3 .ves .vtabs button{flex:none;border:2.5px solid #0a1b4d;border-radius:999px;background:#fff;color:#0a1b4d;font-weight:800;font-size:.8rem;padding:6px 11px;min-height:36px;white-space:nowrap}
  .c3 .ves .vtabs button.on{background:#2f6bff;color:#f1f6ff;box-shadow:2px 2px 0 #0a1b4d}
  .c3 .ves .vopts{padding:3px 2px 10px}
  .c3 .ves .vo{flex:none;width:78px;display:grid;justify-items:center;gap:3px;border:2.5px solid #0a1b4d;border-radius:14px;background:#fff;color:#0a1b4d;padding:7px 4px 6px;font-weight:800;font-size:.7rem;line-height:1.15;text-align:center;box-shadow:2px 2px 0 #0a1b4d}
  .c3 .ves .vo .sw{width:32px;height:32px;border-radius:50%;border:2.5px solid #0a1b4d;display:grid;place-items:center;font-size:1.05rem;background:#e7eefc}
  .c3 .ves .vo em{font-style:normal;font-size:.68rem;color:#1b47c9}
  .c3 .ves .vo.on{background:#dfeaff;outline:3px solid #2f6bff;outline-offset:1px}
  .c3 .ves .vo.lock em{color:#7a4a00}
  .c3 .ves .vlist{margin:0 -2px}
  .c3 .ves .go{width:100%}
  .c3.short:not(.narrow) .ov.ves{place-items:center end;grid-template-columns:minmax(0,1fr)}
  .c3.short:not(.narrow) .ves .vp{width:min(54%,380px);max-height:100%;overflow:auto;border:3px solid #0a1b4d;border-right:0;border-radius:20px 0 0 20px;padding:8px 10px}
  .c3.short:not(.narrow) .ves .vo{width:70px}
  .c3.short.narrow .ves .vp{padding:8px 10px calc(8px + var(--sb,0px))}
  .c3.short.narrow .ves .vh{margin-bottom:4px}
  .c3.short.narrow .ves .vopts{padding-bottom:6px}
  .c3 .tienda{display:grid;gap:8px;margin:8px 0 4px;text-align:left}
  .c3 .mej{display:grid;grid-template-columns:38px 1fr auto;gap:9px;align-items:center;background:#fff;border:2px solid #0a1b4d;border-radius:12px;padding:8px;box-shadow:2px 2px 0 #0a1b4d}
  .c3 .mej .ic{font-size:1.6rem;text-align:center}
  .c3 .mej b{display:block;font-size:.88rem;line-height:1.15}
  .c3 .mej small{display:block;font-size:.72rem;opacity:.8;line-height:1.25;margin-top:1px}
  .c3 .mej .niv{display:flex;gap:4px;margin-top:5px}
  .c3 .mej .niv i{width:18px;height:7px;border-radius:5px;border:2px solid #0a1b4d;background:#fff}
  .c3 .mej .niv i.on{background:#2f6bff}
  .c3 .mej em{font-style:normal;font-weight:800;font-size:.75rem;color:#1b47c9;text-align:center}
  .c3 .mej button{border:2.5px solid #0a1b4d;border-radius:11px;background:#2f6bff;color:#f1f6ff;font-weight:800;font-size:.88rem;padding:8px 11px;min-height:42px;box-shadow:2px 2px 0 #0a1b4d;white-space:nowrap}
  .c3 .mej button:disabled{background:#d3dcef;color:#0a1b4d88;box-shadow:none;cursor:default}
  @media (prefers-reduced-motion:reduce){.c3 .hist .mapa .late{animation:none}}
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
    how: 'Mueve a Antonia con el joystick (o con las flechas / WASD). Toca el botón de la mano (o la barra espaciadora) para tomar, poner y servir. Toma ingredientes de las cajas, pícalos en la tabla, cocínalos si hace falta, arma el plato en la mesa azul y llévaselo a la mesa del cliente antes de que se aburra. Cuando termine de comer, limpia su mesa para cobrar la propina. Si te quedas sin saber qué hacer, el lugar al que debes ir se ilumina. Cada vez que subes de nivel avanzas por Chile, de norte a sur, y cambia la cocina y los platos. Vigila la barra de cocción: amarilla es jugoso, verde es a punto (¡paga más!) y café es bien cocido; si se pasa se quema y se prende fuego, que se apaga con las manos libres. En la tabla puedes deslizar el dedo para picar más rápido, y un toque final de cilantro o limón sube el pago. Con las monedas puedes mejorar el local o cambiar la ropa de Antonia y de Babita en el vestidor. Toca 🦘 Saltar para saltar; si lo tocas dos veces seguidas, Babita corre a abrazar a Antonia. Ojo con los temblores.',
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
        const suav = (t) => t * t * (3 - 2 * t), c01 = (t) => Math.max(0, Math.min(1, t)), lerp1 = (a, b, t) => a + (b - a) * t;
        const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        let S = { coins: 0, level: 1, best: 0, turnos: 0, visto: false, up: {} };
        try { const g = JSON.parse(localStorage.getItem(KEY) || 'null'); if (g) S = Object.assign(S, g); } catch (e) {}
        S.up = Object.assign({ cuchillo: 0, cocina: 0, salon: 0, zapatos: 0 }, S.up || {});
        const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
        const bonoPropina = () => 1 + .12 * S.up.salon;
        const chopT = () => [2.5, 2.1, 1.8, 1.5][S.up.cuchillo];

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
        const luzAbrazo = new THREE.PointLight(0xff9ec4, 0, 7, 1.5); luzAbrazo.position.set(0, 1.7, 2); scene.add(luzAbrazo); /* se enciende con intensidad solo en el abrazo (siempre existe: así no se recompilan los materiales) */
        /* relleno frío desde el otro lado: suaviza las sombras duras del sol sin apagarlas */
        const relleno = new THREE.DirectionalLight(0xb9d2ff, .55); relleno.position.set(-9, 6, 7); scene.add(relleno);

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
        const sprite = (tex, w, hh, y) => { const s = new THREE.Sprite(trk(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))); s.scale.set(w, hh, 1); s.userData.etq = 1; if (y != null) s.position.y = y; return s; };

        /* ---------- partículas ---------- */
        const fx = [];
        function chispa(tex, x, y, z, o) {
          o = o || {};
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: o.op == null ? 1 : o.op, color: o.color == null ? 0xffffff : o.color }));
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
            else if (mood === 'cierra') { g.beginPath(); g.moveTo(34, 66); g.quadraticCurveTo(44, 73, 54, 66); g.moveTo(74, 66); g.quadraticCurveTo(84, 73, 94, 66); g.stroke(); g.beginPath(); g.moveTo(46, 90); g.quadraticCurveTo(64, 104, 82, 90); g.stroke(); }
            else if (mood === 'enojo') { g.beginPath(); g.arc(44, 66, 6, 0, 7); g.arc(84, 66, 6, 0, 7); g.fill(); g.beginPath(); g.moveTo(28, 46); g.lineTo(56, 56); g.moveTo(100, 46); g.lineTo(72, 56); g.stroke(); g.beginPath(); g.moveTo(46, 98); g.quadraticCurveTo(64, 84, 82, 98); g.stroke(); }
            else { g.beginPath(); g.ellipse(44, 64, 7, 10, 0, 0, 7); g.ellipse(84, 64, 7, 10, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(46, 60, 2.6, 0, 7); g.arc(86, 60, 2.6, 0, 7); g.fill(); if (ch) { g.beginPath(); g.moveTo(35, 56); g.lineTo(27, 49); g.moveTo(38, 52); g.lineTo(34, 44); g.moveTo(93, 56); g.lineTo(101, 49); g.moveTo(90, 52); g.lineTo(94, 44); g.stroke(); g.strokeStyle = '#d4506b'; g.lineWidth = 7; } g.beginPath(); g.moveTo(46, 90); g.quadraticCurveTo(64, 104, 82, 90); g.stroke(); }
          });
          return (caras[k] = trk(t));
        }
        /* sombra blanda de contacto: oscurece el suelo justo bajo los pies */
        let blobMat = null, blobGeo = null;
        function blobSombra(r) {
          if (!blobMat) {
            blobGeo = trk(new THREE.PlaneGeometry(1, 1));
            blobMat = trk(new THREE.MeshBasicMaterial({ map: trk(canvasTex(THREE, 64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(10,24,70,.9)'); gr.addColorStop(.55, 'rgba(10,24,70,.45)'); gr.addColorStop(1, 'rgba(10,24,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); })), transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
          }
          const m = new THREE.Mesh(blobGeo, blobMat); m.rotation.x = -Math.PI / 2; m.scale.set(r * 2, r * 2, 1); m.position.y = .04; m.renderOrder = 2; return m;
        }
        function persona(o) {
          const ch = !!o.chica;
          const g = new THREE.Group(), skinM = lam(o.skin), shirt = lam(o.shirt), pants = lam(o.pants || 0x24366b);
          const piernas = [], brazos = [];
          [-1, 1].forEach((s) => {
            const p = new THREE.Group(); p.position.set(s * (ch ? .17 : .19), .62, 0);
            const l = box(ch ? .28 : .32, .5, ch ? .3 : .34, pants, 0, -.25, 0); const zap = box(ch ? .31 : .35, .14, ch ? .38 : .42, lam(o.zap || 0xf1f6ff), 0, -.57, .03); p.add(l, zap); g.add(p); piernas.push(p);
            const a = new THREE.Group(); a.position.set(s * (ch ? .49 : .54), 1.5, 0);
            const aw = ch ? .22 : .26;
            const br = box(aw, .64, ch ? .24 : .28, o.apron ? skinM : shirt, 0, -.28, 0); const manga = box(aw + .02, .26, ch ? .26 : .3, shirt, 0, -.04, 0); const mano = sph(ch ? .12 : .14, skinM, 0, -.64, 0);
            a.add(br, manga, mano); g.add(a); brazos.push(a);
          });
          g.add(box(ch ? .72 : .82, .92, ch ? .4 : .44, shirt, 0, 1.08, 0));
          if (o.apron && ch) {
            const az = lam(o.ap1 || 0x2f6bff), azo = lam(o.ap2 || 0x1b47c9);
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
          } else if (o.pelo === 'coleta' || o.pelo === 'mono' || o.pelo === 'bob') {
            /* peinados de Antonia: comparten la parte de arriba y el flequillo */
            cabeza.add(box(.8, .2, .8, hairM, 0, .33, -.02));
            cabeza.add(box(.76, .13, .07, hairM, 0, .285, .375), box(.18, .22, .07, hairM, -.29, .22, .375));
            cabeza.add(box(.1, .14, .05, lam(0x2f6bff), .3, .2, .41));
            if (o.pelo === 'bob') { cabeza.add(box(.82, .62, .13, hairM, 0, .0, -.41)); cabeza.add(box(.1, .48, .44, hairM, -.41, .08, -.14), box(.1, .48, .44, hairM, .41, .08, -.14)); }
            else { cabeza.add(box(.82, .5, .13, hairM, 0, .1, -.41)); cabeza.add(box(.1, .4, .4, hairM, -.41, .16, -.16), box(.1, .4, .4, hairM, .41, .16, -.16)); }
            if (o.pelo === 'coleta') { cabeza.add(box(.18, .86, .18, hairM, 0, -.2, -.6)); cabeza.add(box(.22, .1, .22, lam(0x2f6bff), 0, .2, -.52)); }
            if (o.pelo === 'mono') { cabeza.add(sph(.23, hairM, 0, .52, -.26)); cabeza.add(box(.24, .08, .24, lam(0x2f6bff), 0, .36, -.26)); }
          } else if (o.pelo !== 'calvo') {
            cabeza.add(box(.78, .22, .78, hairM, 0, .32, -.02)); cabeza.add(box(.78, o.pelo === 'largo' ? .72 : .4, .16, hairM, 0, o.pelo === 'largo' ? -.1 : .12, -.32));
            if (o.pelo === 'largo') { cabeza.add(box(.14, .5, .5, hairM, -.38, .02, -.08)); cabeza.add(box(.14, .5, .5, hairM, .38, .02, -.08)); }
            if (o.pelo === 'cola') { cabeza.add(sph(.15, hairM, 0, .22, -.5)); cabeza.add(box(.14, .5, .14, hairM, 0, -.1, -.48)); }
          }
          if (o.sombrero === 'chef' || o.sombrero === 'chefazul') {
            const ch2 = new THREE.Group(), az = o.sombrero === 'chefazul'; const w = lam(az ? 0x3d7bff : 0xffffff);
            ch2.add(cyl(.38, .38, .42, w, 24, 0, .56, 0)); ch2.add(sph(.46, w, 0, .96, 0, 1, .7, 1)); ch2.add(sph(.28, w, .24, .98, .1)); ch2.add(sph(.28, w, -.24, .98, -.08)); ch2.add(cyl(.385, .385, .1, lam(az ? 0xf1f6ff : 0x2f6bff), 24, 0, .38, 0));
            if (o.pelo !== 'calvo') ch2.position.y = .07; cabeza.add(ch2);
          } else if (o.sombrero === 'boina') {
            const bo = lam(o.gcol || 0x1b47c9); cabeza.add(cyl(.5, .46, .13, bo, 24, .06, .45, 0), cyl(.44, .5, .08, bo, 24, .06, .38, 0), sph(.05, bo, .06, .53, 0));
          } else if (o.sombrero === 'panuelo') {
            const pa = lam(o.gcol || 0x2f6bff); cabeza.add(box(.84, .14, .84, pa, 0, .33, 0), box(.82, .1, .82, pa, 0, .42, 0), box(.2, .2, .16, pa, .0, .3, -.48), box(.1, .3, .06, pa, -.1, .12, -.52), box(.1, .26, .06, pa, .1, .14, -.52));
          } else if (o.sombrero === 'gorra') {
            const go = lam(o.gcol || 0x2f6bff); cabeza.add(box(.82, .22, .82, go, 0, .4, 0), box(.82, .06, .42, go, 0, .32, .58), box(.16, .05, .16, lam(0xf1f6ff), 0, .52, .0));
          } else if (o.sombrero === 'chupalla') {
            const pj = lam(0xe6c98a); cabeza.add(cyl(.8, .8, .05, pj, 30, 0, .42, 0), cyl(.34, .4, .34, pj, 22, 0, .6, 0), cyl(.405, .405, .1, lam(o.gcol || 0x1b47c9), 22, 0, .47, 0));
          } else if (o.sombrero === 'lana') {
            const la = lam(o.gcol || 0x2f6bff); cabeza.add(sph(.47, la, 0, .38, -.02, 1, .85, 1), box(.84, .16, .84, lam(0xf1f6ff), 0, .3, 0), sph(.13, lam(0xf1f6ff), 0, .84, 0));
          }
          if (o.aros) { const or = lam(0xf0c24a); cabeza.add(sph(.075, or, -.4, -.14, .06), sph(.075, or, .4, -.14, .06)); }
          if (o.gorro) { cabeza.add(box(.8, .2, .8, lam(o.gorro), 0, .38, 0)); cabeza.add(box(.8, .06, .36, lam(o.gorro), 0, .3, .5)); }
          if (o.lentes) { const lm = lam(0x0a1b4d); cabeza.add(box(.24, .2, .03, lm, -.17, .04, .37), box(.24, .2, .03, lm, .17, .04, .37), box(.12, .04, .03, lm, 0, .06, .37)); }
          const sombra = blobSombra(ch ? .72 : .8); g.add(sombra);
          g.userData = { piernas, brazos, cabeza, matCara, skin: o.skin, chica: ch, sombra };
          return g;
        }
        const mood = (p, m) => { p.userData.md = m; p.userData.matCara.map = cara(m, p.userData.skin, p.userData.chica); p.userData.matCara.needsUpdate = true; };
        function parpadear(m, dt) { /* de vez en cuando cierran los ojos un instante */
          const u = m && m.userData; if (!u || !u.matCara || reduce) return;
          const md = u.md || 'neutral'; if (md === 'feliz' || md === 'enojo') { u.bc = 0; return; }
          if (u.bc > 0) { u.bc -= dt; if (u.bc <= 0) { u.bc = 0; mood(m, md); } return; }
          u.bt = (u.bt == null ? .8 + Math.random() * 3 : u.bt) - dt;
          if (u.bt <= 0) { u.bt = 2.4 + Math.random() * 3.6; u.bc = .13; u.matCara.map = cara('cierra', u.skin, u.chica); u.matCara.needsUpdate = true; }
        }

        /* ---------- ingredientes y platos en 3D ---------- */
        const COL = { tomate: 0xe8483c, cebolla: 0xd8b4e6, palta: 0x6aa84a, limon: 0xf4d34e, pescado: 0x9cc0ea, carne: 0xe58a8a, zapallo: 0xf59a3a, harina: 0xf6f0e4, pan: 0xe3b06a, vienesa: 0xd9544f, mote: 0xe9dcb4, huesillo: 0xf29a52,
          papa: 0xc9a06a, choclo: 0xf2cf45, porotos: 0xd88a8a, queso: 0xf8d65a, huevo: 0xfaf3e0, leche: 0xf8fbff, manjar: 0x9a5a22, bistec: 0xc9564e, chorizo: 0x9d3a2e, jamon: 0xf2a3ab, machas: 0xf0e4d4, cilantro: 0x4fae52, cordero: 0xd9876a };
        const COLP = { papa: 0xf0dfa8, pescado: 0xf4eadb, carne: 0xd9726c };
        const mezcla = (c, t, k) => { const a = new THREE.Color(c), b = new THREE.Color(t); return a.lerp(b, k).getHex(); };
        const tono = (id, st, q) => (st === 'burnt' ? 0x1d1a18 : st === 'cooked' ? mezcla(COL[id], 0x7a4a22, q === 'jugoso' ? .26 : q === 'cocido' ? .72 : .5) : st === 'chopped' && COLP[id] ? COLP[id] : COL[id]);
        function ingMesh(id, st, q) {
          const g = new THREE.Group(), c = tono(id, st, q), m = lam(c);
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
            case 'cordero': { g.add(sph(.2, m, 0, .2, 0, 1.25, .8, .85)); const hu = cyl(.045, .045, .3, lam(0xf1ece0), 8, .36, .2, 0); hu.rotation.z = Math.PI / 2; g.add(hu, sph(.065, lam(0xf1ece0), .52, .2, 0)); break; }
            case 'cilantro': for (let i = 0; i < 6; i++) { const lf = sph(.1, m, Math.cos(i * 1.05) * .07, .12 + (i % 2) * .05, Math.sin(i * 1.05) * .07, 1, .25, 1.1); lf.rotation.y = i; lf.rotation.z = Math.cos(i) * .4; g.add(lf); } g.add(cyl(.012, .012, .16, lam(0x3f8a43), 5, 0, .06, 0)); break;
          }
          return g;
        }
        const DS = { side: THREE.DoubleSide };
        const lathe = (pts, mat, seg) => { const m = new THREE.Mesh(trk(new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(q[0], q[1])), seg || 28)), mat); m.castShadow = true; m.receiveShadow = true; return m; };
        const tor = (r, t, mat, x, y, z, rx) => { const m = new THREE.Mesh(trk(new THREE.TorusGeometry(r, t, 8, 28)), mat); m.rotation.x = rx == null ? Math.PI / 2 : rx; m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; return m; };
        const SINPLATO = ['paila', 'curanto', 'asado', 'cordero'];
        function platoBase(g, conPlato) { if (conPlato === false) return; g.add(cyl(.42, .36, .06, lam(0xffffff), 28, 0, .03, 0)); const r = new THREE.Mesh(trk(new THREE.TorusGeometry(.4, .028, 8, 32)), lam(0x2f6bff)); r.rotation.x = Math.PI / 2; r.position.y = .06; g.add(r); }
        function platoMesh(id, st, q, toque) {
          const g = new THREE.Group(), crudo = st === 'rawdish', quem = st === 'burnt';
          const c = (v) => (quem ? 0x1d1a18 : crudo ? mezcla(v, 0xf0e6cc, .7) : q === 'jugoso' ? mezcla(v, 0xf0e6cc, .16) : q === 'cocido' ? mezcla(v, 0x2a1708, .16) : v);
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
          } else if (id === 'cordero') {
            g.add(box(.98, .05, .68, L(0xa8743a), 0, .03, 0)); g.add(box(.98, .012, .68, L(0x8a5a26), 0, .06, 0, false));
            const pal = cyl(.02, .02, 1.05, L(0x8a5a26), 6, -.05, .29, 0); pal.rotation.z = Math.PI / 2; g.add(pal);
            g.add(sph(.2, L(0xb5532f), -.1, .3, 0, 1.5, .85, .95), sph(.14, L(0xc9693f), -.1, .37, .04, 1.4, .5, .8));
            const hu = cyl(.045, .045, .24, L(0xf1ece0), 8, .3, .29, 0); hu.rotation.z = Math.PI / 2; g.add(hu, sph(.06, L(0xf1ece0), .44, .29, 0));
            for (let k = 0; k < 4; k++) g.add(box(.025, .01, .2, L(0x4a1810), -.22 + k * .08, .405, 0, false));
            [[.25, .22], [.36, .2], [.3, .12]].forEach(([x, z], i) => g.add(box(.11, .09, .11, L(0xf0dfa8), x, .1 + i * .02, z)));
            [[-.38, .22], [-.28, .26], [-.34, .14]].forEach(([x, z], i) => g.add(cyl(.07, .07, .03, L(0xe8483c), 14, x, .09 + i * .02, z)));
            for (let k = 0; k < 4; k++) g.add(box(.05, .012, .035, L(0x4fae52), -.3 + k * .12, .4, -.2));
          } else if (id === 'asado') {
            g.add(box(.95, .05, .66, L(0xa8743a), 0, .03, 0)); g.add(box(.95, .012, .66, L(0x8a5a26), 0, .06, 0, false));
            const bi = box(.42, .07, .28, L(0x7a3a22), -.2, .1, -.02); bi.rotation.y = .15; g.add(bi);
            for (let k = 0; k < 3; k++) { const gm = box(.03, .012, .3, L(0x2e140c), -.2 + (k - 1) * .09, .138, -.02); gm.rotation.y = .15; g.add(gm); }
            const ch = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.065, .34, 6, 10)), L(0xa0392a)); ch.rotation.z = Math.PI / 2; ch.position.set(.12, .12, -.2); ch.castShadow = true; g.add(ch);
            const vi = new THREE.Mesh(trk(new THREE.CapsuleGeometry(.055, .3, 6, 10)), L(0xd9544f)); vi.rotation.z = Math.PI / 2; vi.position.set(.14, .11, .08); vi.castShadow = true; g.add(vi);
            for (let k = 0; k < 3; k++) { g.add(box(.025, .01, .12, L(0x4a1810), .02 + k * .09, .182, -.2, false)); }
            [[.33, .2], [.22, .24], [.3, .1]].forEach(([x, z], i) => g.add(cyl(.07, .07, .03, L(0xe8483c), 14, x, .09 + i * .02, z)));
            g.add(tor(.06, .014, L(0xc9a0d8), .36, .1, -.05)); g.add(sph(.05, L(0x4fae52), -.38, .1, .22, 1.3, .4, 1));
          } else if (id === 'chorrillana') {
            for (let k = 0; k < 30; k++) { const a = k * 2.4, rr = .05 + (k % 6) * .045, f = box(.21, .04, .045, L(k % 3 ? 0xf2c44f : 0xe5ac36), Math.cos(a) * rr, .1 + (k % 4) * .034, Math.sin(a) * rr); f.rotation.y = k * 1.7; f.rotation.z = Math.sin(k * 1.3) * .22; g.add(f); }
            [[-.16, .03, .4], [.05, -.14, 1.9], [.17, .08, 2.9], [-.04, .17, 1.1], [.0, .0, .7], [-.2, -.1, 2.4]].forEach(([x, z, r], i) => { const t = box(.16, .045, .07, L(i % 2 ? 0x8a4a30 : 0x6e3822), x, .22 + (i % 3) * .02, z); t.rotation.y = r; g.add(t); });
            [[.1, .12], [-.12, -.02], [.14, -.08], [-.02, -.16]].forEach(([x, z], i) => g.add(tor(.055, .013, L(0xeedfa4), x, .255 + (i % 2) * .02, z)));
            g.add(sph(.15, L(0xfffcf2), .02, .3, .0, 1.35, .2, 1.15)); g.add(sph(.065, L(0xf5b800), .0, .335, .0, 1, .75, 1));
            for (let k = 0; k < 7; k++) g.add(box(.04, .012, .03, L(0x4fae52), Math.cos(k * 2.4) * .27, .22 + (k % 3) * .02, Math.sin(k * 2.4) * .27));
          }
          if (toque && !quem) {
            const bb = new THREE.Box3().setFromObject(g), top = bb.max.y;
            if (toque === 'cilantro') { for (let k = 0; k < 11; k++) { const a = k * 2.4, r = .02 + (k % 4) * .035, h2 = box(.05, .012, .035, lam(0x3f9d44), Math.cos(a) * r, top + .004 + (k % 3) * .006, Math.sin(a) * r, false); h2.rotation.y = k * 1.1; g.add(h2); } }
            else if (toque === 'limon') { [[.34, .3, .5], [.22, .38, -.3]].forEach(([x, z, r]) => { const w = cyl(.075, .075, .035, lam(0xf4d34e), 12, x, .12, z); w.rotation.x = Math.PI / 2; w.rotation.z = r; g.add(w, cyl(.05, .05, .04, lam(0xfbf0a8), 12, x, .12, z + .002)); }); }
          }
          return g;
        }
        const itemMesh = (it) => (it.k === 'dish' ? platoMesh(it.id, it.st, it.q, it.toque) : ingMesh(it.id, it.st, it.q));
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
          const lb = new THREE.Sprite(trk(new THREE.SpriteMaterial({ map: etiqueta('Listo', { size: 34 }), transparent: true, depthTest: false, depthWrite: false })));
          lb.scale.set(1.45, .54, 1); lb.position.set(0, .86, 0); lb.renderOrder = 12; lb.visible = false;
          g.add(bg, fl, ic, lb); g.visible = false; scene.add(g);
          const LBG = { 'Jugoso': '#ffe27a', '¡A punto!': '#8be0a4', 'Bien cocido': '#e6b27a', '¡Se quema!': '#ff9a8a', '¡Fuego!': '#ff9a8a', 'Apagando': '#9cc9ff' };
          const b = { g, fl, fm, lab: '', set(v, c, emo, lab) { g.visible = true; fl.scale.x = Math.max(.001, Math.min(1, v)); if (c != null) fm.color.setHex(c); if (emo) { ic.material.map = emojiTex(emo); ic.visible = true; } else ic.visible = false; if (lab !== b.lab) { b.lab = lab || ''; if (lab) lb.material.map = etiqueta(lab, { size: 34, bg: LBG[lab] || '#f1f6ff' }); lb.visible = !!lab; } }, hide() { g.visible = false; } };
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
          const st = base('caja', x, z, .48, .5, { id });
          st.g.add(box(.96, .62, .98, lam(0xb8803f), 0, .31, 0));
          for (let k = 0; k < 3; k++) st.g.add(box(.98, .08, .1, lam(0x8a5a26), 0, .12 + k * .22, .5, false));
          st.g.add(box(.98, .62, .06, lam(0x9a6a30), 0, .31, -.46, false));
          for (let k = 0; k < 3; k++) { const m = ingMesh(id, 'raw'); m.position.set((k - 1) * .3, .62, (k % 2 ? .12 : -.14)); m.rotation.y = k * 1.7; m.scale.setScalar(.95); m.traverse((o) => { o.castShadow = false; }); st.g.add(m); }
          st.g.add(sprite(etiqueta(NOM[id], { size: 36 }), 1.02, .38, 1.3));
        };
        CAJAS_FRENTE.forEach((id, i) => caja(id, -8 + i * 1, 3.3));
        CAJAS_IZQ.forEach((id, i) => caja(id, -9.25, -.8 + i * 1.2));
        CAJAS_DER.forEach((id, i) => caja(id, 9.25, -.8 + i * 1.2));
        /* salón: cinco mesas con mantel, silla y florero; los clientes entran por la puerta, se sientan, comen y se van */
        const SLOTS = [-6.8, -3.4, 0, 3.4, 6.8];
        const ZPASILLO = -5.35, ZSILLA = -4.62, XPUERTA = -10.5, ZMESA = -3.6;
        const mantelTex = (rep) => canvasTex(THREE, 128, 128, (g, w) => { g.fillStyle = '#f1f6ff'; g.fillRect(0, 0, w, w); g.fillStyle = '#bfe0ff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) g.fillRect(i * 32, j * 32, 32, 32); g.fillStyle = '#2f6bff33'; g.fillRect(0, 62, w, 4); }, { repeat: rep });
        const matMantel = trk(new THREE.MeshLambertMaterial({ map: trk(mantelTex([4, 1])) }));
        const matMantelTop = trk(new THREE.MeshLambertMaterial({ map: trk(mantelTex([4, 2.4])) }));
        const sillas = [], saleros = [];
        SLOTS.forEach((x, i) => {
          const st = base('entrega', x, ZMESA, 1.0, .6, { slot: i }); st.estado = 'libre'; st.limp = 0; st.limpiando = false; st.cli = null;
          const falda = box(2.04, .72, 1.24, [matMantel, matMantel, matMantelTop, matMantel, matMantel, matMantel], 0, .59, 0); st.g.add(falda);
          st.g.add(box(2.08, .06, 1.28, lam(0x1b47c9), 0, .25, 0, false));
          st.g.add(box(.46, .012, 1.26, lam(0x2f6bff), .5, .953, 0, false));
          /* florero */
          st.g.add(cyl(.09, .07, .2, lam(0x5b8cf0), 14, -.72, 1.06, -.28)); for (let k = 0; k < 3; k++) { st.g.add(cyl(.01, .01, .25, lam(0x3f8a43), 4, -.72 + (k - 1) * .05, 1.27, -.28)); st.g.add(sph(.065, lam(k === 1 ? 0xf1f6ff : 0x9cc9ff), -.72 + (k - 1) * .09, 1.42 - (k === 1 ? 0 : .05), -.28)); }
          st.g.add(sprite(etiqueta(String(i + 1), { size: 52 }), .5, .19, .6)); st.g.children[st.g.children.length - 1].position.set(0, .62, .68);
          st.anchor.set(0, ALTO + .02, .1);
          st.bar = barra(x, 2.0, ZMESA + .3, 1.0);
          /* silla */
          const sg = new THREE.Group(); sg.position.set(x, 0, ZSILLA);
          sg.add(box(.82, .1, .8, lam(0x5b8cf0), 0, .5, 0), box(.82, .9, .08, lam(0x2f6bff), 0, .98, -.4), box(.7, .08, .1, lam(0x1b47c9), 0, 1.38, -.4));
          [[-.34, -.34], [.34, -.34], [-.34, .34], [.34, .34]].forEach(([a, b]) => sg.add(box(.08, .5, .08, lam(0x1b47c9), a, .25, b)));
          scene.add(sg); sillas.push(sg);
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
        [-9.25, 9.25].forEach((bx) => { const st = base('basura', bx, -2.0, .45, .45); st.g.add(cyl(.42, .34, .86, lam(0x6d88c9), 20, 0, .43, 0)); st.g.add(cyl(.46, .46, .08, lam(0x4a68b0), 20, 0, .9, 0)); st.g.add(box(.2, .06, .08, lam(0x2f4a8a), 0, .98, 0)); st.g.add(sprite(etiqueta('🗑️ Basura', { size: 34 }), 1.3, .49, 1.55)); });
        /* etiquetas de zonas */
        const zona = (txt, x, z) => { const s = sprite(etiqueta(txt, { size: 34, bg: '#bfe0ff' }), 1.5, .56, 1.9); s.position.set(x, 1.9, z); scene.add(s); };
        zona('🔪 Picar', -5.4, .55); zona('🍳 Estufa', -2.7, .55); zona('🔥 Horno', 0, .55); zona('🍽️ Armar', 4.1, .55);

        /* ---------- ambiente ---------- */
        const AMB = { vent: [], frente: new THREE.Group() }; scene.add(AMB.frente);
        {
          const piso = new THREE.Mesh(trk(new THREE.PlaneGeometry(19.8, 11)), lam(0xffffff, { map: canvasTex(THREE, 256, 256, (g, w) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#bcd4f7' : '#f1f6ff'; g.fillRect(i * 128, j * 128, 128, 128); } g.strokeStyle = '#8fb0e6'; g.lineWidth = 4; g.strokeRect(0, 0, w, w); g.strokeRect(128, 0, 1, 256); g.strokeRect(0, 128, 256, 1); }, { repeat: [9.9, 5.5] }) }));
          piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, .2); piso.receiveShadow = true; scene.add(piso); AMB.piso = piso;
          const suelo = new THREE.Mesh(trk(new THREE.PlaneGeometry(90, 90)), lam(0x3c63c9)); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -.05; scene.add(suelo); AMB.suelo = suelo;
          const azulejo = canvasTex(THREE, 256, 256, (g, w) => {
            g.fillStyle = '#f1f6ff'; g.fillRect(0, 0, w, w);
            for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
              const x = i * 128, y = j * 128; g.fillStyle = (i + j) % 2 ? '#2f6bff' : '#9cc9ff'; g.fillRect(x + 6, y + 6, 116, 116);
              g.fillStyle = '#f1f6ff'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + 64 + Math.cos(k * 1.57) * 22, y + 64 + Math.sin(k * 1.57) * 22, 14, 14, 0, 0, 7); g.fill(); }
              g.fillStyle = (i + j) % 2 ? '#9cc9ff' : '#2f6bff'; g.beginPath(); g.arc(x + 64, y + 64, 10, 0, 7); g.fill();
            }
          }, { repeat: [9.6, 2.2] });
          const pared = new THREE.Mesh(trk(new THREE.PlaneGeometry(19.8, 4.8)), lam(0xffffff, { map: azulejo })); pared.position.set(0, 2.4, -5.65); pared.receiveShadow = true; scene.add(pared); AMB.pared = pared;
          scene.add(box(20, .3, .4, lam(0x1b47c9), 0, .15, -5.5, false), box(20, .26, .5, lam(0x1b47c9), 0, 4.8, -5.45, false));
          [-10.1, 10.1].forEach((x) => { scene.add(box(.4, 4.8, 10.8, lam(0x2f6bff), x, 2.4, -.2)); });
          [-9.85, 9.85].forEach((x) => { scene.add(box(.3, 1.1, 10, lam(0x3d6fe0), x, .55, -.1)); });
          /* puerta de entrada de los clientes (pared izquierda) */
          { const dm = new THREE.Mesh(trk(new THREE.PlaneGeometry(1.05, 2.7)), trk(new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 64, 128, (g, w, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#9cc9ff'); gr.addColorStop(1, '#2f6bff'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); }) })));
            dm.rotation.y = Math.PI / 2; dm.position.set(-9.68, 1.35, -5.15); scene.add(dm);
            const mk2 = lam(0xf1f6ff); scene.add(box(.16, .16, 1.3, mk2, -9.62, 2.78, -5.15, false), box(.16, 2.8, .14, mk2, -9.62, 1.4, -5.7, false), box(.16, 2.8, .14, mk2, -9.62, 1.4, -4.6, false));
            const tl = sprite(etiqueta('🚪 Entrada', { size: 34, bg: '#bfe0ff' }), 1.5, .56, 3.35); tl.position.set(-9.3, 3.35, -5.15); scene.add(tl); }
          scene.add(box(20, .5, .4, lam(0x1b47c9), 0, .25, 5.7), box(20, .9, .3, lam(0x2f6bff), 0, .45, 5.95));
          /* ventanas */
          [-8.2, -4.9, 4.9, 8.2].forEach((x) => {
            const v = new THREE.Mesh(trk(new THREE.PlaneGeometry(2.1, 1.7)), trk(new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 128, 128, (g, w) => { const gr = g.createLinearGradient(0, 0, 0, w); gr.addColorStop(0, '#7fb2ff'); gr.addColorStop(1, '#e3f0ff'); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.fillStyle = '#ffffffcc'; g.beginPath(); g.ellipse(40, 40, 22, 9, 0, 0, 7); g.ellipse(86, 64, 26, 10, 0, 0, 7); g.fill(); g.fillStyle = '#4a7bd6'; g.beginPath(); g.moveTo(0, 110); g.lineTo(30, 80); g.lineTo(64, 104); g.lineTo(96, 70); g.lineTo(128, 100); g.lineTo(128, 128); g.lineTo(0, 128); g.fill(); }) })));
            v.position.set(x, 2.7, -5.6); scene.add(v); AMB.vent.push(v);
            const mk = lam(0xf1f6ff); scene.add(box(2.4, .14, .16, mk, x, 3.62, -5.55, false), box(2.4, .14, .16, mk, x, 1.78, -5.55, false), box(.14, 1.9, .16, mk, x - 1.13, 2.7, -5.55, false), box(.14, 1.9, .16, mk, x + 1.13, 2.7, -5.55, false), box(.1, 1.8, .14, mk, x, 2.7, -5.55, false), box(2.2, .1, .14, mk, x, 2.7, -5.55, false));
            scene.add(box(2.6, .1, .4, lam(0xb8803f), x, 1.72, -5.4));
            for (let k = 0; k < 2; k++) { scene.add(cyl(.17, .15, .3, lam(0xe86a5a), 14, x - .5 + k * .8, 1.92, -5.4)); scene.add(sph(.2, lam(0x4aa14a), x - .5 + k * .8, 2.2, -5.4, 1, .8, 1)); }
          });
          /* letrero y bandera */
          const letrero = new THREE.Mesh(trk(new THREE.PlaneGeometry(3.6, 1.1)), trk(new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 512, 160, (g, w, hh) => { rr(g, 8, 8, w - 16, hh - 16, 28); g.fillStyle = '#f1f6ff'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#0a1b4d'; g.stroke(); g.fillStyle = '#1b47c9'; g.font = "800 52px Fraunces,Georgia,serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('La cocina de Antonia', w / 2, hh / 2 + 4); }) })));
          letrero.position.set(0, 4.05, -5.55); letrero.scale.y = 1.12; scene.add(letrero); AMB.letrero = letrero;
          const bandera = new THREE.Mesh(trk(new THREE.PlaneGeometry(1.2, .8, 12, 4)), trk(new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 192, 128, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 192, 64); g.fillStyle = '#d5342b'; g.fillRect(0, 64, 192, 64); g.fillStyle = '#0039a6'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 17, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill(); }) })));
          bandera.position.set(-3.3, 4.0, -5.55); scene.add(bandera); scene.add(cyl(.03, .03, .1, lam(0x0a1b4d), 6, -3.3, 4.5, -5.5)); const band2 = bandera.clone(); band2.position.x = 3.3; AMB.banG = bandera.geometry; AMB.banB = Float32Array.from(bandera.geometry.attributes.position.array); scene.add(band2);
          /* estantes */
          [[-6.2, 3.3], [6.2, 3.3]].forEach(([x, y]) => { /* sobre ventanas no */ });
          const shelf = (x, y) => { scene.add(box(2.4, .1, .4, lam(0xb8803f), x, y, -5.4)); for (let k = 0; k < 5; k++) { scene.add(cyl(.13, .13, .26 + (k % 2) * .1, lam([0xf1f6ff, 0x9cc9ff, 0xf4d34e, 0xe86a5a, 0x6fbf5f][k]), 12, x - .9 + k * .45, y + .2, -5.4)); } };
          shelf(-1.9, 3.0); shelf(1.9, 3.0);
          /* luces colgantes */
          const luces = [];
          for (let i = 0; i < 22; i++) { const x = -9.6 + i * .915, y = 4.45 - Math.sin(i / 16 * Math.PI) * -.0 - Math.sin((i % 4) / 4 * Math.PI) * .12; const b = sph(.09, trk(new THREE.MeshBasicMaterial({ color: [0xfff1c2, 0xbfe0ff, 0xffe1a8][i % 3] })), x, y, -5.2); scene.add(b); luces.push(b); if (Math.abs(x) < 2.3) b.visible = false; }
          scene.userData.luces = luces;
          /* luz que entra por las ventanas: haces suaves + polvo flotando + halo en las ampolletas */
          {
            const tHaz = trk(canvasTex(THREE, 64, 128, (g, w, hh) => { const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gx; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = 'destination-in'; const gy = g.createLinearGradient(0, 0, 0, hh); gy.addColorStop(0, 'rgba(0,0,0,1)'); gy.addColorStop(.7, 'rgba(0,0,0,.35)'); gy.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gy; g.fillRect(0, 0, w, hh); }));
            AMB.hazMat = trk(new THREE.MeshBasicMaterial({ map: tHaz, color: 0xfff0d8, transparent: true, opacity: .13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
            [-8.2, -4.9, 4.9, 8.2].forEach((x) => {
              const gg = trk(new THREE.BufferGeometry()), dxb = x < 0 ? 1.1 : -1.1;
              const V = [x - 1, 3.5, -5.5, x + 1, 3.5, -5.5, x + dxb - 1.5, .05, -2.5, x + dxb + 1.5, .05, -2.5];
              gg.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); gg.setIndex([0, 2, 1, 1, 2, 3]);
              const hz = new THREE.Mesh(gg, AMB.hazMat); hz.renderOrder = 3; scene.add(hz);
            });
            const N = 46, pos = new Float32Array(N * 3), fase = new Float32Array(N);
            for (let i = 0; i < N; i++) { pos[i * 3] = -10 + Math.random() * 20; pos[i * 3 + 1] = .6 + Math.random() * 3.2; pos[i * 3 + 2] = -5 + Math.random() * 2.6; fase[i] = Math.random() * 6.28; }
            const mg = trk(new THREE.BufferGeometry()); mg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
            const tMota = trk(canvasTex(THREE, 32, 32, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }));
            const motas = new THREE.Points(mg, trk(new THREE.PointsMaterial({ map: tMota, color: 0xfff6e0, size: .09, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, fog: false })));
            motas.frustumCulled = false; motas.renderOrder = 3; scene.add(motas); AMB.motas = { pts: motas, pos, fase };
            luces.forEach((b) => { const h = new THREE.Sprite(trk(new THREE.SpriteMaterial({ map: tMota, color: b.material.color.getHex(), transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))); h.scale.set(.55, .55, 1); h.position.copy(b.position); scene.add(h); b.userData.halo = h; });
          }
          /* alfombra y plantas */
          const alf = new THREE.Mesh(trk(new THREE.PlaneGeometry(4.6, 2.4)), trk(new THREE.MeshLambertMaterial({ map: canvasTex(THREE, 256, 128, (g, w, hh) => { g.fillStyle = '#2f6bff'; g.fillRect(0, 0, w, hh); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#9cc9ff' : '#f1f6ff'; g.fillRect(14 + i * 6, 14 + i * 6, w - 28 - i * 12, hh - 28 - i * 12); g.fillStyle = i % 2 ? '#f1f6ff' : '#2f6bff'; g.fillRect(16 + i * 6, 16 + i * 6, w - 32 - i * 12, hh - 32 - i * 12); } }) })));
          alf.rotation.x = -Math.PI / 2; alf.position.set(-.4, .015, 1.75); alf.receiveShadow = true; scene.add(alf); AMB.alf = alf;
          [[-9.6, 4.6], [9.6, 4.6], [-9.55, -4.3], [9.55, -4.3]].forEach(([x, z]) => { const tg = z > 0 ? AMB.frente : scene; tg.add(cyl(.34, .26, .5, lam(0xe86a5a), 14, x, .25, z)); const fol = new THREE.Group(); fol.position.set(x, .5, z); for (let k = 0; k < 6; k++) fol.add(sph(.28, lam(k % 2 ? 0x4aa14a : 0x6fbf5f), Math.cos(k * 1.1) * .22, .25 + (k % 3) * .22, Math.sin(k * 1.1) * .22, 1, 1.2, 1)); tg.add(fol); (AMB.plantas = AMB.plantas || []).push({ g: fol, f: x * 1.7 + z }); });
          /* ollas colgando (se mecen con el temblor) */
          scene.userData.ollas = [];
          [[-9.3, -5.1], [9.3, -5.1], [-6.55, -5.1], [6.55, -5.1]].forEach(([x, z]) => { const og = new THREE.Group(); og.position.set(x, 4.65, z); og.add(cyl(.01, .01, .8, lam(0x0a1b4d), 4, 0, -.4, 0), cyl(.3, .24, .22, lam(0x6d7aa3), 16, 0, -.8, 0)); scene.add(og); scene.userData.ollas.push(og); });
          /* ristras de ajíes colgando sobre las ventanas (se mecen suave y con el temblor) */
          [-4.9, 4.9].forEach((x, n) => {
            const rg = new THREE.Group(); rg.position.set(x, 4.72, -5.3); rg.add(cyl(.014, .014, .95, lam(0x7a5a2a), 5, 0, -.475, 0));
            for (let k = 0; k < 6; k++) [-1, 1].forEach((sd) => { const c = [0xd5342b, 0xf4b73a, 0xd5342b, 0x5aa84a][(k + (sd > 0 ? 1 : 0) + n) % 4]; const aj = cyl(.05, .012, .22, lam(c), 6, sd * .06, -.14 - k * .14 - (sd > 0 ? .05 : 0), 0); aj.rotation.z = sd * .22; rg.add(aj); });
            rg.add(sph(.055, lam(0xf1ead6), 0, -1.0, 0, 1, 1.2, 1)); scene.add(rg); scene.userData.ollas.push(rg);
          });
          /* reloj de pared: marca la hora real de quien juega */
          {
            const rc = new THREE.Group(); rc.position.set(0, 2.62, -5.58);
            const cara2 = new THREE.Mesh(trk(new THREE.CircleGeometry(.4, 40)), trk(new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 128, 128, (g, w) => {
              g.fillStyle = '#f1f6ff'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#1b47c9'; g.lineWidth = 8; g.stroke();
              g.strokeStyle = '#0a1b4d'; g.lineCap = 'round'; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, r0 = k % 3 ? 48 : 42; g.lineWidth = k % 3 ? 3 : 5; g.beginPath(); g.moveTo(64 + Math.sin(a) * r0, 64 - Math.cos(a) * r0); g.lineTo(64 + Math.sin(a) * 53, 64 - Math.cos(a) * 53); g.stroke(); }
            }) })));
            rc.add(cara2, cyl(.43, .43, .06, lam(0x1b47c9), 28, 0, 0, -.04).rotateX(Math.PI / 2));
            const mano = (w, l, c, z) => { const g2 = new THREE.Group(); g2.position.z = z; g2.add(box(w, l, .012, lam(c), 0, l / 2 - .03, 0, false)); rc.add(g2); return g2; };
            AMB.reloj = { h: mano(.035, .2, 0x0a1b4d, .01), m: mano(.025, .31, 0x0a1b4d, .02), s: mano(.01, .34, 0xd5342b, .03) };
            rc.add(sph(.025, lam(0xd5342b), 0, 0, .035)); scene.add(rc);
          }
          /* nubes que pasan despacio por las ventanas */
          {
            const tN = canvasTex(THREE, 512, 128, (g, w, hh) => {
              const nube = (x, y, sc, a) => { for (const dx of [-w, 0, w]) { g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.beginPath(); g.ellipse(x + dx, y, 46 * sc, 14 * sc, 0, 0, 7); g.ellipse(x + dx + 34 * sc, y + 6 * sc, 34 * sc, 12 * sc, 0, 0, 7); g.ellipse(x + dx - 32 * sc, y + 8 * sc, 30 * sc, 11 * sc, 0, 0, 7); g.fill(); } };
              nube(90, 30, 1, .85); nube(300, 52, .75, .7); nube(440, 24, .6, .75);
            }); tN.wrapS = THREE.RepeatWrapping; tN.repeat.set(.5, 1);
            AMB.nubes = [];
            [-8.2, -4.9, 4.9, 8.2].forEach((x, k) => {
              const t2 = tN.clone(); t2.needsUpdate = true; t2.repeat.set(.5, 1); t2.offset.x = k * .27; trk(t2);
              const nv = new THREE.Mesh(trk(new THREE.PlaneGeometry(2.1, 1.7)), trk(new THREE.MeshBasicMaterial({ map: t2, transparent: true, depthWrite: false, fog: false, opacity: .9 })));
              nv.position.set(x, 2.7, -5.585); nv.renderOrder = 1; scene.add(nv); AMB.nubes.push({ m: nv, t: t2 });
            });
          }
        }

        /* ---------- Chile de norte a sur: cada zona tiene su propia cocina ---------- */
        const ZONAS = [
          { id: 'norte', nom: 'Norte', lugar: 'el desierto y el mar', emo: '🌵', lv: [1, 2], y: 28, cielo: 0xb9d6fb, hemi: [0xfff3dc, 0xc7b28c], sol: 0xffe9bf, luz: 0xffd28a, ac: '#f3d9a4', piso: ['#cfdcf0', '#f6eedb'], ban: [0xf3b562, 0x2f6bff, 0xf1f6ff, 0xe0794a],
            hist: 'Antonia abre las puertas de su restaurante. Aquí el sol pega fuerte y el pescado llega fresco del mar. Empieza con platos simples y llega hasta el ceviche.' },
          { id: 'centro', nom: 'Centro', lugar: 'valles y viñedos', emo: '🍇', lv: [3, 5], y: 82, cielo: 0xa9c9f5, hemi: [0xeaf2ff, 0x8aa0cf], sol: 0xfff0d8, luz: 0xffd9a0, ac: '#e3b3c6', piso: ['#bcd4f7', '#f1f6ff'], ban: [0xb85c7a, 0x2f6bff, 0xf1f6ff, 0x6fbf5f],
            hist: 'Entre la cordillera y los viñedos, la huerta manda: empanadas de pino, humitas, pastel de choclo, cazuela, la chorrillana porteña y el asado del domingo.' },
          { id: 'chiloe', nom: 'Chiloé', lugar: 'palafitos y niebla', emo: '⛵', lv: [6, 7], y: 142, cielo: 0x9fb6d6, hemi: [0xdde8f5, 0x7d93b8], sol: 0xe6eefc, luz: 0xffe0b0, ac: '#9fd3c7', piso: ['#a9bfdc', '#dfe9f6'], ban: [0x3fa89a, 0x2f6bff, 0xf1f6ff, 0xd8584a],
            hist: 'Palafitos, niebla y mar. Aquí se cocina con lo que trae la marea: machas, paila marina y el famoso curanto.' },
          { id: 'patagonia', nom: 'Patagonia', lugar: 'hielo, viento y fogón', emo: '🏔️', lv: [8, 8], y: 196, cielo: 0xc4defc, hemi: [0xf2f8ff, 0x9bb4dd], sol: 0xf4f9ff, luz: 0xffc98a, ac: '#bfe9ff', piso: ['#cfe3fb', '#fafdff'], ban: [0x7fd0ff, 0x2f6bff, 0xf1f6ff, 0xffffff],
            hist: 'Viento, hielo y fuego a leña. El cordero al palo se asa lento, con las Torres del Paine de fondo. Es la última parada del viaje.' }
        ];
        const zonaDe = (lv) => ZONAS.find((z) => lv >= z.lv[0] && lv <= z.lv[1]) || ZONAS[3];
        const TZ = {};
        const memo = (k, f) => TZ[k] || (TZ[k] = trk(f()));
        const azulejoZ = (ac) => memo('az' + ac, () => canvasTex(THREE, 256, 256, (g, w) => {
          g.fillStyle = '#f1f6ff'; g.fillRect(0, 0, w, w);
          for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
            const x = i * 128, y = j * 128; g.fillStyle = (i + j) % 2 ? '#2f6bff' : '#9cc9ff'; g.fillRect(x + 6, y + 6, 116, 116);
            g.fillStyle = ac; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + 64 + Math.cos(k * 1.57) * 22, y + 64 + Math.sin(k * 1.57) * 22, 14, 14, 0, 0, 7); g.fill(); }
            g.fillStyle = (i + j) % 2 ? '#9cc9ff' : '#2f6bff'; g.beginPath(); g.arc(x + 64, y + 64, 10, 0, 7); g.fill();
          }
        }, { repeat: [9.6, 2.2] }));
        const pisoZ = (c) => memo('pi' + c[0] + c[1], () => canvasTex(THREE, 256, 256, (g, w) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? c[0] : c[1]; g.fillRect(i * 128, j * 128, 128, 128); } g.strokeStyle = '#8fb0e6'; g.lineWidth = 4; g.strokeRect(0, 0, w, w); g.strokeRect(128, 0, 1, 256); g.strokeRect(0, 128, 256, 1); }, { repeat: [9.9, 5.5] }));
        const letreroZ = (z) => memo('le' + z.id, () => canvasTex(THREE, 512, 176, (g, w, hh) => {
          rr(g, 8, 8, w - 16, hh - 16, 28); g.fillStyle = '#f1f6ff'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#0a1b4d'; g.stroke();
          g.fillStyle = '#1b47c9'; g.font = '800 54px Fraunces,Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('La cocina de Antonia', w / 2, 70);
          g.fillStyle = '#2f6bff'; g.font = "800 34px 'DM Sans','Noto Color Emoji',sans-serif"; g.fillText(z.emo + '  ' + z.nom + ' · ' + z.lugar, w / 2, 128);
        }));
        const ventanaZ = (id) => memo('ve' + id, () => canvasTex(THREE, 256, 208, (g, w, hh) => {
          const cs = { norte: ['#6fa8ff', '#dcecff'], centro: ['#7fb2ff', '#e3f0ff'], chiloe: ['#a3b5d2', '#e8eef6'], patagonia: ['#86aeee', '#eef6ff'] }[id];
          const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, cs[0]); gr.addColorStop(1, cs[1]); g.fillStyle = gr; g.fillRect(0, 0, w, hh);
          const nube = (x, y, s, a) => { g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.beginPath(); g.ellipse(x, y, 26 * s, 9 * s, 0, 0, 7); g.ellipse(x + 20 * s, y + 4 * s, 20 * s, 8 * s, 0, 0, 7); g.ellipse(x - 18 * s, y + 5 * s, 16 * s, 7 * s, 0, 0, 7); g.fill(); };
          const poli = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
          if (id === 'norte') {
            const sg = g.createRadialGradient(190, 46, 4, 190, 46, 54); sg.addColorStop(0, 'rgba(255,244,190,1)'); sg.addColorStop(.4, 'rgba(255,226,140,.8)'); sg.addColorStop(1, 'rgba(255,226,140,0)'); g.fillStyle = sg; g.fillRect(110, 0, 146, 110);
            g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(190, 46, 17, 0, 7); g.fill(); nube(54, 34, 1, .8);
            poli([[0, 122], [44, 92], [84, 120], [132, 84], [190, 118], [256, 96], [256, 160], [0, 160]], '#8aa6dc');
            g.fillStyle = '#efd6a0'; g.beginPath(); g.moveTo(0, 142); g.quadraticCurveTo(70, 108, 140, 138); g.quadraticCurveTo(200, 160, 256, 126); g.lineTo(256, hh); g.lineTo(0, hh); g.fill();
            g.fillStyle = '#e0bd7c'; g.beginPath(); g.moveTo(0, 176); g.quadraticCurveTo(90, 146, 170, 176); g.quadraticCurveTo(220, 190, 256, 170); g.lineTo(256, hh); g.lineTo(0, hh); g.fill();
            g.fillStyle = '#3e8f4a'; rr(g, 58, 126, 13, 46, 6); g.fill(); rr(g, 44, 138, 9, 22, 4); g.fill(); rr(g, 44, 156, 20, 8, 4); g.fill(); rr(g, 75, 132, 9, 20, 4); g.fill(); rr(g, 67, 148, 16, 8, 4); g.fill();
            g.fillStyle = '#3e8f4a'; rr(g, 204, 150, 9, 30, 4); g.fill(); rr(g, 195, 158, 7, 14, 3); g.fill();
          } else if (id === 'centro') {
            nube(70, 32, 1, .85); nube(190, 52, .8, .7);
            poli([[0, 118], [34, 82], [58, 100], [96, 52], [132, 98], [166, 70], [214, 106], [256, 78], [256, 150], [0, 150]], '#7f9bd6');
            poli([[80, 66], [96, 52], [112, 72], [102, 68], [96, 78], [90, 68]], '#ffffff'); poli([[150, 82], [166, 70], [182, 92], [172, 88], [164, 98], [158, 88]], '#ffffff');
            g.fillStyle = '#7ab870'; g.beginPath(); g.moveTo(0, 146); g.quadraticCurveTo(80, 120, 150, 142); g.quadraticCurveTo(210, 158, 256, 132); g.lineTo(256, hh); g.lineTo(0, hh); g.fill();
            g.fillStyle = '#5f9f62'; g.fillRect(0, 168, w, 40);
            g.strokeStyle = '#2f7a4a'; g.lineWidth = 3; for (let k = -6; k < 12; k++) { g.beginPath(); g.moveTo(128 + k * 8, 164); g.lineTo(128 + k * 36, hh); g.stroke(); }
            g.fillStyle = '#8f3a68'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(30 + k * 15, 172 + (k % 3) * 9, 3, 0, 7); g.fill(); }
          } else if (id === 'chiloe') {
            nube(60, 30, 1.1, .75); nube(176, 44, 1, .65);
            g.fillStyle = '#6e8fc4'; g.beginPath(); g.moveTo(0, 104); g.quadraticCurveTo(60, 84, 120, 100); g.quadraticCurveTo(190, 112, 256, 90); g.lineTo(256, 130); g.lineTo(0, 130); g.fill();
            g.fillStyle = '#4f7fd0'; g.fillRect(0, 124, w, hh - 124);
            g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.lineCap = 'round'; for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const x = 14 + k * 52 + (r % 2) * 22, y = 144 + r * 15; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - 5, x + 16, y); g.stroke(); }
            const casa = (x, y, c, t) => { g.fillStyle = '#4a3a2c'; g.fillRect(x + 2, y + 16, 3, 14); g.fillRect(x + 24, y + 16, 3, 14); g.fillRect(x - 2, y + 14, 34, 3); g.fillStyle = c; g.fillRect(x, y, 30, 17); g.fillStyle = t; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 15, y - 12); g.lineTo(x + 34, y); g.fill(); g.fillStyle = '#fff8da'; g.fillRect(x + 11, y + 5, 7, 7); };
            casa(30, 106, '#f4d34e', '#c9483c'); casa(98, 112, '#e8604f', '#3b5aa8'); casa(168, 106, '#46b8a6', '#c9483c'); casa(214, 116, '#f1f6ff', '#2f6bff');
            g.fillStyle = 'rgba(235,242,252,.55)'; g.fillRect(0, 96, w, 18); g.fillStyle = 'rgba(235,242,252,.35)'; g.fillRect(0, 70, w, 16);
            g.fillStyle = '#c9483c'; g.beginPath(); g.moveTo(120, 188); g.lineTo(168, 188); g.lineTo(158, 200); g.lineTo(130, 200); g.fill(); g.fillStyle = '#f1f6ff'; g.fillRect(142, 168, 3, 20); g.fillRect(142, 168, 14, 10);
          } else {
            nube(190, 28, 1, .8);
            poli([[0, 150], [20, 70], [34, 70], [44, 110], [58, 40], [74, 40], [86, 106], [100, 84], [116, 84], [128, 120], [150, 100], [170, 124], [210, 96], [256, 128], [256, 160], [0, 160]], '#6f86b3');
            poli([[58, 40], [74, 40], [76, 54], [70, 50], [66, 58], [60, 50]], '#ffffff'); poli([[20, 70], [34, 70], [35, 80], [28, 76], [23, 82]], '#ffffff');
            poli([[0, 150], [60, 128], [110, 150], [170, 128], [256, 150], [256, 170], [0, 170]], '#dcefff'); poli([[40, 150], [100, 140], [140, 170], [60, 172]], '#bfe9ff'); poli([[160, 146], [220, 140], [256, 160], [190, 170]], '#a8defa');
            const lg = g.createLinearGradient(0, 166, 0, hh); lg.addColorStop(0, '#59c6d9'); lg.addColorStop(1, '#2f8fd0'); g.fillStyle = lg; g.fillRect(0, 168, w, hh - 168);
            g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(10 + k * 44, 184 + (k % 3) * 7); g.lineTo(34 + k * 44, 184 + (k % 3) * 7); g.stroke(); }
          }
        }));
        /* decoración de cada zona (se construye la primera vez que se visita) */
        const PROPS = {
          norte() {
            const g = new THREE.Group(), v = lam(0x3f9a52);
            const cactus = (x, z, s) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.scale.setScalar(s); c.add(cyl(.34, .28, .34, lam(0xd9876a), 14, 0, .17, 0), cyl(.2, .22, 1.5, v, 12, 0, 1.05, 0), sph(.2, v, 0, 1.8, 0), box(.5, .16, .16, v, .3, 1.15, 0), cyl(.1, .1, .5, v, 10, .5, 1.4, 0), sph(.1, v, .5, 1.66, 0), box(.4, .14, .14, v, -.26, .9, 0), cyl(.09, .09, .4, v, 10, -.44, 1.12, 0), sph(.09, v, -.44, 1.33, 0)); g.add(c); };
            cactus(-9.4, -3.3, 1); cactus(9.45, -2.6, .8);
            const ll = new THREE.Group(); ll.position.set(8.9, 0, -4.2); ll.rotation.y = -Math.PI / 2 + .25; const lc = lam(0xf3e6cf), lc2 = lam(0xcfb48a), od = lam(0x0a1b4d);
            ll.add(box(1.0, .62, .5, lc, 0, 1.0, 0)); [[-.36, -.16], [-.36, .16], [.36, -.16], [.36, .16]].forEach(([x, z]) => ll.add(box(.14, .7, .14, lc, x, .35, z)));
            ll.add(box(.2, .8, .22, lc, .5, 1.5, 0), box(.34, .28, .26, lc, .62, 1.98, 0), box(.2, .16, .2, lc2, .8, 1.94, 0), box(.06, .2, .06, lc, .55, 2.2, -.08), box(.06, .2, .06, lc, .55, 2.2, .08), box(.04, .05, .04, od, .72, 2.04, -.14), box(.04, .05, .04, od, .72, 2.04, .14), box(.12, .12, .12, lc, -.52, 1.1, 0));
            ll.add(box(.56, .05, .56, lam(0x2f6bff), -.02, 1.33, 0), box(.2, .06, .58, lam(0xf3b562), -.02, 1.34, 0), box(.07, .07, .6, lam(0xf1f6ff), .18, 1.345, 0), box(.07, .07, .6, lam(0xe0794a), -.22, 1.345, 0)); g.add(ll);
            [-6.55, 6.55].forEach((x) => { const ag = new THREE.Mesh(trk(new THREE.PlaneGeometry(.9, 1.4)), trk(new THREE.MeshLambertMaterial({ map: canvasTex(THREE, 96, 160, (c2, w, hh) => { const cs = ['#2f6bff', '#f3b562', '#f1f6ff', '#e0794a', '#1b47c9', '#f3b562', '#2f6bff']; cs.forEach((c, i) => { c2.fillStyle = c; c2.fillRect(0, i * hh / 7, w, hh / 7 + 1); }); c2.fillStyle = '#0a1b4d'; c2.fillRect(0, 0, w, 6); c2.fillRect(0, hh - 6, w, 6); c2.fillRect(0, 0, 6, hh); c2.fillRect(w - 6, 0, 6, hh); c2.fillStyle = '#f1f6ff'; for (let k = 0; k < 7; k += 2) { c2.beginPath(); c2.moveTo(w / 2, k * hh / 7 + 8); c2.lineTo(w / 2 + 12, k * hh / 7 + 20); c2.lineTo(w / 2, k * hh / 7 + 32); c2.lineTo(w / 2 - 12, k * hh / 7 + 20); c2.fill(); } }) }))); ag.position.set(x, 2.35, -5.58); g.add(ag); });
            return g;
          },
          centro() {
            const g = new THREE.Group(), mad = lam(0x8a5a2b), aro = lam(0x1b3a8a);
            const barril = (x, z, s) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.scale.setScalar(s); b.add(cyl(.42, .42, .9, mad, 18, 0, .45, 0), cyl(.44, .44, .06, aro, 18, 0, .2, 0), cyl(.44, .44, .06, aro, 18, 0, .7, 0), cyl(.38, .38, .04, lam(0xc89a5a), 18, 0, .91, 0)); g.add(b); };
            barril(-9.35, -3.3, 1); barril(-8.75, -2.9, .75);
            const leaf = lam(0x4fa05a), uva = lam(0x7a3a8a);
            [8.4, 9.4].forEach((x) => g.add(box(.12, 2.1, .12, lam(0x8a5a2b), x, 1.05, -4.3)));
            g.add(box(1.2, .08, .08, lam(0x8a5a2b), 8.9, 1.9, -4.3));
            for (let k = 0; k < 7; k++) g.add(sph(.2, leaf, 8.4 + k * .16, 1.85 + (k % 2) * .08, -4.3, 1, .8, 1));
            for (let k = 0; k < 5; k++) for (let m = 0; m < 3; m++) g.add(sph(.075, uva, 8.55 + k * .18 + (m % 2) * .04, 1.62 - m * .12, -4.28));
            const hat = new THREE.Group(); hat.position.set(-6.55, 2.4, -5.5); hat.rotation.x = Math.PI / 2 - .18;
            hat.add(cyl(.62, .62, .06, lam(0xe8cf8f), 24, 0, 0, 0), cyl(.3, .3, .26, lam(0xf0dca0), 20, 0, .15, 0), cyl(.31, .31, .06, lam(0x2f6bff), 20, 0, .06, 0)); g.add(hat);
            const rack = new THREE.Group(); rack.position.set(6.55, 2.4, -5.5); rack.add(box(1.0, 1.3, .2, mad, 0, 0, 0));
            for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const bt = cyl(.1, .1, .7, lam(0x1f5a3a), 12, (c - .5) * .0, (1 - r) * .38, .16); bt.rotation.z = Math.PI / 2; bt.position.x = (c - .5) * .0; bt.scale.set(1, 1, 1); rack.add(bt); }
            g.add(rack);
            return g;
          },
          chiloe() {
            const g = new THREE.Group();
            const caja = (x, y, z, c) => g.add(box(.78, .34, .52, lam(c), x, y, z));
            caja(-9.2, .17, -3.3, 0x2f6bff); caja(-9.2, .51, -3.3, 0xf1f6ff); caja(-8.5, .17, -3.0, 0x9cc9ff);
            g.add(sph(.12, lam(0xe86a5a), -9.2, .8, -3.3, 1.5, .8, 1));
            const bote = new THREE.Group(); bote.position.set(8.95, 0, -4.2); bote.rotation.y = .2;
            bote.add(box(.7, .32, 1.7, lam(0x2f6bff), 0, .36, 0), box(.72, .08, 1.72, lam(0xf1f6ff), 0, .55, 0), box(.5, .3, .5, lam(0x2f6bff), 0, .34, -.98), box(.5, .32, .3, lam(0x2f6bff), 0, .5, .95), box(.6, .06, .14, lam(0xb8803f), 0, .62, .2));
            const rem = cyl(.03, .03, 1.4, lam(0xb8803f), 6, .42, .9, .1); rem.rotation.z = -.25; bote.add(rem); g.add(bote);
            const lb = new THREE.Mesh(trk(new THREE.TorusGeometry(.34, .1, 10, 24)), lam(0xf1f6ff)); lb.position.set(-6.55, 2.4, -5.5); g.add(lb);
            for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, rb = box(.14, .22, .14, lam(0xd8584a), Math.cos(a) * .34 - 6.55, 2.4 + Math.sin(a) * .34, -5.5); rb.rotation.z = a - Math.PI / 2; g.add(rb); }
            const red = new THREE.Mesh(trk(new THREE.PlaneGeometry(1.1, 1.5)), trk(new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(THREE, 110, 150, (c2, w, hh) => { c2.strokeStyle = '#e8d6a8'; c2.lineWidth = 3; for (let x = 0; x <= w; x += 15) { c2.beginPath(); c2.moveTo(x, 0); c2.lineTo(x, hh); c2.stroke(); } for (let y = 0; y <= hh; y += 15) { c2.beginPath(); c2.moveTo(0, y); c2.lineTo(w, y); c2.stroke(); } }) }))); red.position.set(6.55, 2.35, -5.58); g.add(red);
            [-.4, 0, .4].forEach((dx) => g.add(sph(.1, lam(0xe86a5a), 6.55 + dx, 3.1, -5.52)));
            return g;
          },
          patagonia() {
            const g = new THREE.Group(), pv = lam(0x2e6f4f), nv = lam(0xf8fcff);
            const pino = (x, z, s) => { const p2 = new THREE.Group(); p2.position.set(x, 0, z); p2.scale.setScalar(s); p2.add(cyl(.12, .14, .5, lam(0x6b4a2b), 8, 0, .25, 0), cyl(0, .7, .9, pv, 10, 0, .95, 0), cyl(0, .55, .8, pv, 10, 0, 1.45, 0), cyl(0, .4, .7, pv, 10, 0, 1.9, 0), cyl(0, .16, .26, nv, 10, 0, 2.2, 0), cyl(0, .26, .12, nv, 10, 0, 1.78, 0)); g.add(p2); };
            pino(-9.3, -3.3, 1); pino(9.5, -2.7, .75);
            const lg = lam(0xa87a48); for (let r = 0; r < 3; r++) for (let c = 0; c < 3 - r; c++) { const l = cyl(.13, .13, 1.0, lg, 10, 8.9 + (c - (2 - r) / 2) * .27, .15 + r * .24, -4.3); l.rotation.x = Math.PI / 2; g.add(l); }
            g.add(box(1.0, .06, .5, nv, 8.9, .78, -4.3));
            [[-.3, .22], [.3, -.22]].forEach(([r, x]) => { const s = box(.1, 1.7, .03, lam(r < 0 ? 0x2f6bff : 0xf1f6ff), -6.55 + r * .5, 2.4, -5.5); s.rotation.z = x; g.add(s); });
            const pe = new THREE.Mesh(trk(new THREE.PlaneGeometry(1.2, .62)), trk(new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, map: canvasTex(THREE, 192, 100, (c2, w, hh) => { c2.fillStyle = '#2f6bff'; c2.beginPath(); c2.moveTo(4, 6); c2.lineTo(w - 6, hh / 2); c2.lineTo(4, hh - 6); c2.closePath(); c2.fill(); c2.lineWidth = 5; c2.strokeStyle = '#0a1b4d'; c2.stroke(); c2.fillStyle = '#f1f6ff'; c2.font = "800 21px 'DM Sans',sans-serif"; c2.textAlign = 'left'; c2.textBaseline = 'middle'; c2.fillText('Torres', 18, 38); c2.fillText('del Paine', 18, 62); }) }))); pe.position.set(6.55, 2.45, -5.58); g.add(pe);
            return g;
          }
        };
        function colorLuces() { const z = zonaDe(S.level), l = scene.userData.luces || []; l.forEach((b, i) => { b.material.color.setHex(S.up.salon >= 3 ? [0xffd86a, 0xfff1c2, 0xffe1a8][i % 3] : z.ban[i % 4]); if (b.userData.halo) b.userData.halo.material.color.copy(b.material.color); }); }
        function aplicarZona(z) {
          if (AMB.zona === z.id) return; AMB.zona = z.id;
          scene.background.setHex(z.cielo); scene.fog.color.setHex(z.cielo);
          hemi.color.setHex(z.hemi[0]); hemi.groundColor.setHex(z.hemi[1]); sun.color.setHex(z.sol); lamp.color.setHex(z.luz); if (AMB.hazMat) AMB.hazMat.color.setHex(z.sol);
          AMB.pared.material.map = azulejoZ(z.ac); AMB.pared.material.needsUpdate = true;
          AMB.piso.material.map = pisoZ(z.piso); AMB.piso.material.needsUpdate = true;
          AMB.vent.forEach((v) => { v.material.map = ventanaZ(z.id); v.material.needsUpdate = true; });
          AMB.letrero.material.map = letreroZ(z); AMB.letrero.material.needsUpdate = true;
          AMB.props = AMB.props || {};
          Object.keys(AMB.props).forEach((k) => { AMB.props[k].visible = false; });
          if (!AMB.props[z.id]) { AMB.props[z.id] = PROPS[z.id](); scene.add(AMB.props[z.id]); }
          AMB.props[z.id].visible = true; colorLuces();
        }
        /* mejoras del salón: se ven en el local */
        function aplicarSalon() {
          const n = S.up.salon;
          if (!AMB.salon) {
            const l1 = new THREE.Group(), l2 = new THREE.Group(), l3 = new THREE.Group();
            SLOTS.forEach((x) => { l1.add(cyl(.01, .01, 1.0, lam(0x0a1b4d), 4, x, 4.0, ZMESA)); const fa = sph(.24, trk(new THREE.MeshBasicMaterial({ color: 0xfff1c2 })), x, 3.42, ZMESA, 1, 1.25, 1); l1.add(fa); l1.add(cyl(.1, .22, .08, lam(0x2f6bff), 10, x, 3.78, ZMESA)); l1.add(cyl(.22, .1, .08, lam(0x2f6bff), 10, x, 3.06, ZMESA)); });
            AMB.vent.forEach((v) => { [-1, 1].forEach((s) => { l2.add(box(.42, 2.0, .1, lam(0x2f6bff), v.position.x + s * 1.3, 2.7, -5.48)); l2.add(box(.1, 2.0, .11, lam(0xf1f6ff), v.position.x + s * 1.3 + s * .12, 2.7, -5.48)); }); l2.add(box(2.9, .1, .1, lam(0x1b47c9), v.position.x, 3.72, -5.46)); });
            const oro = lam(0xf4c542); l3.add(box(4.0, .12, .12, oro, 0, 4.72, -5.5), box(4.0, .12, .12, oro, 0, 3.38, -5.5), box(.12, 1.4, .12, oro, -2.0, 4.05, -5.5), box(.12, 1.4, .12, oro, 2.0, 4.05, -5.5));
            [-2.0, 2.0].forEach((x) => [3.38, 4.72].forEach((y) => l3.add(sph(.1, oro, x, y, -5.5))));
            AMB.salon = [l1, l2, l3]; AMB.salon.forEach((g) => scene.add(g));
          }
          AMB.salon.forEach((g, i) => { g.visible = n > i; }); colorLuces();
        }
        aplicarZona(zonaDe(S.level)); aplicarSalon();

        /* ---------- vestidor de Antonia ---------- */
        const ROPA = {
          pelo: [['cafe', 'Castaño', 0x3b2418, 0], ['negro', 'Negro', 0x15121a, 0], ['caoba', 'Caoba', 0x6a2c1a, 40], ['rubio', 'Rubio', 0xc9a05a, 60], ['cobrizo', 'Cobrizo', 0xa4421f, 60], ['azulnoche', 'Azul noche', 0x1e3a8a, 120], ['celeste', 'Celeste', 0x59b7ff, 140], ['platino', 'Platino', 0xe5e8f0, 140]],
          peinado: [['lacia', 'Lacia', '💇‍♀️', 0], ['coleta', 'Cola alta', '🎀', 50], ['mono', 'Moño', '🍥', 50], ['bob', 'Melena corta', '✂️', 60]],
          gorro: [['chef', 'Gorro de chef', '🧑‍🍳', 0], ['chefazul', 'Gorro azul', '🔵', 60], ['boina', 'Boina', '🎨', 70], ['panuelo', 'Pañuelo', '🧣', 50], ['gorra', 'Gorra', '🧢', 50], ['chupalla', 'Chupalla', '👒', 90], ['lana', 'Gorro de lana', '🧶', 70], ['ninguno', 'Sin gorro', '🚫', 0]],
          delantal: [['azul', 'Azul', 0x2f6bff, 0, 0x1b47c9], ['celeste', 'Celeste', 0x7ab8ff, 40, 0x4a8fe6], ['marino', 'Marino', 0x1b2f7a, 40, 0x0f1c4d], ['blanco', 'Blanco', 0xf1f6ff, 40, 0xbcd0f5], ['verde', 'Verde cilantro', 0x3f9d44, 70, 0x2c7a30], ['rojo', 'Rojo chileno', 0xd52b1e, 70, 0x9c1a12], ['dorado', 'Dorado', 0xf0c24a, 120, 0xc8972a]],
          blusa: [['blanco', 'Blanca', 0xffffff, 0], ['celeste', 'Celeste', 0xcfe4ff, 30], ['negro', 'Negra', 0x20243a, 40], ['rojo', 'Roja', 0xe35b52, 40], ['amarillo', 'Amarilla', 0xf4d34e, 40]],
          zapatos: [['blanco', 'Blancas', 0xf1f6ff, 0], ['azul', 'Azules', 0x2f6bff, 30], ['rojo', 'Rojas', 0xe8483c, 30], ['negro', 'Negras', 0x20243a, 30], ['dorado', 'Doradas', 0xf0c24a, 100]],
          extra: [['sin', 'Nada', '·', 0], ['aros', 'Aros dorados', '💛', 50], ['lentes', 'Lentes oscuros', '🕶️', 80]]
        };
        const ROPAN = { pelo: ['Pelo', '🎨'], peinado: ['Peinado', '💇‍♀️'], gorro: ['Gorro', '🧑‍🍳'], delantal: ['Delantal', '🎽'], blusa: ['Blusa', '👚'], zapatos: ['Zapatillas', '👟'], extra: ['Extras', '✨'] };
        S.look = Object.assign({ pelo: 'cafe', peinado: 'lacia', gorro: 'chef', delantal: 'azul', blusa: 'blanco', zapatos: 'blanco', extra: 'sin' }, S.look || {}); S.own = S.own || {};
        const rItem = (cat, id) => ROPA[cat].find((x) => x[0] === id) || ROPA[cat][0];
        const rPrecio = (cat, it) => (cat === 'delantal' ? it[3] : cat === 'pelo' || cat === 'blusa' || cat === 'zapatos' ? it[3] : it[3]);
        const rTengo = (cat, it) => rPrecio(cat, it) === 0 || !!S.own[cat + ':' + it[0]];
        function opcionesAntonia() {
          const L = S.look, pe = rItem('pelo', L.pelo), de = rItem('delantal', L.delantal), bl = rItem('blusa', L.blusa), za = rItem('zapatos', L.zapatos), go = rItem('gorro', L.gorro);
          const gcol = { boina: 0x1b47c9, panuelo: 0x2f6bff, gorra: 0x2f6bff, lana: 0x2f6bff, chupalla: 0x1b47c9 }[go[0]];
          return { skin: 0xf0bf98, shirt: bl[2], hair: pe[2], pelo: L.peinado, sombrero: go[0] === 'ninguno' ? null : go[0], gcol, ap1: de[2], ap2: de[4], zap: za[2], lentes: L.extra === 'lentes', aros: L.extra === 'aros', apron: true, chica: true };
        }
        /* ---------- jugadora ---------- */
        const p = { x: 0, z: 2, vx: 0, vz: 0, yaw: 0, fx: 0, fz: -1, t: 0, work: 0, arms: 0 };
        p.mesh = persona(opcionesAntonia());
        p.mesh.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
        { const nm = sprite(etiqueta('Antonia', { size: 46, bg: '#2f6bff', color: '#f1f6ff' }), 1.9, .72, 3.65); p.mesh.add(nm); p.nom = nm; }
        p.hold = new THREE.Group(); p.hold.position.set(0, 1.5, .72); p.mesh.add(p.hold); scene.add(p.mesh);
        p.mesh.position.set(p.x, 0, p.z);
        function rehacerJugadora() {
          const v = p.mesh, pos = v.position.clone(), ry = v.rotation.y; scene.remove(v);
          p.mesh = persona(opcionesAntonia()); p.mesh.traverse((o) => { if (o.isMesh) o.castShadow = true; });
          p.nom = sprite(etiqueta('Antonia', { size: 46, bg: '#2f6bff', color: '#f1f6ff' }), 1.9, .72, 3.65); p.nom.visible = !cam.foco; p.mesh.add(p.nom);
          p.hold = new THREE.Group(); p.hold.position.set(0, 1.5, .72); p.mesh.add(p.hold); scene.add(p.mesh); p.mesh.position.copy(pos); p.mesh.rotation.y = ry;
          if (typeof heldMesh !== 'undefined' && heldMesh) { heldMesh = null; if (G.held) sostener(G.held); }
        }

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
        top.innerHTML = '<span class="pill" id="c3t">2:30</span><div class="meta"><small><span>Meta</span><span id="c3c">0 / 0</span></small><div class="prog"><b id="c3b" style="transform:scaleX(0)"></b></div></div>';
        const blibro = h('button', 'btn-p', '📖'); blibro.setAttribute('aria-label', 'Recetario'); const bpause = h('button', 'btn-p', '⏸'); bpause.setAttribute('aria-label', 'Pausa'); const bfull = h('button', 'btn-p bfull', '⛶'); bfull.setAttribute('aria-label', 'Pantalla completa'); const brot = h('button', 'btn-p brot', '🔄'); brot.setAttribute('aria-label', 'Girar a horizontal'); top.append(blibro, bpause, bfull, brot);
        const ords = h('div', 'ords');
        const llevo = h('div', 'llevo vacio', '');
        const joy = h('div', 'joy'); joy.innerHTML = '<div class="hint">🕹️</div><div class="base"><div class="knob"></div></div>';
        const act = h('button', 'act', '✋<small>Tomar / dejar</small>'); act.setAttribute('aria-label', 'Tomar o dejar');
        const salto = h('button', 'salto', '🦘<small>Saltar</small>'); salto.setAttribute('aria-label', 'Saltar (dos veces seguidas: abrazo con Babita)');
        const guiaEl = h('div', 'guia', '');
        const flechaEl = h('div', 'flecha', '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M6 20h26V8l18 20-18 20V36H6z" fill="#ffd23f" stroke="#0a1b4d" stroke-width="3.5" stroke-linejoin="round"/></svg>');
        wrap.append(top, ords, llevo, guiaEl, flechaEl, joy, act, salto);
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
          G.clientes.filter((c) => c.fase === 'pide').forEach((c) => {
            const r = c.rec, d = h('div', 'oc');
            d.innerHTML = `<em class="mn">${c.slot + 1}</em>${dishImg(r)}<b>${r.name}</b><div class="ing">${rtxt(r)}</div><div class="pac"><b></b></div>`;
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
          st.items = [{ k: 'dish', id: r.id, st: r.cook ? 'rawdish' : 'ready', pre: st.items.filter((x) => x.q).map((x) => QM[x.q]) }]; redibujarMesa(st);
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
          if (st.fuego) { if (hd) { toast('Deja lo que llevas en una mesa libre para apagar el fuego'); return; } if (!st.apagando) { st.apagando = true; ctx.beep(380, .1, 'triangle', .05); } return; }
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
              else if (st.items.length === 1 && st.items[0].k === 'dish' && st.items[0].st === 'ready' && hd.k === 'ing' && hd.st === 'chopped' && (hd.id === 'cilantro' || hd.id === 'limon')) {
                const d0 = st.items[0]; if (d0.toque) { toast('Ese plato ya tiene su toque final'); return; }
                d0.toque = hd.id; sostener(null); redibujarMesa(st); ctx.beep(900, .08, 'sine', .06); ctx.later(() => ctx.beep(1200, .1, 'sine', .05), 70); confeti(st.x, 1.5, st.z, ['✨', hd.id === 'limon' ? '🍋' : '🌿'], 6); toast('✨ Toque final: +10%'); return;
              }
              else if (st.items.length && st.items[0].k === 'dish') { toast('Recoge primero el plato'); return; }
              if (st.items.length >= 4) { toast('La mesa está llena'); return; }
              st.items.push(hd); sostener(null); redibujarMesa(st); ctx.beep(500, .05, 'triangle', .05); intentarArmar(st);
            } else if (st.items.length) { if (intentarArmar(st, true)) { sostener(st.items.pop()); redibujarMesa(st); return; } const it = st.items.pop(); sostener(it); redibujarMesa(st); ctx.beep(520, .05, 'triangle', .05); }
            return;
          }
          if (st.type === 'entrega') {
            const c = st.cli;
            if (st.estado === 'sucia') {
              if (hd) { toast('La mesa está sucia: deja lo que llevas y límpiala'); return; }
              if (!st.limpiando) { st.limpiando = true; st.limp = 0; ctx.beep(420, .06, 'triangle', .05); }
              return;
            }
            if (!hd) { if (c && c.fase === 'pide') toast('Mesa ' + (st.extra.slot + 1) + ' pidió ' + c.rec.name); return; }
            if (hd.k !== 'dish') { toast('Aquí se sirven platos armados'); return; }
            if (hd.st !== 'ready') { toast(hd.st === 'burnt' ? 'Ese plato se quemó' : 'Ese plato aún está crudo'); return; }
            if (!c) { toast('En esta mesa no hay nadie'); return; }
            if (c.fase === 'entra' || c.fase === 'sienta') { toast('Todavía se está sentando'); return; }
            if (c.fase !== 'pide') { toast('Ya tiene su plato'); return; }
            if (c.rec.id !== hd.id) { toast('Aquí pidieron ' + c.rec.name); return; }
            entregar(hd, st);
          }
        }
        const firmaEstado = () => (G.held ? clave(G.held) : '-') + '|' + stations.map((st) => (st.item ? clave(st.item) : st.items ? st.items.map(clave).join(',') : st.estado ? st.estado + (st.limpiando ? 'L' : '') : '')).join(';');
        function interactuar() { if (G.abrazo) return; const a = firmaEstado(); accion(); if (firmaEstado() !== a) G.idle = 0; }
        function entregar(it, st) {
          const c = st.cli; if (!c) return;
          const cal = calidad(it), frac = Math.max(0, c.pat / c.max), pago = Math.round(c.rec.price * cal);
          c.propina = Math.round(pago * .6 * frac * bonoPropina());
          G.earned += pago; G.served++; S.coins += pago; guardar(); ctx.setScore(G.earned);
          sostener(null); p.fiesta = .9; c.fase = 'come'; c.te = 0; mood(c.mesh, 'feliz'); c.burbuja.visible = false; c.bar.hide();
          st.platoG = platoMesh(it.id, 'ready', it.q, it.toque); st.platoG.position.copy(st.anchor); st.platoG.scale.setScalar(.95); st.g.add(st.platoG);
          if (cal >= 1.1) chispa(etiqueta('⭐ ¡A punto! +' + Math.round((cal - 1) * 100) + '%', { size: 30, bg: '#8be0a4' }), st.x, 3.05, st.z + .3, { size: 1.5, vy: .9, life: 1.3, grow: .2 }); else if (cal <= .92) chispa(etiqueta('Jugoso: ' + Math.round((cal - 1) * 100) + '%', { size: 30, bg: '#ffe27a' }), st.x, 3.05, st.z + .3, { size: 1.4, vy: .9, life: 1.1, grow: .2 });
          confeti(st.x, 2.2, st.z, ['❤️', '🪙', '⭐'], 8); chispa(etiqueta('+' + pago + ' 🪙', { size: 40, bg: '#f1f6ff' }), st.x, 2.6, st.z + .3, { size: 1.3, vy: 1.1, life: 1.1, grow: .2 });
          ctx.beep(880, .12, 'sine', .07); ctx.later(() => ctx.beep(1175, .16, 'sine', .07), 110);
          c.card && c.card.classList.add('fuera'); hud();
        }
        /* mesa sucia: el cliente deja el plato usado y una propina que se cobra al limpiar */
        function platoSucio() {
          const g = new THREE.Group(); platoBase(g);
          [[-.1, .04, .08], [.08, -.06, .06], [.14, .1, .05]].forEach(([x, z, r], i) => g.add(box(r, .03, r * .8, lam(i % 2 ? 0xd9a04a : 0xf0dfa8), x, .09, z)));
          g.add(box(.04, .015, .3, lam(0xc8d3ee), .5, .02, .04), box(.04, .015, .3, lam(0xc8d3ee), .6, .02, .04));
          g.add(cyl(.09, .075, .22, lam(0xdfeaff, { transparent: true, opacity: .55 }), 14, -.55, .11, -.1));
          return g;
        }
        function ensuciar(st, c) {
          st.estado = 'sucia'; st.limp = 0; st.limpiando = false; st.propina = c.propina || 0;
          if (st.platoG) { st.g.remove(st.platoG); }
          st.platoG = platoSucio(); st.platoG.position.copy(st.anchor); st.g.add(st.platoG);
          if (st.propina > 0) { for (let k = 0; k < Math.min(4, 1 + Math.floor(st.propina / 12)); k++) st.platoG.add(cyl(.09, .09, .025, lam(0xf0c24a), 14, .62 + (k % 2) * .04, .03 + Math.floor(k / 2) * .03, .25 + (k % 2) * .06)); }
          st.icono = sprite(emojiTex(st.propina > 0 ? '🪙' : '🧽'), .5, .5, 0); st.icono.position.set(0, 1.9, .1); st.g.add(st.icono);
        }
        function limpiarMesa(st) {
          if (st.platoG) { st.g.remove(st.platoG); st.platoG = null; }
          if (st.icono) { st.g.remove(st.icono); st.icono = null; }
          st.bar.hide(); st.limpiando = false; st.limp = 0;
          const t = st.propina || 0; st.propina = 0; st.estado = 'libre';
          if (t > 0) { G.earned += t; S.coins += t; guardar(); ctx.setScore(G.earned); chispa(etiqueta('+' + t + ' 🪙 propina', { size: 34, bg: '#ffe27a' }), st.x, 2.2, st.z + .4, { size: 1.6, vy: 1.0, life: 1.2, grow: .2 }); }
          confeti(st.x, 1.4, st.z, ['✨', '🫧'], 7); ctx.beep(660, .08, 'sine', .06); ctx.later(() => ctx.beep(990, .1, 'sine', .06), 80); hud();
        }

        /* ---------- clientes ---------- */
        function nuevoCliente() {
          const libres = delTipo('entrega').filter((t) => t.estado === 'libre');
          if (!libres.length) return false;
          const mesa = pick(libres), slot = mesa.extra.slot, rec = pick((() => { const l = unlocked(), a = []; l.forEach((r) => { for (let i = 0; i < (r.lvl === S.level ? 3 : 1); i++) a.push(r); }); return a; })());
          const mesh = persona({ skin: pick(SKIN), shirt: pick(SHIRTC), hair: pick(HAIRC), pelo: pick(['corto', 'largo', 'calvo', 'cola']), gorro: Math.random() < .25 ? 0x2f6bff : null, lentes: Math.random() < .3 });
          const nombre = pick(CLIENTES);
          const x = SLOTS[slot], z = ZSILLA, pat = Math.round(rec.time * (1 - .02 * (S.level - 1)));
          mesh.position.set(XPUERTA, 0, ZPASILLO); mesh.rotation.y = Math.PI / 2; scene.add(mesh);
          const burbuja = sprite(etiqueta(rec.emo, { size: 50 }), 1.1, .42, 0); burbuja.position.set(0, 3.45, 0); burbuja.visible = false; mesh.add(burbuja);
          const nom = sprite(etiqueta(nombre, { size: 30, bg: '#bfe0ff' }), 1.5, .56, 3.0); mesh.add(nom);
          const bar = barra(x, 2.8, z + .35, .9);
          const c = { slot, rec, mesh, x, z, pat, max: pat, nombre, mesa, bar, burbuja, fase: 'entra', sit: 0, ph: 0, sale: null, te: 0 };
          mesa.estado = 'ocupada'; mesa.cli = c;
          G.clientes.push(c); ctx.beep(900, .07, 'sine', .04);
          return true;
        }
        function quitarCliente(c) { c.fuera = true; scene.remove(c.mesh); bars.splice(bars.indexOf(c.bar), 1); scene.remove(c.bar.g); G.clientes = G.clientes.filter((x) => x !== c); if (c.mesa && c.mesa.cli === c) { c.mesa.cli = null; if (c.mesa.estado === 'ocupada') c.mesa.estado = 'libre'; } cartas(); }

        /* ---------- turno ---------- */
        function reiniciarCocina() {
          G.clientes.slice().forEach(quitarCliente);
          stations.forEach((st) => { if (st.fuego) apagar(st, true); st.ign = 0; st.apagando = false; });
          stations.forEach((st) => { st.item = null; if (st.itemG) { st.g.remove(st.itemG); st.itemG = null; } if (st.bar) st.bar.hide(); if (st.items) { st.items = []; redibujarMesa(st); } });
          delTipo('entrega').forEach((t) => { if (t.platoG) { t.g.remove(t.platoG); t.platoG = null; } if (t.icono) { t.g.remove(t.icono); t.icono = null; } t.estado = 'libre'; t.cli = null; t.limpiando = false; t.limp = 0; t.propina = 0; t.bar.hide(); });
          G.quake.desl.forEach((d) => scene.remove(d.mesh)); G.quake = nuevoQuake();
          G.abrazo = null; G.cdAbrazo = 0; p.ab = p.op = 0; p.aire = false; p.jy = 0; D.hy = D.hv = 0; if (D.item) soltarBoca(); D.item = null; D.obj = null; D.st0 = null; D.estado = 'sigue'; D.x = 1.4; D.z = 1.8; D.quieto = 0; D.cd = 24 + Math.random() * 10;
          sostener(null); p.x = 0; p.z = 2; p.vx = p.vz = 0; p.fx = 0; p.fz = -1; p.yaw = Math.PI; p.mesh.position.set(0, 0, 2);
          G.t = durTurno(S.level); G.earned = 0; G.served = 0; G.lost = 0; G.goal = metaTurno(S.level); G.spawnT = 1.2; G.idle = 0; secMostrado = -1; hud(); cartas();
        }
        function overlay(html, conVista) {
          const o = h('div', 'ov', html); wrap.appendChild(o);
          if (conVista) { const t = o.querySelector('.tarj'); if (t) { const v = h('div', 'vista', '<button data-v="full"></button><button class="vr" data-v="rot"></button>'); const tp = h('div', 'vtip', 'En el celular se juega mejor en pantalla completa o en horizontal.'); t.prepend(tp); t.prepend(v); aplicarVista(); } }
          return o;
        }
        function recetario(volver) {
          const o = overlay(`<div class="tarj grande"><h2>📖 Recetario</h2><p>Qué lleva cada plato. <span class="ing"><i>🔪</i></span> picado · <span class="ing"><i>🍳</i></span> cocido o a la estufa · <span class="ing"><i>🔥</i></span> al horno</p><div class="libro">${RECS.map((r) => { const bq = r.lvl > S.level; return `<div class="rec${bq ? ' bloq' : ''}">${dishImg(r)}<b>${r.name}</b><div class="ing">${bq ? '🔒 Nivel ' + r.lvl : rtxt(r)}</div><small>${bq ? '' : '🪙 ' + r.price}</small></div>`; }).join('')}</div><button class="go">Volver</button></div>`);
          o.classList.add('libro-ov'); o.querySelector('.go').onclick = () => { o.remove(); if (volver) volver(); };
        }
        function abrirLibro() {
          if (G.mode === 'juego') { G.mode = 'pausa'; recetario(() => { if (G.mode === 'pausa') G.mode = 'juego'; }); }
          else if (G.mode === 'pausa') recetario();
        }
        blibro.onclick = abrirLibro;
        /* ---------- historia, mapa de Chile y tienda ---------- */
        function mapaChile(act, fin) {
          const xs = [38, 40, 45, 47];
          return `<svg class="mapa" viewBox="0 0 124 214" role="img" aria-label="Mapa de Chile de norte a sur"><path d="M40 6 Q34 40 40 82 T46 122 T44 162 T48 208" fill="none" stroke="#0a1b4d" stroke-width="19" stroke-linecap="round"/><path d="M40 6 Q34 40 40 82 T46 122 T44 162 T48 208" fill="none" stroke="#bfe0ff" stroke-width="13" stroke-linecap="round"/><path d="M40 6 Q34 40 40 82 T46 122 T44 162 T48 208" fill="none" stroke="#2f6bff" stroke-width="2.5" stroke-dasharray="1 6" stroke-linecap="round"/>${ZONAS.map((z, i) => { const pas = fin || i < act, cur = !fin && i === act; return `<g><circle cx="${xs[i]}" cy="${z.y + 2}" r="${cur ? 9 : 7}" fill="${cur ? '#ffd23f' : pas ? '#2f6bff' : '#f1f6ff'}" stroke="#0a1b4d" stroke-width="2.5"${cur ? ' class="late"' : ''}/><text x="${xs[i] + 15}" y="${z.y + 6}" font-size="12" font-weight="800" fill="#0a1b4d" font-family="DM Sans,sans-serif">${z.nom}</text></g>`; }).join('')}</svg>`;
        }
        function historia(z, cont) {
          const i = ZONAS.indexOf(z), pl = RECS.filter((r) => r.lvl >= z.lv[0] && r.lvl <= z.lv[1]);
          const o = overlay(`<div class="tarj grande"><p class="peq">Capítulo ${i + 1} de ${ZONAS.length} · ${z.nom}</p><h2>${i === 0 ? 'Antonia abre su restaurante' : z.emo + ' ' + z.nom}</h2><div class="hist">${mapaChile(i)}<div class="tx"><p>${z.hist}</p><p class="peq">Platos de esta zona</p><div class="chips">${pl.map((r) => `<span>${r.emo} ${r.name}</span>`).join('')}</div></div></div><button class="go">${i === 0 ? '¡Abrir el restaurante!' : '¡Vamos!'}</button></div>`, true);
          o.querySelector('.go').onclick = () => { o.remove(); cont(); };
          ctx.beep(660, .12, 'sine', .05);
        }
        function final(cont) {
          S.fin = true; guardar();
          const o = overlay(`<div class="tarj grande"><p class="peq">Fin del viaje</p><h2>¡Restaurante abierto en todo Chile!</h2><div class="hist">${mapaChile(3, true)}<div class="tx"><p>Antonia ya cocina los platos de todo Chile, de norte a sur: del desierto a los palafitos y hasta el viento de la Patagonia.</p><p>Puedes seguir cocinando todos los turnos que quieras y mejorar tu local con las monedas que juntes.</p></div></div><button class="go">Seguir cocinando</button></div>`, true);
          confeti(p.x, 2.5, p.z, ['🎉', '⭐', '✨', '🇨🇱'], 18); ctx.beep(990, .3, 'sine', .07);
          o.querySelector('.go').onclick = () => { o.remove(); cont(); };
        }
        const MEJ = [
          { k: 'cuchillo', ic: '🔪', nom: 'Cuchillos afilados', ef: (n) => 'Cada picada tarda ' + [2.5, 2.1, 1.8, 1.5][n] + ' s', pre: [90, 200, 360] },
          { k: 'cocina', ic: '🔥', nom: 'Cocina más potente', ef: (n) => (n ? 'Cocina ' + n * 10 + '% más rápido' : 'Cocina a velocidad normal'), pre: [100, 220, 400] },
          { k: 'salon', ic: '🪑', nom: 'Salón más lindo', ef: (n) => 'Propinas +' + n * 12 + '%' + (n ? ' · ' + ['', 'faroles en las mesas', 'cortinas azules', 'marco dorado'][n] : ''), pre: [120, 260, 450] },
          { k: 'zapatos', ic: '👟', nom: 'Zapatillas de chef', ef: (n) => 'Antonia corre ' + (n ? '+' + n * 6 + '%' : 'a paso normal'), pre: [80, 180, 320] }
        ];
        function tienda(volver) {
          const o = overlay('<div class="tarj"></div>'); const t = o.firstChild;
          const dibuja = () => {
            t.innerHTML = `<h2>🛠 Mejorar el local</h2><p class="mon">Tienes <b>🪙 ${S.coins}</b></p><div class="tienda">${MEJ.map((m) => { const n = S.up[m.k], max = n >= 3, pr = m.pre[n]; return `<div class="mej"><span class="ic">${m.ic}</span><div><b>${m.nom}</b><small>${m.ef(n)}${max ? '' : ' → ' + m.ef(n + 1).split(' · ')[0]}</small><span class="niv">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></div>${max ? '<em>Al máximo ✓</em>' : `<button data-k="${m.k}" ${S.coins < pr ? 'disabled' : ''}>🪙 ${pr}</button>`}</div>`; }).join('')}</div><p class="peq">Las monedas las ganas sirviendo platos y limpiando mesas.</p><button class="go v">Volver</button>`;
            t.querySelectorAll('.mej button[data-k]').forEach((b) => { b.onclick = () => { const m = MEJ.find((x) => x.k === b.dataset.k), pr = m.pre[S.up[m.k]]; if (S.coins < pr) return; S.coins -= pr; S.up[m.k]++; guardar(); if (m.k === 'salon') aplicarSalon(); ctx.beep(880, .12, 'sine', .07); ctx.beep(1320, .16, 'sine', .06); dibuja(); }; });
            t.querySelector('.v').onclick = () => { o.remove(); if (volver) volver(); };
          };
          dibuja();
        }
        function vestidor(volver) {
          const o = overlay('<div class="vp"></div>'); o.classList.add('ves'); const vp = o.firstChild;
          wrap.classList.add('vest-on'); cam.foco = true; p.nom.visible = false; stations.forEach((s2) => { s2.g.visible = false; }); scene.children.forEach((c) => { if (c.isSprite) c.visible = false; }); D.mesh.visible = false; sostener(null); p.x = 0; p.z = 2; p.vx = p.vz = 0; p.yaw = .35; colocarCamara(0, true);
          let cat = 'gorro', quien = 'a';
          cam.perra = false; cam.pyaw = .55;
          cam.medirV = () => { const W0 = Math.max(1, wrap.clientWidth), H0 = Math.max(1, wrap.clientHeight); cam.lado = wrap.classList.contains('short') && !wrap.classList.contains('narrow'); cam.pf = Math.min(.72, vp.offsetHeight / H0); cam.pw = Math.min(.7, vp.offsetWidth / W0); };
          const hex = (n) => '#' + n.toString(16).padStart(6, '0');
          const cambiaQuien = (w) => {
            quien = w; cam.perra = w === 'b'; p.mesh.visible = w === 'a'; D.mesh.visible = w === 'b'; D.mesh.userData.nm.visible = false;
            if (w === 'b') { cat = 'collar'; D.mesh.position.set(p.x, 0, p.z); D.mesh.scale.setScalar(1.9); cam.pyaw = .55; cam.paro = 0; confeti(p.x, 2.4, p.z, ['💙', '✨'], 4); ctx.beep(900, .06, 'sine', .05); } else { cat = 'gorro'; D.mesh.scale.setScalar(1); }
            dibuja(); cam.medirV(); colocarCamara(0, true);
          };
          const dibuja = () => {
            const sc = vp.querySelector('.vopts') ? vp.querySelector('.vopts').scrollLeft : 0, st0 = vp.querySelector('.vtabs') ? vp.querySelector('.vtabs').scrollLeft : 0;
            const perra = quien === 'b', CAT = perra ? PERRA : ROPA, CATN = perra ? PERRAN : ROPAN, MIO = perra ? S.dog : S.look;
            vp.innerHTML = `<div class="vh"><div class="who"><button data-w="a" class="${perra ? '' : 'on'}">👗 Antonia</button><button data-w="b" class="${perra ? 'on' : ''}">🐾 Babita</button></div><span>🪙 ${S.coins}</span></div><div class="vtabs">${Object.keys(CAT).map((k) => `<button data-c="${k}" class="${k === cat ? 'on' : ''}">${CATN[k][1]} ${CATN[k][0]}</button>`).join('')}</div><div class="vopts">${CAT[cat].map((it) => {
              const pr = perra ? it[3] : rPrecio(cat, it), tengo = perra ? dTengo(cat, it) : rTengo(cat, it), on = MIO[cat] === it[0];
              const sw = typeof it[2] === 'number' ? `<i class="sw" style="background:${cat === 'delantal' && !perra ? `linear-gradient(135deg,${hex(it[2])} 55%,${hex(it[4])} 55%)` : hex(it[2])}"></i>` : `<i class="sw">${it[2]}</i>`;
              return `<button class="vo ${on ? 'on' : ''} ${tengo ? '' : 'lock'}" data-id="${it[0]}">${sw}<span>${it[1]}</span><em>${on ? '✓ puesto' : tengo ? 'Es tuyo' : '🪙 ' + pr}</em></button>`;
            }).join('')}</div><button class="go ok">Listo</button>`;
            vp.querySelector('.vopts').scrollLeft = sc; vp.querySelector('.vtabs').scrollLeft = st0;
            vp.querySelectorAll('.who button').forEach((b) => { b.onclick = () => { if (b.dataset.w !== quien) cambiaQuien(b.dataset.w); }; });
            vp.querySelectorAll('.vtabs button').forEach((b) => { b.onclick = () => { cat = b.dataset.c; ctx.beep(600, .04, 'triangle', .04); dibuja(); }; });
            vp.querySelectorAll('.vo').forEach((b) => {
              b.onclick = () => {
                if (perra) {
                  const it = dItem(cat, b.dataset.id), clave = 'perra.' + cat + ':' + it[0];
                  if (!dTengo(cat, it)) {
                    if (S.coins < it[3]) { toast('Te faltan ' + (it[3] - S.coins) + ' monedas'); ctx.beep(200, .12, 'triangle', .05); return; }
                    S.coins -= it[3]; S.own[clave] = true; ctx.beep(880, .1, 'sine', .07); ctx.beep(1320, .14, 'sine', .06); confeti(p.x, 2.6, p.z, ['✨', '🪙', '💙'], 7);
                  } else ctx.beep(700, .05, 'triangle', .05);
                  S.dog[cat] = it[0]; guardar(); rehacerPerra(); D.mesh.userData.nm.visible = false; D.hy = .01; D.hv = 3.6; ladrar(); dibuja(); return;
                }
                const it = rItem(cat, b.dataset.id);
                if (!rTengo(cat, it)) {
                  const pr = rPrecio(cat, it); if (S.coins < pr) { toast('Te faltan ' + (pr - S.coins) + ' monedas'); ctx.beep(200, .12, 'triangle', .05); return; }
                  S.coins -= pr; S.own[cat + ':' + it[0]] = true; ctx.beep(880, .1, 'sine', .07); ctx.beep(1320, .14, 'sine', .06); confeti(p.x, 2.2, p.z, ['✨', '🪙'], 6);
                } else ctx.beep(700, .05, 'triangle', .05);
                S.look[cat] = it[0]; guardar(); rehacerJugadora(); p.work = 0; dibuja();
              };
            });
            vp.querySelector('.ok').onclick = () => { cam.foco = false; cam.perra = false; cam.medirV = null; p.mesh.visible = true; p.nom.visible = true; stations.forEach((s2) => { s2.g.visible = true; }); scene.children.forEach((c) => { if (c.isSprite) c.visible = true; }); D.mesh.visible = true; D.mesh.scale.setScalar(1); D.mesh.userData.nm.visible = true; wrap.classList.remove('vest-on'); o.remove(); p.yaw = Math.PI; p.mesh.rotation.y = Math.PI; colocarCamara(0, true); ctx.beep(760, .08, 'sine', .06); volver(); };
          };
          dibuja(); cam.medirV();
        }
        function presentar() {
          G.mode = 'intro'; const z = zonaDe(S.level); aplicarZona(z); aplicarSalon(); reiniciarCocina();
          S.zv = S.zv || {};
          if (!S.zv[z.id]) { S.zv[z.id] = true; guardar(); historia(z, mostrarTurno); } else mostrarTurno();
          function mostrarTurno() {
            const nuevas = RECS.filter((r) => r.lvl === S.level);
            let pasos = S.visto ? '' : `<div class="pasos"><div><span>🕹️</span>Mueve a Antonia con el joystick de la izquierda (o con las flechas).</div><div><span>✋</span>El botón de la mano toma y deja cosas en la estación que tienes enfrente.</div><div><span>🔪</span>Deja el ingrediente en la tabla y quédate cerca: se pica solo.</div><div><span>🍳</span>La estufa y el horno cocinan, pero ¡no los dejes quemar!</div><div><span>🍽️</span>Arma el plato en la mesa azul y llévaselo al cliente en su mesa. Cuando se vaya, límpiala: deja propina.</div><div><span>💡</span>Si no sabes qué hacer, espera: el lugar al que ir se ilumina.</div></div>`;
            const nt = []; if (S.visto && S.turnos >= 1 && !S.vp) nt.push('<div><span>🐕</span>Babita, la perrita, te sigue por la cocina… y a veces roba un ingrediente. ¡Corre y atrápala!</div>'); if (S.turnos >= 1 && !S.vc) nt.push('<div><span>⭐</span>Mira la barra de cocción: <b>verde = a punto</b> y paga más. Si te pasas, se quema y se prende fuego: apágalo con las manos libres.</div>'); if (S.turnos >= 1 && !S.vj) nt.push('<div><span>🦘</span>Toca <b>Saltar</b> para saltar. Si lo tocas <b>dos veces seguidas</b>, Antonia se queda mirando a Babita y ella corre a darle un abrazo. En el vestidor también puedes ponerle ropa a Babita.</div>'); if (S.level >= 2 && !S.vq) nt.push('<div><span>🌎</span>¡En Chile tiembla! Si suena el aviso, agárrate: las cosas de las mesas resbalan y la paciencia se detiene un momento.</div>');
            if (nt.length) { pasos += `<div class="pasos">${nt.join('')}</div>`; if (S.turnos >= 1) S.vp = true; if (S.level >= 2) S.vq = true; if (S.turnos >= 1) { S.vc = true; S.vj = true; } }
            const o = overlay(`<div class="tarj"><p class="peq">${z.emo} ${z.nom} · ${z.lugar}</p><h2>Turno ${S.turnos + 1} · Nivel ${S.level}</h2><p>Meta: <b>${G.goal} monedas</b> en ${A.util.fmtTime(durTurno(S.level))}</p>${pasos}<p class="peq">${S.level === 1 ? 'Recetas de este nivel' : 'Recetas nuevas'}</p><div class="rl">${nuevas.map((r) => `<div>${dishImg(r)}<b>${r.name}</b><small class="ing">${rtxt(r)}</small></div>`).join('')}</div><div class="fila tres"><button class="go sec rcet">📖 Recetario</button><button class="go sec vest">👗 Vestidor</button><button class="go sec mejo">🛠 Mejorar · 🪙 <span class="mn2">${S.coins}</span></button><button class="go ya">¡A cocinar!</button></div></div>`, true);
            o.querySelector('.ya').onclick = () => { S.visto = true; guardar(); o.remove(); cuenta(); };
            o.querySelector('.rcet').onclick = () => { o.style.visibility = 'hidden'; recetario(() => { o.style.visibility = ''; }); };
            o.querySelector('.vest').onclick = () => { o.style.visibility = 'hidden'; vestidor(() => { o.style.visibility = ''; o.querySelector('.mn2').textContent = S.coins; }); };
            o.querySelector('.mejo').onclick = () => { o.style.visibility = 'hidden'; tienda(() => { o.style.visibility = ''; o.querySelector('.mn2').textContent = S.coins; }); };
          }
        }
        function cuenta() {
          G.mode = 'cuenta'; let n = 3;
          const paso = () => { const c = h('div', 'cuenta', `<b>${n || '¡Ya!'}</b>`); wrap.appendChild(c); ctx.beep(n ? 440 : 880, .15, 'sine', .07); ctx.later(() => c.remove(), 950); if (n === 0) { G.mode = 'juego'; return; } n--; ctx.later(paso, 800); };
          paso();
        }
        function terminar() {
          G.mode = 'fin'; const gano = G.earned >= G.goal, antes = S.level, zAntes = zonaDe(antes); S.turnos++; if (gano && S.level < MAXLV) S.level++;
          const zNueva = zonaDe(S.level), viaja = zNueva !== zAntes, cierra = gano && antes === MAXLV && !S.fin;
          S.best = Math.max(S.best, G.earned); guardar(); ctx.record(G.earned);
          const nuevas = RECS.filter((r) => r.lvl > antes && r.lvl <= S.level);
          const o = overlay(`<div class="tarj"><h2>${gano ? '¡Turno ganado!' : 'Turno terminado'}</h2><p>${gano ? (S.level > antes ? '¡Subiste al nivel ' + S.level + '!' : 'Llegaste a la meta') : 'La meta era de ' + G.goal + ' monedas. ¡Otra vez, chef!'}</p>${viaja ? `<p class="viaje">🧭 ¡Antonia viaja al ${zNueva.nom}! ${zNueva.emo}</p>` : ''}<div class="data"><div><b>${G.earned}</b><small>monedas</small></div><div><b>${G.served}</b><small>servidos</small></div><div><b>${G.lost}</b><small>se fueron</small></div></div>${nuevas.length ? '<p><b>' + (nuevas.length > 1 ? 'Recetas nuevas:' : 'Receta nueva:') + '</b> ' + nuevas.map((r) => r.emo + ' ' + r.name).join(', ') + '</p>' : ''}<p class="mon">Tienes <b>🪙 <span class="mn2">${S.coins}</span></b></p><div class="fila"><button class="go sec mejo">🛠 Mejorar el local</button><button class="go ya">${viaja ? 'Seguir el viaje' : 'Siguiente turno'}</button></div></div>`, true);
          o.querySelector('.ya').onclick = () => { o.remove(); if (cierra) final(presentar); else presentar(); };
          o.querySelector('.mejo').onclick = () => { o.style.visibility = 'hidden'; tienda(() => { o.style.visibility = ''; o.querySelector('.mn2').textContent = S.coins; }); };
          ctx.beep(gano ? 990 : 330, .3, 'sine', .07); if (gano) confeti(p.x, 2.5, p.z, ['🎉', '⭐', '✨'], 14);
        }
        function pausar(v) {
          if (G.mode !== 'juego' && G.mode !== 'pausa') return;
          if (v === false || G.mode === 'pausa') { G.mode = 'juego'; wrap.querySelectorAll('.ov.pausa').forEach((x) => x.remove()); return; }
          G.mode = 'pausa'; const o = overlay('<div class="tarj"><h2>En pausa</h2><p>Los clientes esperan, pero el reloj está detenido.</p><div class="fila"><button class="go sec">📖 Recetario</button><button class="go ya">Seguir cocinando</button></div></div>', true); o.classList.add('pausa'); o.querySelector('.ya').onclick = () => pausar(false); o.querySelector('.sec').onclick = () => recetario();
        }
        bpause.onclick = () => pausar();

        /* ---------- controles ---------- */
        act.onpointerdown = (e) => { e.preventDefault(); interactuar(); };
        act.onclick = (e) => { if (e.detail === 0) interactuar(); };
        salto.onpointerdown = (e) => { e.preventDefault(); saltar(); };
        salto.onclick = (e) => { if (e.detail === 0) saltar(); };
        const base_ = joy.querySelector('.base'), knob = joy.querySelector('.knob'); let jid = null, jo = null;
        const aLocal = (e) => { if (wrap.classList.contains('rot')) return { x: e.clientY, y: window.innerWidth - e.clientX }; const r = wrap.getBoundingClientRect(); return { x: e.clientX - r.left - wrap.clientLeft, y: e.clientY - r.top - wrap.clientTop }; };
        const mueveJoy = (e) => { const l = aLocal(e), dx = l.x - joy.offsetLeft - jo.x, dy = l.y - joy.offsetTop - jo.y, d = Math.hypot(dx, dy), m = 46, k = d > m ? m / d : 1; knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; jv = { x: Math.max(-1, Math.min(1, dx / m)), y: Math.max(-1, Math.min(1, dy / m)) }; };
        joy.onpointerdown = (e) => { if (jid != null) return; e.preventDefault(); jid = e.pointerId; try { joy.setPointerCapture(jid); } catch (er) {} const l = aLocal(e); jo = { x: l.x - joy.offsetLeft, y: l.y - joy.offsetTop }; base_.style.left = jo.x + 'px'; base_.style.top = jo.y + 'px'; joy.classList.add('on'); mueveJoy(e); };
        joy.onpointermove = (e) => { if (e.pointerId === jid) mueveJoy(e); };
        const finJoy = (e) => { if (e.pointerId !== jid) return; jid = null; jv = { x: 0, y: 0 }; knob.style.transform = ''; joy.classList.remove('on'); };
        joy.onpointerup = finJoy; joy.onpointercancel = finJoy;
        /* cortes con el dedo: deslizar sobre la escena pica más rápido si Antonia está junto a una tabla con algo por picar */
        let trazo = null;
        const tablaCerca = () => stations.find((s2) => s2.type === 'tabla' && s2.item && s2.item.st === 'raw' && !s2.fuego && Math.hypot(p.x - s2.x, p.z - s2.z) < 2.3);
        function cortar(st) {
          st.prog = Math.min(1, st.prog + .1); p.work = 1;
          ctx.beep(330 + Math.random() * 140, .04, 'square', .03);
          if (!reduce) { chispa(emojiTex('·'), st.x + (Math.random() - .5) * .5, 1.25, st.z, { size: .16, vy: 1.6, vx: (Math.random() - .5) * 1.6, life: .45, op: 0 }); chispa(humoTex(), st.x + (Math.random() - .5) * .4, 1.15, st.z, { size: .26, vy: .8, life: .45, op: .6 }); }
          st.knife.rotation.z = .55; st.knife.position.y = 1.12;
        }
        ctx.listen(renderer.domElement, 'pointerdown', (e) => { trazo = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
        ctx.listen(renderer.domElement, 'pointermove', (e) => {
          if (!trazo || e.pointerId !== trazo.id || G.mode !== 'juego') return;
          if (Math.hypot(e.clientX - trazo.x, e.clientY - trazo.y) < 44) return;
          trazo.x = e.clientX; trazo.y = e.clientY; const st = tablaCerca(); if (st) cortar(st);
        });
        const finTrazo = () => { trazo = null; };
        ctx.listen(renderer.domElement, 'pointerup', finTrazo); ctx.listen(renderer.domElement, 'pointercancel', finTrazo);
        let taMode = '', vx0 = null;
        ctx.listen(renderer.domElement, 'pointerdown', (e) => { if (cam.foco) vx0 = { x: e.clientX, id: e.pointerId }; });
        ctx.listen(renderer.domElement, 'pointermove', (e) => { if (cam.foco && vx0 && e.pointerId === vx0.id) { if (cam.perra) cam.pyaw += (e.clientX - vx0.x) * .014; else p.yaw += (e.clientX - vx0.x) * .014; vx0.x = e.clientX; cam.paro = tiempo + 2.5; } });
        const finVx = () => { vx0 = null; };
        ctx.listen(renderer.domElement, 'pointerup', finVx); ctx.listen(renderer.domElement, 'pointercancel', finVx);
        ctx.listen(window, 'keydown', (e) => {
          if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
          const k = e.key.toLowerCase();
          if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'w', 'a', 's', 'd'].includes(k)) e.preventDefault();
          if (k === 'escape') { pausar(); return; }
          if ((k === ' ' || k === 'e' || k === 'enter') && !e.repeat) { interactuar(); return; }
          if ((k === 'shift' || k === 'j') && !e.repeat) { saltar(); return; }
          keys[k] = true;
        });
        ctx.listen(window, 'keyup', (e) => { keys[e.key.toLowerCase()] = false; });
        ctx.listen(window, 'blur', () => { for (const k in keys) keys[k] = false; if (G.mode === 'juego') pausar(); });

        /* ---------- tamaño y cámara ---------- */
        let tiempo = 0, aviso = 0;
        const cam = { x: 0, z: 1.5 };
        function medir() {
          const w = wrap.clientWidth, hh = wrap.clientHeight; if (!w || !hh) return;
          wrap.classList.toggle('short', hh < 520); wrap.classList.toggle('narrow', w < 380); if (cam.medirV) cam.medirV();
          renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.setViewOffset(w, hh, 0, -(hh > 560 ? 54 : hh < 520 ? 56 : 40), w, hh); camera.updateProjectionMatrix();
        }
        /* pantalla completa y giro a horizontal (en iPhone no existe la API: se gira con CSS) */
        let rotado = false, marca = null;
        const esFull = () => wrap.classList.contains('full');
        function aplicarVista() {
          const full = esFull(), vertical = window.innerHeight > window.innerWidth;
          if (!vertical) rotado = false;
          const rot = full && rotado && vertical;
          wrap.classList.toggle('rot', rot);
          if (rot) { wrap.style.width = window.innerHeight + 'px'; wrap.style.height = window.innerWidth + 'px'; wrap.style.transform = 'translateX(' + window.innerWidth + 'px) rotate(90deg)'; }
          else { wrap.style.width = wrap.style.height = wrap.style.transform = ''; }
          wrap.querySelectorAll('[data-v=full]').forEach((b) => { b.classList.toggle('on', full); b.textContent = full ? '✕ Salir de pantalla completa' : '⛶ Pantalla completa'; });
          wrap.querySelectorAll('[data-v=rot]').forEach((b) => { b.classList.toggle('on', rot); b.textContent = rot ? '🔄 Volver a vertical' : '🔄 Jugar en horizontal'; });
          bfull.textContent = full ? '✕' : '⛶'; bfull.setAttribute('aria-label', full ? 'Salir de pantalla completa' : 'Pantalla completa'); brot.classList.toggle('on', rot);
          medir();
        }
        function entrarFull() {
          if (!esFull()) {
            marca = document.createComment('c3'); wrap.parentNode.insertBefore(marca, wrap); document.body.appendChild(wrap);
            wrap.classList.add('full'); document.documentElement.classList.add('c3-bloq');
            try { const r = wrap.requestFullscreen && wrap.requestFullscreen({ navigationUI: 'hide' }); if (r && r.then) r.then(() => { wrap.dataset.fs = '1'; }, () => {}); } catch (e) {}
          }
          aplicarVista();
        }
        function salirFull() {
          if (!esFull()) return;
          rotado = false; wrap.classList.remove('full', 'rot'); wrap.dataset.fs = '';
          if (marca && marca.parentNode) { marca.parentNode.insertBefore(wrap, marca); marca.remove(); } marca = null;
          document.documentElement.classList.remove('c3-bloq');
          try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
          try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) {}
          aplicarVista();
        }
        function girar() {
          if (rotado) { rotado = false; try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) {} aplicarVista(); return; }
          entrarFull();
          if (window.innerHeight <= window.innerWidth) { toast('Ya estás en horizontal'); return; }
          const css = () => { if (window.innerHeight > window.innerWidth) { if (document.fullscreenElement) { wrap.dataset.fs = ''; try { document.exitFullscreen(); } catch (e) {} } rotado = true; aplicarVista(); toast('Gira el celular hacia la izquierda ↺'); } };
          let pr = null; try { pr = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); } catch (e) {}
          if (pr && pr.then) pr.then(() => ctx.later(css, 700), css); else css();
        }
        bfull.onclick = () => (esFull() ? salirFull() : entrarFull());
        brot.onclick = girar;
        wrap.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-v]'); if (!b || !wrap.contains(b)) return; if (b.dataset.v === 'full') (esFull() ? salirFull() : entrarFull()); else girar(); });
        ctx.listen(window, 'resize', aplicarVista); ctx.listen(window, 'orientationchange', () => ctx.later(aplicarVista, 250));
        ctx.listen(document, 'fullscreenchange', () => { if (!document.fullscreenElement && esFull() && wrap.dataset.fs === '1') salirFull(); else aplicarVista(); });
        ctx.cleanup(() => { if (esFull()) salirFull(); });
        const ro = new ResizeObserver(medir); ro.observe(wrap); medir();
        function colocarCamara(dt, instant) {
          if (cam.foco) {
            /* Antonia se centra en el pedazo de pantalla que deja libre el panel (abajo o a la derecha) */
            const k = .728, pf = cam.lado ? 0 : (cam.pf || .4), pw = cam.lado ? (cam.pw || .5) : 0;
            const vo = camera.view ? -camera.view.offsetY / camera.view.fullHeight : 0; /* medir() baja la imagen unos píxeles: se compensa */
            const per = !!cam.perra, esc = per ? 1.9 : 1, cy = per ? .74 * esc : 1.9;
            let dz = Math.max(per ? 6.8 : 8.2, (per ? 1.62 * esc + .55 : 3.9) / (k * (1 - pf) * .92)); if (per) dz = Math.max(dz, 1.5 * esc / (k * camera.aspect * (1 - pw) * .9));
            const ly = cy - (pf / 2) * k * dz - vo * k * dz, dx = (pw / 2) * k * dz * camera.aspect;
            camera.position.set(p.x + dx + .8, Math.max(3.1, ly + 1.2), p.z + dz); camera.lookAt(p.x + dx, ly, p.z); return;
          }
          const zt = G.abrazo && G.abrazo.fase !== 'mira' ? 1 : 0; cam.zv = (cam.zv || 0) + (zt - (cam.zv || 0)) * (instant ? 1 : 1 - Math.exp(-3.2 * dt)); if (!zt && cam.zv < .004) cam.zv = 0; const zv = reduce ? cam.zv * .5 : cam.zv;
          const asp = camera.aspect, W = (cam.over ? 21.5 : asp < .62 ? 9.2 : asp < .8 ? 10.6 : asp < 1.4 ? 13 : asp < 1.9 ? 16.5 : asp < 2.4 ? 22 : 24) * (1 - .42 * zv), hf = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * asp);
          const dist = (W / 2) / Math.tan(hf / 2), el = THREE.MathUtils.degToRad(57 - 17 * zv);
          const lim = Math.max(0, (19.8 - W) / 2), px2 = G.abrazo ? D.x : p.x, pz2 = G.abrazo ? D.z : p.z, mx = lerp1(p.x, (p.x + px2) / 2, zv), mz = lerp1(p.z, (p.z + pz2) / 2, zv); const tx = Math.max(-lim, Math.min(lim, mx * .95)), tz = Math.max(-.4, Math.min(2.4, mz * lerp1(.5, .9, zv) + .2));
          const k = instant ? 1 : 1 - Math.exp(-5 * dt); cam.x += (tx - cam.x) * k; cam.z += (tz - cam.z) * k;
          const sh = cam.sh || 0; camera.position.set(cam.x + Math.sin(tiempo * 53) * .22 * sh, dist * Math.sin(el) + Math.sin(tiempo * 61 + 1) * .18 * sh, cam.z + dist * Math.cos(el) + Math.sin(tiempo * 47 + 2) * .15 * sh); camera.lookAt(cam.x, .9 * zv, cam.z);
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
        const pedidosVivos = () => G.clientes.filter((c) => c.fase === 'pide').sort((a, b) => a.pat / a.max - b.pat / b.max);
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
              return paso(c.mesa, `🍽️ ¡Llévaselo a la mesa ${c.slot + 1}!`, 'servir el plato');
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
          const listos = stations.filter((s) => s.item && ((s.type === 'tabla' && s.item.st === 'chopped') || ((s.type === 'estufa' || s.type === 'horno') && ((s.item.st === listoSt(s.item) && s.item.q !== 'jugoso') || s.item.st === 'burnt'))));
          if (listos.length) {
            const urg = (s) => (s.item.st === 'burnt' ? 2 : s.type === 'tabla' ? 1 : 0);
            const s = listos.sort((a, b) => urg(a) - urg(b) || dist2(a) - dist2(b))[0];
            if (s.item.st === 'burnt') return paso(s, '💨 Se quemó: sácalo y tíralo', 'sacar lo quemado');
            if (s.type === 'tabla') return paso(s, '🔪 Ya está picado: recógelo', 'recoger lo picado');
            return s.item.q === 'punto' ? paso(s, '⭐ ¡A punto! Recógelo ahora', 'recogerlo a punto') : paso(s, '✅ Bien cocido: recógelo antes de que se queme', 'recogerlo');
          }
          const conPlato = stations.find((s) => s.type === 'mesa' && s.items.some((i) => i.k === 'dish'));
          if (conPlato) { const d = conPlato.items[0]; return paso(conPlato, d.st === 'ready' ? '🍽️ Recoge el plato terminado' : '🍽️ Recoge el plato para cocinarlo', 'recoger el plato'); }
          const lista = stations.find((s) => { if (s.type !== 'mesa') return false; const r = exacta(s); return r && ambigua(r); });
          if (lista) return paso(lista, '🧑‍🍳 Con las manos vacías, toca la mesa para armar el plato', 'armar el plato (con las manos vacías)');
          const sucias = delTipo('entrega').filter((t) => t.estado === 'sucia');
          if (sucias.length) { const t = masCerca(sucias); return paso(t, t.propina > 0 ? `🧽 Limpia la mesa ${t.extra.slot + 1}: ¡dejaron propina!` : `🧽 Limpia la mesa ${t.extra.slot + 1}`, 'limpiar la mesa', { espera: t.limpiando && Math.hypot(p.x - t.x, p.z - t.z) < 2.2 }); }
          const asg = repartir(enCocina(), pedidosVivos());
          /* lo que falta, empezando por lo que hay que picar o cocinar; solo si queda una tabla o estufa libre para eso */
          const puesto = (k) => { const [id, e] = k.split(':'); return e === 'chopped' ? 'tabla' : e === 'cooked' ? (COOK_ING[id] === 'oven' ? 'horno' : 'estufa') : null; };
          const hayLibre = (t) => !t || delTipo(t).some((s) => !s.item);
          for (const a of asg) {
            const k = a.falta.slice().sort((x, y) => (x.endsWith(':raw') ? 1 : 0) - (y.endsWith(':raw') ? 1 : 0)).find((x) => hayLibre(puesto(x)));
            if (k) { const id = k.split(':')[0]; return paso(stations.find((s) => s.type === 'caja' && s.extra.id === id), `${EMO[id]} Toma ${NOM[id].toLowerCase()} de su caja`, 'tomar ' + NOM[id].toLowerCase()); }
          }
          const enProceso = stations.filter((s) => s.item && ((s.type === 'tabla' && s.item.st === 'raw') || ((s.type === 'estufa' || s.type === 'horno') && s.item.st !== 'burnt')));
          if (enProceso.length) { const s = masCerca(enProceso); return paso(s, s.type === 'tabla' ? '🔪 Quédate cerca de la tabla: se está picando' : s.item.q === 'jugoso' ? '⏳ Casi: espera a que se ponga verde (¡a punto!) para ganar más' : '⏳ Espera: se está cocinando', '', { espera: true }); }
          return null;
        }
        const pasoPerro = () => paso(perroSt, `🐕 ¡Babita se llevó ${NOM[D.item.id].toLowerCase()}! Atrápala`, 'atraparlo');
        const siguientePaso = () => (D.item ? pasoPerro() : G.held ? pasoConItem(G.held) : pasoLibre());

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
          if (G.mode === 'juego' && !G.abrazo) {
            G.idle += dt; acumGuia += dt;
            if (G.fuegos > 0) { const fs = stations.filter((s2) => s2.fuego).sort((a, b) => dist2(a) - dist2(b))[0]; GU.paso = G.held ? { st: null, lejos: '🔥 ¡Fuego! Deja lo que llevas en una mesa libre y apágalo' } : paso(fs, '🔥 ¡Fuego! Ve a apagarlo con las manos libres', 'apagar el fuego'); hay = GU.paso; }
            else if (G.quake && (G.quake.aviso || G.quake.activo)) { GU.paso = { st: null, lejos: G.quake.activo ? '🌎 ¡Temblor! Agárrate, ya va a pasar' : '🌎 Se viene un temblor: las cosas de las mesas pueden resbalar' }; hay = GU.paso; }
            else if (D.item) { GU.paso = pasoPerro(); hay = GU.paso; }
            else if (G.idle >= umbral) {
              if (G.idle - dt < umbral) acumGuia = 1;
              if (acumGuia >= .2) { acumGuia = 0; try { GU.paso = siguientePaso(); } catch (e) { console.error(e); GU.paso = null; } }
              hay = GU.paso;
            } else GU.paso = null;
          } else GU.paso = null;
          GU.q = !!(hay && hay.st);
          if (GU.q) { GU.st = hay.st; if (mk.st !== hay.st) colocarMarca(hay.st); if (hay.st.movil) mk.g.position.set(hay.st.x, 0, hay.st.z); }
          GU.v += ((GU.q ? 1 : 0) - GU.v) * (1 - Math.exp(-9 * dt));
          const v = GU.v; mk.g.visible = v > .02;
          if (mk.g.visible) {
            const pul = reduce ? .5 : .5 + .5 * Math.sin(tiempo * 5), f = reduce ? 1 : (tiempo * 1.1) % 1;
            mk.matAnillo.opacity = v * (.6 + .35 * pul); mk.matOnda.opacity = v * (1 - f) * .75; mk.onda.scale.set(1 + f * .3, 1 + f * .3, 1);
            mk.matCol.opacity = v * (.7 + .3 * pul); mk.matDisco.opacity = v * (.65 + .35 * pul); mk.flecha.material.opacity = v;
            mk.flecha.position.y = (mk.flecha.userData.y || 3) + (reduce ? 0 : Math.sin(tiempo * 5) * .14);
          }
          const cerca = GU.q && target === hay.st; const soloTexto = hay && !hay.st ? hay.lejos : null;
          if (soloTexto) { if (soloTexto !== GU.texto) { GU.texto = soloTexto; guiaEl.textContent = soloTexto; } }
          else if (GU.q) { const t = cerca && !hay.espera ? '✋ Toca ahora para ' + hay.cerca : hay.lejos; if (t !== GU.texto) { GU.texto = t; guiaEl.textContent = t; } }
          guiaEl.classList.toggle('on', GU.q || !!soloTexto);
          act.classList.toggle('pulsa', GU.q && cerca && !hay.espera);
          flechaEl.classList.toggle('on', GU.q && !cerca && !hay.espera && flechaBorde(hay.st));
        }

        /* ---------- Babita, la perrita: sigue a Antonia y a veces roba un ingrediente ---------- */
        /* ---------- vestuario de Babita (catálogo) ---------- */
        const PERRA = {
          collar: [['azul', 'Pañuelo azul', 0x2f6bff, 0], ['roja', 'Pañuelo rojo', 0xe8483c, 30], ['chilena', 'Pañuelo chileno', '⭐', 40], ['rosada', 'Collar rosado', 0xff8fb5, 30], ['dorada', 'Collar dorado', 0xf0c24a, 60], ['sin', 'Sin collar', '·', 0]],
          joya: [['sin', 'Nada', '·', 0], ['perlas', 'Perlas', '🤍', 90], ['cadena', 'Cadena y corazón', '💛', 120], ['medalla', 'Medalla', '🏅', 100], ['diamantes', 'Diamantes', '💎', 220], ['flores', 'Guirnalda de flores', '🌸', 70]],
          gorro: [['sin', 'Nada', '·', 0], ['chef', 'Gorro de chef', '🧑‍🍳', 60], ['gorra', 'Gorra azul', '🧢', 50], ['chupalla', 'Chupalla', '👒', 70], ['lana', 'Gorro de lana', '🧶', 50], ['corona', 'Corona', '👑', 160], ['fiesta', 'Gorro de fiesta', '🎉', 60], ['mono', 'Moño', '🎀', 40]],
          ropa: [['sin', 'Nada', '·', 0], ['delantal', 'Delantal de chef', '🍴', 80], ['poncho', 'Poncho', '🧣', 110], ['chaleco', 'Chaleco azul', '🦺', 90], ['sweater', 'Sweater rojo', '🧥', 90], ['capa', 'Capa de heroína', '🦸‍♀️', 130]],
          zapatos: [['sin', 'Descalza', '·', 0], ['azul', 'Botitas azules', 0x2f6bff, 60], ['roja', 'Botitas rojas', 0xe8483c, 60], ['rosada', 'Botitas rosadas', 0xff8fb5, 60], ['dorada', 'Botitas doradas', 0xf0c24a, 110]],
          lentes: [['sin', 'Nada', '·', 0], ['sol', 'Lentes de sol', '🕶️', 70], ['redondos', 'Lentes redondos', '👓', 80], ['corazon', 'Lentes corazón', '😍', 90]]
        };
        const PERRAN = { collar: ['Collar', '🔵'], joya: ['Joyas', '💎'], gorro: ['Gorro', '🧢'], ropa: ['Ropa', '🧥'], zapatos: ['Zapatos', '🥾'], lentes: ['Lentes', '🕶️'] };
        S.dog = Object.assign({ collar: 'azul', joya: 'sin', gorro: 'sin', ropa: 'sin', zapatos: 'sin', lentes: 'sin' }, S.dog || {});
        const dItem = (cat, id) => PERRA[cat].find((x) => x[0] === id) || PERRA[cat][0];
        const dTengo = (cat, it) => it[3] === 0 || !!S.own['perra.' + cat + ':' + it[0]];
        /* ---------- Babita: la perrita ---------- */
        function hacerPerro(o) {
          o = o || S.dog;
          const g = new THREE.Group(), cu = new THREE.Group(); g.add(cu);
          const pel = lam(0x17171d), osc = lam(0x0c0c11), hoc = lam(0x2a2a33), bco = lam(0xf5f7fb), neg = lam(0x050507), oro = lam(0xf0c24a), rojo = lam(0xe8483c), azu = lam(0x2f6bff);
          cu.add(box(.46, .4, .92, pel, 0, .58, 0), box(.47, .22, .34, pel, 0, .5, .3), box(.48, .16, .34, osc, 0, .74, -.18));
          const cab = new THREE.Group(); cab.position.set(0, .88, .52); cu.add(cab);
          cab.add(box(.4, .38, .4, pel, 0, 0, 0), box(.24, .2, .26, hoc, 0, -.09, .26), box(.1, .07, .06, neg, 0, -.03, .4), box(.42, .12, .2, osc, 0, .17, -.08));
          const ojos = [-1, 1].map((sx) => { /* ojos normales: blanco, pupila oscura y un brillito (cada ojo es un grupo para poder parpadear) */
            const eg = new THREE.Group(); eg.position.set(sx * .11, .05, .205);
            eg.add(box(.105, .105, .03, bco, 0, 0, 0, false), box(.066, .085, .03, lam(0x1c1109), sx * .006, -.003, .017, false), box(.024, .024, .02, bco, sx * .02, .024, .033, false)); cab.add(eg); return eg;
          });
          const o1 = box(.1, .28, .2, osc, -.24, .0, -.05), o2 = box(.1, .28, .2, osc, .24, .0, -.05); o1.rotation.z = .35; o2.rotation.z = -.35; cab.add(o1, o2);
          const cola = new THREE.Group(); cola.position.set(0, .8, -.46); cola.add(box(.09, .09, .4, osc, 0, .08, -.18)); cu.add(cola);
          const patas = [[-.15, .36], [.15, .36], [-.15, -.34], [.15, -.34]].map(([x, z]) => { const pg = new THREE.Group(); pg.position.set(x, .4, z); pg.add(box(.13, .4, .14, pel, 0, -.2, 0), box(.145, .17, .15, bco, 0, -.315, 0), box(.15, .08, .2, bco, 0, -.38, .03)); cu.add(pg); return pg; });
          const ex = { gemas: [], capa: null };
          /* --- collar y pañuelo --- */
          const cl = PERRA.collar.find((x) => x[0] === o.collar) || PERRA.collar[0];
          const band = (col) => cu.add(box(.5, .08, .46, lam(col), 0, .74, .38));
          const pano = (col) => { const bd = cyl(0, .13, .16, lam(col), 3, 0, .62, .64); bd.rotation.x = Math.PI; cu.add(bd); };
          const chapa = (col) => { const t = cyl(.06, .06, .025, lam(col), 14, 0, .64, .62); t.rotation.x = Math.PI / 2; cu.add(t); };
          if (o.collar === 'azul' || o.collar === 'roja') { band(cl[2]); pano(cl[2]); }
          else if (o.collar === 'chilena') { band(0xf5f7fb); pano(0xe8483c); cu.add(box(.12, .1, .02, azu, -.13, .62, .724, false), box(.04, .04, .02, bco, -.13, .62, .736, false)); }
          else if (o.collar === 'rosada') { band(0xff8fb5); chapa(0xf0c24a); }
          else if (o.collar === 'dorada') { band(0xf0c24a); chapa(0xff8fb5); }
          /* --- joyas: cuelgan sobre el pecho --- */
          const arco = (n, fn) => { for (let k = 0; k < n; k++) { const a = (-82 + 164 * k / (n - 1)) * Math.PI / 180, ca = Math.cos(a); fn(.25 * Math.sin(a), .66 - .12 * ca, .3 + .22 * ca, k); } };
          if (o.joya === 'perlas') arco(9, (x, y, z) => cu.add(sph(.05, lam(0xfaf6ee), x, y, z)));
          else if (o.joya === 'cadena') {
            arco(11, (x, y, z) => cu.add(box(.04, .04, .04, oro, x, y, z)));
            cu.add(sph(.05, rojo, -.035, .5, .53), sph(.05, rojo, .035, .5, .53)); const pt = box(.075, .075, .05, rojo, 0, .475, .53); pt.rotation.z = Math.PI / 4; cu.add(pt);
          } else if (o.joya === 'medalla') {
            arco(9, (x, y, z, k) => cu.add(box(.035, .035, .03, lam(k % 2 ? 0xf5f7fb : 0x2f6bff), x, y, z)));
            const md = cyl(.09, .09, .03, oro, 16, 0, .5, .54); md.rotation.x = Math.PI / 2; cu.add(md); const es = box(.06, .06, .02, rojo, 0, .5, .56, false); es.rotation.z = Math.PI / 4; cu.add(es);
          } else if (o.joya === 'diamantes') {
            arco(9, (x, y, z) => cu.add(box(.04, .04, .04, lam(0xdfe9ff), x, y, z)));
            [-.14, 0, .14].forEach((gx, k) => { const gm = new THREE.Mesh(trk(new THREE.OctahedronGeometry(k === 1 ? .085 : .06)), lam(0x7fe3ff, { emissive: 0x2a89b0 })); gm.position.set(gx, k === 1 ? .49 : .54, .53); gm.castShadow = true; cu.add(gm); ex.gemas.push(gm); });
          } else if (o.joya === 'flores') {
            arco(9, (x, y, z, k) => { cu.add(sph(.06, lam([0xff8fb5, 0xf5f7fb, 0xf4d34e][k % 3]), x, y, z)); if (k % 2 === 0) cu.add(sph(.035, lam(0x4aa14a), x, y - .05, z - .02)); });
          }
          /* --- gorros --- */
          const tp = .21;
          if (o.gorro === 'chef') { cab.add(cyl(.2, .2, .1, bco, 16, 0, tp + .05, -.02), sph(.23, bco, 0, tp + .24, -.02, 1, .85, 1)); }
          else if (o.gorro === 'gorra') { const br = box(.3, .03, .2, lam(0x1b47c9), 0, tp - .01, .29); br.rotation.x = .12; cab.add(box(.43, .13, .42, azu, 0, tp + .05, -.03), br, sph(.035, bco, 0, tp + .12, -.03)); }
          else if (o.gorro === 'chupalla') { const pj = lam(0xe6c98a); cab.add(cyl(.42, .42, .03, pj, 24, 0, tp, 0), cyl(.2, .23, .17, pj, 20, 0, tp + .1, 0), cyl(.235, .235, .05, lam(0x1b47c9), 20, 0, tp + .05, 0)); }
          else if (o.gorro === 'lana') { cab.add(sph(.24, azu, 0, tp + .04, -.02, 1, .85, 1.05), box(.44, .08, .44, bco, 0, tp - .04, -.02), sph(.075, bco, 0, tp + .27, -.02)); }
          else if (o.gorro === 'corona') {
            cab.add(cyl(.2, .2, .07, oro, 12, 0, tp + .03, -.02));
            for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, x = Math.sin(a) * .18, z = Math.cos(a) * .18 - .02; cab.add(box(.06, .12, .06, oro, x, tp + .13, z), sph(.035, lam([0xe8483c, 0x7fe3ff, 0xff8fb5, 0x7fe3ff, 0xe8483c][k]), x, tp + .21, z)); }
          } else if (o.gorro === 'fiesta') { cab.add(cyl(.09, .17, .16, azu, 16, 0, tp + .08, -.02), cyl(0, .1, .16, lam(0xff8fb5), 16, 0, tp + .24, -.02), sph(.05, oro, 0, tp + .33, -.02)); }
          else if (o.gorro === 'mono') {
            const bw = new THREE.Group(); bw.position.set(-.1, tp + .03, .04); bw.rotation.z = .15; const rs = lam(0xff7aa8);
            const l1 = box(.13, .1, .05, rs, -.09, .03, 0), l2 = box(.13, .1, .05, rs, .09, .03, 0); l1.rotation.z = .4; l2.rotation.z = -.4; bw.add(l1, l2, box(.05, .05, .06, rojo, 0, .01, 0)); cab.add(bw);
          }
          /* --- ropa --- */
          if (o.ropa === 'delantal') {
            cu.add(box(.4, .4, .03, bco, 0, .58, .485), box(.16, .1, .035, azu, 0, .5, .505), box(.5, .04, .1, bco, 0, .5, -.02), box(.06, .06, .06, bco, -.1, .5, -.1), box(.06, .06, .06, bco, .1, .5, -.1), box(.04, .03, .5, bco, -.19, .795, .2), box(.04, .03, .5, bco, .19, .795, .2));
          } else if (o.ropa === 'poncho') {
            cu.add(box(.58, .38, .7, lam(0xd5342b), 0, .61, .04));
            [.7, .6, .5].forEach((y, k) => cu.add(box(.585, .05, .705, lam([0xf5f7fb, 0x2f6bff, 0xf5f7fb][k]), 0, y, .04)));
            for (let k = 0; k < 7; k++) { const c = lam(k % 2 ? 0xf5f7fb : 0x2f6bff); cu.add(box(.05, .08, .03, c, -.27 + k * .09, .38, .395), box(.05, .08, .03, c, -.27 + k * .09, .38, -.315)); }
          } else if (o.ropa === 'chaleco') {
            cu.add(box(.5, .05, .62, azu, 0, .8, .08), box(.05, .32, .62, azu, -.265, .64, .08), box(.05, .32, .62, azu, .265, .64, .08), box(.5, .32, .04, azu, 0, .64, -.25), box(.2, .32, .03, azu, -.13, .62, .485), box(.2, .32, .03, azu, .13, .62, .485));
            [.6, .7].forEach((y) => cu.add(sph(.025, bco, .12, y, .51)));
          } else if (o.ropa === 'sweater') {
            const rj = lam(0xe35b52); cu.add(box(.54, .46, .66, rj, 0, .58, .13), box(.46, .1, .2, rj, 0, .8, .4));
            [.66, .52].forEach((y) => cu.add(box(.545, .05, .665, bco, 0, y, .13)));
            [0, 1].forEach((k) => { patas[k].add(box(.17, .2, .18, rj, 0, -.06, 0), box(.175, .035, .185, bco, 0, -.16, 0)); });
          } else if (o.ropa === 'capa') {
            const cg = new THREE.Group(), rj = lam(0xd5342b); cg.position.set(0, .8, 0); cu.add(cg);
            cg.add(box(.5, .04, .8, rj, 0, 0, -.06), box(.54, .03, .1, bco, 0, .005, .36));
            const col = new THREE.Group(); col.position.set(0, 0, -.47); col.add(box(.5, .5, .03, rj, 0, -.25, -.015), box(.5, .05, .035, oro, 0, -.47, -.015)); cg.add(col);
            cu.add(sph(.045, oro, 0, .81, .4)); ex.capa = col;
          }
          /* --- zapatos --- */
          if (o.zapatos && o.zapatos !== 'sin') { const zc = (PERRA.zapatos.find((x) => x[0] === o.zapatos) || [0, 0, 0x2f6bff])[2]; patas.forEach((pg) => pg.add(box(.18, .14, .235, lam(zc), 0, -.29, .03), box(.19, .04, .25, lam(0x20243a), 0, -.38, .03), box(.185, .03, .24, bco, 0, -.215, .03))); }
          /* --- lentes --- */
          if (o.lentes === 'sol') { const lm = lam(0x0a1b4d); cab.add(box(.15, .12, .03, lm, -.11, .05, .245, false), box(.15, .12, .03, lm, .11, .05, .245, false), box(.1, .03, .03, lm, 0, .08, .245, false), box(.02, .03, .2, lm, -.205, .08, .15, false), box(.02, .03, .2, lm, .205, .08, .15, false)); }
          else if (o.lentes === 'redondos') { const mo = lam(0xf0c24a), lc = lam(0x9fd2ff, { transparent: true, opacity: .55 }); [-1, 1].forEach((sx) => { const aro = new THREE.Mesh(trk(new THREE.TorusGeometry(.075, .014, 8, 18)), mo); aro.position.set(sx * .11, .05, .24); cab.add(aro); const lt = cyl(.07, .07, .01, lc, 16, sx * .11, .05, .24); lt.rotation.x = Math.PI / 2; cab.add(lt); }); cab.add(box(.06, .015, .015, mo, 0, .07, .24, false), box(.015, .015, .2, mo, -.2, .07, .14, false), box(.015, .015, .2, mo, .2, .07, .14, false)); }
          else if (o.lentes === 'corazon') { const rs = lam(0xff5c93); [-1, 1].forEach((sx) => { cab.add(sph(.045, rs, sx * .11 - .035, .075, .245, 1, 1, .4), sph(.045, rs, sx * .11 + .035, .075, .245, 1, 1, .4)); const pt = box(.075, .075, .03, rs, sx * .11, .03, .245, false); pt.rotation.z = Math.PI / 4; cab.add(pt); }); cab.add(box(.06, .015, .015, rs, 0, .07, .245, false), box(.015, .015, .2, rs, -.2, .07, .14, false), box(.015, .015, .2, rs, .2, .07, .14, false)); }
          const nm = sprite(etiqueta('Babita', { size: 30, bg: '#bfe0ff' }), 1.3, .49, 1.75); g.add(nm);
          g.traverse((q) => { if (q.isMesh) q.castShadow = true; });
          const sombra = blobSombra(.7); g.add(sombra); g.userData = { cu, cab, cola, patas, o1, o2, sombra, nm, ojos, gemas: ex.gemas, capa: ex.capa };
          return g;
        }
        function rehacerPerra() {
          const old = D.mesh, pos = old.position.clone(), ry = old.rotation.y, sc = old.scale.x;
          if (D.bocaG) old.userData.cab.remove(D.bocaG);
          scene.remove(old);
          D.mesh = hacerPerro(S.dog); D.mesh.position.copy(pos); D.mesh.rotation.y = ry; D.mesh.scale.setScalar(sc); D.mesh.visible = old.visible; scene.add(D.mesh);
          if (D.bocaG) D.mesh.userData.cab.add(D.bocaG);
          if (cam.foco) D.mesh.userData.nm.visible = false;
          const op = 1 - .92 * (cam.zv || 0); D.mesh.traverse((q) => { if (q.isSprite && q.userData.etq) q.material.opacity = op; });
        }
        const D = { x: 1.4, z: 1.8, yaw: 0, ph: 0, estado: 'sigue', item: null, st0: null, cd: 30, quieto: 0, sit: 0, tHuye: 0, wp: null, tWp: 0, obj: null, bocaG: null, atasco: 0 };
        D.mesh = hacerPerro(S.dog); D.mesh.position.set(D.x, 0, D.z); scene.add(D.mesh);
        const perroSt = { movil: true, type: 'quiltro', hw: .5, hd: .5, get x() { return D.x; }, get z() { return D.z; }, extra: {} };
        const chocaPerro = (nx, nz) => {
          const r = .24; if (nx < -9.5 || nx > 9.5 || nz < -2.55 || nz > 4.7) return true;
          for (const st of stations) { if (nx > st.x - st.hw - r && nx < st.x + st.hw + r && nz > st.z - st.hd - r && nz < st.z + st.hd + r) return true; }
          return false;
        };
        const ladrar = () => { ctx.beep(340, .09, 'square', .05); ctx.later(() => ctx.beep(290, .12, 'square', .05), 130); };
        /* la fila central ocupa todo el ancho: para pasar de un lado a otro hay que rodearla por los extremos */
        const ladoZ = (z) => (z > -.4 ? 1 : -1);
        function viaPerro(tx, tz) {
          if (ladoZ(D.z) === ladoZ(tz)) return [tx, tz];
          const ex = Math.abs(D.x - 7.8) < Math.abs(D.x + 7.8) ? 7.8 : -7.8;
          return Math.abs(D.x - ex) > .4 ? [ex, D.z] : [ex, tz];
        }
        const lineaLibre = (x0, z0, x1, z1) => { for (let k = 1; k <= 14; k++) { const t = k / 14; if (chocaPerro(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)) return false; } return true; };
        function moverPerro(tx, tz, sp, dt) {
          [tx, tz] = viaPerro(tx, tz);
          const dx = tx - D.x, dz = tz - D.z, d = Math.hypot(dx, dz); if (d < .05 || sp <= 0) return 0;
          const k = Math.min(1, sp * dt / d), mx = dx * k, mz = dz * k; let mov = 0;
          if (!chocaPerro(D.x + mx, D.z)) { D.x += mx; mov += Math.abs(mx); }
          if (!chocaPerro(D.x, D.z + mz)) { D.z += mz; mov += Math.abs(mz); }
          if (mov > 1e-4) { let a = Math.atan2(dx, dz) - D.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); D.yaw += a * (1 - Math.exp(-12 * dt)); }
          return mov / dt;
        }
        function soltarBoca() { if (D.bocaG) { D.mesh.userData.cab.remove(D.bocaG); D.bocaG = null; } }
        function candidatosRobo() {
          const out = [];
          stations.forEach((s) => {
            if (Math.hypot(p.x - s.x, p.z - s.z) < 3.2) return;
            if (s.type === 'tabla' && s.item && s.item.st !== 'burnt') out.push({ st: s, it: s.item });
            else if (s.type === 'mesa') { const i = s.items.findIndex((x) => x.k === 'ing' && x.st !== 'burnt'); if (i >= 0) out.push({ st: s, it: s.items[i] }); }
          });
          return out;
        }
        function robar() {
          const o = D.obj, s2 = o.st; D.obj = null;
          if (s2.type === 'tabla') { if (s2.item !== o.it) return false; s2.item = null; ponerMesh(s2, null); s2.bar.hide(); }
          else { const i = s2.items.indexOf(o.it); if (i < 0) return false; s2.items.splice(i, 1); redibujarMesa(s2); }
          D.item = o.it; D.st0 = s2; D.tHuye = 0; D.tWp = 0; D.wp = null; D.estado = 'huye';
          D.bocaG = itemMesh(o.it); D.bocaG.scale.setScalar(.5); D.bocaG.position.set(0, -.16, .46); D.mesh.userData.cab.add(D.bocaG);
          ladrar(); toast('¡Babita se llevó ' + NOM[o.it.id].toLowerCase() + '!'); return true;
        }
        function devolverItem(it, s2) {
          if (s2.type === 'tabla' && !s2.item && it.st !== 'cooked') { s2.item = it; ponerMesh(s2, it); return 'a su tabla'; }
          if (s2.type === 'mesa' && s2.items.length < 4 && !s2.items.some((x) => x.k === 'dish')) { s2.items.push(it); redibujarMesa(s2); intentarArmar(s2); return 'a la mesa'; }
          if (!G.held) { sostener(it); return 'a tus manos'; }
          const mesa = delTipo('mesa').find((m) => m.items.length < 4 && !m.items.some((x) => x.k === 'dish'));
          if (mesa) { mesa.items.push(it); redibujarMesa(mesa); intentarArmar(mesa); return 'a una mesa'; }
          return null;
        }
        /* ---------- fuego, burbujas y vapor ---------- */
        function burbujaTex() {
          if (TEX.burb) return TEX.burb;
          return (TEX.burb = trk(canvasTex(THREE, 64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.beginPath(); g.arc(32, 32, 24, 0, 7); g.fillStyle = 'rgba(255,255,255,.28)'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.95)'; g.stroke(); g.beginPath(); g.arc(24, 24, 6, 0, 7); g.fillStyle = 'rgba(255,255,255,.95)'; g.fill(); })));
        }
        function hervir(st, it, dt) {
          if (reduce) return;
          const sol = it.k === 'ing', prog = it.st === 'raw' || it.st === 'rawdish' ? Math.min(1, it.t / (st.cookT * .7)) : 1, inten = .25 + prog * .75;
          st.bub = (st.bub || 0) + dt * (3 + inten * 11);
          if (st.bub >= 1) {
            st.bub = 0; const bx = st.x + st.anchor.x + (Math.random() - .5) * .36, bz = st.z + (Math.random() - .5) * .32;
            if (sol) chispa(burbujaTex(), bx, st.anchor.y + .3, bz, { size: .07 + Math.random() * .05, vy: 1.6 + Math.random(), vx: (Math.random() - .5) * 1.2, vz: (Math.random() - .5) * 1.2, g: 7, life: .55, op: .9, color: 0xffe3a0 });
            else chispa(burbujaTex(), bx, st.anchor.y + .24, bz, { size: .11 + Math.random() * .1, vy: .55 + Math.random() * .5, life: .5, op: .9, grow: .7 });
          }
          if (st.itemG && !sol) st.itemG.position.y = st.anchor.y + Math.sin(tiempo * 40) * .007 * inten;
        }
        function encender(st) {
          if (st.fuego || !FLAM.includes(st.type)) return;
          if (st.item) { st.item = null; ponerMesh(st, null); }
          if (st.items && st.items.length) { st.items.length = 0; redibujarMesa(st); }
          st.ign = 0; st.apagando = false;
          const g = new THREE.Group(); g.position.set(st.anchor.x, st.anchor.y - .05, st.anchor.z);
          const fl = []; for (let k = 0; k < 4; k++) { const sp = sprite(emojiTex('🔥'), .95, 1.15); sp.position.set((k - 1.5) * .22, .5, k % 2 ? .1 : -.1); g.add(sp); fl.push(sp); }
          const glow = new THREE.Mesh(trk(new THREE.CircleGeometry(.85, 24)), trk(new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false })));
          glow.rotation.x = -Math.PI / 2; glow.position.y = .03; g.add(glow); st.g.add(g);
          st.fuego = { t: 0, sp: 0, ap: 0, g, fl, glow };
          ctx.beep(200, .5, 'sawtooth', .07); ctx.later(() => ctx.beep(330, .3, 'square', .04), 120);
          toast('🔥 ¡Fuego en ' + (st.nombre === 'tabla' ? 'la tabla' : st.type === 'mesa' ? 'una mesa' : 'la ' + st.type) + '! Toca ✋ para apagarlo');
          try { if (navigator.vibrate) navigator.vibrate(120); } catch (e) { /* sin vibración */ }
        }
        function apagar(st, silencio) {
          const f = st.fuego; if (!f) return;
          st.g.remove(f.g); st.fuego = null; st.apagando = false; if (st.bar) st.bar.hide();
          if (!silencio) { for (let k = 0; k < 6; k++) chispa(humoTex(), st.x + (Math.random() - .5) * .8, 1.2, st.z + (Math.random() - .5) * .6, { size: .7, vy: 1.1, life: 1, grow: 1.6, op: .7 }); confeti(st.x, 1.6, st.z, ['💨', '💦'], 6); ctx.beep(500, .2, 'sine', .05); ctx.later(() => ctx.beep(760, .16, 'sine', .05), 100); toast('💨 ¡Fuego apagado!'); }
        }
        function actualizarFuego(dt) {
          let n = 0;
          for (const st of stations) {
            const f = st.fuego; if (!f) continue; n++;
            f.t += dt;
            f.fl.forEach((sp, k) => { sp.scale.set(.95 * (1 + Math.sin(tiempo * 11 + k * 1.7) * .14), 1.15 * (1.05 + Math.sin(tiempo * 9 + k * 2.3) * .16), 1); sp.position.y = .5 + Math.sin(tiempo * 7 + k) * .05; });
            f.glow.material.opacity = .3 + Math.sin(tiempo * 13) * .08;
            const wx = st.x + st.anchor.x, wy = st.anchor.y + .5, wz = st.z + st.anchor.z;
            if (!reduce && dt > 0) {
              if (Math.random() < dt * 7) chispa(humoTex(), wx + (Math.random() - .5) * .5, wy + .6, wz, { size: .55, vy: 1.1, life: 1.3, grow: 1.7, op: .6, color: 0x4a4a52 });
              if (Math.random() < dt * 9) chispa(emojiTex('🔥'), wx + (Math.random() - .5) * .5, wy + .3, wz, { size: .22, vy: 1.7, vx: (Math.random() - .5) * .8, life: .55, op: .9 });
            }
            if (st.apagando) {
              const cerca = Math.hypot(p.x - st.x, p.z - st.z) < 2.4 && !G.held && G.mode === 'juego';
              if (cerca) {
                f.ap += dt / 1.5; p.work = 1; st.acc = (st.acc || 0) + dt;
                if (st.acc > .09 && !reduce) { st.acc = 0; chispa(burbujaTex(), p.x + p.fx * .7, 1.4, p.z + p.fz * .7, { size: .16, vx: p.fx * 2.6 + (Math.random() - .5) * .8, vz: p.fz * 2.6 + (Math.random() - .5) * .8, vy: .5, g: 4, life: .5, op: .9, color: 0xbfe0ff }); ctx.beep(900 + Math.random() * 200, .03, 'sawtooth', .015); }
                if (f.ap >= 1) { apagar(st); continue; }
              } else if (G.mode === 'juego') st.apagando = false;
            } else f.ap = Math.max(0, f.ap - dt * .6);
            if (st.bar) st.bar.set(st.apagando ? f.ap : 1 - f.sp / SPREAD, st.apagando ? 0x2f6bff : (Math.sin(tiempo * 10) > 0 ? 0xe8483c : 0xffb347), st.apagando ? '🧯' : '🔥', st.apagando ? 'Apagando' : '¡Fuego!');
            if (G.mode === 'juego' && dt > 0) {
              f.sp += dt;
              if (f.sp >= SPREAD) {
                f.sp = 0; const vec = stations.filter((s2) => s2 !== st && FLAM.includes(s2.type) && !s2.fuego && Math.hypot(s2.x - st.x, s2.z - st.z) < ALCANCE);
                if (vec.length && n < 4) encender(pick(vec));
              }
            }
          }
          G.fuegos = n;
        }
        /* ---------- salto y abrazo con Babita ---------- */
        G.cdAbrazo = 0;
        let ultOcup = -9;
        function puedeAbrazo() {
          if (G.mode !== 'juego' || G.abrazo || G.cdAbrazo > 0) return 'no';
          if (D.estado === 'roba' || D.estado === 'huye' || D.item) return 'ocupada';
          if (G.quake && (G.quake.activo || G.quake.aviso)) return 'no';
          return 'ok';
        }
        function saltar() {
          if (G.mode !== 'juego' || G.abrazo) return;
          const doble = tiempo - (p.ultSalto || -9) < .7; p.ultSalto = tiempo;
          if (doble) {
            const r = puedeAbrazo();
            if (r === 'ok') { p.ultSalto = -9; iniciarAbrazo(); return; }
            if (r === 'ocupada' && tiempo - ultOcup > 3) { ultOcup = tiempo; toast('Babita anda ocupada con otra cosa 🐾'); }
          }
          if (p.aire) return;
          p.aire = true; p.jvy = 5.7; ctx.beep(520, .06, 'sine', .05); ctx.later(() => ctx.beep(780, .05, 'sine', .04), 60);
          if (!reduce) chispa(humoTex(), p.x, .15, p.z, { size: .5, vy: .5, life: .45, grow: 1 });
          if (D.estado === 'sigue' && !D.item) ctx.later(() => { if (D.estado === 'sigue' && !D.hy) { D.hy = .001; D.hv = 4.4; } }, 150);
        }
        function iniciarAbrazo() {
          const HU = .85; let ux = D.x - p.x, uz = D.z - p.z; if (Math.hypot(ux, uz) < .3) { ux = p.fx; uz = p.fz; }
          /* de preferencia se abrazan de lado a la cámara, para que se vea bien */
          const a0 = Math.atan2(ux, uz), lado = (D.x - p.x) >= 0 ? 1 : -1; let sel = null;
          const angs = []; [lado, -lado].forEach((sg) => [0, .3, -.3, .6, -.6].forEach((o) => angs.push(sg * Math.PI / 2 + o))); [0, 1, -1, 2.3, -2.3, Math.PI].forEach((o) => angs.push(a0 + o));
          for (const a of angs) {
            const dx = Math.sin(a), dz = Math.cos(a);
            if (chocaPerro(p.x + dx * HU, p.z + dz * HU) || chocaPerro(p.x + dx * (HU + .35), p.z + dz * (HU + .35))) continue;
            for (const r of [3.6, 3.0, 2.4, 1.9]) if (!chocaPerro(p.x + dx * r, p.z + dz * r) && lineaLibre(p.x + dx * r, p.z + dz * r, p.x + dx * HU, p.z + dz * HU)) { sel = { dx, dz, r }; break; }
            if (sel) break;
          }
          if (!sel) { toast('No hay espacio para el abrazo aquí 🐾'); return; }
          G.abrazo = { fase: 'mira', t: 0, tot: 0, ux: sel.dx, uz: sel.dz, run: sel.r, HU, vel: 0, pit: 0, ab: 0, op: 0, arco: 0, y: 0, luz: 0, h: 0 };
          D.estado = 'abrazo'; D.obj = null; D.quieto = 0; p.fx = sel.dx; p.fz = sel.dz; G.idle = 0; ctx.beep(700, .06, 'sine', .05);
        }
        function terminarAbrazo() {
          G.abrazo = null; D.estado = 'sigue'; D.quieto = 0; D.cd = Math.max(D.cd, 14); G.cdAbrazo = 8; p.ab = p.op = 0; D.hy = 0; D.hv = 0;
          const u = D.mesh.userData; u.cu.position.z = 0; u.cu.position.y = 0; u.cab.rotation.set(0, 0, 0);
          D.hy = .001; D.hv = 3.6; /* saltito de felicidad al soltarse */
        }
        function actualizarAbrazo(dt) {
          G.cdAbrazo = Math.max(0, (G.cdAbrazo || 0) - dt);
          const A = G.abrazo; luzAbrazo.intensity += ((A ? A.luz * 11 : 0) - luzAbrazo.intensity) * (1 - Math.exp(-8 * dt));
          if (!A) return;
          if (G.mode !== 'juego' || A.tot > 14) { terminarAbrazo(); return; }
          A.t += dt; A.tot += dt; A.vel = 0; G.idle = 0;
          const qx = p.x, qz = p.z, ux = A.ux, uz = A.uz, sx = qx + ux * A.run, sz = qz + uz * A.run, HU = A.HU, yawP = Math.atan2(-ux, -uz);
          luzAbrazo.position.set(qx + ux * HU * .5, 1.7, qz + uz * HU * .5);
          // Antonia se queda quieta mirando a Babita
          let dy = Math.atan2(ux, uz) - p.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.yaw += dy * (1 - Math.exp(-9 * dt));
          const girarPerro = (k) => { let a = yawP - D.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); D.yaw += a * (1 - Math.exp(-k * dt)); };
          const f = A.fase;
          if (f === 'mira') {
            A.vel = moverPerro(sx, sz, 6.6, dt);
            if (Math.hypot(sx - D.x, sz - D.z) < .4 || A.t > 3.5) { if (A.t > 3.5) { D.x = sx; D.z = sz; } A.fase = 'espera'; A.t = 0; ladrar(); }
          } else if (f === 'espera') {
            girarPerro(14); A.op = suav(c01(A.t / .35)); A.arco = Math.sin(Math.min(1, A.t / .5) * Math.PI);
            if (A.t > .55) { A.fase = 'carga'; A.t = 0; }
          } else if (f === 'carga') {
            girarPerro(20); D.x -= ux * 9.2 * dt; D.z -= uz * 9.2 * dt; A.vel = 9.2; A.arco = 0;
            if (Math.hypot(D.x - qx, D.z - qz) <= 2.1 || A.t > 1.6) { A.fase = 'salto'; A.t = 0; A.x0 = D.x; A.z0 = D.z; }
          } else if (f === 'salto') {
            const tau = c01(A.t / .6), e = 1 - (1 - tau) * (1 - tau); D.yaw = yawP;
            D.x = lerp1(A.x0, qx + ux * HU, e); D.z = lerp1(A.z0, qz + uz * HU, e); A.y = 4 * 1.05 * tau * (1 - tau);
            A.pit = suav(c01(tau * 1.15)); A.op = 1 - suav(c01(tau * 1.3)); A.ab = suav(c01((tau - .4) / .6)); A.luz = tau * .9; A.arco = 0;
            if (tau >= 1) {
              A.fase = 'abrazo'; A.t = 0; A.y = 0; p.golpe = 1; ladrar();
              confeti(qx + ux * HU * .5, 1.8, qz + uz * HU * .5, ['💙', '❤️', '✨', '💙'], 9); ctx.beep(660, .1, 'sine', .07); ctx.later(() => ctx.beep(880, .12, 'sine', .06), 110); ctx.later(() => ctx.beep(1170, .16, 'sine', .06), 230);
            }
          } else if (f === 'abrazo') {
            D.yaw = yawP; D.x = qx + ux * HU; D.z = qz + uz * HU; A.pit = 1; A.ab = 1; A.op = 0; A.y = 0; A.luz = .65;
            A.h += dt; if (A.h > .34) { A.h = 0; confeti(qx + ux * HU * .5, 2.0, qz + uz * HU * .5, ['💙', '❤️'], 2); }
            if (A.t > 2.8) { A.fase = 'suelta'; A.t = 0; }
          } else if (f === 'suelta') {
            const tau = c01(A.t / .9), back = .35 * suav(tau); D.yaw = yawP;
            A.pit = 1 - suav(tau); A.ab = 1 - suav(c01(tau * 1.3)); A.luz = .65 * (1 - tau); D.x = qx + ux * (HU + back); D.z = qz + uz * (HU + back);
            if (A.t > .9) { terminarAbrazo(); return; }
          }
          p.ab = A.ab; p.op = A.op;
        }
        /* pose 3D de Babita: sobre las patas traseras, patas delanteras sobre los hombros de Antonia */
        function posarAbrazo() {
          const A = G.abrazo; if (!A) return; const u = D.mesh.userData, f = A.fase, pit = A.pit;
          const th = -.8 * pit, sn = Math.sin(th), cs = Math.cos(th);
          u.cu.rotation.x = th + (f === 'espera' ? .3 * A.arco : 0);
          u.cu.position.y = .4 - .4 * cs - .34 * sn; u.cu.position.z = -.34 - .4 * sn + .34 * cs;
          if (pit > .01) {
            const fr = -2.15 - th, mez = (a, b) => a * (1 - pit) + b * pit;
            u.patas[2].rotation.x = mez(u.patas[2].rotation.x, -th); u.patas[3].rotation.x = mez(u.patas[3].rotation.x, -th);
            u.patas[0].rotation.x = mez(u.patas[0].rotation.x, fr + Math.sin(tiempo * 7) * .06); u.patas[1].rotation.x = mez(u.patas[1].rotation.x, fr - Math.sin(tiempo * 7) * .06);
            u.cab.rotation.x = -.45 * pit; u.cab.rotation.z = Math.sin(tiempo * 3) * .06 * pit;
          }
          u.cola.rotation.y = Math.sin(tiempo * 17) * (f === 'mira' ? .55 : .9);
          const vuelo = f === 'salto' ? 1 : f === 'abrazo' ? .3 : 0; u.o1.rotation.z = .35 + .6 * vuelo * pit + (f === 'carga' ? .4 : 0); u.o2.rotation.z = -.35 - .6 * vuelo * pit - (f === 'carga' ? .4 : 0);
          D.mesh.position.set(D.x, A.y + (D.hy || 0), D.z); D.mesh.rotation.y = D.yaw; u.sombra.position.y = .04 - D.mesh.position.y; u.sombra.scale.setScalar(1.4 * (1 - A.y * .25));
        }
        /* detalles de la ropa y los ojos: parpadeo, brillo de diamantes, capa al viento */
        function animarPerraExtras(u, vel, dt, feliz) {
          D.parp = (D.parp || 0) - dt; if (D.parp <= 0 && !D.cierra) { D.cierra = .13; D.parp = 2.4 + Math.random() * 3.2; }
          let ab = 1; if (D.cierra > 0) { D.cierra -= dt; ab = Math.abs(D.cierra - .065) / .065 * .9 + .1; if (D.cierra <= 0) { D.cierra = 0; ab = 1; } }
          const ey = Math.min(ab, feliz ? .22 : 1); u.ojos.forEach((e) => { e.scale.y = ey; });
          if (u.gemas.length) u.gemas.forEach((gm, k) => { gm.rotation.y += dt * (1.6 + k * .4); gm.material.emissiveIntensity = .7 + .5 * Math.sin(tiempo * 3 + k * 1.7); });
          if (u.capa) u.capa.rotation.x = .1 + Math.min(vel, 6) * .09 + Math.sin(tiempo * 6 + vel) * (.03 + Math.min(vel, 6) * .02);
        }
        function actualizarPerro(dt) {
          const u = D.mesh.userData, vivo = G.mode === 'juego';
          if (cam.perra) { /* en el vestidor: Babita posa, mueve la cola y gira suave para mostrar su ropa */
            const t0 = tiempo, an = (D.hy || 0) > 0 || (D.hv || 0) > 0;
            if (tiempo > (cam.paro || 0)) cam.pyaw += (.55 + .75 * Math.sin(t0 * .6) - cam.pyaw) * (1 - Math.exp(-1.8 * dt));
            if (an) { D.hv -= 16 * dt; D.hy += D.hv * dt; if (D.hy <= 0) { D.hy = 0; D.hv = 0; } }
            u.patas.forEach((pg, k) => { pg.rotation.x = an ? (k < 2 ? -.5 : .35) : 0; }); u.cu.rotation.x = an ? -.12 : 0; u.cu.position.y = Math.sin(t0 * 2.3) * .012;
            u.cola.rotation.y = Math.sin(t0 * 11) * .6; u.cola.rotation.x = -.2; u.cab.rotation.z = Math.sin(t0 * 1.1) * .09; u.cab.rotation.x = Math.sin(t0 * .8) * .05 - (an ? .12 : 0);
            const tw = Math.max(0, Math.sin(t0 * 1.7 + 1)) > .985 ? .45 : 0; u.o1.rotation.z = .35 + tw; u.o2.rotation.z = -.35;
            D.mesh.position.set(p.x, (D.hy || 0) * 1.9, p.z); D.mesh.rotation.y = cam.pyaw; if (D.mesh.scale.x < 1.5) D.mesh.scale.setScalar(1.9);
            animarPerraExtras(u, an ? 2 : 0, dt, false); return;
          }
          let vel = 0;
          if (D.estado === 'sigue' || D.estado === 'merodea') {
            const dp = Math.hypot(p.x - D.x, p.z - D.z);
            const tx = Math.max(-9, Math.min(9, p.x - p.fx * 1.25 - p.fz * .55)), tz = Math.max(-2.2, Math.min(2.2, p.z - p.fz * 1.25 + p.fx * .55)), dd = Math.hypot(tx - D.x, tz - D.z);
            const sp = dd < .45 ? 0 : Math.min(5.9, 1.4 + dd * 2.4);
            vel = moverPerro(tx, tz, ladoZ(D.z) !== ladoZ(tz) ? 5.6 : sp, dt);
            if (vel < .2) { D.quieto += dt; } else D.quieto = 0;
            if (vivo && D.cd > 0 && !(G.quake && G.quake.activo)) D.cd -= dt;
            if (vivo && D.cd <= 0 && S.turnos >= 2 && G.t > 16 && !(G.quake && (G.quake.activo || G.quake.aviso))) {
              const c = candidatosRobo();
              if (c.length) { D.obj = pick(c); D.estado = 'roba'; D.tRoba = 0; ladrar(); chispa(emojiTex('❗'), D.x, 1.9, D.z, { size: .6, vy: .5, life: .8 }); }
              else D.cd = 6;
            }
          } else if (D.estado === 'roba') {
            const o = D.obj; D.tRoba += dt;
            const ok = o && ((o.st.type === 'tabla' && o.st.item === o.it) || (o.st.type === 'mesa' && o.st.items.includes(o.it)));
            const cerca = o && Math.hypot(p.x - o.st.x, p.z - o.st.z) < 2.0;
            if (!vivo || !ok || cerca || D.tRoba > 12) { D.estado = 'sigue'; D.obj = null; D.cd = 14 + Math.random() * 8; }
            else {
              const tx = o.st.x + (o.st.type === 'mesa' ? o.st.slotX[o.st.items.indexOf(o.it)] || 0 : 0), tz = o.st.z + o.st.hd + .5;
              vel = moverPerro(tx, tz, 3.4, dt);
              if (Math.hypot(tx - D.x, tz - D.z) < .4) { if (!robar()) { D.estado = 'sigue'; D.cd = 10; } }
            }
          } else if (D.estado === 'abrazo') {
            vel = G.abrazo ? G.abrazo.vel : 0;
          } else if (D.estado === 'huye') {
            D.tHuye += dt; D.tWp -= dt;
            if (D.tWp <= 0 || !D.wp || Math.hypot(D.wp.x - D.x, D.wp.z - D.z) < .5) {
              let mejor = null, md = -1;
              for (let i = 0; i < 12; i++) { const x = -8.4 + Math.random() * 16.8, z = ladoZ(D.z) > 0 ? .9 + Math.random() * 1.4 : -2.4 + Math.random() * 1.0; if (chocaPerro(x, z) || !lineaLibre(D.x, D.z, x, z)) continue; const d2 = Math.hypot(x - p.x, z - p.z) + (Math.hypot(x - D.x, z - D.z) < 7 ? 0 : -3); if (d2 > md) { md = d2; mejor = { x, z }; } }
              D.wp = mejor || { x: -8, z: 3 }; D.tWp = 1.6;
            }
            vel = moverPerro(D.wp.x, D.wp.z, 4.1, dt);
            if (vivo && Math.hypot(p.x - D.x, p.z - D.z) < 1.05) {
              const it = D.item, donde = devolverItem(it, D.st0); soltarBoca(); D.item = null;
              toast(donde ? '¡La atrapaste! ' + NOM[it.id] + ' vuelve ' + donde : '¡La atrapaste, pero ya no hay dónde ponerlo!');
              confeti(D.x, 1.6, D.z, ['✨', '🐕', '⭐'], 7); ladrar(); D.estado = 'sigue'; D.cd = 32 + Math.random() * 20; D.st0 = null;
            } else if (D.tHuye > 9) {
              soltarBoca(); toast('¡Babita se comió ' + NOM[D.item.id].toLowerCase() + '!'); confeti(D.x, 1.6, D.z, ['😋', '💨'], 5); D.item = null; D.estado = 'sigue'; D.cd = 32 + Math.random() * 20; D.st0 = null;
            }
          }
          D.sit += (((D.estado === 'sigue' && D.quieto > 1.2) ? 1 : 0) - D.sit) * (1 - Math.exp(-6 * dt));
          D.ph += dt * (4 + Math.min(vel, 6) * 2.1); const sw = Math.sin(D.ph) * Math.min(1, vel / 2.5);
          u.patas[0].rotation.x = sw * .8 * (1 - D.sit); u.patas[3].rotation.x = sw * .8 * (1 - D.sit); u.patas[1].rotation.x = -sw * .8 * (1 - D.sit); u.patas[2].rotation.x = -sw * .8 * (1 - D.sit) + D.sit * 1.1; u.patas[3].rotation.x += D.sit * 1.1;
          u.cu.rotation.x = -.42 * D.sit; u.cu.position.y = -.13 * D.sit + Math.abs(Math.sin(D.ph)) * .05 * Math.min(1, vel / 2.5);
          const alegre = D.estado === 'sigue' ? 1 : .4; u.cola.rotation.y = Math.sin(tiempo * (D.quieto > .3 ? 13 : 8)) * .55 * alegre; u.cola.rotation.x = D.estado === 'huye' ? .5 : -.2;
          u.cab.rotation.z = Math.sin(tiempo * 1.4) * .06; u.cab.rotation.x = D.estado === 'huye' ? .25 : 0; u.cab.rotation.y = Math.sin(tiempo * .9 + 1) * .42 * D.sit; { const tw = Math.max(0, Math.sin(tiempo * 1.7 + 1) - .96) * 11; u.o1.rotation.z = .35 + sw * .15 + tw; u.o2.rotation.z = -.35 - sw * .15 - Math.max(0, Math.sin(tiempo * 1.3 + 4) - .97) * 12; }
          if (D.hy > 0 || D.hv > 0) { D.hv -= 16 * dt; D.hy += D.hv * dt; if (D.hy <= 0) { D.hy = 0; D.hv = 0; } }
          D.mesh.position.set(D.x, D.hy || 0, D.z); D.mesh.rotation.y = D.yaw;
          animarPerraExtras(u, vel, dt, !!(G.abrazo && G.abrazo.fase === 'abrazo'));
        }

        /* ---------- terremoto: en Chile tiembla ---------- */
        const nuevoQuake = () => ({ activo: false, aviso: false, t: 0, hecho: S.level < 2, at: durTurno(S.level) * (.25 + Math.random() * .5), s1: false, s2: false, desl: [], gracia: 0, amp: 0, rum: 0 });
        G.quake = nuevoQuake();
        function deslizar() {
          const mesas = delTipo('mesa'); let n = 0;
          mesas.forEach((m, mi) => {
            if (m.items.some((i) => i.k === 'dish')) return;
            const mov = m.items.filter((i) => i.k === 'ing'); if (!mov.length) return;
            const vec = [mi - 1, mi + 1].filter((j) => j >= 0 && j < mesas.length && mesas[j].items.length < 4 && !mesas[j].items.some((i) => i.k === 'dish')); if (!vec.length) return;
            const it = pick(mov), dst = mesas[pick(vec)], idx = m.items.indexOf(it);
            m.items.splice(idx, 1); redibujarMesa(m);
            const mesh = itemMesh(it); mesh.scale.setScalar(.7); const x0 = m.x + m.slotX[idx];
            mesh.position.set(x0, ALTO + .02, m.z); scene.add(mesh);
            G.quake.desl.push({ mesh, it, src: m, dst, x0, x1: dst.x + dst.slotX[Math.min(3, dst.items.length)], t: 0 }); n++;
          });
          if (n) { toast('¡Las cosas resbalan por la mesa!'); ctx.beep(180, .25, 'triangle', .05); }
        }
        function actualizarQuake(dt) {
          const q = G.quake;
          if (G.mode === 'juego') {
            const pasado = durTurno(S.level) - G.t;
            if (!q.hecho && !q.aviso && !q.activo && pasado >= q.at - 2.4 && G.t > 12) {
              q.aviso = true; q.t = 0; toast('🌎 ¡Se viene un temblor!'); ladrar(); try { navigator.vibrate && navigator.vibrate([150, 80, 150]); } catch (e) {}
            }
            if (q.aviso) { q.t += dt; q.rum -= dt; if (q.rum <= 0) { q.rum = .32; ctx.beep(62 + Math.random() * 14, .3, 'sawtooth', .04); } if (q.t >= 2.4) { q.aviso = false; q.activo = true; q.t = 0; q.hecho = true; toast('🌎 ¡TEMBLOR! Agárrate'); try { navigator.vibrate && navigator.vibrate([300, 100, 300, 100, 500]); } catch (e) {} } }
            else if (q.activo) {
              q.t += dt; q.rum -= dt; if (q.rum <= 0) { q.rum = .14; ctx.beep(48 + Math.random() * 20, .2, 'sawtooth', .07); }
              if (q.t > 1 && !q.s1) { q.s1 = true; deslizar(); } if (q.t > 2.6 && !q.s2) { q.s2 = true; deslizar(); }
              if (!reduce && Math.random() < dt * 14) chispa(humoTex(), -9 + Math.random() * 18, 4.4, -5 + Math.random() * 9, { size: .6, vy: -1.1, life: 1.2, op: .35, color: 0xb9a88a });
              if (q.t >= 4.4) { q.activo = false; q.gracia = 3.5; toast('Ya pasó. Revisa las mesas'); ctx.beep(330, .2, 'sine', .05); }
            }
            if (q.gracia > 0) q.gracia -= dt;
          }
          const objetivo = q.activo ? Math.min(1, q.t / .35) * Math.min(1, (4.4 - q.t) / .9) : q.aviso ? .12 * Math.min(1, q.t / 1.5) : 0;
          q.amp += (objetivo - q.amp) * (1 - Math.exp(-14 * dt));
          const am = reduce ? q.amp * .15 : q.amp;
          lamp.position.x = Math.sin(tiempo * 9) * am * .8; (scene.userData.ollas || []).forEach((o, i) => { o.rotation.z = Math.sin(tiempo * 7 + i) * am * .5 + (reduce ? 0 : Math.sin(tiempo * .8 + i * 1.9) * .035); });
          cam.sh = am;
          for (let i = q.desl.length - 1; i >= 0; i--) {
            const d = q.desl[i]; d.t += dt / .6; const e = ease(d.t);
            d.mesh.position.x = d.x0 + (d.x1 - d.x0) * e; d.mesh.position.y = ALTO + .02 + Math.sin(Math.min(1, d.t) * Math.PI) * .12; d.mesh.rotation.y = e * 2.4;
            if (d.t >= 1) {
              scene.remove(d.mesh); q.desl.splice(i, 1);
              const to = (d.dst.items.length < 4 && !d.dst.items.some((x) => x.k === 'dish')) ? d.dst : (d.src.items.length < 4 ? d.src : null);
              if (to) { to.items.push(d.it); redibujarMesa(to); intentarArmar(to); }
            }
          }
        }

        /* ---------- bucle ---------- */
        const chocan = (nx, nz) => {
          const r = .36; if (nx < -9.5 || nx > 9.5 || nz < -2.55 || nz > 4.7) return true;
          for (const st of stations) { if (nx > st.x - st.hw - r && nx < st.x + st.hw + r && nz > st.z - st.hd - r && nz < st.z + st.hd + r) return true; }
          return false;
        };
        function actualizarJugadora(dt) {
          let ix = jv.x, iz = jv.y;
          if (Math.hypot(ix, iz) < .18) { ix = iz = 0; ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0); iz = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0); }
          let l = Math.hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; l = 1; }
          if (G.mode !== 'juego' || G.abrazo) { ix = iz = 0; l = 0; }
          const sp = 5.3 * (1 + .06 * S.up.zapatos), k = 1 - Math.exp(-14 * dt);
          p.vx += (ix * sp - p.vx) * k; p.vz += (iz * sp - p.vz) * k;
          if (G.quake && G.quake.activo) { p.vx += (Math.random() - .5) * 1.6; p.vz += (Math.random() - .5) * 1.6; }
          let nx = p.x + p.vx * dt, nz = p.z + p.vz * dt;
          if (!chocan(nx, p.z)) p.x = nx; else p.vx = 0; if (!chocan(p.x, nz)) p.z = nz; else p.vz = 0;
          const v = Math.hypot(p.vx, p.vz);
          if (l > .1) { p.fx = ix / l; p.fz = iz / l; const ty = Math.atan2(p.fx, p.fz); let d = ty - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d * (1 - Math.exp(-16 * dt)); }
          if (!reduce && v > 3.9 && !p.aire && dt > 0) { p.pu = (p.pu || 0) - dt; if (p.pu <= 0) { p.pu = .15; chispa(humoTex(), p.x - p.fx * .3 + (Math.random() - .5) * .2, .1, p.z - p.fz * .3, { size: .3, vy: .35, life: .45, grow: 1.3, op: .3, color: 0xdbe7ff }); } }
          p.t += dt * (2 + v * 1.9); const sw = Math.sin(p.t) * Math.min(1, v / 3.5);
          const m = p.mesh, u = m.userData, mov = Math.min(1, v / 3.5), suave = reduce ? .4 : 1;
          // salto: sube, flota un instante y cae con un rebote suave
          if (p.aire) { p.jvy -= 17 * dt; p.jy = (p.jy || 0) + p.jvy * dt; if (p.jy <= 0) { p.jy = 0; p.aire = false; p.aterr = .2; if (!reduce) chispa(humoTex(), p.x, .15, p.z, { size: .55, vy: .45, life: .45, grow: 1 }); ctx.beep(300, .05, 'triangle', .05); } }
          p.aterr = Math.max(0, (p.aterr || 0) - dt);
          const jy = p.jy || 0, pa = (p.pa = (p.pa || 0) + ((p.aire ? 1 : 0) - (p.pa || 0)) * (1 - Math.exp(-14 * dt)));
          const ab = p.ab || 0, op = p.op || 0; p.golpe = (p.golpe || 0) * Math.exp(-5 * dt);
          // salto de alegría al servir: dura .9 s, sube y baja con los brazos arriba
          if (p.fiesta > 0) p.fiesta = Math.max(0, p.fiesta - dt);
          const fi = p.fiesta > 0 ? Math.sin(Math.PI * (1 - p.fiesta / .9)) : 0;
          // cuerpo: se inclina hacia donde va, se balancea al pisar y respira cuando está quieta
          p.lean = (p.lean || 0) + ((mov * .13 + (p.work ? .1 : 0)) * suave - (p.lean || 0)) * (1 - Math.exp(-9 * dt));
          m.rotation.order = 'YXZ';
          m.position.set(p.x, Math.abs(Math.sin(p.t)) * .07 * mov + fi * .42 * suave + jy, p.z); m.rotation.y = p.yaw;
          m.rotation.x = p.lean + ab * .12 - p.golpe * .22; m.rotation.z = Math.cos(p.t) * .035 * mov * suave + Math.sin(tiempo * 2.4) * .03 * ab;
          u.sombra.position.y = .04 - m.position.y; u.sombra.scale.setScalar((.72 + (v > .3 ? .04 : 0)) * 2 * (1 - fi * .22 - jy * .2));
          const resp = (1 - mov) * Math.sin(tiempo * 2.1) * (1 - pa), est = (p.aire ? Math.min(.09, Math.abs(p.jvy) * .011) : 0) - (p.aterr / .2) * .12;
          m.scale.set(1 - resp * .004 - est * .5, 1 + resp * .01 + est, 1 - resp * .004 - est * .5);
          u.piernas[0].rotation.x = sw * .9 * (1 - pa) - .8 * pa; u.piernas[1].rotation.x = -sw * .9 * (1 - pa) + .35 * pa;
          const sost = G.held ? 1 : 0; p.arms += (sost - p.arms) * (1 - Math.exp(-12 * dt));
          const trab = p.work ? Math.sin(tiempo * 16) * .5 : 0;
          const bal = Math.sin(tiempo * 1.7) * .035 * (1 - mov);
          let x0 = -sw * .8 * (1 - p.arms) - p.arms * 1.25 + trab + bal - fi * 2.6 - pa * .9, x1 = sw * .8 * (1 - p.arms) - p.arms * 1.25 - trab - bal - fi * 2.6 - pa * .9;
          let z0 = p.arms * -.1 - fi * .35 - pa * .3, z1 = p.arms * .1 + fi * .35 + pa * .3;
          // brazos abiertos para recibir a Babita y brazos cerrados en el abrazo
          x0 += (-.75 - x0) * op; x1 += (-.75 - x1) * op; z0 += -.85 * op; z1 += .85 * op;
          x0 += (-1.3 - x0) * ab; x1 += (-1.3 - x1) * ab; z0 += .5 * ab; z1 -= .5 * ab;
          u.brazos[0].rotation.x = x0; u.brazos[1].rotation.x = x1; u.brazos[0].rotation.z = z0; u.brazos[1].rotation.z = z1;
          // cabeza: contrarresta la inclinación, mira a los lados cuando está quieta y asiente al picar
          const quieta = (1 - mov) * (p.work ? 0 : 1) * (1 - ab);
          u.cabeza.rotation.x = -p.lean * .75 + (p.work ? Math.sin(tiempo * 16) * .045 : 0) - fi * .18 + ab * .5 - op * .12;
          u.cabeza.rotation.y = Math.sin(tiempo * 1.3) * .05 + Math.sin(tiempo * .6) * .16 * quieta;
          u.cabeza.rotation.z = Math.sin(tiempo * .9 + 1) * .025 * quieta + ab * .14 + op * Math.sin(tiempo * 3) * .06;
        }
        function actualizarEstaciones(dt) {
          p.work = 0;
          for (const st of stations) {
            if (st.type === 'tabla') {
              const it = st.item;
              if (it && it.st === 'raw') {
                const cerca = Math.hypot(p.x - st.x, p.z - st.z) < 2.3;
                if (cerca) { if (!G.tipCorte && !reduce) { G.tipCorte = true; toast('🔪 Desliza el dedo por la pantalla para picar más rápido'); } st.prog += dt / chopT(); p.work = 1; st.knife.rotation.z = Math.sin(tiempo * 16) * .35; st.knife.position.y = 1.05 + Math.abs(Math.sin(tiempo * 16)) * .07; st.acc = (st.acc || 0) + dt; if (st.acc > .22) { st.acc = 0; chispa(emojiTex('·'), st.x, 1.25, st.z, { size: .16, vy: 1.4, vx: (Math.random() - .5) * 1.2, life: .5, op: .0 }); if (!reduce) chispa(humoTex(), st.x + (Math.random() - .5) * .4, 1.15, st.z, { size: .22, vy: .9, life: .5, op: .7 }); ctx.beep(300 + Math.random() * 80, .03, 'square', .02); } }
                st.bar.set(st.prog, 0x2f6bff, itemEmo(it));
                if (st.prog >= 1) { it.st = 'chopped'; ponerMesh(st, it); st.bar.hide(); st.knife.rotation.z = 0; st.knife.position.y = 1.05; ctx.beep(760, .1, 'sine', .06); confeti(st.x, 1.3, st.z, ['✨'], 5); }
              } else if (!it) { st.knife.rotation.z = 0; st.knife.position.y = 1.05; }
            } else if (st.type === 'mesa') {
              const rx = exacta(st);
              if (rx && ambigua(rx)) st.bar.set(1, 0x4cc46a, rx.emo); else if (st.bar.g.visible) st.bar.hide();
            } else if (st.type === 'estufa' || st.type === 'horno') {
              const it = st.item; let encendido = false;
              if (!it) st.ign = 0;
              if (it && !st.fuego) {
                if (!(G.quake && G.quake.activo)) it.t += dt; encendido = true;
                const cT = st.cookT * (1 - .1 * S.up.cocina), jT = cT * .7, PT = 2.2;
                const listoSt = it.k === 'dish' ? 'ready' : 'cooked', crudoSt = it.k === 'dish' ? 'rawdish' : 'raw';
                if (it.st === crudoSt) {
                  st.bar.set(it.t / jT, 0xf59a3a, itemEmo(it), '');
                  if (it.t >= jT) { it.st = listoSt; it.q = 'jugoso'; ponerMesh(st, it); ctx.beep(860, .1, 'sine', .06); if (!reduce) chispa(humoTex(), st.x, 1.4, st.z, { size: .6, vy: .9, life: .7, grow: 1.4, op: .6 }); }
                } else if (it.st === listoSt) {
                  if (it.q === 'jugoso') {
                    st.bar.set((it.t - jT) / (cT - jT), 0xffd23f, itemEmo(it), 'Jugoso');
                    if (it.t >= cT) { it.q = 'punto'; ponerMesh(st, it); ctx.beep(1040, .14, 'sine', .07); ctx.later(() => ctx.beep(1320, .12, 'sine', .06), 90); confeti(st.x, 1.5, st.z, ['✨', '⭐'], 6); }
                  } else if (it.q === 'punto') {
                    st.bar.set(1 - (it.t - cT) / PT, 0x4cc46a, itemEmo(it), '¡A punto!');
                    if (it.t >= cT + PT) { it.q = 'cocido'; ponerMesh(st, it); ctx.beep(620, .1, 'triangle', .05); }
                  } else {
                    const rest = cT + st.burnT - it.t, urg = rest < 2.4;
                    st.bar.set(rest / (st.burnT - PT), urg ? (Math.sin(tiempo * 16) > 0 ? 0xe8483c : 0xffb4ab) : 0xb5651d, itemEmo(it), urg ? '¡Se quema!' : 'Bien cocido');
                    if (urg) { aviso += dt; if (aviso > .4) { aviso = 0; ctx.beep(900, .06, 'square', .04); if (!reduce) chispa(emojiTex('❗'), st.x, 2.3, st.z + .2, { size: .5, vy: .3, life: .45 }); } }
                    if (rest <= 0) { it.st = 'burnt'; it.q = null; st.ign = 0; ponerMesh(st, it); ctx.beep(150, .4, 'sawtooth', .06); toast('¡Se quemó! Sácalo o se prende fuego 🔥'); }
                  }
                } else if (it.st === 'burnt') {
                  st.ign = (st.ign || 0) + dt;
                  st.bar.set(1 - st.ign / IGN, Math.sin(tiempo * 12) > 0 ? 0xe8483c : 0x6b1d14, '💨', '¡Se quema!');
                  if (Math.random() < dt * 4 && !reduce) chispa(humoTex(), st.x + (Math.random() - .5) * .3, 1.2, st.z, { size: .5, vy: .9, life: 1.1, grow: 1.5, op: .8 });
                  if (st.ign >= IGN) encender(st);
                }
                if (!reduce && it.st !== 'burnt' && Math.random() < dt * (it.st === crudoSt ? 3 : 5)) chispa(humoTex(), st.x + (st.type === 'estufa' ? -.3 : 0) + (Math.random() - .5) * .3, 1.2, st.z, { size: .3, vy: .8, life: .9, grow: 1.4, op: .45 });
                if (st.type === 'estufa' && it.st !== 'burnt') hervir(st, it, dt);
              } else if (!st.fuego && st.bar.g.visible) st.bar.hide();
              if (st.flama) st.flama.material.opacity = encendido ? .55 + Math.sin(tiempo * 14) * .25 : 0;
              if (st.vid) st.vid.material.opacity = encendido ? .55 + Math.sin(tiempo * 9) * .15 : .15;
            }
            else if (st.type === 'entrega' && st.estado === 'sucia') {
              if (st.icono) { st.icono.position.y = 1.9 + Math.sin(tiempo * 4) * .09; }
              if (st.limpiando) {
                const cerca = Math.hypot(p.x - st.x, p.z - st.z) < 2.2 && !G.held;
                if (cerca) {
                  st.limp += dt / 1.3; p.work = 1; st.acc = (st.acc || 0) + dt;
                  if (st.acc > .25) { st.acc = 0; ctx.beep(500 + Math.random() * 60, .03, 'triangle', .02); if (!reduce) chispa(emojiTex('🫧'), st.x + (Math.random() - .5) * 1.2, 1.1, st.z + .1, { size: .3, vy: .9, life: .55, op: .9 }); }
                }
                st.bar.set(st.limp, 0x2f6bff, '🧽'); if (st.limp >= 1) limpiarMesa(st);
              }
            }
            const es = (st === target && G.mode === 'juego') || (GU.q && st === GU.st);
            st.hl.material.opacity += ((es ? .45 + Math.sin(tiempo * 7) * .12 : 0) - st.hl.material.opacity) * (1 - Math.exp(-18 * dt));
          }
        }
        function actualizarClientes(dt) {
          for (const c of G.clientes.slice()) {
            const m = c.mesh, u = m.userData, mesa = c.mesa, tx = c.x;
            const ir = (px, pz, sp) => {
              const dx = px - m.position.x, dz = pz - m.position.z, d = Math.hypot(dx, dz); if (d < .04) return true;
              const k = Math.min(1, sp * dt / d); m.position.x += dx * k; m.position.z += dz * k;
              let a = Math.atan2(dx, dz) - m.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); m.rotation.y += a * (1 - Math.exp(-14 * dt));
              c.ph += dt * sp * 2.3; const sw = Math.sin(c.ph);
              u.piernas[0].rotation.x = sw * .85; u.piernas[1].rotation.x = -sw * .85; u.brazos[0].rotation.x = -sw * .7; u.brazos[1].rotation.x = sw * .7; m.position.y = Math.abs(sw) * .05;
              return d - sp * dt <= .02;
            };
            const girarA0 = () => { let a = -m.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); m.rotation.y += a * (1 - Math.exp(-12 * dt)); };
            const sentado = (v) => { c.sit = v; u.piernas[0].rotation.x = u.piernas[1].rotation.x = -Math.PI / 2 * v; m.position.y = -.07 * v; };
            if (c.fase === 'entra') { if (ir(tx, ZPASILLO, 5)) c.fase = 'sienta'; }
            else if (c.fase === 'sienta') {
              if (ir(tx, ZSILLA, 2.4)) { c.sit = Math.min(1, c.sit + dt / .35); sentado(c.sit); girarA0(); u.brazos[0].rotation.x = u.brazos[1].rotation.x = -.85 * c.sit; if (c.sit >= 1) { c.fase = 'pide'; c.burbuja.visible = true; cartas(); ctx.beep(900, .07, 'sine', .04); } }
            } else if (c.fase === 'pide') {
              girarA0(); sentado(1); if (G.mode === 'juego' && !(G.quake && (G.quake.activo || G.quake.gracia > 0))) c.pat -= dt * (1 + .7 * Math.min(2, G.fuegos || 0)); const f = Math.max(0, c.pat / c.max);
              c.bar.g.position.set(c.x, 2.78, c.z + .35); c.bar.set(f, f < .3 ? 0xe8483c : f < .6 ? 0xf5b03a : 0x4cc46a);
              if (c.cbar) { c.cbar.style.transform = 'scaleX(' + f + ')'; c.card.classList.toggle('urge', f < .28); }
              if (f < .3 && u.matCara.map !== cara('enojo', u.skin)) mood(m, 'enojo');
              const tiembla = G.quake && G.quake.activo; u.brazos[0].rotation.x = u.brazos[1].rotation.x = tiembla ? -2.5 + Math.sin(tiempo * 22 + c.slot) * .25 : -.85 + Math.sin(tiempo * 1.5 + c.slot) * .03; u.cabeza.rotation.z = tiembla ? Math.sin(tiempo * 30 + c.slot) * .12 : Math.sin(tiempo * 1.7 + c.slot) * .04;
              if (c.pat <= 0) { c.fase = 'levanta'; c.sale = 'enojo'; G.lost++; mood(m, 'enojo'); confeti(c.x, 2.8, c.z, ['😠', '💢'], 4); ctx.beep(160, .3, 'sawtooth', .05); c.card && c.card.classList.add('fuera'); c.burbuja.visible = false; c.bar.hide(); mesa.estado = 'libre'; mesa.cli = null; }
            } else if (c.fase === 'come') {
              girarA0(); sentado(1); c.te += dt; c.bar.hide(); if (!reduce && c.te < 2.6 && Math.random() < dt * 5) chispa(humoTex(), mesa.x + (Math.random() - .5) * .35, ALTO + .4, mesa.z + (Math.random() - .5) * .2, { size: .3, vy: .55, life: 1.1, grow: 1.6, op: .4 });
              const b = Math.sin(c.te * 6); u.brazos[1].rotation.x = -1.7 + b * .55; u.brazos[0].rotation.x = -.85; u.cabeza.rotation.x = Math.max(0, -b) * .1;
              if (c.te > 3.8 && Math.random() < dt * 5) ctx.beep(600 + Math.random() * 60, .03, 'triangle', .02);
              if (c.te >= 3.8) { c.fase = 'levanta'; mood(m, 'feliz'); ensuciar(mesa, c); mesa.cli = null; u.cabeza.rotation.x = 0; ctx.beep(540, .08, 'sine', .05); }
            } else if (c.fase === 'levanta') {
              c.sit = Math.max(0, c.sit - dt / .3); sentado(c.sit); u.brazos[0].rotation.x = u.brazos[1].rotation.x = -.85 * c.sit; c.burbuja.visible = false; c.bar.hide();
              if (c.sit <= 0) c.fase = 'sale';
            } else if (c.fase === 'sale') {
              if (c.paso == null) c.paso = 0;
              if (c.paso === 0) { if (ir(tx, ZPASILLO, 2.6)) c.paso = 1; } else if (ir(XPUERTA, ZPASILLO, 5)) quitarCliente(c);
            }
          }
        }
        function animarAmbiente() {
          if (AMB.banG) { const a = AMB.banG.attributes.position, b = AMB.banB, ph = tiempo * 3.1, amp = reduce ? .008 : .045; for (let i = 0; i < a.count; i++) { const bx = b[i * 3], by = b[i * 3 + 1], u = (bx + .6) / 1.2; a.setXYZ(i, bx + Math.sin(ph * .7 + by * 3) * .012 * u, by + Math.sin(u * 7 - ph) * amp * (.25 + .75 * u), 0); } a.needsUpdate = true; }
          if (AMB.plantas && !reduce) AMB.plantas.forEach((q) => { q.g.rotation.z = Math.sin(tiempo * .9 + q.f) * .03; q.g.rotation.x = Math.cos(tiempo * .7 + q.f * 1.3) * .025; });
          if (AMB.nubes) AMB.nubes.forEach((q, k) => { if (!reduce) q.t.offset.x += .00012 * (1 + k * .15); });
          if (AMB.reloj) { const d = new Date(), mi = d.getMinutes() + d.getSeconds() / 60, ho = (d.getHours() % 12) + mi / 60; AMB.reloj.h.rotation.z = -ho / 12 * Math.PI * 2; AMB.reloj.m.rotation.z = -mi / 60 * Math.PI * 2; AMB.reloj.s.rotation.z = -d.getSeconds() / 60 * Math.PI * 2; }
          if (AMB.hazMat) AMB.hazMat.opacity = reduce ? .12 : .12 + Math.sin(tiempo * .55) * .025 + Math.sin(tiempo * 1.4) * .01;
          const M = AMB.motas; if (!M || reduce) return;
          const a = M.pos; for (let i = 0; i < a.length; i += 3) { const f = M.fase[i / 3]; a[i] += Math.sin(tiempo * .3 + f) * .0035; a[i + 1] += Math.cos(tiempo * .42 + f * 1.7) * .0028; }
          M.pts.geometry.attributes.position.needsUpdate = true;
        }
        function actualizar(dt) {
          tiempo += dt; animarAmbiente(); const dtG = G.abrazo ? 0 : dt; /* mientras se abrazan, el turno espera */
          if (cam.foco && tiempo > (cam.paro || 0)) p.yaw += dt * .8;
          { const ta = G.mode === 'juego' || cam.foco ? 'none' : 'auto'; if (ta !== taMode) { taMode = ta; renderer.domElement.style.touchAction = ta; } }
          if (G.mode === 'juego') {
            G.t -= dtG; hud();
            G.spawnT -= dtG; const tope = Math.min(4, 1 + Math.ceil(S.level / 2));
            if (G.spawnT <= 0 && G.t > 10 && G.clientes.filter((c) => c.fase === 'entra' || c.fase === 'sienta' || c.fase === 'pide' || c.fase === 'come').length < tope) { G.spawnT = nuevoCliente() ? Math.max(9, 18 - S.level * 1.2) + Math.random() * 3 : 1; }
            if (G.t <= 0) terminar();
          }
          const activo = G.mode === 'juego' || G.mode === 'cuenta' || G.mode === 'intro' || G.mode === 'fin';
          const dtj = G.mode === 'pausa' ? 0 : dt;
          actualizarJugadora(dtj);
          if (G.mode === 'juego') { target = cercano(); actualizarEstaciones(dtG); } else { target = null; if (G.mode !== 'pausa') actualizarEstaciones(0); }
          actualizarFuego(G.mode === 'juego' ? dtG : 0);
          if (activo || G.mode === 'pausa') actualizarClientes(G.mode === 'pausa' ? 0 : dtG);
          if (G.mode !== 'pausa') { actualizarAbrazo(dt); actualizarPerro(dt); posarAbrazo(); actualizarQuake(dtG); }
          if (G.mode !== 'pausa') { parpadear(p.mesh, dt); G.clientes.forEach((c) => parpadear(c.mesh, dt)); }
          actualizarFx(dt);
          const luces = scene.userData.luces; if (luces) luces.forEach((b, i) => { const s = 1 + Math.sin(tiempo * 2 + i) * .18; b.scale.setScalar(s); const hh = b.userData.halo; if (hh) hh.material.opacity = reduce ? .5 : .46 + Math.sin(tiempo * 2.6 + i * 1.3) * .16 + Math.sin(tiempo * 6.1 + i * 2.1) * .04; });
          bars.forEach((b) => { if (b.g.visible) b.g.quaternion.copy(camera.quaternion); });
          colocarCamara(dt);
          { const zq = cam.zv || 0; if (Math.abs(zq - (cam.zvAp || 0)) > .01 || (zq === 0 && cam.zvAp)) { cam.zvAp = zq; const op = 1 - .92 * zq; scene.traverse((o) => { if (o.isSprite && o.userData.etq) o.material.opacity = op; }); } } /* en el abrazo se apagan las etiquetas */
          guiar(dt);
        }
        ctx.loop((dt) => { actualizar(dt); renderer.render(scene, camera); });

        wrap.__dbg = { cam, camera, saltar, iniciarAbrazo, puedeAbrazo, luzAbrazo, rehacerJugadora, ROPA, vestidor, encender, apagar, calidad, QM, ZONAS, zonaDe, aplicarZona, aplicarSalon, AMB, deslizar, actualizarQuake, D, actualizarPerro, quitarCliente, ensuciar, limpiarMesa, delTipo, guiar, siguientePaso, GU, mk, over: (v) => { cam.over = v; colocarCamara(0, true); }, sim: (sec) => { for (let t = 0; t < sec; t += .05) actualizar(.05); }, render: () => renderer.render(scene, camera), RECS, REC, G, p, S, stations, interactuar, sostener, nuevoCliente, presentar, cuenta, terminar, THREE, camera, ponerMesh, redibujarMesa };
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
