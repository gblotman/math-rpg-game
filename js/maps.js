/* המפות. o(ציור, x, y) מניח עצם כך שהשורה התחתונה שלו היא y. המידות באריחים של 16 פיקסלים. */
const Maps = (() => {
  /* שטח חסום שונה מברירת המחדל (יחסית לפינה השמאלית העליונה של הציור) */
  const SOL = {
    school: [[0, 2, 11, 7], [13, 2, 11, 7], [11, 2, 2, 6]], gate: [[0, 3, 1.4, 1], [4.6, 3, 1.4, 1]],
    ficus: [[1.4, 4.2, 1.1, .7]], tree: [[1.1, 3.2, .8, .7]], orange: [[.7, 2.2, .7, .7]], cypress: [[.6, 4.2, .8, .7]], palm: [[1.2, 5.2, .6, .7]],
    lamp: [[.2, 3.4, .6, .5]], streetsign: [[.8, 2.4, .5, .5]], hoop: [[1, 4.4, 1, .6]], flag: [[.1, 5.4, .5, .5]], watertower: [[.8, 7.6, 3.6, 1.4]],
    climb: [[.2, 3.3, 3.6, .7]], busstop: [[.2, 2, 3.4, .7]], shikun: [[0, 4, 8, 5]], oldhouse: [[.4, 3, 7.2, 4]]
  };
  const list = {};
  function map(id, name, w, h, base, build, opt = {}) {
    /* S = השמירה. אחרי הסיום היצורים הם חברים שמחים (pal), עוד כמה מהם מטיילים (pals), ואנשים נוספים (later) יוצאים לרחוב */
    list[id] = S => {
      const g = Array.from({ length: h }, () => Array(w).fill(base)), m = { id, name, w, h, g, solids: [], objs: [], npcs: [], foes: [], exits: [], acts: [], labels: [], ...opt };
      const block = (x, y, W, H) => m.solids.push([x * 16, y * 16, W * 16, H * 16]);
      const f = (x, y, W, H, n, solid) => { for (let j = y; j < y + H; j++) for (let i = x; i < x + W; i++) if (g[j]?.[i]) g[j][i] = n; if (solid) block(x, y, W, H); };
      const o = (n, x, y, act) => { const a = Art.get(n), top = y - a.h + 1; m.objs.push({ n, x: x * 16, y: top * 16, base: (y + 1) * 16 - (a.d ? 0 : 200), a }); if (SOL[n]) SOL[n].forEach(s => block(x + s[0], top + s[1], s[2], s[3])); else if (a.d) block(x, y - a.d + 1, a.w, a.d); if (act) m.acts.push({ x: x * 16, y: (y - Math.max(a.d, 1) + 1) * 16, w: a.w * 16, h: Math.max(a.d, 1) * 16, do: act }); };
      const npc = (id, look, x, y, dir = 'down') => m.npcs.push({ id, look, x: x * 16 + 8, y: y * 16 + 14, dir, home: dir });
      const later = (...a) => { if (S?.flags.won) npc(...a); };
      const foe = (id, x, y, r = 40) => m.foes.push({ id, x: x * 16 + 8, y: y * 16 + 14, hx: x * 16 + 8, hy: y * 16 + 14, r: S?.flags.won ? Math.max(r, 22) : r, pal: !!S?.flags.won });
      const pals = l => { if (S?.flags.won) for (const [id, x, y, r] of l) foe(id, x, y, r); };
      const exit = (x, y, W, H, to, tx, ty, dir, lock) => m.exits.push({ x: x * 16, y: y * 16, w: W * 16, h: H * 16, to, tx: tx * 16, ty: ty * 16 + 12, dir, lock });
      /* פתח של דלת בבניין האחרון שהונח, ששורת הסף שלו y: מי שעומד בפתח מצויר לפני הבניין ולא נעלם מאחוריו */
      const door = y => { m.objs.at(-1).base = y * 16; };
      const label = (t, x, y, col = '#fff', size = 8) => m.labels.push([t, x * 16, y * 16, size, col]);
      /* לוח בכיתה: עומדים מולו ומסתכלים מקרוב */
      const look = (x, w, act) => m.acts.push({ x: x * 16, y: 48, w: w * 16, h: 16, do: act });
      build({ m, f, o, npc, later, foe, pals, exit, block, door, label, look, S });
      block(-1, -1, w + 2, 1); block(-1, h, w + 2, 1); block(-1, 0, 1, h); block(w, 0, 1, h);
      return m;
    };
  }

  map('town', 'רחוב אחוזה, רעננה', 58, 42, 'grass', ({ f, o, npc, later, foe, pals, exit, block, door, m }) => {
    // הכביש והמדרכות
    f(0, 14, 58, 1, 'walk'); f(0, 15, 58, 1, 'kerbR'); f(0, 16, 58, 1, 'road'); f(0, 17, 58, 1, 'dash'); f(0, 18, 58, 1, 'road'); f(0, 19, 58, 1, 'kerbB'); f(0, 20, 58, 1, 'walk');
    f(28, 16, 3, 3, 'zebra');
    f(12, 20, 2, 11, 'walk'); f(28, 20, 2, 11, 'walk'); f(0, 30, 36, 2, 'walk'); f(17, 11, 24, 3, 'asphalt');
    // צד צפון
    o('tower', 1, 13); o('site', 0, 13, 'tower'); o('oldhouse', 9, 13, 'house'); o('school', 17, 10); door(10);
    for (let x = 17; x < 26; x++) o('fence', x, 13); for (let x = 32; x < 41; x++) o('fence', x, 13); o('gate', 26, 13);
    exit(27, 12, 4, 1, 'yard', 17, 23, 'up');
    o('synagogue', 42, 13); m.solids.pop(); block(42, 10, 2.8, 4); block(46.2, 10, 2.8, 4); block(44.8, 10, 1.4, 3); door(13); exit(44.8, 13, 1.4, .7, 'shul', 7, 9, 'up'); o('shikun', 49, 13);
    o('tree', 8, 5); o('cypress', 15, 6); o('cypress', 41, 7); o('tree', 45, 4); o('tree', 11, 4); f(8, 0, 9, 2, 'grass', 1); f(41, 0, 9, 2, 'grass', 1);
    o('bougain', 40, 13); o('bougain', 16, 13); o('lamp', 16, 14); o('lamp', 24, 14); o('lamp', 33, 14); o('lamp', 48, 14); o('streetsign', 34, 14);
    // כביש
    o('carA', 3, 18); o('carB', 14, 18); o('carC', 36, 18); o('bus', 44, 18); o('busstop', 45, 20, 'bus'); block(0, 16, 1, 3); block(57, 16, 1, 3);
    // צד דרום: הבית של רובוטי, מכולת, פלאפל
    o('shikun', 3, 29); m.solids.pop(); block(3, 25, 3.2, 5); block(7.8, 25, 3.2, 5); block(6.2, 25, 1.6, 4); door(29); exit(6.2, 29, 1.6, .7, 'home', 7, 8, 'up');
    o('grocery', 15, 29); m.solids.pop(); block(15, 27, 4.4, 3); block(21.4, 27, .6, 3); block(19.4, 27, 2, 2); door(29); exit(19.4, 29, 2, .7, 'shop', 6, 8, 'up');
    o('falafel', 23, 29); npc('falafel', 'falafel', 27, 30, 'left'); o('watertower', 31, 29, 'water');
    o('dumpster', 0, 29); o('cat', 2, 28, 'cat'); o('cage', 0, 24); o('bougain', 10, 23); o('orange', 16, 23); o('orange', 20, 23); o('tree', 24, 23); o('bench', 25, 21, 'bench'); o('lamp', 11, 20); o('lamp', 33, 20); o('lamp', 22, 30);
    // פרדס
    for (let y = 34; y < 41; y += 3) for (let x = 2; x < 26; x += 3) o('orange', x, y); for (let x = 0; x < 58; x++) o('hedge', x, 41);
    // הפארק והאגם
    f(36, 22, 20, 1, 'walk'); f(36, 22, 1, 17, 'walk'); f(36, 38, 20, 1, 'walk'); f(55, 22, 1, 17, 'walk'); f(30, 30, 7, 2, 'walk'); f(36, 20, 1, 2, 'walk');
    for (let y = 0; y < 42; y++) for (let x = 0; x < 58; x++) { const k = ((x - 46.5) / 6.5) ** 2 + ((y - 28) / 3.6) ** 2; if (k < 1) f(x, y, 1, 1, 'water'); }
    /* השטח החסום עוקב אחרי האגם המצויר (המרכז ב-752,454) ולא אחרי האריחים, כדי שלא ילכו על המים */
    for (let y = -66; y < 66; y += 4) { const w = Math.sqrt(1 - (Math.min(Math.abs(y), Math.abs(y + 4)) / 66) ** 2) * 117; m.solids.push([752 - w, 454 + y, w * 2, 4]); }
    m.paint = r => { for (const [rx, ry, c] of [[128, 76, '#ecd49a'], [113, 64, '#3f8fc0'], [111, 61, '#4fa4d4']]) for (let y = -ry; y <= ry; y++) { const w = Math.round(Math.sqrt(1 - (y / ry) ** 2) * rx); r(752 - w, 454 + y, w * 2, 1, c); } };
    o('palm', 38, 28); o('palm', 53, 29); o('palm', 50, 36); o('ficus', 38, 36); o('tree', 52, 25); o('bench', 42, 23, 'bench'); o('bench', 48, 23, 'bench'); o('climb', 44, 36); f(43, 37, 6, 1, 'sand'); o('pits', 32, 33, 'pits'); npc('kidC', 'kidC', 35, 33, 'left'); o('lamp', 37, 24); o('lamp', 54, 37);
    later('driver', 'driver', 44, 20); later('orchard', 'orchard', 14, 31); later('neighbor', 'neighbor', 46, 22);
    foe('pigeon', 40, 32); foe('pigeon', 50, 33); foe('pigeon', 20, 32, 60); foe('pigeon', 10, 20, 50);
    pals([['pencil', 5, 31], ['eraser', 22, 31], ['clock', 30, 25], ['calc', 13, 25], ['book', 40, 34], ['board', 39, 24], ['compass', 53, 23], ['bag', 21, 20, 50], ['test', 31, 31], ['bag', 45, 38, 50], ['pencil', 40, 38], ['clock', 36, 20], ['eraser', 6, 14], ['compass', 37, 12], ['calc', 55, 32], ['book', 8, 35], ['board', 28, 38], ['pigeon', 20, 12, 50]]);
  }, { out: 1, music: 'town' });

  map('yard', 'חצר בית הספר', 34, 26, 'asphalt', ({ m, f, o, npc, foe, pals, exit, block, door }) => {
    o('school', 5, 8); door(8); f(0, 0, 5, 9, 'grass'); f(29, 0, 5, 9, 'grass'); o('cypress', 0, 8); o('cypress', 3, 8); o('cypress', 29, 8); o('cypress', 32, 8); block(0, 0, 5, 7); block(29, 0, 5, 7);
    f(0, 9, 34, 2, 'walk'); f(15, 11, 4, 14, 'walk'); exit(16, 8, 2, .7, 'hall1', 17, 6, 'up');
    f(2, 12, 11, 11, 'court'); o('hoop', 6, 13, 'hoops');
    m.paint = r => { const L = '#f4f0e6', b = (x, y, w, h) => { r(x, y, w, 1, L); r(x, y + h, w + 1, 1, L); r(x, y, 1, h, L); r(x + w, y, 1, h, L); }; b(36, 214, 168, 148); b(92, 214, 56, 56); for (let a = 0; a < 6.28; a += .04) r(120 + Math.cos(a) * 22, 270 + Math.abs(Math.sin(a)) * 18, 1, 1, L); r(36, 316, 168, 1, L); };
    npc('kidA', 'kidA', 9, 17, 'up'); npc('kidB', 'kidB', 21, 14); o('flag', 13, 11); o('taps', 20, 10, 'taps'); o('bench', 25, 10, 'bench'); o('trash', 28, 10);
    f(21, 15, 12, 9, 'sand'); o('ficus', 21, 18); o('climb', 27, 19); o('bench', 30, 23, 'bench'); o('tree', 30, 16);
    for (let x = 0; x < 34; x++) if (x < 14 || x > 19) o('fence', x, 25); o('gate', 14, 25); exit(15, 25, 4, 1, 'town', 29, 14, 'down');
    o('booth', 11, 25); m.solids.pop(); block(11, 24, 3, 2); npc('guard', 'guard', 19, 23, 'left'); npc('janitor', 'janitor', 27, 12, 'left');
    foe('bag', 24, 21); foe('bag', 5, 20, 50); foe('pigeon', 28, 22, 30);
    pals([['pencil', 14, 15], ['clock', 23, 13], ['eraser', 8, 21], ['calc', 17, 19], ['book', 22, 11], ['board', 12, 10], ['compass', 31, 13], ['test', 19, 12]]);
  }, { out: 1, music: 'town' });

  const walls = (f, w, h) => { f(0, 0, w, 1, 'wallTop', 1); f(0, 1, w, 1, 'wallUp', 1); f(0, 2, w, 1, 'wallMid', 1); f(0, 3, w, 1, 'wallLow', 1); f(0, h - 1, w, 1, 'wallTop'); };
  const bottomDoor = ({ f, exit, block }, w, h, x, to, tx, ty) => { f(x, h - 1, 2, 1, 'mat'); block(0, h - 1, x, 1); block(x + 2, h - 1, w - x - 2, 1); exit(x, h - .6, 2, .6, to, tx, ty, 'down'); };
  /* דלת בקיר העליון: פותחים את הקיר החוסם מתחתיה */
  const hall = (id, name, w, doors, extra) => map(id, name, w, 9, 'terrazzo', k => {
    const { m, f, o, exit, block, label } = k; walls(f, w, 9); m.solids.length = 0; block(0, 0, w, 3); let x0 = 0;
    for (const [x, art, t, to, tx, ty, lock] of doors) { const W = Art.get(art).w; block(x0, 3, x - x0, 1); x0 = x + W; o(art, x, 3); label(t, x + W / 2, .5); exit(x, 3, W, .8, to, tx, ty, art === 'stairsUp' ? 'down' : 'up', lock); }
    block(x0, 3, w - x0, 1); extra(k);
  }, { music: 'school' });
  hall('hall1', 'קומה 0', 38, [[3, 'door', 'מזכירות', 'nurse', 6, 8], [7, 'door', 'כיתה ג׳2', 'class', 7, 9], [10, 'door', 'כיתה ג׳1', 'class1', 7, 8], [22, 'door', 'ספרייה', 'library', 7, 8], [28, 'door', 'אולם ספורט', 'gym', 9, 9], [33, 'stairsUp', 'לקומה 1', 'hall2', 34.5, 5]], k => {
    const { f, o, foe, pals, exit, block } = k; pals([['clock', 20, 6], ['book', 31, 6], ['pigeon', 13, 6]]); f(0, 8, 38, 1, 'wallTop'); f(16, 8, 2, 1, 'mat'); block(0, 8, 16, 1); block(18, 8, 20, 1); exit(16, 8.4, 2, .6, 'yard', 17, 9, 'down');
    o('noticeboard', 15, 2); k.m.acts.push({ x: 240, y: 48, w: 64, h: 16, do: 'board' }); o('hooks', 12, 2); o('hooks', 25, 2); o('window', 19, 2); o('plant', 1, 4); o('plant', 20, 4); o('trash', 13, 4); o('trash', 31, 4); foe('pencil', 25, 6, 50); foe('bag', 7, 6, 40);
  });
  hall('hall2', 'קומה 1', 38, [[3, 'door', 'חדר מנהלת', 'office', 7, 8, 'boss'], [18, 'door', 'מחשבים', 'computers', 7, 8], [25, 'door', 'מדעים', 'science', 7, 8], [33, 'stairsUp', 'לקומה 0', 'hall1', 34.5, 5]], ({ f, o, foe, pals, npc, block, look }) => {
    pals([['pencil', 11, 6], ['bag', 26, 6], ['compass', 31, 6]]); f(0, 8, 38, 1, 'wallTop'); block(0, 8, 38, 1); npc('principal', 'principal', 7, 4); o('window', 9, 2); o('noticeboard', 13, 2); look(13, 4, 'lesson:hall2'); o('hooks', 21, 2); o('noticeboard', 28, 2); look(28, 4, 'lesson:hall2b'); o('plant', 1, 4); o('plant', 10, 4); o('trash', 23, 4); foe('clock', 20, 6, 50);
  });
  const room = (id, name, w, h, floor, to, tx, build, music = 'school', ty = to === 'town' ? 30 : 4) => map(id, name, w, h, floor, k => { walls(k.f, w, h); bottomDoor(k, w, h, Math.floor(w / 2) - 1, to, tx, ty); build(k); }, { music });
  room('class', 'כיתה ג׳2', 14, 11, 'terrazzo', 'hall1', 8, ({ o, npc, foe, look }) => { o('blackboard', 3, 2); look(3, 5, 'lesson:class'); o('window', 9, 2); o('tdesk', 1, 5); npc('teacher', 'teacher', 5, 4); for (const y of [7, 9]) for (const x of [1, 4, 8, 11]) o('desk', x, y); o('plant', 13, 4); foe('eraser', 10, 5, 24); });
  /* המזכירות. המזהה נשאר nurse, כי הוא כתוב בשמירות מהזמן שזה היה חדר האחות */
  room('nurse', 'המזכירות', 12, 10, 'terrazzo', 'hall1', 4, ({ o, npc, look }) => { o('files', 0, 4); o('files', 2, 4); o('noticeboard', 4, 2); look(4, 4, 'notes'); o('wallclock', 8, 1); o('copier', 8, 4); o('cabinet', 10, 4, 'meds'); npc('secretary', 'secretary', 5, 5); o('counter', 3, 6); o('chairs', 0, 8); o('cooler', 11, 6, 'cooler'); o('plant', 11, 8); });
  room('library', 'הספרייה', 14, 10, 'carpet', 'hall1', 23, ({ o, npc, foe }) => { [0, 3, 8, 11].forEach((x, i) => o('comics' + i, x, 4, 'comic' + i)); o('shelf', 0, 7, 'shelf'); o('tdesk', 9, 8); npc('librarian', 'librarian', 11, 6); o('globe', 6, 4); foe('book', 4, 6, 26); });
  room('gym', 'אולם הספורט', 18, 11, 'wood', 'hall1', 29, ({ m, o, npc, pals }) => { pals([['bag', 4, 7], ['clock', 13, 7]]); o('bars', 0, 4); o('bars', 3, 4); o('bars', 12, 4); o('bars', 15, 4); o('balls', 1, 8, 'balls'); o('window', 8, 2); npc('coach', 'coach', 9, 5); m.paint = r => { r(24, 82, 240, 1, '#fff'); r(24, 158, 240, 1, '#fff'); r(24, 82, 1, 76, '#fff'); r(264, 82, 1, 77, '#fff'); r(24, 120, 240, 1, '#d9302e'); }; });
  room('class1', 'כיתה ג׳1', 14, 10, 'terrazzo', 'hall1', 11, ({ o, npc, foe, look }) => { o('window', 1, 2); o('blackboard', 5, 2); look(5, 5, 'lesson:class1'); o('noticeboard', 10, 2); look(10, 4, 'drawings'); o('tdesk', 10, 5); npc('teacher1', 'teacher1', 3.6, 4); o('plant', 0, 4); for (const [x, y] of [[1, 6], [4, 6], [1, 8], [4, 8], [9, 8], [12, 8]]) o('desk', x, y); foe('compass', 8, 6, 22); });
  room('science', 'חדר מדעים', 14, 10, 'tileB', 'hall2', 26, ({ o, foe, look }) => { o('blackboard', 5, 2); look(5, 4, 'lesson:science'); o('lab', 1, 5); o('lab', 9, 5); o('lab', 1, 8); o('lab', 9, 8); o('globe', 12, 3); foe('board', 6, 6, 22); });
  room('computers', 'חדר מחשבים', 14, 10, 'carpet', 'hall2', 19, ({ o, foe, look }) => { o('blackboard', 4.5, 2); look(6, 2, 'lesson:computers'); for (const x of [0, 2, 4, 8, 10, 12]) o('computer', x, 4, 'pc'); for (const x of [1, 3, 9, 11]) o('computer', x, 8, 'pc'); foe('calc', 6, 6, 24); });
  room('office', 'חדר המנהלת', 14, 10, 'carpet', 'hall2', 4, ({ o, foe }) => { o('shelf', 0, 4); o('shelf', 11, 4); o('window', 5, 2); o('plant', 3, 4); o('plant', 10, 4); o('sofa', 0, 8); o('globe', 12, 8); foe('test', 6, 5, 8); }, 'boss');
  room('home', 'הבית', 14, 10, 'terrazzo', 'town', 7, ({ o, npc, look, S }) => {
    o(S?.flags.won ? 'homebooks1' : 'homebooks0', 0, 4, 'homebooks'); o('window', 2, 2); o('tvhome', 2.5, 4, 'tv'); o('kitchen', 9, 4, 'fridge'); o('sofaback', 2, 7); o('laptop', 11, 8, 'pc'); npc('grandma', 'grandma', 8, 5); o('plant', 13, 6);
    /* מה שקונים לבית במכולת */
    for (const [k, x, y] of [['home_rug', 2, 6], ['home_poster', 6, 2], ['home_lamp', 0, 8], ['home_fish', 9, 8]]) if (S?.home.includes(k)) { o(k, x, y, k === 'home_rug' || k === 'home_poster' ? null : k); if (k === 'home_poster') look(x, 2, k); }
  });
  room('shop', 'המכולת', 12, 10, 'terrazzo', 'town', 20.4, ({ o, npc }) => { o('goods', 0, 4, 'goods'); o('goods', 9, 4, 'goods'); o('tdesk', 4, 5, 'grocer'); npc('grocer', 'grocer', 5.5, 4); o('goods', 0, 7, 'goods'); o('trash', 11, 6); });
  room('shul', 'בית הכנסת', 14, 11, 'wood', 'town', 45.5, ({ m, o, npc, look }) => { o('ark', 5, 4); o('stained', 2, 2); o('stained', 11, 2); for (const x of [2, 11]) look(x, Art.get('stained').w, 'stained'); o('shelf', 0, 5); o('shelf', 11, 5); npc('rabbi', 'rabbi', 6.5, 6); for (const y of [7, 9]) for (const x of [1, 10]) o('pew', x, y); m.paint = r => { r(98, 80, 28, 80, '#b8384a'); r(98, 80, 2, 80, '#f2c230'); r(124, 80, 2, 80, '#f2c230'); }; }, 'rap', 14);
  return { get: (id, S) => list[id](S), name: id => list[id]().name, ids: Object.keys(list) };
})();
