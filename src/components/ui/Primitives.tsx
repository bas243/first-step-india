import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { SITE_BRAND_LABEL } from '../../config/site';

/* Signature brand wordmark with small folded-corner emerald motif */
export function BrandWordmark({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="20"
        height="22"
        viewBox="0 0 20 22"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M2.5 3.5C2.5 2.12 3.62 1 5 1H12.5L17.5 6V18.5C17.5 19.88 16.38 21 15 21H5C3.62 21 2.5 19.88 2.5 18.5V3.5Z"
          fill={dark ? '#FFFFFF' : '#0B3D2E'}
        />
        <path
          d="M12.5 1V4.5C12.5 5.33 13.17 6 14 6H17.5L12.5 1Z"
          fill={dark ? '#34D399' : '#10905A'}
        />
      </svg>
      <span
        className={`font-display text-[1.12rem] font-bold tracking-tight ${
          dark ? 'text-white' : 'text-[#0F1F1A]'
        }`}
      >
        {SITE_BRAND_LABEL}
      </span>
    </span>
  );
}

/* Scroll reveal helper (fires once at 15% visible, transform + opacity only) */
export function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* Primary Amber Buy Button (single magnetic instance allowed on Hero) */
interface PrimaryBuyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  loading?: boolean;
  magnetic?: boolean;
}

export function PrimaryBuyButton({
  label,
  loading = false,
  magnetic = false,
  className = '',
  onClick,
  ...rest
}: PrimaryBuyButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const prefersReduced = useReducedMotion();

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!magnetic || prefersReduced || e.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = Math.max(-6, Math.min(6, (e.clientX - (rect.left + rect.width / 2)) * 0.14));
    const dy = Math.max(-5, Math.min(5, (e.clientY - (rect.top + rect.height / 2)) * 0.14));
    setOffset({ x: dx, y: dy });
  };

  const onLeave = () => setOffset({ x: 0, y: 0 });

  return (
    <button
      ref={ref}
      type="button"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={onClick}
      disabled={loading || rest.disabled}
      className={`group btn-primary ${className}`}
      style={
        magnetic && !prefersReduced
          ? {
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
              transition:
                offset.x === 0 && offset.y === 0
                  ? 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease'
                  : 'transform 70ms linear, background-color 150ms ease',
            }
          : undefined
      }
      {...rest}
    >
      <span>{loading ? 'Opening secure payment' : label}</span>
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      )}
    </button>
  );
}

/* Animated Success Tick */
export function SuccessTick({ size = 56 }: { size?: number }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-full bg-[#10905A] text-white"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        className="h-3/5 w-3/5"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path className="tick-path" d="M8 18.5 L15 25.5 L28 11" />
      </svg>
    </span>
  );
}

/* Static CSS book cover illustration (used for non-WebGL slots and fallbacks) */
export function EditorialBookArt({
  compact = false,
  className = '',
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`question-card-dark relative mx-auto flex flex-col justify-between overflow-hidden text-white ${
        compact ? 'w-[220px] h-[296px] p-5' : 'w-[280px] sm:w-[320px] h-[380px] sm:h-[420px] p-7'
      } ${className}`}
      style={{
        background: 'linear-gradient(155deg, #106046 0%, #0b3d2e 55%, #07291f 100%)',
        boxShadow: '0 28px 54px -22px rgba(7, 41, 31, 0.52)',
      }}
    >
      <div>
        <p className="type-label text-emerald-300">{SITE_BRAND_LABEL}</p>
        <p className="mt-1 text-xs text-emerald-100/75">79+ page PDF edition</p>
        <div className="mt-4 h-[2px] w-8 bg-emerald-300/70" />
      </div>

      <div>
        <p
          className={`font-display font-bold leading-[1.06] text-white ${
            compact ? 'text-2xl' : 'text-3xl sm:text-[2.2rem]'
          }`}
        >
          Interview
          <br />
          Mastery
          <br />
          <span className="text-emerald-200">Book</span>
        </p>
        <p className={`mt-3 leading-relaxed text-emerald-50/80 ${compact ? 'text-xs' : 'text-sm'}`}>
          265 questions with sample answers, 5 frameworks, 30 GD topics &amp; 14-day plan.
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-white/15 pt-3 text-[11px] text-emerald-100/75">
        <span>Any field · Any industry</span>
        <span className="tabular-nums">Freshers</span>
      </div>
    </div>
  );
}

export function TrustCheckRow({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5 text-sm text-[#0F1F1A]">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10905A]" strokeWidth={1.75} aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
