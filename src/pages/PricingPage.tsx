import React, { useState } from 'react';
import { BUSINESS_INFO, FAQS } from '../data/tvRepairData';
import { BusinessSettings } from '../types';
import { PhosphorIcon } from '../components/PhosphorIcon';
import { Card3D } from '../components/Card3D';

interface PricingPageProps {
  settings: BusinessSettings;
  onNavigate: (path: string) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ settings, onNavigate }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="wix-container pt-14 pb-20 space-y-16">
      <div className="max-w-[820px] space-y-4">
        <div className="text-[15px] font-medium text-[#166aea]">Transparent Lucknow Pricing</div>
        <h1 className="text-[44px] md:text-[72px]">
          Simple Rs {settings.visitCharge} visit &amp; Rs {settings.partServiceCharge} part pricing.
        </h1>
        <p className="text-[18px] text-[#514b3d]">
          No surprise technician guesswork. You approve the exact repair quote after on-site inspection before any work begins.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card3D className="wix-card p-10 flex flex-col justify-between space-y-8">
          <div className="space-y-3">
            <div className="text-[14px] font-medium text-[#166aea]">Step 01 · Doorstep Checkup</div>
            <div className="text-[54px] font-normal text-[#000000] tabular-nums leading-none font-display">
              Rs {settings.visitCharge}
            </div>
            <h2 className="text-[28px] font-medium pt-1">Home Visit Charge</h2>
            <p className="text-[16px] text-[#514b3d]">
              Covers technician travel anywhere across Lucknow, power rail testing, backlight check, and a written fault quote.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="wix-btn-primary w-full"
          >
            <span>Book Rs {settings.visitCharge} Visit</span>
            <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
          </button>
        </Card3D>

        <Card3D className="wix-card p-10 flex flex-col justify-between space-y-8 bg-[#f6f9ff]">
          <div className="space-y-3">
            <div className="text-[14px] font-medium text-[#166aea]">Step 02 · Approved Part Swap</div>
            <div className="text-[54px] font-normal text-[#000000] tabular-nums leading-none font-display">
              Rs {settings.partServiceCharge}
            </div>
            <h2 className="text-[28px] font-medium pt-1">Part Replacement Service Charge</h2>
            <p className="text-[16px] text-[#514b3d]">
              Applied only when a component or board must be replaced (+ exact spare price approved upfront). Covered by our {settings.warrantyDays} warranty.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="wix-btn-outline w-full"
          >
            <span>Schedule Repair</span>
            <PhosphorIcon name="ArrowRight" size={24} className="text-current" />
          </button>
        </Card3D>
      </div>

      {/* Out of Warranty Notice */}
      <div className="p-7 bg-[#f6f9ff] border border-[#d2ddf3] flex items-start gap-4">
        <PhosphorIcon name="ShieldCheck" size={32} className="text-[#166aea] shrink-0 mt-0.5" />
        <div>
          <h3 className="text-[18px] font-medium">Out-of-Warranty Specialist Policy</h3>
          <p className="text-[16px] text-[#514b3d] mt-1">{BUSINESS_INFO.policyNotice}</p>
        </div>
      </div>

      {/* Included Guarantees */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[
          'Customer approves quote before work',
          `${settings.warrantyDays} warranty on labour & parts`,
          `${settings.responseTime} average Lucknow arrival`,
          'Zero extra travel fees in Lucknow',
          'Honest advice on cracked panels',
          'Live online complaint tracking',
        ].map((item) => (
          <Card3D key={item} className="wix-card p-6 flex items-center gap-3.5 text-[16px] font-medium text-[#000000]">
            <PhosphorIcon name="CheckCircle" size={24} className="text-[#166aea] shrink-0" />
            <span>{item}</span>
          </Card3D>
        ))}
      </div>

      {/* 10 FAQs */}
      <div className="space-y-6">
        <div className="max-w-[700px] space-y-2">
          <h2 className="text-[36px] md:text-[52px]">Frequently asked questions</h2>
          <p className="text-[16px] text-[#514b3d]">10 direct answers about visits, warranty, brands, and timings.</p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="wix-card overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-6 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-[18px] font-medium text-[#000000]">{faq.q}</span>
                  <PhosphorIcon name={isOpen ? 'Minus' : 'Plus'} size={24} className="text-[#166aea] shrink-0" />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 pt-2 border-t border-[#d2ddf3] text-[16px] text-[#514b3d]">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
