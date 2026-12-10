/**
 * @file DicomCanvasViewer.tsx
 * @description Interactive PACS Canvas Viewer with Window/Level (brightness/contrast), Zoom, Grayscale Invert, and DICOM upload.
 * @module features/clinical/components/DicomCanvasViewer
 */

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Contrast, Upload, ZoomIn, ZoomOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@elovira/ui";
import { API_BASE_URL } from "@/lib/api-client";

const API_BASE = API_BASE_URL;

interface DicomCanvasViewerProps {
  orderId: string;
  modality: string;
  studyName: string;
  hasUploadedStudy: boolean;
  onUploaded: () => void;
}

export const DicomCanvasViewer: React.FC<DicomCanvasViewerProps> = ({
  orderId,
  modality,
  studyName,
  hasUploadedStudy,
  onUploaded,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [zoom, setZoom] = useState(1);
  const [inverted, setInverted] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dicomLabel, setDicomLabel] = useState<{ orderId: string; label: string } | null>(null);
  const activeDicomLabel =
    hasUploadedStudy && dicomLabel?.orderId === orderId ? dicomLabel.label : null;

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) invert(${inverted ? 1 : 0})`;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(zoom, zoom);

    if (imgRef.current) {
      const img = imgRef.current;
      const ratio = Math.min(canvas.width / img.width, canvas.height / img.height);
      const w = img.width * ratio;
      const h = img.height * ratio;
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
    } else {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.strokeRect(-140, -90, 280, 180);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "13px monospace";
      ctx.textAlign = "center";
      ctx.fillText(activeDicomLabel || `${modality} — ${studyName}`, 0, -6);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px monospace";
      ctx.fillText(hasUploadedStudy ? "DICOM P10 Series Indexed" : "Upload .dcm / PNG / JPEG image", 0, 18);
    }
    ctx.restore();
  }, [brightness, contrast, zoom, inverted, activeDicomLabel, modality, studyName, hasUploadedStudy]);

  useEffect(() => {
    imgRef.current = null;
    if (!hasUploadedStudy) {
      drawCanvas();
      return;
    }

    const token = localStorage.getItem("accessToken") || "";
    fetch(`${API_BASE}/clinic/radiology/orders/${orderId}/image`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      credentials: "include",
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed");
        const contentType = res.headers.get("content-type") || "";
        const blob = await res.blob();
        if (contentType.includes("dicom") || blob.type.includes("dicom")) {
          setDicomLabel({
            orderId,
            label: `DICOM P10 Stream (${(blob.size / 1024).toFixed(1)} KB)`,
          });
          drawCanvas();
          return;
        }
        const url = URL.createObjectURL(blob);
        const image = new Image();
        image.onload = () => {
          imgRef.current = image;
          drawCanvas();
          URL.revokeObjectURL(url);
        };
        image.src = url;
      })
      .catch(() => drawCanvas());
  }, [orderId, hasUploadedStudy, drawCanvas]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const token = localStorage.getItem("accessToken") || "";
      const res = await fetch(`${API_BASE}/clinic/radiology/orders/${orderId}/study`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        credentials: "include",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      toast.success("Imaging study encrypted & attached to PACS");
      onUploaded();
    } catch {
      toast.error("Failed to attach study file (.dcm / PNG / JPEG)");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-sm border border-slate-800 bg-slate-950 overflow-hidden flex justify-center">
        <canvas ref={canvasRef} width={480} height={240} className="max-w-full h-auto" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <Button type="button" size="xs" variant="outline" onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}>
            <ZoomOut className="w-3.5 h-3.5" />
          </Button>
          <span className="font-mono text-[11px] w-10 text-center">{zoom.toFixed(2)}x</span>
          <Button type="button" size="xs" variant="outline" onClick={() => setZoom((z) => Math.min(3, z + 0.25))}>
            <ZoomIn className="w-3.5 h-3.5" />
          </Button>
          <Button type="button" size="xs" variant={inverted ? "default" : "outline"} onClick={() => setInverted(!inverted)}>
            <Contrast className="w-3.5 h-3.5 mr-1" /> Invert
          </Button>
        </div>

        <input ref={fileInputRef} type="file" accept=".dcm,image/png,image/jpeg,application/dicom" className="hidden" onChange={handleUploadFile} />
        <Button type="button" size="xs" variant="outline" disabled={uploading} onClick={() => fileInputRef.current?.click()} className="gap-1">
          <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload Study"}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-500">
        <label className="space-y-1">
          <span>Window Center (Brightness: {brightness}%)</span>
          <input type="range" min={30} max={200} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full" />
        </label>
        <label className="space-y-1">
          <span>Window Width (Contrast: {contrast}%)</span>
          <input type="range" min={40} max={250} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full" />
        </label>
      </div>
    </div>
  );
};
