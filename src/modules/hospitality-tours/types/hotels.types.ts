// ─── Hospitality Listings: Hotels & Resorts Types ─────────────────────────────

import type { DestinationPagination, DestinationRating, DestinationState } from './destinations.types';

export interface HotelRoomPayload {
    name: string; // unique within the hotel, case-insensitive
    pricePerNight: number; // in naira, at least 1, at most 2 decimal places
    description?: string;
    amenities?: string[];
    maxGuests?: number;
    roomCount?: number;
}

export interface HotelRoom {
    id: string;
    name: string;
    pricePerNight: string | number;
    description?: string;
    amenities?: string[];
    maxGuests?: number;
    roomCount?: number;
}

export interface HotelHouseRules {
    petsAllowed: boolean;
    childrenWelcome: boolean;
    smokingAllowed: boolean;
    eventsAllowed: boolean;
}

// ─── Query Parameters ──────────────────────────────────────────────────────────

export interface GetHotelListingsParams {
    page?: number;
    limit?: number;
}

// ─── List Item Schema ─────────────────────────────────────────────────────────

export interface HotelListItem {
    id: string;
    name: string;
    category: string;
    status: 'draft' | 'published' | 'archived' | string;
    description: string;
    city: string;
    state?: DestinationState | null;
    coverPhotoUrl?: string;
    rating?: DestinationRating;
    roomTypeCount?: number;
    lowestPricePerNight?: string | number | null;
    createdAt?: string;
}

// ─── Detail Schema ────────────────────────────────────────────────────────────

export interface HotelListingDetail {
    id: string;
    listingType?: string;
    status: 'draft' | 'published' | 'archived' | string;
    publishedAt?: string | null;
    name: string;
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
    videoTourUrl?: string;
    rating?: DestinationRating;
    checkInTime: string;
    checkOutTime: string;
    cancellationPolicy: string;
    houseRules?: HotelHouseRules;
    additionalNote?: string;
    rooms?: HotelRoom[];
    createdAt?: string;
    updatedAt?: string;
}

// ─── Create & Update Payloads ──────────────────────────────────────────────────

export interface CreateHotelPayload {
    name: string;
    category: string; // e.g. "hotel", "resort", "luxury_hotel"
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
    videoTourUrl?: string;
    rooms?: HotelRoomPayload[];
    checkInTime: string; // 24-hr HH:MM e.g. "14:00"
    checkOutTime: string; // 24-hr HH:MM e.g. "12:00"
    cancellationPolicy: string; // e.g. "flexible", "moderate", "strict"
    petsAllowed?: boolean;
    childrenWelcome?: boolean;
    smokingAllowed?: boolean;
    eventsAllowed?: boolean;
    additionalNote?: string;
}

export type UpdateHotelPayload = Partial<CreateHotelPayload>;

// ─── Responses ────────────────────────────────────────────────────────────────

export interface HotelListingsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HotelListItem[];
    pagination?: DestinationPagination;
}

export interface HotelListingDetailResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HotelListingDetail;
    errors?: any;
}

export interface CreateHotelResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HotelListingDetail;
    errors?: Record<string, string[] | string>;
}

export interface DeleteHotelResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data?: any;
}
