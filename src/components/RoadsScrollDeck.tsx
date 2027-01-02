"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BatteryCharging,
  Cpu,
  Lock,
  Navigation,
  ShieldAlert,
  Store,
  Wrench,
} from "lucide-react";

type PersonaKey = "DRIVERS" | "PARTNERS" | "FLEET";

interface DeckCard {
  index: string;
  title: string;
  subtitle: string;
  badge: string;
  image?: string;
  gradient?: string;
  icon: React.ComponentType<{ className?: string }>;
  metric: string;
  href: string;
  persona?: PersonaKey;
}

const DECK_CARDS: DeckCard[] = [
  {
    index: "01",
    title: "Drivers",
    subtitle: "2-min swaps & Driver Shield auto-rerouting before queues build.",
    badge: "On India's Roads",
    image: "/images/drivers-swap.jpg",
    icon: Navigation,
    metric: "2 min swap",
    href: "/console",
    persona: "DRIVERS",
  },
  {
    index: "02",
    title: "Partners",
    subtitle: "Single-step Hindi voice-guided station checks with zero guesswork.",
    badge: "Smartpreneurs",
    image: "/images/partner-store.jpg",
    icon: Store,
    metric: "EN / हिंदी",
    href: "/partner",
    persona: "PARTNERS",
  },
  {
    index: "03",
    title: "Technicians",
    subtitle: "Parts-in-Bag dispatch with 40A relay & thermal spares pre-packed.",
    badge: "First-Visit Fix",
    image: "/images/fleet-tech.jpg",
    icon: Wrench,
    metric: "94% fix rate",
    href: "/console",
    persona: "FLEET",
  },
  {
    index: "04",
    title: "Safety Gate",
    subtitle: "Deterministic high-voltage lockout whenever smoke or IR ≥ 70°C fires.",
    badge: "Zero LLM Override",
    image: "/images/hero-world.jpg",
    icon: ShieldAlert,
    metric: "≥ 70°C lock",
    href: "/safety",
  },
  {
    index: "05",
    title: "XGBoost Triage",
    subtitle: "Classifies relay fault, grid sag, or BMS lockout in under a second.",
    badge: "XGB-FaultNet v2.4",
    gradient: "linear-gradient(155deg, #0D25A8 0%, #0E4D64 52%, #0F766E 100%)",
    icon: Cpu,
    metric: "< 1s detect",
    href: "/architecture",
    persona: "FLEET",
  },
  {
    index: "06",
    title: "Proof-of-Charge",
    subtitle: "Blocks ticket closure until steady 54V / 18A output holds for 3 ticks.",
    badge: "Verified Recovery",
    gradient: "linear-gradient(155deg, #064E3B 0%, #0E7A4B 52%, #16C762 100%)",
    icon: Lock,
    metric: "54V / 18A",
    href: "/console",
    persona: "DRIVERS",
  },
];

export function RoadsScrollDeck({
  onSelectPersona,
}: {
  onSelectPersona?: (persona: PersonaKey) => void;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0); // 0..1 across scroll range
  const [viewportWidth, setViewportWidth] = useState(1280);

  useEffect(() => {
    const updateSize = () => setViewportWidth(window.innerWidth);
    updateSize();
    window.addEventListener("resize", updateSize);

    let raf = 0;
    const onScroll = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => {
        const el = wrapperRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
        const raw = -rect.top / scrollable;
        const clamped = Math.max(0, Math.min(1, raw));
        setProgress(clamped);
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateSize);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  const count = DECK_CARDS.length;
  const activeFloat = progress * (count - 1);
  const activeIndex = Math.round(activeFloat);
  const activeCard = DECK_CARDS[activeIndex];

  const isMobile = viewportWidth < 768;
  const isTablet = viewportWidth >= 768 && viewportWidth < 1100;

  // Larger, bolder cards and wider diagonal cascade
  const stepX = isMobile ? 48 : isTablet ? 82 : 118;
  const stepY = isMobile ? 8 : 13;
  const cardWidth = isMobile ? 224 : isTablet ? 270 : 320;
  const cardHeight = isMobile ? 314 : isTablet ? 378 : 448;

  const jumpToIndex = (targetIdx: number) => {
    const el = wrapperRef.current;
    if (!el) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetTop =
      window.scrollY +
      el.getBoundingClientRect().top +
      (targetIdx / (count - 1)) * scrollable;
    window.scrollTo({ top: targetTop, behavior: "smooth" });
    const card = DECK_CARDS[targetIdx];
    if (card.persona && onSelectPersona) {
      onSelectPersona(card.persona);
    }
  };

  return (
    <section
      ref={wrapperRef}
      aria-label="Designed around real people on India's roads"
      className="relative w-screen left-1/2 -ml-[50vw] h-[320vh]"
    >
      {/* Full-bleed sticky viewport seamlessly blending into the white page */}
      <div className="sticky top-0 h-screen min-h-[680px] w-full flex items-center overflow-hidden">
        <div
          className="relative w-full h-full flex items-center"
          style={{
            background:
              "linear-gradient(125deg, #0D1B3E 0%, #1C3768 30%, #1E546E 56%, #146A5E 80%, #0E3F42 100%)",
          }}
        >
          {/* Seamless top fade dissolving from pure white page into dusk stage */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[120px] z-10"
            style={{
              background:
                "linear-gradient(180deg, #FFFFFF 0%, rgba(255,255,255,0.72) 26%, rgba(255,255,255,0) 100%)",
            }}
          />

          {/* Seamless bottom fade dissolving back into pure white page */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[120px] z-10"
            style={{
              background:
                "linear-gradient(0deg, #FFFFFF 0%, rgba(255,255,255,0.72) 26%, rgba(255,255,255,0) 100%)",
            }}
          />

          {/* Soft emerald-teal dusk horizon glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[10%] h-[42%]"
            style={{
              background:
                "linear-gradient(180deg, rgba(13,27,62,0) 0%, rgba(22,199,98,0.16) 55%, rgba(6,22,38,0.55) 100%)",
            }}
          />

          {/* Subtle stylized mountain / road silhouette horizon */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 240"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-[12%] h-[220px] w-full opacity-25"
          >
            <path
              d="M0,240 L0,165 L140,120 L270,152 L420,92 L580,148 L740,104 L910,136 L1080,82 L1240,134 L1370,108 L1440,140 L1440,240 Z"
              fill="#0A1730"
            />
          </svg>

          {/* Spacious full-width inner stage */}
          <div className="relative z-20 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-16 py-16 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-6">
            {/* LEFT: Headline, subtitle, active card story, CTA pill */}
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6 z-20">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-200 backdrop-blur-md">
                <BatteryCharging className="h-3.5 w-3.5 text-[#4ADE80]" />
                Meet the Network · Scroll to explore
              </div>

              <h2 className="text-4xl sm:text-5xl lg:text-[60px] xl:text-[68px] font-extrabold leading-[1.01] tracking-tight text-white">
                Designed around
                <br />
                real people on{" "}
                <span
                  className="font-normal italic text-[#FDE6B8]"
                  style={{ fontFamily: "var(--font-instrument-serif), Georgia, serif" }}
                >
                  India&apos;s roads.
                </span>
              </h2>

              <p className="max-w-lg text-sm sm:text-base leading-relaxed text-white/85">
                <span className="font-semibold text-white">
                  {activeCard.index} · {activeCard.title}:
                </span>{" "}
                {activeCard.subtitle}
              </p>

              {/* Signature white pill CTA with circular green arrow badge */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href={activeCard.href}
                  onClick={() => {
                    if (activeCard.persona && onSelectPersona) {
                      onSelectPersona(activeCard.persona);
                    }
                  }}
                  className="group inline-flex items-center gap-3.5 rounded-full bg-white py-2 pl-7 pr-2 text-sm font-bold text-[#0F172A] transition hover:scale-[1.02]"
                >
                  <span>Explore {activeCard.title}</span>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#16C762] text-white transition-transform group-hover:translate-x-0.5">
                    <ArrowRight className="h-4.5 w-4.5" />
                  </span>
                </Link>

                <span className="font-mono text-xs font-medium text-white/75 tabular-nums">
                  {activeCard.index} / 0{count}
                </span>
              </div>

              {/* Clickable progress dots */}
              <div className="flex items-center gap-2 pt-2">
                {DECK_CARDS.map((c, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={c.index}
                      type="button"
                      aria-label={`View ${c.title}`}
                      onClick={() => jumpToIndex(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        isActive
                          ? "w-10 bg-[#4ADE80]"
                          : "w-2 bg-white/35 hover:bg-white/65"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Bigger 3D Cascading Receding Card Stack */}
            <div
              className="lg:col-span-7 relative h-[360px] sm:h-[430px] lg:h-[510px] flex items-center justify-end"
              style={{ perspective: "1400px" }}
            >
              <div className="relative h-full w-full">
                {DECK_CARDS.map((card, i) => {
                  const Icon = card.icon;
                  const d = i - activeFloat;

                  let translateX = 0;
                  let translateY = 0;
                  let scale = 1;
                  let rotateY = 0;
                  let opacity = 1;
                  let zIndex = 50 - Math.round(Math.abs(d) * 10);

                  if (d >= 0) {
                    translateX = -d * stepX;
                    translateY = -d * stepY;
                    scale = Math.max(0.42, Math.pow(0.865, d));
                    rotateY = Math.min(18, d * 5.2);
                    opacity = d > 4.6 ? 0 : Math.max(0.32, 1 - d * 0.14);
                    zIndex = 60 - i;
                  } else {
                    const past = Math.abs(d);
                    translateX = past * 260;
                    translateY = past * 18;
                    scale = 1 + past * 0.08;
                    rotateY = -Math.min(16, past * 10);
                    opacity = Math.max(0, 1 - past * 1.15);
                    zIndex = 70 + i;
                  }

                  const isFront = Math.abs(d) < 0.4;

                  return (
                    <button
                      key={card.index}
                      type="button"
                      onClick={() => jumpToIndex(i)}
                      style={{
                        width: `${cardWidth}px`,
                        height: `${cardHeight}px`,
                        transform: `translate3d(${translateX}px, ${translateY}px, 0) rotateY(${rotateY}deg) scale(${scale})`,
                        opacity,
                        zIndex,
                        transformOrigin: "center right",
                        transition: "border-color 220ms ease",
                        background: card.gradient ?? "#0F172A",
                        top: "50%",
                        marginTop: `-${Math.round(cardHeight / 2)}px`,
                      }}
                      className={`absolute right-0 sm:right-2 lg:right-4 overflow-hidden rounded-[24px] text-left cursor-pointer border-2 ${
                        isFront
                          ? "border-white/90"
                          : "border-white/35 hover:border-white/70"
                      }`}
                    >
                      {card.image ? (
                        <img
                          src={card.image}
                          alt={card.title}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center opacity-20">
                          <Icon className="h-44 w-44 text-white" />
                        </div>
                      )}

                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(180deg, rgba(6,16,32,0.38) 0%, rgba(6,16,32,0.06) 40%, rgba(6,16,32,0.88) 100%)",
                        }}
                      />

                      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-white/95">
                          {card.index}
                        </span>
                        <span className="rounded-full bg-black/45 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-200 backdrop-blur-sm">
                          {card.metric}
                        </span>
                      </div>

                      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 space-y-1.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                          {card.badge}
                        </div>
                        <div className="text-2xl sm:text-[28px] font-bold tracking-tight text-white">
                          {card.title}
                        </div>
                        <p className="text-xs leading-relaxed text-white/85 line-clamp-2">
                          {card.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Slim scroll progress bar above the bottom white fade */}
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-12 z-20 h-1 w-48 rounded-full bg-white/25 overflow-hidden">
            <div
              className="h-full bg-[#4ADE80] transition-[width] duration-75"
              style={{ width: `${Math.max(4, progress * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
