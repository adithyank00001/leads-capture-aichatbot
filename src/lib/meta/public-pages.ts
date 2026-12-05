import { isStoreProductHidden } from "@/lib/store/hidden-products";

/** Public marketing / checkout funnel paths that should send Meta PageView. */

export const PUBLIC_META_PAGE_PATHS = [
  "/",
  "/store/product",
  "/store/success",
  "/contact",
  "/login",
  "/signup",
  "/checkout",
  "/checkout/cancel",
  "/checkout/success",
  "/thank-you",
  "/privacy-policy",
  "/terms-of-service",
  "/refund-policy",
  "/delivery-policy",
] as const;

const PUBLIC_PAGE_EXACT = new Set<string>(PUBLIC_META_PAGE_PATHS);

/** Extra store products: /store/product/<slug> (live ads product stays /store/product). */
const STORE_SLUG_PRODUCT_PATH = /^\/store\/product\/([a-z0-9-]+)$/;

/** Friendly labels for Meta PageView custom_data.content_name */
export const META_PAGE_CONTENT_NAMES: Record<string, string> = {
  "/": "Digital Products Store Home",
  "/store/product": "PAN India Leads Database Product",
  "/store/success": "Store Purchase Success",
  "/contact": "Contact",
  "/login": "Login",
  "/signup": "Signup",
  "/checkout": "Checkout",
  "/checkout/cancel": "Checkout Cancel",
  "/checkout/success": "Checkout Success",
  "/thank-you": "Thank You",
  "/privacy-policy": "Privacy Policy",
  "/terms-of-service": "Terms of Service",
  "/refund-policy": "Refund Policy",
  "/delivery-policy": "Shipping & Delivery Policy",
};

export function isPublicMetaPagePath(pathname: string): boolean {
  if (!pathname || pathname.startsWith("/embed") || pathname.startsWith("/auth")) {
    return false;
  }

  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/products") ||
    pathname.startsWith("/location-leads") ||
    pathname.startsWith("/complete-profile")
  ) {
    return false;
  }

  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/store/product") {
    return !isStoreProductHidden("pan-india-leads-2026");
  }
  const slugMatch = STORE_SLUG_PRODUCT_PATH.exec(clean)?.[1];
  if (slugMatch) {
    return !isStoreProductHidden(slugMatch);
  }
  return PUBLIC_PAGE_EXACT.has(clean);
}

/** Friendly content_name for a public page path, or null if unknown. */
export function getMetaPageContentName(pathname: string): string | null {
  if (!pathname) {
    return null;
  }

  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/store/product" && isStoreProductHidden("pan-india-leads-2026")) {
    return null;
  }
  const exact = META_PAGE_CONTENT_NAMES[clean] || META_PAGE_CONTENT_NAMES[pathname];
  if (exact) {
    return exact;
  }

  const slug = STORE_SLUG_PRODUCT_PATH.exec(clean)?.[1] || STORE_SLUG_PRODUCT_PATH.exec(pathname)?.[1];
  if (slug && isStoreProductHidden(slug)) {
    return null;
  }
  return slug ? `Store Product: ${slug}` : null;
}

/** Same key format for head bootstrap + SPA tracker (avoids double Pixel PageView). */
export function getMetaPageViewKey(
  pathname: string,
  search: string | { toString(): string },
): string {
  const path = (pathname || "/").replace(/\/+$/, "") || "/";
  const raw = typeof search === "string" ? search : search.toString();
  const query = raw.startsWith("?") ? raw.slice(1) : raw;
  return query ? `${path}?${query}` : path;
}
