import Link from "next/link";
import PricingToggleGrid from "@/components/PricingToggleGrid";
import { getLiveCmsData } from "@/lib/cmsStore";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Monthly Fee Plans",
  description: "Transparent monthly Quran tuition plans with Free 3-Day Trial Classes, Female Aalimahs, and Certificates.",
  alternates: { canonical: "/pricing" }
};

export default async function PricingPage() {
  const { plans } = await getLiveCmsData();

  return (
    <main>
      <section className="detail-hero">
        <div className="container">
          <Link href="/" className="back-pill">← Back to Home</Link>
          <span className="sec-pill" style={{ marginLeft: 8 }}>Monthly Fees</span>
          <h1 style={{ fontSize: "clamp(1.85rem,3.6vw,2.9rem)", margin: "10px 0 8px" }}>
            Affordable 1-on-1 Quran Tuition Plans
          </h1>
          <p style={{ color: "var(--muted)", maxWidth: 720 }}>
            Start with <strong>3 Free Trial Classes</strong> — zero advance fee. Tap any plan to view the complete list of subjects taught in that plan.
          </p>
        </div>
      </section>

      <section>
        <div className="container">
          <PricingToggleGrid items={plans} mode="plans" />
        </div>
      </section>
    </main>
  );
}
