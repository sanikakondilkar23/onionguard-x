import { useState } from "react";
import { Button, Field, Input } from "../watermelon";
import { IconCheck, IconOnion } from "../icons";

interface SignUpPageProps {
  onSignIn: () => void;
  onBackToLanding: () => void;
}

export default function SignUpPage({ onSignIn, onBackToLanding }: SignUpPageProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [created, setCreated] = useState(false);

  const valid = name.trim().length > 1 && /.+@.+\..+/.test(email) && password.length >= 6;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || created) return;
    setCreated(true);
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
            Your harvest,
            <br />
            <span className="text-gold-400">on watch.</span>
          </h1>
          <p className="text-lg text-cream-100/70 leading-relaxed mt-7 max-w-md">
            Create an account to monitor temperature, humidity, and airflow
            across every zone of your storage facility — and act before
            spoilage starts.
          </p>

          <ul className="space-y-4 mt-12 max-w-md">
            {[
              "Live conditions for all six chambers",
              "Automatic ventilation response",
              "Alerts before risks become losses",
            ].map((line) => (
              <li key={line} className="flex items-center gap-3.5">
                <span className="w-7 h-7 rounded-full bg-gold-400/15 text-gold-300 flex items-center justify-center shrink-0">
                  <IconCheck width={15} height={15} strokeWidth={2.5} />
                </span>
                <span className="text-[16px] text-cream-100/80">{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-[13px] text-cream-100/35">
          Post-harvest storage intelligence for growers, traders, and warehouse operators.
        </p>
      </section>

      <section className="bg-cream-100 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md animate-slide-up">
          <button
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 text-[14px] font-bold text-charcoal-500 hover:text-forest-700 transition-colors mb-8"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back to home
          </button>

          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-11 h-11 rounded-2xl bg-gold-400 text-forest-950 flex items-center justify-center shadow-pop">
              <IconOnion width={24} height={24} strokeWidth={2} />
            </div>
            <div className="font-display font-semibold text-2xl tracking-tight text-charcoal-950">
              OnionGuard<span className="text-gold-600">-X</span>
            </div>
          </div>

          {!created ? (
            <>
              <h2 className="font-display font-semibold text-mega text-charcoal-950 tracking-tight">
                Create account
              </h2>
              <p className="text-[17px] text-charcoal-500 mt-3">
                Set up your facility in minutes.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5 mt-9">
                <Field label="Full name">
                  <Input
                    type="text"
                    placeholder="e.g. Ramesh Patil"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                </Field>
                <Field label="Email">
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </Field>
                <Field label="Password" hint="At least 6 characters.">
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                </Field>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={!valid}
                  className="!py-4 !text-[17px]"
                >
                  Create account
                </Button>
              </form>

              <p className="text-[13px] text-charcoal-400 text-center mt-5">
                Demonstration environment — no data is sent or stored.
              </p>
            </>
          ) : (
            <div className="animate-scale-in text-center py-6">
              <div className="w-16 h-16 rounded-full bg-success-100 text-success-600 flex items-center justify-center mx-auto">
                <IconCheck width={30} height={30} strokeWidth={2.5} />
              </div>
              <h2 className="font-display font-semibold text-dashboard text-charcoal-950 tracking-tight mt-6">
                Account created
              </h2>
              <p className="text-[16px] text-charcoal-500 mt-3 max-w-xs mx-auto">
                Welcome aboard, {name.trim().split(" ")[0]}. Sign in to enter your facility dashboard.
              </p>
              <Button variant="primary" size="lg" onClick={onSignIn} className="mt-8 min-w-[180px] !py-4 !text-[17px]">
                Continue to sign in
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
