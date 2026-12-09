"use client";

const CASHFREE_SCRIPT_URL = "https://sdk.cashfree.com/js/v3/cashfree.js";

export type CashfreeEnvironment = "sandbox" | "production";

export type CashfreeCheckoutResult = {
  error?: {
    message?: string;
    code?: string;
    status?: string;
  };
  redirect?: boolean;
  paymentDetails?: {
    paymentMessage?: string;
  };
};

type CashfreeInstance = {
  checkout: (options: {
    paymentSessionId: string;
    redirectTarget?: "_self" | "_blank" | "_top" | "_modal" | HTMLElement;
    appearance?: {
      width?: string;
      height?: string;
    };
  }) => Promise<CashfreeCheckoutResult>;
};

type CashfreeFactory = (config: { mode: CashfreeEnvironment }) => CashfreeInstance;

declare global {
  interface Window {
    Cashfree?: CashfreeFactory;
  }
}

let loadingPromise: Promise<CashfreeFactory> | null = null;
const cachedInstances = new Map<CashfreeEnvironment, CashfreeInstance>();
const preconnectedOrigins = new Set<string>();

function addPreconnect(href: string) {
  if (typeof document === "undefined" || preconnectedOrigins.has(href)) return;
  preconnectedOrigins.add(href);

  const link = document.createElement("link");
  link.rel = "preconnect";
  link.href = href;
  link.crossOrigin = "anonymous";
  document.head.appendChild(link);
}

/**
 * Preconnect DNS+TLS to Cashfree SDK and Checkout origins so modal opens instantly.
 */
export function preconnectCashfree(environment?: CashfreeEnvironment): void {
  addPreconnect("https://sdk.cashfree.com");
  if (environment === "production") {
    addPreconnect("https://api.cashfree.com");
    addPreconnect("https://payments.cashfree.com");
  } else if (environment === "sandbox") {
    addPreconnect("https://sandbox.cashfree.com");
    addPreconnect("https://payments-test.cashfree.com");
  }
}

function failLoad(reject: (reason?: unknown) => void) {
  loadingPromise = null;
  reject(new Error("Cashfree checkout SDK failed to load."));
}

/**
 * Load Cashfree JS SDK v3 on demand (or reuse an in-flight download).
 */
export function loadCashfreeCheckout(options?: {
  lowPriority?: boolean;
}): Promise<CashfreeFactory> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Cashfree can only open in the browser."));
  }

  preconnectCashfree();

  if (window.Cashfree) {
    return Promise.resolve(window.Cashfree);
  }

  if (loadingPromise) {
    return loadingPromise;
  }

  loadingPromise = new Promise((resolve, reject) => {
    const finishOk = () => {
      if (window.Cashfree) {
        resolve(window.Cashfree);
      } else {
        failLoad(reject);
      }
    };

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${CASHFREE_SCRIPT_URL}"]`,
    );
    if (existing) {
      if (window.Cashfree) {
        resolve(window.Cashfree);
        return;
      }
      existing.addEventListener("load", finishOk);
      existing.addEventListener("error", () => failLoad(reject));
      queueMicrotask(() => {
        if (window.Cashfree) resolve(window.Cashfree);
      });
      return;
    }

    const script = document.createElement("script");
    script.src = CASHFREE_SCRIPT_URL;
    script.async = true;
    if (options?.lowPriority && "fetchPriority" in script) {
      (script as HTMLScriptElement & { fetchPriority: string }).fetchPriority =
        "low";
    }
    script.onload = finishOk;
    script.onerror = () => failLoad(reject);
    document.body.appendChild(script);
  });

  return loadingPromise;
}

/**
 * Pre-initialize Cashfree({ mode }) early so its internal ping_atom iframe
 * finishes before the customer clicks Pay — eliminates up to 2s modal delay.
 */
export async function warmupCashfreeCheckout(
  environment?: CashfreeEnvironment,
): Promise<void> {
  try {
    preconnectCashfree(environment);
    const Cashfree = await loadCashfreeCheckout();
    if (environment && !cachedInstances.has(environment)) {
      cachedInstances.set(environment, Cashfree({ mode: environment }));
    }
  } catch {
    // Silent warmup; Buy click will retry and surface any real error.
  }
}

export function prefetchCashfreeCheckout(): void {
  void loadCashfreeCheckout({ lowPriority: true }).catch(() => undefined);
}

/**
 * Open Cashfree Web Checkout in a popup modal (_modal) on the current page.
 */
export async function openCashfreeModalCheckout(input: {
  paymentSessionId: string;
  environment: CashfreeEnvironment;
}): Promise<CashfreeCheckoutResult> {
  preconnectCashfree(input.environment);
  const Cashfree = await loadCashfreeCheckout();
  let cashfree = cachedInstances.get(input.environment);
  if (!cashfree) {
    cashfree = Cashfree({ mode: input.environment });
    cachedInstances.set(input.environment, cashfree);
  }
  return cashfree.checkout({
    paymentSessionId: input.paymentSessionId,
    redirectTarget: "_modal",
  });
}
