import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { getFlagshipProduct } from '../../data/products';
import { ALL_FAQS } from '../../data/faqs';
import {
  getCostPerInterviewInr,
  getCostPerQuestionInr,
} from '../../data/reviews';
import { formatInr } from '../../utils/validation';
import { Reveal } from '../ui/Primitives';

/* 3. Weak answer vs Strong answer interactive comparison */
export function WeakStrongAnswerSection() {
  const [mode, setMode] = useState<'weak' | 'strong'>('weak');
  const prefersReduced = useReducedMotion();

  const weakParts = [
    {
      text: '“Hi, my name is Rohan. I completed my B.Com from XYZ College last year with 72 percent.',
      tag: 'Repeats resume',
    },
    {
      text: 'My hobbies are playing cricket and listening to music.',
      tag: 'No role link',
    },
    {
      text: 'I am very hard working and a perfectionist, and I want to join your reputed company to grow my career.”',
      tag: 'Generic claim · no proof',
    },
  ];

  const strongParts = [
    {
      text: '“I am a B.Com graduate focused on operations and coordination.',
      tag: 'Present',
    },
    {
      text: 'During college, I tracked schedules and vendor calls for our 400-student fest — cutting last-minute delays by cross-checking every sheet a week early.',
      tag: 'Past · specific result',
    },
    {
      text: 'Now I am looking for an entry-level operations role where I can learn fast and stay dependable for the team.”',
      tag: 'Future · clear fit',
    },
  ];

  const activeParts = mode === 'weak' ? weakParts : strongParts;

  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="container-shell">
        <Reveal className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left editorial intro & toggle */}
          <div className="lg:col-span-5">
            <p className="type-label text-[#10905A]">See the difference</p>
            <h2 className="type-h2 mt-2 text-[#0F1F1A]">
              Weak answer vs strong answer.
            </h2>
            <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-[#5B6B64] sm:text-base">
              Most freshers lose confidence on the very first question. Switch between the two versions to see how structure changes the tone.
            </p>

            {/* Two-pill toggle */}
            <div
              role="tablist"
              aria-label="Compare weak and strong interview answers"
              className="mt-7 inline-flex rounded-full border border-[#0F1F1A]/12 bg-[#F7FAF8] p-1"
            >
              {(
                [
                  { id: 'weak', label: 'Weak answer' },
                  { id: 'strong', label: 'Strong answer' },
                ] as const
              ).map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(tab.id)}
                    className={`relative rounded-full px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                      active ? 'text-white' : 'text-[#5B6B64] hover:text-[#0F1F1A]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="weakStrongPill"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                        }
                        className={`absolute inset-0 rounded-full ${
                          tab.id === 'strong' ? 'bg-[#0B3D2E]' : 'bg-[#5B6B64]'
                        }`}
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-7">
              <Link
                to="/products/fresher-interview-question-bank"
                className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E]"
              >
                <span>See all {getFlagshipProduct().questionCount} questions</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right morphing teaching card */}
          <div className="lg:col-span-7">
            <div
              className={`question-card p-7 sm:p-9 transition-colors duration-300 ${
                mode === 'strong' ? 'bg-[#E8F5EE]/55' : 'bg-[#F7FAF8]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F1F1A]/10 pb-4">
                <span className="text-xs font-semibold text-[#0F1F1A]">
                  Q01. “Tell me about yourself.”
                </span>
                <span
                  className={`type-label ${
                    mode === 'strong' ? 'text-[#10905A]' : 'text-[#9A3412]'
                  }`}
                >
                  {mode === 'strong' ? 'Present · Past · Future' : 'Common mistake'}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-6 space-y-5"
                >
                  {activeParts.map((part) => (
                    <div key={part.tag} className="space-y-2">
                      <p className="text-base leading-relaxed text-[#0F1F1A] sm:text-[1.06rem]">
                        {part.text}
                      </p>
                      <span
                        className={`inline-block rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${
                          mode === 'strong'
                            ? 'bg-[#0B3D2E] text-emerald-200'
                            : 'bg-[#FFF7ED] text-[#9A3412] border border-[#9A3412]/20'
                        }`}
                      >
                        {part.tag}
                      </span>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* 5. "Is it worth ₹[price]?" (Dark green #2 of 3) */
export function ValueCalculatorSection() {
  const product = getFlagshipProduct();
  const price = SITE_CONFIG.flagshipPriceInr;
  const questionCount = product.questionCount;
  const perQuestion = getCostPerQuestionInr(price, questionCount);

  const [interviews, setInterviews] = useState(5);
  const [displayValue, setDisplayValue] = useState<string>(() =>
    getCostPerInterviewInr(price, 5)
  );
  const prevNumericRef = useRef<number>(price / 5);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const targetNum = price / Math.max(1, interviews);
    if (prefersReduced) {
      setDisplayValue(getCostPerInterviewInr(price, interviews));
      prevNumericRef.current = targetNum;
      return;
    }

    const controls = animate(prevNumericRef.current, targetNum, {
      duration: 0.32,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(latest >= 10 ? String(Math.round(latest)) : latest.toFixed(1));
      },
    });
    prevNumericRef.current = targetNum;
    return () => controls.stop();
  }, [interviews, price, prefersReduced]);

  return (
    <section className="dark-grain bg-[#0B3D2E] py-20 text-white sm:py-24">
      <div className="container-shell">
        <Reveal className="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left: Dynamic per-question & slider cost */}
          <div className="lg:col-span-7">
            <p className="type-label text-emerald-300">Honest maths</p>
            <h2 className="type-h2 mt-2 text-white">
              Is it worth {formatInr(price)}?
            </h2>

            <div className="mt-8 border-y border-white/15 py-7">
              <p className="text-xs uppercase tracking-[0.08em] text-emerald-200/80">
                Computed from {questionCount} questions
              </p>
              <p
                className="mt-2 font-display font-bold leading-none text-white tabular-nums"
                style={{ fontSize: 'clamp(2.4rem, 5vw, 3.8rem)' }}
              >
                about ₹&nbsp;{perQuestion}{' '}
                <span className="text-xl font-medium text-emerald-200 sm:text-2xl">
                  per question
                </span>
              </p>
            </div>

            {/* Interactive Slider (1 to 20 interviews) */}
            <div className="mt-8 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label
                  htmlFor="interview-slider"
                  className="text-sm font-medium text-emerald-50"
                >
                  How many interviews are you preparing for?
                </label>
                <span className="font-display text-lg font-bold tabular-nums text-emerald-300">
                  {interviews} {interviews === 1 ? 'interview' : 'interviews'}
                </span>
              </div>

              <input
                id="interview-slider"
                type="range"
                min={1}
                max={20}
                step={1}
                value={interviews}
                onChange={(e) => setInterviews(Number(e.target.value))}
                className="value-slider"
              />

              <div className="flex items-center justify-between text-[11px] text-emerald-100/60 tabular-nums">
                <span>1</span>
                <span>10</span>
                <span>20</span>
              </div>

              <p className="pt-1 text-base text-emerald-100/90 tabular-nums">
                That works out to{' '}
                <strong className="font-display text-2xl font-bold text-white">
                  ₹&nbsp;{displayValue}
                </strong>{' '}
                per interview.
              </p>
            </div>
          </div>

          {/* Right: 3 Honest Value Points + Try Free / Refund Link */}
          <div className="lg:col-span-5">
            <div className="question-card-dark bg-white/6 p-7 sm:p-9 space-y-6">
              <ul className="space-y-4 text-sm sm:text-base text-emerald-50">
                {[
                  'Written for freshers, in any field',
                  'Answers you can adapt in minutes',
                  'GD guide, mock scorecards & 14-day plan',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check
                      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-white/15 pt-6 space-y-4">
                <Link
                  to="/free-sample"
                  className="btn-secondary btn-secondary-dark w-full justify-center"
                >
                  Try 5 questions free first
                </Link>
                <div className="text-center">
                  <Link
                    to="/policies/refund-and-cancellation"
                    className="text-xs text-emerald-200/85 underline underline-offset-4 hover:text-white"
                  >
                    Not for you? See our refund policy
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* 6. "Inside the book" horizontal scroll-snap strip with drag & progress bar */
export function InsideTheBookStrip() {
  const product = getFlagshipProduct();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0 });

  const updateProgress = () => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) {
      setScrollPct(100);
      return;
    }
    setScrollPct(Math.min(100, Math.max(0, (el.scrollLeft / max) * 100)));
  };

  useEffect(() => {
    updateProgress();
    window.addEventListener('resize', updateProgress);
    return () => window.removeEventListener('resize', updateProgress);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !trackRef.current) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: trackRef.current.scrollLeft,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !trackRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    trackRef.current.scrollLeft = dragRef.current.scrollLeft - dx;
  };

  const stopDrag = () => {
    dragRef.current.active = false;
  };

  return (
    <section className="bg-white py-20 sm:py-24 overflow-hidden">
      <div className="container-shell">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="type-label text-[#10905A]">Inside the book</p>
            <h2 className="type-h2 mt-2 text-[#0F1F1A]">
              {product.sectionsInside.length} sections, built for real interviews.
            </h2>
          </div>
          <Link
            to="/products/fresher-interview-question-bank"
            className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E] shrink-0"
          >
            <span>Explore full contents</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Scroll-snap horizontal track aligned to container left edge */}
      <div className="container-shell mt-10">
        <div
          ref={trackRef}
          onScroll={updateProgress}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={stopDrag}
          onPointerLeave={stopDrag}
          className="no-scrollbar flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory cursor-grab active:cursor-grabbing select-none"
        >
          {product.sectionsInside.map((sec) => (
            <article
              key={sec.number}
              className="question-card flex w-[280px] sm:w-[320px] shrink-0 snap-start flex-col justify-between bg-[#F7FAF8] p-6 sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[#10905A] tabular-nums">
                    Section {sec.number}
                  </span>
                  <span className="text-xs font-medium text-[#5B6B64] tabular-nums">
                    {sec.count}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-[#0F1F1A]">
                  {sec.title}
                </h3>
                {sec.sampleQuestion && (
                  <p className="mt-3 text-sm leading-relaxed text-[#0F1F1A]/80">
                    “{sec.sampleQuestion}”
                  </p>
                )}
              </div>
              <p className="mt-5 border-t border-[#0F1F1A]/10 pt-3 text-xs text-[#5B6B64]">
                {sec.summary}
              </p>
            </article>
          ))}
        </div>

        {/* Minimal scroll progress bar */}
        <div className="mt-4 flex items-center gap-4">
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#0F1F1A]/10">
            <div
              className="h-full rounded-full bg-[#10905A] transition-[width] duration-150"
              style={{ width: `${Math.max(12, scrollPct)}%` }}
            />
          </div>
          <span className="text-[11px] font-medium text-[#5B6B64] shrink-0">
            Drag or swipe · {product.sectionsInside.length} sections
          </span>
        </div>
      </div>
    </section>
  );
}

/* 9. "A note to every fresher" */
export function AuthorNoteSection() {
  return (
    <section className="border-y border-[#0F1F1A]/8 bg-[#E8F5EE]/45 py-20 sm:py-24">
      <div className="container-shell max-w-4xl">
        <Reveal className="grid gap-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-4">
            <div className="question-card max-w-[260px] bg-white p-7">
              <p className="type-label text-[#10905A]">For your first step</p>
              <p className="mt-3 font-display text-2xl font-bold leading-tight text-[#0B3D2E]">
                {SITE_CONFIG.customerNote.signOff}
              </p>
              <p className="mt-2 text-xs text-[#5B6B64]">
                {SITE_CONFIG.customerNote.originLabel}
              </p>
            </div>
          </div>

          <div className="md:col-span-8">
            <p className="type-label text-[#10905A]">A note to every fresher</p>
            <p className="mt-4 text-base leading-[1.72] text-[#0F1F1A] sm:text-lg">
              {SITE_CONFIG.customerNote.homeNote}
            </p>
            <div className="mt-6">
              <Link
                to="/about"
                className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E]"
              >
                <span>Read our story &amp; vision</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* 11. FAQ teaser (5 most important questions + See all FAQs) */
const TOP_FAQ_IDS = ['b-1', 'p-1', 'd-1', 'r-1', 'u-2'];

export function FaqTeaserSection() {
  const topFaqs = TOP_FAQ_IDS.map((id) => ALL_FAQS.find((f) => f.id === id)).filter(
    (f): f is (typeof ALL_FAQS)[number] => Boolean(f)
  );
  const [openId, setOpenId] = useState<string | null>(topFaqs[0]?.id || null);

  return (
    <section className="border-y border-[#0F1F1A]/10 bg-[#F7FAF8] py-20 sm:py-24">
      <div className="container-shell max-w-4xl">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="type-label text-[#10905A]">Quick answers</p>
              <h2 className="type-h2 mt-2 text-[#0F1F1A]">
                Questions students ask before buying.
              </h2>
            </div>
            <Link
              to="/faq"
              className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E] shrink-0"
            >
              <span>See all {ALL_FAQS.length} FAQs</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 divide-y divide-[#0F1F1A]/12 border-y border-[#0F1F1A]/12">
            {topFaqs.map((faq) => {
              const open = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className="font-display text-lg font-semibold text-[#0F1F1A]">
                      {faq.question}
                    </span>
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#0F1F1A]/12 text-[#0B3D2E] transition-transform duration-200 ${
                        open ? 'rotate-45 bg-[#E8F5EE]' : ''
                      }`}
                      aria-hidden="true"
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>
                  <div className="accordion-grid" data-open={open}>
                    <div className="accordion-inner">
                      <p className="pb-5 max-w-[66ch] text-sm leading-relaxed text-[#5B6B64]">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* 9B. "Why we exist" (Vision section placed between Author Note and Free Sample teaser) */
export function WhyWeExistSection() {
  return (
    <section className="border-b border-[#0F1F1A]/8 bg-white py-20 sm:py-24">
      <div className="container-shell">
        <Reveal className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left: Eyebrow + large display headline */}
          <div className="lg:col-span-6">
            <p className="type-label text-[#10905A]">{SITE_CONFIG.vision.eyebrow}</p>
            <h2
              className="mt-3 font-display font-bold tracking-tight text-[#0F1F1A] leading-[1.06]"
              style={{ fontSize: 'clamp(2.1rem, 4.4vw, 3.25rem)' }}
            >
              {SITE_CONFIG.vision.headline}
            </h2>
            <div className="mt-7">
              <Link
                to="/about#vision"
                className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E]"
              >
                <span>Read our vision</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right: Short body text + three crisp values */}
          <div className="lg:col-span-6 lg:pl-8">
            <p className="max-w-[54ch] text-base leading-[1.7] text-[#5B6B64] sm:text-lg">
              {SITE_CONFIG.vision.body}
            </p>

            <dl className="mt-8 divide-y divide-[#0F1F1A]/10 border-y border-[#0F1F1A]/10">
              {SITE_CONFIG.vision.values.map((val, idx) => (
                <div
                  key={val.title}
                  className="grid gap-1 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                >
                  <dt className="flex items-baseline gap-3 sm:col-span-4">
                    <span className="font-display text-xs font-semibold tabular-nums text-[#10905A]">
                      0{idx + 1}
                    </span>
                    <span className="font-display text-lg font-bold text-[#0F1F1A]">
                      {val.title}
                    </span>
                  </dt>
                  <dd className="text-sm leading-relaxed text-[#5B6B64] pl-7 sm:pl-0 sm:col-span-8">
                    {val.text}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* 12A+. Warm "Need something we don't have yet?" band before final CTA */
export function NeedSomethingElseBand() {
  return (
    <section className="border-t border-[#0F1F1A]/10 bg-[#E8F5EE]/55 py-16 sm:py-20">
      <div className="container-shell">
        <Reveal className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="type-label text-[#10905A]">We read every message</p>
            <h2 className="type-h2 mt-2 text-[#0F1F1A]">
              Need something we don't have yet?
            </h2>
            <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-[#5B6B64]">
              Tell us. A custom bundle for your field, a guide for your college group, or something you'd love to see on this site. We read every message ourselves.
            </p>
          </div>
          <div className="shrink-0">
            <Link to="/request" className="btn-secondary !bg-white">
              <span>Tell us what you need</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

