import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Layout } from './components/layout/Layout';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const CollectionsIndexPage = lazy(() =>
  import('./pages/CollectionsPages').then((m) => ({ default: m.CollectionsIndexPage }))
);
const CollectionPage = lazy(() =>
  import('./pages/CollectionsPages').then((m) => ({ default: m.CollectionPage }))
);
const ProductPage = lazy(() =>
  import('./pages/ProductPage').then((m) => ({ default: m.ProductPage }))
);
const PricingPage = lazy(() =>
  import('./pages/LearnPages').then((m) => ({ default: m.PricingPage }))
);
const HowItWorksPage = lazy(() =>
  import('./pages/LearnPages').then((m) => ({ default: m.HowItWorksPage }))
);
const FreeSamplePage = lazy(() =>
  import('./pages/LearnPages').then((m) => ({ default: m.FreeSamplePage }))
);
const AboutPage = lazy(() =>
  import('./pages/LearnPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/LearnPages').then((m) => ({ default: m.ContactPage }))
);
const ReviewsPage = lazy(() =>
  import('./pages/LearnPages').then((m) => ({ default: m.ReviewsPage }))
);
const FaqPage = lazy(() => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const PoliciesHubPage = lazy(() =>
  import('./pages/PolicyPages').then((m) => ({ default: m.PoliciesHubPage }))
);
const PolicyDetailPage = lazy(() =>
  import('./pages/PolicyPages').then((m) => ({ default: m.PolicyDetailPage }))
);
const CheckoutSuccessPage = lazy(() =>
  import('./pages/CheckoutPages').then((m) => ({ default: m.CheckoutSuccessPage }))
);
const CheckoutFailedPage = lazy(() =>
  import('./pages/CheckoutPages').then((m) => ({ default: m.CheckoutFailedPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const RequestPage = lazy(() =>
  import('./pages/RequestPage').then((m) => ({ default: m.RequestPage }))
);
const AdminRequestsPage = lazy(() =>
  import('./pages/AdminRequestsPage').then((m) => ({ default: m.AdminRequestsPage }))
);

function PageLoader() {
  return (
    <div className="min-h-[65vh] bg-white pt-32" aria-busy="true" aria-label="Loading page">
      <div className="container-shell space-y-4">
        <div className="h-3 w-24 rounded bg-[#E8F5EE]" />
        <div className="h-10 w-2/3 max-w-lg rounded bg-[#E8F5EE]" />
        <div className="h-4 w-1/2 max-w-md rounded bg-[#F7FAF8]" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Layout>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Home & Shop */}
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<Navigate to="/collections/all" replace />} />
              <Route path="/collections" element={<CollectionsIndexPage />} />
              <Route path="/collections/all" element={<CollectionPage forcedSlug="all" />} />
              <Route path="/collections/:slug" element={<CollectionPage />} />
              <Route
                path="/products/fresher-interview-question-bank"
                element={<ProductPage />}
              />
              <Route path="/products/:slug" element={<ProductPage />} />
              <Route path="/pricing" element={<PricingPage />} />

              {/* Learn & Trust */}
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/free-sample" element={<FreeSamplePage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/request" element={<RequestPage />} />
              <Route path="/admin" element={<Navigate to="/admin/requests" replace />} />
              <Route path="/admin/requests" element={<AdminRequestsPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />

              {/* Checkout Flow (noindex) */}
              <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
              <Route path="/checkout/failed" element={<CheckoutFailedPage />} />

              {/* Policies */}
              <Route path="/policies" element={<PoliciesHubPage />} />
              <Route
                path="/policies/refund"
                element={<Navigate to="/policies/refund-and-cancellation" replace />}
              />
              <Route path="/policies/:slug" element={<PolicyDetailPage />} />

              {/* Branded 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </MotionConfig>
  );
}
