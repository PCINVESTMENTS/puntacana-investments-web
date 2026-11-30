"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { personaJuridicaSchema, type PersonaJuridicaData } from "@/lib/schemas";
import { getKycDict } from "@/dictionaries/kyc";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { precheckKycSubmission, sendKYCEmailNotification } from "@/app/actions/kyc";
import { FormAntispamFields } from "./FormAntispamFields";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { FileUpload } from "./file-upload";
import { SignaturePad } from "./signature-pad";
import { Building, Users, UserCheck, Banknote, FileText, CheckCircle, Pencil, Loader2, Landmark, PlusCircle, X, AlertCircle, Sparkles, Info } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { isStagedFileRef, stageDocumentDirect } from "@/lib/directStagedUpload";
import { isAdultBirthDate } from "@/lib/schemas";
import { extractValidationItems, scrollToAndHighlightField, type KycValidationItem } from "@/lib/kycValidationHelpers";

const defaultValues: Partial<PersonaJuridicaData> = {
    customerCode: "",
    date: new Date(),
    companyName: "",
    commercialName: "",
    incorporationDate: new Date(),
    constitutionCountry: "",
    city: "",
    rnc: "",
    socios: [{ nombre: "", identificacion: "", nacionalidad: "", porcentaje: "", cargo: "" }],
    legalRepFirstName: "",
    legalRepLastName: "",
    legalRepId: "",
    legalRepBirthDate: undefined,
    legalRepAddress: "",
    legalRepPhone: "",
    legalRepEmail: "",
    legalRepProfession: "",
    legalRepProfessionOther: "",
    legalRepPosition: "",
    legalRepPositionOther: "",
    legalRepDesignation: "",
    averageIncome: "",
    annualIncome: "",
    incomeUSD: "",
    fundsOrigin: "",
    isPEP: "no",
    pepPosition: "",
    pepInstitution: "",
    pepCountry: "",
    declaration: false,
    declaration2: false,
    authorization: false,
    declaration4: false,
    signature: "",
};

const FormSection = ({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) => (
    <div className="py-6">
        <div className="flex items-center gap-3 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-luxury-gold/10 text-luxury-gold">{icon}</div>
            <h2 className="text-xl font-semibold text-white">{title}</h2>
        </div>
        <div className="space-y-6">{children}</div>
    </div>
);

const dataURLtoFile = (dataurl: string, filename: string) => {
    const arr = dataurl.split(",");
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
};

interface KycSuccessMeta {
    dossierId: string;
    customerCode: string;
    sandboxIsolated: boolean;
    emailSent: boolean;
    emailAttempted: boolean;
}

export function PersonaJuridicaForm() {
    const { toast } = useToast();
    const params = useParams();
    const lang = (params.lang as string) || "es";
    const dict = getKycDict(lang);
    const c = dict.common;
    const j = dict.juridica;
    const opts = dict.options;

    const [draft, setDraft] = useLocalStorage<Partial<PersonaJuridicaData> | null>("persona-juridica-draft", null);

    const form = useForm<PersonaJuridicaData>({
        resolver: zodResolver(personaJuridicaSchema),
        defaultValues: draft || defaultValues,
    });

    const { fields: socioFields, append: appendSocio, remove: removeSocio } = useFieldArray({
        control: form.control,
        name: "socios",
    });

    const isPEP = form.watch("isPEP");
    const legalRepProfession = form.watch("legalRepProfession");
    const legalRepPosition = form.watch("legalRepPosition");

    const [hasLoadedDraft, setHasLoadedDraft] = useState(false);
    const [successMeta, setSuccessMeta] = useState<KycSuccessMeta | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [validationItems, setValidationItems] = useState<KycValidationItem[]>([]);

    useEffect(() => {
        if (draft && !hasLoadedDraft) {
            const parsedDraft = { ...draft };
            if (typeof parsedDraft.date === "string") parsedDraft.date = new Date(parsedDraft.date);
            if (typeof parsedDraft.incorporationDate === "string") parsedDraft.incorporationDate = new Date(parsedDraft.incorporationDate);
            if (typeof parsedDraft.legalRepBirthDate === "string") {
                const bd = new Date(parsedDraft.legalRepBirthDate);
                parsedDraft.legalRepBirthDate = isAdultBirthDate(bd, 18) ? bd : undefined;
            } else if (parsedDraft.legalRepBirthDate instanceof Date && !isAdultBirthDate(parsedDraft.legalRepBirthDate, 18)) {
                parsedDraft.legalRepBirthDate = undefined;
            }
            if (!Array.isArray(parsedDraft.socios) || parsedDraft.socios.length === 0) {
                parsedDraft.socios = [{ nombre: "", identificacion: "", nacionalidad: "", porcentaje: "", cargo: "" }];
            }
            parsedDraft.customerCode = "";
            // Never restore stale File/staged handles from localStorage drafts
            delete (parsedDraft as any).commercialRegistryFile;
            delete (parsedDraft as any).legalRepIdFile;
            delete (parsedDraft as any).shareholderAssemblyFile;
            delete (parsedDraft as any).authorizedSignaturesFile;
            delete (parsedDraft as any).shareholderListFile;
            delete (parsedDraft as any).financialStatementsFile;
            form.reset(parsedDraft);
            setHasLoadedDraft(true);
        } else if (!draft && !hasLoadedDraft) {
            setHasLoadedDraft(true);
        }
    }, [draft, form, hasLoadedDraft]);

    const currentValues = form.watch();
    const honeypotRef = useRef("");
    const formLoadedAtRef = useRef("");
    const handleHoneypotChange = useCallback((val: string) => {
        honeypotRef.current = val;
    }, []);
    const handleLoadedAtReady = useCallback((ts: string) => {
        formLoadedAtRef.current = ts;
    }, []);
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            const serializable: Record<string, any> = { ...currentValues };
            delete serializable.commercialRegistryFile;
            delete serializable.legalRepIdFile;
            delete serializable.shareholderAssemblyFile;
            delete serializable.authorizedSignaturesFile;
            delete serializable.shareholderListFile;
            delete serializable.financialStatementsFile;
            setDraft(serializable as Partial<PersonaJuridicaData>);
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [currentValues, setDraft]);

    const onSubmit = async (data: PersonaJuridicaData) => {
        setSubmitError(null);
        setValidationItems([]);
        try {
            const subjectName = data.companyName.trim();
            const isLocalHost =
                typeof window !== "undefined" &&
                (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost");

            let precheckRefCode = "";
            if (!isLocalHost) {
                const precheck = await precheckKycSubmission({
                    email: data.legalRepEmail,
                    formType: "Persona Jurídica",
                    lang,
                    honeypot: honeypotRef.current,
                    formLoadedAt: formLoadedAtRef.current,
                });
                if (!precheck.allowed) {
                    if (precheck.silentDrop) {
                        setDraft(null);
                        form.reset(defaultValues);
                        setSuccessMeta({ dossierId: "", customerCode: "", sandboxIsolated: false, emailSent: false, emailAttempted: false });
                        return;
                    }
                    const preErr = precheck.error || c.toastValErrorDesc;
                    setSubmitError(preErr);
                    toast({ title: c.toastValErrorTitle, description: preErr });
                    return;
                }
                precheckRefCode = precheck.referenceCode;
                if (precheck.skipExternalBackend) {
                    const mailRes = await sendKYCEmailNotification({
                        type: "Persona Jurídica",
                        clientEmail: data.legalRepEmail,
                        subjectName,
                        lang,
                        referenceCode: precheckRefCode,
                        phone: data.legalRepPhone || "",
                        country: data.constitutionCountry || "",
                    });
                    if (!mailRes?.success) {
                        toast({ title: c.toastValErrorTitle, description: (mailRes as any)?.error || c.toastValErrorDesc });
                        return;
                    }
                    toast({ title: c.toastSuccessTitle, description: j.toastSuccessDesc });
                    setDraft(null);
                    form.reset(defaultValues);
                    setSuccessMeta({ dossierId: precheckRefCode, customerCode: "", sandboxIsolated: false, emailSent: Boolean((mailRes as any)?.emailSent), emailAttempted: true });
                    return;
                }
            }

            const formData = new FormData();
            formData.set("formType", "Persona Jurídica");
            formData.set("lang", lang);
            formData.set("website_url", honeypotRef.current);
            formData.set("form_loaded_at", formLoadedAtRef.current);
            const kycIdemStorageKey = `pci_kyc_pj_idem::${String(data.legalRepEmail || "").trim().toLowerCase()}::${String(data.rnc || "").trim().toLowerCase()}`;
            let kycIdemKey = "";
            try {
                kycIdemKey = sessionStorage.getItem(kycIdemStorageKey) || "";
                if (!kycIdemKey) {
                    kycIdemKey = `kyc-pj-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
                    sessionStorage.setItem(kycIdemStorageKey, kycIdemKey);
                }
            } catch {
                kycIdemKey = `kyc-pj-${String(data.legalRepEmail || "").trim().toLowerCase()}-${String(data.rnc || "").trim().toLowerCase()}`;
            }
            formData.set("idempotency_key", kycIdemKey);

            // Complete field mapping (zero dropped fields)
            const fieldMap: Record<string, string> = {
                customerCode: "codigo_cliente",
                companyName: "razon_social",
                commercialName: "nombre_comercial",
                constitutionCountry: "pais_constitucion",
                city: "ciudad",
                rnc: "rnc",
                legalRepFirstName: "rep_nombres",
                legalRepLastName: "rep_apellidos",
                legalRepId: "rep_id",
                legalRepAddress: "rep_direccion",
                legalRepPhone: "rep_telefono",
                legalRepEmail: "rep_email",
                legalRepProfession: "rep_profesion",
                legalRepProfessionOther: "rep_profesion_otra",
                legalRepPosition: "rep_cargo",
                legalRepPositionOther: "rep_cargo_otro",
                legalRepDesignation: "rep_designacion",
                averageIncome: "ingreso_promedio",
                annualIncome: "ingreso_anual",
                incomeUSD: "equivalente_usd",
                fundsOrigin: "origen_fondos",
                pepPosition: "pep_cargo",
                pepInstitution: "pep_institucion",
                pepCountry: "pep_pais",
            };

            const dateFieldsMap: Record<string, string> = {
                date: "fecha_formulario",
                incorporationDate: "fecha_constitucion",
                legalRepBirthDate: "rep_fecha_nacimiento",
            };

            const booleanFieldsMap: Record<string, string> = {
                declaration: "declaracion_jurada",
                declaration2: "declaracion_licitud_fondos",
                authorization: "autorizacion_compartir_info",
                declaration4: "declaracion_veracidad",
            };

            for (const [formField, targetKey] of Object.entries(fieldMap)) {
                const val = data[formField as keyof PersonaJuridicaData];
                if (val !== undefined && val !== null) {
                    const stringVal = String(val).trim();
                    if (stringVal !== "") {
                        formData.append(targetKey, stringVal);
                    }
                }
            }

            for (const [formField, targetKey] of Object.entries(dateFieldsMap)) {
                const val = data[formField as keyof PersonaJuridicaData];
                if (val) {
                    if (val instanceof Date && !Number.isNaN(val.getTime())) {
                        formData.append(targetKey, val.toISOString().split("T")[0]);
                    } else if (typeof val === "string" && val.trim()) {
                        formData.append(targetKey, val.split("T")[0]);
                    }
                }
            }

            for (const [formField, targetKey] of Object.entries(booleanFieldsMap)) {
                const val = data[formField as keyof PersonaJuridicaData];
                formData.append(targetKey, val ? "true" : "false");
            }

            formData.append("es_pep", data.isPEP === "si" ? "true" : "false");

            const cleanSocios = Array.isArray(data.socios)
                ? data.socios.filter((s) =>
                      [s?.nombre, s?.identificacion, s?.nacionalidad, s?.porcentaje, s?.cargo].some(
                          (v) => String(v || "").trim() !== ""
                      )
                  )
                : [];
            formData.append("socios", JSON.stringify(cleanSocios));

            const fileMappings: Record<string, keyof PersonaJuridicaData> = {
                doc_registro_mercantil_file: "commercialRegistryFile",
                doc_rep_id_file: "legalRepIdFile",
                doc_asamblea_file: "shareholderAssemblyFile",
                doc_firmas_file: "authorizedSignaturesFile",
                doc_nomina_socios_file: "shareholderListFile",
                doc_estados_financieros_file: "financialStatementsFile",
            };

            const stagedFilesMap: Record<string, string> = {};
            const pendingDirectFiles: Array<{ djangoField: string; file: File }> = [];

            for (const [djangoField, formField] of Object.entries(fileMappings)) {
                const fileData = data[formField as keyof typeof data];
                if (!fileData) continue;

                if (isStagedFileRef(fileData)) {
                    stagedFilesMap[djangoField] = fileData.staged_id;
                } else if (fileData instanceof File) {
                    pendingDirectFiles.push({ djangoField, file: fileData });
                } else if (fileData instanceof Blob) {
                    pendingDirectFiles.push({
                        djangoField,
                        file: new File([fileData], `${djangoField}.bin`, { type: fileData.type || "application/octet-stream" }),
                    });
                } else if (typeof FileList !== "undefined" && fileData instanceof FileList && fileData.length > 0) {
                    pendingDirectFiles.push({ djangoField, file: fileData[0] });
                } else if (Array.isArray(fileData) && fileData.length > 0 && fileData[0] instanceof File) {
                    pendingDirectFiles.push({ djangoField, file: fileData[0] });
                }
            }

            // Cumulative Vercel payload safety net: auto-stage largest files directly to Railway if > 2.8 MB
            const SAFE_COMBINED_BYTES = 2.8 * 1024 * 1024;
            let combinedBytes = pendingDirectFiles.reduce((acc, item) => acc + item.file.size, 0);
            if (combinedBytes > SAFE_COMBINED_BYTES) {
                const bySizeDesc = [...pendingDirectFiles].sort((a, b) => b.file.size - a.file.size);
                for (const item of bySizeDesc) {
                    if (combinedBytes <= SAFE_COMBINED_BYTES) break;
                    const staged = await stageDocumentDirect(item.file, item.djangoField);
                    if (staged) {
                        stagedFilesMap[item.djangoField] = staged.staged_id;
                        combinedBytes -= item.file.size;
                    }
                }
            }

            for (const item of pendingDirectFiles) {
                if (!stagedFilesMap[item.djangoField]) {
                    formData.append(item.djangoField, item.file);
                }
            }

            if (Object.keys(stagedFilesMap).length > 0) {
                formData.append("staged_files", JSON.stringify(stagedFilesMap));
            }

            if (data.signature) {
                const sigExt = data.signature.startsWith("data:image/jpeg") ? "jpg" : "png";
                const sigFile = dataURLtoFile(data.signature, `firma.${sigExt}`);
                formData.append("firma_digital", sigFile);
            }

            // Always submit through same-origin /api/kyc so server-side policy enforces
            // isolated local sandbox, Cloud Staging Stage 1 encrypted storage, or fail-closed Preview guards
            // (NEVER directly posting from browser to production Railway).
            const res = await fetch("/api/kyc", {
                method: "POST",
                body: formData,
            });

            if (res.ok || res.status === 201) {
                const payload = await res.json().catch(() => ({}));
                const dossierId = String(payload?.data?.id || payload?.id || precheckRefCode || "");
                const customerCode = String(
                    payload?.customer_code ||
                        payload?.data?.customer_code ||
                        payload?.data?.fields?.codigo_cliente ||
                        ""
                );
                const sandboxIsolated = Boolean(isLocalHost || payload?.sandbox_isolated);
                let emailSent = false;
                let emailAttempted = false;

                if (payload?.email_handled_by_api) {
                    emailSent = Boolean(payload?.email_sent);
                    emailAttempted = Boolean(payload?.email_attempted);
                } else if (!sandboxIsolated) {
                    emailAttempted = true;
                    try {
                        const mailRes = await sendKYCEmailNotification({
                            type: "Persona Jurídica",
                            clientEmail: data.legalRepEmail,
                            subjectName,
                            lang,
                            referenceCode: precheckRefCode || undefined,
                            phone: data.legalRepPhone || "",
                            country: data.constitutionCountry || "",
                        });
                        emailSent = Boolean((mailRes as any)?.emailSent);
                    } catch (emailError) {
                        console.error("Failed to send KYC confirmation email", emailError);
                        emailSent = false;
                    }
                }

                toast({
                    title: c.toastSuccessTitle,
                    description: j.toastSuccessDesc,
                });
                try {
                    sessionStorage.removeItem(kycIdemStorageKey);
                } catch {}
                setDraft(null);
                form.reset(defaultValues);
                setSuccessMeta({
                    dossierId,
                    customerCode,
                    sandboxIsolated,
                    emailSent,
                    emailAttempted,
                });
                return;
            }

            let result: any;
            const contentType = res.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
                try {
                    result = await res.json();
                } catch {
                    result = { error: "Unparseable JSON error." };
                }
            } else {
                result = {
                    success: false,
                    error:
                        res.status === 413
                            ? "Los archivos adjuntos superan el tamaño permitido por envío. Por favor vuelve a seleccionar el PDF para optimizarlo automáticamente."
                            : `Error (${res.status})`,
                };
            }

            const errMessage = typeof result?.error === "string" ? result.error : c.toastValErrorDesc;
            setSubmitError(errMessage);
            toast({
                title: c.toastValErrorTitle,
                description: errMessage,
            });
            console.error("KYC Submission Error:", result);
        } catch (error: any) {
            const errMessage = error?.message || c.toastConnErrorDesc;
            setSubmitError(errMessage);
            toast({
                title: c.toastConnErrorTitle,
                description: errMessage,
            });
            console.error("Critical submission failed", error);
        }
    };

    const onError = (errors: any) => {
        const fieldLabels: Record<string, string> = {
            date: j.date,
            companyName: j.companyName,
            incorporationDate: j.incorporationDate,
            constitutionCountry: j.constitutionCountry,
            city: j.city,
            rnc: j.rnc,
            legalRepFirstName: j.repFirstName,
            legalRepLastName: j.repLastName,
            legalRepId: j.repId,
            legalRepBirthDate: j.repBirthDate,
            legalRepAddress: j.repAddress,
            legalRepPhone: j.repPhone,
            legalRepEmail: j.repEmail,
            legalRepProfession: j.repProfession,
            legalRepPosition: j.repPosition,
            legalRepDesignation: j.repDesignation,
            fundsOrigin: j.fundsOrigin,
            isPEP: j.isPepQuestion,
            declaration: j.secDeclarations,
            declaration2: j.declLicitTitle,
            authorization: j.secDeclarations,
            declaration4: j.secDeclarations,
            signature: c.signatureTitle,
        };
        const orderedFields = [
            "date", "companyName", "incorporationDate", "constitutionCountry", "city", "rnc",
            "legalRepFirstName", "legalRepLastName", "legalRepId", "legalRepBirthDate",
            "legalRepAddress", "legalRepPhone", "legalRepEmail", "legalRepProfession",
            "legalRepPosition", "legalRepDesignation", "fundsOrigin", "isPEP",
            "declaration", "declaration2", "authorization", "declaration4", "signature",
        ];
        const items = extractValidationItems(errors, fieldLabels, orderedFields);
        setValidationItems(items);
        setSubmitError(null);

        const first = items[0];
        toast({
            title: c.toastMissingFieldsTitle,
            description: first
                ? `${first.label}: ${first.message}`
                : c.toastMissingFieldsDesc,
        });

        if (first) {
            scrollToAndHighlightField(first.field);
        }
    };

    const handleSaveDraft = () => {
        const values = form.getValues();
        setDraft(values);
        toast({
            title: c.toastDraftSavedTitle,
            description: c.toastDraftSavedDesc,
        });
    };

    const handleDownload = () => {
        toast({
            title: c.toastPdfPrepTitle,
            description: c.toastPdfPrepDesc,
        });
        setTimeout(() => window.print(), 500);
    };

    const { isSubmitting } = form.formState;

    if (successMeta) {
        const descText = successMeta.sandboxIsolated ? j.submitSuccessDescLocal : j.submitSuccessDescProd;
        const emailText = successMeta.sandboxIsolated
            ? j.submitSuccessEmailLocal
            : successMeta.emailSent
            ? j.submitSuccessEmailSent
            : j.submitSuccessEmailFailed;
        const storageBadge = successMeta.sandboxIsolated ? c.storageBadgeLocal : c.storageBadgeProd;

        return (
            <div
                data-kyc-success="juridica"
                data-kyc-dossier-id={successMeta.dossierId}
                data-kyc-sandbox={successMeta.sandboxIsolated ? "true" : "false"}
                className="flex flex-col items-center justify-center p-10 md:p-12 text-center bg-zinc-950 rounded-lg border border-luxury-gold/50 shadow-2xl min-h-[50vh] animate-in fade-in zoom-in duration-500"
            >
                <CheckCircle className="w-20 h-20 text-green-500 mb-6" />
                <h2 className="text-3xl font-bold text-white mb-3">{j.submitSuccessTitle}</h2>
                <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                    {successMeta.dossierId && (
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold font-mono text-sm font-bold">
                            <span>{c.refLabel}</span>
                            <span data-kyc-ref-code="true">{successMeta.dossierId}</span>
                        </div>
                    )}
                    {successMeta.customerCode && (
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-mono text-sm font-bold">
                            <span>{c.customerCodeLabel}</span>
                            <span data-kyc-customer-code="true">{successMeta.customerCode}</span>
                        </div>
                    )}
                </div>
                <p className="text-gray-300 text-base md:text-lg mb-4 max-w-2xl mx-auto">{descText}</p>
                <p className="text-xs text-gray-400 font-mono mb-6">{storageBadge}</p>

                <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 p-4 rounded-lg max-w-lg mx-auto mb-8 text-sm">
                    <strong>{c.importantLabel}</strong> {emailText}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <Button onClick={() => setSuccessMeta(null)} className="bg-luxury-gold text-black hover:bg-white font-bold px-8">
                        {c.completeAnother}
                    </Button>
                    <a
                        href={`https://api.whatsapp.com/send?text=${encodeURIComponent(j.waMsg)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium h-10 px-8 py-2 bg-[#25D366] text-white hover:bg-[#20bd5a]"
                    >
                        {c.notifyWhatsapp}
                    </a>
                </div>
            </div>
        );
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-8 print:space-y-4 border-2 border-luxury-gold/50 rounded-xl p-6 md:p-8 bg-black/40">
                <FormAntispamFields onHoneypotChange={handleHoneypotChange} onLoadedAtReady={handleLoadedAtReady} />
                <div className="sticky top-0 z-10 bg-zinc-950/95 backdrop-blur-sm border-b border-white/10 px-6 py-4 -mx-6 md:-mx-8 print:hidden">
                    <div className="flex justify-between items-center text-center text-xs font-medium text-gray-400">
                        {j.steps.map((step, i) => (
                            <div key={step} className="flex flex-col items-center gap-2 flex-1">
                                <div className="flex h-7 w-7 items-center justify-center rounded-full border border-luxury-gold text-luxury-gold font-bold bg-black">{i + 1}</div>
                                <span className="hidden md:block">{step}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="print:block hidden mb-8 text-center space-y-4">
                    <div className="flex justify-center mb-4">
                        <div className="relative w-48 h-24">
                            <Image src="/form-logo.jpg" alt="Punta Cana Investments" fill style={{ objectFit: "contain" }} priority />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold uppercase border-b-2 border-black pb-2 mb-4">{j.printHeader}</h2>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-luxury-gold/25 bg-luxury-gold/5 px-4 py-2.5 text-xs text-gray-300 print:hidden">
                    <Info className="h-4 w-4 shrink-0 text-luxury-gold" />
                    <span>{c.requiredFieldsHint}</span>
                </div>

                <FormSection icon={<Building size={20} />} title={j.secGeneral}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                        <FormField
                            control={form.control}
                            name="customerCode"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="flex items-center gap-1.5">
                                        {j.customerCode}
                                        <span className="inline-flex items-center gap-1 rounded bg-luxury-gold/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-luxury-gold">
                                            <Sparkles className="h-3 w-3" /> Auto
                                        </span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            value={c.customerCodeAutoPlaceholder}
                                            readOnly
                                            tabIndex={-1}
                                            data-auto-customer-code="true"
                                            className="cursor-not-allowed bg-zinc-900/70 border-luxury-gold/30 text-luxury-gold/90 font-mono text-xs"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField control={form.control} name="date" render={({ field }) => (<FormItem><FormLabel>{j.date}</FormLabel><FormControl><DatePicker field={field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="companyName" render={({ field }) => (<FormItem><FormLabel>{j.companyName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="commercialName" render={({ field }) => (<FormItem><FormLabel>{j.commercialName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="incorporationDate" render={({ field }) => (<FormItem><FormLabel>{j.incorporationDate}</FormLabel><FormControl><DatePicker field={field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="constitutionCountry" render={({ field }) => (<FormItem><FormLabel>{j.constitutionCountry}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="city" render={({ field }) => (<FormItem><FormLabel>{j.city}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="rnc" render={({ field }) => (<FormItem><FormLabel>{j.rnc}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    </div>
                </FormSection>

                <Separator className="bg-white/10" />

                {/* Dynamic Shareholders / Ultimate Beneficial Owners Capture */}
                <FormSection icon={<Users size={20} />} title={j.secShareholders}>
                    <p className="text-xs text-gray-400">{j.shareholdersHint}</p>
                    <div className="space-y-4" data-kyc-socios-section="true">
                        {socioFields.map((field, index) => (
                            <div
                                key={field.id}
                                data-kyc-socio-row={index}
                                className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end p-4 border border-white/15 rounded-md relative bg-white/5"
                            >
                                <FormField control={form.control} name={`socios.${index}.nombre`} render={({ field }) => (<FormItem className="md:col-span-2"><FormLabel>{j.shareholderName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name={`socios.${index}.identificacion`} render={({ field }) => (<FormItem><FormLabel>{j.shareholderId}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name={`socios.${index}.nacionalidad`} render={({ field }) => (<FormItem><FormLabel>{j.shareholderNationality}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name={`socios.${index}.porcentaje`} render={({ field }) => (<FormItem><FormLabel>{j.shareholderPct}</FormLabel><FormControl><Input placeholder="50%" {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name={`socios.${index}.cargo`} render={({ field }) => (<FormItem className="md:col-span-5"><FormLabel>{j.shareholderRole}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                {socioFields.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="absolute -top-3 -right-3 h-6 w-6 rounded-full bg-red-900/40 text-red-500 hover:bg-red-900/60"
                                        onClick={() => removeSocio(index)}
                                    >
                                        <X size={14} />
                                    </Button>
                                )}
                            </div>
                        ))}
                        <Button
                            type="button"
                            variant="link"
                            size="sm"
                            data-kyc-add-socio="true"
                            className="text-luxury-gold hover:text-white"
                            onClick={() => appendSocio({ nombre: "", identificacion: "", nacionalidad: "", porcentaje: "", cargo: "" })}
                        >
                            <PlusCircle className="mr-2" size={16} />
                            {j.addShareholder}
                        </Button>
                    </div>
                </FormSection>

                <Separator className="bg-white/10" />

                <FormSection icon={<UserCheck size={20} />} title={j.secLegalRep}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                        <FormField control={form.control} name="legalRepFirstName" render={({ field }) => (<FormItem><FormLabel>{j.repFirstName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="legalRepLastName" render={({ field }) => (<FormItem><FormLabel>{j.repLastName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="legalRepId" render={({ field }) => (<FormItem><FormLabel>{j.repId}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField
                            control={form.control}
                            name="legalRepBirthDate"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{j.repBirthDate}</FormLabel>
                                    <FormControl><DatePicker field={field} minAgeYears={18} allowEmpty /></FormControl>
                                    <p className="text-[11px] text-gray-400">{c.birthDateAdultHint}</p>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField control={form.control} name="legalRepAddress" render={({ field }) => (<FormItem className="md:col-span-2"><FormLabel>{j.repAddress}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="legalRepPhone" render={({ field }) => (<FormItem><FormLabel>{j.repPhone}</FormLabel><FormControl><Input type="tel" {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="legalRepEmail" render={({ field }) => (<FormItem><FormLabel>{j.repEmail}</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>)} />

                        <FormField
                            control={form.control}
                            name="legalRepProfession"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{j.repProfession}</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl><SelectTrigger><SelectValue placeholder={c.selectProfession} /></SelectTrigger></FormControl>
                                        <SelectContent>{opts.professions.map((p) => (<SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>))}</SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {legalRepProfession === "otro" && (
                            <FormField control={form.control} name="legalRepProfessionOther" render={({ field }) => (<FormItem><FormLabel>{j.repProfessionOther}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        )}

                        <FormField
                            control={form.control}
                            name="legalRepPosition"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{j.repPosition}</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl><SelectTrigger><SelectValue placeholder={c.selectPosition} /></SelectTrigger></FormControl>
                                        <SelectContent>{opts.positions.map((pos) => (<SelectItem key={pos.value} value={pos.value}>{pos.label}</SelectItem>))}</SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {legalRepPosition === "otro" && (
                            <FormField control={form.control} name="legalRepPositionOther" render={({ field }) => (<FormItem><FormLabel>{j.repPositionOther}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        )}

                        <FormField
                            control={form.control}
                            name="legalRepDesignation"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{j.repDesignation}</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl><SelectTrigger><SelectValue placeholder={c.selectDesignation} /></SelectTrigger></FormControl>
                                        <SelectContent>{opts.designations.map((des) => (<SelectItem key={des.value} value={des.value}>{des.label}</SelectItem>))}</SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </FormSection>

                <Separator className="bg-white/10" />

                <FormSection icon={<Banknote size={20} />} title={j.secEconomic}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                        <FormField control={form.control} name="averageIncome" render={({ field }) => (<FormItem><FormLabel>{j.averageIncome}</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder={c.selectRange} /></SelectTrigger></FormControl><SelectContent>{opts.monthlyIncomeJuridica.map((r) => (<SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="annualIncome" render={({ field }) => (<FormItem><FormLabel>{j.annualIncome}</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="incomeUSD" render={({ field }) => (<FormItem><FormLabel>{j.incomeUSD}</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="fundsOrigin" render={({ field }) => (<FormItem className="md:col-span-2"><FormLabel>{j.fundsOrigin}</FormLabel><FormControl><Input placeholder={j.fundsOriginPlaceholder} {...field} /></FormControl><FormMessage /></FormItem>)} />
                    </div>
                </FormSection>

                <Separator className="bg-white/10" />

                <FormSection icon={<Landmark size={20} />} title={j.secPep}>
                    <div className="space-y-4">
                        <FormField control={form.control} name="isPEP" render={({ field }) => (<FormItem><FormLabel>{j.isPepQuestion}</FormLabel><FormControl><RadioGroup onValueChange={field.onChange} value={field.value} className="flex items-center gap-4 pt-2"><div className="flex items-center space-x-2"><RadioGroupItem value="si" /><FormLabel className="font-normal text-white">{c.yes}</FormLabel></div><div className="flex items-center space-x-2"><RadioGroupItem value="no" /><FormLabel className="font-normal text-white">{c.no}</FormLabel></div></RadioGroup></FormControl><FormMessage /></FormItem>)} />
                        {isPEP === "si" && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 pt-4 border-t border-dashed border-white/20 mt-4 animate-in fade-in slide-in-from-top-4">
                                <FormField control={form.control} name="pepPosition" render={({ field }) => (<FormItem><FormLabel>{j.pepPosition}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="pepInstitution" render={({ field }) => (<FormItem><FormLabel>{j.pepInstitution}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="pepCountry" render={({ field }) => (<FormItem><FormLabel>{j.pepCountry}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            </div>
                        )}
                    </div>
                </FormSection>

                <Separator className="bg-white/10" />

                <div className="print:hidden">
                    <FormSection icon={<FileText size={20} />} title={j.secDocuments}>
                        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                            <Info className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                            <span>{c.docsLimitNote}</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FileUpload name="commercialRegistryFile" label={j.docRegistry} description={c.fileDesc} />
                            <FileUpload name="legalRepIdFile" label={j.docRepId} description={c.fileDesc} />
                            <FileUpload name="shareholderAssemblyFile" label={j.docAssembly} description={c.fileDesc} />
                            <FileUpload name="authorizedSignaturesFile" label={j.docSignatures} description={c.fileDesc} />
                            <FileUpload name="shareholderListFile" label={j.docShareholders} description={c.fileDesc} />
                            <FileUpload name="financialStatementsFile" label={j.docFinancials} description={c.fileDesc} />
                        </div>
                    </FormSection>
                </div>

                <Separator className="print:hidden bg-white/10" />

                <FormSection icon={<CheckCircle size={20} />} title={j.secDeclarations}>
                    <div className="space-y-4">
                        <FormField control={form.control} name="declaration" render={({ field }) => (<FormItem className="flex flex-row items-start space-x-3 space-y-0"><FormControl><Checkbox checked={!!field.value} onCheckedChange={field.onChange} /></FormControl><div className="space-y-1 leading-none"><FormLabel className="font-normal text-white">{j.decl1}</FormLabel></div><FormMessage /></FormItem>)} />
                        <FormField
                            control={form.control}
                            name="declaration2"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl><Checkbox checked={!!field.value} onCheckedChange={field.onChange} /></FormControl>
                                    <div className="space-y-1 leading-none">
                                        <FormLabel className="font-normal text-white leading-relaxed">
                                            <span className="font-bold text-luxury-gold block mb-2">{j.declLicitTitle}</span>
                                            {j.declLicitP1}
                                            <br /><br />
                                            {j.declLicitP2}
                                        </FormLabel>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField control={form.control} name="authorization" render={({ field }) => (<FormItem className="flex flex-row items-start space-x-3 space-y-0"><FormControl><Checkbox checked={!!field.value} onCheckedChange={field.onChange} /></FormControl><div className="space-y-1 leading-none"><FormLabel className="font-normal text-white">{j.declAuth}</FormLabel></div><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="declaration4" render={({ field }) => (<FormItem className="flex flex-row items-start space-x-3 space-y-0"><FormControl><Checkbox checked={!!field.value} onCheckedChange={field.onChange} /></FormControl><div className="space-y-1 leading-none"><FormLabel className="font-normal text-white">{j.decl4}</FormLabel></div><FormMessage /></FormItem>)} />
                    </div>
                </FormSection>

                <Separator className="bg-white/10" />

                <FormSection icon={<Pencil size={20} />} title={c.signatureTitle}>
                    <div className="space-y-4 scroll-mt-28 transition-all" data-field-name="signature">
                        <FormLabel className="text-white block mb-2 font-medium underline">{c.signatureRequired}</FormLabel>
                        <SignaturePad />
                    </div>
                </FormSection>

                {validationItems.length > 0 && (
                    <div
                        role="alert"
                        data-kyc-validation-summary="juridica"
                        className="mt-6 rounded-lg border border-red-500/50 bg-red-950/60 p-4 text-sm text-red-100 space-y-3 print:hidden"
                    >
                        <div className="flex items-start gap-2.5">
                            <AlertCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" />
                            <p className="font-semibold">{c.missingFieldsBannerTitle}</p>
                        </div>
                        <ul className="space-y-1.5 pl-7 text-xs">
                            {validationItems.map((item) => (
                                <li key={`${item.field}-${item.message}`} className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => scrollToAndHighlightField(item.field)}
                                        className="font-semibold text-luxury-gold underline hover:text-white text-left cursor-pointer"
                                    >
                                        {item.label}
                                    </button>
                                    <span className="text-red-200">— {item.message}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {submitError && (
                    <div
                        role="alert"
                        data-kyc-submit-error="juridica"
                        className="mt-6 flex items-start gap-3 rounded-lg border border-red-500/50 bg-red-950/60 p-4 text-sm text-red-200"
                    >
                        <AlertCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" />
                        <div>
                            <p className="font-semibold text-red-100">{c.toastValErrorTitle}</p>
                            <p className="mt-1">{submitError}</p>
                        </div>
                    </div>
                )}

                <div className="flex flex-col-reverse gap-4 pt-8 sm:flex-row sm:justify-end print:hidden">
                    <Button type="button" variant="outline" onClick={handleSaveDraft} disabled={isSubmitting} className="bg-black/60 border-white/25 text-white hover:bg-white/10">{c.saveDraft}</Button>
                    <Button type="button" variant="outline" onClick={handleDownload} disabled={isSubmitting} className="bg-black/60 border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-black">{c.preview}</Button>
                    <Button type="button" variant="outline" onClick={handleDownload} disabled={isSubmitting} className="bg-black/60 text-green-400 border-green-500/60 hover:bg-green-500/15">{c.printPdf}</Button>
                    <Button type="submit" disabled={isSubmitting} data-kyc-submit="juridica" className="bg-luxury-gold text-black hover:bg-white font-bold">
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {c.submit}
                    </Button>
                </div>
            </form>
        </Form>
    );
}
