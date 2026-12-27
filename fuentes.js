// APIs de imágenes y lógica pura. Sin DOM: también se importa desde Node.

export const CATEGORIAS = [
  ['Todo', 'landscape', ['scenery'], 'ambos'],
  ['Anime', '', ['scenery'], 'anime'],
  ['Coches', 'porsche OR ferrari OR lamborghini', ['sports_car', 'no_humans'], 'ambos', 'lamborghini'],
  ['Naturaleza', 'nature landscape', ['forest', 'scenery'], 'ambos'],
  ['Espacio', 'galaxy', ['starry_sky', 'scenery'], 'ambos'],
  ['Ciudades', 'city skyline', ['cityscape', 'no_humans'], 'ambos'],
  ['Animales', 'wildlife', ['animal', 'no_humans'], 'ambos'],
  ['Videojuegos', '', ['the_legend_of_zelda', 'scenery'], 'anime'],
  ['Fantasía', 'castle', ['dragon', 'no_humans'], 'ambos'],
  ['Mar', 'sea coast', ['ocean', 'scenery'], 'ambos'],
  ['Montañas', 'mountain', ['mountain', 'scenery'], 'ambos'],
  ['Motos', 'motorcycle', ['motorcycle'], 'ambos'],
  ['Aviones', 'aircraft', ['aircraft', 'no_humans'], 'ambos'],
  ['Flores', 'flower', ['flower', 'no_humans'], 'ambos'],
  ['Arquitectura', 'architecture', ['castle', 'scenery'], 'ambos'],
  ['Atardeceres', 'sunset', ['sunset', 'scenery'], 'ambos'],
  ['Nieve', 'snow', ['snow', 'scenery'], 'ambos'],
  ['Minimalista', 'minimalism', [], 'foto'],
  // El quinto valor, si está, sustituye a la búsqueda de fotos en móvil: hay pocas verticales de calidad.
].map(([nombre, foto, anime, tipo, fotoMovil]) => ({ nombre, foto, anime, tipo, fotoMovil }));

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

const DICCIONARIO = Object.fromEntries(`
coche:car|carro:car|auto:car|coche deportivo:sports car|deportivo:sports|carrera:race|moto:motorcycle|
motocicleta:motorcycle|avion:aircraft|barco:ship|velero:sailboat|tren:train|bici:bicycle|bicicleta:bicycle|
cohete:rocket|nave:spaceship|noche:night|nocturno:night|dia:day|amanecer:sunrise|atardecer:sunset|ocaso:sunset|
lluvia:rain|lluvioso:rain|tormenta:storm|rayo:lightning|nieve:snow|nevado:snow|hielo:ice|niebla:fog|nube:cloud|
arcoiris:rainbow|cielo:sky|cielo estrellado:starry sky|sol:sun|luna:moon|estrella:star|estrellado:starry|
espacio:space|galaxia:galaxy|via lactea:milky way|planeta:planet|nebulosa:nebula|universo:universe|
astronauta:astronaut|aurora:aurora|montana:mountain|cordillera:mountains|volcan:volcano|colina:hill|valle:valley|
desierto:desert|playa:beach|mar:sea|oceano:ocean|ola:wave|isla:island|costa:coast|faro:lighthouse|lago:lake|
rio:river|cascada:waterfall|bosque:forest|selva:jungle|arbol:tree|hoja:leaf|campo:field|pradera:meadow|
jardin:garden|flor:flower|rosa:rose|girasol:sunflower|cerezo:cherry|flor cerezo:cherry blossoms|seta:mushroom|
hongo:mushroom|naturaleza:nature|paisaje:landscape|primavera:spring|verano:summer|otono:autumn|invierno:winter|
gato:cat|gatito:kitten|perro:dog|cachorro:puppy|lobo:wolf|zorro:fox|leon:lion|tigre:tiger|oso:bear|
caballo:horse|ciervo:deer|elefante:elephant|mono:monkey|conejo:rabbit|pajaro:bird|ave:bird|aguila:eagle|
buho:owl|pez:fish|ballena:whale|delfin:dolphin|tiburon:shark|mariposa:butterfly|animal:animal|dragon:dragon|
unicornio:unicorn|fenix:phoenix|fantasia:fantasy|magia:magic|mago:wizard|bruja:witch|hada:fairy|
caballero:knight|guerrero:warrior|samurai:samurai|ninja:ninja|robot:robot|espada:sword|castillo:castle|
ciudad:city|pueblo:village|calle:street|puente:bridge|edificio:building|rascacielos:skyscraper|torre:tower|
iglesia:church|catedral:cathedral|templo:temple|ruina:ruins|casa:house|cabana:cabin|arquitectura:architecture|
japon:japan|japones:japanese|japonesa:japanese|neon:neon|luz:light|fuego:fire|fuego artificial:fireworks|
agua:water|rojo:red|roja:red|azul:blue|verde:green|amarillo:yellow|morado:purple|violeta:purple|naranja:orange|
negro:black|negra:black|blanco:white|blanca:white|dorado:golden|plateado:silver|oscuro:dark|oscura:dark|
colorido:colorful|clasico:classic|antiguo:old|moderno:modern|futuro:future|futurista:futuristic|
minimalista:minimalist|abstracto:abstract|relajante:calm|tranquilo:calm|solitario:lonely|instinto:instinct|ataque titan:attack on titan|bola dragon:dragon ball|caballero zodiaco:saint seiya|
guardian noche:demon slayer|montana nevada:snowy mountain|volando:flying|luna llena:full moon|moto deportiva:sport motorcycle|triste:sad|
chica:girl|chico:boy|videojuego:video game|futbol:football|musica:music|guitarra:guitar|libro:book|cafe:coffee
`.split('|').map((par) => par.trim().split(':')));

// Palabras corrientes («blue», «new»...): nunca son por sí solas una serie («blue» no es «blue_lock»).
const CORRIENTES = new Set(Object.values(DICCIONARIO).flatMap((v) => v.split(' ')));

const singulares = (p) => [p, p.replace(/s$/, ''), p.replace(/es$/, ''), p.replace(/ces$/, 'z')];
const buscarEntrada = (formas) => formas.find((v) => Object.hasOwn(DICCIONARIO, v));

// Devuelve las palabras en inglés; las que no están en el diccionario pasan tal cual.
export function traducir(texto) {
  const palabras = normalizar(texto).split(' ').filter((p) => p && !VACIAS.has(p));
  const salida = [];
  for (let i = 0; i < palabras.length; i++) {
    const siguiente = palabras[i + 1];
    const frase = siguiente
      && buscarEntrada(singulares(palabras[i]).flatMap((a) => singulares(siguiente).map((b) => `${a} ${b}`)));
    if (frase) i++;
    const clave = frase || buscarEntrada(singulares(palabras[i]));
    salida.push(...(clave ? DICCIONARIO[clave] : palabras[i]).split(' '));
  }
  return salida;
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
// lo que va entre paréntesis. Las poco usadas solo valen si coinciden del todo («new_york» no es «new_york_yankees»).
export function aceptarAutocomplete(busqueda, resultados) {
  const pedida = trozos(busqueda).join(' ');
  const casa = (r, nombre) => {
    const limpio = trozos(String(nombre ?? '').replace(/_?\(.*/, '')).join(' ');
    return (limpio === pedida && nombre === r.value) || (r.post_count >= CONOCIDA && (limpio === pedida || limpio.startsWith(`${pedida} `)
      || (!pedida.includes(' ') && limpio.endsWith(` ${pedida}`))));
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
    elegidas.set(exacta ? nombre : datos.value, datos);
  }
  const lista = [...elegidas].filter(([nombre]) => !terminoProhibido(nombre));
  // La serie o el personaje va primero: es la que queda sola cuando se agota la combinación.
  lista.sort(([, a], [, b]) => esObra(b) - esObra(a) || (lista.length > 2 ? a.post_count - b.post_count : 0));
  return resumir(lista.slice(0, 2));
}

// obra: se busca una serie o un personaje conocido, y las fotos reales solo meterían ruido.
const resumir = (lista) => ({ anime: lista.map(([nombre]) => nombre), obra: lista.some(([, datos]) => esObra(datos) && datos.post_count >= CONOCIDA) });

// ---------- Red ----------

const DANBOORU = 'https://danbooru.donmai.us';
const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const OPENVERSE = 'https://api.openverse.org/v1/images/';
const CALIDAD = 'filetype:bitmap haswbstatement:P6731=Q63348069';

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
  const reloj = setTimeout(resolver, ms);
  signal?.addEventListener('abort', () => { clearTimeout(reloj); rechazar(signal.reason); }, { once: true });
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
  const resultados = await Promise.all(dudosas.map((n) => autocompletar(n, signal)));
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
transparent_background grey_background beige_background two-tone_background`.split(/\s+/));
const esMeme = (etiqueta) => etiqueta === 'meme' || etiqueta.endsWith('_(meme)');

// Categorías de Commons de fotos que no son un fondo: retratos y grupos de gente, planos, letreros, aparatos.
const FOTO_NO_SIRVE = /personality rights|group photographs|portrait photographs|diagrams|\bmaps\b|logos|smartphones|\bsigns\b|posters|documents|screenshots|stamps/i;

// ¿La foto va de lo que se busca? Commons también encuentra palabras sueltas en licencias y descripciones.
export function encaja(texto, palabras) {
  const partes = normalizar(String(texto).replace(/\b(cc|pd)[- ][\w. -]*/gi, ' ')).split(' ');
  const raices = palabras.map((p) => (p.length > 3 ? p.replace(/s$/, '') : p));
  const aciertos = raices.filter((p) => partes.some((t) => (p.length > 3 ? t.startsWith(p) : t === p || t === `${p}s`)));
  return aciertos.length >= Math.ceil(raices.length * 0.6);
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
    media: variante('sample') || original,
    ancho: p.image_width,
    alto: p.image_height,
  };
}

export function deCommons(pagina, formato, palabras = []) {
  const info = pagina.imageinfo?.[0];
  const original = soloHttps(info?.url);
  const mini = soloHttps(info?.thumburl);
  // filetype:bitmap incluye TIFF, que el navegador no enseña.
  if (!original || !mini || !/\.(jpe?g|png|webp)$/i.test(original.split('?')[0])) return null;
  const proporcion = info.width / info.height;
  if (formato === 'movil' ? !(proporcion <= 0.8) : !(proporcion >= 1.2)) return null;
  const meta = (clave) => String(info.extmetadata?.[clave]?.value ?? '');
  const titulo = String(pagina.title).replace(/^File:/, '').replace(/\.\w+$/, '').replace(/_/g, ' ');
  if (terminoProhibido(titulo) || terminoProhibido(meta('Categories'))) return null;
  if (FOTO_NO_SIRVE.test(meta('Categories')) || !encaja(`${titulo} | ${meta('Categories')}`, palabras)) return null;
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

export function deOpenverse(r, formato, palabras = []) {
  const original = soloHttps(r.url);
  if (!original || r.mature) return null;
  if (formato === 'movil' ? !(r.height >= 1600 && r.width / r.height <= 0.8) : !(r.width >= 1600)) return null;
  if (terminoProhibido(r.title) || terminoProhibido((r.tags ?? []).map((t) => t.name).join(' '))) return null;
  if (!encaja(`${r.title} ${(r.tags ?? []).map((t) => t.name).join(' ')}`, palabras)) return null;
  const licencia = String(r.license ?? '').toLowerCase();
  const version = r.license_version ?? '';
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
    mini: miniOpenverse(original, r.thumbnail),
    media: original,
    ancho: r.width,
    alto: r.height,
  };
}

// ---------- Búsqueda ----------

// estricta: lo que ha escrito el usuario; cada foto tiene que ir de eso. Las categorías ya vienen afinadas.
export function crearBusqueda({ foto: fotoBase = '', fotoMovil, estricta = false, anime = [], tipo = 'ambos', formato = 'ordenador' }, signal) {
  const movil = formato === 'movil';
  const foto = (movil && fotoMovil) || fotoBase;
  const conAnime = tipo !== 'foto' && anime.length > 0;
  const conFoto = tipo !== 'anime' && foto.trim() !== '';
  const palabras = estricta ? normalizar(foto).split(' ').filter(Boolean) : [];
  const vistos = new Set();
  let etiquetas = anime.slice(0, 2);
  let paginaD = 1;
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
    const filtros = movil ? 'ratio:<=0.75 height:>=1600' : 'ratio:1.3..2.5 width:>=1920';
    const fondos = [];
    for (let i = 0; i < 3 && !finD && fondos.length < 12; i++) {
      // Sin cuenta caben 2 etiquetas y order: cuenta como una; con 2, se ordena aquí cada página.
      const dos = etiquetas.length > 1;
      const limit = dos ? 200 : 100;
      const tags = `rating:g ${filtros} ${dos ? `score:>=${estricta ? 5 : 20} ` : 'order:score '}${etiquetas.join(' ')}`;
      let posts;
      try {
        posts = await pedirJson(url(`${DANBOORU}/posts.json`, { limit, page: paginaD, tags }), signal);
      } catch (error) {
        if (fondos.length) break;
        throw error;
      }
      if (dos) posts.sort((a, b) => b.score - a.score);
      if (dos && posts.length < limit) {
        etiquetas = etiquetas.slice(0, 1); // se acabó lo que cumple las dos: sigue con la principal
        paginaD = 1;
      } else {
        finD = !posts.length || paginaD >= 1000;
        paginaD++;
      }
      fondos.push(...nuevos(posts.map(deDanbooru)));
    }
    return fondos;
  }

  async function commons() {
    const tamano = movil ? 'filew:<3200 fileh:>3200' : 'filew:>1919';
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
    else finC = true;
    return nuevos(paginas.map((p) => deCommons(p, formato, palabras)));
  }

  async function openverse() {
    try {
      const datos = await pedirJson(url(OPENVERSE, {
        q: foto.replaceAll(' OR ', '|'), page_size: 20, page: paginaO, mature: 'false', size: 'large', aspect_ratio: movil ? 'tall' : 'wide',
      }), signal);
      finO = paginaO >= 12 || paginaO >= (datos.page_count ?? 12) || !datos.results.length;
      paginaO++;
      return nuevos(datos.results.map((r) => deOpenverse(r, formato, palabras)));
    } catch (error) {
      if (error.status !== 429) throw error;
      finO = sinOpenverse = true; // límite de Openverse: se sigue sin él
      return [];
    }
  }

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
      const deC = [];
      for (let i = 0; i < 3 && !finC && deC.length < 12; i++) {
        const antes = mal;
        deC.push(...await intentar('Wikimedia Commons', commons));
        if (mal > antes) break;
      }
      // Openverse solo rellena.
      const deO = !finO && deC.length < 12 ? await intentar('Openverse', openverse) : [];
      return [...deC, ...deO];
    };
    const listas = await Promise.all([
      finD ? [] : intentar('Danbooru', danbooru),
      finC && finO ? [] : fotos(),
    ]);
    signal?.throwIfAborted();
    if (mal && !bien) throw new Error('Ninguna fuente responde.');
    if (sinOpenverse && listas.every((l) => !l.length)) avisos.push('Openverse ha llegado a su límite gratuito por ahora; más tarde puede haber más fotos.');
    const fondos = [];
    for (let i = 0; i < Math.max(...listas.map((l) => l.length)); i++) {
      for (const lista of listas) if (lista[i]) fondos.push(lista[i]);
    }
    return { fondos, fin: finD && finC && finO, avisos };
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
  const [danbooru, commons, openverse] = await Promise.all([
    leer(url(`${DANBOORU}/counts/posts.json`, { tags: 'rating:g' }), (d) => d.counts.posts, 4807800),
    leer(url(COMMONS, {
      action: 'query', format: 'json', origin: '*', list: 'search', srnamespace: 6, srlimit: 1, srsearch: CALIDAD,
    }), (d) => d.query.searchinfo.totalhits, 417795),
    leer(`${OPENVERSE}stats/`, (d) => d.reduce((suma, s) => suma + s.media_count, 0), 918954405),
  ]);
  return { danbooru, commons, openverse };
}
