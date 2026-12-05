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
    <LegalPageShell title="Contact" updated="December 2, 2026">
      <LegalP>
        For transactional inquiries, delivery clarifications, and storefront
        correspondence, reach the Operator at the channel below.
      </LegalP>

      <div className="space-y-3">
        <div className="rounded-lg border border-[#D8E2EC] bg-[#F7FAFC] px-4 py-4 sm:px-5">
          <p className="text-sm font-medium text-[var(--landing-navy)]">Email</p>
          <a
            href="mailto:support@growscalex.com"
            className="mt-1 inline-block text-[17px] font-semibold text-[var(--landing-orange)] hover:underline"
          >
            support@growscalex.com
          </a>
          <p className="mt-2 text-sm leading-relaxed text-[#5B6B7C]">
            Email us for order help or delivery support.
          </p>
        </div>

        <div className="rounded-lg border border-[#D8E2EC] bg-[#F7FAFC] px-4 py-4 sm:px-5">
          <p className="text-sm font-medium text-[var(--landing-navy)]">
            Legal Entity
          </p>
          <p className="mt-1 text-[17px] font-semibold text-[var(--landing-navy)]">
            GrowScaleX (Proprietor: Adithyan K)
          </p>
        </div>

        <div className="rounded-lg border border-[#D8E2EC] bg-[#F7FAFC] px-4 py-4 sm:px-5">
          <p className="text-sm font-medium text-[var(--landing-navy)]">
            Phone / WhatsApp Support
          </p>
          <p className="mt-1 text-[17px] font-semibold text-[var(--landing-navy)]">
            <a
              href="tel:+918891993882"
              className="text-[var(--landing-orange)] hover:underline"
            >
              +91 8891993882
            </a>{" "}
            <span className="text-sm font-normal text-[#5B6B7C]">
              (Mon–Sat, 10:00 AM – 6:00 PM IST)
            </span>
          </p>
        </div>

        <div className="rounded-lg border border-[#D8E2EC] bg-[#F7FAFC] px-4 py-4 sm:px-5">
          <p className="text-sm font-medium text-[var(--landing-navy)]">
            Operating Address
          </p>
          <p className="mt-1 text-[17px] leading-relaxed text-[#3D4F63]">
            CHERVATHUR, Peringeth House, Behind Shiva Temple, Vadakumbad,
            Cheruvathur, Kovval, Kasargod, Pin Code 671313
          </p>
        </div>
      </div>
    </LegalPageShell>
  );
}
