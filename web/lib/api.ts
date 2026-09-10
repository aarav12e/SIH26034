import axios from "axios";

export function getApiBaseUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL;
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    // When developing on localhost, automatically route to local FastAPI backend on port 8000
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://localhost:8000";
    }
    // If running on mobile/tablet over local Wi-Fi (e.g. 192.168.x.x), route to that host on port 8000
    if (!envUrl || envUrl.includes("localhost") || envUrl.includes("127.0.0.1")) {
      return `${window.location.protocol}//${host}:8000`;
    }
  }
  return envUrl || "http://localhost:8000";
}

export const API_BASE_URL = getApiBaseUrl();

export const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 30000, // 30s timeout
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("lm_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (typeof window !== "undefined" && err?.response?.status === 401) {
      localStorage.removeItem("lm_token");
      localStorage.removeItem("lm_user");
      window.location.href = "/";
    }
    return Promise.reject(err);
  }
);

// ---- Types ----

export interface UserOut {
  id: string;
  email: string;
  full_name: string;
  role: "admin" | "inspector" | "consumer";
  is_active: boolean;
}

export interface ProductOut {
  id: string;
  name: string;
  barcode?: string | null;
  manufacturer_declared?: string | null;
  category?: string | null;
}

export interface DeclarationOut {
  id: string;
  field_key: string;
  field_label: string;
  raw_value?: string | null;
  normalized_value?: string | null;
  unit?: string | null;
  confidence: number;
  evidence_box?: { x: number; y: number; w: number; h: number } | null;
  review_status: string;
  image_id?: string | null;
}

export interface ViolationOut {
  id: string;
  rule_id: string;
  result: string;
  explanation: string;
  evidence_box?: { x: number; y: number; w: number; h: number } | null;
  reviewed: boolean;
}

export interface ImageOut {
  id: string;
  file_path: string;
  surface_label?: string | null;
  ocr_raw_text?: string | null;
}

export interface InspectionOut {
  id: string;
  inspection_number: string;
  status: string;
  outcome?: string | null;
  location_note?: string | null;
  notes?: string | null;
  geo_lat?: number | null;
  geo_lng?: number | null;
  geo_address?: string | null;
  source_type?: string | null;
  source_url?: string | null;
  notice_dispatched_at?: string | null;
  notice_recipient?: string | null;
  created_at: string;
  updated_at: string;
  finalized_at?: string | null;
  product?: ProductOut | null;
}

export interface InspectionDetailOut extends InspectionOut {
  images: ImageOut[];
  declarations: DeclarationOut[];
  violations: ViolationOut[];
}

export interface DashboardStats {
  total_inspections: number;
  compliant: number;
  non_compliant: number;
  partially_compliant: number;
  inconclusive: number;
  pending_review: number;
}

export async function login(email: string, password: string) {
  const { data } = await api.post("/auth/login", { email, password });
  return data as { access_token: string; user: UserOut };
}

export interface RegisterPayload {
  email: string;
  password: string;
  full_name: string;
  role: "admin" | "inspector" | "consumer";
}

export async function registerUser(payload: RegisterPayload) {
  const { data } = await api.post<UserOut>("/auth/register", payload);
  return data;
}

export async function fetchInspections(search?: string) {
  const params = search ? { search } : {};
  const { data } = await api.get<InspectionOut[]>("/inspections", { params });
  return data;
}

export async function fetchInspection(id: string) {
  const { data } = await api.get<InspectionDetailOut>(`/inspections/${id}`);
  return data;
}

export async function fetchDashboardStats() {
  const { data } = await api.get<DashboardStats>("/dashboard/stats");
  return data;
}

export async function fetchEnforcementActivity() {
  const { data } = await api.get("/dashboard/enforcement-activity");
  return data;
}

export async function fetchProducts(search?: string) {
  const params = search ? { search } : {};
  const { data } = await api.get<ProductOut[]>("/products", { params });
  return data;
}

export async function fetchViolations(result?: string) {
  const params = result ? { result } : {};
  const { data } = await api.get<ViolationOut[]>("/violations", { params });
  return data;
}

export async function reviewViolation(id: string) {
  const { data } = await api.patch(`/violations/${id}/review`);
  return data;
}

export async function batchReviewViolations(payload: { result?: string; violation_ids?: string[] }): Promise<{ success: boolean; reviewed_count: number; message: string }> {
  const { data } = await api.post("/violations/batch-review", payload);
  return data;
}

export async function fetchRuleVersions() {
  const { data } = await api.get("/rules/versions");
  return data;
}

export function reportPdfUrl(inspectionId: string) {
  return `${API_BASE_URL}/reports/${inspectionId}/pdf`;
}

export function reportDocxUrl(inspectionId: string) {
  return `${API_BASE_URL}/reports/${inspectionId}/docx`;
}

export interface QuickScanField {
  label: string;
  value: string;
  rule: string;
  valid: boolean;
  explanation?: string;
  box_2d?: [number, number, number, number] | null; // [ymin, xmin, ymax, xmax] (0 to 1000 scale)
}

export interface UspMathAudit {
  audited: boolean;
  mrp?: string;
  net_quantity?: string;
  expected_usp?: string;
  declared_usp?: string;
  is_mathematically_accurate: boolean;
  discrepancy_note?: string;
  note?: string;
}

export interface QuickScanResult {
  is_packaged_commodity: boolean;
  detected_subject: string;
  status: "COMPLIANT" | "NON_COMPLIANT" | "INVALID_LABEL";
  summary: string;
  commodity_name?: string;
  fields: QuickScanField[];
  raw_text_excerpt?: string;
  usp_math_audit?: UspMathAudit;
}

export async function quickScanCommodity(
  fileOrBlob: File | Blob | Array<File | Blob>,
  filename = "capture.jpg"
): Promise<QuickScanResult> {
  const formData = new FormData();
  if (Array.isArray(fileOrBlob)) {
    fileOrBlob.forEach((item, idx) => {
      const name = item instanceof File ? item.name : `surface_${idx + 1}.jpg`;
      formData.append("files", item, name);
    });
  } else {
    formData.append("file", fileOrBlob, filename);
  }

  const { data } = await api.post<QuickScanResult>("/inspections/quick-scan", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return data;
}

export interface EcommerceAuditResult {
  is_ecommerce_listing: boolean;
  platform: string;
  url: string;
  product_title?: string;
  product_image?: string;
  status: "COMPLIANT" | "NON_COMPLIANT";
  summary: string;
  commodity_name?: string;
  fields: QuickScanField[];
  usp_math_audit?: UspMathAudit;
  e_commerce_violations?: string[];
}

export async function auditEcommerceUrl(url: string): Promise<EcommerceAuditResult> {
  const { data } = await api.post<EcommerceAuditResult>("/inspections/audit-url", { url });
  return data;
}

export interface SaveScanPayload {
  commodity_name?: string;
  status: string;
  summary?: string;
  location_note?: string;
  geo_lat?: number;
  geo_lng?: number;
  geo_address?: string;
  source_type?: string;
  source_url?: string;
  fields?: Array<{
    rule?: string;
    label: string;
    value: string;
    valid: boolean;
    explanation?: string;
  }>;
}

export interface SaveScanResult {
  success: boolean;
  inspection_id: string;
  inspection_number: string;
  outcome: string;
  product_name: string;
  pdf_url: string;
  docx_url: string;
  message: string;
}

export async function saveQuickScan(payload: SaveScanPayload): Promise<SaveScanResult> {
  const { data } = await api.post<SaveScanResult>("/inspections/save-scan", payload);
  return data;
}

export interface DispatchNoticePayload {
  recipient_email: string;
  recipient_phone?: string;
  subject?: string;
  custom_message?: string;
}

export interface DispatchNoticeResult {
  success: boolean;
  inspection_id: string;
  inspection_number: string;
  recipient_email: string;
  dispatched_at: string;
  transmission_mode: string;
  message: string;
}

export async function dispatchInspectionNotice(
  inspectionId: string,
  payload: DispatchNoticePayload
): Promise<DispatchNoticeResult> {
  const { data } = await api.post<DispatchNoticeResult>(
    `/inspections/${inspectionId}/dispatch-notice`,
    payload
  );
  return data;
}
