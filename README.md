# FirstStep — Multi-Page Digital Products Website

> **Important legal notice:** Policy text is a draft template. Have it reviewed by a qualified legal professional before launch. All bracketed placeholders (`[like this]`) in `src/config/site.ts` and `src/content/policies/*.md` must be replaced with your real business and policy details before accepting live payments.

A calm, minimal, multi-page Vite + React + TypeScript storefront built for Indian freshers buying downloadable PDF career guides (flagship: **Fresher Interview Question Bank**, ₹ 199).

## Routes
- **Home & Shop**: `/`, `/collections`, `/collections/all`, `/collections/interview-prep`, `/collections/resume-and-cv`, `/collections/career-roadmaps`, `/collections/bundles`, `/products/fresher-interview-question-bank`, `/pricing`
- **Learn & Trust**: `/how-it-works`, `/free-sample`, `/faq`, `/about`, `/contact`, `/reviews` (hidden from header & footer until at least 5 real reviews have `status: 'published'` in `src/data/reviews.ts`)
- **Checkout Flow (`noindex`)**: `/checkout/success`, `/checkout/failed`
- **Policies**: `/policies`, `/policies/terms`, `/policies/privacy`, `/policies/refund-and-cancellation`, `/policies/delivery`, `/policies/grievance-redressal`, `/policies/license`, `/policies/disclaimer`
- **Redirects**: `/shop` → `/collections/all`, `/policies/refund` → `/policies/refund-and-cancellation`
- **404**: Any unknown URL renders the branded 3D "Not shortlisted" page

## How to customize
1. **Brand, business details, checkout URL, Grievance Officer, author bio**: Edit `src/config/site.ts`.
2. **Products & sample questions**: Edit `src/data/products.ts` and `src/data/collections.ts`.
3. **FAQs**: Edit `src/data/faqs.ts`.
4. **Reviews**: Add genuine feedback in `src/data/reviews.ts` with `status: 'published'`. The Reviews link automatically appears once 5+ published reviews exist.
5. **Policy documents**: Edit the Markdown files in `src/content/policies/*.md` (`terms.md`, `privacy.md`, `refund-and-cancellation.md`, `delivery.md`, `grievance-redressal.md`, `license.md`, `disclaimer.md`).
6. **Domain URL**: Replace `https://YOUR-DOMAIN.com` in `src/config/site.ts`, `public/sitemap.xml`, and `public/robots.txt`.

## Owner-supplied items checklist before launch
- Brand name & final logo/favicon (if replacing the folded-corner mark)
- Registered business name, entity type, year started, and full address
- Support phone number, WhatsApp number, and support email
- GSTIN (if applicable) and tax status (`included` / `as applicable`)
- Grievance Officer full name, designation, email, phone, and address
- Governing jurisdiction city (`[CITY]`)
- Refund policy choice: keep Variant A or Variant B inside `src/content/policies/refund-and-cancellation.md`
- Live Razorpay / Cashfree / Topmate / Cosmofeed `CHECKOUT_URL`
- Hosted URLs for the final 16-page PDF (`flagshipPdfUrl`) and 5-question sample PDF (`freeSamplePdfUrl`)
- Real author portrait photo & short bio
- At least 5 genuine student reviews (only when collected)

## Build & Verify
```bash
npm install
npx --yes tsx --test src/utils/validation.test.ts
npm run build
```

SPA deep-link rewrite rules are included for **Vercel** (`vercel.json`) and **Netlify / Cloudflare Pages** (`public/_redirects`).
