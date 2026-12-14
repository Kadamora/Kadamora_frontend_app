import Input from '@shared/components/Forms/Input';
import Select from '@shared/components/Forms/Select';
import MapPinField from '@shared/components/Map/MapPinField';
import { useNigeriaStates } from '../../../hooks/useNigeriaStates';
import { useHTListingForm } from '../useHTListingForm';

/**
 * Location & Contact step for Events & Festivals (includes event venue, map pin,
 * contact/social details, and start/end dates & times required by the Events API).
 */
export default function LocationDatesStep() {
    const { state, updateField } = useHTListingForm();
    const { stateOptions, isLoading: isLoadingStates } = useNigeriaStates();

    const handleStateChange = (val: string) => {
        const selected = stateOptions.find((opt) => opt.value === val);
        updateField('stateId', val);
        updateField('state', selected ? selected.label : val);
    };

    const searchHint = [state.address, state.city, state.state].filter(Boolean).join(', ');

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-[18px] font-semibold text-[#002E62]">Location &amp; Contact</h2>
            </div>

            {/* State + City */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                    id="state"
                    title="State"
                    placeholder={isLoadingStates ? 'Loading states...' : 'Select State'}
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
                title="Address"
                placeholder="Enter Address"
                value={state.address}
                onChange={(e) => updateField('address', e.target.value)}
            />

            {/* Interactive OpenStreetMap Pin Location */}
            <MapPinField
                latitude={state.latitude}
                longitude={state.longitude}
                pinLabel={state.pinLocation}
                searchHint={searchHint}
                onChange={({ latitude, longitude, label }) => {
                    updateField('latitude', latitude);
                    updateField('longitude', longitude);
                    updateField('pinLocation', label || '');
                }}
            />

            {/* Event Start & End Dates/Times (Nigeria Time / WAT) */}
            <div className="space-y-4 pt-1">
                <p className="block text-[#002E62] font-semibold text-[15px]">Event Dates &amp; Time</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            </div>

            {/* Phone + Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                    id="phone"
                    title="Phone Number"
                    placeholder="Enter Phone Number"
                    type="tel"
                    value={state.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                />
                <Input
                    id="email"
                    title="Email"
                    placeholder="Enter Email"
                    type="email"
                    value={state.email}
                    onChange={(e) => updateField('email', e.target.value)}
                />
            </div>

            {/* Social Media */}
            <div>
                <p className="block mb-2 text-[#002E62] font-semibold text-[15px]">Social Media</p>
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
