import { cache } from "react";
import { getPhase4BackendBaseUrl } from "@/lib/localSandbox";

export interface OfficialWhatsAppContact {
  digits: string;
  e164: string;
  display: string;
  wa_url: string;
}

export const DEFAULT_OFFICIAL_WHATSAPP: OfficialWhatsAppContact = {
  digits: "18294084322",
  e164: "+18294084322",
  display: "+1 (829) 408-4322",
  wa_url: "https://wa.me/18294084322",
};

export const fetchOfficialWhatsAppContact = cache(async (): Promise<OfficialWhatsAppContact> => {
  try {
    const base = (
      getPhase4BackendBaseUrl() ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://puntacana-fortress-production.up.railway.app"
    )
      .trim()
      .replace(/\/+$/, "");

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1800);
    try {
      const res = await fetch(`${base}/api/marketing/public/contact-channels/`, {
        next: { revalidate: 300 },
        signal: ctrl.signal,
      });
      if (!res.ok) return DEFAULT_OFFICIAL_WHATSAPP;
      const data = await res.json().catch(() => null);
      const wa = data?.whatsapp;
      if (wa && typeof wa.digits === "string" && wa.digits.length >= 8) {
        return {
          digits: wa.digits,
          e164: String(wa.e164 || `+${wa.digits}`),
          display: String(wa.display || `+${wa.digits}`),
          wa_url: String(wa.wa_url || `https://wa.me/${wa.digits}`),
        };
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Non-blocking fallback
  }
  return DEFAULT_OFFICIAL_WHATSAPP;
});
