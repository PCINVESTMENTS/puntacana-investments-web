"use client";

import { useState } from "react";
import Image from "next/image";
import { FaPlay, FaCube } from "react-icons/fa";

interface VideoPlayerProps {
    url: string;
    title?: string;
    poster?: string;
    lang?: string;
    isVirtualTour?: boolean;
    autoLoad?: boolean;
    onActivate?: () => void;
}

function toEmbedUrl(rawUrl: string): string {
    const trimmed = String(rawUrl || "").trim();
    if (!trimmed) return "";
    try {
        const parsed = new URL(trimmed);
        const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
        if (host === "youtube.com" || host === "m.youtube.com") {
            if (parsed.pathname === "/watch" && parsed.searchParams.get("v")) {
                return `https://www.youtube.com/embed/${parsed.searchParams.get("v")}?autoplay=1&rel=0`;
            }
            const shortsMatch = /^\/shorts\/([^/?#]+)/i.exec(parsed.pathname);
            if (shortsMatch) {
                return `https://www.youtube.com/embed/${shortsMatch[1]}?autoplay=1&rel=0`;
            }
        }
        if (host === "youtu.be") {
            const vid = parsed.pathname.replace(/^\/+/, "").split("/")[0];
            if (vid) return `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0`;
        }
        if (host === "vimeo.com") {
            const vmMatch = /^\/(\d+)/.exec(parsed.pathname);
            if (vmMatch) return `https://player.vimeo.com/video/${vmMatch[1]}?autoplay=1`;
        }
    } catch {
        // Keep raw URL when not a standard absolute URL
    }
    return trimmed;
}

function isDirectVideoFile(rawUrl: string): boolean {
    const clean = String(rawUrl || "").trim().split("?")[0].split("#")[0].toLowerCase();
    return /\.(mp4|webm|ogg|mov)$/i.test(clean);
}

function detectVirtualTour(rawUrl: string, title?: string): boolean {
    const s = `${rawUrl || ""} ${title || ""}`.toLowerCase();
    return s.includes("matterport") || s.includes("360") || s.includes("xline3d") || s.includes("kuula") || s.includes("tour");
}

export default function VideoPlayer({
    url,
    title,
    poster,
    lang = "es",
    isVirtualTour,
    autoLoad = false,
    onActivate,
}: VideoPlayerProps) {
    const [loaded, setLoaded] = useState(autoLoad);

    if (!url) return null;
    const trimmed = String(url).trim();

    if (isDirectVideoFile(trimmed)) {
        const directSrc = trimmed.includes("#") ? trimmed : `${trimmed}#t=0.1`;
        return (
            <div className="aspect-video w-full rounded-lg overflow-hidden border border-white/10 shadow-2xl relative bg-black">
                <video
                    src={directSrc}
                    poster={poster || undefined}
                    controls
                    playsInline
                    preload="none"
                    aria-label={title || "Video"}
                    data-video-element="true"
                    className="absolute inset-0 w-full h-full object-cover bg-black"
                />
            </div>
        );
    }

    const embedSrc = toEmbedUrl(trimmed);
    const tourMode = typeof isVirtualTour === "boolean" ? isVirtualTour : detectVirtualTour(trimmed, title);
    const l = String(lang || "es").toLowerCase().slice(0, 2);

    const ctaText = tourMode
        ? l === "en"
            ? "Explore Interactive 360° Virtual Tour"
            : l === "fr"
            ? "Explorer la Visite Virtuelle 360°"
            : "Explorar Tour Virtual 360° Interactivo"
        : l === "en"
        ? "Play Video Tour"
        : l === "fr"
        ? "Lancer la Visite Vidéo"
        : "Reproducir Video Tour";

    const subText = tourMode
        ? l === "en"
            ? "Click to load the interactive 3D walkthrough in full HD"
            : l === "fr"
            ? "Cliquez pour charger la visite 3D interactive en HD"
            : "Haz clic para cargar el recorrido 3D interactivo en alta definición"
        : l === "en"
        ? "Click to start video playback"
        : l === "fr"
        ? "Cliquez pour lancer la vidéo"
        : "Haz clic para reproducir el video";

    if (!loaded) {
        return (
            <div
                data-embed-facade="true"
                data-embed-url={embedSrc}
                className="aspect-video w-full rounded-lg overflow-hidden border border-luxury-gold/30 shadow-2xl relative bg-zinc-950 group"
            >
                {poster ? (
                    <Image
                        src={poster}
                        alt={title || ctaText}
                        fill
                        sizes="(max-width: 768px) 100vw, 800px"
                        quality={65}
                        loading="lazy"
                        className="object-cover opacity-55 transition-transform duration-500 group-hover:scale-105"
                    />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/45" />
                <button
                    type="button"
                    onClick={() => {
                        setLoaded(true);
                        onActivate?.();
                    }}
                    aria-label={ctaText}
                    data-activate-embed-btn="true"
                    className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-4 px-6 text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-luxury-gold"
                >
                    <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-luxury-gold text-black flex items-center justify-center shadow-2xl shadow-luxury-gold/30 transition-transform duration-200 group-hover:scale-110">
                        {tourMode ? (
                            <FaCube aria-hidden="true" className="text-2xl sm:text-3xl" />
                        ) : (
                            <FaPlay aria-hidden="true" className="text-2xl sm:text-3xl ml-1" />
                        )}
                    </span>
                    <span className="inline-flex items-center gap-2 bg-luxury-gold text-black font-bold text-xs sm:text-sm uppercase tracking-widest px-5 py-2.5 rounded-full shadow-lg group-hover:bg-white transition-colors">
                        {ctaText}
                    </span>
                    <span className="text-xs sm:text-sm text-gray-200 max-w-md">
                        {subText}
                    </span>
                </button>
            </div>
        );
    }

    return (
        <div className="aspect-video w-full rounded-lg overflow-hidden border border-white/10 shadow-2xl relative bg-black">
            <iframe
                src={embedSrc}
                title={title || "Video"}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; xr-spatial-tracking"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
            ></iframe>
        </div>
    );
}
