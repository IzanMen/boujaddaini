# Obras El Boujaddaini · web

Web de Obras El Boujaddaini, empresa de reformas y construcción de Es Castell (Menorca): <https://elboujaddaini.com>.

Es un sitio estático hecho con [Astro](https://astro.build), con una única función de servidor para el formulario de presupuesto, pensado para Vercel. Ahora mismo solo está desarrollada **la portada**, para validarla con el cliente; el resto de páginas de la versión 1 se construyen sobre esta misma base.

## Puesta en marcha

Requisitos: Node 22.12 o superior.

```bash
npm install
npm run dev       # desarrollo en http://localhost:4321
npm run build     # astro check + build + comprobaciones (scripts/postbuild.mjs)
npm run preview   # sirve dist/ tal cual quedará publicado
npm run validate  # solo las comprobaciones, sobre el dist/ que haya
```

`npm run build` falla si algo no cumple (ver [Comprobaciones automáticas](#comprobaciones-automáticas)). Un build que pasa es publicable.

## Estructura

```
api/                    Funciones de Vercel: presupuesto.ts (formulario) y gone.ts (410)
integrations/           Integración propia de Astro: sitemaps por idioma
public/                 Iconos, manifest e imagen para redes (og/)
scripts/                arquitectura-a-json.py, iconos.mjs, postbuild.mjs, og/ (plantilla OG)
src/
  assets/fonts/         Fraunces y DM Mono, recortadas a lo que usa la web
  assets/images/        obras/ (fotos de la empresa) y banco/ (provisionales)
  components/           ui/, layout/, seo/ y home/ (una sección de portada por archivo)
  data/                 arquitectura.json, site.ts (NAP), servicios.ts, portada.ts, mapa…
  layouts/Base.astro    <head>, cabecera, menú, pie, barra de contacto y aviso de cookies
  lib/                  arquitectura.ts (qué está publicado), schema.ts (JSON-LD), pared-seca.ts
  pages/                index (portada), 404, gracias, robots.txt
  scripts/              main.ts (único JS) y modulos/
  styles/global.css     Tokens, tipografía fluida y utilidades
vercel.json             Redirecciones 301, 410, cabeceras de seguridad y caché
```

## La arquitectura manda

Todo lo que es SEO sale de la hoja maestra `entregables/arquitectura_web_obras_el_boujaddaini.xlsx` (104 URL, 891 secciones y 309 keywords). No se escribe a mano en los componentes:

1. `python3 scripts/arquitectura-a-json.py` convierte la hoja en `src/data/arquitectura.json` (hace falta `openpyxl`).
2. Cada página toma de ahí su **title, meta description, H1, URL, indexación, migas, secciones y orden**. La portada pinta sus secciones en el orden de la hoja y con sus títulos.
3. `src/lib/arquitectura.ts` define qué tandas están publicadas (`RELEASED = new Set(['Versión 1'])`). `SmartLink` solo crea un enlace si el destino está publicado; si no, deja el texto sin enlace. Nunca hay enlaces a páginas que no van a existir.
4. El postbuild comprueba que el title, la description y el H1 publicados son exactamente los de la hoja.

Para cambiar un title o un H1: se cambia en la hoja, se regenera el JSON y se construye. Para lanzar la siguiente tanda: se añade su nombre a `RELEASED`.

## SEO técnico

- **Canonical** absoluto en cada página indexable (https, sin www, con barra final). Las páginas `noindex` (404, gracias) no llevan canonical.
- **hreflang** solo entre versiones publicadas de verdad, recíproco y con `x-default` en español. Hoy solo hay español, así que no se emite.
- **Sitemaps** por idioma (`sitemap-es.xml`…) y un índice, generados con las páginas *construidas* e indexables. `robots.txt` se genera en el build; con `PUBLIC_NOINDEX=true` bloquea el rastreo.
- **JSON-LD** en un único `@graph` con `@id` estables: `GeneralContractor` (NAP idéntico a la ficha de Google, horario, zonas, servicios publicados), `Person` (fundador), `WebSite` y `WebPage`. Sin `AggregateRating` ni `FAQPage`: solo se marcan datos reales y visibles.
- **Redirecciones** (`vercel.json`): las 13 URL antiguas van con 301 a su equivalente (con y sin barra) y las que ya no existen devuelven **410** (`api/gone.ts`).
- **Open Graph**: `public/og/portada.jpg` (1200 × 630). Ver [Imagen para redes](#imagen-para-redes).

## Rendimiento y accesibilidad

Lighthouse sobre el build (preview local, sin la compresión de Vercel): **escritorio 100 · 100 · 100 · 100**; **móvil 95–96 · 100 · 100 · 100** (rendimiento · accesibilidad · buenas prácticas · SEO), con un LCP simulado en 4G lenta de 2,6 s y CLS 0. En móvil, la nota de rendimiento varía unos puntos entre pasadas según la carga de la máquina.

Decisiones que lo sostienen:

- **Sin JavaScript para ver nada.** Todas las animaciones de aparición son CSS ligado al scroll (`animation-timeline`); sin soporte o con «reducir movimiento», el contenido está quieto y visible.
- **Las animaciones ligadas al scroll se escriben con longhands** (`animation-name`, `animation-timeline`…), nunca con el shorthand `animation`: el minificador (Lightning CSS) las fusiona en una declaración que Chrome descarta entera. El postbuild lo vigila.
- **Las animaciones continuas solo usan opacidad y transformaciones** (las mueve la GPU) y se pausan cuando su sección no se ve (`src/scripts/modulos/pausa.ts`).
- **Barra de desplazamiento propia** (`ScrollBar.astro` y `modulos/scrollbar.ts`): solo con ratón y con JavaScript; en móvil o sin JS queda la nativa.
- **Un solo JS externo** (`src/scripts/main.ts`, ~7 KB gzip en total con el del formulario y el de cookies), cargado en diferido. Ningún script en línea: así funciona la CSP estricta de `vercel.json`.
- **Fuentes propias** (sin Google Fonts): Fraunces y DM Mono instanciadas y recortadas con fontTools a los caracteres que usa la web. Fraunces romana variable 300–520 (53 KB), cursiva fija en 300 (41 KB, solo titulares), DM Mono 400 y 500 (8 KB cada una). Fuente de reserva con métricas ajustadas: el texto no salta al cargar.
- **Imágenes** en AVIF con respaldo WebP, en varios tamaños y con `sizes` ajustado. El fondo de la cabecera se pide con prioridad alta y la foto de la tarjeta de la cabecera sin esperar; todas las demás se cargan al acercarse.
- **Accesibilidad**: contraste AA en todas las combinaciones (también los estados apagados de las animaciones); anillo de foco ámbar sobre fondo oscuro y tinta sobre fondo claro; menú en `<dialog>` nativo (Esc, foco atrapado y devuelto); acordeón con `<details>`; comparador antes/después con un `<input type="range">` (teclado y lector de pantalla); objetivos táctiles de 44 px; enlace para saltar al contenido.

## Formulario de presupuesto

`api/presupuesto.ts` (función de Vercel) recibe el formulario de la portada:

- Valida en servidor los mismos campos que en el navegador (nombre, teléfono, email opcional, municipio, tipo de obra, mensaje y hasta 6 fotos).
- Antispam sin captcha: campo trampa `web`, tiempo mínimo de relleno y límite de 5 envíos cada 10 minutos por IP. El límite vive en la memoria de cada instancia: frena abusos, no es una garantía.
- Envía la solicitud por SMTP a `LEAD_TO` (con `Reply-To` del cliente) y una copia al cliente si dejó su email.
- Responde JSON si el formulario se envía con JavaScript, o redirige a `/gracias/` (303) si no.
- Sin las variables SMTP responde 503 y el formulario ofrece llamar o escribir por WhatsApp.

Las fotos se comprimen en el navegador antes de enviarse (1800 px, JPEG, menos de 4 MB en total).

## Analítica y cookies

Google Tag Manager con el modo de consentimiento v2 en **modo básico**: todo denegado por defecto, «Rechazar» tan visible como «Aceptar» y Tag Manager sin descargar hasta que el visitante acepta (quien rechaza no envía nada a Google). La elección se guarda en el navegador y se puede cambiar desde «Preferencias de cookies», en el pie. **Si `PUBLIC_GTM_ID` está vacío no se carga nada y no aparece el aviso.** Si en GTM se añaden etiquetas de otros servicios (por ejemplo, Google Ads), hay que añadir sus dominios a la CSP de `vercel.json`. Las conversiones llegan al `dataLayer` con los nombres del estudio SEO y la ubicación del clic (`data-evento` y `data-ubicacion` en el HTML): `click_to_call`, `whatsapp_click`, `email_click`, `cta_presupuesto` y `ver_opiniones` en los enlaces; `quote_start`, `photo_upload` y `generate_lead` (solicitud enviada) en el formulario.

## Variables de entorno

Copia `.env.example` a `.env` para desarrollo; en Vercel van en *Settings → Environment Variables*.

| Variable | Dónde | Para qué |
| --- | --- | --- |
| `PUBLIC_GTM_ID` | Build | Contenedor de GTM (`GTM-XXXXXXX`). Vacío: sin analítica ni aviso de cookies |
| `PUBLIC_NOINDEX` | Build | `true` en el entorno de pruebas: `noindex` en todas las páginas y `robots.txt` cerrado |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Función | Servidor de correo para el formulario (puerto 465 por defecto) |
| `LEAD_TO` | Función | Buzón que recibe las solicitudes (`elboujaddaini3@gmail.com`) |
| `LEAD_FROM` | Función | Remitente de los correos |

## Despliegue en Vercel

1. Importar el repositorio en Vercel: detecta Astro (`npm run build`, salida `dist/`). La carpeta `api/` se despliega como funciones.
2. Configurar las variables de entorno. En *Preview*, `PUBLIC_NOINDEX=true`; en *Production*, vacía o `false`.
3. Añadir el dominio `elboujaddaini.com` (y `www.` redirigido al dominio sin www).
4. Tras el primer despliegue, comprobar: un envío real del formulario, una redirección antigua (301), una URL retirada (410), `https://elboujaddaini.com/sitemap-index.xml` y las cabeceras de seguridad.
5. Dar de alta el sitemap en Google Search Console.

## Imagen para redes

`public/og/portada.jpg` se genera desde `scripts/og/portada.html`, que usa las mismas fuentes, colores y fotos que la web. Para regenerarla, abre esa plantilla en Chrome a 1200 × 630 y haz una captura; por ejemplo, con Chrome sin interfaz:

```bash
google-chrome --headless=new --allow-file-access-from-files --window-size=1200,630 --hide-scrollbars --screenshot=public/og/portada.png scripts/og/portada.html
```

(y conviértela a JPEG de calidad ~85).

## Comprobaciones automáticas

`scripts/postbuild.mjs` revisa el `dist/` después de cada build.

**Errores** (el build falla):

- HTML no válido o con fallos de accesibilidad (html-validate con los perfiles *recommended* y *a11y*).
- Title, description o H1 distintos de la arquitectura.
- Páginas sin un único H1, o indexables sin canonical correcto.
- JSON-LD ilegible, con `@id` repetidos o referencias rotas.
- Enlaces internos rotos o anclas sin destino.
- Scripts en línea.
- Animaciones ligadas al scroll escritas con el shorthand.
- Sitemap y páginas indexables que no coinciden.

**Avisos** (solo informan):

- Enlaces a páginas de la versión 1 aún sin construir (hoy, todas menos la portada).
- Fotos de banco en uso.
- Peso por encima del presupuesto: 60 KB gzip de HTML por página y 40 KB gzip de JS en total.

## Pendiente antes de publicar

- [ ] **Renovar el dominio `elboujaddaini.com`: caduca el 9 de enero de 2027.**
- [ ] **Retrato real de Mohamed El Boujaddaini** para «Quiénes somos» (hoy hay una foto de banco en su lugar; ver `IMAGE_SOURCES.md`).
- [ ] Sesión de fotos y sustitución del resto de fotos de banco (`IMAGE_SOURCES.md`).
- [ ] Construir las otras 20 páginas indexables de la versión 1 (servicios, proyectos, sobre nosotros, contacto y legales).
- [ ] Razón social y CIF (`legalName` y `taxId` en `src/data/site.ts`): salen en el pie y en el aviso legal.
- [ ] Textos legales: aviso legal, privacidad y cookies.
- [ ] Credenciales SMTP y contenedor de GTM (variables de entorno).
- [ ] Confirmar el horario: la ficha de Google dice «cierra a las 15:00» y la web usa de 7:30 a 15:30, lo propuesto en el estudio. Tienen que coincidir.
- [ ] Opiniones: las cinco reseñas con texto de la ficha de Google ya están en `opiniones` (`src/data/portada.ts`), copiadas tal cual con nombre e inicial. Confirmar con el cliente que quiere mostrarlas y añadir las nuevas que lleguen.
- [ ] Reclamar la ficha de Google y unificar las direcciones publicadas (estudio SEO).

## Fuentes y licencias

- Fraunces (Undercase Type) y DM Mono (Colophon Foundry): SIL Open Font License 1.1, desde los paquetes de Fontsource.
- Mapa de Menorca: límites municipales del IGN a través de [es-atlas](https://github.com/martgnz/es-atlas) (CC BY 4.0), suavizados.
- Iconos de marca (WhatsApp, Google, Instagram, Facebook): Simple Icons (CC0).
- Fotos: ver `IMAGE_SOURCES.md`.
