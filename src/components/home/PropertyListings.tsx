"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Property } from "@/data/properties";
import { FaBed, FaBath, FaRulerCombined, FaSearch, FaArrowRight, FaExchangeAlt, FaHeart } from "react-icons/fa";
import { ScrollReveal } from "../ui/ScrollReveal";
import { useCompare } from "@/components/property/CompareContext";
import { useFavorites } from "@/components/property/FavoritesContext";
import FavoriteButton from "@/components/property/FavoriteButton";
import PropertyCardCarousel from "@/components/property/PropertyCardCarousel";
import BrochureVipDownloadButton from "@/components/property/BrochureVipDownloadButton";
import { getRentalPricingSummary } from "@/lib/propertyPricing";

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
        type?: string;
        status?: string;
        maxPrice?: string;
    };
    lockedStatus?: 'sale' | 'rent';
    exploreLink?: string;
    initialData: Property[];
    isH1?: boolean;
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

function PropertyListingsContent({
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
    preserveInitialOrder = false,
    locationPlacements = EMPTY_LOCATION_PLACEMENTS,
}: PropertyListingsProps) {
    const searchParams = useSearchParams();
    const initialLoc = searchParams.get("location") || initialFilters.location || "all";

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

    const [filteredProperties, setFilteredProperties] = useState<Property[]>(() => {
        if (preserveInitialOrder && featured) {
            return initialData.slice(0, featuredLimit);
        }
        if (!featured && initialLoc && initialLoc !== "all") {
            const locFiltered = initialData.filter(
                (p) =>
                    p.location === initialLoc ||
                    (initialLoc === "bavaro" && ["vistacana", "whitesands"].includes(p.location)) ||
                    (initialLoc === "puntacana" && p.location.toLowerCase().includes("puntacana"))
            );
            return sortByLocationPlacement(locFiltered, initialLoc);
        }
        return initialData;
    });

    // Initialize state from URL params if available, else default (or featured defaults)
    const { isFavorite, count: favCount } = useFavorites();
    const [selectedLocation, setSelectedLocation] = useState(initialLoc);
    const [selectedType, setSelectedType] = useState(searchParams.get("type") || initialFilters.type || "all");
    const [selectedStatus, setSelectedStatus] = useState(lockedStatus || searchParams.get("status") || initialFilters.status || (featured ? featuredCategory : "all"));
    const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || initialFilters.maxPrice || "any");
    const [isProject, setIsProject] = useState<string | null>(searchParams.get("project") || null);
    const [favoritesOnly, setFavoritesOnly] = useState(false);

    // Sync with URL changes
    useEffect(() => {
        if (!featured) {
            const loc = searchParams.get("location");
            const type = searchParams.get("type");
            const status = searchParams.get("status");
            const price = searchParams.get("maxPrice");
            const project = searchParams.get("project");

            if (loc) setSelectedLocation(loc);
            if (type) setSelectedType(type);
            if (!lockedStatus && status) setSelectedStatus(status);
            if (price) setMaxPrice(price);
            setIsProject(project);

            // Scroll to top of the page smoothly when filters change via URL
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [searchParams, featured, lockedStatus]);

    // Filter Logic
    useEffect(() => {
        let filtered = initialData.filter((p) => {
            const matchLoc = selectedLocation === "all" ||
                p.location === selectedLocation ||
                (selectedLocation === 'bavaro' && ['vistacana', 'whitesands'].includes(p.location)) ||
                (selectedLocation === 'puntacana' && p.location.toLowerCase().includes('puntacana'));
            const matchType = selectedType === "all" || 
                              p.type === selectedType ||
                              (selectedType === "land-beach" && p.type === "land" && isBeachfrontLand(p));
            const matchStatus = selectedStatus === "all" || p.status === selectedStatus;
            const matchPrice = maxPrice === "any" 
                ? true 
                : maxPrice === "999999999" 
                    ? p.price >= 1000000 || p.price === 0
                    : p.price > 0 && p.price <= parseInt(maxPrice);

            // Project logic: preConstruction/preLaunch define a "project"
            const isP = p.preConstruction || p.preLaunch;
            // If isProject is null or 'all', show everything.
            // If isProject is 'true', show only projects.
            // If isProject is 'false', show only non-projects.
            const matchProject = (isProject === null || isProject === "all") ? true : (isProject === "true" ? isP : !isP);

            return matchLoc && matchType && matchStatus && matchPrice && matchProject;
        });

        if (preserveInitialOrder && featured) {
            filtered = initialData.slice(0, featuredLimit);
        } else if (showFeaturedOnly) {
            filtered = initialData.filter(p => p.featured === true).slice(0, featuredLimit);
        } else if (featured) {
            filtered = initialData.filter(p => p.status === featuredCategory).slice(0, featuredLimit);
        } else {
            if (selectedLocation !== "all") {
                filtered = sortByLocationPlacement(filtered, selectedLocation);
            }
            if (favoritesOnly) {
                filtered = filtered.filter((p) => {
                    const slugVal = typeof p.slug === "object" && p.slug !== null ? (p.slug as any).current : p.slug;
                    return isFavorite(slugVal || p.id);
                });
            }
        }

        setFilteredProperties(filtered);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedLocation, selectedType, selectedStatus, maxPrice, isProject, favoritesOnly, favCount, featured, featuredCategory, featuredLimit, initialData, preserveInitialOrder, showFeaturedOnly, JSON.stringify(locationPlacements)]);

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0,
        }).format(price);
    };

    return (
        <>
            {/* FILTERS SECTION - Hide if featured */}
            {!featured && (
                <div className="relative z-20 mt-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                    <div className="bg-dark-gray p-8 shadow-2xl border-t-4 border-luxury-gold">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
                            {/* Location Filter */}
                            <div>
                                <label htmlFor="properties-location" className="block text-luxury-gold text-xs uppercase tracking-wider mb-2 font-bold">
                                    {dict.filters.allLocations}
                                </label>
                                <select
                                    id="properties-location"
                                    value={selectedLocation}
                                    onChange={(e) => setSelectedLocation(e.target.value)}
                                    aria-label="Filtrar por ubicación"
                                    className="w-full bg-black border border-white/10 text-white px-4 py-3 focus:outline-none focus:border-luxury-gold transition-colors"
                                >
                                    <option value="all">{dict.filters.allLocations}</option>
                                    {locations.map((loc) => (
                                        <option key={loc.slug} value={loc.slug}>
                                            {loc.title}
                                        </option>
                                    ))}
                                </select>
                            </div>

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
                            <div>
                                <button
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
            <section id={sectionId} className={`bg-primary-black ${featured ? 'py-6 md:py-12' : 'py-8 md:py-16'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <ScrollReveal width="100%">
                        <div className="text-center mb-16">
                            <span className="text-luxury-gold uppercase tracking-[0.2em] text-sm font-semibold">
                                {dict.subtitle}
                            </span>
                            {isH1 ? (
                                <h1 className="text-4xl md:text-5xl font-bold text-white mt-3 mb-6 font-serif">
                                    {sectionTitle || (featured && dict.featuredProperties ? dict.featuredProperties : dict.title)}
                                </h1>
                            ) : (
                                <h2 className="text-4xl md:text-5xl font-bold text-white mt-3 mb-6 font-serif">
                                    {sectionTitle || (featured && dict.featuredProperties ? dict.featuredProperties : dict.title)}
                                </h2>
                            )}
                            <div className="h-1 w-24 bg-luxury-gold mx-auto"></div>
                            {!featured && (
                                <p className="text-neutral-gray mt-6 max-w-2xl mx-auto">
                                    {lang === 'en' ? `Showing ${filteredProperties.length} properties` : lang === 'fr' ? `Affichage de ${filteredProperties.length} propriétés` : `Mostrando ${filteredProperties.length} propiedades`}
                                </p>
                            )}
                        </div>
                    </ScrollReveal>

                    {/* Quick Category Tabs - Hide if featured (includes any custom dynamic locations added in Fase 5 Gestor Web) */}
                    {!featured && (
                        <div className="flex flex-wrap justify-center gap-4 mb-12">
                            {[
                                { id: "all", label: lang === 'en' ? "All" : lang === 'fr' ? "Tous" : "Todos" },
                                { id: "puntacana", label: "Punta Cana" },
                                { id: "capcana", label: "Cap Cana" },
                                { id: "bavaro", label: lang === 'en' ? "Bavaro" : "Bávaro" },
                                ...(locations || [])
                                    .filter((l: any) => l && l.is_baseline === false && !["puntacana", "capcana", "bavaro"].includes(l.slug))
                                    .map((l: any) => ({ id: l.slug, label: l.title })),
                            ].map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedLocation(cat.id)}
                                    className={`px-6 py-2 border text-sm uppercase tracking-wider font-bold transition-all ${selectedLocation === cat.id
                                        ? "border-luxury-gold bg-luxury-gold text-black"
                                        : "border-white/20 text-gray-400 hover:border-luxury-gold hover:text-luxury-gold"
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
                                className={`px-5 py-2 border text-sm uppercase tracking-wider font-bold transition-all inline-flex items-center gap-2 cursor-pointer ${
                                    favoritesOnly
                                        ? "border-rose-500 bg-rose-600 text-white"
                                        : "border-white/20 text-gray-300 hover:border-rose-500 hover:text-rose-400"
                                }`}
                            >
                                <FaHeart aria-hidden="true" className="text-xs" />
                                {lang === 'en' ? 'My Favorites' : lang === 'fr' ? 'Mes Favoris' : 'Mis Favoritas'} ({favCount})
                            </button>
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
                            <div className="col-span-full text-center py-20">
                                <h3 className="text-2xl text-white font-serif">
                                    {lang === 'en' ? 'No properties found' : lang === 'fr' ? 'Aucune propriété trouvée' : 'No se encontraron propiedades'}
                                </h3>
                                {!featured && (
                                    <button
                                        onClick={() => { setSelectedLocation("all"); setSelectedType("all"); setMaxPrice("any"); setFavoritesOnly(false); }}
                                        className="mt-4 text-luxury-gold hover:underline"
                                    >
                                        {lang === 'en' ? 'Reset filters' : lang === 'fr' ? 'Réinitialiser les filtres' : 'Resetear filtros'}
                                    </button>
                                )}
                            </div>
                        ) : (
                            filteredProperties.map((prop, index) => (
                                <ScrollReveal key={prop.slug || prop.id} delay={index * 0.1} priority={index < 3}>
                                    <div className="group bg-dark-gray border border-white/5 hover:border-luxury-gold/50 transition-all duration-500 overflow-hidden relative flex flex-col h-full shadow-xl">
                                        <div className="relative overflow-hidden h-72">
                                            <PropertyCardCarousel
                                                images={
                                                    prop.gallery && prop.gallery.length > 0 
                                                        ? (prop.gallery[0] === prop.image ? prop.gallery : [prop.image, ...prop.gallery]) 
                                                        : [prop.image]
                                                }
                                                title={getLocalizedTitle(prop, lang)}
                                                priority={false}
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

                                        <Link
                                            href={`/${lang}/properties/${typeof prop.slug === 'object' && prop.slug !== null ? (prop.slug as any).current : prop.slug}`}
                                            className="flex-grow flex flex-col"
                                        >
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
                                                        prop.price > 0 &&
                                                        (prop.hideFromLabel === false ||
                                                            (prop.hideFromLabel !== true &&
                                                                (prop.preConstruction ||
                                                                    prop.preLaunch ||
                                                                    (prop as any).commercialStage === "off_plan" ||
                                                                    (prop as any).commercialStage === "under_construction"))) &&
                                                        prop.type !== "land" &&
                                                        prop.type !== "commercial";
                                                    return (
                                                        <div
                                                            data-card-price={prop.slug}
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
                                                            ) : prop.price > 0 ? (
                                                                <>
                                                                    {showFrom && (lang === "en" ? "From " : lang === "fr" ? "À partir de " : "Desde ")}
                                                                    {pricing.salePriceLabel}
                                                                </>
                                                            ) : (
                                                                lang === "en" ? "Price on Request" : lang === "fr" ? "Prix sur Demande" : "Precio a Consultar"
                                                            )}
                                                        </div>
                                                    );
                                                })()}

                                                <h3 className="text-lg md:text-xl text-white font-serif mb-2 group-hover:text-luxury-gold transition-colors">
                                                    {getLocalizedTitle(prop, lang)}
                                                </h3>
                                                <p className="text-neutral-gray text-sm mb-6 line-clamp-2">
                                                    {String(prop.description[lang as 'en' | 'es' | 'fr'] || prop.description['en'] || '')
                                                        .replace(/^#{1,6}\s+[^\n]*\n*/gm, '')
                                                        .replace(/#{1,6}\s*/g, '')
                                                        .replace(/\*\*(.*?)\*\*/g, '$1')
                                                        .replace(/__(.*?)__/g, '$1')
                                                        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
                                                        .replace(/\s+/g, ' ')
                                                        .trim()}
                                                </p>

                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-4 mt-auto text-gray-400 text-xs">
                                                    {prop.beds > 0 && (
                                                        <span className="flex items-center gap-1">
                                                            <FaBed aria-hidden="true" /> {prop.beds}
                                                        </span>
                                                    )}
                                                    {prop.baths > 0 && (
                                                        <span className="flex items-center gap-1">
                                                            <FaBath aria-hidden="true" /> {prop.baths}
                                                        </span>
                                                    )}
                                                    <span className="flex items-center gap-1">
                                                        <FaRulerCombined aria-hidden="true" /> {prop.area} m² <span className="text-gray-500">/</span> {Math.round(prop.area * 10.764)} ft²
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>

                                        <div className="px-8 pb-6 pt-3 border-t border-white/5 flex items-center justify-between gap-3">
                                            <BrochureVipDownloadButton
                                                propertySlug={typeof prop.slug === 'object' && prop.slug !== null ? (prop.slug as any).current : prop.slug}
                                                propertyTitle={getLocalizedTitle(prop, lang)}
                                                propertyCode={(prop as any).internal_code || undefined}
                                                lang={lang}
                                                variant="card"
                                            />
                                            <Link
                                                href={`/${lang}/properties/${typeof prop.slug === 'object' && prop.slug !== null ? (prop.slug as any).current : prop.slug}`}
                                                className="text-luxury-gold uppercase text-xs font-bold tracking-widest hover:text-white transition-colors flex items-center py-1.5 shrink-0"
                                            >
                                                {dict.viewDetails} <FaArrowRight aria-hidden="true" className="ml-2 text-[10px]" />
                                            </Link>
                                        </div>
                                    </div>
                                </ScrollReveal>
                            ))
                        )}
                    </div>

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

export default function PropertyListings(props: PropertyListingsProps) {
    return (
        <Suspense fallback={<div className="w-full min-h-[150vh] bg-primary-black"></div>}>
            <PropertyListingsContent {...props} />
        </Suspense>
    );
}
