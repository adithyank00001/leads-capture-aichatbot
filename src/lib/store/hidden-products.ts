/**
 * Store product slugs/IDs temporarily hidden from the homepage, product pages, and crawlers.
 * Remove a slug (or empty this list) to restore full visibility without touching product files.
 */
export const HIDDEN_STORE_PRODUCT_SLUGS: readonly string[] = [
  "pan-india-leads-2026",
  "x9k2p7m4q8",
  "hni-database",
  "car-owners-database",
  "business-and-real-estate-owner-db",
  "real-estate-leads",
  "usa-leads",
  "usa-b2b-leads",
];

const HIDDEN_STORE_PRODUCT_SET = new Set<string>(HIDDEN_STORE_PRODUCT_SLUGS);

export function isStoreProductHidden(slug: string | null | undefined): boolean {
  if (!slug) return false;
  return HIDDEN_STORE_PRODUCT_SET.has(slug.trim());
}
