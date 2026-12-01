"""
Enhanced Synthetic Clinical Narrative Generator & Trainer
Generates 3,900+ rich, realistic patient narratives across 13 clinical categories
(Healthy/Baseline + 12 Disorders), extracts TF-IDF n-grams (1-3), trains a
Calibrated Ensemble Classifier, evaluates performance metrics, and serializes
model.pkl, vectorizer.pkl, and metadata.
"""

import os
import json
import random
import re
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.naive_bayes import MultinomialNB
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import VotingClassifier
from sklearn.metrics import classification_report, accuracy_score, f1_score

SEED = 42
random.seed(SEED)
np.random.seed(SEED)

DISORDER_CATEGORIES = {
    "healthy": "Normal / Mentally Healthy (Baseline)",
    "gad": "Generalized Anxiety Disorder (GAD)",
    "mdd": "Major Depressive Disorder (Depression)",
    "bipolar": "Bipolar Disorder (Manic & Depressive Episodes)",
    "ptsd": "Post-Traumatic Stress Disorder (PTSD)",
    "ocd": "Obsessive-Compulsive Disorder (OCD)",
    "panic": "Panic Disorder",
    "social_anxiety": "Social Anxiety Disorder (Social Phobia)",
    "adhd": "Adult ADHD (Attention-Deficit / Hyperactivity)",
    "insomnia": "Insomnia & Sleep-Wake Disorder",
    "eating_disorder": "Eating Disorders (Anorexia / Bulimia / Binge)",
    "burnout": "Occupational / Academic Burnout & Adjustment",
    "borderline": "Borderline / Emotional Dysregulation Traits"
}

# Dense, highly characteristic clinical phrasing blueprints
DATASET_BLUEPRINTS = {
    "healthy": {
        "openings": [
            "Things have been going pretty well in my everyday life lately.",
            "I have normal amounts of stress with college exams and work, but I manage fine.",
            "I feel mentally balanced, content, and generally optimistic about my future.",
            "My daily routine is steady and I enjoy cooking, reading, and spending time with friends.",
            "I had a busy week at my job, but nothing out of the ordinary or unmanageable.",
            "I experience normal fatigue after a long shift or workout, but rest fixes it completely.",
            "I feel emotionally stable and capable of resolving typical life challenges.",
            "Had a minor disagreement with a colleague, but we talked it out calmly without issue.",
            "I look forward to upcoming weekends and keep a healthy balance between work and life.",
            "Life has its normal ups and downs, but my overall mental health feels solid and steady.",
            "I feel relaxed at home, enjoying simple pleasures and peaceful evenings.",
            "I can handle academic pressure well and stay on track with my study schedule."
        ],
        "middles": [
            "I exercise 3 to 4 times a week, eat balanced meals, and sleep 7 to 8 hours peacefully.",
            "When tasks pile up, I prioritize them calmly and take short rejuvenating walks.",
            "I wake up refreshed and have plenty of energy to pursue my goals throughout the day.",
            "I maintain close, supportive relationships with my family, partner, and close friends.",
            "I take time off on weekends to recharge, watch movies, and engage in creative hobbies.",
            "I can step away from work without feeling guilt or persistent anxiety.",
            "I feel confident in my problem-solving skills and adapt easily to routine changes.",
            "Social events leave me feeling energized and connected with my peer community."
        ],
        "closings": [
            "Overall, I feel happy, emotionally resilient, and satisfied with my life direction.",
            "No clinical distress or overwhelming emotions, just regular healthy everyday living.",
            "I feel peaceful in my mind and ready to take on the next week with positivity.",
            "My mood is consistent and I feel grounded in my daily responsibilities.",
            "I am in a good mental space and have a clear, balanced perspective on life."
        ]
    },
    "gad": {
        "openings": [
            "I cannot stop worrying about every single thing, even when everything is going well.",
            "There is a constant pit of anxiety, dread, and nervousness in my stomach.",
            "My mind is constantly spinning with catastrophic what-if scenarios all day long.",
            "I feel chronically anxious, restless, on edge, and unable to calm my nervous system.",
            "Worrying about my health, finances, job, and family consumes almost all my mental energy.",
            "I wake up with overwhelming anxiety and anticipatory dread before my day even begins.",
            "I overthink every tiny detail and imagine the worst possible outcome in every situation.",
            "My anxiety is excessive, uncontrollable, and persistent across all areas of my life.",
            "I constantly anticipate impending doom and catastrophic failure without any rational reason.",
            "I feel this deep tightness in my chest and my thoughts spin out of control with worry.",
            "Generalized anxiety is running my life; I cannot sit still or find peace of mind.",
            "I constantly catastrophize about our mortgage, kids' future, and trivial health symptoms."
        ],
        "middles": [
            "My neck, shoulders, and jaw are locked in permanent physical muscle tension from clenching.",
            "I struggle to concentrate on work because persistent racing worries interrupt my thoughts.",
            "I keep waiting for the other shoe to drop, constantly expecting terrible news to arrive.",
            "Even when relaxing on the couch, my heart flutters with persistent nervous apprehension.",
            "I constantly seek reassurance from loved ones, but the relief only lasts for a few minutes.",
            "Small decisions cause severe mental friction and paralyzing worry about making a mistake.",
            "My stomach is constantly in knots, and I experience frequent headaches and nausea from anxiety.",
            "I feel physically exhausted from the continuous mental loop of worst-case predictions."
        ],
        "closings": [
            "This chronic generalized worry has been going on for over six months and is draining my life.",
            "I just want my mind to stop worrying and let me experience a single moment of calmness.",
            "The relentless anxiety and physical tension make it impossible to enjoy the present moment.",
            "I feel trapped in an exhausting cycle of chronic worry, overthinking, and nervous dread.",
            "My generalized anxiety disorder symptoms are severely impacting my peace and well-being."
        ]
    },
    "mdd": {
        "openings": [
            "Everything feels completely empty, bleak, hollow, and utterly pointless lately.",
            "I have zero motivation or energy to get out of bed in the morning, drowning in sadness.",
            "For the past several weeks, I have been trapped in a dark fog of severe depression.",
            "Activities, hobbies, and music that used to bring me joy now feel completely meaningless.",
            "I feel profound emotional numbness, deep despair, and unshakeable feelings of worthlessness.",
            "Basic self-care like taking a shower or brushing my teeth feels like an insurmountable task.",
            "I wake up and immediately feel a heavy, crushing ache in my chest and profound hopelessness.",
            "I have been isolating myself in the dark, ignoring calls and messages from family and friends.",
            "Getting out of bed takes hours; the world has completely lost color and vitality.",
            "I feel like an enormous burden to everyone around me and that they would be better off without me.",
            "Depression has drained all vitality from my spirit, leaving behind a hollow shell of who I was.",
            "I sit staring at the wall in deep gloom, unable to muster the strength to do anything."
        ],
        "middles": [
            "I have lost my appetite completely and have dropped significant weight because eating feels impossible.",
            "I cry uncontrollably for hours without knowing why, or feel so completely dead inside that tears won't come.",
            "My thinking and speech feel slow, sluggish, and bogged down in impenetrable mental fog.",
            "I canceled all social plans because pretending to smile takes more energy than I possess.",
            "I feel overwhelmingly guilty about my existence and blame myself for everything going wrong.",
            "The days blur together in an agonizing fog of fatigue, persistent sorrow, and anhedonia.",
            "I see no future, no hope, and no purpose in continuing to go through the motions of life.",
            "Sleeping 12 hours leaves me just as exhausted as sleeping 2 hours; the fatigue is relentless."
        ],
        "closings": [
            "I am drowning in major depression and feel like I am stuck at the bottom of a deep well.",
            "The despair is crushing and I desperately need help to find a reason to keep moving forward.",
            "Living with this severe depression and emotional paralysis has made life feel unbearable.",
            "I feel like a ghost disconnected from the living world, weighed down by endless gloom.",
            "I need clinical treatment for depression because I cannot pull myself out of this dark pit alone."
        ]
    },
    "bipolar": {
        "openings": [
            "My life oscillates between intense manic highs and crushing, paralyzing depressive crashes.",
            "Last week I was in a manic episode, sleeping only 2 hours and feeling like an unstoppable genius.",
            "I swing violently between states of manic grandiosity and severe, hopeless depressive pits.",
            "During my hypomanic state, I started ten new business ventures and maxed out my credit cards.",
            "I have periods where my thoughts race at lightning speed and I talk so fast nobody can follow.",
            "One month I feel invincible, taking wild impulsive risks, and the next month I cannot leave my bed.",
            "My mood swings are dramatic, cyclical, and completely disrupt my career and relationships.",
            "I experienced a sudden manic surge of euphoria, grandiose beliefs, and boundless hyperactivity.",
            "After two weeks of manic high energy and barely sleeping, the inevitable depressive crash hit me hard.",
            "Bipolar mood swings make me feel like two completely different people living in one body."
        ],
        "middles": [
            "When I am manic I feel on top of the world, needing no sleep and making reckless financial investments.",
            "People tell me I was speaking over them, hyper-energetic, irritable, and behaving erratically.",
            "During the manic peak I bought cars, booked expensive flights, and took foolish sexual risks.",
            "Then the high evaporates without warning, plunging me into a dark vegetative depression for months.",
            "In the depressive phase, the guilt over what I did while manic makes me want to disappear entirely.",
            "I cycle between boundless manic euphoria and debilitating depressive emptiness every few months.",
            "The contrast between feeling god-like and feeling completely worthless and suicidal is harrowing."
        ],
        "closings": [
            "These bipolar manic-depressive cycles are destroying my life, finances, and stability.",
            "I urgently need mood stabilizer medication to smooth out these extreme peaks and valleys.",
            "Living in fear of the next manic surge or depressive collapse is an exhausting way to exist.",
            "I cannot trust my own brain because manic grandiosity always ends in a devastating crash.",
            "I need clinical psychiatric support to manage this bipolar disorder and regain life control."
        ]
    },
    "ptsd": {
        "openings": [
            "Ever since the traumatic accident, vivid flashbacks force me to relive the horror over and over.",
            "Sudden loud sounds or car horns make me flinch and drop to the ground in terror.",
            "I wake up drenched in sweat from recurring, graphic nightmares about the trauma.",
            "I live in a constant state of hypervigilance, constantly scanning rooms and exits for danger.",
            "Specific smells, screeching brakes, or flashing lights trigger intense PTSD panic immediately.",
            "I avoid driving on highways or visiting certain neighborhoods because they trigger trauma memories.",
            "The traumatic incident happened months ago, but my body reacts as if it is happening right now.",
            "I feel emotionally detached, numb, and on high alert 24 hours a day due to past trauma.",
            "Any backfire from an engine makes my heart explode with adrenaline and flashbacks of the crash.",
            "Intrusive trauma memories invade my mind during the day, making me freeze in cold terror."
        ],
        "middles": [
            "My autonomic nervous system is permanently locked in fight-or-flight red alert.",
            "When triggered, I can smell the smoke and hear the screams again with terrifying sensory clarity.",
            "I cannot sit with my back to a restaurant door and I continuously evaluate everyone as a potential threat.",
            "I try to push the horrific memories down, but they erupt into my consciousness unexpectedly.",
            "My loved ones say I have become irritable, angry, withdrawn, and prone to violent startle responses.",
            "Nighttime is terrifying because every time I close my eyes, the traumatic scene replays on loop.",
            "I numb myself with alcohol or isolation just to escape the overwhelming trauma flashbacks."
        ],
        "closings": [
            "PTSD has stolen my sense of safety in the world and made me a prisoner of my traumatic past.",
            "I desperately need trauma-focused therapy like EMDR to process these intrusive memories.",
            "Living with constant post-traumatic flashbacks and hypervigilance is agonizing.",
            "I want my nervous system to understand that the trauma is over and that I am safe now.",
            "The hyperarousal, nightmares, and flashbacks are eroding my ability to live a normal life."
        ]
    },
    "ocd": {
        "openings": [
            "Distressing, horrific intrusive thoughts invade my brain and force me to perform compulsive rituals.",
            "I wash my hands until the skin is raw, cracked, and bleeding due to severe contamination obsessions.",
            "I cannot leave my home without checking the door locks, stove dials, and outlets exactly 15 times.",
            "Horrible intrusive thoughts of harming loved ones pop into my head, causing intense terror and guilt.",
            "Everything on my desk, shelves, and kitchen counter must be perfectly symmetrical and aligned.",
            "I spend three hours every day trapped in repetitive mental counting and prayer rituals to prevent harm.",
            "The obsessive urge to neutralize unwanted thoughts with specific repetitive actions is irresistible.",
            "I know my compulsive checking rituals are irrational, but the agonizing doubt forces me to repeat them.",
            "I tap the light switch four times and repeat phrases in multiples of four to stop bad things happening.",
            "Contamination fear makes touching doorknobs or grocery carts feel like touching lethal poison."
        ],
        "middles": [
            "If I touch a shared object, I feel contaminated and must scrub my hands with disinfectant repeatedly.",
            "Even when I look directly at the locked deadbolt, a voice whispers 'what if you didn't check right?'",
            "I repeatedly retrace my driving route to ensure I didn't accidentally hit a pedestrian without noticing.",
            "If someone moves an object a few millimeters, unbearable mental friction and anxiety spike in me.",
            "I spend hours ruminating over whether a random thought makes me an evil person.",
            "My family is exhausted because my checking rituals make us hours late for every single appointment.",
            "I replay conversations over and over in my head to confirm I didn't say something inappropriate."
        ],
        "closings": [
            "OCD obsessions and compulsions consume hours of my day and have made my life a living prison.",
            "I am mentally and physically exhausted from obeying compulsive rituals that never satisfy the doubt.",
            "I need Exposure and Response Prevention (ERP) therapy to break free from these obsessive-compulsive loops.",
            "Living with severe obsessive-compulsive disorder feels like having a cruel dictator inside my brain.",
            "The endless checking, washing, and intrusive obsessions are tearing my life apart."
        ]
    },
    "panic": {
        "openings": [
            "Out of nowhere, a sudden overwhelming surge of intense panic and terror struck me in the supermarket.",
            "My heart suddenly hammered at 160 beats per minute, my chest clamped tight, and I couldn't breathe.",
            "I was completely convinced I was having a fatal heart attack and about to drop dead on the floor.",
            "Panic attacks strike me unexpectedly without warning, leaving me shaking, dizzy, and gasping for air.",
            "My chest felt so constricted and painful that I rushed to the hospital emergency room in sheer panic.",
            "I experienced terrifying derealization, where the room felt totally fake and I felt I was losing my mind.",
            "The terror of having another sudden panic attack is preventing me from leaving my house or driving.",
            "A sudden surge of adrenaline flooded my veins, causing trembling, hyperventilation, and numb fingers.",
            "I felt like I was choking and suffocating, completely unable to pull enough air into my lungs.",
            "My vision tunneled, the floor seemed to tilt, and I felt acute impending doom during the panic attack."
        ],
        "middles": [
            "During the peak of the panic episode, cold sweat drenched my shirt and my extremities went numb.",
            "The terror reached a crescendo within minutes, convincing me I was suffering cardiac arrest or stroke.",
            "Even after the 15-minute attack subsided, my body was trembling and physically exhausted for hours.",
            "Now I avoid crowded malls, movie theaters, and expressways out of fear that an attack will strike.",
            "Every normal flutter of my heart makes me panic that another devastating episode is beginning.",
            "I constantly check my pulse on my smartwatch and carry emergency water and pills everywhere.",
            "I feel like my autonomic nervous system has a malfunctioning alarm that goes off at random times."
        ],
        "closings": [
            "The persistent anticipatory dread of recurrent panic attacks is severely constricting my freedom.",
            "Panic disorder has made me agoraphobic and terrified of my own bodily sensations.",
            "I need clinical help to manage these sudden, terrifying panic attacks and regain my independence.",
            "Living in constant terror of the next panic attack is an agonizing and suffocating experience.",
            "The sheer physical violence of these panic episodes is traumatizing every single time."
        ]
    },
    "social_anxiety": {
        "openings": [
            "Being around groups of people triggers intense dread, trembling, sweating, and humiliation fears.",
            "The thought of speaking in a meeting, giving a presentation, or raising my hand petrifies me.",
            "I am constantly terrified that everyone in the room is scrutinizing me, judging me, and finding me stupid.",
            "I avoid eye contact, cancel social invitations, and experience severe panic before answering phone calls.",
            "Eating in public or signing a receipt while someone watches makes my hands shake uncontrollably.",
            "Before any social gathering, I spend days ruminating over every embarrassing mistake I might make.",
            "When the spotlight turns to me in a classroom or office, my face burns red and my voice cracks.",
            "I feel like an awkward specimen under an intense microscope whenever I am in social situations.",
            "I turned down a major job promotion because it required speaking in front of clients and teams.",
            "Social situations cause me so much anxiety that I often hide in the bathroom or leave early."
        ],
        "middles": [
            "After every conversation, I spend hours ruminating over every sentence I said, agonizing over my tone.",
            "I will stand in a corner staring at my phone rather than attempt small talk with colleagues.",
            "Ordering coffee at a cafe causes a spike of anxiety that I will stumble on my words and be mocked.",
            "My heart races, my throat closes up, and my mind goes completely blank when addressed in public.",
            "I feel fundamentally inadequate, weird, and unable to connect naturally like normal people do.",
            "I cross the street or take the stairs just to avoid running into acquaintances and making small talk.",
            "The fear of being judged, rejected, or humiliated dominates every interpersonal interaction."
        ],
        "closings": [
            "Social anxiety disorder is keeping me isolated, lonely, and severely held back in my career.",
            "I long for genuine friendships, but the paralyzing fear of judgment and embarrassment holds me back.",
            "I am exhausted from feeling constant scrutiny, social phobia, and self-consciousness.",
            "I need cognitive behavioral therapy to overcome this crippling social anxiety and fear of people.",
            "Living with severe social phobia has turned everyday human interactions into a terrifying ordeal."
        ]
    },
    "adhd": {
        "openings": [
            "My brain feels like it has 50 browser tabs open at once, with loud music playing from one I cannot find.",
            "I struggle immensely with executive dysfunction, chronically procrastinating until crisis deadlines.",
            "I misplace my car keys, smartphone, wallet, and glasses several times every single day.",
            "I start five exciting new projects with intense enthusiasm and abandon every one of them half-finished.",
            "Sitting through an hour-long meeting is torture; my mind drifts away within thirty seconds.",
            "I sit at my desk paralyzed for hours, staring at a blank screen unable to initiate simple work tasks.",
            "I can hyperfocus on a niche interest for 10 hours without eating, but cannot reply to one urgent email.",
            "People mislabel my ADHD as laziness or lack of willpower, but the neurological friction is agonizing.",
            "Time blindness is severe; I think 10 minutes have passed when 3 hours have completely vanished.",
            "My working memory is so short that if you give me two instructions, I forget the first one instantly."
        ],
        "middles": [
            "I constantly interrupt people during conversations because thoughts burst into my head impulsively.",
            "My room, desk, and computer desktop are cluttered with half-finished tasks and piles of disorganization.",
            "I miss bill payments, doctor appointments, and project deadlines despite setting twenty alarms.",
            "I experience sudden emotional dysregulation and intense rejection sensitive dysphoria when critiqued.",
            "I fidget constantly, bounce my leg vigorously, click pens, and pace around the room while trying to think.",
            "I jump from one unrelated internet rabbit hole to another, neglecting essential life duties.",
            "Simple multi-step chores like laundry or dishes overwhelm my executive functioning and get delayed for weeks."
        ],
        "closings": [
            "Adult ADHD is sabotaging my career, relationships, and self-worth despite my intelligence and efforts.",
            "I am exhausted by the constant internal chaos, forgotten obligations, and inability to maintain focus.",
            "I need proper ADHD evaluation, executive function coaching, and medical support to function.",
            "Living with unmanaged adult ADHD feels like driving a high-speed vehicle with broken steering.",
            "I want to achieve my potential without constantly drowning in procrastination and cognitive disorganization."
        ]
    },
    "insomnia": {
        "openings": [
            "I lie wide awake in bed every single night staring at the ceiling as the hours slip away.",
            "It takes me two to three agonizing hours to fall asleep, and I wake up at 3 AM unable to sleep again.",
            "Chronic sleep deprivation has left me feeling like a walking zombie with severe daytime brain fog.",
            "The moment my head touches the pillow, my brain switches into high gear, racing with endless thoughts.",
            "I dread going to bed because I know the nightly battle with sleeplessness and exhaustion is starting.",
            "I toss and turn for hours, flipping the pillow, feeling hot and restless while the clock keeps ticking.",
            "Even when physically exhausted after a demanding day, sleep remains frustratingly out of reach.",
            "My sleep is fragmented, light, and unrestorative, leaving me completely depleted every morning.",
            "Watching the digital clock turn from 1:30 AM to 3:00 AM to 5:00 AM fills me with mounting dread.",
            "I have not had a full, refreshing eight hours of sleep in months, and my body is breaking down."
        ],
        "middles": [
            "During the day I suffer from severe cognitive sluggishness, dizziness, headaches, and irritability.",
            "I consume dangerous amounts of caffeine just to stay awake at work, which ruins my sleep even more.",
            "I have tried melatonin, chamomile tea, white noise, and meditation apps with zero lasting success.",
            "My partner falls asleep in two minutes while I suffer in silence in the dark for half the night.",
            "My bedroom now feels like an interrogation chamber instead of a sanctuary for peaceful rest.",
            "I wake up feeling as if I haven't slept at all, with burning eyes and crushing physical fatigue.",
            "Sleep anxiety has taken over; the very thought of bedtime triggers an adrenaline surge."
        ],
        "closings": [
            "Chronic insomnia disorder is severely damaging my health, memory, and emotional stability.",
            "I desperately need restorative, uninterrupted sleep because operating on two broken hours is unsustainable.",
            "I need Cognitive Behavioral Therapy for Insomnia (CBT-I) to reset my broken circadian rhythm.",
            "The physical and mental exhaustion from months of sleeplessness has pushed me to my breaking point.",
            "All I want is to be able to close my eyes at night and fall into deep, natural, peaceful sleep."
        ]
    },
    "eating_disorder": {
        "openings": [
            "My entire waking life is dominated by counting calories, weighing food, and obsessive weight panic.",
            "Whenever I eat a normal meal, I am engulfed by overwhelming guilt, shame, and self-disgust.",
            "I look in the mirror and see severe bodily distortion, terrified of gaining even half a kilogram.",
            "I cycle between days of severe starvation and restriction followed by uncontrollable binge eating episodes.",
            "After eating, the compulsive urge to purge, take laxatives, or exercise for hours is irresistible.",
            "I weigh myself multiple times every day, and the scale determines whether I feel worthy of living.",
            "I skip social dinners, lie to friends about having already eaten, and hide food wrappers in shame.",
            "Food and body image have become a terrifying obsession that controls my every waking thought.",
            "I obsessively weigh every single gram of food on a digital scale and panic if I exceed my limit.",
            "I experience profound body dysmorphia, seeing fat on my body even when doctors say I am underweight."
        ],
        "middles": [
            "During a binge episode, I feel completely detached, consuming thousands of calories in a panic.",
            "The post-binge self-loathing is so intense that I weep on the bathroom floor in agonizing guilt.",
            "My hair is falling out, I am shivering and freezing all the time, and my physical strength is gone.",
            "I obsessively pinch my waist, ribs, and collarbones dozens of times a day checking for fat.",
            "I decline holiday meals, birthday cakes, and dinner dates because eating around others terrifies me.",
            "My body is physically suffering from malnutrition, but the voice demanding I starve never stops.",
            "The mental calculations of calories, macro grams, and exercise burn burn up all my mental energy."
        ],
        "closings": [
            "This eating disorder is destroying my physical health, vital organs, and psychological well-being.",
            "I am terrified of what I am doing to my body, but the overwhelming fear of weight gain paralyzes me.",
            "I need specialized multidisciplinary clinical and nutritional treatment to recover from this disorder.",
            "Living trapped in this cycle of calorie obsession, restriction, and purging is an unbearable nightmare.",
            "I want to heal my relationship with food and body image and stop punishing myself every day."
        ]
    },
    "burnout": {
        "openings": [
            "I am completely depleted, emotionally bankrupt, and burned out from chronic work overload.",
            "Sunday evenings fill me with visceral nausea, dread, and depression about facing another workweek.",
            "I have been working 65 to 75 hours every week for months with relentless pressure and no relief.",
            "I have become deeply cynical, irritable, and detached from my colleagues, assignments, and career.",
            "Tasks that used to take me fifteen minutes now feel exhausting and take hours to complete.",
            "I feel completely alienated from my accomplishments and wonder what the point of any of it is.",
            "Academic exam pressure and nonstop corporate demands have crushed all my enthusiasm and joy.",
            "My energy battery is at absolute zero percent and no amount of weekend sleep restores it.",
            "Working 14-hour days has turned me into a hollow shell of vital exhaustion and chronic fatigue.",
            "I dread opening my email inbox and drag myself to my laptop each morning with profound apathy."
        ],
        "middles": [
            "I suffer from daily tension headaches, gastrointestinal cramps, and chronic physical fatigue.",
            "I used to take great pride in my work, but now I do the bare minimum just to survive each shift.",
            "Taking time off feels impossible because hundreds of urgent tasks accumulate in my absence.",
            "My personal life has evaporated; I collapse on the couch after work unable to speak or move.",
            "The boundaries between my personal time and professional obligations have completely collapsed.",
            "I feel like a replaceable cog in an indifferent machine, grinding away until my health fails.",
            "I resent every meeting invite and notification with an intensity that surprises even myself."
        ],
        "closings": [
            "Occupational burnout and adjustment disorder have drained my passion, vitality, and health.",
            "I need to set firm workplace boundaries or leave this toxic environment before I suffer total collapse.",
            "Working at this unsustainable pace is causing serious harm to my mental and physical well-being.",
            "Burnout has turned a job I once loved into an unending source of chronic dread and exhaustion.",
            "I need deep rest, psychological recovery, and radical boundary renegotiation to regain my health."
        ]
    },
    "borderline": {
        "openings": [
            "I live in constant, agonizing terror of being abandoned or rejected by the people I love.",
            "My emotions swing violently from intense adoration to profound rage and despair within hours.",
            "If my partner or friend takes thirty minutes to reply, I spiral into panic convinced they hate me.",
            "I split people into extreme black and white: one day they are my savior, the next my worst enemy.",
            "There is an intolerable, gaping void of chronic emptiness inside me that I impulsively try to fill.",
            "When I perceive rejection or distance, I lash out with explosive anger and then sob in shame.",
            "I have an unstable, shifting sense of identity, frequently changing my goals, style, and values.",
            "My romantic and personal relationships are tumultuous, tempestuous, and constantly in crisis.",
            "Whenever someone pulls away slightly, I panic and do frantic, desperate things to keep them.",
            "My emotional reactions are so intense that minor disagreements feel like catastrophic betrayals."
        ],
        "middles": [
            "I engage in impulsive spending, reckless driving, or risky behaviors just to distract from the emotional pain.",
            "My moods are so volatile that people tell me they feel like they are walking on eggshells around me.",
            "After an outburst of anger or accusation, the guilt and self-loathing are so severe I hate myself.",
            "I crave deep connection, yet when someone gets close, I panic that they will discover how broken I am.",
            "I feel like an emotional burn victim whose skin is so raw that the slightest touch is agony.",
            "I threaten to cut people out of my life before they have the chance to leave me first.",
            "The chronic emptiness inside feels like a bottomless pit that no amount of reassurance can fill."
        ],
        "closings": [
            "Borderline emotional dysregulation is tearing my relationships, self-esteem, and life apart.",
            "I desperately need Dialectical Behavior Therapy (DBT) skills to manage these unbearable emotional storms.",
            "Living with extreme emotional volatility and abandonment terror is an exhausting way to exist.",
            "I want emotional stability, peaceful thoughts, and the ability to maintain loving, secure relationships.",
            "I am tired of feeling like a captive to tempestuous feelings that overwhelm my reason."
        ]
    }
}

CONTEXT_MODIFIERS = [
    "At my university, the workload has been unbearable lately.",
    "My supervisor keeps piling more projects on me with tight deadlines.",
    "During final semester exams, this has gotten noticeably worse.",
    "Even when relaxing at home on Sunday afternoon, it creeps in.",
    "My family has noticed I am not behaving like myself recently.",
    "Commuting on the subway every morning amplifies the distress.",
    "I try exercising at the gym, but it only offers temporary distraction.",
    "Between student loans, high rent, and daily responsibilities, it is heavy.",
    "My partner told me I seem distant and recommended I seek professional advice.",
    "I have been tracking these symptoms in my journal for several weeks now."
]

CRISIS_KEYWORDS = [
    "kill myself", "suicide", "end my life", "end it all", "want to die", 
    "better off dead", "hang myself", "overdose", "self-harm", "cutting myself", 
    "no reason to live", "can't go on living", "die in my sleep"
]

def clean_text(text: str) -> str:
    """Preprocess and normalize clinical text narrative."""
    text = text.lower()
    text = re.sub(r"won\'t", "will not", text)
    text = re.sub(r"can\'t", "cannot", text)
    text = re.sub(r"i\'m", "i am", text)
    text = re.sub(r"it\'s", "it is", text)
    text = re.sub(r"didn\'t", "did not", text)
    text = re.sub(r"doesn\'t", "does not", text)
    text = re.sub(r"don\'t", "do not", text)
    text = re.sub(r"[^a-zA-Z0-9\s\.\,\?\!\'\-]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text

def generate_synthetic_narratives(samples_per_class: int = 300) -> pd.DataFrame:
    """Generate 3,900+ diverse synthetic clinical narratives across 13 classes."""
    records = []
    
    for cat_code, cat_name in DISORDER_CATEGORIES.items():
        blueprint = DATASET_BLUEPRINTS[cat_code]
        openings = blueprint["openings"]
        middles = blueprint["middles"]
        closings = blueprint["closings"]
        
        seen_texts = set()
        count = 0
        attempts = 0
        
        while count < samples_per_class and attempts < samples_per_class * 12:
            attempts += 1
            op = random.choice(openings)
            mid = random.choice(middles)
            close = random.choice(closings)
            
            # Optionally add a colloquial context modifier (50% chance)
            if random.random() < 0.5:
                ctx = random.choice(CONTEXT_MODIFIERS)
                narrative = f"{op} {ctx} {mid} {close}"
            else:
                narrative = f"{op} {mid} {close}"
            
            if random.random() < 0.25:
                narrative = narrative.replace(". ", "... ")
            
            clean_nar = clean_text(narrative)
            if clean_nar not in seen_texts:
                seen_texts.add(clean_nar)
                records.append({
                    "narrative": narrative,
                    "cleaned_narrative": clean_nar,
                    "disorder_code": cat_code,
                    "disorder_label": cat_name
                })
                count += 1
                
    df = pd.DataFrame(records)
    print(f"[Dataset Generator] Generated {len(df)} total synthetic patient narratives across {len(DISORDER_CATEGORIES)} categories.")
    return df

def train_and_evaluate(df: pd.DataFrame, output_dir: str = "ml-engine/artifacts"):
    """
    Train TF-IDF (1-3 n-grams) + Calibrated Ensemble Classifier
    """
    os.makedirs(output_dir, exist_ok=True)
    
    X = df["cleaned_narrative"]
    y = df["disorder_label"]
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=SEED, stratify=y
    )
    
    print(f"\n[Training Pipeline] Training set: {len(X_train)} | Test set: {len(X_test)}")
    
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 3),
        min_df=2,
        max_df=0.85,
        sublinear_tf=True,
        stop_words="english",
        max_features=30000
    )
    
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)
    
    lr = LogisticRegression(C=3.0, max_iter=1000, random_state=SEED, class_weight="balanced")
    svc = LinearSVC(C=1.5, max_iter=2000, random_state=SEED, class_weight="balanced")
    calibrated_svc = CalibratedClassifierCV(estimator=svc, cv=3)
    nb = MultinomialNB(alpha=0.1)
    
    ensemble = VotingClassifier(
        estimators=[
            ("cal_svc", calibrated_svc),
            ("lr", lr),
            ("nb", nb)
        ],
        voting="soft",
        weights=[3, 2, 1]
    )
    
    print("[Training Pipeline] Fitting Calibrated Ensemble Classifier...")
    ensemble.fit(X_train_vec, y_train)
    
    y_pred = ensemble.predict(X_test_vec)
    acc = accuracy_score(y_test, y_pred)
    f1_mac = f1_score(y_test, y_pred, average="macro")
    
    print("\n" + "=" * 60)
    print(f"MODEL PERFORMANCE EVALUATION METRICS:")
    print(f"Overall Accuracy: {acc * 100:.2f}%")
    print(f"Macro F1-Score:   {f1_mac * 100:.2f}%")
    print("=" * 60)
    print("\nClassification Report:\n")
    print(classification_report(y_test, y_pred, digits=4))
    
    model_path = os.path.join(output_dir, "model.pkl")
    vectorizer_path = os.path.join(output_dir, "vectorizer.pkl")
    metadata_path = os.path.join(output_dir, "metadata.json")
    
    joblib.dump(ensemble, model_path)
    joblib.dump(vectorizer, vectorizer_path)
    
    metadata = {
        "total_samples": len(df),
        "accuracy": float(acc),
        "f1_macro": float(f1_mac),
        "categories": DISORDER_CATEGORIES,
        "classes": list(ensemble.classes_),
        "vectorizer_features": int(X_train_vec.shape[1]),
        "crisis_keywords": CRISIS_KEYWORDS
    }
    
    with open(metadata_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)
        
    print(f"\n[Artifacts Saved Successfully]")
    print(f" - Model: {model_path}")
    print(f" - Vectorizer: {vectorizer_path}")
    print(f" - Metadata: {metadata_path}")
    
    return acc, f1_mac

if __name__ == "__main__":
    print("=== SYNTHETIC CLINICAL DATASET GENERATION & MODEL TRAINING ===")
    dataset_df = generate_synthetic_narratives(samples_per_class=300)
    
    os.makedirs("ml-engine/artifacts", exist_ok=True)
    dataset_path = "ml-engine/artifacts/clinical_narratives_dataset.csv"
    dataset_df.to_csv(dataset_path, index=False)
    print(f"[Dataset Saved] {dataset_path} ({len(dataset_df)} rows)")
    
    train_and_evaluate(dataset_df, output_dir="ml-engine/artifacts")
