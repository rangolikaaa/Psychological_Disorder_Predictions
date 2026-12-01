-- =====================================================================
-- Psychological Disorder Prediction from Patient Narratives
-- Database Schema & Initial Seed Records
-- =====================================================================

CREATE DATABASE IF NOT EXISTS psychological_disorders_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE psychological_disorders_db;

-- 1. Disorder Catalog Table
DROP TABLE IF EXISTS disorder_catalog;
CREATE TABLE disorder_catalog (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    short_desc VARCHAR(255) NOT NULL,
    dsm_icd_ref VARCHAR(100) NOT NULL,
    category_group VARCHAR(100) NOT NULL,
    typical_symptoms TEXT NOT NULL,
    common_narrative_cues TEXT NOT NULL,
    recommended_interventions TEXT NOT NULL,
    icon_name VARCHAR(50) DEFAULT 'Activity',
    color_accent VARCHAR(50) DEFAULT 'teal',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Predictions Audit & Assessment Log
DROP TABLE IF EXISTS predictions_log;
CREATE TABLE predictions_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    narrative TEXT NOT NULL,
    age_group VARCHAR(20) DEFAULT '18-25',
    gender VARCHAR(20) DEFAULT 'Prefer not to say',
    symptom_duration VARCHAR(50) DEFAULT '1 - 6 Months',
    predicted_disorder VARCHAR(150) NOT NULL,
    disorder_code VARCHAR(50) NOT NULL,
    confidence FLOAT NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'Moderate',
    differential_diagnosis JSON NULL,
    explainable_keywords JSON NULL,
    clinical_summary TEXT NULL,
    crisis_detected TINYINT(1) DEFAULT 0,
    status VARCHAR(30) DEFAULT 'unverified', -- unverified, verified_correct, verified_corrected
    verified_label VARCHAR(150) NULL,
    clinician_notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Verified Active-Learning Dataset Table
DROP TABLE IF EXISTS verified_training_data;
CREATE TABLE verified_training_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    prediction_id INT NULL,
    narrative TEXT NOT NULL,
    disorder_label VARCHAR(150) NOT NULL,
    disorder_code VARCHAR(50) NOT NULL,
    is_corrected TINYINT(1) DEFAULT 0,
    original_prediction VARCHAR(150) NULL,
    confidence_at_verification FLOAT DEFAULT 0.0,
    source VARCHAR(50) DEFAULT 'human_in_the_loop',
    verified_by VARCHAR(100) DEFAULT 'Clinical Assessor',
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_disorder_code (disorder_code),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Retraining Audit Logs
DROP TABLE IF EXISTS retraining_logs;
CREATE TABLE retraining_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    total_samples INT NOT NULL,
    verified_samples_added INT NOT NULL DEFAULT 0,
    train_accuracy FLOAT NOT NULL,
    f1_macro FLOAT NOT NULL,
    status VARCHAR(30) DEFAULT 'completed',
    triggered_by VARCHAR(50) DEFAULT 'admin_dashboard',
    notes TEXT NULL,
    trained_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- POPULATE DISORDER CATALOG (13 CLINICAL CATEGORIES)
-- =====================================================================
INSERT INTO disorder_catalog 
(code, name, short_desc, dsm_icd_ref, category_group, typical_symptoms, common_narrative_cues, recommended_interventions, icon_name, color_accent)
VALUES
(
    'healthy',
    'Normal / Mentally Healthy (Baseline)',
    'Sub-clinical stress and healthy adaptive responses to everyday challenges without functional impairment.',
    'DSM-5: Sub-threshold / Normal Variance (Z03.89)',
    'Non-Pathological Baseline',
    'Normal transient stress, emotional equilibrium, balanced sleep-wake patterns, intact social and occupational functioning.',
    'busy with exams but coping, tired after work, normal routine, hanging out with friends, occasional stress that resolves with rest.',
    'Healthy sleep hygiene, active physical exercise, mindfulness meditation, routine balance, social support networks.',
    'Smile',
    'emerald'
),
(
    'gad',
    'Generalized Anxiety Disorder (GAD)',
    'Excessive, uncontrollable worry about various everyday events accompanied by somatic tension for at least 6 months.',
    'DSM-5: 300.02 / ICD-11: 6B00',
    'Anxiety Disorders',
    'Chronic anticipatory dread, muscle tension, restlessness, irritability, mental fog, constant worst-case scenario overthinking.',
    'cannot stop worrying, constant impending doom, pit in my stomach, tension in neck and shoulders, overthinking every little detail, exhausted from worrying.',
    'Cognitive Behavioral Therapy (CBT), Progressive Muscle Relaxation (PMR), SSRIs/SNRIs under psychiatric evaluation, somatic mindfulness.',
    'AlertTriangle',
    'teal'
),
(
    'mdd',
    'Major Depressive Disorder (Depression)',
    'Persistent low mood, profound anhedonia, loss of vitality, and cognitive slowing lasting at least two weeks.',
    'DSM-5: 296.2x / ICD-11: 6A70',
    'Mood Disorders',
    'Severe sadness, loss of pleasure in all hobbies, unshakeable fatigue, feelings of worthlessness, slowed speech, appetite shifts.',
    'feel completely empty, zero motivation to get out of bed, showering feels like climbing Everest, nothing brings joy anymore, heavy numbness.',
    'Psychotherapy (CBT, Behavioral Activation), Antidepressant pharmacotherapy, structured daily routine, light therapy, crisis safety planning.',
    'Frown',
    'indigo'
),
(
    'bipolar',
    'Bipolar Disorder (Manic & Depressive Episodes)',
    'Dramatic shifts between periods of abnormally elevated mood/energy (mania/hypomania) and severe depressive crashes.',
    'DSM-5: 296.4x / ICD-11: 6A60',
    'Bipolar & Related Disorders',
    'Racing thoughts, grandiosity, sleeping 2 hours without fatigue, impulsive expenditures, followed by weeks of vegetative depression.',
    'I was on top of the world starting ten projects at once without sleeping, and now I crashed so hard I can barely move or speak.',
    'Mood stabilizers (Lithium, Lamotrigine), psychoeducation, Interpersonal and Social Rhythm Therapy (IPSRT), strict sleep scheduling.',
    'Zap',
    'purple'
),
(
    'ptsd',
    'Post-Traumatic Stress Disorder (PTSD)',
    'Maladaptive psychological response following exposure to traumatic events with intrusive memories and hyperarousal.',
    'DSM-5: 309.81 / ICD-11: 6B40',
    'Trauma & Stressor-Related Disorders',
    'Intrusive trauma flashbacks, severe nightmares, emotional detachment, exaggerated startle response, active avoidance of triggers.',
    'loud sounds make me flinch, vivid nightmares replay the incident every night, feeling constantly on guard, avoid driving near that road.',
    'Trauma-Focused CBT (TF-CBT), Eye Movement Desensitization and Reprocessing (EMDR), somatic grounding techniques.',
    'ShieldAlert',
    'amber'
),
(
    'ocd',
    'Obsessive-Compulsive Disorder (OCD)',
    'Recurrent distressing intrusive thoughts (obsessions) that drive repetitive ritualistic mental or physical acts (compulsions).',
    'DSM-5: 300.3 / ICD-11: 6B20',
    'Obsessive-Compulsive Disorders',
    'Intrusive contamination fears, symmetry needs, repetitive checking of locks/stoves, mental counting rituals, inability to tolerate doubt.',
    'I wash my hands until they bleed, locked the door 15 times before leaving, intrusive thoughts tell me terrible things will happen if I do not tap four times.',
    'Exposure and Response Prevention (ERP), specialized high-dose SSRIs, acceptance-based cognitive interventions.',
    'Repeat',
    'cyan'
),
(
    'panic',
    'Panic Disorder',
    'Recurrent unexpected panic attacks accompanied by overwhelming terror, autonomic surges, and persistent fear of future attacks.',
    'DSM-5: 300.01 / ICD-11: 6B01',
    'Anxiety Disorders',
    'Heart palpitations, chest tightness, dizziness, choking sensation, numbness in limbs, derealization, fear of dying or losing control.',
    'out of nowhere my heart began hammering at 160 bpm, could not catch breath, convinced I was having a heart attack and going to collapse.',
    'Interoceptive Exposure Therapy, diaphragmatic breathing retraining, CBT for catastrophic misinterpretations, short-term crisis protocol.',
    'Flame',
    'rose'
),
(
    'social_anxiety',
    'Social Anxiety Disorder (Social Phobia)',
    'Marked, persistent fear or anxiety regarding social or performance situations where the individual might be scrutinized by others.',
    'DSM-5: 300.23 / ICD-11: 6B04',
    'Anxiety Disorders',
    'Intense anticipatory dread before meetings, trembling or sweating when observed, avoidance of social gatherings, post-event rumination.',
    'terrified people are judging me, blush and freeze when called upon in class or work, canceled plans because being around people causes dread.',
    'Graded Social Exposure Therapy, cognitive reframing of negative self-evaluation, social skills group workshops, beta-blockers for performance anxiety.',
    'Users',
    'blue'
),
(
    'adhd',
    'Adult ADHD (Attention-Deficit / Hyperactivity)',
    'Persistent pattern of inattention, disorganization, hyperactivity, or impulsivity that interferes with executive functioning.',
    'DSM-5: 314.0x / ICD-11: 6A05',
    'Neurodevelopmental Disorders',
    'Chronic procrastination, hyperfocus followed by paralysis, losing essential belongings, emotional dysregulation, inability to organize workflow.',
    'my brain has 50 tabs open at once, struggle to finish tasks I started, jump from one project to another, lose my keys daily, easily distracted.',
    'Executive function coaching, ADHD behavioral strategies (body doubling, Pomodoro), stimulant or non-stimulant pharmacotherapy.',
    'Layers',
    'violet'
),
(
    'insomnia',
    'Insomnia & Sleep-Wake Disorder',
    'Chronic dissatisfaction with sleep quantity or quality, characterized by difficulty initiating or maintaining sleep with daytime impairment.',
    'DSM-5: 307.42 / ICD-11: 7A00',
    'Sleep-Wake Disorders',
    'Sleep onset latency >45 mins, middle-of-the-night awakenings, early morning awakening with inability to return to sleep, cognitive brain fog.',
    'lying in bed staring at the ceiling until 4 AM, brain refuses to shut down, wake up exhausted and dragging myself through the workday.',
    'Cognitive Behavioral Therapy for Insomnia (CBT-I), sleep restriction therapy, stimulus control, dark cool bedroom environment.',
    'Moon',
    'slate'
),
(
    'eating_disorder',
    'Eating Disorders (Anorexia / Bulimia / Binge)',
    'Persistent disturbance of eating or eating-related behavior leading to altered consumption and severe psychological distress.',
    'DSM-5: 307.5x / ICD-11: 6B80',
    'Feeding & Eating Disorders',
    'Intense fear of gaining weight, severe caloric restriction, binge-purge episodes, obsessive body checking, overwhelming guilt after meals.',
    'count every calorie obsessively, look in the mirror with hatred, feeling extreme guilt and self-loathing after eating a slice of bread.',
    'Multidisciplinary care (Physician, Clinical Dietitian, Psychotherapist), Enhanced CBT for Eating Disorders (CBT-E), Family-Based Treatment.',
    'HeartCrack',
    'pink'
),
(
    'burnout',
    'Occupational / Academic Burnout & Adjustment',
    'State of vital exhaustion and emotional depletion resulting from chronic, unmanaged workplace or academic stress.',
    'ICD-11: QD85 (Occupational Burnout) / DSM-5: 309.28',
    'Stress & Adjustment Syndromes',
    'Profound emotional fatigue, cynicism towards job/studies, feeling detached from achievements, sense of inefficacy and dread on Sunday evenings.',
    'dreading Monday morning, zero motivation for my job, working 14 hours a day and feeling empty, emotionally detached from colleagues and assignments.',
    'Workplace boundary setting, workload renegotiation, stress reduction interventions, structured decompression rituals, career counseling.',
    'BatteryLow',
    'amber'
),
(
    'borderline',
    'Borderline / Emotional Dysregulation Traits',
    'Pervasive pattern of instability in interpersonal relationships, self-image, and emotional states, accompanied by marked impulsivity.',
    'DSM-5: 301.83 / ICD-11: 6D10',
    'Personality & Emotional Regulation',
    'Frantic efforts to avoid perceived abandonment, splitting (idealization vs. devaluation), chronic feelings of emptiness, intense anger flares.',
    'if they take an hour to reply I feel they hate me and I spiral into panic, my emotions flip from intense love to total detachment in minutes.',
    'Dialectical Behavior Therapy (DBT: distress tolerance, emotion regulation), Mentalization-Based Therapy (MBT), interpersonal stabilization.',
    'Compass',
    'red'
);

-- =====================================================================
-- POPULATE SEED PREDICTIONS LOG (AUDIT RECORDS)
-- =====================================================================
INSERT INTO predictions_log 
(narrative, age_group, gender, symptom_duration, predicted_disorder, disorder_code, confidence, severity, differential_diagnosis, explainable_keywords, clinical_summary, crisis_detected, status, verified_label)
VALUES
(
    'I have been constantly worrying about every single thing at work and home. Even when nothing is wrong, I feel this deep tightness in my chest and my thoughts spin out of control predicting disaster.',
    '26-40',
    'Female',
    '6+ Months',
    'Generalized Anxiety Disorder (GAD)',
    'gad',
    0.874,
    'High',
    '[{"disorder": "Generalized Anxiety Disorder (GAD)", "confidence": 87.4}, {"disorder": "Panic Disorder", "confidence": 6.8}, {"disorder": "Insomnia & Sleep-Wake Disorders", "confidence": 3.2}, {"disorder": "Occupational / Academic Burnout & Adjustment Disorder", "confidence": 2.6}]',
    '["constantly worrying", "tightness in my chest", "thoughts spin out of control", "predicting disaster", "worrying about every single thing"]',
    'Patient exhibits hallmark cognitive distortions and autonomic hyperarousal consistent with chronic Generalized Anxiety Disorder.',
    0,
    'verified_correct',
    'Generalized Anxiety Disorder (GAD)'
),
(
    'Everything feels completely pointless lately. I have not been able to get out of bed until late afternoon, stopped cooking, stopped replying to friends. It is like an endless gray fog inside my mind.',
    '18-25',
    'Male',
    '1 - 6 Months',
    'Major Depressive Disorder (Depression)',
    'mdd',
    0.912,
    'High',
    '[{"disorder": "Major Depressive Disorder (Depression)", "confidence": 91.2}, {"disorder": "Occupational / Academic Burnout & Adjustment Disorder", "confidence": 4.5}, {"disorder": "Generalized Anxiety Disorder (GAD)", "confidence": 2.3}, {"disorder": "Insomnia & Sleep-Wake Disorders", "confidence": 2.0}]',
    '["completely pointless", "unable to get out of bed", "stopped replying to friends", "endless gray fog", "pointless lately"]',
    'Significant psychomotor retardation and anhedonia noted. Narrative strongly reflects acute major depressive symptom constellation.',
    0,
    'verified_correct',
    'Major Depressive Disorder (Depression)'
),
(
    'I wash my hands until the skin cracks and bleeds because if I touch a doorknob I am terrified I will spread a lethal infection. I have to check the stove dial exactly 12 times before leaving the house.',
    '18-25',
    'Non-binary',
    '6+ Months',
    'Obsessive-Compulsive Disorder (OCD)',
    'ocd',
    0.938,
    'High',
    '[{"disorder": "Obsessive-Compulsive Disorder (OCD)", "confidence": 93.8}, {"disorder": "Generalized Anxiety Disorder (GAD)", "confidence": 3.1}, {"disorder": "Panic Disorder", "confidence": 1.9}, {"disorder": "Social Anxiety Disorder (Social Phobia)", "confidence": 1.2}]',
    '["wash my hands", "cracks and bleeds", "terrified lethal infection", "check the stove", "exactly 12 times"]',
    'Clinical profile demonstrates both distressing contamination obsessions and repetitive neutralizing checking compulsions.',
    0,
    'verified_correct',
    'Obsessive-Compulsive Disorder (OCD)'
),
(
    'My mind has too many tabs open at once. I sit down to write my report and end up spending 4 hours researching mechanical keyboard switches. I keep misplacing my wallet, car keys, and phone every single day.',
    '26-40',
    'Male',
    '6+ Months',
    'Adult ADHD (Attention-Deficit / Hyperactivity)',
    'adhd',
    0.856,
    'Moderate',
    '[{"disorder": "Adult ADHD (Attention-Deficit / Hyperactivity)", "confidence": 85.6}, {"disorder": "Occupational / Academic Burnout & Adjustment Disorder", "confidence": 7.4}, {"disorder": "Generalized Anxiety Disorder (GAD)", "confidence": 4.8}, {"disorder": "Normal / Mentally Healthy (Baseline)", "confidence": 2.2}]',
    '["too many tabs open", "sit down to write report", "spending 4 hours", "misplacing my wallet", "keys and phone"]',
    'Prominent executive dysfunction marked by divergent distractibility, hyperfocus on task-irrelevant stimuli, and working memory lapses.',
    0,
    'verified_correct',
    'Adult ADHD (Attention-Deficit / Hyperactivity)'
),
(
    'I just feel so burned out from working 70 hours every week. My manager is demanding, Sunday evenings give me nausea, and I feel detached from my work achievements. But when I take time off, I recover well.',
    '26-40',
    'Female',
    '1 - 6 Months',
    'Occupational / Academic Burnout & Adjustment Disorder',
    'burnout',
    0.883,
    'Moderate',
    '[{"disorder": "Occupational / Academic Burnout & Adjustment Disorder", "confidence": 88.3}, {"disorder": "Major Depressive Disorder (Depression)", "confidence": 6.1}, {"disorder": "Generalized Anxiety Disorder (GAD)", "confidence": 4.0}, {"disorder": "Insomnia & Sleep-Wake Disorders", "confidence": 1.6}]',
    '["burned out", "working 70 hours", "Sunday evenings give me nausea", "detached from achievements", "manager is demanding"]',
    'Workplace exhaustion syndrome presenting with cynicism and sympathetic activation on anticipation of work cycle.',
    0,
    'verified_correct',
    'Occupational / Academic Burnout & Adjustment Disorder'
);

-- =====================================================================
-- POPULATE VERIFIED TRAINING DATA (ACTIVE LEARNING SEEDS)
-- =====================================================================
INSERT INTO verified_training_data
(narrative, disorder_label, disorder_code, is_corrected, original_prediction, confidence_at_verification, source, verified_by)
VALUES
(
    'I cannot turn off my brain at night. I constantly catastrophize about our mortgage, my kids future, and health tests, even when the doctors told me everything is fine.',
    'Generalized Anxiety Disorder (GAD)',
    'gad',
    0,
    'Generalized Anxiety Disorder (GAD)',
    0.892,
    'clinical_intake',
    'Dr. S. Nair, MD'
),
(
    'Getting out of bed takes hours. I have stopped eating properly and lost 5 kilos. The world has completely lost color and I feel entirely empty and hollow inside.',
    'Major Depressive Disorder (Depression)',
    'mdd',
    0,
    'Major Depressive Disorder (Depression)',
    0.925,
    'clinical_intake',
    'Dr. A. Sharma, MD'
),
(
    'Last week I slept 2 hours a night and wrote a 100-page screenplay, bought three guitars online, felt invincible. Today I can not bring myself to open the curtains and feel like garbage.',
    'Bipolar Disorder (Manic & Depressive Episodes)',
    'bipolar',
    0,
    'Bipolar Disorder (Manic & Depressive Episodes)',
    0.910,
    'clinical_intake',
    'Dr. S. Nair, MD'
),
(
    'Any backfire from a motorcycle makes me drop to the floor in cold sweat. I keep having flashbacks of the highway pileup and avoid taking the expressway entirely.',
    'Post-Traumatic Stress Disorder (PTSD)',
    'ptsd',
    0,
    'Post-Traumatic Stress Disorder (PTSD)',
    0.941,
    'clinical_intake',
    'Dr. P. Roy, PhD'
),
(
    'I wash my hands until raw because I fear microscopic germs will contaminate my family. I know it is irrational but the mental agony until I wash is unbearable.',
    'Obsessive-Compulsive Disorder (OCD)',
    'ocd',
    0,
    'Obsessive-Compulsive Disorder (OCD)',
    0.954,
    'clinical_intake',
    'Dr. S. Nair, MD'
),
(
    'I was sitting in a routine team meeting when my heart suddenly raced to 150 bpm, my vision tunneled, I could not breathe and felt certain I was dying on the spot.',
    'Panic Disorder',
    'panic',
    0,
    'Panic Disorder',
    0.928,
    'clinical_intake',
    'Dr. A. Sharma, MD'
),
(
    'I am terrified of presentations. When asked a simple question in front of more than two colleagues, my throat locks up, my face burns red, and I feel everyone is mocking me.',
    'Social Anxiety Disorder (Social Phobia)',
    'social_anxiety',
    0,
    'Social Anxiety Disorder (Social Phobia)',
    0.887,
    'clinical_intake',
    'Dr. P. Roy, PhD'
),
(
    'I have 15 unfinished side projects. I forget what someone said 30 seconds ago because my brain jumped to another thought. Time management feels physically impossible.',
    'Adult ADHD (Attention-Deficit / Hyperactivity)',
    'adhd',
    0,
    'Adult ADHD (Attention-Deficit / Hyperactivity)',
    0.893,
    'clinical_intake',
    'Dr. S. Nair, MD'
),
(
    'I lie in bed tossing and turning until 5 in the morning. My mind races about trivial things and the clock ticking amplifies my panic. By daytime I am a zombie.',
    'Insomnia & Sleep-Wake Disorder',
    'insomnia',
    0,
    'Insomnia & Sleep-Wake Disorder',
    0.902,
    'clinical_intake',
    'Dr. A. Sharma, MD'
),
(
    'I weigh every gram of food on a digital scale. If I eat even 50 calories over my rigid limit, I experience overwhelming guilt, panic, and urge to purge or starve tomorrow.',
    'Eating Disorders (Anorexia / Bulimia / Binge)',
    'eating_disorder',
    0,
    'Eating Disorders (Anorexia / Bulimia / Binge)',
    0.933,
    'clinical_intake',
    'Dr. P. Roy, PhD'
),
(
    'Working 14-hour shifts in consulting has left me a husk. I feel bitter, cynical towards clients, exhausted on weekends, and completely drained of creativity or empathy.',
    'Occupational / Academic Burnout & Adjustment',
    'burnout',
    0,
    'Occupational / Academic Burnout & Adjustment',
    0.898,
    'clinical_intake',
    'Dr. S. Nair, MD'
),
(
    'Whenever my partner takes more than ten minutes to text back, I convince myself they are abandoning me. My rage erupts, followed by pleading and sobbing in shame.',
    'Borderline / Emotional Dysregulation Traits',
    'borderline',
    0,
    'Borderline / Emotional Dysregulation Traits',
    0.915,
    'clinical_intake',
    'Dr. A. Sharma, MD'
),
(
    'Had a busy week with semester exams and project deliverables. Felt quite stressed on Wednesday, but after submitting yesterday and having dinner with roommates, feeling relaxed and ready for the weekend.',
    'Normal / Mentally Healthy (Baseline)',
    'healthy',
    0,
    'Normal / Mentally Healthy (Baseline)',
    0.942,
    'clinical_intake',
    'Dr. S. Nair, MD'
);

-- =====================================================================
-- SEED INITIAL RETRAINING LOG
-- =====================================================================
INSERT INTO retraining_logs (total_samples, verified_samples_added, train_accuracy, f1_macro, status, notes)
VALUES (3510, 13, 0.942, 0.938, 'completed', 'Initial baseline training on 3,500+ synthetic clinical corpus + verified intake records.');
