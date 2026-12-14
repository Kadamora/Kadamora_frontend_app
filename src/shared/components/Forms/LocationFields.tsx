import Input from './Input';
import Select from './Select';
import { useLocationOptions } from '@shared/hooks/useLocationOptions';

export interface LocationFieldsValue {
    countryId: string;
    stateId: string;
    city: string;
}

export interface LocationFieldsProps {
    value: LocationFieldsValue;
    onChange: (next: LocationFieldsValue) => void;
    required?: boolean;
    disabled?: boolean;
}

/**
 * Reusable Country -> State/Province -> City form fields.
 * Uses keyboard type-ahead on Country and State dropdowns (no visible search bar),
 * resets State when Country changes, and relaxes State requirement if a country has no states.
 */
export default function LocationFields({
    value,
    onChange,
    required = true,
    disabled = false,
}: LocationFieldsProps) {
    const {
        countryOptions,
        stateOptions,
        isLoadingCountries,
        isLoadingStates,
        hasStates,
    } = useLocationOptions(value.countryId);

    const handleCountryChange = (nextCountryId: string) => {
        onChange({
            ...value,
            countryId: nextCountryId,
            stateId: '',
        });
    };

    const handleStateChange = (nextStateId: string) => {
        onChange({
            ...value,
            stateId: nextStateId,
        });
    };

    const handleCityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange({
            ...value,
            city: e.target.value,
        });
    };

    const statePlaceholder = !value.countryId
        ? 'Select country first'
        : isLoadingStates
            ? 'Loading states...'
            : hasStates
                ? 'Select state'
                : 'No states listed';

    const stateDisabled = disabled || !value.countryId || isLoadingStates || !hasStates;

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <Select
                    id="countryId"
                    name="countryId"
                    title="Country"
                    placeholder={isLoadingCountries ? 'Loading countries...' : 'Select country'}
                    options={countryOptions}
                    value={value.countryId}
                    onChange={handleCountryChange}
                    disabled={disabled || isLoadingCountries}
                    required={required}
                />

                <Select
                    id="stateId"
                    name="stateId"
                    title="State / Province"
                    placeholder={statePlaceholder}
                    options={stateOptions}
                    value={value.stateId}
                    onChange={handleStateChange}
                    disabled={stateDisabled}
                    required={required && hasStates}
                />
            </div>

            <Input
                id="city"
                name="city"
                title="City"
                placeholder="Enter your city (e.g. Ikeja)"
                value={value.city}
                onChange={handleCityChange}
                disabled={disabled}
                required={required}
                autoComplete="address-level2"
            />
        </div>
    );
}
