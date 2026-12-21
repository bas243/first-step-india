import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { COLLECTIONS } from '../data/collections';
import { getFlagshipProduct, SAMPLE_QUESTIONS } from '../data/products';
import { formatInr } from '../utils/validation';
import { readDeviceHints, shouldUseStatic3DFallback } from '../utils/device';
import {
  EditorialBookArt,
  PrimaryBuyButton,
  Reveal,
} from '../components/ui/Primitives';
import { useBuyAction } from '../components/layout/Layout';

const EmeraldBookScene = lazy(() =>
  import('../components/three/EmeraldBookScene').then((m) => ({
    default: m.EmeraldBookScene,
  }))
);

// Lazy-load below-the-fold sections so initial mobile load stays fast
const WeakStrongAnswerSection = lazy(() =>
  import('../components/home/HomeSections').then((m) => ({
    default: m.WeakStrongAnswerSection,
  }))
);
const ValueCalculatorSection = lazy(() =>
  import('../components/home/HomeSections').then((m) => ({
    default: m.ValueCalculatorSection,
  }))
);
const InsideTheBookStrip = lazy(() =>
  import('../components/home/HomeSections').then((m) => ({
    default: m.InsideTheBookStrip,
  }))
);
const AuthorNoteSection = lazy(() =>
  import('../components/home/HomeSections').then((m) => ({
    default: m.AuthorNoteSection,
  }))
);
const WhyWeExistSection = lazy(() =>
  import('../components/home/HomeSections').then((m) => ({
    default: m.WhyWeExistSection,
  }))
);
const NeedSomethingElseBand = lazy(() =>
  import('../components/home/HomeSections').then((m) => ({
    default: m.NeedSomethingElseBand,
  }))
);
const FaqTeaserSection = lazy(() =>
  import('../components/home/HomeSections').then((m) => ({
    default: m.FaqTeaserSection,
  }))
);
const ReviewsSection = lazy(() =>
  import('../components/reviews/ReviewsComponents').then((m) => ({
    default: m.ReviewsSection,
  }))
);
const ReviewFormModal = lazy(() =>
  import('../components/reviews/ReviewsComponents').then((m) => ({
    default: m.ReviewFormModal,
  }))
);

function SectionPlaceholder({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={`h-64 w-full ${dark ? 'bg-[#0B3D2E]' : 'bg-[#F7FAF8]'}`}
      aria-hidden="true"
    />
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const { handleBuyClick } = useBuyAction();
  const product = getFlagshipProduct();
  const scrollProgressRef = useRef(0);

  const useStatic3D = useMemo(() => shouldUseStatic3DFallback(readDeviceHints()), []);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answerShown, setAnswerShown] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  const currentQuestion = SAMPLE_QUESTIONS[questionIdx % SAMPLE_QUESTIONS.length];

  const handleNextQuestion = () => {
    setAnswerShown(false);
    setQuestionIdx((prev) => (prev + 1) % SAMPLE_QUESTIONS.length);
  };

  useEffect(() => {
    scrollProgressRef.current = 0;
  }, []);

  return (
    <div>
      {/* 1. HERO (Dark green #1 of 3) */}
      <section className="dark-grain relative overflow-hidden bg-[#0B3D2E] pt-24 pb-16 text-white sm:pt-28 lg:min-h-[88vh] lg:flex lg:items-center lg:pt-20 lg:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[-10%] h-[520px] w-[520px] rounded-full bg-emerald-400/12 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[-160px] left-[-10%] h-[420px] w-[420px] rounded-full bg-emerald-500/10 blur-[110px]"
        />

        <div className="container-shell relative z-10 grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p className="type-label text-emerald-300">
              For freshers · Any field · Any industry
            </p>
            <h1 className="type-display font-bold mt-4 text-white">
              Walk into your first interview already knowing the answers.
            </h1>
            <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-emerald-50/85 sm:text-lg">
              {product.questionCount} interview questions with sample answers, frameworks, 30 GD topics, and a 14-day plan.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <PrimaryBuyButton
                magnetic
                label="Get the Mastery Book"
                onClick={() => handleBuyClick(navigate)}
              />
              <Link
                to="/free-sample"
                className="btn-secondary !border-white/25 !text-white hover:!border-emerald-300 hover:!bg-white/10"
              >
                Try 5 free questions
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-emerald-100/80">
              <Link to="/pricing" className="underline underline-offset-4 decoration-white/30 hover:text-white hover:decoration-emerald-300">
                One-time {formatInr(SITE_CONFIG.flagshipPriceInr)}
              </Link>
              <span aria-hidden="true" className="text-white/30">·</span>
              <Link to="/policies/delivery" className="underline underline-offset-4 decoration-white/30 hover:text-white hover:decoration-emerald-300">
                Instant PDF download
              </Link>
              <span aria-hidden="true" className="text-white/30">·</span>
              <Link to="/policies/refund-and-cancellation" className="underline underline-offset-4 decoration-white/30 hover:text-white hover:decoration-emerald-300">
                Clear refund policy
              </Link>
            </div>
          </div>

          <div className="relative h-[320px] sm:h-[400px] lg:col-span-6 lg:h-[520px]">
            {useStatic3D ? (
              <div className="flex h-full items-center justify-center">
                <EditorialBookArt />
              </div>
            ) : (
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center">
                    <EditorialBookArt />
                  </div>
                }
              >
                <EmeraldBookScene
                  scrollProgressRef={scrollProgressRef}
                  mode="hero"
                  onSelectQuestion={() => navigate('/free-sample')}
                />
              </Suspense>
            )}
          </div>
        </div>
      </section>

      {/* 2. PROMISE STRIP (Paper) */}
      <section className="border-b border-[#0F1F1A]/10 bg-[#F7FAF8] py-10">
        <div className="container-shell">
          <div className="grid gap-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#0F1F1A]/10">
            <div className="md:pr-8">
              <p className="font-display text-lg font-semibold text-[#0F1F1A]">
                Plain Indian English
              </p>
              <p className="mt-1 text-sm text-[#5B6B64]">
                Answers you can actually say aloud without sounding rehearsed.
              </p>
            </div>
            <div className="md:px-8">
              <p className="font-display text-lg font-semibold text-[#0F1F1A]">
                Made for zero experience
              </p>
              <p className="mt-1 text-sm text-[#5B6B64]">
                College fests, group projects, gaps, and backlogs handled calmly.
              </p>
            </div>
            <div className="md:pl-8">
              <p className="font-display text-lg font-semibold text-[#0F1F1A]">
                Read on any phone
              </p>
              <p className="mt-1 text-sm text-[#5B6B64]">
                Lightweight {product.pagesLabel} PDF delivered right after payment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WEAK ANSWER VS STRONG ANSWER (White) */}
      <Suspense fallback={<SectionPlaceholder />}>
        <WeakStrongAnswerSection />
      </Suspense>

      {/* 4. FEATURED PRODUCT (Paper) */}
      <section className="border-y border-[#0F1F1A]/10 bg-[#F7FAF8] py-20 sm:py-24">
        <div className="container-shell">
          <Reveal className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <EditorialBookArt className="transition-transform duration-500 hover:-translate-y-1" />
            </div>

            <div className="lg:col-span-7">
              <p className="type-label text-[#10905A]">Flagship guide</p>
              <h2 className="type-h2 mt-3 text-[#0F1F1A]">
                {product.title}
              </h2>
              <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#5B6B64]">
                {product.description}
              </p>

              <dl className="mt-7 grid grid-cols-3 gap-4 border-y border-[#0F1F1A]/10 py-5 max-w-lg">
                <div>
                  <dt className="type-label text-[#5B6B64]">Questions</dt>
                  <dd className="mt-1 font-display text-xl font-bold tabular-nums text-[#0F1F1A]">
                    {product.questionCount}
                  </dd>
                </div>
                <div>
                  <dt className="type-label text-[#5B6B64]">Length</dt>
                  <dd className="mt-1 font-display text-xl font-bold tabular-nums text-[#0F1F1A]">
                    {product.pagesLabel}
                  </dd>
                </div>
                <div>
                  <dt className="type-label text-[#5B6B64]">Format</dt>
                  <dd className="mt-1 font-display text-xl font-bold text-[#0F1F1A]">PDF</dd>
                </div>
              </dl>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <div>
                  <p className="type-label text-[#5B6B64]">One-time price</p>
                  <p
                    className="font-display text-4xl font-bold tabular-nums text-[#FFB020]"
                    style={{ WebkitTextStroke: '0.2px rgba(15,31,26,0.18)' }}
                  >
                    {formatInr(SITE_CONFIG.flagshipPriceInr)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <PrimaryBuyButton
                    label="Buy now"
                    onClick={() => handleBuyClick(navigate)}
                  />
                  <Link
                    to="/products/fresher-interview-question-bank"
                    className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E]"
                  >
                    <span>See what’s inside</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. "IS IT WORTH ₹[PRICE]?" (Dark green #2 of 3) */}
      <Suspense fallback={<SectionPlaceholder dark />}>
        <ValueCalculatorSection />
      </Suspense>

      {/* 6. "INSIDE THE BOOK" HORIZONTAL SCROLL-SNAP STRIP (White) */}
      <Suspense fallback={<SectionPlaceholder />}>
        <InsideTheBookStrip />
      </Suspense>

      {/* 7. HOW IT WORKS (Paper) */}
      <section className="border-y border-[#0F1F1A]/10 bg-[#F7FAF8] py-20 sm:py-24">
        <div className="container-shell">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="type-label text-[#10905A]">Simple process</p>
                <h2 className="type-h2 mt-2 text-[#0F1F1A]">
                  From anxious to ready in three steps.
                </h2>
              </div>
              <Link
                to="/how-it-works"
                className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E] shrink-0"
              >
                <span>Read full walkthrough</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {[
                {
                  num: '01',
                  title: 'Pay safely in seconds',
                  text: 'Use UPI, card, or net banking on our hosted checkout page. No account or password needed.',
                },
                {
                  num: '02',
                  title: 'Download immediately',
                  text: 'Get the PDF button straight after payment, plus a backup copy emailed to your inbox.',
                },
                {
                  num: '03',
                  title: 'Practise calmly over 14 days',
                  text: 'Follow the built-in 14-day plan, adapt answers with your own stories, and walk in steady.',
                },
              ].map((step) => (
                <div key={step.num} className="question-card bg-white p-7">
                  <span className="font-display text-3xl font-bold tabular-nums text-[#10905A]/45">
                    {step.num}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-[#0F1F1A]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5B6B64]">
                    {step.text}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. REVIEWS: "What early readers say" (White) */}
      <Suspense fallback={<SectionPlaceholder />}>
        <ReviewsSection isHome onOpenForm={() => setReviewModalOpen(true)} />
      </Suspense>

      {/* 9. "A NOTE FROM THE AUTHOR" (Soft Mint) */}
      <Suspense fallback={<SectionPlaceholder />}>
        <AuthorNoteSection />
      </Suspense>

      {/* 9B. "WHY WE EXIST" (Vision teaser — White) */}
      <Suspense fallback={<SectionPlaceholder />}>
        <WhyWeExistSection />
      </Suspense>

      {/* 10. FREE SAMPLE TEASER (Paper) */}
      <section className="bg-[#F7FAF8] py-20 sm:py-24">
        <div className="container-shell">
          <Reveal className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="type-label text-[#10905A]">Free preview</p>
              <h2 className="type-h2 mt-2 text-[#0F1F1A]">
                Want to check the tone before buying?
              </h2>
              <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-[#5B6B64]">
                Tap the card to reveal a sample fresher answer, or grab our free 5-question PDF to read offline on your phone.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-5">
                <Link to="/free-sample" className="btn-secondary">
                  Get the 5-question PDF
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="question-card bg-[#E8F5EE]/55 p-7 sm:p-9">
                <div className="flex items-center justify-between gap-4">
                  <span className="type-label text-[#10905A]">
                    Question of the moment · {currentQuestion.category}
                  </span>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B3D2E] hover:text-[#10905A]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Another</span>
                  </button>
                </div>

                <h3 className="mt-4 font-display text-2xl font-bold text-[#0F1F1A] sm:text-3xl">
                  “{currentQuestion.question}”
                </h3>

                {answerShown ? (
                  <div className="mt-5 border-t border-[#0F1F1A]/12 pt-5 space-y-3">
                    <p className="text-sm leading-relaxed text-[#0F1F1A] sm:text-[0.96rem]">
                      {currentQuestion.answer}
                    </p>
                    <p className="text-xs font-medium text-[#10905A]">
                      Tip: {currentQuestion.tip}
                    </p>
                  </div>
                ) : (
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => setAnswerShown(true)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0B3D2E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#10533f]"
                    >
                      <span>Reveal sample answer</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 11. FAQ TEASER (Paper) */}
      <Suspense fallback={<SectionPlaceholder />}>
        <FaqTeaserSection />
      </Suspense>

      {/* 12A. COLLECTIONS TEASER (White) */}
      <section className="bg-white py-20 sm:py-24">
        <div className="container-shell">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="type-label text-[#10905A]">Browse library</p>
                <h2 className="type-h2 mt-2 text-[#0F1F1A]">
                  Four collections, one quiet shelf.
                </h2>
              </div>
              <Link
                to="/collections"
                className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E] shrink-0"
              >
                <span>View all collections</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 divide-y divide-[#0F1F1A]/12 border-y border-[#0F1F1A]/12">
              {COLLECTIONS.map((col) => (
                <Link
                  key={col.slug}
                  to={`/collections/${col.slug}`}
                  className="group flex flex-col gap-2 py-6 transition-colors hover:bg-[#E8F5EE]/70 sm:flex-row sm:items-center sm:justify-between sm:px-4"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="font-display text-sm font-semibold tabular-nums text-[#10905A]">
                      {col.number}
                    </span>
                    <div>
                      <h3 className="font-display text-2xl font-bold text-[#0F1F1A]">
                        {col.name}
                      </h3>
                      <p className="mt-1 text-sm text-[#5B6B64]">{col.shortDescription}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 pl-10 sm:pl-0 shrink-0">
                    <span className="text-xs font-medium text-[#5B6B64]">
                      {col.productCountLabel}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-[#0B3D2E] transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 12B. WARM REQUEST BAND (Soft Mint) */}
      <Suspense fallback={<SectionPlaceholder />}>
        <NeedSomethingElseBand />
      </Suspense>

      {/* 12C. FINAL CTA BAND (Dark green #3 of 3) */}
      <section className="dark-grain bg-[#0B3D2E] py-20 text-center text-white sm:py-24">
        <div className="container-shell max-w-2xl">
          <Reveal>
            <h2 className="type-h2 text-white">
              Show up prepared, not panicked.
            </h2>
            <p className="mx-auto mt-4 max-w-[44ch] text-base leading-relaxed text-emerald-50/80">
              Instant {product.pagesLabel} PDF with {product.questionCount} interview questions, sample answers, GD topics, and a calm 14-day plan.
            </p>
            <div className="mt-8 flex justify-center">
              <PrimaryBuyButton
                label={`Get the Mastery Book · ${formatInr(SITE_CONFIG.flagshipPriceInr)}`}
                onClick={() => handleBuyClick(navigate)}
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Modal Review Form triggered by Home "Share your feedback" */}
      {reviewModalOpen && (
        <Suspense fallback={null}>
          <ReviewFormModal
            open={reviewModalOpen}
            onClose={() => setReviewModalOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
