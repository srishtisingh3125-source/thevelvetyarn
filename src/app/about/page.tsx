"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Feather, Heart, ShieldCheck, Sparkles } from "lucide-react";
import Header from "@/components/Header";
import { SOCIAL_LINKS, SUPPORT_EMAIL } from "@/lib/supabase";

const MANIFESTO_TEXT =
  "Trading a conventional boardroom path for an enduring craft—bringing the quiet luxury of handmade art into everyday living.";

const PILLARS = [
  {
    icon: Sparkles,
    color: "text-[#c88a2e]",
    bg: "bg-[#fbf4e6] border-[#ead8b4]",
    title: "Slow Luxury, Modern Form",
    body: "Heirloom crochet artistry reimagined for contemporary wardrobes, serene living spaces, and unforgettable gifting—where craftsmanship meets timeless design.",
  },
  {
    icon: Feather,
    color: "text-[#9f2b4e]",
    bg: "bg-[#fdf2f5] border-[#ebd0d9]",
    title: "Small-Batch Intentionality",
    body: "No assembly lines or mass shortcuts. Every bouquet, silhouette, and home accent is shaped stitch by stitch with plush, thoughtfully chosen yarns.",
  },
  {
    icon: ShieldCheck,
    color: "text-[#4a6b5d]",
    bg: "bg-[#eef4f1] border-[#cde0d6]",
    title: "Refined Experience & Trust",
    body: "Curated presentation, insured 7–9 day Shiprocket dispatch across India, and a transparent 7-day refund window crafted around complete peace of mind.",
  },
] as const;

const HIGHLIGHTS = [
  { value: "30K+", label: "Community & Admirers" },
  { value: "100%", label: "Hand-Crafted in India" },
  { value: "4", label: "Signature Collections" },
  { value: "7–9 Days", label: "Tracked Pan-India Dispatch" },
] as const;

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      } ${className}`}
    >
      {children}
    </div>
  );
}

function InstagramMark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YouTubeMark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className}>
      <rect x="2.5" y="5" width="19" height="14" rx="4" />
      <path d="M10 9.5L15 12L10 14.5V9.5Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function AboutPage() {
  const [heroReady, setHeroReady] = useState(false);
  const [typed, setTyped] = useState("");
  const [typingDone, setTypingDone] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setHeroReady(true));

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setTyped(MANIFESTO_TEXT);
      setTypingDone(true);
      return () => cancelAnimationFrame(frame);
    }

    let index = 0;
    const startTimer = setTimeout(() => {
      const interval = setInterval(() => {
        index += 1;
        setTyped(MANIFESTO_TEXT.slice(0, index));
        if (index >= MANIFESTO_TEXT.length) {
          clearInterval(interval);
          setTypingDone(true);
        }
      }, 24);
      return () => clearInterval(interval);
    }, 350);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(startTimer);
    };
  }, []);

  return (
    <main className="min-h-screen velvet-atelier-bg text-[#1e1619] atelier-scroll-pad">
      <style>{`
        @keyframes tvyDrawYarn {
          from { stroke-dashoffset: 320; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes tvyCursorBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        .tvy-yarn-draw {
          stroke-dasharray: 320;
          stroke-dashoffset: 320;
          animation: tvyDrawYarn 1.8s cubic-bezier(0.22, 1, 0.36, 1) 0.25s forwards;
        }
        .tvy-cursor {
          animation: tvyCursorBlink 0.9s step-end infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .tvy-yarn-draw {
            stroke-dashoffset: 0;
            animation: none;
          }
          .tvy-cursor {
            display: none;
          }
        }
      `}</style>

      <Header showBack backHref="/" />

      <div className="max-w-3xl mx-auto px-0 sm:px-5 pt-0 sm:pt-6 pb-10 space-y-6 sm:space-y-8">
        {/* Editorial Hero Banner */}
        <section className="relative w-full aspect-[16/9] overflow-hidden sm:rounded-[28px] bg-[#f7f2ea] border-b border-[#ead8d2] sm:border shadow-[0_18px_45px_-28px_rgba(43,20,29,0.35)]">
          <Image
            src="/landing/about-founder.jpg"
            alt="About Brand & Founder — Srishti Singh, The Velvet Yarn"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className={`object-cover transition-transform duration-[1400ms] ease-out ${
              heroReady ? "scale-100" : "scale-105"
            }`}
          />
        </section>

        <div className="px-4 sm:px-0 space-y-6 sm:space-y-8">
          {/* Opening Typewriter Manifesto */}
          <section className="silk-card rounded-[28px] px-5 py-7 sm:px-8 sm:py-9 text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fdf2f5] border border-[#ebd0d9] text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9f2b4e]">
              <Award className="w-3.5 h-3.5 text-[#c88a2e]" strokeWidth={1.9} />
              The Atelier · Founded by Srishti Singh
            </div>

            <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#1e1619] leading-tight">
              The Velvet Yarn
            </h1>

            {/* Animated single-strand yarn divider */}
            <svg
              viewBox="0 0 260 18"
              className="w-44 h-4 mx-auto"
              aria-hidden="true"
            >
              <path
                d="M4 9 C28 1, 52 17, 76 9 C100 1, 124 17, 148 9 C172 1, 196 17, 220 9 C236 4, 248 9, 256 9"
                fill="none"
                stroke="#9f2b4e"
                strokeWidth="2"
                strokeLinecap="round"
                className="tvy-yarn-draw"
              />
            </svg>

            <div className="relative min-h-[76px] sm:min-h-[60px] flex items-center justify-center">
              <p
                aria-label={MANIFESTO_TEXT}
                className="text-base sm:text-lg font-serif italic text-[#4a3940] leading-relaxed max-w-xl"
              >
                &ldquo;{typed}
                <span
                  aria-hidden="true"
                  className={`inline-block w-[1.5px] h-4 bg-[#9f2b4e] align-middle ml-0.5 ${
                    typingDone ? "opacity-0 transition-opacity duration-500" : "tvy-cursor"
                  }`}
                />
                {typingDone ? "\u201D" : ""}
              </p>
            </div>
          </section>

          {/* Chapter I — The Founder's Leap */}
          <Reveal>
            <section className="silk-card rounded-[28px] p-6 sm:p-8 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#9f2b4e]">
                Chapter I · The Founder
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1e1619] leading-snug">
                Choosing Conviction Over Convention
              </h2>
              <div className="space-y-4 text-[15px] sm:text-base text-[#3d2f35] leading-relaxed">
                <p>
                  Some decisions appear unconventional on paper yet feel unmistakable in
                  spirit. When{" "}
                  <strong className="font-bold text-[#1e1619]">Srishti Singh</strong> chose to
                  decline an IIM opportunity, she was not stepping away from ambition—she was
                  redefining it.
                </p>
                <p>
                  While the world urged a predictable corporate trajectory, she saw something
                  far more enduring: in an era dominated by mass-produced uniformity, people
                  still crave the warmth, soul, and distinction of true craftsmanship. Determined
                  to honor her dream, she founded{" "}
                  <strong className="font-bold text-[#1e1619]">The Velvet Yarn</strong> to
                  elevate handmade art and crochet into a refined luxury experience.
                </p>
                <p>
                  What began as a quiet devotion to yarn, texture, and form has grown into a
                  contemporary Indian atelier—celebrating patience over speed, individuality
                  over templates, and artistry that lingers long after it is unwrapped.
                </p>
              </div>
            </section>
          </Reveal>

          {/* Editorial Pull-Quote */}
          <Reveal delay={80}>
            <section className="rounded-[28px] bg-[#2b1820] text-[#fdf7f8] px-6 py-8 sm:px-9 sm:py-10 text-center shadow-[0_20px_45px_-26px_rgba(30,22,25,0.55)] relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 20% 20%, #d4885a 0%, transparent 48%), radial-gradient(circle at 80% 80%, #9f2b4e 0%, transparent 50%)",
                }}
              />
              <div className="relative z-10 space-y-4">
                <Heart
                  className="w-5 h-5 text-[#e6b3a1] mx-auto"
                  strokeWidth={1.7}
                />
                <blockquote className="text-xl sm:text-2xl font-serif italic leading-relaxed text-[#fff9fa]">
                  &ldquo;True luxury is not measured by haste or volume—it lives in the hours of
                  care woven quietly into every piece made by human hands.&rdquo;
                </blockquote>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#e6d2cb] font-semibold pt-1">
                  — Srishti Singh · Founder, The Velvet Yarn
                </p>
              </div>
            </section>
          </Reveal>

          {/* Chapter II — Brand Ethos */}
          <section className="space-y-4">
            <Reveal>
              <div className="px-1 space-y-1">
                <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#9f2b4e]">
                  Chapter II · The Craft
                </p>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1e1619]">
                  What Defines The Atelier
                </h2>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-3">
              {PILLARS.map((pillar, i) => {
                const Icon = pillar.icon;
                return (
                  <Reveal key={pillar.title} delay={i * 90}>
                    <div className="silk-card rounded-3xl p-5 flex items-start gap-4">
                      <span
                        className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${pillar.bg}`}
                      >
                        <Icon className={`w-5 h-5 ${pillar.color}`} strokeWidth={1.9} />
                      </span>
                      <div className="space-y-1">
                        <h3 className="text-lg font-serif font-bold text-[#1e1619]">
                          {pillar.title}
                        </h3>
                        <p className="text-sm text-[#4a3940] leading-relaxed">
                          {pillar.body}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </section>

          {/* Highlights Strip */}
          <Reveal delay={60}>
            <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {HIGHLIGHTS.map((stat) => (
                <div
                  key={stat.label}
                  className="silk-card rounded-2xl px-3 py-4 text-center space-y-1"
                >
                  <p className="text-xl sm:text-2xl font-serif font-bold text-[#4b1d2e]">
                    {stat.value}
                  </p>
                  <p className="text-[11px] text-[#5c4f54] leading-tight">
                    {stat.label}
                  </p>
                </div>
              ))}
            </section>
          </Reveal>

          {/* Closing Invitation */}
          <Reveal delay={80}>
            <section className="silk-card rounded-[28px] p-6 sm:p-8 text-center space-y-5">
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#9f2b4e]">
                  Be Part of the Story
                </p>
                <h2 className="text-2xl font-serif font-bold text-[#1e1619]">
                  Explore Hand-Crafted Editions
                </h2>
                <p className="text-sm text-[#5c4f54] max-w-md mx-auto leading-relaxed">
                  Discover our four signature worlds—curated pieces for her, for him, serene
                  interiors, and meaningful gifts.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full velvet-btn-primary text-sm font-semibold tracking-wide transition active:scale-95"
                >
                  Explore the Collection
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 border-t border-[#efe3de]">
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#faf5f2] border border-[#e3cdc6] text-[#1e1619] text-xs font-semibold transition active:scale-95"
                >
                  <InstagramMark className="w-4 h-4 text-[#9f2b4e]" />
                  Instagram
                </a>
                <a
                  href={SOCIAL_LINKS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#faf5f2] border border-[#e3cdc6] text-[#1e1619] text-xs font-semibold transition active:scale-95"
                >
                  <YouTubeMark className="w-4 h-4 text-[#b84a39]" />
                  YouTube
                </a>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="inline-flex items-center px-4 py-2 rounded-full bg-[#faf5f2] hover:bg-[#f2e8e3] border border-[#e3cdc6] text-[#4b1d2e] text-xs font-semibold transition"
                >
                  {SUPPORT_EMAIL}
                </a>
              </div>
            </section>
          </Reveal>
        </div>
      </div>
    </main>
  );
}