import Link from "next/link";
import {
  Brain,
  Activity,
  ArrowRight,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100/80 text-teal-800 text-xs font-semibold">
          <Brain className="w-3.5 h-3.5 text-teal-600" />
          <span>Research Motivation & Engineering Specification</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
          About PsycheNarrative AI
        </h1>
        <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
          An enterprise-grade, multi-tier clinical NLP architecture engineered to bridge the critical gap between authentic free-form patient expression and rigorous psychiatric taxonomy.
        </p>
      </div>

      {/* SECTION 1: Why This Project (Motivation & Real-World Need) */}
      <section className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm space-y-8">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider block">
            01. Clinical Motivation & Lived Problem
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            The Fundamental Limitations of Rigid MCQ Questionnaires
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            For decades, primary triage has relied almost exclusively on standardized static questionnaires such as the <strong>PHQ-9</strong> (Patient Health Questionnaire-9) for depression and the <strong>GAD-7</strong> (Generalized Anxiety Disorder-7). While these instruments offer quantitative simplicity, clinical research reveals profound structural shortcomings when applied in real-world intake:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-sm">
              !
            </div>
            <h3 className="font-bold text-base text-slate-900">
              Forced-Choice Reductionism
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Forcing patients to map complex, fluctuating emotional distress into rigid scale numbers (&ldquo;0 = Not at all, 3 = Nearly every day&rdquo;) produces cognitive distortion and misses crucial context regarding interpersonal triggers, trauma antecedents, and somatic manifestations.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-sm">
              !
            </div>
            <h3 className="font-bold text-base text-slate-900">
              Diagnostic Siloing & Missed Comorbidities
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              A patient filling out a PHQ-9 for low mood might simultaneously suffer from untreated Adult ADHD executive paralysis, OCD contamination rituals, or bipolar hypomanic cycles that standard depression surveys completely ignore.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3">
            <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm">
              ✓
            </div>
            <h3 className="font-bold text-base text-slate-900">
              The Power of Free-Text Patient Narratives
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              When allowed to write freely (&ldquo;my brain has 50 tabs open&rdquo;, &ldquo;washing my hands until raw&rdquo;, &ldquo;Sunday night nausea&rdquo;), patients express authentic lived experiences that our calibrated NLP pipeline maps into differential multi-class psychiatric probabilities.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: Tech Stack Used & Architectural Decisions */}
      <section className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm space-y-8">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">
            02. Tech Stack Selection & Justification
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Architectural Decisions: Why Each Component Was Chosen
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Rather than deploying an opaque, multi-gigabyte black-box large language model that hallucinates and requires high-end GPUs, PsycheNarrative AI uses an efficient, interpretable, enterprise-grade 3-tier architecture:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Tech 1 */}
          <div className="p-6 rounded-2xl border border-slate-200 hover:border-teal-300 transition-all space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-md bg-teal-50 text-teal-700 border border-teal-200">
                Python (FastAPI + Scikit-Learn + NLTK)
              </span>
              <span className="text-xs text-slate-400 font-semibold">AI/ML Microservice</span>
            </div>
            <h3 className="font-bold text-lg text-slate-900">
              Calibrated Ensemble (LinearSVC + Logistic Regression + MultinomialNB)
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong>Why:</strong> Microsecond inference latency, low hardware footprint (&lt; 200MB RAM), calibrated probabilistic outputs for differential diagnosis, and full mathematical interpretability. TF-IDF n-grams (1-3) directly expose feature weights for Explainable AI (XAI) without opaque hallucination risks.
            </p>
          </div>

          {/* Tech 2 */}
          <div className="p-6 rounded-2xl border border-slate-200 hover:border-indigo-300 transition-all space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                Next.js 14 (App Router) + Tailwind CSS
              </span>
              <span className="text-xs text-slate-400 font-semibold">Frontend User Experience</span>
            </div>
            <h3 className="font-bold text-lg text-slate-900">
              Multi-Page Routing & Calming Clinical Aesthetic
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong>Why:</strong> True browser history and URL navigation across five dedicated pages (<code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/</code>, <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/assess</code>, <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/disorders</code>, <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/records</code>, <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">/about</code>). Delivers an empathetic, distraction-free clinical environment with high readability and responsive mobile drawer navigation.
            </p>
          </div>

          {/* Tech 3 */}
          <div className="p-6 rounded-2xl border border-slate-200 hover:border-purple-300 transition-all space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
                PHP 8+ REST API (PDO Middleware)
              </span>
              <span className="text-xs text-slate-400 font-semibold">Backend Middleware Layer</span>
            </div>
            <h3 className="font-bold text-lg text-slate-900">
              Clean Decoupled Endpoints & Sanitization
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong>Why:</strong> Battle-tested enterprise reliability for input validation, sanitization, CORS handling, and secure database interactions via PDO prepared statements. Acts as a secure, auditable buffer between the client frontend and the Python ML microservice.
            </p>
          </div>

          {/* Tech 4 */}
          <div className="p-6 rounded-2xl border border-slate-200 hover:border-emerald-300 transition-all space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                MySQL 9 Database
              </span>
              <span className="text-xs text-slate-400 font-semibold">Data Persistence & Active Learning</span>
            </div>
            <h3 className="font-bold text-lg text-slate-900">
              ACID Persistence for Clinical Audit & Retraining
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong>Why:</strong> Relational schema with normalized tables (<code className="text-xs bg-slate-100 px-1 py-0.5 rounded">disorder_catalog</code>, <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">predictions_log</code>, <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">verified_training_data</code>, <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">retraining_logs</code>). Enables continuous Human-in-the-Loop active learning loops and clinical accountability.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3: What Makes This Project Different (Unique Innovations) */}
      <section className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm space-y-8">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider block">
            03. Competitive Differentiation
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            What Makes This Project Unique in Mental Health Informatics
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            While most student and research projects restrict themselves to toy binary tasks (&ldquo;Depressed vs. Non-Depressed&rdquo;), PsycheNarrative AI introduces three clinical innovations:
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex gap-4 items-start">
            <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm shrink-0">
              1
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Comprehensive 12+ Disorder Spectrum + Healthy Baseline
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                Simultaneously screens for Generalized Anxiety (GAD), Major Depression (MDD), Bipolar Disorder (Manic/Depressive), PTSD, OCD, Panic Disorder, Social Anxiety, Adult ADHD, Insomnia, Eating Disorders, Burnout, and Borderline Personality Traits. Differentiates normal transient life stress from clinical pathology.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0">
              2
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Self-Improving Active Learning Loop (Human-in-the-Loop)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                Clinicians and evaluators can verify predictions with a single click or assign corrected diagnoses via the UI. These verified records are immediately persisted in MySQL and can be dynamically merged to retrain the machine learning pipeline on demand without restarting the server.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-sm shrink-0">
              3
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Explainable AI (XAI) Attribution & Automated Crisis Safety Guardrails
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                Patients and clinicians can see the exact somatic phrases and keywords that triggered the prediction. If self-harm, suicidal ideation, or extreme distress keywords are detected, the system immediately surfaces 24/7 national mental health helplines (<strong>Tele-MANAS: 14416</strong>, <strong>Kiran Helpline: 1800-599-0019</strong>).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Architecture Comparison Table */}
      <section className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm space-y-6">
        <div>
          <span className="text-xs font-bold text-purple-600 uppercase tracking-wider block">
            04. Structural Comparison
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            System Comparison Matrix
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200">
                <th className="py-3.5 px-4">Evaluation Dimension</th>
                <th className="py-3.5 px-4">Traditional MCQ (PHQ-9/GAD-7)</th>
                <th className="py-3.5 px-4">Heavy Black-Box LLMs</th>
                <th className="py-3.5 px-4 bg-teal-50 text-teal-800">PsycheNarrative AI (Our System)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              <tr>
                <td className="py-3.5 px-4 font-bold text-slate-900">Input Modality</td>
                <td className="py-3.5 px-4">Rigid 4-point rating scales</td>
                <td className="py-3.5 px-4">Unstructured prompts</td>
                <td className="py-3.5 px-4 bg-teal-50/50 font-semibold text-teal-900">Unstructured Free-Form Clinical Narratives</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold text-slate-900">Disorder Coverage</td>
                <td className="py-3.5 px-4">1 disorder per questionnaire</td>
                <td className="py-3.5 px-4">Variable / Uncalibrated</td>
                <td className="py-3.5 px-4 bg-teal-50/50 font-semibold text-teal-900">12+ Diagnostic Categories + Healthy Baseline</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold text-slate-900">Inference Latency</td>
                <td className="py-3.5 px-4">Instant (manual calculation)</td>
                <td className="py-3.5 px-4">1,500ms - 5,000ms (High latency)</td>
                <td className="py-3.5 px-4 bg-teal-50/50 font-semibold text-teal-900">&lt; 25 milliseconds (Microsecond NLP)</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold text-slate-900">Explainability (XAI)</td>
                <td className="py-3.5 px-4">None (Score tally only)</td>
                <td className="py-3.5 px-4">Opaque attention / Hallucinations</td>
                <td className="py-3.5 px-4 bg-teal-50/50 font-semibold text-teal-900">Salient TF-IDF N-Gram Keyword Attribution</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold text-slate-900">Active Retraining</td>
                <td className="py-3.5 px-4">Static / Never changes</td>
                <td className="py-3.5 px-4">Extremely expensive fine-tuning</td>
                <td className="py-3.5 px-4 bg-teal-50/50 font-semibold text-teal-900">One-Click Live MySQL Active-Learning Retrain</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold text-slate-900">Crisis Guardrails</td>
                <td className="py-3.5 px-4">Question #9 only</td>
                <td className="py-3.5 px-4">Generic refusal messages</td>
                <td className="py-3.5 px-4 bg-teal-50/50 font-semibold text-teal-900">Automated Indian 24/7 Helplines (14416 / 1800-599-0019)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* CTA Box */}
      <div className="bg-gradient-to-r from-teal-600 via-teal-700 to-indigo-700 text-white rounded-3xl p-8 sm:p-12 text-center space-y-4 shadow-lg">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Experience the Future of Patient Narrative Screening
        </h2>
        <p className="text-teal-100 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          Test clinical samples, observe calibrated differential probabilities, and participate in the active learning loop.
        </p>
        <div className="pt-2">
          <Link
            href="/assess"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-teal-800 font-bold text-sm shadow-md hover:bg-teal-50 transition-colors"
          >
            <Activity className="w-4 h-4" />
            <span>Launch Clinical Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
