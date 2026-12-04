import type { Property } from "@/data/properties";
import { deduplicateKeywords, type SiteLang } from "@/lib/seoInternational";

export interface LocalizedText {
  es: string;
  en: string;
  fr: string;
}

export interface LocationSubzone {
  slug: string;
  parentSlug: string;
  /** Optional secondary parent slugs where buyers also look for this subzone (e.g. Brisas or Downtown under both Punta Cana & Bávaro) */
  alsoUnderParents?: string[];
  group: LocalizedText;
  label: LocalizedText;
  /** Keywords/phrases matched against normalized property text (title + locationLabel + slug + location) */
  matchers: string[];
  /** Optional negative phrases that exclude false positives (e.g. "coral village" for Puntacana Resort's Corales) */
  excludeMatchers?: string[];
  /** Optional parent location_key values that directly imply this subzone (e.g. "whitesands" -> white-sands) */
  matchLocationKeys?: string[];
  /** Whether to include this subzone as an indexable SEO page in sitemap.xml */
  indexInSitemap: boolean;
  lat: number;
  lng: number;
  editorial: LocalizedText;
  extraKeywords?: Record<SiteLang, string[]>;
}

export interface DestinationMeta {
  slug: string;
  label: LocalizedText;
  lat: number;
  lng: number;
  heroImg: string;
  editorial: LocalizedText;
  /** Additional property.location values that belong to this destination when viewing the whole parent */
  includedLocationKeys?: string[];
  /** Text keywords that also belong to this parent destination if property.location differs */
  textFallbackMatchers?: string[];
  extraKeywords?: Record<SiteLang, string[]>;
}

function norm(input: unknown): string {
  return String(input || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const DESTINATION_REGISTRY: DestinationMeta[] = [
  {
    slug: "puntacana",
    label: { es: "Punta Cana", en: "Punta Cana", fr: "Punta Cana" },
    lat: 18.5601,
    lng: -68.3725,
    heroImg: "/images/locations/punta_cana.jpg",
    includedLocationKeys: ["puntacana", "uveroalto"],
    editorial: {
      es: "Explora propiedades exclusivas en Punta Cana, incluyendo las comunidades privadas de Puntacana Resort & Club (Corales, Los Lagos, Arrecife, Tortuga Bay, Hacienda, Los Manglares, La Cana y Playa Serena), Puntacana Village, Downtown, Brisas de Punta Cana y Uvero Alto.",
      en: "Explore exclusive real estate in Punta Cana, including the private gated communities of Puntacana Resort & Club (Corales, Los Lagos, Arrecife, Tortuga Bay, Hacienda, Los Manglares, La Cana, and Playa Serena), Puntacana Village, Downtown, Brisas de Punta Cana, and Uvero Alto.",
      fr: "Découvrez nos propriétés exclusives à Punta Cana, incluant les communautés privées de Puntacana Resort & Club (Corales, Los Lagos, Arrecife, Tortuga Bay, Hacienda, Los Manglares, La Cana et Playa Serena), Puntacana Village, Downtown, Brisas de Punta Cana et Uvero Alto.",
    },
    extraKeywords: {
      es: ["Puntacana Resort & Club", "Corales Punta Cana", "Los Lagos Punta Cana", "Tortuga Bay villas", "Puntacana Village", "Arrecife Punta Cana", "Hacienda Punta Cana", "Los Manglares Punta Cana"],
      en: ["Puntacana Resort & Club real estate", "Corales estates Punta Cana", "Los Lagos Punta Cana villas", "Tortuga Bay real estate", "Puntacana Village homes", "Arrecife Punta Cana", "Hacienda Punta Cana"],
      fr: ["Immobilier Puntacana Resort & Club", "Villas Corales Punta Cana", "Los Lagos Punta Cana", "Tortuga Bay villas", "Puntacana Village immobilier", "Arrecife Punta Cana", "Hacienda Punta Cana"],
    },
  },
  {
    slug: "capcana",
    label: { es: "Cap Cana", en: "Cap Cana", fr: "Cap Cana" },
    lat: 18.4586,
    lng: -68.4045,
    heroImg: "/images/locations/cap_cana.webp",
    includedLocationKeys: ["capcana"],
    editorial: {
      es: "Propiedades de ultra-lujo en la Ciudad Destino Cap Cana: Marina Cap Cana, Caletón, Sotogrande, Punta Espada, Las Iguanas, Playa Juanillo, Ciudad Las Canas, Green Village, Farallón y Los Establos.",
      en: "Ultra-luxury estates, villas, and condos inside Cap Cana: Marina Cap Cana, Caletón, Sotogrande, Punta Espada, Las Iguanas, Juanillo Beach, Ciudad Las Canas, Green Village, Farallón, and Los Establos.",
      fr: "Propriétés d'ultra-luxe dans la cité-destination Cap Cana : Marina Cap Cana, Caletón, Sotogrande, Punta Espada, Las Iguanas, Plage Juanillo, Ciudad Las Canas, Green Village, Farallón et Los Establos.",
    },
    extraKeywords: {
      es: ["Marina Cap Cana", "Caletón Cap Cana", "Sotogrande Cap Cana", "Ciudad Las Canas", "Punta Espada Golf", "Las Iguanas Cap Cana", "Playa Juanillo", "Green Village Cap Cana"],
      en: ["Marina Cap Cana villas", "Caleton Cap Cana real estate", "Sotogrande Cap Cana", "Ciudad Las Canas", "Punta Espada Golf villas", "Las Iguanas Cap Cana", "Juanillo Beach condos"],
      fr: ["Marina Cap Cana villas", "Caletón Cap Cana", "Sotogrande Cap Cana", "Ciudad Las Canas", "Golf Punta Espada", "Las Iguanas Cap Cana", "Plage Juanillo Cap Cana"],
    },
  },
  {
    slug: "bavaro",
    label: { es: "Bávaro", en: "Bavaro", fr: "Bávaro" },
    lat: 18.6820,
    lng: -68.4510,
    heroImg: "/images/locations/bavaro.jpg",
    includedLocationKeys: ["bavaro", "whitesands", "vistacana"],
    editorial: {
      es: "Descubre villas, apartamentos de alta rentabilidad y solares en Bávaro: White Sands, Vista Cana, El Cortecito, Los Corales, Cocotal Golf & Country Club, Cana Bay, Arena Gorda, Pueblo Bávaro, Verón y Residencial Bávaro Punta Cana.",
      en: "Discover high-ROI condos, private villas, and land across Bavaro: White Sands, Vista Cana, El Cortecito, Los Corales, Cocotal Golf & Country Club, Cana Bay, Arena Gorda, Pueblo Bavaro, Veron, and Residencial Bavaro Punta Cana.",
      fr: "Découvrez nos villas, appartements à haut rendement et terrains à Bávaro : White Sands, Vista Cana, El Cortecito, Los Corales, Cocotal Golf & Country Club, Cana Bay, Arena Gorda, Pueblo Bávaro, Verón et Residencial Bávaro Punta Cana.",
    },
    extraKeywords: {
      es: ["White Sands Bávaro", "Vista Cana Bávaro", "El Cortecito Bávaro", "Los Corales Bávaro", "Cocotal Golf", "Pueblo Bávaro", "Verón Punta Cana", "Residencial Bávaro Punta Cana", "Cana Bay"],
      en: ["White Sands Bavaro real estate", "Vista Cana homes", "El Cortecito condos", "Los Corales Bavaro", "Cocotal Golf Country Club", "Pueblo Bavaro", "Veron Punta Cana", "Cana Bay condos"],
      fr: ["White Sands Bávaro", "Vista Cana immobilier", "El Cortecito Bávaro", "Los Corales Bávaro", "Cocotal Golf", "Pueblo Bávaro", "Verón Punta Cana", "Cana Bay"],
    },
  },
  {
    slug: "vistacana",
    label: { es: "Vista Cana", en: "Vista Cana", fr: "Vista Cana" },
    lat: 18.6130,
    lng: -68.4230,
    heroImg: "/images/locations/vista_cana.jpg",
    includedLocationKeys: ["vistacana"],
    editorial: {
      es: "Comunidad inteligente con playa artificial de agua salada, campo de golf iluminado, lago de pesca deportiva, senderos ecológicos, colegios bilingües y exclusivos residenciales como Paseo del Sendero y Kerry Residences.",
      en: "Smart gated community featuring an artificial saltwater beach, illuminated 9-hole golf course, freshwater lake, eco-trails, international schools, and premier projects such as Paseo del Sendero and Kerry Residences.",
      fr: "Communauté intelligente avec plage artificielle d'eau salée, parcours de golf illuminé, lac, sentiers écologiques et résidences prisées telles que Paseo del Sendero et Kerry Residences.",
    },
  },
  {
    slug: "whitesands",
    label: { es: "White Sands Bávaro", en: "White Sands Bavaro", fr: "White Sands Bávaro" },
    lat: 18.7050,
    lng: -68.4470,
    heroImg: "/images/locations/white_sands.png",
    includedLocationKeys: ["whitesands"],
    editorial: {
      es: "Comunidad cerrada con acceso privado a la playa Arena Gorda y golf en Bávaro, hogar de proyectos de alta demanda vacacional como Perla del Mar y Ocean Village.",
      en: "Gated beachfront-access golf community in Bavaro featuring high-yield vacation villas and penthouses including Perla del Mar and Ocean Village.",
      fr: "Communauté sécurisée avec accès plage privée à Arena Gorda et golf à Bávaro, abritant des résidences très prisées comme Perla del Mar et Ocean Village.",
    },
  },
  {
    slug: "miches",
    label: { es: "Miches", en: "Miches", fr: "Miches" },
    lat: 18.9836,
    lng: -69.0476,
    heroImg: "/images/locations/miches.jpeg",
    includedLocationKeys: ["miches"],
    editorial: {
      es: "El polo emergente de turismo ecológico y hotelería de ultra-lujo del Caribe: terrenos frente al mar en Playa Esmeralda y Playa Limón, Costa Esmeralda y nuestro desarrollo Miches Eco-Resort junto al Río Mójica.",
      en: "The Caribbean's premier emerging luxury eco-tourism hub: beachfront hotel development land in Playa Esmeralda and Playa Limón, Costa Esmeralda, and our flagship Miches Eco-Resort along the Mojica River.",
      fr: "Le nouveau pôle d'écotourisme et d'hôtellerie de luxe des Caraïbes : terrains front de mer à Playa Esmeralda et Playa Limón, Costa Esmeralda et notre projet Miches Eco-Resort sur la rivière Mójica.",
    },
    extraKeywords: {
      es: ["Playa Esmeralda Miches", "Playa Limón Miches", "Costa Esmeralda Miches", "Miches Eco-Resort", "Terrenos hoteleros Miches", "Turismo ecológico Miches"],
      en: ["Playa Esmeralda Miches real estate", "Playa Limon Miches land", "Costa Esmeralda Dominican Republic", "Miches Eco-Resort", "Miches hotel land for sale"],
      fr: ["Playa Esmeralda Miches", "Playa Limón Miches", "Costa Esmeralda République dominicaine", "Miches Eco-Resort", "Terrains hôteliers Miches"],
    },
  },
  {
    slug: "uveroalto",
    label: { es: "Uvero Alto", en: "Uvero Alto", fr: "Uvero Alto" },
    lat: 18.8020,
    lng: -68.5870,
    heroImg: "/images/locations/punta_cana.jpg",
    includedLocationKeys: ["uveroalto"],
    textFallbackMatchers: ["uvero alto"],
    editorial: {
      es: "Corredor hotelero boutique de baja densidad al norte de Punta Cana, reconocido por sus playas vírgenes de arena dorada y terrenos de gran escala para resorts de lujo.",
      en: "Low-density luxury resort corridor north of Punta Cana, celebrated for golden beachfront parcels and flagship five-star hospitality developments.",
      fr: "Corridor hôtelier de luxe à faible densité au nord de Punta Cana, reconnu pour ses plages vierges et terrains dédiés aux resorts 5 étoiles.",
    },
  },
  {
    slug: "casacampo",
    label: { es: "Casa de Campo", en: "Casa de Campo", fr: "Casa de Campo" },
    lat: 18.4150,
    lng: -68.9100,
    heroImg: "/images/locations/casa_de_campo.jpg",
    includedLocationKeys: ["casacampo"],
    editorial: {
      es: "El resort residencial de ultra-lujo más emblemático del Caribe en La Romana: La Marina, Punta Minitas, Teeth of the Dog, Altos de Chavón, Los Altos y Barranca.",
      en: "The Caribbean's most iconic ultra-luxury gated estate resort in La Romana: The Marina, Punta Minitas, Teeth of the Dog, Altos de Chavón, Los Altos, and Barranca.",
      fr: "Le resort résidentiel d'ultra-luxe le plus emblématique des Caraïbes à La Romana : La Marina, Punta Minitas, Teeth of the Dog, Altos de Chavón et Los Altos.",
    },
  },
  {
    slug: "laromana",
    label: { es: "La Romana", en: "La Romana", fr: "La Romana" },
    lat: 18.4273,
    lng: -68.9728,
    heroImg: "/images/locations/la_romana.jpeg",
    includedLocationKeys: ["laromana", "casacampo"],
    editorial: {
      es: "Inversiones residenciales y turísticas en La Romana: Casa de Campo, La Estancia Golf Resort, Buena Vista y Caleta.",
      en: "Luxury resort and residential real estate across La Romana: Casa de Campo, La Estancia Golf Resort, Buena Vista, and Caleta.",
      fr: "Investissements résidentiels et touristiques à La Romana : Casa de Campo, La Estancia Golf Resort, Buena Vista et Caleta.",
    },
  },
  {
    slug: "bayahibe",
    label: { es: "Bayahibe", en: "Bayahibe", fr: "Bayahibe" },
    lat: 18.3712,
    lng: -68.8400,
    heroImg: "/images/locations/bayahibe.png",
    includedLocationKeys: ["bayahibe"],
    editorial: {
      es: "Aguas turquesas del Mar Caribe con alta demanda europea y canadiense: Dominicus Americanus, Pueblo de Bayahíbe, Playa Bayahíbe y Tracadero.",
      en: "Turquoise Caribbean Seafront beloved by European and Canadian buyers: Dominicus Americanus, Bayahibe Village, Bayahibe Beach, and Tracadero.",
      fr: "Eaux turquoise de la mer des Caraïbes très prisées des investisseurs francophones : Dominicus Americanus, Village de Bayahibe, Plage Bayahibe et Tracadero.",
    },
  },
  {
    slug: "juandolio",
    label: { es: "Juan Dolio", en: "Juan Dolio", fr: "Juan Dolio" },
    lat: 18.4258,
    lng: -69.4239,
    heroImg: "/images/locations/juan_dolio.jpg",
    includedLocationKeys: ["juandolio"],
    editorial: {
      es: "Destino costero a 45 minutos de Santo Domingo: torres frente al mar en el Boulevard de Juan Dolio, Metro Country Club y Guavaberry Golf & Country Club.",
      en: "Beachfront destination 45 minutes from Santo Domingo: oceanfront towers on Juan Dolio Boulevard, Metro Country Club, and Guavaberry Golf & Country Club.",
      fr: "Destination balnéaire à 45 minutes de Saint-Domingue : tours front de mer, Metro Country Club et Guavaberry Golf & Country Club.",
    },
  },
  {
    slug: "lasterrenas",
    label: { es: "Las Terrenas", en: "Las Terrenas", fr: "Las Terrenas" },
    lat: 19.3110,
    lng: -69.5428,
    heroImg: "/images/locations/las_terrenas.jpg",
    includedLocationKeys: ["lasterrenas"],
    editorial: {
      es: "Encanto cosmopolita y playas vírgenes en la península de Samaná: Playa Bonita, Playa Cosón, Playa Las Ballenas, Playa Popy y El Portillo.",
      en: "Cosmopolitan beachfront living on the Samaná Peninsula: Playa Bonita, Playa Cosón, Playa Las Ballenas, Playa Popy, and El Portillo.",
      fr: "Art de vivre cosmopolite et plages paradisiaques à Samaná : Playa Bonita, Playa Cosón, Playa Las Ballenas, Playa Popy et El Portillo.",
    },
  },
  {
    slug: "samana",
    label: { es: "Samaná", en: "Samana", fr: "Samaná" },
    lat: 19.2056,
    lng: -69.3369,
    heroImg: "/images/locations/samana.jpg",
    includedLocationKeys: ["samana", "lasterrenas"],
    editorial: {
      es: "Península ecoturística de montañas verdes y bahías vírgenes: Las Terrenas, Las Galeras, Santa Bárbara de Samaná y El Limón.",
      en: "Eco-luxury peninsula of lush mountains and untouched bays: Las Terrenas, Las Galeras, Santa Bárbara de Samaná, and El Limón.",
      fr: "Péninsule éco-luxe de montagnes verdoyantes et baies préservées : Las Terrenas, Las Galeras, Santa Bárbara de Samaná et El Limón.",
    },
  },
  {
    slug: "santodomingo",
    label: { es: "Santo Domingo", en: "Santo Domingo", fr: "Santo Domingo" },
    lat: 18.4861,
    lng: -69.9312,
    heroImg: "/images/locations/Santo_domingo.jpeg",
    includedLocationKeys: ["santodomingo"],
    editorial: {
      es: "Torres ejecutivas y residencias de alto perfil en el Polígono Central: Piantini, Naco, Evaristo Morales, Avenida Anacaona, Serrallés y Ciudad Colonial.",
      en: "Executive high-rises and prime urban residences in the Dominican capital: Piantini, Naco, Evaristo Morales, Avenida Anacaona, Serrallés, and Colonial City.",
      fr: "Tours de prestige et résidences urbaines dans la capitale dominicaine : Piantini, Naco, Evaristo Morales, Avenue Anacaona, Serrallés et Zone Coloniale.",
    },
  },
  {
    slug: "puertoplata",
    label: { es: "Puerto Plata", en: "Puerto Plata", fr: "Puerto Plata" },
    lat: 19.7934,
    lng: -70.6884,
    heroImg: "/images/locations/puerto_plata.jpg",
    includedLocationKeys: ["puertoplata"],
    editorial: {
      es: "Costa Norte de la República Dominicana: Sosúa, Cabarete, Playa Dorada, Sea Horse Ranch y Cofresí.",
      en: "Dominican Republic North Coast real estate: Sosúa, Cabarete, Playa Dorada, Sea Horse Ranch, and Cofresí.",
      fr: "Côte Nord de la République dominicaine : Sosúa, Cabarete, Playa Dorada, Sea Horse Ranch et Cofresí.",
    },
  },
  {
    slug: "santiago",
    label: { es: "Santiago", en: "Santiago", fr: "Santiago" },
    lat: 19.4517,
    lng: -70.6970,
    heroImg: "/images/locations/santiago.jpg",
    includedLocationKeys: ["santiago"],
    editorial: {
      es: "Capital económica del Cibao: Los Cerros de Gurabo, La Esmeralda, La Trinitaria, Jardines Metropolitanos y Villa Olga.",
      en: "Economic capital of the Cibao region: Los Cerros de Gurabo, La Esmeralda, La Trinitaria, Jardines Metropolitanos, and Villa Olga.",
      fr: "Capitale économique du Cibao : Los Cerros de Gurabo, La Esmeralda, La Trinitaria, Jardines Metropolitanos et Villa Olga.",
    },
  },
  {
    slug: "higuey",
    label: { es: "Higüey", en: "Higuey", fr: "Higüey" },
    lat: 18.6150,
    lng: -68.7079,
    heroImg: "/images/locations/higuey.jpg",
    includedLocationKeys: ["higuey"],
    editorial: {
      es: "Oportunidades comerciales, residenciales y terrenos de expansión en la provincia La Altagracia: Centro de Higüey, La Otra Banda y el corredor Higüey–Bávaro.",
      en: "Commercial, residential, and expansion land opportunities across La Altagracia province: Higüey Center, La Otra Banda, and the Higüey–Bavaro corridor.",
      fr: "Opportunités résidentielles, commerciales et foncières dans la province de La Altagracia : Centre d'Higüey, La Otra Banda et l'axe Higüey–Bávaro.",
    },
  },
  {
    slug: "elseibo",
    label: { es: "El Seibo", en: "El Seibo", fr: "El Seibo" },
    lat: 18.7656,
    lng: -69.0389,
    heroImg: "/images/locations/el_seibo.jpg",
    includedLocationKeys: ["elseibo", "miches"],
    editorial: {
      es: "Tierras de ecoturismo, fincas y expansión turística de la provincia El Seibo: eje Miches / Costa Norte, Santa Cruz de El Seibo y Pedro Sánchez.",
      en: "Eco-tourism land, estates, and expansion corridors across El Seibo province: Miches North Coast, Santa Cruz de El Seibo, and Pedro Sánchez.",
      fr: "Terrains d'écotourisme et d'expansion dans la province d'El Seibo : côte de Miches, Santa Cruz de El Seibo et Pedro Sánchez.",
    },
  },
];

export const LOCATION_SUBZONES: LocationSubzone[] = [
  // ======================== PUNTA CANA — PUNTACANA RESORT & CLUB ========================
  {
    slug: "puntacana-resort",
    parentSlug: "puntacana",
    group: { es: "Puntacana Resort & Club", en: "Puntacana Resort & Club", fr: "Puntacana Resort & Club" },
    label: { es: "Puntacana Resort & Club (Todo)", en: "Puntacana Resort & Club (All)", fr: "Puntacana Resort & Club (Tout)" },
    matchers: [
      "puntacana resort",
      "punta cana resort",
      "corales",
      "los lagos",
      "tortuga bay",
      "arrecife",
      "hacienda del mar",
      "los manglares",
      "la cana",
      "playa serena",
      "villa jaguey",
      "villa canoa",
    ],
    excludeMatchers: ["coral village", "el cortecito", "los corales bavaro"],
    indexInSitemap: true,
    lat: 18.5260,
    lng: -68.3680,
    editorial: {
      es: "El enclave residencial privado de ultra-lujo pionero en el Caribe (15,000 acres): campos de golf Corales (PGA Tour) y La Cana, Playa Blanca, Reserva Ecológica Ojos Indígenas y comunidades privadas como Corales, Los Lagos, Arrecife, Tortuga Bay, Hacienda y Los Manglares.",
      en: "The Caribbean's premier 15,000-acre private ultra-luxury resort community featuring Corales (PGA Tour) and La Cana golf courses, Playa Blanca, Indigenous Eyes Ecological Reserve, and gated estates including Corales, Los Lagos, Arrecife, Tortuga Bay, Hacienda, and Los Manglares.",
      fr: "Le domaine résidentiel privé d'ultra-luxe pionnier des Caraïbes (6 000 hectares) : golfs Corales (PGA Tour) et La Cana, Playa Blanca, Réserve Écologique Ojos Indígenas et quartiers fermés tels que Corales, Los Lagos, Arrecife, Tortuga Bay, Hacienda et Los Manglares.",
    },
    extraKeywords: {
      es: ["Puntacana Resort & Club villas en venta", "Propiedades en Puntacana Resort", "Corales Los Lagos Arrecife Tortuga Bay Hacienda Manglares"],
      en: ["Puntacana Resort & Club homes for sale", "Puntacana Resort luxury estates", "Corales Los Lagos Arrecife Tortuga Bay Hacienda"],
      fr: ["Villas à vendre Puntacana Resort & Club", "Immobilier Puntacana Resort", "Corales Los Lagos Tortuga Bay Arrecife Hacienda"],
    },
  },
  {
    slug: "corales",
    parentSlug: "puntacana",
    group: { es: "Puntacana Resort & Club", en: "Puntacana Resort & Club", fr: "Puntacana Resort & Club" },
    label: { es: "Corales", en: "Corales", fr: "Corales" },
    matchers: ["corales"],
    excludeMatchers: ["coral village", "el cortecito", "bavaro"],
    indexInSitemap: true,
    lat: 18.5450,
    lng: -68.3550,
    editorial: {
      es: "La comunidad más exclusiva y privada de Puntacana Resort & Club, sede del torneo PGA Tour Corales Championship. Mansiones frente al mar Caribe, campos de golf diseñados por Tom Fazio y vistas panorámicas a lagos privados.",
      en: "The most prestigious private enclave inside Puntacana Resort & Club, home to the PGA Tour Corales Championship. Oceanfront mansions, Tom Fazio golf fairways, and serene private lakefront estates.",
      fr: "L'enclave privée la plus prestigieuse de Puntacana Resort & Club, hôte du PGA Tour Corales Championship. Manoirs face à la mer des Caraïbes, golf Tom Fazio et vues panoramiques sur les lacs.",
    },
    extraKeywords: {
      es: ["Villas en Corales Punta Cana", "Mansiones Corales Puntacana Resort", "Corales Golf Club bienes raíces"],
      en: ["Corales Punta Cana villas for sale", "Corales estates Puntacana Resort & Club", "PGA Tour Corales luxury mansions"],
      fr: ["Villas Corales Puntacana Resort", "Manoirs de luxe Corales Punta Cana", "Acheter villa Corales République dominicaine"],
    },
  },
  {
    slug: "los-lagos",
    parentSlug: "puntacana",
    group: { es: "Puntacana Resort & Club", en: "Puntacana Resort & Club", fr: "Puntacana Resort & Club" },
    label: { es: "Los Lagos", en: "Los Lagos", fr: "Los Lagos" },
    matchers: ["los lagos", "frente al lago", "villa canoa"],
    indexInSitemap: true,
    lat: 18.5320,
    lng: -68.3660,
    editorial: {
      es: "Exclusiva comunidad residencial de villas contemporáneas rodeadas de lagos cristalinos, jardines tropicales y privacidad absoluta dentro de Puntacana Resort & Club, a minutos de Playa Blanca y La Cana Golf Club.",
      en: "Serene gated residential community of luxury villas overlooking tranquil freshwater lakes and lush fairways inside Puntacana Resort & Club, minutes from Playa Blanca and La Cana Golf Club.",
      fr: "Communauté résidentielle paisible de villas contemporaines bordées de lacs cristallins au cœur de Puntacana Resort & Club, à quelques minutes de Playa Blanca et du golf La Cana.",
    },
    extraKeywords: {
      es: ["Villas en Los Lagos Punta Cana", "Los Lagos Puntacana Resort & Club", "Mansiones frente al lago Punta Cana"],
      en: ["Los Lagos Punta Cana villas for sale", "Lakefront estates Puntacana Resort", "Gran Villa Canoa Los Lagos"],
      fr: ["Villas Los Lagos Puntacana Resort", "Villa vue lac Punta Cana", "Immobilier Los Lagos République dominicaine"],
    },
  },
  {
    slug: "arrecife",
    parentSlug: "puntacana",
    group: { es: "Puntacana Resort & Club", en: "Puntacana Resort & Club", fr: "Puntacana Resort & Club" },
    label: { es: "Arrecife", en: "Arrecife", fr: "Arrecife" },
    matchers: ["arrecife"],
    indexInSitemap: true,
    lat: 18.5220,
    lng: -68.3640,
    editorial: {
      es: "Elegante vecindario residencial junto al campo de golf La Cana y a pasos de la playa y Six Senses Spa dentro de Puntacana Resort & Club.",
      en: "Polished gated neighborhood bordering La Cana Golf Course with direct access to beach clubs and Six Senses Spa inside Puntacana Resort & Club.",
      fr: "Quartier résidentiel élégant en bordure du golf La Cana, à quelques pas des clubs de plage et du Six Senses Spa au sein de Puntacana Resort & Club.",
    },
  },
  {
    slug: "tortuga-bay",
    parentSlug: "puntacana",
    group: { es: "Puntacana Resort & Club", en: "Puntacana Resort & Club", fr: "Puntacana Resort & Club" },
    label: { es: "Tortuga / Tortuga Bay", en: "Tortuga / Tortuga Bay", fr: "Tortuga / Tortuga Bay" },
    matchers: ["tortuga bay", "tortuga"],
    indexInSitemap: true,
    lat: 18.5160,
    lng: -68.3670,
    editorial: {
      es: "Icónica comunidad familiar de villas con amplios solares tropicales junto al galardonado hotel boutique Tortuga Bay diseñado por Oscar de la Renta.",
      en: "Iconic family-oriented luxury golf and garden villa enclave next to the award-winning Tortuga Bay boutique hotel designed by Oscar de la Renta.",
      fr: "Communauté résidentielle emblématique de villas familiales aux vastes jardins tropicaux, voisine du célèbre boutique-hôtel Tortuga Bay signé Oscar de la Renta.",
    },
  },
  {
    slug: "hacienda",
    parentSlug: "puntacana",
    group: { es: "Puntacana Resort & Club", en: "Puntacana Resort & Club", fr: "Puntacana Resort & Club" },
    label: { es: "Hacienda", en: "Hacienda", fr: "Hacienda" },
    matchers: ["hacienda"],
    excludeMatchers: ["hacienda del mar"],
    indexInSitemap: true,
    lat: 18.5380,
    lng: -68.3740,
    editorial: {
      es: "Amplios lotes residenciales y villas de diseño contemporáneo frente al campo de golf interior La Cana, reconocidos por su tranquilidad, vegetación y alto potencial de valorización.",
      en: "Expansive golf-course lots and modern villas along La Cana's lush inland fairways, prized for privacy, generous lot sizes, and strong appreciation.",
      fr: "Vastes terrains et villas contemporaines le long du golf La Cana, recherchés pour leur intimité, leur verdure et leur fort potentiel de valorisation.",
    },
  },
  {
    slug: "hacienda-del-mar",
    parentSlug: "puntacana",
    group: { es: "Puntacana Resort & Club", en: "Puntacana Resort & Club", fr: "Puntacana Resort & Club" },
    label: { es: "Hacienda del Mar", en: "Hacienda del Mar", fr: "Hacienda del Mar" },
    matchers: ["hacienda del mar"],
    indexInSitemap: false,
    lat: 18.5360,
    lng: -68.3700,
    editorial: {
      es: "Exclusivo sector residencial de villas y condominios dentro de Hacienda en Puntacana Resort & Club.",
      en: "Exclusive residential enclave of luxury villas and condos within Hacienda at Puntacana Resort & Club.",
      fr: "Secteur résidentiel exclusif de villas et résidences au sein de Hacienda à Puntacana Resort & Club.",
    },
  },
  {
    slug: "los-manglares",
    parentSlug: "puntacana",
    group: { es: "Puntacana Resort & Club", en: "Puntacana Resort & Club", fr: "Puntacana Resort & Club" },
    label: { es: "Los Manglares", en: "Los Manglares", fr: "Los Manglares" },
    matchers: ["manglares", "los manglares"],
    indexInSitemap: true,
    lat: 18.5190,
    lng: -68.3720,
    editorial: {
      es: "Enclave privado y natural rodeado de flora nativa y senderos ecológicos cerca de la Reserva Ojos Indígenas dentro de Puntacana Resort & Club.",
      en: "Secluded nature-immersed gated enclave bordered by native flora and ecological trails near Indigenous Eyes Reserve inside Puntacana Resort & Club.",
      fr: "Enclave privée immergée dans la nature à proximité de la réserve écologique Ojos Indígenas au sein de Puntacana Resort & Club.",
    },
  },
  {
    slug: "la-cana",
    parentSlug: "puntacana",
    group: { es: "Puntacana Resort & Club", en: "Puntacana Resort & Club", fr: "Puntacana Resort & Club" },
    label: { es: "La Cana Golf & Beach Club", en: "La Cana Golf & Beach Club", fr: "La Cana Golf & Beach Club" },
    matchers: ["la cana"],
    indexInSitemap: false,
    lat: 18.5280,
    lng: -68.3610,
    editorial: {
      es: "Entorno privilegiado alrededor del legendario campo de golf de 27 hoyos La Cana diseñado por P.B. Dye y su casa club frente al mar.",
      en: "Prime beachfront and golf enclave surrounding the 27-hole P.B. Dye La Cana Golf & Beach Club.",
      fr: "Environnement privilégié autour du parcours 27 trous La Cana signé P.B. Dye et de son club de plage.",
    },
  },
  {
    slug: "playa-serena",
    parentSlug: "puntacana",
    group: { es: "Puntacana Resort & Club", en: "Puntacana Resort & Club", fr: "Puntacana Resort & Club" },
    label: { es: "Playa Serena", en: "Playa Serena", fr: "Playa Serena" },
    matchers: ["playa serena"],
    indexInSitemap: false,
    lat: 18.5120,
    lng: -68.3710,
    editorial: {
      es: "Exclusiva franja de arena blanca y residencias de ultra-lujo frente al mar en Puntacana Resort & Club.",
      en: "Tranquil white-sand beachfront strip featuring ultra-luxury oceanfront residences inside Puntacana Resort & Club.",
      fr: "Plage de sable blanc exclusive et résidences d'ultra-luxe face à l'océan à Puntacana Resort & Club.",
    },
  },
  {
    slug: "marina-puntacana",
    parentSlug: "puntacana",
    group: { es: "Puntacana Resort & Club", en: "Puntacana Resort & Club", fr: "Puntacana Resort & Club" },
    label: { es: "La Marina (Puntacana Resort)", en: "The Marina (Puntacana Resort)", fr: "La Marina (Puntacana Resort)" },
    matchers: ["marina puntacana", "la marina puntacana"],
    excludeMatchers: ["cap cana"],
    indexInSitemap: false,
    lat: 18.5080,
    lng: -68.3760,
    editorial: {
      es: "Zona náutica y gastronómica privada de Puntacana Resort & Club con muelles deportivos y residencias exclusivas.",
      en: "Private yachting and waterfront dining enclave inside Puntacana Resort & Club.",
      fr: "Zone nautique et gastronomique privée de Puntacana Resort & Club.",
    },
  },

  // ======================== PUNTA CANA — COMUNIDADES & PROYECTOS ========================
  {
    slug: "puntacana-village",
    parentSlug: "puntacana",
    group: { es: "Comunidades y Proyectos de Punta Cana", en: "Punta Cana Communities & Projects", fr: "Communautés et Projets à Punta Cana" },
    label: { es: "Puntacana Village", en: "Puntacana Village", fr: "Puntacana Village" },
    matchers: ["puntacana village", "punta cana village"],
    indexInSitemap: true,
    lat: 18.5620,
    lng: -68.3740,
    editorial: {
      es: "Comunidad residencial y comercial vibrante frente al Aeropuerto Internacional de Punta Cana (PUJ), con colegio internacional, restaurantes, supermercados, clínicas y villas/apartamentos modernos.",
      en: "Vibrant master-planned residential and commercial hub across from Punta Cana International Airport (PUJ), with international school, dining, supermarkets, and modern villas and condos.",
      fr: "Communauté résidentielle et commerciale dynamique face à l'aéroport international de Punta Cana (PUJ), avec école internationale, restaurants et résidences modernes.",
    },
  },
  {
    slug: "downtown-punta-cana",
    parentSlug: "puntacana",
    alsoUnderParents: ["bavaro"],
    group: { es: "Comunidades y Proyectos de Punta Cana", en: "Punta Cana Communities & Projects", fr: "Communautés et Projets à Punta Cana" },
    label: { es: "Downtown Punta Cana", en: "Downtown Punta Cana", fr: "Downtown Punta Cana" },
    matchers: ["downtown punta cana", "downtown"],
    indexInSitemap: true,
    lat: 18.6365,
    lng: -68.4070,
    editorial: {
      es: "Epicentro comercial, gastronómico y de entretenimiento de Punta Cana con proyectos modernos de alta ocupación Airbnb como City Place y acceso inmediato a playas y aeropuertos.",
      en: "Commercial, dining, and entertainment epicenter of Punta Cana featuring modern high-occupancy Airbnb condos like City Place with quick access to beaches and PUJ airport.",
      fr: "Épicentre commercial et de divertissement de Punta Cana offrant des appartements modernes à forte rentabilité locative comme City Place.",
    },
  },
  {
    slug: "city-place",
    parentSlug: "puntacana",
    group: { es: "Comunidades y Proyectos de Punta Cana", en: "Punta Cana Communities & Projects", fr: "Communautés et Projets à Punta Cana" },
    label: { es: "Punta Cana City Place / The Beach", en: "Punta Cana City Place / The Beach", fr: "Punta Cana City Place / The Beach" },
    matchers: ["city place", "the beach punta cana", "crystal lagoon"],
    indexInSitemap: true,
    lat: 18.6340,
    lng: -68.4050,
    editorial: {
      es: "Desarrollos emblemáticos en Punta Cana City Place con laguna Crystal Lagoon, amenidades tipo resort y alta demanda de renta vacacional.",
      en: "Flagship condo developments in Punta Cana City Place featuring a Crystal Lagoon, resort amenities, and strong vacation rental demand.",
      fr: "Résidences phares de Punta Cana City Place avec lagon Crystal Lagoon et prestations de resort haut de gamme.",
    },
  },
  {
    slug: "brisas-punta-cana",
    parentSlug: "puntacana",
    alsoUnderParents: ["bavaro"],
    group: { es: "Comunidades y Proyectos de Punta Cana", en: "Punta Cana Communities & Projects", fr: "Communautés et Projets à Punta Cana" },
    label: { es: "Brisas de Punta Cana", en: "Brisas de Punta Cana", fr: "Brisas de Punta Cana" },
    matchers: ["brisas de punta cana", "brisas punta cana", "diana tropical village", "balcones de brisas", "tropical breeze"],
    indexInSitemap: true,
    lat: 18.6280,
    lng: -68.4260,
    editorial: {
      es: "Zona residencial de rápido crecimiento junto a Downtown Punta Cana con villas y apartamentos modernos de excelente relación valor-inversión como Diana Tropical Village, Balcones de Brisas y Tropical Breeze.",
      en: "Fast-growing residential neighborhood beside Downtown Punta Cana offering high-value villas and condos including Diana Tropical Village, Balcones de Brisas, and Tropical Breeze.",
      fr: "Quartier résidentiel en plein essor proche de Downtown Punta Cana proposant villas et appartements à excellent rapport qualité-prix (Diana Tropical Village, Balcones de Brisas, Tropical Breeze).",
    },
  },
  {
    slug: "epic-residences",
    parentSlug: "puntacana",
    group: { es: "Comunidades y Proyectos de Punta Cana", en: "Punta Cana Communities & Projects", fr: "Communautés et Projets à Punta Cana" },
    label: { es: "Epic Residences", en: "Epic Residences", fr: "Epic Residences" },
    matchers: ["epic residences", "epic punta cana"],
    indexInSitemap: false,
    lat: 18.6310,
    lng: -68.4120,
    editorial: {
      es: "Exclusivos apartamentos contemporáneos en Epic Residences Punta Cana diseñados para inversión rentable y estilo de vida moderno.",
      en: "Contemporary luxury apartments at Epic Residences Punta Cana crafted for high-yield rental income and modern living.",
      fr: "Appartements contemporains exclusifs à Epic Residences Punta Cana conçus pour un investissement locatif performant.",
    },
  },
  {
    slug: "cruise-on-land",
    parentSlug: "puntacana",
    group: { es: "Comunidades y Proyectos de Punta Cana", en: "Punta Cana Communities & Projects", fr: "Communautés et Projets à Punta Cana" },
    label: { es: "Cruise On Land Resort", en: "Cruise On Land Resort", fr: "Cruise On Land Resort" },
    matchers: ["cruise on land"],
    indexInSitemap: false,
    lat: 18.6250,
    lng: -68.4190,
    editorial: {
      es: "Innovador complejo condo-hotel temático en Punta Cana con parque acuático, playa interactiva y más de 100 amenidades de entretenimiento.",
      en: "Innovative themed condo-hotel resort in Punta Cana featuring water parks, interactive beach, and 100+ entertainment amenities.",
      fr: "Complexe condo-hôtel thématique innovant à Punta Cana doté de parcs aquatiques et de plus de 100 commodités.",
    },
  },
  {
    slug: "cabeza-de-toro",
    parentSlug: "puntacana",
    group: { es: "Comunidades y Proyectos de Punta Cana", en: "Punta Cana Communities & Projects", fr: "Communautés et Projets à Punta Cana" },
    label: { es: "Cabeza de Toro", en: "Cabeza de Toro", fr: "Cabeza de Toro" },
    matchers: ["cabeza de toro"],
    indexInSitemap: false,
    lat: 18.6440,
    lng: -68.3620,
    editorial: {
      es: "Zona costera tranquila con playa Bandera Azul, marina deportiva y proyectos residenciales boutique cerca del aeropuerto de Punta Cana.",
      en: "Tranquil Blue Flag beach enclave with yachting marina and boutique residential developments near Punta Cana Airport.",
      fr: "Zone côtière paisible labellisée Pavillon Bleu avec marina et résidences boutique près de l'aéroport de Punta Cana.",
    },
  },
  {
    slug: "uvero-alto",
    parentSlug: "puntacana",
    alsoUnderParents: ["uveroalto"],
    group: { es: "Comunidades y Proyectos de Punta Cana", en: "Punta Cana Communities & Projects", fr: "Communautés et Projets à Punta Cana" },
    label: { es: "Uvero Alto", en: "Uvero Alto", fr: "Uvero Alto" },
    matchers: ["uvero alto"],
    matchLocationKeys: ["uveroalto"],
    indexInSitemap: true,
    lat: 18.8020,
    lng: -68.5870,
    editorial: {
      es: "Corredor de resorts cinco estrellas y terrenos frente al mar en el extremo norte de Punta Cana, ideal para desarrollos hoteleros y residenciales de gran formato.",
      en: "Five-star resort corridor and prime beachfront development parcels on Punta Cana's northern coast.",
      fr: "Corridor hôtelier 5 étoiles et terrains front de mer au nord de Punta Cana pour projets hôteliers et résidentiels.",
    },
  },
  {
    slug: "macao",
    parentSlug: "puntacana",
    group: { es: "Comunidades y Proyectos de Punta Cana", en: "Punta Cana Communities & Projects", fr: "Communautés et Projets à Punta Cana" },
    label: { es: "Playa Macao", en: "Macao Beach", fr: "Plage Macao" },
    matchers: ["macao"],
    indexInSitemap: false,
    lat: 18.7740,
    lng: -68.5360,
    editorial: {
      es: "Famosa por su playa virgen declarada por la UNESCO y nuevos complejos residenciales de surf, ecoturismo y alta valorización.",
      en: "Renowned for its UNESCO-celebrated virgin beach and rising residential developments blending lifestyle and appreciation.",
      fr: "Célèbre pour sa plage vierge et ses nouveaux projets résidentiels à fort potentiel de valorisation.",
    },
  },

  // ======================== CAP CANA ========================
  {
    slug: "marina-cap-cana",
    parentSlug: "capcana",
    group: { es: "Marina, Playa & Ultra-Lujo", en: "Marina, Beach & Ultra-Luxury", fr: "Marina, Plage & Ultra-Luxe" },
    label: { es: "Marina Cap Cana", en: "Marina Cap Cana", fr: "Marina Cap Cana" },
    matchers: ["marina cap cana", "marina de cap cana", "ocean 21"],
    indexInSitemap: true,
    lat: 18.5040,
    lng: -68.3810,
    editorial: {
      es: "El puerto deportivo más moderno y seguro del Caribe para megayates, rodeado de villas frente al agua, restaurantes gourmet y residencias icónicas como Ocean 21 y Luxury Villa Marina Cap Cana.",
      en: "The Caribbean's premier superyacht marina surrounded by waterfront villas, fine dining, and flagship properties including Ocean 21 and Luxury Villa Marina Cap Cana.",
      fr: "La marina la plus prestigieuse des Caraïbes pour superyachts, bordée de villas front d'eau et de propriétés emblématiques telles qu'Ocean 21 et Luxury Villa Marina Cap Cana.",
    },
  },
  {
    slug: "caleton",
    parentSlug: "capcana",
    group: { es: "Marina, Playa & Ultra-Lujo", en: "Marina, Beach & Ultra-Luxury", fr: "Marina, Plage & Ultra-Luxe" },
    label: { es: "Caletón / Caletón Estates", en: "Caletón / Caletón Estates", fr: "Caletón / Caletón Estates" },
    matchers: ["caleton"],
    indexInSitemap: true,
    lat: 18.4590,
    lng: -68.4080,
    editorial: {
      es: "Uno de los enclaves más exclusivos de Cap Cana junto a Eden Roc y Caletón Beach Club, ideal para solares de ultra-lujo y mansiones a medida.",
      en: "One of Cap Cana's most exclusive enclaves beside Eden Roc and Caletón Beach Club, renowned for ultra-luxury residential lots and custom estates.",
      fr: "L'un des secteurs les plus exclusifs de Cap Cana près d'Eden Roc et du Caletón Beach Club, idéal pour terrains et villas sur mesure.",
    },
  },
  {
    slug: "sotogrande",
    parentSlug: "capcana",
    group: { es: "Marina, Playa & Ultra-Lujo", en: "Marina, Beach & Ultra-Luxury", fr: "Marina, Plage & Ultra-Luxe" },
    label: { es: "Sotogrande", en: "Sotogrande", fr: "Sotogrande" },
    matchers: ["sotogrande", "soto grande"],
    indexInSitemap: true,
    lat: 18.4960,
    lng: -68.3840,
    editorial: {
      es: "Residencias náuticas de lujo y lofts con vista a playa privada y la Marina de Cap Cana, con acceso directo a restaurantes y clubes exclusivos.",
      en: "Luxury low-rise waterfront condos and lofts with private beach views inside Marina Cap Cana.",
      fr: "Appartements et lofts de prestige face à la plage privée au cœur de la Marina de Cap Cana.",
    },
  },
  {
    slug: "juanillo",
    parentSlug: "capcana",
    group: { es: "Marina, Playa & Ultra-Lujo", en: "Marina, Beach & Ultra-Luxury", fr: "Marina, Plage & Ultra-Luxe" },
    label: { es: "Playa Juanillo", en: "Juanillo Beach", fr: "Plage Juanillo" },
    matchers: ["juanillo"],
    indexInSitemap: true,
    lat: 18.4780,
    lng: -68.3950,
    editorial: {
      es: "Zona frente a la célebre Playa Juanillo de arenas blancas y aguas turquesas, hogar de residencias boutique y exclusivos beach clubs.",
      en: "White-sand beachfront enclave bordering iconic Juanillo Beach with boutique luxury residences and private beach clubs.",
      fr: "Secteur prisé en bordure de la célèbre plage de sable blanc Juanillo, avec résidences boutique et clubs de plage privés.",
    },
  },
  {
    slug: "punta-espada",
    parentSlug: "capcana",
    group: { es: "Marina, Playa & Ultra-Lujo", en: "Marina, Beach & Ultra-Luxury", fr: "Marina, Plage & Ultra-Luxe" },
    label: { es: "Punta Espada Golf", en: "Punta Espada Golf", fr: "Golf Punta Espada" },
    matchers: ["punta espada"],
    indexInSitemap: true,
    lat: 18.4450,
    lng: -68.4140,
    editorial: {
      es: "Villas de campeonato bordeando el campo de golf #1 del Caribe diseñado por Jack Nicklaus con hoyos sobre acantilados frente al mar.",
      en: "Championship estates bordering Jack Nicklaus's #1-ranked Caribbean golf course perched above oceanfront cliffs.",
      fr: "Villas d'exception en bordure du golf n° 1 des Caraïbes signé Jack Nicklaus surplombant la mer des Caraïbes.",
    },
  },
  {
    slug: "farallon",
    parentSlug: "capcana",
    group: { es: "Marina, Playa & Ultra-Lujo", en: "Marina, Beach & Ultra-Luxury", fr: "Marina, Plage & Ultra-Luxe" },
    label: { es: "Farallón", en: "Farallón", fr: "Farallón" },
    matchers: ["farallon"],
    indexInSitemap: false,
    lat: 18.4630,
    lng: -68.4210,
    editorial: {
      es: "Mansiones con vistas panorámicas de 180 grados al Mar Caribe en lo alto del majestuoso acantilado del Farallón en Cap Cana.",
      en: "Panoramic clifftop estates commanding sweeping Caribbean Sea views atop Cap Cana's iconic Farallón ridge.",
      fr: "Manoirs panoramiques surplombant la mer des Caraïbes au sommet de la falaise du Farallón à Cap Cana.",
    },
  },
  {
    slug: "ciudad-las-canas",
    parentSlug: "capcana",
    group: { es: "Comunidades Residenciales de Cap Cana", en: "Cap Cana Residential Communities", fr: "Communautés Résidentielles de Cap Cana" },
    label: { es: "Ciudad Las Canas", en: "Ciudad Las Canas", fr: "Ciudad Las Canas" },
    matchers: ["ciudad las canas", "las canas", "habitat residences"],
    indexInSitemap: true,
    lat: 18.5080,
    lng: -68.4040,
    editorial: {
      es: "Comunidad residencial consolidada en Cap Cana con colegios internacionales (Cap Cana Heritage School), centros médicos, comercios y proyectos modernos como Hábitat Residences.",
      en: "Established residential community inside Cap Cana with Cap Cana Heritage School, dining, medical services, and modern condos like Hábitat Residences.",
      fr: "Quartier résidentiel complet à Cap Cana doté d'écoles internationales, commerces et résidences modernes comme Hábitat Residences.",
    },
  },
  {
    slug: "las-iguanas",
    parentSlug: "capcana",
    group: { es: "Comunidades Residenciales de Cap Cana", en: "Cap Cana Residential Communities", fr: "Communautés Résidentielles de Cap Cana" },
    label: { es: "Las Iguanas Golf", en: "Las Iguanas Golf", fr: "Las Iguanas Golf" },
    matchers: ["las iguanas", "iguanas"],
    indexInSitemap: true,
    lat: 18.4860,
    lng: -68.3990,
    editorial: {
      es: "Comunidad de alto crecimiento alrededor del campo de golf Las Iguanas y a minutos de Playa Juanillo y la Marina de Cap Cana.",
      en: "High-growth luxury community around Las Iguanas Golf Course, minutes from Juanillo Beach and Marina Cap Cana.",
      fr: "Communauté résidentielle haut de gamme autour du golf Las Iguanas, à quelques minutes de Playa Juanillo.",
    },
  },
  {
    slug: "green-village",
    parentSlug: "capcana",
    group: { es: "Comunidades Residenciales de Cap Cana", en: "Cap Cana Residential Communities", fr: "Communautés Résidentielles de Cap Cana" },
    label: { es: "Green Village", en: "Green Village", fr: "Green Village" },
    matchers: ["green village"],
    indexInSitemap: true,
    lat: 18.4720,
    lng: -68.4120,
    editorial: {
      es: "Encantador vecindario de villas tropicales, bungalós y condominios inmersos en naturaleza con su propia plaza comercial en Cap Cana.",
      en: "Charming neighborhood of tropical villas and condos immersed in greenery with Green Village Plaza inside Cap Cana.",
      fr: "Quartier verdoyant de villas tropicales et condominiums très prisé des familles et investisseurs à Cap Cana.",
    },
  },
  {
    slug: "los-establos",
    parentSlug: "capcana",
    group: { es: "Comunidades Residenciales de Cap Cana", en: "Cap Cana Residential Communities", fr: "Communautés Résidentielles de Cap Cana" },
    label: { es: "Los Establos", en: "Los Establos", fr: "Los Establos" },
    matchers: ["los establos", "establos"],
    indexInSitemap: false,
    lat: 18.4910,
    lng: -68.4190,
    editorial: {
      es: "Ciudad Ecuestre internacional de Cap Cana con canchas de polo, salto y exclusivas propiedades rodeadas de naturaleza.",
      en: "Cap Cana's world-class equestrian city offering polo fields, jumping arenas, and private estate living.",
      fr: "Cité équestre internationale de Cap Cana avec terrains de polo et propriétés d'exception en pleine nature.",
    },
  },
  {
    slug: "fishing-lodge",
    parentSlug: "capcana",
    group: { es: "Comunidades Residenciales de Cap Cana", en: "Cap Cana Residential Communities", fr: "Communautés Résidentielles de Cap Cana" },
    label: { es: "Fishing Lodge / Aquamarina", en: "Fishing Lodge / Aquamarina", fr: "Fishing Lodge / Aquamarina" },
    matchers: ["fishing lodge", "aquamarina"],
    indexInSitemap: false,
    lat: 18.5010,
    lng: -68.3830,
    editorial: {
      es: "Condominios de estilo mediterráneo frente a los canales navegables de la Marina de Cap Cana.",
      en: "Mediterranean-style waterfront condos overlooking the navigable yacht canals of Marina Cap Cana.",
      fr: "Condominiums de style méditerranéen face aux canaux de la Marina de Cap Cana.",
    },
  },

  // ======================== BÁVARO ========================
  {
    slug: "white-sands",
    parentSlug: "bavaro",
    alsoUnderParents: ["whitesands"],
    group: { es: "Playa, Golf & Comunidades Cerradas", en: "Beach, Golf & Gated Communities", fr: "Plage, Golf & Communautés Fermées" },
    label: { es: "White Sands", en: "White Sands", fr: "White Sands" },
    matchers: ["white sands", "perla del mar", "ocean village white"],
    matchLocationKeys: ["whitesands"],
    indexInSitemap: true,
    lat: 18.7050,
    lng: -68.4470,
    editorial: {
      es: "Una de las comunidades cerradas más codiciadas de Bávaro con acceso privado a playa Arena Gorda y golf, donde destacan nuestras villas y penthouses en Perla del Mar y Ocean Village.",
      en: "One of Bavaro's most sought-after gated communities with private beach access and golf, featuring flagship villas and penthouses in Perla del Mar and Ocean Village.",
      fr: "L'une des communautés fermées les plus prisées de Bávaro avec accès plage privée à Arena Gorda, comprenant Perla del Mar et Ocean Village.",
    },
  },
  {
    slug: "vista-cana",
    parentSlug: "bavaro",
    alsoUnderParents: ["vistacana"],
    group: { es: "Playa, Golf & Comunidades Cerradas", en: "Beach, Golf & Gated Communities", fr: "Plage, Golf & Communautés Fermées" },
    label: { es: "Vista Cana", en: "Vista Cana", fr: "Vista Cana" },
    matchers: ["vista cana", "vistacana", "kerry residences", "paseo del sendero"],
    matchLocationKeys: ["vistacana"],
    indexInSitemap: true,
    lat: 18.6130,
    lng: -68.4230,
    editorial: {
      es: "Macro-comunidad inteligente con playa artificial, campo de golf nocturno, lagos, colegios y senderos ecológicos, con villas y solares destacados como Kerry Residences y Paseo del Sendero.",
      en: "Smart gated master community with saltwater lagoon beach, lit golf course, lakes, and premier villas and lots including Kerry Residences and Paseo del Sendero.",
      fr: "Communauté intelligente avec lagon d'eau salée, golf nocturne, écoles et propriétés phares telles que Kerry Residences et Paseo del Sendero.",
    },
  },
  {
    slug: "el-cortecito",
    parentSlug: "bavaro",
    group: { es: "Playa, Golf & Comunidades Cerradas", en: "Beach, Golf & Gated Communities", fr: "Plage, Golf & Communautés Fermées" },
    label: { es: "El Cortecito", en: "El Cortecito", fr: "El Cortecito" },
    matchers: ["el cortecito", "cortecito", "coral village"],
    indexInSitemap: true,
    lat: 18.6860,
    lng: -68.4190,
    editorial: {
      es: "Corazón turístico y caminable a pie de Playa Bávaro con restaurantes, beach clubs y condominios de altísima ocupación vacacional como Coral Village II.",
      en: "Walkable beachfront heart of Bavaro filled with restaurants, beach clubs, and top-performing Airbnb condos like Coral Village II.",
      fr: "Cœur balnéaire animé de Bávaro accessible à pied depuis la plage, avec restaurants et résidences à fort rendement locatif comme Coral Village II.",
    },
  },
  {
    slug: "los-corales-bavaro",
    parentSlug: "bavaro",
    group: { es: "Playa, Golf & Comunidades Cerradas", en: "Beach, Golf & Gated Communities", fr: "Plage, Golf & Communautés Fermées" },
    label: { es: "Los Corales (Bávaro)", en: "Los Corales (Bavaro)", fr: "Los Corales (Bávaro)" },
    matchers: ["los corales"],
    excludeMatchers: ["puntacana resort", "punta cana resort"],
    indexInSitemap: true,
    lat: 18.6810,
    lng: -68.4140,
    editorial: {
      es: "Exclusiva zona costera cosmopolita a pasos de la arena en Playa Bávaro, favorita de inversionistas en rentas cortas y expatriados europeos.",
      en: "Cosmopolitan beachfront neighborhood steps from Bavaro Beach, beloved by short-term rental investors and European expats.",
      fr: "Quartier côtier cosmopolite à quelques pas de la plage de Bávaro, très recherché par les investisseurs francophones.",
    },
  },
  {
    slug: "cocotal",
    parentSlug: "bavaro",
    group: { es: "Playa, Golf & Comunidades Cerradas", en: "Beach, Golf & Gated Communities", fr: "Plage, Golf & Communautés Fermées" },
    label: { es: "Cocotal Golf & Country Club", en: "Cocotal Golf & Country Club", fr: "Cocotal Golf & Country Club" },
    matchers: ["cocotal"],
    indexInSitemap: true,
    lat: 18.6740,
    lng: -68.4260,
    editorial: {
      es: "Consolidada comunidad residencial cerrada alrededor de 27 hoyos de golf, seguridad 24/7, piscina casa club y acceso preferencial a playa en Bávaro.",
      en: "Premier gated golf community around 27 holes with 24/7 security, clubhouse pool, and preferred beach club access in Bavaro.",
      fr: "Communauté fermée prestigieuse autour d'un golf 27 trous avec sécurité 24/7, clubhouse et accès plage privilégié à Bávaro.",
    },
  },
  {
    slug: "cana-bay",
    parentSlug: "bavaro",
    group: { es: "Playa, Golf & Comunidades Cerradas", en: "Beach, Golf & Gated Communities", fr: "Plage, Golf & Communautés Fermées" },
    label: { es: "Cana Bay / Hard Rock", en: "Cana Bay / Hard Rock", fr: "Cana Bay / Hard Rock" },
    matchers: ["cana bay", "hard rock"],
    indexInSitemap: true,
    lat: 18.7320,
    lng: -68.4740,
    editorial: {
      es: "Complejo residencial moderno frente al Hard Rock Golf Club con club de playa privado, racquet club y condominios de lujo.",
      en: "Modern luxury resort community surrounding Hard Rock Golf Club with private Beach Club, Racquet Club, and upscale condos.",
      fr: "Complexe résidentiel moderne autour du Hard Rock Golf Club avec club de plage privé et appartements de luxe.",
    },
  },
  {
    slug: "arena-gorda",
    parentSlug: "bavaro",
    group: { es: "Playa, Golf & Comunidades Cerradas", en: "Beach, Golf & Gated Communities", fr: "Plage, Golf & Communautés Fermées" },
    label: { es: "Arena Gorda / Playa Bávaro", en: "Arena Gorda / Bavaro Beach", fr: "Arena Gorda / Plage Bávaro" },
    matchers: ["arena gorda", "playa bavaro"],
    indexInSitemap: false,
    lat: 18.7130,
    lng: -68.4550,
    editorial: {
      es: "Zona costera icónica de Playa Bávaro y Arena Gorda reconocida por sus aguas turquesas y proyectos vacacionales de alta ocupación.",
      en: "Iconic Bavaro and Arena Gorda beachfront corridor famous for turquoise waters and high-occupancy resort residences.",
      fr: "Zone balnéaire emblématique d'Arena Gorda et Playa Bávaro reconnue pour ses eaux turquoise.",
    },
  },
  {
    slug: "veron",
    parentSlug: "bavaro",
    group: { es: "Sectores Residenciales & Urbanos de Bávaro", en: "Bavaro Residential & Urban Sectors", fr: "Secteurs Résidentiels & Urbains de Bávaro" },
    label: { es: "Verón", en: "Veron", fr: "Verón" },
    matchers: ["veron"],
    indexInSitemap: true,
    lat: 18.5980,
    lng: -68.4420,
    editorial: {
      es: "Eje urbano, comercial y de viviendas accesibles del distrito Verón–Punta Cana con alta demanda residencial permanente y conectividad directa al Boulevard Turístico del Este.",
      en: "Urban and commercial hub of Veron–Punta Cana offering strong permanent residential demand, commercial parcels, and direct highway access.",
      fr: "Centre urbain et commercial de Verón–Punta Cana offrant une forte demande résidentielle et un accès rapide aux grands axes.",
    },
  },
  {
    slug: "pueblo-bavaro",
    parentSlug: "bavaro",
    group: { es: "Sectores Residenciales & Urbanos de Bávaro", en: "Bavaro Residential & Urban Sectors", fr: "Secteurs Résidentiels & Urbains de Bávaro" },
    label: { es: "Pueblo Bávaro", en: "Pueblo Bavaro", fr: "Pueblo Bávaro" },
    matchers: ["pueblo bavaro"],
    indexInSitemap: true,
    lat: 18.6180,
    lng: -68.4360,
    editorial: {
      es: "Gran comunidad residencial familiar planificada con plazas comerciales, supermercados, colegios y seguridad privada cerca de Downtown Punta Cana.",
      en: "Large master-planned family residential community with plazas, supermarkets, schools, and controlled access minutes from Downtown Punta Cana.",
      fr: "Grande communauté résidentielle familiale avec commerces, écoles et accès sécurisé près de Downtown Punta Cana.",
    },
  },
  {
    slug: "residencial-bavaro-punta-cana",
    parentSlug: "bavaro",
    group: { es: "Sectores Residenciales & Urbanos de Bávaro", en: "Bavaro Residential & Urban Sectors", fr: "Secteurs Résidentiels & Urbains de Bávaro" },
    label: { es: "Residencial Bávaro Punta Cana", en: "Residencial Bavaro Punta Cana", fr: "Residencial Bávaro Punta Cana" },
    matchers: ["residencial bavaro"],
    indexInSitemap: true,
    lat: 18.6520,
    lng: -68.4350,
    editorial: {
      es: "Consolidada urbanización residencial en Bávaro–Punta Cana ideal para vivienda familiar, renta a largo plazo e inversión patrimonial accesible.",
      en: "Established residential community in Bavaro–Punta Cana ideal for family living, long-term rentals, and accessible real estate investment.",
      fr: "Urbanisation résidentielle consolidée à Bávaro–Punta Cana idéale pour la résidence familiale ou la location longue durée.",
    },
  },
  {
    slug: "villas-perla",
    parentSlug: "bavaro",
    group: { es: "Sectores Residenciales & Urbanos de Bávaro", en: "Bavaro Residential & Urban Sectors", fr: "Secteurs Résidentiels & Urbains de Bávaro" },
    label: { es: "Proyecto Villas Perla (Bávaro)", en: "Villas Perla Project (Bavaro)", fr: "Projet Villas Perla (Bávaro)" },
    matchers: ["villas perla"],
    excludeMatchers: ["perla del mar"],
    indexInSitemap: false,
    lat: 18.6610,
    lng: -68.4310,
    editorial: {
      es: "Moderno proyecto residencial de villas contemporáneas en Bávaro–Punta Cana diseñado para alta rentabilidad y estilo de vida moderno.",
      en: "Contemporary residential villa development in Bavaro–Punta Cana designed for modern living and strong ROI.",
      fr: "Projet résidentiel contemporain de villas à Bávaro–Punta Cana alliant modernité et forte rentabilité.",
    },
  },
  {
    slug: "friusa",
    parentSlug: "bavaro",
    group: { es: "Sectores Residenciales & Urbanos de Bávaro", en: "Bavaro Residential & Urban Sectors", fr: "Secteurs Résidentiels & Urbains de Bávaro" },
    label: { es: "Friusa", en: "Friusa", fr: "Friusa" },
    matchers: ["friusa"],
    indexInSitemap: false,
    lat: 18.6780,
    lng: -68.4420,
    editorial: {
      es: "Cruce comercial y de servicios clave de Bávaro con alta conectividad hacia playas, hoteles y locales comerciales.",
      en: "Strategic commercial and services hub in Bavaro connecting major beaches, resorts, and retail corridors.",
      fr: "Carrefour commercial stratégique de Bávaro reliant les plages, hôtels et zones de services.",
    },
  },

  // ======================== VISTA CANA (sub-sectors when selected directly) ========================
  {
    slug: "paseo-del-sendero",
    parentSlug: "vistacana",
    group: { es: "Proyectos en Vista Cana", en: "Vista Cana Projects", fr: "Projets à Vista Cana" },
    label: { es: "Paseo del Sendero", en: "Paseo del Sendero", fr: "Paseo del Sendero" },
    matchers: ["paseo del sendero", "paseo sendero"],
    indexInSitemap: false,
    lat: 18.6150,
    lng: -68.4210,
    editorial: {
      es: "Solares residenciales premium rodeados de naturaleza y senderos ecológicos dentro de Vista Cana.",
      en: "Premium residential lots surrounded by nature and eco-trails inside Vista Cana.",
      fr: "Terrains résidentiels premium entourés de sentiers écologiques au sein de Vista Cana.",
    },
  },
  {
    slug: "kerry-residences",
    parentSlug: "vistacana",
    group: { es: "Proyectos en Vista Cana", en: "Vista Cana Projects", fr: "Projets à Vista Cana" },
    label: { es: "Kerry Residences", en: "Kerry Residences", fr: "Kerry Residences" },
    matchers: ["kerry residences", "kerry"],
    indexInSitemap: false,
    lat: 18.6120,
    lng: -68.4250,
    editorial: {
      es: "Exclusivas villas modernas dentro de Vista Cana con diseño contemporáneo y amenidades completas.",
      en: "Exclusive contemporary villas inside Vista Cana with resort-grade community amenities.",
      fr: "Villas contemporaines exclusives au sein de la communauté sécurisée Vista Cana.",
    },
  },

  // ======================== WHITE SANDS (sub-projects when selected directly) ========================
  {
    slug: "perla-del-mar",
    parentSlug: "whitesands",
    group: { es: "Proyectos en White Sands", en: "White Sands Projects", fr: "Projets à White Sands" },
    label: { es: "Perla del Mar", en: "Perla del Mar", fr: "Perla del Mar" },
    matchers: ["perla del mar"],
    indexInSitemap: false,
    lat: 18.7060,
    lng: -68.4460,
    editorial: {
      es: "Villas de gran formato con piscina privada y rooftop dentro de White Sands Golf & Beach Resort.",
      en: "Spacious private-pool and rooftop villas inside White Sands Golf & Beach Resort.",
      fr: "Villas spacieuses avec piscine privée et rooftop au sein de White Sands Golf & Beach Resort.",
    },
  },
  {
    slug: "ocean-village",
    parentSlug: "whitesands",
    group: { es: "Proyectos en White Sands", en: "White Sands Projects", fr: "Projets à White Sands" },
    label: { es: "Ocean Village", en: "Ocean Village", fr: "Ocean Village" },
    matchers: ["ocean village"],
    indexInSitemap: false,
    lat: 18.7040,
    lng: -68.4480,
    editorial: {
      es: "Modernas villas vacacionales con acceso a playa privada dentro de White Sands Bávaro.",
      en: "Modern vacation villas with private beach access inside White Sands Bavaro.",
      fr: "Villas de vacances modernes avec accès plage privée à White Sands Bávaro.",
    },
  },

  // ======================== MICHES ========================
  {
    slug: "playa-esmeralda",
    parentSlug: "miches",
    group: { es: "Zonas de Miches", en: "Miches Zones", fr: "Zones de Miches" },
    label: { es: "Playa Esmeralda", en: "Playa Esmeralda", fr: "Playa Esmeralda" },
    matchers: ["playa esmeralda", "esmeralda"],
    excludeMatchers: ["la esmeralda"],
    indexInSitemap: true,
    lat: 18.9960,
    lng: -69.0110,
    editorial: {
      es: "La joya virgen de arena blanca y cocoteros donde operan cadenas internacionales de ultra-lujo, con terrenos frente al mar para hoteles boutique y desarrollos residenciales.",
      en: "Pristine white-sand beachfront hub anchored by five-star international resorts, featuring prime oceanfront parcels for hotel and luxury residential projects.",
      fr: "Joyau préservé de sable blanc accueillant des resorts 5 étoiles internationaux, idéal pour terrains hôteliers et projets résidentiels de luxe.",
    },
  },
  {
    slug: "playa-limon",
    parentSlug: "miches",
    group: { es: "Zonas de Miches", en: "Miches Zones", fr: "Zones de Miches" },
    label: { es: "Playa Limón / Laguna Limón", en: "Playa Limón / Laguna Limón", fr: "Playa Limón / Laguna Limón" },
    matchers: ["playa limon", "laguna limon", "limon"],
    excludeMatchers: ["samana"],
    indexInSitemap: true,
    lat: 18.9720,
    lng: -68.8420,
    editorial: {
      es: "Enclave ecoturístico privilegiado entre el Océano Atlántico y la reserva natural Laguna Limón, ideal para eco-resorts boutique y villas frente a la playa.",
      en: "Unspoiled ecotourism corridor framed by the Atlantic Ocean and Laguna Limón Nature Reserve, ideal for boutique eco-resorts and beachfront villas.",
      fr: "Enclave d'écotourisme entre l'océan Atlantique et la réserve naturelle de Laguna Limón, idéale pour éco-resorts boutique et villas front de mer.",
    },
  },
  {
    slug: "costa-esmeralda",
    parentSlug: "miches",
    group: { es: "Zonas de Miches", en: "Miches Zones", fr: "Zones de Miches" },
    label: { es: "Costa Esmeralda", en: "Costa Esmeralda", fr: "Costa Esmeralda" },
    matchers: ["costa esmeralda"],
    indexInSitemap: false,
    lat: 18.9890,
    lng: -68.9650,
    editorial: {
      es: "Extensa franja virgen de playas y naturaleza protegida en Miches para desarrollos de baja densidad y alto nivel.",
      en: "Untouched luxury coastal corridor in Miches tailored for low-density beachfront estates and resorts.",
      fr: "Littoral vierge de Miches conçu pour des développements côtiers basse densité de très haut standing.",
    },
  },
  {
    slug: "rio-mojica-miches",
    parentSlug: "miches",
    group: { es: "Zonas de Miches", en: "Miches Zones", fr: "Zones de Miches" },
    label: { es: "Río Mójica / Miches Eco-Resort", en: "Mojica River / Miches Eco-Resort", fr: "Rivière Mójica / Miches Eco-Resort" },
    matchers: ["mojica", "miches eco-resort", "miches eco resort"],
    indexInSitemap: false,
    lat: 18.9810,
    lng: -69.0350,
    editorial: {
      es: "Santuario natural junto al cristalino Río Mójica en Miches, hogar de nuestro futuro desarrollo Miches Eco-Resort 2027 (Lista de Espera VIP).",
      en: "Natural riverside sanctuary along the crystalline Mojica River in Miches, home to our 2027 Miches Eco-Resort (VIP Waitlist open).",
      fr: "Sanctuaire naturel le long de la rivière cristalline Mójica à Miches, futur site de Miches Eco-Resort 2027 (Liste d'Attente VIP).",
    },
  },
  {
    slug: "nisibon",
    parentSlug: "miches",
    alsoUnderParents: ["puntacana", "uveroalto", "higuey"],
    group: { es: "Zonas de Miches", en: "Miches Zones", fr: "Zones de Miches" },
    label: {
      es: "Nisibón / Las Lagunas de Nisibón",
      en: "Nisibón / Las Lagunas de Nisibón",
      fr: "Nisibón / Las Lagunas de Nisibón",
    },
    matchers: ["nisibon", "nisibón", "the reserve at nisibon", "las lagunas de nisibon"],
    indexInSitemap: true,
    lat: 18.8820,
    lng: -68.6780,
    editorial: {
      es: "Santuario ecológico entre Punta Cana, Uvero Alto y Miches con solares y villas rodeadas de naturaleza, vistas al mar y la montaña en The Reserve at Nisibón.",
      en: "Ecological sanctuary between Punta Cana, Uvero Alto, and Miches offering residential lots and nature villas with ocean and mountain views at The Reserve at Nisibón.",
      fr: "Sanctuaire écologique entre Punta Cana, Uvero Alto et Miches offrant terrains résidentiels et villas nature avec vue mer et montagne à The Reserve at Nisibón.",
    },
  },

  // ======================== CASA DE CAMPO ========================
  {
    slug: "marina-casa-de-campo",
    parentSlug: "casacampo",
    alsoUnderParents: ["laromana"],
    group: { es: "Zonas de Casa de Campo", en: "Casa de Campo Enclaves", fr: "Quartiers de Casa de Campo" },
    label: { es: "La Marina Casa de Campo", en: "Casa de Campo Marina", fr: "Marina Casa de Campo" },
    matchers: ["marina casa de campo", "marina la romana"],
    indexInSitemap: false,
    lat: 18.3990,
    lng: -68.9020,
    editorial: {
      es: "Inspirada en los puertos mediterráneos, con amarres privados, boutiques de lujo y apartamentos frente a la marina.",
      en: "Mediterranean-inspired luxury marina with superyacht slips, fine boutiques, and waterfront residences.",
      fr: "Marina d'inspiration méditerranéenne avec anneaux pour yachts, boutiques de luxe et résidences front d'eau.",
    },
  },
  {
    slug: "punta-minitas",
    parentSlug: "casacampo",
    group: { es: "Zonas de Casa de Campo", en: "Casa de Campo Enclaves", fr: "Quartiers de Casa de Campo" },
    label: { es: "Punta Minitas / Playa Minitas", en: "Punta Minitas / Minitas Beach", fr: "Punta Minitas / Plage Minitas" },
    matchers: ["minitas", "punta minitas"],
    indexInSitemap: false,
    lat: 18.4070,
    lng: -68.9220,
    editorial: {
      es: "Exclusivas mansiones frente al mar junto a Playa Minitas en Casa de Campo.",
      en: "Ultra-exclusive oceanfront mansions bordering private Minitas Beach inside Casa de Campo.",
      fr: "Manoirs d'exception face à la mer près de la plage privée Minitas à Casa de Campo.",
    },
  },
  {
    slug: "altos-de-chavon",
    parentSlug: "casacampo",
    group: { es: "Zonas de Casa de Campo", en: "Casa de Campo Enclaves", fr: "Quartiers de Casa de Campo" },
    label: { es: "Altos de Chavón / Los Altos", en: "Altos de Chavón / Los Altos", fr: "Altos de Chavón / Los Altos" },
    matchers: ["altos de chavon", "los altos"],
    indexInSitemap: false,
    lat: 18.4220,
    lng: -68.8910,
    editorial: {
      es: "Elegantes residencias y vistas al río Chavón y al campo Dye Fore dentro de Casa de Campo.",
      en: "Refined residences overlooking the Chavón River and Dye Fore Golf Course inside Casa de Campo.",
      fr: "Résidences élégantes surplombant le fleuve Chavón et le golf Dye Fore à Casa de Campo.",
    },
  },
  {
    slug: "teeth-of-the-dog",
    parentSlug: "casacampo",
    group: { es: "Zonas de Casa de Campo", en: "Casa de Campo Enclaves", fr: "Quartiers de Casa de Campo" },
    label: { es: "The Estates / Teeth of the Dog", en: "The Estates / Teeth of the Dog", fr: "The Estates / Teeth of the Dog" },
    matchers: ["teeth of the dog", "barranca", "the estates casa"],
    indexInSitemap: false,
    lat: 18.4130,
    lng: -68.9320,
    editorial: {
      es: "Villas icónicas frente al legendario campo de golf Teeth of the Dog en Casa de Campo.",
      en: "Iconic estates bordering Pete Dye's legendary Teeth of the Dog oceanfront golf course.",
      fr: "Villas emblématiques en bordure du légendaire parcours de golf Teeth of the Dog.",
    },
  },

  // ======================== LA ROMANA ========================
  {
    slug: "la-estancia-golf",
    parentSlug: "laromana",
    group: { es: "Zonas de La Romana", en: "La Romana Zones", fr: "Zones de La Romana" },
    label: { es: "La Estancia Golf Resort", en: "La Estancia Golf Resort", fr: "La Estancia Golf Resort" },
    matchers: ["la estancia"],
    indexInSitemap: false,
    lat: 18.4680,
    lng: -68.8850,
    editorial: {
      es: "Comunidad cerrada de golf y río a pocos minutos del Aeropuerto Internacional de La Romana y Bayahíbe.",
      en: "Gated golf and riverfront residential community minutes from La Romana Airport and Bayahibe.",
      fr: "Communauté résidentielle fermée de golf à quelques minutes de l'aéroport de La Romana et de Bayahibe.",
    },
  },
  {
    slug: "buena-vista-la-romana",
    parentSlug: "laromana",
    group: { es: "Zonas de La Romana", en: "La Romana Zones", fr: "Zones de La Romana" },
    label: { es: "Buena Vista / Caleta", en: "Buena Vista / Caleta", fr: "Buena Vista / Caleta" },
    matchers: ["buena vista", "caleta"],
    indexInSitemap: false,
    lat: 18.4170,
    lng: -68.9920,
    editorial: {
      es: "Sectores residenciales y costeros consolidados en La Romana con vistas al Mar Caribe e Isla Catalina.",
      en: "Established coastal residential neighborhoods in La Romana overlooking the Caribbean Sea and Catalina Island.",
      fr: "Quartiers résidentiels côtiers de La Romana offrant de superbes vues sur la mer des Caraïbes.",
    },
  },

  // ======================== BAYAHIBE ========================
  {
    slug: "dominicus-americanus",
    parentSlug: "bayahibe",
    group: { es: "Zonas de Bayahíbe", en: "Bayahibe Zones", fr: "Zones de Bayahibe" },
    label: { es: "Dominicus Americanus", en: "Dominicus Americanus", fr: "Dominicus Americanus" },
    matchers: ["dominicus"],
    indexInSitemap: false,
    lat: 18.3470,
    lng: -68.8210,
    editorial: {
      es: "Zona turística peatonal con playa Bandera Azul y alta demanda de alquiler vacacional europeo en Bayahíbe.",
      en: "Walkable Blue Flag beach district with strong European vacation rental occupancy in Bayahibe.",
      fr: "Quartier balnéaire piétonnier Pavillon Bleu très prisé des investisseurs francophones à Bayahibe.",
    },
  },
  {
    slug: "pueblo-bayahibe",
    parentSlug: "bayahibe",
    group: { es: "Zonas de Bayahíbe", en: "Bayahibe Zones", fr: "Zones de Bayahibe" },
    label: { es: "Pueblo de Bayahíbe / Tracadero", en: "Bayahibe Village / Tracadero", fr: "Village de Bayahibe / Tracadero" },
    matchers: ["tracadero", "pueblo bayahibe", "playa bayahibe"],
    indexInSitemap: false,
    lat: 18.3710,
    lng: -68.8400,
    editorial: {
      es: "Encanto náutico frente a la salida hacia Isla Saona, con residenciales frente al mar y clubes de playa exclusivos.",
      en: "Coastal yachting village gateway to Saona Island with oceanfront condos and private beach clubs.",
      fr: "Village côtier pittoresque vers l'île de Saona, doté de résidences front de mer et clubs de plage privés.",
    },
  },

  // ======================== JUAN DOLIO ========================
  {
    slug: "metro-country-club",
    parentSlug: "juandolio",
    group: { es: "Zonas de Juan Dolio", en: "Juan Dolio Zones", fr: "Zones de Juan Dolio" },
    label: { es: "Metro Country Club", en: "Metro Country Club", fr: "Metro Country Club" },
    matchers: ["metro country club", "los marlins"],
    indexInSitemap: false,
    lat: 18.4310,
    lng: -69.4150,
    editorial: {
      es: "Comunidad privada de villas y golf Los Marlins con club de playa en Juan Dolio.",
      en: "Private gated golf and villa community around Los Marlins Golf Course in Juan Dolio.",
      fr: "Communauté privée de villas autour du golf Los Marlins à Juan Dolio.",
    },
  },
  {
    slug: "guavaberry-golf",
    parentSlug: "juandolio",
    group: { es: "Zonas de Juan Dolio", en: "Juan Dolio Zones", fr: "Zones de Juan Dolio" },
    label: { es: "Guavaberry Golf & Country Club", en: "Guavaberry Golf & Country Club", fr: "Guavaberry Golf & Country Club" },
    matchers: ["guavaberry"],
    indexInSitemap: false,
    lat: 18.4450,
    lng: -69.4310,
    editorial: {
      es: "Exclusiva comunidad residencial ecológica con campo de golf Gary Player y club de playa privado.",
      en: "Exclusive nature-framed residential community with Gary Player golf course and private beach club.",
      fr: "Communauté résidentielle verdoyante avec parcours de golf Gary Player et club de plage privé.",
    },
  },
  {
    slug: "boulevard-juan-dolio",
    parentSlug: "juandolio",
    group: { es: "Zonas de Juan Dolio", en: "Juan Dolio Zones", fr: "Zones de Juan Dolio" },
    label: { es: "Boulevard / Playa Juan Dolio", en: "Juan Dolio Beachfront Boulevard", fr: "Boulevard / Plage Juan Dolio" },
    matchers: ["boulevard juan dolio", "marbella juan dolio", "playa juan dolio"],
    indexInSitemap: false,
    lat: 18.4230,
    lng: -69.4230,
    editorial: {
      es: "Torres de apartamentos de lujo frente al mar Caribe a menos de una hora de Santo Domingo.",
      en: "Oceanfront luxury apartment towers less than an hour from Santo Domingo.",
      fr: "Tours d'appartements de luxe face à la mer des Caraïbes à moins d'une heure de Saint-Domingue.",
    },
  },

  // ======================== LAS TERRENAS & SAMANÁ ========================
  {
    slug: "playa-bonita",
    parentSlug: "lasterrenas",
    alsoUnderParents: ["samana"],
    group: { es: "Playas & Zonas de Las Terrenas", en: "Las Terrenas Beaches & Zones", fr: "Plages & Quartiers de Las Terrenas" },
    label: { es: "Playa Bonita", en: "Playa Bonita", fr: "Playa Bonita" },
    matchers: ["playa bonita"],
    indexInSitemap: false,
    lat: 19.3140,
    lng: -69.5660,
    editorial: {
      es: "Una de las playas más cotizadas de Las Terrenas, con villas boutique, hoteles de diseño y ambiente sereno.",
      en: "One of Las Terrenas's most coveted beachfront enclaves featuring boutique villas and luxury coastal residences.",
      fr: "L'une des plages les plus prisées de Las Terrenas, réputée pour ses villas boutique et son cadre préservé.",
    },
  },
  {
    slug: "playa-coson",
    parentSlug: "lasterrenas",
    alsoUnderParents: ["samana"],
    group: { es: "Playas & Zonas de Las Terrenas", en: "Las Terrenas Beaches & Zones", fr: "Plages & Quartiers de Las Terrenas" },
    label: { es: "Playa Cosón", en: "Playa Cosón", fr: "Playa Cosón" },
    matchers: ["coson", "playa coson"],
    indexInSitemap: false,
    lat: 19.3080,
    lng: -69.5930,
    editorial: {
      es: "Extensa playa virgen de atardeceres espectaculares y villas privadas de ultra-lujo en Las Terrenas.",
      en: "Expansive untouched sunset beach renowned for private ultra-luxury beachfront estates in Las Terrenas.",
      fr: "Grande plage vierge aux couchers de soleil spectaculaires abritant des villas privées d'ultra-luxe.",
    },
  },
  {
    slug: "las-ballenas",
    parentSlug: "lasterrenas",
    alsoUnderParents: ["samana"],
    group: { es: "Playas & Zonas de Las Terrenas", en: "Las Terrenas Beaches & Zones", fr: "Plages & Quartiers de Las Terrenas" },
    label: { es: "Playa Las Ballenas / El Portillo", en: "Las Ballenas / El Portillo", fr: "Las Ballenas / El Portillo" },
    matchers: ["las ballenas", "ballenas", "el portillo", "playa popy"],
    indexInSitemap: false,
    lat: 19.3180,
    lng: -69.5520,
    editorial: {
      es: "Zonas residenciales consolidadas frente al mar en Las Terrenas muy buscadas por inversores europeos y canadienses.",
      en: "Established beachfront residential neighborhoods in Las Terrenas favored by international buyers.",
      fr: "Quartiers résidentiels balnéaires consolidés à Las Terrenas, très prisés des acheteurs francophones.",
    },
  },
  {
    slug: "las-galeras",
    parentSlug: "samana",
    group: { es: "Zonas de Samaná", en: "Samaná Zones", fr: "Zones de Samaná" },
    label: { es: "Las Galeras / Santa Bárbara", en: "Las Galeras / Santa Bárbara", fr: "Las Galeras / Santa Bárbara" },
    matchers: ["las galeras", "santa barbara de samana", "cayo levantado"],
    indexInSitemap: false,
    lat: 19.2900,
    lng: -69.2020,
    editorial: {
      es: "Paraíso ecoturístico en el extremo oriental de la península de Samaná con playas vírgenes y proyectos sostenibles.",
      en: "Eco-tourism paradise on the eastern tip of the Samaná Peninsula featuring virgin bays and sustainable retreats.",
      fr: "Paradis d'écotourisme à l'extrémité de la péninsule de Samaná avec baies vierges et projets durables.",
    },
  },

  // ======================== SANTO DOMINGO ========================
  {
    slug: "piantini",
    parentSlug: "santodomingo",
    group: { es: "Polígono Central & Sectores Premium", en: "Central District & Prime Sectors", fr: "Quartiers Premium de Saint-Domingue" },
    label: { es: "Piantini", en: "Piantini", fr: "Piantini" },
    matchers: ["piantini"],
    indexInSitemap: false,
    lat: 18.4720,
    lng: -69.9410,
    editorial: {
      es: "Epicentro financiero y de torres residenciales de ultra-lujo en Santo Domingo junto a Blue Mall.",
      en: "Financial and luxury high-rise epicenter of Santo Domingo beside Blue Mall.",
      fr: "Épicentre financier et des tours résidentielles de luxe de Saint-Domingue près de Blue Mall.",
    },
  },
  {
    slug: "naco-evaristo-morales",
    parentSlug: "santodomingo",
    group: { es: "Polígono Central & Sectores Premium", en: "Central District & Prime Sectors", fr: "Quartiers Premium de Saint-Domingue" },
    label: { es: "Naco / Evaristo Morales / Serrallés", en: "Naco / Evaristo Morales / Serrallés", fr: "Naco / Evaristo Morales / Serrallés" },
    matchers: ["naco", "evaristo morales", "serralles"],
    indexInSitemap: false,
    lat: 18.4770,
    lng: -69.9320,
    editorial: {
      es: "Sectores céntricos de altísima demanda ejecutiva y corporativa en el Polígono Central del Distrito Nacional.",
      en: "High-demand executive residential sectors in Santo Domingo's central business district.",
      fr: "Quartiers centraux à très forte demande résidentielle et locative exécutive à Saint-Domingue.",
    },
  },
  {
    slug: "avenida-anacaona",
    parentSlug: "santodomingo",
    group: { es: "Polígono Central & Sectores Premium", en: "Central District & Prime Sectors", fr: "Quartiers Premium de Saint-Domingue" },
    label: { es: "Avenida Anacaona / Bella Vista", en: "Avenida Anacaona / Bella Vista", fr: "Avenue Anacaona / Bella Vista" },
    matchers: ["anacaona", "bella vista", "los cacicazgos"],
    indexInSitemap: false,
    lat: 18.4540,
    lng: -69.9480,
    editorial: {
      es: "La avenida residencial más prestigiosa de la capital frente al Parque Mirador Sur con torres panorámicas de ultra-lujo.",
      en: "Santo Domingo's most prestigious residential boulevard overlooking Mirador Sur Park and the Caribbean Sea.",
      fr: "L'avenue résidentielle la plus prestigieuse de la capitale face au parc Mirador Sur.",
    },
  },
  {
    slug: "zona-colonial",
    parentSlug: "santodomingo",
    group: { es: "Polígono Central & Sectores Premium", en: "Central District & Prime Sectors", fr: "Quartiers Premium de Saint-Domingue" },
    label: { es: "Ciudad Colonial", en: "Colonial City", fr: "Zone Coloniale" },
    matchers: ["zona colonial", "ciudad colonial"],
    indexInSitemap: false,
    lat: 18.4730,
    lng: -69.8840,
    editorial: {
      es: "Patrimonio de la Humanidad UNESCO con casas coloniales restauradas, hoteles boutique y alta rentabilidad turística.",
      en: "UNESCO World Heritage district featuring restored colonial estates and boutique hospitality investments.",
      fr: "Patrimoine mondial de l'UNESCO offrant demeures historiques restaurées et hôtels boutique de charme.",
    },
  },

  // ======================== PUERTO PLATA ========================
  {
    slug: "sosua-cabarete",
    parentSlug: "puertoplata",
    group: { es: "Zonas de Puerto Plata", en: "Puerto Plata Zones", fr: "Zones de Puerto Plata" },
    label: { es: "Sosúa / Cabarete / Sea Horse Ranch", en: "Sosúa / Cabarete / Sea Horse Ranch", fr: "Sosúa / Cabarete / Sea Horse Ranch" },
    matchers: ["sosua", "cabarete", "sea horse ranch", "casa linda"],
    indexInSitemap: false,
    lat: 19.7590,
    lng: -70.4640,
    editorial: {
      es: "Comunidades internacionales de villas frente al mar, kitesurf y residenciales cerrados en la Costa Norte.",
      en: "International oceanfront villa communities, kitesurfing lifestyle, and gated estates on the North Coast.",
      fr: "Communautés internationales de villas front de mer, kitesurf et résidences sécurisées sur la Côte Nord.",
    },
  },
  {
    slug: "playa-dorada",
    parentSlug: "puertoplata",
    group: { es: "Zonas de Puerto Plata", en: "Puerto Plata Zones", fr: "Zones de Puerto Plata" },
    label: { es: "Playa Dorada / Cofresí", en: "Playa Dorada / Cofresí", fr: "Playa Dorada / Cofresí" },
    matchers: ["playa dorada", "cofresi", "costambar"],
    indexInSitemap: false,
    lat: 19.7720,
    lng: -70.6420,
    editorial: {
      es: "Complejo turístico y de golf frente a la playa en Puerto Plata con condominios y hoteles consolidados.",
      en: "Beachfront golf and resort enclave in Puerto Plata with established condos and hospitality assets.",
      fr: "Complexe balnéaire et golfique de Puerto Plata avec condominiums et actifs hôteliers.",
    },
  },

  // ======================== SANTIAGO ========================
  {
    slug: "cerros-de-gurabo",
    parentSlug: "santiago",
    group: { es: "Sectores Premium de Santiago", en: "Santiago Prime Sectors", fr: "Quartiers Premium de Santiago" },
    label: { es: "Los Cerros de Gurabo / La Esmeralda", en: "Los Cerros de Gurabo / La Esmeralda", fr: "Los Cerros de Gurabo / La Esmeralda" },
    matchers: ["cerros de gurabo", "gurabo", "la esmeralda", "la trinitaria", "villa olga"],
    indexInSitemap: false,
    lat: 19.4640,
    lng: -70.6840,
    editorial: {
      es: "Sectores residenciales más exclusivos de Santiago de los Caballeros con torres modernas y residencias privadas.",
      en: "Most exclusive residential neighborhoods in Santiago de los Caballeros featuring modern towers and private estates.",
      fr: "Quartiers résidentiels les plus exclusifs de Santiago de los Caballeros.",
    },
  },

  // ======================== HIGÜEY & EL SEIBO ========================
  {
    slug: "la-otra-banda-higuey",
    parentSlug: "higuey",
    group: { es: "Zonas de Higüey", en: "Higüey Zones", fr: "Zones d'Higüey" },
    label: { es: "La Otra Banda / Corredor Higüey–Bávaro", en: "La Otra Banda / Higüey–Bavaro Corridor", fr: "La Otra Banda / Axe Higüey–Bávaro" },
    matchers: ["otra banda", "higuey"],
    indexInSitemap: false,
    lat: 18.6340,
    lng: -68.6590,
    editorial: {
      es: "Eje estratégico de expansión residencial, comercial y terrenos entre Higüey y la zona turística de Bávaro–Punta Cana.",
      en: "Strategic residential, commercial, and land growth corridor linking Higüey and Bavaro–Punta Cana.",
      fr: "Axe stratégique d'expansion résidentielle et foncière entre Higüey et Bávaro–Punta Cana.",
    },
  },
  {
    slug: "miches-costa-norte-seibo",
    parentSlug: "elseibo",
    group: { es: "Zonas de El Seibo", en: "El Seibo Zones", fr: "Zones d'El Seibo" },
    label: { es: "Eje Miches / Pedro Sánchez / El Seibo", en: "Miches Corridor / Pedro Sánchez / El Seibo", fr: "Axe Miches / Pedro Sánchez / El Seibo" },
    matchers: ["el seibo", "seibo", "pedro sanchez", "miches"],
    matchLocationKeys: ["elseibo", "miches"],
    indexInSitemap: false,
    lat: 18.7656,
    lng: -69.0389,
    editorial: {
      es: "Tierras ecológicas, fincas turísticas y terrenos de desarrollo en la provincia El Seibo rumbo a la costa de Miches.",
      en: "Ecological estates, agricultural retreats, and tourism land across El Seibo province toward the Miches coast.",
      fr: "Domaines écologiques et terrains de développement dans la province d'El Seibo vers la côte de Miches.",
    },
  },
];

const DESTINATION_BY_SLUG = new Map(DESTINATION_REGISTRY.map((d) => [d.slug, d]));
const SUBZONE_BY_SLUG = new Map(LOCATION_SUBZONES.map((z) => [z.slug, z]));

export function getDestinationBySlug(slug: string): DestinationMeta | null {
  return DESTINATION_BY_SLUG.get(norm(slug)) || null;
}

export function getSubzoneBySlug(slug: string): LocationSubzone | null {
  return SUBZONE_BY_SLUG.get(String(slug || "").trim().toLowerCase()) || null;
}

export function getSubzonesForDestination(parentSlug: string): LocationSubzone[] {
  const clean = norm(parentSlug);
  if (!clean || clean === "all") return [];
  return LOCATION_SUBZONES.filter(
    (z) => z.parentSlug === clean || (z.alsoUnderParents || []).includes(clean)
  );
}

export function getGroupedSubzonesForDestination(
  parentSlug: string,
  lang: string
): Array<{ groupLabel: string; zones: LocationSubzone[] }> {
  const l: SiteLang = lang === "en" ? "en" : lang === "fr" ? "fr" : "es";
  const subzones = getSubzonesForDestination(parentSlug);
  const groups = new Map<string, LocationSubzone[]>();
  for (const z of subzones) {
    const gLabel = z.group[l] || z.group.es;
    if (!groups.has(gLabel)) groups.set(gLabel, []);
    groups.get(gLabel)!.push(z);
  }
  return Array.from(groups.entries()).map(([groupLabel, zones]) => ({
    groupLabel,
    zones,
  }));
}

function buildPropertySearchCorpus(p: Property): {
  locKey: string;
  corpus: string;
} {
  const locKey = norm(p.location);
  const slugStr = typeof p.slug === "object" && p.slug !== null ? (p.slug as any).current : p.slug;
  const parts = [
    p.location,
    p.locationLabel,
    p.title,
    p.titleEs,
    p.titleEn,
    p.titleFr,
    slugStr,
    (p as any)?.specs?.subzone_slug,
  ];
  return {
    locKey,
    corpus: norm(parts.filter(Boolean).join(" ")),
  };
}

export function matchesSubzone(p: Property, zoneSlug: string): boolean {
  const zone = getSubzoneBySlug(zoneSlug);
  if (!zone) return true;
  const explicitSubzone = String((p as any)?.specs?.subzone_slug || "").trim().toLowerCase();
  if (explicitSubzone && explicitSubzone === zone.slug) {
    return true;
  }
  const { locKey, corpus } = buildPropertySearchCorpus(p);

  if (zone.excludeMatchers && zone.excludeMatchers.some((ex) => corpus.includes(norm(ex)))) {
    return false;
  }
  if (zone.matchLocationKeys && zone.matchLocationKeys.includes(locKey)) {
    return true;
  }
  return zone.matchers.some((m) => corpus.includes(norm(m)));
}

export function matchesDestination(p: Property, locationSlug: string): boolean {
  const clean = norm(locationSlug);
  if (!clean || clean === "all") return true;
  const { locKey, corpus } = buildPropertySearchCorpus(p);
  if (locKey === clean) return true;

  const dest = getDestinationBySlug(clean);
  if (dest) {
    if (dest.includedLocationKeys && dest.includedLocationKeys.includes(locKey)) return true;
    if (dest.textFallbackMatchers && dest.textFallbackMatchers.some((m) => corpus.includes(norm(m)))) return true;
  }

  // Also include cross-listed subzones (e.g., Brisas or Downtown under Bávaro, Uvero Alto under Punta Cana)
  if (clean === "puntacana" && (locKey.includes("puntacana") || corpus.includes("puntacana resort"))) {
    return true;
  }
  if (clean === "bavaro") {
    if (["vistacana", "whitesands"].includes(locKey)) return true;
    if (corpus.includes("bavaro") || corpus.includes("brisas de punta cana") || corpus.includes("downtown punta cana")) {
      return true;
    }
  }
  return false;
}

export function matchesLocationAndZone(
  p: Property,
  selectedLocation: string,
  selectedZone?: string | null
): boolean {
  const cleanZone = String(selectedZone || "").trim().toLowerCase();
  if (cleanZone && cleanZone !== "all") {
    return matchesSubzone(p, cleanZone);
  }
  return matchesDestination(p, selectedLocation);
}

/**
 * Computes live inventory counts for every destination and subzone so both the
 * Home search bar and /properties filter show exact available counts (e.g. "Corales (4)").
 */
export function computeLocationZoneCounts(properties: Property[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const dest of DESTINATION_REGISTRY) {
    counts[dest.slug] = properties.filter((p) => matchesDestination(p, dest.slug)).length;
  }
  for (const zone of LOCATION_SUBZONES) {
    counts[zone.slug] = properties.filter((p) => matchesSubzone(p, zone.slug)).length;
  }
  return counts;
}

/**
 * Returns every clean SEO slug eligible for /locations/[slug] and whether it belongs in sitemap.xml.
 */
export function getAllSeoLocationLandingSlugs(): Array<{
  slug: string;
  isParent: boolean;
  priority: number;
}> {
  const seen = new Set<string>();
  const out: Array<{ slug: string; isParent: boolean; priority: number }> = [];

  for (const dest of DESTINATION_REGISTRY) {
    if (!seen.has(dest.slug)) {
      seen.add(dest.slug);
      out.push({ slug: dest.slug, isParent: true, priority: 0.85 });
    }
  }
  for (const zone of LOCATION_SUBZONES) {
    if (zone.indexInSitemap && !seen.has(zone.slug)) {
      seen.add(zone.slug);
      out.push({ slug: zone.slug, isParent: false, priority: 0.8 });
    }
  }
  return out;
}

/**
 * Builds rich, white-hat Google SEO metadata (title, description, keywords, H1, editorial)
 * for any destination or subzone in ES / EN / FR.
 */
export function buildLocationSeoBundle(
  slug: string,
  lang: string,
  matchCount = 0
): {
  kind: "destination" | "subzone";
  slug: string;
  parentSlug: string;
  parentLabel: string;
  name: string;
  h1: string;
  title: string;
  description: string;
  editorial: string;
  keywords: string[];
  lat: number;
  lng: number;
  heroImg: string;
} | null {
  const l: SiteLang = lang === "en" ? "en" : lang === "fr" ? "fr" : "es";
  const dest = getDestinationBySlug(slug);
  if (dest) {
    const name = dest.label[l];
    const subNames = getSubzonesForDestination(dest.slug)
      .slice(0, 6)
      .map((z) => z.label[l]);
    const h1 =
      l === "en"
        ? `Luxury Real Estate & Properties in ${name}`
        : l === "fr"
        ? `Immobilier de Luxe & Propriétés à ${name}`
        : `Propiedades y Bienes Raíces de Lujo en ${name}`;
    const title =
      l === "en"
        ? `Properties for Sale in ${name} | Villas, Condos & Investment`
        : l === "fr"
        ? `Propriétés à Vendre à ${name} | Villas de Luxe & Investissement`
        : `Propiedades en Venta en ${name} | Villas, Apartamentos e Inversión`;
    const countText =
      matchCount > 0
        ? l === "en"
          ? ` (${matchCount} curated listings available)`
          : l === "fr"
          ? ` (${matchCount} propriétés disponibles)`
          : ` (${matchCount} propiedades disponibles)`
        : "";
    const description = `${dest.editorial[l]}${countText}`.slice(0, 160);
    const kwBase: string[] =
      l === "en"
        ? [
            `Real estate ${name} Dominican Republic`,
            `Luxury villas for sale in ${name}`,
            `Condos for sale ${name}`,
            `Invest in ${name} real estate`,
            `Buy property in ${name} from USA and Canada`,
            ...subNames.map((s) => `${s} ${name} real estate`),
            ...(dest.extraKeywords?.en || []),
            "Punta Cana Investments",
          ]
        : l === "fr"
        ? [
            `Immobilier de luxe ${name} République dominicaine`,
            `Villas à vendre ${name}`,
            `Appartements à vendre ${name}`,
            `Investir à ${name} depuis le Québec Canada France`,
            `Acheter propriété ${name} Caraïbes`,
            ...subNames.map((s) => `Immobilier ${s} ${name}`),
            ...(dest.extraKeywords?.fr || []),
            "Punta Cana Investments",
          ]
        : [
            `Bienes raíces en ${name} República Dominicana`,
            `Villas de lujo en venta en ${name}`,
            `Apartamentos en venta en ${name}`,
            `Invertir en ${name} República Dominicana`,
            `Proyectos inmobiliarios en ${name}`,
            ...subNames.map((s) => `Propiedades en ${s} ${name}`),
            ...(dest.extraKeywords?.es || []),
            "Punta Cana Investments",
          ];

    return {
      kind: "destination",
      slug: dest.slug,
      parentSlug: dest.slug,
      parentLabel: name,
      name,
      h1,
      title,
      description,
      editorial: dest.editorial[l],
      keywords: deduplicateKeywords(kwBase, 34),
      lat: dest.lat,
      lng: dest.lng,
      heroImg: dest.heroImg,
    };
  }

  const zone = getSubzoneBySlug(slug);
  if (zone) {
    const parent = getDestinationBySlug(zone.parentSlug);
    const parentLabel = parent ? parent.label[l] : zone.parentSlug;
    const name = zone.label[l];
    const h1 =
      l === "en"
        ? `Properties in ${name}, ${parentLabel}`
        : l === "fr"
        ? `Propriétés à ${name}, ${parentLabel}`
        : `Propiedades en ${name}, ${parentLabel}`;
    const title =
      l === "en"
        ? `${name}, ${parentLabel} Real Estate | Luxury Villas & Investment`
        : l === "fr"
        ? `Immobilier ${name}, ${parentLabel} | Villas & Investissement`
        : `Propiedades en ${name}, ${parentLabel} | Villas e Inversión`;
    const description = zone.editorial[l].slice(0, 160);
    const kwBase: string[] =
      l === "en"
        ? [
            `${name} ${parentLabel} real estate`,
            `Villas for sale in ${name} ${parentLabel}`,
            `Condos and homes in ${name}`,
            `Invest in ${name} Dominican Republic`,
            `Buy property in ${name} from USA and Canada`,
            ...(zone.extraKeywords?.en || []),
            ...(parent?.extraKeywords?.en || []).slice(0, 4),
            "Punta Cana Investments",
          ]
        : l === "fr"
        ? [
            `Immobilier ${name} ${parentLabel}`,
            `Villas à vendre ${name} ${parentLabel}`,
            `Acheter propriété ${name} République dominicaine`,
            `Investir ${name} depuis le Québec France Martinique`,
            ...(zone.extraKeywords?.fr || []),
            ...(parent?.extraKeywords?.fr || []).slice(0, 4),
            "Punta Cana Investments",
          ]
        : [
            `Propiedades en venta en ${name} ${parentLabel}`,
            `Villas y apartamentos en ${name}`,
            `Bienes raíces ${name} República Dominicana`,
            `Invertir en ${name} ${parentLabel}`,
            ...(zone.extraKeywords?.es || []),
            ...(parent?.extraKeywords?.es || []).slice(0, 4),
            "Punta Cana Investments",
          ];

    return {
      kind: "subzone",
      slug: zone.slug,
      parentSlug: zone.parentSlug,
      parentLabel,
      name,
      h1,
      title,
      description,
      editorial: zone.editorial[l],
      keywords: deduplicateKeywords(kwBase, 34),
      lat: zone.lat,
      lng: zone.lng,
      heroImg: parent?.heroImg || "/images/locations/punta_cana.jpg",
    };
  }

  return null;
}
