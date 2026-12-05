import Image from "next/image";

import {
  FaLeaf,
  FaSeedling,
  FaTree,
  FaHome,
  FaLock,
  FaCrown,
  FaArrowDown,
  FaCalendarAlt,
  FaChartLine,
  FaKey,
  FaShieldAlt,
  FaBuilding,
  FaCheckCircle,
} from "react-icons/fa";
import Navbar from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import FounderInvestmentForm from "@/components/forms/FounderInvestmentForm";
import ReadMore from "@/components/ui/ReadMore";
import { getDictionary } from "@/dictionaries/get-dictionary";
import { fetchLocalSandboxPhase7, getCleanPreviewFlags, resolvePhase7MediaUrl } from "@/lib/localSandbox";
import type { Metadata } from "next";
import {
  buildInternationalHreflang,
  buildMichesEcoResortKeywords,
  getOpenGraphLocales,
  INTERNATIONAL_AREA_SERVED,
  OFFICIAL_SOCIAL_SAME_AS,
} from "@/lib/seoInternational";

export const dynamic = "force-dynamic";

const PORTADA_WEBP = "/images/miches-eco-resort-masterplan-portada.webp";
const PORTADA_OG_JPG = "/images/miches-eco-resort-masterplan-portada-og.jpg";
const HERO_NIGHT_WEBP = "/images/miches-eco-resort-vida-ecologica-hero.webp";

export async function generateMetadata({ params }: { params: Promise<{ lang: 'es' | 'en' | 'fr' }> }): Promise<Metadata> {
  const { lang } = await params;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puntacanainvestmentsrd.com';
  const url = `${baseUrl}/${lang}/futuros-proyectos`;
  const ogImageUrl = `${baseUrl}${PORTADA_OG_JPG}`;

  const title = lang === 'en'
    ? "Miches Eco-Resort 2027 | Eco-Tourism & Wellness Investment from US$150K"
    : lang === 'fr'
    ? "Miches Eco-Resort 2027 | Tourisme Écologique & Investissement dès 150k $US"
    : "Miches Eco-Resort 2027 | Turismo Ecológico e Inversión desde US$150,000";

  const description = lang === 'en'
    ? "Sustainable eco-tourism & luxury wellness condo-hotel investment in Miches, Dominican Republic (2027): 1–3 bed eco-villas & hotel suites (est. US$150k–$300k), 6%–12% est. annual ROI, 1 mo/yr stay & 10/40/50 plan."
    : lang === 'fr'
    ? "Investissement tourisme écologique et condo-hôtel wellness de luxe à Miches, République dominicaine (2027) : éco-villas 1–3 ch. et suites (150k–300k $US), 6%–12%/an estimé, 1 mois/an et plan 10/40/50."
    : "Inversión en turismo ecológico y pool condo-hotel wellness en Miches, República Dominicana (2027): eco-villas (1–3 hab.) y suites operadas por cadena hotelera de lujo (US$150K–$300K), 6%–12% anual y plan 10/40/50.";

  const keywords = buildMichesEcoResortKeywords(lang);

  const ogLocales = getOpenGraphLocales(lang);

  return {
    title,
    description,
    keywords,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      title: `${title} | Punta Cana Investments`,
      description,
      url,
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: lang === 'en'
            ? "Miches Eco-Resort 2027 Official Masterplan — 64 A-Frame Eco-Villas, Panoramic Clubhouse, Boutique Hotel, Wellness Spa & Mojica River"
            : lang === 'fr'
            ? "Plan Directeur Officiel Miches Eco-Resort 2027 — 64 Éco-Villas A-Frame, Clubhouse Panoramique, Boutique-Hôtel, Spa Wellness et Rivière Mójica"
            : "Masterplan Oficial Miches Eco-Resort 2027 — 64 Eco-Villas A-Frame, Casa Club Panorámica, Boutique Hotel, Wellness & Spa y Río Mójica",
        },
      ],
      locale: ogLocales.locale,
      alternateLocale: ogLocales.alternateLocale,
      siteName: "Punta Cana Investments",
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Punta Cana Investments`,
      description,
      images: [ogImageUrl],
    },
    alternates: {
      canonical: url,
      languages: buildInternationalHreflang(baseUrl, "/futuros-proyectos"),
    },
  };
}

export default async function FuturosProyectosPage({ params }: { params: Promise<{ lang: 'es' | 'en' | 'fr' }> }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  const cleanPreview = await getCleanPreviewFlags();
  const phase7 = await fetchLocalSandboxPhase7(cleanPreview);
  const fp = phase7?.future_projects || null;
  const feat = fp?.featured || null;

  const heroBadge = lang === 'en'
    ? '🌿 2027 Pre-Launch · Luxury Hotel Brand · Wellness & Eco-Resort Concept'
    : lang === 'fr'
    ? '🌿 Pré-Lancement 2027 · Chaîne Hôtelière de Luxe · Concept Wellness & Éco-Resort'
    : '🌿 Pre-Lanzamiento 2027 · Cadena Hotelera de Lujo · Concepto Wellness & Eco-Resort';
  const heroLine1 = feat?.hero_title_line1?.[lang] || (lang === 'en' ? 'The Future of' : lang === 'fr' ? "L’Avenir de la" : 'El Futuro de la');
  const heroHighlight = feat?.hero_title_highlight?.[lang] || (lang === 'en' ? 'Ecological Life' : lang === 'fr' ? 'Vie Écologique' : 'Vida Ecológica');
  const heroSub = lang === 'en'
    ? 'A biophilic luxury sanctuary in Miches where five-star hospitality, holistic wellness, and smart USD investment converge'
    : lang === 'fr'
    ? 'Un sanctuaire de luxe biophilique à Miches où hospitalité 5 étoiles, art de vivre wellness et rendement patrimonial en USD convergent'
    : 'Un santuario de lujo biofílico en Miches donde la hospitalidad cinco estrellas, el concepto Wellness & Eco-Resort y la alta rentabilidad en dólares convergen';

  // Always use the dedicated twilight Hero render for "El Futuro de la Vida Ecológica",
  // while keeping custom admin /media/ overrides if uploaded later.
  const rawFeatHero = String(feat?.hero_image || "").trim();
  const isCustomMediaUpload = rawFeatHero.startsWith("/media/") || rawFeatHero.startsWith("http");
  const heroImg = isCustomMediaUpload
    ? resolvePhase7MediaUrl(rawFeatHero, HERO_NIGHT_WEBP)
    : HERO_NIGHT_WEBP;

  const showFounderForm = feat?.show_founder_form !== false;
  const extraProjects = Array.isArray(fp?.projects)
    ? fp.projects.filter((p: any) => p && p.is_active !== false)
    : [];

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puntacanainvestmentsrd.com';
  const pageUrl = `${baseUrl}/${lang}/futuros-proyectos`;
  const readMoreLabel = lang === 'en' ? 'Read More' : lang === 'fr' ? 'Lire la Suite' : 'Leer Más';
  const readLessLabel = lang === 'en' ? 'Read Less' : lang === 'fr' ? 'Réduire' : 'Leer Menos';
  const seoKeywords = buildMichesEcoResortKeywords(lang);

  const faqItems = lang === 'en'
    ? [
        {
          q: "When does Miches Eco-Resort launch for sales and what stage is it in?",
          a: "Miches Eco-Resort is currently in its conceptualization and architectural master-design phase, scheduled for official sales launch in 2027. Joining the 2027 VIP Waitlist grants early access to Phase Zero founder pricing and masterplan selection before public release.",
        },
        {
          q: "What unit types and estimated prices will be offered?",
          a: "The development combines a Residential Eco-Resort and Luxury Wellness Condo-Hotel offering 1 to 3-bedroom A-Frame Eco-Villas with private pools and Boutique Hotel Suites (apartment-style). Estimated average prices range from US$150,000 to US$300,000.",
        },
        {
          q: "How does the Condo-Hotel Pool work (operator, ROI, and owner usage)?",
          a: "Owners who opt into the Hotel Pool delegate full management to a luxury hotel brand operating under a holistic Wellness & Eco-Resort concept, receiving an estimated 6% to 12% annual return in USD while enjoying 1 full month (30 days) of personal stay every year.",
        },
        {
          q: "What is the planned payment structure?",
          a: "Projected investor-friendly payment terms feature 10% down payment upon reservation, 40% structured during construction, and 50% upon delivery.",
        },
        {
          q: "Why invest in eco-tourism and luxury wellness real estate in Miches, Dominican Republic?",
          a: "Miches is the fastest-rising sustainable luxury destination in the Caribbean, surrounded by virgin beaches like Playa Esmeralda, tropical mountains, and crystal-clear rivers just north of Punta Cana. Global demand for authentic ecotourism and wellness travel delivers premium nightly rates, longer stays, and strong early-stage capital appreciation.",
        },
        {
          q: "What makes a biophilic eco-resort investment outperform traditional real estate developments?",
          a: "Low-density biophilic architecture using certified tropical woods, natural stone, private pools, forest wellness spas, and farm-to-table organic orchards creates a scarce, high-value hospitality product insulated from mass-market oversupply — driving resilient year-round occupancy and sustainable USD returns.",
        },
        {
          q: "Can international buyers from the USA, Canada, Europe, or the Caribbean join the waitlist?",
          a: "Yes. Foreign buyers enjoy the exact same full property ownership rights as Dominican citizens, backed by Punta Cana Investments and PCI Construction Group in English, Spanish, and French.",
        },
      ]
    : lang === 'fr'
    ? [
        {
          q: "Quand débuteront les ventes de Miches Eco-Resort et à quelle phase est le projet ?",
          a: "Miches Eco-Resort est actuellement en phase de conceptualisation et de design architectural pour un lancement officiel des ventes en 2027. La Liste d'Attente VIP 2027 vous offre un accès prioritaire aux prix Fondateur (Liste Zéro) et au choix des meilleurs emplacements avant l'ouverture au public.",
        },
        {
          q: "Quels types d'unités et quelle fourchette de prix sont prévus ?",
          a: "Le projet associe un Resort Résidentiel Écologique et un Condo-Hôtel Wellness de luxe : Éco-Villas A-Frame de 1 à 3 chambres avec piscine privée et Suites Hôtelières de type appartement au sein du Boutique-Hôtel. Les prix moyens prévus oscillent entre 150 000 $US et 300 000 $US.",
        },
        {
          q: "Comment fonctionne le système Pool Condo-Hôtel (opérateur, rendement et usage personnel) ?",
          a: "Les propriétaires souhaitant confier leur unité à la chaîne hôtelière de luxe — opérant selon un concept global Wellness & Éco-Resort — bénéficient d'une rentabilité annuelle estimée entre 6 % et 12 % en USD, tout en profitant de leur propriété un mois complet (30 jours) chaque année.",
        },
        {
          q: "Quelles seront les facilités de paiement prévues ?",
          a: "Le plan de paiement prévu offre une grande souplesse : 10 % d'acompte initial, 40 % échelonnés pendant la construction et 50 % à la livraison.",
        },
        {
          q: "Pourquoi investir dans le tourisme écologique et l'éco-luxe wellness à Miches, République dominicaine ?",
          a: "Miches est la nouvelle destination phare de l'écotourisme de luxe aux Caraïbes, entre plages vierges comme Playa Esmeralda, montagnes tropicales et rivières cristallines au nord de Punta Cana. L'essor mondial du tourisme durable et du bien-être soutient des tarifs nocturnes élevés et une forte plus-value patrimoniale.",
        },
        {
          q: "Qu'est-ce qui distingue un investissement en éco-resort biophilique d'un projet immobilier classique ?",
          a: "Une architecture biophilique basse densité (bois tropicaux certifiés, pierre naturelle, piscines privées, spa en forêt et vergers farm-to-table) crée un actif rare à forte désirabilité internationale, protégé de la concurrence de masse et générateur de rendements durables en USD.",
        },
        {
          q: "Les investisseurs du Québec (Canada), de France, de Martinique, de Guadeloupe, de Saint-Barthélemy, de Suisse ou de Belgique peuvent-ils s'inscrire ?",
          a: "Oui. Les acheteurs francophones internationaux bénéficient exactement des mêmes droits de pleine propriété que les citoyens dominicains, avec un accompagnement complet en français par Punta Cana Investments.",
        },
      ]
    : [
        {
          q: "¿En qué fase está Miches Eco-Resort y cuándo inicia la venta oficial?",
          a: "Miches Eco-Resort se encuentra actualmente en fase de conceptualización y diseño maestro arquitectónico, proyectado para su lanzamiento comercial en 2027. Al unirte hoy a la Lista de Espera VIP obtienes prioridad absoluta en precios Lista Cero y selección de ubicación antes de salir al mercado.",
        },
        {
          q: "¿Qué tipos de unidades ofrecerá y cuál es el rango de precios previsto?",
          a: "El desarrollo integra el modelo Pool Condo-Hotel y Resort Residencial con Eco-Villas A-Frame de 1, 2 y 3 habitaciones con piscina privada y Suites Hoteleras tipo apartamento en el Boutique Hotel. Los precios promedio previstos oscilan entre US$150,000 y US$300,000.",
        },
        {
          q: "¿Cómo funciona el sistema Pool Condo-Hotel, la rentabilidad y el uso personal?",
          a: "Los propietarios que elijan integrar su unidad al Pool Hotelero delegarán el manejo a una cadena hotelera de lujo bajo el concepto integral Wellness & Eco-Resort, recibiendo una rentabilidad anual estimada entre el 6% y el 12% en dólares (USD), además de disfrutar su propiedad durante 1 mes completo cada año.",
        },
        {
          q: "¿Cuáles son las facilidades de pago proyectadas?",
          a: "Se contempla un esquema cómodo y accesible: 10% de inicial para separar, 40% fraccionado durante la construcción y 50% contra entrega.",
        },
        {
          q: "¿Por qué invertir en turismo ecológico y bienes raíces wellness en Miches, República Dominicana?",
          a: "Miches es el destino emergente de ecoturismo de lujo con mayor proyección del Caribe, rodeado de playas vírgenes como Playa Esmeralda, montañas tropicales y el cristalino Río Mójica al norte de Punta Cana. El auge internacional del turismo sostenible y de bienestar impulsa tarifas premium, estancias más largas y alta plusvalía temprana.",
        },
        {
          q: "¿Qué ventaja ofrece invertir en un eco-resort de arquitectura biofílica frente a proyectos tradicionales?",
          a: "El diseño biofílico de baja densidad —integrando maderas tropicales certificadas, piedra natural, piscinas privadas, spa holístico en el bosque y huertos orgánicos farm-to-table— crea un producto escaso y diferenciado frente al turismo masivo, logrando mayor valorización y ocupación estable en dólares durante todo el año.",
        },
        {
          q: "¿Pueden registrarse inversionistas extranjeros desde EE. UU., Canadá, Europa o Latinoamérica?",
          a: "Sí. Los compradores internacionales disfrutan de los mismos derechos de propiedad plena que los ciudadanos dominicanos, con asesoría patrimonial en español, inglés y francés por Punta Cana Investments.",
        },
      ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: lang === 'en' ? 'Home' : lang === 'fr' ? 'Accueil' : 'Inicio',
            item: `${baseUrl}/${lang}`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: lang === 'en' ? 'Miches Eco-Resort 2027' : lang === 'fr' ? 'Miches Eco-Resort 2027' : 'Miches Eco-Resort 2027',
            item: pageUrl,
          },
        ],
      },
      {
        '@type': 'RealEstateListing',
        '@id': `${pageUrl}#listing`,
        name: lang === 'en'
          ? "Miches Eco-Resort 2027 — Eco-Tourism, Wellness Condo-Hotel & Eco-Villas"
          : lang === 'fr'
          ? "Miches Eco-Resort 2027 — Tourisme Écologique, Éco-Villas & Condo-Hôtel Wellness"
          : "Miches Eco-Resort 2027 — Turismo Ecológico, Eco-Villas y Pool Condo-Hotel Wellness",
        description: lang === 'en'
          ? "2027 pre-launch sustainable eco-tourism resort and luxury wellness condo-hotel in Miches, Dominican Republic. 1 to 3-bedroom biophilic A-Frame eco-villas and boutique hotel suites estimated from US$150,000 to US$300,000 with 6%–12% estimated annual Hotel Pool return, 30 days/year owner use, and 10%/40%/50% payment plan."
          : lang === 'fr'
          ? "Pré-lancement 2027 d'un éco-resort de tourisme écologique et condo-hôtel wellness de luxe à Miches, République dominicaine. Éco-villas A-Frame biophiliques 1 à 3 chambres et suites hôtelières estimées entre 150 000 $US et 300 000 $US, rendement annuel estimé 6%–12%, 1 mois d'usage personnel/an et plan 10%/40%/50%."
          : "Pre-lanzamiento 2027 de resort residencial de turismo ecológico y pool condo-hotel wellness en Miches, República Dominicana. Eco-villas A-Frame biofílicas de 1 a 3 habitaciones y suites hoteleras con precios previstos de US$150,000 a US$300,000, rentabilidad estimada 6%–12% anual, 1 mes de uso al año y plan 10%/40%/50%.",
        url: pageUrl,
        inLanguage: lang,
        keywords: seoKeywords.join(", "),
        contentLocation: {
          '@type': 'Place',
          name: 'Miches, El Seibo, Dominican Republic',
          geo: {
            '@type': 'GeoCoordinates',
            latitude: 18.9836,
            longitude: -69.0476,
          },
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Miches',
            addressRegion: 'El Seibo',
            addressCountry: 'DO',
          },
        },
        image: [
          `${baseUrl}${PORTADA_OG_JPG}`,
          `${baseUrl}${HERO_NIGHT_WEBP}`,
          `${baseUrl}/images/miches-eco-resort-villa-a-frame-piscina-privada.webp`,
          `${baseUrl}/images/miches-eco-resort-casa-club-infinity-pool.webp`,
          `${baseUrl}/images/miches-eco-resort-huertos-organicos-invernadero.webp`,
          `${baseUrl}/images/miches-eco-resort-wellness-spa-yoga-deck.webp`,
        ],
        provider: {
          '@type': 'RealEstateAgent',
          '@id': `${baseUrl}/#organization`,
          name: "Punta Cana Investments",
          image: `${baseUrl}/images/logo-pci-investments-gold.webp`,
          url: baseUrl,
          telephone: "+1-829-408-4322",
          sameAs: OFFICIAL_SOCIAL_SAME_AS,
          availableLanguage: ["Spanish", "English", "French"],
          areaServed: INTERNATIONAL_AREA_SERVED,
        },
        offers: {
          '@type': 'AggregateOffer',
          availability: "https://schema.org/PreOrder",
          itemCondition: "https://schema.org/NewCondition",
          priceCurrency: "USD",
          lowPrice: 150000,
          highPrice: 300000,
          offerCount: 64,
        },
      },
      {
        '@type': 'Resort',
        '@id': `${pageUrl}#resort`,
        name: "Miches Eco-Resort",
        description: lang === 'en'
          ? "Luxury biophilic Wellness & Eco-Resort and Pool Condo-Hotel along the Mojica River in Miches, Dominican Republic."
          : lang === 'fr'
          ? "Éco-Resort Wellness biophilique de luxe et Pool Condo-Hôtel le long de la rivière Mójica à Miches, République dominicaine."
          : "Eco-Resort Wellness biofílico de lujo y Pool Condo-Hotel junto al Río Mójica en Miches, República Dominicana.",
        url: pageUrl,
        image: `${baseUrl}${PORTADA_OG_JPG}`,
        priceRange: "US$150,000 - US$300,000",
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Miches',
          addressRegion: 'El Seibo',
          addressCountry: 'DO',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 18.9836,
          longitude: -69.0476,
        },
        amenityFeature: [
          { '@type': 'LocationFeatureSpecification', name: '64 A-Frame Eco-Villas with Private Pools', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Boutique Hotel Suites (Luxury Hotel Brand Pool)', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Forest Wellness Spa, Sauna & Yoga Decks', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Organic Orchards & Farm-to-Table Gastronomy', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Panoramic Clubhouse & Infinity Pool', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Mojica River Decks & Nature Trails', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Paddle Tennis Courts & Electric Golf Carts', value: true },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        inLanguage: lang,
        mainEntity: faqItems.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-primary-black text-white font-sans overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar dict={dict.nav} lang={lang} variant="solid" />

      {/* Hero Full Width — Imagen #2 (Twilight Aerial Masterplan) */}
      <section className="relative min-h-[84svh] sm:min-h-[88svh] md:min-h-[680px] flex items-center justify-center pt-24 pb-10 md:pt-28 md:pb-14">
        <div className="absolute inset-0 z-0">
          <Image
            src={heroImg}
            unoptimized={heroImg.startsWith("http://127.0.0.1:8110")}
            alt={
              lang === 'en'
                ? "Miches Eco-Resort 2027 twilight illuminated aerial masterplan with 64 A-Frame eco-villas, clubhouse, boutique hotel and river"
                : lang === 'fr'
                ? "Vue aérienne crépusculaire illuminée du Masterplan Miches Eco-Resort 2027 avec éco-villas A-Frame, clubhouse, boutique-hôtel et rivière"
                : "Vista aérea nocturna iluminada de Miches Eco-Resort 2027 — El Futuro de la Vida Ecológica en el Caribe"
            }
            fill
            sizes="(max-width: 768px) 640px, 100vw"
            quality={55}
            className="object-cover object-center"
            priority
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary-black via-primary-black/45 to-black/35"></div>
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 sm:gap-3 mb-4 bg-black/55 backdrop-blur-md px-3.5 py-1.5 sm:px-5 sm:py-2 rounded-full border border-luxury-gold/60">
            <FaLeaf className="text-luxury-gold text-xs sm:text-sm shrink-0" />
            <span className="uppercase tracking-[0.12em] sm:tracking-[0.2em] text-[10px] sm:text-xs md:text-sm font-bold text-luxury-gold">{heroBadge}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-7xl font-serif font-bold text-white mb-3 md:mb-5 uppercase tracking-wider sm:tracking-widest drop-shadow-2xl leading-tight">
            {heroLine1} <br className="hidden sm:block" /> <span className="text-luxury-gold italic">{heroHighlight}</span>
          </h1>
          <p className="text-sm sm:text-lg md:text-2xl text-gray-100 font-light max-w-4xl mx-auto drop-shadow-md mb-6">
            {heroSub}
          </p>

          {/* Hero Commercial Highlights + Magnetic CTA */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-6 text-[11px] sm:text-xs md:text-sm font-semibold">
            <span className="bg-black/65 backdrop-blur-md border border-luxury-gold/40 px-3.5 py-1.5 rounded-full text-white">
              {lang === 'en' ? 'Est. US$150K – US$300K' : lang === 'fr' ? 'Estimé 150k – 300k $US' : 'Previsto US$150,000 – US$300,000'}
            </span>
            <span className="bg-black/65 backdrop-blur-md border border-luxury-gold/40 px-3.5 py-1.5 rounded-full text-luxury-gold">
              {lang === 'en' ? '6% – 12% Est. Annual Hotel Pool' : lang === 'fr' ? '6% – 12% / An Pool Hôtelier' : '6% – 12% Rentabilidad Anual'}
            </span>
            <span className="bg-black/65 backdrop-blur-md border border-luxury-gold/40 px-3.5 py-1.5 rounded-full text-white">
              {lang === 'en' ? '10% / 40% / 50% Payment Plan' : lang === 'fr' ? 'Plan 10% / 40% / 50%' : 'Plan 10% · 40% · 50%'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="#lista-de-espera-vip"
              data-hero-waitlist-cta="true"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#C9AE5D] via-[#E8D284] to-[#C9AE5D] text-black font-extrabold uppercase tracking-wider text-xs sm:text-sm md:text-base px-6 sm:px-8 py-3.5 sm:py-4 rounded-full shadow-[0_12px_35px_rgba(201,174,93,0.45)] hover:brightness-110 hover:scale-[1.02] transition-all"
            >
              <FaCrown className="text-base shrink-0" />
              <span>
                {lang === 'en'
                  ? 'Join the 2027 VIP Waitlist'
                  : lang === 'fr'
                  ? "Rejoindre la Liste d'Attente VIP 2027"
                  : 'Unirme a la Lista de Espera VIP 2027'}
              </span>
              <FaArrowDown className="text-xs shrink-0" />
            </a>
          </div>
        </div>
      </section>

      {/* Section 1: Intro (Zig-Zag Left) — Imagen #1 (Official Masterplan Portada) */}
      <section className="py-7 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-6 md:gap-10">
          <div className="w-full lg:w-1/2 relative h-[280px] sm:h-[380px] lg:h-[460px] rounded-xl overflow-hidden shadow-2xl border border-luxury-gold/30">
            <Image
              src={PORTADA_WEBP}
              alt={
                lang === 'en'
                  ? "Miches Eco-Resort Masterplan — 64 A-Frame Villas, Organic Orchards, Reserva Hondonada, Panoramic Clubhouse, Wellness Spa, Boutique Hotel, Paddle Tennis & Mojica River"
                  : lang === 'fr'
                  ? "Masterplan Miches Eco-Resort — 64 Villas A-Frame, Vergers Biologiques, Réserve Hondonada, Clubhouse Panoramique, Spa Wellness, Boutique-Hôtel, Padel et Rivière Mójica"
                  : "Masterplan oficial Miches Eco-Resort — 64 Eco-Villas A-Frame, Huertos Orgánicos, Reserva Hondonada, Casa Club Panorámica, Wellness & Spa, Boutique Hotel, Pádel y Río Mójica"
              }
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover hover:scale-105 transition-transform duration-700"
            />
          </div>
          <div className="w-full lg:w-1/2 space-y-4 md:space-y-6">
            <ReadMore
              moreText={readMoreLabel}
              lessText={readLessLabel}
              preview={
                <>
                  <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-luxury-gold uppercase tracking-wider mb-4 md:mb-6 leading-tight">
                    {lang === 'en' ? 'A Next-Generation Ecological Development' : lang === 'fr' ? 'Un Développement Écologique de Nouvelle Génération' : 'Un Desarrollo Ecológico de Nueva Generación'}
                  </h2>
                  <p className="text-gray-300 text-lg leading-relaxed mb-4">
                    {lang === 'en' ? 'Currently in conceptualization and architectural master-design for its official 2027 sales launch, Miches Eco-Resort is conceived to transform the way you live, invest, and connect with nature.' : lang === 'fr' ? 'Actuellement en phase de conceptualisation et de design architectural pour son lancement commercial officiel en 2027, Miches Eco-Resort est conçu pour transformer votre façon de vivre, investir et vous reconnecter à la nature.' : 'Actualmente en fase de conceptualización y diseño maestro para su lanzamiento oficial de ventas en 2027, Miches Eco-Resort nace para transformar la manera de vivir, invertir y conectar con la naturaleza.'}
                  </p>
                  <p className="text-gray-300 text-lg leading-relaxed">
                    {lang === 'en' ? 'Designed to integrate modern tropical architecture, sustainability, luxury wellness hospitality, and high-yield condo-hotel management in an extraordinary natural sanctuary.' : lang === 'fr' ? 'Conçu pour intégrer une architecture tropicale moderne, la durabilité, l\'hôtellerie wellness de luxe et une gestion condo-hôtel à haut rendement dans un sanctuaire naturel extraordinaire.' : 'Diseñado para integrar arquitectura moderna tropical, sostenibilidad, hospitalidad wellness de lujo y operación condo-hotelera de alto rendimiento en un entorno natural verdaderamente extraordinario.'}
                  </p>
                </>
              }
            >
              <div className="space-y-4 text-gray-400 mt-4">
                <p>
                  {lang === 'en' ? 'Located on an impressive property of approximately 50,000 m² surrounded by lush vegetation and the crystalline Mojica River running along the entire back of the project, this concept is born with a clear vision:' : lang === 'fr' ? 'Situé sur une impressionnante propriété d\'environ 50 000 m² entourée d\'une végétation luxuriante et bordée par la rivière cristalline Mójica à l\'arrière du projet, ce concept est né avec une vision claire :' : 'Ubicado sobre una impresionante propiedad de aproximadamente 50,000 m² rodeada de exuberante vegetación y el cristalino Río Mójica recorriendo toda la parte posterior del proyecto, este concepto nace con una visión clara:'}
                </p>
                <blockquote className="border-l-4 border-luxury-gold pl-6 text-xl italic text-white font-serif mt-6">
                  {lang === 'en' ? '"Create a tropical sanctuary where nature, luxury wellness, and smart USD returns coexist in perfect harmony."' : lang === 'fr' ? '"Créer un sanctuaire tropical où nature, luxe wellness et rentabilité en USD coexistent en parfaite harmonie."' : '"Crear un santuario tropical donde la naturaleza, el lujo wellness y la rentabilidad inteligente convivan en perfecta armonía."'}
                </blockquote>
              </div>
            </ReadMore>
          </div>
        </div>
      </section>

      {/* Section 2: Full Width Image Divider — Imagen #3 (Boutique Hotel Rooftop Panoramic View) */}
      <section className="relative h-[44vh] min-h-[300px] md:min-h-[380px] flex items-center justify-center my-2 md:my-4">
        <Image
          src="/images/miches-eco-resort-concepto-ecologico-rooftop.webp"
          alt={
            lang === 'en'
              ? "Panoramic rooftop terrace at Miches Eco-Resort Boutique Hotel overlooking A-Frame villas, tropical jungle, river and ocean"
              : lang === 'fr'
              ? "Terrasse panoramique du Boutique-Hôtel Miches Eco-Resort surplombant les villas A-Frame, la forêt tropicale, la rivière et l'océan"
              : "Terraza panorámica del Boutique Hotel de Miches Eco-Resort con vistas a las Eco-Villas A-Frame, selva tropical, río y mar"
          }
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/55"></div>
        <div className="relative z-10 text-center max-w-4xl px-4">
          <h2 className="text-3xl md:text-4xl lg:text-6xl font-serif font-bold text-luxury-gold mb-4 md:mb-6 leading-tight drop-shadow-xl">
            {lang === 'en' ? '🌴 A REAL ECOLOGICAL CONCEPT' : lang === 'fr' ? '🌴 UN CONCEPT ÉCOLOGIQUE RÉEL' : '🌴 UN CONCEPTO ECOLÓGICO REAL'}
          </h2>
          <p className="text-lg sm:text-xl text-white font-light drop-shadow">
            {lang === 'en' ? 'This will not be a traditional project. The essence of the development is based on the preservation of the natural environment and an authentic ecological living experience.' : lang === 'fr' ? "Ce ne sera pas un projet traditionnel. L’essence du développement est basée sur la préservation de l’environnement naturel et une expérience de vie écologique authentique." : 'Este no será un proyecto tradicional. La esencia del desarrollo está basada en la preservación del entorno natural y en una experiencia de vida ecológica auténtica.'}
          </p>
        </div>
      </section>

      {/* Section 3: Zig-Zag Right — Imagen #4 (Boutique Hotel, Pool, Paddle & River Aerial) */}
      <section className="py-7 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col-reverse lg:flex-row items-center gap-6 md:gap-10">
          <div className="w-full lg:w-1/2 space-y-4 md:space-y-6">
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-white uppercase tracking-wider mb-4 md:mb-6">
              {lang === 'en' ? 'Respect for the Environment' : lang === 'fr' ? 'Respect de l\'Environnement' : 'Respeto por el Entorno'}
            </h3>
            <ReadMore
              moreText={readMoreLabel}
              lessText={readLessLabel}
              preview={
                <ul className="space-y-4">
                  {[
                    lang === 'en' ? 'The natural topography of the land' : lang === 'fr' ? 'La topographie naturelle du terrain' : 'La topografía natural del terreno',
                    lang === 'en' ? 'The existing vegetation & Reserva Hondonada' : lang === 'fr' ? 'La végétation existante et la Réserve Hondonada' : 'La vegetación existente y la Reserva Hondonada',
                    lang === 'en' ? 'Visual integration with the Mojica River' : lang === 'fr' ? 'Intégration visuelle avec la rivière Mójica' : 'La integración visual con el Río Mójica',
                    lang === 'en' ? 'Ecological pedestrian circulation & electric golf carts' : lang === 'fr' ? 'Circulation piétonne écologique et voiturettes électriques' : 'La circulación ecológica peatonal y movilidad limpia',
                    lang === 'en' ? 'Harmony between boutique architecture, sports & landscape' : lang === 'fr' ? 'Harmonie entre architecture boutique, sports et paysage' : 'La armonía entre arquitectura boutique, pádel y paisaje',
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-center gap-4 text-gray-300 text-lg">
                      <FaLeaf className="text-luxury-gold flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              }
            >
              <div className="space-y-4 text-gray-400 mt-6">
                <p>
                  {lang === 'en' ? 'Every space has been designed to generate a direct connection with nature:' : lang === 'fr' ? 'Chaque espace a été conçu pour générer une connexion directe avec la nature :' : 'Cada espacio ha sido pensado para generar una conexión directa con la naturaleza:'}
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>{lang === 'en' ? 'Ecological trails among tropical trees.' : lang === 'fr' ? 'Sentiers écologiques parmi les arbres tropicaux.' : 'Senderos ecológicos entre árboles tropicales.'}</li>
                  <li>{lang === 'en' ? 'Strategic viewpoints and wooden decks facing the river.' : lang === 'fr' ? 'Points de vue stratégiques et terrasses en bois face à la rivière.' : 'Miradores y decks estratégicos frente al río.'}</li>
                  <li>{lang === 'en' ? 'Open spaces for relaxation, meditation, and wellness.' : lang === 'fr' ? 'Espaces ouverts pour la relaxation, la méditation et le bien-être.' : 'Espacios abiertos para relajación, meditación y bienestar.'}</li>
                  <li>{lang === 'en' ? 'Preserved green areas and native reforestation plans.' : lang === 'fr' ? 'Espaces verts préservés et plans de reforestation indigène.' : 'Áreas verdes preservadas y planes de reforestación nativa.'}</li>
                  <li>{lang === 'en' ? 'Sustainable contemporary tropical design with organic minimalist finishes.' : lang === 'fr' ? 'Design tropical contemporain durable avec finitions minimalistes organiques.' : 'Diseño sostenible y tropical contemporáneo con acabados minimalistas orgánicos.'}</li>
                </ul>
                <p className="font-bold text-luxury-gold italic mt-4 text-lg">
                  {lang === 'en' ? 'Here, nature will not be an accessory. It will be the heart of the project.' : lang === 'fr' ? 'Ici, la nature ne sera pas un accessoire. Ce sera le cœur du projet.' : 'Aquí, la naturaleza no será un complemento. Será el corazón del proyecto.'}
                </p>
              </div>
            </ReadMore>
          </div>
          <div className="w-full lg:w-1/2 relative h-[300px] sm:h-[400px] lg:h-[480px] rounded-xl overflow-hidden shadow-2xl border border-luxury-gold/25">
            <Image
              src="/images/miches-eco-resort-boutique-hotel-entorno.webp"
              alt={
                lang === 'en'
                  ? "Miches Eco-Resort Boutique Hotel surrounded by tropical forest, swimming pool, rooftop jacuzzis, paddle tennis courts and Mojica River"
                  : lang === 'fr'
                  ? "Boutique-Hôtel Miches Eco-Resort entouré de forêt tropicale avec piscine, jacuzzis en rooftop, terrains de padel et rivière Mójica"
                  : "Boutique Hotel de Miches Eco-Resort integrado al bosque tropical con piscina, terrazas rooftop, canchas de pádel y Río Mójica"
              }
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover hover:scale-105 transition-transform duration-700"
            />
          </div>
        </div>
      </section>

      {/* Section 4: Zig-Zag Left - Agriculture (KEEPS existing miches-eco-resort-agricultura.jpg + ADDS Imagen #5!) */}
      <section className="py-7 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-dark-gray/30 rounded-2xl md:rounded-3xl border border-white/5 my-2 md:my-4">
        <div className="flex flex-col lg:flex-row items-center gap-6 md:gap-10">
          <div className="w-full lg:w-1/2 space-y-4">
            {/* New Imagen #5: Huertos Orgánicos + Invernadero + Pérgola */}
            <div className="relative h-[250px] sm:h-[300px] rounded-xl overflow-hidden shadow-2xl border border-luxury-gold/30">
              <Image
                src="/images/miches-eco-resort-huertos-organicos-invernadero.webp"
                alt={
                  lang === 'en'
                    ? "Miches Eco-Resort organic gardens, wooden greenhouse and farm-to-table pergola beside A-Frame eco-villas"
                    : lang === 'fr'
                    ? "Jardins biologiques, serre en bois et pergola farm-to-table de Miches Eco-Resort à côté des éco-villas A-Frame"
                    : "Huertos orgánicos, invernadero de madera y pérgola farm-to-table en Miches Eco-Resort junto a las Eco-Villas A-Frame"
                }
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            {/* Preserved existing huerto image */}
            <div className="relative h-[220px] sm:h-[260px] rounded-xl overflow-hidden shadow-xl border border-white/10">
              <Image
                src="/images/miches-eco-resort-agricultura.jpg"
                alt={
                  lang === 'en'
                    ? "Sustainable ecological farming and fresh organic orchards inside Miches Eco-Resort"
                    : lang === 'fr'
                    ? "Agriculture écologique durable et vergers biologiques au sein de Miches Eco-Resort"
                    : "Agricultura ecológica y huertos sostenibles en el proyecto inmobiliario Miches Eco-Resort"
                }
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>
          <div className="w-full lg:w-1/2 space-y-4 md:space-y-6">
            <ReadMore
              moreText={readMoreLabel}
              lessText={readLessLabel}
              preview={
                <>
                  <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-luxury-gold uppercase tracking-wider mb-4 md:mb-6 leading-tight">
                    {lang === 'en' ? '🌱 Organic Farming and Sustainable Consumption' : lang === 'fr' ? '🌱 Agriculture Biologique et Consommation Durable' : '🌱 Agricultura Ecológica y Consumo Sostenible'}
                  </h2>
                  <p className="text-gray-300 text-lg leading-relaxed">
                    {lang === 'en' ? 'As a fundamental part of the ecological concept, the project will have areas specially designated for growing vegetables, fruits, aromatic herbs, and some of the food to be consumed within the complex.' : lang === 'fr' ? 'Élément fondamental du concept écologique, le projet comprendra des zones spécialement désignées pour la culture de légumes, fruits, herbes aromatiques et une partie des aliments qui seront consommés dans le complexe.' : 'Como parte fundamental del concepto ecológico del desarrollo, el proyecto contará con áreas especialmente destinadas al cultivo de vegetales, frutas, hierbas aromáticas y algunos de los alimentos que serán consumidos dentro del complejo.'}
                  </p>
                  <p className="text-gray-300 text-lg leading-relaxed mt-4">
                    {lang === 'en' ? 'The goal is to integrate a healthier, more sustainable lifestyle connected to the earth, allowing part of the project\'s gastronomic experience to come directly from its own crops.' : lang === 'fr' ? 'L\'objectif est d\'intégrer un mode de vie plus sain, durable et connecté à la terre, permettant à une partie de l\'expérience gastronomique du projet de provenir directement de ses propres cultures.' : 'El objetivo es integrar un modelo de vida más saludable, sostenible y conectado con la tierra, permite que parte de la experiencia gastronómica del proyecto provenga directamente de sus propios cultivos.'}
                  </p>
                </>
              }
            >
              <div className="space-y-6 text-gray-400 mt-4">
                <div>
                  <p className="mb-3 text-white font-bold">
                    {lang === 'en' ? 'These areas will include:' : lang === 'fr' ? 'Ces zones comprendront :' : 'Estas áreas incluirán:'}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <li className="flex items-center gap-2"><FaSeedling className="text-green-500" /> {lang === 'en' ? 'Organized organic orchards & greenhouse.' : lang === 'fr' ? 'Vergers biologiques organisés et serre.' : 'Huertos ecológicos organizados e invernadero.'}</li>
                    <li className="flex items-center gap-2"><FaSeedling className="text-green-500" /> {lang === 'en' ? 'Fresh vegetable farming.' : lang === 'fr' ? 'Culture de légumes frais.' : 'Cultivo de vegetales frescos.'}</li>
                    <li className="flex items-center gap-2"><FaTree className="text-green-500" /> {lang === 'en' ? 'Herb and spice gardens.' : lang === 'fr' ? 'Jardins d\'herbes et d\'épices.' : 'Jardines de hierbas y especias.'}</li>
                    <li className="flex items-center gap-2"><FaTree className="text-green-500" /> {lang === 'en' ? 'Selective tropical production.' : lang === 'fr' ? 'Production tropicale sélective.' : 'Producción tropical selectiva.'}</li>
                    <li className="flex items-center gap-2 sm:col-span-2"><FaHome className="text-luxury-gold" /> {lang === 'en' ? 'Farm-to-table agricultural spaces for internal consumption.' : lang === 'fr' ? 'Espaces agricoles farm-to-table pour consommation interne.' : 'Espacios agrícolas farm-to-table para consumo interno.'}</li>
                  </ul>
                </div>

                <div>
                  <p className="mb-3 text-white font-bold">
                    {lang === 'en' ? 'Part of these products may be used in:' : lang === 'fr' ? 'Une partie de ces produits pourra être utilisée dans :' : 'Parte de estos productos podrán ser utilizados en:'}
                  </p>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>{lang === 'en' ? 'The main restaurant.' : lang === 'fr' ? 'Le restaurant principal.' : 'El restaurante principal.'}</li>
                    <li>{lang === 'en' ? 'The sales room, bar, and lounge of the vacation club, enhancing an organic mixology concept.' : lang === 'fr' ? 'La salle des ventes, le bar et le salon du club de vacances, renforçant un concept de mixologie biologique.' : 'La Sala de venta, bar y lounge del club de vacaciones, potenciando un concepto de mixología orgánica.'}</li>
                    <li>{lang === 'en' ? 'Farm-to-table culinary experiences.' : lang === 'fr' ? 'Expériences culinaires de la ferme à la table.' : 'Experiencias culinarias farm-to-table (de la tierra a la mesa).'}</li>
                    <li>{lang === 'en' ? 'Ecological and educational activities for guests and residents.' : lang === 'fr' ? 'Activités écologiques et éducatives pour invités et résidents.' : 'Actividades ecológicas y educativas para huéspedes y residentes.'}</li>
                  </ul>
                </div>

                <p className="font-bold text-luxury-gold text-lg mt-6 border-l-2 border-luxury-gold pl-4">
                  {lang === 'en' ? 'More than a tourism project, it will be a lifestyle focused on sustainability and comprehensive wellness.' : lang === 'fr' ? 'Plus qu\'un projet touristique, ce sera un style de vie axé sur la durabilité et le bien-être global.' : 'Más que un proyecto turístico, será un estilo de vida enfocado en la sostenibilidad y el bienestar integral.'}
                </p>
              </div>
            </ReadMore>
          </div>
        </div>
      </section>

      {/* Section 4.5: Un Nuevo Estilo de Vida — Imagen #9 (Boulevard de Eco-Villas A-Frame) */}
      <section className="py-7 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/5">
        <div className="text-center max-w-4xl mx-auto space-y-5 md:space-y-6">
          <h2 className="text-3xl md:text-5xl font-serif font-bold text-white uppercase tracking-wider">
            {lang === 'en' ? '🏡 A New Lifestyle' : lang === 'fr' ? '🏡 Un Nouveau Style de Vie' : '🏡 Un Nuevo Estilo de Vida'}
          </h2>
          <div className="relative w-full h-[260px] sm:h-[380px] md:h-[460px] rounded-2xl overflow-hidden border border-luxury-gold/30 shadow-2xl">
            <Image
              src="/images/miches-eco-resort-boulevard-villas-a-frame.webp"
              alt={
                lang === 'en'
                  ? "Eco-luxury A-Frame residential villas avenue with private pools surrounded by lush tropical jungle in Miches"
                  : lang === 'fr'
                  ? "Allée résidentielle d'éco-villas A-Frame avec piscines privées entourées de végétation tropicale à Miches"
                  : "Paseo residencial de Eco-Villas A-Frame con piscinas privadas rodeadas de selva tropical en Miches Eco-Resort"
              }
              fill
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>
          <ReadMore
            moreText={readMoreLabel}
            lessText={readLessLabel}
            preview={
              <>
                <p className="text-xl text-gray-300 leading-relaxed mb-6">
                  {lang === 'en' ? 'The project will masterfully combine exclusive vacation eco-villas (from 1 to 3 bedrooms), a luxury boutique hotel concept with apartment-style suites, world-class wellness spaces, and premium amenities integrated into nature.' : lang === 'fr' ? 'Le projet combinera de manière magistrale des éco-villas de vacances exclusives (de 1 à 3 chambres), un concept de boutique-hôtel de luxe avec suites de type appartement, des espaces bien-être de classe mondiale et des commodités haut de gamme intégrées à la nature.' : 'El proyecto combinará de forma magistral eco-villas vacacionales exclusivas (desde 1 hasta 3 habitaciones), un concepto hotelero boutique con suites tipo apartamento, espacios wellness de clase mundial y amenidades premium integradas a la naturaleza.'}
                </p>
                <p className="text-xl text-gray-300 leading-relaxed">
                  {lang === 'en' ? 'The future residences will feature iconic A-Frame tropical eco-villas with private pools and natural decks, surrounded by organic gardens, forest trails, and privileged views of the Mojica River.' : lang === 'fr' ? 'Les futures résidences proposeront des éco-villas tropicales A-Frame emblématiques avec piscines privées et terrasses en bois, entourées de jardins biologiques, sentiers forestiers et vues privilégiées sur la rivière Mójica.' : 'Las futuras residencias estarán conformadas por icónicas eco-villas tropicales A-Frame con piscina privada y deck de madera, rodeadas de jardines, senderos naturales y vistas privilegiadas hacia el Río Mójica y las áreas verdes.'}
                </p>
              </>
            }
          >
            <div className="bg-black/40 p-8 rounded-xl border border-white/10 mt-6 text-left">
              <p className="text-gray-400 leading-relaxed mb-6">
                {lang === 'en' ? 'To ensure truly sustainable architecture in harmony with its surroundings, every eco-villa and boutique suite is envisioned under low-impact biophilic design principles, integrating certified tropical woods, natural stone, cross-ventilation, and an impeccable organic minimalist aesthetic.' : lang === 'fr' ? 'Pour garantir une architecture véritablement durable et en harmonie avec son environnement, chaque éco-villa et suite boutique est conçue selon des principes de design biophilique à faible impact, intégrant bois tropicaux certifiés, pierre naturelle, ventilation croisée et une esthétique minimaliste organique irréprochable.' : 'Para garantizar una arquitectura verdaderamente sostenible y en armonía con el entorno, cada eco-villa y suite hotelera se proyecta bajo principios de diseño biofílico de bajo impacto, integrando maderas tropicales certificadas, piedra natural, ventilación cruzada y una estética minimalista orgánica impecable.'}
              </p>
              <p className="text-white font-bold mb-4 uppercase tracking-wider text-sm">
                {lang === 'en' ? 'Every detail will seek to offer:' : lang === 'fr' ? 'Chaque détail cherchera à offrir :' : 'Cada detalle buscará ofrecer:'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4 text-center text-sm md:text-base">
                <div className="bg-zinc-900 p-3 md:p-4 rounded-lg border border-luxury-gold/20 text-luxury-gold font-bold">{lang === 'en' ? 'Privacy and Peace' : lang === 'fr' ? 'Intimité et Paix' : 'Privacidad y Paz'}</div>
                <div className="bg-zinc-900 p-3 md:p-4 rounded-lg border border-luxury-gold/20 text-luxury-gold font-bold">{lang === 'en' ? 'Natural Connection' : lang === 'fr' ? 'Connexion Naturelle' : 'Conexión Natural'}</div>
                <div className="bg-zinc-900 p-3 md:p-4 rounded-lg border border-luxury-gold/20 text-luxury-gold font-bold">{lang === 'en' ? '6%–12% Est. ROI' : lang === 'fr' ? 'ROI Est. 6%–12%' : 'Rentabilidad 6%–12%'}</div>
                <div className="bg-zinc-900 p-3 md:p-4 rounded-lg border border-luxury-gold/20 text-luxury-gold font-bold">{lang === 'en' ? 'Luxury Wellness' : lang === 'fr' ? 'Luxe Wellness' : 'Wellness de Lujo'}</div>
              </div>
            </div>
          </ReadMore>
        </div>
      </section>

      {/* Section 5: Full Width Grid - Amenities — Imagen #7, #6, #8, #11 */}
      <section className="py-8 md:py-14 bg-black relative border-t border-b border-luxury-gold/20">
        <div className="absolute inset-0 opacity-15">
          <Image
            src="/images/miches-eco-resort-wellness-spa-yoga-deck.webp"
            alt={lang === 'en' ? "Outdoor forest yoga deck wellness atmosphere in Miches" : lang === 'fr' ? "Atmosphère bien-être et yoga en forêt à Miches" : "Ambiente natural de bienestar y yoga en el bosque de Miches"}
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-serif font-bold text-white mb-6 md:mb-10 uppercase leading-tight">
            {lang === 'en' ? '🌊 AMENITIES AND EXPERIENCES' : lang === 'fr' ? '🌊 COMMODITÉS ET EXPÉRIENCES' : '🌊 AMENIDADES Y EXPERIENCIAS'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-7">
            <div className="flex flex-col items-center group">
              <div className="w-full h-48 sm:h-52 relative mb-3 md:mb-4 rounded-xl overflow-hidden border-2 border-luxury-gold/35 shadow-xl">
                <Image
                  src="/images/miches-eco-resort-villa-a-frame-piscina-privada.webp"
                  alt={lang === 'en' ? "A-Frame luxury eco-villa with private crystal pool and wooden deck in Miches" : lang === 'fr' ? "Éco-villa A-Frame de luxe avec piscine privée cristalline et deck en bois à Miches" : "Eco-Villa A-Frame de lujo con piscina privada cristalina y deck tropical en Miches"}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <p className="font-bold text-luxury-gold uppercase text-xs md:text-sm tracking-wider">
                {lang === 'en' ? 'Eco-Villas A-Frame (1–3 Bed)' : lang === 'fr' ? 'Éco-Villas A-Frame (1–3 Ch.)' : 'Eco-Villas A-Frame (1–3 Hab.)'}
              </p>
            </div>
            <div className="flex flex-col items-center group">
              <div className="w-full h-48 sm:h-52 relative mb-3 md:mb-4 rounded-xl overflow-hidden border-2 border-luxury-gold/35 shadow-xl">
                <Image
                  src="/images/miches-eco-resort-casa-club-infinity-pool.webp"
                  alt={lang === 'en' ? "Panoramic Clubhouse with infinity pool and yoga decks surrounded by tropical nature" : lang === 'fr' ? "Clubhouse Panoramique avec piscine infinity et decks de yoga entourés de nature tropicale" : "Casa Club Panorámica con piscina infinity y decks de yoga rodeados de naturaleza en Miches"}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <p className="font-bold text-luxury-gold uppercase text-xs md:text-sm tracking-wider">
                {lang === 'en' ? 'Panoramic Clubhouse & Infinity Pool' : lang === 'fr' ? 'Clubhouse & Piscine Infinity' : 'Casa Club & Piscina Infinity'}
              </p>
            </div>
            <div className="flex flex-col items-center group">
              <div className="w-full h-48 sm:h-52 relative mb-3 md:mb-4 rounded-xl overflow-hidden border-2 border-luxury-gold/35 shadow-xl">
                <Image
                  src="/images/miches-eco-resort-deck-rio-mojica.webp"
                  alt={lang === 'en' ? "Wooden lounge deck and dock facing the crystalline Mojica River in Miches Eco-Resort" : lang === 'fr' ? "Terrasse et ponton en bois face à la rivière cristalline Mójica à Miches Eco-Resort" : "Deck y muelle de madera frente al Río Mójica cristalino en Miches Eco-Resort"}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <p className="font-bold text-luxury-gold uppercase text-xs md:text-sm tracking-wider">
                {lang === 'en' ? 'Mojica River Deck & Pier' : lang === 'fr' ? 'Deck & Ponton Rivière Mójica' : 'Deck & Muelle Río Mójica'}
              </p>
            </div>
            <div className="flex flex-col items-center group">
              <div className="w-full h-48 sm:h-52 relative mb-3 md:mb-4 rounded-xl overflow-hidden border-2 border-luxury-gold/35 shadow-xl">
                <Image
                  src="/images/miches-eco-resort-wellness-spa-yoga-deck.webp"
                  alt={lang === 'en' ? "Outdoor Wellness & Spa sanctuary with circular forest yoga deck, sauna and stone tub" : lang === 'fr' ? "Sanctuaire Wellness & Spa en plein air avec deck de yoga circulaire en forêt, sauna et baignoire en pierre" : "Santuario Wellness & Spa al aire libre con deck circular de yoga en el bosque, sauna y baño de piedra"}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <p className="font-bold text-luxury-gold uppercase text-xs md:text-sm tracking-wider">
                {lang === 'en' ? 'Wellness, Yoga & Forest Spa' : lang === 'fr' ? 'Wellness, Yoga & Spa en Forêt' : 'Área Wellness, Yoga & Spa'}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-8 md:mt-12 max-w-3xl mx-auto text-left px-4 relative z-10">
          <ReadMore
            preview={
              <p className="text-gray-300 text-lg text-center">
                {lang === 'en' ? 'The project will include a portfolio of first-class amenities integrated into a carefully designed tropical environment.' : lang === 'fr' ? 'Le projet comprendra un portefeuille de commodités de premier ordre intégrées dans un environnement tropical soigneusement conçu.' : 'El proyecto incluirá un portafolio de amenidades de primer nivel integrado en un ambiente tropical cuidadosamente diseñado.'}
              </p>
            }
            moreText={lang === 'en' ? 'See all Amenities' : lang === 'fr' ? 'Voir toutes les Commodités' : 'Ver todas las Amenidades'}
            lessText={lang === 'en' ? 'Hide Amenities' : lang === 'fr' ? 'Masquer les Commodités' : 'Ocultar Amenidades'}
          >
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 text-gray-300 mt-6 bg-white/5 p-4 sm:p-6 md:p-8 rounded-xl border border-white/10 text-sm md:text-base">
              <li className="flex items-center gap-3"><span className="text-luxury-gold">✓</span> {lang === 'en' ? '64 A-Frame luxury eco-villas (1 to 3 bedrooms)' : lang === 'fr' ? '64 éco-villas A-Frame de luxe (1 à 3 chambres)' : '64 eco-villas A-Frame de lujo (1 a 3 habitaciones)'}</li>
              <li className="flex items-center gap-3"><span className="text-luxury-gold">✓</span> {lang === 'en' ? 'Eco-boutique hotel with apartment-style suites' : lang === 'fr' ? 'Boutique-hôtel écologique avec suites de type appartement' : 'Hotel boutique ecológico con suites tipo apartamento'}</li>
              <li className="flex items-center gap-3"><span className="text-luxury-gold">✓</span> {lang === 'en' ? 'Panoramic Clubhouse & Infinity Pool' : lang === 'fr' ? 'Clubhouse Panoramique & Piscine Infinity' : 'Casa Club panorámica y Piscina Infinity'}</li>
              <li className="flex items-center gap-3"><span className="text-luxury-gold">✓</span> {lang === 'en' ? 'Farm-to-table Restaurant, Bar & Lounge' : lang === 'fr' ? 'Restaurant farm-to-table, Bar & Lounge' : 'Restaurante farm-to-table, Bar y Lounge'}</li>
              <li className="flex items-center gap-3"><span className="text-luxury-gold">✓</span> {lang === 'en' ? 'Mojica River decks, piers & viewpoints' : lang === 'fr' ? 'Decks, pontons et miradors sur la rivière Mójica' : 'Decks, muelles y miradores frente al Río Mójica'}</li>
              <li className="flex items-center gap-3"><span className="text-luxury-gold">✓</span> {lang === 'en' ? 'Outdoor Wellness, Yoga Decks & Forest Spa' : lang === 'fr' ? 'Espace Wellness, Yoga Decks & Spa en forêt' : 'Área Wellness, Yoga Decks y Spa en el bosque'}</li>
              <li className="flex items-center gap-3"><span className="text-luxury-gold">✓</span> {lang === 'en' ? 'Paddle tennis courts & sports recreation' : lang === 'fr' ? 'Terrains de padel et loisirs sportifs' : 'Canchas de pádel y amenidades deportivas'}</li>
              <li className="flex items-center gap-3"><span className="text-luxury-gold">✓</span> {lang === 'en' ? '24/7 Controlled Access, Reception & Electric Golf Carts' : lang === 'fr' ? 'Accès sécurisé 24/7, Réception & Voiturettes électriques' : 'Acceso controlado 24/7, Recepción y Carritos eléctricos'}</li>
              <li className="flex items-center gap-3 md:col-span-2"><span className="text-luxury-gold">✓</span> {lang === 'en' ? 'Organic orchards, greenhouse & Reserva Hondonada nature sanctuary' : lang === 'fr' ? 'Vergers biologiques, serre et sanctuaire naturel Réserve Hondonada' : 'Huertos orgánicos, invernadero y reserva natural Hondonada'}</li>
            </ul>
          </ReadMore>
        </div>
      </section>

      {/* NEW Section 5.5: Luxury Hospitality & Commercial Investment Proposal 2027 */}
      <section
        id="propuesta-comercial-2027"
        data-miches-commercial-2027="true"
        className="py-7 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        <div className="bg-gradient-to-b from-zinc-900/95 via-[#0d0d0d] to-black border border-luxury-gold/40 rounded-2xl md:rounded-3xl p-5 sm:p-8 md:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-luxury-gold/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

          {/* Editorial Luxury Hospitality Header */}
          <div className="text-center max-w-4xl mx-auto mb-7 md:mb-9 relative z-10">
            <span className="inline-flex items-center gap-2 text-xs md:text-sm font-bold uppercase tracking-[0.22em] text-luxury-gold bg-luxury-gold/10 border border-luxury-gold/35 px-4 py-1.5 rounded-full mb-5">
              <FaCalendarAlt />
              {lang === 'en'
                ? '2027 Pre-Launch · Luxury Hotel Brand · Wellness & Eco-Resort Concept'
                : lang === 'fr'
                ? 'Pré-Lancement 2027 · Chaîne Hôtelière de Luxe · Concept Wellness & Éco-Resort'
                : 'Pre-Lanzamiento 2027 · Cadena Hotelera de Lujo · Concepto Wellness & Eco-Resort'}
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white uppercase tracking-wide leading-tight mb-5">
              {lang === 'en'
                ? 'Where Five-Star Luxury Meets the Art of Ecological Wellness'
                : lang === 'fr'
                ? "L'Alliance de l'Hôtellerie de Luxe et de l'Art de Vivre Wellness & Éco-Resort"
                : 'Donde la Hotelería de Lujo Se Une al Concepto Wellness & Eco-Resort'}
            </h2>
            <p className="text-gray-300 text-base md:text-lg leading-relaxed">
              {lang === 'en'
                ? 'Currently in architectural conceptualization and master-design ahead of its 2027 sales launch, Miches Eco-Resort unites a Pool Condo-Hotel and Residential Eco-Resort operated by a luxury hotel brand under a holistic Wellness & Eco-Resort philosophy. A sanctuary designed for discerning global travelers seeking restorative nature, privacy, organic gastronomy, and five-star service — transforming wellness lifestyle demand into steady USD returns.'
                : lang === 'fr'
                ? 'Actuellement en phase de conceptualisation et de design architectural en vue de son lancement commercial en 2027, Miches Eco-Resort réunit un Pool Condo-Hôtel et un Éco-Resort Résidentiel opérés par une chaîne hôtelière de luxe selon le concept Wellness & Éco-Resort. Un sanctuaire pensé pour une clientèle internationale exigeante en quête de nature régénératrice, d\'intimité, de gastronomie biologique et de service 5 étoiles — convertissant le bien-être en rendement patrimonial durable en USD.'
                : 'Actualmente en fase de conceptualización y diseño maestro rumbo a su lanzamiento oficial de ventas en 2027, Miches Eco-Resort combina un sistema Pool Condo-Hotel y Resort Residencial operado por una cadena hotelera de lujo bajo un concepto integral Wellness & Eco-Resort. Un santuario concebido para el viajero internacional de alto perfil que busca naturaleza viva, silencio reparador, gastronomía orgánica y servicio cinco estrellas — convirtiendo la hospitalidad consciente en patrimonio rentable en dólares.'}
            </p>
          </div>

          {/* 4 Sensory Hospitality Pillars (Why Wellness & Eco-Resort Outperforms Conventional Resorts) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-4 mb-7 md:mb-8 relative z-10">
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 hover:border-luxury-gold/40 transition-colors">
              <p className="text-luxury-gold text-xs font-bold uppercase tracking-[0.2em] mb-2">
                {lang === 'en' ? '01 · Biophilic Luxury' : lang === 'fr' ? '01 · Luxe Biophilique' : '01 · Arquitectura Biofílica'}
              </p>
              <h3 className="text-white font-serif font-bold text-lg mb-2">
                {lang === 'en' ? 'Low-Density Sanctuary' : lang === 'fr' ? 'Sanctuaire Basse Densité' : 'Santuario de Baja Densidad'}
              </h3>
              <p className="text-gray-400 text-xs md:text-sm leading-relaxed">
                {lang === 'en'
                  ? 'Standalone A-Frame eco-villas with private pools and boutique suites framed by tropical jungle and the crystalline Mojica River.'
                  : lang === 'fr'
                  ? 'Éco-villas A-Frame indépendantes avec piscines privées et suites boutique nichées entre forêt tropicale et rivière cristalline Mójica.'
                  : 'Eco-villas A-Frame independientes con piscina privada y suites boutique abrazadas por la Reserva Hondonada y el Río Mójica.'}
              </p>
            </div>
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 hover:border-luxury-gold/40 transition-colors">
              <p className="text-luxury-gold text-xs font-bold uppercase tracking-[0.2em] mb-2">
                {lang === 'en' ? '02 · Wellness Rituals' : lang === 'fr' ? '02 · Rituels Wellness' : '02 · Concepto Wellness'}
              </p>
              <h3 className="text-white font-serif font-bold text-lg mb-2">
                {lang === 'en' ? 'Body, Mind & Forest Spa' : lang === 'fr' ? 'Corps, Esprit & Spa en Forêt' : 'Spa Holístico & Yoga en el Bosque'}
              </h3>
              <p className="text-gray-400 text-xs md:text-sm leading-relaxed">
                {lang === 'en'
                  ? 'Open-air yoga decks, panoramic wood sauna, stone immersion baths, river meditation piers, and paddle courts immersed in nature.'
                  : lang === 'fr'
                  ? 'Decks de yoga en plein air, sauna panoramique en bois, bains en pierre naturelle, pontons sur la rivière et padel en forêt.'
                  : 'Decks circulares de yoga, sauna panorámico de madera, baños de inmersión en piedra, muelles de meditación y pádel en la selva.'}
              </p>
            </div>
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 hover:border-luxury-gold/40 transition-colors">
              <p className="text-luxury-gold text-xs font-bold uppercase tracking-[0.2em] mb-2">
                {lang === 'en' ? '03 · Conscious Dining' : lang === 'fr' ? '03 · Gastronomie Bio' : '03 · De la Tierra a la Mesa'}
              </p>
              <h3 className="text-white font-serif font-bold text-lg mb-2">
                {lang === 'en' ? 'Farm-to-Table Harvest' : lang === 'fr' ? 'Récolte Farm-to-Table' : 'Huertos Orgánicos Propios'}
              </h3>
              <p className="text-gray-400 text-xs md:text-sm leading-relaxed">
                {lang === 'en'
                  ? 'Private organic orchards and greenhouse supplying the Panoramic Clubhouse restaurant and botanical mixology lounge.'
                  : lang === 'fr'
                  ? 'Vergers biologiques et serre privés approvisionnant le restaurant du Clubhouse Panoramique et le bar à mixologie botanique.'
                  : 'Huertos ecológicos e invernadero propios que nutren la cocina consciente y mixología botánica de la Casa Club Panorámica.'}
              </p>
            </div>
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 hover:border-luxury-gold/40 transition-colors">
              <p className="text-luxury-gold text-xs font-bold uppercase tracking-[0.2em] mb-2">
                {lang === 'en' ? '04 · 5-Star Operator' : lang === 'fr' ? '04 · Gestion 5 Étoiles' : '04 · Operación de Lujo'}
              </p>
              <h3 className="text-white font-serif font-bold text-lg mb-2">
                {lang === 'en' ? 'Luxury Hotel Brand' : lang === 'fr' ? 'Chaîne Hôtelière de Luxe' : 'Cadena Hotelera de Lujo'}
              </h3>
              <p className="text-gray-400 text-xs md:text-sm leading-relaxed">
                {lang === 'en'
                  ? 'Managed by an international luxury hotel chain delivering premium nightly rates, longer wellness stays, and effortless owner returns.'
                  : lang === 'fr'
                  ? 'Opéré par une chaîne hôtelière de luxe assurant tarifs nocturnes élevés, séjours wellness prolongés et gestion sans souci.'
                  : 'Operación cinco estrellas por una cadena hotelera de lujo que impulsa tarifas premium, estancias prolongadas y rentabilidad pasiva.'}
              </p>
            </div>
          </div>

          {/* 4 Flagship KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 mb-7 md:mb-8 relative z-10">
            <div className="bg-black/65 border border-luxury-gold/35 rounded-2xl p-6 text-center hover:border-luxury-gold transition-colors shadow-lg">
              <FaChartLine className="text-luxury-gold text-3xl mx-auto mb-3" />
              <p className="text-3xl md:text-4xl font-serif font-bold text-luxury-gold">6% – 12%</p>
              <p className="text-xs uppercase tracking-widest text-white font-bold mt-1">
                {lang === 'en' ? 'Est. Annual Return (USD)' : lang === 'fr' ? 'Rentabilité Annuelle Est.' : 'Rentabilidad Anual Estimada'}
              </p>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                {lang === 'en'
                  ? 'For owners integrating their unit into the Luxury Hotel Pool.'
                  : lang === 'fr'
                  ? 'Pour les propriétaires confiant leur unité au Pool Hôtelier.'
                  : 'Para propietarios que integren su unidad al manejo de la cadena hotelera de lujo.'}
              </p>
            </div>

            <div className="bg-black/65 border border-luxury-gold/35 rounded-2xl p-6 text-center hover:border-luxury-gold transition-colors shadow-lg">
              <FaKey className="text-luxury-gold text-3xl mx-auto mb-3" />
              <p className="text-3xl md:text-4xl font-serif font-bold text-white">
                {lang === 'en' ? '1 Month' : lang === 'fr' ? '1 Mois' : '1 Mes'}
              </p>
              <p className="text-xs uppercase tracking-widest text-luxury-gold font-bold mt-1">
                {lang === 'en' ? 'Owner Stay Every Year' : lang === 'fr' ? 'Usage Personnel / An' : 'Uso Personal Cada Año'}
              </p>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                {lang === 'en'
                  ? 'Enjoy 30 days/year in your eco-resort sanctuary while the hotel monetizes the rest.'
                  : lang === 'fr'
                  ? 'Profitez 30 jours/an de votre sanctuaire pendant que l\'hôtel rentabilise le reste.'
                  : 'Disfruta tu santuario un mes al año con servicio 5 estrellas mientras el hotel produce el resto.'}
              </p>
            </div>

            <div className="bg-black/65 border border-luxury-gold/35 rounded-2xl p-6 text-center hover:border-luxury-gold transition-colors shadow-lg">
              <FaBuilding className="text-luxury-gold text-3xl mx-auto mb-3" />
              <p className="text-2xl md:text-3xl font-serif font-bold text-luxury-gold">US$150K – 300K</p>
              <p className="text-xs uppercase tracking-widest text-white font-bold mt-1">
                {lang === 'en' ? 'Estimated Average Price' : lang === 'fr' ? 'Prix Moyen Prévu' : 'Precios Previstos Promedio'}
              </p>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                {lang === 'en'
                  ? '1 to 3-bedroom Eco-Villas & Boutique Hotel Suites.'
                  : lang === 'fr'
                  ? 'Éco-Villas 1 à 3 chambres & Suites Boutique-Hôtel.'
                  : 'Eco-Villas de 1 a 3 habitaciones y Suites Hoteleras tipo apartamento.'}
              </p>
            </div>

            <div className="bg-black/65 border border-luxury-gold/35 rounded-2xl p-6 text-center hover:border-luxury-gold transition-colors shadow-lg">
              <FaShieldAlt className="text-luxury-gold text-3xl mx-auto mb-3" />
              <p className="text-3xl md:text-4xl font-serif font-bold text-white">10 / 40 / 50</p>
              <p className="text-xs uppercase tracking-widest text-luxury-gold font-bold mt-1">
                {lang === 'en' ? 'Flexible Payment Plan' : lang === 'fr' ? 'Plan de Paiement Flexible' : 'Facilidad de Pagos'}
              </p>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                {lang === 'en'
                  ? '10% down · 40% during construction · 50% upon delivery.'
                  : lang === 'fr'
                  ? '10% initial · 40% construction · 50% à la livraison.'
                  : '10% inicial · 40% en construcción · 50% contra entrega.'}
              </p>
            </div>
          </div>

          {/* 2 Property Typologies Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-6 mb-7 md:mb-8 relative z-10">
            <div className="bg-white/[0.04] border border-white/10 rounded-2xl overflow-hidden flex flex-col hover:border-luxury-gold/40 transition-colors">
              <div className="relative h-56">
                <Image
                  src="/images/miches-eco-resort-villa-a-frame-piscina-privada.webp"
                  alt={lang === 'en' ? "1 to 3-bedroom A-Frame Eco-Villas with private pool at Miches Eco-Resort" : lang === 'fr' ? "Éco-Villas A-Frame 1 à 3 chambres avec piscine privée à Miches Eco-Resort" : "Eco-Villas A-Frame de 1 a 3 habitaciones con piscina privada en Miches Eco-Resort"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <span className="absolute top-4 left-4 bg-luxury-gold text-black text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded">
                  {lang === 'en' ? '1, 2 & 3 Bedrooms' : lang === 'fr' ? '1, 2 & 3 Chambres' : '1, 2 y 3 Habitaciones'}
                </span>
              </div>
              <div className="p-6 md:p-7 flex-grow flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-luxury-gold mb-2">
                    {lang === 'en' ? 'A-Frame Ecological Villas' : lang === 'fr' ? 'Éco-Villas A-Frame Privatives' : 'Eco-Villas Ecológicas A-Frame'}
                  </h3>
                  <p className="text-gray-300 text-sm md:text-base leading-relaxed">
                    {lang === 'en'
                      ? 'Standalone architectural eco-villas immersed in tropical gardens with private plunge pool, natural wood deck, and optional management by a luxury hotel brand under the Wellness & Eco-Resort concept.'
                      : lang === 'fr'
                      ? 'Villas écologiques indépendantes immergées dans des jardins tropicaux avec piscine privée, deck en bois naturel et gestion optionnelle par une chaîne hôtelière de luxe selon le concept Wellness & Éco-Resort.'
                      : 'Villas ecológicas independientes inmersas en jardines tropicales con piscina privada, deck de madera y operación opcional por una cadena hotelera de lujo bajo el concepto Wellness & Eco-Resort.'}
                  </p>
                </div>
                <ul className="space-y-2 text-sm text-gray-200">
                  <li className="flex items-center gap-2"><FaCheckCircle className="text-luxury-gold shrink-0" /> {lang === 'en' ? 'Configurations from 1 to 3 bedrooms' : lang === 'fr' ? 'Configurations de 1 à 3 chambres' : 'Tipologías desde 1 hasta 3 habitaciones'}</li>
                  <li className="flex items-center gap-2"><FaCheckCircle className="text-luxury-gold shrink-0" /> {lang === 'en' ? 'Eligible for 6%–12% est. annual Hotel Pool + 1 month/year personal stay' : lang === 'fr' ? 'Éligibles au Pool Hôtelier 6%–12%/an estimé + 1 mois d\'usage/an' : 'Elegibles para Pool Hotelero (6%–12% anual estimado) + 1 mes de uso al año'}</li>
                </ul>
              </div>
            </div>

            <div className="bg-white/[0.04] border border-white/10 rounded-2xl overflow-hidden flex flex-col hover:border-luxury-gold/40 transition-colors">
              <div className="relative h-56">
                <Image
                  src="/images/miches-eco-resort-boutique-hotel-entorno.webp"
                  alt={lang === 'en' ? "Boutique Hotel apartment-style suites with rooftop jacuzzis and paddle courts" : lang === 'fr' ? "Suites hôtelières type appartement du Boutique-Hôtel avec jacuzzis rooftop et padel" : "Suites Hoteleras tipo apartamento en el Boutique Hotel de Miches Eco-Resort"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <span className="absolute top-4 left-4 bg-luxury-gold text-black text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded">
                  {lang === 'en' ? 'Condo-Hotel Suites' : lang === 'fr' ? 'Suites Condo-Hôtel' : 'Suites Tipo Apartamento'}
                </span>
              </div>
              <div className="p-6 md:p-7 flex-grow flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-luxury-gold mb-2">
                    {lang === 'en' ? 'Boutique Hotel Suites (Apartment Style)' : lang === 'fr' ? 'Suites Hôtelières (Type Appartement)' : 'Suites Hoteleras Tipo Apartamento'}
                  </h3>
                  <p className="text-gray-300 text-sm md:text-base leading-relaxed">
                    {lang === 'en'
                      ? 'Turnkey luxury suites inside the Boutique Hotel featuring panoramic rooftop decks, jacuzzis, paddle tennis, direct Wellness & Spa access, and five-star hands-free hotel management.'
                      : lang === 'fr'
                      ? 'Suites clé en main au cœur du Boutique-Hôtel avec terrasses panoramiques, jacuzzis, padel, accès direct au Wellness & Spa et gestion hôtelière 5 étoiles 100 % passive.'
                      : 'Suites llave en mano dentro del Boutique Hotel con rooftop panorámico, jacuzzis, canchas de pádel, acceso directo al santuario Wellness & Spa y operación hotelera cinco estrellas 100% pasiva.'}
                  </p>
                </div>
                <ul className="space-y-2 text-sm text-gray-200">
                  <li className="flex items-center gap-2"><FaCheckCircle className="text-luxury-gold shrink-0" /> {lang === 'en' ? 'Projected entry investment starting around US$150,000' : lang === 'fr' ? 'Ticket d\'entrée prévu autour de 150 000 $US' : 'Ticket de entrada previsto desde US$150,000 promedio'}</li>
                  <li className="flex items-center gap-2"><FaCheckCircle className="text-luxury-gold shrink-0" /> {lang === 'en' ? 'Operated by a luxury hotel brand · 10% / 40% / 50% payment plan' : lang === 'fr' ? 'Opéré par une chaîne hôtelière de luxe · Plan 10% / 40% / 50%' : 'Operación por cadena hotelera de lujo · Plan 10% / 40% / 50%'}</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Payment Plan Visual Breakdown */}
          <div className="bg-black/70 border border-luxury-gold/30 rounded-2xl p-5 md:p-7 mb-7 relative z-10">
            <h3 className="text-center text-lg md:text-xl font-serif font-bold text-white uppercase tracking-wider mb-6">
              {lang === 'en'
                ? 'Structured Investor Payment Plan (Projected for 2027 Launch)'
                : lang === 'fr'
                ? 'Plan de Paiement Structuré (Prévu pour le Lancement 2027)'
                : 'Facilidad de Pagos Proyectada · Lanzamiento 2027'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-zinc-900/90 border-t-4 border-luxury-gold rounded-xl p-5 text-center">
                <p className="text-4xl font-serif font-bold text-luxury-gold">10%</p>
                <p className="text-white font-bold uppercase tracking-wider text-sm mt-1">
                  {lang === 'en' ? 'Down Payment' : lang === 'fr' ? 'Acompte Initial' : 'Inicial'}
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  {lang === 'en' ? 'Lock your Phase Zero founder price & preferred unit location at launch.' : lang === 'fr' ? 'Bloquez votre prix Fondateur et votre emplacement au lancement 2027.' : 'Asegura tu unidad y ubicación preferencial en el Masterplan al abrir ventas 2027.'}
                </p>
              </div>
              <div className="bg-zinc-900/90 border-t-4 border-luxury-gold/80 rounded-xl p-5 text-center">
                <p className="text-4xl font-serif font-bold text-luxury-gold">40%</p>
                <p className="text-white font-bold uppercase tracking-wider text-sm mt-1">
                  {lang === 'en' ? 'During Construction' : lang === 'fr' ? 'Pendant la Construction' : 'Durante la Construcción'}
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  {lang === 'en' ? 'Flexible milestone installments aligned with build progress.' : lang === 'fr' ? 'Échéances flexibles alignées sur l\'avancement des travaux.' : 'Cuotas flexibles y escalonadas durante el desarrollo de la obra.'}
                </p>
              </div>
              <div className="bg-zinc-900/90 border-t-4 border-emerald-400 rounded-xl p-5 text-center">
                <p className="text-4xl font-serif font-bold text-emerald-400">50%</p>
                <p className="text-white font-bold uppercase tracking-wider text-sm mt-1">
                  {lang === 'en' ? 'Upon Delivery' : lang === 'fr' ? 'À la Livraison' : 'Contra Entrega'}
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  {lang === 'en' ? 'Final balance when receiving your finished villa or suite.' : lang === 'fr' ? 'Solde final à la remise des clés de votre villa ou suite.' : 'Balance final al recibir tu propiedad lista para operar en el hotel o disfrutar.'}
                </p>
              </div>
            </div>
          </div>

          {/* Magnetic Mid-Page CTA */}
          <div className="text-center relative z-10 space-y-4">
            <p className="text-gray-200 text-base md:text-lg max-w-2xl mx-auto">
              {lang === 'en'
                ? 'Units facing the Mojica River and Phase Zero launch pricing (est. US$150K–$300K) will be allocated strictly in order of VIP Waitlist registration.'
                : lang === 'fr'
                ? 'Les emplacements face à la rivière Mójica et les prix de lancement Liste Zéro (150k–300k $US) seront attribués par ordre strict d\'inscription en Liste d\'Attente VIP.'
                : 'Las ubicaciones preferenciales frente al Río Mójica y los precios de Lista Cero (US$150,000–US$300,000 previstos) se asignarán por estricto orden de inscripción.'}
            </p>
            <a
              href="#lista-de-espera-vip"
              className="inline-flex items-center gap-3 bg-gradient-to-r from-[#C9AE5D] via-[#E8D284] to-[#C9AE5D] text-black font-extrabold uppercase tracking-wider text-sm md:text-base px-8 py-4 rounded-xl shadow-[0_10px_30px_rgba(201,174,93,0.35)] hover:brightness-110 transition-all"
            >
              <FaCrown />
              <span>
                {lang === 'en'
                  ? 'Reserve My Priority Spot on the 2027 Waitlist'
                  : lang === 'fr'
                  ? "Réserver Ma Place Prioritaire — Liste d'Attente 2027"
                  : 'Reservar Mi Lugar en la Lista de Espera VIP 2027'}
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* Section 6: Zig-Zag Right - Hotel & Investment — Imagen #10 (Acceso, Recepción Boutique Hotel y Carritos) */}
      <section className="py-7 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col-reverse lg:flex-row items-center gap-6 md:gap-10">
          <div className="w-full lg:w-1/2 space-y-6 md:space-y-8">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-luxury-gold uppercase tracking-wider leading-tight">
              {lang === 'en' ? '🏨 Five-Star Hospitality + Smart Investment' : lang === 'fr' ? '🏨 Hôtellerie 5 Étoiles + Investissement' : '🏨 Hotelería de Lujo + Inversión'}
            </h2>
            <ReadMore
              moreText={readMoreLabel}
              lessText={readLessLabel}
              preview={
                <p className="text-gray-300 text-lg leading-relaxed">
                  {lang === 'en' ? 'Beyond being a restorative sanctuary to unwind and reconnect, Miches Eco-Resort is structured under a Pool Condo-Hotel & Residential Resort model operated by a luxury hotel brand under a holistic Wellness & Eco-Resort concept.' : lang === 'fr' ? 'Au-delà d\'être un sanctuaire régénérateur pour se ressourcer, Miches Eco-Resort est structuré selon un modèle Pool Condo-Hôtel & Resort Résidentiel opéré par une chaîne hôtelière de luxe sous le concept Wellness & Éco-Resort.' : 'Además de ser un santuario para vivir y desconectarse, Miches Eco-Resort ha sido concebido bajo un modelo Pool Condo-Hotel y Resort Residencial operado por una cadena hotelera de lujo bajo el concepto Wellness & Eco-Resort.'}
                </p>
              }
            >
              <div className="bg-dark-gray p-6 rounded-lg border-l-4 border-luxury-gold mt-6">
                <h3 className="text-2xl font-bold text-white mb-4">
                  {lang === 'en' ? '🔑 Luxury Hotel Pool Program' : lang === 'fr' ? '🔑 Programme Pool Condo-Hôtel' : '🔑 Sistema Pool Condo-Hotel'}
                </h3>
                <p className="text-gray-300 mb-4">{lang === 'en' ? 'Owners who entrust their unit to the luxury hotel brand enjoy:' : lang === 'fr' ? 'Les propriétaires confiant leur unité à la chaîne hôtelière de luxe bénéficient de :' : 'Los propietarios que elijan delegar la gestión a la cadena hotelera de lujo disfrutarán de:'}</p>
                <ul className="space-y-3 text-gray-300 pl-4 border-l border-white/10 ml-2">
                  <li className="flex items-start gap-2"><span className="text-luxury-gold font-bold">✓</span> {lang === 'en' ? 'Estimated annual return between 6% and 12% in USD.' : lang === 'fr' ? 'Rentabilité annuelle estimée entre 6 % et 12 % en USD.' : 'Rentabilidad anual estimada entre el 6% y el 12% en dólares (USD).'}</li>
                  <li className="flex items-start gap-2"><span className="text-luxury-gold font-bold">✓</span> {lang === 'en' ? '1 full month (30 days) of personal owner enjoyment every year.' : lang === 'fr' ? '1 mois complet (30 jours) d\'utilisation personnelle chaque année.' : 'Uso personal de tu propiedad durante 1 mes completo cada año.'}</li>
                  <li className="flex items-start gap-2"><span className="text-luxury-gold font-bold">✓</span> {lang === 'en' ? '100% hands-free international distribution, five-star guest service, maintenance, and curated Wellness & Eco-Resort experiences.' : lang === 'fr' ? 'Distribution internationale, service 5 étoiles, entretien et expériences Wellness & Éco-Resort gérés à 100 %.' : 'Operación cinco estrellas sin complicaciones: comercialización internacional, recepción, mantenimiento y curaduría de experiencias Wellness & Eco-Resort.'}</li>
                  <li className="flex items-start gap-2"><span className="text-luxury-gold font-bold">✓</span> {lang === 'en' ? 'Optional participation — keep full residential flexibility if preferred.' : lang === 'fr' ? 'Participation optionnelle — conservez votre liberté résidentielle si vous le souhaitez.' : 'Adhesión opcional para propietarios que deseen delegar la renta al hotel.'}</li>
                </ul>
              </div>

              <div className="bg-red-900/20 border border-red-500/30 p-6 rounded-lg mt-8">
                <p className="text-white font-bold text-sm uppercase tracking-widest mb-2 flex items-center gap-2">
                  <span>⚠️</span> {lang === 'en' ? 'Note for Investors' : lang === 'fr' ? 'Note aux Investisseurs' : 'Nota para Inversionistas'}
                </p>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {lang === 'en' ? 'To ensure financial stability, asset protection, and seamless international transactions, pre-sale prices (est. US$150,000–US$300,000) and Hotel Pool return projections are structured exclusively in US Dollars (USD). Projected returns and specifications are indicative during the 2027 design phase.' : lang === 'fr' ? 'Afin de garantir stabilité financière, protection patrimoniale et simplicité des transactions internationales, les prix de prévente (150 000–300 000 $US estimés) et projections de rendement du Pool Hôtelier sont établis exclusivement en dollars américains (USD). Les données sont indicatives en phase de conception 2027.' : 'Con el fin de garantizar la máxima estabilidad financiera, protección patrimonial y facilidad en transacciones internacionales, los precios previstos (US$150,000–US$300,000 promedio) y proyecciones de retorno del Pool Hotelero se estructuran exclusivamente en Dólares Estadounidenses (USD). Valores referenciales sujetos a definición final en el lanzamiento 2027.'}
                </p>
              </div>
            </ReadMore>
          </div>
          <div className="w-full lg:w-1/2 relative h-[320px] sm:h-[420px] lg:h-[520px] rounded-xl overflow-hidden shadow-2xl border border-luxury-gold/30">
            <Image
              src="/images/miches-eco-resort-acceso-recepcion-boutique.webp"
              alt={
                lang === 'en'
                  ? "Miches Eco-Resort controlled main entrance, luxury boutique hotel reception, electric golf carts and general parking"
                  : lang === 'fr'
                  ? "Entrée principale sécurisée, réception du boutique-hôtel de luxe, voiturettes électriques et parking général de Miches Eco-Resort"
                  : "Acceso principal controlado, recepción del Boutique Hotel, carritos eléctricos y parqueo general de Miches Eco-Resort"
              }
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover hover:scale-105 transition-transform duration-700"
            />
          </div>
        </div>
      </section>

      {/* Section 7: Developer & Current Phase */}
      <section className="py-7 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
          <div className="space-y-4 md:space-y-6">
            <h2 className="text-3xl font-serif font-bold text-white uppercase tracking-wider text-center md:text-left">
              {lang === 'en' ? '🏗️ Developed By:' : lang === 'fr' ? '🏗️ Développé Par :' : '🏗️ Desarrollado Por:'}
            </h2>
            <div className="flex flex-row items-center justify-center md:justify-start gap-4 sm:gap-8 mb-6 bg-white/5 p-4 rounded-xl w-full sm:w-fit mx-auto md:mx-0">
              <Image src="/images/logo-pci-investments-gold.webp" alt="Punta Cana Investments" width={160} height={80} className="object-contain drop-shadow-md w-[110px] sm:w-[160px]" />
              <div className="h-10 sm:h-16 w-px bg-luxury-gold/30 shrink-0"></div>
              <Image src="/images/logo-pci-construction-gold.webp" alt="PCI Construction Group" width={160} height={80} className="object-contain drop-shadow-md w-[110px] sm:w-[160px]" />
            </div>
            <ReadMore
              moreText={readMoreLabel}
              lessText={readLessLabel}
              preview={
                <p className="text-gray-300 text-lg leading-relaxed">
                  {lang === 'en' ? 'This future project will be jointly developed by Punta Cana Investments and PCI CONSTRUCTION GROUP PUNTA CANA, companies focused on the development of modern, sustainable, and high architectural value projects in the Dominican Republic.' : lang === 'fr' ? 'Ce futur projet sera développé conjointement par Punta Cana Investments et PCI CONSTRUCTION GROUP PUNTA CANA, des entreprises axées sur le développement de projets modernes, durables et à haute valeur architecturale en République Dominicaine.' : 'Este futuro proyecto será desarrollado conjuntamente por Punta Cana Investments y PCI CONSTRUCTION GROUP PUNTA CANA, empresas enfocadas en el desarrollo de proyectos modernos, sostenibles y de alto valor arquitectónico en la República Dominicana.'}
                </p>
              }
            >
              <div className="mt-4">
                <p className="text-white font-bold mb-4">{lang === 'en' ? 'The corporate vision is to create spaces that perfectly combine:' : lang === 'fr' ? 'La vision de l\'entreprise est de créer des espaces qui combinent parfaitement :' : 'La visión corporativa es crear espacios que combinen a la perfección:'}</p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-gray-300"><span className="text-luxury-gold">✓</span> {lang === 'en' ? 'Design and Innovation' : lang === 'fr' ? 'Design et Innovation' : 'Diseño e Innovación'}</li>
                  <li className="flex items-center gap-3 text-gray-300"><span className="text-luxury-gold">✓</span> {lang === 'en' ? 'Strict Construction Quality' : lang === 'fr' ? 'Qualité de Construction Stricte' : 'Calidad Constructiva Estricta'}</li>
                  <li className="flex items-center gap-3 text-gray-300"><span className="text-luxury-gold">✓</span> {lang === 'en' ? 'Absolute Respect for Nature' : lang === 'fr' ? 'Respect Absolu de la Nature' : 'Respeto Absoluto a la Naturaleza'}</li>
                  <li className="flex items-center gap-3 text-gray-300"><span className="text-luxury-gold">✓</span> {lang === 'en' ? 'Five-Star Luxury Hospitality under the Wellness & Eco-Resort Concept' : lang === 'fr' ? 'Hôtellerie de Luxe 5 Étoiles sous le Concept Wellness & Éco-Resort' : 'Hotelería de Lujo 5 Estrellas bajo el Concepto Wellness & Eco-Resort'}</li>
                  <li className="flex items-center gap-3 text-gray-300"><span className="text-luxury-gold">✓</span> {lang === 'en' ? 'High Long-Term Capital Appreciation' : lang === 'fr' ? 'Haute Plus-Value à Long Terme' : 'Alto Valor y Plusvalía de Inversión'}</li>
                </ul>
              </div>
            </ReadMore>
          </div>
          <div className="bg-dark-gray p-6 sm:p-8 md:p-10 rounded-2xl relative overflow-hidden mt-8 md:mt-0 border border-luxury-gold/20">
            <div className="absolute top-0 right-0 w-32 h-32 bg-luxury-gold/10 rounded-full blur-3xl"></div>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-luxury-gold uppercase tracking-wider mb-6 md:mb-8 text-center md:text-left">
              {lang === 'en' ? '🚧 Design Phase → 2027 Launch' : lang === 'fr' ? '🚧 Phase Design → Lancement 2027' : '🚧 Fase de Diseño → Lanzamiento 2027'}
            </h2>
            <p className="text-gray-300 mb-4 md:mb-6 text-base md:text-lg text-center md:text-left">{lang === 'en' ? 'We are currently actively working on:' : lang === 'fr' ? 'Nous travaillons actuellement activement sur :' : 'Actualmente nos encontramos trabajando activamente en:'}</p>
            <ul className="space-y-3 text-gray-200 mb-8 list-disc pl-5">
              <li>{lang === 'en' ? 'Final Project Master Plan (64 Eco-Villas + Boutique Hotel)' : lang === 'fr' ? 'Plan Directeur Final (64 Éco-Villas + Boutique-Hôtel)' : 'Diseño maestro definitivo (64 Eco-Villas + Boutique Hotel)'}</li>
              <li>{lang === 'en' ? 'Architectural engineering for 1, 2 & 3-bedroom villas and suites' : lang === 'fr' ? 'Ingénierie architecturale des villas 1 à 3 chambres et suites' : 'Desarrollo arquitectónico de eco-villas (1 a 3 hab.) y suites hoteleras'}</li>
              <li>{lang === 'en' ? 'Ecological integration, organic orchards & environmental preservation' : lang === 'fr' ? 'Intégration écologique, vergers biologiques et préservation environnementale' : 'Integración ecológica, huertos orgánicos y mitigación ambiental'}</li>
              <li>{lang === 'en' ? 'Luxury hotel brand structuring under the Wellness & Eco-Resort Pool model' : lang === 'fr' ? 'Structuration avec une chaîne hôtelière de luxe selon le concept Wellness & Éco-Resort' : 'Estructuración con cadena hotelera de lujo bajo el concepto Wellness & Eco-Resort'}</li>
              <li>{lang === 'en' ? 'Urban, legal, and land sustainability permitting ahead of 2027 sales' : lang === 'fr' ? 'Permis d\'urbanisme, juridique et durabilité en vue des ventes 2027' : 'Estudios urbanísticos, permisología y sostenibilidad rumbo a ventas 2027'}</li>
            </ul>
            <div className="bg-white/5 p-4 rounded-lg border border-luxury-gold/30">
              <p className="text-luxury-gold font-bold italic mb-2 text-sm uppercase tracking-widest">
                {lang === 'en' ? 'VIP Waitlist members receive first:' : lang === 'fr' ? 'Les inscrits Liste d\'Attente VIP reçoivent en priorité :' : 'Los inscritos en la Lista de Espera VIP recibirán primero:'}
              </p>
              <p className="text-gray-300 text-sm">
                {lang === 'en' ? 'Official 3D walkthroughs, final floorplans (1–3 bed villas & hotel suites), Founder Zero Price List (est. US$150K–$300K), 10/40/50 payment schedule, and priority unit reservation before the 2027 public opening.' : lang === 'fr' ? 'Visites 3D officielles, plans finaux (villas 1–3 ch. & suites), Liste de Prix Fondateur Zéro (150k–300k $US estimés), échéancier 10/40/50 et réservation prioritaire avant l\'ouverture publique 2027.' : 'Recorridos 3D oficiales, planos definitivos (villas 1–3 hab. y suites), Lista de Precios Cero (US$150,000–US$300,000 previstos), plan 10/40/50 y elección prioritaria de unidad antes del lanzamiento público 2027.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* VIP Waitlist 2027 Registration Section */}
      <section id="lista-de-espera-vip" className="scroll-mt-20 py-7 md:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="bg-gradient-to-br from-zinc-900 to-black border border-luxury-gold/40 rounded-2xl md:rounded-3xl p-5 sm:p-8 md:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-luxury-gold/10 rounded-full blur-3xl hidden md:block"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-luxury-gold/5 rounded-full blur-3xl hidden md:block"></div>

          <div className="text-center mb-7 md:mb-9 relative z-10">
            <div className="inline-flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full bg-luxury-gold/15 text-luxury-gold mb-4 border border-luxury-gold/40 shadow-lg">
              <FaLock className="text-lg md:text-xl" />
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-serif font-bold text-white mb-4 uppercase tracking-wider leading-tight">
              {lang === 'en' ? 'VIP Priority Waitlist:' : lang === 'fr' ? "Liste d'Attente VIP :" : 'Lista de Espera VIP:'}{' '}
              <br className="hidden sm:block" />
              <span className="text-luxury-gold">
                {lang === 'en' ? '2027 Pre-Launch Access' : lang === 'fr' ? 'Accès Pré-Lancement 2027' : 'Pre-Lanzamiento 2027'}
              </span>
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed">
              {lang === 'en'
                ? 'In luxury real estate, the greatest capital appreciation belongs to those who enter first. Register your preferred unit type and quantity today to receive first-choice access before the 2027 international launch.'
                : lang === 'fr'
                ? 'En immobilier de prestige, la plus forte plus-value appartient aux premiers arrivés. Indiquez dès aujourd\'hui le type et le nombre d\'unités souhaités pour accéder en priorité avant le lancement international 2027.'
                : 'En bienes raíces de lujo, la mayor plusvalía pertenece a quienes entran primero. Registra hoy el tipo y cantidad de unidades de tu interés y obtén acceso prioritario antes del lanzamiento oficial en 2027.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8 relative z-10">
            <div className="bg-black/40 p-6 md:p-7 rounded-xl border border-white/10 hover:border-luxury-gold/40 transition-colors">
              <div className="text-luxury-gold text-3xl mb-3">🏷️</div>
              <h3 className="text-white font-bold text-lg mb-2 uppercase tracking-wider">{lang === 'en' ? 'Founder Zero Pricing' : lang === 'fr' ? 'Tarifs Liste Zéro' : 'Precios Lista Cero'}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                {lang === 'en' ? 'Early-bird access to entry pricing estimated between US$150,000 and US$300,000 with 10% / 40% / 50% payment terms.' : lang === 'fr' ? 'Accès prioritaire aux tarifs de lancement estimés entre 150 000 et 300 000 $US avec plan de paiement 10% / 40% / 50%.' : 'Acceso preferencial a la lista de precios de lanzamiento prevista entre US$150,000 y US$300,000 con plan 10% / 40% / 50%.'}
              </p>
            </div>
            <div className="bg-black/40 p-6 md:p-7 rounded-xl border border-white/10 hover:border-luxury-gold/40 transition-colors">
              <div className="text-luxury-gold text-3xl mb-3">🗺️</div>
              <h3 className="text-white font-bold text-lg mb-2 uppercase tracking-wider">{lang === 'en' ? 'Master Plan First Pick' : lang === 'fr' ? 'Choix Prioritaire' : 'Elección de Ubicación'}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                {lang === 'en' ? 'First choice on Mojica Riverfront eco-villas (1–3 bedrooms) or Boutique Hotel suites near the Clubhouse & Spa.' : lang === 'fr' ? 'Premier choix sur les éco-villas face à la rivière Mójica (1–3 ch.) ou les suites du Boutique-Hôtel près du Spa.' : 'Prioridad para elegir eco-villas frente al Río Mójica (1 a 3 hab.) o suites del Boutique Hotel junto a Casa Club y Spa.'}
              </p>
            </div>
            <div className="bg-black/40 p-6 md:p-7 rounded-xl border border-white/10 hover:border-luxury-gold/40 transition-colors">
              <div className="text-luxury-gold text-3xl mb-3">📊</div>
              <h3 className="text-white font-bold text-lg mb-2 uppercase tracking-wider">{lang === 'en' ? '6%–12% Hotel Pool Dossier' : lang === 'fr' ? 'Dossier Pool 6%–12%' : 'Dossier Pool 6%–12%'}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                {lang === 'en' ? 'Receive projected USD cash-flow scenarios, luxury hotel brand operation details under the Wellness & Eco-Resort concept, and 1-month/year owner stay benefits.' : lang === 'fr' ? 'Recevez les projections financières en USD, les détails de gestion par une chaîne hôtelière de luxe (concept Wellness & Éco-Resort) et l\'usage personnel d\'un mois/an.' : 'Recibe proyecciones financieras en USD, detalles de operación por cadena hotelera de lujo bajo el concepto Wellness & Eco-Resort y el beneficio de 1 mes de uso anual.'}
              </p>
            </div>
          </div>

          {showFounderForm && (
            <div className="max-w-3xl mx-auto bg-black/70 p-5 sm:p-8 md:p-10 rounded-2xl border border-luxury-gold/45 shadow-2xl relative z-10">
              <div className="text-center mb-8">
                <h3 className="text-2xl md:text-3xl font-serif font-bold text-white uppercase tracking-wider mb-3">
                  {lang === 'en'
                    ? 'Register Your Interest — 2027 VIP Waitlist'
                    : lang === 'fr'
                    ? "Inscrivez Votre Intérêt — Liste d'Attente VIP 2027"
                    : 'Inscríbete en la Lista de Espera VIP 2027'}
                </h3>
                <div className="inline-block bg-luxury-gold/15 border border-luxury-gold/50 px-4 py-2 rounded-full">
                  <p className="text-luxury-gold text-xs md:text-sm font-bold tracking-widest uppercase flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-luxury-gold animate-pulse"></span>
                    {lang === 'en'
                      ? 'Select your preferred Eco-Villa (1–3 Bed) or Hotel Suite & quantity below'
                      : lang === 'fr'
                      ? 'Choisissez votre Éco-Villa (1–3 Ch.) ou Suite Hôtelière et le nombre d\'unités'
                      : 'Elige tu Eco-Villa (1–3 Hab.) o Suite Hotelera y cantidad de unidades'}
                  </p>
                </div>
              </div>
              <FounderInvestmentForm
                dict={dict.contact.form}
                lang={lang}
              />
            </div>
          )}
        </div>
      </section>

      {/* Verified SEO + GEO FAQ Accordion */}
      <section data-miches-faq-section="true" className="py-7 md:py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-luxury-gold mb-6 uppercase tracking-wider text-center">
          {lang === 'en'
            ? 'Frequently Asked Questions — Miches Eco-Resort 2027'
            : lang === 'fr'
            ? 'Questions Fréquentes — Miches Eco-Resort 2027'
            : 'Preguntas Frecuentes — Miches Eco-Resort 2027'}
        </h2>
        <div className="space-y-3">
          {faqItems.map((item, idx) => (
            <details
              key={idx}
              open={idx === 0}
              className="group rounded-xl border border-white/10 bg-white/5 px-5 py-4 open:border-luxury-gold/40 open:bg-white/[0.07] transition-colors"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-semibold text-white text-base">
                <span>{item.q}</span>
                <span className="text-luxury-gold text-xl leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-gray-300 leading-relaxed text-sm md:text-base border-t border-white/10 pt-3">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {extraProjects.length > 0 && (
        <section data-extra-future-projects="true" className="py-7 md:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-luxury-gold uppercase tracking-[0.25em] text-xs font-bold">
              {lang === "en" ? "Pipeline & Zero List" : lang === "fr" ? "Pipeline & Liste Zéro" : "Pipeline y Lista Cero"}
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-2">
              {lang === "en" ? "Additional Upcoming Developments" : lang === "fr" ? "Autres Projets à Venir" : "Próximos Desarrollos Adicionales"}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {extraProjects.map((proj: any) => {
              const rawProjImg = String(proj.image || "").trim();
              const safeProjImg = !rawProjImg || rawProjImg.includes("miches-eco-resort-main.jpg") ? PORTADA_WEBP : rawProjImg;
              const pImg = resolvePhase7MediaUrl(safeProjImg, PORTADA_WEBP);
              return (
                <div key={proj.slug} className="bg-dark-gray border border-white/10 overflow-hidden rounded-sm">
                  <div className="relative h-60">
                    <Image
                      src={pImg}
                      unoptimized={pImg.startsWith("http://127.0.0.1:8110")}
                      alt={proj.title?.[lang] || proj.title?.es || proj.slug}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-luxury-gold text-black text-xs font-bold uppercase px-3 py-1">
                      {proj.stage_badge?.[lang] || proj.stage_badge?.es || "Lista Cero"}
                    </div>
                    <div className="absolute bottom-3 right-3 bg-black/80 text-white text-xs font-semibold px-3 py-1">
                      {proj.location} · {proj.estimated_launch}
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-serif font-bold text-white mb-2">
                      {proj.title?.[lang] || proj.title?.es}
                    </h3>
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {proj.summary?.[lang] || proj.summary?.es}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <Footer dict={dict} lang={lang} />
    </main>
  );
}
