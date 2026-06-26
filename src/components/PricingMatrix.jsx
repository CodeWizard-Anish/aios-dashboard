"use client";

import { useRef, useCallback } from "react";
import {
  ArrowTrendingUpIcon,
  ArrowPathIcon,
  ChevronRightIcon,
  LinkSolidIcon,
} from "./Icons";

// ─────────────────────────────────────────────────────────────────────────────
// CONFIGURATION MATRIX
// Structure: PRICE_MATRIX[planKey][currency] = monthlyBaseRate (in currency units)
// Annual discount = 20% off monthly × 12
// Regional tariff multipliers applied on top of base rates
// ─────────────────────────────────────────────────────────────────────────────
const PRICE_MATRIX = {
  starter: {
    USD: { base: 19,  tariff: 1.00 },
    EUR: { base: 17,  tariff: 1.00 },
    INR: { base: 1499, tariff: 1.18 }, // 18% GST regional tariff
  },
  pro: {
    USD: { base: 49,  tariff: 1.00 },
    EUR: { base: 44,  tariff: 1.00 },
    INR: { base: 3999, tariff: 1.18 },
  },
  enterprise: {
    USD: { base: 129,  tariff: 1.00 },
    EUR: { base: 119,  tariff: 1.00 },
    INR: { base: 10499, tariff: 1.18 },
  },
};

const CURRENCY_META = {
  USD: { symbol: "$",  locale: "en-US", code: "USD" },
  EUR: { symbol: "€",  locale: "de-DE", code: "EUR" },
  INR: { symbol: "₹",  locale: "en-IN", code: "INR" },
};

const ANNUAL_DISCOUNT = 0.20;

/**
 * Pure computation — no React state involved.
 * Returns the formatted display price string for a given plan/billing/currency.
 */
function computePrice(planKey, currency, isAnnual) {
  const { base, tariff } = PRICE_MATRIX[planKey][currency];
  const { symbol, locale } = CURRENCY_META[currency];

  // Apply regional tariff
  const tariffedBase = base * tariff;

  // Monthly display price
  const monthlyRate = isAnnual
    ? tariffedBase * (1 - ANNUAL_DISCOUNT)
    : tariffedBase;

  // Format to nearest integer for cleanliness
  const formatted = Math.round(monthlyRate).toLocaleString(locale);
  return `${symbol}${formatted}`;
}

function computeAnnualTotal(planKey, currency, isAnnual) {
  if (!isAnnual) return null;
  const { base, tariff } = PRICE_MATRIX[planKey][currency];
  const { symbol, locale } = CURRENCY_META[currency];
  const tariffedBase = base * tariff;
  const annual = Math.round(tariffedBase * (1 - ANNUAL_DISCOUNT) * 12);
  return `${symbol}${annual.toLocaleString(locale)} / yr`;
}

// ─────────────────────────────────────────────────────────────────────────────
// PLAN DEFINITIONS — static, never re-computed
// ─────────────────────────────────────────────────────────────────────────────
const PLANS = [
  {
    key: "starter",
    name: "Starter",
    tagline: "Perfect for solo builders",
    cta: "Get started free",
    featured: false,
    features: [
      "Up to 3 projects",
      "10 GB storage",
      "Community support",
      "Basic analytics",
      "API access",
    ],
  },
  {
    key: "pro",
    name: "Pro",
    tagline: "Built for high-growth teams",
    cta: "Start Pro trial",
    featured: true,
    features: [
      "Unlimited projects",
      "100 GB storage",
      "Priority support",
      "Advanced analytics",
      "Team collaboration",
      "Custom domains",
      "SSO / SAML",
    ],
  },
  {
    key: "enterprise",
    name: "Enterprise",
    tagline: "Scale without compromise",
    cta: "Contact sales",
    featured: false,
    features: [
      "Everything in Pro",
      "1 TB storage",
      "Dedicated SLA",
      "Audit logs",
      "Custom contracts",
      "Multi-region deploy",
      "On-prem option",
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// PRICING COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function PricingMatrix() {
  // ── Control state (toggles themselves need state; price DISPLAY does not) ──
  // We use refs for the mutable control values so we never re-render the cards.
  const billingRef   = useRef("monthly"); // "monthly" | "annual"
  const currencyRef  = useRef("USD");

  // Refs pointing at each plan's price DOM nodes (populated by card render)
  // priceRefs.current = { starter: { price, annual }, pro: { ... }, ... }
  const priceRefs = useRef({});

  // Toggle button DOM refs for visual-only active styling
  const billingMonthlyBtnRef = useRef(null);
  const billingAnnualBtnRef  = useRef(null);
  const currencyBtnRefs      = useRef({});
  const savingsBadgeRef      = useRef(null);
  const thumbRef             = useRef(null); // pill slider thumb

  // ── DOM mutation helper — ZERO React re-render ──────────────────────────
  const mutateAllPrices = useCallback(() => {
    const isAnnual  = billingRef.current === "annual";
    const currency  = currencyRef.current;

    PLANS.forEach(({ key }) => {
      const nodes = priceRefs.current[key];
      if (!nodes) return;

      nodes.price.textContent  = computePrice(key, currency, isAnnual);

      const annual = computeAnnualTotal(key, currency, isAnnual);
      if (nodes.annual) {
        nodes.annual.textContent = annual ?? "";
        nodes.annual.style.opacity = isAnnual ? "1" : "0";
      }
      if (nodes.period) {
        nodes.period.textContent = "/ mo";
      }
    });

    // Update savings badge visibility
    if (savingsBadgeRef.current) {
      savingsBadgeRef.current.style.opacity = isAnnual ? "1" : "0";
      savingsBadgeRef.current.style.transform = isAnnual
        ? "translateY(0) scale(1)"
        : "translateY(4px) scale(0.9)";
    }
  }, []);

  // ── Billing toggle ───────────────────────────────────────────────────────
  const handleBillingToggle = useCallback((mode) => {
    if (billingRef.current === mode) return;
    billingRef.current = mode;

    // Visually update toggle buttons without re-render
    [billingMonthlyBtnRef, billingAnnualBtnRef].forEach((ref, i) => {
      const isActive = (i === 0 && mode === "monthly") || (i === 1 && mode === "annual");
      if (ref.current) {
        ref.current.setAttribute("data-active", isActive ? "true" : "false");
      }
    });

    // Animate thumb slider
    if (thumbRef.current) {
      thumbRef.current.style.transform =
        mode === "annual" ? "translateX(100%)" : "translateX(0%)";
    }

    mutateAllPrices();
  }, [mutateAllPrices]);

  // ── Currency switcher ────────────────────────────────────────────────────
  const handleCurrencyChange = useCallback((cur) => {
    if (currencyRef.current === cur) return;

    // De-activate previous
    const prevBtn = currencyBtnRefs.current[currencyRef.current];
    if (prevBtn) prevBtn.setAttribute("data-active", "false");

    currencyRef.current = cur;

    const nextBtn = currencyBtnRefs.current[cur];
    if (nextBtn) nextBtn.setAttribute("data-active", "true");

    mutateAllPrices();
  }, [mutateAllPrices]);

  // ── Register a plan's price DOM nodes ───────────────────────────────────
  const registerPriceNode = useCallback((planKey, role) => (el) => {
    if (!priceRefs.current[planKey]) priceRefs.current[planKey] = {};
    if (el) priceRefs.current[planKey][role] = el;
  }, []);

  return (
    <section className="relative bg-transparent min-h-screen py-20 px-4 overflow-hidden font-sans">

      {/* ── Ambient background glows ─────────────────────────────────── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(59,130,246,0.12) 0%, transparent 70%)",
        }}
      />

      {/* ── Section header ───────────────────────────────────────────── */}
      <header className="text-center mb-14 relative z-10">
        <p className="inline-flex items-center gap-1.5 text-mystic-mint text-xs font-mono tracking-widest uppercase mb-4">
          <ArrowTrendingUpIcon className="w-3.5 h-3.5" />
          Transparent pricing
        </p>
        <h2 className="text-arctic-powder text-4xl md:text-5xl font-bold tracking-tight mb-3">
          Choose your plan
        </h2>
        <p className="text-arctic-powder/50 text-lg max-w-xl mx-auto">
          One codebase, every market. Pay in your currency, cancel any time.
        </p>
      </header>

      {/* ── Controls row ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mb-14 relative z-10">

        {/* Billing toggle pill */}
        <div className="relative flex items-center bg-arctic-powder/5 border border-arctic-powder/10 rounded-full p-1 gap-1">
          {/* Animated thumb (CSS only, no JS re-render) */}
          <span
            ref={thumbRef}
            aria-hidden="true"
            className="absolute left-1 top-1 bottom-1 w-[calc(50%-4px)] rounded-full bg-mystic-mint/20 border border-mystic-mint/30 transition-transform duration-300 ease-in-out pointer-events-none"
          />
          <button
            ref={billingMonthlyBtnRef}
            data-active="true"
            onClick={() => handleBillingToggle("monthly")}
            className="relative z-10 px-5 py-1.5 rounded-full text-sm font-medium transition-colors duration-150 ease-out
              text-arctic-powder/60 data-[active=true]:text-arctic-powder focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mystic-mint"
          >
            Monthly
          </button>
          <button
            ref={billingAnnualBtnRef}
            data-active="false"
            onClick={() => handleBillingToggle("annual")}
            className="relative z-10 px-5 py-1.5 rounded-full text-sm font-medium transition-colors duration-150 ease-out
              text-arctic-powder/60 data-[active=true]:text-arctic-powder focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mystic-mint"
          >
            Annual
          </button>
        </div>

        {/* Savings badge */}
        <span
          ref={savingsBadgeRef}
          className="text-xs font-mono font-semibold text-deep-saffron bg-deep-saffron/10 border border-deep-saffron/30 px-3 py-1 rounded-full transition-all duration-200 ease-out"
          style={{ opacity: 0, transform: "translateY(4px) scale(0.9)" }}
        >
          Save 20% annually
        </span>

        {/* Currency switcher */}
        <div
          className="flex items-center bg-arctic-powder/5 border border-arctic-powder/10 rounded-full p-1 gap-0.5"
          role="group"
          aria-label="Select currency"
        >
          {(["INR", "USD", "EUR"]).map((cur) => (
            <button
              key={cur}
              ref={(el) => { currencyBtnRefs.current[cur] = el; }}
              data-active={cur === "USD" ? "true" : "false"}
              onClick={() => handleCurrencyChange(cur)}
              className="px-4 py-1.5 rounded-full text-xs font-mono font-semibold transition-all duration-150 ease-out
                text-arctic-powder/40
                data-[active=true]:text-arctic-powder
                data-[active=true]:bg-arctic-powder/10
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mystic-mint"
            >
              {cur}
            </button>
          ))}
        </div>
      </div>

      {/* ── Pricing cards grid ───────────────────────────────────────── */}
      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {PLANS.map((plan) => (
          <PlanCard
            key={plan.key}
            plan={plan}
            defaultCurrency="USD"
            registerPriceNode={registerPriceNode}
          />
        ))}
      </div>

      {/* ── Footer note ──────────────────────────────────────────────── */}
      <p className="text-center text-arctic-powder/30 text-xs font-mono mt-12 flex items-center justify-center gap-1.5">
        <ArrowPathIcon className="w-3 h-3" />
        Prices include applicable regional taxes. All plans billed in selected currency.
      </p>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PLAN CARD — renders once, never re-renders
// ─────────────────────────────────────────────────────────────────────────────
function PlanCard({ plan, defaultCurrency, registerPriceNode }) {
  const initialPrice  = computePrice(plan.key, defaultCurrency, false);

  return (
    <article
      className={[
        "relative flex flex-col rounded-2xl border transition-transform duration-200 ease-out hover:-translate-y-1",
        "hover:shadow-[0_0_40px_-8px] focus-within:shadow-[0_0_40px_-8px]",
        plan.featured
          ? "bg-mystic-mint/5 border-mystic-mint/40 hover:shadow-mystic-mint/20 focus-within:shadow-mystic-mint/20"
          : "bg-arctic-powder/[0.03] border-arctic-powder/10 hover:shadow-arctic-powder/10",
      ].join(" ")}
    >
      {/* Featured badge */}
      {plan.featured && (
        <div className="absolute -top-px left-1/2 -translate-x-1/2">
          <span className="inline-block bg-mystic-mint text-nocturnal-expedition text-[10px] font-mono font-bold tracking-widest uppercase px-4 py-1 rounded-b-lg">
            Most popular
          </span>
        </div>
      )}

      <div className="p-8 flex flex-col flex-1">
        {/* Plan name & tagline */}
        <header className="mb-8">
          <h3 className="text-arctic-powder font-semibold text-lg mb-1 flex items-center gap-2">
            <LinkSolidIcon className="w-4 h-4 text-mystic-mint opacity-60" />
            {plan.name}
          </h3>
          <p className="text-arctic-powder/40 text-sm">{plan.tagline}</p>
        </header>

        {/* ── Price block — DOM is mutated directly, no re-render ─── */}
        <div className="mb-8">
          <div className="flex items-end gap-1 leading-none">
            <span
              ref={registerPriceNode(plan.key, "price")}
              className="text-arctic-powder text-5xl font-bold tracking-tight font-mono transition-opacity duration-150"
            >
              {initialPrice}
            </span>
            <span
              ref={registerPriceNode(plan.key, "period")}
              className="text-arctic-powder/40 text-sm mb-1.5"
            >
              / mo
            </span>
          </div>
          {/* Annual total — toggled via opacity to avoid layout shift */}
          <p
            ref={registerPriceNode(plan.key, "annual")}
            className="text-arctic-powder/40 text-xs font-mono mt-1.5 transition-opacity duration-200"
            style={{ opacity: 0 }}
          />
        </div>

        {/* Trend indicator */}
        <div className="flex items-center gap-1.5 mb-8">
          <ArrowTrendingUpIcon className="w-3.5 h-3.5 text-deep-saffron" />
          <span className="text-deep-saffron text-[11px] font-mono">
            +{plan.key === "starter" ? "12" : plan.key === "pro" ? "34" : "89"}% teams this quarter
          </span>
        </div>

        {/* Feature list */}
        <ul className="space-y-2.5 mb-10 flex-1">
          {plan.features.map((feat) => (
            <li key={feat} className="flex items-start gap-2.5 text-sm text-arctic-powder/70">
              <span className="mt-0.5 w-4 h-4 rounded-full bg-mystic-mint/15 flex-shrink-0 flex items-center justify-center">
                <ChevronRightIcon className="w-2.5 h-2.5 text-mystic-mint" />
              </span>
              {feat}
            </li>
          ))}
        </ul>

        {/* CTA */}
        <button
          className={[
            "w-full py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-150 ease-out",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-nocturnal-expedition",
            plan.featured
              ? "bg-mystic-mint text-nocturnal-expedition hover:brightness-110 focus-visible:ring-mystic-mint"
              : "bg-arctic-powder/8 text-arctic-powder border border-arctic-powder/15 hover:bg-arctic-powder/15 focus-visible:ring-arctic-powder/50",
          ].join(" ")}
        >
          {plan.cta}
        </button>
      </div>
    </article>
  );
}
