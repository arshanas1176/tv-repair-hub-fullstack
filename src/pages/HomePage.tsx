import React, { useState } from 'react';
import {
  ALL_BRANDS,
  BRAND_ECOSYSTEMS,
  BUSINESS_INFO,
  FAQS,
  LUCKNOW_AREAS,
  SERVICES,
} from '../data/tvRepairData';
import {
  BookingRecord,
  BusinessSettings,
  GalleryItemRecord,
  ReviewRecord,
} from '../types';
import { PhosphorIcon } from '../components/PhosphorIcon';
import { Card3D } from '../components/Card3D';
import { TvParts3DViewer } from '../components/TvParts3DViewer';
import { LucknowServiceMap } from '../components/LucknowServiceMap';
import { BookingStepsSection } from '../components/BookingStepsSection';

interface HomePageProps {
  settings: BusinessSettings;
  reviews: ReviewRecord[];
  gallery: GalleryItemRecord[];
  onNavigate: (path: string, prefill?: { brand?: string; service?: string }) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  settings,
  reviews,
  gallery,
  onNavigate,
}) => {
  const [ticketQuery, setTicketQuery] = useState('TVR-7821');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Embedded Complaint & Booking Form state on HomePage
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('Balaganj');
  const [brand, setBrand] = useState('Samsung');
  const [serviceTitle, setServiceTitle] = useState(SERVICES[0].title);
  const [faultNote, setFaultNote] = useState('');
  const [outOfWarrantyConfirmed, setOutOfWarrantyConfirmed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [createdTicket, setCreatedTicket] = useState<BookingRecord | null>(null);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate(`/track?id=${encodeURIComponent(ticketQuery.trim() || 'TVR-7821')}`);
  };

  const handleHomeComplaintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !faultNote.trim()) {
      setFormError('Please enter your name, mobile number, and TV issue.');
      return;
    }
    if (!outOfWarrantyConfirmed) {
      setFormError('Please confirm your TV is out of manufacturer warranty.');
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          area,
          brand,
          serviceTitle,
          faultNote: faultNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit complaint.');
      }
      setCreatedTicket(data as BookingRecord);
      setCustomerName('');
      setPhone('');
      setFaultNote('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMapAreaSelect = (locName: string) => {
    const matched =
      LUCKNOW_AREAS.find((a) => locName.toLowerCase().includes(a.toLowerCase())) || 'Balaganj';
    setArea(matched);
    document.getElementById('complaint-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="pb-8">
      {/* 1. Wix Hero */}
      <section className="relative overflow-hidden pt-16 md:pt-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[1100px] h-[420px] rounded-full blur-[120px] opacity-25"
          style={{
            background: 'radial-gradient(circle, #166aea 0%, #d2ddf3 50%, transparent 80%)',
          }}
        />

        <div className="wix-container relative z-10 text-center space-y-8">
          <div className="text-[16px] font-medium text-[#514b3d]">
            {BUSINESS_INFO.name} · Lucknow Doorstep Care · {settings.responseTime} Arrival
          </div>

          <h1 className="max-w-[1280px] mx-auto">
            Create clear viewing with Lucknow doorstep TV repair.
          </h1>

          <p className="text-[18px] md:text-[20px] text-[#514b3d] max-w-[740px] mx-auto">
            Trusted home inspection across Lucknow for LED, QLED, OLED, and Smart TVs. Flat Rs {settings.visitCharge} home visit, Rs {settings.partServiceCharge} part replacement service fee, and a {settings.warrantyDays} warranty.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href="#complaint-form"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('complaint-form')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="wix-btn-primary"
            >
              <span>Book Rs {settings.visitCharge} Home Visit</span>
              <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
            </a>
            <a
              href="#tv-3d-viewer"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('tv-3d-viewer')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="wix-btn-outline"
            >
              <span>Explore 3D TV Parts</span>
              <PhosphorIcon name="Cpu" size={24} className="text-current" />
            </a>
          </div>

          {/* 2 Big Numbers */}
          <div className="grid grid-cols-2 max-w-[680px] mx-auto gap-5 pt-4">
            <Card3D depth="deep" className="wix-card wix-3d-shine p-6 text-center">
              <div className="card-3d-depth">
                <div className="text-[44px] md:text-[56px] font-normal tracking-tight text-[#000000] tabular-nums leading-none font-display">
                  {settings.tvsRepaired}
                </div>
                <div className="text-[15px] text-[#514b3d] mt-2">TVs Repaired in Lucknow</div>
              </div>
            </Card3D>
            <Card3D depth="deep" className="wix-card wix-3d-shine p-6 text-center">
              <div className="card-3d-depth">
                <div className="text-[44px] md:text-[56px] font-normal tracking-tight text-[#166aea] tabular-nums leading-none font-display">
                  {settings.yearsInLucknow}
                </div>
                <div className="text-[15px] text-[#514b3d] mt-2">
                  Years Serving Balaganj &amp; Beyond
                </div>
              </div>
            </Card3D>
          </div>

          {/* Large 3D Floating Hero Visual */}
          <div className="pt-8">
            <div className="wix-float-3d max-w-[1160px] mx-auto border border-[#d2ddf3] shadow-2xl bg-white p-2">
              <img
                src="/images/workshop-hero.jpg"
                alt="TV Repair Hub display optical testing bench"
                referrerPolicy="no-referrer"
                className="w-full aspect-[16/9] max-h-[540px] object-cover"
              />
            </div>
          </div>
        </div>

        {/* Continuous Scrolling Showcase Row of All 36 Brands (Same-Tab Navigation) */}
        <div className="mt-14 overflow-hidden border-y border-[#d2ddf3] py-5 bg-[#f7f9fe]">
          <div className="wix-marquee-track gap-5 px-5">
            {[...ALL_BRANDS, ...ALL_BRANDS].map((brandName, idx) => (
              <a
                key={`${brandName}-${idx}`}
                href={`/brands?brand=${encodeURIComponent(brandName)}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/brands', { brand: brandName });
                }}
                className="px-7 py-3 bg-white border border-[#d2ddf3] hover:border-[#166aea] hover:text-[#166aea] text-[16px] font-medium text-[#000000] whitespace-nowrap transition-colors"
              >
                {brandName}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Content: Doorstep Diagnostics */}
      <section className="wix-section-space">
        <div className="relative overflow-hidden border-y border-[#d2ddf3] py-24 md:py-32 bg-gradient-to-br from-[#ffffff] via-[#eef4ff] to-[#d2ddf3]/60">
          <div className="wix-container relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <h2>Doorstep diagnostics, as fast as thinking</h2>
              <p className="text-[18px] text-[#514b3d] max-w-[660px]">
                Skip carrying delicate 43-inch to 75-inch screens through Lucknow traffic. Our Balaganj field engineers inspect and restore 85% of TVs right at home in {settings.responseTime}.
              </p>
              <div>
                <a
                  href="/services"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/services');
                  }}
                  className="wix-btn-primary"
                >
                  <span>Explore All 9 Services</span>
                  <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
                </a>
              </div>
              <p className="text-[15px] text-[#514b3d]">{BUSINESS_INFO.policyNotice}</p>
            </div>

            <div className="lg:col-span-5">
              <Card3D depth="deep" className="wix-card wix-3d-shine p-8 space-y-5">
                <div className="flex items-center gap-3 card-3d-depth">
                  <PhosphorIcon name="ClockCountdown" size={32} className="text-[#166aea]" />
                  <div>
                    <div className="text-[14px] text-[#514b3d]">Average Arrival</div>
                    <div className="text-[24px] font-medium text-[#000000]">
                      {settings.responseTime}
                    </div>
                  </div>
                </div>
                <div className="border-t border-[#d2ddf3] pt-4 space-y-2 text-[16px] text-[#514b3d]">
                  <div>· Home inspection charge: Rs {settings.visitCharge} flat</div>
                  <div>
                    · Part replacement fee: Rs {settings.partServiceCharge} (if part swapped)
                  </div>
                  <div>· Included warranty: {settings.warrantyDays} parts &amp; labour</div>
                </div>
              </Card3D>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Interactive Three.js 3D TV Parts Breakdown Viewer */}
      <section id="tv-3d-viewer" className="wix-container wix-section-space space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-[780px] space-y-3">
            <div className="text-[15px] font-medium text-[#166aea]">Interactive 3D TV Teardown</div>
            <h2>Inspect internal TV components before booking</h2>
            <p className="text-[#514b3d]">
              Slide the layers apart, orbit 360°, and click the LED backlights, SMPS power supply, or Smart motherboard to see common faults and repairs.
            </p>
          </div>
        </div>

        <TvParts3DViewer onBookPart={(svc) => onNavigate('/contact', { service: svc })} />
      </section>

      {/* 4. Interactive 4-Step Booking Timeline */}
      <section id="booking-steps" className="wix-container wix-section-space">
        <BookingStepsSection
          visitCharge={settings.visitCharge}
          warrantyDays={settings.warrantyDays}
          responseTime={settings.responseTime}
          onStartBooking={() =>
            document.getElementById('complaint-form')?.scrollIntoView({ behavior: 'smooth' })
          }
        />
      </section>

      {/* 5. Features: Solutions for every TV fault */}
      <section className="wix-container wix-section-space space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-[740px] space-y-3">
            <h2>Solutions for every TV fault</h2>
            <p className="text-[#514b3d]">
              Select any repair specialty below to view its full dedicated fault guide and upfront pricing.
            </p>
          </div>
          <a
            href="/services"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/services');
            }}
            className="wix-btn-primary"
          >
            <span>View All 9 Services</span>
            <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5">
            <Card3D depth="deep" className="wix-card wix-3d-shine overflow-hidden">
              <img
                src="/images/board-precision.jpg"
                alt="Precision motherboard inspection on anti-static workbench"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/5] object-cover"
              />
            </Card3D>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {SERVICES.slice(0, 7).map((svc) => (
              <Card3D
                key={svc.slug}
                href={`/services/${svc.slug}`}
                onNavigate={onNavigate}
                depth="medium"
                className="wix-card wix-3d-shine p-6"
              >
                <div className="flex items-center justify-between gap-5 card-3d-depth">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#eef4ff] border border-[#d2ddf3] flex items-center justify-center shrink-0">
                      <PhosphorIcon name={svc.icon} size={32} className="text-[#166aea]" />
                    </div>
                    <div>
                      <h3 className="text-[20px] font-medium text-[#000000]">{svc.title}</h3>
                      <p className="text-[15px] text-[#514b3d] mt-0.5">{svc.shortText}</p>
                    </div>
                  </div>
                  <PhosphorIcon name="ArrowRight" size={24} className="text-[#166aea] shrink-0" />
                </div>
              </Card3D>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Content: 36 TV brands serviced right at home */}
      <section className="wix-container wix-section-space space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <h2>36 TV brands serviced right at home</h2>
            <p className="text-[#514b3d] max-w-[660px]">
              Genuine power rails, matched LED backlight strips, and Android/webOS/Tizen firmware support across 7 major brand ecosystems.
            </p>
            <a
              href="/brands"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/brands');
              }}
              className="wix-btn-primary"
            >
              <span>Browse 36 Brands</span>
              <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
            </a>
          </div>
          <div className="lg:col-span-5">
            <Card3D depth="deep" className="wix-card wix-3d-shine overflow-hidden">
              <img
                src="/images/technician-home.jpg"
                alt="Technician testing Smart TV in Lucknow residence"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
            </Card3D>
          </div>
        </div>

        {/* 7 Items in 7 Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-5">
          {BRAND_ECOSYSTEMS.map((eco) => (
            <Card3D
              key={eco.group}
              href={`/brands?brand=${encodeURIComponent(eco.brands[0])}`}
              onNavigate={onNavigate}
              depth="medium"
              className="wix-card wix-3d-shine p-5 flex flex-col justify-between"
            >
              <div className="space-y-2 card-3d-depth">
                <PhosphorIcon name="TelevisionSimple" size={24} className="text-[#166aea]" />
                <div className="text-[16px] font-semibold text-[#000000]">{eco.group}</div>
                <div className="text-[13px] text-[#514b3d]">{eco.brands.join(', ')}</div>
              </div>
              <div className="pt-4 text-[13px] font-medium text-[#166aea]">View brand</div>
            </Card3D>
          ))}
        </div>
      </section>

      {/* 7. Radical Pricing Clarity */}
      <section className="wix-container wix-section-space">
        <div className="border border-[#d2ddf3] bg-gradient-to-r from-[#f6f9ff] via-[#ffffff] to-[#eef4ff] p-10 md:p-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-[780px]">
            <h2>Radical pricing clarity, remarkably simple</h2>
            <p className="text-[#514b3d]">
              Flat Rs {settings.visitCharge} inspection fee anywhere in Lucknow. Rs {settings.partServiceCharge} part replacement fee only when replacing parts. {BUSINESS_INFO.policyNotice}
            </p>
          </div>
          <a
            href="/pricing"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/pricing');
            }}
            className="wix-btn-primary"
          >
            <span>
              See Rs {settings.visitCharge} &amp; Rs {settings.partServiceCharge} Rates
            </span>
            <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
          </a>
        </div>
      </section>

      {/* 8. Lucknow-grade precision */}
      <section className="wix-container wix-section-space space-y-8">
        <h2>Lucknow-grade precision</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: 'ClockCountdown' as const,
              title: `${settings.responseTime} Arrival`,
              desc: 'Fast dispatch from Balaganj across Gomti Nagar, Aliganj, Indira Nagar, and Chowk.',
              href: '/contact',
            },
            {
              icon: 'Receipt' as const,
              title: `Rs ${settings.visitCharge} Visit Fee`,
              desc: 'Includes full power, backlight, and display diagnosis before quoting.',
              href: '/pricing',
            },
            {
              icon: 'ShieldCheck' as const,
              title: `${settings.warrantyDays} Warranty`,
              desc: 'Covers both technician labour and installed replacement parts.',
              href: '/pricing',
            },
            {
              icon: 'Wrench' as const,
              title: 'Out-of-Warranty Only',
              desc: 'Protects active brand warranties so you never lose manufacturer coverage.',
              href: '/services',
            },
          ].map((card) => (
            <Card3D
              key={card.title}
              href={card.href}
              onNavigate={onNavigate}
              depth="deep"
              className="wix-card wix-3d-shine p-7 space-y-4"
            >
              <div className="card-3d-depth space-y-3">
                <PhosphorIcon name={card.icon} size={32} className="text-[#166aea]" />
                <h3 className="text-[22px] font-medium text-[#000000]">{card.title}</h3>
                <p className="text-[15px] text-[#514b3d]">{card.desc}</p>
              </div>
            </Card3D>
          ))}
        </div>
      </section>

      {/* 9. 10 Clear FAQs */}
      <section className="wix-container wix-section-space space-y-10">
        <div className="text-center max-w-[780px] mx-auto space-y-4">
          <div className="text-[15px] font-medium text-[#166aea]">10 Clear Answers</div>
          <h2>Everything Lucknow families ask before booking.</h2>
          <div className="pt-1">
            <a
              href="/pricing"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/pricing');
              }}
              className="wix-btn-primary"
            >
              <span>Full Pricing &amp; FAQs</span>
              <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
            </a>
          </div>
        </div>

        <div className="max-w-[1040px] mx-auto space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="wix-card overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-7 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-[18px] font-medium text-[#000000]">
                    {String(idx + 1).padStart(2, '0')}. {faq.q}
                  </span>
                  <PhosphorIcon
                    name={isOpen ? 'Minus' : 'Plus'}
                    size={24}
                    className="text-[#166aea] shrink-0"
                  />
                </button>
                {isOpen && (
                  <div className="px-7 pb-6 pt-2 border-t border-[#d2ddf3] text-[16px] text-[#514b3d]">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. Customer Reviews */}
      <section className="wix-container wix-section-space space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-[740px] space-y-3">
            <h2>Build on a reputation Lucknow homes trust</h2>
            <p className="text-[#514b3d]">
              Verified household reviews and repaired TV photos stored live in our database.
            </p>
          </div>
          <a
            href="/reviews"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/reviews');
            }}
            className="wix-btn-primary"
          >
            <span>Add Review &amp; TV Photo</span>
            <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
          </a>
        </div>

        <div className="space-y-4">
          {reviews.slice(0, 4).map((rev) => (
            <Card3D
              key={rev.id}
              href="/reviews"
              onNavigate={onNavigate}
              depth="subtle"
              className="wix-card wix-3d-shine p-7"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4 max-w-[900px]">
                  {rev.photoUrl && (
                    <img
                      src={rev.photoUrl}
                      alt={`${rev.brand} customer review`}
                      referrerPolicy="no-referrer"
                      className="w-20 h-16 object-cover border border-[#d2ddf3] shrink-0 hidden sm:block"
                    />
                  )}
                  <div className="space-y-1.5">
                    <div className="text-[14px] font-medium text-[#166aea]">
                      {rev.customerName} · {rev.locality}, Lucknow · {rev.brand}
                    </div>
                    <h3 className="text-[20px] font-medium text-[#000000]">{rev.title}</h3>
                    <p className="text-[16px] text-[#514b3d]">“{rev.comment}”</p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-2 text-[18px] font-semibold text-[#000000] shrink-0">
                  <PhosphorIcon name="Star" size={24} className="text-[#166aea]" />
                  <span>{rev.rating}.0 / 5</span>
                </div>
              </div>
            </Card3D>
          ))}
        </div>
      </section>

      {/* 11. Track Ticket CTA */}
      <section className="wix-container wix-section-space">
        <div className="border border-[#d2ddf3] bg-[#f6f9ff] p-10 md:p-16 text-center space-y-6">
          <h2>Track your TV repair ticket in seconds</h2>
          <p className="text-[#514b3d] max-w-[680px] mx-auto">
            Enter your Ticket ID (try TVR-7821, TVR-7814, or TVR-7809) to inspect live progress across New, Contacted, In Progress, and Completed stages.
          </p>
          <form
            onSubmit={handleTrackSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-[560px] mx-auto pt-2"
          >
            <input
              type="text"
              value={ticketQuery}
              onChange={(e) => setTicketQuery(e.target.value)}
              placeholder="Enter Ticket ID (e.g. TVR-7821)"
              aria-label="Complaint Ticket ID"
              className="flex-1 h-[54px] px-5 bg-white border border-[#d2ddf3] text-[16px] font-mono text-[#000000] focus:outline-none focus:border-[#166aea]"
            />
            <button type="submit" className="wix-btn-primary">
              <span>Track Ticket</span>
              <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
            </button>
          </form>
        </div>
      </section>

      {/* 12. Gallery: Photos & Videos (Admin-curated, Visible to All) */}
      <section className="wix-container wix-section-space space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-[740px] space-y-3">
            <h2>Spot the fault, inspect real repairs</h2>
            <p className="text-[#514b3d]">
              Real LED, OLED, motherboard repair photos and workshop videos curated by our Balaganj team.
            </p>
          </div>
          <a
            href="/gallery"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/gallery');
            }}
            className="wix-btn-primary"
          >
            <span>Open Full Gallery</span>
            <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {gallery.slice(0, 6).map((item) => {
            const isVideo =
              item.mediaType === 'video' || /\.(mp4|webm|mov)(\?.*)?$/i.test(item.imageUrl);
            return (
              <Card3D
                key={item.id}
                href="/gallery"
                onNavigate={onNavigate}
                depth="deep"
                className="wix-card wix-3d-shine overflow-hidden"
              >
                {isVideo ? (
                  <video
                    src={item.imageUrl}
                    controls
                    playsInline
                    preload="metadata"
                    onClick={(e) => e.stopPropagation()}
                    className="w-full aspect-[16/10] object-cover bg-black border-b border-[#d2ddf3]"
                  />
                ) : (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[16/10] object-cover border-b border-[#d2ddf3]"
                  />
                )}
                <div className="p-6 flex items-center justify-between gap-4 card-3d-depth">
                  <div>
                    <div className="text-[14px] font-medium text-[#166aea]">
                      {isVideo ? 'VIDEO' : 'PHOTO'} · {item.category} · {item.locality}, Lucknow ·{' '}
                      {item.brand}
                    </div>
                    <h3 className="text-[20px] font-medium text-[#000000] mt-1">{item.title}</h3>
                    <p className="text-[15px] text-[#514b3d] mt-1">{item.caption}</p>
                  </div>
                  <PhosphorIcon name="ArrowRight" size={24} className="text-[#000000] shrink-0" />
                </div>
              </Card3D>
            );
          })}
        </div>
      </section>

      {/* 13. Verified Complaint & Booking Form + Live Google Maps Lucknow Coverage */}
      <section id="complaint-form" className="wix-container wix-section-space space-y-10">
        <div className="max-w-[820px] space-y-3">
          <div className="text-[15px] font-medium text-[#166aea]">
            Online Complaint Desk &amp; Lucknow Map
          </div>
          <h2>Log your TV complaint right here</h2>
          <p className="text-[#514b3d]">
            Submit your doorstep repair request for an instant Ticket ID, or click any Lucknow neighborhood on Google Maps to check arrival speed from our Balaganj center.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Embedded Complaint Form */}
          <div className="lg:col-span-6 wix-card p-8 md:p-10">
            {createdTicket ? (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <PhosphorIcon name="CheckCircle" size={32} className="text-[#166aea]" />
                  <h3 className="text-[28px] font-medium">
                    Complaint Registered — {createdTicket.id}
                  </h3>
                </div>
                <p className="text-[16px] text-[#514b3d]">
                  Balaganj dispatch received your request for{' '}
                  <span className="font-semibold text-[#000000]">{createdTicket.brand}</span> (
                  {createdTicket.serviceTitle}) in{' '}
                  <span className="font-semibold text-[#000000]">{createdTicket.area}</span>.
                </p>
                <div className="grid grid-cols-3 gap-4 border-y border-[#d2ddf3] py-4 text-[15px]">
                  <div>
                    <div className="text-[#514b3d]">Ticket ID</div>
                    <div className="font-mono font-semibold text-[#166aea] mt-1">
                      {createdTicket.id}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#514b3d]">Status</div>
                    <div className="font-semibold text-[#000000] mt-1">{createdTicket.status}</div>
                  </div>
                  <div>
                    <div className="text-[#514b3d]">Visit Fee</div>
                    <div className="font-semibold text-[#000000] mt-1 tabular-nums">
                      Rs {settings.visitCharge}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/track?id=${createdTicket.id}`)}
                    className="wix-btn-primary"
                  >
                    <span>Track Ticket Live</span>
                    <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreatedTicket(null)}
                    className="wix-btn-outline"
                  >
                    Submit Another Complaint
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleHomeComplaintSubmit} className="space-y-4">
                <div className="border-b border-[#d2ddf3] pb-4">
                  <h3 className="text-[26px] font-medium">Book Doorstep Inspection</h3>
                  <p className="text-[15px] text-[#514b3d] mt-1">
                    {BUSINESS_INFO.phoneMain} · {BUSINESS_INFO.phoneAlt} · {settings.timings}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[14px] font-medium text-[#514b3d] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Rohit Tiwari"
                      className="w-full h-[50px] px-4 bg-white border border-[#d2ddf3] text-[15px] text-[#000000] focus:outline-none focus:border-[#166aea]"
                    />
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#514b3d] mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98390 XXXXX"
                      className="w-full h-[50px] px-4 bg-white border border-[#d2ddf3] text-[15px] text-[#000000] focus:outline-none focus:border-[#166aea]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[14px] font-medium text-[#514b3d] mb-1">
                      Locality
                    </label>
                    <select
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full h-[50px] px-3 bg-white border border-[#d2ddf3] text-[15px] text-[#000000] focus:outline-none focus:border-[#166aea]"
                    >
                      {LUCKNOW_AREAS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#514b3d] mb-1">
                      TV Brand
                    </label>
                    <select
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      className="w-full h-[50px] px-3 bg-white border border-[#d2ddf3] text-[15px] text-[#000000] focus:outline-none focus:border-[#166aea]"
                    >
                      {ALL_BRANDS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[14px] font-medium text-[#514b3d] mb-1">
                      Fault Type
                    </label>
                    <select
                      value={serviceTitle}
                      onChange={(e) => setServiceTitle(e.target.value)}
                      className="w-full h-[50px] px-3 bg-white border border-[#d2ddf3] text-[15px] text-[#000000] focus:outline-none focus:border-[#166aea]"
                    >
                      {SERVICES.map((svc) => (
                        <option key={svc.slug} value={svc.title}>
                          {svc.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[14px] font-medium text-[#514b3d] mb-1">
                    Fault Description
                  </label>
                  <textarea
                    rows={3}
                    value={faultNote}
                    onChange={(e) => setFaultNote(e.target.value)}
                    placeholder="Tell us the TV screen size and problem (no display, sound only, blinking light)..."
                    className="w-full p-4 bg-white border border-[#d2ddf3] text-[15px] text-[#000000] focus:outline-none focus:border-[#166aea]"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-[14px] text-[#514b3d] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={outOfWarrantyConfirmed}
                    onChange={(e) => setOutOfWarrantyConfirmed(e.target.checked)}
                    className="mt-1 accent-[#166aea]"
                  />
                  <span>{BUSINESS_INFO.policyNotice}</span>
                </label>

                {formError && <p className="text-[15px] text-[#000000] font-medium">{formError}</p>}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <a
                    href={BUSINESS_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[15px] font-medium text-[#166aea] hover:underline"
                  >
                    <PhosphorIcon name="WhatsappLogo" size={24} className="text-[#166aea]" />
                    <span>Or Message on WhatsApp</span>
                  </a>
                  <button type="submit" disabled={submitting} className="wix-btn-primary">
                    <span>{submitting ? 'Logging Ticket...' : 'Submit Complaint'}</span>
                    <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Interactive Google Maps Lucknow Coverage */}
          <div className="lg:col-span-6 space-y-4">
            <LucknowServiceMap onSelectArea={handleMapAreaSelect} />
            <div className="p-5 bg-[#f6f9ff] border border-[#d2ddf3] text-[14px] text-[#514b3d] flex items-start gap-3">
              <PhosphorIcon name="MapPin" size={24} className="text-[#166aea] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-[#000000]">Balaganj Workshop &amp; Dispatch</div>
                <div>{BUSINESS_INFO.address}</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
