import type { StoreProductConfig } from "@/lib/store/product-content";

/**
 * Editable copy of the USA Leads Premium Pack.
 * Public page: /store/product/usa-b2b-leads
 * Original `usa-leads.ts` stays untouched so reverting is instant.
 */
export const usaB2bLeads: StoreProductConfig = {
  slug: "usa-b2b-leads",
  contentId: "usa-b2b-leads",
  published: true,

  catalogSubtitle:
    "300+ industries · Instant Excel & CSV download · Curated B2B directory",
  badge: undefined,
  topSelling: false,

  download: {
    relativePrivatePath: "store/downloads/USA-LEADS-PREMIUM-PACK-2026.pdf",
    fileName: "USA-LEADS-PREMIUM-PACK-2026.pdf",
    contentType: "application/pdf",
  },
  driveDownloadUrl: null,

  price: 397,
  compareAtPrice: 4997,
  currency: "INR",
  currencySymbol: "₹",

  brandName: "Verified Seller",
  eyebrow: "Curated US Corporate Directory (2026):",
  title: "USA B2B Business Directory & Corporate Outreach List (2026 Edition)",
  subtitleLead: "Looking to connect with verified US businesses?",
  subtitle:
    "Get instant access to an organized USA B2B corporate directory across 300+ industries for professional business outreach and networking.",
  rating: 0,
  reviewCount: 0,
  socialProofTag: "",
  highlights: [
    "Extensive USA B2B Corporate Directory for B2B outreach.",
    "Verified B2B contact information for professional networking.",
    "Connect with corporate decision-makers (CEOs, Founders, and Directors).",
    "Instant Download (Excel & CSV) ready for CRM import.",
  ],

  images: [
    {
      src: "/store/usa-b2b-directory-hero.jpg",
      alt: "USA B2B Business Directory & Corporate Outreach List across 300+ industries",
    },
  ],

  options: [],
  defaultSelections: {},

  trustItems: [
    {
      title: "One-time payment",
      description: "Pay once · No monthly fees · Lifetime access",
    },
    {
      title: "Instant download",
      description: "Excel & CSV files ready right after payment",
    },
    {
      title: "Secure checkout",
      description: "Encrypted payment — your details stay private",
    },
  ],

  description: [
    "Building an accurate US B2B outreach list takes weeks of manual research, and enterprise directory subscriptions like ZoomInfo or Apollo carry steep monthly fees.",
    "This corporate directory is your unfair advantage. It gives your team structured access to US business contacts without any recurring monthly fees:",
  ],
  aboutHeadline: "Your Structured Resource for US Business Outreach",
  useCases: [
    {
      title: "⚡️ B2B Email Outreach",
      description:
        "Import structured business emails into your CRM or outreach workflow to introduce your services professionally.",
    },
    {
      title: "📞 Direct Corporate Outreach",
      description:
        "Reach business teams and company representatives across major US industries.",
    },
    {
      title: "🎯 Industry & Territory Research",
      description:
        "Segment companies by state, city, and industry vertical to plan targeted B2B campaigns.",
    },
    {
      title: "🛠️ Zero Technical Headache",
      description:
        "The Excel and CSV files are cleanly formatted for Excel, Google Sheets, or any standard CRM.",
    },
    {
      title: "💸 No Monthly Bills",
      description:
        "Pay ₹397 once and keep the directory files for ongoing business research and outreach.",
    },
  ],

  includedHeadline: "What's Inside the USA Corporate Directory",
  includedNote:
    "Save weeks of manual prospecting with an organized B2B directory spanning 300+ US industry categories.",
  included: [
    { label: "Extensive USA Corporate Contacts" },
    { label: "300+ Industry Categories (Easily find your exact target niche)" },
    { label: "Executive & Business Representative Contacts (Founders, CEOs, Directors)" },
    { label: "Business Email Addresses (Formatted for CRM & Outreach)" },
    { label: "Business Phone Numbers (For B2B Calling & Verification)" },
    { label: "Company & LinkedIn Profile URLs (For Professional Networking)" },
    { label: "Website URL" },
    { label: "Company Information Included" },
    { label: "Excel + CSV Formats" },
    { label: "Filter by Industry, Role, Location & More" },
    { label: "One click Instant Access" },
  ],
  bonusIncluded: [],
  includedImages: [
    {
      src: "https://res.cloudinary.com/ntv0bhpy/image/upload/v1793537250/f5177202-709c-4731-993d-773636ab4ee2.png",
      alt: "USA Corporate Directory folders and business categories preview",
    },
  ],

  reviews: [],

  howItWorks: [
    "Secure Checkout: Pay ₹397 once with Cashfree on this page.",
    "Instant Delivery: You are redirected to a secure download page containing the USA Corporate Directory in Excel and CSV formats. Backup links also arrive by email.",
    "Download & Launch: Open the Excel or CSV files, import into your tools, and start outreach the same day.",
  ],

  faqs: [
    {
      question: "In what format will I receive the directory files?",
      answer:
        "Everything is delivered instantly upon purchase in standard .xlsx and .csv formats, making it incredibly easy to open in Excel, Google Sheets, or upload to any CRM.",
    },
    {
      question: "Is this a one-time payment?",
      answer:
        "Yes! There are absolutely no hidden fees or monthly subscriptions. You pay ₹397 once and retain lifetime access to the files.",
    },
    {
      question: "How are the directory records organized and checked?",
      answer:
        "Records are structured by industry, state, and company details and run through standard formatting and validation checks before packaging.",
    },
  ],

  buyButtonLabel: "Download Corporate Directory Now",
  secondaryButtonLabel: "Add to cart",
  buyUrl: "#buy",
  footerNote:
    "Pay securely with Cashfree · Instant Google Drive link after payment",

  finalCta: {
    headline: "Get Instant Access to the 2026 USA Directory.",
    body: "One-time ₹397 purchase with instant Excel and CSV download.",
  },
};
