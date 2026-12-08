import type { Metadata } from "next";

import { ShopHomePage } from "@/components/store/shop-home-page";
import { storeFontVariables } from "@/lib/store/fonts";

import "./store/store.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const HOME_TITLE = "Digital Growth Tools & Business Templates | growscaleX Store";
const HOME_DESCRIPTION =
  "Shop ready-to-use business outreach scripts and CRM pipeline templates. Instant digital download. Secure checkout with Cashfree.";
const HOME_SHORT_DESCRIPTION =
  "Shop ready-to-use business outreach scripts and CRM pipeline templates. Instant digital delivery.";

export function generateMetadata(): Metadata {
  return {
    title: {
      absolute: HOME_TITLE,
    },
    description: HOME_DESCRIPTION,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
    openGraph: {
      title: HOME_TITLE,
      description: HOME_SHORT_DESCRIPTION,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: HOME_TITLE,
      description: HOME_SHORT_DESCRIPTION,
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
