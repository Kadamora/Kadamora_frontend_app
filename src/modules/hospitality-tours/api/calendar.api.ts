import { baseApi } from '@shared/api/baseApi';
import type {
    GetHospitalityCalendarParams,
    HospitalityCalendarFiltersResponse,
    HospitalityCalendarResponse,
} from '../types/calendar.types';

export const hospitalityCalendarApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /** GET /api/v1/hospitality/calendar/filters — Options for All Listing & All Businesses dropdowns */
        getHospitalityCalendarFilters: builder.query<HospitalityCalendarFiltersResponse, void>({
            query: () => ({
                url: '/api/v1/hospitality/calendar/filters',
                method: 'GET',
            }),
            providesTags: [{ type: 'HospitalityCalendar', id: 'FILTERS' }],
        }),

        /** GET /api/v1/hospitality/calendar — Paid upcoming bookings across caller's listings */
        getHospitalityCalendar: builder.query<
            HospitalityCalendarResponse,
            GetHospitalityCalendarParams
        >({
            query: ({ from, to, listingType, listingId, search }) => {
                const queryParams: Record<string, string> = { from, to };
                if (listingType && listingType !== 'all') {
                    queryParams.listingType = listingType;
                }
                if (listingId && listingId !== 'all') {
                    queryParams.listingId = listingId;
                }
                if (search && search.trim().length >= 2) {
                    queryParams.search = search.trim().slice(0, 100);
                }

                return {
                    url: '/api/v1/hospitality/calendar',
                    method: 'GET',
                    params: queryParams,
                };
            },
            providesTags: [{ type: 'HospitalityCalendar', id: 'EVENTS' }],
        }),
    }),
});

export const {
    useGetHospitalityCalendarFiltersQuery,
    useGetHospitalityCalendarQuery,
    useLazyGetHospitalityCalendarQuery,
} = hospitalityCalendarApi;
