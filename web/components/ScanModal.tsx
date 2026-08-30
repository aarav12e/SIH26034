"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Camera,
  Search,
  FileCheck2,
  FileSpreadsheet,
  ArrowRight,
  ShieldCheck,
  Zap,
  RotateCw,
  RefreshCw,
  Sparkles,
  Layers,
  Image as ImageIcon,
  HelpCircle,
} from "lucide-react";
import clsx from "clsx";
import { quickScanCommodity, QuickScanResult } from "@/lib/api";

interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "camera" | "sample" | "upload";
}

interface DemoProduct {
  id: string;
  name: string;
  category: string;
  imageLabel: string;
  status: "COMPLIANT" | "NON_COMPLIANT";
  summary: string;
  fields: {
    label: string;
    value: string;
    rule: string;
    valid: boolean;
  }[];
}

const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: "chips-50g",
    name: "Crispy Potato Chips (50g)",
    category: "Packaged Snacks",
    imageLabel: "Front & Back Label Panel",
    status: "COMPLIANT",
    summary:
      "All 6 mandatory statutory declarations under Rule 6 of LM (PC) Rules, 2011 are verified and fully compliant.",
    fields: [
      { label: "Net Quantity", value: "50 g", rule: "Rule 6(1)(b) - Standard SI Units", valid: true },
      {
        label: "Maximum Retail Price (MRP)",
        value: "₹ 20.00 (Incl. of all taxes)",
        rule: "Rule 6(1)(d) - Inclusive of taxes",
        valid: true,
      },
      {
        label: "Unit Sale Price (USP)",
        value: "₹ 0.40 per g",
        rule: "Rule 6(1)(e) - Mandatory USP for packed food",
        valid: true,
      },
      {
        label: "Mfg & Expiry Dates",
        value: "Mfg: 01/05/2024 | Use By: 30/10/2024",
        rule: "Rule 6(1)(c) - Month & Year specified",
        valid: true,
      },
      {
        label: "Manufacturer Details",
        value: "ABC Foods Pvt. Ltd., New Delhi - 110020",
        rule: "Rule 6(1)(a) - Name & complete address",
        valid: true,
      },
      {
        label: "Consumer Care",
        value: "care@abcfoods.in | 1800-200-1122",
        rule: "Rule 6(1)(f) - Email & phone declared",
        valid: true,
      },
    ],
  },
  {
    id: "wafer-sample",
    name: "Cream Wafers (100g) — Defective Sample",
    category: "Confectionery",
    imageLabel: "Back Statutory Panel",
    status: "NON_COMPLIANT",
    summary:
      "Statutory breach: Unit Sale Price (USP) is missing (violates Rule 6(1)(e)), and manufacturer address lacks postal PIN code (violates Rule 6(1)(a)).",
    fields: [
      { label: "Net Quantity", value: "100 g", rule: "Rule 6(1)(b) - Valid SI Unit", valid: true },
      {
        label: "Maximum Retail Price (MRP)",
        value: "₹ 45.00 (Incl. of all taxes)",
        rule: "Rule 6(1)(d) - Present",
        valid: true,
      },
      {
        label: "Unit Sale Price (USP)",
        value: "NOT DECLARED / MISSING",
        rule: "Rule 6(1)(e) - Mandatory Unit Sale Price missing",
        valid: false,
      },
      {
        label: "Mfg & Expiry Dates",
        value: "Exp: 12/2024",
        rule: "Rule 6(1)(c) - Month & Year present",
        valid: true,
      },
      {
        label: "Importer / Packer Address",
        value: "Lacks full pin code and city details",
        rule: "Rule 6(1)(a) - Incomplete address",
        valid: false,
      },
      {
        label: "Consumer Care",
        value: "customercare@wafer.com",
        rule: "Rule 6(1)(f) - Email present",
        valid: true,
      },
    ],
  },
  {
    id: "oil-1l",
    name: "Cold-Pressed Mustard Oil (1 Litre)",
    category: "Edible Oils",
    imageLabel: "PET Bottle",
    status: "COMPLIANT",
    summary:
      "Full compliance verified. Specific gravity and net volume/mass units strictly comply with Schedule II of Legal Metrology Rules.",
    fields: [
      { label: "Net Quantity", value: "1 L (910 g equivalent)", rule: "Rule 6(1)(b) & Second Schedule", valid: true },
      {
        label: "Maximum Retail Price (MRP)",
        value: "₹ 185.00 (Incl. of all taxes)",
        rule: "Rule 6(1)(d) - Clear tax inclusion",
        valid: true,
      },
      {
        label: "Unit Sale Price (USP)",
        value: "₹ 0.185 per ml",
        rule: "Rule 6(1)(e) - Correct per-unit calculation",
        valid: true,
      },
      { label: "Packaging Date", value: "Pkd: AUG 2024", rule: "Rule 6(1)(c) - Month & Year specified", valid: true },
      {
        label: "Packer Details",
        value: "Kisan Agro Products Ltd, Jaipur, Rajasthan",
        rule: "Rule 6(1)(a) - Registered entity & address",
        valid: true,
      },
      {
        label: "FSSAI License",
        value: "Lic No: 10022014000881",
        rule: "Food Safety & LM cross-validation",
        valid: true,
      },
    ],
  },
];

export default function ScanModal({
  isOpen,
  onClose,
  defaultTab = "camera",
}: ScanModalProps) {
  const [activeTab, setActiveTab] = useState<"camera" | "upload" | "sample">(defaultTab);
  const [selectedProduct, setSelectedProduct] = useState<DemoProduct>(DEMO_PRODUCTS[0]);
  const [isScanning, setIsScanning] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [liveResult, setLiveResult] = useState<QuickScanResult | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Live Camera states
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");

  // Keep active tab in sync when opened with a new defaultTab
  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
      setCapturedImage(null);
      setUploadedPreview(null);
      setUploadedFileName(null);
      setLiveResult(null);
      setScanError(null);
    }
  }, [isOpen, defaultTab]);

  // Handle Escape key to close modal
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Camera life-cycle management
  useEffect(() => {
    if (isOpen && activeTab === "camera" && !capturedImage) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, activeTab, capturedImage, facingMode]);

  async function startCamera() {
    setCameraError(null);
    stopCamera();

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch((e) => console.warn("Video play error:", e));
        };
        setCameraActive(true);
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError(
        err?.name === "NotAllowedError"
          ? "Camera permission was denied. Please allow camera access in browser permissions."
          : "Could not initialize video camera. Please verify device camera connectivity."
      );
      setCameraActive(false);
    }
  }

  function stopCamera() {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }

  function handleCapturePhoto() {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      setCapturedImage(dataUrl);
      stopCamera();

      // Convert frame to Blob and execute real backend Legal Metrology AI scan
      setIsScanning(true);
      setScanError(null);
      canvas.toBlob(
        async (blob) => {
          if (!blob) {
            setIsScanning(false);
            return;
          }
          try {
            const result = await quickScanCommodity(blob, "webcam_capture.jpg");
            setLiveResult(result);
          } catch (err: any) {
            console.error("Camera frame scan error:", err);
            setScanError(
              err?.response?.data?.detail || "AI analysis failed. Please verify server connection."
            );
          } finally {
            setIsScanning(false);
          }
        },
        "image/jpeg",
        0.9
      );
    }
  }

  function handleRetake() {
    setCapturedImage(null);
    setLiveResult(null);
    setScanError(null);
    startCamera();
  }

  function handleSwitchCamera() {
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  }

  function handleSelectProduct(prod: DemoProduct) {
    setIsScanning(true);
    setSelectedProduct(prod);
    setLiveResult(null);
    setScanError(null);
    setTimeout(() => {
      setIsScanning(false);
    }, 400);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
      const previewUrl = URL.createObjectURL(file);
      setUploadedPreview(previewUrl);
      setIsScanning(true);
      setScanError(null);
      setLiveResult(null);

      try {
        const result = await quickScanCommodity(file, file.name);
        setLiveResult(result);
      } catch (err: any) {
        console.error("File scan error:", err);
        setScanError(
          err?.response?.data?.detail || "AI verification failed. Check server connection."
        );
      } finally {
        setIsScanning(false);
      }
    }
  }

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[999] overflow-y-auto bg-slate-950/80 backdrop-blur-md p-2 sm:p-6 flex items-center justify-center"
    >
      <div className="relative w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-auto max-h-[96vh] sm:max-h-[92vh] flex flex-col z-[1000]">
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-30 shrink-0 bg-forest-850 px-4 sm:px-6 py-3.5 sm:py-4 text-white flex items-center justify-between shadow-md border-b border-forest-800">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-forest-500/20 border border-forest-400/30 flex items-center justify-center shrink-0">
              <Camera className="text-forest-300" size={20} />
            </div>
            <div>
              <h3 className="text-sm sm:text-lg font-extrabold flex items-center gap-2">
                <span>NirikshanAI Scanner</span>
                <span className="text-[9px] sm:text-[10px] font-bold bg-forest-600/70 text-forest-100 px-1.5 sm:px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Live AI
                </span>
              </h3>
              <p className="text-[10px] sm:text-xs text-slate-300 line-clamp-1">
                Rule 6 Statutory Declaration Extraction & Verification
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="flex items-center gap-1 p-2 sm:px-3 sm:py-1.5 rounded-xl bg-white/15 hover:bg-rose-600 active:bg-rose-700 text-white text-xs font-bold transition-all border border-white/20 shadow-sm cursor-pointer"
          >
            <X size={16} />
            <span className="hidden sm:inline">Close</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-3 sm:p-6 overflow-y-auto space-y-4 sm:space-y-6">
          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 sm:gap-2 p-1 bg-slate-100/80 rounded-xl sm:rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setActiveTab("camera");
                setLiveResult(null);
                setScanError(null);
              }}
              className={clsx(
                "flex-1 py-2 sm:py-2.5 px-2 sm:px-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer",
                activeTab === "camera"
                  ? "bg-white text-forest-900 shadow-sm border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <Camera size={15} className="text-forest-700 shrink-0" />
              <span className="hidden sm:inline">Live Device Camera</span>
              <span className="sm:hidden">Camera</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("upload");
                stopCamera();
              }}
              className={clsx(
                "flex-1 py-2 sm:py-2.5 px-2 sm:px-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer",
                activeTab === "upload"
                  ? "bg-white text-forest-900 shadow-sm border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <Upload size={15} className="text-forest-700 shrink-0" />
              <span className="hidden sm:inline">Upload Custom Photo</span>
              <span className="sm:hidden">Upload</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("sample");
                stopCamera();
                setLiveResult(null);
              }}
              className={clsx(
                "flex-1 py-2 sm:py-2.5 px-2 sm:px-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer",
                activeTab === "sample"
                  ? "bg-white text-forest-900 shadow-sm border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <Layers size={15} className="text-forest-700 shrink-0" />
              <span className="hidden sm:inline">Sample Packages</span>
              <span className="sm:hidden">Samples</span>
            </button>
          </div>

          {/* TAB 1: LIVE CAMERA STREAM */}
          {activeTab === "camera" && (
            <div className="space-y-3">
              {!capturedImage ? (
                <div className="relative w-full h-56 sm:h-80 bg-slate-950 rounded-2xl overflow-hidden shadow-inner border border-slate-800 flex items-center justify-center">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <canvas ref={canvasRef} className="hidden" />

                  {/* Viewfinder Reticle with Laser Beam */}
                  {cameraActive && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <div className="relative w-44 sm:w-64 h-44 sm:h-56 border-2 border-dashed border-emerald-400/80 rounded-2xl">
                        <div className="absolute -top-1 -left-1 w-5 h-5 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                        <div className="absolute -top-1 -right-1 w-5 h-5 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                        <div className="absolute -bottom-1 -left-1 w-5 h-5 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />
                        <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_#34d399] animate-scan-line" />
                      </div>
                    </div>
                  )}

                  {cameraError && (
                    <div className="absolute inset-0 bg-slate-900/90 p-6 flex flex-col items-center justify-center text-center gap-3 z-20">
                      <AlertTriangle size={36} className="text-amber-400" />
                      <p className="text-sm font-bold text-white max-w-sm">{cameraError}</p>
                      <button
                        type="button"
                        onClick={startCamera}
                        className="btn-forest text-xs py-2 px-4 rounded-xl flex items-center gap-1.5"
                      >
                        <RefreshCw size={14} /> Retry Camera Access
                      </button>
                    </div>
                  )}

                  {cameraActive && (
                    <div className="absolute bottom-3 sm:bottom-4 inset-x-0 flex items-center justify-center gap-2.5 sm:gap-4 z-20 px-3">
                      <button
                        type="button"
                        onClick={handleSwitchCamera}
                        title="Switch Camera (Front/Back)"
                        className="p-2.5 sm:p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-white/20 shadow-lg cursor-pointer transition-all active:scale-95 shrink-0"
                      >
                        <RotateCw size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={handleCapturePhoto}
                        className="btn-forest px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black shadow-2xl shadow-forest-900/50 flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95 transition-all border-2 border-white/40"
                      >
                        <Camera size={18} className="stroke-[2.5]" />
                        <span className="hidden sm:inline">Capture & Check Label</span>
                        <span className="sm:hidden">Capture Label</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Captured Frame Display */
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 p-2">
                  <div className="relative w-full h-56 sm:h-64 flex items-center justify-center overflow-hidden rounded-xl bg-slate-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={capturedImage}
                      alt="Captured Packaging Label"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute top-3 right-3 bg-slate-950/80 text-white text-xs font-bold px-3 py-1.5 rounded-xl border border-white/20 flex items-center gap-2 backdrop-blur-md">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" /> Captured Label Frame
                    </div>
                  </div>
                  <div className="p-3 flex items-center justify-between">
                    <span className="text-xs text-slate-300 font-mono">
                      Image captured · Analyzed against Rule 6
                    </span>
                    <button
                      type="button"
                      onClick={handleRetake}
                      className="btn-forest-outline text-xs py-1.5 px-3 rounded-lg text-white border-white/30 hover:bg-white/10 cursor-pointer"
                    >
                      <RotateCw size={13} /> Retake Label Photo
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: UPLOAD IMAGE */}
          {activeTab === "upload" && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-forest-300 bg-forest-50/40 rounded-2xl p-6 text-center">
                <input
                  type="file"
                  id="file-scan-upload"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <label
                  htmlFor="file-scan-upload"
                  className="cursor-pointer flex flex-col items-center justify-center gap-2"
                >
                  <div className="h-12 w-12 rounded-full bg-forest-100 text-forest-800 flex items-center justify-center shadow-sm">
                    <Upload size={24} />
                  </div>
                  <span className="text-sm font-bold text-forest-900">
                    {uploadedFileName ? `Selected File: ${uploadedFileName}` : "Click to select packaging label photo"}
                  </span>
                  <span className="text-xs text-slate-500">
                    Supports JPEG, PNG, WEBP (front packaging, back statutory label panel)
                  </span>
                </label>
              </div>

              {/* Uploaded Thumbnail Preview */}
              {uploadedPreview && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={uploadedPreview}
                    alt="Uploaded preview"
                    className="w-14 h-14 object-cover rounded-lg border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 truncate">{uploadedFileName}</p>
                    <p className="text-[11px] text-slate-500">Ready for automated Legal Metrology audit</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SAMPLE TEST PACKAGES */}
          {activeTab === "sample" && (
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
                Select Pre-Configured Sample to Test:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {DEMO_PRODUCTS.map((prod) => {
                  const isSelected = selectedProduct.id === prod.id && !liveResult;
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => handleSelectProduct(prod)}
                      className={clsx(
                        "p-3.5 rounded-2xl border text-left transition-all cursor-pointer",
                        isSelected
                          ? "border-forest-600 bg-forest-50/80 shadow-md ring-2 ring-forest-500/20"
                          : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                          {prod.category}
                        </span>
                        {prod.status === "COMPLIANT" ? (
                          <span className="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md">
                            Pass
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-[10px] font-bold text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded-md">
                            Violation
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-900 line-clamp-1">{prod.name}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{prod.imageLabel}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SCAN ERROR BANNER */}
          {scanError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
              <AlertTriangle size={16} className="text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Scan Error</p>
                <p>{scanError}</p>
              </div>
            </div>
          )}

          {/* SCAN RESULTS PANEL */}
          <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/60 relative overflow-hidden">
            {isScanning && (
              <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-3">
                <div className="h-10 w-10 border-4 border-forest-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-extrabold text-forest-900 animate-pulse">
                  Analyzing Label with NirikshanAI Multimodal Legal Metrology Engine…
                </p>
                <span className="text-[11px] text-slate-500">
                  Verifying Rule 6 Declarations, SI Units & Unit Sale Price
                </span>
              </div>
            )}

            {/* CASE 1: REAL DYNAMIC SCAN RESULT */}
            {liveResult ? (
              <div>
                {!liveResult.is_packaged_commodity || liveResult.status === "INVALID_LABEL" ? (
                  /* Rejection Banner for Non-Commodity (e.g. Dog, Cow, Face, Scenery) */
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-amber-200">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shrink-0">
                          <AlertTriangle size={28} />
                        </div>
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                            Subject: {liveResult.detected_subject || "Non-Commodity Subject"}
                          </span>
                          <h4 className="text-base font-black text-amber-950 mt-1">
                            NO STATUTORY PACKAGING DECLARATIONS DETECTED
                          </h4>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-slate-500 block">Enforcement Status</span>
                        <span className="text-xs font-bold text-amber-800">Invalid Audit Target</span>
                      </div>
                    </div>

                    <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 space-y-2">
                      <p className="text-xs font-bold text-amber-950">{liveResult.summary}</p>
                      <p className="text-[11px] text-amber-800 leading-relaxed">
                        The uploaded image does not contain a commercial packaged commodity label or readable
                        statutory declarations under the Legal Metrology Act, 2009.
                      </p>
                    </div>

                    <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-1.5 text-xs text-slate-700 shadow-sm">
                      <p className="font-bold text-slate-900 flex items-center gap-1.5">
                        <HelpCircle size={15} className="text-forest-700" />
                        Officer Inspection Guidance:
                      </p>
                      <p className="text-slate-600 leading-relaxed text-[11px]">
                        Please photograph the actual statutory declaration panel on the back or front of the
                        pre-packed package. The panel must clearly display the Maximum Retail Price (MRP), Net
                        Weight/Volume, and Manufacturer/Packer address with PIN code.
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Real Packaged Commodity Declarations */
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                      <div className="flex items-center gap-3">
                        <div
                          className={clsx(
                            "h-12 w-12 rounded-2xl flex items-center justify-center shadow-md shrink-0",
                            liveResult.status === "COMPLIANT" ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
                          )}
                        >
                          {liveResult.status === "COMPLIANT" ? <CheckCircle2 size={28} /> : <AlertTriangle size={28} />}
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-500">
                            Commodity: {liveResult.commodity_name || liveResult.detected_subject}
                          </span>
                          <h4
                            className={clsx(
                              "text-base font-black tracking-tight",
                              liveResult.status === "COMPLIANT" ? "text-emerald-700" : "text-rose-700"
                            )}
                          >
                            {liveResult.status === "COMPLIANT" ? "STATUTORILY COMPLIANT" : "NON-COMPLIANCE DETECTED"}
                          </h4>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[11px] text-slate-500 block">Applicable Standard</span>
                        <span className="text-xs font-bold text-slate-800">LM (PC) Rules, 2011</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 font-medium bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
                      {liveResult.summary}
                    </p>

                    {liveResult.fields && liveResult.fields.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                          Extracted Mandatory Declarations (Rule 6 Analysis):
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {liveResult.fields.map((f, idx) => (
                            <div
                              key={idx}
                              className="p-3 bg-white rounded-xl border border-slate-200/80 flex items-start justify-between gap-2 shadow-sm"
                            >
                              <div>
                                <span className="text-[10px] font-semibold text-slate-400 block">{f.rule}</span>
                                <span className="text-xs font-bold text-slate-800">{f.label}</span>
                                <p className="text-xs font-mono text-slate-700 font-semibold mt-0.5">{f.value}</p>
                                {f.explanation && (
                                  <p className="text-[10px] text-slate-500 mt-0.5">{f.explanation}</p>
                                )}
                              </div>
                              {f.valid ? (
                                <span className="text-emerald-600 shrink-0 mt-1">
                                  <CheckCircle2 size={16} />
                                </span>
                              ) : (
                                <span className="text-rose-600 shrink-0 mt-1">
                                  <AlertTriangle size={16} />
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* CASE 2: PRE-LOADED SAMPLE PACKAGE DISPLAY */
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <div
                      className={clsx(
                        "h-12 w-12 rounded-2xl flex items-center justify-center shadow-md shrink-0",
                        selectedProduct.status === "COMPLIANT" ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
                      )}
                    >
                      {selectedProduct.status === "COMPLIANT" ? <CheckCircle2 size={28} /> : <AlertTriangle size={28} />}
                    </div>
                    <div>
                      <span className="text-[11px] uppercase font-extrabold tracking-wider text-slate-500">
                        Audit Outcome · {selectedProduct.name}
                      </span>
                      <h4
                        className={clsx(
                          "text-base font-black tracking-tight",
                          selectedProduct.status === "COMPLIANT" ? "text-emerald-700" : "text-rose-700"
                        )}
                      >
                        {selectedProduct.status === "COMPLIANT"
                          ? "STATUTORILY COMPLIANT"
                          : "NON-COMPLIANCE DETECTED"}
                      </h4>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-slate-500 block">Applicable Standard</span>
                    <span className="text-xs font-bold text-slate-800">LM (PC) Rules, 2011</span>
                  </div>
                </div>

                <p className="text-xs text-slate-700 font-medium mb-4 bg-white p-3 rounded-xl border border-slate-200/80">
                  {selectedProduct.summary}
                </p>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                    Extracted Mandatory Declarations (Rule 6 Analysis):
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {selectedProduct.fields.map((f, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-white rounded-xl border border-slate-200/80 flex items-start justify-between gap-2 shadow-sm"
                      >
                        <div>
                          <span className="text-[10px] font-semibold text-slate-400 block">{f.rule}</span>
                          <span className="text-xs font-bold text-slate-800">{f.label}</span>
                          <p className="text-xs font-mono text-slate-600 mt-0.5">{f.value}</p>
                        </div>
                        {f.valid ? (
                          <span className="text-emerald-600 shrink-0 mt-1">
                            <CheckCircle2 size={16} />
                          </span>
                        ) : (
                          <span className="text-rose-600 shrink-0 mt-1">
                            <AlertTriangle size={16} />
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-200">
            <span className="text-xs text-slate-500 flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-forest-700" />
              Automated hash-verified audit trail generation enabled.
            </span>
            <button
              onClick={onClose}
              className="btn-forest text-xs py-2.5 px-6 font-bold flex items-center gap-1.5 shadow-md hover:bg-forest-900 cursor-pointer"
            >
              <X size={15} />
              <span>Close Scanner</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
