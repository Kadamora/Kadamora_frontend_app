import { baseApi } from '@shared/api/baseApi';
import type {
    GetArtListingsParams,
    ArtListingsResponse,
    ArtListingDetailResponse,
    CreateArtPayload,
    CreateArtResponse,
    UpdateArtPayload,
    DeleteArtResponse,
} from '../types/arts.types';
import type {
    DestinationReviewsResponse,
    AddDestinationReviewPayload,
    AddDestinationReviewResponse,
    ListingSubCategoriesResponse,
} from '../types/destinations.types';

export const artsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // 1. List caller's Arts & Culture listings
        getArtListings: builder.query<ArtListingsResponse, GetArtListingsParams | void>({
            query: (params) => ({
                url: '/api/v1/hospitality/listings/arts-culture',
                method: 'GET',
                params: params ? { page: params.page, limit: params.limit } : undefined,
            }),
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map(({ id }) => ({ type: 'HospitalityArt' as const, id })),
                          { type: 'HospitalityArt' as const, id: 'LIST' },
                      ]
                    : [{ type: 'HospitalityArt' as const, id: 'LIST' }],
        }),

        // 2. Get single Arts & Culture listing by ID
        getArtListingById: builder.query<ArtListingDetailResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/listings/arts-culture/${id}`,
                method: 'GET',
            }),
            providesTags: (_result, _error, id) => [{ type: 'HospitalityArt' as const, id }],
        }),

        // 3. Create an Arts & Culture listing
        createArtListing: builder.mutation<CreateArtResponse, CreateArtPayload>({
            query: (payload) => ({
                url: '/api/v1/hospitality/listings/arts-culture',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: [{ type: 'HospitalityArt' as const, id: 'LIST' }],
        }),

        // 4. Update an Arts & Culture listing
        updateArtListing: builder.mutation<
            CreateArtResponse,
            { id: string; payload: UpdateArtPayload }
        >({
            query: ({ id, payload }) => ({
                url: `/api/v1/hospitality/listings/arts-culture/${id}`,
                method: 'PATCH',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'HospitalityArt' as const, id },
                { type: 'HospitalityArt' as const, id: 'LIST' },
            ],
        }),

        // 5. Delete an Arts & Culture listing
        deleteArtListing: builder.mutation<DeleteArtResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/listings/arts-culture/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, id) => [
                { type: 'HospitalityArt' as const, id },
                { type: 'HospitalityArt' as const, id: 'LIST' },
            ],
        }),

        // 6. List reviews for an Arts & Culture listing
        getArtReviews: builder.query<
            DestinationReviewsResponse,
            string | { id: string; page?: number; limit?: number }
        >({
            query: (arg) => {
                const id = typeof arg === 'string' ? arg : arg.id;
                const params =
                    typeof arg === 'object' ? { page: arg.page, limit: arg.limit } : undefined;
                return {
                    url: `/api/v1/hospitality/listings/arts-culture/${id}/reviews`,
                    method: 'GET',
                    params,
                };
            },
            providesTags: (_result, _error, arg) => {
                const id = typeof arg === 'string' ? arg : arg.id;
                return [{ type: 'HospitalityReview' as const, id }];
            },
        }),

        // 7. Rate and review an Arts & Culture listing
        addArtReview: builder.mutation<
            AddDestinationReviewResponse,
            { id: string; payload: AddDestinationReviewPayload }
        >({
            query: ({ id, payload }) => ({
                url: `/api/v1/hospitality/listings/arts-culture/${id}/reviews`,
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'HospitalityReview' as const, id },
                { type: 'HospitalityArt' as const, id },
                { type: 'HospitalityArt' as const, id: 'LIST' },
            ],
        }),

        // 8. List Arts & Culture sub-categories (public)
        getArtSubCategories: builder.query<ListingSubCategoriesResponse, void>({
            query: () => ({
                url: '/api/v1/hospitality/listings/arts-culture/sub-categories',
                method: 'GET',
            }),
            providesTags: [{ type: 'HospitalityArt' as const, id: 'SUB_CATEGORIES' }],
        }),
    }),
});

export const {
    useGetArtListingsQuery,
    useGetArtListingByIdQuery,
    useCreateArtListingMutation,
    useUpdateArtListingMutation,
    useDeleteArtListingMutation,
    useGetArtReviewsQuery,
    useAddArtReviewMutation,
    useGetArtSubCategoriesQuery,
} = artsApi;
