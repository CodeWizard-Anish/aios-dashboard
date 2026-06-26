"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import {
  ChartPieIcon,
  Cog8ToothIcon,
  Cube16SolidIcon,
  ChevronDownIcon,
  ChevronUpSolidIcon,
  ArrowTrendingUpIcon,
  SearchIcon,
  LinkIcon,
  XMarkIcon,
} from "./Icons";

// ─────────────────────────────────────────────────────────────────────────────
// BENTO NODE DEFINITIONS
// ─────────────────────────────────────────────────────────────────────────────
const BENTO_NODES = [
  {
    id: "analytics",
    label: "Analytics",
    icon: ChartPieIcon,
    iconColor: "text-mystic-mint",
    accent: "mystic-mint",
    span: "md:col-span-2",         // wide card on desktop
    summary: "Real-time data across every channel, unified in one dashboard.",
    body: (
      <>
        <p className="text-arctic-powder/60 text-sm leading-relaxed mb-4">
          Track acquisition, engagement, and revenue with sub-second latency. Our
          streaming pipeline processes over 50 000 events/second without sampling.
        </p>
        <ul className="space-y-2">
          {["Cohort analysis", "Funnel visualisation", "Custom event schemas", "Exportable to BigQuery"].map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-arctic-powder/70">
              <span className="w-1.5 h-1.5 rounded-full bg-mystic-mint flex-shrink-0" />
              {f}
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    id: "configuration",
    label: "Configuration",
    icon: Cog8ToothIcon,
    iconColor: "text-deep-saffron",
    accent: "deep-saffron",
    span: "md:col-span-1",
    summary: "Zero-downtime config changes pushed globally in under 200 ms.",
    body: (
      <p className="text-arctic-powder/60 text-sm leading-relaxed">
        Feature flags, A/B experiments, and remote config — all version-controlled
        and auditable. Roll back any change with a single click.
      </p>
    ),
  },
  {
    id: "infrastructure",
    label: "Infrastructure",
    icon: Cube16SolidIcon,
    iconColor: "text-forsythia",
    accent: "forsythia",
    span: "md:col-span-1",
    summary: "Multi-region deploys with automatic failover and 99.99 % SLA.",
    body: (
      <p className="text-arctic-powder/60 text-sm leading-relaxed">
        Containerised workloads distributed across 12 availability zones.
        Auto-scaling handles 100× traffic spikes with no manual intervention.
      </p>
    ),
  },
  {
    id: "integrations",
    label: "Integrations",
    icon: LinkIcon,
    iconColor: "text-oceanic-noir",
    accent: "oceanic-noir",
    span: "md:col-span-2",
    summary: "230+ native connectors — from Slack to Salesforce, wired in minutes.",
    body: (
      <>
        <p className="text-arctic-powder/60 text-sm leading-relaxed mb-4">
          Our webhook engine and OAuth 2.0 library handle auth, retries, and
          schema mapping so your team ships integrations, not plumbing.
        </p>
        <div className="flex flex-wrap gap-2">
          {["Slack", "Stripe", "Salesforce", "HubSpot", "GitHub", "Jira"].map((t) => (
            <span
              key={t}
              className="text-xs font-mono text-arctic-powder/50 bg-arctic-powder/5 border border-arctic-powder/10 px-2.5 py-1 rounded-md"
            >
              {t}
            </span>
          ))}
        </div>
      </>
    ),
  },
  {
    id: "search",
    label: "Global Search",
    icon: SearchIcon,
    iconColor: "text-arctic-powder",
    accent: "arctic-powder",
    span: "md:col-span-1",
    summary: "Full-text semantic search across all your data — instant results.",
    body: (
      <p className="text-arctic-powder/60 text-sm leading-relaxed">
        Powered by vector embeddings and BM25 hybrid ranking. Relevance tuning
        via a simple UI, no search-ops team required.
      </p>
    ),
  },
];

const MOBILE_BREAKPOINT = 768; // px — matches Tailwind md:

// ─────────────────────────────────────────────────────────────────────────────
// BENTO-TO-ACCORDION WRAPPER
// ─────────────────────────────────────────────────────────────────────────────
export default function BentoAccordionWrapper() {
  // Active index shared between both layouts
  const activeIndexRef   = useRef(null);    // null = none
  const isMobileRef      = useRef(false);

  // Accordion panel refs for WAAPI
  const accordionBodyRefs  = useRef({});   // { nodeId: HTMLElement }
  const accordionChevRefs  = useRef({});   // { nodeId: HTMLElement }

  // Bento card refs for desktop hover highlight
  const bentoCardRefs = useRef({});        // { nodeId: HTMLElement }

  // Minimal React state only for toggling layout mode (class swap)
  // This is necessary so Next.js hydration tracks the layout boundary.
  // Prices / content are NOT driven through state.
  const [isMobile, setIsMobile] = useState(false);

  // ── Accordion open/close via WAAPI (no framer, no CSS class toggle) ──
  const openAccordionPanel = useCallback((id) => {
    const el = accordionBodyRefs.current[id];
    if (!el) return;

    // Measure natural height then collapse → expand
    el.style.display   = "block";
    el.style.overflow  = "hidden";
    const targetHeight = el.scrollHeight + "px";

    el.animate(
      [
        { height: "0px", opacity: "0" },
        { height: targetHeight, opacity: "1" },
      ],
      { duration: 350, easing: "cubic-bezier(0.4,0,0.2,1)", fill: "forwards" }
    );

    // Rotate chevron 180°
    const chev = accordionChevRefs.current[id];
    if (chev) {
      chev.animate(
        [{ transform: "rotate(0deg)" }, { transform: "rotate(180deg)" }],
        { duration: 200, easing: "ease-out", fill: "forwards" }
      );
    }
  }, []);

  const closeAccordionPanel = useCallback((id) => {
    const el = accordionBodyRefs.current[id];
    if (!el) return;
    const currentHeight = el.scrollHeight + "px";

    const anim = el.animate(
      [
        { height: currentHeight, opacity: "1" },
        { height: "0px", opacity: "0" },
      ],
      { duration: 300, easing: "cubic-bezier(0.4,0,0.2,1)", fill: "forwards" }
    );
    anim.onfinish = () => {
      el.style.display = "none";
    };

    const chev = accordionChevRefs.current[id];
    if (chev) {
      chev.animate(
        [{ transform: "rotate(180deg)" }, { transform: "rotate(0deg)" }],
        { duration: 200, easing: "ease-out", fill: "forwards" }
      );
    }
  }, []);

  // ── Accordion header click ───────────────────────────────────────────
  const handleAccordionToggle = useCallback((id) => {
    const prevId = activeIndexRef.current;

    if (prevId !== null && prevId !== id) {
      closeAccordionPanel(prevId);
    }

    if (prevId === id) {
      activeIndexRef.current = null;
      closeAccordionPanel(id);
    } else {
      activeIndexRef.current = id;
      openAccordionPanel(id);
    }
  }, [closeAccordionPanel, openAccordionPanel]);

  // ── Bento desktop hover/click ────────────────────────────────────────
  const handleBentoActivate = useCallback((id) => {
    const prevId = activeIndexRef.current;

    // Remove highlight from previous card
    if (prevId && bentoCardRefs.current[prevId]) {
      bentoCardRefs.current[prevId].setAttribute("data-active", "false");
    }

    if (prevId === id) {
      activeIndexRef.current = null;
    } else {
      activeIndexRef.current = id;
      if (bentoCardRefs.current[id]) {
        bentoCardRefs.current[id].setAttribute("data-active", "true");
      }
    }
  }, []);

  const handleBentoDeactivate = useCallback((id) => {
    // Only clear hover highlight if not "clicked active"
    // We use a separate data attr to distinguish click-locked vs hover
    const card = bentoCardRefs.current[id];
    if (card && card.getAttribute("data-click-locked") !== "true") {
      card.setAttribute("data-active", "false");
    }
  }, []);

  const handleBentoClick = useCallback((id) => {
    const prevId = activeIndexRef.current;

    // Unlock previous
    if (prevId && bentoCardRefs.current[prevId]) {
      bentoCardRefs.current[prevId].setAttribute("data-click-locked", "false");
      bentoCardRefs.current[prevId].setAttribute("data-active", "false");
    }

    if (prevId === id) {
      activeIndexRef.current = null;
    } else {
      activeIndexRef.current = id;
      if (bentoCardRefs.current[id]) {
        bentoCardRefs.current[id].setAttribute("data-click-locked", "true");
        bentoCardRefs.current[id].setAttribute("data-active", "true");
      }
    }
  }, []);

  // ── Resize observer — state transfer logic ───────────────────────────
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);

    const handleChange = (e) => {
      const nowMobile = e.matches;
      const wasMobile = isMobileRef.current;
      isMobileRef.current = nowMobile;
      setIsMobile(nowMobile);

      const currentActiveId = activeIndexRef.current;

      if (!wasMobile && nowMobile) {
        // Desktop → Mobile: transfer active bento card → open accordion panel
        if (currentActiveId) {
          // Close all accordion panels first (DOM might be freshly mounted)
          // Then open the active one after a frame to let the layout settle
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              openAccordionPanel(currentActiveId);
            });
          });
        }
      } else if (wasMobile && !nowMobile) {
        // Mobile → Desktop: reflect open accordion → highlighted bento card
        if (currentActiveId) {
          // Close accordion panel (it's unmounted visually but refs persist)
          requestAnimationFrame(() => {
            if (bentoCardRefs.current[currentActiveId]) {
              bentoCardRefs.current[currentActiveId].setAttribute("data-active", "true");
              bentoCardRefs.current[currentActiveId].setAttribute("data-click-locked", "true");
            }
          });
        }
      }
    };

    // Initialise
    isMobileRef.current = mq.matches;
    setIsMobile(mq.matches);

    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, [openAccordionPanel]);

  // ── Register helpers ─────────────────────────────────────────────────
  const registerAccordionBody = useCallback((id) => (el) => {
    if (el) {
      accordionBodyRefs.current[id] = el;
      el.style.display  = "none";  // start closed
      el.style.overflow = "hidden";
      el.style.height   = "0px";
    }
  }, []);

  const registerAccordionChev = useCallback((id) => (el) => {
    if (el) accordionChevRefs.current[id] = el;
  }, []);

  const registerBentoCard = useCallback((id) => (el) => {
    if (el) bentoCardRefs.current[id] = el;
  }, []);

  return (
    <section className="bg-transparent py-20 px-4 font-sans">
      <header className="text-center mb-14 max-w-2xl mx-auto">
        <p className="text-mystic-mint text-xs font-mono tracking-widest uppercase mb-3">
          Platform capabilities
        </p>
        <h2 className="text-arctic-powder text-4xl md:text-5xl font-bold tracking-tight mb-3">
          Everything you need
        </h2>
        <p className="text-arctic-powder/50 text-lg">
          One platform. Every tool your team reaches for — already there.
        </p>
      </header>

      {/* ── DESKTOP: Bento grid ──────────────────────────────────────── */}
      {!isMobile && (
        <div
          className="max-w-5xl mx-auto grid grid-cols-3 auto-rows-auto gap-4"
          role="list"
          aria-label="Feature grid"
        >
          {BENTO_NODES.map((node) => (
            <BentoCard
              key={node.id}
              node={node}
              registerCard={registerBentoCard(node.id)}
              onActivate={() => handleBentoActivate(node.id)}
              onDeactivate={() => handleBentoDeactivate(node.id)}
              onClick={() => handleBentoClick(node.id)}
            />
          ))}
        </div>
      )}

      {/* ── MOBILE: Accordion ───────────────────────────────────────── */}
      {isMobile && (
        <div
          className="max-w-xl mx-auto flex flex-col gap-2"
          role="list"
          aria-label="Feature accordion"
        >
          {BENTO_NODES.map((node) => (
            <AccordionItem
              key={node.id}
              node={node}
              registerBody={registerAccordionBody(node.id)}
              registerChev={registerAccordionChev(node.id)}
              onToggle={() => handleAccordionToggle(node.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BENTO CARD
// ─────────────────────────────────────────────────────────────────────────────
function BentoCard({ node, registerCard, onActivate, onDeactivate, onClick }) {
  const Icon = node.icon;

  return (
    <article
      ref={registerCard}
      data-active="false"
      data-click-locked="false"
      role="listitem"
      onClick={onClick}
      onMouseEnter={onActivate}
      onMouseLeave={onDeactivate}
      className={[
        node.span,
        "group relative rounded-2xl border p-7 cursor-pointer overflow-hidden",
        "border-arctic-powder/10 bg-arctic-powder/[0.03]",
        // Micro-interaction: 150ms ease-out (hover scale + glow)
        "transition-all duration-[150ms] ease-out",
        "hover:-translate-y-0.5 hover:border-arctic-powder/20 hover:bg-arctic-powder/[0.06]",
        // Click-active glow via data-active
        "data-[active=true]:border-mystic-mint/30 data-[active=true]:bg-mystic-mint/[0.04]",
        "data-[active=true]:shadow-[0_0_32px_-8px] data-[active=true]:shadow-mystic-mint/20",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mystic-mint",
      ].join(" ")}
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
    >
      {/* Ambient radial glow — transitions with the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 data-[active=true]:opacity-100 transition-opacity duration-[150ms] ease-out"
        style={{
          background:
            "radial-gradient(ellipse at top left, rgba(134,239,172,0.07) 0%, transparent 65%)",
        }}
      />

      <div className="relative z-10">
        {/* Icon */}
        <div className="mb-5 flex items-center justify-between">
          <div
            className={`w-10 h-10 rounded-xl bg-arctic-powder/5 border border-arctic-powder/10 flex items-center justify-center
              transition-colors duration-[150ms] ease-out group-hover:border-arctic-powder/20`}
          >
            <Icon className={`w-5 h-5 ${node.iconColor}`} />
          </div>
          <ArrowTrendingUpIcon className="w-4 h-4 text-arctic-powder/20 group-hover:text-arctic-powder/40 transition-colors duration-[150ms] ease-out" />
        </div>

        {/* Label & summary */}
        <h3 className="text-arctic-powder font-semibold text-base mb-2 tracking-tight">
          {node.label}
        </h3>
        <p className="text-arctic-powder/45 text-sm leading-relaxed">
          {node.summary}
        </p>
      </div>
    </article>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ACCORDION ITEM — body animated via WAAPI, triggered by parent handler
// ─────────────────────────────────────────────────────────────────────────────
function AccordionItem({ node, registerBody, registerChev, onToggle }) {
  const Icon = node.icon;

  return (
    <article
      role="listitem"
      className="rounded-xl border border-arctic-powder/10 bg-arctic-powder/[0.03] overflow-hidden"
    >
      {/* Accordion header / trigger */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-mystic-mint
          transition-colors duration-[150ms] ease-out
          hover:bg-arctic-powder/[0.04]"
        aria-expanded="false"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-arctic-powder/5 border border-arctic-powder/10 flex items-center justify-center flex-shrink-0">
            <Icon className={`w-4 h-4 ${node.iconColor}`} />
          </div>
          <div>
            <p className="text-arctic-powder font-semibold text-sm">{node.label}</p>
            <p className="text-arctic-powder/40 text-xs mt-0.5 leading-snug">{node.summary}</p>
          </div>
        </div>
        {/* Chevron — rotated via WAAPI from parent */}
        <ChevronDownIcon
          ref={registerChev}
          className="w-4 h-4 text-arctic-powder/40 flex-shrink-0"
        />
      </button>

      {/* Accordion body — display toggled + WAAPI height animation */}
      <div ref={registerBody} className="px-5 pb-5 pt-1">
        <div className="border-t border-arctic-powder/8 pt-4">
          {node.body}
        </div>
      </div>
    </article>
  );
}
