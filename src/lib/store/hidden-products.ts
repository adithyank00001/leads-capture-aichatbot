/**
 * Store product slugs/IDs temporarily hidden from the homepage, product pages, and crawlers.
 * Remove a slug (or empty this list) to restore full visibility without touching product files.
 */
export const HIDDEN_STORE_PRODUCT_SLUGS: readonly string[] = [
  "whatsapp-scripts",
  "crm-blueprint",
  "hni-database",
  "business-and-real-estate-owner-db",
  "real-estate-leads",
  "usa-b2b-leads",
  "usa-leads",
  "car-owners-database",
];

const HIDDEN_STORE_PRODUCT_SET = new Set<string>(HIDDEN_STORE_PRODUCT_SLUGS);

export function isStoreProductHidden(slug: string | null | undefined): boolean {
  if (!slug) return false;
  return HIDDEN_STORE_PRODUCT_SET.has(slug.trim());
}
