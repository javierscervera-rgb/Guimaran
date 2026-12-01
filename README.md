# GUIMARÁN — web de la Unidad Pastoral de Guimarán

Nueva versión de [upguimaran.es](https://www.upguimaran.es), migrada desde el editor de webs de IONOS (MyWebsite NOW) a una web estática en GitHub Pages.

Publicada en <https://www.upguimaran.es> desde el 1 de diciembre de 2026 (la dirección `javierscervera-rgb.github.io/Guimaran/` redirige ahí).

## Páginas

Todas conservan la misma dirección que en la web antigua.

| Página | Archivo | En el menú |
|---|---|---|
| Inicio | `index.html` | Sí |
| La Unidad Pastoral | `la-unidad-pastoral/index.html` | Sí |
| Horario de misas | `horario-de-misas/index.html` | Sí |
| Las 11 iglesias | `santiago-de-albandi/`, `lorenzo-de-carrio/`, `juan-de-pervera/`, `anxelin-de-la-guarda/`, `iglesia-prendes/`, `esteban-guimaran/`, `santuario-remedios/`, `eulalia-del-valle/`, `santa-maria/`, `santiago-de-ambas/`, `san-juan-bautista/` | Sí, dentro de "Iglesias" |
| Gestor de avisos | `avisos/index.html` | No (oculta a buscadores) |
| Inicio sin el aviso del retiro (hoy es igual que la portada) | `inicio-fuera-retiro/index.html` | No (oculta a buscadores) |
| Inicio de seguridad (solo los dos botones, sin avisos) | `inicio-seguridad/index.html` | No (oculta a buscadores) |
| Horario de respaldo (calendario incrustado de Google y versión anterior del listado) | `horario-respaldo/index.html` | No (oculta a buscadores) |

`esteban-quimaran/` solo redirige a `esteban-guimaran/` (la lista de iglesias de la web antigua enlazaba a esa dirección, que no existía). `404.html` es la página de "no encontrada".

Estilos en `assets/css/styles.css`; cabecera, menú y entrada de los botones de la portada en `assets/js/main.js`; lista y mapa de iglesias en `assets/js/mapa-iglesias.js`. Las páginas enlazan estos archivos con `?v=6`: si cambias alguno, sube ese número en todas las páginas para que los navegadores no usen la versión antigua guardada.

**Mapa de iglesias** (La Unidad Pastoral → Mapa, o `/la-unidad-pastoral/#mapa`). Usa [MapLibre GL](https://maplibre.org) con los mapas de [OpenFreeMap](https://openfreemap.org) (datos de OpenStreetMap), sin clave ni cuenta. Está girado 26° (`GIRO` en `assets/js/mapa-iglesias.js`) para que el mar quede arriba y las iglesias ocupen todo el ancho. Las coordenadas, el lema y la foto de cada iglesia están en los atributos `data-lat`, `data-lng`, `data-lema` y `data-foto` de su `<li>` en `la-unidad-pastoral/index.html`; las fotos pequeñas están en `assets/img/miniaturas/`. Las coordenadas salen de los enlaces de Google Maps de cada iglesia.

## Scripts de Google: avisos, calendario y formulario

Los bloques de HTML propio que había en la web de IONOS se han copiado **con el mismo código**: siguen usando los mismos Apps Script y la misma clave de Google Calendar, así que no hay que tocar nada en Google.

| Qué hace | Dónde está | Con qué servicio habla |
|---|---|---|
| Ventana de avisos de la portada (si no hay avisos activos, o al cerrarla, aparecen los botones) | `assets/js/avisos.js` y el bloque "WIDGET DE AVISOS" de `index.html` | Apps Script del gestor de avisos (`…/AKfycbwcW6…/exec`) |
| Gestor de avisos (crear, editar, duplicar y borrar avisos) | `avisos/index.html` (página independiente, con su código dentro) | El mismo Apps Script |
| Horario de misas | `assets/js/calendario.js` (`API_KEY` y `CALENDAR_ID` al principio) | API de Google Calendar |
| Horario de respaldo | `assets/js/calendario-respaldo.js` y el `<iframe>` de `horario-respaldo/index.html` | Google Calendar |

Comprobado desde la vista previa en github.io: el Apps Script de los avisos responde bien.

**Calendario de misas.** La clave de Google Calendar solo admite peticiones que vengan de upguimaran.es. Si algún día la web se sirve desde otra dirección, hay que añadirla en [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → Credenciales → la clave de API → Restricciones de aplicaciones → Sitios web.

**Gestor de avisos.** Como en la web antigua, cualquiera que conozca la dirección `/avisos/` puede crear o borrar avisos: la página no pide contraseña y el Apps Script acepta las peticiones. Si quieres protegerlo, hay que hacerlo en el Apps Script (por ejemplo, exigir una clave en cada petición de cambio).

**Retiro de Alabanza.** El aviso de la portada y el formulario de inscripción (`/retiro/`) se quitaron el 1 de diciembre de 2026, cuando el retiro ya había pasado. Si hacen falta para otro retiro, están en el historial del repositorio (commit "Migrar upguimaran.es a web estática") y en la rama `original`.

## Imágenes

Todas las imágenes están en `assets/img/`, con nombres descriptivos:

| Archivo | Dónde se usa |
|---|---|
| `logo-guimaran.png` | Logotipo de la cabecera |
| `favicon-32.png`, `favicon-180.png`, `favicon-192.png` (y `favicon.ico` en la raíz) | Icono de la pestaña y del móvil, hechos a partir del logotipo |
| `fondo-inicio.jpg` | Fondo de Inicio y de las dos portadas de reserva |
| `fondo-unidad-pastoral.jpg` | Fondo de La Unidad Pastoral |
| `fondo-paginas.jpg` | Fondo del horario de misas y de las iglesias |
| `<iglesia>-<detalle>.jpg` (3 por iglesia) | Página de cada iglesia, en el mismo orden que en la web antigua |

Los tres fondos eran PNG de casi 3 MB; ahora son JPG de unos 350 KB con la misma resolución.

## Copia de la web original

La rama [`original`](../../tree/original) guarda la web de IONOS tal como estaba el 1 de diciembre de 2026: el HTML de las 19 páginas (`pagina__*.html`), sus CSS y JS, todas las imágenes a su resolución original y `manifest.json` con la dirección de la que salió cada archivo. Los bloques de HTML propio están dentro de cada página codificados en base64 (atributo `data-encoded-html`).

## Dominio upguimaran.es (IONOS)

En IONOS → **Dominios y SSL** → upguimaran.es → **DNS**, deja así los registros de la web. Los de correo (MX `mx00/mx01.ionos.es`, SPF, DKIM, DMARC) no se tocan.

| Tipo | Nombre de host | Valor |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | javierscervera-rgb.github.io |

Los registros actuales de la web son de MyWebsite NOW y en IONOS no se pueden borrar, solo editar (lápiz) o desactivar (⊘): A `@` 217.160.0.87 y AAAA `@` 2001:8d8:100f:f000::200 se editan con los valores primeros de la tabla; A `www` 212.227.172.250 y AAAA `www` 2001:8d8:105:1:0:1:0:6 se desactivan antes de añadir el CNAME. No puede quedar ninguno activo. Los TXT `_dep_ws_mutex` y `_dep_ws_mutex.www` también son de MyWebsite; no molestan y se pueden borrar al dar de baja MyWebsite. Después se añade a este repositorio un archivo `CNAME` con `www.upguimaran.es` y se activa **Enforce HTTPS** en Settings → Pages.

## Cambios respecto a la web original

- Corregidas erratas: "QUIMARÁN" → "GUIMARÁN" en el título de la portada, "Parroquia católica San Esteban de Quimarán" → "de Guimarán" (y su enlace roto), "Señora de los remedios" → "de los Remedios".
- Los enlaces que apuntaban a la dirección interna de IONOS (`n1979545.websitebuilder.online`) ahora apuntan a las páginas de la propia web.
- Menú: las 11 iglesias juntas en un desplegable "Iglesias" (antes se veían dos y el resto quedaba bajo "···"). En el móvil hay botón de menú.
- El icono de la pestaña y la imagen para compartir llevaban el logotipo antiguo con "Q"; ahora usan el de "G".
- Textos alternativos en todas las fotos.
- En cada iglesia, el botón "Más información" (que abre Google Maps) se llama ahora "Ver en mapas".
- Quitados el aviso del Retiro de Alabanza (27–29 de noviembre) y su formulario de inscripción.
- El gestor de avisos es una página independiente, sin la cabecera de la web, para que sus estilos no se mezclen con los de las demás páginas.
- La portada ocupa todo el ancho (los estilos del bloque de botones la estrechaban).
- Sin aviso de cookies: la web nueva no usa IONOS SiteAnalytics ni el traductor de IONOS.
