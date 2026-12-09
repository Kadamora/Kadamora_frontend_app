import Modal from '@shared/components/Modal/Modal';
import type { Booking } from '../../types';
import { formatBookingCurrency, formatBookingDate } from '../../utils/bookingHelpers';

export interface HTBookingDetailsModalProps {
    booking: Booking | null;
    isOpen: boolean;
    onClose: () => void;
    onCheckInClick: (booking: Booking) => void;
    onCancelClick: (booking: Booking) => void;
}

const STATUS_TEXT_COLORS: Record<Booking['status'], string> = {
    Confirmed: 'text-[#16A34A]',
    Pending: 'text-[#D97706]',
    Cancelled: 'text-[#DC2626]',
};

export default function HTBookingDetailsModal({
    booking,
    isOpen,
    onClose,
    onCheckInClick,
    onCancelClick,
}: HTBookingDetailsModalProps) {
    if (!booking) return null;

    const ticketTier = booking.ticketTier || 'General Admission';
    const paymentMethod = booking.paymentMethod || 'Card';
    const isCancelled = booking.status === 'Cancelled';
    const isCheckedIn = Boolean(booking.checkedIn);

    const detailRows = [
        { label: 'Booking ID', value: booking.id },
        { label: 'Guest', value: booking.guest },
        { label: 'Email', value: booking.email || '—' },
        { label: 'Event / Service', value: booking.event },
        { label: 'Date', value: formatBookingDate(booking.date) },
        { label: 'Tickets', value: `${booking.tickets} × ${ticketTier}` },
        { label: 'Amount paid', value: formatBookingCurrency(booking.amount, 'NGN') },
        { label: 'Payment method', value: paymentMethod },
    ];

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Booking Details"
            maxWidth="max-w-[500px]"
            className="p-6 sm:p-7"
        >
            <div className="space-y-6">
                {/* Key-Value Details List */}
                <div className="divide-y divide-[#F1F5F9]">
                    {detailRows.map((row) => (
                        <div
                            key={row.label}
                            className="py-3 first:pt-0 flex items-center justify-between gap-4 text-xs sm:text-sm"
                        >
                            <span className="text-[#71717A] font-normal shrink-0">{row.label}</span>
                            <span className="text-[#002E62] font-semibold text-right truncate">
                                {row.value}
                            </span>
                        </div>
                    ))}

                    <div className="py-3 flex items-center justify-between gap-4 text-xs sm:text-sm">
                        <span className="text-[#71717A] font-normal shrink-0">Status</span>
                        <span
                            className={`font-semibold text-right ${
                                isCheckedIn ? 'text-[#002E62]' : STATUS_TEXT_COLORS[booking.status]
                            }`}
                        >
                            {isCheckedIn ? 'Checked In' : booking.status}
                        </span>
                    </div>
                </div>

                {/* Action Buttons */}
                {!isCancelled && (
                    <div className="flex items-center gap-3 pt-1 flex-wrap">
                        {!isCheckedIn && (
                            <button
                                type="button"
                                onClick={() => onCheckInClick(booking)}
                                className="px-6 py-2.5 bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer shadow-2xs"
                            >
                                Check In Guest
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => onCancelClick(booking)}
                            className="px-6 py-2.5 bg-white border border-[#F04438]/70 hover:bg-red-50 text-[#E02424] text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                            Cancel Booking
                        </button>
                    </div>
                )}
            </div>
        </Modal>
    );
}
