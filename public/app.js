/* ---------- Migración desde la Beta N°2: trae el historial de pesos por ejercicio (una sola vez) ---------- */
(function(){ try{
  if(localStorage.getItem('newen.v3.migB2')) return;
  const raw=localStorage.getItem('wlog'); localStorage.setItem('newen.v3.migB2','1'); if(!raw) return;
  const w=JSON.parse(raw); if(!w||typeof w!=='object') return;
  let cur=null; try{ cur=JSON.parse(localStorage.getItem('newen.v3.log')); }catch(e){}
  const lg=(cur&&cur.d)?cur:{ex:false,d:{}}; let n=0;
  Object.keys(w).slice(0,300).forEach(name=>{ const L=w[name]; if(!Array.isArray(L)) return;
    const h=lg.d[name]=lg.d[name]||[]; const fechas=new Set(h.map(x=>x.f));
    L.slice(-30).forEach(e=>{ if(!e||!/^\d{4}-\d{2}-\d{2}$/.test(e.d)||fechas.has(e.d)) return;
      const s=Array.isArray(e.sets)&&e.sets.length?e.sets.slice(0,10).map(x=>({r:Math.max(0,Math.min(200,+x.reps||0)),p:Math.max(0,Math.min(1000,+x.kg||0))})).filter(x=>x.r>0):[];
      if(!s.length) return; h.push({f:e.d,s}); n++; });
    h.sort((x,y)=>x.f<y.f?-1:1); if(!h.length) delete lg.d[name]; });
  if(n) localStorage.setItem('newen.v3.log',JSON.stringify(lg));
}catch(e){} })();

const NW_DATA={
sources:{
 roberts:{t:'Roberts BM, Nuckols G, Krieger JW (2020). Sex differences in resistance training: a systematic review and meta-analysis. J Strength Cond Res 34(5):1448-1460.',u:'https://pubmed.ncbi.nlm.nih.gov/32218059/',k:'Mujeres y hombres ganan músculo en proporciones parecidas con el mismo entrenamiento, y las mujeres ganan relativamente más fuerza en el tren superior. Por eso la base de tu rutina es la misma.'},
 hunter:{t:'Hunter SK (2014). Sex differences in human fatigability: mechanisms and insight to physiological responses. Acta Physiol 210(4):768-789.',u:'https://pubmed.ncbi.nlm.nih.gov/24433272/',k:'En promedio, las mujeres se fatigan menos en esfuerzos de fuerza a la misma intensidad relativa y se recuperan más rápido entre series. Por eso tus descansos son un poco más cortos.'},
 aclw:{t:'Webster KE, Hewett TE (2018). Meta-analysis of meta-analyses of anterior cruciate ligament injury reduction training programs. J Orthop Res 36(10):2696-2708.',u:'https://pubmed.ncbi.nlm.nih.gov/29737024/',k:'Las mujeres deportistas tienen más riesgo de lesionar el ligamento cruzado anterior. El entrenamiento neuromuscular (aterrizar bien, fuerza de cadera y equilibrio) reduce ese riesgo cerca de la mitad.'},
 acsm:{t:'ACSM (2009). Progression models in resistance training for healthy adults. Med Sci Sports Exerc 41(3):687-708.',u:'https://pubmed.ncbi.nlm.nih.gov/19204579/',k:'Principiantes: 2–3 días por semana de cuerpo completo, 8–12 repeticiones. Subir 2–10% la carga cuando logras 1–2 repeticiones más de la meta.'},
 who:{t:'Bull FC et al. (2020). OMS: guías de actividad física y sedentarismo. Br J Sports Med 54:1451-1462.',u:'https://bjsm.bmj.com/content/54/24/1451',k:'Adultos: fortalecimiento muscular 2 o más días por semana, más 150–300 min de actividad aeróbica moderada.'},
 fifa:{t:'Sadigursky D et al. (2017). The FIFA 11+ injury prevention program for soccer players: a systematic review. BMC Sports Sci Med Rehabil 9:18.',u:'https://bmcsportsscimedrehabil.biomedcentral.com/articles/10.1186/s13102-017-0083-z',k:'El calentamiento FIFA 11+ (≈20 min, 15 ejercicios, al menos 2 veces por semana) redujo el riesgo de lesión en un 30% (RR 0,70).'},
 nordic:{t:'van der Horst N et al. (2015). The preventive effect of the Nordic hamstring exercise on hamstring injuries in amateur soccer players: a RCT. Am J Sports Med 43(6):1316-1323.',u:'https://pubmed.ncbi.nlm.nih.gov/25794868/',k:'25 sesiones en 13 semanas de nórdico de isquiotibiales: menos lesiones de isquiotibiales en futbolistas amateur (OR 0,28).'},
 shred:{t:'Emery CA et al. (2022). The "SHRED Injuries Basketball" neuromuscular training warm-up program reduces ankle and knee injury rates by 36% in youth basketball. J Orthop Sports Phys Ther 52(1):40-48.',u:'https://ucalgary.ca/sport-injury-prevention-research-centre/research/publications/basketball',k:'Un calentamiento neuromuscular (equilibrio, saltos con buen aterrizaje y fuerza) redujo las lesiones de tobillo y rodilla en un 36%.'},
 balance:{t:'McGuine TA, Keene JS (2006). The effect of a balance training program on the risk of ankle sprains in high school athletes. Am J Sports Med 34(7):1103-1111.',u:'https://read.qxmd.com/read/16476915/the-effect-of-a-balance-training-program-on-the-risk-of-ankle-sprains-in-high-school-athletes',k:'Entrenar el equilibrio redujo los esguinces de tobillo en jugadores de fútbol y básquet (RR 0,56).'},
 tennis:{t:'Pas HIMFL et al. (2020). Effectiveness of an e-health tennis-specific injury prevention programme: RCT in adult recreational tennis players. Br J Sports Med 54(17):1036-1041.',u:'https://read.qxmd.com/read/32001517/effectiveness-of-an-e-health-tennis-specific-injury-prevention-programme-randomised-controlled-trial-in-adult-recreational-tennis-players',k:'Un programa de prevención para tenis no supervisado NO redujo las lesiones (37% vs 38%). En tenis la evidencia de prevención es limitada: el plan se basa en fuerza general (ACSM) y en trabajo de hombro.'},
 lauersen:{t:'Lauersen JB, Bertelsen DM, Andersen LB (2014). The effectiveness of exercise interventions to prevent sports injuries: a systematic review and meta-analysis of RCTs. Br J Sports Med 48(11):871-877.',u:'https://search.pedro.org.au/search-results/record-detail/39522',k:'El entrenamiento de fuerza redujo las lesiones deportivas a menos de un tercio (RR 0,32). El trabajo de equilibrio también ayudó (RR 0,55). Estirar no redujo lesiones.'},
 runeco:{t:'Llanos-Lagos C, Ramirez-Campillo R, Moran J, Sáez de Villarreal E (2024). Effect of strength training programs in middle- and long-distance runners’ economy: systematic review with meta-analysis. Sports Med 54(4):895-932.',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11052887',k:'La fuerza con cargas altas, los saltos (pliometría) y su combinación mejoran la economía de carrera: corres gastando menos energía.'},
 nielsen:{t:'Nielsen RØ et al. (2014). Excessive progression in weekly running distance and risk of running-related injuries. J Orthop Sports Phys Ther 44(10):739-747.',u:'https://vbn.aau.dk/da/publications/excessive-progression-in-weekly-running-distance-and-risk-of-runn',k:'En 874 corredores principiantes, quienes subieron más de 30% su distancia tuvieron más lesiones por sobrecarga (no fue concluyente). Los autores sugieren subir menos de 30% cada 2 semanas.'},
 ronnestad:{t:'Rønnestad BR, Mujika I (2014). Optimizing strength training for running and cycling endurance performance: a review. Scand J Med Sci Sports 24(4):603-612.',u:'https://www.inigomujika.com/en/2013/08/13/optimizing-strength-training-for-running-and-cycling-endurance-performance-a-review-2/3040/',k:'En ciclistas, la fuerza con cargas pesadas mejora la economía de pedaleo y el rendimiento cuando se suma al entrenamiento de bici.'},
 padel:{t:'Revisión sistemática (2023). Incidence, prevalence and nature of injuries in padel. BMJ Open Sport Exerc Med.',u:'https://doaj.org/article/4e3bab2f5f7b4f9ca00bf3669e850b02',k:'Las zonas más lesionadas en pádel son codo, rodilla, hombro y zona lumbar, sobre todo tendones y músculos. Aún no hay programas de prevención probados para pádel.'},
 freq:{t:'Schoenfeld BJ, Ogborn D, Krieger JW (2016). Effects of resistance training frequency on measures of muscle hypertrophy: a systematic review and meta-analysis. Sports Med 46(11):1689-1697.',u:'https://lida.sport-iat.de/ta/Record/4042947',k:'Entrenar cada grupo muscular 2 veces por semana da mejores resultados que 1 vez. Si 3 veces es mejor que 2 aún no está claro.'},
 mtb:{t:'Koivisto K et al. (2025). Mountain biking injury epidemiology: an updated review. Curr Sports Med Rep 24(6):186-190.',u:'https://investigadores.uandes.cl/en/publications/mountain-biking-injury-epidemiology-an-updated-review/',k:'En ciclismo de montaña, la cabeza y los brazos son las zonas más lesionadas (conmociones y fracturas). Hay pocos estudios de prevención: el equipo de protección es clave.'}
},
programs:{
 gym:{name:'Gym',icon:'🏋️',free:true,focus:['Cuerpo completo'],src:['acsm','who','freq'],info:'Rutina de gym armada con tu perfil.',
  infoExp:'Rutina continua por bloques de 4 semanas: cada bloque sube series o peso según tu registro. Sin fecha de término.',
  modes:{
   gym:[
    {n:'Día 1',t:'Cuerpo completo A',ex:[['Sentadilla goblet','3 × 8–12','Pecho arriba, baja como si te sentaras.','90 s'],['Press de pecho con mancuernas','3 × 8–12','Codos a 45°, no abiertos.','90 s'],['Remo con mancuerna','3 × 8–12 c/lado','Lleva el codo hacia la cadera.','60 s'],['Peso muerto rumano','3 × 8–12','Espalda recta, cadera atrás.','90 s'],['Plancha','3 × 30 s','Glúteos apretados.','45 s']]},
    {n:'Día 2',t:'Cuerpo completo B',ex:[['Prensa de piernas','3 × 8–12','No bloquees las rodillas arriba.','90 s'],['Jalón al pecho','3 × 8–12','Baja la barra al pecho, no a la nuca.','90 s'],['Press de hombros sentado','3 × 8–12','Sin arquear la espalda.','90 s'],['Puente de glúteo','3 × 10–12','Aprieta 1 segundo arriba.','60 s'],['Bicho muerto','3 × 10','Espalda baja pegada al suelo.','45 s']]},
    {n:'Día 3',t:'Cuerpo completo C',ex:[['Zancadas','3 × 8–10 c/pierna','Rodilla alineada con el pie.','90 s'],['Remo en máquina','3 × 8–12','Pecho apoyado, hombros abajo.','60 s'],['Flexiones inclinadas','3 × 8–12','Cuerpo en línea recta.','60 s'],['Elevación de talones','3 × 12','Sube lento, baja lento.','45 s'],['Plancha lateral','3 × 20 s c/lado','Cadera arriba.','45 s']]},
    {n:'Calentar',t:'Antes de cada sesión',ex:[['Caminata rápida o bici suave','5 min','Hasta entrar en calor, sin cansarte.','—'],['Movilidad de cadera y tobillos','1 × 8 c/lado','Círculos amplios y controlados.','—'],['Círculos de hombros y brazos','1 × 10','Adelante y atrás.','—'],['Puente de glúteo','1 × 10','Activa los glúteos antes de las piernas.','—'],['Bicho muerto','1 × 8 c/lado','Espalda baja pegada al suelo.','—'],['Serie liviana del primer ejercicio','1–2 × 8','Con la mitad del peso.','—']]}],
   casa:[
    {n:'Día 1',t:'En casa A',ex:[['Sentadilla con peso corporal','3 × 12–15','Baja controlado.','60 s'],['Flexiones con rodillas apoyadas','3 × 8–12','Cuerpo en línea.','60 s'],['Remo con mochila','3 × 10–12','Codo hacia la cadera.','60 s'],['Plancha','3 × 30 s','Glúteos apretados.','45 s']]},
    {n:'Día 2',t:'En casa B',ex:[['Zancadas atrás','3 × 10 c/pierna','Paso largo.','60 s'],['Fondos en silla','3 × 8','Hombros lejos de las orejas.','60 s'],['Puente de glúteo','3 × 15','Aprieta arriba.','45 s'],['Bicho muerto','3 × 10','Espalda baja pegada al suelo.','45 s']]},
    {n:'Día 3',t:'En casa C',ex:[['Sentadilla búlgara','3 × 8 c/pierna','Pie atrás en una silla.','60 s'],['Superman','3 × 12','Mira al suelo.','45 s'],['Escaladores','3 × 30 s','Ritmo constante.','45 s']]},
    {n:'Calentar',t:'Antes de cada sesión',ex:[['Marcha en el lugar o saltos suaves','3 min','Hasta entrar en calor.','—'],['Movilidad de cadera y tobillos','1 × 8 c/lado','Círculos amplios y controlados.','—'],['Círculos de hombros y brazos','1 × 10','Adelante y atrás.','—'],['Puente de glúteo','1 × 10','Activa los glúteos antes de las piernas.','—'],['Bicho muerto','1 × 8 c/lado','Espalda baja pegada al suelo.','—'],['Serie liviana del primer ejercicio','1–2 × 8','Con la mitad del peso.','—']]}]}},
 futbol:{name:'Fútbol',icon:'⚽',focus:['Isquiotibiales','Rodilla','Tobillo'],src:['fifa','nordic','acsm'],info:'Calentamiento FIFA 11+ antes de cada pichanga o práctica, más 2 días de fuerza a la semana.',
  days:[
   {n:'Calentar',t:'FIFA 11+ (antes de jugar)',ex:[['Parte 1 · Carrera','≈8 min','Trote recto, cadera afuera y adentro, rodear al compañero, cambios de ritmo.','—'],['Parte 2 · Plancha frontal y lateral','2 × 20–30 s','Cuerpo en línea.','—'],['Parte 2 · Nórdico de isquiotibiales','1 × 3–5','Baja lo más lento que puedas.','—'],['Parte 2 · Equilibrio en un pie','2 × 30 s c/pierna','Rodilla apenas flectada.','—'],['Parte 2 · Sentadillas y saltos','2 × 8','Aterriza suave, rodillas alineadas.','—'],['Parte 3 · Carrera con cambios de dirección','≈2 min','Frena con la cadera, no con la rodilla.','—']]},
   {n:'Día 1',t:'Fuerza A',ex:[['Sentadilla goblet','3 × 8–12','Rodillas alineadas con los pies.','90 s'],['Nórdico de isquiotibiales','2 × 5 (sube de a poco)','Con un compañero sujetando tus tobillos.','90 s'],['Zancadas','3 × 8–10 c/pierna','Paso largo y estable.','60 s'],['Plancha lateral','3 × 20–30 s c/lado','Cadera arriba.','45 s']]},
   {n:'Día 2',t:'Fuerza B',ex:[['Peso muerto rumano','3 × 8–12','Espalda recta, cadera atrás.','90 s'],['Saltos laterales con aterrizaje suave','3 × 6 c/lado','Aguanta 2 segundos al caer.','60 s'],['Puente de glúteo a una pierna','3 × 10 c/pierna','Cadera nivelada.','60 s'],['Equilibrio en un pie con pase de balón','3 × 30 s c/pierna','Mira al frente.','45 s']]}]},
 basquet:{name:'Básquet',icon:'🏀',focus:['Tobillo','Rodilla','Salto'],src:['shred','balance','acsm'],info:'Calentamiento neuromuscular de 10–15 min antes de jugar, más 2 días de fuerza y equilibrio.',
  days:[
   {n:'Calentar',t:'Neuromuscular (antes de jugar)',ex:[['Trote y desplazamientos laterales','3 min','Pasos cortos y rápidos.','—'],['Equilibrio en un pie','2 × 30 s c/pierna','Agrega un pase de balón.','—'],['Sentadillas','2 × 10','Rodillas alineadas con los pies.','—'],['Saltos con aterrizaje suave','2 × 6','Cae en punta de pies y flecta las rodillas.','—'],['Zancadas con giro de tronco','2 × 6 c/pierna','Controla la rodilla.','—']]},
   {n:'Día 1',t:'Fuerza y salto',ex:[['Sentadilla goblet','3 × 8–12','Pecho arriba.','90 s'],['Salto al cajón bajo','3 × 5','Aterriza suave y baja caminando.','90 s'],['Elevación de talones','3 × 12','Sube lento.','45 s'],['Plancha','3 × 30 s','Glúteos apretados.','45 s']]},
   {n:'Día 2',t:'Equilibrio y tren superior',ex:[['Zancada lateral','3 × 8 c/lado','Cadera atrás.','60 s'],['Saltos a una pierna adelante-atrás','3 × 6 c/pierna','Aguanta 2 s al caer.','60 s'],['Equilibrio en un pie con ojos cerrados','3 × 20 s c/pierna','Cerca de una pared.','45 s'],['Remo con mancuerna','3 × 8–12','Codo hacia la cadera.','60 s'],['Press de hombros','3 × 8–12','Sin arquear la espalda.','60 s']]}]},
 tenis:{name:'Tenis',icon:'🎾',focus:['Hombro','Codo','Core'],src:['acsm','tennis'],info:'2 días de fuerza general con trabajo de hombro, core y piernas. La evidencia de prevención en tenis es limitada.',
  days:[
   {n:'Calentar',t:'Antes de jugar',ex:[['Trote suave y desplazamientos laterales','3 min','Cambia de dirección.','—'],['Rotación de hombros con banda','2 × 12','Codo pegado al cuerpo.','—'],['Zancadas con giro de tronco','2 × 6 c/pierna','Gira desde el tronco.','—'],['Golpes de sombra','2 min','Sin raqueta, a media velocidad.','—']]},
   {n:'Día 1',t:'Hombro y piernas',ex:[['Rotación externa con banda','3 × 12–15','Codo pegado al cuerpo.','60 s'],['Remo con banda','3 × 12','Junta las escápulas.','60 s'],['Sentadilla goblet','3 × 8–12','Pecho arriba.','90 s'],['Pallof press','3 × 10 c/lado','Resiste el giro.','45 s']]},
   {n:'Día 2',t:'Core y estabilidad',ex:[['Elevaciones en Y y T (banco inclinado)','2 × 10','Peso muy liviano.','60 s'],['Extensión de muñeca con mancuerna liviana','2 × 15','Baja lento.','45 s'],['Peso muerto rumano','3 × 8–12','Espalda recta.','90 s'],['Zancada lateral','3 × 8 c/lado','Cadera atrás.','60 s'],['Plancha lateral','3 × 20–30 s c/lado','Cadera arriba.','45 s']]}]},
 padel:{name:'Pádel',icon:'🏓',src:['padel','lauersen','acsm'],focus:['Codo','Hombro','Rodilla','Zona lumbar'],info:'2 días de fuerza enfocados en codo, hombro, rodilla y zona lumbar, las zonas que más se lesionan en pádel.',
  days:[
   {n:'Calentar',t:'Antes de jugar',ex:[['Desplazamientos laterales y split-step','3 min','Pies activos, rodillas apenas flectadas.','—'],['Rotación externa con banda','2 × 12','Codo pegado al cuerpo.','—'],['Sentadillas','2 × 10','Rodillas alineadas con los pies.','—'],['Golpes sin pelota (derecha, revés, bandeja)','2 min','A media velocidad.','—']]},
   {n:'Día 1',t:'Codo y hombro',ex:[['Extensión de muñeca lenta (excéntrica)','3 × 15','Baja en 3 segundos. Protege el codo.','45 s'],['Rotación externa con banda','3 × 12–15','Codo pegado al cuerpo.','45 s'],['Sentadilla goblet','3 × 8–12','Pecho arriba.','90 s'],['Pallof press','3 × 10 c/lado','Resiste el giro.','45 s']]},
   {n:'Día 2',t:'Rodilla y zona lumbar',ex:[['Zancada lateral','3 × 8 c/lado','Cadera atrás.','60 s'],['Peso muerto rumano','3 × 8–12','Espalda recta.','90 s'],['Remo con banda','3 × 12','Junta las escápulas.','60 s'],['Elevación de talones','3 × 12','Sube y baja lento.','45 s'],['Plancha lateral','3 × 20–30 s c/lado','Cadera arriba.','45 s']]}]},
 running:{name:'Running',icon:'🏃',src:['nielsen','runeco','lauersen'],focus:['Rodilla','Tobillo','Gemelos','Cadera'],info:'Plan de trote que sube de a poco (menos de 30% cada 2 semanas) y 2 días de fuerza para correr mejor y con menos lesiones.',
  days:[
   {n:'Trote',t:'Semanas 1 y 2 · 3 salidas',ex:[['Caminata rápida','5 min','Para calentar.','—'],['Trote suave + caminata','8 × (1 min + 1½ min)','Trote en el que puedas conversar.','—'],['Caminata suave','5 min','Para volver a la calma.','—'],['Cada 2 semanas','sube menos de 30%','Si algo duele, repite la semana.','—']]},
   {n:'Día 1',t:'Fuerza',ex:[['Sentadilla goblet','3 × 6–10','Sube el peso de a poco hasta que cueste.','2 min'],['Elevación de talones a una pierna','3 × 12 c/pierna','Protege gemelos y tendón de Aquiles.','60 s'],['Peso muerto rumano','3 × 8','Espalda recta.','90 s'],['Plancha lateral','3 × 20–30 s c/lado','Cadera arriba.','45 s']]},
   {n:'Día 2',t:'Fuerza y saltos',ex:[['Subida al cajón (step-up)','3 × 8 c/pierna','Empuja con el talón.','60 s'],['Saltitos en el lugar','3 × 15','Rápidos y elásticos, en punta de pies.','60 s'],['Puente de glúteo a una pierna','3 × 10 c/pierna','Cadera nivelada.','45 s'],['Bicho muerto','3 × 10','Espalda baja pegada al suelo.','45 s']]}]},
 ruta:{name:'Ciclismo ruta',icon:'🚴',src:['ronnestad','lauersen','acsm'],focus:['Piernas','Glúteos','Espalda baja'],info:'Fuerza con cargas pesadas para pedalear con más potencia, y core y espalda baja para aguantar horas en la bici.',
  days:[
   {n:'Día 1',t:'Fuerza pesada',ex:[['Sentadilla (goblet o con barra)','4 × 5–8','Sube el peso de a poco. Técnica primero.','2 min'],['Prensa a una pierna','3 × 8 c/pierna','Rodilla alineada con el pie.','90 s'],['Peso muerto rumano','3 × 8','Espalda recta, cadera atrás.','2 min'],['Plancha','3 × 30–45 s','Glúteos apretados.','45 s']]},
   {n:'Día 2',t:'Glúteos y espalda',ex:[['Subida al cajón (step-up)','3 × 8 c/pierna','Empuja con el talón.','90 s'],['Puente de glúteo','3 × 12','Aprieta 1 s arriba.','60 s'],['Perro de caza (bird-dog)','3 × 10 c/lado','Espalda quieta.','45 s'],['Remo con mancuerna','3 × 10','Codo hacia la cadera.','60 s']]}]},
 mtb:{name:'Montaña / Downhill',icon:'🚵',src:['mtb','ronnestad','lauersen'],focus:['Piernas','Brazos y agarre','Core','Equilibrio'],info:'Piernas, brazos, agarre, core y equilibrio para controlar la bici. En montaña y downhill, usa casco (integral en downhill) y protecciones.',
  days:[
   {n:'Día 1',t:'Piernas y agarre',ex:[['Sentadilla búlgara','3 × 8 c/pierna','Pie atrás en un banco.','90 s'],['Peso muerto rumano','3 × 8','Posición de “ataque” en la bici.','90 s'],['Colgarse de una barra','3 × 20–30 s','Para el agarre en bajadas largas.','60 s'],['Flexiones de brazos','3 × 8–12','Cuerpo en línea.','60 s']]},
   {n:'Día 2',t:'Control y equilibrio',ex:[['Saltos laterales con aterrizaje suave','3 × 6 c/lado','Aguanta 2 s al caer.','60 s'],['Paseo del granjero','3 × 30 m','Mancuernas pesadas, hombros abajo.','60 s'],['Plancha con toque de hombros','3 × 10 c/lado','Sin mover la cadera.','45 s'],['Equilibrio en un pie sobre cojín','3 × 30 s c/pierna','Rodilla apenas flectada.','45 s'],['Remo con mancuerna','3 × 10','Codo hacia la cadera.','60 s']]}]}
},
order:['gym','futbol','padel','tenis','basquet','running','ruta','mtb']
};
if(typeof module!=='undefined') module.exports=NW_DATA;

(function(){
  // =====================================================================
  var BETA_POSES;
  function betaPoses() {
    if (BETA_POSES) return BETA_POSES;
    // Articulaciones: cabeza, cuello, cadera, rodilla1, pie1, rodilla2, pie2, codo1, mano1, codo2, mano2
    const S = [[60,16],[60,27],[60,55],[62,73],[62,91],[58,73],[58,91],[62,41],[62,55],[58,41],[58,55]];
    const F = [[60,16],[60,27],[60,55],[55,73],[54,91],[65,73],[66,91],[52,40],[50,54],[68,40],[70,54]];
    const Q = [[86,60],[76,64],[44,64],[46,90],[28,90],[44,89],[26,90],[77,77],[78,90],[75,77],[76,90]];
    const W = (base, ch) => base.map((p, i) => ch[i] ? ch[i] : p);
    const seat = { 1: [50,46], 0: [51,35], 2: [50,74], 3: [68,70], 4: [68,91], 5: [66,70], 6: [66,91] };
    BETA_POSES = {
      squat: { A: W(S, { 7: [66,40], 8: [68,32], 9: [64,40], 10: [66,32] }),
               B: [[68,37],[62,46],[46,70],[64,72],[62,91],[60,72],[58,91],[70,56],[72,48],[68,56],[70,48]], w: 1 },
      chair: { A: W(S, { 7: [68,38], 8: [76,36], 9: [66,38], 10: [74,36] }),
               B: [[68,37],[62,46],[46,70],[64,72],[62,91],[60,72],[58,91],[72,46],[80,44],[70,46],[78,44]], prop: [[22,70,22,22]] },
      hinge: { A: W(S, { 8: [62,57], 10: [58,57] }),
               B: [[86,38],[76,42],[50,54],[56,72],[60,91],[52,72],[56,91],[77,55],[77,68],[75,55],[75,68]], w: 2 },
      slhinge: { A: W(S, { 8: [62,57], 10: [58,57] }),
               B: [[86,38],[76,42],[50,54],[56,72],[60,91],[34,50],[18,46],[77,55],[77,68],[75,55],[75,68]], w: 1 },
      bridge: { A: [[18,84],[28,86],[54,88],[70,72],[80,91],[68,72],[78,91],[38,90],[48,90],[38,90],[48,90]],
               B: [[18,84],[28,86],[54,72],[74,70],[80,91],[72,70],[78,91],[38,90],[48,90],[38,90],[48,90]] },
      hipthrust: { A: [[18,67],[28,70],[46,86],[66,72],[76,91],[64,72],[74,91],[36,80],[46,84],[34,80],[44,84]],
               B: [[18,67],[28,70],[50,68],[70,68],[76,91],[68,68],[74,91],[40,72],[50,66],[38,72],[48,66]], prop: [[4,70,28,22]], w: 1 },
      lunge: { A: S, B: [[57,27],[56,38],[54,66],[70,74],[72,91],[48,82],[32,91],[58,52],[58,66],[54,52],[54,66]], w: 2 },
      bulg: { A: [[56,16],[56,27],[56,55],[60,73],[60,91],[46,70],[32,74],[58,41],[58,55],[54,41],[54,55]],
               B: [[56,29],[55,40],[52,68],[66,76],[62,91],[40,84],[30,74],[57,54],[57,68],[53,54],[53,68]], prop: [[6,74,30,18]], w: 2 },
      stepup: { A: [[50,17],[50,28],[50,56],[66,62],[74,76],[50,74],[50,91],[52,42],[52,56],[48,42],[48,56]],
               B: [[72,5],[72,16],[72,44],[74,60],[74,76],[80,52],[78,68],[74,30],[74,44],[70,30],[70,44]], prop: [[62,76,44,16]] },
      press: { A: [[20,43],[26,52],[42,74],[54,56],[74,58],[52,58],[72,60],[34,64],[40,72],[32,64],[38,72]],
               B: [[20,43],[26,52],[42,74],[62,67],[82,59],[60,69],[80,61],[34,64],[40,72],[32,64],[38,72]], prop: [[18,76,32,6]], plate: 1 },
      pushup: { A: [[88,58],[78,62],[50,75],[34,83],[18,91],[34,83],[20,91],[79,77],[80,91],[77,77],[78,91]],
               B: [[89,77],[78,80],[50,85],[34,88],[18,91],[34,88],[20,91],[68,74],[80,91],[66,74],[78,91]] },
      row: { A: [[52,36],[50,47],[44,74],[62,66],[78,76],[60,66],[76,77],[62,50],[78,56],[60,50],[76,56]],
             B: [[46,35],[44,46],[44,74],[62,66],[78,76],[60,66],[76,77],[34,56],[48,58],[32,56],[46,58]], prop: [[30,76,30,6]], cable: [114,58] },
      pull: { A: W(S, Object.assign({}, seat, { 7: [54,22], 8: [56,6], 9: [52,22], 10: [54,6] })),
              B: W(S, Object.assign({}, seat, { 7: [44,56], 8: [56,40], 9: [42,56], 10: [54,40] })), prop: [[40,76,30,6]], cable: [56,-8] },
      ohp: { A: W(S, Object.assign({}, seat, { 7: [62,44], 8: [58,32], 9: [60,44], 10: [56,32] })),
             B: W(S, Object.assign({}, seat, { 7: [56,26], 8: [54,10], 9: [54,26], 10: [52,10] })), prop: [[40,76,30,6]], w: 2 },
      chest: { A: [[16,62],[26,64],[56,64],[74,66],[78,91],[72,66],[76,91],[27,48],[28,34],[25,48],[26,34]],
               B: [[16,62],[26,64],[56,64],[74,66],[78,91],[72,66],[76,91],[20,66],[28,52],[18,66],[26,52]], prop: [[10,68,64,6]], w: 2 },
      lateral: { A: F, B: W(F, { 7: [47,30], 8: [34,28], 9: [73,30], 10: [86,28] }), w: 2 },
      abduct: { A: W(F, { 7: [50,44], 8: [56,54], 9: [70,44], 10: [64,54] }), B: W(F, { 5: [72,71], 6: [82,86], 7: [50,44], 8: [56,54], 9: [70,44], 10: [64,54] }), band: 1 },
      kick: { A: Q, B: W(Q, { 5: [28,60], 6: [26,42] }) },
      birddog: { A: Q, B: W(Q, { 5: [28,62], 6: [12,62], 7: [90,58], 8: [102,56] }) },
      deadbug: { A: [[20,84],[30,86],[58,86],[60,68],[76,68],[58,68],[74,68],[32,72],[32,58],[30,72],[30,58]],
                 B: [[20,84],[30,86],[58,86],[60,68],[76,68],[76,80],[94,84],[18,82],[6,80],[30,72],[30,58]] },
      prone: { A: [[90,84],[80,86],[48,88],[30,88],[12,88],[30,89],[12,89],[92,87],[104,88],[92,88],[104,89]],
               B: [[91,79],[80,82],[48,88],[30,86],[12,80],[30,87],[12,82],[92,79],[104,76],[92,80],[104,77]] },
      plank: { A: [[88,71],[78,74],[48,82],[32,86],[16,91],[32,86],[18,91],[78,91],[94,91],[76,91],[92,91]],
               B: [[88,70],[78,74],[48,79],[32,85],[16,91],[32,85],[18,91],[78,91],[94,91],[76,91],[92,91]] },
      walk: { A: W(S, { 3: [64,72], 4: [68,90], 5: [54,73], 6: [48,90], 7: [56,40], 8: [52,52], 9: [64,40], 10: [68,52] }),
              B: W(S, { 3: [54,73], 4: [48,90], 5: [64,72], 6: [68,90], 7: [64,40], 8: [68,52], 9: [56,40], 10: [52,52] }), slow: 1 },
      curl: { A: W(S, { 7: [61,41], 8: [62,55], 9: [59,41], 10: [60,55] }), B: W(S, { 7: [61,41], 8: [72,32], 9: [59,41], 10: [70,32] }), w: 2 },
      tri: { A: W(S, { 7: [62,42], 8: [72,32], 9: [60,42], 10: [70,32] }), B: W(S, { 7: [62,42], 8: [63,56], 9: [60,42], 10: [61,56] }), cable: [76,-8] },
      pallof: { A: W(S, { 7: [64,42], 8: [68,36], 9: [62,42], 10: [66,36] }), B: W(S, { 7: [72,34], 8: [84,34], 9: [70,34], 10: [82,34] }), cable: [4,36] },
      mobil: { A: Q, B: W(Q, { 0: [84,70], 1: [76,66], 2: [44,60] }), slow: 1 },
      stand: { A: S, B: W(S, { 7: [64,15], 8: [66,4], 9: [56,15], 10: [54,4] }), slow: 1 },
      calf: { A: S, B: S.map((q, i) => [q[0], q[1] - (i === 4 || i === 6 ? 2 : 6)]), w: 2 },
      // ---- Poses nuevas: el dibujo sigue lo que dice el nombre del ejercicio ----
      bentrow: { A: [[84,34],[74,38],[50,54],[56,72],[58,91],[52,72],[54,91],[74,50],[74,62],[72,50],[72,62]],
                 B: [[84,34],[74,38],[50,54],[56,72],[58,91],[52,72],[54,91],[64,33],[65,45],[62,33],[63,45]], w: 1 },
      dips: { A: [[44,29],[43,40],[47,68],[66,68],[70,91],[64,68],[68,91],[41,49],[39,58],[39,49],[37,58]],
              B: [[45,41],[44,52],[48,80],[64,74],[70,91],[62,74],[68,91],[32,50],[39,58],[30,50],[37,58]],
              prop: [[14,58,28,4],[14,34,4,24],[15,62,3,30],[37,62,3,30]] },
      mpress: { A: W(S, Object.assign({}, seat, { 7: [42,54], 8: [54,50], 9: [40,54], 10: [52,50] })),
                B: W(S, Object.assign({}, seat, { 7: [62,47], 8: [75,47], 9: [60,47], 10: [73,47] })), prop: [[40,76,30,6],[37,40,4,36]] },
      standpress: { A: W(S, { 7: [53,37], 8: [64,32], 9: [51,37], 10: [62,32] }), B: W(S, { 7: [72,29], 8: [84,29], 9: [70,29], 10: [82,29] }) },
      pcurl: { A: [[90,84],[80,86],[48,88],[30,88],[12,88],[30,89],[12,89],[92,87],[104,88],[92,88],[104,89]],
               B: [[90,84],[80,86],[48,88],[30,88],[38,72],[30,89],[36,73],[92,87],[104,88],[92,88],[104,89]] },
      extrot: { A: W(F, { 7: [54,42], 8: [57,52], 9: [66,42], 10: [63,52] }), B: W(F, { 7: [54,42], 8: [42,47], 9: [66,42], 10: [78,47] }) },
      hang: { A: [[63,22],[60,30],[60,58],[61,74],[61,89],[59,74],[59,89],[60,18],[60,6],[58,18],[58,6]],
              B: [[63,22],[60,30],[60,58],[76,58],[77,74],[74,58],[75,74],[60,18],[60,6],[58,18],[58,6]], bar: 1 },
      hangstill: { A: [[63,22],[60,30],[60,58],[61,74],[61,89],[59,74],[59,89],[60,18],[60,6],[58,18],[58,6]],
                   B: [[64,22],[61,30],[62,58],[64,74],[65,89],[62,74],[63,89],[60,18],[60,6],[58,18],[58,6]], bar: 1, slow: 1 },
      chin: { A: [[63,22],[60,30],[60,58],[61,74],[61,89],[59,74],[59,89],[60,18],[60,6],[58,18],[58,6]],
              B: [[63,3],[60,13],[60,41],[62,57],[62,72],[60,57],[60,72],[66,18],[60,6],[64,18],[58,6]], bar: 1 },
      balance: { A: W(S, { 5: [70,66], 6: [66,82], 7: [54,38], 8: [47,46], 9: [66,38], 10: [73,46] }),
                 B: W(S, { 0: [61,16], 5: [70,66], 6: [66,82], 7: [54,38], 8: [46,44], 9: [66,38], 10: [74,44] }), slow: 1 },
      balball: { A: W(S, { 5: [70,66], 6: [66,82], 7: [64,40], 8: [72,36], 9: [62,40], 10: [70,36] }),
                 B: W(S, { 5: [70,66], 6: [66,82], 7: [66,34], 8: [76,26], 9: [64,34], 10: [74,26] }) },
      rollout: { A: [[82,56],[74,62],[54,72],[50,90],[32,90],[48,90],[30,90],[78,74],[80,86],[76,74],[78,86]],
                 B: [[103,70],[94,76],[68,82],[50,90],[32,90],[48,90],[30,90],[105,81],[116,86],[103,81],[114,86]] }
    };
    return BETA_POSES;
  }
  function exPattern(n) {
    n = String(n).toLowerCase();
    const R = [
      [/cardio|caminata|cinta|bici|intervalo|baile|marcha|trote|el[ií]ptica/, 'walk'], [/cu[aá]driceps/, 'press'], [/talones|pantorrilla/, 'calf'], [/curl femoral/, 'kick'], [/rueda abdominal/, 'plank'], [/press de banca|aperturas|pec deck/, 'chest'], [/encogimiento/, 'calf'],
      [/movilidad|estir|gato|respira|suelo p[eé]lvico|kegel/, 'mobil'],
      [/hip thrust/, 'hipthrust'], [/puente/, 'bridge'],
      [/peso muerto.*una pierna/, 'slhinge'], [/peso muerto|buenos d[ií]as/, 'hinge'],
      [/b[uú]lgara/, 'bulg'], [/zancada/, 'lunge'], [/escal[oó]n|step/, 'stepup'],
      [/prensa/, 'press'], [/sentadilla.*silla/, 'chair'], [/sentadilla/, 'squat'],
      [/abducci|almeja|clamshell|caminata lateral|patada lateral/, 'abduct'],
      [/patada de gl[uú]teo|kickback/, 'kick'], [/bird dog/, 'birddog'], [/dead bug/, 'deadbug'],
      [/superman|nado|boca abajo/, 'prone'], [/plancha/, 'plank'], [/flexi/, 'pushup'],
      [/jal[oó]n|dominada/, 'pull'], [/remo|face pull/, 'row'],
      [/press de hombro|hombros/, 'ohp'], [/press.*pecho|press inclinado|aperturas/, 'chest'],
      [/elevaci/, 'lateral'], [/curl/, 'curl'], [/tr[ií]ceps|fondos/, 'tri'], [/pallof/, 'pallof']
    ];
    for (const [re, k] of R) if (re.test(n)) return k;
    return 'stand';
  }
  function figSVG(pt, name, big, home) {
    const BETA_RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const P = betaPoses()[pt] || betaPoses().stand, A = P.A, B = P.B;
    const dur = P.slow ? '1.6s' : '2.6s';
    const kt = 'keyTimes="0;0.42;0.58;1" calcMode="spline" keySplines=".45 0 .55 1;0 0 1 1;.45 0 .55 1"';
    const anim = (attr, a, b) => BETA_RM || (a === b) ? '' : `<animate attributeName="${attr}" values="${a};${b};${b};${a}" dur="${dur}" repeatCount="indefinite" ${kt}/>`;
    const line = (i, j, cls) => {
      const [a1, a2, b1, b2] = [A[i], A[j], B[i], B[j]], s0 = BETA_RM ? b1 : a1, s1 = BETA_RM ? b2 : a2;
      return `<line class="${cls}" x1="${s0[0]}" y1="${s0[1]}" x2="${s1[0]}" y2="${s1[1]}">${anim('x1', a1[0], b1[0])}${anim('y1', a1[1], b1[1])}${anim('x2', a2[0], b2[0])}${anim('y2', a2[1], b2[1])}</line>`;
    };
    const dot = (i, r, cls, dx = 0, dy = 0) => {
      const a = A[i], b = B[i], st = BETA_RM ? b : a;
      return `<circle class="${cls}" cx="${st[0] + dx}" cy="${st[1] + dy}" r="${r}">${anim('cx', a[0] + dx, b[0] + dx)}${anim('cy', a[1] + dy, b[1] + dy)}</circle>`;
    };
    const lname = String(name || '').toLowerCase();
    // El objeto del dibujo sale del NOMBRE del ejercicio (mochila, banda, barra, mancuernas, balón...).
    // En casa no se dibujan pesas que el nombre no menciona.
    const has = re => re.test(lname);
    const isBag = has(/mochila/), isBand = has(/banda|el[aá]stic/), isGoblet = has(/goblet/);
    const isBar = !isGoblet && has(/barra/) && !has(/colg/) && !P.bar;
    const noW = has(/peso corporal|mochila|banda|el[aá]stic|polea|m[aá]quina|silla|barra|bal[oó]n|colg|caj[oó]n|rueda|dominada|jal[oó]n|sin peso/);
    const noDef = has(/salt|aterriza|marcha|sentadillas|zancada|talones|serie liviana|desplaz/);
    const heavy = has(/mancuern|goblet|granjero|con peso(?! corporal)/) || (!noW && !noDef && !home && !!P.w);
    // Sigue a una articulación: dibuja `inner` en (0,0) y lo mueve con ella
    const follow = (i, inner, dx = 0, dy = 0, cls = '') => {
      const a = A[i], b = B[i], st = BETA_RM ? b : a, v1 = (a[0] + dx) + ',' + (a[1] + dy), v2 = (b[0] + dx) + ',' + (b[1] + dy);
      const mv = BETA_RM || v1 === v2 ? '' : `<animateTransform attributeName="transform" type="translate" values="${v1};${v2};${v2};${v1}" dur="${dur}" repeatCount="indefinite" ${kt}/>`;
      return `<g${cls ? ` class="${cls}"` : ''} transform="translate(${st[0] + dx},${st[1] + dy})">${mv}${inner}</g>`;
    };
    // Línea entre dos puntos: cada extremo es una articulación [i,dx,dy] o un punto fijo {x,y}
    const rope = (p, q, cls) => {
      const at = (e, M) => e.x !== undefined ? [e.x, e.y] : [M[e[0]][0] + (e[1] || 0), M[e[0]][1] + (e[2] || 0)];
      const a1 = at(p, A), b1 = at(p, B), a2 = at(q, A), b2 = at(q, B), s1 = BETA_RM ? b1 : a1, s2 = BETA_RM ? b2 : a2;
      return `<line class="${cls}" x1="${s1[0]}" y1="${s1[1]}" x2="${s2[0]}" y2="${s2[1]}">${anim('x1', a1[0], b1[0])}${anim('y1', a1[1], b1[1])}${anim('x2', a2[0], b2[0])}${anim('y2', a2[1], b2[1])}</line>`;
    };
    let extra = '', under = '';
    if (isBag) {
      const bag = '<path class="fg-bag-strap" d="M-3,1 Q0,-3 3,1"/><path class="fg-bag" d="M-6,4 Q-6,1 -3,1 H3 Q6,1 6,4 V14 Q6,16 4,16 H-4 Q-6,16 -6,14 Z"/><rect class="fg-bag-pocket" x="-4" y="9" width="8" height="5" rx="1.5"/>';
      // Sentadilla: abrazada al pecho; el resto: colgando de las manos
      extra += pt === 'squat' || pt === 'chair' || pt === 'lunge' || pt === 'bulg' || pt === 'stepup' ? follow(8, bag, 2, -6) : follow(8, bag, 0, -1);
    }
    if (isBand) {
      const B4 = { x: 0, y: 0 };
      if (pt === 'extrot') under += rope([8], [10], 'fg-band');
      else if (pt === 'standpress' || pt === 'chest') under += rope([1, -4, 3], [8], 'fg-band');
      else if (pt === 'pcurl') under += rope({ x: 2, y: 88 }, [4], 'fg-band');
      else if (pt === 'hinge') under += rope([4], [1, 0, 2], 'fg-band');
      else if (pt === 'abduct') {}
      else if (P.cable) under += rope({ x: P.cable[0], y: P.cable[1] }, [8], 'fg-band');
      else if (pt === 'ohp' || pt === 'mpress') under += rope([2, 2, 0], [8], 'fg-band');
      else { under += rope([4], [8], 'fg-band'); if (pt === 'lateral') under += rope([6], [10], 'fg-band'); }
    }
    if (isBar) {
      const disc = '<line class="fg-bb-bar" x1="-3" y1="0" x2="3" y2="0"/><circle class="fg-bb" r="6.5"/><circle class="fg-bb-hub" r="1.6"/>';
      extra += pt === 'squat' ? follow(1, disc, -3, 2) : follow(8, disc, 0, 0);
    }
    if (P.bar) { const hy = Math.min(A[8][1], B[8][1]) - 1, hx = A[8][0]; under += `<line class="fg-bar" x1="${hx - 20}" y1="${hy}" x2="${hx + 20}" y2="${hy}"/><line class="fg-bar" x1="${hx - 20}" y1="${hy}" x2="${hx - 20}" y2="92" opacity=".5"/><line class="fg-bar" x1="${hx + 20}" y1="${hy}" x2="${hx + 20}" y2="92" opacity=".5"/>`; }
    if (has(/jal[oó]n/) && !isBand) extra += follow(8, '<line class="fg-bar" x1="-9" y1="0" x2="9" y2="0"/>');
    if (has(/bal[oó]n/)) extra += follow(8, '<circle class="fg-ball" r="5"/><path class="fg-ball-ln" d="M-5,0 H5 M0,-5 V5"/>', 3, -3);
    if (has(/coj[ií]n/)) under += `<ellipse class="fg-cush" cx="${A[4][0]}" cy="91" rx="9" ry="2.6"/>`;
    if (pt === 'rollout') extra += follow(8, '<circle class="fg-bb" r="4"/><circle class="fg-bb-hub" r="1.2"/>', 0, 2);
    if (pt === 'pcurl' && has(/m[aá]quina/)) extra += follow(4, '<circle class="fg-prop" r="3.5"/>', 0, 0);
    let props = (P.prop || []).map(r => `<rect class="fg-prop" x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="2"/>`).join('');
    let cable = '';
    if (P.cable && /polea|m[aá]quina|banda|jal[oó]n|face pull|cable/.test(lname)) {
      const [cx, cy] = P.cable, a = A[8], b = B[8], st = BETA_RM ? b : a;
      cable = `<line class="fg-cable" x1="${cx}" y1="${cy}" x2="${st[0]}" y2="${st[1]}">${anim('x2', a[0], b[0])}${anim('y2', a[1], b[1])}</line>`;
    }
    let band = '';
    if (P.band && /banda/.test(lname)) band = line(3, 5, 'fg-band');
    let plate = '';
    if (P.plate) {
      const a = A[4], b = B[4], st = BETA_RM ? b : a;
      plate = `<line class="fg-plate" x1="${st[0] + 3}" y1="${st[1] - 12}" x2="${st[0] + 3}" y2="${st[1] + 8}">${anim('x1', a[0] + 3, b[0] + 3)}${anim('y1', a[1] - 12, b[1] - 12)}${anim('x2', a[0] + 3, b[0] + 3)}${anim('y2', a[1] + 8, b[1] + 8)}</line>`;
    }
    const far = line(1, 9, 'fg-far') + line(9, 10, 'fg-far') + line(2, 5, 'fg-far') + line(5, 6, 'fg-far');
    const near = line(1, 2, 'fg-limb') + line(2, 3, 'fg-limb') + line(3, 4, 'fg-limb') + line(1, 7, 'fg-limb') + line(7, 8, 'fg-limb');
    // Pesas dibujadas como mancuernas (barra con dos discos). Si ambas manos quedan casi en el
    // mismo punto, se dibuja solo la del lado cercano para que no se vean dos anillos encimados.
    const bell = (i, cls) => {
      const a = A[i], b = B[i], st = BETA_RM ? b : a, seg = (dx, w, c) => `<line class="${c}" stroke-width="${w}" x1="${st[0] - dx}" y1="${st[1]}" x2="${st[0] + dx}" y2="${st[1]}">${anim('x1', a[0] - dx, b[0] - dx)}${anim('y1', a[1], b[1])}${anim('x2', a[0] + dx, b[0] + dx)}${anim('y2', a[1], b[1])}</line>`;
      return `<g class="${cls}">${seg(5, 2, 'fg-db-bar')}${seg(5, 6, 'fg-db-end')}</g>`;
    };
    const near2 = (i, j) => Math.hypot(A[i][0] - A[j][0], A[i][1] - A[j][1]) < 8 && Math.hypot(B[i][0] - B[j][0], B[i][1] - B[j][1]) < 8;
    const both = (P.w === 2 && !has(/mancuerna\b|una mano/)) || /mancuernas|granjero/.test(lname);
    const wts = heavy ? (both && !near2(8, 10) ? bell(10, 'fg-w2') : '') + bell(8, '') : '';
    // Encuadre: recorta al cuerpo y sus elementos para que el dibujo se vea grande
    const xs = [], ys = [];
    A.concat(B).forEach(q => { xs.push(q[0]); ys.push(q[1]); });
    xs.push(A[0][0] - 8, A[0][0] + 8, B[0][0] - 8, B[0][0] + 8); ys.push(A[0][1] - 8, B[0][1] - 8, 92);
    (P.prop || []).forEach(r => { xs.push(r[0], r[0] + r[2]); ys.push(r[1]); });
    if (P.bar) { xs.push(A[8][0] - 22, A[8][0] + 22); ys.push(A[8][1] - 4); }
    if (pt === 'rollout') xs.push(B[8][0] + 6);
    let x0 = Math.min(...xs) - 6, x1 = Math.max(...xs) + 6, y0 = Math.min(...ys) - 5, y1 = 95;
    let vw = x1 - x0, vh = y1 - y0; const ar = 1.1;
    if (vw / vh < ar) { const nw = vh * ar; x0 -= (nw - vw) / 2; vw = nw; } else { const nh = vw / ar; y0 -= nh - vh; vh = nh; }
    return `<svg class="fig${big ? ' big' : ''}" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" aria-hidden="true" focusable="false"><line class="fg-floor" x1="${(x0 + 2).toFixed(1)}" y1="92" x2="${(x0 + vw - 2).toFixed(1)}" y2="92"/>${props}${under}${cable}${far}${band}${near}${plate}${dot(0, 7, 'fg-head')}${wts}${extra}</svg>`;
  }

const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
/* Precios Newen Pro (CLP). Cambia aquí el anual: el descuento y el valor mensual equivalente se calculan solos. */
const PRECIO_MENSUAL=5990;
const PRECIO_ANUAL=49990;
/* MODO_PREVIEW=true: perfil de prueba, historial de ejemplo y panel 🧪. Para publicar en Netlify déjalo en false. */
const MODO_PREVIEW=false;
/* Beta Pro: todo lo Pro queda desbloqueado para todos durante 7 días, iguales para todos desde el lanzamiento (no necesita cuenta).
   EL DÍA DEL LANZAMIENTO escribe aquí la fecha en formato 'AAAA-MM-DD'. Termina a las 23:59 del día 7.
   Al terminar, lo Pro se bloquea y se muestra el plan Pro con su precio. */
const BETA_PRO_INICIO='2026-12-01'; const BETA_PRO_DIAS=31; /* Beta Pro: todo diciembre 2026 */
/* Sin medio de pago todavía: después de la Beta Pro el botón dice "Pago disponible pronto". */
const PRO_BETA_GRATIS=false;
/* Pagos con Mercado Pago (suscripción mensual o anual). Se activan solos cuando la app usa Supabase. */
const PAGOS_MP=false; /* Pagos apagados por ahora: el botón dice "Pago disponible pronto". Cambiar a true para activarlos. */
/* En los links de prueba de Netlify (deploy-preview-N--newenb...) la Beta Pro se apaga para poder probar el pago */
const PRUEBA_PAGO=/--newenb\.netlify\.app$/.test(location.hostname);
/* Funciones con IA: aparecen como "Próximamente" hasta que se conecte la API.
   Modo prueba: abre la app con ?iaprueba=1 (y ?iaprueba=0 para apagarlo). Solo cambia lo que ve ESTE teléfono;
   el servidor igual deja usar la IA solo a la cuenta admin mientras en Netlify no exista IA_ABIERTA=true. */
const IA_PRUEBA=(()=>{ try{ const q=new URLSearchParams(location.search).get('iaprueba'); if(q==='1') localStorage.setItem('newen.iaPrueba','1'); if(q==='0') localStorage.removeItem('newen.iaPrueba'); return localStorage.getItem('newen.iaPrueba')==='1'; }catch(e){ return false; } })();
const ESCANER_LISTO=IA_PRUEBA, IA_LISTA=IA_PRUEBA;
function betaPro(){
  const hoy=new Date(); hoy.setHours(0,0,0,0); let fin;
  if(MODO_PREVIEW){ const s=S.betaSim||'7'; if(s==='fin') return {on:false,quedan:0,termino:true,finTxt:''}; fin=new Date(hoy); fin.setDate(fin.getDate()+(+s)); }
  else { if(PRUEBA_PAGO) return {on:false,quedan:0,termino:true,finTxt:''};
    if(!BETA_PRO_INICIO) return {on:false,quedan:0,termino:false,finTxt:''}; fin=new Date(BETA_PRO_INICIO+'T00:00:00'); fin.setDate(fin.getDate()+BETA_PRO_DIAS); }
  const on=new Date()<fin, quedan=Math.max(0,Math.round((fin-hoy)/864e5)), ult=new Date(fin); ult.setDate(ult.getDate()-1);
  return {on,quedan,termino:!on,finMs:fin.getTime(),finTxt:ult.toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long'})};
}
/* Cuenta regresiva en días y horas hasta el fin de la Beta Pro */
function quedanTxt(b){ const ms=Math.max(0,(b.finMs||0)-Date.now()), d=Math.floor(ms/864e5), hr=Math.floor(ms%864e5/36e5), mi=Math.floor(ms%36e5/6e4);
  const u=(n,s,p)=>n+' '+(n===1?s:p), partes=[];
  if(d) partes.push(u(d,'día','días')); if(hr) partes.push(u(hr,'hora','horas')); if(mi||!partes.length) partes.push(u(mi,'minuto','minutos'));
  const t=partes.length>1?partes.slice(0,-1).join(', ')+' y '+partes[partes.length-1]:partes[0];
  return (d?'':'último día: ')+(d||hr||mi!==1?'te quedan ':'te queda ')+t; }
setInterval(()=>{ if(document.hidden) return; const b=betaPro();
  if(!b.on){ if(S.pro&&!esPro()) setPro(false); return; }
  $$('.nw-bq').forEach(el=>el.textContent=quedanTxt(b)); },15000);
function sp7(k){ return S.pro&&betaPro().on&&k!=='gym'&&!P[k].free?'<em class="nw-7tag">⏳ Diciembre</em>':''; }
function t7(){ return S.pro&&betaPro().on?' <small class="nw-7d">⏳ Diciembre</small>':''; }
function renderBeta(){ const el=$('#nwBetaBar'); if(!el) return; const b=betaPro(); el.hidden=!(b.on&&S.pro); if(el.hidden) return;
  el.innerHTML='<span>⏳ <b>Beta Pro</b>: todo lo Pro desbloqueado, solo durante diciembre · <span class="nw-bq">'+quedanTxt(b)+'</span></span><button type="button" class="nw-link" data-betaver>Ver qué incluye</button>'; }
function openBeta(){ const b=betaPro();
  openSheet('<h3 class="sim-h" id="nwTecTitle">⏳ Beta Pro</h3><p class="sim-sub">Todo lo Pro está desbloqueado gratis durante diciembre'+(b.finTxt?', hasta el '+b.finTxt:'')+'. Después podrás seguir con Newen Pro desde $'+clp(PRECIO_MENSUAL)+' al mes. No se cobra nada automáticamente.</p>'+
   '<ul class="trend-list">'+ROWS.filter(r=>r[1]!==r[2]).map(r=>'<li>'+r[0]+(r[2]==='Próximamente'?' · <b>Próximamente</b>':'')+'</li>').join('')+'</ul>'); }
document.addEventListener('click',e=>{ if(e.target.closest('[data-betaver]')) openBeta(); });
const S={sec:'inicio',pro:false,msg:0,more:false,sport:'gym',short:true,exp:'nunca',mine:['gym'],view:'gym',prof:{},weekMode:'auto',plan:null,wkErr:'',mode:'gym',day:0,done:{},cal:'camera',photos:2,img:null,edit:false,por:[1,1,1],extra:0,annual:true,tec:{ex:null,run:false,reps:0}};
let t1,t2;
const clp=n=>Math.round(n).toLocaleString('es-CL');
const fmt=x=>Number.isInteger(x)?String(x):x.toFixed(1).replace('.',',');

/* ---------- Navegación (reemplaza app.js en la preview) ---------- */
function go(sec,sub){
  S.sec=sec;
  $$('[data-sec]').forEach(el=>{ if(el.dataset.sec==='oculto'){el.hidden=true;return;} el.hidden=el.dataset.sec!==sec; });
  $$('.nav-btn').forEach(b=>{ if(b.dataset.go===sec) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
  if(sub) setSub(sec,sub);
  stopTec();
  window.scrollTo({top:0,behavior:'instant'});
}
function setSub(sec,sub){
  $$('.rec-sub[data-sec="'+sec+'"]').forEach(el=>el.classList.toggle('sub-off',el.dataset.sub!==sub));
  $$('[data-sec="'+sec+'"] [data-sub-go]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.subGo===sub)));
  if(sec==='consejos'){ const d=$('[data-tips-dolor]'); if(d) d.setAttribute('aria-selected','false'); }
}
document.addEventListener('click',e=>{
  const nb=e.target.closest('.nav-btn[data-go]'); if(nb){go(nb.dataset.go);return;}
  const sg=e.target.closest('[data-sub-go]'); if(sg){const sec=sg.closest('[data-sec]').dataset.sec; setSub(sec,sg.dataset.subGo); return;}
  const dol=e.target.closest('[data-tips-dolor]'); if(dol){setSub('consejos','pro'); $$('[data-tips-dolor]').forEach(b=>b.setAttribute('aria-selected','true')); $$('.seg-tips [data-sub-go]').forEach(b=>b.setAttribute('aria-selected','false')); return;}
  const a=e.target.closest('a[href^="#"]');
  if(a){ const id=a.getAttribute('href').slice(1); const map={comidas:'comida'}; const el=document.getElementById(map[id]||id);
    if(el&&el.dataset.sec){ e.preventDefault(); go(el.dataset.sec, el.dataset.sub); } return; }
  const md=e.target.closest('.mode-btn[data-mode]'); if(md){S.mode=md.dataset.mode; $$('.mode-btn').forEach(b=>b.setAttribute('aria-pressed',String(b===md))); renderDay(); return;}
  const tb=e.target.closest('.tab[data-day]'); if(tb){S.day=+tb.dataset.day; renderTabs(); renderDay(); return;}
  const exb=e.target.closest('.ex-btn[data-ex]'); if(exb){const k=S.sport+S.mode+S.day+'-'+exb.dataset.ex; S.done[k]=!S.done[k]; renderDay(); if(S.done[k]&&$('.day-card.complete')&&esInvitado()) avisoCuenta('entreno'); return;}
  if(e.target.closest('[data-nwclose]')||e.target.id==='nwTecSheet'){closeTec(); return;}
  const ex=e.target.closest('[data-close]'); if(ex){const sh=ex.closest('.ex-sheet'); sh.classList.remove('on'); sh.hidden=true; return;}
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeTec(); });

/* ---------- Hábitos (anillo) ---------- */
function ring(){ const n=$$('[data-habit]').filter(c=>c.checked).length; const bar=$('#ringBar'); if(bar) bar.style.strokeDashoffset=263.9*(1-n/3); const c=$('#ringCount'); if(c) c.textContent=n+'/3';
  const t=$('#habitTitle'); if(t) t.textContent=n===3?'¡Día redondo!':n?'Vas bien':'Empecemos el día'; }
document.addEventListener('change',e=>{ if(e.target.matches('[data-habit]')) ring(); });
const rh=$('#resetHabits'); if(rh) rh.addEventListener('click',()=>{ $$('[data-habit]').forEach(c=>c.checked=false); ring(); });

/* ---------- Contenido base de ejemplo ---------- */
function fillBase(){
  const mc=$('#menuCard'); if(mc) mc.innerHTML='<h3 style="font-family:Oswald,sans-serif;font-weight:500;font-size:1.3rem">🍽️ Ideas de menú para hoy</h3><ul style="list-style:none;margin-top:10px;display:flex;flex-direction:column;gap:8px;font-size:.92rem"><li><b>Desayuno:</b> 2 huevos, 1 pan integral y fruta</li><li><b>Almuerzo:</b> pollo (1 palma), arroz (1 mano ahuecada) y ensalada (2 puños)</li><li><b>Once:</b> yogur con avena</li><li><b>Cena:</b> pescado, papas y verduras</li></ul>';
  const ch={chipsPre:['Plátano','Pan con palta','Yogur'],chipsPost:['Leche con plátano','Sándwich de pollo','Huevos y pan'],chipsSnack:['Fruta','Frutos secos','Queso fresco']};
  Object.keys(ch).forEach(id=>{const el=document.getElementById(id); if(el) el.innerHTML=ch[id].map(x=>'<span>'+x+'</span>').join('');});
  const lg={legVeg:'Ensalada, verduras cocidas',legPro:'Pollo, carne, huevo, legumbres',legCarb:'Arroz, papas, fideos'};
  Object.keys(lg).forEach(id=>{const el=document.getElementById(id); if(el) el.textContent=lg[id];});
  const ft=$('#foodTips'); if(ft&&!ft.innerHTML.trim()) ft.hidden=true;
  const sc=$('#shopCount'); if(sc) sc.textContent='12 cosas'; const sb=$('#shopBody'); if(sb) sb.innerHTML='<div class="chips" style="margin-top:12px"><span>Pollo</span><span>Huevos</span><span>Arroz</span><span>Avena</span><span>Plátanos</span><span>Lechuga</span><span>Tomates</span><span>Yogur</span></div>';
}

/* ---------- Rutina ---------- */
const D=NW_DATA, P=D.programs;
/* ---------- Varios deportes: "Un poco de todo cada día" (sin cambiar de pestaña) ---------- */
Object.defineProperty(P,'mix',{enumerable:false,value:{name:'Un poco de todo',icon:'🔀',free:true,src:[],modes:{gym:[],casa:[]},
  get info(){ return hasGym()?'Cada sesión trae la fuerza de tu gym y ejercicios de tus deportes, todo junto, para que no tengas que cambiar de pestaña.':'Sin gym: cada sesión junta la fuerza de tus deportes en una sola rutina, para que no tengas que cambiar de pestaña.'; }}});
const COMBO_KEY='newen.v3.combo';
function comboPref(){ try{ return localStorage.getItem(COMBO_KEY)||'week'; }catch(e){ return 'week'; } }
function mixDays(){
  const sp=sports(), chain=k=>{ const p=P[k], base=p.modes?p.modes[S.mode]:p.days; return cycAdapt(sexAdapt(k,adapt(k,base))); };
  const G=hasGym(), g=G?chain('gym'):[], gW=g.find(d=>d.n==='Calentar');
  const per={}; sp.forEach(k=>{ const d=chain(k); per[k]={t:d.filter(x=>/^Día/.test(x.n)&&x.ex&&x.ex.length),w:d.find(x=>x.n==='Calentar'),run:d.find(x=>x.n==='Trote')}; });
  const base=n=>n.toLowerCase().replace(/\s*\(.*?\)/g,'').trim();
  const out=[], names=sp.map(k=>P[k].icon+' '+P[k].name);
  { const seen=new Set(), ex=[]; [].concat(gW?gW.ex.slice(0,3):[],...sp.map(k=>per[k].w?per[k].w.ex.slice(0,G?2:3):[])).forEach(e=>{ const b=base(e[0]); if(!seen.has(b)){ seen.add(b); ex.push(e); } });
    if(ex.length) out.push({n:'Calentar',t:'Calentamiento combinado',ex,tags:[(G?'🔀 Gym + ':'🔀 ')+names.join(' + ')]}); }
  /* Sin gym: el primer deporte pone la base de cada día de fuerza */
  const nD=Math.max(1,...sp.map(k=>per[k].t.length)), lead=G?g.filter(d=>/^Día/.test(d.n)):Array.from({length:nD},(_,i)=>({n:'Día '+(i+1),t:'',ex:[]}));
  lead.forEach((d,i)=>{ const seen=new Set(), add=e=>{ const b=base(e[0]); if(seen.has(b)) return false; seen.add(b); return true; };
    const nG=Math.min(4,d.ex.length); let ex=d.ex.slice(0,nG).filter(add);
    sp.forEach((k,j)=>{ const L=per[k].t; if(!L.length) return; const sd=L[i%L.length];
      ex=ex.concat(sd.ex.filter(e=>!/^(trote|partido|jugar)/i.test(e[0])&&add(e)).slice(0,!G&&j===0?4:2));
      if(per[k].run&&i%2===0){ const r=per[k].run.ex.find(e=>/trote/i.test(e[0])); if(r&&add(r)) ex.push(r); } });
    out.push(Object.assign({},d,{ex,t:(G?'Fuerza + ':'Fuerza para ')+names.join(' + '),tags:(d.tags||[]).concat('🔀 Un poco de todo')})); });
  return out;
}
function info(k){ if(k==='gym') return ensureGym().info; const p=P[k]; return (S.exp==='si'&&p.infoExp)?p.infoExp:p.info; }
function locked(k){ return !P[k].free && !S.pro; }
function warmOf(k){ return (P[k].days||[]).find(d=>d.n==='Calentar'); }
function openWarm(k){
  const p=P[k], w=warmOf(k), g=P.gym.modes.gym.find(d=>d.n==='Calentar'), src=D.sources[p.src[0]], ex=(w||g).ex;
  const row=e=>'<div class="nw-food"><div class="t"><b>'+e[0]+'</b><small>'+e[2]+'</small></div><span class="k">'+e[1]+'</span></div>';
  const list=S.pro?ex.map(row).join(''):row(ex[0])+'<div class="nw-lock"><div class="nw-lock-blur" aria-hidden="true">'+ex.slice(1).map(row).join('')+'</div>'+
    '<div class="nw-lock-msg"><span aria-hidden="true">🔒</span><b>'+(ex.length-1)+' ejercicios más con Newen Pro</b><small>Desbloquea el calentamiento completo y el programa de '+p.name.toLowerCase()+'.</small></div></div>';
  openSheet('<h3 class="sim-h" id="nwTecTitle">🔥 Calentamiento para '+p.name+'</h3><p class="sim-sub">'+(w?w.t+'.':'Para '+p.name.toLowerCase()+' no hay un calentamiento probado específico: usa este general antes de salir.')+(S.pro?'':' Vista previa: el primer ejercicio es gratis.')+'</p>'+
    '<div style="margin-top:10px">'+list+'</div>'+(w&&src?'<div class="nw-src"><p>'+src.k+'</p><a href="'+src.u+'" target="_blank" rel="noopener">'+src.t+'</a></div>':'')+
    (S.pro?'':'<button type="button" class="btn btn-pro btn-block" style="margin-top:16px" data-lgpro>Desbloquear con Newen Pro</button>'));
}
function openSrc(){ const p=P[S.sport]; const sh=$('#nwTecSheet'); S.tec.ex=null;
  $('#nwTecBody').innerHTML='<h3 class="sim-h" id="nwTecTitle">📚 En qué se basa: '+p.name+'</h3><p class="sim-sub">'+info(S.sport)+'</p>'+srcOf(S.sport).map(k=>{const x=D.sources[k];return '<div class="nw-src"><p>'+x.k+'</p><a href="'+x.u+'" target="_blank" rel="noopener">'+x.t+'</a></div>';}).join('')+'<p class="nw-note" style="text-align:left">Guía general para principiantes. Con lesión o condición médica, consulta a tu médico o kinesiólogo.</p>';
  sh.hidden=false; requestAnimationFrame(()=>sh.classList.add('on')); }
/* ---------- Mis deportes: hasta 2, mini perfil y semana combinada ---------- */
const WD=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
const LVL={nuevo:'Estoy empezando',menos1:'Menos de 1 año',mas1:'Más de 1 año'};
const GOAL={rendir:'Rendir más',prevenir:'Prevenir lesiones',volver:'Volver de una lesión'};
const PLAY={running:'Salir a trotar',ruta:'Salir a rodar',mtb:'Rodar o bajar'};
const isJump=n=>/salt/i.test(n);
/* ---------- Pro: lo que ya entrenaste (perfil → "Alguna vez" / "Entreno ahora") ---------- */
function histOf(k){ const u=S.user, h=u&&u.hist; return S.pro&&u&&u.exp&&u.exp!=='nunca'&&h&&(h.sp||[]).includes(k)&&h.d&&h.d[k]?h.d[k]:null; }
const r5=x=>Math.max(.5,Math.round(x*2)/2), kmT=x=>String(x).replace('.',','), sal=n=>n+(n===1?' salida':' salidas'), mmss=t=>Math.floor(t/60)+':'+String(Math.round(t%60)).padStart(2,'0');
/* Running: semana armada con tus km (Nielsen 2014: subir menos de 30% cada 2 semanas) */
function runDay(h){
  const n=Math.min(5,Math.max(2,+h.days||3)), km=h.kmW;
  let largo=r5(Math.min(h.long||km*.4,km*.45)); if(n===2) largo=r5(Math.min(largo,km/2));
  const resto=n-1, suave=r5((km-largo)/resto), inter=h.lvl!=='nuevo'&&km>=15&&resto>=2;
  const ex=[['Trote suave',sal(resto-(inter?1:0))+' de '+kmT(suave)+' km','Ritmo en que puedas conversar'+(h.pace?': tu ritmo de siempre ('+mmss(h.pace)+' min/km) o más lento.':'.'),'—']];
  if(inter) ex.push(['Trote con cambios de ritmo','1 salida de '+kmT(suave)+' km con 6 cambios de 1 min','Rápido pero controlado, y trote suave entre cada uno. Si nunca lo has hecho, parte con 4.','—']);
  ex.push(['Salida larga',kmT(largo)+' km','1 vez a la semana y suave. Si se te hace mucho, camina 1 min cada 10.','—'],
    ['Para subir','menos de 30% cada 2 semanas','Ahora ~'+kmT(km)+' km a la semana → en 2 semanas, máximo ~'+kmT(r5(km*1.3))+' km. Si algo duele, repite la semana.','—']);
  return {n:'Trote',t:'Tu semana · ~'+kmT(km)+' km en '+sal(n),sub:n+' veces/sem',ex,tags:['📈 Según tus km']};
}
/* Ciclismo: salidas armadas con tus km (ruta) o tus horas (montaña) */
function rideDay(k,h){
  const n=Math.min(6,Math.max(1,+h.days||2)), ex=[];
  if(k==='ruta'){ const km=h.kmW, largo=n===1?km:Math.round(Math.min(h.long||km*.4,km*.5)), suave=n>1?Math.round((km-largo)/(n-1)):0;
    if(n>1) ex.push(['Salida suave',sal(n-1)+' de ~'+suave+' km','Ritmo en que puedas hablar'+(h.speed?', más lento que tu promedio de '+h.speed+' km/h.':'.'),'—']);
    if(h.lvl!=='nuevo'&&km>=60&&n>=3) ex.push(['Intervalos en subida (dentro de una salida suave)','4 bloques: 4 min fuerte + 4 min suave','Fuerte: te cuesta hablar. 1 vez a la semana y nunca el día antes de la salida larga.','—']);
    ex.push(['Salida larga','~'+largo+' km','Suave y constante. Lleva agua y algo para comer si pasa de 1½ hora.','—'],
      ['Para subir','de a poco','Sube la distancia de a poco y repite la semana si sientes las piernas muy cargadas.','—']);
    return {n:'Rodar',t:'Tus salidas · ~'+km+' km a la semana',sub:n+(n===1?' vez':' veces')+'/sem',ex,tags:['📈 Según tus km']}; }
  const hrs=h.hrs, per=hrs/n, tip={suave:'Practica la posición de ataque: talones abajo, codos afuera y mirada lejos.',tec:'En bajadas técnicas mira lejos y frena antes de la curva, no en ella.',dh:'Revisa frenos y suspensión antes de cada bajada. Baja primero la línea a pie si no la conoces.'}[h.terr||'suave'];
  ex.push(['Salida de montaña',sal(n)+' de ~'+(per>=1?String(r5(per)).replace('.',',')+' h':Math.round(per*60)+' min'),tip,'—']);
  if(h.long) ex.push(['Salida larga','~'+h.long+' km','1 vez a la semana, a ritmo cómodo. Lleva agua y herramientas.','—']);
  ex.push(['Seguridad','siempre','Casco'+(h.terr==='dh'?' integral':'')+', guantes'+(h.terr==='suave'?'':' y rodilleras')+'. En montaña, cabeza y brazos son lo que más se lesiona.','—']);
  return {n:'Rodar',t:'Tus salidas · ~'+String(hrs).replace('.',',')+' h a la semana',sub:n+(n===1?' vez':' veces')+'/sem',ex,tags:['📈 Según tus horas']};
}
function histAdapt(k,days){ const h=histOf(k); if(!h) return days;
  if(k==='running'&&h.kmW>=5) return days.map(d=>d.n==='Trote'?runDay(h):d);
  if((k==='ruta'&&h.kmW>0)||(k==='mtb'&&h.hrs>0)) return days.concat(rideDay(k,h));
  return days; }
function adapt(k,days){
  days=histAdapt(k,days);
  const pr=S.prof[k]; if(!pr) return days;
  const g=pr.goals||[], volver=g.includes('volver'), soft=pr.lvl==='nuevo'||volver;
  return days.map(d=>{ if(!/^Día/.test(d.n)) return d;
    const ex=d.ex.map((e,i)=>{
      let x=e.slice();
      if(soft&&isJump(x[0])) x=['Equilibrio en un pie','3 × 30 s c/pierna','Antes de saltar, gana estabilidad. Los saltos llegan en el bloque 2.','45 s'];
      if(soft) x[1]=x[1].replace(/^[34] ×/,'2 ×');
      else if(pr.lvl==='mas1'&&i<2&&pr.prep!=='no') x[1]=x[1].replace(/^3 ×/,'4 ×'); // sin preparación física previa: sin series extra al inicio
      if(g.includes('rendir')&&!soft&&i===0) x[1]=x[1].replace(/^3 ×/,'4 ×');
      return x; });
    if(g.includes('prevenir')&&!ex.some(e=>/Equilibrio/.test(e[0]))) ex.push(['Equilibrio en un pie (prevención)','2 × 30 s c/pierna','Entrenar el equilibrio reduce esguinces de tobillo.','30 s']);
    return Object.assign({},d,{ex}); });
}
function goalTxt(pr){ return (pr.goals||[]).map(x=>GOAL[x]).join(' + '); }
function curDays(){ if(S.sport==='mix'){ if(!sports().length){ S.sport='gym'; S.view='gym'; } else return mixDays(); } const p=P[S.sport]; const base=p.modes? p.modes[S.mode] : p.days; return cycAdapt(sexAdapt(S.sport,adapt(S.sport,base))); }
/* ---------- Ajuste por sexo: misma base, rutina ajustada si eres mujer ---------- */
const isFem=()=>((S.user&&S.user.sex)||S.sexPrev||'h')==='m';
const SX_JUMP=['futbol','basquet','padel','tenis'];
const SX_ABD=['Abducción con banda','2 × 12 c/lado','Rodillas alineadas con los pies: cuida tu rodilla.','45 s'];
function srcOf(k){ const s=(P[k].src||[]).slice(); if(isFem()){ s.push('roberts','hunter'); if(SX_JUMP.includes(k)||k==='running') s.push('aclw'); } return s.filter((x,i)=>s.indexOf(x)===i&&D.sources[x]); }
function sexAdapt(k,days){
  if(!isFem()) return days;
  return days.map(d=>{ if(!/^Día/.test(d.n)) return d;
    const ex=d.ex.map(e=>{ const x=e.slice();
      if(!/plancha|bicho|equilibrio/i.test(x[0])) x[3]=String(x[3]).replace(/^90 s$/,'75 s').replace(/^60 s$/,'45 s');
      if(k==='gym'&&x[0]==='Puente de glúteo'&&/^3 ×/.test(x[1])&&S.mode==='gym'&&!d.ex.some(z=>z[0]==='Hip thrust')){ x[0]='Hip thrust'; x[2]='Espalda apoyada en el banco, aprieta 1 segundo arriba.'; }
      return x; });
    const has=re=>ex.some(e=>re.test(e[0]));
    if(k==='gym'){ if(/C$|Pierna/.test(d.t)&&!has(/abducción/i)&&(S.mode!=='casa'||(S.user&&(S.user.equip||[]).includes('band')))){ const ci=ex.findIndex(z=>/cardio/i.test(z[0])); ex.splice(ci<0?ex.length:ci,0,SX_ABD.slice()); } }
    else if(SX_JUMP.includes(k)){ if(!has(/aterrizaje/i)) ex.push(['Aterrizaje de salto controlado','3 × 5','Cae suave, con las rodillas apuntando a los pies y nunca hacia adentro.','45 s']); }
    else if(k==='running'&&!has(/abducción/i)) ex.push(SX_ABD.slice());
    return Object.assign({},d,{ex,fem:true}); });
}
/* ---------- Ajuste por ciclo menstrual (opcional, solo si marcaste "Mujer") ----------
   Se guarda SOLO en este teléfono (clave propia): no se sube a la cuenta, a Supabase ni lo ven los amigos.
   La evidencia muestra que el efecto de la fase del ciclo en el rendimiento es pequeño y cambia mucho de una
   mujer a otra (McNulty et al. 2020, Sports Med; Colenso-Semple et al. 2023). Por eso Newen NO cambia la rutina
   solo por la fase: la ajusta cuando ella marca que hoy se siente con molestias, y en cada fase da un consejo. */
const CY_KEY='newen.v3.ciclo';
function cyLoad(){ try{ return JSON.parse(localStorage.getItem(CY_KEY))||{}; }catch(e){ return {}; } }
function cySave(c){ try{ localStorage.setItem(CY_KEY,JSON.stringify(c)); }catch(e){} }
let CY=cyLoad();
function cyInfo(){
  if(!isFem()||!CY.on||!CY.ini) return null;
  const len=Math.min(40,Math.max(21,+CY.len||28)), per=Math.min(8,Math.max(2,+CY.per||5));
  const t0=new Date(CY.ini+'T12:00:00'), t1=new Date(hoyISO()+'T12:00:00'), diff=Math.round((t1-t0)/864e5);
  if(isNaN(diff)||diff<0) return null;
  const day=diff%len+1, ov=len-14, late=diff>=len;
  let f;
  if(day<=per) f={k:'men',ic:'🩸',n:'Menstruación',tip:'Si te sientes bien, entrena normal: no hay que bajar la intensidad por estar con la regla. Si tienes cólicos o cansancio, marca “Con molestias” y Newen alivia la sesión.'};
  else if(day<ov-1) f={k:'fol',ic:'🌱',n:'Fase folicular',tip:'Muchas mujeres se sienten con más energía estos días. Si es tu caso, es buen momento para intentar subir peso o reps.'};
  else if(day<=ov+1) f={k:'ovu',ic:'✨',n:'Ovulación (aprox.)',tip:'Calienta bien y cuida que las rodillas no se vayan hacia adentro al saltar o al bajar en sentadillas.'};
  else f={k:'lut',ic:'🌙',n:'Fase lútea',tip:day>len-5?'Antes de la regla puedes sentir más cansancio, hinchazón o calor. Toma agua; si te cuesta, marca “Con molestias”.':'Puedes sentir un poco más de calor al entrenar: toma agua y descansa bien entre series.'};
  return Object.assign(f,{day,len,late,mal:(CY.sym||{})[hoyISO()]==='mal'});
}
function cycAdapt(days){
  const c=cyInfo(); if(!c||!c.mal) return days;
  return days.map(d=>{ if(!/^Día/.test(d.n)) return d;
    const ex=d.ex.map(e=>{ const x=e.slice();
      if(/intervalos/i.test(x[0])) return ['Cardio suave: bici o caminata rápida','10–15 min','Ritmo en el que puedas conversar. Hoy no hace falta ir fuerte.','—'];
      const m=String(x[1]).match(/^(\d+)(\s*×.*)$/); if(m&&+m[1]>2) x[1]=(+m[1]-1)+m[2];
      return x; });
    return Object.assign({},d,{ex,cyc:true,tags:(d.tags||[]).concat('🌙 Sesión aliviada por molestias')}); });
}
function cycCard(d){
  if(!isFem()||!/^Día/.test(d.n)||CY.off) return '';
  const c=cyInfo();
  if(!c) return '<div class="cy-card"><div class="cy-top"><span class="cy-ic" aria-hidden="true">🌙</span><div><b>Ajuste por ciclo</b><small>Opcional. Adapta tu sesión los días que te sientes con molestias.</small></div></div><div class="cy-acts"><button type="button" class="btn btn-ghost" data-cy="set">Activar</button><button type="button" class="cy-link" data-cy="off">No me interesa</button></div></div>';
  return '<div class="cy-card'+(c.mal?' mal':'')+'"><div class="cy-top"><span class="cy-ic" aria-hidden="true">'+c.ic+'</span><div><b>Día '+c.day+' · '+c.n+'</b><small>'+(c.late?'Según tu ciclo promedio. Si ya te llegó, toca “Me llegó hoy”.':'Estimado según tu ciclo promedio.')+'</small></div><button type="button" class="cy-link" data-cy="set" aria-label="Editar ajuste por ciclo">Editar</button></div>'+
    '<p class="cy-tip">'+c.tip+'</p>'+
    '<div class="cy-q"><span>¿Cómo te sientes hoy?</span><div class="pills"><label class="pill"><input type="radio" name="cySym" value="bien"'+(c.mal?'':' checked')+'><span>Bien</span></label><label class="pill"><input type="radio" name="cySym" value="mal"'+(c.mal?' checked':'')+'><span>Con molestias</span></label></div></div>'+
    (c.mal?'<p class="cy-tip"><b>Sesión aliviada:</b> 1 serie menos por ejercicio y cardio suave. Usa un peso con el que te sobren 3 reps. Si el dolor es fuerte, descansar o caminar también está bien.</p>':'')+
    (c.day>3?'<button type="button" class="cy-link" data-cy="hoy">🩸 Me llegó hoy</button>':'')+'</div>';
}
function openCycSet(){
  const c=CY, lens={}; for(let i=21;i<=40;i++) lens[i]=i+' días';
  openSheet('<h3 id="nwTecTitle">🌙 Ajuste por ciclo</h3><p class="sim-sub">Newen estima en qué fase estás y te da un consejo para cada fase. Los días que marques <b>“Con molestias”</b>, la sesión se alivia.</p>'+
   '<label class="cy-f"><span>¿Qué día empezó tu última regla?</span><input type="date" id="cyIni" max="'+hoyISO()+'" value="'+(c.ini||'')+'"></label>'+
   '<label class="cy-f"><span>¿Cada cuántos días te llega, más o menos?</span><select id="cyLen">'+Object.entries(lens).map(([v,l])=>'<option value="'+v+'"'+(+v===(+c.len||28)?' selected':'')+'>'+l+'</option>').join('')+'</select></label>'+
   '<label class="cy-f"><span>¿Cuántos días te dura?</span><select id="cyPer">'+[2,3,4,5,6,7,8].map(v=>'<option value="'+v+'"'+(v===(+c.per||5)?' selected':'')+'>'+v+' días</option>').join('')+'</select></label>'+
   '<p class="sx-secret">🔒 <b>Esto se queda solo en este teléfono.</b> No se sube a tu cuenta y nadie más lo ve, ni tus amigos.</p>'+
   '<p class="cy-note">Es una guía, no un consejo médico. Los estudios muestran que el ciclo afecta distinto a cada mujer, por eso Newen se guía por cómo te sientes. Si tu regla es muy dolorosa o muy irregular, consulta con tu médico o matrona.</p>'+
   '<button type="button" class="btn btn-primary btn-block" data-cy="save" style="margin-top:14px">Guardar</button>'+
   (c.on?'<button type="button" class="btn btn-ghost btn-block" data-cy="del" style="margin-top:8px">Desactivar y borrar mis datos</button>':''));
}
document.addEventListener('click',e=>{ const b=e.target.closest('[data-cy]'); if(!b) return; const a=b.dataset.cy;
  if(a==='set'){ openCycSet(); return; }
  if(a==='off'){ CY.off=true; cySave(CY); renderDay(); toast('Listo. Puedes activarlo cuando quieras al editar tu perfil.'); return; }
  if(a==='hoy'){ CY.ini=hoyISO(); cySave(CY); renderDay(); toast('Anotado: día 1 de tu ciclo 🩸'); return; }
  if(a==='save'){ const ini=$('#cyIni').value; if(!ini){ toast('Elige la fecha de tu última regla'); return; }
    CY=Object.assign(CY,{on:true,off:false,ini,len:+$('#cyLen').value,per:+$('#cyPer').value}); cySave(CY); closeTec(); renderDay(); toast('Ajuste por ciclo activado ✓'); return; }
  if(a==='del'){ CY={off:true}; cySave(CY); closeTec(); renderDay(); toast('Datos del ciclo borrados'); return; }
});
document.addEventListener('change',e=>{ if(!e.target.matches('input[name="cySym"]')) return;
  CY.sym=CY.sym||{}; const k=hoyISO(); Object.keys(CY.sym).forEach(x=>{ if(x<k) delete CY.sym[x]; }); CY.sym[k]=e.target.value; cySave(CY); renderDay();
  toast(e.target.value==='mal'?'Sesión aliviada para hoy 🌙':'¡Vamos! Rutina normal 💪'); });
function sexChanged(v,quiet){
  if(S.user){ S.user.sex=v; pfSave(); } else S.sexPrev=v;
  renderDay(); if(typeof renderAmigos==='function') try{ renderAmigos(); }catch(_){}
  if(S.user&&!S.pfEdit) renderPerfil();
  if(!quiet) toast(v==='m'?'Rutina ajustada para mujer ✓':'Rutina ajustada para hombre ✓');
}
document.addEventListener('change',e=>{ if(e.target.matches('#profileForm input[name="sex"]')) sexChanged(e.target.value); });
/* ---------- Rutina de gym armada con TODO tu perfil ---------- */
// [nombre, consejo, dónde (g gym, d mancuernas, b banda, c sin equipo), molestias que evita, nivel mínimo (0 todos, 1 con algo de experiencia, 2 con experiencia)]
var LIB={
 squat:[['Sentadilla con barra','Pecho arriba; baja hasta donde mantengas la espalda neutra.','g',['rodilla','espalda'],2],
  ['Sentadilla goblet','Pecho arriba, baja como si te sentaras.','gd',['rodilla'],0],
  ['Prensa de piernas','No bloquees las rodillas arriba.','g',['rodilla'],0],
  ['Sentadilla con peso corporal','Baja controlado, rodillas alineadas con los pies.','c',['rodilla'],0],
  ['Sentadilla a un cajón alto','Baja solo hasta un cajón o una silla, en el rango que no duela.','gdc',[],0]],
 hinge:[['Peso muerto con barra','Barra pegada a las piernas, espalda recta.','g',['espalda'],2],
  ['Peso muerto rumano','Espalda recta, cadera atrás.','gd',['espalda'],0],
  ['Buenos días con banda','Cadera atrás, espalda recta.','b',['espalda'],0],
  ['Puente de glúteo','Aprieta 1 segundo arriba.','gdbc',[],0]],
 glute:[['Hip thrust','Espalda apoyada en el banco, aprieta 1 segundo arriba.','g',[],0],
  ['Puente de glúteo','Aprieta 1 segundo arriba.','gdbc',[],0],
  ['Puente de glúteo a una pierna','Cadera nivelada, sube empujando con el talón.','gdbc',[],0]],
 lunge:[['Zancadas','Rodilla alineada con el pie.','gdc',['rodilla'],0],
  ['Sentadilla búlgara','Pie de atrás en un banco o una silla.','gdc',['rodilla'],1],
  ['Subida al cajón (step-up)','Sube empujando con el talón de arriba.','gdc',['rodilla'],0],
  ['Puente de glúteo a una pierna','Cadera nivelada, sube empujando con el talón.','gdbc',[],0]],
 ham:[['Curl femoral en máquina','Baja lento, en 3 segundos.','g',[],0],
  ['Curl femoral con banda','Boca abajo, lleva el talón hacia el glúteo.','b',[],0],
  ['Peso muerto rumano','Espalda recta, cadera atrás.','gd',['espalda'],0],
  ['Puente de glúteo a una pierna','Cadera nivelada, sube empujando con el talón.','gdbc',[],0]],
 pushH:[['Press de banca con barra','Omóplatos juntos, baja la barra a la mitad del pecho.','g',['hombro','muneca'],2],
  ['Press de pecho con mancuernas','Codos a 45°, no abiertos.','gd',['hombro'],0],
  ['Press de pecho en máquina','Codos a 45°, espalda pegada al respaldo.','g',['hombro'],0],
  ['Press de pecho con banda','Banda por la espalda, empuja hacia adelante.','b',['hombro'],0],
  ['Flexiones inclinadas','Cuerpo en línea recta.','gc',['hombro','muneca'],0],
  ['Flexiones con rodillas apoyadas','Cuerpo en línea.','c',['hombro','muneca'],0]],
 pushV:[['Press de hombros sentado','Sin arquear la espalda.','gd',['hombro','espalda'],0],
  ['Press de hombros con banda','Empuja hacia arriba sin arquear la espalda.','b',['hombro'],0],
  ['Flexiones en pica','Cadera arriba; la cabeza baja entre las manos.','c',['hombro','muneca'],1]],
 pullV:[['Dominadas asistidas','Pecho hacia la barra, baja lento.','g',['hombro'],1],
  ['Jalón al pecho','Baja la barra al pecho, no a la nuca.','g',['hombro'],0],
  ['Jalón con banda','Banda arriba, lleva los codos hacia las costillas.','b',['hombro'],0],
  ['Remo con mochila','Codo hacia la cadera.','c',['espalda'],0]],
 pullH:[['Remo con mancuerna','Lleva el codo hacia la cadera.','gd',['espalda'],0],
  ['Remo en máquina','Pecho apoyado, hombros abajo.','g',[],0],
  ['Remo con barra','Torso inclinado, espalda recta.','g',['espalda'],2],
  ['Remo con banda','Codos pegados, junta los omóplatos.','b',[],0],
  ['Remo con mochila','Codo hacia la cadera.','c',['espalda'],0],
  ['Superman','Mira al suelo.','c',['espalda'],0]],
 rear:[['Face pull','Tira hacia la cara con los codos altos.','g',[],0],['Rotación externa con banda','Codo pegado al cuerpo.','gb',[],0]],
 lat:[['Elevaciones laterales','Sube hasta la altura del hombro.','gd',['hombro'],0],['Elevaciones laterales con banda','Sube hasta la altura del hombro.','b',['hombro'],0]],
 bi:[['Curl de bíceps con mancuernas','Codos quietos.','gd',['muneca'],0],['Curl con banda','Codos quietos.','b',['muneca'],0]],
 tri:[['Extensión de tríceps en polea','Codos pegados al cuerpo.','g',[],0],['Extensión de tríceps con banda','Codos pegados al cuerpo.','b',[],0],['Fondos en silla','Hombros lejos de las orejas.','c',['hombro','muneca'],0]],
 calf:[['Elevación de talones','Sube lento, baja lento.','gdbc',[],0]],
 core:[['Plancha','Glúteos apretados.','gdbc',['muneca'],0],['Bicho muerto','Espalda baja pegada al suelo.','gdbc',[],0]],
 core2:[['Plancha lateral','Cadera arriba.','gdbc',['muneca'],0],['Pallof press','Resiste el giro con los brazos estirados.','gb',[],0],['Perro de caza (bird-dog)','Brazo y pierna contraria, sin girar la cadera.','gdbc',[],0],['Bicho muerto','Espalda baja pegada al suelo.','gdbc',[],0]],
 core3:[['Rueda abdominal','Sin arquear la espalda baja.','g',['espalda','muneca'],2],['Elevación de piernas colgado','Sin balancearte.','g',['hombro'],1],['Bicho muerto','Espalda baja pegada al suelo.','gdbc',[],0]],
 safe:[['Rotación externa con banda','Codo pegado al cuerpo.','gb',[],0],['Pallof press','Resiste el giro con los brazos estirados.','gb',[],0],['Perro de caza (bird-dog)','Brazo y pierna contraria, sin girar la cadera.','gdbc',[],0],['Bicho muerto','Espalda baja pegada al suelo.','gdbc',[],0]]
};
var TPL={
 fA:['Cuerpo completo A',['squat','pushH','pullH','hinge','core','calf','bi']],
 fB:['Cuerpo completo B',['glute','pullV','pushV','lunge','core2','lat','tri']],
 fC:['Cuerpo completo C',['lunge','pullH','pushH','ham','core2','calf','rear']],
 uA:['Torso A',['pushH','pullH','pushV','pullV','lat','bi','tri']],
 lA:['Pierna A',['squat','hinge','lunge','calf','core','ham']],
 uB:['Torso B',['pullV','pushH','pullH','pushV','rear','tri','bi']],
 lB:['Pierna B',['hinge','glute','lunge','ham','core2','calf']],
 pu:['Empuje',['pushH','pushV','pushH','lat','tri','core']],
 pl:['Tirón',['pullV','pullH','rear','pullH','bi','core2']],
 lg:['Pierna',['squat','hinge','lunge','ham','calf','core3']]
};
var COMPOUND=['squat','hinge','glute','lunge','pushH','pushV','pullV','pullH'];
var PAIN_TXT={rodilla:'rodilla',espalda:'espalda baja',hombro:'hombro',muneca:'muñeca'};
function splitOf(n,g){ const si=g.exp==='si', pref=g.split;
  if(n<=1) return [['fA'],'Cuerpo completo'];
  if(n===2) return [['fA','fB'],'Cuerpo completo'];
  if(n===3){ if(si&&pref==='ppl') return [['pu','pl','lg'],'Empuje, tirón y pierna']; if(si&&pref==='tp') return [['uA','lA','fC'],'Torso, pierna y cuerpo completo']; return [['fA','fB','fC'],'Cuerpo completo']; }
  if(n===4) return [['uA','lA','uB','lB'],'Torso y pierna'];
  if(n===5) return si?(pref==='tp'?[['uA','lA','fC','uB','lB'],'Torso y pierna + cuerpo completo']:[['pu','pl','lg','uA','lB'],'Empuje, tirón y pierna + torso y pierna']):[['uA','lA','act','uB','lB'],'Torso y pierna + 1 día suave'];
  return si?[['pu','pl','lg','pu','pl','lg'],'Empuje, tirón y pierna (2 vueltas)']:[['uA','lA','act','uB','lB','act'],'Torso y pierna + 2 días suaves'];
}
function pickEx(slot,ctx,used,rot){
  const ok=x=>[...x[2]].some(c=>ctx.where.includes(c))&&!used.has(x[0]);
  const L=(LIB[slot]||[]).filter(x=>ok(x)&&!x[3].some(p=>ctx.pain.includes(p))&&x[4]<=ctx.lvl);
  let c=L.length?L[Math.min(rot,L.length-1)]:null;
  if(!c&&ctx.pain.length&&COMPOUND.includes(slot)){ const f=LIB.safe.find(ok); if(f){ c=f.slice(); c.fb=1; } }
  return c;
}
function fmtEx(c,slot,i,g,tired){
  const comp=COMPOUND.includes(slot), core=/^core/.test(slot)||(slot==='safe'&&!/rotación externa/i.test(c[0])), n=c[0];
  let sets=g.exp==='nunca'?2:3;
  if(comp&&i<2&&(g.goals.includes('gluteos')||g.goals.includes('gluteo'))&&g.exp!=='nunca'&&g.ptime>=45) sets=4;
  if(tired&&!(comp&&i<2)) sets=Math.max(2,sets-1);
  if(g.parq.length) sets=Math.min(sets,3);
  const uni=/zancada|búlgara|step-up|a una pierna/i.test(n)?' c/pierna':/remo con mancuerna|curl femoral con banda|pallof|perro de caza|plancha lateral|bicho/i.test(n)?' c/lado':'';
  let reps;
  if(core) reps=/^Plancha$/.test(n)?(g.exp==='nunca'?'20–30 s':'30–45 s'):/plancha lateral/i.test(n)?'20–30 s':/bicho|perro|pallof/i.test(n)?'8–10':'8–12';
  else if(comp) reps=(i===0&&g.exp==='si'&&(g.goals.includes('gluteos')||g.goals.includes('gluteo')))?'6–10':/zancada|búlgara|step-up/i.test(n)?'8–10':'8–12';
  else reps=/talones/i.test(n)||g.goals.includes('bajar')?'12–15':'10–15';
  const rest=core?'45 s':comp?((i===0&&g.exp==='si')?'2 min':'90 s'):'60 s';
  return [n,sets+' × '+reps+uni,c[1],rest];
}
function warmup(mode,g){ const casa=mode==='casa', band=!casa||g.equip.includes('band');
  const w=[[casa?'Marcha en el lugar o saltos suaves':'Caminata rápida o bici suave',casa?'3 min':'5 min','Hasta entrar en calor, sin cansarte.','—'],['Movilidad de cadera y tobillos','1 × 8 c/lado','Círculos amplios y controlados.','—'],['Círculos de hombros y brazos','1 × 10','Adelante y atrás.','—'],['Puente de glúteo','1 × 10','Activa los glúteos antes de las piernas.','—'],['Bicho muerto','1 × 8 c/lado','Espalda baja pegada al suelo.','—']];
  if(g.pain.includes('hombro')&&band) w.push(['Rotación externa con banda','1 × 12 c/lado','Liviano: prepara el hombro.','—']);
  if(g.pain.includes('espalda')) w.push(['Perro de caza (bird-dog)','1 × 6 c/lado','Activa el core sin cargar la espalda.','—']);
  w.push(['Serie liviana del primer ejercicio','1–2 × 8','Con la mitad del peso.','—']); return w; }
function buildGym(g){
  const n=Math.max(1,Math.min(6,g.freq)), sp=splitOf(n,g), tpl=sp[0], name=sp[1];
  const lvl0=g.exp==='nunca'?0:g.exp==='poco'?1:(g.expTime==='lt6'?1:2), lvl=g.parq.length?Math.min(lvl0,1):lvl0;
  const tired=g.sleep==='mal'||g.stress==='alto';
  const nEx=g.ptime<=30?4:g.ptime<=45?5:(g.exp==='nunca'?5:6);
  const tags=[]; if(g.pain.length) tags.push('🩹 Cuida tu '+g.pain.map(p=>PAIN_TXT[p]).join(' y ')); if(tired) tags.push('😴 Menos series: sueño o estrés');
  const cardio=g.ptime>=45&&(g.goals.includes('bajar')||g.goals.includes('energia'));
  const mk=mode=>{ const where=mode==='gym'?'gdbc':'c'+(g.equip.includes('db')?'d':'')+(g.equip.includes('band')?'b':''), seen={};
    const days=tpl.map((tk,di)=>{
      if(tk==='act') return {n:'Día '+(di+1),t:'Día activo suave',tags:['🌿 Suave, para recuperarte'],ex:[['Bici o caminata rápida','20–30 min','Ritmo en el que puedas conversar.','—'],['Perro de caza (bird-dog)','2 × 8 c/lado','Brazo y pierna contraria, sin girar la cadera.','45 s'],['Plancha lateral','2 × 20 s c/lado','Cadera arriba.','45 s'],['Movilidad de cadera y tobillos','1 × 8 c/lado','Círculos amplios y controlados.','—']]};
      const rot=seen[tk]=(seen[tk]===undefined?0:seen[tk]+1);
      let slots=TPL[tk][1].slice(); const legDay=/^l/.test(tk);
      if(g.goals.includes('tonificar')&&!legDay){ slots=slots.filter(s=>s!=='bi'&&s!=='tri'); slots.splice(Math.min(3,slots.length),0,'tri','bi'); }
      if(g.goals.includes('cintura')&&!slots.slice(0,nEx).includes('core2')) slots.splice(Math.min(nEx-1,slots.length),0,'core2');
      if(g.goals.includes('gluteo')&&(legDay||/^f/.test(tk))){ slots=slots.filter(s=>s!=='glute'); slots.splice(legDay?0:1,0,'glute'); }
      const used=new Set(), ex=[];
      for(const s of slots){ if(ex.length>=nEx) break; const c=pickEx(s,{where,pain:g.pain,lvl},used,rot); if(!c) continue; used.add(c[0]); ex.push(fmtEx(c,c.fb?'safe':s,ex.length,g,tired)); }
      if(g.age>=65) ex.push(['Equilibrio en un pie','2 × 30 s c/pierna','Cerca de una pared por si pierdes el equilibrio.','30 s']);
      if(cardio) ex.push(g.goals.includes('bajar')&&g.exp!=='nunca'?['Cardio en intervalos (bici o cinta)','8 × (30 s fuerte + 60 s suave)','Fuerte, pero que alcances a terminar todas.','—']:['Cardio suave: bici o caminata rápida','10 min','Ritmo en el que puedas conversar.','—']);
      return {n:'Día '+(di+1),t:TPL[tk][0],tags:tags.slice(),ex};
    });
    days.push({n:'Calentar',t:'Antes de cada sesión',ex:warmup(mode,g)}); return days; };
  const tTxt=g.ptime===60?'1 hora':g.ptime+' min', where=g.loc==='casa'?'en casa':g.loc==='ambos'?'en el gym o en casa':'en el gym';
  const why=['<b>Días:</b> '+n+(n===1?' día':' días')+' a la semana → '+name.toLowerCase()+'.'+(n>=5&&g.exp!=='si'?' Como estás empezando, '+(n===5?'1 día es suave':'2 días son suaves')+' para que te recuperes.':'')+(g.split==='weider'&&g.exp!=='nunca'?' Pediste un grupo muscular por día; lo cambiamos porque entrenar cada músculo 2 veces por semana da mejores resultados.':''),
    '<b>Tiempo:</b> '+tTxt+' → '+nEx+' ejercicios por sesión.',
    '<b>Experiencia:</b> '+({nunca:'empiezas con 2 series y ejercicios simples.',poco:'3 series y ejercicios conocidos.',si:lvl>=2?'3 a 4 series y ejercicios con barra.':'3 series; la barra llega cuando lleves más de 6 meses.'}[g.exp]||''),
    '<b>Dónde:</b> '+where+(g.loc!=='gym'?(g.equip.length?' con '+g.equip.map(x=>x==='db'?'mancuernas':'bandas').join(' y ')+'.':' sin equipo.'):'.')];
  const gl=[]; if(g.goals.includes('gluteos')) gl.push(g.exp!=='nunca'&&g.ptime>=45?'más series en los primeros ejercicios para ganar músculo':'subes de peso cada vez que completas el rango, para ganar músculo'); if(g.goals.includes('bajar')) gl.push('repeticiones un poco más altas'+(cardio?' y cardio al final':'')); if(g.goals.includes('energia')&&cardio&&!g.goals.includes('bajar')) gl.push('cardio suave al final'); if(g.goals.includes('gluteo')) gl.push('hip thrust o puente de glúteo al inicio de tus días de pierna'); if(g.goals.includes('cintura')) gl.push('un ejercicio de core extra'); if(g.goals.includes('tonificar')) gl.push('bíceps y tríceps antes en la sesión');
  if(gl.length) why.push('<b>Objetivos:</b> '+gl.join(', ')+'.');
  if(g.pain.length) why.push('<b>Molestias:</b> cambiamos los ejercicios que cargan tu '+g.pain.map(p=>PAIN_TXT[p]).join(' y ')+'.');
  if(tired) why.push('<b>Sueño y estrés:</b> una serie menos en los ejercicios secundarios.');
  if(g.lifts) why.push('<b>Tus pesos:</b> te sugerimos con cuántos kilos partir.');
  if(g.sex==='m') why.push('<b>Sexo:</b> descansos y trabajo de cadera y rodilla ajustados.');
  if(g.age>=65) why.push('<b>Edad:</b> sumamos equilibrio, como recomienda la OMS desde los 65 años.');
  if(g.parq.length) why.push('<b>Salud:</b> sin barra pesada y máximo 3 series. Consulta con tu médico.');
  return {modes:{gym:mk('gym'),casa:mk('casa')},n,name,info:name+' · '+n+(n===1?' día':' días')+' por semana · '+tTxt+' · '+where+'.',why,focus:[name]};
}
var GYM={sig:null};
function gymUser(){ const u=S.user||{}; return {has:!!S.user,sex:u.sex||S.sexPrev||'h',exp:(S.pro&&u.hist&&(u.hist.sp||[]).length&&!u.hist.sp.includes('gym'))?'nunca':(S.exp||u.exp||'nunca'),expTime:u.expTime||'lt6',split:u.split||'otro',freq:(u.sched&&u.sched.length)||u.freq||3,ptime:u.ptime||60,loc:u.loc||'gym',equip:u.equip||[],goals:u.goals||[],pain:u.pain||[],sleep:u.sleep||'bien',stress:u.stress||'bajo',parq:u.parq||[],age:u.age||30,lifts:!!(u.lifts&&Object.keys(u.lifts).length)}; }
function ensureGym(){ const g=gymUser(), own=rutActiva(), sig=JSON.stringify(g)+'|'+(own?JSON.stringify(rutLeer()):''); if(GYM.sig===sig) return GYM;
  const locChanged=!GYM.g||GYM.g.loc!==g.loc;
  GYM=buildGym(g); GYM.sig=sig; GYM.g=g;
  if(own){ ['gym','casa'].forEach(m=>{ GYM.modes[m]=rutDias(GYM.modes[m].find(d=>d.n==='Calentar')); }); const n=GYM.modes.gym.length-1; GYM.name='Tu rutina'; GYM.focus=['Tu rutina'];
    GYM.info='📝 Tu rutina · '+n+(n===1?' día':' días')+' · la armaste tú <button type="button" class="nw-link" style="margin:0;padding:0" data-rutedit>✏️ Editar</button>'; GYM.why=['<b>Tu rutina:</b> la escribiste tú, así que Newen no cambia tus ejercicios. Igual anotas tus series, te sugerimos cuándo subir peso y sumas XP.']; }
  P.gym.focus=GYM.focus;
  if(g.has&&locChanged&&g.loc!=='ambos'){ S.mode=g.loc==='casa'?'casa':'gym'; $$('.mode-btn').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===S.mode))); }
  return GYM; }
Object.defineProperty(P.gym,'modes',{configurable:true,enumerable:true,get(){ return ensureGym().modes; }});
/* Peso para partir, a partir de los pesos que anotaste (los que mueves 8 a 10 veces) */
var START_W={'Sentadilla con barra':['lSq',1],'Sentadilla goblet':['lSq',.35],'Sentadilla a un cajón alto':['lSq',.3],'Prensa de piernas':['lSq',1.5],'Press de banca con barra':['lBp',1],'Press de pecho con mancuernas':['lBp',.4],'Press de pecho en máquina':['lBp',.8],'Remo con barra':['lRow',1],'Remo con mancuerna':['lRow',.45],'Remo en máquina':['lRow',.8],'Peso muerto con barra':['lDl',1],'Peso muerto rumano':['lDl',.6],'Hip thrust':['lDl',.8],'Press de hombros sentado':['lOhp',1],'Elevaciones laterales':['lOhp',.4]};
function startW(n,r){ const m=START_W[n], L=S.user&&S.user.lifts; if(!m||!L||!L[m[0]]) return null; let x=L[m[0]]*m[1]; if(r.max>=15) x*=.85; else if(r.max<=10) x*=1.05; const inc=incOf(n); return Math.max(inc,Math.round(x/inc)*inc); }

function sports(){ return S.mine.filter(k=>k!=='gym'); }
/* Con Pro se puede sacar el gym y quedarse solo con los deportes (siempre queda al menos 1) */
function hasGym(){ return S.mine.includes('gym'); }
function homeK(){ return S.mine[0]||'gym'; }
function setSport(k){ chooseSport(k); }
function chooseSport(k){
  if(locked(k)){ openWarm(k); return; }
  if(k==='gym'&&!hasGym()){ S.mine.unshift('gym'); S.plan=null; toast('Volviste a agregar el gym ✓'); }
  if(k==='gym'||S.mine.includes(k)){ S.view=k; S.sport=k; S.day=0; if(S.sec!=='rutina') go('rutina'); renderMine(); renderSports(); renderDay(); return; }
  if(sports().length>=2){ openFull(k); return; }
  openProf(k,true);
}
function openSheet(html){ const sh=$('#nwTecSheet'); sh.classList.remove('adm-wide'); S.tec.ex=null; $('#nwTecBody').innerHTML=html; sh.hidden=false; requestAnimationFrame(()=>sh.classList.add('on')); }
function radios(name,opts,val){ return '<div class="pills">'+Object.entries(opts).map(([v,l])=>'<label class="pill"><input type="radio" name="'+name+'" value="'+v+'"'+(String(v)===String(val)?' checked':'')+'><span>'+l+'</span></label>').join('')+'</div>'; }
function openProf(k,isNew){
  const p=P[k], h=histOf(k), pr=S.prof[k]||(h?{lvl:h.lvl||'menos1',days:Math.min(4,Math.max(1,+h.days||2)),goals:h.comp==='comp'?['rendir','prevenir']:['prevenir'],prep:h.prep}:{lvl:'nuevo',days:2,goals:['prevenir']});
  openSheet('<h3 class="sim-h" id="nwTecTitle">'+p.icon+' Tu perfil de '+p.name+'</h3><p class="sim-sub">'+(h&&!S.prof[k]?'Lo llenamos con lo que contaste en tu perfil. Revísalo y listo.':'3 preguntas para ajustar tu rutina. Puedes cambiarlas cuando quieras.')+'</p>'+
   '<form id="nwProfForm" class="nw-pf"><fieldset class="field-group"><legend>¿Hace cuánto practicas '+p.name.toLowerCase()+'?</legend>'+radios('pfLvl',LVL,pr.lvl)+'</fieldset>'+
   '<fieldset class="field-group"><legend>¿Cuántos días a la semana '+(PLAY[k]?PLAY[k].toLowerCase():'juegas')+'?</legend>'+radios('pfDays',{1:'1',2:'2',3:'3',4:'4'},pr.days)+'</fieldset>'+
   '<fieldset class="field-group"><legend>¿Qué buscas? <small class="nw-hint">Puedes marcar varias</small></legend><div class="pills">'+Object.entries(GOAL).map(([v,l])=>'<label class="pill"><input type="checkbox" name="pfGoal" value="'+v+'"'+((pr.goals||[]).includes(v)?' checked':'')+'><span>'+l+'</span></label>').join('')+'</div><p class="nw-goalnote" id="nwGoalNote" aria-live="polite"></p></fieldset>'+
   (sp7(k)?'<p class="nw-note nw-7note">⏳ '+p.name+' es parte de la Beta Pro: lo tienes gratis solo durante diciembre. Después se necesita Newen Pro.</p>':'')+'<button type="submit" class="btn btn-primary btn-block" style="margin-top:18px">'+(isNew?'Agregar '+p.name:'Guardar cambios')+'</button>'+
   (isNew?'':'<button type="button" class="btn btn-ghost btn-block" style="margin-top:10px" id="nwRemove">Quitar '+p.name+' de mis deportes</button>')+'</form>');
  const gn=()=>{ const v=$$('#nwProfForm input[name=pfGoal]:checked').map(x=>x.value); const n=$('#nwGoalNote');
    n.textContent=!v.length?'Marca al menos una opción.':v.includes('volver')&&v.includes('rendir')?'Primero te ayudamos a volver con menos carga. Al terminar el bloque se activa Rendir más.':v.length>1?'Tu rutina combina: '+v.map(x=>GOAL[x].toLowerCase()).join(' + ')+'.':''; n.classList.toggle('err',!v.length); return v; };
  $('#nwProfForm').addEventListener('change',gn); gn();
  $('#nwProfForm').onsubmit=ev=>{ ev.preventDefault(); const f=ev.target; const goals=gn(); if(!goals.length) return;
    S.prof[k]={lvl:f.pfLvl.value,days:+f.pfDays.value,goals}; if(pr.prep) S.prof[k].prep=pr.prep;
    if(!S.mine.includes(k)) S.mine.push(k);
    S.view=k; S.sport=k; S.day=0; if(sports().length>1){ const c=comboPref(); S.view=c; S.sport=c==='mix'?'mix':k; } S.plan=null; closeTec(); if(S.sec!=='rutina') go('rutina'); renderMine(); renderSports(); renderDay(); };
  const rm=$('#nwRemove'); if(rm) rm.onclick=()=>{ S.mine=S.mine.filter(x=>x!==k); delete S.prof[k]; S.view='gym'; S.sport='gym'; S.day=0; S.plan=null; closeTec(); renderMine(); renderSports(); renderDay(); };
}
function openFull(k){
  const [a,b]=sports();
  openSheet('<h3 class="sim-h" id="nwTecTitle">Ya tienes 2 deportes</h3><p class="sim-sub">Para agregar '+P[k].name+', cambia uno de tus deportes. Tu avance en el deporte que quites se guarda por si vuelves.</p>'+
   [a,b].map(x=>'<button type="button" class="btn btn-ghost btn-block" style="margin-top:10px" data-nwswap="'+x+'">Cambiar '+P[x].icon+' '+P[x].name+' por '+P[k].icon+' '+P[k].name+'</button>').join(''));
  $$('[data-nwswap]').forEach(btn=>btn.onclick=()=>{ S.mine=S.mine.filter(x=>x!==btn.dataset.nwswap); openProf(k,true); });
}
function renderMine(){
  const m=$('#nwMine'); if(!m) return;
  const tabs=S.mine.map(k=>'<button type="button" role="tab" aria-selected="'+(S.view===k)+'" data-nwview="'+k+'">'+P[k].icon+' '+P[k].name+(sp7(k)?' ⏳':'')+'</button>');
  if(S.mine.length>1){ tabs.unshift('<button type="button" role="tab" aria-selected="'+(S.view==='mix')+'" data-nwview="mix">🔀 Un poco de todo cada día</button>','<button type="button" role="tab" aria-selected="'+(S.view==='week')+'" data-nwview="week">📅 Repartido en la semana</button>'); }
  else tabs.push('<button type="button" role="tab" aria-selected="'+(S.view==='week')+'" data-nwview="week">📅 Mi semana</button>');
  if(S.depOk) try{ const nv=JSON.stringify({mine:S.mine,prof:S.prof,weekMode:S.weekMode,plan:S.plan}); if(localStorage.getItem('newen.v3.deportes')!==nv){ localStorage.setItem('newen.v3.deportes',nv); try{ Sync.luego(); }catch(_){} } }catch(e){}
  m.innerHTML=(S.mine.length>1?'<p class="nw-combo-h">¿Cómo quieres entrenar tus deportes?</p>':'')+tabs.join('');
  const n=$('#nwMineNote'); if(n) n.textContent=S.pro?(!sports().length&&!S.allSp&&hasGym()?'Toca «Mostrar más deportes» para sumar hasta 2 deportes a tu semana.':sports().length&&!S.allSp?'Tus deportes elegidos ('+sports().length+' de 2). Toca uno para quitarlo.':sports().length<2?'Toca un deporte para agregarlo ('+sports().length+' de 2)'+(sports().length?' o uno elegido para quitarlo.':'.'):'Tienes 2 deportes. Toca otro para cambiarlo o uno elegido para quitarlo.')+(!hasGym()?' Sacaste el gym: tus días de fuerza salen de tus deportes. Toca 🏋️ Gym para volver a agregarlo.':sports().length?' Toca 🏋️ Gym si quieres sacarlo y quedarte solo con tus deportes.':'')+(betaPro().on?' ⏳ Los deportes son parte de la Beta Pro: solo durante diciembre.':''):'Toca un deporte para ver una vista previa de su calentamiento. Con Newen Pro eliges hasta 2 deportes y Newen combina sus rutinas.';
}
function weekPlan(){
  const sp=sports(), W=WD.map(n=>({n,items:[]})), pref=[[5,1,3,6],[6,2,4,0]], play=new Set();
  sp.forEach((k,i)=>{ let c=0; for(const d of pref[i].concat([0,1,2,3,4,5,6])){ if(c>=S.prof[k].days) break; if(play.has(d)) continue; W[d].items.push({t:'play',k}); play.add(d); c++; } });
  let sess=[];
  const str=k=>(P[k].modes?P[k].modes[S.mode]:P[k].days).map((d,i)=>/^Día/.test(d.n)?i:-1).filter(i=>i>=0);
  if(!sp.length) sess=str('gym').map(i=>['gym',i]);
  else { const per=sp.map(str); for(let r=0;r<3;r++) per.forEach((arr,i)=>{ if(arr[r]!==undefined) sess.push([sp[i],arr[r]]); }); }
  const own=!sp.length&&S.user&&S.user.sched&&S.user.sched.length;
  if(own){ const sch=S.user.sched.slice().sort((a,b)=>a-b); sess.forEach((s,i)=>{ if(i<sch.length) W[sch[i]].items.push({t:'str',k:s[0],i:s[1],warn:false}); }); return {W,capped:false,cap:sess.length,total:sess.length}; }
  const cap=S.exp==='si'?4:3, capped=sess.length>cap; sess=sess.slice(0,cap);
  const order=[0,2,4,1,3,6,5];
  const score=d=>(play.has(d)?4:0)+(play.has((d+1)%7)?2:0)+(W[(d+6)%7].items.some(x=>x.t==='str')?1:0);
  sess.forEach(s=>{ const c=order.filter(d=>!W[d].items.some(x=>x.t==='str')).sort((a,b)=>score(a)-score(b)||order.indexOf(a)-order.indexOf(b)); const d=c[0]; W[d].items.push({t:'str',k:s[0],i:s[1],warn:play.has((d+1)%7)}); });
  return {W,capped,cap,total:sess.length+play.size};
}
function renderWeek(p){
  const {W,capped,cap,total}=weekPlan(), sp=sports();
  const sw='<div class="nw-plan nw-wm" role="group" aria-label="Cómo armar tu semana"><button type="button" data-nwwm="auto" aria-pressed="'+(S.weekMode==='auto')+'">✨ Newen la arma</button><button type="button" data-nwwm="manual" aria-pressed="'+(S.weekMode==='manual')+'">✋ Elijo mis días</button></div>';
  const title=sp.length?sp.map(k=>P[k].icon+' '+P[k].name).join(' + '):'🏋️ Gym';
  const rows=W.map((d,di)=>{ const it=d.items.length?d.items.map(x=>{ const pg=P[x.k];
      if(x.t==='play'){ const warm=(pg.days||[]).some(z=>z.n==='Calentar'); return '<div class="nw-wk-it play">'+pg.icon+' <b>'+(PLAY[x.k]||'Jugar '+pg.name.toLowerCase())+'</b>'+(warm?'<small>Haz el calentamiento antes</small>':'')+'</div>'; }
      const day=(pg.modes?pg.modes[S.mode]:pg.days)[x.i];
      return '<button type="button" class="nw-wk-it str" data-nwgo="'+x.k+'|'+x.i+'">🏋️ <b>Fuerza '+pg.name+' · '+day.n+'</b><small>'+day.t+(x.warn?' · ⚠️ liviano: mañana juegas':'')+'</small></button>'; }).join('')
    :'<div class="nw-wk-it rest">😴 Descanso</div>';
    return '<li class="nw-wk-day"><span class="nw-wk-n">'+d.n+'</span><div class="nw-wk-items">'+it+'</div></li>'; }).join('');
  p.classList.remove('complete');
  p.innerHTML='<div class="day-head"><p class="day-num">📅 '+(sp.length?'Semana combinada':'Mi semana')+'</p><h3>'+title+'</h3><p class="nw-txt">'+(S.weekMode==='manual'?'Elige qué haces cada día y Newen te recomienda la rutina de ese día.':'Newen reparte la fuerza de tus deportes para que no se crucen con los días que juegas, y evita piernas pesadas el día antes.')+'</p><div class="meta">'+(S.weekMode==='manual'?'':'<span class="chip">'+total+' sesiones</span><span class="chip">Máx. '+cap+' días de fuerza</span>')+'</div></div>'+
   sw+(S.weekMode==='manual'?renderManual(p):'<ol class="nw-wk">'+rows+'</ol>'+(W.every(x=>x.items.length)?'<p class="nw-wk-warn">No te queda ningún día de descanso. Te recomendamos bajar 1 día de juego en el perfil de alguno de tus deportes.</p>':'')+(capped?'<p class="nw-wk-warn">Juntaste más días de fuerza de los recomendados. Dejamos '+cap+' para que tu cuerpo alcance a recuperarse.</p>':'')+
   '')+'<div class="day-foot"><span>Toca una recomendación para ver los ejercicios.</span></div>';
}
/* ---------- Pro: elegir los días de la semana (1 a 6) ---------- */
const ACT_NAME=k=>k==='rest'?'😴 Descanso':k==='gym'?(hasGym()?'🏋️ Gym':'💪 Fuerza de tus deportes'):P[k].icon+' '+P[k].name;
const PATTERN={1:[2],2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,4,5],6:[0,1,2,3,4,5]};
const NMSG={
 1:'Con 1 día haz una sesión de cuerpo completo: ya suma. Si puedes, agrega un segundo día: la OMS recomienda fuerza al menos 2 días por semana.',
 2:'Con 2 días, cuerpo completo en ambos y al menos 1 día de descanso entre ellos. Así cada músculo trabaja 2 veces por semana, que da mejores resultados que 1 (Schoenfeld 2016).',
 3:'3 días es el punto ideal para empezar (ACSM): cuerpo completo en días alternados.',
 4:'Con 4 días, alterna fuerza y deporte. Si ya entrenas, divide el gym en tren superior e inferior.',
 5:'Con 5 días, intercala días suaves entre los exigentes para recuperarte.',
 6:'6 días es mucho para empezar: al menos 2 deberían ser suaves y tu día de descanso no se toca.'};
function strengthOf(k){ return (P[k].modes?P[k].modes[S.mode]:P[k].days).map((d,i)=>/^Día/.test(d.n)?i:-1).filter(i=>i>=0); }
function initPlan(){ const {W}=weekPlan(); S.plan=W.map(d=>{ const pl=d.items.find(x=>x.t==='play'); return pl?pl.k:d.items.some(x=>x.t==='str')?'gym':'rest'; }); fixSeven(); }
function fixSeven(){ if(S.plan.every(k=>k!=='rest')) S.plan[6]='rest'; }
function suggest(n){
  const sp=sports(), days=PATTERN[n];
  let g = !sp.length ? n : n===1 ? 1 : n===2 ? (sp.length>=2?0:1) : n===3 ? Math.max(1,3-sp.length) : n<=5 ? 2 : 3;
  const acts=[]; let si=0;
  for(let i=0;i<n;i++){ const wantGym = g>0 && (i%2===0 || n-i<=g); if(wantGym){acts.push('gym');g--;} else {acts.push(sp.length?sp[si++%sp.length]:'gym');} }
  S.plan=Array(7).fill('rest'); days.forEach((d,i)=>S.plan[d]=acts[i]);
}
function manualPlan(){
  const sp=sports(), plan=S.plan, n=plan.filter(k=>k!=='rest').length;
  const gymIdx=plan.map((k,i)=>k==='gym'?i:-1).filter(i=>i>=0), gN=gymIdx.length;
  const heavyCap=S.exp==='si'?5:3, split=S.exp==='si'&&gN>=4&&hasGym();
  const pool=[]; const per=(sp.length?sp:['gym']).map(k=>strengthOf(k).map(i=>[k,i]));
  for(let r=0;r<3;r++) per.forEach(a=>{ if(a[r]) pool.push(a[r]); });
  if(sp.length&&hasGym()) strengthOf('gym').forEach(i=>pool.push(['gym',i]));
  const gymW=Math.max(0,2-gN); let addOn=gymW;
  let gi=0;
  const rec=plan.map((k,d)=>{
    const next=plan[(d+1)%7], prev=plan[(d+6)%7], nextIsSport=next!=='rest'&&next!=='gym';
    if(k==='rest') return {k,txt:'Descanso. Si quieres moverte: caminata suave o movilidad.'};
    if(k==='gym'){
      const order=gymIdx.indexOf(d);
      if(split){ const lower=order%2===0; return {k,go:'gym|'+(lower?0:1),txt:'Fuerza tren '+(lower?'inferior: sentadilla, peso muerto rumano, zancadas y core':'superior: press, remo, hombros y core'),warn:nextIsSport&&lower?'Mañana '+P[next].name.toLowerCase()+': baja el peso de piernas.':''}; }
      if(order>=heavyCap) return {k,txt:'Día activo: 20 a 30 min de bicicleta o caminata rápida, más core y movilidad. Sin pesas pesadas.',warn:''};
      const s=pool[gi%pool.length]; gi++; const day=(P[s[0]].modes?P[s[0]].modes[S.mode]:P[s[0]].days)[s[1]];
      let warn=nextIsSport?'Hazla liviana: mañana '+P[next].name.toLowerCase()+'.':'';
      if(prev==='gym'&&!warn) warn='Ayer también hiciste fuerza: hoy usa menos peso.';
      return {k,go:s[0]+'|'+s[1],txt:(n===1?'Sesión completa · ':'')+'Fuerza '+P[s[0]].name+' · '+day.n+' ('+day.t+')',warn}; }
    const pg=P[k], warm=(pg.days||[]).find(z=>z.n==='Calentar'||z.n==='Trote');
    let txt=(PLAY[k]||'Jugar '+pg.name.toLowerCase())+(warm&&warm.n==='Calentar'?' · antes: '+warm.t.replace(' (antes de jugar)','').replace('Antes de jugar','calentamiento'):'');
    if(k==='running') txt='Trote + caminata ('+pg.days[0].t.toLowerCase()+')';
    let warn='', extra='';
    if(prev===k) warn=k==='running'?'Segundo día seguido de trote: hazlo suave y más corto.':'Segundo día seguido: baja la intensidad.';
    if(addOn>0&&next!==k){ extra='+ 15 min de fuerza exprés después: sentadilla, flexiones y plancha (3 vueltas).'; addOn--; }
    return {k,txt,warn,extra,go:warm?k+'|'+pg.days.indexOf(warm):''};
  });
  const tips=[];
  const gy=hasGym()?'gym':'fuerza';
  if(gN<2&&addOn<gymW) tips.push('Tienes '+(gN?'1 día':'ningún día')+' de '+gy+': agregamos fuerza exprés a tus días de deporte para llegar a 2 días de fuerza (OMS).');
  else if(gN<2) tips.push('La OMS recomienda fuerza al menos 2 días por semana: te sugerimos agregar un día de '+gy+'.');
  if(gN===2&&Math.abs(gymIdx[1]-gymIdx[0])===1) tips.push('Tus 2 días de '+gy+' están seguidos. Sepáralos con al menos 1 día para recuperarte mejor.');
  if(gN>heavyCap&&!split) tips.push('Más de '+heavyCap+' días de '+gy+' es mucho para empezar: los días extra quedan como días activos suaves.');
  sp.forEach(k=>{ if(!plan.includes(k)) tips.push('No elegiste ningún día de '+P[k].name+'.'); });
  return {rec,tips,n};
}
function renderManual(p){
  if(!S.plan) initPlan();
  const opts=['rest','gym'].concat(sports());
  const {rec,tips,n}=manualPlan();
  const chips='<div class="nw-nd"><p class="nw-nd-q">¿Cuántos días quieres entrenar?</p><div class="nw-nd-row" role="group" aria-label="Días por semana">'+[1,2,3,4,5,6].map(i=>'<button type="button" data-nwn="'+i+'" aria-pressed="'+(n===i)+'">'+i+'</button>').join('')+'</div><p class="nw-nd-msg">'+(NMSG[n]||'')+'</p></div>';
  const rows=S.plan.map((k,d)=>{ const r=rec[d], cls=k==='rest'?'rest':k==='gym'?'str':'play';
    const inner='<small style="color:var(--ink);font-size:.86rem;margin:0">'+r.txt+'</small>'+(r.extra?'<small style="color:var(--accent-ink)">'+r.extra+'</small>':'')+(r.warn?'<small>⚠️ '+r.warn+'</small>':'');
    return '<li class="nw-wk-day"><span class="nw-wk-n">'+WD[d]+'</span><div class="nw-wk-items"><label class="nw-sel"><span class="sr-only">Actividad del '+WD[d]+'</span><select data-nwday="'+d+'">'+opts.map(o=>'<option value="'+o+'"'+(o===k?' selected':'')+'>'+ACT_NAME(o)+'</option>').join('')+'</select></label>'+
      (r.go?'<button type="button" class="nw-wk-it '+cls+'" data-nwgo="'+r.go+'">'+inner+'</button>':'<div class="nw-wk-it '+cls+'">'+inner+'</div>')+'</div></li>'; }).join('');
  return chips+'<p class="nw-wk-err" id="nwWkErr" aria-live="polite">'+(S.wkErr||'')+'</p><ol class="nw-wk">'+rows+'</ol>'+tips.map(t=>'<p class="nw-wk-warn">'+t+'</p>').join('');
}
document.addEventListener('change',e=>{ const s=e.target.closest('[data-nwday]'); if(!s) return; const d=+s.dataset.nwday, prev=S.plan[d]; S.plan[d]=s.value; S.wkErr='';
  if(S.plan.every(k=>k!=='rest')){ S.plan[d]=prev; S.wkErr='Puedes entrenar hasta 6 días: deja al menos 1 día de descanso.'; }
  renderDay(); });
document.addEventListener('click',e=>{
  const m=e.target.closest('[data-nwwm]'); if(m){ S.weekMode=m.dataset.nwwm; if(S.weekMode==='manual'&&!S.plan) initPlan(); S.wkErr=''; renderDay(); return; }
  const nb=e.target.closest('[data-nwn]'); if(nb){ suggest(+nb.dataset.nwn); S.wkErr=''; renderDay(); }
});

function renderTabs(){
  const tabs=$('.tabs[role="tablist"]'); if(!tabs) return;
  if(S.view==='week'){ tabs.hidden=true; return; } tabs.hidden=false;
  const ds=curDays(); const many=ds.length>5; tabs.classList.toggle('many',many); tabs.style.gridTemplateColumns='repeat('+(many?Math.ceil(ds.length/2):ds.length)+',1fr)'; const schT=((S.sport==='gym'||S.sport==='mix')&&S.user&&S.user.sched&&S.user.sched.length)?S.user.sched.slice().sort((a,b)=>a-b).map(i=>WD[i]):['Lun','Mié','Vie']; tabs.innerHTML=ds.map((d,i)=>'<button type="button" class="tab" role="tab" data-day="'+i+'" aria-selected="'+(S.day===i)+'">'+d.n+'<small>'+(d.sub?d.sub:d.n==='Calentar'?(P[S.sport].modes?'antes de entrenar':'antes de jugar'):d.n==='Trote'?'3 veces/sem':(schT[(+d.n.replace(/\D/g,''))-1]||''))+'</small></button>').join('');
}
function renderDay(){
  renderTabs();
  const p=$('#dayPanel'); if(!p) return;
  const pick=$('#nwProg'), hayMas=D.order.some(k=>!S.mine.includes(k)), fold=hayMas&&!S.allSp; if(pick) pick.innerHTML=D.order.filter(k=>!fold||S.mine.includes(k)).map(k=>{const on=S.mine.includes(k); return '<button type="button" class="nw-sport'+(on?' mine':'')+'" data-nwprog="'+k+'" aria-pressed="'+on+'"><i aria-hidden="true">'+P[k].icon+'</i>'+P[k].name+(k==='gym'?(!on?'<small>+ Agregar</small>':S.pro&&sports().length?'<small>✓ Elegido</small>':'<small>Base</small>'):on?'<small>✓ Elegido</small>':S.pro?'<small>+ Agregar</small>':'<small>🔥 Calentar</small>')+sp7(k)+'</button>';}).join('')+(hayMas?'<button type="button" class="nw-moresp" data-nwallsp aria-expanded="'+!!S.allSp+'">'+(S.allSp?'Ocultar deportes ▴':'Mostrar más deportes ▾')+'</button>':'');
  const ms=$('.mode-switch'), h=$('#h-rutina');
  if(S.view==='week'){ if(ms) ms.hidden=true; if(h) h.textContent='Tu semana'; renderWeek(p); return; }
  const ds=curDays(); if(S.day>=ds.length) S.day=0; const d=ds[S.day], pg=P[S.sport], pr=S.prof[S.sport];
  if(ms) ms.hidden=!pg.modes||!!(S.user&&S.user.loc&&S.user.loc!=='ambos'); if(h) h.textContent=pg.modes?(n=>'Tu rutina de '+n+(n===1?' día':' días'))(ds.filter(x=>/^Día/.test(x.n)).length):'Tu programa de '+pg.name;
  const tecCls=S.pro?'nw-tec ok':'nw-tec';
  const prof=pr?'<button type="button" class="chip nw-srcbtn" data-nwprof="'+S.sport+'">👤 '+LVL[pr.lvl]+' · '+pr.days+' días · '+goalTxt(pr)+' ✏️</button>':'';
  p.innerHTML='<div class="day-head"><p class="day-num">'+pg.icon+' '+pg.name+' · '+d.n+'</p><h3>'+d.t+'</h3><p class="nw-txt">'+info(S.sport)+'</p><div class="meta">'+prof+(d.fem?'<span class="chip">♀ Ajustada para mujer</span>':'')+(d.tags||[]).map(t=>'<span class="chip">'+t+'</span>').join('')+(pg.focus||[]).map(f=>'<span class="chip">🎯 '+f+'</span>').join('')+'<span class="chip">'+d.ex.length+' ejercicios</span>'+(/^Día/.test(d.n)?'<button type="button" class="chip nw-srcbtn" data-iaadj>✨ Ajustar con IA'+(!IA_LISTA?' · Pronto':S.pro?'':' · Pro')+'</button>':'')+(d.adj?'<button type="button" class="chip nw-srcbtn" data-adjoff>↩ Rutina original</button>':'')+'</div></div>'+cycCard(d)+
   '<ol class="ex-list">'+d.ex.map((e,i)=>{const k=S.sport+S.mode+S.day+'-'+i, done=!!S.done[k];
    return '<li class="ex'+(done?' done':'')+'"><button type="button" class="ex-btn" data-ex="'+i+'" aria-pressed="'+done+'" aria-label="Marcar '+e[0]+'"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><button type="button" class="ex-fig" data-nwhow="'+i+'" aria-label="Ver cómo se hace '+e[0]+'">'+figSVG(pat(e[0]),e[0],false,nwHomeNoW())+'</button><div class="ex-body"><p class="ex-name">'+e[0]+'</p><p class="ex-tip">'+e[2]+'</p><div class="ex-stats"><span class="stat"><b>'+e[1]+'</b></span><span class="stat rest">Descanso <b>'+e[3]+'</b></span>'+(d.n==='Calentar'?'':logChip(e,i))+'</div></div></li>';}).join('')+'</ol>'+
   '<div class="day-foot"><span><b>'+d.ex.filter((_,i)=>S.done[S.sport+S.mode+S.day+'-'+i]).length+' de '+d.ex.length+'</b> ejercicios listos</span><span class="celebrate">¡Sesión completa!</span></div>';
  p.classList.toggle('complete', d.ex.every((_,i)=>S.done[S.sport+S.mode+S.day+'-'+i]));
}
document.addEventListener('click',e=>{
  const v=e.target.closest('[data-nwview]'); if(v){ S.view=v.dataset.nwview; if((S.view==='mix'||S.view==='week')&&sports().length){ try{ localStorage.setItem(COMBO_KEY,S.view); }catch(_){} } if(S.view!=='week'){S.sport=S.view;S.day=0;} renderMine(); renderDay(); return; }
  const g=e.target.closest('[data-nwgo]'); if(g){ const [k,i]=g.dataset.nwgo.split('|'); S.view=k; S.sport=k; S.day=+i; renderMine(); renderDay(); return; }
  const pf=e.target.closest('[data-nwprof]'); if(pf){ openProf(pf.dataset.nwprof,false); }
});

/* ---------- Dibujos de Newen (figSVG de app.js) y hoja "Cómo se hace" ---------- */
/* En casa y sin mancuernas, el dibujo no muestra pesas que el nombre no menciona */
function nwHomeNoW(){ return S.sport==='gym'&&S.mode==='casa'&&!((S.user&&S.user.equip)||[]).includes('db'); }
function pat(n){ const l=String(n).toLowerCase();
  const X=[[/fondos/,'dips'],[/curl femoral/,'pcurl'],[/remo con (mochila|mancuerna|barra)|remo inclinado/,'bentrow'],[/press de pecho en m[aá]quina/,'mpress'],[/press de pecho con banda/,'standpress'],
    [/rotaci[oó]n (externa|de hombros) con banda/,'extrot'],[/dominada/,'chin'],[/colgad/,'hang'],[/colgarse/,'hangstill'],[/rueda abdominal/,'rollout'],
    [/salto al caj[oó]n/,'stepup'],[/sentadilla.*caj[oó]n/,'chair'],[/equilibrio.*bal[oó]n/,'balball'],[/equilibrio/,'balance'],
    [/n[oó]rdico/,'prone'],[/granjero/,'walk'],[/rotaci[oó]n externa|rotaci[oó]n de hombros/,'lateral'],[/mu[nñ]eca/,'curl'],[/salto|saltitos/,'squat'],[/desplazamiento|split-step|golpes|escaladores/,'walk'],[/y y t|en y y t/,'lateral'],[/perro de caza/,'birddog'],[/bicho muerto/,'deadbug'],[/subida al caj[oó]n/,'stepup'],[/zancada lateral/,'lunge']];
  for(const [re,k] of X) if(re.test(l)) return k; return exPattern(n); }
function openHow(i){
  const e=curDays()[S.day].ex[i]; if(!e) return;
  const m=String(e[1]).match(/^(\d+)\s*×\s*(.+)$/)||[null,e[1],''];
  openSheet('<div class="sh-fig">'+figSVG(pat(e[0]),e[0],true,nwHomeNoW())+'</div><h3 id="nwTecTitle" style="margin-top:14px">'+e[0]+'</h3>'+
   '<div class="sh-stats"><span><b>'+m[1]+'</b><small>series</small></span><span><b>'+(m[2]||'—')+'</b><small>reps</small></span><span><b>'+(e[3]&&e[3]!=='—'?e[3]:'Continuo')+'</b><small>'+(e[3]&&e[3]!=='—'?'descanso':'sin pausas')+'</small></span></div>'+
   '<p class="sh-cue">💡 '+e[2]+'</p>' +
   (rng(e)&&curDays()[S.day].n!=='Calentar'?'<button type="button" class="btn btn-primary btn-block" style="margin-top:14px" data-lglog="'+i+'">🏋️ Anotar mis series</button>':''));
}
document.addEventListener('click',e=>{ const h=e.target.closest('[data-nwhow]'); if(h){ openHow(+h.dataset.nwhow); } });

/* ---------- Técnica con cámara (Pro) ---------- */
function openTec(i){ S.tec={ex:+i,run:false,reps:0}; const sh=$('#nwTecSheet'); sh.hidden=false; requestAnimationFrame(()=>sh.classList.add('on')); renderTec(); }
function stopTec(){ clearInterval(t2); S.tec.run=false; }
function closeTec(){ stopTec(); const sh=$('#nwTecSheet'); if(!sh||sh.hidden) return; sh.classList.remove('on'); sh.hidden=true; }
function renderTec(){
  const b=$('#nwTecBody'); if(!b||S.tec.ex===null) return;
  const name=curDays()[S.day].ex[S.tec.ex][0];
  const head='<h3 class="sim-h" id="nwTecTitle">📷 '+name+'</h3>';
  if(!S.pro){ b.innerHTML=head+'<p class="sim-sub">Newen mira tu postura con la cámara mientras entrenas, cuenta tus repeticiones y te avisa si algo se puede corregir.</p><div class="nw-skel" style="height:180px"><span style="font-size:2.6rem" aria-hidden="true">🔒</span></div><button type="button" class="btn btn-pro btn-block" style="margin-top:16px" id="nwTecPro">Desbloquear con Newen Pro</button>'; 
    $('#nwTecPro').onclick=()=>{closeTec(); openPro();}; return; }
  const r=S.tec.reps, warn=S.tec.run&&r>=3&&r<=6, done=r>=10, leg=warn?'#FFB37A':'var(--accent)';
  const fb=done?'Serie completa. Descansa 90 segundos. +10 XP 💪':warn?'Tu rodilla derecha se va hacia adentro. Empuja las rodillas hacia afuera.':S.tec.run?'Buen ritmo. Baja controlado y sube con fuerza.':'Apoya el teléfono a 2 metros, de lado, y presiona Comenzar.';
  b.innerHTML=head+'<div class="nw-skel"><svg width="180" height="240" viewBox="0 0 160 200" role="img" aria-label="Postura detectada"><g stroke="var(--accent)" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="80" cy="34" r="12"/><path d="M80 46 L82 100"/><path d="M80 60 L56 82 M80 60 L104 82"/><path d="M82 100 L58 130 L66 172"/></g><path d="M82 100 L106 130 L94 172" stroke="'+leg+'" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="106" cy="130" r="8" fill="none" stroke="'+leg+'" stroke-width="2.5"/></svg></div>'+
   '<div class="nw-tstats"><div><small>Repeticiones</small><b>'+r+' / 10</b></div><div><small>Espalda</small><b style="color:var(--accent-ink)">Recta</b></div></div>'+
   '<div class="nw-fb'+(warn?' warn':'')+'" aria-live="polite">'+fb+'</div>'+
   '<button type="button" class="btn btn-primary btn-block" style="margin-top:14px" id="nwTecGo">'+(S.tec.run?'⏸ Detener':done?'🔁 Repetir serie':'▶ Comenzar')+'</button>'+
   '<p class="nw-note">Es una guía de apoyo: no reemplaza a un entrenador.</p>';
  $('#nwTecGo').onclick=()=>{ if(S.tec.run){stopTec();renderTec();return;} clearInterval(t2); S.tec.run=true; S.tec.reps=0; renderTec();
    t2=setInterval(()=>{ S.tec.reps++; if(S.tec.reps>=10){S.tec.reps=10;stopTec();} renderTec(); },900); };
}

/* ---------- Inicio: mensajes y deportes ---------- */
const MSGS=[
 ['Hoy toca el Día 1: sentadilla goblet, press de pecho, remo, peso muerto rumano y plancha.','Calienta 10 minutos las articulaciones y termina con 5 a 10 minutos de estiramiento. Si algo duele, revisa el semáforo del dolor en Consejos.'],
 ['Nuevos avisos: racha 🔥, desafíos ⚔️ y tus deportes 🏅','Te avisamos si tu racha está en riesgo, cuando te desafían o te pasan, y antes y después de cada partido o salida. Actívalos en Tú → Ajustes.'],
 ['Dormir 7 a 8 horas también es entrenar 😴','El músculo se recupera mientras descansas. Los avisos de comida y agua están en Comidas.']];
function msgHoy(){
  const u=S.user, extra='Calienta 10 minutos las articulaciones y termina con 5 a 10 minutos de estiramiento. Si algo duele, revisa la guía de dolor en Consejos → Pro.';
  if(!u||!u.sched) return ['Arma tu plan en 2 minutos y Newen te dice qué toca cada día.','Ve a Tú → Perfil: con tus días, tu objetivo y tu tiempo armamos tu semana.'];
  const wd=(new Date().getDay()+6)%7, sch=u.sched.slice().sort((a,b)=>a-b), k=sch.indexOf(wd);
  if(k<0){ const nx=sch.find(d=>d>wd), nn=nx===undefined?sch[0]:nx; return ['Hoy es día de descanso 😴 Tu próxima sesión es el '+['lunes','martes','miércoles','jueves','viernes','sábado','domingo'][nn]+'.','Descansar también es entrenar: el músculo se recupera hoy. Si quieres moverte, una caminata suave o movilidad.']; }
  const days=P.gym.modes[S.mode].filter(d=>/^Día/.test(d.n)), d=days[k%days.length];
  const names=d.ex.map(e=>e[0].charAt(0).toLowerCase()+e[0].slice(1));
  return ['Hoy toca el '+d.n+': '+names.slice(0,-1).join(', ')+' y '+names[names.length-1]+'.',extra];
}
function renderMsg(){
  $$('[data-nwmsg]').forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.nwmsg===S.msg)));
  const M=S.msg===0?msgHoy():MSGS[S.msg];
  $('#nwMsgTxt').textContent=M[0]; const m=$('#nwMsgMore'); m.textContent=M[1]; m.hidden=!S.more;
  const bt=$('#nwMsgBtn'); bt.textContent=S.more?'Mostrar menos':'Mostrar más'; bt.setAttribute('aria-expanded',String(S.more));
}
document.addEventListener('click',e=>{
  const m=e.target.closest('[data-nwmsg]'); if(m){S.msg=+m.dataset.nwmsg; S.more=false; renderMsg();}
  if(e.target.closest('#nwMsgBtn')){S.more=!S.more; renderMsg();}
  if(e.target.closest('#nwSportMore')){openSportSheet(); return;}
  const sp=e.target.closest('[data-nwsport]'); if(sp){ if(sp.closest('#nwTecSheet')) closeTec(); chooseSport(sp.dataset.nwsport);}
  if(e.target.closest('[data-nwallsp]')){ S.allSp=!S.allSp; renderMine(); renderDay(); return; }
  const pr=e.target.closest('[data-nwprog]'); if(pr){ const k=pr.dataset.nwprog; if(S.pro&&S.mine.includes(k)&&(k!=='gym'||sports().length)){ askRemove(k); return; } if(!S.mine.includes(k)||k==='gym') S.allSp=false; chooseSport(k);}
  const rmb=e.target.closest('[data-nwrm]'); if(rmb){ const [k,m]=rmb.dataset.nwrm.split('|'); removeSport(k,m); return; }
  if(e.target.closest('[data-nwsrc]')) openSrc();
  if(e.target.closest('[data-nwshort]')){S.short=!S.short; applyShort();}
});
/* Quitar un deporte tocándolo de nuevo: adaptar la semana o dejarla igual */
function askRemove(k){
  const left=S.mine.filter(x=>x!==k), rest=left.filter(x=>x!=='gym'), names=left.length?left.map(x=>P[x].icon+' '+P[x].name).join(' y '):'🏋️ solo el gym', G=k==='gym';
  openSheet('<h3 class="sim-h" id="nwTecTitle">¿Quitar '+P[k].icon+' '+P[k].name+'?</h3><p class="sim-sub">'+(G?'Te quedas solo con tus deportes: Newen arma tus días de fuerza con los ejercicios de '+names+'. Tu perfil y tu registro del gym se guardan por si vuelves.':(!left.length?'Es tu único deporte, así que vuelves al gym. ':'')+'Tu perfil de '+P[k].name.toLowerCase()+' se guarda por si vuelves.')+' ¿Qué hacemos con tu semana?</p>'+
   '<button type="button" class="btn btn-primary btn-block" style="margin-top:16px" data-nwrm="'+k+'|adapt">✨ Adaptar mi rutina a '+names+'</button><p class="nw-note" style="text-align:left">Newen vuelve a repartir tus días de fuerza'+(rest.length?' y de juego':'')+'.</p>'+
   '<button type="button" class="btn btn-ghost btn-block" style="margin-top:12px" data-nwrm="'+k+'|keep">Dejar mi rutina igual</button><p class="nw-note" style="text-align:left">Tus otros días no cambian. '+(G?'Tus días de gym pasan a ser días de fuerza de tus deportes.':'Los días de '+P[k].name.toLowerCase()+' quedan como descanso.')+'</p>'+
   '<button type="button" class="reset" data-nwclose style="display:block;margin:12px auto 0">Cancelar</button>');
}
function removeSport(k,mode){
  if(mode==='keep'){ if(!S.plan) initPlan(); if(k!=='gym') S.plan=S.plan.map(x=>x===k?'rest':x); fixSeven(); S.weekMode='manual'; }
  S.mine=S.mine.filter(x=>x!==k); if(!S.mine.length) S.mine=['gym'];
  if(mode==='adapt'){ if(S.weekMode==='manual'&&S.plan){ const n=S.plan.filter(x=>x!=='rest').length; suggest(Math.max(1,Math.min(6,n))); } else S.plan=null; }
  if(S.sport===k||S.view===k||(S.view==='mix'&&S.mine.length<2)){ S.view=homeK(); S.sport=homeK(); S.day=0; }
  S.wkErr=''; closeTec(); renderMine(); renderSports(); renderDay(); renderPerfil();
  toast('Quitaste '+P[k].name+(mode==='adapt'?'. Tu semana se adaptó ✓':'. Tu semana queda igual ✓'));
}
function sportGrid(){ return D.order.map(k=>'<button type="button" class="nw-sport" data-nwsport="'+k+'" aria-pressed="'+(S.sport===k)+'"><i aria-hidden="true">'+P[k].icon+'</i>'+P[k].name+(P[k].free?(hasGym()?'<small>Gratis</small>':'<small>+ Agregar</small>'):S.mine.includes(k)?'<small>✓ Elegido</small>':S.pro?'<small>+ Agregar</small>':'<small>🔥 Calentar</small>')+sp7(k)+'</button>').join(''); }
function renderSports(){
  $('#nwSportGrid').innerHTML=S.mine.map(k=>'<button type="button" class="nw-mine-pill" data-nwsport="'+k+'" aria-pressed="'+(S.sport===k)+'" aria-label="'+P[k].name+'" title="'+P[k].name+'"><i aria-hidden="true">'+P[k].icon+'</i></button>').join('');
  const extra=S.pro?(betaPro().on?'<span class="nw-prohint">⏳ Deportes Pro: solo durante diciembre</span>':''):'<span class="nw-prohint">+6 deportes con <b>Pro</b></span>';
  $('#nwSportInfo').innerHTML='<b class="nw-spn">'+P[S.sport].name+'</b>'+extra+'<a href="#rutina" class="nw-inl">Ver programa ›</a>';
  const sh=$('#nwTecSheet'); if(sh&&!sh.hidden&&$('#nwSheetGrid')) $('#nwSheetGrid').innerHTML=sportGrid();
}
function openSportSheet(){ openSheet('<h3 class="sim-h" id="nwTecTitle">Elige tu deporte</h3><p class="sim-sub">'+(S.pro?'Puedes tener el gym y hasta 2 deportes más, o sacar el gym y quedarte solo con tus deportes. Newen combina sus rutinas en tu semana.'+(betaPro().on?' ⏳ Solo disponible durante diciembre.':''):'El gym es gratis. De cada deporte puedes ver una vista previa del calentamiento; el calentamiento completo y el programa vienen con Newen Pro.')+'</p><div class="nw-sports" id="nwSheetGrid">'+sportGrid()+'</div>'); }

/* ---------- Comidas: calorías con foto + IA (simulada) ---------- */
S.meals=[];
function renderMeals(goal,tot){ const el=$('#mealList'); if(!el) return; const on=ESCANER_LISTO&&S.pro; el.hidden=!on; if(!on) return;
  const prot=fdDayTot().p;
  el.innerHTML='<h3 style="font-size:1.05rem">📒 Tu diario de hoy</h3><p class="nw-note" style="text-align:left">Llevas <b>~'+clp(tot)+' kcal</b> de '+clp(goal)+' y <b>~'+Math.round(prot)+' g</b> de proteína en '+S.meals.length+' comida'+(S.meals.length===1?'':'s')+'. Lo que guardas aquí aparece en tu Diario, junto a lo que anotas a mano.</p><button type="button" class="btn btn-ghost btn-block" style="margin-top:10px" data-sub-go="diario">Ver mi diario</button>'; renderFotos(); }
const FOODS=[['Arroz blanco',1,'taza',205,4,45,.4],['Pechuga de pollo',150,'g',248,46,0,5],['Ensalada mixta',1,'porción',45,2,7,1]];
function renderCal(){
  try{ fdRender(); }catch(e){ console.error(e); }
  const goal=fdMetas().kcal, tot=fdDayTot().k, pct=Math.min(100,Math.round(tot/goal*100));
  $('#nwKcal').innerHTML=clp(tot)+' <span>de '+clp(goal)+' kcal hoy</span>'; const scanOn=ESCANER_LISTO&&S.pro; renderMeals(goal,tot);
  const stp=$('#scanTabPro'); if(stp){ stp.hidden=scanOn; stp.textContent=ESCANER_LISTO?'Pro':'Pronto'; } $('#nwBar').style.width=pct+'%'; $('#nwBarWrap').setAttribute('aria-valuenow',pct);
  const b=$('#nwCalBody'), cal=$('#nwCal'), menu=$('#menuCard');
  $('#nwKcal').hidden=!scanOn; $('#nwBarWrap').hidden=!scanOn;
  const tag=cal&&cal.querySelector('.nw-head span'), quedan=Math.max(0,FOTOS_DIA-S.scans);
  if(tag){ tag.className=scanOn?'nw-new nw-fotos'+(quedan?'':' cero'):'nw-pro'; tag.textContent=scanOn?'📸 '+quedan+'/'+FOTOS_DIA:ESCANER_LISTO?'Pro':'Próximamente';
    if(scanOn){ tag.setAttribute('aria-label','Te quedan '+quedan+' de '+FOTOS_DIA+' fotos hoy'); tag.title='Fotos que te quedan hoy'; } else { tag.removeAttribute('aria-label'); tag.removeAttribute('title'); } }
  if(!scanOn){ b.innerHTML='<p class="nw-free" style="margin-top:8px">Saca una foto a tu plato y Newen calcula las calorías y proteínas por ti.</p>'+
    '<div class="nw-scan" aria-hidden="true"><div class="nw-scan-plate"><span>🍚</span><span>🍗</span><span>🥗</span></div><i class="nw-scan-line"></i>'+
    '<b class="nw-scan-tag t1">Arroz · 205 kcal</b><b class="nw-scan-tag t2">Pollo · 248 kcal</b><b class="nw-scan-tag t3">Ensalada · 45 kcal</b></div>'+
    '<p class="nw-note">Ejemplo de cómo funciona. Total del plato: 498 kcal y 52 g de proteína.</p>'+
    (ESCANER_LISTO?'<button type="button" class="btn btn-pro btn-block" style="margin-top:12px" id="nwGoPro">Desbloquear con Newen Pro</button>':'<p class="nw-note" style="margin-top:12px"><b>Próximamente</b> en Newen Pro. Lo estamos terminando de afinar.</p>')+
    '<p class="nw-note">Mientras tanto, en Menú y consejos tienes tu menú de hoy y cómo armar tu plato con tu mano.</p>';
    const gp=$('#nwGoPro'); if(gp) gp.onclick=()=>openPro(); return; }
  if(S.cal==='camera'){ b.innerHTML='<label class="nw-cam" for="nwPhoto" tabindex="0">'+(S.img?'<img src="'+S.img+'" alt="">':'')+'<span class="nw-over"><i aria-hidden="true">📷</i>'+(S.img?'Foto lista':'Toca para subir la foto de tu plato')+'</span></label>'+(quedan?'<button type="button" class="btn btn-primary btn-block" style="margin-top:12px" id="nwSnap">✨ Analizar con IA</button>':'<button type="button" class="btn btn-primary btn-block" style="margin-top:12px" disabled>Sin fotos por hoy</button>')+'<p class="nw-note">'+(quedan?'Te quedan <b>'+quedan+' de '+FOTOS_DIA+'</b> fotos hoy':'Usaste tus '+FOTOS_DIA+' fotos de hoy. Mañana se renuevan.')+'</p>';
    if(quedan) $('#nwSnap').onclick=analizar; return; }
  if(S.cal==='analyzing'){ b.innerHTML='<div class="nw-cam" style="cursor:default;border-style:solid">'+(S.img?'<img src="'+S.img+'" alt="" style="opacity:.3">':'')+'<span class="nw-over"><span class="nw-spin"></span>Analizando tu plato…</span></div>'; return; }
  if(S.cal==='saved'){ b.innerHTML='<div class="nw-total" style="margin-top:16px"><div><span>✅ Guardado en '+(S.lastMeal||'tus comidas')+'</span><span style="color:var(--accent-ink)">+5 XP</span></div></div><button type="button" class="btn btn-ghost btn-block" style="margin-top:12px" id="nwAgain">Registrar otra comida</button>';
    $('#nwAgain').onclick=()=>{S.cal='camera';renderCal();}; return; }
  if(S.scan) renderScanResult(b); else { S.cal='camera'; renderCal(); }
}
document.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.matches('label.nw-cam')){e.preventDefault();$('#nwPhoto').click();} });
$('#shPhotoIn').addEventListener('change',e=>{ shLoadPhoto(e.target.files&&e.target.files[0]); e.target.value=''; });
addEventListener('input',e=>{ if(e.target.id==='shTitleIn'){ S.shTitle=e.target.value; $('#cardPrev').src=drawCard().toDataURL('image/png'); } });
$('#nwPhoto').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{S.img=r.result; renderCal();}; r.readAsDataURL(f); e.target.value='';});

/* ---------- Escáner: historial de las últimas fotos y menús guardados (en este teléfono) ---------- */
const FOTOS_KEY='newen.v3.fotos', MENUS_KEY='newen.v3.menus';
const escT=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function leerArr(k){ try{ const x=JSON.parse(localStorage.getItem(k)||'[]'); return Array.isArray(x)?x:[]; }catch(e){ return []; } }
function guardarArr(k,a){ try{ localStorage.setItem(k,JSON.stringify(a)); }catch(e){ try{ a.forEach(x=>delete x.img); localStorage.setItem(k,JSON.stringify(a)); }catch(_){} } }
/* Miniatura liviana (160 px) para el historial */
function miniFoto(u){ return new Promise(res=>{ const im=new Image(); im.onload=()=>{ const m=160, r=Math.min(1,m/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*r); c.height=Math.round(im.height*r); c.getContext('2d').drawImage(im,0,0,c.width,c.height); try{ res(c.toDataURL('image/jpeg',.7)); }catch(e){ res(''); } }; im.onerror=()=>res(''); im.src=u; }); }
function fotoGuardar(x){ const a=leerArr(FOTOS_KEY); a.unshift({id:Date.now().toString(36),f:new Date().toISOString(),...x}); guardarArr(FOTOS_KEY,a.slice(0,12)); }
function menuGuardar(x){ const a=leerArr(MENUS_KEY); if(a.some(m=>m.n===x.n&&m.k===x.k)){ toast('Ese menú ya está en Mis menús'); return; }
  a.unshift({id:Date.now().toString(36),n:String(x.n||'Mi menú').slice(0,80),k:Math.round(x.k||0),p:Math.round(x.p||0),c:Math.round(x.c||0),g:Math.round(x.g||0),items:Array.isArray(x.items)?x.items.slice(0,12).map(i=>{ const o=fdItem(i); return {n:o.n,por:o.por,gr:o.gr,k:fdR1(o.k),p:fdR1(o.p),c:fdR1(o.c),g:fdR1(o.g),f:fdR1(o.f),cat:o.cat,ic:o.ic,x:o.x}; }):undefined}); guardarArr(MENUS_KEY,a.slice(0,30)); toast('⭐ Guardado en tus frecuentes'); renderFotos(); }
function comerDeNuevo(x){ const items=Array.isArray(x.items)&&x.items.length?x.items:[fdItem({n:x.n,por:'1 porción',k:x.k,p:x.p,c:x.c,g:x.g})]; fdGuardar({items,n:x.n,src:'menu'}); }
function fechaFoto(iso){ const d=new Date(iso), h=hoyISO(), f=diaLocal(iso); return f===h?'Hoy '+d.toTimeString().slice(0,5):f===diasAtras(1)?'Ayer':d.toLocaleDateString('es-CL',{day:'numeric',month:'short'}); }
function renderFotos(){ const el=$('#fotoHist'); if(!el) return; const on=ESCANER_LISTO&&S.pro; el.hidden=!on; if(!on) return;
  const F=leerArr(FOTOS_KEY), M=leerArr(MENUS_KEY);
  const fila=(x,tipo)=>'<div class="fh-it">'+(x.img?'<img class="fh-img" src="'+escT(x.img)+'" alt="">':'<span class="fh-img fh-ph" aria-hidden="true">'+(tipo==='m'?'⭐':'🍽️')+'</span>')+
    '<div class="fh-t"><b>'+escT(x.n)+'</b><small>~'+clp(x.k)+' kcal · ~'+(x.p||0)+' g proteína'+(tipo==='f'?' · '+fechaFoto(x.f):'')+'</small></div>'+
    '<div class="fh-b">'+(tipo==='f'?'<button type="button" class="fh-btn" data-fhmenu="'+x.id+'" aria-label="Guardar '+escT(x.n)+' como menú">⭐ Guardar menú</button>':'')+
    '<button type="button" class="fh-btn" data-fheat="'+tipo+':'+x.id+'">↺ Comí esto</button>'+(tipo==='m'?'<button type="button" class="fh-btn fh-del" data-fhdel="'+x.id+'" aria-label="Quitar '+escT(x.n)+' de Mis menús">✕</button>':'')+'</div></div>';
  el.innerHTML='<h3 style="font-size:1.05rem">⭐ Mis menús guardados</h3>'+(M.length?M.map(x=>fila(x,'m')).join(''):'<p class="nw-note" style="text-align:left">Toca <b>⭐ Guardar menú</b> en una foto y lo tendrás aquí para registrarlo en un toque.</p>')+
    '<h3 style="font-size:1.05rem;margin-top:18px">🕘 Tus últimas fotos</h3>'+(F.length?F.map(x=>fila(x,'f')).join(''):'<p class="nw-note" style="text-align:left">Aquí aparecen tus últimas 12 fotos con sus calorías y proteína aproximadas.</p>')+
    '<p class="nw-note" style="text-align:left">Las cantidades son aproximadas: la IA estima, no pesa. Se guardan en este teléfono.</p>'; }
document.addEventListener('click',e=>{ const t=e.target;
  const m=t.closest('[data-fhmenu]'); if(m){ const x=leerArr(FOTOS_KEY).find(y=>y.id===m.dataset.fhmenu); if(x) menuGuardar(x); return; }
  const c=t.closest('[data-fheat]'); if(c){ const [tp,id]=c.dataset.fheat.split(':'), x=leerArr(tp==='m'?MENUS_KEY:FOTOS_KEY).find(y=>y.id===id); if(x) comerDeNuevo(x); return; }
  const d=t.closest('[data-fhdel]'); if(d){ guardarArr(MENUS_KEY,leerArr(MENUS_KEY).filter(y=>y.id!==d.dataset.fhdel)); renderFotos(); toast('Menú quitado'); } });

/* ---------- Tú: Newen Pro ---------- */
const ROWS=[['Rutina de gym armada con tu perfil','✓','✓'],['Amigos: ranking semanal, actividad y darse fuerza','✓','✓'],['Tu progreso guardado en tu cuenta: cambias de teléfono sin perder nada','✓','✓'],['Registro de series y sugerencia de cuándo subir peso','✓','✓'],['Elige tus días de la semana y recibe la rutina de cada día','✓','✓'],['Calentamientos de prevención de lesiones para cada deporte','Vista previa','✓'],['Hábitos, comidas y consejos','✓','✓'],['Diario de comidas con base chilena, agua, puntaje, racha y XP','✓','✓'],['Fotos de comida con IA (más precisa)','—',ESCANER_LISTO?'10 al día':'Próximamente'],['Comida según tu entrenamiento: tu meta sube los días que entrenas','—','✓'],['Plan semanal de comidas','—',IA_LISTA?'Con IA · 2 por semana':'✓'],['Estadísticas de comida de la semana','—','✓'],['Programas de fútbol, pádel, tenis, básquet, running y ciclismo','—','✓'],['Hasta 2 deportes a elección con rutinas combinadas','—','✓'],['Perfil por deporte que ajusta tu rutina','—','✓'],['Cuéntanos qué has entrenado y tu rutina parte desde donde vas: km, ritmo, horas y nivel en cada deporte','—','✓'],['Saca el gym y entrena solo tus deportes','—','✓'],['Marcos animados para tu avatar: rayo, brillo dorado, arcoíris neón y burbujas','—','✓'],['Rutina que se ajusta sola: detecta cuando te estancas y te baja o sube la carga','—','✓'],['Ajusta la rutina de hoy con IA: tiempo, molestias y equipo','—',IA_LISTA?'3 al día':'Próximamente'],['Estadísticas avanzadas: 1RM estimado, volumen y récords','—','✓']];
function openPro(){
  if(!Auth.user){ // sin sesión: primero crear cuenta o entrar; después se abre Newen Pro
    closeTec(); try{ sessionStorage.setItem('newen.v3.trasLogin','pro'); }catch(e){}
    abrirAuth('Para desbloquear Newen Pro necesitas una cuenta. Créala o inicia sesión y te llevamos directo a Pro.'); return; }
  S.proClosed=false; renderPro(); go('tu'); }
document.addEventListener('click',e=>{ if(e.target.closest('[data-nwproclose]')){ S.proClosed=true; renderPro(); const o=$('[data-nwproopen]'); if(o) o.focus(); } else if(e.target.closest('[data-nwproopen]')){ S.proClosed=false; renderPro(); } else if(e.target.closest('[data-nwprover]')){ S.proVer=!S.proVer; renderPro(); } });
function renderPro(){
  const c=$('#nwPro');
  renderBeta(); const BP=betaPro(), enBeta=BP.on&&!(Auth.user&&(Auth.plan==='pro'));
  if(S.pro&&enBeta){ c.classList.add('nw-procard-min'); c.innerHTML='<div class="nw-promini"><span>⏳ <b>Beta Pro</b> · <span class="nw-bq">'+quedanTxt(BP)+'</span></span><button type="button" class="nw-link" data-betaver>Ver qué incluye</button></div>'; return; }
  const pagado=!!(Auth.user&&Auth.plan==='pro'), hastaTxt=Auth.proHasta?new Date(Auth.proHasta).toLocaleDateString('es-CL',{day:'numeric',month:'long'}):'';
  if(S.pro&&pagado){ c.classList.add('nw-procard-min'); c.innerHTML='<div class="nw-promini"><span>⭐ <b>Newen Pro</b> '+(hastaTxt?'hasta el '+hastaTxt:'activo')+'</span><button type="button" class="nw-link" data-nwprover aria-expanded="'+!!S.proVer+'">'+(S.proVer?'Ocultar':'Gestionar')+'</button></div>'+(S.proVer?(hastaTxt?'<p class="nw-note" style="text-align:left">Cancelaste tu suscripción: no se te cobrará de nuevo y mantienes Pro hasta el '+hastaTxt+'.</p>':'<p class="nw-note" style="text-align:left">Tu suscripción se renueva sola en Mercado Pago.</p><button type="button" class="reset" id="nwCancelPro">Cancelar suscripción</button>'):'');
    const cb=$('#nwCancelPro'); if(cb) cb.onclick=async()=>{ if(cb.dataset.ok!=='1'){ cb.dataset.ok='1'; cb.textContent='Toca de nuevo para confirmar la cancelación'; return; }
      cb.disabled=true; cb.textContent='Cancelando…';
      try{ const r=await fetch('/api/cancelar-pro',{method:'POST',headers:{Authorization:'Bearer '+await Auth.token()}}); if(!r.ok) throw 0; await Auth.leerPlan(); setPro(esPro()); toast('Suscripción cancelada. No se te cobrará de nuevo.'); }
      catch(e){ toast('No pudimos cancelar. Intenta de nuevo o escríbenos.'); cb.disabled=false; cb.textContent='Cancelar suscripción'; cb.dataset.ok=''; } };
    return; }
  if(S.pro){ c.classList.add('nw-procard-min'); c.innerHTML='<div class="nw-promini"><span>⭐ <b>Newen Pro</b> activo'+(PRO_BETA_GRATIS?' · gratis en la beta':'')+'</span><button type="button" class="nw-link" data-nwprover aria-expanded="'+!!S.proVer+'">'+(S.proVer?'Ocultar':'Gestionar')+'</button></div>'+(S.proVer?(PRO_BETA_GRATIS?'<p class="nw-note" style="text-align:left">Antes de que empiece a cobrarse te avisaremos, y nunca se cobrará sin que lo aceptes.</p>':'')+'<button type="button" class="reset" id="nwUnpro">Volver al plan gratis</button>':'');
    if(S.proVer) $('#nwUnpro').onclick=()=>{ S.proVer=false; activarPro(false); }; return; }
  if(S.proClosed){ c.classList.add('nw-procard-min'); c.innerHTML='<div class="nw-promini"><span>⭐ <b>Newen Pro</b>'+(S.pro?' activo':' · más deportes, estadísticas y más')+'</span><button type="button" class="nw-link" data-nwproopen aria-expanded="false">Ver plan</button></div>'; return; }
  c.classList.remove('nw-procard-min');
  const xb='<button type="button" class="nw-x" data-nwproclose aria-label="Cerrar Newen Pro" aria-expanded="true">✕</button>';
  const table='<table class="nw-cmp"><thead><tr><th scope="col">Qué incluye</th><th scope="col">Gratis</th><th scope="col">Pro</th></tr></thead><tbody>'+ROWS.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td class="p">'+r[2]+'</td></tr>').join('')+'</tbody></table>';
  if(S.pro){ c.innerHTML='<div class="nw-head"><h3 style="font-family:Oswald,sans-serif;font-weight:500;font-size:1.35rem">⭐ Newen Pro activo</h3><span class="nw-hr"><span class="nw-pro">'+(PRO_BETA_GRATIS?'Gratis en la beta':'Activo')+'</span>'+xb+'</span></div><p class="nw-free">'+(PRO_BETA_GRATIS?'Tienes todo desbloqueado gratis mientras dure la beta. Antes de que empiece a cobrarse te avisaremos, y nunca se cobrará sin que lo aceptes.':'Ya tienes todo desbloqueado.')+'</p>'+table+'<button type="button" class="reset" id="nwUnpro">Volver al plan gratis</button>';
    $('#nwUnpro').onclick=()=>activarPro(false); return; }
  const DESC=Math.round((1-PRECIO_ANUAL/(PRECIO_MENSUAL*12))*100);
  const plans={m:['$'+clp(PRECIO_MENSUAL),' /mes','Sin permanencia'],a:['$'+clp(PRECIO_ANUAL),' /año','Equivale a $'+clp(Math.floor(PRECIO_ANUAL/12))+' al mes · ahorras $'+clp(PRECIO_MENSUAL*12-PRECIO_ANUAL)]};
  const pl=plans[S.annual?'a':'m'];
  c.innerHTML='<div class="nw-head"><h3 style="font-family:Oswald,sans-serif;font-weight:500;font-size:1.35rem">⭐ Newen Pro</h3><span class="nw-hr"><span class="nw-new">Nuevo</span>'+xb+'</span></div>'+
   '<p class="nw-free" style="color:var(--ink)">🆕 <b>Elige hasta 2 deportes</b> y Newen combina sus rutinas en una sola semana, con un perfil para cada deporte.</p>'+
   '<div class="nw-plan" role="group" aria-label="Tipo de plan"><button type="button" data-nwplan="m" aria-pressed="'+!S.annual+'">Mensual</button><button type="button" data-nwplan="a" aria-pressed="'+S.annual+'">Anual'+(DESC>0?' <small class="nw-save">−'+DESC+'%</small>':'')+'</button></div>'+
   '<p class="nw-price">'+pl[0]+'<span>'+pl[1]+'</span></p><p class="nw-pnote">'+pl[2]+'</p>'+
   ''+(BP.termino&&!PRO_BETA_GRATIS?'<p class="nw-note" style="margin-top:12px">La Beta Pro terminó. ¡Gracias por probarla! 💚</p>':'')+(PRO_BETA_GRATIS?'<button type="button" class="btn btn-pro btn-block" style="margin-top:16px" id="nwSub">Activar Pro gratis durante la beta</button><p class="nw-note">Precio después de la beta. Hoy no se cobra nada ni se piden datos de pago.'+(Auth.user?'':' Necesitas una cuenta.')+'</p>':(PAGOS_MP&&USAR_SUPABASE?'<button type="button" class="btn btn-pro btn-block" style="margin-top:16px" id="nwSub">Suscribirme con Mercado Pago</button><p class="nw-note">Pago seguro en Mercado Pago. Puedes cancelar cuando quieras desde aquí mismo.</p>':'<button type="button" class="btn btn-pro btn-block" style="margin-top:16px" id="nwSub" disabled>Pago disponible pronto</button>'))+table;
  $$('[data-nwplan]').forEach(b=>b.onclick=()=>{S.annual=b.dataset.nwplan==='a'; renderPro();});
  if(PRO_BETA_GRATIS) $('#nwSub').onclick=()=>conCuenta(()=>activarPro(true));
  else if(PAGOS_MP&&USAR_SUPABASE) $('#nwSub').onclick=()=>conCuenta(()=>abrirPago(),'Para suscribirte a Newen Pro necesitas una cuenta. Así tu plan queda guardado aunque cambies de teléfono.');
}
/* ---------- Pago con Mercado Pago ---------- */
function abrirPago(){
  const a=!!S.annual, precio=a?PRECIO_ANUAL:PRECIO_MENSUAL;
  openSheet('<h3 class="sim-h" id="nwTecTitle">⭐ Newen Pro '+(a?'anual':'mensual')+'</h3>'+
   '<p class="sim-sub"><b>$'+clp(precio)+(a?' al año':' al mes')+'</b>, con cobro automático '+(a?'cada año':'cada mes')+' en Mercado Pago. Puedes cancelar cuando quieras y sigues con Pro hasta el final del período que pagaste.</p>'+
   '<label class="cy-f"><span>Tu correo</span><input type="email" id="mpEmail" autocomplete="email" value="'+((Auth.user&&Auth.user.email)||'').replace(/"/g,'')+'"></label>'+
   '<p class="mp-note">No necesitas cuenta de Mercado Pago: puedes pagar solo con tu tarjeta de crédito o débito. Si sí tienes cuenta, usa el mismo correo con el que entras.</p>'+
   '<p class="nw-err" id="mpErr" role="alert" style="color:#F87171;min-height:1.2em"></p>'+
   '<button type="button" class="btn btn-pro btn-block" id="mpGo" style="margin-top:8px">Ir a pagar a Mercado Pago</button>');
  $('#mpGo').onclick=async()=>{ const b=$('#mpGo'), err=$('#mpErr'), email=$('#mpEmail').value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)){ err.textContent='Escribe un correo válido.'; return; }
    b.disabled=true; b.textContent='Abriendo Mercado Pago…'; err.textContent='';
    try{ const r=await fetch('/api/suscribir',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await Auth.token()},body:JSON.stringify({plan:a?'a':'m',email})});
      const d=await r.json().catch(()=>({}));
      if(r.ok&&d.url&&/^https:\/\/([a-z0-9-]+\.)*mercadopago\.(cl|com)(\/|$)/i.test(d.url)){ try{ localStorage.setItem('newen.v3.pagoPend',String(Date.now())); }catch(_){} location.href=d.url; return; }
      err.textContent=r.status===503?'Los pagos todavía no están disponibles. Intenta más tarde.':'No pudimos abrir Mercado Pago. Revisa el correo e intenta de nuevo.';
    }catch(e){ err.textContent='Sin conexión. Intenta de nuevo.'; }
    b.disabled=false; b.textContent='Ir a pagar a Mercado Pago'; };
}
/* Al volver de Mercado Pago: esperamos la confirmación del pago (llega por webhook) */
async function revisarPago(){
  let pend=null; try{ pend=+localStorage.getItem('newen.v3.pagoPend')||null; }catch(e){}
  const vuelve=/[?&]pago=ok\b/.test(location.search); if(vuelve) try{ history.replaceState(null,'',location.pathname); }catch(e){}
  if(!vuelve&&!(pend&&Date.now()-pend<30*60*1000)) return;
  if(!Auth.user||!SB) return;
  if(vuelve) toast('Confirmando tu pago con Mercado Pago…');
  for(let i=0;i<8;i++){ await Auth.leerPlan(); if(Auth.plan==='pro'){ try{ localStorage.removeItem('newen.v3.pagoPend'); }catch(e){} setPro(true); toast('⭐ ¡Listo! Newen Pro activado'); return; } await new Promise(r=>setTimeout(r,5000)); }
  if(vuelve) toast('Tu pago aún no se confirma. Si pagaste, se activará solo en unos minutos.');
}
/* ---------- Menos texto: pestaña para ocultar ---------- */
function addShortToggles(){ try{ addShortHints(); }catch(e){}
  $$('section.block[data-sec] .gold-rule').forEach(r=>{ const sec=r.closest('section'); if(sec.classList.contains('rec-head')&&sec.dataset.sec==='tu') return;
    const b=document.createElement('button'); b.type='button'; b.className='nw-shortbtn'; b.setAttribute('data-nwshort',''); r.after(b); });
}
/* En "Ver menos texto" los puntos quedan solo con su título (algunos terminan en «:»): un aviso en cada tarjeta explica por qué y, al tocarlo, vuelve a mostrar todo */
function addShortHints(){ $$('.tip-card').forEach(c=>{ const l=c.querySelector('ul,ol'); if(!l||c.querySelector('.nw-shorthint')||!l.querySelector(':scope > li > b:first-child')) return;
  const b=document.createElement('button'); b.type='button'; b.className='nw-shorthint'; b.setAttribute('data-nwshorthint','');
  b.innerHTML='🙈 <b>Mostrar menos texto</b> está activado · <u>Toca para ver los textos completos</u>'; l.before(b); }); }
document.addEventListener('click',e=>{ if(!S.short) return;
  if(e.target.closest('[data-nwshorthint]')||(li=>li&&li.firstElementChild&&li.firstElementChild.tagName==='B')(e.target.closest('.tip-card li'))){ S.short=false; applyShort(); applyShort2(); toast('Mostrando todo el texto · para resumirlo otra vez toca 🙈 Ver menos texto'); } });
function applyShort(){ document.documentElement.classList.toggle('nw-short',S.short); $$('[data-nwshort]').forEach(b=>{b.textContent=S.short?'📖 Ver más texto':'🙈 Ver menos texto'; b.setAttribute('aria-pressed',String(!S.short));}); }
function openTest(){
  const seg=(name,opts,cur)=>'<div class="nw-tp-row" role="group" aria-label="'+name+'"><p>'+name+'</p><div class="nw-msgtabs">'+opts.map(o=>'<button type="button" data-nwtest="'+o[0]+'" aria-selected="'+(cur===o[0])+'">'+o[1]+'</button>').join('')+'</div></div>';
  openSheet('<h3 class="sim-h" id="nwTecTitle">🧪 Panel de pruebas</h3><p class="sim-sub">Solo existe en la vista previa. No se sube a la versión publicada.</p>'+
   seg('Beta Pro',[['bp:7','Día 1'],['bp:3','Quedan 3'],['bp:1','Último día'],['bp:fin','Terminó']],'bp:'+(S.betaSim||'7'))+
   seg('Plan',[['pl:free','Gratis'],['pl:pro','Pro']],S.pro?'pl:pro':'pl:free')+
   seg('Diciembre 🎄',[['dc:','Fecha real'],['dc:on','Simular diciembre'],['dc:off','Simular enero'],['dc:sinjen','Enero sin jengibre']],'dc:'+(S.dicSim||''))+
   seg('Experiencia en el gym',[['ex:nunca','Nunca'],['ex:poco','Alguna vez'],['ex:si','Entreno ahora']],'ex:'+S.exp)+
   seg('Sexo (rutina)',[['sx:h','Hombre'],['sx:m','Mujer']],'sx:'+((S.user&&S.user.sex)||S.sexPrev||'h'))+
   seg('Cuerpo en Amigos',[['cu:h','Hombre'],['cu:m','Mujer']],'cu:'+amCuerpo())+
   seg('Ir a',[['go:inicio','Inicio'],['go:rutina','Rutina'],['go:comidas','Comidas'],['go:tu','Tú']],'go:'+S.sec)+
   '<p class="nw-note" style="text-align:left">Para cambiar de semana usa las flechas ‹ › de tu rutina.</p><div class="nw-tp-row"><p>Perfil</p><div class="nw-msgtabs"><button type="button" data-nwtest="demo:on" aria-selected="'+!!(Auth.user&&Auth.user.email.indexOf("diego@")===0)+'">Diego (con cuenta, Pro)</button><button type="button" data-nwtest="demo:off" aria-selected="'+!Auth.user+'">Usuario nuevo (sin cuenta)</button></div></div><button type="button" class="btn btn-ghost btn-block" style="margin-top:12px" data-nwtest="reset">Borrar todo y empezar de cero</button>');
}
document.addEventListener('click',e=>{
  if(e.target.closest('#nwDemo')){ openTest(); return; }
  const t=e.target.closest('[data-nwtest]'); if(!t) return; const [k,v]=t.dataset.nwtest.split(':');
  if(k==='reset'){ try{localStorage.removeItem(LG_KEY); localStorage.removeItem(PF_KEY); localStorage.removeItem(ST_KEY); localStorage.removeItem(NUBE_KEY);}catch(_){} location.reload(); return; }
  if(k==='demo'){ try{ localStorage.removeItem(LOCAL_SES); localStorage.removeItem(GUEST_KEY); localStorage.removeItem(PF_KEY); localStorage.removeItem(LG_KEY); localStorage.removeItem(ST_KEY); localStorage.removeItem(NUBE_KEY); localStorage.removeItem(TOUR_KEY); localStorage.removeItem(AVISO_KEY); if(v==='off') localStorage.setItem(DEMO_OFF,'1'); else localStorage.removeItem(DEMO_OFF); }catch(_){} location.reload(); return; }
  if(k==='bp'){ S.betaSim=v; setPro(esPro()); }
  if(k==='pl') setPro(v==='pro');
  if(k==='dc'){ if(v==='sinjen'){ v='off'; delete S.nv.equip.jen; if(S.nv.equip.av===AVATARS.findIndex(a=>a[0]==='a:jen')) S.nv.equip.av=null; nvSave(); } S.dicSim=v; S.dicHecho=null; aplicarNavidad(); }
  if(k==='sx'){ sexChanged(v); if(S.user) pfFill(S.user); }
  if(k==='cu'){ if(Am.d){ Am.d.priv.cuerpo=v; Am._save(); } else S.cuerpoPrev=v; try{ renderAmigos(); }catch(_){} }
  if(k==='ex'){ S.exp=v; const r=document.querySelector('input[name="exp"][value="'+v+'"]'); if(r) r.checked=true; applyExp(); }
  if(k==='go'){ closeTec(); go(v); window.scrollTo(0,0); return; }
  openTest();
});
function setPro(v){ S.pro=v; setTimeout(revisarBienvenidaPro,900); try{ histVis(); }catch(e){} renderBeta(); S.photos=v?10:2; if(!v){ S.sport='gym'; S.view='gym'; S.mine=['gym']; S.prof={}; S.plan=null; S.weekMode='auto'; } $('#nwPlanTxt').textContent=v?'Pro':'Gratis'; renderPro(); renderMine(); renderSports(); renderDay(); renderCal(); renderAvance(); renderPerfil(); stSave(); renderHoy(); }

/* ---------- Experiencia (ya no hay plan de 12 semanas: la rutina es continua) ---------- */
const BASE={};
function applyExp(){
  const wn=$('.week-nav'), wd=$('#weekDots'); if(wn) wn.hidden=true; if(wd) wd.hidden=true;
  try{ if(S.lvInfo) renderNivel(); }catch(e){}
  histVis();
  const tag=$('#nwExpTag'); if(tag){ const G=ensureGym(); tag.textContent=G.n+(G.n===1?' día':' días'); }
  renderSports(); renderDay(); renderWeeks();
}
document.addEventListener('change',e=>{ if(e.target.matches('input[name="exp"]')){ S.exp=e.target.value; applyExp(); } });

/* ---------- Registro de entrenamientos + doble progresión (Beta 3) ---------- */
const LG_KEY='newen.v3.log';
const hoyISO=()=>{ const d=new Date(); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,10); };
/* Fecha local (Chile) de un timestamp ISO del servidor: después de las 21:00 el UTC ya es "mañana" */
const diaLocal=t=>{ const x=new Date(t); if(isNaN(x)) return String(t||'').slice(0,10); x.setMinutes(x.getMinutes()-x.getTimezoneOffset()); return x.toISOString().slice(0,10); };
/* Nombres y @ que vienen de otras cuentas: se limpian antes de mostrarlos para que nadie pueda meter código en la página */
const limpioNom=t=>String(t==null?'':t).replace(/[<>&"`\\]/g,'').replace(/'/g,'’').trim().slice(0,40);
const limpioU=t=>String(t==null?'':t).toLowerCase().replace(/[^a-z0-9._]/g,'').slice(0,20);
const diasAtras=n=>{ const d=new Date(); d.setDate(d.getDate()-n); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,10); };
const fCorta=iso=>{ const [y,m,d]=iso.split('-'); return (+d)+'/'+(+m); };
const kg=x=>fmt(Math.round(x*10)/10);
function lgEjemplo(){
  const mk=(pesos,reps)=>pesos.map((p,i)=>({f:diasAtras((pesos.length-i)*4+1),s:reps[i].map(r=>({r,p})),ex:1}));
  return {ex:true,d:{
    'Sentadilla goblet':mk([12,12,14,14,16],[[10,9,8],[12,12,12],[10,10,9],[12,12,12],[12,12,12]]),
    'Press de pecho con mancuernas':mk([8,8,10,10],[[11,10,10],[12,12,12],[9,9,8],[10,9,8]]),
    'Remo con mancuerna':mk([10,10,12,12,12],[[12,11,10],[12,12,12],[11,10,10],[11,10,10],[10,10,10]]),
    'Peso muerto rumano':mk([10,12,12],[[12,12,12],[10,9,9],[11,10,10]]),
    'Plancha':mk([0,0,0],[[30,25,25],[30,30,30],[30,30,30]])
  }};
}
function lgLoad(){ try{ const x=JSON.parse(localStorage.getItem(LG_KEY)); if(x&&x.d) return x; }catch(e){} let off=null; try{ off=localStorage.getItem('newen.v3.demoOff'); }catch(e){} return MODO_PREVIEW&&!off?lgEjemplo():{ex:false,d:{}}; }
function lgSave(){ try{ localStorage.setItem(LG_KEY,JSON.stringify(S.lg)); }catch(e){} try{ Push.luego(); }catch(e){} }
S.lg=lgLoad(); S.chSel=null; S.chM='peso';

/* Rango de la rutina: "3 × 8–12" → 3 series de 8 a 12 */
function rng(e){
  const m=String(e[1]).match(/^(\d+)\s*×\s*(\d+)(?:\s*[–-]\s*(\d+))?\s*(s|m)?\b/);
  if(!m||m[4]==='m') return null;
  return {sets:+m[1],min:+m[2],max:+(m[3]||m[2]),secs:m[4]==='s'};
}
const isBW=n=>/plancha|flexi|bicho|equilibrio|salt|n[oó]rdico|superman|escalador|fondos|colgarse|perro de caza|peso corporal|bird|dead bug/i.test(n);
function incOf(n){ if(/prensa|jal[oó]n|m[aá]quina|polea/i.test(n)) return 2.5; if(/sentadilla|peso muerto|zancada|puente|hip|b[uú]lgara|step|subida/i.test(n)) return 2; return 1; }
const pTrab=ses=>Math.max(...ses.s.map(x=>x.p||0));
const e1rm=(p,r)=>p*(1+r/30); // Epley

/* Doble progresión: todas las series en el tope del rango → sube; si no → mantén */
function sug(e){
  const r=rng(e), n=e[0], h=S.lg.d[n]||[], bw=isBW(n), u=r.secs?' s':' reps';
  if(!h.length){ const st=bw?null:startW(n,r); if(st) return {t:'new',p:st,txt:'Parte con ~'+kg(st)+' kg'+(/mancuerna|goblet|laterales|hombros sentado/i.test(n)?' (cada mancuerna)':'')+', según los pesos de tu perfil. Busca '+r.max+' reps dejando 2 en reserva.'}; }
  if(!h.length) return {t:'new',p:null,txt:bw?'Haz '+r.sets+' series de '+r.min+(r.min!==r.max?' a '+r.max:'')+u+' con buena técnica.':'Elige un peso con el que llegues a '+r.max+' reps dejando 2 en reserva.'};
  const last=h[h.length-1], p=pTrab(last);
  const full=last.s.length>=r.sets&&last.s.every(x=>x.r>=r.max&&(x.p||0)>=p);
  if(bw){
    if(full) return {t:'up',p:0,txt:r.secs?'Completaste '+r.sets+' × '+r.max+' s. Sube a '+(r.max+5)+' s por serie.':'Completaste el rango. Suma 2 reps o pasa a una variante más difícil.'};
    return {t:'keep',p:0,txt:'Busca llegar a '+r.max+u+' en las '+r.sets+' series.'};
  }
  if(S.pro){ const a=ajuste(e); if(a) return a; }
  if(full) return {t:'up',p:p+incOf(n),txt:'Hiciste '+r.sets+' × '+r.max+' con '+kg(p)+' kg. Hoy sube a '+kg(p+incOf(n))+' kg y vuelve a '+r.min+' reps.'};
  return {t:'keep',p,txt:'Mantén '+kg(p)+' kg y busca '+r.max+' reps en las '+r.sets+' series.'};
}
function logChip(e,i){
  const r=rng(e); if(!r) return '';
  const h=S.lg.d[e[0]]||[], last=h[h.length-1];
  if(last&&last.f===hoyISO()) return '<button type="button" class="stat wchip" data-lglog="'+i+'">✓ Anotado hoy</button>';
  const g=sug(e);
  const t=g.t==='down'?'↘ Baja a '+kg(g.p)+' kg':g.t==='deload'?'🔄 Descarga '+kg(g.p)+' kg':g.t==='new'?(g.p?'🏋️ Parte con '+kg(g.p)+' kg':'🏋️ Anotar series'):g.t==='up'?(g.p?'⬆ Sube a '+kg(g.p)+' kg':r.secs?'⬆ Sube a '+(r.max+5)+' s':'⬆ +2 reps'):(g.p?'🏋️ '+kg(g.p)+' kg':'🏋️ Anotar');
  return '<button type="button" class="stat wchip'+(g.t==='up'?' up':'')+'" data-lglog="'+i+'">'+t+'</button>';
}
function spark(vals){
  if(vals.length<2) return '';
  const lo=Math.min(...vals), hi=Math.max(...vals), sp=(hi-lo)||1;
  const pts=vals.map((v,i)=>(i*100/(vals.length-1)).toFixed(1)+','+(26-(v-lo)/sp*22).toFixed(1)).join(' ');
  return '<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+pts+'"/></svg>';
}
function setRow(j,x,bw,secs){
  return '<div class="set-row nw-lg'+(bw?' bw':'')+'"><span class="set-n">'+(j+1)+'</span>'+
    '<label class="set-in"><input type="number" inputmode="numeric" min="0" step="1" id="lgR'+j+'" value="'+(x.r??'')+'" placeholder="'+(x.ph||'')+'" aria-label="'+(secs?'Segundos':'Repeticiones')+' de la serie '+(j+1)+'"><small>'+(secs?'s':'reps')+'</small></label>'+
    (bw?'':'<span class="set-x">×</span><label class="set-in"><input type="number" inputmode="decimal" min="0" step="0.5" id="lgP'+j+'" value="'+(x.p??'')+'" placeholder="kg" aria-label="Kilos de la serie '+(j+1)+'"><small>kg</small></label>')+'</div>';
}
let LG_I=null;
function openLog(i){
  const e=curDays()[S.day].ex[i], r=rng(e); if(!r) return; LG_I=i;
  const n=e[0], bw=isBW(n), h=S.lg.d[n]||[], last=h[h.length-1], today=last&&last.f===hoyISO(), g=sug(e);
  const base=today?last.s:Array.from({length:g.sets||r.sets},()=>({r:'',p:g.p||'',ph:String(r.max)}));
  const hist=h.slice(-3).reverse().filter(s=>!(today&&s===last)).map(s=>'<span>'+fCorta(s.f)+' · <b>'+s.s.map(x=>x.r).join('·')+'</b>'+(bw?'':' × '+kg(pTrab(s))+' kg')+'</span>').join('');
  openSheet('<h3 class="sim-h" id="nwTecTitle">'+n+'</h3><p class="sim-sub">'+e[1]+(e[3]&&e[3]!=='—'?' · descanso '+e[3]:'')+'</p>'+
    '<p class="sh-tip'+(g.t==='up'?' up':'')+'" style="margin-top:12px">'+(g.t==='up'?'⬆ ':g.t==='down'||g.t==='deload'?'🔄 ':'💡 ')+g.txt+'</p>'+(!S.pro&&ajuste(e)?'<p class="sum-note" style="margin-top:6px">🔒 Con <b>Newen Pro</b>, Newen detecta cuando te estancas y ajusta tu rutina sola. <button type="button" class="nw-link" style="margin:0;padding:0" data-lgpro>Ver Pro</button></p>':'')+
    '<p class="sh-lbl">Tus series de hoy <small>· '+(bw?(r.secs?'segundos':'repeticiones'):'repeticiones y kilos')+'</small></p>'+
    '<div class="sets" id="lgSets">'+base.map((x,j)=>setRow(j,x,bw,r.secs)).join('')+'</div>'+
    '<button type="button" class="reset" id="lgAdd">+ Agregar serie</button>'+
    '<p class="nw-goalnote err" id="lgErr" aria-live="polite"></p>'+
    '<button type="button" class="btn btn-primary btn-block" id="shSave">'+(today?'Guardar cambios':'Guardar')+'</button>'+
    (hist?'<p class="sh-lbl">Sesiones anteriores</p><div class="sh-hist">'+hist+'</div>':'')+
    (h.length>=2?'<div class="sh-pr">'+spark(h.map(s=>bw?Math.max(...s.s.map(x=>x.r)):pTrab(s)))+'<button type="button" class="nw-link" style="margin:0" data-lgchart="'+n+'">Ver progreso ›</button></div>':''));
}
function saveLog(){
  const e=curDays()[S.day].ex[LG_I], r=rng(e), n=e[0], bw=isBW(n), s=[];
  $$('#lgSets .set-row').forEach((_,j)=>{ const rr=parseInt(($('#lgR'+j)||{}).value,10), pp=bw?0:parseFloat(String(($('#lgP'+j)||{}).value).replace(',','.'));
    if(rr>0&&(bw||pp>=0)) s.push({r:rr,p:bw?0:pp}); });
  if(!s.length){ $('#lgErr').textContent=bw?'Anota al menos una serie.':'Anota al menos una serie con reps y kilos.'; return; }
  const h=S.lg.d[n]=S.lg.d[n]||[], last=h[h.length-1];
  if(last&&last.f===hoyISO()) last.s=s; else h.push({f:hoyISO(),s});
  S.done[S.sport+S.mode+S.day+'-'+LG_I]=true; lgSave(); closeTec(); renderDay(); renderAvance();
  const g=sug(e); toast(g.t==='up'&&g.p?'Guardado. La próxima vez: '+kg(g.p)+' kg 💪':'Guardado ✓');
}
let tt;
function toast(m){ const t=$('#toast'); if(!t) return; t.textContent=m; t.classList.add('show'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('show'),2800); }

/* ---------- Tú → Avance: gráfico por ejercicio, historial y estadísticas Pro ---------- */
function chartSVG(pts,unit){
  const W=300,H=150,L=34,R=12,T=12,B=22, ys=pts.map(p=>p.y);
  let lo=Math.min(...ys), hi=Math.max(...ys); const pad=Math.max((hi-lo)*.2,1); lo=Math.max(0,Math.floor(lo-pad)); hi=Math.ceil(hi+pad); if((hi-lo)%2) hi++;
  const x=i=>L+i*(W-L-R)/(pts.length-1), y=v=>T+(hi-v)*(H-T-B)/(hi-lo);
  const ticks=[lo,(lo+hi)/2,hi], line=pts.map((p,i)=>x(i).toFixed(1)+','+y(p.y).toFixed(1)).join(' ');
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Progreso en '+unit+'">'+
    ticks.map(t=>'<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(t).toFixed(1)+'" y2="'+y(t).toFixed(1)+'"/><text class="ax" x="'+(L-5)+'" y="'+(y(t)+3).toFixed(1)+'" text-anchor="end">'+kg(t)+'</text>').join('')+
    '<polygon class="ar" points="'+x(0)+','+(H-B)+' '+line+' '+x(pts.length-1)+','+(H-B)+'"/><polyline class="ln" points="'+line+'"/>'+
    pts.map((p,i)=>'<circle class="dot" cx="'+x(i).toFixed(1)+'" cy="'+y(p.y).toFixed(1)+'" r="'+(i===pts.length-1?4.5:3)+'"/>').join('')+
    '<text class="ax" x="'+x(0)+'" y="'+(H-6)+'" text-anchor="start">'+pts[0].l+'</text><text class="ax" x="'+x(pts.length-1)+'" y="'+(H-6)+'" text-anchor="end">'+pts[pts.length-1].l+'</text></svg>';
}
function renderAvance(){
  const tabs=$('#chTabs'), box=$('#chBox'), cap=$('#chCap'), m2=$('#chEx2'), note=$('#chNote'), exTag=$('#chEx'), pr=$('#prList'), prc=$('#prCount');
  if(!tabs) return;
  const names=Object.keys(S.lg.d).filter(n=>S.lg.d[n].length);
  if(exTag){ exTag.hidden=!S.lg.ex; }
  if(!names.length){ tabs.innerHTML=''; m2.innerHTML=''; cap.textContent=''; box.innerHTML='<p class="ch-empty">Anota tus series en la rutina (botón 🏋️ de cada ejercicio) y aquí verás tu progreso.</p>'; note.innerHTML=''; pr.innerHTML=''; if(prc) prc.textContent=''; return; }
  if(!names.includes(S.chSel)) S.chSel=names.slice().sort((a,b)=>S.lg.d[b].length-S.lg.d[a].length)[0];
  tabs.innerHTML='<label class="nw-sel"><span class="sr-only">Ejercicio</span><select id="lgSel">'+names.map(n=>'<option'+(n===S.chSel?' selected':'')+'>'+n+'</option>').join('')+'</select></label>';
  const n=S.chSel, h=S.lg.d[n], bw=isBW(n);
  if(!S.pro&&S.chM!=='peso') S.chM='peso';
  const M={peso:bw?'Mejor serie':'Peso',rm:'1RM estimado',vol:'Volumen'};
  m2.innerHTML=Object.entries(M).filter(([k])=>!(bw&&k==='rm')).map(([k,l])=>'<button type="button" data-lgm="'+k+'" aria-pressed="'+(S.chM===k)+'">'+l+(k!=='peso'?(!S.pro?' <small>🔒 Pro</small>':t7()):'')+'</button>').join('');
  const val=s=>S.chM==='rm'?Math.max(...s.s.map(x=>e1rm(x.p,x.r))):S.chM==='vol'?s.s.reduce((a,x)=>a+x.r*(x.p||1),0):(bw?Math.max(...s.s.map(x=>x.r)):pTrab(s));
  const unit=S.chM==='vol'?(bw?'reps totales':'kg totales'):bw?'reps o segundos':'kg';
  const last=h[h.length-1], first=h[0];
  cap.innerHTML='<b>'+h.length+' sesiones</b> · última '+fCorta(last.f)+': '+last.s.map(x=>x.r).join('·')+(bw?'':' × '+kg(pTrab(last))+' kg')+(h.length>1&&!bw?' · <b>'+(pTrab(last)-pTrab(first)>=0?'+':'')+kg(pTrab(last)-pTrab(first))+' kg</b> desde la 1.ª':'');
  box.innerHTML=h.length<2?'<p class="ch-empty">Registra 2 sesiones de este ejercicio para ver el gráfico.</p>':chartSVG(h.map(s=>({y:val(s),l:fCorta(s.f)})),unit);
  const e=[n,(()=>{ for(const k of D.order){ const p=P[k]; for(const d of (p.modes?[].concat(...Object.values(p.modes)):p.days)) for(const x of d.ex) if(x[0]===n) return x[1]; } return '3 × 8–12'; })()];
  const g=rng(e)?sug(e):null;
  const rows=h.slice().reverse().map(s=>'<li>'+fCorta(s.f)+' · '+s.s.map(x=>x.r).join(' · ')+(bw?(rng(e)&&rng(e).secs?' s':' reps'):' reps × '+kg(pTrab(s))+' kg')+'</li>');
  note.innerHTML=(g?'<span class="sh-tip'+(g.t==='up'?' up':'')+'" style="display:block;margin-bottom:8px">'+(g.t==='up'?'⬆ ':'💡 ')+'Próxima vez: '+g.txt+'</span>':'')+
    '<details class="starter-quick" style="margin-top:4px;padding-top:6px"><summary>Historial ('+h.length+')</summary><ul class="trend-list">'+rows.join('')+'</ul></details>'+
    (S.lg.ex?'<p style="margin-top:6px">Incluye un historial de ejemplo. <button type="button" class="reset" style="margin:0;padding:2px" data-lgclear>Borrar ejemplo</button></p>':'');
  // Récords (Pro)
  if(prc) prc.textContent=S.pro?names.length+' ejercicios'+(betaPro().on?' · ⏳ Diciembre':''):'Pro';
  const recs=names.map(nm=>{ const hh=S.lg.d[nm], b=isBW(nm);
    const best=b?Math.max(...hh.flatMap(s=>s.s.map(x=>x.r))):Math.max(...hh.map(pTrab));
    const rm=b?null:Math.max(...hh.flatMap(s=>s.s.map(x=>e1rm(x.p,x.r))));
    return '<div class="pr-row"><div><b>'+nm+'</b><small>'+(b?'Mejor serie: '+best:'Récord: '+kg(best)+' kg · 1RM estimado '+kg(rm)+' kg')+'</small></div>'+spark(hh.map(s=>b?Math.max(...s.s.map(x=>x.r)):pTrab(s)))+'</div>'; }).join('');
  pr.innerHTML=S.pro?recs:'<p class="sum-note">Tus récords, el 1RM estimado y el volumen de cada ejercicio vienen con <b>Newen Pro</b>.</p><button type="button" class="btn btn-pro btn-block" style="margin-top:10px" data-lgpro>Ver Newen Pro</button>';
}
document.addEventListener('click',e=>{
  const lg=e.target.closest('[data-lglog]'); if(lg){ openLog(+lg.dataset.lglog); return; }
  if(e.target.closest('#lgAdd')){ const c=$('#lgSets'), j=c.querySelectorAll('.set-row').length, ex=curDays()[S.day].ex[LG_I], r=rng(ex), prev=$('#lgP'+(j-1));
    c.insertAdjacentHTML('beforeend',setRow(j,{r:'',p:prev?prev.value:'',ph:String(r.max)},isBW(ex[0]),r.secs)); return; }
  if(e.target.closest('#shSave')){ saveLog(); return; }
  const ch=e.target.closest('[data-lgchart]'); if(ch){ S.chSel=ch.dataset.lgchart; closeTec(); go('tu','avance'); renderAvance(); return; }
  const mm=e.target.closest('[data-lgm]'); if(mm){ if(mm.dataset.lgm!=='peso'&&!S.pro){ openPro(); return; } S.chM=mm.dataset.lgm; renderAvance(); return; }
  if(e.target.closest('[data-lgpro]')){ openPro(); return; }
  if(e.target.closest('[data-lgclear]')){ Object.keys(S.lg.d).forEach(k=>{ S.lg.d[k]=S.lg.d[k].filter(s=>!s.ex); if(!S.lg.d[k].length) delete S.lg.d[k]; }); S.lg.ex=false; lgSave(); renderAvance(); renderDay(); toast('Historial de ejemplo borrado'); return; }
});
document.addEventListener('change',e=>{ if(e.target.id==='lgSel'){ S.chSel=e.target.value; renderAvance(); } });

/* ---------- Perfil de prueba + Pro (solo vista previa) ---------- */
const PF_KEY='newen.v3.perfil', DEMO_OFF='newen.v3.demoOff';
const DEMO={sex:'h',gen:'hombre',loc:'gym',name:'Diego',age:31,weight:82,height:178,waist:90,exp:'poco',expTime:'lt6',split:'full',lifts:{lSq:40,lBp:35,lRow:30,lDl:50,lOhp:10},
  freq:3,sched:[0,2,4],start:'2026-11-02',ptime:60,pslot:'tarde',equip:['db'],goals:['bajar','gluteos'],pain:[],sleep:'regular',stress:'medio',
  fStyle:'todo',fAllergy:['lactosa'],fDislike:['brocoli'],parq:[],
  meas:[{f:diasAtras(13),w:83.4,c:92},{f:diasAtras(6),w:82.6,c:91},{f:diasAtras(0),w:82,c:90}],demo:true};
function pfLoad(){ try{ const x=JSON.parse(localStorage.getItem(PF_KEY)); if(x&&x.name!==undefined) return x; if(localStorage.getItem(DEMO_OFF)) return null; }catch(e){} return MODO_PREVIEW?JSON.parse(JSON.stringify(DEMO)):null; }
function pfSave(){ try{ localStorage.setItem(PF_KEY,JSON.stringify(S.user)); }catch(e){} }
const GOALS_TXT={bajar:'Bajar de peso',gluteos:'Ganar músculo',cintura:'Abdomen marcado',tonificar:'Brazos y pecho',energia:'Más energía',nose:'Probar',gluteo:'Glúteos más grandes'};
const GOALS_TXT_M={cintura:'Menos cintura',tonificar:'Brazos firmes'};
const goalName=(g,u)=>(((u||S.user||{}).sex==='m'&&GOALS_TXT_M[g])||GOALS_TXT[g]||g);
/* Objetivos según sexo (los valores mueven la rutina; solo cambian los textos y "glúteos") */
const GOAL_SET={
  h:[['bajar','🔥','Bajar de peso','Perder grasa'],['gluteos','💪','Ganar músculo','Más volumen y fuerza'],['cintura','🎯','Abdomen marcado','Core fuerte y firme'],['tonificar','🦾','Brazos y pecho','Más tren superior'],['energia','🔋','Más energía','Sentirme mejor'],['nose','🤔','Todavía no sé','Quiero probar']],
  m:[['gluteo','🍑','Glúteos más grandes','Levantar y dar forma'],['cintura','⏳','Menos cintura','Abdomen y cintura firmes'],['bajar','🔥','Bajar de peso','Perder grasa'],['tonificar','💪','Brazos firmes','Tonificar brazos y espalda'],['energia','🔋','Más energía','Sentirme mejor'],['nose','🤔','Todavía no sé','Quiero probar']]
};
const GOAL_MAX=3;
function goalCount(){ const box=$('#goalsBox'); if(!box) return; const all=$$('#goalsBox input[name="goal"]'), n=all.filter(x=>x.checked).length;
  all.forEach(x=>{ x.disabled=!x.checked&&n>=GOAL_MAX; });
  const c=$('#goalCount'); if(c){ c.textContent=n>=GOAL_MAX?'Listo: elegiste 3 de 3. Para cambiar uno, primero desmarca otro.':'Elige hasta 3 · '+n+' de 3'; c.classList.toggle('full',n>=GOAL_MAX); } }
function renderGoals(sex,keep){ const box=$('#goalsBox'); if(!box) return;
  const prev=keep||$$('#goalsBox input[name="goal"]:checked').map(x=>x.value), set=GOAL_SET[sex==='m'?'m':'h'];
  const conv=prev.map(v=>sex==='m'&&v==='gluteos'?'gluteo':sex!=='m'&&v==='gluteo'?'gluteos':v).filter(v=>set.some(o=>o[0]===v)).slice(0,GOAL_MAX);
  box.innerHTML=set.map(([v,ic,t,d])=>'<label class="goal"><input type="checkbox" name="goal" value="'+v+'"'+(conv.includes(v)?' checked':'')+'><span><i aria-hidden="true">'+ic+'</i><b>'+t+'</b><small>'+d+'</small></span></label>').join('');
  goalCount(); }
document.addEventListener('change',e=>{ if(!e.target.matches('#goalsBox input[name="goal"]')) return;
  const n=$$('#goalsBox input[name="goal"]:checked').length;
  if(n>GOAL_MAX){ e.target.checked=false; toast('Puedes elegir hasta 3 objetivos'); }
  goalCount(); });
document.addEventListener('change',e=>{ if(e.target.matches('#profileForm input[name="sex"]')) renderGoals(e.target.value); });
setTimeout(()=>{ try{ if(S.mine.length>1&&(S.view==='gym'||S.view===S.sport)){ const c=comboPref(); S.view=c; if(c==='mix'){ S.sport='mix'; S.day=0; } renderMine(); renderDay(); } }catch(e){ console.error(e); } },50);
setTimeout(()=>{ try{ if(!$$('#goalsBox input').length) renderGoals((S.user&&S.user.sex)||S.sexPrev||'h',(S.user&&S.user.goals)||[]); }catch(e){ console.error(e); } },0);
const SLOT_TXT={manana:'mañana',tarde:'tarde',noche:'noche'};
const FOOD_TXT={lactosa:'lactosa',gluten:'gluten',frutos:'frutos secos',huevo:'huevo',pescado:'pescados',soya:'soya',pollo:'pollo',roja:'carne roja',legumbres:'legumbres',palta:'palta',platano:'plátano',avena:'avena',brocoli:'brócoli'};
const fechaLarga=iso=>{ const d=new Date(iso+'T12:00:00'); return d.toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long'}).replace(',',''); };
function calc(u){ // Mifflin-St Jeor (con ajuste por sexo)
  const bmr=10*u.weight+6.25*u.height-5*u.age+(u.sex==='m'?-161:5), act=u.freq<=2?1.375:u.freq<=4?1.55:1.725;
  const b=u.goals.includes('bajar'), g=u.goals.includes('gluteos')||(u.goals.includes('gluteo')&&!u.goals.includes('cintura')), adj=b&&g?-250:b?-500:g?250:0;
  const piso=Math.max(u.sex==='m'?1200:1500,Math.round(bmr)); // nunca recomendamos comer menos que esto
  return {kcal:Math.max(piso,Math.round((bmr*act+adj)/50)*50), prot:Math.round(u.weight*1.8)};
}
function pfFill(u){
  const f=$('#profileForm'); if(!f||!u) return;
  const setV=(id,v)=>{ const el=$('#'+id); if(el) el.value=v??''; };
  setV('pName',u.name); setV('pAge',u.age); setV('pWeight',u.weight); setV('pHeight',u.height); setV('pWaist',u.waist); setV('pStart',u.start);
  Object.entries(u.lifts||{}).forEach(([k,v])=>setV(k,v));
  const radio=(n,v)=>{ const el=f.querySelector('input[name="'+n+'"][value="'+v+'"]'); if(el) el.checked=true; };
  ['sex','exp','expTime','split','freq','ptime','pslot','sleep','stress','fStyle'].forEach(n=>radio(n,u[n])); radio('gen',u.gen||'nodecir'); radio('loc',u.loc||'gym');
  const checks=(n,arr)=>f.querySelectorAll('input[name="'+n+'"]').forEach(el=>el.checked=(arr||[]).map(String).includes(el.value));
  renderGoals(u.sex||'h',u.goals||[]);
  ['equip','pain','fAllergy','fDislike','parq','sched'].forEach(n=>checks(n,u[n])); radio('rutOwn',u.rutOwn||'nw'); try{ rutVis(); }catch(e){}
  radio('pfCy',CY.on&&!CY.off?'si':'no'); setV('pfCyIni',CY.ini||''); setV('pfCyLen',CY.len||28); setV('pfCyPer',CY.per||5);
  const ci=$('#pfCyIni'); if(ci) ci.max=hoyISO();
  histFill(u);
}
/* ---------- Perfil (Pro): ¿qué has entrenado? Preguntas por deporte ---------- */
const HIST_TEAM=['futbol','padel','tenis','basquet'];
function histField(k,f,label,ph,min,max,step,opt,val){ return '<label class="field"><span>'+label+(opt?' <em>opcional</em>':'')+'</span><input type="number" inputmode="decimal" name="hs_'+k+'_'+f+'" min="'+min+'" max="'+max+'" step="'+(step||1)+'" placeholder="'+ph+'" value="'+(val??'')+'"></label>'; }
function histBlock(k,h){ h=h||{}; const p=P[k], nm=p.name.toLowerCase(), fs=(l,inner)=>'<fieldset class="field-group"><legend>'+l+'</legend>'+inner+'</fieldset>', R=(f,o,def)=>radios('hs_'+k+'_'+f,o,h[f]??def);
  let x=fs('¿Cuánto tiempo has practicado '+nm+'?',R('lvl',LVL,'menos1'));
  if(HIST_TEAM.includes(k)) x+=fs('¿Cuántos días a la semana juegas (o jugabas)?',R('days',{1:'1',2:'2',3:'3',4:'4',5:'5 o más'},2))+fs('¿Cómo juegas (o jugabas)?',R('comp',{rec:'Por diversión',comp:'En liga o torneos'},'rec'))+fs('¿Hacías preparación física aparte (fuerza, trote, ejercicios)?',R('prep',{si:'Sí',no:'No'},'no'));
  if(k==='running') x+=fs('¿Cuántas veces a la semana sales a correr?',R('days',{2:'2',3:'3',4:'4',5:'5 o más'},3))+'<div class="field-row-3">'+histField(k,'kmW','Km a la semana','Ej. 15',0,200,.5,0,h.kmW)+histField(k,'long','Tu salida más larga del último mes (km)','Ej. 8',0,60,.5,1,h.long)+'<label class="field"><span>Tu ritmo de siempre <em>opcional · min/km</em></span><input type="text" inputmode="numeric" name="hs_running_pace" maxlength="5" placeholder="Ej. 6:30" value="'+(h.pace?mmss(h.pace):'')+'"></label></div>';
  if(k==='ruta') x+=fs('¿Cuántas veces a la semana sales a rodar?',R('days',{1:'1',2:'2',3:'3',4:'4',5:'5 o más'},2))+'<div class="field-row-3">'+histField(k,'kmW','Km a la semana','Ej. 80',0,1500,1,0,h.kmW)+histField(k,'long','Tu salida más larga (km)','Ej. 50',0,400,1,1,h.long)+histField(k,'speed','Velocidad promedio (km/h)','Ej. 25',0,60,.5,1,h.speed)+'</div>';
  if(k==='mtb') x+=fs('¿Cuántas veces a la semana sales a la montaña?',R('days',{1:'1',2:'2',3:'3',4:'4 o más'},2))+fs('¿Qué terreno haces?',R('terr',{suave:'Senderos suaves',tec:'Bajadas técnicas',dh:'Downhill'},'suave'))+'<div class="field-row-3">'+histField(k,'hrs','Horas a la semana en la bici','Ej. 4',0,40,.5,0,h.hrs)+histField(k,'long','Tu salida más larga (km)','Ej. 25',0,200,1,1,h.long)+'</div>';
  return '<div class="hist-sp" data-hsp="'+k+'" hidden><p class="hist-h">'+p.icon+' '+p.name+'</p>'+x+'</div>'; }
function histFill(u){
  const box=$('#histSports'), qs=$('#histQs'); if(!box||!qs) return;
  const h=(u&&u.hist)||{sp:['gym'],d:{}};
  box.innerHTML=D.order.map(k=>'<label class="pill"><input type="checkbox" name="hsSp" value="'+k+'"'+((h.sp||[]).includes(k)?' checked':'')+'><span>'+P[k].icon+' '+P[k].name+'</span></label>').join('');
  qs.innerHTML=D.order.filter(k=>k!=='gym').map(k=>histBlock(k,(h.d||{})[k])).join('');
  histVis(); }
function histVis(){
  const hb=$('#histBox'), eb=$('#expBox'), on=S.pro&&S.exp!=='nunca'; const hs=$('#histSports'); if(hb&&hs&&!hs.children.length){ histFill(S.user); return; }
  if(hb) hb.hidden=!on;
  const sel=$$('#histSports input[name=hsSp]:checked').map(x=>x.value);
  $$('#histQs [data-hsp]').forEach(b=>b.hidden=!on||!sel.includes(b.dataset.hsp));
  if(eb) eb.hidden=S.exp==='nunca'||(S.pro&&!sel.includes('gym'));
  const eh=$('#expBoxH'); if(eh) eh.hidden=!on; }
document.addEventListener('change',e=>{ if(e.target.matches('#histSports input')) histVis(); });
function histRead(){
  const f=$('#profileForm'), sp=$$('#histSports input[name=hsSp]:checked').map(x=>x.value), d={}; let bad='';
  const rv=n=>{ const el=f.querySelector('input[name="'+n+'"]:checked'); return el?el.value:''; }, nv=n=>{ const el=f.querySelector('input[name="'+n+'"]'); const x=el?parseFloat(String(el.value).replace(',','.')):NaN; return isNaN(x)||x<=0?null:x; };
  sp.filter(k=>k!=='gym').forEach(k=>{ const o={lvl:rv('hs_'+k+'_lvl')||'menos1',days:+rv('hs_'+k+'_days')||2};
    if(HIST_TEAM.includes(k)){ o.comp=rv('hs_'+k+'_comp')||'rec'; o.prep=rv('hs_'+k+'_prep')||'no'; }
    if(k==='running'){ o.kmW=nv('hs_running_kmW'); o.long=nv('hs_running_long'); const t=(f.querySelector('input[name="hs_running_pace"]').value||'').trim();
      if(t){ const m=t.match(/^(\d{1,2})[:.,](\d{2})$/)||t.match(/^(\d{1,2})$/); const sec=m?(+m[1])*60+(+(m[2]||0)):NaN; if(!m||+(m[2]||0)>59||sec<150||sec>1200) bad='Escribe tu ritmo de running como minutos:segundos, por ejemplo 6:30.'; else o.pace=sec; }
      if(!o.kmW) bad=bad||'Anota cuántos km corres (o corrías) a la semana.'; }
    if(k==='ruta'){ o.kmW=nv('hs_ruta_kmW'); o.long=nv('hs_ruta_long'); o.speed=nv('hs_ruta_speed'); if(!o.kmW) bad=bad||'Anota cuántos km haces (o hacías) en ruta a la semana.'; }
    if(k==='mtb'){ o.terr=rv('hs_mtb_terr')||'suave'; o.hrs=nv('hs_mtb_hrs'); o.long=nv('hs_mtb_long'); if(!o.hrs) bad=bad||'Anota cuántas horas andas (o andabas) en montaña a la semana.'; }
    d[k]=o; });
  const r={sp,d}; if(bad) r.bad=bad; return r; }
/* Lo nuevo del perfil se pasa al mini perfil de los deportes que ya elegiste */
function histToProf(){ if(!S.pro) return; let ch=false;
  sports().forEach(k=>{ const h=histOf(k), pr=S.prof[k]; if(!h||!pr) return; const days=Math.min(4,Math.max(1,+h.days||pr.days));
    if(pr.lvl!==h.lvl||pr.days!==days||(h.prep&&pr.prep!==h.prep)){ pr.lvl=h.lvl; if(pr.days!==days){ pr.days=days; S.plan=null; } if(h.prep) pr.prep=h.prep; ch=true; } });
  if(ch) renderDay(); }
function pfRead(){
  const f=$('#profileForm'), v=n=>{ const el=f.querySelector('input[name="'+n+'"]:checked'); return el?el.value:''; }, vs=n=>Array.from(f.querySelectorAll('input[name="'+n+'"]:checked')).map(x=>x.value);
  const num=id=>{ const x=parseFloat(String($('#'+id).value).replace(',','.')); return isNaN(x)?null:x; };
  const lifts={}; ['lSq','lBp','lRow','lDl','lOhp'].forEach(id=>{ const x=num(id); if(x) lifts[id]=x; });
  const hist=(S.pro&&v('exp')&&v('exp')!=='nunca')?histRead():((S.user&&S.user.hist)||null);
  return {hist,sex:v('sex')||'h',gen:v('gen')||'nodecir',name:$('#pName').value.trim(),age:num('pAge'),weight:num('pWeight'),height:num('pHeight'),waist:num('pWaist'),exp:v('exp'),rutOwn:v('exp')==='nunca'?'nw':(v('rutOwn')||'nw'),expTime:v('expTime'),split:v('split'),lifts,
    freq:+v('freq'),sched:vs('sched').map(Number),start:$('#pStart').value,ptime:+v('ptime'),pslot:v('pslot'),equip:vs('equip'),goals:vs('goal'),pain:vs('pain'),sleep:v('sleep'),stress:v('stress'),
    loc:v('loc')||'gym',fStyle:v('fStyle'),fAllergy:vs('fAllergy'),fDislike:vs('fDislike'),parq:vs('parq'),meas:(S.user&&S.user.meas)||[],demo:false,fromDemo:!!(S.user&&(S.user.demo||S.user.fromDemo))};
}
function renderPerfil(){
  const u=S.user, form=$('#profileForm'), card=$('#planCard'), mini=$('#profileMini');
  const hh=$('#heroH1'); if(hh) hh.innerHTML=(u&&u.gen==='mujer'?'Bienvenida':u&&u.gen==='hombre'?'Bienvenido':'Te damos la bienvenida')+' a <em>Newen</em>';
  const ht=$('#heroTag'); if(ht){ ht.hidden=!u; if(u) ht.textContent='👋 Hola, '+(u.name||'')+(S.pro?' · ⭐ Pro':''); }
  const ps=$('#prefSummary');
  if(ps&&u){ const st={todo:'Como de todo',vegetariana:'Vegetariano',vegana:'Vegano'}[u.fStyle]||'Como de todo';
    ps.textContent=st+(u.fAllergy.length?' · sin '+u.fAllergy.map(x=>FOOD_TXT[x]).join(', '):'')+(u.fDislike.length?' · no me gusta: '+u.fDislike.map(x=>FOOD_TXT[x]).join(', '):''); }
  if(!u||S.pfEdit){ if(form) form.hidden=false; if(card) card.hidden=true; if(mini) mini.hidden=true; renderTiles(); return; }
  const c=calc(u), days=u.sched.slice().sort().map(d=>WD[d]).join(', ');
  card.innerHTML='<span class="pl-tag">'+(u.demo?'Perfil de prueba':'Tu plan')+'</span><h3>'+(u.name||'Tu')+', tu plan está listo</h3>'+
    '<p class="plan-goal">Objetivo: <b>'+(u.goals.map(g=>goalName(g,u)).join(' + ')||'Empezar')+'</b></p>'+
    '<ul class="plan-list"><li>'+u.freq+' días: '+days+' · '+(u.ptime===60?'1 hora':u.ptime+' min')+' · '+SLOT_TXT[u.pslot]+'</li>'+
    '<li>Rutina: '+(hasGym()?ensureGym().info:'sin gym: tus días de fuerza salen de '+sports().map(k=>P[k].icon+' '+P[k].name).join(' y ')+'.')+'</li>'+
    '<li>Calorías estimadas: <b>~'+clp(c.kcal)+' kcal</b> al día</li><li>Proteína: <b>'+c.prot+' g</b> al día (1,8 g por kilo)</li>'+(u.sex==='m'?'<li>Rutina ajustada para mujer: descansos un poco más cortos y más trabajo de cadera y rodilla</li>':'')+
    (sports().length?'<li>Deportes: '+sports().map(k=>P[k].icon+' '+P[k].name).join(' y ')+'</li>':'')+'</ul>'+
    (u.parq.length?'<p class="plan-alert">Marcaste algo en tu salud: consulta con tu médico antes de empezar.</p>':'')+
    '<details class="plan-more"><summary>Cómo lo calculamos</summary><p class="sum-note">Fórmula de Mifflin-St Jeor con tu edad, peso y estatura, ajustada a tus días de entrenamiento y tu objetivo. Es una estimación, no una indicación médica.</p></details>'+
    '<div class="plan-actions"><a class="btn btn-primary" href="#rutina">Ver mi rutina</a><button type="button" class="btn btn-ghost" data-pfedit>Editar perfil</button></div>';
  card.hidden=false; form.hidden=true; mini.hidden=true; renderTiles();
}
function renderTiles(){
  const t=$('#progTiles'); if(!t) return; const m=(S.user&&S.user.meas)||[];
  if(!m.length){ t.innerHTML=''; t.hidden=true; return; } t.hidden=false;
  const tile=(ic,lab,key,unit)=>{ const xs=m.filter(x=>x[key]!=null), l=xs[xs.length-1]; if(!l) return '<div class="ptile empty"><i>'+ic+'</i><b>—</b><span>'+lab+'</span></div>';
    const d=xs.length>1?l[key]-xs[0][key]:0;
    return '<div class="ptile"><i aria-hidden="true">'+ic+'</i><b>'+fmt(l[key])+' <small>'+unit+'</small></b><span>'+lab+' · '+fCorta(l.f)+'</span>'+spark(xs.map(x=>x[key]))+(xs.length>1?'<em>'+(d>0?'+':'')+fmt(Math.round(d*10)/10)+' '+unit+' desde el '+fCorta(xs[0].f)+'</em>':'')+'</div>'; };
  t.innerHTML=tile('⚖️','Peso','w','kg')+tile('📏','Cintura','c','cm');
}
document.addEventListener('submit',e=>{
  if(e.target.id!=='profileForm') return; e.preventDefault();
  const u=pfRead(), err=$('#formError');
  if(!u.age||!u.weight||!u.height){ err.textContent='Completa edad, peso y estatura para calcular tus calorías.'; return; }
  if(!u.goals.length){ err.textContent='Elige al menos un objetivo.'; return; }
  if(u.goals.length>GOAL_MAX){ err.textContent='Elige hasta 3 objetivos.'; return; }
  const f=$('#profileForm'), cyOn=u.sex==='m'&&(f.querySelector('input[name="pfCy"]:checked')||{}).value==='si';
  if(cyOn){ const ini=$('#pfCyIni').value; if(!ini||ini>hoyISO()){ err.textContent='Elige el día en que empezó tu última regla (o marca “No, gracias”).'; return; }
    CY=Object.assign(CY,{on:true,off:false,ini,len:Math.min(40,Math.max(21,+$('#pfCyLen').value||28)),per:Math.min(8,Math.max(2,+$('#pfCyPer').value||5))}); cySave(CY); }
  else if(u.sex==='m'&&CY.on){ CY.on=false; CY.off=true; cySave(CY); }
  if(u.sched.length) u.freq=Math.min(6,u.sched.length); else u.sched=(PATTERN[u.freq]||[0,2,4]).slice();
  if(u.sched.length>6){ err.textContent='Deja al menos 1 día de descanso a la semana.'; return; }
  if(S.pro&&u.exp!=='nunca'&&u.hist&&!u.hist.sp.length){ err.textContent='Marca al menos un deporte que hayas entrenado.'; return; }
  if(u.hist&&u.hist.bad){ err.textContent=u.hist.bad; return; } if(u.hist) delete u.hist.bad;
  S.day=0;
  err.textContent=''; S.user=u; S.pfEdit=false; pfSave(); S.exp=u.exp||'nunca'; GYM.g=null; histToProf(); applyExp(); renderMine(); renderPerfil(); renderHoy(); renderMsg(); window.scrollTo({top:0,behavior:'instant'}); toast('Perfil guardado ✓'); avisoCuenta('rutina');
});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-pfedit]')||e.target.closest('#showProfile')){ S.pfEdit=true; pfFill(S.user); renderPerfil(); return; }
  if(e.target.closest('#mSave')){ const w=parseFloat(String($('#mW').value).replace(',','.')), c=parseFloat(String($('#mC').value).replace(',','.'));
    if(isNaN(w)&&isNaN(c)){ toast('Anota tu peso o tu cintura'); return; }
    if(!S.user){ toast('Primero arma tu perfil'); return; }
    const m=S.user.meas, x={f:hoyISO(),w:isNaN(w)?null:w,c:isNaN(c)?null:c}, last=m[m.length-1];
    if(last&&last.f===x.f){ if(x.w!=null) last.w=x.w; if(x.c!=null) last.c=x.c; } else m.push(x);
    if(x.w!=null) S.user.weight=x.w; pfSave(); $('#mW').value=''; $('#mC').value=''; renderTiles(); toast('Medidas guardadas ✓'); }
});
function perfilInit(){
  const sp=$('#profSched'); if(sp) sp.innerHTML=WD.map((d,i)=>'<label class="pill"><input type="checkbox" name="sched" value="'+i+'"><span>'+d+'</span></label>').join('');
  S.user=pfLoad(); S.pfEdit=false;
  if(S.user){ pfFill(S.user); S.exp=S.user.exp||'nunca'; }
  if(S.user&&(S.user.demo||S.user.fromDemo)){ // Perfil de prueba: Newen Pro activo con 2 deportes
    S.prof={padel:{lvl:'menos1',days:1,goals:['prevenir']},running:{lvl:'nuevo',days:2,goals:['rendir','prevenir']}};
    S.mine=['gym','padel','running']; S.pro=true; S.photos=10; S.proClosed=true; $('#nwPlanTxt').textContent='Pro';
    $$('[data-habit="agua"]').forEach(c=>c.checked=true); ring();
    renderPro(); renderMine(); renderSports(); renderCal(); renderAvance();
  }
  renderPerfil(); renderCal();
}

/* ---------- Botones que faltaban (Beta 3) ---------- */
function openEl(id){ const sh=$('#'+id); if(!sh) return; sh.hidden=false; requestAnimationFrame(()=>sh.classList.add('on')); }
function closeEl(id){ const sh=$('#'+id); if(!sh) return; sh.classList.remove('on'); sh.hidden=true; }
async function copyTxt(txt,ok){ try{ await Promise.race([navigator.clipboard.writeText(txt),new Promise((_,r)=>setTimeout(()=>r(0),1200))]); toast(ok); return true; }catch(e){ return false; } }

/* Compartir: plantillas 9:16 estilo Strava, por día (Beta 3) */
S.shMode='dia'; S.shDesign=0; S.shTpl='ruta'; S.shDate=null; S.shTitle=''; S.shTitleFor=null; S.shTop=null; S.shLado=true; S.shInk='claro'; S.shPhoto=null;
const DESIGNS=[
  {n:'Lima',bg:['#2B3238','#121417'],ac:'#A3E635',fg:'#ECEFF1',sub:'#9AA4AD'},
  {n:'Noche',bg:['#15181C','#000000'],ac:'#FFFFFF',fg:'#FFFFFF',sub:'#8A9199'},
  {n:'Claro',bg:['#F4F7EE','#DDE8CC'],ac:'#3F6212',fg:'#14171A',sub:'#4B5563'},
  {n:'Atardecer',bg:['#FF8A4C','#6D1B58'],ac:'#FFE08A',fg:'#FFFFFF',sub:'#FFE1D2'},
  {n:'Océano',bg:['#0EA5E9','#0B2545'],ac:'#A5F3FC',fg:'#FFFFFF',sub:'#CDEBFA'},
  {n:'Morado Pro',bg:['#3B2F7A','#141026'],ac:'#C9C1FF',fg:'#FFFFFF',sub:'#B9B2E6',pro:1},
  {n:'Transparente',clear:1},
  {n:'📷 Tu foto',photo:1}
];
const SH_TPL=[['ruta','〰️ Ruta'],['stats','🔢 Stats'],['lista','📋 Lista']];
function shPal(){ const D=DESIGNS[S.shDesign]; if(!D.clear&&!D.photo) return D;
  return S.shInk==='oscuro'?{fg:'#111418',ac:'#111418',sub:'#2E343B',sh:'rgba(255,255,255,.6)'}:{fg:'#FFFFFF',ac:'#A3E635',sub:'#EEF1F3',sh:'rgba(0,0,0,.6)'}; }
const shOverlay=()=>{ const D=DESIGNS[S.shDesign]; return !!(D.clear||D.photo); };
function shDates(){ const s=new Set(); Object.values(S.lg.d).forEach(h=>h.forEach(x=>s.add(x.f))); return [...s].sort().reverse(); }
const shFecha=(iso,o)=>{ if(iso===hoyISO()) return 'Hoy'; if(iso===diasAtras(1)) return 'Ayer'; return new Date(iso+'T12:00').toLocaleDateString('es-CL',o||{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,''); };
const barraEj=n=>/barra|trasera|frontal|banca|peso muerto|hip thrust/i.test(n)&&!/mancuerna|goblet|m[aá]quina|kettle|polea/i.test(n);
function grupoEj(n){
  if(/plancha|bicho|pallof|superman|abdom|dead bug|bird|perro de caza|crunch/i.test(n)) return 'core';
  if(/sentadilla|zancada|peso muerto|prensa|puente|hip|b[uú]lgara|talones|step|subida|femoral|cu[aá]driceps|piernas|gemelo|n[oó]rdico|aductor|abductor/i.test(n)) return 'piernas';
  if(/remo|jal[oó]n|dominad|curl|face pull|pull|colgarse/i.test(n)) return 'tiron';
  if(/press|flexi|fondos|apertura|tr[ií]ceps|laterales|hombro|pecho/i.test(n)) return 'empuje';
  return 'otro';
}
function nombreDia(ex){
  const c={}; ex.forEach(e=>{ const g=grupoEj(e.n); c[g]=(c[g]||0)+1; });
  const t=ex.filter(e=>grupoEj(e.n)!=='core').length||1, r=g=>(c[g]||0)/t;
  if(r('piernas')>=.6) return 'Día de piernas'; if(r('empuje')>=.6) return 'Día de pecho y hombros'; if(r('tiron')>=.6) return 'Día de espalda';
  if(!c.piernas&&(c.empuje||c.tiron)) return 'Tren superior'; if(!(c.piernas||c.empuje||c.tiron)&&c.core) return 'Día de core'; return 'Full body';
}
function pesoTxt(n,p,lado){ if(lado&&barraEj(n)&&p>20) return kg((p-20)/2)+' kg x lado'; if(/mancuernas?\b/i.test(n)&&!/goblet/i.test(n)) return kg(p)+' kg c/u'; return kg(p)+' kg'; }
function dayData(){
  const ds=shDates(); if(!ds.length) return null;
  if(!ds.includes(S.shDate)) S.shDate=ds[0];
  const ex=[]; Object.keys(S.lg.d).forEach(n=>{ const h=S.lg.d[n]; h.forEach((ses,i)=>{ if(ses.f===S.shDate) ex.push({n,s:ses.s,bw:isBW(n),p:pTrab(ses),prev:h.slice(0,i)}); }); });
  if(S.shTitleFor!==S.shDate){ S.shTitle=nombreDia(ex); S.shTitleFor=S.shDate; S.shTop=null; }
  const segs=n=>/plancha|colgarse/i.test(n), wv=[]; ex.forEach(e=>{ if(!e.bw) e.s.forEach(q=>wv.push((q.p||0)*(q.r||0))); });
  const avg=wv.length?wv.reduce((a,b)=>a+b,0)/wv.length:0;
  let vol=0, sets=0, reps=0; const ruta=[];
  ex.forEach(e=>{ const rm=Math.max(1,...e.s.map(q=>q.r||0)); e.s.forEach(q=>{ sets++; if(!segs(e.n)) reps+=q.r||0; if(!e.bw) vol+=(q.p||0)*(q.r||0); ruta.push(e.bw?(avg?avg*.6*(q.r||0)/rm:(q.r||0)):(q.p||0)*(q.r||0)); }); });
  const pesados=ex.filter(e=>!e.bw&&e.p>0);
  let top=pesados.find(e=>e.n===S.shTop)||pesados.slice().sort((a,b)=>b.p-a.p)[0]||ex[0]||null;
  let best=null;
  if(top){ const rTop=Math.max(...top.s.filter(q=>(q.p||0)>=top.p).map(q=>q.r||0));
    const pr=!top.bw&&top.prev.length>0&&top.p>Math.max(...top.prev.map(pTrab));
    const prev=top.prev.length?pTrab(top.prev[top.prev.length-1]):null;
    best={n:top.n, w:top.bw?(rTop+(/plancha|colgarse/i.test(top.n)?' s':' reps')):pesoTxt(top.n,top.p,S.shLado), r:top.bw?null:rTop, pr, diff:(!top.bw&&prev!=null)?top.p-prev:null, lado:barraEj(top.n)&&top.p>20}; }
  return {date:S.shDate, title:S.shTitle||nombreDia(ex), ex, vol:Math.round(vol), sets, reps, ruta, best, pesados};
}
const shEsc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const nCL=v=>Math.round(v).toLocaleString('es-CL');
function shFit(x,s,w,size,weight,fam){ let z=size; x.font=weight+' '+z+'px '+fam; while(x.measureText(s).width>w&&z>14){ z-=2; x.font=weight+' '+z+'px '+fam; } return z; }
function shRuta(x,vals,X0,Y0,W,H,C,ov){
  if(!vals.length) return; if(vals.length===1) vals=[vals[0],vals[0]];
  const lo=Math.min(...vals)*.85, hi=Math.max(...vals), sp=(hi-lo)||1, pts=vals.map((v,i)=>[X0+i*W/(vals.length-1), Y0+H-(v-lo)/sp*H]);
  const path=()=>{ x.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++){ const [a,b]=pts[i-1],[c,d]=pts[i]; x.quadraticCurveTo(a,b,(a+c)/2,(b+d)/2); } x.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]); };
  if(!ov){ x.save(); const g=x.createLinearGradient(0,Y0,0,Y0+H); g.addColorStop(0,C.ac); g.addColorStop(1,'rgba(0,0,0,0)'); x.globalAlpha=.22; x.fillStyle=g; x.beginPath(); path(); x.lineTo(X0+W,Y0+H); x.lineTo(X0,Y0+H); x.closePath(); x.fill(); x.restore(); }
  x.save(); x.strokeStyle=C.ac; x.lineWidth=7; x.lineJoin='round'; x.lineCap='round'; x.beginPath(); path(); x.stroke(); x.restore();
  const [sx,sy]=pts[0], [ex,ey]=pts[pts.length-1];
  x.save(); x.shadowBlur=0; x.fillStyle=C.fg; x.beginPath(); x.arc(sx,sy,10,0,7); x.fill(); x.fillStyle=C.ac; x.beginPath(); x.arc(sx,sy,5,0,7); x.fill();
  x.fillStyle=C.ac; x.beginPath(); x.arc(ex,ey,13,0,7); x.fill(); x.fillStyle=C.fg; x.beginPath(); x.arc(ex,ey,5,0,7); x.fill(); x.restore();
}
function shLogo(x,C,F,X,Y,al,z){ x.textAlign=al||'left'; x.fillStyle=C.ac; x.font='700 '+(z||34)+'px '+F; x.fillText('NEWEN',X,Y); x.textAlign='left'; }
function drawDia(x,C,F,B,ov){
  const d=dayData();
  if(!d){ shLogo(x,C,F,48,96); x.fillStyle=C.fg; x.font='600 44px '+F; x.fillText('AÚN SIN SERIES',48,420); x.fillStyle=C.sub; x.font='400 24px '+B; x.fillText('Anota tus pesos en la rutina',48,462); x.fillText('y aquí aparecerá tu día.',48,494); return; }
  const fecha=shFecha(d.date,{weekday:'long',day:'numeric',month:'long'});
  const stat=(lab,val,X,Y,al,vz)=>{ x.textAlign=al||'left'; x.fillStyle=C.sub; x.font='500 19px '+B; x.fillText(lab,X,Y); x.fillStyle=C.fg; x.font='600 '+(vz||46)+'px '+F; x.fillText(val,X,Y+(vz||46)+4); x.textAlign='left'; };
  if(S.shTpl==='stats'){
    const cx=270; let y=ov?250:230;
    x.textAlign='center'; x.fillStyle=C.sub; x.font='500 22px '+B; x.fillText(fecha.charAt(0).toUpperCase()+fecha.slice(1),cx,y); y+=58;
    x.fillStyle=C.fg; shFit(x,d.title.toUpperCase(),460,54,'700',F); x.fillText(d.title.toUpperCase(),cx,y); y+=96;
    const pares=[]; if(d.best) pares.push([d.best.n+(d.best.pr?'  🏅 Récord':''),d.best.w+(d.best.r?' × '+d.best.r:'')]);
    pares.push(['Volumen',nCL(d.vol)+' kg']); pares.push(['Series · Reps',d.sets+' · '+d.reps]);
    pares.forEach(p=>{ x.fillStyle=C.sub; shFit(x,p[0],460,24,'500',B); x.fillText(p[0],cx,y); x.fillStyle=C.fg; shFit(x,p[1],470,62,'600',F); x.fillText(p[1],cx,y+66); y+=150; });
    x.textAlign='left'; shLogo(x,C,F,cx,y+30,'center',40);
    return;
  }
  shLogo(x,C,F,48,92); x.fillStyle=C.sub; x.font='500 20px '+B; x.textAlign='right'; x.fillText(fecha,492,90); x.textAlign='left';
  x.fillStyle=C.fg; shFit(x,d.title.toUpperCase(),444,62,'700',F); x.fillText(d.title.toUpperCase(),48,196);
  x.fillStyle=C.sub; x.font='400 22px '+B; x.fillText(d.ex.length+(d.ex.length===1?' ejercicio':' ejercicios')+' · Gym',48,232);
  if(S.shTpl==='lista'){
    let y=310; const L=d.ex.slice(0,7);
    L.forEach(e=>{ const rmax=Math.max(...e.s.map(q=>q.r||0)), val=e.bw?e.s.length+' × '+rmax+(/plancha|colgarse/i.test(e.n)?' s':''):pesoTxt(e.n,e.p,S.shLado)+' × '+Math.max(...e.s.filter(q=>(q.p||0)>=e.p).map(q=>q.r||0));
      x.fillStyle=C.ac; x.fillRect(48,y-26,5,58); x.fillStyle=C.fg; shFit(x,e.n,420,26,'600',B); x.fillText(e.n,66,y); x.fillStyle=C.sub; x.font='400 21px '+B; x.fillText(val+(e.bw?'':' · '+e.s.length+' series'),66,y+30); y+=80; });
    if(d.ex.length>7){ x.fillStyle=C.sub; x.font='400 20px '+B; x.fillText('+'+(d.ex.length-7)+' más',66,y-14); }
    x.fillStyle=C.sub; x.globalAlpha=.35; x.fillRect(48,828,444,2); x.globalAlpha=1;
    stat('Volumen',nCL(d.vol)+' kg',48,860,'left',34); stat('Series',String(d.sets),300,860,'left',34); stat('Reps',String(d.reps),410,860,'left',34);
    return;
  }
  /* ruta */
  shRuta(x,d.ruta,58,300,424,250,C,ov);
  x.fillStyle=C.sub; x.font='400 17px '+B; x.fillText('Inicio',48,584); x.textAlign='right'; x.fillText(d.sets+' series',492,584); x.textAlign='left';
  stat('Volumen',nCL(d.vol)+' kg',48,650); stat('Series',String(d.sets),290,650); stat('Reps',String(d.reps),400,650);
  if(d.best){ x.fillStyle=C.sub; x.globalAlpha=.35; x.fillRect(48,744,444,2); x.globalAlpha=1;
    x.fillStyle=C.sub; x.font='500 19px '+B; x.fillText((d.best.pr?'🏅 RÉCORD · ':'MEJOR SERIE · ')+d.best.n.toUpperCase(),48,786);
    const v=d.best.w+(d.best.r?' × '+d.best.r:''); x.fillStyle=C.ac; shFit(x,v,444,58,'700',F); x.fillText(v,48,852);
    if(d.best.diff){ x.fillStyle=C.sub; x.font='400 19px '+B; x.fillText((d.best.diff>0?'+':'')+kg(d.best.diff)+' kg vs. la vez anterior',48,884); } }
}
function drawOld(x,C,F,B){
  shLogo(x,C,F,48,96,'left',44); x.fillStyle=C.sub; x.font='500 20px '+B; x.fillText('Tu nueva etapa en el gym',48,128);
  x.fillStyle=C.ac; x.fillRect(48,150,64,5);
  const d=shareData();
  if(S.shMode==='progreso'){
    x.fillStyle=C.fg; shFit(x,d.name.toUpperCase(),444,52,'600',F); x.fillText(d.name.toUpperCase(),48,240);
    const stats=[[d.week+(d.week===1?' día':' días'),'entrenados esta semana'],[d.total+' sesiones','registradas en total'],[d.sq!=null?(d.sq>=0?'+':'')+kg(d.sq)+' kg':'—','en sentadilla goblet'+(d.sqNow?' ('+kg(d.sqNow)+' kg)':'')],[d.w!=null?(d.w>0?'+':'')+fmt(d.w)+' kg':'—','de peso corporal']];
    stats.forEach((s,i)=>{ const y=340+i*140; x.fillStyle=C.ac; x.font='600 64px '+F; x.fillText(s[0],48,y); x.fillStyle=C.sub; x.font='400 24px '+B; x.fillText(s[1],48,y+36); });
  } else if(S.shMode==='rutina'){
    const ds=curDays(), dd=ds[S.day]||ds[0];
    x.fillStyle=C.fg; shFit(x,(P[S.sport].name+' · '+dd.n).toUpperCase(),444,46,'600',F); x.fillText((P[S.sport].name+' · '+dd.n).toUpperCase(),48,236); x.fillStyle=C.sub; x.font='400 24px '+B; x.fillText(dd.t,48,272);
    dd.ex.slice(0,7).forEach((e,i)=>{ const y=350+i*82; x.fillStyle=C.ac; x.beginPath(); x.arc(62,y-9,9,0,7); x.fill(); x.fillStyle=C.fg; x.font='600 27px '+B; x.fillText(e[0].length>30?e[0].slice(0,29)+'…':e[0],86,y); x.fillStyle=C.sub; x.font='400 22px '+B; x.fillText(e[1],86,y+30); });
  } else {
    const n=S.chSel||Object.keys(S.lg.d)[0], h=n?S.lg.d[n]:[];
    x.fillStyle=C.fg; x.font='600 40px '+F; x.fillText((n||'Sin registros').toUpperCase().slice(0,22),48,236); x.fillStyle=C.sub; x.font='400 24px '+B; x.fillText('Peso de trabajo por sesión (kg)',48,272);
    if(h.length>1){ const v=h.map(s=>isBW(n)?Math.max(...s.s.map(q=>q.r)):pTrab(s)), lo=Math.min(...v), hi=Math.max(...v), sp=(hi-lo)||1, X=i=>60+i*420/(v.length-1), Y=q=>760-(q-lo)/sp*360;
      x.strokeStyle=C.ac; x.lineWidth=6; x.lineJoin='round'; x.beginPath(); v.forEach((q,i)=>i?x.lineTo(X(i),Y(q)):x.moveTo(X(i),Y(q))); x.stroke();
      v.forEach((q,i)=>{ x.fillStyle=C.ac; x.beginPath(); x.arc(X(i),Y(q),i===v.length-1?12:7,0,7); x.fill(); });
      x.fillStyle=C.fg; x.font='600 40px '+F; x.fillText(kg(v[v.length-1])+(isBW(n)?'':' kg'),X(v.length-1)-110,Y(v[v.length-1])-30);
      x.fillStyle=C.sub; x.font='400 22px '+B; x.fillText(fCorta(h[0].f),60,810); x.textAlign='right'; x.fillText(fCorta(h[h.length-1].f),480,810); x.textAlign='left'; }
  }
  x.fillStyle=C.sub; x.font='400 20px '+B; x.fillText('newenb.netlify.app',48,912);
}
function shareData(){
  const u=S.user, names=Object.keys(S.lg.d), all=names.flatMap(n=>S.lg.d[n]);
  const since=diasAtras(7), week=new Set(all.filter(s=>s.f>=since).map(s=>s.f)).size;
  const sq=S.lg.d['Sentadilla goblet']||[], m=(u&&u.meas)||[];
  return {name:u&&u.name?u.name:'Mi progreso',week,total:new Set(all.map(s=>s.f)).size,
    sq:sq.length>1?pTrab(sq[sq.length-1])-pTrab(sq[0]):null, sqNow:sq.length?pTrab(sq[sq.length-1]):null,
    w:m.length>1&&m[m.length-1].w!=null?Math.round((m[m.length-1].w-m[0].w)*10)/10:null};
}
function drawCard(){
  const c=document.createElement('canvas'); c.width=1080; c.height=1920; const x=c.getContext('2d'); x.scale(2,2);
  const D=DESIGNS[S.shDesign], C=shPal(), ov=shOverlay();
  if(D.photo){
    if(S.shPhoto){ const im=S.shPhoto, r=Math.max(540/im.width,960/im.height), w=im.width*r, h=im.height*r; x.drawImage(im,(540-w)/2,(960-h)/2,w,h);
      const dk=S.shInk!=='oscuro', a=dk?'0,0,0':'255,255,255', g1=x.createLinearGradient(0,0,0,320); g1.addColorStop(0,'rgba('+a+',.5)'); g1.addColorStop(1,'rgba('+a+',0)'); x.fillStyle=g1; x.fillRect(0,0,540,320);
      const g2=x.createLinearGradient(0,520,0,960); g2.addColorStop(0,'rgba('+a+',0)'); g2.addColorStop(1,'rgba('+a+',.65)'); x.fillStyle=g2; x.fillRect(0,520,540,440); }
    else { x.fillStyle='#2B3238'; x.fillRect(0,0,540,960); x.fillStyle='#9AA4AD'; x.font='500 22px "Outfit",system-ui,sans-serif'; x.textAlign='center'; x.fillText('📷 Elige una foto',270,480); x.textAlign='left'; return c; }
  } else if(!D.clear){ const g=x.createLinearGradient(0,0,540,960); g.addColorStop(0,D.bg[0]); g.addColorStop(1,D.bg[1]); x.fillStyle=g; x.fillRect(0,0,540,960); }
  if(ov){ x.shadowColor=C.sh; x.shadowBlur=12; x.shadowOffsetY=2; }
  const F='"Oswald","Arial Narrow",sans-serif', B='"Outfit",system-ui,sans-serif';
  if(S.shMode==='dia') drawDia(x,C,F,B,ov); else drawOld(x,C,F,B);
  return c;
}
function shareText(){
  if(S.shMode==='dia'){ const d=dayData(); if(!d) return 'Entrenando con Newen 💪\nnewenb.netlify.app';
    return d.title+' en Newen 💪'+(d.best?'\n'+d.best.n+': '+d.best.w+(d.best.r?' × '+d.best.r:'')+(d.best.pr?' 🏅':''):'')+'\nVolumen '+nCL(d.vol)+' kg · '+d.sets+' series · '+d.reps+' reps\nnewenb.netlify.app'; }
  const d=shareData(); if(S.shMode==='rutina'){ const dd=curDays()[S.day]; return 'Mi rutina de hoy en Newen ('+dd.t+'):\n'+dd.ex.map(e=>'• '+e[0]+' '+e[1]).join('\n'); }
  return 'Mi progreso en Newen 💪\n'+d.week+(d.week===1?' día entrenado':' días entrenados')+' esta semana · '+d.total+' sesiones'+(d.sq!=null?'\nSentadilla: '+(d.sq>=0?'+':'')+kg(d.sq)+' kg':'')+'\nnewenb.netlify.app'; }
let shFontsOk=false;
function renderShare(){
  $$('[data-shmode]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.shmode===S.shMode)));
  $('#shNote').textContent={dia:'Tu día de entrenamiento con tus stats, como una ruta.',progreso:'Tu semana, tus sesiones y lo que subiste.',rutina:'La rutina del día que estás viendo.',graficos:'El gráfico del ejercicio elegido en Avance.'}[S.shMode];
  const dia=S.shMode==='dia', d=dia?dayData():null; $('#shDayBox').hidden=!dia||!d;
  if(dia&&d){
    $('#shDates').innerHTML=shDates().slice(0,6).map(f=>'<button type="button" data-shdate="'+f+'" aria-pressed="'+(f===d.date)+'">'+shFecha(f)+'</button>').join('');
    const ti=$('#shTitleIn'); if(document.activeElement!==ti) ti.value=d.title;
    $('#shTops').innerHTML=d.pesados.length>1?d.pesados.map(e=>'<button type="button" data-shtop="'+shEsc(e.n)+'" aria-pressed="'+(d.best&&d.best.n===e.n)+'">'+shEsc(e.n)+'</button>').join(''):'';
    $('#shTopsL').hidden=d.pesados.length<2;
    $('#shLadoRow').hidden=!(d.best&&d.best.lado); $('[data-shlado]').setAttribute('aria-pressed',String(S.shLado));
    $('#shTpls').innerHTML=SH_TPL.map(t=>'<button type="button" data-shtpl="'+t[0]+'" aria-pressed="'+(S.shTpl===t[0])+'">'+t[1]+'</button>').join('');
  }
  $('#cardDesigns').innerHTML=DESIGNS.map((dd,i)=>'<button type="button" data-shd="'+i+'" aria-pressed="'+(S.shDesign===i)+'"'+(dd.pro&&!S.pro?' disabled':'')+'>'+dd.n+(dd.pro?(!S.pro?' <small>Pro</small>':t7()):'')+'</button>').join('');
  const D=DESIGNS[S.shDesign], ov=shOverlay();
  $('#shInkRow').hidden=!ov; $$('[data-shink]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shink===S.shInk))); $('#shPhotoBtn').hidden=!D.photo;
  $('#cardCopy').hidden=!D.clear; $('#shHint').textContent=D.clear?'Guárdala o cópiala y pégala como sticker sobre tu foto del gym en Instagram o WhatsApp.':D.photo?'Tu foto no sale de tu teléfono: la imagen se arma aquí mismo.':'';
  const img=$('#cardPrev'); img.classList.toggle('clear',!!D.clear); img.src=drawCard().toDataURL('image/png');
  if(!shFontsOk&&document.fonts&&document.fonts.load){ shFontsOk=true; Promise.all([document.fonts.load('700 40px Oswald'),document.fonts.load('600 40px Oswald'),document.fonts.load('500 20px Outfit'),document.fonts.load('600 20px Outfit')]).then(()=>{ if(!$('#shareSheet').hidden) renderShare(); }).catch(()=>{}); }
}
function shPickPhoto(){ $('#shPhotoIn').click(); }
function shLoadPhoto(f){ if(!f) return; const u=URL.createObjectURL(f), im=new Image(); im.onload=()=>{ S.shPhoto=im; renderShare(); }; im.onerror=()=>toast('No pudimos abrir esa foto'); im.src=u; }
async function doShare(){
  const txt=shareText();
  try{ const blob=await new Promise(r=>drawCard().toBlob(r,'image/png')), file=new File([blob],'newen-'+S.shMode+'.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file],text:txt}); return; }
    if(navigator.share){ await navigator.share({text:txt}); return; } }catch(e){ if(e&&e.name==='AbortError') return; }
  if(!(await copyTxt(txt,'Copiamos el texto para que lo pegues donde quieras'))) toast('Mantén presionada la imagen para compartirla');
}
async function copySticker(){
  try{ const p=new Promise(r=>drawCard().toBlob(r,'image/png')); await navigator.clipboard.write([new ClipboardItem({'image/png':p})]); toast('Sticker copiado: pégalo en tu historia'); }
  catch(e){ toast('Tu navegador no deja copiar imágenes: usa Guardar imagen'); }
}
function saveImg(){
  try{ const a=document.createElement('a'); a.href=$('#cardPrev').src; a.download='newen-'+S.shMode+'.png'; document.body.appendChild(a); a.click(); a.remove(); }catch(e){}
  toast('Si no se descargó, mantén presionada la imagen y elige Guardar');
}

/* Menos texto / más texto */
function applyShort2(){
  document.documentElement.classList.toggle('nw-short',S.short);
  $$('[data-nwshort]').forEach(b=>{ b.textContent=S.short?'📖 Ver más texto':'🙈 Ver menos texto'; b.setAttribute('aria-pressed',String(!S.short)); });
}

/* Tu rutina: cómo la armamos con tu perfil (reemplaza el plan de 12 semanas) */
S.week=null;
function renderWeeks(){ const G=ensureGym();
  const wn=$('.week-nav'), wd=$('#weekDots'), bw=$('#backToWeek'); if(wn) wn.hidden=true; if(wd) wd.hidden=true; if(bw) bw.hidden=true;
  const pt=$('#phaseTitle'); if(pt) pt.textContent=S.user?'Tu rutina, armada con tu perfil':'Rutina base · arma tu perfil para personalizarla';
  const pd=$('#phaseDesc'); if(pd) pd.innerHTML=G.info+(S.user?'<ul class="why-list">'+G.why.map(w=>'<li>'+w+'</li>').join('')+'</ul>':'');
  const pm=$('#phaseMiniTitle'), px=$('#phaseMiniText'); if(pm) pm.textContent=G.name; if(px) px.textContent=G.n+(G.n===1?' día':' días')+' por semana';
}

/* Guía de la app */
const TOUR_KEY='newen.v3.tourVisto';
const TOUR=[
  {big:'👋',t:'Te damos la bienvenida a Newen',p:'Tu entrenamiento en el bolsillo: rutina para el gym y tus deportes, comidas, hábitos y tu avance.'},
  {big:'🏋️',t:'Tu rutina',p:'Toca un ejercicio para ver cómo se hace. Anota el peso y las reps de cada serie y toca ✓: Newen te dice cuándo subir peso.',
    demo:'<div class="set-row done"><span class="set-n">1</span><span class="set-in"><input value="60" readonly tabindex="-1" aria-label="Peso"><small>kg</small></span><span class="set-x">×</span><span class="set-in"><input value="10" readonly tabindex="-1" aria-label="Reps"><small>reps</small></span><span class="set-ok" aria-pressed="true" style="display:grid;place-items:center">✓</span></div>'},
  {big:'🍽️',t:'Tu menú',p:'Porciones medidas con tu mano, según si buscas bajar o subir. Con horarios y lista de compras.',
    demo:'<div class="demo-hands"><div><b>✋</b>Proteína</div><div><b>🤲</b>Carbos</div><div><b>✊</b>Verduras</div><div><b>👍</b>Grasas</div></div>'},
  {big:'💧',t:'Hábitos y racha',p:'Marca agua, sueño y entrenamientos cada día. Suma XP, sube de nivel y no cortes tu racha.',
    demo:'<div class="demo-habit"><i>✓</i>Tomar 2,5 a 3 litros de agua</div><div class="demo-habit"><i>✓</i>Dormir de 7 a 8 horas</div>'},
  {big:'📝',t:'Armemos tu rutina',p:'Toma 2 minutos: tus días, tus objetivos y tus deportes. No necesitas cuenta para empezar.',last:true}
];
S.tour=0;
function renderTour(){ const t=TOUR[S.tour];
  $('#tourSlides').innerHTML='<div class="tour-slide"><div class="big" aria-hidden="true">'+t.big+'</div><h3 id="tourTitle">'+t.t+'</h3><p>'+t.p+'</p>'+(t.demo?'<div class="tour-demo">'+t.demo+'</div>':'')+'</div>';
  $('#tourDots').innerHTML=TOUR.map((_,i)=>'<i class="'+(i===S.tour?'on':'')+'"></i>').join('');
  $('[data-tour="prev"]').disabled=S.tour===0; $('[data-tour="next"]').textContent=t.last?(S.user?'Listo':'Armar mi rutina'):'Siguiente'; }
function abrirTour(){ S.tour=0; $('#tour').hidden=false; renderTour(); }
function cerrarTour(armar){ $('#tour').hidden=true; try{ localStorage.setItem(TOUR_KEY,'1'); }catch(e){} if(S.toastPend){ const m=S.toastPend; S.toastPend=null; setTimeout(()=>toast(m),armar&&!S.user?1200:500); }
  if(armar&&!S.user) go('tu','perfil'); }

/* Simulación de avisos */
/* Ajustes de avisos: se guardan y entran en el respaldo */
const AV_KEY='newen.v3.avisos', AV_IDS=['remTime'];
function leerLS(k,json){ try{ const v=localStorage.getItem(k); return v==null?null:(json?JSON.parse(v):v); }catch(e){ return null; } }
function avGuardar(){ const o={v:2}; AV_IDS.forEach(id=>{ const el=$('#'+id); if(el) o[id]=el.type==='checkbox'?el.checked:el.value; }); try{ localStorage.setItem(AV_KEY,JSON.stringify(o)); }catch(e){} try{ Sync.luego(); }catch(e){} try{ Push.luego(); }catch(e){} }
(function avCargar(){ const o=leerLS(AV_KEY,1); if(!o) return; AV_IDS.forEach(id=>{ const el=$('#'+id); if(el&&id in o){ if(el.type==='checkbox') el.checked=!!o[id]; else if([...el.options].some(x=>x.value===String(o[id]))&&!(id==='remTime'&&!o.v&&String(o[id])==='19')) el.value=o[id]; } }); })(); // 19:00 era el valor por defecto antiguo: pasa a «según mi perfil»
document.addEventListener('change',e=>{ if(AV_IDS.includes(e.target.id)){ avGuardar(); renderRem(); } });
/* Avisos por deporte: antes de jugar (pre) y al día siguiente (post) */
const SPN={
 futbol:{pre:['⚽ Hoy hay fútbol','Antes de jugar, haz el calentamiento FIFA 11+ (unos 20 min): baja las lesiones de rodilla y tobillo.'],post:['🦵 Día después del partido','Recupera con 20 min de trote suave o movilidad. Hoy nada de piernas pesadas.']},
 basquet:{pre:['🏀 Hoy juegas básquet','Calienta tobillos y haz saltos suaves: cae con las rodillas alineadas sobre los pies.'],post:['🦶 Después del básquet','10 min de movilidad de tobillo y cadera. Si algo se hinchó: hielo y descanso.']},
 tenis:{pre:['🎾 Hoy toca tenis','5 min de hombro con banda antes de pegar: rotaciones hacia afuera y brazos en Y.'],post:['💪 Día después del tenis','Estira antebrazo y hombro. Si te molesta el codo, baja la intensidad esta semana.']},
 padel:{pre:['🏓 Hoy juegas pádel','Calienta hombro y gemelos antes del primer punto: el gemelo es la lesión típica del pádel.'],post:['🦵 Día después del pádel','Estira gemelos y hombro. Si te tira el gemelo al caminar, hoy solo descanso.']},
 running:{pre:['🏃 Hoy sales a trotar','Parte con 5 min caminando rápido. Ritmo cómodo: deberías poder conversar.'],post:['📏 Después de trotar','Si te duele la canilla o la rodilla, hoy descansa. Sube tu distancia menos de 30% cada 2 semanas.']},
 ruta:{pre:['🚴 Hoy pedaleas','Lleva unos 500 ml de agua por hora, y algo de comer si sales más de 90 minutos.'],post:['🦵 Después de la ruta','Movilidad de cadera y espalda baja. Las piernas se recuperan mejor rodando suave que quietas.']},
 mtb:{pre:['🚵 Hoy sales a la montaña','Revisa frenos, casco y presión de ruedas. Calienta 10 min en plano antes de bajar.'],post:['✋ Después de la montaña','Estira muñecas y antebrazos. Si te caíste y algo sigue doliendo, consulta antes de volver a bajar.']}
};
function renderSim(){
  const h=+$('#simHour').value, rt=horaAviso(), day=($('input[name="simDay"]:checked')||{}).value, sess=($('input[name="simSess"]:checked')||{}).value, hab=($('input[name="simHab"]:checked')||{}).value;
  const hh=n=>String(n).padStart(2,'0')+':00', ev=[];
  const c=n=>Math.max(7,Math.min(23,n)), on=id=>id==='remTrain'||id==='remHab', des=($('input[name="simDes"]:checked')||{}).value;
  const sel=$('#simSport'); if(!sel.options.length){ sel.innerHTML=Object.keys(SPN).map(k=>'<option value="'+k+'">'+P[k].icon+' '+P[k].name+'</option>').join(''); sel.value=sports().find(k=>SPN[k])||'futbol'; }
  const sp=sel.value, pk=P[sp], sn=SPN[sp], N=5;
  $('#simSportRow').hidden=!(day==='sport'||day==='post');
  const plays=day==='train'||day==='mon'||day==='sport', mark=sess==='before'?c(rt-1):c(rt+1);
  if(plays&&on('remTrain')){
    const first=day==='sport'?(on('remSport')?sn.pre:[pk.icon+' Hoy toca '+pk.name,'Tu programa de '+pk.name+' está listo.']):['💪 Hoy toca entrenar','Día 1 · Cuerpo completo. Tu rutina está lista.'];
    if(sess!=='before') ev.push([c(rt),first[0],first[1]]);
    if(sess==='never') ev.push([c(rt+2),day==='sport'?'⏰ ¿Ya jugaste?':'⏰ ¿Vamos?',day==='sport'?'Marca tu sesión de '+pk.name+' para sumar XP y cuidar tu racha.':'Aún no marcas tu sesión de hoy.']);
  }
  if(day==='post'&&on('remSport')) ev.push([9,sn.post[0],sn.post[1]]);
  if(on('remHab')&&hab!=='all') ev.push([c(rt+1),'💧 Tus hábitos',hab==='some'?'Te faltan 2 hábitos de hoy.':'Agua, sueño y proteína: márcalos cuando los cumplas.']);
  if(on('remRacha')){
    if(plays&&sess==='never') ev.push([c(Math.max(rt+3,21)),'🔥 Tu racha está en riesgo','Llevas '+N+' sesiones seguidas sin fallar. Te queda hoy: 10 minutos también cuentan.']);
    else if(plays) ev.push([mark,'🔥 ¡'+(N+1)+' sesiones seguidas!','Tu racha sigue viva. Sigue así y llegas a la chapita Racha de 2 semanas.']);
    else ev.push([8,'😴 Hoy descansas','Tu racha de '+N+' sesiones está a salvo: el descanso no la corta.']);
  }
  if(on('remDes')){
    if(des==='new') ev.push([12,'⚔️ Camila te desafió','«Primero en 3 entrenos». Acéptalo en Amigos.']);
    if(des==='behind') ev.push([18,'😮 Matías te pasó','Va 1 entreno adelante en «Primero en 3 entrenos». Hoy puedes empatar.']);
    if(des==='last'){ ev.push([10,'🏁 Último día del desafío','Vas empatado con Matías en «Primero en 3 entrenos». El que entrene hoy gana.']); if(plays&&sess!=='never') ev.push([mark,'🏆 ¡Ganaste el desafío!','Le ganaste a Matías en «Primero en 3 entrenos».']); }
    if(day==='mon') ev.push([10,'🗓️ Desafío de la semana','3 sesiones antes del domingo. ¿Te animas? Invita a un amigo en Amigos.']);
  }
  if(day==='mon') ev.push([9,'📊 Tu resumen semanal','La semana pasada entrenaste 3 días'+(on('remSport')&&sports().length?', incluido '+P[sports()[0]].name:'')+'. ¡Sigue así!']);
  ev.sort((a,b)=>a[0]-b[0]);
  $('#simClock').textContent=hh(h); $('#simBarTime').textContent=hh(h); $('#simHourTxt').textContent=hh(h);
  $('#simDate').textContent=new Date().toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long'});
  const shown=ev.filter(e=>e[0]<=h).reverse();
  $('#simList').innerHTML=shown.length?shown.map((e,i)=>'<div class="sim-n'+(i?' old still':'')+'"><header><i>⚡</i>Newen<time>'+hh(e[0])+'</time></header><b>'+e[1]+'</b><span>'+e[2]+'</span></div>').join(''):'<p class="sim-empty">Todavía no hay avisos a esta hora.</p>';
  $('#simTl').innerHTML=ev.length?ev.map(e=>'<li class="'+(e[0]>h?'off':'')+'"><b>'+hh(e[0])+'</b>'+e[1]+'</li>').join(''):'<li>Ese día no te llega ningún aviso.</li>';
}

/* ---------- Nivel v2 (Beta 3.1): 10 niveles, racha semanal con escudos, 16 chapitas guardadas ---------- */
const LV=[[0,'Semilla','🌱'],[100,'Constante','💪'],[250,'Chispa','⚡'],[450,'Imparable','🔥'],[750,'Forjado','⚒️'],[1150,'Fuerte','🏋️'],[1650,'Titán','🛡️'],[2300,'Élite','🦅'],[3200,'Maestro','🐉'],[4500,'Leyenda Newen','👑']];
const STREAK_MIN_DIAS=2, STREAK_STEP=0.1, STREAK_MAX_MULT=2.0, SHIELD_EVERY_WEEKS=4, SHIELD_MAX=3;
const RARE_XP={comun:25,rara:50,epica:100,legendaria:150};
const RARE_LBL={comun:'Común',rara:'Rara',epica:'Épica',legendaria:'Legendaria'};
const PINS=[
  {id:'primer-paso',ic:'🌱',n:'Primer paso',d:'Anota o marca tu primer ejercicio',r:'comun',c:'#65A30D'},
  {id:'hidratado',ic:'💧',n:'Hidratado',d:'Completa tu hábito de agua',r:'comun',c:'#0EA5E9'},
  {id:'dia-perfecto',ic:'✨',n:'Día perfecto',d:'Marca todos tus hábitos en un mismo día',r:'comun',c:'#10B981'},
  {id:'semana-de-3',ic:'🏋️',n:'Semana de 3',d:'Entrena 3 días distintos en los últimos 7 días',r:'comun',c:'#84CC16'},
  {id:'sube-peso',ic:'📈',n:'Sube de peso',d:'Supera tu peso inicial en algún ejercicio',r:'rara',c:'#F59E0B'},
  {id:'racha-2',ic:'🔥',n:'Racha de 2 semanas',d:'Llega a una racha semanal de 2 semanas',r:'rara',c:'#EF4444'},
  {id:'sesiones-10',ic:'🎯',n:'10 sesiones',d:'Acumula 10 días de entrenamiento',r:'rara',c:'#06B6D4'},
  {id:'series-50',ic:'📦',n:'Volumen serio',d:'Anota 50 series en total',r:'rara',c:'#6366F1'},
  {id:'rompe-records',ic:'🏆',n:'Rompe récords',d:'Supera tu récord en un ejercicio',r:'epica',c:'#EAB308'},
  {id:'mes-hierro',ic:'🗓️',n:'Mes de hierro',d:'Llega a una racha semanal de 4 semanas',r:'epica',c:'#8B5CF6'},
  {id:'sesiones-25',ic:'⚡',n:'25 entrenos',d:'Acumula 25 días de entrenamiento',r:'epica',c:'#EC4899'},
  {id:'nivel-5',ic:'🦾',n:'Nivel 5',d:'Alcanza el nivel Forjado (Nv 5)',r:'epica',c:'#F97316'},
  {id:'sesiones-50',ic:'🎓',n:'50 entrenos',d:'Acumula 50 días de entrenamiento',r:'legendaria',c:'#14B8A6'},
  {id:'series-200',ic:'💎',n:'200 series',d:'Anota 200 series en tu historial',r:'legendaria',c:'#3B82F6'},
  {id:'centurion',ic:'💯',n:'Centurión',d:'Acumula 100 días de entrenamiento',r:'legendaria',c:'#D946EF'},
  {id:'leyenda',ic:'👑',n:'Leyenda Newen',d:'Alcanza el nivel máximo (Nv 10)',r:'legendaria',c:'#EAB308'},
  {id:'primer-plato',ic:'🍽️',n:'Primer plato',d:'Registra tu primera comida en el Diario',r:'comun',c:'#A3E635'},
  {id:'agua-7',ic:'🌊',n:'Bien hidratado',d:'Cumple tu meta de agua 7 días',r:'rara',c:'#38BDF8'},
  {id:'racha-comida-7',ic:'📒',n:'Semana anotada',d:'Registra 2 comidas o más 7 días seguidos',r:'rara',c:'#FB923C'},
  {id:'proteina-7',ic:'🍗',n:'Proteína al día',d:'Llega a tu meta de proteína 7 días',r:'epica',c:'#F97316'}];
const AVATARS=[['🌱',0],['💪',1],['⚡',2],['🦁',3],['🐺',4],['🛡️',6],['🦅',7],['🐉',8],['👑',9]];
/* Avatares ilustrados (3.1). Se guardan como código corto 'a:xxx' para que quepan en publico.avatar. El de jengibre solo existe en diciembre. */
const AV_IMG={"hip": "data:image/webp;base64,UklGRlAjAABXRUJQVlA4WAoAAAAQAAAAvwAAvwAAQUxQSE0FAAABDsq2bauNHVul98LMzMzM3GNmzo8wM7U4PeakxcycD2BmxrKsMawrlS1LO5zso3PPvREBBwDYtI2gikUdL2BLvtkYTNKgJMmFl9t733POv/WlF18d5CUM0vlbz4/77r0cqz5GKNifCUKSS2x30iUPvvVFPgF+4eMlJ1GcjzWYgIAkGEmufujlT5RihzIIISOrgGQIQaQU+sTlh3Y9kgYgbd+U5GL7XPTij07sYDZkMsmLMPjgfFzdixftYz0yaXe4GclVT7nz/VxVna9ITSjBBx3h+90pq5I0a62/kIsdeO93qppV2mo0UVXt3m4x51No4xHJna8p4kPIdErIEIrwTnpk2w6SlFz8xAedz32oU0VxvubRFu8xTdrlsfzpI/9hWTNthaj605dvj4OMPDY87ZNcB0EbgyGomt9w5CAt8bjyl1xnh9ooFK8ar2yDg5Pnk/JR8w7MSdPwqHmnfqA6GGojUYLqB55NDjJyn+erPZrpEDlSNjbnyjdUezTXgSs3M6WRR3+YZ9TGI6nx6JGygTlXvnkUpa1Ar8qVm5YyIY+Mc0Q1Piiyx6RBkDJcVqFtjTIGhgbxek/rINNWIYM+vV5TqJ/wyC/L2nYpjb1EmpHj9FwH2kIMqqc3IcUMF7t+jHdr0ZtF48zUeakX9be8tfhb3vkpU8qtXq3O0cYU0jFMlbf7qjpHO1NE9tKpMwKaJmfaeqRDU2UUNEWGTVZiIGS182YOA6HNaqaES705eiMgGJS+1lOYviz8YsFYqKNInRlu0lkFg15vYqiRT9ffcjj4Wx5qI+PhBSMiX1OCRNaOQ0EEInHtfh0JxOz5qgxoEkQzqcPpsqoMeBJEhjqcCoZFNfgkuvxnwwwXUD7ziU6qu63shMrHmE6oO9LVIVOxZxPpVvw0IzYgw4qTqMw9X0EnbqJNwLtlA4WHgbuNTf1k/it5hg+osUtkXHlyPpIAhXJMIbLMxxkRAvlxFBn3bH1WIaIf8wxeZKkvsiFGEH7hxxHGq107RjPHMCey9mwhUQo/xhWI8QzXjtLMOYVI/HwoOEGkmzOJ8XTXjtN8Om0OuegnhUQqzFeLlMcUEquw6v89iT6GF5ho9U3uPFOwSN2uymy8tpwZaeJrK0C42Cf5EC2I2mLsl+X+xRjvMJZFwgdcb7TOxqQ0XvG7Yox3aHSHKU8pJGLRMXUt96CGSHPGS3xYjBEP4xLF0LinG404eM9CpLww95jBa2QgJXmlsGA2xEQoXPWHwoLZ8ENgP+UhhUQtItN5vSsKC2rDFZxn8jTyF4r1Fv+8sKA2dJHcMowYNgX2eKIG3BDU6Hoid+SD2F8iF3tLM9xA9bbC14rcRRn2ykYMnOj3U+ygdk7hidwxno0e7NacyIF66+vowb+AHuRV9CCON3bnf/xjgM/4z1vwnzfiP2/Hf92E/7oV/30D/Pdt8N83w3/fEv99Y/j37fE/N8H/3Op34Lkh/ue2+J+b45+3gH/eCP55O/DnTeGft4Z/3iD+eZvw583in7eMf944/Hn7+NdN4F+3An/dEP51W/DXzeFft4h/3Sj8dbv4103DX7eOv24A/LoN+OtmwK9bgr9uDPy6PfjrJsGvWwW/bhj+um3w6+bBr1uIv24k/Lqd8Oum4q9bC79uMPy6zfDrZsOvW46/bjz8uv3w+ybA71sBv28I/L4t8PvmwO9bBL9vFPy+XfD7psHvWwe/byD8vo3o+2bC71sKv28s/L696Psmw+9bjb5vOPy+7ej75sPftwD6fSOg37cD+n1ToN+3Bvp9g4Dftwn6fbOA37fMH4B948Dftw8BAFZQOCDcHQAAEGoAnQEqwADAAD5hKJBFJCKhlVqvSEAGBLKAZvqRNg6rc7xf4fI9NO4V55XngOum3pLyZs1+/xHol8Ivx35Keev4/9B/kP7H+3HsGZy+wDUv+T/dr9F/fP3c+Kv8d3s/IL/L9QX8g/nH+O/uH7ieiX9b+6kAH+j/0//cf3395/8/8JvzP/V9EPsj/zvcA/nX9W/5HlS+HN+D/4fsC/0H/Bf9//Le7d/Z/+j/YflZ7nvz3/N/+T/TfAX/K/63/v/8f/lv/X/lf/p4x/RY/XRaF7NwfE3PmT+PI99UCRFutdict+Xjg3fW3X+7vXQlVKA8tZMvh1eGozzyhnTB09txHRVQ99IrqYFs58frAJZAdPGzpEXVvafsMNGpmBcJhEBCQDjV9wJ17x/zKkNIfpczUtGcHYHIJOo93apY6AJ5rouvDwdAEPUJMsetjXDbj1oY0s8BE1EoHy698wC3hf/wQkmAC8AV/GUWPHukJ/yfONpx4Cynzt+F8QiyNkhfdyVHR1xQJ7D2br8EIJT4+CzJTa9calkUnC6ZwRfw5v145/WbD823b54PVyLR0vFFCrUQsEpZNJUTkjOwuKyWjxCgTEqy9h/hv3KZDyYdN0bU5lDnfTinXIU+ktwzVtE8iPaegFTCfnOO7PF4pf/qr3Y9wHk/iwwlSOYrJlXkckwSOgawF8tvvnpVQdDbA3QlyoImT/8GfgCGLcgd/ef66NWpKOJEBbA1fy4J1FUfYigXzr1VN/MukKzEdrTyu/9nNNdPTTktO7zAQZibZZLftVjtu5yBy14g4hdADuFmr97h+/k2jxEET1BTA4rxOpu69qzfFcCxqNefIPyxIabTngbNREn8TTlOzV5NMUQ8FWpct6dGO8i8e5cQis6YlcGVJm1yrgi24I9tyVAIpWGN4QZPMQ0P27azfXt59pMDiaKVe3klknvcqM6FtDKfHCdaOVMwsFgLypt2bNCrshpKVcad352U+mB9TVx/4QPeP899mFs1z4tzIOILjIZkciwu1vJYf/FRPu5IaVDQxOxK8Iy1waOC/XU/TCJuot1JLAKIYMr7hnTuxWyVMbC07pLvnLpa53kg9FOxBHtdMuYECa3Ua3x7RvJuebGvb2Gr45IBZjmboHV8d1tEAcAA/v1r19mmYjvlvea1g1jsdbKV6lIvmjWBLr7nw7wsNKb2XTC52Ztu6F1DkuwlnQl5F0gu9BHZoH5RhPRANxmBMGbrxH2+XAMVKFYI/UlNwH1WuP5I+YBiowweizC55PknJZg9FUQCBl2Bks6qaKbqA3Y50EtNZaVlGDPemgKrTjgZcgNY5TJu/D2Ni5NP76qa/+M26yxVdncitZA8DKZMsE+OeFBwRVFKaR1IS1xEherhUpFNaD6UEeom1ySDHNjyCOz0u9lWNl9Abu1fYO4kdjmOtM2cWR946zXapBjThBJFezxUKmHTAKYrIoSDUvweBUE5zo1jPdDQGHgE68f7GGvzMPjAYwnaRAgN1ivPWJvFuj6HM0TCttKDV86rUiT9OAVHD0ZS/eX39MQQjJy5OKpAlZlTboXTm9tiI5I7VuYnIOpHwOuZhOuy3igbclG/nVtykWsm9uXU+Z8K3WqgZfcD8svs7kjuaiPysB8S8zvjpL0/k/egfd8vS8+A58O1EeIQrpuYiB5w416LS1ZknRLjR4KJFo/cNjylJEgjfyR8W1mtRZ0rnNKn6eRgJgbvSkISEPO8emzEd+ESacvcxhf2rCHqJ5JvHc/J/FCR8IOodOD3NtihIvqv0VIxWP+pViAr9Jy0EDnV+9rvtlKlCNqoXKFPzANlIOU0f/ebGM57kelC0QTM4w+RasodPJne5T+msOID9plyRL+MIWyvSNYeBAKeCsCOG+MPRfDcG/ZdFx0zv9f/XB+LHQZOf33kifbiOw9km0n/aOcjNcZTOYq2hQxVAW99zqQ1f+q4TSjLkcNN+If6lCEs+L6GIasKofP8yArr+oHvhAwJcIKJRf44RvKL8ISXQ/7Rh4KagjuLCmIFYq7LPBvxhVIPgGMkYj6y4LWGbSQHS6d2LlzlQHcrMWLamtl9LWY5N3VR0t9rDotlt63ewg8OeQQ3AbGSxaKY6qeHR4a1SlMjMweipWEGAfrBN25424oxtz5IgrTnfZw2sHcNWvD6sLSBILodovOfF215k4wcejQ4cUDDU4Rzas6JRxtduqlbSc3uoJp5oODGKJJtbRVdU1h6DF3WsZn7I6mtBXTt7NGtw3bK2pslljFijHKvsDWiWqR2I7tF4Cqo6OPNBZkYkpETP2an1lCvVtve+HQC/VeWFOFAfGhjzAhAOE9y+rGVdcGnHb9H8/i8RPBYJLrdwgKZH4Otfevb7C+g/cY3lt5/j36ss+FckEzB9h3hGo2sM3KeHmyvlIKpqdYM0gG2GS+7CZvHUIF8NKOMj1W98x8j+BEYXwpZgb3w6mcQvL5pejGWBlv9+qHQcl9DSPoRnPtjPkApW++jO0Vd9UHDrfG7RFRoV4h7ypC+m8cxNEoMkFcvaFFGTGxzwIjaH1MglLOnaEVxUy+g4DSsR5HXfV/Il1aBPAE7wzcb3rbyA9bGG4bqEnUFLYqirO5a9UymfbYAAH3buskcwG9RHJuiL5a0LOukcoT1I/664Uap2Vwkzv3lFqfYxNnuz6fQ6cTdtbjxqtq6DFGJ2TmwBm/bawwPMUXuOVTojO+UaIVY55R8pDNTiRWsCG12cc8gAN/c9MEWaBBIdwQiUqJ0fy7i3DU7k/n57+TGM79YEITtlvPc6lf4T70vgvcRt/FrUzj7l8SiSAODEY2Spc6LmTPfEXdI9M0OZeVMbOQYkD+LnuSQuo47kpaY8/kx2mnSvFIY17RYGV5g8E2SsKdjDqRHPlDZaC0UcCbF647A1zkxbdtJhX8wevrdpLBI4R7B3MHvuvSZ45gBq3rILPTOK4UY/1hKkN+XS37GCi4crmkZUrnidamkUWksJ5vLeU8reA98mUxZS3du8UfJN8LOVPDKnLjzxzaDD+dwfe8HXMZp1ZeDL4EhAcrhE0XNjUx4k3Ln2IJUeFWrDQ3KpdG/sco7sY9wBh7olVt7X+YwKCBDvVEz2VjBhn14zcDfRoTG0QtA5bJIhnbtXCZzma/XpN3dPf4GnrsqX6GBEc50Ed5DLZK2agFoaiOCCzwG89UCFN2OvfbCnFTc5v7rgGUZvUgfarsQAuBSUEBaLLWUsHL8E9F3m9Gg1DLDYUfrr6kJJ9xXV9+HJ12wNwrUsDdgL1iGzUuAfTtePjii8EhE/vejktWvjQkl/TJ2OsfPEJ++kzYIU082Li/oQqgFqgP3t0aEXm0vNgBzO7JjikIEKvM0yBBZXvlHFCqDT865YeXt2IxTrM+urJ2gkOqLo69cWx8VCQ8CAypfMwtfdc4pF+pbzazuDb4pOPNeoIGBNDfRfzEBkJx4pHT/bRnp5Pi6GnGTDbHktW5FmGobhVRndN6C4d4/laSCWP4QU9g9sYhbFZ6/P3HaijW0LbJTTxcMMwA9S9ll1pjFttHoaNGUvvv5xnoA778R3/h4CMUb9C13Ob/d3gxhIkRIX4K9BLP7RwlQv4bpswo71n/DjlBJ/6ZiafR4DLHdtHhia7Mt7FL4dqzTcBg0NocX7utLk/hGSqxkeoG2z7dx5LNyR6lBaeLLOVmSVibDY3ti5me92V7hndYGudbAu6GA99/RLtD73gIowBEeOu2SLl6vXBMluUCJScD5w3ppERKrHDyqKJTKfLQxL+bHVSgPtees/yWuYbz10F2ANCMcPzrcCnNx7NEMhFfL1l+jIB23+YHbJ9eaFJ81dMUCju3BU3Isz8dMBh2jCuPU7F9tKp6stSk5nauwaX6aPJZ0KyADYMVCaJtLic5adwn98nlgg/Sr8y2QAmeu3Xs0yLSEUNAxuSngqT/52SnbNUQkxPlNM4WgbwNlp3b6C0crjIPzlift7wV9zZZ4gEP3g/mGtLbozjTI+oEi1P3Zt/pg0sJxdh/EBz7bJh1+OKrztlxwASuBMTKYNJkdqGYgX2GKcYqkhBC6A3p0t6dDnaVWb21mv6fp7/288JJsxbADrla8R3hgqACTVlgROeAPzAWvMM+8KzTCV5m/4a4nJFupG59yJmUYP8w8xHGJ0IfwEfufFRX7rxEScjDSBMZTP1CMRi2qgJesRx3eCBRJXyzFX9ilJ0MV6H8rtH78CyV0fTyjkC2Y0upiuStQdlJN9zzQco2SyQEbQZIsqi/Y/DvATa1liQe1d9RwY3hHOK5OWQeV1ME1Y5IX2QhxbQghhkRmk/P83Dk2MwmNDRe7g0FL060s0kXU3c13TMw98D6a8wFWJeeVL6uEF1bW8f9udeUIYoxHBec6dTqZ6B8lTh3ULPyu4clFNbgOlE3Nhqse9bS62FqNDA/3NGR+kj81nfbLEv5je0IVxXZ9uQiRxwO32qUNioo15guaoxn501du6gY7JGGEqe6wB508EOv1ZqX+GJXDDoKPP4aiZYmL/3x0WgaYZIO0NUbd6AS8fuF63qQb2cLs4S20Lr0kIJLMvpHmqvizWb3B99LUdGjyktjRKhstv6d0sjvFY/tJTbhKUa3xYj5ycsB7IBzB6bjjBYZtDPZUiyDJ30sY9ogki4KR28Bf8jpMCV50koabfmw2g9AVhjL0/LEp+0zPCJq2mBptIJMeaM2KXrZb7hDdiInUJDyRov60+ET4M5hT3ilvfKKD2zOHh+z5vn5t0aZ6O1QLjgOQnlcSIlx3qNakKm+IbFRoByG2OwldC0do7Lj+CedM6edO0Yny5WwmNRKhd28WDYctzHl9imzNNq0IzwKoHlvZ/xpUIYdRZwPafwWLsIhf6HylJYQ8yfCBpBCPv9XONutaiCAjAvOkMC6Vn0ezJO1+UjTcI1JwQWC1bAEs7itS8R4Akox+i2AVXvZBx5YUyoAkQcVj/rGjWrB5ZDoxA9J6EnSkZ2TSpfDgn16TWIoGuozdHxWdvnI6OW0jj3HW0U+9G9/Ix1qov/3M8ZoKOEVNoGHhcU46LM/f1dGXGFDMRY9j8oztfzZYVL28W5L3BmFi/CWKQRw9jhr6DlWZENXFvKnc13HkYq6YtGmuTxFpJhl2NtdbH0VgbTKR8pGjjQUHIKEc3RWt4N8pnu1CLwY9e+egfZIMdeP0Pht+PImLMg9EtPb1zcu+dOpWmPCdcjUwHMkDPy7YBxpmKNoT3t0cedztxbyQYZB9T3M2Rv7L+0uh6AOwzYpIMVjkIUJBcSkJZwSo+xLmAoezaQiASHlAPoV8b/q6kHxQfI1ESBY7L1KICBDFYAU37qK7IXJtRUOdkwAYuiIbvNO5eFWWFvP22j6E2d58VjTHrLpQH8t1yZFbIHIrKuymmhy3MNSN3TfXgz9N9lrqxvZQtvtIdpVEyXaR9cDu7sX+m2pv+sqq6N766GJcPCtqaPYwNmCwnIkA8aL7oE/On/iuXyc2poKD4Kok7ZPpwT8yH1aAQtdQ+990uWZTq0bvvnBIVrMJ2npUNkrf/guqZgvBwrfogOtMykfQbeYhXwlgAHbRlWjpW6llTTYfiKz88MfpzlyfDEwHwq/D4aVrjvlaoiC4iL2sswMdkzVUiaJUj41sAI7V+j6Rym4rJn9gEntYLYW0phJxCr26/c2L0k28tSGeF0NGvLzqvGu4Rx0wanAH9SNZnbSkWkhb4Qmw8Iy2RbwTm8ZjHULo+m1faj1b2xK1UIKKK9b+j2YLEUsffalfE2OH23MsxanMAlzA/XfEbZfPdV8oiyJQ2yWggWDmyORLtu9zH2IjukdvE+LlQPoly1SJTJX5AlIwpAd8EeQt2YodOYZIIny8w04bp4oy1SI1zGQRmAiZBuUIeDs8xFdoQ0L9ZttPw6YS/yhsfPZiY8RIhGIvkUDQ/DNLl6kRoM2o80gP7aCBkJFGSUIL/1RGg8GvNu7hAzl8jbXGdJ+jO9XLMlRa5WtTZc6YtpRcbKi5ggIcvCk7Dkd00UOsN/fWguTgRmDXNmeHjGtsuCEcp60ccoGcT+3jHE/2WpFroqhFULINf8ngsKLMdip+5t85bsxmqFfya6Ib2tuFpzdzR5hojSyKLnurE0VRlk3lGG2Fu05kE4GVC28HGKgYPhrAGzt++04IpSv1fGyw8hAcdyUzOvloYJvr/mgsqwrmHSop8J7tf/EL+g8ED+TtcghNd4z70UIkHvLphG3HNj4iyR8mtXjrSJhVMxLqAHMLUTIgtjWV8WgCg906822GYi+4N3CyPPClgySHsoaUUoAgMsSJ4LXcCrTQ2lQsLul9wWWivT8t6kQhMFtPap1msIBLr8FyYzCxkSj2ZYkFtb41j0onbVCByVOPFlXAmmEzUcGS3ZqjKb0AIDneseGRRkC6aHrjotqllhdzk9FbHfh/effa5ecAjggA25+aHib4a/yKCihiS9GGkdqtke5KZibKf+uJzGlVgZU77DzAi9stJheO7UFkw5yY/h6Dm3Vb0jlyqPMNg7wgaXJnUklZd/g9V9QiFMp7k49QPSpPLrbOAXTLmwIP5HOY8pj1z09YW3DPGlN4FLfF2XN0GVQUD0qJAkjuwWt+eZnNPoh7urJ/tZuS0Nci3qoVFi0kA3b/m0FAfV3dKR7369At9ahhiaQiiE6P6dBhu7EKddI1ApQUecir8JorIwkIc69NBn5GRgVrwl914j98zEkZICwvA0GnENypQRpEHhr1fxUzioxLUKUJ8hOpzMJwqFOasUNJ+m5+R/yT9ggWr52BnPReJzMRsQNaPM7nIJKZqf7VSf2XsAWQFQ/6uRMtE9KoIOBAByUgynwGl45wWZtbgnXhN3GzdFyYlV9qnrqle7Q558Mzji0Edih6E0mp7Ux4NqXWvJ+6BI+25cuYKK0QobJ3rct9QO/HtBlHyydVHMk1q/V33x+lSRJmL+zex1UvgWL06V17Pf+LhpUtrH5kfcNq9lDSUJSwrp5eeS3rwj9CjgCWvXpzn45ie7p7ati2/6v3XGfloUWq/+VLP02cMrSxmoPWBoJiONIJCMnj+XEyjrakWxlFL09rTCnRBcDTyhUvb0OenGfgdilnKORwf62QyyfcsQIZ8JOTPRfd/tNCZh3Hk3BZ3oVG1y4Hq81IYLSB0DH/8XND5F2jb/Ww7L/ItBCd/h0XnmGY3PkEkpeb1n+Q3RjMeZyCc5D8J4oRXHpcw+gyEg0kBCoMSpAnlGBKsXzwGUG6f1ifqX1acw+th8V9QQoZGgweuE083khuDWeUHynwf9Hdd9ZNANPdBaTWQErDu3575BatKUj90mfLOvBA3Kp3Zv8TEvyJTLYjia1GtJN2ooEy9xbObxEKc/Tle72EG5Xn1T05/z+y2Ilr6xMBX2jkB4jiOksCZnLI/LhTNv7/YLqqKg1iv5jdGa+ewuTS+ehlIzAVZrjXKZ3Qg/JlYntByCnaXBgCcrA+pVIMp9WMFTQNOqX9zpRhOpMSR82Qx4PeQ15CjuSVGcoAaEQAi4r4ZDCQhl06N93ZRiBmQ6qFKUs5+QMvsq2ZBpQ4RYUnjm8Sc15hO9XAGJuZjV3MH4QnYY+myHpXzGOOd38xSOLAKJqFIUMylxrSm2Cgvrwi0d1h1sIPdhaRC/hZmiQPbVxP3ZHplBitFDES8S0L01DUHhphmFm7lVdbtG5wsUYkLYZCYtuX6U2WmlnPrbGd7cl7GOlS7kyX7QZF5KeHRHFYi4R2a6qoZ1D7dUOBp4EwmTpDqUc2rOtMbfbGxtkFtchLKiZwecQinBe+tXx6fSGZZkr4lm6sm+pO9pOXlfGWvhUS0icd5iWLcwQtHc9/OnNgqH14xLfterv7CSRwV7ZF5XwtYFIqvmnOZ6sWi23sWGJlvw5IP0gDVUmWandW9x9XDQn4vBIUQZLwV6LDXbNvxLnvwC1cfJnShkTrLsIKV/eUuPphlnvIhx75SvpZaXi5rIgq67dmB6+QUxtAjQlr0AECH/IQbcoUaZCq096FbO64SZ4AdqZrk1xk8f+qDIqEOvVXoTNzMN0x23hmEJK17TM0DQSz11sSkBp8m2SDI7QSo4u5DGOatCwCFtewQvUBVPgj3oRwkWJY6fOPKyyBt3ueMeCzzfy4nrUcnmHtR6poolCRyGZEfZPJQfUadlBqH+BjZit0H0S7K+u2RBp53mJ8SZEFPJd9wsy79cdxclxoaNxcFwUD77lnoo1ncFiLUeo/559d53JyQF9fy8NjjoBAO+qvDYuz6cBdep+ZEqasq7eYp8wzNCYPY8gMxp/5sGd7zLeUAdkGr7Y/ALs3AZHsWtbm///8lCLHEUHO9CtD6xZ6C/3V88T+Ztg+3N/UOoh04jzrplP+glMoCKObG3PZ+yXnKz0MGOCrdgkVrNuF9rb9QiP97XGKIQEIh0maMKHt9MNcI6QZ8FM217fpoe5Si6/GZ6dUGSnlj/8OD/SUMhkoyzh8az4qPxeRA5fqrZqCXwK9G/OMaW4GXf0lFOnN11BOxvW9UUy0FPlCu5D2ZKmA3MJoe5xF0xzkT9lNE+HrcXjhLPII8wH7QqyCePfcF+HN+c6omzZoO9Hgtxm+9i6uceDCYjlDq1o20cn2JAFCDVW86TWoM9d940ublfHvEzv/qT3mNsoFfFa9JzYh1gbfpf8Xo03oQZ79cT5OnEEhWJVysdIILS3GHI+PZ8fAGm5qyyDzYGDl/Ax5dCRP9j46iDIMjz+IewoUqEJfWSXLAosPIzHDewVk3W/jMV2fJiN6FwHFXOG2mfPOxz5OnGlR4DOC22LYP7gtzv8wQgpdQ32OysnIESWeee7iHrQeuciNShLDw116LFzCzO3SFtM6a+TIZPkPIuWNSPWfWBPVhnwVXEXugeSVyBpk1wQ8p3xPvhuQJzC8rQDISH38ABUdxuAn50YbC7oAPD1YrLijOwDqxsTgA+YTwVMA9IKIkmUvZ0ToQam5d92ddjGodP0jjVU1cgePuIVFhka6ZaNsp2JcWS4bGB2Ev5vcFUijxaTFjnSSqeiWaZFkDRM415jta8UgOHpGZvYbrWJuVo/PhwaA6UzTu/84/uKPRNUtk8kLQeHYh4viF4jLjCHWb9zBS4saruq5EV9u5fUDFJp7GXHnR3sNm96Ara2C8y9ThSrYHan6pPZH8YunIKR9ATdZTRPwYg5yb/VbqM48vNQCZe2cOYUw+QiXCpclSzHnaFw6nX+mks/2T375UVv07tDkCDHkPtWlYU69MDsQY6GRNRQHi6t8ZYTSfArmTC52AkPh3bhyNyiDBgyaIXY6s0K/V7QoOgpHbuXnahSnWLZQCaKsIybtRmmpgljmiRbMrZejFJjM6yVUDeBG9FUM5dQEcfcCD27vpo8rWUzoWA6NmqYi8vIvV0BtnRSItH0YDtOiAEyURhL+qP8iupBW6Pn98EyAHU4zttm/68hXugjfQWYb1Pecvpz2lSp3HjJ539IzB4QQYn7k6qg26JY2KRjtQdbijE+iN1vTrtLVdqiIilPThyhaM3MEx6rhQB2kYe9p4MkmsTQcZQAFqefuR9VV3RMaKruVvPHl1VIkslCtsxuTvW5niP9IMl+w1AM6Hx5i5JK1sFT7z+r8boIV30my2f5u735P3xsT3ja3aGbAwxF4vKEZ3LqAXVAww/2SQJPX3o6ulq9W1x0FEx7wcp/atclSlh1QDtKZbiUA3hjolpJOH0gWLi4BshZJgGdZ9y6jrJfcD0x1U0/lUeV6udU/YDRGqKv+mUZdv/8Q4XbkC4+gUMG71jqVNl10frrCTeO8y5B11nKuHYMQmjRvu0hrxrJjJ9jL2irPpYxLMtZ5/4pNqOwMAsXcKf3jDoyXNtU6AkYcuPw4ppUiP7hSy3G9SIq+CK00vYIM4qJkXVV3TxwvvnNMZ4wi+Sh1Jhu+Ugpvua/BK9SSd7txAnGgwbx/zotlO09FaNWrZDseXErtYakACxUmn6sgiX7wHkTQGQs3F+EuW2AKt+2iwFPRw4hfdxq2WZ1j7LvsQyWiWBeuvwMY5v1mv+kFrPbTf0hd6IGKgNkstWY1+QrwrbE9rQvaJKTqmWvR6UPVOp2ezDs5giDjJMKWgWBwO+xQzob2AYz9zyJ3Pc5+0nEzXhHdjVZXX8av0A6yzTdhTAPLAMx1xIeTfKljsIuyOvPIm/Jhd9oA5L1rKrYTwnVmhIDlDdXIwN+NyhdfqnVOVWQAAAAA", "pan": "data:image/webp;base64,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", "jen": "data:image/webp;base64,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", "con": "data:image/webp;base64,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", "ran": "data:image/webp;base64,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", "piz": "data:image/webp;base64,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", "mon": "data:image/webp;base64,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"};
AVATARS.push(['a:con',0,'Conejo'],['a:ran',2,'Rana'],['a:mon',3,'Mono'],['a:piz',4,'Pizza'],['a:hip',5,'Hipopótamo'],['a:pan',7,'Pantera'],['a:jen',0,'Jengibre','dic']);
const NAV_INI=new Date(2026,11,1), NAV_FIN=new Date(2027,0,1); // diseño de diciembre 2026: del 1 de diciembre al 1 de enero 2027 a las 00:00
function navidadOn(){ if(MODO_PREVIEW&&S.dicSim) return S.dicSim==='on'; const n=new Date(); return n>=NAV_INI&&n<NAV_FIN; }
function esDiciembre(){ return navidadOn(); } // el jengibre solo se obtiene en diciembre 2026; después no vuelve
const tieneJen=()=>!!(S.nv&&S.nv.equip&&S.nv.equip.jen); // fecha en que lo obtuvo; viaja con la cuenta
const avDisp=a=>!a[3]||esDiciembre()||tieneJen(); // después de diciembre solo lo ve quien lo obtuvo
const avLista=()=>AVATARS.map((a,idx)=>[a,idx]).filter(x=>avDisp(x[0])).sort((x,y)=>(y[0][3]?1:0)-(x[0][3]?1:0)||x[0][1]-y[0][1]||x[1]-y[1]);
/* Selector de avatar: se abre al tocar tu avatar (inicio, Tú y tu perfil) */
function openAvatares(){ if(!S.lvInfo) renderNivel(); const L=S.lvInfo; S.amSheet='av';
  const lista=avLista(), libres=lista.filter(x=>x[0][1]<=L.i).length;
  openSheet('<h3 class="sim-h" id="nwTecTitle">Elige tu avatar</h3><p class="sim-sub">Tienes '+libres+' de '+lista.length+'. Subes de nivel entrenando y desbloqueas más. Tus amigos lo ven en tu perfil.</p>'+
   '<div class="avp-cur"><span class="avp-big">'+avH(L.activeAv)+mcH(marcoMio())+'</span><span><small>Equipado</small><b>'+(AVATARS.some(x=>x[0]===L.activeAv)?avNom(L.activeAv):'El de tu nivel ('+LV[L.i][1]+')')+'</b></span></div>'+
   '<div class="avp-grid">'+lista.map(([a,idx])=>{ const lk=a[1]>L.i, on=a[0]===L.activeAv;
     return '<button type="button" class="avp'+(a[3]?' dic':'')+'" data-avp="'+idx+'" aria-pressed="'+on+'"'+(lk?' disabled':'')+' aria-label="'+(a[2]||'Avatar '+a[0])+(lk?', se desbloquea en nivel '+(a[1]+1):'')+(a[3]?', edición Navidad 2026':'')+'"><span class="avp-c"><b class="avp-e">'+avH(a[0])+'</b>'+(lk?'<i>🔒</i>':'')+'</span><small>'+(lk?'Nivel '+(a[1]+1):a[3]?(esDiciembre()?'🎄 Diciembre':'🎄 Navidad 2026'):(a[2]||'Nivel '+(a[1]+1)))+'</small></button>'; }).join('')+'</div>'+
   '<h4 class="mcp-h">Marcos animados <span class="mcp-pro">Pro</span></h4>'+(S.pro?'':'<p class="sim-sub" style="margin-top:0">Hazte Pro para equipar un marco. Así se ven con tu avatar:</p>')+
   '<div class="avp-grid">'+MARCOS.map(([k,n])=>{ const on=(marcoMio()||'')===k&&(S.pro||!k); return '<button type="button" class="avp mcp'+(k&&!S.pro?' mcp-lock':'')+'" data-mcp="'+k+'" aria-pressed="'+on+'" aria-label="'+n+(k&&!S.pro?', solo Pro':'')+'"><span class="avp-c avp-cm">'+avH(L.activeAv)+mcH(k)+'</span><small>'+n+'</small></button>'; }).join('')+'</div>'); }
document.addEventListener('click',e=>{ const t=e.target; if(!t.closest) return;
  if(t.closest('[data-avpick]')){ e.preventDefault(); e.stopPropagation(); openAvatares(); return; }
  const b=t.closest('[data-avp]'); if(b&&!b.disabled){ S.nv.equip.av=+b.dataset.avp; nvSave(); renderNivel(); openAvatares(); toast('Avatar equipado: '+avNom(AVATARS[S.nv.equip.av][0])); try{ renderAmigos(); }catch(_){} }
  const mb=t.closest('[data-mcp]'); if(mb){ const k=mb.dataset.mcp; if(k&&!S.pro){ toast('⭐ Los marcos animados son parte de Newen Pro'); return; }
    S.nv.equip.mc=k||null; nvSave(); renderNivel(); openAvatares(); toast(k?'Marco equipado: '+MARCOS.find(m=>m[0]===k)[1]:'Marco quitado'); try{ Pp.subirMio(); }catch(_){} }
},true);
const avNom=v=>{ const a=AVATARS.find(x=>x[0]===v); return a&&a[2]?a[2]:v; };
function avH(v,fb){ v=String(v||''); if(v.indexOf('a:')===0){ const k=v.slice(2); if(AV_IMG[k]) return '<img class="av-img" src="'+AV_IMG[k]+'" alt="">'; v=fb||'🌱'; } return v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
/* ---------- Marcos animados (Pro): van alrededor del avatar en Inicio, Tú, el selector y tu perfil público ---------- */
const MARCOS=[['','Sin marco'],['rayo','Rayo'],['dorado','Brillo dorado'],['arcoiris','Arcoíris neón'],['burbujas','Burbujas']];
const MC_OK=k=>MARCOS.some(m=>m[0]&&m[0]===k);
const MC_SVG='<svg viewBox="-14 -14 128 128" aria-hidden="true">';
function mcH(k){ if(!MC_OK(k)) return '';
  if(k==='rayo') return '<i class="mc mc-rayo" aria-hidden="true">'+MC_SVG+'<circle cx="50" cy="50" r="56"/></svg></i>';
  if(k==='burbujas') return '<i class="mc mc-burbujas" aria-hidden="true">'+MC_SVG+'<circle class="mcb-r" cx="50" cy="50" r="56"/>'+[[2,90,5,0],[14,104,3.5,.4],[96,96,4.5,.8],[106,70,3,1.2],[-6,62,3.5,1.6],[88,108,3,2],[30,110,4,.2],[70,110,3.5,1]].map(b=>'<circle class="mcb" cx="'+b[0]+'" cy="'+b[1]+'" r="'+b[2]+'" style="animation-delay:-'+b[3]+'s"/>').join('')+'</svg></i>';
  if(k==='dorado') return '<i class="mc mc-dorado" aria-hidden="true"><b></b>'+MC_SVG+[[50,-10,0],[104,40,.4],[8,100,.8]].map(p=>'<text x="'+p[0]+'" y="'+p[1]+'" style="animation-delay:-'+p[2]+'s">✦</text>').join('')+'</svg></i>';
  return '<i class="mc mc-'+k+'" aria-hidden="true"><b class="g"></b><b></b></i>'; }
/* Tu marco: solo se ve mientras eres Pro (si dejas de serlo queda guardado y vuelve al renovar) */
function marcoMio(){ const k=S.nv&&S.nv.equip&&S.nv.equip.mc; return S.pro&&MC_OK(k)?k:''; }
function aplicarNavidad(){ if(esDiciembre()&&S.nv&&!tieneJen()){ S.nv.equip.jen=hoyISO(); nvSave(); if(S.lvInfo){ const m='🎁 Desbloqueaste el avatar de jengibre. Es tuyo para siempre'; setTimeout(()=>{ if($('#tour')&&!$('#tour').hidden) S.toastPend=m; else toast(m); },900); } S.dicHecho=null; }
  const on=navidadOn(), r=document.documentElement; const k=on+'|'+esDiciembre(); if(S.dicHecho===k) return; S.dicHecho=k;
  r.classList.toggle('nw-dic',on); const sm=document.querySelector('.hero .brand small'); if(sm){ if(!sm.dataset.orig) sm.dataset.orig=sm.textContent; sm.textContent=on?sm.dataset.orig+' · Diciembre':sm.dataset.orig; }
  const tg=document.getElementById('nwDicTag'); if(tg) tg.hidden=!on; try{ if(S.lvInfo) renderNivel(); const ls=document.getElementById('levelSheet'); if(ls&&!ls.hidden) renderLevel(); }catch(e){} }
setInterval(aplicarNavidad,60000); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) aplicarNavidad(); });
const TITLES=[['Principiante',0],['Constante',1],['Sin Excusas',2],['Imparable',3],['De Hierro',4],['Bestia',5],['Titán',6],['Élite',7],['Maestro',8],['Leyenda Newen',9]];
const PHRASES=['La constancia vale más que la perfección.','Un entrenamiento malo sigue siendo mejor que ninguno.','Tu yo del futuro te va a agradecer la serie de hoy.','No negocies con la pereza: empieza y el impulso llega solo.','La fuerza se construye en los días en que no tenías ganas.','Pequeños hábitos diarios crean cambios gigantes.','Cada repetición cuenta, incluso cuando nadie mira.','Descansa si lo necesitas, pero nunca abandones el proceso.','Hoy entrena por disciplina; mañana será por orgullo.','El progreso lento sigue siendo progreso.','Domina lo básico y los resultados serán inevitables.','Más fuerte que ayer, un poco más cerca de tu mejor versión.'];

/* Todo lo del nivel se guarda en una sola clave; viaja en el respaldo y en la cuenta (progreso.datos) */
const NV_KEY='newen.v3.nivel';
S.nv=(()=>{ const x=leerLS(NV_KEY,1)||{}; return {equip:x.equip||{av:null,ttl:null,lastLv:null},pins:x.pins||{},hab:x.hab||{},ds:x.ds||{}}; })();
S.pinsAll=false; S.pinFilter='all';
function nvSave(){ try{ localStorage.setItem(NV_KEY,JSON.stringify(S.nv)); }catch(e){} try{ Sync.luego(); }catch(e){} }

/* Fechas por día calendario (a prueba del cambio de hora) */
const nvIso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const nvSumar=(iso,n)=>{ const d=new Date(iso+'T12:00:00'); d.setDate(d.getDate()+n); return nvIso(d); };
const nvLunes=iso=>{ const d=new Date(iso+'T12:00:00'); d.setDate(d.getDate()-((d.getDay()+6)%7)); return nvIso(d); };
const fechaCorta=iso=>iso.split('-').reverse().join('-');
const multForStreak=w=>w<=1?1:Math.min(STREAK_MAX_MULT,+(1+(w-1)*STREAK_STEP).toFixed(1));
function lvOf(xp){ let i=0; LV.forEach((l,j)=>{ if(xp>=l[0]) i=j; }); return i; }

/* Ejercicios de hoy: si marcas y además anotas el mismo ejercicio, cuenta una vez */
function extraMarcadosHoy(){ const h=hoyISO(), anotados=Object.values(S.lg.d).filter(x=>x.some(s=>s&&s.f===h)).length, marcados=Object.values(S.done||{}).filter(Boolean).length; return Math.max(0,marcados-anotados); }
/* Una sola racha en toda la app: semanas en que cumples los días de tu plan (mínimo 2 si no hay plan) */
const nvNeed=()=>{ let n=0; try{ n=calSched().length; }catch(e){} return n>0?n:STREAK_MIN_DIAS; };
function syncHabitos(){ const n=$$('[data-habit]').filter(c=>c.checked).length, t=hoyISO(); if((S.nv.hab[t]||0)===n) return; if(n) S.nv.hab[t]=n; else delete S.nv.hab[t]; nvSave(); }

function calcRacha(){
  const today=hoyISO(), curW=nvLunes(today), byWeek=new Map();
  const add=(f,n)=>{ const w=nvLunes(f); if(!byWeek.has(w)) byWeek.set(w,{days:new Set(),count:0}); const e=byWeek.get(w); e.days.add(f); e.count+=n; };
  Object.values(S.lg.d).flat().forEach(s=>{ if(s&&s.f) add(s.f,1); });
  const extra=extraMarcadosHoy(); if(extra>0) add(today,extra);
  try{ calDone().forEach(f=>add(f,0)); }catch(e){} // también cuentan los días de otros deportes
  const need=nvNeed();
  const weeks=[...byWeek.keys()].sort(), firstW=weeks.length?weeks[0]:curW, multByWeek=new Map();
  let run=0,bestStreak=0,shields=0,savedLastWeek=false,pastXP=0;
  for(let w=firstW; w<curW; w=nvSumar(w,7)){
    const info=byWeek.get(w), days=info?info.days.size:0, count=info?info.count:0; let m=1; savedLastWeek=false;
    if(days>=need){ run++; if(run>bestStreak) bestStreak=run; if(run%SHIELD_EVERY_WEEKS===0) shields=Math.min(SHIELD_MAX,shields+1); m=multForStreak(run); }
    else if(run>0&&shields>0){ shields--; savedLastWeek=true; m=multForStreak(run); }
    else run=0;
    multByWeek.set(w,m); pastXP+=Math.round(count*10*m);
  }
  const cur=byWeek.get(curW)||{days:new Set(),count:0}, daysThisWeek=cur.days.size, weekDone=daysThisWeek>=need;
  const streak=weekDone?run+1:run; if(streak>bestStreak) bestStreak=streak;
  if(weekDone&&streak%SHIELD_EVERY_WEEKS===0) shields=Math.min(SHIELD_MAX,shields+1);
  const mult=multForStreak(streak); multByWeek.set(curW,mult);
  return {exXP:pastXP+Math.round(cur.count*10*mult),streak,bestStreak,shields,savedLastWeek,nextShieldIn:SHIELD_EVERY_WEEKS-(streak%SHIELD_EVERY_WEEKS),mult,nextMult:multForStreak(streak+1),daysThisWeek,weekDone,multByWeek,need};
}

function chequearChapitas(lvIdx,st){
  const hs=Object.values(S.lg.d).filter(h=>Array.isArray(h)&&h.length), all=hs.flat(), today=hoyISO();
  const dias=new Set(all.map(s=>s.f).filter(Boolean)); if(Object.values(S.done||{}).some(Boolean)) dias.add(today);
  const series=all.reduce((a,s)=>a+((s.s&&s.s.length)||1),0), habits=$$('[data-habit]'), ag=$('[data-habit="agua"]'), desde7=diasAtras(7);
  const R={'primer-paso':all.length>0||Object.values(S.done||{}).some(Boolean),'hidratado':!!(ag&&ag.checked),'dia-perfecto':habits.length>0&&habits.every(c=>c.checked),
    'semana-de-3':[...dias].filter(f=>f>=desde7).length>=3,'sube-peso':hs.some(h=>h.length>1&&pTrab(h[h.length-1])>pTrab(h[0])),'racha-2':st.bestStreak>=2,
    'sesiones-10':dias.size>=10,'series-50':series>=50,'rompe-records':hs.some(h=>h.length>1&&pTrab(h[h.length-1])>Math.max(...h.slice(0,-1).map(pTrab))),
    'mes-hierro':st.bestStreak>=4,'sesiones-25':dias.size>=25,'nivel-5':lvIdx>=4,'sesiones-50':dias.size>=50,'series-200':series>=200,'centurion':dias.size>=100,'leyenda':lvIdx>=9};
  try{ Object.assign(R,fdPinsR()); }catch(e){}
  const nuevas=[]; PINS.forEach(p=>{ if(R[p.id]&&!S.nv.pins[p.id]){ S.nv.pins[p.id]=today; nuevas.push(p); } });
  if(nuevas.length) nvSave(); return nuevas;
}

function xpBreakdown(){
  syncHabitos(); const st=calcRacha();
  const habXP=Object.entries(S.nv.hab).reduce((a,[f,n])=>a+Math.round(n*5*(st.multByWeek.get(nvLunes(f))||1)),0);
  const pinXP=()=>PINS.reduce((a,p)=>a+(S.nv.pins[p.id]?RARE_XP[p.r]:0),0);
  let nuevas=[]; for(let k=0;k<4;k++){ const n=chequearChapitas(lvOf(st.exXP+habXP+pinXP()),st); if(!n.length) break; nuevas=nuevas.concat(n); }
  const px=pinXP(), ex=(Auth&&Auth.user&&Auth.xpExtra)||0, dx=dsXP(), cx=fdXP(); return {exXP:st.exXP,habXP,pinXP:px,adminXP:ex,dsXP:dx,comXP:cx,total:Math.max(0,st.exXP+habXP+px+ex+dx+cx),st,nuevas};
}

function launchConfetti(){ const box=$('#confettiBox'); if(!box||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  box.innerHTML=''; const colors=['#D9F99D','#FACC15','#38BDF8','#C084FC','#F43F5E'];
  for(let k=0;k<28;k++){ const el=document.createElement('i'); el.className='cf'; el.style.left=Math.random()*100+'%'; el.style.background=colors[k%colors.length]; el.style.animationDelay=(Math.random()*.4)+'s'; box.appendChild(el); }
  setTimeout(()=>{ box.innerHTML=''; },2400); }

/* Tarjeta mini de Inicio (la llama renderHoy) */
function renderNivel(){
  const br=xpBreakdown(), xp=br.total, i=lvOf(xp), next=LV[i+1];
  const pct=next?Math.max(0,Math.min(100,Math.round((xp-LV[i][0])/(next[0]-LV[i][0])*100))):100, E=S.nv.equip;
  if(E.lastLv===null){ E.lastLv=i; nvSave(); } // primera vez con la 3.1: sin fiesta por niveles que ya tenías
  else if(i>E.lastLv){ E.lastLv=i; nvSave(); launchConfetti(); toast('🎉 ¡Subiste a nivel '+(i+1)+': '+LV[i][1]+'!'); const b=$('#levelBadge'); if(b){ b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } }
  else if(br.nuevas.length&&S.nvListo){ launchConfetti(); toast(br.nuevas.length===1?'🏅 Nueva chapita: '+br.nuevas[0].n+' (+'+RARE_XP[br.nuevas[0].r]+' XP)':'🏅 ¡'+br.nuevas.length+' chapitas nuevas!'); }
  S.nvListo=true;
  const activeAv=E.av!==null&&AVATARS[E.av]&&AVATARS[E.av][1]<=i&&avDisp(AVATARS[E.av])?AVATARS[E.av][0]:LV[i][2];
  const activeTtl=E.ttl!==null&&TITLES[E.ttl]&&TITLES[E.ttl][1]<=i?TITLES[E.ttl][0]:(S.exp==='si'&&i===0?'Con experiencia':LV[i][1]);
  const set=(id,v)=>{ const el=$('#'+id); if(el) el.textContent=v; };
  set('levelNum','Nivel '+(i+1)); set('levelName',activeTtl); { const lb=$('#levelBadge'); if(lb) lb.innerHTML=avH(activeAv,LV[i][2])+mcH(marcoMio())+'<i class="avp-pen" aria-hidden="true">✏️</i>'; } set('xpText',xp+' XP');
  const sm=$('#streakMini'); if(sm){ sm.textContent=br.st.streak>0?'🔥 '+br.st.streak+' sem · x'+br.st.mult.toFixed(1):'🔥 '+br.st.daysThisWeek+'/'+br.st.need+' esta sem'; sm.classList.toggle('hot',br.st.streak>0); }
  set('lvMiniHint',PINS.filter(p=>S.nv.pins[p.id]).length+'/'+PINS.length+' chapitas · Toca para ver ›');
  const xf=$('#xpFill'); if(xf) xf.style.width=pct+'%'; const xb=$('#xpBar'); if(xb) xb.setAttribute('aria-valuenow',pct);
  S.lvInfo={xp,i,next,pct,br,activeAv,activeTtl};
  try{ Pp.subirMio(); RkG.subir(); }catch(e){}
}

function renderLevel(){
  renderNivel(); const L=S.lvInfo, st=L.br.st;
  $('#lvSum').innerHTML='<div class="lv-b" aria-hidden="true">'+avH(L.activeAv)+mcH(marcoMio())+'</div><div style="flex:1;min-width:0"><small>Nivel '+(L.i+1)+' · '+LV[L.i][1]+'</small><b>'+L.activeTtl+'</b><div class="xp-bar"><i style="width:'+L.pct+'%"></i></div><p>'+(L.next?L.xp+' / '+L.next[0]+' XP (faltan '+(L.next[0]-L.xp)+' XP)':L.xp+' XP · ¡Nivel máximo!')+'</p></div>';
  $('#xpBreakdown').innerHTML='<div class="xp-pill">💪 Ejercicios<b>+'+L.br.exXP+' XP</b></div><div class="xp-pill">💧 Hábitos<b>+'+L.br.habXP+' XP</b></div><div class="xp-pill">🏅 Chapitas<b>+'+L.br.pinXP+' XP</b></div>';
  const faltan=Math.max(0,st.need-st.daysThisWeek);
  const dots=Array.from({length:st.need},(_,k)=>'<i class="streak-dot'+(k<st.daysThisWeek?' on':'')+'"></i>').join('');
  const shieldIcons=Array.from({length:SHIELD_MAX},(_,k)=>'<i class="'+(k<st.shields?'on':'')+'">🛡️</i>').join('');
  let msg=st.weekDone?(st.mult>=STREAK_MAX_MULT?'¡Multiplicador máximo alcanzado! Sigue así.':'Semana asegurada. La próxima: x'+st.nextMult.toFixed(1)):'Te '+(faltan===1?'falta 1 día':'faltan '+faltan+' días')+' esta semana para '+(st.streak>0?'llegar a '+(st.streak+1)+' semanas':'activar tu racha')+'.';
  if(st.savedLastWeek&&!st.weekDone) msg='🛡️ Un escudo salvó tu racha la semana pasada. '+msg;
  const shieldHint=st.shields>=SHIELD_MAX?'Escudos al máximo (3/3)':'Próximo escudo en '+st.nextShieldIn+' sem';
  const sc=$('#streakCard'); sc.className='streak-card'+(st.streak>0?' hot':'');
  sc.innerHTML='<div class="streak-main"><b>🔥 Racha semanal: '+st.streak+' '+(st.streak===1?'semana':'semanas')+'</b><small>'+msg+(st.bestStreak>st.streak?' Récord: '+st.bestStreak+' sem.':'')+'</small><div class="streak-meta"><div class="streak-dots" aria-label="'+st.daysThisWeek+' de '+st.need+' días esta semana">'+dots+'</div><span class="shields" title="'+shieldHint+'" aria-label="'+st.shields+' de '+SHIELD_MAX+' escudos de racha">'+shieldIcons+'</span></div></div><div class="streak-mult"><strong>x'+st.mult.toFixed(1)+'</strong><span>XP</span></div>';
  const filtered=PINS.filter(p=>S.pinFilter==='got'?S.nv.pins[p.id]:S.pinFilter==='lock'?!S.nv.pins[p.id]:true), list=S.pinsAll?filtered:filtered.slice(0,8);
  $('#pinCount').textContent=PINS.filter(p=>S.nv.pins[p.id]).length+' de '+PINS.length;
  $('#pins').innerHTML=list.length?list.map(p=>{ const ok=!!S.nv.pins[p.id]; return '<button type="button" class="pin'+(ok?'':' locked')+'" data-r="'+p.r+'" style="--pc:'+p.c+'" data-pin="'+p.id+'" aria-label="'+p.n+(ok?'':' (bloqueada)')+'">'+(ok?p.ic:'🔒')+'</button>'; }).join(''):'<p style="grid-column:1/-1;font-size:.82rem;color:var(--ink-soft)">No hay chapitas en esta categoría.</p>';
  const mb=$('#pinsMore'); mb.hidden=filtered.length<=8; mb.textContent=S.pinsAll?'Ver menos':'Ver todas ('+filtered.length+')'; mb.setAttribute('aria-expanded',String(S.pinsAll));
  const AVV=avLista();
  $('#rwCount').textContent=(AVV.filter(x=>x[0][1]<=L.i).length+TITLES.filter(t=>t[1]<=L.i).length)+' de '+(AVV.length+TITLES.length);
  const E=S.nv.equip;
  $('#avatars').innerHTML=AVV.map(([a,idx])=>{ const lk=a[1]>L.i, pr=a[0]===L.activeAv, img=a[0].indexOf('a:')===0; return '<button type="button" class="acc-btn'+(img?' acc-img':'')+(a[3]?' acc-dic':'')+'" data-av="'+idx+'" aria-pressed="'+pr+'" aria-label="'+(a[2]||a[0])+(lk?' (se desbloquea en nivel '+(a[1]+1)+')':'')+(a[3]?' (edición Navidad 2026)':'')+'"'+(lk?' disabled':'')+'>'+avH(a[0])+(lk?'<span class="lock">Nv '+(a[1]+1)+'</span>':a[3]?'<span class="lock dic">'+(esDiciembre()?'Diciembre':'Navidad')+'</span>':'')+'</button>'; }).join('');
  $('#titles').innerHTML=TITLES.map((t,idx)=>{ const lk=t[1]>L.i, pr=E.ttl===idx||(E.ttl===null&&t[0]===L.activeTtl); return '<button type="button" class="ttl-btn" data-ttl="'+idx+'" aria-pressed="'+pr+'"'+(lk?' disabled':'')+'>'+t[0]+(lk?'<small>Nv '+(t[1]+1)+'</small>':'')+'</button>'; }).join('');
  const dayIdx=Math.floor(new Date(hoyISO()+'T12:00:00').getTime()/86400000)%PHRASES.length;
  $('#phrase').textContent='“'+PHRASES[dayIdx]+'”'; $('#phraseMeta').textContent='Frase '+(dayIdx+1)+' de '+PHRASES.length+'. Cambia cada día.';
}
function abrirNivel(){ renderLevel(); const sh=$('#levelSheet'); if(sh){ sh.hidden=false; requestAnimationFrame(()=>sh.classList.add('on')); } }
document.addEventListener('click',e=>{ const t=e.target; if(!t.closest) return;
  if(t.closest('[data-level]')){ abrirNivel(); return; }
  if(t.closest('#pinsMore')){ S.pinsAll=!S.pinsAll; renderLevel(); return; }
  const pf=t.closest('[data-pf]'); if(pf){ S.pinFilter=pf.dataset.pf; $$('.pf-btn').forEach(b=>b.classList.toggle('on',b===pf)); renderLevel(); return; }
  const pn=t.closest('#levelSheet [data-pin]'); if(pn){ const p=PINS.find(x=>x.id===pn.dataset.pin); if(!p) return; const f=S.nv.pins[p.id];
    $('#pinHint').innerHTML='<b>'+p.n+'</b> ('+RARE_LBL[p.r]+', +'+RARE_XP[p.r]+' XP)<br>'+(f?'✅ Ganada el '+fechaCorta(f):'🔒 Por ganar')+': '+p.d+'.'; return; }
  const av=t.closest('[data-av]'); if(av&&!av.disabled){ S.nv.equip.av=+av.dataset.av; nvSave(); renderLevel(); toast('Avatar equipado: '+avNom(AVATARS[S.nv.equip.av][0])); return; }
  const tl=t.closest('[data-ttl]'); if(tl&&!tl.disabled){ S.nv.equip.ttl=+tl.dataset.ttl; nvSave(); renderLevel(); toast('Título equipado: '+TITLES[S.nv.equip.ttl][0]); return; }
});
document.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('[data-level]')){ e.preventDefault(); abrirNivel(); } });

/* ---------- Perfiles públicos (Beta 3.1): ver el perfil de cualquiera y agregarlo desde ahí ---------- */
// Vista previa: datos de ejemplo. Con Supabase: tabla publico (columnas nuevas de la 3.1) y función num_amigos.
const PP_DEMO={cami:['🛡️','Titán',1890,9,12],mati:['a:ran','Chispa',310,2,6],fer:['🦁','Sin Excusas',820,4,9],joaco:['a:hip','De Hierro',1240,6,11],vale:['a:con','Constante',160,1,4],nico:['a:pan','Élite',2480,12,13],sofi:['a:jen','Semilla',40,0,1],benja:['🐉','Maestro',3410,14,14],tomi:['⚡','Chispa',280,3,5]};
const ppPins=n=>{ const o={}; PINS.slice(0,n).forEach(p=>{ o[p.id]=diasAtras(30); }); return o; };
const ppEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Pp={
  cache:{}, firma:null, t:null,
  demo(u){ const x=PP_DEMO[u]; if(!x) return null; return {usuario:u,nombre:AM_DEMO[u]||u,avatar:x[0],titulo:x[1],xp:x[2],nivel:lvOf(x[2])+1,racha:x[3],chapitas:ppPins(x[4]),amigos:3+(x[3]%7)}; },
  mio(){ const L=S.lvInfo; if(!L) return null; return {usuario:(Am.d&&Am.d.usuario)||(Auth.user&&Auth.user.usuario)||'tu.usuario',nombre:(Auth.user&&Auth.user.name)||(S.user&&S.user.name)||'Tú',avatar:L.activeAv,marco:marcoMio(),titulo:L.activeTtl,xp:L.xp,nivel:L.i+1,racha:L.br.st.streak,chapitas:S.nv.pins,amigos:Am.d?Am.d.amigos.length:0}; },
  async ver(u){
    if(Am.d&&u===Am.d.usuario) return this.mio();
    if(!SB) return this.demo(u);
    const {data}=await SB.from('publico').select('*').eq('usuario',u).maybeSingle();
    if(!data) return null; let n=0; try{ const r=await SB.rpc('num_amigos',{otro:data.user_id}); n=r.data||0; }catch(e){}
    data.amigos=n; this.cache[u]=data; data.usuario=limpioU(data.usuario); data.nombre=limpioNom(data.nombre); if(Am.d&&Am.d.nombres) Am.d.nombres[u]=data.nombre||('@'+u); return data; },
  async buscar(q){
    q=String(q||'').toLowerCase().replace(/^@+/,'').replace(/[^a-z0-9._ áéíóúñü]/g,'').trim().slice(0,20); if(q.length<2) return [];
    const yo=Am.d&&Am.d.usuario;
    if(!SB) return Object.keys(PP_DEMO).filter(u=>u!==yo&&(u.includes(q)||String(AM_DEMO[u]||'').toLowerCase().includes(q))).map(u=>this.demo(u));
    const {data}=await SB.from('publico').select('*').or('usuario.ilike.%'+q+'%,nombre.ilike.%'+q+'%').neq('usuario',yo||'').not('oculto','is',true).limit(20);
    (data||[]).forEach(x=>{ x.usuario=limpioU(x.usuario); x.nombre=limpioNom(x.nombre); if(Am.d&&Am.d.nombres) Am.d.nombres[x.usuario]=x.nombre||('@'+x.usuario); }); return data||[]; },
  rel(u){ const d=Am.d; if(!d) return 'ninguna'; if(u===d.usuario) return 'yo'; if(d.amigos.includes(u)) return 'amigos'; if(d.enviadas.includes(u)) return 'enviada'; if(d.recibidas.includes(u)) return 'recibida'; return 'ninguna'; },
  // Sube tu nivel, avatar, título, racha y chapitas a publico (solo cuando cambian)
  subirMio(){ if(!SB||!Auth.user) return; const m=this.mio(); if(!m) return;
    if(m.marco!==this.mcFirma){ const mc=m.marco; SB.from('publico').update({marco:mc}).eq('user_id',Auth.user.id).then(({error})=>{ if(!error) this.mcFirma=mc; }); }
    const fila={avatar:m.avatar,titulo:m.titulo,nivel:m.nivel,xp:m.xp,racha:m.racha,chapitas:m.chapitas}, f=JSON.stringify(fila); if(f===this.firma) return;
    clearTimeout(this.t); this.t=setTimeout(async()=>{ fila.actualizado=new Date().toISOString(); const {error}=await SB.from('publico').update(fila).eq('user_id',Auth.user.id); if(!error) this.firma=f; },3000); }
};
const RANKP={legendaria:0,epica:1,rara:2,comun:3};
function ppBotones(u){ const r=Pp.rel(u);
  if(r==='yo') return '<div class="pp-acc"><button type="button" class="btn btn-ghost" data-avpick>🖼️ Cambiar avatar</button></div><p class="sum-note" style="margin-top:12px">Así te ven los demás. Tu sexo, peso, medidas y comidas nunca aparecen aquí.</p>';
  if(r==='amigos') return '<div class="pp-acc"><span class="pp-ok">✓ Son amigos</span><button type="button" class="reset" style="margin:0" data-ppdel="'+u+'">Quitar</button></div>';
  if(r==='enviada') return '<div class="pp-acc"><span class="pp-ok">Solicitud enviada</span><button type="button" class="reset" style="margin:0" data-ppcan="'+u+'">Cancelar</button></div>';
  if(r==='recibida') return '<div class="pp-acc"><button type="button" class="btn btn-primary" data-ppacc="'+u+'">Aceptar solicitud</button><button type="button" class="reset" style="margin:0" data-pprej="'+u+'">Rechazar</button></div>';
  return '<div class="pp-acc"><button type="button" class="btn btn-primary" data-ppadd="'+u+'">➕ Agregar a mis amigos</button></div>'; }
function ppHTML(p){
  const i=Math.max(0,Math.min(9,(p.nivel||1)-1)), next=LV[i+1], pct=next?Math.max(0,Math.min(100,Math.round((p.xp-LV[i][0])/(next[0]-LV[i][0])*100))):100;
  const pins=PINS.filter(x=>p.chapitas&&p.chapitas[x.id]).sort((a,b)=>RANKP[a.r]-RANKP[b.r]);
  return '<div class="pp"><div class="pp-av" aria-hidden="true">'+avH(p.avatar||'🌱',LV[i][2])+mcH(p.marco)+'</div><h3 class="sim-h" id="nwTecTitle">'+ppEsc(p.nombre||'@'+p.usuario)+'</h3><p class="pp-handle">@'+ppEsc(p.usuario)+'</p><span class="pp-ttl">'+ppEsc(p.titulo||LV[i][1])+'</span>'+
    '<div class="pp-lv"><small>Nivel '+(i+1)+' · '+LV[i][1]+' · '+(p.xp||0)+' XP</small><div class="xp-bar"><i style="width:'+pct+'%"></i></div></div>'+
    '<div class="pp-stats"><div><b>🔥 '+(p.racha||0)+'</b><span>sem. de racha</span></div><div><b>🏅 '+pins.length+'</b><span>de '+PINS.length+' chapitas</span></div><div><b>👥 '+(p.amigos||0)+'</b><span>amigos</span></div></div>'+
    ppBotones(p.usuario)+'<p class="pp-pins-h">Chapitas <small>(las más raras primero)</small></p>'+
    (pins.length?'<div class="pins">'+pins.map(x=>'<span class="pin" data-r="'+x.r+'" style="--pc:'+x.c+'" role="img" aria-label="'+x.n+'" title="'+x.n+'">'+x.ic+'</span>').join('')+'</div>':'<p class="sum-note">Todavía no tiene chapitas.</p>')+'</div>'; }
async function openPerfil(u){ S.amSheet='perfil'; S.ppU=u; openSheet('<div class="pp"><div class="pp-av" aria-hidden="true">⏳</div><p class="sum-note" style="text-align:center">Cargando perfil…</p></div>');
  let p=null; try{ p=await Pp.ver(u); }catch(e){}
  if(S.ppU!==u||S.amSheet!=='perfil') return;
  openSheet(p?ppHTML(p):'<h3 class="sim-h" id="nwTecTitle">No encontramos a @'+ppEsc(u)+'</h3><p class="sim-sub">Puede que haya cambiado su usuario.</p>'); }
const ppFila=x=>'<button type="button" class="am-pick pp-row" data-ppver="'+ppEsc(x.usuario)+'">'+(x.avatar?'<span class="pp-mini" aria-hidden="true">'+avH(x.avatar,x.nivel?LV[Math.max(0,Math.min(9,x.nivel-1))][2]:'🌱')+mcH(x.marco)+'</span>':amAv(x.usuario))+'<span class="t"><b>'+ppEsc(x.nombre||'@'+x.usuario)+'</b><small>@'+ppEsc(x.usuario)+(x.nivel?' · Nv '+x.nivel+' '+LV[Math.max(0,Math.min(9,x.nivel-1))][1]:'')+'</small></span><span class="pp-go" aria-hidden="true">›</span></button>';
async function ppRefrescar(){ await new Promise(r=>setTimeout(r,0)); renderAmigos(); if(S.amSheet==='perfil'&&S.ppU) openPerfil(S.ppU); }
document.addEventListener('click',async e=>{ const t=e.target; if(!t.closest) return;
  const v=t.closest('[data-ppver]'); if(v){ e.stopPropagation(); openPerfil(v.dataset.ppver); return; }
  if(t.closest('[data-ppmio]')){ renderNivel(); openPerfil(Am.d.usuario); return; }
  const a=t.closest('[data-ppadd]'); if(a){ try{ await Am.solicitar(a.dataset.ppadd); toast('Solicitud enviada a '+Am.nombre(a.dataset.ppadd)+' ✓'); }catch(x){ toast(String(x)); } ppRefrescar(); return; }
  const ac=t.closest('[data-ppacc]'); if(ac){ await Am.aceptar(ac.dataset.ppacc); toast('Ahora son amigos 🎉'); ppRefrescar(); return; }
  const rj=t.closest('[data-pprej]'); if(rj){ await Am.rechazar(rj.dataset.pprej); toast('Solicitud rechazada'); ppRefrescar(); return; }
  const cn=t.closest('[data-ppcan]'); if(cn){ const u=cn.dataset.ppcan; Am.d.enviadas=Am.d.enviadas.filter(x=>x!==u); Am._save(); if(SB) await SB.rpc('borrar_amistad',{otro:u}); toast('Solicitud cancelada'); ppRefrescar(); return; }
  const dl=t.closest('[data-ppdel]'); if(dl){ const u=dl.dataset.ppdel; if(!confirm('¿Quitar a '+Am.nombre(u)+' de tus amigos?')) return; await Am.quitar(u); toast('Amigo quitado'); ppRefrescar(); return; }
}, true);
let ppT=null;
document.addEventListener('input',e=>{ if(e.target.id!=='amSheetUser') return; const q=e.target.value, box=$('#ppRes'); if(!box) return; clearTimeout(ppT);
  if(String(q).replace(/^@+/,'').trim().length<2){ box.innerHTML=''; return; }
  ppT=setTimeout(async()=>{ let r=[]; try{ r=await Pp.buscar(q); }catch(x){} if($('#amSheetUser')&&$('#amSheetUser').value!==q) return;
    box.innerHTML=r.length?'<p class="rw-label">Resultados</p>'+r.map(ppFila).join(''):'<p class="sum-note" style="margin-top:10px">No encontramos a nadie con “'+ppEsc(q)+'”. Revisa cómo se escribe o invítalo a Newen.</p>'; },300); });

/* Respaldo */
let BK=null;
/* Respaldo completo: perfil, series, estado del día (hábitos y comidas), amigos y desafíos, avisos y fondo */
function todoDatos(){ return {app:'newen',v:4,fecha:hoyISO(),perfil:S.user,registro:S.lg,estado:leerLS(ST_KEY,1),amigos:leerLS(AM_KEY(),1),avisos:leerLS(AV_KEY,1),fondo:leerLS(BG_KEY),nivel:leerLS(NV_KEY,1),deportes:leerLS('newen.v3.deportes',1),rutina:leerLS('newen.v3.rutina',1),comida:{menus:leerLS(MENUS_KEY,1),frec:leerLS(FD_FREC,1),plan:leerLS(FD_PLAN,1),cfg:leerLS(FD_CFG,1)}}; }
function bkData(){ return JSON.stringify(todoDatos()); }
function bkAsk(txt){ try{ const d=JSON.parse(txt); if(d.app!=='newen') throw 0; BK=d; $('#bkInfo').textContent='Respaldo del '+fCorta(d.fecha)+(d.perfil&&d.perfil.name?' · '+d.perfil.name:'')+' · '+Object.keys((d.registro||{}).d||{}).length+' ejercicios'+(d.amigos&&d.amigos.amigos?' · '+d.amigos.amigos.length+' amigos':''); $('#bkConfirm').hidden=false; }
  catch(e){ $('#bkNote').textContent='Ese texto no es un respaldo de Newen. Revisa que lo copiaste completo.'; } }

document.addEventListener('click',async e=>{
  const t=e.target;
  const sh=t.closest('[data-share]'); if(sh){ S.shMode=sh.dataset.share; openEl('shareSheet'); renderShare(); return; }
  const sm=t.closest('[data-shmode]'); if(sm){ S.shMode=sm.dataset.shmode; renderShare(); return; }
  const sd=t.closest('[data-shd]'); if(sd){ S.shDesign=+sd.dataset.shd; if(DESIGNS[S.shDesign].photo&&!S.shPhoto) shPickPhoto(); renderShare(); return; }
  if(t.closest('#cardShare')){ doShare(); return; }
  if(t.closest('#cardSave')){ saveImg(); return; }
  if(t.closest('#cardCopy')){ copySticker(); return; }
  const sdt=t.closest('[data-shdate]'); if(sdt){ S.shDate=sdt.dataset.shdate; renderShare(); return; }
  const stp=t.closest('[data-shtop]'); if(stp){ S.shTop=stp.dataset.shtop; renderShare(); return; }
  const stl=t.closest('[data-shtpl]'); if(stl){ S.shTpl=stl.dataset.shtpl; renderShare(); return; }
  const sik=t.closest('[data-shink]'); if(sik){ S.shInk=sik.dataset.shink; renderShare(); return; }
  if(t.closest('[data-shlado]')){ S.shLado=!S.shLado; renderShare(); return; }
  if(t.closest('#shPhotoBtn')){ shPickPhoto(); return; }
  if(t.closest('[data-nwshort]')){ setTimeout(()=>{ applyShort2(); toast(S.short?'Mostrando menos texto':'Mostrando todo el texto'); },0); return; }
  if(t.closest('#prevWeek')){ S.week=Math.max(1,S.week-1); renderWeeks(); return; }
  if(t.closest('#nextWeek')){ S.week=Math.min(12,S.week+1); renderWeeks(); return; }
  if(t.closest('#backToWeek')){ S.week=curWeek(); renderWeeks(); return; }
  const bg=t.closest('[data-bag]'); if(bg){ bg.setAttribute('aria-pressed',String(bg.getAttribute('aria-pressed')!=='true')); $('#bagCount').textContent=$$('[data-bag][aria-pressed="true"]').length+' de 6'; return; }
  if(t.closest('[data-painedit]')||t.closest('[data-bodyedit]')){ go('tu','perfil'); S.pfEdit=true; pfFill(S.user); renderPerfil(); const el=t.closest('[data-painedit]')?$('#painSet'):$('#pAge'); if(el) setTimeout(()=>el.scrollIntoView({block:'center'}),50); return; }
  if(t.closest('[data-install]')){ openEl('installSheet'); return; }
  const os=t.closest('[data-os]'); if(os){ $$('[data-os]').forEach(b=>b.setAttribute('aria-selected',String(b===os))); $$('#installSheet [data-for]').forEach(el=>el.hidden=el.dataset.for!==os.dataset.os); return; }
  const tr=t.closest('[data-tour]'); if(tr){ const a=tr.dataset.tour;
    if(a==='open') abrirTour(); else if(a==='skip') cerrarTour(false);
    else if(a==='prev'){ S.tour=Math.max(0,S.tour-1); renderTour(); } else if(a==='next'){ if(S.tour>=TOUR.length-1) cerrarTour(true); else { S.tour++; renderTour(); } } return; }
  if(t.closest('#simOpen')){ $('#simHour').value=Math.min(23,horaAviso()+3); openEl('simSheet'); renderSim(); return; }
  if(t.closest('#simPlay')){ let h=7; $('#simHour').value=h; renderSim(); clearInterval(S.simT); S.simT=setInterval(()=>{ h++; $('#simHour').value=h; renderSim(); if(h>=23) clearInterval(S.simT); },350); return; }
  if(t.closest('#testPush')&&Push.on()){ Push.prueba(); return; }
  if(t.closest('#simTest')||t.closest('#testPush')){ try{ if('Notification' in window&&Notification.permission==='granted'){ new Notification('Newen',{body:'💪 Así te llegan los avisos.'}); return; } }catch(_){} toast('Activa los avisos en Tú → Ajustes para recibir la prueba'); return; }
  if(t.closest('#toggleHabits')){ const b=$('#habitsBody'); b.hidden=!b.hidden; return; }
  if(t.closest('[data-firstoff]')){ $('#firstCard').hidden=true; return; }
  if(t.closest('#installLater')){ $('#installCard').hidden=true; try{ localStorage.setItem(INST_KEY,String(Date.now())); }catch(e){} return; }
  if(t.closest('#installNative')&&Inst.prompt){ const pr=Inst.prompt; Inst.prompt=null; $('#installNative').hidden=true; try{ pr.prompt(); pr.userChoice.then(c=>{ if(c&&c.outcome==='accepted') Inst.revisar(); }).catch(()=>{}); }catch(e){} return; }
  if(t.closest('#nudgeLater')){ $('#nudge').hidden=true; return; }
  if(t.closest('[data-wlater]')){ $('#weighStrip').hidden=true; return; }
  if(t.closest('[data-wsave]')){ const w=parseFloat(String($('#wsW').value).replace(',','.')); if(isNaN(w)||!S.user){ toast('Anota tu peso en kg'); return; } S.user.meas.push({f:hoyISO(),w,c:null}); S.user.weight=w; pfSave(); renderTiles(); $('#weighStrip').hidden=true; toast('Peso anotado ✓'); return; }
  if(t.closest('#bkDown')){ try{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([bkData()],{type:'application/json'})); a.download='newen-respaldo-'+hoyISO()+'.json'; document.body.appendChild(a); a.click(); a.remove(); }catch(_){}
    $('#bkNote').textContent='Si no se descargó el archivo, usa "Copiar respaldo como texto" y guárdalo en tus notas.'; return; }
  if(t.closest('#bkCopy')){ const d=bkData(); if(!(await copyTxt(d,'Respaldo copiado ✓'))){ const ta=$('#bkText'); ta.value=d; ta.select(); $('#bkNote').textContent='Seleccionamos el respaldo en el cuadro: cópialo con tu teléfono.'; } return; }
  if(t.closest('#bkPaste')){ bkAsk($('#bkText').value); return; }
  if(t.closest('#bkUpBtn')){ $('#bkFile').click(); return; }
  if(t.closest('#bkNo')){ BK=null; $('#bkConfirm').hidden=true; return; }
  if(t.closest('#bkYes')){ if(BK){ aplicarDatos(BK); if(BK.perfil) S.user=BK.perfil; if(BK.registro) S.lg=BK.registro; BK=null; $('#bkConfirm').hidden=true; $('#bkNote').textContent='✅ Progreso recuperado. Recargando…'; Promise.resolve(Sync.subir()).catch(()=>{}).finally(()=>setTimeout(()=>location.reload(),500)); } return; }
});
document.addEventListener('click',e=>{ if(e.target.closest('[data-tips-pain]')) setTimeout(()=>{ const d=$('#dolor'); if(d) d.scrollIntoView({block:'start'}); },40); });
document.addEventListener('input',e=>{ if(e.target.id==='simHour'){ clearInterval(S.simT); renderSim(); } });
document.addEventListener('change',e=>{ if(e.target.closest('#simSheet')&&e.target.name) renderSim();
  if(e.target.id==='bkFile'){ const f=e.target.files&&e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>bkAsk(r.result); r.readAsText(f); e.target.value=''; } });

/* ---------- Lanzamiento Beta 3: estado guardado, Hoy real, nivel real, escáner con IA ---------- */
const ST_KEY='newen.v3.estado';
function stLoad(){ let x=null; try{ x=JSON.parse(localStorage.getItem(ST_KEY)); }catch(e){}
  x=x||{}; if(x.fecha!==hoyISO()){ x.fecha=hoyISO(); x.done={}; x.habits=[]; x.meals=null; x.scans=0; x.agua=0; } return x; }
function stSave(){ try{ Push.luego(); }catch(e){} try{ localStorage.setItem(ST_KEY,JSON.stringify({fecha:hoyISO(),done:S.done,habits:$$('[data-habit]').filter(c=>c.checked).map(c=>c.dataset.habit),meals:S.meals,scans:S.scans,agua:S.agua||0,bag:$$('[data-bag][aria-pressed="true"]').map(b=>b.dataset.bag),pro:S.pro})); }catch(e){} }
function stInit(){
  try{ const dp=JSON.parse(localStorage.getItem('newen.v3.deportes')); if(dp&&Array.isArray(dp.mine)){ S.mine=dp.mine.filter(k=>P[k]&&k!=='mix'); S.prof=dp.prof||{}; S.mine=S.mine.filter(k=>k==='gym'||S.prof[k]); if(!S.mine.length) S.mine=['gym']; if(!hasGym()){ S.sport=S.view=S.mine[0]; } S.weekMode=dp.weekMode||'auto'; S.plan=dp.plan||null; } }catch(e){}
  S.depOk=true;
  const x=stLoad();
  S.done=x.done||{}; S.scans=x.scans||0; S.agua=+x.agua||0;
  S.meals=(x.meals||(MODO_PREVIEW&&S.user&&S.user.demo?[{slot:'Desayuno',items:[{n:'Huevos revueltos',por:'2 huevos',gr:110,k:200,p:13,c:2,g:15,f:0,cat:'prot',ic:'🍳'},{n:'Pan de molde integral',por:'2 rebanadas',gr:60,k:150,p:7,c:25,g:2.5,f:4,cat:'pan',ic:'🍞'},{n:'Naranja',por:'1 unidad',gr:180,k:85,p:1.7,c:21,g:.2,f:4.3,cat:'fruta',ic:'🍊'}],src:'manual',t:'08:10'},{slot:'Colación',items:[{n:'Yogur protein',por:'1 unidad',gr:155,k:125,p:15,c:13,g:1,f:0,cat:'lacteo',ic:'🥛'},{n:'Avena',por:'½ taza',gr:40,k:150,p:5,c:27,g:2.7,f:4,cat:'cereal',ic:'🥣'}],src:'manual',t:'11:00'}]:[])).map(fdNorm).filter(Boolean);
  try{ fdHist(); }catch(e){}
  (x.habits||[]).forEach(h=>{ const c=$('[data-habit="'+h+'"]'); if(c) c.checked=true; }); ring();
  (x.bag||[]).forEach(b=>{ const el=$('[data-bag="'+b+'"]'); if(el) el.setAttribute('aria-pressed','true'); });
  if(x.pro===true||x.pro===false){ S.pro=x.pro; if(!S.pro){ S.mine=['gym']; S.prof={}; S.sport='gym'; S.view='gym'; } }
  const nd=$('#nwDemo'); if(nd) nd.hidden=!MODO_PREVIEW;
  $('#nwPlanTxt').textContent=S.pro?'Pro':'Gratis';
}
document.addEventListener('click',e=>{ if(e.target.closest('.ex-btn[data-ex],[data-bag],#resetHabits')) setTimeout(()=>{ stSave(); renderHoy(); },0); });
document.addEventListener('change',e=>{ if(e.target.matches('[data-habit]')) setTimeout(()=>{ stSave(); renderHoy(); },0); });

/* Nivel según lo que haces: 10 XP por ejercicio anotado o marcado, 5 por hábito */
function renderHoy(){ try{ renderNotifAd(); renderOpNudge(); clearTimeout(S.bpT); S.bpT=setTimeout(revisarBienvenidaPro,1200); }catch(e){}
  try{ renderNivel(); }catch(e){ console.error(e); }
  try{ aplicarNavidad(); }catch(e){ console.error(e); }
  const td=$('#todayCard'), u=S.user; if(!td) return;
  if(!u){ td.innerHTML='<span class="tk a">Empieza aquí</span><h4>Arma tu plan</h4><p class="tp">2 minutos: tus días, tus objetivos y tus calorías.</p><div class="te" aria-hidden="true">📝</div><a class="strip-go" href="#perfil" style="margin-top:auto;align-self:flex-start">Armar mi plan</a>'; }
  else{
    const wd=(new Date().getDay()+6)%7, sch=u.sched.slice().sort((a,b)=>a-b), k=sch.indexOf(wd);
    const days=P.gym.modes[S.mode].filter(d=>/^Día/.test(d.n));
    if(!hasGym()){ const W=weekPlan().W, it=W[wd].items, s0=it.find(x=>x.t==='str'), pl=it.find(x=>x.t==='play');
      if(it.length){ const pg=P[(s0||pl).k], dd=s0?(pg.modes?pg.modes[S.mode]:pg.days)[s0.i]:null;
        td.innerHTML='<span class="tk a">Hoy toca</span><h4>'+(s0?'Fuerza '+pg.name+' · '+dd.n:pg.icon+' '+(PLAY[pl.k]||'Jugar '+pg.name.toLowerCase()))+'</h4><p class="tp">'+(s0?'<b>'+dd.ex.length+' ejercicios</b> · '+dd.t:'Haz el calentamiento antes')+(s0&&pl?' · también '+P[pl.k].name.toLowerCase():'')+'</p><div class="te" aria-hidden="true">'+pg.icon+'</div><button type="button" class="strip-go" style="margin-top:auto;align-self:flex-start;border:0;cursor:pointer" data-nwgo="'+(s0?s0.k+'|'+s0.i:pl.k+'|0')+'">Ir a la rutina</button>'; }
      else { const nx=[1,2,3,4,5,6].map(i=>(wd+i)%7).find(i=>W[i].items.length);
        td.innerHTML='<span class="tk a">Hoy</span><h4>Día de descanso</h4><p class="tp">Camina o haz movilidad suave. Tu próxima sesión: <b>'+(nx===undefined?'—':['lunes','martes','miércoles','jueves','viernes','sábado','domingo'][nx])+'</b>.</p><div class="te" aria-hidden="true">😴</div><a class="strip-go" href="#rutina" style="margin-top:auto;align-self:flex-start">Ver mi rutina</a>'; } }
    else if(k>=0){ const d=days[k%days.length], di=P.gym.modes[S.mode].indexOf(d), done=d.ex.filter((_,j)=>S.done['gym'+S.mode+di+'-'+j]).length;
      td.innerHTML='<span class="tk a">Hoy toca</span><h4>'+d.n+' · '+d.t+'</h4><p class="tp"><b>'+d.ex.length+' ejercicios</b> · ~'+(u.ptime||50)+' min'+(done?' · '+done+' listos':'')+'</p><div class="te" aria-hidden="true">'+(done===d.ex.length?'✅':'🏋️')+'</div><button type="button" class="strip-go" style="margin-top:auto;align-self:flex-start;border:0;cursor:pointer" data-nwgo="gym|'+di+'">Ir a la rutina</button>'; }
    else{ const nx=sch.find(d=>d>wd); const nn=nx===undefined?sch[0]:nx;
      td.innerHTML='<span class="tk a">Hoy</span><h4>Día de descanso</h4><p class="tp">Camina o haz movilidad suave. Tu próxima sesión: <b>'+(nn===undefined?'—':['lunes','martes','miércoles','jueves','viernes','sábado','domingo'][nn])+'</b>.</p><div class="te" aria-hidden="true">😴</div><a class="strip-go" href="#rutina" style="margin-top:auto;align-self:flex-start">Ver mi rutina</a>'; }
  }
  const si=$('#startedInfo'); if(si) si.textContent=u&&u.sched&&u.start?'Desde el '+fechaLarga(u.start)+' · '+u.sched.slice().sort((a,b)=>a-b).map(d=>['lunes','martes','miércoles','jueves','viernes','sábado','domingo'][d]).join(', ')+'.':'';
}
document.addEventListener('click',e=>{ if(e.target.closest('#todayCard [data-nwgo]')) go('rutina'); });

/* Escáner: foto → Netlify Function → IA. Si no hay conexión, muestra un ejemplo marcado como tal. */
const ESCANER_URL='/api/escanear', FOTOS_DIA=10;
S.scan=null;
function comprimir(dataUrl){ return new Promise(res=>{ const im=new Image(); im.onload=()=>{ const m=1024, r=Math.min(1,m/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*r); c.height=Math.round(im.height*r); c.getContext('2d').drawImage(im,0,0,c.width,c.height); res(c.toDataURL('image/jpeg',.82)); }; im.onerror=()=>res(dataUrl); im.src=dataUrl; }); }
async function analizar(){
  if(!S.img){ toast('Primero sube o toma la foto de tu plato'); return; }
  if(S.scans>=FOTOS_DIA){ toast('Llegaste a las '+FOTOS_DIA+' fotos de hoy. Mañana se renuevan.'); return; }
  S.cal='analyzing'; S.por=null; S.edit=false; S.scanErr=''; renderCal();
  let res=null;
  try{ const img=await comprimir(S.img), ctl=new AbortController(), to=setTimeout(()=>ctl.abort(),30000);
    const r=await fetch(ESCANER_URL,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await Auth.token()},body:JSON.stringify({imagen:img.split(',')[1],tipo:'image/jpeg'}),signal:ctl.signal});
    clearTimeout(to); const j=await r.json().catch(()=>null); if(j&&Number.isInteger(j.usadas)) S.scans=Math.min(FOTOS_DIA,Math.max(0,j.usadas)); if(r.ok&&j&&Array.isArray(j.alimentos)&&j.alimentos.length) res=j; else { S.scanErr=(j&&j.error)||('HTTP '+r.status); if(r.status===429){ S.scans=FOTOS_DIA; stSave(); } } }catch(e){ S.scanErr=e&&e.name==='AbortError'?'sin respuesta':'sin conexión'; }
  if(res){ if(!Number.isInteger(res.usadas)) S.scans++; stSave(); S.scan={src:'ia',plato:res.plato||'',nota:res.nota||'',items:res.alimentos.map(a=>fdItem({n:a.nombre,por:a.porcion||'1 porción',gr:+a.gramos||0,k:+a.kcal||0,p:+a.proteina||0,c:+a.carbohidratos||0,g:+a.grasas||0,f:+a.fibra||0}))}; }
  else S.scan={src:'ejemplo',plato:'Arroz con pollo y ensalada',nota:'',items:['Pechuga de pollo a la plancha','Arroz blanco','Ensalada chilena','Palta'].map(n=>fdItem(FD_EJ.find(x=>x.n===n)))};
  S.por=S.scan.items.map(()=>1); S.cal='result'; renderCal();
}
function comidaDelDia(){ const h=new Date().getHours(); return h<11?['Desayuno','🍳']:h<16?['Almuerzo','🍽️']:h<20?['Once','☕']:['Cena','🌙']; }
function renderScanResult(b){
  const sc=S.scan, items=sc.items.map((it,i)=>fdItem(Object.assign({},it,{x:(S.por&&S.por[i])||1}))), t=fdTot(items), sl=comidaDelDia()[0], q=fdScore(items,sl), ok=sc.src==='ia'||MODO_PREVIEW;
  const plato=sc.plato||items.map(f=>f.n).join(', ');
  b.innerHTML=(sc.src==='ia'?'<p class="nw-ia">✨ '+(sc.plato?esc(sc.plato)+' · ':'')+'la IA encontró '+items.length+' alimento'+(items.length>1?'s':'')+'</p>':'<p class="nw-fb warn" style="margin-top:14px">No pudimos conectar con la IA'+(S.scanErr?' ('+esc(S.scanErr)+')':'')+'. Te mostramos un <b>ejemplo</b> de cómo se verá.</p>')+
    items.map(f=>'<div class="nw-food"><span aria-hidden="true" style="font-size:1.2rem">'+(f.ic||'🍽️')+'</span><div class="t"><b>'+esc(f.n)+'</b><small>'+esc(fdCant(f.por,f.x))+(f.gr&&!/\d\s*g$/.test(f.por)?' · ~'+Math.round(f.gr*f.x)+' g':'')+' · P '+Math.round(f.p*f.x)+' g</small></div><span class="k">'+clp(f.k*f.x)+' kcal</span></div>').join('')+
    '<div class="nw-total"><div><span>Total '+fdScH(q.s)+'</span><span>'+clp(t.k)+' kcal</span></div><small>Proteínas '+Math.round(t.p)+' g · Carbohidratos '+Math.round(t.c)+' g · Grasas '+Math.round(t.g)+' g · Fibra '+Math.round(t.f)+' g</small></div>'+
    '<p class="nw-note" style="text-align:left">'+esc(q.fr.join(' · '))+'</p>'+
    '<p class="nw-note" style="text-align:left">'+(sc.nota?esc(sc.nota)+' ':'')+'Las porciones son una estimación: revísalas antes de guardar.</p><div class="nw-row">'+(ok?'<button type="button" class="btn btn-ghost" id="nwEdit">✏️ Corregir</button>':'')+(ok?'<button type="button" class="btn btn-primary" id="nwSave">Guardar</button>':'<button type="button" class="btn btn-primary" id="nwRetry">Intentar de nuevo</button>')+'</div>'+
    (ok?'<button type="button" class="btn btn-ghost btn-block" style="margin-top:10px" id="nwSaveMenu">⭐ Guardar en mis frecuentes</button>':'');
  if($('#nwEdit')) $('#nwEdit').onclick=async()=>{ const mini=S.img?await miniFoto(S.img):''; fdOpen({src:'foto',items:JSON.parse(JSON.stringify(items)),n:plato,mini,edit:true}); };
  if($('#nwRetry')){ $('#nwRetry').onclick=()=>{ S.cal='camera'; S.scan=null; renderCal(); }; return; }
  const macro={k:Math.round(t.k),p:Math.round(t.p),c:Math.round(t.c),g:Math.round(t.g)};
  const sm=$('#nwSaveMenu'); if(sm) sm.onclick=()=>{ menuGuardar({n:plato,...macro,items}); sm.disabled=true; sm.textContent='⭐ Guardado en tus frecuentes'; };
  $('#nwSave').onclick=async()=>{ const img=S.img?await miniFoto(S.img):''; if(!fdGuardar({items,n:plato,src:'foto'})) return; S.lastMeal=S.meals[S.meals.length-1].slot; fotoGuardar({n:plato,...macro,img}); S.cal='saved'; S.img=null; S.scan=null; renderCal(); };
}

/* ---------- Pro: rutina que se ajusta sola ---------- */
const redondear=(x,inc)=>Math.max(inc,Math.round(x/inc)*inc);
function ajuste(e){
  const r=rng(e); if(!r) return null; const n=e[0], h=S.lg.d[n]||[]; if(isBW(n)||h.length<2) return null;
  const last=h[h.length-1], p=pTrab(last), inc=incOf(n);
  if(last.s.filter(x=>x.r<r.min).length>=2){ const np=redondear(p*0.9,inc); if(np<p) return {t:'down',p:np,sets:r.sets,txt:'La última vez te costó llegar a '+r.min+' reps con '+kg(p)+' kg. Hoy baja a '+kg(np)+' kg y vuelve a construir.'}; }
  if(h.length>=3){ const l3=h.slice(-3), same=l3.every(s=>pTrab(s)===p), tot=s=>s.s.reduce((a,x)=>a+x.r,0);
    const full=last.s.length>=r.sets&&last.s.every(x=>x.r>=r.max);
    if(same&&!full&&tot(l3[2])<=tot(l3[0])){ const np=redondear(p*0.9,inc); return {t:'deload',p:np,sets:Math.max(2,r.sets-1),txt:'Llevas 3 sesiones sin avanzar con '+kg(p)+' kg. Hoy haz una descarga: '+kg(np)+' kg y '+Math.max(2,r.sets-1)+' series. La próxima vuelves a '+kg(p)+' kg con más energía.'}; } }
  return null;
}

/* ---------- Cuentas: registrarse, iniciar sesión y guardar el progreso en la cuenta ---------- */
/* Para publicar: crea un proyecto en Supabase y pega aquí su URL y su clave pública (anon). Es pública por diseño:
   la seguridad la dan las reglas RLS del archivo supabase.sql. Si quedan vacías, la app usa cuentas de prueba locales. */
const SUPABASE_URL='https://jvjyesqjedrvluvmvsrw.supabase.co';
const SUPABASE_ANON_KEY='sb_publishable_HrZok2eacCd02tCRCZWkyg_nBrANVsH';
const SB_CDN='vendor/supabase.js';
const GUEST_KEY='newen.v3.invitado', LOCAL_ACC='newen.v3.cuentas', LOCAL_SES='newen.v3.sesion';
const USAR_SUPABASE=!!(SUPABASE_URL&&SUPABASE_ANON_KEY)&&!MODO_PREVIEW;
let SB=null;
const Auth={
  user:null, plan:'gratis',
  async init(){
    if(USAR_SUPABASE){
      if(!window.supabase) await new Promise(res=>{ const s=document.createElement('script'); s.src=SB_CDN; s.onload=res; s.onerror=res; document.head.appendChild(s); });
      if(window.supabase){ SB=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
        const {data}=await SB.auth.getSession(); if(data.session) await this._set(data.session.user);
        SB.auth.onAuthStateChange((ev,ses)=>{ if(ev==='SIGNED_OUT'){ this.user=null; } if(ev==='PASSWORD_RECOVERY'){ S.authMode='nueva'; abrirAuth(); } }); }
    } else { try{ const s=JSON.parse(localStorage.getItem(LOCAL_SES)); if(s&&s.email){ const a=this._accs()[s.email]; if(a) this.user={id:'local:'+s.email,email:s.email,name:a.name,usuario:a.usuario}, this.plan=a.plan||'gratis'; } }catch(e){} }
  },
  async _set(u){ this.user={id:u.id,email:u.email,name:(u.user_metadata&&u.user_metadata.nombre)||'',usuario:(u.user_metadata&&u.user_metadata.usuario)||''};
    try{ const {data:pb}=await SB.from('publico').select('*').eq('user_id',u.id).maybeSingle(); if(pb){ this.user.usuario=limpioU(pb.usuario); this.user.usuarioCambiado=pb.usuario_cambiado||null; this.user.usuarioRevisar=!!pb.usuario_revisar; if(pb.usuario_revisar) setTimeout(abrirRevisarUser,1200); } }catch(e){}
    await this.leerPlan(); setTimeout(()=>{ try{ Adm.revisar(); EnLinea.retrack(); revisarAmigoLink(); DsR.init(); RkG.vivo(); dsLatido(); Push.luego(); }catch(e){} },0); },
  async leerPlan(){ if(!SB||!this.user) return;
    try{ const {data}=await SB.from('perfiles').select('*').eq('user_id',this.user.id).maybeSingle();
      this.plan=(data&&data.plan)||'gratis'; this.proHasta=(data&&data.pro_hasta)||null; this.xpExtra=(data&&+data.xp_extra)||0; this.xpExtraMes=(data&&data.xp_extra_mes_mes===hoyISO().slice(0,7)&&+data.xp_extra_mes)||0;
      if(data&&data.baneado){ await this.signOut(); try{ abrirAuth('🚫 Esta cuenta fue suspendida. Si crees que es un error, escríbenos.'); }catch(_){} return; }
      if(this.plan==='pro'&&this.proHasta&&new Date(this.proHasta)<new Date()) this.plan='gratis'; }catch(e){ this.plan='gratis'; } },
  _accs(){ try{ return JSON.parse(localStorage.getItem(LOCAL_ACC))||{}; }catch(e){ return {}; } },
  _saveAccs(a){ try{ localStorage.setItem(LOCAL_ACC,JSON.stringify(a)); }catch(e){} },
  async _hash(t){ const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('newen:'+t)); return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join(''); },
  async signUp(name,email,pass,usuario){
    if(USAR_SUPABASE){ const {data,error}=await SB.auth.signUp({email,password:pass,options:{data:{nombre:name,usuario}}}); if(error) throw error.message;
      if(!data.session) return 'confirmar'; await SB.from('publico').insert({user_id:data.user.id,usuario,nombre:limpioNom(name)}); await this._set(data.user); return 'ok'; }
    const a=this._accs(); if(a[email]) throw 'Ya existe una cuenta con ese correo. Inicia sesión.';
    a[email]={name,usuario,hash:await this._hash(pass),plan:'gratis',creada:hoyISO()}; this._saveAccs(a);
    localStorage.setItem(LOCAL_SES,JSON.stringify({email})); this.user={id:'local:'+email,email,name,usuario}; this.plan='gratis'; return 'ok';
  },
  async signIn(email,pass){
    if(USAR_SUPABASE){ const {data,error}=await SB.auth.signInWithPassword({email,password:pass}); if(error) throw 'Correo o contraseña incorrectos.'; await this._set(data.user); return; }
    const a=this._accs()[email]; if(!a||a.hash!==await this._hash(pass)) throw 'Correo o contraseña incorrectos.';
    localStorage.setItem(LOCAL_SES,JSON.stringify({email})); this.user={id:'local:'+email,email,name:a.name,usuario:a.usuario}; this.plan=a.plan||'gratis';
  },
  async reset(email){ if(USAR_SUPABASE){ const {error}=await SB.auth.resetPasswordForEmail(email,{redirectTo:location.origin}); if(error) throw error.message; return; } throw 'En la vista previa no se envían correos.'; },
  async signOut(){ if(SB) await SB.auth.signOut(); try{ localStorage.removeItem(LOCAL_SES); }catch(e){} this.user=null; this.plan='gratis'; },
  async token(){ if(SB){ const {data}=await SB.auth.getSession(); return data.session?data.session.access_token:''; } return this.user?'preview':''; },
  async setPlan(on){ // Pro gratis durante la beta: lo cambia el servidor, nunca el navegador
    if(USAR_SUPABASE){ const r=await fetch('/api/activar-beta',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await this.token()},body:JSON.stringify({activar:on})});
      if(!r.ok) throw 'No pudimos activar Pro. Intenta de nuevo.'; this.plan=(await r.json()).plan; return; }
    const a=this._accs(); if(a[this.user.email]){ a[this.user.email].plan=on?'pro_beta':'gratis'; this._saveAccs(a); } this.plan=on?'pro_beta':'gratis';
  },
  async borrar(pass){
    if(USAR_SUPABASE){ const r=await fetch('/api/eliminar-cuenta',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await this.token()},body:JSON.stringify({password:pass})});
      if(r.status===403) throw 'clave'; if(r.status===429) throw 'Demasiados intentos. Espera unos minutos.'; if(!r.ok) throw 'No pudimos eliminar la cuenta. Intenta de nuevo.'; await SB.auth.signOut(); }
    else { const a=this._accs(); if(!a[this.user.email]||a[this.user.email].hash!==await this._hash(pass)) throw 'clave'; delete a[this.user.email]; this._saveAccs(a); try{ localStorage.removeItem('newen.v3.nube.'+this.user.email); localStorage.removeItem(LOCAL_SES); }catch(e){} }
    this.user=null;
  }
};
const esPro=()=>betaPro().on||(!!Auth.user&&(Auth.plan==='pro'||Auth.plan==='pro_beta'));

/* Progreso en la cuenta: perfil, registro de series y estado del día */
const Sync={
  t:null, ultimo:null, err:false,
  datos(){ return todoDatos(); },
  async subir(){
    if(!Auth.user) return;
    try{ const d=this.datos();
      if(SB){ const {error}=await SB.from('progreso').upsert({user_id:Auth.user.id,datos:d,actualizado:new Date().toISOString()}); if(error) throw error; }
      else localStorage.setItem('newen.v3.nube.'+Auth.user.email,JSON.stringify(d));
      this.ultimo=new Date(); this.err=false; }
    catch(e){ this.err=true; }
    renderCuenta();
  },
  async bajar(){
    if(!Auth.user) return null;
    try{ if(SB){ const {data}=await SB.from('progreso').select('datos').eq('user_id',Auth.user.id).maybeSingle(); return data?data.datos:null; }
      return JSON.parse(localStorage.getItem('newen.v3.nube.'+Auth.user.email)); }catch(e){ return null; }
  },
  luego(){ if(!Auth.user) return; clearTimeout(this.t); this.t=setTimeout(()=>this.subir(),2500); }
};
function aplicarDatos(d){
  try{ if(d.perfil) localStorage.setItem(PF_KEY,JSON.stringify(d.perfil)); else localStorage.removeItem(PF_KEY);
    localStorage.setItem(LG_KEY,JSON.stringify(d.registro||{ex:false,d:{}}));
    if(d.estado) localStorage.setItem(ST_KEY,JSON.stringify(d.estado)); else localStorage.removeItem(ST_KEY);
    if(d.amigos) localStorage.setItem(AM_KEY(),JSON.stringify(d.amigos));
    if(d.avisos) localStorage.setItem(AV_KEY,JSON.stringify(d.avisos));
    if(d.fondo) localStorage.setItem(BG_KEY,d.fondo);
    if(d.nivel) localStorage.setItem(NV_KEY,JSON.stringify(d.nivel)); else localStorage.removeItem(NV_KEY);
    if(d.deportes) localStorage.setItem('newen.v3.deportes',JSON.stringify(d.deportes));
    if(d.rutina) localStorage.setItem('newen.v3.rutina',JSON.stringify(d.rutina));
    if(d.comida){ [[MENUS_KEY,'menus'],[FD_FREC,'frec'],[FD_PLAN,'plan'],[FD_CFG,'cfg']].forEach(([k,c])=>{ if(d.comida[c]) localStorage.setItem(k,JSON.stringify(d.comida[c])); }); } }catch(e){}
}
function limpiarLocal(){ try{ [PF_KEY,LG_KEY,ST_KEY,NV_KEY,'newen.v3.deportes','newen.v3.rutina',MENUS_KEY,FD_FREC,FD_PLAN,FD_CFG].forEach(k=>localStorage.removeItem(k)); }catch(e){} }
async function alEntrar(nuevo){
  const nube=await Sync.bajar();
  if(nube) aplicarDatos(nube); else if(nuevo) await Sync.subir(); // cuenta nueva: sube lo que ya tenías en el teléfono
  try{ localStorage.removeItem(GUEST_KEY); }catch(e){}
  location.reload();
}

/* ---------- @usuario único: elegirlo al registrarse, revisar si está libre y cambiarlo después ---------- */
const RESERVADOS=['newen','admin','administrador','soporte','support','ayuda','help','pro','staff','moderador','mod','root','oficial','official','sistema','system','equipo','null','undefined'];
function normUser(t){ return String(t||'').replace(/^@+/,'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,'').replace(/[^a-z0-9._]/g,'').slice(0,20); }
function errUser(u){
  if(u.length<3) return 'Usa al menos 3 caracteres.';
  if(!/^[a-z0-9]/.test(u)) return 'Empieza con una letra o un número.';
  if(/[._]$/.test(u)) return 'No termines en punto ni en guion bajo.';
  if(/[._]{2}/.test(u)) return 'No uses dos puntos o guiones bajos seguidos.';
  if(RESERVADOS.includes(u.replace(/[._]/g,''))) return 'Ese usuario está reservado.';
  if(window.NewenFiltro&&NewenFiltro.ofensivo(u)) return 'Ese usuario no está permitido. Elige otro.';
  return '';
}
async function libre(u){
  if(SB){ const {data,error}=await SB.rpc('usuario_disponible',{u}); if(error) throw 0; return data===true; }
  const tom=new Set(Object.keys(AM_DEMO));
  Object.entries(Auth._accs()).forEach(([em,a])=>{ if(a.usuario&&!(Auth.user&&Auth.user.email===em)) tom.add(a.usuario); });
  return !tom.has(u);
}
async function sugerencias(base,nombre){
  const b=(normUser(base).replace(/[._]+$/,'')||normUser(nombre)||'atleta').slice(0,14), y=String(new Date().getFullYear()).slice(2), out=[];
  for(const x of [b+'_fit',b+'.cl',b+y,b+'_gym',b+'.fuerza',b+Math.floor(Math.random()*90+10)]){ const v=normUser(x); if(!errUser(v)&&await libre(v)) out.push(v); if(out.length>=3) break; }
  return out;
}
S.uchk={}; const UT={};
function chequearUser(inp,st){
  const el=$('#'+inp), box=$('#'+st); if(!el||!box) return Promise.resolve(false);
  const u=normUser(el.value); if(el.value!==u){ el.value=u; }
  clearTimeout(UT[inp]); S.uchk[inp]={u,ok:false,listo:false};
  if(!u){ box.innerHTML=''; return Promise.resolve(false); }
  const e=errUser(u); if(e){ box.innerHTML='<span class="u-st bad">⚠️ '+e+'</span>'; S.uchk[inp].listo=true; return Promise.resolve(false); }
  box.innerHTML='<span class="u-st">⏳ Revisando…</span>';
  return new Promise(res=>{ UT[inp]=setTimeout(async()=>{
    let ok=false; try{ ok=await libre(u); }catch(x){ box.innerHTML='<span class="u-st bad">No pudimos revisar. Intenta de nuevo.</span>'; return res(false); }
    if(normUser(el.value)!==u) return res(false);
    S.uchk[inp]={u,ok,listo:true};
    if(ok){ box.innerHTML='<span class="u-st ok">✅ @'+u+' está disponible</span>'; return res(true); }
    box.innerHTML='<span class="u-st bad">❌ @'+u+' ya está en uso.</span>';
    const sg=await sugerencias(u,($('#auName')||{}).value);
    if(normUser(el.value)===u&&sg.length) box.innerHTML+=' <span class="u-st">Prueba:</span><span class="u-sug">'+sg.map(x=>'<button type="button" data-usug="'+inp+'|'+st+'|'+x+'">@'+x+'</button>').join('')+'</span>';
    res(false);
  },350); });
}
document.addEventListener('input',e=>{
  if(e.target.id==='auName'&&!S.userTocado){ const u=$('#auUser'); if(u){ u.value=normUser(e.target.value); chequearUser('auUser','auUserSt'); } }
  if(e.target.id==='auUser'){ S.userTocado=true; chequearUser('auUser','auUserSt'); }
  if(e.target.id==='amNewUser') chequearUser('amNewUser','amNewSt');
});
document.addEventListener('click',async e=>{
  const s=e.target.closest('[data-usug]'); if(s){ const [inp,st,v]=s.dataset.usug.split('|'); $('#'+inp).value=v; if(inp==='auUser') S.userTocado=true; chequearUser(inp,st); return; }
  if(e.target.closest('[data-amedit]')){ S.amEdit=!S.amEdit; renderAmigos(); if(S.amEdit){ const i=$('#amNewUser'); if(i){ i.focus(); i.select(); } } return; }
  if(e.target.closest('#amSaveUser')){
    const i=$('#amNewUser'), u=normUser(i.value);
    if(u===Am.d.usuario){ S.amEdit=false; renderAmigos(); return; }
    const lib=userLibre(); if(lib){ $('#amNewSt').innerHTML='<span class="u-st bad">⏳ Ya cambiaste tu usuario este mes. Podrás cambiarlo de nuevo el '+fechaUser(lib)+'.</span>'; return; }
    const ok=await chequearUser('amNewUser','amNewSt'); if(!ok) return;
    const b=$('#amSaveUser'); if(b.dataset.ok!==u){ b.dataset.ok=u; b.textContent='Sí, cambiar a @'+u; $('#amNewSt').innerHTML='<span class="u-st">¿Seguro? Después no podrás volver a cambiarlo hasta dentro de 30 días.</span>'; return; }
    try{ await cambiarUsuario(u); S.amEdit=false; renderAmigos(); toast('Ahora eres @'+u); }catch(x){ $('#amNewSt').innerHTML='<span class="u-st bad">'+x+'</span>'; }
  }
});
/* El @usuario se puede cambiar 1 vez al mes (30 días). El servidor también lo exige. */
const USER_DIAS=30;
function userLibre(){ if(Auth.user&&Auth.user.usuarioRevisar) return null; const f=Auth.user&&Auth.user.usuarioCambiado; if(!f) return null; const d=new Date(new Date(f).getTime()+USER_DIAS*864e5); return d>new Date()?d:null; }
const fechaUser=d=>d.toLocaleDateString('es-CL',{day:'numeric',month:'long'});
async function cambiarUsuario(u){
  if(SB){ const {error}=await SB.from('publico').update({usuario:u}).eq('user_id',Auth.user.id); if(error) throw error.code==='23505'?'❌ @'+u+' ya está en uso.':/no está permitido/i.test(error.message||'')?'⚠️ Ese usuario no está permitido. Elige otro.':/una vez al mes/i.test(error.message||'')?'⏳ Solo puedes cambiar tu usuario 1 vez al mes.':'No pudimos cambiar tu usuario.'; }
  else { const a=Auth._accs(); if(a[Auth.user.email]){ a[Auth.user.email].usuario=u; Auth._saveAccs(a); } }
  Auth.user.usuario=u; Auth.user.usuarioCambiado=new Date().toISOString(); Auth.user.usuarioRevisar=false; Am.d.usuario=u; Am._save();
}
/* Si el admin te pidió cambiar tu @ (no cumplía las normas), te lo pedimos apenas entras. Ese cambio no gasta el del mes. */
function abrirRevisarUser(){ if(!Auth.user||!Auth.user.usuarioRevisar) return;
  openSheet('<h3 class="sim-h" id="nwTecTitle">✏️ Elige un nuevo usuario</h3><p class="sim-sub">Tu @ anterior no cumplía las normas de Newen, así que te pusimos uno temporal (<b>@'+esc(Auth.user.usuario||'')+'</b>). Elige el que quieras: este cambio no cuenta como tu cambio del mes. Tus amigos y tu progreso se mantienen.</p>'+
    '<label class="field"><span>Nuevo usuario</span><span class="u-wrap"><b aria-hidden="true">@</b><input id="rvUser" autocapitalize="none" spellcheck="false" maxlength="20" aria-describedby="rvSt"></span></label><div id="rvSt" class="u-box" aria-live="polite"></div>'+
    '<button type="button" class="btn btn-primary btn-block" style="margin-top:14px" id="rvSave">Guardar</button>');
  const i=$('#rvUser'); if(i) i.focus(); }
document.addEventListener('input',e=>{ if(e.target.id==='rvUser') chequearUser('rvUser','rvSt'); });
document.addEventListener('click',async e=>{ if(!e.target.closest('#rvSave')) return; const u=normUser($('#rvUser').value);
  const ok=await chequearUser('rvUser','rvSt'); if(!ok) return;
  try{ await cambiarUsuario(u); closeTec(); try{ renderAmigos(); }catch(x){} toast('Ahora eres @'+u); }catch(x){ $('#rvSt').innerHTML='<span class="u-st bad">'+x+'</span>'; } });

/* Pantalla de bienvenida: crear cuenta / iniciar sesión / seguir sin cuenta */
S.authMode='registro';
const PW_RULES='minlength: 12; required: lower; required: upper; required: digit; required: [-!#$%&*?@];';
function esInvitado(){ try{ return !!localStorage.getItem(GUEST_KEY); }catch(e){ return false; } }
function abrirAuth(msg){ S.authMsg=msg||''; $('#authGate').hidden=false; renderAuth(); }
/* Pedir cuenta recién cuando ya hay algo que guardar: al terminar el perfil y, si siguió sin cuenta, una sola vez más tras su primer entrenamiento */
const AVISO_KEY='newen.v3.avisoCuenta';
function avisoCuenta(ctx){ if(Auth.user) return; let n=0; try{ n=+localStorage.getItem(AVISO_KEY)||0; }catch(e){}
  if(ctx==='rutina'&&(n>=1||esInvitado())) return; if(ctx==='entreno'&&n>=2) return;
  try{ localStorage.setItem(AVISO_KEY,String(ctx==='entreno'?2:1)); }catch(e){}
  S.authMode='guardar'; S.authCtx=ctx; setTimeout(()=>abrirAuth(),ctx==='rutina'?700:900); }
function renderAuth(){
  const reg=S.authMode==='registro', g=$('#authBox'); S.userTocado=false;
  if(S.authMode==='nueva'){ // llegaste desde el correo de "Olvidé mi contraseña"
    g.innerHTML='<div class="brand-row" style="margin-bottom:10px"><div class="brand"><b>Newen</b><small>Crea tu contraseña nueva</small></div></div>'+
      '<form id="authForm" novalidate style="display:grid;gap:12px"><input type="email" class="sr-only" tabindex="-1" aria-hidden="true" autocomplete="username" value="'+((Auth.user&&Auth.user.email)||'')+'" readonly>'+
      '<label class="field"><span>Contraseña nueva <em>(mínimo 8 caracteres)</em></span><input id="auPass" name="password" type="password" autocomplete="new-password" minlength="8" passwordrules="'+PW_RULES+'" aria-describedby="pwTxt"></label>'+
      '<div class="pw-meter" id="pwMeter" hidden><div class="pw-bar" aria-hidden="true"><i id="pwFill"></i></div><p class="pw-txt" id="pwTxt" aria-live="polite"></p></div>'+
      '<p class="form-error" id="auErr" role="alert" style="margin:0"></p><button class="btn btn-primary btn-block" type="submit">Guardar contraseña</button></form>';
    return; }
  if(S.authMode==='guardar'){ // aviso suave: después de armar la rutina o del primer entrenamiento
    const ent=S.authCtx==='entreno';
    g.innerHTML='<div class="tour-slide" style="padding-top:6px"><div class="big" aria-hidden="true">'+(ent?'🔥':'💪')+'</div>'+
      '<h3>'+(ent?'¡Primer entrenamiento listo!':'¡Tu rutina está lista!')+'</h3>'+
      '<p>'+(ent?'No pierdas lo que llevas: crea una cuenta y tu rutina, tus series y tu racha quedan guardadas.':'Crea una cuenta para guardar tu rutina y tu progreso. Si cambias de teléfono, no pierdes nada.')+'</p>'+
      (()=>{ let u=null; try{ u=localStorage.getItem('newen.v3.amigoPend'); }catch(e){} return u?'<p class="nw-fb" style="margin-top:10px">👋 @'+limpioU(u)+' te invitó: con tu cuenta lo agregas como amigo.</p>':''; })()+'</div>'+
      '<div style="display:grid;gap:10px;margin-top:16px"><button type="button" class="btn btn-primary btn-block" data-authm="registro">Crear cuenta</button>'+
      '<button type="button" class="btn btn-ghost btn-block" data-authm="login">Ya tengo cuenta · Iniciar sesión</button></div>'+
      '<button type="button" class="reset" id="auGuest" style="display:block;margin:14px auto 0">Continuar sin cuenta</button>'+
      '<p class="nw-note" style="text-align:center;margin-top:0">Sin cuenta, tu progreso queda solo en este teléfono. Puedes crearla cuando quieras en Tú → Tu cuenta.</p>';
    return; }
  g.innerHTML='<div class="brand-row" style="margin-bottom:10px"><div class="brand"><b>Newen</b><small>Tu nueva etapa en el gym</small></div></div>'+
    (S.authMsg?'<p class="nw-fb" style="margin:0 0 12px">'+S.authMsg+'</p>':'')+
    '<div class="seg" role="tablist" aria-label="Cuenta" style="margin-top:0"><button type="button" role="tab" data-authm="registro" aria-selected="'+reg+'">Crear cuenta</button><button type="button" role="tab" data-authm="login" aria-selected="'+!reg+'">Iniciar sesión</button></div>'+
    '<form id="authForm" novalidate style="margin-top:14px;display:grid;gap:12px">'+
      (reg?'<label class="field"><span>Tu nombre</span><input id="auName" autocomplete="given-name" maxlength="30" placeholder="Ej. Matías"></label>'+
        '<div><label class="field"><span>Tu usuario <em>(así te encuentran tus amigos)</em></span><span class="u-wrap"><b aria-hidden="true">@</b><input id="auUser" name="nickname" autocomplete="nickname" autocapitalize="none" spellcheck="false" maxlength="20" placeholder="tu_usuario" aria-describedby="auUserSt"></span></label><div id="auUserSt" class="u-box" aria-live="polite"></div></div>':'')+
      '<label class="field"><span>Correo</span><input id="auMail" name="email" type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" placeholder="tu@correo.cl"></label>'+
      '<label class="field"><span>Contraseña'+(reg?' <em>(mínimo 8 caracteres)</em>':'')+'</span><input id="auPass" name="password" type="password" autocomplete="'+(reg?'new-password':'current-password')+'"'+(reg?' minlength="8" passwordrules="'+PW_RULES+'" aria-describedby="pwTxt"':'')+'></label>'+
      (reg?'<div class="pw-meter" id="pwMeter" hidden><div class="pw-bar" aria-hidden="true"><i id="pwFill"></i></div><p class="pw-txt" id="pwTxt" aria-live="polite"></p></div>':'')+
      '<p class="form-error" id="auErr" role="alert" style="margin:0"></p>'+
      '<button class="btn btn-primary btn-block" type="submit">'+(reg?'Crear mi cuenta':'Entrar')+'</button>'+
      (reg?'<p class="nw-note" style="margin:0">Tu progreso queda guardado en tu cuenta: si cambias de teléfono no pierdes nada.</p>':'<button type="button" class="reset" id="auForgot" style="margin:0;justify-self:start">Olvidé mi contraseña</button>')+
    '</form>'+
    '<button type="button" class="reset" id="auGuest" style="display:block;margin:14px auto 0">'+(esInvitado()?'Ahora no':'Seguir sin cuenta')+'</button><p class="nw-note" style="text-align:center;margin-top:0">Sin cuenta, tu progreso queda solo en este teléfono y no puedes usar Pro.</p>'+
    (MODO_PREVIEW?'<p class="nw-note">Vista previa: las cuentas se guardan solo en este navegador. Prueba: diego@newen.cl · newen2026</p>':'');
}
document.addEventListener('click',async e=>{
  const m=e.target.closest('[data-authm]'); if(m){ S.authMode=m.dataset.authm; renderAuth(); return; }
  if(e.target.closest('#auGuest')){ S.authMode='registro'; try{ localStorage.setItem(GUEST_KEY,'1'); sessionStorage.removeItem('newen.v3.trasLogin'); }catch(_){} $('#authGate').hidden=true; renderCuenta(); return; }
  if(e.target.closest('#auForgot')){ const em=$('#auMail').value.trim(); if(!em){ $('#auErr').textContent='Escribe tu correo y vuelve a tocar "Olvidé mi contraseña".'; return; }
    try{ await Auth.reset(em); $('#auErr').textContent='Te enviamos un correo para crear una contraseña nueva.'; }catch(x){ $('#auErr').textContent=String(x); } return; }
  if(e.target.closest('[data-auth-open]')){ if(S.authMode==='guardar') S.authMode='registro'; abrirAuth(); return; }
  if(e.target.closest('#ctaSalir')){ await Sync.subir(); await Auth.signOut(); limpiarLocal(); try{ if(MODO_PREVIEW) localStorage.setItem(DEMO_OFF,'1'); }catch(_){} location.reload(); return; }
  if(e.target.closest('#ctaSync')){ Sync.subir(); return; }
  if(e.target.closest('#ctaBorrar')){ $('#ctaConfirm').hidden=false; $('#ctaPass').focus(); return; }
  if(e.target.closest('#ctaNo')){ $('#ctaConfirm').hidden=true; $('#ctaPass').value=''; $('#ctaErr').textContent=''; $('#ctaSi').disabled=true; return; }

});
document.addEventListener('submit',async e=>{
  if(e.target.id!=='authForm') return; e.preventDefault();
  if(S.authMode==='nueva'){ const pw=$('#auPass').value, err=$('#auErr');
    if(pw.length<8){ err.textContent='La contraseña debe tener al menos 8 caracteres.'; return; }
    try{ const {error}=await SB.auth.updateUser({password:pw}); if(error) throw error.message; S.authMode='login'; history.replaceState(null,'',location.pathname); toast('Contraseña actualizada ✓'); setTimeout(()=>location.reload(),800); }
    catch(x){ err.textContent='No pudimos guardar la contraseña. Pide un correo nuevo e intenta otra vez.'; } return; }
  const reg=S.authMode==='registro', name=reg?$('#auName').value.trim():'', em=$('#auMail').value.trim().toLowerCase(), pw=$('#auPass').value, err=$('#auErr');
  if(reg&&!name){ err.textContent='Escribe tu nombre.'; return; }
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ err.textContent='Revisa tu correo.'; return; }
  if(pw.length<8){ err.textContent='La contraseña debe tener al menos 8 caracteres.'; return; }
  const uu=reg?normUser($('#auUser').value):'';
  if(reg){ if(!uu){ err.textContent='Elige tu usuario.'; return; } err.textContent='Revisando tu usuario…'; const okU=await chequearUser('auUser','auUserSt'); if(!okU){ err.textContent='Elige un usuario disponible.'; return; } }
  err.textContent=''; const bt=e.target.querySelector('button[type=submit]'); bt.disabled=true;
  try{
    if(reg){ const r=await Auth.signUp(name,em,pw,uu); if(r==='confirmar'){ err.textContent='Te enviamos un correo para confirmar tu cuenta. Después vuelve e inicia sesión.'; bt.disabled=false; return; }
      if(S.user&&!S.user.name){ S.user.name=name; } await alEntrar(true); }
    else { await Auth.signIn(em,pw); await alEntrar(false); }
  }catch(x){ err.textContent=String(x); bt.disabled=false; }
});


/* Barra de seguridad de la contraseña (al crear cuenta) */
function fuerzaClave(pw){
  const em=(($('#auMail')||{}).value||'').toLowerCase().split('@')[0], nm=(($('#auName')||{}).value||'').toLowerCase().trim(), low=pw.toLowerCase();
  let p=0; const falta=[];
  if(pw.length>=8) p++; else falta.push('al menos 8 caracteres');
  if(pw.length>=12) p++; else if(pw.length>=8) falta.push('12 o más caracteres');
  if(/[a-z]/.test(pw)&&/[A-Z]/.test(pw)) p++; else falta.push('mayúsculas y minúsculas');
  if(/\d/.test(pw)) p++; else falta.push('un número');
  if(/[^A-Za-z0-9]/.test(pw)) p++; else falta.push('un símbolo, como ! o #');
  const comun=/^(123456|12345678|123456789|password|contraseña|qwerty|asdfgh|111111|000000|abc123|newen|gimnasio|gym)/i.test(pw)||/(.)\1{3,}/.test(pw)||(em.length>2&&low.includes(em))||(nm.length>2&&low.includes(nm));
  let pool=(/[a-z]/.test(pw)?26:0)+(/[A-Z]/.test(pw)?26:0)+(/\d/.test(pw)?10:0)+(/[^A-Za-z0-9]/.test(pw)?33:0);
  let sc=Math.min(100,pw.length*Math.log2(pool||1)/80*100*Math.min(1,pw.length/12));
  if(pw.length<8) sc=Math.min(sc,34);
  if(comun) sc=Math.min(sc,18);
  const n=sc<35?0:sc<55?1:sc<75?2:3;
  return {n,sc,txt:['Débil','Regular','Buena','Muy segura'][n],falta,comun};
}
function renderFuerza(){
  const m=$('#pwMeter'), pw=($('#auPass')||{}).value||''; if(!m) return;
  m.hidden=!pw; if(!pw) return;
  const f=fuerzaClave(pw); m.dataset.n=f.n;
  const w=5+f.sc*0.95, h=Math.round(f.sc*1.3); m.style.setProperty('--h',h); $('#pwFill').style.width=w+'%';
  $('#pwMeter').setAttribute('aria-valuenow',Math.round(f.sc));
  $('#pwTxt').innerHTML='<b>'+f.txt+'</b>'+(f.comun?' · Evita tu nombre, tu correo y claves comunes como 123456.':f.falta.length&&f.n<3?' · Agrega '+f.falta.slice(0,2).join(' y ')+'.':'');
}
document.addEventListener('input',e=>{ if(['auPass','auMail','auName'].includes(e.target.id)) renderFuerza(); });


/* Eliminar cuenta: exige la contraseña. Tras 5 intentos fallidos, espera 1 minuto. */
S.delFail=0; S.delHasta=0;
document.addEventListener('input',e=>{ if(e.target.id==='ctaPass') $('#ctaSi').disabled=!e.target.value; });
document.addEventListener('submit',async e=>{
  if(e.target.id!=='ctaConfirm') return; e.preventDefault();
  const pw=$('#ctaPass').value, err=$('#ctaErr'), bt=$('#ctaSi');
  if(!pw){ err.textContent='Escribe tu contraseña.'; return; }
  if(Date.now()<S.delHasta){ err.textContent='Demasiados intentos. Espera '+Math.ceil((S.delHasta-Date.now())/1000)+' segundos.'; return; }
  bt.disabled=true; err.textContent='Revisando…';
  try{ await Auth.borrar(pw); limpiarLocal(); try{ localStorage.removeItem(AM_KEY()); if(MODO_PREVIEW) localStorage.setItem(DEMO_OFF,'1'); }catch(_){} toast('Tu cuenta fue eliminada'); setTimeout(()=>location.reload(),900); }
  catch(x){ bt.disabled=false;
    if(x==='clave'){ S.delFail++; $('#ctaPass').value=''; bt.disabled=true; if(S.delFail>=5){ S.delHasta=Date.now()+60000; S.delFail=0; err.textContent='Contraseña incorrecta. Demasiados intentos: espera 1 minuto.'; } else err.textContent='Contraseña incorrecta. Tu cuenta no se eliminó.'; }
    else err.textContent=String(x); }
});

/* Tarjeta "Tu cuenta" en Tú */
function renderCuenta(){
  const c=$('#cuentaCard'); if(!c) return; const u=Auth.user;
  if(!u){ c.dataset.u=''; c.innerHTML='<h3>Tu cuenta <small>👤</small></h3><p class="sum-note" style="margin-top:6px">Estás usando Newen sin cuenta: tu progreso vive solo en este teléfono.</p><button type="button" class="btn btn-primary btn-block" style="margin-top:10px" data-auth-open>Crear cuenta o iniciar sesión</button>'; return; }
  const est=Sync.err?'⚠️ Sin conexión: guardaremos tu progreso cuando vuelva internet.':Sync.ultimo?'☁️ Guardado en tu cuenta '+Sync.ultimo.toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'}):'☁️ Tu progreso se guarda en tu cuenta';
  const planTxt=esPro()?'⭐ Pro'+(Auth.plan==='pro_beta'?' · beta':''):'Plan gratis';
  // Si la tarjeta ya está dibujada para esta cuenta, solo actualiza el estado (así no se cierra lo que la persona tiene abierto)
  if(c.dataset.u===u.email&&$('#ctaEst')){ $('#ctaEst').textContent=est; $('#ctaPlan').textContent=planTxt; return; }
  c.dataset.u=u.email;
  c.innerHTML='<h3>Tu cuenta <small id="ctaPlan">'+planTxt+'</small></h3>'+
    '<div class="nw-food" style="border:0"><span aria-hidden="true" style="width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--on-accent);font-weight:700">'+((u.name||u.email)[0]||'?').toUpperCase()+'</span><div class="t"><b>'+(u.name||'Sin nombre')+'</b><small>'+u.email+'</small></div></div>'+
    '<p class="sum-note" id="ctaEst">'+est+'</p><div class="sum-actions"><button type="button" class="btn btn-ghost" id="ctaSync">Guardar ahora</button><button type="button" class="reset" id="ctaSalir">Cerrar sesión</button></div>'+(Auth.esAdmin?'<button type="button" class="btn btn-ghost btn-block" style="margin-top:10px" data-adminopen>🛡️ Panel de administración</button>':(String(u.email||'').toLowerCase()==='mm.vira37@gmail.com'?'<p class="sum-note" style="margin-top:10px">🛡️ Panel de admin no disponible: '+({no_admin:'tu correo aún no está confirmado en Supabase',config:'faltan variables de Supabase en Netlify',auth:'la sesión no es válida, cierra sesión y vuelve a entrar','404':'la función /api/admin no está publicada'}[Adm.err]||('error '+(Adm.err||'sin respuesta todavía')))+'</p>':''))+
    '<details class="starter-quick"><summary>Eliminar mi cuenta</summary><p class="sum-note">Se borran tu cuenta y todo tu progreso guardado. No se puede deshacer.</p><button type="button" class="reset" id="ctaBorrar" style="color:#FCA5A5">Eliminar mi cuenta</button><form class="bk-confirm" id="ctaConfirm" hidden novalidate><p><b>¿Seguro?</b><span>Perderás tu registro de series, tu perfil, tus amigos y tu plan. Para confirmar, escribe tu contraseña.</span></p><label class="field" style="display:block;margin-top:10px"><span>Contraseña</span><input type="email" class="sr-only" tabindex="-1" aria-hidden="true" autocomplete="username" value="'+u.email+'" readonly><input type="password" id="ctaPass" name="password" autocomplete="current-password"></label><p class="form-error" id="ctaErr" role="alert" style="margin-top:6px;min-height:0;color:#FCA5A5"></p><div class="sum-actions"><button class="btn btn-primary" type="submit" id="ctaSi" disabled style="background:#DC2626;color:#fff">Eliminar definitivamente</button><button class="reset" type="button" id="ctaNo">Cancelar</button></div></form></details>';
}
function renderNube(){ renderCuenta(); }
function nubeLuego(){ Sync.luego(); }

/* Pro necesita cuenta */
function conCuenta(fn,msg){ if(Auth.user) return fn(); abrirAuth(msg||'Para activar Newen Pro necesitas una cuenta. Así tu plan queda guardado aunque cambies de teléfono.'); }
async function activarPro(on){ try{ await Auth.setPlan(on); setPro(esPro()); toast(on?'⭐ Pro activado':'Volviste al plan gratis'); }catch(x){ toast(String(x)); } }

/* ============================================================
   Analítica simple: qué tocan las personas (sin datos personales)
   ============================================================ */
const Ev={ q:[], n:0, ult:'', t:0, anon:null,
  init(){ if(!SB||this.listo) return; this.listo=true;
    try{ this.anon=localStorage.getItem('newen.v3.anon'); if(!this.anon){ this.anon=Math.random().toString(36).slice(2)+Date.now().toString(36); localStorage.setItem('newen.v3.anon',this.anon); } }catch(e){ this.anon='x'+Date.now(); }
    this.log('abrir');
    document.addEventListener('click',e=>{ const el=e.target.closest(EV_SEL); if(!el) return; const n=evNombre(el); if(n) this.log(n); },true);
    document.addEventListener('submit',e=>{ if(e.target&&e.target.id&&!/^adm/.test(e.target.id)) this.log('form:'+e.target.id); },true);
    setInterval(()=>this.enviar(),20000);
    document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') this.enviar(); }); },
  log(n){ n=String(n).toLowerCase().replace(/[^a-z0-9_:.-]/g,'_').slice(0,48); if(n.length<2||this.n>300) return;
    const ahora=Date.now(); if(n===this.ult&&ahora-this.t<2000) return; this.ult=n; this.t=ahora; this.n++;
    this.q.push({evento:n,user_id:(Auth.user&&!String(Auth.user.id).startsWith('local:'))?Auth.user.id:null,anon_id:this.anon}); if(this.q.length>=15) this.enviar(); },
  async enviar(){ if(!SB||!this.q.length) return; const filas=this.q.splice(0,50); try{ await SB.from('eventos').insert(filas); }catch(e){} } };
const EV_ATTR=['go','nwview','nwprog','nwhow','lglog','habit','share','avpick','pin','level','calopen','tips','nwplan','nwproopen','cy','mode','nwsport','nwswap','ppver','ppadd','amadd','dsnew','dsacc','bgset','install','nwday','day'];
const EV_SEL=EV_ATTR.map(a=>'[data-'+a+']').join(',')+',#nwSub,#mpGo,#lgSave,#ctaSync,#ctaSalir,.ex-name';
function evNombre(el){
  for(const a of EV_ATTR){ const k=a.replace(/-([a-z])/g,(m,c)=>c.toUpperCase()); if(el.dataset&&k in el.dataset){ const v=el.dataset[k];
    if(['go','nwview','nwprog','mode','nwplan','nwsport'].includes(a)&&v) return a+':'+v; return a; } }
  if(el.id) return 'btn:'+el.id; if(el.classList.contains('ex-name')) return 'ver_ejercicio'; return '';
}

/* Personas con la app abierta en este momento (Supabase Realtime Presence) */
const EnLinea={ ch:null, n:{total:0,cuentas:0,invitados:0}, oyentes:[], gente:[],
  init(){ if(!SB||this.ch) return; const key='p'+Math.random().toString(36).slice(2)+Date.now().toString(36); this.key=key;
    this.ch=SB.channel('newen-en-linea',{config:{presence:{key}}});
    this.ch.on('presence',{event:'sync'},()=>{ const st=this.ch.presenceState(); let c=0,g=0; const yo=this.key||'', gen=[]; Object.entries(st).forEach(([key,arr])=>{ const a=arr[0]||{}; a.cuenta?c++:g++; if(a.cuenta&&a.usuario&&key!==yo) gen.push({u:limpioU(a.usuario),n:limpioNom(a.nombre||''),dep:Array.isArray(a.dep)?a.dep.slice(0,8):null,busca:+a.busca||0}); }); this.gente=gen; this.n={total:c+g,cuentas:c,invitados:g}; this.oyentes.forEach(f=>{ try{ f(this.n); }catch(e){} }); })
      .subscribe(async st=>{ if(st==='SUBSCRIBED') await this.ch.track(this.yo()); }); },
  yo(){ const o={cuenta:!!Auth.user,desde:new Date().toISOString()}; if(Auth.user&&dsBuscando()){ o.usuario=(Am.d&&Am.d.usuario)||Auth.user.usuario||''; o.nombre=Auth.user.name||''; o.dep=(S.mine||[]).slice(0,8); o.busca=S.dsBusca; } return o; },
  async retrack(){ if(this.ch) try{ await this.ch.track(this.yo()); }catch(e){} } };

/* ============================================================
   Panel de administración (solo cuentas en ADMIN_EMAILS de Netlify)
   ============================================================ */
const EV_TXT={abrir:'Abrió la app','go:rutina':'Sección Rutina','go:comidas':'Sección Comidas','go:inicio':'Sección Inicio','go:consejos':'Sección Consejos','go:tu':'Sección Tú','nwview:mix':'Vista: un poco de todo','nwview:week':'Vista: repartido en la semana',
  nwhow:'Ver cómo se hace un ejercicio',ver_ejercicio:'Ver un ejercicio',lglog:'Registrar series',habit:'Marcar un hábito',share:'Compartir',avpick:'Cambiar avatar',pin:'Ver chapitas',level:'Ver nivel',calopen:'Calendario',tips:'Consejos',cy:'Ciclo menstrual',
  ppver:'Ver perfil de otra persona',ppadd:'Agregar amigo',amadd:'Agregar amigo',dsnew:'Crear desafío',dsacc:'Aceptar desafío',bgset:'Cambiar fondo',install:'Instalar app',nwday:'Cambiar de día',day:'Cambiar de día',nwswap:'Cambiar ejercicio',
  'btn:nwsub':'Tocar "Suscribirme"','btn:mpgo':'Ir a pagar','btn:lgsave':'Guardar series','btn:ctasync':'Guardar ahora','btn:ctasalir':'Cerrar sesión','form:profileform':'Guardar perfil',nwproopen:'Ver plan Pro',adminopen:'Abrir panel admin'};
const evTxt=e=>EV_TXT[e]||(e.startsWith('nwprog:')?'Elegir deporte: '+e.slice(7):e.startsWith('mode:')?'Modo: '+e.slice(5):e.startsWith('nwplan:')?'Plan Pro: '+(e.endsWith(':a')?'anual':'mensual'):e.startsWith('form:')?'Formulario: '+e.slice(5):e);
/* ---------- Avisos push: suscribe el teléfono en /api/subscribe y le manda a Netlify el estado del día
   (días de entreno, hábitos y si ya entrenaste) para que reminders.mjs sepa cuándo avisar ---------- */
const PUSH_KEY='newen.v3.push';
const Push={
  soporta(){ return 'Notification' in window&&'serviceWorker' in navigator&&'PushManager' in window&&location.protocol==='https:'; },
  on(){ try{ if(MODO_PREVIEW) return !!localStorage.getItem(PUSH_KEY); return this.soporta()&&Notification.permission==='granted'&&!!localStorage.getItem(PUSH_KEY); }catch(e){ return false; } },
  b64(k){ const p='='.repeat((4-k.length%4)%4), b=atob((k+p).replace(/-/g,'+').replace(/_/g,'/')); return Uint8Array.from([...b].map(c=>c.charCodeAt(0))); },
  async sub(crear){ const reg=await navigator.serviceWorker.ready; let x=await reg.pushManager.getSubscription(); if(x||!crear) return x;
    const r=await fetch('/api/push-key'), {key}=await r.json().catch(()=>({})); if(!key) throw 'sin-clave';
    return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:this.b64(key)}); },
  estado(){ const u=S.user||{}, hoy=hoyISO(), lun=diasAtras((new Date().getDay()+6)%7), lunAnt=diasAtras((new Date().getDay()+6)%7+7);
    const av=leerLS(AV_KEY,1)||{}, logs=Object.values((S.lg&&S.lg.d)||{}).flat();
    const sem=(a,b)=>{ const xs=logs.filter(x=>x&&x.f>=a&&x.f<b); return {sess:new Set(xs.map(x=>x.f)).size,ex:xs.length,hab:0,xp:0}; };
    const dias=(u.sched&&u.sched.length?u.sched:(PATTERN[u.freq]||[0,2,4])).map(d=>(d+1)%7);
    const hab=$$('[data-habit]').filter(c=>c.checked).map(c=>c.dataset.habit);
    return {tz:(Intl.DateTimeFormat().resolvedOptions().timeZone)||'America/Santiago',
      rem:{train:true,hab:true,hour:horaAviso()},
      weekly:true, days:dias, start:u.start||null,
      today:{date:hoy,habits:hab,session:Object.values(S.done||{}).some(Boolean)||logs.some(x=>x&&x.f===hoy)},
      week:{mon:lun,cur:sem(lun,'9999'),prev:sem(lunAnt,lun),freq:Math.min(6,Math.max(1,u.freq||dias.length||3))},
      name:limpioNom(u.name||''), sess:dias.map(()=>['tu rutina',u.ptime||45])}; },
  async enviar(x){ const h={'Content-Type':'application/json'}; if(SB&&Auth.user) try{ h.Authorization='Bearer '+await Auth.token(); }catch(e){}
    const r=await fetch('/api/subscribe',{method:'POST',headers:h,body:JSON.stringify({sub:x.toJSON(),state:this.estado()})}); if(!r.ok) throw 'subscribe-'+r.status; },
  async activar(){ if(MODO_PREVIEW&&!this.soporta()){ try{ localStorage.setItem(PUSH_KEY,'1'); }catch(e){} renderNotifAd(); return 'ok'; } if(!this.soporta()) return 'no-soporta';
    let p='default'; try{ p=await Notification.requestPermission(); }catch(e){} if(p!=='granted') return p==='denied'?'bloqueado':'no';
    try{ const x=await this.sub(true); await this.enviar(x); localStorage.setItem(PUSH_KEY,'1'); renderNotifAd(); return 'ok'; }
    catch(e){ return MODO_PREVIEW?'ok':'error'; } },
  luego(){ if(MODO_PREVIEW||!this.on()) return; clearTimeout(this.t); this.t=setTimeout(async()=>{ try{ const x=await this.sub(false); if(x) await this.enviar(x); else localStorage.removeItem(PUSH_KEY); }catch(e){} },5000); },
  async prueba(){ try{ const x=await this.sub(false); const r=await fetch('/api/test-push',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:x&&x.toJSON()})});
      toast(r.ok?'🔔 Aviso de prueba enviado':r.status===429?'Espera unos segundos antes de otra prueba':'No pudimos mandar la prueba'); }catch(e){ toast('No pudimos mandar la prueba'); } }
};
Push.desactivar=async function(){ try{ localStorage.removeItem(PUSH_KEY); }catch(e){} if(MODO_PREVIEW||!this.soporta()) return;
  try{ const x=await this.sub(false); if(x){ await fetch('/api/subscribe',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:x.toJSON()})}).catch(()=>{}); await x.unsubscribe(); } }catch(e){} };
/* Hora del aviso: la que elige en "Cambiar hora" o, si no, según cuándo entrena (perfil) */
const HORA_SLOT={manana:7,tarde:16,noche:19};
const hh2=n=>String(n).padStart(2,'0')+':00';
function horaPerfil(){ return HORA_SLOT[(S.user||{}).pslot]||19; }
function horaAviso(){ const v=($('#remTime')||{}).value; return v&&v!=='auto'?Math.min(21,Math.max(6,+v)):horaPerfil(); }
function renderRem(){ const on=Push.on(), sw=$('#remOn'), inf=$('#remInfo'), tp=$('#testPush'), H=horaAviso(), S2=Math.min(H+2,21), auto=(($('#remTime')||{}).value||'auto')==='auto';
  if(sw) sw.checked=on; if(tp) tp.hidden=!on;
  const op=$('#remTime') && $('#remTime').querySelector('option[value="auto"]'); if(op) op.textContent='Según mi perfil ('+hh2(horaPerfil())+')';
  if(inf) inf.innerHTML=on?'⏰ Te avisamos a las <b>'+hh2(H)+'</b>'+(auto&&S.user&&S.user.pslot?', antes de tu entreno de la '+SLOT_TXT[S.user.pslot]:'')+'.'+(S2>H?' Si no marcas nada, otra vez a las '+hh2(S2)+'.':'')
    :'Actívalos y te recordamos tu entreno y tus hábitos a las <b>'+hh2(H)+'</b>.'; }
document.addEventListener('change',async e=>{ if(e.target.id!=='remOn') return; const sw=e.target;
  if(sw.checked){ sw.disabled=true; const r=await Push.activar(); sw.disabled=false; notifNota(r); if(r!=='ok') sw.checked=false; }
  else { await Push.desactivar(); const n=$('#notifNote'); if(n) n.textContent=''; toast('Avisos desactivados'); }
  renderRem(); renderNotifAd(); });
document.addEventListener('click',e=>{ if(e.target.closest('#remCambiar')){ const b=$('#remHoraBox'); b.hidden=!b.hidden; e.target.closest('#remCambiar').textContent=b.hidden?'Cambiar hora':'Ocultar hora'; } });
function notifNota(r){ const n=$('#notifNote'), hr=hh2(horaAviso());
  const txt={ok:'',bloqueado:'Los avisos están bloqueados para Newen. Actívalos en los ajustes del navegador o del teléfono.',
    'no-soporta':'Este navegador no permite avisos. Instala Newen en tu teléfono (en iPhone: Compartir → Agregar a inicio, desde iOS 16.4) y actívalos desde ahí.',
    error:'No pudimos activar los avisos. Revisa tu conexión e inténtalo otra vez.',no:'No activaste los avisos. Puedes hacerlo cuando quieras.'}[r]||'';
  if(n) n.textContent=txt; const tp=$('#testPush'); if(tp) tp.hidden=r!=='ok'; if(r==='ok') toast('🔔 Avisos activados'); else if(r!=='no') toast(txt); }
/* Anuncio pequeño en Inicio: solo si ya armó su perfil, el navegador permite avisos y aún no decide. "Ahora no" lo esconde 14 días */
const NOTIF_AD='newen.v3.notifAd';
function renderNotifAd(){ const el=$('#notifAd'); if(!el) return; let ok=false;
  try{ const t=+localStorage.getItem(NOTIF_AD)||0; ok=!!S.user&&!Push.on()&&Date.now()-t>14*864e5&&(MODO_PREVIEW||(Push.soporta()&&Notification.permission==='default')); }catch(e){}
  el.hidden=!ok; try{ renderOpNudge(); }catch(e){}
  renderRem(); }
document.addEventListener('click',async e=>{ const t=e.target;
  if(t.closest('[data-notifad="si"]')){ const r=await Push.activar(); notifNota(r); if(r!=='ok'){ try{ localStorage.setItem(NOTIF_AD,String(Date.now())); }catch(_){} } renderNotifAd(); return; }
  if(t.closest('[data-notifad="no"]')){ try{ localStorage.setItem(NOTIF_AD,String(Date.now())); }catch(_){} renderNotifAd(); toast('Listo. Puedes activarlos en Tú → Ajustes'); } });

/* ---------- Tu opinión: estrellas + comentario, guardado en Supabase (supabase/opiniones.sql). Se pide una sola vez, al tercer día entrenado ---------- */
const OP_KEY='newen.v3.opinion';
function opEstado(){ return leerLS(OP_KEY,1)||{}; }
function opGuardarEstado(o){ try{ localStorage.setItem(OP_KEY,JSON.stringify(Object.assign(opEstado(),o))); }catch(e){} }
function openOpinion(donde){ S.opDonde=donde||'ajustes'; S.opStars=0;
  openSheet('<h3 class="sim-h" id="nwTecTitle">⭐ ¿Qué te parece Newen?</h3><p class="sim-sub">Estamos en beta y lo que nos digas decide qué mejoramos primero.</p>'+
    '<div class="op-stars" role="radiogroup" aria-label="Tu nota">'+[1,2,3,4,5].map(n=>'<button type="button" role="radio" aria-checked="false" data-opstar="'+n+'" aria-label="'+n+(n===1?' estrella':' estrellas')+'">★</button>').join('')+'</div>'+
    '<p class="op-lab" id="opLab">Toca una estrella</p>'+
    '<label class="field"><span id="opQ">¿Qué mejorarías o qué te gustaría que tuviera?</span><textarea id="opTxt" rows="4" maxlength="1000" placeholder="Ej. me gustaría una rutina para hacer en la playa"></textarea></label>'+
    '<button type="button" class="btn btn-primary btn-block" data-opsend disabled>Enviar opinión</button>'+
    '<p class="nw-note" style="text-align:center">Solo la lee el equipo de Newen. No se publica.</p>'); }
document.addEventListener('click',async e=>{ const t=e.target;
  const st=t.closest('[data-opstar]'); if(st){ S.opStars=+st.dataset.opstar; $$('[data-opstar]').forEach(b=>{ const on=+b.dataset.opstar<=S.opStars; b.classList.toggle('on',on); b.setAttribute('aria-checked',String(+b.dataset.opstar===S.opStars)); });
    $('#opLab').textContent=['','Muy mala','Mala','Más o menos','Buena','¡Me encanta!'][S.opStars]; $('#opQ').textContent=S.opStars>=4?'¿Qué es lo que más te gusta? ¿Qué le agregarías?':'¿Qué no te gustó o qué mejorarías?'; $('[data-opsend]').disabled=false; return; }
  if(t.closest('[data-opsend]')){ const b=t.closest('[data-opsend]'); if(!S.opStars) return; b.disabled=true; b.textContent='Enviando…';
    const fila={estrellas:S.opStars,texto:String($('#opTxt').value||'').trim().slice(0,1000),donde:String(S.opDonde||'').slice(0,30),version:'3.1'};
    let ok=false; try{ if(SB){ const {error}=await SB.from('opiniones').insert(fila); ok=!error; } else ok=true; }catch(_){}
    if(ok){ opGuardarEstado({enviada:hoyISO()}); closeTec(); toast('🙏 ¡Gracias! Tu opinión nos ayuda a mejorar Newen'); }
    else { b.disabled=false; b.textContent='Enviar opinión'; toast('No pudimos enviarla. Revisa tu conexión e inténtalo otra vez.'); } return; }
  if(t.closest('[data-opopen]')){ openOpinion('ajustes'); return; }
  if(t.closest('[data-opnudge="si"]')){ opGuardarEstado({pedida:hoyISO()}); const n=$('#opNudge'); if(n) n.hidden=true; openOpinion('auto'); return; }
  if(t.closest('[data-opnudge="no"]')){ opGuardarEstado({pedida:hoyISO()}); const n=$('#opNudge'); if(n) n.hidden=true; } });
/* Al tercer día distinto con ejercicios anotados, una tarjetita en Inicio pide la opinión (una sola vez) */
function renderOpNudge(){ const el=$('#opNudge'); if(!el) return; const o=opEstado(); let dias=0;
  try{ dias=new Set(Object.values((S.lg&&S.lg.d)||{}).flat().filter(Boolean).map(x=>x.f)).size; }catch(e){}
  const na=$('#notifAd'); el.hidden=!(S.user&&!o.pedida&&!o.enviada&&dias>=3&&!(S.user.demo&&!MODO_PREVIEW)&&(!na||na.hidden)); }

/* ---------- Bienvenida Pro: la primera vez que la cuenta pasa a Pro (Beta Pro, pago o regalo del admin), al abrir la app
   le decimos «¡Ahora eres PRO!» y le dejamos una lista de lo que conviene actualizar. Se muestra una vez por cada tipo de Pro ---------- */
const PRO_VISTO='newen.v3.proVisto';
function tipoPro(){ if(Auth.user&&Auth.plan==='pro') return Auth.proHasta?'pago':'regalo'; return betaPro().on?'beta':'pro'; }
function revisarBienvenidaPro(){ let v=null; try{ v=localStorage.getItem(PRO_VISTO); }catch(e){}
  if(!S.pro){ if(v){ try{ localStorage.removeItem(PRO_VISTO); }catch(e){} } return; }
  const t=tipoPro(); if(v===t||!S.user) return;
  const ocupado=['#tour','#authGate','#nwTecSheet','#levelSheet','#simSheet'].some(q=>{ const x=$(q); return x&&!x.hidden; });
  if(ocupado){ clearTimeout(S.bpT); S.bpT=setTimeout(revisarBienvenidaPro,2500); return; }
  try{ localStorage.setItem(PRO_VISTO,t); }catch(e){} abrirBienvenidaPro(t); }
function abrirBienvenidaPro(t){ const u=S.user||{}, b=betaPro(), hasta=Auth.proHasta?new Date(Auth.proHasta).toLocaleDateString('es-CL',{day:'numeric',month:'long'}):'';
  const sub={beta:'Tienes todo Newen Pro gratis'+(b.finTxt?' hasta el '+b.finTxt:' durante diciembre')+'. Aprovéchalo:',pago:'¡Gracias por suscribirte!'+(hasta?' Tu plan está activo hasta el '+hasta+'.':'')+' Para sacarle todo el jugo:',
    regalo:'🎁 Te regalaron Newen Pro. Para sacarle todo el jugo:',pro:'Para sacarle todo el jugo a tu plan:'}[t];
  const it=(ic,ti,tx,go)=>'<li class="bp-it"><span class="bp-ic" aria-hidden="true">'+ic+'</span><div><b>'+ti+'</b><small>'+tx+'</small></div>'+(go?'<button type="button" class="btn btn-ghost bp-go" data-bpgo="'+go+'">Ir</button>':'')+'</li>';
  const L=[];
  if(!sports().length) L.push(it('🏅','Agrega tus deportes','Suma hasta 2 (fútbol, pádel, running…) y Newen combina todo en tu semana.','dep'));
  L.push(it('📝','Cuéntanos qué has entrenado','En tu perfil marca los deportes que practicas o practicaste: tu rutina parte desde donde vas.','hist'));
  if(sports().length) L.push(it('🏋️','¿Solo haces deportes?','Si quieres, saca el gym y entrena solo tus deportes desde Mis deportes.','dep'));
  L.push(it('✨','Ponle un marco a tu avatar','Rayo, brillo dorado, arcoíris neón o burbujas. Se ve en tu perfil.','mc'));
  L.push(it('📈','Mira tus estadísticas avanzadas','1RM estimado, volumen y récords en Tú → Avance.','av'));
  L.push(it('📸','Fotos de comida con IA','Muy pronto: saca una foto a tu plato y Newen calcula lo que comiste.',''));
  openSheet('<div class="bp"><div class="bp-star" aria-hidden="true">⭐</div><h3 class="sim-h" id="nwTecTitle">¡Ahora eres PRO'+(u.name?', '+esc(limpioNom(u.name)):'')+'!</h3><p class="bp-sub">'+sub+'</p>'+
    '<p class="bp-lab">Te recomendamos actualizar</p><ul class="bp-list">'+L.join('')+'</ul>'+
    '<button type="button" class="btn btn-primary btn-block" data-bpgo="ok">¡Vamos!</button></div>');
  try{ launchConfetti(); }catch(e){} }
document.addEventListener('click',e=>{ const g=e.target.closest('[data-bpgo]'); if(!g) return; const k=g.dataset.bpgo; closeTec();
  if(k==='dep'){ go('rutina'); setTimeout(()=>{ try{ openSportSheet(); }catch(_){} },250); }
  else if(k==='hist'){ go('tu','perfil'); if(S.user){ S.pfEdit=true; pfFill(S.user); renderPerfil(); } setTimeout(()=>{ const ex=$('#profileForm input[name="exp"][value="poco"]'), cur=$('#profileForm input[name="exp"]:checked'); if(ex&&cur&&cur.value==='nunca'){ ex.checked=true; ex.dispatchEvent(new Event('change',{bubbles:true})); } try{ histVis(); }catch(_){} const h=$('#histBox')&&!$('#histBox').hidden?$('#histBox'):$('#profileForm'); if(h) window.scrollTo({top:h.getBoundingClientRect().top+scrollY-90,behavior:'smooth'}); },300); }
  else if(k==='av'){ S.mt.avance='graficos'; go('tu','avance'); try{ miniApply(MINI.find(c=>c.k==='avance')); }catch(_){} }
  else if(k==='mc') setTimeout(()=>{ try{ openAvatares(); }catch(_){} },250); });

/* ---------- Mini pestañas: cortan las secciones largas en partes, para no hacer un scroll infinito.
   Cada bloque se etiqueta según qué es (por id, clase o título) y solo se ve el de la pestaña elegida.
   Un observador vuelve a etiquetar cuando la app redibuja la sección (amigos, gráficos, etc.) ---------- */
const MINI=[
  {k:'rutina',box:'#rutina > .wrap',tabs:[['entrenar','💪 Entrenar'],['programa','📅 Tu programa'],['ayuda','❓ Cómo usarla']],
   def:()=>{ const st=$('#starter'); return st&&!st.hidden&&st.offsetParent!==null?'programa':'entrenar'; },
   tag:el=>el.matches('.tabs,#dayPanel,.coach-note,#homeNote,#changeRoutine')?'entrenar':el.matches('.phase-card,#routineGoal,.share-row')?'programa':el.matches('#howRow,.rut-help')?'ayuda':null},
  {k:'comida',box:'#comida > .wrap',tabs:[['menu','🍽️ Menú'],['plato','🥗 Tu plato'],['horas','⏰ Antes y después'],['tips','💡 Consejos']],
   tag:el=>el.id==='foodTips'?'tips':el.matches('.plate-card,details.menu-card')?'plato':el.matches('.food-grid')?'horas':el.matches('.food-sum,#foodMsgs,#slotNote,#menuCard')?'menu':null},
  {k:'diario',box:'#diario > .wrap',tabs:[['hoy','📒 Hoy'],['agua','💧 Agua'],['frec','⭐ Frecuentes'],['avance','🔥 Avance']],
   tag:el=>['fdHoy','fdLista','fdEntreno'].includes(el.id)?'hoy':el.id==='fdAgua'?'agua':el.id==='fdFrec'?'frec':['fdRacha','fdStats'].includes(el.id)?'avance':null},
  {k:'avance',box:'#avance > .wrap',tabs:[['medidas','📏 Medidas'],['semana','📅 Semana'],['graficos','📊 Gráficos'],['records','🏆 Récords']],
   tag:el=>el.id==='progCard'?'medidas':el.id==='weekCard'?'semana':(el.id==='chartCard'||el.id==='trendBox')?'graficos':el.id==='prCard'?'records':null},
  {k:'ajustes',box:'#ajustes > .wrap',tabs:[['avisos','🔔 Avisos'],['app','🎨 La app'],['cuenta','💾 Respaldo y opinión']],
   tag:el=>el.id==='remCard'?'avisos':(el.id==='nwMsgs'||el.id==='bgCard')?'app':(el.id==='opinionCard'||el.id==='nubeCard'||el.id==='backupCard')?'cuenta':null},
  {k:'amigos',box:'#amigosBody',fuera:true,tabs:[['amigos','👥 Amigos'],['desafios','⚔️ Desafíos'],['ranking','🏆 Ranking']],
   tag:el=>{ const h=((el.querySelector('h3,.rw-label')||{}).textContent||''); return /Desaf/i.test(h)?'desafios':/Ranking/i.test(h)?'ranking':'amigos'; }}
];
S.mt={};
function miniApply(c){ const box=$(c.box); if(!box) return; const kids=[...box.children].filter(el=>!el.classList.contains('mini-bar'));
  const grupos=new Set(); kids.forEach(el=>{ const t=c.tag(el); if(t){ el.dataset.mt=t; grupos.add(t); } else delete el.dataset.mt; });
  let bar=c.fuera?box.previousElementSibling:box.querySelector(':scope > .mini-bar'); if(bar&&!bar.classList.contains('mini-bar')) bar=null;
  if(!bar){ bar=document.createElement('div'); bar.className='mini-bar'; bar.setAttribute('role','tablist'); bar.dataset.mini=c.k;
    if(c.fuera) box.before(bar); else { const first=kids.find(el=>el.dataset.mt); if(first) first.before(bar); else box.appendChild(bar); } }
  const tabs=c.tabs.filter(t=>grupos.has(t[0]));
  if(!S.mt[c.k]||!grupos.has(S.mt[c.k])) S.mt[c.k]=(c.def&&grupos.has(c.def())?c.def():(tabs[0]||[])[0]);
  const cur=S.mt[c.k], uno=tabs.length<2; bar.hidden=uno;
  const html=tabs.map(([k,n])=>'<button type="button" role="tab" data-minigo="'+k+'" aria-selected="'+(k===cur)+'">'+n+'</button>').join('');
  if(bar.dataset.h!==html){ bar.innerHTML=html; bar.dataset.h=html; }
  kids.forEach(el=>{ if(el.dataset.mt) el.classList.toggle('mt-off',!uno&&el.dataset.mt!==cur); }); }
function miniInit(){ MINI.forEach(c=>{ const box=$(c.box); if(!box) return; miniApply(c); try{ new MutationObserver(()=>miniApply(c)).observe(box,{childList:true}); }catch(e){} }); }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-minigo]'); if(!b) return; const bar=b.closest('.mini-bar'), c=MINI.find(x=>x.k===bar.dataset.mini); if(!c) return;
  S.mt[c.k]=b.dataset.minigo; miniApply(c); try{ Ev.log&&Ev.log('mini:'+c.k+':'+b.dataset.minigo); }catch(_){}
  const y=bar.getBoundingClientRect().top; if(y<0||y>window.innerHeight*.5) window.scrollTo({top:scrollY+y-70,behavior:'smooth'}); });
setTimeout(miniInit,0);

const Adm={ esAdmin:false, dias:7, q:'',
  async api(cuerpo){ const r=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await Auth.token()},body:JSON.stringify(cuerpo)}); const d=await r.json().catch(()=>({})); if(!r.ok) throw (d.error||r.status)+(d.detalle?' · '+d.detalle:''); return d; },
  async revisar(){ if(!SB||!Auth.user) return; this.err=''; try{ const d=await this.api({accion:'yo'}); Auth.esAdmin=!!d.admin; }catch(e){ Auth.esAdmin=false; this.err=String(e); } const c=$('#cuentaCard'); if(c) c.dataset.u=''; renderCuenta(); },
  async abrir(){ if(!Auth.esAdmin) return;
    openSheet('<div class="adm">'+
      '<h3 class="sim-h" id="nwTecTitle">🛡️ Administración</h3>'+
      '<div class="adm-live"><span class="adm-dot" aria-hidden="true"></span><div><b id="admOn">…</b><small id="admOnD"></small></div></div>'+
      '<div class="adm-cols"><div class="adm-col">'+
        '<div class="adm-row"><h4 class="adm-h">Resumen</h4><div class="adm-seg" role="group" aria-label="Período"><button type="button" data-admd="1">Hoy</button><button type="button" data-admd="7">7 días</button><button type="button" data-admd="30">30 días</button></div></div>'+
        '<div id="admRes" class="adm-grid"><p class="adm-note">Cargando…</p></div>'+
        '<h4 class="adm-h">Lo que más usan</h4><ol id="admTop" class="adm-top"></ol>'+
      '</div><div class="adm-col">'+
        '<div class="adm-row"><h4 class="adm-h">Opiniones</h4><button type="button" class="adm-btn" data-admop>⭐ Ver opiniones</button></div><div id="admOp"></div>'+
        '<div class="adm-row"><h4 class="adm-h">Usuarios</h4><button type="button" class="adm-btn" data-admmalos>⚠️ @ a revisar</button></div><form id="admBus" class="adm-bus"><input type="search" id="admQ" placeholder="Correo, @usuario o nombre" aria-label="Buscar usuario"><button type="submit" class="adm-btn">Buscar</button></form><div id="admUs" class="adm-us"></div>'+
      '</div></div></div>');
    const sh=$('#nwTecSheet'); if(sh) sh.classList.add('adm-wide');
    const pinta=n=>{ const a=$('#admOn'); if(!a) return; a.textContent=n.total+(n.total===1?' persona en línea ahora':' personas en línea ahora'); $('#admOnD').textContent=n.cuentas+' con cuenta · '+n.invitados+' sin cuenta'; };
    EnLinea.oyentes=[pinta]; pinta(EnLinea.n);
    this.cargar(); this.buscar(''); },
  async cargar(){ const box=$('#admRes'); if(!box) return; $$('[data-admd]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.admd===this.dias)));
    try{ const d=await this.api({accion:'resumen',dias:this.dias}); const per=this.dias===1?'hoy':'en '+this.dias+' días';
      const k=(n,t)=>'<div class="adm-k"><b>'+(n||0).toLocaleString('es-CL')+'</b><span>'+t+'</span></div>';
      box.innerHTML=k(d.usuarios,'cuentas en total')+k(d.nuevos,'cuentas nuevas '+per)+k(d.activos_periodo,'personas activas '+per)+k(d.activos_24h,'activas últimas 24 h')+k(d.pro,'Pro pagado')+k(d.pro_beta,'Pro beta')+k(d.baneados,'suspendidas')+k(d.toques,'toques '+per);
      const max=Math.max(1,...(d.top||[]).map(x=>x.n));
      const T=d.top||[], li=(x,i)=>'<li'+(i>=3?' class="adm-mas" hidden':'')+'><span class="adm-bar" style="width:'+Math.round(x.n/max*100)+'%"></span><b>'+esc(evTxt(x.evento))+'</b><small>'+x.n+' veces · '+x.personas+(x.personas===1?' persona':' personas')+'</small></li>';
      $('#admTop').innerHTML=T.length?T.map(li).join('')+(T.length>3?'<li class="adm-masli"><button type="button" class="adm-masbtn" data-admtopmas aria-expanded="false">▾ Ver los demás ('+(T.length-3)+')</button></li>':''):'<li class="adm-note">Todavía no hay datos. Se llenan a medida que la gente usa la app.</li>';
    }catch(e){ box.innerHTML='<p class="adm-note adm-err">No pudimos cargar el resumen ('+esc(String(e))+'). Revisa que corriste supabase/admin.sql.</p>'; } },
  async opiniones(){ const box=$('#admOp'); if(!box) return; box.innerHTML='<p class="adm-note">Cargando…</p>';
    try{ const d=await this.api({accion:'opiniones'}), L=d.lista||[];
      box.innerHTML=(L.length?'<p class="adm-note">Promedio <b>'+(d.promedio||0).toFixed(1).replace('.',',')+' ★</b> de '+d.total+(d.total===1?' opinión':' opiniones')+'</p>':'')+(L.length?'<ul class="adm-op">'+L.map(o=>'<li><b>'+'★'.repeat(o.estrellas)+'<span style="opacity:.3">'+'★'.repeat(5-o.estrellas)+'</span></b> <small>'+(o.usuario?'@'+esc(o.usuario):'Sin cuenta')+' · '+new Date(o.creada).toLocaleDateString('es-CL')+(o.donde==='auto'?' · pedida':'')+'</small>'+(o.texto?'<p>'+esc(o.texto)+'</p>':'')+'</li>').join('')+'</ul>':'<p class="adm-note">Todavía no hay opiniones.</p>');
    }catch(e){ box.innerHTML='<p class="adm-note adm-err">No pudimos cargar las opiniones ('+esc(String(e))+'). Revisa que corriste supabase/opiniones.sql.</p>'; } },
  async buscar(q){ this.q=q; this.modo='buscar'; return this.listar({accion:'usuarios',q},'No hay usuarios con esa búsqueda.'); },
  async verMalos(){ this.modo='malos'; return this.listar({accion:'por_revisar'},'✅ Ningún @ pendiente de revisar.'); },
  recargar(){ return this.modo==='malos'?this.verMalos():this.buscar(this.q); },
  async listar(cuerpo,vacio){ const box=$('#admUs'); if(!box) return; box.innerHTML='<p class="adm-note">Buscando…</p>';
    try{ const L=await this.api(cuerpo); this.lista=L;
      box.innerHTML=L.length?L.map(u=>{ const pro=u.plan==='pro'&&(!u.pro_hasta||new Date(u.pro_hasta)>new Date()), yo=Auth.user&&u.id===Auth.user.id;
        return '<div class="adm-u'+(u.baneado?' ban':'')+'" data-admu="'+u.id+'"><div class="adm-ui"><b>'+esc(u.nombre||'Sin nombre')+(u.usuario?' <small>@'+esc(u.usuario)+'</small>':'')+'</b>'+(u.usuario&&window.NewenFiltro&&NewenFiltro.ofensivo(u.usuario)?'<small class="adm-flag">⚠️ @ no permitido ("'+esc(NewenFiltro.motivo(u.usuario))+'")</small>':u.usuario_revisar?'<small class="adm-flag">✏️ Debe elegir un @ nuevo</small>':'')+'<small>'+esc(u.email||'')+'</small>'+
          '<small>Nivel '+(u.nivel||1)+' · '+((u.xp||0)).toLocaleString('es-CL')+' XP'+(u.xp_extra?' ('+(u.xp_extra>0?'+':'')+u.xp_extra+' de admin)':'')+' · '+(pro?'⭐ Pro':u.plan==='pro_beta'?'Pro beta':'Gratis')+(u.baneado?' · 🚫 Suspendida':'')+'</small>'+
          '<small>Creada '+new Date(u.creada).toLocaleDateString('es-CL')+(u.ultimo_ingreso?' · último ingreso '+new Date(u.ultimo_ingreso).toLocaleDateString('es-CL'):'')+'</small>'+
          '<details class="adm-am" data-admam><summary>👥 Amigos ('+(u.amigos||0)+')</summary><div class="adm-aml">'+((u.amigos||0)?'<p class="adm-note">Cargando…</p>':'<p class="adm-note">Todavía no tiene amigos.</p>')+'</div></details></div>'+
          '<div class="adm-acc"><button type="button" class="adm-btn" data-adma="pro" data-on="'+(pro?0:1)+'">'+(pro?'Quitar Pro':'Dar Pro')+'</button>'+
          '<span class="adm-xp"><input type="number" inputmode="numeric" step="10" value="100" aria-label="Cantidad de XP" data-admxp><button type="button" class="adm-btn" data-adma="xp" data-sig="1">+ XP</button><button type="button" class="adm-btn" data-adma="xp" data-sig="-1">− XP</button></span>'+
          (yo?'':'<button type="button" class="adm-btn" data-adma="renombrar">Obligar a cambiar @</button>')+
          (yo?'':'<button type="button" class="adm-btn '+(u.baneado?'':'adm-danger')+'" data-adma="ban" data-on="'+(u.baneado?0:1)+'">'+(u.baneado?'Quitar suspensión':'Suspender cuenta')+'</button>')+'</div></div>'; }).join(''):'<p class="adm-note">'+vacio+'</p>';
    }catch(e){ box.innerHTML='<p class="adm-note adm-err">No pudimos cargar los usuarios ('+esc(String(e))+').</p>'; } },
  async accion(b){ const fila=b.closest('[data-admu]'), id=fila.dataset.admu, a=b.dataset.adma; let cuerpo={accion:a,id};
    if(a==='pro') cuerpo.on=b.dataset.on==='1';
    if(a==='xp'){ const n=Math.abs(Math.trunc(+fila.querySelector('[data-admxp]').value||0)); if(!n){ toast('Escribe una cantidad de XP'); return; } cuerpo.delta=n*(+b.dataset.sig); }
    if(a==='renombrar'&&b.dataset.ok!=='1'){ b.dataset.ok='1'; b.textContent='Toca de nuevo: se le pone un @ temporal'; return; }
    if(a==='ban'){ cuerpo.on=b.dataset.on==='1'; if(b.dataset.ok!=='1'){ b.dataset.ok='1'; b.textContent=cuerpo.on?'Toca de nuevo para suspender':'Toca de nuevo para quitar la suspensión'; return; } }
    b.disabled=true;
    try{ const r=await this.api(cuerpo); toast(a==='renombrar'?'✏️ Ahora es @'+r.usuario+' y se le pedirá elegir otro':a==='pro'?(cuerpo.on?'⭐ Pro activado':'Pro quitado'):a==='xp'?(cuerpo.delta>0?'+':'')+cuerpo.delta+' XP':cuerpo.on?'🚫 Cuenta suspendida':'Suspensión quitada');
      if(Auth.user&&id===Auth.user.id){ await Auth.leerPlan(); setPro(esPro()); try{ renderNivel(); }catch(e){} }
      this.recargar(); this.cargar(); }
    catch(e){ toast('No se pudo: '+e); b.disabled=false; } } };
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.addEventListener('click',e=>{
  if(e.target.closest('[data-adminopen]')) Adm.abrir();
  const d=e.target.closest('[data-admd]'); if(d){ Adm.dias=+d.dataset.admd; Adm.cargar(); }
  const a=e.target.closest('[data-adma]'); if(a) Adm.accion(a);
  if(e.target.closest('[data-admmalos]')) Adm.verMalos();
});
document.addEventListener('toggle',async e=>{ const d=e.target; if(!d.matches||!d.matches('details[data-admam]')||!d.open||d.dataset.ok) return;
  const fila=d.closest('[data-admu]'), box=d.querySelector('.adm-aml'); if(!fila||!box||!box.querySelector('.adm-note')||/Todavía/.test(box.textContent)) return; d.dataset.ok='1';
  try{ const L=await Adm.api({accion:'amigos',id:fila.dataset.admu});
    box.innerHTML=L.length?'<ul>'+L.map(a=>'<li><b>'+esc(a.nombre||'Sin nombre')+'</b>'+(a.usuario?' <small>@'+esc(a.usuario)+'</small>':'')+'<small>Nivel '+(a.nivel||1)+(a.email?' · '+esc(a.email):'')+'</small></li>').join('')+'</ul>':'<p class="adm-note">Todavía no tiene amigos.</p>'; }
  catch(x){ d.dataset.ok=''; box.innerHTML='<p class="adm-note adm-err">No pudimos cargar los amigos ('+esc(String(x))+').</p>'; } },true);
document.addEventListener('click',e=>{ if(e.target.closest('[data-admop]')) Adm.opiniones();
  const m=e.target.closest('[data-admtopmas]'); if(m){ const ab=m.getAttribute('aria-expanded')!=='true'; $$('#admTop .adm-mas').forEach(x=>x.hidden=!ab); m.setAttribute('aria-expanded',String(ab)); m.textContent=ab?'▴ Ver menos':'▾ Ver los demás ('+$$('#admTop .adm-mas').length+')'; } });
document.addEventListener('submit',e=>{ if(e.target.id==='admBus'){ e.preventDefault(); Adm.buscar($('#admQ').value.trim()); } });

/* Invitar por cualquier medio: compartir del teléfono, WhatsApp, Instagram, Telegram, Facebook, correo o copiar link */
function invTexto(){ const u=Am.d.usuario, url=amigoLink(u); return {u,url,txt:'Entrena conmigo en Newen 💪 Agrégame como @'+u+': '+url}; }
function openInvitar(){ const {url}=invTexto(), nat=!!navigator.share;
  openSheet('<h3 class="sim-h" id="nwTecTitle">📨 Invita a tus amigos</h3><p class="inv-sub">Cuando abran tu link, les aparece tu perfil para agregarte.</p>'+
   '<div class="inv-link"><span>'+esc(url.replace(/^https:\/\//,''))+'</span><button type="button" class="adm-btn" data-inv="copiar">Copiar</button></div>'+
   (nat?'<button type="button" class="btn btn-primary btn-block" style="margin-top:12px" data-inv="nativo">📤 Compartir…</button><p class="inv-sub" style="text-align:center">Elige Instagram, WhatsApp, Telegram o la app que quieras.</p>':'')+
   '<div class="inv-grid">'+[['whatsapp','💬','WhatsApp'],['instagram','📸','Instagram'],['telegram','✈️','Telegram'],['facebook','👍','Facebook'],['x','✖️','X'],['correo','✉️','Correo'],['sms','📱','SMS']].map(([k,i,n])=>'<button type="button" class="inv-op" data-inv="'+k+'"><i aria-hidden="true">'+i+'</i>'+n+'</button>').join('')+'</div>'); }
async function invitarPor(k){ const {url,txt}=invTexto(), e=encodeURIComponent, abre=h=>{ const a=document.createElement('a'); a.href=h; a.target='_blank'; a.rel='noopener'; document.body.appendChild(a); a.click(); a.remove(); };
  if(k==='nativo'){ try{ await navigator.share({text:txt}); }catch(x){ if(!(x&&x.name==='AbortError')) await copyTxt(txt,'Invitación copiada'); } return; }
  if(k==='copiar'){ if(!(await copyTxt(url,'Link copiado ✓'))) toast(url); return; }
  if(k==='instagram'){ await copyTxt(txt,'Invitación copiada: pégala en un mensaje o en tu historia de Instagram'); setTimeout(()=>abre('https://www.instagram.com/direct/inbox/'),700); return; }
  const L={whatsapp:'https://wa.me/?text='+e(txt),telegram:'https://t.me/share/url?url='+e(url)+'&text='+e('Entrena conmigo en Newen 💪 Agrégame como @'+Am.d.usuario),facebook:'https://www.facebook.com/sharer/sharer.php?u='+e(url),x:'https://x.com/intent/post?text='+e(txt),correo:'mailto:?subject='+e('Entrena conmigo en Newen')+'&body='+e(txt),sms:'sms:?&body='+e(txt)};
  if(L[k]) abre(L[k]); }
/* Link de amigo: newenb.netlify.app/?amigo=usuario abre su perfil para agregarlo */
function amigoLink(u){ const base=/^https:/.test(location.origin)?location.origin:'https://newenb.netlify.app'; return base+'/?amigo='+encodeURIComponent(u||''); }
(function(){ try{ const q=new URLSearchParams(location.search).get('amigo'); if(q){ const u=String(q).toLowerCase().replace(/^@+/,'').replace(/[^a-z0-9._]/g,'').slice(0,20); if(u) localStorage.setItem('newen.v3.amigoPend',u);
  const p=new URLSearchParams(location.search); p.delete('amigo'); history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:'')+location.hash); } }catch(e){} })();
function revisarAmigoLink(){ let u=null; try{ u=localStorage.getItem('newen.v3.amigoPend'); }catch(e){} if(!u) return;
  if(!Auth.user){ if(!S.user) return; // es nueva: primero el paso a paso y su rutina; la cuenta se pide al terminar
    setTimeout(()=>{ try{ if(!Auth.user) abrirAuth('👋 @'+u+' te invitó a Newen. Crea tu cuenta o inicia sesión para agregarlo como amigo.'); }catch(e){} },400); return; }
  try{ localStorage.removeItem('newen.v3.amigoPend'); }catch(e){}
  if(Am.d&&u===Am.d.usuario) return;
  setTimeout(()=>{ try{ openPerfil(u); }catch(e){} },600); }
async function cuentasInit(){
  await demoCuenta(); await Auth.init(); setTimeout(()=>{ revisarPago().catch(()=>{}); Ev.init(); EnLinea.init(); DsR.init(); RkG.vivo(); try{ Push.luego(); }catch(e){} Adm.revisar(); revisarAmigoLink(); },0);
  const _lg=lgSave, _pf=pfSave, _st=stSave;
  lgSave=function(){ _lg(); Sync.luego(); RkG.subir(); }; pfSave=function(){ _pf(); Sync.luego(); }; stSave=function(){ _st(); Sync.luego(); RkG.subir(); };
  const _nv=nvSave; nvSave=function(){ _nv(); RkG.subir(); };
  // Amigos, desafíos y fondo también se suben solos al cambiar
  const _am=Am._save.bind(Am); Am._save=function(){ _am(); Sync.luego(); };
  const _sf=setFondo; setFondo=function(k,save){ _sf(k,save); if(save) Sync.luego(); };
  if(Auth.user){ if(!esPro()&&S.pro) setPro(false); else if(esPro()&&!S.pro) setPro(true);
    if(S.user&&!S.user.name&&Auth.user.name){ S.user.name=Auth.user.name; pfFill(S.user); renderPerfil(); }
    const pn=$('#pName'); if(pn&&!pn.value&&Auth.user.name) pn.value=Auth.user.name; Sync.luego(); RkG.subir(); }
  else { if(S.pro&&!esPro()) setPro(false); else if(!S.pro&&esPro()) setPro(true); let visto=null, amigo=null; try{ visto=localStorage.getItem(TOUR_KEY); amigo=localStorage.getItem('newen.v3.amigoPend'); }catch(e){}
    if(!visto&&!S.user) setTimeout(abrirTour,300); }
  renderCuenta(); renderAmigos();
  let destino=null; try{ destino=sessionStorage.getItem('newen.v3.trasLogin'); sessionStorage.removeItem('newen.v3.trasLogin'); }catch(e){}
  if(destino==='pro'&&Auth.user) setTimeout(()=>{ openPro(); const c=$('#nwPro'); if(c) c.scrollIntoView({block:'start'}); },50);
}

/* ---------- Pro: ajusta la rutina de hoy con IA (dentro de reglas) ---------- */
const RUTINA_IA_URL='/api/rutina-ia', AJUSTES_DIA=3;
const CATALOGO=(()=>{ const m={}; Object.values(NW_DATA.programs).forEach(p=>(p.modes?[].concat(...Object.values(p.modes)):p.days).forEach(d=>d.ex.forEach(x=>{ if(!m[x[0]]) m[x[0]]=x; }))); return m; })();
Object.values(LIB).forEach(arr=>arr.forEach(x=>{ if(!CATALOGO[x[0]]) CATALOGO[x[0]]=[x[0],'3 × 8–12',x[1],'60 s']; }));
const REEMPLAZOS={ // por molestia: opciones en orden; si ya están en la sesión se prueba la siguiente, y si ninguna sirve se quita el ejercicio
  rodilla:{'Sentadilla goblet':['Puente de glúteo','Peso muerto rumano'],'Zancadas':['Puente de glúteo a una pierna','Puente de glúteo'],'Prensa de piernas':['Peso muerto rumano','Puente de glúteo'],
    'Sentadilla búlgara':['Puente de glúteo','Puente de glúteo a una pierna'],'Zancada lateral':['Puente de glúteo','Equilibrio en un pie'],'Subida al cajón (step-up)':['Puente de glúteo','Puente de glúteo a una pierna'],
    'Sentadilla (goblet o con barra)':['Puente de glúteo','Peso muerto rumano'],'Prensa a una pierna':['Puente de glúteo a una pierna','Puente de glúteo'],'Nórdico de isquiotibiales':['Puente de glúteo a una pierna','Puente de glúteo'],
    'Saltos laterales con aterrizaje suave':['Equilibrio en un pie','Elevación de talones'],'Salto al cajón bajo':['Equilibrio en un pie','Elevación de talones'],'Saltos a una pierna adelante-atrás':['Equilibrio en un pie','Elevación de talones'],
    'Saltitos en el lugar':['Elevación de talones','Equilibrio en un pie'],'Sentadilla con peso corporal':['Puente de glúteo'],'Zancadas atrás':['Puente de glúteo'],'Escaladores':['Bicho muerto']},
  espalda:{'Peso muerto rumano':['Puente de glúteo','Perro de caza (bird-dog)'],'Remo con mancuerna':['Remo en máquina','Remo con banda'],'Sentadilla goblet':['Prensa de piernas','Puente de glúteo'],
    'Press de hombros sentado':['Rotación externa con banda'],'Sentadilla (goblet o con barra)':['Prensa de piernas','Puente de glúteo'],'Paseo del granjero':['Perro de caza (bird-dog)','Bicho muerto'],
    'Superman':['Perro de caza (bird-dog)'],'Remo con mochila':['Remo con banda'],'Salto al cajón bajo':['Equilibrio en un pie']},
  hombro:{'Press de pecho con mancuernas':['Flexiones inclinadas','Pallof press'],'Press de hombros sentado':['Rotación externa con banda','Pallof press'],'Jalón al pecho':['Remo en máquina','Remo con banda'],
    'Flexiones inclinadas':['Pallof press','Bicho muerto'],'Press de hombros':['Rotación externa con banda','Pallof press'],'Elevaciones en Y y T (banco inclinado)':['Rotación externa con banda','Pallof press'],
    'Flexiones de brazos':['Pallof press','Bicho muerto'],'Colgarse de una barra':['Paseo del granjero','Pallof press'],'Plancha con toque de hombros':['Bicho muerto','Plancha lateral'],
    'Flexiones con rodillas apoyadas':['Bicho muerto'],'Fondos en silla':['Puente de glúteo']},
  muneca:{'Flexiones inclinadas':['Press de pecho con mancuernas','Pallof press'],'Plancha':['Bicho muerto'],'Plancha lateral':['Bicho muerto','Pallof press'],
    'Extensión de muñeca lenta (excéntrica)':['Pallof press','Rotación externa con banda'],'Extensión de muñeca con mancuerna liviana':['Pallof press','Rotación externa con banda'],
    'Colgarse de una barra':['Pallof press','Bicho muerto'],'Paseo del granjero':['Perro de caza (bird-dog)','Bicho muerto'],'Flexiones de brazos':['Bicho muerto','Pallof press'],
    'Plancha con toque de hombros':['Bicho muerto'],'Flexiones con rodillas apoyadas':['Bicho muerto'],'Fondos en silla':['Puente de glúteo']}
};
const SIN_MAQ={'Prensa de piernas':['Sentadilla goblet','Zancadas'],'Jalón al pecho':['Remo con mancuerna','Remo con banda'],'Remo en máquina':['Remo con mancuerna','Remo con banda'],'Prensa a una pierna':['Sentadilla búlgara','Zancadas']};
S.adj={}; S.adjOpt={t:60,dolor:[],equipo:''}; S.adjRes=null;
const adjKey=()=>S.sport+'|'+S.mode+'|'+S.day;
function ajustarLocal(ex,o){
  let out=ex.map(x=>x.slice()), cambios=[];
  const swap=(map,motivo)=>{ const usados=new Set(out.map(x=>x[0])), res=[];
    for(const x of out){ const ops=map[x[0]]; if(!ops){ res.push(x); continue; }
      const r=ops.find(o=>CATALOGO[o]&&!usados.has(o));
      if(!r){ cambios.push('Se quitó '+x[0]+' ('+motivo+')'); continue; }
      usados.add(r); const c=CATALOGO[r], sets=(String(x[1]).match(/^(\d+)\s*×/)||[])[1], pres=sets?String(c[1]).replace(/^\d+(–\d+)?\s*×/,sets+' ×'):c[1];
      cambios.push(x[0]+' → '+r+' ('+motivo+')'); res.push([r,pres,c[2],x[3]&&x[3]!=='—'?x[3]:c[3]]); }
    out=res; };
  o.dolor.forEach(z=>swap(REEMPLAZOS[z]||{},'cuida tu '+({muneca:'muñeca y codo',espalda:'espalda baja'}[z]||z)));
  if(o.equipo==='sinmaq') swap(SIN_MAQ,'sin máquinas');
  if(o.t<60){ const n=o.t<=30?3:4; if(out.length>n){ cambios.push('Quedan '+n+' ejercicios para que alcances en '+o.t+' minutos'); out=out.slice(0,n); }
    if(o.t<=30){ out=out.map(x=>[x[0],x[1].replace(/^[34] ×/,'2 ×'),x[2],x[3]]); cambios.push('2 series por ejercicio'); } }
  return {ex:out,cambios};
}
function validarIA(ex){ return Array.isArray(ex)&&ex.length>=2&&ex.length<=6&&ex.every(x=>Array.isArray(x)&&CATALOGO[x[0]]&&/^[1-4] ×/.test(String(x[1]))); }
function openAdj(){
  if(!IA_LISTA){ toast('✨ Ajustar tu rutina con IA llega pronto a Newen Pro'); return; }
  if(!esPro()&&!(MODO_PREVIEW&&S.pro)){ conCuenta(()=>openPro(),'Ajustar tu rutina con IA es parte de Newen Pro. Primero crea tu cuenta.'); return; }
  const d=curDays()[S.day], o=S.adjOpt, chip=(k,v,l,on)=>'<button type="button" data-adj="'+k+':'+v+'" aria-pressed="'+on+'">'+l+'</button>';
  openSheet('<h3 class="sim-h" id="nwTecTitle">✨ Ajusta la rutina de hoy</h3><p class="sim-sub">'+d.n+' · '+d.t+'. Newen cambia solo ejercicios de su catálogo, basados en estudios.</p>'+
    '<p class="sh-lbl">¿Cuánto tiempo tienes?</p><div class="ttl-row">'+[30,45,60].map(t=>chip('t',t,t===60?'1 hora':t+' min',o.t===t)).join('')+'</div>'+
    '<p class="sh-lbl">¿Te molesta algo hoy?</p><div class="ttl-row">'+[['rodilla','Rodilla'],['espalda','Espalda baja'],['hombro','Hombro'],['muneca','Muñeca o codo']].map(([v,l])=>chip('dolor',v,l,o.dolor.includes(v))).join('')+'</div>'+
    '<p class="sh-lbl">¿Qué hay en tu gym hoy?</p><div class="ttl-row">'+chip('equipo','','De todo',o.equipo==='')+chip('equipo','sinmaq','Máquinas ocupadas',o.equipo==='sinmaq')+'</div>'+
    '<label class="field" style="display:block;margin-top:14px"><span>Cuéntale algo más <em>(opcional)</em></span><textarea id="adjTxt" rows="2" maxlength="200" placeholder="Ej. dormí poco, quiero algo más suave" style="width:100%;font:inherit;padding:10px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface-2);color:var(--ink)"></textarea></label>'+
    '<button type="button" class="btn btn-primary btn-block" style="margin-top:12px" id="adjGo">✨ Ajustar</button><p class="nw-note">'+Math.max(0,AJUSTES_DIA-(S.adjN||0))+' de '+AJUSTES_DIA+' ajustes disponibles hoy</p><div id="adjOut"></div>');
}
async function correrAdj(){
  if((S.adjN||0)>=AJUSTES_DIA){ toast('Ya usaste los '+AJUSTES_DIA+' ajustes de hoy'); return; }
  const d=curDays()[S.day], base=(P[S.sport].modes?P[S.sport].modes[S.mode]:P[S.sport].days)[S.day], txt=($('#adjTxt').value||'').trim(), out=$('#adjOut');
  out.innerHTML='<div class="nw-cam" style="height:110px;cursor:default;border-style:solid"><span class="nw-over"><span class="nw-spin"></span>Ajustando tu rutina…</span></div>';
  let res=ajustarLocal(adapt(S.sport,[base])[0].ex,S.adjOpt), fuente='reglas', iaErr='';
  if(txt){ try{ const ctl=new AbortController(), to=setTimeout(()=>ctl.abort(),25000);
      const r=await fetch(RUTINA_IA_URL,{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+await Auth.token()},body:JSON.stringify({dia:d.t,ejercicios:res.ex,texto:txt,opciones:S.adjOpt,catalogo:Object.values(CATALOGO).map(x=>x[0])})});
      clearTimeout(to); const j=await r.json().catch(()=>null); if(r.ok&&j&&validarIA(j.ejercicios)){ res={ex:j.ejercicios.map(x=>[x[0],x[1],CATALOGO[x[0]][2],x[3]||CATALOGO[x[0]][3]]),cambios:(j.cambios||[]).slice(0,6).map(String)}; fuente='ia'; } else iaErr=(j&&j.error)||('HTTP '+r.status); }catch(e){ iaErr=e&&e.name==='AbortError'?'sin respuesta':'sin conexión'; } }
  S.adjN=(S.adjN||0)+1; S.adjRes=res;
  out.innerHTML=(txt&&fuente!=='ia'?'<p class="nw-fb warn">No pudimos conectar con la IA'+(iaErr?' ('+esc(iaErr)+')':'')+': ajustamos con tus opciones de arriba.</p>':'')+
    '<p class="sh-lbl">'+(res.cambios.length?'Qué cambió':'Tu rutina ya calza con lo que elegiste')+'</p>'+(res.cambios.length?'<ul class="trend-list">'+res.cambios.map(c=>'<li>'+c+'</li>').join('')+'</ul>':'')+
    '<div style="margin-top:8px">'+res.ex.map(x=>'<div class="nw-food"><div class="t"><b>'+x[0]+'</b><small>'+x[2]+'</small></div><span class="k">'+x[1]+'</span></div>').join('')+'</div>'+
    '<button type="button" class="btn btn-primary btn-block" style="margin-top:12px" id="adjUse">Usar esta versión hoy</button>';
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-iaadj]')){ openAdj(); return; }
  const c=e.target.closest('[data-adj]'); if(c){ const [k,v]=c.dataset.adj.split(':'), o=S.adjOpt;
    if(k==='t') o.t=+v; else if(k==='equipo') o.equipo=v; else o.dolor=o.dolor.includes(v)?o.dolor.filter(x=>x!==v):o.dolor.concat(v);
    const txt=$('#adjTxt').value; openAdj(); $('#adjTxt').value=txt; return; }
  if(e.target.closest('#adjGo')){ correrAdj(); return; }
  if(e.target.closest('#adjUse')){ S.adj[adjKey()]={f:hoyISO(),ex:S.adjRes.ex}; closeTec(); renderDay(); toast('Listo: hoy usas la versión ajustada'); return; }
  if(e.target.closest('[data-adjoff]')){ delete S.adj[adjKey()]; renderDay(); return; }
});

const NUBE_KEY='newen.v3.nube';
const _curDays=curDays;
curDays=function(){ const ds=_curDays(), a=S.adj[adjKey()]; if(a&&a.f===hoyISO()&&ds[S.day]){ const c=ds.slice(); c[S.day]=Object.assign({},ds[S.day],{ex:a.ex,adj:true}); return c; } return ds; };
async function demoCuenta(){
  if(!MODO_PREVIEW||USAR_SUPABASE||!S.user||!(S.user.demo||S.user.fromDemo)) return;
  const a=Auth._accs(), em='diego@newen.cl';
  if(!a[em]){ a[em]={name:'Diego',usuario:'diego',hash:await Auth._hash('newen2026'),plan:'pro_beta',creada:hoyISO()}; Auth._saveAccs(a); }
  else if(!a[em].usuario){ a[em].usuario='diego'; Auth._saveAccs(a); }
  try{ if(!localStorage.getItem(LOCAL_SES)) localStorage.setItem(LOCAL_SES,JSON.stringify({email:em})); }catch(e){}
}
/* ---------- Amigos: solicitudes, ranking semanal y actividad ---------- */
const AM_KEY=()=>'newen.v3.amigos.'+(Auth.user?Auth.user.email:'');
const AM_DEMO={cami:'Camila',mati:'Matías',fer:'Fernanda',joaco:'Joaquín',vale:'Valentina',nico:'Nicolás',sofi:'Sofía',benja:'Benjamín',tomi:'Tomás'};
// Deportes de cada amigo (vista previa). Con cuentas reales vendrán del perfil público de cada uno.
const AM_DEP={cami:['gym','padel','running'],mati:['gym','running','futbol'],joaco:['gym','ciclismo','basquet'],vale:['gym','running','tenis'],fer:['gym','padel'],nico:['gym','futbol'],sofi:['gym','tenis'],benja:['gym','basquet'],tomi:['gym','ciclismo']};
const SP_NOM={gym:'gym',running:'running',ciclismo:'ciclismo',padel:'pádel',futbol:'fútbol',basquet:'básquet',tenis:'tenis'};
const amDeportes=u=>(Am.d&&Am.d.deportes&&Am.d.deportes[u])||AM_DEP[u]||null; // null = no sabemos
const amPractica=(u,sp)=>{ if(sp==='comida') return true; const l=amDeportes(u); return !sp||!l||l.includes(sp); };
const slug=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9_]/g,'').slice(0,20);
const hace=iso=>{ const m=Math.round((Date.now()-new Date(iso))/60000); return m<1?'recién':m<60?'hace '+m+' min':m<1440?'hace '+Math.round(m/60)+' h':'hace '+Math.round(m/1440)+' d'; };
const Am={
  d:null,
  // ---- datos locales (vista previa) ----
  _load(){ try{ this.d=JSON.parse(localStorage.getItem(AM_KEY())); }catch(e){ this.d=null; }
    const demo=Auth.user&&Auth.user.email.indexOf('diego@')===0&&MODO_PREVIEW; if(demo&&this.d&&this.d.v!==3) this.d=null;
    if(!this.d){ const ago=h=>new Date(Date.now()-h*3600e3).toISOString();
      this.d={usuario:Auth.user.usuario||normUser(Auth.user.name)||normUser(Auth.user.email.split('@')[0]),priv:{entrenos:true,records:true,kilos:false},
        v:3,amigos:demo?['cami','mati','joaco','vale']:[],recibidas:demo?['fer']:[],enviadas:demo?['nico']:[],
        feed:demo?[{id:'a5',u:'cami',t:'animo',x:'Ánimo para ti: “¡Vamos Diego, esta semana es nuestra!”',f:ago(1),r:[]},{id:'a6',u:'joaco',t:'record',x:'Nuevo récord en sentadilla goblet 💪',f:ago(6),r:['cami','yo']},{id:'a8',u:'joaco',t:'entreno',x:'Entrenó Día 3 · Cuerpo completo C',f:ago(9),r:['mati']},{id:'a9',u:'yo',t:'entreno',x:'Entrenó Día 2 · Cuerpo completo B',f:ago(26),r:['cami','joaco','vale']},{id:'a7',u:'vale',t:'desafio',x:'Aceptó tu desafío “Primero en 3 entrenos”',f:ago(30),r:[]},{id:'a10',u:'mati',t:'desafio',x:'Aceptó tu desafío “Primero en 30 km”',f:ago(70),r:[]},{id:'a12',u:'joaco',t:'desafio',x:'Le subió 7,5 kg a su récord en “Quién supera su PR en sentadilla”',f:ago(14),r:['yo']},{id:'a11',u:'yo',t:'desafio',x:'Ganaste el desafío “Reto del fin de semana” contra Matías 🏁',f:ago(190),r:['mati']},{id:'a1',u:'cami',t:'entreno',x:'Entrenó Día 2 · Cuerpo completo B',f:ago(3),r:['mati']},{id:'a2',u:'mati',t:'record',x:'Nuevo récord en press de pecho con mancuernas 💪',f:ago(20),r:[]},{id:'a3',u:'cami',t:'entreno',x:'Entrenó Día 1 · Cuerpo completo A',f:ago(50),r:[]},{id:'a4',u:'mati',t:'entreno',x:'Entrenó Día 1 · Cuerpo completo A',f:ago(70),r:['yo']}]:[],
        dias:demo?{yo:[1,3,5,8,9].map(diasAtras),cami:[0,1,2,4,6].map(diasAtras),mati:[1,3,5,10].map(diasAtras),joaco:[0,2,3,6].map(diasAtras),vale:[1,2].map(diasAtras)}:{},
        desafios:demo?[{id:'d3',k:'bike100',t:'Primeros 100 km',ic:'🚴',sp:'ciclismo',modo:'meta',meta:100,unit:'km',con:['joaco'],de:'joaco',ini:hoyISO(),fin:diasAtras(-6),estado:'recibido',prog:{}},
          {id:'d1',k:'semana',t:'Semana más constante',ic:'📅',sp:'gym',modo:'dias',con:['cami'],de:'cami',ini:diasAtras(4),fin:diasAtras(-2),estado:'activo',prog:{}},
          {id:'d5',k:'run30',t:'Primero en 30 km',ic:'🏃',sp:'running',modo:'meta',meta:30,unit:'km',con:['mati'],de:'yo',ini:diasAtras(3),fin:diasAtras(-3),estado:'activo',prog:{yo:12.5,mati:9}},
          {id:'d6',k:'prsq',t:'Quién supera su PR en sentadilla',ic:'🏋️',sp:'gym',modo:'max',unit:'kg',con:['joaco'],de:'joaco',ini:diasAtras(5),fin:diasAtras(-8),estado:'activo',prog:{yo:5,joaco:7.5}},
          {id:'d2',k:'meta3',t:'Primero en 3 entrenos',ic:'🏁',sp:'gym',modo:'metaDias',meta:3,con:['vale'],de:'yo',ini:diasAtras(2),fin:diasAtras(-4),estado:'activo',prog:{}},
          {id:'d7',k:'padwin',t:'Primero en ganar 5 partidos',ic:'🎾',sp:'padel',modo:'meta',meta:5,unit:'partidos',con:['cami'],de:'yo',ini:diasAtras(6),fin:diasAtras(-14),estado:'activo',prog:{yo:3,cami:2}},
          {id:'d4',k:'semana',t:'Semana más constante',ic:'📅',sp:'gym',modo:'dias',con:['mati'],de:'yo',ini:diasAtras(10),fin:diasAtras(8),estado:'activo',prog:{}},
          {id:'d9',k:'run5k',t:'Mejor tiempo en 5K',ic:'⏱️',sp:'running',modo:'min',unit:'min',con:['vale'],de:'vale',ini:diasAtras(20),fin:diasAtras(7),estado:'activo',prog:{yo:27.5,vale:29.75}}]:[]};
      this.d.feed.sort((a,b)=>a.f<b.f?1:-1); this._save(); }
    if(Auth.user.usuario&&this.d.usuario!==Auth.user.usuario){ this.d.usuario=Auth.user.usuario; this._save(); }
    return this.d; },
  _save(){ try{ localStorage.setItem(AM_KEY(),JSON.stringify(this.d)); }catch(e){} },
  nombre(u){ return u==='yo'?'Tú':limpioNom((this.d&&this.d.nombres&&this.d.nombres[u])||AM_DEMO[u]||('@'+limpioU(u))); },
  // ---- con Supabase: trae amigos, solicitudes y actividad del servidor ----
  async sync(){
    if(!SB||!Auth.user||this.syncing) return; this.syncing=true; const me=Auth.user.id, d=this._load();
    try{
      let {data:pub}=await SB.from('publico').select('usuario').eq('user_id',me).maybeSingle();
      if(!pub){ let u=d.usuario||'atleta', ok=false; if(errUser(u)) u='atleta'; for(let i=0;i<5&&!ok;i++){ const cand=i?u+Math.floor(Math.random()*900+100):u;
          const {error}=await SB.from('publico').insert({user_id:me,usuario:cand,nombre:limpioNom(Auth.user.name)}); if(!error){ d.usuario=cand; ok=true; } } }
      else d.usuario=limpioU(pub.usuario);
      const {data:am}=await SB.from('amistades').select('de,para,estado');
      const ids=[...new Set((am||[]).flatMap(x=>[x.de,x.para]).filter(x=>x!==me))];
      const {data:pp}=ids.length?await SB.from('publico').select('user_id,usuario,nombre').in('user_id',ids):{data:[]};
      const U={}; d.nombres={}; (pp||[]).forEach(x=>{ const u=limpioU(x.usuario); if(!u) return; U[x.user_id]=u; d.nombres[u]=limpioNom(x.nombre)||('@'+u); });
      d.amigos=(am||[]).filter(x=>x.estado==='aceptada').map(x=>U[x.de===me?x.para:x.de]).filter(Boolean);
      d.recibidas=(am||[]).filter(x=>x.estado==='pendiente'&&x.para===me).map(x=>U[x.de]).filter(Boolean);
      d.enviadas=(am||[]).filter(x=>x.estado==='pendiente'&&x.de===me).map(x=>U[x.para]).filter(Boolean);
      const {data:act}=await SB.from('actividad').select('id,user_id,tipo,texto,creada').order('creada',{ascending:false}).limit(60);
      const aids=(act||[]).map(a=>a.id), {data:rx}=aids.length?await SB.from('reacciones').select('actividad_id,user_id').in('actividad_id',aids):{data:[]};
      const who=id=>id===me?'yo':U[id];
      d.feed=(act||[]).filter(a=>who(a.user_id)).map(a=>({id:a.id,u:who(a.user_id),t:a.tipo,x:a.texto,f:a.creada,r:(rx||[]).filter(r=>r.actividad_id===a.id).map(r=>who(r.user_id)||'?')}));
      d.dias={}; d.feed.filter(a=>a.t==='entreno').forEach(a=>{ const day=diaLocal(a.f); (d.dias[a.u]=d.dias[a.u]||[]).includes(day)||d.dias[a.u].push(day); });
      this._save(); this.synced=Date.now();
    }catch(e){} this.synced=Date.now(); this.syncing=false; renderAmigos();
  },
  // ---- acciones (Supabase si está configurado; si no, local) ----
  async solicitar(u){
    u=normUser(u); const d=this.d;
    if(!u) throw 'Escribe el usuario de tu amigo, por ejemplo @cami.';
    if(u===d.usuario) throw 'Ese eres tú 🙂';
    if(d.amigos.includes(u)) throw 'Ya son amigos.';
    if(d.enviadas.includes(u)) throw 'Ya le enviaste una solicitud.';
    if(SB){ const {data}=await SB.from('publico').select('user_id').eq('usuario',u).maybeSingle(); if(!data) throw 'No encontramos a @'+u+'.';
      const {error}=await SB.from('amistades').insert({de:Auth.user.id,para:data.user_id}); if(error) throw 'No pudimos enviar la solicitud.'; }
    else if(!AM_DEMO[u]) throw 'No encontramos a @'+u+'. En la vista previa prueba con @joaco o @vale.';
    if(d.recibidas.includes(u)) return this.aceptar(u);
    d.enviadas.push(u); this._save();
    if(!SB) setTimeout(()=>{ if(this.d.enviadas.includes(u)){ this.d.enviadas=this.d.enviadas.filter(x=>x!==u); this.d.amigos.push(u); this.d.dias[u]=[diasAtras(1)]; this._save(); renderAmigos(); toast(this.nombre(u)+' aceptó tu solicitud 🎉'); } },4000);
  },
  async aceptar(u){ const d=this.d; d.recibidas=d.recibidas.filter(x=>x!==u); if(!d.amigos.includes(u)) d.amigos.push(u); d.dias[u]=d.dias[u]||[diasAtras(2)]; this._save();
    if(SB) await SB.rpc('aceptar_amistad',{usuario_de:u}); },
  async rechazar(u){ this.d.recibidas=this.d.recibidas.filter(x=>x!==u); this._save(); if(SB) await SB.rpc('borrar_amistad',{otro:u}); },
  async quitar(u){ const d=this.d; d.amigos=d.amigos.filter(x=>x!==u); d.feed=d.feed.filter(a=>a.u!==u); this._save(); if(SB) await SB.rpc('borrar_amistad',{otro:u}); },
  async publicar(t,x){ const d=this.d; if(!d) return; if(t==='entreno'&&!d.priv.entrenos) return; if(t==='record'&&!d.priv.records) return;
    if(t==='entreno'&&d.feed.some(a=>a.u==='yo'&&a.t==='entreno'&&diaLocal(a.f)===hoyISO())) return; // uno por día
    d.feed.unshift({id:'y'+Date.now(),u:'yo',t,x,f:new Date().toISOString(),r:[]}); d.feed=d.feed.slice(0,40);
    if(t==='entreno'){ d.dias.yo=d.dias.yo||[]; if(!d.dias.yo.includes(hoyISO())) d.dias.yo.push(hoyISO()); }
    this._save(); if(SB) await SB.from('actividad').insert({user_id:Auth.user.id,tipo:t,texto:x}); },
  dsModo(x){ return x.modo||(x.tipo==='meta'?'metaDias':'dias'); },
  dsVal(x,u){ const m=this.dsModo(x); if(m==='rango'){ const r=rkDe(u); return r.i<0?0:Math.round((r.i+1+r.p)*100)/100; } if(m==='dias'||m==='metaDias'){ const h=hoyISO(); return (this.d.dias[u]||[]).filter(f=>f>=x.ini&&f<=x.fin&&f<=h).length; } return +((x.prog||{})[u]||0); },
  dsCuenta(x,u){ return this.dsVal(x,u); },
  dsFin(x){ const m=this.dsModo(x); if(x.rapido||x.sb) return !!x.finTs&&(Date.now()>=x.finTs||((m==='meta'||m==='metaDias')&&x.meta&&['yo'].concat(x.con).some(u=>this.dsVal(x,u)>=x.meta))); return x.fin<hoyISO()||((m==='meta'||m==='metaDias')&&['yo'].concat(x.con).some(u=>this.dsVal(x,u)>=x.meta)); },
  async dsCrear(con,k){ const c=dsCat(k); con=[].concat(con).filter(Boolean); if(!c||!con.length) return;
    if(c.rapido&&dsBuscando()) dsSala(false);
    if(DsR.on()){ const errs=[]; for(const u of con){ try{ await DsR.crear(u,c); }catch(e){ errs.push(String(e)); } } await DsR.cargar(); if(errs.length) throw errs.join(' '); return; }
    con.forEach((u,i)=>{ const x={id:'d'+Date.now()+i,k:c.k,t:c.t,ic:c.ic,sp:c.sp,modo:c.modo,meta:c.meta||null,unit:c.unit||'',con:[u],de:'yo',ini:hoyISO(),fin:c.rapido?hoyISO():diasAtras(-(c.dias-1)),estado:'enviado',prog:{}}; if(c.rapido){ x.rapido=true; x.horas=c.horas||1; } this.d.desafios.unshift(x);
      setTimeout(()=>{ const y=this.d.desafios.find(z=>z.id===x.id); if(y&&y.estado==='enviado'){ y.estado='activo'; if(y.rapido) dsArrancar(y); this.d.feed.unshift({id:'f'+Date.now()+i,u,t:'desafio',x:'Aceptó tu desafío “'+y.t+'”',f:new Date().toISOString(),r:[]}); this._save(); renderAmigos(); toast(this.nombre(u)+' aceptó tu desafío 🔥'); } },3000+i*1500); });
    this._save(); },
  dsAnotar(id,v,parte){ const x=this.d.desafios.find(y=>y.id===id); if(!x||!(v>0)) return; const m=this.dsModo(x), p=x.prog=x.prog||{}, cur=+p.yo||0, r2=n=>Math.round(n*100)/100;
    if(m==='suma'||m==='meta') p.yo=r2(cur+v); else if(m==='max') p.yo=Math.max(cur,v); else if(m==='min') p.yo=cur?Math.min(cur,v):v;
    if(!SB&&Math.random()<.6){ const f=x.con[0], fv=+p[f]||0; // vista previa: el rival también avanza
      if(m==='suma'||m==='meta') p[f]=r2(fv+v*(.4+Math.random()*.7)); else if(m==='max') p[f]=Math.max(fv,Math.round(v*(.7+Math.random()*.5)*2)/2); else if(m==='min'){ const nv=r2(v*(.95+Math.random()*.12)); p[f]=fv?Math.min(fv,nv):nv; } }
    if(x.sb) DsR.anotar(x).catch(()=>{}); this.d.feed.unshift({id:'y'+Date.now(),u:'yo',t:'desafio',x:dsLog(x,v)+(parte&&RK_PARTE[parte]?' de '+RK_PARTE[parte][0].toLowerCase():'')+' en “'+x.t+'”',f:new Date().toISOString(),r:[]}); this._save(); },
  dsResp(id,ok){ const x=this.d.desafios.find(y=>y.id===id); if(!x) return; if(x.sb){ return DsR.responder(x,ok); } if(ok){ x.estado='activo'; x.ini=hoyISO(); if(x.rapido) dsArrancar(x); } else this.d.desafios=this.d.desafios.filter(y=>y.id!==id); this._save(); },
  animo(u,m){ this.d.feed.unshift({id:'y'+Date.now()+u,u:'yo',t:'animo',x:'Ánimo para '+this.nombre(u)+': “'+m+'”',f:new Date().toISOString(),r:[]}); this._save(); },
  async fuerza(id){ const a=this.d.feed.find(x=>x.id===id); if(!a) return; a.r=a.r.includes('yo')?a.r.filter(x=>x!=='yo'):a.r.concat('yo'); this._save();
    if(SB) await SB.rpc('dar_fuerza',{act_id:id}); }
};
const AN_MSG=['¡Vamos que se puede! 💪','Hoy toca, no te lo saltes 🔥','Me motiva tu constancia 👏','¡Esta semana es tuya! ⚡'];
const amAv=u=>{ const c=['#A3E635','#38BDF8','#F472B6','#FBBF24','#A78BFA','#34D399'][[...String(u)].reduce((a,ch)=>a+ch.charCodeAt(0),0)%6], n=Am.nombre(u).replace('@','');
  return '<span class="am-av" style="background:'+c+'" aria-hidden="true">'+(u==='yo'?'Tú':n.charAt(0).toUpperCase())+'</span>'; };
const DS_SP={gym:'🏋️ Gym',running:'🏃 Running',ciclismo:'🚴 Ciclismo',padel:'🎾 Pádel',futbol:'⚽ Fútbol',basquet:'🏀 Básquet',tenis:'🎾 Tenis',comida:'🥗 Comida'};
const DS_CAT={
  gym:[{k:'rangos',ic:'⚔️',t:'Rangos por músculo',d:'Gana quien termine con el rango general más alto',modo:'rango',dias:14},{k:'semana',ic:'📅',t:'Semana más constante',modo:'dias',dias:7},{k:'meta3',ic:'🏁',t:'Primero en 3 entrenos',modo:'metaDias',meta:3,dias:7},{k:'meta5',ic:'🏁',t:'Primero en 5 entrenos',modo:'metaDias',meta:5,dias:10},
    {k:'prsq',ic:'🏋️',t:'Quién supera su PR en sentadilla',d:'Gana quien más kg le sume a su récord',modo:'max',unit:'kg',dias:14},{k:'prbp',ic:'💪',t:'Quién supera su PR en press de banca',d:'Gana quien más kg le sume a su récord',modo:'max',unit:'kg',dias:14},{k:'prdl',ic:'🔩',t:'Quién supera su PR en peso muerto',d:'Gana quien más kg le sume a su récord',modo:'max',unit:'kg',dias:14},{k:'series',ic:'📊',t:'Más series en la semana',modo:'suma',unit:'series',dias:7}],
  running:[{k:'run30',ic:'🏃',t:'Primero en 30 km',modo:'meta',meta:30,unit:'km',dias:7},{k:'runsem',ic:'📈',t:'Más km en la semana',modo:'suma',unit:'km',dias:7},{k:'run5k',ic:'⏱️',t:'Mejor tiempo en 5K',modo:'min',unit:'min',dias:14},{k:'run10k',ic:'⏱️',t:'Mejor tiempo en 10K',modo:'min',unit:'min',dias:21}],
  ciclismo:[{k:'bike100',ic:'🚴',t:'Primeros 100 km',modo:'meta',meta:100,unit:'km',dias:7},{k:'bikesem',ic:'📈',t:'Más km en la semana',modo:'suma',unit:'km',dias:7},{k:'bikedes',ic:'⛰️',t:'Más desnivel acumulado',modo:'suma',unit:'m',dias:14}],
  padel:[{k:'padwin',ic:'🎾',t:'Primero en ganar 5 partidos',modo:'meta',meta:5,unit:'partidos',dias:21},{k:'padjug',ic:'📅',t:'Más partidos jugados',modo:'suma',unit:'partidos',dias:14},{k:'padban',ic:'🎯',t:'Más bandejas seguidas sin fallar',d:'Tu mejor serie',modo:'max',unit:'bandejas',dias:7}],
  futbol:[{k:'goles',ic:'⚽',t:'Más goles en 2 semanas',modo:'suma',unit:'goles',dias:14},{k:'futjug',ic:'🥅',t:'Más partidos jugados',modo:'suma',unit:'partidos',dias:14},{k:'domin',ic:'🦶',t:'Más dominadas seguidas',d:'Tu mejor marca de toques sin que caiga',modo:'max',unit:'toques',dias:7}],
  basquet:[{k:'triples',ic:'🏀',t:'Más triples de 20 tiros',d:'Tu mejor serie de 20 tiros',modo:'max',unit:'triples',dias:7},{k:'libres',ic:'🎯',t:'Primero en 50 tiros libres encestados',modo:'meta',meta:50,unit:'tiros',dias:7}],
  comida:[{k:'comprot',ic:'🍗',t:'Más días llegando a tu proteína',d:'Mira tus días con ✓ en tu Diario',modo:'suma',unit:'días',dias:7},{k:'comagua',ic:'💧',t:'Primero en 7 días con tu meta de agua',modo:'meta',meta:7,unit:'días',dias:10},{k:'comreg',ic:'📒',t:'Más días registrando 3 comidas o más',modo:'suma',unit:'días',dias:7},{k:'comverd',ic:'🥦',t:'Más días con verduras en almuerzo y cena',modo:'suma',unit:'días',dias:7}],
  tenis:[{k:'tenwin',ic:'🎾',t:'Primero en ganar 3 partidos',modo:'meta',meta:3,unit:'partidos',dias:21},{k:'aces',ic:'💥',t:'Más aces en un partido',d:'Tu mejor partido',modo:'max',unit:'aces',dias:14},{k:'peloteo',ic:'🔁',t:'Peloteo más largo',d:'Golpes seguidos sin fallar',modo:'max',unit:'golpes',dias:7}]
};
/* Desafíos rápidos: duran 1 hora desde que el rival acepta y son de un solo deporte */
const DS_RAP={
  gym:[{k:'qflex',ic:'💪',t:'Más flexiones en 1 hora',modo:'suma',unit:'flexiones'},{k:'qsent',ic:'🦵',t:'Más sentadillas en 1 hora',d:'Sin peso, bien hechas',modo:'suma',unit:'sentadillas'},{k:'qplan',ic:'🧱',t:'Plancha más larga',d:'Tu mejor marca en la hora',modo:'max',unit:'seg'},{k:'qseries',ic:'📊',t:'Más series en 1 hora',modo:'suma',unit:'series'}],
  running:[{k:'qrunkm',ic:'🏃',t:'Más km en 1 hora',modo:'suma',unit:'km'},{k:'qrun1k',ic:'⏱️',t:'Mejor tiempo en 1K',modo:'min',unit:'min'},{k:'qrun3k',ic:'⏱️',t:'Mejor tiempo en 3K',modo:'min',unit:'min'}],
  ciclismo:[{k:'qbikekm',ic:'🚴',t:'Más km en 1 hora',modo:'suma',unit:'km'},{k:'qbikedes',ic:'⛰️',t:'Más desnivel en 1 hora',modo:'suma',unit:'m'}],
  padel:[{k:'qpadban',ic:'🎯',t:'Más bandejas seguidas',d:'Tu mejor serie en la hora',modo:'max',unit:'bandejas'},{k:'qpadvol',ic:'🔁',t:'Más voleas seguidas sin fallar',d:'Tu mejor serie en la hora',modo:'max',unit:'voleas'}],
  futbol:[{k:'qdomin',ic:'🦶',t:'Más dominadas seguidas',d:'Tu mejor marca en la hora',modo:'max',unit:'toques'},{k:'qgoles',ic:'⚽',t:'Más goles de 20 tiros al arco',d:'Tu mejor ronda de 20',modo:'max',unit:'goles'}],
  basquet:[{k:'qtriples',ic:'🏀',t:'Más triples de 20 tiros',d:'Tu mejor ronda de 20',modo:'max',unit:'triples'},{k:'qlibres',ic:'🎯',t:'Más libres de 30 tiros',d:'Tu mejor ronda de 30',modo:'max',unit:'tiros'}],
  tenis:[{k:'qpelo',ic:'🔁',t:'Peloteo más largo',d:'Golpes seguidos sin fallar',modo:'max',unit:'golpes'},{k:'qsaque',ic:'💥',t:'Más saques adentro de 20',d:'Tu mejor ronda de 20',modo:'max',unit:'saques'}]
};
Object.values(DS_RAP).forEach(a=>a.forEach(c=>{ c.rapido=true; c.horas=1; }));
const DS_ALL=Object.entries(DS_CAT).concat(Object.entries(DS_RAP)).flatMap(([sp,arr])=>arr.map(c=>Object.assign({sp},c)));
/* Desafío rápido del día: el mismo para todos ese día (según la fecha); "Buscar otro" pasa al siguiente */
/* Topes realistas por reto [mínimo, máximo] (los mismos que supabase/desafios-reales.sql). En carreras por tiempo el mínimo es el récord posible */
const DS_TOPE={qflex:[0,3000],qsent:[0,3000],qplan:[0,1800],qseries:[0,80],qrunkm:[0,25],qrun1k:[2,30],qrun3k:[7,60],qbikekm:[0,70],qbikedes:[0,2500],qpadban:[0,300],qpadvol:[0,500],qdomin:[0,3000],qgoles:[0,20],qtriples:[0,20],qlibres:[0,30],qpelo:[0,1500],qsaque:[0,20],
  prsq:[0,60],prbp:[0,40],prdl:[0,60],series:[0,300],run30:[0,300],runsem:[0,300],run5k:[12.5,90],run10k:[26,180],bike100:[0,1500],bikesem:[0,1500],bikedes:[0,30000],padwin:[0,60],padjug:[0,60],padban:[0,300],goles:[0,200],futjug:[0,60],domin:[0,3000],triples:[0,20],libres:[0,2000],tenwin:[0,60],aces:[0,40],peloteo:[0,1500]};
/* ¿El nuevo total/marca es creíble? Devuelve el texto de error o '' */
function dsTopeErr(x,v){ const t=DS_TOPE[x.k]; if(!t) return ''; const m=Am.dsModo(x), cur=+((x.prog||{}).yo)||0;
  const tot=m==='suma'||m==='meta'?cur+v:m==='max'?Math.max(cur,v):v;
  if(m==='min'&&v<t[0]) return 'Ese tiempo es más rápido que el récord mundial. Revisa que esté bien escrito.';
  if(tot>t[1]) return 'Ese número no parece real (el máximo para este reto es '+dsNum(t[1])+(x.unit&&x.unit!=='min'?' '+x.unit:'')+').';
  return ''; }
const dsDelDia=(sp,salto)=>{ const a=DS_RAP[sp]; if(!a) return null; const h=[...(hoyISO()+sp)].reduce((n,ch)=>(n*31+ch.charCodeAt(0))%9973,7); return a[(h+(salto||0))%a.length]; };
const dsCat=k=>DS_ALL.find(c=>c.k===k);
const dsNum=n=>String(Math.round(n*10)/10).replace('.',',');
const dsMmss=n=>{ const s=Math.round(n*60); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
/* Tiempo con milésimas si las tiene: 3:42 o 3:42.15 */
const dsTiempo=n=>{ const ms=Math.round(n*60000), m=Math.floor(ms/60000), s=Math.floor(ms%60000/1000), f=ms%1000;
  return m+':'+String(s).padStart(2,'0')+(f?'.'+String(f).padStart(3,'0').replace(/0+$/,''):''); };
/* Escribes solo números: los 2 primeros son minutos, se pone ":" solo, luego los segundos y, si sigues, los milisegundos */
const fmtTiempo=(d,borrando)=>{ d=d.replace(/\D/g,'').slice(0,7); let o=d.slice(0,2);
  if(d.length>2||(d.length===2&&!borrando)) o+=':'+d.slice(2,4);
  if(d.length>4||(d.length===4&&!borrando)) o+='.'+d.slice(4,7);
  return o; };
document.addEventListener('input',e=>{ const el=e.target; if(!el.matches||!el.matches('[data-tiempo]')) return;
  el.value=fmtTiempo(el.value,/^delete/.test(e.inputType||'')); });
const leerTiempo=raw=>{ const m=String(raw).trim().match(/^(\d{1,2}):(\d{1,2})(?:[.,](\d{0,3}))?$/); if(!m) return NaN;
  if(+m[2]>59) return -1; return +m[1]+(+m[2]+(m[3]?parseFloat('0.'+m[3]):0))/60; };
const dsDescC=c=>{ if(c.d) return c.d; const m=c.modo||(c.tipo==='meta'?'metaDias':'dias');
  return m==='dias'?'Gana quien entrene más días':m==='metaDias'?'El primero en llegar a '+c.meta+' entrenos':m==='meta'?'El primero en llegar a '+c.meta+' '+c.unit:m==='suma'?'Gana quien sume más '+c.unit:m==='min'?'Gana el tiempo más bajo':'Gana la mejor marca'; };
const dsDesc=x=>{ const c=dsCat(x.k); return dsDescC(Object.assign({},x,{d:c&&c.d})); };
const dsIc=x=>x.ic||(Am.dsModo(x)==='metaDias'?'🏁':'📅');
const dsFmt=(x,n,short)=>{ const m=Am.dsModo(x);
  if(m==='rango') return n?RK[Math.min(8,Math.floor(n)-1)][0]:'Sin rango';
  if(m==='min') return n?dsTiempo(n):'—'; if(m==='dias') return n+(short?'':n===1?' día':' días'); if(m==='metaDias') return n+'/'+x.meta;
  if(m==='meta') return dsNum(n)+'/'+x.meta+(short?'':' '+x.unit); return (m==='max'&&x.unit==='kg'?'+':'')+dsNum(n)+(short&&x.unit.length>3?'':' '+x.unit); };
const dsLog=(x,v)=>{ const m=Am.dsModo(x); return m==='min'?'Marcó '+dsTiempo(v):m==='max'?(x.unit==='kg'?'Le subió '+dsNum(v)+' kg a su récord':'Marcó '+dsNum(v)+' '+x.unit):'Sumó '+dsNum(v)+' '+x.unit; };
const dsCmp=(x,a,b)=>{ if(Am.dsModo(x)==='min'){ if(!a&&!b) return 0; if(!a) return -1; if(!b) return 1; return a<b?1:a>b?-1:0; } return a>b?1:a<b?-1:0; };
const dsLider=x=>dsCmp(x,Am.dsVal(x,'yo'),Am.dsVal(x,x.con[0]));
const dsShare=(x,a,b)=>{ if(Am.dsModo(x)==='min'){ if(a&&b) return b/(a+b); return a?1:b?0:.5; } return a+b?a/(a+b):.5; };
const dsRank=x=>['yo'].concat(x.con).map(u=>({u,n:Am.dsVal(x,u)})).sort((p,q)=>-dsCmp(x,p.n,q.n));
/* Desafíos rápidos reales (supabase/desafios-rapidos.sql): llegan al rival, sea o no tu amigo */
const DsR={ ch:null, cargando:null,
  on(){ if(!SB||!Auth.user) return false; if(!Am.d) try{ Am._load(); }catch(e){} return !!Am.d; },
  async crear(u,c){ const {data,error}=await SB.rpc('ds_crear',{para_usuario:u,k:c.k,t:c.t,ic:c.ic,sp:c.sp,modo:c.modo,unit:c.unit||'',meta:c.meta||null,horas:c.rapido?1:c.dias*24});
    if(error){ const m=error.message||''; throw /no-busca/.test(m)?Am.nombre(u)+' ya no está buscando desafío. Prueba con otro.':/solo-amigos/.test(m)?'Los desafíos de varios días son solo entre amigos.':/muchos/.test(m)?'Enviaste muchos desafíos en la última hora. Espera un poco.':/ya-enviado/.test(m)?'Ya le mandaste ese desafío a '+Am.nombre(u)+'.':/no-existe/.test(m)?'No encontramos a @'+u+'.':'No pudimos enviar el desafío a '+Am.nombre(u)+'.'; }
    dsAviso(data); },
  async responder(x,ok){ await SB.rpc('ds_rapido_responder',{did:x.sb,ok}); if(ok) dsAviso(x.sb); await this.cargar(); },
  async anotar(x){ const {error}=await SB.rpc('ds_rapido_anotar',{did:x.sb,valor:+((x.prog||{}).yo)||0}); if(error) toast('No pudimos guardar tu marca en el desafío'); },
  /* Trae los de las últimas 24 h y los mezcla con tus desafíos */
  cargar(){ if(!this.on()) return Promise.resolve(); if(this.cargando) return this.cargando;
    this.cargando=(async()=>{ try{ const {data,error}=await SB.rpc('ds_mios'); if(error||!data) return; const d=Am.d; d.nombres=d.nombres||{};
      const viejos=Object.fromEntries(d.desafios.filter(x=>x.sb).map(x=>[x.sb,x])), ahora=Date.now(), nuevos=[];
      data.forEach(r=>{ const u=limpioU(r.otro_usuario||''); if(!u) return; if(r.otro_nombre) d.nombres[u]=limpioNom(r.otro_nombre);
        if(r.estado==='rechazado'){ if(r.soy_de&&viejos[r.id]&&viejos[r.id].estado==='enviado') toast(Am.nombre(u)+' no aceptó el desafío'); return; }
        const h=+r.horas||1, rap=h===1;
        if(r.estado==='pendiente'&&ahora-new Date(r.creado)>(rap?36e5:2*864e5)) return; // la invitación venció
        const v=viejos[r.id]||{}, x={id:'r'+r.id,sb:r.id,k:r.k,t:r.t,ic:r.ic,sp:r.sp,modo:r.modo,meta:r.meta!=null?+r.meta:null,unit:r.unit||'',rapido:rap,horas:h,con:[u],de:r.soy_de?'yo':u,
          estado:r.estado==='activo'?'activo':r.soy_de?'enviado':'recibido',ini:hoyISO(),fin:hoyISO(),prog:{yo:+r.mio||0,[u]:+r.suyo||0},avisado:v.avisado};
        if(r.ini){ x.iniTs=new Date(r.ini).getTime(); x.finTs=new Date(r.fin).getTime(); x.ini=diaLocal(r.ini); x.fin=diaLocal(new Date(x.finTs-1).toISOString()); }
        if(v.estado==='enviado'&&x.estado==='activo') toast(Am.nombre(u)+' aceptó tu desafío'+(rap?' rápido ⚡ ¡Corre la hora!':' 🔥'));
        if(!viejos[r.id]&&x.estado==='recibido') toast((rap?'⚡ ':'⚔️ ')+Am.nombre(u)+' te desafía: «'+x.t+'»');
        nuevos.push(x); });
      d.desafios=nuevos; this.ok=true; dsPremiar(); Am._save(); }catch(e){} finally{ this.cargando=null; } })();
    return this.cargando; },
  init(){ if(!this.on()||this.ch) return; this.cargar().then(()=>renderAmigos());
    try{ this.ch=SB.channel('ds-rapidos').on('postgres_changes',{event:'*',schema:'public',table:'desafios_rapidos'},()=>this.cargar().then(()=>renderAmigos())).subscribe(); }catch(e){} } };
/* Aviso al celular del rival (Netlify lo manda solo una vez por paso) */
async function dsAviso(id){ if(!id||!SB||!Auth.user) return; try{ await fetch('/api/ds-aviso',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await Auth.token()},body:JSON.stringify({id})}); }catch(e){} }
/* La hora corre desde que el rival acepta */
/* XP por desafío terminado: ganar 50, empatar 25, jugar y perder 15 (hay que haber anotado o entrenado algo) */
const DS_XP={gana:50,empate:25,juega:15};
function dsPremiar(){ if(!Am.d||!S.nv) return; S.nv.ds=S.nv.ds||{}; let n=0, msg='';
  Am.d.desafios.forEach(x=>{ if(!x.sb||x.estado!=='activo'||S.nv.ds[x.sb]||!Am.dsFin(x)) return;
    const a=Am.dsVal(x,'yo'), b=Am.dsVal(x,x.con[0]), l=dsCmp(x,a,b), jugo=a>0;
    const xp=!jugo?0:l>0?DS_XP.gana:l===0?DS_XP.empate:DS_XP.juega;
    S.nv.ds[x.sb]={f:hoyISO(),xp}; n++;
    if(l>0&&jugo){ msg='🏆 ¡Ganaste «'+x.t+'» a '+Am.nombre(x.con[0])+'! +'+xp+' XP'; Am.publicar('desafio','Ganó el desafío «'+x.t+'» contra @'+x.con[0]+' 🏆').catch(()=>{}); }
    else if(xp&&!msg) msg='🏁 Terminó «'+x.t+'» · +'+xp+' XP por jugar'; });
  if(n){ nvSave(); if(msg) toast(msg); try{ renderNivel(); }catch(e){} } }
const dsXP=(desde)=>Object.values((S.nv&&S.nv.ds)||{}).reduce((a,o)=>a+(!desde||o.f>=desde?(+o.xp||0):0),0);
function dsArrancar(x){ const t=Date.now(); x.iniTs=t; x.finTs=t+(x.horas||1)*36e5; x.fin=diaLocal(new Date(x.finTs).toISOString()); }
const dsQueda=x=>{ const ms=(x.finTs||0)-Date.now(); if(ms<=0) return 'terminó'; const m=Math.ceil(ms/6e4); return m>=60?'queda 1 hora':m===1?'queda 1 min':'quedan '+m+' min'; };
const dsDlX=x=>x.rapido?(x.finTs?'⚡ '+dsQueda(x):'⚡ 1 hora al aceptar'):x.sb&&!x.finTs?'empieza al aceptar':dsDl(x.fin);
const dsDl=f=>{ const n=Math.round((new Date(f)-new Date(hoyISO()))/864e5); return n<=0?'termina hoy':n===1?'queda 1 día':'quedan '+n+' días'; };
function dsCard(d){
  const pend=d.desafios.filter(x=>x.estado==='recibido'), env=d.desafios.filter(x=>x.estado==='enviado'),
    act=d.desafios.filter(x=>x.estado==='activo'&&!Am.dsFin(x)), fin=d.desafios.filter(x=>x.estado==='activo'&&Am.dsFin(x)), apagado=d.priv.desafios===false;
  const tile=x=>{ const f=x.con[0], a=Am.dsVal(x,'yo'), b=Am.dsVal(x,f), l=dsCmp(x,a,b);
    return '<button type="button" class="am-ds" data-dsver="'+x.id+'"><span class="am-ds-ic" aria-hidden="true">'+dsIc(x)+'</span><span class="t"><span class="am-ds-top"><b>'+x.t+'</b><span class="am-st'+(l>0?' w':l<0?' l':'')+'">'+(l>0?'Vas ganando':l<0?'Vas perdiendo':'Empate')+'</span></span><small>vs '+Am.nombre(f)+' · '+dsDlX(x)+'</small>'+
      '<span class="am-vs">'+amAv('yo')+'<b>'+dsFmt(x,a,1)+'</b><span class="am-split" aria-hidden="true"><i style="width:'+Math.round(dsShare(x,a,b)*100)+'%"></i></span><b>'+dsFmt(x,b,1)+'</b>'+amAv(f)+'</span></span></button>'; };
  return '<div class="rw-card"><div class="am-hd"><h3>Desafíos <small>'+act.length+'</small></h3>'+'<span style="display:flex;gap:6px;flex:none"><button type="button" class="am-chip" style="padding:6px 10px" data-dsquick>⚡ Rápido</button>'+(d.amigos.length?'<button type="button" class="am-chip" style="padding:6px 10px" data-dsnew>+ Desafiar</button>':'')+'</span></div>'+
    (!apagado?pend.map(x=>'<div class="am-inv">'+amAv(x.de)+'<div class="t"><b>'+Am.nombre(x.de)+' te desafía</b><small>'+dsIc(x)+' '+x.t+' · '+dsDesc(x)+(x.rapido?' · ⚡ 1 hora':'')+'</small></div><div class="am-inv-b"><button type="button" class="btn btn-primary" style="min-height:38px;padding:6px 14px;font-size:.85rem" data-dsacc="'+x.id+'">Aceptar</button><button type="button" class="reset" style="margin:0" data-dsrej="'+x.id+'">Rechazar</button></div></div>').join(''):(pend.length?'<p class="sum-note">Tienes apagada la recepción de desafíos.</p>':''))+
    act.map(tile).join('')+
    env.map(x=>'<p class="sum-note" style="margin:10px 4px 0">⏳ Esperando a '+Am.nombre(x.con[0])+' · '+x.t+'</p>').join('')+
    (!act.length&&!pend.length&&!env.length?'<p style="margin:8px 0 0;font-size:.88rem;opacity:.75">'+(d.amigos.length?'No tienes desafíos activos. ¡Desafía a un amigo o prueba un ⚡ desafío rápido!':'Prueba un ⚡ desafío rápido con alguien de Newen, o agrega amigos para desafiarlos.')+'</p>':'')+
    (fin.length?'<details class="am-done"><summary>Terminados ('+fin.length+')</summary>'+fin.map(x=>{ const f=x.con[0], a=Am.dsVal(x,'yo'), b=Am.dsVal(x,f), l=dsCmp(x,a,b);
      return '<div class="nw-food"><span aria-hidden="true" style="font-size:1.2rem">'+(l>0?'🏆':'🏁')+'</span><div class="t"><b>'+x.t+'</b><small>vs '+Am.nombre(f)+' · '+(l>0?'¡Ganaste! ':l<0?'Ganó '+Am.nombre(f)+' · ':'Empate · ')+dsFmt(x,a)+' vs '+dsFmt(x,b)+'</small></div></div>'; }).join('')+'</details>':'')+'</div>';
}
function amLista(name,multi,pre,sp){ const d=Am.d;
  if(!d.amigos.length) return '<p class="sum-note">Todavía no tienes amigos agregados.</p>';
  const enl=name==='dsCon'&&S.dsRapido, on=u=>enl&&amOnline(u).on?1:0, orden=d.amigos.slice().sort((a,b)=>(amPractica(b,sp)-amPractica(a,sp))||(on(b)-on(a))), nadie=sp&&!d.amigos.some(u=>amPractica(u,sp));
  return (nadie?'<p class="sum-note">Ninguno de tus amigos está en el deporte de '+SP_NOM[sp]+' todavía.</p>':'')+
    (d.amigos.length>4?'<input type="search" class="am-search" data-amfilter placeholder="Buscar amigo" aria-label="Buscar amigo">':'')+
    '<div class="am-list">'+orden.map(u=>{ const ok=amPractica(u,sp);
      return '<label class="am-pick'+(ok?'':' am-off')+'" data-amname="'+(Am.nombre(u)+' '+u).toLowerCase()+'">'+amAv(u)+'<span class="t"><b>'+Am.nombre(u)+'</b><small>'+(on(u)?'🟢 '+(amOnline(u).txt||'en línea')+' · ':'')+(ok?'@'+u+(name==='dsCon'&&amDeportes(u)?' · '+amDeportes(u).map(x=>SP_NOM[x]).join(', '):''):'⚠️ '+Am.nombre(u)+' no está en el deporte de '+SP_NOM[sp])+'</small></span><input type="'+(multi?'checkbox':'radio')+'" name="'+name+'" value="'+u+'"'+(ok&&pre&&pre.includes(u)?' checked':'')+(ok?'':' disabled')+'></label>'; }).join('')+'</div>'; }
const amSel=name=>$$('#nwTecBody input[name="'+name+'"]:checked').map(i=>i.value);
/* En modo rápido se muestra el desafío del día del deporte elegido, con "Buscar otro" */
const dsRapList=sp=>{ const c=dsDelDia(sp,S.dsSalto||0); if(!c) return DS_CAT_VACIO;
  return '<label class="am-pick ds-dia"><span class="am-ds-ic" aria-hidden="true">'+c.ic+'</span><span class="t"><b>'+c.t+'</b><small>'+(S.dsSalto?'Otro desafío rápido':'⚡ Desafío del día')+' · '+dsDescC(c)+' · 1 hora</small></span><input type="radio" name="dsTipo" value="'+c.k+'" checked></label>'+
    (DS_RAP[sp].length>1?'<button type="button" class="am-chip" style="margin-top:8px" data-dsotro>🎲 Buscar otro</button>':'')+
    '<p class="sum-note" style="margin-top:8px">La hora empieza a correr cuando tu amigo acepta. Gana quien tenga la mejor marca al terminar.</p>'; };
/* Modo rápido: buscar un amigo que esté en línea ahora (y tenga el deporte elegido) */
const DS_SALA_MS=10*6e4; // se queda buscando rival 10 minutos
const dsBuscando=()=>!!S.dsBusca&&Date.now()-S.dsBusca<DS_SALA_MS;
/* Entrar o salir de la sala de búsqueda de Newen (se avisa por presencia y en la base, para que solo te reten si buscas) */
function dsSala(on){ S.dsBusca=on?Date.now():0; EnLinea.retrack();
  if(SB&&Auth.user) SB.from('publico').update({busca_rapido:on?new Date().toISOString():null}).eq('user_id',Auth.user.id).then(()=>{}); }
const DS_GENTE_DEMO=[{u:'sofi.runs',n:'Sofía',dep:['running','gym']},{u:'tomas_pdl',n:'Tomás',dep:['padel','tenis']},{u:'fer.fit',n:'Fernanda',dep:['gym','futbol']},{u:'nacho23',n:'Ignacio',dep:['basquet','gym','running']},{u:'cata.bike',n:'Catalina',dep:['ciclismo','running']}].map(g=>Object.assign(g,{busca:1}));
/* Usuarios de Newen conectados ahora que no son tus amigos y aceptan desafíos rápidos */
function dsGente(){ const d=Am.d, yo=d.usuario; d.nombres=d.nombres||{}; d.deportes=d.deportes||{};
  const l=(SB?EnLinea.gente:DS_GENTE_DEMO).filter(g=>g.u&&g.u!==yo&&g.busca&&(!SB||Date.now()-g.busca<DS_SALA_MS)&&!d.amigos.includes(g.u));
  const vistos={}; return l.filter(g=>!vistos[g.u]&&(vistos[g.u]=1)).map(g=>{ if(g.n) d.nombres[g.u]=g.n; if(g.dep) d.deportes[g.u]=g.dep; return g.u; }); }
function dsGenteHtml(sel,sp){ if(!S.dsRapido||!dsBuscando()) return ''; const g=dsGente();
  const top='<div class="am-inv" style="margin-top:12px"><span aria-hidden="true" style="font-size:1.3rem">🌎</span><div class="t"><b>Buscando rival en Newen…</b><small>Te pueden retar quienes también están buscando. Quedan '+Math.max(1,Math.ceil((DS_SALA_MS-(Date.now()-S.dsBusca))/6e4))+' min.</small></div><button type="button" class="reset" style="margin:0" data-dssalir>Dejar de buscar</button></div>';
  if(!g.length) return top+'<p class="sum-note">Por ahora nadie más está buscando. Espera un poco o reta a un amigo.</p>';
  const orden=g.slice().sort((a,b)=>amPractica(b,sp)-amPractica(a,sp)).slice(0,12);
  return top+'<p class="rw-label">También buscando en Newen <small>('+g.length+')</small></p><div class="am-list">'+orden.map(u=>{ const ok=amPractica(u,sp);
    return '<label class="am-pick'+(ok?'':' am-off')+'">'+amAv(u)+'<span class="t"><b>'+Am.nombre(u)+'</b><small>🌎 buscando · @'+u+(amDeportes(u)?' · '+amDeportes(u).map(x=>SP_NOM[x]).join(', '):'')+'</small></span><input type="checkbox" name="dsCon" value="'+u+'"'+(ok&&sel&&sel.includes(u)?' checked':'')+(ok?'':' disabled')+'></label>'; }).join('')+'</div>'; }
const dsBuscarBtn=()=>{ if(!S.dsRapido) return ''; const n=Am.d.amigos.filter(u=>amOnline(u).on).length;
  return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px"><button type="button" class="btn btn-ghost" style="min-height:56px;padding:6px 8px;font-size:.88rem;flex-direction:column;gap:2px;line-height:1.15" data-dsbuscar="amigos"><span>👥 Buscar en amigos</span><small style="opacity:.8">'+n+' en línea</small></button>'+
    '<button type="button" class="btn '+(dsBuscando()?'btn-primary':'btn-ghost')+'" style="min-height:56px;padding:6px 8px;font-size:.88rem;flex-direction:column;gap:2px;line-height:1.15" data-dsbuscar="newen"><span>🌎 Buscar en Newen</span><small style="opacity:.8">'+(dsBuscando()?'buscando…':'todos los usuarios')+'</small></button></div>'; };
function dsBuscarRival(donde){ const sp=amSel('dsSport')[0], er=$('#amPickErr');
  if(donde==='newen'&&!dsBuscando()){ dsSala(true); dsSalaPintar(); }
  const c=(donde==='newen'?dsGente():Am.d.amigos.filter(u=>amOnline(u).on)).filter(u=>!sp||amPractica(u,sp));
  if(!c.length){ if(er) er.textContent=donde==='newen'?'Quedaste buscando rival por 10 min. Cuando alguien más busque'+(sp?' '+SP_NOM[sp]:'')+', aparecerá aquí y te podrá retar.':(sp?'No hay amigos de '+SP_NOM[sp]+' en línea ahora.':'No hay amigos en línea ahora.')+' Igual puedes retar a uno: la hora parte cuando acepte.'; return; }
  const u=c[Math.floor(Math.random()*c.length)];
  $$('#nwTecBody input[name="dsCon"]').forEach(i=>{ i.checked=i.value===u; });
  const i=$('#nwTecBody input[name="dsCon"][value="'+u+'"]'); if(i) i.dispatchEvent(new Event('change',{bubbles:true}));
  if(er) er.textContent=''; toast('🟢 '+Am.nombre(u)+' está en línea · ¡rétalo!'); }
function dsSalaPintar(){ const ge=$('#dsGente'), bb=$('#dsBuscar'); if(ge) ge.innerHTML=dsGenteHtml(amSel('dsCon'),amSel('dsSport')[0]); if(bb) bb.innerHTML=dsBuscarBtn(); }
const dsLista=sp=>S.dsRapido?dsRapList(sp):dsCatList(sp);
const dsCatList=sp=>DS_CAT[sp].map((c,i)=>'<label class="am-pick"><span class="am-ds-ic" aria-hidden="true">'+c.ic+'</span><span class="t"><b>'+c.t+'</b><small>'+dsDescC(c)+' · '+c.dias+' días</small></span><input type="radio" name="dsTipo" value="'+c.k+'"'+(i?'':' checked')+'></label>').join('');
/* Deportes del desafío: solo quedan activos los que tienen todos los amigos elegidos */
const DS_CAT_VACIO='<p class="sum-note">Elige un deporte para ver los retos.</p>';
function dsSpPills(sel,cur){
  const okDe=v=>sel.every(u=>amPractica(u,v)), hay=Object.keys(DS_SP).some(okDe), quien=sel.length===1?Am.nombre(sel[0]):'tus amigos elegidos';
  return '<div class="pills">'+Object.entries(DS_SP).filter(([v])=>v!=='comida'||!S.dsRapido).map(([v,l])=>{ const ok=okDe(v);
    return '<label class="pill'+(ok?'':' pill-off')+'"><input type="radio" name="dsSport" value="'+v+'"'+(ok&&v===cur?' checked':'')+(ok?'':' disabled')+'><span>'+l+'</span></label>'; }).join('')+'</div>'+
    (sel.length?'<p class="sum-note" style="margin-top:8px">'+(hay?'Solo aparecen los deportes que tiene'+(sel.length===1?' ':'n ')+quien+'.':'Estos amigos no tienen ningún deporte en común. Desafíalos por separado.')+'</p>':'');
}
document.addEventListener('change',e=>{ if(e.target.name!=='dsCon') return;
  const sel=amSel('dsCon'), cur=amSel('dsSport')[0], box=$('#dsSports'); if(!box) return;
  const sigue=cur&&sel.every(u=>amPractica(u,cur));
  box.innerHTML=dsSpPills(sel,sigue?cur:null);
  if(cur&&!sigue){ const l=$('#dsCatList'); if(l) l.innerHTML=DS_CAT_VACIO; toast(DS_SP[cur].replace(/^\S+\s/,'')+' no está disponible con ese amigo'); }
  const er=$('#amPickErr'); if(er) er.textContent=''; });
function openDesafiar(pre,rapido){ S.amSheet='ds'; S.dsRapido=!!rapido; S.dsSalto=0;
  openSheet('<h3 class="sim-h" id="nwTecTitle">'+(rapido?'⚡ Desafío rápido':'🔥 Nuevo desafío')+'</h3><p class="sim-sub">Todos los desafíos son 1 vs 1. Si eliges a varios amigos, cada uno recibe su propio desafío.</p>'+
   '<div class="pills" role="group" aria-label="Duración del desafío" style="margin-bottom:6px">'+[['1','⚡ Rápido · 1 hora'],['','📅 Normal · días']].map(([v,l])=>'<button type="button" class="am-cu-btn" data-dsrap="'+v+'" aria-pressed="'+(!!v===!!rapido)+'">'+l+'</button>').join('')+'</div>'+
   '<p class="rw-label">Rival</p><div id="dsBuscar">'+dsBuscarBtn()+'</div><div id="dsGente">'+dsGenteHtml(pre||[],null)+'</div><div id="dsFriends">'+amLista('dsCon',true,pre||[],null)+'</div>'+
   '<p class="rw-label">Deporte</p><div id="dsSports">'+dsSpPills(pre||[],null)+'</div>'+
   '<p class="rw-label">Reto</p><div id="dsCatList">'+DS_CAT_VACIO+'</div>'+'<p class="form-error" id="amPickErr" style="min-height:0"></p><button type="button" class="btn btn-primary btn-block" style="margin-top:14px" id="dsSend">Enviar desafío</button>'); }
function openAnimo(pre){ S.amSheet='an';
  openSheet('<h3 class="sim-h" id="nwTecTitle">💬 Mandar ánimo</h3><p class="sim-sub">Elige un mensaje y a quién se lo mandas.</p>'+
   '<p class="rw-label">Mensaje</p>'+radios('anMsg',Object.assign({},AN_MSG),0)+
   '<p class="rw-label">Amigos</p>'+amLista('anCon',true,pre||[])+'<p class="form-error" id="amPickErr" style="min-height:0"></p><button type="button" class="btn btn-primary btn-block" style="margin-top:14px" id="anSend">Enviar ánimo</button>'); }
function openAgregar(){ S.amSheet='add'; const d=Am.d, sol=d.priv.solicitudes!==false?d.recibidas:[];
  const sug=SB?[]:Object.keys(AM_DEMO).filter(u=>u!==d.usuario&&!d.amigos.includes(u)&&!d.enviadas.includes(u)&&!d.recibidas.includes(u));
  openSheet('<h3 class="sim-h" id="nwTecTitle">➕ Agregar amigos</h3><p class="sim-sub">Busca por nombre o @usuario y toca a alguien para ver su perfil.</p>'+
   '<div style="display:grid;grid-template-columns:1fr auto;gap:8px"><label class="sr-only" for="amSheetUser">Usuario de tu amigo</label><input id="amSheetUser" class="am-search" style="margin:0" placeholder="Nombre o @usuario" autocomplete="off" autocapitalize="none"><button type="button" class="btn btn-primary" style="min-height:44px;padding:8px 16px" id="amSheetSend">Enviar</button></div><p class="form-error" id="amSheetErr" style="min-height:0;margin-top:6px"></p><div id="ppRes" aria-live="polite"></div>'+
   (sol.length?'<p class="rw-label">Te enviaron solicitud</p>'+sol.map(u=>'<div class="am-pick">'+amAv(u)+'<button type="button" class="t pp-t" data-ppver="'+u+'"><b>'+Am.nombre(u)+'</b><small>@'+u+' · ver perfil</small></button><button type="button" class="btn btn-primary" style="min-height:36px;padding:6px 12px;font-size:.85rem" data-amacc="'+u+'">Aceptar</button><button type="button" class="reset" style="margin:0" data-amrej="'+u+'">No</button></div>').join(''):'')+
   (sug.length?'<p class="rw-label">Quizá los conozcas</p>'+sug.map(u=>'<div class="am-pick">'+amAv(u)+'<button type="button" class="t pp-t" data-ppver="'+u+'"><b>'+Am.nombre(u)+'</b><small>@'+u+' · ver perfil</small></button><button type="button" class="am-chip" data-amsug="'+u+'">Agregar</button></div>').join(''):'')+
   (d.enviadas.length?'<p class="rw-label">Enviadas</p>'+d.enviadas.map(u=>'<div class="am-pick">'+amAv(u)+'<button type="button" class="t pp-t" data-ppver="'+u+'"><b>'+Am.nombre(u)+'</b><small>Esperando respuesta</small></button></div>').join(''):'')+
   '<button type="button" class="btn btn-ghost btn-block" style="margin-top:16px" data-aminv>📨 Invitar amigos</button>'); }
function openDsVer(id){ const x=Am.d.desafios.find(y=>y.id===id); if(!x) return; S.amSheet='ver'; const m=Am.dsModo(x), f=x.con[0], a=Am.dsVal(x,'yo'), b=Am.dsVal(x,f), l=dsCmp(x,a,b), termino=Am.dsFin(x);
  const fila=(u,n,w)=>'<div class="am-pick" style="cursor:default">'+amAv(u)+'<span class="t"><b>'+Am.nombre(u)+(w?' 👑':'')+'</b></span><b style="font-family:Oswald,sans-serif;font-size:1.3rem">'+dsFmt(x,n)+'</b></div>';
  const lab=m==='min'?'Tu tiempo (mm:ss.ms)':m==='max'?(x.unit==='kg'?'¿Cuántos kg le subiste a tu récord?':'Tu mejor marca ('+x.unit+')'):'Suma tu avance ('+x.unit+')';
  openSheet('<h3 class="sim-h" id="nwTecTitle">'+dsIc(x)+' '+x.t+'</h3><p class="sim-sub">'+dsDesc(x)+' · '+(termino?'terminado':dsDlX(x))+'</p>'+
   '<div class="am-vs" style="margin:6px 0 4px">'+amAv('yo')+'<span class="am-split" style="height:12px" aria-hidden="true"><i style="width:'+Math.round(dsShare(x,a,b)*100)+'%"></i></span>'+amAv(f)+'</div>'+
   dsVisual(x)+fila('yo',a,l>0)+fila(f,b,l<0)+
   (m==='rango'?'<p class="sum-note" style="margin-top:12px">'+(termino?'Desafío terminado.':'Se cuenta solo con tus series, tus marcas y los pesos de tu perfil.')+'</p>'+(termino?'':'<button type="button" class="btn btn-ghost btn-block" style="margin-top:10px" data-rkmk>➕ Anotar nueva marca</button>')+rkHow():termino?'':(m==='dias'||m==='metaDias')?'<p class="sum-note" style="margin-top:12px">Este desafío se cuenta solo cada vez que guardas tus series.</p>':
     '<p class="rw-label">Anotar avance</p>'+(x.sp==='gym'&&!x.rapido?'<p class="rw-label" style="margin-top:4px">¿De qué parte del cuerpo es?</p>'+radios('dsParte',RK_PARTE_LBL,DS_PARTE[x.k]||'')+'<div style="height:8px"></div>':'')+'<div style="display:grid;grid-template-columns:1fr auto;gap:8px"><label class="sr-only" for="dsValIn">'+lab+'</label><input id="dsValIn" class="am-search" style="margin:0" '+(m==='min'?'data-tiempo inputmode="numeric" maxlength="10" autocomplete="off"':'inputmode="decimal"')+' placeholder="'+(m==='min'?'03:42':lab)+'"><button type="button" class="btn btn-primary" style="min-height:44px;padding:8px 16px" id="dsLogBtn" data-dsid="'+x.id+'">Anotar</button></div><p class="form-error" id="dsLogErr" style="min-height:0;margin-top:6px"></p>')+
   '<button type="button" class="btn btn-ghost btn-block" style="margin-top:16px" id="dsAnimar" data-dsid="'+x.id+'">💬 Mandar ánimo a '+Am.nombre(f)+'</button>'); dsPlace(x.id); }
/* ---------- Desafíos: ruta, cuerpo y días entrenados ---------- */
const amCol=u=>['#A3E635','#38BDF8','#F472B6','#FBBF24','#A78BFA','#34D399'][[...String(u)].reduce((a,ch)=>a+ch.charCodeAt(0),0)%6];
const dsRival=u=>{ const c=amCol(u); return c==='#A3E635'?'#F472B6':c; };
const isoD=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const DS_RUTAS={
  run:{d:'M28 172 C 70 150, 30 100, 72 82 S 150 30, 178 72 S 214 150, 258 128 S 306 52, 286 28',bg:'park'},
  bike:{d:'M18 180 C 70 176, 64 128, 112 116 S 196 150, 214 98 S 148 52, 206 30 S 292 54, 304 18',bg:'road'},
  climb:{d:'M8 186 L44 160 L74 168 L118 112 L146 124 L196 66 L232 86 L272 34 L312 50',bg:'mount'}};
function dsMapBg(t){
  if(t==='mount') return '<rect width="320" height="200" fill="#151A1E"/><path d="M0 200 L0 186 L44 160 L74 168 L118 112 L146 124 L196 66 L232 86 L272 34 L312 50 L320 52 L320 200 Z" fill="#1F2A1E"/><path d="M0 200 L60 160 L110 182 L170 132 L230 170 L290 122 L320 140 L320 200 Z" fill="#18211A"/>';
  let g='<rect width="320" height="200" fill="#161B1F"/>'; for(let i=1;i<8;i++) g+='<line x1="'+i*40+'" y1="0" x2="'+i*40+'" y2="200" stroke="#1F252A"/>'; for(let i=1;i<5;i++) g+='<line x1="0" y1="'+i*40+'" x2="320" y2="'+i*40+'" stroke="#1F252A"/>';
  return g+(t==='park'?'<ellipse cx="112" cy="146" rx="72" ry="40" fill="#1B2A1C"/><ellipse cx="232" cy="66" rx="56" ry="30" fill="#1B2A1C"/><path d="M0 116 C 90 96, 200 196, 320 150" fill="none" stroke="#1A2E3A" stroke-width="12"/>'
    :'<path d="M0 56 C 80 70, 150 16, 320 66" fill="none" stroke="#1A2E3A" stroke-width="14"/><ellipse cx="70" cy="60" rx="50" ry="26" fill="#1B2A1C"/><ellipse cx="262" cy="160" rx="60" ry="30" fill="#1B2A1C"/>');
}
const dsMk=(u,col)=>'<circle r="11" fill="'+col+'" stroke="#121417" stroke-width="3"/><text class="ds-mkt" y="3.5">'+(u==='yo'?'Tú':Am.nombre(u).replace('@','').charAt(0).toUpperCase())+'</text>';
function dsRoute(x){
  const m=Am.dsModo(x), f=x.con[0], a=Am.dsVal(x,'yo'), b=Am.dsVal(x,f), climb=x.unit==='m', race=m==='min', rc=dsRival(f), u=climb?' m':' km';
  let tot,pa,pb,cap;
  if(race){ tot=x.k==='run10k'?10:5; const best=Math.min(a||Infinity,b||Infinity); pa=a?best/a:0; pb=b?best/b:0;
    const pace=t=>t?dsMmss(t/tot)+' min/km':'—';
    cap='<b>Tu ritmo: '+pace(a)+'</b> · '+Am.nombre(f)+': '+pace(b)+'.'+(a&&b&&a!==b?' Cuando '+(a<b?'cruzaste':Am.nombre(f)+' cruzó')+' la meta, '+(a<b?Am.nombre(f)+' iba':'tú ibas')+' en el km '+dsNum(tot*Math.min(pa,pb))+'.':''); }
  else { const st=climb?100:5; tot=x.meta||Math.max(climb?500:10,Math.ceil(Math.max(a,b)*1.25/st)*st); pa=Math.min(1,a/tot); pb=Math.min(1,b/tot);
    const dif=a-b;
    cap='<b>Llevas <span id="dsCnt" data-tot="'+tot+'" data-to="'+a+'">'+dsNum(a)+'</span>'+(x.meta?' de '+tot:'')+u+'</b>'+(x.meta?' · te faltan '+dsNum(Math.max(0,tot-a))+u:'')+'. '+(dif>0?'Vas '+dsNum(dif)+u+' adelante de '+Am.nombre(f)+'.':dif<0?Am.nombre(f)+' va '+dsNum(-dif)+u+' adelante.':'Van empatados.'); }
  const R=DS_RUTAS[climb?'climb':x.sp==='ciclismo'?'bike':'run'], step=climb?(tot>=1000?250:100):tot>=60?20:tot>=20?5:1, marks=[];
  for(let k=step;k<tot-step/3;k+=step) marks.push(k);
  return '<div class="ds-vis"><div class="ds-lblrow"><p class="ds-lbl" style="margin:0">'+(climb?'⛰️ Tu subida de '+dsNum(tot)+' m':(x.sp==='ciclismo'?'🚴':'🏃')+' Tu ruta de '+dsNum(tot)+' km')+'</p><button type="button" class="ds-replay" data-dsreplay="'+x.id+'">▶ '+(race?'Ver carrera':'Repetir')+'</button></div><div style="height:8px"></div>'+
    '<svg class="ds-map" viewBox="0 0 320 200" role="img" aria-label="Ruta de '+dsNum(tot)+u+'. Tú llevas '+dsNum(race?tot*pa:a)+u+'.">'+dsMapBg(R.bg)+
    '<path id="dsPath" d="'+R.d+'" fill="none" stroke="#4A535C" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<path data-dsprog="r" d="'+R.d+'" pathLength="100" fill="none" stroke="'+rc+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+(pb*100).toFixed(2)+' 200" opacity=".9"/>'+
    '<path data-dsprog="u" d="'+R.d+'" pathLength="100" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+(pa*100).toFixed(2)+' 200"/>'+
    marks.map(k=>'<g data-dsp="'+(k/tot)+'"><circle r="2.4" fill="#9AA4AD"/><text class="ds-km" y="-6">'+dsNum(k)+'</text></g>').join('')+
    '<g data-dsp="0"><circle r="5" fill="#ECEFF1" stroke="#121417" stroke-width="2"/></g><g data-dsp="1"><text class="ds-flag" y="6">🏁</text></g>'+
    '<g data-dsp="'+pb+'" data-dsmk="r">'+dsMk(f,rc)+'</g><g data-dsp="'+pa+'" data-dsmk="u">'+dsMk('yo','var(--accent)')+'</g></svg>'+
    '<div class="ds-leg"><span><i style="background:var(--accent)"></i>Tú</span><span><i style="background:'+rc+'"></i>'+Am.nombre(f)+'</span></div><p class="ds-cap">'+cap+'</p></div>';
}
/* Animación: la línea y los corredores avanzan desde donde estaban hasta su avance actual */
S.dsLast={};
function dsPlace(id){
  const p=document.getElementById('dsPath'); if(!p||!p.getTotalLength) return; const L=p.getTotalLength();
  const at=t=>{ const q=p.getPointAtLength(L*Math.max(0,Math.min(1,t))); return [q.x,q.y]; };
  const tr=(g,xy)=>g.setAttribute('transform','translate('+xy[0].toFixed(1)+' '+xy[1].toFixed(1)+')');
  $$('#nwTecBody [data-dsp]:not([data-dsmk])').forEach(g=>tr(g,at(+g.dataset.dsp)));
  const mk={}, pr={}; $$('#nwTecBody [data-dsmk]').forEach(g=>mk[g.dataset.dsmk]=g); $$('#nwTecBody [data-dsprog]').forEach(e=>pr[e.dataset.dsprog]=e);
  const T={u:mk.u?+mk.u.dataset.dsp:0,r:mk.r?+mk.r.dataset.dsp:0}, F=S.dsLast[id]||{u:0,r:0}; S.dsLast[id]=T;
  const cnt=document.getElementById('dsCnt'), rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dur=rm?0:900+2200*Math.max(Math.abs(T.u-F.u),Math.abs(T.r-F.r)), t0=performance.now();
  cancelAnimationFrame(S.dsRaf);
  const frame=now=>{ if(!document.body.contains(p)) return;
    const k=dur?Math.min(1,(now-t0)/dur):1, e=k<1?1-Math.pow(1-k,3):1, v={u:F.u+(T.u-F.u)*e,r:F.r+(T.r-F.r)*e}, pos={};
    ['r','u'].forEach(s=>{ if(pr[s]){ pr[s].setAttribute('stroke-dasharray',(v[s]*100).toFixed(2)+' 200'); pr[s].style.visibility=v[s]>.002?'visible':'hidden'; } if(mk[s]) pos[s]=at(v[s]); });
    if(pos.u&&pos.r&&Math.hypot(pos.u[0]-pos.r[0],pos.u[1]-pos.r[1])<20) pos.r=[pos.r[0],pos.r[1]-21];
    if(mk.r) tr(mk.r,pos.r); if(mk.u){ tr(mk.u,pos.u); mk.u.classList.toggle('ds-run',k<1); } if(mk.r) mk.r.classList.toggle('ds-run',k<1&&Math.abs(T.r-F.r)>.001);
    if(cnt) cnt.textContent=k<1?dsNum(Math.round(v.u*(+cnt.dataset.tot)*10)/10):dsNum(+cnt.dataset.to);
    if(k<1) S.dsRaf=requestAnimationFrame(frame); else if(T.u>=1&&F.u<1) toast('🏁 ¡Llegaste a la meta!'); };
  S.dsRaf=requestAnimationFrame(frame);
}
document.addEventListener('click',e=>{ const r=e.target.closest('[data-dsreplay]'); if(r){ S.dsLast[r.dataset.dsreplay]={u:0,r:0}; dsPlace(r.dataset.dsreplay); } });
/* Cuerpo 2D (hombre o mujer): imagen base + máscara por músculo que se pinta según lo que trabaja cada desafío */
const BODY_IMG={"mfront": {"w": 277, "h": 520, "base": "data:image/png;base64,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", "m": {"trap": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAL5JREFUeNrt0zsKAjEURuEzD9RC0NLOLViK1VSuw504nduKO3EJU0YYJhZWCnN75XxFIOHnJpckIEmSJP2VpgeOX4v153TdAec4cwCo+jCTALhEmYYEpF2UWQPwWERt7ct77IM6l7KFaqCbL1OV8QjNrQzzdWrGDjixms+05BbaPW1wEyWNsHxc83ydiXsNbFMOel9WE2yGz+N87fxkgjzk+HGs/B+SJEmSJEmSJEmSJEmSJEmSJEmSJEnSz3gBsTEiA+6UluQAAAAASUVORK5CYII=", "deltF": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAVRJREFUeNrt1DFOw0AQheGxE+EUkeKSCuUI3MA+CkegpMNH4AbkIBQWFR1XcCR6VlQWLF4KFHsWPVpo/q+aOKOZzM46ZgAAAADwP26WsAg6ZReXeJXcF+USXsbqFFaTDbJOCk13KtnfymZFGuYGu9BE1au04xyP26FUOWt7dI9DIcdKu7lXlarUiTp1qt3AD9aq2af9HEa7kOezj617Xtte/J4mpLicw5gG1SubZN2pXu2b+XPra1Xnxa0lK+pyNjbOced36nL6bIRrufZ7N0qTnoOqc3D1BzvfqJz2tztculncLwq2VdkxuZVW6WMUdQpzOdEm1St7bLbWd9WtYvJFl5zRHbMlKzt5n/3r0snZQ/baHQq5r2xh4cf6vr36V9yqdCfqXH36nHdTO+1jdgv0HXvKWssNn+UfV/xnAwAAAAAAAAAAAAAAAAAAAAAAAADw174AAYNe/vqd4ikAAAAASUVORK5CYII=", "chest": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAShJREFUeNrt1ctNw0AUheHjhxQvkJwOcAmU4NLSASWEUliyTBEUECEWCUpyWEDAr7mJFdj932piHd2ZuTN2JAAAAADADPc7KfMqzNhS7W3/Yd77VUjPetBdlCmlRq2KcDn2LrMHC+rXaaQyl9QGmVbKy69ssC27tgcb69XJzoMqnck7+0tZ2Paj7VOwZkladicdZ6rp8vn041Uys7yiTtNt5sW50nXaiYpX1hkdl9ceHtjc9WSJbs6tk/cu9g39uXStgpt1w1xZKlP9/VzJzPvv8JjKHCfjyTuWvhubn9FT/J6u4/d0fx58xN8fSdJL0In6+/sTdauwTwv7EPX5uNLpIL2Gba+91WiqwXm9aaN2z38iAAAAAAAAAAAAAAAAAAAAAAAAAPyrT3/KVcIsgWrUAAAAAElFTkSuQmCC", "bicep": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAR1JREFUeNrt1buRgzAUhWHADhx4Bnew6sSUsp1YpakTqwSCDRww3I3W6HGFJcKd/4t4HOkKIUHXAQAAAAAA4IC7DU5Gr0VO4oKzr2U7Ht5H16iFOVklc+tMlJqUzHdS2yjjEQmH+ZBZ6Sd1yTN9mjnnmXKH261z8c5e84pMn2cuccJV9dPZLHM7Mh49kyyZ6VA/pn08vm7MRsu4xlqzunNEwtMxWJZNzz7F11/6eKR1fhY9s4aZVc8srbVEz7wq+pn1lbozh07N+IparrSAirXmbacM6ijjpxw+v64gs5Zf2LubZAr77WM3lKZZlFq2+EkI2qVTeM9rWb+zC/+apRfGfF8808yP51cMAAAAAAAAAAAAAAAAAAAAAAD+u1/FHjif8x7sHgAAAABJRU5ErkJggg==", "obl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAbJJREFUeNrtlzFOwzAUhp20ogFVasZuycAh2MjGyhF6BE4AOQJHYOIckRhg7AGQyIbYgoTUCKGaIXYaEr8kCCFU8X2Ln9K/z8+/X+xWKQAAAAAAAAAA+C9Md6HXfO434qPG41TQSDQ1nnPaVp5ZJ+h+IXgJq+Dk/FXKcz2vxkkm1qOKSbWcuVz/4l5XCSIdiXk+zBhrea5tJ+hqIuNu/haLa1eZsbEQ85RqbSS34rpmz3dVcBBdiXMtD6vxfSXXXAZmc1NZY7P6qkfjD/ZP7bP6oc+6k9BRQVq7Kfeq7a2Nlnye6Efjz9NW1uQmOpU1G7vf+lKqZ6sC5+K/66EulNMgwedMbLLEeleGomZpNUUmznVcnyCxqMkT+zQXNfVHa7nmyJZ6JtdTXJjgQdaESTtw9JhdTizXsyid+/X1ZTbb5OlUnCsYcVjv8uzPO6isdUWPJm+Nf43tn1WPphyxrqnj5hbOVT8YPm2nfXk8Zx+18qSDZ/iI3wloRmpC/PllTTKo8fBQxXtUs7bVliPunb6z9yYfvlNmVaKI/5kAAAAAAAAAAAAAAAAAAAAAAAAAAL/JJxaXZMsrvs/lAAAAAElFTkSuQmCC", "abs": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAYtJREFUeNrt1z1uwkAQBeC3P5Lp4pIiChzFR+Em5Ai5UVyk4BguUqZwQUGx2kmRKMWOs2MhsIz0vg5rNLPGDy8LEBERERERERER0Vo1OUh5zRefty6iN2oOAPbGLJFGLvU+DgBivcZPzS8+x79m/9dsptbo1aIBvFZrWiDZfebMytmu+ZAOXbXtbgQgfb3P28/Ca17Q4hD6as1zk4O4+qyvrYt4r/fBURoZHjE/VjYE87LRWTU3ytiSNRlAPRsjUrbaTj6Le9mNOPZWDpNTOSxfq5KD5Bn5MTLWAtHK2Mz83OSZ7hfMz7DgrBHQWS25HJI1Szp8msOjmeZw+f35VLduQG3eZcYcEM389Nia3+FeP3tV0+qdSdVsytVM1Njfz5MkJ8a9X1b3Ppx1BTDuK63uvrzOqtc7wer2r1SvkTWu2fj/o39cd17PaNT0C69nMGqGG86yzkTjlbOuOaNN5dXDfnF4dQTRhxC1xyVRrUJ54Xw6n3i8JiIiIiIiIiIiIiIiIiIiIiIiogf1DQ4FYXQXAKH2AAAAAElFTkSuQmCC", "fore": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAArVJREFUeNrtls9u00AQh9dbqzFV1ESIQ5HSxvAEPfaAYr8JfYQec6upKuVYnoA/D8EVmdIDJ8gLUFyERG7dBKQ4kevlQGzvzqyBK9LvuyRuv8zszs7uWggAAAAAAAAAAAAAAAAA/xFeYjx0je/S+Bobf7/vdvy0JYHhBFZit2OhEqfT/4d5ReZDJ3XG0dYvQqczMpXCnbmw5qVccTzL0YHLkbkV9dw5HmU5ly7Hz0RLoRsnsJcrSxzTGtqPRhGbOE9JJUIeJi5Ix6lD1oQ3ipZ0THNJSZ2z7XrG1af/mTivQxonKGLi3IqEOP07OsKFiIkTZu3NVzmxOCb/ORa0Qjql81KRonX2AuIEWWA7Ht9Efl0XWX1cte9O6dyldmhZBeb74MSzn3t6mNOZftI0F2+XvWoxNk5fx8yh2aNSs1w/dGrn0nyZgiq/rJZL0DiJpPUpxZQ4r+oRyfpAoIOeeXSAy5zVWZ8qu59z+iuhk2p9ZLW5p2xeKe1VxQ/naZ1kk/sjr8/WsDDjSPGGO/fs7t3SnXN+kPRKsgd32NzV2D5syuiADWfy3o5TRiU/bULvbz1WDnbtVs2LMYszz62G6c1zxZ1CJ2auxYrXZyKtfu77gsfxn6XWus8e8LPl0suseU2/8VyZSGLDCZMPfN3n2aEVJxSOo/9kz3R0/Jwr+VE3NJzR6fAP9+JvpyhH3CkH2+Z2XuW54zydF8qIs3Y6k83G8IUQwvu5c+twrs7WZp0XriNcvrtrHDnLXe81N2LfaMsvF647oNd7YTgvD1xO5+K6mZc/dDrFkTn3t09cTjl41DiBo5uFEPraONh3Vy231zKp4/SXLY6xwffbLsEoreM8bnPKZszrtrfHr83ufdh223azOs73NifP8KoPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAyi96qLN0UeEdnQAAAABJRU5ErkJggg==", "quad": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAyFJREFUeNrtmDGO3DYUhj9xBY/SeIUcwFZnl1saCJBRmdwiR/ABApiFD+AjpMwhDKzSufMVVKTYyqMkC5i7lvlSzIxhacjHwTaGgfc1C2l/vP+RfHykBgzDMAzDMAzDMAzDMAzDMAzDMAzDMAzD+H4ZypJq3P99dLUQu68fXlQegB9+Jaupf+wBuFx61ounqQPgyTYfRx63h9S7bM4//xMAqvBpzMZhU+/fhbxXv3+s71Byfn0B0KzeulVKHmj/Ja+p3NAD3Tgpcf7iCuhrWsVrbAD/rtHyeVlDBaOi8ThwvOkUzfiighq0nDvwNNJp697V9FzR9/k4fmrp6CNo44q0gB/z9SxyJwEJsp0UTZCA3Mn1lPe6qQHuV3toqWmcD6fhVxoAf6uPqxoAxKs1xnSIltXUeBhG3QtGaEXXjOviOdE4+qEwdn/Y9LPu1fnTl8vHCiBQGJckVGtNhNnXqpe/hegLXg0IE1qNbQNUspNsjVWLlc20Z5HrGSp5L7PWEwCWXeNE0wNufSS4Uq2cvpuO217JeRfhQrZqzgGo6fNeDtqqcHxdiHwU2ERRvWZOt85a0xzqozgflHqUX6xtSlMfk1I0coZXYtXTOd+vXqfOr0Ict16rnNdU0AznjYu/y5quFGcse1WpnB6w7koz+FKrcjmy3YjEkldf8HoO/FnQ/JKooYeMa97PUSnnWIpTn+EVz5jDzyM/7WQ3l8fVZr0iA9XpNK/iHP/9R2kOA/ym3aOSw3fJUh6Ucd2sbRK9dycCz3YiIRdHCAwwrne9O527Jt2FjoE+yjVc7mLe66sul9f4Zp9K1OYnnlGr9XFHT8V8NK+h3k9A1O8k5Z4Zk20oWav3y17mVuXT74eXj9MdynVm0OKkDgyXbmJ9VtO6ZCvPxPHZ+tnEVzLwVP6TfD7NsXgUTUjcqLI9QYkzHy1jXhOPo3Z5jUvX7CqOrPZH4ls43TkdqUvkOXHU3uv3UYL6zZg65h5wpvhUqKVmiGfEGYDApHwP8oQIm+lC+477cJhA/feS36Eq3W3egkwYhmEYhmEYhmEYhmEYhmEYhvGt+R9kNfmvkeT8uAAAAABJRU5ErkJggg==", "adduct": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAKNJREFUeNrt07ENg0AMBVCTUNAlIzAKozFIhqSkQFwGIJKt6Joo75Wnj78PRAQAAAAAAAAAAPyhYcoz99fl6PbNyRiFp4Y8M1XmbGuaeRbmzLHkXTEXMnnXUrnXdetLZi2Ut8eezRmitM+YZW6lOXv0eIdnbecjzbR8Tqt17fn3OrrcPSK2NHNGp66zz5yj0tXyzF4onz/9YQAAAAAAAAAAv+EN+vsTeBwJkFcAAAAASUVORK5CYII=", "calf": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAiVJREFUeNrtmE1u1EAQhZ97PBqLDV6y9IIzsCQ+Wi84mMUJuEFarLJCDYqEpbTcLEgQsctVlYwlhPS+3YzeVNdfV1cCEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEkH9Es/4ibDUhGppWMLzWvHFoeocGB2rGA+wMB/ozHGBnPNCf/hV21hTglB12uqt9nhoAC/BuX9MMKACA9+ZZrXpWDwB1ne3nmmyH0ORTBlAevZLt/M5MRFQ0MzKAoGo68cYHIeqpapqCr6Yd4AyEBP2sCTgbfdh2QOfpnxg0TUCMZs8/9OIvn7EA6D+0zb4mNE99v69pgWE87J4OQ6dqosvO4Jwt/dU+j9KYCsLw6VHts4bF0kTVy0tNNaPmm+X6WnTOmo6qpvfVvdFnZnH4vDg0YeeB/5tTzbU0da5GDsv20CBmsDh8bvc1VU5CUDcfzY5Vi7oxJ/fPrGnO9lnR48+j11n3ZzbfU+/8ib45lkxNUD8nnz/Z1HyW4nv5fc/jbpL+8HapCTcPt3Z+ZvWsOSFtZ/TL9xa5r8P2JUjryALs4bKy813KTpCa5+O1b8oiVl6cq1HVzIjb8IKQvIN22nnnSj/xswKXb1m3U+1afJq8O382d4Bi2JkA4NbY6xz9sywAhqRqkj03EKSXToq9qD2PDKAa96sWYSCuNM3s6UObSwbww4irE4Jf773RUYvX/t19Wn2+vwPuvvAfL4QQQv5/fgHvlH3h9YHBdwAAAABJRU5ErkJggg=="}}, "mback": {"w": 277, "h": 520, "base": "data:image/png;base64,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", "m": {"trap": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAg1JREFUeNrtlz2O1EAUhMvtkXaEQDsh2foInAAmIoUj7EXQGoFEuFfgIkgGQcwVnDFhk1nIuAiYZdnuZ79exhJJfWFPudzvp197ACGEEOJ/UmUrdbby7VGXrITM5nH2VKZpsHE1Lw8PXE2bbzoYUbWeT8izsckl++/+Y27sGwCN5xN9H2ww+GH0ja8ZgRXiwha7VXxiQW+U+PQFZd4XtYL7rrFkPwD6FXpjC2SJTjW7o25J09g9nqSnc/NBviGXfWpgyg5hsI7b5aJm+ye4ec3vXx8uai6txZBOFmMkBnM6dguam408WdDs7oRna24GwmFBc5xObPw8f5qP65z8sAfw8wXZzfs8/QzgS5z3GYDqVQs+zzL0F1dkvHgdr8hhtsEuyKnGR5L9rOaMZIdzku2spiYZ8YxJt96JawKwxR7gwjVJcqpIjvM+BFAFZya05vTIn3rr+HS3GT9pjvXm5XN/n2hOu/v7DAXnq4Qzktdp2ROfsexOcTXTbf1P2nNF8mvaYokPV9rzsRHHFe7cvA1TTVfsExc1/UqxR8vtH3wGK7rcp/Nsa/Lau0/N6ieaqWDPtITBK6ihaY0TFIzIh4K4oqPpC+oeC761hoJq1HxH712TcRBDXqsfBd+iQ8E3bXQ1B7x3m7eu9XdXCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCHEyvwBz0JVpDusZmgAAAABJRU5ErkJggg==", "deltR": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAPhJREFUeNrt1M0NgzAMhmGTVipHNmg3gc3KaExSMUKOHFLcG3HAljrA+5wS5SM/JiACAAAAAPjTQ2v7prObGXU92k/NbkZ1O9pv0zY61WLyex1JtlXsI17mbidtdpxsp+5hsbGa6UXqWVaRyckMIvXsOVxrsZ2XW0K1NTcFTf57KSKDmzHz7P5+Jjug0Z5LU8TezWzBpbGZHJQhOJcpZ5tZgzlTMP8WZObgjCmoye5nmtqqnykS3MQUlXBxMzkqUPLL06hfw9I1A9l7e+Pp68/OWnq5idfMp818vZ9Cf+pP/G0BAAAAAAAAAAAAAAAAAAAAAAAAABCRHxnvQiIBBZcLAAAAAElFTkSuQmCC", "lat": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAiZJREFUeNrtl0HOmzAQhR8TJLKoFG5QjvCfoKE36VFQT9AjsewZuvIR6I5KlOkiOIHY40mkLt+3MvCYGY+fHQIQQgghhBBCCCH/iSYOTsP+tuwvzvFR3ZuaNj46d6ami4/a1tQ8MpzNmjVsg+tixakQU/RiaR7jEWY99zL6ytLUu/FglHzRWKrqaOaS7Lv7uy3WOEF0hqaLVwK0XvTVztXvbp7NOJVrMVXdLKa6ePXUKHVk8PpjIUYQq54fu/FPQ/N7uFvkT2/V8z0O/pp+/vIYnixvfL2v02mx1h3VEiWF/mz7/FOxh7fpfNiaMdqvL8ZpvXW5qs7RJMGOU+ecJplLKWuqzNSTd4at8EI96HHcfznNR9qeA5/1NnnV0pkA1MDJ87xsPSrFqYb0TN1rptvEWnd/dfhWWtOLquoM1fvGT+PMAFBX/l4W8TVVDQBmruWFM8E6EcU+Kgtxzknad88ofSXXcGynnWsuxxmPFnBqDqYmvNXn0dRMLzTroqpr82yxY5z5nXoKcZa8i8S3z1Gz5k0k2TIWJ9eaTFD8n8o0zpI2XJJlUj/OnBpAsrYpfWtN2cKTXK4/GtWA65M10jghnZqkzQluPWP5O+q1qitVoNGlHEczVhRXkcZZM06UnDXmsmbOmCP3zTY4uabEGakmAAhTWTP6jb4CQBOKcbJNfNL8AoA18C8kIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEePwDuBaVvMWEj2YAAAAASUVORK5CYII=", "tri": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAATpJREFUeNrt1j1OxDAQhuE4GCkFhUsqlHJPgXKEvQIXQRYn4Sg5BmUKDpAyRZTQeuwxHkVU6H26rL+Mf2Nt1wEAAAAAAPwbffrg9IZH8UJUM4OoOqmZIDKjmhlFJqiZyTSZ1KD+eqYPD1u7jvdaxnWxMoi+Mi09fs9agpLJRuZuSks09LVmy+OVjM8WeikzLu/ho70X2nj6JWtZDXVcMxO0vrzlY5izHdvipXlZMoOlzmfeNLXPz5NhPDdDZiozwTDms5jY2O7r/eJ53jt5gnxzXuvV/ToMmbF+1aR9zekJ0+q4okzQ6sTm+shB7/Ub5fc6u7wzD9saKt/OdshpHeXOnd0uy8zfRZ2voqel7P5NXnavz9pdIt97Uee1tM/hOVcPWY3nTwgAAAAAAAAAAAAAAAAAAAAAAPh7P2aeLf/OyuxxAAAAAElFTkSuQmCC", "lowb": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAPJJREFUeNrt1bENg0AMhWHjoEARKYyQURiN0RiFESgpEJcmRXTn3Lsyxf9JNKeHY2xEzAAAAAAAAAAAAFBzyw/ulvIjzw9GW2Rm6k1mzGaZedlLZmab5INew6HqdMFtQc+9ynhX3uaqSJAZg5aCfopl5JkpGLQXY9b9zEEu6kctI6UhHfU60SryjEdz9GDM3tBz15Bp2UWqZ87WOlc9czXUSdEPetCw2IUtZraLzNrwXNvnqmX2H7W+Pa9BfqMO09+xM5ijl3s4VSYYYTnnpWHv67nLzFaMMHp/VvnyPjr+/AAAAAAAAAAAAAAAAAAAAP7AGwkRJ3Z4maKoAAAAAElFTkSuQmCC", "fore": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAeFJREFUeNrt1T1O7DAUBeATTwQunkTokUhLxwKeNGEnLITCSFPQsSTSsQxGoqGM9NCTESGmyY+vfcOPEN35mmHCiXPja3sAIiIiIiIiIiIiIiIi+k1t8v2PktmPn2b8rD4Yz8x/FfIfRZ6pcZDc7HDs5KW/2Morhx1ekqKvNkFe2AQ3ZeZ6yqzUZlfLjLPJOAMQZM2V8vL1dG3MnPX1IBMBlcnmJ+WAG5Fp0PRpyBZyHGW4toR8dw/n89ROZHZAl3bdpP16yUbpgDp51rxaos6LYguYbNX5dG10+Xv1uDyOMwbPcF9Yh6kBjexXnbYdADrvokzZ7oc0EdJnNcq+cLVN6umVkvomyljXKu2ypRjH1evbdMxU6iyWY8Om7dAWWlM/m0N4eQpsh5C3YvMWOpnBesZks7o0rICNMo0SWW4bx+mHlS0W7x2tFdfioAivXslst/Gd4Z8yzTi96+NnPWuZaYuZ8XzcK5HuXNT81OrNiHZbuNUetbkPyzgGR+rOOBFn6Ina+cdo+g8Hq2YuHtxSc+fVzF0bvdf/9TNxyth+bS02n6zVeUkbuU3yc3zKVB//Zpov/K7+POOXjNp1ALD7ObM6Pb5d+0n+XrVEREREREREREREREREREREREREtOYd5bp3psJ+KUcAAAAASUVORK5CYII=", "obl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAI1JREFUeNrt1LEJwzAQBdCzMSRlypSaJHg0j5YRMkHQHKlSKI1AKAK7MbzXHDq+TlcpAgAAAAAAgPO6/+pWdefqlEqZ1k5mqbPNTLs5/7/R7i69zDQ+ZyRz7Wa2Q9+67Z6zHrpP2j0nje+Te5k8MOcZERGv3naPUi69t96lfLIvAgAAAAAAAAAAAABO7AuNUQmWKHdFIgAAAABJRU5ErkJggg==", "glute": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAbpJREFUeNrt1jtu20AUheGfkiGpk0p31k6spWQZ7sx02UW8FC7BOzCLFC4JJEAIR5mTghQR2po7BFKkOV+hFw7vkPMUmJmZmZmZmZmZmZmZmZnZ/7XtAao0/3U1+7bbAmyqOsgcaIBbTkHmyHF6zWVOHICGQ3DPUg+V1AV14AZWsMtnqo/XXKuTLtWCzPkSy2VW8AUUPRVrDWOhFLX1CqBTNKQa3vcpyCTW2p9ZK5wa0ld1RJl2K71IPObvedc+ANA2+Tr7z5JepP4uyGyHTNoH/XM7ju1Dnc30l/n3Kd/W5nFoSz/zmUpj5lc47tNky2Vurj/J6nqjQT9Pn+pynWCuHhZk/l6wuczxyqd8nXZBZkmdw4JM90/9A0CztH8KmS6+4F6S9pIU98+wdRTaOpczKZUz5wXj1atcp5vP0w+ZE9DyFGYaoCl04p2UYCupKezzb6V7/gGqC/PwGXiK+yedgG/vJtG7tfMd4He0vlqex2y+TjeeFK/Reh8f+23e1uzE68b5pbrK9/Plke/zbXWXTBvsz0157Ux7XVfnz6bp4FiwMjf+K2hmZmZmZmZmZmZmZmZmZmZmWX8ALQGQ524oqqwAAAAASUVORK5CYII=", "ham": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAmZJREFUeNrtl82O0zAUhU/qDC0/UrNgwQKJIPEYI415L6TJI/AG8CY1T1KzQmIzXSDVw2R8WSRpaZprRzPDAul8i1aNj+6fr29cgBBCCCGEEEIIIYQQQgghhBBCCCGEEEIewBu4rOZTsctqYtGOHy1Gvw1gcpoSQJPSOGAFwAKvVE0NVMevSU0BoMbiVDARj0XnT6PwgIiRAFyqdiqUwHliI18vAODCpuOZeqxorKpZ4TMA4EPKl/kIAPFlSlP2341en7D+ci1G7n64qNopq/qwcRPWj2slUN0mCmG7QNrnuiY2FmhRlqWuMdJlVEp2L0I0SY1LbBAAFBJlI0b296LXB/2SID6uNxbH5lc1Ag8gFClfbd5xAKwcSzCd+71sYyE3UVrNzijlaV/9dPJFk9yLQZasYcz4qrqokho/oz526A9bpeIJnalfmX1vcnM1G8/f6T3KTgACXPME8bydmAljzWqGnde70z3X4rEzNF+fps6S1fjxKT3XxENL65rFzH3/rzQ1ILlby7sbicCFyNZl5kbMn/fzMXZqJ+B7tler0epD67PrP32txzwEXXvV6HovAhiRq0af4cMcs1Z9L6+GE+iK5EyYOGGnvlbDybB6zLddzFH0C8fyoNF9teVwF9BzL+/6HW+Qyysk7j9YhusNYPbhCjPq0+j3n/6oB/dNz6vqm3SbuP8MI+N94tLgu77Z+UTM9Wlc0/3cLfoqofEzet51BXKJvyHGLTeA2WOdiqeVmWdwl9ZEAHGd1kgD4GdKEx3mcAnA49mMufE7qWln+Kom3oOEEEIIIYQQQgghhBBCyL/gDyWJtZN5N9yxAAAAAElFTkSuQmCC", "calf": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARUAAAIIAQMAAAB6gOh5AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAi9JREFUeNrtlz1u3DAQhR9lIZaBAFGdwtZJAh7DR3HJI+RG4VF0BHVRIYgutHK8FDUzkTbI3/ua3SXeDjk/JIcAIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEELIez4sHy5cjVZXvx4ug17QtIuBuhM0aAEA15Jc0wAAnkVNV/Ik09QAgBdJUzST26kAwF2WvqOx2CmOZb+dbse/c27fbjCuZw33nsZvFMd9bxVNp9oJprlaAF0WoaNr9oqmMcdZwKVvE4D0fbrJmvPRQs053CinGGSNK/ytMkycDfdLyTt5PeFYLg5p/Db1v2Su+lLSjWKn20ZgZy5J4w2aHxk549eUV86u752oaQx+jW+HTzDY8Qa/oqppTfHxhjsuin5pvk9vVoIQ59GQL32uef2SDPtd2MurnS6dq7G0ZmG+zT4N09m7acoTt9VE83qSHwRNPxvsJACYYy9ohiz9Jc04BABjH8UzPKr3xRT7ARjGIObmU4+nqNx4424kV+7gejyu7W/ZzseQvuIzHqTeGB5h0yYcOBPaYsdxoFY7B9RKj327e1DXtLrmUhQ+anNVaj89bNOe1epP+CXV4f141+NLdtTl9WyfK52N87zcybP6Jurd6ZymonsHaqMyvIlCKW2V2okWNFFdT7T0tAa/nOWNZux7z/daNp4cUN9H0c6QgAlRf3s2+GPOn7G0lX/jekwab3gvW/uNhL/L939UY+nH0AF4/D/jk/ZvTEIIWXgFw2drmZdI7XMAAAAASUVORK5CYII="}}, "ffront": {"w": 269, "h": 520, "base": "data:image/png;base64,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", "m": {"trap": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQ0AAAIIAQMAAABO+SllAAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAJxJREFUeNrt0rFNA0EQhtHvbESICB3RCpRCJ1CaS7mQ8EIHlo/AIjhktgD8XrIaafTvaDQFAAB3ZfpV77blU7X7HCa8VPt5mPJeXZ6HKedqOo9S9reSt+VD1TqN5n09Va3zIOXt+hwGS1uXqo/L3ymPLVXH7TCblkNz1fzz4Y2WpWPV12hz63U7J7cMAAAAAAAAAAAAAAAAAPBvfQP6YxZP3j6vbAAAAABJRU5ErkJggg==", "deltF": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQ0AAAIIAQMAAABO+SllAAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAARRJREFUeNrt1EFugzAQheHBRKKLSuEAkcoReoP2aDlZxVF8BC9ZINwVMEOeu6/0f6sBvQx4sGMGAAAAAP9GPap+dbfTWfaW9/LR68i7jXs52Swjn2f57S+Sv++86betZS+/6qq6dGZFdk++OlaUrVORm3tmMXuqhuZXKt3rOd2h1ll0Gd0H8POPDzpsZpOITLaJD3rpEtqPIhLm/2x0WfTyUxzY39/Rj8I+6iK7zL7hTXZxF4PbDcnkMOT27tzkLNRJ/7LqyNKYXWqMRR+S7CM5qUjYc0WMpQsbwIZNdIkReY626757jazxc6hDssR3+xGRyxqyiOTWAUuto1j4YwcAAAAAAAAAAAAAAAAAAAAAAAAA5RfGZUNpqy9yRAAAAABJRU5ErkJggg==", "chest": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQ0AAAIIAQMAAABO+SllAAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAWBJREFUeNrt1kFugkAYxfEHmsBOblBvIjeTo3GEHoHegCULwuvCqhX4Bk1s0sX/tyADecw3M46OEgAAAABgaZIkZUOcyNxL0nmKIzu7kQo7jhR2L53sJowc7EGy3f5+mv++qaS9svmLD5Hj9f4YRiRlyi/dBZH62ijD4dq2CttD1Mt9oPvUWNQsnuaLdpma9H6l5CxSSlJd3cqtRKqV6c8ix9XmckaLDh8i9f39MrG47k62Pa73kgVv5vNmFazo4oPJtmekJjHc/mz74TsQLN3XdqEuiPT3ZvvEcIPIsL70L/bydKRJRcqXCtXbe/dvh/vOddmODO8p1KYi/WxfpQuld123ueu65NAL224Ps6/RslA7pHrZ3X6ap6iXSZI1bk160nQ7I1ciljT+XBMnyXC9BpFO+rxe47PxsjxNYtajpMyJc1ofnSSdev73AAAAAAAAAAAAAAAAAAAAAAAA/D/fEFJy4fhx2NIAAAAASUVORK5CYII=", "bicep": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQ0AAAIIAQMAAABO+SllAAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAY5JREFUeNrt1j9OwzAUx/EkjWgm1JEF0SMwsrVH4QiMbFiIA3AEDsJQiYWNlYEhEgsbqVSJgIzNmPfiF5kusHw/U2v99PzfbVEAAAAAAAD8h0p8ntvtx6K5ac3IuROZIytSykRxYEXkUIq+tCK1HrwzIo2OrI05n0Q56dgaVZb59VKVfbGw5yE1RlsM4sss9vkqdRopJ7uppmoYy16pTQp2laDqlGmkHvflkkijhlXlO+rtyOjsrpP2ReFF5DO/LtENOy8itbOmLCLLYqcOg9nRaGUWSe9X8UMdhtgZVdQh2pgdvf/iru8XCcuhXxHpcuVifJGn5Wk435U5CXXx9huuvLHiGsnI/cTyD5Goqt8MWzY1lmBVCZd7bsCDFfnOv3V6A8yb8aXv68Y4jbtWRswHvp0ay1DlcSsT3alR5VZX6Y3lXKmv81efVAn6RfeHacTrbQxzl3R04fW6+LOkylZH4vVzUmU2ugAr4zkcRawfmzsdeXPZc1/yxwUAAAAAAAAAAAAAAAAAAAAA8Md+AOTOUqgvoDmoAAAAAElFTkSuQmCC", "obl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQ0AAAIIAQMAAABO+SllAAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAe9JREFUeNrtl79OwzAQxn1JIZVAohIIFiTKhMTEI/BGrAwI8ih9DMY+AiMDQ9gYOnRgCJDGDGeHJvb5isrG91vipF8uvs/nPzUGAAAAAAAAAAAAAAAAtma3a9H642ytTdGn/ZvSN0ai5No3xpKkmfrWldTdvPatVvzQKJZQX2Lu+HIr+kIf/IG8aeQoFKY8kLwF2QcS67OXo2TO3i+xL3aHvWteypgV7PsFG/e0kjO65GjVqWjMjeuDfRSjPPNdbioxSsFZ51ZOujGqu7sDCyOSQy+Zi5K8jFTUwBc3fIup6K6ZcK/rVznKuTHGmNVMno4Hjdpd492VJTWp8945XySsa3V397ykVGs34S65TBaJAZg5dxOSE75UsqTmu9U8EYUHlUrZuoJTIb12s5S70THqSfZ1d0lfPOiBr596eb/Lq5Qr758FLZRMjjmxZeJDR5Hq7nPmZ0ClzQBKWDeNvRZdvVMDMEw+tattEGUDyVjUW7cf2VqL0iY2Yb0vNJipySjigSCLrh1CFNqiuyPztwNgSkVCW31oHH/hl1FqXV509WLF41ZwBAkkbZeueNyykXji6VCu3W5FWIqSKmgEkmUQLtz4WvXkscHG535qU2eGe7eo4k8GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID/zTdShXJfu5YXUQAAAABJRU5ErkJggg==", "abs": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQ0AAAIIAQMAAABO+SllAAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAbRJREFUeNrt17FOwzAQBuA/pVIz0YipA1ItMbAyMlE/Ck+CvDHCI7Cx8gh+hEpMSCB5Y83AkEppjoUpiXymDhXD/22tTueL/TtqASIiIiIiIiIiIqJ/pPDn/a9mvc+n5sIpJVeVvVVKbImVMoo00sa7zACcxEvmI517JSUAuGhJBQA2/kSAg4mWGH0WoPlZLbaQV7tst/1v+huxt4XW5QuinfRrffeklLyXxUsdPenNppHPEO3yYYEzJbvSSOuVSLXS6ZEqjhEp6F2SUtdqXcxI9H4/y/B5xrOrldRadgOetgjR0ZYOWLjcV91C/Fris6xgTP+yDXa3surultosG2lE6twzsknHeJwSn5KXtNdh9r4EwCNowRx5rfbyErS87PBc77Thlq7w0RfK+u3SSrzHWh7uJSjBvC7V3TWPaslOP6PK6CdtjxTMtKsWJojUBOPWI63+7sL6/C5zraQ5bNzBVduLZD90mzZL/kJd2kJd9kKStlCbnxc3PMoDuvikcWulJAyv20xpcfAl8Voy9zLBQm3CLKIu1Kk//SDNDf/TEhERERERERERERERERERERHRZL4BYWVyqZerPcwAAAAASUVORK5CYII=", "fore": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQ0AAAIIAQMAAABO+SllAAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAnhJREFUeNrtlk+O0zAUxp9TCywx0kRiAavW4gCsWYAm3INDsOwCaKYgVpwBzS3YoDYtBygnYMKK2dXASBM6qcMiTWP7OZoLfL9NJOfL9/7ZSYgAAAAAAAAAAAAAAAAAABDnhC8Vh2ty99OdJGV3hA4kT+52yfitlOXyOExWBY9YeuYvlKL2XQQLlTZBsaOaKn/lDVnfRdIqrONEhOnqihWUexIlWM067Et9GigWSVdAMtT/OgtdEvXal1SUa2/h7DbMlppZGeQih4fUMrupmUtjgr4wSd7N8SDJq2pwY3au23AAcnJZuy6CzDr3JQ9M2Bf6FLhUU78g0SwmgeT+amtdl+S4OfoBTFQQ6EvoQg8z4Uv+Zmwzv/ID23HYOvHvW+O7jFn/5dPDtjtI7As+Iz9dRXM2gPn7rs/tZb/jx77bmYdAlTRsioV3AtKEKag89wNdX/3mpyTT3jlKi1BhTOm66JIHqnTqBfp+sWJzVKlwA+kzfgDqyq0oW3KFvXfiShr7jkkaUqp7PRGRtbXigfbtmFoXu+dnhHLpBBJiF3nfrmfSyaXmIyL6uXb3y67rpNfe86SXJPKqoEh7ncXRdhPJZbT57A4gJqHDkBIiIml0RGGVcdItFhFJU+u8l0zqWKCPTuvUYhqTSJU57xcTkyydV+TktoxJxu1y61JFJWLe56JlEZOYl6njEv20ut6zy6hktJk6GzP+hXZ6fvM1qhC/+vXmedylfTQhIkEDkg/HSKMf8Yrore1c7HJAUphO0lyYuET8ORZtB35Lyv7T8aiIS0710cUUQzZ9zAGFxG8oAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD6D4vDr/vTHmXaAAAAAElFTkSuQmCC", "quad": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQ0AAAIIAQMAAABO+SllAAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAA9pJREFUeNrtWL2SHDUQ/qSTbyegYAiJbpwROiRDxZPAG/AGN5D4MTBvQYTFE9ghEVZEEdlTFFUe1+nUBLMzNz/q1mJTBFR/yW7Nfts/0tfd0gAKhUKhUCgUCoVCoVAoFAqFQqFQKBQKhUKhUPy3ePLw9evVY7v63tStfPHwdWCsMFhTfNnnmuLqVh5gOKdpSfXTsWrlc1emrKyPbCxtIbcd5Wp5aDlK00+fj7ikrZkdnHrW0Vfd9PnxI8NQ7BzvY86RA80JDczinu5+Pq/H3WviYoluWcO+SGnwzffnZ4bNKE4/uSSJoZ/MRZ7iF+V6VnV+2s22Z6yMbewAoGu4WFrAT8sb2XDnP/s2so7Oe9QDgaM0Z0MR6MqUFqMrVMiaMqC1ACx88GVKt1rjyBRpC9wDyIKjmNJqp0r48tUdjQCQM9HAbKNdjHAtKCCPAPBLZmPpYF8CwG8GTGfwMFRrQf1ZL68lYX437ZVF4iim2PNWFFoWbRQchZIZe6wRNMNmn1aUvFRJIyS96OEjvmN2ANBGfMKJYd69ltvGPAuvC3zHxNjuJCoMG6YFLYn4rTDdpvE397MsKpPklhWmW+qjF/bIuWq4BGCSZyhSQgdrZe3+eo7R7ip2qx5zWx/CZtblS3ld3LYhbnsdfGHol6yMIqXr5XDPY6+J2y3YWRn8eqKXHc0Fx0ySNEXaAvCBnQEtADwTHaXu0lMQVSjk+aTzpMxOcOQeOoTg6FTRCy0rWws38VZGu+q9wqGxAcanSNcXnFS5UuthfgKuyyMIAJKZHH3Lh+tQbt92l2wEml0Sdnd88VMNkZCRmxZY6lJT6Q/EzwB0QNgNge2JDPgL+FESg99aZGIpnJTKB+tWmI3Xez2Vd9pLjqZtlA5Kq+VIjIxu39LdCBDR8/qFI7COXPGcZHf/dceOaA9aMMeVWZ233hElGKJMAx/LWDluFfd5N+2pdlXDTaa3GYbonmLFUciQKVZ6MJj+eFM7/Gc0AIJ83KLpghP4qVa/w/Zt4ZJlS/XKd++EOFRu8Ff0ijJO9OKN1HcjkNBVW7N0s8kY4rFey6M8ZH5MjH116T4D4PDuWWIpfbFWy9XI3+3DP3gVMUgUU7ES51qNsqMsWhnq/WW2Efn3Nad4k2Ao3lSSpr2RDSXFUqssyLvfdSl7iPUKQSwSZCAcl2aT0++4+kGOJf0BvJEp9x74syqG7C/Si0hp65R8qTBrlO7DrXTHSfMeVtIxb3uc4/2/knSNMtZfig6bl6LCcasWS6zcsuJl96MKJVS1a/nJtX6TeV2nKBQKhUKhUCgUCoVCoVAo/qf4Gxr7D1M3YXtLAAAAAElFTkSuQmCC", "adduct": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQ0AAAIIAQMAAABO+SllAAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAOtJREFUeNrt1MENgkAQheEHbALxonZAJ1qCJW1plkIJe5MDcb0vZAYVPJj/u0Emb2ZYQAIAAAAAAAAAAAAAAAD+RhWlUNyr55cHuyRcpbNdsqQo6XpJ0U4ZJF3NkpPfqE/SrbcbddJoT3+ZpEeyU6LUuSlVHsyUXLsbDf7SlVTLbvT0U1KlkO2Nmqwmuy9DcBoFf5bJL5Gi8tcv5nPhFN9PWXrC5UmvS5k2mcUriatSxp/Mcl+VkuT/PDYZd3BLxg0apY/GLR3Vxp+c0Tj/ILdpVGrVeCmT3yivmSXssgAAAAAAAAAAAAAA7OkFglMmA8tU5IoAAAAASUVORK5CYII=", "calf": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQ0AAAIIAQMAAABO+SllAAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAhNJREFUeNrtlr9u2zAQxj8yQqtR3TwUiIc+QNAlY41OfZ5MHQqUBfIgfRR16yNkFNAhq4cCIVCBzCAZMJnjnQBn6PD9FlvGx/vHu5MBQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgj5H3lTPPnzBzeuX/ZNycf1sx+aksN6+l3b0Yn9oS0ZpAOFpOtXh6qjG8PKKeOgSDocgAHozYxMR1+con+aEYGvLkfbUWhL/MZY7oGuKenhlt/mC5J2cJYkn1W5Rc5uBuYrtS4egO+UjGakTXVxeteJNfDK5Uh1mUVPRV283VL+dFX29SvXeKpK6i6xsiHcYEvyOs0bGnpL0u1+cVJCgpWcNUfjWrzOiiUNWrhhCSNqkuvl81j2YhGM2wHf6m4451P+E4F/149T09GELgAddlZGsQzlheQABKDt6DgtrTtYViojlWSPB7sZBuAnMLYlR+G9V0oipheC2kp8vzZFW7IT/FTXuHZB+GW2t+Jo7qWR89IsB3OOqhkQlwcuG1gvWdtgpSjdsjIn1VECgLxXwx0AIGmbwaeNSXvt8btUwdrKZG0G5wHgs2ZlTMJNlZIcAGBWZ7o3E5ykDKR12JkSHzSJywCSuhmOwb6P+3qjCrGMlpWIoL/Kgd4D+KtuBtili68yamJW1Wa4A5Aqd1flgaffAD78UNwuB25hSt5qjnL9N5EQQsgr8wz2Km+VFyoSkAAAAABJRU5ErkJggg=="}}, "fback": {"w": 272, "h": 520, "base": "data:image/png;base64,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", "m": {"trap": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARAAAAIIAQMAAACcqSM9AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAdVJREFUeNrtlz1Ow0AUhMdORFyAkpICKS44QEoiRcJHyRE4ACCXHANxkhXKQUyXgmILikWy/CicIGJ79zkhipCYr4mzGs372R+vAUIIIYScALtojsSN/1GSZYrkEnhWJNeIJ0oqc1fdKZIHV1klUAw8KZKybRzv3zlx4vRA+f65HBCog2FrJJ8rLlbvywRIFUmhu2TARJGkQI+iNZfMqbnkQKIHGoYlEWDisOQMFlFYkgCACUpmQNGagcZyETNtLphdl8EmoYDkHIBFlAcks/pnGUxFzFik9LuMNhUPcq/kZvuw9ErMj4NI2yRDryTv3JM7ku9Tbu2TRKvt08LrclFvAXz6e3c/rVv35rwur7beAC9rr8t4IFJMRUbG6+IeAaSQxHhdIiNib6W88k+jbBr3HlgvWd1ft+9BdogkyeB0lyQoyY+UCyUHvmFFnIj7baA/N43uBIHMSSuyv3UpjpKL7bA6sKLwS9gdZXmPxImEXcp+gRSXSneRDllHoFK/S/VIV7vXmbZPxx3T6oEK/b5rFInTK+pxye8xjVVrFjtcKk0i7UCD5sBHvFIDOTUXo5c4S/l5TQghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYSQ/8IXTBJ9173ZzyIAAAAASUVORK5CYII=", "deltR": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARAAAAIIAQMAAACcqSM9AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAASNJREFUeNrt1LFxwzAMhWFQ0V1cxSnTRSNkA2uzcJSMohEygkqXKn05xUwlAYifS3f/V0G6dyAF8mQGAAAAAI/3VL1+0ZHj7PWpysjp4vXnLCNt3cvSQrzz16HurFeRzsq+gT68D2VvNm71mxUVMbOPrRjMqogczA5bPYaOwXvzT2qtTXoh/7jII0POD7rLVY5ULtTM7FVERrN9u/Vul/1gpjCAHFm2Qp9zmsWxhaNOXaawYq+7+B0Nk/YuxexXDygutKbByEi4jPJ2l9bmeOyr7PLl5Vl3ud55Cl1+4gSq3O5ZTjFF0sF8y72kx2dxvcqaH9V215uLdxO55K6jiCw5MovIv5um9jLlyMKfHQAAAAAAAAAAAAAAAAAAAAAAAAAe5w91gUqDNj9bOgAAAABJRU5ErkJggg==", "lat": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARAAAAIIAQMAAACcqSM9AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAkxJREFUeNrtlzFy2zAQRVeQxmLhiZhJinRi4yaVb2CWPoa7tLlBcJNcBZXrHAFdijTsTGcYrguQtEjsAkic8r+GIOfr72KXWElEAAAAAAAAAADA/2Nvw/Xd6qm5vDm04fpel1TzwqqSupkWrSppokUkWRS1KmnrbVIR3IXrt0Fz2S2fNprEXIgVyeF1aXM7smq2X3hKk/lWcbl+Xd4rkqslWdbS3S+rUUvX2Pnuj1o6N69+qz16mBdqA2jZaqdKPu2mZw+9InEf5463WnXPQ6jHfmCvBTJTOZ7IKy5HPgeXn6w18gM/hvp850YJdEOfQ7b+2WltbOcX85e2ozs31+6k7uj2x7T4qtaFw05OrNdlOsw1UeLANoK5dAIaokSgutClTUqqzDQ8M/fhpLHWgG51rLVAZjsW5HRN+n520HLpozEjutr0xo9htydmzqRbZwI1cbcvJYPcx61LFXVx/Y3FzD0RM48pl0NU/1y1t49GWbR9sIvfB3HAk5ouExHZqswlLWnrMhd97tqyQKWS/i0urjBQ99Z0/Rysy/84yQTqcwOG6cjrmSq4DLlAvOQtS7rojZNcxpIdcU4yENlNs0y+JCYunKP0mPJEd+shJXXapwINJH2Hb10cUUeJQGO+1TtmItrzoLtwSV2YiEZKuMgn1sSN5k3Ca4kbBC/xHHUJiZfOrcmfECOF8NlcfMqlK6iLF4Tipl1C0ucDVU4Q/rVLyftihfFhKP/arbiK/9cAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAPvAChCJndNk5ZdAAAAABJRU5ErkJggg==", "tri": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARAAAAIIAQMAAACcqSM9AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAX9JREFUeNrt1j1OxDAQhuGx12KDhEQOQJGDUOQQHCjiVnQ5CQo0tFtaKEro4r+xnKV+nyrKfjt27Il3RQAAAAAAAO7zEF1fomsbLh/j/KxG+kr1KDLE9wctcpEp3HZXLeLGuMrTpES6dAajEnlOV2BQIslsu+j5QmScmg+9Jfddp0TSIrtSxZi0ulOqrLUZHFfWSnuPUqaMuCwytap4EzJHpPPtubh0Zeb2dMNWH5H+Fn++yol+CTtv1W0RkaWsMki765Ys05eRfo4D0eRdKDyqNarrsqmr+5l2ZrEIIvtH3FNm+/Flld+0XbTVfUurvpSRvUtfgNEp61J7JnvML3sF9nKgVe59AyZ5LyJefKNKWW1uDaQcqttNbncP9FUMtNS6O/72ond37TiMW9OqD5H0rm3/CFm1hojv/b/O3dSqnbt7a06XrGGMv7YG2pWj2WRtN5VtaLKNflWmm0W+T5wvym/AXNlF/S/Ayc0DAAAAAAAAAAAAAAAAAAAAAOC8P1jERJToHaCeAAAAAElFTkSuQmCC", "lowb": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARAAAAIIAQMAAACcqSM9AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAQtJREFUeNrt1bFtwzAQheFHmgVLjaARvEG0WTRaRkiZ0ghcuFSRgggMM10KkdFToCrI/5WHh6NPPMkSAAAAAAAAAAD4Q8amEteF4byupHVh0qvromwPmpONyP7c4COdSvQHt6XgIilrPj5RlqbjXYYdE5VmHWK7LoPrku1BUxvqTJTMhLXU++HnEvzlR+1ZhmYbYmeaeTOS9x203oZoL7rbZdyMjDu7DEcvYOpMHn/9Gau1PNfiu6StSPA/t0qS7v7R3TYjNxV3AZ/fp/0YqZIe/lX7MJGLtJjIIl3M21n0EswlnZYnt1KPZuYmUpuZdWo+ZO9Xt7vLG3/+AAAAAAAAAAAAAAAAAAD8R1/9uyj9dqlVRwAAAABJRU5ErkJggg==", "fore": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARAAAAIIAQMAAACcqSM9AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAjpJREFUeNrtlrtuFDEUho89I3aKFKZLgxg6yi0pIJkiD5KOljIVGiGKPESU56BAZOAFeAKIU0EDa2iYBI9NMTdfzlIiIf1fs7dP52Ife5YIAAAAAAAAAAAAAAAAAAD/JU3yucqVbnqV02tJal80ubx7HP+wpTpRFD1JKhFpFEltrBykiSoSJlY+yES538qkyBs6aCKlrklnndSRcpe1akioSDlZV2qiT795flkkUUSxexNFOachUTzN1U2Kztfd0UmoCEUPE2PTpavrTpPVpS39DD8WVxc+jWI/fo+jfMtnoL0NlZLu0ihWdPHSdSU3TG2gVFzPbRlG8VQ5ZrybMFGbCT4ZKcUOt4ubbm1W62FSS811VAdKTdRnJ035MIolMlkMK1WgSN9kho47arhKqkgpXZsNlXHiPFCyWR73NuTX4DNjY/1ZqNzmSmG9XROJSuaKk1PysRbTu73jMtfETJQX3YM1itTGckGC26K43uXrT8dXn6NhYBStxVpESeaGu3jDbdQdYxgT31KM09dj2+W4p+37XLH9YRClO+amW/Wrojy3uN6Oc7T3HBFRFWyjd5ZTXlbruTgaDKc8/a3XRI5VtFOLctRr9kH0ulpHir1d6EfwfvjCdrR5th7RYcdGKS7tnEi46789aef7hcNtF0X271jFP3q1RCkv+BRn8YHlUGJWStPwyttlp61/wStfl0Tunt7T7qdZ8ad7EhmL/18AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP4ZfwBDCJtnMrSYGwAAAABJRU5ErkJggg==", "obl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARAAAAIIAQMAAACcqSM9AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAK9JREFUeNrt1D0OgjAABtCCDMRFjsBN4GgcxaN4FEdGRhejA0ggoYCamJi8t/QnH1/bhRAAAAAAAAD4N9kwJs10N50ujkub81Wy2J2uHbgUaXa3hHozkq+01LsPKspopNjx6HL/i+KRV0lZfNMy3jePRurw4XVnHl0/VrftliwWScIbd0njkW4rP86vKwed+6FNYm8+jF9Xs+1p4+kyzNq7/w4AAAAAAAAAAADALz0B7+UNNhlYb5AAAAAASUVORK5CYII=", "glute": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARAAAAIIAQMAAACcqSM9AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAcVJREFUeNrt1jFum2AYxvE/xKodqUq8dakER8iYLRyhR8gRegSOkqnn4AiZOzFUiruhSpWciPB0wMTG5qVpVGV6fgOyrcfv+/LxgQAzMzMzMzMzMzMzMzMzM5tw2QKQqD78NT38cnVWAVywDquo/3umNqqS0P89H9dOx5+bl/B0ZAE1QA1lEFlBAbAZT5iO581quPy+i05E1jzdruHqU0k+7n/gZ/kIxYcqbJTzjQWUyZdw5W6UqQXpQU1QpVBOSgIf4zPqKhJSOGcVRX7vTiAtw6v4IKlcSsq2UZUNUKyAr+Es9/0CwvUiitxBv66fgyqJCnaZi2DapJOk5kbSYxs06voFBM6icZ93m+ZoYQ4jT8B4w01tzGGsKog0+9xtENlMn2l6cur9fRlE7vcft8HaZXpRzzWanyV/5bjDLfXmRsU/NVq9vdH7Rrq/R/QOs1TT++WkSvt/ZilfWSV6HNbTG/u0SjUXafYt5u+Aeq7KFqBuJrvtLCWpWkpSVKUFqNrjy52MHnZAknSgNKgi4Bkd76v0aO3b4Rg/GurhGFRp4G44Rg/n/k1AXXyNVPwAWP/yS5iZmZmZmZmZmZmZmZmZmZkZwB9hboo+RYmL5AAAAABJRU5ErkJggg==", "ham": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARAAAAIIAQMAAACcqSM9AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAo9JREFUeNrtmD2O2zAQhR8pwVYRYFVuqWOkSniU7XKKIESatDlBjhKwSlofYAsFSBlgWQQBAwhiCtmGJQ+HXqRa4H2NbOGZM8P5IWGAEEIIIYQQQgghhBBCCCGEEEIIIYQQ8lJpC++t+BHGi+87+ZeXn03d0AonS7zs+oWkf6ahoSrpRlninrWK5ssejd+4vpXc+9ZVVhmB14pkAO4A7L22SvMZAN4pkuanA4DuS1nyqltqwviSpD+F6lyxGodl2yOGoWTI9VLSxQTErijxx+wNN9RLW5OEJRFi8yD0ADAkq9RLEqrLlipWlpxC9X1RYi+syO5GANOtfRTrkl6R+B2ArBuydV/m0+6FkiQcZZdzRFrZ1oOey5J0jqbTh61vbp1SXpVMyiot0GQ1wuk4n5sbfSmnseLLDIRFlFRDb5dHViTuav8ld7tNAuwqf2EWUrmtl1l1Nx+/ZqUD7FlpqrvbrbZvK3ms9ZGr5ej90uy+snUJeKi0Wg94xDkVJAHbRiyNoGGz9npinu3FgiTXC/M033y05Yii1NZyB0xj0d3hmJ5daZWIUboMbQ3tAL/ZPCuNg7gSWeEYUQ0laX7Y6gRa3xjy979/0HzNd1lz19R8mZDrc9gAQMpKTy9F4YoRZdwDwBsMSqbnFudRVZC00j6L57TWsB+kGl5LPi6PX9rczVVDsPk6B2uJ8eb6WCtMqaIkO+yvT7rtMWEA/J41Qx61VRBq5/RiYErN/51q4n3L1rvDrqu7fwJcnLyyLz+SPjERwoDK8Zku+6BgaEwAJvXSFpcZNwYt6G/Xga9SdtiHETjEcKglIGnpaJoW5tNekxjjgZ16Y8wW1fKeb7vvzvzfgBBCCCGEEEIIIYSQl8w/hlmbUH6fTEUAAAAASUVORK5CYII=", "calf": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARAAAAIIAQMAAACcqSM9AAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAl5JREFUeNrtlzGO1EAQRb+9hjXROlwhJDok3JAAyQ4JOcIegRtshxwKaQ0n2BtgIQ5gkdBijYvAs4E93dU90xYi+C8Z2frzq6qnplwGCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCyP/GhV0+n6/ulqurbvl4oUgONGFJZXxfKH1fN1YJdAMAG69qffn+AcCHq3CgugYAfFLO5cpNAOCkjxRdQMmleVYs90z06BA73VK7Nkd5nB+oKjVJmeJij7vh5FwmAKgLPVAHQPKK7jyde0a6la8bthWZvX4jAHW+i9H08igj0Iq4aCC7T0VV7HTVdEUc0IpMYRe3/N77pNsH5YX8EgeItFM8UJmZS7U9/uNcJkCknaOS+/lEl9LXkN0+zZAgCeYiCQ8+eZQJhaj9UvncPFNqt4qyJHY+JDvtEGiGy3HpJTGQBcag5Wt35wBxd0PQZXxKMyxxYw/Aur4PTpRpGABg/PYl6PKnGwFg+B4emg0uHdACt0GXN/jtIv15DdwCzaaiFa8QLdq/nqwkP9NdcOoKUGorkhYovG4563sUbF1uYoG6RVUn5GJzzmUyS6gm6z89eyfadmvujx/mJ5/LYYTPyBnwcu4gw2aoDsD1egJtXOyOQ1Vd2r761g9vIBeVqIt1kVzRqEiGVJdKldghMZdBk8TfScaUdM122z39/eipa/u8fnH7dZ1pVIlJcGn2yqWLSOp/uOJYVVInuAiA2ahraBMNtFdF7qy3CU/Xfc4dqhfjR+BtG3dR993Z95f1uLhZTWYwAN5tEtxMuR7Ayx95RROSzV/G3ZvWGTRl4AAAAABJRU5ErkJggg=="}}};
function bodyFig(sx,back,L,up){
  const B=BODY_IMG[(sx==='m'?'f':'m')+(back?'back':'front')];
  return '<div class="bdy" style="aspect-ratio:'+B.w+'/'+B.h+'"><img src="'+B.base+'" alt="">'+Object.keys(L).filter(k=>L[k]&&B.m[k]).map(k=>'<i class="bdy-m l'+L[k]+(up?' up':'')+'" style="-webkit-mask-image:url('+B.m[k]+');mask-image:url('+B.m[k]+')"></i>').join('')+'</div>';
}
const AM_SEX={cami:'m',fer:'m',vale:'m',sofi:'m'};
/* Tu cuerpo en Amigos: lo eliges aparte en Amigos → Configuración. Tu sexo del perfil nunca se comparte. */
const amCuerpo=()=>(Am.d&&Am.d.priv&&Am.d.priv.cuerpo)||S.cuerpoPrev||(S.user&&S.user.sex)||S.sexPrev||'h';
const amSex=u=>u==='yo'?amCuerpo():((Am.d&&Am.d.sexos&&Am.d.sexos[u])||AM_SEX[u]||'h');
S.dsVw={};
document.addEventListener('click',e=>{ const v=e.target.closest('[data-dsvw]'); if(v){ const [id,b]=v.dataset.dsvw.split('|'); S.dsVw[id]=b==='1'; openDsVer(id); } });
const DS_MUS={prsq:{quad:3,glute:3,adduct:2,ham:1,lowb:1,abs:1,calf:1},prbp:{chest:3,deltF:2,tri:2,abs:1,fore:1},prdl:{ham:3,glute:3,lowb:3,trap:2,fore:2,lat:1,quad:1,abs:1}};
const EX_MUS=[[/sentadilla|prensa|zancada|b[uú]lgara|step|subida/i,{quad:2,glute:2,adduct:1}],[/peso muerto|puente|hip/i,{glute:2,ham:2,lowb:1}],[/press de pecho|press de banca|flexi/i,{chest:2,deltF:1,tri:1}],[/remo|jal[oó]n/i,{lat:2,deltR:1,bicep:1,trap:1}],[/press de hombros/i,{deltF:2,tri:1}],[/plancha|bicho|pallof|perro/i,{abs:2,obl:1}],[/talones/i,{calf:2}],[/curl/i,{bicep:2}],[/tr[ií]ceps|fondos/i,{tri:2}]];
const MUS_NOM={quad:'cuádriceps',glute:'glúteos',ham:'isquiotibiales',lowb:'zona lumbar',chest:'pecho',deltF:'hombros',deltR:'hombro posterior',tri:'tríceps',bicep:'bíceps',lat:'dorsales',trap:'trapecio',fore:'antebrazos y agarre',abs:'abdomen',obl:'oblicuos',adduct:'aductores',calf:'pantorrillas'};
function dsBodyLv(x){
  const FULL={quad:2,glute:2,chest:2,lat:2,deltF:1,deltR:1,ham:1,abs:1,tri:1,bicep:1};
  if(DS_MUS[x.k]) return {L:DS_MUS[x.k],Lr:DS_MUS[x.k],nota:''};
  const sc={}; let n=0;
  Object.entries(S.lg.d).forEach(([nm,h])=>h.forEach(s=>{ if(s.f<x.ini||s.f>x.fin) return; const m=EX_MUS.find(([re])=>re.test(nm)); if(!m) return; n+=s.s.length; Object.entries(m[1]).forEach(([k,v])=>sc[k]=(sc[k]||0)+v*s.s.length); }));
  if(!n) return {L:FULL,Lr:FULL,nota:'Aún no anotas series en este desafío: así se repartirían con tu rutina de cuerpo completo.'};
  const mx=Math.max(...Object.values(sc)), L={}; Object.entries(sc).forEach(([k,v])=>L[k]=Math.max(1,Math.ceil(3*v/mx)));
  return {L,Lr:FULL,nota:'Tu cuerpo se pinta según las '+n+' series que anotaste durante el desafío.'};
}
function dsBody(x){
  const f=x.con[0], r=dsBodyLv(x), kg=x.unit==='kg', a=Am.dsVal(x,'yo'), b=Am.dsVal(x,f);
  const sum=ks=>ks.reduce((t,k)=>t+(r.L[k]||0),0);
  const back=S.dsVw[x.id]!==undefined?S.dsVw[x.id]:sum(['deltR','lat','tri','lowb','glute','ham'])>sum(['deltF','chest','bicep','abs','obl','quad','adduct']);
  const per=(u,v,L)=>{ const up=kg&&v>0; return '<div class="ds-per">'+bodyFig(amSex(u),back,L,up)+'<p class="ds-pn">'+amAv(u)+'<b>'+Am.nombre(u)+'</b></p><span class="ds-up'+(up?' on':'')+'">'+(kg?(up?'⬆ +'+dsNum(v)+' kg':'Aún no sube'):dsNum(v)+' '+x.unit)+'</span></div>'; };
  const prim=Object.keys(r.L).filter(k=>r.L[k]===3).map(k=>MUS_NOM[k]), sec=Object.keys(r.L).filter(k=>r.L[k]===2).map(k=>MUS_NOM[k]);
  return '<div class="ds-vis"><div class="ds-lblrow"><p class="ds-lbl" style="margin:0">💪 Qué trabajan</p><div class="ds-tg" role="group" aria-label="Vista del cuerpo"><button type="button" data-dsvw="'+x.id+'|0" aria-pressed="'+!back+'">Frente</button><button type="button" data-dsvw="'+x.id+'|1" aria-pressed="'+back+'">Espalda</button></div></div>'+
    '<div class="ds-pair">'+per('yo',a,r.L)+per(f,b,r.Lr)+'</div>'+
    '<div class="ds-leg">'+(kg?'<span><i class="up"></i>Subió de peso</span>':'')+'<span><i class="l3"></i>Principal</span><span><i class="l2"></i>Secundario</span><span><i class="l1"></i>Apoyo</span></div>'+
    '<p class="ds-cap">'+(prim.length?'<b>Principal:</b> '+prim.join(', ')+'. ':'')+(sec.length?'<b>Secundario:</b> '+sec.join(', ')+'. ':'')+(kg?'Los músculos se pintan de rojo cuando esa persona ya le subió peso a su récord. ':'')+r.nota+'</p></div>';
}
/* Días entrenados durante el desafío, total y racha */
function dsStreak(x){
  const f=x.con[0], rc=dsRival(f), h=hoyISO(), days=[], W=['D','L','M','M','J','V','S'];
  for(let d=new Date(x.ini+'T12:00:00'), e=new Date(x.fin+'T12:00:00');d<=e&&days.length<14;d.setDate(d.getDate()+1)) days.push(isoD(d));
  const set=u=>new Set(Am.d.dias[u]||[]), meta=Am.dsModo(x)==='metaDias'?x.meta:null;
  const row=(u,col)=>{ const s=set(u); return amAv(u)+days.map(dd=>{ const on=s.has(dd); return '<span class="ds-c'+(on?' on':'')+(dd>h?' fut':'')+(dd===h?' today':'')+'"'+(on&&col?' style="background:'+col+';border-color:'+col+'"':'')+(on?' aria-label="Entrenó"':'')+'>'+(on?'✓':'')+'</span>'; }).join(''); };
  const sy=set('yo'), d=new Date(); if(!sy.has(h)) d.setDate(d.getDate()-1); let racha=0; while(sy.has(isoD(d))){ racha++; d.setDate(d.getDate()-1); }
  const wk=[...sy].filter(dd=>dd>=diasAtras(6)&&dd<=h).length, a=Am.dsVal(x,'yo'), b=Am.dsVal(x,f);
  return '<div class="ds-vis"><p class="ds-lbl">🔥 Días entrenados</p><div class="ds-wk" style="grid-template-columns:28px repeat('+days.length+',minmax(0,1fr))"><span></span>'+
    days.map(dd=>'<span class="ds-h">'+W[new Date(dd+'T12:00:00').getDay()]+'<br>'+(+dd.slice(8))+'</span>').join('')+row('yo','')+row(f,rc)+'</div>'+
    '<div class="ds-tot"><div><b>'+a+(meta?'/'+meta:'')+'</b>Tú'+(meta?'':' · de '+days.length)+'</div><div><b>'+b+(meta?'/'+meta:'')+'</b>'+Am.nombre(f)+'</div><div><b>'+(racha?'🔥 '+racha:'0')+'</b>'+(racha===1?'día seguido':'días seguidos')+'</div></div>'+
    '<p class="ds-cap"><b>Esta semana entrenaste '+wk+' de 7 días.</b> '+(a>b?'Vas '+(a-b)+(a-b===1?' día':' días')+' adelante.':a<b?Am.nombre(f)+' va '+(b-a)+(b-a===1?' día':' días')+' adelante: ¡todavía puedes alcanzarle!':'Van empatados.')+'</p></div>';
}
function dsVisual(x){ const m=Am.dsModo(x);
  if(m==='dias'||m==='metaDias') return dsStreak(x);
  if(x.unit==='km'||x.unit==='m'||(m==='min'&&/^q?run/.test(x.k))) return dsRoute(x);
  if(x.sp==='gym'&&!x.rapido) return rkDuel(x);
  return ''; }
/* ---------- Rangos por músculo: según los kilos que subes con cada parte del cuerpo ---------- */
const RK=[['Hierro','#C9CED6','#7D8590','#3E444C'],['Bronce','#F2B58A','#B8693A','#5E2F14'],['Plata','#FFFFFF','#BFC9D4','#6F7C8A'],['Oro','#FFE89A','#E6B422','#8A5A00'],['Rubí','#FF9AA8','#E0243F','#6E0A1A'],['Esmeralda','#9BF2C2','#22B566','#0B5A30'],['Diamante','#E3F6FF','#6EC6FF','#2563B8'],['Campeón','#E2C9FF','#9B5CF6','#4B1D9E'],['Simétrico','#FFE89A','#4F8BFF','#1E3A8A']];
const rkCol=i=>i===2?'#AEB8C2':RK[i][2];
/* Kilos desde los que empieza cada rango (Hierro → Simétrico), por grupo muscular */
const RK_TH={pierna:[1,15,30,50,70,95,125,160,200],torso:[1,10,20,32,45,60,80,100,125],hombro:[1,6,12,18,25,32,40,50,62],brazo:[1,5,10,15,20,26,33,42,52]};
const RK_GR={quad:'pierna',glute:'pierna',ham:'pierna',adduct:'pierna',lowb:'pierna',calf:'pierna',chest:'torso',lat:'torso',trap:'torso',deltF:'hombro',deltR:'hombro',abs:'hombro',obl:'hombro',bicep:'brazo',tri:'brazo',fore:'brazo'};
/* Cuánto del peso de cada ejercicio cuenta para cada músculo (1 = principal) */
const RK_EX=[[/hip|puente/i,{glute:1,ham:.5}],[/peso muerto/i,{ham:1,glute:1,lowb:1,trap:.5,fore:.25,lat:.3,quad:.3,abs:.2,obl:.15}],[/sentadilla|prensa|zancada|b[uú]lgara|step|subida/i,{quad:1,glute:1,adduct:.6,ham:.3,lowb:.3,abs:.2,obl:.15,calf:.3}],[/press de hombros|militar/i,{deltF:1,tri:.4,trap:.3}],[/press|flexi/i,{chest:1,deltF:.5,tri:.4}],[/remo|jal[oó]n|dominada/i,{lat:1,deltR:.5,bicep:.4,trap:.5,fore:.2}],[/curl/i,{bicep:1,fore:.4}],[/tr[ií]ceps|fondos/i,{tri:1}],[/talones|gemelo/i,{calf:1}],[/face pull|p[aá]jaro|posterior/i,{deltR:1}],[/laterales/i,{deltF:.8}]];
const RK_DEMO={cami:{'Hip thrust':140,'Sentadilla':95,'Peso muerto':105,'Press de banca':32,'Remo':38,'Press de hombros':16,'Curl':10,'Elevación de talones':60},
  mati:{'Sentadilla':140,'Peso muerto':175,'Press de banca':110,'Remo':90,'Press de hombros':55,'Curl':26,'Tríceps':35,'Elevación de talones':130},
  joaco:{'Sentadilla':70,'Peso muerto':90,'Press de banca':62,'Remo':50,'Press de hombros':26,'Curl':14,'Elevación de talones':60},
  vale:{'Sentadilla':45,'Peso muerto':55,'Hip thrust':70,'Press de banca':22,'Remo':25,'Press de hombros':10,'Curl':7}};
/* El peso más alto que cada persona ha subido por ejercicio */
function rkLifts(u){
  if(u!=='yo') return (Am.d&&Am.d.rangos&&Am.d.rangos[u])||(MODO_PREVIEW&&RK_DEMO[u])||null;
  const L={}, put=(n,p)=>{ if(p>0) L[n]=Math.max(L[n]||0,p); };
  const LN={lSq:'Sentadilla',lBp:'Press de banca',lRow:'Remo',lDl:'Peso muerto',lOhp:'Press de hombros'};
  Object.entries((S.user&&S.user.lifts)||{}).forEach(([k,p])=>{ if(LN[k]) put(LN[k],+p); });
  Object.entries((S.lg&&S.lg.d)||{}).forEach(([nm,h])=>h.forEach(x=>(x.s||[]).forEach(st=>{ if(st.r>0&&!isBW(nm)) put(nm,+st.p); })));
  return L;
}
function rkDe(u){
  const L=rkLifts(u), R={T:{},kg:{},i:-1,p:0}; if(!L) return R;
  Object.entries(L).forEach(([nm,p])=>{ const m=RK_EX.find(([re])=>re.test(nm)); if(m) Object.entries(m[1]).forEach(([k,w])=>{ R.kg[k]=Math.max(R.kg[k]||0,Math.round(p*w*10)/10); }); });
  if(u==='yo') (S.rkMk||[]).forEach(mk=>{ const pt=RK_PARTE[mk.parte]; if(pt) Object.entries(pt[1]).forEach(([k,w])=>{ R.kg[k]=Math.max(R.kg[k]||0,Math.round(mk.p*w*10)/10); }); });
  let sum=0, n=0;
  Object.entries(R.kg).forEach(([k,v])=>{ const t=RK_TH[RK_GR[k]]; let i=-1; t.forEach((x,j)=>{ if(v>=x) i=j; }); if(i<0) return; R.T[k]=i; n++; sum+=i+(t[i+1]?Math.min(1,(v-t[i])/(t[i+1]-t[i])):0); });
  if(n){ const a=sum/n; R.i=Math.min(8,Math.floor(a)); R.p=R.i===8?1:a-R.i; }
  return R;
}
/* Insignias de rango (SVG propio) */
function rkEmb(i,sz){
  const box='<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 40 40" aria-hidden="true">';
  if(i<0) return box+'<circle cx="20" cy="21" r="11" fill="none" stroke="#4A535C" stroke-width="2.5" stroke-dasharray="3 3"/></svg>';
  const hi=RK[i][1], b=RK[i][2], lo=RK[i][3], g='rkg'+i;
  const sh=['20,7 33,32 7,32','M11 10 H29 V20 C29 27 24 31 20 33 C16 31 11 27 11 20 Z','20,6 33,20 20,34 7,20','20,7 32,16 28,32 12,32 8,16','20,6 32,13 32,27 20,34 8,27 8,13','15,7 25,7 32,14 32,26 25,33 15,33 8,26 8,14','12,10 28,10 33,17 20,34 7,17','20,6 24,13 32,12 28,20 32,28 24,27 20,35 16,27 8,28 12,20 8,12 16,13',''][i];
  const shape=i===8?'<circle cx="20" cy="21" r="11" fill="url(#'+g+')" stroke="'+lo+'"/><circle cx="20" cy="21" r="14" fill="none" stroke="#E6B422" stroke-width="2.4"/>':
    (sh.charAt(0)==='M'?'<path d="'+sh+'"':'<polygon points="'+sh+'"')+' fill="url(#'+g+')" stroke="'+lo+'" stroke-width="1.2" stroke-linejoin="round"/>';
  const wing=i>=1?'<path d="M10 14 C4 15 1 20 2 26 C4 23 7 22 10 22 Z M30 14 C36 15 39 20 38 26 C36 23 33 22 30 22 Z" fill="'+b+'" opacity=".85"/>':'';
  const crown=i>=6?'<path d="M14 6 L16 1.5 L18 4.5 L20 0.5 L22 4.5 L24 1.5 L26 6 Z" fill="#F2C744"/>':'';
  return box+'<defs><linearGradient id="'+g+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+hi+'"/><stop offset=".55" stop-color="'+b+'"/><stop offset="1" stop-color="'+lo+'"/></linearGradient></defs>'+wing+shape+crown+
    '<path d="M20 15.5l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="'+lo+'" opacity=".6"/></svg>';
}
/* Cuerpo pintado: cada músculo con el color metálico de su rango */
function rkFig(sx,back,T,foco){
  const B=BODY_IMG[(sx==='m'?'f':'m')+(back?'back':'front')];
  return '<div class="bdy rk-bdy" style="aspect-ratio:'+B.w+'/'+B.h+'"><img src="'+B.base+'" alt="">'+Object.keys(T).filter(k=>B.m[k]).map(k=>'<i class="bdy-m rk-m'+(foco&&!foco[k]?' dim':'')+'" style="--a:'+RK[T[k]][1]+';--b:'+RK[T[k]][2]+';--c:'+RK[T[k]][3]+';-webkit-mask-image:url('+B.m[k]+');mask-image:url('+B.m[k]+')"></i>').join('')+'</div>';
}
/* Foto con anillo: el color es el rango general y lo lleno es cuánto falta para el siguiente */
function rkAv(u,r){
  const c=r.i>=0?RK[r.i][2]:'#4A535C', pct=r.i>=0?Math.max(8,Math.round(r.p*100)):0;
  return '<span class="rk-ring" style="background:conic-gradient('+c+' '+pct+'%,rgba(127,127,127,.22) 0)" role="img" aria-label="'+Am.nombre(u)+': '+(r.i>=0?'rango '+RK[r.i][0]:'sin rango')+'">'+amAv(u)+'<span class="rk-emb">'+rkEmb(r.i,26)+'</span></span>';
}
const rkTag=r=>'<span class="rk-tag" style="color:'+(r.i>=0?rkCol(r.i):'var(--ink-soft)')+'">'+(r.i>=0?RK[r.i][0]:'Sin rango')+'</span>';
const rkTg=(attr,back)=>'<div class="ds-tg" role="group" aria-label="Vista del cuerpo"><button type="button" '+attr+'0" aria-pressed="'+!back+'">Frente</button><button type="button" '+attr+'1" aria-pressed="'+back+'">Espalda</button></div>';
const rkLeg=only=>'<div class="rk-leg">'+RK.map((t,i)=>only&&!only.has(i)?'':'<span>'+rkEmb(i,34)+'<small style="color:'+rkCol(i)+'">'+t[0]+'</small></span>').join('')+'</div>';
S.rkBack=false;
/* Marcas: al anotar una nueva marca se pregunta de qué parte del cuerpo es, y cuenta para el rango de esos músculos */
const RK_PARTE={pecho:['Pecho',{chest:1,deltF:.5,tri:.4}],espalda:['Espalda',{lat:1,trap:.5,deltR:.5,bicep:.4,lowb:.3}],hombros:['Hombros',{deltF:1,deltR:.6,trap:.3,tri:.3}],biceps:['Bíceps',{bicep:1,fore:.4}],triceps:['Tríceps',{tri:1}],piernas:['Piernas',{quad:1,adduct:.6,ham:.6,glute:.5,lowb:.3,calf:.3}],gluteos:['Glúteos',{glute:1,ham:.5}],abdomen:['Abdomen',{abs:1,obl:.6}],pantorrillas:['Pantorrillas',{calf:1}]};
const RK_PARTE_LBL=Object.fromEntries(Object.entries(RK_PARTE).map(([k,v])=>[k,v[0]]));
const DS_PARTE={prsq:'piernas',prbp:'pecho',prdl:'espalda'};
const RK_MK_KEY='newen.v3.marcas';
S.rkMk=(()=>{ try{ const x=JSON.parse(localStorage.getItem(RK_MK_KEY)); if(Array.isArray(x)) return x; }catch(e){} return []; })();
function rkMkSave(){ try{ localStorage.setItem(RK_MK_KEY,JSON.stringify(S.rkMk)); }catch(e){} try{ RkG.subir(); }catch(e){} }
function openRkMarca(){ S.amSheet='mk'; const ult=S.rkMk.slice(0,4);
  openSheet('<h3 class="sim-h" id="nwTecTitle">🏋️ Nueva marca</h3><p class="sim-sub">Anota el peso más alto que subiste. Cuenta para el rango de esa parte del cuerpo.</p>'+
   '<p class="rw-label">¿De qué parte del cuerpo es?</p>'+radios('rkParte',RK_PARTE_LBL,'')+
   '<p class="rw-label">Ejercicio <small>(opcional)</small></p><label class="sr-only" for="rkEj">Ejercicio</label><input id="rkEj" class="am-search" style="margin:0" placeholder="Ej: press de banca" maxlength="40">'+
   '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><label><span class="rw-label" style="display:block;margin:0 0 4px">Kilos</span><input id="rkKg" class="am-search" style="margin:0" inputmode="decimal" placeholder="kg"></label><label><span class="rw-label" style="display:block;margin:0 0 4px">Repeticiones</span><input id="rkRep" class="am-search" style="margin:0" inputmode="numeric" placeholder="1"></label></div>'+
   '<p class="form-error" id="rkMkErr" style="min-height:0;margin-top:6px"></p><button type="button" class="btn btn-primary btn-block" style="margin-top:12px" id="rkSave">Guardar marca</button>'+
   (ult.length?'<p class="rw-label" style="margin-top:18px">Tus últimas marcas</p>'+ult.map(m=>'<div class="rk-row"><span class="t"><b>'+RK_PARTE[m.parte][0]+(m.ej?' · '+m.ej.replace(/[<>&"]/g,''):'')+'</b><small>'+fCorta(m.f)+'</small></span><span class="k">'+dsNum(m.p)+' kg × '+m.r+'</span></div>').join(''):'')); }
document.addEventListener('click',e=>{
  if(e.target.closest('[data-rkmk]')){ openRkMarca(); return; }
  if(!e.target.closest('#rkSave')) return;
  const parte=amSel('rkParte')[0], p=parseFloat(String($('#rkKg').value).replace(',','.')), r=parseInt($('#rkRep').value,10)||1, err=$('#rkMkErr');
  if(!parte){ err.textContent='Elige de qué parte del cuerpo es la marca.'; return; }
  if(!(p>0)||p>500){ err.textContent='Escribe los kilos, por ejemplo 40.'; return; }
  const antes=rkDe('yo').T; S.rkMk.unshift({f:hoyISO(),parte,ej:$('#rkEj').value.trim(),p:Math.round(p*10)/10,r}); rkMkSave();
  const desp=rkDe('yo').T, sube=Object.keys(RK_PARTE[parte][1]).find(k=>desp[k]!==undefined&&desp[k]>(antes[k]!==undefined?antes[k]:-1));
  closeTec(); renderAmigos(); toast(sube?'⬆ ¡Subiste a '+RK[desp[sube]][0]+' en '+MUS_NOM[sube]+'!':'Marca de '+RK_PARTE[parte][0].toLowerCase()+' guardada ✓'); });
document.addEventListener('click',e=>{ const v=e.target.closest('[data-rkvw]'); if(v){ S.rkBack=v.dataset.rkvw==='1'; renderAmigos(); } });
/* Tablero de rangos: tus rivales de los desafíos activos (o tus amigos) contra ti */
function rkBoard(d){
  const riv=[], R={};
  d.desafios.filter(x=>x.estado==='activo'&&!Am.dsFin(x)).forEach(x=>x.con.forEach(u=>{ if(riv.indexOf(u)<0&&rkLifts(u)) riv.push(u); }));
  d.amigos.map(u=>({u,r:rkDe(u)})).filter(o=>o.r.i>=0).sort((a,b)=>(b.r.i+b.r.p)-(a.r.i+a.r.p)).forEach(o=>{ if(riv.indexOf(o.u)<0) riv.push(o.u); });
  const us=riv.slice(0,2).concat('yo'), n=us.length, back=S.rkBack; us.forEach(u=>R[u]=rkDe(u));
  const me=R.yo, cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  return '<div class="rk-board"><div class="ds-lblrow"><p class="ds-lbl" style="margin:0">⚔️ Rangos por músculo</p>'+rkTg('data-rkvw="',back)+'</div>'+
    '<div class="rk-top">'+us.map((u,j)=>(j?'<span class="rk-vs" aria-hidden="true">VS</span>':'')+'<div class="rk-p">'+rkAv(u,R[u])+'<b>'+(u==='yo'?'@'+d.usuario:'@'+u)+'</b></div>').join('')+'</div>'+
    '<div class="rk-bods" style="grid-template-columns:repeat('+n+',minmax(0,1fr))">'+us.map(u=>'<div class="rk-col"><p class="rk-nm">'+Am.nombre(u)+'</p>'+rkFig(amSex(u),back,R[u].T)+rkTag(R[u])+'</div>').join('')+'</div>'+
    rkLeg()+
    '<button type="button" class="btn btn-ghost btn-block" style="margin-top:12px" data-rkmk>➕ Anotar nueva marca</button>'+
    '<details class="rk-how"><summary>¿Cómo subo de rango?</summary><p class="sum-note">Cada músculo tiene su propio rango según el peso más alto que has subido en ejercicios que lo trabajan (tus series, tus marcas y los pesos de tu perfil). Si el ejercicio lo trabaja de forma secundaria, cuenta solo una parte del peso. Tu rango general, el del anillo, es el promedio de todos tus músculos.</p>'+
    Object.keys(MUS_NOM).map(k=>{ const i=me.T[k]!==undefined?me.T[k]:-1, t=RK_TH[RK_GR[k]], nx=t[i+1];
      return '<div class="rk-row">'+rkEmb(i,28)+'<span class="t"><b>'+cap(MUS_NOM[k])+'</b><small>'+(i>=0?RK[i][0]+' · '+dsNum(me.kg[k])+' kg':'Sin rango')+'</small></span><span class="k">'+(i<0?'Anota un ejercicio con peso para este músculo':nx!==undefined?RK[i+1][0]+' desde '+nx+' kg':'Rango máximo 👑')+'</span></div>'; }).join('')+'</details></div>';
}
/* ¿Cómo subo de rango? (dentro del desafío "Rangos por músculo") */
function rkHow(){ const me=rkDe('yo'), cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  return '<details class="rk-how"><summary>¿Cómo subo de rango?</summary><p class="sum-note">Cada músculo tiene su propio rango según el peso más alto que has subido en ejercicios que lo trabajan (tus series, tus marcas y los pesos de tu perfil). Si el ejercicio lo trabaja de forma secundaria, cuenta solo una parte del peso. Tu rango general es el promedio de todos tus músculos.</p>'+
    Object.keys(MUS_NOM).map(k=>{ const i=me.T[k]!==undefined?me.T[k]:-1, t=RK_TH[RK_GR[k]], nx=t[i+1];
      return '<div class="rk-row">'+rkEmb(i,28)+'<span class="t"><b>'+cap(MUS_NOM[k])+'</b><small>'+(i>=0?RK[i][0]+' · '+dsNum(me.kg[k])+' kg':'Sin rango')+'</small></span><span class="k">'+(i<0?'Anota un ejercicio con peso para este músculo':nx!==undefined?RK[i+1][0]+' desde '+nx+' kg':'Rango máximo 👑')+'</span></div>'; }).join('')+'</details>'; }
/* Dentro de un desafío de gym: tú vs tu rival, con los músculos del desafío destacados */
function rkDuel(x){
  const f=x.con[0], lv=dsBodyLv(x), foco={}, R={yo:rkDe('yo')}; R[f]=rkDe(f);
  if(x.k!=='rangos') Object.entries(lv.L).forEach(([k,v])=>{ if(v>=2) foco[k]=1; });
  const ks=Object.keys(foco), kgC=x.unit==='kg', a=Am.dsVal(x,'yo'), b=Am.dsVal(x,f), sum=q=>q.reduce((t,k)=>t+(lv.L[k]||0),0);
  const back=S.dsVw[x.id]!==undefined?S.dsVw[x.id]:sum(['deltR','lat','tri','lowb','glute','ham'])>sum(['deltF','chest','bicep','abs','obl','quad','adduct']);
  const per=(u,v)=>'<div class="rk-col">'+rkAv(u,R[u])+'<p class="rk-nm">'+Am.nombre(u)+'</p>'+rkFig(amSex(u),back,R[u].T,ks.length?foco:null)+rkTag(R[u])+(kgC?'<span class="ds-up'+(v>0?' on':'')+'">'+(v>0?'⬆ +'+dsNum(v)+' kg':'Aún no sube')+'</span>':'')+'</div>';
  let w=0, l=0; ks.forEach(k=>{ const p=R.yo.kg[k]||0, q=R[f].kg[k]||0; if(p>q) w++; else if(q>p) l++; });
  const vis=new Set(); [R.yo,R[f]].forEach(r=>Object.values(r.T).forEach(i=>vis.add(i)));
  return '<div class="ds-vis"><div class="ds-lblrow"><p class="ds-lbl" style="margin:0">⚔️ Rangos del desafío</p>'+rkTg('data-dsvw="'+x.id+'|',back)+'</div>'+
    '<div class="rk-duel">'+per('yo',a)+'<span class="rk-vs" aria-hidden="true">VS</span>'+per(f,b)+'</div>'+(vis.size?rkLeg(vis):'')+
    '<p class="ds-cap">'+(ks.length?'<b>Músculos del desafío:</b> '+ks.map(k=>MUS_NOM[k]).join(', ')+'. '+(w>l?'Subes más kilos en '+w+' de '+ks.length+'.':l>w?Am.nombre(f)+' sube más kilos en '+l+' de '+ks.length+'.':'Van parejos en esos músculos.')+' El resto del cuerpo se ve más apagado. ':'')+'Cada músculo toma el color de su rango según los kilos que esa persona sube con él.</p></div>';
}
/* ---------- Ranking global del mes: quien junta más XP entre todos los usuarios ---------- */
/* RkG: sube tu XP del mes a publico y trae el top 10 de todas las cuentas + tu puesto (supabase/ranking-mes.sql) */
const RkG={mes:'',top:[],nom:{},av:{},pos:0,total:0,t:0,firma:'',
  mesHoy(){ return hoyISO().slice(0,7); },
  subir(){ if(!SB||!Auth.user) return; clearTimeout(this.ts); this.ts=setTimeout(async()=>{ try{ syncHabitos(); }catch(e){}
    const fila={xp_mes:Math.min(50000,xpMesYo()),xp_mes_mes:this.mesHoy()}, f=JSON.stringify(fila); if(f===this.firma) return;
    const {error}=await SB.from('publico').update(fila).eq('user_id',Auth.user.id); if(!error){ this.firma=f; } },1500); },
  /* En vivo: cuando otra cuenta sube su XP, Supabase avisa al instante y se mueve en el ranking sin recargar */
  vivo(){ if(!SB||!Auth.user||this.chv) return;
    try{ this.chv=SB.channel('rk-vivo').on('postgres_changes',{event:'UPDATE',schema:'public',table:'publico'},p=>this.cambio(p&&p.new))
      .on('postgres_changes',{event:'*',schema:'public',table:'perfiles',filter:'user_id=eq.'+Auth.user.id},async()=>{ try{ await Auth.leerPlan(); setPro(esPro()); renderNivel(); this.subir(); }catch(e){} }).subscribe(); }catch(e){} },
  cambio(r){ if(!r||!r.user_id||!Auth.user||r.user_id===Auth.user.id||!this.mes) return; const u=limpioU(r.usuario||''); if(!u) return;
    const i=this.top.findIndex(x=>x.u===u||x.id===r.user_id);
    if(r.oculto){ if(i>=0){ this.top.splice(i,1); this.total=this.top.length+1; this.pintar(); } return; }
    const n=limpioNom(r.nombre||''); if(n) this.nom[u]=n; const avAntes=JSON.stringify(this.av[u]||null); this.avDe(u,r); const avCambio=avAntes!==JSON.stringify(this.av[u]||null);
    const xp=r.xp_mes_mes===this.mesHoy()?Math.max(0,Math.min(50000,+r.xp_mes||0)):0;
    if(i>=0){ if(this.top[i].xp===xp&&this.top[i].u===u){ if(avCambio) this.pintar(); return; } this.top[i].xp=xp; this.top[i].u=u; } else this.top.push({u,xp,id:r.user_id});
    this.top.sort((a,b)=>b.xp-a.xp||a.u.localeCompare(b.u)); this.total=this.top.length+1; this.pintar(); },
  /* Avatar, marco y nivel de cada cuenta (los mismos de su perfil) */
  avDe(u,r){ if(r&&(r.avatar||r.marco||r.nivel)) this.av[u]={avatar:r.avatar||'',marco:r.marco||'',nivel:+r.nivel||1}; },
  /* Repinta como máximo una vez por segundo */
  pintar(){ if(this.tp) return; this.tp=setTimeout(()=>{ this.tp=null; amRepintar(); },1000); },
  /* Ranking global de verdad: trae TODAS las cuentas registradas (menos las ocultas por el admin).
     Quien aún no gana XP este mes aparece con 0. Hasta 1.000 cuentas se ordenan aquí */
  async cargar(){ if(!SB||!Auth.user||this.cargando) return; if(this.mes===this.mesHoy()&&Date.now()-this.t<20000) return; // respaldo si el aviso en vivo no llega: como mucho cada 20 s
    if(Date.now()-(this.tErr||0)<120000) return; this.cargando=true; const mes=this.mesHoy(), yo=Auth.user.id;
    try{ let t=await SB.from('publico').select('user_id,usuario,nombre,xp_mes,xp_mes_mes,avatar,marco,nivel').not('oculto','is',true).limit(1000);
      if(t.error) t=await SB.from('publico').select('user_id,usuario,nombre,xp_mes,xp_mes_mes').not('oculto','is',true).limit(1000); // sin avatares, pero el ranking carga igual
      if(t.error) throw t.error;
      const L=(t.data||[]).filter(r=>r.user_id!==yo).map(r=>{ const u=limpioU(r.usuario), n=limpioNom(r.nombre); if(u&&n) this.nom[u]=n; if(u) this.avDe(u,r); return {u,id:r.user_id,xp:r.xp_mes_mes===mes?Math.max(0,Math.min(50000,+r.xp_mes||0)):0}; }).filter(r=>r.u&&r.u!=='yo');
      L.sort((a,b)=>b.xp-a.xp||a.u.localeCompare(b.u));
      this.mes=mes; this.top=L; this.total=L.length+1; this.t=Date.now(); renderAmigos();
    }catch(e){ this.tErr=Date.now(); } finally{ this.cargando=false; } }
};
const XP_DEMO={'fran.lifts':74,'coni.strong':66,'tomi.gym':61,'javi_fit':55,'isi.pump':50,'seba.power':44,'martu.fit':39,'benja.run':33,'nacho.07':27,'flo.gains':21,cami:48,mati:70,joaco:35,vale:24};
const XP_NOM={'fran.lifts':'Francisca','coni.strong':'Constanza','tomi.gym':'Tomás','javi_fit':'Javiera','isi.pump':'Isidora','seba.power':'Sebastián','martu.fit':'Martina','benja.run':'Benjamín','nacho.07':'Ignacio','flo.gains':'Florencia'};
/* Tu XP del mes: 10 por cada ejercicio anotado y 10 por cada nueva marca, desde el día 1 */
/* XP del mes: las mismas reglas que tu XP total (ejercicios con el multiplicador de racha, hábitos y chapitas), pero solo lo ganado desde el día 1 del mes */
function xpMesYo(){ const ini=hoyISO().slice(0,8)+'01'; let st; try{ st=calcRacha(); }catch(e){ return 0; } const m=f=>(st.multByWeek.get(nvLunes(f))||1);
  let xp=0; Object.values((S.lg&&S.lg.d)||{}).flat().forEach(x=>{ if(x&&x.f&&x.f>=ini) xp+=10*m(x.f); });
  const hoy=hoyISO(), extra=extraMarcadosHoy(); if(extra>0) xp+=10*extra*m(hoy);
  Object.entries((S.nv&&S.nv.hab)||{}).forEach(([f,n])=>{ if(f>=ini) xp+=n*5*m(f); });
  PINS.forEach(p=>{ const f=S.nv&&S.nv.pins&&S.nv.pins[p.id]; if(f&&String(f)>=ini) xp+=RARE_XP[p.r]||0; });
  xp+=dsXP(ini); xp+=fdXP(ini); xp+=(Auth&&Auth.user&&Auth.xpExtraMes)||0;
  return Math.max(0,Math.min(50000,Math.round(xp))); }
document.addEventListener('click',e=>{ if(e.target.closest('[data-rkall]')){ S.rkAll=!S.rkAll; renderAmigos(); } });
function rkMes(d){
  const hoy=new Date(), dia=hoy.getDate(), fin=new Date(hoy.getFullYear(),hoy.getMonth()+1,0).getDate(), quedan=fin-dia;
  const mes=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'][hoy.getMonth()];
  const lista={}, real=!!(SB&&RkG.mes===RkG.mesHoy());
  if(SB) RkG.cargar();
  if(real) RkG.top.forEach(r=>lista[r.u]=r.xp); else if(MODO_PREVIEW) Object.entries(XP_DEMO).forEach(([u,b])=>lista[u]=Math.round(b*dia));
  lista.yo=xpMesYo();
  let rows=Object.entries(lista).map(([u,xp])=>({u,xp})).sort((a,b)=>b.xp-a.xp||(a.u==='yo'?-1:1)), pos=rows.findIndex(r=>r.u==='yo');
  // Fuera del top 10: tu puesto y el total vienen de Supabase
  const posTxt=pos, totTxt=real?Math.max(RkG.total,rows.length):rows.length;
  const nom=u=>u==='yo'?'Tú':XP_NOM[u]||RkG.nom[u]||Am.nombre(u), med=['🥇','🥈','🥉'];
  // Avatar con su marco: el tuyo desde tu nivel, el de los demás desde su perfil público
  const rkAv=u=>{ if(u==='yo'){ const L=S.lvInfo; return L?'<span class="pp-mini" aria-hidden="true">'+avH(L.activeAv,LV[L.i][2])+mcH(marcoMio())+'</span>':amAv('yo'); }
    const a=RkG.av[u]; if(!a||!a.avatar) return amAv(u);
    return '<span class="pp-mini" aria-hidden="true">'+avH(a.avatar,LV[Math.max(0,Math.min(9,a.nivel-1))][2])+mcH(a.marco)+'</span>'; };
  const fila=(r,i)=>{ const amigo=d.amigos.indexOf(r.u)>=0;
    return '<div class="nw-food"'+(r.u==='yo'?' style="background:color-mix(in srgb,var(--accent) 12%,transparent);border-radius:12px;padding-left:6px;padding-right:6px"':'')+'><span style="width:28px;text-align:center;font-weight:700;'+(i<3?'font-size:1.2rem':'color:var(--ink-soft);font-size:.9rem')+'">'+(i<3?med[i]:i+1)+'</span>'+rkAv(r.u)+(r.u==='yo'?'<div class="t">':'<button type="button" class="t pp-t" data-ppver="'+r.u+'" aria-label="Ver el perfil de '+nom(r.u)+'">')+'<b>'+nom(r.u)+(amigo?' <span class="am-st" style="font-size:.65rem">Amigo</span>':'')+'</b><small>@'+(r.u==='yo'?d.usuario:r.u)+'</small>'+(r.u==='yo'?'</div>':'</button>')+'<span class="k">'+r.xp.toLocaleString('es-CL')+' XP</span>'+(amigo?'<button type="button" class="stat wchip" data-amanimo="'+r.u+'" aria-label="Mandar ánimo a '+nom(r.u)+'">💬</button>':'')+'</div>'; };
  const top=(S.rkAll?rows.map(fila).join(''):rows.slice(0,10).map(fila).join('')+(pos>=10?'<p class="sum-note" style="text-align:center;margin:2px 0">⋯</p>'+fila(rows[pos],posTxt):''))+
    (rows.length>10?'<button type="button" class="adm-masbtn" style="display:block;margin:6px auto 0" data-rkall aria-expanded="'+!!S.rkAll+'">'+(S.rkAll?'▴ Ver solo el top 10':'▾ Ver a todos ('+rows.length+')')+'</button>':'');
  const sig=pos>0?rows[pos-1].xp-rows[pos].xp:0;
  return '<div class="rw-card"><h3>Ranking global <small>'+mes+' · '+(quedan?'quedan '+quedan+(quedan===1?' día':' días'):'último día')+'</small></h3>'+
    '<p class="sum-note" style="margin:4px 0 2px">Cuenta la XP que ganas este mes: ejercicios, hábitos y chapitas. El día 1 parte de cero.</p><p class="sum-note" style="margin:4px 0 8px"><b>Vas en el puesto '+(posTxt+1)+' de '+totTxt+'.</b> '+(pos>0?'Te faltan '+(sig+1)+' XP '+(posTxt>pos?'para entrar al top 10.':'para pasar a '+nom(rows[pos-1].u)+'.'):'¡Vas primero! 👑')+'</p>'+top+
    (d.enviadas.length?'<p class="sum-note">Esperando respuesta: '+d.enviadas.map(u=>'@'+u).join(', ')+'</p>':'')+
    '<p class="sum-note" style="margin-top:8px">Compites con todas las cuentas de Newen. Ganas 10 XP por cada ejercicio que anotas y por cada nueva marca. El ranking se reinicia el 1 de cada mes.</p></div>';
}
function renderAmigos(){
  const c=$('#amigosBody'); if(!c) return;
  if(!Auth.user){ c.innerHTML='<div class="rw-card" style="margin-top:22px"><h3>Entrena con tus amigos <small>👥</small></h3><p class="sum-note" style="margin-top:6px">Con una cuenta puedes agregar amigos, ver quién entrenó esta semana y darse fuerza.</p><button type="button" class="btn btn-primary btn-block" style="margin-top:10px" data-auth-open>Crear cuenta o iniciar sesión</button></div>'; return; }
  const d=Am._load(), semana=diasAtras(6);
  if(SB&&(!Am.synced||Date.now()-Am.synced>60000)) Am.sync();
  const rk=['yo'].concat(d.amigos).map(u=>({u,n:(d.dias[u]||[]).filter(f=>f>=semana).length})).sort((a,b)=>b.n-a.n);
  const med=['🥇','🥈','🥉']; d.desafios=d.desafios||[]; const fd=d.feed.filter(a=>!(a.t==='animo'&&(a.u==='yo'||d.priv.animos===false))); // los ánimos que tú mandas no salen en Actividad
  c.innerHTML=
    '<div class="rw-card" style="margin-top:22px"><h3>Tu usuario <small>👥</small></h3>'+(S.amEdit?'<div style="margin-top:8px"><label class="field"><span>Nuevo usuario</span><span class="u-wrap"><b aria-hidden="true">@</b><input id="amNewUser" value="'+d.usuario+'" autocapitalize="none" spellcheck="false" maxlength="20" aria-describedby="amNewSt"></span></label><div id="amNewSt" class="u-box" aria-live="polite"></div><p class="u-mes">'+(userLibre()?'⏳ Ya lo cambiaste este mes. Podrás cambiarlo de nuevo el <b>'+fechaUser(userLibre())+'</b>.':'Puedes cambiar tu usuario <b>1 vez al mes</b>. Tus amigos se mantienen: solo cambia cómo te encuentran.')+'</p><div class="sum-actions"><button type="button" class="btn btn-primary" id="amSaveUser">Guardar</button><button type="button" class="reset" data-amedit>Cancelar</button></div></div>':
      '<div class="nw-food" style="border:0"><button type="button" class="avp-me avp-btn" data-avpick aria-label="Cambiar avatar">'+avH(S.lvInfo?S.lvInfo.activeAv:'🌱')+mcH(marcoMio())+'<i class="avp-pen" aria-hidden="true">✏️</i></button><div class="t"><b style="font-size:1.1rem">@'+d.usuario+'</b><small>Compártelo para que te agreguen · <button type="button" class="nw-link" style="margin:0;padding:0;font-size:.8rem" data-amedit>Cambiar</button> · <button type="button" class="nw-link" style="margin:0;padding:0;font-size:.8rem" data-ppmio>Ver mi perfil</button></small></div><button type="button" class="btn btn-ghost" style="min-height:40px;padding:8px 14px" id="amInv">Invitar</button></div>')+
      '<button type="button" class="btn btn-primary btn-block" style="margin-top:8px" data-amadd>➕ Agregar amigos'+(d.recibidas.length&&d.priv.solicitudes!==false?' · '+d.recibidas.length+(d.recibidas.length>1?' solicitudes':' solicitud'):'')+'</button></div>'+
    (d.recibidas.length&&d.priv.solicitudes!==false?'<div class="rw-card"><h3>Solicitudes <small>'+d.recibidas.length+'</small></h3>'+d.recibidas.map(u=>'<div class="nw-food"><button type="button" class="t pp-t" data-ppver="'+u+'"><b>'+Am.nombre(u)+'</b><small>@'+u+' quiere ser tu amigo · ver perfil</small></button><button type="button" class="btn btn-primary" style="min-height:38px;padding:6px 12px;font-size:.85rem" data-amacc="'+u+'">Aceptar</button><button type="button" class="reset" style="margin:0" data-amrej="'+u+'">No</button></div>').join('')+'</div>':'')+
    /* Tus amigos, a la vista (antes solo estaban dentro de Configuración) */
    '<div class="rw-card"><h3>Tus amigos <small>'+d.amigos.length+'</small></h3>'+(d.amigos.length?rk.filter(x=>x.u!=='yo').map(x=>'<div class="nw-food">'+amAv(x.u)+'<button type="button" class="t pp-t" data-ppver="'+x.u+'"><b>'+Am.nombre(x.u)+'</b><small>@'+x.u+' · '+(x.n?'entrenó '+x.n+(x.n===1?' día':' días')+' esta semana':'aún no entrena esta semana')+'</small></button><button type="button" class="stat wchip" data-amanimo="'+x.u+'" aria-label="Mandar ánimo a '+Am.nombre(x.u)+'">💬</button></div>').join(''):'<p class="sum-note" style="margin-top:6px">Aún no tienes amigos. Toca <b>➕ Agregar amigos</b> y busca su @.</p>')+'</div>'+
    dsCard(d)+
    rkMes(d)+
    '<details class="rw-card"'+(S.amConf?' open':'')+'><summary style="cursor:pointer;font-weight:600">⚙️ Configuración de amigos</summary>'+
      '<p class="rw-label">Qué recibes</p>'+
      [['solicitudes','Recibir solicitudes de amistad','Si lo apagas, no verás solicitudes nuevas',true],['animos','Recibir mensajes de ánimo','El 💪 de tus amigos en tu actividad',true],['desafios','Recibir desafíos de amigos','Retos semanales entre amigos',true]].map(([k,l,h,def])=>'<label class="rem-row"><span>'+l+(h?'<small>'+h+'</small>':'')+'</span><span class="switch"><input type="checkbox" data-ampriv="'+k+'"'+((d.priv[k]===undefined?def:d.priv[k])?' checked':'')+'><i></i></span></label>').join('')+
      '<p class="rw-label">Qué ven tus amigos</p>'+
      '<div class="rem-row am-cuerpo"><span>Tu cuerpo en desafíos y ranking<small>Es lo único que ven tus amigos. Tu sexo del perfil es privado.</small></span><div class="pills" role="group" aria-label="Cuerpo que ven tus amigos">'+[['h','Hombre'],['m','Mujer']].map(([v,l])=>'<button type="button" class="am-cu-btn" data-amcuerpo="'+v+'" aria-pressed="'+(amCuerpo()===v)+'">'+l+'</button>').join('')+'</div></div>'+
      [['entrenos','Cuando entreno','Ej. "Entrenó Día 1"'],['records','Mis récords','Sin kilos, salvo que actives lo de abajo'],['kilos','Mostrar los kilos de mis récords','']].map(([k,l,h])=>'<label class="rem-row"><span>'+l+(h?'<small>'+h+'</small>':'')+'</span><span class="switch"><input type="checkbox" data-ampriv="'+k+'"'+(d.priv[k]?' checked':'')+'><i></i></span></label>').join('')+
      '<p class="sum-note">Tu peso, tus medidas, tus comidas y tu perfil nunca se comparten.</p>'+
      (d.amigos.length?'<p class="rw-label">Tus amigos</p>'+d.amigos.map(u=>'<div class="nw-food"><button type="button" class="t pp-t" data-ppver="'+u+'"><b>'+Am.nombre(u)+'</b><small>@'+u+' · ver perfil</small></button><button type="button" class="reset" style="margin:0" data-amdel="'+u+'">Quitar</button></div>').join(''):'')+'</details>';
}
document.addEventListener('submit',async e=>{ if(e.target.id!=='amAdd') return; e.preventDefault();
  const v=$('#amUser').value; try{ await Am.solicitar(v); $('#amUser').value=''; renderAmigos(); toast('Solicitud enviada ✓'); }catch(x){ $('#amErr').textContent=String(x); } });
document.addEventListener('click',async e=>{
  const t=e.target;
  const a=t.closest('[data-amacc]'); if(a){ await Am.aceptar(a.dataset.amacc); renderAmigos(); toast('Ahora son amigos 🎉'); if(S.amSheet==='add'&&!$('#nwTecSheet').hidden) openAgregar(); return; }
  const r=t.closest('[data-amrej]'); if(r){ await Am.rechazar(r.dataset.amrej); renderAmigos(); if(S.amSheet==='add'&&!$('#nwTecSheet').hidden) openAgregar(); return; }
  const q=t.closest('[data-amdel]'); if(q){ await Am.quitar(q.dataset.amdel); renderAmigos(); return; }
  const f=t.closest('[data-amfz]'); if(f){ await Am.fuerza(f.dataset.amfz); renderAmigos(); return; }
  const an=t.closest('[data-amanimo]'); if(an){ openAnimo([an.dataset.amanimo]); return; }
  if(t.closest('[data-amadd]')){ openAgregar(); return; }
  const dv=t.closest('[data-dsver]'); if(dv){ delete S.dsLast[dv.dataset.dsver]; openDsVer(dv.dataset.dsver); return; }
  if(t.closest('#dsAnimar')){ const x=Am.d.desafios.find(y=>y.id===t.closest('#dsAnimar').dataset.dsid); openAnimo(x?x.con:[]); return; }
  if(t.closest('#dsLogBtn')){ const id=t.closest('#dsLogBtn').dataset.dsid, x=Am.d.desafios.find(y=>y.id===id), raw=String($('#dsValIn').value).trim().replace(',','.');
    let v=Am.dsModo(x)==='min'?leerTiempo(raw):parseFloat(raw);
    if(v===-1){ $('#dsLogErr').textContent='Los segundos van de 00 a 59.'; return; }
    if(!(v>0)){ $('#dsLogErr').textContent=Am.dsModo(x)==='min'?'Escribe tu tiempo, por ejemplo 27:30 o 03:42.15.':'Escribe un número mayor a 0.'; return; }
    const te=dsTopeErr(x,v); if(te){ $('#dsLogErr').textContent=te; return; }
    const parte=x.sp==='gym'&&!x.rapido?amSel('dsParte')[0]:null; if(x.sp==='gym'&&!x.rapido&&!parte){ $('#dsLogErr').textContent='Elige de qué parte del cuerpo es.'; return; }
    const antes=Am.dsFin(x); Am.dsAnotar(id,v,parte); renderAmigos(); openDsVer(id);
    if(!antes&&Am.dsFin(x)) toast(dsLider(x)>0?'¡Ganaste el desafío! 🏆':'Desafío terminado 🏁'); else toast('Avance anotado ✓'); return; }
  if(t.closest('#dsSend')){ const con=amSel('dsCon'), tp=amSel('dsTipo')[0]; if(!con.length){ $('#amPickErr').textContent='Elige al menos un amigo.'; return; }
    if(!tp){ $('#amPickErr').textContent='Elige un deporte y un reto.'; return; }
    const bt=t.closest('#dsSend'); bt.disabled=true; try{ await Am.dsCrear(con,tp); }catch(er){ bt.disabled=false; $('#amPickErr').textContent=String(er); renderAmigos(); return; } closeTec(); renderAmigos(); toast((con.length>1?con.length+' desafíos 1 vs 1 enviados':'Desafío enviado a '+Am.nombre(con[0]))+' 🔥'); return; }
  if(t.closest('#anSend')){ const con=amSel('anCon'), m=AN_MSG[+amSel('anMsg')[0]||0]; if(!con.length){ $('#amPickErr').textContent='Elige al menos un amigo.'; return; }
    con.forEach(u=>Am.animo(u,m)); closeTec(); renderAmigos(); toast('Ánimo enviado a '+con.map(u=>Am.nombre(u)).join(', ')+' 💬'); return; }
  const sg=t.closest('[data-amsug]'); if(sg){ try{ await Am.solicitar(sg.dataset.amsug); toast('Solicitud enviada a '+Am.nombre(sg.dataset.amsug)+' ✓'); renderAmigos(); openAgregar(); }catch(x){ $('#amSheetErr').textContent=String(x); } return; }
  if(t.closest('#amSheetSend')){ const i=$('#amSheetUser'); try{ await Am.solicitar(i.value); toast('Solicitud enviada ✓'); renderAmigos(); openAgregar(); }catch(x){ $('#amSheetErr').textContent=String(x); } return; }
  const da=t.closest('[data-dsacc]'); if(da){ await Am.dsResp(da.dataset.dsacc,true); renderAmigos(); toast('Desafío aceptado 🔥'); return; }
  const dr=t.closest('[data-dsrej]'); if(dr){ await Am.dsResp(dr.dataset.dsrej,false); renderAmigos(); return; }
  if(t.closest('[data-dsnew]')){ openDesafiar(); return; }
  if(t.closest('[data-dsquick]')){ openDesafiar(null,true); return; }
  const rp=t.closest('[data-dsrap]'); if(rp){ S.dsRapido=!!rp.dataset.dsrap; $$('[data-dsrap]').forEach(b=>b.setAttribute('aria-pressed',String(b===rp)));
    const h=$('#nwTecTitle'); if(h) h.textContent=S.dsRapido?'⚡ Desafío rápido':'🔥 Nuevo desafío';
    const sp=amSel('dsSport')[0], l=$('#dsCatList'); S.dsSalto=0; if(l) l.innerHTML=sp?dsLista(sp):DS_CAT_VACIO;
    const fr=$('#dsFriends'), bb=$('#dsBuscar'), ge=$('#dsGente'), sl=amSel('dsCon'); if(fr) fr.innerHTML=amLista('dsCon',true,sl,null); if(ge) ge.innerHTML=dsGenteHtml(sl,sp); if(bb) bb.innerHTML=dsBuscarBtn(); return; }
  const bz=t.closest('[data-dsbuscar]'); if(bz){ dsBuscarRival(bz.dataset.dsbuscar); return; }
  if(t.closest('[data-dssalir]')){ dsSala(false); dsSalaPintar(); const er=$('#amPickErr'); if(er) er.textContent=''; return; }
  if(t.closest('[data-dsotro]')){ const sp=amSel('dsSport')[0], l=$('#dsCatList'); if(!sp||!l) return; S.dsSalto=(S.dsSalto||0)+1; l.innerHTML=dsRapList(sp); return; }
  if(t.closest('#amInv,[data-aminv]')){ openInvitar(); return; }
  const iv=t.closest('[data-inv]'); if(iv){ await invitarPor(iv.dataset.inv); return; }
});
document.addEventListener('input',e=>{ const f=e.target.closest('[data-amfilter]'); if(!f) return; const q=f.value.trim().toLowerCase(); $$('#nwTecBody [data-amname]').forEach(l=>{ l.hidden=!!q&&l.dataset.amname.indexOf(q)<0; }); });
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.id==='amSheetUser'){ e.preventDefault(); $('#amSheetSend').click(); } });
document.addEventListener('change',e=>{ if(e.target.name==='dsSport'){ S.dsSalto=0; const l=$('#dsCatList'); if(l) l.innerHTML=dsLista(e.target.value); const fr=$('#dsFriends'); if(fr){ const sel=amSel('dsCon'); fr.innerHTML=amLista('dsCon',true,sel,null); const ge=$('#dsGente'); if(ge) ge.innerHTML=dsGenteHtml(sel,e.target.value); const er=$('#amPickErr'); if(er) er.textContent=''; } } });
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.id==='dsValIn'){ e.preventDefault(); $('#dsLogBtn').click(); } });
document.addEventListener('click',e=>{ const b=e.target.closest('[data-amcuerpo]'); if(!b) return; if(Am.d){ Am.d.priv.cuerpo=b.dataset.amcuerpo; Am._save(); } else S.cuerpoPrev=b.dataset.amcuerpo; S.amConf=true; renderAmigos(); toast('Tus amigos verán un cuerpo de '+(b.dataset.amcuerpo==='m'?'mujer':'hombre')+' ✓'); });
document.addEventListener('change',e=>{ const p=e.target.closest('[data-ampriv]'); if(p){ Am.d.priv[p.dataset.ampriv]=p.checked; Am._save(); S.amConf=true; renderAmigos(); } });
/* ---------- Inicio: amigos en línea y desafíos ---------- */
// Vista previa: estado simulado. Con cuentas reales: "en línea" si tuvo actividad en los últimos 15 min (luego se puede pasar a Supabase Realtime Presence).
const AM_ON={cami:{on:1,txt:'entrenando pádel'},mati:{on:1,txt:'en línea'},vale:{on:1,txt:'en línea'},joaco:{on:0,mins:20},nico:{on:0,mins:180}};
function amOnline(u){
  if(!SB&&AM_ON[u]) return AM_ON[u];
  if(SB&&S.amOn&&S.amOn.has(u)){ const a=Am.d&&Am.d.feed.find(x=>x.u===u&&x.t==='entreno'); return {on:1,txt:a&&Date.now()-new Date(a.f)<36e5?'entrenando':'en línea'}; }
  const a=Am.d&&Am.d.feed.find(x=>x.u===u); if(!a) return {on:0};
  const m=(Date.now()-new Date(a.f))/60000; return m<15?{on:1,txt:a.t==='entreno'?'entrenando':'en línea'}:{on:0,mins:Math.round(m)};
}
function renderHomeAmigos(){
  const c=$('#homeAmigos'); if(!c) return;
  if(!Auth.user){ c.innerHTML='<div class="nw-head"><span class="tk a">Amigos</span><span class="nw-new">Nuevo</span></div><p class="hm-st" style="margin-top:10px">Mira quién está en línea y desafía a tus amigos.</p><button type="button" class="hm-go" data-auth-open>Crear cuenta ›</button>'; return; }
  const d=Am._load(); d.desafios=d.desafios||[];
  const st=d.amigos.map(u=>Object.assign({u},amOnline(u))).sort((a,b)=>b.on-a.on);
  const on=st.filter(x=>x.on);
  const act=d.desafios.filter(x=>x.estado==='activo'&&!Am.dsFin(x)), pend=d.desafios.filter(x=>x.estado==='recibido'&&d.priv.desafios!==false);
  const av=x=>amAv(x.u).replace('class="am-av"','class="am-av '+(x.on?'on':'off')+'"');
  const txt=!d.amigos.length?'Aún no tienes amigos agregados.':on.length?'<b>'+Am.nombre(on[0].u)+'</b> '+on[0].txt+(on.length>1?' y '+(on.length-1)+' más':''):'Nadie en línea ahora.';
  const row=x=>{ const l=dsLider(x); return '<button type="button" class="hm-ds" data-dsver="'+x.id+'"><span aria-hidden="true">'+dsIc(x)+'</span><span class="t">'+Am.nombre(x.con[0]).split(' ')[0]+'</span><span class="am-st'+(l>0?' w':l<0?' l':'')+'">'+(l>0?'Ganas':l<0?'Pierdes':'Empate')+'</span></button>'; };
  c.innerHTML='<div class="nw-head"><span class="tk a">Amigos</span>'+(on.length?'<span class="hm-on"><i class="hm-dot" aria-hidden="true"></i>'+on.length+' en línea</span>':'<span class="nw-new">Nuevo</span>')+'</div>'+
    (d.amigos.length?'<button type="button" class="hm-avs" data-homeam aria-label="Ver amigos: '+on.length+' en línea">'+st.slice(0,4).map(av).join('')+'</button>':'')+
    '<p class="hm-st">'+txt+'</p>'+
    (pend.length?'<button type="button" class="hm-ds" data-homeam style="border-color:var(--accent)" aria-label="'+Am.nombre(pend[0].de)+' te desafía"><span aria-hidden="true">⚔️</span><span class="t">'+Am.nombre(pend[0].de).split(' ')[0]+'</span><span class="am-st w">Te reta</span></button>':'')+
    (act.length?'<div class="hm-dsh"><span>⚔️ '+act.length+(act.length===1?' desafío':' desafíos')+'</span></div>'+act.slice(0,pend.length?1:2).map(row).join(''):
      d.amigos.length?'<button type="button" class="hm-ds" data-dsnew><span aria-hidden="true">⚔️</span><span class="t">Desafiar a un amigo</span></button><button type="button" class="hm-ds" data-dsquick><span aria-hidden="true">⚡</span><span class="t">Desafío rápido · 1 hora</span></button>':'<button type="button" class="hm-ds" data-dsquick><span aria-hidden="true">⚡</span><span class="t">Desafío rápido · 1 hora</span></button><button type="button" class="hm-ds" data-amadd><span aria-hidden="true">➕</span><span class="t">Agregar amigos</span></button>')+
    '<button type="button" class="hm-go" data-homeam>Ver amigos ›</button>';
}
/* Los desafíos rápidos se actualizan cada 30 s (minutos que quedan y aviso al terminar) */
/* Latido: cada minuto avisa que sigues conectada y trae qué amigos están en línea (solo ellos lo ven) */
async function dsLatido(){ if(!SB||!Auth.user||document.hidden) return; try{ const {data}=await SB.rpc('ds_latido'); if(data){ S.amOn=new Set(data.map(r=>limpioU(r.usuario||''))); } }catch(e){} }
setInterval(dsLatido,60000); setTimeout(dsLatido,4000);
S.dsTick=0;
setInterval(async()=>{ if(document.hidden||!Am.d||!Am.d.desafios) return; S.dsTick++;
  // con tiempo real solo hace falta preguntar si hay desafíos en juego; igual, cada 3 min por si se cortó la conexión
  const enJuego=Am.d.desafios.some(x=>x.sb&&(x.estado!=='activo'||!Am.dsFin(x)));
  if(DsR.on()&&(enJuego||S.amSheet==='ds'||S.dsTick%6===0)) await DsR.cargar(); dsPremiar(); const r=Am.d.desafios.filter(x=>x.rapido&&x.estado==='activo'&&x.finTs);
  if(!r.length&&!DsR.on()) return; let fin=false; r.forEach(x=>{ if(!x.avisado&&Am.dsFin(x)){ x.avisado=true; fin=true; toast((dsLider(x)>0?'🏆 ¡Ganaste el desafío rápido! ':'🏁 Terminó el desafío rápido ')+'«'+x.t+'»'); } });
  if(fin) Am._save(); if(S.dsBusca&&!dsBuscando()){ dsSala(false); } if(S.amSheet==='ds'&&$('#dsGente')) dsSalaPintar(); amRepintar(); },30000);
setInterval(()=>{ if(S.amSheet==='ds'&&dsBuscando()&&$('#dsGente')) dsSalaPintar(); },8000);
/* Repintado automático de Amigos: si estás escribiendo ahí (por ejemplo tu @), espera a que termines para no borrarte el texto */
function amRepintar(){ const a=document.activeElement, box=$('#amigosBody');
  if(a&&box&&box.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){ clearTimeout(S.amRepT); S.amRepT=setTimeout(amRepintar,3000); return; }
  try{ renderAmigos(); }catch(e){} }
/* ¿Hay una versión nueva publicada? Si la app quedó abierta desde antes, avisa con un botón para actualizar */
const Version={ firma:null, avisado:false,
  async leer(){ try{ const r=await fetch('/app.js',{method:'HEAD',cache:'no-store'}); if(!r.ok) return null; return r.headers.get('etag')||r.headers.get('last-modified')||null; }catch(e){ return null; } },
  async revisar(){ if(this.avisado||MODO_PREVIEW||location.protocol!=='https:') return; const f=await this.leer(); if(!f) return;
    if(!this.firma){ this.firma=f; return; } if(f!==this.firma) this.aviso(); },
  aviso(){ this.avisado=true; if($('#nwVersion')) return; const d=document.createElement('div'); d.id='nwVersion'; d.setAttribute('role','status');
    d.style.cssText='position:fixed;left:16px;right:16px;margin:0 auto;width:fit-content;justify-content:space-between;bottom:calc(96px + env(safe-area-inset-bottom));z-index:9999;background:#14171c;color:#fff;border:1.5px solid var(--accent,#A3E635);border-radius:99px;padding:8px 8px 8px 16px;display:flex;gap:10px;align-items:center;font:600 .9rem Outfit,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:420px';
    d.innerHTML='<span style="white-space:nowrap">✨ Hay una versión nueva</span><button type="button" style="appearance:none;border:0;border-radius:99px;background:var(--accent,#A3E635);color:#111;font:700 .85rem Outfit,sans-serif;padding:8px 14px;cursor:pointer">Actualizar</button>';
    d.querySelector('button').onclick=()=>location.reload(); document.body.appendChild(d); } };
Version.revisar(); setInterval(()=>{ if(!document.hidden) Version.revisar(); },5*60000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) Version.revisar(); });
/* ¿La abrió como app instalada o desde el navegador? Si es un teléfono y está en el navegador, muestra la tarjeta "Instala la app"
   (se puede ocultar con "Ahora no" por 7 días). En Android, si el navegador lo permite, aparece "⬇ Instalar ahora". */
const INST_KEY='newen.v3.instalarLuego';
const Inst={ prompt:null,
  esApp(){ try{ return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true; }catch(e){ return false; } },
  so(){ const u=navigator.userAgent||''; return /iPhone|iPad|iPod/i.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?'ios':/Android/i.test(u)?'android':''; },
  dentroDeApp(){ return /Instagram|FBAN|FBAV|WhatsApp|Line\/|TikTok|Snapchat|Twitter/i.test(navigator.userAgent||''); },
  revisar(){ const c=$('#installCard'); if(!c) return; const so=this.so(); let luego=0; try{ luego=+localStorage.getItem(INST_KEY)||0; }catch(e){}
    const ver=!this.esApp()&&!!so&&Date.now()-luego>7*864e5; c.hidden=!ver; if(!ver) return;
    const w=$('#installWhy'); if(w) w.textContent=this.dentroDeApp()?'Estás dentro de otra app: ábrela en '+(so==='ios'?'Safari':'Chrome')+' y agrégala a tu pantalla de inicio.':so==='ios'?'En iPhone es la única forma de recibir los avisos de desafíos y entrenos.':'Se abre como app, más rápido y con avisos.';
    const tab=$('#installSheet [data-os="'+so+'"]'); if(tab&&tab.getAttribute('aria-selected')!=='true') tab.click(); } };
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); Inst.prompt=e; const b=$('#installNative'); if(b) b.hidden=false; });
window.addEventListener('appinstalled',()=>{ const c=$('#installCard'); if(c) c.hidden=true; });
setTimeout(()=>Inst.revisar(),1500);
const _renderAmigos=renderAmigos;
renderAmigos=function(){ _renderAmigos(); renderHomeAmigos(); };
document.addEventListener('click',e=>{ if(e.target.closest('[data-homeam]')){ go('tu','amigos'); renderAmigos(); } });
renderHomeAmigos();
/* ---------- Inicio: calendario (racha, semana y mes) ---------- */
const HC_MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const hcISO=d=>{ const x=new Date(d); x.setMinutes(x.getMinutes()-x.getTimezoneOffset()); return x.toISOString().slice(0,10); };
const hcLunes=f=>{ const d=new Date(f+'T12:00:00'); d.setDate(d.getDate()-((d.getDay()+6)%7)); return hcISO(d); };
const hcMas=(f,n)=>{ const d=new Date(f+'T12:00:00'); d.setDate(d.getDate()+n); return hcISO(d); };
function calDone(){ const set=new Set();
  Object.values((S.lg&&S.lg.d)||{}).forEach(h=>h.forEach(x=>x.f&&set.add(x.f)));
  try{ if(Auth.user&&Am.d&&Am.d.dias&&Am.d.dias.yo) Am.d.dias.yo.forEach(f=>set.add(f)); }catch(e){}
  return set; }
function calSched(){ return (S.user&&S.user.sched)||[]; }
function calRacha(done){ let st=null; try{ st=calcRacha(); }catch(e){}
  if(!st) return {cur:0,best:0,need:Math.max(1,calSched().length),semana:0};
  return {cur:st.streak,best:st.bestStreak,need:st.need,semana:st.daysThisWeek}; }
function renderHomeCal(){ try{ renderNivel(); }catch(e){}
  const c=$('#homeCal'); if(!c) return;
  const done=calDone(), sch=calSched(), hoy=hoyISO(), lun=hcLunes(hoy), r=calRacha(done), start=S.user&&S.user.start;
  const days=WD.map((n,i)=>{ const f=hcMas(lun,i), cls=done.has(f)?'d':f===hoy?'t':(sch.includes(i)&&f>hoy&&(!start||f>=start))?'p':'';
    return '<i class="'+cls+'" title="'+n+'"><span>'+n.charAt(0)+'</span><b>'+(+f.slice(8))+'</b></i>'; }).join('');
  const falta=Math.max(0,r.need-r.semana);
  c.innerHTML='<div class="hc-top"><span class="tk a">Tu calendario</span><span class="tk">'+HC_MES[+hoy.slice(5,7)-1]+'</span></div>'+
    '<div class="tfl'+(r.cur?'':' off')+'"><b>🔥 '+r.cur+'</b><span>'+(r.cur===1?'semana':'semanas')+'<br>en racha</span></div>'+
    '<div class="wk7" aria-label="Esta semana">'+days+'</div>'+
    '<div class="hc-row"><p>'+(sch.length?(falta?'Te '+(falta===1?'falta <b>1 día</b>':'faltan <b>'+falta+' días</b>')+' para cumplir la semana.':'<b>¡Semana cumplida!</b> Descansar no rompe la racha.'):'Arma tu plan para ver tus días.')+'</p><button type="button" class="hc-go" data-calopen>Calendario ›</button></div>';
}
S.calM=null;
function renderCalMes(){
  const done=calDone(), sch=calSched(), hoy=hoyISO(), start=(S.user&&S.user.start)||hoy, r=calRacha(done);
  const [y,mo]=S.calM, first=new Date(y,mo,1), lead=(first.getDay()+6)%7, nD=new Date(y,mo+1,0).getDate();
  const mk=n=>y+'-'+String(mo+1).padStart(2,'0')+'-'+String(n).padStart(2,'0');
  let cells=WD.map(n=>'<span class="hd">'+n.charAt(0)+'</span>').join('')+'<span class="c out"></span>'.repeat(lead), nMes=0;
  for(let n=1;n<=nD;n++){ const f=mk(n), wd=(lead+n-1)%7, dn=done.has(f); if(dn) nMes++;
    const cls=dn?'done':f===hoy?'today':(sch.includes(wd)&&f>hoy&&f>=start)?'plan':f<start?'pre':'';
    cells+='<span class="c '+cls+'">'+n+'</span>'; }
  cells+='<span class="c out"></span>'.repeat(42-lead-nD); // siempre 6 filas: la ventana no cambia de tamaño
  const cm=y*12+mo, sd=new Date(start+'T12:00:00'), min=Math.min(sd.getFullYear()*12+sd.getMonth(),new Date().getFullYear()*12+new Date().getMonth()-12), max=new Date().getFullYear()*12+new Date().getMonth()+2;
  openSheet('<h3 class="sim-h" id="nwTecTitle">📅 Tu calendario</h3>'+
    '<div class="cal-m"><button type="button" data-calm="-1" aria-label="Mes anterior"'+(cm>min?'':' disabled')+'>‹</button><b>'+HC_MES[mo]+' '+y+'</b><button type="button" data-calm="1" aria-label="Mes siguiente"'+(cm<max?'':' disabled')+'>›</button></div>'+
    '<div class="cal-g" style="touch-action:pan-y">'+cells+'</div><p class="sum-note" style="text-align:center;margin-top:6px">Desliza a los lados para cambiar de mes</p>'+
    '<div class="cal-leg"><span><i style="background:var(--accent)"></i>Entrenaste</span><span><i style="border:1.5px dashed var(--accent)"></i>Planificado</span><span><i style="box-shadow:0 0 0 2px var(--accent) inset"></i>Hoy</span></div>'+
    '<div class="cal-ph"><div class="on"><em>'+nMes+'</em><span>Días entrenados en '+HC_MES[mo]+'</span></div><div><em>🔥</em><span><b>'+r.cur+'</b> '+(r.cur===1?'semana':'semanas')+' en racha · mejor racha: <b>'+r.best+'</b><small>La racha cuenta semanas en que cumples tus '+r.need+' días. Descansar no la rompe.</small></span></div></div>');
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-calopen]')){ const t=new Date(); S.calM=[t.getFullYear(),t.getMonth()]; renderCalMes(); return; }
  const b=e.target.closest('#nwTecBody [data-calm]'); if(b&&!b.disabled){ const v=S.calM[0]*12+S.calM[1]+ +b.dataset.calm; S.calM=[Math.floor(v/12),v%12]; renderCalMes(); }
});
const _renderHomeAmigos2=renderHomeAmigos;
renderHomeAmigos=function(){ _renderHomeAmigos2(); renderHomeCal(); };
/* ---------- Tú: cuenta y plan en un círculo ---------- */
function renderAcctPill(){
  const b=$('#acctPill'); if(!b) return; const u=Auth.user, pro=esPro();
  const plan=pro?'Newen Pro'+(Auth.plan==='pro_beta'?' beta':''):'plan gratis';
  if(!u){ b.innerHTML='<span class="acct-av anon" aria-hidden="true">👤</span>'; b.setAttribute('aria-label','Sin cuenta, '+plan+'. Ver cuenta y plan'); b.title='Tu cuenta'; return; }
  b.innerHTML='<span class="acct-av'+(pro?' pro':'')+'" aria-hidden="true">'+((u.name||u.email)[0]||'?').toUpperCase()+(pro?'<em>⭐</em>':'')+'</span>';
  b.setAttribute('aria-label',(u.name||'Tu cuenta')+', '+plan+'. Ver cuenta y plan'); b.title=(u.name||'Tu cuenta')+' · '+plan;
}
/* La info crece desde la pelotita y vuelve a encogerse en ella al cerrar */
function acctToggle(b,force){
  const body=$('#acctBody'); if(!body||body._anim) return; const open=force===undefined?body.hidden:force; if(open!==body.hidden) return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const geo=()=>{ const r=b.getBoundingClientRect(), q=body.getBoundingClientRect(), x=r.left+r.width/2-q.left, y=r.top+r.height/2-q.top;
    return {x,y,r0:r.width/2,R:Math.hypot(Math.max(x,q.width-x),Math.max(y,q.height-y))+8}; };
  const cp=(g,rad)=>'circle('+rad+'px at '+g.x+'px '+g.y+'px)';
  b.setAttribute('aria-expanded',String(open)); b.classList.remove('acct-pop'); void b.offsetWidth; b.classList.add('acct-pop');
  if(open){ body.hidden=false; if(reduce) return; const g=geo();
    body._anim=body.animate([{clipPath:cp(g,g.r0),opacity:.5,transform:'scale(.96)'},{clipPath:cp(g,g.R),opacity:1,transform:'scale(1)'}],{duration:560,easing:'cubic-bezier(.2,.8,.2,1)'});
    body._anim.onfinish=body._anim.oncancel=()=>{ body._anim=null; };
  } else { if(reduce){ body.hidden=true; return; } const g=geo();
    body._anim=body.animate([{clipPath:cp(g,g.R),opacity:1,transform:'scale(1)'},{clipPath:cp(g,g.r0),opacity:.4,transform:'scale(.96)'}],{duration:440,easing:'cubic-bezier(.55,0,.75,.2)',fill:'forwards'});
    body._anim.onfinish=()=>{ body.hidden=true; body._anim.cancel(); body._anim=null; };
  }
}
document.addEventListener('click',e=>{ const b=e.target.closest('#acctPill'); if(b){ acctToggle(b); return; }
  const sg=e.target.closest('[data-sub-go],[data-nav],nav a,nav button'); const body=$('#acctBody'); if(sg&&body&&!body.hidden) acctToggle($('#acctPill'),false); });
document.addEventListener('keydown',e=>{ const body=$('#acctBody'); if(e.key==='Escape'&&body&&!body.hidden) acctToggle($('#acctPill'),false); });
const _renderCuentaAP=renderCuenta; renderCuenta=function(){ _renderCuentaAP(); renderAcctPill(); };
const _renderProAP=renderPro; renderPro=function(){ _renderProAP.apply(this,arguments); renderAcctPill(); };
renderAcctPill();
const _renderHoyCal=renderHoy;
renderHoy=function(){ _renderHoyCal.apply(this,arguments); renderHomeCal(); };
renderHomeCal();
/* Calendario: deslizar a los lados para cambiar de mes */
let calTX=null;
document.addEventListener('touchstart',e=>{ const g=e.target.closest('#nwTecBody'); calTX=g&&g.querySelector('.cal-g')?[e.touches[0].clientX,e.touches[0].clientY]:null; },{passive:true});
document.addEventListener('touchend',e=>{ if(!calTX) return; const t=e.changedTouches[0], dx=t.clientX-calTX[0], dy=t.clientY-calTX[1]; calTX=null;
  if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.4) return;
  const b=$('#nwTecBody [data-calm="'+(dx<0?1:-1)+'"]'); if(!b||b.disabled) return;
  const v=S.calM[0]*12+S.calM[1]+ +b.dataset.calm; S.calM=[Math.floor(v/12),v%12]; renderCalMes();
  const g=$('#nwTecBody .cal-g'); if(g&&g.animate) g.animate([{transform:'translateX('+(dx<0?40:-40)+'px)',opacity:0},{transform:'none',opacity:1}],{duration:220,easing:'ease-out'});
},{passive:true});

/* Publicar actividad al guardar series */
const _saveLog=saveLog;
saveLog=function(){
  const e=curDays()[S.day].ex[LG_I], n=e&&e[0], h=(n&&S.lg.d[n])||[], antes=h.length?Math.max(...h.map(pTrab)):0, nAntes=h.length;
  _saveLog();
  if(!Auth.user||!Am._load()) return;
  const hh=S.lg.d[n]||[]; if(hh.length&&hh.length>=nAntes&&hh[hh.length-1].f===hoyISO()){
    const d=curDays()[S.day]; Am.publicar('entreno','Entrenó '+d.n+' · '+d.t);
    const ahora=pTrab(hh[hh.length-1]); if(nAntes&&ahora>antes&&!isBW(n)) Am.publicar('record','Nuevo récord en '+n.charAt(0).toLowerCase()+n.slice(1)+(Am.d.priv.kilos?': '+kg(ahora)+' kg':'')+' 💪');
  }
  renderAmigos();
};

/* ---------- Fondos de la app ---------- */
const BG_KEY='newen.v3.fondo';
const FONDOS=[['oscuro','Oscuro','#121417','#1C2024',0],['pistacho','Pistacho','#DCEDBE','#FBFEF3',1],['claro','Claro','#F2F4F7','#FFFFFF',1]];
function setFondo(k,save){
  const f=FONDOS.find(x=>x[0]===k)||FONDOS[0], h=document.documentElement;
  h.dataset.bg=f[0]; h.dataset.tone=f[4]?'light':'dark';
  const m=document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content',f[2]);
  if(save){ try{ localStorage.setItem(BG_KEY,f[0]); }catch(e){} }
  renderFondos();
}
function renderFondos(){ const c=$('#bgRow'); if(!c) return; const cur=document.documentElement.dataset.bg||'oscuro';
  c.innerHTML=FONDOS.map(f=>'<button type="button" class="bg-opt" data-bgset="'+f[0]+'" aria-pressed="'+(cur===f[0])+'"><span class="bg-sw" style="background:linear-gradient(135deg,'+f[2]+' 50%,'+f[3]+' 50%)"><i></i></span>'+f[1]+'</button>').join(''); }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-bgset]'); if(b){ setFondo(b.dataset.bgset,true); toast('Fondo: '+FONDOS.find(x=>x[0]===b.dataset.bgset)[1]+' ✓'); } });
setFondo((()=>{ try{ return localStorage.getItem(BG_KEY); }catch(e){ return null; } })()||'oscuro');

/* ---------- Rutina propia: quien ya entrena puede escribir su rutina y Newen la usa en vez de la suya ---------- */
function rutLeer(){ const r=leerLS('newen.v3.rutina',1); return r&&Array.isArray(r.dias)?r:{dias:[]}; }
function rutActiva(){ return !!(S.user&&S.user.rutOwn==='propia'&&S.user.exp&&S.user.exp!=='nunca'&&rutLeer().dias.some(d=>d.ex&&d.ex.length)); }
function rutDias(warm){ return rutLeer().dias.filter(d=>d.ex&&d.ex.length).map((d,i)=>({n:'Día '+(i+1),t:d.t||'Tu día '+(i+1),tags:['<button type="button" class="nw-link" style="margin:0;padding:0;font:inherit;color:inherit" data-rutedit>✏️ Editar mi rutina</button>'],own:true,
  ex:d.ex.map(e=>[e.n,(e.s||3)+' × '+(e.r||'8–12'),e.nota||'Anota tu peso y tus repeticiones: Newen te dice cuándo subir.',e.d||'90 s'])})).concat(warm?[warm]:[]); }
const RUT_DESC=['45 s','60 s','90 s','2 min','3 min'];
function rutH(){ const R=S.rut, cat=(()=>{ try{ return Object.values(CATALOGO).map(x=>x[0]); }catch(e){ return []; } })();
  return '<h3 class="sim-h" id="nwTecTitle">📝 Tu rutina</h3><p class="sim-sub">Escribe tus días y tus ejercicios. Newen la usa en vez de la suya: anotas tus series, te sugiere cuándo subir peso y sumas XP igual.</p>'+
   '<datalist id="rutCat">'+[...new Set(cat)].sort((a,b)=>a.localeCompare(b,'es')).map(n=>'<option value="'+esc(n)+'"></option>').join('')+'</datalist>'+
   R.dias.map((d,i)=>'<div class="rut-dia"><div class="rut-dh"><b>Día '+(i+1)+'</b><input class="fd-q" data-rut="'+i+':t" value="'+esc(d.t||'')+'" placeholder="Ej. Pecho y tríceps" maxlength="40" aria-label="Nombre del día '+(i+1)+'">'+(R.dias.length>1?'<button type="button" class="fd-del" data-rutdeld="'+i+'" aria-label="Borrar día '+(i+1)+'">🗑</button>':'')+'</div>'+
     d.ex.map((e,j)=>'<div class="rut-ex"><div class="rut-er"><input class="fd-q" list="rutCat" data-rut="'+i+':'+j+':n" value="'+esc(e.n||'')+'" placeholder="Ejercicio (ej. Sentadilla con barra)" maxlength="50" aria-label="Ejercicio '+(j+1)+' del día '+(i+1)+'"><button type="button" class="fd-del" data-rutdele="'+i+':'+j+'" aria-label="Quitar ejercicio">✕</button></div>'+
       '<div class="rut-g"><label><small>Series</small><input type="number" inputmode="numeric" min="1" max="10" data-rut="'+i+':'+j+':s" value="'+(e.s||3)+'"></label><label><small>Repeticiones</small><input data-rut="'+i+':'+j+':r" value="'+esc(e.r||'8–12')+'" maxlength="12" placeholder="8–12"></label>'+
       '<label><small>Descanso</small><select data-rut="'+i+':'+j+':d">'+RUT_DESC.map(x=>'<option'+(x===(e.d||'90 s')?' selected':'')+'>'+x+'</option>').join('')+'</select></label></div></div>').join('')+
     (d.ex.length<12?'<button type="button" class="fd-toggle" style="margin-top:8px" data-rutaddex="'+i+'">＋ Ejercicio</button>':'')+'</div>').join('')+
   (R.dias.length<7?'<button type="button" class="btn btn-ghost btn-block" style="margin-top:14px" data-rutaddd>＋ Agregar día</button>':'')+
   '<p class="form-error" id="rutErr" style="min-height:0"></p><button type="button" class="btn btn-primary btn-block" style="margin-top:12px" data-rutsave>Guardar mi rutina</button>'+
   (S.user&&S.user.rutOwn==='propia'?'<button type="button" class="btn btn-ghost btn-block" style="margin-top:10px" data-rutnw>Usar la rutina que arma Newen</button>':''); }
function rutOpen(){ const r=JSON.parse(JSON.stringify(rutLeer())); if(!r.dias.length) r.dias=[{t:'',ex:[{n:'',s:3,r:'8–12',d:'90 s'}]}]; S.rut=r; openSheet(rutH()); }
function rutPintar(){ const b=$('#nwTecBody'), sc=b&&b.closest('.ex-sheet')?b.closest('.ex-sheet').querySelector('.ex-panel,.sim-panel')||b.parentElement:null, y=sc?sc.scrollTop:0; openSheet(rutH()); if(sc) sc.scrollTop=y; }
function rutUsar(on){ if(!S.user){ toast('Primero arma tu perfil'); return; } S.user.rutOwn=on?'propia':'nw'; pfSave(); try{ Sync.luego(); }catch(e){} GYM.sig=null; S.day=0;
  const r=document.querySelector('#profileForm input[name="rutOwn"][value="'+S.user.rutOwn+'"]'); if(r) r.checked=true; rutVis(); renderMine(); renderDay(); renderHoy(); }
function rutVis(){ const box=$('#rutBox'); if(!box) return; const exp=(document.querySelector('#profileForm input[name="exp"]:checked')||{}).value||S.exp; box.hidden=exp==='nunca';
  const own=(document.querySelector('#profileForm input[name="rutOwn"]:checked')||{}).value==='propia', b=$('#rutEditBtn'), n=rutLeer().dias.filter(d=>d.ex&&d.ex.length).length;
  if(b){ b.hidden=!own; b.textContent=n?'✏️ Editar mi rutina ('+n+(n===1?' día)':' días)'):'📝 Escribir mi rutina'; }
  const h=$('#rutHint'); if(h){ h.hidden=!own||!!n; } }
document.addEventListener('change',e=>{ const t=e.target; if(t.matches&&t.matches('#profileForm input[name="exp"],#profileForm input[name="rutOwn"]')) rutVis(); });
function rutCampo(t){ const [i,j,f]=t.dataset.rut.split(':'), d=S.rut&&S.rut.dias[+i]; if(!d) return; if(j==='t'){ d.t=t.value.slice(0,40); return; } const e=d.ex[+j]; if(!e) return;
  if(f==='s') e.s=Math.max(1,Math.min(10,Math.round(+t.value||3))); else if(f==='r') e.r=t.value.replace(/[^0-9a-zA-Z\s–\-x×]/g,'').slice(0,12); else if(f==='d') e.d=RUT_DESC.includes(t.value)?t.value:'90 s'; else e.n=t.value.replace(/[<>]/g,'').slice(0,50); }
document.addEventListener('input',e=>{ if(e.target.dataset&&e.target.dataset.rut) rutCampo(e.target); });
document.addEventListener('change',e=>{ if(e.target.dataset&&e.target.dataset.rut) rutCampo(e.target); });
document.addEventListener('click',e=>{ const t=e.target; if(!t.closest) return;
  if(t.closest('#rutEditBtn,[data-rutedit]')){ e.preventDefault(); rutOpen(); return; }
  if(!S.rut||!t.closest('#nwTecBody')) return;
  const ax=t.closest('[data-rutaddex]'); if(ax){ const d=S.rut.dias[+ax.dataset.rutaddex], u=d.ex[d.ex.length-1]||{}; d.ex.push({n:'',s:u.s||3,r:u.r||'8–12',d:u.d||'90 s'}); rutPintar(); const L=$$('[data-rut$=":n"]').filter(x=>x.dataset.rut.startsWith(ax.dataset.rutaddex+':')); if(L.length) L[L.length-1].focus(); return; }
  if(t.closest('[data-rutaddd]')){ S.rut.dias.push({t:'',ex:[{n:'',s:3,r:'8–12',d:'90 s'}]}); rutPintar(); return; }
  const dd=t.closest('[data-rutdeld]'); if(dd){ S.rut.dias.splice(+dd.dataset.rutdeld,1); rutPintar(); return; }
  const de=t.closest('[data-rutdele]'); if(de){ const [i,j]=de.dataset.rutdele.split(':').map(Number); S.rut.dias[i].ex.splice(j,1); if(!S.rut.dias[i].ex.length) S.rut.dias[i].ex.push({n:'',s:3,r:'8–12',d:'90 s'}); rutPintar(); return; }
  if(t.closest('[data-rutnw]')){ rutUsar(false); S.rut=null; closeTec(); toast('Volviste a la rutina que arma Newen. La tuya queda guardada.'); return; }
  if(t.closest('[data-rutsave]')){ $$('#nwTecBody [data-rut]').forEach(rutCampo);
    const dias=S.rut.dias.map((d,i)=>({t:(d.t||'').trim()||'Día '+(i+1),ex:d.ex.filter(x=>(x.n||'').trim()).map(x=>({n:x.n.trim(),s:x.s||3,r:String(x.r||'8–12').replace(/-/g,'–').trim()||'8–12',d:x.d||'90 s'}))})).filter(d=>d.ex.length);
    if(!dias.length){ const er=$('#rutErr'); if(er) er.textContent='Escribe al menos un ejercicio.'; return; }
    try{ localStorage.setItem('newen.v3.rutina',JSON.stringify({dias,f:hoyISO()})); }catch(_){}
    S.rut=null; closeTec(); rutUsar(true); toast('📝 Tu rutina quedó guardada: '+dias.length+(dias.length===1?' día':' días')); try{ go('rutina'); }catch(_){} } });

/* ---------- Comidas 3.2: base de alimentos chilena (por 1 porción). Valores aproximados de tablas nutricionales estándar ---------- */
/* [nombre, porción, gramos, kcal, proteína, carbohidratos, grasas, fibra, categoría, emoji, etiquetas para alergias y preferencias] */
const FD_DB=[
 ['Marraqueta','1 unidad',100,270,8.5,56,1.5,2.5,'pan','🥖','gluten'],
 ['Media marraqueta','½ unidad',50,135,4.3,28,.8,1.3,'pan','🥖','gluten'],
 ['Hallulla','1 unidad',90,280,7.5,49,6,2,'pan','🥯','gluten'],
 ['Pan de molde integral','2 rebanadas',60,150,7,25,2.5,4,'pan','🍞','gluten'],
 ['Pan pita integral','1 unidad',60,160,6,32,1.5,4,'pan','🫓','gluten'],
 ['Tortilla de trigo','1 unidad',40,120,3,20,3,1,'pan','🌯','gluten'],
 ['Avena','½ taza',40,150,5,27,2.7,4,'cereal','🥣','avena'],
 ['Granola','½ taza',50,225,5,32,9,3,'cereal','🥣','avena frutos'],
 ['Cereal de desayuno','1 taza',30,115,2,25,1,1.5,'cereal','🥣','gluten'],
 ['Arroz blanco','1 taza cocido',160,205,4.3,45,.4,.6,'cereal','🍚',''],
 ['Arroz integral','1 taza cocido',195,215,5,45,1.8,3.5,'cereal','🍚',''],
 ['Fideos','1 taza cocidos',140,220,8,43,1.3,2.5,'cereal','🍝','gluten'],
 ['Fideos con salsa de tomate','1 plato',300,390,12,70,7,5,'plato','🍝','gluten'],
 ['Quínoa','1 taza cocida',185,220,8,39,3.5,5,'cereal','🍚',''],
 ['Papas cocidas','1 taza',150,130,3,30,.2,2.7,'cereal','🥔',''],
 ['Puré de papas','1 taza',210,210,4,35,7,3,'cereal','🥔','lactosa animal'],
 ['Papas fritas','1 porción mediana',120,365,4,48,17,4,'frito','🍟',''],
 ['Choclo','1 taza',150,145,5,32,2,4,'cereal','🌽',''],
 ['Porotos con riendas','1 plato',350,420,18,70,7,15,'leg','🍲','legumbres gluten'],
 ['Porotos granados','1 plato',350,380,16,60,8,12,'leg','🍲','legumbres'],
 ['Lentejas guisadas','1 plato',300,340,20,52,5,15,'leg','🍲','legumbres'],
 ['Garbanzos cocidos','1 taza',165,270,15,45,4,12,'leg','🫘','legumbres'],
 ['Pechuga de pollo a la plancha','150 g',150,248,46,0,5.4,0,'prot','🍗','pollo carne animal'],
 ['Trutro de pollo asado','1 unidad',120,250,30,0,14,0,'prot','🍗','pollo carne animal'],
 ['Pollo arvejado','1 plato',350,420,32,30,18,6,'plato','🍲','pollo carne animal'],
 ['Huevo','1 unidad',50,72,6.3,.4,4.8,0,'prot','🥚','huevo animal'],
 ['Huevos revueltos','2 huevos',110,200,13,2,15,0,'prot','🍳','huevo animal'],
 ['Carne de vacuno magra','150 g',150,270,40,0,12,0,'prot','🥩','roja carne animal'],
 ['Carne molida','150 g',150,320,38,0,18,0,'prot','🥩','roja carne animal'],
 ['Salmón','150 g',150,310,33,0,19,0,'prot','🐟','pescado carne animal'],
 ['Merluza','150 g',150,135,28,0,2,0,'prot','🐟','pescado carne animal'],
 ['Atún en agua','1 lata',120,130,29,0,1,0,'prot','🐟','pescado carne animal'],
 ['Jamón de pavo','3 láminas',45,50,8,1.5,1.2,0,'prot','🥓','carne animal'],
 ['Quesillo','1 trozo',100,105,13,3,4.5,0,'lacteo','🧀','lactosa animal'],
 ['Queso gauda','2 láminas',30,107,7.5,0,8.3,0,'lacteo','🧀','lactosa animal'],
 ['Tofu','150 g',150,120,13,3,7,1,'prot','🧈','soya'],
 ['Vienesa','1 unidad',45,130,5,2,11,0,'frito','🌭','carne animal'],
 ['Chorizo','1 unidad',80,300,14,2,26,0,'frito','🌭','roja carne animal'],
 ['Leche descremada','1 taza',200,70,7,10,.2,0,'lacteo','🥛','lactosa animal'],
 ['Leche entera','1 taza',200,125,6.5,9.5,6.5,0,'lacteo','🥛','lactosa animal'],
 ['Leche sin lactosa','1 taza',200,90,6.5,10,2.5,0,'lacteo','🥛','animal'],
 ['Bebida vegetal de almendras','1 taza',200,30,1,1,2.5,.5,'lacteo','🥛','frutos'],
 ['Yogur natural','1 unidad',125,75,5,8,2.5,0,'lacteo','🥛','lactosa animal'],
 ['Yogur protein','1 unidad',155,125,15,13,1,0,'lacteo','🥛','lactosa animal'],
 ['Ensalada chilena','1 porción con aceite',150,75,1.5,7,4.5,2,'verd','🥗',''],
 ['Ensalada de lechuga','1 porción',100,15,1,3,.2,1.5,'verd','🥬',''],
 ['Tomate','1 unidad',120,22,1,5,.2,1.5,'verd','🍅',''],
 ['Palta','¼ unidad',50,80,1,4,7.5,3.4,'grasa','🥑','palta'],
 ['Brócoli cocido','1 taza',150,50,4,10,.6,5,'verd','🥦','brocoli'],
 ['Zanahoria rallada','½ taza',55,23,.5,5,.1,1.5,'verd','🥕',''],
 ['Porotos verdes','1 taza',125,44,2.4,10,.3,4,'verd','🫛',''],
 ['Pepino','1 taza',120,18,1,4,.1,1,'verd','🥒',''],
 ['Verduras salteadas','1 taza',150,90,3,12,4,4,'verd','🥦',''],
 ['Plátano','1 unidad',120,107,1.3,27,.4,3,'fruta','🍌','platano'],
 ['Manzana','1 unidad',180,94,.5,25,.3,4.3,'fruta','🍎',''],
 ['Naranja','1 unidad',180,85,1.7,21,.2,4.3,'fruta','🍊',''],
 ['Frutillas','1 taza',150,48,1,11.5,.5,3,'fruta','🍓',''],
 ['Uvas','1 taza',150,104,1,27,.2,1.4,'fruta','🍇',''],
 ['Kiwi','1 unidad',75,46,.9,11,.4,2.3,'fruta','🥝',''],
 ['Durazno','1 unidad',150,60,1.4,14,.4,2.3,'fruta','🍑',''],
 ['Pera','1 unidad',180,100,.7,27,.2,5.5,'fruta','🍐',''],
 ['Aceite de oliva','1 cucharadita',5,45,0,0,5,0,'grasa','🫒',''],
 ['Mantequilla de maní','1 cucharada',16,95,4,3,8,1,'grasa','🥜','frutos'],
 ['Almendras o nueces','1 puñado',30,175,6,6,15,3.5,'grasa','🌰','frutos'],
 ['Mantequilla','1 cucharadita',5,36,0,0,4,0,'grasa','🧈','lactosa animal'],
 ['Mayonesa','1 cucharada',15,100,0,.2,11,0,'grasa','🥫','huevo animal'],
 ['Manjar','1 cucharada',20,64,1.4,11,1.6,0,'dulce','🍯','lactosa animal'],
 ['Mermelada','1 cucharada',20,50,0,13,0,.2,'dulce','🍯',''],
 ['Azúcar','1 cucharadita',5,20,0,5,0,0,'dulce','🍬',''],
 ['Completo italiano','1 unidad',250,520,15,45,31,4,'frito','🌭','gluten palta carne animal'],
 ['Sopaipilla','1 unidad',60,220,3,25,12,1,'frito','🟠','gluten'],
 ['Empanada de pino','1 unidad',250,600,22,60,30,3,'frito','🥟','gluten roja huevo carne animal'],
 ['Empanada de queso','1 unidad',150,420,13,35,25,1.5,'frito','🥟','gluten lactosa animal'],
 ['Pastel de choclo','1 porción',400,650,30,65,30,6,'plato','🥧','roja pollo huevo carne animal'],
 ['Cazuela de vacuno','1 plato',500,400,30,35,15,5,'plato','🍲','roja carne animal'],
 ['Cazuela de pollo','1 plato',500,350,28,35,10,5,'plato','🍲','pollo carne animal'],
 ['Charquicán','1 plato',350,380,20,45,13,6,'plato','🍲','roja huevo carne animal'],
 ['Humita','1 unidad',200,300,7,45,11,4,'plato','🌽',''],
 ['Pollo asado con papas fritas','1 plato',450,950,48,60,55,5,'frito','🍗','pollo carne animal'],
 ['Lomo a lo pobre','1 plato',550,1100,50,70,65,6,'frito','🥩','roja huevo carne animal'],
 ['Churrasco italiano','1 sándwich',300,700,35,50,38,4,'plato','🥪','gluten palta roja carne animal'],
 ['Barros Luco','1 sándwich',250,650,38,50,32,2,'plato','🥪','gluten lactosa roja carne animal'],
 ['Ave palta','1 sándwich',250,520,28,52,22,5,'plato','🥪','gluten palta pollo huevo carne animal'],
 ['Pan con palta','1 marraqueta',150,400,10,62,16,9,'pan','🥑','gluten palta'],
 ['Pan con huevo','1 marraqueta',160,420,21,58,11,2.5,'pan','🍳','gluten huevo animal'],
 ['Pizza','2 trozos',200,560,24,66,22,4,'frito','🍕','gluten lactosa animal'],
 ['Sushi','10 piezas',250,450,15,70,12,3,'plato','🍣','pescado soya carne animal'],
 ['Hamburguesa con pan','1 unidad',220,540,28,40,29,2,'frito','🍔','gluten roja carne animal'],
 ['Café con leche','1 taza',250,60,3.5,5,3,0,'beb','☕','lactosa animal'],
 ['Té o café sin azúcar','1 taza',250,2,0,0,0,0,'beb','🍵',''],
 ['Bebida azucarada','1 lata',350,150,0,38,0,0,'dulce','🥤',''],
 ['Bebida sin azúcar','1 lata',350,2,0,0,0,0,'beb','🥤',''],
 ['Jugo natural','1 vaso',250,110,1,26,.3,.5,'fruta','🧃',''],
 ['Cerveza','1 lata',350,150,1.6,13,0,0,'dulce','🍺','gluten'],
 ['Proteína whey','1 scoop',30,120,24,3,1.5,0,'prot','🥤','lactosa animal'],
 ['Barra de cereal','1 unidad',25,100,1.5,18,2.5,1,'dulce','🍫','avena'],
 ['Barra de proteína','1 unidad',50,200,20,20,7,3,'prot','🍫','lactosa frutos animal'],
 ['Galletas de agua','5 unidades',30,130,3,21,4,1,'pan','🍘','gluten'],
 ['Galletas dulces','4 unidades',40,190,2,28,8,1,'dulce','🍪','gluten'],
 ['Chocolate','1 barra chica',30,160,2,17,9,1.5,'dulce','🍫','lactosa animal'],
 ['Papas fritas de bolsa','1 bolsa chica',40,210,2.5,22,13,1.5,'frito','🥔',''],
 ['Helado','1 bola',70,140,2.5,17,7,0,'dulce','🍨','lactosa animal']
];
const FD_EJ=FD_DB.map(r=>({n:r[0],por:r[1],gr:r[2],k:r[3],p:r[4],c:r[5],g:r[6],f:r[7],cat:r[8],ic:r[9],tg:r[10]}));

/* ---------- Comidas 3.2: diario (gratis), agua, puntaje, racha, frecuentes, comida según entrenamiento, plan semanal y estadísticas (Pro) ---------- */
const fdN=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const FD_SLOTS=[['Desayuno','🍳'],['Almuerzo','🍽️'],['Once','☕'],['Cena','🌙'],['Colación','🍎']];
const fdSlotIc=s=>(FD_SLOTS.find(x=>x[0]===s)||['','🍽️'])[1];
const fdId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const fdR1=x=>Math.round((+x||0)*10)/10;
const FD_CFG='newen.v3.comidaCfg', FD_FREC='newen.v3.comidaFrec', FD_PLAN='newen.v3.planComida';
function fdCfg(){ return leerLS(FD_CFG,1)||{}; }
function fdCfgSet(o){ try{ localStorage.setItem(FD_CFG,JSON.stringify(Object.assign(fdCfg(),o))); }catch(e){} }
/* Categoría según el nombre (para lo que llega de la IA o escrito a mano) */
function fdCatDe(n){ const t=fdN(n);
  if(/lechuga|tomate|ensalada|brocoli|zanahoria|pepino|verdura|espinaca|acelga|repollo|pimenton|zapallo|betarraga|apio|coliflor|champi|cebolla|porotos verdes|palmito/.test(t)) return 'verd';
  if(/platano|manzana|naranja|frutilla|uva|kiwi|durazno|pera|fruta|mandarina|pina|melon|sandia|arandano|frambuesa|mango/.test(t)) return 'fruta';
  if(/frit|sopaipilla|empanada|completo|vienesa|chorizo|pizza|hamburguesa|nugget|churro|papas de bolsa/.test(t)) return 'frito';
  if(/bebida|azucar|manjar|chocolate|galleta|helado|torta|queque|dulce|mermelada|cerveza|vino|pisco|kuchen|alfajor|caramelo|jugo en polvo/.test(t)) return 'dulce';
  if(/pollo|carne|vacuno|cerdo|huevo|atun|salmon|merluza|pescado|jamon|pavo|tofu|whey|proteina|reineta|camaron|mariscos|lomo|bistec|posta/.test(t)) return 'prot';
  if(/poroto|lenteja|garbanzo|arveja/.test(t)) return 'leg';
  if(/leche|yogur|queso|quesillo/.test(t)) return 'lacteo';
  if(/palta|aceite|mantequilla|mayonesa|nuez|almendra|mani/.test(t)) return 'grasa';
  if(/pan|marraqueta|hallulla|arroz|fideo|papa|avena|quinoa|choclo|tortilla|cereal|granola|pure/.test(t)) return 'cereal';
  return 'otro'; }
function fdItem(o){ return {n:String(o.n||'Alimento').slice(0,60),por:String(o.por||'1 porción').slice(0,40),gr:Math.max(0,+o.gr||0),k:Math.max(0,+o.k||0),p:Math.max(0,+o.p||0),c:Math.max(0,+o.c||0),g:Math.max(0,+o.g||0),f:Math.max(0,+o.f||0),cat:o.cat||fdCatDe(o.n),ic:o.ic||'',x:Math.max(.25,+o.x||1)}; }
/* Comidas guardadas antes de la 3.2 eran [comida, detalle, kcal, emoji, proteína]: las pasamos al formato nuevo */
function fdNorm(m){ if(Array.isArray(m)) return {id:fdId(),slot:m[0]||'Comida',ic:m[3]||fdSlotIc(m[0]),n:String(m[1]||''),items:[fdItem({n:m[1],k:m[2],p:m[4]||0})],src:'antes',t:''};
  if(!m||typeof m!=='object') return null; return {id:m.id||fdId(),slot:m.slot||'Comida',ic:m.ic||fdSlotIc(m.slot),n:String(m.n||''),items:(Array.isArray(m.items)?m.items:[]).map(fdItem),src:m.src||'manual',t:m.t||''}; }
function fdTot(items){ return (items||[]).reduce((a,i)=>{ const x=i.x||1; a.k+=i.k*x; a.p+=i.p*x; a.c+=i.c*x; a.g+=i.g*x; a.f+=i.f*x; return a; },{k:0,p:0,c:0,g:0,f:0}); }
function fdDayTot(){ return fdTot(S.meals.flatMap(m=>m.items)); }
function fdHayVerd(items){ return items.some(i=>i.cat==='verd'||i.cat==='fruta'); }
/* Puntaje de 1 a 10 por comida, con 2 o 3 frases cortas */
function fdScore(items,slot){ const t=fdTot(items); if(t.k<5) return {s:0,fr:[]};
  const p100=t.p/(t.k/100), fat=t.g*9/t.k, verd=fdHayVerd(items), dul=items.filter(i=>i.cat==='dulce').length, frito=items.some(i=>i.cat==='frito'), fuerte=slot==='Almuerzo'||slot==='Cena';
  let s=5.5; if(p100>=6) s+=2; else if(p100>=3.5) s+=1; else if(p100<1.5&&t.k>150) s-=1;
  if(t.f>=6) s+=1; else if(t.f>=3) s+=.5; if(verd) s+=1; else if(fuerte) s-=.5;
  if(fat>.45) s-=1; s-=Math.min(2,dul); if(frito) s-=.5; if(t.k>1200) s-=1;
  s=Math.max(1,Math.min(10,Math.round(s)));
  const fr=[]; if(p100>=6) fr.push('Buena proteína'); else if(p100<3&&t.k>250) fr.push('Le falta proteína: suma huevo, pollo, atún o legumbres');
  if(verd) fr.push('Tiene verduras o fruta'); else if(fuerte) fr.push('Súmale verduras para más fibra y saciedad');
  if(fat>.45) fr.push('Bastante grasa: ojo con frituras y salsas'); if(dul) fr.push('Harta azúcar: mejor de vez en cuando');
  if(!fr.length) fr.push(t.k<200?'Colación liviana':'Comida equilibrada');
  return {s,fr:fr.slice(0,3)}; }
/* Porción multiplicada en palabras: ("2 huevos", 2) → "4 huevos"; ("1 taza", 1.5) → "1½ taza" */
function fdCant(por,x){ x=+x||1; const fr=v=>{ let e=Math.floor(v+1e-9), r=Math.round((v-e)*4)/4; if(r===1){ e++; r=0; } const t=r===.5?'½':r===.25?'¼':r===.75?'¾':''; return ((e?String(e):'')+t)||'0'; };
  const m=String(por||'').match(/^(\d+(?:[.,]\d+)?|½|¼)\s+(.*)$/); if(x===1) return String(por||''); if(!m) return fmt(x)+' × '+por;
  return fr((m[1]==='½'?.5:m[1]==='¼'?.25:parseFloat(m[1].replace(',','.')))*x)+' '+m[2]; }
const fdScCls=s=>s>=7?'a':s>=5?'b':'c';
const fdScH=s=>s?'<span class="fd-sc '+fdScCls(s)+'" aria-label="Puntaje '+s+' de 10">'+s+'/10</span>':'';
function fdDayScore(){ let k=0,a=0; S.meals.forEach(m=>{ const t=fdTot(m.items), sc=fdScore(m.items,m.slot).s; if(sc){ k+=t.k; a+=sc*t.k; } }); return k?Math.round(a/k*10)/10:0; }
/* Lo que la persona no come (alergias, no me gusta y estilo) */
function fdEvita(){ const u=S.user||{}, a=(u.fAllergy||[]).concat(u.fDislike||[]); if(u.fStyle==='vegetariana') a.push('carne'); if(u.fStyle==='vegana') a.push('carne','animal'); return a; }
const fdOk=(tg,ev)=>!(tg||'').split(' ').some(x=>x&&ev.includes(x));
/* Entrenamiento de un día de la semana (0 = lunes): lo que suma a la meta Pro */
const FD_KC={futbol:300,basquet:300,padel:250,tenis:250,running:300,ruta:350,mtb:350};
function fdAct(wd){ const out=[]; if(!S.user) return out; if(wd===undefined) wd=(new Date().getDay()+6)%7;
  try{ (weekPlan().W[wd].items||[]).forEach(x=>{ const k=x.k, p=P[k]||{}; out.push({k,t:x.t,kc:x.t==='str'?150:(FD_KC[k]||200),nm:x.t==='str'?(k==='gym'?'Gym':'Fuerza de '+String(p.name||'').toLowerCase()):(p.name||k),ic:x.t==='str'&&k==='gym'?'🏋️':(p.icon||'🏃')}); }); }catch(e){}
  return out; }
function fdMetas(wd){ const u=S.user, ok=u&&u.age&&u.weight&&u.height, base=ok?calc(u):{kcal:2000,prot:100}, act=fdAct(wd);
  const extra=S.pro?Math.min(450,act.reduce((a,x)=>a+x.kc,0)):0, kcal=base.kcal+extra, prot=base.prot, g=Math.round(kcal*.28/9), c=Math.max(0,Math.round((kcal-prot*4-g*9)/4));
  const w=ok?u.weight:70, agua=Math.min(4000,Math.max(1500,Math.round((w*35+(act.length?500:0))/250)*250));
  return {kcal,prot,g,c,f:u&&u.sex==='m'?25:30,agua,base:base.kcal,extra,act,ok:!!ok}; }

/* Historial diario (viaja en la cuenta dentro de nivel): sirve para XP, racha, chapitas y estadísticas */
function fdHist(){ if(!S.nv) return; if(!S.nv.com) S.nv.com={}; const h=hoyISO(), M=fdMetas(), t=fdDayTot(), n=S.meals.length, a=S.agua||0;
  const vd=S.meals.filter(m=>(m.slot==='Almuerzo'||m.slot==='Cena')&&fdHayVerd(m.items)).length;
  const rec={n,k:Math.round(t.k),p:Math.round(t.p),a,pm:n&&t.p>=M.prot*.95?1:0,am:a>=M.agua?1:0,s:fdDayScore(),mk:M.kcal,vd};
  const prev=JSON.stringify(S.nv.com[h]||null); if(!n&&!a) delete S.nv.com[h]; else S.nv.com[h]=rec;
  const lim=diasAtras(75); Object.keys(S.nv.com).forEach(f=>{ if(f<lim) delete S.nv.com[f]; });
  if(JSON.stringify(S.nv.com[h]||null)!==prev) nvSave(); }
const FD_XP_COMIDA=5, FD_XP_PROT=10, FD_XP_AGUA=5;
const fdXPdia=r=>r?Math.min(4,r.n||0)*FD_XP_COMIDA+(r.pm?FD_XP_PROT:0)+(r.am?FD_XP_AGUA:0):0;
function fdXP(desde){ return Object.entries((S.nv&&S.nv.com)||{}).reduce((a,[f,r])=>a+(!desde||f>=desde?fdXPdia(r):0),0); }
/* Racha: días seguidos con 2 o más comidas registradas (hoy cuenta si ya llevas 2) */
function fdRacha(){ const C=(S.nv&&S.nv.com)||{}, ok=f=>C[f]&&C[f].n>=2; let d=hoyISO(); if(!ok(d)) d=diasAtras(1); let n=0; while(ok(d)){ n++; d=nvSumar(d,-1); }
  const fs=Object.keys(C).filter(ok).sort(); let best=0,run=0,prev=null; fs.forEach(f=>{ run=prev&&nvSumar(prev,1)===f?run+1:1; best=Math.max(best,run); prev=f; });
  return {n,best:Math.max(best,n)}; }
function fdPinsR(){ const C=Object.values((S.nv&&S.nv.com)||{}); return {'primer-plato':C.some(r=>r.n>0),'racha-comida-7':fdRacha().best>=7,'proteina-7':C.filter(r=>r.pm).length>=7,'agua-7':C.filter(r=>r.am).length>=7}; }

/* Frecuentes: cuántas veces registraste cada alimento (en este teléfono) */
function fdFrecSumar(items){ const F=leerLS(FD_FREC,1)||{}; items.forEach(i=>{ const k=fdN(i.n); const o=F[k]||{c:0}; o.c++; o.it=Object.assign({},i,{x:1}); o.u=hoyISO(); F[k]=o; });
  const keys=Object.keys(F).sort((a,b)=>F[b].c-F[a].c).slice(0,60), G={}; keys.forEach(k=>G[k]=F[k]); try{ localStorage.setItem(FD_FREC,JSON.stringify(G)); }catch(e){} }
function fdFrecTop(n){ const F=leerLS(FD_FREC,1)||{}; return Object.values(F).sort((a,b)=>b.c-a.c).slice(0,n).map(o=>fdItem(o.it)); }

/* Guardar una comida en el diario de hoy */
function fdGuardar(d){ const items=(d.items||[]).map(fdItem).filter(i=>i.k>0||i.p>0); if(!items.length){ toast('Agrega al menos un alimento'); return false; }
  const slot=d.slot||comidaDelDia()[0], m={id:d.id||fdId(),slot,ic:fdSlotIc(slot),n:String(d.n||items.map(i=>i.n).join(', ')).slice(0,80),items,src:d.src||'manual',t:d.t||new Date().toTimeString().slice(0,5)};
  const i=S.meals.findIndex(x=>x.id===m.id), nuevo=i<0; if(nuevo){ S.meals.push(m); fdFrecSumar(items); } else S.meals[i]=m;
  stSave(); fdHist(); renderCal(); try{ renderHoy(); }catch(e){}
  toast(m.ic+' '+slot+(nuevo?' guardado'+(S.meals.length<=4?' · +'+FD_XP_COMIDA+' XP':''):' actualizado'));
  return true; }

/* ---------- Diario: tarjeta de hoy ---------- */
function fdBar(lbl,val,meta,col,un,solo){ const pct=meta?Math.min(100,Math.round(val/meta*100)):0, falta=Math.round(meta-val);
  return '<div class="fd-mac-r"><span>'+lbl+'</span>'+(solo?'<small>'+pct+'%</small>':'<small>'+fmt(Math.round(val))+'/'+fmt(meta)+' '+un+' · '+(falta>0?'<b style="color:'+col+'">faltan '+fmt(falta)+'</b>':'<b style="color:'+col+'">✓ listo</b>')+'</small>')+'</div><div class="fd-tk" role="progressbar" aria-label="'+lbl+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><i style="width:'+pct+'%;background:'+col+'"></i></div>'; }
function fdActChip(M){ if(!S.user) return ''; if(!M.act.length) return '<span class="fd-pill">😴 Día de descanso</span>';
  return M.act.map(a=>'<span class="fd-pill dep">'+a.ic+' '+esc(a.nm)+(S.pro?' +'+a.kc+' kcal':'')+'</span>').join(' '); }
function fdRenderHoy(){ const el=$('#fdHoy'); if(!el) return; const M=fdMetas(), t=fdDayTot(), solo=!!fdCfg().solo, C=2*Math.PI*40, pct=Math.min(1,t.k/M.kcal), ds=fdDayScore();
  const falta=Math.round(M.kcal-t.k), msg=!S.meals.length?'Todavía no registras nada hoy':falta>0?'Faltan '+clp(falta)+' kcal hoy':falta>-M.kcal*.1?'Llegaste a tu meta de hoy':'Pasaste tu meta por '+clp(-falta)+' kcal. Mañana es otro día';
  el.innerHTML='<div class="fd-card"><div class="fd-top"><h3>📒 Hoy</h3><button type="button" class="fd-toggle" data-fdsolo aria-pressed="'+solo+'">'+(solo?'🔢 Ver números':'🙈 Solo puntaje')+'</button></div>'+
   '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'+fdActChip(M)+'</div>'+
   (solo?'<div class="fd-ring"><div class="fd-big" style="font-size:3rem">'+(ds?String(ds).replace('.',','):'—')+'<small> /10</small></div><div><b>Puntaje del día</b><p class="nw-note" style="text-align:left;margin-top:4px">'+(S.meals.length?S.meals.length+' comida'+(S.meals.length>1?'s':'')+' registrada'+(S.meals.length>1?'s':'')+'. Ocultamos las calorías y los gramos: solo ves qué tan equilibrado vas.':'Registra lo que comes y te decimos qué tan equilibrado vas, sin números.')+'</p></div></div>':
   '<div class="fd-ring"><svg width="104" height="104" viewBox="0 0 100 100" role="img" aria-label="'+clp(t.k)+' de '+clp(M.kcal)+' calorías"><defs><linearGradient id="fdGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4D7C0F"/><stop offset="1" stop-color="#A3E635"/></linearGradient></defs><circle cx="50" cy="50" r="40" fill="none" stroke="var(--petal)" stroke-width="10"/><circle class="bar" cx="50" cy="50" r="40" fill="none" stroke-width="10" stroke-dasharray="'+(C*pct).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 50 50)"/><text x="50" y="49" text-anchor="middle" style="font:500 19px Oswald,sans-serif;fill:var(--ink)">'+clp(t.k)+'</text><text x="50" y="64" text-anchor="middle" style="font:400 10px Outfit,sans-serif;fill:var(--ink-soft)">de '+clp(M.kcal)+'</text></svg>'+
   '<div><div class="fd-k" style="margin-top:0">Calorías</div><div class="fd-big">'+clp(t.k)+' <small>kcal</small></div>'+(ds?'<div style="margin-top:6px">'+fdScH(Math.round(ds))+' <small class="nw-note">puntaje del día</small></div>':'')+'<p class="fd-falta">'+msg+'</p></div></div>')+
   '<div class="fd-k">Lo que te falta hoy</div><div class="fd-mac">'+fdBar('Proteína',t.p,M.prot,'#FB923C','g',solo)+fdBar('Carbohidratos',t.c,M.c,'#FACC15','g',solo)+fdBar('Grasas',t.g,M.g,'#22D3EE','g',solo)+fdBar('Fibra',t.f,M.f,'#A3E635','g',solo)+'</div>'+
   (M.ok?'':'<p class="fd-nt">Metas de ejemplo. <a href="#perfil" class="nw-link" style="padding:0;margin:0">Completa tu perfil</a> para calcular las tuyas.</p>')+
   (S.pro&&M.extra?'<p class="nw-note" style="text-align:left">Tu base es '+clp(M.base)+' kcal. Hoy entrenas: sumamos '+clp(M.extra)+' kcal, sobre todo en carbohidratos.</p>':'')+
   '<div class="fd-acts"><button type="button" class="btn btn-primary" data-fdadd>➕ Agregar</button><button type="button" class="btn btn-ghost" data-sub-go="escaner">📸 Escanear'+(S.pro&&ESCANER_LISTO?'':' <span class="nw-pro" style="margin-left:4px">'+(ESCANER_LISTO?'Pro':'Pronto')+'</span>')+'</button></div></div>'; }

/* ---------- Agua ---------- */
function fdRenderAgua(){ const el=$('#fdAgua'); if(!el) return; const M=fdMetas(), a=S.agua||0, n=Math.min(16,Math.ceil(M.agua/250)), ll=Math.floor(a/250), pct=Math.min(100,Math.round(a/M.agua*100));
  el.innerHTML='<div class="fd-card"><div class="fd-top"><h3>💧 Agua</h3><span class="fd-pill'+(a>=M.agua?' ok':'')+'">'+fmt(fdR1(a/1000))+' / '+fmt(M.agua/1000)+' L</span></div>'+
   '<div class="fd-tk" style="margin-top:12px" role="progressbar" aria-label="Agua de hoy" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><i style="width:'+pct+'%;background:#60A5FA"></i></div>'+
   '<div class="fd-vasos" role="group" aria-label="Vasos de 250 ml">'+Array.from({length:n},(_,i)=>'<button type="button" class="fd-vaso'+(i<ll?' on':'')+'" data-fdvaso="'+i+'" aria-label="Vaso '+(i+1)+(i<ll?', tomado':'')+'"></button>').join('')+'</div>'+
   '<div class="fd-agua-b"><button type="button" data-fdagua="250">+ Vaso 250 ml</button><button type="button" data-fdagua="500">+ Botella 500 ml</button><button type="button" data-fdagua="-250" aria-label="Quitar un vaso" style="flex:0 0 52px">−</button></div>'+
   '<p class="fd-nt">'+(a>=M.agua?'✅ Cumpliste tu agua de hoy · +'+FD_XP_AGUA+' XP':M.act.length?'Hoy entrenas: tu meta sube 500 ml. Toma un vaso antes y otro después.':'Tu meta sale de tu peso: unos 35 ml por kilo.')+'</p></div>'; }
function fdAguaSet(ml){ const M=fdMetas(), antes=S.agua||0; S.agua=Math.max(0,Math.min(6000,ml)); stSave(); fdHist();
  if(antes<M.agua&&S.agua>=M.agua){ const c=$('[data-habit="agua"]'); if(c&&!c.checked){ c.checked=true; c.dispatchEvent(new Event('change',{bubbles:true})); } toast('💧 ¡Cumpliste tu agua de hoy!'); }
  fdRenderAgua(); try{ renderHoy(); }catch(e){} }

/* ---------- Lista de hoy ---------- */
function fdRenderLista(){ const el=$('#fdLista'); if(!el) return; const solo=!!fdCfg().solo;
  if(!S.meals.length){ el.innerHTML='<div class="fd-card"><h3>🍽️ Hoy registraste</h3><p class="fd-nt">Todavía nada. Agrega tu primera comida: buscas en la lista, eliges la porción y listo. Cada comida suma '+FD_XP_COMIDA+' XP.</p></div>'; return; }
  const orden=s=>{ const i=FD_SLOTS.findIndex(x=>x[0]===s); return i<0?9:i; };
  const L=S.meals.slice().sort((a,b)=>orden(a.slot)-orden(b.slot)||String(a.t).localeCompare(String(b.t)));
  el.innerHTML='<div class="fd-card"><h3>🍽️ Hoy registraste</h3>'+L.map(m=>{ const t=fdTot(m.items), sc=fdScore(m.items,m.slot);
    return '<div class="fd-meal"><div class="fd-meal-h"><span class="fd-ic" aria-hidden="true">'+m.ic+'</span><div class="t"><b>'+esc(m.slot)+(m.src==='foto'?' · 📸':m.src==='plan'?' · 🗓️':'')+'</b><small>'+esc(m.items.map(i=>i.n).join(', '))+'</small></div>'+(solo?'':'<span class="k">'+clp(t.k)+' kcal</span>')+fdScH(sc.s)+'</div>'+
     '<p class="fd-frases">'+(solo?'':'P '+Math.round(t.p)+' g · C '+Math.round(t.c)+' g · G '+Math.round(t.g)+' g · ')+esc(sc.fr.join(' · '))+'</p>'+
     '<div class="fd-mini"><button type="button" data-fdedit="'+m.id+'">✏️ Corregir</button><button type="button" data-fdfav="'+m.id+'">⭐ Frecuente</button><button type="button" data-fddel="'+m.id+'" aria-label="Borrar '+esc(m.slot)+'">🗑</button></div></div>'; }).join('')+'</div>'; }

/* ---------- Comida según tu entrenamiento (Pro) ---------- */
const FD_PRE=[['Plátano con avena y un yogur','platano avena lactosa animal'],['Pan con palta y jamón de pavo','gluten palta carne animal'],['Tostadas con mermelada y un vaso de leche','gluten lactosa animal'],['Una fruta y un puñado de almendras','frutos'],['Arroz con pollo (si faltan 3 horas o más)','pollo carne animal'],['Pan con quesillo y una fruta','gluten lactosa animal']];
const FD_POST=[['Yogur protein con fruta','lactosa animal'],['Pollo o atún con arroz y ensalada','pollo pescado carne animal'],['Huevos revueltos con pan integral','huevo gluten animal'],['Leche con avena y plátano','lactosa avena platano animal'],['Lentejas o porotos con arroz','legumbres'],['Tofu salteado con arroz','soya']];
const FD_PROT_IDEAS=[['1 lata de atún',29,'pescado carne animal'],['150 g de pollo',46,'pollo carne animal'],['1 yogur protein',15,'lactosa animal'],['2 huevos',13,'huevo animal'],['1 plato de lentejas',20,'legumbres'],['1 scoop de whey',24,'lactosa animal'],['150 g de carne magra',40,'roja carne animal'],['150 g de tofu',13,'soya'],['1 trozo de quesillo',13,'lactosa animal'],['1 taza de garbanzos',15,'legumbres']];
function fdIdeasProt(falta){ const ev=fdEvita(), L=FD_PROT_IDEAS.filter(x=>fdOk(x[2],ev)); const out=[]; let suma=0; for(const x of L){ if(suma>=falta-5||out.length>=3) break; out.push(x); suma+=x[1]; } return out; }
function fdSug(lista,n,sem){ const ev=fdEvita(), L=lista.filter(x=>fdOk(x[1],ev)); if(!L.length) return []; const o=[]; for(let i=0;i<Math.min(n,L.length);i++) o.push(L[(sem+i)%L.length][0]); return o; }
function fdRenderEntreno(){ const el=$('#fdEntreno'); if(!el) return; if(!S.user){ el.innerHTML=''; return; } const M=fdMetas(), t=fdDayTot(), dia=new Date().getDate();
  if(!S.pro){ el.innerHTML='<div class="fd-card fd-lock"><div class="fd-top"><h3>🎯 Comida según tu entrenamiento</h3><span class="fd-pill pro">PRO</span></div><div class="fd-blur" aria-hidden="true"><div class="fd-tip az">⚽ Hoy tienes fútbol: tu meta sube 300 kcal. Antes, plátano con avena; después, pollo con arroz.</div><div class="fd-tip li">Te faltan 38 g de proteína: 1 lata de atún y 1 yogur protein.</div></div><p class="nw-note" style="text-align:left">Con Pro tu meta sube los días que entrenas y te decimos qué comer antes, después y en lo que queda del día.</p><button type="button" class="btn btn-pro btn-block" style="margin-top:10px" data-fdpro>Ver Newen Pro</button></div>'; return; }
  const faltaP=Math.round(M.prot-t.p), faltaK=Math.round(M.kcal-t.k), h=new Date().getHours(); let html='<div class="fd-card"><div class="fd-top"><h3>🎯 Tu comida de hoy</h3><span class="fd-pill pro">PRO</span></div>';
  if(M.act.length){ const a=M.act.map(x=>x.ic+' '+x.nm.toLowerCase()).join(' y '), pre=fdSug(FD_PRE,2,dia), post=fdSug(FD_POST,2,dia);
    html+='<div class="fd-tip az"><b>Hoy tienes '+esc(a)+'.</b> Tu meta sube '+clp(M.extra)+' kcal, sobre todo en carbohidratos.'+(pre.length?'<br><b>Antes (1 a 2 horas):</b> '+esc(pre.join(' o ').toLowerCase())+'.':'')+(post.length?'<br><b>Después:</b> '+esc(post.join(' o ').toLowerCase())+'.':'')+'</div>'; }
  else html+='<div class="fd-tip az">😴 <b>Hoy descansas.</b> Tu meta queda en tu base ('+clp(M.base)+' kcal). Mantén la proteína: el músculo se recupera hoy.</div>';
  if(faltaP>12){ const id=fdIdeasProt(faltaP); html+='<div class="fd-tip li">🍗 <b>Te faltan ~'+faltaP+' g de proteína</b> para tu meta'+(id.length?': '+esc(id.map(x=>x[0]).join(' + '))+' (~'+id.reduce((a,x)=>a+x[1],0)+' g).':'.')+'</div>'; }
  else if(S.meals.length) html+='<div class="fd-tip li">✅ <b>Vas bien con la proteína.</b> '+(faltaP>0?'Te faltan solo '+faltaP+' g.':'Ya llegaste a tu meta de hoy.')+'</div>';
  if(h>=17&&faltaK>350) html+='<div class="fd-tip am">🌙 Te quedan ~'+clp(faltaK)+' kcal para la once y la cena. No te saltes comidas: comer muy poco frena tu avance.</div>';
  el.innerHTML=html+'</div>'; }

/* ---------- Frecuentes ---------- */
function fdRenderFrec(){ const el=$('#fdFrec'); if(!el) return; const M=leerArr(MENUS_KEY), top=fdFrecTop(8);
  el.innerHTML='<div class="fd-card"><h3>⭐ Tus frecuentes</h3>'+
   (M.length?'<div class="fd-k">Comidas guardadas · un toque y queda registrada</div><div class="fd-chips">'+M.slice(0,12).map(x=>'<button type="button" class="fd-chip" data-fheat="m:'+x.id+'">↺ '+esc(x.n)+' · '+clp(x.k)+'</button>').join('')+'</div>':'<p class="fd-nt">Toca <b>⭐ Frecuente</b> en una comida y la registras otro día en un toque.</p>')+
   (top.length?'<div class="fd-k">Lo que más comes · toca para agregar</div><div class="fd-chips">'+top.map((i,k)=>'<button type="button" class="fd-chip" data-fdtop="'+k+'">'+(i.ic||'＋')+' '+esc(i.n)+'</button>').join('')+'</div>':'')+'</div>'; }

/* ---------- Racha, XP y desafíos de comida ---------- */
function fdRenderRacha(){ const el=$('#fdRacha'); if(!el) return; const R=fdRacha(), C=(S.nv&&S.nv.com)||{}, lun=nvLunes(hoyISO()), hoy=C[hoyISO()];
  el.innerHTML='<div class="fd-card"><div class="fd-racha"><span class="n">🔥 '+R.n+'</span><div><b>'+(R.n===1?'día seguido':'días seguidos')+' registrando</b><p class="nw-note" style="text-align:left;margin-top:2px">Cuenta el día con 2 comidas o más. Tu mejor racha: '+R.best+'.</p></div></div>'+
   '<div class="fd-wk">'+['L','M','M','J','V','S','D'].map((l,i)=>{ const f=nvSumar(lun,i), r=C[f]; return '<span><i class="'+(r&&r.n>=2?'on':'')+'">'+(r&&r.n>=2?'✓':f===hoyISO()?'·':'')+'</i>'+l+'</span>'; }).join('')+'</div>'+
   '<p class="nw-note" style="text-align:left">+'+FD_XP_COMIDA+' XP por comida (hasta 4 al día), +'+FD_XP_PROT+' si llegas a tu proteína y +'+FD_XP_AGUA+' si cumples tu agua. Hoy llevas <b>+'+fdXPdia(hoy)+' XP</b>.</p>'+
   '<button type="button" class="btn btn-ghost btn-block" style="margin-top:10px" data-fdreto>⚔️ Desafiar a un amigo en comida</button></div>'; }

/* ---------- Estadísticas (Pro) ---------- */
function fdRenderStats(){ const el=$('#fdStats'); if(!el) return; const C=(S.nv&&S.nv.com)||{}, dias=[6,5,4,3,2,1,0].map(i=>diasAtras(i)), R=dias.map(f=>C[f]||null);
  const reg=R.filter(r=>r&&r.n), mx=Math.max(...R.map(r=>Math.max(r?r.k:0,r?r.mk:0)),fdMetas().kcal)*1.1, meta=fdMetas().kcal;
  const avg=(a,k)=>a.length?a.reduce((s,r)=>s+(+r[k]||0),0)/a.length:0, top=fdFrecTop(3);
  const body='<div class="fd-bars" aria-label="Calorías de los últimos 7 días">'+'<span class="meta" style="bottom:'+(20+(meta/mx)*100)+'px" aria-hidden="true"></span>'+R.map((r,i)=>{ const h=r&&r.k?Math.max(4,Math.round(r.k/mx*100)):3, d=new Date(dias[i]+'T12:00:00');
     return '<div class="c"><i class="'+(!r||!r.k?'zero':r.k>r.mk*1.1?'over':'')+'" style="height:'+h+'px" title="'+(r?clp(r.k)+' kcal':'Sin registro')+'"></i><small>'+['D','L','M','M','J','V','S'][d.getDay()]+'</small></div>'; }).join('')+'</div>'+
   '<p class="nw-note" style="text-align:left">La línea es tu meta. En naranjo, los días que pasaste tu meta por más de 10%.</p>'+
   '<div class="fd-stat-g"><div class="fd-stat"><b>'+reg.length+'/7</b><small>días registrados</small></div><div class="fd-stat"><b>'+R.filter(r=>r&&r.pm).length+'/7</b><small>días con tu proteína</small></div>'+
   '<div class="fd-stat"><b>'+(reg.length?clp(avg(reg,'k')):'—')+'</b><small>kcal promedio</small></div><div class="fd-stat"><b>'+(R.filter(r=>r&&r.a).length?fmt(fdR1(avg(R.filter(r=>r&&r.a),'a')/1000)):'—')+' L</b><small>agua promedio</small></div>'+
   '<div class="fd-stat"><b>'+(reg.filter(r=>r.s).length?fmt(fdR1(avg(reg.filter(r=>r.s),'s'))):'—')+'</b><small>puntaje promedio</small></div><div class="fd-stat"><b>'+R.reduce((a,r)=>a+(r?r.vd||0:0),0)+'</b><small>almuerzos y cenas con verduras</small></div></div>'+
   (top.length?'<p class="fd-nt" style="margin-top:12px">Lo que más comes: <b>'+esc(top.map(i=>i.n).join(', '))+'</b>.</p>':'');
  el.innerHTML=S.pro?'<div class="fd-card"><div class="fd-top"><h3>📊 Tu semana</h3><span class="fd-pill pro">PRO</span></div>'+body+'</div>':
   '<div class="fd-card fd-lock"><div class="fd-top"><h3>📊 Tu semana</h3><span class="fd-pill pro">PRO</span></div><div class="fd-blur" aria-hidden="true">'+body+'</div><p class="nw-note" style="text-align:left">Con Pro ves tus calorías de la semana, los días que llegaste a tu proteína, tu agua y tu puntaje promedio.</p><button type="button" class="btn btn-pro btn-block" style="margin-top:10px" data-fdpro>Ver Newen Pro</button></div>'; }

function fdRender(){ if(!$('#fdHoy')) return; try{ fdRenderHoy(); fdRenderAgua(); fdRenderLista(); fdRenderEntreno(); fdRenderFrec(); fdRenderRacha(); fdRenderStats(); fdRenderPlan(); }catch(e){ console.error(e); }
  const pt=$('#planTabPro'); if(pt) pt.hidden=!!S.pro; }

/* ---------- Hoja para agregar o corregir una comida ---------- */
S.fdD=null;
function fdBuscar(q){ const t=fdN(q).trim(), ev=fdEvita(); if(!t) return [];
  const pal=t.split(/\s+/); return FD_EJ.filter(x=>{ const n=fdN(x.n); return pal.every(w=>n.includes(w)); }).sort((a,b)=>((fdN(a.n).startsWith(t)?0:1)+(a.cat==='plato'||a.cat==='frito'?1.1:0))-((fdN(b.n).startsWith(t)?0:1)+(b.cat==='plato'||b.cat==='frito'?1.1:0))||(fdOk(a.tg,ev)?0:1)-(fdOk(b.tg,ev)?0:1)).slice(0,25); }
function fdResH(){ const q=S.fdD.q||'', ev=fdEvita(), al=((S.user||{}).fAllergy)||[];
  const L=q?fdBuscar(q):fdFrecTop(6).concat(FD_EJ.filter(x=>['Marraqueta','Huevo','Pechuga de pollo a la plancha','Arroz blanco','Ensalada chilena','Palta','Plátano','Yogur protein','Café con leche'].includes(x.n))).filter((x,i,a)=>a.findIndex(y=>y.n===x.n)===i).slice(0,10);
  if(!L.length) return '<p class="fd-nt" style="padding:12px;margin:0">No encontramos “'+esc(q)+'”. Escríbelo a mano abajo con sus calorías.</p>';
  return (q?'':'<div class="fd-k" style="margin:8px 12px 0">Sugeridos</div>')+L.map(x=>{ const ri=FD_EJ.indexOf(x), warn=(x.tg||'').split(' ').filter(z=>z&&al.includes(z));
    return '<div class="fd-row"><span class="fd-ic" aria-hidden="true">'+(x.ic||'🍽️')+'</span><div class="t"><b>'+esc(x.n)+'</b><small>'+esc(x.por)+' · '+clp(x.k)+' kcal · P '+fmt(fdR1(x.p))+' g'+(warn.length?' · ⚠️ tiene '+warn.map(z=>FOOD_TXT[z]||z).join(', '):'')+'</small></div><button type="button" class="fd-add" '+(ri>=0?'data-fdpick="'+ri+'"':'data-fdpickf="'+esc(x.n)+'"')+' aria-label="Agregar '+esc(x.n)+'">+</button></div>'; }).join(''); }
function fdItemsH(){ const D=S.fdD; if(!D.items.length) return '<p class="fd-nt">Tu plato está vacío. Busca un alimento y toca <b>+</b>.</p>';
  return D.items.map((i,k)=>{ const x=i.x||1;
    return '<div class="fd-edit-it"><div class="r"><span aria-hidden="true">'+(i.ic||'🍽️')+'</span><b>'+esc(i.n)+'<small style="display:block;font-weight:400;color:var(--ink-soft)">'+esc(fdCant(i.por,x))+(i.gr&&!/\d\s*g$/.test(i.por)?' · ~'+Math.round(i.gr*x)+' g':'')+'</small></b>'+
     '<button type="button" class="fd-step" data-fdx="'+k+'" data-d="-0.5" aria-label="Menos '+esc(i.n)+'">−</button><button type="button" class="fd-step" data-fdx="'+k+'" data-d="0.5" aria-label="Más '+esc(i.n)+'">+</button><button type="button" class="fd-del" data-fdrm="'+k+'" aria-label="Quitar '+esc(i.n)+'">✕</button></div>'+
     (D.edit?'<div class="fd-grid4">'+[['k','kcal'],['p','Prot. g'],['c','Carb. g'],['g','Grasa g']].map(([f,l])=>'<label><small>'+l+'</small><input type="number" inputmode="decimal" min="0" step="1" data-fdfld="'+k+':'+f+'" value="'+Math.round(i[f]*x)+'"></label>').join('')+'</div>':'')+'</div>'; }).join(''); }
function fdTotH(){ const D=S.fdD, t=fdTot(D.items), sc=fdScore(D.items,D.slot);
  return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><b style="font-family:Oswald,sans-serif;font-size:1.3rem">'+clp(t.k)+' kcal</b> '+fdScH(sc.s)+'<small style="display:block;color:var(--ink-soft)">P '+Math.round(t.p)+' g · C '+Math.round(t.c)+' g · G '+Math.round(t.g)+' g'+(sc.fr.length?' · '+esc(sc.fr[0]):'')+'</small></div></div>'+
   '<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:.9rem"><input type="checkbox" id="fdFavChk"'+(D.fav?' checked':'')+'> ⭐ Guardar también en mis frecuentes</label>'+
   '<button type="button" class="btn btn-primary btn-block" style="margin-top:10px" data-fdsave>'+(D.id?'Guardar cambios':'Guardar en '+esc(D.slot))+'</button>'; }
function fdSheetH(){ const D=S.fdD;
  return '<h3 class="sim-h" id="nwTecTitle">'+(D.id?'✏️ Corregir comida':D.src==='foto'?'📸 Revisa tu foto':'➕ Agregar comida')+'</h3>'+
   '<p class="sim-sub">'+(D.src==='foto'?'La IA estima, no pesa: corrige porciones o valores antes de guardar.':'Busca, elige la porción y guarda. Puedes corregir cualquier valor.')+'</p>'+
   '<div class="pills fd-slots" role="radiogroup" aria-label="¿Qué comida es?">'+FD_SLOTS.map(([s,ic])=>'<label class="pill"><input type="radio" name="fdSlot" value="'+s+'"'+(D.slot===s?' checked':'')+'><span>'+ic+' '+s+'</span></label>').join('')+'</div>'+
   '<div class="fd-k">Tu plato</div><div id="fdItems">'+fdItemsH()+'</div>'+
   (D.items.length?'<button type="button" class="fd-toggle" style="margin-top:8px" data-fdedmode>'+(D.edit?'✓ Listo':'✏️ Corregir calorías y macros')+'</button>':'')+
   '<div class="fd-k">Agregar alimento</div><label class="sr-only" for="fdQ">Buscar alimento</label><input id="fdQ" class="fd-q" placeholder="Busca: marraqueta, pollo, palta…" autocomplete="off" value="'+esc(D.q||'')+'"><div class="fd-res" id="fdRes">'+fdResH()+'</div>'+
   '<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600">✍️ Escribir a mano</summary><div class="fd-grid2" style="margin-top:6px"><label style="grid-column:1/-1"><span>Nombre</span><input class="fd-q" id="fdMn" maxlength="60" placeholder="Ej. Pan amasado"></label>'+
   [['fdMk','Calorías (kcal)'],['fdMp','Proteína (g)'],['fdMc','Carbohidratos (g)'],['fdMg','Grasas (g)']].map(([id,l])=>'<label><span>'+l+'</span><input class="fd-q" id="'+id+'" type="number" inputmode="decimal" min="0"></label>').join('')+
   '</div><p class="form-error" id="fdMerr" style="min-height:0"></p><button type="button" class="btn btn-ghost btn-block" style="margin-top:8px" data-fdmanual>Agregar al plato</button></details>'+
   '<div class="fd-tot" id="fdTot">'+fdTotH()+'</div>'; }
function fdOpen(d){ S.fdD=Object.assign({slot:comidaDelDia()[0],items:[],q:'',edit:false,src:'manual'},d||{}); S.fdD.items=S.fdD.items.map(fdItem); openSheet(fdSheetH()); }
function fdRefresh(){ const a=$('#fdItems'), b=$('#fdTot'); if(a) a.innerHTML=fdItemsH(); if(b) b.innerHTML=fdTotH(); const m=$('[data-fdedmode]'); if(m) m.textContent=S.fdD.edit?'✓ Listo':'✏️ Corregir calorías y macros'; else if(S.fdD.items.length&&a) a.insertAdjacentHTML('afterend','<button type="button" class="fd-toggle" style="margin-top:8px" data-fdedmode>✏️ Corregir calorías y macros</button>'); }

document.addEventListener('input',e=>{ if(e.target.id==='fdQ'&&S.fdD){ S.fdD.q=e.target.value; const r=$('#fdRes'); if(r) r.innerHTML=fdResH(); } });
document.addEventListener('change',e=>{ const t=e.target;
  if(t.name==='fdSlot'&&S.fdD){ S.fdD.slot=t.value; const b=$('#fdTot'); if(b) b.innerHTML=fdTotH(); return; }
  if(t.id==='fdFavChk'&&S.fdD){ S.fdD.fav=t.checked; return; }
  if(t.dataset&&t.dataset.fdfld&&S.fdD){ const [k,f]=t.dataset.fdfld.split(':'), it=S.fdD.items[+k]; if(!it) return; const v=Math.max(0,Math.min(f==='k'?5000:500,+t.value||0)); it[f]=v/(it.x||1); const b=$('#fdTot'); if(b) b.innerHTML=fdTotH(); } });
document.addEventListener('click',e=>{ const t=e.target; if(!t.closest) return;
  if(t.closest('[data-fdadd]')){ fdOpen(); return; }
  if(t.closest('[data-fdpro]')){ openPro(); return; }
  if(t.closest('[data-fdsolo]')){ fdCfgSet({solo:!fdCfg().solo}); fdRender(); return; }
  const ag=t.closest('[data-fdagua]'); if(ag){ fdAguaSet((S.agua||0)+(+ag.dataset.fdagua)); return; }
  const va=t.closest('[data-fdvaso]'); if(va){ const i=+va.dataset.fdvaso, ll=Math.floor((S.agua||0)/250); fdAguaSet(i+1===ll?i*250:(i+1)*250); return; }
  const ed=t.closest('[data-fdedit]'); if(ed){ const m=S.meals.find(x=>x.id===ed.dataset.fdedit); if(m) fdOpen({id:m.id,slot:m.slot,items:JSON.parse(JSON.stringify(m.items)),src:m.src,n:m.n,t:m.t,edit:true}); return; }
  const dl=t.closest('[data-fddel]'); if(dl){ const m=S.meals.find(x=>x.id===dl.dataset.fddel); if(!m) return; if(!confirmar('¿Borrar '+m.slot.toLowerCase()+' de hoy?')) return; S.meals=S.meals.filter(x=>x!==m); stSave(); fdHist(); renderCal(); try{ renderHoy(); }catch(_){} toast('Comida borrada'); return; }
  const fv=t.closest('[data-fdfav]'); if(fv){ const m=S.meals.find(x=>x.id===fv.dataset.fdfav); if(m){ const k=fdTot(m.items); menuGuardar({n:m.n||m.items.map(i=>i.n).join(', '),k:k.k,p:k.p,c:k.c,g:k.g,items:m.items}); fdRenderFrec(); } return; }
  const tp=t.closest('[data-fdtop]'); if(tp){ const it=fdFrecTop(8)[+tp.dataset.fdtop]; if(it) fdOpen({items:[it]}); return; }
  if(t.closest('[data-fdreto]')){ fdReto(); return; }
  if(!S.fdD||!t.closest('#nwTecBody')) return;
  const pk=t.closest('[data-fdpick]'); if(pk){ const x=FD_EJ[+pk.dataset.fdpick]; if(x){ S.fdD.items.push(fdItem(x)); fdRefresh(); toast('➕ '+x.n); } return; }
  const pf=t.closest('[data-fdpickf]'); if(pf){ const it=fdFrecTop(60).find(i=>i.n===pf.dataset.fdpickf); if(it){ S.fdD.items.push(fdItem(it)); fdRefresh(); toast('➕ '+it.n); } return; }
  const sx=t.closest('[data-fdx]'); if(sx){ const it=S.fdD.items[+sx.dataset.fdx]; if(it){ it.x=Math.max(.5,Math.min(5,(it.x||1)+(+sx.dataset.d))); fdRefresh(); } return; }
  const rm=t.closest('[data-fdrm]'); if(rm){ S.fdD.items.splice(+rm.dataset.fdrm,1); fdRefresh(); return; }
  if(t.closest('[data-fdedmode]')){ S.fdD.edit=!S.fdD.edit; fdRefresh(); return; }
  if(t.closest('[data-fdmanual]')){ const v=id=>{ const el=$('#'+id); return el?el.value:''; }, n=v('fdMn').trim(), k=+v('fdMk'), er=$('#fdMerr');
    if(!n){ er.textContent='Escribe el nombre del alimento.'; return; } if(!(k>0)||k>5000){ er.textContent='Escribe las calorías (entre 1 y 5.000).'; return; }
    er.textContent=''; S.fdD.items.push(fdItem({n,k,p:+v('fdMp')||0,c:+v('fdMc')||0,g:+v('fdMg')||0,por:'1 porción',ic:'✍️'})); ['fdMn','fdMk','fdMp','fdMc','fdMg'].forEach(id=>{ const el=$('#'+id); if(el) el.value=''; }); fdRefresh(); toast('➕ '+n); return; }
  if(t.closest('[data-fdsave]')){ const D=S.fdD; if(fdGuardar(D)){ if(D.fav){ const k=fdTot(D.items); menuGuardar({n:D.n||D.items.map(i=>i.n).join(', '),k:k.k,p:k.p,c:k.c,g:k.g,items:D.items}); }
      if(D.src==='foto'){ fotoGuardar({n:D.n||D.items.map(i=>i.n).join(', '),...(k=>({k:Math.round(k.k),p:Math.round(k.p),c:Math.round(k.c),g:Math.round(k.g)}))(fdTot(D.items)),img:D.mini||''}); S.cal='saved'; S.lastMeal=D.slot; S.img=null; S.scan=null; renderCal(); }
      S.fdD=null; closeTec(); } return; }
});
function confirmar(m){ try{ return window.confirm(m); }catch(e){ return true; } }
/* Desafío de comida: abre la hoja de desafíos con "Comida" elegida */
function fdReto(){ try{ if(!Am.d||!Am.d.amigos||!Am.d.amigos.length){ toast('Agrega amigos para desafiarlos en comida'); openAgregar(); return; }
  openDesafiar([],false); setTimeout(()=>{ const r=$('input[name="dsSport"][value="comida"]'); if(r&&!r.disabled){ r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true})); } },60); }catch(e){ console.error(e); toast('No pudimos abrir los desafíos'); } }

/* ---------- Plan semanal de comidas (Pro) ---------- */
const FD_DIAS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const FD_PLAN_SEM=2, PLAN_URL='/api/plan-comidas';
const FD_TPL={
 Desayuno:[[['Avena',1],['Leche descremada',1],['Plátano',1]],[['Pan de molde integral',1],['Huevos revueltos',1],['Tomate',1]],[['Yogur protein',1],['Granola',.5],['Frutillas',1]],[['Marraqueta',.5],['Palta',1],['Jamón de pavo',1],['Café con leche',1]],[['Pan de molde integral',1],['Quesillo',1],['Naranja',1]],[['Avena',1],['Bebida vegetal de almendras',1],['Manzana',1],['Mantequilla de maní',1]]],
 Almuerzo:[[['Pechuga de pollo a la plancha',1],['Arroz blanco',1],['Ensalada chilena',1]],[['Lentejas guisadas',1],['Ensalada de lechuga',1],['Manzana',1]],[['Merluza',1],['Papas cocidas',1],['Brócoli cocido',1]],[['Carne de vacuno magra',1],['Quínoa',1],['Ensalada chilena',1]],[['Porotos granados',1],['Tomate',1]],[['Tofu',1],['Arroz integral',1],['Verduras salteadas',1]],[['Cazuela de pollo',1],['Pan de molde integral',.5]]],
 Once:[[['Pan de molde integral',1],['Quesillo',1],['Té o café sin azúcar',1]],[['Yogur natural',1],['Plátano',1]],[['Marraqueta',.5],['Huevo',2],['Té o café sin azúcar',1]],[['Pan pita integral',1],['Palta',1],['Tomate',1]],[['Almendras o nueces',1],['Manzana',1]]],
 Cena:[[['Salmón',1],['Verduras salteadas',1],['Arroz integral',.5]],[['Huevos revueltos',1],['Ensalada chilena',1],['Pan pita integral',1]],[['Pechuga de pollo a la plancha',1],['Brócoli cocido',1],['Papas cocidas',1]],[['Atún en agua',1],['Ensalada de lechuga',1],['Choclo',1],['Aceite de oliva',1]],[['Garbanzos cocidos',1],['Verduras salteadas',1]],[['Tofu',1],['Verduras salteadas',1],['Quínoa',.5]]]};
const FD_REP={Desayuno:.25,Almuerzo:.35,Once:.15,Cena:.25};
const FD_COL=[[['Yogur protein',1],['Plátano',1]],[['Pan con palta',1]],[['Almendras o nueces',1],['Manzana',1]],[['Leche descremada',1],['Avena',1]],[['Pan con huevo',1]],[['Barra de proteína',1],['Naranja',1]]];
function fdPlanCom(slot,items){ const t=fdTot(items); return {tipo:slot,n:items.map(i=>i.n).join(', '),det:items.map(i=>i.n+' ('+fdCant(i.por,i.x)+')').join(' · '),k:Math.round(t.k),p:Math.round(t.p),c:Math.round(t.c),g:Math.round(t.g),items}; }
function fdPlanLocal(){ const ev=fdEvita(), byN=n=>FD_EJ.find(x=>x.n===n), dias=[];
  for(let d=0;d<7;d++){ const M=fdMetas(d), com=[];
    Object.keys(FD_TPL).forEach((slot,si)=>{ const ok=FD_TPL[slot].filter(tp=>tp.every(([n])=>{ const x=byN(n); return x&&fdOk(x.tg,ev); })); const L=ok.length?ok:FD_TPL[slot]; const tp=L[(d*3+si)%L.length];
      let items=tp.map(([n,x])=>fdItem(Object.assign({},byN(n),{x}))); const meta=M.kcal*FD_REP[slot], k=fdTot(items).k, f=Math.max(.5,Math.min(1.5,meta/k));
      items=items.map(i=>Object.assign(i,{x:Math.max(.5,Math.round(i.x*f*2)/2)})); const t=fdTot(items);
      com.push(fdPlanCom(slot,items)); });
    const falta=M.kcal-com.reduce((a,c)=>a+c.k,0); if(falta>M.kcal*.08){ const ok=FD_COL.filter(tp=>tp.every(([n])=>{ const x=byN(n); return x&&fdOk(x.tg,ev); })), L=ok.length?ok:FD_COL, tp=L[d%L.length];
      let items=tp.map(([n,x])=>fdItem(Object.assign({},byN(n),{x}))); const f=Math.max(.5,Math.min(2,falta/fdTot(items).k)); items=items.map(i=>Object.assign(i,{x:Math.max(.5,Math.round(i.x*f*2)/2)})); com.splice(2,0,fdPlanCom('Colación',items)); }
    dias.push({d,act:M.act.map(a=>a.nm).join(' y '),kcal:M.kcal,prot:M.prot,com}); }
  return {sem:nvLunes(hoyISO()),src:'local',dias,consejo:'Plan armado con tus metas y tus preferencias. Cambia lo que quieras: lo importante es llegar a tu proteína y comer verduras en almuerzo y cena.'}; }
function fdPlanGet(){ const p=leerLS(FD_PLAN,1); return p&&p.sem===nvLunes(hoyISO())&&Array.isArray(p.dias)?p:null; }
function fdPlanUsos(){ const p=leerLS(FD_PLAN,1)||{}; return p.usosSem===nvLunes(hoyISO())?(+p.usos||0):0; }
async function fdPlanIA(){ if(S.fdPlanCargando) return; const quedan=FD_PLAN_SEM-fdPlanUsos(); if(quedan<=0){ toast('Ya armaste '+FD_PLAN_SEM+' planes esta semana. El lunes se renuevan.'); return; }
  S.fdPlanCargando=true; S.fdPlanUsadas=null; fdRenderPlan(); const u=S.user||{}, ev=fdEvita(); let plan=null, err='';
  try{ const ctl=new AbortController(), to=setTimeout(()=>ctl.abort(),60000);
    const body={dias:[0,1,2,3,4,5,6].map(d=>{ const M=fdMetas(d); return {dia:FD_DIAS[d],kcal:M.kcal,proteina:M.prot,entrena:M.act.map(a=>a.nm).join(' y ')}; }),evitar:ev.filter(x=>!['carne','animal'].includes(x)).map(x=>FOOD_TXT[x]||x),estilo:u.fStyle||'todo',objetivos:(u.goals||[]).slice(0,3)};
    const r=await fetch(PLAN_URL,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await Auth.token()},body:JSON.stringify(body),signal:ctl.signal});
    clearTimeout(to); const j=await r.json().catch(()=>null);
    if(j&&Number.isInteger(j.usadas)) S.fdPlanUsadas=j.usadas; if(r.status===429) S.fdPlanUsadas=FD_PLAN_SEM;
    if(r.ok&&j&&Array.isArray(j.dias)&&j.dias.length===7) plan={sem:nvLunes(hoyISO()),src:'ia',consejo:j.consejo||'',dias:j.dias.map((x,d)=>({d,act:x.entrena||'',kcal:fdMetas(d).kcal,prot:fdMetas(d).prot,com:(x.comidas||[]).map(c=>({tipo:c.tipo,n:c.nombre,det:c.detalle||'',k:Math.round(+c.kcal||0),p:Math.round(+c.proteina||0),c:Math.round(+c.carbohidratos||0),g:Math.round(+c.grasas||0)}))}))};
    else err=(j&&j.error)||('HTTP '+r.status); }catch(e){ err=e&&e.name==='AbortError'?'sin respuesta':'sin conexión'; }
  S.fdPlanCargando=false;
  if(plan){ plan.usosSem=nvLunes(hoyISO()); plan.usos=Number.isInteger(S.fdPlanUsadas)?S.fdPlanUsadas:fdPlanUsos()+1; try{ localStorage.setItem(FD_PLAN,JSON.stringify(plan)); }catch(e){} toast('🗓️ Tu plan de la semana está listo'); }
  else { const p=fdPlanLocal(); p.err=err; p.usosSem=nvLunes(hoyISO()); p.usos=Number.isInteger(S.fdPlanUsadas)?S.fdPlanUsadas:fdPlanUsos(); try{ localStorage.setItem(FD_PLAN,JSON.stringify(p)); }catch(e){} toast('No pudimos conectar con la IA. Te armamos un plan con tus metas.'); }
  fdRenderPlan(); }
function fdRenderPlan(){ const el=$('#fdPlan'); if(!el) return; const wd=(new Date().getDay()+6)%7; if(S.fdPlanDia===undefined) S.fdPlanDia=wd;
  if(!S.pro){ const ej=fdPlanLocal().dias[wd];
    el.innerHTML='<div class="fd-card fd-lock"><div class="fd-top"><h3>🗓️ Plan semanal de comidas</h3><span class="fd-pill pro">PRO</span></div><p class="nw-note" style="text-align:left">Un plan de 7 días con recetas simples y porciones, armado con tus metas, lo que no comes y tus días de entrenamiento.</p><div class="fd-blur" aria-hidden="true">'+ej.com.map(c=>'<div class="fd-pm"><div class="r"><span class="fd-ic">'+fdSlotIc(c.tipo)+'</span><div class="t"><b>'+c.tipo+'</b><small>'+esc(c.n)+'</small></div><span class="k">'+clp(c.k)+' kcal</span></div></div>').join('')+'</div><button type="button" class="btn btn-pro btn-block" style="margin-top:10px" data-fdpro>Desbloquear con Newen Pro</button></div>'; return; }
  const P_=fdPlanGet(), quedan=FD_PLAN_SEM-fdPlanUsos();
  let h='<div class="fd-card"><div class="fd-top"><h3>🗓️ Tu plan de la semana</h3><span class="fd-pill pro">PRO</span></div><p class="nw-note" style="text-align:left">Con tus metas de cada día, lo que no comes y tus entrenamientos.</p>';
  if(S.fdPlanCargando) return el.innerHTML=h+'<div style="display:flex;align-items:center;gap:10px;margin-top:14px"><span class="nw-spin"></span>Armando tu plan con IA…</div></div>';
  h+=(IA_LISTA?'<button type="button" class="btn btn-primary btn-block" style="margin-top:12px" data-fdplania'+(quedan<=0?' disabled':'')+'>✨ '+(P_?'Armar otro plan':'Armar mi plan con IA')+'</button><p class="fd-nt" style="text-align:center">'+(quedan>0?'Te quedan '+quedan+' de '+FD_PLAN_SEM+' esta semana':'Usaste tus '+FD_PLAN_SEM+' planes de esta semana. El lunes se renuevan.')+'</p>':
    '<button type="button" class="btn btn-primary btn-block" style="margin-top:12px" data-fdplanloc>'+(P_?'↻ Armar otro plan':'🗓️ Armar mi plan')+'</button><p class="fd-nt" style="text-align:center">El plan con IA llega pronto. Mientras tanto lo armamos con tus metas y nuestra base de comidas.</p>');
  if(!P_) return el.innerHTML=h+'</div>';
  const D=P_.dias[S.fdPlanDia]||P_.dias[0], tot=D.com.reduce((a,c)=>({k:a.k+c.k,p:a.p+c.p}),{k:0,p:0});
  h+='<div class="fd-days" role="group" aria-label="Día">'+P_.dias.map((x,i)=>'<button type="button" data-fdpd="'+i+'" aria-pressed="'+(i===S.fdPlanDia)+'">'+['L','M','M','J','V','S','D'][i]+'<small>'+(x.act?'🏃':i===wd?'hoy':'·')+'</small></button>').join('')+'</div>'+
   '<div class="fd-top" style="margin-top:12px"><b>'+FD_DIAS[S.fdPlanDia]+(S.fdPlanDia===wd?' · hoy':'')+'</b><span class="fd-pill'+(D.act?' dep':'')+'">'+(D.act?'🏃 '+esc(D.act):'😴 Descanso')+'</span></div>'+
   '<p class="fd-nt">'+clp(tot.k)+' kcal · '+tot.p+' g de proteína · tu meta: '+clp(D.kcal)+' kcal y '+D.prot+' g</p>'+
   D.com.map((c,i)=>'<div class="fd-pm"><div class="r"><span class="fd-ic" aria-hidden="true">'+fdSlotIc(c.tipo)+'</span><div class="t"><b>'+esc(c.tipo)+'</b><small>'+esc(c.n)+'</small></div><span class="k" style="font-family:Oswald,sans-serif">'+clp(c.k)+'</span></div>'+(c.det?'<p>'+esc(c.det)+'</p>':'')+'<p>P '+c.p+' g · C '+c.c+' g · G '+c.g+' g</p>'+(S.fdPlanDia===wd?'<div class="fd-mini"><button type="button" data-fdpeat="'+i+'">✓ Comí esto</button></div>':'')+'</div>').join('')+
   (P_.consejo?'<div class="fd-tip li">💡 '+esc(P_.consejo)+'</div>':'')+(P_.src==='local'&&IA_LISTA?'<p class="fd-nt">'+(P_.err?'No pudimos conectar con la IA ('+esc(P_.err)+'): este plan lo armamos con nuestra base de comidas.':'Este plan lo armamos con nuestra base de comidas.')+'</p>':'')+'</div>';
  el.innerHTML=h; }
document.addEventListener('click',e=>{ const t=e.target; if(!t.closest) return;
  if(t.closest('[data-fdplania]')){ fdPlanIA(); return; }
  if(t.closest('[data-fdplanloc]')){ const p=fdPlanLocal(); try{ localStorage.setItem(FD_PLAN,JSON.stringify(p)); }catch(_){} S.fdPlanDia=(new Date().getDay()+6)%7; fdRenderPlan(); toast('🗓️ Plan de la semana listo'); return; }
  const pd=t.closest('[data-fdpd]'); if(pd){ S.fdPlanDia=+pd.dataset.fdpd; fdRenderPlan(); return; }
  const pe=t.closest('[data-fdpeat]'); if(pe){ const P_=fdPlanGet(); if(!P_) return; const c=(P_.dias[S.fdPlanDia]||{com:[]}).com[+pe.dataset.fdpeat]; if(!c) return;
    const items=c.items&&c.items.length?c.items:[fdItem({n:c.n,por:'1 porción',k:c.k,p:c.p,c:c.c,g:c.g,cat:'otro'})];
    if(fdGuardar({slot:FD_SLOTS.some(x=>x[0]===c.tipo)?c.tipo:comidaDelDia()[0],items,src:'plan',n:c.n})){ pe.disabled=true; pe.textContent='✓ Registrado'; } } });
if(MODO_PREVIEW) window.__nw={S,go,setPro,renderCal,fdRender,fdOpen,fdGuardar,fdAguaSet,fdPlanLocal,rutOpen,rutUsar,rutVis,renderDay};

/* ---------- Inicio ---------- */
addShortToggles(); applyShort(); fillBase(); ring(); renderMsg(); renderMine(); renderSports(); renderDay(); renderCal(); renderPro(); renderAvance(); perfilInit(); stInit(); cuentasInit(); renderMine(); renderSports(); renderDay(); renderCal(); renderPro(); renderHoy(); renderMsg();
applyExp();
go('inicio');
/* Con cualquier hoja abierta, lo de atrás no se mueve: se congela la página y se devuelve al mismo punto al cerrar */
(()=>{ let y=0, lock=false;
  const sync=()=>{ const abierta=[...document.querySelectorAll('.ex-sheet')].some(sh=>!sh.hidden);
    if(abierta&&!lock){ y=window.scrollY; document.body.style.top=-y+'px'; document.body.classList.add('scroll-lock'); lock=true; }
    else if(!abierta&&lock){ document.body.classList.remove('scroll-lock'); document.body.style.top=''; window.scrollTo(0,y); lock=false; } };
  const mo=new MutationObserver(sync); document.querySelectorAll('.ex-sheet').forEach(sh=>mo.observe(sh,{attributes:true,attributeFilter:['hidden']}));
  // Toques en la zona gris: no arrastran nada
  document.addEventListener('touchmove',e=>{ if(lock&&!e.target.closest('.sheet-panel')) e.preventDefault(); },{passive:false});
  sync(); })();
})();


/* Teclado abierto: esconder la barra inferior para que no tape los campos */
(function(){
  const isField=el=>!!el&&el.matches&&el.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=range]):not([type=file]):not([type=color]),textarea,[contenteditable="true"]');
  const set=on=>document.documentElement.classList.toggle('kb-open',on);
  document.addEventListener('focusin',e=>{ if(!isField(e.target)) return; set(true);
    setTimeout(()=>{ if(document.activeElement===e.target) e.target.scrollIntoView({block:'center',behavior:'smooth'}); },320); });
  document.addEventListener('focusout',()=>setTimeout(()=>set(isField(document.activeElement)),80));
  const vv=window.visualViewport; if(vv) vv.addEventListener('resize',()=>{ if(vv.height>window.innerHeight-80&&!isField(document.activeElement)) set(false); });
})();

/* App instalable y sin conexión */
if('serviceWorker' in navigator && location.protocol==='https:') window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
