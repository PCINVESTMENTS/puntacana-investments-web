import crypto from 'crypto';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function isAuthorizedSitemapRevalidate(req: NextRequest): boolean {
    const provided = String(
        req.nextUrl.searchParams.get('secret') ||
            req.headers.get('x-revalidate-secret') ||
            req.headers.get('x-api-key') ||
            ''
    ).trim();
    if (!provided) return false;

    const allowed = [
        process.env.REVALIDATE_SECRET,
        process.env.API_SHARED_SECRET,
        process.env.DASHBOARD_AUTH_API_KEY,
        process.env.SANITY_WEBHOOK_SECRET,
    ]
        .map((v) => String(v || '').trim())
        .filter(Boolean);

    const a = Buffer.from(provided, 'utf8');
    for (const candidate of allowed) {
        const b = Buffer.from(candidate, 'utf8');
        if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
            return true;
        }
    }
    return false;
}

export async function POST(req: NextRequest) {
    try {
        if (!isAuthorizedSitemapRevalidate(req)) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json().catch(() => ({}));
        const { _type, slug } = body;

        // 1. Revalidar Sitemap.xml para Google (SEO Priority)
        revalidatePath('/sitemap.xml');
        revalidatePath('/es/sitemap.xml');
        revalidatePath('/en/sitemap.xml');

        // 2. Revalidar listado y página específica de la propiedad
        if (_type === 'property') {
            revalidatePath('/[lang]/properties', 'page');

            if (slug?.current) {
                revalidatePath(`/[lang]/properties/${slug.current}`, 'page');
            }
        }

        return NextResponse.json({
            revalidated: true,
            message: 'Sincronización instantánea activa: Web y Sitemap actualizados.',
        });
    } catch (err) {
        return NextResponse.json({ message: 'Error en Webhook' }, { status: 500 });
    }
}
