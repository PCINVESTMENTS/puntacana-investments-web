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
  const pickLabel = (item: any) =>
    isEn ? item.label_en || item.label_es : isFr ? item.label_fr || item.label_es : item.label_es;

  const locations = schema?.locations || [];
  const propertyTypes = schema?.property_types || [];
  const commercialStages = schema?.commercial_stages || [];
  const amenitiesByType: Record<string, string[]> = schema?.amenities_by_type || {};

  const [step, setStep] = useState(1);

  // Step 1 & 2 — Full Typology-Aware Property Details (1:1 parity with Dashboard Property Wizard)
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
  const [kycNationality, setKycNationality] = useState("República Dominicana");
  const [kycAddress, setKycAddress] = useState("");
  const [kycOccupation, setKycOccupation] = useState("");
  const [kycCompanyName, setKycCompanyName] = useState("");
  const [kycRnc, setKycRnc] = useState("");
  const [kycRepLegal, setKycRepLegal] = useState(intake.owner_name || "");
  const [kycShareholders, setKycShareholders] = useState("");
  const [kycIsPep, setKycIsPep] = useState(false);
  const [kycOwnershipOrigin, setKycOwnershipOrigin] = useState("");
  const [kycTruthDeclaration, setKycTruthDeclaration] = useState(false);

  // Step 4 — Encrypted Legal Documents + Commercialization Authorization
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
  const [authAccepted, setAuthAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedResult, setSubmittedResult] = useState<any>(null);

  const typeMeta = propertyTypes.find((t: any) => t.key === propertyType) || { category: "residential" };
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
    ? "Resort / Hotel superior a US$100,000,000 · Rango elegible: 2% hasta 5%"
    : "Escala estándar de corretaje · Rango elegible: 5% hasta 10%";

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
    ? ["Vista Aérea / Dron", "Frente / Acceso / Playa", "Entorno y Linderos", "Topografía / Plano", "Otra Vista"]
    : isHospitality
    ? ["Exterior / Fachada Resort", "Interior (Lobby / Recepción)", "Interior (Habitaciones / Suites)", "Restaurantes / Bares", "Piscinas / Playa / Spa", "Vista Aérea / Dron", "Otra Vista"]
    : ["Exterior / Fachada", "Interior (Sala / Comedor)", "Interior (Habitaciones / Baños)", "Interior (Cocina)", "Exterior (Piscina / Terraza / Amenidades)", "Vista Aérea / Entorno", "Otra Vista"];

  const handleExtraPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const rem = 16 - extraPhotos.length;
    if (rem <= 0) return;
    const baseIdx = extraPhotos.length;
    setExtraPhotos((prev) => [
      ...prev,
      ...files.slice(0, rem).map((file, i) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        category: extraPhotoCategories[(baseIdx + i) % extraPhotoCategories.length],
      })),
    ]);
    e.target.value = "";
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
      setErrorMsg("Debes confirmar la declaración jurada de titularidad y veracidad (Paso 3).");
      setStep(3);
      return;
    }
    if (!authAccepted || !signerName.trim()) {
      setErrorMsg("Debes completar tu nombre y aceptar la Autorización de Comercialización.");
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
        accepted: authAccepted,
      };

      const fd = new FormData();
      fd.append("kyc_person_type", kycPersonType);
      fd.append("property_details", JSON.stringify(propertyDetailsPayload));
      fd.append("kyc_data", JSON.stringify(kycPayload));
      fd.append("authorization_data", JSON.stringify(authPayload));
      extraPhotos.forEach((p) => fd.append("extra_photos", p.file));
      fd.append("extra_photo_categories", JSON.stringify(extraPhotos.map((p) => p.category)));
      if (docTitulo) fd.append("doc_titulo_propiedad", docTitulo);
      if (docIdentidad) fd.append("doc_identidad_propietario", docIdentidad);
      if (docActaAsamblea) fd.append("doc_acta_asamblea", docActaAsamblea);
      if (docRegistroMercantil) fd.append("doc_registro_mercantil", docRegistroMercantil);
      if (docEstadoJuridico) fd.append("doc_estado_juridico_ipi", docEstadoJuridico);
      if (docAutorizacionFirmada) fd.append("doc_autorizacion_firmada", docAutorizacionFirmada);

      const res = await fetch(`/api/property-intake/onboarding/${encodeURIComponent(token)}`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Error HTTP ${res.status}`);
      }
      setSubmittedResult(data);
    } catch (err: any) {
      setErrorMsg(err?.message || "No se pudo guardar el expediente.");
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
          ¡Expediente Completo, KYC y Autorización Registrados!
        </h2>
        <div className="inline-flex flex-wrap justify-center gap-2">
          <span className="px-4 py-1.5 rounded-full bg-[#E5D08F]/15 border border-[#E5D08F]/50 text-[#E5D08F] font-mono text-sm font-bold">
            {intake.intake_code}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs inline-flex items-center gap-1.5">
            <FaLock className="w-3 h-3" /> {submittedResult.encrypted_documents_count ?? 1} documento(s) cifrado(s) AES-256-GCM
          </span>
        </div>
        <p className="text-gray-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          Todos los datos técnicos de tu propiedad, tu debida diligencia (Ley 155-17) y la Autorización de Comercialización fueron guardados en nuestra bóveda privada cifrada. Nuestro equipo legal y comercial revisará tu expediente para preparar el borrador oficial en el catálogo de Punta Cana Investments.
        </p>
      </div>
    );
  }

  const stepTabs = [
    { id: 1, label: "1. Tipo y Ubicación", icon: FaBuilding },
    { id: 2, label: "2. Ficha por Tipología", icon: FaSlidersH },
    { id: 3, label: "3. KYC Propietario", icon: FaUserShield },
    { id: 4, label: "4. Documentos y Autorización", icon: FaFileSignature },
  ];

  return (
    <form onSubmit={handleSubmitAll} data-stage2-onboarding-form="true" className="space-y-6">
      {/* Stepper */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {stepTabs.map((t) => {
          const Icon = t.icon;
          const active = step === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setStep(t.id)}
              data-stage2-step-tab={t.id}
              className={`p-3 border text-left text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer ${
                active
                  ? "bg-[#E5D08F] text-black border-[#E5D08F]"
                  : "bg-[#111] text-gray-300 border-white/15 hover:border-[#E5D08F]/50"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.label}</span>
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
              Paso 1 · Operación, Tipología, Etapa y Ubicación
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase text-gray-400 mb-1.5">Título / Nombre de la Propiedad *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Villa Contemporánea de 4 Habitaciones con Vista al Golf en Cap Cana"
                  className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">Operación *</label>
                <select
                  value={operationType}
                  onChange={(e) => setOperationType(e.target.value)}
                  className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                >
                  <option value="sale">Venta</option>
                  <option value="rent">Renta</option>
                  <option value="both">Venta y Renta</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">Tipología Exacta *</label>
                <select
                  value={propertyType}
                  data-stage2-type-select="true"
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                >
                  {propertyTypes.map((t: any) => (
                    <option key={t.key} value={t.key}>
                      {pickLabel(t)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">Etapa Comercial *</label>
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
                <label className="block text-xs uppercase text-gray-400 mb-1.5">Ubicación / Destino *</label>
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
                  <label className="block text-xs uppercase text-[#E5D08F] mb-1.5">Especificar Ubicación *</label>
                  <input
                    type="text"
                    required
                    value={locationCustom}
                    onChange={(e) => setLocationCustom(e.target.value)}
                    placeholder="Ciudad / Sector / Zona"
                    className="w-full px-4 py-3 bg-black border border-[#E5D08F]/50 text-white text-sm outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">Nombre del Residencial / Proyecto</label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Ej. Ciudad Las Canas, Tortuga Bay, Cocotal..."
                  className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">Dirección Exacta / Lote / Unidad</label>
                <input
                  type="text"
                  value={exactAddress}
                  onChange={(e) => setExactAddress(e.target.value)}
                  placeholder="Calle, edificio, número de unidad o solar"
                  className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">Precio de Venta</label>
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
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Precio Renta Mensual (USD)</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={rentalPriceMonth}
                      onChange={(e) => setRentalPriceMonth(e.target.value)}
                      placeholder="Ej. 4500"
                      className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Renta por Noche (Opcional)</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={rentalPriceNight}
                      onChange={(e) => setRentalPriceNight(e.target.value)}
                      placeholder="Ej. 350"
                      className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Renta por Semana (Opcional)</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={rentalPriceWeek}
                      onChange={(e) => setRentalPriceWeek(e.target.value)}
                      placeholder="Ej. 2200"
                      className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                    />
                  </div>
                </>
              )}

              {isPreConstruction && (
                <>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">% Avance de Obra</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={completionPercent}
                      onChange={(e) => setCompletionPercent(e.target.value)}
                      placeholder="Ej. 45"
                      className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Fecha Estimada de Entrega</label>
                    <input
                      type="text"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      placeholder="Ej. Diciembre 2027"
                      className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* STEP 2 — Dynamic Typology Specs + Amenities + Extra Photos */}
        {step === 2 && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#E5D08F]">
              Paso 2 · Características Completas ({pickLabel(typeMeta)}) y Galería
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {isResidential && (
                <>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Habitaciones</label>
                    <input type="number" min="0" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Baños (ej. 4.5)</label>
                    <input type="text" value={bathroomsExact} onChange={(e) => setBathroomsExact(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Parqueos</label>
                    <input type="number" min="0" value={parkingSpaces} onChange={(e) => setParkingSpaces(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">
                  {isLand ? "Área Total Terreno (m²)" : "Área Construcción (m²)"}
                </label>
                <input type="number" min="0" step="any" value={areaSqm} onChange={(e) => setAreaSqm(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
              </div>

              {!isLand && (
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">Área Solar / Terreno (m²)</label>
                  <input type="number" min="0" step="any" value={lotSize} onChange={(e) => setLotSize(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
              )}

              {isResidential && (
                <>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Nivel / Piso</label>
                    <input type="text" value={floorLevel} onChange={(e) => setFloorLevel(e.target.value)} placeholder="Ej. 2 niveles / Piso 4" className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Mantenimiento HOA (USD/mes)</label>
                    <input type="number" min="0" step="any" value={hoaMonthly} onChange={(e) => setHoaMonthly(e.target.value)} placeholder="Ej. 450" className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Amueblado</label>
                    <select value={furnished} onChange={(e) => setFurnished(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm">
                      <option value="">Seleccionar...</option>
                      <option value="yes">Totalmente Amueblado</option>
                      <option value="partial">Semi-Amueblado / Línea Blanca</option>
                      <option value="no">Sin Amueblar</option>
                    </select>
                  </div>
                </>
              )}

              {isLand && (
                <>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Uso de Suelo / Zonificación</label>
                    <input type="text" value={zoning} onChange={(e) => setZoning(e.target.value)} placeholder="Turístico / Hotelero / Residencial" className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Frente de Playa / Lindero (m)</label>
                    <input type="number" min="0" step="any" value={frontageMeters} onChange={(e) => setFrontageMeters(e.target.value)} placeholder="Ej. 120" className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                </>
              )}

              {isCommercial && (
                <>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">Unidades / Locales</label>
                    <input type="number" min="0" value={roomsCount} onChange={(e) => setRoomsCount(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-400 mb-1.5">ROI Estimado Anual (%)</label>
                    <input type="text" value={roiEstimate} onChange={(e) => setRoiEstimate(e.target.value)} placeholder="Ej. 9.5%" className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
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
                      Ficha Hotelera / Resort Completa
                    </h4>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Detalla capacidad, clasificación, infraestructura, permisos y métricas financieras del hotel o resort.
                    </p>
                  </div>
                  {isResort && (
                    <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 bg-[#E5D08F]/15 border border-[#E5D08F]/40 text-[#E5D08F] font-semibold">
                      Evaluación Institucional Hotelera
                    </span>
                  )}
                </div>

                {/* 1. Clasificación y Operación */}
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-wider text-[#E5D08F]/90 font-semibold">
                    A. Clasificación, Bandera y Operación
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Categoría / Estrellas</label>
                      <select
                        value={hotelCategoryStars}
                        data-hotel-stars-select="true"
                        onChange={(e) => setHotelCategoryStars(e.target.value)}
                        className="w-full px-3 py-2.5 bg-black border border-white/15 text-white text-xs"
                      >
                        <option value="">Seleccionar...</option>
                        <option value="3_stars">3 Estrellas</option>
                        <option value="4_stars">4 Estrellas</option>
                        <option value="5_stars">5 Estrellas</option>
                        <option value="5_stars_luxury">5 Estrellas Gran Lujo / Ultra-Luxury</option>
                        <option value="boutique">Hotel Boutique</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Estado Operativo Actual</label>
                      <select
                        value={hotelOperatingStatus}
                        data-hotel-status-select="true"
                        onChange={(e) => setHotelOperatingStatus(e.target.value)}
                        className="w-full px-3 py-2.5 bg-black border border-white/15 text-white text-xs"
                      >
                        <option value="">Seleccionar...</option>
                        <option value="operating">En Operación Activa</option>
                        <option value="closed_ready">Cerrado / Listo para Reapertura</option>
                        <option value="under_construction">En Construcción</option>
                        <option value="permitted_project">Proyecto con Permisos / Terreno Hotelero</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Régimen / Plan Hotelero</label>
                      <select
                        value={hotelMealPlan}
                        data-hotel-plan-select="true"
                        onChange={(e) => setHotelMealPlan(e.target.value)}
                        className="w-full px-3 py-2.5 bg-black border border-white/15 text-white text-xs"
                      >
                        <option value="">Seleccionar...</option>
                        <option value="all_inclusive">Todo Incluido (All-Inclusive)</option>
                        <option value="european_plan">Plan Europeo (Solo Habitación)</option>
                        <option value="bed_and_breakfast">Desayuno Incluido (B&B)</option>
                        <option value="mixed_boutique">Mixto / Boutique</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Cadena / Marca Operadora</label>
                      <input
                        type="text"
                        value={operatorBrand}
                        onChange={(e) => setOperatorBrand(e.target.value)}
                        placeholder="Ej. Independiente, Hilton, Marriott, Meliá..."
                        className="w-full px-3 py-2.5 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Situación de Contrato de Bandera / Gestión</label>
                      <select
                        value={hotelBrandContract}
                        onChange={(e) => setHotelBrandContract(e.target.value)}
                        className="w-full px-3 py-2.5 bg-black border border-white/15 text-white text-xs"
                      >
                        <option value="">Seleccionar...</option>
                        <option value="unencumbered">Libre de Bandera / Sin Contrato (Unencumbered)</option>
                        <option value="transferable_management">Con Contrato de Gestión Traspasable</option>
                        <option value="franchise">Bajo Franquicia Internacional</option>
                        <option value="self_operated">Operación Propia del Propietario</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 2. Capacidad e Infraestructura Física */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <p className="text-[11px] uppercase tracking-wider text-[#E5D08F]/90 font-semibold">
                    B. Capacidad, Frente de Playa e Infraestructura
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Total Llaves / Habitaciones</label>
                      <input
                        type="number"
                        min="0"
                        data-hotel-rooms-input="true"
                        value={roomsCount}
                        onChange={(e) => setRoomsCount(e.target.value)}
                        placeholder="Ej. 450"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Suites / Villas / Bungalows</label>
                      <input
                        type="number"
                        min="0"
                        value={hotelSuitesCount}
                        onChange={(e) => setHotelSuitesCount(e.target.value)}
                        placeholder="Ej. 60"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Edificios / Bloques</label>
                      <input
                        type="number"
                        min="0"
                        value={hotelBuildingsCount}
                        onChange={(e) => setHotelBuildingsCount(e.target.value)}
                        placeholder="Ej. 6"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Frente de Playa (m lineales)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        data-hotel-beachfront-m="true"
                        value={frontageMeters}
                        onChange={(e) => setFrontageMeters(e.target.value)}
                        placeholder="Ej. 280"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Restaurantes (Cant.)</label>
                      <input
                        type="number"
                        min="0"
                        value={hotelRestaurantsCount}
                        onChange={(e) => setHotelRestaurantsCount(e.target.value)}
                        placeholder="Ej. 8"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Bares / Lounges (Cant.)</label>
                      <input
                        type="number"
                        min="0"
                        value={hotelBarsCount}
                        onChange={(e) => setHotelBarsCount(e.target.value)}
                        placeholder="Ej. 6"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Piscinas (Cant.)</label>
                      <input
                        type="number"
                        min="0"
                        value={hotelPoolsCount}
                        onChange={(e) => setHotelPoolsCount(e.target.value)}
                        placeholder="Ej. 5"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Expansión Permitida (Llaves)</label>
                      <input
                        type="number"
                        min="0"
                        value={hotelExpansionKeys}
                        onChange={(e) => setHotelExpansionKeys(e.target.value)}
                        placeholder="Ej. 150"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Métricas Financieras Hoteleras */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <p className="text-[11px] uppercase tracking-wider text-[#E5D08F]/90 font-semibold">
                    C. Desempeño Financiero y Operativo (Opcional / Confidencial)
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">ADR Promedio (US$/noche)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={hotelAdrUsd}
                        onChange={(e) => setHotelAdrUsd(e.target.value)}
                        placeholder="Ej. 320"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">RevPAR (US$/noche)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={hotelRevparUsd}
                        onChange={(e) => setHotelRevparUsd(e.target.value)}
                        placeholder="Ej. 255"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Ocupación Anual (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="any"
                        value={hotelOccupancyPct}
                        onChange={(e) => setHotelOccupancyPct(e.target.value)}
                        placeholder="Ej. 82"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Cap Rate / ROI Estimado (%)</label>
                      <input
                        type="text"
                        value={roiEstimate}
                        onChange={(e) => setRoiEstimate(e.target.value)}
                        placeholder="Ej. 10.5%"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Ingresos Brutos Anuales (US$)</label>
                      <input
                        type="text"
                        value={hotelAnnualRevenueUsd}
                        onChange={(e) => setHotelAnnualRevenueUsd(e.target.value)}
                        placeholder="Ej. 38,000,000"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">EBITDA / NOI Anual (US$)</label>
                      <input
                        type="text"
                        value={hotelEbitdaUsd}
                        onChange={(e) => setHotelEbitdaUsd(e.target.value)}
                        placeholder="Ej. 14,500,000"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Tarifa Proyectada / Noche</label>
                      <input
                        type="number"
                        min="0"
                        value={projectedNightlyRate}
                        onChange={(e) => setProjectedNightlyRate(e.target.value)}
                        placeholder="Ej. 350"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-gray-400 mb-1">Personal / Empleados</label>
                      <input
                        type="number"
                        min="0"
                        value={hotelStaffCount}
                        onChange={(e) => setHotelStaffCount(e.target.value)}
                        placeholder="Ej. 420"
                        className="w-full px-3 py-2 bg-black border border-white/15 text-white text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Licencias y Permisos Hoteleros + Detalles extra */}
                <div className="space-y-3 pt-2 border-t border-white/10">
                  <p className="text-[11px] uppercase tracking-wider text-[#E5D08F]/90 font-semibold">
                    D. Licencias, Permisos y Notas de Infraestructura Hotelera
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs text-gray-200">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={hotelMiturLicense} onChange={(e) => setHotelMiturLicense(e.target.checked)} className="accent-[#E5D08F]" />
                      Licencia de Operación MITUR al día
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={hotelCasinoLicense} onChange={(e) => setHotelCasinoLicense(e.target.checked)} className="accent-[#E5D08F]" />
                      Licencia de Casino / Juegos
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={hotelEnvPermits} onChange={(e) => setHotelEnvPermits(e.target.checked)} className="accent-[#E5D08F]" />
                      Permisos de Medio Ambiente Vigentes
                    </label>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-gray-400 mb-1">
                      Otros detalles del hotel (renovaciones, concesión marítima, planta eléctrica, salones, deuda, etc.)
                    </label>
                    <textarea
                      rows={2}
                      value={hotelExtraDetails}
                      onChange={(e) => setHotelExtraDetails(e.target.value)}
                      placeholder="Ej. Renovado en 2024, concesión de playa vigente, planta desalinizadora propia, centro de convenciones para 1,200 personas..."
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
                Ley CONFOTUR (Exención fiscal)
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={titledDeslindado} onChange={(e) => setTitledDeslindado(e.target.checked)} className="accent-[#E5D08F]" />
                Título Deslindado al Día
              </label>
              {isResidential && (
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={privatePool} onChange={(e) => setPrivatePool(e.target.checked)} className="accent-[#E5D08F]" />
                  Piscina Privada
                </label>
              )}
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={beachfront} onChange={(e) => setBeachfront(e.target.checked)} className="accent-[#E5D08F]" />
                Frente de Playa / Primera Línea
              </label>
            </div>

            {/* Payment plan for pre-construction */}
            {isPreConstruction && (
              <div className="p-4 bg-black/60 border border-white/10 space-y-3">
                <p className="text-xs uppercase font-bold text-[#E5D08F]">Plan de Pago (Opcional)</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <input type="text" value={paymentReserve} onChange={(e) => setPaymentReserve(e.target.value)} placeholder="Reserva (ej. US$5,000)" className="px-3 py-2 bg-black border border-white/15 text-xs text-white" />
                  <input type="text" value={paymentContract} onChange={(e) => setPaymentContract(e.target.value)} placeholder="Firma (ej. 20%)" className="px-3 py-2 bg-black border border-white/15 text-xs text-white" />
                  <input type="text" value={paymentConstruction} onChange={(e) => setPaymentConstruction(e.target.value)} placeholder="Construcción (ej. 40%)" className="px-3 py-2 bg-black border border-white/15 text-xs text-white" />
                  <input type="text" value={paymentDelivery} onChange={(e) => setPaymentDelivery(e.target.value)} placeholder="Entrega (ej. 40%)" className="px-3 py-2 bg-black border border-white/15 text-xs text-white" />
                </div>
              </div>
            )}

            {/* Amenities by typology */}
            <div className="space-y-2">
              <label className="block text-xs uppercase text-gray-400">Amenidades y Características ({pickLabel(typeMeta)})</label>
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
              <label className="block text-xs uppercase text-gray-400 mb-1.5">Descripción Completa de la Propiedad</label>
              <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-4 py-3 bg-black border border-white/15 text-white text-sm outline-none" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">Video URL (YouTube / Vimeo · Opcional)</label>
                <input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://..." className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
              </div>
              <div>
                <label className="block text-xs uppercase text-gray-400 mb-1.5">Tour Virtual 360° URL (Opcional)</label>
                <input type="url" value={virtualTourUrl} onChange={(e) => setVirtualTourUrl(e.target.value)} placeholder="https://..." className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
              </div>
            </div>

            {/* Extra photos */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase text-[#E5D08F] font-bold">
                  Fotos Adicionales ·{" "}
                  {isLand
                    ? "Vista Aérea / Dron, Frente, Linderos y Otras"
                    : "Exterior e Interior de la Propiedad"}{" "}
                  (ya tenemos {(intake.stage1_photos || []).length} de la Fase 1)
                </span>
                <span className="text-xs text-gray-400 font-mono">{extraPhotos.length} / 16 extra</span>
              </div>
              <div
                data-stage2-photo-guidance={isLand ? "land" : "property"}
                className="p-3 bg-[#12100a] border border-[#E5D08F]/30 text-[11px] text-gray-200"
              >
                {isLand
                  ? "Para terrenos y solares incluye fotografías de vista aérea (dron), frente de calle o playa, accesos, linderos, topografía y entorno."
                  : isHospitality
                  ? "Para hoteles y resorts incluye fotos del exterior (fachada, playa, piscinas, aérea), interiores (lobby, habitaciones/suites, restaurantes, spa) y áreas comunes."
                  : "Asegúrate de completar al menos 4 fotos o más combinando el exterior (fachada, terraza, piscina, entorno) y el interior (sala, cocina, habitaciones y baños) de la propiedad."}
              </div>
              <label className="block border border-dashed border-white/25 hover:border-[#E5D08F] bg-black/50 p-4 text-center cursor-pointer text-xs text-gray-300">
                <input type="file" accept="image/*" multiple onChange={handleExtraPhotos} className="hidden" />
                <FaCamera className="inline mr-2 text-[#E5D08F]" />{" "}
                {isLand
                  ? "Agregar más fotos aéreas, de frente, linderos u otras vistas (hasta 16 extra)"
                  : "Agregar más fotos de exterior e interior (hasta 16 extra · JPG, PNG, WEBP, HEIC)"}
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
                Paso 3 · Debida Diligencia del Propietario (KYC Ley 155-17)
              </h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setKycPersonType("fisica")}
                  className={`px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                    kycPersonType === "fisica" ? "bg-[#E5D08F] text-black border-[#E5D08F]" : "bg-black text-gray-300 border-white/20"
                  }`}
                >
                  Persona Física
                </button>
                <button
                  type="button"
                  onClick={() => setKycPersonType("juridica")}
                  className={`px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                    kycPersonType === "juridica" ? "bg-[#E5D08F] text-black border-[#E5D08F]" : "bg-black text-gray-300 border-white/20"
                  }`}
                >
                  Persona Jurídica / Empresa
                </button>
              </div>
            </div>

            {kycPersonType === "fisica" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">Nombre Completo del Propietario *</label>
                  <input type="text" required value={kycFullName} onChange={(e) => setKycFullName(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">Cédula o Pasaporte *</label>
                  <input type="text" required value={kycIdNumber} onChange={(e) => setKycIdNumber(e.target.value)} placeholder="Ej. 001-0000000-0 / Pasaporte" className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">Nacionalidad *</label>
                  <input type="text" required value={kycNationality} onChange={(e) => setKycNationality(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">Profesión / Actividad Económica</label>
                  <input type="text" value={kycOccupation} onChange={(e) => setKycOccupation(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">Dirección de Domicilio *</label>
                  <input type="text" required value={kycAddress} onChange={(e) => setKycAddress(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">Razón Social / Empresa Propietaria *</label>
                  <input type="text" required value={kycCompanyName} onChange={(e) => setKycCompanyName(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">RNC / Tax ID *</label>
                  <input type="text" required value={kycRnc} onChange={(e) => setKycRnc(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">Representante Legal *</label>
                  <input type="text" required value={kycRepLegal} onChange={(e) => setKycRepLegal(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">País de Constitución</label>
                  <input type="text" value={kycNationality} onChange={(e) => setKycNationality(e.target.value)} className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase text-gray-400 mb-1.5">Beneficiarios Finales / Socios Principales</label>
                  <textarea rows={2} value={kycShareholders} onChange={(e) => setKycShareholders(e.target.value)} placeholder="Nombres, documento y % participación" className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs uppercase text-gray-400 mb-1.5">Origen / Titularidad del Inmueble</label>
              <input
                type="text"
                value={kycOwnershipOrigin}
                onChange={(e) => setKycOwnershipOrigin(e.target.value)}
                placeholder="Ej. Compra directa al desarrollador / Herencia / Desarrollo propio..."
                className="w-full px-3.5 py-2.5 bg-black border border-white/15 text-white text-sm"
              />
            </div>

            <div className="space-y-3 pt-2 text-xs text-gray-300">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input type="checkbox" checked={kycIsPep} onChange={(e) => setKycIsPep(e.target.checked)} className="mt-0.5 accent-[#E5D08F]" />
                <span>Declaro ser Persona Expuesta Políticamente (PEP) o tener vínculo directo con una PEP.</span>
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
                  <strong className="text-[#E5D08F]">Declaración Jurada Ley 155-17 *:</strong> Declaro bajo fe de juramento que soy propietario legítimo (o representante legalmente facultado), que la información suministrada es verídica y que el inmueble está libre de origen ilícito.
                </span>
              </label>
            </div>
          </div>
        )}

        {/* STEP 4 — Encrypted Vault Docs + Commercialization Authorization */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#E5D08F]">
                Paso 4 · Documentos Protegidos y Autorización de Comercialización
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[11px]">
                <FaLock className="w-3 h-3" /> Cifrado AES-256-GCM · Bóveda Privada
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-black/60 border border-white/15 space-y-2">
                <label className="block text-xs font-semibold text-white">
                  1. Certificado de Título o Contrato de Compra (PDF / Imagen)
                </label>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  data-stage2-doc-titulo="true"
                  onChange={(e) => setDocTitulo(e.target.files?.[0] || null)}
                  className="text-xs text-gray-300 w-full"
                />
                {docTitulo && <p className="text-[11px] text-emerald-300">✓ {docTitulo.name}</p>}
              </div>

              <div className="p-4 bg-black/60 border border-white/15 space-y-2">
                <label className="block text-xs font-semibold text-white">
                  2. Cédula o Pasaporte del Propietario (PDF / Imagen)
                </label>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  data-stage2-doc-id="true"
                  onChange={(e) => setDocIdentidad(e.target.files?.[0] || null)}
                  className="text-xs text-gray-300 w-full"
                />
                {docIdentidad && <p className="text-[11px] text-emerald-300">✓ {docIdentidad.name}</p>}
              </div>

              <div className="p-4 bg-black/60 border border-[#E5D08F]/35 space-y-2">
                <label className="block text-xs font-semibold text-[#E5D08F]">
                  3. Acta de Asamblea (Resolución de Venta / Representación) {kycPersonType === "juridica" ? "*" : "(Sociedades / Opcional)"}
                </label>
                <p className="text-[11px] text-gray-400">
                  Acta de asamblea que autoriza la venta/comercialización y designa al firmante autorizado.
                </p>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  data-stage2-doc-asamblea="true"
                  onChange={(e) => setDocActaAsamblea(e.target.files?.[0] || null)}
                  className="text-xs text-gray-300 w-full"
                />
                {docActaAsamblea && <p className="text-[11px] text-emerald-300">✓ {docActaAsamblea.name}</p>}
              </div>

              <div className="p-4 bg-black/60 border border-white/15 space-y-2">
                <label className="block text-xs font-semibold text-white">
                  4. Registro Mercantil y RNC {kycPersonType === "juridica" ? "(Sociedad / Empresa)" : "(Si aplica sociedad)"}
                </label>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  data-stage2-doc-mercantil="true"
                  onChange={(e) => setDocRegistroMercantil(e.target.files?.[0] || null)}
                  className="text-xs text-gray-300 w-full"
                />
                {docRegistroMercantil && <p className="text-[11px] text-emerald-300">✓ {docRegistroMercantil.name}</p>}
              </div>

              <div className="p-4 bg-black/60 border border-white/15 space-y-2">
                <label className="block text-xs font-semibold text-white">
                  5. Certificación Estado Jurídico / Recibo IPI (Opcional)
                </label>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => setDocEstadoJuridico(e.target.files?.[0] || null)}
                  className="text-xs text-gray-300 w-full"
                />
                {docEstadoJuridico && <p className="text-[11px] text-emerald-300">✓ {docEstadoJuridico.name}</p>}
              </div>

              <div className="p-4 bg-black/60 border border-[#E5D08F]/35 space-y-2">
                <label className="block text-xs font-semibold text-[#E5D08F]">
                  6. Carta / Autorización de Comercialización Firmada (Opcional si firmas digitalmente abajo)
                </label>
                <input
                  type="file"
                  accept=".pdf,image/*,.doc,.docx"
                  onChange={(e) => setDocAutorizacionFirmada(e.target.files?.[0] || null)}
                  className="text-xs text-gray-300 w-full"
                />
                {docAutorizacionFirmada && <p className="text-[11px] text-emerald-300">✓ {docAutorizacionFirmada.name}</p>}
              </div>
            </div>

            {/* Digital Commercialization Authorization */}
            <div className="p-5 bg-[#12100a] border border-[#E5D08F]/45 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#E5D08F] font-bold text-xs uppercase tracking-wider">
                  <FaShieldAlt className="w-4 h-4" /> Autorización Digital de Comercialización — Punta Cana Investments (PCI)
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
                <label className="block text-[11px] uppercase text-gray-400">Modalidad de Comercialización *</label>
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
                        Con Exclusividad
                      </span>
                      <span className={`w-3.5 h-3.5 rounded-full border ${mandateType === "exclusive" ? "bg-[#E5D08F] border-[#E5D08F]" : "border-white/40"}`} />
                    </div>
                    <p className="text-[11px] text-gray-400 mt-1">
                      Punta Cana Investments gestiona y promociona la propiedad en exclusiva con prioridad comercial durante la vigencia acordada.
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
                        Sin Exclusividad
                      </span>
                      <span className={`w-3.5 h-3.5 rounded-full border ${mandateType === "non_exclusive" ? "bg-[#E5D08F] border-[#E5D08F]" : "border-white/40"}`} />
                    </div>
                    <p className="text-[11px] text-gray-400 mt-1">
                      Autorización abierta: el propietario conserva libertad de promocionar o vender por otros canales simultáneamente.
                    </p>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase text-gray-400 mb-1">
                    Comisión a Pagar elegida por el Propietario * ({isMegaResort ? "2% a 5%" : "5% a 10%"})
                  </label>
                  <select
                    value={commissionPercent}
                    data-stage2-commission-select="true"
                    onChange={(e) => setCommissionPercent(e.target.value)}
                    className="w-full px-3 py-2.5 bg-black border border-[#E5D08F]/40 text-white text-xs font-semibold"
                  >
                    {commissionOptions.map((pct) => (
                      <option key={pct} value={pct}>
                        {pct}% de comisión sobre el precio de cierre
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-gray-400 mt-1">
                    {isMegaResort
                      ? "Aplicable a Resort / Hotel superior a US$100,000,000 (desde 2% hasta 5%)."
                      : "Aplicable a propiedades y proyectos estándar (desde 5% hasta 10%). Para Resorts > US$100M el rango baja automáticamente a 2%–5%."}
                  </p>
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-gray-400 mb-1">Vigencia de la Autorización (Meses)</label>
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
                  <label className="block text-[11px] uppercase text-gray-400 mb-1">Nombre Completo del Firmante *</label>
                  <input
                    type="text"
                    required
                    value={signerName}
                    onChange={(e) => setSignerName(e.target.value)}
                    className="w-full px-3 py-2 bg-black border border-white/20 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-gray-400 mb-1">Cédula / Pasaporte / RNC del Firmante</label>
                  <input
                    type="text"
                    value={signerIdNumber}
                    onChange={(e) => setSignerIdNumber(e.target.value)}
                    placeholder="Opcional si ya lo indicaste en KYC"
                    className="w-full px-3 py-2 bg-black border border-white/20 text-white text-xs"
                  />
                </div>
              </div>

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
                  Autorizo formalmente a <strong>Punta Cana Investments (PCI)</strong> a promocionar, publicar en su catálogo de ventas/rentas y presentar ante potenciales compradores o inquilinos la propiedad descrita bajo las condiciones indicadas, generando comprobante digital con fecha, hora e IP en bóveda cifrada.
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
              ← Anterior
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
              Siguiente Paso →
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
                  <FaSpinner className="w-4 h-4 animate-spin" /> Cifrando y Enviando...
                </>
              ) : (
                <>
                  <FaLock className="w-3.5 h-3.5" /> Enviar Expediente Completo, KYC y Autorización
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
