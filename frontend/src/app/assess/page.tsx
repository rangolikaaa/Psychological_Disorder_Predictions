"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  Brain,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  PhoneCall,
  Save,
  Clock,
  User,
  ChevronDown,
  Layers,
  ArrowRight,
  Check,
} from "lucide-react";
import {
  submitAssessment,
  verifyPrediction,
  PredictionResponse,
  PredictionPayload,
  VerificationPayload,
} from "@/lib/api";

const SAMPLE_NARRATIVES: Record<
  string,
  { label: string; disorder: string; text: string; age: string; gender: string; duration: string }
> = {
  anxiety: {
    label: "Anxiety Sample (GAD)",
    disorder: "Generalized Anxiety Disorder (GAD)",
    age: "26-40",
    gender: "Female",
    duration: "6+ Months",
    text: "I cannot stop worrying about every single thing, even when everything is going well. There is this persistent pit of dread in the center of my stomach that never goes away. My neck, shoulders, and jaw are locked in permanent physical tension from clenching. I keep waiting for the other shoe to drop, constantly expecting terrible news to arrive. This chronic generalized worry has been going on for over six months and is draining my life.",
  },
  ocd: {
    label: "OCD Sample",
    disorder: "Obsessive-Compulsive Disorder (OCD)",
    age: "18-25",
    gender: "Male",
    duration: "6+ Months",
    text: "Distressing, horrific intrusive thoughts invade my brain and force me to perform compulsive rituals. I wash my hands until the skin is raw, cracked, and bleeding due to severe contamination obsessions. I cannot leave my home without checking the door locks, stove dials, and outlets exactly 15 times. I know my compulsive checking rituals are irrational, but the agonizing doubt forces me to repeat them. OCD obsessions and compulsions consume hours of my day.",
  },
  adhd: {
    label: "ADHD Sample",
    disorder: "Adult ADHD (Attention-Deficit / Hyperactivity)",
    age: "26-40",
    gender: "Male",
    duration: "6+ Months",
    text: "My brain feels like it has 50 browser tabs open at once, with loud music playing from one I cannot find. I struggle immensely with executive dysfunction, chronically procrastinating until crisis deadlines. I misplace my car keys, smartphone, wallet, and glasses several times every single day. I start five exciting new projects with intense enthusiasm and abandon every one of them half-finished. Living with unmanaged adult ADHD feels like driving a high-speed vehicle with broken steering.",
  },
  burnout: {
    label: "Burnout Sample",
    disorder: "Occupational / Academic Burnout & Adjustment",
    age: "26-40",
    gender: "Female",
    duration: "1 - 6 Months",
    text: "I am completely depleted, emotionally bankrupt, and burned out from chronic work overload. Sunday evenings fill me with visceral nausea, dread, and depression about facing another workweek. I have been working 65 to 75 hours every week for months with relentless pressure and no relief. I have become deeply cynical, irritable, and detached from my colleagues, assignments, and career. Tasks that used to take me fifteen minutes now feel exhausting and take hours to complete.",
  },
  bipolar: {
    label: "Bipolar Sample",
    disorder: "Bipolar Disorder (Manic & Depressive Episodes)",
    age: "18-25",
    gender: "Female",
    duration: "6+ Months",
    text: "My life oscillates between intense manic highs and crushing, paralyzing depressive crashes. Last week I was in a manic episode, sleeping only 2 hours and feeling like an unstoppable genius. During my hypomanic state, I started ten new business ventures and maxed out my credit cards. Then the high evaporates without warning, plunging me into a dark vegetative depression for months where I cannot get out of bed.",
  },
  ptsd: {
    label: "PTSD Sample",
    disorder: "Post-Traumatic Stress Disorder (PTSD)",
    age: "26-40",
    gender: "Male",
    duration: "6+ Months",
    text: "Ever since the traumatic accident, vivid flashbacks force me to relive the horror over and over. Sudden loud sounds or car horns make me flinch and drop to the ground in terror. I wake up drenched in sweat from recurring, graphic nightmares about the trauma. I live in a constant state of hypervigilance, constantly scanning rooms and exits for danger. Specific smells and screeching brakes trigger intense PTSD panic immediately.",
  },
  depression: {
    label: "Depression Sample",
    disorder: "Major Depressive Disorder (Depression)",
    age: "18-25",
    gender: "Prefer not to say",
    duration: "1 - 6 Months",
    text: "Everything feels completely empty, bleak, hollow, and utterly pointless lately. I have zero motivation or energy to get out of bed in the morning, drowning in sadness. Activities, hobbies, and music that used to bring me joy now feel completely meaningless. I feel profound emotional numbness, deep despair, and unshakeable feelings of worthlessness. Getting out of bed takes hours; the world has completely lost color and vitality.",
  },
};

const ALL_DISORDERS = [
  "Normal / Mentally Healthy (Baseline)",
  "Generalized Anxiety Disorder (GAD)",
  "Major Depressive Disorder (Depression)",
  "Bipolar Disorder (Manic & Depressive Episodes)",
  "Post-Traumatic Stress Disorder (PTSD)",
  "Obsessive-Compulsive Disorder (OCD)",
  "Panic Disorder",
  "Social Anxiety Disorder (Social Phobia)",
  "Adult ADHD (Attention-Deficit / Hyperactivity)",
  "Insomnia & Sleep-Wake Disorder",
  "Eating Disorders (Anorexia / Bulimia / Binge)",
  "Occupational / Academic Burnout & Adjustment",
  "Borderline / Emotional Dysregulation Traits",
];

function AssessContent() {
  const searchParams = useSearchParams();
  const sampleKey = searchParams.get("sample");

  // Form states
  const [selectedSampleKey, setSelectedSampleKey] = useState<string | null>(null);
  const [narrative, setNarrative] = useState("");
  const [ageGroup, setAgeGroup] = useState("18-25");
  const [gender, setGender] = useState("Prefer not to say");
  const [symptomDuration, setSymptomDuration] = useState("1 - 6 Months");

  // Loading & Error states
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Prediction result
  const [result, setResult] = useState<PredictionResponse | null>(null);

  // Human-in-the-Loop states
  const [showCorrectionDropdown, setShowCorrectionDropdown] = useState(false);
  const [correctedDisorder, setCorrectedDisorder] = useState(ALL_DISORDERS[0]);
  const [clinicianNotes, setClinicianNotes] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState<{
    success: boolean;
    message: string;
    label: string;
  } | null>(null);

  const loadSample = (key: string) => {
    const s = SAMPLE_NARRATIVES[key];
    if (s) {
      setSelectedSampleKey(key);
      setNarrative(s.text);
      setAgeGroup(s.age);
      setGender(s.gender);
      setSymptomDuration(s.duration);
      setErrorMsg(null);
      setResult(null);
      setVerificationFeedback(null);
      setShowCorrectionDropdown(false);
    }
  };

  const clearSample = () => {
    setSelectedSampleKey(null);
    setNarrative("");
    setResult(null);
    setErrorMsg(null);
    setVerificationFeedback(null);
  };

  useEffect(() => {
    if (sampleKey && SAMPLE_NARRATIVES[sampleKey]) {
      loadSample(sampleKey);
    }
  }, [sampleKey]);

  const handleAssessmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!narrative.trim() || narrative.trim().length < 15) {
      setErrorMsg("Please provide at least 15 characters of narrative text describing symptoms or lived experience.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setVerificationFeedback(null);
    setShowCorrectionDropdown(false);

    try {
      const payload: PredictionPayload = {
        narrative: narrative.trim(),
        age_group: ageGroup,
        gender: gender,
        symptom_duration: symptomDuration,
      };

      const res = await submitAssessment(payload);
      setResult(res);
      setCorrectedDisorder(res.primary_prediction);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An error occurred while connecting to the clinical assessment API.";
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyCorrect = async () => {
    if (!result) return;
    setVerifying(true);
    try {
      const payload: VerificationPayload = {
        prediction_id: result.prediction_id,
        narrative: narrative.trim(),
        disorder_label: result.primary_prediction,
        disorder_code: result.disorder_code,
        is_corrected: false,
        original_prediction: result.primary_prediction,
        confidence: result.confidence,
        notes: clinicianNotes || "Confirmed accurate by clinical reviewer.",
        verified_by: "Clinical Evaluator",
      };

      await verifyPrediction(payload);
      setVerificationFeedback({
        success: true,
        message: "Record verified as accurate and saved to MySQL active-learning training repository!",
        label: result.primary_prediction,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      alert("Verification failed: " + msg);
    } finally {
      setVerifying(false);
    }
  };

  const handleVerifyCorrection = async () => {
    if (!result) return;
    setVerifying(true);
    try {
      const payload: VerificationPayload = {
        prediction_id: result.prediction_id,
        narrative: narrative.trim(),
        disorder_label: correctedDisorder,
        is_corrected: true,
        original_prediction: result.primary_prediction,
        confidence: result.confidence,
        notes: clinicianNotes || `Reassigned from ${result.primary_prediction} to ${correctedDisorder}.`,
        verified_by: "Clinical Reviewer",
      };

      await verifyPrediction(payload);
      setVerificationFeedback({
        success: true,
        message: `Prediction corrected to "${correctedDisorder}" and persisted to MySQL training set.`,
        label: correctedDisorder,
      });
      setShowCorrectionDropdown(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      alert("Correction submission failed: " + msg);
    } finally {
      setVerifying(false);
    }
  };

  const wordCount = narrative.trim() ? narrative.trim().split(/\s+/).length : 0;
  const charCount = narrative.length;

  return (
    <div className="space-y-10">
      {/* Quick-Fill Sample Bar using btn-calm */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[var(--border-subtle)] shadow-xs space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[var(--brand-primary)]" />
            Quick-Fill Clinical Samples (Instant Evaluator Testing):
          </span>
          {selectedSampleKey ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand-primary-active)] bg-[var(--bg-tint)] px-2.5 py-0.5 rounded-full">
                Selected: {SAMPLE_NARRATIVES[selectedSampleKey]?.label}
              </span>
              <button
                type="button"
                onClick={clearSample}
                className="text-xs text-[var(--crisis-urgent)] hover:underline font-semibold"
              >
                Clear
              </button>
            </div>
          ) : (
            <span className="text-[var(--text-muted)] font-normal">Click to populate</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {Object.entries(SAMPLE_NARRATIVES).map(([key, item]) => {
            const isSelected = selectedSampleKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => loadSample(key)}
                className={`btn !py-1.5 !px-3.5 !text-xs !font-medium transition-all ${
                  isSelected
                    ? "!bg-[var(--brand-primary)] !text-white !border-[var(--brand-primary)] shadow-sm ring-2 ring-[var(--accent-secondary)]/50 font-semibold"
                    : "btn-calm hover:!bg-[var(--bg-surface)] text-[var(--text-primary)]"
                }`}
              >
                {isSelected && <Check className="w-3.5 h-3.5 text-white mr-1 shrink-0" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Assessment Form */}
      <div className="bg-white rounded-2xl border border-[var(--border-subtle)] shadow-xs p-6 sm:p-8 space-y-6">
        <form onSubmit={handleAssessmentSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                Age Group
              </label>
              <select
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)] transition-all font-medium"
              >
                <option value="<18">&lt; 18 (Adolescent)</option>
                <option value="18-25">18 - 25 (Young Adult)</option>
                <option value="26-40">26 - 40 (Adult)</option>
                <option value="41-60">41 - 60 (Middle Adult)</option>
                <option value="60+">60+ (Older Adult)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                Gender Identification
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)] transition-all font-medium"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                Symptom Duration
              </label>
              <select
                value={symptomDuration}
                onChange={(e) => setSymptomDuration(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)] transition-all font-medium"
              >
                <option value="< 2 Weeks">&lt; 2 Weeks (Acute onset)</option>
                <option value="2 Weeks - 1 Month">2 Weeks - 1 Month</option>
                <option value="1 - 6 Months">1 - 6 Months (Sub-acute)</option>
                <option value="6+ Months">6+ Months (Chronic / Persistent)</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-[var(--brand-primary)]" />
                Patient Narrative (First-Person Free Text)
              </label>
              <div className="text-xs text-[var(--text-muted)] font-mono">
                <span>{wordCount} words</span>
                <span className="mx-1.5">•</span>
                <span>{charCount} characters</span>
              </div>
            </div>

            <textarea
              rows={6}
              value={narrative}
              onChange={(e) => {
                setNarrative(e.target.value);
                if (selectedSampleKey && e.target.value !== SAMPLE_NARRATIVES[selectedSampleKey]?.text) {
                  setSelectedSampleKey(null);
                }
              }}
              placeholder="Describe your mental emotional state, daily thoughts, physical tensions, sleep patterns, social interactions, or work challenges in your own words..."
              className="w-full p-4 rounded-xl border border-[var(--border-subtle)] focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--accent-secondary)]/30 text-[var(--text-primary)] text-sm leading-relaxed placeholder:text-[var(--text-muted)]/70 focus:outline-none transition-all"
            />
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-[#FBF0EC] border border-[var(--crisis-urgent)] text-[#8A331D] text-xs sm:text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[var(--crisis-urgent)] shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <span className="text-xs text-[var(--text-muted)]">
              Zero sensitive personal identifiers logged. Confidential research protocol.
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary !w-full sm:!w-auto"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Processing Clinical Inference...</span>
                </>
              ) : (
                <>
                  <Activity className="w-4 h-4" />
                  <span>Analyze Patient Narrative</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Prediction Results Dashboard */}
      {result && (
        <div className="space-y-8 animate-in fade-in-50 slide-in-from-bottom-4 duration-300">
          {/* Calm Terracotta Crisis Alert Banner */}
          {result.crisis_detected && (
            <div className="p-6 rounded-2xl bg-[#3E231C] text-white border-2 border-[var(--crisis-urgent)] shadow-md space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--crisis-urgent)] flex items-center justify-center text-white shrink-0">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#F4C9BE]">
                    Urgent Clinical Crisis Flag Triggered
                  </h3>
                  <p className="text-xs sm:text-sm text-[#E2B3A7]">
                    {result.crisis_info.warning || "Expressions indicating acute emotional distress or self-harm ideation detected."}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#5C372E] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="font-medium text-[#F4C9BE]">
                  Immediate 24/7 National Emergency Helplines (Confidential & Free):
                </span>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="tel:14416"
                    className="btn btn-crisis !py-1.5 !px-3.5 !text-xs"
                  >
                    <PhoneCall className="w-4 h-4" />
                    Tele-MANAS: 14416
                  </a>
                  <a
                    href="tel:18005990019"
                    className="btn btn-crisis !py-1.5 !px-3.5 !text-xs !bg-[#8C4630]"
                  >
                    <PhoneCall className="w-4 h-4" />
                    Kiran: 1800-599-0019
                  </a>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-[var(--border-subtle)] shadow-xs p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
              <div>
                <span className="text-xs font-bold text-[var(--brand-primary)] uppercase tracking-wider">
                  Primary Predicted Classification
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mt-1">
                  {result.primary_prediction}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-tint)] border border-[var(--border-subtle)] text-[var(--brand-primary-active)]">
                  <span className="text-xs font-semibold text-[var(--text-muted)]">Confidence:</span>
                  <span className="text-lg font-extrabold text-[var(--brand-primary-active)]">
                    {result.confidence}%
                  </span>
                </div>

                <div
                  className={`px-4 py-2 rounded-xl border text-xs sm:text-sm font-extrabold uppercase tracking-wider ${
                    result.severity === "High"
                      ? "bg-[#FBF0EC] border-[var(--crisis-urgent)] text-[var(--crisis-urgent)]"
                      : result.severity === "Moderate"
                      ? "bg-[#F7EFE6] border-[var(--accent-warm)] text-[#8C6036]"
                      : "bg-[var(--bg-tint)] border-[var(--brand-primary)] text-[var(--brand-primary-active)]"
                  }`}
                >
                  Severity: {result.severity}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[var(--accent-secondary)]" />
                  Top 4 Differential Diagnoses (Co-occurrence Spectrum)
                </h3>
                <span className="text-xs text-[var(--text-muted)]">Calibrated Multi-Class Probabilities</span>
              </div>

              <div className="space-y-3">
                {result.top_differential.map((diff, index) => (
                  <div key={diff.disorder} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[var(--bg-surface)] text-[var(--text-muted)] flex items-center justify-center text-[10px] font-bold">
                          {index + 1}
                        </span>
                        {diff.disorder}
                      </span>
                      <span className="font-mono font-bold text-[var(--text-primary)]">
                        {diff.confidence}%
                      </span>
                    </div>

                    <div className="h-2.5 w-full bg-[var(--bg-surface)] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          index === 0
                            ? "bg-[var(--brand-primary)]"
                            : index === 1
                            ? "bg-[var(--accent-secondary)]"
                            : index === 2
                            ? "bg-[var(--accent-warm)]"
                            : "bg-[#9FB0AA]"
                        }`}
                        style={{ width: `${Math.max(diff.confidence, 4)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--brand-primary)]" />
                Explainable AI (XAI) Attribution Highlights
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                The salient textual cues and n-gram features from the patient narrative that heavily weighted the ensemble classifier towards this prediction:
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {result.explainable_keywords.length > 0 ? (
                  result.explainable_keywords.map((kw, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-lg bg-[var(--bg-tint)] text-[var(--text-primary)] border border-[var(--border-subtle)] text-xs font-semibold shadow-xs flex items-center gap-1.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)]"></span>
                      &ldquo;{kw}&rdquo;
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[var(--text-muted)]">
                    Broad syntactic sentence patterns triggered the classification.
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[var(--border-subtle)]">
              <div className="p-4 rounded-xl bg-[var(--bg-surface)]/60 border border-[var(--border-subtle)] space-y-1.5">
                <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                  Diagnostic Synthesis
                </span>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  {result.clinical_summary}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[var(--bg-tint)]/60 border border-[var(--border-subtle)] space-y-1.5">
                <span className="text-xs font-bold text-[var(--brand-primary-active)] uppercase tracking-wider">
                  Recommended Clinical Next Steps
                </span>
                <p className="text-xs sm:text-sm text-[var(--brand-primary-active)] leading-relaxed">
                  {result.recommended_interventions}
                </p>
              </div>
            </div>
          </div>

          {/* HUMAN-IN-THE-LOOP ACTIVE LEARNING BOX */}
          <div className="bg-[#2B3532] text-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#3E4C47] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[var(--bg-tint)]/20 text-[var(--bg-tint)] flex items-center justify-center shrink-0">
                  <Brain className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Human-in-the-Loop Active Learning Verification
                  </h3>
                  <p className="text-xs text-slate-300">
                    Was this prediction clinically accurate? Confirm or reassign the diagnosis to retrain and improve the AI model.
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono text-[var(--bg-tint)] px-2 py-0.5 rounded bg-[#1F2624] border border-[#3E4C47] self-start sm:self-auto">
                MySQL Persistence
              </span>
            </div>

            {verificationFeedback ? (
              <div className="p-4 rounded-xl bg-[#203D33] border border-[#3E7462] text-[#BEE2D4] text-sm flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#4EAA88] shrink-0" />
                <div>
                  <p className="font-bold">{verificationFeedback.message}</p>
                  <p className="text-xs text-[#BEE2D4] mt-0.5">
                    Assigned Label: <span className="font-semibold">{verificationFeedback.label}</span> • Verified for next retraining cycle.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={verifying}
                    onClick={handleVerifyCorrect}
                    className="btn btn-primary !text-xs sm:!text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Yes, Prediction is Correct — Save to Database</span>
                  </button>

                  <button
                    type="button"
                    disabled={verifying}
                    onClick={() => setShowCorrectionDropdown(!showCorrectionDropdown)}
                    className="btn btn-secondary !border-slate-400 !text-slate-200 hover:!bg-white/10 !text-xs sm:!text-sm"
                  >
                    <AlertTriangle className="w-4 h-4 text-[var(--accent-warm)]" />
                    <span>Incorrect — Select Actual Disorder & Save</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>

                {showCorrectionDropdown && (
                  <div className="p-4 rounded-xl bg-[#1F2624] border border-[#3E4C47] space-y-4 animate-in fade-in duration-200">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                        Select True / Actual Psychological Condition:
                      </label>
                      <select
                        value={correctedDisorder}
                        onChange={(e) => setCorrectedDisorder(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#2A3430] border border-[#485752] text-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                      >
                        {ALL_DISORDERS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                        Clinician Diagnostic Notes (Optional):
                      </label>
                      <input
                        type="text"
                        value={clinicianNotes}
                        onChange={(e) => setClinicianNotes(e.target.value)}
                        placeholder="Reason for reassignment, overlapping symptoms, or differential criteria..."
                        className="w-full px-3 py-2 rounded-lg bg-[#2A3430] border border-[#485752] text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowCorrectionDropdown(false)}
                        className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={verifying}
                        onClick={handleVerifyCorrection}
                        className="btn btn-primary !text-xs !py-2 !px-4"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Confirm Correction & Persist to MySQL</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AssessPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-tint)] text-[var(--brand-primary-active)] text-xs font-semibold">
          <Activity className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
          <span>Multi-Class Calibrated NLP Assessment</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">
          Patient Narrative Assessment & Prediction
        </h1>
        <p className="text-[var(--text-muted)] text-sm sm:text-base leading-relaxed">
          Input an authentic first-person patient description. The AI engine will extract semantic n-grams, estimate multi-class probabilities across 12+ categories, highlight diagnostic keywords, and verify with human oversight.
        </p>
      </div>

      <Suspense fallback={<div className="text-center py-8 text-[var(--text-muted)]">Loading assessment module...</div>}>
        <AssessContent />
      </Suspense>
    </div>
  );
}
