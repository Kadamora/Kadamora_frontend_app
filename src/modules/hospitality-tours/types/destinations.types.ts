// ─── Hospitality Listings: Cities & Destinations Types ─────────────────────────

export interface DestinationState {
    id: string;
    name: string;
}

export interface DestinationRating {
    average: number;
    count: number;
}

export interface DestinationPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ListingSubCategory {
    id: string;
    name: string;
    slug: string;
}

export interface ListingSubCategoriesResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: ListingSubCategory[];
    errors?: Record<string, string[] | string> | null;
}

export interface HospitalityCategoryRef {
    id: string;
    name: string;
    fullName: string;
    slug: string;
}

// ─── Query Parameters ──────────────────────────────────────────────────────────

export interface GetDestinationListingsParams {
    page?: number;
    limit?: number;
}

// ─── List Item Schema ─────────────────────────────────────────────────────────

export interface DestinationListItem {
    id: string;
    name: string;
    hospitalityCategory?: HospitalityCategoryRef | null;
    category: string;
    status: 'draft' | 'published' | 'archived' | string;
    description: string;
    city: string;
    state?: DestinationState | null;
    fromDate?: string | null;
    toDate?: string | null;
    price?: string | number | null;
    coverPhotoUrl?: string;
    rating?: DestinationRating;
    createdAt?: string;
    updatedAt?: string;
}

// ─── Detail Schema ────────────────────────────────────────────────────────────

export interface DestinationListingDetail {
    id: string;
    listingType?: string;
    hospitalityCategory?: HospitalityCategoryRef | null;
    status: 'draft' | 'published' | 'archived' | string;
    publishedAt?: string | null;
    name: string;
    category: string;
    description: string;
    fromDate?: string | null;
    toDate?: string | null;
    price?: string | number | null;
    expectedNumber?: number | null;
    tags?: string[];
    postOnTimeline?: boolean;
    state?: DestinationState | null;
    city: string;
    address: string;
    latitude?: number | null;
    longitude?: number | null;
    phoneNumber?: string;
    email?: string;
    facebookUrl?: string;
    instagramUrl?: string;
    twitterUrl?: string;
    amenities?: string[];
    coverPhotoUrl: string;
    galleryPhotoUrls?: string[];
    promotionalVideoUrl?: string;
    rating?: DestinationRating;
    createdAt?: string;
    updatedAt?: string;
}

// ─── Create & Update Payloads ──────────────────────────────────────────────────

export interface CreateDestinationPayload {
    name: string;
    category: string;
    fromDate?: string | null;
    toDate?: string | null;
    price?: number;
    expectedNumber?: number;
    description: string;
    tags?: string[];
    postOnTimeline?: boolean;
    stateId: string;
    city: string;
    address: string;
    latitude?: number;
    longitude?: number;
    phoneNumber: string;
    email: string;
    facebookUrl?: string;
    instagramUrl?: string;
    twitterUrl?: string;
    amenities?: string[];
    coverPhotoUrl: string;
    galleryPhotoUrls: string[];
    promotionalVideoUrl?: string;
}

export type UpdateDestinationPayload = Partial<CreateDestinationPayload>;

// ─── Reviews ───────────────────────────────────────────────────────────────────

export interface DestinationReviewer {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    imgUrl?: string;
}

export interface DestinationReviewItem {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    reviewer: DestinationReviewer;
}

export interface AddDestinationReviewPayload {
    rating: number;
    comment: string;
}

// ─── Responses ────────────────────────────────────────────────────────────────

export interface DestinationListingsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: DestinationListItem[];
    pagination?: DestinationPagination;
}

export interface DestinationListingDetailResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: DestinationListingDetail;
    errors?: any;
}

export interface CreateDestinationResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: DestinationListingDetail;
    errors?: Record<string, string[] | string>;
}

export interface DeleteDestinationResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data?: any;
}

export interface DestinationReviewsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: DestinationReviewItem[];
    summary?: DestinationRating;
    pagination?: DestinationPagination;
}

export interface AddDestinationReviewResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: DestinationReviewItem;
    summary?: DestinationRating;
}
