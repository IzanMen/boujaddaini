# Origen de las imágenes

La web usa dos tipos de fotos:

- **Fotos de la empresa** (`src/assets/images/obras/`): obras reales de Obras El Boujaddaini, facilitadas por el cliente.
- **Fotos de banco** (`src/assets/images/banco/`): provisionales. Están para que la portada se pueda validar con calidad final mientras se hace la sesión de fotos profesional. **Antes de publicar, cada una se sustituye por una foto propia equivalente** (la columna «Sustituir por» dice cuál).

Todas las fotos de banco son de [Unsplash](https://unsplash.com) y tienen la [licencia de Unsplash](https://unsplash.com/license): uso comercial gratuito, sin atribución obligatoria. El registro completo (archivo, id, página de origen y peso) está en `src/assets/images/banco-registro.json`. El postbuild cuenta cuántas siguen en uso y avisa si alguna no debe llegar a producción.

## ⚠️ Bloqueante antes de publicar

| Archivo | Dónde | Por qué |
| --- | --- | --- |
| `banco/jefe-de-obra-vivienda-reformada.jpg` | «Quiénes somos» | Ocupa el lugar del **retrato de Mohamed El Boujaddaini**. Está junto al texto «La dirige Mohamed El Boujaddaini»: con una foto de banco, el visitante pensaría que es él. Su retrato real tiene que estar antes de publicar. El texto alternativo no dice que sea él. |

## Fotos de banco en uso

| Archivo | Unsplash | Dónde se ve | Sustituir por |
| --- | --- | --- | --- |
| `muro-encalado-sombra-plantas.jpg` | [PpgC5lXV1Lc](https://unsplash.com/photos/PpgC5lXV1Lc) | Fondo de la cabecera de la portada | Pared encalada con sombra de vegetación, a pleno sol (puede ser de una obra terminada) |
| `binibeca-atardecer.jpg` | [IzDfseLP2w4](https://unsplash.com/photos/IzDfseLP2w4) | Fondo del pie de página | Paisaje de Menorca al atardecer (puede quedarse si se prefiere: no representa a la empresa) |
| `olivar-pared-seca.jpg` | [0v8gJItPE1c](https://unsplash.com/photos/0v8gJItPE1c) | Oficios (pared seca) y menú | Pared seca levantada por el equipo |
| `sillares-mares.jpg` | [VYe4w9I0B8o](https://unsplash.com/photos/VYe4w9I0B8o) | Oficios (marés) | Muro de marés restaurado por el equipo |
| `calle-ciutadella-persianas.jpg` | [9Au8l0OMdg4](https://unsplash.com/photos/9Au8l0OMdg4) | Oficios (casas antiguas) | Casa antigua rehabilitada por el equipo |
| `revision-planos-obra.jpg` | [9gCRnfwSkwo](https://unsplash.com/photos/9gCRnfwSkwo) | «Cómo trabajamos» | Mohamed o el equipo revisando planos en una obra real |
| `jefe-de-obra-vivienda-reformada.jpg` | [ZHRt6KThVOw](https://unsplash.com/photos/ZHRt6KThVOw) | «Quiénes somos» | **Retrato de Mohamed El Boujaddaini** (ver arriba) |
| `casa-binibeca-balcon-madera.jpg` | [5oMjQbkmv7c](https://unsplash.com/photos/5oMjQbkmv7c) | Menú: tarjeta «Quiénes somos» | Fachada de una casa reformada por la empresa |

Las fotos asignadas a cada servicio en `src/data/servicios.ts` ya no se ven en la portada (la lista de servicios no enseña fotos); se reservan para las páginas de cada servicio.

Asignadas a servicios pero sin uso en la portada: `bano-azulejo-blanco-luz.jpg`, `ducha-plato-mampara.jpg`, `cocina-blanca-reformada.jpg`, `vivienda-unifamiliar-en-construccion.jpg`, `piscina-arco-encalado.jpg`, `albanil-colocando-bloques.jpg`, `enlucido-pared-llana.jpg`, `puerta-verde-muro-blanco.jpg`, `chimenea-encalada-teja.jpg`.

Descargadas pero sin uso (no se incluyen en la web): `muro-blanco-sombra-arbol.jpg`, `cala-menorca-atardecer.jpg`, `persianas-verdes-fachada.jpg`, `paisaje-paredes-secas-bn.jpg`, `hierbas-costa-atardecer.jpg`, `muro-piedra-seca-textura.jpg`.

## Fotos de la empresa en uso

| Archivo | Dónde se ve |
| --- | --- |
| `fachada-piedra-natural-tradicional-menorca.webp` | Tarjeta «Obra real» de la cabecera, proyectos, imagen para redes |
| `salon-altillo-madera-antes-reforma-loft.webp` · `salon-reformado-altillo-blanco-escalera-loft.webp` | Antes y después del loft de Maó (proyectos) |
| `forro-piedra-natural-pared-exterior-menorca.webp` | «Durante» del forro de piedra (proyectos; el «terminado» es la foto de la fachada de arriba) |
| `muro-curvo-entrada-piedra-seca-menorca.webp` | Pared seca curva (proyectos y servicios) |
| `altillo-luminoso-vigas-blancas-ventanas-loft.webp` | Menú: tarjeta «Proyectos» |
| `empresa-elboujaddaini-Editada.png` | «Quiénes somos»: la nave y las furgonetas |

El retrato que mandó el cliente (`WhatsApp-Image-2026-10-06-at-17.27.13.jpeg`) no se usa: la calidad no está a la altura del resto. Se sustituirá por el retrato de la sesión profesional.

## Cómo sustituir una foto

1. Guarda la foto nueva en `src/assets/images/obras/` con un nombre descriptivo en minúsculas y con guiones (el nombre acaba en la URL de la imagen y ayuda en Google Imágenes).
2. Cambia el `import` en el componente o en el archivo de datos que la usa (columna «Dónde se ve»; la búsqueda del nombre de archivo en `src/` lo localiza).
3. Revisa su texto alternativo: tiene que describir lo que se ve en la foto nueva.
4. Si era la última foto de banco de un sitio, quítala de `banco-registro.json` y de esta tabla.

Astro genera solo las versiones AVIF y WebP en todos los tamaños: basta con subir la foto original (mínimo 2400 px de ancho para las de fondo y 1600 px para el resto).
