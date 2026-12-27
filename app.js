// Interfaz. Los textos de las APIs solo entran con textContent.
import { CATEGORIAS, buscarEtiquetas, comprobarEtiquetas, crearBusqueda, esperar, terminoProhibido, totales, traducir } from './fuentes.js';
import { preguntar } from './ia.js';

const $ = (id) => document.getElementById(id);
const raiz = document.documentElement;
// tema.js lo fija al cargar: lo elegido con el botón o, si no, el ajuste del sistema.
const quieto = { get matches() { return 'quieto' in raiz.dataset; } };
const vertical = matchMedia('(orientation: portrait)');
const numero = new Intl.NumberFormat('es-ES');
const SOLO_APTOS = 'Aquí solo hay fondos aptos para todos. Prueba con otro tema.';

// ---------- Tono y tema ----------

let tono = 285;

function girarTono(nuevo) {
  if (nuevo == null) return;
  tono += ((((nuevo - tono) % 360) + 540) % 360) - 180; // camino corto
  raiz.style.setProperty('--h', tono.toFixed(1));
}

// Tono medio (OKLab) de la imagen; los colores más vivos pesan más.
function tonoDe(img) {
  try {
    const lienzo = document.createElement('canvas');
    lienzo.width = lienzo.height = 24;
    const ctx = lienzo.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, 24, 24);
    const { data } = ctx.getImageData(0, 0, 24, 24);
    const lineal = (v) => (v / 255) ** 2.2;
    let a = 0;
    let b = 0;
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, azul] = [lineal(data[i]), lineal(data[i + 1]), lineal(data[i + 2])];
      const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * azul);
      const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * azul);
      const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * azul);
      a += 1.978 * l - 2.4286 * m + 0.4506 * s;
      b += 0.0259 * l + 0.7828 * m - 0.8087 * s;
    }
    return Math.hypot(a, b) > 1 ? ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 : null;
  } catch {
    return null; // imagen sin CORS
  }
}

// Con CORS para poder leer el color; si la web no lo permite, sin él.
function cargarImagen(direccion, conCors = true) {
  const img = new Image();
  if (conCors) img.crossOrigin = 'anonymous';
  img.alt = '';
  img.src = direccion;
  return img.decode().then(() => img, (error) => {
    if (conCors) return cargarImagen(direccion, false);
    throw error;
  });
}

const botonesTema = document.querySelectorAll('.cambia-tema');
function pintarBotonTema() {
  const claro = raiz.dataset.tema === 'claro';
  for (const b of botonesTema) b.textContent = claro ? 'Modo oscuro' : 'Modo claro';
  document.querySelector('meta[name="theme-color"]').content = claro ? '#f1edf7' : '#17121f';
}
const cambiarTema = () => {
  const claro = raiz.dataset.tema !== 'claro';
  raiz.dataset.tema = claro ? 'claro' : 'oscuro';
  try { localStorage.setItem('tema', raiz.dataset.tema); } catch { /* no se recuerda */ }
  pintarBotonTema();
};
for (const b of botonesTema) b.addEventListener('click', cambiarTema);
pintarBotonTema();

function pintarBotonMovimiento() {
  $('movimiento').textContent = quieto.matches ? 'Activar animaciones' : 'Quitar animaciones';
  $('pausa').hidden = quieto.matches;
}
$('movimiento').addEventListener('click', () => {
  raiz.toggleAttribute('data-quieto');
  try { localStorage.setItem('quieto', quieto.matches ? 'si' : 'no'); } catch { /* no se recuerda */ }
  pintarBotonMovimiento();
});
pintarBotonMovimiento();

// ---------- Reloj ----------

const hora = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' });
const fecha = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

function ajustarReloj() {
  const reloj = $('reloj');
  reloj.style.fontSize = '';
  const sobra = reloj.scrollWidth / reloj.clientWidth;
  if (sobra > 1) reloj.style.fontSize = `${parseFloat(getComputedStyle(reloj).fontSize) / sobra}px`;
}

function darHora() {
  const ahora = new Date();
  const texto = hora.format(ahora);
  const dia = fecha.format(ahora);
  if ($('reloj').textContent !== texto) {
    $('reloj').textContent = texto;
    ajustarReloj();
  }
  $('fecha').textContent = dia;
  for (const e of document.querySelectorAll('[data-hora]')) e.textContent = texto;
  for (const e of document.querySelectorAll('[data-fecha]')) e.textContent = dia;
}
darHora();
setInterval(darHora, 1000);
addEventListener('resize', ajustarReloj);
document.fonts.ready.then(ajustarReloj);
$('reloj').addEventListener('animationend', ajustarReloj);

// ---------- Portada ----------

const portada = { fondos: [], i: 0, tono: null, pausada: false, visible: true, turno: 0, reloj: 0, control: null };

function programar() {
  clearTimeout(portada.reloj);
  portada.reloj = setTimeout(() => {
    const puede = !portada.pausada && !quieto.matches && portada.visible && !document.hidden
      && document.activeElement !== $('campo') && !$('visor').open;
    if (puede) enPortada(portada.i + 1);
    else programar();
  }, 9000);
}

async function enPortada(destino, paso = 1) {
  const n = portada.fondos.length;
  if (!n) return;
  const turno = ++portada.turno;
  const i = ((destino % n) + n) % n;
  const fondo = portada.fondos[i];
  const grande = fondo.fuente === 'Danbooru' && innerWidth * devicePixelRatio > 1000;
  let img;
  try {
    img = await cargarImagen(grande ? fondo.original : fondo.media);
  } catch {
    if (turno !== portada.turno) return;
    portada.fondos.splice(i, 1);
    enPortada(paso > 0 ? i : i - 1, paso);
    return;
  }
  if (turno !== portada.turno) return;
  portada.i = i;
  const viejas = [...$('lienzo').children];
  $('lienzo').append(img);
  portada.tono = tonoDe(img);
  if (!$('visor').open) girarTono(portada.tono);
  $('credito').textContent = `${fondo.titulo}, de ${fondo.autor} (${fondo.fuente})`;
  $('credito').href = fondo.pagina || fondo.original;
  $('credito').hidden = false;
  const quitar = () => viejas.forEach((v) => v.remove());
  if (quieto.matches || !viejas.length) quitar();
  else {
    const campo = $('campo').getBoundingClientRect();
    const marco = $('lienzo').getBoundingClientRect();
    const centro = `${campo.x + campo.width / 2 - marco.x}px ${campo.y + campo.height / 2 - marco.y}px`;
    img.animate([{ clipPath: `circle(0% at ${centro})` }, { clipPath: `circle(150% at ${centro})` }],
      { duration: 1100, easing: 'cubic-bezier(.6, 0, .3, 1)' }).finished.then(quitar, quitar);
  }
  programar();
}

async function cargarPortada() {
  portada.control?.abort();
  const control = portada.control = new AbortController();
  try {
    const formato = vertical.matches ? 'movil' : 'ordenador';
    const { fondos } = await crearBusqueda({ ...CATEGORIAS[0], formato }, control.signal).siguiente();
    if (control.signal.aborted) return;
    portada.fondos = fondos;
    enPortada(0);
  } catch {
    // Sin fondos, la portada se queda con su degradado.
  }
}

$('antes').addEventListener('click', () => enPortada(portada.i - 1, -1));
$('despues').addEventListener('click', () => enPortada(portada.i + 1));
$('pausa').addEventListener('click', () => {
  portada.pausada = !portada.pausada;
  $('pausa').setAttribute('aria-label', portada.pausada ? 'Reanudar el cambio de fondos' : 'Pausar el cambio de fondos');
  $('icono-pausa').setAttribute('d', portada.pausada ? 'M8 5l11 7-11 7z' : 'M9 5v14M15 5v14');
});
// El fondo se mueve un poco con el ratón, como si estuviera detrás del cristal.
$('portada').addEventListener('pointermove', (e) => {
  if (quieto.matches || e.pointerType !== 'mouse') return;
  $('lienzo').style.translate = `${(0.5 - e.clientX / innerWidth) * 28}px ${(0.5 - e.clientY / innerHeight) * 18}px`;
});
new IntersectionObserver(([e]) => { portada.visible = e.isIntersecting; }, { threshold: 0.25 }).observe($('portada'));
vertical.addEventListener('change', cargarPortada);

// ---------- Galería ----------

let formato = vertical.matches ? 'movil' : 'ordenador';
let lista = [];
let spec = CATEGORIAS[0];
let busqueda = null;
let control = null;
let cargando = false;
let fin = false;

const estado = (texto, pensando = false) => {
  $('estado').textContent = texto;
  $('estado').classList.toggle('pensando', pensando);
  $('cuenta').textContent = '';
};

function marcarFormato() {
  $('galeria').dataset.formato = formato;
  for (const b of document.querySelectorAll('[data-formato][aria-pressed]')) {
    b.setAttribute('aria-pressed', b.dataset.formato === formato);
  }
}

// Cancela la búsqueda en curso y vacía la galería.
function vaciar() {
  control?.abort();
  control = new AbortController();
  busqueda = null;
  cargando = fin = false;
  lista = [];
  $('galeria').replaceChildren();
  $('avisos').textContent = '';
  $('mas').hidden = true;
  marcarFormato();
}

function mostrar(nuevo) {
  spec = nuevo;
  vaciar();
  busqueda = crearBusqueda({ ...spec, formato }, control.signal);
  return cargarMas();
}

async function cargarMas() {
  if (!busqueda || cargando || fin) return;
  const mia = busqueda;
  cargando = true;
  $('mas').disabled = true;
  if (!lista.length && !$('estado').textContent) estado('Buscando fondos…');
  let resultado;
  try {
    resultado = await mia.siguiente();
  } catch {
    if (mia !== busqueda) return;
    cargando = false;
    $('mas').disabled = false;
    $('mas').hidden = false;
    $('avisos').textContent = 'No se ha podido buscar. Revisa tu conexión y vuelve a intentarlo.';
    if ($('estado').textContent === 'Buscando fondos…') estado('');
    return;
  }
  if (mia !== busqueda) return;
  cargando = false;
  fin = resultado.fin;
  lista.push(...resultado.fondos);
  $('galeria').append(...resultado.fondos.map(crearPieza));
  $('avisos').textContent = resultado.avisos.join(' ');
  $('mas').disabled = false;
  $('mas').hidden = fin;
  pasosVisor();
  // No pisa los avisos de la IA.
  if (/^($|Buscando|\d|No hay)/.test($('estado').textContent)) {
    estado(lista.length ? `${numero.format(lista.length)} fondos`
      : fin ? 'No hay fondos para eso. Prueba con otras palabras.' : 'No hay fondos todavía. Pulsa «Cargar más fondos».');
  }
  if (resultado.fondos.length && $('centinela').getBoundingClientRect().top < innerHeight + 600) cargarMas();
}

function crearPieza(fondo) {
  const pieza = document.createElement('button');
  pieza.type = 'button';
  pieza.className = 'pieza';
  pieza.dataset.id = fondo.id;
  pieza.style.setProperty('--r', (fondo.ancho / fondo.alto || 1.6).toFixed(3));
  pieza.setAttribute('aria-label', `${fondo.titulo}, de ${fondo.autor}, ${fondo.ancho} por ${fondo.alto}`);
  const img = document.createElement('img');
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.src = fondo.mini;
  const propia = lista;
  img.addEventListener('error', () => {
    if (fondo.fuente === 'Openverse' && img.src !== fondo.original) {
      img.src = fondo.original;
      return;
    }
    pieza.remove();
    const i = propia.indexOf(fondo);
    if (i < 0 || ($('visor').open && actual() === fondo)) return;
    propia.splice(i, 1);
    if (visor.lista === propia && i < visor.i) visor.i--;
    if (propia === lista && /^\d/.test($('estado').textContent)) estado(`${numero.format(lista.length)} fondos`);
    pasosVisor();
  });
  const datos = document.createElement('span');
  datos.textContent = `${fondo.ancho} × ${fondo.alto}, ${fondo.autor}`;
  pieza.append(img, datos);
  pieza.addEventListener('click', () => abrirVisor(fondo, pieza));
  return pieza;
}

new IntersectionObserver(([e]) => { if (e.isIntersecting) cargarMas(); }, { rootMargin: '600px' }).observe($('centinela'));
$('mas').addEventListener('click', cargarMas);

// ---------- Búsquedas ----------

let controlIA = null;
let historial = [];

// Cada petición nueva del usuario cancela la anterior, incluida la IA y su cuenta atrás.
function nuevaPeticion(titulo, conIA = false) {
  controlIA?.abort();
  controlIA = new AbortController();
  vaciar();
  estado('');
  $('titulo').textContent = titulo;
  $('panel-ia').hidden = !conIA;
  $('frase').textContent = '';
  $('entendido').textContent = '';
  $('aviso-portada').textContent = '';
  for (const b of $('categorias').children) b.setAttribute('aria-pressed', b.textContent === titulo);
  return controlIA.signal;
}

const bajar = () => $('fondos').scrollIntoView({ behavior: quieto.matches ? 'auto' : 'smooth' });

async function porPalabras(texto, signal) {
  const palabras = traducir(texto);
  let etiquetas = { anime: [], obra: false };
  let sinEtiquetas = false;
  try {
    etiquetas = await buscarEtiquetas(palabras, signal);
  } catch {
    sinEtiquetas = true;
  }
  signal.throwIfAborted();
  const cargada = mostrar({ foto: palabras.join(' '), anime: etiquetas.anime, tipo: etiquetas.obra ? 'anime' : 'ambos', estricta: true });
  if (sinEtiquetas) cargada.then(() => { if (!signal.aborted) $('avisos').textContent += ' Danbooru no responde ahora.'; });
}

async function conIA(texto, previo) {
  const signal = nuevaPeticion(texto, true);
  bajar();
  historial = previo;
  let porEspera = false;
  const intento = async () => {
    const r = await preguntar(texto, previo, signal);
    let etiquetas = { anime: [], obra: false };
    let sinEtiquetas = false;
    if (r.tipo !== 'foto') {
      try {
        etiquetas = await comprobarEtiquetas(r.anime, signal);
        if (!etiquetas.anime.length && r.foto) etiquetas = await buscarEtiquetas(traducir(r.foto), signal);
      } catch {
        sinEtiquetas = true;
      }
    }
    signal.throwIfAborted();
    const { anime } = etiquetas;
    const tipo = etiquetas.obra ? 'anime' : r.tipo;
    historial = [...previo, { pregunta: texto, respuesta: r }].slice(-3);
    formato = r.formato ?? formato;
    estado('');
    $('frase').textContent = r.respuesta;
    const busca = [tipo !== 'anime' && r.foto, ...anime.map((e) => e.replace(/_/g, ' '))].filter(Boolean);
    $('entendido').textContent = busca.length
      ? `He entendido que busque ${busca.join(', ')}, para ${formato === 'movil' ? 'móvil' : 'ordenador'}.` : '';
    await mostrar({ foto: r.foto, anime, tipo, estricta: true });
    if (sinEtiquetas && !signal.aborted) $('avisos').textContent += ' Danbooru no responde ahora.';
  };

  try {
    estado('La IA está pensando…', true);
    try {
      await intento();
    } catch (error) {
      if (signal.aborted) return;
      if (!error.espera) throw error;
      porEspera = true;
      await porPalabras(`${previo.at(-1)?.respuesta.foto ?? ''} ${texto}`, signal);
      estado('Esto es una búsqueda por palabras. La IA gratuita responde una vez cada 45 segundos:');
      for (let s = error.espera; s > 0; s--) {
        $('cuenta').textContent = `te contesto en ${s} s`;
        await esperar(1000, signal);
      }
      $('cuenta').textContent = 'preguntando ahora…';
      await intento();
    }
  } catch {
    if (signal.aborted) return;
    if (!porEspera) await porPalabras(texto, signal).catch(() => {});
    if (!signal.aborted) estado('Esto es una búsqueda por palabras, no de la IA: ahora no ha podido contestar.');
  }
}

function pedir(texto, modo, previo = []) {
  if (!texto) return;
  if (terminoProhibido(texto)) {
    $('aviso-portada').textContent = SOLO_APTOS;
    if (!$('panel-ia').hidden) $('frase').textContent = SOLO_APTOS;
    return;
  }
  document.activeElement?.blur();
  if (modo === 'ia') {
    conIA(texto, previo);
    return;
  }
  if (!traducir(texto).length) {
    $('aviso-portada').textContent = 'Escribe qué quieres ver, por ejemplo «lluvia de noche».';
    return;
  }
  const signal = nuevaPeticion(texto);
  estado('Buscando fondos…');
  bajar();
  porPalabras(texto, signal).catch(() => {});
}

$('buscador').addEventListener('submit', (e) => {
  e.preventDefault();
  pedir($('campo').value.trim(), e.submitter?.value ?? 'palabras');
});
$('cambio').addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = $('campo-cambio').value.trim();
  $('campo-cambio').value = '';
  pedir(texto, 'ia', historial);
});

for (const categoria of CATEGORIAS) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.textContent = categoria.nombre;
  boton.setAttribute('aria-pressed', categoria === CATEGORIAS[0]);
  boton.addEventListener('click', () => {
    nuevaPeticion(categoria.nombre);
    mostrar(categoria);
  });
  $('categorias').append(boton);
}

for (const boton of document.querySelectorAll('.formatos button')) {
  boton.addEventListener('click', async () => {
    if (boton.dataset.formato === formato) return;
    formato = boton.dataset.formato;
    // Con la IA pensando no hay búsqueda que repetir: se usará el formato nuevo al llegar.
    const repetir = busqueda !== null;
    if (document.startViewTransition && !quieto.matches) {
      await document.startViewTransition(vaciar).updateCallbackDone;
    }
    if (repetir) mostrar(spec);
    else marcarFormato();
  });
}

// ---------- Visor ----------

const visor = { lista: [], i: 0, pieza: null };
const actual = () => visor.lista[visor.i];
function pasosVisor() {
  $('visor-antes').disabled = visor.i === 0;
  $('visor-despues').disabled = visor.i >= visor.lista.length - 1;
}
const piezaDe = (fondo) => [...$('galeria').children].find((p) => p.dataset.id === fondo.id);

async function pintarVisor() {
  const f = actual();
  const vigente = () => $('visor').open && actual() === f;
  const grande = $('grande');
  grande.alt = `${f.titulo}, de ${f.autor}`;
  grande.onerror = () => { if (grande.src !== f.original) grande.src = f.original; };
  grande.src = f.mini;
  $('visor-titulo').textContent = f.titulo;
  $('d-autor').textContent = f.autor;
  $('d-resolucion').textContent = `${f.ancho} × ${f.alto}`;
  if (f.licenciaUrl) {
    const enlace = document.createElement('a');
    Object.assign(enlace, { href: f.licenciaUrl, textContent: f.licencia, target: '_blank', rel: 'noopener noreferrer' });
    $('d-licencia').replaceChildren(enlace);
  } else $('d-licencia').textContent = f.licencia;
  $('d-fuente').textContent = f.fuente;
  $('abrir').href = f.original;
  $('ver').hidden = !f.pagina;
  $('ver').href = f.pagina;
  $('ver').textContent = `Ver en ${f.fuente}`;
  $('descargar').textContent = 'Descargar';
  $('descargar').disabled = false;
  $('estado-descarga').textContent = '';
  pasosVisor();

  cargarImagen(f.mini).then((img) => { if (vigente()) girarTono(tonoDe(img)); }, () => {});
  if (f.media !== f.mini) {
    const media = new Image();
    media.src = f.media;
    media.decode().then(() => { if (vigente()) grande.src = f.media; }, () => {});
  }
}

function abrirVisor(fondo, pieza) {
  Object.assign(visor, { lista, i: lista.indexOf(fondo), pieza });
  if (visor.i < 0) return;
  const abrir = () => {
    $('visor').showModal();
    pintarVisor();
  };
  if (!document.startViewTransition || quieto.matches) {
    abrir();
    return;
  }
  const origen = pieza.querySelector('img');
  origen.style.viewTransitionName = 'foto';
  const transicion = document.startViewTransition(() => {
    origen.style.viewTransitionName = '';
    $('grande').style.viewTransitionName = 'foto';
    abrir();
  });
  const limpiar = () => { $('grande').style.viewTransitionName = ''; };
  transicion.finished.then(limpiar, limpiar);
}

function mover(paso) {
  const i = visor.i + paso;
  if (i < 0 || i >= visor.lista.length) return;
  visor.i = i;
  pintarVisor();
  if (visor.lista === lista && i >= lista.length - 3) cargarMas();
}

$('visor-antes').addEventListener('click', () => mover(-1));
$('visor-despues').addEventListener('click', () => mover(1));
$('cerrar').addEventListener('click', () => $('visor').close());
$('visor').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') mover(-1);
  else if (e.key === 'ArrowRight') mover(1);
});
$('visor').addEventListener('close', () => {
  (piezaDe(actual()) ?? visor.pieza)?.focus();
  girarTono(portada.tono);
});

let toque = null;
$('escena').addEventListener('pointerdown', (e) => { toque = e.pointerType === 'touch' ? e : null; });
$('escena').addEventListener('pointerup', (e) => {
  if (!toque) return;
  const dx = e.clientX - toque.clientX;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - toque.clientY)) mover(dx > 0 ? -1 : 1);
  toque = null;
});

for (const boton of document.querySelectorAll('.vistas button')) {
  boton.addEventListener('click', () => {
    $('escena').dataset.vista = boton.dataset.vista;
    for (const b of document.querySelectorAll('.vistas button')) b.setAttribute('aria-pressed', b === boton);
  });
}

$('descargar').addEventListener('click', async () => {
  const f = actual();
  const vigente = () => actual() === f;
  $('descargar').disabled = true;
  $('descargar').textContent = 'Descargando…';
  try {
    const res = await fetch(f.original, { cache: 'reload' });
    if (!res.ok) throw new Error(res.status);
    const blob = await res.blob();
    const extension = /\.(jpe?g|png|webp|avif|gif)$/i.exec(new URL(f.original).pathname)?.[1]
      ?? blob.type.split('/')[1]?.replace('jpeg', 'jpg') ?? 'jpg';
    const nombre = f.titulo.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'fondo';
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(blob);
    enlace.download = `${nombre}-${f.ancho}x${f.alto}.${extension.toLowerCase()}`;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 60000);
    if (vigente()) $('descargar').textContent = 'Descargado';
  } catch {
    window.open(f.original, '_blank', 'noopener,noreferrer');
    if (vigente()) {
      $('descargar').textContent = 'Descargar';
      $('estado-descarga').textContent = 'No se ha podido descargar aquí. He intentado abrir la imagen en otra pestaña; si no aparece, pulsa «Abrir original».';
    }
  }
  if (vigente()) $('descargar').disabled = false;
});

// ---------- Pie ----------

async function contar() {
  const { danbooru, commons, openverse } = await totales();
  const cifra = ([n, leida]) => `${numero.format(n)}${leida ? '' : ' (cifra del 27-12-2026; ahora no se ha podido leer)'}`;
  $('totales').textContent = `Fondoteca busca en vivo en ${cifra(danbooru)} ilustraciones de Danbooru aptas para todos, `
    + `${cifra(commons)} fotos de calidad de Wikimedia Commons y el catálogo de Openverse `
    + `(${cifra(openverse)} imágenes con licencia abierta; no todas valen como fondo).`;
  $('cuantas').textContent = `Más de ${Math.floor((danbooru[0] + commons[0]) / 1e6)} millones de imágenes para elegir`;
}

contar();
cargarPortada();
mostrar(spec);
