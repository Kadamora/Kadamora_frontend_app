import { baseApi } from '@shared/api/baseApi';
import { updateUserRoles } from '@store/auth/auth.slice';
import type {
    RegisterBusinessPayload,
    RegisterBusinessResponse,
    GetBusinessResponse,
    GetBusinessBankAccountResponse,
} from '../types/business.types';

export const businessApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /** POST /api/v1/hospitality/business — Submit business details & grant business_owner role */
        registerBusiness: builder.mutation<RegisterBusinessResponse, RegisterBusinessPayload>({
            query: (payload) => ({
                url: '/api/v1/hospitality/business',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: ['HospitalityBusiness', 'Account'],
            async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    if (data?.data?.roles && Array.isArray(data.data.roles)) {
                        dispatch(updateUserRoles(data.data.roles));
                    }
                } catch {
                    // Handled by calling component
                }
            },
        }),

        /** GET /api/v1/hospitality/business — Retrieve caller's business details */
        getMyBusiness: builder.query<GetBusinessResponse, void>({
            query: () => ({
                url: '/api/v1/hospitality/business',
                method: 'GET',
            }),
            providesTags: ['HospitalityBusiness'],
        }),

        /** GET /api/v1/hospitality/business/bank-account — Retrieve caller's payout bank account */
        getMyBusinessBankAccount: builder.query<GetBusinessBankAccountResponse, void>({
            query: () => ({
                url: '/api/v1/hospitality/business/bank-account',
                method: 'GET',
            }),
            providesTags: ['HospitalityBusiness'],
        }),
    }),
});

export const {
    useRegisterBusinessMutation,
    useGetMyBusinessQuery,
    useGetMyBusinessBankAccountQuery,
} = businessApi;
