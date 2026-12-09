// ─── Hospitality Owner Reviews Types (from hospitality-api-endpoints.json) ────

export type HospitalityReviewListingTypeValue =
    | 'city_destination'
    | 'event_festival'
    | 'park_nature'
    | 'hotel_resort'
    | 'arts_culture';

export interface HospitalityReviewListingTypeOption {
    value: HospitalityReviewListingTypeValue | string;
    label: string;
}

export interface HospitalityReviewListingOption {
    id: string;
    name: string;
    listingType: HospitalityReviewListingTypeValue | string;
    listingTypeLabel: string;
}

export interface HospitalityReviewFiltersData {
    listingTypes: HospitalityReviewListingTypeOption[];
    listings: HospitalityReviewListingOption[];
}

export interface HospitalityReviewFiltersResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityReviewFiltersData;
    errors?: Record<string, string[]> | null;
}

export interface HospitalityOwnerReviewReviewer {
    name: string;
    imgUrl?: string | null;
}

export interface HospitalityOwnerReviewListing {
    id: string;
    name: string;
    listingType: HospitalityReviewListingTypeValue | string;
    listingTypeLabel: string;
}

export interface HospitalityOwnerReview {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    reviewer: HospitalityOwnerReviewReviewer;
    listing: HospitalityOwnerReviewListing;
}

export interface HospitalityReviewsCursorPagination {
    limit: number;
    hasMore: boolean;
    nextCursor: string | null;
}

export interface GetHospitalityOwnerReviewsParams {
    listingType?: HospitalityReviewListingTypeValue | string;
    listingId?: string;
    search?: string;
    cursor?: string;
    limit?: number;
}

export interface HospitalityOwnerReviewsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityOwnerReview[];
    pagination: HospitalityReviewsCursorPagination;
}
