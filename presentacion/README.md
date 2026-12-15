# Sitio público de Cancionero (laboratorio)

Sitio de presentación independiente de la PWA. Se publica bajo:

https://alda-creator.github.io/cancionero-pruebas/presentacion/

## Propósito
- Presentar Cancionero con su identidad principal.
- Explicar los catálogos y las funciones disponibles.
- Facilitar que los buscadores comprendan el contenido.
- Dirigir a la aplicación estable de producción: https://alda-creator.github.io/cancionero/

## Salvaguardas
- No modifica la aplicación PWA ni su Service Worker.
- No modifica Firebase, Firestore, autenticación ni datos.
- No instala un segundo Service Worker ni declara un manifest.
- Los enlaces de entrada apuntan a la PWA estable de producción.
- El sitio y su sitemap son parte del laboratorio y no representan un cambio en producción.

## SEO inicial
- Título y descripción en español.
- URL canónica, Open Graph y datos estructurados SoftwareApplication.
- Sitemap XML en la raíz del sitio de GitHub Pages.
- Contenido semántico y accesible, sin dependencias externas.
