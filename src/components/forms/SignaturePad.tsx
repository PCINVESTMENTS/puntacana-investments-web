"use client";

import React, { useEffect, useRef, useState } from "react";
import { FaEraser, FaPenNib } from "react-icons/fa";

interface SignaturePadProps {
  lang?: string;
  onChange: (dataUrl: string) => void;
}

export default function SignaturePad({ lang = "es", onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);

  const isEn = lang === "en";
  const isFr = lang === "fr";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.5, y + 0.5);
    ctx.stroke();
    setHasStroke(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas) {
      onChange(canvas.toDataURL("image/png"));
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
    onChange("");
  };

  return (
    <div className="space-y-2" data-signature-pad="true">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] uppercase text-[#E5D08F] font-semibold flex items-center gap-1.5">
          <FaPenNib className="w-3 h-3" />
          {isEn
            ? "Handwritten Signature (Draw with finger or mouse)"
            : isFr
            ? "Signature Manuscrite (Signez au doigt ou à la souris)"
            : "Firma Manuscrita del Propietario (Firma con tu dedo o mouse)"}
        </label>
        <button
          type="button"
          onClick={handleClear}
          data-signature-clear-btn="true"
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] bg-black border border-white/20 text-gray-300 hover:border-[#E5D08F] hover:text-[#E5D08F] cursor-pointer"
        >
          <FaEraser className="w-3 h-3" />
          {isEn ? "Clear" : isFr ? "Effacer" : "Limpiar"}
        </button>
      </div>

      <div className="relative border border-[#E5D08F]/50 bg-white overflow-hidden">
        <canvas
          ref={canvasRef}
          width={680}
          height={180}
          data-signature-canvas="true"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="w-full h-36 sm:h-40 block touch-none cursor-crosshair"
        />
        {!hasStroke && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-gray-400 select-none">
            {isEn
              ? "Sign inside this box — your signature will be stamped onto the official PCI PDF"
              : isFr
              ? "Signez dans cet espace — votre signature figurera sur le PDF officiel PCI"
              : "Firma dentro de este recuadro — se estampará en el PDF oficial de Autorización PCI"}
          </div>
        )}
      </div>
      <p className="text-[10px] text-gray-400">
        {hasStroke
          ? isEn
            ? "✓ Signature captured and ready to embed into the AES-256-GCM encrypted Authorization PDF."
            : isFr
            ? "✓ Signature capturée et prête à être intégrée au PDF chiffré AES-256-GCM."
            : "✓ Firma capturada lista para estamparse en el PDF oficial cifrado AES-256-GCM."
          : isEn
          ? "Recommended for digital authorization (optional if you uploaded a signed letter above)."
          : isFr
          ? "Recommandée pour l'autorisation numérique (facultative si vous avez joint une lettre signée)."
          : "Recomendada para la autorización digital (opcional si adjuntaste arriba una carta firmada)."}
      </p>
    </div>
  );
}
