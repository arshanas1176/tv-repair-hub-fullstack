import React, { useEffect, useState } from 'react';
import { BookingRecord } from '../types';
import { BUSINESS_INFO } from '../data/tvRepairData';
import { PhosphorIcon } from '../components/PhosphorIcon';
import { Card3D } from '../components/Card3D';

interface TrackPageProps {
  initialTicketId?: string;
}

export const TrackPage: React.FC<TrackPageProps> = ({ initialTicketId }) => {
  const [ticketInput, setTicketInput] = useState(initialTicketId || 'TVR-7821');
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTicket = async (id: string) => {
    const clean = id.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setBooking(null);
        setError(data.error || 'Ticket not found.');
      } else {
        setBooking(data as BookingRecord);
      }
    } catch {
      setError('Unable to reach tracking server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket(initialTicketId || 'TVR-7821');
  }, [initialTicketId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTicket(ticketInput);
  };

  const timeline: ('New' | 'Contacted' | 'In Progress' | 'Completed')[] = [
    'New',
    'Contacted',
    'In Progress',
    'Completed',
  ];

  const activeIdx = booking ? timeline.indexOf(booking.status as any) : -1;

  return (
    <div className="wix-container pt-14 pb-20 space-y-10">
      <div className="max-w-[760px] mx-auto text-center space-y-4">
        <div className="text-[15px] font-medium text-[#166aea]">Live Complaint Lookup</div>
        <h1 className="text-[44px] md:text-[72px]">Track Your TV Repair Status</h1>
        <p className="text-[18px] text-[#514b3d]">
          Enter your Complaint Ticket ID (e.g. TVR-7821, TVR-7814, or TVR-7809) to inspect real-time dispatch progress.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 pt-2 max-w-[560px] mx-auto">
          <input
            type="text"
            value={ticketInput}
            onChange={(e) => setTicketInput(e.target.value)}
            placeholder="TVR-7821"
            aria-label="Complaint Ticket ID"
            className="flex-1 h-[54px] px-5 bg-white border border-[#d2ddf3] text-[16px] text-[#000000] font-mono focus:outline-none focus:border-[#166aea]"
          />
          <button type="submit" disabled={loading} className="wix-btn-primary">
            <span>{loading ? 'Checking...' : 'Check Status'}</span>
            <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
          </button>
        </form>

        <div className="flex flex-wrap justify-center gap-2.5 pt-2 text-[14px] text-[#514b3d] items-center">
          <span>Sample tickets:</span>
          {['TVR-7821', 'TVR-7814', 'TVR-7809'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setTicketInput(sample);
                fetchTicket(sample);
              }}
              className="px-3.5 py-1.5 bg-white border border-[#d2ddf3] hover:border-[#166aea] text-[#000000] font-mono cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="max-w-[820px] mx-auto wix-card p-7 text-center text-[16px] text-[#514b3d]">
          {error} Call {BUSINESS_INFO.phoneMain} for immediate help.
        </div>
      )}

      {booking && (
        <Card3D className="max-w-[880px] mx-auto wix-card p-8 md:p-10 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#d2ddf3] pb-5">
            <div>
              <div className="font-mono text-[15px] font-semibold text-[#166aea]">
                {booking.id}
              </div>
              <h2 className="text-[28px] font-medium mt-1">
                {booking.brand} — {booking.serviceTitle}
              </h2>
              <div className="text-[16px] text-[#514b3d] mt-1">
                Customer: {booking.customerName} · {booking.area}, Lucknow
              </div>
            </div>
            <div className="px-5 py-2 bg-[#000000] text-[#ffffff] text-[15px] font-medium">
              {booking.status}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {timeline.map((step, i) => {
              const active = booking.status !== 'Cancelled' && activeIdx >= i;
              return (
                <div
                  key={step}
                  className={`p-5 border ${
                    active
                      ? 'bg-[#f6f9ff] border-[#166aea] text-[#000000]'
                      : 'bg-white border-[#d2ddf3] text-[#514b3d]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[13px]">0{i + 1}</span>
                    <PhosphorIcon
                      name={active ? 'CheckCircle' : 'Wrench'}
                      size={24}
                      className={active ? 'text-[#166aea]' : 'text-[#514b3d]'}
                    />
                  </div>
                  <div className="text-[16px] font-semibold mt-2.5">{step}</div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#d2ddf3] flex flex-wrap items-center justify-between gap-3 text-[15px] text-[#514b3d]">
            <span>
              Technician: <span className="text-[#000000] font-medium">{booking.technician}</span>
            </span>
            <span>
              Reported issue: <span className="text-[#000000] font-medium">{booking.faultNote}</span>
            </span>
          </div>
        </Card3D>
      )}
    </div>
  );
};
