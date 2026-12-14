import { useState } from 'react';
import { FiCheckCircle, FiMapPin } from 'react-icons/fi';
import MapPinPickerModal, { type MapCoordinates } from './MapPinPickerModal';

export interface MapPinFieldProps {
    label?: string;
    latitude?: number;
    longitude?: number;
    pinLabel?: string;
    /** Optional initial search text (e.g. address + city + state) when opening the map modal. */
    searchHint?: string;
    onChange: (coords: MapCoordinates) => void;
}

/**
 * Reusable "Pin Location On Map" trigger box + interactive OpenStreetMap modal.
 */
export default function MapPinField({
    label = 'Pin Location On Map',
    latitude,
    longitude,
    pinLabel,
    searchHint = '',
    onChange,
}: MapPinFieldProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [sessionKey, setSessionKey] = useState(0);

    const hasCoordinates =
        typeof latitude === 'number' &&
        typeof longitude === 'number' &&
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        (latitude !== 0 || longitude !== 0);

    const openPicker = () => {
        setSessionKey((prev) => prev + 1);
        setIsOpen(true);
    };

    return (
        <div>
            {label && (
                <p className="block mb-1.5 text-[#002E62] font-semibold text-[15px]">{label}</p>
            )}

            {hasCoordinates ? (
                <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 px-5 border border-[#BBF7D0] rounded-lg bg-[#EDF9F1] transition-colors">
                    <div className="flex items-start gap-3 min-w-0">
                        <FiCheckCircle className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#002E62] truncate">
                                {pinLabel || 'Location pinned on map'}
                            </p>
                            <p className="text-xs text-[#52525B] mt-0.5">
                                Lat: {latitude.toFixed(5)}, Lng: {longitude.toFixed(5)}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={openPicker}
                        className="self-start sm:self-center px-4 py-2 rounded-lg bg-white border border-[#002E62]/30 text-[#002E62] hover:bg-[#F0F5FF] text-xs font-semibold transition-colors cursor-pointer shrink-0"
                    >
                        Adjust Pin
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={openPicker}
                    className="w-full flex items-center justify-center gap-3 py-5 px-4 border border-[#E0DEF7] rounded-lg bg-[#F7F7FD] hover:bg-[#F0F4FF] hover:border-[#002E62]/30 transition-colors cursor-pointer group"
                >
                    <FiMapPin className="h-5 w-5 text-[#52525B] group-hover:text-[#002E62] transition-colors shrink-0" />
                    <div className="text-left">
                        <p className="text-sm font-semibold text-[#002E62]">
                            Click to set location on the map
                        </p>
                        <p className="text-xs text-[#71717A]">
                            Drag the pin to adjust precise location
                        </p>
                    </div>
                </button>
            )}

            <MapPinPickerModal
                key={sessionKey}
                isOpen={isOpen}
                initialLatitude={latitude}
                initialLongitude={longitude}
                initialQuery={searchHint}
                onClose={() => setIsOpen(false)}
                onConfirm={onChange}
            />
        </div>
    );
}
