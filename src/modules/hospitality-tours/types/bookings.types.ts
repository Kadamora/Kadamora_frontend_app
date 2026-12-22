// ─── Hospitality Booking Management Types (from hospitalityToursEndpoint.md) ──

export type ManagedBookingStatusFilter =
    | 'pending'
    | 'confirmed'
    | 'checked_in'
    | 'cancelled';

export type HospitalityBookingApiStatus =
    | 'pending'
    | 'confirmed'
    | 'cancelled'
    | 'failed'
    | 'refund_required'
    | 'expired';

export interface HospitalityBookingGuest {
    fullName: string;
    email: string;
    phoneNumber?: string | null;
}

export interface HospitalityBookingListingSummary {
    id: string;
    name: string;
    listingType: string;
    category: string;
}

export interface HospitalityBookingRefund {
    status: 'pending' | 'refunded';
    amount: number;
    refundedAt: string | null;
}

export interface HospitalityManagedBooking {
    id: string;
    code: string;
    status: HospitalityBookingApiStatus;
    guest: HospitalityBookingGuest;
    listing: HospitalityBookingListingSummary;
    itemName: string;
    unitPrice: number;
    quantity: number;
    guests: number | null;
    date: string | null;
    checkIn: string | null;
    checkOut: string | null;
    nights: number | null;
    subtotal: number;
    serviceFee: number;
    total: number;
    currency: string;
    paymentMethod: string | null;
    remarks: string | null;
    paidAt: string | null;
    confirmedAt: string | null;
    checkedIn: boolean;
    checkedInAt: string | null;
    cancelledAt: string | null;
    cancellationReason: string | null;
    refund: HospitalityBookingRefund | null;
    createdAt: string;
}

export interface HospitalityManagedBookingsPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface GetManagedHospitalityBookingsParams {
    page?: number;
    limit?: number;
    status?: ManagedBookingStatusFilter;
    search?: string;
    listingId?: string;
}

export interface CheckInManagedBookingDto {
    /** 4-digit numeric check-in code from the guest's ticket */
    code: string;
}

export interface CancelManagedBookingDto {
    /** Plain text reason (5–500 chars) emailed to the guest */
    reason: string;
}

export interface HospitalityManagedBookingsListResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        items: HospitalityManagedBooking[];
        pagination: HospitalityManagedBookingsPagination;
    };
    errors?: Record<string, string[]> | null;
}

export interface HospitalityManagedBookingDetailResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityManagedBooking;
    errors?: Record<string, string[]> | null;
}
