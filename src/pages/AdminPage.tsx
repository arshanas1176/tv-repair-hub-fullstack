import React, { useEffect, useState } from 'react';
import { ALL_BRANDS, LUCKNOW_AREAS } from '../data/tvRepairData';
import { BookingRecord, BusinessSettings, ComplaintStatus, GalleryItemRecord, ReviewRecord } from '../types';
import { PhosphorIcon } from '../components/PhosphorIcon';

interface AdminPageProps {
  onDataChanged: (payload: {
    settings: BusinessSettings;
    reviews: ReviewRecord[];
    gallery: GalleryItemRecord[];
  }) => void;
}

const STATUSES: ComplaintStatus[] = ['New', 'Contacted', 'In Progress', 'Completed', 'Cancelled'];

export const AdminPage: React.FC<AdminPageProps> = ({ onDataChanged }) => {
  // Keep admin token strictly in React memory (never persisted to localStorage)
  const [token, setToken] = useState<string>('');
  const [requiresSetup, setRequiresSetup] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<'bookings' | 'gallery' | 'reviews' | 'settings'>('bookings');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [gallery, setGallery] = useState<GalleryItemRecord[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [notice, setNotice] = useState('');

  // Upload gallery state (admin-only: photos & videos)
  const [galTitle, setGalTitle] = useState('');
  const [galLocality, setGalLocality] = useState('Gomti Nagar');
  const [galBrand, setGalBrand] = useState('Samsung');
  const [galCategory, setGalCategory] = useState<GalleryItemRecord['category']>('Panel');
  const [galCaption, setGalCaption] = useState('');
  const [galFile, setGalFile] = useState<File | null>(null);
  const [galPreviewUrl, setGalPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  useEffect(() => {
    return () => {
      if (galPreviewUrl) URL.revokeObjectURL(galPreviewUrl);
    };
  }, [galPreviewUrl]);

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((data) => {
        setRequiresSetup(Boolean(data.requiresSetup));
      })
      .catch(() => {})
      .finally(() => setAuthLoading(false));
  }, []);

  const loadOverview = async (bearer: string) => {
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${bearer}` },
    });
    if (!res.ok) throw new Error('Session expired.');
    const data = await res.json();
    setBookings(data.bookings);
    setGallery(data.gallery);
    setReviews(data.reviews);
    setSettings(data.settings);
    onDataChanged({
      settings: data.settings,
      reviews: data.reviews,
      gallery: data.gallery,
    });
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Setup failed.');
      setToken(data.token);
      setRequiresSetup(false);
      setPassword('');
      await loadOverview(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to save password.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid login.');
      setToken(data.token);
      setPassword('');
      await loadOverview(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed.');
    }
  };

  const handleStatusChange = async (id: string, status: ComplaintStatus) => {
    const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadOverview(token);
      setNotice(`Updated ${id} to ${status}.`);
    }
  };

  const handleSelectGalleryFile = (file: File | null) => {
    if (galPreviewUrl) URL.revokeObjectURL(galPreviewUrl);
    setGalFile(file);
    setGalPreviewUrl(file ? URL.createObjectURL(file) : '');
  };

  const handleGalleryUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galFile || !galTitle.trim()) {
      setNotice('Please select a photo or video and enter a repair title.');
      return;
    }
    setUploading(true);
    setNotice('');
    try {
      const fd = new FormData();
      fd.append('title', galTitle.trim());
      fd.append('locality', galLocality);
      fd.append('brand', galBrand);
      fd.append('category', galCategory);
      fd.append('caption', galCaption.trim());
      fd.append('media', galFile);

      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setGalTitle('');
      setGalCaption('');
      handleSelectGalleryFile(null);
      await loadOverview(token);
      setNotice(
        data.mediaType === 'video'
          ? 'Gallery video uploaded and published for all visitors.'
          : 'Gallery photo uploaded and published for all visitors.'
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    await fetch(`/api/admin/gallery/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await loadOverview(token);
    setNotice('Gallery entry removed.');
  };

  const handleDeleteReview = async (id: string) => {
    await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await loadOverview(token);
    setNotice('Review deleted.');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      await loadOverview(token);
      setNotice('Business claims, charges, and timings saved live.');
    }
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    setNotice('');
    try {
      const res = await fetch('/api/admin/export-zip', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Unable to download ZIP archive.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tv-repair-hub-fullstack.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setNotice('Full-stack project ZIP downloaded! Extract it and push to your GitHub repo.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Download failed.');
    } finally {
      setDownloadingZip(false);
    }
  };

  if (authLoading) {
    return <div className="wix-container py-20 text-center text-[#514b3d]">Checking admin configuration...</div>;
  }

  if (!token) {
    return (
      <div className="wix-container pt-16 pb-24">
        <div className="max-w-[480px] mx-auto wix-card p-8 md:p-10 space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 bg-[#eef4ff] border border-[#d2ddf3] flex items-center justify-center shrink-0">
              <PhosphorIcon name="LockKey" size={24} className="text-[#166aea]" />
            </div>
            <div>
              <h1 className="text-[26px] font-medium">
                {requiresSetup ? 'Set Admin Password' : 'Admin Sign In'}
              </h1>
              <p className="text-[14px] text-[#514b3d]">
                {requiresSetup
                  ? 'First-run setup: create a strong password (8+ chars) to manage complaints, photos & pricing.'
                  : 'Sign in to manage bookings, upload gallery photos, and edit business settings.'}
              </p>
            </div>
          </div>

          <form onSubmit={requiresSetup ? handleSetup : handleLogin} className="space-y-4">
            <div>
              <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">Admin Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
              />
            </div>

            <div>
              <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={requiresSetup ? 'Choose 8+ character password' : 'Enter admin password'}
                className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
              />
            </div>

            {authError && <p className="text-[14px] text-[#000000] font-medium">{authError}</p>}

            <button type="submit" className="wix-btn-primary w-full">
              {requiresSetup ? 'Claim Admin Access' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="wix-container pt-14 pb-20 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d2ddf3] pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 bg-[#eef4ff] border border-[#d2ddf3] flex items-center justify-center">
            <PhosphorIcon name="ShieldCheck" size={24} className="text-[#166aea]" />
          </div>
          <div>
            <h1 className="text-[30px] font-medium">TV Repair Hub Admin</h1>
            <p className="text-[15px] text-[#514b3d]">
              Manage complaints, upload repair gallery photos, moderate reviews, and edit claims/charges.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloadingZip}
            className="wix-btn-primary"
          >
            <PhosphorIcon name="DownloadSimple" size={20} className="text-current" />
            <span>{downloadingZip ? 'Preparing ZIP...' : 'Download Source ZIP'}</span>
          </button>
          <button
            type="button"
            onClick={() => setToken('')}
            className="wix-btn-outline"
          >
            <PhosphorIcon name="SignOut" size={20} className="text-current" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'bookings', label: `Complaints (${bookings.length})` },
            { id: 'gallery', label: `Upload & Gallery (${gallery.length})` },
            { id: 'reviews', label: `Reviews (${reviews.length})` },
            { id: 'settings', label: 'Editable Stats & Charges' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`h-11 px-5 text-[15px] font-medium border cursor-pointer transition-colors ${
              tab === item.id
                ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                : 'bg-white text-[#000000] border-[#d2ddf3] hover:border-[#166aea]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="p-4 bg-[#f6f9ff] border border-[#d2ddf3] text-[15px] text-[#000000] flex items-center gap-2 font-medium">
          <PhosphorIcon name="CheckCircle" size={20} className="text-[#166aea]" />
          <span>{notice}</span>
        </div>
      )}

      {/* Bookings Tab */}
      {tab === 'bookings' && (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="wix-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="font-mono text-[14px] font-medium text-[#166aea]">
                  {b.id} · {b.area} · {b.phone}
                </div>
                <div className="text-[18px] font-semibold text-[#000000] mt-1">
                  {b.customerName} — {b.brand} ({b.serviceTitle})
                </div>
                <div className="text-[15px] text-[#514b3d] mt-1">{b.faultNote}</div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={b.status}
                  onChange={(e) => handleStatusChange(b.id, e.target.value as ComplaintStatus)}
                  aria-label={`Change status for ${b.id}`}
                  className="h-11 px-4 bg-white border border-[#d2ddf3] text-[15px] text-[#000000] focus:outline-none focus:border-[#166aea]"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Gallery Upload Tab */}
      {tab === 'gallery' && (
        <div className="space-y-8">
          <form onSubmit={handleGalleryUpload} className="wix-card p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[22px] font-medium">Add Repair Photo or Video to Gallery</h2>
              <span className="text-[13px] text-[#514b3d]">
                Admin Only · JPG, PNG, WebP or MP4, WebM, MOV (max 25 MB)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <input
                type="text"
                value={galTitle}
                onChange={(e) => setGalTitle(e.target.value)}
                placeholder='Title (e.g. Sony 55" Backlight Video)'
                className="h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000]"
              />
              <select
                value={galLocality}
                onChange={(e) => setGalLocality(e.target.value)}
                className="h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000]"
              >
                {LUCKNOW_AREAS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
              <select
                value={galBrand}
                onChange={(e) => setGalBrand(e.target.value)}
                className="h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000]"
              >
                {ALL_BRANDS.map((br) => (
                  <option key={br} value={br}>{br}</option>
                ))}
              </select>
              <select
                value={galCategory}
                onChange={(e) => setGalCategory(e.target.value as GalleryItemRecord['category'])}
                className="h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000]"
              >
                {(['Panel', 'Backlight', 'Motherboard', 'Wall Mount'] as const).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <input
              type="text"
              value={galCaption}
              onChange={(e) => setGalCaption(e.target.value)}
              placeholder="Short caption describing what was tested or repaired..."
              className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000]"
            />

            {galFile && galPreviewUrl && (
              <div className="max-w-[420px] border border-[#d2ddf3] bg-[#f6f9ff] p-2">
                {galFile.type.startsWith('video/') ? (
                  <video
                    src={galPreviewUrl}
                    controls
                    playsInline
                    className="w-full aspect-video bg-black"
                  />
                ) : (
                  <img
                    src={galPreviewUrl}
                    alt="Selected repair preview"
                    className="w-full aspect-video object-cover"
                  />
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="wix-btn-outline cursor-pointer">
                <PhosphorIcon name="UploadSimple" size={24} className="text-[#166aea]" />
                <span>
                  {galFile
                    ? galFile.name
                    : 'Choose Photo or Video (JPG/PNG/WebP/MP4/WebM/MOV)'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                  onChange={(e) => handleSelectGalleryFile(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
              </label>
              <button type="submit" disabled={uploading} className="wix-btn-primary">
                {uploading ? 'Uploading...' : 'Upload & Publish'}
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {gallery.map((g) => {
              const isVideo =
                g.mediaType === 'video' || /\.(mp4|webm|mov)(\?.*)?$/i.test(g.imageUrl);
              return (
                <div key={g.id} className="wix-card overflow-hidden">
                  {isVideo ? (
                    <video
                      src={g.imageUrl}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full aspect-[4/3] object-cover bg-black border-b border-[#d2ddf3]"
                    />
                  ) : (
                    <img
                      src={g.imageUrl}
                      alt={g.title}
                      className="w-full aspect-[4/3] object-cover border-b border-[#d2ddf3]"
                    />
                  )}
                  <div className="p-5 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[12px] font-medium text-[#166aea]">
                        {isVideo ? 'VIDEO' : 'PHOTO'} · {g.category}
                      </div>
                      <div className="text-[16px] font-semibold text-[#000000]">{g.title}</div>
                      <div className="text-[14px] text-[#514b3d]">
                        {g.locality} · {g.brand}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteGallery(g.id)}
                      aria-label="Delete media"
                      className="p-2 text-[#514b3d] hover:text-[#166aea] cursor-pointer"
                    >
                      <PhosphorIcon name="Trash" size={20} className="text-current" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reviews Moderation Tab */}
      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="wix-card p-6 flex items-center justify-between gap-4">
              <div>
                <div className="text-[17px] font-semibold text-[#000000]">
                  {r.customerName} ({r.locality}) · {r.brand} · {r.rating}/5
                </div>
                <div className="text-[15px] text-[#514b3d] mt-1">{r.comment}</div>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteReview(r.id)}
                aria-label="Delete review"
                className="p-2 text-[#514b3d] hover:text-[#166aea] cursor-pointer"
              >
                <PhosphorIcon name="Trash" size={20} className="text-current" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Editable Settings & Claims Tab */}
      {tab === 'settings' && settings && (
        <form onSubmit={handleSaveSettings} className="wix-card p-8 space-y-5 max-w-[780px]">
          <h2 className="text-[22px] font-medium">Editable Claims, Charges &amp; Visit Timings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">Years in Lucknow</label>
              <input
                type="text"
                value={settings.yearsInLucknow}
                onChange={(e) => setSettings({ ...settings, yearsInLucknow: e.target.value })}
                className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000]"
              />
            </div>
            <div>
              <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">TVs Repaired</label>
              <input
                type="text"
                value={settings.tvsRepaired}
                onChange={(e) => setSettings({ ...settings, tvsRepaired: e.target.value })}
                className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000]"
              />
            </div>
            <div>
              <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">Warranty Period</label>
              <input
                type="text"
                value={settings.warrantyDays}
                onChange={(e) => setSettings({ ...settings, warrantyDays: e.target.value })}
                className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000]"
              />
            </div>
            <div>
              <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">Response Time</label>
              <input
                type="text"
                value={settings.responseTime}
                onChange={(e) => setSettings({ ...settings, responseTime: e.target.value })}
                className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000]"
              />
            </div>
            <div>
              <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">Visit Charge (Rs)</label>
              <input
                type="number"
                value={settings.visitCharge}
                onChange={(e) => setSettings({ ...settings, visitCharge: Number(e.target.value) })}
                className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000]"
              />
            </div>
            <div>
              <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">Part Replacement Charge (Rs)</label>
              <input
                type="number"
                value={settings.partServiceCharge}
                onChange={(e) => setSettings({ ...settings, partServiceCharge: Number(e.target.value) })}
                className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">Visit Timings</label>
            <input
              type="text"
              value={settings.timings}
              onChange={(e) => setSettings({ ...settings, timings: e.target.value })}
              className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000]"
            />
          </div>

          <button type="submit" className="wix-btn-primary">Save Settings</button>
        </form>
      )}
    </div>
  );
};
