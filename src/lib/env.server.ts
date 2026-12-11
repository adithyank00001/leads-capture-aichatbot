import "server-only";

type ServiceStatus = "configured" | "not_configured";

function readOptionalEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function readIntEnv(name: string, fallback: number): number {
  const raw = readOptionalEnv(name);
  if (!raw) {
    return fallback;
  }

  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readFloatEnv(name: string, fallback: number): number {
  const raw = readOptionalEnv(name);
  if (!raw) {
    return fallback;
  }

  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Server-only environment values. Never import this file from client components.
 */
export const serverEnv = {
  supabaseUrl: readOptionalEnv("SUPABASE_URL"),
  supabaseServiceRoleKey: readOptionalEnv("SUPABASE_SERVICE_ROLE_KEY"),
  openRouterApiKey: readOptionalEnv("OPENROUTER_API_KEY"),
  openRouterModel:
    readOptionalEnv("OPENROUTER_MODEL") ?? "~deepseek/deepseek-v4-flash-latest",
  openRouterFallbackModel:
    readOptionalEnv("OPENROUTER_FALLBACK_MODEL") ?? "google/gemini-2.5-flash",
  openRouterEmbeddingModel:
    readOptionalEnv("OPENROUTER_EMBEDDING_MODEL") ??
    "openai/text-embedding-3-small",
  embeddingDimensions: readIntEnv("OPENROUTER_EMBEDDING_DIMENSIONS", 1536),
  ragTopK: readIntEnv("RAG_TOP_K", 3),
  ragSimilarityThreshold: readFloatEnv("RAG_SIMILARITY_THRESHOLD", 0.7),
  gasMasterWebAppUrl: readOptionalEnv("GAS_MASTER_WEB_APP_URL"),
  gasIngestionWebAppUrl: readOptionalEnv("GAS_INGESTION_WEB_APP_URL"),
  gasIngestionHmacSecret: readOptionalEnv("GAS_INGESTION_HMAC_SECRET"),
  gasMonitorWebAppUrl: readOptionalEnv("GAS_MONITOR_WEB_APP_URL"),
  gasMonitorHmacSecret: readOptionalEnv("GAS_MONITOR_HMAC_SECRET"),
  widgetMonitorCronSecret: readOptionalEnv("WIDGET_MONITOR_CRON_SECRET"),
  widgetMonitoringEnabled: readOptionalEnv("WIDGET_MONITORING_ENABLED") === "true",
  minUsableWebsiteTextChars: readIntEnv("MIN_USABLE_WEBSITE_TEXT_CHARS", 300),
  appUrl: readOptionalEnv("NEXT_PUBLIC_APP_URL") ?? "http://localhost:3000",
  dodoPaymentsApiKey: readOptionalEnv("DODO_PAYMENTS_API_KEY"),
  dodoPaymentsWebhookKey: readOptionalEnv("DODO_PAYMENTS_WEBHOOK_KEY"),
  dodoPaymentsEnvironment:
    readOptionalEnv("DODO_PAYMENTS_ENVIRONMENT") ?? "test_mode",
  dodoLtdProductId: readOptionalEnv("DODO_LTD_PRODUCT_ID"),
  /** One-time digital store product (PAN India leads). Separate from LTD SaaS product. */
  dodoStoreProductId: readOptionalEnv("DODO_STORE_PRODUCT_ID"),
  dodoPaymentsReturnUrl: readOptionalEnv("DODO_PAYMENTS_RETURN_URL"),
  /** Optional Google Drive URL shown on /store/success as backup download. */
  storeDriveDownloadUrl: readOptionalEnv("STORE_DRIVE_DOWNLOAD_URL"),
  razorpayKeyId: readOptionalEnv("RAZORPAY_KEY_ID"),
  razorpayKeySecret: readOptionalEnv("RAZORPAY_KEY_SECRET"),
  razorpayWebhookSecret: readOptionalEnv("RAZORPAY_WEBHOOK_SECRET"),
  cashfreeAppId: readOptionalEnv("CASHFREE_APP_ID"),
  cashfreeSecretKey: readOptionalEnv("CASHFREE_SECRET_KEY"),
  cashfreeEnvironment:
    readOptionalEnv("CASHFREE_ENVIRONMENT")?.toLowerCase() === "production"
      ? ("production" as const)
      : ("sandbox" as const),
  cashfreeWebhookSecret: readOptionalEnv("CASHFREE_WEBHOOK_SECRET"),
  /**
   * Optional store checkout price override (INR major units).
   * Prefer NEXT_PUBLIC_STORE_PRICE_INR so UI + order stay in sync.
   */
  storePriceInr: readFloatEnv(
    "NEXT_PUBLIC_STORE_PRICE_INR",
    readFloatEnv("STORE_PRICE_INR", 397),
  ),
  metaCapiAccessToken: readOptionalEnv("META_CAPI_ACCESS_TOKEN"),
  metaCapiTestEventCode: readOptionalEnv("META_CAPI_TEST_EVENT_CODE"),
  demoSystemPrompt: readOptionalEnv("DEMO_SYSTEM_PROMPT"),
  demoRateLimitSessionPerMin: readIntEnv("DEMO_RATE_LIMIT_SESSION_PER_MIN", 10),
  demoRateLimitIpPerMin: readIntEnv("DEMO_RATE_LIMIT_IP_PER_MIN", 40),
  demoAiTimeoutMs: readIntEnv("DEMO_AI_TIMEOUT_MS", 60_000),
  demoOpenRouterModel:
    readOptionalEnv("DEMO_OPENROUTER_MODEL") ?? "google/gemini-2.5-flash",
  demoOpenRouterFallbackModel:
    readOptionalEnv("DEMO_OPENROUTER_FALLBACK_MODEL") ??
    "deepseek/deepseek-v4-flash",
  dataforseoLogin: readOptionalEnv("DATAFORSEO_LOGIN"),
  dataforseoPassword: readOptionalEnv("DATAFORSEO_PASSWORD"),
  dataforseoPostbackSecret: readOptionalEnv("DATAFORSEO_POSTBACK_SECRET"),
  founderEmail: readOptionalEnv("FOUNDER_EMAIL"),
  founderPassword: readOptionalEnv("FOUNDER_PASSWORD"),
  founderDashboardSecret: readOptionalEnv("FOUNDER_DASHBOARD_SECRET"),
  founderSessionSecret: readOptionalEnv("FOUNDER_SESSION_SECRET"),
  resendApiKey: readOptionalEnv("RESEND_API_KEY"),
  resendFromEmail:
    readOptionalEnv("RESEND_FROM_EMAIL") ??
    "growscaleX Support <support@notification.growscalex.com>",
  contactInboxEmail:
    readOptionalEnv("CONTACT_INBOX_EMAIL") ?? "support@growscalex.com",
} as const;

export function getServiceStatus(): {
  supabase: ServiceStatus;
  ai: ServiceStatus;
} {
  const supabaseConfigured = Boolean(
    serverEnv.supabaseUrl && serverEnv.supabaseServiceRoleKey,
  );
  const aiConfigured = Boolean(serverEnv.openRouterApiKey);

  return {
    supabase: supabaseConfigured ? "configured" : "not_configured",
    ai: aiConfigured ? "configured" : "not_configured",
  };
}
