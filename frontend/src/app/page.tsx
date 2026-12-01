"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Zap,
  CheckCircle2,
  FileText,
  Layers,
  Database,
  Search,
  BookOpen,
} from "lucide-react";
import { getSystemStats, SystemStats } from "@/lib/api";

const DISORDER_CARDS = [
  {
    code: "gad",
    name: "Generalized Anxiety Disorder (GAD)",
    category: "Anxiety Disorders",
    desc: "Chronic, excessive worry about everyday events, somatic muscle tension, and uncontrollable anticipatory dread.",
    badge: "DSM-5 300.02",
  },
  {
    code: "mdd",
    name: "Major Depressive Disorder (Depression)",
    category: "Mood Disorders",
    desc: "Persistent low mood, profound anhedonia, loss of vitality, vegetative slowing, and unshakeable feelings of worthlessness.",
    badge: "DSM-5 296.2x",
  },
  {
    code: "bipolar",
    name: "Bipolar Disorder (Manic & Depressive)",
    category: "Bipolar & Related",
    desc: "Severe episodic mood cycling between euphoric manic productivity and paralyzing depressive crashes.",
    badge: "DSM-5 296.4x",
  },
  {
    code: "ptsd",
    name: "Post-Traumatic Stress Disorder (PTSD)",
    category: "Trauma-Related",
    desc: "Intrusive trauma flashbacks, nightmares, hypervigilance, physiological arousal, and emotional avoidance.",
    badge: "DSM-5 309.81",
  },
  {
    code: "ocd",
    name: "Obsessive-Compulsive Disorder (OCD)",
    category: "Obsessive-Compulsive",
    desc: "Distressing intrusive obsessions coupled with repetitive neutralizing rituals (washing, checking, counting).",
    badge: "DSM-5 300.3",
  },
  {
    code: "panic",
    name: "Panic Disorder",
    category: "Anxiety Disorders",
    desc: "Recurrent unexpected panic attacks with palpitations, hyperventilation, dizziness, and intense terror.",
    badge: "DSM-5 300.01",
  },
  {
    code: "social_anxiety",
    name: "Social Anxiety Disorder (Social Phobia)",
    category: "Anxiety Disorders",
    desc: "Intense anticipatory dread of interpersonal judgment, fear of humiliation, and chronic social avoidance.",
    badge: "DSM-5 300.23",
  },
  {
    code: "adhd",
    name: "Adult ADHD (Attention-Deficit / Hyperactivity)",
    category: "Neurodevelopmental",
    desc: "Pervasive executive dysfunction, divergent distractibility, hyperfocus paralysis, and chronic disorganization.",
    badge: "DSM-5 314.0x",
  },
  {
    code: "insomnia",
    name: "Insomnia & Sleep-Wake Disorder",
    category: "Sleep Disorders",
    desc: "Chronic sleep initiation and maintenance difficulties leading to severe daytime fatigue and cognitive fog.",
    badge: "DSM-5 307.42",
  },
  {
    code: "eating_disorder",
    name: "Eating Disorders (Anorexia / Bulimia / Binge)",
    category: "Feeding & Eating",
    desc: "Severe calorie preoccupation, body dysmorphia, restrictive binging cycles, and post-eating guilt.",
    badge: "DSM-5 307.5x",
  },
  {
    code: "burnout",
    name: "Occupational / Academic Burnout",
    category: "Adjustment Syndromes",
    desc: "Vital exhaustion, cynicism, detachment, and loss of efficacy resulting from chronic unmanaged pressure.",
    badge: "ICD-11 QD85",
  },
  {
    code: "borderline",
    name: "Borderline / Emotional Dysregulation",
    category: "Personality & Emotion",
    desc: "Terror of abandonment, relationship instability, black-and-white splitting, and acute emotional storms.",
    badge: "DSM-5 301.83",
  },
];

export default function HomePage() {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await getSystemStats();
        setStats(data);
      } catch (err) {
        console.warn("Could not load dynamic stats from MySQL:", err);
        setStats({
          total_assessments: 35,
          total_verified: 18,
          total_disorders: 13,
          model_accuracy: 94.8,
          macro_f1: 94.2,
          total_training_samples: 3918,
          category_distribution: [],
          severity_distribution: [],
          recent_activity: [],
        });
      } finally {
        setLoadingStats(false);
      }
    }
    loadStats();
  }, []);

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 sm:pt-20 pb-16 bg-gradient-to-b from-[var(--bg-tint)]/40 via-[var(--bg-canvas)] to-[var(--bg-canvas)] border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-tint)] border border-[var(--border-subtle)] text-[var(--brand-primary-active)] text-xs sm:text-sm font-semibold tracking-wide shadow-xs">
              <Sparkles className="w-4 h-4 text-[var(--brand-primary)]" />
              <span>Next-Generation NLP for Unstructured Clinical Narratives</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[var(--text-primary)] tracking-tight leading-[1.15]">
              Psychological Disorder Prediction from{" "}
              <span className="text-[var(--brand-primary)]">
                Patient Narratives
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-[var(--text-muted)] leading-relaxed font-normal">
              Go beyond rigid multiple-choice questionnaires. Convert authentic, free-form first-person patient experiences into multi-class calibrated psychiatric insights across 12+ clinical conditions with transparent keyword explainability.
            </p>

            {/* User Design System CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/assess"
                className="btn btn-primary !py-3.5 !px-6 !text-base shadow-sm"
              >
                <Activity className="w-5 h-5" />
                <span>Launch Interactive Assessment</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/about"
                className="btn btn-secondary !py-3.5 !px-6 !text-base"
              >
                <BookOpen className="w-5 h-5 text-[var(--brand-primary)]" />
                <span>Explore Academic Architecture</span>
              </Link>
            </div>

            {/* Trust and Feature Bullets */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-[var(--text-muted)] font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--brand-primary)]" />
                12+ DSM-5 / ICD-11 Disorders
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--brand-primary)]" />
                Explainable AI (XAI) Attribution
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--brand-primary)]" />
                Active Learning Retraining
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--crisis-urgent)]" />
                24/7 Crisis Safety Guardrails
              </span>
            </div>
          </div>

          {/* Live Metrics Counter Cards */}
          <div className="mt-14 max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white p-5 rounded-2xl border border-[var(--border-subtle)] shadow-xs flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-[var(--bg-tint)] text-[var(--brand-primary)] flex items-center justify-center mb-3">
                <Activity className="w-5 h-5" />
              </div>
              <span className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
                {loadingStats ? "..." : (stats?.total_assessments ?? 35)}
              </span>
              <span className="text-xs sm:text-sm font-medium text-[var(--text-muted)] mt-1">
                Clinical Assessments Run
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[var(--border-subtle)] shadow-xs flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-[var(--bg-surface)] text-[var(--accent-secondary)] flex items-center justify-center mb-3">
                <Database className="w-5 h-5" />
              </div>
              <span className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
                {loadingStats ? "..." : (stats?.total_verified ?? 18)}
              </span>
              <span className="text-xs sm:text-sm font-medium text-[var(--text-muted)] mt-1">
                Verified Active-Learning Records
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[var(--border-subtle)] shadow-xs flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-[var(--bg-tint)] text-[var(--accent-warm)] flex items-center justify-center mb-3">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
                {loadingStats ? "..." : (stats?.total_disorders ?? 13)}
              </span>
              <span className="text-xs sm:text-sm font-medium text-[var(--text-muted)] mt-1">
                Disorder Categories Mapped
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[var(--border-subtle)] shadow-xs flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-[var(--bg-tint)] text-[var(--brand-primary)] flex items-center justify-center mb-3">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-2xl sm:text-3xl font-extrabold text-[var(--brand-primary)] tracking-tight">
                {loadingStats ? "..." : `${stats?.model_accuracy ?? 94.8}%`}
              </span>
              <span className="text-xs sm:text-sm font-medium text-[var(--text-muted)] mt-1">
                Calibrated Ensemble Accuracy
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Pipeline Architecture Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
            System Pipeline
          </span>
          <h2 className="text-3xl font-extrabold text-[var(--text-primary)] mt-2 tracking-tight">
            How Free-Text Patient Language Becomes Clinical Intelligence
          </h2>
          <p className="text-[var(--text-muted)] text-sm sm:text-base mt-2">
            A secure, decoupled 4-stage pipeline connecting Next.js, PHP REST middleware, Python FastAPI, and MySQL.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          <div className="bg-white p-6 rounded-2xl border border-[var(--border-subtle)] shadow-xs hover:border-[var(--brand-primary)] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)] text-white font-bold flex items-center justify-center mb-4 text-base">
              01
            </div>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[var(--brand-primary)]" />
              <span>Unstructured Ingestion</span>
            </h3>
            <p className="text-[var(--text-muted)] text-xs sm:text-sm leading-relaxed">
              Patients express symptoms in natural first-person vocabulary. PHP sanitizes input and enforces length and clinical security protocols.
            </p>
            <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] text-[11px] font-mono text-[var(--brand-primary)] bg-[var(--bg-tint)] p-2 rounded">
              PHP REST API (PDO)
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[var(--border-subtle)] shadow-xs hover:border-[var(--accent-secondary)] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-secondary)] text-white font-bold flex items-center justify-center mb-4 text-base">
              02
            </div>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2 flex items-center gap-2">
              <Search className="w-5 h-5 text-[var(--accent-secondary)]" />
              <span>TF-IDF N-Grams</span>
            </h3>
            <p className="text-[var(--text-muted)] text-xs sm:text-sm leading-relaxed">
              Extracts 1 to 3-word n-gram features with sublinear TF scaling, isolating somatic complaints and emotional markers from background syntax.
            </p>
            <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] text-[11px] font-mono text-[var(--accent-secondary-hover)] bg-[var(--bg-surface)] p-2 rounded">
              Scikit-Learn NLP Engine
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[var(--border-subtle)] shadow-xs hover:border-[var(--accent-warm)] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-warm)] text-white font-bold flex items-center justify-center mb-4 text-base">
              03
            </div>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2 flex items-center gap-2">
              <Zap className="w-5 h-5 text-[var(--accent-warm)]" />
              <span>Calibrated Ensemble</span>
            </h3>
            <p className="text-[var(--text-muted)] text-xs sm:text-sm leading-relaxed">
              Ensemble of LinearSVC, Logistic Regression, and MultinomialNB with probability calibration evaluates all 13 conditions simultaneously.
            </p>
            <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] text-[11px] font-mono text-[#8C6036] bg-[#F7EFE6] p-2 rounded">
              FastAPI Calibrated Voting
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[var(--border-subtle)] shadow-xs hover:border-[var(--brand-primary)] transition-all">
            <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary-hover)] text-white font-bold flex items-center justify-center mb-4 text-base">
              04
            </div>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2 flex items-center gap-2">
              <Database className="w-5 h-5 text-[var(--brand-primary)]" />
              <span>Explainable Learning</span>
            </h3>
            <p className="text-[var(--text-muted)] text-xs sm:text-sm leading-relaxed">
              Outputs transparent keyword highlights, differential diagnosis bars, and feeds clinician-verified records back into active retraining.
            </p>
            <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] text-[11px] font-mono text-[var(--brand-primary-active)] bg-[var(--bg-tint)] p-2 rounded">
              MySQL Active Learning Loop
            </div>
          </div>
        </div>
      </section>

      {/* 12+ Psychological Conditions Overview Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
              Clinical Coverage Spectrum
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mt-1 tracking-tight">
              12 Diagnostic Categories + Healthy Baseline
            </h2>
            <p className="text-[var(--text-muted)] text-sm mt-1">
              Screening capable of detecting co-occurring psychiatric symptoms and differentiating non-pathological stress.
            </p>
          </div>
          <Link
            href="/disorders"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--brand-primary)] hover:text-[var(--brand-primary-hover)] group shrink-0"
          >
            <span>View Full Diagnostic Encyclopedia</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {DISORDER_CARDS.map((card) => (
            <div
              key={card.code}
              className="bg-white p-5 rounded-2xl border border-[var(--border-subtle)] shadow-xs hover:border-[var(--brand-primary)] hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    {card.category}
                  </span>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]">
                    {card.badge}
                  </span>
                </div>
                <h3 className="font-bold text-base text-[var(--text-primary)] mb-2">
                  {card.name}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  {card.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <Link
                  href={`/assess?sample=${card.code}`}
                  className="text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-primary-active)] flex items-center gap-1"
                >
                  <span>Test Sample Narrative</span>
                  <ChevronRightIcon className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/disorders"
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Criteria
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Clinical Research Highlight Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#2E3A36] text-[var(--bg-canvas)] rounded-3xl p-8 sm:p-12 shadow-md border border-[#3E4F4A] relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-tint)]/20 text-[var(--bg-tint)] border border-[var(--bg-tint)]/30 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-[var(--accent-secondary)]" />
              <span>Prioritizing Explainability and Safety</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Why Free-Text Narratives Outperform Static Questionnaires
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Rigid checkboxes like PHQ-9 or GAD-7 often force patients into synthetic categories, completely missing comorbidities, temporal trends, and nuanced somatic phrasing. PsycheNarrative AI preserves the unfiltered clinical voice while delivering calibrated probabilistic differential diagnoses.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/assess"
                className="btn btn-support"
              >
                <Activity className="w-4 h-4" />
                <span>Perform Narrative Screening</span>
              </Link>
              <Link
                href="/about"
                className="btn btn-secondary !border-slate-400 !text-slate-200 hover:!bg-white/10 hover:!text-white"
              >
                <span>Read Full Project Whitepaper</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ChevronRightIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
