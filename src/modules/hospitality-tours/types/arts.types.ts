// ─── Hospitality Listings: Arts & Culture Types ───────────────────────────────

import type {
    DestinationPagination,
    DestinationRating,
    DestinationState,
    HospitalityCategoryRef,
} from './destinations.types';
import type { ParkTicketTier, ParkTicketTierPayload } from './parks.types';

// ─── Query Parameters ──────────────────────────────────────────────────────────

export interface GetArtListingsParams {
    page?: number;
    limit?: number;
}

// ─── List Item Schema ─────────────────────────────────────────────────────────

export interface ArtListItem {
    id: string;
    name: string;
    hospitalityCategory?: HospitalityCategoryRef | null;
    category: string;
    status: 'draft' | 'published' | 'archived' | string;
    description: string;
    city: string;
    state?: DestinationState | null;
    coverPhotoUrl?: string;
    rating?: DestinationRating;
    ticketTierCount?: number;
    lowestTicketPrice?: string | number | null;
    openingTime?: string | null;
    closingTime?: string | null;
    createdAt?: string;
}

// ─── Detail Schema ────────────────────────────────────────────────────────────

export interface ArtListingDetail {
    id: string;
    listingType?: string;
    hospitalityCategory?: HospitalityCategoryRef | null;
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
    openingTime?: string | null;
    closingTime?: string | null;
    ticketTiers?: ParkTicketTier[];
    rating?: DestinationRating;
    createdAt?: string;
    updatedAt?: string;
}

// ─── Create & Update Payloads ──────────────────────────────────────────────────

export interface CreateArtPayload {
    name: string;
    category: string; // e.g. "museum", "art_gallery", "cultural_center", "heritage_site"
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
    openingTime?: string;
    closingTime?: string;
    ticketTiers?: ParkTicketTierPayload[];
}

export type UpdateArtPayload = Partial<CreateArtPayload>;

// ─── Responses ────────────────────────────────────────────────────────────────

export interface ArtListingsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: ArtListItem[];
    pagination?: DestinationPagination;
}

export interface ArtListingDetailResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: ArtListingDetail;
    errors?: Record<string, string[] | string> | null;
}

export interface CreateArtResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: ArtListingDetail;
    errors?: Record<string, string[] | string>;
}

export interface DeleteArtResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data?: unknown;
}
