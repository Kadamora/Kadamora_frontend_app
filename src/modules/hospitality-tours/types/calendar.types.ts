// ─── Hospitality Owner Calendar Types (from hospitalityToursEndpoint.md) ─────

import type {
    HospitalityReviewFiltersData,
    HospitalityReviewFiltersResponse,
    HospitalityReviewListingTypeValue,
} from './reviews.types';

export type HospitalityCalendarListingTypeValue = HospitalityReviewListingTypeValue;

export type HospitalityCalendarFiltersData = HospitalityReviewFiltersData;
export type HospitalityCalendarFiltersResponse = HospitalityReviewFiltersResponse;

export interface HospitalityCalendarListingSummary {
    id: string;
    name: string;
    listingType: HospitalityCalendarListingTypeValue | string;
    listingTypeLabel: string;
}

export interface HospitalityCalendarItem {
    id: string;
    code: string;
    customerName: string;
    itemName: string;
    quantity: number;
    guests: number;
    listing: HospitalityCalendarListingSummary;
    /** true when the booking has no specific clock time (e.g. hotel stay / park visit / open-schedule) */
    allDay: boolean;
    /** ISO-8601 with +01:00 offset when timed; null when allDay */
    start: string | null;
    /** ISO-8601 with +01:00 offset when timed; null when allDay */
    end: string | null;
    /** YYYY-MM-DD in WAT */
    startDate: string;
    /** YYYY-MM-DD in WAT (inclusive) */
    endDate: string;
}

export interface HospitalityCalendarData {
    from: string;
    to: string;
    timeZone: string;
    utcOffset: string;
    items: HospitalityCalendarItem[];
    truncated: boolean;
}

export interface HospitalityCalendarResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityCalendarData;
    errors?: Record<string, string[]> | null;
}

export interface GetHospitalityCalendarParams {
    /** Inclusive YYYY-MM-DD start date */
    from: string;
    /** Inclusive YYYY-MM-DD end date (max 42 days inclusive from `from`) */
    to: string;
    listingType?: HospitalityCalendarListingTypeValue | string;
    listingId?: string;
    /** Minimum 2 characters, max 100 */
    search?: string;
}
