import React, { useEffect, useState } from 'react';
import { ALL_BRANDS, SERVICES } from '../data/tvRepairData';
import { PhosphorIcon } from './PhosphorIcon';

interface CommandLauncherModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (path: string, prefill?: { brand?: string; service?: string }) => void;
}

export const CommandLauncherModal: React.FC<CommandLauncherModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const pages = [
    { label: 'Home Overview & 3D Viewer', path: '/', icon: 'TelevisionSimple' as const },
    { label: 'All 9 Repair Services', path: '/services', icon: 'Wrench' as const },
    { label: '36 Supported TV Brands', path: '/brands', icon: 'Monitor' as const },
    { label: 'Pricing & 10 FAQs', path: '/pricing', icon: 'Receipt' as const },
    { label: 'Repair Gallery & Upload Photo', path: '/gallery', icon: 'Images' as const },
    { label: 'Customer Reviews & Photo Upload', path: '/reviews', icon: 'ChatTeardropText' as const },
    { label: 'Track Complaint Ticket', path: '/track', icon: 'ClockCountdown' as const },
    { label: 'Complaint Form & Book Home Visit', path: '/contact', icon: 'CalendarCheck' as const },
  ].filter((p) => !q || p.label.toLowerCase().includes(q));

  const matchedServices = SERVICES.filter(
    (s) => !q || s.title.toLowerCase().includes(q) || s.shortText.toLowerCase().includes(q)
  ).slice(0, 5);

  const matchedBrands = ALL_BRANDS.filter((b) => !q || b.toLowerCase().includes(q)).slice(0, 8);

  const goTo = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onClose();
    onNavigate?.(path);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div onClick={onClose} className="fixed inset-0 bg-black/45 backdrop-blur-xs" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick navigation search"
        className="relative z-10 w-full max-w-[660px] bg-white border border-[#d2ddf3] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-5 h-16 border-b border-[#d2ddf3]">
          <PhosphorIcon name="MagnifyingGlass" size={24} className="text-[#166aea] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search TV services, 36 brands, pricing, or track..."
            className="w-full bg-transparent text-[16px] text-[#000000] placeholder:text-[#514b3d] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="p-2 text-[#514b3d] hover:text-[#000000] cursor-pointer"
          >
            <PhosphorIcon name="X" size={20} className="text-current" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-4 space-y-4">
          {pages.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[13px] font-medium text-[#514b3d]">Pages</div>
              <div className="space-y-1">
                {pages.map((p) => (
                  <a
                    key={p.path}
                    href={p.path}
                    onClick={(e) => goTo(e, p.path)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-[#f4f7fd] text-[15px] font-medium text-[#000000] transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <PhosphorIcon name={p.icon} size={24} className="text-[#166aea]" />
                      <span>{p.label}</span>
                    </span>
                    <PhosphorIcon name="ArrowRight" size={18} className="text-[#514b3d]" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {matchedServices.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[13px] font-medium text-[#514b3d]">Services</div>
              <div className="space-y-1">
                {matchedServices.map((s) => (
                  <a
                    key={s.slug}
                    href={`/services/${s.slug}`}
                    onClick={(e) => goTo(e, `/services/${s.slug}`)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-[#f4f7fd] text-[15px] text-[#000000] transition-colors"
                  >
                    <span>{s.title}</span>
                    <span className="text-[13px] text-[#166aea]">View</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {matchedBrands.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[13px] font-medium text-[#514b3d]">Quick Book Brand</div>
              <div className="flex flex-wrap gap-2 px-3 py-1.5">
                {matchedBrands.map((brand) => (
                  <a
                    key={brand}
                    href={`/contact?brand=${encodeURIComponent(brand)}`}
                    onClick={(e) => goTo(e, `/contact?brand=${encodeURIComponent(brand)}`)}
                    className="px-3 py-1.5 bg-white border border-[#d2ddf3] hover:border-[#166aea] text-[14px] font-medium text-[#000000]"
                  >
                    {brand}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
