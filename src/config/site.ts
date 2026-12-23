/**
 * CENTRAL BRAND, BUSINESS & CHECKOUT CONFIGURATION
 * ---------------------------------------------------------------------------
 * Update this single file to customize your brand name, business details,
 * Razorpay / Cashfree CHECKOUT_URL, WhatsApp number, email, Grievance Officer,
 * refund policy variant, and analytics IDs.
 */

export const SITE_CONFIG = {
  brandName: 'First Step India',
  /** Clean short wordmark used where bracketed text feels wide (defaults to brandName). */
  displayBrandName: 'First Step India',
  brandTagline: 'Calm, practical career guides for Indian freshers.',
  siteUrl: 'https://YOUR-DOMAIN.com',

  /** Checkout & Digital Delivery */
  currency: 'INR',
  flagshipPriceInr: 199,
  /** Update with your chosen price in INR for the ATS Resume Template Pack. */
  atsResumePriceInr: 199,
  /** Set ONLY if it is a genuine previous selling price. Leave null to omit strike-through. */
  flagshipOriginalPriceInr: null as number | null,
  /** Display note for pricing page and checkout. */
  taxesNote: 'GST not applicable',
  includesAllTaxes: false,

  /**
   * Paste your live Razorpay Payment Page, Cashfree link, Topmate, or Cosmofeed URL here.
   * When left as a placeholder containing "YOUR_", buttons offer a clear setup note and
   * link to preview /checkout/success and /checkout/failed.
   */
  CHECKOUT_URL: 'https://razorpay.me/YOUR_PAYMENT_LINK_HERE',
  ATS_CHECKOUT_URL: 'https://razorpay.me/YOUR_ATS_PAYMENT_LINK_HERE',
  paymentGatewayName: 'Razorpay',
  hostingProvider: 'Vercel',
  /** Keep paid PDF URL private for Razorpay redirect/email or server-side delivery. */
  flagshipPdfUrl: '',
  /** Optional hosted URL for the 5-question free sample PDF (falls back to generated sample PDF). */
  freeSamplePdfUrl: '',

  /** Registered Business Details (shown as real text in Footer, About & Contact) */
  business: {
    registeredName: 'First Step India',
    businessType: 'Individual / Unregistered Business',
    yearStarted: '2026',
    location: 'Srinagar, Jammu and Kashmir, India',
    address: 'Srinagar, Jammu and Kashmir 190019, India',
    phoneDisplay: '+91 6006584894',
    email: 'support@firststepindia.site',
    gstin: 'GST not applicable',
    jurisdictionCity: 'Srinagar, Jammu and Kashmir',
    supportHours: 'Monday to Saturday, 10:00 AM – 6:30 PM IST',
    responseTime: 'Usually within 24 hours on working days',
  },

  /** WhatsApp Support */
  whatsappNumber: '916006584894',
  whatsappDisplay: '+91 6006584894',
  whatsappPrefill:
    'Hi, I have a question about the First Step India guides before buying.',

  /** Refund Variant Selector ('A' = strict digital no-refund w/ exceptions, 'B' = satisfaction guarantee) */
  refundVariant: 'A' as 'A' | 'B',
  refundShortLabel: 'Clear refund policy',
  refundTimeline: {
    responseHours: '48 hours',
    refundWorkingDays: '5 to 7',
    emailDeliveryMinutes: '10',
    linkValidityDays: '30',
    maxDownloads: '5',
  },

  /** Grievance Officer (India DPDP Act / Consumer Protection E-Commerce Rules) */
  grievanceOfficer: {
    name: 'Basit',
    designation: 'Founder / Grievance Officer',
    email: 'support@firststepindia.site',
    phone: '+91 6006584894',
    address: 'Srinagar, Jammu and Kashmir 190019, India',
    workingHours: 'Monday to Friday, 10:00 AM – 6:00 PM IST',
    acknowledgementTimeline: '48 hours',
    resolutionTimeline: '30 days',
  },

  /** Note to customers (encouragement shown on Home, Product & About pages) */
  customerNote: {
    eyebrow: 'A note before you begin',
    headline: 'You don’t need a famous college to walk in ready.',
    shortMessage:
      'Every experienced professional once sat nervously outside their very first interview room wondering what to say. You do not need perfect English, big internships, or expensive coaching — just calm preparation, clear structure, and honest answers in your own voice. Take one small step at a time.',
    homeNote:
      'Preparing for your first job can feel loud and overwhelming — everyone seems to have a different formula, and most advice forgets what it actually feels like to start from zero. First Step India exists to keep things quiet, honest, and practical: short guides you can finish on your phone, templates that save you hours, and clear steps you can trust before interview day.',
    signOff: 'First Step India',
    originLabel: 'Built in Srinagar, Jammu & Kashmir',
  },

  /** Warm customer reply commitment shown on /request and confirmation emails */
  requestReplyTime: '48 hours',

  /** Editable vision copy (matches Part 1 exact defaults) */
  vision: {
    eyebrow: 'Why we exist',
    headline: 'Every fresher deserves to walk in feeling ready.',
    body: "Your first interview shouldn't depend on which college you went to, which city you live in, or whether someone in your family already works in an office. We're building simple, honest, affordable career tools so that good preparation is something everyone can have, not just a lucky few.",
    values: [
      { title: 'Honest', text: 'Real reviews, clear policies, no tricks.' },
      { title: 'Within reach', text: 'Priced so a student can say yes.' },
      { title: 'Made with you', text: 'Our next product comes from what you ask us for.' },
    ],
    founderNote:
      'Every rejection or awkward interview feels heavy when you are starting out — we know that. Keep going, prepare calmly, and remember that you only need one right opportunity to begin. We are rooting for every single student who reads these guides.',
  },

  /** Analytics placeholders — safely no-op until real IDs are added */
  analytics: {
    ga4MeasurementId: 'G-XXXXXXXXXX',
    metaPixelId: '1931260834971878',
  },

  /** Optional social URLs (empty href stays hidden) */
  socials: [
    { label: 'Instagram', href: '' },
    { label: 'LinkedIn', href: '' },
    { label: 'YouTube', href: '' },
  ],
};

export const SITE_BRAND_LABEL =
  SITE_CONFIG.brandName === '[BRAND NAME]'
    ? SITE_CONFIG.displayBrandName
    : SITE_CONFIG.brandName;
