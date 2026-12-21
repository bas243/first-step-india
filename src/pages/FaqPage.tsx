import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Search } from 'lucide-react';
import { ALL_FAQS, FAQ_CATEGORIES, filterFaqs, type FaqCategory } from '../data/faqs';
import { Breadcrumbs } from '../components/layout/Layout';

export function FaqPage() {
  const [selectedCat, setSelectedCat] = useState<FaqCategory | 'All'>('All');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(ALL_FAQS[0]?.id || null);

  const visibleFaqs = useMemo(
    () => filterFaqs(ALL_FAQS, selectedCat, query),
    [selectedCat, query]
  );

  // Scoped FAQPage JSON-LD structured data
  useEffect(() => {
    const scriptId = 'faq-json-ld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: ALL_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, []);

  return (
    <div className="bg-white pt-28 pb-24 sm:pt-32">
      <div className="container-shell">
        <Breadcrumbs items={[{ label: 'FAQ' }]} />

        <div className="max-w-2xl">
          <p className="type-label text-[#10905A]">Help &amp; FAQ</p>
          <h1 className="type-h1 mt-3 text-[#0F1F1A]">
            Straight answers, no fine print.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#5B6B64]">
            Search across {ALL_FAQS.length} common questions on buying, UPI payments, instant PDF delivery, refunds, and using the guide.
          </p>
        </div>

        {/* Live Search */}
        <div className="relative mt-8 max-w-xl">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B64]"
            aria-hidden="true"
          />
          <label htmlFor="faq-search" className="sr-only">
            Search frequently asked questions
          </label>
          <input
            id="faq-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search UPI, email, refund, backlog..."
            className="h-12 w-full rounded-full border border-[#0F1F1A]/15 bg-[#F7FAF8] pl-11 pr-5 text-sm text-[#0F1F1A] placeholder:text-[#5B6B64]/75 focus:border-[#10905A] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Left Sticky Category Rail */}
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-24 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              {(['All', ...FAQ_CATEGORIES] as const).map((cat) => {
                const active = selectedCat === cat;
                const count =
                  cat === 'All'
                    ? ALL_FAQS.length
                    : ALL_FAQS.filter((f) => f.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCat(cat)}
                    className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#0B3D2E] text-white'
                        : 'text-[#5B6B64] hover:bg-[#E8F5EE] hover:text-[#0F1F1A]'
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`ml-3 text-xs tabular-nums ${
                        active ? 'text-emerald-300' : 'text-[#5B6B64]/75'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Accordions */}
          <div className="lg:col-span-9">
            {visibleFaqs.length > 0 ? (
              <div className="divide-y divide-[#0F1F1A]/12 border-y border-[#0F1F1A]/12">
                {visibleFaqs.map((faq) => {
                  const open = openId === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenId(open ? null : faq.id)}
                        className="flex w-full items-start justify-between gap-4 py-5 text-left"
                      >
                        <div>
                          <span className="type-label text-[#10905A]">{faq.category}</span>
                          <span className="mt-1 block font-display text-lg font-semibold text-[#0F1F1A] sm:text-xl">
                            {faq.question}
                          </span>
                        </div>
                        <span
                          className={`mt-2 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#0F1F1A]/12 text-[#0B3D2E] transition-transform duration-200 ${
                            open ? 'rotate-45 bg-[#E8F5EE]' : ''
                          }`}
                          aria-hidden="true"
                        >
                          <Plus className="h-4 w-4" />
                        </span>
                      </button>
                      <div className="accordion-grid" data-open={open}>
                        <div className="accordion-inner">
                          <p className="pb-6 max-w-[68ch] text-sm leading-relaxed text-[#5B6B64] sm:text-[0.95rem]">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="question-card bg-[#F7FAF8] p-8 text-center">
                <p className="font-display text-xl font-bold text-[#0F1F1A]">
                  No matching answers for “{query}”.
                </p>
                <p className="mt-2 text-sm text-[#5B6B64]">
                  Clear the search or ask us directly on Contact.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedCat('All');
                  }}
                  className="btn-secondary mt-5"
                >
                  Reset filters
                </button>
              </div>
            )}

            {/* Still stuck card */}
            <div className="question-card mt-12 flex flex-col justify-between gap-5 bg-[#E8F5EE]/65 p-7 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F1F1A]">
                  Still stuck or looking for something specific?
                </h2>
                <p className="mt-1 text-sm text-[#5B6B64]">
                  Write to us directly, or tell us about a custom bundle, guide idea, or website suggestion.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link to="/request" className="btn-secondary !bg-white">
                  Tell us what you need
                </Link>
                <Link to="/contact" className="btn-primary">
                  <span>Contact support</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
