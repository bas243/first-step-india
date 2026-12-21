import { lazy, Suspense, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { readDeviceHints, shouldUseStatic3DFallback } from '../utils/device';

const NotFoundCard3D = lazy(() =>
  import('../components/three/NotFoundCard3D').then((m) => ({
    default: m.NotFoundCard3D,
  }))
);

function CssFallbackCard() {
  return (
    <div className="question-card mx-auto flex h-full w-full max-w-[340px] flex-col justify-between bg-white p-7 text-left">
      <p className="type-label text-[#10905A]">Status · 404</p>
      <div>
        <p className="font-display text-3xl font-bold text-[#0F1F1A]">Not shortlisted</p>
        <div className="mt-3 h-1 w-12 bg-[#10905A]" />
      </div>
      <p className="text-xs text-[#5B6B64]">
        We checked every folder twice — this page didn’t turn up.
      </p>
    </div>
  );
}

export function NotFoundPage() {
  const useStatic3D = useMemo(() => shouldUseStatic3DFallback(readDeviceHints()), []);

  return (
    <div className="bg-[#F7FAF8] pt-32 pb-24 min-h-[82vh] flex items-center">
      <div className="container-shell max-w-2xl text-center">
        <div className="mx-auto h-[220px] w-full max-w-[380px] sm:h-[250px]">
          {useStatic3D ? (
            <CssFallbackCard />
          ) : (
            <Suspense fallback={<CssFallbackCard />}>
              <NotFoundCard3D />
            </Suspense>
          )}
        </div>

        <h1 className="type-h1 mt-8 text-[#0F1F1A]">
          This page didn’t get shortlisted.
        </h1>
        <p className="mx-auto mt-3 max-w-[44ch] text-base text-[#5B6B64]">
          The link may be old or mistyped. Head back home or browse our interview prep guides instead.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to="/" className="btn-primary">
            <span>Back home</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/collections" className="btn-secondary">
            Browse collections
          </Link>
        </div>

        <p className="mt-6 text-xs text-[#5B6B64]">
          Looking for something specific we don&apos;t have yet?{' '}
          <Link to="/request" className="font-semibold text-[#0B3D2E] underline underline-offset-2 hover:text-[#10905A]">
            Tell us what you need.
          </Link>
        </p>
      </div>
    </div>
  );
}
