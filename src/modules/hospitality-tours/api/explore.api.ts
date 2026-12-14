import { baseApi } from '@shared/api/baseApi';
import type {
    ExploreSharedFilterParams,
    GetExploreListingsParams,
    GetExploreCategoriesParams,
    ExploreListingsResponse,
    ExploreCategoriesResponse,
    ExploreListingDetailResponse,
} from '../types/explore.types';
import type {
    DestinationReviewsResponse,
    AddDestinationReviewPayload,
    AddDestinationReviewResponse,
} from '../types/destinations.types';

/**
 * Serializes shared Explore filter params strictly so blank/invalid fields are omitted
 * (the backend rejects unknown params, search < 2 chars, inverted ranges, or incomplete geo).
 */
function buildSharedFilterParams(
    params?: ExploreSharedFilterParams | void,
): Record<string, string | number> {
    const out: Record<string, string | number> = {};
    if (!params) return out;

    const trimmedSearch = params.search?.trim();
    if (trimmedSearch && trimmedSearch.length >= 2) {
        out.search = trimmedSearch;
    }

    const trimmedStateId = params.stateId?.trim();
    if (trimmedStateId) {
        out.stateId = trimmedStateId;
    }

    const trimmedCity = params.city?.trim();
    if (trimmedCity && trimmedCity.length >= 2) {
        out.city = trimmedCity;
    }

    const hasMinPrice = typeof params.minPrice === 'number' && Number.isFinite(params.minPrice) && params.minPrice >= 0;
    const hasMaxPrice = typeof params.maxPrice === 'number' && Number.isFinite(params.maxPrice) && params.maxPrice >= 0;

    if (hasMinPrice && hasMaxPrice) {
        if (params.maxPrice! >= params.minPrice!) {
            out.minPrice = params.minPrice!;
            out.maxPrice = params.maxPrice!;
        }
    } else if (hasMinPrice) {
        out.minPrice = params.minPrice!;
    } else if (hasMaxPrice) {
        out.maxPrice = params.maxPrice!;
    }

    const startDate = params.startDate?.trim();
    const endDate = params.endDate?.trim();
    if (startDate && endDate) {
        if (endDate >= startDate) {
            out.startDate = startDate;
            out.endDate = endDate;
        }
    } else if (startDate) {
        out.startDate = startDate;
    } else if (endDate) {
        out.endDate = endDate;
    }

    if (
        typeof params.minRating === 'number' &&
        Number.isFinite(params.minRating) &&
        params.minRating >= 1 &&
        params.minRating <= 5
    ) {
        out.minRating = params.minRating;
    }

    const hasGeo =
        typeof params.latitude === 'number' &&
        typeof params.longitude === 'number' &&
        Number.isFinite(params.latitude) &&
        Number.isFinite(params.longitude);

    if (hasGeo) {
        out.latitude = params.latitude!;
        out.longitude = params.longitude!;
        if (
            typeof params.radiusKm === 'number' &&
            Number.isFinite(params.radiusKm) &&
            params.radiusKm >= 1 &&
            params.radiusKm <= 1500
        ) {
            out.radiusKm = params.radiusKm;
        }
    }

    return out;
}

export const exploreApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // 1. Unified Explore listings (all 5 types, filtered & ranked)
        getExploreListings: builder.query<ExploreListingsResponse, GetExploreListingsParams | void>({
            query: (params) => {
                const queryParams = buildSharedFilterParams(params);

                if (params?.page && params.page >= 1) queryParams.page = params.page;
                if (params?.limit && params.limit >= 1) queryParams.limit = params.limit;

                const trimmedCategories = params?.categories?.trim();
                if (trimmedCategories) {
                    queryParams.categories = trimmedCategories;
                    // Backend requires exactly one category when sending subCategories
                    const isSingleCategory = !trimmedCategories.includes(',');
                    const trimmedSubCategories = params?.subCategories?.trim();
                    if (isSingleCategory && trimmedSubCategories) {
                        queryParams.subCategories = trimmedSubCategories;
                    }
                }

                if (params?.sort) {
                    if (params.sort !== 'distance' || ('latitude' in queryParams && 'longitude' in queryParams)) {
                        queryParams.sort = params.sort;
                    }
                }

                return {
                    url: '/api/v1/hospitality/explore',
                    method: 'GET',
                    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
                };
            },
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map(({ id }) => ({ type: 'HospitalityDestination' as const, id })),
                          { type: 'HospitalityDestination' as const, id: 'EXPLORE_LIST' },
                      ]
                    : [{ type: 'HospitalityDestination' as const, id: 'EXPLORE_LIST' }],
        }),

        // 2. Explore categories with live counts & admin-managed sub-categories
        getExploreCategories: builder.query<ExploreCategoriesResponse, GetExploreCategoriesParams | void>({
            query: (params) => {
                const queryParams = buildSharedFilterParams(params);
                return {
                    url: '/api/v1/hospitality/explore/categories',
                    method: 'GET',
                    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
                };
            },
            providesTags: [{ type: 'HospitalityDestination' as const, id: 'EXPLORE_CATEGORIES' }],
        }),

        // 3. View any published listing by ID (any type)
        getExploreListingById: builder.query<ExploreListingDetailResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/explore/listings/${id}`,
                method: 'GET',
            }),
            providesTags: (_result, _error, id) => [{ type: 'HospitalityDestination' as const, id }],
        }),

        // 4. List reviews for any explore listing
        getExploreListingReviews: builder.query<
            DestinationReviewsResponse,
            string | { id: string; page?: number; limit?: number }
        >({
            query: (arg) => {
                const id = typeof arg === 'string' ? arg : arg.id;
                const params =
                    typeof arg === 'object' ? { page: arg.page, limit: arg.limit } : undefined;
                return {
                    url: `/api/v1/hospitality/explore/listings/${id}/reviews`,
                    method: 'GET',
                    params,
                };
            },
            providesTags: (_result, _error, arg) => {
                const id = typeof arg === 'string' ? arg : arg.id;
                return [{ type: 'HospitalityReview' as const, id }];
            },
        }),

        // 5. Rate and review any explore listing
        addExploreListingReview: builder.mutation<
            AddDestinationReviewResponse,
            { id: string; payload: AddDestinationReviewPayload }
        >({
            query: ({ id, payload }) => ({
                url: `/api/v1/hospitality/explore/listings/${id}/reviews`,
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'HospitalityReview' as const, id },
                { type: 'HospitalityDestination' as const, id },
                { type: 'HospitalityDestination' as const, id: 'EXPLORE_LIST' },
            ],
        }),
    }),
});

export const {
    useGetExploreListingsQuery,
    useGetExploreCategoriesQuery,
    useGetExploreListingByIdQuery,
    useGetExploreListingReviewsQuery,
    useAddExploreListingReviewMutation,
} = exploreApi;
