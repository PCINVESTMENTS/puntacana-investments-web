"use client";

export interface StagedFileRef {
  __staged: true;
  staged_id: string;
  filename: string;
  original_filename: string;
  original_bytes: number;
  compressed_bytes: number;
  compressed: boolean;
  content_type: string;
}

export function isStagedFileRef(val: unknown): val is StagedFileRef {
  return (
    Boolean(val) &&
    typeof val === "object" &&
    (val as any).__staged === true &&
    typeof (val as any).staged_id === "string" &&
    (val as any).staged_id.length > 0
  );
}

interface UploadTokenCache {
  directUploadEnabled: boolean;
  uploadUrl?: string;
  token?: string;
  expiresAt?: number;
  fetchedAt: number;
}

let _cachedToken: UploadTokenCache | null = null;

async function fetchUploadToken(forceRefresh = false): Promise<UploadTokenCache> {
  const now = Date.now();
  if (
    !forceRefresh &&
    _cachedToken &&
    (!_cachedToken.directUploadEnabled
      ? now - _cachedToken.fetchedAt < 60_000
      : _cachedToken.expiresAt && _cachedToken.expiresAt - now > 120_000)
  ) {
    return _cachedToken;
  }

  const res = await fetch("/api/kyc/upload-token", {
    method: "POST",
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  _cachedToken = {
    directUploadEnabled: Boolean(data?.directUploadEnabled && data?.uploadUrl && data?.token),
    uploadUrl: typeof data?.uploadUrl === "string" ? data.uploadUrl : undefined,
    token: typeof data?.token === "string" ? data.token : undefined,
    expiresAt: typeof data?.expiresAt === "number" ? data.expiresAt : undefined,
    fetchedAt: now,
  };
  return _cachedToken;
}

/**
 * Uploads a single heavy document (PDF up to 50 MB, iPhone .HEIC, or oversized photo)
 * directly to Railway's signed compression & AES-256-GCM staging vault.
 * Returns null when direct staging is disabled (e.g., local file sandbox), allowing
 * seamless fallback to standard multipart FormData submission.
 */
export async function stageDocumentDirect(
  file: File,
  fieldName: string,
  options: { allowOfficeDocs?: boolean } = {}
): Promise<StagedFileRef | null> {
  const MAX_RAW_BYTES = 50 * 1024 * 1024;
  if (file.size > MAX_RAW_BYTES) {
    throw new Error(
      `El archivo "${file.name}" supera el límite máximo absoluto de 50 MB.`
    );
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    const tokenInfo = await fetchUploadToken(attempt > 0);
    if (!tokenInfo.directUploadEnabled || !tokenInfo.uploadUrl || !tokenInfo.token) {
      return null;
    }

    const fd = new FormData();
    fd.append("upload_token", tokenInfo.token);
    fd.append("file", file, file.name || `${fieldName}.pdf`);
    fd.append("field_name", fieldName);
    if (options.allowOfficeDocs) {
      fd.append("allow_office_docs", "true");
    }

    // Send HMAC token inside multipart FormData (CORS Simple Request -> zero OPTIONS preflight
    // roundtrip on mobile/iPhone Safari and immune to proxy header stripping).
    const res = await fetch(tokenInfo.uploadUrl, {
      method: "POST",
      body: fd,
    });

    if (res.status === 403 && attempt === 0) {
      // Token may have expired if user left tab open for > 25 min -> refresh once seamlessly
      continue;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.success || !data?.staged_id) {
      throw new Error(
        data?.error ||
          `No se pudo comprimir/subir "${file.name}" (HTTP ${res.status}).`
      );
    }

    return {
      __staged: true,
      staged_id: String(data.staged_id),
      filename: String(data.filename || data.original_filename || file.name),
      original_filename: String(data.original_filename || file.name),
      original_bytes: Number(data.original_bytes || file.size),
      compressed_bytes: Number(data.compressed_bytes || file.size),
      compressed: Boolean(data.compressed),
      content_type: String(data.content_type || file.type || "application/pdf"),
    };
  }

  return null;
}
