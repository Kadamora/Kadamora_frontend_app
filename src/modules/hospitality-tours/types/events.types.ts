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
    category: string;
    status: 'draft' | 'published' | 'archived' | string;
    description: string;
    city: string;
    state?: DestinationState | null;
    coverPhotoUrl?: string;
    rating?: DestinationRating;
    ticketTierCount?: number;
    lowestTicketPrice?: string | null;
    eventType: string;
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
    status: 'draft' | 'published' | 'archived' | string;
    publishedAt?: string | null;
    name: string;
    eventType: string;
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
    eventType: string; // e.g. "festival", "concert"
    category: string; // e.g. "culture_heritage"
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
    data?: any;
}
