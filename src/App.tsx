import React, { useEffect, useState } from 'react';
import { BUSINESS_INFO, SERVICES } from '../data/tvRepairData';
import { BusinessSettings, GalleryItemRecord, ReviewRecord } from './types';
import { RaycastShell } from './components/RaycastShell';
import { CommandLauncherModal } from './components/CommandLauncherModal';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { BrandsPage } from './pages/BrandsPage';
import { PricingPage } from './pages/PricingPage';
import { GalleryPage } from './pages/GalleryPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { TrackPage } from './pages/TrackPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

const DEFAULT_SETTINGS: BusinessSettings = {
  yearsInLucknow: BUSINESS_INFO.yearsInLucknow,
  tvsRepaired: BUSINESS_INFO.tvsRepaired,
  warrantyDays: BUSINESS_INFO.warrantyDays,
  responseTime: BUSINESS_INFO.responseTime,
  visitCharge: BUSINESS_INFO.visitCharge,
  partServiceCharge: BUSINESS_INFO.partServiceCharge,
  timings: BUSINESS_INFO.timings,
};

export default function App() {
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [locationUrl, setLocationUrl] = useState(
    () => `${window.location.pathname}${window.location.search}${window.location.hash}`
  );

  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [gallery, setGallery] = useState<GalleryItemRecord[]>([]);

  // Listen to browser back/forward navigation for seamless same-tab SPA routing
  useEffect(() => {
    const onPopState = () => {
      setLocationUrl(`${window.location.pathname}${window.location.search}${window.location.hash}`);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Listen to Google Maps Demo Key quota exceeded events
  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Load initial dynamic data from Express backend
  useEffect(() => {
    fetch('/api/bootstrap')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.settings) setSettings(data.settings);
        if (Array.isArray(data.reviews)) setReviews(data.reviews);
        if (Array.isArray(data.gallery)) setGallery(data.gallery);
      })
      .catch(() => {});
  }, []);

  // Global Cmd/Ctrl+K launcher listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setLauncherOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const urlObj = new URL(locationUrl, window.location.origin);
  const pathname = urlObj.pathname;
  const searchParams = urlObj.searchParams;
  const trackIdParam = searchParams.get('id') || undefined;
  const prefillBrand = searchParams.get('brand') || undefined;
  const prefillService = searchParams.get('service') || undefined;
  const serviceSlug = pathname.startsWith('/services/')
    ? pathname.slice('/services/'.length)
    : undefined;

  // Dynamic route-aware SEO title, description & canonical URL
  useEffect(() => {
    let pageTitle = 'TV Repair Hub – Doorstep TV Repair in Lucknow';
    let pageDesc =
      'Book same-day doorstep LED, OLED & Smart TV repair in Lucknow. Flat Rs 249 home visit, Rs 649 part fee, and a 90-day warranty across 36 brands.';

    if (pathname === '/services') {
      pageTitle = 'TV Repair Services in Lucknow – TV Repair Hub';
      pageDesc =
        'Explore 9 doorstep TV repair services in Lucknow: Display, OLED, Backlight, SMPS Power, Motherboard, Smart TV, Sound, HDMI Ports & Wall Mount.';
    } else if (serviceSlug) {
      const svc = SERVICES.find((s) => s.slug === serviceSlug);
      if (svc) {
        pageTitle = `${svc.title} in Lucknow – TV Repair Hub`;
        pageDesc = `${svc.shortText} Flat Rs ${settings.visitCharge} home visit and ${settings.warrantyDays} warranty across Lucknow.`;
      }
    } else if (pathname === '/brands') {
      pageTitle = '36 TV Brands Serviced in Lucknow – TV Repair Hub';
      pageDesc =
        'Doorstep repair across 36 TV brands in Lucknow including Samsung, LG, Sony, Mi, Redmi, OnePlus, TCL, Hisense, and Panasonic.';
    } else if (pathname === '/pricing') {
      pageTitle = 'TV Repair Pricing & FAQs – TV Repair Hub Lucknow';
      pageDesc = `Transparent Lucknow rates: Rs ${settings.visitCharge} home visit charge, Rs ${settings.partServiceCharge} part service charge, ${settings.warrantyDays} warranty.`;
    } else if (pathname === '/gallery') {
      pageTitle = 'Lucknow TV Repair Photo Gallery – TV Repair Hub';
      pageDesc =
        'Inspect real completed LED, OLED backlight, motherboard, and wall-mount installations across Lucknow neighborhoods.';
    } else if (pathname === '/reviews') {
      pageTitle = 'Customer Reviews & TV Photos – TV Repair Hub';
      pageDesc =
        'Read verified Lucknow household reviews and upload a photo of your restored TV with TV Repair Hub.';
    } else if (pathname === '/track') {
      pageTitle = 'Track TV Repair Complaint Status – TV Repair Hub';
      pageDesc =
        'Check real-time complaint ticket status across New, Contacted, In Progress, and Completed repair stages.';
    } else if (pathname === '/contact') {
      pageTitle = 'Book Doorstep TV Inspection – TV Repair Hub Lucknow';
      pageDesc =
        'Book a 30–50 minute home TV inspection anywhere in Lucknow or contact our Balaganj shop at +91 93696 52109.';
    }

    document.title = pageTitle;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', pageDesc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', pageTitle);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', pageDesc);
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', pageTitle);
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', pageDesc);

    const resolvedUrl = window.location.origin + pathname;
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', resolvedUrl);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', resolvedUrl);
  }, [pathname, serviceSlug, settings]);

  // Smooth same-tab navigation with real URL history + scroll handling
  const navigate = (nextPath: string, prefill?: { brand?: string; service?: string }) => {
    const [pathWithQuery, hashPart] = nextPath.split('#');
    const [basePath, existingQuery] = pathWithQuery.split('?');
    const params = new URLSearchParams(existingQuery || '');
    if (prefill?.brand) params.set('brand', prefill.brand);
    if (prefill?.service) params.set('service', prefill.service);
    const queryStr = params.toString();
    const targetUrl = `${basePath || '/'}${queryStr ? `?${queryStr}` : ''}${hashPart ? `#${hashPart}` : ''}`;

    window.history.pushState({}, '', targetUrl);
    setLocationUrl(targetUrl);

    if (hashPart) {
      requestAnimationFrame(() => {
        const el = document.getElementById(hashPart);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <RaycastShell
        currentPath={pathname}
        settings={settings}
        onNavigate={navigate}
        onOpenLauncher={() => setLauncherOpen(true)}
      >
        {pathname === '/' && (
          <HomePage
            settings={settings}
            reviews={reviews}
            gallery={gallery}
            onNavigate={navigate}
          />
        )}

        {(pathname === '/services' || pathname.startsWith('/services/')) && (
          <ServicesPage
            selectedSlug={serviceSlug}
            settings={settings}
            onNavigate={navigate}
          />
        )}

        {pathname === '/brands' && (
          <BrandsPage
            initialBrand={prefillBrand}
            onNavigate={navigate}
          />
        )}

        {pathname === '/pricing' && (
          <PricingPage settings={settings} onNavigate={navigate} />
        )}

        {pathname === '/gallery' && (
          <GalleryPage
            gallery={gallery}
            onNavigate={navigate}
          />
        )}

        {pathname === '/reviews' && (
          <ReviewsPage
            reviews={reviews}
            onReviewAdded={(rev) => setReviews((prev) => [rev, ...prev])}
          />
        )}

        {pathname === '/track' && (
          <TrackPage initialTicketId={trackIdParam} />
        )}

        {pathname === '/contact' && (
          <ContactPage
            settings={settings}
            prefillBrand={prefillBrand}
            prefillService={prefillService}
            onNavigate={navigate}
          />
        )}

        {pathname === '/admin' && (
          <AdminPage
            onDataChanged={({ settings: s, reviews: r, gallery: g }) => {
              setSettings(s);
              setReviews(r);
              setGallery(g);
            }}
          />
        )}

        {pathname !== '/' &&
          pathname !== '/services' &&
          !pathname.startsWith('/services/') &&
          pathname !== '/brands' &&
          pathname !== '/pricing' &&
          pathname !== '/gallery' &&
          pathname !== '/reviews' &&
          pathname !== '/track' &&
          pathname !== '/contact' &&
          pathname !== '/admin' && (
            <HomePage
              settings={settings}
              reviews={reviews}
              gallery={gallery}
              onNavigate={navigate}
            />
          )}

        <CommandLauncherModal
          isOpen={launcherOpen}
          onClose={() => setLauncherOpen(false)}
          onNavigate={navigate}
        />
      </RaycastShell>
    </>
  );
}
