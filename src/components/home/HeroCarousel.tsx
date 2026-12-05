"use client";

import { useState, useEffect, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { sanityLoader } from "@/sanity/lib/image";

export interface HeroSlideItem {
    id: number | string;
    mainImage: any;
    backupImage: string;
    slug?: string;
    internalCode?: string;
    title?: string;
    lang?: string;
}

interface HeroCarouselProps {
    featuredImages: HeroSlideItem[];
    altText: string;
    showSlideBadge?: boolean;
    children?: ReactNode;
}

export default function HeroCarousel({ featuredImages, altText, showSlideBadge = false, children }: HeroCarouselProps) {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [renderedIndexes, setRenderedIndexes] = useState<number[]>([0]);

    useEffect(() => {
        if (featuredImages.length > 0) {
            const nextIndex = (currentImageIndex + 1) % featuredImages.length;

            // Delay preloading the next image by 11.5 seconds (prevents Lighthouse LCP override)
            const timeout = setTimeout(() => {
                setRenderedIndexes(prev => {
                    let changed = false;
                    const newSet = new Set(prev);
                    if (!newSet.has(currentImageIndex)) { newSet.add(currentImageIndex); changed = true; }
                    if (!newSet.has(nextIndex)) { newSet.add(nextIndex); changed = true; }
                    return changed ? Array.from(newSet) : prev;
                });
            }, 11500);

            return () => clearTimeout(timeout);
        }
    }, [currentImageIndex, featuredImages.length]);

    useEffect(() => {
        if (featuredImages.length <= 1) return;
        // Rotate every 12 seconds to allow users to read and prevent PageSpeed penalizations
        const interval = setInterval(() => {
            setCurrentImageIndex((prevIndex) => (prevIndex + 1) % featuredImages.length);
        }, 12000);

        return () => clearInterval(interval);
    }, [featuredImages.length]);

    const activeSlide = featuredImages[currentImageIndex] || featuredImages[0];

    return (
        <>
            <div
                className="absolute inset-0 z-0"
                data-hero-active-index={currentImageIndex}
                data-hero-active-slug={activeSlide?.slug || ""}
                data-hero-active-code={activeSlide?.internalCode || ""}
                data-hero-slides-order={featuredImages.map((s) => s.slug || String(s.id)).join(",")}
            >
                {featuredImages.map((img, index) => {
                    const isPriority = index === 0;

                    // Defer rendering of images until they are the current or next slide
                    if (!renderedIndexes.includes(index) && index !== currentImageIndex) return null;

                    const isActive = index === currentImageIndex;
                    const transitionClass = (isPriority && currentImageIndex === 0) ? "" : "transition-opacity duration-1000 ease-in-out";
                    const slideAlt = img.title ? `${img.title} — ${altText}` : altText;

                    return (
                        <div
                            key={`${img.id}-${img.slug || index}`}
                            data-hero-slide={index + 1}
                            data-hero-slug={img.slug || ""}
                            className={`absolute inset-0 ${transitionClass} ${isActive ? "opacity-100" : "opacity-0"}`}
                        >
                            {img.mainImage ? (
                                <Image
                                    loader={sanityLoader}
                                    src={img.mainImage}
                                    alt={slideAlt}
                                    fill
                                    priority={isPriority}
                                    {...(isPriority ? { fetchPriority: "high" } : {})}
                                    sizes="100vw"
                                    className="object-cover"
                                    quality={65}
                                />
                            ) : (
                                <Image
                                    src={img.backupImage}
                                    alt={slideAlt}
                                    fill
                                    priority={isPriority}
                                    fetchPriority={isPriority ? "high" : "auto"}
                                    sizes="(max-width: 768px) 100vw, 100vw"
                                    className="object-cover"
                                    quality={50}
                                />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Gradient Overlay */}
            <div className="absolute inset-0 z-[1] bg-gradient-to-b from-black/40 via-transparent to-primary-black/60 md:from-black/20 md:to-primary-black/50 pointer-events-none" />

            {/* Hero Foreground Stack: Title Card + Slide Pill in normal flow so they NEVER overlap */}
            <div className="relative z-10 w-full text-center px-4 max-w-5xl mx-auto flex flex-col items-center justify-center gap-4 md:gap-5 pointer-events-none">
                {children}

                {showSlideBadge && activeSlide?.slug && activeSlide?.title && (
                    <div
                        data-hero-slide-badge="true"
                        className="pointer-events-auto inline-flex items-center gap-2 sm:gap-3 bg-black/75 backdrop-blur-md border border-luxury-gold/50 px-3 sm:px-4 py-1.5 rounded-full shadow-2xl max-w-[94vw]"
                    >
                        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-luxury-gold shrink-0">
                            #{currentImageIndex + 1}
                        </span>
                        <Link
                            href={`/${activeSlide.lang || "es"}/properties/${activeSlide.slug}`}
                            className="text-xs font-semibold text-white hover:text-luxury-gold transition-colors truncate min-w-0"
                        >
                            {activeSlide.title}
                        </Link>
                        {featuredImages.length > 1 && (
                            <div className="flex items-center gap-0 pl-1.5 border-l border-white/20 shrink-0">
                                {featuredImages.slice(0, 6).map((s, i) => (
                                    <button
                                        key={`${s.id}-${i}`}
                                        type="button"
                                        aria-label={`Slide ${i + 1}`}
                                        aria-current={i === currentImageIndex ? "true" : undefined}
                                        onClick={() => {
                                            setRenderedIndexes((prev) => (prev.includes(i) ? prev : [...prev, i]));
                                            setCurrentImageIndex(i);
                                        }}
                                        className="group inline-flex items-center justify-center w-6 h-6 min-w-[24px] min-h-[24px] rounded-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-luxury-gold"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={`block h-2 rounded-full transition-all ${
                                                i === currentImageIndex
                                                    ? "bg-luxury-gold w-4"
                                                    : "bg-white/40 group-hover:bg-white/80 w-2"
                                            }`}
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}
