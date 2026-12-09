import { useMemo, useState } from 'react';
import Input from '@shared/components/Forms/Input';
import Select from '@shared/components/Forms/Select';
import PhoneNumberInput from '@shared/components/Forms/PhoneNumberInput';
import {
    useGetCountriesQuery,
    useGetStatesByCountryQuery,
} from '@modules/real-estate/api/locations';
import StepProgressIndicator from './StepProgressIndicator';
import {
    BUSINESS_PHONE_PATTERN,
    normalizeBusinessPhone,
} from '../../utils/businessValidation';

export interface BusinessDetailsFormData {
    businessName: string;
    businessPhone: string;
    address: string;
    state: string;
    stateId: string;
}

export interface Step4BusinessDetailsProps {
    initialData: BusinessDetailsFormData;
    onPrevious: () => void;
    onNext: (data: BusinessDetailsFormData) => void;
    currentStep?: number;
    totalSteps?: number;
    previousLabel?: string;
}

export default function Step4BusinessDetails({
    initialData,
    onPrevious,
    onNext,
    currentStep = 2,
    totalSteps = 4,
    previousLabel = 'Previous',
}: Step4BusinessDetailsProps) {
    const [formData, setFormData] = useState<BusinessDetailsFormData>(initialData);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Fetch Nigeria states from GET /api/v1/locations/countries/{countryId}/states
    const { data: countriesResponse, isLoading: loadingCountries } = useGetCountriesQuery();

    const nigeriaCountryId = useMemo(() => {
        const countries = countriesResponse?.data || countriesResponse?.response?.countries || [];
        const ng = countries.find(
            (c) =>
                c.name?.toLowerCase() === 'nigeria' ||
                (c as { code?: string }).code?.toUpperCase() === 'NG',
        );
        return ng?.id || (countries.length > 0 ? countries[0].id : '');
    }, [countriesResponse]);

    const { data: statesResponse, isLoading: loadingStates } = useGetStatesByCountryQuery(
        nigeriaCountryId,
        { skip: !nigeriaCountryId },
    );

    const stateOptions = useMemo(() => {
        const list = statesResponse?.data || statesResponse?.response?.states || [];
        return list.map((s) => ({
            label: s.name,
            value: s.id,
        }));
    }, [statesResponse]);

    const isStatesLoading = loadingCountries || loadingStates;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handlePhoneChange = (phone: string) => {
        setFormData((prev) => ({ ...prev, businessPhone: phone }));
    };

    const handleStateChange = (selectedStateId: string) => {
        const matched = stateOptions.find((opt) => opt.value === selectedStateId);
        setFormData((prev) => ({
            ...prev,
            stateId: selectedStateId,
            state: matched?.label || '',
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const trimmedName = formData.businessName.trim();
        const normalizedPhone = normalizeBusinessPhone(formData.businessPhone);
        const trimmedAddress = formData.address.trim();

        if (trimmedName.length < 2 || trimmedName.length > 150) {
            setErrorMessage('Business name must be between 2 and 150 characters.');
            return;
        }

        if (!BUSINESS_PHONE_PATTERN.test(normalizedPhone)) {
            setErrorMessage('Please enter a valid business phone number (e.g. +2348012345678).');
            return;
        }

        if (trimmedAddress.length < 5 || trimmedAddress.length > 255) {
            setErrorMessage('Business address must be between 5 and 255 characters.');
            return;
        }

        if (!formData.stateId) {
            setErrorMessage('Please select your state.');
            return;
        }

        const matchedState = stateOptions.find((opt) => opt.value === formData.stateId);

        setErrorMessage(null);
        onNext({
            businessName: trimmedName,
            businessPhone: normalizedPhone,
            address: trimmedAddress,
            stateId: formData.stateId,
            state: matchedState?.label || formData.state,
        });
    };

    return (
        <div className="w-full max-w-md mx-auto">
            <StepProgressIndicator currentStep={currentStep} totalSteps={totalSteps} />

            <h1 className="text-[28px] sm:text-3xl lg:text-[38px] font-bold text-secondary leading-tight">
                Your Business Details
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

                <Input
                    id="businessName"
                    name="businessName"
                    title="Business Name"
                    placeholder="Enter business name"
                    value={formData.businessName}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={150}
                    required
                />

                <PhoneNumberInput
                    id="businessPhone"
                    name="businessPhone"
                    title="Business Phone Number"
                    placeholder="Enter business phone number"
                    value={formData.businessPhone}
                    onChange={handlePhoneChange}
                    required
                />

                <Input
                    id="address"
                    name="address"
                    title="Address"
                    placeholder="Enter Address"
                    value={formData.address}
                    onChange={handleChange}
                    minLength={5}
                    maxLength={255}
                    required
                />

                <Select
                    id="state"
                    name="state"
                    title="State"
                    options={stateOptions}
                    placeholder={isStatesLoading ? 'Loading states...' : 'Select State'}
                    value={formData.stateId}
                    onChange={handleStateChange}
                    disabled={isStatesLoading}
                    searchable
                    searchPlaceholder="Search Nigerian state..."
                    required
                />

                <div className="flex items-center gap-4 pt-4">
                    <button
                        type="button"
                        onClick={onPrevious}
                        className="w-1/2 border border-[#CCE3FD] bg-[#EBF3FC] text-secondary font-medium py-3 rounded-xl hover:bg-[#DDEBFA] transition-colors cursor-pointer"
                    >
                        {previousLabel}
                    </button>

                    <button
                        type="submit"
                        disabled={isStatesLoading}
                        className="w-1/2 bg-[#002D62] text-white font-medium py-3 rounded-xl hover:bg-[#002550] transition-colors shadow-sm disabled:opacity-60 cursor-pointer"
                    >
                        Proceed
                    </button>
                </div>
            </form>
        </div>
    );
}
