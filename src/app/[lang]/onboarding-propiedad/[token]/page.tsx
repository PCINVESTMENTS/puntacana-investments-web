import Navbar from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import PropertyOnboardingForm from "@/components/forms/PropertyOnboardingForm";
import { getDictionary } from "@/dictionaries/get-dictionary";
import { getPhase4BackendBaseUrl } from "@/lib/localSandbox";
import { FaCheckCircle, FaLock, FaExclamationTriangle } from "react-icons/fa";

export const dynamic = "force-dynamic";

async function fetchOnboardingToken(token: string) {
  const base = getPhase4BackendBaseUrl();
  if (!base) return { valid: false, error: "Servicio de captación no configurado." };
  try {
    const res = await fetch(
      `${base}/api/property-intake/onboarding/${encodeURIComponent(token)}/`,
      { cache: "no-store" }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { valid: false, error: data?.error || "Enlace inválido o no encontrado." };
    return data;
  } catch {
    return { valid: false, error: "No se pudo validar el enlace en este momento." };
  }
}

export default async function PropertyOnboardingPage({
  params,
}: {
  params: Promise<{ lang: "es" | "en" | "fr"; token: string }>;
}) {
  const { lang, token } = await params;
  const [dict, payload] = await Promise.all([getDictionary(lang), fetchOnboardingToken(token)]);

  return (
    <main className="min-h-screen bg-black text-white flex flex-col">
      <Navbar
        dict={dict.nav}
        lang={lang}
        propertyTypes={dict.properties?.types}
        variant="solid"
      />

      <section className="pt-28 lg:pt-36 pb-16 flex-1">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {!payload?.valid || payload?.expired ? (
            <div className="bg-[#0e0e0e] border border-amber-500/40 p-10 text-center space-y-4">
              <FaExclamationTriangle className="w-10 h-10 text-amber-400 mx-auto" />
              <h1 className="text-2xl font-serif text-white">
                {payload?.expired ? "Enlace Privado Expirado" : "Enlace Privado No Válido"}
              </h1>
              <p className="text-sm text-gray-300 max-w-lg mx-auto">
                {payload?.error ||
                  "Este enlace de captación ha expirado o fue revocado. Solicita un nuevo enlace seguro a tu asesor de Punta Cana Investments."}
              </p>
            </div>
          ) : payload?.already_submitted ? (
            <div className="bg-[#0e0e0e] border border-emerald-500/40 p-10 text-center space-y-4">
              <FaCheckCircle className="w-10 h-10 text-emerald-400 mx-auto" />
              <h1 className="text-2xl font-serif text-white">
                Expediente Ya Registrado ({payload.intake?.intake_code})
              </h1>
              <p className="text-sm text-gray-300 max-w-lg mx-auto">
                Tu ficha completa, documentos de debida diligencia (KYC) y autorización de comercialización ya fueron recibidos y protegidos en nuestra bóveda cifrada.
              </p>
            </div>
          ) : (
            <>
              <div className="text-center space-y-3">
                <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#E5D08F] border border-[#E5D08F]/35 bg-[#E5D08F]/10 px-4 py-1.5">
                  <FaLock className="w-3 h-3" /> Enlace Privado · {payload.intake?.intake_code}
                </span>
                <h1 className="text-2xl sm:text-4xl font-serif text-white">
                  Registro Completo de Propiedad, KYC y Autorización
                </h1>
                <p className="text-sm text-gray-300 max-w-2xl mx-auto">
                  Hola <strong className="text-white">{payload.intake?.owner_name}</strong>: tu propiedad en{" "}
                  <strong className="text-[#E5D08F]">{payload.intake?.location_label}</strong> fue pre-aprobada. Completa los 4 pasos para incorporar tu inmueble a nuestro catálogo con respaldo legal cifrado.
                </p>
              </div>

              <PropertyOnboardingForm
                token={token}
                lang={lang}
                intake={payload.intake}
                schema={payload.schema}
              />
            </>
          )}
        </div>
      </section>

      <Footer dict={dict} lang={lang} />
    </main>
  );
}
