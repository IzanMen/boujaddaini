/**
 * Servicios de la portada, del menú y del pie, agrupados como en el menú de la
 * arquitectura. El nombre de cada servicio es también el texto del enlace, así
 * que nombra lo mismo que la keyword principal de su página.
 *
 * Las imágenes marcadas como «banco» son provisionales hasta la sesión de
 * fotos (ver IMAGE_SOURCES.md); las de «obras» son trabajos reales.
 */
import type { ImageMetadata } from 'astro';
import loft from '@/assets/images/obras/salon-reformado-altillo-blanco-escalera-loft.webp';
import bano from '@/assets/images/banco/bano-azulejo-blanco-luz.jpg';
import ducha from '@/assets/images/banco/ducha-plato-mampara.jpg';
import cocina from '@/assets/images/banco/cocina-blanca-reformada.jpg';
import obraNueva from '@/assets/images/banco/vivienda-unifamiliar-en-construccion.jpg';
import casasAntiguas from '@/assets/images/banco/calle-ciutadella-persianas.jpg';
import paredSeca from '@/assets/images/obras/muro-curvo-entrada-piedra-seca-menorca.webp';
import cubierta from '@/assets/images/banco/chimenea-encalada-teja.jpg';
import enlucido from '@/assets/images/banco/enlucido-pared-llana.jpg';
import fachada from '@/assets/images/obras/pintura-pared-exterior-menorca-preparacion-revestimiento.webp';
import piscina from '@/assets/images/banco/piscina-arco-encalado.jpg';
import albanil from '@/assets/images/banco/albanil-colocando-bloques.jpg';
import pintura from '@/assets/images/obras/preparacion-pared-seca-exterior-menorca-vivienda.webp';
import luz from '@/assets/images/obras/techo-vigas-blancas-pintura-interior-menorca.webp';
import mantenimiento from '@/assets/images/banco/puerta-verde-muro-blanco.jpg';

export interface Servicio {
  path: string;
  name: string;
  summary: string;
  image: ImageMetadata;
}

export interface GrupoServicios {
  label: string;
  items: Servicio[];
}

export const gruposServicios: GrupoServicios[] = [
  {
    label: 'Reformas',
    items: [
      { path: '/reformas-integrales-menorca/', name: 'Reformas integrales', summary: 'Casas, pisos, chalets y locales, con todos los oficios coordinados.', image: loft },
      { path: '/reformas-banos-menorca/', name: 'Reformas de baños', summary: 'Fontanería, alicatado, sanitarios y acabados.', image: bano },
      { path: '/reformas-banos-menorca/cambio-banera-plato-ducha/', name: 'Cambio de bañera por plato de ducha', summary: 'Una ducha más cómoda y segura sin reformar el baño entero.', image: ducha },
      { path: '/reformas-cocinas-menorca/', name: 'Reformas de cocinas', summary: 'Distribución, instalaciones y acabados.', image: cocina },
    ],
  },
  {
    label: 'Construcción',
    items: [
      { path: '/construccion-viviendas-menorca/', name: 'Construcción de viviendas y obra nueva', summary: 'Casas unifamiliares según el proyecto de tu arquitecto.', image: obraNueva },
    ],
  },
  {
    label: 'Casas antiguas y piedra',
    items: [
      { path: '/rehabilitacion-casas-antiguas-menorca/', name: 'Rehabilitación de casas antiguas', summary: 'Casas de payés, entre medianeras y llocs, con materiales compatibles.', image: casasAntiguas },
      { path: '/pared-seca-menorca/', name: 'Pared seca y forros de piedra', summary: 'Muros nuevos, paredes caídas y forros de piedra natural.', image: paredSeca },
    ],
  },
  {
    label: 'Humedades, impermeabilización y aislamiento',
    items: [
      { path: '/impermeabilizaciones-menorca/', name: 'Impermeabilizaciones', summary: 'Terrazas, cubiertas planas, muros y sótanos.', image: cubierta },
      { path: '/humedades-menorca/', name: 'Humedades', summary: 'Capilaridad, filtraciones y condensación: primero buscamos el origen.', image: enlucido },
      { path: '/aislamiento-sate-menorca/', name: 'Aislamiento térmico SATE', summary: 'Aislamiento de fachadas por el exterior, con EPS o XPS.', image: fachada },
    ],
  },
  {
    label: 'Piscinas',
    items: [
      { path: '/reparacion-piscinas-menorca/', name: 'Reparación de piscinas', summary: 'Fugas, grietas, revestimientos y piscinas antiguas.', image: piscina },
    ],
  },
  {
    label: 'Oficios y mantenimiento',
    items: [
      { path: '/albaniles-menorca/', name: 'Albañiles', summary: 'Obras, reparaciones, tabiques y alicatados.', image: albanil },
      { path: '/pintores-menorca/', name: 'Pintores', summary: 'Pintura interior y exterior, fachadas incluidas.', image: pintura },
      { path: '/electricistas-menorca/', name: 'Electricistas', summary: 'Instalaciones eléctricas en reformas y obra nueva.', image: luz },
      { path: '/fontaneros-menorca/', name: 'Fontaneros', summary: 'Fugas, reparaciones e instalaciones de fontanería.', image: bano },
      { path: '/mantenimiento-viviendas-menorca/', name: 'Mantenimiento de casas y villas', summary: 'Reparaciones, jardín y revisiones de temporada, también si vives fuera.', image: mantenimiento },
    ],
  },
];

export const servicios = gruposServicios.flatMap((g) => g.items);
