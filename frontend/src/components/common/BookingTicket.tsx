import React, { useRef, forwardRef, useImperativeHandle } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Booking } from '@/api/booking.api';
import { formatCurrency } from '@/utils/helpers';

/**
 * Export handle for future-ready support (PNG, PDF, Print).
 * New export methods can be added here without redesigning the component.
 */
export interface BookingTicketHandle {
  getElement: () => HTMLDivElement | null;
}

interface BookingTicketProps {
  booking: Booking;
  customerName?: string;
}

/**
 * BookingTicket — A premium, print-ready ticket component.
 * Designed to support multiple export formats:
 *   - PNG via html2canvas (current)
 *   - PDF via jsPDF (future)
 *   - Browser Print via window.print() (future)
 * 
 * The component uses inline styles for export compatibility
 * and exposes a ref handle for the parent to access the DOM element.
 */
export const BookingTicket = forwardRef<BookingTicketHandle, BookingTicketProps>(
  ({ booking, customerName }, ref) => {
    const ticketRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
      getElement: () => ticketRef.current,
    }));

    const formattedDate = (() => {
      try {
        const d = new Date(booking.date);
        return d.toLocaleDateString('en-IN', {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
      } catch {
        return booking.date;
      }
    })();

    const qrData = JSON.stringify({
      bookingId: booking.id,
      turfId: booking.turfId,
      date: booking.date,
      time: `${booking.startTime}-${booking.endTime}`,
    });

    // Calculate duration from startTime and endTime (e.g., "06:00" -> "07:00" = 1hr)
    const duration = (() => {
      try {
        const [sh, sm] = booking.startTime.split(':').map(Number);
        const [eh, em] = booking.endTime.split(':').map(Number);
        const diffMins = (eh * 60 + em) - (sh * 60 + sm);
        if (diffMins >= 60) {
          const hrs = Math.floor(diffMins / 60);
          const mins = diffMins % 60;
          return mins > 0 ? `${hrs}h ${mins}m` : `${hrs} Hour${hrs > 1 ? 's' : ''}`;
        }
        return `${diffMins} min`;
      } catch {
        return '';
      }
    })();

    const statusColor = booking.status === 'CONFIRMED'
      ? '#059669'
      : booking.status === 'COMPLETED'
        ? '#2563eb'
        : booking.status === 'CANCELLED'
          ? '#dc2626'
          : '#d97706';

    const shortId = booking.id.length > 12
      ? booking.id.slice(-8).toUpperCase()
      : booking.id.toUpperCase();

    return (
      <div
        ref={ticketRef}
        id="booking-ticket-export"
        style={{
          width: '720px',
          fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          borderRadius: '20px',
          overflow: 'hidden',
          color: '#f8fafc',
          position: 'relative',
        }}
      >
        {/* Top Accent Bar */}
        <div
          style={{
            height: '5px',
            background: 'linear-gradient(90deg, #10b981 0%, #06b6d4 50%, #8b5cf6 100%)',
          }}
        />

        <div style={{ display: 'flex' }}>
          {/* ==================== LEFT SECTION ==================== */}
          <div style={{ flex: '1', padding: '32px 28px 28px 32px', minWidth: 0 }}>
            {/* Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '24px',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '2px',
                    color: '#10b981',
                    textTransform: 'uppercase' as const,
                    marginBottom: '4px',
                  }}
                >
                  TurfBook Pro
                </div>
                <div
                  style={{
                    fontSize: '22px',
                    fontWeight: 800,
                    color: '#f1f5f9',
                    lineHeight: 1.2,
                    maxWidth: '300px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap' as const,
                  }}
                >
                  {booking.turfName}
                </div>
              </div>
              <div
                style={{
                  padding: '4px 14px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase' as const,
                  letterSpacing: '1px',
                  backgroundColor: `${statusColor}22`,
                  color: statusColor,
                  border: `1.5px solid ${statusColor}44`,
                }}
              >
                {booking.status}
              </div>
            </div>

            {/* Divider */}
            <div
              style={{
                height: '1px',
                background: 'linear-gradient(90deg, #334155 0%, transparent 100%)',
                marginBottom: '20px',
              }}
            />

            {/* Info Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '18px 24px',
              }}
            >
              {/* Date */}
              <div>
                <div style={{ fontSize: '10px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' as const, letterSpacing: '1.5px', marginBottom: '4px' }}>
                  📅 Date
                </div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#e2e8f0' }}>
                  {formattedDate}
                </div>
              </div>

              {/* Time */}
              <div>
                <div style={{ fontSize: '10px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' as const, letterSpacing: '1.5px', marginBottom: '4px' }}>
                  🕐 Time
                </div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#e2e8f0' }}>
                  {booking.startTime} – {booking.endTime}
                </div>
              </div>

              {/* Duration */}
              {duration && (
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' as const, letterSpacing: '1.5px', marginBottom: '4px' }}>
                    ⏱️ Duration
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#e2e8f0' }}>
                    {duration}
                  </div>
                </div>
              )}

              {/* Customer */}
              {customerName && (
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' as const, letterSpacing: '1.5px', marginBottom: '4px' }}>
                    👤 Booked By
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#e2e8f0' }}>
                    {customerName}
                  </div>
                </div>
              )}
            </div>

            {/* Amount */}
            <div
              style={{
                marginTop: '24px',
                background: 'linear-gradient(135deg, #064e3b 0%, #065f46 100%)',
                borderRadius: '12px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#6ee7b7', textTransform: 'uppercase' as const, letterSpacing: '1px' }}>
                Amount Paid
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#ecfdf5' }}>
                {formatCurrency(booking.amount)}
              </div>
            </div>
          </div>

          {/* ==================== PERFORATED DIVIDER ==================== */}
          <div
            style={{
              width: '1px',
              position: 'relative',
              background: 'repeating-linear-gradient(to bottom, transparent, transparent 8px, #334155 8px, #334155 16px)',
            }}
          >
            {/* Top notch */}
            <div
              style={{
                position: 'absolute',
                top: '-12px',
                left: '-12px',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: '#f8fafc',
              }}
            />
            {/* Bottom notch */}
            <div
              style={{
                position: 'absolute',
                bottom: '-12px',
                left: '-12px',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: '#f8fafc',
              }}
            />
          </div>

          {/* ==================== RIGHT STUB ==================== */}
          <div
            style={{
              width: '200px',
              padding: '32px 24px 28px 24px',
              display: 'flex',
              flexDirection: 'column' as const,
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center' as const,
            }}
          >
            {/* QR Code */}
            <div
              style={{
                background: '#ffffff',
                borderRadius: '12px',
                padding: '12px',
                marginBottom: '16px',
              }}
            >
              <QRCodeSVG
                value={qrData}
                size={120}
                level="M"
                bgColor="#ffffff"
                fgColor="#0f172a"
              />
            </div>

            <div
              style={{
                fontSize: '9px',
                fontWeight: 600,
                color: '#64748b',
                textTransform: 'uppercase' as const,
                letterSpacing: '1.5px',
                marginBottom: '4px',
              }}
            >
              Booking ID
            </div>
            <div
              style={{
                fontSize: '16px',
                fontWeight: 800,
                color: '#e2e8f0',
                fontFamily: "'Courier New', monospace",
                letterSpacing: '2px',
                marginBottom: '16px',
              }}
            >
              {shortId}
            </div>

            <div
              style={{
                fontSize: '9px',
                color: '#475569',
                lineHeight: 1.5,
              }}
            >
              Scan QR code at<br />venue for verification
            </div>
          </div>
        </div>

        {/* Bottom Accent Bar */}
        <div
          style={{
            height: '4px',
            background: 'linear-gradient(90deg, #10b981 0%, #06b6d4 50%, #8b5cf6 100%)',
          }}
        />
      </div>
    );
  }
);

BookingTicket.displayName = 'BookingTicket';
