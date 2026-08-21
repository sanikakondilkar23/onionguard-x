import { useEffect } from "react";
import { useRevealOnScroll, useParallax } from "../../../hooks/useLandingMotion";
import { Badge, Button } from "../../watermelon";
import {
  IconOnion,
  IconThermo,
  IconDrop,
  IconFan,
  IconWarning,
  IconGauge,
  IconShield,
  IconBell,
} from "../../icons";
import StorageVisual from "./StorageVisual";

interface LandingPageProps {
  onLogin: () => void;
  onSignUp: () => void;
}

const PROBLEMS = [
  { icon: IconThermo, tint: "bg-critical-50 text-critical-600", title: "Temperature", text: "Heat speeds up sprouting and decay." },
  { icon: IconDrop, tint: "bg-forest-50 text-forest-600", title: "Humidity", text: "Excess moisture invites rot and mold." },
  { icon: IconFan, tint: "bg-leaf-100 text-leaf-700", title: "Ventilation", text: "Stagnant air traps heat and damp." },
  { icon: IconWarning, tint: "bg-warning-50 text-warning-600", title: "Spoilage", text: "Small hotspots spread fast undetected." },
];

const STEPS = [
  { icon: IconGauge, title: "Monitor", text: "Temperature · Humidity · Gas" },
  { icon: IconFan, title: "Respond", text: "Ventilation adjusts automatically" },
  { icon: IconShield, title: "Protect", text: "Storage conditions stay stable" },
  { icon: IconBell, title: "Alert", text: "You hear about it before it matters" },
];

export default function LandingPage({ onLogin, onSignUp }: LandingPageProps) {
  const heroBgRef = useParallax(0.22, 1.06);
  useRevealOnScroll();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-cream-100 text-charcoal-900">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div
          ref={heroBgRef}
          aria-hidden
          className="absolute inset-0 will-change-transform bg-cover bg-center"
          style={{ backgroundImage: "url('/images/hero-onion-mandi.jpg')" }}
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-forest-950/85 via-forest-950/55 to-forest-950/90"
        />

        <header className="absolute top-0 inset-x-0 z-10 px-6 sm:px-10 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-400 text-forest-950 flex items-center justify-center shadow-pop">
              <IconOnion width={22} height={22} strokeWidth={2} />
            </div>
            <span className="font-display font-semibold text-xl text-cream-50 tracking-tight">
              OnionGuard<span className="text-gold-400">-X</span>
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Button variant="inverse" size="sm" onClick={onLogin}>
              Login
            </Button>
            <Button variant="accent" size="sm" onClick={onSignUp}>
              Sign Up
            </Button>
          </div>
        </header>

        <div className="relative z-[5] text-center px-6 max-w-5xl animate-fade-in">
          <Badge tone="gold" uppercase={false} className="!bg-gold-400/15 !text-gold-300 !ring-gold-400/30 mb-7">
            Post-harvest storage intelligence
          </Badge>
          <h1 className="font-display font-semibold text-cream-50 leading-[1.02] tracking-tight text-balance text-[clamp(3rem,8vw,5.25rem)]">
            Smart Onion Storage
          </h1>
          <p className="font-display font-medium text-gold-400 text-balance mt-6 text-[clamp(1.35rem,3vw,2.1rem)] leading-snug">
            Protect Every Onion. Preserve Every Harvest.
          </p>
          <p className="text-cream-100/70 text-lg mt-5 max-w-xl mx-auto">
            Live monitoring and automatic ventilation for your storage facility.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mt-10">
            <Button variant="inverse" size="lg" onClick={onLogin} className="min-w-[160px]">
              Login
            </Button>
            <Button variant="accent" size="lg" onClick={onSignUp} className="min-w-[160px]">
              Sign Up
            </Button>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[5] flex flex-col items-center gap-2 text-cream-100/60">
          <span className="text-[13px] font-semibold uppercase tracking-[0.18em]">Scroll to explore</span>
          <svg className="scroll-hint" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 4v16" />
            <path d="m6 14 6 6 6-6" />
          </svg>
        </div>
      </section>

      {/* ── About ────────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 sm:px-8 py-24 sm:py-32">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="reveal reveal-left">
              <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold-600 mb-3">The platform</p>
              <h2 className="font-display font-semibold text-section text-charcoal-950 tracking-tight text-balance">
                Smarter Onion Storage
              </h2>
              <p className="text-[17px] leading-relaxed text-charcoal-600 mt-6 max-w-lg">
                OnionGuard-X watches temperature, humidity, and airflow across every zone of your facility.
                When conditions drift, ventilation adjusts automatically.
                You hear about risks before spoilage starts — not after.
              </p>
            </div>

            <div className="reveal reveal-right relative">
              <div className="rounded-3xl overflow-hidden shadow-lift border border-cream-300/70">
                <img
                  src="/images/about-sorting-onions.jpg"
                  alt="Workers sorting freshly harvested onions"
                  className="w-full h-[380px] sm:h-[440px] object-cover"
                  loading="lazy"
                />
              </div>
              <div className="absolute -bottom-5 left-6 sm:left-10 bg-white rounded-2xl shadow-lift border border-cream-200 px-5 py-3.5 flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-success-500 animate-pulse" aria-hidden />
                <span className="text-[14px] font-bold text-charcoal-800">All zones monitored live</span>
              </div>
            </div>
        </div>
      </section>

      {/* ── Problem ──────────────────────────────────────────────────────── */}
      <section className="bg-white border-y border-cream-200">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 py-24 sm:py-28">
          <div className="text-center max-w-2xl mx-auto reveal">
            <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold-600 mb-3">The risk</p>
            <h2 className="font-display font-semibold text-section text-charcoal-950 tracking-tight">
              What Affects Onion Storage?
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-14">
            {PROBLEMS.map((p, i) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="reveal rounded-2xl border border-cream-300/80 bg-cream-50 p-7 hover:bg-white hover:shadow-card hover:-translate-y-1 transition-all duration-200"
                  style={{ transitionDelay: `${i * 90}ms` }}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${p.tint}`}>
                    <Icon width={23} height={23} />
                  </div>
                  <h3 className="font-display font-semibold text-xl text-charcoal-900 mt-5">{p.title}</h3>
                  <p className="text-[15px] leading-relaxed text-charcoal-500 mt-2">{p.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 sm:px-8 py-24 sm:py-32">
        <div className="text-center max-w-2xl mx-auto reveal">
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold-600 mb-3">How it works</p>
          <h2 className="font-display font-semibold text-section text-charcoal-950 tracking-tight">
            From signal to safety
          </h2>
        </div>

        <div className="max-w-xl mx-auto mt-16">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={step.title}>
                {i > 0 && (
                  <div className="flex justify-center">
                    <div className="reveal reveal-grow w-px h-12 bg-gradient-to-b from-leaf-400 to-forest-500" aria-hidden />
                  </div>
                )}
                <div
                  className="reveal flex items-center gap-5 bg-white rounded-2xl border border-cream-300/80 shadow-card p-5 sm:p-6"
                  style={{ transitionDelay: `${i * 60}ms` }}
                >
                  <div className="shrink-0 w-[52px] h-[52px] rounded-2xl bg-forest-700 text-cream-50 flex items-center justify-center">
                    <Icon width={24} height={24} />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-xl text-charcoal-900">{step.title}</h3>
                    <p className="text-[15px] text-charcoal-500 mt-0.5">{step.text}</p>
                  </div>
                  <span className="ml-auto font-display font-semibold text-3xl text-cream-300 tabular-nums hidden sm:block">
                    {i + 1}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Storage visualization ────────────────────────────────────────── */}
      <section className="bg-forest-950 bg-grain">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 py-24 sm:py-32">
          <div className="text-center max-w-2xl mx-auto reveal">
            <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold-400 mb-3">Storage visualization</p>
            <h2 className="font-display font-semibold text-section text-cream-50 tracking-tight text-balance">
              Inside the facility
            </h2>
            <p className="text-cream-100/60 text-[17px] mt-4">
              Six chambers, constant airflow, sensors on watch.
            </p>
          </div>

          <div className="reveal reveal-scale mt-14">
            <StorageVisual />
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/onions-crate.jpg')" }}
        />
        <div aria-hidden className="absolute inset-0 bg-forest-950/82" />
        <div className="relative max-w-3xl mx-auto px-6 py-24 sm:py-28 text-center reveal">
          <h2 className="font-display font-semibold text-cream-50 text-[clamp(2rem,4.5vw,3rem)] tracking-tight text-balance">
            Ready to protect every onion?
          </h2>
          <p className="text-cream-100/65 text-lg mt-4">Set up your facility in minutes.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mt-9">
            <Button variant="inverse" size="lg" onClick={onLogin} className="min-w-[150px]">
              Login
            </Button>
            <Button variant="accent" size="lg" onClick={onSignUp} className="min-w-[150px]">
              Sign Up
            </Button>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="bg-forest-950 border-t border-forest-900">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gold-400 text-forest-950 flex items-center justify-center">
              <IconOnion width={19} height={19} strokeWidth={2} />
            </div>
            <div>
              <div className="font-display font-semibold text-cream-50 leading-none">
                OnionGuard<span className="text-gold-400">-X</span>
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream-100/40 mt-1">
                Smart Onion Storage
              </div>
            </div>
          </div>
          <p className="text-[13px] text-cream-100/40">© 2026 OnionGuard-X · Protect Every Onion</p>
        </div>
      </footer>
    </div>
  );
}
