"use client";

import Link from "next/link";
import { FaArrowRight, FaBuilding, FaShieldAlt, FaGlobeAmericas } from "react-icons/fa";

interface SellWithUsSectionProps {
  lang: string;
}

export default function SellWithUsSection({ lang }: SellWithUsSectionProps) {
  const isEn = lang === "en";
  const isFr = lang === "fr";

  const copy = {
    eyebrow: isEn
      ? "PROPERTY OWNERS & DEVELOPERS"
      : isFr
      ? "PROPRIÉTAIRES & PROMOTEURS"
      : "PROPIETARIOS Y DESARROLLADORES",
    title: isEn
      ? "Want to Sell or Rent Your Property in Punta Cana?"
      : isFr
      ? "Vous Souhaitez Vendre ou Louer Votre Propriété à Punta Cana ?"
      : "¿Deseas Vender o Rentar tu Propiedad en Punta Cana?",
    subtitle: isEn
      ? "Present your villa, condo, hotel, land, or project to our global network of qualified investors. Submit 4 or more photos (exterior & interior, or aerial & site views for land) for a confidential evaluation."
      : isFr
      ? "Présentez votre villa, appartement, hôtel, terrain ou projet à notre réseau international d'investisseurs qualifiés. Soumettez 4 photos ou plus (extérieur et intérieur, ou vue aérienne pour les terrains)."
      : "Presenta tu villa, apartamento, hotel, terreno o proyecto ante nuestra cartera internacional de compradores e inversionistas. Envíanos 4 o más fotos (exterior e interior, o vista aérea y entorno si es terreno) para evaluación confidencial.",
    cta: isEn
      ? "List Your Property"
      : isFr
      ? "Proposer Mon Bien"
      : "Vender o Rentar mi Propiedad",
    pillars: [
      {
        icon: FaGlobeAmericas,
        title: isEn ? "International Reach" : isFr ? "Portée Internationale" : "Alcance Internacional",
        desc: isEn
          ? "Trilingual catalog (ES/EN/FR) targeting US, Canada, Europe & LATAM buyers."
          : isFr
          ? "Catalogue trilingue (ES/EN/FR) ciblant les acheteurs internationaux."
          : "Catálogo trilingüe (ES/EN/FR) enfocado en compradores de EE. UU., Canadá, Europa y LATAM.",
      },
      {
        icon: FaBuilding,
        title: isEn ? "All Destinations & Asset Types" : isFr ? "Toutes Destinations & Types" : "Todos los Destinos y Tipologías",
        desc: isEn
          ? "Cap Cana, Punta Cana, Bavaro, Miches, Vista Cana, La Romana & more."
          : isFr
          ? "Cap Cana, Punta Cana, Bávaro, Miches, Vista Cana, La Romana et plus."
          : "Cap Cana, Punta Cana, Bávaro, Miches, Vista Cana, La Romana y cualquier zona del país.",
      },
      {
        icon: FaShieldAlt,
        title: isEn ? "Legal & Encrypted KYC" : isFr ? "Conformité & KYC Chiffré" : "Respaldo Legal y KYC Cifrado",
        desc: isEn
          ? "Confidential two-step onboarding with AES-256 encrypted document vault."
          : isFr
          ? "Processus confidentiel en deux étapes avec coffre-fort chiffré AES-256."
          : "Proceso confidencial en 2 pasos con bóveda cifrada AES-256 para títulos y autorizaciones.",
      },
    ],
  };

  return (
    <section
      id="sell-with-us"
      data-home-sell-with-us="true"
      className="relative py-16 lg:py-24 bg-gradient-to-b from-[#0b0b0b] via-[#12100a] to-[#080808] border-y border-[#E5D08F]/20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block text-[11px] font-bold tracking-[0.25em] uppercase text-[#E5D08F] border border-[#E5D08F]/35 bg-[#E5D08F]/10 px-3.5 py-1.5">
              {copy.eyebrow}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-white leading-tight">
              {copy.title}
            </h2>
            <p className="text-gray-300 text-base sm:text-lg leading-relaxed max-w-2xl">
              {copy.subtitle}
            </p>
            <div className="pt-2">
              <Link
                href={`/${lang}/sell-with-us`}
                data-home-sell-with-us-cta="true"
                className="inline-flex items-center gap-3 px-7 py-4 bg-[#E5D08F] hover:bg-[#d8be73] text-black font-bold text-xs sm:text-sm uppercase tracking-[0.18em] transition-all shadow-lg shadow-[#E5D08F]/15"
              >
                <span>{copy.cta}</span>
                <FaArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            {copy.pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="p-5 bg-black/75 border border-white/10 hover:border-[#E5D08F]/40 transition-colors flex items-start gap-4"
                >
                  <div className="w-10 h-10 shrink-0 rounded-full bg-[#E5D08F]/10 border border-[#E5D08F]/35 flex items-center justify-center text-[#E5D08F]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
