import { useState } from "react";
import { Button } from "../watermelon";
import { IconBox, IconEye, IconOnion, IconSettings, IconShield } from "../icons";

export type UserRole = "ADMIN" | "STORAGE_MANAGER" | "OPERATOR" | "VIEWER";

interface LoginPageProps {
  onLogin: (role: UserRole) => void;
  onBackToLanding?: () => void;
  onGoToSignup?: () => void;
}

const roles: { id: UserRole; label: string; icon: typeof IconShield; desc: string; tag: string }[] = [
  {
    id: "ADMIN",
    label: "Administrator",
    icon: IconShield,
    desc: "Full access to every module, setting, and control.",
    tag: "Full access",
  },
  {
    id: "STORAGE_MANAGER",
    label: "Storage Manager",
    icon: IconBox,
    desc: "Stock intake, analytics, reports, and alerts.",
    tag: "Operations",
  },
  {
    id: "OPERATOR",
    label: "Operator",
    icon: IconSettings,
    desc: "Live monitoring, fan & ventilation controls, alerts.",
    tag: "Controls",
  },
  {
    id: "VIEWER",
    label: "Viewer",
    icon: IconEye,
    desc: "Read-only access to dashboards and reports.",
    tag: "Read only",
  },
];

export default function LoginPage({ onLogin, onBackToLanding, onGoToSignup }: LoginPageProps) {
  const [selected, setSelected] = useState<UserRole>("VIEWER");
  const [entering, setEntering] = useState(false);

  const handleLogin = () => {
    setEntering(true);
    setTimeout(() => onLogin(selected), 400);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[1.15fr_1fr]">
      <section className="relative bg-forest-950 bg-grain text-cream-100 hidden lg:flex flex-col justify-between p-14 overflow-hidden">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gold-400 text-forest-950 flex items-center justify-center shadow-pop">
            <IconOnion width={26} height={26} strokeWidth={2} />
          </div>
          <div>
            <div className="font-display font-semibold text-2xl leading-none tracking-tight">
              OnionGuard<span className="text-gold-400">-X</span>
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cream-100/50 mt-1.5">
              Smart Onion Storage
            </div>
          </div>
        </div>

        <div className="max-w-xl">
          <h1 className="font-display font-semibold text-hero text-cream-50 text-balance">
            Store smarter.
            <br />
            <span className="text-gold-400">Lose less.</span>
          </h1>
          <p className="text-lg text-cream-100/70 leading-relaxed mt-7 max-w-md">
            Environmental monitoring, spoilage risk forecasting, and intelligent
            ventilation for post-harvest onion storage — across every zone of
            your facility.
          </p>

          <dl className="grid grid-cols-3 gap-8 mt-14 max-w-md">
            {[
              { value: "6", label: "Monitored zones" },
              { value: "24 h", label: "Risk horizon" },
              { value: "56%", label: "Avg. risk reduction" },
            ].map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display font-semibold text-4xl text-gold-400">{s.value}</dd>
                <dd className="text-[13px] font-medium uppercase tracking-wider text-cream-100/45 mt-1.5">
                  {s.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="text-[13px] text-cream-100/35">
          Post-harvest storage intelligence for growers, traders, and warehouse operators.
        </p>
      </section>

      <section className="bg-cream-100 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md animate-slide-up">
          {onBackToLanding && (
            <button
              onClick={onBackToLanding}
              className="inline-flex items-center gap-2 text-[14px] font-bold text-charcoal-500 hover:text-forest-700 transition-colors mb-8"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m15 18-6-6 6-6" />
              </svg>
              Back to home
            </button>
          )}

          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-11 h-11 rounded-2xl bg-gold-400 text-forest-950 flex items-center justify-center shadow-pop">
              <IconOnion width={24} height={24} strokeWidth={2} />
            </div>
            <div className="font-display font-semibold text-2xl tracking-tight text-charcoal-950">
              OnionGuard<span className="text-gold-600">-X</span>
            </div>
          </div>

          <h2 className="font-display font-semibold text-mega text-charcoal-950 tracking-tight">
            Welcome back
          </h2>
          <p className="text-[17px] text-charcoal-500 mt-3">
            Select your role to enter the facility dashboard.
          </p>

          <div className="space-y-3 mt-9">
            {roles.map((r) => {
              const active = selected === r.id;
              const Icon = r.icon;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelected(r.id)}
                  aria-pressed={active}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all duration-150 ${
                    active
                      ? "bg-white border-forest-600 ring-4 ring-forest-600/10 shadow-card"
                      : "bg-white/60 border-cream-300 hover:border-cream-400 hover:bg-white"
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      active ? "bg-forest-700 text-cream-50" : "bg-cream-200 text-charcoal-500"
                    }`}
                  >
                    <Icon width={21} height={21} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className={`text-[16px] font-bold ${active ? "text-forest-800" : "text-charcoal-800"}`}>
                        {r.label}
                      </span>
                      <span
                        className={`text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                          active ? "bg-gold-100 text-gold-800" : "bg-cream-200 text-charcoal-500"
                        }`}
                      >
                        {r.tag}
                      </span>
                    </div>
                    <p className="text-[14px] text-charcoal-500 mt-0.5">{r.desc}</p>
                  </div>
                  <span
                    aria-hidden
                    className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                      active ? "border-forest-700 bg-forest-700" : "border-cream-400"
                    }`}
                  >
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                </button>
              );
            })}
          </div>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={entering}
            onClick={handleLogin}
            disabled={entering}
            className="mt-8 !py-4 !text-[17px]"
          >
            {entering ? "Entering…" : "Enter dashboard"}
          </Button>

          {onGoToSignup && (
            <p className="text-[14px] text-charcoal-500 text-center mt-6">
              New here?{" "}
              <button
                onClick={onGoToSignup}
                className="font-bold text-forest-700 hover:text-forest-800 underline underline-offset-4 decoration-gold-400 transition-colors"
              >
                Create an account
              </button>
            </p>
          )}

          <p className="text-[13px] text-charcoal-400 text-center mt-5">
            Demonstration environment — role selection only, no password required.
          </p>
        </div>
      </section>
    </div>
  );
}
