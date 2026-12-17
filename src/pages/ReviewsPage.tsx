import React, { useEffect, useState } from 'react';
import { ALL_BRANDS, LUCKNOW_AREAS } from '../data/tvRepairData';
import { ReviewRecord } from '../types';
import { PhosphorIcon } from '../components/PhosphorIcon';
import { Card3D } from '../components/Card3D';

interface ReviewsPageProps {
  reviews: ReviewRecord[];
  onReviewAdded: (review: ReviewRecord) => void;
}

export const ReviewsPage: React.FC<ReviewsPageProps> = ({ reviews, onReviewAdded }) => {
  const [customerName, setCustomerName] = useState('');
  const [locality, setLocality] = useState('Balaganj');
  const [brand, setBrand] = useState('Samsung');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handlePhotoChange = (file: File | null) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPhotoFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !title.trim() || !comment.trim()) {
      setError('Please fill in your name, review headline, and feedback.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('customerName', customerName.trim());
      formData.append('locality', locality);
      formData.append('brand', brand);
      formData.append('rating', String(rating));
      formData.append('title', title.trim());
      formData.append('comment', comment.trim());
      if (photoFile) {
        formData.append('photo', photoFile);
      }

      const res = await fetch('/api/reviews', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not publish review.');
      }

      onReviewAdded(data as ReviewRecord);
      setCustomerName('');
      setTitle('');
      setComment('');
      handlePhotoChange(null);
      setSuccessMsg('Thank you! Your review and photo have been published live.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="wix-container pt-14 pb-20 space-y-14">
      <div className="text-center max-w-[820px] mx-auto space-y-4">
        <div className="text-[15px] font-medium text-[#166aea]">Open Customer Feedback</div>
        <h1 className="text-[44px] md:text-[72px]">Customer Reviews &amp; Repaired TV Photos</h1>
        <p className="text-[18px] text-[#514b3d]">
          Anyone can share a review of their Lucknow doorstep repair and optionally attach a photo of their restored television.
        </p>
      </div>

      {/* Add Review + Photo Form (Open to All Visitors) */}
      <div className="wix-card p-8 md:p-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d2ddf3] pb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 bg-[#eef4ff] border border-[#d2ddf3] flex items-center justify-center">
              <PhosphorIcon name="UploadSimple" size={24} className="text-[#166aea]" />
            </div>
            <h2 className="text-[28px] font-medium">Add Your Review &amp; Photo</h2>
          </div>
          <span className="text-[14px] text-[#514b3d]">
            Photo optional · JPG, PNG, or WebP (max 3 MB)
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div>
              <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Shalini Mishra"
                className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
              />
            </div>

            <div>
              <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">
                Lucknow Locality
              </label>
              <select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
              >
                {LUCKNOW_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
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
                Rating
              </label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Stars
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">
              Review Headline
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Fast backlight repair with clean finishing"
              className="w-full h-[54px] px-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
            />
          </div>

          <div>
            <label className="block text-[14px] font-medium text-[#514b3d] mb-1.5">
              Your Experience
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell Lucknow neighbors how quickly we arrived and how your TV performs now..."
              className="w-full p-4 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] focus:outline-none focus:border-[#166aea]"
            />
          </div>

          {previewUrl && (
            <div className="max-w-[320px] border border-[#d2ddf3] bg-[#f6f9ff] p-2 space-y-2">
              <img
                src={previewUrl}
                alt="Review TV photo preview"
                className="w-full aspect-video object-cover"
              />
              <button
                type="button"
                onClick={() => handlePhotoChange(null)}
                className="text-[13px] text-[#514b3d] hover:text-[#000000] underline cursor-pointer"
              >
                Remove attached photo
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <label className="wix-btn-outline cursor-pointer">
              <PhosphorIcon name="UploadSimple" size={24} className="text-[#166aea]" />
              <span>{photoFile ? photoFile.name : 'Attach TV Photo (JPG/PNG/WebP)'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handlePhotoChange(e.target.files?.[0] ?? null)}
                className="hidden"
              />
            </label>

            <button type="submit" disabled={submitting} className="wix-btn-primary">
              {submitting ? 'Publishing...' : 'Publish Review'}
            </button>
          </div>

          {error && <p className="text-[15px] text-[#000000] font-medium">{error}</p>}
          {successMsg && (
            <p className="text-[15px] text-[#166aea] flex items-center gap-2 font-medium bg-[#f6f9ff] px-4 py-3 border border-[#d2ddf3]">
              <PhosphorIcon name="CheckCircle" size={24} className="text-[#166aea]" />
              <span>{successMsg}</span>
            </p>
          )}
        </form>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {reviews.map((rev) => (
          <Card3D
            key={rev.id}
            depth="deep"
            className="wix-card wix-3d-shine overflow-hidden flex flex-col justify-between"
          >
            <div>
              {rev.photoUrl && (
                <img
                  src={rev.photoUrl}
                  alt={`${rev.brand} review photo`}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[16/10] object-cover border-b border-[#d2ddf3]"
                />
              )}
              <div className="p-6 space-y-2.5 card-3d-depth">
                <div className="flex items-center justify-between text-[14px]">
                  <span className="text-[#166aea] font-medium">{rev.locality}</span>
                  <span className="text-[#514b3d]">{rev.brand}</span>
                </div>
                <h3 className="text-[20px] font-medium">{rev.title}</h3>
                <p className="text-[15px] text-[#514b3d]">“{rev.comment}”</p>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-[#d2ddf3] flex items-center justify-between text-[15px]">
              <span className="font-semibold text-[#000000]">{rev.customerName}</span>
              <span className="inline-flex items-center gap-1.5 text-[#166aea] font-semibold">
                <PhosphorIcon name="Star" size={20} className="text-[#166aea]" />
                {rev.rating}.0 / 5
              </span>
            </div>
          </Card3D>
        ))}
      </div>
    </div>
  );
};
