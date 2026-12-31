/**
 * Toggle to show or hide customer reviews and review counts across store pages.
 * When false, pages display a fresh 0.0 rating without review counts and hide the reviews section.
 */
export const SHOW_STORE_REVIEWS: boolean = true;

/**
 * Toggle to show or hide the offer countdown timer and remaining licenses box on product pages.
 */
export const SHOW_STORE_OFFER_TIMER: boolean = true;

/**
 * Active payment gateway for storefront product checkout.
 * Razorpay code remains in the codebase (disconnected when set to "cashfree").
 * Storefront Cashfree checkout is active.
 */
export type StorePaymentGateway = "cashfree" | "razorpay";

export const STORE_PAYMENT_GATEWAY: StorePaymentGateway = "cashfree";

/**
 * Toggle to enable or disconnect the payment gateway checkout on storefront product pages.
 * When false, gateway scripts are not prefetched and Buy Now shows an error notice.
 */
export const ENABLE_STORE_CHECKOUT: boolean = true;

/**
 * Error message shown when a visitor clicks Buy while checkout is disconnected.
 */
export const STORE_CHECKOUT_DISABLED_MESSAGE =
  "Cashfree payment gateway is not connected yet. Checkout will open once Cashfree activation is complete.";

/**
 * Toggle to show or hide the image overlay social-proof tag (e.g. "50+ sold yesterday!").
 */
export const SHOW_STORE_SOCIAL_PROOF_TAG: boolean = true;

/**
 * Toggle to show or hide bonus sections/highlights across storefront product pages.
 */
export const SHOW_STORE_BONUSES: boolean = true;

/**
 * Toggle to show or hide the "(GST included)" label next to product prices.
 */
export const SHOW_STORE_GST_INCLUDED: boolean = true;

/**
 * Toggle to show or hide the "About this product" section on product pages.
 */
export const SHOW_STORE_ABOUT_SECTION: boolean = true;

export type StoreFaqItem = {
  question: string;
  answer: string;
};

/** Default delivery FAQ appended at the end of every store product page. */
export const DEFAULT_STORE_ACCESS_FAQ: StoreFaqItem = {
  question: "How do I get access after payment?",
  answer:
    "Access will be sent to your email ID, and you can also access and download it directly from the success page right after payment is completed.",
};

/** Appends a default FAQ item at the end unless a matching question already exists. */
export function appendStoreFaqIfMissing(
  faqs: readonly StoreFaqItem[],
  item: StoreFaqItem,
): StoreFaqItem[] {
  const target = item.question.trim().toLowerCase();
  if (faqs.some((faq) => faq.question.trim().toLowerCase() === target)) {
    return [...faqs];
  }
  return [...faqs, item];
}

export function formatMoney(amount: number, symbol: string) {
  const whole = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  const [intPart, decPart] = whole.split(".");
  const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decPart
    ? `${symbol}${withCommas}.${decPart}`
    : `${symbol}${withCommas}`;
}

export function formatReviewCount(count: number) {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(count % 1000 === 0 ? 0 : 1)}k+`;
  }
  return `${count}+`;
}
