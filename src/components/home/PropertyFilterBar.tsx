"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FaSearch } from "react-icons/fa";
import {
    getGroupedSubzonesForDestination,
    getSubzoneBySlug,
} from "@/lib/locationTaxonomy";

interface PropertyFilterBarProps {
    dict: {
        filters: {
            allLocations: string;
            allTypes: string;
            maxPrice: string;
            search: string;
        };
        types: {
            all: string;
            condo: string;
            villa: string;
            penthouse: string;
            land: string;
            commercial: string;
        };
        priceRanges: {
            any: string;
            "200k": string;
            "500k": string;
            "1m": string;
            "1m_plus": string;
        };
    };
    locations: readonly { title: string; slug: string }[];
    lang: string;
    zoneCounts?: Record<string, number>;
}

function PropertyFilterBarContent({ dict, locations, lang, zoneCounts = {} }: PropertyFilterBarProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const l = lang === "en" ? "en" : lang === "fr" ? "fr" : "es";

    // Initialize state from URL or defaults
    const [selectedLocation, setSelectedLocation] = useState(searchParams.get("location") || "all");
    const [selectedZone, setSelectedZone] = useState(searchParams.get("zone") || "all");
    const [selectedType, setSelectedType] = useState(searchParams.get("type") || "all");
    const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "any");

    // Sync state if URL changes externally
    useEffect(() => {
        setSelectedLocation(searchParams.get("location") || "all");
        setSelectedZone(searchParams.get("zone") || "all");
        setSelectedType(searchParams.get("type") || "all");
        setMaxPrice(searchParams.get("maxPrice") || "any");
    }, [searchParams]);

    const groupedSubzones = useMemo(
        () => getGroupedSubzonesForDestination(selectedLocation, l),
        [selectedLocation, l]
    );
    const hasSubzones = groupedSubzones.length > 0;

    const handleLocationChange = (nextLocation: string) => {
        setSelectedLocation(nextLocation);
        setSelectedZone("all");
    };

    const handleSearch = () => {
        const params = new URLSearchParams();
        const currentStatus = searchParams.get("status");
        if (currentStatus) params.set("status", currentStatus);

        const hasExtraFilters =
            Boolean(currentStatus) || selectedType !== "all" || maxPrice !== "any";

        // When filtering purely by destination or subzone, route to the clean SEO landing URL!
        if (!hasExtraFilters) {
            if (selectedZone !== "all" && getSubzoneBySlug(selectedZone)) {
                router.push(`/${lang}/locations/${selectedZone}`);
                return;
            }
            if (selectedLocation !== "all") {
                router.push(`/${lang}/locations/${selectedLocation}`);
                return;
            }
        }

        if (selectedLocation !== "all") params.set("location", selectedLocation);
        if (selectedZone !== "all") params.set("zone", selectedZone);
        if (selectedType !== "all") params.set("type", selectedType);
        if (maxPrice !== "any") params.set("maxPrice", maxPrice);

        const qs = params.toString();
        router.push(qs ? `/${lang}/properties?${qs}` : `/${lang}/properties`);
    };

    const zoneLabel =
        l === "en" ? "Zone / Community" : l === "fr" ? "Zone / Communauté" : "Zona / Comunidad";
    const allZonesLabel =
        l === "en" ? "All zones" : l === "fr" ? "Toutes les zones" : "Todas las zonas";

    return (
        <div id="properties" className="relative z-30 -mt-6 md:-mt-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mb-12">
            <div className="bg-dark-gray p-4 md:p-8 shadow-2xl border-t-4 border-luxury-gold">
                {/* Mobile 'View All' Button */}
                <div className="md:hidden mb-4">
                    <Link
                        href={`/${lang}/properties`}
                        className="w-full bg-black/40 backdrop-blur-sm border border-luxury-gold/50 text-luxury-gold font-bold py-3 uppercase tracking-widest hover:bg-luxury-gold hover:text-black transition-all duration-300 flex justify-center items-center"
                    >
                        {l === "en" ? "VIEW PROPERTIES" : l === "fr" ? "VOIR LES PROPRIÉTÉS" : "VER PROPIEDADES"}
                    </Link>
                </div>

                <div
                    className={`grid grid-cols-1 sm:grid-cols-2 ${
                        hasSubzones ? "lg:grid-cols-5" : "lg:grid-cols-4"
                    } gap-3 md:gap-5 items-end`}
                >
                    {/* Location (Destination) Filter */}
                    <div className="col-span-1">
                        <label htmlFor="filter-location" className="block text-luxury-gold text-xs uppercase tracking-wider mb-2 font-bold truncate">
                            {dict.filters.allLocations}
                        </label>
                        <select
                            id="filter-location"
                            data-home-filter-location="true"
                            value={selectedLocation}
                            onChange={(e) => handleLocationChange(e.target.value)}
                            className="w-full bg-black border border-white/10 text-white text-sm md:text-base px-3 py-3 md:px-4 md:py-3 focus:outline-none focus:border-luxury-gold transition-colors min-h-[48px]"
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

                    {/* Cascading Subzone / Community Filter (appears dynamically when destination selected) */}
                    {hasSubzones && (
                        <div className="col-span-1" data-home-filter-subzone-wrap="true">
                            <label htmlFor="filter-zone" className="block text-luxury-gold text-xs uppercase tracking-wider mb-2 font-bold truncate">
                                {zoneLabel}
                            </label>
                            <select
                                id="filter-zone"
                                data-home-filter-subzone="true"
                                value={selectedZone}
                                onChange={(e) => setSelectedZone(e.target.value)}
                                className="w-full bg-black border border-luxury-gold/50 text-white text-sm md:text-base px-3 py-3 md:px-4 md:py-3 focus:outline-none focus:border-luxury-gold transition-colors min-h-[48px]"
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
                    <div className="col-span-1">
                        <label htmlFor="filter-type" className="block text-luxury-gold text-xs uppercase tracking-wider mb-2 font-bold truncate">
                            {dict.filters.allTypes}
                        </label>
                        <select
                            id="filter-type"
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                            className="w-full bg-black border border-white/10 text-white text-sm md:text-base px-3 py-3 md:px-4 md:py-3 focus:outline-none focus:border-luxury-gold transition-colors min-h-[48px]"
                        >
                            <option value="all">{dict.types.all}</option>
                            <option value="condo">{dict.types.condo}</option>
                            <option value="villa">{dict.types.villa}</option>
                            <option value="penthouse">{dict.types.penthouse}</option>
                            <option value="land">{dict.types.land}</option>
                            <option value="commercial">{dict.types.commercial}</option>
                        </select>
                    </div>

                    {/* Price Filter */}
                    <div className="col-span-1">
                        <label htmlFor="filter-price" className="block text-luxury-gold text-xs uppercase tracking-wider mb-2 font-bold truncate">
                            {dict.filters.maxPrice}
                        </label>
                        <select
                            id="filter-price"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            aria-label={dict.filters.maxPrice}
                            className="w-full bg-black border border-white/10 text-white text-sm md:text-base px-3 py-3 md:px-4 md:py-3 focus:outline-none focus:border-luxury-gold transition-colors min-h-[48px]"
                        >
                            <option value="any">{dict.priceRanges.any}</option>
                            <option value="200000">{dict.priceRanges["200k"]}</option>
                            <option value="500000">{dict.priceRanges["500k"]}</option>
                            <option value="1000000">{dict.priceRanges["1m"]}</option>
                            <option value="999999999">{dict.priceRanges["1m_plus"]}</option>
                        </select>
                    </div>

                    {/* Search Button */}
                    <div className={`col-span-1 ${hasSubzones ? "sm:col-span-2 lg:col-span-1" : "sm:col-span-2 lg:col-span-1"}`}>
                        <button
                            type="button"
                            data-home-filter-search-btn="true"
                            onClick={handleSearch}
                            className="w-full bg-luxury-gold text-black font-bold text-sm md:text-base py-3 uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300 flex justify-center items-center gap-2 h-12 md:h-[50px]"
                        >
                            <FaSearch aria-hidden="true" /> {dict.filters.search}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function PropertyFilterBar(props: PropertyFilterBarProps) {
    return (
        <Suspense fallback={<div className="h-32 bg-dark-gray shadow-2xl border-t-4 border-luxury-gold max-w-7xl mx-auto -mt-32"></div>}>
            <PropertyFilterBarContent {...props} />
        </Suspense>
    );
}
