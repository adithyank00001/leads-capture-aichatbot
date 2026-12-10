import Link from "next/link";
import { headers } from "next/headers";
import { LifeBuoy, Mail } from "lucide-react";

import { MetaPixelPurchase } from "@/components/meta-pixel-purchase";
import { serverEnv } from "@/lib/env.server";
import { sendPurchaseEventFromPageRequest } from "@/lib/meta/capi";
import {
  buildStorePurchaseCustomData,
  buildStorePurchaseCustomer,
} from "@/lib/meta/store-purchase-meta";
import { getStoreDownloadForSlug } from "@/lib/store/download";
import {
  getPublishedStoreProducts,
  getStoreProductPath,
} from "@/lib/store/products";
import {
  getPaidPurchaseByDownloadToken,
  getPaidPurchaseByPaymentId,
} from "@/lib/store/purchases";
import { sendStorePurchaseEmail } from "@/lib/store/send-purchase-email";
import { verifyStoreDodoPayment } from "@/lib/store/verify-dodo-payment";

export const dynamic = "force-dynamic";

/** Success-page email is only a short backup; late revisits must not re-send (Resend idempotency ~24h). */
const SUCCESS_EMAIL_BACKUP_MAX_AGE_MS = 6 * 60 * 60 * 1000;
/** Success-page Meta Purchase only fires while the payment is fresh; revisits must not re-count sales. */
const SUCCESS_META_PURCHASE_MAX_AGE_MS = 30 * 60 * 1000;

type Props = {
  searchParams: Promise<{
    payment_id?: string;
    status?: string;
    token?: string;
  }>;
};

type StoreSuccessView = {
  ok: true;
  paymentId: string;
  orderId: string | null;
  email: string | null;
  phone: string | null;
  customerName: string | null;
  productTitle: string;
  productSlug: string;
  value: number;
  currency: string;
  quantity: number;
  downloadHref: string;
  /** From store_purchases.paid_at. Null for legacy Dodo success (keep backup send). */
  paidAt: string | null;
};

function isPaidRecently(paidAt: string | null, maxAgeMs: number): boolean {
  if (!paidAt) return true;
  const paidAtMs = Date.parse(paidAt);
  if (!Number.isFinite(paidAtMs)) return true;
  return Date.now() - paidAtMs <= maxAgeMs;
}

export default async function StoreSuccessPage({ searchParams }: Props) {
  const params = await searchParams;
  const paymentIdParam = params.payment_id?.trim() ?? "";
  const token = params.token?.trim() ?? "";
  const status = params.status?.trim() ?? "";

  let verification: StoreSuccessView | { ok: false } = { ok: false };

  if (token) {
    const purchase = await getPaidPurchaseByDownloadToken(token);
    if (purchase && purchase.product_slug !== "kids-bundle") {
      const paymentId = purchase.razorpay_payment_id ?? paymentIdParam;
      verification = {
        ok: true,
        paymentId,
        orderId: purchase.razorpay_order_id,
        email: purchase.customer_email,
        phone: purchase.customer_phone,
        customerName: purchase.customer_name,
        productTitle: purchase.product_title,
        productSlug: purchase.product_slug,
        value: purchase.amount_paise / 100,
        currency: (purchase.currency || "INR").toUpperCase(),
        quantity: purchase.quantity,
        downloadHref: `/api/store/download?token=${encodeURIComponent(token)}`,
        paidAt: purchase.paid_at ?? null,
      };
    }
  }

  if (!verification.ok && paymentIdParam) {
    const purchase = await getPaidPurchaseByPaymentId(paymentIdParam);
    if (purchase?.download_token && purchase.product_slug !== "kids-bundle") {
      verification = {
        ok: true,
        paymentId: purchase.razorpay_payment_id ?? paymentIdParam,
        orderId: purchase.razorpay_order_id,
        email: purchase.customer_email,
        phone: purchase.customer_phone,
        customerName: purchase.customer_name,
        productTitle: purchase.product_title,
        productSlug: purchase.product_slug,
        value: purchase.amount_paise / 100,
        currency: (purchase.currency || "INR").toUpperCase(),
        quantity: purchase.quantity,
        downloadHref: `/api/store/download?token=${encodeURIComponent(purchase.download_token)}`,
        paidAt: purchase.paid_at ?? null,
      };
    } else {
      // Legacy Dodo success links still work.
      const dodo = await verifyStoreDodoPayment({
        paymentId: paymentIdParam,
        status: status || "succeeded",
      });
      if (dodo.ok) {
        verification = {
          ok: true,
          paymentId: dodo.paymentId,
          orderId: null,
          email: dodo.email,
          phone: null,
          customerName: dodo.customer?.fullName ?? null,
          productTitle: dodo.productTitle,
          productSlug: dodo.productSlug,
          value: dodo.value,
          currency: dodo.currency,
          quantity: dodo.quantity,
          downloadHref: `/api/store/download?payment_id=${encodeURIComponent(dodo.paymentId)}`,
          paidAt: null,
        };
      }
    }
  }

  const requestHeaders = await headers();
  const origin = serverEnv.appUrl.replace(/\/+$/, "") || "http://localhost:3000";
  const paidRecently = verification.ok
    ? isPaidRecently(verification.paidAt, SUCCESS_EMAIL_BACKUP_MAX_AGE_MS)
    : false;
  const shouldTrackMetaPurchase = verification.ok
    ? isPaidRecently(verification.paidAt, SUCCESS_META_PURCHASE_MAX_AGE_MS)
    : false;

  const isSampleProduct =
    verification.ok && verification.productSlug === "sample-product";

  const metaPurchaseEventId = verification.ok
    ? verification.orderId?.startsWith("cf_store_")
      ? verification.orderId
      : verification.paymentId
    : "";

  if (verification.ok && !isSampleProduct) {
    await Promise.all([
      shouldTrackMetaPurchase
        ? sendPurchaseEventFromPageRequest({
            paymentId: metaPurchaseEventId,
            email: verification.email,
            customer: buildStorePurchaseCustomer({
              paymentId: verification.paymentId,
              orderId: verification.orderId,
              email: verification.email,
              phone: verification.phone,
              fullName: verification.customerName,
              productSlug: verification.productSlug,
              productTitle: verification.productTitle,
              value: verification.value,
              currency: verification.currency,
              quantity: verification.quantity,
            }),
            eventSourceUrl: `${origin}/store/success`,
            requestHeaders,
            customData: buildStorePurchaseCustomData({
              paymentId: verification.paymentId,
              orderId: verification.orderId,
              email: verification.email,
              phone: verification.phone,
              fullName: verification.customerName,
              productSlug: verification.productSlug,
              productTitle: verification.productTitle,
              value: verification.value,
              currency: verification.currency,
              quantity: verification.quantity,
            }),
          })
        : Promise.resolve(),
      // Backup only while purchase is fresh. Late revisits skip email
      // (Resend idempotency expires ~24h and was causing duplicate sends).
      paidRecently
        ? sendStorePurchaseEmail({
            toEmail: verification.email,
            paymentId: verification.paymentId,
            productSlug: verification.productSlug,
            productTitle: verification.productTitle,
            value: verification.value,
            currency: verification.currency,
          })
        : Promise.resolve(),
    ]);
  }

  return (
    <div className="store-root min-h-full">
      {verification.ok && !isSampleProduct && shouldTrackMetaPurchase ? (
        <MetaPixelPurchase
          eventId={metaPurchaseEventId}
          value={verification.value}
          currency={verification.currency}
          contentName={verification.productTitle}
          contentIds={[verification.productSlug]}
          numItems={verification.quantity}
          orderId={verification.orderId}
          email={verification.email}
          phone={verification.phone}
          fullName={verification.customerName}
        />
      ) : null}

      <main className="store-shell flex min-h-[70vh] items-center py-16">
        <div className="mx-auto w-full max-w-xl rounded-[1.5rem] border border-[var(--store-line)] bg-white p-8 shadow-[var(--store-shadow)] sm:p-10">
          {verification.ok ? (
            <>
              <p className="store-eyebrow">Payment successful</p>
              <h1 className="store-title text-[2rem]">You can download now</h1>
              <p className="mt-3 text-[var(--store-muted)]">
                <strong>{verification.productTitle}</strong>
              </p>

              {!isSampleProduct ? (
                <div className="mt-5 rounded-2xl border-2 border-amber-300 bg-amber-50/90 p-3.5 sm:p-4 shadow-xs">
                  <div className="flex items-start gap-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-slate-950 shadow-xs">
                      <Mail className="size-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1 text-sm leading-snug text-amber-950">
                      <p className="font-medium">
                        Also sent to{" "}
                        {verification.email ? (
                          <span className="font-bold underline decoration-amber-400">
                            {verification.email}
                          </span>
                        ) : (
                          "your email"
                        )}
                        {" — "}
                        check your{" "}
                        <span className="rounded bg-amber-300/90 px-1 py-0.5 font-bold text-amber-950">
                          Spam / Junk
                        </span>{" "}
                        folder.
                      </p>
                      <p className="mt-1 text-xs font-medium text-amber-900">
                        Didn&apos;t receive it? Contact support team -{" "}
                        <a
                          href="mailto:support@growscalex.com"
                          className="font-bold underline decoration-amber-600 hover:text-amber-950"
                        >
                          support@growscalex.com
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="mt-6 space-y-3">
                <a
                  className="store-btn-primary"
                  href={verification.downloadHref}
                  download
                >
                  Download PDF package
                </a>
              </div>

              <p className="mt-6 text-xs text-[var(--store-muted)]">
                File: {getStoreDownloadForSlug(verification.productSlug)?.fileName}
                <br />
                Payment ID: {verification.paymentId}
              </p>

              <div className="mt-6 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
                    <LifeBuoy className="size-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900">
                      Need any help or support?
                    </p>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                      For download issues, order questions, or any support,
                      email us directly:
                    </p>
                    <a
                      href={`mailto:support@growscalex.com?subject=${encodeURIComponent(`Support Request - Payment ${verification.paymentId}`)}`}
                      className="mt-2 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 shadow-xs transition-colors hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700"
                    >
                      <Mail className="size-4 text-orange-600 shrink-0" aria-hidden="true" />
                      <span>support@growscalex.com</span>
                    </a>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="store-eyebrow">Download locked</p>
              <h1 className="store-title text-[2rem]">Payment not found</h1>
              <p className="mt-3 text-[var(--store-muted)]">
                We could not confirm a paid order for this link. Complete
                checkout on the product page, or open the success link from your
                payment email.
              </p>
              {(() => {
                const fallbackProduct = getPublishedStoreProducts()[0] ?? null;
                return (
                  <div className="mt-8">
                    <Link
                      href={
                        fallbackProduct
                          ? getStoreProductPath(fallbackProduct)
                          : "/"
                      }
                      className="store-btn-primary"
                    >
                      {fallbackProduct
                        ? `Go to ${fallbackProduct.title}`
                        : "Back to store"}
                    </Link>
                  </div>
                );
              })()}
              <div className="mt-6 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 sm:p-5">
                <p className="text-sm font-bold text-slate-900">
                  Already paid or need support?
                </p>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                  Contact our support team with your payment details:
                </p>
                <a
                  href="mailto:support@growscalex.com"
                  className="mt-2 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 shadow-xs transition-colors hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700"
                >
                  <Mail className="size-4 text-orange-600 shrink-0" aria-hidden="true" />
                  <span>support@growscalex.com</span>
                </a>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
