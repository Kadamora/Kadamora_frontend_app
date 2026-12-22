import { useEffect, useState } from 'react';
import Modal from '@shared/components/Modal/Modal';
import type { Booking } from '../../types';
import { formatBookingCurrency } from '../../utils/bookingHelpers';

export interface HTCancelBookingModalProps {
    booking: Booking | null;
    isOpen: boolean;
    onClose: () => void;
    onConfirmCancel: (booking: Booking, reason: string) => Promise<void> | void;
    isSubmitting?: boolean;
    errorMessage?: string | null;
    onClearError?: () => void;
}

const MIN_REASON_LENGTH = 5;
const MAX_REASON_LENGTH = 500;

export default function HTCancelBookingModal({
    booking,
    isOpen,
    onClose,
    onConfirmCancel,
    isSubmitting = false,
    errorMessage = null,
    onClearError,
}: HTCancelBookingModalProps) {
    const [reason, setReason] = useState('');
    const [validationError, setValidationError] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            setReason('');
            setValidationError(null);
        }
    }, [isOpen, booking?.id]);

    if (!booking) return null;

    const trimmedReason = reason.trim();
    const displayError = validationError || errorMessage;

    const handleSubmit = () => {
        if (trimmedReason.length < MIN_REASON_LENGTH) {
            setValidationError(
                `Please enter a reason of at least ${MIN_REASON_LENGTH} characters (sent to the guest).`,
            );
            return;
        }
        setValidationError(null);
        void onConfirmCancel(booking, trimmedReason);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            maxWidth="max-w-[460px]"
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
                <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed mb-4">
                    Are you sure you want to cancel booking{' '}
                    <span className="font-semibold text-[#3F3F46]">{booking.id}</span> for{' '}
                    <span className="font-semibold text-[#3F3F46]">{booking.guest}</span>?{' '}
                    {booking.amount > 0
                        ? `${formatBookingCurrency(booking.amount, booking.currency || 'NGN')} will be queued for refund to the guest.`
                        : 'The tickets or rooms will go back on sale and the guest’s tickets will stop working.'}
                </p>

                {/* Required Cancellation Reason */}
                <div className="space-y-1.5 mb-5">
                    <div className="flex items-center justify-between text-xs">
                        <label
                            htmlFor="cancel-booking-reason"
                            className="font-semibold text-[#002E62]"
                        >
                            Cancellation reason <span className="text-[#DC2626]">*</span>
                        </label>
                        <span className="text-[#94A3B8]">
                            {reason.length}/{MAX_REASON_LENGTH}
                        </span>
                    </div>
                    <textarea
                        id="cancel-booking-reason"
                        rows={3}
                        maxLength={MAX_REASON_LENGTH}
                        disabled={isSubmitting}
                        value={reason}
                        onChange={(e) => {
                            setReason(e.target.value);
                            if (validationError) setValidationError(null);
                            if (errorMessage) onClearError?.();
                        }}
                        placeholder="Explain why this booking is being cancelled (this will be emailed to the guest)..."
                        className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs sm:text-sm text-[#091E42] placeholder:text-slate-400 outline-none focus:border-[#002E62] focus:bg-white resize-none disabled:opacity-60"
                    />
                    {displayError && (
                        <p className="text-xs font-medium text-[#DC2626]">{displayError}</p>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 flex-wrap">
                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleSubmit}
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
