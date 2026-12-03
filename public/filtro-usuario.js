/* Newen · Filtro de @usuarios obscenos, ofensivos o de doble sentido (varios idiomas).
   La misma lista y la misma lógica están en Supabase (supabase/filtro-usuario.sql, generado con
   `node scripts/gen-filtro-sql.mjs`), así nadie se lo salta llamando directo a la base.
   Si agregas o quitas palabras aquí, vuelve a generar el SQL y córrelo en Supabase.

   Cómo compara:
   - Pasa todo a minúsculas, quita tildes, puntos y guiones bajos.
   - Lee números como letras (p0t0 → poto, b1tch → bitch, a55 → ass) y estira letras repetidas (fuuuck → fuck).
   - CONTIENE: palabras inequívocas, se bloquean aunque estén dentro de otra (juanverga99).
   - INICIO: palabras que podrían estar dentro de palabras normales (computadora tiene "puta"),
     así que solo cuentan al inicio del nombre o de una parte separada por punto o guion bajo.
   - EXACTO: palabras cortas o con otro significado normal (ano, pico, ass): solo si son el nombre
     completo o una parte completa (el_ano, ass.99).
   - También revisa el nombre sin prefijos típicos (el, la, tu, mi, soy, big, my…): elpico, tuculo, bigdick.
   - Y lo compara "por cómo suena", así no sirve cambiar letras: b/v (berga), k/c/q (kulo, kuliao), z/s (sorra),
     w/hu/gu (huevón, güevón, weón), y/i, ll/y, ph/f, vv/w, x/ch (pixula), j/h (pendeho). */
(function (g) {
  'use strict';

  const CONTIENE = [
    // ---- Español (general, Chile, México, Argentina, España) ----
    'verga', 'pendej', 'culiao', 'culiado', 'culiada', 'culear', 'culiar', 'culiaw', 'qliao', 'qlia',
    'weon', 'webon', 'wueon', 'weboncito', 'conchetumare', 'conchetumadre', 'conchatumadre', 'conchesumadre', 'conchasumadre', 'conchatumare', 'conchadetumadre',
    'chuchetumare', 'chuchatumadre', 'chuchesumare', 'chuchadetumadre', 'putamadre', 'hijodeputa', 'hijueputa', 'hijoeputa', 'hijaputa',
    'mierda', 'joder', 'jodete', 'follar', 'follame', 'follando', 'cabron', 'maricon', 'maraco', 'chinga', 'aweonao', 'aweonado',
    'chupalo', 'chupala', 'chupame', 'chupamela', 'chupamelo', 'chupapico', 'chupalpico', 'chupapija', 'chupapinga', 'chupapito',
    'mamamela', 'mamamelo', 'mamaguevo', 'mamahuevo', 'mamavergas', 'tragasable', 'metemela', 'metemelo', 'sacamelo', 'comemela', 'comemelo',
    'pajero', 'pajera', 'pajillero', 'pajeando', 'pichula', 'pichulon', 'callampero', 'masturb', 'eyacul', 'orgasm', 'porno', 'pornografi',
    'vagin', 'clitoris', 'prostitut', 'putita', 'putito', 'zorra', 'zorrit', 'pendex', 'tetona', 'tetuda', 'tetotas', 'nalgona', 'panocha', 'violador', 'violacion', 'neonazi',
    'xxx', 'pedofil', 'pederast', 'incest', 'zoofil', 'necrofil', 'sudaca', 'benitocamelo', 'elvergalarga',
    // ---- Inglés ----
    'fuck', 'fvck', 'phuck', 'fucc', 'motherf', 'bullshit', 'shithead', 'holyshit', 'eatshit', 'bitch', 'biatch', 'cunt', 'pussy', 'pussie', 'penis', 'dildo',
    'blowjob', 'handjob', 'rimjob', 'footjob', 'deepthroat', 'cumshot', 'cumslut', 'creampie', 'jizz', 'horny', 'boobs', 'boobies',
    'titties', 'titty', 'nipple', 'asshole', 'arsehole', 'dumbass', 'jackass', 'fatass', 'asswipe', 'asslick', 'assfuck', 'buttplug',
    'butthole', 'buttsex', 'bigdick', 'dickhead', 'dicksuck', 'suckmy', 'cocksuck', 'bigcock', 'whore', 'slut', 'bastard', 'wanker',
    'jerkoff', 'jackoff', 'porn', 'milf', 'dilf', 'bdsm', 'bondage', 'nigger', 'nigga', 'niggah', 'faggot', 'retard', 'tranny',
    'pedophil', 'paedo', 'hentai', 'ahegao', 'naked', 'sperm', 'fapping', 'sexy', 'sexo', 'twat', 'bollocks', 'bellend',
    'hitler', 'kkk', 'deeznut', 'ligma', 'sugma', 'sugondese', 'mikehunt', 'mikehawk', 'mikeoxlong', 'mikeoxmall', 'mikelitoris',
    'bendover', 'hughjass', 'hughgass', 'hughjanus', 'philmccracken', 'phillmcracken', 'dixienormous', 'harryballs', 'seymourbutts',
    'jackmeoff', 'jackmehoff', 'ivanatinkle',
    // ---- Portugués ----
    'caralho', 'buceta', 'foder', 'fodase', 'foda', 'piroca', 'xoxota', 'punheta', 'cacete', 'arrombad',
    // ---- Francés ----
    'merde', 'putain', 'salope', 'connard', 'connasse', 'encule', 'couille', 'niquetamere', 'niquetamer',
    // ---- Italiano ----
    'cazzo', 'vaffanculo', 'fanculo', 'stronzo', 'stronza', 'puttana', 'minchia', 'coglion', 'porcodio', 'porcamadonna', 'merda',
    // ---- Alemán / Neerlandés / Sueco ----
    'scheiss', 'scheis', 'fotze', 'ficken', 'fick', 'arschloch', 'schlampe', 'wichser', 'schwanz', 'neuken', 'klootzak', 'fitta', 'knulla',
    // ---- Ruso / Polaco / Turco (transliterado) ----
    'blyat', 'blyad', 'pizda', 'khuy', 'nahuy', 'nahui', 'pidor', 'pidar', 'zalupa', 'mudak', 'yebat', 'yobany', 'kurwa', 'pierdol',
    'jebac', 'jebany', 'spierdalaj', 'siktir', 'orospu', 'amcik', 'yarrak', 'gotveren',
    // ---- Japonés / Chino / Coreano (romanizado) ----
    'chinko', 'manko', 'oppai', 'yariman', 'caonima', 'nimabi', 'tamade', 'shibal', 'ssibal', 'gaesaekki',
    // ---- Árabe / Hindi / Filipino / Indonesio / Griego (transliterado) ----
    'sharmouta', 'sharmuta', 'kosomak', 'kussomak', 'chutiya', 'chutia', 'bhenchod', 'behenchod', 'madarchod', 'bhosdi',
    'putangina', 'pekpek', 'kantot', 'jakol', 'kontol', 'memek', 'ngentot', 'malaka', 'poutana',
  ];

  const INICIO = [
    'puta', 'puto', 'phut', 'putero', 'puteria', 'pute', 'culo', 'pezon', 'pinga', 'orgia', 'shit',
    'cock', 'piss', 'wank', 'rapist', 'pedo', 'hure', 'hoer', 'troia', 'viado',
  ];

  const EXACTO = [
    // Español
    'ano', 'pene', 'penes', 'pito', 'pico', 'raja', 'poto', 'concha', 'chucha', 'callampa', 'maraca', 'fleto', 'pija', 'polla',
    'cono', 'tetas', 'teta', 'perra', 'violar', 'ctm', 'csm', 'ptm', 'hdp', 'qlo', 'ql', 'wn', 'wna', 'wns', 'wm', 'semen', 'nalgas', 'marica', 'porra', 'chuj', 'paja', 'pajas',
    // Inglés
    'ass', 'arse', 'butt', 'tits', 'dick', 'cum', 'anal', 'anus', 'sex', 'nude', 'nudes', 'hoe', 'thot', 'wap', 'orgy', 'fap',
    'prick', 'knob', 'fag', 'fags', 'coon', 'spic', 'chink', 'heil', 'nazi', 'nazis', 'rape', 'fuk', 'fuq', 'bofa',
    // Otros idiomas
    'nique', 'batard', 'figa', 'muschi', 'suka', 'huy', 'kuk', 'kut', 'amk', 'gandu', 'gaand', 'bangsat', 'tangina', 'sibal', 'shabi', 'zebi',
  ];

  // Prefijos típicos que se revisan aparte: elpico → pico, tuculo → culo, bigdick → dick
  const PREFIJOS = ['el', 'la', 'lo', 'los', 'las', 'tu', 'tus', 'su', 'sus', 'mi', 'mis', 'soy', 'big', 'my', 'ur', 'your', 'hot', 'im', 'iam', 'mr', 'don', 'super', 'xx', 'x'];

  const LEET_DE = '0134578926';
  const LEET_A  = 'oieastbgzg';   // 1 → i
  const LEET_A2 = 'oleastbgzg';   // 1 → l

  const tr = (t, de, a) => t.replace(/[0-9]/g, d => { const i = de.indexOf(d); return i < 0 ? d : a[i]; });
  const colapsar = t => t.replace(/(.)\1+/g, '$1');
  // Escritura "por sonido": igual para el nombre y para cada palabra de la lista.
  const fon = t => t.replace(/ph/g, 'f').replace(/vv/g, 'w').replace(/qu(?=[ei])/g, 'k').replace(/q/g, 'k').replace(/ck/g, 'k')
    .replace(/c(?=[aoulr])/g, 'k').replace(/z/g, 's').replace(/v/g, 'b').replace(/ll/g, 'y').replace(/y/g, 'i')
    .replace(/hu(?=[aeio])/g, 'w').replace(/gu(?=[ei])/g, 'w').replace(/x/g, 'ch').replace(/([aeo])j/g, '$1h');
  const base = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9._]/g, '');

  // Compara una palabra con un texto; acepta letras estiradas (puuuta) solo cuando eso no vuelve ambigua la palabra.
  function coincide(c, w, modo) {
    const t = modo === 'c' ? c.includes(w) : modo === 'i' ? c.startsWith(w) : c === w;
    if (t) return true;
    const wc = colapsar(w);
    if (wc !== w && wc.length < 5) return false;
    const cc = colapsar(c);
    return modo === 'c' ? cc.includes(wc) : modo === 'i' ? cc.startsWith(wc) : cc === wc;
  }

  function motivo(u) {
    const raw = base(u);
    if (!raw) return '';
    for (const d of raw.match(/[0-9]+/g) || []) if (/^(69)+$/.test(d) || d === '1488') return d;
    const letras = raw.split(/[._0-9]+/).filter(Boolean);
    const v0 = [tr(raw, LEET_DE, LEET_A), tr(raw, LEET_DE, LEET_A2), raw.replace(/[0-9]/g, '')];
    // Primero tal cual; después "por sonido" (las palabras de la lista también pasan por fon; si fon las cambia
    // y quedan con menos de 4 letras se omiten, para no bloquear nombres normales).
    for (const sonido of [false, true]) {
      const lt = sonido ? letras.map(fon) : letras;
      const P = sonido ? PREFIJOS.map(fon) : PREFIJOS;
      const forma = w => { if (!sonido) return w; const f = fon(w); return f !== w && f.length < 4 ? '' : f; };
      for (const m0 of v0) {
        const m = sonido ? fon(m0) : m0;
        const j = m.replace(/[._]/g, '');
        if (!j) continue;
        const cands = [j, ...m.split(/[._]+/).filter(Boolean), ...lt];
        for (const p of P) if (j.length > p.length && j.startsWith(p)) cands.push(j.slice(p.length));
        for (const w0 of CONTIENE) { const w = forma(w0); if (w && coincide(j, w, 'c')) return w0; }
        for (const c of cands) {
          for (const w0 of INICIO) { const w = forma(w0); if (w && coincide(c, w, 'i')) return w0; }
          for (const w0 of EXACTO) { const w = forma(w0); if (w && coincide(c, w, 'e')) return w0; }
        }
      }
    }
    return '';
  }

  const api = { fon, CONTIENE, INICIO, EXACTO, PREFIJOS, LEET_DE, LEET_A, LEET_A2, motivo, ofensivo: u => !!motivo(u) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  g.NewenFiltro = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
