import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronDown, FileText } from 'lucide-react';
import { POLICY_META_LIST } from '../data/seo';
import { parsePolicyMarkdown } from '../utils/markdown';
import { Breadcrumbs } from '../components/layout/Layout';

import termsMd from '../content/policies/terms.md?raw';
import privacyMd from '../content/policies/privacy.md?raw';
import refundMd from '../content/policies/refund-and-cancellation.md?raw';
import deliveryMd from '../content/policies/delivery.md?raw';
import grievanceMd from '../content/policies/grievance-redressal.md?raw';
import licenseMd from '../content/policies/license.md?raw';
import disclaimerMd from '../content/policies/disclaimer.md?raw';

const POLICY_RAW_MAP: Record<string, string> = {
  terms: termsMd,
  privacy: privacyMd,
  'refund-and-cancellation': refundMd,
  delivery: deliveryMd,
  'grievance-redressal': grievanceMd,
  license: licenseMd,
  disclaimer: disclaimerMd,
};

/* Highlights [BRACKETED PLACEHOLDERS] safely in JSX without raw HTML injection */
function renderWithPlaceholders(text: string): React.ReactNode {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith('[') && part.endsWith(']')) {
      return (
        <span key={idx} className="policy-placeholder">
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

/* /policies hub page */
export function PoliciesHubPage() {
  return (
    <div className="bg-white pt-28 pb-24 sm:pt-32">
      <div className="container-shell max-w-4xl">
        <Breadcrumbs items={[{ label: 'Policies' }]} />

        <p className="type-label text-[#10905A]">Policies &amp; legal</p>
        <h1 className="type-h1 mt-3 text-[#0F1F1A]">
          Clear rules, written in plain English.
        </h1>
        <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[#5B6B64]">
          Every policy sits on its own clean page so you can check delivery timings, refunds, privacy rights, and licence rules before buying.
        </p>

        <div className="mt-6 rounded-xl border border-[#10905A]/25 bg-[#E8F5EE]/55 px-5 py-3.5 text-xs leading-relaxed text-[#0B3D2E]">
          <strong>Draft notice:</strong> Policy text is a draft template with bracketed placeholders highlighted for the site owner. Have it reviewed by a qualified legal professional before launch.
        </div>

        <div className="mt-12 divide-y divide-[#0F1F1A]/12 border-y border-[#0F1F1A]/12">
          {POLICY_META_LIST.map((item, idx) => (
            <Link
              key={item.slug}
              to={`/policies/${item.slug}`}
              className="group flex flex-col gap-2 py-6 transition-colors hover:bg-[#E8F5EE]/55 sm:flex-row sm:items-center sm:justify-between sm:px-4"
            >
              <div className="flex items-start gap-4">
                <span className="font-display text-sm font-bold tabular-nums text-[#10905A] pt-1">
                  0{idx + 1}
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0F1F1A]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#5B6B64]">{item.shortDesc}</p>
                </div>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-[#0B3D2E] transition-transform group-hover:translate-x-1 ml-8 sm:ml-0"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

/* /policies/:slug detail page */
export function PolicyDetailPage({ forcedSlug }: { forcedSlug?: string }) {
  const params = useParams();
  const slug = forcedSlug || params.slug || '';
  const metaIndex = POLICY_META_LIST.findIndex((p) => p.slug === slug);
  const raw = POLICY_RAW_MAP[slug];

  const parsed = useMemo(() => (raw ? parsePolicyMarkdown(raw) : null), [raw]);
  const [activeId, setActiveId] = useState<string>('');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  // Scroll-spy for left desktop TOC
  useEffect(() => {
    if (!parsed || parsed.sections.length === 0) return;
    setActiveId(parsed.sections[0].id);

    const headings = parsed.sections
      .map((sec) => document.getElementById(sec.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: 0.01 }
    );

    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [parsed]);

  if (!parsed || metaIndex === -1) {
    return (
      <div className="bg-white pt-32 pb-24">
        <div className="container-shell max-w-2xl text-center">
          <h1 className="type-h1 text-[#0F1F1A]">Policy not found.</h1>
          <p className="mt-3 text-sm text-[#5B6B64]">
            Browse all our published policies below.
          </p>
          <Link to="/policies" className="btn-primary mt-7">
            View all policies
          </Link>
        </div>
      </div>
    );
  }

  const prevPolicy = metaIndex > 0 ? POLICY_META_LIST[metaIndex - 1] : null;
  const nextPolicy =
    metaIndex < POLICY_META_LIST.length - 1 ? POLICY_META_LIST[metaIndex + 1] : null;

  return (
    <div className="bg-white pt-28 pb-24 sm:pt-32">
      <div className="container-shell">
        <Breadcrumbs
          items={[
            { label: 'Policies', to: '/policies' },
            { label: parsed.title || POLICY_META_LIST[metaIndex].title },
          ]}
        />

        <div className="max-w-3xl">
          <p className="type-label text-[#10905A]">Policy document</p>
          <h1 className="type-h1 mt-3 text-[#0F1F1A]">
            {parsed.title || POLICY_META_LIST[metaIndex].title}
          </h1>
          <p className="mt-3 text-xs text-[#5B6B64]">
            Last updated: {renderWithPlaceholders(parsed.lastUpdated)}
          </p>
        </div>

        {/* Mobile collapsible TOC */}
        <div className="mt-8 lg:hidden">
          <button
            type="button"
            aria-expanded={mobileTocOpen}
            onClick={() => setMobileTocOpen((o) => !o)}
            className="flex w-full items-center justify-between rounded-xl border border-[#0F1F1A]/12 bg-[#F7FAF8] px-4 py-3 text-sm font-semibold text-[#0F1F1A]"
          >
            <span className="inline-flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#10905A]" aria-hidden="true" />
              Jump to section
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${mobileTocOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
          {mobileTocOpen && (
            <nav aria-label="Policy sections" className="mt-2 rounded-xl border border-[#0F1F1A]/12 bg-white p-3">
              <ul className="space-y-1 text-sm">
                {parsed.sections.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      onClick={() => setMobileTocOpen(false)}
                      className="block rounded-lg px-3 py-2 text-[#5B6B64] hover:bg-[#E8F5EE] hover:text-[#0B3D2E]"
                    >
                      {sec.heading}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          {/* Desktop Sticky Left TOC */}
          <aside className="hidden lg:block lg:col-span-3">
            <nav aria-label="Table of contents" className="sticky top-24">
              <p className="type-label text-[#5B6B64]">On this page</p>
              <ul className="mt-4 space-y-1.5 border-l border-[#0F1F1A]/12 pl-3 text-xs">
                {parsed.sections.map((sec) => {
                  const active = activeId === sec.id;
                  return (
                    <li key={sec.id}>
                      <a
                        href={`#${sec.id}`}
                        className={`block py-1 transition-colors ${
                          active
                            ? 'font-semibold text-[#0B3D2E]'
                            : 'text-[#5B6B64] hover:text-[#0F1F1A]'
                        }`}
                      >
                        {sec.heading}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Main Policy Reading Column */}
          <article className="lg:col-span-9 max-w-[68ch]">
            {/* In plain words summary box */}
            {parsed.plainWords.length > 0 && (
              <div className="question-card mb-10 bg-[#E8F5EE]/65 p-6 sm:p-7">
                <p className="type-label text-[#0B3D2E]">In plain words</p>
                <ul className="mt-3 space-y-2 text-sm text-[#0F1F1A]">
                  {parsed.plainWords.map((line) => (
                    <li key={line} className="leading-relaxed">
                      • {renderWithPlaceholders(line)}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Policy Sections */}
            <div className="space-y-10">
              {parsed.sections.map((sec) => (
                <section key={sec.id} id={sec.id} className="scroll-mt-24">
                  <h2 className="font-display text-2xl font-bold text-[#0F1F1A]">
                    {sec.heading}
                  </h2>
                  <div className="mt-4 space-y-4 text-[0.96rem] leading-relaxed text-[#0F1F1A]/85">
                    {sec.blocks.map((block, bIdx) => {
                      if (block.type === 'subheading') {
                        return (
                          <h3
                            key={bIdx}
                            className="pt-2 font-display text-lg font-bold text-[#0B3D2E]"
                          >
                            {renderWithPlaceholders(block.text || '')}
                          </h3>
                        );
                      }
                      if (block.type === 'callout') {
                        return (
                          <div
                            key={bIdx}
                            className="rounded-xl border-l-4 border-[#10905A] bg-[#F7FAF8] px-5 py-4 text-sm text-[#0F1F1A]"
                          >
                            {renderWithPlaceholders(block.text || '')}
                          </div>
                        );
                      }
                      if (block.type === 'list' && block.items) {
                        return (
                          <ul key={bIdx} className="space-y-2 pl-5 list-disc text-[#0F1F1A]/85">
                            {block.items.map((item, iIdx) => (
                              <li key={iIdx}>{renderWithPlaceholders(item)}</li>
                            ))}
                          </ul>
                        );
                      }
                      return <p key={bIdx}>{renderWithPlaceholders(block.text || '')}</p>;
                    })}
                  </div>
                </section>
              ))}
            </div>

            {/* Neighbouring policy navigation */}
            <div className="mt-16 flex flex-col gap-4 border-t border-[#0F1F1A]/12 pt-8 sm:flex-row sm:items-center sm:justify-between">
              {prevPolicy ? (
                <Link
                  to={`/policies/${prevPolicy.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#0B3D2E] hover:text-[#10905A]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{prevPolicy.title}</span>
                </Link>
              ) : (
                <span />
              )}

              {nextPolicy && (
                <Link
                  to={`/policies/${nextPolicy.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#0B3D2E] hover:text-[#10905A]"
                >
                  <span>{nextPolicy.title}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
