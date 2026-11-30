import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

function isAuthorizedRevalidateRequest(request: NextRequest): boolean {
    const provided = String(
        request.nextUrl.searchParams.get('secret') ||
            request.headers.get('x-revalidate-secret') ||
            request.headers.get('x-api-key') ||
            ''
    ).trim();
    if (!provided) return false;

    const allowedSecrets = [
        process.env.REVALIDATE_SECRET,
        process.env.API_SHARED_SECRET,
        process.env.DASHBOARD_AUTH_API_KEY,
    ]
        .map((v) => String(v || '').trim())
        .filter(Boolean);

    const a = Buffer.from(provided, 'utf8');
    for (const candidate of allowedSecrets) {
        const b = Buffer.from(candidate, 'utf8');
        if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
            return true;
        }
    }
    return false;
}

export async function POST(request: NextRequest) {
    try {
        if (!isAuthorizedRevalidateRequest(request)) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json().catch(() => ({}));
        const path = typeof body.path === 'string' && body.path.startsWith('/') ? body.path : '/';
        const type = body.type === 'page' ? 'page' : 'layout';

        revalidatePath(path, type);

        if (body.tags && Array.isArray(body.tags)) {
            for (const tag of body.tags) {
                if (typeof tag === 'string' && tag.trim()) {
                    // @ts-ignore
                    revalidateTag(tag.trim());
                }
            }
        }

        return NextResponse.json({ revalidated: true, now: Date.now(), path });
    } catch (err) {
        return NextResponse.json({ message: 'Error revalidating' }, { status: 500 });
    }
}
