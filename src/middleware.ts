import { NextResponse } from "next/server";
import type { NextRequest, NextFetchEvent } from "next/server";
import Negotiator from 'negotiator';
import { match } from '@formatjs/intl-localematcher';

const locales = ['en', 'es', 'fr'];
const defaultLocale = 'en';

// Safely parse API_URL to prevent double-slash errors (e.g. https://...//api/)
let API_URL = process.env.BACKEND_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'https://puntacana-fortress-production.up.railway.app';
if (API_URL.endsWith('/')) {
    API_URL = API_URL.slice(0, -1);
}

// Server/Edge-only API key (never hardcoded, never NEXT_PUBLIC_*)
const SERVER_API_KEY = String(process.env.API_SHARED_SECRET || process.env.DASHBOARD_AUTH_API_KEY || '').trim();
function buildEdgeApiHeaders(extra: Record<string, string> = {}): Record<string, string> {
    return SERVER_API_KEY ? { ...extra, 'X-API-KEY': SERVER_API_KEY } : { ...extra };
}

const SUSPICIOUS_PATHS = ['.git', '.env', 'wp-admin', 'wp-login.php', 'config.php', 'phpinfo', 'eval(', 'base64_decode'];

// In-Memory map for Edge Rate Limiting. Resets naturally as isolates are born and die, acting as a perfect zero-cost shock absorber.
const ipCache = new Map();

const FRANCOPHONE_COUNTRIES = new Set([
    'FR', 'MQ', 'GP', 'BL', 'MF', 'GF', 'MC', 'LU', 'RE', 'PM', 'PF', 'NC', 'WF', 'YT',
]);
const HISPANOPHONE_COUNTRIES = new Set([
    'DO', 'ES', 'PR', 'MX', 'CO', 'PA', 'CR', 'CL', 'AR', 'PE', 'EC', 'GT', 'HN', 'SV', 'NI', 'UY', 'PY', 'BO', 'VE',
]);

function getLocale(request: NextRequest, isBot = false): string {
    try {
        const acceptLanguage = request.headers.get('accept-language');
        if (acceptLanguage && acceptLanguage.trim() !== '*' && acceptLanguage.trim() !== '') {
            const headers = { 'accept-language': acceptLanguage };
            const rawLanguages = new Negotiator({ headers }).languages();
            const languages = rawLanguages.filter(l => l && l !== '*' && !l.includes('*'));
            if (languages && languages.length > 0) {
                return match(languages, locales, defaultLocale);
            }
        }
        // Smart geo fallback ONLY for human visitors hitting bare "/" with no Accept-Language
        // (never IP-redirect bots/Googlebot so indexing remains 100% Google-compliant)
        if (!isBot) {
            const country = (request.headers.get('x-vercel-ip-country') || '').trim().toUpperCase();
            const region = (request.headers.get('x-vercel-ip-country-region') || '').trim().toUpperCase();
            if (FRANCOPHONE_COUNTRIES.has(country) || (country === 'CA' && region === 'QC')) {
                return 'fr';
            }
            if (HISPANOPHONE_COUNTRIES.has(country)) {
                return 'es';
            }
        }
        return defaultLocale;
    } catch {
        return defaultLocale;
    }
}

export async function middleware(request: NextRequest, event: NextFetchEvent) {
    const { pathname } = request.nextUrl;
    const pathLower = pathname.toLowerCase();
    const isCleanPreview = request.cookies.get("pci_clean_preview")?.value === "1";

    // Block demo media files in Clean Pre-Publication Preview mode while preserving them in Sandbox
    if (isCleanPreview && pathLower.startsWith("/demo-media")) {
        return new NextResponse("Not Found (Demo media excluded in Clean Pre-Publication Preview)", {
            status: 404,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
    }

    // Allow Clean Preview entry/exit route handlers without locale prefix redirects
    if (pathLower === "/preview-clean" || pathLower.startsWith("/preview-clean/")) {
        return NextResponse.next();
    }
    
    // Safely parse API_URL to prevent double-slash errors (e.g. https://...//api/)
    // Removed duplicate API_URL logic here.

    // ABSOLUTE BYPASS FOR API, STUDIO, AND ASSETS
    if (
        pathname.startsWith('/api') || 
        pathname.startsWith('/studio') || 
        pathname.startsWith('/images') || 
        pathname.startsWith('/_next') || 
        pathname.includes('.')
    ) {
        return NextResponse.next();
    }
    
    // --- SECURITY MODULE ---
    const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for') || 'Unknown';
    const country = request.headers.get('x-vercel-ip-country') || 'Unknown';
    const userAgent = request.headers.get('user-agent') || '';
    // Legitimate Search, Social Link-Preview (WhatsApp/FB/LinkedIn/X/iMessage) & User-Initiated AI crawlers (excluding training scrapers)
    const isBot = (/googlebot|google-inspectiontool|bingbot|yandexbot|duckduckbot|slurp|baiduspider|oai-searchbot|chatgpt|claude-searchbot|claude-user|perplexitybot|perplexity-user|applebot|whatsapp|facebookexternalhit|facebot|meta-externalagent|twitterbot|linkedinbot|telegrambot|slackbot|discordbot|pinterest|embedly/i.test(userAgent)) && !/applebot-extended/i.test(userAgent);

    // 1. Drop bad bots immediately
    if (SUSPICIOUS_PATHS.some(susp => pathLower.includes(susp))) {
        if (SERVER_API_KEY) {
            event.waitUntil(
                fetch(`${API_URL}/api/security/ingest-edge/`, {
                    method: 'POST',
                    headers: buildEdgeApiHeaders({
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    }),
                    body: JSON.stringify({ ip, country, reason: 'Edge Suspicious Access', path: pathname })
                }).catch(() => {})
            );
        }

        return new NextResponse(
            `<!DOCTYPE html><html><head><title>Access Denied</title></head><body style="background:#0a0a0a;color:#ef4444;font-family:monospace;padding:40px;"><h1>403 Forbidden</h1><p>Edge Security WAF: Conexi&oacute;n denegada por comportamiento an&oacute;malo.</p></body></html>`,
            { status: 403, headers: { 'content-type': 'text/html' } }
        );
    }

    // 2. Kill Switch & Geo-Block via ISR Edge Cache
    if (!pathname.startsWith('/api') && !isBot && SERVER_API_KEY) {
        try {
            const configReq = await fetch(`${API_URL}/api/security/config/current/`, {
                next: { revalidate: 30 },
                headers: buildEdgeApiHeaders(),
                signal: AbortSignal.timeout(2500),
            });
            if (configReq.ok) {
                const config = await configReq.json();
                
                // Panic Mode
                if (config.panic_mode === true || config.panic_mode === 'true' || config.panic_mode === 'True') {
                     return new NextResponse(
                        `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Mantenimiento Preventivo</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;600&display=swap" rel="stylesheet"></head><body style="background:#050505;color:#e5e5e5;font-family:'Inter',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;padding:20px;text-align:center;"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom:20px;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg><h1 style="font-weight:300;font-size:24px;margin-bottom:10px;">Sistema Restringido</h1><p style="font-size:14px;color:#888;max-width:400px;line-height:1.6;">Nuestra plataforma se encuentra bajo protecci&oacute;n defensiva m&aacute;xima (Modo P&aacute;nico) y no acepta conexiones por el momento. Regresaremos en breve.</p></body></html>`,
                        { status: 503, headers: { 'content-type': 'text/html', 'Retry-After': '3600' } }
                    );
                }

                // Geo-Blocking
                if (config.blocked_countries && country !== 'Unknown') {
                    const blockList = config.blocked_countries.split(',').map((c: string) => c.trim().toUpperCase());
                    if (blockList.includes(country.toUpperCase())) {
                        
                        // Fire-and-forget telemetry
                        event.waitUntil(
                            fetch(`${API_URL}/api/security/ingest-edge/`, {
                                method: 'POST',
                                headers: buildEdgeApiHeaders({
                                    'Content-Type': 'application/json',
                                }),
                                body: JSON.stringify({ ip, country, reason: 'Geo-Block Restringido', path: pathname })
                            }).catch(() => {})
                        );

                        return new NextResponse(
                            `<!DOCTYPE html><html><head><title>Access Denied</title></head><body style="background:#0a0a0a;color:#ef4444;font-family:monospace;padding:40px;"><h1>403 Forbidden</h1><p>Edge Security WAF: Conexi&oacute;n denegada desde tu regi&oacute;n geogr&aacute;fica (${country}).</p></body></html>`,
                            { status: 403, headers: { 'content-type': 'text/html' } }
                        );
                    }
                }
                // Rate Limiting and JS-Challenge remain disabled pending mobile calibration
            }
        } catch (e) {
            // Fails open silently
        }
    }
    // --- END SECURITY MODULE ---

    if (pathname.startsWith('/api')) {
        return NextResponse.next();
    }
    const pathnameHasLocale = locales.some(
        (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
    );

    if (pathnameHasLocale) {
        return NextResponse.next();
    }

    const locale = getLocale(request, isBot);
    request.nextUrl.pathname = `/${locale}${pathname}`;
    return NextResponse.redirect(request.nextUrl);
}

export const config = {
    // Only run middleware on paths that are NOT static assets
    matcher: ['/((?!_next/static|_next/image|favicon.ico|images).*)'],
};
