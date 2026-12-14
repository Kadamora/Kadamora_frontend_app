import { baseApi } from '@shared/api/baseApi';
import type {
    GetDestinationListingsParams,
    DestinationListingsResponse,
    DestinationListingDetailResponse,
    CreateDestinationPayload,
    CreateDestinationResponse,
    UpdateDestinationPayload,
    DeleteDestinationResponse,
    DestinationReviewsResponse,
    AddDestinationReviewPayload,
    AddDestinationReviewResponse,
    ListingSubCategoriesResponse,
} from '../types/destinations.types';

export const destinationsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // 1. List caller's Cities & Destinations listings
        getDestinationListings: builder.query<DestinationListingsResponse, GetDestinationListingsParams | void>({
            query: (params) => ({
                url: '/api/v1/hospitality/listings/destinations',
                method: 'GET',
                params: params ? { page: params.page, limit: params.limit } : undefined,
            }),
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map(({ id }) => ({ type: 'HospitalityDestination' as const, id })),
                          { type: 'HospitalityDestination' as const, id: 'LIST' },
                      ]
                    : [{ type: 'HospitalityDestination' as const, id: 'LIST' }],
        }),

        // 2. Get single Cities & Destinations listing by ID
        getDestinationListingById: builder.query<DestinationListingDetailResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/listings/destinations/${id}`,
                method: 'GET',
            }),
            providesTags: (_result, _error, id) => [{ type: 'HospitalityDestination' as const, id }],
        }),

        // 3. Create a Cities & Destinations listing
        createDestinationListing: builder.mutation<CreateDestinationResponse, CreateDestinationPayload>({
            query: (payload) => ({
                url: '/api/v1/hospitality/listings/destinations',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: [{ type: 'HospitalityDestination' as const, id: 'LIST' }],
        }),

        // 4. Update a Cities & Destinations listing
        updateDestinationListing: builder.mutation<
            CreateDestinationResponse,
            { id: string; payload: UpdateDestinationPayload }
        >({
            query: ({ id, payload }) => ({
                url: `/api/v1/hospitality/listings/destinations/${id}`,
                method: 'PATCH',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'HospitalityDestination' as const, id },
                { type: 'HospitalityDestination' as const, id: 'LIST' },
            ],
        }),

        // 5. Delete a Cities & Destinations listing
        deleteDestinationListing: builder.mutation<DeleteDestinationResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/listings/destinations/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, id) => [
                { type: 'HospitalityDestination' as const, id },
                { type: 'HospitalityDestination' as const, id: 'LIST' },
            ],
        }),

        // 6. List reviews for a Cities & Destinations listing
        getDestinationReviews: builder.query<
            DestinationReviewsResponse,
            string | { id: string; page?: number; limit?: number }
        >({
            query: (arg) => {
                const id = typeof arg === 'string' ? arg : arg.id;
                const params =
                    typeof arg === 'object' ? { page: arg.page, limit: arg.limit } : undefined;
                return {
                    url: `/api/v1/hospitality/listings/destinations/${id}/reviews`,
                    method: 'GET',
                    params,
                };
            },
            providesTags: (_result, _error, arg) => {
                const id = typeof arg === 'string' ? arg : arg.id;
                return [{ type: 'HospitalityReview' as const, id }];
            },
        }),

        // 7. Rate and review a Cities & Destinations listing
        addDestinationReview: builder.mutation<
            AddDestinationReviewResponse,
            { id: string; payload: AddDestinationReviewPayload }
        >({
            query: ({ id, payload }) => ({
                url: `/api/v1/hospitality/listings/destinations/${id}/reviews`,
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'HospitalityReview' as const, id },
                { type: 'HospitalityDestination' as const, id },
                { type: 'HospitalityDestination' as const, id: 'LIST' },
            ],
        }),

        // 8. List Cities & Destinations sub-categories (public)
        getDestinationSubCategories: builder.query<ListingSubCategoriesResponse, void>({
            query: () => ({
                url: '/api/v1/hospitality/listings/destinations/sub-categories',
                method: 'GET',
            }),
            providesTags: [{ type: 'HospitalityDestination' as const, id: 'SUB_CATEGORIES' }],
        }),
    }),
});

export const {
    useGetDestinationListingsQuery,
    useGetDestinationListingByIdQuery,
    useCreateDestinationListingMutation,
    useUpdateDestinationListingMutation,
    useDeleteDestinationListingMutation,
    useGetDestinationReviewsQuery,
    useAddDestinationReviewMutation,
    useGetDestinationSubCategoriesQuery,
} = destinationsApi;
