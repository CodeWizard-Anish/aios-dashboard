// app/page.jsx  (or pages/index.jsx for pages router)
// Drop-in demo page that renders all three hackathon components.

import HeroSection from "@/components/HeroSection";
import PricingMatrix from "@/components/PricingMatrix";
import BentoAccordionWrapper from "@/components/BentoAccordion";

export const metadata = {
  title: "Hackathon — Hero · Matrix Pricing · Bento Accordion",
};

export default function Page() {
  return (
    <main className="bg-transparent font-sans antialiased">
      {/* ── Component 0: Hero Section ── */}
      <HeroSection />

      {/* ── Component 1: Matrix-Driven Pricing ── */}
      <PricingMatrix />

      {/* ── Visual separator ── */}
      <div className="max-w-5xl mx-auto px-4">
        <hr className="border-arctic-powder/8" />
      </div>

      {/* ── Component 2: Bento-to-Accordion ── */}
      <BentoAccordionWrapper />
    </main>
  );
}
