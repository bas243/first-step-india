import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Clock, MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { PRODUCTS } from '../data/products';
import {
  isValidRequestType,
  REQUEST_TYPES,
  validateRequestPayload,
  type RequestFieldErrors,
  type RequestType,
} from '../utils/requests';
import { getWhatsAppHref } from '../utils/validation';
import { Breadcrumbs } from '../components/layout/Layout';
import { SuccessTick } from '../components/ui/Primitives';

export function RequestPage() {
  const [searchParams] = useSearchParams();
  const initialTypeParam = searchParams.get('type');
  const initialProductParam = searchParams.get('product');

  const [type, setType] = useState<RequestType>(
    isValidRequestType(initialTypeParam) ? initialTypeParam : 'custom_bundle'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [field, setField] = useState('');
  const [message, setMessage] = useState('');
  const [interestedProducts, setInterestedProducts] = useState<string[]>(() => {
    if (!initialProductParam) return [];
    const match = PRODUCTS.find((p) => p.id === initialProductParam || p.slug === initialProductParam);
    return match ? [match.title] : [];
  });
  const [studentCount, setStudentCount] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [deadline, setDeadline] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot

  const [errors, setErrors] = useState<RequestFieldErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState('');

  const waHref = getWhatsAppHref(
    SITE_CONFIG.whatsappNumber,
    'Hi, I tried sending a request on the website and wanted to share it here instead.'
  );

  const toggleProduct = (title: string) => {
    setInterestedProducts((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
  };

  const clearError = (key: keyof RequestFieldErrors) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const payload = {
      type,
      name,
      email,
      whatsapp,
      field,
      message,
      consent,
      website,
      extra: {
        interestedProducts: type === 'custom_bundle' ? interestedProducts : undefined,
        studentCount: type === 'college_group' ? studentCount : undefined,
        budgetRange: type === 'college_group' ? budgetRange : undefined,
        deadline: type === 'college_group' ? deadline : undefined,
      },
    };

    const checked = validateRequestPayload(payload);
    if (!checked.valid) {
      setErrors(checked.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch('/api/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data.errors && typeof data.errors === 'object') {
          setErrors(data.errors as RequestFieldErrors);
        }
        setSubmitError(
          data.error ||
            "That didn't send, but your message is still here. Please try again, or message us on WhatsApp."
        );
        return;
      }

      setSubmittedName(name.trim());
      setSubmittedRef(data.reference || 'REQ-SAVED');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitError(
        "That didn't send, but your message is still here. Please try again, or message us on WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F7FAF8] pt-28 pb-24 sm:pt-32 min-h-[82vh]">
      <div className="container-shell">
        <Breadcrumbs items={[{ label: 'Tell us what you need' }]} />

        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Sticky Column: warm intro + what people can ask */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div>
              <p className="type-label text-[#10905A]">We read every message</p>
              <h1 className="type-h1 mt-3 text-[#0F1F1A]">
                Tell us what you need.
              </h1>
              <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-[#5B6B64]">
                You&apos;re not just an order number to us. If something would make your preparation easier, we want to hear it. A custom bundle, a new guide, or a change on this site. A real person reads every request.
              </p>
            </div>

            <div className="rounded-2xl border border-[#0F1F1A]/10 bg-white p-6 space-y-3">
              <p className="type-label text-[#0B3D2E]">What you can ask us for</p>
              <ul className="space-y-2.5 text-sm text-[#0F1F1A]/90">
                {[
                  'A custom bundle tailored to your degree or target role',
                  'A new PDF guide or question bank idea',
                  'A feature, fix, or clearer page on this website',
                  'A shared pack for your college placement batch',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#10905A]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 text-xs leading-relaxed text-[#5B6B64]">
              <p>
                No request is too small. We can&apos;t promise to build everything, but you&apos;ll always get an honest answer from us.
              </p>
              <p className="inline-flex items-center gap-1.5 font-semibold text-[#0B3D2E]">
                <Clock className="h-3.5 w-3.5 text-[#10905A]" aria-hidden="true" />
                <span>We usually reply within {SITE_CONFIG.requestReplyTime}.</span>
              </p>
            </div>
          </div>

          {/* Right Column: Form or Animated Success Screen */}
          <div className="lg:col-span-7">
            <div className="question-card bg-white p-6 sm:p-9">
              {submittedRef ? (
                <div className="py-8 text-center space-y-5" role="status" aria-live="polite">
                  <div className="flex justify-center">
                    <SuccessTick size={64} />
                  </div>
                  <p className="type-label text-[#10905A]">Request received</p>
                  <h2 className="font-display text-3xl font-bold text-[#0F1F1A]">
                    Thank you, {submittedName}. Your request is with us.
                  </h2>
                  <p className="mx-auto max-w-[48ch] text-sm leading-relaxed text-[#5B6B64] sm:text-base">
                    Your reference is{' '}
                    <strong className="font-display font-bold tabular-nums text-[#0B3D2E]">
                      {submittedRef}
                    </strong>
                    . We&apos;ve emailed you a copy, and we&apos;ll reply within{' '}
                    {SITE_CONFIG.requestReplyTime}. While you wait, you might like the free sample.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
                    <Link to="/free-sample" className="btn-primary">
                      <span>Try 5 free questions</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link to="/" className="btn-secondary">
                      Back to home
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  {/* Honeypot field hidden from real visitors */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="req-website">Leave this blank</label>
                    <input
                      id="req-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  {/* Selectable Request Type Cards (keyboard-operable radiogroup) */}
                  <fieldset className="space-y-3">
                    <legend className="text-xs font-semibold uppercase tracking-wider text-[#5B6B64]">
                      What can we help with?
                    </legend>
                    <div
                      role="radiogroup"
                      aria-label="Request type"
                      className="grid gap-2.5 sm:grid-cols-2"
                    >
                      {REQUEST_TYPES.map((option) => {
                        const selected = type === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => {
                              setType(option.id);
                              clearError('type');
                            }}
                            className={`flex flex-col rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10905A] ${
                              selected
                                ? 'border-[#0B3D2E] bg-[#E8F5EE]/70 text-[#0F1F1A]'
                                : 'border-[#0F1F1A]/12 bg-[#F7FAF8] text-[#0F1F1A] hover:border-[#10905A]/50'
                            } ${option.id === 'other' ? 'sm:col-span-2' : ''}`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-sm font-bold text-[#0F1F1A]">
                                {option.label}
                              </span>
                              <span
                                aria-hidden="true"
                                className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                  selected
                                    ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                                    : 'border-[#0F1F1A]/25 bg-white'
                                }`}
                              >
                                {selected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                              </span>
                            </div>
                            <span className="mt-1 text-xs text-[#5B6B64]">
                              {option.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.type && (
                      <p role="alert" className="text-xs font-medium text-[#9A3412]">
                        {errors.type}
                      </p>
                    )}
                  </fieldset>

                  {/* Name & Email */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <div className="float-field">
                        <input
                          id="req-name"
                          type="text"
                          placeholder=" "
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            clearError('name');
                          }}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'req-name-err' : undefined}
                          required
                        />
                        <label htmlFor="req-name">Your name</label>
                      </div>
                      {errors.name && (
                        <p id="req-name-err" role="alert" className="mt-1.5 text-xs font-medium text-[#9A3412]">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="float-field">
                        <input
                          id="req-email"
                          type="email"
                          placeholder=" "
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            clearError('email');
                          }}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'req-email-err' : undefined}
                          required
                        />
                        <label htmlFor="req-email">Email address</label>
                      </div>
                      {errors.email && (
                        <p id="req-email-err" role="alert" className="mt-1.5 text-xs font-medium text-[#9A3412]">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* WhatsApp (optional) & Field/target job */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <div className="float-field">
                        <input
                          id="req-whatsapp"
                          type="tel"
                          placeholder=" "
                          value={whatsapp}
                          onChange={(e) => {
                            setWhatsapp(e.target.value);
                            clearError('whatsapp');
                          }}
                          aria-invalid={Boolean(errors.whatsapp)}
                          aria-describedby={errors.whatsapp ? 'req-wa-err' : undefined}
                        />
                        <label htmlFor="req-whatsapp">WhatsApp number (optional)</label>
                      </div>
                      {errors.whatsapp && (
                        <p id="req-wa-err" role="alert" className="mt-1.5 text-xs font-medium text-[#9A3412]">
                          {errors.whatsapp}
                        </p>
                      )}
                    </div>

                    <div className="float-field">
                      <input
                        id="req-field"
                        type="text"
                        placeholder=" "
                        value={field}
                        onChange={(e) => setField(e.target.value)}
                      />
                      <label htmlFor="req-field">Field or target job (e.g. BCom, HR)</label>
                    </div>
                  </div>

                  {/* Conditional: Custom bundle checklist */}
                  {type === 'custom_bundle' && (
                    <div className="rounded-xl border border-[#0F1F1A]/10 bg-[#F7FAF8] p-4 space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B64]">
                        Which products are you interested in?
                      </p>
                      <div className="space-y-2">
                        {PRODUCTS.map((item) => {
                          const checked = interestedProducts.includes(item.title);
                          return (
                            <label
                              key={item.id}
                              className="flex items-center gap-2.5 text-sm text-[#0F1F1A] cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleProduct(item.title)}
                                className="h-4 w-4 accent-[#0B3D2E]"
                              />
                              <span>{item.title}</span>
                              <span className="ml-auto text-[11px] text-[#5B6B64]">
                                {item.status === 'available' ? 'Available' : 'Coming soon'}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <p className="border-t border-[#0F1F1A]/10 pt-2.5 text-xs leading-relaxed text-[#5B6B64]">
                        For custom work, we&apos;ll agree on what you&apos;ll get and the price before you pay anything.
                      </p>
                    </div>
                  )}

                  {/* Conditional: College or group fields */}
                  {type === 'college_group' && (
                    <div className="grid gap-4 rounded-xl border border-[#0F1F1A]/10 bg-[#F7FAF8] p-4 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="req-students"
                          className="block text-[11px] font-semibold uppercase tracking-wider text-[#5B6B64]"
                        >
                          Approx. students
                        </label>
                        <input
                          id="req-students"
                          type="text"
                          value={studentCount}
                          onChange={(e) => setStudentCount(e.target.value)}
                          placeholder="e.g. 60 students"
                          className="mt-1.5 h-11 w-full rounded-lg border border-[#0F1F1A]/15 bg-white px-3 text-sm text-[#0F1F1A] focus:border-[#10905A] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="req-budget"
                          className="block text-[11px] font-semibold uppercase tracking-wider text-[#5B6B64]"
                        >
                          Budget range (optional)
                        </label>
                        <input
                          id="req-budget"
                          type="text"
                          value={budgetRange}
                          onChange={(e) => setBudgetRange(e.target.value)}
                          placeholder="e.g. ₹100/student"
                          className="mt-1.5 h-11 w-full rounded-lg border border-[#0F1F1A]/15 bg-white px-3 text-sm text-[#0F1F1A] focus:border-[#10905A] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="req-deadline"
                          className="block text-[11px] font-semibold uppercase tracking-wider text-[#5B6B64]"
                        >
                          Deadline (optional)
                        </label>
                        <input
                          id="req-deadline"
                          type="text"
                          value={deadline}
                          onChange={(e) => setDeadline(e.target.value)}
                          placeholder="e.g. Next month"
                          className="mt-1.5 h-11 w-full rounded-lg border border-[#0F1F1A]/15 bg-white px-3 text-sm text-[#0F1F1A] focus:border-[#10905A] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* Message textarea */}
                  <div>
                    <label
                      htmlFor="req-message"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5B6B64]"
                    >
                      Tell us what you need
                    </label>
                    <textarea
                      id="req-message"
                      rows={5}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        clearError('message');
                      }}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'req-msg-err' : undefined}
                      placeholder="For example: I'm a nursing graduate applying for hospital jobs in the Gulf. Could you make a bundle with interview questions for nurses and a resume template?"
                      className="mt-1.5 w-full rounded-xl border border-[#0F1F1A]/15 bg-[#F7FAF8] p-4 text-sm leading-relaxed text-[#0F1F1A] placeholder:text-[#5B6B64]/70 focus:border-[#10905A] focus:bg-white focus:outline-none"
                      required
                    />
                    {errors.message && (
                      <p id="req-msg-err" role="alert" className="mt-1.5 text-xs font-medium text-[#9A3412]">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {/* Consent checkbox */}
                  <div>
                    <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#0F1F1A] cursor-pointer">
                      <input
                        id="req-consent"
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => {
                          setConsent(e.target.checked);
                          clearError('consent');
                        }}
                        aria-invalid={Boolean(errors.consent)}
                        aria-describedby={errors.consent ? 'req-consent-err' : undefined}
                        className="mt-0.5 h-4 w-4 accent-[#0B3D2E]"
                        required
                      />
                      <span>
                        You may contact me about this request. See our{' '}
                        <Link
                          to="/policies/privacy"
                          className="underline underline-offset-2 text-[#0B3D2E]"
                        >
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>
                    {errors.consent && (
                      <p id="req-consent-err" role="alert" className="mt-1.5 text-xs font-medium text-[#9A3412]">
                        {errors.consent}
                      </p>
                    )}
                  </div>

                  {/* Submission error banner */}
                  {submitError && (
                    <div
                      role="alert"
                      aria-live="assertive"
                      className="rounded-xl border border-[#9A3412]/25 bg-[#FFF7ED] p-4 text-xs leading-relaxed text-[#9A3412]"
                    >
                      <p>{submitError}</p>
                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#0B3D2E] underline underline-offset-2"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Message us on WhatsApp</span>
                        </a>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full justify-center disabled:opacity-65 sm:w-auto"
                  >
                    <span>{submitting ? 'Sending your request' : 'Send my request'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
