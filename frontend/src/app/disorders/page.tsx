"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  Search,
  Filter,
  ArrowRight,
  Stethoscope,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { getDisordersCatalog, DisorderItem } from "@/lib/api";

const STATIC_DISORDER_FALLBACK: DisorderItem[] = [
  {
    id: 1,
    code: "healthy",
    name: "Normal / Mentally Healthy (Baseline)",
    short_desc: "Sub-clinical stress and healthy adaptive responses to everyday challenges without functional impairment.",
    dsm_icd_ref: "DSM-5: Z03.89",
    category_group: "Non-Pathological Baseline",
    typical_symptoms: "Normal transient stress, emotional equilibrium, balanced sleep-wake patterns, intact social and occupational functioning.",
    common_narrative_cues: "busy with exams but coping, tired after work, normal routine, hanging out with friends, occasional stress that resolves with rest.",
    recommended_interventions: "Healthy sleep hygiene, active physical exercise, mindfulness meditation, routine balance, social support networks.",
    icon_name: "Smile",
    color_accent: "emerald",
  },
  {
    id: 2,
    code: "gad",
    name: "Generalized Anxiety Disorder (GAD)",
    short_desc: "Excessive, uncontrollable worry about various everyday events accompanied by somatic tension for at least 6 months.",
    dsm_icd_ref: "DSM-5: 300.02 / ICD-11: 6B00",
    category_group: "Anxiety Disorders",
    typical_symptoms: "Chronic anticipatory dread, muscle tension, restlessness, irritability, mental fog, constant worst-case scenario overthinking.",
    common_narrative_cues: "cannot stop worrying, constant impending doom, pit in my stomach, tension in neck and shoulders, overthinking every little detail.",
    recommended_interventions: "Cognitive Behavioral Therapy (CBT), Progressive Muscle Relaxation (PMR), SSRIs/SNRIs under psychiatric evaluation.",
    icon_name: "AlertTriangle",
    color_accent: "teal",
  },
  {
    id: 3,
    code: "mdd",
    name: "Major Depressive Disorder (Depression)",
    short_desc: "Persistent low mood, profound anhedonia, loss of vitality, and cognitive slowing lasting at least two weeks.",
    dsm_icd_ref: "DSM-5: 296.2x / ICD-11: 6A70",
    category_group: "Mood Disorders",
    typical_symptoms: "Severe sadness, loss of pleasure in all hobbies, unshakeable fatigue, feelings of worthlessness, slowed speech, appetite shifts.",
    common_narrative_cues: "feel completely empty, zero motivation to get out of bed, showering feels like climbing Everest, nothing brings joy anymore, heavy numbness.",
    recommended_interventions: "Psychotherapy (CBT, Behavioral Activation), Antidepressant pharmacotherapy, structured daily routine, light therapy.",
    icon_name: "Frown",
    color_accent: "indigo",
  },
  {
    id: 4,
    code: "bipolar",
    name: "Bipolar Disorder (Manic & Depressive Episodes)",
    short_desc: "Dramatic shifts between periods of abnormally elevated mood/energy (mania/hypomania) and severe depressive crashes.",
    dsm_icd_ref: "DSM-5: 296.4x / ICD-11: 6A60",
    category_group: "Bipolar & Related Disorders",
    typical_symptoms: "Racing thoughts, grandiosity, sleeping 2 hours without fatigue, impulsive expenditures, followed by weeks of vegetative depression.",
    common_narrative_cues: "I was on top of the world starting ten projects at once without sleeping, and now I crashed so hard I can barely move or speak.",
    recommended_interventions: "Mood stabilizers (Lithium, Lamotrigine), psychoeducation, Interpersonal and Social Rhythm Therapy (IPSRT).",
    icon_name: "Zap",
    color_accent: "purple",
  },
  {
    id: 5,
    code: "ptsd",
    name: "Post-Traumatic Stress Disorder (PTSD)",
    short_desc: "Maladaptive psychological response following exposure to traumatic events with intrusive memories and hyperarousal.",
    dsm_icd_ref: "DSM-5: 309.81 / ICD-11: 6B40",
    category_group: "Trauma & Stressor-Related Disorders",
    typical_symptoms: "Intrusive trauma flashbacks, severe nightmares, emotional detachment, exaggerated startle response, active avoidance of triggers.",
    common_narrative_cues: "loud sounds make me flinch, vivid nightmares replay the incident every night, feeling constantly on guard, avoid driving near that road.",
    recommended_interventions: "Trauma-Focused CBT (TF-CBT), Eye Movement Desensitization and Reprocessing (EMDR), somatic grounding techniques.",
    icon_name: "ShieldAlert",
    color_accent: "amber",
  },
  {
    id: 6,
    code: "ocd",
    name: "Obsessive-Compulsive Disorder (OCD)",
    short_desc: "Recurrent distressing intrusive thoughts (obsessions) that drive repetitive ritualistic mental or physical acts (compulsions).",
    dsm_icd_ref: "DSM-5: 300.3 / ICD-11: 6B20",
    category_group: "Obsessive-Compulsive Disorders",
    typical_symptoms: "Intrusive contamination fears, symmetry needs, repetitive checking of locks/stoves, mental counting rituals, inability to tolerate doubt.",
    common_narrative_cues: "I wash my hands until they bleed, locked the door 15 times before leaving, intrusive thoughts tell me terrible things will happen.",
    recommended_interventions: "Exposure and Response Prevention (ERP), specialized high-dose SSRIs, acceptance-based cognitive interventions.",
    icon_name: "Repeat",
    color_accent: "cyan",
  },
  {
    id: 7,
    code: "panic",
    name: "Panic Disorder",
    short_desc: "Recurrent unexpected panic attacks accompanied by overwhelming terror, autonomic surges, and persistent fear of future attacks.",
    dsm_icd_ref: "DSM-5: 300.01 / ICD-11: 6B01",
    category_group: "Anxiety Disorders",
    typical_symptoms: "Heart palpitations, chest tightness, dizziness, choking sensation, numbness in limbs, derealization, fear of dying or losing control.",
    common_narrative_cues: "out of nowhere my heart began hammering at 160 bpm, could not catch breath, convinced I was having a heart attack and going to collapse.",
    recommended_interventions: "Interoceptive Exposure Therapy, diaphragmatic breathing retraining, CBT for catastrophic misinterpretations.",
    icon_name: "Flame",
    color_accent: "rose",
  },
  {
    id: 8,
    code: "social_anxiety",
    name: "Social Anxiety Disorder (Social Phobia)",
    short_desc: "Marked, persistent fear or anxiety regarding social or performance situations where the individual might be scrutinized by others.",
    dsm_icd_ref: "DSM-5: 300.23 / ICD-11: 6B04",
    category_group: "Anxiety Disorders",
    typical_symptoms: "Intense anticipatory dread before meetings, trembling or sweating when observed, avoidance of social gatherings, post-event rumination.",
    common_narrative_cues: "terrified people are judging me, blush and freeze when called upon in class or work, canceled plans because being around people causes dread.",
    recommended_interventions: "Graded Social Exposure Therapy, cognitive reframing of negative self-evaluation, social skills group workshops.",
    icon_name: "Users",
    color_accent: "blue",
  },
  {
    id: 9,
    code: "adhd",
    name: "Adult ADHD (Attention-Deficit / Hyperactivity)",
    short_desc: "Persistent pattern of inattention, disorganization, hyperactivity, or impulsivity that interferes with executive functioning.",
    dsm_icd_ref: "DSM-5: 314.0x / ICD-11: 6A05",
    category_group: "Neurodevelopmental Disorders",
    typical_symptoms: "Chronic procrastination, hyperfocus followed by paralysis, losing essential belongings, emotional dysregulation, inability to organize workflow.",
    common_narrative_cues: "my brain has 50 tabs open at once, struggle to finish tasks I started, jump from one project to another, lose my keys daily, easily distracted.",
    recommended_interventions: "Executive function coaching, ADHD behavioral strategies (body doubling, Pomodoro), stimulant or non-stimulant pharmacotherapy.",
    icon_name: "Layers",
    color_accent: "violet",
  },
  {
    id: 10,
    code: "insomnia",
    name: "Insomnia & Sleep-Wake Disorder",
    short_desc: "Chronic dissatisfaction with sleep quantity or quality, characterized by difficulty initiating or maintaining sleep with daytime impairment.",
    dsm_icd_ref: "DSM-5: 307.42 / ICD-11: 7A00",
    category_group: "Sleep-Wake Disorders",
    typical_symptoms: "Sleep onset latency >45 mins, middle-of-the-night awakenings, early morning awakening with inability to return to sleep, cognitive brain fog.",
    common_narrative_cues: "lying in bed staring at the ceiling until 4 AM, brain refuses to shut down, wake up exhausted and dragging myself through the workday.",
    recommended_interventions: "Cognitive Behavioral Therapy for Insomnia (CBT-I), sleep restriction therapy, stimulus control, dark cool bedroom environment.",
    icon_name: "Moon",
    color_accent: "slate",
  },
  {
    id: 11,
    code: "eating_disorder",
    name: "Eating Disorders (Anorexia / Bulimia / Binge)",
    short_desc: "Persistent disturbance of eating or eating-related behavior leading to altered consumption and severe psychological distress.",
    dsm_icd_ref: "DSM-5: 307.5x / ICD-11: 6B80",
    category_group: "Feeding & Eating Disorders",
    typical_symptoms: "Intense fear of gaining weight, severe caloric restriction, binge-purge episodes, obsessive body checking, overwhelming guilt after meals.",
    common_narrative_cues: "count every calorie obsessively, look in the mirror with hatred, feeling extreme guilt and self-loathing after eating a slice of bread.",
    recommended_interventions: "Multidisciplinary care (Physician, Clinical Dietitian, Psychotherapist), Enhanced CBT for Eating Disorders (CBT-E).",
    icon_name: "HeartCrack",
    color_accent: "pink",
  },
  {
    id: 12,
    code: "burnout",
    name: "Occupational / Academic Burnout & Adjustment",
    short_desc: "State of vital exhaustion and emotional depletion resulting from chronic, unmanaged workplace or academic stress.",
    dsm_icd_ref: "ICD-11: QD85 / DSM-5: 309.28",
    category_group: "Stress & Adjustment Syndromes",
    typical_symptoms: "Profound emotional fatigue, cynicism towards job/studies, feeling detached from achievements, sense of inefficacy and dread on Sunday evenings.",
    common_narrative_cues: "dreading Monday morning, zero motivation for my job, working 14 hours a day and feeling empty, emotionally detached from colleagues.",
    recommended_interventions: "Workplace boundary setting, workload renegotiation, stress reduction interventions, structured decompression rituals.",
    icon_name: "BatteryLow",
    color_accent: "amber",
  },
  {
    id: 13,
    code: "borderline",
    name: "Borderline / Emotional Dysregulation Traits",
    short_desc: "Pervasive pattern of instability in interpersonal relationships, self-image, and emotional states, accompanied by marked impulsivity.",
    dsm_icd_ref: "DSM-5: 301.83 / ICD-11: 6D10",
    category_group: "Personality & Emotional Regulation",
    typical_symptoms: "Frantic efforts to avoid perceived abandonment, splitting (idealization vs. devaluation), chronic feelings of emptiness, intense anger flares.",
    common_narrative_cues: "if they take an hour to reply I feel they hate me and I spiral into panic, my emotions flip from intense love to total detachment in minutes.",
    recommended_interventions: "Dialectical Behavior Therapy (DBT: distress tolerance, emotion regulation), Mentalization-Based Therapy (MBT).",
    icon_name: "Compass",
    color_accent: "red",
  },
];

export default function DisordersCatalogPage() {
  const [catalog, setCatalog] = useState<DisorderItem[]>(STATIC_DISORDER_FALLBACK);
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("all");

  useEffect(() => {
    async function loadCatalog() {
      try {
        const data = await getDisordersCatalog();
        if (data && data.length > 0) {
          setCatalog(data);
        }
      } catch (err) {
        console.warn("Using static catalog fallback:", err);
      }
    }
    loadCatalog();
  }, []);

  const groups = ["all", ...Array.from(new Set(catalog.map((c) => c.category_group)))];

  const filteredDisorders = catalog.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.short_desc.toLowerCase().includes(search.toLowerCase()) ||
      item.typical_symptoms.toLowerCase().includes(search.toLowerCase()) ||
      item.common_narrative_cues.toLowerCase().includes(search.toLowerCase()) ||
      item.dsm_icd_ref.toLowerCase().includes(search.toLowerCase());

    const matchesGroup = selectedGroup === "all" || item.category_group === selectedGroup;

    return matchesSearch && matchesGroup;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100/80 text-teal-800 text-xs font-semibold">
          <BookOpen className="w-3.5 h-3.5 text-teal-600" />
          <span>Diagnostic Reference Encyclopedia</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Psychological Conditions Knowledge Base
        </h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          Comprehensive clinical taxonomy covering all 12 psychological disorders and healthy baseline mapped by the NLP model, with ICD-11 / DSM-5 diagnostic criteria, narrative cues, and evidence-based interventions.
        </p>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search by condition name, symptoms (e.g. insomnia, palpitations, intrusive thoughts), or DSM reference..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-sm focus:outline-none transition-all placeholder:text-slate-400 text-slate-800"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
            >
              <option value="all">All Category Groups ({catalog.length})</option>
              {groups
                .filter((g) => g !== "all")
                .map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-500 flex items-center justify-between">
          <span>Showing {filteredDisorders.length} of {catalog.length} diagnostic categories</span>
          {search && (
            <button
              onClick={() => setSearch("")}
              className="text-teal-600 hover:text-teal-700 font-semibold"
            >
              Clear search filter
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredDisorders.map((disorder) => (
          <div
            key={disorder.code}
            className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-teal-300 hover:shadow-md transition-all p-6 sm:p-7 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-teal-700 uppercase tracking-wider block">
                    {disorder.category_group}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                    {disorder.name}
                  </h3>
                </div>
                <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                  {disorder.dsm_icd_ref}
                </span>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                {disorder.short_desc}
              </p>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5 text-indigo-600" />
                  Key Clinical Presentation:
                </span>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {disorder.typical_symptoms}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-teal-50/50 border border-teal-100 space-y-1">
                <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-teal-600" />
                  Lived Narrative Expressions & Vocabulary:
                </span>
                <p className="text-xs text-teal-950 italic leading-relaxed">
                  &ldquo;{disorder.common_narrative_cues}&rdquo;
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-indigo-50/40 border border-indigo-100 space-y-1">
                <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  Evidence-Based Interventions:
                </span>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {disorder.recommended_interventions}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-400">
                Code: {disorder.code}
              </span>
              <Link
                href={`/assess?sample=${disorder.code}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold text-xs transition-colors"
              >
                <span>Assess Sample Narrative</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
