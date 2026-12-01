import Link from "next/link";
import { Brain, Heart, PhoneCall, ShieldAlert } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#232B28] text-slate-300 border-t border-[#313C38]">
      {/* Emergency Crisis Hotline Banner using user's Muted Terracotta Alert */}
      <div className="bg-[#3D2821] border-b border-[#523329] py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2.5 text-[#F0C5B8] text-xs sm:text-sm font-medium">
            <ShieldAlert className="w-4 h-4 text-[#D48972] shrink-0" />
            <span>In severe distress or experiencing thoughts of self-harm? Immediate confidential support is available 24/7.</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold">
            <a
              href="tel:14416"
              className="btn btn-crisis !py-1 !px-3 !text-xs !shadow-none"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Tele-MANAS: 14416
            </a>
            <a
              href="tel:18005990019"
              className="btn btn-crisis !py-1 !px-3 !text-xs !shadow-none"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Kiran Helpline: 1800-599-0019
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--brand-primary)] flex items-center justify-center text-[var(--bg-canvas)] shadow-xs">
                <Brain className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl text-white tracking-tight">
                PsycheNarrative <span className="text-[var(--accent-secondary)]">AI</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              An enterprise-grade, multi-tier NLP clinical decision-support platform designed to analyze unstructured patient narratives, predict 12+ DSM-5 / ICD-11 psychological conditions, compute differential diagnosis probabilities, and enable continuous active-learning retraining.
            </p>
            <div className="pt-2 flex items-center gap-3 text-xs text-slate-500">
              <span className="px-2 py-0.5 rounded bg-[#2D3733] text-[var(--bg-tint)] border border-[#3E4D47] font-mono">
                Next.js 14 App Router
              </span>
              <span className="px-2 py-0.5 rounded bg-[#2D3733] text-[var(--bg-tint)] border border-[#3E4D47] font-mono">
                PHP 8 PDO
              </span>
              <span className="px-2 py-0.5 rounded bg-[#2D3733] text-[var(--bg-tint)] border border-[#3E4D47] font-mono">
                Python FastAPI
              </span>
              <span className="px-2 py-0.5 rounded bg-[#2D3733] text-[var(--bg-tint)] border border-[#3E4D47] font-mono">
                MySQL 9
              </span>
            </div>
          </div>

          {/* Direct Navigation */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Application Modules
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-[var(--accent-secondary)] transition-colors">
                  Home & Overview
                </Link>
              </li>
              <li>
                <Link href="/assess" className="hover:text-[var(--accent-secondary)] transition-colors">
                  Interactive Assessment
                </Link>
              </li>
              <li>
                <Link href="/disorders" className="hover:text-[var(--accent-secondary)] transition-colors">
                  Psychological Conditions Catalog
                </Link>
              </li>
              <li>
                <Link href="/records" className="hover:text-[var(--accent-secondary)] transition-colors">
                  Verified Records & Retraining
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[var(--accent-secondary)] transition-colors">
                  System Architecture & Motivation
                </Link>
              </li>
            </ul>
          </div>

          {/* Clinical & Regulatory Notice */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Clinical Disclaimer
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              This application is built for research, clinical triage assistance, and educational evaluation. Model predictions represent statistical probability estimates and must be verified by a qualified psychiatrist or licensed clinical psychologist before making treatment decisions.
            </p>
            <div className="mt-4 pt-4 border-t border-[#313C38] flex items-center gap-1.5 text-xs text-slate-500">
              <Heart className="w-3.5 h-3.5 text-[var(--crisis-urgent)]" />
              <span>Prioritizing gentle, accessible mental healthcare.</span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#313C38] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Psychological Disorder Prediction from Patient Narratives. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="text-slate-400">Calibrated Multi-Class Ensemble NLP (LinearSVC + LR + MNB)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
