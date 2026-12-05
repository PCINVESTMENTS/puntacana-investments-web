"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useMemo, useRef } from "react";
import { Property } from "@/data/properties";
import { FaBed, FaBath, FaRulerCombined, FaSearch, FaArrowRight, FaExchangeAlt, FaHeart, FaWhatsapp, FaCrown } from "react-icons/fa";
import { ScrollReveal } from "../ui/ScrollReveal";
import { useCompare } from "@/components/property/CompareContext";
import { useFavorites } from "@/components/property/FavoritesContext";
import FavoriteButton from "@/components/property/FavoriteButton";
import PropertyCardCarousel from "@/components/property/PropertyCardCarousel";
import BrochureVipDownloadButton from "@/components/property/BrochureVipDownloadButton";
import { getRentalPricingSummary } from "@/lib/propertyPricing";
import {
    formatTypologyPrice,
    getPropertyTypologies,
    getTypologyLocalizedBadge,
    getTypologyLocalizedName,
} from "@/lib/propertyTypologies";
import {
    computeLocationZoneCounts,
    getDestinationBySlug,
    getGroupedSubzonesForDestination,
    getSubzoneBySlug,
    getSubzonesForDestination,
    matchesLocationAndZone,
} from "@/lib/locationTaxonomy";

interface PropertyListingsProps {
    dict: {
        title: string;
        subtitle: string;
        viewDetails: string;
        filters: {
            allLocations: string;
            allTypes: string;
            maxPrice: string;
            search: string;
        };
        exploreMore: string;
        featuredProperties?: string;
        types: {
            all: string;
            condo: string;
            condohotel?: string;
            villa: string;
            penthouse: string;
            land: string;
            commercial: string;
            resorts?: string;
        };
        priceRanges: {
            any: string;
            "200k": string;
            "500k": string;
            "1m": string;
            "1m_plus": string;
        };
    };
    lang: string;
    locations?: readonly { title: string; slug: string }[];
    featured?: boolean;
    showFeaturedOnly?: boolean;
    featuredLimit?: number;
    featuredCategory?: 'sale' | 'rent';
    sectionId?: string;
    sectionTitle?: string;
    initialFilters?: {
        location?: string;
        zone?: string;
        type?: string;
        status?: string;
        maxPrice?: string;
        project?: string;
    };
    lockedStatus?: 'sale' | 'rent';
    exploreLink?: string;
    initialData: Property[];
    isH1?: boolean;
    hideSectionHeader?: boolean;
    preserveInitialOrder?: boolean;
    locationPlacements?: Record<string, string[]>;
}

const translatePropertyTitle = (title: string, lang: string) => {
    if (!title || lang === 'es') return title;
    
    // Exact translations for Sanity long properties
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

    if (lang === 'en') {
        translatedTitle = translatedTitle.replace(/^Apartamentos\s*\|\s*/i, 'Apartments | ');
        translatedTitle = translatedTitle.replace(/^(Solares|Terrenos)\s*\|\s*/i, 'Land | ');
        translatedTitle = translatedTitle.replace(/^Locales Comerciales\s*\|\s*/i, 'Commercial Properties | ');
        translatedTitle = translatedTitle.replace(/^Edificios\s*\|\s*/i, 'Buildings | ');
        translatedTitle = translatedTitle.replace(/^Proyectos\s*\|\s*/i, 'Projects | ');
    }
    // Villas, Penthouses, Condos are mostly the same in English
    return translatedTitle;
};

const getLocalizedTitle = (property: Property, lang: string) => {
    if (lang === 'en' && property.titleEn) return property.titleEn;
    if (lang === 'es' && property.titleEs) return property.titleEs;
    if (lang === 'fr' && property.titleFr) return property.titleFr;
    return translatePropertyTitle(property.title, lang);
};

const isBeachfrontLand = (p: Property): boolean => {
    const titleLower = (p.title || "").toLowerCase();
    const slugLower = (p.slug || "").toLowerCase();
    const descLower = ((p.description?.es || "") + " " + (p.description?.en || "")).toLowerCase();
    
    // Check title/slug
    if (titleLower.includes('playa') || titleLower.includes('beach') || titleLower.includes('mar') || titleLower.includes('ocean')) return true;
    if (slugLower.includes('playa') || slugLower.includes('beach') || slugLower.includes('mar') || slugLower.includes('ocean')) return true;
    
    // Check description
    if (descLower.includes('frente de playa') || descLower.includes('frente al mar') || descLower.includes('beachfront') || descLower.includes('oceanfront')) return true;
    
    // Check features
    const featuresList = [
        ...(p.features?.es || []),
        ...(p.features?.en || []),
        ...(p.features?.fr || [])
    ].map(f => f.toLowerCase());
    
    return featuresList.some(f => 
        f.includes('playa') || 
        f.includes('beach') || 
        f.includes('mar') || 
        f.includes('ocean') || 
        f.includes('frente')
    );
};

function CompareToggle({ property, lang }: { property: Property, lang: string }) {
    const { addToCompare, removeFromCompare, isComparing } = useCompare();
    const active = isComparing(property.id);

    return (
        <button
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                active ? removeFromCompare(property.id) : addToCompare(property);
            }}
            className={`absolute bottom-4 left-4 z-20 p-4 rounded-full transition-all duration-300 shadow-lg ${active
                ? "bg-luxury-gold text-black scale-110"
                : "bg-black/60 text-white hover:bg-luxury-gold/80 hover:text-black"
                }`}
            title={active ? (lang === 'en' ? "Remove from comparison" : lang === 'fr' ? "Retirer de la comparaison" : "Quitar de comparación") : (lang === 'en' ? "Add to comparison" : lang === 'fr' ? "Ajouter à la comparaison" : "Añadir a comparación")}
            aria-label={active ? (lang === 'en' ? "Remove from comparison" : lang === 'fr' ? "Retirer de la comparaison" : "Quitar de comparación") : (lang === 'en' ? "Add to comparison" : lang === 'fr' ? "Ajouter à la comparaison" : "Añadir a comparación")}
        >
            <FaExchangeAlt aria-hidden="true" className={active ? "rotate-180 transition-transform" : ""} />
        </button>
    );
}

const EMPTY_LOCATION_PLACEMENTS: Record<string, string[]> = {};

export default function PropertyListings({
    dict,
    lang,
    locations = [],
    featured = false,
    showFeaturedOnly = false,
    featuredLimit = 6,
    featuredCategory = 'sale',
    sectionId = 'properties',
    sectionTitle,
    initialFilters = {},
    lockedStatus,
    exploreLink,
    initialData,
    isH1 = false,
    hideSectionHeader = false,
    preserveInitialOrder = false,
    locationPlacements = EMPTY_LOCATION_PLACEMENTS,
}: PropertyListingsProps) {
    const l = lang === "en" ? "en" : lang === "fr" ? "fr" : "es";
    const initialLoc = initialFilters.location || "all";
    const initialZone = initialFilters.zone || "all";
    const initialType = initialFilters.type || "all";
    const initialStatus = lockedStatus || initialFilters.status || (featured ? featuredCategory : "all");
    const initialMaxPrice = initialFilters.maxPrice || "any";
    const initialProject = initialFilters.project || null;

    const sortByLocationPlacement = (list: Property[], locKey: string) => {
        if (featured || !locKey || locKey === "all") return list;
        const pinned = locationPlacements?.[locKey.toLowerCase()] || [];
        if (!pinned.length) return list;
        const rankMap = new Map(pinned.map((s, idx) => [s, idx]));
        return [...list].sort((a, b) => {
            const slugA = typeof a.slug === "object" && a.slug !== null ? (a.slug as any).current : a.slug;
            const slugB = typeof b.slug === "object" && b.slug !== null ? (b.slug as any).current : b.slug;
            const ra = rankMap.has(slugA) ? rankMap.get(slugA)! : Number.MAX_SAFE_INTEGER;
            const rb = rankMap.has(slugB) ? rankMap.get(slugB)! : Number.MAX_SAFE_INTEGER;
            return ra - rb;
        });
    };

    // Initialize state directly from server-resolved initialFilters (zero Suspense SSR bailout)
    const { isFavorite, count: favCount } = useFavorites();
    const [selectedLocation, setSelectedLocation] = useState(initialLoc);
    const [selectedZone, setSelectedZone] = useState(initialZone);
    const [selectedType, setSelectedType] = useState(initialType);
    const [selectedStatus, setSelectedStatus] = useState(initialStatus);
    const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
    const [isProject, setIsProject] = useState<string | null>(initialProject);
    const [favoritesOnly, setFavoritesOnly] = useState(false);
    const [selectedTypologyBySlug, setSelectedTypologyBySlug] = useState<Record<string, string>>({});
    const INITIAL_BATCH = 9;
    const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);
    const prevFiltersKeyRef = useRef(
        `${initialLoc}|${initialZone}|${initialType}|${initialStatus}|${initialMaxPrice}|${initialProject ?? ""}`
    );

    const zoneCounts = useMemo(
        () => (featured ? {} : computeLocationZoneCounts(initialData)),
        [featured, initialData]
    );
    const groupedSubzones = useMemo(
        () => (featured ? [] : getGroupedSubzonesForDestination(selectedLocation, l)),
        [featured, selectedLocation, l]
    );
    const flatSubzones = useMemo(
        () => (featured ? [] : getSubzonesForDestination(selectedLocation)),
        [featured, selectedLocation]
    );
    const hasSubzones = groupedSubzones.length > 0;

    const handleLocationSelect = (nextLoc: string) => {
        setSelectedLocation(nextLoc);
        setSelectedZone("all");
    };

    // Sync state cleanly when server-provided initialFilters change via App Router navigation
    useEffect(() => {
        if (featured) return;
        const nextKey = `${initialLoc}|${initialZone}|${initialType}|${initialStatus}|${initialMaxPrice}|${initialProject ?? ""}`;
        if (nextKey === prevFiltersKeyRef.current) return;
        prevFiltersKeyRef.current = nextKey;
        setSelectedLocation(initialLoc);
        setSelectedZone(initialZone);
        setSelectedType(initialType);
        setSelectedStatus(initialStatus);
        setMaxPrice(initialMaxPrice);
        setIsProject(initialProject);
        setVisibleCount(INITIAL_BATCH);
        if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }, [featured, initialLoc, initialZone, initialType, initialStatus, initialMaxPrice, initialProject]);

    // Synchronous SSR-safe filter computation (avoids hydration flash & extra render pass)
    const locationPlacementsKey = JSON.stringify(locationPlacements);
    const filteredProperties = useMemo(() => {
        if (preserveInitialOrder && featured) {
            return initialData.slice(0, featuredLimit);
        }
        if (showFeaturedOnly) {
            return initialData.filter(p => p.featured === true).slice(0, featuredLimit);
        }
        if (featured) {
            return initialData.filter(p => p.status === featuredCategory).slice(0, featuredLimit);
        }

        let filtered = initialData.filter((p) => {
            const matchLoc = matchesLocationAndZone(p, selectedLocation, selectedZone);
            const matchType = selectedType === "all" ||
                              p.type === selectedType ||
                              (selectedType === "land-beach" && p.type === "land" && isBeachfrontLand(p));
            const matchStatus = selectedStatus === "all" || p.status === selectedStatus;
            const pTypologies = getPropertyTypologies(p);
            const candidatePrices = [
                p.price,
                ...pTypologies.map((t) => t.price),
            ].filter((n) => Number.isFinite(n) && n > 0);
            const matchPrice = maxPrice === "any"
                ? true
                : maxPrice === "999999999"
                    ? p.price === 0 || candidatePrices.some((pr) => pr >= 1000000)
                    : candidatePrices.some((pr) => pr <= parseInt(maxPrice));

            const isP = p.preConstruction || p.preLaunch;
            const matchProject = (isProject === null || isProject === "all") ? true : (isProject === "true" ? isP : !isP);

            return matchLoc && matchType && matchStatus && matchPrice && matchProject;
        });

        if (selectedLocation !== "all") {
            filtered = sortByLocationPlacement(filtered, selectedLocation);
        }
        if (favoritesOnly) {
            filtered = filtered.filter((p) => {
                const slugVal = typeof p.slug === "object" && p.slug !== null ? (p.slug as any).current : p.slug;
                return isFavorite(slugVal || p.id);
            });
        }
        return filtered;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedLocation, selectedZone, selectedType, selectedStatus, maxPrice, isProject, favoritesOnly, favCount, featured, featuredCategory, featuredLimit, initialData, preserveInitialOrder, showFeaturedOnly, locationPlacementsKey]);

    // Reset visible batch when interactive catalog filters change
    useEffect(() => {
        if (!featured) {
            setVisibleCount(INITIAL_BATCH);
        }
    }, [featured, selectedLocation, selectedZone, selectedType, selectedStatus, maxPrice, isProject, favoritesOnly]);

    const displayedProperties = featured
        ? filteredProperties
        : filteredProperties.slice(0, visibleCount);
    const hasMoreProperties = !featured && visibleCount < filteredProperties.length;

    // Seamless infinite reveal as user scrolls down /properties (keeps initial DOM light & TBT 0ms)
    useEffect(() => {
        if (!hasMoreProperties) return;
        const el = loadMoreRef.current;
        if (!el || typeof IntersectionObserver === "undefined") return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisibleCount((prev) => Math.min(prev + 12, filteredProperties.length));
                }
            },
            { rootMargin: "500px 0px" }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [hasMoreProperties, filteredProperties.length]);

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0,
        }).format(price);
    };

    const activeZoneObj = selectedZone !== "all" ? getSubzoneBySlug(selectedZone) : null;
    const activeDestObj = selectedLocation !== "all" ? getDestinationBySlug(selectedLocation) : null;
    const activeZoneDisplayName = activeZoneObj
        ? activeZoneObj.label[l]
        : activeDestObj
        ? activeDestObj.label[l]
        : "";
    const activeParentDisplayName = activeDestObj ? activeDestObj.label[l] : "";
    const zoneSelectLabel =
        l === "en" ? "Zone / Community" : l === "fr" ? "Zone / Communauté" : "Zona / Comunidad";
    const allZonesLabel =
        l === "en" ? "All zones" : l === "fr" ? "Toutes les zones" : "Todas las zonas";

    return (
        <>
            {/* FILTERS SECTION - Hide if featured */}
            {!featured && (
                <div className="relative z-20 mt-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                    <div className="bg-dark-gray p-5 sm:p-8 shadow-2xl border-t-4 border-luxury-gold">
                        <div className={`grid grid-cols-1 sm:grid-cols-2 ${hasSubzones ? "lg:grid-cols-5" : "lg:grid-cols-4"} gap-4 md:gap-5 items-end`}>
                            {/* Location Filter */}
                            <div>
                                <label htmlFor="properties-location" className="block text-luxury-gold text-xs uppercase tracking-wider mb-2 font-bold">
                                    {dict.filters.allLocations}
                                </label>
                                <select
                                    id="properties-location"
                                    data-catalog-filter-location="true"
                                    value={selectedLocation}
                                    onChange={(e) => handleLocationSelect(e.target.value)}
                                    aria-label="Filtrar por ubicación"
                                    className="w-full bg-black border border-white/10 text-white px-4 py-3 focus:outline-none focus:border-luxury-gold transition-colors"
                                >
                                    <option value="all">{dict.filters.allLocations}</option>
                                    {locations.map((loc) => {
                                        const cnt = zoneCounts[loc.slug];
                                        return (
                                            <option key={loc.slug} value={loc.slug}>
                                                {loc.title}{typeof cnt === "number" && cnt > 0 ? ` (${cnt})` : ""}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>

                            {/* Cascading Subzone / Community Filter */}
                            {hasSubzones && (
                                <div data-catalog-filter-subzone-wrap="true">
                                    <label htmlFor="properties-zone" className="block text-luxury-gold text-xs uppercase tracking-wider mb-2 font-bold">
                                        {zoneSelectLabel}
                                    </label>
                                    <select
                                        id="properties-zone"
                                        data-catalog-filter-subzone="true"
                                        value={selectedZone}
                                        onChange={(e) => setSelectedZone(e.target.value)}
                                        aria-label={zoneSelectLabel}
                                        className="w-full bg-black border border-luxury-gold/50 text-white px-4 py-3 focus:outline-none focus:border-luxury-gold transition-colors"
                                    >
                                        <option value="all">{allZonesLabel}</option>
                                        {groupedSubzones.map((grp) => (
                                            <optgroup key={grp.groupLabel} label={grp.groupLabel}>
                                                {grp.zones.map((z) => {
                                                    const cnt = zoneCounts[z.slug];
                                                    return (
                                                        <option key={z.slug} value={z.slug}>
                                                            {z.label[l]}{typeof cnt === "number" && cnt > 0 ? ` (${cnt})` : ""}
                                                        </option>
                                                    );
                                                })}
                                            </optgroup>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Type Filter */}
                            <div>
                                <label htmlFor="properties-type" className="block text-luxury-gold text-xs uppercase tracking-wider mb-2 font-bold">
                                    {dict.filters.allTypes}
                                </label>
                                <select
                                    id="properties-type"
                                    value={selectedType}
                                    onChange={(e) => setSelectedType(e.target.value)}
                                    aria-label="Filtrar por tipo de propiedad"
                                    className="w-full bg-black border border-white/10 text-white px-4 py-3 focus:outline-none focus:border-luxury-gold transition-colors"
                                >
                                    <option value="all">{dict.types.all}</option>
                                    <option value="condo">{dict.types.condo}</option>
                                    <option value="condohotel">{dict.types.condohotel}</option>
                                    <option value="villa">{dict.types.villa}</option>
                                    <option value="resorts">{dict.types.resorts}</option>
                                    <option value="penthouse">{dict.types.penthouse}</option>
                                    <option value="land-beach">{(dict.types as any).land_beach || (lang === 'en' ? "Beachfront Land" : lang === 'fr' ? "Terrains avec Plage" : "Terrenos con Playa")}</option>
                                    <option value="land">{dict.types.land}</option>
                                    <option value="commercial">{dict.types.commercial}</option>
                                </select>
                            </div>

                            {/* Price Filter */}
                            <div>
                                <label htmlFor="properties-price" className="block text-luxury-gold text-xs uppercase tracking-wider mb-2 font-bold">
                                    {dict.filters.maxPrice}
                                </label>
                                <select
                                    id="properties-price"
                                    value={maxPrice}
                                    onChange={(e) => setMaxPrice(e.target.value)}
                                    aria-label="Filtrar por precio máximo"
                                    className="w-full bg-black border border-white/10 text-white px-4 py-3 focus:outline-none focus:border-luxury-gold transition-colors"
                                >
                                    <option value="any">{dict.priceRanges.any}</option>
                                    <option value="200000">{dict.priceRanges["200k"]}</option>
                                    <option value="500000">{dict.priceRanges["500k"]}</option>
                                    <option value="1000000">{dict.priceRanges["1m"]}</option>
                                    <option value="999999999">{dict.priceRanges["1m_plus"]}</option>
                                </select>
                            </div>

                            {/* Search Button */}
                            <div className={hasSubzones ? "sm:col-span-2 lg:col-span-1" : ""}>
                                <button
                                    type="button"
                                    className="w-full bg-luxury-gold text-black font-bold py-3 uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300 flex justify-center items-center gap-2"
                                    onClick={() => {
                                        document.getElementById('properties')?.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                >
                                    <FaSearch aria-hidden="true" /> {dict.filters.search}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* PROPERTIES GRID */}
            <section id={sectionId} className={`bg-primary-black ${featured ? 'py-6 md:py-12' : 'py-8 md:py-14'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {!hideSectionHeader && (
                        isH1 ? (
                            <div className="text-center mb-10 md:mb-12">
                                <span className="text-luxury-gold uppercase tracking-[0.2em] text-sm font-semibold">
                                    {dict.subtitle}
                                </span>
                                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mt-3 mb-5 font-serif">
                                    {sectionTitle || (featured && dict.featuredProperties ? dict.featuredProperties : dict.title)}
                                </h1>
                                <div className="h-1 w-24 bg-luxury-gold mx-auto"></div>
                                {!featured && (
                                    <p className="text-neutral-gray mt-5 max-w-2xl mx-auto text-sm sm:text-base">
                                        {l === 'en'
                                            ? `Showing ${filteredProperties.length} ${filteredProperties.length === 1 ? 'property' : 'properties'}${activeZoneDisplayName ? ` in ${activeZoneDisplayName}` : ''}`
                                            : l === 'fr'
                                            ? `Affichage de ${filteredProperties.length} ${filteredProperties.length === 1 ? 'propriété' : 'propriétés'}${activeZoneDisplayName ? ` à ${activeZoneDisplayName}` : ''}`
                                            : `Mostrando ${filteredProperties.length} ${filteredProperties.length === 1 ? 'propiedad' : 'propiedades'}${activeZoneDisplayName ? ` en ${activeZoneDisplayName}` : ''}`}
                                    </p>
                                )}
                            </div>
                        ) : (
                        <ScrollReveal width="100%">
                            <div className="text-center mb-10 md:mb-12">
                                <span className="text-luxury-gold uppercase tracking-[0.2em] text-sm font-semibold">
                                    {dict.subtitle}
                                </span>
                                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mt-3 mb-5 font-serif">
                                    {sectionTitle || (featured && dict.featuredProperties ? dict.featuredProperties : dict.title)}
                                </h2>
                                <div className="h-1 w-24 bg-luxury-gold mx-auto"></div>
                                {!featured && (
                                    <p className="text-neutral-gray mt-5 max-w-2xl mx-auto text-sm sm:text-base">
                                        {l === 'en'
                                            ? `Showing ${filteredProperties.length} ${filteredProperties.length === 1 ? 'property' : 'properties'}${activeZoneDisplayName ? ` in ${activeZoneDisplayName}` : ''}`
                                            : l === 'fr'
                                            ? `Affichage de ${filteredProperties.length} ${filteredProperties.length === 1 ? 'propriété' : 'propriétés'}${activeZoneDisplayName ? ` à ${activeZoneDisplayName}` : ''}`
                                            : `Mostrando ${filteredProperties.length} ${filteredProperties.length === 1 ? 'propiedad' : 'propiedades'}${activeZoneDisplayName ? ` en ${activeZoneDisplayName}` : ''}`}
                                    </p>
                                )}
                            </div>
                        </ScrollReveal>
                        )
                    )}

                    {/* Quick Category Tabs - Hide if featured (includes any custom dynamic locations added in Fase 5 Gestor Web) */}
                    {!featured && (
                        <div className="space-y-4 mb-10">
                            <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3">
                                {[
                                    { id: "all", label: lang === 'en' ? "All" : lang === 'fr' ? "Tous" : "Todos" },
                                    { id: "puntacana", label: "Punta Cana" },
                                    { id: "capcana", label: "Cap Cana" },
                                    { id: "bavaro", label: lang === 'en' ? "Bavaro" : "Bávaro" },
                                    { id: "miches", label: "Miches" },
                                    ...(locations || [])
                                        .filter((lItem: any) => lItem && lItem.is_baseline === false && !["puntacana", "capcana", "bavaro", "miches"].includes(lItem.slug))
                                        .map((lItem: any) => ({ id: lItem.slug, label: lItem.title })),
                                ].map((cat) => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => handleLocationSelect(cat.id)}
                                        className={`px-5 py-2 border text-xs sm:text-sm uppercase tracking-wider font-bold transition-all cursor-pointer ${selectedLocation === cat.id
                                            ? "border-luxury-gold bg-luxury-gold text-black"
                                            : "border-white/20 text-gray-300 hover:border-luxury-gold hover:text-luxury-gold"
                                            }`}
                                    >
                                        {cat.label}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => setFavoritesOnly((prev) => !prev)}
                                    aria-pressed={favoritesOnly}
                                    data-favorites-filter-btn="true"
                                    className={`px-5 py-2 border text-xs sm:text-sm uppercase tracking-wider font-bold transition-all inline-flex items-center gap-2 cursor-pointer ${
                                        favoritesOnly
                                            ? "border-rose-500 bg-rose-600 text-white"
                                            : "border-white/20 text-gray-300 hover:border-rose-500 hover:text-rose-400"
                                    }`}
                                >
                                    <FaHeart aria-hidden="true" className="text-xs" />
                                    {lang === 'en' ? 'My Favorites' : lang === 'fr' ? 'Mes Favoris' : 'Mis Favoritas'} ({favCount})
                                </button>
                            </div>

                            {/* 1-Click Cascading Subzone Pills (appear immediately when a destination is active on /properties) */}
                            {!hideSectionHeader && flatSubzones.length > 0 && (
                                <div
                                    data-subzone-quick-pills="true"
                                    className="bg-white/[0.03] border border-luxury-gold/25 rounded-xl p-3.5 sm:p-4 max-w-5xl mx-auto"
                                >
                                    <p className="text-[11px] uppercase tracking-[0.18em] text-luxury-gold font-bold text-center mb-2.5">
                                        {l === "en"
                                            ? `Direct Zones & Communities in ${activeParentDisplayName || selectedLocation}`
                                            : l === "fr"
                                            ? `Zones & Communautés à ${activeParentDisplayName || selectedLocation}`
                                            : `Zonas y Comunidades en ${activeParentDisplayName || selectedLocation}`}
                                    </p>
                                    <div className="flex flex-wrap justify-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedZone("all")}
                                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                                                selectedZone === "all"
                                                    ? "bg-luxury-gold text-black border-luxury-gold"
                                                    : "bg-black/60 text-gray-300 border-white/15 hover:border-luxury-gold/60 hover:text-white"
                                            }`}
                                        >
                                            {allZonesLabel}
                                            {typeof zoneCounts[selectedLocation] === "number" && zoneCounts[selectedLocation] > 0
                                                ? ` (${zoneCounts[selectedLocation]})`
                                                : ""}
                                        </button>
                                        {flatSubzones.map((z) => {
                                            const cnt = zoneCounts[z.slug] || 0;
                                            const active = selectedZone === z.slug;
                                            return (
                                                <button
                                                    key={z.slug}
                                                    type="button"
                                                    data-subzone-pill={z.slug}
                                                    onClick={() => setSelectedZone(z.slug)}
                                                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                                                        active
                                                            ? "bg-luxury-gold text-black border-luxury-gold shadow-[0_0_14px_rgba(201,174,93,0.35)]"
                                                            : cnt > 0
                                                            ? "bg-black/75 text-white border-luxury-gold/35 hover:border-luxury-gold hover:text-luxury-gold"
                                                            : "bg-black/40 text-gray-400 border-white/10 hover:border-luxury-gold/45 hover:text-gray-200"
                                                    }`}
                                                >
                                                    {z.label[l]}
                                                    {cnt > 0 && (
                                                        <span className={`ml-1.5 text-[10px] font-bold ${active ? "text-black/80" : "text-luxury-gold"}`}>
                                                            ({cnt})
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Strict H1 -> H2 -> H3 semantic heading bridge when listing section is the page H1 */}
                    {isH1 && (
                        <h2 className="sr-only">
                            {lang === 'en' ? 'Property Listings' : lang === 'fr' ? 'Liste des Propriétés' : 'Listado de Propiedades'}
                        </h2>
                    )}

                    {/* Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredProperties.length === 0 ? (
                            <div className="col-span-full max-w-2xl mx-auto text-center py-12 px-6 bg-zinc-950/90 border border-luxury-gold/30 rounded-2xl shadow-2xl space-y-5">
                                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold text-xs font-bold uppercase tracking-widest">
                                    <FaCrown aria-hidden="true" />
                                    {l === "en"
                                        ? "Private Off-Market Advisory"
                                        : l === "fr"
                                        ? "Conseil Privé Off-Market"
                                        : "Cartera Privada & Off-Market"}
                                </div>
                                <h3 className="text-2xl sm:text-3xl text-white font-serif font-bold">
                                    {activeZoneDisplayName
                                        ? l === "en"
                                            ? `Looking for a property in ${activeZoneDisplayName}?`
                                            : l === "fr"
                                            ? `Vous recherchez un bien à ${activeZoneDisplayName} ?`
                                            : `¿Buscas una propiedad en ${activeZoneDisplayName}?`
                                        : l === "en"
                                        ? "No public listings match these filters"
                                        : l === "fr"
                                        ? "Aucune annonce publique pour ces critères"
                                        : "No hay propiedades públicas con estos filtros"}
                                </h3>
                                <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                                    {activeZoneDisplayName
                                        ? l === "en"
                                            ? `While we currently have no public listings displayed in ${activeZoneDisplayName}, our private desk manages confidential off-market estates, direct developer inventory, and custom acquisitions in this exact community.`
                                            : l === "fr"
                                            ? `Bien qu'aucune annonce publique ne soit affichée actuellement à ${activeZoneDisplayName}, notre bureau privé gère des propriétés confidentielles hors marché et des acquisitions sur mesure dans ce secteur précis.`
                                            : `Aunque actualmente no mostramos propiedades públicas en ${activeZoneDisplayName}, nuestra mesa privada gestiona inventario confidencial Off-Market, propiedades directas de propietarios y oportunidades exclusivas en esta zona.`
                                        : l === "en"
                                        ? "Try adjusting your filters or contact our private advisory desk for tailored off-market options."
                                        : l === "fr"
                                        ? "Ajustez vos filtres ou contactez notre bureau privé pour recevoir nos opportunités hors marché."
                                        : "Ajusta los filtros o solicita a nuestro equipo opciones privadas a medida."}
                                </p>
                                {!featured && (
                                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                                        <a
                                            href={`https://wa.me/18294084322?text=${encodeURIComponent(
                                                l === "en"
                                                    ? `Hello Punta Cana Investments, I am looking for luxury properties or off-market options in ${activeZoneDisplayName || "Punta Cana"}.`
                                                    : l === "fr"
                                                    ? `Bonjour Punta Cana Investments, je recherche des propriétés ou opportunités off-market à ${activeZoneDisplayName || "Punta Cana"}.`
                                                    : `Hola Punta Cana Investments, busco propiedades disponibles u opciones privadas Off-Market en ${activeZoneDisplayName || "Punta Cana"}.`
                                            )}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 bg-luxury-gold text-black font-bold text-xs sm:text-sm uppercase tracking-wider px-5 py-3 rounded-full hover:bg-white transition-colors"
                                        >
                                            <FaWhatsapp aria-hidden="true" className="text-base" />
                                            {l === "en"
                                                ? "Request Private Inventory"
                                                : l === "fr"
                                                ? "Consulter le Portefeuille Privé"
                                                : "Consultar Inventario Privado"}
                                        </a>
                                        {selectedZone !== "all" && activeParentDisplayName && (
                                            <button
                                                type="button"
                                                onClick={() => setSelectedZone("all")}
                                                className="inline-flex items-center gap-2 border border-luxury-gold/50 text-luxury-gold hover:bg-luxury-gold hover:text-black font-bold text-xs sm:text-sm uppercase tracking-wider px-5 py-3 rounded-full transition-colors cursor-pointer"
                                            >
                                                {l === "en"
                                                    ? `See all in ${activeParentDisplayName}`
                                                    : l === "fr"
                                                    ? `Tout voir à ${activeParentDisplayName}`
                                                    : `Ver todas en ${activeParentDisplayName}`}
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedLocation("all");
                                                setSelectedZone("all");
                                                setSelectedType("all");
                                                setMaxPrice("any");
                                                setFavoritesOnly(false);
                                            }}
                                            className="text-gray-400 hover:text-white text-xs sm:text-sm underline px-3 py-2 cursor-pointer"
                                        >
                                            {lang === 'en' ? 'Reset filters' : lang === 'fr' ? 'Réinitialiser les filtres' : 'Resetear filtros'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            displayedProperties.map((prop, index) => {
                                const propSlug = typeof prop.slug === 'object' && prop.slug !== null ? (prop.slug as any).current : prop.slug;
                                const typologies = getPropertyTypologies(prop);
                                const hasMultiTypology = typologies.length >= 2;
                                const autoMatchedTypology = hasMultiTypology && maxPrice !== "any"
                                    ? typologies.find((t) =>
                                        maxPrice === "999999999"
                                            ? t.price >= 1000000
                                            : t.price > 0 && t.price <= parseInt(maxPrice)
                                    )
                                    : undefined;
                                const chosenId = selectedTypologyBySlug[propSlug];
                                const activeTypology = hasMultiTypology
                                    ? typologies.find((t) => t.id === chosenId) || autoMatchedTypology || typologies[0]
                                    : null;

                                const effectivePrice = activeTypology && activeTypology.price > 0 ? activeTypology.price : prop.price;
                                const effectiveBeds = activeTypology && activeTypology.beds > 0 ? activeTypology.beds : prop.beds;
                                const effectiveBaths = activeTypology && activeTypology.baths > 0 ? activeTypology.baths : prop.baths;
                                const effectiveArea = activeTypology && activeTypology.area > 0 ? activeTypology.area : prop.area;
                                const effectiveLot = activeTypology && (activeTypology.lot_size || 0) > 0 ? activeTypology.lot_size : (prop as any).lotSize;
                                const baseGallery = prop.gallery && prop.gallery.length > 0
                                    ? (prop.gallery[0] === prop.image ? prop.gallery : [prop.image, ...prop.gallery])
                                    : [prop.image];
                                const effectiveImages = activeTypology
                                    ? Array.from(new Set([
                                        ...(activeTypology.image ? [activeTypology.image] : []),
                                        ...(activeTypology.gallery || []),
                                        ...baseGallery,
                                    ].filter(Boolean)))
                                    : baseGallery;
                                const detailHref = activeTypology
                                    ? `/${lang}/properties/${propSlug}?modelo=${encodeURIComponent(activeTypology.id)}`
                                    : `/${lang}/properties/${propSlug}`;

                                const cardElement = (
                                    <div
                                        key={!featured ? (propSlug || prop.id) : undefined}
                                        data-property-card={propSlug}
                                        data-active-typology={activeTypology ? activeTypology.id : undefined}
                                        className="group bg-dark-gray border border-white/5 hover:border-luxury-gold/50 transition-all duration-500 overflow-hidden relative flex flex-col h-full shadow-xl"
                                    >
                                        <div className="relative overflow-hidden h-72">
                                            <PropertyCardCarousel
                                                key={`${propSlug}-${activeTypology ? activeTypology.id : 'base'}`}
                                                images={effectiveImages}
                                                title={getLocalizedTitle(prop, lang)}
                                                priority={!featured && index === 0}
                                            />
                                            <div className="absolute top-4 left-2 right-2 md:left-4 md:right-4 flex justify-between items-start gap-2 z-10 pointer-events-none">
                                                <div className="bg-black/80 text-white px-2 md:px-4 py-1 text-[10px] md:text-xs uppercase tracking-wider border-l-2 border-luxury-gold truncate min-w-0">
                                                    {prop.locationLabel}
                                                </div>

                                                {/* Status Badge */}
                                                {(() => {
                                                    const pricing = getRentalPricingSummary(prop as any, lang);
                                                    return (
                                                        <div className={`px-2 md:px-3 py-1 text-[10px] md:text-xs font-bold uppercase tracking-widest shadow-lg shrink-0 pointer-events-auto ${prop.status === 'sale'
                                                            ? 'bg-luxury-gold text-black'
                                                            : pricing.hasNightly
                                                                ? 'bg-sky-400 text-black'
                                                                : 'bg-white text-black'
                                                            }`}>
                                                            {pricing.statusBadge}
                                                        </div>
                                                    );
                                                })()}
                                            </div>

                                            <CompareToggle property={prop} lang={lang} />
                                            <FavoriteButton property={prop} lang={lang} variant="card" />
                                            {(() => {
                                                const disp = ((prop as any)?.display || (prop as any)?.specs?.display || {}) as Record<string, any>;
                                                if (disp.show_availability_badge === false) return null;
                                                const inv = String((prop as any).inventoryStatus || "Disponible");
                                                if (!inv || inv === "Disponible") return null;
                                                const invMap: Record<string, { es: string; en: string; fr: string; cls: string }> = {
                                                    Reservado: { es: "Reservado", en: "Reserved", fr: "Réservé", cls: "bg-amber-500 text-black" },
                                                    Vendido: { es: "Vendido", en: "Sold", fr: "Vendu", cls: "bg-rose-700 text-white" },
                                                    Alquilado: { es: "Alquilado", en: "Rented", fr: "Loué", cls: "bg-sky-700 text-white" },
                                                };
                                                const badge = invMap[inv];
                                                if (!badge) return null;
                                                return (
                                                    <div className={`absolute top-12 left-2 md:left-4 z-30 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider shadow-lg ${badge.cls}`}>
                                                        {lang === 'en' ? badge.en : lang === 'fr' ? badge.fr : badge.es}
                                                    </div>
                                                );
                                            })()}
                                            <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black to-transparent h-24 opacity-80 pointer-events-none"></div>
                                        </div>

                                        <div className="p-8 pb-4 relative flex-grow flex flex-col">
                                            {/* Commercial Stage / Pre-Construction / En Planos / Pre-Sales / Resale Badge */}
                                            {(() => {
                                                const disp = ((prop as any)?.display || (prop as any)?.specs?.display || {}) as Record<string, any>;
                                                if (disp.show_commercial_badge === false) return null;
                                                const stage = (prop as any).commercialStage || "";
                                                const hasRibbon = Boolean(
                                                    stage && stage !== "ready"
                                                    || prop.preLaunch
                                                    || prop.preConstruction
                                                    || prop.isResale
                                                );
                                                if (!hasRibbon) return null;

                                                let label = "";
                                                let bgCls = "bg-emerald-700";
                                                if (stage === "off_plan") {
                                                    label = lang === "en" ? "Off-Plan" : lang === "fr" ? "Sur Plan" : "En Planos";
                                                    bgCls = "bg-teal-700";
                                                } else if (stage === "under_construction") {
                                                    label = lang === "en" ? "Under Construction" : lang === "fr" ? "En Construction" : "En Construcción";
                                                    bgCls = "bg-amber-700";
                                                } else if (stage === "turnkey") {
                                                    label = lang === "en" ? "Turnkey" : lang === "fr" ? "Clé en Main" : "Llave en Mano";
                                                    bgCls = "bg-sky-700";
                                                } else if (stage === "resale" || prop.isResale) {
                                                    label = lang === "en" ? "Resale" : lang === "fr" ? "Revente" : "Reventa";
                                                    bgCls = "bg-indigo-700";
                                                } else if (stage === "pre_construction" || prop.preConstruction) {
                                                    label = lang === "en" ? "Pre-Construction" : lang === "fr" ? "Pré-Construction" : "Pre-Construcción";
                                                    bgCls = "bg-emerald-700";
                                                } else if (stage === "pre_launch" || prop.preLaunch) {
                                                    label = lang === "en" ? "Pre-Sales" : lang === "fr" ? "Pré-Ventes" : "Pre-Ventas";
                                                    bgCls = "bg-emerald-700";
                                                }
                                                if (!label) return null;

                                                return (
                                                    <div className={`absolute -top-6 left-2 md:left-4 text-white font-bold px-1.5 md:px-2 py-1.5 md:py-1.5 shadow-lg text-[9px] md:text-[10px] z-30 uppercase tracking-tight md:tracking-normal ${bgCls}`}>
                                                        {label}
                                                    </div>
                                                );
                                            })()}

                                            {(() => {
                                                const pricing = getRentalPricingSummary(prop as any, lang);
                                                const showFrom =
                                                    !pricing.isRent &&
                                                    effectivePrice > 0 &&
                                                    (hasMultiTypology ||
                                                        prop.hideFromLabel === false ||
                                                        (prop.hideFromLabel !== true &&
                                                            (prop.preConstruction ||
                                                                prop.preLaunch ||
                                                                (prop as any).commercialStage === "off_plan" ||
                                                                (prop as any).commercialStage === "under_construction"))) &&
                                                    prop.type !== "commercial";
                                                const effectivePriceLabel = activeTypology && activeTypology.price > 0
                                                    ? formatTypologyPrice(activeTypology.price, (prop as any).currency || "USD", lang)
                                                    : pricing.salePriceLabel;
                                                return (
                                                    <div
                                                        data-card-price={propSlug}
                                                        className="absolute -top-6 right-2 md:right-4 bg-luxury-gold text-black font-bold px-2 md:px-3 py-1.5 shadow-lg text-[9px] md:text-[10px] z-30 text-right leading-tight"
                                                    >
                                                        {pricing.isRent ? (
                                                            <div className="flex flex-col items-end gap-0.5">
                                                                <span>{pricing.cardPricePrimary}</span>
                                                                {pricing.cardPriceSecondary && (
                                                                    <span className="text-[8px] md:text-[9px] font-semibold opacity-90 border-t border-black/20 pt-0.5">
                                                                        {pricing.cardPriceSecondary}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        ) : effectivePrice > 0 ? (
                                                            <>
                                                                {showFrom && (lang === "en" ? "From " : lang === "fr" ? "À partir de " : "Desde ")}
                                                                {effectivePriceLabel}
                                                            </>
                                                        ) : (
                                                            lang === "en" ? "Price on Request" : lang === "fr" ? "Prix sur Demande" : "Precio a Consultar"
                                                        )}
                                                    </div>
                                                );
                                            })()}

                                            <Link href={detailHref} className="block">
                                                <h3 className="text-lg md:text-xl text-white font-serif mb-2 group-hover:text-luxury-gold transition-colors">
                                                    {getLocalizedTitle(prop, lang)}
                                                </h3>
                                            </Link>

                                            {/* Interactive Typology / Model Switcher inside Card */}
                                            {hasMultiTypology && activeTypology && (
                                                <div
                                                    data-card-typology-switcher={propSlug}
                                                    className="mb-3 space-y-1.5"
                                                >
                                                    <div className="text-[10px] uppercase tracking-widest text-luxury-gold/90 font-semibold">
                                                        {lang === "en"
                                                            ? `Choose model (${typologies.length} options):`
                                                            : lang === "fr"
                                                            ? `Choisir un modèle (${typologies.length} options) :`
                                                            : `Elige tipología (${typologies.length} modelos):`}
                                                    </div>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {typologies.map((t) => {
                                                            const isActive = t.id === activeTypology.id;
                                                            return (
                                                                <button
                                                                    key={t.id}
                                                                    type="button"
                                                                    data-card-typology-btn={t.id}
                                                                    aria-pressed={isActive}
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        e.stopPropagation();
                                                                        setSelectedTypologyBySlug((prev) => ({
                                                                            ...prev,
                                                                            [propSlug]: t.id,
                                                                        }));
                                                                    }}
                                                                    className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer border ${
                                                                        isActive
                                                                            ? "bg-luxury-gold text-black border-luxury-gold shadow-sm"
                                                                            : "bg-black/60 text-gray-200 border-white/15 hover:border-luxury-gold/60 hover:text-luxury-gold"
                                                                    }`}
                                                                >
                                                                    {getTypologyLocalizedName(t, lang)}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                    {getTypologyLocalizedBadge(activeTypology, lang) && (
                                                        <div className="text-[11px] text-gray-300 font-medium">
                                                            {getTypologyLocalizedBadge(activeTypology, lang)}
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            <Link href={detailHref} className="flex-grow flex flex-col">
                                                <p className="text-neutral-gray text-sm mb-6 line-clamp-2">
                                                    {String(prop.description[lang as 'en' | 'es' | 'fr'] || prop.description['en'] || '')
                                                        .replace(/^#{1,6}\s+[^\n]*\n*/gm, '')
                                                        .replace(/#{1,6}\s*/g, '')
                                                        .replace(/\*\*(.*?)\*\*/g, '$1')
                                                        .replace(/\*(.*?)\*/g, '$1')
                                                        .replace(/__(.*?)__/g, '$1')
                                                        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
                                                        .replace(/\s+/g, ' ')
                                                        .trim()}
                                                </p>

                                                <div
                                                    data-card-stats={propSlug}
                                                    className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-4 mt-auto text-gray-400 text-xs"
                                                >
                                                    {prop.type !== "commercial" && prop.type !== "land" && effectiveBeds > 0 && (
                                                        <span className="flex items-center gap-1 text-white/90 font-medium">
                                                            <FaBed aria-hidden="true" className="text-luxury-gold/80" /> {effectiveBeds}
                                                        </span>
                                                    )}
                                                    {prop.type !== "commercial" && prop.type !== "land" && effectiveBaths > 0 && (
                                                        <span className="flex items-center gap-1 text-white/90 font-medium">
                                                            <FaBath aria-hidden="true" className="text-luxury-gold/80" /> {effectiveBaths}
                                                        </span>
                                                    )}
                                                    {effectiveArea > 0 && (
                                                        <span className="flex items-center gap-1">
                                                            <FaRulerCombined aria-hidden="true" className="text-luxury-gold/80" /> {Math.round(effectiveArea)} m² <span className="text-gray-500">/</span> {Math.round(effectiveArea * 10.764)} ft²
                                                        </span>
                                                    )}
                                                    {hasMultiTypology && effectiveLot > 0 && prop.type !== "land" && (
                                                        <span className="text-[11px] text-luxury-gold/90">
                                                            {lang === "en" ? `Lot ${Math.round(effectiveLot)} m²` : lang === "fr" ? `Terrain ${Math.round(effectiveLot)} m²` : `Solar ${Math.round(effectiveLot)} m²`}
                                                        </span>
                                                    )}
                                                </div>
                                            </Link>
                                        </div>

                                        <div className="px-8 pb-6 pt-3 border-t border-white/5 flex items-center justify-between gap-3">
                                            <BrochureVipDownloadButton
                                                propertySlug={propSlug}
                                                propertyTitle={
                                                    activeTypology
                                                        ? `${getLocalizedTitle(prop, lang)} · ${getTypologyLocalizedName(activeTypology, lang)}`
                                                        : getLocalizedTitle(prop, lang)
                                                }
                                                propertyCode={(prop as any).internal_code || undefined}
                                                lang={lang}
                                                variant="card"
                                            />
                                            <Link
                                                href={detailHref}
                                                className="text-luxury-gold uppercase text-xs font-bold tracking-widest hover:text-white transition-colors flex items-center py-1.5 shrink-0"
                                            >
                                                {dict.viewDetails} <FaArrowRight aria-hidden="true" className="ml-2 text-[10px]" />
                                            </Link>
                                        </div>
                                    </div>
                                );

                                return featured ? (
                                    <ScrollReveal key={propSlug || prop.id} delay={index * 0.1} priority={index < 3}>
                                        {cardElement}
                                    </ScrollReveal>
                                ) : (
                                    cardElement
                                );
                            })
                        )}
                    </div>

                    {/* Progressive Reveal Sentinel + Button for Full Catalog */}
                    {hasMoreProperties && (
                        <div ref={loadMoreRef} className="mt-12 text-center">
                            <button
                                type="button"
                                onClick={() => setVisibleCount((prev) => Math.min(prev + 12, filteredProperties.length))}
                                className="inline-block border border-luxury-gold/60 bg-black/60 text-luxury-gold font-bold py-3.5 px-8 rounded-sm hover:bg-luxury-gold hover:text-black transition-colors uppercase tracking-widest text-xs sm:text-sm cursor-pointer"
                            >
                                {l === 'en'
                                    ? `Load more properties (${filteredProperties.length - visibleCount} remaining)`
                                    : l === 'fr'
                                    ? `Voir plus de propriétés (${filteredProperties.length - visibleCount} restantes)`
                                    : `Ver más propiedades (${filteredProperties.length - visibleCount} restantes)`}
                            </button>
                        </div>
                    )}

                    {/* Explore More Button for Featured View */}
                    {featured && (
                        <div className="mt-12 text-center">
                            <Link
                                href={exploreLink || `/${lang}/properties`}
                                className="inline-block bg-luxury-gold text-black font-bold py-4 px-10 rounded-sm hover:bg-white transition-colors uppercase tracking-widest text-sm shadow-lg hover:shadow-xl"
                            >
                                {dict.exploreMore}
                            </Link>
                        </div>
                    )}
                </div >
            </section >
        </>
    );
}
