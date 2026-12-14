import { useMemo, useState } from 'react';
import { FiClock } from 'react-icons/fi';
import Input from '@shared/components/Forms/Input';
import Select from '@shared/components/Forms/Select';
import Textarea from '@shared/components/Forms/Textarea';
import RepeatableSection, {
    type RepeatableSectionItem,
} from '@shared/components/Forms/RepeatableSection';
import { useHTListingForm } from '../useHTListingForm';

const ROOM_AMENITY_PRESETS = [
    'Beach Access',
    'Gym',
    'Garden',
    'Restaurant',
    'SPA',
    'Swimming Pool',
    'Parking Space',
    'Bar/Lounge',
];

const CAPACITY_OPTIONS = [
    { label: '1 Guest', value: '1' },
    { label: '2 Guests', value: '2' },
    { label: '3 Guests', value: '3' },
    { label: '4 Guests', value: '4' },
    { label: '5+ Guests', value: '5' },
];

interface RoomDraft {
    name: string;
    price: string;
    capacity: string;
    roomCount: string;
    description: string;
    amenities: string[];
}

const EMPTY_ROOM_DRAFT: RoomDraft = {
    name: '',
    price: '',
    capacity: '2',
    roomCount: '1',
    description: '',
    amenities: [],
};

/**
 * Room & Pricing / Amenities step — used by Hotel & Resorts.
 * Built on the reusable RepeatableSection component matching the Figma flow.
 */
export default function RoomPricingStep() {
    const { state, addRoomType, updateRoomType, removeRoomType } = useHTListingForm();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [draft, setDraft] = useState<RoomDraft>(EMPTY_ROOM_DRAFT);
    const [customAmenity, setCustomAmenity] = useState('');
    const [error, setError] = useState<string | null>(null);

    const openAddForm = () => {
        setEditingId(null);
        setDraft(EMPTY_ROOM_DRAFT);
        setCustomAmenity('');
        setError(null);
        setIsFormOpen(true);
    };

    const handleEditRoom = (id: string) => {
        const target = state.roomTypes.find((r) => r.id === id);
        if (!target) return;
        setEditingId(id);
        setDraft({
            name: target.name,
            price: String(target.price ?? ''),
            capacity: target.capacity || '2',
            roomCount: target.roomCount !== undefined ? String(target.roomCount) : '1',
            description: target.description || '',
            amenities: [...target.amenities],
        });
        setCustomAmenity('');
        setError(null);
        setIsFormOpen(true);
    };

    const handleCancelForm = () => {
        setIsFormOpen(false);
        setEditingId(null);
        setError(null);
    };

    const toggleAmenity = (amenity: string) => {
        setDraft((prev) => ({
            ...prev,
            amenities: prev.amenities.includes(amenity)
                ? prev.amenities.filter((a) => a !== amenity)
                : [...prev.amenities, amenity],
        }));
    };

    const handleAddCustomAmenity = () => {
        const trimmed = customAmenity.trim();
        if (!trimmed) return;
        if (!draft.amenities.includes(trimmed)) {
            setDraft((prev) => ({ ...prev, amenities: [...prev.amenities, trimmed] }));
        }
        setCustomAmenity('');
    };

    const handleSaveRoom = () => {
        if (!draft.name.trim()) {
            setError('Please enter a room name.');
            return;
        }
        const cleanedPrice = draft.price.replace(/,/g, '').trim();
        const numericPrice = Number(cleanedPrice);
        if (!cleanedPrice || Number.isNaN(numericPrice) || numericPrice < 0) {
            setError('Please enter a valid price per night.');
            return;
        }

        const payload = {
            name: draft.name.trim(),
            price: String(numericPrice),
            capacity: draft.capacity || '2',
            roomCount: draft.roomCount ? Math.max(1, Number(draft.roomCount)) : 1,
            description: draft.description.trim() || undefined,
            amenities: draft.amenities,
        };

        if (editingId) {
            updateRoomType(editingId, payload);
        } else {
            addRoomType(payload);
        }

        setIsFormOpen(false);
        setEditingId(null);
        setError(null);
    };

    const allAmenityChoices = useMemo(() => {
        const extras = draft.amenities.filter((a) => !ROOM_AMENITY_PRESETS.includes(a));
        return [...ROOM_AMENITY_PRESETS, ...extras];
    }, [draft.amenities]);

    const sectionItems = useMemo<RepeatableSectionItem[]>(
        () =>
            state.roomTypes.map((room) => {
                const priceNum = Number(room.price);
                const formattedPrice = Number.isFinite(priceNum)
                    ? `₦ ${priceNum.toLocaleString('en-NG')}`
                    : room.price;
                const guestsLabel = `${room.capacity || 2} ${Number(room.capacity) === 1 ? 'Guest' : 'Guests'}`;
                const roomsLabel =
                    room.roomCount && Number(room.roomCount) > 1
                        ? `${room.roomCount} Rooms`
                        : '1 Room';

                return {
                    id: room.id,
                    title: room.name,
                    subtitle: room.description,
                    meta: `${roomsLabel} - ${guestsLabel} - ${formattedPrice}`,
                };
            }),
        [state.roomTypes],
    );

    const formContent = (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                    id="room-name"
                    title="Room Name"
                    placeholder="Enter Room Name"
                    value={draft.name}
                    onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                />
                <Input
                    id="room-price"
                    title="Price Per Night"
                    placeholder="Enter Price"
                    type="number"
                    min={0}
                    value={draft.price}
                    onChange={(e) => setDraft((prev) => ({ ...prev, price: e.target.value }))}
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                    id="room-capacity"
                    title="Max Guests"
                    placeholder="Select capacity"
                    options={CAPACITY_OPTIONS}
                    value={draft.capacity}
                    onChange={(val) => setDraft((prev) => ({ ...prev, capacity: val }))}
                />
                <Input
                    id="room-count"
                    title="Available Rooms"
                    placeholder="e.g. 12"
                    type="number"
                    min={1}
                    value={draft.roomCount}
                    onChange={(e) => setDraft((prev) => ({ ...prev, roomCount: e.target.value }))}
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <Textarea
                    id="room-description"
                    title="Description"
                    placeholder="Enter Description"
                    rows={5}
                    value={draft.description}
                    onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
                />

                <div>
                    <p className="block mb-1.5 text-[#002E62] font-semibold text-[15px]">
                        Amenities
                    </p>
                    <div className="flex flex-wrap gap-2 mb-3">
                        {allAmenityChoices.map((amenity) => {
                            const selected = draft.amenities.includes(amenity);
                            return (
                                <button
                                    key={amenity}
                                    type="button"
                                    onClick={() => toggleAmenity(amenity)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                        selected
                                            ? 'bg-[#E8F8EF] text-[#15803D] border-[#86EFAC]'
                                            : 'bg-[#F7F7FD] text-[#52525B] border-[#E0DEF7] hover:border-[#002E62]/40'
                                    }`}
                                >
                                    {amenity}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            placeholder="Enter"
                            value={customAmenity}
                            onChange={(e) => setCustomAmenity(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddCustomAmenity();
                                }
                            }}
                            className="flex-1 py-2.5 px-3 border border-[#E0DEF7] rounded-lg bg-[#F7F7FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002E62]/30 text-xs sm:text-sm"
                        />
                        <button
                            type="button"
                            onClick={handleAddCustomAmenity}
                            className="px-4 py-2.5 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                        >
                            Save
                        </button>
                    </div>
                </div>
            </div>

            {error && (
                <p role="alert" className="text-xs text-red-600 font-medium">
                    {error}
                </p>
            )}

            <div className="flex items-center gap-3 pt-1">
                <button
                    type="button"
                    onClick={handleSaveRoom}
                    className="px-5 py-2.5 rounded-lg bg-white border border-[#002E62]/70 text-[#002E62] hover:bg-[#F0F5FF] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                    {editingId ? 'Update Room' : 'Save Room'}
                </button>
                <button
                    type="button"
                    onClick={handleCancelForm}
                    className="px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-[#71717A] hover:text-[#002E62] transition-colors cursor-pointer"
                >
                    Cancel
                </button>
            </div>
        </div>
    );

    return (
        <RepeatableSection
            heading="Room & Pricing/ Amenities"
            emptyIcon={<FiClock className="h-5 w-5" />}
            emptyTitle="No room added yet"
            emptySubtitle="Add room types to allow guests to book directly"
            emptyActionLabel="Add First Room"
            addMoreSubtitle="Add room types to allow guests to book directly"
            addMoreActionLabel="Add Room"
            items={sectionItems}
            isFormOpen={isFormOpen}
            onOpenAddForm={openAddForm}
            onEditItem={handleEditRoom}
            onDeleteItem={removeRoomType}
            formContent={formContent}
        />
    );
}
