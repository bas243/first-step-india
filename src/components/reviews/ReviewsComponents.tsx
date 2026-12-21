import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Plus, Quote, Star, X } from 'lucide-react';
import {
  getDisplayedReviews,
  getRatingSummary,
  getReviewBadgeLabel,
  getReviewDisplayMode,
  type ReviewEntry,
} from '../../data/reviews';
import { isValidEmail } from '../../utils/validation';
import { Reveal, SuccessTick } from '../ui/Primitives';

/* Minimal star display (never shown when rating omitted) */
function StarsRow({ rating }: { rating: number }) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-3.5 w-3.5 ${
            n <= rating ? 'fill-[#10905A] text-[#10905A]' : 'text-[#0F1F1A]/18'
          }`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

/* Dashed invitation card for State A (zero reviews) and State B (1-2 reviews) */
function InviteCard({
  label,
  sublabel,
  compact = false,
  onClick,
}: {
  label: string;
  sublabel?: string;
  compact?: boolean;
  onClick?: () => void;
}) {
  const inner = (
    <div
      className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#10905A]/45 bg-[#E8F5EE]/45 text-center transition-colors hover:border-[#10905A] hover:bg-[#E8F5EE]/75 ${
        compact ? 'min-h-[200px] p-7' : 'invite-card-float min-h-[260px] p-9 sm:p-11'
      }`}
      style={{
        boxShadow: compact
          ? 'none'
          : '0 22px 54px -26px rgba(52, 211, 153, 0.45), 0 6px 18px -10px rgba(11, 61, 46, 0.14)',
      }}
    >
      {/* Subtle soft emerald radial glow behind quote icon */}
      {!compact && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-32 w-32 rounded-full bg-[#34D399]/25 blur-2xl"
        />
      )}

      <span className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#10905A]/30 bg-white text-[#10905A]">
        {compact ? (
          <Plus className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Quote className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        )}
      </span>

      <p
        className={`relative z-10 mt-4 font-display font-bold text-[#0B3D2E] ${
          compact ? 'text-xl' : 'text-2xl sm:text-3xl'
        }`}
      >
        {label}
      </p>
      {sublabel && (
        <p className="relative z-10 mt-2 max-w-[28ch] text-xs leading-relaxed text-[#5B6B64]">
          {sublabel}
        </p>
      )}
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="block w-full text-left rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#10905A]"
      >
        {inner}
      </button>
    );
  }
  return <Link to="/reviews#submit" className="block w-full rounded-2xl">{inner}</Link>;
}

/* Single review card with folded corner, honest badge, date, 4-line clamp + Read more, subtle tilt */
function ReviewCard({
  review,
  featured = false,
  tiltDir = 'left',
}: {
  review: ReviewEntry;
  featured?: boolean;
  tiltDir?: 'left' | 'right';
}) {
  const [expanded, setExpanded] = useState(false);
  const role = review.collegeOrRole || review.roleOrCollege;
  const isLong = review.quote.length > (featured ? 260 : 165);

  return (
    <article
      data-tilt={tiltDir}
      className={`question-card review-card-tilt relative flex h-full flex-col justify-between overflow-hidden bg-white ${
        featured ? 'p-8 sm:p-10' : 'p-6 sm:p-7'
      }`}
    >
      <div className="relative z-10">
        <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
          <span className="text-[11px] font-semibold tracking-wide text-[#0B3D2E] leading-snug">
            {getReviewBadgeLabel(review.type)}
          </span>
          {typeof review.rating === 'number' && <StarsRow rating={review.rating} />}
        </div>

        <blockquote
          className={`mt-4 break-words text-[#0F1F1A] ${
            featured
              ? 'font-display text-[28px] sm:text-[32px] lg:text-[34px] font-semibold leading-[1.22]'
              : 'text-sm sm:text-[0.95rem] leading-relaxed'
          } ${!expanded && isLong ? 'line-clamp-4' : ''}`}
        >
          “{review.quote}”
        </blockquote>

        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-2 text-xs font-semibold text-[#10905A] underline underline-offset-2 hover:text-[#0B3D2E]"
          >
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#0F1F1A]/8 pt-4">
        <div className="flex items-center gap-3 min-w-0">
          {review.photo && review.photoPermission && (
            <img
              src={review.photo}
              alt={review.name}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          )}
          <div className="text-xs leading-snug min-w-0">
            <p className="font-semibold text-[#0F1F1A] truncate">{review.name}</p>
            {(role || review.city) && (
              <p className="text-[#5B6B64] truncate">
                {[role, review.city].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
        </div>
        <span className="shrink-0 text-[11px] text-[#5B6B64] tabular-nums">
          {review.date}
        </span>
      </div>
    </article>
  );
}

/* Main reusable Reviews Section — LAUNCH MODE (always visible on Home with id="reviews") */
export function ReviewsSection({
  onOpenForm,
  isHome = false,
  showFilters = false,
}: {
  onOpenForm?: () => void;
  isHome?: boolean;
  showFilters?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const [filter, setFilter] = useState<'all' | 'verified_buyer' | 'early_reader'>('all');
  const [serverReviews, setServerReviews] = useState<ReviewEntry[]>([]);

  useEffect(() => {
    let active = true;
    fetch('/api/reviews')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.reviews)) {
          setServerReviews(data.reviews as ReviewEntry[]);
        }
      })
      .catch(() => {
        // Silent fallback to static REAL_REVIEWS registry
      });
    return () => {
      active = false;
    };
  }, []);

  // Merge strictly approved + consented real entries from static registry & server DB
  const staticApproved = getDisplayedReviews();
  const seenIds = new Set(staticApproved.map((r) => r.id));
  const realApproved = [
    ...staticApproved,
    ...getDisplayedReviews(serverReviews).filter((r) => !seenIds.has(r.id)),
  ];

  const rawDisplayed = realApproved;

  const displayed =
    showFilters && filter !== 'all'
      ? rawDisplayed.filter((r) => r.type === filter)
      : rawDisplayed;

  const mode = getReviewDisplayMode(displayed.length);
  const ratingSummary = getRatingSummary(rawDisplayed);
  const showJsonLd = Boolean(ratingSummary);

  // Inject AggregateRating JSON-LD when >= 5 rated displayed reviews exist
  useEffect(() => {
    const id = 'aggregate-rating-json-ld';
    const existing = document.getElementById(id);
    if (!showJsonLd || !ratingSummary) {
      if (existing) existing.remove();
      return;
    }

    let script = existing as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'Interview Mastery Book',
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: String(ratingSummary.average),
        reviewCount: String(ratingSummary.count),
        bestRating: '5',
        worstRating: '1',
      },
    });

    return () => {
      const node = document.getElementById(id);
      if (node) node.remove();
    };
  }, [showJsonLd, ratingSummary]);

  const featuredReview = displayed.find((r) => r.featured) || displayed[0];
  const otherReviews = displayed.filter((r) => r.id !== featuredReview?.id);

  return (
    <section
      id={isHome ? 'reviews' : undefined}
      className={isHome ? 'scroll-mt-20 bg-white py-20 sm:py-24' : ''}
    >
      <div className={isHome ? 'container-shell' : ''}>
        <Reveal>
          {/* STATE A: Zero reviews — Launch Mode two-column invitation */}
          {mode === 'empty' && !showFilters && (
            <div className="space-y-8">

              <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-6">
                  <p className="type-label text-[#10905A]">What readers say</p>
                  <h2 className="type-h2 mt-3 text-[#0F1F1A]">
                    Be one of our first readers.
                  </h2>
                  <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-[#5B6B64]">
                    We&apos;re just getting started, and we&apos;d rather show you real words than made-up ones. Read the free sample, or get the book, and tell us honestly what you think.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    {onOpenForm ? (
                      <button type="button" onClick={onOpenForm} className="btn-primary">
                        Share your feedback
                      </button>
                    ) : (
                      <Link to="/reviews#submit" className="btn-primary">
                        Share your feedback
                      </Link>
                    )}
                    <Link to="/free-sample" className="btn-secondary">
                      Try 5 free questions
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5 lg:col-start-8">
                  <InviteCard
                    label="Your words could be here."
                    sublabel="Tap to share an honest note after reading."
                    onClick={onOpenForm}
                  />
                </div>
              </div>

              <p className="border-t border-[#0F1F1A]/8 pt-5 text-xs text-[#5B6B64]">
                Every review on this site comes from a real reader and is shown with their permission.
              </p>
            </div>
          )}

          {/* Header bar for States B, C, D and /reviews page */}
          {(mode !== 'empty' || showFilters) && (
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="type-label text-[#10905A]">What readers say</p>
                <h2 className="type-h2 mt-2 text-[#0F1F1A]">
                  {mode === 'empty'
                    ? 'Be one of our first readers.'
                    : 'Words from real readers.'}
                </h2>
                {ratingSummary && (mode === 'featured' || mode === 'marquee' || showFilters) && (
                  <div className="mt-2.5 flex items-center gap-2.5 text-sm text-[#5B6B64]">
                    <StarsRow rating={Math.round(ratingSummary.average)} />
                    <span className="font-semibold text-[#0F1F1A] tabular-nums">
                      {ratingSummary.average.toFixed(1)}
                    </span>
                    <span>· Based on {ratingSummary.count} reviews</span>
                  </div>
                )}
              </div>

              {mode === 'marquee' && isHome && (
                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    to="/reviews"
                    className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E]"
                  >
                    <span>Read all reviews</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Filter bar on /reviews: All / Verified buyers / Early readers */}
          {showFilters && rawDisplayed.length > 0 && (
            <div
              role="tablist"
              aria-label="Filter reviews"
              className="mt-7 inline-flex flex-wrap rounded-full border border-[#0F1F1A]/12 bg-[#F7FAF8] p-1"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'verified_buyer', label: 'Verified buyers' },
                  { id: 'early_reader', label: 'Early readers' },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active ? 'text-white' : 'text-[#5B6B64] hover:text-[#0F1F1A]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="reviewsFilterChip"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                        }
                        className="absolute inset-0 rounded-full bg-[#0B3D2E]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* /reviews empty state */}
          {showFilters && displayed.length === 0 && (
            <div className="mt-8 grid items-center gap-8 rounded-2xl border border-[#0F1F1A]/10 bg-[#F7FAF8] p-8 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <h3 className="font-display text-xl font-bold text-[#0F1F1A]">
                  {rawDisplayed.length === 0
                    ? 'No published reviews yet — we only share real ones.'
                    : 'No reviews match this filter yet.'}
                </h3>
                <p className="mt-2 text-sm text-[#5B6B64]">
                  {rawDisplayed.length === 0
                    ? "We're just getting started, and every review here comes from a real reader with their permission."
                    : 'Try switching back to All to read everything we have published.'}
                </p>
                {rawDisplayed.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className="btn-secondary mt-5"
                  >
                    Show all reviews
                  </button>
                )}
              </div>
              <div className="sm:col-span-5">
                <InviteCard
                  compact
                  label="Your words could be here."
                  sublabel="Share your honest experience below."
                />
              </div>
            </div>
          )}

          {/* /reviews grid view shows all filtered approved reviews */}
          {showFilters && displayed.length > 0 && (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayed.map((rev, i) => (
                <ReviewCard key={rev.id} review={rev} tiltDir={i % 2 === 0 ? 'left' : 'right'} />
              ))}
            </div>
          )}

          {/* STATE B (Home): 1 or 2 real reviews + one dashed "Add yours" invite card (NO stars/avg summary) */}
          {!showFilters && mode === 'few' && (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayed.map((rev, i) => (
                <ReviewCard key={rev.id} review={rev} tiltDir={i % 2 === 0 ? 'left' : 'right'} />
              ))}
              <InviteCard
                compact
                label="Add yours"
                sublabel="Used the book? Tell us honestly what helped and what could be better."
                onClick={onOpenForm}
              />
            </div>
          )}

          {/* STATE C (Home): 3 to 5 real reviews — featured left (28-36px display), stacked right */}
          {!showFilters && mode === 'featured' && featuredReview && (
            <div className="mt-10 space-y-6">
              <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-6">
                  <ReviewCard review={featuredReview} featured tiltDir="left" />
                </div>
                <div className="space-y-4 lg:col-span-6">
                  {otherReviews.map((rev, i) => (
                    <ReviewCard
                      key={rev.id}
                      review={rev}
                      tiltDir={i % 2 === 0 ? 'right' : 'left'}
                    />
                  ))}
                </div>
              </div>
              <div>
                {onOpenForm ? (
                  <button
                    type="button"
                    onClick={onOpenForm}
                    className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E]"
                  >
                    <span>Share your experience</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <Link
                    to="/reviews#submit"
                    className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E]"
                  >
                    <span>Share your experience</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* STATE D (Home): 6+ real reviews — 2 slow marquee rows (pause on hover/focus, static for reduced motion) */}
          {!showFilters && mode === 'marquee' && (
            <div className="mt-10 space-y-5">
              {prefersReduced ? (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {displayed.map((rev, i) => (
                    <ReviewCard
                      key={rev.id}
                      review={rev}
                      tiltDir={i % 2 === 0 ? 'left' : 'right'}
                    />
                  ))}
                </div>
              ) : (
                <>
                  {[0, 1].map((rowIdx) => {
                    const rowItems = rowIdx === 0 ? displayed : [...displayed].reverse();
                    return (
                      <div key={rowIdx} className="reviews-marquee-wrap overflow-hidden py-1">
                        <div
                          className={`reviews-marquee-track flex gap-5 w-max ${
                            rowIdx === 1 ? 'reviews-marquee-reverse' : ''
                          }`}
                        >
                          {[...rowItems, ...rowItems].map((rev, idx) => (
                            <div
                              key={`${rowIdx}-${rev.id}-${idx}`}
                              className="w-[320px] sm:w-[360px] shrink-0"
                            >
                              <ReviewCard
                                review={rev}
                                tiltDir={idx % 2 === 0 ? 'left' : 'right'}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          )}

          {mode !== 'empty' && !showFilters && (
            <p className="mt-8 border-t border-[#0F1F1A]/8 pt-5 text-xs text-[#5B6B64]">
              Every review on this site comes from a real reader and is shown with their permission.
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* Review Submission Form — posts to server DB with status: 'pending' */
export function ReviewForm({
  orderRef,
  onSubmitted,
}: {
  orderRef?: string;
  onSubmitted?: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [roleOrCollege, setRoleOrCollege] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [whatHelped, setWhatHelped] = useState('');
  const [whatCouldBeBetter, setWhatCouldBeBetter] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please add your first name so we know who wrote this.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('We need a valid email so we can check with you before publishing. It is never shown.');
      return;
    }
    if (whatHelped.trim().length < 10) {
      setError('Please share at least a short sentence about what helped you most.');
      return;
    }
    if (!consent) {
      setError('Please tick the box so we have your permission to show your first name and words.');
      return;
    }
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          city: city.trim(),
          roleOrCollege: roleOrCollege.trim(),
          rating: rating > 0 ? rating : undefined,
          whatHelped: whatHelped.trim(),
          whatCouldBeBetter: whatCouldBeBetter.trim(),
          consent,
          orderRef,
          website,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "That didn't save, but your words are still here. Please try again.");
        return;
      }
      setDone(true);
      onSubmitted?.();
    } catch {
      setError("That didn't save, but your words are still here. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="py-6 text-center space-y-4" role="status" aria-live="polite">
        <div className="flex justify-center">
          <SuccessTick />
        </div>
        <h3 className="font-display text-2xl font-bold text-[#0F1F1A]">
          Thank you. Your words really matter to us.
        </h3>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-[#5B6B64]">
          We&apos;ll check with you before anything goes live.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Honeypot field hidden from real visitors */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="rev-website">Leave blank</label>
        <input
          id="rev-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {orderRef && (
        <div className="rounded-xl bg-[#E8F5EE] px-4 py-2.5 text-xs font-medium text-[#0B3D2E]">
          Order linked ({orderRef}) — we&apos;ll label your note as <strong>Verified buyer</strong> once approved.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="float-field">
          <input
            id="rev-name"
            type="text"
            placeholder=" "
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <label htmlFor="rev-name">First name</label>
        </div>
        <div className="float-field">
          <input
            id="rev-email"
            type="email"
            placeholder=" "
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label htmlFor="rev-email">Email (never shown)</label>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="float-field">
          <input
            id="rev-city"
            type="text"
            placeholder=" "
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <label htmlFor="rev-city">City</label>
        </div>
        <div className="float-field">
          <input
            id="rev-role"
            type="text"
            placeholder=" "
            value={roleOrCollege}
            onChange={(e) => setRoleOrCollege(e.target.value)}
          />
          <label htmlFor="rev-role">College or role</label>
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#5B6B64]">
          Rating (optional)
        </span>
        <div className="mt-2 flex items-center gap-1.5" role="group" aria-label="Select a star rating from 1 to 5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`Rate ${n} out of 5`}
              aria-pressed={rating === n}
              onClick={() => setRating(rating === n ? 0 : n)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#0F1F1A]/12 hover:border-[#10905A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10905A]"
            >
              <Star
                className={`h-4 w-4 ${
                  n <= rating ? 'fill-[#10905A] text-[#10905A]' : 'text-[#5B6B64]/50'
                }`}
                aria-hidden="true"
              />
            </button>
          ))}
          {rating > 0 && (
            <span className="ml-2 text-xs text-[#5B6B64] tabular-nums">{rating}/5</span>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="rev-helped"
          className="block text-xs font-semibold uppercase tracking-wider text-[#5B6B64]"
        >
          What helped you most?
        </label>
        <textarea
          id="rev-helped"
          rows={3}
          value={whatHelped}
          onChange={(e) => setWhatHelped(e.target.value)}
          placeholder="Tell us which questions, tips, or checklists actually helped."
          className="mt-1.5 w-full rounded-xl border border-[#0F1F1A]/15 bg-[#F7FAF8] p-3.5 text-sm text-[#0F1F1A] placeholder:text-[#5B6B64]/70 focus:border-[#10905A] focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="rev-better"
          className="block text-xs font-semibold uppercase tracking-wider text-[#5B6B64]"
        >
          What could be better?
        </label>
        <textarea
          id="rev-better"
          rows={2}
          value={whatCouldBeBetter}
          onChange={(e) => setWhatCouldBeBetter(e.target.value)}
          placeholder="Honest suggestions help us make the next version better."
          className="mt-1.5 w-full rounded-xl border border-[#0F1F1A]/15 bg-[#F7FAF8] p-3.5 text-sm text-[#0F1F1A] placeholder:text-[#5B6B64]/70 focus:border-[#10905A] focus:bg-white focus:outline-none"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#0F1F1A] cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#0B3D2E]"
          required
        />
        <span>You may show my first name and my words on the website</span>
      </label>

      {error && (
        <p role="alert" aria-live="polite" className="text-xs font-medium text-[#9A3412]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-primary w-full justify-center disabled:opacity-65"
      >
        {submitting ? 'Sending your words...' : 'Share your feedback'}
      </button>
    </form>
  );
}

/* Accessible Modal wrapper with strict focus trap & Escape close */
export function ReviewFormModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    triggerRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    // Focus first focusable control inside the modal
    const focusTimer = window.setTimeout(() => {
      const firstInput = dialogRef.current?.querySelector<HTMLElement>(
        'input:not([tabindex="-1"]), button, textarea, select, a[href]'
      );
      firstInput?.focus();
    }, 40);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not(:disabled), [href], input:not(:disabled):not([tabindex="-1"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
      triggerRef.current?.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#07291F]/65 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="question-card max-h-[90vh] w-full max-w-lg overflow-y-auto bg-white p-6 sm:p-8"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="type-label text-[#10905A]">Share your feedback</p>
                <h2
                  id="review-modal-title"
                  className="mt-1 font-display text-2xl font-bold text-[#0F1F1A]"
                >
                  Used the book? We&apos;d love to hear from you.
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5B6B64]">
                  Tell us what worked and what didn&apos;t. Your honest words help the next fresher decide, and they help us make it better.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close review form"
                onClick={onClose}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#0F1F1A]/12 text-[#0F1F1A] hover:border-[#10905A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ReviewForm />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
