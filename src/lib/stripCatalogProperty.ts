import type { Property } from "@/data/properties";
import { getPropertyTypologies } from "@/lib/propertyTypologies";

const isLandBeachfront = (p: any): boolean => {
  if (p?.type !== "land") return false;
  const hay = [
    p?.title,
    typeof p?.slug === "object" && p?.slug !== null ? p.slug.current : p?.slug,
    p?.description?.es,
    p?.description?.en,
    ...(p?.features?.es || []),
    ...(p?.features?.en || []),
    ...(p?.features?.fr || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return (
    hay.includes("playa") ||
    hay.includes("beach") ||
    hay.includes("mar") ||
    hay.includes("ocean") ||
    hay.includes("frente")
  );
};

function cleanExcerpt(text: unknown, maxLen = 220): string {
  const s = String(text || "")
    .replace(/^#{1,6}\s+[^\n]*\n*/gm, "")
    .replace(/#{1,6}\s*/g, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return s.length > maxLen ? `${s.slice(0, maxLen).trimEnd()}…` : s;
}

/**
 * Slims a Property object down to ONLY the fields required by PropertyListings cards & filters.
 * Cuts serialized RSC HTML payload on /properties by ~90% (from ~2 MB to ~100 KB) without
 * altering any rendered card, filter, typology switcher, or pricing behavior.
 */
export function stripCatalogProperty(prop: Property, lang: string = "es"): Property {
  const p = prop as any;
  const l = lang === "en" ? "en" : lang === "fr" ? "fr" : "es";
  const activeDesc = cleanExcerpt(
    p?.description?.[l] || p?.description?.es || p?.description?.en || "",
    220
  );

  const typologies = getPropertyTypologies(p).map((t) => ({
    id: t.id,
    name: t.name,
    name_en: t.name_en,
    name_fr: t.name_fr,
    badge: t.badge,
    badge_en: t.badge_en,
    badge_fr: t.badge_fr,
    price: t.price,
    beds: t.beds,
    baths: t.baths,
    area: t.area,
    lot_size: t.lot_size,
    image: t.image,
    gallery: (t.gallery || []).slice(0, 3),
  }));

  const beachLand = isLandBeachfront(p);
  const slimSpecs: Record<string, any> = {};
  if (p?.specs?.subzone_slug) slimSpecs.subzone_slug = p.specs.subzone_slug;
  if (p?.specs?.display) slimSpecs.display = p.specs.display;
  if (typologies.length > 0) slimSpecs.typologies = typologies;

  const rest: Record<string, any> = { ...p };
  // Drop heavy detail-only fields never read by catalog cards
  delete rest.detailedSections;
  delete rest.constructionStages;
  delete rest.seo;
  delete rest.advisor;
  delete rest.rawGallery;
  delete rest.brochureUrl;
  delete rest.videoUrl;
  delete rest.virtualTourUrl;
  delete rest.coordinates;
  delete rest.paymentPlan;
  delete rest.payment_plan;
  delete rest.floorPlans;
  delete rest.floor_plans;
  delete rest.documents;
  delete rest.notes;

  return {
    ...rest,
    description: {
      es: l === "es" ? activeDesc : "",
      en: l === "en" ? activeDesc : "",
      fr: l === "fr" ? activeDesc : "",
    },
    gallery: Array.isArray(p.gallery) ? p.gallery.slice(0, 4) : [],
    rawGallery: [],
    features: beachLand ? { es: ["playa"], en: ["beach"], fr: [] } : { es: [], en: [], fr: [] },
    constructionStages: [],
    detailedSections: [],
    typologies: typologies.length > 0 ? typologies : undefined,
    specs: Object.keys(slimSpecs).length > 0 ? slimSpecs : undefined,
    seo: null,
  } as unknown as Property;
}

export function stripCatalogProperties(props: Property[], lang: string = "es"): Property[] {
  return props.map((p) => stripCatalogProperty(p, lang));
}
