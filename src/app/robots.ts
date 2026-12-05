import type { MetadataRoute } from "next";

import {
  HIDDEN_STORE_PRODUCT_SLUGS,
  isStoreProductHidden,
} from "@/lib/store/hidden-products";
import {
  getPublishedStoreProducts,
  getStoreProductPath,
  LIVE_ADS_PRODUCT_SLUG,
} from "@/lib/store/products";

export default function robots(): MetadataRoute.Robots {
  const visibleProductPaths = getPublishedStoreProducts().map((product) =>
    getStoreProductPath(product),
  );
  const hiddenProductDisallows = HIDDEN_STORE_PRODUCT_SLUGS.filter(
    (slug) => slug !== "real-estate-leads",
  ).map((slug) =>
    slug === LIVE_ADS_PRODUCT_SLUG
      ? "/store/product$"
      : `/store/product/${slug}`,
  );

  return {
    rules: {
      userAgent: "*",
      allow: [
        "/",
        ...(!isStoreProductHidden(LIVE_ADS_PRODUCT_SLUG)
          ? ["/store/product"]
          : []),
        ...visibleProductPaths.filter((path) => path !== "/store/product"),
        "/privacy-policy",
        "/terms-of-service",
        "/refund-policy",
        "/delivery-policy",
        "/contact",
        "/login",
        "/signup",
        "/checkout",
      ],
      // Do not use Disallow: "/" — that can block the whole site for crawlers.
      disallow: [
        ...hiddenProductDisallows,
        "/landing-old",
        "/landing-old-b2b",
        "/demo",
        "/products",
        "/dashboard",
        "/location-leads",
        "/complete-profile",
        "/embed",
        "/store/downloads/",
        "/api/store/download",
      ],
    },
  };
}
