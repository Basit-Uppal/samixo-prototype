"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Tab = "signin" | "signup";

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function AuthPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("signin");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleClick = () => {
    setGoogleLoading(true);
    // Placeholder: simulate Google OAuth (no real auth)
    setTimeout(() => {
      setGoogleLoading(false);
      if (tab === "signin") {
        router.push("/dashboard");
      } else {
        router.push("/signup");
      }
    }, 800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Placeholder: simulate submit (no real auth)
    setTimeout(() => {
      setLoading(false);
      if (tab === "signin") {
        router.push("/dashboard");
      } else {
        alert("Sign up submitted (placeholder).");
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 wyzer-page-enter">
      <div className="w-full max-w-md">
        {/* Logo / brand — Display: Fraunces */}
        <div className="text-center mb-8">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--color-sidebar)]">
            SAMIXO
          </h1>
          <p className="text-muted text-sm mt-1">
            Agentic AI accounting for CPA firms
          </p>
        </div>

        {/* Card — 8px radius, design-system shadow */}
        <div className="bg-surface rounded-card shadow-card border border-border p-8">
          {/* Tabs */}
          <div className="flex border-b border-border mb-6">
            <button
              type="button"
              onClick={() => setTab("signin")}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                tab === "signin"
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted hover:text-[var(--color-sidebar)]"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => setTab("signup")}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                tab === "signup"
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted hover:text-[var(--color-sidebar)]"
              }`}
            >
              Sign up
            </button>
          </div>

          <button
            type="button"
            onClick={handleGoogleClick}
            disabled={googleLoading}
            className="w-full py-3 px-4 rounded-input border border-border bg-surface font-medium text-sm text-[var(--color-sidebar)] hover:bg-[var(--color-background)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-3"
          >
            {googleLoading ? (
              <span className="btn-loading-spinner inline-block shrink-0" aria-hidden />
            ) : (
              <GoogleIcon />
            )}
            {googleLoading
              ? "Please wait…"
              : tab === "signin"
                ? "Continue with Google"
                : "Sign up with Google"}
          </button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-surface px-2 text-muted">or</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === "signin" ? (
              <>
                <div>
                  <label htmlFor="signin-email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    placeholder="you@firm.com"
                    className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="signin-password" className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <input
                    id="signin-password"
                    type="password"
                    placeholder="••••••••"
                    className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-muted">
                    <input type="checkbox" className="rounded border-border" />
                    Remember me
                  </label>
                  <Link href="#" className="text-primary hover:underline">
                    Forgot password?
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label htmlFor="signup-name" className="block text-sm font-medium text-gray-700 mb-1">
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    placeholder="Jane Smith"
                    className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="signup-email" className="block text-sm font-medium text-gray-700 mb-1">
                    Work email
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    placeholder="jane@firm.com"
                    className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="signup-password" className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <input
                    id="signup-password"
                    type="password"
                    placeholder="••••••••"
                    className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                    minLength={8}
                  />
                  <p className="text-xs text-muted mt-1">At least 8 characters</p>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 py-3 px-4 rounded-input bg-primary text-white font-medium text-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity flex items-center justify-center gap-2"
            >
              {loading && <span className="btn-loading-spinner border-white border-t-transparent" aria-hidden />}
              {loading ? "Please wait…" : tab === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          {tab === "signin" && (
            <p className="mt-6 text-center text-sm text-muted">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => setTab("signup")}
                className="text-primary font-medium hover:underline"
              >
                Sign up
              </button>
            </p>
          )}
          {tab === "signup" && (
            <>
              <p className="mt-6 text-center text-sm text-muted">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setTab("signin")}
                  className="text-primary font-medium hover:underline"
                >
                  Sign in
                </button>
              </p>
              <p className="mt-3 text-center text-sm text-muted">
                <Link
                  href="/signup"
                  className="text-primary font-medium hover:underline"
                >
                  Use the full step-by-step signup flow →
                </Link>
              </p>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          Placeholder page — no authentication. For prototype demo only.
        </p>
      </div>
    </div>
  );
}
