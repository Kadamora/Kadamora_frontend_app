import { baseApi } from '@shared/api/baseApi';
import type {
    GetHospitalityFavoritesParams,
    HospitalityFavoritesResponse,
    AddHospitalityFavoriteResponse,
    RemoveHospitalityFavoriteResponse,
} from '../types/favorites.types';

export const hospitalityFavoritesApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // 1. Get caller's favourite listings (most recently favourited first)
        getHospitalityFavorites: builder.query<
            HospitalityFavoritesResponse,
            GetHospitalityFavoritesParams | void
        >({
            query: (params) => {
                // Backend rejects unknown query parameters — serialize strictly
                const queryParams: Record<string, string | number> = {};
                if (params?.page && params.page >= 1) queryParams.page = params.page;
                if (params?.limit && params.limit >= 1) queryParams.limit = params.limit;
                const trimmedCategories = params?.categories?.trim();
                if (trimmedCategories) {
                    queryParams.categories = trimmedCategories;
                }

                return {
                    url: '/api/v1/hospitality/favorites',
                    method: 'GET',
                    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
                };
            },
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map(({ id }) => ({
                              type: 'HospitalityFavorite' as const,
                              id,
                          })),
                          { type: 'HospitalityFavorite' as const, id: 'LIST' },
                      ]
                    : [{ type: 'HospitalityFavorite' as const, id: 'LIST' }],
        }),

        // 2. Add a published listing of any type to favourites
        addHospitalityFavorite: builder.mutation<AddHospitalityFavoriteResponse, string>({
            query: (listingId) => ({
                url: `/api/v1/hospitality/favorites/${listingId}`,
                method: 'POST',
            }),
            invalidatesTags: (_result, _error, listingId) => [
                { type: 'HospitalityFavorite' as const, id: listingId },
                { type: 'HospitalityFavorite' as const, id: 'LIST' },
                { type: 'HospitalityDestination' as const, id: listingId },
                { type: 'HospitalityDestination' as const, id: 'EXPLORE_LIST' },
                { type: 'HospitalityEvent' as const, id: listingId },
                { type: 'HospitalityEvent' as const, id: 'PUBLIC_LIST' },
                { type: 'HospitalityEvent' as const, id: 'FEATURED_LIST' },
            ],
        }),

        // 3. Remove a listing from favourites
        removeHospitalityFavorite: builder.mutation<RemoveHospitalityFavoriteResponse, string>({
            query: (listingId) => ({
                url: `/api/v1/hospitality/favorites/${listingId}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, listingId) => [
                { type: 'HospitalityFavorite' as const, id: listingId },
                { type: 'HospitalityFavorite' as const, id: 'LIST' },
                { type: 'HospitalityDestination' as const, id: listingId },
                { type: 'HospitalityDestination' as const, id: 'EXPLORE_LIST' },
                { type: 'HospitalityEvent' as const, id: listingId },
                { type: 'HospitalityEvent' as const, id: 'PUBLIC_LIST' },
                { type: 'HospitalityEvent' as const, id: 'FEATURED_LIST' },
            ],
        }),
    }),
});

export const {
    useGetHospitalityFavoritesQuery,
    useAddHospitalityFavoriteMutation,
    useRemoveHospitalityFavoriteMutation,
} = hospitalityFavoritesApi;
