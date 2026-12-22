import type { Booking, BookingStatus } from '../types';
import type {
    HospitalityBookingApiStatus,
    HospitalityManagedBooking,
} from '../types/bookings.types';

export function formatBookingDate(dateStr?: string | null): string {
    if (!dateStr) return '—';
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-US', {
        month: 'long',
        day: '2-digit',
        year: 'numeric',
    });
}

export function formatBookingDateTime(iso?: string | null): string {
    if (!iso) return '—';
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return iso;
    try {
        return parsed.toLocaleString('en-US', {
            timeZone: 'Africa/Lagos',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    } catch {
        return parsed.toLocaleString('en-US');
    }
}

export function formatBookingCurrency(amount: number, prefix: 'NGN' | '₦' | string = 'NGN'): string {
    const formatted = Number(amount || 0).toLocaleString('en-US');
    return prefix === '₦' ? `₦${formatted}` : `${prefix} ${formatted}`;
}

export function mapApiBookingStatusToUi(status: HospitalityBookingApiStatus): BookingStatus {
    if (status === 'confirmed') return 'Confirmed';
    if (status === 'pending') return 'Pending';
    return 'Cancelled';
}

export function mapManagedBookingToUi(item: HospitalityManagedBooking): Booking {
    const displayDate = item.date || item.checkIn || item.createdAt;
    return {
        id: item.code || item.id,
        bookingUuid: item.id,
        guest: item.guest?.fullName || 'Guest',
        email: item.guest?.email || undefined,
        phoneNumber: item.guest?.phoneNumber ?? null,
        event: item.listing?.name || 'Hospitality Listing',
        listingId: item.listing?.id,
        listingType: item.listing?.listingType,
        listingCategory: item.listing?.category,
        date: displayDate,
        checkIn: item.checkIn,
        checkOut: item.checkOut,
        nights: item.nights,
        tickets: item.quantity ?? 1,
        guestsCount: item.guests,
        ticketTier: item.itemName || 'General Admission',
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
        serviceFee: item.serviceFee,
        amount: item.total ?? 0,
        currency: item.currency || 'NGN',
        paymentMethod: item.paymentMethod || undefined,
        remarks: item.remarks,
        status: mapApiBookingStatusToUi(item.status),
        checkedIn: Boolean(item.checkedIn),
        checkedInAt: item.checkedInAt,
        cancelledAt: item.cancelledAt,
        cancellationReason: item.cancellationReason,
        refundStatus: item.refund?.status ?? null,
        refundAmount: item.refund?.amount ?? null,
        refundedAt: item.refund?.refundedAt ?? null,
    };
}
