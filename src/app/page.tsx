import type { Metadata } from "next";

import { ShopHomePage } from "@/components/store/shop-home-page";
import { storeFontVariables } from "@/lib/store/fonts";
import { isStoreProductHidden } from "@/lib/store/hidden-products";

import "./store/store.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export function generateMetadata(): Metadata {
  const onlyUsaVisible = isStoreProductHidden("pan-india-leads-2026");
  return {
    title: {
      absolute: onlyUsaVisible
        ? "Curated B2B Business Directory & Growth Tools | growscaleX Store"
        : "Buy Premium Lead Databases | growscaleX Store",
    },
    description: onlyUsaVisible
      ? "Shop curated USA B2B business directory and growth tools. Instant Google Drive delivery. Secure checkout with Cashfree."
      : "Shop verified PAN India leads, USA leads, and growth tools. Instant Google Drive delivery. Secure checkout with Cashfree.",
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
    openGraph: {
      title: onlyUsaVisible
        ? "Curated B2B Business Directory & Growth Tools | growscaleX Store"
        : "Buy Premium Lead Databases | growscaleX Store",
      description: onlyUsaVisible
        ? "Shop curated USA B2B business directory and growth tools. Instant Google Drive delivery."
        : "Shop verified PAN India leads, USA leads, and growth tools. Instant Google Drive delivery.",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: onlyUsaVisible
        ? "Curated B2B Business Directory & Growth Tools | growscaleX Store"
        : "Buy Premium Lead Databases | growscaleX Store",
      description: onlyUsaVisible
        ? "Shop curated USA B2B business directory and growth tools. Instant delivery."
        : "Shop verified PAN India leads, USA leads, and growth tools. Instant delivery.",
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
