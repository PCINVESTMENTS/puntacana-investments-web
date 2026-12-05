"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { FaMicrophone, FaTimes } from "react-icons/fa";

const AIAssistantFull = dynamic(() => import("./AIAssistant"), {
  ssr: false,
});

const BUBBLE_HINT: Record<string, string> = {
  es: "Hola, soy Alejandro · ¿Hablamos?",
  en: "Hi, I'm Alejandro · Let's talk!",
  fr: "Bonjour, je suis Alejandro",
};

export default function AIAssistantLauncher({ lang }: { lang: string }) {
  const [activated, setActivated] = useState(false);
  const [showBubbleHint, setShowBubbleHint] = useState(true);
  const code = String(lang || "es").toLowerCase().slice(0, 2);
  const hint = BUBBLE_HINT[code] || BUBBLE_HINT.es;

  if (activated) {
    return <AIAssistantFull lang={lang} initialOpen />;
  }

  const openLabel =
    code === "en"
      ? "Chat with Alejandro · Private PCI Advisor"
      : code === "fr"
      ? "Parler avec Alejandro · Conseiller Privé PCI"
      : "Hablar con Alejandro · Asesor Privado PCI";

  const hideLabel =
    code === "en" ? "Hide hint" : code === "fr" ? "Masquer l'infobulle" : "Ocultar aviso";

  return (
    <div className="fixed bottom-5 right-5 z-[1000] flex items-end gap-2.5">
      {showBubbleHint && (
        <div className="hidden sm:flex items-center gap-2 bg-[#111216]/95 border border-luxury-gold/55 text-white text-xs px-3.5 py-2 rounded-full shadow-2xl backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              setShowBubbleHint(false);
              setActivated(true);
            }}
            className="font-medium hover:text-luxury-gold transition cursor-pointer inline-flex items-center gap-1.5"
          >
            <FaMicrophone aria-hidden="true" className="text-luxury-gold text-[10px]" />
            {hint}
          </button>
          <button
            type="button"
            onClick={() => setShowBubbleHint(false)}
            aria-label={hideLabel}
            className="text-gray-300 hover:text-white text-[10px] cursor-pointer p-1"
          >
            <FaTimes aria-hidden="true" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setShowBubbleHint(false);
          setActivated(true);
        }}
        data-ai-assistant-toggle="true"
        data-alejandro-avatar-btn="true"
        className="relative w-16 h-16 rounded-full shadow-2xl border-2 border-luxury-gold bg-black flex items-center justify-center overflow-visible cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
        title={openLabel}
        aria-label={openLabel}
      >
        <Image
          src="/images/alejandro-concierge.jpg"
          alt="Alejandro · Asesor Privado Punta Cana Investments"
          width={64}
          height={64}
          quality={65}
          sizes="64px"
          loading="eager"
          className="w-full h-full rounded-full object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-400 rounded-full border-2 border-black shadow"
        />
      </button>
    </div>
  );
}
