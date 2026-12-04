export type SiteLang = "es" | "en" | "fr";

export const DEFAULT_SITE_URL = "https://www.puntacanainvestmentsrd.com";

export function getSiteBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

/**
 * Builds a clean, absolute, HTTP-200 social preview image URL (1200x630)
 * compatible with WhatsApp, iMessage, Facebook, LinkedIn, and X/Twitter.
 * Fixes Sanity CDN query construction using URL.searchParams (never invalid ".jpg&w=...")
 * and requests crisp JPEG (fm=jpg, q=82) so WhatsApp/iMessage render thumbnails instantly.
 */
export function buildSocialOgImageUrl(rawUrl: string | null | undefined, baseUrl: string): {
  url: string;
  type: string;
} {
  const origin = (baseUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
  const fallback = `${origin}/images/og-home-luxury.webp`;
  const clean = String(rawUrl || "").trim();
  if (!clean) {
    return { url: fallback, type: "image/webp" };
  }

  try {
    const parsed = new URL(clean, `${origin}/`);
    if (parsed.hostname.includes("cdn.sanity.io") || parsed.hostname.includes("images.unsplash.com")) {
      parsed.searchParams.set("w", "1200");
      parsed.searchParams.set("h", "630");
      parsed.searchParams.set("fit", "crop");
      parsed.searchParams.set("fm", "jpg");
      parsed.searchParams.set("q", "82");
      return { url: parsed.toString(), type: "image/jpeg" };
    }
    const lowerPath = parsed.pathname.toLowerCase();
    const mime = lowerPath.endsWith(".png")
      ? "image/png"
      : lowerPath.endsWith(".webp")
      ? "image/webp"
      : "image/jpeg";
    return { url: parsed.toString(), type: mime };
  } catch {
    return { url: fallback, type: "image/webp" };
  }
}

/**
 * Valid IETF BCP-47 (ISO 639-1 + ISO 3166-1 Alpha-2) regional hreflang clusters.
 * Google Search officially supports mapping multiple regional variants to one
 * localized canonical URL, provided every language page declares the full
 * bidirectional set and matches sitemap.xml.
 */
export const FRANCOPHONE_HREFLANG_CODES = [
  "fr",
  "fr-CA", // Canada / Québec (Montréal, Québec, Laval, Gatineau)
  "fr-FR", // France (Paris, Lyon, Bordeaux, Côte d'Azur)
  "fr-MQ", // Martinique
  "fr-GP", // Guadeloupe
  "fr-BL", // Saint-Barthélemy
  "fr-MF", // Saint-Martin (collectivité française)
  "fr-GF", // Guyane française
  "fr-CH", // Suisse romande (Genève, Lausanne)
  "fr-BE", // Belgique (Bruxelles, Wallonie)
  "fr-MC", // Monaco
  "fr-LU", // Luxembourg
] as const;

export const ANGLOPHONE_HREFLANG_CODES = [
  "en",
  "en-US", // United States
  "en-CA", // Canada (English)
  "en-GB", // United Kingdom
  "en-IE", // Ireland
  "en-KY", // Cayman Islands
  "en-BS", // Bahamas
] as const;

export const HISPANOPHONE_HREFLANG_CODES = [
  "es",
  "es-DO", // República Dominicana
  "es-US", // Estados Unidos (Hispano)
  "es-ES", // España
  "es-PR", // Puerto Rico
  "es-MX", // México
  "es-CO", // Colombia
  "es-PA", // Panamá
] as const;

function normalizePath(path: string): string {
  const clean = (path || "").trim();
  if (!clean || clean === "/") return "";
  return clean.startsWith("/") ? clean : `/${clean}`;
}

/**
 * Builds a complete, bidirectional, Google-compliant hreflang map for both
 * Next.js `metadata.alternates.languages` and `sitemap.ts`.
 */
export function buildInternationalHreflang(
  baseUrl: string,
  pathOrByLang: string | { es: string; en: string; fr: string }
): Record<string, string> {
  const origin = (baseUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
  const esPath = normalizePath(typeof pathOrByLang === "string" ? pathOrByLang : pathOrByLang.es);
  const enPath = normalizePath(typeof pathOrByLang === "string" ? pathOrByLang : pathOrByLang.en);
  const frPath = normalizePath(typeof pathOrByLang === "string" ? pathOrByLang : pathOrByLang.fr);

  const esUrl = `${origin}/es${esPath}`;
  const enUrl = `${origin}/en${enPath}`;
  const frUrl = `${origin}/fr${frPath}`;

  const map: Record<string, string> = {
    "x-default": enUrl,
  };

  for (const code of HISPANOPHONE_HREFLANG_CODES) {
    map[code] = esUrl;
  }
  for (const code of ANGLOPHONE_HREFLANG_CODES) {
    map[code] = enUrl;
  }
  for (const code of FRANCOPHONE_HREFLANG_CODES) {
    map[code] = frUrl;
  }

  return map;
}

/**
 * Returns OpenGraph primary locale and regional alternateLocale array
 * for Facebook, Instagram, LinkedIn, WhatsApp, and Google Discover indexing.
 */
export function getOpenGraphLocales(lang: string): {
  locale: string;
  alternateLocale: string[];
} {
  if (lang === "fr") {
    return {
      locale: "fr_FR",
      alternateLocale: [
        "fr_CA",
        "fr_MQ",
        "fr_GP",
        "fr_BL",
        "fr_MF",
        "fr_GF",
        "fr_CH",
        "fr_BE",
        "fr_MC",
        "fr_LU",
        "en_US",
        "es_DO",
      ],
    };
  }
  if (lang === "es") {
    return {
      locale: "es_DO",
      alternateLocale: [
        "es_US",
        "es_ES",
        "es_PR",
        "es_MX",
        "es_CO",
        "es_PA",
        "en_US",
        "fr_CA",
        "fr_FR",
      ],
    };
  }
  return {
    locale: "en_US",
    alternateLocale: [
      "en_CA",
      "en_GB",
      "en_IE",
      "en_KY",
      "en_BS",
      "fr_CA",
      "fr_FR",
      "es_DO",
    ],
  };
}

/**
 * Case-insensitive deduplicator preserving natural keyword ordering and
 * keeping total keyword count cleanly within white-hat Google standards.
 */
export function deduplicateKeywords(items: Array<string | null | undefined>, maxItems = 45): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of items) {
    const clean = String(raw || "").replace(/\s+/g, " ").trim();
    if (!clean) continue;
    const key = clean
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= maxItems) break;
  }
  return result;
}

const CORE_SITE_KEYWORDS: Record<SiteLang, string[]> = {
  fr: [
    "Immobilier de luxe Punta Cana",
    "Punta Cana Investments",
    "Acheter une villa à Punta Cana",
    "Villas de luxe à vendre République dominicaine",
    "Immobilier Cap Cana",
    "Puntacana Resort & Club propriétés à vendre",
    "Agence immobilière francophone Punta Cana",
    "Courtier immobilier francophone République dominicaine",
    "Investir à Punta Cana depuis le Québec",
    "Immobilier Punta Cana Canada Québec",
    "Acheter villa République dominicaine Montréal Québec",
    "Investir immobilier Punta Cana depuis la France",
    "Acheter maison au soleil République dominicaine France",
    "Investir Punta Cana depuis la Martinique",
    "Immobilier Caraïbes Guadeloupe Punta Cana",
    "Villas de prestige Caraïbes Saint-Barthélemy",
    "Investissement immobilier Caraïbes Saint-Martin",
    "Immobilier de luxe Caraïbes Suisse Belgique Monaco",
    "Investir République dominicaine Luxembourg",
    "Loi CONFOTUR exonération fiscale République dominicaine",
    "Résidence secondaire de luxe Caraïbes",
    "Villa avec piscine privée et vue golf Punta Cana",
    "Villa vue lac Los Lagos Puntacana Resort",
    "Villa marina Cap Cana à vendre",
    "Appartements de luxe à vendre Cap Cana et Bávaro",
    "Propriétés front de mer Punta Cana",
    "Investissement locatif haut rendement Punta Cana",
    "Immobilier hors marché Off-Market République dominicaine",
    "Programmes neufs et sur plan Punta Cana",
    "Retraite au soleil Punta Cana pour francophones",
    "Passer l'hiver à Punta Cana immobilier",
    "Gestion locative et conseil juridique francophone Punta Cana",
    "Terrains et hôtels à vendre Miches République dominicaine",
    "Programme Fly and Buy voyage d'investissement Punta Cana",
  ],
  en: [
    "Punta Cana luxury real estate",
    "Punta Cana Investments",
    "Luxury villas for sale in Punta Cana",
    "Cap Cana real estate",
    "Puntacana Resort & Club homes for sale",
    "Dominican Republic luxury properties",
    "Buy property in Punta Cana from USA",
    "Canadian buyers Punta Cana real estate",
    "UK and European investors Dominican Republic real estate",
    "Oceanfront and beachfront villas Punta Cana",
    "Marina Cap Cana luxury villas for sale",
    "Los Lagos Puntacana Resort luxury estates",
    "Golf view mansions Punta Cana",
    "CONFOTUR tax-exempt properties Dominican Republic",
    "High ROI real estate investment Punta Cana",
    "Turnkey vacation rental properties Caribbean",
    "Pre-construction luxury condos Punta Cana",
    "Off-market estates and hotels Dominican Republic",
    "Bavaro and Cocotal Golf real estate",
    "Vista Cana and Miches investment opportunities",
    "Caribbean residency by real estate investment",
    "English speaking luxury real estate brokers Punta Cana",
    "Private gated communities Punta Cana",
    "Fly and Buy real estate investment tour Punta Cana",
    "Property management and legal due diligence Dominican Republic",
    "Beachfront hotel development land Miches",
  ],
  es: [
    "Bienes raíces de lujo Punta Cana",
    "Punta Cana Investments",
    "Inversiones inmobiliarias Punta Cana",
    "Villas de lujo en venta Punta Cana",
    "Propiedades exclusivas Cap Cana",
    "Villas en venta Puntacana Resort & Club",
    "Mansiones frente al lago Los Lagos Punta Cana",
    "Villas en la Marina de Cap Cana",
    "Inmobiliaria de lujo República Dominicana",
    "Comprar casa en Punta Cana siendo extranjero",
    "Invertir en Punta Cana desde Estados Unidos y Puerto Rico",
    "Invertir en bienes raíces República Dominicana desde España",
    "Inversión patrimonial Punta Cana México Colombia Panamá",
    "Propiedades con exención fiscal Ley CONFOTUR",
    "Villas con vista al golf y piscina privada Punta Cana",
    "Apartamentos de lujo en venta Bávaro y Cap Cana",
    "Propiedades frente al mar República Dominicana",
    "Proyectos en planos con alta plusvalía Punta Cana",
    "Propiedades rentables para alquiler vacacional Airbnb",
    "Cartera inmobiliaria Off-Market República Dominicana",
    "Hoteles y terrenos frente a la playa en Miches",
    "Programa Fly and Buy tour inmobiliario Punta Cana",
    "Asesoría legal inmobiliaria y debida diligencia RD",
    "Constructora y desarrollo de villas de lujo Punta Cana",
    "Comunidades cerradas exclusivas con seguridad 24/7 Punta Cana",
  ],
};

const SECTION_EXTRA_KEYWORDS: Record<
  "global" | "home" | "properties" | "investments" | "locations" | "services" | "fly-and-buy" | "blog" | "contact",
  Record<SiteLang, string[]>
> = {
  global: { es: [], en: [], fr: [] },
  home: {
    fr: [
      "Meilleure agence immobilière de luxe Punta Cana",
      "Achat immobilier sécurisé Caraïbes francophones",
      "Diversification patrimoniale Antilles République dominicaine",
      "Villas clés en main Puntacana Resort & Club",
      "Visite privée immobilière Punta Cana",
      "Éco-resort wellness et tourisme écologique Miches République dominicaine",
    ],
    en: [
      "Premier luxury real estate agency Punta Cana",
      "Private wealth real estate Caribbean",
      "Turnkey golf and marina estates Dominican Republic",
      "Bespoke luxury villa construction Punta Cana",
      "Eco-tourism and wellness eco-resort investment Miches Dominican Republic",
    ],
    es: [
      "Agencia inmobiliaria de lujo líder en Punta Cana",
      "Portafolio privado de mansiones y villas en el Caribe",
      "Asesoría patrimonial personalizada en República Dominicana",
      "Turismo ecológico y eco-resort wellness inversión en Miches",
    ],
  },
  properties: {
    fr: [
      "Catalogue propriétés de luxe à vendre Punta Cana",
      "Villas 4, 5 et 6 chambres à vendre Punta Cana",
      "Acheter villa vue golf Punta Cana Québec France",
      "Condos et penthouses de prestige Cap Cana Martinique Guadeloupe",
      "Villas à vendre Los Lagos Corales Marina Cap Cana",
      "Propriétés à louer longue durée et saisonnière Punta Cana",
    ],
    en: [
      "Luxury homes and villas portfolio Punta Cana",
      "5 and 6 bedroom mansions for sale Punta Cana",
      "Waterfront estates Cap Cana and Puntacana Resort",
      "Macao Beach and Downtown Punta Cana condos for sale",
    ],
    es: [
      "Catálogo de propiedades de lujo en venta Punta Cana",
      "Villas de 4, 5 y 6 habitaciones en venta Punta Cana",
      "Mansiones exclusivas en Puntacana Resort y Cap Cana",
      "Apartamentos y penthouses en venta Bávaro y Macao",
    ],
  },
  investments: {
    fr: [
      "Modèles d'investissement immobilier rentable Punta Cana",
      "Rendement locatif USD Caraïbes Québec France Martinique",
      "Investissement immobilier défiscalisé CONFOTUR République dominicaine",
      "Pré-construction et plus-value Cap Cana Miches",
      "Investissement tourisme écologique et éco-resort wellness Miches",
      "Condo-hôtel écologique haut rendement République dominicaine",
      "Diversifier son patrimoine hors Europe et Canada aux Caraïbes",
    ],
    en: [
      "High yield USD real estate investments Caribbean",
      "Punta Cana Airbnb and vacation villa ROI",
      "Pre-construction capital appreciation Cap Cana and Miches",
      "Eco-tourism and sustainable wellness resort investment Dominican Republic",
      "Luxury condo-hotel pool investment 6% to 12% ROI Caribbean",
      "Hotel and resort investment models Dominican Republic",
    ],
    es: [
      "Modelos de inversión inmobiliaria en dólares Punta Cana",
      "Alta rentabilidad y plusvalía en bienes raíces Caribe",
      "Inversión en turismo ecológico y eco-resorts de lujo Miches",
      "Inversión en condo-hoteles y pool hotelero República Dominicana",
      "Bienes raíces sostenibles y ecoturismo wellness Caribe",
      "Proyectos de preventa con beneficio fiscal CONFOTUR",
    ],
  },
  locations: {
    fr: [
      "Où investir à Punta Cana guide des quartiers",
      "Puntacana Resort & Club Los Lagos Arrecife Corales",
      "Cap Cana Marina Playa Juanillo Punta Espada",
      "Bávaro Los Corales Cocotal Golf White Sands Vista Cana Miches",
    ],
    en: [
      "Best luxury neighborhoods in Punta Cana",
      "Puntacana Resort & Club vs Cap Cana real estate",
      "Bavaro Cocotal Golf White Sands Vista Cana Miches",
    ],
    es: [
      "Mejores zonas exclusivas para invertir en Punta Cana",
      "Puntacana Resort & Club Los Lagos Corales Cap Cana",
      "Bávaro Cocotal Golf White Sands Vista Cana Miches",
    ],
  },
  services: {
    fr: [
      "Avocat immobilier francophone République dominicaine",
      "Gestion de patrimoine et conciergerie immobilière Punta Cana",
      "Architecture et construction de villas sur mesure Cap Cana",
      "Accompagnement juridique achat immobilier Québec France Antilles",
    ],
    en: [
      "Real estate attorneys and title due diligence Dominican Republic",
      "Luxury villa architecture and construction Punta Cana",
      "Full-service property management Cap Cana",
    ],
    es: [
      "Abogados inmobiliarios y títulos de propiedad República Dominicana",
      "Administración de propiedades y rentas de lujo Punta Cana",
      "Arquitectura e ingeniería civil para villas en Cap Cana",
    ],
  },
  "fly-and-buy": {
    fr: [
      "Voyage d'investissement immobilier Fly and Buy Punta Cana",
      "Vol direct Montréal Paris Martinique Guadeloupe vers Punta Cana",
      "Séjour découverte immobilier VIP République dominicaine",
      "Visite privée de villas de luxe Cap Cana et Puntacana Resort",
    ],
    en: [
      "Fly and Buy luxury real estate inspection trip Punta Cana",
      "VIP private villa tour Cap Cana Dominican Republic",
      "Direct flights from USA and Canada to Punta Cana PUJ",
    ],
    es: [
      "Tour inmobiliario VIP Fly and Buy Punta Cana",
      "Viaje de inversión con visitas privadas en Cap Cana y Puntacana Resort",
      "Reembolso de boleto aéreo al adquirir propiedad en Punta Cana",
    ],
  },
  blog: {
    fr: [
      "Guide d'achat immobilier Punta Cana pour Canadiens et Français",
      "Fiscalité et loi CONFOTUR investisseurs Martinique Guadeloupe Suisse",
      "Tendances marché immobilier de luxe Caraïbes 2026",
    ],
    en: [
      "Punta Cana real estate buying guide for foreign investors",
      "Dominican Republic CONFOTUR tax benefits and ROI analysis",
      "Caribbean luxury market trends 2026",
    ],
    es: [
      "Guía segura para invertir en Punta Cana sin riesgos",
      "Análisis de rentabilidad y Ley CONFOTUR República Dominicana",
      "Tendencias del mercado inmobiliario de lujo en el Caribe 2026",
    ],
  },
  contact: {
    fr: [
      "Contacter un conseiller immobilier francophone Punta Cana",
      "Conseil privé immobilier République dominicaine Québec France Martinique",
      "Prendre rendez-vous visite privée villa Cap Cana",
    ],
    en: [
      "Contact luxury real estate advisor Punta Cana",
      "Schedule private viewing Cap Cana villa",
      "Private advisory Dominican Republic real estate",
    ],
    es: [
      "Contactar asesor inmobiliario de lujo Punta Cana",
      "Agendar visita privada villa en Puntacana Resort y Cap Cana",
      "Asesoría privada de inversión inmobiliaria RD",
    ],
  },
};

export function buildSiteKeywords(
  lang: string,
  section: keyof typeof SECTION_EXTRA_KEYWORDS = "global",
  extra: string[] = []
): string[] {
  const l: SiteLang = lang === "fr" ? "fr" : lang === "es" ? "es" : "en";
  return deduplicateKeywords([
    ...SECTION_EXTRA_KEYWORDS[section][l],
    ...extra,
    ...CORE_SITE_KEYWORDS[l],
  ], 42);
}

export interface PropertyKeywordInput {
  title?: string;
  localizedTitle?: string;
  type?: string;
  status?: string;
  locationLabel?: string;
  beds?: number;
  price?: number;
  descriptionText?: string;
  hasNightly?: boolean;
  hasMonthly?: boolean;
}

/**
 * Generates clean, zero-invention, Google-compliant semantic keywords tailored
 * to a specific property's verified attributes + target international markets.
 */
export function buildPropertySemanticKeywords(
  prop: PropertyKeywordInput,
  lang: string,
  customKeywords: string[] = []
): string[] {
  const l: SiteLang = lang === "fr" ? "fr" : lang === "es" ? "es" : "en";
  const loc = (prop.locationLabel || "Punta Cana").trim();
  const title = (prop.localizedTitle || prop.title || "").trim();
  const pType = (prop.type || "villa").toLowerCase();
  const corpus = `${title} ${loc} ${prop.descriptionText || ""}`.toLowerCase();

  const hasGolf = /\bgolf\b|la cana|corales|punta espada|cocotal/.test(corpus);
  const hasLake = /\blago\b|\blake\b|\blac\b|los lagos/.test(corpus);
  const hasMarina = /\bmarina\b|yate|yacht/.test(corpus);
  const hasBeach = /playa|beach|plage|mar|ocean|front de mer|frente al mar/.test(corpus);
  const hasPool = /piscina|pool|piscine/.test(corpus);
  const hasConfotur = /confotur/.test(corpus);
  const isPuntacanaResort = /puntacana resort|punta cana resort|los lagos|arrecife|corales|tortuga/.test(corpus);
  const isCapCana = /cap cana/.test(corpus);
  const isMiches = /miches/.test(corpus);
  const isLuxuryTier = Number(prop.price || 0) >= 1_000_000;
  const beds = Number(prop.beds || 0);

  const dynamic: string[] = [];

  if (prop.status === "rent") {
    if (l === "fr") {
      dynamic.push(
        title,
        `Location ${pType === "villa" ? "villa de luxe" : "appartement"} ${loc}`,
        `Louer ${pType === "villa" ? "une villa" : "un appartement"} à Punta Cana`,
        `Location de prestige ${loc} République dominicaine`,
        ...(prop.hasNightly ? [`Location saisonnière ${loc}`, `Location vacances de luxe Punta Cana`] : []),
        ...(prop.hasMonthly ? [`Location mensuelle ${loc}`, `Location longue durée Punta Cana Québec France`] : []),
        `Séjour hivernal Punta Cana depuis le Québec`,
        `Location villa vacances Caraïbes France Martinique Guadeloupe`
      );
    } else if (l === "en") {
      dynamic.push(
        title,
        `${pType} for rent in ${loc}`,
        `Luxury ${pType} rental Punta Cana`,
        ...(prop.hasNightly ? [`Nightly luxury rental ${loc}`, `Vacation rental Punta Cana`] : []),
        ...(prop.hasMonthly ? [`Monthly rental ${loc}`, `Long term executive rental Punta Cana`] : []),
        `Dominican Republic luxury rentals`
      );
    } else {
      dynamic.push(
        title,
        `${pType === "villa" ? "Villa de lujo" : "Apartamento"} en alquiler en ${loc}`,
        `Renta de propiedades en ${loc} Punta Cana`,
        ...(prop.hasNightly ? [`Renta vacacional por noche ${loc}`, `Alquiler vacacional Punta Cana`] : []),
        ...(prop.hasMonthly ? [`Alquiler mensual ${loc}`, `Renta a largo plazo Punta Cana`] : [])
      );
    }
  } else if (l === "fr") {
    const frType =
      pType === "villa"
        ? isLuxuryTier
          ? "villa de luxe"
          : "villa"
        : pType === "land"
        ? "terrain"
        : pType === "commercial"
        ? "local commercial"
        : pType === "condohotel"
        ? "condo-hôtel"
        : "appartement";
    dynamic.push(
      title,
      `Acheter ${frType} à ${loc}`,
      `${frType.charAt(0).toUpperCase() + frType.slice(1)} à vendre ${loc} Punta Cana`,
      `Immobilier de luxe ${loc} République dominicaine`,
      ...(beds > 0 && pType !== "land" && pType !== "commercial"
        ? [`Villa ${beds} chambres à vendre Punta Cana`, `Propriété ${beds} chambres ${loc}`]
        : []),
      ...(isLuxuryTier ? [`Manoir de luxe à vendre Punta Cana`, `Propriété d'exception ${loc}`] : []),
      ...(isPuntacanaResort ? [`Villa à vendre Puntacana Resort & Club`, `Immobilier Puntacana Resort & Club`] : []),
      ...(isCapCana ? [`Villa de luxe à vendre Cap Cana`, `Immobilier de prestige Cap Cana`] : []),
      ...(hasLake ? [`Villa vue lac à vendre Punta Cana`, `Villa Los Lagos Puntacana Resort`] : []),
      ...(hasGolf ? [`Villa vue golf à vendre Punta Cana`, `Propriété sur terrain de golf République dominicaine`] : []),
      ...(hasMarina ? [`Villa vue marina Cap Cana à vendre`, `Propriété avec quai privé Cap Cana`] : []),
      ...(hasBeach ? [`Propriété proche plage Punta Cana`, `Villa bord de mer République dominicaine`] : []),
      ...(hasPool ? [`Villa avec piscine privée à vendre ${loc}`] : []),
      ...(hasConfotur ? [`Propriété loi CONFOTUR exonération fiscale Punta Cana`] : []),
      ...(isMiches ? [`Investir à Miches République dominicaine`, `Terrain et hôtel à vendre Miches`] : []),
      ...(pType === "land" ? [`Terrain développement hôtelier ${loc}`, `Terrain à bâtir Punta Cana`] : []),
      ...(pType === "condohotel" ? [`Condo-hôtel haut rendement Punta Cana`, `Investissement hôtelier République dominicaine`] : []),
      // High-relevance Francophone regional demand queries (Canada/Québec, France, French Caribbean, Europe)
      "Acheter villa Punta Cana depuis le Québec",
      "Immobilier Punta Cana investisseurs Canada Québec",
      "Acheter villa de luxe Punta Cana depuis la France",
      "Investir immobilier Punta Cana Martinique Guadeloupe",
      "Immobilier de luxe Caraïbes Saint-Barthélemy Saint-Martin",
      "Investissement immobilier Caraïbes Suisse Belgique Monaco",
      "Agence immobilière francophone Punta Cana",
      "Punta Cana Investments"
    );
  } else if (l === "en") {
    const enType =
      pType === "villa"
        ? isLuxuryTier
          ? "luxury villa"
          : "villa"
        : pType === "land"
        ? "development land"
        : pType === "commercial"
        ? "commercial property"
        : pType === "condohotel"
        ? "condo hotel"
        : "luxury condo";
    dynamic.push(
      title,
      `${enType} for sale in ${loc}`,
      `Buy ${enType} in Punta Cana Dominican Republic`,
      `Luxury real estate ${loc}`,
      ...(beds > 0 && pType !== "land" && pType !== "commercial"
        ? [`${beds} bedroom ${pType} for sale Punta Cana`, `${beds} bed home ${loc}`]
        : []),
      ...(isLuxuryTier ? [`Luxury mansion for sale Punta Cana`, `High-net-worth estate ${loc}`] : []),
      ...(isPuntacanaResort ? [`Puntacana Resort & Club villa for sale`, `Puntacana Resort real estate`] : []),
      ...(isCapCana ? [`Cap Cana luxury villa for sale`, `Cap Cana real estate`] : []),
      ...(hasLake ? [`Lakefront villa for sale Punta Cana`, `Los Lagos Puntacana Resort estate`] : []),
      ...(hasGolf ? [`Golf view villa for sale Punta Cana`, `Golf course estate Dominican Republic`] : []),
      ...(hasMarina ? [`Marina Cap Cana waterfront villa for sale`, `Yacht slip luxury villa Caribbean`] : []),
      ...(hasBeach ? [`Beachfront luxury property Punta Cana`, `Caribbean oceanfront real estate`] : []),
      ...(hasPool ? [`Villa with private pool for sale ${loc}`] : []),
      ...(hasConfotur ? [`CONFOTUR tax-free property Punta Cana`] : []),
      ...(isMiches ? [`Invest in Miches Dominican Republic`, `Miches hotel development land`] : []),
      "Buy property in Punta Cana from USA and Canada",
      "Dominican Republic luxury real estate investment",
      "Punta Cana Investments"
    );
  } else {
    const esType =
      pType === "villa"
        ? isLuxuryTier
          ? "villa de lujo"
          : "villa"
        : pType === "land"
        ? "terreno"
        : pType === "commercial"
        ? "local comercial"
        : pType === "condohotel"
        ? "condo-hotel"
        : "apartamento de lujo";
    dynamic.push(
      title,
      `${esType.charAt(0).toUpperCase() + esType.slice(1)} en venta en ${loc}`,
      `Comprar ${esType} en Punta Cana República Dominicana`,
      `Bienes raíces de lujo en ${loc}`,
      ...(beds > 0 && pType !== "land" && pType !== "commercial"
        ? [`Villa de ${beds} habitaciones en venta Punta Cana`, `Propiedad ${beds} habitaciones ${loc}`]
        : []),
      ...(isLuxuryTier ? [`Mansión de lujo en venta Punta Cana`, `Residencia exclusiva en ${loc}`] : []),
      ...(isPuntacanaResort ? [`Villa en venta Puntacana Resort & Club`, `Propiedades en Puntacana Resort`] : []),
      ...(isCapCana ? [`Villa de lujo en venta Cap Cana`, `Bienes raíces exclusivos Cap Cana`] : []),
      ...(hasLake ? [`Villa frente al lago en venta Punta Cana`, `Mansión en Los Lagos Puntacana Resort`] : []),
      ...(hasGolf ? [`Villa con vista al golf en Punta Cana`, `Casa en campo de golf República Dominicana`] : []),
      ...(hasMarina ? [`Villa en la Marina de Cap Cana`, `Residencia frente a la marina Punta Cana`] : []),
      ...(hasBeach ? [`Propiedad cerca de la playa Punta Cana`, `Villa frente al mar República Dominicana`] : []),
      ...(hasPool ? [`Villa con piscina privada en ${loc}`] : []),
      ...(hasConfotur ? [`Propiedad con Ley CONFOTUR Punta Cana`] : []),
      ...(isMiches ? [`Inversiones en Miches`, `Terreno hotelero en venta Miches`] : []),
      "Inversión inmobiliaria de lujo Punta Cana",
      "Invertir en Punta Cana desde Estados Unidos España y Latinoamérica",
      "Punta Cana Investments"
    );
  }

  return deduplicateKeywords([...customKeywords, ...dynamic], 38);
}

/**
 * Structured Schema.org areaServed list signaling both destination expertise
 * (Punta Cana / Cap Cana / DR) and international investor markets served
 * (Québec / Canada, France, wealthy French Caribbean islands, Francophone Europe, USA, UK, Spain, LatAm).
 */
export const INTERNATIONAL_AREA_SERVED = [
  { "@type": "Place", name: "Punta Cana, Dominican Republic" },
  { "@type": "Place", name: "Cap Cana, Dominican Republic" },
  { "@type": "Place", name: "Puntacana Resort & Club, Dominican Republic" },
  { "@type": "Place", name: "Bávaro, Dominican Republic" },
  { "@type": "Place", name: "Miches, Dominican Republic" },
  { "@type": "Country", name: "Dominican Republic" },
  { "@type": "AdministrativeArea", name: "Québec, Canada" },
  { "@type": "Country", name: "Canada" },
  { "@type": "Country", name: "France" },
  { "@type": "AdministrativeArea", name: "Martinique" },
  { "@type": "AdministrativeArea", name: "Guadeloupe" },
  { "@type": "AdministrativeArea", name: "Saint-Barthélemy" },
  { "@type": "AdministrativeArea", name: "Saint-Martin" },
  { "@type": "AdministrativeArea", name: "Guyane française" },
  { "@type": "Country", name: "Switzerland" },
  { "@type": "Country", name: "Belgium" },
  { "@type": "Country", name: "Monaco" },
  { "@type": "Country", name: "Luxembourg" },
  { "@type": "Country", name: "United States" },
  { "@type": "Country", name: "United Kingdom" },
  { "@type": "Country", name: "Spain" },
  { "@type": "AdministrativeArea", name: "Puerto Rico" },
  { "@type": "Country", name: "Mexico" },
  { "@type": "Country", name: "Colombia" },
  { "@type": "Country", name: "Panama" },
];

export const OFFICIAL_SOCIAL_SAME_AS = [
  "https://www.instagram.com/puntacanainvestmentsrd/",
  "https://www.facebook.com/puntacanainvestmentsrd",
  "https://www.linkedin.com/in/ulises-ubiera-b442b685",
];

/**
 * Curated, Google-compliant (white-hat, zero-spam, deduplicated) semantic keyword
 * clusters for Miches Eco-Resort 2027 spanning ecological tourism, luxury wellness
 * hospitality, biophilic eco-villas, condo-hotel pool returns, and international
 * real estate investment across ES / EN / FR.
 */
export function buildMichesEcoResortKeywords(lang: string): string[] {
  const l: SiteLang = lang === "fr" ? "fr" : lang === "en" ? "en" : "es";
  const byLang: Record<SiteLang, string[]> = {
    es: [
      "Turismo ecológico República Dominicana",
      "Ecoturismo de lujo en el Caribe",
      "Inversión en turismo ecológico Miches",
      "Miches Eco-Resort 2027",
      "Invertir en Miches República Dominicana",
      "Inversión inmobiliaria sostenible Caribe",
      "Eco-resort wellness de lujo República Dominicana",
      "Turismo sostenible y bienestar Caribe",
      "Turismo wellness y ecoturismo Miches",
      "Pool condo-hotel y resort residencial Miches",
      "Rentabilidad 6% a 12% anual pool hotelero RD",
      "Eco-villas en venta Miches República Dominicana",
      "Villas ecológicas A-Frame con piscina privada",
      "Villas de 1 2 y 3 habitaciones en Miches",
      "Suites hoteleras tipo apartamento en venta Miches",
      "Inversión inmobiliaria desde US$150,000 República Dominicana",
      "Proyectos en preventa 2027 Miches Punta Cana",
      "Plan de pagos 10 40 50 bienes raíces República Dominicana",
      "Ingresos pasivos en dólares inversión hotelera Caribe",
      "Bienes raíces ecológicos de alta plusvalía Miches",
      "Hotelería de lujo concepto wellness y eco-resort",
      "Arquitectura biofílica tropical República Dominicana",
      "Huertos orgánicos farm-to-table eco-resort Caribe",
      "Retiro de bienestar spa y yoga en la naturaleza RD",
      "Propiedades cerca de Playa Esmeralda y Río Mójica Miches",
      "Destino emergente de lujo Miches República Dominicana",
      "Lista de espera VIP preventa Lista Cero Miches",
      "Inversión patrimonial en dólares para extranjeros RD",
      "Comprar eco-villa en República Dominicana desde Estados Unidos",
      "Invertir en bienes raíces Caribe desde España México Colombia Panamá",
      "Invertir en Miches desde Puerto Rico y Latinoamérica",
      "Socio de capital desarrollo eco-turístico República Dominicana",
      "Turismo regenerativo e inversión verde Caribe",
      "Hoteles boutique ecológicos inversión República Dominicana",
      "Segunda vivienda ecológica rentable en el Caribe",
      "Punta Cana Investments",
      "PCI Construction Group",
    ],
    en: [
      "Eco-tourism Dominican Republic",
      "Luxury ecotourism investment Caribbean",
      "Miches Eco-Resort 2027",
      "Miches Dominican Republic real estate investment",
      "Sustainable real estate investment Caribbean",
      "Wellness eco-resort Dominican Republic",
      "Sustainable and regenerative tourism investment Caribbean",
      "Luxury wellness tourism Dominican Republic",
      "Condo-hotel pool system Miches",
      "6% to 12% annual ROI condo-hotel Dominican Republic",
      "Eco-villas for sale Miches Dominican Republic",
      "A-Frame luxury eco-villas with private pool Caribbean",
      "1 2 and 3 bedroom ecological villas Dominican Republic",
      "Boutique hotel suites for sale Miches",
      "Caribbean real estate investment from US$150,000",
      "Pre-construction 2027 real estate Miches Punta Cana",
      "10 40 50 payment plan Dominican Republic real estate",
      "Passive USD income luxury hotel investment Caribbean",
      "High capital appreciation real estate Miches",
      "Luxury hotel brand Wellness & Eco-Resort concept",
      "Biophilic tropical architecture Dominican Republic",
      "Farm-to-table organic gardens eco-resort Caribbean",
      "Forest spa and wellness retreat real estate DR",
      "Playa Esmeralda and Mojica River Miches investment",
      "Emerging luxury eco-destination Miches Dominican Republic",
      "VIP waitlist Phase Zero pre-launch Miches",
      "Buy eco-villa Dominican Republic from USA and Canada",
      "UK and European investors sustainable Caribbean real estate",
      "Turnkey managed vacation villa Dominican Republic",
      "Green hospitality real estate investment Caribbean",
      "Boutique eco-hotel investment opportunities DR",
      "Second home with hotel rental income Caribbean",
      "Capital partner eco-resort development Dominican Republic",
      "Punta Cana Investments",
      "PCI Construction Group",
    ],
    fr: [
      "Tourisme écologique République dominicaine",
      "Écotourisme de luxe aux Caraïbes",
      "Investissement tourisme écologique Miches",
      "Miches Eco-Resort 2027",
      "Investir à Miches République dominicaine",
      "Investissement immobilier durable Caraïbes",
      "Éco-resort wellness de luxe République dominicaine",
      "Tourisme durable et bien-être Caraïbes",
      "Condo-hôtel pool hôtelier Miches",
      "Rendement 6% à 12% annuel condo-hôtel République dominicaine",
      "Éco-villas à vendre Miches République dominicaine",
      "Villas écologiques A-Frame piscine privée Caraïbes",
      "Villas 1 2 et 3 chambres à vendre Miches",
      "Suites boutique-hôtel type appartement Miches",
      "Investir immobilier Caraïbes dès 150 000 $US",
      "Pré-lancement immobilier 2027 Miches Punta Cana",
      "Plan de paiement 10 40 50 immobilier République dominicaine",
      "Revenus passifs en USD investissement hôtelier Caraïbes",
      "Forte plus-value immobilière Miches République dominicaine",
      "Chaîne hôtelière de luxe concept Wellness & Éco-Resort",
      "Architecture biophilique tropicale République dominicaine",
      "Vergers biologiques farm-to-table éco-resort Caraïbes",
      "Retraite wellness yoga et spa en forêt République dominicaine",
      "Playa Esmeralda et Rivière Mójica Miches",
      "Destination éco-luxe émergente Miches Caraïbes",
      "Liste d'attente VIP prévente Liste Zéro Miches",
      "Investir à Miches depuis le Québec Canada",
      "Acheter éco-villa République dominicaine depuis la France",
      "Investissement immobilier Caraïbes Martinique Guadeloupe",
      "Immobilier éco-luxe Saint-Barthélemy Saint-Martin Suisse Belgique Monaco",
      "Hôtel boutique écologique clé en main Caraïbes",
      "Résidence secondaire rentable en USD République dominicaine",
      "Partenaire en capital développement éco-touristique Caraïbes",
      "Punta Cana Investments",
      "PCI Construction Group",
    ],
  };
  return deduplicateKeywords(byLang[l], 40);
}
