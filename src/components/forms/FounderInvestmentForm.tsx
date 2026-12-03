'use client';

import { useState, useRef } from 'react';
import {
    FaHome,
    FaChartLine,
    FaCheckCircle,
    FaSpinner,
    FaPaperPlane,
    FaExclamationTriangle,
    FaBuilding,
    FaLayerGroup,
    FaCrown,
    FaShieldAlt,
} from 'react-icons/fa';
import { motion } from 'framer-motion';

interface FounderInvestmentFormProps {
    dict: Record<string, any>;
    lang: string;
}

interface FounderSubmitState {
    success: boolean;
    message: string;
    sequence_number?: string;
    deduplicated?: boolean;
    sandbox_isolated?: boolean;
    email_sent?: boolean;
    canRetry?: boolean;
}

const initialState: FounderSubmitState = {
    success: false,
    message: '',
};

const founderCopy = {
    es: {
        tabUnits: 'Lista de Espera VIP · Eco-Villas & Suites (2027)',
        tabUnitsSub: 'Operado por cadena hotelera de lujo · Concepto Wellness & Eco-Resort · 6%–12% anual',
        tabCapital: 'Socio de Capital · Desarrollo Global',
        tabCapitalSub: 'Participación estratégica desde la fase de conceptualización y diseño',
        unitTypeLabel: '1. ¿Qué tipología de propiedad deseas priorizar?',
        unitTypes: [
            { id: 'villa_1hab', label: 'Eco-Villa 1 Habitación', tag: 'Santuario Privado A-Frame · Piscina Propia' },
            { id: 'villa_2hab', label: 'Eco-Villa 2 Habitaciones', tag: 'Equilibrio Ideal · Escapada Wellness & Alta Renta' },
            { id: 'villa_3hab', label: 'Eco-Villa 3 Habitaciones', tag: 'Residencia Insignia · Máxima Amplitud & Plusvalía' },
            { id: 'suite_hotelera', label: 'Suite Hotelera (Tipo Apartamento)', tag: 'Boutique Hotel · Operación 5 Estrellas Llave en Mano' },
            { id: 'mixto', label: 'Combinación (Eco-Villas + Suites)', tag: 'Portafolio Patrimonial Diversificado' },
        ],
        unitCountLabel: '2. ¿Cuántas unidades deseas evaluar para tu inversión?',
        unitCounts: ['1 unidad', '2 unidades', '3 unidades', '4 a 5 unidades', '6+ unidades (Portafolio)'],
        budgetLabel: '3. Rango de inversión previsto (USD)',
        budgets: [
            'US$150,000 – US$185,000',
            'US$185,000 – US$235,000',
            'US$235,000 – US$300,000',
            'Más de US$300,000 (Múltiples unidades)',
        ],
        poolLabel: '4. ¿Deseas que la cadena hotelera de lujo gestione tu unidad bajo el concepto Wellness & Eco-Resort?',
        poolOptions: [
            { id: 'pool_hotelero', label: 'Sí · Pool Condo-Hotel (6%–12% anual estimado + 1 mes de uso al año)' },
            { id: 'uso_personal', label: 'Uso Personal / Santuario Residencial Privado' },
            { id: 'evaluar_ambas', label: 'Deseo asesoría privada para comparar ambas modalidades' },
        ],
        capitalTicketLabel: 'Rango de participación de capital estimada (USD)',
        capitalTickets: [
            'US$250,000 – US$500,000',
            'US$500,000 – US$1,000,000',
            'US$1,000,000 – US$2,500,000',
            'Más de US$2,500,000 (Institucional / Family Office)',
        ],
        fullName: 'Nombre Completo',
        fullNamePlaceholder: 'Ej. Carlos Mendoza',
        phone: 'WhatsApp / Teléfono Móvil',
        phonePlaceholder: '+1 (809) 000-0000',
        email: 'Correo Electrónico',
        emailPlaceholder: 'inversionista@correo.com',
        country: 'País de Residencia',
        countryPlaceholder: 'Ej. República Dominicana, Canadá, EE. UU., Francia...',
        message: 'Comentarios o Preguntas Adicionales (Opcional)',
        messagePlaceholder: 'Ej. Me interesa recibir precios Lista Cero y opciones frente al Río Mójica cuando abra ventas en 2027.',
        processing: 'Reservando tu lugar en la Lista de Espera VIP...',
        submitUnits: 'Asegurar Mi Acceso Prioritario — Lista de Espera 2027',
        submitCapital: 'Solicitar Dossier de Socio de Capital 2027',
        ctaTrust: 'Sin compromiso de compra hoy · Recibirás prioridad absoluta en la Lista de Precios Cero, selección de ubicación y plan 10% / 40% / 50% antes del lanzamiento público 2027.',
        retryBtn: 'Reintentar registro sin duplicar',
        successTitle: '¡Tu Lugar en la Lista de Espera VIP 2027 Está Confirmado!',
        dedupTitle: 'Ya Estás Registrado en la Lista VIP (Sin Duplicar)',
        refLabel: 'Código Prioritario:',
        localNotice: 'Vista previa local: registro guardado en buzón interno sin enviar correos externos.',
        prodEmailNotice: 'Te hemos enviado un correo de confirmación con tu código prioritario. Revisa Spam si no lo ves en tu bandeja.',
        networkError: 'Se interrumpió la conexión antes de confirmar. Puedes reintentar de forma segura sin duplicar tu solicitud.',
        back: 'Registrar otra preferencia',
    },
    en: {
        tabUnits: 'VIP Waitlist · Eco-Villas & Suites (2027)',
        tabUnitsSub: 'Operated by a Luxury Hotel Brand · Wellness & Eco-Resort Concept · 6%–12%/yr',
        tabCapital: 'Capital Partner · Master Development',
        tabCapitalSub: 'Direct equity participation during conceptualization & design phase',
        unitTypeLabel: '1. Which property typology would you like to prioritize?',
        unitTypes: [
            { id: 'villa_1hab', label: '1-Bedroom Eco-Villa', tag: 'Private A-Frame Sanctuary · Plunge Pool' },
            { id: 'villa_2hab', label: '2-Bedroom Eco-Villa', tag: 'Signature Wellness Retreat & Strong Yield' },
            { id: 'villa_3hab', label: '3-Bedroom Eco-Villa', tag: 'Flagship Estate · Space & Appreciation' },
            { id: 'suite_hotelera', label: 'Hotel Suite (Apartment Style)', tag: 'Boutique Hotel · Turnkey 5-Star Operation' },
            { id: 'mixto', label: 'Portfolio Mix (Eco-Villas + Suites)', tag: 'Diversified Multi-Unit Strategy' },
        ],
        unitCountLabel: '2. How many units would you like to reserve priority for?',
        unitCounts: ['1 unit', '2 units', '3 units', '4 to 5 units', '6+ units (Portfolio)'],
        budgetLabel: '3. Estimated investment range (USD)',
        budgets: [
            'US$150,000 – US$185,000',
            'US$185,000 – US$235,000',
            'US$235,000 – US$300,000',
            'US$300,000+ (Multiple units)',
        ],
        poolLabel: '4. Would you like the luxury hotel brand to manage your unit under the Wellness & Eco-Resort Hotel Pool?',
        poolOptions: [
            { id: 'pool_hotelero', label: 'Yes · Condo-Hotel Pool (6%–12% est. annual return + 1 month/yr use)' },
            { id: 'uso_personal', label: 'Personal Wellness Sanctuary / Residential Use' },
            { id: 'evaluar_ambas', label: 'I want private advisory to compare both options' },
        ],
        capitalTicketLabel: 'Estimated capital participation range (USD)',
        capitalTickets: [
            'US$250,000 – US$500,000',
            'US$500,000 – US$1,000,000',
            'US$1,000,000 – US$2,500,000',
            'US$2,500,000+ (Institutional / Family Office)',
        ],
        fullName: 'Full Name',
        fullNamePlaceholder: 'e.g. Michael Carter',
        phone: 'WhatsApp / Mobile Phone',
        phonePlaceholder: '+1 (305) 000-0000',
        email: 'Email Address',
        emailPlaceholder: 'investor@email.com',
        country: 'Country of Residence',
        countryPlaceholder: 'e.g. United States, Canada, UK, Dominican Republic...',
        message: 'Additional Comments or Questions (Optional)',
        messagePlaceholder: 'e.g. Interested in riverfront villas and Phase Zero founder pricing ahead of the 2027 sales launch.',
        processing: 'Securing your 2027 VIP Waitlist spot...',
        submitUnits: 'Secure My Priority Spot — 2027 VIP Waitlist',
        submitCapital: 'Request 2027 Capital Partner Dossier',
        ctaTrust: 'Zero commitment today · Priority access to Phase Zero pricing (est. US$150k–$300k), Masterplan selection, and 10% / 40% / 50% payment terms before public 2027 launch.',
        retryBtn: 'Retry Safely (No Duplicate)',
        successTitle: 'Your 2027 VIP Waitlist Spot Is Confirmed!',
        dedupTitle: 'Already Registered on the VIP Waitlist (No Duplicate)',
        refLabel: 'Priority Code:',
        localNotice: 'Local preview mode: saved in internal sandbox inbox without sending external emails.',
        prodEmailNotice: 'We sent a confirmation email with your priority code. Check Spam if you do not see it.',
        networkError: 'Network response was lost before confirmation. You can retry safely without creating duplicates.',
        back: 'Register another inquiry',
    },
    fr: {
        tabUnits: 'Liste d\'Attente VIP · Éco-Villas & Suites (2027)',
        tabUnitsSub: 'Opéré par une chaîne hôtelière de luxe · Concept Wellness & Éco-Resort · 6%–12%/an',
        tabCapital: 'Partenaire en Capital · Développement Global',
        tabCapitalSub: 'Participation stratégique dès la phase de conception et design',
        unitTypeLabel: '1. Quelle typologie de propriété souhaitez-vous privilégier ?',
        unitTypes: [
            { id: 'villa_1hab', label: 'Éco-Villa 1 Chambre', tag: 'Sanctuaire A-Frame · Piscine Privée' },
            { id: 'villa_2hab', label: 'Éco-Villa 2 Chambres', tag: 'Retraite Wellness & Rendement Optimal' },
            { id: 'villa_3hab', label: 'Éco-Villa 3 Chambres', tag: 'Résidence Signature · Espace & Plus-Value' },
            { id: 'suite_hotelera', label: 'Suite Hôtelière (Type Appartement)', tag: 'Boutique-Hôtel · Gestion 5 Étoiles Clé en Main' },
            { id: 'mixto', label: 'Combinaison (Éco-Villas + Suites)', tag: 'Portefeuille Patrimonial Diversifié' },
        ],
        unitCountLabel: '2. Combien d\'unités souhaitez-vous envisager ?',
        unitCounts: ['1 unité', '2 unités', '3 unités', '4 à 5 unités', '6+ unités (Portefeuille)'],
        budgetLabel: '3. Budget d\'investissement estimé (USD)',
        budgets: [
            '150 000 $US – 185 000 $US',
            '185 000 $US – 235 000 $US',
            '235 000 $US – 300 000 $US',
            'Plus de 300 000 $US (Plusieurs unités)',
        ],
        poolLabel: '4. Souhaitez-vous confier votre unité à la chaîne hôtelière de luxe (concept Wellness & Éco-Resort) ?',
        poolOptions: [
            { id: 'pool_hotelero', label: 'Oui · Pool Condo-Hôtel (6%–12%/an estimé + 1 mois d\'usage/an)' },
            { id: 'uso_personal', label: 'Usage Personnel / Sanctuaire Résidentiel Privé' },
            { id: 'evaluar_ambas', label: 'Je souhaite un conseil privé pour comparer les deux options' },
        ],
        capitalTicketLabel: 'Fourchette de participation en capital estimée (USD)',
        capitalTickets: [
            '250 000 $US – 500 000 $US',
            '500 000 $US – 1 000 000 $US',
            '1 000 000 $US – 2 500 000 $US',
            'Plus de 2 500 000 $US (Institutionnel / Family Office)',
        ],
        fullName: 'Nom Complet',
        fullNamePlaceholder: 'Ex. Jean-François Tremblay',
        phone: 'WhatsApp / Téléphone Mobile',
        phonePlaceholder: '+1 (514) 000-0000 / +33 6 00 00 00 00',
        email: 'Adresse E-mail',
        emailPlaceholder: 'investisseur@courriel.com',
        country: 'Pays / Région de Résidence',
        countryPlaceholder: 'Ex. Québec (Canada), France, Martinique, Guadeloupe, Suisse...',
        message: 'Commentaires ou Questions (Optionnel)',
        messagePlaceholder: 'Ex. Intéressé par les prix Liste Zéro et les villas près de la rivière pour le lancement 2027.',
        processing: 'Réservation de votre place en Liste d\'Attente VIP 2027...',
        submitUnits: 'Réserver Ma Place Prioritaire — Liste d\'Attente 2027',
        submitCapital: 'Demander le Dossier Partenaire en Capital 2027',
        ctaTrust: 'Sans engagement aujourd\'hui · Priorité absolue sur la grille de prix Zéro (150k–300k $US), choix d\'emplacement et plan 10% / 40% / 50% avant le lancement public 2027.',
        retryBtn: 'Réessayer sans doublon',
        successTitle: 'Votre Place en Liste d\'Attente VIP 2027 est Confirmée !',
        dedupTitle: 'Déjà Inscrit sur la Liste VIP (Sans Doublon)',
        refLabel: 'Code Prioritaire :',
        localNotice: 'Mode prévisualisation locale : enregistré en boîte interne sans envoi externe.',
        prodEmailNotice: 'Un e-mail de confirmation avec votre code prioritaire vous a été envoyé.',
        networkError: 'Connexion interrompue avant confirmation. Vous pouvez réessayer sans risque de doublon.',
        back: 'Enregistrer une autre demande',
    },
};

function getOrCreateIdempotencyKey(email: string, modality: string): string {
    const cleanEmail = email.trim().toLowerCase();
    const storageKey = `pci_founder_idem::${cleanEmail}::${modality}`;
    try {
        const existing = sessionStorage.getItem(storageKey);
        if (existing) return existing;
        const created = `fnd-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        sessionStorage.setItem(storageKey, created);
        return created;
    } catch {
        return `fnd-${cleanEmail}-${modality}`;
    }
}

export default function FounderInvestmentForm({ lang }: FounderInvestmentFormProps) {
    const l = (lang === 'en' || lang === 'fr' ? lang : 'es') as 'es' | 'en' | 'fr';
    const c = founderCopy[l];

    const [selectedModality, setSelectedModality] = useState<'unidades' | 'capital'>('unidades');
    const [unitType, setUnitType] = useState<string>('villa_2hab');
    const [unitCount, setUnitCount] = useState<string>(c.unitCounts[0]);
    const [budgetRange, setBudgetRange] = useState<string>(c.budgets[1]);
    const [poolPreference, setPoolPreference] = useState<string>('pool_hotelero');
    const [capitalTicket, setCapitalTicket] = useState<string>(c.capitalTickets[0]);

    const [state, setState] = useState<FounderSubmitState>(initialState);
    const [isPending, setIsPending] = useState(false);
    const formRef = useRef<HTMLFormElement>(null);
    const inFlightRef = useRef(false);
    const pendingKeyRef = useRef<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (inFlightRef.current) return;
        inFlightRef.current = true;
        setIsPending(true);

        const formData = new FormData(e.currentTarget);
        const name = String(formData.get('name') || '').trim();
        const email = String(formData.get('email') || '').trim();
        const phone = String(formData.get('phone') || '').trim();
        const country = String(formData.get('country') || '').trim();
        const userMessage = String(formData.get('message') || '').trim();
        const modality = selectedModality;

        const selectedTypeObj = c.unitTypes.find((t) => t.id === unitType);
        const selectedPoolObj = c.poolOptions.find((p) => p.id === poolPreference);

        const structuredLines =
            modality === 'unidades'
                ? [
                      `[Lista de Espera VIP 2027 · Miches Eco-Resort]`,
                      `Tipología: ${selectedTypeObj?.label || unitType}`,
                      `Cantidad de unidades: ${unitCount}`,
                      `Presupuesto previsto: ${budgetRange}`,
                      `Modalidad Pool Hotelero Wellness: ${selectedPoolObj?.label || poolPreference}`,
                      ...(country ? [`País / Región: ${country}`] : []),
                      ...(userMessage ? [`Comentarios: ${userMessage}`] : []),
                  ]
                : [
                      `[Socio de Capital 2027 · Miches Eco-Resort]`,
                      `Ticket de capital estimado: ${capitalTicket}`,
                      ...(country ? [`País / Región: ${country}`] : []),
                      ...(userMessage ? [`Comentarios: ${userMessage}`] : []),
                  ];

        const composedMessage = structuredLines.join('\n');
        const idemKey = pendingKeyRef.current || getOrCreateIdempotencyKey(email, modality);
        pendingKeyRef.current = idemKey;

        try {
            const res = await fetch('/api/founder-leads', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Idempotency-Key': idemKey,
                },
                body: JSON.stringify({
                    name,
                    email,
                    phone,
                    country,
                    message: composedMessage,
                    modality,
                    unit_type: modality === 'unidades' ? selectedTypeObj?.label || unitType : '',
                    unit_count: modality === 'unidades' ? unitCount : '',
                    budget_range: modality === 'unidades' ? budgetRange : capitalTicket,
                    pool_preference: modality === 'unidades' ? selectedPoolObj?.label || poolPreference : '',
                    lang: l,
                    project_slug: 'miches-eco-resort',
                    idempotency_key: idemKey,
                }),
            });

            const data = await res.json().catch(() => ({}));
            if (res.ok && data?.success) {
                pendingKeyRef.current = null;
                setState({
                    success: true,
                    message: data.message || c.successTitle,
                    sequence_number: data.sequence_number,
                    deduplicated: Boolean(data.deduplicated),
                    sandbox_isolated: Boolean(data.sandbox_isolated),
                    email_sent: Boolean(data.email_sent),
                });
            } else {
                setState({
                    success: false,
                    message: data?.message || c.networkError,
                    canRetry: true,
                });
            }
        } catch {
            setState({
                success: false,
                message: c.networkError,
                canRetry: true,
            });
        } finally {
            inFlightRef.current = false;
            setIsPending(false);
        }
    };

    if (state.success) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                data-founder-confirmation="true"
                data-founder-deduplicated={state.deduplicated ? 'true' : 'false'}
                data-founder-sequence={state.sequence_number || ''}
                className="bg-zinc-900 border border-luxury-gold/40 p-8 md:p-10 rounded-2xl text-center shadow-2xl"
            >
                <div className="flex justify-center mb-4 text-luxury-gold">
                    <FaCheckCircle aria-hidden="true" size={52} />
                </div>
                <h3 className="text-2xl md:text-3xl font-serif text-white mb-3">
                    {state.deduplicated ? c.dedupTitle : c.successTitle}
                </h3>
                {state.sequence_number && (
                    <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-luxury-gold/15 border border-luxury-gold/50 text-luxury-gold font-mono text-sm font-bold mb-4">
                        <span>{c.refLabel}</span>
                        <span data-founder-ref-code="true">{state.sequence_number}</span>
                    </div>
                )}
                <p className="text-gray-200 mb-3 max-w-xl mx-auto">{state.message}</p>
                <p className="text-luxury-gold/90 text-xs font-medium mb-6 italic">
                    {state.sandbox_isolated || state.email_sent === false ? c.localNotice : c.prodEmailNotice}
                </p>
                <button
                    type="button"
                    onClick={() => {
                        setState(initialState);
                        pendingKeyRef.current = null;
                    }}
                    className="px-6 py-2.5 bg-transparent border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-black transition-colors rounded-full text-sm font-semibold"
                >
                    {c.back}
                </button>
            </motion.div>
        );
    }

    return (
        <div className="space-y-8" data-waitlist-form-2027="true">
            {/* Profile Switcher: VIP Waitlist Units vs Capital Partner */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                    type="button"
                    data-founder-modality="unidades"
                    onClick={() => setSelectedModality('unidades')}
                    className={`p-5 rounded-xl text-left transition-all duration-300 border relative overflow-hidden ${
                        selectedModality === 'unidades'
                            ? 'bg-luxury-gold/15 border-luxury-gold shadow-[0_0_25px_rgba(201,174,93,0.18)]'
                            : 'bg-zinc-900/80 border-white/10 hover:border-luxury-gold/50'
                    }`}
                >
                    <div className="flex items-start gap-3">
                        <div className={`p-2.5 rounded-lg ${selectedModality === 'unidades' ? 'bg-luxury-gold text-black' : 'bg-white/5 text-luxury-gold'}`}>
                            <FaHome className="text-lg" />
                        </div>
                        <div>
                            <p className="text-white font-bold text-base leading-snug">{c.tabUnits}</p>
                            <p className="text-luxury-gold/90 text-xs mt-1 font-medium">{c.tabUnitsSub}</p>
                        </div>
                    </div>
                </button>

                <button
                    type="button"
                    data-founder-modality="capital"
                    onClick={() => setSelectedModality('capital')}
                    className={`p-5 rounded-xl text-left transition-all duration-300 border relative overflow-hidden ${
                        selectedModality === 'capital'
                            ? 'bg-luxury-gold/15 border-luxury-gold shadow-[0_0_25px_rgba(201,174,93,0.18)]'
                            : 'bg-zinc-900/80 border-white/10 hover:border-luxury-gold/50'
                    }`}
                >
                    <div className="flex items-start gap-3">
                        <div className={`p-2.5 rounded-lg ${selectedModality === 'capital' ? 'bg-luxury-gold text-black' : 'bg-white/5 text-luxury-gold'}`}>
                            <FaChartLine className="text-lg" />
                        </div>
                        <div>
                            <p className="text-white font-bold text-base leading-snug">{c.tabCapital}</p>
                            <p className="text-gray-400 text-xs mt-1">{c.tabCapitalSub}</p>
                        </div>
                    </div>
                </button>
            </div>

            <form onSubmit={handleSubmit} ref={formRef} className="space-y-6 hs-do-not-track" data-hs-cf-bound="true">
                <input type="hidden" name="lang" value={l} />
                <input type="hidden" name="modality" value={selectedModality} />

                {state.message && !state.success && (
                    <div
                        data-founder-error="true"
                        className="p-4 bg-amber-950/50 border border-amber-500/50 text-amber-200 rounded-lg text-sm flex items-start gap-3"
                    >
                        <FaExclamationTriangle className="shrink-0 mt-0.5 text-amber-400" />
                        <span>{state.message}</span>
                    </div>
                )}

                {selectedModality === 'unidades' ? (
                    <div className="space-y-6 bg-white/[0.03] border border-white/10 rounded-2xl p-5 md:p-6">
                        {/* Step 1: Unit Typology */}
                        <div className="space-y-3">
                            <label className="text-xs md:text-sm uppercase tracking-wider text-luxury-gold font-bold flex items-center gap-2">
                                <FaBuilding className="text-luxury-gold" />
                                {c.unitTypeLabel}
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {c.unitTypes.map((opt) => {
                                    const active = unitType === opt.id;
                                    return (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            data-waitlist-unit-type={opt.id}
                                            onClick={() => setUnitType(opt.id)}
                                            className={`p-3.5 rounded-xl border text-left transition-all ${
                                                active
                                                    ? 'bg-luxury-gold/15 border-luxury-gold text-white shadow-md'
                                                    : 'bg-zinc-900/90 border-zinc-800 text-gray-300 hover:border-luxury-gold/40'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-semibold text-sm">{opt.label}</span>
                                                {active && <FaCheckCircle className="text-luxury-gold shrink-0 text-sm" />}
                                            </div>
                                            <p className="text-[11px] text-gray-400 mt-0.5">{opt.tag}</p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Step 2: Unit Quantity */}
                        <div className="space-y-3">
                            <label className="text-xs md:text-sm uppercase tracking-wider text-luxury-gold font-bold flex items-center gap-2">
                                <FaLayerGroup className="text-luxury-gold" />
                                {c.unitCountLabel}
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {c.unitCounts.map((qty) => {
                                    const active = unitCount === qty;
                                    return (
                                        <button
                                            key={qty}
                                            type="button"
                                            onClick={() => setUnitCount(qty)}
                                            className={`px-4 py-2 rounded-full text-xs md:text-sm font-semibold border transition-all ${
                                                active
                                                    ? 'bg-luxury-gold text-black border-luxury-gold shadow-sm'
                                                    : 'bg-zinc-900 text-gray-300 border-zinc-700 hover:border-luxury-gold/60'
                                            }`}
                                        >
                                            {qty}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Step 3: Budget Range */}
                        <div className="space-y-3">
                            <label className="text-xs md:text-sm uppercase tracking-wider text-luxury-gold font-bold block">
                                {c.budgetLabel}
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {c.budgets.map((b) => {
                                    const active = budgetRange === b;
                                    return (
                                        <button
                                            key={b}
                                            type="button"
                                            onClick={() => setBudgetRange(b)}
                                            className={`px-4 py-2.5 rounded-lg text-xs md:text-sm font-semibold border text-left transition-all ${
                                                active
                                                    ? 'bg-luxury-gold/20 text-luxury-gold border-luxury-gold'
                                                    : 'bg-zinc-900 text-gray-300 border-zinc-800 hover:border-luxury-gold/50'
                                            }`}
                                        >
                                            {b}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Step 4: Hotel Pool Preference */}
                        <div className="space-y-3">
                            <label className="text-xs md:text-sm uppercase tracking-wider text-luxury-gold font-bold block">
                                {c.poolLabel}
                            </label>
                            <div className="space-y-2">
                                {c.poolOptions.map((po) => {
                                    const active = poolPreference === po.id;
                                    return (
                                        <button
                                            key={po.id}
                                            type="button"
                                            onClick={() => setPoolPreference(po.id)}
                                            className={`w-full px-4 py-3 rounded-lg text-xs md:text-sm border text-left flex items-center justify-between gap-3 transition-all ${
                                                active
                                                    ? 'bg-luxury-gold/15 text-white border-luxury-gold font-semibold'
                                                    : 'bg-zinc-900 text-gray-300 border-zinc-800 hover:border-luxury-gold/40'
                                            }`}
                                        >
                                            <span>{po.label}</span>
                                            {active && <FaCheckCircle className="text-luxury-gold shrink-0" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3 bg-white/[0.03] border border-white/10 rounded-2xl p-5 md:p-6">
                        <label className="text-xs md:text-sm uppercase tracking-wider text-luxury-gold font-bold block">
                            {c.capitalTicketLabel}
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {c.capitalTickets.map((tk) => {
                                const active = capitalTicket === tk;
                                return (
                                    <button
                                        key={tk}
                                        type="button"
                                        onClick={() => setCapitalTicket(tk)}
                                        className={`px-4 py-3 rounded-lg text-xs md:text-sm font-semibold border text-left transition-all ${
                                            active
                                                ? 'bg-luxury-gold/20 text-luxury-gold border-luxury-gold'
                                                : 'bg-zinc-900 text-gray-300 border-zinc-800 hover:border-luxury-gold/50'
                                        }`}
                                    >
                                        {tk}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Contact Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <label htmlFor="name" className="text-xs uppercase tracking-wider text-luxury-gold font-semibold">
                            {c.fullName} *
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            required
                            placeholder={c.fullNamePlaceholder}
                            className="w-full bg-zinc-900 border border-zinc-800 focus:border-luxury-gold rounded-lg px-4 py-3 text-white placeholder-zinc-500 outline-none transition-colors"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="phone" className="text-xs uppercase tracking-wider text-luxury-gold font-semibold">
                            {c.phone} *
                        </label>
                        <input
                            type="tel"
                            id="phone"
                            name="phone"
                            required
                            placeholder={c.phonePlaceholder}
                            className="w-full bg-zinc-900 border border-zinc-800 focus:border-luxury-gold rounded-lg px-4 py-3 text-white placeholder-zinc-500 outline-none transition-colors"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <label htmlFor="email" className="text-xs uppercase tracking-wider text-luxury-gold font-semibold">
                            {c.email} *
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            required
                            placeholder={c.emailPlaceholder}
                            className="w-full bg-zinc-900 border border-zinc-800 focus:border-luxury-gold rounded-lg px-4 py-3 text-white placeholder-zinc-500 outline-none transition-colors"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="country" className="text-xs uppercase tracking-wider text-luxury-gold font-semibold">
                            {c.country}
                        </label>
                        <input
                            type="text"
                            id="country"
                            name="country"
                            placeholder={c.countryPlaceholder}
                            className="w-full bg-zinc-900 border border-zinc-800 focus:border-luxury-gold rounded-lg px-4 py-3 text-white placeholder-zinc-500 outline-none transition-colors"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label htmlFor="message" className="text-xs uppercase tracking-wider text-luxury-gold font-semibold">
                        {c.message}
                    </label>
                    <textarea
                        id="message"
                        name="message"
                        rows={3}
                        placeholder={c.messagePlaceholder}
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-luxury-gold rounded-lg px-4 py-3 text-white placeholder-zinc-500 outline-none transition-colors resize-none"
                    />
                </div>

                {/* High-Conversion Luxury CTA Button */}
                <div className="space-y-3 pt-2">
                    <button
                        type="submit"
                        disabled={isPending}
                        data-founder-submit="true"
                        className="w-full bg-gradient-to-r from-[#C9AE5D] via-[#E5CE81] to-[#C9AE5D] text-black font-extrabold uppercase tracking-wider text-sm md:text-base py-4 px-6 rounded-xl hover:brightness-110 active:scale-[0.99] transition-all shadow-[0_10px_35px_rgba(201,174,93,0.35)] flex items-center justify-center gap-3 group disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isPending ? (
                            <>
                                <FaSpinner aria-hidden="true" className="animate-spin text-lg" />
                                <span>{c.processing}</span>
                            </>
                        ) : (
                            <>
                                <FaCrown aria-hidden="true" className="text-lg shrink-0" />
                                <span>
                                    {state.canRetry
                                        ? c.retryBtn
                                        : selectedModality === 'unidades'
                                        ? c.submitUnits
                                        : c.submitCapital}
                                </span>
                                <FaPaperPlane aria-hidden="true" className="group-hover:translate-x-1 transition-transform shrink-0" />
                            </>
                        )}
                    </button>
                    <p className="text-center text-xs text-gray-400 flex items-center justify-center gap-2 leading-relaxed">
                        <FaShieldAlt aria-hidden="true" className="text-luxury-gold shrink-0" />
                        <span>{c.ctaTrust}</span>
                    </p>
                </div>
            </form>
        </div>
    );
}
