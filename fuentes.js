// APIs de imágenes y lógica pura. Sin DOM: también se importa desde Node.

// c(nombre, búsqueda de fotos, etiquetas de Danbooru, tipo, extras)
const c = (nombre, foto, anime, tipo = 'ambos', extra) => ({ nombre, foto, anime, tipo, ...extra });
// Commons tiene pocos coches verticales: en móvil se buscan más marcas. «car» a secas trae calles y torres con coches aparcados.
const COCHE_MOVIL = { fotoMovil: 'porsche OR ferrari OR lamborghini OR corvette OR mclaren OR maserati OR bugatti OR roadster OR cabriolet', animeMovil: ['sports_car', 'no_humans'] };

export const CATEGORIAS = Object.entries({
  'Para empezar': [
    c('Todo', 'landscape', ['scenery']), c('Anime', '', ['scenery'], 'anime'),
    c('Naturaleza', 'nature landscape', ['forest', 'scenery']), c('Ciudades', 'city skyline', ['cityscape', 'no_humans']),
    c('Coches', 'porsche OR ferrari OR lamborghini', ['car', 'vehicle_focus'], 'ambos', COCHE_MOVIL),
    c('Minimalista', 'minimalism OR minimalist OR silhouette', [], 'foto'),
  ],
  'Anime y juegos': [
    c('Videojuegos', '', ['final_fantasy', 'scenery'], 'anime'), c('Dragon Ball', '', ['dragon_ball', 'outdoors'], 'anime'),
    c('One Piece', '', ['one_piece', 'outdoors'], 'anime'), c('Naruto', '', ['naruto_(series)', 'outdoors'], 'anime'),
    c('Demon Slayer', '', ['kimetsu_no_yaiba', 'outdoors'], 'anime'), c('Studio Ghibli', '', ['studio_ghibli', 'outdoors'], 'anime'),
    c('Pokémon', '', ['pokemon', 'scenery'], 'anime'), c('Zelda', '', ['the_legend_of_zelda', 'outdoors'], 'anime'),
    c('Genshin Impact', '', ['genshin_impact', 'scenery'], 'anime'), c('Hatsune Miku', '', ['hatsune_miku', 'outdoors'], 'anime'),
    c('Elden Ring', '', ['elden_ring', 'scenery'], 'anime'), c('Hollow Knight', '', ['hollow_knight', 'no_humans'], 'anime'),
    c('Samuráis', 'samurai', ['samurai']), c('Robots', 'robot', ['robot', 'no_humans']),
    c('Fantasía', 'castle', ['fantasy', 'scenery']), c('Dragones', 'dragon statue', ['dragon', 'no_humans']),
  ],
  Motor: [
    c('Coches clásicos', '"classic car" OR oldtimer', ['vintage_car'], 'ambos', { fotoMovil: 'oldtimer OR cadillac OR chevrolet OR "classic car" OR "classic cars" OR "vintage car" OR "veteran cars"' }),
    c('Motos', 'motorcycle', ['motorcycle', 'vehicle_focus']), c('Aviones', 'aircraft', ['aircraft', 'no_humans']),
    c('Trenes', 'train locomotive', ['train', 'scenery']), c('Barcos', 'sailing ship', ['ship', 'ocean']),
  ],
  Naturaleza: [
    c('Montañas', 'mountain', ['mountain', 'scenery']), c('Mar', 'sea coast', ['ocean', 'scenery']),
    c('Bosques', 'forest', ['forest', 'no_humans']), c('Cascadas', 'waterfall', ['waterfall', 'scenery']),
    c('Lagos', 'lake', ['lake', 'scenery']), c('Desiertos', 'desert dunes', ['desert', 'scenery']),
    c('Volcanes', 'volcano', ['volcano']), c('Flores', 'flower', ['flower', 'no_humans']),
    c('Otoño', 'autumn', ['autumn_leaves', 'scenery']), c('Cerezos', 'cherry blossom', ['cherry_blossoms', 'scenery']),
    c('Nieve', 'snow', ['snow', 'scenery']),
  ],
  Animales: [
    c('Animales', 'wildlife', ['animal', 'no_humans']), c('Gatos', 'cat', ['cat', 'no_humans']),
    c('Perros', 'dog', ['dog', 'no_humans']), c('Lobos', 'wolf', ['wolf', 'no_humans']),
    c('Felinos', 'tiger OR lion OR leopard', ['tiger', 'no_humans']), c('Pájaros', 'bird', ['bird', 'no_humans']),
    c('Mariposas', 'butterfly', ['butterfly', 'no_humans']), c('Vida marina', 'underwater fish', ['fish', 'underwater']),
    c('Caballos', 'horse', ['horse', 'no_humans']),
  ],
  'Cielo y espacio': [
    c('Espacio', 'galaxy', ['starry_sky', 'scenery'], 'ambos', { nasa: 'galaxy' }),
    c('Planetas', 'planet', ['planet', 'space'], 'ambos', { nasa: 'planet' }),
    c('Auroras', 'aurora', ['aurora']), c('Luna', 'moon', ['full_moon', 'scenery']),
    c('Noche estrellada', 'starry sky', ['starry_sky', 'night']), c('Nubes', 'clouds sky', ['cloud', 'no_humans']),
    c('Atardeceres', 'sunset', ['sunset', 'scenery']), c('Tormentas', 'thunderstorm OR lightning', ['lightning', 'scenery']),
  ],
  Lugares: [
    c('Japón', 'japan', ['east_asian_architecture', 'scenery']), c('Arquitectura', 'architecture', ['architecture', 'scenery']),
    c('Castillos', 'castle', ['castle', 'scenery']), c('Puentes', 'bridge', ['bridge', 'scenery']),
    c('Faros', 'lighthouse', ['lighthouse']), c('Calles', 'street night', ['street', 'scenery']),
  ],
  Ambiente: [
    c('Cyberpunk', 'neon city night', ['cyberpunk']), c('Lluvia', 'rain', ['rain', 'scenery']),
    c('Acogedor', 'fireplace OR candle', ['indoors', 'no_humans']), c('Café', 'coffee cup', ['coffee', 'no_humans']),
    c('Música', 'musical instrument', ['instrument', 'no_humans']), c('Navidad', 'christmas', ['christmas_tree']),
    c('Halloween', 'halloween OR pumpkin', ["jack-o'-lantern"]),
  ],
  Arte: [
    c('Pintura clásica', 'landscape painting', [], 'foto', { museo: 'landscape' }),
    c('Abstracto', 'abstract', ['abstract']), c('Macro', '"macro photographs" OR "close-up photographs" OR "focus stacking"', [], 'foto'),
  ],
}).flatMap(([grupo, lista]) => lista.map((categoria) => ({ ...categoria, grupo })));

export const normalizar = (texto) => String(texto ?? '').toLowerCase()
  .normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// ---------- Filtro seguro (siempre puesto) ----------

const PROHIBIDAS = new Set(`
nude nudes nudity nudism naked nsfw porn porno pornography pornographic erotic erotica sex sexual sexually sexy
hentai ecchi topless bottomless breast breasts boob boobs underboob sideboob nipple nipples areola areolae cleavage
underwear panties panty pantyshot pantsu lingerie bra brassiere thong garter bikini bikinis swimsuit swimsuits
swimwear leotard ass butt buttocks thigh thighs crotch cameltoe upskirt navel midriff genitals penis pussy vagina
undressing seductive provocative suggestive fetish bondage stripper prostitute loli lolicon shota shotacon
blood bloody bleeding gore gory guro corpse corpses cadaver cadavers decapitation beheading dismemberment
mutilation suicide
desnudo desnuda desnudos desnudas desnudez sexo pornografia pornografico erotico erotica eroticos eroticas
sensual tetas pechos senos pezones culo culos nalgas muslos escote bragas tanga lenceria sujetador banador
banadores biquini biquinis pene vulva sangre sangriento sangrienta cadaveres decapitado decapitada descuartizado
violacion suicidio prostituta
`.trim().split(/\s+/));
const FRASES = [' ropa interior ', ' bathing suit ', ' traje de bano '];

export function terminoProhibido(texto) {
  const limpio = normalizar(texto);
  return limpio.split(' ').some((p) => PROHIBIDAS.has(p)) || FRASES.some((f) => ` ${limpio} `.includes(f));
}

// ---------- Palabras ----------

const VACIAS = new Set(`mejor vertical horizontal telefono pc a al algo ano anos bajo busca buscame como con dame de del donde el en es esta este estilo
fondo fondos foto fotos imagen imagenes la las lo los mas me mi movil muy o ordenador pantalla para pero
pon por que quiero se sin sobre su tipo un una unas unos ver y`.split(/\s+/));

// «clave:traducción», separadas por «|». Las claves van con tildes porque se enseñan como sugerencias.
const pares = (texto) => texto.split('|').map((par) => par.trim().split(':'));

const COMUNES = pares(`
coche:car|carro:car|auto:car|coche deportivo:sports car|deportivo:sports|carrera:race|moto:motorcycle|
motocicleta:motorcycle|avión:aircraft|barco:ship|velero:sailboat|tren:train|bici:bicycle|bicicleta:bicycle|
cohete:rocket|nave:spaceship|noche:night|nocturno:night|día:day|amanecer:sunrise|atardecer:sunset|ocaso:sunset|
lluvia:rain|lluvioso:rain|tormenta:storm|rayo:lightning|nieve:snow|nevado:snow|hielo:ice|niebla:fog|nube:cloud|
arcoíris:rainbow|cielo:sky|cielo estrellado:starry sky|sol:sun|luna:moon|estrella:star|estrellado:starry|
espacio:space|galaxia:galaxy|vía láctea:milky way|planeta:planet|nebulosa:nebula|universo:universe|
astronauta:astronaut|aurora:aurora|montaña:mountain|cordillera:mountains|volcán:volcano|colina:hill|valle:valley|
desierto:desert|playa:beach|mar:sea|océano:ocean|ola:wave|isla:island|costa:coast|faro:lighthouse|lago:lake|
río:river|cascada:waterfall|bosque:forest|selva:jungle|árbol:tree|hoja:leaf|campo:field|pradera:meadow|
jardín:garden|flor:flower|rosa:rose|girasol:sunflower|cerezo:cherry|flor cerezo:cherry blossoms|seta:mushroom|
hongo:mushroom|naturaleza:nature|paisaje:landscape|primavera:spring|verano:summer|otoño:autumn|invierno:winter|
gato:cat|gatito:kitten|perro:dog|cachorro:puppy|lobo:wolf|zorro:fox|león:lion|tigre:tiger|oso:bear|
caballo:horse|ciervo:deer|elefante:elephant|mono:monkey|conejo:rabbit|pájaro:bird|ave:bird|águila:eagle|
búho:owl|pez:fish|ballena:whale|delfín:dolphin|tiburón:shark|mariposa:butterfly|animal:animal|dragón:dragon|
unicornio:unicorn|fénix:phoenix|fantasía:fantasy|magia:magic|mago:wizard|bruja:witch|hada:fairy|
caballero:knight|guerrero:warrior|samurái:samurai|ninja:ninja|robot:robot|espada:sword|castillo:castle|
ciudad:city|pueblo:village|calle:street|puente:bridge|edificio:building|rascacielos:skyscraper|torre:tower|
iglesia:church|catedral:cathedral|templo:temple|ruina:ruins|casa:house|cabaña:cabin|arquitectura:architecture|
japón:japan|japonés:japanese|japonesa:japanese|neón:neon|luz:light|fuego:fire|fuego artificial:fireworks|
agua:water|rojo:red|roja:red|azul:blue|verde:green|amarillo:yellow|morado:purple|violeta:purple|naranja:orange|
negro:black|negra:black|blanco:white|blanca:white|dorado:golden|plateado:silver|oscuro:dark|oscura:dark|
colorido:colorful|porche:porsche|clásico:classic|antiguo:old|moderno:modern|futuro:future|futurista:futuristic|
minimalista:minimalist|abstracto:abstract|relajante:calm|tranquilo:calm|solitario:lonely|instinto:instinct|
montaña nevada:snowy mountain|volando:flying|luna llena:full moon|moto deportiva:sport motorcycle|triste:sad|
chica:girl|chico:boy|videojuego:video game|fútbol:football|música:music|guitarra:guitar|libro:book|café:coffee|
automóvil:car|vehículo:vehicle|bólido:race car|superdeportivo:supercar|todoterreno:off-road|camión:truck|
tractor:tractor|helicóptero:helicopter|submarino:submarine|globo:hot air balloon|metro:subway|carretera:road|
camino:path|autopista:highway|anochecer:dusk|crepúsculo:dusk|madrugada:night|alba:sunrise|medianoche:night|
bruma:fog|neblina:fog|relámpago:lightning|trueno:lightning|arena:sand|duna:dune|acantilado:cliff|cueva:cave|
glaciar:glacier|iceberg:iceberg|coral:coral|arrecife:reef|medusa:jellyfish|pulpo:octopus|tortuga:turtle|
pingüino:penguin|panda:panda|koala:koala|jirafa:giraffe|cebra:zebra|ardilla:squirrel|rana:frog|serpiente:snake|
araña:spider|abeja:bee|colibrí:hummingbird|loro:parrot|flamenco:flamingo|pavo real:peacock|dinosaurio:dinosaur|
tulipán:tulip|lavanda:lavender|loto:lotus|orquídea:orchid|margarita:daisy|cactus:cactus|palmera:palm tree|
bambú:bamboo|musgo:moss|helecho:fern|viñedo:vineyard|trigo:wheat|molino:windmill|granja:farm|plaza:square|
mercado:market|biblioteca:library|tejado:roof|ventana:window|puerta:door|escalera:stairs|reloj:clock|
lámpara:lamp|vela:candle|hoguera:campfire|chimenea:fireplace|humo:smoke|burbuja:bubble|gota:water drop|
reflejo:reflection|sombra:shadow|silueta:silhouette|geometría:geometric|geométrico:geometric|patrón:pattern|
textura:texture|degradado:gradient|mármol:marble|madera:wood|oro:gold|plata:silver|diamante:diamond|
cristal:glass|corazón:heart|calavera:skull|ángel:angel|demonio:demon|vampiro:vampire|sirena:mermaid|
hombre lobo:werewolf|gigante:giant|princesa:princess|rey:king|reina:queen|pirata:pirate|vaquero:cowboy|
soldado:soldier|mecha:mecha|androide:android|alienígena:alien|extraterrestre:alien|ovni:ufo|
estación espacial:space station|agujero negro:black hole|eclipse:eclipse|marte:mars|júpiter:jupiter|
saturno:saturn|tierra:earth|cometa:comet|meteorito:meteor|navidad:christmas|halloween:halloween|
calabaza:pumpkin|comida:food|fruta:fruit|fresa:strawberry|sushi:sushi|ramen:ramen|pastel:cake|tarta:cake|
helado:ice cream|té:tea|baloncesto:basketball|tenis:tennis|ajedrez:chess|piano:piano|violín:violin|
batería:drums|auriculares:headphones|acogedor:cozy|pintura:painting|cuadro:painting|arte:art|
impresionismo:impressionism|retro:retro|vintage:vintage|pixel:pixel|frío:cold|calor:hot|gris:gray|
turquesa:turquoise|marrón:brown|parís:paris|londres:london|roma:rome|tokio:tokyo|kioto:kyoto|venecia:venice|
egipto:egypt|españa:spain|italia:italy|francia:france|noruega:norway|islandia:iceland|suiza:switzerland|
grecia:greece
`);
// Títulos con nombre en español: sus palabras no cuentan como corrientes.
const TITULOS = pares(`ataque titan:attack on titan|bola dragon:dragon ball|caballero zodiaco:saint seiya|
guardián noche:demon slayer|viaje chihiro:spirited away|vecino totoro:my neighbor totoro|
princesa mononoke:princess mononoke`);

const CLAVES = [...COMUNES, ...TITULOS].map(([clave]) => clave);
const DICCIONARIO = Object.fromEntries([...COMUNES, ...TITULOS].map(([clave, valor]) => [normalizar(clave), valor]));

// Palabras corrientes («blue», «new»...): nunca son por sí solas una serie («blue» no es «blue_lock»).
const CORRIENTES = new Set(COMUNES.flatMap(([, v]) => v.split(' ')));

export const CONOCIDAS = `Naruto|One Piece|Dragon Ball|Demon Slayer|Jujutsu Kaisen|Attack on Titan|My Hero Academia|Bleach|
Hunter x Hunter|Fullmetal Alchemist|Death Note|Tokyo Ghoul|Chainsaw Man|Spy x Family|Frieren|Evangelion|Sailor Moon|
Sword Art Online|One Punch Man|Haikyuu|Blue Lock|Re:Zero|Konosuba|Steins;Gate|Cowboy Bebop|Studio Ghibli|
El viaje de Chihiro|Mi vecino Totoro|La princesa Mononoke|Your Name|Hatsune Miku|Goku|Vegeta|Luffy|Zoro|Itachi|
Sasuke|Kakashi|Gojo Satoru|Sukuna|Tanjiro|Nezuko|Levi|Eren|Pokémon|Pikachu|Charizard|The Legend of Zelda|Super Mario|
Kirby|Final Fantasy|Elden Ring|Dark Souls|Hollow Knight|Genshin Impact|Honkai Star Rail|League of Legends|Valorant|
Overwatch|Minecraft|Undertale|Cuphead|Persona 5|Nier Automata|Kingdom Hearts|Sonic|Cyberpunk Edgerunners|Arcane|
Ferrari|Lamborghini|Porsche|Mustang|Nissan Skyline|BMW|Audi|McLaren|Bugatti|Ducati|Yamaha|Kawasaki`
  .split('|').map((t) => t.trim());

export const IDEAS = `Ciudad de noche|Bosque con niebla|Playa al atardecer|Coches clásicos|Gato durmiendo|Lluvia en la ventana|
Cielo estrellado|Montañas nevadas|Samurái bajo la lluvia|Coches japoneses de noche|Faro en la tormenta|Cabaña en la nieve|
Cerezos en flor|Aurora boreal|Vía láctea sobre el desierto|Calle con neones|Castillo entre nubes|Dragón en la montaña|
Lobo en la nieve|Cascada en la selva|Lago al amanecer|Isla tropical|Campo de lavanda|Campo de girasoles|
Otoño en el bosque|Puente con niebla|Rascacielos de noche|Planeta con anillos|Astronauta en el espacio|Luna llena|
Medusas en el mar|Ballena en el océano|Moto deportiva|Avión entre nubes|Tren en la montaña|Velero al atardecer|
Café y lluvia|Hoguera en la noche|Templo japonés|Ciudad futurista|Degradado minimalista`
  .split('|').map((t) => t.trim());

// Lo que se entiende tal cual, sin traducir.
const SABIDAS = new Set([
  ...Object.values(DICCIONARIO), ...CONOCIDAS,
  ...CATEGORIAS.flatMap((x) => [x.nombre, x.foto.replaceAll(' OR ', ' '), ...x.anime]),
].flatMap((t) => normalizar(t).split(' ')).filter(Boolean));

const singulares = (p) => [p, p.replace(/s$/, ''), p.replace(/es$/, ''), p.replace(/ces$/, 'z')];
const buscarEntrada = (formas) => formas.find((v) => Object.hasOwn(DICCIONARIO, v));
const sabida = (p) => /^\d+$/.test(p) || singulares(p).some((f) => SABIDAS.has(f));

// Trozos de la frase ya traducidos, con las posiciones que ocupan; las vacías se quitan.
function analizar(palabras) {
  const quedan = palabras.map((p, i) => [p, i]).filter(([p]) => !VACIAS.has(p));
  const segmentos = [];
  for (let k = 0; k < quedan.length; k++) {
    const [p, desde] = quedan[k];
    const sig = quedan[k + 1];
    const frase = sig && buscarEntrada(singulares(p).flatMap((a) => singulares(sig[0]).map((b) => `${a} ${b}`)));
    const clave = frase || buscarEntrada(singulares(p));
    segmentos.push({
      desde, hasta: (frase ? sig[1] : desde) + 1, en: (clave ? DICCIONARIO[clave] : p).split(' '),
      conocida: Boolean(clave) || sabida(p),
    });
    if (frase) k++;
  }
  return segmentos;
}

// Devuelve las palabras en inglés; las que no están en el diccionario pasan tal cual.
export const traducir = (texto) => analizar(normalizar(texto).split(' ').filter(Boolean)).flatMap((s) => s.en);

// ---------- Erratas y sugerencias ----------

// Damerau-Levenshtein: cambiar dos letras de sitio cuenta 1.
function distancia(a, b) {
  const d = [...Array(a.length + 1)].map((_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

const margen = (t) => (t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0);
const sinVaciasAlBorde = (partes) => {
  const a = partes.findIndex((p) => !VACIAS.has(normalizar(p)));
  const b = partes.findLastIndex((p) => !VACIAS.has(normalizar(p)));
  return a < 0 ? [] : partes.slice(a, b + 1);
};

// Forma normalizada -> cómo se escribe. Lleva palabras sueltas y frases enteras («dragon ball»).
const VOCABULARIO = new Map();
for (const texto of [...CLAVES, ...Object.values(DICCIONARIO), ...CONOCIDAS, ...CATEGORIAS.map((x) => x.nombre)]) {
  const partes = sinVaciasAlBorde(texto.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean));
  for (const forma of [partes.join(' '), ...partes]) {
    const clave = normalizar(forma);
    if (clave && !VACIAS.has(clave) && !VOCABULARIO.has(clave)) VOCABULARIO.set(clave, forma);
  }
}

// ¿Se llega a la entera solo con añadir letras?
const faltan = (corta, entera) => {
  let i = 0;
  for (const l of entera) if (l === corta[i]) i++;
  return i === corta.length;
};

// La palabra o frase más parecida del vocabulario, o la misma si no hay ninguna cerca.
export function corregir(palabra) {
  const p = normalizar(palabra);
  const max = margen(p);
  if (!max || VOCABULARIO.has(p)) return p;
  const cuantas = p.split(' ').length;
  let mejor = p;
  let nota = Infinity;
  for (const candidata of VOCABULARIO.keys()) {
    const diferencia = Math.abs(candidata.length - p.length);
    if (diferencia > max || candidata.split(' ').length !== cuantas) continue;
    const d = distancia(p, candidata);
    // Menos erratas; luego misma primera letra; luego si solo faltan letras («nive» es «nieve», no «nave»); luego longitud.
    const suya = d * 100 + (candidata[0] === p[0] ? 0 : 10) + (faltan(p, candidata) ? 0 : 1 + diferencia);
    if (d <= max && suya < nota) [mejor, nota] = [candidata, suya];
  }
  return mejor;
}

const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export function sugerir(texto, max = 6) {
  const q = normalizar(texto);
  if (!q || terminoProhibido(q)) return [];
  const vistas = new Map();
  for (const opcion of [...CATEGORIAS.map((x) => x.nombre), ...CONOCIDAS, ...CLAVES, ...IDEAS]) {
    const n = normalizar(opcion);
    if (vistas.has(n)) continue;
    const orden = n.startsWith(q) ? 0
      : ` ${n}`.includes(` ${q}`) ? 1
        : q.length >= 3 && n.includes(q) ? 2
          : q.length >= 4 && [-1, 0, 1].some((x) => distancia(q, n.slice(0, q.length + x)) <= margen(q)) ? 3 : -1;
    if (orden >= 0) vistas.set(n, [orden, mayuscula(opcion)]);
  }
  return [...vistas.values()].sort(([a, x], [b, y]) => a - b || x.length - y.length).slice(0, max).map(([, t]) => t);
}

// ---------- Etiquetas de Danbooru ----------

export function ngramas(palabras) {
  const lista = [];
  for (let n = Math.min(4, palabras.length); n > 0; n--) {
    for (let desde = 0; desde + n <= palabras.length; desde++) {
      lista.push({ nombre: palabras.slice(desde, desde + n).join('_'), desde, hasta: desde + n });
    }
  }
  return lista;
}

const trozos = (nombre) => String(nombre ?? '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
// Las etiquetas de artista (1) o técnicas (5) que coinciden con una palabra común no son el tema.
const esTema = (e) => e.category !== 1 && e.category !== 5;
const esObra = (e) => e.category === 3 || e.category === 4; // serie o personaje

const CONOCIDA = 300; // ilustraciones a partir de las que una serie o personaje se da por conocido

// El autocompletado devuelve cosas sin relación con palabras desconocidas: la etiqueta, o el alias
// por el que ha salido, tiene que empezar por lo buscado o acabar en ello («goku» -> «son_goku»), sin contar
// lo que va entre paréntesis. Las poco usadas solo valen si son exactamente la etiqueta («new_york» no es «new_york_yankees»).
export function aceptarAutocomplete(busqueda, resultados) {
  const pedida = trozos(busqueda).join(' ');
  const casa = (r, nombre) => {
    const limpio = trozos(String(nombre ?? '').replace(/_?\(.*/, '')).join(' ');
    return r.post_count >= CONOCIDA && (limpio === pedida || limpio.startsWith(`${pedida} `)
      || (!pedida.includes(' ') && limpio.endsWith(` ${pedida}`)));
  };
  return (resultados ?? []).find((r) => (r.value === busqueda && esTema(r)) || (esObra(r)
    && (casa(r, r.value) || casa(r, r.antecedent))));
}

// existentes: etiqueta exacta -> datos. porFrase: palabras buscadas -> resultado del autocompletado.
export function elegirEtiquetas(palabras, existentes, porFrase = new Map()) {
  const usadas = new Set();
  const elegidas = new Map();
  for (const { nombre, desde, hasta } of ngramas(palabras)) {
    const posiciones = [...Array(hasta - desde).keys()].map((i) => desde + i);
    const exacta = existentes.get(nombre);
    const datos = exacta ?? porFrase.get(nombre);
    if (!datos || posiciones.some((i) => usadas.has(i))) continue;
    posiciones.forEach((i) => usadas.add(i));
    elegidas.set(exacta ? nombre : datos.value, [datos, posiciones]);
  }
  const lista = [...elegidas].map(([nombre, [datos, posiciones]]) => [nombre, datos, posiciones])
    .filter(([nombre]) => !terminoProhibido(nombre));
  // La serie o el personaje va primero: es la que queda sola cuando se agota la combinación.
  lista.sort(([, a], [, b]) => esObra(b) - esObra(a) || (lista.length > 2 ? a.post_count - b.post_count : 0));
  const dos = lista.slice(0, 2);
  // cubiertas: posiciones de las palabras que ya explica alguna etiqueta.
  return { ...resumir(dos), cubiertas: dos.flatMap(([, , posiciones]) => posiciones).sort((a, b) => a - b) };
}

// obra: se busca una serie o un personaje conocido, y las fotos reales solo meterían ruido.
const resumir = (lista) => ({ anime: lista.map(([nombre]) => nombre), obra: lista.some(([, datos]) => esObra(datos) && datos.post_count >= CONOCIDA) });

// ---------- Red ----------

const DANBOORU = 'https://danbooru.donmai.us';
const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const OPENVERSE = 'https://api.openverse.org/v1/images/';
const NASA = 'https://images-api.nasa.gov/search';
const CLEVELAND = 'https://openaccess-api.clevelandart.org/api/artworks/';
const WIKIPEDIA = 'https://es.wikipedia.org/w/api.php';
// Imágenes de calidad, valiosas y destacadas.
const CALIDAD = 'filetype:bitmap haswbstatement:P6731=Q63348069|P6731=Q63348040|P6731=Q63348049';

// shortcut: sin AbortSignal.any (navegadores antiguos) no hay plazo, solo cancelación.
export const conPlazo = (signal, ms) => (AbortSignal.any
  ? AbortSignal.any([AbortSignal.timeout(ms), ...(signal ? [signal] : [])])
  : signal);

const url = (base, parametros) => `${base}?${new URLSearchParams(parametros)}`;

async function pedirJson(direccion, signal) {
  const res = await fetch(direccion, { signal: conPlazo(signal, 15000) });
  if (!res.ok) throw Object.assign(new Error(`Error ${res.status}`), { status: res.status });
  return res.json();
}

export const esperar = (ms, signal) => new Promise((resolver, rechazar) => {
  signal?.throwIfAborted();
  const cortar = () => { clearTimeout(reloj); rechazar(signal.reason); };
  const reloj = setTimeout(() => { signal?.removeEventListener('abort', cortar); resolver(); }, ms);
  signal?.addEventListener('abort', cortar, { once: true });
});

async function consultarEtiquetas(nombres, signal) {
  if (!nombres.length) return new Map();
  const lista = await pedirJson(url(`${DANBOORU}/tags.json`, {
    'search[name_comma]': nombres.join(','), 'search[hide_empty]': 'true', limit: 50, only: 'name,post_count,category',
  }), signal);
  return new Map(lista.map((t) => [t.name, t]));
}

async function autocompletar(palabra, signal) {
  try {
    return aceptarAutocomplete(palabra, await pedirJson(url(`${DANBOORU}/autocomplete.json`, {
      limit: 3, 'search[type]': 'tag_query', 'search[query]': palabra,
    }), signal));
  } catch {
    signal?.throwIfAborted();
    return undefined;
  }
}

export async function buscarEtiquetas(palabras, signal) {
  const cortas = palabras.slice(0, 6);
  const nombres = [...new Set(ngramas(cortas).map((n) => n.nombre))];
  const existentes = new Map([...await consultarEtiquetas(nombres, signal)].filter(([, t]) => esTema(t)));
  // De menos a más palabras: si no caben todas, que no falten las sueltas.
  const dudosas = [...nombres].reverse().filter((n) => !existentes.has(n) && n.length > 3 && !CORRIENTES.has(n)).slice(0, 10);
  const resultados = (await Promise.all(dudosas.map((n) => autocompletar(n, signal))))
    // Un nombre de pila entre más palabras no es un personaje: «claude monet» no es «claude_von_riegan».
    .map((r, i) => (cortas.length > 1 && r?.category === 4 && !dudosas[i].includes('_')
      && r.value.replace(/_?\(.*/, '').startsWith(`${dudosas[i]}_`) ? undefined : r));
  return elegirEtiquetas(cortas, existentes, new Map(dudosas.map((n, i) => [n, resultados[i]])));
}

// Para las etiquetas que propone la IA: las que no existen se tiran.
export async function comprobarEtiquetas(etiquetas, signal) {
  const existentes = await consultarEtiquetas(etiquetas, signal);
  const reales = await Promise.all(etiquetas.map(async (e) => {
    const datos = existentes.get(e) ?? await autocompletar(e, signal);
    return datos && [datos.name ?? datos.value, datos];
  }));
  return resumir([...new Map(reales.filter((e) => e && !terminoProhibido(e[0])))].slice(0, 2));
}

// ---------- Entender lo escrito ----------

// Títulos de la Wikipedia en español que podrían explicar las palabras desconocidas.
function titulosDe(originales, sinResolver) {
  const titulos = new Map(); // título -> [desde, hasta]
  for (let n = 1; n <= 4; n++) {
    for (let desde = 0; desde + n <= originales.length; desde++) {
      const trozo = originales.slice(desde, desde + n);
      if (!sinResolver(desde, desde + n) || sinVaciasAlBorde(trozo).length !== n) continue;
      for (const forma of [trozo, trozo.map((p) => p.replace(/(?<=..)s$/, '')), trozo.map((p) => p.replace(/(?<=..)es$/, ''))]) {
        for (const titulo of [mayuscula(forma.join(' ')), forma.map(mayuscula).join(' ')]) {
          if (titulos.size < 40 && !titulos.has(titulo)) titulos.set(titulo, [desde, desde + n]);
        }
      }
    }
  }
  return titulos;
}

async function wikipedia(titulos, signal) {
  const { query } = await pedirJson(url(WIKIPEDIA, {
    action: 'query', format: 'json', formatversion: 2, origin: '*', redirects: 1, prop: 'langlinks|pageprops',
    ppprop: 'disambiguation', lllang: 'en', lllimit: 50, titles: [...titulos.keys()].join('|'),
  }), signal);
  const saltos = (lista) => new Map((lista ?? []).map((x) => [x.from, x.to]));
  const normalizados = saltos(query?.normalized);
  const redirigidos = saltos(query?.redirects);
  const paginas = new Map((query?.pages ?? []).map((p) => [p.title, p]));
  return [...titulos].flatMap(([titulo, [desde, hasta]]) => {
    const normal = normalizados.get(titulo) ?? titulo;
    const pagina = paginas.get(redirigidos.get(normal) ?? normal);
    if (!pagina || pagina.missing || pagina.pageprops?.disambiguation !== undefined) return [];
    const ingles = normalizar(String(pagina.langlinks?.[0]?.title ?? '').replace(/\(.*?\)/g, '').split(/[:–]/)[0]);
    const en = ingles.split(' ').slice(0, 4);
    // Si en inglés es la misma palabra no se ha aprendido nada, y puede ser una errata («nive» es un río).
    return ingles && ingles !== normalizar(titulo) && !terminoProhibido(ingles) ? [{ desde, hasta, en }] : [];
  });
}

async function autocorregir(palabras, signal) {
  const pedida = palabras.join(' ');
  const lista = await pedirJson(url(`${DANBOORU}/autocomplete.json`, {
    limit: 5, 'search[type]': 'tag_query', 'search[query]': palabras.join('_'),
  }), signal);
  const limpio = (t) => normalizar(String(t ?? '').replace(/_?\(.*/, ''));
  return lista.find((r) => r.type === 'tag-autocorrect' && esObra(r) && r.post_count >= 1000 && !terminoProhibido(r.value)
    && [r.value, r.antecedent].some((n) => n && distancia(pedida, limpio(n)) <= 2));
}

// Sustituye los trozos entre desde y hasta, si caben enteros y alguno seguía sin entenderse.
function sustituir(segmentos, nuevo) {
  const tocados = segmentos.filter((s) => s.desde < nuevo.hasta && s.hasta > nuevo.desde);
  if (!tocados.some((s) => !s.conocida) || tocados.some((s) => s.desde < nuevo.desde || s.hasta > nuevo.hasta)) return false;
  segmentos.splice(segmentos.indexOf(tocados[0]), tocados.length, { ...nuevo, conocida: true });
  return true;
}

// Lo escrito por el usuario -> palabras en inglés y etiquetas. tal_cual: sin Wikipedia ni corregir erratas.
export async function interpretar(texto, signal, { tal_cual = false } = {}) {
  const originales = String(texto).normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const tokens = originales.map(normalizar);
  const segmentos = analizar(tokens);
  const palabras = () => segmentos.flatMap((s) => s.en);
  let etiquetas = { anime: [], obra: false, cubiertas: [] };
  let sinEtiquetas = false;
  const etiquetar = async () => {
    try {
      etiquetas = await buscarEtiquetas(palabras(), signal);
      sinEtiquetas = false;
    } catch {
      signal?.throwIfAborted();
      etiquetas = { anime: [], obra: false, cubiertas: [] }; // las de antes eran de otras palabras
      sinEtiquetas = true;
    }
  };
  const sinResolver = (desde = 0, hasta = tokens.length) => segmentos.some((s) => !s.conocida && s.desde < hasta && s.hasta > desde);
  // Un fallo aquí no impide buscar.
  const probar = async (paso) => {
    try {
      return await paso();
    } catch {
      signal?.throwIfAborted();
      return undefined;
    }
  };

  await etiquetar();
  signal?.throwIfAborted();
  const duenos = segmentos.flatMap((s) => s.en.map(() => s));
  for (const i of etiquetas.cubiertas) duenos[i].conocida = true;

  let cambiado = false;
  const escrito = [...originales];
  let corregidas = false;
  if (!tal_cual && sinResolver()) {
    const hallados = await probar(() => wikipedia(titulosDe(originales, sinResolver), signal)) ?? [];
    // Gana la frase más larga.
    for (const hallado of hallados.sort((a, b) => (b.hasta - b.desde) - (a.hasta - a.desde))) {
      cambiado = sustituir(segmentos, hallado) || cambiado;
    }
  }
  if (!tal_cual && sinResolver()) {
    for (let n = 4; n > 0; n--) {
      for (let desde = 0; desde + n <= tokens.length; desde++) {
        const trozo = tokens.slice(desde, desde + n);
        if (!sinResolver(desde, desde + n) || sinVaciasAlBorde(trozo).length !== n) continue;
        const frase = trozo.join(' ');
        const bien = corregir(frase);
        if (bien === frase || terminoProhibido(bien)) continue;
        const en = traducir(bien);
        if (!en.length || terminoProhibido(en.join(' ')) || !sustituir(segmentos, { desde, hasta: desde + n, en })) continue;
        escrito.splice(desde, n, VOCABULARIO.get(bien), ...Array(n - 1).fill(''));
        cambiado = corregidas = true;
      }
    }
    // Si no se ha entendido nada, queda preguntar a Danbooru por la búsqueda entera.
    if (segmentos.length && segmentos.every((s) => !s.conocida)) {
      const obra = await probar(() => autocorregir(palabras(), signal));
      if (obra) {
        const nombre = obra.value.replace(/_?\(.*/, '').replace(/_/g, ' ');
        const { desde } = segmentos[0];
        const { hasta } = segmentos.at(-1);
        sustituir(segmentos, { desde, hasta, en: normalizar(nombre).split(' ') });
        escrito.splice(desde, hasta - desde, nombre, ...Array(hasta - desde - 1).fill(''));
        cambiado = corregidas = true;
      }
    }
  }
  if (cambiado) await etiquetar();
  signal?.throwIfAborted();
  return {
    palabras: palabras(),
    // «van gogh» es el pintor, no el personaje de un juego que se llama igual.
    etiquetas: etiquetas.obra && palabras().some((p) => ARTE.has(p))
      ? { anime: [], obra: false } : { anime: etiquetas.anime, obra: etiquetas.obra },
    corregido: corregidas ? escrito.filter(Boolean).join(' ') : null,
    sinEtiquetas,
  };
}

// Series y personajes que empiezan por lo escrito.
export async function sugerirObras(texto, signal) {
  const pedida = trozos(String(texto).toLowerCase()).join('_');
  if (pedida.length < 2 || terminoProhibido(pedida)) return [];
  const lista = await pedirJson(url(`${DANBOORU}/autocomplete.json`, {
    limit: 10, 'search[type]': 'tag_query', 'search[query]': pedida,
  }), signal);
  const empieza = (n) => ` ${trozos(n).join(' ')}`.includes(` ${trozos(pedida).join(' ')}`);
  return lista.filter((r) => esObra(r) && r.post_count >= CONOCIDA && !terminoProhibido(r.value)
    && (aceptarAutocomplete(pedida, [r]) || empieza(r.value) || empieza(r.antecedent ?? '')))
    .slice(0, 4)
    .map((r) => ({ texto: bonito(r.value), etiqueta: r.value, clase: r.category === 3 ? 'Serie' : 'Personaje', cuantos: r.post_count }));
}

// ---------- Cada API a Fondo ----------

export function soloHttps(direccion) {
  try {
    const { protocol, href } = new URL(direccion);
    return protocol === 'https:' ? href : '';
  } catch {
    return '';
  }
}

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export const aTexto = (html) => String(html ?? '')
  .replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (todo, e) => {
    if (e[0] !== '#') return ENTIDADES[e.toLowerCase()] ?? todo;
    const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1));
    return n <= 0x10ffff ? String.fromCodePoint(n) : todo;
  })
  .replace(/\s+/g, ' ').trim();

const recortar = (t, n = 90) => (t.length > n ? `${t.slice(0, n - 1).trim()}…` : t);

const bonito = (etiquetas) => String(etiquetas ?? '').split(' ').filter(Boolean).slice(0, 2)
  .map((e) => e.replace(/_\([^)]*\)/g, '').replace(/_/g, ' ').replace(/(^| )\p{L}/gu, (l) => l.toUpperCase()))
  .join(' y ');

const NO_SIRVEN = new Set(`comic 4koma multiple_views white_background simple_background text_focus monochrome
sketch reference_sheet parody style_parody speech_bubble subtitled watermark chibi_only letterboxed pillarboxed
white_border fake_screenshot fake_phone_screenshot screenshot_background screenshot_inset photo_background photo_inset
game_screenshot_background game_screenshot_inset cosplay_photo multiple_panels text-only_page cover album_cover
magazine_cover character_sheet poorly_drawn lowres jpeg_artifacts derp
chibi sticker sticker_sheet sprite_sheet stamp_(object) too_many character_chart color_guide variations
crossover multiple_crossover everyone lineup column_lineup annotated animalization
transparent_background grey_background beige_background two-tone_background`.split(/\s+/));
const esMeme = (etiqueta) => etiqueta === 'meme' || etiqueta.endsWith('_(meme)');

// Categorías de Commons de fotos que no son un fondo: retratos y grupos de gente, planos, letreros, aparatos,
// y lo que se llama como un coche sin serlo (el escultor Ettore Ferrari, la torre Porsche Design).
const FOTO_NO_SIRVE = /personality rights|group photographs|portrait photographs|diagrams|\bmaps\b|logos|smartphones|\bsigns\b|posters|documents|screenshots|stamps|lenses|on white background|\bseats?\b|speedometers?|dashboards?|steering wheels?|\bgauges?\b|ettore ferrari|da ferrari|piazza ferrari|porsche design|flugmotor/i;

// ¿La foto va de lo que se busca? Commons también encuentra palabras sueltas en licencias y descripciones.
// Plurales y derivados de la palabra pedida, no nombres que empiezan igual («rain» no es «Rainer»).
const FINALES = /^(e?s|y|al|ese|ing|ings|ed)$/;

// Devuelve -1 si cumple menos de esa parte de las palabras; si no, más cuanto más cumple, y el título vale doble.
export function puntos(titulo, resto, palabras, parte = 0.6) {
  const partes = (t) => normalizar(String(t).replace(/\b(cc|pd)[- ][\w. -]*/gi, ' ')).split(' ');
  const [enTitulo, enResto] = [partes(titulo), partes(resto)];
  const raices = palabras.map((p) => (p.length > 3 ? p.replace(/s$/, '') : p));
  const notas = raices.map((p) => {
    const esta = (lista) => lista.some((t) => t === p || (t.startsWith(p) && FINALES.test(t.slice(p.length))));
    return esta(enTitulo) ? 2 : esta(enResto) ? 1 : 0;
  });
  return notas.filter(Boolean).length >= Math.ceil(raices.length * parte) ? notas.reduce((a, b) => a + b, 0) : -1;
}
export const encaja = (texto, palabras) => puntos(texto, '', palabras) >= 0;

// El tamaño que pide cada formato; minimo, sobre el lado largo.
export function cabe(ancho, alto, formato, minimo = 0) {
  const r = ancho / alto;
  const forma = formato === 'movil' ? alto >= 1600 && r <= 0.8
    : formato === 'tableta' ? ancho >= 1900 && r >= 0.8 && r <= 1.3
      : ancho >= 1920 && r >= 1.2;
  return forma && Math.max(ancho, alto) >= minimo;
}
const EXTENSIONES = new Set(['jpg', 'png', 'webp', 'avif']);

export function deDanbooru(p) {
  const original = soloHttps(p.file_url);
  if (!original || p.is_deleted || p.is_banned || !EXTENSIONES.has(p.file_ext)) return null;
  if (p.rating && p.rating !== 'g') return null;
  if (String(p.tag_string).split(' ').some((e) => NO_SIRVEN.has(e) || esMeme(e)) || terminoProhibido(p.tag_string)) return null;
  const variante = (tipo) => soloHttps(p.media_asset?.variants?.find((v) => v.type === tipo)?.url);
  const titulo = [bonito(p.tag_string_character), bonito(p.tag_string_copyright?.split(' ')[0].replace(/^original$/, ''))].filter(Boolean).join(', ');
  return {
    id: `d${p.id}`,
    fuente: 'Danbooru',
    titulo: recortar(titulo || 'Ilustración'),
    autor: recortar(bonito(p.tag_string_artist) || 'Autor desconocido'),
    licencia: 'Derechos del autor original',
    licenciaUrl: '',
    pagina: `${DANBOORU}/posts/${Number(p.id)}`,
    original,
    mini: variante('720x720') || variante('360x360') || variante('sample') || original,
    muestra: variante('180x180') || variante('360x360') || original,
    media: variante('sample') || original,
    ancho: p.image_width,
    alto: p.image_height,
  };
}

export function deCommons(pagina, formato, palabras = [], minimo = 0, parte) {
  const info = pagina.imageinfo?.[0];
  const original = soloHttps(info?.url);
  const mini = soloHttps(info?.thumburl);
  // filetype:bitmap incluye TIFF, que el navegador no enseña.
  if (!original || !mini || !/\.(jpe?g|png|webp)$/i.test(original.split('?')[0])) return null;
  if (!cabe(info.width, info.height, formato, minimo)) return null;
  const meta = (clave) => String(info.extmetadata?.[clave]?.value ?? '');
  const titulo = String(pagina.title).replace(/^File:/, '').replace(/\.\w+$/, '').replace(/_/g, ' ');
  if (terminoProhibido(titulo) || terminoProhibido(meta('Categories'))) return null;
  const nota = puntos(titulo, meta('Categories'), palabras, parte);
  if (FOTO_NO_SIRVE.test(`${titulo} | ${meta('Categories')}`) || nota < 0) return null;
  return {
    id: `c${pagina.pageid}`,
    fuente: 'Wikimedia Commons',
    titulo: recortar(titulo),
    autor: recortar(aTexto(meta('Artist')) || 'Autor desconocido'),
    licencia: aTexto(meta('LicenseShortName')) || 'Consulta la página',
    licenciaUrl: soloHttps(meta('LicenseUrl')),
    pagina: soloHttps(info.descriptionurl),
    original,
    mini,
    muestra: mini.replace('/960px-', '/120px-'),
    puntos: nota,
    media: info.width > 1920 ? mini.replace('/960px-', '/1920px-') : original,
    ancho: info.width,
    alto: info.height,
  };
}

function miniOpenverse(original, miniatura) {
  if (new URL(original).hostname !== 'upload.wikimedia.org') return soloHttps(miniatura) || original;
  let nombre = original.split('?')[0].split('/').pop();
  try { nombre = decodeURIComponent(nombre); } catch { /* nombre mal codificado: se usa tal cual */ }
  return `https://commons.wikimedia.org/w/index.php?title=Special:FilePath/${encodeURIComponent(nombre)}&width=960`;
}

export function deOpenverse(r, formato, palabras = [], minimo = 0, parte) {
  const original = soloHttps(r.url);
  if (!original || r.mature) return null;
  if (!cabe(r.width, r.height, formato, minimo)) return null;
  if (terminoProhibido(r.title) || terminoProhibido((r.tags ?? []).map((t) => t.name).join(' '))) return null;
  const nota = puntos(r.title, (r.tags ?? []).map((t) => t.name).join(' '), palabras, parte);
  if (nota < 0) return null;
  const licencia = String(r.license ?? '').toLowerCase();
  const version = r.license_version ?? '';
  const mini = miniOpenverse(original, r.thumbnail);
  return {
    id: `o${r.id}`,
    fuente: 'Openverse',
    titulo: recortar(aTexto(r.title) || 'Sin título'),
    autor: recortar(aTexto(r.creator) || 'Autor desconocido'),
    licencia: licencia === 'pdm' ? 'Dominio público'
      : `${licencia === 'cc0' ? 'CC0' : `CC ${licencia.toUpperCase()}`} ${version}`.trim(),
    licenciaUrl: soloHttps(r.license_url),
    pagina: soloHttps(r.foreign_landing_url),
    original,
    mini,
    muestra: mini,
    puntos: nota,
    media: original,
    ancho: r.width,
    alto: r.height,
  };
}

// Fotos de la NASA con gente, actos o gráficos: no son un fondo.
const NASA_NO_SIRVE = /\b(portraits?|crew|employees?|awards?|ceremony|visit(s|ing)?|press|briefing|meeting|pose[sd]?|speak(s|ing)?|administrator|training|tour|diagrams?|charts?|graphs?|logos?|patch|posters?|infographics?|clean ?room|hangar|facility|assembl\w+|install\w+|test(s|ing|ed)?|hardware|technicians?|engineers?|students?)\b/i;

export function deNasa(item, formato, palabras = [], minimo = 0) {
  const d = item?.data?.[0];
  const enlaces = item?.links ?? [];
  const canonico = enlaces.find((l) => l.rel === 'canonical');
  const original = soloHttps(canonico?.href);
  if (!d?.nasa_id || !original || !/\.(jpe?g|png)$/i.test(original.split('?')[0])) return null;
  if (!cabe(canonico.width, canonico.height, formato, minimo)) return null;
  const titulo = aTexto(d.title);
  const claves = [d.keywords ?? []].flat().join(' ');
  if (NASA_NO_SIRVE.test(`${titulo} ${d.description}`) || terminoProhibido(`${titulo} ${d.description} ${claves}`)) return null;
  const nota = puntos(titulo, claves, palabras);
  if (nota < 0) return null;
  const tamano = (nombre) => soloHttps(enlaces.find((l) => String(l.href).includes(`~${nombre}.`))?.href);
  const mini = tamano('medium') || tamano('small') || tamano('thumb') || original;
  return {
    id: `n${d.nasa_id}`,
    fuente: 'NASA',
    titulo: recortar(titulo || 'Sin título'),
    autor: recortar(aTexto(d.secondary_creator || d.photographer) || 'NASA'),
    licencia: 'Uso libre según las normas de la NASA',
    licenciaUrl: 'https://www.nasa.gov/nasa-brand-center/images-and-media/',
    pagina: `https://images.nasa.gov/details/${encodeURIComponent(d.nasa_id)}`,
    original,
    mini,
    muestra: tamano('thumb') || mini,
    puntos: nota,
    media: tamano('large') || original,
    ancho: canonico.width,
    alto: canonico.height,
  };
}

// Los cuadros tienen desnudos y escenas duras que el filtro general no nombra.
const CUADRO_NO_SIRVE = /nude|venus|bather|bathing|nymph|adam and eve|leda|danae|cupid|crucif|martyr|dead|death|diana|susanna|bacch|satyr|odalisque|lamentation|battle|execution|slave/i;

export function deCleveland(obra, formato, palabras = [], minimo = 0) {
  const { web, print } = obra.images ?? {};
  const original = soloHttps(print?.url);
  const [ancho, alto] = [Number(print?.width), Number(print?.height)];
  if (!original || !/\.jpe?g$/i.test(original.split('?')[0]) || !cabe(ancho, alto, formato, minimo)) return null;
  const titulo = aTexto(obra.title);
  const texto = aTexto(`${titulo} ${obra.description ?? ''} ${obra.tombstone ?? ''}`);
  if (terminoProhibido(texto) || CUADRO_NO_SIRVE.test(texto)) return null;
  const autores = (obra.creators ?? []).map((x) => aTexto(x.description));
  const nota = puntos(titulo, aTexto(`${autores.join(' ')} ${obra.description ?? ''} ${obra.technique ?? ''}`), palabras);
  if (nota < 0) return null;
  const mini = soloHttps(web?.url) || original;
  return {
    id: `m${obra.id}`,
    fuente: 'Museo de Arte de Cleveland',
    titulo: recortar(titulo || 'Sin título'),
    autor: recortar(autores[0]?.split(' (')[0] || 'Autor desconocido'),
    licencia: 'CC0',
    licenciaUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    pagina: soloHttps(obra.url),
    original,
    mini,
    muestra: mini,
    puntos: nota,
    media: original,
    ancho,
    alto,
  };
}

// ---------- Color ----------

export const COLORES = [
  ['rojo', 'Rojo', '#d7263d'], ['naranja', 'Naranja', '#f07c1f'], ['amarillo', 'Amarillo', '#f2d024'],
  ['verde', 'Verde', '#2f9e44'], ['turquesa', 'Turquesa', '#17b8b0'], ['azul', 'Azul', '#2563eb'],
  ['morado', 'Morado', '#7c3aed'], ['rosa', 'Rosa', '#ec6ab0'], ['blanco', 'Blanco', '#f5f5f5'], ['negro', 'Negro', '#101010'],
];

// Nombre del color de un píxel (HSV); null si es gris.
function colorDe(r, g, b) {
  const max = Math.max(r, g, b);
  const croma = max - Math.min(r, g, b);
  if (max < 50) return 'negro';
  if (croma < 25 || croma / max < 0.2) return max > 190 ? 'blanco' : max < 75 ? 'negro' : null;
  const tono = (60 * (max === r ? (g - b) / croma : max === g ? (b - r) / croma + 2 : (r - g) / croma + 4) + 360) % 360;
  if (tono < 15 || tono >= 345) return max > 200 && croma / max < 0.55 ? 'rosa' : 'rojo';
  return tono < 45 ? 'naranja' : tono < 70 ? 'amarillo' : tono < 165 ? 'verde' : tono < 195 ? 'turquesa'
    : tono < 255 ? 'azul' : tono < 290 ? 'morado' : 'rosa';
}

// Fracción de píxeles de cada color, a partir de los bytes RGBA de una miniatura.
export function coloresDe(rgba) {
  const partes = Object.fromEntries(COLORES.map(([id]) => [id, 0]));
  for (let i = 0; i < rgba.length; i += 4) {
    const color = colorDe(rgba[i], rgba[i + 1], rgba[i + 2]);
    if (color) partes[color] += 4 / rgba.length;
  }
  return partes;
}

// ---------- Búsqueda ----------

const ESPACIO = new Set(`space galaxy nebula planet moon star starry mars jupiter saturn earth astronaut rocket telescope
eclipse comet hubble spaceship cosmos universe milky aurora supernova satellite`.split(/\s+/));
const ARTE = new Set(`painting paintings art artwork impressionism impressionist baroque renaissance ukiyo monet gogh renoir
turner hokusai hiroshige rembrandt cezanne degas gauguin watercolor`.split(/\s+/));
const GENERICAS = new Set(['painting', 'paintings', 'art', 'artwork']);
const TRAMOS = {
  ordenador: ['filew:>1919'],
  movil: ['filew:<3200 fileh:>3200', 'filew:3200,4800 fileh:>4900', 'filew:<2300 fileh:2400,3200'],
  tableta: ['filew:>1900 fileh:>1900'],
};

// Pide páginas hasta juntar 12; si falla una después de la primera, se queda con lo que hay.
async function juntar(queda, pedir) {
  const fondos = [];
  for (let i = 0; i < 5 && queda() && fondos.length < 12; i++) {
    try {
      fondos.push(...await pedir());
    } catch (error) {
      if (fondos.length) break;
      throw error;
    }
  }
  return fondos;
}

// estricta: lo que ha escrito el usuario; cada foto tiene que ir de eso. Las categorías ya vienen afinadas.
export function crearBusqueda({
  foto: fotoBase = '', fotoMovil, estricta = false, anime: animeBase = [], animeMovil, tipo = 'ambos',
  formato = 'ordenador', minimo = 0, nasa, museo,
}, signal) {
  const movil = formato === 'movil';
  const foto = (movil && fotoMovil) || fotoBase;
  const anime = (movil && animeMovil) || animeBase;
  const conAnime = tipo !== 'foto' && anime.length > 0;
  const conFoto = tipo !== 'anime' && foto.trim() !== '';
  // En las categorías basta una palabra («porsche OR ferrari»), pero tiene que estar: Commons también mira las descripciones.
  const palabras = normalizar(foto.replaceAll(' OR ', ' ')).split(' ').filter(Boolean);
  const parte = estricta ? 0.6 : 0.01;
  const qNasa = tipo === 'anime' ? '' : nasa || (palabras.some((p) => ESPACIO.has(p)) ? foto : '');
  const qMuseo = tipo === 'anime' ? '' : museo
    || (palabras.some((p) => ARTE.has(p)) ? palabras.filter((p) => !GENERICAS.has(p)).join(' ') || 'landscape' : '');
  const vistos = new Set();
  // Una serie o personaje a secas: primero las escenas con paisaje, que quedan mejor de fondo que un retrato.
  const obraSola = estricta && tipo === 'anime' && anime.length === 1;
  let etiquetas = obraSola ? [...anime, 'outdoors'] : anime.slice(0, 2);
  let paginaD = 1;
  let notaD = estricta && !obraSola ? 5 : 20;
  let tramoC = 0;
  let offsetC = 0;
  let paginaO = 1;
  let sinOpenverse = false;
  let finD = !conAnime;
  let finC = !conFoto;
  let finO = !conFoto;

  const nuevos = (fondos) => fondos.filter((f) => {
    if (!f) return false;
    const original = f.original.split('?')[0];
    if (vistos.has(f.id) || vistos.has(original)) return false;
    vistos.add(f.id).add(original);
    return true;
  });

  async function danbooru() {
    const lado = (base, pedido = minimo) => Math.max(base, pedido);
    const filtros = movil ? `ratio:<=0.75 height:>=${lado(1600)}`
      // En tableta el lado largo puede ser el alto: el ancho es al menos 0,8 veces ese lado.
      : formato === 'tableta' ? `ratio:0.8..1.3 width:>=${lado(1900, Math.ceil(minimo * 0.8))}`
        : `ratio:1.3..2.5 width:>=${lado(1920)}`;
    // Sin cuenta caben 2 etiquetas y order: cuenta como una; con 2, se ordena aquí cada página.
    const dos = etiquetas.length > 1;
    const limit = dos ? 200 : 100;
    const tags = `rating:g ${filtros} ${dos ? `score:>=${notaD} ` : 'order:score '}${etiquetas.join(' ')}`;
    const posts = await pedirJson(url(`${DANBOORU}/posts.json`, { limit, page: paginaD, tags }), signal);
    if (dos) posts.sort((a, b) => b.score - a.score);
    if (dos && posts.length < limit) {
      // Se acabó lo mejor que cumple las dos: primero se baja el listón y luego se sigue con la principal.
      if (notaD > 5) notaD = 5;
      else etiquetas = etiquetas.slice(0, 1);
      paginaD = 1;
    } else {
      finD = !posts.length || paginaD >= 1000;
      paginaD++;
    }
    return nuevos(posts.map(deDanbooru).filter((f) => f && cabe(f.ancho, f.alto, formato, minimo)));
  }

  async function commons() {
    let tamano = TRAMOS[formato][tramoC];
    if (formato === 'ordenador' && minimo > 1920) tamano = `filew:>${minimo - 1}`;
    const direccion = url(COMMONS, {
      action: 'query', format: 'json', formatversion: 2, origin: '*', generator: 'search', gsrnamespace: 6,
      gsrlimit: 50, gsroffset: offsetC, gsrsearch: `${CALIDAD} ${tamano} ${foto}`, prop: 'imageinfo',
      iiprop: 'url|size|extmetadata', iiurlwidth: 960,
      iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl|Categories',
    });
    let datos = await pedirJson(direccion, signal);
    if (datos.error?.code === 'cirrussearch-too-busy-error') {
      await esperar(1500, signal);
      datos = await pedirJson(direccion, signal);
    }
    if (datos.error) throw new Error(datos.error.code);
    const paginas = [...(datos.query?.pages ?? [])].sort((a, b) => a.index - b.index);
    if (datos.continue?.gsroffset) offsetC = datos.continue.gsroffset;
    else {
      offsetC = 0;
      finC = ++tramoC >= TRAMOS[formato].length;
    }
    return nuevos(paginas.map((p) => deCommons(p, formato, palabras, minimo, parte)));
  }

  async function openverse() {
    try {
      const datos = await pedirJson(url(OPENVERSE, {
        q: foto.replaceAll(' OR ', '|'), page_size: 20, page: paginaO, mature: 'false', size: 'large',
        aspect_ratio: movil ? 'tall' : formato === 'tableta' ? 'square' : 'wide',
      }), signal);
      finO = paginaO >= 12 || paginaO >= (datos.page_count ?? 12) || !datos.results.length;
      paginaO++;
      return nuevos(datos.results.map((r) => deOpenverse(r, formato, palabras, minimo, parte)));
    } catch (error) {
      if (error.status !== 429) throw error;
      finO = sinOpenverse = true; // límite de Openverse: se sigue sin él
      return [];
    }
  }

  // Fuente de una sola lista por páginas (desde 0): leer devuelve [fondos, ¿quedan más?].
  const paginada = (consulta, leer) => {
    let n = 0;
    const fuente = {
      fin: !consulta,
      pedir: () => juntar(() => !fuente.fin, async () => {
        const [fondos, quedan] = await leer(n, normalizar(consulta).split(' '));
        n++;
        fuente.fin = !quedan;
        return nuevos(fondos);
      }),
    };
    return fuente;
  };

  const laNasa = paginada(qNasa, async (n, suyas) => {
    const { collection } = await pedirJson(url(NASA, { q: qNasa, media_type: 'image', page_size: 100, page: n + 1 }), signal);
    const total = Math.min(collection.metadata.total_hits, 10000);
    return [collection.items.map((i) => deNasa(i, formato, suyas, minimo)), (n + 1) * 100 < total];
  });

  const museoC = paginada(qMuseo, async (n, suyas) => {
    const { info, data } = await pedirJson(url(CLEVELAND, {
      cc0: 1, has_image: 1, type: 'Painting', q: qMuseo, limit: 100, skip: n * 100,
      fields: 'id,title,url,creators,images,description,tombstone,type,technique',
    }), signal);
    return [data.map((o) => deCleveland(o, formato, suyas, minimo)), data.length > 0 && (n + 1) * 100 < info.total];
  });

  async function siguiente() {
    signal?.throwIfAborted();
    const avisos = [];
    let bien = 0;
    let mal = 0;
    const intentar = async (nombre, fuente) => {
      try {
        const fondos = await fuente();
        bien++;
        return fondos;
      } catch {
        mal++;
        avisos.push(`${nombre} no responde ahora.`);
        return [];
      }
    };
    const fotos = async () => {
      const deC = finC ? [] : await intentar('Wikimedia Commons', () => juntar(() => !finC, commons));
      // Openverse solo rellena.
      const deO = !finO && deC.length < 12 ? await intentar('Openverse', openverse) : [];
      return [...deC, ...deO];
    };
    const listas = await Promise.all([
      finD ? [] : intentar('Danbooru', () => juntar(() => !finD, danbooru)),
      finC && finO ? [] : fotos(),
      laNasa.fin ? [] : intentar('La NASA', laNasa.pedir),
      museoC.fin ? [] : intentar('El museo de Cleveland', museoC.pedir),
    ]);
    signal?.throwIfAborted();
    if (mal && !bien) throw new Error('Ninguna fuente responde.');
    if (sinOpenverse && listas.every((l) => !l.length)) avisos.push('Openverse ha llegado a su límite gratuito por ahora; más tarde puede haber más fotos.');
    // Lo que más cumple va primero; a igualdad manda el orden de la fuente.
    for (const lista of listas) lista.sort((a, b) => (b.puntos ?? 0) - (a.puntos ?? 0));
    const fondos = [];
    for (let i = 0; i < Math.max(...listas.map((l) => l.length)); i++) {
      for (const lista of listas) if (lista[i]) fondos.push(lista[i]);
    }
    return { fondos, fin: finD && finC && finO && laNasa.fin && museoC.fin, avisos };
  }

  return { siguiente };
}

// ---------- Totales ----------

// Cada total: [cifra, leída]. Si no se puede leer, la comprobada el 27-12-2026.
export async function totales(signal) {
  const leer = async (direccion, sacar, comprobada) => {
    try {
      const n = sacar(await pedirJson(direccion, signal));
      if (n > 0) return [n, true];
    } catch { /* se usa la cifra comprobada */ }
    return [comprobada, false];
  };
  const [danbooru, commons, openverse, nasa, cleveland] = await Promise.all([
    leer(url(`${DANBOORU}/counts/posts.json`, { tags: 'rating:g' }), (d) => d.counts.posts, 4807800),
    leer(url(COMMONS, {
      action: 'query', format: 'json', origin: '*', list: 'search', srnamespace: 6, srlimit: 1, srsearch: CALIDAD,
    }), (d) => d.query.searchinfo.totalhits, 457085),
    leer(`${OPENVERSE}stats/`, (d) => d.reduce((suma, s) => suma + s.media_count, 0), 918954405),
    leer(url(NASA, { media_type: 'image', page_size: 1 }), (d) => d.collection.metadata.total_hits, 232672),
    leer(url(CLEVELAND, { cc0: 1, has_image: 1, type: 'Painting', limit: 1 }), (d) => d.info.total, 3964),
  ]);
  return { danbooru, commons, openverse, nasa, cleveland };
}
