/**
 * ============================================================
 * STORE PRODUCT REGISTRY — list of every sellable product.
 * To add a product: read STORE-PRODUCT-GUIDE.md at the project root.
 * ============================================================
 */

import type { StoreProductConfig } from "@/lib/store/product-content";
import {
  HIDDEN_STORE_PRODUCT_SLUGS,
  isStoreProductHidden,
} from "@/lib/store/hidden-products";
import { carOwnersDatabase } from "@/lib/store/products/car-owners-database";
import { crmBlueprint } from "@/lib/store/products/crm-blueprint";
import { editingAssets } from "@/lib/store/products/editing-assets";
import { hniDatabase } from "@/lib/store/products/hni-database";
import { panIndiaLeads2026 } from "@/lib/store/products/pan-india-leads-2026";
import { sampleProduct } from "@/lib/store/products/sample-product";
import { usaB2bLeads } from "@/lib/store/products/usa-b2b-leads";
import { usaLeads } from "@/lib/store/products/usa-leads";
import { whatsappScripts } from "@/lib/store/products/whatsapp-scripts";
import { panIndiaLeadsDiscount297 } from "@/lib/store/products/x9k2p7m4q8";

/**
 * Live ads product. Served ONLY at /store/product.
 * Never change this value unless the user explicitly asks.
 */
export const LIVE_ADS_PRODUCT_SLUG = "pan-india-leads-2026";

/** URL of the live ads product page. Never change. */
export const LIVE_ADS_PRODUCT_PATH = "/store/product";

/** Isolated discount duplicate slug for the Indian Leads Database. */
export const DISCOUNT_INDIAN_DATABASE_SLUG = "x9k2p7m4q8";

/**
 * Valid Growscale store product slugs.
 * Used to strictly verify incoming Razorpay webhook/verify orders belong to Growscale.
 */
export const GROWSCALE_PRODUCT_SLUGS = [
  "pan-india-leads-2026",
  "x9k2p7m4q8",
  "usa-leads",
  "usa-b2b-leads",
  "whatsapp-scripts",
  "crm-blueprint",
  "hni-database",
  "business-and-real-estate-owner-db",
  "business-real-estate-leads",
  "sample-product",
  "poster-pack",
  "car-owners-database",
  "editing-assets",
] as const;

/**
 * Old slugs saved on past purchases before the store was renamed.
 * Those buyers must keep getting the live ads product's file. Never remove.
 * These are NOT pages and are never used for new orders.
 */
const LEGACY_LIVE_PURCHASE_SLUGS = ["poster-pack"];

export function isGrowscaleProductSlug(slug: string | null | undefined): boolean {
  if (!slug) return false;
  const clean = slug.trim();
  return (
    clean === LIVE_ADS_PRODUCT_SLUG ||
    clean === DISCOUNT_INDIAN_DATABASE_SLUG ||
    clean === "usa-leads" ||
    clean === "usa-b2b-leads" ||
    clean === "whatsapp-scripts" ||
    clean === "crm-blueprint" ||
    clean === "hni-database" ||
    clean === "business-and-real-estate-owner-db" ||
    clean === "business-real-estate-leads" ||
    clean === "sample-product" ||
    clean === "car-owners-database" ||
    clean === "editing-assets" ||
    LEGACY_LIVE_PURCHASE_SLUGS.includes(clean)
  );
}

/**
 * Set to a positive number (e.g. 1) to temporarily override ALL store products
 * to that INR price for testing. Set back to null to restore per-product prices.
 */
const ALL_STORE_PRODUCTS_PRICE_OVERRIDE_INR: number | null = null;

/**
 * NEXT_PUBLIC_STORE_PRICE_INR overrides the price of the live ads product ONLY.
 * Other products always use the price written in their own file unless
 * ALL_STORE_PRODUCTS_PRICE_OVERRIDE_INR is set.
 */
function withLivePriceOverride(product: StoreProductConfig): StoreProductConfig {
  if (
    ALL_STORE_PRODUCTS_PRICE_OVERRIDE_INR != null &&
    Number.isFinite(ALL_STORE_PRODUCTS_PRICE_OVERRIDE_INR) &&
    ALL_STORE_PRODUCTS_PRICE_OVERRIDE_INR > 0
  ) {
    return { ...product, price: ALL_STORE_PRODUCTS_PRICE_OVERRIDE_INR };
  }
  if (product.slug !== LIVE_ADS_PRODUCT_SLUG) {
    return product;
  }
  const raw = process.env.NEXT_PUBLIC_STORE_PRICE_INR?.trim();
  if (!raw) {
    return product;
  }
  const override = Number.parseFloat(raw);
  if (!Number.isFinite(override) || override <= 0) {
    return product;
  }
  return { ...product, price: override };
}

/**
 * ADD NEW PRODUCTS HERE.
 * 1. Import the product file at the top of this file.
 * 2. Add it to this list.
 */
const REGISTERED_PRODUCTS: StoreProductConfig[] = [
  whatsappScripts,
  crmBlueprint,
  panIndiaLeads2026,
  usaLeads,
  hniDatabase,
  panIndiaLeadsDiscount297,
  sampleProduct,
  carOwnersDatabase,
  usaB2bLeads,
  editingAssets,
];

export const storeProducts: StoreProductConfig[] =
  REGISTERED_PRODUCTS.map(withLivePriceOverride);

const productsBySlug = new Map(
  storeProducts.map((product) => [product.slug, product]),
);

if (productsBySlug.size !== storeProducts.length) {
  throw new Error("Two store products use the same slug. Every slug must be unique.");
}

/** Live ads product (PAN India). Same object the /store/product page renders. */
export const storeProduct: StoreProductConfig = (() => {
  const live = productsBySlug.get(LIVE_ADS_PRODUCT_SLUG);
  if (!live) {
    throw new Error(`Live ads product "${LIVE_ADS_PRODUCT_SLUG}" is not registered.`);
  }
  return live;
})();

export function getStoreProductBySlug(
  slug: string | null | undefined,
): StoreProductConfig | null {
  if (!slug) {
    return null;
  }
  return productsBySlug.get(slug.trim()) ?? null;
}

/**
 * Product for a saved purchase row (download + email).
 * Strictly checks that the slug is a verified Growscale product.
 * Returns null if the slug is unknown, missing, or belongs to another store.
 */
export function getStoreProductForPurchaseSlug(
  slug: string | null | undefined,
): StoreProductConfig | null {
  if (!slug) {
    return null;
  }
  const trimmed = slug.trim();
  if (!trimmed || !isGrowscaleProductSlug(trimmed)) {
    return null;
  }
  if (LEGACY_LIVE_PURCHASE_SLUGS.includes(trimmed)) {
    return storeProduct;
  }
  return getStoreProductBySlug(trimmed);
}

/** Products shown on the store homepage (published: true and not hidden). */
export function getPublishedStoreProducts(): StoreProductConfig[] {
  return storeProducts.filter(
    (product) => product.published && !isStoreProductHidden(product.slug),
  );
}

export { HIDDEN_STORE_PRODUCT_SLUGS, isStoreProductHidden };

/** Public page URL for a product. Live ads product always uses /store/product. */
export function getStoreProductPath(product: Pick<StoreProductConfig, "slug">): string {
  return product.slug === LIVE_ADS_PRODUCT_SLUG
    ? LIVE_ADS_PRODUCT_PATH
    : `/store/product/${product.slug}`;
}
