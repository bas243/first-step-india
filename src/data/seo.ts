import { SITE_BRAND_LABEL, SITE_CONFIG } from '../config/site';

export interface RouteSeo {
  title: string;
  description: string;
  noindex?: boolean;
  canonicalPath?: string;
}

export const POLICY_META_LIST: {
  slug: string;
  title: string;
  shortDesc: string;
  seoTitle: string;
  seoDescription: string;
}[] = [
  {
    slug: 'terms',
    title: 'Terms and Conditions',
    shortDesc: 'Rules for buying, accessing, and using our digital PDF guides.',
    seoTitle: `Terms and Conditions — ${SITE_BRAND_LABEL}`,
    seoDescription:
      'Terms covering digital PDF purchases, personal-use licensing, prohibited sharing, pricing in INR, and governing law in India.',
  },
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    shortDesc: 'What data we collect, why we need it, and your rights under DPDP Act, 2023.',
    seoTitle: `Privacy Policy — ${SITE_BRAND_LABEL}`,
    seoDescription:
      'Plain-English privacy policy aligned with India’s Digital Personal Data Protection Act, 2023 covering data collection, payments, and user rights.',
  },
  {
    slug: 'refund-and-cancellation',
    title: 'Refund and Cancellation Policy',
    shortDesc: 'Clear timelines for duplicate charges, failed delivery, and refund requests.',
    seoTitle: `Refund and Cancellation Policy — ${SITE_BRAND_LABEL}`,
    seoDescription:
      'Defined timelines and procedures for digital PDF cancellations, duplicate payment refunds, and delivery issue resolution.',
  },
  {
    slug: 'delivery',
    title: 'Digital Delivery Policy',
    shortDesc: 'How instant downloads, backup emails, and re-send requests work.',
    seoTitle: `Digital Delivery Policy — ${SITE_BRAND_LABEL}`,
    seoDescription:
      'Instant digital PDF delivery details, backup email timing, file formats, device compatibility, and resend support.',
  },
  {
    slug: 'grievance-redressal',
    title: 'Grievance Redressal',
    shortDesc: 'How to contact our Grievance Officer and complaint resolution timelines.',
    seoTitle: `Grievance Redressal — ${SITE_BRAND_LABEL}`,
    seoDescription:
      'Grievance Officer contact details, complaint filing steps, acknowledgement windows, and escalation procedure.',
  },
  {
    slug: 'license',
    title: 'Personal-Use Licence',
    shortDesc: 'What you can and cannot do with your downloaded PDF copy.',
    seoTitle: `Personal-Use Licence — ${SITE_BRAND_LABEL}`,
    seoDescription:
      'One buyer, one personal licence: printing rules, device usage, and restrictions on redistributing or reselling PDF guides.',
  },
  {
    slug: 'disclaimer',
    title: 'Disclaimer',
    shortDesc: 'Educational guidance only — no job guarantees or company affiliations.',
    seoTitle: `Disclaimer — ${SITE_BRAND_LABEL}`,
    seoDescription:
      'Important note clarifying that sample answers are educational examples with no guarantee of hiring outcomes.',
  },
];

export function getSeoForPath(pathname: string): RouteSeo {
  const clean = pathname.replace(/\/+$/, '') || '/';

  const exact: Record<string, RouteSeo> = {
    '/': {
      title: `${SITE_BRAND_LABEL} — Interview Mastery Book (PDF)`,
      description:
        '265 interview questions with sample answers, 5 frameworks, 30 GD topics, and a 14-day plan for Indian freshers in any field. Instant PDF download.',
    },
    '/collections': {
      title: `Collections — ${SITE_BRAND_LABEL}`,
      description:
        'Browse digital career preparation collections for Indian freshers: Interview Prep, Resume & CV, Career Roadmaps, and Bundles.',
    },
    '/collections/all': {
      title: `All Guides — ${SITE_BRAND_LABEL}`,
      description:
        'Every available and upcoming career guide for Indian college graduates across any field or industry.',
    },
    '/collections/interview-prep': {
      title: `Interview Prep Collection — ${SITE_BRAND_LABEL}`,
      description:
        'Interview Mastery Book: 265 questions with sample answers, 5 frameworks, 30 GD topics, and a 14-day plan for Indian freshers.',
    },
    '/collections/resume-and-cv': {
      title: `Resume & CV — ${SITE_BRAND_LABEL}`,
      description:
        '10 editable Word ATS-safe resume templates, 10 filled sample PDFs, a 13-page guide, and bonus keyword sheets for Indian freshers.',
    },
    '/collections/career-roadmaps': {
      title: `Career Roadmaps (Coming Soon) — ${SITE_BRAND_LABEL}`,
      description:
        'Plain-English career guides comparing non-tech fresher tracks across Indian companies.',
    },
    '/collections/bundles': {
      title: `Bundles (Coming Soon) — ${SITE_BRAND_LABEL}`,
      description:
        'Combined career prep kits pairing interview answers, resume templates, and job search trackers.',
    },
    '/products/fresher-interview-question-bank': {
      title: `Interview Mastery Book — 265 Q&As | ${SITE_BRAND_LABEL}`,
      description:
        '265 interview questions with why they ask, sample answers, and mistakes to avoid — plus 5 frameworks, 30 GD topics, mock scorecards, scam warnings, and a 14-day plan.',
    },
    '/products/ats-resume-template-guide': {
      title: `ATS Resume Template + Guide — 24 Files | ${SITE_BRAND_LABEL}`,
      description:
        '10 Word resume templates, 10 filled sample PDFs, a 13-page Start Here guide, 120 action verbs, 200 keywords, and a printable checklist for Indian freshers.',
    },
    '/pricing': {
      title: `Pricing (INR) — ${SITE_BRAND_LABEL}`,
      description:
        'Clear, one-time INR pricing for all downloadable fresher career guides, with transparent payment and tax notes.',
    },
    '/how-it-works': {
      title: `How It Works — ${SITE_BRAND_LABEL}`,
      description:
        'Four simple steps: choose your guide, pay safely by UPI, download the PDF instantly, and follow our calm 14-day preparation plan.',
    },
    '/free-sample': {
      title: `Free Sample: 5 Interview Questions PDF — ${SITE_BRAND_LABEL}`,
      description:
        'Download 5 real fresher interview questions with sample answers and tips before buying the full 265-question Interview Mastery Book.',
    },
    '/faq': {
      title: `Frequently Asked Questions — ${SITE_BRAND_LABEL}`,
      description:
        'Straight answers on buying, UPI payments, instant PDF delivery, refunds, and using the Interview Mastery Book.',
    },
    '/about': {
      title: `About Us — ${SITE_BRAND_LABEL}`,
      description:
        'Why we make calm, plain-English career PDFs for Indian freshers, plus our registered business details.',
    },
    '/contact': {
      title: `Contact & Support — ${SITE_BRAND_LABEL}`,
      description:
        'Reach our support team by email or WhatsApp, view working hours, or find our Grievance Officer details.',
    },
    '/request': {
      title: `Tell Us What You Need — ${SITE_BRAND_LABEL}`,
      description:
        'Ask for a custom bundle, a new fresher guide idea, a college group pack, or an improvement on this website. A real person reads every request.',
    },
    '/admin/requests': {
      title: `Admin — Requests & Reviews | ${SITE_BRAND_LABEL}`,
      description: 'Protected owner dashboard for customer requests and review moderation.',
      noindex: true,
    },
    '/reviews': {
      title: `Student Reviews — ${SITE_BRAND_LABEL}`,
      description:
        'Verified feedback shared by Indian freshers after using our interview preparation guides.',
      noindex: true,
    },
    '/checkout/success': {
      title: `Payment Received — ${SITE_BRAND_LABEL}`,
      description: 'Thank you for your purchase. Download your PDF guide here.',
      noindex: true,
    },
    '/checkout/failed': {
      title: `Payment Incomplete — ${SITE_BRAND_LABEL}`,
      description: 'Your payment did not go through. Try again safely or reach support.',
      noindex: true,
    },
    '/policies': {
      title: `Policies & Legal — ${SITE_BRAND_LABEL}`,
      description:
        'Plain-English Terms, Privacy Policy (DPDP Act, 2023), Refund & Cancellation, Delivery, Grievance Redressal, Licence, and Disclaimer.',
    },
  };

  if (exact[clean]) {
    return { ...exact[clean], canonicalPath: clean };
  }

  if (clean.startsWith('/policies/')) {
    const slug = clean.replace('/policies/', '');
    const match = POLICY_META_LIST.find((p) => p.slug === slug);
    if (match) {
      return {
        title: match.seoTitle,
        description: match.seoDescription,
        canonicalPath: clean,
      };
    }
  }

  return {
    title: `Page Not Found — ${SITE_BRAND_LABEL}`,
    description: `This page didn’t get shortlisted. Head back to ${SITE_CONFIG.displayBrandName} or browse our fresher career guides.`,
    noindex: true,
    canonicalPath: clean,
  };
}
