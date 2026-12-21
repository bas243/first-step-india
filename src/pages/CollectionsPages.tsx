import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { COLLECTIONS, getCollectionBySlug } from '../data/collections';
import { getProductsByCollection, PRODUCTS, type ProductRecord } from '../data/products';
import { formatInr, validateEmailOrWhatsApp } from '../utils/validation';
import { trackEvent } from '../utils/analytics';
import { Breadcrumbs } from '../components/layout/Layout';
import { Reveal } from '../components/ui/Primitives';

/* Inline waitlist notify form for coming-soon items */
function NotifyInline({ itemId }: { itemId: string }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateEmailOrWhatsApp(value);
    if (!res.valid) {
      setError(res.error);
      return;
    }
    setError('');
    setDone(true);
    trackEvent('notify_me', { item_id: itemId, channel: res.kind });
  };

  if (done) {
    return (
      <p className="inline-flex items-center gap-2 text-sm font-medium text-[#10905A]">
        <Check className="h-4 w-4" aria-hidden="true" />
        <span>We’ll let you know when this is ready.</span>
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-sm">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`notify-${itemId}`} className="sr-only">
          Email or WhatsApp number
        </label>
        <input
          id={`notify-${itemId}`}
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError('');
          }}
          placeholder="Email or WhatsApp number"
          className="h-11 flex-1 rounded-full border border-[#0F1F1A]/15 bg-white px-4 text-sm text-[#0F1F1A] placeholder:text-[#5B6B64]/75 focus:border-[#10905A] focus:outline-none"
        />
        <button
          type="submit"
          className="h-11 rounded-full bg-[#0B3D2E] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#10533f] shrink-0"
        >
          Notify me
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs text-red-700">{error}</p>}
    </form>
  );
}

/* Folded-corner question-card product item */
function ProductCard({ product }: { product: ProductRecord }) {
  const isAvailable = product.status === 'available';

  return (
    <article className="question-card flex h-full flex-col justify-between bg-white p-7 transition-transform duration-300 hover:-translate-y-1">
      <div>
        <div className="flex items-center justify-between gap-3">
          <span
            className={`type-label ${
              isAvailable ? 'text-[#10905A]' : 'text-[#5B6B64]'
            }`}
          >
            {product.tag}
          </span>
          <span className="text-xs text-[#5B6B64] tabular-nums">
            {product.pagesLabel}
          </span>
        </div>

        <h3 className="mt-4 font-display text-2xl font-bold text-[#0F1F1A]">
          {product.title}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[#5B6B64]">
          {product.shortBenefit}
        </p>

        <ul className="mt-5 space-y-2 border-t border-[#0F1F1A]/8 pt-4 text-xs text-[#0F1F1A]/85">
          {product.highlights.slice(0, 3).map((item) => (
            <li key={item} className="flex items-start gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10905A]" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-7 pt-5 border-t border-[#0F1F1A]/8">
        {isAvailable && product.priceInr !== null ? (
          <div className="flex items-center justify-between gap-4">
            <span className="font-display text-2xl font-bold tabular-nums text-[#0F1F1A]">
              {formatInr(product.priceInr)}
            </span>
            <Link
              to={`/products/${product.slug}`}
              className="btn-primary !h-10 !px-5 !text-sm"
            >
              View guide
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#5B6B64]">
              In progress — leave your contact for launch day:
            </p>
            <NotifyInline itemId={product.id} />
            <Link
              to={`/request?type=new_guide&product=${encodeURIComponent(product.slug)}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B3D2E] underline underline-offset-2 hover:text-[#10905A]"
            >
              <span>Want this sooner? Tell us.</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}

/* /collections index page */
export function CollectionsIndexPage() {
  return (
    <div className="bg-white pt-28 pb-24 sm:pt-32">
      <div className="container-shell">
        <Breadcrumbs items={[{ label: 'Collections' }]} />

        <div className="max-w-2xl">
          <p className="type-label text-[#10905A]">Collections</p>
          <h1 className="type-h1 mt-3 text-[#0F1F1A]">
            Calm, focused guides for every early-career step.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#5B6B64]">
            Start with our Interview Prep handbook and ATS Resume Template Pack today. Career roadmaps and combined bundles are on the way.
          </p>
        </div>

        <div className="mt-14 divide-y divide-[#0F1F1A]/12 border-y border-[#0F1F1A]/12">
          {COLLECTIONS.map((col) => (
            <Reveal key={col.slug}>
              <div className="grid gap-6 py-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-1">
                  <span className="font-display text-2xl font-bold tabular-nums text-[#10905A]">
                    {col.number}
                  </span>
                </div>
                <div className="lg:col-span-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-3xl font-bold text-[#0F1F1A]">
                      {col.name}
                    </h2>
                    <span className="text-xs font-medium text-[#5B6B64]">
                      · {col.productCountLabel}
                    </span>
                  </div>
                  <p className="mt-2.5 max-w-[54ch] text-sm leading-relaxed text-[#5B6B64]">
                    {col.longDescription}
                  </p>
                </div>
                <div className="lg:col-span-5 lg:flex lg:justify-end">
                  {col.status === 'available' ? (
                    <Link to={`/collections/${col.slug}`} className="btn-secondary">
                      <span>Explore collection</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  ) : (
                    <NotifyInline itemId={`collection-${col.slug}`} />
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 flex items-center justify-between text-sm">
          <Link
            to="/collections/all"
            className="link-draw inline-flex items-center gap-1.5 font-semibold text-[#0B3D2E]"
          >
            <span>See every product in one list</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/pricing" className="text-[#5B6B64] hover:text-[#0F1F1A]">
            View INR pricing
          </Link>
        </div>
      </div>
    </div>
  );
}

/* /collections/:slug and /collections/all */
export function CollectionPage({ forcedSlug }: { forcedSlug?: string }) {
  const params = useParams();
  const slug = forcedSlug || params.slug || 'all';
  const [filter, setFilter] = useState<'all' | 'available' | 'coming_soon'>('all');

  const isAll = slug === 'all';
  const collection = isAll ? undefined : getCollectionBySlug(slug);
  const rawProducts = isAll ? PRODUCTS : getProductsByCollection(slug);
  const filteredProducts = rawProducts.filter((p) => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  const heading = isAll ? 'All guides' : collection?.name || 'Collection';
  const description = isAll
    ? 'Every available and upcoming PDF career guide for Indian freshers across non-tech roles.'
    : collection?.longDescription || 'Browse our digital career preparation guides.';

  return (
    <div className="bg-[#F7FAF8] pt-28 pb-24 sm:pt-32 min-h-[75vh]">
      <div className="container-shell">
        <Breadcrumbs
          items={
            isAll
              ? [{ label: 'Collections', to: '/collections' }, { label: 'All guides' }]
              : [
                  { label: 'Collections', to: '/collections' },
                  { label: collection?.name || 'Collection' },
                ]
          }
        />

        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="type-label text-[#10905A]">
              {isAll ? 'Library' : `Collection ${collection?.number || ''}`}
            </p>
            <h1 className="type-h1 mt-2 text-[#0F1F1A]">{heading}</h1>
            <p className="mt-3 text-base leading-relaxed text-[#5B6B64]">{description}</p>
          </div>

          {/* Animated filter chips (only when viewing multiple statuses) */}
          {rawProducts.length > 1 && (
            <div
              role="tablist"
              aria-label="Filter products by availability"
              className="inline-flex items-center rounded-full border border-[#0F1F1A]/12 bg-white p-1 shrink-0"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'available', label: 'Available' },
                  { id: 'coming_soon', label: 'Coming soon' },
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
                    className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      active ? 'text-white' : 'text-[#5B6B64] hover:text-[#0F1F1A]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="collectionFilterChip"
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 rounded-full bg-[#0B3D2E]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="question-card mt-12 bg-white p-10 text-center">
            <h2 className="font-display text-2xl font-bold text-[#0F1F1A]">
              Nothing in this filter yet.
            </h2>
            <p className="mt-2 text-sm text-[#5B6B64]">
              Our Interview Prep guide and ATS Resume Template Pack are available right now, and more guides are on the way.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="btn-secondary"
              >
                Show all guides
              </button>
              <Link to="/products/fresher-interview-question-bank" className="btn-primary">
                View Mastery Book
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
