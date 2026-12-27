# Fondoteca

Web de fondos de pantalla para ordenador, móvil y tableta. Es una página estática, sin servidor, sin claves y sin nada que compilar.

- Imágenes, pedidas en vivo: [Danbooru](https://danbooru.donmai.us/) (solo `rating:g`), [Wikimedia Commons](https://commons.wikimedia.org/) (de calidad, valiosas y destacadas), [Openverse](https://openverse.org/) (sin contenido sensible), [NASA](https://images.nasa.gov/) (en los temas de espacio) y [Museo de Arte de Cleveland](https://www.clevelandart.org/open-access) (cuadros CC0). Las imágenes de la NASA no implican su respaldo.
- Lo escrito: diccionario propio, [Wikipedia en español](https://es.wikipedia.org/) para las palabras que no conoce y corrección de erratas.
- IA: [Pollinations](https://pollinations.ai/), gratuita y sin clave. Una respuesta cada 45 segundos por red; mientras tanto se busca por palabras.
- Cada imagen pertenece a su autor. Mira su licencia antes de usarla. Hecha con Openverse, que no respalda ni certifica esta web.

Pruebas: `node prueba.mjs`

Al cambiar el código, sube el `?v=` de `index.html` y de los `import` para que no se mezclen versiones en caché.
