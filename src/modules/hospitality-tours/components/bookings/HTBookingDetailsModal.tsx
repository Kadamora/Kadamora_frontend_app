import Modal from '@shared/components/Modal/Modal';
import type { Booking } from '../../types';
import {
    formatBookingCurrency,
    formatBookingDate,
    formatBookingDateTime,
} from '../../utils/bookingHelpers';

export interface HTBookingDetailsModalProps {
    booking: Booking | null;
    isOpen: boolean;
    isLoading?: boolean;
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
    isLoading = false,
    onClose,
    onCheckInClick,
    onCancelClick,
}: HTBookingDetailsModalProps) {
    if (!booking && !isLoading) return null;

    const ticketTier = booking?.ticketTier || 'General Admission';
    const paymentMethod = booking?.paymentMethod || '—';
    const currency = booking?.currency || 'NGN';
    const isConfirmed = booking?.status === 'Confirmed';
    const isPending = booking?.status === 'Pending';
    const isCancelled = booking?.status === 'Cancelled';
    const isCheckedIn = Boolean(booking?.checkedIn);

    const isHotelStay = Boolean(booking?.checkIn && booking?.checkOut);
    const dateValue = booking
        ? isHotelStay
            ? `${formatBookingDate(booking.checkIn)} – ${formatBookingDate(booking.checkOut)}${
                  booking.nights ? ` (${booking.nights} night${booking.nights > 1 ? 's' : ''})` : ''
              }`
            : formatBookingDate(booking.date)
        : '—';

    const quantityLabel = isHotelStay ? 'Rooms' : 'Tickets';
    const quantityValue = booking
        ? `${booking.tickets} × ${ticketTier}${
              booking.guestsCount ? ` (${booking.guestsCount} guest${booking.guestsCount > 1 ? 's' : ''})` : ''
          }`
        : '—';

    const detailRows = booking
        ? [
              { label: 'Booking ID', value: booking.id },
              { label: 'Guest', value: booking.guest },
              { label: 'Email', value: booking.email || '—' },
              ...(booking.phoneNumber ? [{ label: 'Phone', value: booking.phoneNumber }] : []),
              {
                  label: 'Event / Service',
                  value: booking.listingCategory
                      ? `${booking.event} (${booking.listingCategory})`
                      : booking.event,
              },
              { label: 'Date', value: dateValue },
              { label: quantityLabel, value: quantityValue },
              ...(typeof booking.subtotal === 'number'
                  ? [
                        {
                            label: 'Subtotal',
                            value: formatBookingCurrency(booking.subtotal, currency),
                        },
                    ]
                  : []),
              ...(typeof booking.serviceFee === 'number' && booking.serviceFee > 0
                  ? [
                        {
                            label: 'Service fee',
                            value: formatBookingCurrency(booking.serviceFee, currency),
                        },
                    ]
                  : []),
              {
                  label: 'Amount paid',
                  value: formatBookingCurrency(booking.amount, currency),
              },
              { label: 'Payment method', value: paymentMethod },
          ]
        : [];

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Booking Details"
            maxWidth="max-w-[520px]"
            className="p-6 sm:p-7"
        >
            {isLoading && !booking ? (
                <div className="space-y-3 py-4 animate-pulse">
                    {Array.from({ length: 7 }, (_, i) => (
                        <div key={i} className="flex justify-between gap-4 py-2">
                            <div className="h-4 w-28 bg-slate-200 rounded" />
                            <div className="h-4 w-40 bg-slate-100 rounded" />
                        </div>
                    ))}
                </div>
            ) : booking ? (
                <div className="space-y-5">
                    {/* Key-Value Details List */}
                    <div className="divide-y divide-[#F1F5F9]">
                        {detailRows.map((row) => (
                            <div
                                key={row.label}
                                className="py-2.5 first:pt-0 flex items-center justify-between gap-4 text-xs sm:text-sm"
                            >
                                <span className="text-[#71717A] font-normal shrink-0">
                                    {row.label}
                                </span>
                                <span className="text-[#002E62] font-semibold text-right truncate">
                                    {row.value}
                                </span>
                            </div>
                        ))}

                        {booking.remarks && (
                            <div className="py-2.5 flex flex-col gap-1 text-xs sm:text-sm">
                                <span className="text-[#71717A] font-normal">Guest remarks</span>
                                <p className="text-[#002E62] font-medium bg-[#F8FAFC] rounded-lg px-3 py-2 text-xs leading-relaxed">
                                    {booking.remarks}
                                </p>
                            </div>
                        )}

                        <div className="py-2.5 flex items-center justify-between gap-4 text-xs sm:text-sm">
                            <span className="text-[#71717A] font-normal shrink-0">Status</span>
                            <span
                                className={`font-semibold text-right ${
                                    isCheckedIn
                                        ? 'text-[#1D4ED8]'
                                        : STATUS_TEXT_COLORS[booking.status]
                                }`}
                            >
                                {isCheckedIn ? 'Checked In' : booking.status}
                            </span>
                        </div>

                        {isCheckedIn && booking.checkedInAt && (
                            <div className="py-2.5 flex items-center justify-between gap-4 text-xs sm:text-sm">
                                <span className="text-[#71717A] font-normal shrink-0">
                                    Checked in at
                                </span>
                                <span className="text-[#002E62] font-semibold text-right">
                                    {formatBookingDateTime(booking.checkedInAt)}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Cancellation & Refund Details */}
                    {isCancelled && (booking.cancellationReason || booking.refundStatus) && (
                        <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-3.5 space-y-1.5 text-xs">
                            {booking.cancellationReason && (
                                <p className="text-[#9F1239]">
                                    <span className="font-bold">Cancellation reason: </span>
                                    {booking.cancellationReason}
                                </p>
                            )}
                            {booking.refundStatus && (
                                <p className="text-[#9F1239]">
                                    <span className="font-bold">Refund: </span>
                                    {booking.refundStatus === 'refunded'
                                        ? `Refunded (${formatBookingCurrency(booking.refundAmount ?? booking.amount, currency)})${
                                              booking.refundedAt
                                                  ? ` on ${formatBookingDateTime(booking.refundedAt)}`
                                                  : ''
                                          }`
                                        : `Pending (${formatBookingCurrency(booking.refundAmount ?? booking.amount, currency)}) — handled by Kadamora payouts`}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Pending info notice */}
                    {isPending && (
                        <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                            Awaiting payment — unpaid bookings cannot be checked in or cancelled and
                            automatically expire if the guest does not complete payment.
                        </div>
                    )}

                    {/* Action Buttons (only for paid, non-checked-in confirmed bookings) */}
                    {isConfirmed && !isCheckedIn && (
                        <div className="flex items-center gap-3 pt-1 flex-wrap">
                            <button
                                type="button"
                                onClick={() => onCheckInClick(booking)}
                                className="px-6 py-2.5 bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer shadow-2xs"
                            >
                                Check In Guest
                            </button>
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
            ) : null}
        </Modal>
    );
}
