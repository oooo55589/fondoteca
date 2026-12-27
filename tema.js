// En el <head>, antes de pintar, para que no haya destello al cargar.
{
  const leer = (clave) => {
    try { return localStorage.getItem(clave); } catch { return null; }
  };
  const { dataset } = document.documentElement;
  if (leer('tema') === 'claro') dataset.tema = 'claro';
  // Manda lo elegido en la web; si no hay elección, el ajuste del sistema.
  const quieto = leer('quieto');
  if (quieto ? quieto === 'si' : matchMedia('(prefers-reduced-motion: reduce)').matches) dataset.quieto = '';
}
