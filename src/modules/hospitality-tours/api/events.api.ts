import { baseApi } from '@shared/api/baseApi';
import type {
    GetEventListingsParams,
    EventListingsResponse,
    EventListingDetailResponse,
    CreateEventPayload,
    CreateEventResponse,
    UpdateEventPayload,
    DeleteEventResponse,
} from '../types/events.types';
import type {
    DestinationReviewsResponse,
    AddDestinationReviewPayload,
    AddDestinationReviewResponse,
} from '../types/destinations.types';

export const eventsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // 1. List caller's Events & Festivals listings
        getEventListings: builder.query<EventListingsResponse, GetEventListingsParams | void>({
            query: (params) => ({
                url: '/api/v1/hospitality/listings/events',
                method: 'GET',
                params: params ? { page: params.page, limit: params.limit } : undefined,
            }),
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map(({ id }) => ({ type: 'HospitalityEvent' as const, id })),
                          { type: 'HospitalityEvent' as const, id: 'LIST' },
                      ]
                    : [{ type: 'HospitalityEvent' as const, id: 'LIST' }],
        }),

        // 2. Get single Events & Festivals listing by ID
        getEventListingById: builder.query<EventListingDetailResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/listings/events/${id}`,
                method: 'GET',
            }),
            providesTags: (_result, _error, id) => [{ type: 'HospitalityEvent' as const, id }],
        }),

        // 3. Create an Events & Festivals listing
        createEventListing: builder.mutation<CreateEventResponse, CreateEventPayload>({
            query: (payload) => ({
                url: '/api/v1/hospitality/listings/events',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: [{ type: 'HospitalityEvent' as const, id: 'LIST' }],
        }),

        // 4. Update an Events & Festivals listing
        updateEventListing: builder.mutation<
            CreateEventResponse,
            { id: string; payload: UpdateEventPayload }
        >({
            query: ({ id, payload }) => ({
                url: `/api/v1/hospitality/listings/events/${id}`,
                method: 'PATCH',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'HospitalityEvent' as const, id },
                { type: 'HospitalityEvent' as const, id: 'LIST' },
            ],
        }),

        // 5. Delete an Events & Festivals listing
        deleteEventListing: builder.mutation<DeleteEventResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/listings/events/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, id) => [
                { type: 'HospitalityEvent' as const, id },
                { type: 'HospitalityEvent' as const, id: 'LIST' },
            ],
        }),

        // 6. List reviews for an Events & Festivals listing
        getEventReviews: builder.query<
            DestinationReviewsResponse,
            string | { id: string; page?: number; limit?: number }
        >({
            query: (arg) => {
                const id = typeof arg === 'string' ? arg : arg.id;
                const params =
                    typeof arg === 'object' ? { page: arg.page, limit: arg.limit } : undefined;
                return {
                    url: `/api/v1/hospitality/listings/events/${id}/reviews`,
                    method: 'GET',
                    params,
                };
            },
            providesTags: (_result, _error, arg) => {
                const id = typeof arg === 'string' ? arg : arg.id;
                return [{ type: 'HospitalityReview' as const, id }];
            },
        }),

        // 7. Rate and review an Events & Festivals listing
        addEventReview: builder.mutation<
            AddDestinationReviewResponse,
            { id: string; payload: AddDestinationReviewPayload }
        >({
            query: ({ id, payload }) => ({
                url: `/api/v1/hospitality/listings/events/${id}/reviews`,
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'HospitalityReview' as const, id },
                { type: 'HospitalityEvent' as const, id },
                { type: 'HospitalityEvent' as const, id: 'LIST' },
            ],
        }),
    }),
});

export const {
    useGetEventListingsQuery,
    useGetEventListingByIdQuery,
    useCreateEventListingMutation,
    useUpdateEventListingMutation,
    useDeleteEventListingMutation,
    useGetEventReviewsQuery,
    useAddEventReviewMutation,
} = eventsApi;
