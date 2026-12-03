// Casos de prueba del filtro de @usuarios. Los usan tests/filtro.test.mjs (app) y scripts/probar-filtro-sql.sh (Supabase).
export const BLOQUEAR = [
  // Español / Chile
  'puta', 'putamadre', 'la_puta', 'soyputa', 'p.u.t.a', 'puuuuta', 'pu7a', 'juanverga99', 'v3rga', 'pendejo', 'el.pendejo',
  'culiao', 'qliao', 'tuculo', 'culo_rico', 'c.u.l.o', 'elpico', 'pico', 'pico_99', 'chupalo', 'chupalpico', 'el_ano', 'elano',
  'conchetumare', 'ctm', 'csm.cl', 'maricon', 'maraco', 'mierda', 'tetona', 'tetas', 'pichula', 'pene', 'el_pene', 'p3n3',
  'pito.99', 'poto', 'chucha', 'zorra', 'hijodeputa', 'hdp', 'cabron', 'violador', 'elvergalarga', 'benitocamelo', 'aweonao',
  'pajero', 'paja', 'callampa', 'fleto',
  // Weón y familia, con tildes, números y letras cambiadas
  'weon', 'weón', 'WEON', 'we0n', 'w.e.o.n', 'weoooon', 'weona', 'weones', 'el_weon', 'tuweon', 'weonazo', 'hueon', 'huevon',
  'huevón', 'hu3v0n', 'huebon', 'huevona', 'guevon', 'güevón', 'gueon', 'webon', 'vvebon', 'aweonao', 'awe0nao', 'wn', 'wn.cl', 'wna',
  'ql', 'qlo', 'kuliao', 'kuliado', 'cul1ao', 'kulo', 'qulo', 'berga', 'b3rga', 'sorra', 'zorrita', 'pendeho', 'pendexo', 'konchetumare',
  'putah', 'phuta', 'mierrrda', 'chupalo', 'xupalo', 'maricón', 'marikon', 'kabron', 'cavron', 'pico', 'piko', 'el_piko', 'pyko',
  'pichula', 'pixula', 'kallampa', 'cayampa', 'vagina', 'bagina', 'pene', 'pène', 'pené',
  // Inglés
  'fuck', 'fuuuuck', 'fvck', 'f.u.c.k', 'phuck', 'motherfucker', 'bullshit', 'shithead', 'shit', 'bitch', 'b1tch', 'b.i.t.c.h',
  'cunt', 'pussy', 'pussy_slayer', 'dick', 'bigdick', 'dick69', 'my_dick', 'cock', 'cocksucker', 'ass', 'a55', 'asshole', 'dumbass',
  'boobs', 'b00bs', 'tits', 'porn', 'p0rn', 'pornhub', 'xxx', 'sexy_gym', 'sex', 'horny', 'milf', 'nigger', 'nigga', 'faggot', 'fag',
  'retard', 'whore', 'slut', 'cum', 'anal', 'rapist', 'rape', 'hitler', 'nazi', 'neonazi', 'kkk', 'deeznuts', 'ligma', 'mikehunt',
  'mike.hunt', 'ben_dover', 'bendover', 'hughjass', 'mikeoxlong', 'dixienormous', 'seymourbutts', 'jackmeoff',
  // Números
  'juan69', '69', 'lucas.6969', 'sieg1488',
  // Portugués / Francés / Italiano / Alemán
  'caralho', 'buceta', 'porra', 'foda', 'merde', 'putain', 'salope', 'connard', 'cazzo', 'vaffanculo', 'stronzo', 'puttana',
  'scheisse', 'fotze', 'arschloch', 'schlampe', 'wichser',
  // Ruso / Polaco / Turco / Asia / Árabe / Hindi / Filipino / Indonesio
  'blyat', 'suka', 'pizda', 'kurwa', 'siktir', 'orospu', 'chinko', 'hentai', 'caonima', 'shibal', 'sharmouta', 'chutiya',
  'bhenchod', 'madarchod', 'putangina', 'kontol', 'ngentot', 'malaka',
];

export const PERMITIR = [
  // Nombres y palabras normales que contienen pedazos de groserías
  'soledad', 'florencia', 'juan_perez', 'maria.jose', 'computadora', 'disputa', 'calculo', 'classic', 'assassin', 'pass',
  'pijama', 'penelope', 'titan', 'titanic', 'cucumber', 'cumbia', 'cumple', 'analista', 'canal', 'grape', 'therapist',
  'sexto', 'dickens', 'hancock', 'peacock', 'basement', 'mississippi', 'butterfly', 'button', 'assist', 'pollo', 'conchita',
  'perrito', 'pitonisa', 'picachu_fan', 'picoso', 'mariano', 'anotador', 'rajas', 'japon', 'pajarito', 'pajaro',
  'rapero', 'raperachilena', 'nazira', 'ignazio', 'fukuoka', 'molestar', 'ishita', 'gymrat', 'atleta_fit',
  'fuerza.cl', 'pedro', 'pinguino', 'culinario', 'cultura', 'tetris', 'semental', 'niquel', 'unique', 'technique', 'enviado',
  'computer', 'chile1988', 'juan2024', 'newen_fan', 'lucas.88', 'esmeralda', 'paula', 'puma', 'putu', 'hui.li', 'lund',
  'huevo', 'huevos_fit', 'guerrero', 'aguila', 'webdev', 'web.design', 'kokoro', 'cocoa', 'quique', 'kike', 'ktm.rider', 'fikret',
  'wrestler', 'sitio', 'manquehue', 'wenu', 'wendy', 'wanda', 'cumbre', 'kumar', 'zapato', 'bolsa', 'colo_colo', 'kika', 'paco',
  'cocina', 'piscina', 'pistacho', 'essex', 'class', 'glass', 'mass', 'bassist', 'ana55',
];
