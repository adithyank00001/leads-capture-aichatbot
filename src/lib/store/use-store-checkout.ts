"use client";

import { useEffect, useRef, useState } from "react";

import type { StoreCustomerContact } from "@/components/store/store-contact-modal";
import {
  trackStoreBuyButtonClick,
  trackStoreInitiateCheckout,
} from "@/lib/meta/store-track";
import { readBrowserMetaClickIds } from "@/lib/meta/fbc";
import { getOrCreateBrowserMetaVisitorId } from "@/lib/meta/visitor-id";
import {
  loadCashfreeCheckout,
  openCashfreeModalCheckout,
  warmupCashfreeCheckout,
  type CashfreeEnvironment,
} from "@/lib/store/load-cashfree";
import {
  loadRazorpayCheckout,
  openRazorpayCheckout,
  prefetchRazorpayCheckout,
  type RazorpaySuccessResponse,
} from "@/lib/store/load-razorpay";
import {
  ENABLE_STORE_CHECKOUT,
  STORE_CHECKOUT_DISABLED_MESSAGE,
  STORE_PAYMENT_GATEWAY,
} from "@/lib/store/product-format";
import type { StoreProductConfig } from "@/lib/store/product-content";

type UseStoreCheckoutInput = {
  product: StoreProductConfig;
  quantity: number;
  selections: Record<string, string>;
  lineTotal: number;
};

export function useStoreCheckout({
  product,
  quantity,
  selections,
  lineTotal,
}: UseStoreCheckoutInput) {
  const [startingCheckout, setStartingCheckout] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const checkoutLock = useRef(false);
  const cashfreeEnvRef = useRef<CashfreeEnvironment | undefined>(undefined);

  /** After first paint: warm active gateway SDK + order API + ping_atom. */
  useEffect(() => {
    let cancelled = false;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const win = window as Window & {
      requestIdleCallback?: (
        callback: IdleRequestCallback,
        options?: IdleRequestOptions,
      ) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    const runWarmup = () => {
      if (cancelled || !ENABLE_STORE_CHECKOUT) return;
      if (STORE_PAYMENT_GATEWAY === "cashfree") {
        void warmupCashfreeCheckout(cashfreeEnvRef.current);
        void fetch("/api/store/cashfree/order", {
          method: "GET",
          cache: "no-store",
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((data: { environment?: CashfreeEnvironment } | null) => {
            if (cancelled || !data?.environment) return;
            cashfreeEnvRef.current = data.environment;
            void warmupCashfreeCheckout(data.environment);
          })
          .catch(() => undefined);
      } else {
        prefetchRazorpayCheckout();
        void fetch("/api/store/razorpay/order", {
          method: "GET",
          cache: "no-store",
        }).catch(() => undefined);
      }
    };

    const scheduleIdle = () => {
      if (cancelled) return;
      if (typeof win.requestIdleCallback === "function") {
        idleId = win.requestIdleCallback(() => runWarmup(), { timeout: 1200 });
      } else {
        timeoutId = window.setTimeout(runWarmup, 800);
      }
    };

    if (document.readyState === "complete") {
      scheduleIdle();
    } else {
      const onLoad = () => scheduleIdle();
      window.addEventListener("load", onLoad, { once: true });
      return () => {
        cancelled = true;
        window.removeEventListener("load", onLoad);
        if (idleId != null) win.cancelIdleCallback?.(idleId);
        if (timeoutId != null) window.clearTimeout(timeoutId);
      };
    }

    return () => {
      cancelled = true;
      if (idleId != null) win.cancelIdleCallback?.(idleId);
      if (timeoutId != null) window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    function onPageShow() {
      checkoutLock.current = false;
      setStartingCheckout(false);
    }

    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  function resetCheckoutUi() {
    checkoutLock.current = false;
    setStartingCheckout(false);
  }

  async function verifyCashfreeOrder(orderId: string, silentIfUnpaid: boolean) {
    const clickIds = readBrowserMetaClickIds();
    const res = await fetch("/api/store/cashfree/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        ...(clickIds.fbp ? { fbp: clickIds.fbp } : {}),
        ...(clickIds.fbc ? { fbc: clickIds.fbc } : {}),
      }),
      cache: "no-store",
    });
    const data = (await res.json()) as {
      ok?: boolean;
      redirectUrl?: string;
      error?: { message?: string };
    };

    if (res.ok && data.ok && data.redirectUrl) {
      window.location.assign(data.redirectUrl);
      return true;
    }

    if (!silentIfUnpaid) {
      throw new Error(data.error?.message ?? "Could not verify payment.");
    }

    return false;
  }

  async function verifyRazorpayAndRedirect(response: RazorpaySuccessResponse) {
    const clickIds = readBrowserMetaClickIds();
    const res = await fetch("/api/store/razorpay/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
        ...(clickIds.fbp ? { fbp: clickIds.fbp } : {}),
        ...(clickIds.fbc ? { fbc: clickIds.fbc } : {}),
      }),
      cache: "no-store",
    });
    const data = (await res.json()) as {
      ok?: boolean;
      redirectUrl?: string;
      error?: { message?: string };
    };

    if (!res.ok || !data.ok || !data.redirectUrl) {
      throw new Error(data.error?.message ?? "Could not verify payment.");
    }

    window.location.assign(data.redirectUrl);
  }

  async function startCashfreeCheckout(contact: StoreCustomerContact) {
    const scriptReady = loadCashfreeCheckout();
    const clickIds = readBrowserMetaClickIds();
    const visitorId = getOrCreateBrowserMetaVisitorId();

    const res = await fetch("/api/store/cashfree/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: product.slug,
        quantity,
        selections,
        email: contact.email,
        phone: contact.phone,
        eventSourceUrl:
          typeof window !== "undefined" ? window.location.href : undefined,
        ...(clickIds.fbp ? { fbp: clickIds.fbp } : {}),
        ...(clickIds.fbc ? { fbc: clickIds.fbc } : {}),
        ...(visitorId ? { visitorId } : {}),
      }),
      cache: "no-store",
    });

    const data = (await res.json()) as {
      ok?: boolean;
      orderId?: string;
      paymentSessionId?: string;
      environment?: CashfreeEnvironment;
      error?: { message?: string };
    };

    if (!res.ok || !data.ok || !data.orderId || !data.paymentSessionId) {
      throw new Error(data.error?.message ?? "Could not start Cashfree checkout.");
    }

    await scriptReady;
    setContactOpen(false);

    const result = await openCashfreeModalCheckout({
      paymentSessionId: data.paymentSessionId,
      environment: data.environment ?? "sandbox",
    });

    if (result.redirect) {
      return;
    }

    if (result.paymentDetails) {
      await verifyCashfreeOrder(data.orderId, false);
      return;
    }

    if (result.error) {
      // Check once in case payment finished just before modal closed.
      const paid = await verifyCashfreeOrder(data.orderId, true);
      if (paid) return;

      const msg = result.error.message?.trim() ?? "";
      if (msg && !/close|cancel|dismiss|abort/i.test(msg)) {
        setPayError(msg);
      }
      resetCheckoutUi();
      return;
    }

    // Fallback check if modal resolved without explicit paymentDetails/error.
    const paid = await verifyCashfreeOrder(data.orderId, true);
    if (!paid) {
      resetCheckoutUi();
    }
  }

  async function startRazorpayCheckout() {
    const scriptReady = loadRazorpayCheckout();
    const clickIds = readBrowserMetaClickIds();

    const res = await fetch("/api/store/razorpay/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: product.slug,
        quantity,
        selections,
        eventSourceUrl:
          typeof window !== "undefined" ? window.location.href : undefined,
        ...(clickIds.fbp ? { fbp: clickIds.fbp } : {}),
        ...(clickIds.fbc ? { fbc: clickIds.fbc } : {}),
      }),
      cache: "no-store",
    });
    const data = (await res.json()) as {
      ok?: boolean;
      orderId?: string;
      amount?: number;
      currency?: string;
      keyId?: string;
      productName?: string;
      error?: { message?: string };
    };

    if (
      !res.ok ||
      !data.ok ||
      !data.orderId ||
      !data.keyId ||
      data.amount == null
    ) {
      throw new Error(data.error?.message ?? "Could not start checkout.");
    }

    await scriptReady;

    await openRazorpayCheckout({
      key: data.keyId,
      amount: data.amount,
      currency: data.currency ?? "INR",
      name: data.productName ?? product.brandName,
      order_id: data.orderId,
      handler: (response) => {
        void verifyRazorpayAndRedirect(response).catch((error) => {
          setPayError(
            error instanceof Error
              ? error.message
              : "Payment received but verification failed. Contact support.",
          );
          resetCheckoutUi();
        });
      },
      modal: {
        ondismiss: () => {
          resetCheckoutUi();
        },
      },
    });
  }

  async function handleContactSubmit(contact: StoreCustomerContact) {
    if (checkoutLock.current || startingCheckout) return;

    checkoutLock.current = true;
    setPayError(null);
    setStartingCheckout(true);

    trackStoreInitiateCheckout({
      value: lineTotal,
      currency: product.currency,
      quantity,
      contentName: product.title,
      contentIds: [product.contentId],
      email: contact.email,
      phone: contact.phone,
    });

    try {
      await startCashfreeCheckout(contact);
    } catch (error) {
      setPayError(
        error instanceof Error ? error.message : "Could not start payment.",
      );
      resetCheckoutUi();
    }
  }

  async function handleBuy() {
    if (!ENABLE_STORE_CHECKOUT) {
      setPayError(STORE_CHECKOUT_DISABLED_MESSAGE);
      return;
    }
    if (checkoutLock.current || startingCheckout) return;

    if (STORE_PAYMENT_GATEWAY === "cashfree") {
      setPayError(null);
      setContactOpen(true);
      trackStoreBuyButtonClick({
        value: lineTotal,
        currency: product.currency,
        quantity,
        contentName: product.title,
        contentIds: [product.contentId],
      });
      if (cashfreeEnvRef.current) {
        void warmupCashfreeCheckout(cashfreeEnvRef.current);
      } else {
        void warmupCashfreeCheckout();
        void fetch("/api/store/cashfree/order", {
          method: "GET",
          cache: "no-store",
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((data: { environment?: CashfreeEnvironment } | null) => {
            if (!data?.environment) return;
            cashfreeEnvRef.current = data.environment;
            void warmupCashfreeCheckout(data.environment);
          })
          .catch(() => undefined);
      }
      return;
    }

    checkoutLock.current = true;
    setPayError(null);
    setStartingCheckout(true);

    trackStoreInitiateCheckout({
      value: lineTotal,
      currency: product.currency,
      quantity,
      contentName: product.title,
      contentIds: [product.contentId],
    });

    try {
      await startRazorpayCheckout();
    } catch (error) {
      setPayError(
        error instanceof Error ? error.message : "Could not start payment.",
      );
      resetCheckoutUi();
    }
  }

  return {
    startingCheckout,
    payError,
    handleBuy,
    contactModalProps: {
      open: contactOpen,
      amount: lineTotal,
      currencySymbol: product.currencySymbol,
      busy: startingCheckout,
      externalError: payError,
      onClose: () => {
        if (!startingCheckout) {
          setContactOpen(false);
        }
      },
      onSubmit: (contact: StoreCustomerContact) => {
        void handleContactSubmit(contact);
      },
    },
  };
}
