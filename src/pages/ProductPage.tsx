import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  FileText,
  FolderArchive,
  Minus,
  Plus,
  Rotate3d,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SITE_BRAND_LABEL, SITE_CONFIG } from '../config/site';
import { getCollectionBySlug } from '../data/collections';
import { getFlagshipProduct, getProductBySlug, PRODUCTS } from '../data/products';
import { getPublishedReviews } from '../data/reviews';
import { formatInr, getRealDiscountPercent, isCheckoutUrlConfigured } from '../utils/validation';
import { readDeviceHints, shouldUseStatic3DFallback } from '../utils/device';
import { trackEvent } from '../utils/analytics';
import { Breadcrumbs, useBuyAction } from '../components/layout/Layout';
import { NotFoundPage } from './NotFoundPage';
import {
  EditorialBookArt,
  PrimaryBuyButton,
  Reveal,
  TrustCheckRow,
} from '../components/ui/Primitives';

const ProductBookViewer = lazy(() =>
  import('../components/three/ProductBookViewer').then((m) => ({
    default: m.ProductBookViewer,
  }))
);

export function ProductPage() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const foundProduct = slug ? getProductBySlug(slug) : getFlagshipProduct();
  const product = foundProduct && foundProduct.status === 'available' ? foundProduct : null;
  const isFlagship = product?.slug === 'fresher-interview-question-bank';
  const collection = product ? getCollectionBySlug(product.collectionSlug) : undefined;
  const { razorpayConfigured, openCheckout, handleBuyClick } = useBuyAction();

  const checkoutUrl = isFlagship ? SITE_CONFIG.CHECKOUT_URL : SITE_CONFIG.ATS_CHECKOUT_URL;
  const priceInr = product?.priceInr ?? SITE_CONFIG.flagshipPriceInr;
  const configured =
    priceInr === 0 || razorpayConfigured || isCheckoutUrlConfigured(checkoutUrl);
  const originalPriceInr = isFlagship ? SITE_CONFIG.flagshipOriginalPriceInr : null;
  const realDiscount = getRealDiscountPercent(priceInr, originalPriceInr);
  const publishedReviews = getPublishedReviews();
  const useStatic3D = useMemo(() => shouldUseStatic3DFallback(readDeviceHints()), []);

  const [activeSampleIdx, setActiveSampleIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(product?.productFaqs[0]?.id || null);
  const [showMobileSticky, setShowMobileSticky] = useState(false);
  const [setupNoteOpen, setSetupNoteOpen] = useState(false);
  const buyBoxRef = useRef<HTMLDivElement | null>(null);

  // Reset tab & FAQ state when switching between products
  useEffect(() => {
    setActiveSampleIdx(0);
    setOpenFaqId(product?.productFaqs[0]?.id || null);
    setSetupNoteOpen(false);
  }, [product?.slug]);

  const activeSample = product?.samplePages[activeSampleIdx] || product?.samplePages[0];
  const related = product ? PRODUCTS.filter((p) => p.id !== product.id) : [];

  // Fire view_item analytics + Product JSON-LD scoped strictly to this page
  useEffect(() => {
    if (!product) return;
    trackEvent('view_item', {
      item_id: product.id,
      price_inr: priceInr,
    });

    const scriptId = 'product-json-ld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.title,
      description: product.description,
      brand: {
        '@type': 'Brand',
        name: SITE_BRAND_LABEL,
      },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: String(priceInr),
        availability: 'https://schema.org/InStock',
        url: `${window.location.origin}/products/${product.slug}`,
      },
    });

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [product, priceInr]);

  // Show mobile sticky buy bar once user scrolls past main buy box
  useEffect(() => {
    const onScroll = () => {
      if (!buyBoxRef.current) return;
      const rect = buyBoxRef.current.getBoundingClientRect();
      setShowMobileSticky(rect.bottom < 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const triggerBuy = () => {
    if ((priceInr === 0 || razorpayConfigured) && product) {
      openCheckout(product.id);
      return;
    }
    if (configured) {
      if (isFlagship) {
        handleBuyClick(navigate, product!.id);
      } else {
        trackEvent('begin_checkout', { item_id: product!.id });
        window.open(checkoutUrl, '_blank', 'noopener,noreferrer');
      }
    } else {
      trackEvent('begin_checkout', { item_id: product!.id, preview_mode: true });
      setSetupNoteOpen(true);
    }
  };

  if (!product || !activeSample) {
    return <NotFoundPage />;
  }

  return (
    <div className="bg-white pt-24 pb-24 sm:pt-28 lg:pb-24">
      <div className="container-shell">
        <Breadcrumbs
          items={[
            { label: 'Collections', to: '/collections' },
            {
              label: collection?.name || 'Guides',
              to: `/collections/${product.collectionSlug}`,
            },
            { label: product.title },
          ]}
        />

        {/* MAIN TWO-COLUMN PRODUCT AREA */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* LEFT: 3D Book (flagship) or Editorial Pack Preview (ATS Resume Pack) */}
          <div className="lg:col-span-7">
            <div className="question-card relative overflow-hidden bg-[#E8F5EE]/55">
              {isFlagship ? (
                <>
                  <div className="h-[340px] sm:h-[440px]">
                    {useStatic3D ? (
                      <div className="flex h-full items-center justify-center p-6">
                        <EditorialBookArt />
                      </div>
                    ) : (
                      <Suspense
                        fallback={
                          <div className="flex h-full items-center justify-center p-6">
                            <EditorialBookArt />
                          </div>
                        }
                      >
                        <ProductBookViewer />
                      </Suspense>
                    )}
                  </div>

                  {!useStatic3D && (
                    <div className="pointer-events-none absolute bottom-4 left-5 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-medium text-[#0B3D2E]">
                      <Rotate3d className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Drag to rotate</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex min-h-[340px] flex-col justify-between p-7 sm:min-h-[420px] sm:p-10 bg-[#0B3D2E] text-white">
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#34D399]">
                      <FolderArchive className="h-4 w-4" aria-hidden="true" />
                      <span>{product.pagesLabel} · {product.fileSizeLabel}</span>
                    </span>
                    <span className="text-xs text-emerald-100/75">{SITE_BRAND_LABEL}</span>
                  </div>

                  <div className="my-8">
                    <p className="font-display text-3xl font-bold leading-tight sm:text-4xl">
                      {product.title}
                    </p>
                    <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-emerald-100/80">
                      One clean ZIP folder with everything sorted for Indian freshers across 10 career fields.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { num: '13p', label: 'Start Here PDF' },
                      { num: '10', label: 'Word templates' },
                      { num: '10', label: 'Sample PDFs' },
                      { num: '3', label: 'Bonus sheets' },
                    ].map((tile) => (
                      <div
                        key={tile.label}
                        className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3"
                      >
                        <div className="flex items-center gap-1.5 text-[#34D399]">
                          <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="font-display text-xl font-bold tabular-nums text-white">
                            {tile.num}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-emerald-100/80">{tile.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 4 Clickable Sample Page Mockups */}
            <div className="mt-6">
              <p className="type-label text-[#5B6B64]">Preview pages</p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {product.samplePages.map((pg, idx) => {
                  const active = idx === activeSampleIdx;
                  return (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => setActiveSampleIdx(idx)}
                      className={`rounded-xl border px-3 py-3 text-left transition-colors ${
                        active
                          ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                          : 'border-[#0F1F1A]/12 bg-[#F7FAF8] text-[#0F1F1A] hover:border-[#10905A]'
                      }`}
                    >
                      <span
                        className={`block text-[10px] font-semibold uppercase tracking-wider ${
                          active ? 'text-emerald-300' : 'text-[#10905A]'
                        }`}
                      >
                        {pg.pageNumber}
                      </span>
                      <span className="mt-1 block text-xs font-semibold">
                        {pg.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active sample page preview */}
              <div className="question-card mt-4 bg-[#F7FAF8] p-6 sm:p-8">
                <div className="flex items-center justify-between gap-2 text-xs text-[#10905A]">
                  <span className="font-semibold">{activeSample.eyebrow}</span>
                  <span className="tabular-nums text-[#5B6B64]">
                    {activeSample.pageNumber}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-[#0F1F1A] sm:text-2xl">
                  {activeSample.heading}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#0F1F1A]/85 sm:text-[0.95rem]">
                  {activeSample.body}
                </p>
                <p className="mt-4 border-t border-[#0F1F1A]/10 pt-3 text-xs font-medium text-[#5B6B64]">
                  {activeSample.note}
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: Sticky Buy Box */}
          <div className="lg:col-span-5" id="buy-box" ref={buyBoxRef}>
            <div className="lg:sticky lg:top-24 space-y-6">
              <div>
                <p className="type-label text-[#10905A]">
                  {product.formatLabel}
                </p>
                <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-[#0F1F1A] sm:text-4xl">
                  {product.title}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[#5B6B64] sm:text-base">
                  {product.shortBenefit}
                </p>
              </div>

              {/* Price block */}
              <div className="flex items-baseline gap-3 border-y border-[#0F1F1A]/10 py-4">
                <span className="font-display text-4xl font-bold tabular-nums text-[#0F1F1A]">
                  {formatInr(priceInr)}
                </span>
                {realDiscount !== null && originalPriceInr && (
                  <>
                    <span className="text-base line-through tabular-nums text-[#5B6B64]">
                      {formatInr(originalPriceInr)}
                    </span>
                    <span className="text-xs font-semibold text-[#10905A]">
                      Save {realDiscount}%
                    </span>
                  </>
                )}
                <span className="ml-auto text-xs text-[#5B6B64]">
                  {SITE_CONFIG.taxesNote}
                </span>
              </div>

              <TrustCheckRow items={product.highlights} />

              <div className="space-y-3">
                <PrimaryBuyButton
                  label={`Buy now · ${formatInr(priceInr)}`}
                  onClick={triggerBuy}
                  className="w-full justify-center"
                />
                {isFlagship ? (
                  <Link
                    to="/free-sample"
                    className="btn-secondary w-full justify-center"
                  >
                    Try 5 free questions first
                  </Link>
                ) : (
                  <Link
                    to="/contact"
                    className="btn-secondary w-full justify-center"
                  >
                    Have a question? Ask us
                  </Link>
                )}
              </div>

              {/* Inline setup guidance when CHECKOUT_URL is still a placeholder */}
              {setupNoteOpen && !configured && (
                <div className="rounded-xl border border-[#10905A]/30 bg-[#E8F5EE]/70 p-4 text-xs leading-relaxed text-[#0F1F1A]">
                  <p className="font-semibold text-[#0B3D2E]">
                    Payment link not connected yet.
                  </p>
                  <p className="mt-1 text-[#5B6B64]">
                    Add <code className="font-semibold text-[#0F1F1A]">RAZORPAY_KEY_ID</code> and <code className="font-semibold text-[#0F1F1A]">RAZORPAY_KEY_SECRET</code> as environment variables on your server (Render) to enable live checkout. You can preview both outcome pages right now:
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3 font-semibold">
                    <Link to="/checkout/success" className="text-[#0B3D2E] underline underline-offset-2">
                      Preview success page
                    </Link>
                    <Link to="/checkout/failed" className="text-[#5B6B64] underline underline-offset-2">
                      Preview failed page
                    </Link>
                  </div>
                </div>
              )}

              {/* Trust Links */}
              <div className="space-y-2.5 rounded-xl bg-[#F7FAF8] p-4 text-xs text-[#5B6B64]">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#10905A]" aria-hidden="true" />
                  <p className="leading-relaxed">
                    Payments by UPI, cards and net banking via {SITE_CONFIG.paymentGatewayName}. We never store card or UPI PIN details.
                  </p>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 pl-6">
                  <Link to="/policies/delivery" className="underline underline-offset-2 hover:text-[#0B3D2E]">
                    Delivery policy
                  </Link>
                  <Link to="/policies/refund-and-cancellation" className="underline underline-offset-2 hover:text-[#0B3D2E]">
                    Refund policy
                  </Link>
                  <Link to="/policies/license" className="underline underline-offset-2 hover:text-[#0B3D2E]">
                    Personal licence
                  </Link>
                  <Link to="/policies/terms" className="underline underline-offset-2 hover:text-[#0B3D2E]">
                    Terms
                  </Link>
                </div>
              </div>

              {/* Request strip */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#0F1F1A]/10 bg-[#E8F5EE]/45 px-4 py-3 text-xs">
                <span className="text-[#0F1F1A]">Not quite what you need?</span>
                <Link
                  to={`/request?product=${encodeURIComponent(product.slug)}`}
                  className="font-semibold text-[#0B3D2E] underline underline-offset-2 hover:text-[#10905A] shrink-0"
                >
                  Tell us.
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* STICKY STACKING "WHAT'S INSIDE" CARDS */}
        <section className="mt-24 border-t border-[#0F1F1A]/10 pt-20">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-24">
                <p className="type-label text-[#10905A]">What’s inside</p>
                <h2 className="type-h2 mt-2 text-[#0F1F1A]">
                  {isFlagship ? '265 questions, zero filler.' : '24 files, ready to edit.'}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#5B6B64]">
                  {isFlagship
                    ? 'Why they ask, a sample answer, and a mistake to avoid on every question — plus frameworks, GD topics, mock scorecards, and a 14-day plan.'
                    : 'Every Word template, filled sample PDF, guide, and bonus sheet sorted inside one clean folder.'}
                </p>
                <p className="mt-5 text-xs text-[#5B6B64]">
                  File: {product.pagesLabel} · {product.fileSizeLabel} · Readable on Android, iOS &amp; laptop.
                </p>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-8">
              {product.sectionsInside.map((sec) => (
                <div
                  key={sec.number}
                  className="question-card bg-[#F7FAF8] p-6 sm:p-7 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <span className="font-display text-xl font-bold tabular-nums text-[#10905A] shrink-0">
                      {sec.number}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0F1F1A]">
                        {sec.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#5B6B64]">{sec.summary}</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#0B3D2E] pl-9 sm:pl-0 shrink-0 tabular-nums">
                    {sec.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHO IT IS FOR AND WHO IT IS NOT FOR */}
        <section className="mt-24 grid gap-6 md:grid-cols-2">
          <Reveal className="question-card bg-[#E8F5EE]/55 p-8">
            <p className="type-label text-[#10905A]">Best fit</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#0F1F1A]">
              Who this is for
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-[#0F1F1A]">
              {product.whoIsItFor.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10905A]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="question-card bg-[#F7FAF8] p-8">
            <p className="type-label text-[#5B6B64]">Honest note</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#0F1F1A]">
              Who this is NOT for
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-[#5B6B64]">
              {product.whoIsItNotFor.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-[#5B6B64]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        {/* NOTE OF ENCOURAGEMENT */}
        <section className="mt-20 border-y border-[#0F1F1A]/10 py-14">
          <div className="question-card grid items-center gap-8 bg-[#E8F5EE]/55 p-8 sm:p-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="type-label text-[#10905A]">{SITE_CONFIG.customerNote.eyebrow}</p>
              <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-[#0B3D2E] sm:text-3xl">
                {SITE_CONFIG.customerNote.headline}
              </h2>
            </div>
            <div className="md:col-span-7 md:border-l md:border-[#0B3D2E]/12 md:pl-8">
              <p className="max-w-[60ch] text-sm leading-[1.75] text-[#0F1F1A]/90 sm:text-base">
                {SITE_CONFIG.customerNote.shortMessage}
              </p>
              <p className="mt-5 font-display text-sm font-bold text-[#0B3D2E]">
                — {SITE_CONFIG.customerNote.signOff}
                <span className="ml-2 font-sans text-xs font-normal text-[#5B6B64]">
                  {SITE_CONFIG.customerNote.originLabel}
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* REVIEWS (strictly hidden unless real published reviews exist) */}
        {publishedReviews.length > 0 && (
          <section className="mt-20">
            <p className="type-label text-[#10905A]">Reader feedback</p>
            <h2 className="type-h2 mt-2 text-[#0F1F1A]">What buyers say</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {publishedReviews.map((rev) => (
                <blockquote key={rev.id} className="question-card bg-[#F7FAF8] p-7">
                  <p className="text-sm leading-relaxed text-[#0F1F1A]">“{rev.quote}”</p>
                  <footer className="mt-4 text-xs text-[#5B6B64]">
                    <span className="font-semibold text-[#0F1F1A]">{rev.name}</span>
                    {rev.roleOrCollege || rev.city
                      ? ` · ${[rev.roleOrCollege, rev.city].filter(Boolean).join(', ')}`
                      : ''}
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* PRODUCT FAQ (4 crisp Qs) */}
        <section className="mt-20">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="type-label text-[#10905A]">Quick answers</p>
              <h2 className="type-h2 mt-2 text-[#0F1F1A]">Product FAQ</h2>
            </div>
            <Link
              to="/faq"
              className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E]"
            >
              <span>See all FAQs</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 divide-y divide-[#0F1F1A]/12 border-y border-[#0F1F1A]/12">
            {product.productFaqs.map((faq) => {
              const open = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaqId(open ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className="font-display text-lg font-semibold text-[#0F1F1A]">
                      {faq.question}
                    </span>
                    <span className="shrink-0 text-[#10905A]">
                      {open ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>
                  <div className="accordion-grid" data-open={open}>
                    <div className="accordion-inner">
                      <p className="pb-5 max-w-[68ch] text-sm leading-relaxed text-[#5B6B64]">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* RELATED PRODUCTS */}
        <section className="mt-20">
          <p className="type-label text-[#5B6B64]">Explore more</p>
          <h2 className="type-h2 mt-2 text-[#0F1F1A]">Other guides from us</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                to={
                  item.status === 'available'
                    ? `/products/${item.slug}`
                    : `/collections/${item.collectionSlug}`
                }
                className="question-card bg-[#F7FAF8] p-6 transition-colors hover:bg-[#E8F5EE]/70"
              >
                <span
                  className={`type-label ${
                    item.status === 'available' ? 'text-[#10905A]' : 'text-[#5B6B64]'
                  }`}
                >
                  {item.tag}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-[#0F1F1A]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5B6B64]">
                  {item.shortBenefit}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* MOBILE STICKY BOTTOM BUY BAR */}
      {showMobileSticky && (
        <div
          className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#0F1F1A]/10 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden"
          style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium text-[#5B6B64]">
                {isFlagship ? 'Instant PDF' : 'Instant ZIP (24 files)'}
              </p>
              <p className="font-display text-xl font-bold tabular-nums text-[#0F1F1A]">
                {formatInr(priceInr)}
              </p>
            </div>
            <PrimaryBuyButton
              label="Buy now"
              onClick={triggerBuy}
              className="!h-11 !px-6"
            />
          </div>
        </div>
      )}
    </div>
  );
}
