// node prueba.mjs (sin red: fetch simulado)
import assert from 'node:assert/strict';
import {
  CATEGORIAS, aTexto, aceptarAutocomplete, crearBusqueda, deCommons, deDanbooru, deOpenverse, elegirEtiquetas, encaja,
  ngramas, normalizar, soloHttps, terminoProhibido, traducir,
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
assert.deepEqual(elegirEtiquetas(['re', 'zero'], new Map(), new Map([['re_zero', reZero], ['zero', zenless]])), { anime: [reZero.value], obra: true });
assert.ok(!encaja('Beach, Ré island | CC-Zero|Beaches of Île de Ré', ['re', 'zero']));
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
const todo = { ...CATEGORIAS[0], formato: 'ordenador' };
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
assert.ok(consultas[1].endsWith('order:score samurai'));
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

console.log('Todo bien.');
