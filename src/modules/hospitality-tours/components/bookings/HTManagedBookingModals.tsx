import { useMemo, useState } from 'react';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import {
    useCancelManagedHospitalityBookingMutation,
    useCheckInManagedHospitalityBookingMutation,
    useGetManagedHospitalityBookingByIdQuery,
} from '../../api/bookings.api';
import type { Booking } from '../../types';
import { mapManagedBookingToUi } from '../../utils/bookingHelpers';
import { extractApiErrorMessage } from '../../utils/blogMappers';
import HTBookingDetailsModal from './HTBookingDetailsModal';
import HTCheckInGuestModal from './HTCheckInGuestModal';
import HTCancelBookingModal from './HTCancelBookingModal';

export type ManagedBookingModalState = 'none' | 'details' | 'check-in' | 'cancel';

export interface HTManagedBookingModalsProps {
    /** Booking UUID or code (e.g. KDM-2026-0001) */
    bookingIdOrCode: string | null;
    /** Optional lightweight booking row/event to render immediately while fresh details load */
    fallbackBooking?: Booking | null;
    activeModal: ManagedBookingModalState;
    onChangeModal: (next: ManagedBookingModalState) => void;
}

/**
 * Reusable booking management modal suite shared across Booking Management,
 * Dashboard Overview (Recent Bookings), and Calendar.
 * Fetches live booking details via GET /api/v1/hospitality/bookings/manage/{id}
 * and wires Check-In and Cancel mutations directly to the backend.
 */
export default function HTManagedBookingModals({
    bookingIdOrCode,
    fallbackBooking = null,
    activeModal,
    onChangeModal,
}: HTManagedBookingModalsProps) {
    const [checkInError, setCheckInError] = useState<string | null>(null);
    const [cancelError, setCancelError] = useState<string | null>(null);

    const isOpen = activeModal !== 'none' && Boolean(bookingIdOrCode);

    const { data: detailRes, isLoading: isDetailLoading } =
        useGetManagedHospitalityBookingByIdQuery(bookingIdOrCode || '', {
            skip: !isOpen || !bookingIdOrCode,
        });

    const [checkInBooking, { isLoading: isCheckingIn }] =
        useCheckInManagedHospitalityBookingMutation();
    const [cancelBooking, { isLoading: isCancelling }] =
        useCancelManagedHospitalityBookingMutation();

    const booking = useMemo<Booking | null>(() => {
        if (detailRes?.data) {
            return mapManagedBookingToUi(detailRes.data);
        }
        return fallbackBooking;
    }, [detailRes, fallbackBooking]);

    const handleClose = () => {
        setCheckInError(null);
        setCancelError(null);
        onChangeModal('none');
    };

    const handleConfirmCheckIn = async (target: Booking, code: string) => {
        const lookupId = target.bookingUuid || bookingIdOrCode || target.id;
        setCheckInError(null);
        try {
            await checkInBooking({ id: lookupId, body: { code } }).unwrap();
            showSuccessToast(
                'Guest Checked In',
                `${target.guest} has been checked in for ${target.event}.`,
            );
            handleClose();
        } catch (err) {
            const msg = extractApiErrorMessage(
                err,
                'Could not verify ticket code. Please check the 4-digit code and try again.',
            );
            setCheckInError(msg);
            showErrorToast('Check-In Failed', msg);
            throw err;
        }
    };

    const handleConfirmCancel = async (target: Booking, reason: string) => {
        const lookupId = target.bookingUuid || bookingIdOrCode || target.id;
        setCancelError(null);
        try {
            await cancelBooking({ id: lookupId, body: { reason } }).unwrap();
            showSuccessToast(
                'Booking Cancelled',
                `Booking ${target.id} for ${target.guest} has been cancelled and the guest has been notified.`,
            );
            handleClose();
        } catch (err) {
            const msg = extractApiErrorMessage(
                err,
                'Could not cancel this booking right now. Please try again.',
            );
            setCancelError(msg);
            showErrorToast('Cancellation Failed', msg);
        }
    };

    return (
        <>
            <HTBookingDetailsModal
                booking={booking}
                isOpen={activeModal === 'details'}
                isLoading={isDetailLoading}
                onClose={handleClose}
                onCheckInClick={() => {
                    setCheckInError(null);
                    onChangeModal('check-in');
                }}
                onCancelClick={() => {
                    setCancelError(null);
                    onChangeModal('cancel');
                }}
            />

            <HTCheckInGuestModal
                booking={booking}
                isOpen={activeModal === 'check-in'}
                isSubmitting={isCheckingIn}
                errorMessage={checkInError}
                onClearError={() => setCheckInError(null)}
                onClose={handleClose}
                onConfirmCheckIn={handleConfirmCheckIn}
            />

            <HTCancelBookingModal
                booking={booking}
                isOpen={activeModal === 'cancel'}
                isSubmitting={isCancelling}
                errorMessage={cancelError}
                onClearError={() => setCancelError(null)}
                onClose={handleClose}
                onConfirmCancel={handleConfirmCancel}
            />
        </>
    );
}
