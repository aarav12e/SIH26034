"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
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
  FileDown,
  Database,
  ExternalLink,
  Check,
  Globe,
  MapPin,
  Send,
  Mail,
  Phone,
  Loader2,
  Navigation,
} from "lucide-react";
import clsx from "clsx";
import {
  quickScanCommodity,
  QuickScanResult,
  saveQuickScan,
  SaveScanResult,
  auditEcommerceUrl,
  EcommerceAuditResult,
  dispatchInspectionNotice,
  DispatchNoticeResult,
} from "@/lib/api";
import { useTranslation } from "@/lib/i18n";
import { useToast } from "./Toast";

interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "camera" | "sample" | "upload" | "ecommerce";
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

const SCAN_STAGES = [
  "Preprocessing packaging panels & enhancing label resolution…",
  "Extracting OCR text & spatial bounding boxes across surfaces…",
  "Auditing Rule 6 statutory declarations (MRP, USP, Net Qty)…",
  "Cross-validating mathematical ratios & SI metric consistency…",
];

export default function ScanModal({
  isOpen,
  onClose,
  defaultTab = "camera",
}: ScanModalProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"camera" | "upload" | "ecommerce" | "sample">(defaultTab);
  const [selectedProduct, setSelectedProduct] = useState<DemoProduct>(DEMO_PRODUCTS[0]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStage, setScanStage] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [liveResult, setLiveResult] = useState<QuickScanResult | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedRecord, setSavedRecord] = useState<SaveScanResult | null>(null);
  const [hoveredFieldIndex, setHoveredFieldIndex] = useState<number | null>(null);
  const [showBoundingBoxes, setShowBoundingBoxes] = useState(true);

  // Cycle scan stages while scanning
  useEffect(() => {
    if (!isScanning) {
      setScanStage(0);
      return;
    }
    const interval = setInterval(() => {
      setScanStage((prev) => (prev + 1) % SCAN_STAGES.length);
    }, 1300);
    return () => clearInterval(interval);
  }, [isScanning]);

  // E-Commerce URL audit states
  const [ecommerceUrl, setEcommerceUrl] = useState("");
  const [ecommerceResult, setEcommerceResult] = useState<EcommerceAuditResult | null>(null);

  // Section 65B Geolocation Evidence states
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);
  const [evidenceTimestamp, setEvidenceTimestamp] = useState<string>("");

  // Notice Dispatch states
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchSuccess, setDispatchSuccess] = useState<string | null>(null);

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

  // Fetch Section 65B Geolocation & Timestamp when modal opens
  useEffect(() => {
    if (isOpen) {
      if (typeof window !== "undefined" && "geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setGpsCoords({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: Math.round(pos.coords.accuracy),
            });
            setEvidenceTimestamp(
              new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST"
            );
          },
          () => {
            // Default National Capital Region coordinates fallback
            setGpsCoords({ lat: 28.6139, lng: 77.2090, accuracy: 15 });
            setEvidenceTimestamp(
              new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST"
            );
          },
          { timeout: 5000 }
        );
      }
    }
  }, [isOpen]);

  // Keep active tab in sync when opened with a new defaultTab
  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
      setCapturedImage(null);
      setUploadedPreview(null);
      setUploadedFileName(null);
      setLiveResult(null);
      setScanError(null);
      setSavedRecord(null);
      setHoveredFieldIndex(null);
      setShowBoundingBoxes(true);
      setEcommerceUrl("");
      setEcommerceResult(null);
      setDispatchSuccess(null);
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

  async function processFiles(files: FileList | File[]) {
    const filesArray = Array.from(files);
    if (filesArray.length === 0) return;

    if (filesArray.length === 1) {
      const file = filesArray[0];
      setUploadedFileName(file.name);
      const previewUrl = URL.createObjectURL(file);
      setUploadedPreview(previewUrl);
      setIsScanning(true);
      setScanError(null);
      setLiveResult(null);

      try {
        const result = await quickScanCommodity(file, file.name);
        setLiveResult(result);
        if (result.status === "COMPLIANT") {
          toast({
            type: "success",
            title: "Rule 6 Compliant",
            message: "All statutory declarations verified successfully.",
          });
        } else if (result.status === "NON_COMPLIANT") {
          const violationCount = result.fields?.filter((f) => !f.valid).length || 0;
          toast({
            type: "warning",
            title: "Violation Detected",
            message: `${violationCount > 0 ? violationCount : "Mandatory"} statutory breaches detected on packaging.`,
          });
        }
      } catch (err: any) {
        console.error("File scan error:", err);
        const errMsg = err?.response?.data?.detail || "AI verification failed. Check server connection.";
        setScanError(errMsg);
        toast({
          type: "error",
          title: "Scan Error",
          message: errMsg,
        });
      } finally {
        setIsScanning(false);
      }
    } else {
      const surfaces = filesArray.slice(0, 4);
      setUploadedFileName(`${surfaces.length} Package Surfaces (${surfaces.map((f) => f.name).join(", ")})`);
      setUploadedPreview(URL.createObjectURL(surfaces[0]));
      setIsScanning(true);
      setScanError(null);
      setLiveResult(null);

      try {
        const result = await quickScanCommodity(surfaces);
        setLiveResult(result);
        if (result.status === "COMPLIANT") {
          toast({
            type: "success",
            title: "360° Inspection Compliant",
            message: "All multi-surface statutory declarations verified.",
          });
        } else if (result.status === "NON_COMPLIANT") {
          const violationCount = result.fields?.filter((f) => !f.valid).length || 0;
          toast({
            type: "warning",
            title: "Violations Found",
            message: `${violationCount > 0 ? violationCount : "Mandatory"} statutory breaches identified.`,
          });
        }
      } catch (err: any) {
        console.error("Multi-surface scan error:", err);
        const errMsg = err?.response?.data?.detail || "AI multi-surface verification failed. Check server connection.";
        setScanError(errMsg);
        toast({
          type: "error",
          title: "Multi-Surface Scan Failed",
          message: errMsg,
        });
      } finally {
        setIsScanning(false);
      }
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  }

  function handleResetUpload() {
    setUploadedFileName(null);
    setUploadedPreview(null);
    setLiveResult(null);
    setScanError(null);
  }

  async function handleAuditEcommerce() {
    if (!ecommerceUrl.trim()) return;
    setIsScanning(true);
    setScanError(null);
    setSavedRecord(null);
    try {
      const res = await auditEcommerceUrl(ecommerceUrl.trim());
      setEcommerceResult(res);
      setLiveResult({
        is_packaged_commodity: true,
        detected_subject: `E-Commerce Listing (${res.platform})`,
        status: res.status,
        summary: res.summary,
        commodity_name: res.product_title || res.commodity_name || "Online Product Listing",
        fields: res.fields || [],
        usp_math_audit: res.usp_math_audit,
      });
      if (res.product_image) {
        setUploadedPreview(res.product_image);
      }
    } catch (err: any) {
      console.error("E-Commerce audit error:", err);
      setScanError(
        err?.response?.data?.detail || "Failed to audit e-commerce listing. Please check the URL."
      );
    } finally {
      setIsScanning(false);
    }
  }

  async function handleSaveToDatabase(): Promise<SaveScanResult | null> {
    if (savedRecord) return savedRecord;

    setIsSaving(true);
    setScanError(null);
    try {
      let payload;
      if (liveResult && liveResult.is_packaged_commodity) {
        payload = {
          commodity_name: liveResult.commodity_name || liveResult.detected_subject || "Audited Packaged Commodity",
          status: liveResult.status,
          summary: liveResult.summary,
          fields: liveResult.fields,
          location_note:
            activeTab === "ecommerce"
              ? `E-Commerce Audit (${ecommerceResult?.platform || "Online Portal"})`
              : activeTab === "camera"
              ? "Live Camera Field Audit (Sec 65B Certified)"
              : "Uploaded Image Audit (Sec 65B Certified)",
          geo_lat: gpsCoords?.lat,
          geo_lng: gpsCoords?.lng,
          geo_address: "Department of Consumer Affairs Jurisdictional Inspection Area",
          source_type: activeTab === "ecommerce" ? "ecommerce_listing" : "physical_label",
          source_url: activeTab === "ecommerce" ? ecommerceUrl : undefined,
        };
      } else if (selectedProduct) {
        payload = {
          commodity_name: selectedProduct.name,
          status: selectedProduct.status,
          summary: selectedProduct.summary,
          fields: selectedProduct.fields,
          location_note: "Pre-Configured Test Package Audit",
          geo_lat: gpsCoords?.lat,
          geo_lng: gpsCoords?.lng,
          source_type: "physical_label",
        };
      }

      if (!payload) return null;

      const res = await saveQuickScan(payload);
      setSavedRecord(res);
      return res;
    } catch (err: any) {
      console.error("Save scan error:", err);
      setScanError(err?.response?.data?.detail || "Failed to register inspection in database.");
      return null;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDispatchNotice() {
    let rec = savedRecord;
    if (!rec) {
      rec = await handleSaveToDatabase();
    }
    if (!rec || !recipientEmail.trim()) return;

    setIsDispatching(true);
    try {
      const res = await dispatchInspectionNotice(rec.inspection_id, {
        recipient_email: recipientEmail.trim(),
        recipient_phone: recipientPhone.trim() || undefined,
        subject: `Section 39 Legal Metrology Notice — Ref: ${rec.inspection_number}`,
        custom_message: `Statutory Notice issued by Authorized Legal Metrology Officer regarding detected packaging infractions.`,
      });
      setDispatchSuccess(res.message);
      setTimeout(() => {
        setDispatchModalOpen(false);
        setDispatchSuccess(null);
      }, 2500);
    } catch (err: any) {
      console.error("Notice dispatch error:", err);
      alert(err?.response?.data?.detail || "Failed to dispatch notice. Please try again.");
    } finally {
      setIsDispatching(false);
    }
  }

  async function handleExportPdf() {
    let rec = savedRecord;
    if (!rec) {
      rec = await handleSaveToDatabase();
    }
    if (rec && rec.pdf_url) {
      window.open(rec.pdf_url, "_blank");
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
                <span>{t("scanner_title")}</span>
                <span className="text-[9px] sm:text-[10px] font-bold bg-forest-600/70 text-forest-100 px-1.5 sm:px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Live AI
                </span>
              </h3>
              <p className="text-[10px] sm:text-xs text-slate-300 line-clamp-1">
                {t("scanner_subtitle")}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="flex items-center gap-1 p-2 sm:px-3 sm:py-1.5 rounded-xl bg-white/15 hover:bg-rose-600 active:bg-rose-700 text-white text-xs font-bold transition-all border border-white/20 shadow-sm cursor-pointer"
          >
            <X size={16} />
            <span className="hidden sm:inline">{t("btn_close") || "Close"}</span>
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
              <span className="hidden sm:inline">{t("tab_camera")}</span>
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
              <span className="hidden sm:inline">{t("tab_upload")}</span>
              <span className="sm:hidden">Upload</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("ecommerce");
                stopCamera();
                setLiveResult(null);
                setScanError(null);
              }}
              className={clsx(
                "flex-1 py-2 sm:py-2.5 px-2 sm:px-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer",
                activeTab === "ecommerce"
                  ? "bg-white text-forest-900 shadow-sm border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <Globe size={15} className="text-forest-700 shrink-0" />
              <span className="hidden sm:inline">{t("tab_ecommerce")}</span>
              <span className="sm:hidden">URL</span>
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
              <span className="hidden sm:inline">{t("tab_samples")}</span>
              <span className="sm:hidden">Samples</span>
            </button>
          </div>

          {/* TAB 1: LIVE CAMERA STREAM */}
          {activeTab === "camera" && (
            <div className="space-y-3">
              {!capturedImage ? (
                <div className="flex flex-col gap-3">
                  {/* Camera Viewport: Generous vertical height on mobile so product is 100% visible */}
                  <div className="relative w-full h-[360px] sm:h-[430px] bg-slate-950 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex items-center justify-center">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Top Status & Quick Flip Pill Overlay */}
                    {cameraActive && (
                      <div className="absolute top-3 inset-x-3 flex items-center justify-between z-20 pointer-events-auto">
                        <div className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold flex items-center gap-2 shadow-md">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                          <span className="w-2 h-2 rounded-full bg-emerald-400 -ml-4" />
                          <span>Live AI Viewfinder</span>
                        </div>

                        <button
                          type="button"
                          onClick={handleSwitchCamera}
                          title="Switch Camera (Front / Rear)"
                          className="p-2 rounded-full bg-black/65 hover:bg-black/85 active:bg-black text-white backdrop-blur-md border border-white/20 shadow-md cursor-pointer transition-all active:scale-95"
                        >
                          <RotateCw size={15} />
                        </button>
                      </div>
                    )}

                    {/* Viewfinder Reticle with Laser Beam — completely unobstructed */}
                    {cameraActive && (
                      <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-4">
                        <div className="relative w-64 sm:w-80 h-64 sm:h-72 border-2 border-dashed border-emerald-400/80 rounded-2xl shadow-[0_0_20px_rgba(52,211,153,0.15)]">
                          <div className="absolute -top-1.5 -left-1.5 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                          <div className="absolute -top-1.5 -right-1.5 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                          <div className="absolute -bottom-1.5 -left-1.5 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                          <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />
                          <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-scan-line" />
                          <div className="absolute bottom-2 inset-x-0 text-center">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 bg-black/75 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                              Align Packaging In Frame
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {cameraError && (
                      <div className="absolute inset-0 bg-slate-900/95 p-6 flex flex-col items-center justify-center text-center gap-3 z-20">
                        <AlertTriangle size={36} className="text-amber-400" />
                        <p className="text-sm font-bold text-white max-w-sm">{cameraError}</p>
                        <button
                          type="button"
                          onClick={startCamera}
                          className="btn-forest text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw size={14} /> Retry Camera Access
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Dedicated Ergonomic Bottom Shutter Dock: Unobstructed & Easy to Tap on Phone */}
                  {cameraActive && (
                    <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 flex items-center justify-between gap-2.5 sm:gap-4 shadow-xl">
                      {/* Left: Flip Camera */}
                      <button
                        type="button"
                        onClick={handleSwitchCamera}
                        className="flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 active:bg-white/20 text-white transition-all cursor-pointer text-center min-w-[68px]"
                      >
                        <RotateCw size={16} className="text-slate-300" />
                        <span className="text-[10px] font-bold text-slate-300">Flip</span>
                      </button>

                      {/* Center: Prominent Tactile Shutter Button */}
                      <button
                        type="button"
                        onClick={handleCapturePhoto}
                        className="flex-1 py-3 px-4 sm:px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-forest-600 to-forest-700 hover:from-emerald-500 hover:to-forest-600 active:scale-95 text-white font-black text-xs sm:text-sm shadow-xl shadow-forest-900/60 border-2 border-white/40 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
                      >
                        <div className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center bg-white/20 shrink-0">
                          <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                        </div>
                        <span className="truncate">Capture & Check Label</span>
                      </button>

                      {/* Right: Upload Shortcut */}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("upload");
                          stopCamera();
                        }}
                        className="flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 active:bg-white/20 text-white transition-all cursor-pointer text-center min-w-[68px]"
                      >
                        <Upload size={16} className="text-slate-300" />
                        <span className="text-[10px] font-bold text-slate-300">Upload</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Captured Frame Display */
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 p-2 space-y-3">
                  <div className="relative w-full h-[320px] sm:h-[400px] flex items-center justify-center overflow-hidden rounded-xl bg-slate-900">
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
                  <div className="p-2 sm:p-3 rounded-xl bg-slate-900 flex items-center justify-between border border-slate-800">
                    <span className="text-xs text-slate-300 font-mono">
                      Image captured · Analyzed against Rule 6
                    </span>
                    <button
                      type="button"
                      onClick={handleRetake}
                      className="btn-forest-outline text-xs py-1.5 px-3 rounded-lg text-white border-white/30 hover:bg-white/10 cursor-pointer flex items-center gap-1.5"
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
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files) {
                    processFiles(e.dataTransfer.files);
                  }
                }}
                className={clsx(
                  "border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all cursor-pointer",
                  isDragging
                    ? "border-forest-600 bg-forest-100/70 ring-4 ring-forest-500/20 scale-[1.01]"
                    : "border-forest-300 bg-forest-50/40 hover:bg-forest-50/70"
                )}
              >
                <input
                  type="file"
                  id="file-scan-upload"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <label
                  htmlFor="file-scan-upload"
                  className="cursor-pointer flex flex-col items-center justify-center gap-2"
                >
                  <div
                    className={clsx(
                      "h-12 w-12 rounded-full flex items-center justify-center shadow-xs transition-transform",
                      isDragging ? "bg-forest-750 text-white scale-110" : "bg-forest-100 text-forest-800"
                    )}
                  >
                    <Upload size={24} className={clsx(isDragging && "animate-bounce")} />
                  </div>
                  <span className="text-sm font-bold text-forest-900">
                    {uploadedFileName ? `Selected: ${uploadedFileName}` : "Click or Drag & Drop packaging photos here"}
                  </span>
                  <span className="text-xs text-slate-500 max-w-sm">
                    Upload 1 to 4 images (Front PDP, Back Panel, Side Panels) for automated 360° AI statutory audit
                  </span>
                </label>
              </div>

              {/* Uploaded Thumbnail Preview */}
              {uploadedPreview && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-3 min-w-0">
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
                  <button
                    type="button"
                    onClick={handleResetUpload}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors ml-2 cursor-pointer"
                    title="Remove and choose different image"
                  >
                    <X size={16} />
                  </button>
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

          {/* TAB 4: E-COMMERCE LISTING AUDIT URL */}
          {activeTab === "ecommerce" && (
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50 via-white to-forest-50/20 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-forest-700 bg-forest-50 border border-forest-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5 mb-1.5">
                    <Globe size={12} /> E-Commerce Metrology Rules, 2020 & Rule 10
                  </span>
                  <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Audit E-Commerce Product Listing URL
                  </h4>
                  <p className="text-xs text-slate-500">
                    Enter product listing URL from Amazon India, Flipkart, Blinkit, Zepto, BigBasket, or JioMart to audit mandatory declarations.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5">
                <div className="relative flex-1 w-full">
                  <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="url"
                    value={ecommerceUrl}
                    onChange={(e) => setEcommerceUrl(e.target.value)}
                    placeholder="https://www.amazon.in/dp/... or https://www.flipkart.com/..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-500/20 text-xs font-medium text-slate-800 transition-all outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAuditEcommerce}
                  disabled={isScanning || !ecommerceUrl.trim()}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold btn-forest text-white flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {isScanning ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Auditing Listing…</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} />
                      <span>Audit Listing</span>
                    </>
                  )}
                </button>
              </div>

              {/* Sample E-Commerce Test Links */}
              <div className="pt-1 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="text-slate-400 font-semibold">Test Sample URLs:</span>
                {[
                  { name: "Amazon Tea Pouch", url: "https://www.amazon.in/dp/B08XYZ1234-organic-green-tea" },
                  { name: "Flipkart Cashews 500g", url: "https://www.flipkart.com/royal-cashews-500g/p/itm123456" },
                  { name: "Blinkit Cooking Oil", url: "https://blinkit.com/prn/fortune-sunflower-oil-1l/prid/12345" },
                ].map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => setEcommerceUrl(s.url)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-forest-50 hover:text-forest-800 text-slate-600 font-mono text-[10px] border border-slate-200 transition-colors cursor-pointer"
                  >
                    {s.name}
                  </button>
                ))}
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
              <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-3.5 px-6 text-center animate-fade-in">
                <div className="relative">
                  <div className="h-12 w-12 border-4 border-forest-600 border-t-transparent rounded-full animate-spin" />
                  <Sparkles size={16} className="absolute inset-0 m-auto text-forest-750 animate-pulse" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <p className="text-xs font-black text-slate-900 tracking-tight uppercase">
                    NirikshanAI Multimodal Legal Metrology Engine
                  </p>
                  <p className="text-xs font-bold text-forest-800 min-h-[22px] transition-all">
                    {SCAN_STAGES[scanStage]}
                  </p>
                </div>
                {/* Visual Step Progress Dots */}
                <div className="flex items-center gap-1.5 pt-1">
                  {SCAN_STAGES.map((_, idx) => (
                    <span
                      key={idx}
                      className={clsx(
                        "h-1.5 rounded-full transition-all duration-300",
                        scanStage === idx ? "w-6 bg-forest-700" : "w-1.5 bg-slate-200"
                      )}
                    />
                  ))}
                </div>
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

                    {/* AR Bounding Box Viewfinder (Interactive Detection Overlay) */}
                    {(uploadedPreview || capturedImage) && (
                      <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 flex flex-col items-center justify-center shadow-md">
                        {/* Shrink-wrapped container that matches the exact dimensions of the image */}
                        <div className="relative w-full flex items-center justify-center bg-slate-900/95 py-3 px-2 overflow-hidden min-h-[220px]">
                          {/* Inner wrapper matching exact rendered image width & height */}
                          <div className="relative inline-block max-w-full">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={uploadedPreview || capturedImage || ""}
                              alt="Audited packaging label"
                              className="max-h-72 w-auto max-w-full object-contain select-none block rounded-xl shadow-xl border border-white/10"
                            />

                            {/* Bounding Box Overlays placed exactly on top of the image */}
                            {showBoundingBoxes && liveResult.fields && (
                              <div className="absolute inset-0 pointer-events-none">
                                {liveResult.fields.map((f, idx) => {
                                  // Use real 2D box if present, or contextual layout fallback
                                  let box = f.box_2d;
                                  if (!box || box.length !== 4) {
                                    const l = f.label.toLowerCase();
                                    if (l.includes("quantity")) box = [280, 250, 320, 500];
                                    else if (l.includes("mrp") || l.includes("price")) box = [325, 250, 365, 620];
                                    else if (l.includes("unit sale") || l.includes("usp")) box = [370, 250, 405, 520];
                                    else if (l.includes("mfg") || l.includes("date")) box = [410, 250, 445, 520];
                                    else if (l.includes("mfd") || l.includes("address") || l.includes("packer") || l.includes("manufacturer")) box = [455, 250, 560, 750];
                                    else if (l.includes("consumer") || l.includes("care") || l.includes("customer")) box = [575, 250, 630, 750];
                                    else box = [250 + (idx * 55), 250, 300 + (idx * 55), 650];
                                  }

                                  const [ymin, xmin, ymax, xmax] = box;
                                  const top = `${ymin / 10}%`;
                                  const left = `${xmin / 10}%`;
                                  const width = `${Math.max(5, (xmax - xmin) / 10)}%`;
                                  const height = `${Math.max(3.5, (ymax - ymin) / 10)}%`;
                                  const isHovered = hoveredFieldIndex === idx;

                                  return (
                                    <div
                                      key={idx}
                                      style={{ top, left, width, height }}
                                      className={clsx(
                                        "absolute rounded-md border-2 transition-all pointer-events-auto cursor-pointer",
                                        f.valid
                                          ? isHovered
                                            ? "border-emerald-300 bg-emerald-400/40 ring-4 ring-emerald-400/60 z-30 shadow-lg shadow-emerald-900/60 scale-[1.02]"
                                            : "border-emerald-400/85 bg-emerald-500/15 hover:bg-emerald-500/30 hover:border-emerald-200 z-10"
                                          : isHovered
                                            ? "border-rose-300 bg-rose-400/40 ring-4 ring-rose-400/60 z-30 shadow-lg shadow-rose-900/60 scale-[1.02]"
                                            : "border-rose-400/85 bg-rose-500/15 hover:bg-rose-500/30 hover:border-rose-200 z-10"
                                      )}
                                      onMouseEnter={() => setHoveredFieldIndex(idx)}
                                      onMouseLeave={() => setHoveredFieldIndex(null)}
                                      onClick={() => {
                                        setHoveredFieldIndex(idx);
                                        const el = document.getElementById(`decl-card-${idx}`);
                                        if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
                                      }}
                                    >
                                      {/* Non-clipping Label Tag */}
                                      <div
                                        className={clsx(
                                          "absolute left-0 z-40 transition-all pointer-events-none",
                                          ymin > 70 ? "-top-5" : "top-0.5"
                                        )}
                                      >
                                        <span
                                          className={clsx(
                                            "text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded shadow-md whitespace-nowrap transition-all block",
                                            f.valid ? "bg-emerald-700 text-white" : "bg-rose-700 text-white",
                                            isHovered ? "ring-2 ring-white scale-110 shadow-lg" : "opacity-90"
                                          )}
                                        >
                                          {f.label}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* Section 65B GPS Watermark Badge */}
                          <div className="absolute bottom-2 left-2 z-30 px-2.5 py-1 rounded-lg text-[10px] font-mono bg-slate-950/85 text-emerald-400 backdrop-blur-md border border-emerald-500/30 flex items-center gap-1.5 shadow-md">
                            <MapPin size={11} className="text-rose-400 shrink-0" />
                            <span>
                              {gpsCoords
                                ? `GPS: ${gpsCoords.lat.toFixed(4)}°N, ${gpsCoords.lng.toFixed(4)}°E`
                                : "GPS: 28.6139°N, 77.2090°E"} · {evidenceTimestamp || "IST Field Record"}
                            </span>
                          </div>

                          {/* Toggle Detection Layer Button in top right */}
                          <button
                            type="button"
                            onClick={() => setShowBoundingBoxes(!showBoundingBoxes)}
                            className="absolute top-3 right-3 z-30 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-slate-900/90 hover:bg-slate-800 text-white backdrop-blur-md border border-slate-700 flex items-center gap-1.5 shadow-lg cursor-pointer transition-all active:scale-95"
                            title={showBoundingBoxes ? "Hide all detection boxes" : "Show all detection boxes"}
                          >
                            <Layers size={13} className={showBoundingBoxes ? "text-emerald-400" : "text-slate-400"} />
                            <span>{showBoundingBoxes ? "Hide Detection Boxes" : "Show Detection Boxes"}</span>
                          </button>
                        </div>

                        <div className="w-full bg-slate-900 px-4 py-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800">
                          <span className="flex items-center gap-1.5">
                            <Sparkles size={13} className="text-forest-400" />
                            {showBoundingBoxes
                              ? "Hover over any bounding box or declaration card to cross-inspect"
                              : "Detection layer hidden. Click 'Show Detection Boxes' to reveal AI overlays."}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500">
                            {showBoundingBoxes ? "Detection Boxes: Active" : "Detection Boxes: Hidden"}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Rule 6(1)(e) Unit Sale Price (USP) Mathematical Cross-Check Card */}
                    {liveResult.usp_math_audit && liveResult.usp_math_audit.audited && (
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-white via-slate-50 to-forest-50/30 border border-slate-200/90 shadow-sm space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className={clsx(
                              "w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shadow-xs",
                              liveResult.usp_math_audit.is_mathematically_accurate
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                : "bg-rose-100 text-rose-800 border border-rose-300"
                            )}>
                              {liveResult.usp_math_audit.is_mathematically_accurate ? "✓" : "!"}
                            </div>
                            <div>
                              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                                Rule 6(1)(e) Math Cross-Verification
                              </span>
                              <h5 className="text-xs font-black text-slate-900">
                                Unit Sale Price (USP) Mathematical Audit
                              </h5>
                            </div>
                          </div>

                          <span className={clsx(
                            "px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border",
                            liveResult.usp_math_audit.is_mathematically_accurate
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-rose-50 text-rose-800 border-rose-200 animate-pulse"
                          )}>
                            {liveResult.usp_math_audit.is_mathematically_accurate ? "Math Verified" : "Price Math Fraud / Discrepancy"}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
                          <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                            <span className="text-[10px] text-slate-400 font-semibold block">Declared MRP</span>
                            <span className="font-mono font-black text-slate-900">{liveResult.usp_math_audit.mrp || "—"}</span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                            <span className="text-[10px] text-slate-400 font-semibold block">Net Quantity</span>
                            <span className="font-mono font-black text-slate-900">{liveResult.usp_math_audit.net_quantity || "—"}</span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 shadow-2xs">
                            <span className="text-[10px] text-emerald-800 font-semibold block">Expected USP (MRP÷Qty)</span>
                            <span className="font-mono font-black text-emerald-900">{liveResult.usp_math_audit.expected_usp || "—"}</span>
                          </div>
                          <div className={clsx(
                            "p-2.5 rounded-xl border shadow-2xs",
                            liveResult.usp_math_audit.is_mathematically_accurate
                              ? "bg-white border-slate-200/80"
                              : "bg-rose-50 border-rose-200"
                          )}>
                            <span className="text-[10px] text-slate-400 font-semibold block">Declared USP</span>
                            <span className={clsx("font-mono font-black", liveResult.usp_math_audit.is_mathematically_accurate ? "text-slate-900" : "text-rose-700")}>
                              {liveResult.usp_math_audit.declared_usp || "NOT DECLARED"}
                            </span>
                          </div>
                        </div>

                        {liveResult.usp_math_audit.discrepancy_note && (
                          <p className={clsx(
                            "text-[11px] font-medium p-2 rounded-lg leading-relaxed",
                            liveResult.usp_math_audit.is_mathematically_accurate
                              ? "text-emerald-900 bg-emerald-50/50"
                              : "text-rose-900 bg-rose-50/80 border border-rose-100"
                          )}>
                            {liveResult.usp_math_audit.discrepancy_note}
                          </p>
                        )}
                      </div>
                    )}

                    {liveResult.fields && liveResult.fields.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                          Extracted Mandatory Declarations (Rule 6 Analysis):
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {liveResult.fields.map((f, idx) => (
                            <div
                              key={idx}
                              id={`decl-card-${idx}`}
                              onMouseEnter={() => setHoveredFieldIndex(idx)}
                              onMouseLeave={() => setHoveredFieldIndex(null)}
                              className={clsx(
                                "p-3 rounded-xl border transition-all flex items-start justify-between gap-2 shadow-sm cursor-pointer",
                                hoveredFieldIndex === idx
                                  ? "ring-2 ring-forest-500 border-forest-500 bg-forest-50/70 scale-[1.01]"
                                  : "bg-white border-slate-200/80 hover:border-forest-300"
                              )}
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

                    {/* Official Enforcement Actions: Save to Database, Dispatch Notice, & Export PDF */}
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-forest-50/90 via-white to-slate-50 border border-forest-200/80 shadow-sm space-y-3 mt-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h5 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                            <ShieldCheck size={16} className="text-forest-700" />
                            Official Legal Metrology Actions
                          </h5>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Save this audit record to the central database, dispatch digital notice to manufacturer, or download Section 65B certified PDF.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={handleSaveToDatabase}
                            disabled={isSaving || !!savedRecord}
                            className={clsx(
                              "px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer",
                              savedRecord
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-300 pointer-events-none"
                                : "bg-white text-forest-900 border border-forest-300 hover:bg-forest-100/60 hover:border-forest-500 active:scale-95"
                            )}
                          >
                            {savedRecord ? <Check size={14} className="text-emerald-700" /> : <Database size={14} className="text-forest-700" />}
                            <span>{isSaving ? "Saving Record…" : savedRecord ? "Saved in Database" : "Save in Database"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const careField = liveResult?.fields?.find(
                                (f) =>
                                  f.label.toLowerCase().includes("consumer") ||
                                  f.label.toLowerCase().includes("care") ||
                                  f.label.toLowerCase().includes("contact")
                              );
                              const emailMatch = careField?.value?.match(/[\w.-]+@[\w.-]+\.\w+/);
                              setRecipientEmail(emailMatch ? emailMatch[0] : "care@manufacturer.com");
                              setDispatchModalOpen(true);
                            }}
                            className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95 whitespace-nowrap"
                          >
                            <Send size={14} className="text-forest-700" />
                            <span>Dispatch Notice</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleExportPdf}
                            disabled={isSaving}
                            className="btn-forest px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md hover:scale-[1.02] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                          >
                            <FileDown size={15} />
                            <span>Export PDF Report</span>
                          </button>
                        </div>
                      </div>

                      {/* Success Card when Saved */}
                      {savedRecord && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                            <span>
                              Saved to database as Inspection <strong>{savedRecord.inspection_number}</strong> ({savedRecord.outcome.toUpperCase()}).
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Link
                              href={`/inspections/${savedRecord.inspection_id}`}
                              onClick={onClose}
                              className="text-forest-850 font-bold hover:underline inline-flex items-center gap-1 text-[11px]"
                            >
                              <span>Open Dossier</span>
                              <ExternalLink size={12} />
                            </Link>
                            <a
                              href={savedRecord.pdf_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-forest-850 font-bold hover:underline inline-flex items-center gap-1 text-[11px]"
                            >
                              <span>Download PDF</span>
                              <FileDown size={12} />
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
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

                  {/* Official Enforcement Actions: Save to Database & Export PDF */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-forest-50/90 via-white to-slate-50 border border-forest-200/80 shadow-sm space-y-3 mt-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h5 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                          <ShieldCheck size={16} className="text-forest-700" />
                          Official Legal Metrology Actions
                        </h5>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Save this audit record to the central database or generate the Section 65B certified PDF dossier.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={handleSaveToDatabase}
                          disabled={isSaving || !!savedRecord}
                          className={clsx(
                            "px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer",
                            savedRecord
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-300 pointer-events-none"
                              : "bg-white text-forest-900 border border-forest-300 hover:bg-forest-100/60 hover:border-forest-500 active:scale-95"
                          )}
                        >
                          {savedRecord ? <Check size={14} className="text-emerald-700" /> : <Database size={14} className="text-forest-700" />}
                          <span>{isSaving ? "Saving Record…" : savedRecord ? "Saved in Database" : "Save in Database"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleExportPdf}
                          disabled={isSaving}
                          className="btn-forest px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md hover:scale-[1.02] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                        >
                          <FileDown size={15} />
                          <span>Export PDF Report</span>
                        </button>
                      </div>
                    </div>

                    {/* Success Card when Saved */}
                    {savedRecord && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                          <span>
                            Saved to database as Inspection <strong>{savedRecord.inspection_number}</strong> ({savedRecord.outcome.toUpperCase()}).
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/inspections/${savedRecord.inspection_id}`}
                            onClick={onClose}
                            className="text-forest-850 font-bold hover:underline inline-flex items-center gap-1 text-[11px]"
                          >
                            <span>Open Dossier</span>
                            <ExternalLink size={12} />
                          </Link>
                          <a
                            href={savedRecord.pdf_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-forest-850 font-bold hover:underline inline-flex items-center gap-1 text-[11px]"
                          >
                            <span>Download PDF</span>
                            <FileDown size={12} />
                          </a>
                        </div>
                      </div>
                    )}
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

      {/* DISPATCH LEGAL NOTICE MODAL DIALOG */}
      {dispatchModalOpen && (
        <div className="fixed inset-0 z-[1050] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center">
                  <Send size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">
                    Dispatch Notice to Manufacturer
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Legal Metrology Section 39 Electronic Transmission
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDispatchModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Manufacturer / Packer Email (Rule 6(1)(f)):
                </label>
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:border-forest-600 focus:ring-1 focus:ring-forest-500 outline-none"
                  placeholder="care@manufacturer.com"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Consumer Grievance Phone / SMS (Optional):
                </label>
                <input
                  type="tel"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:border-forest-600 focus:ring-1 focus:ring-forest-500 outline-none"
                  placeholder="+91-1800-200-1122"
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <span className="font-bold text-slate-800 block">Section 65B Electronic Certificate:</span>
                <p>
                  An authentic Section 39 Compliance Notice with digital evidence hash, GPS coordinates, and timestamp will be officially transmitted.
                </p>
              </div>

              {dispatchSuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-[11px] font-bold flex items-center gap-2 animate-fade-in">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>{dispatchSuccess}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDispatchModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDispatchNotice}
                disabled={isDispatching || !recipientEmail.trim()}
                className="btn-forest px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isDispatching ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Transmitting…</span>
                  </>
                ) : (
                  <>
                    <Send size={13} />
                    <span>Transmit Notice Now</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
