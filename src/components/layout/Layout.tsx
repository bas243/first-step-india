import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Download,
  Menu,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  X,
  RefreshCcw,
} from 'lucide-react';
import { SITE_BRAND_LABEL, SITE_CONFIG } from '../../config/site';
import { COLLECTIONS } from '../../data/collections';
import { getSeoForPath } from '../../data/seo';
import { shouldShowReviewsLink } from '../../data/reviews';
import { formatInr, getWhatsAppHref, isCheckoutUrlConfigured } from '../../utils/validation';
import { fetchPaymentConfig } from '../../utils/razorpay';
import { trackEvent } from '../../utils/analytics';
import { BrandWordmark } from '../ui/Primitives';
import { CheckoutModal } from '../checkout/CheckoutModal';

/* Edge-to-edge responsive SVG wordmark cropped subtly at bottom.
   Core permanent element of the footer design — do not remove, shrink, or hide. */
function FooterWordmarkSvg({ label, prefersReduced }: { label: string; prefersReduced: boolean | null }) {
  const textRef = useRef<SVGTextElement | null>(null);
  const [box, setBox] = useState('0 0 1000 185');

  useEffect(() => {
    const measure = () => {
      if (!textRef.current) return;
      try {
        const b = textRef.current.getBBox();
        if (b.width > 0 && b.height > 0) {
          // Subtle bottom crop (~10%) while preserving full side-to-side fit
          setBox(`${b.x} ${b.y} ${b.width} ${b.height * 0.88}`);
        }
      } catch {
        // ignore SVG measurement fallback
      }
    };
    measure();
    const t = window.setTimeout(measure, 180);
    window.addEventListener('resize', measure);
    if (document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', measure);
    };
  }, [label]);

  return (
    <div className="overflow-hidden border-b border-white/12 pt-12" data-testid="footer-wordmark">
      <motion.div
        initial={prefersReduced ? false : { y: '22%', opacity: 0.25 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      >
        <svg
          viewBox={box}
          className="block w-full h-auto select-none"
          aria-hidden="true"
          preserveAspectRatio="xMidYMax meet"
        >
          <text
            ref={textRef}
            x="0"
            y="180"
            fill="#FFFFFF"
            fontFamily="Bricolage Grotesque, system-ui, sans-serif"
            fontWeight="700"
            fontSize="210"
            letterSpacing="-6"
          >
            {label}
          </text>
        </svg>
      </motion.div>
    </div>
  );
}

/* Per-page SEO <title>, meta description, OG, canonical, and noindex updater */
function SeoSync() {
  const { pathname } = useLocation();

  useEffect(() => {
    const seo = getSeoForPath(pathname);
    document.title = seo.title;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    setMeta('meta[name="description"]', 'name', 'description', seo.description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', seo.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', seo.description);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);
    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      seo.noindex ? 'noindex, nofollow' : 'index, follow'
    );

    const canonicalUrl = `${window.location.origin}${seo.canonicalPath || pathname}`;
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonicalUrl;
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  }, [pathname]);

  return null;
}

/* Breadcrumbs component for collection, product, and policy pages */
export function Breadcrumbs({
  items,
  dark = false,
}: {
  items: { label: string; to?: string }[];
  dark?: boolean;
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol
        className={`flex flex-wrap items-center gap-1.5 text-xs ${
          dark ? 'text-emerald-100/75' : 'text-[#5B6B64]'
        }`}
      >
        <li>
          <Link
            to="/"
            className={`transition-colors ${dark ? 'hover:text-white' : 'hover:text-[#0B3D2E]'}`}
          >
            Home
          </Link>
        </li>
        {items.map((item, idx) => (
          <li key={item.label} className="inline-flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3 opacity-60" aria-hidden="true" />
            {item.to && idx < items.length - 1 ? (
              <Link
                to={item.to}
                className={`transition-colors ${dark ? 'hover:text-white' : 'hover:text-[#0B3D2E]'}`}
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className={dark ? 'text-white' : 'text-[#0F1F1A] font-medium'}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* Quiet bottom cookie notice (never covers content) */
function QuietCookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('firststep_cookie_pref');
      if (!saved) setVisible(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  if (!visible) return null;

  const choose = (value: 'accepted' | 'essential') => {
    try {
      localStorage.setItem('firststep_cookie_pref', value);
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto flex max-w-md flex-col gap-2.5 rounded-2xl border border-[#0F1F1A]/10 bg-white/95 px-4 py-3 text-[11px] text-[#0F1F1A] shadow-md sm:left-auto sm:right-5 sm:mx-0 sm:flex-row sm:items-center sm:gap-3"
    >
      <p className="leading-relaxed text-[#5B6B64]">
        We use lightweight storage and optional analytics.{' '}
        <Link to="/policies/privacy" className="font-medium text-[#0B3D2E] underline underline-offset-2">
          Privacy Policy
        </Link>
      </p>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => choose('essential')}
          className="rounded-full border border-[#0F1F1A]/15 px-3 py-1.5 font-medium text-[#0F1F1A] hover:border-[#10905A]"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => choose('accepted')}
          className="rounded-full bg-[#0B3D2E] px-3 py-1.5 font-medium text-white hover:bg-[#10533f]"
        >
          Accept
        </button>
      </div>
    </div>
  );
}

interface CheckoutContextValue {
  razorpayConfigured: boolean;
  openCheckout: (productId: string) => void;
}

const CheckoutContext = createContext<CheckoutContextValue>({
  razorpayConfigured: false,
  openCheckout: () => {},
});

/* Main shared buy handler */
export function useBuyAction() {
  const { razorpayConfigured, openCheckout } = useContext(CheckoutContext);
  const urlConfigured = isCheckoutUrlConfigured(SITE_CONFIG.CHECKOUT_URL);
  const freeMode =
    SITE_CONFIG.flagshipPriceInr === 0 || SITE_CONFIG.atsResumePriceInr === 0;
  return {
    configured: freeMode || razorpayConfigured || urlConfigured,
    razorpayConfigured,
    openCheckout,
    handleBuyClick: (
      navigate?: (path: string) => void,
      productId = 'fresher-interview-question-bank'
    ) => {
      const itemPrice =
        productId === 'fresher-interview-question-bank'
          ? SITE_CONFIG.flagshipPriceInr
          : SITE_CONFIG.atsResumePriceInr;
      if (itemPrice === 0 || razorpayConfigured) {
        openCheckout(productId);
        return;
      }
      trackEvent('begin_checkout', { item_id: productId });
      if (urlConfigured) {
        const fallbackUrl =
          productId === 'fresher-interview-question-bank'
            ? SITE_CONFIG.CHECKOUT_URL
            : SITE_CONFIG.ATS_CHECKOUT_URL;
        window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
      } else if (navigate) {
        navigate(`/products/${productId}#buy-box`);
      }
    },
  };
}

const NAV_LINKS = [
  { label: 'Free sample', to: '/free-sample' },
  { label: 'How it works', to: '/how-it-works' },
  { label: 'FAQ', to: '/faq' },
  { label: 'About', to: '/about' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const isHomeHeroTop = location.pathname === '/';
  const isPolicyOrFaq =
    location.pathname.startsWith('/policies') || location.pathname === '/faq';

  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [curtainKey, setCurtainKey] = useState(0);
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [checkoutProductId, setCheckoutProductId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchPaymentConfig().then((cfg) => {
      if (active) setRazorpayConfigured(cfg.configured);
    });
    return () => {
      active = false;
    };
  }, []);

  const lastScrollY = useRef(0);
  const shopMenuRef = useRef<HTMLDivElement | null>(null);
  const shopCloseTimerRef = useRef<number | null>(null);
  const mobileCloseRef = useRef<HTMLButtonElement | null>(null);
  const prevPathRef = useRef(location.pathname);

  const openShopMenu = () => {
    if (shopCloseTimerRef.current !== null) {
      window.clearTimeout(shopCloseTimerRef.current);
      shopCloseTimerRef.current = null;
    }
    setShopOpen(true);
  };

  const scheduleCloseShopMenu = () => {
    if (shopCloseTimerRef.current !== null) {
      window.clearTimeout(shopCloseTimerRef.current);
    }
    shopCloseTimerRef.current = window.setTimeout(() => {
      setShopOpen(false);
      shopCloseTimerRef.current = null;
    }, 140);
  };

  useEffect(() => {
    return () => {
      if (shopCloseTimerRef.current !== null) {
        window.clearTimeout(shopCloseTimerRef.current);
      }
    };
  }, []);

  const waHref = getWhatsAppHref(SITE_CONFIG.whatsappNumber, SITE_CONFIG.whatsappPrefill);
  const showReviews = shouldShowReviewsLink();

  // Scroll restoration & hash jump
  useEffect(() => {
    if (shopCloseTimerRef.current !== null) {
      window.clearTimeout(shopCloseTimerRef.current);
      shopCloseTimerRef.current = null;
    }
    setShopOpen(false);
    setMobileMenuOpen(false);

    if (prevPathRef.current !== location.pathname) {
      if (!prefersReduced && !isPolicyOrFaq) {
        setCurtainKey((k) => k + 1);
      }
      prevPathRef.current = location.pathname;
    }

    if (location.hash) {
      const targetId = location.hash.slice(1);
      let attempts = 0;
      let timer = 0;
      const tryScroll = () => {
        const target = document.getElementById(targetId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
          return;
        }
        attempts += 1;
        if (attempts < 12) {
          timer = window.setTimeout(tryScroll, 90);
        }
      };
      timer = window.setTimeout(tryScroll, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.hash, isPolicyOrFaq, prefersReduced]);

  // Transparent -> paper-white header + hide on scroll down / show on scroll up
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y > 160 && y > lastScrollY.current + 6 && !shopOpen && !mobileMenuOpen) {
        setHidden(true);
      } else if (y < lastScrollY.current - 6 || y <= 80) {
        setHidden(false);
      }
      lastScrollY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [shopOpen, mobileMenuOpen]);

  // Close Shop dropdown on outside click / Escape
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (shopMenuRef.current && !shopMenuRef.current.contains(e.target as Node)) {
        setShopOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShopOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  // Lock body scroll & focus close button when mobile menu opens
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      window.setTimeout(() => mobileCloseRef.current?.focus(), 60);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const headerOverDark = isHomeHeroTop && !scrolled && !shopOpen;
  const shopActive =
    location.pathname.startsWith('/collections') ||
    location.pathname.startsWith('/products');

  return (
    <CheckoutContext.Provider
      value={{
        razorpayConfigured,
        openCheckout: (productId: string) => setCheckoutProductId(productId),
      }}
    >
    <div className="min-h-screen flex flex-col bg-white text-[#0F1F1A]">
      <SeoSync />

      {/* Skip-to-content link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:rounded-full focus:bg-[#0B3D2E] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {/* GLOBAL HEADER */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-16 transition-all duration-300 ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          headerOverDark
            ? 'bg-transparent border-b border-transparent'
            : 'bg-[#F7FAF8]/92 backdrop-blur-md border-b border-[#0F1F1A]/10'
        }`}
      >
        <div className="container-shell flex h-full items-center justify-between gap-6">
          {/* Left: signature wordmark */}
          <Link to="/" aria-label={`${SITE_BRAND_LABEL} home`} className="shrink-0">
            <BrandWordmark dark={headerOverDark} />
          </Link>

          {/* Center Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {/* Shop Dropdown */}
            <div
              ref={shopMenuRef}
              className="relative"
              onMouseEnter={openShopMenu}
              onMouseLeave={scheduleCloseShopMenu}
            >
              <button
                type="button"
                aria-expanded={shopOpen}
                onClick={() => (shopOpen ? setShopOpen(false) : openShopMenu())}
                className={`relative inline-flex items-center gap-1 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  headerOverDark
                    ? 'text-emerald-50/90 hover:text-white'
                    : 'text-[#0F1F1A]/80 hover:text-[#0F1F1A]'
                }`}
              >
                <span>Shop</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    shopOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
                {shopActive && (
                  <motion.span
                    layoutId="activeNavUnderline"
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className={`absolute left-0 right-0 bottom-0 h-[2px] rounded-full ${
                      headerOverDark ? 'bg-emerald-300' : 'bg-[#10905A]'
                    }`}
                  />
                )}
              </button>

              <AnimatePresence>
                {shopOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-1/2 top-full w-[360px] -translate-x-1/2 pt-2"
                  >
                    <div
                      className="rounded-2xl border border-[#0F1F1A]/10 bg-white p-3 text-[#0F1F1A]"
                      style={{ boxShadow: 'var(--shadow-soft)' }}
                    >
                      <div className="space-y-1">
                        {COLLECTIONS.map((col) => (
                          <Link
                            key={col.slug}
                            to={`/collections/${col.slug}`}
                            className="group flex items-start justify-between rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[#E8F5EE]/75"
                          >
                            <div>
                              <p className="text-sm font-semibold text-[#0F1F1A]">{col.name}</p>
                              <p className="mt-0.5 text-xs text-[#5B6B64]">{col.shortDescription}</p>
                            </div>
                            <ArrowRight
                              className="mt-1 h-3.5 w-3.5 shrink-0 text-[#10905A] opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
                              aria-hidden="true"
                            />
                          </Link>
                        ))}
                      </div>
                      <div className="mt-2 flex items-center justify-between border-t border-[#0F1F1A]/8 px-3.5 pt-2.5 text-xs">
                        <Link to="/collections/all" className="font-semibold text-[#0B3D2E] hover:text-[#10905A]">
                          View all products
                        </Link>
                        <Link to="/pricing" className="text-[#5B6B64] hover:text-[#0F1F1A]">
                          Pricing (INR)
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {NAV_LINKS.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    headerOverDark
                      ? 'text-emerald-50/90 hover:text-white'
                      : 'text-[#0F1F1A]/80 hover:text-[#0F1F1A]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="activeNavUnderline"
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className={`absolute left-0 right-0 bottom-0 h-[2px] rounded-full ${
                        headerOverDark ? 'bg-emerald-300' : 'bg-[#10905A]'
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Request + Contact links + compact amber CTA + Mobile menu toggle */}
          <div className="flex items-center gap-4 shrink-0">
            <Link
              to="/request"
              className={`hidden text-sm font-medium transition-colors whitespace-nowrap xl:inline-block ${
                headerOverDark
                  ? 'text-emerald-50/85 hover:text-white'
                  : 'text-[#0F1F1A]/75 hover:text-[#0F1F1A]'
              }`}
            >
              Request
            </Link>

            <Link
              to="/contact"
              className={`hidden text-sm font-medium transition-colors whitespace-nowrap sm:inline-block ${
                headerOverDark
                  ? 'text-emerald-50/90 hover:text-white'
                  : 'text-[#0F1F1A]/80 hover:text-[#0F1F1A]'
              }`}
            >
              Contact
            </Link>

            <Link
              to="/products/fresher-interview-question-bank"
              className="btn-primary !h-9 !px-4 !text-xs sm:!h-10 sm:!px-5 sm:!text-sm"
            >
              Get the book
            </Link>

            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full lg:hidden ${
                headerOverDark
                  ? 'text-white hover:bg-white/10'
                  : 'text-[#0F1F1A] hover:bg-[#E8F5EE]'
              }`}
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* FULL-SCREEN FOREST-GREEN MOBILE MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#0B3D2E] px-6 py-5 text-white lg:hidden"
          >
            <div className="flex items-center justify-between">
              <BrandWordmark dark />
              <button
                ref={mobileCloseRef}
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white hover:border-emerald-300"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>

            <nav aria-label="Mobile links" className="my-auto flex flex-col gap-3">
              {[
                { label: 'Home', to: '/' },
                { label: 'Collections', to: '/collections' },
                { label: 'Mastery Book', to: '/products/fresher-interview-question-bank' },
                { label: 'Free sample', to: '/free-sample' },
                { label: 'How it works', to: '/how-it-works' },
                { label: 'FAQ', to: '/faq' },
                { label: 'About', to: '/about' },
                { label: 'Request', to: '/request' },
                { label: 'Contact', to: '/contact' },
              ].map((item, idx) => (
                <motion.div
                  key={item.to}
                  initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.055, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-display text-3xl font-semibold tracking-tight text-white transition-colors hover:text-emerald-300"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="space-y-4 border-t border-white/15 pt-5">
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-emerald-100/80">
                {waHref ? (
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-300" />
                    WhatsApp
                  </a>
                ) : (
                  <span>WhatsApp: {SITE_CONFIG.whatsappDisplay}</span>
                )}
                <span>{SITE_CONFIG.business.email}</span>
              </div>
              <Link
                to="/products/fresher-interview-question-bank"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary w-full justify-center"
              >
                Get the Mastery Book · {formatInr(SITE_CONFIG.flagshipPriceInr)}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FOREST-GREEN CURTAIN PAGE TRANSITION (skipped on policies/FAQ & reduced motion) */}
      <AnimatePresence>
        {curtainKey > 0 && !prefersReduced && !isPolicyOrFaq && (
          <motion.div
            key={curtainKey}
            aria-hidden="true"
            initial={{ scaleY: 1, transformOrigin: 'top center' }}
            animate={{ scaleY: 0, transformOrigin: 'top center' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-[#0B3D2E]"
          >
            <span className="font-display text-2xl font-bold text-white/90">
              {SITE_BRAND_LABEL}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT */}
      <main id="main-content" className="flex-1">
        <motion.div
          key={location.pathname}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: isPolicyOrFaq ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: isPolicyOrFaq ? 0.2 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </main>

      {/* SHARED FOOTER (exact same container-shell alignment as header) */}
      <footer className="dark-grain bg-[#07291F] text-white/[0.72]" data-testid="site-footer">
        <div className="container-shell pt-14 pb-0 lg:pt-16">
          {/* TRUST ROW — 4 equal columns separated by hairlines (unchanged) */}
          <div className="grid grid-cols-1 border-y border-white/12 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-white/12">
            {[
              { icon: Download, label: 'Instant download' },
              { icon: Smartphone, label: 'Pay by UPI' },
              { icon: RefreshCcw, label: 'Clear refund policy' },
              { icon: ShieldCheck, label: 'WhatsApp support' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-3 py-4 border-b border-white/10 last:border-b-0 sm:px-5 sm:odd:pl-0 sm:even:pr-0 sm:[&:nth-child(3)]:border-b-0 lg:border-b-0 lg:px-6 lg:odd:pl-6 lg:even:pr-6 lg:first:pl-0 lg:last:pr-0"
              >
                <Icon
                  className="h-5 w-5 shrink-0 text-[#34D399]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-white whitespace-nowrap">
                  {label}
                </span>
              </div>
            ))}
          </div>

          {/* ROW 1: 12-column grid — Brand (cols 1-4) + 4 equal link columns (cols 5-12) */}
          <div className="pt-12 lg:grid lg:grid-cols-12 lg:gap-x-8 xl:gap-x-12 lg:items-start lg:pt-14">
            {/* Brand block (cols 1-4 on desktop; full width on tablet/mobile) */}
            <div className="text-left lg:col-span-4">
              <div className="flex flex-col items-start md:flex-row md:items-start md:justify-between md:gap-8 lg:block">
                <div className="min-w-0">
                  <Link
                    to="/"
                    aria-label={`${SITE_BRAND_LABEL} home`}
                    className="flex h-6 w-fit items-center"
                  >
                    <BrandWordmark dark />
                  </Link>
                  <p className="mt-5 max-w-[30ch] text-[15px] leading-[1.5] text-white/[0.72] line-clamp-2">
                    {SITE_CONFIG.brandTagline}
                  </p>
                </div>

                {Boolean(SITE_CONFIG.whatsappNumber) && (
                  <a
                    href={`https://wa.me/${SITE_CONFIG.whatsappNumber}`}
                    target="_blank"
                    rel="noopener"
                    aria-label="Chat with us on WhatsApp"
                    className="mt-6 inline-flex h-[44px] w-full max-w-[320px] shrink-0 items-center justify-center gap-[10px] rounded-full border border-white/[0.32] px-4 text-[14px] font-medium leading-none text-white transition-colors hover:border-[#34D399] hover:bg-[rgba(16,144,90,0.12)] hover:text-[#34D399] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10905A] md:mt-0 md:w-auto lg:mt-6"
                  >
                    <MessageCircle
                      className="h-[18px] w-[18px] shrink-0"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <span>Chat on WhatsApp</span>
                  </a>
                )}
              </div>

              {SITE_CONFIG.socials.some((s) => Boolean(s.href)) && (
                <div className="mt-3 flex flex-wrap items-center gap-1">
                  {SITE_CONFIG.socials.filter((s) => Boolean(s.href)).map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="-ml-3 inline-flex h-11 w-11 items-center justify-center rounded-full text-white/[0.72] transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <MessageCircle className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* 4 equal link columns (cols 5-12 on desktop; 4 cols on tablet; 2 cols on mobile) */}
            <nav
              aria-label="Footer navigation"
              className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 text-left md:grid-cols-4 md:gap-x-8 lg:col-span-8 lg:mt-0 lg:gap-x-8 xl:gap-x-12 items-start"
            >
              {/* Column 1: Shop (cols 5-6) */}
              <div className="min-w-0">
                <h2 className="flex h-6 items-center text-[11px] font-semibold uppercase tracking-[0.08em] text-[#34D399] leading-none">
                  Shop
                </h2>
                <ul className="mt-5 flex flex-col gap-0 md:gap-[10px]">
                  {[
                    { label: 'All collections', to: '/collections' },
                    { label: 'All products', to: '/collections/all' },
                    { label: 'Interview Prep', to: '/collections/interview-prep' },
                    { label: 'Resume and CV', to: '/collections/resume-and-cv' },
                    { label: 'Career Roadmaps', to: '/collections/career-roadmaps' },
                    { label: 'Bundles', to: '/collections/bundles' },
                    { label: 'Pricing', to: '/pricing' },
                  ].map((item) => (
                    <li key={item.to} className="leading-[1.5]">
                      <Link
                        to={item.to}
                        className="footer-link min-h-[44px] md:min-h-0"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 2: Help (cols 7-8) */}
              <div className="min-w-0">
                <h2 className="flex h-6 items-center text-[11px] font-semibold uppercase tracking-[0.08em] text-[#34D399] leading-none">
                  Help
                </h2>
                <ul className="mt-5 flex flex-col gap-0 md:gap-[10px]">
                  {[
                    { label: 'FAQ', to: '/faq' },
                    { label: 'Contact', to: '/contact' },
                    { label: 'How it works', to: '/how-it-works' },
                    { label: 'Free sample', to: '/free-sample' },
                  ].map((item) => (
                    <li key={item.to} className="leading-[1.5]">
                      <Link
                        to={item.to}
                        className="footer-link min-h-[44px] md:min-h-0"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 3: Company (cols 9-10) */}
              <div className="min-w-0">
                <h2 className="flex h-6 items-center text-[11px] font-semibold uppercase tracking-[0.08em] text-[#34D399] leading-none">
                  Company
                </h2>
                <ul className="mt-5 flex flex-col gap-0 md:gap-[10px]">
                  <li className="leading-[1.5]">
                    <Link
                      to="/about"
                      className="footer-link min-h-[44px] md:min-h-0"
                    >
                      About
                    </Link>
                  </li>
                  <li className="leading-[1.5]">
                    <Link
                      to="/about#vision"
                      className="footer-link min-h-[44px] md:min-h-0"
                    >
                      Our vision
                    </Link>
                  </li>
                  {showReviews && (
                    <li className="leading-[1.5]">
                      <Link
                        to="/reviews"
                        className="footer-link min-h-[44px] md:min-h-0"
                      >
                        Reviews
                      </Link>
                    </li>
                  )}
                  <li className="leading-[1.5]">
                    <Link
                      to="/request"
                      className="footer-link min-h-[44px] md:min-h-0"
                    >
                      Make a request
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 4: Legal (cols 11-12) */}
              <div className="min-w-0">
                <h2 className="flex h-6 items-center text-[11px] font-semibold uppercase tracking-[0.08em] text-[#34D399] leading-none">
                  Legal
                </h2>
                <ul className="mt-5 flex flex-col gap-0 md:gap-[10px]">
                  {[
                    { label: 'All policies', to: '/policies' },
                    { label: 'Terms', to: '/policies/terms' },
                    { label: 'Privacy', to: '/policies/privacy' },
                    { label: 'Refund policy', to: '/policies/refund-and-cancellation' },
                    { label: 'Delivery policy', to: '/policies/delivery' },
                    { label: 'Grievance redressal', to: '/policies/grievance-redressal' },
                    { label: 'Licence', to: '/policies/license' },
                    { label: 'Disclaimer', to: '/policies/disclaimer' },
                  ].map((item) => (
                    <li key={item.to} className="leading-[1.5]">
                      <Link
                        to={item.to}
                        className="footer-link min-h-[44px] md:min-h-0"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </nav>
          </div>

          {/* ROW 2: Hairline + 40px space — Payments note (cols 1-4) + 4 business details aligned under link columns (cols 5-12) */}
          <div className="mt-12 flex flex-col border-t border-white/12 pt-10 lg:grid lg:grid-cols-12 lg:gap-x-8 xl:gap-x-12 lg:items-start">
            {/* Business details: directly under Shop/Help/Company/Legal on desktop, 2x2 on tablet, stacked 16px on mobile */}
            <dl className="order-1 grid grid-cols-1 gap-y-4 text-left md:grid-cols-2 md:gap-x-8 md:gap-y-6 lg:order-2 lg:col-span-8 lg:grid-cols-4 lg:gap-x-8 xl:gap-x-12 items-start">
              <div className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#34D399] leading-[1.2] lg:whitespace-nowrap">
                  Registered business
                </dt>
                <dd className="mt-1.5 text-[14px] leading-[1.6] text-white/[0.72]">
                  {SITE_CONFIG.business.registeredName},{' '}
                  <span className="tabular-nums">{SITE_CONFIG.business.gstin}</span>
                </dd>
              </div>

              <div className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#34D399] leading-[1.2] lg:whitespace-nowrap">
                  Office address
                </dt>
                <dd className="mt-1.5 text-[14px] leading-[1.6] text-white/[0.72]">
                  {SITE_CONFIG.business.address}
                </dd>
              </div>

              <div className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#34D399] leading-[1.2] lg:whitespace-nowrap">
                  Phone
                </dt>
                <dd className="mt-1.5 text-[14px] leading-[1.6] text-white/[0.72]">
                  <a
                    href={`tel:${SITE_CONFIG.business.phoneDisplay.replace(/[^\d+]/g, '')}`}
                    className="footer-link !text-[14px] !leading-[1.6] min-h-[44px] tabular-nums md:min-h-0"
                  >
                    {SITE_CONFIG.business.phoneDisplay}
                  </a>
                </dd>
              </div>

              <div className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#34D399] leading-[1.2] lg:whitespace-nowrap">
                  Email
                </dt>
                <dd className="mt-1.5 text-[14px] leading-[1.6] text-white/[0.72]">
                  <a
                    href={`mailto:${SITE_CONFIG.business.email}`}
                    className="footer-link !text-[14px] !leading-[1.6] min-h-[44px] md:min-h-0"
                  >
                    <span>
                      {SITE_CONFIG.business.email.includes('@') ? (
                        <>
                          {SITE_CONFIG.business.email.split('@')[0]}@<wbr />
                          {SITE_CONFIG.business.email.split('@').slice(1).join('@')}
                        </>
                      ) : (
                        SITE_CONFIG.business.email
                      )}
                    </span>
                  </a>
                </dd>
              </div>
            </dl>

            {/* Payments note: cols 1-4 left-aligned with logo edge on desktop, below business details on tablet/mobile */}
            <p className="order-2 mt-6 text-left text-[13px] leading-[1.6] text-white/[0.72] lg:order-1 lg:col-span-4 lg:mt-0">
              Payments by UPI, cards and net banking via {SITE_CONFIG.paymentGatewayName}.
            </p>
          </div>

          {/* GIANT EDGE-TO-EDGE SVG WORDMARK (permanent core footer element — unchanged) */}
          <FooterWordmarkSvg label={SITE_BRAND_LABEL} prefersReduced={prefersReduced} />

          {/* BOTTOM BAR — 24px above, 32px footer bottom padding, stacked on mobile */}
          <div className="flex flex-col items-start gap-4 pt-6 pb-8 md:flex-row md:items-center md:justify-between">
            <p className="shrink-0 text-[14px] leading-[1.5] text-white/[0.72]">
              © {new Date().getFullYear()} {SITE_BRAND_LABEL}
            </p>

            <button
              type="button"
              aria-label="Back to top"
              onClick={() => window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/[0.72] transition-colors hover:border-[#34D399] hover:bg-white/5 hover:text-white md:h-10 md:w-10"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>

      <QuietCookieNotice />
      <CheckoutModal
        open={Boolean(checkoutProductId)}
        productId={checkoutProductId}
        onClose={() => setCheckoutProductId(null)}
      />
    </div>
    </CheckoutContext.Provider>
  );
}
