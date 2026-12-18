// ─── Hospitality Favourites Types (/hospitality/favorites) ───────────────────

import type { DestinationPagination } from './destinations.types';
import type { ExploreListingCard } from './explore.types';

export interface GetHospitalityFavoritesParams {
    page?: number;
    limit?: number;
    /** Category slugs from GET /hospitality/explore/categories, comma-separated (e.g. "festival,hotel") */
    categories?: string;
}

export interface HospitalityFavoriteCard extends ExploreListingCard {
    isFavorite: true;
    favoritedAt: string;
}

export interface HospitalityFavoritesResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityFavoriteCard[];
    errors?: Record<string, string[] | string> | null;
    pagination?: DestinationPagination;
}

export interface AddHospitalityFavoriteResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        listingId: string;
        isFavorite: true;
        favoritedAt: string;
    };
    errors?: Record<string, string[] | string> | null;
}

export interface RemoveHospitalityFavoriteResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        listingId: string;
        isFavorite: false;
    };
    errors?: Record<string, string[] | string> | null;
}
