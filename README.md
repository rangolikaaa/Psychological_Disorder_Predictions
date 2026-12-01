# Psychological Disorder Prediction from Patient Narratives
### Enterprise-Grade Multi-Tier Clinical NLP Platform

An end-to-end, multi-page healthcare application that analyzes unstructured first-person patient narratives to predict **12 distinct DSM-5 / ICD-11 psychological disorders** (plus a Healthy Baseline). Built with a decoupled 3-tier architecture featuring Explainable AI (XAI) keyword attribution, calibrated differential diagnosis probabilities, automated 24/7 crisis safety guardrails, and a Human-in-the-Loop active learning retraining loop.

---

## 🏗️ System Architecture & Tech Stack

```text
┌─────────────────────────────────────────────────────────────┐
│                 Frontend (Next.js 14 App Router)             │
│        Tailwind CSS • Lucide Icons • Calming Clinical UI    │
│  Pages: / (Home) • /assess • /disorders • /records • /about │
└──────────────────────────────┬──────────────────────────────┘
                               │ JSON REST API
┌──────────────────────────────▼──────────────────────────────┐
│             Backend Middleware (PHP 8.3+ PDO)               │
│   Input Sanitization • CORS Headers • Prepared Statements   │
│   Endpoints: api/predict, api/verify, api/records, etc.     │
└──────────────┬──────────────────────────────┬───────────────┘
               │ SQL Queries                  │ cURL JSON
┌──────────────▼──────────────┐ ┌─────────────▼───────────────┐
│     MySQL 9 Database        │ │  Python AI/ML (FastAPI)     │
│  - disorder_catalog (13)    │ │  - TF-IDF 1-3 N-Grams       │
│  - predictions_log          │ │  - Calibrated Ensemble      │
│  - verified_training_data   │ │    (LinearSVC + LR + MNB)   │
│  - retraining_logs          │ │  - Crisis Guardrails (24/7) │
└─────────────────────────────┘ └─────────────────────────────┘
```

---

## 🧠 Clinical Coverage Spectrum (13 Categories)

1. **Normal / Mentally Healthy (Baseline)** – Non-pathological daily stress and healthy adaptive responses.
2. **Generalized Anxiety Disorder (GAD)** – Chronic uncontrollable worry, somatic muscle tension, anticipatory dread.
3. **Major Depressive Disorder (Depression)** – Severe low mood, profound anhedonia, emotional numbness, vitality loss.
4. **Bipolar Disorder (Manic & Depressive)** – Cycles of manic grandiosity/hyperactivity and vegetative depression.
5. **Post-Traumatic Stress Disorder (PTSD)** – Intrusive flashbacks, night terrors, hyperarousal, and trigger avoidance.
6. **Obsessive-Compulsive Disorder (OCD)** – Intrusive contamination/doubt obsessions with neutralizing compulsions.
7. **Panic Disorder** – Unexpected panic attacks, autonomic surges, palpitations, and fear of collapse.
8. **Social Anxiety Disorder (Social Phobia)** – Anticipatory terror of social scrutiny, trembling, and avoidance.
9. **Adult ADHD (Attention-Deficit / Hyperactivity)** – Executive dysfunction, distractibility, hyperfocus paralysis.
10. **Insomnia & Sleep-Wake Disorder** – Chronic sleep latency/maintenance failure and daytime cognitive exhaustion.
11. **Eating Disorders (Anorexia / Bulimia / Binge)** – Body dysmorphia, caloric obsession, binging, and post-meal guilt.
12. **Occupational / Academic Burnout & Adjustment** – Vital exhaustion, cynicism, and detachment from chronic overload.
13. **Borderline / Emotional Dysregulation Traits** – Abandonment panic, relationship volatility, and emotional storms.

---

## 🚀 Running the Application Services

### 1. Database Setup (MySQL)
Ensure MySQL is running (e.g., via WAMP/XAMPP or standalone MySQL on port 3306):
```bash
mysql -u root < database/schema.sql
```
*Creates `psychological_disorders_db` and seeds `disorder_catalog`, `predictions_log`, and `verified_training_data`.*

### 2. AI/ML Microservice (Python FastAPI)
```bash
cd ml-engine
# Generate synthetic dataset (3,900+ samples) and train initial model:
python generate_and_train.py

# Start FastAPI server:
uvicorn server:app --host 127.0.0.1 --port 8000
```
- Available at: `http://127.0.0.1:8000`
- Swagger Docs: `http://127.0.0.1:8000/docs`

### 3. Backend Middleware (PHP 8 REST API)
```bash
cd backend-php
php -S 127.0.0.1:8080 router.php
```
- Available at: `http://127.0.0.1:8080/api`

### 4. Frontend Application (Next.js 14)
```bash
cd frontend
npm install
npm run build
npm run start -p 3000
```
- Available at: `http://localhost:3000`

---

## 🌐 Dedicated Multi-Page Routes

| Route | Page Name | Key Features |
|---|---|---|
| `/` | **Home Page** | Clinical Hero section, live MySQL stats counter, 4-step pipeline diagram, 12+ disorder showcase cards. |
| `/assess` | **Clinical Assessment** | First-person text input, 6 quick-fill sample buttons, multi-class prediction, top 4 differential diagnosis bars, Explainable AI (XAI) keyword highlights, crisis safety alerts, and Human-in-the-Loop verification box. |
| `/disorders` | **Knowledge Base** | Interactive encyclopedia of all 13 conditions with DSM-5/ICD-11 criteria, somatic symptoms, narrative language cues, and interventions. |
| `/records` | **Verified DB & Retrain** | Live analytics cards, searchable audit table of all assessments, verified training samples view, and one-click active retraining button. |
| `/about` | **Academic Overview** | Real-world clinical motivation (why MCQ surveys fail), tech stack justification, unique innovations, and architectural comparison table. |

---

## 🛡️ Crisis Safety Guardrails
When high-risk self-harm or suicidal ideation phrases are detected in a patient's narrative, the system displays an emergency response banner with 24/7 confidential helplines:
- **Tele-MANAS (Govt. of India 24x7 Mental Health Helpline):** `14416` or `1800-891-4416`
- **Kiran Mental Health Helpline:** `1800-599-0019`
