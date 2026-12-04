import HeroCarousel, { HeroSlideItem } from "./HeroCarousel";

interface HeroProps {
    dict: {
        subtitle: string;
        title: string;
        cta: string;
        scroll: string;
    };
    featuredImages: HeroSlideItem[];
    showSlideBadge?: boolean;
}

export default function Hero({ dict, featuredImages, showSlideBadge = false }: HeroProps) {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-primary-black pt-24 pb-12 md:pt-28 md:pb-40">
            {/* Background Slider + Overlay + Foreground Stack (guarantees slide pill is never covered at any viewport) */}
            <HeroCarousel featuredImages={featuredImages} altText={dict.title} showSlideBadge={showSlideBadge}>
                <div className="bg-black/70 md:bg-black/60 md:backdrop-blur-[4px] border border-white/10 rounded-sm p-6 md:p-10 md:shadow-2xl max-w-3xl mx-auto min-h-[320px] md:min-h-[300px] flex flex-col justify-center pointer-events-auto">
                    <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-luxury-gold leading-tight font-serif uppercase tracking-widest md:drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">
                        {dict.title}
                    </h1>
                    <div className="h-1 w-24 bg-luxury-gold mx-auto my-6 shadow-sm"></div>
                    <p className="text-base sm:text-lg md:text-2xl text-gray-100 font-light leading-relaxed md:drop-shadow-md tracking-wide">
                        {dict.subtitle}
                    </p>
                </div>
            </HeroCarousel>
        </section>
    );
}
