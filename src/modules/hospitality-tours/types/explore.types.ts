// ─── Hospitality Explore Types (GET /hospitality/explore/*) ───────────────────

import type {
    DestinationPagination,
    DestinationRating,
    DestinationState,
    HospitalityCategoryRef,
    ListingSubCategory,
    DestinationListingDetail,
} from './destinations.types';
import type { EventListingDetail } from './events.types';
import type { ParkListingDetail } from './parks.types';
import type { HotelListingDetail } from './hotels.types';
import type { ArtListingDetail } from './arts.types';

export type ExploreListingType =
    | 'city_destination'
    | 'park_nature'
    | 'event_festival'
    | 'hotel_resort'
    | 'arts_culture';

export type ExploreCategorySlug =
    | 'festival'
    | 'destination'
    | 'park'
    | 'hotel'
    | 'arts-culture';

export type ExploreSortOption =
    | 'recommended'
    | 'soonest'
    | 'newest'
    | 'rating'
    | 'price_asc'
    | 'price_desc'
    | 'distance';

export interface ExploreSharedFilterParams {
    search?: string;
    stateId?: string;
    city?: string;
    minPrice?: number;
    maxPrice?: number;
    startDate?: string; // YYYY-MM-DD
    endDate?: string;   // YYYY-MM-DD
    minRating?: number;
    latitude?: number;
    longitude?: number;
    radiusKm?: number;
}

export interface GetExploreListingsParams extends ExploreSharedFilterParams {
    page?: number;
    limit?: number;
    categories?: string;    // comma-separated category slugs
    subCategories?: string; // comma-separated sub-category slugs (requires single category)
    sort?: ExploreSortOption;
}

export type GetExploreCategoriesParams = ExploreSharedFilterParams;

// ─── Category With Count & Sub-Categories ────────────────────────────────────

export interface HospitalityCategoryWithCount {
    id: string;
    name: string;
    fullName: string;
    slug: ExploreCategorySlug | string;
    listingType: ExploreListingType;
    subCategories: ListingSubCategory[];
    listingCount: number;
}

export interface ExploreCategoriesResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityCategoryWithCount[];
    errors?: Record<string, string[] | string> | null;
}

// ─── Unified Explore Card ────────────────────────────────────────────────────

export interface ExploreAvailability {
    alwaysAvailable: boolean;
    startDate?: string | null;
    endDate?: string | null;
    startTime?: string | null;
    endTime?: string | null;
    startsAt?: string | null;
    endsAt?: string | null;
    openingTime?: string | null;
    closingTime?: string | null;
}

export interface ExploreCardDetails {
    // city_destination
    fromDate?: string | null;
    toDate?: string | null;
    price?: string | null;
    expectedNumber?: number | null;
    // park_nature / event_festival / arts_culture
    ticketTierCount?: number;
    lowestTicketPrice?: string | null;
    // event_festival
    eventType?: ListingSubCategory | null;
    expectedAttendees?: number | null;
    startDate?: string | null;
    startTime?: string | null;
    endDate?: string | null;
    endTime?: string | null;
    startsAt?: string | null;
    endsAt?: string | null;
    // hotel_resort
    roomTypeCount?: number;
    lowestPricePerNight?: string | null;
    checkInTime?: string | null;
    checkOutTime?: string | null;
    // arts_culture
    openingTime?: string | null;
    closingTime?: string | null;
}

export interface ExploreListingCard {
    id: string;
    listingType: ExploreListingType;
    hospitalityCategory?: HospitalityCategoryRef | null;
    category: string;
    name: string;
    description: string;
    city?: string | null;
    state?: DestinationState | null;
    latitude?: number | null;
    longitude?: number | null;
    coverPhotoUrl?: string | null;
    rating?: DestinationRating;
    startingPrice?: string | null;
    isFree?: boolean;
    priceUnit?: 'person' | 'night';
    availability?: ExploreAvailability | null;
    details?: ExploreCardDetails | null;
    distanceKm?: number | null;
    isFavorite: boolean;
    createdAt: string;
}

export interface ExploreListingsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: ExploreListingCard[];
    pagination?: DestinationPagination;
    errors?: Record<string, string[] | string> | null;
}

// ─── Single Explore Listing Detail (Any Type) ────────────────────────────────

export interface ExploreListingHost {
    businessName: string;
}

export type AnyExploreListingDetail = (
    | DestinationListingDetail
    | EventListingDetail
    | ParkListingDetail
    | HotelListingDetail
    | ArtListingDetail
) & {
    listingType: ExploreListingType;
    host?: ExploreListingHost | null;
    isFavorite?: boolean;
};

export interface ExploreListingDetailResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: AnyExploreListingDetail;
    errors?: Record<string, string[] | string> | null;
}
