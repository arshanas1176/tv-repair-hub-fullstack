import React, { useState } from 'react';
import { GalleryItemRecord } from '../types';
import { PhosphorIcon } from '../components/PhosphorIcon';
import { Card3D } from '../components/Card3D';

interface GalleryPageProps {
  gallery: GalleryItemRecord[];
  onNavigate: (path: string, prefill?: { brand?: string }) => void;
}

const CATEGORIES: GalleryItemRecord['category'][] = [
  'Panel',
  'Backlight',
  'Motherboard',
  'Wall Mount',
];

function isVideoItem(item: GalleryItemRecord): boolean {
  return (
    item.mediaType === 'video' || /\.(mp4|webm|mov)(\?.*)?$/i.test(item.imageUrl)
  );
}

export const GalleryPage: React.FC<GalleryPageProps> = ({ gallery, onNavigate }) => {
  const [category, setCategory] = useState<'All' | GalleryItemRecord['category']>('All');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'image' | 'video'>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItemRecord | null>(null);

  const featured = gallery[0];
  const filtered = gallery.filter((g) => {
    const catMatch = category === 'All' || g.category === category;
    const vid = isVideoItem(g);
    const mediaMatch =
      mediaFilter === 'all' ||
      (mediaFilter === 'video' && vid) ||
      (mediaFilter === 'image' && !vid);
    return catMatch && mediaMatch;
  });

  return (
    <div className="wix-container pt-14 pb-20 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-[780px] space-y-3">
          <div className="text-[15px] font-medium text-[#166aea]">
            Verified Lucknow Repairs · Photos &amp; Videos
          </div>
          <h1 className="text-[44px] md:text-[72px]">Doorstep &amp; Lab Repair Gallery</h1>
          <p className="text-[18px] text-[#514b3d]">
            Watch live repair videos and inspect completed TV restoration photos published by our Balaganj engineering team. Want to share your own TV photo?{' '}
            <a
              href="/reviews"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/reviews');
              }}
              className="text-[#166aea] font-medium underline"
            >
              Add it with a customer review
            </a>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/contact')}
          className="wix-btn-primary"
        >
          <span>Book Your Repair</span>
          <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
        </button>
      </div>

      {/* Featured Highlight */}
      {featured && (
        <Card3D
          depth="deep"
          onClick={() => setLightboxItem(featured)}
          className="wix-card wix-3d-shine overflow-hidden cursor-pointer"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[#d2ddf3] bg-black">
              {isVideoItem(featured) ? (
                <video
                  src={featured.imageUrl}
                  controls
                  playsInline
                  preload="metadata"
                  onClick={(e) => e.stopPropagation()}
                  className="w-full h-full aspect-[16/10] object-cover"
                />
              ) : (
                <img
                  src={featured.imageUrl}
                  alt={featured.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full aspect-[16/10] object-cover"
                />
              )}
            </div>
            <div className="lg:col-span-5 p-8 flex flex-col justify-between space-y-6 bg-white">
              <div className="space-y-3">
                <div className="text-[14px] font-medium text-[#166aea]">
                  Featured {isVideoItem(featured) ? 'Video' : 'Photo'} · {featured.category}
                </div>
                <h2 className="text-[28px] font-medium">{featured.title}</h2>
                <p className="text-[16px] text-[#514b3d]">{featured.caption}</p>
              </div>
              <div className="pt-4 border-t border-[#d2ddf3] flex items-center justify-between text-[14px]">
                <span className="flex items-center gap-2 text-[#000000] font-medium">
                  <PhosphorIcon name="MapPin" size={24} className="text-[#166aea]" />
                  {featured.locality}, Lucknow · {featured.brand}
                </span>
                <span className="text-[#166aea] font-medium">
                  {isVideoItem(featured) ? 'Watch Fullscreen' : 'Zoom'}
                </span>
              </div>
            </div>
          </div>
        </Card3D>
      )}

      {/* Category & Media Type Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#d2ddf3] pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[16px] text-[#514b3d]">Showing {filtered.length} items</span>
          <div className="flex gap-1.5">
            {(
              [
                { id: 'all', label: 'All Media' },
                { id: 'image', label: 'Photos' },
                { id: 'video', label: 'Videos' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMediaFilter(m.id)}
                className={`h-9 px-3.5 text-[13px] font-medium border cursor-pointer transition-colors ${
                  mediaFilter === m.id
                    ? 'bg-[#166aea] text-[#ffffff] border-[#166aea]'
                    : 'bg-[#f6f9ff] text-[#000000] border-[#d2ddf3] hover:border-[#166aea]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`h-11 px-5 text-[15px] font-medium border cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                  : 'bg-white text-[#000000] border-[#d2ddf3] hover:border-[#166aea]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Gallery Grid (Photos & Videos viewable by all visitors) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => {
          const vid = isVideoItem(item);
          return (
            <Card3D
              key={item.id}
              depth="deep"
              onClick={() => setLightboxItem(item)}
              className="wix-card wix-3d-shine overflow-hidden flex flex-col justify-between cursor-pointer"
            >
              <div>
                {vid ? (
                  <video
                    src={item.imageUrl}
                    controls
                    playsInline
                    preload="metadata"
                    onClick={(e) => e.stopPropagation()}
                    className="w-full aspect-[4/3] object-cover bg-black border-b border-[#d2ddf3]"
                  />
                ) : (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover border-b border-[#d2ddf3]"
                  />
                )}
                <div className="p-6 space-y-2 card-3d-depth">
                  <div className="text-[13px] font-medium text-[#166aea]">
                    {vid ? 'VIDEO' : 'PHOTO'} · {item.category} · {item.brand}
                  </div>
                  <h3 className="text-[20px] font-medium">{item.title}</h3>
                  <p className="text-[15px] text-[#514b3d]">{item.caption}</p>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-[#d2ddf3] flex items-center justify-between text-[14px] text-[#514b3d]">
                <span>{item.locality}, Lucknow</span>
                <span className="text-[#166aea] font-medium">
                  {vid ? 'Open Player' : 'Inspect'}
                </span>
              </div>
            </Card3D>
          );
        })}
      </div>

      {/* Square Lightbox Modal for Photos & Videos */}
      {lightboxItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-[860px] bg-white border border-[#d2ddf3] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#d2ddf3]">
              <div>
                <div className="text-[13px] text-[#166aea] font-medium">
                  {isVideoItem(lightboxItem) ? 'Repair Video' : 'Repair Photo'} ·{' '}
                  {lightboxItem.category} · {lightboxItem.locality}
                </div>
                <div className="text-[18px] font-semibold text-[#000000]">
                  {lightboxItem.title}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close media viewer"
                className="p-2 text-[#514b3d] hover:text-[#000000] cursor-pointer"
              >
                <PhosphorIcon name="X" size={24} className="text-current" />
              </button>
            </div>
            {isVideoItem(lightboxItem) ? (
              <video
                src={lightboxItem.imageUrl}
                controls
                autoPlay
                playsInline
                className="w-full max-h-[62vh] bg-black"
              />
            ) : (
              <img
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[62vh] object-cover"
              />
            )}
            <div className="p-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#d2ddf3]">
              <p className="text-[15px] text-[#514b3d] max-w-[480px]">{lightboxItem.caption}</p>
              <button
                type="button"
                onClick={() => {
                  const itemBrand = lightboxItem.brand;
                  setLightboxItem(null);
                  onNavigate('/contact', { brand: itemBrand });
                }}
                className="wix-btn-primary"
              >
                Book similar {lightboxItem.brand} fix
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
