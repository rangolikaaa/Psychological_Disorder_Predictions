// frontend/src/lib/api.ts
// Centralized API client connecting Next.js frontend to PHP 8 REST API & Python ML Engine

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8080/api";

export interface PredictionPayload {
  narrative: string;
  age_group?: string;
  gender?: string;
  symptom_duration?: string;
}

export interface DifferentialDiagnosis {
  disorder: string;
  disorder_code: string;
  confidence: number;
  short_desc: string;
}

export interface CrisisInfo {
  is_crisis: boolean;
  detected_keywords: string[];
  warning: string | null;
  emergency_helpline: string;
}

export interface PredictionResponse {
  status: string;
  prediction_id?: number | null;
  primary_prediction: string;
  disorder_code: string;
  confidence: number;
  severity: "Mild" | "Moderate" | "High";
  top_differential: DifferentialDiagnosis[];
  explainable_keywords: string[];
  clinical_summary: string;
  recommended_interventions: string;
  crisis_detected: boolean;
  crisis_info: CrisisInfo;
  metadata?: {
    age_group: string;
    gender: string;
    symptom_duration: string;
    word_count: number;
    character_count: number;
    timestamp: string;
  };
}

export interface VerificationPayload {
  prediction_id?: number | null;
  narrative: string;
  disorder_label: string;
  disorder_code?: string;
  is_corrected: boolean;
  original_prediction?: string;
  confidence?: number;
  notes?: string;
  verified_by?: string;
}

export interface DisorderItem {
  id: number;
  code: string;
  name: string;
  short_desc: string;
  dsm_icd_ref: string;
  category_group: string;
  typical_symptoms: string;
  common_narrative_cues: string;
  recommended_interventions: string;
  icon_name: string;
  color_accent: string;
}

export interface SystemStats {
  total_assessments: number;
  total_verified: number;
  total_disorders: number;
  model_accuracy: number;
  macro_f1: number;
  total_training_samples: number;
  category_distribution: { predicted_disorder: string; count: number }[];
  severity_distribution: { severity: string; count: number }[];
  recent_activity: {
    id: number;
    narrative: string;
    predicted_disorder: string;
    confidence: number;
    severity: string;
    status: string;
    created_at: string;
  }[];
}

// 1. Submit narrative for prediction
export async function submitAssessment(payload: PredictionPayload): Promise<PredictionResponse> {
  const res = await fetch(`${API_BASE_URL}/predict.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Server returned unexpected response: ${text.slice(0, 120)}`);
  }

  if (!res.ok) {
    throw new Error(data.message || `Prediction request failed with status ${res.status}`);
  }

  return data as PredictionResponse;
}

// 2. Submit clinician verification / correction (Human-in-the-Loop)
export async function verifyPrediction(payload: VerificationPayload) {
  const res = await fetch(`${API_BASE_URL}/verify.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || `Verification failed with status ${res.status}`);
  }

  return res.json();
}

// 3. Fetch system stats
export async function getSystemStats(): Promise<SystemStats> {
  const res = await fetch(`${API_BASE_URL}/stats.php`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to load stats: ${res.status}`);
  }

  const data = await res.json();
  return data.stats;
}

// 4. Fetch disorders catalog
export async function getDisordersCatalog(): Promise<DisorderItem[]> {
  const res = await fetch(`${API_BASE_URL}/disorders.php`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to load disorder catalog: ${res.status}`);
  }

  const data = await res.json();
  return data.disorders;
}

// 5. Fetch logs and records
export async function getRecords(params: {
  type?: "predictions" | "verified";
  search?: string;
  disorder?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const query = new URLSearchParams();
  if (params.type) query.set("type", params.type);
  if (params.search) query.set("search", params.search);
  if (params.disorder) query.set("disorder", params.disorder);
  if (params.status) query.set("status", params.status);
  if (params.page) query.set("page", params.page.toString());
  if (params.limit) query.set("limit", params.limit.toString());

  const res = await fetch(`${API_BASE_URL}/records.php?${query.toString()}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to load records: ${res.status}`);
  }

  return res.json();
}

// 6. Trigger Live Retraining
export async function triggerModelRetrain() {
  const res = await fetch(`${API_BASE_URL}/retrain.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || `Retraining failed with status ${res.status}`);
  }

  return res.json();
}
