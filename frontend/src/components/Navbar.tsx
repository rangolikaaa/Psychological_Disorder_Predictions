"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Brain,
  Menu,
  X,
  ArrowRight,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/assess", label: "Assess" },
    { href: "/disorders", label: "Disorders" },
    { href: "/records", label: "Records" },
    { href: "/about", label: "About" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <header className="sticky top-0 z-50 bg-[var(--bg-canvas)]/90 backdrop-blur-md border-b border-[var(--border-subtle)] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Clean Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-[var(--brand-primary)] flex items-center justify-center text-[var(--bg-canvas)] shadow-xs group-hover:bg-[var(--brand-primary-hover)] transition-colors">
              <Brain className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-[var(--text-primary)] group-hover:text-[var(--brand-primary)] transition-colors">
              PsycheNarrative <span className="text-[var(--brand-primary)]">AI</span>
            </span>
          </Link>

          {/* Clean Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${active
                    ? "text-[var(--brand-primary-active)] bg-[var(--bg-tint)] font-semibold shadow-xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
                    }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Button with user design token */}
          <div className="hidden md:flex items-center">
            <Link
              href="/assess"
              className="btn btn-primary"
            >
              <span>Start Assessment</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              type="button"
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Clean Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 pt-2 pb-5 space-y-1 shadow-md">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${active
                  ? "bg-[var(--bg-tint)] text-[var(--brand-primary-active)] font-semibold"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
                  }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="pt-3">
            <Link
              href="/assess"
              onClick={() => setMobileMenuOpen(false)}
              className="btn btn-primary w-full"
            >
              <span>Start Assessment</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
