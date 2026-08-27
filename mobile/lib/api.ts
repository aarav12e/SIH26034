import axios from "axios";
import * as SecureStore from "expo-secure-store";

// Configurable API URL: checks EXPO_PUBLIC_API_URL, fallback to local LAN or cloud backend
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  "http://10.112.35.117:8000";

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

export interface UserOut {
  id: string;
  email: string;
  full_name: string;
  role: string;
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
  rule?: { code?: string; title?: string; section_reference?: string } | null;
}

export interface InspectionDetailOut extends InspectionOut {
  images: { id: string; file_path: string; surface_label?: string | null }[];
  declarations: DeclarationOut[];
  violations: ViolationOut[];
}

export async function loginRequest(email: string, password: string) {
  clearMobileCache();
  const { data } = await api.post("/auth/login", { email, password });
  return data as { access_token: string; user: UserOut };
}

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

export async function listInspections(search?: string, forceRefresh = false) {
  const cacheKey = `inspections:list:${search || "all"}`;
  if (!forceRefresh) {
    const cached = getCached<InspectionOut[]>(cacheKey);
    if (cached) return cached;
  }

  const params = search ? { search } : {};
  const { data } = await api.get<InspectionOut[]>("/inspections", { params });
  setCached(cacheKey, data, 30000); // 30s cache for 0ms tab switching
  return data;
}

export async function getInspection(id: string, forceRefresh = false) {
  const cacheKey = `inspections:detail:${id}`;
  if (!forceRefresh) {
    const cached = getCached<InspectionDetailOut>(cacheKey);
    if (cached) return cached;
  }

  const { data } = await api.get<InspectionDetailOut>(`/inspections/${id}`);
  setCached(cacheKey, data, 15000); // 15s cache
  return data;
}

export async function lookupProductByBarcode(barcode: string) {
  const cacheKey = `products:barcode:${barcode}`;
  const cached = getCached<ProductOut>(cacheKey);
  if (cached) return cached;

  try {
    const { data } = await api.get<ProductOut>(`/products/by-barcode/${barcode}`);
    setCached(cacheKey, data, 300000); // 5 mins cache
    return data;
  } catch {
    return null;
  }
}

export async function uploadImage(inspectionId: string, uri: string, surfaceLabel = "front") {
  clearMobileCache(`inspections:detail:${inspectionId}`);
  const form = new FormData();
  form.append("surface_label", surfaceLabel);
  // @ts-ignore - React Native FormData file shape
  form.append("file", { uri, name: "capture.jpg", type: "image/jpeg" });
  const { data } = await api.post(`/inspections/${inspectionId}/images`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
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
