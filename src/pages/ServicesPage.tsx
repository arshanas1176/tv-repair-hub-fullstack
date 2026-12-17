import React from 'react';
import { BUSINESS_INFO, SERVICES } from '../data/tvRepairData';
import { BusinessSettings } from '../types';
import { PhosphorIcon } from '../components/PhosphorIcon';
import { Card3D } from '../components/Card3D';
import { TvParts3DViewer } from '../components/TvParts3DViewer';

interface ServicesPageProps {
  selectedSlug?: string;
  settings: BusinessSettings;
  onNavigate: (path: string, prefill?: { brand?: string; service?: string }) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  selectedSlug,
  settings,
  onNavigate,
}) => {
  const activeService = selectedSlug
    ? SERVICES.find((s) => s.slug === selectedSlug)
    : undefined;

  if (activeService) {
    return (
      <div className="wix-container pt-14 pb-20 space-y-12">
        <a
          href="/services"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/services');
          }}
          className="inline-flex items-center gap-2 text-[16px] font-medium text-[#514b3d] hover:text-[#166aea]"
        >
          <PhosphorIcon name="ArrowLeft" size={24} className="text-current" />
          <span>Back to all 9 services</span>
        </a>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="w-16 h-16 bg-[#eef4ff] border border-[#d2ddf3] inline-flex items-center justify-center">
              <PhosphorIcon name={activeService.icon} size={32} className="text-[#166aea]" />
            </div>

            <h1 className="text-[40px] md:text-[64px]">{activeService.title}</h1>
            <p className="text-[18px] text-[#514b3d]">{activeService.longText}</p>

            <Card3D depth="medium" className="wix-card wix-3d-shine p-8 space-y-4">
              <h3 className="text-[22px] font-medium">3 Common Faults We Fix</h3>
              <ul className="space-y-3">
                {activeService.faults.map((fault) => (
                  <li key={fault} className="flex items-center gap-3 text-[17px] text-[#000000]">
                    <PhosphorIcon name="CheckCircle" size={24} className="text-[#166aea] shrink-0" />
                    <span>{fault}</span>
                  </li>
                ))}
              </ul>
            </Card3D>

            <div className="p-6 bg-[#f6f9ff] border border-[#d2ddf3] flex items-start gap-3 text-[15px] text-[#514b3d]">
              <PhosphorIcon name="ShieldCheck" size={24} className="text-[#166aea] shrink-0 mt-0.5" />
              <span>{BUSINESS_INFO.policyNotice}</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card3D depth="medium" className="wix-card p-8 space-y-6">
              <h3 className="text-[22px] font-medium">Doorstep Rates &amp; Coverage</h3>
              <div className="space-y-4 border-y border-[#d2ddf3] py-5 text-[16px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#514b3d]">Home Inspection Charge</span>
                  <span className="font-semibold text-[#000000] tabular-nums">
                    Rs {settings.visitCharge}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#514b3d]">Part Replacement Service</span>
                  <span className="font-semibold text-[#000000] tabular-nums">
                    Rs {settings.partServiceCharge}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#514b3d]">Repair Warranty</span>
                  <span className="font-semibold text-[#166aea]">{settings.warrantyDays}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#514b3d]">Lucknow Arrival</span>
                  <span className="font-semibold text-[#000000]">{settings.responseTime}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('/contact', { service: activeService.title })}
                className="wix-btn-primary w-full"
              >
                <span>Book {activeService.title}</span>
                <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
              </button>
            </Card3D>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wix-container pt-14 pb-20 space-y-16">
      <div className="max-w-[820px] space-y-4">
        <div className="text-[15px] font-medium text-[#166aea]">9 Specialist Repair Categories</div>
        <h1 className="text-[44px] md:text-[72px]">TV Repair Services in Lucknow</h1>
        <p className="text-[18px] text-[#514b3d]">
          Select any service card below to inspect its full fault guide, common symptoms, and upfront doorstep rates.
        </p>
        <div className="p-5 bg-[#f6f9ff] border border-[#d2ddf3] text-[15px] text-[#514b3d]">
          {BUSINESS_INFO.policyNotice}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {SERVICES.map((svc) => (
          <Card3D
            key={svc.slug}
            href={`/services/${svc.slug}`}
            onNavigate={onNavigate}
            depth="deep"
            className="wix-card wix-3d-shine p-7 flex flex-col justify-between"
          >
            <div className="card-3d-depth">
              <div className="w-14 h-14 bg-[#eef4ff] border border-[#d2ddf3] inline-flex items-center justify-center mb-5">
                <PhosphorIcon name={svc.icon} size={32} className="text-[#166aea]" />
              </div>
              <h2 className="text-[26px] font-medium">{svc.title}</h2>
              <p className="text-[16px] text-[#514b3d] mt-2">{svc.shortText}</p>
              <ul className="mt-4 space-y-1.5 text-[14px] text-[#514b3d]">
                {svc.faults.map((f) => (
                  <li key={f}>· {f}</li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-[#d2ddf3] flex items-center justify-between text-[15px] font-medium text-[#166aea]">
              <span>View service details</span>
              <PhosphorIcon name="ArrowRight" size={24} className="text-[#166aea]" />
            </div>
          </Card3D>
        ))}
      </div>

      {/* Interactive 3D Internal TV Parts Breakdown */}
      <section className="space-y-6 pt-4">
        <div className="max-w-[780px] space-y-3">
          <div className="text-[15px] font-medium text-[#166aea]">Interactive Hardware Explorer</div>
          <h2 className="text-[36px] md:text-[52px]">Inspect Internal TV Parts in 3D</h2>
          <p className="text-[#514b3d]">
            Rotate, zoom, and separate internal layers—LED backlights, SMPS power supply board, T-Con, and Smart motherboard—before booking your visit.
          </p>
        </div>

        <TvParts3DViewer onBookPart={(svc) => onNavigate('/contact', { service: svc })} />
      </section>
    </div>
  );
};
