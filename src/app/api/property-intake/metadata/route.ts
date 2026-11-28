import { NextResponse } from "next/server";
import { getPhase4BackendBaseUrl, getServerStagingApiKey } from "@/lib/localSandbox";

const FALLBACK_METADATA = {
  locations: [
    { slug: "capcana", label_es: "Cap Cana", label_en: "Cap Cana", label_fr: "Cap Cana" },
    { slug: "puntacana", label_es: "Punta Cana", label_en: "Punta Cana", label_fr: "Punta Cana" },
    { slug: "puntacana-resort", label_es: "Punta Cana Resort & Club", label_en: "Punta Cana Resort & Club", label_fr: "Punta Cana Resort & Club" },
    { slug: "bavaro", label_es: "Bávaro", label_en: "Bavaro", label_fr: "Bávaro" },
    { slug: "vistacana", label_es: "Vista Cana", label_en: "Vista Cana", label_fr: "Vista Cana" },
    { slug: "miches", label_es: "Miches", label_en: "Miches", label_fr: "Miches" },
    { slug: "whitesands", label_es: "White Sands", label_en: "White Sands", label_fr: "White Sands" },
    { slug: "uveroalto", label_es: "Uvero Alto", label_en: "Uvero Alto", label_fr: "Uvero Alto" },
    { slug: "cabezadetoro", label_es: "Cabeza de Toro", label_en: "Cabeza de Toro", label_fr: "Cabeza de Toro" },
    { slug: "laromana", label_es: "La Romana", label_en: "La Romana", label_fr: "La Romana" },
    { slug: "casacampo", label_es: "Casa de Campo", label_en: "Casa de Campo", label_fr: "Casa de Campo" },
    { slug: "other", label_es: "Otros (escribir ubicación)", label_en: "Other (specify location)", label_fr: "Autre (préciser le lieu)" },
  ],
  property_types: [
    { key: "villa", label_es: "Villa", label_en: "Villa", label_fr: "Villa", category: "residential" },
    { key: "condo", label_es: "Apartamento / Condo", label_en: "Apartment / Condo", label_fr: "Appartement / Condo", category: "residential" },
    { key: "penthouse", label_es: "Penthouse", label_en: "Penthouse", label_fr: "Penthouse", category: "residential" },
    { key: "townhouse", label_es: "Townhouse", label_en: "Townhouse", label_fr: "Maison de Ville", category: "residential" },
    { key: "land", label_es: "Terreno / Solar", label_en: "Land / Lot", label_fr: "Terrain / Parcelle", category: "land" },
    { key: "commercial", label_es: "Comercial / Local", label_en: "Commercial", label_fr: "Commercial", category: "commercial" },
    { key: "condohotel", label_es: "Condohotel", label_en: "Condo-Hotel", label_fr: "Condo-Hôtel", category: "hospitality" },
    { key: "resorts", label_es: "Resort / Hotel", label_en: "Resort / Hotel", label_fr: "Resort / Hôtel", category: "hospitality" },
  ],
  commercial_stages: [
    { key: "ready", label_es: "Lista para Entrega", label_en: "Ready for Delivery", label_fr: "Prêt à Livrer" },
    { key: "turnkey", label_es: "Llave en Mano", label_en: "Turnkey", label_fr: "Clé en Main" },
    { key: "resale", label_es: "Reventa", label_en: "Resale", label_fr: "Revente" },
    { key: "under_construction", label_es: "En Construcción", label_en: "Under Construction", label_fr: "En Construction" },
    { key: "pre_construction", label_es: "Pre-Construcción", label_en: "Pre-Construction", label_fr: "Pré-Construction" },
    { key: "off_plan", label_es: "En Planos", label_en: "Off-Plan", label_fr: "Sur Plan" },
    { key: "pre_launch", label_es: "Pre-Lanzamiento", label_en: "Pre-Launch", label_fr: "Pré-Lancement" },
  ],
  amenities_by_type: {
    condo: ["Piscina", "Seguridad 24/7", "Ascensor", "Gimnasio", "Acceso a Playa", "Ley CONFOTUR", "Amueblado", "Aire Acondicionado", "Área Social", "Estacionamiento Techado"],
    penthouse: ["Rooftop Privado", "Picuzzi / Jacuzzi", "Vista al Mar", "Ascensor Privado", "Seguridad 24/7", "Ley CONFOTUR", "Amueblado", "Terraza Panorámica"],
    villa: ["Piscina Privada", "Jardín Tropical", "Seguridad 24/7", "Campo de Golf", "Acceso a Playa", "Terraza BBQ", "Cuarto de Servicio", "Ley CONFOTUR", "Amueblado"],
    townhouse: ["Patio Privado", "Piscina Comunitaria", "Seguridad 24/7", "Parqueo Doble", "Casa Club", "Ley CONFOTUR", "Amueblado"],
    land: ["Título Deslindado", "Frente de Playa", "Acceso Asfaltado", "Agua y Electricidad", "Uso Hotelero / Turístico", "Uso Residencial", "Zona de Alta Plusvalía", "Apto Ley CONFOTUR"],
    commercial: ["Alto Flujo Peatonal", "Estacionamiento Clientes", "Planta Eléctrica Full", "Seguridad 24/7", "Aire Central", "Frente a Avenida Principal"],
    condohotel: ["Gestión Hotelera Incluida", "Ley CONFOTUR (15 años)", "Playa Privada", "Piscina Resort", "Restaurantes y Spa", "Amueblado Llave en Mano", "Alta Rentabilidad Airbnb"],
    resorts: ["Frente de Playa", "Permisos Turísticos", "Infraestructura Completa", "Ley CONFOTUR", "Restaurantes / Club de Playa", "Potencial de Expansión"],
  },
  max_stage1_photos: 8,
  max_stage2_extra_photos: 16,
};

export async function GET() {
  const backendBase = getPhase4BackendBaseUrl();
  const apiKey = getServerStagingApiKey();
  if (backendBase) {
    try {
      const res = await fetch(`${backendBase}/api/property-intake/metadata/`, {
        headers: apiKey ? { "X-API-KEY": apiKey } : {},
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json(data, { status: 200 });
      }
    } catch {
      // Fallback safely to built-in catalog
    }
  }
  return NextResponse.json(FALLBACK_METADATA, { status: 200 });
}
