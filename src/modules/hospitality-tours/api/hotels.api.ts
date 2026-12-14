import { baseApi } from '@shared/api/baseApi';
import type {
    GetHotelListingsParams,
    HotelListingsResponse,
    HotelListingDetailResponse,
    CreateHotelPayload,
    CreateHotelResponse,
    UpdateHotelPayload,
    DeleteHotelResponse,
} from '../types/hotels.types';
import type {
    DestinationReviewsResponse,
    AddDestinationReviewPayload,
    AddDestinationReviewResponse,
    ListingSubCategoriesResponse,
} from '../types/destinations.types';

export const hotelsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // 1. List caller's Hotels & Resorts listings
        getHotelListings: builder.query<HotelListingsResponse, GetHotelListingsParams | void>({
            query: (params) => ({
                url: '/api/v1/hospitality/listings/hotels',
                method: 'GET',
                params: params ? { page: params.page, limit: params.limit } : undefined,
            }),
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map(({ id }) => ({ type: 'HospitalityHotel' as const, id })),
                          { type: 'HospitalityHotel' as const, id: 'LIST' },
                      ]
                    : [{ type: 'HospitalityHotel' as const, id: 'LIST' }],
        }),

        // 2. Get single Hotels & Resorts listing by ID
        getHotelListingById: builder.query<HotelListingDetailResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/listings/hotels/${id}`,
                method: 'GET',
            }),
            providesTags: (_result, _error, id) => [{ type: 'HospitalityHotel' as const, id }],
        }),

        // 3. Create a Hotels & Resorts listing
        createHotelListing: builder.mutation<CreateHotelResponse, CreateHotelPayload>({
            query: (payload) => ({
                url: '/api/v1/hospitality/listings/hotels',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: [{ type: 'HospitalityHotel' as const, id: 'LIST' }],
        }),

        // 4. Update a Hotels & Resorts listing
        updateHotelListing: builder.mutation<
            CreateHotelResponse,
            { id: string; payload: UpdateHotelPayload }
        >({
            query: ({ id, payload }) => ({
                url: `/api/v1/hospitality/listings/hotels/${id}`,
                method: 'PATCH',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'HospitalityHotel' as const, id },
                { type: 'HospitalityHotel' as const, id: 'LIST' },
            ],
        }),

        // 5. Delete a Hotels & Resorts listing
        deleteHotelListing: builder.mutation<DeleteHotelResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/listings/hotels/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, id) => [
                { type: 'HospitalityHotel' as const, id },
                { type: 'HospitalityHotel' as const, id: 'LIST' },
            ],
        }),

        // 6. List reviews for a Hotels & Resorts listing
        getHotelReviews: builder.query<
            DestinationReviewsResponse,
            string | { id: string; page?: number; limit?: number }
        >({
            query: (arg) => {
                const id = typeof arg === 'string' ? arg : arg.id;
                const params =
                    typeof arg === 'object' ? { page: arg.page, limit: arg.limit } : undefined;
                return {
                    url: `/api/v1/hospitality/listings/hotels/${id}/reviews`,
                    method: 'GET',
                    params,
                };
            },
            providesTags: (_result, _error, arg) => {
                const id = typeof arg === 'string' ? arg : arg.id;
                return [{ type: 'HospitalityReview' as const, id }];
            },
        }),

        // 7. Rate and review a Hotels & Resorts listing
        addHotelReview: builder.mutation<
            AddDestinationReviewResponse,
            { id: string; payload: AddDestinationReviewPayload }
        >({
            query: ({ id, payload }) => ({
                url: `/api/v1/hospitality/listings/hotels/${id}/reviews`,
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'HospitalityReview' as const, id },
                { type: 'HospitalityHotel' as const, id },
                { type: 'HospitalityHotel' as const, id: 'LIST' },
            ],
        }),

        // 8. List Hotels & Resorts sub-categories (public)
        getHotelSubCategories: builder.query<ListingSubCategoriesResponse, void>({
            query: () => ({
                url: '/api/v1/hospitality/listings/hotels/sub-categories',
                method: 'GET',
            }),
            providesTags: [{ type: 'HospitalityHotel' as const, id: 'SUB_CATEGORIES' }],
        }),
    }),
});

export const {
    useGetHotelListingsQuery,
    useGetHotelListingByIdQuery,
    useCreateHotelListingMutation,
    useUpdateHotelListingMutation,
    useDeleteHotelListingMutation,
    useGetHotelReviewsQuery,
    useAddHotelReviewMutation,
    useGetHotelSubCategoriesQuery,
} = hotelsApi;
