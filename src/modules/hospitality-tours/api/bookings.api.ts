import { baseApi } from '@shared/api/baseApi';
import type {
    CancelManagedBookingDto,
    CheckInManagedBookingDto,
    GetManagedHospitalityBookingsParams,
    HospitalityManagedBookingDetailResponse,
    HospitalityManagedBookingsListResponse,
} from '../types/bookings.types';

export const hospitalityBookingsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /** GET /api/v1/hospitality/bookings/manage — Business owner's booking management list */
        getManagedHospitalityBookings: builder.query<
            HospitalityManagedBookingsListResponse,
            GetManagedHospitalityBookingsParams | void
        >({
            query: (params) => {
                const queryParams: Record<string, string | number> = {};
                if (params?.page) queryParams.page = params.page;
                if (params?.limit) queryParams.limit = params.limit;
                if (params?.status) queryParams.status = params.status;
                if (params?.search && params.search.trim().length > 0) {
                    queryParams.search = params.search.trim().slice(0, 100);
                }
                if (params?.listingId && params.listingId !== 'all') {
                    queryParams.listingId = params.listingId;
                }

                return {
                    url: '/api/v1/hospitality/bookings/manage',
                    method: 'GET',
                    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
                };
            },
            providesTags: (result) =>
                result?.data?.items
                    ? [
                          ...result.data.items.map((item) => ({
                              type: 'HospitalityBooking' as const,
                              id: item.id,
                          })),
                          { type: 'HospitalityBooking', id: 'MANAGE_LIST' },
                      ]
                    : [{ type: 'HospitalityBooking', id: 'MANAGE_LIST' }],
        }),

        /** GET /api/v1/hospitality/bookings/manage/{id} — Single managed booking by UUID or code */
        getManagedHospitalityBookingById: builder.query<
            HospitalityManagedBookingDetailResponse,
            string
        >({
            query: (idOrCode) => ({
                url: `/api/v1/hospitality/bookings/manage/${encodeURIComponent(idOrCode)}`,
                method: 'GET',
            }),
            providesTags: (result, _err, idOrCode) => [
                { type: 'HospitalityBooking', id: idOrCode },
                ...(result?.data?.id
                    ? [{ type: 'HospitalityBooking' as const, id: result.data.id }]
                    : []),
                ...(result?.data?.code
                    ? [{ type: 'HospitalityBooking' as const, id: result.data.code }]
                    : []),
            ],
        }),

        /** POST /api/v1/hospitality/bookings/manage/{id}/check-in — Verify 4-digit ticket code & check in */
        checkInManagedHospitalityBooking: builder.mutation<
            HospitalityManagedBookingDetailResponse,
            { id: string; body: CheckInManagedBookingDto }
        >({
            query: ({ id, body }) => ({
                url: `/api/v1/hospitality/bookings/manage/${encodeURIComponent(id)}/check-in`,
                method: 'POST',
                body,
            }),
            invalidatesTags: (result, _err, { id }) => [
                { type: 'HospitalityBooking', id },
                ...(result?.data?.id
                    ? [{ type: 'HospitalityBooking' as const, id: result.data.id }]
                    : []),
                ...(result?.data?.code
                    ? [{ type: 'HospitalityBooking' as const, id: result.data.code }]
                    : []),
                { type: 'HospitalityBooking', id: 'MANAGE_LIST' },
                { type: 'HospitalityCalendar', id: 'EVENTS' },
            ],
        }),

        /** POST /api/v1/hospitality/bookings/manage/{id}/cancel — Cancel paid booking with required reason */
        cancelManagedHospitalityBooking: builder.mutation<
            HospitalityManagedBookingDetailResponse,
            { id: string; body: CancelManagedBookingDto }
        >({
            query: ({ id, body }) => ({
                url: `/api/v1/hospitality/bookings/manage/${encodeURIComponent(id)}/cancel`,
                method: 'POST',
                body,
            }),
            invalidatesTags: (result, _err, { id }) => [
                { type: 'HospitalityBooking', id },
                ...(result?.data?.id
                    ? [{ type: 'HospitalityBooking' as const, id: result.data.id }]
                    : []),
                ...(result?.data?.code
                    ? [{ type: 'HospitalityBooking' as const, id: result.data.code }]
                    : []),
                { type: 'HospitalityBooking', id: 'MANAGE_LIST' },
                { type: 'HospitalityCalendar', id: 'EVENTS' },
            ],
        }),
    }),
});

export const {
    useGetManagedHospitalityBookingsQuery,
    useLazyGetManagedHospitalityBookingsQuery,
    useGetManagedHospitalityBookingByIdQuery,
    useLazyGetManagedHospitalityBookingByIdQuery,
    useCheckInManagedHospitalityBookingMutation,
    useCancelManagedHospitalityBookingMutation,
} = hospitalityBookingsApi;
