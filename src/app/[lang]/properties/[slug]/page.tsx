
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

// Sanity imports
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { PROPERTY_BY_SLUG_QUERY } from "@/sanity/lib/queries";
import { Property, properties } from "@/data/properties";
import { fetchLocalSandboxPropertyBySlug, getPhase4BackendBaseUrl, isLocalSandboxEnabled } from "@/lib/localSandbox";
import { fetchOfficialWhatsAppContact } from "@/lib/officialWhatsApp";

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
    } | null;
    faq_items?: { q: string; a: string }[];
    organization?: {
        name: string;
        url: string;
        telephone: string;
        areaServed: string;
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
                cache: "no-store",
                signal: AbortSignal.timeout(2500),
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
    
    let keywordList = seo?.keywords ? seo.keywords[lang as 'en' | 'es' | 'fr'] : [];
    if (!keywordList || keywordList.length === 0) {
        const loc = property.locationLabel || 'Punta Cana';
        
        if (property.status === 'rent') {
            if (lang === 'en') {
                keywordList = [
                    `Punta Cana ${property.type} for rent`,
                    `${translatedTitleText}`,
                    `Rent in ${loc}`,
                    ...(pricingMeta.hasNightly ? [`Nightly rental ${loc}`, `Vacation rental Punta Cana`] : []),
                    ...(pricingMeta.hasMonthly ? [`Monthly rental ${loc}`, `Long term rental Punta Cana`] : []),
                ];
            } else if (lang === 'fr') {
                keywordList = [
                    `Location ${property.type === 'villa' ? 'villa' : 'appartement'} Punta Cana`,
                    `${translatedTitleText}`,
                    `Location à ${loc}`,
                    ...(pricingMeta.hasNightly ? [`Location par nuit ${loc}`, `Location saisonnière Punta Cana`] : []),
                    ...(pricingMeta.hasMonthly ? [`Location mensuelle ${loc}`, `Location longue durée Punta Cana`] : []),
                ];
            } else {
                keywordList = [
                    `${property.type === 'villa' ? 'Villa' : 'Apartamento'} en renta en ${loc}`,
                    `${translatedTitleText}`,
                    `Alquiler en ${loc}`,
                    ...(pricingMeta.hasNightly ? [`Renta por noches ${loc}`, `Renta vacacional Punta Cana`] : []),
                    ...(pricingMeta.hasMonthly ? [`Renta mensual ${loc}`, `Alquiler a largo plazo en ${loc}`] : []),
                ];
            }
        } else if (lang === 'en') {
             keywordList = [
                 `Punta Cana ${property.type} for sale`,
                 `${property.title}`,
                 `${property.type} in ${loc}`,
                 `Dominican Republic Real Estate`,
                 `Buy property in Punta Cana`
             ];
             if (property.type === 'land') keywordList.push(`Land for hotel development ${loc}`, `Beachfront land for sale`, `Plots in ${loc}`);
             if (property.type === 'commercial') keywordList.push(`Commercial real estate ${loc}`, `Retail space Punta Cana`, `Invest in commercial properties DR`);
             if (property.type === 'condohotel') keywordList.push(`Condo hotel for sale ${loc}`, `Hotel investment Punta Cana`, `Resort for sale Dominican Republic`, `High ROI condo hotel`);
             if (property.type === 'resorts' || property.title.toLowerCase().includes('hotel')) keywordList.push(`Hotels for sale Dominican Republic`, `Resorts for sale in Punta Cana`);
             if (loc.toLowerCase().includes('miches')) keywordList.push(`Invest in Miches`, `Hotels for sale in Miches`, `Land for hotel development Miches`);
        } else if (lang === 'fr') {
             keywordList = [
                 `Achat ${property.type === 'villa' ? 'villa' : (property.type === 'land' ? 'terrain' : (property.type === 'commercial' ? 'local commercial' : 'appartement'))} Punta Cana`,
                 `${property.title}`,
                 `${property.type === 'land' ? 'acheter un terrain' : 'acheter une propriété'} à ${loc}`,
                 `Immobilier République Dominicaine`,
                 `Investissement à Punta Cana`
             ];
             if (property.type === 'land') keywordList.push(`Terrains de développement hôtelier ${loc}`, `Terrain en bord de mer à vendre`, `Terrains à vendre à ${loc}`);
             if (property.type === 'commercial') keywordList.push(`Immobilier commercial ${loc}`, `Local commercial Punta Cana`, `Investir dans l'immobilier commercial République Dominicaine`);
             if (property.type === 'condohotel') keywordList.push(`Condo-hôtel à vendre ${loc}`, `Investissement hôtelier Punta Cana`, `Hôtel à vendre République Dominicaine`, `Condo-hôtel haut rendement`);
             if (property.type === 'resorts' || property.title.toLowerCase().includes('hotel')) keywordList.push(`Hôtels à vendre République Dominicaine`, `Resorts à vendre à Punta Cana`);
             if (loc.toLowerCase().includes('miches')) keywordList.push(`Investir à Miches`, `Hôtels à vendre à Miches`, `Terrain pour développement hôtelier Miches`);
        } else {
             keywordList = [
                 `${property.type === 'villa' ? 'Villa' : (property.type === 'land' ? 'Terreno' : (property.type === 'commercial' ? 'Local Comercial' : 'Apartamento'))} en venta en Punta Cana`,
                 `${property.title}`,
                 `${property.type === 'land' ? 'Comprar Terreno' : 'Comprar Propiedad'} en ${loc}`,
                 `Bienes Raíces República Dominicana`,
                 `Inversión en Punta Cana`
             ];
             if (property.type === 'land') keywordList.push(`Terrenos para construir hoteles en las playas`, `Solares en venta en ${loc}`, `Especialista en terrenos República Dominicana`, `Terreno para desarrollar hoteles`);
             if (property.type === 'commercial') keywordList.push(`Locales comerciales en ${loc}`, `Inversión comercial Punta Cana`);
             if (property.type === 'condohotel') keywordList.push(`Condo hotel en venta`, `Inversión hotelera Punta Cana`, `Apartahotel en venta`);
             if (property.type === 'resorts' || property.title.toLowerCase().includes('hotel')) keywordList.push(`Hoteles en ventas`, `Resort en venta en Punta Cana`);
             if (loc.toLowerCase().includes('miches')) keywordList.push(`Inversiones en Miches`, `Hoteles en Miches en ventas`, `Terreno para desarrollar hoteles en Miches`);
        }
    }
    const keywords = keywordList.join(', ');
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puntacanainvestmentsrd.com';
    const canonicalUrl = `${baseUrl}/${lang}/properties/${slug}`;

    const statusText = property.status === 'rent' ? (lang === 'fr' ? 'LOCATION' : lang === 'es' ? 'ALQUILER' : 'RENT') : (lang === 'fr' ? 'VENTE' : lang === 'es' ? 'VENTA' : 'SALE');
    const socialTitle = `[${statusText} - ${metaPriceText}] ${cleanTitle} | Punta Cana Investments`;

    const mainAlt = (seo as any)?.main_image_alt?.[lang] || property.title;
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
                    url: property.image.includes('cdn.sanity.io') ? `${property.image}&w=1200&h=630&fit=crop` : property.image,
                    width: 1200,
                    height: 630,
                    alt: mainAlt,
                }
            ],
            locale: lang === 'fr' ? 'fr_FR' : lang === 'es' ? 'es_DO' : 'en_US',
            type: 'website',
            siteName: 'Punta Cana Investments',
        },
        twitter: {
            card: 'summary_large_image',
            title: socialTitle,
            description: description,
            images: [property.image.includes('cdn.sanity.io') ? `${property.image}&w=1200&h=630&fit=crop` : property.image],
        },
        alternates: {
            canonical: canonicalUrl,
            languages: {
                en: `${baseUrl}/en/properties/${slug}`,
                es: `${baseUrl}/es/properties/${slug}`,
                fr: `${baseUrl}/fr/properties/${slug}`,
                'x-default': `${baseUrl}/en/properties/${slug}`
            }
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

    const listingNode: Record<string, any> = {
        '@type': 'RealEstateListing',
        '@id': `${listingUrl}#listing`,
        url: listingUrl,
        name: localizedTitle,
        description: cleanDesc ? (cleanDesc.length > 250 ? cleanDesc.slice(0, 250) + '...' : cleanDesc) : localizedTitle,
        mainEntity: propertyEntity,
        offers: offer
    };

    const orgNode: Record<string, any> = {
        '@type': 'RealEstateAgent',
        '@id': `${baseUrl}/#organization`,
        name: seoPayload?.organization?.name || 'Punta Cana Investments',
        url: seoPayload?.organization?.url || baseUrl,
        telephone: seoPayload?.organization?.telephone || '+1-829-408-4322',
        areaServed: seoPayload?.organization?.areaServed || 'Punta Cana, Cap Cana, Bávaro, Miches, Dominican Republic',
    };

    const graph: Record<string, any>[] = [listingNode, orgNode];

    const fv = seoPayload?.featured_video;
    const effectiveVideoUrl = (fv?.content_url || property.videoUrl || '').trim();
    if (effectiveVideoUrl) {
        graph.push({
            '@type': 'VideoObject',
            '@id': `${listingUrl}#video`,
            name: fv?.title || `${localizedTitle} — Video Tour`,
            description: (fv?.description || cleanDesc || localizedTitle).slice(0, 300),
            thumbnailUrl: fv?.thumbnail_url || property.image || `${baseUrl}/og-image.jpg`,
            contentUrl: effectiveVideoUrl,
            embedUrl: listingUrl,
            uploadDate: fv?.upload_date || new Date().toISOString(),
            ...(fv?.duration_iso ? { duration: fv.duration_iso } : {}),
            inLanguage: fv?.language || lang,
            publisher: { '@id': `${baseUrl}/#organization` },
        });
    }

    const faqs = Array.isArray(seoPayload?.faq_items) ? seoPayload!.faq_items!.filter((f) => f && f.q && f.a) : [];
    if (faqs.length > 0) {
        graph.push({
            '@type': 'FAQPage',
            '@id': `${listingUrl}#faq`,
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

export default async function PropertyPage({ params }: { params: Promise<{ lang: string, slug: string }> }) {
    const { lang, slug } = await params;
    const dict = await getDictionary(lang as "es" | "en" | "fr");

    let property: Property;
    if (isLocalSandboxEnabled()) {
        const sbProp = await fetchLocalSandboxPropertyBySlug(slug);
        if (!sbProp) {
            notFound();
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
            notFound();
        }
    }

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puntacanainvestmentsrd.com';
    const [seoPayload, officialWa] = await Promise.all([
        fetchPublicPropertySeo(property.slug || slug, lang),
        fetchOfficialWhatsAppContact(),
    ]);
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

    return (
        <main className="min-h-screen bg-primary-black text-white">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <Navbar dict={dict.nav} lang={lang} />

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
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 100vw"
                        quality={75}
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
                                <FaRulerCombined className="text-4xl text-luxury-gold mb-3" />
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
                                            <h2 className="text-2xl font-serif font-bold text-luxury-gold mb-6 uppercase tracking-wider">
                                                Tour Virtual 360°
                                            </h2>
                                            <VideoPlayer url={resolvedTourUrl} title="Virtual Tour" />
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
                            <h3 className="text-xl font-bold text-white mb-2">{dict.contact.title}</h3>
                            <p className="text-gray-400 text-sm mb-6">
                                {dict.contact.subtitle}
                            </p>

                            <ContactForm
                                dict={dict.contact.form}
                                subject={`${lang === 'en' ? 'Inquiry about' : lang === 'fr' ? 'Demande concernant' : 'Consulta sobre'}: ${translatedTitle}`}
                                className="mt-4"
                                lang={lang}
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

                            <div className="mt-6 pt-6 border-t border-white/10">
                                <BrochureVipDownloadButton
                                    propertySlug={property.slug}
                                    propertyTitle={translatedTitle}
                                    propertyCode={(property as any).internal_code || undefined}
                                    lang={lang}
                                />
                            </div>

                            <div className="mt-6 text-center pt-6 border-t border-white/10">
                                <p className="text-sm text-gray-300 font-medium mb-4">WhatsApp:</p>
                                <a href={officialWa.wa_url} data-official-whatsapp-link="true" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-green-500 hover:text-green-400 font-bold text-lg transition-colors min-h-[48px]">
                                    <FaWhatsapp aria-hidden="true" className="text-2xl" /> {lang === 'en' ? 'Direct Chat' : lang === 'fr' ? 'Chat Direct' : 'Chat Directo'}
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

            <Footer dict={dict} lang={lang} />
        </main>
    );
}
