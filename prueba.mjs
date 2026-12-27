// node prueba.mjs (sin red: fetch simulado)
import assert from 'node:assert/strict';
import {
  CATEGORIAS, CONOCIDAS, IDEAS, aTexto, aceptarAutocomplete, cabe, coloresDe, corregir, crearBusqueda, deCleveland,
  deCommons, deDanbooru, deNasa, deOpenverse, elegirEtiquetas, encaja, interpretar, ngramas, normalizar, puntos, soloHttps,
  sugerir, sugerirObras, terminoProhibido, totales, traducir,
} from './fuentes.js';
import { extraerObjeto, preguntar, validar } from './ia.js';

// Palabras
assert.equal(normalizar('  Montañas, ¡de NOCHE! '), 'montanas de noche');
assert.deepEqual(traducir('Coches japoneses de noche con neones'), ['car', 'japanese', 'night', 'neon']);
assert.deepEqual(traducir('flores de cerezo y fuegos artificiales'), ['cherry', 'blossoms', 'fireworks']);
assert.deepEqual(traducir('luces de la ciudad, constructor'), ['light', 'city', 'constructor']);

// Filtro
assert.equal(terminoProhibido('class car'), false);
assert.equal(terminoProhibido('grass Essex años 90'), false);
for (const malo of ['cleavage', 'large_breasts 1girl', 'chica desnuda', 'ropa interior', 'Bañador', 'blood']) {
  assert.equal(terminoProhibido(malo), true, malo);
}

// Etiquetas
assert.equal(ngramas(['a', 'b', 'c', 'd', 'e'])[0].nombre, 'a_b_c_d');
assert.equal(aceptarAutocomplete('coche', [{ value: 'ri_cochet', category: 1 }]), undefined);
// «re zero» no es Zenless Zone Zero, y su serie gana a las palabras sueltas y quita las fotos.
const zenless = { value: 'zenless_zone_zero', category: 3, post_count: 9000 };
const reZero = { value: 're:zero_kara_hajimeru_isekai_seikatsu', category: 3, post_count: 5000 };
assert.equal(aceptarAutocomplete('re_zero', [zenless, reZero]), reZero);
assert.equal(aceptarAutocomplete('demon_slayer', [{ value: 'kimetsu_no_yaiba', antecedent: 'demon_slayer_(series)', category: 3, post_count: 21000 }]).value, 'kimetsu_no_yaiba');
assert.equal(aceptarAutocomplete('zero', [{ value: 'zero', category: 1, post_count: 900 }]), undefined);
assert.equal(aceptarAutocomplete('car_night', [{ value: 'mare_night', antecedent: 'car_night', category: 4, post_count: 3 }]), undefined);
assert.equal(aceptarAutocomplete('new_york', [{ value: 'new_york_yankees', category: 3, post_count: 90 }]), undefined);
assert.equal(aceptarAutocomplete('eiffel', [{ value: 'blue_(eiffel_65)', category: 4, post_count: 900 }]), undefined);
assert.deepEqual(elegirEtiquetas(['re', 'zero'], new Map(), new Map([['re_zero', reZero], ['zero', zenless]])), { anime: [reZero.value], obra: true, cubiertas: [0, 1] });
assert.ok(!encaja('Beach, Ré island | CC-Zero|Beaches of Île de Ré', ['re', 'zero']));
assert.ok(!encaja('Rainer Müller', ['rain']));
assert.ok(encaja('Felis catus on snow | Female cats', ['cat', 'snow']));
assert.equal(deDanbooru({ id: 1, file_url: 'https://x.y/a.jpg', file_ext: 'jpg', rating: 'g', tag_string: '1girl disaster_girl_(meme)' }), null);
assert.equal(aceptarAutocomplete('goku', [{ value: 'son_goku', category: 4, post_count: 7000 }]).value, 'son_goku');
const existentes = new Map([
  ['sports_car', { category: 0, post_count: 900 }], ['car', { category: 0, post_count: 9000 }],
  ['night', { category: 0, post_count: 90000 }],
]);
assert.deepEqual(elegirEtiquetas(['sports', 'car', 'night'], existentes).anime, ['sports_car', 'night']);
assert.deepEqual(
  elegirEtiquetas(['sports', 'car', 'night', 'goku'], existentes, new Map([['goku', { value: 'son_goku', category: 4, post_count: 5 }]])).anime,
  ['son_goku', 'sports_car'],
);

// Conversión a Fondo
assert.equal(soloHttps('http://a.test/x'), '');
assert.equal(soloHttps('javascript:alert(1)'), '');
assert.equal(aTexto('<a href="x">Ana &amp; Luis</a> &#233;&#x41;'), 'Ana & Luis éA');

const post = (id, extra) => ({
  id, rating: 'g', file_ext: 'jpg', file_url: `https://cdn.test/${id}.jpg`, image_width: 2000, image_height: 1200,
  tag_string: 'scenery sky', tag_string_character: 'son_goku', tag_string_copyright: 'dragon_ball', ...extra,
});
assert.equal(deDanbooru(post(1)).titulo, 'Son Goku, Dragon Ball');
assert.equal(deDanbooru(post(1, { tag_string_character: '', tag_string_copyright: '' })).titulo, 'Ilustración');
for (const extra of [{ file_url: undefined }, { is_banned: true }, { file_ext: 'mp4' }, { rating: 's' },
  { tag_string: 'comic' }, { tag_string: 'cleavage' }]) assert.equal(deDanbooru(post(1, extra)), null);

const pagina = (pageid, extra = {}, meta = {}) => ({
  pageid, index: pageid, title: `File:Class car ${pageid}.jpg`,
  imageinfo: [{
    url: `https://upload.wikimedia.org/a/${pageid}.jpg`, thumburl: `https://upload.wikimedia.org/a/960px-${pageid}.jpg`,
    descriptionurl: 'https://commons.wikimedia.org/wiki/x', width: 4000, height: 2500,
    extmetadata: { Artist: { value: '<b>Eva</b>' }, LicenseUrl: { value: 'http://x.test' }, ...meta }, ...extra,
  }],
});
const commons = deCommons(pagina(1), 'ordenador');
assert.deepEqual([commons.autor, commons.licenciaUrl], ['Eva', '']);
assert.match(commons.media, /\/1920px-/);
assert.equal(deCommons(pagina(1), 'movil'), null);
assert.equal(deCommons(pagina(1, {}, { Categories: { value: 'Nude art' } }), 'ordenador'), null);
assert.equal(deCommons(pagina(1, { url: 'https://upload.wikimedia.org/a.tif' }), 'ordenador'), null);

const abierta = {
  id: 'z', title: 'Faro', url: 'https://upload.wikimedia.org/a/Faro%C3%A9.jpg?x=1', width: 3000, height: 2000,
  license: 'by-sa', license_version: '4.0',
};
assert.match(deOpenverse(abierta, 'ordenador').mini, /FilePath\/Faro%C3%A9\.jpg&width=960$/);
assert.equal(deOpenverse(abierta, 'ordenador').licencia, 'CC BY-SA 4.0');
assert.equal(deOpenverse({ ...abierta, mature: true }, 'ordenador'), null);
assert.equal(deOpenverse(abierta, 'movil'), null);

// Búsqueda
const json = (datos, status = 200) => new Response(JSON.stringify(datos), { status });
let pedidas = [];
let falla = () => false;
globalThis.fetch = async (direccion) => {
  pedidas.push(String(direccion));
  const u = new URL(direccion);
  if (falla(u.hostname)) return json({}, 500);
  if (u.hostname === 'danbooru.donmai.us') return json(u.searchParams.get('page') === '1' ? [post(1), post(1), post(2)] : []);
  if (u.hostname === 'commons.wikimedia.org') return json({ query: { pages: [pagina(2), pagina(1)] } });
  return json({ page_count: 1, results: [{ ...abierta, url: 'https://upload.wikimedia.org/a/1.jpg' }] });
};
const todo = { ...CATEGORIAS[0], foto: 'car OR faro', formato: 'ordenador' };
const r = await crearBusqueda(todo).siguiente();
assert.deepEqual(r.fondos.map((f) => f.id), ['d1', 'c1', 'd2', 'c2']); // intercalado, sin repetidos (ni el de Openverse)
assert.deepEqual([r.fin, r.avisos], [true, []]);
assert.equal(pedidas.filter((p) => p.includes('posts.json')).length, 2); // encadena si hay pocas

falla = (host) => host === 'danbooru.donmai.us';
const parcial = await crearBusqueda(todo).siguiente();
assert.equal(parcial.fondos.length, 2);
assert.equal(parcial.avisos.length, 1);

falla = () => true;
await assert.rejects(crearBusqueda(todo).siguiente());

falla = () => false;
pedidas = [];
assert.deepEqual(await crearBusqueda({ foto: 'x', anime: [], tipo: 'anime' }).siguiente(), { fondos: [], fin: true, avisos: [] });
assert.equal(pedidas.length, 0);
const cancelada = new AbortController();
cancelada.abort();
await assert.rejects(crearBusqueda(todo, cancelada.signal).siguiente(), { name: 'AbortError' });
assert.equal(pedidas.length, 0);

// Dos etiquetas van sin order: (contaría como tercera); al agotarse, sigue solo con la principal.
pedidas = [];
await crearBusqueda({ anime: ['samurai', 'rain'], tipo: 'anime' }).siguiente();
const consultas = pedidas.map((p) => new URL(p).searchParams.get('tags'));
assert.ok(consultas[0].endsWith(' samurai rain') && !consultas[0].includes('order:'));
assert.ok(consultas[1].includes('score:>=5 ') && consultas[1].endsWith(' samurai rain'));
assert.ok(consultas[2].endsWith('order:score samurai'));
assert.ok(consultas.every((c) => c.startsWith('rating:g ')));

// IA
assert.deepEqual(extraerObjeto('Claro:\n```json\n{"a":{"b":"}"}}\n``` y {"c":1}'), { a: { b: '}' } });
assert.deepEqual(
  validar({ respuesta: 'Vale', foto: 'red car filew:>1', anime: ['rating:e', '-car', 'cleavage', 'car', 'night', 'rain'], tipo: 'x' }),
  { respuesta: 'Vale', foto: 'red car filew 1', anime: ['car', 'night'], tipo: 'ambos', formato: null },
);
globalThis.fetch = async () => json({ error: { code: 'FREE_LIMIT', message: 'x Retry after 38s' } }, 402);
await assert.rejects(preguntar('lobos'), { espera: 38 });
let llamadas = 0;
let enviado;
globalThis.fetch = async (_, opciones) => {
  llamadas++;
  enviado = JSON.parse(opciones.body).messages;
  return json({ choices: [{ message: { content: '{"foto":"wolf","anime":["wolf"],"tipo":"foto"}' } }] });
};
await preguntar('lobos');
await preguntar('lobos');
assert.equal(llamadas, 1); // repetida sin historial: de memoria
const historia = [1, 2, 3, 4].map((n) => ({ pregunta: `p${n}`, respuesta: {} }));
await preguntar('más oscuro', historia);
assert.equal(enviado.length, 8); // sistema, 3 idas y vueltas y la nueva

// Formatos y tamaño
assert.ok(cabe(1920, 1080, 'ordenador') && !cabe(1919, 1080, 'ordenador') && !cabe(2000, 1900, 'ordenador'));
assert.ok(cabe(900, 1600, 'movil') && !cabe(900, 1599, 'movil') && !cabe(1600, 1700, 'movil'));
assert.ok(cabe(1900, 1900, 'tableta') && cabe(2000, 2400, 'tableta') && !cabe(1800, 1800, 'tableta') && !cabe(3000, 1900, 'tableta'));
assert.ok(!cabe(2000, 1200, 'ordenador', 2560) && cabe(3840, 2160, 'ordenador', 3840) && cabe(2000, 4000, 'movil', 3840));

// Categorías
assert.equal(CATEGORIAS[0].nombre, 'Todo');
assert.equal(new Set(CATEGORIAS.map((x) => x.nombre)).size, CATEGORIAS.length);
assert.deepEqual([...new Set(CATEGORIAS.map((x) => x.grupo))], ['Para empezar', 'Anime y juegos', 'Motor', 'Naturaleza',
  'Animales', 'Cielo y espacio', 'Lugares', 'Ambiente', 'Arte']);
for (const x of CATEGORIAS) {
  for (const etiquetas of [x.anime, x.animeMovil ?? []]) assert.ok(etiquetas.length <= 2, x.nombre);
  assert.ok(x.anime.length || x.tipo === 'foto', x.nombre);
  assert.ok(![x.nombre, x.foto, x.fotoMovil ?? '', ...x.anime].some(terminoProhibido), x.nombre);
}
for (const texto of [...CONOCIDAS, ...IDEAS]) assert.equal(terminoProhibido(texto), false, texto);

// Erratas
for (const [mal, bien] of [['nartuo', 'naruto'], ['atadrecer', 'atardecer'], ['pokemn', 'pokemon'], ['drgon bal', 'dragon ball']]) {
  assert.equal(corregir(mal), bien, mal);
}
assert.match(corregir('montñas'), /^montanas?$/);
assert.equal(corregir('coche'), 'coche');
assert.equal(corregir('bal'), 'bal');

// Diccionario y relevancia
assert.deepEqual(traducir('el viaje de Chihiro, un pingüino y el océano'), ['spirited', 'away', 'penguin', 'ocean']);
assert.deepEqual(traducir('relámpagos en París'), ['lightning', 'paris']);
assert.ok(puntos('Red car', 'x', ['red', 'car']) > puntos('x', 'red car', ['red', 'car']));
assert.equal(puntos('x', 'y', ['red', 'car']), -1);

// Sugerencias
assert.equal(sugerir('nar')[0], 'Naruto');
assert.ok(sugerir('montanas').includes('Montañas'));
assert.ok(sugerir('nevadas').includes('Montañas nevadas'));
assert.ok(sugerir('narito').includes('Naruto'));
assert.equal(sugerir('a', 3).length, 3);
assert.deepEqual([sugerir(''), sugerir('desnuda')], [[], []]);

// interpretar y sugerirObras
const paginasWiki = {
  normalized: [], redirects: [{ from: 'Lince', to: 'Lynx (género)' }],
  pages: [{ title: 'Lynx (género)', langlinks: [{ title: 'Lynx' }] }],
};
let autocompletado = () => [];
let wikiCaida = false;
globalThis.fetch = async (direccion) => {
  pedidas.push(String(direccion));
  const u = new URL(direccion);
  if (u.hostname === 'es.wikipedia.org') return wikiCaida ? json({}, 500) : json({ query: paginasWiki });
  if (u.pathname === '/tags.json') return json([]);
  return json(autocompletado(u.searchParams.get('search[query]')));
};
const aWiki = () => pedidas.filter((p) => p.includes('wikipedia')).length;

pedidas = [];
const lince = await interpretar('un lince en la nieve');
assert.deepEqual([lince.palabras, lince.corregido, lince.sinEtiquetas], [['lynx', 'snow'], null, false]);
assert.equal(aWiki(), 1);

pedidas = [];
assert.deepEqual((await interpretar('coches de noche')).palabras, ['car', 'night']);
assert.equal(aWiki(), 0);

assert.deepEqual(await interpretar('nartuo').then((x) => [x.palabras, x.corregido]), [['naruto'], 'naruto']);
assert.deepEqual(await interpretar('Gato en la nieev').then((x) => [x.palabras, x.corregido]), [['cat', 'snow'], 'gato en la nieve']);
assert.deepEqual((await interpretar('drgon bal')).palabras, ['dragon', 'ball']);

wikiCaida = true;
assert.deepEqual((await interpretar('atadrecer')).palabras, ['sunset']);
wikiCaida = false;

pedidas = [];
assert.deepEqual(await interpretar('nartuo', undefined, { tal_cual: true }).then((x) => [x.palabras, x.corregido]), [['nartuo'], null]);
assert.equal(aWiki(), 0);

autocompletado = () => [{ type: 'tag-autocorrect', value: 'frieren', category: 4, post_count: 5000 }];
assert.deepEqual(await interpretar('friren').then((x) => x.palabras), ['frieren']);
autocompletado = () => [{ type: 'tag-autocorrect', value: 'qwzzz_(series)', category: 3, post_count: 5000 }];
assert.deepEqual(await interpretar('qwzz').then((x) => [x.palabras, x.corregido]), [['qwzzz'], 'qwzzz']);

const parada = new AbortController();
parada.abort();
await assert.rejects(interpretar('lince', parada.signal), { name: 'AbortError' });

autocompletado = () => [
  { value: 'naruto_(series)', category: 3, post_count: 9000 }, { value: 'naruto_fan', category: 4, post_count: 12 },
  { value: 'narrow_waist', category: 0, post_count: 9000 }, { value: 'uzumaki_naruto', category: 4, post_count: 8000 },
];
assert.deepEqual((await sugerirObras('naru')).map((o) => [o.texto, o.etiqueta, o.clase]),
  [['Naruto', 'naruto_(series)', 'Serie'], ['Uzumaki Naruto', 'uzumaki_naruto', 'Personaje']]);
assert.deepEqual(await sugerirObras('n'), []);

assert.equal(validar({ formato: 'tableta' }).formato, 'tableta');

// NASA y Cleveland
const deLaNasa = (datos = {}, medidas = {}) => ({
  data: [{ nasa_id: 'PIA 1', title: 'Spiral galaxy', description: 'A far galaxy', keywords: ['galaxy'], ...datos }],
  links: [
    { rel: 'canonical', href: 'https://images-assets.nasa.gov/image/a b~orig.jpg', width: 4000, height: 2500, ...medidas },
    { href: 'https://images-assets.nasa.gov/image/a~medium.jpg' }, { href: 'https://images-assets.nasa.gov/image/a~thumb.jpg' },
  ],
});
const n = deNasa(deLaNasa(), 'ordenador', ['galaxy']);
assert.deepEqual([n.id, n.autor, n.pagina], ['nPIA 1', 'NASA', 'https://images.nasa.gov/details/PIA%201']);
assert.match(n.original, /a%20b~orig\.jpg$/);
assert.ok(n.mini.includes('~medium') && n.muestra.includes('~thumb') && n.media === n.original);
assert.equal(deNasa(deLaNasa({ title: 'Crew portrait' }), 'ordenador'), null);
assert.equal(deNasa(deLaNasa({}, { width: undefined }), 'ordenador'), null);
assert.equal(deNasa(deLaNasa({}, { href: 'https://x.test/a~orig.tif' }), 'ordenador'), null);
assert.equal(deNasa(deLaNasa(), 'ordenador', ['volcano']), null);
assert.equal(deNasa(deLaNasa(), 'movil'), null);

const cuadro = (extra = {}) => ({
  id: 7, title: 'Landscape with river', url: 'https://clevelandart.org/art/7', description: 'A <i>quiet</i> valley',
  creators: [{ description: 'Claude Monet (French, 1840–1926)' }],
  images: { web: { url: 'https://cma.test/w.jpg', width: '900', height: '600' }, print: { url: 'https://cma.test/p.jpg', width: '3400', height: '2200' } },
  ...extra,
});
const m = deCleveland(cuadro(), 'ordenador', ['monet']);
assert.deepEqual([m.id, m.autor, m.ancho, m.mini], ['m7', 'Claude Monet', 3400, 'https://cma.test/w.jpg']);
for (const extra of [{ title: 'Nude in a landscape' }, { tombstone: '<p>The Death of Adonis</p>' }, { images: { web: cuadro().images.web } }]) {
  assert.equal(deCleveland(cuadro(extra), 'ordenador'), null);
}

// Tramos de Commons en móvil, NASA y museo en la búsqueda, tamaño mínimo y totales
globalThis.fetch = async (direccion) => {
  pedidas.push(String(direccion));
  const u = new URL(direccion);
  if (u.hostname === 'commons.wikimedia.org') return json({ query: { pages: [], searchinfo: { totalhits: 5 } } });
  if (u.hostname === 'images-api.nasa.gov') return json({ collection: { metadata: { total_hits: 1 }, items: [deLaNasa()] } });
  if (u.hostname === 'openaccess-api.clevelandart.org') return json({ info: { total: 1 }, data: [cuadro()] });
  if (u.pathname === '/counts/posts.json') return json({ counts: { posts: 9 } });
  if (u.pathname.endsWith('stats/')) return json([{ media_count: 3 }]);
  if (u.hostname === 'api.openverse.org') return json({ page_count: 1, results: [] });
  return json([]);
};
const enviadas = (host) => pedidas.map((p) => new URL(p)).filter((u) => u.hostname === host);
pedidas = [];
assert.equal((await crearBusqueda({ foto: 'x', formato: 'movil' }).siguiente()).fin, true);
const tramos = enviadas('commons.wikimedia.org').map((u) => u.searchParams.get('gsrsearch'));
assert.equal(tramos.length, 3);
assert.ok(tramos[0].includes('filew:<3200 fileh:>3200') && tramos[2].includes('fileh:2400,3200'));
assert.ok(enviadas('commons.wikimedia.org').every((u) => u.searchParams.get('gsroffset') === '0'));

pedidas = [];
const espacio = await crearBusqueda({ foto: 'galaxy', estricta: true, anime: ['space'], minimo: 3840 }).siguiente();
assert.deepEqual(espacio.fondos.map((f) => f.fuente), ['NASA']);
assert.match(enviadas('danbooru.donmai.us')[0].searchParams.get('tags'), /width:>=3840/);
assert.match(enviadas('commons.wikimedia.org')[0].searchParams.get('gsrsearch'), /filew:>3839/);

pedidas = [];
await crearBusqueda({ foto: 'monet painting', estricta: true }).siguiente();
assert.equal(enviadas('openaccess-api.clevelandart.org')[0].searchParams.get('q'), 'monet');
pedidas = [];
await crearBusqueda({ foto: 'galaxy', estricta: true, anime: ['space'], tipo: 'anime' }).siguiente();
assert.deepEqual([enviadas('images-api.nasa.gov').length, enviadas('openaccess-api.clevelandart.org').length], [0, 0]);

assert.deepEqual(await totales(), {
  danbooru: [9, true], commons: [5, true], openverse: [3, true], nasa: [1, true], cleveland: [1, true],
});

console.log('Todo bien.');
