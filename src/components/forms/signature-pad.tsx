"use client";

import { useRef, useState, useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Eraser } from "lucide-react";
import { getKycDict } from "@/dictionaries/kyc";

export function SignaturePad() {
    const params = useParams();
    const kycCommon = getKycDict(params?.lang as string).common;
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const { setValue, watch, formState: { errors } } = useFormContext();
    const signature = watch("signature");
    const sigError = errors?.signature?.message ? String(errors.signature.message) : "";

    useEffect(() => {
        // Init canvas with white background so JPEG export doesn't turn transparent pixels black
        const canvas = canvasRef.current;
        if (canvas && !signature) {
            const ctx = canvas.getContext("2d");
            if (ctx) {
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
        }
    }, [signature]);

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault(); // Prevent scrolling on touch
        setIsDrawing(true);
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const clientX = ('touches' in e) ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = ('touches' in e) ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
        const x = (clientX - rect.left) * scaleX;
        const y = (clientY - rect.top) * scaleY;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y); // To make sure simple clicks draw a dot
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.strokeStyle = "#000";
        ctx.stroke();
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        e.preventDefault();
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const clientX = ('touches' in e) ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = ('touches' in e) ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
        const x = (clientX - rect.left) * scaleX;
        const y = (clientY - rect.top) * scaleY;

        ctx.lineTo(x, y);
        ctx.stroke();
    };

    const stopDrawing = () => {
        if (isDrawing) {
            setIsDrawing(false);
            const canvas = canvasRef.current;
            if (canvas) {
                // Compress to JPEG to prevent massive Base64 payloads
                setValue("signature", canvas.toDataURL("image/jpeg", 0.4), { shouldValidate: true, shouldDirty: true });
            }
        }
    };

    const clear = () => {
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext("2d");
            if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            setValue("signature", "");
        }
    };

    return (
        <div className="space-y-2">
            <div className="border border-white/20 rounded-md bg-white overflow-hidden relative group">
                <canvas
                    ref={canvasRef}
                    width={600}
                    height={200}
                    className="w-full h-48 cursor-crosshair touch-none"
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                />
                <div className="absolute bottom-2 right-2 opacity-50 text-xs text-black select-none pointer-events-none">
                    {kycCommon.signHere}
                </div>
            </div>
            <div className="flex justify-end">
                <Button type="button" variant="outline" size="sm" onClick={clear} className="text-red-400 hover:text-red-500 hover:bg-red-500/10 border-red-500/30">
                    <Eraser className="mr-2 h-4 w-4" /> {kycCommon.clearSignature}
                </Button>
            </div>
            <input type="hidden" name="signature" value={signature || ""} readOnly />
            {sigError && (
                <p className="text-xs font-semibold text-red-400" role="alert">
                    {sigError}
                </p>
            )}
        </div>
    );
}
