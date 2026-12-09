// ─── Hospitality Listings: Parks & Nature Types ───────────────────────────────

import type { DestinationPagination, DestinationRating, DestinationState } from './destinations.types';

export interface ParkTicketTierPayload {
    name: string; // e.g. "VVIP"
    price: number; // e.g. 340000 (0 for free)
    availableQuantity: number;
    description?: string;
}

export interface ParkTicketTier {
    id: string;
    name: string;
    price: string | number;
    availableQuantity: number;
    description?: string;
}

// ─── Query Parameters ──────────────────────────────────────────────────────────

export interface GetParkListingsParams {
    page?: number;
    limit?: number;
}

// ─── List Item Schema ─────────────────────────────────────────────────────────

export interface ParkListItem {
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
    lowestTicketPrice?: string | number | null;
    createdAt?: string;
}

// ─── Detail Schema ────────────────────────────────────────────────────────────

export interface ParkListingDetail {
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
    ticketTiers?: ParkTicketTier[];
    rating?: DestinationRating;
    createdAt?: string;
    updatedAt?: string;
}

// ─── Create & Update Payloads ──────────────────────────────────────────────────

export interface CreateParkPayload {
    name: string;
    category: string; // e.g. "game_reserve", "national_park", "nature_reserve", "wildlife_sanctuary"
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
    ticketTiers?: ParkTicketTierPayload[];
}

export type UpdateParkPayload = Partial<CreateParkPayload>;

// ─── Responses ────────────────────────────────────────────────────────────────

export interface ParkListingsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: ParkListItem[];
    pagination?: DestinationPagination;
}

export interface ParkListingDetailResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: ParkListingDetail;
    errors?: any;
}

export interface CreateParkResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: ParkListingDetail;
    errors?: Record<string, string[] | string>;
}

export interface DeleteParkResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data?: any;
}
