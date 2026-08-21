import { useEffect, useRef, useState } from "react";
import { useAuth } from "../auth/useAuth";

const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Administrator",
  STORAGE_MANAGER: "Store Manager",
  OPERATOR: "Operator",
  VIEWER: "Viewer",
};

const ROLE_TONE: Record<string, string> = {
  ADMIN: "bg-gold-100 text-gold-700",
  STORAGE_MANAGER: "bg-forest-100 text-forest-700",
  OPERATOR: "bg-leaf-100 text-leaf-700",
  VIEWER: "bg-cream-200 text-charcoal-600",
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export default function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;

  return (
    <div className="relative" ref={wrapRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-2.5 rounded-xl border border-cream-300 bg-white px-3 py-2 hover:border-forest-300 transition-colors"
      >
        {user.avatar_url ? (
          <img
            src={user.avatar_url}
            alt=""
            className="w-8 h-8 rounded-full object-cover"
          />
        ) : (
          <span className="w-8 h-8 rounded-full bg-forest-700 text-cream-50 flex items-center justify-center text-[13px] font-bold shrink-0">
            {initials(user.name)}
          </span>
        )}
        <div className="hidden md:flex flex-col items-start leading-tight">
          <span className="text-[14px] font-semibold text-charcoal-900 truncate max-w-[140px]">
            {user.name}
          </span>
          <span className={`text-[11px] font-bold uppercase tracking-wider ${ROLE_TONE[user.role] || ""}`}>
            {ROLE_LABEL[user.role] || user.role}
          </span>
        </div>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-[280px] bg-white rounded-2xl border border-cream-300 shadow-lift z-50 overflow-hidden animate-scale-in">
          <div className="px-5 py-4 border-b border-cream-200">
            <div className="flex items-center gap-3">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt="" className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <span className="w-10 h-10 rounded-full bg-forest-700 text-cream-50 flex items-center justify-center text-[15px] font-bold">
                  {initials(user.name)}
                </span>
              )}
              <div className="min-w-0">
                <div className="font-semibold text-[15px] text-charcoal-900 truncate">{user.name}</div>
                <div className="text-[13px] text-charcoal-500 truncate">{user.email}</div>
              </div>
            </div>
            <div className="mt-2.5">
              <span
                className={`inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${ROLE_TONE[user.role] || ""}`}
              >
                {ROLE_LABEL[user.role] || user.role}
              </span>
            </div>
          </div>
          <div className="p-2">
            <button
              onClick={() => {
                setOpen(false);
                logout();
              }}
              className="w-full text-left px-4 py-2.5 rounded-xl text-[14px] font-semibold text-charcoal-600 hover:bg-critical-50 hover:text-critical-700 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
