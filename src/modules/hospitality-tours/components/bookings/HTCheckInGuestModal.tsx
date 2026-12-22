import { useEffect, useState } from 'react';
import Modal from '@shared/components/Modal/Modal';
import PinCodeInput from '@shared/components/Forms/PinCodeInput';
import type { Booking } from '../../types';

export interface HTCheckInGuestModalProps {
    booking: Booking | null;
    isOpen: boolean;
    onClose: () => void;
    onConfirmCheckIn: (booking: Booking, code: string) => Promise<void> | void;
    isSubmitting?: boolean;
    errorMessage?: string | null;
    onClearError?: () => void;
}

export default function HTCheckInGuestModal({
    booking,
    isOpen,
    onClose,
    onConfirmCheckIn,
    isSubmitting = false,
    errorMessage = null,
    onClearError,
}: HTCheckInGuestModalProps) {
    const [code, setCode] = useState('');

    useEffect(() => {
        if (isOpen) {
            setCode('');
        }
    }, [isOpen, booking?.id]);

    if (!booking) return null;

    const ticketTier = booking.ticketTier || 'General Admission';

    const handleComplete = async (enteredCode: string) => {
        if (isSubmitting) return;
        try {
            await onConfirmCheckIn(booking, enteredCode);
        } catch {
            setCode('');
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Check In Guest"
            maxWidth="max-w-[480px]"
            closeOnBackdropClick={!isSubmitting}
            closeOnEscape={!isSubmitting}
            className="p-6 sm:p-7"
        >
            <div className="py-4 sm:py-6 text-center space-y-5">
                <p className="text-xs sm:text-sm text-[#3F3F46] leading-relaxed max-w-sm mx-auto">
                    You are about to check in{' '}
                    <span className="font-semibold text-[#002E62]">{booking.guest}</span> for{' '}
                    <span className="font-semibold text-[#002E62]">{booking.event}</span> (
                    {booking.tickets} × {ticketTier}).
                </p>

                <p className="text-xs sm:text-sm text-[#3F3F46] font-medium">
                    Enter the 4-digit code on the guest&apos;s ticket
                </p>

                <PinCodeInput
                    key={`${booking.id}-${String(isOpen)}`}
                    length={4}
                    value={code}
                    error={Boolean(errorMessage)}
                    disabled={isSubmitting}
                    ariaLabelPrefix="Ticket code digit"
                    onChange={(nextVal) => {
                        setCode(nextVal);
                        if (errorMessage) onClearError?.();
                    }}
                    onComplete={(entered) => void handleComplete(entered)}
                />

                {errorMessage && (
                    <div className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-medium text-[#BE123C] max-w-sm mx-auto">
                        {errorMessage}
                    </div>
                )}

                {isSubmitting && (
                    <div className="flex items-center justify-center gap-2 text-xs text-slate-500 pt-1">
                        <span className="h-3.5 w-3.5 rounded-full border-2 border-slate-300 border-t-[#16A34A] animate-spin" />
                        <span>Verifying ticket code...</span>
                    </div>
                )}
            </div>
        </Modal>
    );
}
