import Navbar from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import SellWithUsForm from "@/components/forms/SellWithUsForm";
import { getDictionary } from "@/dictionaries/get-dictionary";
import { getPhase4BackendBaseUrl } from "@/lib/localSandbox";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: "es" | "en" | "fr" }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return {
    title:
      lang === "en"
        ? "List Your Property | Punta Cana Investments"
        : lang === "fr"
        ? "Vendre ou Louer Votre Propriété | Punta Cana Investments"
        : "Vende o Renta tu Propiedad | Punta Cana Investments",
    description:
      lang === "en"
        ? "Submit your villa, condo, land, or project in Punta Cana, Cap Cana, Miches, or Dominican Republic for confidential evaluation."
        : "Envía tu villa, apartamento, terreno o proyecto en Punta Cana, Cap Cana, Miches o cualquier destino de República Dominicana para evaluación confidencial.",
  };
}

async function fetchInitialMetadata() {
  const base = getPhase4BackendBaseUrl();
  if (!base) return null;
  try {
    const res = await fetch(`${base}/api/property-intake/metadata/`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) return await res.json();
  } catch {
    return null;
  }
  return null;
}

export default async function SellWithUsPage({
  params,
}: {
  params: Promise<{ lang: "es" | "en" | "fr" }>;
}) {
  const { lang } = await params;
  const [dict, meta] = await Promise.all([getDictionary(lang), fetchInitialMetadata()]);
  const isEn = lang === "en";
  const isFr = lang === "fr";

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Navbar
        dict={dict.nav}
        lang={lang}
        propertyTypes={dict.properties?.types}
        variant="solid"
      />

      <main className="pt-28 lg:pt-36 pb-16 flex-1">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-4">
            <span className="inline-block text-[11px] font-bold tracking-[0.25em] uppercase text-[#E5D08F] border border-[#E5D08F]/35 bg-[#E5D08F]/10 px-4 py-1.5">
              {isEn
                ? "LIST WITH US · PHASE 1"
                : isFr
                ? "VENDRE AVEC NOUS · ÉTAPE 1"
                : "VENDE O RENTA CON NOSOTROS · PASO 1"}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-white">
              {isEn
                ? "List Your Property with Punta Cana Investments"
                : isFr
                ? "Confiez Votre Propriété à Punta Cana Investments"
                : "Comercializa tu Propiedad con Punta Cana Investments"}
            </h1>
            <p className="text-gray-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              {isEn
                ? "Share basic details and 4 or more photos (exterior & interior, or aerial & site views if it is land) across Punta Cana, Cap Cana, Miches, or any destination in the Dominican Republic. If selected, we will send you a private link for full specifications, KYC, and authorization."
                : isFr
                ? "Partagez les informations clés et 4 photos ou plus (extérieur et intérieur, ou vue aérienne pour les terrains) à Punta Cana, Cap Cana, Miches ou ailleurs en République Dominicaine."
                : "Envíanos los datos básicos y 4 o más fotos (exterior e interior de la propiedad, o vista aérea y otras si es terreno) en Punta Cana, Cap Cana, Bávaro, Miches o cualquier otro destino del país. Si califica, te enviaremos tu enlace privado para completar la ficha completa, KYC y autorización."}
            </p>
          </div>

          <SellWithUsForm
            lang={lang}
            initialLocations={meta?.locations}
            initialPropertyTypes={meta?.property_types}
          />
        </div>
      </main>

      <Footer dict={{ footer: dict.footer }} lang={lang} />
    </div>
  );
}
