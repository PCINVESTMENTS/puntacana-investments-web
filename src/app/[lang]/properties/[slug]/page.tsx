
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { FaBed, FaBath, FaRulerCombined, FaCheck, FaArrowLeft, FaWhatsapp } from "react-icons/fa";
import BrochureVipDownloadButton from "@/components/property/BrochureVipDownloadButton";
import nextDynamic from "next/dynamic";
import Navbar from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getDictionary } from "@/dictionaries/get-dictionary";
const ContactForm = nextDynamic(() => import("@/components/contact/ContactForm"), {
    loading: () => <div className="h-[400px] bg-white/5 animate-pulse rounded-lg" />
});

const PropertyGallery = nextDynamic(() => import("@/components/property/PropertyGallery"), {
    loading: () => <div className="h-[400px] md:h-[600px] bg-white/5 animate-pulse rounded" />
});
const VideoPlayer = nextDynamic(() => import("@/components/property/VideoPlayer"));
const MortgageCalculator = nextDynamic(() => import("@/components/property/MortgageCalculator"));
const ROICalculator = nextDynamic(() => import("@/components/property/ROICalculator"));
const ConstructionProgress = nextDynamic(() => import("@/components/property/ConstructionProgress"));
const PriceDropNotify = nextDynamic(() => import("@/components/property/PriceDropNotify"));
import ShareButtons from "@/components/property/ShareButtons";
import PropertyCommercialDetails from "@/components/property/PropertyCommercialDetails";
import FavoriteButton from "@/components/property/FavoriteButton";
import PropertyAdvisorCard from "@/components/property/PropertyAdvisorCard";
import { getRentalPricingSummary } from "@/lib/propertyPricing";
import {
    getPropertyTypologies,
    getTypologyLocalizedName,
    getTypologyPriceRange,
} from "@/lib/propertyTypologies";
import PropertyTypologyDetailClient from "@/components/property/PropertyTypologyDetailClient";

// Sanity imports
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { PROPERTY_BY_SLUG_QUERY } from "@/sanity/lib/queries";
import { Property, properties } from "@/data/properties";
import { fetchLocalSandboxPropertyBySlug, getPhase4BackendBaseUrl, isLocalSandboxEnabled } from "@/lib/localSandbox";
import { fetchOfficialWhatsAppContact } from "@/lib/officialWhatsApp";
import {
    buildInternationalHreflang,
    buildPropertySemanticKeywords,
    buildSocialOgImageUrl,
    getOpenGraphLocales,
    INTERNATIONAL_AREA_SERVED,
    OFFICIAL_SOCIAL_SAME_AS,
} from "@/lib/seoInternational";

interface PublicPropertySeoPayload {
    property_found?: boolean;
    property_code?: string;
    slug?: string;
    language?: string;
    featured_video?: {
        asset_id: string;
        title: string;
        description: string;
        content_url: string;
        thumbnail_url: string;
        duration_seconds: number;
        duration_iso: string;
        aspect_ratio: string;
        language: string;
        upload_date: string;
        explicitly_featured?: boolean;
        keywords?: string[];
        target_markets?: string[];
    } | null;
    faq_items?: { q: string; a: string }[];
    organization?: {
        name: string;
        url: string;
        telephone: string;
        areaServed: string;
        availableLanguage?: string[];
    };
}

async function fetchPublicPropertySeo(slug: string, lang: string): Promise<PublicPropertySeoPayload | null> {
    const backendBase = (
        getPhase4BackendBaseUrl() ||
        process.env.NEXT_PUBLIC_API_URL ||
        ""
    ).trim().replace(/\/+$/, "");
    if (!backendBase || !slug) return null;
    try {
        const res = await fetch(
            `${backendBase}/api/marketing/public/property-seo/?slug=${encodeURIComponent(slug)}&lang=${encodeURIComponent(lang)}`,
            {
                next: { revalidate: 60 },
                signal: AbortSignal.timeout(2000),
            }
        );
        if (!res.ok) return null;
        return (await res.json()) as PublicPropertySeoPayload;
    } catch {
        return null;
    }
}

// Helper to map Sanity data to our app's Property interface
function translatePropertyTitle(title: string, lang: string) {
    if (!title || lang === 'es') return title;
    
    const exactMatchesEn: Record<string, string> = {
        "Espectacular Villa de Doble Altura Totalmente Amueblada con Piscina Privada en White Sands, Bávaro": "Spectacular Double-Height Fully Furnished Villa with Private Pool in White Sands, Bavaro",
        "Alquiler | Villa de Lujo Amueblada con Piscina en White Sands": "Rent | Furnished Luxury Villa with Pool in White Sands",
        "Luxury Villa Frame en Cap Cana | Arquitectura, Exclusividad y Estilo de Vida Premium": "Luxury Villa Frame in Cap Cana | Architecture, Exclusivity, and Premium Lifestyle",
        "Proyecto Villas Perla | Modernidad, Ubicación Estratégica y Alta Rentabilidad en Bávaro – Punta Cana": "Villas Perla Project | Modernity, Strategic Location, and High Profitability in Bavaro – Punta Cana",
        "Villa de Lujo en Cap Cana | Exclusividad, Privacidad y Estilo de Vida Elite": "Luxury Villa in Cap Cana | Exclusivity, Privacy, and Elite Lifestyle",
        "Villa en Renta Ocean 21 Marina Cap Cana": "Villa for Rent Ocean 21 Marina Cap Cana",
        "Villa en Renta Amueblada en White Sands Punta Cana": "Furnished Villa for Rent in White Sands Punta Cana",
        "Villa en Venta en White Sands Punta Cana": "Villa for Sale in White Sands Punta Cana",
        "Terrenos | Terreno Hotelero Miches": "Land | Hotel Land in Miches"
    };

    const exactMatchesFr: Record<string, string> = {
        "Espectacular Villa de Doble Altura Totalmente Amueblada con Piscina Privada en White Sands, Bávaro": "Spectaculaire Villa à Double Hauteur Entièrement Meublée avec Piscine Privée à White Sands, Bávaro",
        "Alquiler | Villa de Lujo Amueblada con Piscina en White Sands": "Location | Villa de Luxe Meublée avec Piscine à White Sands",
        "Luxury Villa Frame en Cap Cana | Arquitectura, Exclusividad y Estilo de Vida Premium": "Luxury Villa Frame à Cap Cana | Architecture, Exclusivité et Style de Vie Premium",
        "Proyecto Villas Perla | Modernidad, Ubicación Estratégica y Alta Rentabilidad en Bávaro – Punta Cana": "Projet Villas Perla | Modernité, Emplacement Stratégique et Haute Rentabilité à Bávaro – Punta Cana",
        "Villa de Lujo en Cap Cana | Exclusividad, Privacidad y Estilo de Vida Elite": "Villa de Luxe à Cap Cana | Exclusivité, Intimité et Style de Vie d'Élite",
        "Villa en Renta Ocean 21 Marina Cap Cana": "Villa à Louer Ocean 21 Marina Cap Cana",
        "Villa en Renta Amueblada en White Sands Punta Cana": "Villa Meublée à Louer à White Sands Punta Cana",
        "Villa en Venta en White Sands Punta Cana": "Villa à Vendre à White Sands Punta Cana",
        "Terrenos | Terreno Hotelero Miches": "Terrains | Terrain Hôtelier Miches"
    };

    if (lang === 'en' && exactMatchesEn[title]) return exactMatchesEn[title];
    if (lang === 'fr' && exactMatchesFr[title]) return exactMatchesFr[title];

    let translatedTitle = title;
    if (lang === 'fr') {
        translatedTitle = translatedTitle.replace(/^Apartamentos\s*\|\s*/i, 'Appartements | ');
        translatedTitle = translatedTitle.replace(/^(Solares|Terrenos)\s*\|\s*/i, 'Terrains | ');
        translatedTitle = translatedTitle.replace(/^Locales Comerciales\s*\|\s*/i, 'Locaux Commerciaux | ');
        translatedTitle = translatedTitle.replace(/^Edificios\s*\|\s*/i, 'Bâtiments | ');
        translatedTitle = translatedTitle.replace(/^Proyectos\s*\|\s*/i, 'Projets | ');
        return translatedTitle;
    }
    
    translatedTitle = translatedTitle.replace(/^Apartamentos\s*\|\s*/i, 'Apartments | ');
    translatedTitle = translatedTitle.replace(/^(Solares|Terrenos)\s*\|\s*/i, 'Land | ');
    translatedTitle = translatedTitle.replace(/^Locales Comerciales\s*\|\s*/i, 'Commercial Properties | ');
    translatedTitle = translatedTitle.replace(/^Edificios\s*\|\s*/i, 'Buildings | ');
    translatedTitle = translatedTitle.replace(/^Proyectos\s*\|\s*/i, 'Projects | ');
    return translatedTitle;
}

function getLocalizedTitle(property: Property, lang: string) {
    if (lang === 'en' && property.titleEn) return property.titleEn;
    if (lang === 'es' && property.titleEs) return property.titleEs;
    if (lang === 'fr' && property.titleFr) return property.titleFr;
    return translatePropertyTitle(property.title, lang);
}

function mapSanityProperty(data: any): Property {
    if (!data) return null as any;

    const safeMainImage = data.mainImage ? (typeof data.mainImage === 'string' ? data.mainImage : (data.mainImage.asset?._ref ? urlFor(data.mainImage).url() : (data.imageUrl || data.image || ""))) : (data.imageUrl || data.image || "");
    const safeGalleryUrls = data.gallery
        ? data.gallery.map((img: any) => typeof img === 'string' ? img : (img.asset?._ref ? urlFor(img).url() : img))
        : (data.galleryUrls || []);



    return {
        ...data,
        image: safeMainImage,
        mainImage: data.mainImage,
        gallery: safeGalleryUrls,
        rawGallery: data.gallery,
        features: {
            en: data.featuresEn || [],
            es: data.featuresEs || [],
            fr: data.featuresFr || []
        },
        description: {
            en: data.descriptionEn || "",
            es: data.descriptionEs || "",
            fr: data.descriptionFr || ""
        },
        constructionStages: data.constructionStages?.map((stage: any) => ({
            date: stage.date,
            title: { en: stage.titleEn, es: stage.titleEs },
            description: { en: stage.descriptionEn, es: stage.descriptionEs },
            status: stage.status
        })),
        detailedSections: data.detailedSections?.map((section: any) => ({
            title: { en: section.titleEn, es: section.titleEs, fr: section.titleFr || section.titleEs },
            content: { en: section.contentEn, es: section.contentEs, fr: section.contentFr || section.contentEs }
        })),
        hideFromLabel: data.hideFromLabel || false,
        locationLabel: data.locationLabel || (data.title?.includes('Epic') ? 'Epic Residences' : 'Punta Cana'),
        tagline: data.tagline?.includes('Error generating content') 
            ? "Exclusivo Apartamento de Lujo, Ideal para Inversión y Alta Rentabilidad (ROI)" 
            : data.tagline,
        seo: {
            title: {
                en: data.seo?.title?.en || data.title,
                es: data.seo?.title?.es || data.title,
                fr: data.seo?.title?.fr || data.title
            },
            description: {
                en: data.seo?.description?.en || data.descriptionEn || "",
                es: data.seo?.description?.es || data.descriptionEs || "",
                fr: data.seo?.description?.fr || data.descriptionFr || ""
            },
            keywords: {
                en: data.seo?.keywords?.en?.some((k: string) => k.includes('Error')) ? [
                    "Real estate investment Punta Cana", "High ROI properties Punta Cana", "Airbnb investment properties Dominican Republic", "Buy condo for vacation rental Punta Cana", "Punta Cana luxury real estate", "Invest in Epic Residences Punta Cana", "Tax-free real estate Punta Cana (CONFOTUR)", "1 bedroom condo for sale Punta Cana", "Condos for sale Downtown Punta Cana", "Epic Residences Punta Cana project", "Affordable condos in Punta Cana", "Pre-construction condos Punta Cana City Place", "Condos near the beach Punta Cana", "Condos in Punta Cana City Place", "Downtown Punta Cana real estate", "Buy property in Punta Cana", "New construction condos Punta Cana", "Punta Cana real estate agent", "Best places to buy property in Punta Cana"
                ] : (data.seo?.keywords?.en || []),
                es: data.seo?.keywords?.es?.some((k: string) => k.includes('Error')) ? [
                    "Inversión inmobiliaria en Punta Cana", "Apartamentos rentables en Punta Cana", "Alta rentabilidad ROI Punta Cana", "Apartamentos para Airbnb en Punta Cana", "Comprar apartamento para alquilar Punta Cana", "Bienes raíces de lujo República Dominicana", "Invertir en Epic Residences Punta Cana", "Apartamento de 1 habitación en Punta Cana", "Apartamentos en venta Downtown Punta Cana", "Proyecto Epic Residences Punta Cana", "Apartamentos económicos Punta Cana", "Apartamentos en planos Punta Cana City Place", "Inmuebles cerca de la playa Punta Cana", "Apartamentos en Punta Cana City Place", "Bienes raíces Downtown Punta Cana", "Comprar propiedad en Punta Cana", "Apartamentos nuevos Punta Cana", "Real Estate Punta Cana", "Mejores apartamentos para comprar en Punta Cana"
                ] : (data.seo?.keywords?.es || []),
                fr: data.seo?.keywords?.fr || []
            }
        }
    };
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string, slug: string }> }) {
    const { lang, slug } = await params;

    let property: Property;
    if (isLocalSandboxEnabled()) {
        const sbProp = await fetchLocalSandboxPropertyBySlug(slug);
        if (!sbProp) {
            return { title: 'Propiedad no encontrada' };
        }
        property = sbProp;
    } else {
        const localProperty = properties.find(p => p.slug === slug);
        const propertyData = await client.fetch(PROPERTY_BY_SLUG_QUERY, { slug });

        if (propertyData) {
            const mappedSanity = mapSanityProperty(propertyData);
            if (localProperty) {
                property = {
                    ...localProperty,
                    ...mappedSanity,
                    image: mappedSanity.image || localProperty.image,
                    gallery: (mappedSanity.gallery && mappedSanity.gallery.length > 0) ? mappedSanity.gallery : localProperty.gallery,
                    price: (mappedSanity.id === 999 || mappedSanity.id === 998) ? localProperty.price : (mappedSanity.price || localProperty.price),
                    description: {
                        en: mappedSanity.description?.en || localProperty.description?.en || "",
                        es: mappedSanity.description?.es || localProperty.description?.es || "",
                        fr: mappedSanity.description?.fr || localProperty.description?.fr || mappedSanity.description?.en || localProperty.description?.en || ""
                    },
                    features: {
                        en: (mappedSanity.features?.en && mappedSanity.features.en.length > 0) ? mappedSanity.features.en : (localProperty.features?.en || []),
                        es: (mappedSanity.features?.es && mappedSanity.features.es.length > 0) ? mappedSanity.features.es : (localProperty.features?.es || []),
                        fr: (mappedSanity.features?.fr && mappedSanity.features.fr.length > 0) ? mappedSanity.features.fr : (localProperty.features?.fr || [])
                    }
                };
            } else {
                property = mappedSanity;
            }
        } else if (localProperty) {
            property = localProperty;
        } else {
            return {
                title: 'Propiedad no encontrada',
            };
        }
    }

    const seo = property.seo;
    const translatedTitleText = getLocalizedTitle(property, lang);
    const rawTitle = (seo?.title && seo.title[lang as 'en' | 'es' | 'fr']) 
        ? seo.title[lang as 'en' | 'es' | 'fr'] 
        : translatedTitleText;
    const cleanTitle = (rawTitle || translatedTitleText)
        .replace(/\s*\|\s*Punta Cana Investments.*$/i, '')
        .trim();
    const rawDesc: string = (seo?.description && seo.description[lang as 'en' | 'es' | 'fr']) 
        || (property.description?.[lang as 'en' | 'es' | 'fr']) 
        || "";
    
    // Clean markdown symbols and newlines for clean, indexable meta description
    const cleanDesc = rawDesc
        .replace(/#+\s*/g, '')
        .replace(/[*_~`]/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
        
    const pricingMeta = getRentalPricingSummary(property as any, lang);
    const metaPriceText = pricingMeta.isRent
        ? [pricingMeta.cardPricePrimary, pricingMeta.cardPriceSecondary].filter(Boolean).join(" · ")
        : pricingMeta.salePriceLabel;

    const fallbackDesc = pricingMeta.isRent
        ? (lang === 'en'
            ? `Discover ${translatedTitleText} for rent in ${property.locationLabel || 'Punta Cana'} (${metaPriceText}).`
            : lang === 'fr'
            ? `Découvrez ${translatedTitleText} à louer à ${property.locationLabel || 'Punta Cana'} (${metaPriceText}).`
            : `Descubra ${translatedTitleText} en renta en ${property.locationLabel || 'Punta Cana'} (${metaPriceText}).`)
        : (lang === 'en'
            ? `Discover ${translatedTitleText} in Punta Cana. Luxury real estate investment opportunity with high ROI in Dominican Republic.`
            : lang === 'fr'
            ? `Découvrez ${translatedTitleText} à Punta Cana. Opportunité d'investissement immobilier de luxe à haut rendement en République Dominicaine.`
            : `Descubra ${translatedTitleText} en Punta Cana. Oportunidad de inversión inmobiliaria de lujo con alta rentabilidad en República Dominicana.`);

    const description = cleanDesc.length >= 20 ? cleanDesc.slice(0, 160) : fallbackDesc;

    const rawCustomKw = seo?.keywords?.[lang as 'en' | 'es' | 'fr'];
    const customSeoKeywords: string[] = Array.isArray(rawCustomKw) ? rawCustomKw : [];
    const keywordList = buildPropertySemanticKeywords(
        {
            title: property.title,
            localizedTitle: translatedTitleText,
            type: property.type,
            status: property.status,
            locationLabel: property.locationLabel || 'Punta Cana',
            beds: property.beds,
            price: property.price,
            descriptionText: cleanDesc,
            hasNightly: pricingMeta.hasNightly,
            hasMonthly: pricingMeta.hasMonthly,
        },
        lang,
        customSeoKeywords
    );
    const keywords = keywordList.join(', ');
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puntacanainvestmentsrd.com';
    const canonicalUrl = `${baseUrl}/${lang}/properties/${slug}`;
    const ogLocales = getOpenGraphLocales(lang);

    const statusText = property.status === 'rent' ? (lang === 'fr' ? 'LOCATION' : lang === 'es' ? 'ALQUILER' : 'RENT') : (lang === 'fr' ? 'VENTE' : lang === 'es' ? 'VENTA' : 'SALE');
    const socialTitle = `[${statusText} - ${metaPriceText}] ${cleanTitle} | Punta Cana Investments`;

    const mainAlt = (seo as any)?.main_image_alt?.[lang] || property.title;
    const ogImg = buildSocialOgImageUrl(property.image, baseUrl);
    return {
        title: cleanTitle,
        description: description,
        keywords: keywords,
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
            title: socialTitle,
            description: description,
            url: canonicalUrl,
            images: [
                {
                    url: ogImg.url,
                    secureUrl: ogImg.url,
                    width: 1200,
                    height: 630,
                    alt: mainAlt,
                    type: ogImg.type,
                }
            ],
            locale: ogLocales.locale,
            alternateLocale: ogLocales.alternateLocale,
            type: 'website',
            siteName: 'Punta Cana Investments',
        },
        twitter: {
            card: 'summary_large_image',
            title: socialTitle,
            description: description,
            images: [ogImg.url],
        },
        alternates: {
            canonical: canonicalUrl,
            languages: buildInternationalHreflang(baseUrl, `/properties/${slug}`),
        }
    };
}

function getPropertyEntitySchemaType(type: string, title: string = "", slug: string = ""): string {
    const t = type?.toLowerCase() || "";
    const lowerTitle = title.toLowerCase();
    const lowerSlug = slug.toLowerCase();

    // 1. Explicit property types from CMS
    if (t === 'villa') return 'SingleFamilyResidence';
    if (t === 'condo' || t === 'penthouse' || t === 'townhouse' || t === 'apartment') return 'Apartment';
    if (t === 'land' || t === 'land-beach') return 'Place';
    if (t === 'commercial') return 'Place';
    if (t === 'condohotel') return 'Apartment'; // Individual condohotel units are Apartments, not entire Hotels

    // 2. Units in condo/condohotel/apartments
    if (lowerTitle.includes('condo') || lowerTitle.includes('apartamento') || lowerTitle.includes('apartment') || lowerTitle.includes('suite') || lowerTitle.includes('loft') || lowerTitle.includes('penthouse') || lowerSlug.includes('apartamento') || lowerSlug.includes('condo')) {
        return 'Apartment';
    }

    // 3. Villas / Mansions / Palacios
    if (lowerTitle.includes('villa') || lowerTitle.includes('mansion') || lowerTitle.includes('mansión') || lowerTitle.includes('palacio') || lowerTitle.includes('casa') || lowerSlug.includes('villa')) {
        return 'SingleFamilyResidence';
    }

    // 4. Land / Lots
    if (lowerTitle.includes('terreno') || lowerTitle.includes('solar') || lowerTitle.includes('lote') || lowerTitle.includes('land') || lowerSlug.includes('terreno') || lowerSlug.includes('solar')) {
        return 'Place';
    }

    // 5. Commercial
    if (lowerTitle.includes('local') || lowerTitle.includes('comercial') || lowerTitle.includes('office') || lowerSlug.includes('comercial')) {
        return 'Place';
    }

    // 6. Resorts / Hotels
    if (t === 'resorts' || lowerTitle.includes('hotel') || lowerSlug.includes('hotel')) {
        return 'Hotel';
    }

    return 'Place';
}

// Helper for JSON-LD - Emits @graph with RealEstateListing, RealEstateAgent Organization, VideoObject (Studio/Property video), and verified FAQPage for SEO + GEO
function generateJsonLd(
    property: Property,
    lang: string,
    baseUrl: string,
    seoPayload?: PublicPropertySeoPayload | null
) {
    const rawDesc = property.description?.[lang as 'en' | 'es' | 'fr'] 
        || property.description?.['es'] 
        || property.description?.['en'] 
        || '';

    const cleanDesc = rawDesc
        .replace(/#+\s*/g, '')
        .replace(/[*_~`]/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();

    const listingUrl = `${baseUrl}/${lang}/properties/${property.slug}`;
    const localizedTitle = getLocalizedTitle(property, lang);
    const entityType = getPropertyEntitySchemaType(property.type, property.title, property.slug);
    const images = property.image ? [property.image, ...(property.gallery || [])] : [];

    const propertyEntity: Record<string, any> = {
        '@type': entityType,
        '@id': `${listingUrl}#property`,
        name: localizedTitle,
        description: cleanDesc ? (cleanDesc.length > 250 ? cleanDesc.slice(0, 250) + '...' : cleanDesc) : localizedTitle,
        image: images,
        address: {
            '@type': 'PostalAddress',
            addressCountry: 'DO',
            addressLocality: property.locationLabel || 'Punta Cana',
            addressRegion: 'La Altagracia'
        }
    };

    if (property.coordinates?.lat && property.coordinates?.lng) {
        propertyEntity.geo = {
            '@type': 'GeoCoordinates',
            latitude: property.coordinates.lat,
            longitude: property.coordinates.lng
        };
    }

    // Differentiate Land/Place vs Built Accommodations (SingleFamilyResidence, Apartment)
    // floorSize, bedrooms, and bathrooms apply only to constructed living accommodations
    const isAccommodation = entityType === 'SingleFamilyResidence' || entityType === 'Apartment';

    if (isAccommodation) {
        if (typeof property.beds === 'number' && property.beds > 0) {
            propertyEntity.numberOfBedrooms = property.beds;
        }
        if (typeof property.baths === 'number' && property.baths > 0) {
            propertyEntity.numberOfBathroomsTotal = property.baths;
        }
        if (typeof property.area === 'number' && property.area > 0) {
            propertyEntity.floorSize = {
                '@type': 'QuantitativeValue',
                value: property.area,
                unitCode: 'MTK'
            };
        }
        if (typeof property.lotSize === 'number' && property.lotSize > 0) {
            const lotPropertyName = lang === 'en' ? 'Lot Size' : (lang === 'fr' ? 'Surface du Terrain' : 'Superficie del Terreno');
            const lotProperty = {
                '@type': 'PropertyValue',
                name: lotPropertyName,
                value: property.lotSize,
                unitCode: 'MTK',
                unitText: 'm²'
            };
            propertyEntity.additionalProperty = propertyEntity.additionalProperty 
                ? [...propertyEntity.additionalProperty, lotProperty] 
                : [lotProperty];
        }
    } else if (entityType === 'Place') {
        // For land/plots, property.area represents total plot/land surface area
        if (typeof property.area === 'number' && property.area > 0) {
            const lotPropertyName = lang === 'en' ? 'Lot Size' : (lang === 'fr' ? 'Surface du Terrain' : 'Superficie del Terreno');
            const lotProperty = {
                '@type': 'PropertyValue',
                name: lotPropertyName,
                value: property.area,
                unitCode: 'MTK',
                unitText: 'm²'
            };
            propertyEntity.additionalProperty = propertyEntity.additionalProperty 
                ? [...propertyEntity.additionalProperty, lotProperty] 
                : [lotProperty];
        }
    }

    const localizedAmenities = property.features?.[lang as 'en' | 'es' | 'fr'] || property.features?.es || [];
    if (Array.isArray(localizedAmenities) && localizedAmenities.length > 0) {
        propertyEntity.amenityFeature = localizedAmenities.slice(0, 18).map((feat: string) => ({
            '@type': 'LocationFeatureSpecification',
            name: feat,
            value: true,
        }));
    }

    const isRent = property.status === 'rent';

    // In Sanity and local dataset, property.status strictly represents transaction mode ('sale' | 'rent').
    // Since there is no verified field tracking live inventory availability (available/sold/withdrawn),
    // availability is omitted rather than fabricating InStock.
    const isNewSandboxProp = Number((property as any).catalog_position || 0) >= 40;
    const offerCurrency = isNewSandboxProp ? ((property as any).currency || 'USD') : 'USD';
    const pricingLd = getRentalPricingSummary(property as any, lang);
    const priceSpecs: Record<string, any>[] = [];
    if (isRent && pricingLd.hasNightly) {
        priceSpecs.push({
            '@type': 'UnitPriceSpecification',
            price: pricingLd.nightlyAmount,
            priceCurrency: offerCurrency,
            unitCode: 'DAY',
            unitText: lang === 'en' ? 'per night' : lang === 'fr' ? 'par nuit' : 'por noche',
        });
    }
    if (isRent && pricingLd.hasMonthly) {
        priceSpecs.push({
            '@type': 'UnitPriceSpecification',
            price: pricingLd.monthlyAmount,
            priceCurrency: offerCurrency,
            unitCode: 'MON',
            unitText: lang === 'en' ? 'per month' : lang === 'fr' ? 'par mois' : 'por mes',
        });
    }
    const primaryOfferPrice = isRent
        ? (pricingLd.hasNightly ? pricingLd.nightlyAmount : pricingLd.monthlyAmount)
        : Number(property.price || 0);
    const offer: Record<string, any> = {
        '@type': 'Offer',
        '@id': `${listingUrl}#offer`,
        url: listingUrl,
        ...(isNewSandboxProp && primaryOfferPrice <= 0 ? {} : { price: primaryOfferPrice }),
        ...(priceSpecs.length > 0 ? { priceSpecification: priceSpecs } : {}),
        priceCurrency: offerCurrency,
        businessFunction: isRent ? 'http://purl.org/goodrelations/v1#LeaseOut' : 'http://purl.org/goodrelations/v1#Sell',
        itemOffered: {
            '@id': `${listingUrl}#property`
        },
        seller: {
            '@type': 'RealEstateAgent',
            '@id': `${baseUrl}/#organization`,
            name: 'Punta Cana Investments',
            telephone: '+1-829-408-4322',
            url: baseUrl
        }
    };

    const rawCustomKwLd = (property.seo as any)?.keywords?.[lang as 'en' | 'es' | 'fr'];
    const customSeoKeywordsLd: string[] = Array.isArray(rawCustomKwLd) ? rawCustomKwLd : [];
    const semanticKeywords = buildPropertySemanticKeywords(
        {
            title: property.title,
            localizedTitle,
            type: property.type,
            status: property.status,
            locationLabel: property.locationLabel || 'Punta Cana',
            beds: property.beds,
            price: property.price,
            descriptionText: cleanDesc,
            hasNightly: pricingLd.hasNightly,
            hasMonthly: pricingLd.hasMonthly,
        },
        lang,
        customSeoKeywordsLd
    );

    const ldTypologies = getPropertyTypologies(property);
    const ldOffers: Record<string, any> =
        !isRent && ldTypologies.length >= 2
            ? (() => {
                  const range = getTypologyPriceRange(property);
                  return {
                      '@type': 'AggregateOffer',
                      '@id': `${listingUrl}#offers`,
                      url: listingUrl,
                      priceCurrency: offerCurrency,
                      lowPrice: range.low,
                      highPrice: range.high,
                      offerCount: ldTypologies.length,
                      offers: ldTypologies.map((t) => ({
                          '@type': 'Offer',
                          name: `${localizedTitle} — ${getTypologyLocalizedName(t, lang)}`,
                          url: `${listingUrl}?modelo=${encodeURIComponent(t.id)}`,
                          price: t.price,
                          priceCurrency: offerCurrency,
                          businessFunction: 'http://purl.org/goodrelations/v1#Sell',
                          itemOffered: {
                              '@type': property.type === 'condo' ? 'Apartment' : property.type === 'commercial' || property.type === 'land' ? 'Place' : 'SingleFamilyResidence',
                              name: getTypologyLocalizedName(t, lang),
                              ...(t.beds > 0 ? { numberOfRooms: t.beds, numberOfBedrooms: t.beds } : {}),
                              ...(t.baths > 0 ? { numberOfBathroomsTotal: t.baths } : {}),
                              ...(t.area > 0 ? { floorSize: { '@type': 'QuantitativeValue', value: t.area, unitCode: 'MTK' } } : {}),
                          },
                      })),
                  };
              })()
            : offer;

    const listingNode: Record<string, any> = {
        '@type': 'RealEstateListing',
        '@id': `${listingUrl}#listing`,
        url: listingUrl,
        name: localizedTitle,
        description: cleanDesc ? (cleanDesc.length > 250 ? cleanDesc.slice(0, 250) + '...' : cleanDesc) : localizedTitle,
        inLanguage: lang,
        keywords: semanticKeywords.join(', '),
        mainEntity: propertyEntity,
        offers: ldOffers
    };

    const orgNode: Record<string, any> = {
        '@type': 'RealEstateAgent',
        '@id': `${baseUrl}/#organization`,
        name: seoPayload?.organization?.name || 'Punta Cana Investments',
        url: seoPayload?.organization?.url || baseUrl,
        telephone: seoPayload?.organization?.telephone || '+1-829-408-4322',
        sameAs: OFFICIAL_SOCIAL_SAME_AS,
        availableLanguage: seoPayload?.organization?.availableLanguage || ['Spanish', 'English', 'French'],
        areaServed: INTERNATIONAL_AREA_SERVED,
    };

    const subzoneSlug = String((property as any)?.specs?.subzone_slug || property.location || 'puntacana').trim().toLowerCase();
    const breadcrumbNode: Record<string, any> = {
        '@type': 'BreadcrumbList',
        '@id': `${listingUrl}#breadcrumb`,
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
                name: lang === 'en' ? 'Properties' : lang === 'fr' ? 'Propriétés' : 'Propiedades',
                item: `${baseUrl}/${lang}/properties`,
            },
            {
                '@type': 'ListItem',
                position: 3,
                name: property.locationLabel || 'Punta Cana',
                item: `${baseUrl}/${lang}/locations/${subzoneSlug}`,
            },
            {
                '@type': 'ListItem',
                position: 4,
                name: localizedTitle,
                item: listingUrl,
            },
        ],
    };

    const graph: Record<string, any>[] = [listingNode, orgNode, breadcrumbNode];

    const fv = seoPayload?.featured_video;
    const effectiveVideoUrl = (fv?.content_url || property.videoUrl || '').trim();
    if (effectiveVideoUrl) {
        const videoKwList = Array.isArray(fv?.keywords) && fv!.keywords!.length > 0
            ? fv!.keywords!
            : semanticKeywords.slice(0, 14);
        graph.push({
            '@type': 'VideoObject',
            '@id': `${listingUrl}#video`,
            name: fv?.title || `${localizedTitle} — Video Tour`,
            description: (fv?.description || cleanDesc || localizedTitle).slice(0, 300),
            thumbnailUrl: fv?.thumbnail_url || property.image || `${baseUrl}/og-image.jpg`,
            contentUrl: effectiveVideoUrl,
            embedUrl: listingUrl,
            ...(effectiveVideoUrl.toLowerCase().includes('.mp4') ? { encodingFormat: 'video/mp4' } : {}),
            uploadDate: fv?.upload_date || new Date().toISOString(),
            ...(fv?.duration_iso ? { duration: fv.duration_iso } : {}),
            inLanguage: fv?.language || lang,
            isFamilyFriendly: true,
            keywords: videoKwList.join(', '),
            about: { '@id': `${listingUrl}#property` },
            contentLocation: {
                '@type': 'Place',
                name: `${property.locationLabel || 'Punta Cana'}, Dominican Republic`,
                address: {
                    '@type': 'PostalAddress',
                    addressLocality: property.locationLabel || 'Punta Cana',
                    addressRegion: 'La Altagracia',
                    addressCountry: 'DO',
                },
            },
            publisher: { '@id': `${baseUrl}/#organization` },
        });
    }

    const faqs = Array.isArray(seoPayload?.faq_items) ? seoPayload!.faq_items!.filter((f) => f && f.q && f.a) : [];
    if (faqs.length > 0) {
        graph.push({
            '@type': 'FAQPage',
            '@id': `${listingUrl}#faq`,
            inLanguage: lang,
            mainEntity: faqs.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: item.a,
                },
            })),
        });
    }

    return {
        '@context': 'https://schema.org',
        '@graph': graph,
    };
}

// Instant real-time reflection when editing properties in local sandbox mode
export const dynamic = "force-dynamic";

export default async function PropertyPage({
    params,
    searchParams,
}: {
    params: Promise<{ lang: string; slug: string }>;
    searchParams?: Promise<{ modelo?: string; model?: string }>;
}) {
    const [{ lang, slug }, sp] = await Promise.all([
        params,
        searchParams ? searchParams : Promise.resolve({} as { modelo?: string; model?: string }),
    ]);
    const initialModelId = String(sp?.modelo || sp?.model || "").trim();
    const sandboxEnabled = isLocalSandboxEnabled();

    const [dict, initialSeoPayload, officialWa, resolvedProperty] = await Promise.all([
        getDictionary(lang as "es" | "en" | "fr"),
        fetchPublicPropertySeo(slug, lang),
        fetchOfficialWhatsAppContact(),
        sandboxEnabled
            ? fetchLocalSandboxPropertyBySlug(slug)
            : client.fetch(PROPERTY_BY_SLUG_QUERY, { slug }).then((propertyData) => {
                  const localProperty = properties.find((p) => p.slug === slug);
                  if (propertyData) {
                      const mappedSanity = mapSanityProperty(propertyData);
                      if (localProperty) {
                          return {
                              ...localProperty,
                              ...mappedSanity,
                              image: mappedSanity.image || localProperty.image,
                              gallery: (mappedSanity.gallery && mappedSanity.gallery.length > 0) ? mappedSanity.gallery : localProperty.gallery,
                              price: (mappedSanity.id === 999 || mappedSanity.id === 998) ? localProperty.price : (mappedSanity.price || localProperty.price),
                              description: {
                                  en: mappedSanity.description?.en || localProperty.description?.en || "",
                                  es: mappedSanity.description?.es || localProperty.description?.es || "",
                                  fr: mappedSanity.description?.fr || localProperty.description?.fr || mappedSanity.description?.en || localProperty.description?.en || ""
                              },
                              features: {
                                  en: (mappedSanity.features?.en && mappedSanity.features.en.length > 0) ? mappedSanity.features.en : (localProperty.features?.en || []),
                                  es: (mappedSanity.features?.es && mappedSanity.features.es.length > 0) ? mappedSanity.features.es : (localProperty.features?.es || []),
                                  fr: (mappedSanity.features?.fr && mappedSanity.features.fr.length > 0) ? mappedSanity.features.fr : (localProperty.features?.fr || [])
                              }
                          };
                      }
                      return mappedSanity;
                  }
                  return localProperty || null;
              }),
    ]);

    if (!resolvedProperty) {
        notFound();
    }
    const property: Property = resolvedProperty;
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puntacanainvestmentsrd.com';
    const seoPayload =
        property.slug && property.slug !== slug
            ? await fetchPublicPropertySeo(property.slug, lang)
            : initialSeoPayload;
    const jsonLd = generateJsonLd(property, lang, baseUrl, seoPayload);
    const formatPrice = (price: number) => {
        if (price === 0) {
            return lang === 'en' ? 'Price on Request' : lang === 'fr' ? 'Prix sur Demande' : 'Precio a Consultar';
        }
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0,
        }).format(price);
    };

    const galleryImages = property.gallery && property.gallery.length > 0 ? property.gallery : [property.image];
    const translatedTitle = getLocalizedTitle(property, lang);
    const galleryMeta: any[] = ((property as any).seo?.gallery_meta) || [];
    const altField = lang === 'en' ? 'alt_en' : lang === 'fr' ? 'alt_fr' : 'alt_es';
    const customHeroAlt = ((property as any).seo?.main_image_alt?.[lang]) || translatedTitle;
    const customGalleryAlts = galleryMeta.length > 0
        ? galleryImages.map((imgUrl, idx) => {
            const match = galleryMeta.find((m) => m?.url && (imgUrl.endsWith(m.url) || m.url === imgUrl)) || galleryMeta[idx];
            return (match && match[altField]) || `${translatedTitle} #${idx + 1}`;
        })
        : undefined;

    const pageTypologies = getPropertyTypologies(property);
    if (pageTypologies.length >= 2) {
        const disp = ((property as any)?.display || (property as any)?.specs?.display || {}) as Record<string, any>;
        const legacyShow = disp.show_video_tour !== false;
        const showVideo = typeof disp.show_video === 'boolean' ? disp.show_video : legacyShow;
        const showVirtualTour = typeof disp.show_virtual_tour === 'boolean' ? disp.show_virtual_tour : legacyShow;
        const normalizeLocalDemoUrl = (raw?: string | null) =>
            raw ? String(raw).replace(/^https?:\/\/(?:127\.0\.0\.1|localhost):\d+(\/demo-media\/)/i, '$1') : '';
        const studioFeaturedVideo = seoPayload?.featured_video?.content_url ? seoPayload.featured_video : null;
        const normalizedPropVideo = normalizeLocalDemoUrl(property.videoUrl);
        const studioLangMatch = Boolean(
            studioFeaturedVideo &&
            String(studioFeaturedVideo.language || '').toLowerCase().slice(0, 2) === lang
        );
        const propVideoIsStudioMp4 = /\/media\/marketing_studio\/videos\//i.test(normalizedPropVideo);
        const useStudioVideo = Boolean(
            studioFeaturedVideo && (studioLangMatch || !normalizedPropVideo || propVideoIsStudioMp4)
        );
        const resolvedVideoUrl = useStudioVideo
            ? (studioFeaturedVideo?.content_url || normalizedPropVideo)
            : (normalizedPropVideo || studioFeaturedVideo?.content_url || '');
        const isStudioFeatured = Boolean(
            studioFeaturedVideo && resolvedVideoUrl === studioFeaturedVideo.content_url
        );
        const resolvedVideoPoster = isStudioFeatured && studioFeaturedVideo?.thumbnail_url ? studioFeaturedVideo.thumbnail_url : undefined;
        const baseTourUrl = normalizeLocalDemoUrl(property.virtualTourUrl);
        const showMortgage = disp.show_mortgage_calculator !== false && property.status === 'sale';
        const showRoi = disp.show_roi_calculator !== false && property.status === 'sale';
        const showProgress = disp.show_construction_progress !== false && property.status === 'sale' && Array.isArray(property.constructionStages) && property.constructionStages.length > 0;
        const advisor = (property as any)?.advisor;
        const descriptionNode = (
            <div>
                <h2 className="text-2xl font-serif font-bold text-luxury-gold mb-6 uppercase tracking-wider">
                    {lang === 'en' ? 'Description' : lang === 'fr' ? 'Description' : 'Descripción'}
                </h2>
                <div className="text-gray-300 leading-relaxed text-lg">
                    <ReactMarkdown
                        components={{
                            p: ({ node, ...props }) => <p className="mb-4" {...props} />,
                            h1: ({ node, ...props }) => <h2 className="text-2xl md:text-3xl font-serif font-bold bg-gradient-to-r from-luxury-gold via-yellow-200 to-luxury-gold bg-clip-text text-transparent mt-8 mb-4" {...props} />,
                            h2: ({ node, ...props }) => <h2 className="text-2xl md:text-3xl font-serif font-bold bg-gradient-to-r from-luxury-gold via-yellow-200 to-luxury-gold bg-clip-text text-transparent mt-8 mb-4" {...props} />,
                            h3: ({ node, ...props }) => <h3 className="text-xl md:text-2xl font-serif font-bold bg-gradient-to-r from-luxury-gold via-yellow-200 to-luxury-gold bg-clip-text text-transparent mt-6 mb-3" {...props} />,
                            h4: ({ node, ...props }) => <h4 className="text-lg md:text-xl font-serif font-bold bg-gradient-to-r from-luxury-gold via-yellow-200 to-luxury-gold bg-clip-text text-transparent mt-4 mb-2" {...props} />,
                            strong: ({ node, ...props }) => <strong className="font-bold text-white" {...props} />,
                            ul: ({ node, ...props }) => <ul className="list-disc pl-6 mb-4 text-gray-300" {...props} />,
                            li: ({ node, ...props }) => <li className="mb-1" {...props} />,
                            a: ({ node, ...props }) => <a className="text-luxury-gold underline underline-offset-4 decoration-luxury-gold/80 hover:text-white font-medium transition-all" {...props} />,
                        }}
                    >
                        {property.description[lang as 'en' | 'es' | 'fr'] || property.description['en']}
                    </ReactMarkdown>
                </div>
            </div>
        );
        const amenitiesNode = disp.show_amenities !== false ? (
            <div>
                <h2 className="text-2xl font-serif font-bold text-luxury-gold mb-6 uppercase tracking-wider">
                    {lang === 'en' ? 'Amenities' : lang === 'fr' ? 'Commodités' : 'Amenidades'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(property.features[lang as 'en' | 'es' | 'fr'] || []).map((feat, idx) => (
                        <div key={idx} className="flex items-center gap-3 bg-white/5 p-4 rounded hover:bg-white/10 transition-colors">
                            <div className="bg-luxury-gold/20 p-2 rounded-full">
                                <FaCheck aria-hidden="true" className="text-luxury-gold" />
                            </div>
                            <span className="text-gray-200">{feat}</span>
                        </div>
                    ))}
                </div>
            </div>
        ) : null;
        const faqNode = Array.isArray(seoPayload?.faq_items) && seoPayload.faq_items.length > 0 ? (
            <section data-property-faq-section="true" className="pt-4">
                <h2 className="text-2xl font-serif font-bold text-luxury-gold mb-6 uppercase tracking-wider">
                    {lang === 'en' ? 'Frequently Asked Questions' : lang === 'fr' ? 'Questions Fréquentes' : 'Preguntas Frecuentes'}
                </h2>
                <div className="space-y-3">
                    {seoPayload.faq_items.map((item, idx) => (
                        <details key={idx} open={idx === 0} className="group rounded-lg border border-white/10 bg-white/5 px-5 py-4 open:border-luxury-gold/40">
                            <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-semibold text-white text-base">
                                <span>{item.q}</span>
                                <span className="text-luxury-gold text-xl leading-none transition-transform group-open:rotate-45">+</span>
                            </summary>
                            <p className="mt-3 text-gray-300 leading-relaxed text-sm md:text-base border-t border-white/10 pt-3">{item.a}</p>
                        </details>
                    ))}
                </div>
            </section>
        ) : null;

        return (
            <div className="min-h-screen bg-primary-black text-white flex flex-col">
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
                <Navbar dict={dict.nav} lang={lang} />
                <main className="flex-1">
                    <PropertyTypologyDetailClient
                    property={property}
                    typologies={pageTypologies}
                    initialModelId={initialModelId}
                    lang={lang}
                    translatedTitle={translatedTitle}
                    customHeroAlt={customHeroAlt}
                    sharedGallery={galleryImages}
                    customGalleryAlts={customGalleryAlts}
                    dict={dict}
                    officialWhatsAppHrefBase={officialWa.wa_url}
                    showVideo={showVideo}
                    resolvedVideoUrl={resolvedVideoUrl}
                    resolvedVideoPoster={resolvedVideoPoster}
                    isStudioFeatured={isStudioFeatured}
                    videoTitle={studioFeaturedVideo?.title || 'Video Tour'}
                    showVirtualTour={showVirtualTour}
                    baseTourUrl={baseTourUrl}
                    showMortgage={showMortgage}
                    showRoi={showRoi}
                    defaultConfotur={disp.show_confotur === false ? false : undefined}
                    descriptionNode={descriptionNode}
                    commercialDetailsNode={<PropertyCommercialDetails property={property as any} lang={lang} />}
                    constructionProgressNode={showProgress && property.constructionStages ? (
                        <ConstructionProgress lang={lang} stages={property.constructionStages} completionPercent={property.completionPercent || 0} />
                    ) : null}
                    amenitiesNode={amenitiesNode}
                    faqNode={faqNode}
                    advisorNode={disp.show_advisor === true && advisor ? (
                        <PropertyAdvisorCard advisor={advisor} lang={lang} propertyTitle={translatedTitle} />
                    ) : null}
                    priceDropNode={disp.show_price_drop_alert !== false ? <PriceDropNotify lang={lang} propertyTitle={property.title} /> : null}
                    shareNode={
                        <ShareButtons
                            title={`${lang === 'en' ? 'Check out this property:' : lang === 'fr' ? 'Découvrez cette propriété :' : 'Mira esta propiedad:'} ${translatedTitle}`}
                            url={`https://www.puntacanainvestmentsrd.com/${lang}/properties/${property.slug}`}
                            lang={lang}
                        />
                    }
                    />
                </main>
                <Footer dict={dict} lang={lang} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-primary-black text-white flex flex-col">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <Navbar dict={dict.nav} lang={lang} />
            <main className="flex-1">

            {/* Extended Hero / Header */}
            <div className="relative min-h-[68vh] md:min-h-[72vh] flex flex-col justify-end pt-28 sm:pt-32 md:pt-36">
                <div className="absolute inset-0">
                    <Image
                        src={property.image}
                        alt={customHeroAlt}
                        fill
                        priority
                        // @ts-ignore
                        fetchPriority="high"
                        sizes="100vw"
                        quality={65}
                        className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-black/60"></div>
                </div>

                <div className="relative z-10 w-full px-5 pb-8 pt-4 sm:px-8 md:p-16">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-6" data-property-hero-actions="true">
                            <Link href={`/${lang}#properties`} prefetch={false} data-property-back-btn="true" className="inline-flex items-center text-luxury-gold hover:text-white uppercase tracking-widest text-xs font-bold transition-colors min-h-[44px] bg-black/50 backdrop-blur-sm px-3 py-2 rounded border border-luxury-gold/30">
                                <FaArrowLeft aria-hidden="true" className="mr-2" /> {dict.properties.filters.allLocations}
                            </Link>
                            <FavoriteButton property={property} lang={lang} variant="detail" />
                        </div>
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                            <div>
                                <div className="flex flex-wrap items-center gap-2 mb-4">
                                    {(() => {
                                        const pricing = getRentalPricingSummary(property as any, lang);
                                        return (
                                            <span className="bg-luxury-gold text-black px-4 py-1 text-xs font-bold uppercase tracking-wider inline-block">
                                                {property.type ? `${property.type} • ` : ""}{pricing.statusBadge}
                                            </span>
                                        );
                                    })()}
                                    {(() => {
                                        const disp = ((property as any)?.display || (property as any)?.specs?.display || {}) as Record<string, any>;
                                        if (disp.show_commercial_badge === false) return null;
                                        const st = (property as any).commercialStage || "";
                                        const map: Record<string, { es: string; en: string; fr: string; cls: string }> = {
                                            off_plan: { es: "En Planos", en: "Off-Plan", fr: "Sur Plan", cls: "bg-teal-700 text-white" },
                                            pre_launch: { es: "Pre-Lanzamiento", en: "Pre-Sales", fr: "Pré-Ventes", cls: "bg-emerald-700 text-white" },
                                            pre_construction: { es: "Pre-Construcción", en: "Pre-Construction", fr: "Pré-Construction", cls: "bg-emerald-700 text-white" },
                                            under_construction: { es: "En Construcción", en: "Under Construction", fr: "En Construction", cls: "bg-amber-700 text-white" },
                                            resale: { es: "Reventa", en: "Resale", fr: "Revente", cls: "bg-indigo-700 text-white" },
                                            turnkey: { es: "Llave en Mano", en: "Turnkey", fr: "Clé en Main", cls: "bg-sky-700 text-white" },
                                        };
                                        const info = st && map[st] ? map[st] : null;
                                        if (!info) return null;
                                        const text = lang === 'en' ? info.en : lang === 'fr' ? info.fr : info.es;
                                        return (
                                            <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider inline-block ${info.cls}`}>
                                                {text}
                                                {disp.show_construction_progress !== false && (st === "pre_construction" || st === "under_construction") && Number(property.completionPercent) > 0
                                                    ? ` • ${property.completionPercent}%`
                                                    : ""}
                                            </span>
                                        );
                                    })()}
                                    {(() => {
                                        const disp = ((property as any)?.display || (property as any)?.specs?.display || {}) as Record<string, any>;
                                        if (disp.show_availability_badge === false) return null;
                                        const inv = String((property as any).inventoryStatus || "Disponible");
                                        if (!inv || inv === "Disponible") return null;
                                        const invMap: Record<string, { es: string; en: string; fr: string; cls: string }> = {
                                            Reservado: { es: "Reservado", en: "Reserved", fr: "Réservé", cls: "bg-amber-500 text-black" },
                                            Vendido: { es: "Vendido", en: "Sold", fr: "Vendu", cls: "bg-rose-700 text-white" },
                                            Alquilado: { es: "Alquilado", en: "Rented", fr: "Loué", cls: "bg-sky-700 text-white" },
                                        };
                                        const badge = invMap[inv];
                                        if (!badge) return null;
                                        return (
                                            <span className={`px-3 py-1 text-xs font-extrabold uppercase tracking-wider inline-block ${badge.cls}`}>
                                                {lang === 'en' ? badge.en : lang === 'fr' ? badge.fr : badge.es}
                                            </span>
                                        );
                                    })()}
                                </div>
                                <h1 className="text-3xl sm:text-4xl md:text-6xl font-serif font-bold text-white mb-2 shadow-black drop-shadow-lg">
                                    {translatedTitle}
                                </h1>
                                <p className="text-xl md:text-2xl text-gray-200 font-light">
                                    {property.locationLabel}
                                </p>
                            </div>
                            <div className="text-left md:text-right flex flex-col items-start md:items-end gap-4" data-detail-pricing="true">
                                {(() => {
                                    const pricing = getRentalPricingSummary(property as any, lang);
                                    if (pricing.isRent) {
                                        return (
                                            <div className="space-y-1.5">
                                                <p className="text-luxury-gold text-3xl md:text-5xl font-bold font-serif leading-tight">
                                                    {pricing.cardPricePrimary}
                                                </p>
                                                {pricing.cardPriceSecondary && (
                                                    <p className="text-white/95 text-lg md:text-2xl font-serif font-semibold">
                                                        {pricing.cardPriceSecondary}
                                                    </p>
                                                )}
                                                {pricing.minStay && pricing.hasNightly && (
                                                    <p className="text-xs uppercase tracking-widest text-gray-300">
                                                        {lang === "en"
                                                            ? `Minimum stay: ${pricing.minStay} nights`
                                                            : lang === "fr"
                                                            ? `Séjour minimum : ${pricing.minStay} nuits`
                                                            : `Estadía mínima: ${pricing.minStay} noches`}
                                                        {pricing.weeklyLabel ? ` · ${pricing.weeklyLabel}` : ""}
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    }
                                    return (
                                        <p className="text-luxury-gold text-3xl md:text-5xl font-bold font-serif">
                                            {(!property.hideFromLabel && (property.preConstruction || property.preLaunch || (property as any).commercialStage === 'off_plan' || (property as any).commercialStage === 'under_construction') && property.status !== 'rent' && property.type !== 'land' && property.type !== 'commercial') && (
                                                <span className="text-lg md:text-2xl align-top mr-1">{lang === 'en' ? 'From' : lang === 'fr' ? 'À partir de' : 'Desde'}</span>
                                            )} {pricing.salePriceLabel}
                                        </p>
                                    );
                                })()}
                                <div className="w-full sm:w-auto">
                                    <BrochureVipDownloadButton
                                        propertySlug={property.slug}
                                        propertyTitle={translatedTitle}
                                        propertyCode={(property as any).internal_code || undefined}
                                        lang={lang}
                                        variant="hero"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-12">
                        {/* Key Stats */}
                        <div className="bg-dark-gray p-8 border border-white/5 grid grid-cols-2 md:grid-cols-3 gap-8 text-center rounded-lg">
                            {property.type !== 'land' && property.type !== 'commercial' && (
                                <div className="flex flex-col items-center">
                                    <FaBed aria-hidden="true" className="text-4xl text-luxury-gold mb-3" />
                                    <span className="text-2xl font-bold">{property.beds}</span>
                                    <span className="text-gray-400 text-xs uppercase tracking-wider">{dict.properties.beds || 'Beds'}</span>
                                </div>
                            )}
                            {property.type !== 'land' && (
                                <div className="flex flex-col items-center">
                                    <FaBath aria-hidden="true" className="text-4xl text-luxury-gold mb-3" />
                                    <span className="text-2xl font-bold">{property.baths}</span>
                                    <span className="text-gray-400 text-xs uppercase tracking-wider">{dict.properties.baths || 'Baths'}</span>
                                </div>
                            )}
                            <div className={`flex flex-col items-center ${property.type === 'land' ? 'col-span-2 md:col-span-3' : property.type === 'commercial' ? 'col-span-2' : ''}`}>
                                <FaRulerCombined aria-hidden="true" className="text-4xl text-luxury-gold mb-3" />
                                <span className="text-2xl font-bold">{property.area} m² / {Math.round(property.area * 10.764).toLocaleString()} ft²</span>
                                <span className="text-gray-400 text-xs uppercase tracking-wider">
                                    {property.type === 'land'
                                        ? (lang === 'en' ? 'Land Area' : lang === 'fr' ? 'Surface du Terrain' : 'Superficie del Terreno')
                                        : (lang === 'en' ? 'Area' : lang === 'fr' ? 'Surface' : 'Área')}
                                </span>
                            </div>
                        </div>

                        {/* Description Intro */}
                        <div>
                            <h2 className="text-2xl font-serif font-bold text-luxury-gold mb-6 uppercase tracking-wider">
                                {lang === 'en' ? 'Description' : lang === 'fr' ? 'Description' : 'Descripción'}
                            </h2>
                            <div className="text-gray-300 leading-relaxed text-lg">
                                <ReactMarkdown
                                    components={{
                                        p: ({ node, ...props }) => <p className="mb-4 whitespace-pre-line text-gray-300" {...props} />,
                                        h1: ({ node, ...props }) => <h2 className="text-2xl md:text-3xl font-serif font-bold bg-gradient-to-r from-luxury-gold via-yellow-200 to-luxury-gold bg-clip-text text-transparent mt-8 mb-4" {...props} />,
                                        h2: ({ node, ...props }) => <h2 className="text-2xl md:text-3xl font-serif font-bold bg-gradient-to-r from-luxury-gold via-yellow-200 to-luxury-gold bg-clip-text text-transparent mt-8 mb-4" {...props} />,
                                        h3: ({ node, ...props }) => <h3 className="text-xl md:text-2xl font-serif font-bold bg-gradient-to-r from-luxury-gold via-yellow-200 to-luxury-gold bg-clip-text text-transparent mt-6 mb-3" {...props} />,
                                        h4: ({ node, ...props }) => <h4 className="text-lg md:text-xl font-serif font-bold bg-gradient-to-r from-luxury-gold via-yellow-200 to-luxury-gold bg-clip-text text-transparent mt-4 mb-2" {...props} />,
                                        strong: ({ node, ...props }) => <strong className="font-bold text-white" {...props} />,
                                        ul: ({ node, ...props }) => <ul className="list-disc pl-6 mb-4 text-gray-300" {...props} />,
                                        li: ({ node, ...props }) => <li className="mb-1" {...props} />,
                                        a: ({ node, ...props }) => <a className="text-luxury-gold underline underline-offset-4 decoration-luxury-gold/80 hover:text-white font-medium transition-all" {...props} />,
                                    }}
                                >
                                    {property.description[lang as 'en' | 'es' | 'fr'] || property.description['en']}
                                </ReactMarkdown>
                            </div>
                        </div>

                        {/* Payment Plan & Confirmed Technical Specs (only renders non-empty confirmed data) */}
                        <PropertyCommercialDetails property={property as any} lang={lang} />

                        {/* Detailed Sections (e.g. Growth Developments) */}
                        {property.detailedSections && property.detailedSections.length > 0 && (
                            <div className="space-y-8">
                                {property.detailedSections.map((section, idx) => (
                                    <div key={idx} className="bg-white/5 p-8 rounded border border-luxury-gold/20">
                                        <h2 className="text-2xl font-serif font-bold text-luxury-gold mb-4 uppercase tracking-wider">
                                            {section.title[lang as 'en' | 'es' | 'fr'] || section.title['en']}
                                        </h2>
                                        <p className="text-gray-300 leading-relaxed text-lg">
                                            {section.content[lang as 'en' | 'es' | 'fr'] || section.content['en']}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Gallery Section */}
                        {galleryImages.length > 0 && (
                            <div>
                                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                                    <h2 className="text-2xl font-serif font-bold text-luxury-gold uppercase tracking-wider">
                                        {lang === 'en' ? 'Gallery' : lang === 'fr' ? 'Galerie' : 'Galería'}
                                    </h2>
                                    <BrochureVipDownloadButton
                                        propertySlug={property.slug}
                                        propertyTitle={translatedTitle}
                                        propertyCode={(property as any).internal_code || undefined}
                                        lang={lang}
                                        variant="gallery"
                                    />
                                </div>
                                <PropertyGallery images={galleryImages} alts={customGalleryAlts} />
                            </div>
                        )}

                        {/* Video & Virtual Tour 360° Section (Independent Fase 4 Toggles with legacy fallback) */}
                        {(() => {
                            const disp = ((property as any)?.display || (property as any)?.specs?.display || {}) as Record<string, any>;
                            const legacyShow = disp.show_video_tour !== false;
                            const showVideo = typeof disp.show_video === 'boolean' ? disp.show_video : legacyShow;
                            const showVirtualTour = typeof disp.show_virtual_tour === 'boolean' ? disp.show_virtual_tour : legacyShow;
                            const normalizeLocalDemoUrl = (raw?: string | null) =>
                                raw ? String(raw).replace(/^https?:\/\/(?:127\.0\.0\.1|localhost):\d+(\/demo-media\/)/i, '$1') : '';
                            const studioFeaturedVideo = seoPayload?.featured_video?.content_url ? seoPayload.featured_video : null;
                            const normalizedPropVideo = normalizeLocalDemoUrl(property.videoUrl);
                            const studioLangMatch = Boolean(
                                studioFeaturedVideo &&
                                String(studioFeaturedVideo.language || '').toLowerCase().slice(0, 2) === lang
                            );
                            const propVideoIsStudioMp4 = /\/media\/marketing_studio\/videos\//i.test(normalizedPropVideo);
                            // True multilingual routing: when an official Studio video exists in the visitor's exact language (/es/, /en/, /fr/),
                            // ALWAYS play that language version (while keeping any custom YouTube/Vimeo override intact).
                            const useStudioVideo = Boolean(
                                studioFeaturedVideo && (studioLangMatch || !normalizedPropVideo || propVideoIsStudioMp4)
                            );
                            const resolvedVideoUrl = useStudioVideo
                                ? (studioFeaturedVideo?.content_url || normalizedPropVideo)
                                : (normalizedPropVideo || studioFeaturedVideo?.content_url || '');
                            const isStudioFeatured = Boolean(
                                studioFeaturedVideo && resolvedVideoUrl === studioFeaturedVideo.content_url
                            );
                            const resolvedVideoPoster = isStudioFeatured && studioFeaturedVideo?.thumbnail_url ? studioFeaturedVideo.thumbnail_url : undefined;
                            const resolvedTourUrl = normalizeLocalDemoUrl(property.virtualTourUrl);
                            const renderVideo = Boolean(showVideo && resolvedVideoUrl);
                            const renderTour = Boolean(showVirtualTour && resolvedTourUrl);
                            if (!renderVideo && !renderTour) return null;
                            return (
                                <div className={`grid grid-cols-1 ${renderVideo && renderTour ? 'md:grid-cols-2' : ''} gap-8`}>
                                    {renderVideo && (
                                        <div
                                            data-property-video-block="true"
                                            data-studio-featured-video={isStudioFeatured ? "true" : "false"}
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                                                <h2 className="text-2xl font-serif font-bold text-luxury-gold uppercase tracking-wider">
                                                    Video Tour
                                                </h2>
                                                {isStudioFeatured && (
                                                    <span className="text-[11px] uppercase tracking-widest px-2.5 py-1 rounded border border-luxury-gold/40 bg-luxury-gold/10 text-luxury-gold">
                                                        {lang === 'en' ? 'Official Studio Presentation' : lang === 'fr' ? 'Présentation Officielle Studio' : 'Presentación Oficial PCI'}
                                                    </span>
                                                )}
                                            </div>
                                            <VideoPlayer url={resolvedVideoUrl} title={studioFeaturedVideo?.title || "Video Tour"} poster={resolvedVideoPoster} />
                                        </div>
                                    )}
                                    {renderTour && (
                                        <div data-property-tour360-block="true">
                                            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                                                <h2 className="text-2xl font-serif font-bold text-luxury-gold uppercase tracking-wider">
                                                    {lang === 'en' ? '360° Virtual Tour' : lang === 'fr' ? 'Visite Virtuelle 360°' : 'Tour Virtual 360°'}
                                                </h2>
                                                <a
                                                    href={resolvedTourUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-full border border-luxury-gold/40 bg-luxury-gold/10 text-luxury-gold hover:bg-luxury-gold hover:text-black transition-all"
                                                >
                                                    {lang === 'en' ? 'Open Full Screen ↗' : lang === 'fr' ? 'Ouvrir en plein écran ↗' : 'Abrir en pantalla completa ↗'}
                                                </a>
                                            </div>
                                            <VideoPlayer
                                                url={resolvedTourUrl}
                                                poster={property.image}
                                                lang={lang}
                                                isVirtualTour
                                                title={lang === 'en' ? '360° Virtual Tour' : lang === 'fr' ? 'Visite Virtuelle 360°' : 'Tour Virtual 360°'}
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })()}

                        {/* Calculations Section */}
                        {(() => {
                            const disp = ((property as any)?.display || (property as any)?.specs?.display || {}) as Record<string, any>;
                            const showMortgage = disp.show_mortgage_calculator !== false && property.status === 'sale' && property.price > 0;
                            const showRoi = disp.show_roi_calculator !== false && property.status === 'sale' && property.price > 0;
                            const showProgress = disp.show_construction_progress !== false && property.status === 'sale' && Array.isArray(property.constructionStages) && property.constructionStages.length > 0;
                            if (!showMortgage && !showRoi && !showProgress) return null;
                            return (
                                <div className="space-y-8">
                                    {showMortgage && (
                                        <MortgageCalculator price={property.price} lang={lang} />
                                    )}

                                    {/* ROI Calculator only for sale properties */}
                                    {showRoi && (
                                        <ROICalculator
                                            price={property.price}
                                            dict={dict.calculator}
                                            propertyType={property.type}
                                            initialNightlyRate={Number((property as any)?.specs?.roi_nightly_rate || 0) || undefined}
                                            defaultConfotur={disp.show_confotur === false ? false : undefined}
                                        />
                                    )}

                                    {/* Construction Progress */}
                                    {showProgress && property.constructionStages && (
                                        <ConstructionProgress
                                            lang={lang}
                                            stages={property.constructionStages}
                                            completionPercent={property.completionPercent || 0}
                                        />
                                    )}
                                </div>
                            );
                        })()}

                        {/* Features */}
                        {(((property as any)?.display || (property as any)?.specs?.display || {}).show_amenities !== false) && (
                        <div>
                            <h2 className="text-2xl font-serif font-bold text-luxury-gold mb-6 uppercase tracking-wider">
                                {lang === 'en' ? 'Amenities' : lang === 'fr' ? 'Commodités' : 'Amenidades'}
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {(property.features[lang as 'en' | 'es' | 'fr'] || []).map((feat, idx) => (
                                    <div key={idx} className="flex items-center gap-3 bg-white/5 p-4 rounded hover:bg-white/10 transition-colors">
                                        <div className="bg-luxury-gold/20 p-2 rounded-full">
                                            <FaCheck aria-hidden="true" className="text-luxury-gold" />
                                        </div>
                                        <span className="text-gray-200">{feat}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        )}

                        {/* Verified Zero-Invention FAQ Section (SEO + GEO AI Citations) */}
                        {Array.isArray(seoPayload?.faq_items) && seoPayload.faq_items.length > 0 && (
                            <section data-property-faq-section="true" className="pt-4">
                                <h2 className="text-2xl font-serif font-bold text-luxury-gold mb-6 uppercase tracking-wider">
                                    {lang === 'en'
                                        ? 'Frequently Asked Questions'
                                        : lang === 'fr'
                                        ? 'Questions Fréquentes'
                                        : 'Preguntas Frecuentes'}
                                </h2>
                                <div className="space-y-3">
                                    {seoPayload.faq_items.map((item, idx) => (
                                        <details
                                            key={idx}
                                            open={idx === 0}
                                            className="group rounded-lg border border-white/10 bg-white/5 px-5 py-4 open:border-luxury-gold/40 open:bg-white/[0.07] transition-colors"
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
                        )}
                    </div>

                    {/* Sidebar / Contact */}
                    <div className="lg:col-span-1">
                        <div className="bg-dark-gray p-8 border-t-4 border-luxury-gold sticky top-24 shadow-2xl">
                            {(() => {
                                const disp = ((property as any)?.display || (property as any)?.specs?.display || {}) as Record<string, any>;
                                const advisor = (property as any)?.advisor;
                                if (disp.show_advisor !== true || !advisor) return null;
                                return (
                                    <PropertyAdvisorCard
                                        advisor={advisor}
                                        lang={lang}
                                        propertyTitle={translatedTitle}
                                    />
                                );
                            })()}
                            {(() => {
                                const isPreSale = Boolean(
                                    property.preConstruction ||
                                    property.preLaunch ||
                                    (property as any).commercialStage === 'off_plan' ||
                                    (property as any).commercialStage === 'pre_construction' ||
                                    (property as any).commercialStage === 'under_construction'
                                );
                                const isRentOp = property.status === 'rent';
                                const salesBadge =
                                    lang === 'en'
                                        ? 'PRIVATE ADVISORY · RESPONSE IN MINUTES'
                                        : lang === 'fr'
                                        ? 'CONSEIL PRIVÉ · RÉPONSE RAPIDE'
                                        : 'ASESORÍA PRIVADA · RESPUESTA EN MINUTOS';
                                const salesHeading = isRentOp
                                    ? lang === 'en'
                                        ? 'Check Dates & Reserve Your Stay Today'
                                        : lang === 'fr'
                                        ? 'Vérifiez les Dates et Réservez Votre Séjour'
                                        : 'Consulta Fechas y Reserva tu Estadía Hoy'
                                    : isPreSale
                                    ? lang === 'en'
                                        ? 'Secure Your Unit Today — Live Availability & Price List'
                                        : lang === 'fr'
                                        ? 'Réservez Votre Unité — Disponibilités et Tarifs Officiels'
                                        : 'Asegura tu Unidad Hoy — Recibe Disponibilidad y Precios'
                                    : lang === 'en'
                                    ? 'Interested in This Property? Request Private Details'
                                    : lang === 'fr'
                                    ? 'Intéressé par Cette Propriété ? Demandez le Dossier Privé'
                                    : '¿Te Interesa Esta Propiedad? Recibe Dossier y Cita Privada';
                                const salesSub =
                                    lang === 'en'
                                        ? 'Speak directly with our senior Punta Cana Investments advisors — zero obligation, direct developer conditions.'
                                        : lang === 'fr'
                                        ? 'Échangez directement avec nos conseillers Punta Cana Investments — sans engagement, conditions directes promoteur.'
                                        : 'Recibe atención directa de nuestro equipo en Punta Cana Investments — sin compromiso y con condiciones directas.';
                                const trustPoints =
                                    lang === 'en'
                                        ? [
                                              'Updated availability & official price list',
                                              'Tailored payment plan & realistic ROI breakdown',
                                              'Private visit, virtual tour & legal guidance included',
                                          ]
                                        : lang === 'fr'
                                        ? [
                                              'Disponibilités en direct et grille tarifaire officielle',
                                              'Plan de paiement sur mesure et projection ROI détaillée',
                                              'Visite privée ou virtuelle et conseil juridique offerts',
                                          ]
                                        : [
                                              'Disponibilidad actualizada y lista oficial de precios',
                                              'Plan de pago flexible y proyección real de retorno (ROI)',
                                              'Visita privada, tour virtual y asesoría legal sin costo',
                                          ];
                                const intentChips =
                                    lang === 'en'
                                        ? [
                                              {
                                                  label: 'Price list & floor plans',
                                                  message: `Hello, I am interested in "${translatedTitle}". Please send me the updated price list, available units, and floor plans.`,
                                              },
                                              {
                                                  label: 'Private / virtual tour',
                                                  message: `Hello, I would like to schedule a private visit or live virtual tour for "${translatedTitle}".`,
                                              },
                                              {
                                                  label: 'Payment plan & reservation',
                                                  message: `Hello, please share the payment plan, reservation process, and estimated rental ROI for "${translatedTitle}".`,
                                              },
                                          ]
                                        : lang === 'fr'
                                        ? [
                                              {
                                                  label: 'Tarifs et plans',
                                                  message: `Bonjour, je suis intéressé(e) par « ${translatedTitle} ». Merci de m'envoyer la liste des prix à jour, les unités disponibles et les plans.`,
                                              },
                                              {
                                                  label: 'Visite privée / virtuelle',
                                                  message: `Bonjour, je souhaite planifier une visite privée ou virtuelle en direct pour « ${translatedTitle} ».`,
                                              },
                                              {
                                                  label: 'Plan de paiement & réservation',
                                                  message: `Bonjour, pouvez-vous m'envoyer le plan de paiement, les conditions de réservation et l'estimation ROI pour « ${translatedTitle} » ?`,
                                              },
                                          ]
                                        : [
                                              {
                                                  label: 'Lista de precios y planos',
                                                  message: `Hola, estoy interesado en "${translatedTitle}". Por favor envíenme la lista de precios actualizada, unidades disponibles y planos.`,
                                              },
                                              {
                                                  label: 'Agendar visita / tour virtual',
                                                  message: `Hola, me gustaría agendar una visita privada o recorrido virtual en vivo para conocer "${translatedTitle}".`,
                                              },
                                              {
                                                  label: 'Plan de pago y reserva',
                                                  message: `Hola, quisiera recibir detalles del plan de pago, proceso de reserva y proyección de rentabilidad de "${translatedTitle}".`,
                                              },
                                          ];
                                const ctaLabel = isRentOp
                                    ? lang === 'en'
                                        ? 'Check Availability Now'
                                        : lang === 'fr'
                                        ? 'Vérifier les Disponibilités'
                                        : 'Consultar Disponibilidad Ahora'
                                    : lang === 'en'
                                    ? 'Get Availability & Pricing Now'
                                    : lang === 'fr'
                                    ? 'Recevoir Disponibilités et Tarifs'
                                    : 'Solicitar Disponibilidad y Precios';
                                const msgPlaceholder =
                                    lang === 'en'
                                        ? `Tell us if you prefer prices, floor plans, or a call about ${translatedTitle}...`
                                        : lang === 'fr'
                                        ? `Indiquez si vous souhaitez les tarifs, plans ou un appel pour ${translatedTitle}...`
                                        : `Cuéntanos si deseas lista de precios, planos o agendar una llamada sobre ${translatedTitle}...`;
                                return (
                                    <div data-property-vip-inquiry="true">
                                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-luxury-gold bg-luxury-gold/10 border border-luxury-gold/30 px-2.5 py-1 rounded-full mb-3">
                                            ★ {salesBadge}
                                        </span>
                                        <h2 className="text-xl md:text-2xl font-serif font-bold text-white leading-snug mb-2">
                                            {salesHeading}
                                        </h2>
                                        <p className="text-gray-300 text-xs sm:text-sm leading-relaxed mb-4">
                                            {salesSub}
                                        </p>
                                        <ul className="space-y-1.5 mb-5 bg-black/40 border border-white/10 rounded-lg p-3">
                                            {trustPoints.map((pt) => (
                                                <li key={pt} className="flex items-start gap-2 text-xs text-gray-200">
                                                    <FaCheck aria-hidden="true" className="text-luxury-gold mt-0.5 shrink-0 text-[11px]" />
                                                    <span>{pt}</span>
                                                </li>
                                            ))}
                                        </ul>

                                        <ContactForm
                                            dict={dict.contact.form}
                                            subject={`${lang === 'en' ? 'Inquiry about' : lang === 'fr' ? 'Demande concernant' : 'Consulta sobre'}: ${translatedTitle}`}
                                            className="mt-2"
                                            lang={lang}
                                            ctaLabel={ctaLabel}
                                            messagePlaceholder={msgPlaceholder}
                                            intentChips={intentChips}
                                            propertyData={JSON.stringify({
                                                id: property.id,
                                                technicalId: property.id,
                                                idSource: isLocalSandboxEnabled() ? 'Catálogo Local Fases 1–8' : 'Sanity CMS (campo id)',
                                                title: translatedTitle,
                                                internal_code: (property as any).internal_code || null,
                                                permanentCode: (property as any).internal_code || null,
                                                canonical_key: (property as any).canonical_key || null,
                                                code_number: (property as any).code_number || null,
                                                slug: property.slug,
                                                location: property.locationLabel,
                                                price: property.price,
                                                isStartingPrice: Boolean(
                                                    !property.hideFromLabel &&
                                                    (property.preConstruction ||
                                                        property.preLaunch ||
                                                        (property as any).commercialStage === 'off_plan' ||
                                                        (property as any).commercialStage === 'under_construction') &&
                                                    property.status !== 'rent' &&
                                                    property.type !== 'land' &&
                                                    property.type !== 'commercial'
                                                ),
                                                area: property.area,
                                                type: property.type
                                            })}
                                        />
                                    </div>
                                );
                            })()}

                            <div className="mt-6 pt-6 border-t border-white/10">
                                <BrochureVipDownloadButton
                                    propertySlug={property.slug}
                                    propertyTitle={translatedTitle}
                                    propertyCode={(property as any).internal_code || undefined}
                                    lang={lang}
                                />
                            </div>

                            <div className="mt-5 text-center pt-5 border-t border-white/10">
                                <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-3">
                                    {lang === 'en' ? 'Prefer instant WhatsApp?' : lang === 'fr' ? 'Préférez WhatsApp direct ?' : '¿Prefieres atención inmediata por WhatsApp?'}
                                </p>
                                <a
                                    href={officialWa.wa_url}
                                    data-official-whatsapp-link="true"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full flex items-center justify-center gap-2.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-emerald-300 hover:text-emerald-200 font-bold text-sm py-3 px-4 rounded-lg transition-all min-h-[48px]"
                                >
                                    <FaWhatsapp aria-hidden="true" className="text-xl shrink-0" />
                                    <span>
                                        {lang === 'en'
                                            ? 'Chat Directly on WhatsApp'
                                            : lang === 'fr'
                                            ? 'Discuter Directement sur WhatsApp'
                                            : 'Hablar Ahora por WhatsApp'}
                                    </span>
                                </a>
                            </div>

                            {/* Social Share Buttons */}
                            <ShareButtons
                                title={`${lang === 'en' ? 'Check out this property:' : lang === 'fr' ? 'Découvrez cette propriété :' : 'Mira esta propiedad:'} ${translatedTitle}`}
                                url={`https://www.puntacanainvestmentsrd.com/${lang}/properties/${property.slug}`}
                                lang={lang}
                            />

                            {(((property as any)?.display || (property as any)?.specs?.display || {}).show_price_drop_alert !== false) && (
                                <PriceDropNotify lang={lang} propertyTitle={property.title} />
                            )}
                        </div>
                    </div>
                </div>
            </div>
            </main>

            <Footer dict={dict} lang={lang} />
        </div>
    );
}
