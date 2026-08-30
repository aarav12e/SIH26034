import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 25000, // 25s timeout to gracefully absorb Render cold starts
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

// ---- API Calls ----

export async function login(email: string, password: string) {
  const { data } = await api.post("/auth/login", { email, password });
  return data as { access_token: string; user: UserOut };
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

export async function quickScanCommodity(fileOrBlob: File | Blob, filename = "capture.jpg"): Promise<QuickScanResult> {
  const formData = new FormData();
  formData.append("file", fileOrBlob, filename);

  const { data } = await api.post<QuickScanResult>("/inspections/quick-scan", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return data;
}

export interface SaveScanPayload {
  commodity_name?: string;
  status: string;
  summary?: string;
  location_note?: string;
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
