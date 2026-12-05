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
import {
  AlejandroLiveClient,
  type LiveSessionBundle,
  type LivePropertyCard,
  type LiveFilterAction,
} from "@/lib/alejandroLiveClient";

type RecommendedProperty = LivePropertyCard;
type CatalogFilterAction = LiveFilterAction;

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
type VoicePhase = "idle" | "connecting" | "listening" | "speaking";

function normLang(raw: string | undefined): LangCode {
  const s = String(raw || "es").toLowerCase().slice(0, 2);
  return s === "en" || s === "fr" ? s : "es";
}

const ALEJANDRO_STORAGE_KEY = "pci_alejandro_conv_v2";
const ALEJANDRO_STORAGE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours persistent continuity across navigation, pauses & voice/text switches
const SILENT_WAV_DATA_URI = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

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

  const isPermissionBlocked =
    name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError" || !name;

  if (isPermissionBlocked && isIOS) {
    if (lang === "en") {
      return "Safari blocked microphone access for this site. Tap ≡ at the bottom → ⋯ → Website Settings → Microphone → Allow (or Settings → Apps → Safari → Microphone → Ask), reload the page (↻), and tap Retry.";
    }
    if (lang === "fr") {
      return "Safari bloque le micro pour ce site. Touchez ≡ en bas → ⋯ → Réglages du site web → Microphone → Autoriser (ou Réglages → Apps → Safari → Microphone → Demander), rechargez la page (↻), puis Réessayer.";
    }
    return "Safari tiene bloqueado el micrófono para este sitio. Toca ≡ abajo (junto a puntacanainvestmentsrd.com) → ⋯ → Configuración del sitio web → Micrófono → Permitir (o Ajustes → Apps → Safari → Micrófono → Preguntar), recarga la página (↻) y pulsa Reintentar.";
  }

  if (!isPermissionBlocked) {
    const rawDetail = String(err?.message || name).slice(0, 110);
    if (lang === "en") return `Could not start live microphone (${rawDetail}). Tap Retry or continue by text.`;
    if (lang === "fr") return `Impossible d'activer le micro en direct (${rawDetail}). Réessayez ou continuez par écrit.`;
    return `No pudimos iniciar el micrófono en vivo (${rawDetail}). Pulsa Reintentar o continúa por escrito.`;
  }

  return UI_TEXT[lang].micDenied;
}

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
    speaking: "Hablando en vivo...",
    listening: "En vivo · Escuchándote...",
    connecting: "Conectando voz en vivo...",
    voiceBtn: "Hablar",
    inCallBadge: "En vivo",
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
    voiceStageListening: "En vivo · Te escucho...",
    voiceStageSpeaking: "Alejandro hablando en vivo...",
    voiceStageThinking: "Conectando en vivo...",
    voiceSendNow: "Listo · Enviar",
    voiceInterrupt: "Interrumpir",
    voiceSwitchToText: "Pasar a escrito",
    voiceMute: "Silenciar",
    voiceUnmute: "Activar mic",
    voiceHint: "Habla natural como en una llamada real · Puedes interrumpir cuando quieras.",
    micDenied:
      "No pudimos acceder al micrófono. Permite el permiso del micrófono en la barra de tu navegador (icono del candado/micrófono) o continúa por escrito.",
    micUnsupported:
      "Tu navegador actual no soporta audio en vivo por micrófono. Puedes conversar por escrito con Alejandro y escuchar sus respuestas.",
  },
  en: {
    roleTitle: "Private Advisor · Punta Cana Investments",
    online: "Online now",
    thinking: "Thinking...",
    speaking: "Speaking live...",
    listening: "Live · Listening...",
    connecting: "Connecting live voice...",
    voiceBtn: "Talk Live",
    inCallBadge: "Live",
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
    voiceStageListening: "Live · Listening...",
    voiceStageSpeaking: "Alejandro speaking live...",
    voiceStageThinking: "Connecting live...",
    voiceSendNow: "Done · Send",
    voiceInterrupt: "Interrupt",
    voiceSwitchToText: "Switch to text",
    voiceMute: "Mute",
    voiceUnmute: "Unmute",
    voiceHint: "Speak naturally like a real phone call · Interrupt anytime.",
    micDenied:
      "Microphone access was blocked. Allow the microphone in your browser address bar or continue by text below.",
    micUnsupported:
      "Your current browser does not support live microphone audio. You can still chat by text and listen to Alejandro.",
  },
  fr: {
    roleTitle: "Conseiller Privé · Punta Cana Investments",
    online: "En ligne maintenant",
    thinking: "Réfléchit...",
    speaking: "Parle en direct...",
    listening: "En direct · À l'écoute...",
    connecting: "Connexion vocale en direct...",
    voiceBtn: "Parler",
    inCallBadge: "En direct",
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
    voiceStageListening: "En direct · Je vous écoute...",
    voiceStageSpeaking: "Alejandro parle en direct...",
    voiceStageThinking: "Connexion en direct...",
    voiceSendNow: "Terminé · Envoyer",
    voiceInterrupt: "Interrompre",
    voiceSwitchToText: "Passer par écrit",
    voiceMute: "Couper micro",
    voiceUnmute: "Activer micro",
    voiceHint: "Parlez naturellement comme un appel réel · Interrompez à tout moment.",
    micDenied:
      "L'accès au microphone a été refusé. Autorisez le micro dans votre navigateur ou continuez par écrit.",
    micUnsupported:
      "Votre navigateur ne prend pas en charge l'audio micro en direct. Continuez par écrit ci-dessous.",
  },
};

export default function AIAssistant({ lang, initialOpen = false }: { lang: string; initialOpen?: boolean }) {
  const pageLang = normLang(lang);
  const pathname = usePathname() || "";
  const router = useRouter();
  const officialWa = useOfficialWhatsApp();

  const [isOpen, setIsOpen] = useState(initialOpen);
  const [showBubbleHint, setShowBubbleHint] = useState(!initialOpen);
  const [activeLang, setActiveLang] = useState<LangCode>(pageLang);
  const [languageConfirmed, setLanguageConfirmed] = useState(false);
  const [interactionChosen, setInteractionChosen] = useState<"none" | "voice" | "text">("none");

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  // Native Gemini 4 Live Full-Duplex Voice state (zero pre-recorded fillers, ~720ms real-time voice!)
  const [voiceCallActive, setVoiceCallActive] = useState(false);
  const [voicePhase, setVoicePhase] = useState<VoicePhase>("idle");
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [micLevel, setMicLevel] = useState(0); // 0..1 live audio energy for animated rings
  const [micError, setMicError] = useState("");
  const [voiceModeAutoRead, setVoiceModeAutoRead] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [loadingAudioMsgId, setLoadingAudioMsgId] = useState<string | null>(null);
  const [liveUserCaption, setLiveUserCaption] = useState("");
  const [liveModelCaption, setLiveModelCaption] = useState("");
  const [liveShownProperties, setLiveShownProperties] = useState<RecommendedProperty[]>([]);
  const [liveShownFilter, setLiveShownFilter] = useState<CatalogFilterAction | null>(null);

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

  // Mutable refs for real-time Gemini 4 Live WebSocket & written-mode audio playback
  const sessionIdRef = useRef<string>(`alejandro-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const hydratedRef = useRef<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const liveClientRef = useRef<AlejandroLiveClient | null>(null);
  const voiceCallActiveRef = useRef<boolean>(false);
  const voiceMutedRef = useRef<boolean>(false);

  // Latest state refs so async live WebSocket callbacks never read stale closures
  const messagesRef = useRef<ChatMessage[]>(messages);
  const profileRef = useRef<ClientProfile>(profile);
  const offMarketStateRef = useRef<{ requested: boolean; summary: string }>(offMarketState);
  const activeLangRef = useRef<LangCode>(activeLang);
  const languageConfirmedRef = useRef<boolean>(languageConfirmed);
  const recommendedCodesRef = useRef<string[]>(recommendedCodes);
  const handoffResultRef = useRef<{ code: string; message: string } | null>(handoffResult);
  const lastInteractionAtRef = useRef<number>(0);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);
  useEffect(() => {
    offMarketStateRef.current = offMarketState;
  }, [offMarketState]);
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
    handoffResultRef.current = handoffResult;
  }, [handoffResult]);
  useEffect(() => {
    voiceMutedRef.current = voiceMuted;
  }, [voiceMuted]);

  // Keep Alejandro's greeting & UI synced with the site URL language (/es, /en, /fr)
  // whenever the user switches pages before actively conversing in a chosen language.
  useEffect(() => {
    const hasUserTurns = messagesRef.current.some((m) => m.role === "user");
    if (!hasUserTurns && !languageConfirmedRef.current && activeLangRef.current !== pageLang) {
      setActiveLang(pageLang);
      activeLangRef.current = pageLang;
    }
  }, [pageLang]);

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
          const hasUserTurns = restoredMsgs.some((m) => m.role === "user");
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
          if (saved.activeLang && hasUserTurns) {
            const rl = normLang(saved.activeLang);
            setActiveLang(rl);
            activeLangRef.current = rl;
          } else {
            setActiveLang(pageLang);
            activeLangRef.current = pageLang;
          }
          if (typeof saved.languageConfirmed === "boolean") {
            setLanguageConfirmed(saved.languageConfirmed);
            languageConfirmedRef.current = saved.languageConfirmed;
          }
          // CRITICAL iPhone UX FIX: Never hide the 2 opening choice cards ("Hablar por Voz" / "Conversar por Escrito")
          // when the conversation has 0 user messages yet (e.g. after a denied mic tap or previous reload)!
          if (hasUserTurns) {
            if (saved.interactionChosen === "voice" || saved.interactionChosen === "text") {
              setInteractionChosen(saved.interactionChosen);
            } else {
              setInteractionChosen("text");
            }
          } else {
            setInteractionChosen("none");
          }
          if (Array.isArray(saved.recommendedCodes)) {
            const rcodes = saved.recommendedCodes.slice(0, 8);
            setRecommendedCodes(rcodes);
            recommendedCodesRef.current = rcodes;
          }
          if (typeof saved.lastInteractionAt === "number" && saved.lastInteractionAt > 0) {
            lastInteractionAtRef.current = saved.lastInteractionAt;
          } else if (typeof saved.savedAt === "number" && hasUserTurns) {
            lastInteractionAtRef.current = saved.savedAt;
          }
          if (saved.offMarketState && typeof saved.offMarketState === "object") {
            const om = {
              requested: Boolean(saved.offMarketState.requested),
              summary: String(saved.offMarketState.summary || ""),
            };
            setOffMarketState(om);
            offMarketStateRef.current = om;
          }
          if (saved.handoffResult && saved.handoffResult.code) {
            const hr = {
              code: String(saved.handoffResult.code),
              message: String(saved.handoffResult.message || ""),
            };
            setHandoffResult(hr);
            handoffResultRef.current = hr;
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

  // Immediate stop for written-mode TTS playback
  const stopSpeaking = useCallback(() => {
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

  // Non-blocking background sync of live voice conversation into CRM M04 + Depuración A/B/C
  const syncLiveSessionToBackend = useCallback(
    async (override?: {
      profile?: ClientProfile;
      messages?: ChatMessage[];
      offMarket?: { requested: boolean; summary: string };
      recommendedCodes?: string[];
    }) => {
      const msgs = override?.messages || messagesRef.current;
      if (!msgs.some((m) => m.role === "user")) return;
      const prof = override?.profile || profileRef.current;
      const om = override?.offMarket || offMarketStateRef.current;
      const rcodes = override?.recommendedCodes || recommendedCodesRef.current;
      try {
        const res = await fetch("/api/alejandro/live-sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: sessionIdRef.current,
            lang: activeLangRef.current,
            profile: prof,
            messages: msgs.map((m) => ({ role: m.role, content: m.content })),
            off_market_requested: om.requested,
            off_market_summary: om.summary,
            recommended_codes: rcodes,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.auto_captured_code) {
          setAutoCapturedCode(String(data.auto_captured_code));
        }
      } catch {
        // non-blocking background persistence
      }
    },
    []
  );

  const endVoiceCall = useCallback(() => {
    voiceCallActiveRef.current = false;
    setVoiceCallActive(false);
    setVoicePhase("idle");
    setVoiceMuted(false);
    voiceMutedRef.current = false;
    setMicLevel(0);
    setLiveUserCaption("");
    setLiveModelCaption("");
    setLiveShownProperties([]);
    setLiveShownFilter(null);
    stopSpeaking();
    const client = liveClientRef.current;
    liveClientRef.current = null;
    if (client) {
      client.disconnect(false);
    }
    syncLiveSessionToBackend();
  }, [stopSpeaking, syncLiveSessionToBackend]);

  useEffect(() => {
    return () => {
      voiceCallActiveRef.current = false;
      stopSpeaking();
      const client = liveClientRef.current;
      liveClientRef.current = null;
      if (client) {
        client.disconnect(false);
      }
    };
  }, [stopSpeaking]);

  // Play base64 WAV audio through the unlocked audio element (written-mode "Escuchar" button only)
  const playBase64Audio = useCallback(
    (audioBase64: string, mimeType: string, msgId: string, onFinished?: () => void) => {
      const audio = ensureUnlockedAudioEl();
      if (!audio || !audioBase64) {
        onFinished?.();
        return;
      }
      stopSpeaking();
      const mime = mimeType || "audio/wav";
      audio.src = `data:${mime};base64,${audioBase64}`;
      setSpeakingMsgId(msgId);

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

  // Play Alejandro's natural `Umbriel` voice for any text message ("Escuchar" in written mode)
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

  // Enter True Real-Time Full-Duplex Native Voice Call via Gemini 4 Live (~600ms first audio, zero pre-recorded fillers!)
  // CRITICAL FOR iOS SAFARI (iOS 17/18/26): Set play-and-record audioSession and call getUserMedia() SYNCHRONOUSLY FIRST
  // inside the user's tap gesture (BEFORE creating AudioContext or playing any silent buffer), and use plain `{ audio: true }` on iOS!
  const startLiveVoiceCall = useCallback(async () => {
    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setMicError(UI_TEXT[activeLangRef.current].micUnsupported);
      return;
    }

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) {
      setMicError(UI_TEXT[activeLangRef.current].micUnsupported);
      return;
    }

    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || "");

    // 1. Configure iOS 17+/18/26 Safari full-duplex audio routing before touching hardware
    try {
      const audioSession = (navigator as any).audioSession;
      if (audioSession && typeof audioSession === "object") {
        audioSession.type = "play-and-record";
      }
    } catch {
      // non-blocking
    }

    // 2. Fire getUserMedia() SYNCHRONOUSLY FIRST inside the tap gesture (never start AudioBuffer playback beforehand on iOS!)
    const micPromise = navigator.mediaDevices.getUserMedia(
      isIOS
        ? { audio: true }
        : {
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          }
    );

    // 3. Instantiate AudioContext inside the same synchronous gesture (without starting output until mic resolves)
    let audioCtx: AudioContext;
    try {
      audioCtx = new AudioCtx();
    } catch {
      micPromise.then((s) => s.getTracks().forEach((t) => t.stop())).catch(() => {});
      setMicError(UI_TEXT[activeLangRef.current].micUnsupported);
      return;
    }

    setMicError("");
    stopSpeaking();

    let micStream: MediaStream;
    try {
      try {
        micStream = await micPromise;
      } catch (firstErr: any) {
        const ename = String(firstErr?.name || "");
        if (
          isIOS ||
          ename === "NotAllowedError" ||
          ename === "PermissionDeniedError" ||
          ename === "SecurityError"
        ) {
          throw firstErr;
        }
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      if (audioCtx.state === "suspended") {
        await audioCtx.resume().catch(() => {});
      }
    } catch (err: any) {
      try {
        audioCtx.close();
      } catch {
        // ignore
      }
      // Keep opening choice cards visible if user hasn't started yet so they can tap Retry or Continue by Text cleanly!
      setMicError(buildSmartMicErrorMessage(err, activeLangRef.current));
      return;
    }

    // Clean up any previous client instance
    if (liveClientRef.current) {
      liveClientRef.current.disconnect(false);
      liveClientRef.current = null;
    }

    setInteractionChosen("voice");
    setVoiceCallActive(true);
    voiceCallActiveRef.current = true;
    setVoiceMuted(false);
    voiceMutedRef.current = false;
    setVoicePhase("connecting");
    setLiveUserCaption("");
    setLiveModelCaption("");
    setLiveShownProperties([]);
    setLiveShownFilter(null);

    const requestLiveBundle = async (): Promise<LiveSessionBundle> => {
      const hasPriorTurns = messagesRef.current.some((m) => m.role === "user");
      const idleMinutes =
        lastInteractionAtRef.current > 0
          ? Math.max(0, Number(((Date.now() - lastInteractionAtRef.current) / 60000).toFixed(1)))
          : 0;

      const res = await fetch("/api/alejandro/live-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionIdRef.current,
          page_lang: pageLang,
          active_lang: activeLangRef.current,
          language_confirmed: languageConfirmedRef.current,
          profile: profileRef.current,
          idle_minutes: idleMinutes,
          has_prior_turns: hasPriorTurns,
          current_property_slug: currentPropertySlug,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.ws_url) {
        throw new Error(data?.error || "No pudimos iniciar la línea de voz en vivo.");
      }
      return data as LiveSessionBundle;
    };

    try {
      const bundle = await requestLiveBundle();
      if (!voiceCallActiveRef.current) {
        // User closed/exited while connecting
        micStream.getTracks().forEach((t) => t.stop());
        audioCtx.close().catch(() => {});
        return;
      }

      const client = new AlejandroLiveClient({
        onPhaseChange: (phase) => {
          if (voiceCallActiveRef.current) {
            setVoicePhase(phase);
          }
        },
        onMicLevel: (level) => {
          if (voiceCallActiveRef.current) {
            setMicLevel(level);
          }
        },
        onUserInterimTranscript: (text) => {
          setLiveUserCaption(text);
        },
        onUserTurnCommitted: (text) => {
          lastInteractionAtRef.current = Date.now();
          const entry: ChatMessage = {
            id: `uv-${Date.now()}`,
            role: "user",
            content: text,
            viaVoice: true,
          };
          setMessages((prev) => {
            const next = [...prev, entry];
            messagesRef.current = next;
            return next;
          });
        },
        onModelInterimTranscript: (text) => {
          setLiveModelCaption(text);
        },
        onModelTurnCommitted: (text, props, filter) => {
          lastInteractionAtRef.current = Date.now();
          if (props.length > 0) {
            setRecommendedCodes((prev) => {
              const next = [...prev];
              for (const p of props) {
                if (p.code && !next.includes(p.code)) next.push(p.code);
              }
              recommendedCodesRef.current = next.slice(0, 8);
              return recommendedCodesRef.current;
            });
          }
          const entry: ChatMessage = {
            id: `av-${Date.now() + 1}`,
            role: "assistant",
            content: text || (props.length > 0 ? "Te comparto estas opciones en pantalla." : ""),
            lang: activeLangRef.current,
            properties: props,
            catalogFilter: filter,
            viaVoice: true,
          };
          setMessages((prev) => {
            const next = [...prev, entry];
            messagesRef.current = next;
            syncLiveSessionToBackend({ messages: next });
            return next;
          });
          setLiveShownProperties([]);
          setLiveShownFilter(null);
        },
        onPropertiesShown: (props, filter) => {
          setLiveShownProperties(props);
          setLiveShownFilter(filter);
          if (props.length > 0) {
            setRecommendedCodes((prev) => {
              const next = [...prev];
              for (const p of props) {
                if (p.code && !next.includes(p.code)) next.push(p.code);
              }
              recommendedCodesRef.current = next.slice(0, 8);
              return recommendedCodesRef.current;
            });
          }
        },
        onClientInterestCaptured: (args) => {
          const merged: ClientProfile = {
            name: String(args.name || "").trim() || profileRef.current.name,
            purpose: String(args.purpose || "").trim() || profileRef.current.purpose,
            budget: String(args.budget || "").trim() || profileRef.current.budget,
            property_type: String(args.property_type || "").trim() || profileRef.current.property_type,
            zone: String(args.zone || "").trim() || profileRef.current.zone,
            property_query: String(args.off_market_summary || "").trim() || profileRef.current.property_query,
            email: String(args.email || "").trim() || profileRef.current.email,
            phone: String(args.phone || "").trim() || profileRef.current.phone,
          };
          profileRef.current = merged;
          setProfile(merged);

          let nextOffMarket = offMarketStateRef.current;
          if (args.off_market_requested) {
            nextOffMarket = {
              requested: true,
              summary: String(args.off_market_summary || nextOffMarket.summary || "").trim(),
            };
            offMarketStateRef.current = nextOffMarket;
            setOffMarketState(nextOffMarket);
          }

          if (args.open_contact_card && !handoffResultRef.current) {
            setShowHandoffForm(true);
          }

          syncLiveSessionToBackend({ profile: merged, offMarket: nextOffMarket });
        },
        onError: (msg) => {
          setMicError(msg);
          endVoiceCall();
        },
        onClosed: () => {
          if (voiceCallActiveRef.current) {
            endVoiceCall();
          }
        },
      });

      liveClientRef.current = client;

      const priorMsgs = messagesRef.current.map((m) => ({ role: m.role, content: m.content }));
      const modelsToTry = Array.isArray(bundle.models) && bundle.models.length > 0
        ? bundle.models
        : ["models/gemini-4-live", "models/gemini-3.8-live"];

      try {
        await client.connect({
          bundle,
          micStream,
          audioCtx,
          priorMessages: priorMsgs,
          lang: activeLangRef.current,
          modelOverride: modelsToTry[0],
        });
      } catch (primaryErr) {
        if (!voiceCallActiveRef.current || modelsToTry.length < 2) {
          throw primaryErr;
        }
        // Single-use ephemeral token was consumed -> fetch fresh token and retry fallback model (`models/gemini-3.8-live`)
        const fallbackBundle = await requestLiveBundle();
        if (!voiceCallActiveRef.current) {
          micStream.getTracks().forEach((t) => t.stop());
          audioCtx.close().catch(() => {});
          return;
        }
        await client.connect({
          bundle: fallbackBundle,
          micStream,
          audioCtx,
          priorMessages: priorMsgs,
          lang: activeLangRef.current,
          modelOverride: modelsToTry[1],
        });
      }
    } catch (err: any) {
      try {
        micStream.getTracks().forEach((t) => t.stop());
      } catch {
        // ignore
      }
      try {
        audioCtx.close();
      } catch {
        // ignore
      }
      liveClientRef.current = null;
      voiceCallActiveRef.current = false;
      setVoiceCallActive(false);
      setVoicePhase("idle");
      if (!messagesRef.current.some((m) => m.role === "user")) {
        setInteractionChosen("none");
      }
      setMicError(
        err?.message ||
          (activeLangRef.current === "en"
            ? "Could not connect live voice right now. Tap Retry or continue by text."
            : activeLangRef.current === "fr"
            ? "Impossible d'établir l'appel vocal en direct. Réessayez ou continuez par écrit."
            : "No pudimos conectar la voz en vivo en este momento. Pulsa Reintentar o continúa por escrito.")
      );
    }
  }, [currentPropertySlug, endVoiceCall, pageLang, stopSpeaking, syncLiveSessionToBackend]);

  // Tap big center orb inside Voice Call Stage: instant local barge-in / unmute
  const handleVoiceOrbTap = () => {
    if (voicePhase === "speaking") {
      liveClientRef.current?.interruptPlayback();
      return;
    }
    if (voiceMuted) {
      setVoiceMuted(false);
      voiceMutedRef.current = false;
      liveClientRef.current?.setMuted(false);
    }
  };

  // Bottom gold mic button launches the exact same native Gemini 4 Live voice experience!
  const handleQuickMicToggle = async () => {
    if (voiceCallActiveRef.current) {
      endVoiceCall();
      return;
    }
    await startLiveVoiceCall();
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
  }, [
    messages,
    showHandoffForm,
    isThinking,
    quickReplies,
    voicePhase,
    micError,
    liveUserCaption,
    liveModelCaption,
    liveShownProperties,
  ]);

  const sendUserText = useCallback(
    async (rawText: string) => {
      const userMsg = rawText.trim();
      if (!userMsg || isThinking) return;

      if (interactionChosen === "none") {
        setInteractionChosen("text");
      }

      const wasSpeaking = Boolean(speakingMsgId || loadingAudioMsgId);
      stopSpeaking();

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
  const hasAnyUserTurn = messages.some((m) => m.role === "user");
  const displayedUserText = liveUserCaption || lastUserMsg?.content || "";
  const displayedModelText =
    liveModelCaption || (lastAssistantMsg && lastAssistantMsg.id !== "welcome-alejandro" ? lastAssistantMsg.content : "");
  const displayedLiveCards =
    liveShownProperties.length > 0 ? liveShownProperties : lastAssistantMsg?.properties || [];
  const displayedLiveFilter = liveShownFilter || lastAssistantMsg?.catalogFilter || null;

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
                      : voicePhase === "listening"
                      ? T.listening
                      : speakingMsgId || voicePhase === "speaking"
                      ? T.speaking
                      : isThinking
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
                {hasAnyUserTurn && (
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

            {/* Mic Permission / Hardware Error Banner (never silent! includes iOS 18/26 Safari path + Retry & Continue by Text pills) */}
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
                <div className="flex flex-wrap items-center gap-2">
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
                  <button
                    type="button"
                    data-alejandro-mic-fallback-text="true"
                    onClick={() => {
                      setMicError("");
                      setInteractionChosen("text");
                      if (!hasAnyUserTurn) {
                        setQuickReplies(G.qrs);
                      }
                      window.setTimeout(() => inputRef.current?.focus(), 60);
                    }}
                    className="px-3 py-1 rounded-full bg-black/60 hover:bg-black border border-amber-300/45 text-amber-100 font-semibold text-[10px] inline-flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <FaKeyboard className="text-[9px]" />
                    {activeLang === "en"
                      ? "Continue by text"
                      : activeLang === "fr"
                      ? "Continuer par écrit"
                      : "Continuar por escrito"}
                  </button>
                </div>
              </div>
            )}

            {/* LIVE VOICE CALL STAGE (Native Gemini 4 Live Full-Duplex Audio — ~720ms real-time voice!) */}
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
                        voicePhase === "listening" && !voiceMuted
                          ? "bg-luxury-gold/20 border border-luxury-gold/60"
                          : voicePhase === "speaking"
                          ? "bg-emerald-400/20 border border-emerald-400/60 animate-ping"
                          : voicePhase === "connecting"
                          ? "bg-luxury-gold/15 border border-luxury-gold/40 animate-pulse"
                          : "bg-white/5 border border-white/15"
                      }`}
                      style={
                        voicePhase === "listening" && !voiceMuted
                          ? { transform: `scale(${1 + micLevel * 0.35})` }
                          : undefined
                      }
                    />
                    {/* Middle Halo */}
                    <span
                      className={`absolute inset-3 rounded-full transition-transform duration-100 ${
                        voicePhase === "listening" && !voiceMuted
                          ? "bg-luxury-gold/25 border border-luxury-gold/80"
                          : voicePhase === "speaking"
                          ? "bg-emerald-400/25 border border-emerald-400/70"
                          : "bg-luxury-gold/10 border border-luxury-gold/30"
                      }`}
                      style={
                        voicePhase === "listening" && !voiceMuted
                          ? { transform: `scale(${1 + micLevel * 0.2})` }
                          : undefined
                      }
                    />

                    {/* Tappable Center Orb (Instant Barge-In / Unmute) */}
                    <button
                      type="button"
                      data-alejandro-voice-orb="true"
                      onClick={handleVoiceOrbTap}
                      className="relative z-10 w-24 h-24 rounded-full overflow-hidden border-2 border-luxury-gold shadow-[0_0_24px_rgba(212,175,55,0.45)] cursor-pointer group"
                      title={voicePhase === "speaking" ? T.voiceInterrupt : T.voiceStageListening}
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
                      voiceMuted
                        ? "text-red-300"
                        : voicePhase === "listening"
                        ? "text-luxury-gold"
                        : voicePhase === "speaking"
                        ? "text-emerald-300"
                        : "text-gray-200"
                    }`}
                  >
                    {voiceMuted
                      ? activeLang === "en"
                        ? "Microphone muted"
                        : activeLang === "fr"
                        ? "Micro coupé"
                        : "Micrófono silenciado"
                      : voicePhase === "connecting"
                      ? T.connecting
                      : voicePhase === "listening"
                      ? T.voiceStageListening
                      : voicePhase === "speaking"
                      ? T.voiceStageSpeaking
                      : T.online}
                  </div>
                  <p className="text-[11px] text-gray-400 text-center max-w-[290px] mt-1 leading-snug">
                    {T.voiceHint}
                  </p>
                </div>

                {/* Live Call Action Buttons (Zero obsolete Send Now button — real-time Gemini 4 Live VAD!) */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {voicePhase === "speaking" && (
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
                    data-alejandro-voice-mute="true"
                    onClick={() => {
                      const nextMute = !voiceMuted;
                      setVoiceMuted(nextMute);
                      voiceMutedRef.current = nextMute;
                      liveClientRef.current?.setMuted(nextMute);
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

                {/* Live Streaming Subtitles & Instant Property Cards During Voice Call */}
                <div className="w-full space-y-2.5 pt-1">
                  {!displayedUserText && !displayedModelText && (
                    <div
                      data-alejandro-voice-ready-prompt="true"
                      className="rounded-xl bg-[#1a1c22] border border-luxury-gold/25 px-3.5 py-2.5 text-xs text-gray-200 leading-relaxed text-center"
                    >
                      {voicePhase === "connecting"
                        ? activeLang === "en"
                          ? "Connecting real-time audio line with Alejandro..."
                          : activeLang === "fr"
                          ? "Connexion de la ligne vocale en direct avec Alejandro..."
                          : "Conectando línea de voz en vivo con Alejandro..."
                        : activeLang === "en"
                        ? "I'm listening live. Say hello or ask me anything about Punta Cana."
                        : activeLang === "fr"
                        ? "Je vous écoute en direct. Dites bonjour ou posez-moi votre question sur Punta Cana."
                        : "Estoy escuchándote en vivo. Salúdame o pregúntame directamente lo que necesites."}
                    </div>
                  )}
                  {displayedUserText && (
                    <div className="rounded-xl bg-luxury-gold/15 border border-luxury-gold/30 px-3 py-2 text-xs text-amber-100">
                      <span className="text-[10px] uppercase tracking-wider text-luxury-gold font-bold block mb-0.5">
                        {activeLang === "en" ? "You said" : activeLang === "fr" ? "Vous avez dit" : "Tú dijiste"}
                      </span>
                      {displayedUserText}
                    </div>
                  )}
                  {displayedModelText && (
                    <div className="rounded-xl bg-[#1a1c22] border border-white/10 px-3 py-2.5 text-xs text-gray-100 leading-relaxed">
                      <span className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold block mb-0.5">
                        Alejandro · En vivo
                      </span>
                      {displayedModelText}
                    </div>
                  )}

                  {displayedLiveFilter?.url && (
                    <button
                      type="button"
                      data-alejandro-page-filter-btn="true"
                      onClick={() => router.push(displayedLiveFilter.url)}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-luxury-gold/15 hover:bg-luxury-gold text-luxury-gold hover:text-black border border-luxury-gold/55 text-[11px] font-bold transition cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <FaSlidersH className="shrink-0" />
                        <span className="truncate">{displayedLiveFilter.label}</span>
                      </span>
                      <span className="shrink-0">→</span>
                    </button>
                  )}

                  {displayedLiveCards.length > 0 && (
                    <div className="space-y-2" data-alejandro-property-cards="true">
                      {displayedLiveCards.slice(0, 3).map((p) => (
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
                      setInteractionChosen(hasAnyUserTurn ? "text" : "none");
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

                        {/* Prominent Voice vs Text Mode Picker right under Opening Greeting (ALWAYS visible until user chooses text or has a real turn!) */}
                        {msg.id === "welcome-alejandro" && interactionChosen === "none" && !hasAnyUserTurn && (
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

                  {/* Typing Indicator */}
                  {isThinking && (
                    <div className="flex items-center gap-2 pl-1">
                      <img
                        src="/images/alejandro-concierge.jpg"
                        alt="Alejandro"
                        className="w-6 h-6 rounded-full object-cover border border-luxury-gold/70"
                      />
                      <div className="px-3 py-2 rounded-2xl bg-[#1a1c22] border border-luxury-gold/35 text-xs text-gray-200 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold animate-bounce" />
                        <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold animate-bounce [animation-delay:120ms]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold animate-bounce [animation-delay:240ms]" />
                      </div>
                    </div>
                  )}

                  {/* Contextual Quick Reply Chips */}
                  {!isThinking && quickReplies.length > 0 && !showHandoffForm && (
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

                {/* Input Area with Prominent Glowing Gold Live-Voice Mic */}
                <div className="p-3 bg-[#14161c] border-t border-white/10 space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleQuickMicToggle}
                      data-alejandro-mic-btn="true"
                      title="Hablar en vivo con Alejandro"
                      aria-label="Hablar en vivo con Alejandro"
                      className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer bg-luxury-gold text-black hover:bg-white shadow-[0_0_16px_rgba(212,175,55,0.45)]"
                    >
                      <FaMicrophone className="text-base" />
                    </button>
                    <input
                      ref={inputRef}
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
