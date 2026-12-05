import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import PropertyListings from "@/components/home/PropertyListings";
import { getDictionary } from "@/dictionaries/get-dictionary";
import { Property, properties as localProperties } from "@/data/properties";
import { client } from "@/sanity/lib/client";
import { PROPERTIES_QUERY } from "@/sanity/lib/queries";
import { mapSanityProperty } from "@/sanity/lib/mappers";
import {
  fetchLocalSandboxCatalog,
  fetchLocalSandboxWebManager,
  getCleanPreviewFlags,
  mapWebManagerLocations,
} from "@/lib/localSandbox";
import {
  buildInternationalHreflang,
  buildSocialOgImageUrl,
  getOpenGraphLocales,
  INTERNATIONAL_AREA_SERVED,
  OFFICIAL_SOCIAL_SAME_AS,
  type SiteLang,
} from "@/lib/seoInternational";
import {
  buildLocationSeoBundle,
  computeLocationZoneCounts,
  getSubzonesForDestination,
  matchesLocationAndZone,
} from "@/lib/locationTaxonomy";
import { stripCatalogProperties } from "@/lib/stripCatalogProperty";

export const dynamic = "force-dynamic";

async function loadCatalogProperties(
  cleanPreview: Awaited<ReturnType<typeof getCleanPreviewFlags>>
): Promise<{
  properties: Property[];
  wm: Awaited<ReturnType<typeof fetchLocalSandboxWebManager>>;
}> {
  const [sandboxData, wm] = await Promise.all([
    fetchLocalSandboxCatalog(cleanPreview),
    fetchLocalSandboxWebManager(cleanPreview),
  ]);
  if (sandboxData) {
    const sorted = [...sandboxData.properties].sort(
      (a, b) => (a.catalog_position ?? 999999) - (b.catalog_position ?? 999999)
    ) as unknown as Property[];
    return { properties: sorted, wm };
  }

  let rawProperties: any[] = [];
  try {
    rawProperties = await client.fetch(PROPERTIES_QUERY);
  } catch {
    rawProperties = [];
  }
  const fetched = (rawProperties || [])
    .map(mapSanityProperty)
    .filter((p: any): p is Property => Boolean(p && p.slug));
  const localMap = new Map(localProperties.map((p) => [p.id, p]));
  const united = fetched.map((p) => {
    const local = localMap.get(p.id);
    if (local) {
      localMap.delete(p.id);
      return local;
    }
    return p;
  });
  return { properties: [...united, ...Array.from(localMap.values())], wm };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: "es" | "en" | "fr"; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.puntacanainvestmentsrd.com").replace(/\/+$/, "");
  const cleanSlug = decodeURIComponent(String(slug || "")).trim().toLowerCase();
  const bundle = buildLocationSeoBundle(cleanSlug, lang);

  if (!bundle) {
    return {
      title: "Location Not Found | Punta Cana Investments",
      robots: { index: false, follow: false },
    };
  }

  const pageUrl = `${baseUrl}/${lang}/locations/${bundle.slug}`;
  const ogLocales = getOpenGraphLocales(lang);
  const ogImg = buildSocialOgImageUrl(bundle.heroImg, baseUrl);

  return {
    title: bundle.title,
    description: bundle.description,
    keywords: bundle.keywords,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: pageUrl,
      languages: buildInternationalHreflang(baseUrl, `/locations/${bundle.slug}`),
    },
    openGraph: {
      title: `${bundle.title} | Punta Cana Investments`,
      description: bundle.description,
      url: pageUrl,
      siteName: "Punta Cana Investments",
      locale: ogLocales.locale,
      alternateLocale: ogLocales.alternateLocale,
      type: "website",
      images: [
        {
          url: ogImg.url,
          secureUrl: ogImg.url,
          width: 1200,
          height: 630,
          type: ogImg.type,
          alt: bundle.h1,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${bundle.title} | Punta Cana Investments`,
      description: bundle.description,
      images: [ogImg.url],
    },
  };
}

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ lang: "es" | "en" | "fr"; slug: string }>;
}) {
  const { lang, slug } = await params;
  const l: SiteLang = lang === "en" ? "en" : lang === "fr" ? "fr" : "es";
  const cleanSlug = decodeURIComponent(String(slug || "")).trim().toLowerCase();

  const initialBundle = buildLocationSeoBundle(cleanSlug, l);
  if (!initialBundle) {
    notFound();
  }

  const dict = await getDictionary(l);
  const cleanPreview = await getCleanPreviewFlags();
  const { properties, wm } = await loadCatalogProperties(cleanPreview);

  const selectedLocation = initialBundle.parentSlug;
  const selectedZone = initialBundle.kind === "subzone" ? initialBundle.slug : "all";
  const matchingProps = properties.filter((p) =>
    matchesLocationAndZone(p, selectedLocation, selectedZone)
  );
  const bundle = buildLocationSeoBundle(cleanSlug, l, matchingProps.length) || initialBundle;
  const zoneCounts = computeLocationZoneCounts(properties);
  const siblingSubzones = getSubzonesForDestination(selectedLocation);

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.puntacanainvestmentsrd.com").replace(/\/+$/, "");
  const pageUrl = `${baseUrl}/${l}/locations/${bundle.slug}`;

  const breadcrumbItems: Array<{ "@type": string; position: number; name: string; item: string }> = [
    {
      "@type": "ListItem",
      position: 1,
      name: l === "en" ? "Home" : l === "fr" ? "Accueil" : "Inicio",
      item: `${baseUrl}/${l}`,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: l === "en" ? "Locations" : l === "fr" ? "Emplacements" : "Ubicaciones",
      item: `${baseUrl}/${l}/locations`,
    },
  ];
  if (bundle.kind === "subzone") {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 3,
      name: bundle.parentLabel,
      item: `${baseUrl}/${l}/locations/${bundle.parentSlug}`,
    });
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 4,
      name: bundle.name,
      item: pageUrl,
    });
  } else {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 3,
      name: bundle.name,
      item: pageUrl,
    });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: breadcrumbItems,
      },
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        url: pageUrl,
        name: bundle.h1,
        description: bundle.editorial,
        inLanguage: l,
        keywords: bundle.keywords.join(", "),
        isPartOf: {
          "@id": `${baseUrl}/#website`,
        },
      },
      {
        "@type": "Place",
        "@id": `${pageUrl}#place`,
        name: bundle.kind === "subzone" ? `${bundle.name}, ${bundle.parentLabel}` : bundle.name,
        description: bundle.editorial,
        geo: {
          "@type": "GeoCoordinates",
          latitude: bundle.lat,
          longitude: bundle.lng,
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: bundle.parentLabel,
          addressCountry: "DO",
        },
        ...(bundle.kind === "subzone"
          ? {
              containedInPlace: {
                "@type": "Place",
                name: `${bundle.parentLabel}, Dominican Republic`,
              },
            }
          : {}),
      },
      {
        "@type": "RealEstateAgent",
        "@id": `${baseUrl}/#organization`,
        name: "Punta Cana Investments",
        url: baseUrl,
        telephone: "+1-829-408-4322",
        sameAs: OFFICIAL_SOCIAL_SAME_AS,
        availableLanguage: ["Spanish", "English", "French"],
        areaServed: INTERNATIONAL_AREA_SERVED,
      },
      ...(matchingProps.length > 0
        ? [
            {
              "@type": "ItemList",
              "@id": `${pageUrl}#itemlist`,
              numberOfItems: matchingProps.length,
              itemListElement: matchingProps.slice(0, 20).map((p, idx) => {
                const pSlug = typeof p.slug === "object" && p.slug !== null ? (p.slug as any).current : p.slug;
                return {
                  "@type": "ListItem",
                  position: idx + 1,
                  name: l === "en" ? p.titleEn || p.title : l === "fr" ? p.titleFr || p.title : p.titleEs || p.title,
                  url: `${baseUrl}/${l}/properties/${pSlug}`,
                };
              }),
            },
          ]
        : []),
    ],
  };

  return (
    <div className="min-h-screen bg-primary-black text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar
        dict={dict.nav}
        lang={l}
        servicesList={dict.sections.services.items.map((s: any) => ({ title: s.title, slug: s.slug }))}
        propertyTypes={dict.properties.types}
      />

      <main>
      {/* Luxury SEO Header & Crawlable Breadcrumbs + Subzone Links */}
      <section className="pt-28 pb-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center justify-center gap-2 text-xs uppercase tracking-widest text-gray-400 mb-5"
        >
          <Link href={`/${l}`} className="hover:text-luxury-gold transition-colors">
            {l === "en" ? "Home" : l === "fr" ? "Accueil" : "Inicio"}
          </Link>
          <span className="text-luxury-gold">/</span>
          <Link href={`/${l}/locations`} className="hover:text-luxury-gold transition-colors">
            {l === "en" ? "Locations" : l === "fr" ? "Emplacements" : "Ubicaciones"}
          </Link>
          {bundle.kind === "subzone" && (
            <>
              <span className="text-luxury-gold">/</span>
              <Link
                href={`/${l}/locations/${bundle.parentSlug}`}
                className="hover:text-luxury-gold transition-colors"
              >
                {bundle.parentLabel}
              </Link>
            </>
          )}
          <span className="text-luxury-gold">/</span>
          <span className="text-luxury-gold font-bold">{bundle.name}</span>
        </nav>

        <div className="text-center max-w-4xl mx-auto space-y-4">
          <span className="inline-block text-luxury-gold uppercase tracking-[0.22em] text-xs font-bold">
            {bundle.kind === "subzone"
              ? `${bundle.parentLabel} · ${l === "en" ? "Exclusive Community" : l === "fr" ? "Communauté Exclusive" : "Zona y Comunidad Exclusiva"}`
              : l === "en"
              ? "Dominican Republic Prime Real Estate"
              : l === "fr"
              ? "Immobilier de Prestige en République Dominicaine"
              : "Bienes Raíces de Lujo en República Dominicana"}
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white leading-tight">
            {bundle.h1}
          </h1>
          <div className="h-1 w-24 bg-luxury-gold mx-auto" />
          <p className="text-gray-300 text-sm sm:text-base md:text-lg leading-relaxed max-w-3xl mx-auto">
            {bundle.editorial}
          </p>
        </div>

        {/* Crawlable SEO Subzone Quick Links (Googlebot internal links + 1-tap user UX) */}
        {siblingSubzones.length > 0 && (
          <div
            data-seo-location-links="true"
            className="mt-7 flex flex-wrap items-center justify-center gap-2 max-w-5xl mx-auto"
          >
            <Link
              href={`/${l}/locations/${bundle.parentSlug}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                bundle.kind === "destination"
                  ? "bg-luxury-gold text-black border-luxury-gold"
                  : "bg-black/60 text-gray-300 border-white/15 hover:border-luxury-gold hover:text-luxury-gold"
              }`}
            >
              {l === "en" ? `All ${bundle.parentLabel}` : l === "fr" ? `Tout ${bundle.parentLabel}` : `Todo ${bundle.parentLabel}`}
              {(zoneCounts[bundle.parentSlug] || 0) > 0 ? ` (${zoneCounts[bundle.parentSlug]})` : ""}
            </Link>
            {siblingSubzones.map((z) => {
              const cnt = zoneCounts[z.slug] || 0;
              const isCurrent = bundle.slug === z.slug;
              return (
                <Link
                  key={z.slug}
                  href={`/${l}/locations/${z.slug}`}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    isCurrent
                      ? "bg-luxury-gold text-black border-luxury-gold"
                      : cnt > 0
                      ? "bg-black/75 text-white border-luxury-gold/35 hover:border-luxury-gold hover:text-luxury-gold"
                      : "bg-black/40 text-gray-400 border-white/10 hover:border-luxury-gold/45 hover:text-gray-200"
                  }`}
                >
                  {z.label[l]}
                  {cnt > 0 && (
                    <span className={`ml-1.5 text-[10px] font-bold ${isCurrent ? "text-black/80" : "text-luxury-gold"}`}>
                      ({cnt})
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive Cascading Catalog pre-filtered to this destination / subzone */}
      <h2 className="sr-only">
        {l === "en"
          ? `Available Properties in ${bundle.name}`
          : l === "fr"
          ? `Propriétés Disponibles à ${bundle.name}`
          : `Propiedades Disponibles en ${bundle.name}`}
      </h2>
      <PropertyListings
        hideSectionHeader={true}
        dict={dict.properties}
        lang={l}
        locations={
          wm
            ? mapWebManagerLocations(wm.locations, l, "show_in_property_filters")
            : dict.sections.locations.items
        }
        locationPlacements={wm?.placements?.location_placements || {}}
        initialFilters={{
          location: selectedLocation,
          zone: selectedZone,
        }}
        initialData={stripCatalogProperties(properties, l)}
      />
      </main>

      <Footer dict={{ footer: dict.footer }} lang={l} />
    </div>
  );
}
