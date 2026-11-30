"use client";

import React, { useEffect, useState } from "react";
import {
  FaBuilding,
  FaCamera,
  FaCheckCircle,
  FaFileSignature,
  FaLock,
  FaShieldAlt,
  FaSlidersH,
  FaSpinner,
  FaTrash,
  FaUserShield,
} from "react-icons/fa";
import SignaturePad from "./SignaturePad";
import { compressImageFile, isHeicFile } from "@/lib/clientImageCompress";
import { stageDocumentDirect } from "@/lib/directStagedUpload";

interface PropertyOnboardingFormProps {
  token: string;
  lang: string;
  intake: any;
  schema: any;
}

export default function PropertyOnboardingForm({
  token,
  lang,
  intake,
  schema,
}: PropertyOnboardingFormProps) {
  const isEn = lang === "en";
  const isFr = lang === "fr";
  const t = (es: string, en: string, fr: string) => (isEn ? en : isFr ? fr : es);
  const pickLabel = (item: any) =>
    isEn ? item.label_en || item.label_es : isFr ? item.label_fr || item.label_es : item.label_es;

  const locations = schema?.locations || [];
  const propertyTypes = schema?.property_types || [];
  const commercialStages = schema?.commercial_stages || [];
  const amenitiesByType: Record<string, string[]> = schema?.amenities_by_type || {};

  const [step, setStep] = useState(1);

  // Step 1 & 2 — Full Typology-Aware Property Details
  const [title, setTitle] = useState("");
  const [operationType, setOperationType] = useState(intake.operation_type || "sale");
  const [propertyType, setPropertyType] = useState(intake.property_type || "villa");
  const [commercialStage, setCommercialStage] = useState("ready");
  const [completionPercent, setCompletionPercent] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [locationKey, setLocationKey] = useState(intake.location_key || "capcana");
  const [locationCustom, setLocationCustom] = useState(intake.location_custom || "");
  const [projectName, setProjectName] = useState("");
  const [exactAddress, setExactAddress] = useState("");
  const [currency, setCurrency] = useState(intake.currency || "USD");
  const [price, setPrice] = useState(intake.estimated_price || "");
  const [rentalPriceNight, setRentalPriceNight] = useState("");
  const [rentalPriceWeek, setRentalPriceWeek] = useState("");
  const [rentalPriceMonth, setRentalPriceMonth] = useState("");

  // Dynamic typology specs
  const [bedrooms, setBedrooms] = useState(intake.bedrooms != null ? String(intake.bedrooms) : "");
  const [bathroomsExact, setBathroomsExact] = useState(intake.bathrooms_text || "");
  const [areaSqm, setAreaSqm] = useState(intake.area_sqm || "");
  const [lotSize, setLotSize] = useState(intake.lot_size_sqm || "");
  const [floorLevel, setFloorLevel] = useState("");
  const [parkingSpaces, setParkingSpaces] = useState("");
  const [hoaMonthly, setHoaMonthly] = useState("");
  const [furnished, setFurnished] = useState("");
  const [confotur, setConfotur] = useState(false);
  const [privatePool, setPrivatePool] = useState(false);
  const [beachfront, setBeachfront] = useState(false);
  const [titledDeslindado, setTitledDeslindado] = useState(false);
  const [zoning, setZoning] = useState("");
  const [frontageMeters, setFrontageMeters] = useState("");
  const [roomsCount, setRoomsCount] = useState("");
  const [roiEstimate, setRoiEstimate] = useState("");
  const [operatorBrand, setOperatorBrand] = useState("");
  const [projectedNightlyRate, setProjectedNightlyRate] = useState("");
  // Full Hotel / Resort Specs
  const [hotelCategoryStars, setHotelCategoryStars] = useState("");
  const [hotelOperatingStatus, setHotelOperatingStatus] = useState("");
  const [hotelMealPlan, setHotelMealPlan] = useState("");
  const [hotelBrandContract, setHotelBrandContract] = useState("");
  const [hotelSuitesCount, setHotelSuitesCount] = useState("");
  const [hotelBuildingsCount, setHotelBuildingsCount] = useState("");
  const [hotelExpansionKeys, setHotelExpansionKeys] = useState("");
  const [hotelRestaurantsCount, setHotelRestaurantsCount] = useState("");
  const [hotelBarsCount, setHotelBarsCount] = useState("");
  const [hotelPoolsCount, setHotelPoolsCount] = useState("");
  const [hotelAdrUsd, setHotelAdrUsd] = useState("");
  const [hotelRevparUsd, setHotelRevparUsd] = useState("");
  const [hotelOccupancyPct, setHotelOccupancyPct] = useState("");
  const [hotelAnnualRevenueUsd, setHotelAnnualRevenueUsd] = useState("");
  const [hotelEbitdaUsd, setHotelEbitdaUsd] = useState("");
  const [hotelStaffCount, setHotelStaffCount] = useState("");
  const [hotelMiturLicense, setHotelMiturLicense] = useState(false);
  const [hotelCasinoLicense, setHotelCasinoLicense] = useState(false);
  const [hotelEnvPermits, setHotelEnvPermits] = useState(false);
  const [hotelExtraDetails, setHotelExtraDetails] = useState("");
  const [paymentReserve, setPaymentReserve] = useState("");
  const [paymentContract, setPaymentContract] = useState("");
  const [paymentConstruction, setPaymentConstruction] = useState("");
  const [paymentDelivery, setPaymentDelivery] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [description, setDescription] = useState(intake.short_description || "");
  const [videoUrl, setVideoUrl] = useState("");
  const [virtualTourUrl, setVirtualTourUrl] = useState("");
  const [extraPhotos, setExtraPhotos] = useState<{ file: File; previewUrl: string; category: string }[]>([]);

  // Step 3 — Owner KYC (Ley 155-17)
  const [kycPersonType, setKycPersonType] = useState<"fisica" | "juridica">("fisica");
  const [kycFullName, setKycFullName] = useState(intake.owner_name || "");
  const [kycIdNumber, setKycIdNumber] = useState("");
  const [kycNationality, setKycNationality] = useState(t("República Dominicana", "Dominican Republic", "République Dominicaine"));
  const [kycAddress, setKycAddress] = useState("");
  const [kycOccupation, setKycOccupation] = useState("");
  const [kycCompanyName, setKycCompanyName] = useState("");
  const [kycRnc, setKycRnc] = useState("");
  const [kycRepLegal, setKycRepLegal] = useState(intake.owner_name || "");
  const [kycShareholders, setKycShareholders] = useState("");
  const [kycIsPep, setKycIsPep] = useState(false);
  const [kycOwnershipOrigin, setKycOwnershipOrigin] = useState("");
  const [kycTruthDeclaration, setKycTruthDeclaration] = useState(false);

  // Step 4 — Encrypted Legal Documents + Commercialization Authorization + Handwritten Signature
  const [docTitulo, setDocTitulo] = useState<File | null>(null);
  const [docIdentidad, setDocIdentidad] = useState<File | null>(null);
  const [docActaAsamblea, setDocActaAsamblea] = useState<File | null>(null);
  const [docRegistroMercantil, setDocRegistroMercantil] = useState<File | null>(null);
  const [docEstadoJuridico, setDocEstadoJuridico] = useState<File | null>(null);
  const [docAutorizacionFirmada, setDocAutorizacionFirmada] = useState<File | null>(null);

  const [mandateType, setMandateType] = useState<"non_exclusive" | "exclusive">("non_exclusive");
  const [commissionPercent, setCommissionPercent] = useState("5");
  const [durationMonths, setDurationMonths] = useState("6");
  const [signerName, setSignerName] = useState(intake.owner_name || "");
  const [signerIdNumber, setSignerIdNumber] = useState("");
  const [signatureDataUrl, setSignatureDataUrl] = useState("");
  const [authAccepted, setAuthAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedResult, setSubmittedResult] = useState<any>(null);

  const typeMeta = propertyTypes.find((tp: any) => tp.key === propertyType) || { category: "residential" };
  const isLand = propertyType === "land";
  const isCommercial = propertyType === "commercial";
  const isResort = propertyType === "resorts";
  const isHospitality = propertyType === "condohotel" || propertyType === "resorts";
  const isResidential = !isLand && !isCommercial && !isResort;
  const isPreConstruction = ["off_plan", "pre_launch", "pre_construction", "under_construction"].includes(commercialStage);
  const activeAmenities = amenitiesByType[propertyType] || amenitiesByType.villa || [];

  // Dynamic commission range rule:
  // - Resort / Hotel priced > US$100,000,000 => owner chooses between 2% and 5%
  // - Any other property => owner chooses between 5% and 10%
  const numericPrice = Number(String(price || "").replace(/[^\d.]/g, "")) || 0;
  const isMegaResort = isResort && numericPrice > 100_000_000;
  const commissionOptions = isMegaResort
    ? ["2", "2.5", "3", "3.5", "4", "4.5", "5"]
    : ["5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10"];
  const commissionTierLabel = isMegaResort
    ? t(
        "Resort / Hotel superior a US$100,000,000 · Rango elegible: 2% hasta 5%",
        "Resort / Hotel above US$100,000,000 · Eligible range: 2% to 5%",
        "Resort / Hôtel > 100 000 000 US$ · Fourchette éligible : 2% à 5%"
      )
    : t(
        "Escala estándar de corretaje · Rango elegible: 5% hasta 10%",
        "Standard brokerage scale · Eligible range: 5% to 10%",
        "Barème standard · Fourchette éligible : 5% à 10%"
      );

  useEffect(() => {
    const val = Number(commissionPercent);
    if (isMegaResort) {
      if (isNaN(val) || val < 2 || val > 5) setCommissionPercent("3");
    } else {
      if (isNaN(val) || val < 5 || val > 10) setCommissionPercent("5");
    }
  }, [isMegaResort, commissionPercent]);

  const toggleAmenity = (am: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(am) ? prev.filter((x) => x !== am) : [...prev, am]
    );
  };

  const extraPhotoCategories = isLand
    ? isEn
      ? ["Aerial / Drone View", "Front / Access / Beachfront", "Surroundings / Boundaries", "Topography / Map", "Other View"]
      : isFr
      ? ["Vue Aérienne / Drone", "Façade / Accès / Plage", "Environnement / Limites", "Topographie / Plan", "Autre Vue"]
      : ["Vista Aérea / Dron", "Frente / Acceso / Playa", "Entorno y Linderos", "Topografía / Plano", "Otra Vista"]
    : isHospitality
    ? isEn
      ? ["Exterior / Resort Facade", "Interior (Lobby / Reception)", "Interior (Rooms / Suites)", "Restaurants / Bars", "Pools / Beach / Spa", "Aerial / Drone View", "Other View"]
      : isFr
      ? ["Extérieur / Façade Resort", "Intérieur (Lobby / Réception)", "Intérieur (Chambres / Suites)", "Restaurants / Bars", "Piscines / Plage / Spa", "Vue Aérienne / Drone", "Autre Vue"]
      : ["Exterior / Fachada Resort", "Interior (Lobby / Recepción)", "Interior (Habitaciones / Suites)", "Restaurantes / Bares", "Piscinas / Playa / Spa", "Vista Aérea / Dron", "Otra Vista"]
    : isEn
    ? ["Exterior / Facade", "Interior (Living / Dining)", "Interior (Bedrooms / Baths)", "Interior (Kitchen)", "Exterior (Pool / Terrace / Amenities)", "Aerial / Surroundings", "Other View"]
    : isFr
    ? ["Extérieur / Façade", "Intérieur (Salon / Séjour)", "Intérieur (Chambres / SDB)", "Intérieur (Cuisine)", "Extérieur (Piscine / Terrasse)", "Vue Aérienne", "Autre Vue"]
    : ["Exterior / Fachada", "Interior (Sala / Comedor)", "Interior (Habitaciones / Baños)", "Interior (Cocina)", "Exterior (Piscina / Terraza / Amenidades)", "Vista Aérea / Entorno", "Otra Vista"];

  const handleExtraPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    const rem = 16 - extraPhotos.length;
    if (rem <= 0 || files.length === 0) return;
    const baseIdx = extraPhotos.length;
    const optimized = await Promise.all(
      files.slice(0, rem).map((file) =>
        compressImageFile(file, {
          maxDimension: 1500,
          quality: 0.76,
          maxTargetBytes: 220 * 1024,
        })
      )
    );
    setExtraPhotos((prev) => [
      ...prev,
      ...optimized.map((file, i) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        category: extraPhotoCategories[(baseIdx + i) % extraPhotoCategories.length],
      })),
    ]);
  };

  const handleStage2DocFile = async (
    file: File | null,
    setter: React.Dispatch<React.SetStateAction<File | null>>
  ) => {
    if (!file) {
      setter(null);
      return;
    }
    const optimized = file.type.toLowerCase().startsWith("image/")
      ? await compressImageFile(file, {
          maxDimension: 1600,
          quality: 0.84,
          maxTargetBytes: 450 * 1024,
        })
      : file;
    setter(optimized);
  };

  const updateExtraPhotoCategory = (idx: number, category: string) => {
    setExtraPhotos((prev) => prev.map((p, i) => (i === idx ? { ...p, category } : p)));
  };

  const removeExtraPhoto = (idx: number) => {
    setExtraPhotos((prev) => {
      const next = [...prev];
      const [removed] = next.splice(idx, 1);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return next;
    });
  };

  const handleSubmitAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!kycTruthDeclaration) {
      setErrorMsg(
        t(
          "Debes confirmar la declaración jurada de titularidad y veracidad (Paso 3).",
          "Please confirm the sworn declaration of ownership and accuracy (Step 3).",
          "Veuillez confirmer la déclaration sur l'honneur de propriété et d'exactitude (Étape 3)."
        )
      );
      setStep(3);
      return;
    }
    if (!authAccepted || !signerName.trim()) {
      setErrorMsg(
        t(
          "Debes completar tu nombre y aceptar la Autorización de Comercialización.",
          "Please enter your full name and accept the Commercialization Authorization.",
          "Veuillez indiquer votre nom complet et accepter l'Autorisation de Commercialisation."
        )
      );
      return;
    }

    setSubmitting(true);
    try {
      const propertyDetailsPayload = {
        title: title.trim(),
        operation_type: operationType,
        listing_type: operationType === "rent" ? "rent" : "sale",
        property_type: propertyType,
        commercial_stage: commercialStage,
        completion_percent: completionPercent,
        delivery_date: deliveryDate,
        location_key: locationKey,
        location_custom: locationCustom.trim(),
        project_name: projectName.trim(),
        exact_address: exactAddress.trim(),
        currency,
        price,
        rental_price_night: rentalPriceNight,
        rental_price_week: rentalPriceWeek,
        rental_price_month: rentalPriceMonth,
        bedrooms,
        bathrooms_exact: bathroomsExact,
        area_sqm: areaSqm,
        lot_size: lotSize,
        floor_level: floorLevel,
        parking_spaces: parkingSpaces,
        hoa_monthly: hoaMonthly,
        furnished,
        confotur,
        private_pool: privatePool,
        beachfront,
        titled_deslindado: titledDeslindado,
        zoning,
        frontage_meters: frontageMeters,
        rooms_count: roomsCount,
        roi_estimate: roiEstimate,
        operator_brand: operatorBrand,
        projected_nightly_rate: projectedNightlyRate,
        hotel_category_stars: hotelCategoryStars,
        hotel_operating_status: hotelOperatingStatus,
        hotel_meal_plan: hotelMealPlan,
        hotel_brand_contract: hotelBrandContract,
        hotel_suites_count: hotelSuitesCount,
        hotel_buildings_count: hotelBuildingsCount,
        hotel_expansion_keys: hotelExpansionKeys,
        hotel_restaurants_count: hotelRestaurantsCount,
        hotel_bars_count: hotelBarsCount,
        hotel_pools_count: hotelPoolsCount,
        hotel_adr_usd: hotelAdrUsd,
        hotel_revpar_usd: hotelRevparUsd,
        hotel_occupancy_pct: hotelOccupancyPct,
        hotel_annual_revenue_usd: hotelAnnualRevenueUsd,
        hotel_ebitda_usd: hotelEbitdaUsd,
        hotel_staff_count: hotelStaffCount,
        hotel_mitur_license: hotelMiturLicense,
        hotel_casino_license: hotelCasinoLicense,
        hotel_env_permits: hotelEnvPermits,
        hotel_extra_details: hotelExtraDetails.trim(),
        payment_reserve: paymentReserve,
        payment_contract: paymentContract,
        payment_construction: paymentConstruction,
        payment_delivery: paymentDelivery,
        amenities: selectedAmenities,
        description: description.trim(),
        video_url: videoUrl.trim(),
        virtual_tour_url: virtualTourUrl.trim(),
      };

      const kycPayload = {
        person_type: kycPersonType,
        full_name: kycPersonType === "juridica" ? kycCompanyName.trim() : kycFullName.trim(),
        id_number: kycPersonType === "juridica" ? kycRnc.trim() : kycIdNumber.trim(),
        nationality: kycNationality.trim(),
        address: kycAddress.trim(),
        occupation: kycOccupation.trim(),
        company_name: kycCompanyName.trim(),
        rnc: kycRnc.trim(),
        legal_representative: kycRepLegal.trim(),
        shareholders: kycShareholders.trim(),
        es_pep: kycIsPep,
        ownership_origin: kycOwnershipOrigin.trim(),
        truth_declaration: kycTruthDeclaration,
      };

      const authPayload = {
        mandate_type: mandateType,
        commission_percent: commissionPercent,
        duration_months: durationMonths,
        signer_name: signerName.trim(),
        signer_id_number: signerIdNumber.trim() || (kycPersonType === "juridica" ? kycRnc.trim() : kycIdNumber.trim()),
        signature_data_url: signatureDataUrl,
        accepted: authAccepted,
      };

      const fd = new FormData();
      fd.append("lang", lang);
      fd.append("kyc_person_type", kycPersonType);
      fd.append("property_details", JSON.stringify(propertyDetailsPayload));
      fd.append("kyc_data", JSON.stringify(kycPayload));
      fd.append("authorization_data", JSON.stringify(authPayload));
      extraPhotos.forEach((p) => fd.append("extra_photos", p.file));
      fd.append("extra_photo_categories", JSON.stringify(extraPhotos.map((p) => p.category)));

      // Auto-stage heavy legal PDFs (> 1.2 MB), iPhone HEICs, or combined payloads > 2.8 MB
      // directly to Railway so Captación Stage 2 never hits Vercel's 4.5 MB cap.
      const stage2Docs: Array<{ field: string; file: File | null }> = [
        { field: "doc_titulo_propiedad", file: docTitulo },
        { field: "doc_identidad_propietario", file: docIdentidad },
        { field: "doc_acta_asamblea", file: docActaAsamblea },
        { field: "doc_registro_mercantil", file: docRegistroMercantil },
        { field: "doc_estado_juridico_ipi", file: docEstadoJuridico },
        { field: "doc_autorizacion_firmada", file: docAutorizacionFirmada },
      ];
      const stagedFilesMap: Record<string, string> = {};
      const extraPhotosBytes = extraPhotos.reduce((acc, p) => acc + p.file.size, 0);
      let runningBytes = extraPhotosBytes;

      for (const item of stage2Docs) {
        if (!item.file) continue;
        const shouldStage =
          isHeicFile(item.file) ||
          item.file.size > 1.2 * 1024 * 1024 ||
          runningBytes + item.file.size > 2.8 * 1024 * 1024;
        if (shouldStage) {
          const staged = await stageDocumentDirect(item.file, item.field, { allowOfficeDocs: true });
          if (staged) {
            stagedFilesMap[item.field] = staged.staged_id;
            continue;
          }
        }
        runningBytes += item.file.size;
        fd.append(item.field, item.file);
      }
      if (Object.keys(stagedFilesMap).length > 0) {
        fd.append("staged_files", JSON.stringify(stagedFilesMap));
      }

      const res = await fetch(`/api/property-intake/onboarding/${encodeURIComponent(token)}`, {
        method: "POST",
        body: fd,
      });
      if (res.status === 413) {
        throw new Error(
          t(
            "El peso total de los archivos adjuntos excede el límite permitido. Por favor adjunta PDFs más ligeros o menos fotos extra.",
            "Combined attachment size exceeds the server limit. Please attach lighter PDFs or fewer extra photos.",
            "La taille totale des pièces jointes dépasse la limite autorisée. Veuillez joindre des PDF plus légers ou moins de photos."
          )
        );
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Error HTTP ${res.status}`);
      }
      setSubmittedResult(data);
    } catch (err: any) {
      setErrorMsg(err?.message || t("No se pudo guardar el expediente.", "Could not save your dossier.", "Impossible d'enregistrer le dossier."));
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedResult) {
    return (
      <div
        data-stage2-onboarding-success="true"
        className="bg-[#0e0e0e] border border-emerald-500/40 p-8 sm:p-12 text-center space-y-5 shadow-2xl"
      >
        <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400 flex items-center justify-center mx-auto text-emerald-400">
          <FaCheckCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-serif text-white">
          {t(
            "¡Expediente Completo, KYC y Autorización Registrados!",
            "Complete Dossier, KYC & Signed Authorization Registered!",
            "Dossier Complet, KYC & Autorisation Signée Enregistrés !"
          )}
        </h2>
        <div className="inline-flex flex-wrap justify-center gap-2">
          <span className="px-4 py-1.5 rounded-full bg-[#E5D08F]/15 border border-[#E5D08F]/50 text-[#E5D08F] font-mono text-sm font-bold">
            {intake.intake_code}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs inline-flex items-center gap-1.5">
            <FaLock className="w-3 h-3" /> {submittedResult.encrypted_documents_count ?? 1}{" "}
            {t("documento(s) cifrado(s) AES-256-GCM", "AES-256-GCM encrypted file(s)", "fichier(s) chiffré(s) AES-256-GCM")}
          </span>
        </div>
        <p className="text-gray-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          {t(
            "Todos los datos técnicos de tu propiedad, tu debida diligencia (Ley 155-17) y el PDF oficial de Autorización de Comercialización con tu firma fueron guardados en nuestra bóveda privada cifrada. Nuestro equipo legal y comercial revisará tu expediente para preparar el borrador oficial en el catálogo de Punta Cana Investments.",
            "All technical specifications, your KYC due diligence (Law 155-17), and the official signed Commercialization Authorization PDF have been stored in our encrypted vault. Our legal and acquisitions team will review your file to prepare your official catalog listing.",
            "Toutes les caractéristiques techniques, votre dossier KYC (Loi 155-17) et le PDF officiel d'Autorisation de Commercialisation signé ont été sauvegardés dans notre coffre-fort chiffré. Notre équipe juridique et commerciale préparera votre annonce officielle."
          )}
        </p>
      </div>
    );
  }

  const stepTabs = [
    { id: 1, label: t("1. Tipo y Ubicación", "1. Type & Location", "1. Type & Lieu"), icon: FaBuilding },
    { id: 2, label: t("2. Ficha por Tipología", "2. Property Specs", "2. Fiche Technique"), icon: FaSlidersH },
    { id: 3, label: t("3. KYC Propietario", "3. Owner KYC", "3. KYC Propriétaire"), icon: FaUserShield },
    { id: 4, label: t("4. Documentos y Firma", "4. Docs & Signature", "4. Docs & Signature"), icon: FaFileSignature },
  ];

  return (
    <form onSubmit={handleSubmitAll} data-stage2-onboarding-form="true" className="space-y-6">
      {/* Stepper */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {stepTabs.map((st) => {
          const Icon = st.icon;
          const active = step === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setStep(st.id)}
              data-stage2-step-tab={st.id}
              className={`p-3 border text-left text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer ${
                active
                  ? "bg-[#E5D08F] text-black border-[#E5D08F]"
                  : "bg-[#111] text-gray-300 border-white/15 hover:border-[#E5D08F]/50"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{st.label}</span>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-950/60 border border-red-500/50 text-red-200 text-sm">
          {errorMsg}
        </div>
      )}

      <div className="bg-[#0e0e0e] border border-white/10 p-6 sm:p-8 space-y-6">
        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#E5D08F]">
              {t(
                "Paso 1 · Operación, Tipología, Etapa y Ubicación",
                "Step 1 · Operation, Property Type, Stage & Destination",
                "Étape 1 · Opération, Typologie, Stade & Destination"
              )}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase text-gray-400 mb-1.5">
                  {t("Título / Nombre de la Propiedad *", "Property Title / Name *", "Titre / Nom du Bien *")}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t(
                    "Ej. Villa Contemporánea de 4 Habitaciones con Vista al Golf en Cap Cana",
                    "e.g. Contemporary 4-Bedroom Golf View Villa in Cap Cana",
                    "Ex. Villa Contemporaine 4 Chambres Vue Golf à Cap Cana"
                  )}
                  className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">
                  {t("Operación *", "Operation *", "Opération *")}
                </label>
                <select
                  value={operationType}
                  onChange={(e) => setOperationType(e.target.value)}
                  className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                >
                  <option value="sale">{t("Venta", "For Sale", "Vente")}</option>
                  <option value="rent">{t("Renta", "For Rent", "Location")}</option>
                  <option value="both">{t("Venta y Renta", "Sale & Rent", "Vente et Location")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">
                  {t("Tipología Exacta *", "Exact Property Type *", "Typologie Exacte *")}
                </label>
                <select
                  value={propertyType}
                  data-stage2-type-select="true"
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                >
                  {propertyTypes.map((tp: any) => (
                    <option key={tp.key} value={tp.key}>
                      {pickLabel(tp)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">
                  {t("Etapa Comercial *", "Commercial Stage *", "Stade Commercial *")}
                </label>
                <select
                  value={commercialStage}
                  onChange={(e) => setCommercialStage(e.target.value)}
                  className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                >
                  {commercialStages.map((s: any) => (
                    <option key={s.key} value={s.key}>
                      {pickLabel(s)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">
                  {t("Ubicación / Destino *", "Destination / Location *", "Destination / Lieu *")}
                </label>
                <select
                  value={locationKey}
                  onChange={(e) => setLocationKey(e.target.value)}
                  className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                >
                  {locations.map((loc: any) => (
                    <option key={loc.slug} value={loc.slug}>
                      {pickLabel(loc)}
                    </option>
                  ))}
                </select>
              </div>

              {locationKey === "other" && (
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase text-[#E5D08F] mb-1.5">
                    {t("Especificar Ubicación *", "Specify Exact Location *", "Préciser le Lieu Exact *")}
                  </label>
                  <input
                    type="text"
                    required
                    value={locationCustom}
                    onChange={(e) => setLocationCustom(e.target.value)}
                    placeholder={t("Ciudad / Sector / Zona", "City / Sector / Area", "Ville / Secteur / Zone")}
                    className="w-full px-4 py-3 bg-black border border-[#E5D08F]/50 text-white text-sm outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">
                  {t("Nombre del Residencial / Proyecto", "Community / Project Name", "Résidence / Projet")}
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Ej. Ciudad Las Canas, Tortuga Bay, Cocotal..."
                  className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">
                  {t("Dirección Exacta / Lote / Unidad", "Exact Address / Lot / Unit", "Adresse Exacte / Lot / Unité")}
                </label>
                <input
                  type="text"
                  value={exactAddress}
                  onChange={(e) => setExactAddress(e.target.value)}
                  placeholder={t("Calle, edificio, número de unidad o solar", "Street, building, unit or lot number", "Rue, immeuble, lot ou unité")}
                  className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">
                  {t("Precio de Venta", "Asking Sale Price", "Prix de Vente")}
                </label>
                <div className="flex gap-2">
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-24 px-2 py-3 bg-black border border-white/15 text-white text-sm"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="DOP">DOP</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="Ej. 1250000"
                    className="flex-1 px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                  />
                </div>
              </div>

              {(operationType === "rent" || operationType === "both") && (
                <>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">
                      {t("Precio Renta Mensual (USD)", "Monthly Rent (USD)", "Loyer Mensuel (USD)")}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={rentalPriceMonth}
                      onChange={(e) => setRentalPriceMonth(e.target.value)}
                      placeholder="4500"
                      className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">
                      {t("Renta por Noche (Opcional)", "Nightly Rate (Optional)", "Tarif / Nuit (Optionnel)")}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={rentalPriceNight}
                      onChange={(e) => setRentalPriceNight(e.target.value)}
                      placeholder="350"
                      className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">
                      {t("Renta por Semana (Opcional)", "Weekly Rate (Optional)", "Tarif / Semaine (Optionnel)")}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={rentalPriceWeek}
                      onChange={(e) => setRentalPriceWeek(e.target.value)}
                      placeholder="2200"
                      className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                    />
                  </div>
                </>
              )}

              {isPreConstruction && (
                <>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">
                      {t("% Avance de Obra", "Construction Progress (%)", "Avancement Travaux (%)")}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={completionPercent}
                      onChange={(e) => setCompletionPercent(e.target.value)}
                      placeholder="45"
                      className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">
                      {t("Fecha Estimada de Entrega", "Estimated Delivery Date", "Livraison Estimée")}
                    </label>
                    <input
                      type="text"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      placeholder="2027"
                      className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* STEP 2 — Dynamic Typology Specs + Hotel Specs + Amenities + Extra Photos */}
        {step === 2 && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#E5D08F]">
              {t(
                `Paso 2 · Características Completas (${pickLabel(typeMeta)}) y Galería`,
                `Step 2 · Complete Specifications (${pickLabel(typeMeta)}) & Gallery`,
                `Étape 2 · Caractéristiques Complètes (${pickLabel(typeMeta)}) & Galerie`
              )}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {isResidential && (
                <>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Habitaciones", "Bedrooms", "Chambres")}</label>
                    <input type="number" min="0" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Baños (ej. 4.5)", "Bathrooms (e.g. 4.5)", "Salles de bain (ex. 4.5)")}</label>
                    <input type="text" value={bathroomsExact} onChange={(e) => setBathroomsExact(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Parqueos", "Parking Spaces", "Parkings")}</label>
                    <input type="number" min="0" value={parkingSpaces} onChange={(e) => setParkingSpaces(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">
                  {isLand
                    ? t("Área Total Terreno (m²)", "Total Land Area (m²)", "Surface Totale Terrain (m²)")
                    : t("Área Construcción (m²)", "Construction Area (m²)", "Surface Construite (m²)")}
                </label>
                <input type="number" min="0" step="any" value={areaSqm} onChange={(e) => setAreaSqm(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
              </div>

              {!isLand && (
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">
                    {t("Área Solar / Terreno (m²)", "Lot / Land Area (m²)", "Surface Terrain (m²)")}
                  </label>
                  <input type="number" min="0" step="any" value={lotSize} onChange={(e) => setLotSize(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
              )}

              {isResidential && (
                <>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Nivel / Piso", "Floor / Levels", "Étage / Niveaux")}</label>
                    <input type="text" value={floorLevel} onChange={(e) => setFloorLevel(e.target.value)} placeholder="2 / 4" className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Mantenimiento HOA (USD/mes)", "Monthly HOA (USD)", "Charges HOA (USD/mois)")}</label>
                    <input type="number" min="0" step="any" value={hoaMonthly} onChange={(e) => setHoaMonthly(e.target.value)} placeholder="450" className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Amueblado", "Furnished", "Meublé")}</label>
                    <select value={furnished} onChange={(e) => setFurnished(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm">
                      <option value="">{t("Seleccionar...", "Select...", "Sélectionner...")}</option>
                      <option value="yes">{t("Totalmente Amueblado", "Fully Furnished", "Entièrement Meublé")}</option>
                      <option value="partial">{t("Semi-Amueblado / Línea Blanca", "Semi-Furnished / Appliances", "Semi-Meublé")}</option>
                      <option value="no">{t("Sin Amueblar", "Unfurnished", "Non Meublé")}</option>
                    </select>
                  </div>
                </>
              )}

              {isLand && (
                <>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Uso de Suelo / Zonificación", "Zoning / Land Use", "Zonage / Usage")}</label>
                    <input type="text" value={zoning} onChange={(e) => setZoning(e.target.value)} placeholder={t("Turístico / Hotelero / Residencial", "Tourism / Hotel / Residential", "Touristique / Hôtelier / Résidentiel")} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Frente de Playa / Lindero (m)", "Beach / Road Frontage (m)", "Façade Plage / Route (m)")}</label>
                    <input type="number" min="0" step="any" value={frontageMeters} onChange={(e) => setFrontageMeters(e.target.value)} placeholder="120" className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                </>
              )}

              {isCommercial && (
                <>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Unidades / Locales", "Commercial Units", "Unités Commerciales")}</label>
                    <input type="number" min="0" value={roomsCount} onChange={(e) => setRoomsCount(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("ROI Estimado Anual (%)", "Estimated Annual ROI (%)", "ROI Annuel Estimé (%)")}</label>
                    <input type="text" value={roiEstimate} onChange={(e) => setRoiEstimate(e.target.value)} placeholder="9.5%" className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                </>
              )}
            </div>

            {/* Complete Hotel / Resort / Condohotel Institutional Details */}
            {isHospitality && (
              <div
                data-stage2-hotel-specs="true"
                className="p-5 bg-[#12100a] border border-[#E5D08F]/40 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5D08F]/20 pb-3">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-[#E5D08F]">
                      {t("Ficha Hotelera / Resort Completa", "Complete Hotel / Resort Profile", "Fiche Hôtel / Resort Complète")}
                    </h4>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      {t(
                        "Detalla capacidad, clasificación, infraestructura, permisos y métricas financieras del hotel o resort.",
                        "Provide capacity, star rating, infrastructure, permits, and financial KPIs for the hotel or resort.",
                        "Renseignez la capacité, classification, infrastructures, permis et indicateurs financiers de l'hôtel."
                      )}
                    </p>
                  </div>
                  {isResort && (
                    <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 bg-[#E5D08F]/15 border border-[#E5D08F]/40 text-[#E5D08F] font-semibold">
                      {t("Evaluación Institucional Hotelera", "Institutional Hospitality Dossier", "Dossier Hôtelier Institutionnel")}
                    </span>
                  )}
                </div>

                {/* A. Classification */}
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-wider text-[#E5D08F]/90 font-semibold">
                    {t("A. Clasificación, Bandera y Operación", "A. Classification, Brand & Operations", "A. Classification, Enseigne & Exploitation")}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Categoría / Estrellas", "Star Rating / Category", "Catégorie / Étoiles")}</label>
                      <select value={hotelCategoryStars} data-hotel-stars-select="true" onChange={(e) => setHotelCategoryStars(e.target.value)} className="w-full px-3 py-2.5 bg-black border border-white/15 text-white text-xs">
                        <option value="">{t("Seleccionar...", "Select...", "Sélectionner...")}</option>
                        <option value="3_stars">{t("3 Estrellas", "3 Stars", "3 Étoiles")}</option>
                        <option value="4_stars">{t("4 Estrellas", "4 Stars", "4 Étoiles")}</option>
                        <option value="5_stars">{t("5 Estrellas", "5 Stars", "5 Étoiles")}</option>
                        <option value="5_stars_luxury">{t("5 Estrellas Gran Lujo / Ultra-Luxury", "5-Star Grand Luxury / Ultra-Luxury", "5 Étoiles Grand Luxe")}</option>
                        <option value="boutique">{t("Hotel Boutique", "Boutique Hotel", "Hôtel Boutique")}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Estado Operativo Actual", "Operating Status", "Statut Opérationnel")}</label>
                      <select value={hotelOperatingStatus} data-hotel-status-select="true" onChange={(e) => setHotelOperatingStatus(e.target.value)} className="w-full px-3 py-2.5 bg-black border border-white/15 text-white text-xs">
                        <option value="">{t("Seleccionar...", "Select...", "Sélectionner...")}</option>
                        <option value="operating">{t("En Operación Activa", "Currently Operating", "En Exploitation Active")}</option>
                        <option value="closed_ready">{t("Cerrado / Listo para Reapertura", "Closed / Ready to Reopen", "Fermé / Prêt à Rouvrir")}</option>
                        <option value="under_construction">{t("En Construcción", "Under Construction", "En Construction")}</option>
                        <option value="permitted_project">{t("Proyecto con Permisos / Terreno Hotelero", "Permitted Hotel Project / Land", "Projet Hôtelier avec Permis")}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Régimen / Plan Hotelero", "Meal Plan / Model", "Formule Hôtelière")}</label>
                      <select value={hotelMealPlan} data-hotel-plan-select="true" onChange={(e) => setHotelMealPlan(e.target.value)} className="w-full px-3 py-2.5 bg-black border border-white/15 text-white text-xs">
                        <option value="">{t("Seleccionar...", "Select...", "Sélectionner...")}</option>
                        <option value="all_inclusive">{t("Todo Incluido (All-Inclusive)", "All-Inclusive", "Tout Compris (All-Inclusive)")}</option>
                        <option value="european_plan">{t("Plan Europeo (Solo Habitación)", "European Plan (Room Only)", "Plan Européen")}</option>
                        <option value="bed_and_breakfast">{t("Desayuno Incluido (B&B)", "Bed & Breakfast (B&B)", "Petit-Déjeuner Inclus (B&B)")}</option>
                        <option value="mixed_boutique">{t("Mixto / Boutique", "Mixed / Boutique", "Mixte / Boutique")}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Cadena / Marca Operadora", "Hotel Brand / Operator", "Marque / Opérateur")}</label>
                      <input type="text" value={operatorBrand} onChange={(e) => setOperatorBrand(e.target.value)} placeholder="Independiente, Hilton, Marriott, Meliá..." className="w-full px-3 py-2.5 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Situación de Contrato de Bandera / Gestión", "Brand / Management Agreement Status", "Contrat de Gestion / Enseigne")}</label>
                      <select value={hotelBrandContract} onChange={(e) => setHotelBrandContract(e.target.value)} className="w-full px-3 py-2.5 bg-black border border-white/15 text-white text-xs">
                        <option value="">{t("Seleccionar...", "Select...", "Sélectionner...")}</option>
                        <option value="unencumbered">{t("Libre de Bandera / Sin Contrato (Unencumbered)", "Unencumbered / Free of Brand", "Libre d'Enseigne (Unencumbered)")}</option>
                        <option value="transferable_management">{t("Con Contrato de Gestión Traspasable", "Transferable Management Contract", "Contrat de Gestion Transférable")}</option>
                        <option value="franchise">{t("Bajo Franquicia Internacional", "International Franchise", "Franchise Internationale")}</option>
                        <option value="self_operated">{t("Operación Propia del Propietario", "Owner Self-Operated", "Exploitation Propre")}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* B. Capacity */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <p className="text-[11px] uppercase tracking-wider text-[#E5D08F]/90 font-semibold">
                    {t("B. Capacidad, Frente de Playa e Infraestructura", "B. Capacity, Beachfront & Physical Infrastructure", "B. Capacité, Plage & Infrastructures")}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Total Llaves / Habitaciones", "Total Keys / Rooms", "Total Clés / Chambres")}</label>
                      <input type="number" min="0" data-hotel-rooms-input="true" value={roomsCount} onChange={(e) => setRoomsCount(e.target.value)} placeholder="450" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Suites / Villas / Bungalows", "Suites / Villas / Bungalows", "Suites / Villas / Bungalows")}</label>
                      <input type="number" min="0" value={hotelSuitesCount} onChange={(e) => setHotelSuitesCount(e.target.value)} placeholder="60" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Edificios / Bloques", "Buildings / Blocks", "Bâtiments / Blocs")}</label>
                      <input type="number" min="0" value={hotelBuildingsCount} onChange={(e) => setHotelBuildingsCount(e.target.value)} placeholder="6" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Frente de Playa (m lineales)", "Beachfront (linear m)", "Façade Plage (m linéaires)")}</label>
                      <input type="number" min="0" step="any" data-hotel-beachfront-m="true" value={frontageMeters} onChange={(e) => setFrontageMeters(e.target.value)} placeholder="280" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Restaurantes (Cant.)", "Restaurants (Count)", "Restaurants (Nb.)")}</label>
                      <input type="number" min="0" value={hotelRestaurantsCount} onChange={(e) => setHotelRestaurantsCount(e.target.value)} placeholder="8" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Bares / Lounges (Cant.)", "Bars / Lounges", "Bars / Lounges")}</label>
                      <input type="number" min="0" value={hotelBarsCount} onChange={(e) => setHotelBarsCount(e.target.value)} placeholder="6" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Piscinas (Cant.)", "Pools (Count)", "Piscines (Nb.)")}</label>
                      <input type="number" min="0" value={hotelPoolsCount} onChange={(e) => setHotelPoolsCount(e.target.value)} placeholder="5" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Expansión Permitida (Llaves)", "Approved Expansion (Keys)", "Extension Autorisée (Clés)")}</label>
                      <input type="number" min="0" value={hotelExpansionKeys} onChange={(e) => setHotelExpansionKeys(e.target.value)} placeholder="150" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                  </div>
                </div>

                {/* C. Financial KPIs */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <p className="text-[11px] uppercase tracking-wider text-[#E5D08F]/90 font-semibold">
                    {t("C. Desempeño Financiero y Operativo (Opcional / Confidencial)", "C. Financial & Operating Performance (Optional / Confidential)", "C. Performance Financière (Optionnel / Confidentiel)")}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">ADR (US$/noche)</label>
                      <input type="number" min="0" step="any" value={hotelAdrUsd} onChange={(e) => setHotelAdrUsd(e.target.value)} placeholder="320" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">RevPAR (US$/noche)</label>
                      <input type="number" min="0" step="any" value={hotelRevparUsd} onChange={(e) => setHotelRevparUsd(e.target.value)} placeholder="255" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Ocupación Anual (%)", "Annual Occupancy (%)", "Taux d'Occupation (%)")}</label>
                      <input type="number" min="0" max="100" step="any" value={hotelOccupancyPct} onChange={(e) => setHotelOccupancyPct(e.target.value)} placeholder="82" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Cap Rate / ROI (%)</label>
                      <input type="text" value={roiEstimate} onChange={(e) => setRoiEstimate(e.target.value)} placeholder="10.5%" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Ingresos Brutos Anuales (US$)", "Gross Annual Revenue (US$)", "Revenus Bruts Annuels (US$)")}</label>
                      <input type="text" value={hotelAnnualRevenueUsd} onChange={(e) => setHotelAnnualRevenueUsd(e.target.value)} placeholder="38,000,000" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">EBITDA / NOI (US$)</label>
                      <input type="text" value={hotelEbitdaUsd} onChange={(e) => setHotelEbitdaUsd(e.target.value)} placeholder="14,500,000" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Tarifa Proyectada / Noche", "Projected Nightly Rate", "Tarif Projeté / Nuit")}</label>
                      <input type="number" min="0" value={projectedNightlyRate} onChange={(e) => setProjectedNightlyRate(e.target.value)} placeholder="350" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">{t("Personal / Empleados", "Staff / Employees", "Personnel / Employés")}</label>
                      <input type="number" min="0" value={hotelStaffCount} onChange={(e) => setHotelStaffCount(e.target.value)} placeholder="420" className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs" />
                    </div>
                  </div>
                </div>

                {/* D. Permits & Extra Details */}
                <div className="space-y-3 pt-2 border-t border-white/10">
                  <p className="text-[11px] uppercase tracking-wider text-[#E5D08F]/90 font-semibold">
                    {t("D. Licencias, Permisos y Notas de Infraestructura Hotelera", "D. Licenses, Permits & Hotel Infrastructure Notes", "D. Licences, Permis & Notes d'Infrastructure")}
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs text-gray-200">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={hotelMiturLicense} onChange={(e) => setHotelMiturLicense(e.target.checked)} className="accent-[#E5D08F]" />
                      {t("Licencia de Operación MITUR al día", "Active MITUR Operating License", "Licence d'Exploitation MITUR Active")}
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={hotelCasinoLicense} onChange={(e) => setHotelCasinoLicense(e.target.checked)} className="accent-[#E5D08F]" />
                      {t("Licencia de Casino / Juegos", "Casino / Gaming License", "Licence de Casino")}
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={hotelEnvPermits} onChange={(e) => setHotelEnvPermits(e.target.checked)} className="accent-[#E5D08F]" />
                      {t("Permisos de Medio Ambiente Vigentes", "Valid Environmental Permits", "Permis Environnementaux Valides")}
                    </label>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-gray-400 mb-1">
                      {t(
                        "Otros detalles del hotel (renovaciones, concesión marítima, planta eléctrica, salones, deuda, etc.)",
                        "Additional hotel details (recent renovations, beach concession, power plant, convention halls, debt-free status, etc.)",
                        "Autres détails de l'hôtel (rénovations, concession plage, centrale électrique, salles de congrès, etc.)"
                      )}
                    </label>
                    <textarea
                      rows={2}
                      value={hotelExtraDetails}
                      onChange={(e) => setHotelExtraDetails(e.target.value)}
                      className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Key checkboxes */}
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-gray-200">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={confotur} onChange={(e) => setConfotur(e.target.checked)} className="accent-[#E5D08F]" />
                {t("Ley CONFOTUR (Exención fiscal)", "CONFOTUR Law (Tax Exemption)", "Loi CONFOTUR (Exonération Fiscale)")}
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={titledDeslindado} onChange={(e) => setTitledDeslindado(e.target.checked)} className="accent-[#E5D08F]" />
                {t("Título Deslindado al Día", "Clear Deslinde Title", "Titre Deslindado à Jour")}
              </label>
              {isResidential && (
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={privatePool} onChange={(e) => setPrivatePool(e.target.checked)} className="accent-[#E5D08F]" />
                  {t("Piscina Privada", "Private Pool", "Piscine Privée")}
                </label>
              )}
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={beachfront} onChange={(e) => setBeachfront(e.target.checked)} className="accent-[#E5D08F]" />
                {t("Frente de Playa / Primera Línea", "Beachfront / Oceanfront", "Front de Mer / Première Ligne")}
              </label>
            </div>

            {isPreConstruction && (
              <div className="p-4 bg-black/60 border border-white/10 space-y-3">
                <p className="text-xs uppercase font-bold text-[#E5D08F]">{t("Plan de Pago (Opcional)", "Payment Plan (Optional)", "Plan de Paiement (Optionnel)")}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <input type="text" value={paymentReserve} onChange={(e) => setPaymentReserve(e.target.value)} placeholder={t("Reserva (ej. US$5,000)", "Reserve ($5,000)", "Réservation (5 000$)")} className="px-3 py-2 bg-black border border-white/15 text-xs text-white" />
                  <input type="text" value={paymentContract} onChange={(e) => setPaymentContract(e.target.value)} placeholder={t("Firma (ej. 20%)", "Contract (20%)", "Signature (20%)")} className="px-3 py-2 bg-black border border-white/15 text-xs text-white" />
                  <input type="text" value={paymentConstruction} onChange={(e) => setPaymentConstruction(e.target.value)} placeholder={t("Construcción (40%)", "Construction (40%)", "Construction (40%)")} className="px-3 py-2 bg-black border border-white/15 text-xs text-white" />
                  <input type="text" value={paymentDelivery} onChange={(e) => setPaymentDelivery(e.target.value)} placeholder={t("Entrega (40%)", "Delivery (40%)", "Livraison (40%)")} className="px-3 py-2 bg-black border border-white/15 text-xs text-white" />
                </div>
              </div>
            )}

            {/* Amenities by typology */}
            <div className="space-y-2">
              <label className="block text-xs uppercase text-gray-400">
                {t("Amenidades y Características", "Amenities & Features", "Commodités & Caractéristiques")} ({pickLabel(typeMeta)})
              </label>
              <div className="flex flex-wrap gap-2">
                {activeAmenities.map((am) => {
                  const sel = selectedAmenities.includes(am);
                  return (
                    <button
                      key={am}
                      type="button"
                      onClick={() => toggleAmenity(am)}
                      className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                        sel
                          ? "bg-[#E5D08F] text-black border-[#E5D08F] font-semibold"
                          : "bg-black text-gray-300 border-white/15 hover:border-[#E5D08F]/50"
                      }`}
                    >
                      {sel ? "✓ " : "+ "}
                      {am}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase text-gray-400 mb-1.5">
                {t("Descripción Completa de la Propiedad", "Full Property Description", "Description Complète du Bien")}
              </label>
              <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Video URL (YouTube / Vimeo · Opcional)", "Video URL (Optional)", "Lien Vidéo (Optionnel)")}</label>
                <input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://..." className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
              </div>
              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Tour Virtual 360° URL (Opcional)", "360° Virtual Tour URL (Optional)", "Visite Virtuelle 360° (Optionnel)")}</label>
                <input type="url" value={virtualTourUrl} onChange={(e) => setVirtualTourUrl(e.target.value)} placeholder="https://..." className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
              </div>
            </div>

            {/* Extra photos */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase text-[#E5D08F] font-bold">
                  {t("Fotos Adicionales", "Additional Photos", "Photos Supplémentaires")} ·{" "}
                  {isLand
                    ? t("Vista Aérea / Dron, Frente, Linderos y Otras", "Aerial / Drone, Frontage, Boundaries & Other Views", "Vue Aérienne, Façade, Limites & Autres")
                    : t("Exterior e Interior de la Propiedad", "Exterior & Interior of the Property", "Extérieur & Intérieur du Bien")}
                </span>
                <span className="text-xs text-gray-400 font-mono">{extraPhotos.length} / 16</span>
              </div>
              <div
                data-stage2-photo-guidance={isLand ? "land" : "property"}
                className="p-3 bg-[#12100a] border border-[#E5D08F]/30 text-[11px] text-gray-200"
              >
                {isLand
                  ? t(
                      "Para terrenos y solares incluye fotografías de vista aérea (dron), frente de calle o playa, accesos, linderos, topografía y entorno.",
                      "For land and lots, please include aerial/drone photos, beach or road frontage, access points, boundaries, and surroundings.",
                      "Pour les terrains, incluez des vues aériennes (drone), la façade route/plage, les accès, limites et l'environnement."
                    )
                  : isHospitality
                  ? t(
                      "Para hoteles y resorts incluye fotos del exterior (fachada, playa, piscinas, aérea), interiores (lobby, habitaciones/suites, restaurantes, spa) y áreas comunes.",
                      "For hotels and resorts, include exterior shots (facade, beach, pools, aerial) and interiors (lobby, suites, restaurants, spa).",
                      "Pour les hôtels et resorts, incluez des photos extérieures (façade, plage, piscines, aérienne) et intérieures (lobby, suites, restaurants, spa)."
                    )
                  : t(
                      "Asegúrate de completar al menos 4 fotos o más combinando el exterior (fachada, terraza, piscina, entorno) y el interior (sala, cocina, habitaciones y baños).",
                      "Please include 4 or more photos covering both the exterior (facade, pool, terrace) and interior (living, kitchen, bedrooms, bathrooms).",
                      "Veuillez fournir 4 photos ou plus couvrant l'extérieur (façade, piscine, terrasse) et l'intérieur (salon, cuisine, chambres, salles de bain)."
                    )}
              </div>
              <label className="block border border-dashed border-white/25 hover:border-[#E5D08F] bg-black/50 p-4 text-center cursor-pointer text-xs text-gray-300">
                <input type="file" accept="image/*" multiple onChange={handleExtraPhotos} className="hidden" />
                <FaCamera className="inline mr-2 text-[#E5D08F]" />{" "}
                {isLand
                  ? t("Agregar más fotos aéreas, de frente, linderos u otras vistas (hasta 16)", "Add aerial, frontage, boundaries or other land views (up to 16)", "Ajouter des photos aériennes, accès ou limites (jusqu'à 16)")
                  : t("Agregar más fotos de exterior e interior (hasta 16 · JPG, PNG, WEBP, HEIC)", "Add exterior & interior photos (up to 16 · JPG, PNG, WEBP, HEIC)", "Ajouter des photos extérieures et intérieures (jusqu'à 16)")}
              </label>
              {extraPhotos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {extraPhotos.map((p, idx) => (
                    <div key={idx} className="border border-white/15 bg-black flex flex-col overflow-hidden">
                      <div className="relative aspect-[4/3] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.previewUrl} alt={`Extra ${idx + 1}`} className="w-full h-full object-cover" />
                        <button type="button" onClick={() => removeExtraPhoto(idx)} className="absolute top-1 right-1 bg-black/80 text-white p-1 rounded">
                          <FaTrash className="w-2.5 h-2.5" />
                        </button>
                      </div>
                      <select
                        value={p.category}
                        onChange={(e) => updateExtraPhotoCategory(idx, e.target.value)}
                        className="w-full px-2 py-1 bg-[#121212] border-t border-white/10 text-[10px] text-[#E5D08F] outline-none"
                      >
                        {extraPhotoCategories.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 3 — Owner KYC (Ley 155-17) */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#E5D08F]">
                {t(
                  "Paso 3 · Debida Diligencia del Propietario (KYC Ley 155-17)",
                  "Step 3 · Owner Due Diligence (KYC Law 155-17)",
                  "Étape 3 · Diligence Raisonnable du Propriétaire (KYC Loi 155-17)"
                )}
              </h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setKycPersonType("fisica")}
                  className={`px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                    kycPersonType === "fisica" ? "bg-[#E5D08F] text-black border-[#E5D08F]" : "bg-black text-gray-300 border-white/20"
                  }`}
                >
                  {t("Persona Física", "Individual", "Personne Physique")}
                </button>
                <button
                  type="button"
                  onClick={() => setKycPersonType("juridica")}
                  className={`px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                    kycPersonType === "juridica" ? "bg-[#E5D08F] text-black border-[#E5D08F]" : "bg-black text-gray-300 border-white/20"
                  }`}
                >
                  {t("Persona Jurídica / Empresa", "Company / Legal Entity", "Société / Personne Morale")}
                </button>
              </div>
            </div>

            {kycPersonType === "fisica" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Nombre Completo del Propietario *", "Owner Full Name *", "Nom Complet du Propriétaire *")}</label>
                  <input type="text" required value={kycFullName} onChange={(e) => setKycFullName(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Cédula o Pasaporte *", "National ID or Passport *", "Pièce d'Identité ou Passeport *")}</label>
                  <input type="text" required value={kycIdNumber} onChange={(e) => setKycIdNumber(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Nacionalidad *", "Nationality *", "Nationalité *")}</label>
                  <input type="text" required value={kycNationality} onChange={(e) => setKycNationality(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Profesión / Actividad Económica", "Profession / Occupation", "Profession / Activité")}</label>
                  <input type="text" value={kycOccupation} onChange={(e) => setKycOccupation(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Dirección de Domicilio *", "Residential Address *", "Adresse de Domicile *")}</label>
                  <input type="text" required value={kycAddress} onChange={(e) => setKycAddress(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Razón Social / Empresa Propietaria *", "Legal Company Name *", "Raison Sociale / Société *")}</label>
                  <input type="text" required value={kycCompanyName} onChange={(e) => setKycCompanyName(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("RNC / Tax ID *", "Tax ID / RNC *", "RNC / Numéro Fiscal *")}</label>
                  <input type="text" required value={kycRnc} onChange={(e) => setKycRnc(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Representante Legal *", "Legal Representative *", "Représentant Légal *")}</label>
                  <input type="text" required value={kycRepLegal} onChange={(e) => setKycRepLegal(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("País de Constitución", "Country of Incorporation", "Pays de Constitution")}</label>
                  <input type="text" value={kycNationality} onChange={(e) => setKycNationality(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Beneficiarios Finales / Socios Principales", "Ultimate Beneficial Owners (UBOs)", "Bénéficiaires Effectifs / Associés")}</label>
                  <textarea rows={2} value={kycShareholders} onChange={(e) => setKycShareholders(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs uppercase text-gray-400 mb-1.5">{t("Origen / Titularidad del Inmueble", "Property Ownership Origin", "Origine de la Propriété")}</label>
              <input type="text" value={kycOwnershipOrigin} onChange={(e) => setKycOwnershipOrigin(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
            </div>

            <div className="space-y-3 pt-2 text-xs text-gray-300">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input type="checkbox" checked={kycIsPep} onChange={(e) => setKycIsPep(e.target.checked)} className="mt-0.5 accent-[#E5D08F]" />
                <span>
                  {t(
                    "Declaro ser Persona Expuesta Políticamente (PEP) o tener vínculo directo con una PEP.",
                    "I declare that I am a Politically Exposed Person (PEP) or directly related to one.",
                    "Je déclare être une Personne Politiquement Exposée (PPE) ou avoir un lien direct."
                  )}
                </span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer p-3 bg-white/[0.03] border border-[#E5D08F]/30">
                <input
                  type="checkbox"
                  required
                  data-stage2-kyc-truth="true"
                  checked={kycTruthDeclaration}
                  onChange={(e) => setKycTruthDeclaration(e.target.checked)}
                  className="mt-0.5 accent-[#E5D08F]"
                />
                <span>
                  <strong className="text-[#E5D08F]">{t("Declaración Jurada Ley 155-17 *:", "Sworn Declaration (Law 155-17) *:", "Déclaration sur l'Honneur (Loi 155-17) * :")}</strong>{" "}
                  {t(
                    "Declaro bajo fe de juramento que soy propietario legítimo (o representante legalmente facultado), que la información suministrada es verídica y que el inmueble está libre de origen ilícito.",
                    "I hereby declare under oath that I am the lawful owner (or authorized legal representative), that all information provided is accurate, and that the property is free of illicit origin.",
                    "Je déclare sur l'honneur être le propriétaire légitime (ou représentant dûment habilité), que les informations fournies sont exactes et que le bien est libre de toute origine illicite."
                  )}
                </span>
              </label>
            </div>
          </div>
        )}

        {/* STEP 4 — Encrypted Vault Docs (incl. Acta de Asamblea) + Exclusivity + Commission + Handwritten Signature */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#E5D08F]">
                {t(
                  "Paso 4 · Documentos Protegidos, Autorización y Firma Digital",
                  "Step 4 · Protected Documents, Authorization & Signature",
                  "Étape 4 · Documents Protégés, Autorisation & Signature"
                )}
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[11px]">
                <FaLock className="w-3 h-3" /> {t("Cifrado AES-256-GCM · Bóveda Privada", "AES-256-GCM Encrypted Vault", "Coffre-Fort Chiffré AES-256-GCM")}
              </span>
            </div>

            <div className="p-3 bg-[#151208] border border-[#E5D08F]/35 text-[11px] text-amber-100/90 leading-relaxed">
              <strong className="text-[#E5D08F]">
                {t("Tamaño recomendado:", "Recommended file size:", "Taille recommandée :")}
              </strong>{" "}
              {t(
                "Los archivos no deben pesar más de 5 MB cada uno (PDF o imagen). Si subes documentos más pesados o fotos de iPhone, el sistema los comprime automáticamente para que no fallen.",
                "Files should not exceed 5 MB each (PDF or image). If you upload heavier files or iPhone photos, our system automatically compresses them for seamless delivery.",
                "Les fichiers ne doivent pas dépasser 5 Mo chacun (PDF ou image). En cas de fichiers plus lourds ou photos iPhone, notre système les compresse automatiquement."
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-black/60 border border-white/15 space-y-2">
                <label className="block text-xs font-semibold text-white">
                  {t("1. Certificado de Título o Contrato de Compra (PDF / Imagen)", "1. Title Deed or Purchase Agreement (PDF / Image)", "1. Titre de Propriété ou Contrat d'Achat (PDF / Image)")}
                </label>
                <input type="file" accept=".pdf,image/*" data-stage2-doc-titulo="true" onChange={(e) => handleStage2DocFile(e.target.files?.[0] || null, setDocTitulo)} className="text-xs text-gray-300 w-full" />
                {docTitulo && <p className="text-[11px] text-emerald-300">✓ {docTitulo.name}</p>}
              </div>

              <div className="p-4 bg-black/60 border border-white/15 space-y-2">
                <label className="block text-xs font-semibold text-white">
                  {t("2. Cédula o Pasaporte del Propietario (PDF / Imagen)", "2. Owner National ID or Passport (PDF / Image)", "2. Carte d'Identité ou Passeport (PDF / Image)")}
                </label>
                <input type="file" accept=".pdf,image/*" data-stage2-doc-id="true" onChange={(e) => handleStage2DocFile(e.target.files?.[0] || null, setDocIdentidad)} className="text-xs text-gray-300 w-full" />
                {docIdentidad && <p className="text-[11px] text-emerald-300">✓ {docIdentidad.name}</p>}
              </div>

              <div className="p-4 bg-black/60 border border-[#E5D08F]/35 space-y-2">
                <label className="block text-xs font-semibold text-[#E5D08F]">
                  {t("3. Acta de Asamblea (Resolución de Venta / Representación)", "3. Corporate Assembly Resolution / Minutes", "3. Procès-Verbal d'Assemblée (Résolution de Vente)")}{" "}
                  {kycPersonType === "juridica" ? "*" : t("(Sociedades / Opcional)", "(Companies / Optional)", "(Sociétés / Optionnel)")}
                </label>
                <p className="text-[11px] text-gray-400">
                  {t(
                    "Acta de asamblea que autoriza la venta/comercialización y designa al firmante autorizado.",
                    "Corporate resolution authorizing the sale/listing and appointing the authorized signatory.",
                    "Résolution d'assemblée autorisant la vente et désignant le signataire habilité."
                  )}
                </p>
                <input type="file" accept=".pdf,image/*" data-stage2-doc-asamblea="true" onChange={(e) => handleStage2DocFile(e.target.files?.[0] || null, setDocActaAsamblea)} className="text-xs text-gray-300 w-full" />
                {docActaAsamblea && <p className="text-[11px] text-emerald-300">✓ {docActaAsamblea.name}</p>}
              </div>

              <div className="p-4 bg-black/60 border border-white/15 space-y-2">
                <label className="block text-xs font-semibold text-white">
                  {t("4. Registro Mercantil y RNC", "4. Mercantile Registry & Tax ID (RNC)", "4. Registre du Commerce & RNC")}
                </label>
                <input type="file" accept=".pdf,image/*" data-stage2-doc-mercantil="true" onChange={(e) => handleStage2DocFile(e.target.files?.[0] || null, setDocRegistroMercantil)} className="text-xs text-gray-300 w-full" />
                {docRegistroMercantil && <p className="text-[11px] text-emerald-300">✓ {docRegistroMercantil.name}</p>}
              </div>

              <div className="p-4 bg-black/60 border border-white/15 space-y-2">
                <label className="block text-xs font-semibold text-white">
                  {t("5. Certificación Estado Jurídico / Recibo IPI (Opcional)", "5. Legal Status Certificate / Property Tax IPI (Optional)", "5. Certificat Statut Juridique / Impôt IPI (Optionnel)")}
                </label>
                <input type="file" accept=".pdf,image/*" onChange={(e) => handleStage2DocFile(e.target.files?.[0] || null, setDocEstadoJuridico)} className="text-xs text-gray-300 w-full" />
                {docEstadoJuridico && <p className="text-[11px] text-emerald-300">✓ {docEstadoJuridico.name}</p>}
              </div>

              <div className="p-4 bg-black/60 border border-[#E5D08F]/35 space-y-2">
                <label className="block text-xs font-semibold text-[#E5D08F]">
                  {t("6. Carta de Autorización Firmada (Opcional si firmas abajo)", "6. Signed Authorization Letter (Optional if signing below)", "6. Lettre d'Autorisation Signée (Optionnel si signature ci-dessous)")}
                </label>
                <input type="file" accept=".pdf,image/*,.doc,.docx" onChange={(e) => handleStage2DocFile(e.target.files?.[0] || null, setDocAutorizacionFirmada)} className="text-xs text-gray-300 w-full" />
                {docAutorizacionFirmada && <p className="text-[11px] text-emerald-300">✓ {docAutorizacionFirmada.name}</p>}
              </div>
            </div>

            {/* Digital Commercialization Authorization + Signature Pad */}
            <div className="p-5 bg-[#12100a] border border-[#E5D08F]/45 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#E5D08F] font-bold text-xs uppercase tracking-wider">
                  <FaShieldAlt className="w-4 h-4" />{" "}
                  {t(
                    "Autorización Digital de Comercialización — Punta Cana Investments (PCI)",
                    "Digital Commercialization Authorization — Punta Cana Investments (PCI)",
                    "Autorisation Numérique de Commercialisation — Punta Cana Investments (PCI)"
                  )}
                </div>
                <span
                  data-stage2-commission-tier="true"
                  className="text-[10px] px-2.5 py-1 rounded bg-[#E5D08F]/15 border border-[#E5D08F]/40 text-[#E5D08F] font-semibold"
                >
                  {commissionTierLabel}
                </span>
              </div>

              {/* Explicit Exclusivity Selector Cards */}
              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase text-gray-400">
                  {t("Modalidad de Comercialización *", "Commercialization Mandate *", "Modalité du Mandat *")}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    data-stage2-mandate-exclusive="true"
                    onClick={() => setMandateType("exclusive")}
                    className={`p-3.5 border text-left transition-colors cursor-pointer ${
                      mandateType === "exclusive"
                        ? "bg-[#E5D08F]/15 border-[#E5D08F] text-white"
                        : "bg-black/70 border-white/15 text-gray-300 hover:border-[#E5D08F]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#E5D08F]">
                        {t("Con Exclusividad", "Exclusive Mandate", "Avec Exclusivité")}
                      </span>
                      <span className={`w-3.5 h-3.5 rounded-full border ${mandateType === "exclusive" ? "bg-[#E5D08F] border-[#E5D08F]" : "border-white/40"}`} />
                    </div>
                    <p className="text-[11px] text-gray-400 mt-1">
                      {t(
                        "Punta Cana Investments gestiona y promociona la propiedad en exclusiva con prioridad comercial durante la vigencia acordada.",
                        "Punta Cana Investments exclusively markets and manages the listing with priority promotion during the agreed term.",
                        "Punta Cana Investments commercialise le bien en exclusivité avec priorité commerciale pendant la durée convenue."
                      )}
                    </p>
                  </button>

                  <button
                    type="button"
                    data-stage2-mandate-non-exclusive="true"
                    onClick={() => setMandateType("non_exclusive")}
                    className={`p-3.5 border text-left transition-colors cursor-pointer ${
                      mandateType === "non_exclusive"
                        ? "bg-[#E5D08F]/15 border-[#E5D08F] text-white"
                        : "bg-black/70 border-white/15 text-gray-300 hover:border-[#E5D08F]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#E5D08F]">
                        {t("Sin Exclusividad", "Non-Exclusive (Open)", "Sans Exclusivité")}
                      </span>
                      <span className={`w-3.5 h-3.5 rounded-full border ${mandateType === "non_exclusive" ? "bg-[#E5D08F] border-[#E5D08F]" : "border-white/40"}`} />
                    </div>
                    <p className="text-[11px] text-gray-400 mt-1">
                      {t(
                        "Autorización abierta: el propietario conserva libertad de promocionar o vender por otros canales simultáneamente.",
                        "Open authorization: owner retains freedom to market or sell through additional channels simultaneously.",
                        "Autorisation ouverte : le propriétaire reste libre de commercialiser le bien par d'autres canaux."
                      )}
                    </p>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase text-gray-400 mb-1">
                    {t(
                      `Comisión a Pagar elegida por el Propietario * (${isMegaResort ? "2% a 5%" : "5% a 10%"})`,
                      `Commission Chosen by Owner * (${isMegaResort ? "2% to 5%" : "5% to 10%"})`,
                      `Commission Choisie par le Propriétaire * (${isMegaResort ? "2% à 5%" : "5% à 10%"})`
                    )}
                  </label>
                  <select
                    value={commissionPercent}
                    data-stage2-commission-select="true"
                    onChange={(e) => setCommissionPercent(e.target.value)}
                    className="w-full px-3 py-2.5 bg-black border border-[#E5D08F]/40 text-white text-xs font-semibold"
                  >
                    {commissionOptions.map((pct) => (
                      <option key={pct} value={pct}>
                        {t(
                          `${pct}% de comisión sobre el precio de cierre`,
                          `${pct}% commission on closing price`,
                          `${pct}% de commission sur le prix de vente`
                        )}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-gray-400 mb-1">
                    {t("Vigencia de la Autorización (Meses)", "Authorization Term (Months)", "Durée du Mandat (Mois)")}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="36"
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(e.target.value)}
                    className="w-full px-3 py-2.5 bg-black border border-white/20 text-white text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase text-gray-400 mb-1">
                    {t("Nombre Completo del Firmante *", "Signatory Full Name *", "Nom Complet du Signataire *")}
                  </label>
                  <input type="text" required value={signerName} onChange={(e) => setSignerName(e.target.value)} className="w-full px-3 py-2 bg-black border border-white/20 text-white text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-gray-400 mb-1">
                    {t("Cédula / Pasaporte / RNC del Firmante", "Signatory ID / Passport / Tax ID", "Pièce d'Identité / RNC du Signataire")}
                  </label>
                  <input type="text" value={signerIdNumber} onChange={(e) => setSignerIdNumber(e.target.value)} className="w-full px-3 py-2 bg-black border border-white/20 text-white text-xs" />
                </div>
              </div>

              {/* Handwritten Signature Canvas Pad */}
              <SignaturePad lang={lang} onChange={setSignatureDataUrl} />

              <label className="flex items-start gap-2.5 text-xs text-gray-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  required
                  data-stage2-auth-accept="true"
                  checked={authAccepted}
                  onChange={(e) => setAuthAccepted(e.target.checked)}
                  className="mt-0.5 accent-[#E5D08F]"
                />
                <span>
                  {t(
                    "Autorizo formalmente a Punta Cana Investments (PCI) a promocionar, publicar en su catálogo de ventas/rentas y presentar ante potenciales compradores o inquilinos la propiedad descrita bajo las condiciones indicadas, generando un PDF oficial firmado con fecha, hora e IP en bóveda cifrada.",
                    "I formally authorize Punta Cana Investments (PCI) to promote, list in its sales/rental catalog, and present the described property to prospective buyers or tenants under the stated terms, generating an official signed PDF with timestamp and IP in our encrypted vault.",
                    "J'autorise formellement Punta Cana Investments (PCI) à promouvoir, publier dans son catalogue et présenter le bien décrit aux acquéreurs ou locataires potentiels selon les conditions indiquées, générant un PDF officiel signé dans le coffre-fort chiffré."
                  )}
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="px-5 py-2.5 bg-black border border-white/20 text-white hover:border-[#E5D08F] text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              {t("← Anterior", "← Previous", "← Précédent")}
            </button>
          ) : (
            <span />
          )}

          {step < 4 ? (
            <button
              type="button"
              data-stage2-next-btn="true"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="px-6 py-2.5 bg-[#E5D08F] hover:bg-[#d8be73] text-black text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              {t("Siguiente Paso →", "Next Step →", "Étape Suivante →")}
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              data-stage2-submit-btn="true"
              className="px-8 py-3 bg-[#E5D08F] hover:bg-[#d8be73] disabled:opacity-50 text-black text-xs sm:text-sm font-bold uppercase tracking-widest inline-flex items-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <FaSpinner className="w-4 h-4 animate-spin" />{" "}
                  {t("Cifrando y Generando PDF...", "Encrypting & Generating PDF...", "Chiffrement & PDF en cours...")}
                </>
              ) : (
                <>
                  <FaLock className="w-3.5 h-3.5" />{" "}
                  {t("Enviar Expediente Completo, KYC y Firma PDF", "Submit Complete Dossier, KYC & Signed PDF", "Envoyer le Dossier Complet, KYC & PDF Signé")}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
