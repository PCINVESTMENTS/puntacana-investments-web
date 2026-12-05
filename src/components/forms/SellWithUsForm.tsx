"use client";

import React, { useEffect, useState } from "react";
import { FaCamera, FaCheckCircle, FaSpinner, FaTrash, FaShieldAlt, FaBuilding } from "react-icons/fa";
import { compressImageFile, formatBytesCompact } from "@/lib/clientImageCompress";

interface LocationOption {
  slug: string;
  label_es: string;
  label_en: string;
  label_fr: string;
}

interface PropertyTypeOption {
  key: string;
  label_es: string;
  label_en: string;
  label_fr: string;
  category?: string;
}

interface SellWithUsFormProps {
  lang: string;
  initialLocations?: LocationOption[];
  initialPropertyTypes?: PropertyTypeOption[];
}

const DEFAULT_LOCATIONS: LocationOption[] = [
  { slug: "capcana", label_es: "Cap Cana", label_en: "Cap Cana", label_fr: "Cap Cana" },
  { slug: "puntacana", label_es: "Punta Cana", label_en: "Punta Cana", label_fr: "Punta Cana" },
  { slug: "puntacana-resort", label_es: "Punta Cana Resort & Club", label_en: "Punta Cana Resort & Club", label_fr: "Punta Cana Resort & Club" },
  { slug: "bavaro", label_es: "Bávaro", label_en: "Bavaro", label_fr: "Bávaro" },
  { slug: "vistacana", label_es: "Vista Cana", label_en: "Vista Cana", label_fr: "Vista Cana" },
  { slug: "miches", label_es: "Miches", label_en: "Miches", label_fr: "Miches" },
  { slug: "whitesands", label_es: "White Sands", label_en: "White Sands", label_fr: "White Sands" },
  { slug: "uveroalto", label_es: "Uvero Alto", label_en: "Uvero Alto", label_fr: "Uvero Alto" },
  { slug: "cabezadetoro", label_es: "Cabeza de Toro", label_en: "Cabeza de Toro", label_fr: "Cabeza de Toro" },
  { slug: "laromana", label_es: "La Romana", label_en: "La Romana", label_fr: "La Romana" },
  { slug: "casacampo", label_es: "Casa de Campo", label_en: "Casa de Campo", label_fr: "Casa de Campo" },
  { slug: "other", label_es: "Otros (escribir ubicación)", label_en: "Other (specify location)", label_fr: "Autre (préciser le lieu)" },
];

const DEFAULT_TYPES: PropertyTypeOption[] = [
  { key: "villa", label_es: "Villa", label_en: "Villa", label_fr: "Villa" },
  { key: "condo", label_es: "Apartamento / Condo", label_en: "Apartment / Condo", label_fr: "Appartement / Condo" },
  { key: "penthouse", label_es: "Penthouse", label_en: "Penthouse", label_fr: "Penthouse" },
  { key: "townhouse", label_es: "Townhouse", label_en: "Townhouse", label_fr: "Maison de Ville" },
  { key: "land", label_es: "Terreno / Solar", label_en: "Land / Lot", label_fr: "Terrain / Parcelle" },
  { key: "commercial", label_es: "Comercial / Local", label_en: "Commercial", label_fr: "Commercial" },
  { key: "condohotel", label_es: "Condohotel", label_en: "Condo-Hotel", label_fr: "Condo-Hôtel" },
  { key: "resorts", label_es: "Resort / Hotel", label_en: "Resort / Hotel", label_fr: "Resort / Hôtel" },
];

export default function SellWithUsForm({
  lang,
  initialLocations,
  initialPropertyTypes,
}: SellWithUsFormProps) {
  const isEn = lang === "en";
  const isFr = lang === "fr";
  const pickLabel = (item: { label_es: string; label_en: string; label_fr: string }) =>
    isEn ? item.label_en : isFr ? item.label_fr : item.label_es;

  const [locations, setLocations] = useState<LocationOption[]>(
    initialLocations && initialLocations.length > 0 ? initialLocations : DEFAULT_LOCATIONS
  );
  const [propertyTypes, setPropertyTypes] = useState<PropertyTypeOption[]>(
    initialPropertyTypes && initialPropertyTypes.length > 0 ? initialPropertyTypes : DEFAULT_TYPES
  );

  // Form fields
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerRole, setOwnerRole] = useState("owner");
  const [operationType, setOperationType] = useState("sale");
  const [propertyType, setPropertyType] = useState("villa");
  const [locationKey, setLocationKey] = useState("capcana");
  const [locationCustom, setLocationCustom] = useState("");
  const [estimatedPrice, setEstimatedPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [bedrooms, setBedrooms] = useState("");
  const [bathroomsText, setBathroomsText] = useState("");
  const [areaSqm, setAreaSqm] = useState("");
  const [lotSizeSqm, setLotSizeSqm] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [photos, setPhotos] = useState<{ file: File; previewUrl: string; category: string }[]>([]);
  const [honeypot, setHoneypot] = useState("");

  const isLand = propertyType === "land";
  const photoCategoryOptions = isLand
    ? isEn
      ? ["Aerial / Drone View", "Front / Access / Beachfront", "Surroundings / Boundaries", "Other View / Map"]
      : isFr
      ? ["Vue Aérienne / Drone", "Façade / Accès / Plage", "Environnement / Limites", "Autre Vue / Plan"]
      : ["Vista Aérea / Dron", "Frente / Acceso / Playa", "Entorno y Linderos", "Otra Vista / Plano"]
    : isEn
    ? ["Exterior / Facade", "Interior (Living / Main Area)", "Interior (Bedrooms / Kitchen / Baths)", "Exterior / Pool / Amenities", "Aerial / View", "Other View"]
    : isFr
    ? ["Extérieur / Façade", "Intérieur (Salon / Principal)", "Intérieur (Chambres / Cuisine)", "Extérieur / Piscine / Commodités", "Vue Aérienne", "Autre Vue"]
    : ["Exterior / Fachada", "Interior (Sala / Área Principal)", "Interior (Hab. / Cocina / Baños)", "Exterior / Piscina / Amenidades", "Vista Aérea / Entorno", "Otra Vista"];

  const [submitting, setSubmitting] = useState(false);
  const [optimizingPhotos, setOptimizingPhotos] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    fetch("/api/property-intake/metadata", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.locations?.length) setLocations(data.locations);
        if (data?.property_types?.length) setPropertyTypes(data.property_types);
      })
      .catch(() => {});
  }, []);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = "";
    if (selected.length === 0) return;
    setErrorMsg("");
    const remaining = 8 - photos.length;
    if (remaining <= 0) {
      setErrorMsg(
        isEn
          ? "Maximum 8 photos allowed in this initial evaluation (you can add up to 16 more in Step 2)."
          : isFr
          ? "Maximum 8 photos autorisées à cette étape (vous pourrez en ajouter 16 autres à l'étape 2)."
          : "Máximo 8 fotos en esta evaluación inicial (en el Paso 2 podrás agregar hasta 16 adicionales)."
      );
      return;
    }
    const baseIdx = photos.length;
    const slice = selected.slice(0, remaining);
    setOptimizingPhotos(true);
    try {
      const optimizedFiles = await Promise.all(
        slice.map((file) =>
          compressImageFile(file, {
            maxDimension: 1600,
            quality: 0.78,
            maxTargetBytes: 340 * 1024,
          })
        )
      );
      const toAdd = optimizedFiles.map((file, i) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        category: photoCategoryOptions[(baseIdx + i) % photoCategoryOptions.length],
      }));
      setPhotos((prev) => [...prev, ...toAdd]);
    } finally {
      setOptimizingPhotos(false);
    }
  };

  const updatePhotoCategory = (idx: number, category: string) => {
    setPhotos((prev) => prev.map((p, i) => (i === idx ? { ...p, category } : p)));
  };

  const removePhoto = (idx: number) => {
    setPhotos((prev) => {
      const next = [...prev];
      const [removed] = next.splice(idx, 1);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (locationKey === "other" && !locationCustom.trim()) {
      setErrorMsg(
        isEn
          ? "Please write the exact destination/location of your property."
          : isFr
          ? "Veuillez préciser le lieu exact de votre propriété."
          : "Por favor escribe la ubicación exacta de tu propiedad."
      );
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("lang", lang);
      fd.append("owner_name", ownerName.trim());
      fd.append("owner_email", ownerEmail.trim());
      fd.append("owner_phone", ownerPhone.trim());
      fd.append("owner_role", ownerRole);
      fd.append("operation_type", operationType);
      fd.append("property_type", propertyType);
      fd.append("location_key", locationKey);
      fd.append("location_custom", locationCustom.trim());
      fd.append("estimated_price", estimatedPrice.trim());
      fd.append("currency", currency);
      if (bedrooms.trim()) fd.append("bedrooms", bedrooms.trim());
      if (bathroomsText.trim()) fd.append("bathrooms_text", bathroomsText.trim());
      if (areaSqm.trim()) fd.append("area_sqm", areaSqm.trim());
      if (lotSizeSqm.trim()) fd.append("lot_size_sqm", lotSizeSqm.trim());
      fd.append("short_description", shortDescription.trim());
      fd.append("website_url_confirm", honeypot);
      photos.forEach((p) => fd.append("photos", p.file));
      fd.append("photo_categories", JSON.stringify(photos.map((p) => p.category)));

      const res = await fetch("/api/property-intake/stage1", {
        method: "POST",
        body: fd,
      });
      if (res.status === 413) {
        throw new Error(
          isEn
            ? "The combined file size is too large. Please try fewer photos or wait a moment while photos finish optimizing."
            : isFr
            ? "La taille totale des fichiers est trop élevée. Veuillez réessayer avec moins de photos."
            : "El peso total de las fotos excede el límite permitido. Intenta con fotos más ligeras o menos fotos en este primer paso."
        );
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Error HTTP ${res.status}`);
      }
      setResult(data);
    } catch (err: any) {
      setErrorMsg(err?.message || "No se pudo enviar la solicitud.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result?.intake) {
    const intake = result.intake;
    return (
      <div
        data-sell-stage1-success="true"
        className="bg-[#0e0e0e] border border-[#E5D08F]/40 p-8 sm:p-10 text-center space-y-5 shadow-2xl"
      >
        <div className="w-16 h-16 rounded-full bg-[#E5D08F]/15 border border-[#E5D08F] flex items-center justify-center mx-auto text-[#E5D08F]">
          <FaCheckCircle className="w-8 h-8" />
        </div>
        <h3 className="text-2xl sm:text-3xl font-serif text-white">
          {isEn
            ? "Property Evaluation Request Received"
            : isFr
            ? "Demande d'Évaluation Reçue"
            : "¡Solicitud de Captación Recibida!"}
        </h3>
        <div className="inline-flex flex-wrap items-center justify-center gap-2">
          <span className="px-4 py-1.5 rounded-full bg-[#E5D08F]/15 border border-[#E5D08F]/50 text-[#E5D08F] font-mono text-sm font-bold">
            {intake.intake_code}
          </span>
          {intake.crm_inquiry_code && (
            <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-gray-300 font-mono text-xs">
              CRM: {intake.crm_inquiry_code}
            </span>
          )}
        </div>
        <p className="text-gray-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
          {isEn
            ? `Thank you, ${intake.owner_name}. Our acquisitions team will review your property in ${intake.location_label} (${(intake.stage1_photos || []).length} photos). If selected for our catalog, we will send you a private secure link to complete the full property profile, KYC due diligence, and commercialization authorization.`
            : isFr
            ? `Merci ${intake.owner_name}. Notre équipe examinera votre bien à ${intake.location_label} (${(intake.stage1_photos || []).length} photos). S'il correspond à notre catalogue, nous vous enverrons un lien privé sécurisé pour compléter la fiche et le dossier KYC.`
            : `Gracias, ${intake.owner_name}. Nuestro equipo comercial evaluará tu propiedad en ${intake.location_label} (${(intake.stage1_photos || []).length} fotos recibidas). Si califica para nuestro catálogo, te enviaremos un enlace privado seguro para completar la ficha técnica completa, la debida diligencia (KYC) y la autorización de comercialización.`}
        </p>
        {result.email_sent && (
          <p className="text-xs text-gray-400 italic">
            {isEn
              ? "Please also check your Spam / Junk folder for our confirmation email."
              : isFr
              ? "Veuillez également vérifier votre dossier Spam / Courriers indésirables."
              : "Por favor, revise también su bandeja de correo no deseado (Spam)."}
          </p>
        )}
      </div>
    );
  }

  const isLandOrCommercial = propertyType === "land" || propertyType === "commercial";

  return (
    <form
      onSubmit={handleSubmit}
      data-sell-stage1-form="true"
      className="bg-[#0e0e0e] border border-white/10 p-6 sm:p-10 space-y-8 shadow-2xl"
    >
      {/* Anti-spam honeypot */}
      <input
        type="text"
        name="website_url_confirm"
        value={honeypot}
        readOnly
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        spellCheck={false}
        data-lpignore="true"
        data-1p-ignore="true"
        data-bwignore="true"
        className="hidden"
        aria-hidden="true"
      />

      {errorMsg && (
        <div className="p-4 bg-red-950/60 border border-red-500/50 text-red-200 text-sm">
          {errorMsg}
        </div>
      )}

      {/* 1. Datos de contacto */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5D08F] border-b border-white/10 pb-2">
          1. {isEn ? "Owner / Contact Details" : isFr ? "Coordonnées du Propriétaire" : "Datos del Propietario o Contacto"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
              {isEn ? "Full Name *" : isFr ? "Nom Complet *" : "Nombre Completo *"}
            </label>
            <input
              type="text"
              required
              name="owner_name"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder={isEn ? "e.g. Roberto Morales" : "Ej. Roberto Morales"}
              className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
            />
          </div>
          <div>
            <label htmlFor="sell-owner-role" className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
              {isEn ? "Role *" : isFr ? "Qualité *" : "Calidad *"}
            </label>
            <select
              id="sell-owner-role"
              name="owner_role"
              aria-label={isEn ? "Role" : isFr ? "Qualité" : "Calidad"}
              value={ownerRole}
              onChange={(e) => setOwnerRole(e.target.value)}
              className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
            >
              <option value="owner">{isEn ? "Direct Owner" : isFr ? "Propriétaire Direct" : "Propietario Directo"}</option>
              <option value="representative">{isEn ? "Authorized Representative" : isFr ? "Représentant Autorisé" : "Representante Autorizado"}</option>
              <option value="broker">{isEn ? "Developer / Co-Broker" : isFr ? "Promoteur / Co-Courtier" : "Desarrollador / Broker"}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
              {isEn ? "Email *" : isFr ? "E-mail *" : "Correo Electrónico *"}
            </label>
            <input
              type="email"
              required
              name="owner_email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              placeholder="propietario@correo.com"
              className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
              {isEn ? "WhatsApp / Phone *" : isFr ? "WhatsApp / Téléphone *" : "WhatsApp / Teléfono *"}
            </label>
            <input
              type="tel"
              required
              name="owner_phone"
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(e.target.value)}
              placeholder="+1 809 000 0000"
              className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
            />
          </div>
        </div>
      </div>

      {/* 2. Datos básicos del inmueble */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5D08F] border-b border-white/10 pb-2 flex items-center gap-2">
          <FaBuilding aria-hidden="true" className="w-3.5 h-3.5" />
          2. {isEn ? "Property Summary & Destination" : isFr ? "Résumé du Bien & Destination" : "Resumen de la Propiedad y Destino"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="sell-operation-type" className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
              {isEn ? "Operation *" : isFr ? "Opération *" : "Operación *"}
            </label>
            <select
              id="sell-operation-type"
              name="operation_type"
              aria-label={isEn ? "Operation" : isFr ? "Opération" : "Operación"}
              value={operationType}
              onChange={(e) => setOperationType(e.target.value)}
              className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
            >
              <option value="sale">{isEn ? "For Sale" : isFr ? "À Vendre" : "Venta"}</option>
              <option value="rent">{isEn ? "For Rent" : isFr ? "À Louer" : "Renta"}</option>
              <option value="both">{isEn ? "Sale & Rent" : isFr ? "Vente et Location" : "Venta y Renta"}</option>
            </select>
          </div>

          <div>
            <label htmlFor="sell-property-type" className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
              {isEn ? "Property Type *" : isFr ? "Typologie *" : "Tipo de Propiedad *"}
            </label>
            <select
              id="sell-property-type"
              name="property_type"
              aria-label={isEn ? "Property Type" : isFr ? "Typologie" : "Tipo de Propiedad"}
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
            >
              {propertyTypes.map((t) => (
                <option key={t.key} value={t.key}>
                  {pickLabel(t)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sell-location-key" className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
              {isEn ? "Destination / Location *" : isFr ? "Destination / Lieu *" : "Ubicación / Destino *"}
            </label>
            <select
              id="sell-location-key"
              name="location_key"
              aria-label={isEn ? "Destination / Location" : isFr ? "Destination / Lieu" : "Ubicación / Destino"}
              data-stage1-location-select="true"
              value={locationKey}
              onChange={(e) => setLocationKey(e.target.value)}
              className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
            >
              {locations.map((loc) => (
                <option key={loc.slug} value={loc.slug}>
                  {pickLabel(loc)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Campo libre cuando selecciona "Otros" */}
        {locationKey === "other" && (
          <div className="p-4 bg-[#E5D08F]/10 border border-[#E5D08F]/40">
            <label className="block text-xs uppercase tracking-wider text-[#E5D08F] font-semibold mb-1.5">
              {isEn
                ? "Write the exact location / destination *"
                : isFr
                ? "Précisez la localisation exacte *"
                : "Escribe la ubicación / destino exacto *"}
            </label>
            <input
              type="text"
              required
              name="location_custom"
              data-stage1-location-custom="true"
              value={locationCustom}
              onChange={(e) => setLocationCustom(e.target.value)}
              placeholder={
                isEn
                  ? "e.g. Las Terrenas, Samaná / Bayahibe / Jarabacoa..."
                  : "Ej. Las Terrenas, Samaná / Bayahibe / Juan Dolio / Sosúa..."
              }
              className="w-full px-4 py-3 bg-black border border-[#E5D08F]/50 text-white text-sm outline-none"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
              {isEn ? "Estimated Price" : isFr ? "Prix Estimé" : "Precio Estimado"}
            </label>
            <div className="flex gap-2">
              <select
                aria-label={isEn ? "Currency" : isFr ? "Devise" : "Moneda"}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-24 px-2 py-3 bg-black border border-white/15 text-white text-sm outline-none"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="DOP">DOP</option>
              </select>
              <input
                type="number"
                min="0"
                step="any"
                name="estimated_price"
                value={estimatedPrice}
                onChange={(e) => setEstimatedPrice(e.target.value)}
                placeholder="Ej. 850000"
                className="flex-1 px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
              />
            </div>
          </div>

          {!isLandOrCommercial && (
            <>
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  {isEn ? "Bedrooms" : isFr ? "Chambres" : "Habitaciones"}
                </label>
                <input
                  type="number"
                  min="0"
                  name="bedrooms"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  placeholder="Ej. 4"
                  className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  {isEn ? "Bathrooms" : isFr ? "Salles de bain" : "Baños"}
                </label>
                <input
                  type="text"
                  name="bathrooms_text"
                  value={bathroomsText}
                  onChange={(e) => setBathroomsText(e.target.value)}
                  placeholder="Ej. 4.5"
                  className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
              {propertyType === "land"
                ? isEn
                  ? "Total Land Area (m²)"
                  : "Área Total Terreno (m²)"
                : isEn
                ? "Construction Area (m²)"
                : "Área Construcción (m²)"}
            </label>
            <input
              type="number"
              min="0"
              step="any"
              name="area_sqm"
              value={areaSqm}
              onChange={(e) => setAreaSqm(e.target.value)}
              placeholder="Ej. 420"
              className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
            />
          </div>

          {propertyType !== "condo" && (
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                {isEn ? "Lot Size (m²)" : isFr ? "Terrain (m²)" : "Solar / Terreno (m²)"}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                name="lot_size_sqm"
                value={lotSizeSqm}
                onChange={(e) => setLotSizeSqm(e.target.value)}
                placeholder="Ej. 950"
                className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
            {isEn ? "Brief Description & Highlights" : isFr ? "Description & Points Forts" : "Descripción Breve / Puntos Destacados"}
          </label>
          <textarea
            rows={3}
            name="short_description"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder={
              isEn
                ? "Residential name, ocean/golf view, furnished, CONFOTUR, title status..."
                : "Residencial, vista al mar o golf, amueblada, CONFOTUR, estado del título..."
            }
            className="w-full px-4 py-3 bg-black border border-white/15 focus:border-[#E5D08F] text-white text-sm outline-none"
          />
        </div>
      </div>

      {/* 3. Fotos (4 o más: exterior/interior o vista aérea/otras si es terreno) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5D08F] flex items-center gap-2">
            <FaCamera aria-hidden="true" className="w-3.5 h-3.5" />
            3.{" "}
            {isLand
              ? isEn
                ? "Land Photos (4+ Recommended: Aerial & Surroundings)"
                : isFr
                ? "Photos du Terrain (4+ : Vue Aérienne & Autres)"
                : "Fotos del Terreno (4 o más: Vista Aérea y Otras)"
              : isEn
              ? "Property Photos (4+ Recommended: Exterior & Interior)"
              : isFr
              ? "Photos du Bien (4+ : Extérieur & Intérieur)"
              : "Fotos de la Propiedad (4 o más: Exterior e Interior)"}
          </h2>
          <span className="text-xs text-gray-400 font-mono">{photos.length} / 8</span>
        </div>

        {/* Dynamic photo guidance box */}
        <div
          data-stage1-photo-guidance={isLand ? "land" : "property"}
          className="p-4 bg-[#12100a] border border-[#E5D08F]/35 space-y-2.5 text-xs"
        >
          <p className="text-[#E5D08F] font-semibold">
            {isLand
              ? isEn
                ? "Recommended shots for Land / Lots (4 or more photos):"
                : isFr
                ? "Vues recommandées pour Terrains / Parcelles (4 photos ou plus) :"
                : "Fotos requeridas / recomendadas para Terrenos o Solares (4 imágenes o más):"
              : isEn
              ? "Recommended shots for Built Properties (4 or more photos — Exterior & Interior):"
              : isFr
              ? "Vues recommandées (4 photos ou plus — Extérieur et Intérieur) :"
              : "Fotos requeridas / recomendadas (4 imágenes o más — Exterior e Interior de la propiedad):"}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px] text-gray-200">
            {photoCategoryOptions.slice(0, 4).map((slot, idx) => (
              <div key={slot} className="px-2.5 py-1.5 bg-black/70 border border-white/10 flex items-center gap-1.5">
                <span className="text-[#E5D08F] font-mono font-bold">#{idx + 1}</span>
                <span className="truncate">{slot}</span>
              </div>
            ))}
          </div>
        </div>

        <label className="block border border-dashed border-[#E5D08F]/40 hover:border-[#E5D08F] bg-black/60 p-6 text-center cursor-pointer transition-colors">
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={photos.length >= 8}
            onChange={handlePhotoSelect}
            data-stage1-photos-input="true"
            className="hidden"
          />
          <FaCamera className="w-6 h-6 text-[#E5D08F] mx-auto mb-2" />
          <p className="text-sm text-white font-medium">
            {optimizingPhotos
              ? isEn
                ? "Optimizing photos for fast upload..."
                : isFr
                ? "Optimisation des photos pour un envoi rapide..."
                : "Optimizando fotos para envío rápido..."
              : photos.length >= 8
              ? isEn
                ? "Maximum of 8 photos reached for Step 1"
                : "Límite de 8 fotos alcanzado en el Paso 1"
              : isLand
              ? isEn
                ? "Click to upload 4 or more photos: Aerial / Drone view, Frontage, Boundaries & Other views"
                : isFr
                ? "Cliquez pour ajouter 4+ photos : Vue aérienne, Accès, Limites & Autres"
                : "Haz clic para subir 4 o más fotos: Vista aérea / dron, frente, linderos y otras vistas"
              : isEn
              ? "Click to upload 4 or more photos of the Exterior and Interior of the property"
              : isFr
              ? "Cliquez pour ajouter 4+ photos de l'Extérieur et de l'Intérieur du bien"
              : "Haz clic para subir 4 o más fotos del Exterior y del Interior de la propiedad"}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {photos.length > 0
              ? `${photos.length} ${isEn ? "photos ready" : isFr ? "photos prêtes" : "fotos listas"} (${formatBytesCompact(
                  photos.reduce((acc, p) => acc + (p.file?.size || 0), 0)
                )}) · ${
                  isEn
                    ? "Auto-optimized HD for instant upload"
                    : isFr
                    ? "Optimisées HD pour un envoi instantané"
                    : "Optimizadas en HD para envío instantáneo"
                }`
              : isEn
              ? "JPG, PNG, WEBP, HEIC (up to 8 now + up to 16 more in Step 2). Auto-optimized HD for fast upload."
              : "JPG, PNG, WEBP, HEIC (hasta 8 en este paso + hasta 16 adicionales en el Paso 2). Se optimizan en HD automáticamente."}
          </p>
        </label>

        {photos.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {photos.map((p, idx) => (
              <div key={idx} className="border border-white/15 bg-black flex flex-col overflow-hidden">
                <div className="relative group aspect-[4/3] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.previewUrl} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(idx)}
                    className="absolute top-1.5 right-1.5 p-1.5 bg-black/80 hover:bg-red-600 text-white rounded text-xs"
                    title="Quitar foto"
                  >
                    <FaTrash className="w-3 h-3" />
                  </button>
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/75 text-[10px] text-[#E5D08F] font-mono">
                    #{idx + 1}
                  </span>
                </div>
                <select
                  value={p.category}
                  onChange={(e) => updatePhotoCategory(idx, e.target.value)}
                  aria-label={`Categoría foto ${idx + 1}`}
                  className="w-full px-2 py-1.5 bg-[#121212] border-t border-white/10 text-[11px] text-[#E5D08F] outline-none"
                >
                  {photoCategoryOptions.map((opt) => (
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

      <div className="p-4 bg-white/[0.03] border border-white/10 flex items-start gap-3 text-xs text-gray-400">
        <FaShieldAlt className="w-4 h-4 text-[#E5D08F] shrink-0 mt-0.5" />
        <span>
          {isEn
            ? "Confidential 2-step process: Once our team evaluates your property and confirms interest, we will send you a private secure link to submit full specs, owner KYC due diligence, and commercialization authorization."
            : "Proceso confidencial en 2 pasos: una vez que evaluemos tu propiedad y confirmemos interés, te enviaremos un enlace privado seguro para completar todas las características, la debida diligencia (KYC) y la autorización de comercialización."}
        </span>
      </div>

      <button
        type="submit"
        disabled={submitting || optimizingPhotos}
        data-stage1-submit-btn="true"
        className="w-full py-4 bg-[#E5D08F] hover:bg-[#d8be73] disabled:opacity-50 text-black font-bold text-xs sm:text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        {submitting ? (
          <>
            <FaSpinner className="w-4 h-4 animate-spin" />
            <span>{isEn ? "Submitting..." : isFr ? "Envoi en cours..." : "Enviando solicitud..."}</span>
          </>
        ) : (
          <span>
            {isEn
              ? "Submit Property for Evaluation"
              : isFr
              ? "Soumettre Mon Bien pour Évaluation"
              : "Enviar Propiedad para Evaluación"}
          </span>
        )}
      </button>
    </form>
  );
}
