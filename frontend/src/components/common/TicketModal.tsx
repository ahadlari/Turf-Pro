import React, { useRef, useCallback } from 'react';
import html2canvas from 'html2canvas';
import { BookingTicket, BookingTicketHandle } from './BookingTicket';
import { Booking } from '@/api/booking.api';
import toast from 'react-hot-toast';

interface TicketModalProps {
  booking: Booking;
  customerName?: string;
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'view' | 'download';
}

/**
 * TicketModal — Responsive modal that displays the BookingTicket
 * and provides export actions.
 * 
 * Current actions:
 *   - Download PNG (via html2canvas)
 * 
 * Future actions (easy to add):
 *   - Download PDF (add jsPDF + html2canvas)
 *   - Print Ticket (add window.print with @media print CSS)
 */
export const TicketModal: React.FC<TicketModalProps> = ({
  booking,
  customerName,
  isOpen,
  onClose,
  initialMode = 'view',
}) => {
  const ticketRef = useRef<BookingTicketHandle>(null);

  const handleDownloadPNG = useCallback(async () => {
    const element = ticketRef.current?.getElement();
    if (!element) return;

    try {
      toast.loading('Generating ticket image...', { id: 'ticket-download' });

      const canvas = await html2canvas(element, {
        scale: 2,                 // High-res export
        useCORS: true,
        backgroundColor: '#f8fafc',
        logging: false,
      });

      const link = document.createElement('a');
      link.download = `TurfBook-Ticket-${booking.id.slice(-8).toUpperCase()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      toast.success('Ticket downloaded!', { id: 'ticket-download' });
    } catch (error) {
      console.error('Failed to generate ticket image:', error);
      toast.error('Failed to download ticket.', { id: 'ticket-download' });
    }
  }, [booking.id]);

  React.useEffect(() => {
    if (isOpen && initialMode === 'download') {
      // Small delay to ensure the ticket is fully rendered in the DOM before capturing
      const timer = setTimeout(() => {
        handleDownloadPNG();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen, initialMode, handleDownloadPNG]);

  // Future: handleDownloadPDF, handlePrint can be added here
  // without changing the BookingTicket component or modal structure.

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Booking Ticket"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal Content */}
      <div
        className="relative bg-white rounded-2xl shadow-2xl max-w-[800px] w-full max-h-[90vh] overflow-y-auto animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-navy-100">
          <div>
            <h3 className="text-lg font-bold text-navy-900">Your Booking Ticket</h3>
            <p className="text-xs text-navy-500 mt-0.5">Download or save your ticket for entry</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-navy-100 hover:bg-navy-200 text-navy-600 transition-colors"
            aria-label="Close ticket modal"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Ticket Display */}
        <div className="p-6 flex justify-center overflow-x-auto">
          <div className="transform scale-[0.85] sm:scale-90 md:scale-100 origin-top">
            <BookingTicket
              ref={ticketRef}
              booking={booking}
              customerName={customerName}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleDownloadPNG}
            className="btn btn-primary flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 rounded-xl shadow-md hover:shadow-lg transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download Ticket (PNG)
          </button>

          {/* 
            Future actions — just uncomment or add:
            
            <button onClick={handleDownloadPDF} className="btn btn-outline flex-1 ...">
              Download PDF
            </button>
            <button onClick={handlePrint} className="btn btn-outline flex-1 ...">
              Print Ticket
            </button>
          */}
        </div>
      </div>
    </div>
  );
};
