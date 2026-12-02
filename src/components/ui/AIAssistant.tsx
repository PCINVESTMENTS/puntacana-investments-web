"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaTimes,
  FaRegPaperPlane,
  FaUserTie,
  FaCheckCircle,
  FaVolumeUp,
  FaVolumeMute,
  FaMicrophone,
  FaMicrophoneSlash,
  FaStop,
  FaFilePdf,
  FaExternalLinkAlt,
  FaWhatsapp,
  FaSlidersH,
  FaKeyboard,
  FaPhoneSlash,
  FaRedo,
} from "react-icons/fa";
import { useOfficialWhatsApp } from "@/components/layout/SiteConfigContext";

interface RecommendedProperty {
  id: number;
  code: string;
  title: string;
  slug: string;
  location: string;
  price_display: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  area_sqm?: number | null;
  image_url?: string;
  web_url: string;
  brochure_url: string;
}

interface CatalogFilterAction {
  url: string;
  location: string;
  type: string;
  maxPrice: string;
  match_count: number;
  label: string;
}

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
  lang?: "es" | "en" | "fr";
  properties?: RecommendedProperty[];
  catalogFilter?: CatalogFilterAction | null;
  offMarketRequested?: boolean;
  askLanguageSwitch?: boolean;
  viaVoice?: boolean;
}

interface ClientProfile {
  name: string;
  purpose: string;
  budget: string;
  property_type: string;
  zone: string;
  property_query: string;
  email: string;
  phone: string;
}

type LangCode = "es" | "en" | "fr";
type VoicePhase = "idle" | "connecting" | "listening" | "thinking" | "speaking";

function normLang(raw: string | undefined): LangCode {
  const s = String(raw || "es").toLowerCase().slice(0, 2);
  return s === "en" || s === "fr" ? s : "es";
}

function pickSupportedRecorderMime(): string {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4;codecs=mp4a.40.2",
    "audio/mp4",
    "audio/ogg;codecs=opus",
    "audio/ogg",
  ];
  for (const m of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(m)) return m;
    } catch {
      // continue
    }
  }
  return "";
}

const ALEJANDRO_STORAGE_KEY = "pci_alejandro_conv_v2";
const ALEJANDRO_STORAGE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours persistent continuity across navigation, pauses & voice/text switches
const SILENT_WAV_DATA_URI = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

function isSimpleGreetingOrAck(text: string): boolean {
  const clean = String(text || "").trim().toLowerCase();
  if (!clean) return true;
  if (clean.length > 52) return false;
  // Any concrete property, zone, budget, or info-lookup request -> play natural "dame un momentito..." filler!
  if (
    /(villa|apartamento|condo|penthouse|solar|terreno|hotel|resort|comercial|local|b[aá]varo|cap\s*cana|punta\s*cana|vista\s*cana|white\s*sands|miches|romana|precio|cu[aá]nto|presupuesto|d[oó]lar|usd|mil|mill[oó]n|confotur|brochure|pdf|disponib|opci[oó]n|propiedad|busco|quiero|necesito|tienes|tienen|mu[eé]strame|dime|budget|apartment|property|beach|price|how\s+much|looking\s+for|cherche|prix|maison|appartement|\?)/i.test(
      clean
    )
  ) {
    return false;
  }
  // Pure greetings, short acks, name introductions ("me llamo Ulises", "soy Ulises"), or single-word purpose replies ("inversión", "ambos")
  return /^(?:¡|\s)*(?:hola|buenos?\s+d[ií]as?|buenas?\s+tardes?|buenas?\s+noches?|buenas|saludos|qu[eé]\s+tal|c[oó]mo\s+est[aá]s?|hola\s+alejandro|ya\s+volv[ií]|seguimos|hi|hello|hey|good\s+(?:morning|afternoon|evening)|how\s+are\s+you|bonjour|bonsoir|salut|s[ií]|no|ok|okay|perfecto|gracias|muchas\s+gracias|excelente|claro|listo|entiendo|vale|de\s+acuerdo|me\s+parece\s+bien|thank\s+you|thanks|merci|inversi[oó]n|segunda\s+vivienda|ambos|para\s+vivir|para\s+invertir|investment|second\s+home|both|(?:hola[\s,]+)?(?:me\s+llamo|soy|mi\s+nombre\s+es|my\s+name\s+is|i'?m|je\s+m'?appelle)\s+[a-záéíóúñ\s]{2,28})[!.,\s]*$/i.test(
    clean
  );
}

function buildSmartMicErrorMessage(err: any, lang: LangCode): string {
  const name = String(err?.name || "");
  const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isInAppWebView = /(FBAN|FBAV|Instagram|WhatsApp|Line|TikTok|Snapchat)/i.test(ua);

  if (isInAppWebView) {
    if (lang === "en") {
      return "This in-app browser restricts live microphone access. Open the site in Safari or Chrome to talk live, or continue by text below.";
    }
    if (lang === "fr") {
      return "Ce navigateur intégré limite l'accès au micro. Ouvrez le site dans Safari ou Chrome pour parler en direct, ou continuez par écrit.";
    }
    return "Este navegador interno restringe el micrófono. Abre el enlace en Safari o Chrome para hablar en vivo, o continúa por escrito abajo.";
  }

  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    if (lang === "en") return "No microphone was detected on this device. You can continue by text below.";
    if (lang === "fr") return "Aucun microphone détecté sur cet appareil. Vous pouvez continuer par écrit.";
    return "No detectamos ningún micrófono activo en este dispositivo. Puedes continuar por escrito abajo.";
  }

  if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") {
    if (lang === "en") return "Your microphone is busy in another app or call. Close it and tap Retry microphone.";
    if (lang === "fr") return "Votre micro est utilisé par une autre application. Fermez-la puis touchez Réessayer.";
    return "Otra app o llamada está usando el micrófono de tu dispositivo. Ciérrala y pulsa Reintentar micrófono.";
  }

  if (isIOS) {
    if (lang === "en") {
      return "Microphone access is blocked on iPhone. Tap the ≡ menu icon next to puntacanainvestmentsrd.com → ⋯ → Website Settings → Microphone → Allow (or iPhone Settings → Safari → Microphone), then tap Retry.";
    }
    if (lang === "fr") {
      return "Le micro est bloqué sur iPhone. Touchez ≡ à côté de puntacanainvestmentsrd.com → ⋯ → Réglages du site web → Microphone → Autoriser, puis touchez Réessayer.";
    }
    return "El micrófono está bloqueado en tu iPhone. Toca el ícono ≡ (junto a puntacanainvestmentsrd.com abajo) → ⋯ → Configuración del sitio web → Micrófono → Permitir (o Ajustes del iPhone → Safari → Micrófono) y pulsa Reintentar.";
  }

  return UI_TEXT[lang].micDenied;
}

function guessLangFromTranscript(text: string, fallback: LangCode): LangCode {
  const low = String(text || "").toLowerCase();
  if (/\b(bonjour|bonsoir|merci|je\s+cherche|maison|appartement|investissement|combien)\b/i.test(low)) {
    return "fr";
  }
  if (/\b(hello|hi\s+alejandro|looking\s+for|apartment|property|how\s+much|budget|investment|second\s+home|beachfront)\b/i.test(low)) {
    return "en";
  }
  if (/[áéíóúñ¿¡]|\b(hola|busco|quiero|apartamento|propiedad|inversi[oó]n|presupuesto|b[aá]varo|cu[aá]nto|tienes|tienen)\b/i.test(low)) {
    return "es";
  }
  return fallback;
}

function splitForStreamingSpeech(text: string): [string, string] {
  const clean = String(text || "").trim();
  if (clean.length <= 115) return [clean, ""];
  const m = clean.match(/^([\s\S]{30,145}?[.!?])(?:\s+)([\s\S]{18,})$/);
  if (m && m[1] && m[2]) {
    return [m[1].trim(), m[2].trim()];
  }
  return [clean, ""];
}

// 100% universal natural human ack clips (10-14KB each, ZERO mention of "portafolio" or "opciones"!)
const INSTANT_FILLER_CLIPS: Record<LangCode, Array<{ url: string; text: string }>> = {
  es: [
    { url: "/audio/alejandro/es_ack_1.m4a", text: "Claro, dame un momentito..." },
    { url: "/audio/alejandro/es_ack_2.m4a", text: "Claro que sí, ahora mismo..." },
    { url: "/audio/alejandro/es_ack_3.m4a", text: "Con mucho gusto, dame un segundo..." },
    { url: "/audio/alejandro/es_ack_4.m4a", text: "Perfecto, déjame ver..." },
    { url: "/audio/alejandro/es_ack_5.m4a", text: "Entendido, un momentito..." },
  ],
  en: [
    { url: "/audio/alejandro/en_ack_1.m4a", text: "Sure, give me just a moment..." },
    { url: "/audio/alejandro/en_ack_2.m4a", text: "Of course, right away..." },
    { url: "/audio/alejandro/en_ack_3.m4a", text: "Absolutely, give me one second..." },
  ],
  fr: [
    { url: "/audio/alejandro/fr_ack_1.m4a", text: "Bien sûr, donnez-moi un petit instant..." },
    { url: "/audio/alejandro/fr_ack_2.m4a", text: "Avec plaisir, tout de suite..." },
    { url: "/audio/alejandro/fr_ack_3.m4a", text: "Très bien, donnez-moi une petite seconde..." },
  ],
};

const GREETING_BY_LANG: Record<
  LangCode,
  {
    msg: string;
    voiceWelcome: string;
    qrs: string[];
    bubbleHint: string;
    chooseVoiceTitle: string;
    chooseVoiceSub: string;
    chooseTextTitle: string;
    chooseTextSub: string;
  }
> = {
  es: {
    msg: "¡Hola! Qué gusto saludarte. Soy Alejandro, tu asesor privado en Punta Cana Investments.\n\n¿Cómo prefieres conversar conmigo hoy: hablando por voz en tiempo real o por escrito?",
    voiceWelcome:
      "¡Hola, qué gusto escucharte! Soy Alejandro de Punta Cana Investments. Cuéntame, ¿cómo te llamas y qué propiedad te gustaría explorar hoy?",
    qrs: ["Ver propiedades en Punta Cana", "Busco invertir", "Busco segunda vivienda"],
    bubbleHint: "Hola, soy Alejandro · ¿Hablamos?",
    chooseVoiceTitle: "Hablar por Voz en Vivo",
    chooseVoiceSub: "Habla natural como en una llamada · Alejandro te responde con voz",
    chooseTextTitle: "Conversar por Escrito",
    chooseTextSub: "Chat interactivo con fotos, filtros y Brochures PDF",
  },
  en: {
    msg: "Hello! Great to meet you. I'm Alejandro, your private advisor at Punta Cana Investments.\n\nHow would you prefer to talk today: live by voice or by text?",
    voiceWelcome:
      "Hello, wonderful to hear you! I'm Alejandro at Punta Cana Investments. Tell me, what's your name and what kind of property are you exploring today?",
    qrs: ["Explore Punta Cana properties", "Looking to invest", "Looking for a second home"],
    bubbleHint: "Hi, I'm Alejandro · Let's talk!",
    chooseVoiceTitle: "Talk Live by Voice",
    chooseVoiceSub: "Speak naturally like a live call · Alejandro replies out loud",
    chooseTextTitle: "Chat by Text",
    chooseTextSub: "Interactive chat with photos, filters & PDF Brochures",
  },
  fr: {
    msg: "Bonjour ! Ravi de vous accueillir. Je suis Alejandro, votre conseiller privé chez Punta Cana Investments.\n\nComment préférez-vous échanger aujourd'hui : en direct par la voix ou par écrit ?",
    voiceWelcome:
      "Bonjour, ravi de vous entendre ! Je suis Alejandro de Punta Cana Investments. Comment vous appelez-vous et quel type de propriété recherchez-vous ?",
    qrs: ["Voir les propriétés", "Je cherche à investir", "Résidence secondaire"],
    bubbleHint: "Bonjour, je suis Alejandro",
    chooseVoiceTitle: "Parler en Direct par la Voix",
    chooseVoiceSub: "Parlez naturellement comme un appel · Alejandro vous répond",
    chooseTextTitle: "Discuter par Écrit",
    chooseTextSub: "Chat interactif avec photos, filtres et Brochures PDF",
  },
};

const UI_TEXT: Record<
  LangCode,
  {
    roleTitle: string;
    online: string;
    thinking: string;
    speaking: string;
    listening: string;
    connecting: string;
    voiceBtn: string;
    inCallBadge: string;
    listenBtn: string;
    stopBtn: string;
    placeholder: string;
    advisorBtn: string;
    formTitle: string;
    formSub: string;
    purposePlaceholder: string;
    submitBtn: string;
    submittingBtn: string;
    waBtn: string;
    viewListing: string;
    brochurePdf: string;
    langSwitchPrompt: string;
    voiceStageListening: string;
    voiceStageSpeaking: string;
    voiceStageThinking: string;
    voiceSendNow: string;
    voiceInterrupt: string;
    voiceSwitchToText: string;
    voiceMute: string;
    voiceUnmute: string;
    voiceHint: string;
    micDenied: string;
    micUnsupported: string;
  }
> = {
  es: {
    roleTitle: "Asesor Privado · Punta Cana Investments",
    online: "En línea ahora",
    thinking: "Pensando...",
    speaking: "Hablando (Voz Umbriel)...",
    listening: "Escuchándote...",
    connecting: "Activando micrófono...",
    voiceBtn: "Hablar",
    inCallBadge: "En voz",
    listenBtn: "Escuchar",
    stopBtn: "Detener",
    placeholder: "Escribe aquí o toca el micrófono dorado...",
    advisorBtn: "Brochures / Asesor",
    formTitle: "Conecta con un Asesor y recibe tus Brochures VIP",
    formSub: "Ya prellenamos lo que conversamos para hacértelo súper fácil:",
    purposePlaceholder: "Objetivo (Inversión, Segunda vivienda, Ambos...)",
    submitBtn: "Confirmar y Recibir Brochures VIP",
    submittingBtn: "Enviando al equipo...",
    waBtn: "Continuar por WhatsApp",
    viewListing: "Ver ficha",
    brochurePdf: "Brochure PDF",
    langSwitchPrompt: "Elige el idioma en el que prefieres conversar:",
    voiceStageListening: "Te escucho — habla natural...",
    voiceStageSpeaking: "Alejandro hablando (Voz Umbriel)...",
    voiceStageThinking: "Alejandro analizando tu consulta...",
    voiceSendNow: "Listo · Enviar",
    voiceInterrupt: "Hablar / Interrumpir",
    voiceSwitchToText: "Pasar a escrito",
    voiceMute: "Silenciar",
    voiceUnmute: "Activar mic",
    voiceHint: "Habla con naturalidad; al hacer una breve pausa Alejandro te responderá en vivo.",
    micDenied:
      "No pudimos acceder al micrófono. Permite el permiso del micrófono en la barra de tu navegador (icono del candado/micrófono) o continúa por escrito.",
    micUnsupported:
      "Tu navegador actual no soporta grabación de micrófono. Puedes conversar por escrito con Alejandro y escuchar sus respuestas.",
  },
  en: {
    roleTitle: "Private Advisor · Punta Cana Investments",
    online: "Online now",
    thinking: "Thinking...",
    speaking: "Speaking (Umbriel Voice)...",
    listening: "Listening...",
    connecting: "Enabling microphone...",
    voiceBtn: "Talk Live",
    inCallBadge: "Live Voice",
    listenBtn: "Listen",
    stopBtn: "Stop",
    placeholder: "Type here or tap the gold microphone...",
    advisorBtn: "Brochures / Advisor",
    formTitle: "Connect with an Advisor & get your VIP Brochures",
    formSub: "We pre-filled your conversation details so it takes just 5 seconds:",
    purposePlaceholder: "Goal (Investment, Second Home, Both...)",
    submitBtn: "Confirm & Receive VIP Brochures",
    submittingBtn: "Connecting...",
    waBtn: "Continue on WhatsApp",
    viewListing: "View listing",
    brochurePdf: "PDF Brochure",
    langSwitchPrompt: "Choose your preferred language:",
    voiceStageListening: "Listening — speak naturally...",
    voiceStageSpeaking: "Alejandro speaking (Umbriel Voice)...",
    voiceStageThinking: "Alejandro thinking...",
    voiceSendNow: "Done · Send",
    voiceInterrupt: "Speak / Interrupt",
    voiceSwitchToText: "Switch to text",
    voiceMute: "Mute",
    voiceUnmute: "Unmute",
    voiceHint: "Speak naturally; pause briefly when finished and Alejandro will answer out loud.",
    micDenied:
      "Microphone access was blocked. Allow the microphone in your browser address bar or continue by text below.",
    micUnsupported:
      "Your current browser does not support microphone recording. You can still chat by text and listen to Alejandro.",
  },
  fr: {
    roleTitle: "Conseiller Privé · Punta Cana Investments",
    online: "En ligne maintenant",
    thinking: "Réfléchit...",
    speaking: "Parle (Voix Umbriel)...",
    listening: "À l'écoute...",
    connecting: "Activation du micro...",
    voiceBtn: "Parler",
    inCallBadge: "En vocal",
    listenBtn: "Écouter",
    stopBtn: "Arrêter",
    placeholder: "Écrivez ici ou touchez le micro doré...",
    advisorBtn: "Brochures / Conseiller",
    formTitle: "Parlez à un Conseiller et recevez vos Brochures VIP",
    formSub: "Nous avons pré-rempli vos préférences pour plus de simplicité :",
    purposePlaceholder: "Objectif (Investissement, Résidence, Les deux...)",
    submitBtn: "Confirmer et Recevoir les Brochures VIP",
    submittingBtn: "Envoi en cours...",
    waBtn: "Continuer sur WhatsApp",
    viewListing: "Voir la fiche",
    brochurePdf: "Brochure PDF",
    langSwitchPrompt: "Choisissez votre langue préférée :",
    voiceStageListening: "Je vous écoute — parlez naturellement...",
    voiceStageSpeaking: "Alejandro parle (Voix Umbriel)...",
    voiceStageThinking: "Alejandro analyse votre demande...",
    voiceSendNow: "Terminé · Envoyer",
    voiceInterrupt: "Parler / Interrompre",
    voiceSwitchToText: "Passer par écrit",
    voiceMute: "Couper micro",
    voiceUnmute: "Activer micro",
    voiceHint: "Parlez naturellement ; marquez une courte pause et Alejandro vous répondra à voix haute.",
    micDenied:
      "L'accès au microphone a été refusé. Autorisez le micro dans votre navigateur ou continuez par écrit.",
    micUnsupported:
      "Votre navigateur ne prend pas en charge l'enregistrement micro. Continuez par écrit ci-dessous.",
  },
};

export default function AIAssistant({ lang }: { lang: string }) {
  const pageLang = normLang(lang);
  const pathname = usePathname() || "";
  const router = useRouter();
  const officialWa = useOfficialWhatsApp();

  const [isOpen, setIsOpen] = useState(false);
  const [showBubbleHint, setShowBubbleHint] = useState(true);
  const [activeLang, setActiveLang] = useState<LangCode>(pageLang);
  const [languageConfirmed, setLanguageConfirmed] = useState(false);
  const [interactionChosen, setInteractionChosen] = useState<"none" | "voice" | "text">("none");

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  // Voice Call Mode & Universal MediaRecorder + VAD state
  const [voiceCallActive, setVoiceCallActive] = useState(false);
  const [voicePhase, setVoicePhase] = useState<VoicePhase>("idle");
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [micLevel, setMicLevel] = useState(0); // 0..1 live audio energy for animated rings
  const [micError, setMicError] = useState("");
  const [voiceModeAutoRead, setVoiceModeAutoRead] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [loadingAudioMsgId, setLoadingAudioMsgId] = useState<string | null>(null);
  const [quickRecording, setQuickRecording] = useState(false);
  const [fillerCaption, setFillerCaption] = useState("");

  // Lead Capture / Handoff & Off-Market state
  const [profile, setProfile] = useState<ClientProfile>({
    name: "",
    purpose: "",
    budget: "",
    property_type: "",
    zone: "",
    property_query: "",
    email: "",
    phone: "",
  });
  const [offMarketState, setOffMarketState] = useState<{ requested: boolean; summary: string }>({
    requested: false,
    summary: "",
  });
  const [recommendedCodes, setRecommendedCodes] = useState<string[]>([]);
  const [showHandoffForm, setShowHandoffForm] = useState(false);
  const [handoffSending, setHandoffSending] = useState(false);
  const [handoffResult, setHandoffResult] = useState<{ code: string; message: string } | null>(null);
  const [handoffError, setHandoffError] = useState("");
  const [autoCapturedCode, setAutoCapturedCode] = useState("");

  // Mutable refs for real-time audio loop & barge-in safety
  const sessionIdRef = useRef<string>(`alejandro-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const hydratedRef = useRef<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const voiceAbortRef = useRef<AbortController | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const activeRecorderSessionRef = useRef<{ recorder: MediaRecorder; markDiscarded: () => void } | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const vadTimerRef = useRef<number | null>(null);
  const recorderMimeRef = useRef<string>("");
  const voiceCallActiveRef = useRef<boolean>(false);
  const voiceMutedRef = useRef<boolean>(false);
  const interruptedPrevRef = useRef<boolean>(false);
  const fillerIndexRef = useRef<number>(0);
  const fillerPlayingRef = useRef<boolean>(false);
  const pendingReplyFnRef = useRef<(() => void) | null>(null);
  const ackBlobCacheRef = useRef<Record<string, string>>({});

  // Latest state refs so async MediaRecorder.onstop callbacks never read stale closures
  const messagesRef = useRef<ChatMessage[]>(messages);
  const profileRef = useRef<ClientProfile>(profile);
  const activeLangRef = useRef<LangCode>(activeLang);
  const languageConfirmedRef = useRef<boolean>(languageConfirmed);
  const recommendedCodesRef = useRef<string[]>(recommendedCodes);
  const lastInteractionAtRef = useRef<number>(0);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);
  useEffect(() => {
    activeLangRef.current = activeLang;
  }, [activeLang]);
  useEffect(() => {
    languageConfirmedRef.current = languageConfirmed;
  }, [languageConfirmed]);
  useEffect(() => {
    recommendedCodesRef.current = recommendedCodes;
  }, [recommendedCodes]);
  useEffect(() => {
    voiceMutedRef.current = voiceMuted;
  }, [voiceMuted]);

  // Hydrate persistent 24h conversation memory from localStorage (survives close/reopen, page navigation, pauses & voice/text switches!)
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(ALEJANDRO_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const ageMs = Date.now() - Number(saved?.savedAt || 0);
        if (saved && ageMs >= 0 && ageMs < ALEJANDRO_STORAGE_TTL_MS && Array.isArray(saved.messages) && saved.messages.length > 0) {
          if (typeof saved.sessionId === "string" && saved.sessionId.trim()) {
            sessionIdRef.current = saved.sessionId.trim();
          }
          const restoredMsgs = saved.messages.slice(-30) as ChatMessage[];
          setMessages(restoredMsgs);
          messagesRef.current = restoredMsgs;
          if (saved.profile && typeof saved.profile === "object") {
            const p: ClientProfile = {
              name: String(saved.profile.name || ""),
              purpose: String(saved.profile.purpose || ""),
              budget: String(saved.profile.budget || ""),
              property_type: String(saved.profile.property_type || ""),
              zone: String(saved.profile.zone || ""),
              property_query: String(saved.profile.property_query || ""),
              email: String(saved.profile.email || ""),
              phone: String(saved.profile.phone || ""),
            };
            setProfile(p);
            profileRef.current = p;
          }
          if (saved.activeLang) {
            const rl = normLang(saved.activeLang);
            setActiveLang(rl);
            activeLangRef.current = rl;
          }
          if (typeof saved.languageConfirmed === "boolean") {
            setLanguageConfirmed(saved.languageConfirmed);
            languageConfirmedRef.current = saved.languageConfirmed;
          }
          if (saved.interactionChosen === "voice" || saved.interactionChosen === "text") {
            setInteractionChosen(saved.interactionChosen);
          } else if (restoredMsgs.some((m) => m.role === "user")) {
            setInteractionChosen("text");
          }
          if (Array.isArray(saved.recommendedCodes)) {
            const rcodes = saved.recommendedCodes.slice(0, 8);
            setRecommendedCodes(rcodes);
            recommendedCodesRef.current = rcodes;
          }
          if (typeof saved.lastInteractionAt === "number" && saved.lastInteractionAt > 0) {
            lastInteractionAtRef.current = saved.lastInteractionAt;
          } else if (typeof saved.savedAt === "number" && restoredMsgs.some((m) => m.role === "user")) {
            lastInteractionAtRef.current = saved.savedAt;
          }
          if (saved.offMarketState && typeof saved.offMarketState === "object") {
            setOffMarketState({
              requested: Boolean(saved.offMarketState.requested),
              summary: String(saved.offMarketState.summary || ""),
            });
          }
          if (saved.handoffResult && saved.handoffResult.code) {
            setHandoffResult({
              code: String(saved.handoffResult.code),
              message: String(saved.handoffResult.message || ""),
            });
          }
          if (saved.autoCapturedCode) {
            setAutoCapturedCode(String(saved.autoCapturedCode));
          }
        }
      }
    } catch {
      // ignore corrupted storage or private-browsing quota limits
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  // Persist active conversation seamlessly whenever messages or profile evolve
  useEffect(() => {
    if (!hydratedRef.current || typeof window === "undefined") return;
    if (messages.length === 0) return;
    try {
      window.localStorage.setItem(
        ALEJANDRO_STORAGE_KEY,
        JSON.stringify({
          savedAt: Date.now(),
          lastInteractionAt: lastInteractionAtRef.current || 0,
          sessionId: sessionIdRef.current,
          messages: messages.slice(-30),
          profile,
          activeLang,
          languageConfirmed,
          interactionChosen,
          recommendedCodes,
          offMarketState,
          handoffResult,
          autoCapturedCode,
        })
      );
    } catch {
      // non-blocking
    }
  }, [
    activeLang,
    autoCapturedCode,
    handoffResult,
    interactionChosen,
    languageConfirmed,
    messages,
    offMarketState,
    profile,
    recommendedCodes,
  ]);

  const T = UI_TEXT[activeLang];

  // Detect current property slug if user is viewing a property page
  const currentPropertySlug = (() => {
    const m = pathname.match(/^\/(?:es|en|fr)\/properties\/([^/?#]+)/i);
    return m ? decodeURIComponent(m[1]) : "";
  })();

  // Unlock reusable HTMLAudioElement inside user gesture (silently unlocks Safari & iOS autoplay without making a sound!)
  const ensureUnlockedAudioEl = useCallback((unlockSilently = false): HTMLAudioElement | null => {
    if (typeof window === "undefined") return null;
    if (!audioElRef.current) {
      const el = new Audio();
      el.setAttribute("playsinline", "true");
      audioElRef.current = el;
    }
    if (unlockSilently && audioElRef.current.paused) {
      try {
        const el = audioElRef.current;
        el.muted = true;
        el.src = SILENT_WAV_DATA_URI;
        const p = el.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            el.pause();
            el.muted = false;
          }).catch(() => {
            el.muted = false;
          });
        } else {
          el.muted = false;
        }
      } catch {
        audioElRef.current.muted = false;
      }
    }
    return audioElRef.current;
  }, []);

  const clearVadTimer = useCallback(() => {
    if (vadTimerRef.current !== null) {
      window.clearInterval(vadTimerRef.current);
      vadTimerRef.current = null;
    }
    setMicLevel(0);
  }, []);

  // Immediate Barge-In: Alejandro ALWAYS stops speaking (including any instant filler or queued reply)
  const stopSpeaking = useCallback(() => {
    fillerPlayingRef.current = false;
    pendingReplyFnRef.current = null;
    setFillerCaption("");
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    if (audioElRef.current) {
      try {
        audioElRef.current.onended = null;
        audioElRef.current.onerror = null;
        audioElRef.current.pause();
        audioElRef.current.currentTime = 0;
      } catch {
        // non-blocking
      }
    }
    setSpeakingMsgId(null);
    setLoadingAudioMsgId(null);
  }, []);

  const stopActiveRecorder = useCallback(
    (discard: boolean) => {
      clearVadTimer();
      const sess = activeRecorderSessionRef.current;
      activeRecorderSessionRef.current = null;
      if (sess) {
        if (discard) {
          sess.markDiscarded();
        }
        if (sess.recorder.state !== "inactive") {
          try {
            sess.recorder.stop();
          } catch {
            // non-blocking
          }
        }
      }
      setQuickRecording(false);
    },
    [clearVadTimer]
  );

  const releaseMicrophoneStream = useCallback(() => {
    stopActiveRecorder(true);
    if (voiceAbortRef.current) {
      voiceAbortRef.current.abort();
      voiceAbortRef.current = null;
    }
    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      } catch {
        // non-blocking
      }
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {
        // non-blocking
      }
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  }, [stopActiveRecorder]);

  const endVoiceCall = useCallback(() => {
    voiceCallActiveRef.current = false;
    setVoiceCallActive(false);
    setVoicePhase("idle");
    setVoiceMuted(false);
    voiceMutedRef.current = false;
    stopSpeaking();
    releaseMicrophoneStream();
  }, [releaseMicrophoneStream, stopSpeaking]);

  // Pre-cache tiny 12KB instant ack clips into memory Blob URLs when Alejandro opens so t=0ms playback has <10ms latency!
  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;
    const clips = INSTANT_FILLER_CLIPS[activeLang] || INSTANT_FILLER_CLIPS.es;
    let cancelled = false;
    clips.forEach((c) => {
      if (ackBlobCacheRef.current[c.url]) return;
      fetch(c.url)
        .then((r) => (r.ok ? r.blob() : null))
        .then((blob) => {
          if (!cancelled && blob && !ackBlobCacheRef.current[c.url]) {
            ackBlobCacheRef.current[c.url] = URL.createObjectURL(blob);
          }
        })
        .catch(() => {});
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, activeLang]);

  useEffect(() => {
    return () => {
      voiceCallActiveRef.current = false;
      stopSpeaking();
      releaseMicrophoneStream();
      Object.values(ackBlobCacheRef.current).forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {
          // ignore
        }
      });
      ackBlobCacheRef.current = {};
    };
  }, [releaseMicrophoneStream, stopSpeaking]);

  // Play base64 WAV audio through the unlocked audio element (fires `onStart` in exact sync with audio playback!)
  const playBase64Audio = useCallback(
    (audioBase64: string, mimeType: string, msgId: string, onFinished?: () => void, onStart?: () => void) => {
      const audio = ensureUnlockedAudioEl();
      if (!audio || !audioBase64) {
        onStart?.();
        onFinished?.();
        return;
      }
      stopSpeaking();
      const mime = mimeType || "audio/wav";
      audio.src = `data:${mime};base64,${audioBase64}`;
      setSpeakingMsgId(msgId);
      if (voiceCallActiveRef.current) setVoicePhase("speaking");
      onStart?.();

      const finish = () => {
        audio.onended = null;
        audio.onerror = null;
        setSpeakingMsgId(null);
        onFinished?.();
      };
      audio.onended = finish;
      audio.onerror = finish;
      audio.play().catch(() => {
        finish();
      });
    },
    [ensureUnlockedAudioEl, stopSpeaking]
  );

  // Instant zero-latency universal human ack ("Claro, dame un momentito..." / "Claro que sí, ahora mismo...") in Alejandro's Umbriel voice!
  const playInstantFiller = useCallback(
    (langCode: LangCode) => {
      const audio = ensureUnlockedAudioEl();
      const clips = INSTANT_FILLER_CLIPS[langCode] || INSTANT_FILLER_CLIPS.es;
      if (!audio || !clips || clips.length === 0) return;
      const clip = clips[fillerIndexRef.current % clips.length];
      fillerIndexRef.current += 1;

      stopSpeaking();
      fillerPlayingRef.current = true;
      setFillerCaption(clip.text);
      audio.src = ackBlobCacheRef.current[clip.url] || clip.url;

      const finishFiller = () => {
        audio.onended = null;
        audio.onerror = null;
        fillerPlayingRef.current = false;
        setFillerCaption("");
        const queued = pendingReplyFnRef.current;
        pendingReplyFnRef.current = null;
        if (queued) {
          queued();
        }
      };
      audio.onended = finishFiller;
      audio.onerror = finishFiller;
      audio.play().catch(() => {
        finishFiller();
      });
    },
    [ensureUnlockedAudioEl, stopSpeaking]
  );

  // Sentence-streaming TTS: synthesizes Sentence 1 first (~2s time-to-first-audio!) while fetching Sentence 2 in parallel,
  // revealing the subtitle & property cards in EXACT SYNC the millisecond Alejandro's voice begins speaking!
  const fetchAndQueueReplySpeech = useCallback(
    async (msgId: string, text: string, msgLang: LangCode, onFinished?: () => void, onStart?: () => void) => {
      ensureUnlockedAudioEl();
      if (ttsAbortRef.current) {
        ttsAbortRef.current.abort();
      }
      const ctrl = new AbortController();
      ttsAbortRef.current = ctrl;
      setLoadingAudioMsgId(msgId);

      const [part1, part2] = splitForStreamingSpeech(text);
      const fetchChunk = async (chunkText: string) => {
        const r = await fetch("/api/alejandro/speak", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: chunkText, lang: msgLang }),
          signal: ctrl.signal,
        });
        const d = await r.json().catch(() => ({}));
        return r.ok && d?.audio_base64 ? { b64: String(d.audio_base64), mime: String(d.mime_type || "audio/wav") } : null;
      };

      try {
        // Fire Sentence 1 immediately; fire Sentence 2 slightly staggered (200ms) in parallel so Sentence 2 is ready BEFORE Sentence 1 finishes!
        const p1 = fetchChunk(part1);
        const p2Promise = part2
          ? new Promise<{ b64: string; mime: string } | null>((resolve) => {
              window.setTimeout(() => {
                if (ctrl.signal.aborted) {
                  resolve(null);
                  return;
                }
                fetchChunk(part2).then(resolve).catch(() => resolve(null));
              }, 220);
            })
          : Promise.resolve(null);

        const audio1 = await p1;
        if (ctrl.signal.aborted) return;
        setLoadingAudioMsgId(null);

        const playStreamNow = () => {
          if (ctrl.signal.aborted) return;
          if (!audio1) {
            onStart?.();
            onFinished?.();
            return;
          }
          const afterPart1 = async () => {
            if (ctrl.signal.aborted) return;
            const audio2 = await p2Promise;
            if (ctrl.signal.aborted) return;
            if (audio2) {
              playBase64Audio(audio2.b64, audio2.mime, msgId, onFinished);
            } else {
              onFinished?.();
            }
          };
          playBase64Audio(audio1.b64, audio1.mime, msgId, afterPart1, onStart);
        };

        if (fillerPlayingRef.current) {
          pendingReplyFnRef.current = playStreamNow;
        } else {
          playStreamNow();
        }
      } catch {
        setLoadingAudioMsgId(null);
        const fallback = () => {
          onStart?.();
          onFinished?.();
        };
        if (!fillerPlayingRef.current) {
          fallback();
        } else {
          pendingReplyFnRef.current = fallback;
        }
      }
    },
    [ensureUnlockedAudioEl, playBase64Audio]
  );

  // Play Alejandro's natural `Umbriel` voice for any text message
  const speakMessage = useCallback(
    async (msgId: string, text: string, msgLang: LangCode, onFinished?: () => void) => {
      if (speakingMsgId === msgId || loadingAudioMsgId === msgId) {
        stopSpeaking();
        onFinished?.();
        return;
      }
      stopSpeaking();
      ensureUnlockedAudioEl();

      const ctrl = new AbortController();
      ttsAbortRef.current = ctrl;
      setLoadingAudioMsgId(msgId);

      try {
        const res = await fetch("/api/alejandro/speak", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, lang: msgLang }),
          signal: ctrl.signal,
        });
        const data = await res.json().catch(() => ({}));
        if (ctrl.signal.aborted) return;
        setLoadingAudioMsgId(null);
        if (!res.ok || !data?.audio_base64) {
          onFinished?.();
          return;
        }
        playBase64Audio(data.audio_base64, data.mime_type || "audio/wav", msgId, onFinished);
      } catch {
        setLoadingAudioMsgId(null);
        setSpeakingMsgId(null);
        onFinished?.();
      }
    },
    [ensureUnlockedAudioEl, loadingAudioMsgId, playBase64Audio, speakingMsgId, stopSpeaking]
  );

  // Acquire universal browser microphone stream + Web Audio analyser (works on iPhone Safari, Chrome, Firefox, Edge!)
  const ensureMicStream = useCallback(async (): Promise<MediaStream | null> => {
    setMicError("");
    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMicError(UI_TEXT[activeLangRef.current].micUnsupported);
      return null;
    }
    if (mediaStreamRef.current && mediaStreamRef.current.active) {
      return mediaStreamRef.current;
    }
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch (firstErr: any) {
        const ename = String(firstErr?.name || "");
        // On iPhone Safari / Bluetooth headsets / older WebKit, retry with plain `{ audio: true }` unless user explicitly denied permission
        if (ename === "NotAllowedError" || ename === "PermissionDeniedError" || ename === "SecurityError") {
          throw firstErr;
        }
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      mediaStreamRef.current = stream;
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          if (ctx.state === "suspended") {
            await ctx.resume().catch(() => {});
          }
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          analyser.smoothingTimeConstant = 0.75;
          src.connect(analyser);
          audioCtxRef.current = ctx;
          analyserRef.current = analyser;
        }
      } catch {
        // Non-blocking: recorder still works even without AnalyserNode VAD
      }
      return stream;
    } catch (err: any) {
      setMicError(buildSmartMicErrorMessage(err, activeLangRef.current));
      return null;
    }
  }, []);

  // Forward ref to allow hands-free continuous loop
  const beginListeningTurnRef = useRef<((autoVad: boolean) => Promise<void>) | null>(null);

  // Progressive 3-step real-time voice turn:
  // 1) /api/alejandro/transcribe (~1s -> instant "Tú dijiste" caption!)
  // 2) /api/alejandro/chat (~2-3s -> instant Alejandro reply + property cards + page filter!)
  // 3) /api/alejandro/speak (~2s -> Umbriel voice playback + hands-free next turn!)
  const submitRecordedVoiceBlob = useCallback(
    async (blob: Blob, continueHandsFreeLoop: boolean) => {
      if (!blob || blob.size < 2200) {
        if (continueHandsFreeLoop && voiceCallActiveRef.current && !voiceMutedRef.current) {
          setTimeout(() => beginListeningTurnRef.current?.(true), 250);
        } else {
          setVoicePhase("idle");
        }
        return;
      }

      setIsThinking(true);
      if (voiceCallActiveRef.current) setVoicePhase("thinking");
      setQuickReplies([]);

      // ZERO-PAUSE UNIVERSAL HUMAN ACK (t = 0ms, <10ms from pre-cached Blob!):
      // Immediately says "Claro, dame un momentito..." / "Claro que sí, ahora mismo..." in Alejandro's exact Umbriel voice
      // (ZERO mention of "portafolio" so it feels 100% natural for ANY question, greeting, or follow-up!)
      if (voiceCallActiveRef.current || voiceModeAutoRead) {
        playInstantFiller(activeLangRef.current);
      }

      const ctrl = new AbortController();
      voiceAbortRef.current = ctrl;

      try {
        // STEP 1: Fast Transcription (~1s via Gemini 3.5 Transcribe) in parallel with the instant ack clip
        const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
        const formData = new FormData();
        formData.append("audio", blob, `voice-turn.${ext}`);

        const trRes = await fetch("/api/alejandro/transcribe", {
          method: "POST",
          body: formData,
          signal: ctrl.signal,
        });
        const trData = await trRes.json().catch(() => ({}));
        if (ctrl.signal.aborted) return;

        if (!trRes.ok) {
          throw new Error(trData?.error || "No pudimos escuchar con claridad. Intenta de nuevo.");
        }

        const rawTranscript = String(trData?.transcript || "").trim();
        const transcript = rawTranscript
          .replace(
            /[\[(<]\s*(?:noise|silence|silencio|ruido|inaudible|music|m[uú]sica|blank_audio|applause|cough|laughter|sigh|breath|static|background[^\]>)]*)[\])>]/gi,
            ""
          )
          .trim();
        const cleanAlnum = transcript.replace(/[^A-Za-z0-9ÁÉÍÓÚÑáéíóúñÀ-ÿ]+/g, "");
        if (trData?.empty_speech || cleanAlnum.length < 2) {
          stopSpeaking();
          setIsThinking(false);
          if (continueHandsFreeLoop && voiceCallActiveRef.current && !voiceMutedRef.current) {
            setTimeout(() => beginListeningTurnRef.current?.(true), 250);
          } else {
            setVoicePhase("idle");
          }
          return;
        }

        // Immediately show what the user said on screen!
        const userEntry: ChatMessage = {
          id: `uv-${Date.now()}`,
          role: "user",
          content: transcript,
          viaVoice: true,
        };
        const updatedMsgs = [...messagesRef.current, userEntry];
        setMessages(updatedMsgs);
        messagesRef.current = updatedMsgs;

        // STEP 2: Fast Natural Phone-Call Reply (~1.5-2s via Gemini 3.8 Flash, voice_mode: true)
        const wasInterrupted = interruptedPrevRef.current;
        interruptedPrevRef.current = false;
        const idleMinutes =
          lastInteractionAtRef.current > 0
            ? Math.max(0, Number(((Date.now() - lastInteractionAtRef.current) / 60000).toFixed(1)))
            : 0;

        const chatRes = await fetch("/api/alejandro/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: sessionIdRef.current,
            page_lang: pageLang,
            active_lang: activeLangRef.current,
            language_confirmed: languageConfirmedRef.current,
            interrupted_previous: wasInterrupted,
            voice_mode: true,
            idle_minutes: idleMinutes,
            already_recommended_codes: recommendedCodesRef.current,
            current_property_slug: currentPropertySlug,
            profile: profileRef.current,
            messages: updatedMsgs.map((m) => ({ role: m.role, content: m.content })),
          }),
          signal: ctrl.signal,
        });
        const data = await chatRes.json().catch(() => ({}));
        if (ctrl.signal.aborted) return;

        if (!chatRes.ok || !data?.reply) {
          throw new Error(data?.error || "No pudimos recibir respuesta de Alejandro.");
        }
        lastInteractionAtRef.current = Date.now();

        const replyLang = normLang(data.detected_language || activeLangRef.current);
        setActiveLang(replyLang);

        if (data.profile && typeof data.profile === "object") {
          setProfile((prev) => ({
            name: data.profile.name || prev.name,
            purpose: data.profile.purpose || prev.purpose,
            budget: data.profile.budget || prev.budget,
            property_type: data.profile.property_type || prev.property_type,
            zone: data.profile.zone || prev.zone,
            property_query: data.profile.property_query || prev.property_query,
            email: data.profile.email || prev.email,
            phone: data.profile.phone || prev.phone,
          }));
        }

        if (data.off_market_requested) {
          setOffMarketState((prev) => ({
            requested: true,
            summary: String(data.off_market_summary || prev.summary || ""),
          }));
        }

        const recList: RecommendedProperty[] = Array.isArray(data.recommended_properties)
          ? data.recommended_properties
          : [];
        if (recList.length > 0) {
          setRecommendedCodes((prev) => {
            const next = [...prev];
            for (const p of recList) {
              if (p.code && !next.includes(p.code)) next.push(p.code);
            }
            return next.slice(0, 8);
          });
        }

        if (data.auto_captured_code) {
          setAutoCapturedCode(String(data.auto_captured_code));
        }

        const assistantMsgId = `av-${Date.now() + 1}`;
        const assistantEntry: ChatMessage = {
          id: assistantMsgId,
          role: "assistant",
          content: String(data.reply || ""),
          lang: replyLang,
          properties: recList,
          catalogFilter:
            data.catalog_filter_action && typeof data.catalog_filter_action === "object"
              ? (data.catalog_filter_action as CatalogFilterAction)
              : null,
          offMarketRequested: Boolean(data.off_market_requested),
          askLanguageSwitch: Boolean(data.ask_language_switch),
          viaVoice: true,
        };

        // Sync subtitles & property cards to appear AT THE EXACT MILLISECOND Alejandro starts speaking
        // (so it NEVER dumps a script on screen 3 seconds early and then "reads it aloud"!)
        let replyCommitted = false;
        const commitAssistantReply = () => {
          if (replyCommitted) return;
          replyCommitted = true;
          setMessages((prev) => {
            const next = [...prev, assistantEntry];
            messagesRef.current = next;
            return next;
          });
          setQuickReplies(Array.isArray(data.quick_replies) ? data.quick_replies : []);
          if (data.show_lead_card && !handoffResult) {
            setShowHandoffForm(true);
          }
          setIsThinking(false);
        };

        // STEP 3: Synthesize via fast gemini-3.8-flash-lite-tts & play seamlessly right after the instant ack!
        const afterSpeak = () => {
          commitAssistantReply();
          if (continueHandsFreeLoop && voiceCallActiveRef.current && !voiceMutedRef.current) {
            setTimeout(() => beginListeningTurnRef.current?.(true), 240);
          } else {
            setVoicePhase("idle");
          }
        };

        if (assistantEntry.content && (voiceCallActiveRef.current || voiceModeAutoRead)) {
          fetchAndQueueReplySpeech(
            assistantMsgId,
            assistantEntry.content,
            replyLang,
            afterSpeak,
            commitAssistantReply
          );
        } else {
          commitAssistantReply();
          stopSpeaking();
          afterSpeak();
        }
      } catch (err: any) {
        if (!ctrl.signal.aborted) {
          setMicError(err?.message || "Hubo un corte breve procesando tu voz. Intenta hablar de nuevo.");
        }
        stopSpeaking();
        setIsThinking(false);
        if (continueHandsFreeLoop && voiceCallActiveRef.current && !voiceMutedRef.current) {
          setTimeout(() => beginListeningTurnRef.current?.(true), 1000);
        } else {
          setVoicePhase("idle");
        }
      }
    },
    [
      currentPropertySlug,
      fetchAndQueueReplySpeech,
      handoffResult,
      pageLang,
      playInstantFiller,
      stopSpeaking,
      voiceModeAutoRead,
    ]
  );

  // Start a single universal MediaRecorder listening turn with Web Audio VAD auto-silence detection
  const beginListeningTurn = useCallback(
    async (autoVad: boolean) => {
      if (voiceMutedRef.current && autoVad) return;
      stopSpeaking();
      stopActiveRecorder(true);

      const stream = await ensureMicStream();
      if (!stream) {
        if (voiceCallActiveRef.current) {
          endVoiceCall();
        }
        return;
      }

      const mime = pickSupportedRecorderMime();
      recorderMimeRef.current = mime;
      const localChunks: Blob[] = [];
      let discarded = false;

      let recorder: MediaRecorder;
      try {
        recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      } catch {
        recorder = new MediaRecorder(stream);
      }

      const sessionObj = {
        recorder,
        markDiscarded: () => {
          discarded = true;
        },
      };

      recorder.ondataavailable = (ev) => {
        if (!discarded && ev.data && ev.data.size > 0) {
          localChunks.push(ev.data);
        }
      };

      recorder.onstop = () => {
        if (activeRecorderSessionRef.current === sessionObj) {
          activeRecorderSessionRef.current = null;
          clearVadTimer();
          setQuickRecording(false);
        }
        if (discarded || localChunks.length === 0) {
          if (!voiceCallActiveRef.current) {
            releaseMicrophoneStream();
          }
          return;
        }
        const blobType = recorder.mimeType || recorderMimeRef.current || "audio/webm";
        const blob = new Blob(localChunks, { type: blobType });
        const keepLoop = voiceCallActiveRef.current;
        if (!keepLoop) {
          releaseMicrophoneStream();
        }
        submitRecordedVoiceBlob(blob, keepLoop);
      };

      activeRecorderSessionRef.current = sessionObj;
      recorder.start(250);
      setVoicePhase("listening");
      if (!voiceCallActiveRef.current) {
        setQuickRecording(true);
      }

      // Real-time volume visualization + Hands-Free Silence Detection (VAD)
      const startedAt = Date.now();
      let heardSpeech = false;
      let speechFrames = 0;
      let lastSpeechAt = Date.now();
      const buf = analyserRef.current ? new Uint8Array(analyserRef.current.fftSize) : null;

      vadTimerRef.current = window.setInterval(() => {
        const now = Date.now();
        let rms = 0;
        if (analyserRef.current && buf) {
          analyserRef.current.getByteTimeDomainData(buf);
          let sumSq = 0;
          for (let i = 0; i < buf.length; i++) {
            const norm = (buf[i] - 128) / 128;
            sumSq += norm * norm;
          }
          rms = Math.sqrt(sumSq / buf.length);
          setMicLevel(Math.min(1, rms * 5.2));
        }

        if (rms > 0.032) {
          speechFrames += 1;
          if (speechFrames >= 4) {
            heardSpeech = true;
          }
          lastSpeechAt = now;
        }

        const elapsed = now - startedAt;
        // Auto-stop ~950ms after user finishes speaking (crisp natural turn-taking without interrupting mid-sentence!)
        if (autoVad && heardSpeech && now - lastSpeechAt >= 950 && elapsed >= 950) {
          stopActiveRecorder(false);
          return;
        }
        // Hard safety cap (18s per utterance): if no speech detected, silently recycle turn without filler
        if (elapsed >= 18000) {
          if (!heardSpeech && voiceCallActiveRef.current && !voiceMutedRef.current) {
            stopActiveRecorder(true);
            setTimeout(() => beginListeningTurnRef.current?.(true), 150);
          } else {
            stopActiveRecorder(false);
          }
        }
      }, 80);
    },
    [
      clearVadTimer,
      endVoiceCall,
      ensureMicStream,
      releaseMicrophoneStream,
      stopActiveRecorder,
      stopSpeaking,
      submitRecordedVoiceBlob,
    ]
  );

  useEffect(() => {
    beginListeningTurnRef.current = beginListeningTurn;
  }, [beginListeningTurn]);

  // Enter Full Hands-Free "Gemini Live"-style Voice Call Mode
  // CRITICAL FOR iOS SAFARI: Request `getUserMedia()` FIRST directly inside the user's tap gesture (before touching `<audio>`),
  // and ONLY transition out of the opening choice cards AFTER the microphone is successfully granted!
  const startLiveVoiceCall = useCallback(async () => {
    setMicError("");
    stopSpeaking();

    const stream = await ensureMicStream();
    if (!stream) {
      // Keep opening choice cards visible if user hasn't started yet so they can tap Retry or Chat by Text cleanly
      return;
    }

    // Mic is already granted -> now safely unlock <audio> silently so t=0ms instant acks play seamlessly on Safari & Chrome!
    ensureUnlockedAudioEl(true);
    setInteractionChosen("voice");
    setVoiceModeAutoRead(true);
    setVoiceCallActive(true);
    voiceCallActiveRef.current = true;
    setVoiceMuted(false);
    voiceMutedRef.current = false;
    setVoicePhase("connecting");

    // Start listening immediately & quietly — let the client speak first or continue the existing conversation seamlessly!
    beginListeningTurnRef.current?.(true);
  }, [ensureMicStream, ensureUnlockedAudioEl, stopSpeaking]);

  // Tap big center orb inside Voice Call Stage: interrupt Alejandro (even during instant filler/thinking!) OR send now
  const handleVoiceOrbTap = () => {
    if (
      voicePhase === "speaking" ||
      voicePhase === "thinking" ||
      speakingMsgId ||
      loadingAudioMsgId ||
      fillerPlayingRef.current
    ) {
      if (voiceAbortRef.current) {
        voiceAbortRef.current.abort();
        voiceAbortRef.current = null;
      }
      setIsThinking(false);
      interruptedPrevRef.current = true;
      stopSpeaking();
      beginListeningTurn(true);
      return;
    }
    if (voicePhase === "listening") {
      stopActiveRecorder(false);
      return;
    }
    if (voicePhase === "idle") {
      setVoiceMuted(false);
      voiceMutedRef.current = false;
      beginListeningTurn(true);
    }
  };

  // Quick single-turn mic button inside written chat mode (iOS-safe: acquire mic BEFORE touching <audio>!)
  const handleQuickMicToggle = async () => {
    if (quickRecording) {
      stopActiveRecorder(false);
      return;
    }
    if (speakingMsgId || loadingAudioMsgId) {
      interruptedPrevRef.current = true;
      stopSpeaking();
    }
    const stream = await ensureMicStream();
    if (!stream) return;
    ensureUnlockedAudioEl(true);
    setInteractionChosen("text");
    setVoiceModeAutoRead(true);
    await beginListeningTurn(true);
  };

  // Explicit user-initiated reset (only if the client chooses to start a brand-new conversation)
  const resetConversation = useCallback(() => {
    endVoiceCall();
    const freshId = `alejandro-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    sessionIdRef.current = freshId;
    const g = GREETING_BY_LANG[pageLang];
    const welcome: ChatMessage[] = [{ id: "welcome-alejandro", role: "assistant", content: g.msg, lang: pageLang }];
    setActiveLang(pageLang);
    activeLangRef.current = pageLang;
    setLanguageConfirmed(false);
    languageConfirmedRef.current = false;
    setInteractionChosen("none");
    setMessages(welcome);
    messagesRef.current = welcome;
    const emptyProfile: ClientProfile = {
      name: "",
      purpose: "",
      budget: "",
      property_type: "",
      zone: "",
      property_query: "",
      email: "",
      phone: "",
    };
    setProfile(emptyProfile);
    profileRef.current = emptyProfile;
    setQuickReplies([]);
    setOffMarketState({ requested: false, summary: "" });
    setRecommendedCodes([]);
    recommendedCodesRef.current = [];
    lastInteractionAtRef.current = 0;
    setShowHandoffForm(false);
    setHandoffResult(null);
    setHandoffError("");
    setAutoCapturedCode("");
    try {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(ALEJANDRO_STORAGE_KEY);
      }
    } catch {
      // non-blocking
    }
  }, [endVoiceCall, pageLang]);

  // Warm initial greeting ONLY on brand-new conversations (never overwrites restored persistent history!)
  useEffect(() => {
    if (isOpen && hydratedRef.current && messages.length === 0) {
      const g = GREETING_BY_LANG[activeLang];
      const welcomeId = "welcome-alejandro";
      const initMsgs: ChatMessage[] = [{ id: welcomeId, role: "assistant", content: g.msg, lang: activeLang }];
      setMessages(initMsgs);
      messagesRef.current = initMsgs;
      setQuickReplies([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, showHandoffForm, isThinking, quickReplies, voicePhase, micError]);

  const sendUserText = useCallback(
    async (rawText: string) => {
      const userMsg = rawText.trim();
      if (!userMsg || isThinking) return;

      if (interactionChosen === "none") {
        setInteractionChosen("text");
      }

      const wasSpeaking = Boolean(speakingMsgId || loadingAudioMsgId);
      stopSpeaking();
      stopActiveRecorder(true);

      const nextUserEntry: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: userMsg,
      };
      const updatedMsgs = [...messagesRef.current, nextUserEntry];
      setMessages(updatedMsgs);
      messagesRef.current = updatedMsgs;
      setInput("");
      setQuickReplies([]);
      setIsThinking(true);

      const idleMinutes =
        lastInteractionAtRef.current > 0
          ? Math.max(0, Number(((Date.now() - lastInteractionAtRef.current) / 60000).toFixed(1)))
          : 0;

      try {
        const res = await fetch("/api/alejandro/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: sessionIdRef.current,
            page_lang: pageLang,
            active_lang: activeLangRef.current,
            language_confirmed: languageConfirmedRef.current,
            interrupted_previous: wasSpeaking,
            idle_minutes: idleMinutes,
            already_recommended_codes: recommendedCodesRef.current,
            current_property_slug: currentPropertySlug,
            profile: profileRef.current,
            messages: updatedMsgs.map((m) => ({ role: m.role, content: m.content })),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.reply) {
          throw new Error(data?.error || "No pudimos recibir respuesta.");
        }
        lastInteractionAtRef.current = Date.now();

        const replyLang = normLang(data.detected_language || activeLang);
        setActiveLang(replyLang);

        if (data.profile && typeof data.profile === "object") {
          setProfile((prev) => ({
            name: data.profile.name || prev.name,
            purpose: data.profile.purpose || prev.purpose,
            budget: data.profile.budget || prev.budget,
            property_type: data.profile.property_type || prev.property_type,
            zone: data.profile.zone || prev.zone,
            property_query: data.profile.property_query || prev.property_query,
            email: data.profile.email || prev.email,
            phone: data.profile.phone || prev.phone,
          }));
        }

        if (data.off_market_requested) {
          setOffMarketState((prev) => ({
            requested: true,
            summary: String(data.off_market_summary || prev.summary || ""),
          }));
        }

        const recList: RecommendedProperty[] = Array.isArray(data.recommended_properties)
          ? data.recommended_properties
          : [];
        if (recList.length > 0) {
          setRecommendedCodes((prev) => {
            const next = [...prev];
            for (const p of recList) {
              if (p.code && !next.includes(p.code)) next.push(p.code);
            }
            return next.slice(0, 8);
          });
        }

        if (data.auto_captured_code) {
          setAutoCapturedCode(String(data.auto_captured_code));
        }

        const assistantId = `a-${Date.now()}`;
        const assistantEntry: ChatMessage = {
          id: assistantId,
          role: "assistant",
          content: String(data.reply),
          lang: replyLang,
          properties: recList,
          catalogFilter:
            data.catalog_filter_action && typeof data.catalog_filter_action === "object"
              ? (data.catalog_filter_action as CatalogFilterAction)
              : null,
          offMarketRequested: Boolean(data.off_market_requested),
          askLanguageSwitch: Boolean(data.ask_language_switch),
        };

        setMessages((prev) => [...prev, assistantEntry]);
        setQuickReplies(Array.isArray(data.quick_replies) ? data.quick_replies : []);

        if (data.show_lead_card && !handoffResult) {
          setShowHandoffForm(true);
        }

        if (voiceModeAutoRead) {
          speakMessage(assistantId, assistantEntry.content, replyLang);
        }
      } catch {
        const fallbackText =
          activeLang === "en"
            ? "I had a brief connection hiccup, but I'm right here. Could you repeat that, or tap below to connect directly with our senior team?"
            : activeLang === "fr"
            ? "Petit souci de connexion, mais je suis là. Pouvez-vous répéter ou cliquer ci-dessous pour parler à un conseiller ?"
            : "Tuve un pequeño corte de conexión, pero sigo aquí contigo. ¿Me lo repites o prefieres conectar directo con nuestro equipo?";
        setMessages((prev) => [
          ...prev,
          { id: `err-${Date.now()}`, role: "assistant", content: fallbackText, lang: activeLang },
        ]);
      } finally {
        setIsThinking(false);
      }
    },
    [
      activeLang,
      currentPropertySlug,
      handoffResult,
      interactionChosen,
      isThinking,
      languageConfirmed,
      loadingAudioMsgId,
      messages,
      pageLang,
      profile,
      speakMessage,
      speakingMsgId,
      stopActiveRecorder,
      stopSpeaking,
      voiceModeAutoRead,
    ]
  );

  const handleLanguageSelect = (chosen: LangCode) => {
    stopSpeaking();
    setActiveLang(chosen);
    setLanguageConfirmed(true);
    const firstName = profile.name ? profile.name.split(" ")[0] : "";
    const hasConversation = messages.length > 2;
    const confirmCopy: Record<LangCode, string> = {
      es: hasConversation
        ? `¡Perfecto${firstName ? `, ${firstName}` : ""}! Seguimos en español con mucho gusto.`
        : "¡Perfecto! Seguimos en español con mucho gusto. Cuéntame, ¿en qué puedo ayudarte hoy?",
      en: hasConversation
        ? `Wonderful${firstName ? `, ${firstName}` : ""}! Let's continue in English.`
        : "Wonderful! Let's continue in English. How can I best help you with Punta Cana properties today?",
      fr: hasConversation
        ? `Parfait${firstName ? `, ${firstName}` : ""} ! Continuons en français avec plaisir.`
        : "Parfait ! Continuons en français avec plaisir. Comment puis-je vous aider aujourd'hui ?",
    };
    const cid = `lang-${Date.now()}`;
    setMessages((prev) => [
      ...prev.map((m) => ({ ...m, askLanguageSwitch: false })),
      { id: cid, role: "assistant", content: confirmCopy[chosen], lang: chosen },
    ]);
    if (voiceModeAutoRead || voiceCallActiveRef.current) {
      speakMessage(cid, confirmCopy[chosen], chosen);
    }
  };

  const handleHandoffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.name.trim() || !profile.email.trim()) return;
    stopSpeaking();
    setHandoffSending(true);
    setHandoffError("");
    try {
      const res = await fetch("/api/chatbot-handoff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionIdRef.current,
          lang: activeLang,
          name: profile.name.trim(),
          email: profile.email.trim(),
          phone: profile.phone.trim(),
          budget: profile.budget.trim(),
          zone: [profile.zone.trim(), profile.purpose.trim()].filter(Boolean).join(" · "),
          property_query: profile.property_query.trim() || offMarketState.summary,
          ai_context: {
            session_id: sessionIdRef.current,
            purpose: profile.purpose.trim(),
            budget: profile.budget.trim(),
            zone: profile.zone.trim(),
            property_type: profile.property_type.trim(),
            off_market_requested: offMarketState.requested,
            off_market_summary: offMarketState.summary,
            recommended_codes: recommendedCodes,
          },
          transcript: messages.map((m) => ({ role: m.role, content: m.content })),
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "No se pudo transferir al asesor.");
      }
      const code = data?.inquiry?.inquiry_code || autoCapturedCode || "INQ-AI";
      const doneMsg =
        activeLang === "en"
          ? `Thank you, ${profile.name.trim().split(" ")[0]}! Your preferences and full summary were shared with Ulises and our senior team under reference ${code}. We will reply within the next 24 hours according to our availability.`
          : activeLang === "fr"
          ? `Merci ${profile.name.trim().split(" ")[0]} ! Vos critères ont été transmis à Ulises et à notre équipe senior sous la référence ${code}. Nous vous répondrons sous 24 heures selon nos disponibilités.`
          : `¡Gracias, ${profile.name.trim().split(" ")[0]}! Ya compartí tu perfil y todo nuestro historial con Ulises y nuestro equipo senior bajo la referencia ${code}. Te responderemos dentro de las próximas 24 horas según nuestra disponibilidad.`;
      setHandoffResult({ code, message: doneMsg });
      setShowHandoffForm(false);
      const mid = `handoff-${Date.now()}`;
      setMessages((prev) => [...prev, { id: mid, role: "assistant", content: doneMsg, lang: activeLang }]);
      if (voiceModeAutoRead || voiceCallActiveRef.current) {
        speakMessage(mid, doneMsg, activeLang);
      }
    } catch (err: any) {
      setHandoffError(err?.message || "Error al conectar con un asesor.");
    } finally {
      setHandoffSending(false);
    }
  };

  const waFollowUpText = encodeURIComponent(
    activeLang === "en"
      ? `Hello, I just chatted with Alejandro on the website${profile.name ? ` (I'm ${profile.name})` : ""}${profile.purpose ? ` regarding ${profile.purpose}` : ""} and would like personalized options.`
      : activeLang === "fr"
      ? `Bonjour, je viens de discuter avec Alejandro sur le site${profile.name ? ` (je suis ${profile.name})` : ""} et j'aimerais recevoir des options personnalisées.`
      : `Hola, acabo de conversar con Alejandro en la web${profile.name ? ` (soy ${profile.name})` : ""}${profile.purpose ? ` sobre ${profile.purpose}` : ""} y me gustaría recibir opciones personalizadas.`
  );

  const G = GREETING_BY_LANG[activeLang];
  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === "assistant");
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");

  return (
    <>
      {/* Floating Alejandro Concierge Launcher */}
      <div className="fixed bottom-5 right-5 z-[1000] flex items-end gap-2.5">
        {!isOpen && showBubbleHint && (
          <div className="hidden sm:flex items-center gap-2 bg-[#111216]/95 border border-luxury-gold/55 text-white text-xs px-3.5 py-2 rounded-full shadow-2xl backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                setShowBubbleHint(false);
                setIsOpen(true);
              }}
              className="font-medium hover:text-luxury-gold transition cursor-pointer inline-flex items-center gap-1.5"
            >
              <FaMicrophone className="text-luxury-gold text-[10px]" />
              {G.bubbleHint}
            </button>
            <button
              type="button"
              onClick={() => setShowBubbleHint(false)}
              aria-label="Ocultar aviso"
              className="text-gray-400 hover:text-white text-[10px] cursor-pointer"
            >
              <FaTimes />
            </button>
          </div>
        )}

        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            if (isOpen) {
              endVoiceCall();
            }
            setShowBubbleHint(false);
            setIsOpen(!isOpen);
          }}
          data-ai-assistant-toggle="true"
          data-alejandro-avatar-btn="true"
          className="relative w-16 h-16 rounded-full shadow-2xl border-2 border-luxury-gold bg-black flex items-center justify-center overflow-visible cursor-pointer group"
          title={isOpen ? "Cerrar chat con Alejandro" : "Hablar con Alejandro · Asesor Privado PCI"}
          aria-label={isOpen ? "Cerrar chat con Alejandro" : "Hablar con Alejandro · Asesor Privado PCI"}
        >
          {isOpen ? (
            <span className="w-full h-full rounded-full bg-luxury-gold text-black flex items-center justify-center text-xl">
              <FaTimes />
            </span>
          ) : (
            <img
              src="/images/alejandro-concierge.jpg"
              alt="Alejandro · Asesor Privado Punta Cana Investments"
              className="w-full h-full rounded-full object-cover"
            />
          )}
          {!isOpen && (
            <span className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-400 rounded-full border-2 border-black shadow" />
          )}
        </motion.button>
      </div>

      {/* Alejandro Chat & Live Voice Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            data-ai-assistant-window="true"
            data-alejandro-concierge="true"
            className="fixed bottom-24 left-3 right-3 sm:left-auto sm:right-5 z-[1000] sm:w-[405px] h-[610px] max-h-[82vh] bg-[#111216] border border-luxury-gold/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden backdrop-blur-xl"
          >
            {/* Header with Alejandro Portrait + Prominent Live Voice Call Button */}
            <div className="bg-gradient-to-r from-[#171510] via-[#121318] to-[#171510] border-b border-luxury-gold/40 px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <img
                    src="/images/alejandro-concierge.jpg"
                    alt="Alejandro"
                    className={`w-11 h-11 rounded-full object-cover border-2 ${
                      voicePhase === "listening" || speakingMsgId
                        ? "border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.6)]"
                        : "border-luxury-gold"
                    }`}
                  />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#111216]" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white leading-tight flex items-center gap-1.5">
                    <span>Alejandro</span>
                    <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-luxury-gold/20 border border-luxury-gold/40 text-luxury-gold font-bold">
                      PCI
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-300 truncate">
                    {voicePhase === "connecting"
                      ? T.connecting
                      : voicePhase === "listening" || quickRecording
                      ? T.listening
                      : speakingMsgId || voicePhase === "speaking"
                      ? T.speaking
                      : isThinking || voicePhase === "thinking"
                      ? T.thinking
                      : T.online}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {/* Prominent Live Voice Call Button */}
                <button
                  type="button"
                  data-alejandro-call-btn="true"
                  data-alejandro-voice-toggle="true"
                  onClick={() => {
                    if (voiceCallActive) {
                      endVoiceCall();
                    } else {
                      startLiveVoiceCall();
                    }
                  }}
                  title={voiceCallActive ? T.voiceSwitchToText : T.voiceBtn}
                  className={`h-8 px-3 rounded-full text-[11px] font-bold border inline-flex items-center gap-1.5 transition cursor-pointer shadow ${
                    voiceCallActive
                      ? "bg-emerald-500 text-black border-emerald-400 animate-pulse"
                      : "bg-luxury-gold text-black border-luxury-gold hover:bg-white shadow-[0_0_14px_rgba(212,175,55,0.4)]"
                  }`}
                >
                  <FaMicrophone className="text-[11px]" />
                  <span>{voiceCallActive ? T.inCallBadge : T.voiceBtn}</span>
                </button>

                {/* Discreet Reset button only when an ongoing conversation already exists */}
                {messages.some((m) => m.role === "user") && (
                  <button
                    type="button"
                    data-alejandro-reset-btn="true"
                    onClick={resetConversation}
                    className="w-8 h-8 rounded-lg bg-black/50 border border-white/15 text-gray-400 hover:text-luxury-gold flex items-center justify-center cursor-pointer transition"
                    title={
                      activeLang === "en"
                        ? "Start a new conversation"
                        : activeLang === "fr"
                        ? "Nouvelle conversation"
                        : "Iniciar nueva conversación"
                    }
                    aria-label="Nueva conversación"
                  >
                    <FaRedo className="text-[11px]" />
                  </button>
                )}

                {/* Close */}
                <button
                  type="button"
                  onClick={() => {
                    endVoiceCall();
                    setIsOpen(false);
                  }}
                  className="w-8 h-8 rounded-lg bg-black/50 border border-white/15 text-gray-300 hover:text-white flex items-center justify-center cursor-pointer"
                  title="Cerrar chat"
                  aria-label="Cerrar chat"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            {/* Mic Permission / Hardware Error Banner (never silent! includes iPhone Safari instructions + Retry CTA) */}
            {micError && (
              <div
                data-alejandro-mic-error="true"
                className="px-3.5 py-2.5 bg-amber-950/90 border-b border-amber-400/50 text-amber-100 text-[11px] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="leading-snug">{micError}</span>
                  <button
                    type="button"
                    onClick={() => setMicError("")}
                    className="text-amber-300 hover:text-white shrink-0 cursor-pointer"
                    aria-label="Cerrar aviso"
                  >
                    <FaTimes />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-alejandro-mic-retry="true"
                    onClick={() => {
                      setMicError("");
                      startLiveVoiceCall();
                    }}
                    className="px-3 py-1 rounded-full bg-luxury-gold hover:bg-white text-black font-bold text-[10px] inline-flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <FaMicrophone className="text-[9px]" />
                    {activeLang === "en"
                      ? "Retry microphone"
                      : activeLang === "fr"
                      ? "Réessayer le micro"
                      : "Reintentar micrófono"}
                  </button>
                </div>
              </div>
            )}

            {/* LIVE VOICE CALL STAGE (Gemini-Live-App style hands-free conversation!) */}
            {voiceCallActive ? (
              <div
                ref={scrollRef}
                data-alejandro-voice-stage="true"
                className="flex-1 overflow-y-auto bg-gradient-to-b from-[#14120c] via-[#0d0e12] to-[#090a0d] px-4 py-5 flex flex-col items-center gap-4 custom-scrollbar"
              >
                {/* Animated Interactive Portrait Orb */}
                <div className="relative flex flex-col items-center pt-2">
                  <div className="relative flex items-center justify-center w-36 h-36">
                    {/* Outer Reactive Soundwave Ring */}
                    <span
                      className={`absolute inset-0 rounded-full transition-transform duration-100 ${
                        voicePhase === "listening"
                          ? "bg-luxury-gold/20 border border-luxury-gold/60"
                          : voicePhase === "speaking" || Boolean(fillerCaption)
                          ? "bg-emerald-400/20 border border-emerald-400/60 animate-ping"
                          : voicePhase === "thinking"
                          ? "bg-luxury-gold/15 border border-luxury-gold/40 animate-pulse"
                          : "bg-white/5 border border-white/15"
                      }`}
                      style={
                        voicePhase === "listening"
                          ? { transform: `scale(${1 + micLevel * 0.35})` }
                          : undefined
                      }
                    />
                    {/* Middle Halo */}
                    <span
                      className={`absolute inset-3 rounded-full transition-transform duration-100 ${
                        voicePhase === "listening"
                          ? "bg-luxury-gold/25 border border-luxury-gold/80"
                          : voicePhase === "speaking"
                          ? "bg-emerald-400/25 border border-emerald-400/70"
                          : "bg-luxury-gold/10 border border-luxury-gold/30"
                      }`}
                      style={
                        voicePhase === "listening"
                          ? { transform: `scale(${1 + micLevel * 0.2})` }
                          : undefined
                      }
                    />

                    {/* Tappable Center Orb (Interrupt or Send Now) */}
                    <button
                      type="button"
                      data-alejandro-voice-orb="true"
                      onClick={handleVoiceOrbTap}
                      className="relative z-10 w-24 h-24 rounded-full overflow-hidden border-2 border-luxury-gold shadow-[0_0_24px_rgba(212,175,55,0.45)] cursor-pointer group"
                      title={voicePhase === "speaking" ? T.voiceInterrupt : T.voiceSendNow}
                    >
                      <img
                        src="/images/alejandro-concierge.jpg"
                        alt="Alejandro en vivo"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-lg">
                        <FaMicrophone />
                      </span>
                    </button>
                  </div>

                  {/* Live Voice State Label */}
                  <div
                    data-alejandro-voice-status="true"
                    className={`mt-2 text-xs font-bold tracking-wide text-center ${
                      voicePhase === "listening"
                        ? "text-luxury-gold"
                        : voicePhase === "speaking"
                        ? "text-emerald-300"
                        : "text-gray-200"
                    }`}
                  >
                    {voicePhase === "connecting"
                      ? T.connecting
                      : voicePhase === "listening"
                      ? T.voiceStageListening
                      : voicePhase === "speaking"
                      ? T.voiceStageSpeaking
                      : voicePhase === "thinking"
                      ? T.voiceStageThinking
                      : T.online}
                  </div>
                  <p className="text-[11px] text-gray-400 text-center max-w-[290px] mt-1 leading-snug">
                    {T.voiceHint}
                  </p>
                </div>

                {/* Live Call Action Buttons */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {voicePhase === "listening" && (
                    <button
                      type="button"
                      data-alejandro-voice-send-now="true"
                      onClick={() => stopActiveRecorder(false)}
                      className="px-4 py-2 rounded-full bg-luxury-gold hover:bg-white text-black text-xs font-bold inline-flex items-center gap-1.5 shadow-lg cursor-pointer transition"
                    >
                      <FaRegPaperPlane className="text-[11px]" /> {T.voiceSendNow}
                    </button>
                  )}
                  {(voicePhase === "speaking" || voicePhase === "thinking" || speakingMsgId || Boolean(fillerCaption)) && (
                    <button
                      type="button"
                      data-alejandro-voice-interrupt="true"
                      onClick={handleVoiceOrbTap}
                      className="px-4 py-2 rounded-full bg-luxury-gold hover:bg-white text-black text-xs font-bold inline-flex items-center gap-1.5 shadow-lg cursor-pointer transition"
                    >
                      <FaMicrophone className="text-[11px]" /> {T.voiceInterrupt}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const nextMute = !voiceMuted;
                      setVoiceMuted(nextMute);
                      voiceMutedRef.current = nextMute;
                      if (nextMute) {
                        stopActiveRecorder(true);
                        setVoicePhase("idle");
                      } else {
                        beginListeningTurn(true);
                      }
                    }}
                    className={`px-3 py-2 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition ${
                      voiceMuted
                        ? "bg-red-950/70 border-red-400/50 text-red-200"
                        : "bg-zinc-900 border-white/15 text-gray-200 hover:border-luxury-gold"
                    }`}
                  >
                    {voiceMuted ? <FaMicrophoneSlash /> : <FaMicrophone />}
                    {voiceMuted ? T.voiceUnmute : T.voiceMute}
                  </button>
                  <button
                    type="button"
                    data-alejandro-switch-text="true"
                    onClick={() => {
                      endVoiceCall();
                      setInteractionChosen("text");
                    }}
                    className="px-3 py-2 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-white/15 text-gray-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <FaKeyboard /> {T.voiceSwitchToText}
                  </button>
                </div>

                {/* Live Subtitles & Latest Property Cards During Voice Call */}
                <div className="w-full space-y-2.5 pt-1">
                  {!lastUserMsg && !fillerCaption && (
                    <div
                      data-alejandro-voice-ready-prompt="true"
                      className="rounded-xl bg-[#1a1c22] border border-luxury-gold/25 px-3.5 py-2.5 text-xs text-gray-200 leading-relaxed text-center"
                    >
                      {activeLang === "en"
                        ? "I'm listening. Say hello or tell me directly what property you're looking for in Punta Cana."
                        : activeLang === "fr"
                        ? "Je vous écoute. Dites bonjour ou expliquez-moi directement le bien que vous recherchez à Punta Cana."
                        : "Estoy aquí escuchándote. Salúdame o cuéntame directamente qué propiedad buscas en Punta Cana."}
                    </div>
                  )}
                  {lastUserMsg && (
                    <div className="rounded-xl bg-luxury-gold/15 border border-luxury-gold/30 px-3 py-2 text-xs text-amber-100">
                      <span className="text-[10px] uppercase tracking-wider text-luxury-gold font-bold block mb-0.5">
                        Tú dijiste
                      </span>
                      {lastUserMsg.content}
                    </div>
                  )}
                  {fillerCaption && (
                    <div
                      data-alejandro-filler-caption="true"
                      className="rounded-xl bg-emerald-950/50 border border-emerald-400/45 px-3 py-2.5 text-xs text-emerald-100 leading-relaxed flex items-start gap-2 animate-pulse"
                    >
                      <FaVolumeUp className="text-emerald-300 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold block mb-0.5">
                          Alejandro · En vivo
                        </span>
                        {fillerCaption}
                      </div>
                    </div>
                  )}
                  {!fillerCaption && lastAssistantMsg && lastAssistantMsg.id !== "welcome-alejandro" && (
                    <div className="rounded-xl bg-[#1a1c22] border border-white/10 px-3 py-2.5 text-xs text-gray-100 leading-relaxed">
                      <span className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold block mb-0.5">
                        Alejandro
                      </span>
                      {lastAssistantMsg.content}
                    </div>
                  )}

                  {lastAssistantMsg?.catalogFilter?.url && (
                    <button
                      type="button"
                      data-alejandro-page-filter-btn="true"
                      onClick={() => router.push(lastAssistantMsg.catalogFilter!.url)}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-luxury-gold/15 hover:bg-luxury-gold text-luxury-gold hover:text-black border border-luxury-gold/55 text-[11px] font-bold transition cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <FaSlidersH className="shrink-0" />
                        <span className="truncate">{lastAssistantMsg.catalogFilter.label}</span>
                      </span>
                      <span className="shrink-0">→</span>
                    </button>
                  )}

                  {Array.isArray(lastAssistantMsg?.properties) && lastAssistantMsg.properties.length > 0 && (
                    <div className="space-y-2" data-alejandro-property-cards="true">
                      {lastAssistantMsg.properties.slice(0, 2).map((p) => (
                        <div
                          key={p.id}
                          className="rounded-xl bg-[#15171d] border border-luxury-gold/35 overflow-hidden flex gap-2.5 p-2"
                        >
                          {p.image_url && (
                            <img
                              src={p.image_url}
                              alt={p.title}
                              className="w-14 h-14 rounded-lg object-cover shrink-0 border border-white/10"
                            />
                          )}
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="text-[10px] font-mono font-bold text-luxury-gold truncate">
                              {p.code} · {p.location}
                            </div>
                            <div className="text-xs font-bold text-white leading-tight line-clamp-1">
                              {p.title}
                            </div>
                            <div className="text-xs font-extrabold text-luxury-gold">{p.price_display}</div>
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              <a
                                href={p.web_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white text-[10px] font-semibold"
                              >
                                <FaExternalLinkAlt className="text-[8px]" /> {T.viewListing}
                              </a>
                              <a
                                href={p.brochure_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-luxury-gold/20 border border-luxury-gold/50 text-luxury-gold hover:bg-luxury-gold hover:text-black text-[10px] font-bold"
                              >
                                <FaFilePdf className="text-[9px]" /> {T.brochurePdf}
                              </a>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {showHandoffForm && !handoffResult && (
                    <button
                      type="button"
                      onClick={() => {
                        endVoiceCall();
                        setInteractionChosen("text");
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-luxury-gold text-black text-xs font-bold flex items-center justify-center gap-2 cursor-pointer hover:bg-white transition"
                    >
                      <FaUserTie /> {T.formTitle} →
                    </button>
                  )}
                </div>

                {/* Bottom Hang Up Bar */}
                <div className="mt-auto pt-2 w-full flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      endVoiceCall();
                      setInteractionChosen("text");
                    }}
                    className="px-4 py-2 rounded-full bg-red-600/90 hover:bg-red-500 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow"
                  >
                    <FaPhoneSlash /> {activeLang === "en" ? "End voice call" : activeLang === "fr" ? "Terminer l'appel" : "Finalizar voz"}
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* WRITTEN CHAT MESSAGES AREA */}
                <div
                  ref={scrollRef}
                  className="flex-1 px-3.5 py-4 overflow-y-auto space-y-3 bg-black/60 custom-scrollbar"
                >
                  {messages.map((msg) => {
                    const isBot = msg.role === "assistant";
                    const isThisSpeaking = speakingMsgId === msg.id;
                    const isThisLoadingAudio = loadingAudioMsgId === msg.id;
                    return (
                      <div key={msg.id} className="space-y-2">
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex items-end gap-2 ${isBot ? "justify-start" : "justify-end"}`}
                        >
                          {isBot && (
                            <img
                              src="/images/alejandro-concierge.jpg"
                              alt="Alejandro"
                              className="w-6 h-6 rounded-full object-cover border border-luxury-gold/70 shrink-0 mb-0.5"
                            />
                          )}
                          <div
                            className={`max-w-[84%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed ${
                              isBot
                                ? "bg-[#1a1c22] text-gray-100 border border-white/10 rounded-bl-sm"
                                : "bg-luxury-gold text-black font-medium rounded-br-sm"
                            }`}
                          >
                            <div className="whitespace-pre-line">{msg.content}</div>
                            {isBot && (
                              <div className="mt-1.5 flex items-center justify-end">
                                <button
                                  type="button"
                                  data-alejandro-msg-speak="true"
                                  onClick={() => speakMessage(msg.id, msg.content, msg.lang || activeLang)}
                                  className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full transition cursor-pointer ${
                                    isThisSpeaking
                                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                                      : "text-gray-400 hover:text-luxury-gold"
                                  }`}
                                >
                                  {isThisSpeaking ? (
                                    <>
                                      <FaStop className="text-[8px]" /> {T.stopBtn}
                                    </>
                                  ) : isThisLoadingAudio ? (
                                    <>...</>
                                  ) : (
                                    <>
                                      <FaVolumeUp className="text-[10px]" /> {T.listenBtn}
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        </motion.div>

                        {/* Prominent Voice vs Text Mode Picker right under Opening Greeting */}
                        {msg.id === "welcome-alejandro" && interactionChosen === "none" && (
                          <div
                            data-alejandro-mode-picker="true"
                            className="pl-8 grid grid-cols-1 gap-2 pt-1"
                          >
                            <button
                              type="button"
                              data-alejandro-choose-voice="true"
                              onClick={startLiveVoiceCall}
                              className="w-full text-left p-3 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#e5c55a] to-[#c9a230] hover:brightness-110 text-black shadow-[0_6px_22px_rgba(212,175,55,0.35)] transition cursor-pointer flex items-center gap-3"
                            >
                              <span className="w-10 h-10 rounded-full bg-black text-luxury-gold flex items-center justify-center shrink-0 text-base shadow">
                                <FaMicrophone />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-xs font-extrabold uppercase tracking-wide">
                                  {G.chooseVoiceTitle}
                                </span>
                                <span className="block text-[11px] text-black/80 leading-snug mt-0.5">
                                  {G.chooseVoiceSub}
                                </span>
                              </span>
                            </button>

                            <button
                              type="button"
                              data-alejandro-choose-text="true"
                              onClick={() => {
                                setInteractionChosen("text");
                                setQuickReplies(G.qrs);
                              }}
                              className="w-full text-left p-3 rounded-xl bg-[#16181f] hover:bg-[#1e212b] border border-luxury-gold/45 text-white transition cursor-pointer flex items-center gap-3"
                            >
                              <span className="w-10 h-10 rounded-full bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold flex items-center justify-center shrink-0 text-base">
                                <FaKeyboard />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-xs font-bold text-white">
                                  {G.chooseTextTitle}
                                </span>
                                <span className="block text-[11px] text-gray-400 leading-snug mt-0.5">
                                  {G.chooseTextSub}
                                </span>
                              </span>
                            </button>
                          </div>
                        )}

                        {/* Polite Dynamic Language Switch Buttons */}
                        {isBot && msg.askLanguageSwitch && !languageConfirmed && (
                          <div data-alejandro-lang-switch="true" className="pl-8 space-y-1.5">
                            <div className="text-[10px] text-gray-400">{T.langSwitchPrompt}</div>
                            <div className="flex flex-wrap gap-1.5">
                              {(
                                [
                                  { code: "es", label: "Español" },
                                  { code: "en", label: "English" },
                                  { code: "fr", label: "Français" },
                                ] as Array<{ code: LangCode; label: string }>
                              ).map((opt) => (
                                <button
                                  key={opt.code}
                                  type="button"
                                  data-alejandro-lang-choice={opt.code}
                                  onClick={() => handleLanguageSelect(opt.code)}
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                                    activeLang === opt.code
                                      ? "bg-luxury-gold text-black border-luxury-gold"
                                      : "bg-zinc-900 text-gray-200 border-white/20 hover:border-luxury-gold"
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Interactive Page Filter Button (Syncs Live Website Catalog) */}
                        {isBot && msg.catalogFilter && msg.catalogFilter.url && (
                          <div className="pl-8">
                            <button
                              type="button"
                              data-alejandro-page-filter-btn="true"
                              onClick={() => router.push(msg.catalogFilter!.url)}
                              className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-luxury-gold/15 hover:bg-luxury-gold text-luxury-gold hover:text-black border border-luxury-gold/55 text-[11px] font-bold transition cursor-pointer"
                            >
                              <span className="inline-flex items-center gap-1.5 truncate">
                                <FaSlidersH className="shrink-0" />
                                <span className="truncate">{msg.catalogFilter.label}</span>
                              </span>
                              <span className="shrink-0">→</span>
                            </button>
                          </div>
                        )}

                        {/* Off-Market / Private Sourcing Badge */}
                        {isBot && msg.offMarketRequested && (
                          <div data-alejandro-offmarket-badge="true" className="pl-8">
                            <div className="px-3 py-2 rounded-xl bg-[#241c09] border border-luxury-gold/50 text-[11px] text-amber-100 leading-snug">
                              <span className="font-bold text-luxury-gold block text-[10px] uppercase tracking-wider mb-0.5">
                                {activeLang === "en"
                                  ? "Private Portfolio & Bespoke Sourcing · Reply ≤24h"
                                  : activeLang === "fr"
                                  ? "Portefeuille Privé & Recherche Sur Mesure · Réponse ≤24h"
                                  : "Cartera Privada & Búsqueda a la Medida · Respuesta ≤24h"}
                              </span>
                              {activeLang === "en"
                                ? "We continuously upload properties and source off-market options directly with Ulises & our senior advisors."
                                : activeLang === "fr"
                                ? "Nous ajoutons continuellement de nouveaux biens et recherchons sur mesure avec Ulises et nos conseillers."
                                : "Subimos propiedades continuamente y buscamos opciones privadas directamente con Ulises y nuestro equipo humano."}
                            </div>
                          </div>
                        )}

                        {/* Recommended Live Property Cards Inside Chat */}
                        {isBot && Array.isArray(msg.properties) && msg.properties.length > 0 && (
                          <div className="pl-8 space-y-2" data-alejandro-property-cards="true">
                            {msg.properties.map((p) => (
                              <div
                                key={p.id}
                                className="rounded-xl bg-[#15171d] border border-luxury-gold/35 overflow-hidden flex gap-2.5 p-2"
                              >
                                {p.image_url && (
                                  <img
                                    src={p.image_url}
                                    alt={p.title}
                                    className="w-16 h-16 rounded-lg object-cover shrink-0 border border-white/10"
                                  />
                                )}
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="text-[10px] font-mono font-bold text-luxury-gold truncate">
                                    {p.code} · {p.location}
                                  </div>
                                  <div className="text-xs font-bold text-white leading-tight line-clamp-1">
                                    {p.title}
                                  </div>
                                  <div className="text-xs font-extrabold text-luxury-gold">{p.price_display}</div>
                                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                                    <a
                                      href={p.web_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white text-[10px] font-semibold"
                                    >
                                      <FaExternalLinkAlt className="text-[8px]" /> {T.viewListing}
                                    </a>
                                    <a
                                      href={p.brochure_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-luxury-gold/20 border border-luxury-gold/50 text-luxury-gold hover:bg-luxury-gold hover:text-black text-[10px] font-bold"
                                    >
                                      <FaFilePdf className="text-[9px]" /> {T.brochurePdf}
                                    </a>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Typing / Listening Indicator */}
                  {(isThinking || quickRecording) && (
                    <div className="flex items-center gap-2 pl-1">
                      <img
                        src="/images/alejandro-concierge.jpg"
                        alt="Alejandro"
                        className="w-6 h-6 rounded-full object-cover border border-luxury-gold/70"
                      />
                      <div className="px-3 py-2 rounded-2xl bg-[#1a1c22] border border-luxury-gold/35 text-xs text-gray-200 flex items-center gap-2">
                        {quickRecording ? (
                          <>
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                            <span>{T.voiceStageListening}</span>
                          </>
                        ) : fillerCaption ? (
                          <>
                            <FaVolumeUp className="text-emerald-300 shrink-0 animate-pulse" />
                            <span className="text-emerald-100">{fillerCaption}</span>
                          </>
                        ) : (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold animate-bounce" />
                            <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold animate-bounce [animation-delay:120ms]" />
                            <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold animate-bounce [animation-delay:240ms]" />
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Contextual Quick Reply Chips */}
                  {!isThinking && !quickRecording && quickReplies.length > 0 && !showHandoffForm && (
                    <div className="pl-8 flex flex-wrap gap-1.5" data-alejandro-quick-replies="true">
                      {quickReplies.map((qr) => (
                        <button
                          key={qr}
                          type="button"
                          onClick={() => sendUserText(qr)}
                          className="px-3 py-1.5 rounded-full bg-[#16181f] border border-luxury-gold/45 text-luxury-gold hover:bg-luxury-gold hover:text-black text-[11px] font-semibold transition cursor-pointer"
                        >
                          {qr}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Handoff Confirmation */}
                  {handoffResult && (
                    <div
                      data-ai-handoff-confirmation={handoffResult.code}
                      className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-400/45 text-emerald-100 text-xs space-y-2"
                    >
                      <div className="font-bold flex items-center gap-1.5 text-emerald-300">
                        <FaCheckCircle /> CRM · {handoffResult.code}
                      </div>
                      <p className="leading-relaxed">{handoffResult.message}</p>
                      <a
                        href={`https://wa.me/${officialWa.digits}?text=${waFollowUpText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] transition"
                      >
                        <FaWhatsapp /> {T.waBtn}
                      </a>
                    </div>
                  )}

                  {/* Friendly Pre-Filled Mini-Form Inside Chat */}
                  {showHandoffForm && !handoffResult && (
                    <form
                      onSubmit={handleHandoffSubmit}
                      data-ai-handoff-form="true"
                      className="p-3.5 rounded-xl bg-[#16181f] border border-luxury-gold/55 space-y-2 text-xs shadow-lg"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-luxury-gold uppercase tracking-wider text-[10px]">
                          {T.formTitle}
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowHandoffForm(false)}
                          className="text-gray-400 hover:text-white cursor-pointer"
                          aria-label="Cerrar formulario"
                        >
                          <FaTimes />
                        </button>
                      </div>
                      <p className="text-[11px] text-gray-300">{T.formSub}</p>
                      {handoffError && <p className="text-red-300 text-[11px]">{handoffError}</p>}

                      <input
                        type="text"
                        required
                        placeholder={
                          activeLang === "en"
                            ? "Your full name *"
                            : activeLang === "fr"
                            ? "Votre nom complet *"
                            : "Tu nombre completo *"
                        }
                        value={profile.name}
                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                        className="w-full bg-black border border-white/20 focus:border-luxury-gold rounded-lg px-2.5 py-2 text-white outline-none"
                      />
                      <input
                        type="email"
                        required
                        placeholder={
                          activeLang === "en"
                            ? "Email address *"
                            : activeLang === "fr"
                            ? "Adresse e-mail *"
                            : "Tu correo electrónico *"
                        }
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                        className="w-full bg-black border border-white/20 focus:border-luxury-gold rounded-lg px-2.5 py-2 text-white outline-none"
                      />
                      <input
                        type="tel"
                        placeholder={
                          activeLang === "en"
                            ? "WhatsApp / Phone (optional)"
                            : activeLang === "fr"
                            ? "WhatsApp / Téléphone (optionnel)"
                            : "WhatsApp o teléfono (opcional)"
                        }
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        className="w-full bg-black border border-white/20 focus:border-luxury-gold rounded-lg px-2.5 py-2 text-white outline-none"
                      />
                      <input
                        type="text"
                        placeholder={T.purposePlaceholder}
                        value={profile.purpose}
                        onChange={(e) => setProfile({ ...profile, purpose: e.target.value })}
                        className="w-full bg-black border border-white/15 rounded-lg px-2.5 py-1.5 text-gray-200 outline-none"
                      />
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          placeholder={activeLang === "en" ? "Budget (USD)" : "Presupuesto (USD)"}
                          value={profile.budget}
                          onChange={(e) => setProfile({ ...profile, budget: e.target.value })}
                          className="bg-black border border-white/15 rounded-lg px-2 py-1.5 text-gray-200 outline-none"
                        />
                        <input
                          type="text"
                          placeholder={activeLang === "en" ? "Preferred zone" : "Zona"}
                          value={profile.zone}
                          onChange={(e) => setProfile({ ...profile, zone: e.target.value })}
                          className="bg-black border border-white/15 rounded-lg px-2 py-1.5 text-gray-200 outline-none"
                        />
                      </div>
                      <p className="text-[10px] text-amber-200/85 leading-snug">
                        {activeLang === "en"
                          ? "Ulises or a senior human advisor will respond within the next 24 hours based on availability."
                          : activeLang === "fr"
                          ? "Ulises ou un conseiller humain vous répondra sous 24 heures selon nos disponibilités."
                          : "Ulises o un asesor humano de nuestro equipo te contestará dentro de las próximas 24 horas según disponibilidad."}
                      </p>
                      <button
                        type="submit"
                        disabled={handoffSending}
                        data-ai-handoff-submit="true"
                        className="w-full bg-luxury-gold text-black font-bold py-2.5 rounded-lg hover:bg-white transition-colors cursor-pointer"
                      >
                        {handoffSending ? T.submittingBtn : T.submitBtn}
                      </button>
                    </form>
                  )}
                </div>

                {/* Input Area with Prominent Glowing Gold Mic + Instant Barge-In */}
                <div className="p-3 bg-[#14161c] border-t border-white/10 space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleQuickMicToggle}
                      data-alejandro-mic-btn="true"
                      title={quickRecording ? "Enviar audio ahora" : "Hablar con Alejandro"}
                      aria-label={quickRecording ? "Enviar audio ahora" : "Hablar con Alejandro"}
                      className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer ${
                        quickRecording
                          ? "bg-red-600 text-white animate-pulse shadow-[0_0_16px_rgba(220,38,38,0.65)]"
                          : "bg-luxury-gold text-black hover:bg-white shadow-[0_0_16px_rgba(212,175,55,0.45)]"
                      }`}
                    >
                      {quickRecording ? <FaStop className="text-sm" /> : <FaMicrophone className="text-base" />}
                    </button>
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val.trim().length > 0 && (speakingMsgId || loadingAudioMsgId)) {
                          stopSpeaking();
                        }
                        setInput(val);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          sendUserText(input);
                        }
                      }}
                      data-ai-assistant-input="true"
                      placeholder={T.placeholder}
                      className="flex-1 min-w-0 bg-black border border-white/15 rounded-full px-3 py-2.5 text-xs text-white focus:border-luxury-gold outline-none"
                    />
                    <button
                      type="button"
                      disabled={isThinking || !input.trim()}
                      onClick={() => sendUserText(input)}
                      data-ai-assistant-send="true"
                      className="bg-zinc-800 hover:bg-luxury-gold text-luxury-gold hover:text-black border border-luxury-gold/40 w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 disabled:opacity-40 cursor-pointer"
                      title="Enviar mensaje"
                      aria-label="Enviar mensaje"
                    >
                      <FaRegPaperPlane className="text-xs" />
                    </button>
                  </div>

                  {/* Bottom Utility Bar: Mobile-Safe Wrapping — Language + Auto-Voice + WhatsApp + Advisor */}
                  <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1.5 text-[10px]">
                    <div className="flex items-center gap-0.5 sm:gap-1">
                      {(["es", "en", "fr"] as LangCode[]).map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setActiveLang(code);
                            setLanguageConfirmed(true);
                          }}
                          className={`px-1.5 sm:px-2 py-0.5 rounded font-bold uppercase transition cursor-pointer ${
                            activeLang === code
                              ? "bg-luxury-gold/25 text-luxury-gold border border-luxury-gold/50"
                              : "text-gray-400 hover:text-white"
                          }`}
                        >
                          {code}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          if (voiceModeAutoRead) {
                            stopSpeaking();
                            setVoiceModeAutoRead(false);
                          } else {
                            ensureUnlockedAudioEl();
                            setVoiceModeAutoRead(true);
                          }
                        }}
                        title={voiceModeAutoRead ? "Voz automática activa" : "Activar respuesta hablada"}
                        className={`ml-0.5 sm:ml-1 px-1.5 py-0.5 rounded border inline-flex items-center gap-1 cursor-pointer transition ${
                          voiceModeAutoRead
                            ? "border-emerald-400/50 text-emerald-300 bg-emerald-950/50"
                            : "border-white/10 text-gray-400 hover:text-luxury-gold"
                        }`}
                      >
                        {voiceModeAutoRead ? <FaVolumeUp /> : <FaVolumeMute />}
                      </button>
                      <a
                        href={`https://wa.me/${officialWa.digits}?text=${waFollowUpText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-1 text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 font-semibold whitespace-nowrap"
                      >
                        <FaWhatsapp className="text-xs shrink-0" /> WhatsApp
                      </a>
                    </div>

                    {!handoffResult && (
                      <button
                        type="button"
                        data-ai-handoff-trigger="true"
                        onClick={() => {
                          stopSpeaking();
                          setShowHandoffForm((prev) => !prev);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-luxury-gold text-black font-bold uppercase tracking-wide hover:bg-white transition cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <FaUserTie className="text-[9px] shrink-0" />
                        <span className="hidden sm:inline">{T.advisorBtn}</span>
                        <span className="sm:hidden">
                          {activeLang === "en" ? "Brochures / VIP" : activeLang === "fr" ? "Brochures / VIP" : "Asesor / PDF"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
