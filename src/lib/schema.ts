/**
 * Datos estructurados (JSON-LD) tal como los define el estudio SEO: una sola
 * entidad con @id estables, para que Google entienda que la empresa, sus
 * servicios, su fundador y la web son lo mismo en todas las páginas.
 *
 * Lo que la empresa no ha confirmado (razón social, CIF) no se publica.
 * Sin AggregateRating: Google no muestra estrellas de reseñas propias.
 */
import { site } from '@/data/site';
import { servicios } from '@/data/servicios';
import { municipios } from '@/data/portada';
import { livePath } from './arquitectura';

const ORIGIN = site.url.replace(/\/$/, '');
export const ids = {
  empresa: `${ORIGIN}/#empresa`,
  web: `${ORIGIN}/#web`,
  fundador: `${ORIGIN}/sobre-nosotros/#mohamed`,
  pagina: (path: string) => `${ORIGIN}${path}#pagina`,
  servicio: (path: string) => `${ORIGIN}${path}#servicio`,
  migas: (path: string) => `${ORIGIN}${path}#migas`,
};
export const abs = (path: string) => new URL(path, site.url).href;

const DIAS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function empresa({ logo, images }: { logo: string; images: string[] }) {
  return {
    '@type': 'GeneralContractor',
    '@id': ids.empresa,
    name: site.name,
    alternateName: [...site.alternateNames],
    ...(site.legalName ? { legalName: site.legalName } : {}),
    ...(site.taxId ? { taxID: site.taxId } : {}),
    url: site.url,
    logo: { '@type': 'ImageObject', url: logo, width: 512, height: 512 },
    image: images,
    description:
      'Empresa de construcción y reformas en Menorca: reformas integrales, obra nueva, rehabilitación de casas antiguas, pared seca, marés, impermeabilización, humedades y piscinas.',
    telephone: site.phone.e164,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      postalCode: site.address.postalCode,
      addressRegion: site.address.region,
      addressCountry: site.address.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lon },
    hasMap: site.map,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: site.hours.days.map((d) => DIAS[d]),
        opens: site.hours.opens,
        closes: site.hours.closes,
      },
    ],
    areaServed: [
      { '@type': 'AdministrativeArea', name: 'Menorca' },
      ...municipios.map((name) => ({ '@type': 'City', name: name === 'Ciutadella' ? 'Ciutadella de Menorca' : name })),
    ],
    knowsLanguage: site.languages.map((l) => l.code),
    founder: { '@id': ids.fundador },
    foundingDate: site.foundingDate,
    sameAs: [site.social.google, site.social.facebook, site.social.instagram],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Servicios de construcción y reformas en Menorca',
      itemListElement: servicios
        .filter((s) => livePath(s.path))
        .map((s) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', '@id': ids.servicio(s.path), name: s.name, url: abs(s.path) },
        })),
    },
  };
}

export function fundador() {
  return {
    '@type': 'Person',
    '@id': ids.fundador,
    name: site.founder.name,
    jobTitle: site.founder.jobTitle,
    worksFor: { '@id': ids.empresa },
  };
}

export function web(lang: string) {
  return {
    '@type': 'WebSite',
    '@id': ids.web,
    url: site.url,
    name: site.name,
    inLanguage: lang,
    publisher: { '@id': ids.empresa },
  };
}

export function pagina({ path, title, description, lang, image, about }: {
  path: string; title: string; description: string; lang: string; image?: string; about?: string;
}) {
  return {
    '@type': 'WebPage',
    '@id': ids.pagina(path),
    url: abs(path),
    name: title,
    description,
    inLanguage: lang,
    isPartOf: { '@id': ids.web },
    about: { '@id': about ?? ids.empresa },
    ...(image ? { primaryImageOfPage: { '@type': 'ImageObject', url: image } } : {}),
  };
}

export function graph(...nodes: object[]) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}
