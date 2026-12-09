import Modal from '@shared/components/Modal/Modal';
import type { Booking } from '../../types';
import { formatBookingCurrency } from '../../utils/bookingHelpers';

export interface HTCancelBookingModalProps {
    booking: Booking | null;
    isOpen: boolean;
    onClose: () => void;
    onConfirmCancel: (booking: Booking) => void;
    isSubmitting?: boolean;
}

export default function HTCancelBookingModal({
    booking,
    isOpen,
    onClose,
    onConfirmCancel,
    isSubmitting = false,
}: HTCancelBookingModalProps) {
    if (!booking) return null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            maxWidth="max-w-[440px]"
            showCloseButton={false}
            closeOnBackdropClick={!isSubmitting}
            closeOnEscape={!isSubmitting}
            className="p-6 sm:p-8"
        >
            <div className="text-left">
                {/* Cancel Booking Icon */}
                <div className="mb-4">
                    <img
                        src="/assets/icons/cancelIcon.svg"
                        alt="Cancel Booking"
                        className="w-12 h-12 object-contain"
                    />
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-[#002E62] mb-2">Cancel Booking</h3>

                {/* Description */}
                <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed mb-6">
                    Are you sure you want to cancel booking{' '}
                    <span className="font-medium text-[#3F3F46]">{booking.id}</span> for{' '}
                    <span className="font-medium text-[#3F3F46]">{booking.guest}</span>?{' '}
                    {formatBookingCurrency(booking.amount, 'NGN')} will be refunded to the guest&apos;s
                    original payment method.
                </p>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 flex-wrap">
                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => onConfirmCancel(booking)}
                        className="px-6 py-2.5 bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer shadow-2xs disabled:opacity-60 inline-flex items-center gap-2"
                    >
                        {isSubmitting && (
                            <span className="h-3.5 w-3.5 rounded-full border-2 border-white/60 border-t-white animate-spin" />
                        )}
                        <span>{isSubmitting ? 'Cancelling...' : 'Yes, Cancel'}</span>
                    </button>

                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={onClose}
                        className="px-6 py-2.5 bg-white border border-[#002E62]/40 hover:bg-slate-50 text-[#002E62] text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                    >
                        Keep Booking
                    </button>
                </div>
            </div>
        </Modal>
    );
}
