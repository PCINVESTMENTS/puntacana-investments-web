"use client";

import { useFormContext } from "react-hook-form";
import { useParams } from "next/navigation";
import { Label } from "@/components/ui/label";
import { UploadCloud, CheckCircle2, Trash2, Loader2 } from "lucide-react";
import { useState } from "react";
import { compressImageFile, formatBytesCompact, isHeicFile } from "@/lib/clientImageCompress";
import { stageDocumentDirect } from "@/lib/directStagedUpload";
import { getKycDict } from "@/dictionaries/kyc";

interface FileUploadProps {
    name: string;
    label: string;
    description: string;
}

const MAX_RAW_FILE_BYTES = 50 * 1024 * 1024; // 50 MB max raw intake (auto-compressed)
const DIRECT_STAGE_PDF_THRESHOLD = 1.2 * 1024 * 1024; // > 1.2 MB PDFs compress & stage directly to Railway
const DIRECT_STAGE_ANY_THRESHOLD = 1.5 * 1024 * 1024; // > 1.5 MB any file stages directly to Railway

export function FileUpload({ name, label, description }: FileUploadProps) {
    const params = useParams();
    const lang = (params?.lang as string) || "es";
    const kycCommon = getKycDict(lang).common;
    const { register, setValue, formState: { errors } } = useFormContext();
    const error = errors[name];

    const [isUploading, setIsUploading] = useState(false);
    const [statusLabel, setStatusLabel] = useState<string>("");
    const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
    const [sizeBadge, setSizeBadge] = useState<string | null>(null);
    const [uploadError, setUploadError] = useState<string | null>(null);

    // Register the field internally
    register(name);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > MAX_RAW_FILE_BYTES) {
            setUploadError(
                lang === "en"
                    ? `File exceeds the maximum 50 MB limit (${formatBytesCompact(file.size)}).`
                    : lang === "fr"
                    ? `Le fichier dépasse la limite maximale de 50 Mo (${formatBytesCompact(file.size)}).`
                    : `El archivo supera el límite máximo de 50 MB (${formatBytesCompact(file.size)}).`
            );
            e.target.value = "";
            return;
        }

        setIsUploading(true);
        setUploadError(null);
        setSizeBadge(null);

        const origSize = file.size;
        const lowerName = (file.name || "").toLowerCase();
        const isPdf = file.type === "application/pdf" || lowerName.endsWith(".pdf");
        const isHeic = isHeicFile(file);
        const isStandardImage =
            !isHeic && (file.type.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(lowerName));

        try {
            let prepared: File = file;

            if (isStandardImage) {
                setStatusLabel(kycCommon.uploadProcessing);
                prepared = await compressImageFile(file, {
                    maxDimension: 1600,
                    quality: 0.84,
                    maxTargetBytes: 450 * 1024,
                });
            }

            const needsDirectStage =
                isHeic ||
                (isPdf && prepared.size > DIRECT_STAGE_PDF_THRESHOLD) ||
                prepared.size > DIRECT_STAGE_ANY_THRESHOLD;

            if (needsDirectStage) {
                setStatusLabel(
                    lang === "en"
                        ? `Optimizing & compressing (${formatBytesCompact(origSize)})...`
                        : lang === "fr"
                        ? `Optimisation et compression (${formatBytesCompact(origSize)})...`
                        : `Optimizando y comprimiendo (${formatBytesCompact(origSize)})...`
                );
                const staged = await stageDocumentDirect(prepared, name);
                if (staged) {
                    setValue(name, staged, { shouldValidate: true, shouldDirty: true });
                    setUploadedFileName(staged.filename || file.name);
                    if (staged.compressed && staged.compressed_bytes < origSize) {
                        setSizeBadge(
                            `${formatBytesCompact(origSize)} → ${formatBytesCompact(staged.compressed_bytes)}`
                        );
                    } else {
                        setSizeBadge(formatBytesCompact(staged.compressed_bytes));
                    }
                    return;
                }
            }

            // Light file or local file sandbox fallback: store File directly in React Hook Form state
            setValue(name, prepared, { shouldValidate: true, shouldDirty: true });
            setUploadedFileName(file.name);
            if (prepared.size < origSize * 0.92) {
                setSizeBadge(`${formatBytesCompact(origSize)} → ${formatBytesCompact(prepared.size)}`);
            } else {
                setSizeBadge(formatBytesCompact(prepared.size));
            }
        } catch (err: any) {
            console.error("File Upload / Compression Error:", err);
            setValue(name, undefined, { shouldValidate: true, shouldDirty: true });
            setUploadedFileName(null);
            setSizeBadge(null);
            setUploadError(
                err?.message ||
                    (lang === "en"
                        ? "Could not process or optimize this file."
                        : lang === "fr"
                        ? "Impossible de traiter ou d'optimiser ce fichier."
                        : "No se pudo procesar ni optimizar el archivo.")
            );
        } finally {
            setIsUploading(false);
            setStatusLabel("");
        }
    };

    const handleRemove = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setValue(name, undefined, { shouldValidate: true, shouldDirty: true });
        setUploadedFileName(null);
        setSizeBadge(null);
        setUploadError(null);
    };

    const isSuccess = !!uploadedFileName;

    return (
        <div className="space-y-2">
            <Label htmlFor={name}>{label}</Label>

            <div className={`border-2 border-dashed rounded-lg p-6 transition-colors text-center relative group
                ${isSuccess ? 'border-luxury-gold bg-luxury-gold/5' : 'border-white/20 hover:bg-white/5 cursor-pointer'}
                ${isUploading ? 'opacity-80 pointer-events-none' : ''}`}
            >
                {/* Only allow new uploads if not currently uploading and not already successful */}
                {!isSuccess && !isUploading && (
                    <input
                        type="file"
                        id={name}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,application/pdf,image/*"
                        onChange={handleFileChange}
                    />
                )}

                <div className="flex flex-col items-center justify-center space-y-2 transition-colors">
                    {isUploading ? (
                        <>
                            <div className="p-3 bg-zinc-900 rounded-full border border-luxury-gold/40 text-luxury-gold">
                                <Loader2 size={24} className="animate-spin" />
                            </div>
                            <div className="text-sm font-medium text-white">
                                {statusLabel || kycCommon.uploadProcessing}
                            </div>
                        </>
                    ) : isSuccess ? (
                        <>
                            <div className="p-3 bg-zinc-900 rounded-full border border-luxury-gold text-luxury-gold">
                                <CheckCircle2 size={24} />
                            </div>
                            <div className="flex flex-col items-center gap-1 relative z-20">
                                <div className="flex items-center space-x-2">
                                    <span className="text-sm font-bold text-luxury-gold truncate max-w-[220px]" title={uploadedFileName}>{uploadedFileName}</span>
                                    <button
                                        onClick={handleRemove}
                                        className="p-1 rounded bg-red-900/40 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                                        title={kycCommon.uploadRemove}
                                        type="button"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                                {sizeBadge && (
                                    <span
                                        data-file-size-badge="true"
                                        className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300"
                                    >
                                        {sizeBadge}
                                    </span>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="p-3 bg-zinc-900 rounded-full border border-white/10 group-hover:border-luxury-gold/50 text-gray-400 group-hover:text-luxury-gold">
                                <UploadCloud size={24} />
                            </div>
                            <div className="text-sm font-medium text-gray-400 group-hover:text-luxury-gold">{kycCommon.uploadClick}</div>
                            <div className="text-xs text-gray-400">{description}</div>
                        </>
                    )}
                </div>
            </div>
            {uploadError && <p className="text-sm text-red-500 font-bold">{uploadError}</p>}
            {error && !uploadError && <p className="text-sm text-red-500">{error.message as string}</p>}
        </div>
    );
}
