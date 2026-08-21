"use client";

import { useState } from "react";

type Step = 1 | 2 | 3 | 4;

type FirmSizeOption = "just_me" | "2_5" | "6_10" | "11_20" | "20_plus";
type AccountingSoftwareOption = "quickbooks" | "xero" | "sage" | "other";
type VolumeOption = "lt_50" | "50_200" | "200_500" | "500_plus";

interface SignupState {
  // Step 1
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  // Step 2
  firmName: string;
  firmSize: FirmSizeOption | "";
  primarySoftware: AccountingSoftwareOption | "";
  volume: VolumeOption | "";
  clientCount: string;
  // Step 3
  plan: "starter" | "growth" | "scale" | "";
}

const TOTAL_STEPS: Step = 4;

export default function SignupPage() {
  const [step, setStep] = useState<Step>(1);
  const [state, setState] = useState<SignupState>({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    firmName: "",
    firmSize: "",
    primarySoftware: "",
    volume: "",
    clientCount: "",
    plan: "",
  });
  const [redirecting, setRedirecting] = useState(false);

  const progressPercent = (step / TOTAL_STEPS) * 100;

  const handleChange = (
    field: keyof SignupState,
    value: string
  ) => {
    setState((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (step === TOTAL_STEPS) {
      if (!redirecting) {
        setRedirecting(true);
        // Simulate redirect to dashboard (no real navigation in this prototype)
        setTimeout(() => {
          setRedirecting(false);
        }, 1200);
      }
      return;
    }
    setStep((prev) => (prev < TOTAL_STEPS ? ((prev + 1) as Step) : prev));
  };

  const handleBack = () => {
    setStep((prev) => (prev > 1 ? ((prev - 1) as Step) : prev));
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-sidebar)]">
                Account setup
              </h2>
              <p className="mt-1 text-sm text-muted">
                Create your WyzerLens account to get started.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">
                  Full name
                </label>
                <input
                  type="text"
                  value={state.fullName}
                  onChange={(e) => handleChange("fullName", e.target.value)}
                  placeholder="Imran Hussein"
                  className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">
                  Work email
                </label>
                <input
                  type="email"
                  value={state.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="you@firm.com"
                  className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={state.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">
                  Confirm password
                </label>
                <input
                  type="password"
                  value={state.confirmPassword}
                  onChange={(e) =>
                    handleChange("confirmPassword", e.target.value)
                  }
                  placeholder="••••••••"
                  className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>

            <p className="text-xs text-muted">
              Your data is SOC 2 Type II certified and encrypted at rest.
            </p>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-sidebar)]">
                Firm & profile
              </h2>
              <p className="mt-1 text-sm text-muted">
                Tell us about your firm so we can tune automations.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">
                  Firm name
                </label>
                <input
                  type="text"
                  value={state.firmName}
                  onChange={(e) => handleChange("firmName", e.target.value)}
                  placeholder="WyzerLens CPA, PLLC"
                  className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">
                    Number of accountants
                  </label>
                  <select
                    value={state.firmSize}
                    onChange={(e) =>
                      handleChange("firmSize", e.target.value)
                    }
                    className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="">Select...</option>
                    <option value="just_me">Just me</option>
                    <option value="2_5">2–5</option>
                    <option value="6_10">6–10</option>
                    <option value="11_20">11–20</option>
                    <option value="20_plus">20+</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">
                    Primary accounting software
                  </label>
                  <select
                    value={state.primarySoftware}
                    onChange={(e) =>
                      handleChange("primarySoftware", e.target.value)
                    }
                    className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="">Select...</option>
                    <option value="quickbooks">QuickBooks</option>
                    <option value="xero">Xero</option>
                    <option value="sage">Sage</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">
                    Expected monthly document volume
                  </label>
                  <select
                    value={state.volume}
                    onChange={(e) =>
                      handleChange("volume", e.target.value)
                    }
                    className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="">Select...</option>
                    <option value="lt_50">&lt;50</option>
                    <option value="50_200">50–200</option>
                    <option value="200_500">200–500</option>
                    <option value="500_plus">500+</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">
                    Number of clients
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={state.clientCount}
                    onChange={(e) =>
                      handleChange("clientCount", e.target.value)
                    }
                    placeholder="E.g. 35"
                    className="w-full rounded-input border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-sidebar)]">
                Choose your plan
              </h2>
              <p className="mt-1 text-sm text-muted">
                Start on any plan. You can change or cancel at any time.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {[
                {
                  id: "starter" as const,
                  name: "Starter",
                  description: "Solo and very small firms.",
                  price: "$79/mo",
                },
                {
                  id: "growth" as const,
                  name: "Growth",
                  description: "2–10 accountants scaling automation.",
                  price: "$149/mo",
                },
                {
                  id: "scale" as const,
                  name: "Scale",
                  description: "Multi-office, higher volume firms.",
                  price: "Custom",
                },
              ].map((plan) => {
                const selected = state.plan === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => handleChange("plan", plan.id)}
                    className={`text-left rounded-card border px-4 py-4 transition-colors shadow-card ${
                      selected
                        ? "border-primary bg-[var(--color-background)]"
                        : "border-border bg-surface hover:border-primary/70"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">
                        {plan.name}
                      </span>
                      <span className="text-sm text-muted">{plan.price}</span>
                    </div>
                    <p className="text-xs text-muted">
                      {plan.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-muted">
              This is a prototype only — no billing will be created.
            </p>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6 text-center">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-sidebar)]">
                You&apos;re all set, {state.fullName || "there"}.
              </h2>
              <p className="mt-1 text-sm text-muted">
                We&apos;ve configured a WyzerLens workspace for your firm. Next,
                you&apos;ll be taken to the dashboard.
              </p>
            </div>

            <div className="rounded-card border border-border bg-[var(--color-background)] px-4 py-5 text-left text-sm text-muted">
              <p className="font-medium text-gray-800 mb-1">
                Summary
              </p>
              <p>Firm: {state.firmName || "Not provided"}</p>
              <p>Plan: {state.plan || "Not selected"}</p>
              <p>Clients: {state.clientCount || "Not provided"}</p>
            </div>

            <p className="text-xs text-muted">
              This is a front-end prototype. The dashboard and workspace are
              simulated and no real data is stored.
            </p>

            <button
              type="button"
              onClick={handleNext}
              disabled={redirecting}
              className="inline-flex items-center justify-center gap-2 rounded-input bg-primary px-5 py-2.5 text-sm font-medium text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity"
            >
              {redirecting && (
                <span
                  className="btn-loading-spinner border-white border-t-transparent"
                  aria-hidden
                />
              )}
              {redirecting ? "Redirecting to dashboard…" : "Go to dashboard"}
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-3xl">
        <div className="mb-6 text-sm text-muted">
          Step {step} of {TOTAL_STEPS}
        </div>

        {/* Progress bar */}
        <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-[rgba(15,23,42,0.1)]">
          <div
            className="h-full rounded-full bg-primary transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="bg-surface rounded-card shadow-card border border-border p-6 md:p-8">
          <div className="relative min-h-[320px]">
            {/* Multi-step content with fade/slide transition */}
            <div className="relative">
              {/*
                We render all steps stacked and animate opacity/translate
                for a smooth fade/slide effect between states.
              */}
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`transition-all duration-200 ${
                    step === s
                      ? "opacity-100 translate-x-0 relative"
                      : "opacity-0 translate-x-4 pointer-events-none absolute inset-0"
                  }`}
                >
                  {step === s && renderStep()}
                </div>
              ))}
            </div>
          </div>

          {/* Navigation buttons */}
          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 1}
              className="inline-flex items-center justify-center rounded-input border border-border px-4 py-2 text-sm font-medium text-muted hover:bg-[var(--color-background)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center justify-center rounded-input bg-primary px-5 py-2.5 text-sm font-medium text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-opacity"
            >
              {step === TOTAL_STEPS ? "Finish" : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

