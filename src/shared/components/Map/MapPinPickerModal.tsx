import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FiCrosshair, FiMapPin, FiSearch } from 'react-icons/fi';
import Modal from '@shared/components/Modal/Modal';

export interface MapCoordinates {
    latitude: number;
    longitude: number;
    label?: string;
}

export interface MapPinPickerModalProps {
    isOpen: boolean;
    initialLatitude?: number;
    initialLongitude?: number;
    initialQuery?: string;
    onClose: () => void;
    onConfirm: (coords: MapCoordinates) => void;
}

interface NominatimSearchResult {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
}

// Default center: Lagos, Nigeria
const DEFAULT_LAT = 6.5244;
const DEFAULT_LNG = 3.3792;

function createPinIcon() {
    return L.divIcon({
        className: 'kadamora-map-pin-icon',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;transform:translate(-50%,-100%);">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="#002E62" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 3px 6px rgba(0,0,0,0.3));">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3" fill="#43CC88" stroke="#FFFFFF" stroke-width="1.5"></circle>
            </svg>
        </div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
    });
}

/**
 * Free, zero-API-key interactive map picker powered by Leaflet + OpenStreetMap + Nominatim.
 * Supports clicking on the map, dragging the pin, place search, and browser geolocation.
 */
export default function MapPinPickerModal({
    isOpen,
    initialLatitude,
    initialLongitude,
    initialQuery = '',
    onClose,
    onConfirm,
}: MapPinPickerModalProps) {
    const startLat =
        typeof initialLatitude === 'number' && Number.isFinite(initialLatitude) && initialLatitude !== 0
            ? initialLatitude
            : DEFAULT_LAT;
    const startLng =
        typeof initialLongitude === 'number' && Number.isFinite(initialLongitude) && initialLongitude !== 0
            ? initialLongitude
            : DEFAULT_LNG;

    const [coords, setCoords] = useState<{ lat: number; lng: number }>({
        lat: startLat,
        lng: startLng,
    });
    const [resolvedLabel, setResolvedLabel] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState(initialQuery);
    const [searchResults, setSearchResults] = useState<NominatimSearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isLocating, setIsLocating] = useState(false);
    const [statusError, setStatusError] = useState<string | null>(null);

    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);

    const reverseGeocode = async (lat: number, lng: number) => {
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
                    lat,
                )}&lon=${encodeURIComponent(lng)}&zoom=16`,
                { headers: { Accept: 'application/json' } },
            );
            if (!res.ok) return;
            const data = (await res.json()) as { display_name?: string };
            if (data?.display_name) {
                setResolvedLabel(data.display_name);
            }
        } catch {
            // Silently ignore reverse geocoding network issues — coordinates are still valid
        }
    };

    const movePinTo = (lat: number, lng: number, zoom?: number, label?: string) => {
        const roundedLat = Number(lat.toFixed(6));
        const roundedLng = Number(lng.toFixed(6));
        setCoords({ lat: roundedLat, lng: roundedLng });

        if (markerRef.current) {
            markerRef.current.setLatLng([roundedLat, roundedLng]);
        }
        if (mapInstanceRef.current) {
            mapInstanceRef.current.setView(
                [roundedLat, roundedLng],
                zoom ?? Math.max(mapInstanceRef.current.getZoom(), 14),
                { animate: true },
            );
        }

        if (label) {
            setResolvedLabel(label);
        } else {
            void reverseGeocode(roundedLat, roundedLng);
        }
    };

    useEffect(() => {
        if (!isOpen || !mapContainerRef.current) return;

        const map = L.map(mapContainerRef.current, {
            center: [startLat, startLng],
            zoom: 13,
            zoomControl: true,
        });

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
        }).addTo(map);

        const marker = L.marker([startLat, startLng], {
            draggable: true,
            icon: createPinIcon(),
        }).addTo(map);

        marker.on('dragend', () => {
            const pos = marker.getLatLng();
            const roundedLat = Number(pos.lat.toFixed(6));
            const roundedLng = Number(pos.lng.toFixed(6));
            setCoords({ lat: roundedLat, lng: roundedLng });
            void reverseGeocode(roundedLat, roundedLng);
        });

        map.on('click', (e: L.LeafletMouseEvent) => {
            const roundedLat = Number(e.latlng.lat.toFixed(6));
            const roundedLng = Number(e.latlng.lng.toFixed(6));
            marker.setLatLng([roundedLat, roundedLng]);
            setCoords({ lat: roundedLat, lng: roundedLng });
            void reverseGeocode(roundedLat, roundedLng);
        });

        mapInstanceRef.current = map;
        markerRef.current = marker;

        // Ensure Leaflet recalculates tile dimensions after modal entrance animation
        const resizeTimer = window.setTimeout(() => {
            map.invalidateSize();
        }, 180);

        return () => {
            window.clearTimeout(resizeTimer);
            map.remove();
            mapInstanceRef.current = null;
            markerRef.current = null;
        };
    }, [isOpen, startLat, startLng]);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        const q = searchQuery.trim();
        if (!q) return;

        setIsSearching(true);
        setStatusError(null);
        setSearchResults([]);

        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=ng&q=${encodeURIComponent(
                    q,
                )}`,
                { headers: { Accept: 'application/json' } },
            );
            if (!res.ok) {
                throw new Error('Search request failed');
            }
            const results = (await res.json()) as NominatimSearchResult[];
            if (results.length === 0) {
                setStatusError('No matching locations found in Nigeria. Try a nearby landmark or city.');
            } else {
                setSearchResults(results);
                const top = results[0];
                movePinTo(Number(top.lat), Number(top.lon), 15, top.display_name);
            }
        } catch {
            setStatusError('Unable to search right now. You can still click or drag the pin on the map.');
        } finally {
            setIsSearching(false);
        }
    };

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) {
            setStatusError('Geolocation is not supported by your browser.');
            return;
        }
        setIsLocating(true);
        setStatusError(null);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setIsLocating(false);
                movePinTo(position.coords.latitude, position.coords.longitude, 15);
            },
            () => {
                setIsLocating(false);
                setStatusError('Unable to access your current location. Please drag the pin manually.');
            },
            { enableHighAccuracy: true, timeout: 8000 },
        );
    };

    const handleConfirm = () => {
        onConfirm({
            latitude: coords.lat,
            longitude: coords.lng,
            label: resolvedLabel || `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`,
        });
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Pin Location on Map"
            maxWidth="max-w-[680px]"
        >
            <div className="space-y-4">
                {/* Search + GPS Bar */}
                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                        <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search venue, street, or city (e.g. Olumo Rock, Abeokuta)"
                            className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm border border-[#E0DEF7] rounded-lg bg-[#F7F7FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002E62]/30"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="submit"
                            disabled={isSearching}
                            className="px-4 py-2.5 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
                        >
                            {isSearching ? 'Searching...' : 'Search'}
                        </button>
                        <button
                            type="button"
                            onClick={handleUseMyLocation}
                            disabled={isLocating}
                            title="Use my current location"
                            className="px-3 py-2.5 rounded-lg border border-[#E0DEF7] bg-white hover:bg-[#F7F7FD] text-[#002E62] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
                        >
                            <FiCrosshair className="h-4 w-4" />
                            <span className="hidden sm:inline">{isLocating ? 'Locating...' : 'My Location'}</span>
                        </button>
                    </div>
                </form>

                {/* Quick search suggestions */}
                {searchResults.length > 1 && (
                    <div className="max-h-28 overflow-y-auto border border-[#E4E4E7] rounded-lg divide-y divide-[#F1F5F9] bg-white">
                        {searchResults.map((result) => (
                            <button
                                key={result.place_id}
                                type="button"
                                onClick={() => {
                                    movePinTo(Number(result.lat), Number(result.lon), 16, result.display_name);
                                    setSearchResults([]);
                                }}
                                className="w-full text-left px-3 py-2 text-xs text-[#3F3F46] hover:bg-[#F0F5FF] hover:text-[#002E62] flex items-center gap-2 transition-colors cursor-pointer"
                            >
                                <FiMapPin className="h-3.5 w-3.5 text-[#359F6A] shrink-0" />
                                <span className="truncate">{result.display_name}</span>
                            </button>
                        ))}
                    </div>
                )}

                {statusError && (
                    <p role="alert" className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                        {statusError}
                    </p>
                )}

                {/* Interactive Leaflet Map Canvas */}
                <div className="relative rounded-xl overflow-hidden border border-[#E0DEF7] h-[320px] sm:h-[360px] bg-slate-100">
                    <div ref={mapContainerRef} className="w-full h-full z-0" />
                </div>

                {/* Selected Coordinates Summary */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F7F7FD] border border-[#E0DEF7] rounded-lg px-4 py-2.5 text-xs">
                    <div className="flex items-start gap-2 min-w-0">
                        <FiMapPin className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                            <p className="font-semibold text-[#002E62] truncate">
                                {resolvedLabel || 'Click anywhere or drag the pin to adjust location'}
                            </p>
                            <p className="text-[11px] text-[#71717A] mt-0.5">
                                Latitude: {coords.lat.toFixed(6)} &middot; Longitude: {coords.lng.toFixed(6)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end gap-3 pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#52525B] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        className="px-6 py-2.5 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-2xs"
                    >
                        Confirm Location
                    </button>
                </div>
            </div>
        </Modal>
    );
}
