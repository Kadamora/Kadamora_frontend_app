import { useMemo } from 'react';
import {
    useGetCountriesQuery,
    useGetStatesByCountryQuery,
} from '@modules/real-estate/api/locations';

export interface LocationSelectOption {
    label: string;
    value: string;
}

/**
 * Fetches public countries and states for a selected country.
 * RTK Query automatically deduplicates calls across components.
 */
export function useLocationOptions(countryId: string) {
    const {
        data: countriesResponse,
        isLoading: isLoadingCountries,
    } = useGetCountriesQuery();

    const {
        data: statesResponse,
        isLoading: isLoadingStates,
        isFetching: isFetchingStates,
    } = useGetStatesByCountryQuery(countryId, {
        skip: !countryId,
    });

    const countryOptions = useMemo<LocationSelectOption[]>(() => {
        const list =
            countriesResponse?.data ||
            countriesResponse?.response?.countries ||
            [];
        return [...list]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((country) => ({
                label: country.name,
                value: country.id,
            }));
    }, [countriesResponse]);

    const stateOptions = useMemo<LocationSelectOption[]>(() => {
        if (!countryId) return [];
        const list =
            statesResponse?.data ||
            statesResponse?.response?.states ||
            [];
        return [...list]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((state) => ({
                label: state.name,
                value: state.id,
            }));
    }, [countryId, statesResponse]);

    const statesBusy = Boolean(countryId) && (isLoadingStates || isFetchingStates);
    const hasStates = Boolean(countryId) && !statesBusy && stateOptions.length > 0;

    return {
        countryOptions,
        stateOptions,
        isLoadingCountries,
        isLoadingStates: statesBusy,
        hasStates,
    };
}
