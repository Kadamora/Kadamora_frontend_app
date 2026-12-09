export interface HospitalityBusinessState {
    id: string;
    name: string;
}

/** Request body for POST /api/v1/hospitality/business (RegisterEventBusinessDto) */
export interface RegisterBusinessPayload {
    businessName: string;
    businessPhoneNumber: string;
    address: string;
    stateId: string;
    bankName: string;
    bankCode: string;
    accountNumber: string;
    acceptTerms: boolean;
    marketingOptIn?: boolean;
}

/** Business details returned by POST / GET /api/v1/hospitality/business */
export interface HospitalityBusinessData {
    id: string;
    businessName: string;
    businessPhoneNumber: string;
    address: string;
    state: HospitalityBusinessState;
    bankName: string;
    bankCode?: string;
    accountNumber: string;
    accountName: string;
    marketingOptIn: boolean;
    createdAt: string;
    updatedAt?: string;
    roles?: string[];
}

export interface RegisterBusinessResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityBusinessData;
    errors: Record<string, string[]> | null;
}

export interface GetBusinessResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityBusinessData;
    errors?: Record<string, string[]> | null;
}

/** Payout bank account returned by GET /api/v1/hospitality/business/bank-account */
export interface BusinessBankAccountData {
    bankName: string;
    bankCode?: string;
    accountNumber: string;
    accountName: string;
}

export interface GetBusinessBankAccountResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: BusinessBankAccountData;
    errors?: Record<string, string[]> | null;
}
