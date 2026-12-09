import { useState } from 'react';
import { FiCheckCircle } from 'react-icons/fi';
import Modal from '@shared/components/Modal/Modal';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import type { AccountData } from '@shared/api/auth.api';
import Step4BusinessDetails, {
    type BusinessDetailsFormData,
} from '../../auth/components/Step4BusinessDetails';
import {
    extractApiErrorMessage,
    normalizeBusinessPhone,
} from '../../utils/businessValidation';
import Step5AccountDetails, {
    type AccountDetailsFormData,
} from '../../auth/components/Step5AccountDetails';
import Step6AlmostDone, {
    type OnboardingConsentData,
} from '../../auth/components/Step6AlmostDone';
import { useRegisterBusinessMutation } from '../../api/business.api';
import type { HospitalityBusinessData } from '../../types/business.types';

type OnboardingStep = 'business-details' | 'account-details' | 'almost-done' | 'confirmed';

export interface HTBusinessOnboardingModalProps {
    isOpen: boolean;
    user: AccountData | null;
    onCancel: () => void;
    onCompleted?: (business: HospitalityBusinessData) => void;
}

export default function HTBusinessOnboardingModal({
    isOpen,
    user,
    onCancel,
    onCompleted,
}: HTBusinessOnboardingModalProps) {
    const [step, setStep] = useState<OnboardingStep>('business-details');
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [confirmedBusiness, setConfirmedBusiness] = useState<HospitalityBusinessData | null>(null);

    const [businessData, setBusinessData] = useState<BusinessDetailsFormData>({
        businessName: '',
        businessPhone: '',
        address: '',
        state: '',
        stateId: '',
    });

    const [accountData, setAccountData] = useState<AccountDetailsFormData>({
        bankName: '',
        bankCode: '',
        accountNumber: '',
        accountName: undefined,
    });

    const [registerBusiness, { isLoading: isSubmitting }] = useRegisterBusinessMutation();

    // Keep modal visible after 201 Created until the owner confirms their returned bank account name
    const modalVisible = isOpen || Boolean(confirmedBusiness);

    const handleBusinessDetailsNext = (data: BusinessDetailsFormData) => {
        setBusinessData(data);
        setSubmitError(null);
        setStep('account-details');
    };

    const handleAccountDetailsNext = (data: AccountDetailsFormData) => {
        setAccountData(data);
        setSubmitError(null);
        setStep('almost-done');
    };

    const handleFinalSubmit = async (consents: OnboardingConsentData) => {
        setSubmitError(null);

        try {
            const response = await registerBusiness({
                businessName: businessData.businessName.trim(),
                businessPhoneNumber: normalizeBusinessPhone(businessData.businessPhone),
                address: businessData.address.trim(),
                stateId: businessData.stateId,
                bankName: accountData.bankName.trim(),
                bankCode: accountData.bankCode.trim(),
                accountNumber: accountData.accountNumber.trim(),
                acceptTerms: consents.acceptTerms,
                marketingOptIn: consents.marketingOptIn,
            }).unwrap();

            const savedBusiness = response.data;
            setConfirmedBusiness(savedBusiness);
            setStep('confirmed');

            showSuccessToast(
                'Business Details Saved',
                response.message || 'Your Hospitality & Tours business account is ready.',
            );
        } catch (err) {
            const message = extractApiErrorMessage(
                err,
                'Unable to save business details. Please verify your inputs and try again.',
            );
            setSubmitError(message);
            showErrorToast('Registration Failed', message);
        }
    };

    const handleContinueToDashboard = () => {
        const business = confirmedBusiness;
        setConfirmedBusiness(null);
        setStep('business-details');
        if (business) {
            onCompleted?.(business);
        }
    };

    return (
        <Modal
            isOpen={modalVisible}
            onClose={onCancel}
            maxWidth="max-w-[540px]"
            showCloseButton={false}
            closeOnBackdropClick={false}
            closeOnEscape={false}
            className="p-6 sm:p-8"
        >
            {step === 'business-details' && (
                <Step4BusinessDetails
                    initialData={businessData}
                    onPrevious={onCancel}
                    onNext={handleBusinessDetailsNext}
                    currentStep={2}
                    totalSteps={4}
                    previousLabel="Previous"
                />
            )}

            {step === 'account-details' && (
                <Step5AccountDetails
                    initialData={accountData}
                    onPrevious={() => setStep('business-details')}
                    onSubmit={handleAccountDetailsNext}
                    currentStep={3}
                    totalSteps={4}
                />
            )}

            {step === 'almost-done' && (
                <Step6AlmostDone
                    userData={{
                        firstName: user?.firstName,
                        lastName: user?.lastName,
                    }}
                    businessData={businessData}
                    accountData={accountData}
                    onPrevious={() => {
                        setSubmitError(null);
                        setStep('account-details');
                    }}
                    onDone={handleFinalSubmit}
                    isSubmitting={isSubmitting}
                    submitError={submitError}
                    currentStep={4}
                    totalSteps={4}
                />
            )}

            {step === 'confirmed' && confirmedBusiness && (
                <div className="w-full max-w-md mx-auto text-center space-y-5 py-2">
                    <div className="mx-auto h-14 w-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                        <FiCheckCircle className="h-7 w-7" />
                    </div>

                    <div>
                        <h2 className="text-2xl sm:text-3xl font-bold text-secondary">
                            Business Account Ready
                        </h2>
                        <p className="text-gray-600 mt-1.5 text-sm">
                            Your business profile is active. Please confirm your verified payout account details below.
                        </p>
                    </div>

                    <div className="bg-[#F7F7FD] rounded-xl p-4 sm:p-5 space-y-3 border border-[#E0DEF7]/60 text-left">
                        <div className="flex items-center justify-between gap-4 text-sm">
                            <span className="text-gray-500 font-medium shrink-0">Business Name</span>
                            <span className="text-secondary font-bold text-right truncate">
                                {confirmedBusiness.businessName}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-4 text-sm">
                            <span className="text-gray-500 font-medium shrink-0">Location</span>
                            <span className="text-secondary font-bold text-right truncate">
                                {confirmedBusiness.state?.name || confirmedBusiness.address}
                            </span>
                        </div>
                        <div className="border-t border-[#E0DEF7]/60 pt-3 flex items-center justify-between gap-4 text-sm">
                            <span className="text-gray-500 font-medium shrink-0">Account Name</span>
                            <span className="text-emerald-700 font-bold text-right truncate">
                                {confirmedBusiness.accountName}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-4 text-sm">
                            <span className="text-gray-500 font-medium shrink-0">Account Number</span>
                            <span className="text-secondary font-bold text-right">
                                {confirmedBusiness.accountNumber}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-4 text-sm">
                            <span className="text-gray-500 font-medium shrink-0">Bank Name</span>
                            <span className="text-secondary font-bold uppercase text-right truncate">
                                {confirmedBusiness.bankName}
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleContinueToDashboard}
                        className="w-full bg-[#002D62] text-white font-medium py-3 rounded-xl hover:bg-[#002550] transition-colors shadow-sm cursor-pointer"
                    >
                        Continue to Dashboard
                    </button>
                </div>
            )}
        </Modal>
    );
}
