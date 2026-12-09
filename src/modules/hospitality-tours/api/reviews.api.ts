import { baseApi } from '@shared/api/baseApi';
import type {
    GetHospitalityOwnerReviewsParams,
    HospitalityOwnerReviewsResponse,
    HospitalityReviewFiltersResponse,
} from '../types/reviews.types';

export const hospitalityReviewsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /** GET /api/v1/hospitality/reviews/filters — Options for All Listing & All Businesses dropdowns */
        getHospitalityReviewFilters: builder.query<HospitalityReviewFiltersResponse, void>({
            query: () => ({
                url: '/api/v1/hospitality/reviews/filters',
                method: 'GET',
            }),
            providesTags: [{ type: 'HospitalityReview', id: 'FILTERS' }],
        }),

        /** GET /api/v1/hospitality/reviews — Cursor-paginated reviews across caller's listings */
        getHospitalityOwnerReviews: builder.query<
            HospitalityOwnerReviewsResponse,
            GetHospitalityOwnerReviewsParams | void
        >({
            query: (params) => {
                const queryParams: Record<string, string | number> = {};
                if (params?.listingType) queryParams.listingType = params.listingType;
                if (params?.listingId) queryParams.listingId = params.listingId;
                if (params?.search && params.search.trim().length >= 2) {
                    queryParams.search = params.search.trim();
                }
                if (params?.cursor) queryParams.cursor = params.cursor;
                if (params?.limit) queryParams.limit = params.limit;

                return {
                    url: '/api/v1/hospitality/reviews',
                    method: 'GET',
                    params: queryParams,
                };
            },
            providesTags: [{ type: 'HospitalityReview', id: 'OWNER_LIST' }],
        }),
    }),
});

export const {
    useGetHospitalityReviewFiltersQuery,
    useGetHospitalityOwnerReviewsQuery,
    useLazyGetHospitalityOwnerReviewsQuery,
} = hospitalityReviewsApi;
