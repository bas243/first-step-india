import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Download,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { SITE_BRAND_LABEL, SITE_CONFIG } from '../config/site';
import { PRODUCTS, SAMPLE_QUESTIONS } from '../data/products';
import {
  formatInr,
  getWhatsAppHref,
  isValidEmail,
  validateEmailOrWhatsApp,
} from '../utils/validation';
import { triggerSamplePdfDownload } from '../utils/download';
import { trackEvent } from '../utils/analytics';
import { Breadcrumbs } from '../components/layout/Layout';
import { Reveal, SuccessTick } from '../components/ui/Primitives';
import { ReviewForm, ReviewsSection } from '../components/reviews/ReviewsComponents';

/* /pricing */
export function PricingPage() {
  return (
    <div className="bg-white pt-28 pb-24 sm:pt-32">
      <div className="container-shell max-w-4xl">
        <Breadcrumbs items={[{ label: 'Pricing' }]} />

        <p className="type-label text-[#10905A]">Pricing (INR)</p>
        <h1 className="type-h1 mt-3 text-[#0F1F1A]">
          Simple one-time prices. No subscriptions.
        </h1>
        <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-[#5B6B64]">
          Every guide is a one-time payment in Indian Rupees (INR). There are no renewals, hidden fees, or surprise add-ons at checkout.
        </p>

        <div className="mt-12 overflow-x-auto rounded-2xl border border-[#0F1F1A]/12">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead className="bg-[#F7FAF8] text-xs uppercase tracking-wider text-[#5B6B64]">
              <tr>
                <th className="px-6 py-4 font-semibold">Guide</th>
                <th className="px-6 py-4 font-semibold">Format</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Price (INR)</th>
                <th className="px-6 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0F1F1A]/10 bg-white">
              {PRODUCTS.map((item) => (
                <tr key={item.id} className="hover:bg-[#E8F5EE]/40 transition-colors">
                  <td className="px-6 py-5">
                    <p className="font-display text-base font-bold text-[#0F1F1A]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5B6B64]">{item.pagesLabel}</p>
                  </td>
                  <td className="px-6 py-5 text-xs text-[#5B6B64]">{item.formatLabel}</td>
                  <td className="px-6 py-5 text-xs font-medium">
                    {item.status === 'available' ? (
                      <span className="text-[#10905A]">Available now</span>
                    ) : (
                      <span className="text-[#5B6B64]">Coming soon</span>
                    )}
                  </td>
                  <td className="px-6 py-5 text-right font-display text-lg font-bold tabular-nums text-[#0F1F1A]">
                    {item.priceInr !== null ? formatInr(item.priceInr) : 'TBA'}
                  </td>
                  <td className="px-6 py-5 text-right">
                    {item.status === 'available' ? (
                      <Link
                        to={`/products/${item.slug}`}
                        className="btn-primary !h-9 !px-4 !text-xs"
                      >
                        Buy guide
                      </Link>
                    ) : (
                      <Link
                        to={`/collections/${item.collectionSlug}`}
                        className="text-xs font-semibold text-[#0B3D2E] underline underline-offset-2"
                      >
                        Notify me
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 space-y-2 rounded-xl bg-[#F7FAF8] p-6 text-xs leading-relaxed text-[#5B6B64]">
          <p className="font-semibold text-[#0F1F1A]">Taxes &amp; payment note</p>
          <p>
            Tax status: <span className="font-medium text-[#0F1F1A]">{SITE_CONFIG.taxesNote}</span>.
          </p>
          <p>
            Payments by UPI, cards, and net banking via {SITE_CONFIG.paymentGatewayName}. See our{' '}
            <Link to="/policies/refund-and-cancellation" className="underline underline-offset-2 text-[#0B3D2E]">
              Refund and Cancellation Policy
            </Link>{' '}
            and{' '}
            <Link to="/policies/delivery" className="underline underline-offset-2 text-[#0B3D2E]">
              Digital Delivery Policy
            </Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

/* /how-it-works */
export function HowItWorksPage() {
  const steps = [
    {
      num: '01',
      title: 'Choose your guide',
      timing: 'Takes 1 minute',
      desc: 'Browse the full table of contents preview or try the 5-question free sample first. Built for Indian freshers across any field or industry.',
      cardTitle: 'Check fit before paying',
      cardBody: 'Includes 265 interview questions with sample answers, 5 frameworks, 30 GD topics, mock scorecards, scam warnings, and a 14-day plan.',
    },
    {
      num: '02',
      title: 'Pay securely via UPI or card',
      timing: 'Takes 30 seconds',
      desc: `Tapping "Buy now" takes you straight to ${SITE_CONFIG.paymentGatewayName}’s hosted checkout page. Pay with Google Pay, PhonePe, Paytm, debit/credit card, or net banking.`,
      cardTitle: 'Zero card storage here',
      cardBody: 'We never see your UPI PIN, OTP, or bank password. No account signup required.',
    },
    {
      num: '03',
      title: 'Download your PDF right away',
      timing: `Instant + email within ${SITE_CONFIG.refundTimeline.emailDeliveryMinutes} mins`,
      desc: 'As soon as payment confirms, you get a direct download button on the confirmation screen plus a backup copy sent to your email address.',
      cardTitle: 'Readable on any screen',
      cardBody: 'Lightweight ~216 KB PDF (79+ pages) formatted for comfortable reading on mid-range Android phones, tablets, and laptops.',
    },
    {
      num: '04',
      title: 'Practise calmly over 14 days',
      timing: '30 minutes a day',
      desc: 'Do not cram the night before. Use our built-in 14-day schedule, Story Bank worksheet, and mock scorecards to personalise answers and practise speaking aloud.',
      cardTitle: 'Walk in steady',
      cardBody: 'Review the hiring glossary, job scam warnings, power phrases, and final checklist before interview day.',
    },
  ];

  return (
    <div className="bg-white pt-28 pb-24 sm:pt-32">
      <div className="container-shell max-w-4xl">
        <Breadcrumbs items={[{ label: 'How it works' }]} />

        <p className="type-label text-[#10905A]">How it works</p>
        <h1 className="type-h1 mt-3 text-[#0F1F1A]">
          Four calm steps from checkout to interview day.
        </h1>
        <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#5B6B64]">
          No logins, no shipping delays, no confusing dashboards. Here is exactly what happens when you order.
        </p>

        <div className="relative mt-16 space-y-12 pl-0 sm:pl-10">
          {/* Vertical story line on larger screens */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute left-3 top-3 bottom-3 w-[1.5px] bg-[#10905A]/25"
          />

          {steps.map((step) => (
            <Reveal key={step.num} className="relative grid gap-6 md:grid-cols-12 md:items-center">
              <span
                aria-hidden="true"
                className="hidden sm:flex absolute -left-10 top-6 h-6 w-6 items-center justify-center rounded-full border-2 border-[#10905A] bg-white text-[10px] font-bold text-[#0B3D2E]"
              >
                {step.num.slice(1)}
              </span>

              <div className="md:col-span-7">
                <div className="flex items-center gap-3">
                  <span className="font-display text-sm font-bold text-[#10905A] tabular-nums">
                    Step {step.num}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#5B6B64]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {step.timing}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#0F1F1A] sm:text-3xl">
                  {step.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#5B6B64] sm:text-base">
                  {step.desc}
                </p>
              </div>

              <div className="md:col-span-5">
                <div className="question-card bg-[#F7FAF8] p-6">
                  <p className="type-label text-[#10905A]">{step.cardTitle}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#0F1F1A]/85">
                    {step.cardBody}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* If something goes wrong */}
        <div className="question-card mt-16 bg-[#E8F5EE]/60 p-8">
          <h2 className="font-display text-xl font-bold text-[#0F1F1A]">
            What if something goes wrong during checkout or delivery?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5B6B64]">
            Check your Spam/Promotions folder first if the backup email is delayed. If a payment fails or money is deducted without redirecting back, reach out with your payment reference ID and we will verify and help directly.
          </p>
          <div className="mt-5 flex flex-wrap gap-5 text-sm font-semibold">
            <Link to="/contact" className="text-[#0B3D2E] underline underline-offset-4">
              Contact support
            </Link>
            <Link to="/policies/delivery" className="text-[#0B3D2E] underline underline-offset-4">
              Delivery policy
            </Link>
            <Link to="/policies/refund-and-cancellation" className="text-[#0B3D2E] underline underline-offset-4">
              Refund policy
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Link to="/products/fresher-interview-question-bank" className="btn-primary">
            Get the Mastery Book · {formatInr(SITE_CONFIG.flagshipPriceInr)}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/free-sample" className="btn-secondary">
            Try 5 free questions
          </Link>
        </div>
      </div>
    </div>
  );
}

/* /free-sample */
export function FreeSamplePage() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateEmailOrWhatsApp(contact);
    if (!res.valid) {
      setError(res.error);
      return;
    }
    setError('');
    setSubmitted(true);
    trackEvent('free_sample_signup', { channel: res.kind });
    if (SITE_CONFIG.freeSamplePdfUrl) {
      window.open(SITE_CONFIG.freeSamplePdfUrl, '_blank', 'noopener,noreferrer');
    } else {
      triggerSamplePdfDownload();
    }
  };

  return (
    <div className="bg-[#F7FAF8] pt-28 pb-24 sm:pt-32 min-h-[75vh]">
      <div className="container-shell">
        <Breadcrumbs items={[{ label: 'Free sample' }]} />

        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* Left copy + preview list */}
          <div className="lg:col-span-6">
            <p className="type-label text-[#10905A]">Free 2-page PDF</p>
            <h1 className="type-h1 mt-3 text-[#0F1F1A]">
              Try 5 real fresher questions before you spend a rupee.
            </h1>
            <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-[#5B6B64]">
              Check our writing style, spoken-English tone, and tip format for yourself. Instant download — zero spam, unsubscribe anytime.
            </p>

            <div className="mt-8 space-y-3">
              {SAMPLE_QUESTIONS.slice(0, 5).map((q, idx) => (
                <div
                  key={q.id}
                  className="flex items-start gap-3 border-b border-[#0F1F1A]/10 pb-3"
                >
                  <span className="font-display text-sm font-bold tabular-nums text-[#10905A]">
                    0{idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#0F1F1A]">{q.question}</p>
                    <p className="text-xs text-[#5B6B64]">{q.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-5 lg:col-start-8">
            <div className="question-card bg-white p-7 sm:p-9">
              {submitted ? (
                <div className="text-center space-y-4 py-4">
                  <div className="flex justify-center">
                    <SuccessTick />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#0F1F1A]">
                    Your sample PDF is downloading.
                  </h2>
                  <p className="text-sm leading-relaxed text-[#5B6B64]">
                    {name.trim() ? `Thanks, ${name.trim()}. ` : ''}If the download didn’t start automatically, tap the button below.
                  </p>
                  <div className="flex flex-col gap-3 pt-2">
                    <button
                      type="button"
                      onClick={triggerSamplePdfDownload}
                      className="btn-secondary w-full justify-center"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download PDF again</span>
                    </button>
                    <Link
                      to="/products/fresher-interview-question-bank"
                      className="text-sm font-semibold text-[#0B3D2E] underline underline-offset-4 pt-2"
                    >
                      Ready for all 265 questions? View the full book
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#0F1F1A]">
                      Where should we send it?
                    </h2>
                    <p className="mt-1 text-xs text-[#5B6B64]">
                      Starts downloading right away in your browser.
                    </p>
                  </div>

                  <div className="float-field">
                    <input
                      id="sample-name"
                      type="text"
                      placeholder=" "
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <label htmlFor="sample-name">First name (optional)</label>
                  </div>

                  <div className="float-field">
                    <input
                      id="sample-contact"
                      type="text"
                      placeholder=" "
                      value={contact}
                      onChange={(e) => {
                        setContact(e.target.value);
                        if (error) setError('');
                      }}
                      required
                    />
                    <label htmlFor="sample-contact">Email or 10-digit WhatsApp number</label>
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-red-700">
                      {error}
                    </p>
                  )}

                  <button type="submit" className="btn-primary w-full justify-center">
                    <span>Download 5 sample questions</span>
                    <Download className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <p className="text-[11px] leading-relaxed text-[#5B6B64]">
                    We respect your inbox. Read our{' '}
                    <Link to="/policies/privacy" className="underline underline-offset-2 text-[#0B3D2E]">
                      Privacy Policy
                    </Link>{' '}
                    to see how your details are handled.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* /about */
export function AboutPage() {
  return (
    <div className="bg-white pt-28 pb-24 sm:pt-32">
      <div className="container-shell max-w-4xl">
        <Breadcrumbs items={[{ label: 'About' }]} />

        <p className="type-label text-[#10905A]">About {SITE_BRAND_LABEL}</p>
        <h1 className="type-h1 mt-3 text-[#0F1F1A]">
          Calm interview prep built for Indian freshers who hate fluff.
        </h1>
        <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[#5B6B64]">
          Most career advice online sounds like it was written for Western corporate managers with ten years of experience. Freshers applying for their first role in operations, HR, marketing, sales, finance, or support rarely get plain, realistic answers they can actually say aloud in an Indian interview room.
        </p>

        {/* Three honest beliefs */}
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            {
              title: 'Plain English over buzzwords',
              text: 'If you wouldn’t say a sentence across a table, we don’t put it in the sample answer.',
            },
            {
              title: 'Honest about expectations',
              text: 'No fake salary promises, no job guarantees, no countdown timers. Just clear preparation notes.',
            },
            {
              title: 'Priced fairly for students',
              text: 'Pocket-friendly, one-time INR downloads formatted cleanly for everyday Android phones.',
            },
          ].map((b) => (
            <div key={b.title} className="question-card bg-[#F7FAF8] p-6">
              <h2 className="font-display text-xl font-bold text-[#0F1F1A]">{b.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5B6B64]">{b.text}</p>
            </div>
          ))}
        </div>

        {/* Note to every fresher */}
        <section className="mt-16 border-y border-[#0F1F1A]/10 py-14">
          <div className="question-card grid items-center gap-8 bg-[#E8F5EE]/55 p-8 sm:p-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="type-label text-[#10905A]">{SITE_CONFIG.customerNote.eyebrow}</p>
              <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-[#0B3D2E] sm:text-3xl">
                {SITE_CONFIG.customerNote.headline}
              </h2>
            </div>
            <div className="md:col-span-7 md:border-l md:border-[#0B3D2E]/12 md:pl-8">
              <p className="max-w-[58ch] text-sm leading-[1.75] text-[#0F1F1A]/90 sm:text-base">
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

        {/* FULL "OUR VISION" EDITORIAL BLOCK (#vision) */}
        <section
          id="vision"
          className="scroll-mt-24 mt-20 border-t border-[#0F1F1A]/10 pt-16 space-y-16"
        >
          <Reveal>
            <p className="type-label text-[#10905A]">Our vision</p>
            <blockquote
              className="mt-4 max-w-[20ch] font-display font-bold tracking-tight text-[#0B3D2E] leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 4.6vw, 3.35rem)' }}
            >
              “Good preparation should be something every fresher can have, not just a lucky few.”
            </blockquote>
          </Reveal>

          {/* Our mission */}
          <Reveal className="grid gap-6 border-t border-[#0F1F1A]/10 pt-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <h2 className="type-label text-[#10905A]">Our mission</h2>
            </div>
            <div className="space-y-4 md:col-span-8 text-base leading-[1.75] text-[#0F1F1A]">
              <p>
                Your first interview shouldn&apos;t depend on which college you went to, which city you live in, or whether someone in your family already works in an office. We&apos;re building calm, plain-English guides that turn confusing interview expectations into steps you can actually practise on your phone.
              </p>
              <p className="text-[#5B6B64]">
                We keep every guide short, affordable, and honest about what it can and cannot do — so you feel heard, respected, and genuinely ready when you walk into the room.
              </p>
            </div>
          </Reveal>

          {/* What we believe */}
          <Reveal className="grid gap-6 border-t border-[#0F1F1A]/10 pt-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <h2 className="type-label text-[#10905A]">What we believe</h2>
            </div>
            <div className="md:col-span-8">
              <ol className="divide-y divide-[#0F1F1A]/10 border-y border-[#0F1F1A]/10">
                {[
                  'Plain words beat corporate jargon every time.',
                  'Student-friendly pricing is a choice we protect, not a temporary discount.',
                  'Honest feedback — including what could be better — helps us make things worth buying.',
                  'Every person who writes to us deserves a real reply from a real person.',
                ].map((statement, idx) => (
                  <li key={statement} className="flex items-baseline gap-4 py-4">
                    <span className="font-display text-xs font-semibold tabular-nums text-[#10905A]">
                      0{idx + 1}
                    </span>
                    <span className="font-display text-lg font-semibold text-[#0F1F1A]">
                      {statement}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          {/* Where we're heading (soft roadmap) */}
          <Reveal className="grid gap-6 border-t border-[#0F1F1A]/10 pt-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <h2 className="type-label text-[#10905A]">Where we&apos;re heading</h2>
              <p className="mt-2 text-xs leading-relaxed text-[#5B6B64]">
                Ideas we&apos;re exploring, shaped by what you ask for
              </p>
            </div>
            <div className="md:col-span-8">
              <p className="text-sm leading-relaxed text-[#5B6B64]">
                These are not promises or fixed launch dates — we decide what to build next based on what students tell us they need most:
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  {
                    title: 'Field-specific packs',
                    text: 'Focused Q&As for roles like BCom, HR, nursing, hospitality, and operations.',
                  },
                  {
                    title: 'Cover letter & portfolio packs',
                    text: 'Short, plain-English layouts that pair with our ATS resume templates for zero-experience applications.',
                  },
                  {
                    title: 'Roadmap guides',
                    text: 'Plain-English breakdowns comparing early-career tracks before you apply.',
                  },
                  {
                    title: 'Job search kits',
                    text: 'Outreach templates, application trackers, and calm follow-up checklists.',
                  },
                ].map((idea) => (
                  <div key={idea.title} className="question-card bg-[#F7FAF8] p-5">
                    <h3 className="font-display text-base font-bold text-[#0F1F1A]">
                      {idea.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5B6B64]">
                      {idea.text}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <Link
                  to="/request"
                  className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3D2E]"
                >
                  <span>Tell us what you&apos;d like us to make next</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Our promise to you */}
          <Reveal className="grid gap-6 border-t border-[#0F1F1A]/10 pt-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <h2 className="type-label text-[#10905A]">Our promise to you</h2>
            </div>
            <div className="md:col-span-8">
              <ul className="grid gap-4 sm:grid-cols-3 text-sm text-[#0F1F1A]">
                <li className="rounded-xl bg-[#E8F5EE]/55 p-4">
                  <p className="font-display font-bold text-[#0B3D2E]">Honest reviews only</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5B6B64]">
                    We never invent quotes, hide mixed notes, or publish without consent.
                  </p>
                </li>
                <li className="rounded-xl bg-[#E8F5EE]/55 p-4">
                  <p className="font-display font-bold text-[#0B3D2E]">Plain-language policies</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5B6B64]">
                    Clear refund, delivery, and privacy terms you can actually read in two minutes.
                  </p>
                </li>
                <li className="rounded-xl bg-[#E8F5EE]/55 p-4">
                  <p className="font-display font-bold text-[#0B3D2E]">Real replies</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5B6B64]">
                    Every email, WhatsApp note, and request is read by a real person here.
                  </p>
                </li>
              </ul>

              {/* Small signed note from First Step India */}
              <div className="mt-10 border-l-2 border-[#10905A] pl-5">
                <p className="text-sm leading-relaxed text-[#0F1F1A]/90">
                  {SITE_CONFIG.vision.founderNote}
                </p>
                <p className="mt-3 font-display text-sm font-bold text-[#0B3D2E]">
                  — {SITE_CONFIG.customerNote.signOff}
                </p>
                <p className="text-xs text-[#5B6B64]">{SITE_CONFIG.customerNote.originLabel}</p>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Registered business details */}
        <section className="mt-16 rounded-2xl bg-[#F7FAF8] p-7 text-sm text-[#5B6B64]">
          <p className="type-label text-[#0B3D2E]">Registered business details</p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#5B6B64]">Business name</dt>
              <dd className="font-semibold text-[#0F1F1A]">{SITE_CONFIG.business.registeredName}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5B6B64]">Entity type &amp; started</dt>
              <dd className="font-semibold text-[#0F1F1A]">
                {SITE_CONFIG.business.businessType} · {SITE_CONFIG.business.yearStarted}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5B6B64]">Address</dt>
              <dd className="font-medium text-[#0F1F1A]">{SITE_CONFIG.business.address}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5B6B64]">GSTIN / Tax ID</dt>
              <dd className="font-medium text-[#0F1F1A]">{SITE_CONFIG.business.gstin}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}

/* /contact */
export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Download or delivery help');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const waHref = getWhatsAppHref(SITE_CONFIG.whatsappNumber, SITE_CONFIG.whatsappPrefill);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name so we know how to address you.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('That email looks off. Check for a typo?');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write a short message (at least 10 characters).');
      return;
    }
    setError('');
    setSent(true);
    trackEvent('contact_submit', { topic });
  };

  return (
    <div className="bg-[#F7FAF8] pt-28 pb-24 sm:pt-32">
      <div className="container-shell">
        <Breadcrumbs items={[{ label: 'Contact' }]} />

        <div className="max-w-2xl">
          <p className="type-label text-[#10905A]">Contact &amp; support</p>
          <h1 className="type-h1 mt-3 text-[#0F1F1A]">We reply like humans.</h1>
          <p className="mt-3 text-base leading-relaxed text-[#5B6B64]">
            Questions before buying, trouble downloading your PDF, or a payment reference check? Reach out anytime.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Left: Form */}
          <div className="lg:col-span-7">
            <div className="question-card bg-white p-7 sm:p-9">
              {sent ? (
                <div className="py-8 text-center space-y-4">
                  <div className="flex justify-center">
                    <SuccessTick />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#0F1F1A]">
                    Message received.
                  </h2>
                  <p className="mx-auto max-w-md text-sm leading-relaxed text-[#5B6B64]">
                    Thanks, {name.trim()}. Our note above is a client-side demo confirmation until you connect your backend or Formspree endpoint. For urgent help, use email or WhatsApp listed alongside.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setMessage('');
                    }}
                    className="btn-secondary"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={onSubmit} noValidate className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="float-field">
                      <input
                        id="contact-name"
                        type="text"
                        placeholder=" "
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                      <label htmlFor="contact-name">Your name</label>
                    </div>
                    <div className="float-field">
                      <input
                        id="contact-email"
                        type="email"
                        placeholder=" "
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      <label htmlFor="contact-email">Email address</label>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5B6B64]"
                    >
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="mt-2 h-12 w-full rounded-xl border border-[#0F1F1A]/15 bg-[#F7FAF8] px-4 text-sm text-[#0F1F1A] focus:border-[#10905A] focus:outline-none"
                    >
                      <option>Download or delivery help</option>
                      <option>Payment or duplicate charge</option>
                      <option>Question before buying</option>
                      <option>Refund request</option>
                      <option>Feedback or partnership</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5B6B64]"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Include your payment reference ID if you are asking about an order."
                      className="mt-2 w-full rounded-xl border border-[#0F1F1A]/15 bg-[#F7FAF8] p-4 text-sm text-[#0F1F1A] placeholder:text-[#5B6B64]/70 focus:border-[#10905A] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-red-700">
                      {error}
                    </p>
                  )}

                  <button type="submit" className="btn-primary">
                    <span>Send message</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right: Direct contact & Grievance Officer */}
          <div className="space-y-6 lg:col-span-5">
            <div className="question-card bg-white p-7 space-y-4">
              <p className="type-label text-[#10905A]">Direct support</p>
              <div className="space-y-3 text-sm text-[#0F1F1A]">
                <p className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#10905A]" />
                  <span>{SITE_CONFIG.business.email}</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#10905A]" />
                  <span>{SITE_CONFIG.business.phoneDisplay}</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#10905A]" />
                  {waHref ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent('whatsapp_click', { location: 'contact' })}
                      className="font-semibold text-[#0B3D2E] underline underline-offset-2"
                    >
                      Chat on WhatsApp
                    </a>
                  ) : (
                    <span>WhatsApp: {SITE_CONFIG.whatsappDisplay}</span>
                  )}
                </p>
              </div>
              <div className="border-t border-[#0F1F1A]/10 pt-4 text-xs text-[#5B6B64] space-y-1">
                <p><strong className="text-[#0F1F1A]">Hours:</strong> {SITE_CONFIG.business.supportHours}</p>
                <p><strong className="text-[#0F1F1A]">Response time:</strong> {SITE_CONFIG.business.responseTime}</p>
              </div>
            </div>

            <div className="question-card bg-[#E8F5EE]/55 p-7 space-y-3">
              <div className="flex items-center gap-2 text-[#0B3D2E]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <p className="type-label">Grievance Officer</p>
              </div>
              <p className="text-sm font-semibold text-[#0F1F1A]">
                {SITE_CONFIG.grievanceOfficer.name}
              </p>
              <p className="text-xs text-[#5B6B64]">
                {SITE_CONFIG.grievanceOfficer.email} · {SITE_CONFIG.grievanceOfficer.phone}
              </p>
              <Link
                to="/policies/grievance-redressal"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B3D2E] underline underline-offset-2"
              >
                <span>View escalation procedure &amp; timelines</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="question-card bg-white p-7 space-y-2.5">
              <p className="type-label text-[#10905A]">Ideas &amp; custom packs</p>
              <p className="font-display text-lg font-bold text-[#0F1F1A]">
                Need something we don&apos;t have yet?
              </p>
              <p className="text-xs leading-relaxed text-[#5B6B64]">
                Ask for a custom bundle, a guide for your field, a college batch pack, or something you&apos;d love to see on this site.
              </p>
              <Link
                to="/request"
                className="link-draw inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-[#0B3D2E]"
              >
                <span>Tell us what you need</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* /reviews (hidden from nav until >= 5 real approved consented reviews) */
export function ReviewsPage() {
  const [searchParams] = useSearchParams();
  const orderRef = searchParams.get('order') || undefined;

  return (
    <div className="bg-white pt-28 pb-24 sm:pt-32 min-h-[75vh]">
      <div className="container-shell max-w-5xl space-y-16">
        <div>
          <Breadcrumbs items={[{ label: 'Reviews' }]} />
          <ReviewsSection showFilters />
        </div>

        <section id="submit" className="scroll-mt-24 border-t border-[#0F1F1A]/10 pt-14">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="type-label text-[#10905A]">Share your experience</p>
              <h2 className="type-h2 mt-2 text-[#0F1F1A]">
                Used the book? We&apos;d love to hear from you.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5B6B64]">
                Tell us what worked and what didn&apos;t. Your honest words help the next fresher decide, and they help us make it better.
              </p>
              <p className="mt-4 text-xs leading-relaxed text-[#5B6B64]">
                Every note is saved as <strong>pending</strong> first. Nothing goes live until we read it and check with you. Your email is never shown.
              </p>
            </div>
            <div className="lg:col-span-7">
              <div className="question-card bg-[#F7FAF8] p-6 sm:p-8">
                <ReviewForm orderRef={orderRef} />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
