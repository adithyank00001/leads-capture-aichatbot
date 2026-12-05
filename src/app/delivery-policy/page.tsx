import type { Metadata } from "next";

import {
  LegalH2,
  LegalP,
  LegalPageShell,
  LegalSection,
} from "@/components/legal/legal-page-shell";
import { publicConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: `Shipping & Delivery Policy — ${publicConfig.appName}`,
  description:
    "Digital delivery policy for growscaleX products — instant on-screen download and automated email delivery.",
};

export default function DeliveryPolicyPage() {
  return (
    <LegalPageShell
      title="Shipping & Delivery Policy"
      updated="December 2, 2026"
    >
      <LegalP>
        This Shipping &amp; Delivery Policy outlines how GrowScaleX delivers
        products to our customers.
      </LegalP>

      <LegalSection>
        <LegalH2>1. Digital Delivery Only</LegalH2>
        <LegalP>
          All products sold on GrowScaleX are 100% digital downloadable assets.
          We do not sell physical goods, and therefore, no physical shipping or
          courier delivery is required or provided. No shipping charges will
          apply to any of your orders.
        </LegalP>
      </LegalSection>

      <LegalSection>
        <LegalH2>2. How You Will Receive Your Product</LegalH2>
        <LegalP>
          Upon successful payment confirmation, your digital product will be
          delivered in the following ways:
        </LegalP>
        <ul className="list-disc space-y-2 pl-5 text-[17px] leading-relaxed text-[#3D4F63]">
          <li>
            <strong className="font-semibold text-[var(--landing-navy)]">
              Instant On-Screen Access:
            </strong>{" "}
            A download button or digital access link will be displayed on
            the final checkout success screen.
          </li>
          <li>
            <strong className="font-semibold text-[var(--landing-navy)]">
              Email Delivery:
            </strong>{" "}
            A confirmation email containing your download links or access
            instructions will be sent automatically to the email address you
            entered during checkout.
          </li>
        </ul>
      </LegalSection>

      <LegalSection>
        <LegalH2>3. Delivery Timeline</LegalH2>
        <LegalP>
          Delivery is strictly electronic and is processed instantly. You should
          receive access to your files within seconds of a successful
          transaction. In rare cases involving payment gateway delays or server
          syncing, email delivery may take up to 30 minutes.
        </LegalP>
      </LegalSection>

      <LegalSection>
        <LegalH2>4. Missing or Delayed Delivery</LegalH2>
        <LegalP>
          If you have completed your payment but have not received your digital
          files:
        </LegalP>
        <ul className="list-disc space-y-2 pl-5 text-[17px] leading-relaxed text-[#3D4F63]">
          <li>
            Please check your email&apos;s Spam, Junk, or Promotions folder, as
            automated delivery emails are occasionally filtered there.
          </li>
          <li>
            If you still cannot locate your access link after 30 minutes, please
            contact our support team with your Name and Email ID used for
            payment. We will manually verify your payment and send the files to
            you directly.
          </li>
        </ul>
      </LegalSection>

      <LegalSection>
        <LegalH2>5. Contact Us for Delivery Support</LegalH2>
        <LegalP>
          If you need any assistance with accessing your purchased files, please
          reach out to us:
        </LegalP>
        <LegalP>
          <strong className="font-semibold text-[var(--landing-navy)]">
            Email:
          </strong>{" "}
          <a
            href="mailto:support@growscalex.com"
            className="font-medium text-[var(--landing-orange)] hover:underline"
          >
            support@growscalex.com
          </a>
        </LegalP>
      </LegalSection>
    </LegalPageShell>
  );
}
