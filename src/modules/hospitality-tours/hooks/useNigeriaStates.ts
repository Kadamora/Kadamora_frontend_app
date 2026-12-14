import { useMemo } from 'react';
import {
    useGetCountriesQuery,
    useGetStatesByCountryQuery,
} from '@modules/real-estate/api/locations';

export interface NigeriaStateOption {
    label: string;
    value: string;
}

const FALLBACK_NIGERIA_STATES: NigeriaStateOption[] = [
    { label: 'Abia', value: 'Abia' },
    { label: 'Adamawa', value: 'Adamawa' },
    { label: 'Akwa Ibom', value: 'Akwa Ibom' },
    { label: 'Anambra', value: 'Anambra' },
    { label: 'Bauchi', value: 'Bauchi' },
    { label: 'Bayelsa', value: 'Bayelsa' },
    { label: 'Benue', value: 'Benue' },
    { label: 'Borno', value: 'Borno' },
    { label: 'Cross River', value: 'Cross River' },
    { label: 'Delta', value: 'Delta' },
    { label: 'Ebonyi', value: 'Ebonyi' },
    { label: 'Edo', value: 'Edo' },
    { label: 'Ekiti', value: 'Ekiti' },
    { label: 'Enugu', value: 'Enugu' },
    { label: 'FCT Abuja', value: 'FCT' },
    { label: 'Gombe', value: 'Gombe' },
    { label: 'Imo', value: 'Imo' },
    { label: 'Jigawa', value: 'Jigawa' },
    { label: 'Kaduna', value: 'Kaduna' },
    { label: 'Kano', value: 'Kano' },
    { label: 'Katsina', value: 'Katsina' },
    { label: 'Kebbi', value: 'Kebbi' },
    { label: 'Kogi', value: 'Kogi' },
    { label: 'Kwara', value: 'Kwara' },
    { label: 'Lagos', value: 'Lagos' },
    { label: 'Nasarawa', value: 'Nasarawa' },
    { label: 'Niger', value: 'Niger' },
    { label: 'Ogun', value: 'Ogun' },
    { label: 'Ondo', value: 'Ondo' },
    { label: 'Osun', value: 'Osun' },
    { label: 'Oyo', value: 'Oyo' },
    { label: 'Plateau', value: 'Plateau' },
    { label: 'Rivers', value: 'Rivers' },
    { label: 'Sokoto', value: 'Sokoto' },
    { label: 'Taraba', value: 'Taraba' },
    { label: 'Yobe', value: 'Yobe' },
    { label: 'Zamfara', value: 'Zamfara' },
];

/**
 * Shared hook to load Nigerian states (label = name, value = UUID stateId)
 * with graceful fallback. Deduplicated across all listing steps via RTK Query.
 */
export function useNigeriaStates() {
    const { data: countriesResponse, isLoading: loadingCountries } = useGetCountriesQuery();

    const nigeriaCountryId = useMemo(() => {
        const countries = countriesResponse?.data || countriesResponse?.response?.countries || [];
        const ng = countries.find(
            (c) =>
                c.name?.toLowerCase() === 'nigeria' ||
                (typeof c.code === 'string' && c.code.toUpperCase() === 'NG'),
        );
        return ng?.id || (countries.length > 0 ? countries[0].id : '');
    }, [countriesResponse]);

    const { data: statesResponse, isLoading: loadingStates } = useGetStatesByCountryQuery(
        nigeriaCountryId,
        { skip: !nigeriaCountryId },
    );

    const stateOptions = useMemo<NigeriaStateOption[]>(() => {
        const list = statesResponse?.data || statesResponse?.response?.states || [];
        if (list.length > 0) {
            return [...list]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((s) => ({
                    label: s.name,
                    value: s.id,
                }));
        }
        return FALLBACK_NIGERIA_STATES;
    }, [statesResponse]);

    return {
        stateOptions,
        isLoading: loadingCountries || loadingStates,
    };
}
