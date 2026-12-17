import React, { useState } from 'react';
import { ALL_BRANDS, BUSINESS_INFO, LUCKNOW_AREAS, SERVICES } from '../data/tvRepairData';
import { BookingRecord, BusinessSettings } from '../types';
import { PhosphorIcon } from '../components/PhosphorIcon';
import { Card3D } from '../components/Card3D';
import { LucknowServiceMap } from '../components/LucknowServiceMap';
import { BookingStepsSection } from '../components/BookingStepsSection';

interface ContactPageProps {
  settings: BusinessSettings;
  prefillBrand?: string;
  prefillService?: string;
  onNavigate: (path: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  settings,
  prefillBrand,
  prefillService,
  onNavigate,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('Balaganj');
  const [brand, setBrand] = useState(prefillBrand || 'Samsung');
  const [serviceTitle, setServiceTitle] = useState(prefillService || SERVICES[0].title);
  const [faultNote, setFaultNote] = useState('');
  const [outOfWarrantyConfirmed, setOutOfWarrantyConfirmed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdTicket, setCreatedTicket] = useState<BookingRecord | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !faultNote.trim()) {
      setError('Please enter your name, mobile number, and TV issue.');
      return;
    }
    if (!outOfWarrantyConfirmed) {
      setError('Please confirm your TV is out of manufacturer warranty.');
      return;
    }

    setError('');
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
        throw new Error(data.error || 'Could not submit booking.');
      }
      setCreatedTicket(data as BookingRecord);
      setCustomerName('');
      setPhone('');
      setFaultNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectMapArea = (locName: string) => {
    const matched =
      LUCKNOW_AREAS.find((a) => locName.toLowerCase().includes(a.toLowerCase())) || 'Balaganj';
    setArea(matched);
    document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="wix-container pt-14 pb-20 space-y-14">
      <div className="max-w-[780px] space-y-4">
        <div className="text-[15px] font-medium text-[#166aea]">Lucknow Home Service Desk</div>
        <h1 className="text-[44px] md:text-[72px]">Book a Doorstep TV Inspection</h1>
        <p className="text-[18px] text-[#514b3d]">
          Submit your complaint below for an instant Ticket ID and {settings.responseTime} dispatch anywhere in Lucknow.
        </p>
      </div>

      {/* Interactive 4-Step Booking Guide */}
      <BookingStepsSection
        compact
        visitCharge={settings.visitCharge}
        warrantyDays={settings.warrantyDays}
        responseTime={settings.responseTime}
        onStartBooking={() =>
          document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' })
        }
      />

      {/* Main Complaint & Booking Form + Balaganj Center Details */}
      <div id="booking-form" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 wix-card p-8 md:p-10">
          {createdTicket ? (
            <div className="space-y-6">
              <div className="flex items-center gap-3 text-[#000000]">
                <PhosphorIcon name="CheckCircle" size={32} className="text-[#166aea]" />
                <h2 className="text-[28px] font-medium">Complaint Logged — {createdTicket.id}</h2>
              </div>
              <p className="text-[16px] text-[#514b3d]">
                Our Balaganj dispatch desk has logged your visit for{' '}
                <span className="text-[#000000] font-medium">{createdTicket.brand}</span> (
                {createdTicket.serviceTitle}) in{' '}
                <span className="text-[#000000] font-medium">{createdTicket.area}</span>.
              </p>
              <div className="grid grid-cols-3 gap-4 border-y border-[#d2ddf3] py-5 text-[15px]">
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
                  Book Another TV
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="border-b border-[#d2ddf3] pb-4">
                <h2 className="text-[26px] font-medium">Complaint &amp; Visit Request Form</h2>
                <p className="text-[15px] text-[#514b3d] mt-1">
                  Enter your phone and TV issue below for priority callback &amp; dispatch.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Anurag Verma"
                    className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
                  />
                </div>
                <div>
                  <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98390 XXXXX"
                    className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">
                    Locality
                  </label>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
                  >
                    {LUCKNOW_AREAS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">
                    TV Brand
                  </label>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
                  >
                    {ALL_BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">
                    Service
                  </label>
                  <select
                    value={serviceTitle}
                    onChange={(e) => setServiceTitle(e.target.value)}
                    className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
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
                <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">
                  Fault Description
                </label>
                <textarea
                  rows={3}
                  value={faultNote}
                  onChange={(e) => setFaultNote(e.target.value)}
                  placeholder="Describe what happens when you turn the TV on..."
                  className="w-full p-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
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

              {error && <p className="text-[15px] text-[#000000] font-medium">{error}</p>}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <span className="text-[15px] text-[#514b3d]">
                  Visit charge: Rs {settings.visitCharge} · {settings.warrantyDays} warranty
                </span>
                <button type="submit" disabled={submitting} className="wix-btn-primary">
                  <span>{submitting ? 'Booking...' : 'Submit Booking'}</span>
                  <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Contact Info 3D Card */}
        <Card3D depth="medium" className="lg:col-span-5 wix-card p-8 md:p-10 space-y-6 bg-[#f6f9ff]">
          <h2 className="text-[28px] font-medium">Balaganj Service Center</h2>

          <div className="space-y-5 text-[16px]">
            <div className="flex items-start gap-3.5">
              <PhosphorIcon name="MapPin" size={24} className="text-[#166aea] shrink-0 mt-0.5" />
              <div>
                <div className="text-[#000000] font-semibold">Shop Address</div>
                <div className="text-[#514b3d] mt-0.5">{BUSINESS_INFO.address}</div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <PhosphorIcon name="PhoneCall" size={24} className="text-[#166aea] shrink-0 mt-0.5" />
              <div>
                <div className="text-[#000000] font-semibold">Direct Phones</div>
                <div className="text-[#514b3d] mt-0.5">
                  {BUSINESS_INFO.phoneMain} (Main) · {BUSINESS_INFO.phoneAlt} (Alt)
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <PhosphorIcon
                name="EnvelopeSimple"
                size={24}
                className="text-[#166aea] shrink-0 mt-0.5"
              />
              <div>
                <div className="text-[#000000] font-semibold">Email</div>
                <div className="text-[#514b3d] mt-0.5">{BUSINESS_INFO.email}</div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <PhosphorIcon
                name="ClockCountdown"
                size={24}
                className="text-[#166aea] shrink-0 mt-0.5"
              />
              <div>
                <div className="text-[#000000] font-semibold">Visit Timings</div>
                <div className="text-[#514b3d] mt-0.5">{settings.timings}</div>
              </div>
            </div>
          </div>

          <a
            href={BUSINESS_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="wix-btn-primary w-full"
          >
            <PhosphorIcon name="WhatsappLogo" size={24} className="text-[#ffffff]" />
            <span>Chat on WhatsApp</span>
          </a>
        </Card3D>
      </div>

      {/* Live Google Maps Lucknow Service Zones & Balaganj Workshop */}
      <section className="space-y-5">
        <div className="max-w-[780px] space-y-2">
          <div className="text-[15px] font-medium text-[#166aea]">Interactive Lucknow Coverage</div>
          <h2 className="text-[32px] md:text-[44px]">Balaganj Workshop &amp; Doorstep Zones</h2>
          <p className="text-[#514b3d]">
            Click any Lucknow neighborhood pin on Google Maps to check technician arrival speed and pre-select that area in your booking form.
          </p>
        </div>

        <LucknowServiceMap onSelectArea={handleSelectMapArea} />
      </section>
    </div>
  );
};
