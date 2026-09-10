import axios from "axios";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";

// Hardcoded environment configuration for standalone APK builds & distribution
export const HARDCODED_API_URL = "https://nirikshan-ai-backend.onrender.com";
export const PRODUCTION_API_URL = HARDCODED_API_URL;

function resolveApiBaseUrl(): string {
  // 1. Check process.env (in local dev or when injected)
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && envUrl.trim().length > 0) {
    return envUrl.trim().replace(/\/+$/, "");
  }

  // 2. Check app.json extra config (embedded in APK binary)
  const extraUrl = Constants.expoConfig?.extra?.apiUrl;
  if (extraUrl && typeof extraUrl === "string" && extraUrl.trim().length > 0) {
    return extraUrl.trim().replace(/\/+$/, "");
  }

  // 3. Guaranteed hardcoded fallback for standalone APK builds
  return HARDCODED_API_URL;
}

export let API_BASE_URL = resolveApiBaseUrl();

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30s timeout for mobile camera image uploads & AI analysis
});

// Auto-sync custom stored server override
SecureStore.getItemAsync("lm_api_url").then((customUrl) => {
  if (customUrl && customUrl.startsWith("http")) {
    const cleanUrl = customUrl.trim().replace(/\/+$/, "");
    API_BASE_URL = cleanUrl;
    api.defaults.baseURL = cleanUrl;
  }
});

export async function setApiBaseUrl(newUrl: string) {
  let url = newUrl.trim().replace(/\/+$/, "");
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(url) || url.startsWith("localhost")) {
      url = `http://${url}`;
    } else {
      url = `https://${url}`;
    }
  }
  if (/^http:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(url) || url === "http://localhost") {
    url = `${url}:8000`;
  }
  API_BASE_URL = url;
  api.defaults.baseURL = url;
  await SecureStore.setItemAsync("lm_api_url", url);
  return url;
}


api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("lm_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Automatic seamless cloud fallback if local development IP is unreachable
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      (!error.response || error.code === "ERR_NETWORK" || error.message?.includes("Network Error")) &&
      originalRequest &&
      !originalRequest._retry &&
      API_BASE_URL !== PRODUCTION_API_URL
    ) {
      originalRequest._retry = true;
      originalRequest.baseURL = PRODUCTION_API_URL;
      return axios(originalRequest);
    }
    return Promise.reject(error);
  }
);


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
  const resText = await res.text();
  if (!res.ok) {
    let errMsg = `Upload failed (${res.status})`;
    try {
      const errJson = JSON.parse(resText);
      if (errJson?.detail) errMsg = typeof errJson.detail === "string" ? errJson.detail : JSON.stringify(errJson.detail);
    } catch {
      if (resText) errMsg = resText;
    }
    throw new Error(errMsg);
  }
  return JSON.parse(resText);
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

export const FALLBACK_RULE_VERSION: RuleVersionOut = {
  id: "pcr-2011-latest",
  version_label: "PCR 2011 (Amended 2024)",
  effective_from: "2011-11-01",
  is_published: true,
  source_document: "Legal Metrology (Packaged Commodities) Rules, 2011 Gazette",
  rules: [
    {
      id: "r-name-addr",
      code: "RULE-6-1-A",
      title: "Name & Address of Manufacturer / Packer",
      section_reference: "Rule 6(1)(a)",
      description: "Every package shall bear the name and complete physical address of the manufacturer, or where manufacturer is not packer, both entities including street, city, state, and 6-digit postal PIN code.",
      field_key: "manufacturer_name",
      test_logic: "presence_and_pin_format",
      severity: "critical",
    },
    {
      id: "r-net-qty",
      code: "RULE-6-1-B",
      title: "Net Quantity Declaration in Standard SI Units",
      section_reference: "Rule 6(1)(b)",
      description: "Net quantity in standard metric units of weight or measure (g, kg, ml, L). Non-metric notations like 'gms' or 'kilos' constitute a statutory breach under First Schedule.",
      field_key: "net_quantity",
      test_logic: "metric_units_compliance",
      severity: "critical",
    },
    {
      id: "r-mfg-date",
      code: "RULE-6-1-C",
      title: "Month and Year of Manufacture / Pre-packing",
      section_reference: "Rule 6(1)(c)",
      description: "Unambiguous statement of the month and year of manufacture, packaging, or pre-packing. For imported commodities, month and year of import must be declared.",
      field_key: "mfg_date",
      test_logic: "month_year_presence",
      severity: "high",
    },
    {
      id: "r-mrp",
      code: "RULE-6-1-D",
      title: "Maximum Retail Price (MRP) & Inclusive of All Taxes",
      section_reference: "Rule 6(1)(d)",
      description: "Retail sale price clearly printed with the Indian Rupee symbol (₹) and the mandatory qualifier 'Inclusive of all taxes'. Dual MRP or price alterations are strictly prohibited under Rule 18.",
      field_key: "mrp",
      test_logic: "rupee_symbol_inclusive_taxes",
      severity: "critical",
    },
    {
      id: "r-usp",
      code: "RULE-6-1-E",
      title: "Unit Sale Price (USP)",
      section_reference: "Rule 6(1)(e)",
      description: "Mandatory price per gram or milliliter for packages under 1kg/1L, and per kilogram or liter for packages containing over 1kg/1L to facilitate direct price comparison.",
      field_key: "unit_sale_price",
      test_logic: "unit_math_accuracy",
      severity: "medium",
    },
    {
      id: "r-consumer-care",
      code: "RULE-6-1-F",
      title: "Consumer Care & Grievance Redressal Contact",
      section_reference: "Rule 6(1)(f)",
      description: "Every package must prominently state the official name, complete address, active telephone number, and valid email address of the designated grievance redressal officer.",
      field_key: "consumer_care",
      test_logic: "email_phone_presence",
      severity: "high",
    },
    {
      id: "r-country-origin",
      code: "RULE-6-1-G",
      title: "Country of Origin for Imported Commodities",
      section_reference: "Rule 6(1)(g)",
      description: "Every imported pre-packaged commodity sold in India must unambiguously declare the country of origin.",
      field_key: "country_of_origin",
      test_logic: "country_name_validity",
      severity: "high",
    },
  ],
};

export async function listRules(forceRefresh = false): Promise<RuleVersionOut> {
  const cacheKey = "rules:latest";
  if (!forceRefresh) {
    const cached = getCached<RuleVersionOut>(cacheKey);
    if (cached && cached.rules && cached.rules.length > 0) return cached;
  }

  // 1. Try /rules/latest
  try {
    const { data } = await api.get<RuleVersionOut>("/rules/latest");
    if (data && data.rules && data.rules.length > 0) {
      setCached(cacheKey, data, 300000); // 5 min cache
      return data;
    }
  } catch {
    // Continue to fallback
  }

  // 2. Try /rules/versions
  try {
    const { data: versions } = await api.get<RuleVersionOut[]>("/rules/versions");
    if (Array.isArray(versions) && versions.length > 0 && versions[0].rules && versions[0].rules.length > 0) {
      setCached(cacheKey, versions[0], 300000);
      return versions[0];
    }
  } catch {
    // Continue to offline fallback
  }

  // 3. Fallback to statutory rules catalog
  setCached(cacheKey, FALLBACK_RULE_VERSION, 300000);
  return FALLBACK_RULE_VERSION;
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

  let res: Response;
  const isLocalTarget = API_BASE_URL !== PRODUCTION_API_URL && (API_BASE_URL.includes("10.") || API_BASE_URL.includes("192.168.") || API_BASE_URL.includes("localhost") || API_BASE_URL.includes("127.0.0.1"));

  // 1. Attempt primary API endpoint
  const primaryController = new AbortController();
  const primaryTimeoutMs = isLocalTarget ? 4000 : 60000; // Fast 4s timeout for local LAN test, 60s for direct cloud
  const primaryTimeoutId = setTimeout(() => primaryController.abort(), primaryTimeoutMs);

  try {
    res = await fetch(`${API_BASE_URL}/inspections/quick-scan`, {
      method: "POST",
      headers,
      body: formData,
      signal: primaryController.signal,
    });
  } catch (primaryErr: any) {
    clearTimeout(primaryTimeoutId);

    // 2. If local network failed and cloud fallback is available, attempt seamless cloud retry with a FRESH AbortController
    if (API_BASE_URL !== PRODUCTION_API_URL) {
      const fallbackController = new AbortController();
      const fallbackTimeoutId = setTimeout(() => fallbackController.abort(), 60000);
      try {
        console.log(`[API] Primary (${API_BASE_URL}) unreachable, seamlessly switching to live cloud (${PRODUCTION_API_URL})`);
        res = await fetch(`${PRODUCTION_API_URL}/inspections/quick-scan`, {
          method: "POST",
          headers,
          body: formData,
          signal: fallbackController.signal,
        });
      } catch (fallbackErr: any) {
        clearTimeout(fallbackTimeoutId);
        if (fallbackErr?.name === "AbortError") {
          throw new Error("Analysis timed out. Please retry in a few seconds.");
        }
        throw new Error(
          "Could not connect to NirikshanAI server. Please check your internet connection and try again."
        );
      } finally {
        clearTimeout(fallbackTimeoutId);
      }
    } else {
      if (primaryErr?.name === "AbortError") {
        throw new Error("Analysis timed out. Please retry in a few seconds.");
      }
      throw new Error(
        `Could not connect to NirikshanAI server (${API_BASE_URL}). Please verify your internet connection or try again.`
      );
    }
  } finally {
    clearTimeout(primaryTimeoutId);
  }

  const rawBody = await res.text();

  if (!res.ok) {
    let errorMsg = `Server error (${res.status})`;
    try {
      const errJson = JSON.parse(rawBody);
      if (errJson?.detail) {
        errorMsg = typeof errJson.detail === "string" ? errJson.detail : JSON.stringify(errJson.detail);
      }
    } catch {
      if (rawBody && rawBody.trim()) {
        errorMsg = rawBody.length > 200 ? `${rawBody.slice(0, 200)}...` : rawBody;
      }
    }
    throw new Error(errorMsg);
  }

  try {
    const data: QuickScanResult = JSON.parse(rawBody);
    return data;
  } catch (parseErr) {
    throw new Error(`Failed to parse scan response: ${rawBody.slice(0, 100)}`);
  }
}

export async function saveQuickScan(payload: SaveScanPayload): Promise<SaveScanResult> {
  clearMobileCache("inspections");
  clearMobileCache("dashboard");
  const { data } = await api.post<SaveScanResult>("/inspections/save-scan", payload);
  return data;
}
