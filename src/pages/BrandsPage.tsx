import React, { useState } from 'react';
import { ALL_BRANDS, BRAND_ECOSYSTEMS } from '../data/tvRepairData';
import { PhosphorIcon } from '../components/PhosphorIcon';
import { Card3D } from '../components/Card3D';

interface BrandsPageProps {
  initialBrand?: string;
  onNavigate: (path: string, prefill?: { brand?: string; service?: string }) => void;
}

export const BrandsPage: React.FC<BrandsPageProps> = ({ initialBrand, onNavigate }) => {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(initialBrand || 'Samsung');

  const filtered = ALL_BRANDS.filter((b) =>
    b.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="wix-container pt-14 pb-20 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-[780px] space-y-4">
          <div className="text-[15px] font-medium text-[#166aea]">36 Supported Brands</div>
          <h1 className="text-[44px] md:text-[72px]">Every TV Brand Serviced in Lucknow</h1>
          <p className="text-[18px] text-[#514b3d]">
            Genuine power boards, LED backlight arrays, and Smart TV firmware support across all 36 popular television brands.
          </p>
        </div>

        <div className="relative w-full md:w-[320px]">
          <span className="absolute left-4 top-1/2 -translate-y-1/2">
            <PhosphorIcon name="MagnifyingGlass" size={24} className="text-[#166aea]" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter 36 brands..."
            aria-label="Filter supported TV brands"
            className="w-full h-[54px] pl-12 pr-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] placeholder:text-[#514b3d] focus:outline-none focus:border-[#166aea]"
          />
        </div>
      </div>

      {/* Selected Brand Highlight Banner */}
      <Card3D className="wix-card p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-[#f6f9ff]">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-[#000000] flex items-center justify-center shrink-0">
            <PhosphorIcon name="TelevisionSimple" size={32} className="text-[#ffffff]" />
          </div>
          <div>
            <div className="text-[14px] text-[#166aea] font-medium">Selected Brand</div>
            <div className="text-[28px] font-medium text-[#000000] font-display">
              {selected} Doorstep TV Repair
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/contact', { brand: selected })}
          className="wix-btn-primary"
        >
          <span>Book {selected} Technician</span>
          <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
        </button>
      </Card3D>

      {/* All 36 Brands Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-5">
        {filtered.map((brand) => {
          const active = brand === selected;
          return (
            <button
              key={brand}
              type="button"
              onClick={() => setSelected(brand)}
              className={`p-5 border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-[#000000] border-[#000000] text-[#ffffff]'
                  : 'bg-white border-[#d2ddf3] text-[#000000] hover:border-[#166aea]'
              }`}
            >
              <div className="text-[17px] font-semibold">{brand}</div>
              <div className={`text-[13px] mt-1 ${active ? 'text-[#d2ddf3]' : 'text-[#514b3d]'}`}>
                Out-of-warranty
              </div>
            </button>
          );
        })}
      </div>

      {/* Brand Ecosystems */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-4">
        {BRAND_ECOSYSTEMS.map((eco) => (
          <Card3D key={eco.group} className="wix-card p-7 space-y-2">
            <h3 className="text-[20px] font-medium">{eco.group}</h3>
            <p className="text-[15px] text-[#514b3d]">{eco.specialty}</p>
            <div className="text-[14px] font-medium text-[#166aea] pt-2">{eco.brands.join(' · ')}</div>
          </Card3D>
        ))}
      </div>
    </div>
  );
};
