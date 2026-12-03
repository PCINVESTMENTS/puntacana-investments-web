import {
  INTERNATIONAL_AREA_SERVED,
  OFFICIAL_SOCIAL_SAME_AS,
} from "@/lib/seoInternational";

export function LocalBusinessSchema({ lang }: { lang?: string }) {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://www.puntacanainvestmentsrd.com/#website",
        "url": "https://www.puntacanainvestmentsrd.com/",
        "name": "Punta Cana Investments",
        "description": lang === 'en' 
          ? "Luxury Real Estate & Exclusive Properties in Punta Cana, Cap Cana, and Puntacana Resort & Club, Dominican Republic." 
          : lang === 'fr'
          ? "Immobilier de luxe et propriétés exclusives à Punta Cana, Cap Cana et Puntacana Resort & Club, République dominicaine. Conseil francophone dédié au Québec, Canada, France, Martinique, Guadeloupe, Saint-Barthélemy, Saint-Martin, Suisse, Belgique et Monaco."
          : "Inmobiliaria de Lujo y Propiedades Exclusivas en Punta Cana, Cap Cana y Puntacana Resort & Club, República Dominicana.",
        "inLanguage": lang === 'en' ? ["en", "en-US", "en-CA", "en-GB"] : lang === 'fr' ? ["fr", "fr-CA", "fr-FR", "fr-MQ", "fr-GP", "fr-BL", "fr-MF", "fr-CH", "fr-BE", "fr-MC", "fr-LU"] : ["es", "es-DO", "es-US", "es-ES", "es-PR"]
      },
      {
        "@type": "RealEstateAgent",
        "@id": "https://www.puntacanainvestmentsrd.com/#organization",
        "name": "Punta Cana Investments",
        "url": "https://www.puntacanainvestmentsrd.com",
        "logo": "https://www.puntacanainvestmentsrd.com/images/og-home-luxury.webp",
        "image": "https://www.puntacanainvestmentsrd.com/images/og-home-luxury.webp",
        "description": lang === 'en' 
          ? "Premier Luxury Real Estate Agency offering oceanfront villas, golf estates, condos, and off-market investment properties in Punta Cana, Cap Cana, Puntacana Resort & Club, Bavaro, and Miches, Dominican Republic." 
          : lang === 'fr'
          ? "Agence immobilière de luxe francophone proposant des villas d'exception, résidences vue golf ou lac et opportunités hors marché à Punta Cana, Cap Cana, Puntacana Resort & Club, Bávaro et Miches, République dominicaine. Accompagnement privé pour les investisseurs du Québec, Canada, France, Martinique, Guadeloupe, Saint-Barthélemy, Saint-Martin, Suisse, Belgique et Monaco."
          : "Agencia de Bienes Raíces de lujo ofreciendo villas exclusivas, propiedades en Cap Cana y Puntacana Resort & Club, apartamentos en venta y oportunidades off-market en República Dominicana.",
        "telephone": "+1-829-408-4322",
        "email": "info@puntacanainvestmentsrd.com",
        "sameAs": OFFICIAL_SOCIAL_SAME_AS,
        "knowsLanguage": ["es", "en", "fr"],
        "availableLanguage": ["Spanish", "English", "French"],
        "contactPoint": [
          {
            "@type": "ContactPoint",
            "telephone": "+1-829-408-4322",
            "email": "info@puntacanainvestmentsrd.com",
            "contactType": "sales",
            "availableLanguage": ["Spanish", "English", "French"],
            "areaServed": ["DO", "CA", "FR", "MQ", "GP", "BL", "MF", "GF", "CH", "BE", "MC", "LU", "US", "GB", "ES", "PR", "MX", "CO", "PA"]
          }
        ],
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Punta Cana",
          "addressRegion": "La Altagracia",
          "addressCountry": "DO"
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 18.5820,
          "longitude": -68.4054
        },
        "areaServed": INTERNATIONAL_AREA_SERVED,
        "priceRange": "$$$"
      },
      {
        "@type": "GeneralContractor",
        "@id": "https://www.puntacanainvestmentsrd.com/#contractor",
        "name": "Punta Cana Investments - Constructora",
        "url": "https://www.puntacanainvestmentsrd.com/services",
        "logo": "https://www.puntacanainvestmentsrd.com/images/og-home-luxury.webp",
        "image": "https://www.puntacanainvestmentsrd.com/images/og-home-luxury.webp",
        "description": lang === 'en' 
          ? "Premier Construction and Development Company in Punta Cana. We build luxury villas, manage residential developments, and offer civil engineering and architectural services." 
          : lang === 'fr'
          ? "Entreprise de construction et de développement de premier plan à Punta Cana. Nous construisons des villas de luxe sur mesure, gérons des projets résidentiels et offrons des services d'architecture et de génie civil."
          : "Constructora y desarrolladora líder en Punta Cana. Especialistas en construcción de villas de lujo, desarrollo de proyectos, arquitectura e ingeniería civil.",
        "telephone": "+1-829-408-4322",
        "email": "info@puntacanainvestmentsrd.com",
        "availableLanguage": ["Spanish", "English", "French"],
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Punta Cana",
          "addressRegion": "La Altagracia",
          "addressCountry": "DO"
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 18.5820,
          "longitude": -68.4054
        },
        "areaServed": [
          "Punta Cana",
          "Cap Cana",
          "Puntacana Resort & Club",
          "Bávaro",
          "Miches",
          "República Dominicana"
        ],
        "priceRange": "$$$"
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
