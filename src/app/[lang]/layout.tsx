import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import "../globals.css";
import { getDictionary } from "@/dictionaries/get-dictionary";
import { buildSiteKeywords, getOpenGraphLocales } from "@/lib/seoInternational";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

// Local sandbox-safe typography variables (avoids offline build/runtime network failures to fonts.googleapis.com)
const inter = { variable: "" };
const playfair = { variable: "" };

export async function generateMetadata({ params }: { params: Promise<{ lang: 'es' | 'en' | 'fr' }> }): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(lang);

  /* 
     NOTE: We keep metadataBase here for absolute URL resolution in child pages.
     We do NOT set specific canonicals here to avoid them being inherited by pages 
     that should have their own. Each page should define its own alternates.
  */
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puntacanainvestmentsrd.com';
  const ogLocales = getOpenGraphLocales(lang);

  return {
    title: {
      template: `%s | Punta Cana Investments`,
      default: dict.meta.title,
    },
    description: dict.meta.description,
    keywords: buildSiteKeywords(lang, "global"),
    metadataBase: new URL(baseUrl),
    verification: {
      google: 'KHgQqFznNs3are8uaBvKLSxkYcqx5cdaGj6Qcbyr-wg',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      images: [
        {
          url: `${baseUrl}/images/og-home-luxury.webp`,
          width: 1200,
          height: 630,
          alt: 'Punta Cana Investments Luxury Real Estate',
        }
      ],
      title: dict.meta.title,
      description: dict.meta.description,
      type: 'website',
      locale: ogLocales.locale,
      alternateLocale: ogLocales.alternateLocale,
      siteName: 'Punta Cana Investments',
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.meta.title,
      description: dict.meta.description,
      images: [`${baseUrl}/images/og-home-luxury.webp`],
    },
  };
}

export async function generateStaticParams() {
  return [{ lang: 'es' }, { lang: 'en' }, { lang: 'fr' }]
}

import { CompareProvider } from "@/components/property/CompareContext";
import PropertyComparatorWrapper from "@/components/property/PropertyComparatorWrapper";
import { SiteConfigProvider } from "@/components/layout/SiteConfigContext";
import { FavoritesProvider } from "@/components/property/FavoritesContext";
import FavoritesDrawer from "@/components/property/FavoritesDrawer";
import CleanPreviewBanner from "@/components/layout/CleanPreviewBanner";
import AIAssistantLauncher from "@/components/ui/AIAssistantLauncher";
import {
  fetchLocalSandboxCatalog,
  fetchLocalSandboxPhase8,
  getCleanPreviewFlags,
  isLocalSandboxEnabled,
} from "@/lib/localSandbox";
import { fetchOfficialWhatsAppContact } from "@/lib/officialWhatsApp";

import Script from "next/script";
import { LocalBusinessSchema } from "@/components/seo/LocalBusinessSchema";
import DelayedTracking from "@/components/seo/DelayedTracking";

export const dynamic = "force-dynamic";


export default async function RootLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;
  const localSandbox = isLocalSandboxEnabled();
  const cleanPreview = await getCleanPreviewFlags();
  const [phase8Config, officialWhatsApp, sandboxCatalog] = await Promise.all([
    fetchLocalSandboxPhase8(cleanPreview),
    fetchOfficialWhatsAppContact(),
    localSandbox ? fetchLocalSandboxCatalog(cleanPreview) : Promise.resolve(null),
  ]);
  const slimServicesItems = Array.isArray(phase8Config?.services?.items)
    ? phase8Config.services.items.map((s: any) => ({
        slug: s?.slug,
        slug_en: s?.slug_en,
        slug_fr: s?.slug_fr,
        title: s?.title,
        order: s?.order,
        is_active: s?.is_active,
      }))
    : undefined;
  const mergedSiteConfig = {
    ...(phase8Config?.menu ? { menu: phase8Config.menu } : {}),
    ...(phase8Config?.footer ? { footer: phase8Config.footer } : {}),
    ...(slimServicesItems ? { services: { items: slimServicesItems } } : {}),
    official_whatsapp: officialWhatsApp,
  };
  const availableFavoriteSlugs = sandboxCatalog
    ? sandboxCatalog.properties
        .map((p: any) =>
          String(typeof p?.slug === "object" && p?.slug !== null ? p.slug.current : p?.slug || "")
            .trim()
            .toLowerCase()
        )
        .filter(Boolean)
    : null;
  const disableAllTracking =
    process.env.NEXT_PUBLIC_DISABLE_EXTERNAL_TRACKING === "true" ||
    Boolean(process.env.LOCAL_PROPERTIES_SANDBOX_FILE);
  const disableHubspotTracking =
    disableAllTracking || process.env.HUBSPOT_CRM_ENABLED === "false";
  const gaId = disableAllTracking ? undefined : process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;
  const gtmId = disableAllTracking ? undefined : (process.env.NEXT_PUBLIC_GTM_ID || "GTM-5TMHHFXV");
  const metaPixelId = disableAllTracking ? undefined : process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const hubspotId = disableHubspotTracking ? undefined : process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID;

  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://puntacana-fortress-production.up.railway.app" />
        <link rel="dns-prefetch" href="https://puntacana-fortress-production.up.railway.app" />
        <link rel="preconnect" href="https://cdn.sanity.io" />
        <link rel="dns-prefetch" href="https://cdn.sanity.io" />
        {/* Scripts are now loaded dynamically via DelayedTracking to prevent TBT */}
      </head>
      <body
        className={`${inter.variable} ${playfair.variable} antialiased bg-primary-black text-white`}
      >
                {/* Google Tag Manager (noscript) */}
        {gtmId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              title="Google Tag Manager"
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            ></iframe>
          </noscript>
        )}

        {/* Meta Pixel - Body (noscript) */}
        {metaPixelId && (
          <noscript>
            <img height="1" width="1" style={{ display: 'none' }}
            alt=""
            src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
            />
          </noscript>
        )}

        <SiteConfigProvider config={mergedSiteConfig}>
          <FavoritesProvider availableSlugs={availableFavoriteSlugs}>
            <CompareProvider>
              <LocalBusinessSchema lang={lang} />
              {children}
              <PropertyComparatorWrapper lang={lang} />
              <FavoritesDrawer lang={lang} />
              {cleanPreview.enabled && (
                <CleanPreviewBanner
                  lang={lang}
                  includeCabezaDeToro={cleanPreview.includeCabezaDeToro}
                />
              )}
              {!cleanPreview.enabled && process.env.NEXT_PUBLIC_DISABLE_CHATBOT !== "true" && <AIAssistantLauncher lang={lang} />}
            </CompareProvider>
          </FavoritesProvider>
        </SiteConfigProvider>
        {!localSandbox && <Analytics />}

        {/* Dynamic tracking scripts deferred until interaction for PageSpeed */}
        <DelayedTracking gaId={gaId} metaPixelId={metaPixelId} hubspotId={hubspotId} gtmId={gtmId} />
      </body>
    </html>
  );
}
