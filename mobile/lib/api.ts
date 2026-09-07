import axios from "axios";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

// Configurable API URL: checks EXPO_PUBLIC_API_URL, fallback to local LAN or cloud backend
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  "http://10.64.94.251:8000";


export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30s timeout for mobile camera image uploads & AI analysis
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("lm_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// --- High-Speed Mobile Memory Cache Engine ---
const memoryCache = new Map<string, { data: any; expiry: number }>();

function getCached<T>(key: string): T | null {
  const item = memoryCache.get(key);
  if (!item) return null;
  if (Date.now() > item.expiry) {
    memoryCache.delete(key);
    return null;
  }
  return item.data as T;
}

function setCached(key: string, data: any, ttlMs: number = 30000) {
  memoryCache.set(key, { data, expiry: Date.now() + ttlMs });
}

export function clearMobileCache(prefix?: string) {
  if (!prefix) {
    memoryCache.clear();
    return;
  }
  for (const k of memoryCache.keys()) {
    if (k.startsWith(prefix)) memoryCache.delete(k);
  }
}

// ─── Interfaces ────────────────────────────────────────────────────────────

export interface UserOut {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active?: boolean;
}

export interface ProductOut {
  id: string;
  name: string;
  barcode?: string | null;
  manufacturer_declared?: string | null;
  category?: string | null;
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
  product?: { name: string; barcode?: string | null } | null;
}

export interface DeclarationOut {
  id: string;
  field_key: string;
  field_label: string;
  normalized_value?: string | null;
  unit?: string | null;
  confidence: number;
  review_status: string;
}

export interface ViolationOut {
  id: string;
  result: string;
  explanation: string;
  reviewed: boolean;
  rule?: { code?: string; title?: string; section_reference?: string } | null;
}

export interface ViolationListOut {
  id: string;
  result: string;
  explanation: string;
  reviewed: boolean;
  rule_id: string;
}

export interface InspectionDetailOut extends InspectionOut {
  images: { id: string; file_path: string; surface_label?: string | null }[];
  declarations: DeclarationOut[];
  violations: ViolationOut[];
}

export interface RuleOut {
  id: string;
  code: string;
  title: string;
  section_reference: string;
  description: string;
  applicability_condition?: string | null;
  field_key: string;
  test_logic: string;
  severity: string;
}

export interface RuleVersionOut {
  id: string;
  version_label: string;
  effective_from: string;
  is_published: boolean;
  source_document: string;
  rules: RuleOut[];
}

export interface DashboardStats {
  total_inspections: number;
  compliant: number;
  non_compliant: number;
  partially_compliant: number;
  inconclusive: number;
  pending_review: number;
}

export async function loginRequest(email: string, password: string) {
  clearMobileCache();
  const { data } = await api.post("/auth/login", { email, password });
  return data as { access_token: string; user: UserOut };
}

export async function registerRequest(payload: {
  email: string;
  password: string;
  full_name: string;
  role: string;
}) {
  clearMobileCache();
  const { data } = await api.post<UserOut>("/auth/register", payload);
  return data;
}

export async function getStoredUser(): Promise<UserOut | null> {
  const userJson = await SecureStore.getItemAsync("lm_user");
  if (!userJson) return null;
  try {
    return JSON.parse(userJson) as UserOut;
  } catch {
    return null;
  }
}

// ─── Inspections ───────────────────────────────────────────────────────────

export async function createInspection(payload: {
  product_name: string;
  barcode?: string;
  location_note?: string;
  notes?: string;
}) {
  clearMobileCache("inspections");
  const { data } = await api.post<InspectionOut>("/inspections", payload);
  return data;
}

export async function listInspections(
  search?: string,
  sourceTypeOrForceRefresh?: string | boolean,
  forceRefresh = false
) {
  let sourceType: string | undefined = undefined;
  let force = forceRefresh;
  if (typeof sourceTypeOrForceRefresh === "boolean") {
    force = sourceTypeOrForceRefresh;
  } else if (typeof sourceTypeOrForceRefresh === "string") {
    sourceType = sourceTypeOrForceRefresh;
  }

  const cacheKey = `inspections:list:${search || "all"}:${sourceType || "all"}`;
  if (!force) {
    const cached = getCached<InspectionOut[]>(cacheKey);
    if (cached) return cached;
  }

  const params: Record<string, string> = {};
  if (search) params.search = search;
  if (sourceType) params.source_type = sourceType;

  const { data } = await api.get<InspectionOut[]>("/inspections", { params });
  setCached(cacheKey, data, 30000);
  return data;
}

export async function getInspection(id: string, forceRefresh = false) {
  const cacheKey = `inspections:detail:${id}`;
  if (!forceRefresh) {
    const cached = getCached<InspectionDetailOut>(cacheKey);
    if (cached) return cached;
  }

  const { data } = await api.get<InspectionDetailOut>(`/inspections/${id}`);
  setCached(cacheKey, data, 15000);
  return data;
}

export async function uploadImage(inspectionId: string, uri: string, surfaceLabel = "front") {
  clearMobileCache(`inspections:detail:${inspectionId}`);
  const form = new FormData();
  form.append("surface_label", surfaceLabel);
  const cleanUri = Platform.OS === "android" ? uri : uri.replace("file://", "");
  // @ts-ignore - React Native FormData file shape
  form.append("file", { uri: cleanUri, name: "capture.jpg", type: "image/jpeg" });

  const token = await SecureStore.getItemAsync("lm_token");
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE_URL}/inspections/${inspectionId}/images`, {
    method: "POST",
    headers,
    body: form,
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || `Upload failed (${res.status})`);
  }
  return await res.json();
}

export async function analyzeInspection(inspectionId: string) {
  clearMobileCache(`inspections`);
  const { data } = await api.post<InspectionDetailOut>(`/inspections/${inspectionId}/analyze`);
  return data;
}

export async function editDeclaration(declarationId: string, normalizedValue: string) {
  clearMobileCache("inspections");
  const { data } = await api.patch<DeclarationOut>(`/inspections/declarations/${declarationId}`, {
    normalized_value: normalizedValue,
  });
  return data;
}

export async function recalculate(inspectionId: string) {
  clearMobileCache(`inspections:detail:${inspectionId}`);
  const { data } = await api.post<InspectionDetailOut>(`/inspections/${inspectionId}/recalculate`);
  return data;
}

export async function finalizeInspection(inspectionId: string) {
  clearMobileCache("inspections");
  const { data } = await api.post<InspectionOut>(`/inspections/${inspectionId}/finalize`);
  return data;
}

export function getReportPdfUrl(inspectionId: string) {
  return `${API_BASE_URL}/reports/${inspectionId}/pdf`;
}

export function getReportDocxUrl(inspectionId: string) {
  return `${API_BASE_URL}/reports/${inspectionId}/docx`;
}

// ─── Products ──────────────────────────────────────────────────────────────

export async function listProducts(search?: string, forceRefresh = false) {
  const cacheKey = `products:list:${search || "all"}`;
  if (!forceRefresh) {
    const cached = getCached<ProductOut[]>(cacheKey);
    if (cached) return cached;
  }

  const params = search ? { search } : {};
  const { data } = await api.get<ProductOut[]>("/products", { params });
  setCached(cacheKey, data, 60000); // 1 min cache
  return data;
}

export async function lookupProductByBarcode(barcode: string) {
  const cacheKey = `products:barcode:${barcode}`;
  const cached = getCached<ProductOut>(cacheKey);
  if (cached) return cached;

  try {
    const { data } = await api.get<ProductOut>(`/products/by-barcode/${barcode}`);
    setCached(cacheKey, data, 300000);
    return data;
  } catch {
    return null;
  }
}

// ─── Violations ────────────────────────────────────────────────────────────

export async function listViolations(result?: string, forceRefresh = false) {
  const cacheKey = `violations:list:${result || "all"}`;
  if (!forceRefresh) {
    const cached = getCached<ViolationListOut[]>(cacheKey);
    if (cached) return cached;
  }

  const params: Record<string, string> = {};
  if (result) params.result = result;
  const { data } = await api.get<ViolationListOut[]>("/violations", { params });
  setCached(cacheKey, data, 30000);
  return data;
}

// ─── Rules ─────────────────────────────────────────────────────────────────

export async function listRules(forceRefresh = false) {
  const cacheKey = "rules:latest";
  if (!forceRefresh) {
    const cached = getCached<RuleVersionOut>(cacheKey);
    if (cached) return cached;
  }

  const { data } = await api.get<RuleVersionOut>("/rules/latest");
  setCached(cacheKey, data, 300000); // 5 min cache — rules rarely change
  return data;
}

// ─── Dashboard Stats ───────────────────────────────────────────────────────

export async function getDashboardStats(forceRefresh = false) {
  const cacheKey = "dashboard:stats";
  if (!forceRefresh) {
    const cached = getCached<DashboardStats>(cacheKey);
    if (cached) return cached;
  }

  const { data } = await api.get<DashboardStats>("/dashboard/stats");
  setCached(cacheKey, data, 60000); // 1 min cache
  return data;
}

// ─── Scan & Check (AI Quick Scanner) ──────────────────────────────────────

export interface QuickScanField {
  label: string;
  value: string;
  rule: string;
  valid: boolean;
  explanation?: string;
  box_2d?: [number, number, number, number] | null;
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

export interface NutriScoreResult {
  grade: "A" | "B" | "C" | "D" | "E" | "N/A";
  score: number;
  category: "HEALTHY" | "GOOD" | "MODERATE" | "UNHEALTHY" | "NOT_FOOD";
  verdict: string;
  nutrition_per_100g?: {
    energy_kcal?: number | null;
    sugars_g?: number | null;
    saturated_fat_g?: number | null;
    sodium_mg?: number | null;
    fiber_g?: number | null;
    proteins_g?: number | null;
    fruits_veg_pct?: number | null;
  } | null;
  positives: string[];
  negatives: string[];
  recommendation: string;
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
  nutri_score?: NutriScoreResult;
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

export async function quickScanCommodity(
  imageUri: string | string[],
  filename = "scan.jpg"
): Promise<QuickScanResult> {
  const formData = new FormData();

  if (Array.isArray(imageUri)) {
    imageUri.forEach((uri, idx) => {
      const cleanUri = Platform.OS === "android" ? uri : uri.replace("file://", "");
      formData.append("files", {
        uri: cleanUri,
        name: `surface_${idx + 1}.jpg`,
        type: "image/jpeg",
      } as any);
    });
  } else {
    const cleanUri = Platform.OS === "android" ? imageUri : imageUri.replace("file://", "");
    formData.append("file", {
      uri: cleanUri,
      name: filename,
      type: "image/jpeg",
    } as any);
  }

  const token = await SecureStore.getItemAsync("lm_token");
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Use native fetch to preserve correct multipart boundary in React Native
  const res = await fetch(`${API_BASE_URL}/inspections/quick-scan`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!res.ok) {
    let errorMsg = `Server error (${res.status})`;
    try {
      const errJson = await res.json();
      if (errJson?.detail) errorMsg = errJson.detail;
    } catch {
      const text = await res.text();
      if (text) errorMsg = text;
    }
    throw new Error(errorMsg);
  }

  const data: QuickScanResult = await res.json();
  return data;
}

export async function saveQuickScan(payload: SaveScanPayload): Promise<SaveScanResult> {
  clearMobileCache("inspections");
  clearMobileCache("dashboard");
  const { data } = await api.post<SaveScanResult>("/inspections/save-scan", payload);
  return data;
}
