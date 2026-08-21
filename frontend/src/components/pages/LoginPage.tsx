import { useState } from "react";
import { useAuth } from "../../auth/useAuth";
import type { UserRole } from "../../auth/types";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  Field,
  Input,
} from "../watermelon";
import { IconOnion } from "../icons";

interface LoginPageProps {
  onGoToSignup: () => void;
  onBackToLanding: () => void;
}

const DEMO_ROLES: { id: UserRole; label: string; desc: string }[] = [
  { id: "ADMIN", label: "Administrator", desc: "Full access to all features" },
  { id: "STORAGE_MANAGER", label: "Store Manager", desc: "Batch tracking and operational features" },
  { id: "OPERATOR", label: "Operator", desc: "Ventilation and monitoring controls" },
  { id: "VIEWER", label: "Viewer", desc: "Read-only monitoring access" },
];

export default function LoginPage({ onGoToSignup, onBackToLanding }: LoginPageProps) {
  const { login, demoLogin, isLoading, backendOnline } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setError(null);
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
    } catch (err: any) {
      setError(err.message || "Login failed. Check your credentials and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (showDemo) {
    return (
      <div className="min-h-screen bg-forest-950 bg-grain flex items-center justify-center px-4">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gold-400 text-forest-950 flex items-center justify-center shadow-pop">
                <IconOnion width={28} height={28} strokeWidth={2} />
              </div>
            </div>
            <h1 className="font-display font-semibold text-[32px] text-cream-50 tracking-tight">Demo Mode</h1>
            <p className="text-[15px] text-cream-100/60 mt-2">Select a role to explore the dashboard.</p>
          </div>

          <Alert tone="warning" title="Not secure — demo only">
            Demo mode uses a local role with no real authentication. Data and actions are not persisted securely. Sign
            in with a real account for production use.
          </Alert>

          <Card className="!bg-forest-900 !border-forest-800">
            <CardBody className="space-y-3">
              {DEMO_ROLES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => demoLogin(r.id)}
                  className="w-full text-left p-4 rounded-xl border border-forest-800 hover:border-gold-400 hover:bg-forest-800/50 transition-colors group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[15px] text-cream-50 group-hover:text-gold-400 transition-colors">
                      {r.label}
                    </span>
                    <Badge tone={r.id === "ADMIN" ? "gold" : r.id === "STORAGE_MANAGER" ? "info" : "success"}>
                      {r.id.replace("_", " ")}
                    </Badge>
                  </div>
                  <p className="text-[13px] text-cream-100/50 mt-1">{r.desc}</p>
                </button>
              ))}
            </CardBody>
          </Card>

          <div className="text-center space-y-3">
            <button onClick={() => setShowDemo(false)} className="text-[13px] font-semibold text-cream-100/50 hover:text-cream-100/80 transition-colors">
              ← Back to sign in
            </button>
            <button onClick={onBackToLanding} className="block w-full text-[13px] font-semibold text-cream-100/35 hover:text-cream-100/60 transition-colors">
              ← Back to landing
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-forest-950 bg-grain flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gold-400 text-forest-950 flex items-center justify-center shadow-pop">
              <IconOnion width={28} height={28} strokeWidth={2} />
            </div>
          </div>
          <h1 className="font-display font-semibold text-[32px] text-cream-50 tracking-tight">Sign in to OnionGuard-X</h1>
          <p className="text-[15px] text-cream-100/60 mt-2">Access your storage monitoring dashboard.</p>
        </div>

        <Card className="!bg-forest-900 !border-forest-800">
          <CardBody className="space-y-5">
            {error && <Alert tone="critical" title="Sign-in failed">{error}</Alert>}

            {!backendOnline && (
              <Alert tone="warning" title="Backend unreachable">
                The authentication server is not responding. You can{" "}
                <button onClick={() => setShowDemo(true)} className="font-bold underline">try demo mode</button>{" "}
                or try again later.
              </Alert>
            )}

            <button
              type="button"
              disabled={submitting || isLoading}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-cream-50 text-charcoal-900 font-semibold text-[15px] py-3 px-4 rounded-xl border border-cream-200 transition-colors disabled:opacity-50"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
                <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/>
                <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.997 8.997 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-forest-800" /></div>
              <div className="relative flex justify-center">
                <span className="bg-forest-900 px-3 text-[12px] font-semibold text-cream-100/40 uppercase tracking-wider">or sign in with email</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Email" className="[&_label]:!text-cream-100/70">
                <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className="!bg-forest-800 !border-forest-700 !text-cream-50 placeholder:text-cream-100/30" />
              </Field>
              <Field label="Password" className="[&_label]:!text-cream-100/70">
                <Input type="password" placeholder="Minimum 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="current-password" className="!bg-forest-800 !border-forest-700 !text-cream-50 placeholder:text-cream-100/30" />
              </Field>
              <Button type="submit" variant="primary" fullWidth size="lg" loading={submitting} disabled={submitting || isLoading || !email.trim() || !password}>
                Sign in
              </Button>
            </form>
          </CardBody>
        </Card>

        <div className="text-center space-y-3">
          <p className="text-[14px] text-cream-100/50">
            Don't have an account?{" "}
            <button onClick={onGoToSignup} className="font-bold text-gold-400 hover:text-gold-300 underline underline-offset-2">Create one</button>
          </p>
          <div className="space-y-1">
            <button onClick={() => setShowDemo(true)} className="block w-full text-[13px] font-semibold text-gold-400/70 hover:text-gold-400 transition-colors">Try demo mode</button>
            <button onClick={onBackToLanding} className="block w-full text-[13px] font-semibold text-cream-100/35 hover:text-cream-100/60 transition-colors">← Back to landing</button>
          </div>
        </div>
      </div>
    </div>
  );
}
