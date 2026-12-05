import type { Metadata } from "next";

import { ShopHomePage } from "@/components/store/shop-home-page";
import { storeFontVariables } from "@/lib/store/fonts";
import { isStoreProductHidden } from "@/lib/store/hidden-products";

import "./store/store.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export function generateMetadata(): Metadata {
  const indiaHidden = isStoreProductHidden("pan-india-leads-2026");
  const usaHidden =
    isStoreProductHidden("usa-leads") && isStoreProductHidden("usa-b2b-leads");
  const onlyToolsVisible = indiaHidden && usaHidden;

  const title = onlyToolsVisible
    ? "Digital Growth Tools & Business Templates | growscaleX Store"
    : indiaHidden
      ? "Curated B2B Business Directory & Growth Tools | growscaleX Store"
      : "Buy Premium Lead Databases | growscaleX Store";

  const description = onlyToolsVisible
    ? "Shop ready-to-use business outreach scripts and CRM pipeline templates. Instant digital download. Secure checkout with Cashfree."
    : indiaHidden
      ? "Shop curated USA B2B business directory and growth tools. Instant Google Drive delivery. Secure checkout with Cashfree."
      : "Shop verified PAN India leads, USA leads, and growth tools. Instant Google Drive delivery. Secure checkout with Cashfree.";

  const shortDescription = onlyToolsVisible
    ? "Shop ready-to-use business outreach scripts and CRM pipeline templates. Instant digital delivery."
    : indiaHidden
      ? "Shop curated USA B2B business directory and growth tools. Instant delivery."
      : "Shop verified PAN India leads, USA leads, and growth tools. Instant delivery.";

  return {
    title: {
      absolute: title,
    },
    description,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
    openGraph: {
      title,
      description: shortDescription,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: shortDescription,
    },
  };
}

export default function HomePage() {
  return (
    <div className={`${storeFontVariables} min-h-full`}>
      <ShopHomePage />
    </div>
  );
}
