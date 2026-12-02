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
  FaStop,
  FaFilePdf,
  FaExternalLinkAlt,
  FaWhatsapp,
  FaSlidersH,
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

function normLang(raw: string | undefined): LangCode {
  const s = String(raw || "es").toLowerCase().slice(0, 2);
  return s === "en" || s === "fr" ? s : "es";
}

const GREETING_BY_LANG: Record<LangCode, { msg: string; qrs: string[]; bubbleHint: string }> = {
  es: {
    msg: "¡Hola! Qué gusto saludarte. Soy Alejandro, tu asesor privado en Punta Cana Investments. ¿Cómo te llamas?",
    qrs: ["Ver propiedades en Punta Cana", "Busco invertir", "Busco segunda vivienda"],
    bubbleHint: "Hola, soy Alejandro · ¿Te ayudo?",
  },
  en: {
    msg: "Hello! Great to meet you. I'm Alejandro, your private advisor at Punta Cana Investments. What's your name?",
    qrs: ["Explore Punta Cana properties", "Looking to invest", "Looking for a second home"],
    bubbleHint: "Hi, I'm Alejandro · Need help?",
  },
  fr: {
    msg: "Bonjour ! Ravi de vous accueillir. Je suis Alejandro, votre conseiller privé chez Punta Cana Investments. Comment vous appelez-vous ?",
    qrs: ["Voir les propriétés", "Je cherche à investir", "Résidence secondaire"],
    bubbleHint: "Bonjour, je suis Alejandro",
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
    voiceOn: string;
    voiceOff: string;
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
  }
> = {
  es: {
    roleTitle: "Asesor Privado · Punta Cana Investments",
    online: "En línea ahora",
    thinking: "Escribiendo...",
    speaking: "Hablando (Voz Umbriel)...",
    listening: "Escuchándote...",
    voiceOn: "Voz Umbriel: Activa",
    voiceOff: "Activar voz Umbriel",
    listenBtn: "Escuchar",
    stopBtn: "Detener",
    placeholder: "Escríbeme o toca el micrófono...",
    advisorBtn: "Recibir Brochures / Asesor",
    formTitle: "Conecta con un Asesor y recibe tus Brochures VIP",
    formSub: "Ya prellenamos lo que conversamos para hacértelo súper fácil:",
    purposePlaceholder: "Objetivo (Inversión, Segunda vivienda, Ambos...)",
    submitBtn: "Confirmar y Recibir Brochures VIP",
    submittingBtn: "Enviando al equipo...",
    waBtn: "Continuar por WhatsApp",
    viewListing: "Ver ficha",
    brochurePdf: "Brochure PDF",
    langSwitchPrompt: "Elige el idioma en el que prefieres conversar:",
  },
  en: {
    roleTitle: "Private Advisor · Punta Cana Investments",
    online: "Online now",
    thinking: "Typing...",
    speaking: "Speaking (Umbriel Voice)...",
    listening: "Listening...",
    voiceOn: "Umbriel Voice: On",
    voiceOff: "Enable Umbriel voice",
    listenBtn: "Listen",
    stopBtn: "Stop",
    placeholder: "Type your message or tap the mic...",
    advisorBtn: "Get Brochures / Advisor",
    formTitle: "Connect with an Advisor & get your VIP Brochures",
    formSub: "We pre-filled your conversation details so it takes just 5 seconds:",
    purposePlaceholder: "Goal (Investment, Second Home, Both...)",
    submitBtn: "Confirm & Receive VIP Brochures",
    submittingBtn: "Connecting...",
    waBtn: "Continue on WhatsApp",
    viewListing: "View listing",
    brochurePdf: "PDF Brochure",
    langSwitchPrompt: "Choose your preferred language:",
  },
  fr: {
    roleTitle: "Conseiller Privé · Punta Cana Investments",
    online: "En ligne maintenant",
    thinking: "Écrit...",
    speaking: "Parle (Voix Umbriel)...",
    listening: "À l'écoute...",
    voiceOn: "Voix Umbriel : Active",
    voiceOff: "Activer la voix Umbriel",
    listenBtn: "Écouter",
    stopBtn: "Arrêter",
    placeholder: "Écrivez ou appuyez sur le micro...",
    advisorBtn: "Recevoir Brochures / Conseiller",
    formTitle: "Parlez à un Conseiller et recevez vos Brochures VIP",
    formSub: "Nous avons pré-rempli vos préférences pour plus de simplicité :",
    purposePlaceholder: "Objectif (Investissement, Résidence, Les deux...)",
    submitBtn: "Confirmer et Recevoir les Brochures VIP",
    submittingBtn: "Envoi en cours...",
    waBtn: "Continuer sur WhatsApp",
    viewListing: "Voir la fiche",
    brochurePdf: "Brochure PDF",
    langSwitchPrompt: "Choisissez votre langue préférée :",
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

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  // Voice & Barge-In state (Umbriel)
  const [voiceModeEnabled, setVoiceModeEnabled] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [loadingAudioMsgId, setLoadingAudioMsgId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [micSupported, setMicSupported] = useState(false);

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

  const sessionIdRef = useRef<string>(`alejandro-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<any>(null);

  const T = UI_TEXT[activeLang];

  // Detect current property slug if user is viewing a property page
  const currentPropertySlug = (() => {
    const m = pathname.match(/^\/(?:es|en|fr)\/properties\/([^/?#]+)/i);
    return m ? decodeURIComponent(m[1]) : "";
  })();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      setMicSupported(Boolean(SR));
    }
  }, []);

  // Immediate Barge-In: Alejandro ALWAYS stops speaking immediately when user interacts
  const stopSpeaking = useCallback(() => {
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // non-blocking
      }
      audioRef.current = null;
    }
    setSpeakingMsgId(null);
    setLoadingAudioMsgId(null);
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // non-blocking
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, [stopSpeaking, stopListening]);

  // Play Alejandro's natural `Umbriel` voice reply
  const speakMessage = useCallback(
    async (msgId: string, text: string, msgLang: LangCode) => {
      // Toggle off if already playing this message
      if (speakingMsgId === msgId || loadingAudioMsgId === msgId) {
        stopSpeaking();
        return;
      }
      stopSpeaking();
      stopListening();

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
        if (!res.ok || !data?.audio_base64) {
          setLoadingAudioMsgId(null);
          return;
        }
        const mime = data.mime_type || "audio/wav";
        const audio = new Audio(`data:${mime};base64,${data.audio_base64}`);
        audioRef.current = audio;
        setLoadingAudioMsgId(null);
        setSpeakingMsgId(msgId);

        audio.onended = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
            setSpeakingMsgId(null);
          }
        };
        audio.onerror = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
            setSpeakingMsgId(null);
          }
        };
        await audio.play().catch(() => {
          setSpeakingMsgId(null);
        });
      } catch {
        setLoadingAudioMsgId(null);
        setSpeakingMsgId(null);
      }
    },
    [loadingAudioMsgId, speakingMsgId, stopListening, stopSpeaking]
  );

  // Warm initial greeting when opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const g = GREETING_BY_LANG[activeLang];
      const welcomeId = "welcome-alejandro";
      setMessages([{ id: welcomeId, role: "assistant", content: g.msg, lang: activeLang }]);
      setQuickReplies(g.qrs);
      if (voiceModeEnabled) {
        speakMessage(welcomeId, g.msg, activeLang);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, showHandoffForm, isThinking, quickReplies]);

  const sendUserText = useCallback(
    async (rawText: string) => {
      const userMsg = rawText.trim();
      if (!userMsg || isThinking) return;

      const wasSpeaking = Boolean(speakingMsgId || loadingAudioMsgId);
      stopSpeaking();
      stopListening();

      const nextUserEntry: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: userMsg,
      };
      const updatedMsgs = [...messages, nextUserEntry];
      setMessages(updatedMsgs);
      setInput("");
      setQuickReplies([]);
      setIsThinking(true);

      try {
        const res = await fetch("/api/alejandro/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: sessionIdRef.current,
            page_lang: pageLang,
            active_lang: activeLang,
            language_confirmed: languageConfirmed,
            interrupted_previous: wasSpeaking,
            current_property_slug: currentPropertySlug,
            profile,
            messages: updatedMsgs.map((m) => ({ role: m.role, content: m.content })),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.reply) {
          throw new Error(data?.error || "No pudimos recibir respuesta.");
        }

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

        if (voiceModeEnabled) {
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
      isThinking,
      languageConfirmed,
      loadingAudioMsgId,
      messages,
      pageLang,
      profile,
      speakMessage,
      speakingMsgId,
      stopListening,
      stopSpeaking,
      voiceModeEnabled,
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
    if (voiceModeEnabled) {
      speakMessage(cid, confirmCopy[chosen], chosen);
    }
  };

  // Patient Microphone Voice Dictation (stops Alejandro immediately so he NEVER interrupts!)
  const toggleMicrophone = () => {
    if (isListening) {
      stopListening();
      return;
    }
    stopSpeaking();
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = activeLang === "en" ? "en-US" : activeLang === "fr" ? "fr-FR" : "es-DO";
    rec.interimResults = true;
    rec.continuous = false;

    let finalTranscript = "";
    rec.onstart = () => setIsListening(true);
    rec.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0]?.transcript || "";
        if (event.results[i].isFinal) finalTranscript += piece;
        else interim += piece;
      }
      setInput((finalTranscript + interim).trim());
    };
    rec.onerror = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };
    rec.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
      if (finalTranscript.trim()) {
        sendUserText(finalTranscript.trim());
      }
    };
    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      setIsListening(false);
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
      if (voiceModeEnabled) {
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

  return (
    <>
      {/* Floating Alejandro Concierge Launcher */}
      <div className="fixed bottom-5 right-5 z-[1000] flex items-end gap-2.5">
        {!isOpen && showBubbleHint && (
          <div className="hidden sm:flex items-center gap-2 bg-[#111216]/95 border border-luxury-gold/50 text-white text-xs px-3.5 py-2 rounded-full shadow-2xl backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                setShowBubbleHint(false);
                setIsOpen(true);
              }}
              className="font-medium hover:text-luxury-gold transition cursor-pointer"
            >
              {GREETING_BY_LANG[activeLang].bubbleHint}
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
              stopSpeaking();
              stopListening();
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

      {/* Alejandro Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            data-ai-assistant-window="true"
            data-alejandro-concierge="true"
            className="fixed bottom-24 right-4 sm:right-5 z-[1000] w-[395px] max-w-[94vw] h-[590px] max-h-[82vh] bg-[#111216] border border-luxury-gold/45 rounded-2xl shadow-2xl flex flex-col overflow-hidden backdrop-blur-xl"
          >
            {/* Header with Alejandro's Portrait + Umbriel Voice Toggle + Language Pills */}
            <div className="bg-gradient-to-r from-[#171510] via-[#121318] to-[#171510] border-b border-luxury-gold/40 px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <img
                    src="/images/alejandro-concierge.jpg"
                    alt="Alejandro"
                    className={`w-11 h-11 rounded-full object-cover border-2 ${
                      speakingMsgId ? "border-emerald-400" : "border-luxury-gold"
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
                    {isListening
                      ? T.listening
                      : speakingMsgId
                      ? T.speaking
                      : isThinking
                      ? T.thinking
                      : T.online}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {/* Voice Umbriel Toggle */}
                <button
                  type="button"
                  data-alejandro-voice-toggle="true"
                  onClick={() => {
                    if (voiceModeEnabled) {
                      stopSpeaking();
                      setVoiceModeEnabled(false);
                    } else {
                      setVoiceModeEnabled(true);
                    }
                  }}
                  title={voiceModeEnabled ? T.voiceOn : T.voiceOff}
                  aria-label={voiceModeEnabled ? T.voiceOn : T.voiceOff}
                  className={`h-8 px-2.5 rounded-lg text-[10px] font-bold border inline-flex items-center gap-1 transition cursor-pointer ${
                    voiceModeEnabled
                      ? "bg-luxury-gold text-black border-luxury-gold"
                      : "bg-black/60 text-gray-300 border-white/20 hover:border-luxury-gold/60"
                  }`}
                >
                  {voiceModeEnabled ? <FaVolumeUp /> : <FaVolumeMute />}
                  <span className="hidden sm:inline">Voz</span>
                </button>

                {/* Close */}
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    stopListening();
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

            {/* Messages Area */}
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

                    {/* Polite Dynamic Language Switch Buttons */}
                    {isBot && msg.askLanguageSwitch && !languageConfirmed && (
                      <div
                        data-alejandro-lang-switch="true"
                        className="pl-8 space-y-1.5"
                      >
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
                          onClick={() => {
                            router.push(msg.catalogFilter!.url);
                          }}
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
                      <div
                        data-alejandro-offmarket-badge="true"
                        className="pl-8"
                      >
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
                              <div className="text-xs font-extrabold text-luxury-gold">
                                {p.price_display}
                              </div>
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
                  <div className="px-3 py-2 rounded-2xl bg-[#1a1c22] border border-white/10 text-xs text-gray-300 flex items-center gap-1.5">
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

              {/* Friendly Pre-Filled Mini-Form Inside Chat (Zero-Leak Lead Capture) */}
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
                    placeholder={activeLang === "en" ? "Your full name *" : activeLang === "fr" ? "Votre nom complet *" : "Tu nombre completo *"}
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full bg-black border border-white/20 focus:border-luxury-gold rounded-lg px-2.5 py-2 text-white outline-none"
                  />
                  <input
                    type="email"
                    required
                    placeholder={activeLang === "en" ? "Email address *" : activeLang === "fr" ? "Adresse e-mail *" : "Tu correo electrónico *"}
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full bg-black border border-white/20 focus:border-luxury-gold rounded-lg px-2.5 py-2 text-white outline-none"
                  />
                  <input
                    type="tel"
                    placeholder={activeLang === "en" ? "WhatsApp / Phone (optional)" : activeLang === "fr" ? "WhatsApp / Téléphone (optionnel)" : "WhatsApp o teléfono (opcional)"}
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

            {/* Input Area with Barge-In & Patient Voice Mic */}
            <div className="p-3 bg-[#14161c] border-t border-white/10 space-y-2">
              <div className="flex items-center gap-2">
                {micSupported && (
                  <button
                    type="button"
                    onClick={toggleMicrophone}
                    data-alejandro-mic-btn="true"
                    title={isListening ? "Detener micrófono" : "Hablar por micrófono"}
                    aria-label={isListening ? "Detener micrófono" : "Hablar por micrófono"}
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer ${
                      isListening
                        ? "bg-red-600 text-white animate-pulse"
                        : "bg-black border border-white/20 text-luxury-gold hover:border-luxury-gold"
                    }`}
                  >
                    {isListening ? <FaStop className="text-xs" /> : <FaMicrophone className="text-xs" />}
                  </button>
                )}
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
                  className="flex-1 bg-black border border-white/15 rounded-full px-3.5 py-2 text-xs text-white focus:border-luxury-gold outline-none"
                />
                <button
                  type="button"
                  disabled={isThinking || !input.trim()}
                  onClick={() => sendUserText(input)}
                  data-ai-assistant-send="true"
                  className="bg-luxury-gold text-black w-9 h-9 rounded-full flex items-center justify-center hover:bg-white transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
                  title="Enviar mensaje"
                  aria-label="Enviar mensaje"
                >
                  <FaRegPaperPlane className="text-xs" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {(["es", "en", "fr"] as LangCode[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setActiveLang(code);
                        setLanguageConfirmed(true);
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase cursor-pointer transition ${
                        activeLang === code
                          ? "bg-luxury-gold/25 text-luxury-gold border border-luxury-gold/50"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                  <a
                    href={`https://wa.me/${officialWa.digits}?text=${waFollowUpText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold text-emerald-300 hover:text-emerald-200"
                  >
                    <FaWhatsapp /> WhatsApp
                  </a>
                </div>
                {!handoffResult && (
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setShowHandoffForm((v) => !v);
                    }}
                    data-ai-handoff-trigger="true"
                    className="text-[10px] uppercase font-bold text-black bg-luxury-gold px-2.5 py-1 rounded-full hover:bg-white transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <FaUserTie /> {T.advisorBtn}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
