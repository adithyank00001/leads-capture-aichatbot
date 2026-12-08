import type { Metadata } from "next";

import { LegalPageShell, LegalP } from "@/components/legal/legal-page-shell";
import { publicConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: `Contact — ${publicConfig.appName}`,
  description:
    "Contact growscaleX support for digital product storefront questions at support@growscalex.com.",
};

export default function ContactPage() {
  return (
    <LegalPageShell title="Contact" updated="December 2, 2026" hidePersonalName>
      <LegalP>
        For transactional inquiries, delivery clarifications, and storefront
        correspondence, reach the Operator at the channel below.
      </LegalP>

      <div className="space-y-3">
        <div className="rounded-lg border-2 border-[var(--landing-orange)]/45 bg-[#FFF8F1] px-4 py-4 shadow-xs sm:px-5">
          <p className="text-sm font-medium text-[var(--landing-navy)]">Email</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <a
              href="mailto:support@growscalex.com"
              className="text-[17px] font-semibold text-[var(--landing-orange)] hover:underline"
            >
              support@growscalex.com
            </a>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-sm">
              <span
                className="h-2 w-2 rounded-full bg-emerald-200"
                aria-hidden="true"
              />
              Fastest Response
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#5B6B7C]">
            Email us for order help or delivery support.
          </p>
        </div>

        <div className="rounded-lg border border-[#D8E2EC] bg-[#F7FAFC] px-4 py-4 sm:px-5">
          <p className="text-sm font-medium text-[var(--landing-navy)]">
            Legal Entity
          </p>
          <p className="mt-1 text-[17px] font-semibold text-[var(--landing-navy)]">
            GrowScaleX
          </p>
        </div>

        <div className="rounded-lg border border-[#D8E2EC] bg-[#F7FAFC] px-4 py-4 sm:px-5">
          <p className="text-sm font-medium text-[var(--landing-navy)]">
            WhatsApp-Only Support
          </p>
          <p className="mt-1 text-[17px] font-semibold text-[var(--landing-navy)]">
            <a
              href="tel:+918891993882"
              className="text-[var(--landing-orange)] hover:underline"
            >
              +91 8891993882
            </a>
          </p>
        </div>
      </div>
    </LegalPageShell>
  );
}
