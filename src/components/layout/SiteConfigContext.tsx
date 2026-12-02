"use client";

import React, { createContext, useContext } from "react";

export interface OfficialWhatsAppContact {
  digits: string;
  e164: string;
  display: string;
  wa_url: string;
}

const DEFAULT_OFFICIAL_WHATSAPP: OfficialWhatsAppContact = {
  digits: "18294084322",
  e164: "+18294084322",
  display: "+1 (829) 408-4322",
  wa_url: "https://wa.me/18294084322",
};

const SiteConfigContext = createContext<Record<string, any> | null>(null);

export function SiteConfigProvider({
  config,
  children,
}: {
  config: Record<string, any> | null;
  children: React.ReactNode;
}) {
  return <SiteConfigContext.Provider value={config}>{children}</SiteConfigContext.Provider>;
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}

export function useOfficialWhatsApp(): OfficialWhatsAppContact {
  const cfg = useContext(SiteConfigContext);
  const wa = cfg?.official_whatsapp;
  if (wa && typeof wa.digits === "string" && wa.digits.length >= 8) {
    return {
      digits: wa.digits,
      e164: String(wa.e164 || `+${wa.digits}`),
      display: String(wa.display || `+${wa.digits}`),
      wa_url: String(wa.wa_url || `https://wa.me/${wa.digits}`),
    };
  }
  return DEFAULT_OFFICIAL_WHATSAPP;
}
