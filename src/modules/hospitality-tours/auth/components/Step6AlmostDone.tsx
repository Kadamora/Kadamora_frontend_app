import { useState } from 'react';
import StepProgressIndicator from './StepProgressIndicator';
import { type BusinessDetailsFormData } from './Step4BusinessDetails';
import { type AccountDetailsFormData } from './Step5AccountDetails';

export interface OnboardingConsentData {
    acceptTerms: boolean;
    marketingOptIn: boolean;
}

export interface Step6AlmostDoneProps {
    userData: {
        firstName?: string;
        lastName?: string;
    };
    businessData: BusinessDetailsFormData;
    accountData: AccountDetailsFormData;
    onPrevious: () => void;
    onDone: (consents: OnboardingConsentData) => void;
    isSubmitting?: boolean;
    submitError?: string | null;
    currentStep?: number;
    totalSteps?: number;
}

export default function Step6AlmostDone({
    userData,
    businessData,
    accountData,
    onPrevious,
    onDone,
    isSubmitting = false,
    submitError = null,
    currentStep = 4,
    totalSteps = 4,
}: Step6AlmostDoneProps) {
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [marketingAccepted, setMarketingAccepted] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const fullName = `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || 'Account Owner';
    const businessName = businessData.businessName || '—';
    const location = businessData.state || businessData.address || '—';

    const hasResolvedAccountName = Boolean(accountData.accountName?.trim());
    const accountHolderName = accountData.accountName?.trim() || 'Will be verified on submission';
    const accountNumber = accountData.accountNumber || '—';
    const bankName = accountData.bankName || '—';

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!termsAccepted) {
            setErrorMessage('Please agree to the Terms and conditions and Privacy policy to continue.');
            return;
        }

        setErrorMessage(null);
        onDone({
            acceptTerms: true,
            marketingOptIn: marketingAccepted,
        });
    };

    const displayedError = errorMessage || submitError;

    return (
        <div className="w-full max-w-md mx-auto">
            <StepProgressIndicator currentStep={currentStep} totalSteps={totalSteps} />

            <h1 className="text-[28px] sm:text-3xl lg:text-[38px] font-bold text-secondary leading-tight">
                Almost Done
            </h1>
            <p className="text-gray-600 mt-1.5 text-sm sm:text-base">
                Review your information and accept our terms
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {displayedError ? (
                    <div
                        role="alert"
                        className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600"
                    >
                        {displayedError}
                    </div>
                ) : null}

                {/* Card 1: User & Business Summary */}
                <div className="bg-[#F7F7FD] rounded-xl p-4 sm:p-5 space-y-3 border border-[#E0DEF7]/50">
                    <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-gray-500 font-medium shrink-0">Name</span>
                        <span className="text-secondary font-bold text-right truncate">{fullName}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-gray-500 font-medium shrink-0">Business</span>
                        <span className="text-secondary font-bold text-right truncate">{businessName}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-gray-500 font-medium shrink-0">Location</span>
                        <span className="text-secondary font-bold text-right truncate">{location}</span>
                    </div>
                </div>

                {/* Card 2: Account Details Summary */}
                <div className="bg-[#F7F7FD] rounded-xl p-4 sm:p-5 space-y-3 border border-[#E0DEF7]/50">
                    <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-gray-500 font-medium shrink-0">Account Name</span>
                        <span
                            className={`text-right truncate ${
                                hasResolvedAccountName
                                    ? 'text-secondary font-bold uppercase'
                                    : 'text-gray-500 font-medium italic'
                            }`}
                        >
                            {accountHolderName}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-gray-500 font-medium shrink-0">Account Number</span>
                        <span className="text-secondary font-bold text-right">{accountNumber}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-gray-500 font-medium shrink-0">Bank Name</span>
                        <span className="text-secondary font-bold uppercase text-right truncate">{bankName}</span>
                    </div>
                </div>

                {/* Checkboxes */}
                <div className="space-y-3 pt-2">
                    <label className="flex items-start gap-3 cursor-pointer text-xs sm:text-sm text-gray-600 leading-snug">
                        <input
                            type="checkbox"
                            checked={termsAccepted}
                            onChange={(e) => {
                                setTermsAccepted(e.target.checked);
                                if (e.target.checked && errorMessage) setErrorMessage(null);
                            }}
                            className="mt-0.5 w-4 h-4 rounded border-gray-300 text-green-700 focus:ring-green-700/30 accent-green-700 shrink-0"
                        />
                        <span>
                            I agree to the{' '}
                            <a
                                href="/terms-of-service"
                                target="_blank"
                                rel="noreferrer"
                                className="text-green-700 font-medium underline"
                            >
                                Terms and conditions
                            </a>{' '}
                            and{' '}
                            <a
                                href="/privacy-policy"
                                target="_blank"
                                rel="noreferrer"
                                className="text-green-700 font-medium underline"
                            >
                                Privacy policy
                            </a>{' '}
                            of Kadamora
                        </span>
                    </label>

                    <label className="flex items-start gap-3 cursor-pointer text-xs sm:text-sm text-gray-600 leading-snug">
                        <input
                            type="checkbox"
                            checked={marketingAccepted}
                            onChange={(e) => setMarketingAccepted(e.target.checked)}
                            className="mt-0.5 w-4 h-4 rounded border-gray-300 text-green-700 focus:ring-green-700/30 accent-green-700 shrink-0"
                        />
                        <span>
                            I would like to receive marketing communication and service update via mail
                        </span>
                    </label>
                </div>

                {/* Action Buttons */}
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
                        disabled={isSubmitting}
                        className="w-1/2 bg-[#002D62] text-white font-medium py-3 rounded-xl hover:bg-[#002550] transition-colors shadow-sm disabled:opacity-60 cursor-pointer"
                    >
                        {isSubmitting ? (
                            <div className="flex items-center justify-center gap-2">
                                <span className="h-4 w-4 rounded-full border-2 border-white/70 border-t-white animate-spin" />
                                <span>Submitting...</span>
                            </div>
                        ) : (
                            'Done'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
