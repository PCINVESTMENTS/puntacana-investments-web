export interface PropertyTypology {
  id: string;
  name: string;
  name_en?: string;
  name_fr?: string;
  badge?: string;
  badge_en?: string;
  badge_fr?: string;
  price: number;
  price_max?: number;
  beds: number;
  baths: number;
  area: number;
  lot_size?: number;
  lot_size_max?: number;
  parking?: number;
  levels?: number;
  reservation_usd?: number;
  delivery_date?: string;
  roi_nightly_rate?: number;
  image?: string;
  gallery?: string[];
  virtual_tour_url?: string;
  description_es?: string;
  description_en?: string;
  description_fr?: string;
  highlights_es?: string[];
  highlights_en?: string[];
  highlights_fr?: string[];
}

export function getPropertyTypologies(property: any): PropertyTypology[] {
  const raw = Array.isArray(property?.typologies)
    ? property.typologies
    : Array.isArray(property?.specs?.typologies)
    ? property.specs.typologies
    : [];
  return raw
    .filter((t: any) => t && typeof t === "object" && String(t.name || "").trim())
    .map((t: any, idx: number) => ({
      id: String(t.id || `modelo-${idx + 1}`).trim(),
      name: String(t.name || "").trim(),
      name_en: String(t.name_en || t.name || "").trim(),
      name_fr: String(t.name_fr || t.name_en || t.name || "").trim(),
      badge: String(t.badge || "").trim(),
      badge_en: String(t.badge_en || t.badge || "").trim(),
      badge_fr: String(t.badge_fr || t.badge_en || t.badge || "").trim(),
      price: Number(t.price || 0),
      price_max: Number(t.price_max || 0),
      beds: Number(t.beds || 0),
      baths: Number(t.baths || 0),
      area: Number(t.area || 0),
      lot_size: Number(t.lot_size || 0),
      lot_size_max: Number(t.lot_size_max || 0),
      parking: Number(t.parking || 0),
      levels: Number(t.levels || 0),
      reservation_usd: Number(t.reservation_usd || 0),
      delivery_date: String(t.delivery_date || "").trim(),
      roi_nightly_rate: Number(t.roi_nightly_rate || 0),
      image: String(t.image || "").trim(),
      gallery: Array.isArray(t.gallery)
        ? t.gallery.map((u: any) => String(u || "").trim()).filter(Boolean)
        : [],
      virtual_tour_url: String(t.virtual_tour_url || "").trim(),
      description_es: String(t.description_es || "").trim(),
      description_en: String(t.description_en || "").trim(),
      description_fr: String(t.description_fr || "").trim(),
      highlights_es: Array.isArray(t.highlights_es) ? t.highlights_es.filter(Boolean) : [],
      highlights_en: Array.isArray(t.highlights_en) ? t.highlights_en.filter(Boolean) : [],
      highlights_fr: Array.isArray(t.highlights_fr) ? t.highlights_fr.filter(Boolean) : [],
    }));
}

export function getTypologyLocalizedName(t: PropertyTypology, lang: string): string {
  if (lang === "en") return t.name_en || t.name;
  if (lang === "fr") return t.name_fr || t.name_en || t.name;
  return t.name;
}

export function getTypologyLocalizedBadge(t: PropertyTypology, lang: string): string {
  if (lang === "en") return t.badge_en || t.badge || "";
  if (lang === "fr") return t.badge_fr || t.badge_en || t.badge || "";
  return t.badge || "";
}

export function getTypologyLocalizedDescription(t: PropertyTypology, lang: string): string {
  if (lang === "en") return t.description_en || t.description_es || "";
  if (lang === "fr") return t.description_fr || t.description_en || t.description_es || "";
  return t.description_es || t.description_en || "";
}

export function getTypologyLocalizedHighlights(t: PropertyTypology, lang: string): string[] {
  if (lang === "en" && t.highlights_en?.length) return t.highlights_en;
  if (lang === "fr" && t.highlights_fr?.length) return t.highlights_fr;
  return t.highlights_es || t.highlights_en || [];
}

export function formatTypologyPrice(amount: number, currency = "USD", lang = "es"): string {
  if (!amount || amount <= 0) {
    return lang === "en" ? "Price on Request" : lang === "fr" ? "Prix sur Demande" : "Precio a Consultar";
  }
  const safeCur = ["USD", "EUR", "DOP"].includes(String(currency || "").toUpperCase())
    ? String(currency).toUpperCase()
    : "USD";
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(rounded);
  if (safeCur === "EUR") return `€${formatted}`;
  if (safeCur === "DOP") return `RD$${formatted}`;
  return `US$${formatted}`;
}

export function getTypologyPriceRange(property: any): { low: number; high: number; count: number } {
  const list = getPropertyTypologies(property);
  const prices = list
    .flatMap((t) => [t.price, t.price_max || 0])
    .filter((n) => Number.isFinite(n) && n > 0);
  if (!prices.length) {
    const base = Number(property?.price || 0);
    return { low: base, high: base, count: list.length };
  }
  return {
    low: Math.min(...prices),
    high: Math.max(...prices),
    count: list.length,
  };
}
