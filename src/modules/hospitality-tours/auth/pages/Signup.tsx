import { useState } from 'react';
import { useNavigate } from 'react-router';
import Step1UserDetails, { type UserDetailsFormData } from '../components/Step1UserDetails';
import OTPVerification from '@shared/components/Auth/OTPVerification';
import Step3VerificationSuccess from '../components/Step3VerificationSuccess';
import Step4BusinessDetails, {
    type BusinessDetailsFormData,
} from '../components/Step4BusinessDetails';
import {
    extractApiErrorMessage,
    normalizeBusinessPhone,
} from '../../utils/businessValidation';
import Step5AccountDetails, { type AccountDetailsFormData } from '../components/Step5AccountDetails';
import Step6AlmostDone, { type OnboardingConsentData } from '../components/Step6AlmostDone';
import { useSignupMutation, useVerifyAccountMutation, useResendVerificationMutation } from '@shared/api/auth.api';
import { useRegisterBusinessMutation } from '@modules/hospitality-tours/api/business.api';
import { saveTokens } from '@shared/services/auth/authStorage';
import { showSuccessToast, showErrorToast } from '@shared/components/Toast/Toast';

type RegistrationStep = 'user-details' | 'email-otp' | 'otp-success' | 'business-details' | 'account-details' | 'almost-done';

export default function HTSignupPage() {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState<RegistrationStep>('user-details');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [signupMessage, setSignupMessage] = useState<string | null>(null);
    const [businessSubmitError, setBusinessSubmitError] = useState<string | null>(null);

    // Form data state
    const [userData, setUserData] = useState<UserDetailsFormData>({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        countryId: '',
        stateId: '',
        city: '',
        password: '',
    });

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

    const [triggerSignup] = useSignupMutation();
    const [triggerVerifyAccount] = useVerifyAccountMutation();
    const [triggerResendVerification] = useResendVerificationMutation();
    const [registerBusiness] = useRegisterBusinessMutation();

    // Step 1 Submission -> Triggers initial user signup & moves to OTP
    const handleStep1Submit = async (data: UserDetailsFormData) => {
        setUserData(data);
        setIsSubmitting(true);

        try {
            const result = await triggerSignup({
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                password: data.password,
                phoneNumber: data.phoneNumber,
                countryId: data.countryId,
                ...(data.stateId ? { stateId: data.stateId } : {}),
                city: data.city,
                isTermsAccepted: true,
            }).unwrap();

            const message = result?.data?.message || result?.message || 'Verification code has been sent to your email.';
            setSignupMessage(message);
            showSuccessToast('Account Registered', message);
            setCurrentStep('email-otp');
        } catch (err: unknown) {
            const message = extractApiErrorMessage(err, 'Registration failed. Please try again.');
            showErrorToast('Registration Error', message);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Step 2 OTP Verification
    const handleOTPVerify = async (code: string) => {
        const result = await triggerVerifyAccount({
            email: userData.email,
            otp: code.toUpperCase(),
        }).unwrap();

        const data = result?.data;
        if (data?.accessToken && data?.refreshToken) {
            saveTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
        }
    };

    // Resend OTP
    const handleResendOTP = async () => {
        if (!userData.email) return;
        try {
            const result = await triggerResendVerification({ email: userData.email }).unwrap();
            showSuccessToast('Code Resent', result?.message || 'A new verification code has been sent to your email.');
        } catch (err: unknown) {
            showErrorToast(
                'Resend Failed',
                extractApiErrorMessage(err, 'Failed to resend verification code.'),
            );
        }
    };

    // Step 4 Business Details Submission
    const handleStep4Submit = (data: BusinessDetailsFormData) => {
        setBusinessData(data);
        setBusinessSubmitError(null);
        setCurrentStep('account-details');
    };

    // Step 5 Account Details Submission -> Moves to Almost Done
    const handleAccountSubmit = (data: AccountDetailsFormData) => {
        setAccountData(data);
        setBusinessSubmitError(null);
        setCurrentStep('almost-done');
    };

    // Step 6 Final Submission -> Calls POST /api/v1/hospitality/business & Redirects to Dashboard
    const handleFinalDone = async (consents: OnboardingConsentData) => {
        setIsSubmitting(true);
        setBusinessSubmitError(null);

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

            const confirmedName = response.data?.accountName
                ? ` Payout account confirmed: ${response.data.accountName}.`
                : '';

            showSuccessToast(
                'Registration Complete!',
                `${response.message || 'Business details saved successfully.'}${confirmedName}`,
            );

            navigate('/hospitality-tours/dashboard', { replace: true });
        } catch (err: unknown) {
            const message = extractApiErrorMessage(err, 'Failed to complete business setup.');
            setBusinessSubmitError(message);
            showErrorToast('Submission Error', message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="w-full">
            {currentStep === 'user-details' && (
                <Step1UserDetails
                    initialData={userData}
                    onSubmit={handleStep1Submit}
                    loginUrl="/hospitality-tours/auth/login"
                    isSubmitting={isSubmitting}
                />
            )}

            {currentStep === 'email-otp' && (
                <OTPVerification
                    title="Just One More Step !"
                    subtitle={signupMessage || `We've sent a 6-character code to ${userData.email || 'your email'}. Enter it below to verify your account.`}
                    pinLength={6}
                    expiresInSeconds={60}
                    buttonText="Verify Now"
                    onVerify={handleOTPVerify}
                    onResend={handleResendOTP}
                    onSuccessToastTitle="Account Verified!"
                    onSuccessToastMessage="Email verification successful."
                    nextUrlPattern={() => {
                        setCurrentStep('otp-success');
                        return '';
                    }}
                />
            )}

            {currentStep === 'otp-success' && (
                <Step3VerificationSuccess
                    onProceed={() => setCurrentStep('business-details')}
                />
            )}

            {currentStep === 'business-details' && (
                <Step4BusinessDetails
                    initialData={businessData}
                    onPrevious={() => setCurrentStep('otp-success')}
                    onNext={handleStep4Submit}
                />
            )}

            {currentStep === 'account-details' && (
                <Step5AccountDetails
                    initialData={accountData}
                    onPrevious={() => setCurrentStep('business-details')}
                    onSubmit={handleAccountSubmit}
                    isSubmitting={isSubmitting}
                />
            )}

            {currentStep === 'almost-done' && (
                <Step6AlmostDone
                    userData={userData}
                    businessData={businessData}
                    accountData={accountData}
                    onPrevious={() => {
                        setBusinessSubmitError(null);
                        setCurrentStep('account-details');
                    }}
                    onDone={handleFinalDone}
                    isSubmitting={isSubmitting}
                    submitError={businessSubmitError}
                />
            )}
        </div>
    );
}
