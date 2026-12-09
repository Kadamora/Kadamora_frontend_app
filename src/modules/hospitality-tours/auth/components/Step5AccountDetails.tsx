import { useMemo, useState } from 'react';
import { FiAlertCircle, FiCheckCircle, FiRefreshCw } from 'react-icons/fi';
import Input from '@shared/components/Forms/Input';
import Select from '@shared/components/Forms/Select';
import {
    useGetBanksQuery,
    useResolveAccountQuery,
    type Bank,
} from '@shared/api/payment.api';
import StepProgressIndicator from './StepProgressIndicator';
import {
    ACCOUNT_NUMBER_PATTERN,
    BANK_CODE_PATTERN,
    extractApiErrorMessage,
    extractResolvedAccountName,
} from '../../utils/businessValidation';

export interface AccountDetailsFormData {
    bankName: string;
    bankCode: string;
    accountNumber: string;
    accountName?: string;
}

export interface Step5AccountDetailsProps {
    initialData: AccountDetailsFormData;
    onPrevious: () => void;
    onSubmit: (data: AccountDetailsFormData) => void;
    isSubmitting?: boolean;
    currentStep?: number;
    totalSteps?: number;
}

export default function Step5AccountDetails({
    initialData,
    onPrevious,
    onSubmit,
    isSubmitting = false,
    currentStep = 3,
    totalSteps = 4,
}: Step5AccountDetailsProps) {
    const [formData, setFormData] = useState<AccountDetailsFormData>(initialData);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Fetch supported banks from GET /api/v1/payments/banks
    const {
        data: banksResponse,
        isLoading: isLoadingBanks,
        isError: isBanksError,
        refetch: refetchBanks,
    } = useGetBanksQuery();

    const bankOptions = useMemo(() => {
        const rawBanks: Bank[] = Array.isArray(banksResponse?.data)
            ? banksResponse.data
            : Array.isArray((banksResponse as unknown as { data?: { banks?: Bank[] } })?.data?.banks)
            ? (banksResponse as unknown as { data: { banks: Bank[] } }).data.banks
            : Array.isArray(banksResponse)
            ? (banksResponse as unknown as Bank[])
            : [];

        const seenCodes = new Set<string>();
        return rawBanks
            .filter((bank) => {
                if (!bank?.code || !bank?.name) return false;
                if (seenCodes.has(bank.code)) return false;
                seenCodes.add(bank.code);
                return true;
            })
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((bank) => ({
                label: bank.name,
                value: bank.code,
            }));
    }, [banksResponse]);

    const cleanAccountNumber = formData.accountNumber.replace(/\D/g, '');
    const canResolveAccount =
        Boolean(formData.bankCode) && ACCOUNT_NUMBER_PATTERN.test(cleanAccountNumber);

    // Live account name verification via GET /api/v1/payments/resolve-account
    const {
        data: resolvedResponse,
        isFetching: isResolvingAccount,
        isError: isResolveError,
        error: resolveError,
        refetch: refetchResolveAccount,
    } = useResolveAccountQuery(
        {
            accountNumber: cleanAccountNumber,
            bankCode: formData.bankCode,
        },
        { skip: !canResolveAccount },
    );

    const resolvedAccountName = canResolveAccount
        ? extractResolvedAccountName(resolvedResponse) || formData.accountName || ''
        : '';

    const handleAccountNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
        setFormData((prev) => ({
            ...prev,
            accountNumber: digitsOnly,
            accountName: undefined,
        }));
    };

    const handleBankChange = (selectedBankCode: string) => {
        const matched = bankOptions.find((opt) => opt.value === selectedBankCode);
        setFormData((prev) => ({
            ...prev,
            bankCode: selectedBankCode,
            bankName: matched?.label || '',
            accountName: undefined,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.bankCode || !formData.bankName) {
            setErrorMessage('Please select your bank.');
            return;
        }

        if (!BANK_CODE_PATTERN.test(formData.bankCode)) {
            setErrorMessage('Selected bank has an invalid bank code. Please select another bank.');
            return;
        }

        if (!cleanAccountNumber) {
            setErrorMessage('Please enter your account number.');
            return;
        }

        if (!ACCOUNT_NUMBER_PATTERN.test(cleanAccountNumber)) {
            setErrorMessage('Account number must be exactly 10 digits.');
            return;
        }

        if (isResolvingAccount) {
            return;
        }

        setErrorMessage(null);
        onSubmit({
            bankName: formData.bankName.trim(),
            bankCode: formData.bankCode.trim(),
            accountNumber: cleanAccountNumber,
            accountName: resolvedAccountName || undefined,
        });
    };

    return (
        <div className="w-full max-w-md mx-auto">
            <StepProgressIndicator currentStep={currentStep} totalSteps={totalSteps} />

            <h1 className="text-[28px] sm:text-3xl lg:text-[38px] font-bold text-secondary leading-tight">
                Your Account Details
            </h1>
            <p className="text-gray-600 mt-1.5 text-sm sm:text-base">
                Unlock a seamless experience designed around your needs.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {errorMessage ? (
                    <div
                        role="alert"
                        className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600"
                    >
                        {errorMessage}
                    </div>
                ) : null}

                {isBanksError ? (
                    <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 flex items-center justify-between gap-2">
                        <span>Unable to load banks right now.</span>
                        <button
                            type="button"
                            onClick={() => refetchBanks()}
                            className="font-semibold underline hover:text-amber-900 cursor-pointer"
                        >
                            Retry
                        </button>
                    </div>
                ) : null}

                <Select
                    id="bankName"
                    name="bankName"
                    title="Bank Name"
                    options={bankOptions}
                    placeholder={isLoadingBanks ? 'Loading banks...' : 'Select your bank'}
                    value={formData.bankCode}
                    onChange={handleBankChange}
                    disabled={isLoadingBanks}
                    searchable
                    searchPlaceholder="Search bank name..."
                    required
                />

                <div>
                    <Input
                        id="accountNumber"
                        name="accountNumber"
                        title="Account Number"
                        placeholder="Enter Bank Account"
                        value={formData.accountNumber}
                        onChange={handleAccountNumberChange}
                        inputMode="numeric"
                        maxLength={10}
                        required
                    />

                    {/* Real-time Account Name Verification Display (financial-institution pattern) */}
                    {canResolveAccount && (
                        <div className="mt-2.5" aria-live="polite">
                            {isResolvingAccount ? (
                                <div className="flex items-center gap-2.5 rounded-lg border border-[#E0DEF7] bg-[#F7F7FD] px-3.5 py-2.5 text-xs text-slate-600">
                                    <span className="h-3.5 w-3.5 rounded-full border-2 border-slate-300 border-t-[#002D62] animate-spin shrink-0" />
                                    <span>Verifying account name...</span>
                                </div>
                            ) : resolvedAccountName ? (
                                <div className="rounded-lg border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5">
                                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 uppercase tracking-wide">
                                        <FiCheckCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                        <span>Account Name</span>
                                    </div>
                                    <p className="mt-0.5 text-sm font-bold text-[#002D62] uppercase tracking-wide break-words">
                                        {resolvedAccountName}
                                    </p>
                                </div>
                            ) : isResolveError ? (
                                <div className="flex items-start justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                                    <div className="flex items-start gap-2">
                                        <FiAlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                                        <span>
                                            {extractApiErrorMessage(
                                                resolveError,
                                                'Could not verify this account number with the selected bank. Please check and try again.',
                                            )}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => refetchResolveAccount()}
                                        className="inline-flex items-center gap-1 font-semibold text-amber-900 underline shrink-0 cursor-pointer"
                                    >
                                        <FiRefreshCw className="h-3 w-3" />
                                        <span>Retry</span>
                                    </button>
                                </div>
                            ) : null}
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-4 pt-4">
                    <button
                        type="button"
                        onClick={onPrevious}
                        className="w-1/2 border border-[#CCE3FD] bg-[#EBF3FC] text-secondary font-medium py-3 rounded-xl hover:bg-[#DDEBFA] transition-colors cursor-pointer"
                        disabled={isSubmitting}
                    >
                        Previous
                    </button>

                    <button
                        type="submit"
                        disabled={isSubmitting || isLoadingBanks || isResolvingAccount}
                        className="w-1/2 bg-[#002D62] text-white font-medium py-3 rounded-xl hover:bg-[#002550] transition-colors shadow-sm disabled:opacity-60 cursor-pointer"
                    >
                        {isSubmitting ? (
                            <div className="flex items-center justify-center gap-2">
                                <span className="h-4 w-4 rounded-full border-2 border-white/70 border-t-white animate-spin" />
                                <span>Completing...</span>
                            </div>
                        ) : isResolvingAccount ? (
                            <div className="flex items-center justify-center gap-2">
                                <span className="h-4 w-4 rounded-full border-2 border-white/70 border-t-white animate-spin" />
                                <span>Verifying...</span>
                            </div>
                        ) : (
                            'Proceed'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
