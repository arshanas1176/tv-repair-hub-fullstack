import React, { useState } from 'react';
import { PhosphorIcon } from './PhosphorIcon';
import { Card3D } from './Card3D';

interface BookingStepsSectionProps {
  visitCharge: number;
  warrantyDays: string;
  responseTime: string;
  onStartBooking?: () => void;
  compact?: boolean;
}

export const BookingStepsSection: React.FC<BookingStepsSectionProps> = ({
  visitCharge,
  warrantyDays,
  responseTime,
  onStartBooking,
  compact = false,
}) => {
  const [activeStep, setActiveStep] = useState<number>(1);

  const steps = [
    {
      step: '01',
      icon: 'TelevisionSimple' as const,
      meta: '30 sec · Free Guide',
      title: 'Inspect TV Fault & Brand',
      desc: 'Check symptoms in our 3D TV parts breakdown or pick your fault across 36 brands.',
      detail:
        'Knowing whether the screen has no light, no power, or HDMI signal issues helps our technician pack matching spare boards.',
    },
    {
      step: '02',
      icon: 'CalendarCheck' as const,
      meta: 'Under 60 sec · Instant ID',
      title: 'Submit Complaint Form',
      desc: 'Enter your name, mobile number, and Lucknow locality to receive a live TVR Ticket ID.',
      detail:
        'No advance payment needed online. Your Ticket ID lets you track New, Contacted, In Progress, and Completed status live.',
    },
    {
      step: '03',
      icon: 'ClockCountdown' as const,
      meta: `${responseTime} · Rs ${visitCharge}`,
      title: 'Doorstep Inspection Visit',
      desc: 'A Balaganj field engineer arrives with multimeter, optical tester, and spare strips.',
      detail:
        'Flat Rs ' +
        visitCharge +
        ' covers home travel anywhere in Lucknow and complete power/backlight diagnosis before any quote.',
    },
    {
      step: '04',
      icon: 'ShieldCheck' as const,
      meta: `Same Day · ${warrantyDays}`,
      title: 'Approve Quote & Repair',
      desc: 'Work begins only after your written quote approval, backed by a full warranty.',
      detail:
        '85% of TVs are restored right inside your home on the first visit with covered labour and replacement parts.',
    },
  ];

  const activeData = steps[activeStep];
  const progressPct = ((activeStep + 1) / steps.length) * 100;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-[760px] space-y-2.5">
          <div className="text-[15px] font-medium text-[#166aea]">
            Step-by-Step Doorstep Guide
          </div>
          <h2 className={compact ? 'text-[32px] md:text-[44px]' : ''}>
            How to book your TV repair in 4 steps
          </h2>
          <p className="text-[#514b3d]">
            Select any step below to see timings, inspection pricing, and how your complaint ticket moves from dispatch to repair.
          </p>
        </div>
        {onStartBooking && (
          <button type="button" onClick={onStartBooking} className="wix-btn-primary">
            <span>Start Booking Now</span>
            <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
          </button>
        )}
      </div>

      {/* Connected Interactive Step Timeline Bar (Desktop) */}
      <div className="hidden lg:block px-8 pt-2">
        <div className="relative h-[3px] bg-[#d2ddf3]">
          <div
            className="absolute inset-y-0 left-0 bg-[#166aea] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
          <div className="relative flex justify-between -top-[17px]">
            {steps.map((item, idx) => {
              const passed = idx <= activeStep;
              const isCurr = idx === activeStep;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  aria-label={`Select Step ${item.step}: ${item.title}`}
                  className={`w-9 h-9 font-mono text-[13px] font-semibold border transition-all duration-200 cursor-pointer flex items-center justify-center ${
                    isCurr
                      ? 'bg-[#166aea] text-[#ffffff] border-[#166aea] scale-110 shadow-md'
                      : passed
                      ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                      : 'bg-white text-[#000000] border-[#d2ddf3] hover:border-[#166aea]'
                  }`}
                >
                  {item.step}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4 Interactive 3D Step Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
        {steps.map((item, idx) => {
          const isCurr = activeStep === idx;
          return (
            <Card3D
              key={item.step}
              depth="deep"
              onClick={() => setActiveStep(idx)}
              className={`wix-card wix-step-card wix-3d-shine p-7 flex flex-col justify-between space-y-5 cursor-pointer transition-colors ${
                isCurr ? 'border-[#166aea] bg-[#f6f9ff]' : 'bg-white'
              }`}
            >
              <div className="space-y-4 card-3d-depth">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-12 h-12 border flex items-center justify-center transition-colors ${
                      isCurr
                        ? 'bg-[#166aea] border-[#166aea]'
                        : 'bg-[#eef4ff] border-[#d2ddf3]'
                    }`}
                  >
                    <PhosphorIcon
                      name={item.icon}
                      size={24}
                      className={isCurr ? 'text-[#ffffff]' : 'text-[#166aea]'}
                    />
                  </div>
                  <span className="text-[12px] font-mono font-semibold text-[#166aea] bg-white border border-[#d2ddf3] px-2.5 py-1">
                    STEP {item.step}
                  </span>
                </div>

                <div>
                  <div className="text-[13px] font-medium text-[#166aea]">{item.meta}</div>
                  <h3 className="text-[21px] font-medium text-[#000000] mt-1">{item.title}</h3>
                  <p className="text-[15px] text-[#514b3d] mt-2">{item.desc}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#d2ddf3] flex items-center justify-between text-[13px] font-medium">
                <span className={isCurr ? 'text-[#166aea]' : 'text-[#514b3d]'}>
                  {isCurr ? 'Selected Step' : 'Tap to inspect'}
                </span>
                <PhosphorIcon
                  name="ArrowRight"
                  size={18}
                  className={isCurr ? 'text-[#166aea]' : 'text-[#514b3d]'}
                />
              </div>
            </Card3D>
          );
        })}
      </div>

      {/* Active Step Deep-Dive Strip */}
      <div className="border border-[#d2ddf3] bg-[#f6f9ff] px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 max-w-[820px]">
          <div className="px-3 py-1 bg-[#000000] text-[#ffffff] font-mono text-[13px] font-semibold shrink-0 mt-0.5">
            STEP {activeData.step}
          </div>
          <div>
            <div className="text-[16px] font-semibold text-[#000000]">
              {activeData.title} ({activeData.meta})
            </div>
            <p className="text-[15px] text-[#514b3d] mt-0.5">{activeData.detail}</p>
          </div>
        </div>
        {onStartBooking && (
          <button
            type="button"
            onClick={onStartBooking}
            className="wix-btn-outline shrink-0"
          >
            <span>Jump to Complaint Form</span>
            <PhosphorIcon name="ArrowRight" size={20} className="text-current" />
          </button>
        )}
      </div>
    </div>
  );
};
