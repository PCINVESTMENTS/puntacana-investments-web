import { MetadataRoute } from 'next'
import { client } from "@/sanity/lib/client";
import { PROPERTIES_QUERY, POSTS_QUERY } from "@/sanity/lib/queries";
import { mapSanityProperty, mapSanityPost } from "@/sanity/lib/mappers";
import { Property, properties as localProperties } from "@/data/properties";
import { BlogPost, blogPosts as localPosts } from "@/data/blog";
import { fetchLocalSandboxCatalog, mapSandboxBlogPosts } from "@/lib/localSandbox";
import { buildInternationalHreflang } from "@/lib/seoInternational";
import { getAllSeoLocationLandingSlugs } from "@/lib/locationTaxonomy";

// In sandbox mode, always regenerate sitemap dynamically so published vs draft updates appear immediately
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puntacanainvestmentsrd.com';

    // 1. Fetch Key Pages
    const staticRoutes = [
        '',
        '/properties',
        '/investments',
        '/investments/off-market',
        '/investments/due-diligence',
        '/blog',
        '/contact',
        '/locations',
        '/fly-and-buy',
        '/fly-and-buy/form',
        '/futuros-proyectos',
        '/partners',
        '/privacy-policy',
        '/terms-of-service',
        '/services',
    ];

    // 2. Fetch Properties from Local Sandbox OR Sanity & Local
    const sandboxData = await fetchLocalSandboxCatalog();
    let allProperties: Property[];
    let allPosts: BlogPost[];

    if (sandboxData) {
        allProperties = [...sandboxData.properties].sort(
            (a, b) => (a.catalog_position ?? 999999) - (b.catalog_position ?? 999999)
        ) as unknown as Property[];
        allPosts = mapSandboxBlogPosts(sandboxData.blog_posts || []);
    } else {
        const rawProperties = await client.fetch(PROPERTIES_QUERY);
        const fetchedProperties: Property[] = rawProperties
            .map(mapSanityProperty)
            .filter((p: any): p is Property => p && typeof p.id === 'number' && !isNaN(p.id));

        // Merge logic
        const localMap = new Map(localProperties.map(p => [p.id, p]));
        const unitedProperties = fetchedProperties.map(p => {
            const local = localMap.get(p.id);
            if (local) {
                localMap.delete(p.id);
                return local;
            }
            return p;
        });
        allProperties = [...unitedProperties, ...Array.from(localMap.values())];

        // 2.5. Fetch Blog Posts from Sanity & Local
        const rawPosts = await client.fetch(POSTS_QUERY);
        const fetchedPosts: BlogPost[] = rawPosts.map(mapSanityPost);

        // Merge logic for posts
        const localPostMap = new Map(localPosts.map(p => [p.slug, p]));
        const unitedPosts = fetchedPosts.map(p => {
            const local = localPostMap.get(p.slug);
            if (local) {
                localPostMap.delete(p.slug);
                return { ...local, ...p }; // Sanity takes precedence
            }
            return p;
        });
        allPosts = [...unitedPosts, ...Array.from(localPostMap.values())];
    }

    // 3. Generate Entries for Languages (ES / EN / FR)
    const languages = ['es', 'en', 'fr'];

    const sitemapEntries: MetadataRoute.Sitemap = [];

    // Static Pages
    staticRoutes.forEach(route => {
        const alternateLanguages = buildInternationalHreflang(baseUrl, route);
        languages.forEach(lang => {
            sitemapEntries.push({
                url: `${baseUrl}/${lang}${route}`,
                lastModified: new Date(),
                changeFrequency: 'daily',
                priority: route === '' ? 1.0 : 0.8,
                alternates: {
                    languages: alternateLanguages
                }
            });
        });
    });

    // Property Pages
    allProperties.forEach(property => {
        const alternateLanguages = buildInternationalHreflang(baseUrl, `/properties/${property.slug}`);
        languages.forEach(lang => {
            sitemapEntries.push({
                url: `${baseUrl}/${lang}/properties/${property.slug}`,
                lastModified: new Date(),
                changeFrequency: 'daily',
                priority: 0.9,
                alternates: {
                    languages: alternateLanguages
                }
            });
        });
    });

    // Service Pages
    const servicesList: { es: string; en: string; fr: string }[] = [
        { es: "asesoria-legal", en: "legal-advice", fr: "legal-advice" },
        { es: "arquitectura", en: "architecture", fr: "architecture" },
        { es: "diseno-interiores", en: "interior-design", fr: "interior-design" },
        { es: "ingenieria-civil", en: "civil-engineering", fr: "civil-engineering" },
        { es: "ingenieria-electrica", en: "electrical-engineering", fr: "electrical-engineering" },
        { es: "construccion", en: "construction", fr: "construction" },
        { es: "desarrollo", en: "development", fr: "development" },
        { es: "monitoreo-de-inversion", en: "monitoreo-de-inversion", fr: "monitoreo-de-inversion" },
    ];

    servicesList.forEach(serviceItem => {
        const alternateLanguages = buildInternationalHreflang(baseUrl, {
            es: `/services/${serviceItem.es}`,
            en: `/services/${serviceItem.en}`,
            fr: `/services/${serviceItem.fr}`,
        });
        languages.forEach(lang => {
            const currentSlug = serviceItem[lang as "es" | "en" | "fr"];
            sitemapEntries.push({
                url: `${baseUrl}/${lang}/services/${currentSlug}`,
                lastModified: new Date(),
                changeFrequency: "weekly",
                priority: 0.8,
                alternates: {
                    languages: alternateLanguages
                }
            });
        });
    });

    // Investment Model Pages
    const investmentModelsList = [
        "pre-construction",
        "vacation-villas",
        "rent-pool",
        "development-participation",
        "passive-investments",
        "strategic-buy-resale"
    ];

    investmentModelsList.forEach(modelSlug => {
        const alternateLanguages = buildInternationalHreflang(baseUrl, `/investments/${modelSlug}`);
        languages.forEach(lang => {
            sitemapEntries.push({
                url: `${baseUrl}/${lang}/investments/${modelSlug}`,
                lastModified: new Date(),
                changeFrequency: "weekly",
                priority: 0.8,
                alternates: {
                    languages: alternateLanguages
                }
            });
        });
    });

    // Destination & Subzone SEO Pages (Puntacana Resort, Corales, Los Lagos, Cap Cana, Bávaro, Miches, etc.)
    getAllSeoLocationLandingSlugs().forEach(locEntry => {
        const alternateLanguages = buildInternationalHreflang(baseUrl, `/locations/${locEntry.slug}`);
        languages.forEach(lang => {
            sitemapEntries.push({
                url: `${baseUrl}/${lang}/locations/${locEntry.slug}`,
                lastModified: new Date(),
                changeFrequency: 'weekly',
                priority: locEntry.priority,
                alternates: {
                    languages: alternateLanguages
                }
            });
        });
    });

    // Blog Post Pages
    allPosts.forEach(post => {
        const alternateLanguages = buildInternationalHreflang(baseUrl, `/blog/${post.slug}`);
        languages.forEach(lang => {
            sitemapEntries.push({
                url: `${baseUrl}/${lang}/blog/${post.slug}`,
                lastModified: new Date(post.publishedAt || new Date()),
                changeFrequency: 'weekly',
                priority: 0.7,
                alternates: {
                    languages: alternateLanguages
                }
            });
        });
    });

    return sitemapEntries;
}
