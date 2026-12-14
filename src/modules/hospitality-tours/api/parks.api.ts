import { baseApi } from '@shared/api/baseApi';
import type {
    GetParkListingsParams,
    ParkListingsResponse,
    ParkListingDetailResponse,
    CreateParkPayload,
    CreateParkResponse,
    UpdateParkPayload,
    DeleteParkResponse,
} from '../types/parks.types';
import type {
    DestinationReviewsResponse,
    AddDestinationReviewPayload,
    AddDestinationReviewResponse,
    ListingSubCategoriesResponse,
} from '../types/destinations.types';

export const parksApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // 1. List caller's Parks & Nature listings
        getParkListings: builder.query<ParkListingsResponse, GetParkListingsParams | void>({
            query: (params) => ({
                url: '/api/v1/hospitality/listings/parks',
                method: 'GET',
                params: params ? { page: params.page, limit: params.limit } : undefined,
            }),
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map(({ id }) => ({ type: 'HospitalityPark' as const, id })),
                          { type: 'HospitalityPark' as const, id: 'LIST' },
                      ]
                    : [{ type: 'HospitalityPark' as const, id: 'LIST' }],
        }),

        // 2. Get single Parks & Nature listing by ID
        getParkListingById: builder.query<ParkListingDetailResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/listings/parks/${id}`,
                method: 'GET',
            }),
            providesTags: (_result, _error, id) => [{ type: 'HospitalityPark' as const, id }],
        }),

        // 3. Create a Parks & Nature listing
        createParkListing: builder.mutation<CreateParkResponse, CreateParkPayload>({
            query: (payload) => ({
                url: '/api/v1/hospitality/listings/parks',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: [{ type: 'HospitalityPark' as const, id: 'LIST' }],
        }),

        // 4. Update a Parks & Nature listing
        updateParkListing: builder.mutation<
            CreateParkResponse,
            { id: string; payload: UpdateParkPayload }
        >({
            query: ({ id, payload }) => ({
                url: `/api/v1/hospitality/listings/parks/${id}`,
                method: 'PATCH',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'HospitalityPark' as const, id },
                { type: 'HospitalityPark' as const, id: 'LIST' },
            ],
        }),

        // 5. Delete a Parks & Nature listing
        deleteParkListing: builder.mutation<DeleteParkResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/listings/parks/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, id) => [
                { type: 'HospitalityPark' as const, id },
                { type: 'HospitalityPark' as const, id: 'LIST' },
            ],
        }),

        // 6. List reviews for a Parks & Nature listing
        getParkReviews: builder.query<
            DestinationReviewsResponse,
            string | { id: string; page?: number; limit?: number }
        >({
            query: (arg) => {
                const id = typeof arg === 'string' ? arg : arg.id;
                const params =
                    typeof arg === 'object' ? { page: arg.page, limit: arg.limit } : undefined;
                return {
                    url: `/api/v1/hospitality/listings/parks/${id}/reviews`,
                    method: 'GET',
                    params,
                };
            },
            providesTags: (_result, _error, arg) => {
                const id = typeof arg === 'string' ? arg : arg.id;
                return [{ type: 'HospitalityReview' as const, id }];
            },
        }),

        // 7. Rate and review a Parks & Nature listing
        addParkReview: builder.mutation<
            AddDestinationReviewResponse,
            { id: string; payload: AddDestinationReviewPayload }
        >({
            query: ({ id, payload }) => ({
                url: `/api/v1/hospitality/listings/parks/${id}/reviews`,
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'HospitalityReview' as const, id },
                { type: 'HospitalityPark' as const, id },
                { type: 'HospitalityPark' as const, id: 'LIST' },
            ],
        }),

        // 8. List Parks & Nature sub-categories (public)
        getParkSubCategories: builder.query<ListingSubCategoriesResponse, void>({
            query: () => ({
                url: '/api/v1/hospitality/listings/parks/sub-categories',
                method: 'GET',
            }),
            providesTags: [{ type: 'HospitalityPark' as const, id: 'SUB_CATEGORIES' }],
        }),
    }),
});

export const {
    useGetParkListingsQuery,
    useGetParkListingByIdQuery,
    useCreateParkListingMutation,
    useUpdateParkListingMutation,
    useDeleteParkListingMutation,
    useGetParkReviewsQuery,
    useAddParkReviewMutation,
    useGetParkSubCategoriesQuery,
} = parksApi;
