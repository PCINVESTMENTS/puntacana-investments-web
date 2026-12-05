import { getDictionary } from "@/dictionaries/get-dictionary";
import Navbar from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import PropertyListings from "@/components/home/PropertyListings";
import { client } from "@/sanity/lib/client";
import { PROPERTIES_QUERY } from "@/sanity/lib/queries";
import { mapSanityProperty, normalizeLocation } from "@/sanity/lib/mappers";
import { Property, properties as localProperties } from "@/data/properties";
import {
    fetchLocalSandboxCatalog,
    fetchLocalSandboxWebManager,
    getCleanPreviewFlags,
    mapWebManagerLocations,
} from "@/lib/localSandbox";
import type { Metadata } from "next";
import {
    buildInternationalHreflang,
    buildSiteKeywords,
    getOpenGraphLocales,
} from "@/lib/seoInternational";
import { buildLocationSeoBundle } from "@/lib/locationTaxonomy";
import { stripCatalogProperties } from "@/lib/stripCatalogProperty";

// Instant real-time reflection in local sandbox mode
export const dynamic = "force-dynamic";

export async function generateMetadata({
    params,
    searchParams,
}: {
    params: Promise<{ lang: 'es' | 'en' | 'fr' }>;
    searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
    const { lang } = await params;
    const sp = searchParams ? await searchParams : {};
    const zoneSlug = typeof sp?.zone === "string" ? sp.zone.trim().toLowerCase() : "";
    const locSlug = typeof sp?.location === "string" ? sp.location.trim().toLowerCase() : "";
    const activeSeoSlug = zoneSlug && zoneSlug !== "all" ? zoneSlug : locSlug && locSlug !== "all" ? locSlug : "";
    const locBundle = activeSeoSlug ? buildLocationSeoBundle(activeSeoSlug, lang) : null;

    await getDictionary(lang);
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puntacanainvestmentsrd.com';
    const ogLocales = getOpenGraphLocales(lang);

    const title = locBundle
        ? locBundle.title
        : lang === 'en'
        ? "Properties for Sale in Punta Cana | Luxury Villas & Condos"
        : lang === 'fr'
        ? "Propriétés à Vendre à Punta Cana | Villas de Luxe, Cap Cana & Puntacana Resort"
        : "Propiedades en Venta en Punta Cana | Villas y Apartamentos de Lujo";

    const description = locBundle
        ? locBundle.description
        : lang === 'en'
        ? "Explore exclusive luxury villas, beachfront estates, and high-ROI condos in Punta Cana, Cap Cana, Puntacana Resort & Club, Bavaro, and Miches."
        : lang === 'fr'
        ? "Explorez nos villas de luxe, propriétés vue golf ou lac à Cap Cana, Puntacana Resort & Club et Bávaro. Conseil immobilier francophone dédié aux investisseurs du Québec, Canada, France, Martinique, Guadeloupe et Saint-Barthélemy."
        : "Explora villas de lujo, propiedades frente al mar, campos de golf y apartamentos de inversión en Punta Cana, Cap Cana, Puntacana Resort & Club, Bávaro y Miches.";

    const canonicalPath = locBundle ? `/locations/${locBundle.slug}` : "/properties";

    return {
        title: title,
        description,
        keywords: locBundle ? locBundle.keywords : buildSiteKeywords(lang, "properties"),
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
            url: `${baseUrl}/${lang}${canonicalPath}`,
            siteName: 'Punta Cana Investments',
            locale: ogLocales.locale,
            alternateLocale: ogLocales.alternateLocale,
            type: 'website',
            images: [
                {
                    url: `${baseUrl}/images/og-home-luxury.webp`,
                    width: 1200,
                    height: 630,
                    alt: title,
                },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title: `${title} | Punta Cana Investments`,
            description,
            images: [`${baseUrl}/images/og-home-luxury.webp`],
        },
        alternates: {
            canonical: `${baseUrl}/${lang}${canonicalPath}`,
            languages: buildInternationalHreflang(baseUrl, canonicalPath),
        }
    };
}

// Separate function for the component to keep it clean
export default async function PropertiesPage({
    params,
    searchParams
}: {
    params: Promise<{ lang: 'es' | 'en' | 'fr' }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const { lang } = await params;
    const resolvedSearchParams = await searchParams;
    const dict = await getDictionary(lang);

    // Local Isolated Properties Sandbox / CRM V2 Production Catalog (fetched in parallel)
    const cleanPreview = await getCleanPreviewFlags();
    const [sandboxData, wm] = await Promise.all([
        fetchLocalSandboxCatalog(cleanPreview),
        fetchLocalSandboxWebManager(cleanPreview),
    ]);
    if (sandboxData) {
        const properties = stripCatalogProperties(
            [...sandboxData.properties].sort(
                (a, b) => (a.catalog_position ?? 999999) - (b.catalog_position ?? 999999)
            ) as unknown as Property[],
            lang
        );
        const statusParam = typeof resolvedSearchParams?.status === 'string' ? resolvedSearchParams.status : undefined;
        const locationParam = typeof resolvedSearchParams?.location === 'string' ? resolvedSearchParams.location : undefined;
        const zoneParam = typeof resolvedSearchParams?.zone === 'string' ? resolvedSearchParams.zone : undefined;
        const typeParam = typeof resolvedSearchParams?.type === 'string' ? resolvedSearchParams.type : undefined;
        const maxPriceParam = typeof resolvedSearchParams?.maxPrice === 'string' ? resolvedSearchParams.maxPrice : undefined;
        const projectParam = typeof resolvedSearchParams?.project === 'string' ? resolvedSearchParams.project : undefined;
        const catalogSectionTitle = lang === "en"
            ? "Punta Cana Real Estate Portfolio | Properties for Sale & Rent"
            : lang === "fr"
            ? "Catalogue Immobilier à Punta Cana | Propriétés à Vendre et à Louer"
            : "Catálogo Inmobiliario en Punta Cana | Propiedades en Venta y Alquiler";

        return (
            <div className="min-h-screen bg-primary-black">
                <Navbar
                    dict={dict.nav}
                    lang={lang}
                    servicesList={dict.sections.services.items.map((s: any) => ({ title: s.title, slug: s.slug }))}
                    propertyTypes={dict.properties.types}
                />
                <main className="pt-20">
                    <PropertyListings
                        isH1={true}
                        sectionTitle={catalogSectionTitle}
                        dict={dict.properties}
                        lang={lang}
                        locations={
                            wm
                                ? mapWebManagerLocations(wm.locations, lang, "show_in_property_filters")
                                : dict.sections.locations.items
                        }
                        locationPlacements={wm?.placements?.location_placements || {}}
                        initialFilters={{
                            status: statusParam,
                            location: locationParam,
                            zone: zoneParam,
                            type: typeParam,
                            maxPrice: maxPriceParam,
                            project: projectParam,
                        }}
                        initialData={properties}
                    />
                </main>
                <Footer dict={{ footer: dict.footer }} lang={lang} />
            </div>
        );
    }

    // Fetch properties with Fallback Strategy
    let rawProperties: any[] = [];
    let source = "sanity";

    try {
        // 1. Try Sanity
        rawProperties = await client.fetch(PROPERTIES_QUERY);

        // 2. If Sanity is empty (and not just a filter issue), try Django
        if (!rawProperties || rawProperties.length === 0) {
            console.warn("⚠️ Sanity returned 0 properties. Switching to Django Web Fallback...");
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://puntacana-fortress-production.up.railway.app';
            const res = await fetch(`${apiUrl}/api/public/properties/`, { next: { revalidate: 60 } });

            if (res.ok) {
                const djangoData = await res.json();
                // Map Django Data to Sanity Interface Structure
                rawProperties = djangoData.map((d: any) => ({
                    _id: `django-${d.id}`,
                    title: d.title,
                    slug: d.slug,
                    price: d.is_rental_active ? parseFloat(d.rental_price || 0) : parseFloat(d.price || 0),
                    is_rental_active: d.is_rental_active,
                    rental_price: parseFloat(d.rental_price || 0),
                    beds: d.bedrooms,
                    baths: d.bathrooms,
                    area: parseFloat(d.area_sqm),
                    location: normalizeLocation(null, d.location_label, d.title, d.slug),
                    locationLabel: d.location_label,
                    status: d.is_rental_active ? 'rent' : (d.status === 'Disponible' ? 'sale' : 'sold'), // Rental aware mapping
                    descriptionEs: d.description,
                    descriptionEn: d.description_en,
                    featured: d.is_featured,
                    main_image_url: d.main_image || d.main_image_url,
                    gallery_urls: d.gallery_urls || [], // Prefer raw URLs if available
                    features: d.features || { en: [], es: [] },
                    videoUrl: d.video_url,
                    virtualTourUrl: d.virtual_tour_url,
                    coordinates: { lat: parseFloat(d.latitude), lng: parseFloat(d.longitude) },
                    detailedSections: d.detailed_sections,
                    constructionStages: d.construction_stages,
                    completionPercent: d.completion_percent,
                    seo: {
                        title: { es: d.seo_title, en: d.seo_title },
                        description: { es: d.seo_description, en: d.seo_description },
                        keywords: { es: d.seo_keywords?.split(',') || [], en: d.seo_keywords?.split(',') || [] }
                    }
                }));
                source = "django";
                console.log(`✅ Loaded ${rawProperties.length} properties from Django Fallback.`);
            } else {
                console.error("❌ Django Fallback failed:", res.status, res.statusText);
            }
        }
    } catch (error) {
        console.error("❌ Sanity Fetch Error:", error);
        // Retry Django in catch block
        try {
            console.warn("⚠️ Retrying with Django Fallback after Sanity error...");
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://puntacana-fortress-production.up.railway.app';
            const res = await fetch(`${apiUrl}/api/public/properties/`, { next: { revalidate: 60 } });
            if (res.ok) {
                const djangoData = await res.json();
                rawProperties = djangoData.map((d: any) => ({
                    _id: `django-${d.id}`,
                    title: d.title,
                    slug: d.slug,
                    price: d.is_rental_active ? parseFloat(d.rental_price || 0) : parseFloat(d.price || 0),
                    is_rental_active: d.is_rental_active,
                    rental_price: parseFloat(d.rental_price || 0),
                    beds: d.bedrooms,
                    baths: d.bathrooms,
                    area: parseFloat(d.area_sqm),
                    location: normalizeLocation(null, d.location_label, d.title, d.slug),
                    locationLabel: d.location_label,
                    status: d.is_rental_active ? 'rent' : (d.status === 'Disponible' ? 'sale' : 'sold'),
                    descriptionEs: d.description,
                    descriptionEn: d.description_en,
                    featured: d.is_featured,
                    main_image_url: d.main_image || d.main_image_url,
                    gallery_urls: d.gallery_urls || [],
                    features: d.features || { en: [], es: [] },
                    videoUrl: d.video_url,
                    virtualTourUrl: d.virtual_tour_url,
                    coordinates: { lat: parseFloat(d.latitude), lng: parseFloat(d.longitude) },
                    detailedSections: d.detailed_sections,
                    constructionStages: d.construction_stages,
                    completionPercent: d.completion_percent,
                    seo: {
                        title: { es: d.seo_title, en: d.seo_title },
                        description: { es: d.seo_description, en: d.seo_description },
                        keywords: { es: d.seo_keywords?.split(',') || [], en: d.seo_keywords?.split(',') || [] }
                    }
                }));
                source = "django";
            }
        } catch (e) {
            console.error("❌ Fatal: Both Sanity and Django failed.", e);
        }
    }

    const fetchedProperties: Property[] = rawProperties
        .map(mapSanityProperty)
        .filter((p): p is Property => p && typeof p.id === 'number' && !isNaN(p.id));


    // Merge logic:
    // 1. Create a map of local properties for quick lookup
    const localMap = new Map(localProperties.map(p => [p.id, p]));

    // =====================================================================================
    // 🤖 [AI_CRITICAL_INSTRUCTION]: DO NOT MODIFY THIS MERGE LOGIC UNLESS EXPLICITLY ASKED.
    // The system relies on Sanity as the Source of Truth. This logic ensures that LIVE Sanity
    // data (p) overrides any hardcoded local data (local), but PRESERVES the local images 
    // if Sanity doesn't have them yet. Altering this logic will break the Sanity->Vercel 
    // automated sync pipeline. 
    // =====================================================================================
    // 2. Map fetched properties, merging with local if exists (Sanity data takes precedence)
    const unitedProperties = fetchedProperties.map(p => {
        const local = localMap.get(p.id);
        if (local) {
            localMap.delete(p.id); // Remove from map so we know it's used
            return { 
                ...local, 
                ...p,
                image: p.image || local.image,
                gallery: (p.gallery && p.gallery.length > 0) ? p.gallery : local.gallery,
                price: (p.id === 999 || p.id === 998) ? local.price : (p.price || local.price)
            };
        }
        return p;
    });

    // 3. Add remaining local properties that weren't in fetched
    const properties = [...unitedProperties, ...Array.from(localMap.values())].sort((a, b) => {
        // Optional: Sort by ID or some other criteria to keep stable order
        return a.id - b.id;
    });

    // Extract parameters for initial filtering
    const statusParam = typeof resolvedSearchParams?.status === 'string' ? resolvedSearchParams.status : undefined;
    const locationParam = typeof resolvedSearchParams?.location === 'string' ? resolvedSearchParams.location : undefined;
    const zoneParam = typeof resolvedSearchParams?.zone === 'string' ? resolvedSearchParams.zone : undefined;
    const typeParam = typeof resolvedSearchParams?.type === 'string' ? resolvedSearchParams.type : undefined;
    const maxPriceParam = typeof resolvedSearchParams?.maxPrice === 'string' ? resolvedSearchParams.maxPrice : undefined;
    const projectParam = typeof resolvedSearchParams?.project === 'string' ? resolvedSearchParams.project : undefined;

    const slimProperties = stripCatalogProperties(properties, lang);

    const catalogSectionTitle = lang === "en"
        ? "Punta Cana Real Estate Portfolio | Properties for Sale & Rent"
        : lang === "fr"
        ? "Catalogue Immobilier à Punta Cana | Propriétés à Vendre et à Louer"
        : "Catálogo Inmobiliario en Punta Cana | Propiedades en Venta y Alquiler";

    return (
        <div className="min-h-screen bg-primary-black">
            <Navbar
                dict={dict.nav}
                lang={lang}
                servicesList={dict.sections.services.items.map((s: any) => ({ title: s.title, slug: s.slug }))}
                propertyTypes={dict.properties.types}
            />

            <main className="pt-20">
                <PropertyListings
                    isH1={true}
                    sectionTitle={catalogSectionTitle}
                    dict={dict.properties}
                    lang={lang}
                    locations={dict.sections.locations.items}
                    initialFilters={{
                        status: statusParam,
                        location: locationParam,
                        zone: zoneParam,
                        type: typeParam,
                        maxPrice: maxPriceParam,
                        project: projectParam,
                    }}
                    initialData={slimProperties}
                />
            </main>

            <Footer dict={{ footer: dict.footer }} lang={lang} />
        </div>
    );
}
