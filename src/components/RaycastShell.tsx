import React, { useState } from 'react';
import { BUSINESS_INFO } from '../data/tvRepairData';
import { BusinessSettings } from '../types';
import { PhosphorIcon } from './PhosphorIcon';

interface RaycastShellProps {
  currentPath: string;
  settings: BusinessSettings;
  onNavigate: (path: string, prefill?: { brand?: string; service?: string }) => void;
  onOpenLauncher: () => void;
  children: React.ReactNode;
}

// 8 concise top-level navigation links (same-tab routing, Zero Admin links)
const TOP_NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Services', path: '/services' },
  { label: 'Brands', path: '/brands' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Reviews', path: '/reviews' },
  { label: 'Track', path: '/track' },
  { label: 'Contact', path: '/contact' },
];

export const RaycastShell: React.FC<RaycastShellProps> = ({
  currentPath,
  settings,
  onNavigate,
  onOpenLauncher,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#ffffff] text-[#000000]">
      {/* Wix Navigation Bar: Wordmark, 8 Same-Tab Links, 1 Filled 54px Pill Button */}
      <header className="sticky top-0 z-40 bg-[#ffffff]/95 backdrop-blur-md border-b border-[#d2ddf3]">
        <div className="wix-container h-20 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="flex items-center gap-3 text-[20px] font-bold tracking-tight text-[#000000] whitespace-nowrap shrink-0 font-display"
          >
            <span className="w-9 h-9 bg-[#000000] flex items-center justify-center">
              <PhosphorIcon name="TelevisionSimple" size={20} className="text-[#ffffff]" />
            </span>
            <span>{BUSINESS_INFO.name}</span>
          </a>

          <nav className="hidden xl:flex items-center gap-6" aria-label="Primary navigation">
            {TOP_NAV_LINKS.map((item) => {
              const active =
                item.path === '/' ? currentPath === '/' : currentPath.startsWith(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className={`text-[16px] font-normal whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-[#166aea] font-medium underline decoration-[#166aea] decoration-2 underline-offset-8'
                      : 'text-[#514b3d] hover:text-[#166aea]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenLauncher}
              aria-label="Quick search"
              className="hidden sm:inline-flex items-center justify-center w-11 h-11 border border-[#d2ddf3] bg-white text-[#514b3d] hover:text-[#166aea] hover:border-[#166aea] cursor-pointer transition-colors"
            >
              <PhosphorIcon name="MagnifyingGlass" size={20} className="text-current" />
            </button>

            <a
              href="/contact"
              onClick={(e) => handleLinkClick(e, '/contact')}
              className="wix-btn-primary hidden sm:inline-flex"
            >
              Book Visit
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="xl:hidden p-2.5 bg-white border border-[#d2ddf3] text-[#000000] cursor-pointer"
            >
              <PhosphorIcon name={mobileOpen ? 'X' : 'List'} size={24} className="text-[#000000]" />
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="xl:hidden border-t border-[#d2ddf3] bg-[#ffffff] px-5 py-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {TOP_NAV_LINKS.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className="py-2.5 px-3 text-[15px] font-medium bg-white border border-[#d2ddf3] text-[#000000] hover:border-[#166aea]"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <a
              href="/contact"
              onClick={(e) => handleLinkClick(e, '/contact')}
              className="wix-btn-primary w-full"
            >
              Book Home Visit
            </a>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Editorial Footer with same-tab internal navigation & zero Admin links */}
      <footer className="bg-[#ffffff] border-t border-[#d2ddf3] mt-28">
        <div className="wix-container py-20 space-y-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-4">
              <div className="text-[16px] font-semibold text-[#000000]">TV Repair Services</div>
              <ul className="space-y-2.5 text-[16px] text-[#514b3d]">
                <li>
                  <a
                    href="/services/display-panel-repair"
                    onClick={(e) => handleLinkClick(e, '/services/display-panel-repair')}
                    className="hover:text-[#166aea]"
                  >
                    Display &amp; Panel Repair
                  </a>
                </li>
                <li>
                  <a
                    href="/services/oled-plasma-tv-repair"
                    onClick={(e) => handleLinkClick(e, '/services/oled-plasma-tv-repair')}
                    className="hover:text-[#166aea]"
                  >
                    OLED &amp; Plasma TV Repair
                  </a>
                </li>
                <li>
                  <a
                    href="/services/backlight-repair"
                    onClick={(e) => handleLinkClick(e, '/services/backlight-repair')}
                    className="hover:text-[#166aea]"
                  >
                    Backlight LED Repair
                  </a>
                </li>
                <li>
                  <a
                    href="/services/motherboard-repair"
                    onClick={(e) => handleLinkClick(e, '/services/motherboard-repair')}
                    className="hover:text-[#166aea]"
                  >
                    Motherboard &amp; Smart TV
                  </a>
                </li>
                <li>
                  <a
                    href="/services"
                    onClick={(e) => handleLinkClick(e, '/services')}
                    className="text-[#166aea] font-medium hover:underline"
                  >
                    All 9 Services
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <div className="text-[16px] font-semibold text-[#000000]">Brands &amp; Gallery</div>
              <ul className="space-y-2.5 text-[16px] text-[#514b3d]">
                <li>
                  <a
                    href="/brands"
                    onClick={(e) => handleLinkClick(e, '/brands')}
                    className="hover:text-[#166aea]"
                  >
                    36 Supported TV Brands
                  </a>
                </li>
                <li>
                  <a
                    href="/gallery"
                    onClick={(e) => handleLinkClick(e, '/gallery')}
                    className="hover:text-[#166aea]"
                  >
                    Repair Photo Gallery &amp; Upload
                  </a>
                </li>
                <li>
                  <a
                    href="/reviews"
                    onClick={(e) => handleLinkClick(e, '/reviews')}
                    className="hover:text-[#166aea]"
                  >
                    Customer Reviews &amp; Photo Upload
                  </a>
                </li>
                <li>
                  <a
                    href="/brands?brand=Samsung"
                    onClick={(e) => handleLinkClick(e, '/brands?brand=Samsung')}
                    className="hover:text-[#166aea]"
                  >
                    Samsung, LG &amp; Sony Care
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <div className="text-[16px] font-semibold text-[#000000]">Pricing &amp; Tracking</div>
              <ul className="space-y-2.5 text-[16px] text-[#514b3d]">
                <li>
                  <a
                    href="/pricing"
                    onClick={(e) => handleLinkClick(e, '/pricing')}
                    className="hover:text-[#166aea]"
                  >
                    Rs {settings.visitCharge} Visit · Rs {settings.partServiceCharge} Part Fee
                  </a>
                </li>
                <li>
                  <a
                    href="/track"
                    onClick={(e) => handleLinkClick(e, '/track')}
                    className="hover:text-[#166aea]"
                  >
                    Track Complaint Ticket
                  </a>
                </li>
                <li>
                  <a
                    href="/contact"
                    onClick={(e) => handleLinkClick(e, '/contact')}
                    className="hover:text-[#166aea]"
                  >
                    Complaint &amp; Booking Form
                  </a>
                </li>
                <li>
                  <a
                    href={BUSINESS_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#166aea]"
                  >
                    WhatsApp Support Desk
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <div className="text-[16px] font-semibold text-[#000000]">Balaganj Hub · Lucknow</div>
              <ul className="space-y-2.5 text-[16px] text-[#514b3d]">
                <li>{BUSINESS_INFO.address}</li>
                <li>
                  <a
                    href={`tel:${BUSINESS_INFO.phoneMain.replace(/\s+/g, '')}`}
                    className="text-[#000000] font-medium hover:text-[#166aea]"
                  >
                    {BUSINESS_INFO.phoneMain}
                  </a>
                  {' · '}
                  <a
                    href={`tel:${BUSINESS_INFO.phoneAlt.replace(/\s+/g, '')}`}
                    className="hover:text-[#166aea]"
                  >
                    {BUSINESS_INFO.phoneAlt}
                  </a>
                </li>
                <li>{BUSINESS_INFO.email}</li>
                <li>{settings.timings}</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-[#d2ddf3] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[14px] text-[#514b3d]">
            <div>
              © {new Date().getFullYear()} {BUSINESS_INFO.name} ({BUSINESS_INFO.domain}). {BUSINESS_INFO.policyNotice}
            </div>
            <div className="text-[#000000] font-medium whitespace-nowrap">
              {settings.warrantyDays} Warranty · {settings.responseTime} Arrival
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
