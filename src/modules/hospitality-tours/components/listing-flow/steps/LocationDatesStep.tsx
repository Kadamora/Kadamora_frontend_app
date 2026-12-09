import { useMemo } from 'react';
import Input from '@shared/components/Forms/Input';
import Select from '@shared/components/Forms/Select';
import { useHTListingForm } from '../useHTListingForm';
import { FiMapPin } from 'react-icons/fi';
import { useGetCountriesQuery, useGetStatesByCountryQuery } from '@modules/real-estate/api/locations';

const FALLBACK_NIGERIA_STATES = [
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

export default function LocationDatesStep() {
    const { state, updateField } = useHTListingForm();

    // Dynamically retrieve Nigerian states from API
    const { data: countriesResponse, isLoading: loadingCountries } = useGetCountriesQuery();

    const nigeriaCountryId = useMemo(() => {
        const countries = countriesResponse?.data || countriesResponse?.response?.countries || [];
        const ng = countries.find(
            (c) => c.name?.toLowerCase() === 'nigeria' || (c as any).code?.toUpperCase() === 'NG'
        );
        return ng?.id || (countries.length > 0 ? countries[0].id : '');
    }, [countriesResponse]);

    const { data: statesResponse, isLoading: loadingStates } = useGetStatesByCountryQuery(
        nigeriaCountryId,
        { skip: !nigeriaCountryId }
    );

    const stateOptions = useMemo(() => {
        const list = statesResponse?.data || statesResponse?.response?.states || [];
        if (list.length > 0) {
            return list.map((s) => ({
                label: s.name,
                value: s.id, // UUID for stateId
            }));
        }
        return FALLBACK_NIGERIA_STATES;
    }, [statesResponse]);

    const handleStateChange = (val: string) => {
        const selected = stateOptions.find((opt) => opt.value === val);
        updateField('stateId', val);
        updateField('state', selected ? selected.label : val);
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-[18px] font-semibold text-[#002E62]">Event Schedule & Location</h2>
                <p className="text-xs text-[#71717A] mt-0.5">
                    Specify the start/end timing and primary venue location for this event.
                </p>
            </div>

            {/* Event Start Date & Time */}
            <div className="grid grid-cols-2 gap-4">
                <Input
                    id="event-start-date"
                    title="Start Date"
                    type="date"
                    value={state.startDate || ''}
                    onChange={(e) => updateField('startDate', e.target.value)}
                    required
                />
                <Input
                    id="event-start-time"
                    title="Start Time (24h)"
                    type="time"
                    value={state.startTime || '10:00'}
                    onChange={(e) => updateField('startTime', e.target.value)}
                    required
                />
            </div>

            {/* Event End Date & Time (Optional) */}
            <div className="grid grid-cols-2 gap-4">
                <Input
                    id="event-end-date"
                    title="End Date (optional)"
                    type="date"
                    value={state.endDate || ''}
                    onChange={(e) => updateField('endDate', e.target.value)}
                />
                <Input
                    id="event-end-time"
                    title="End Time (optional)"
                    type="time"
                    value={state.endTime || ''}
                    onChange={(e) => updateField('endTime', e.target.value)}
                />
            </div>

            {/* State + City */}
            <div className="grid grid-cols-2 gap-4">
                <Select
                    id="state"
                    title="State"
                    placeholder={loadingCountries || loadingStates ? 'Loading states...' : 'Select State'}
                    options={stateOptions}
                    value={state.stateId || state.state}
                    onChange={handleStateChange}
                />
                <Input
                    id="city"
                    title="City"
                    placeholder="Enter City"
                    value={state.city}
                    onChange={(e) => updateField('city', e.target.value)}
                />
            </div>

            {/* Address */}
            <Input
                id="address"
                title="Venue Address"
                placeholder="Enter Address (e.g. Ikija, Abeokuta)"
                value={state.address}
                onChange={(e) => updateField('address', e.target.value)}
            />

            {/* Pin Location On Map */}
            <div>
                <p className="block mb-1 text-[#002E62] font-semibold text-[15px]">Pin Location On Map</p>
                <button
                    type="button"
                    className="w-full flex flex-col items-center justify-center gap-2 py-8 border border-dashed border-[#E0DEF7] rounded-lg bg-[#F7F7FD] hover:bg-[#F0F4FF] transition-colors cursor-pointer group"
                    onClick={() => {/* Map pin modal */}}
                >
                    <FiMapPin className="h-6 w-6 text-[#94A3B8] group-hover:text-[#002E62] transition-colors" />
                    <span className="text-sm font-medium text-[#52525B] group-hover:text-[#002E62] transition-colors">
                        Click to set location on the map
                    </span>
                    <span className="text-xs text-[#94A3B8]">Drag the pin to adjust precise location</span>
                </button>
            </div>

            {/* Phone + Email */}
            <div className="grid grid-cols-2 gap-4">
                <Input
                    id="phone"
                    title="Phone Number"
                    placeholder="e.g. 08031234567"
                    type="tel"
                    value={state.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                />
                <Input
                    id="email"
                    title="Email"
                    placeholder="e.g. info@festival.ng"
                    type="email"
                    value={state.email}
                    onChange={(e) => updateField('email', e.target.value)}
                />
            </div>

            {/* Social Media */}
            <div>
                <p className="block mb-2 text-[#002E62] font-semibold text-[15px]">Social Media (Optional)</p>
                <div className="space-y-3">
                    <input
                        type="url"
                        placeholder="Facebook Link"
                        value={state.socialMedia.facebook}
                        onChange={(e) =>
                            updateField('socialMedia', { ...state.socialMedia, facebook: e.target.value })
                        }
                        className="w-full py-3 px-4 border border-[#E0DEF7] rounded-lg focus:ring-2 focus:ring-[#002E62]/70 focus:border-transparent outline-none transition-colors bg-[#F7F7FD] focus:bg-white placeholder-[#52525B] text-[14px] font-medium"
                    />
                    <input
                        type="url"
                        placeholder="Instagram Link"
                        value={state.socialMedia.instagram}
                        onChange={(e) =>
                            updateField('socialMedia', { ...state.socialMedia, instagram: e.target.value })
                        }
                        className="w-full py-3 px-4 border border-[#E0DEF7] rounded-lg focus:ring-2 focus:ring-[#002E62]/70 focus:border-transparent outline-none transition-colors bg-[#F7F7FD] focus:bg-white placeholder-[#52525B] text-[14px] font-medium"
                    />
                    <input
                        type="url"
                        placeholder="Twitter Link"
                        value={state.socialMedia.twitter}
                        onChange={(e) =>
                            updateField('socialMedia', { ...state.socialMedia, twitter: e.target.value })
                        }
                        className="w-full py-3 px-4 border border-[#E0DEF7] rounded-lg focus:ring-2 focus:ring-[#002E62]/70 focus:border-transparent outline-none transition-colors bg-[#F7F7FD] focus:bg-white placeholder-[#52525B] text-[14px] font-medium"
                    />
                </div>
            </div>
        </div>
    );
}
