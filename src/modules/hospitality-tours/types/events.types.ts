// ─── Hospitality Listings: Events & Festivals Types ─────────────────────────

import type { DestinationPagination, DestinationRating, DestinationState } from './destinations.types';

export interface EventScheduleItemPayload {
    date: string; // YYYY-MM-DD
    time: string; // 24-hour HH:MM, e.g. "10:00"
    title: string;
    stateId: string;
    city: string;
    description?: string;
}

export interface EventScheduleItem {
    id: string;
    date: string;
    time: string;
    title: string;
    state?: DestinationState | null;
    city: string;
    description?: string;
}

export interface EventTicketTierPayload {
    name: string; // e.g. "VVIP"
    price: number; // e.g. 340000
    availableQuantity: number;
    description?: string;
}

export interface EventTicketTier {
    id: string;
    name: string;
    price: string | number;
    availableQuantity: number;
    description?: string;
}

// ─── Query Parameters ──────────────────────────────────────────────────────────

export interface GetEventListingsParams {
    page?: number;
    limit?: number;
}

// ─── List Item Schema ─────────────────────────────────────────────────────────

export interface EventListItem {
    id: string;
    name: string;
    hospitalityCategory?: PublicHospitalityCategory | null;
    category: string;
    status: 'draft' | 'published' | 'archived' | string;
    description: string;
    city: string;
    state?: DestinationState | null;
    coverPhotoUrl?: string;
    rating?: DestinationRating;
    isFavorite?: boolean;
    ticketTierCount?: number;
    lowestTicketPrice?: string | null;
    eventType: EventSubCategory | string;
    startDate: string;
    startTime: string;
    endDate?: string | null;
    endTime?: string | null;
    startsAt?: string;
    endsAt?: string;
    createdAt?: string;
}

// ─── Detail Schema ────────────────────────────────────────────────────────────

export interface EventListingDetail {
    id: string;
    listingType?: string;
    hospitalityCategory?: PublicHospitalityCategory | null;
    status: 'draft' | 'published' | 'archived' | string;
    publishedAt?: string | null;
    name: string;
    eventType: EventSubCategory | string;
    category: string;
    description: string;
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
    expectedAttendees?: number;
    videoTourUrl?: string;
    startDate: string;
    startTime: string;
    endDate?: string | null;
    endTime?: string | null;
    startsAt?: string;
    endsAt?: string;
    schedule?: EventScheduleItem[];
    ticketTiers?: EventTicketTier[];
    rating?: DestinationRating;
    createdAt?: string;
    updatedAt?: string;
}

// ─── Create & Update Payloads ──────────────────────────────────────────────────

export interface CreateEventPayload {
    name: string;
    eventType: string; // sub-category UUID from GET /hospitality/listings/events/sub-categories
    category?: string; // optional: backend derives from eventType's slug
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
    expectedAttendees?: number;
    videoTourUrl?: string;
    startDate: string; // YYYY-MM-DD
    startTime: string; // HH:MM
    endDate?: string; // YYYY-MM-DD
    endTime?: string; // HH:MM
    scheduleItems?: EventScheduleItemPayload[];
    ticketTiers?: EventTicketTierPayload[];
}

export type UpdateEventPayload = Partial<CreateEventPayload>;

// ─── Responses ────────────────────────────────────────────────────────────────

export interface EventListingsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: EventListItem[];
    pagination?: DestinationPagination;
}

export interface EventListingDetailResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: EventListingDetail;
    errors?: any;
}

export interface CreateEventResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: EventListingDetail;
    errors?: Record<string, string[] | string>;
}

export interface DeleteEventResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data?: unknown;
}

// ─── Event Sub-Categories (GET /hospitality/listings/events/sub-categories) ──

export interface EventSubCategory {
    id: string;
    name: string;
    slug: string;
}

export interface EventSubCategoriesResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: EventSubCategory[];
    errors?: Record<string, string[] | string> | null;
}

// ─── Public Events & Featured Events (GET /hospitality/events[/*]) ────────────

export interface PublicHospitalityCategory {
    id: string;
    name: string;
    fullName: string;
    slug: string;
}

export interface PublicEventAvailability {
    alwaysAvailable?: boolean;
    startDate?: string | null;
    endDate?: string | null;
    startTime?: string | null;
    endTime?: string | null;
    startsAt?: string | null;
    endsAt?: string | null;
    openingTime?: string | null;
    closingTime?: string | null;
}

export interface PublicEventTypeRef {
    id?: string;
    name?: string;
    slug?: string;
}

export interface PublicEventDetails {
    eventType?: PublicEventTypeRef | string | null;
    expectedAttendees?: number | null;
    expectedNumber?: number | null;
    startDate?: string | null;
    endDate?: string | null;
    startTime?: string | null;
    endTime?: string | null;
    fromDate?: string | null;
    toDate?: string | null;
    price?: string | number | null;
}

export interface PublicHospitalityEventItem {
    id: string;
    listingType: string;
    hospitalityCategory?: PublicHospitalityCategory | null;
    category: string;
    name: string;
    description: string;
    city: string;
    state?: DestinationState | null;
    latitude?: number | null;
    longitude?: number | null;
    coverPhotoUrl?: string | null;
    rating?: DestinationRating;
    startingPrice?: string | number | null;
    isFree?: boolean;
    priceUnit?: string | null;
    availability?: PublicEventAvailability | null;
    details?: PublicEventDetails | null;
    distanceKm?: number | null;
    isFavorite?: boolean;
    createdAt?: string;
}

export interface GetPublicEventsParams {
    page?: number;
    limit?: number;
    subCategories?: string;
    search?: string;
}

export interface GetFeaturedEventsParams {
    limit?: number;
    subCategories?: string;
    search?: string;
}

export interface PublicEventsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: PublicHospitalityEventItem[];
    pagination?: DestinationPagination;
    errors?: Record<string, string[] | string> | null;
}

export interface FeaturedEventsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: PublicHospitalityEventItem[];
    errors?: Record<string, string[] | string> | null;
}
