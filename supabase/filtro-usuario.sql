-- =====================================================================
-- Newen · Bloqueo de @usuarios obscenos, ofensivos o de doble sentido (varios idiomas)
-- ARCHIVO GENERADO con `node scripts/gen-filtro-sql.mjs` desde public/filtro-usuario.js. No lo edites a mano.
-- Pega todo en Supabase → SQL Editor → Run. Se puede correr más de una vez.
-- =====================================================================

-- 1) La lógica, igual que en la app
-- Escritura "por sonido" (b/v, k/c/q, z/s, w/hu/gu, y/i, ll, ph, x/ch, j/h)
create or replace function public.usuario_fon(t text) returns text
language sql immutable set search_path = '' as $fn$
  select regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(
         regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(t,
         'ph', 'f', 'g'), 'vv', 'w', 'g'), 'qu(?=[ei])', 'k', 'g'), 'q', 'k', 'g'), 'ck', 'k', 'g'),
         'c(?=[aoulr])', 'k', 'g'), 'z', 's', 'g'), 'v', 'b', 'g'), 'll', 'y', 'g'), 'y', 'i', 'g'),
         'hu(?=[aeio])', 'w', 'g'), 'gu(?=[ei])', 'w', 'g'), 'x', 'ch', 'g'), '([aeo])j', '\1h', 'g');
$fn$;

create or replace function public.usuario_ofensivo(u text) returns boolean
language plpgsql immutable set search_path = '' as $fn$
declare
  -- Para cada lista: [tal cual, con letras repetidas juntadas, por sonido, por sonido y juntadas]. '' = no se usa.
  contiene text[] := array[
    ['verga', 'verga', 'berga', 'berga'],
    ['pendej', 'pendej', 'pendeh', 'pendeh'],
    ['culiao', 'culiao', 'kuliao', 'kuliao'],
    ['culiado', 'culiado', 'kuliado', 'kuliado'],
    ['culiada', 'culiada', 'kuliada', 'kuliada'],
    ['culear', 'culear', 'kulear', 'kulear'],
    ['culiar', 'culiar', 'kuliar', 'kuliar'],
    ['culiaw', 'culiaw', 'kuliaw', 'kuliaw'],
    ['qliao', 'qliao', 'kliao', 'kliao'],
    ['qlia', 'qlia', 'klia', 'klia'],
    ['weon', 'weon', 'weon', 'weon'],
    ['webon', 'webon', 'webon', 'webon'],
    ['wueon', 'wueon', 'wueon', 'wueon'],
    ['weboncito', 'weboncito', 'weboncito', 'weboncito'],
    ['conchetumare', 'conchetumare', 'konchetumare', 'konchetumare'],
    ['conchetumadre', 'conchetumadre', 'konchetumadre', 'konchetumadre'],
    ['conchatumadre', 'conchatumadre', 'konchatumadre', 'konchatumadre'],
    ['conchesumadre', 'conchesumadre', 'konchesumadre', 'konchesumadre'],
    ['conchasumadre', 'conchasumadre', 'konchasumadre', 'konchasumadre'],
    ['conchatumare', 'conchatumare', 'konchatumare', 'konchatumare'],
    ['conchadetumadre', 'conchadetumadre', 'konchadetumadre', 'konchadetumadre'],
    ['chuchetumare', 'chuchetumare', 'chuchetumare', 'chuchetumare'],
    ['chuchatumadre', 'chuchatumadre', 'chuchatumadre', 'chuchatumadre'],
    ['chuchesumare', 'chuchesumare', 'chuchesumare', 'chuchesumare'],
    ['chuchadetumadre', 'chuchadetumadre', 'chuchadetumadre', 'chuchadetumadre'],
    ['putamadre', 'putamadre', 'putamadre', 'putamadre'],
    ['hijodeputa', 'hijodeputa', 'hijodeputa', 'hijodeputa'],
    ['hijueputa', 'hijueputa', 'hijueputa', 'hijueputa'],
    ['hijoeputa', 'hijoeputa', 'hijoeputa', 'hijoeputa'],
    ['hijaputa', 'hijaputa', 'hijaputa', 'hijaputa'],
    ['mierda', 'mierda', 'mierda', 'mierda'],
    ['joder', 'joder', 'joder', 'joder'],
    ['jodete', 'jodete', 'jodete', 'jodete'],
    ['follar', 'folar', 'foiar', 'foiar'],
    ['follame', 'folame', 'foiame', 'foiame'],
    ['follando', 'folando', 'foiando', 'foiando'],
    ['cabron', 'cabron', 'kabron', 'kabron'],
    ['maricon', 'maricon', 'marikon', 'marikon'],
    ['maraco', 'maraco', 'marako', 'marako'],
    ['chinga', 'chinga', 'chinga', 'chinga'],
    ['aweonao', 'aweonao', 'aweonao', 'aweonao'],
    ['aweonado', 'aweonado', 'aweonado', 'aweonado'],
    ['chupalo', 'chupalo', 'chupalo', 'chupalo'],
    ['chupala', 'chupala', 'chupala', 'chupala'],
    ['chupame', 'chupame', 'chupame', 'chupame'],
    ['chupamela', 'chupamela', 'chupamela', 'chupamela'],
    ['chupamelo', 'chupamelo', 'chupamelo', 'chupamelo'],
    ['chupapico', 'chupapico', 'chupapiko', 'chupapiko'],
    ['chupalpico', 'chupalpico', 'chupalpiko', 'chupalpiko'],
    ['chupapija', 'chupapija', 'chupapija', 'chupapija'],
    ['chupapinga', 'chupapinga', 'chupapinga', 'chupapinga'],
    ['chupapito', 'chupapito', 'chupapito', 'chupapito'],
    ['mamamela', 'mamamela', 'mamamela', 'mamamela'],
    ['mamamelo', 'mamamelo', 'mamamelo', 'mamamelo'],
    ['mamaguevo', 'mamaguevo', 'mamawebo', 'mamawebo'],
    ['mamahuevo', 'mamahuevo', 'mamawebo', 'mamawebo'],
    ['mamavergas', 'mamavergas', 'mamabergas', 'mamabergas'],
    ['tragasable', 'tragasable', 'tragasable', 'tragasable'],
    ['metemela', 'metemela', 'metemela', 'metemela'],
    ['metemelo', 'metemelo', 'metemelo', 'metemelo'],
    ['sacamelo', 'sacamelo', 'sakamelo', 'sakamelo'],
    ['comemela', 'comemela', 'komemela', 'komemela'],
    ['comemelo', 'comemelo', 'komemelo', 'komemelo'],
    ['pajero', 'pajero', 'pahero', 'pahero'],
    ['pajera', 'pajera', 'pahera', 'pahera'],
    ['pajillero', 'pajilero', 'pahiiero', 'pahiero'],
    ['pajeando', 'pajeando', 'paheando', 'paheando'],
    ['pichula', 'pichula', 'pichula', 'pichula'],
    ['pichulon', 'pichulon', 'pichulon', 'pichulon'],
    ['callampero', 'calampero', 'kaiampero', 'kaiampero'],
    ['masturb', 'masturb', 'masturb', 'masturb'],
    ['eyacul', 'eyacul', 'eiakul', 'eiakul'],
    ['orgasm', 'orgasm', 'orgasm', 'orgasm'],
    ['porno', 'porno', 'porno', 'porno'],
    ['pornografi', 'pornografi', 'pornografi', 'pornografi'],
    ['vagin', 'vagin', 'bagin', 'bagin'],
    ['clitoris', 'clitoris', 'klitoris', 'klitoris'],
    ['prostitut', 'prostitut', 'prostitut', 'prostitut'],
    ['putita', 'putita', 'putita', 'putita'],
    ['putito', 'putito', 'putito', 'putito'],
    ['zorra', '', 'sorra', ''],
    ['zorrit', 'zorit', 'sorrit', 'sorit'],
    ['pendex', 'pendex', 'pendech', 'pendech'],
    ['tetona', 'tetona', 'tetona', 'tetona'],
    ['tetuda', 'tetuda', 'tetuda', 'tetuda'],
    ['tetotas', 'tetotas', 'tetotas', 'tetotas'],
    ['nalgona', 'nalgona', 'nalgona', 'nalgona'],
    ['panocha', 'panocha', 'panocha', 'panocha'],
    ['violador', 'violador', 'biolador', 'biolador'],
    ['violacion', 'violacion', 'biolacion', 'biolacion'],
    ['neonazi', 'neonazi', 'neonasi', 'neonasi'],
    ['xxx', '', 'chchch', 'chchch'],
    ['pedofil', 'pedofil', 'pedofil', 'pedofil'],
    ['pederast', 'pederast', 'pederast', 'pederast'],
    ['incest', 'incest', 'incest', 'incest'],
    ['zoofil', 'zofil', 'soofil', 'sofil'],
    ['necrofil', 'necrofil', 'nekrofil', 'nekrofil'],
    ['sudaca', 'sudaca', 'sudaka', 'sudaka'],
    ['benitocamelo', 'benitocamelo', 'benitokamelo', 'benitokamelo'],
    ['elvergalarga', 'elvergalarga', 'elbergalarga', 'elbergalarga'],
    ['fuck', 'fuck', '', ''],
    ['fvck', 'fvck', '', ''],
    ['phuck', 'phuck', '', ''],
    ['fucc', '', 'fucc', ''],
    ['motherf', 'motherf', 'motherf', 'motherf'],
    ['bullshit', 'bulshit', 'buishit', 'buishit'],
    ['shithead', 'shithead', 'shithead', 'shithead'],
    ['holyshit', 'holyshit', 'holishit', 'holishit'],
    ['eatshit', 'eatshit', 'eatshit', 'eatshit'],
    ['bitch', 'bitch', 'bitch', 'bitch'],
    ['biatch', 'biatch', 'biatch', 'biatch'],
    ['cunt', 'cunt', 'kunt', 'kunt'],
    ['pussy', '', 'pussi', ''],
    ['pussie', 'pusie', 'pussie', 'pusie'],
    ['penis', 'penis', 'penis', 'penis'],
    ['dildo', 'dildo', 'dildo', 'dildo'],
    ['blowjob', 'blowjob', 'blowjob', 'blowjob'],
    ['handjob', 'handjob', 'handjob', 'handjob'],
    ['rimjob', 'rimjob', 'rimjob', 'rimjob'],
    ['footjob', 'fotjob', 'footjob', 'fotjob'],
    ['deepthroat', 'depthroat', 'deepthroat', 'depthroat'],
    ['cumshot', 'cumshot', 'kumshot', 'kumshot'],
    ['cumslut', 'cumslut', 'kumslut', 'kumslut'],
    ['creampie', 'creampie', 'kreampie', 'kreampie'],
    ['jizz', '', 'jiss', ''],
    ['horny', 'horny', 'horni', 'horni'],
    ['boobs', '', 'boobs', ''],
    ['boobies', 'bobies', 'boobies', 'bobies'],
    ['titties', 'tities', 'titties', 'tities'],
    ['titty', '', 'titti', ''],
    ['nipple', 'niple', 'nipple', 'niple'],
    ['asshole', 'ashole', 'asshole', 'ashole'],
    ['arsehole', 'arsehole', 'arsehole', 'arsehole'],
    ['dumbass', 'dumbas', 'dumbass', 'dumbas'],
    ['jackass', 'jackas', 'jakass', 'jakas'],
    ['fatass', 'fatas', 'fatass', 'fatas'],
    ['asswipe', 'aswipe', 'asswipe', 'aswipe'],
    ['asslick', 'aslick', 'asslik', 'aslik'],
    ['assfuck', 'asfuck', 'assfuk', 'asfuk'],
    ['buttplug', 'butplug', 'buttplug', 'butplug'],
    ['butthole', 'buthole', 'butthole', 'buthole'],
    ['buttsex', 'butsex', 'buttsech', 'butsech'],
    ['bigdick', 'bigdick', 'bigdik', 'bigdik'],
    ['dickhead', 'dickhead', 'dikhead', 'dikhead'],
    ['dicksuck', 'dicksuck', 'diksuk', 'diksuk'],
    ['suckmy', 'suckmy', 'sukmi', 'sukmi'],
    ['cocksuck', 'cocksuck', 'koksuk', 'koksuk'],
    ['bigcock', 'bigcock', 'bigkok', 'bigkok'],
    ['whore', 'whore', 'whore', 'whore'],
    ['slut', 'slut', 'slut', 'slut'],
    ['bastard', 'bastard', 'bastard', 'bastard'],
    ['wanker', 'wanker', 'wanker', 'wanker'],
    ['jerkoff', 'jerkof', 'jerkoff', 'jerkof'],
    ['jackoff', 'jackof', 'jakoff', 'jakof'],
    ['porn', 'porn', 'porn', 'porn'],
    ['milf', 'milf', 'milf', 'milf'],
    ['dilf', 'dilf', 'dilf', 'dilf'],
    ['bdsm', 'bdsm', 'bdsm', 'bdsm'],
    ['bondage', 'bondage', 'bondage', 'bondage'],
    ['nigger', 'niger', 'nigger', 'niger'],
    ['nigga', '', 'nigga', ''],
    ['niggah', 'nigah', 'niggah', 'nigah'],
    ['faggot', 'fagot', 'faggot', 'fagot'],
    ['retard', 'retard', 'retard', 'retard'],
    ['tranny', 'trany', 'tranni', 'trani'],
    ['pedophil', 'pedophil', 'pedofil', 'pedofil'],
    ['paedo', 'paedo', 'paedo', 'paedo'],
    ['hentai', 'hentai', 'hentai', 'hentai'],
    ['ahegao', 'ahegao', 'ahegao', 'ahegao'],
    ['naked', 'naked', 'naked', 'naked'],
    ['sperm', 'sperm', 'sperm', 'sperm'],
    ['fapping', 'faping', 'fapping', 'faping'],
    ['sexy', 'sexy', 'sechi', 'sechi'],
    ['sexo', 'sexo', 'secho', 'secho'],
    ['twat', 'twat', 'twat', 'twat'],
    ['bollocks', 'bolocks', 'boioks', 'boioks'],
    ['bellend', 'belend', 'beiend', 'beiend'],
    ['hitler', 'hitler', 'hitler', 'hitler'],
    ['kkk', '', 'kkk', ''],
    ['deeznut', 'deznut', 'deesnut', 'desnut'],
    ['ligma', 'ligma', 'ligma', 'ligma'],
    ['sugma', 'sugma', 'sugma', 'sugma'],
    ['sugondese', 'sugondese', 'sugondese', 'sugondese'],
    ['mikehunt', 'mikehunt', 'mikehunt', 'mikehunt'],
    ['mikehawk', 'mikehawk', 'mikehawk', 'mikehawk'],
    ['mikeoxlong', 'mikeoxlong', 'mikeochlong', 'mikeochlong'],
    ['mikeoxmall', 'mikeoxmal', 'mikeochmai', 'mikeochmai'],
    ['mikelitoris', 'mikelitoris', 'mikelitoris', 'mikelitoris'],
    ['bendover', 'bendover', 'bendober', 'bendober'],
    ['hughjass', 'hughjas', 'hughjass', 'hughjas'],
    ['hughgass', 'hughgas', 'hughgass', 'hughgas'],
    ['hughjanus', 'hughjanus', 'hughjanus', 'hughjanus'],
    ['philmccracken', 'philmcracken', 'filmckraken', 'filmckraken'],
    ['phillmcracken', 'philmcracken', 'fiimkraken', 'fimkraken'],
    ['dixienormous', 'dixienormous', 'dichienormous', 'dichienormous'],
    ['harryballs', 'harybals', 'harribais', 'haribais'],
    ['seymourbutts', 'seymourbuts', 'seimourbutts', 'seimourbuts'],
    ['jackmeoff', 'jackmeof', 'jakmeoff', 'jakmeof'],
    ['jackmehoff', 'jackmehof', 'jakmehoff', 'jakmehof'],
    ['ivanatinkle', 'ivanatinkle', 'ibanatinkle', 'ibanatinkle'],
    ['caralho', 'caralho', 'karalho', 'karalho'],
    ['buceta', 'buceta', 'buceta', 'buceta'],
    ['foder', 'foder', 'foder', 'foder'],
    ['fodase', 'fodase', 'fodase', 'fodase'],
    ['foda', 'foda', 'foda', 'foda'],
    ['piroca', 'piroca', 'piroka', 'piroka'],
    ['xoxota', 'xoxota', 'chochota', 'chochota'],
    ['punheta', 'punheta', 'punheta', 'punheta'],
    ['cacete', 'cacete', 'kacete', 'kacete'],
    ['arrombad', 'arombad', 'arrombad', 'arombad'],
    ['merde', 'merde', 'merde', 'merde'],
    ['putain', 'putain', 'putain', 'putain'],
    ['salope', 'salope', 'salope', 'salope'],
    ['connard', 'conard', 'konnard', 'konard'],
    ['connasse', 'conase', 'konnasse', 'konase'],
    ['encule', 'encule', 'enkule', 'enkule'],
    ['couille', 'couile', 'kouiie', 'kouie'],
    ['niquetamere', 'niquetamere', 'niketamere', 'niketamere'],
    ['niquetamer', 'niquetamer', 'niketamer', 'niketamer'],
    ['cazzo', '', 'kasso', ''],
    ['vaffanculo', 'vafanculo', 'baffankulo', 'bafankulo'],
    ['fanculo', 'fanculo', 'fankulo', 'fankulo'],
    ['stronzo', 'stronzo', 'stronso', 'stronso'],
    ['stronza', 'stronza', 'stronsa', 'stronsa'],
    ['puttana', 'putana', 'puttana', 'putana'],
    ['minchia', 'minchia', 'minchia', 'minchia'],
    ['coglion', 'coglion', 'koglion', 'koglion'],
    ['porcodio', 'porcodio', 'porkodio', 'porkodio'],
    ['porcamadonna', 'porcamadona', 'porkamadonna', 'porkamadona'],
    ['merda', 'merda', 'merda', 'merda'],
    ['scheiss', 'scheis', 'scheiss', 'scheis'],
    ['scheis', 'scheis', 'scheis', 'scheis'],
    ['fotze', 'fotze', 'fotse', 'fotse'],
    ['ficken', 'ficken', 'fiken', 'fiken'],
    ['fick', 'fick', '', ''],
    ['arschloch', 'arschloch', 'arschloch', 'arschloch'],
    ['schlampe', 'schlampe', 'schlampe', 'schlampe'],
    ['wichser', 'wichser', 'wichser', 'wichser'],
    ['schwanz', 'schwanz', 'schwans', 'schwans'],
    ['neuken', 'neuken', 'neuken', 'neuken'],
    ['klootzak', 'klotzak', 'klootsak', 'klotsak'],
    ['fitta', '', 'fitta', ''],
    ['knulla', 'knula', 'knuia', 'knuia'],
    ['blyat', 'blyat', 'bliat', 'bliat'],
    ['blyad', 'blyad', 'bliad', 'bliad'],
    ['pizda', 'pizda', 'pisda', 'pisda'],
    ['khuy', 'khuy', '', ''],
    ['nahuy', 'nahuy', 'nawi', 'nawi'],
    ['nahui', 'nahui', 'nawi', 'nawi'],
    ['pidor', 'pidor', 'pidor', 'pidor'],
    ['pidar', 'pidar', 'pidar', 'pidar'],
    ['zalupa', 'zalupa', 'salupa', 'salupa'],
    ['mudak', 'mudak', 'mudak', 'mudak'],
    ['yebat', 'yebat', 'iebat', 'iebat'],
    ['yobany', 'yobany', 'iobani', 'iobani'],
    ['kurwa', 'kurwa', 'kurwa', 'kurwa'],
    ['pierdol', 'pierdol', 'pierdol', 'pierdol'],
    ['jebac', 'jebac', 'jebac', 'jebac'],
    ['jebany', 'jebany', 'jebani', 'jebani'],
    ['spierdalaj', 'spierdalaj', 'spierdalah', 'spierdalah'],
    ['siktir', 'siktir', 'siktir', 'siktir'],
    ['orospu', 'orospu', 'orospu', 'orospu'],
    ['amcik', 'amcik', 'amcik', 'amcik'],
    ['yarrak', 'yarak', 'iarrak', 'iarak'],
    ['gotveren', 'gotveren', 'gotberen', 'gotberen'],
    ['chinko', 'chinko', 'chinko', 'chinko'],
    ['manko', 'manko', 'manko', 'manko'],
    ['oppai', '', 'oppai', ''],
    ['yariman', 'yariman', 'iariman', 'iariman'],
    ['caonima', 'caonima', 'kaonima', 'kaonima'],
    ['nimabi', 'nimabi', 'nimabi', 'nimabi'],
    ['tamade', 'tamade', 'tamade', 'tamade'],
    ['shibal', 'shibal', 'shibal', 'shibal'],
    ['ssibal', 'sibal', 'ssibal', 'sibal'],
    ['gaesaekki', 'gaesaeki', 'gaesaekki', 'gaesaeki'],
    ['sharmouta', 'sharmouta', 'sharmouta', 'sharmouta'],
    ['sharmuta', 'sharmuta', 'sharmuta', 'sharmuta'],
    ['kosomak', 'kosomak', 'kosomak', 'kosomak'],
    ['kussomak', 'kusomak', 'kussomak', 'kusomak'],
    ['chutiya', 'chutiya', 'chutiia', 'chutia'],
    ['chutia', 'chutia', 'chutia', 'chutia'],
    ['bhenchod', 'bhenchod', 'bhenchod', 'bhenchod'],
    ['behenchod', 'behenchod', 'behenchod', 'behenchod'],
    ['madarchod', 'madarchod', 'madarchod', 'madarchod'],
    ['bhosdi', 'bhosdi', 'bhosdi', 'bhosdi'],
    ['putangina', 'putangina', 'putangina', 'putangina'],
    ['pekpek', 'pekpek', 'pekpek', 'pekpek'],
    ['kantot', 'kantot', 'kantot', 'kantot'],
    ['jakol', 'jakol', 'jakol', 'jakol'],
    ['kontol', 'kontol', 'kontol', 'kontol'],
    ['memek', 'memek', 'memek', 'memek'],
    ['ngentot', 'ngentot', 'ngentot', 'ngentot'],
    ['malaka', 'malaka', 'malaka', 'malaka'],
    ['poutana', 'poutana', 'poutana', 'poutana']
  ]::text[];
  inicio   text[] := array[
    ['puta', 'puta', 'puta', 'puta'],
    ['puto', 'puto', 'puto', 'puto'],
    ['phut', 'phut', '', ''],
    ['putero', 'putero', 'putero', 'putero'],
    ['puteria', 'puteria', 'puteria', 'puteria'],
    ['pute', 'pute', 'pute', 'pute'],
    ['culo', 'culo', 'kulo', 'kulo'],
    ['pezon', 'pezon', 'peson', 'peson'],
    ['pinga', 'pinga', 'pinga', 'pinga'],
    ['orgia', 'orgia', 'orgia', 'orgia'],
    ['shit', 'shit', 'shit', 'shit'],
    ['cock', 'cock', '', ''],
    ['piss', '', 'piss', ''],
    ['wank', 'wank', 'wank', 'wank'],
    ['rapist', 'rapist', 'rapist', 'rapist'],
    ['pedo', 'pedo', 'pedo', 'pedo'],
    ['hure', 'hure', 'hure', 'hure'],
    ['hoer', 'hoer', 'hoer', 'hoer'],
    ['troia', 'troia', 'troia', 'troia'],
    ['viado', 'viado', 'biado', 'biado']
  ]::text[];
  exacto   text[] := array[
    ['ano', 'ano', 'ano', 'ano'],
    ['pene', 'pene', 'pene', 'pene'],
    ['penes', 'penes', 'penes', 'penes'],
    ['pito', 'pito', 'pito', 'pito'],
    ['pico', 'pico', 'piko', 'piko'],
    ['raja', 'raja', 'raha', 'raha'],
    ['poto', 'poto', 'poto', 'poto'],
    ['concha', 'concha', 'koncha', 'koncha'],
    ['chucha', 'chucha', 'chucha', 'chucha'],
    ['callampa', 'calampa', 'kaiampa', 'kaiampa'],
    ['maraca', 'maraca', 'maraka', 'maraka'],
    ['fleto', 'fleto', 'fleto', 'fleto'],
    ['pija', 'pija', 'pija', 'pija'],
    ['polla', '', 'poia', 'poia'],
    ['cono', 'cono', 'kono', 'kono'],
    ['tetas', 'tetas', 'tetas', 'tetas'],
    ['teta', 'teta', 'teta', 'teta'],
    ['perra', '', 'perra', ''],
    ['violar', 'violar', 'biolar', 'biolar'],
    ['ctm', 'ctm', 'ctm', 'ctm'],
    ['csm', 'csm', 'csm', 'csm'],
    ['ptm', 'ptm', 'ptm', 'ptm'],
    ['hdp', 'hdp', 'hdp', 'hdp'],
    ['qlo', 'qlo', '', ''],
    ['ql', 'ql', '', ''],
    ['wn', 'wn', 'wn', 'wn'],
    ['wna', 'wna', 'wna', 'wna'],
    ['wns', 'wns', 'wns', 'wns'],
    ['wm', 'wm', 'wm', 'wm'],
    ['semen', 'semen', 'semen', 'semen'],
    ['nalgas', 'nalgas', 'nalgas', 'nalgas'],
    ['marica', 'marica', 'marika', 'marika'],
    ['porra', '', 'porra', ''],
    ['chuj', 'chuj', 'chuj', 'chuj'],
    ['paja', 'paja', 'paha', 'paha'],
    ['pajas', 'pajas', 'pahas', 'pahas'],
    ['ass', '', 'ass', ''],
    ['arse', 'arse', 'arse', 'arse'],
    ['butt', '', 'butt', ''],
    ['tits', 'tits', 'tits', 'tits'],
    ['dick', 'dick', '', ''],
    ['cum', 'cum', '', ''],
    ['anal', 'anal', 'anal', 'anal'],
    ['anus', 'anus', 'anus', 'anus'],
    ['sex', 'sex', 'sech', 'sech'],
    ['nude', 'nude', 'nude', 'nude'],
    ['nudes', 'nudes', 'nudes', 'nudes'],
    ['hoe', 'hoe', 'hoe', 'hoe'],
    ['thot', 'thot', 'thot', 'thot'],
    ['wap', 'wap', 'wap', 'wap'],
    ['orgy', 'orgy', 'orgi', 'orgi'],
    ['fap', 'fap', 'fap', 'fap'],
    ['prick', 'prick', 'prik', 'prik'],
    ['knob', 'knob', 'knob', 'knob'],
    ['fag', 'fag', 'fag', 'fag'],
    ['fags', 'fags', 'fags', 'fags'],
    ['coon', '', 'koon', ''],
    ['spic', 'spic', 'spic', 'spic'],
    ['chink', 'chink', 'chink', 'chink'],
    ['heil', 'heil', 'heil', 'heil'],
    ['nazi', 'nazi', 'nasi', 'nasi'],
    ['nazis', 'nazis', 'nasis', 'nasis'],
    ['rape', 'rape', 'rape', 'rape'],
    ['fuk', 'fuk', 'fuk', 'fuk'],
    ['fuq', 'fuq', '', ''],
    ['bofa', 'bofa', 'bofa', 'bofa'],
    ['nique', 'nique', 'nike', 'nike'],
    ['batard', 'batard', 'batard', 'batard'],
    ['figa', 'figa', 'figa', 'figa'],
    ['muschi', 'muschi', 'muschi', 'muschi'],
    ['suka', 'suka', 'suka', 'suka'],
    ['huy', 'huy', '', ''],
    ['kuk', 'kuk', 'kuk', 'kuk'],
    ['kut', 'kut', 'kut', 'kut'],
    ['amk', 'amk', 'amk', 'amk'],
    ['gandu', 'gandu', 'gandu', 'gandu'],
    ['gaand', '', 'gaand', ''],
    ['bangsat', 'bangsat', 'bangsat', 'bangsat'],
    ['tangina', 'tangina', 'tangina', 'tangina'],
    ['sibal', 'sibal', 'sibal', 'sibal'],
    ['shabi', 'shabi', 'shabi', 'shabi'],
    ['zebi', 'zebi', 'sebi', 'sebi']
  ]::text[];
  prefijos text[] := array[
    'el', 'la', 'lo', 'los', 'las', 'tu', 'tus', 'su', 'sus', 'mi', 'mis', 'soy', 'big', 'my', 'ur', 'your', 'hot', 
    'im', 'iam', 'mr', 'don', 'super', 'xx', 'x'
  ]::text[];
  prefijos_f text[] := array[
    'el', 'la', 'lo', 'los', 'las', 'tu', 'tus', 'su', 'sus', 'mi', 'mis', 'soi', 'big', 'mi', 'ur', 'iour', 'hot', 
    'im', 'iam', 'mr', 'don', 'super', 'chch', 'ch'
  ]::text[];
  raw text; m text; m0 text; j text; jc text; c text; cc text; d text; p text; s int; i int; w text; wc text;
  letras text[]; lt text[]; pf text[]; cands text[]; v0 text[];
begin
  raw := regexp_replace(translate(lower(coalesce(u, '')), 'áàäâãåéèëêíìïîóòöôõúùüûñçý', 'aaaaaaeeeeiiiiooooouuuuncy'), '[^a-z0-9._]', '', 'g');
  if raw = '' then return false; end if;
  for d in select x[1] from regexp_matches(raw, '([0-9]+)', 'g') as x loop
    if d ~ '^(69)+$' or d = '1488' then return true; end if;
  end loop;
  letras := array(select x from unnest(regexp_split_to_array(raw, '[._0-9]+')) x where x <> '');
  v0 := array[translate(raw, '0134578926', 'oieastbgzg'), translate(raw, '0134578926', 'oleastbgzg'), regexp_replace(raw, '[0-9]', '', 'g')];
  for s in 0..1 loop   -- 0 = tal cual, 1 = por sonido
    lt := case when s = 1 then array(select public.usuario_fon(x) from unnest(letras) x) else letras end;
    pf := case when s = 1 then prefijos_f else prefijos end;
    foreach m0 in array v0 loop
      m := case when s = 1 then public.usuario_fon(m0) else m0 end;
      j := replace(replace(m, '.', ''), '_', '');
      continue when j = '';
      jc := regexp_replace(j, '(.)\1+', '\1', 'g');
      cands := array[j] || array(select x from unnest(regexp_split_to_array(m, '[._]+')) x where x <> '') || lt;
      foreach p in array pf loop
        if length(j) > length(p) and left(j, length(p)) = p then cands := cands || substr(j, length(p) + 1); end if;
      end loop;
      for i in 1..array_length(contiene, 1) loop
        w := contiene[i][1 + 2 * s]; wc := contiene[i][2 + 2 * s];
        if (w <> '' and strpos(j, w) > 0) or (wc <> '' and strpos(jc, wc) > 0) then return true; end if;
      end loop;
      foreach c in array cands loop
        cc := regexp_replace(c, '(.)\1+', '\1', 'g');
        for i in 1..array_length(inicio, 1) loop
          w := inicio[i][1 + 2 * s]; wc := inicio[i][2 + 2 * s];
          if (w <> '' and left(c, length(w)) = w) or (wc <> '' and left(cc, length(wc)) = wc) then return true; end if;
        end loop;
        for i in 1..array_length(exacto, 1) loop
          w := exacto[i][1 + 2 * s]; wc := exacto[i][2 + 2 * s];
          if (w <> '' and c = w) or (wc <> '' and cc = wc) then return true; end if;
        end loop;
      end loop;
    end loop;
  end loop;
  return false;
end $fn$;
grant execute on function public.usuario_fon(text) to anon, authenticated;
grant execute on function public.usuario_ofensivo(text) to anon, authenticated;

-- 2) Marca para pedirle a alguien que cambie su @ (la pone el panel de admin)
alter table public.publico add column if not exists usuario_revisar boolean not null default false;
revoke update (usuario_revisar) on public.publico from authenticated, anon;

-- 3) La base rechaza @ ofensivos al crear la cuenta o al cambiar el @ (aunque alguien se salte la app)
create or replace function public.bloquear_usuario_ofensivo() returns trigger
language plpgsql set search_path = public as $$
begin
  if (tg_op = 'INSERT' or new.usuario is distinct from old.usuario) and public.usuario_ofensivo(new.usuario) then
    raise exception 'Ese usuario no está permitido' using errcode = 'P0002';
  end if;
  return new;
end $$;
drop trigger if exists bloquear_usuario_ofensivo on public.publico;
create trigger bloquear_usuario_ofensivo before insert or update of usuario on public.publico
  for each row execute function public.bloquear_usuario_ofensivo();

-- 4) Cambio de @ 1 vez al mes (reemplaza la versión de usuario-mes.sql):
--    cuando el admin obliga a cambiarlo, el contador queda libre para que la persona elija uno nuevo al tiro,
--    y al elegirlo se quita la marca de "revisar".
create or replace function public.limitar_cambio_usuario() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user in ('authenticated', 'anon') then
    new.usuario_revisar := old.usuario_revisar;
    if new.usuario is distinct from old.usuario then
      if old.usuario_cambiado is not null and old.usuario_cambiado > now() - interval '30 days' and not old.usuario_revisar then
        raise exception 'Solo puedes cambiar tu usuario una vez al mes' using errcode = 'P0001';
      end if;
      new.usuario_cambiado := now();
      new.usuario_revisar := false;
    else
      new.usuario_cambiado := old.usuario_cambiado; -- nadie puede reiniciar su propio contador
    end if;
  end if;
  return new;
end $$;
drop trigger if exists limitar_cambio_usuario on public.publico;
create trigger limitar_cambio_usuario before update on public.publico
  for each row execute function public.limitar_cambio_usuario();

-- 5) Panel de admin: lista de @ que ya existen y no pasan el filtro (solo el servidor con la llave secreta)
create or replace function public.admin_usuarios_revisar()
returns json language sql security definer set search_path = public as $$
  select coalesce(json_agg(t order by t.usuario), '[]'::json) from (
    select u.id, u.email, u.created_at as creada, u.last_sign_in_at as ultimo_ingreso,
           p.usuario, p.nombre, p.nivel, p.xp, p.usuario_revisar,
           coalesce(pf.plan, 'gratis') as plan, pf.pro_hasta,
           coalesce(pf.xp_extra, 0) as xp_extra, coalesce(pf.baneado, false) as baneado,
           (select count(*) from public.amistades a where a.estado = 'aceptada' and (a.de = u.id or a.para = u.id)) as amigos
    from public.publico p
    join auth.users u on u.id = p.user_id
    left join public.perfiles pf on pf.user_id = u.id
    where public.usuario_ofensivo(p.usuario) or p.usuario_revisar
    limit 100
  ) t;
$$;
revoke all on function public.admin_usuarios_revisar() from public, anon, authenticated;
