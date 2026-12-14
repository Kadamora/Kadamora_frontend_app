import { useMemo, useState } from 'react';
import Input from '@shared/components/Forms/Input';
import Select from '@shared/components/Forms/Select';
import Textarea from '@shared/components/Forms/Textarea';
import { useGetDestinationSubCategoriesQuery } from '../../../api/destinations.api';
import { useGetEventSubCategoriesQuery } from '../../../api/events.api';
import { useGetParkSubCategoriesQuery } from '../../../api/parks.api';
import { useGetHotelSubCategoriesQuery } from '../../../api/hotels.api';
import { useGetArtSubCategoriesQuery } from '../../../api/arts.api';
import { useHTListingForm } from '../useHTListingForm';
import type { HTCategoryId } from '../HTListingFlowTypes';

// ─── Category-specific field configs ─────────────────────────────────────────

const FALLBACK_EVENT_TYPE_OPTIONS = [
    { label: 'Festival', value: 'festival' },
    { label: 'Concert', value: 'concert' },
    { label: 'Exhibition', value: 'exhibition' },
    { label: 'Sports Event', value: 'sports_event' },
    { label: 'Religious Festival', value: 'religious_festival' },
];

const CATEGORY_CONFIGS: Record<
    HTCategoryId,
    {
        nameLabel: string;
        namePlaceholder: string;
        showDatesAndPrice: boolean;
        categoryOptions: { label: string; value: string }[];
    }
> = {
    'cities-destinations': {
        nameLabel: 'City/Destination Name',
        namePlaceholder: 'Enter name (e.g. Olumo Rock)',
        showDatesAndPrice: true,
        categoryOptions: [
            { label: 'Natural Landmark', value: 'natural_landmark' },
            { label: 'Tourist Destination', value: 'tourist_destination' },
            { label: 'Coastal City', value: 'coastal_city' },
            { label: 'Cultural Hub', value: 'cultural_hub' },
            { label: 'Historical Town', value: 'historical_town' },
        ],
    },
    'events-festivals': {
        nameLabel: 'Event/Festival Name',
        namePlaceholder: 'Enter event name (e.g. Ojude Oba Festival)',
        showDatesAndPrice: false,
        categoryOptions: [
            { label: 'Culture & Heritage', value: 'culture_heritage' },
            { label: 'Music & Entertainment', value: 'music_entertainment' },
            { label: 'Arts & Exhibition', value: 'arts_exhibition' },
            { label: 'Sports & Fitness', value: 'sports_fitness' },
            { label: 'Community & Lifestyle', value: 'community_lifestyle' },
        ],
    },
    'parks-nature': {
        nameLabel: 'Park/Reserve Name',
        namePlaceholder: 'Enter name',
        showDatesAndPrice: false,
        categoryOptions: [
            { label: 'National Park', value: 'national_park' },
            { label: 'Nature Reserve', value: 'nature_reserve' },
            { label: 'Wildlife Sanctuary', value: 'wildlife_sanctuary' },
            { label: 'Game Reserve', value: 'game_reserve' },
        ],
    },
    'hotel-resorts': {
        nameLabel: 'Hotel/Resort Name',
        namePlaceholder: 'Enter hotel name',
        showDatesAndPrice: false,
        categoryOptions: [
            { label: 'Hotel', value: 'hotel' },
            { label: 'Resort', value: 'resort' },
            { label: 'Luxury Hotel', value: 'luxury_hotel' },
            { label: 'Boutique Hotel', value: 'boutique_hotel' },
            { label: 'Beach Resort', value: 'beach_resort' },
            { label: 'Safari Lodge', value: 'safari_lodge' },
            { label: 'Budget Hotel', value: 'budget_hotel' },
        ],
    },
    'arts-culture': {
        nameLabel: 'Arts & Culture / Venue Name',
        namePlaceholder: 'Enter venue or museum name (e.g. Discovery Museum)',
        showDatesAndPrice: false,
        categoryOptions: [
            { label: 'Museum', value: 'museum' },
            { label: 'Art Gallery', value: 'art_gallery' },
            { label: 'Cultural Center', value: 'cultural_center' },
            { label: 'Heritage Site', value: 'heritage_site' },
        ],
    },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function BasicInfoStep() {
    const { categoryId, state, updateField, addTag, removeTag } = useHTListingForm();
    const config = CATEGORY_CONFIGS[categoryId];

    const [tagInput, setTagInput] = useState('');

    const handleSaveTag = () => {
        if (tagInput.trim()) {
            addTag(tagInput.trim());
            setTagInput('');
        }
    };

    const isEvents = categoryId === 'events-festivals';
    const isDestinations = categoryId === 'cities-destinations';
    const isParks = categoryId === 'parks-nature';
    const isHotels = categoryId === 'hotel-resorts';
    const isArts = categoryId === 'arts-culture';

    // Fetch live sub-categories per listing type:
    // - Events: display `name`, send `id` as `eventType`
    // - Destinations / Parks / Hotels / Arts & Culture: display `name`, send `slug` as `category`
    const { data: eventSubCatsRes, isLoading: isLoadingEventTypes } =
        useGetEventSubCategoriesQuery(undefined, { skip: !isEvents });
    const { data: destSubCatsRes, isLoading: isLoadingDestCats } =
        useGetDestinationSubCategoriesQuery(undefined, { skip: !isDestinations });
    const { data: parkSubCatsRes, isLoading: isLoadingParkCats } =
        useGetParkSubCategoriesQuery(undefined, { skip: !isParks });
    const { data: hotelSubCatsRes, isLoading: isLoadingHotelCats } =
        useGetHotelSubCategoriesQuery(undefined, { skip: !isHotels });
    const { data: artSubCatsRes, isLoading: isLoadingArtCats } =
        useGetArtSubCategoriesQuery(undefined, { skip: !isArts });

    const eventTypeOptions = useMemo(() => {
        const list = eventSubCatsRes?.data ?? [];
        if (list.length > 0) {
            return list.map((sc) => ({ label: sc.name, value: sc.id }));
        }
        return FALLBACK_EVENT_TYPE_OPTIONS;
    }, [eventSubCatsRes]);

    const categoryOptions = useMemo(() => {
        const liveList = isDestinations
            ? destSubCatsRes?.data
            : isParks
                ? parkSubCatsRes?.data
                : isHotels
                    ? hotelSubCatsRes?.data
                    : isArts
                        ? artSubCatsRes?.data
                        : undefined;

        if (liveList && liveList.length > 0) {
            return liveList.map((sc) => ({ label: sc.name, value: sc.slug }));
        }
        return config.categoryOptions;
    }, [
        isDestinations,
        isParks,
        isHotels,
        isArts,
        destSubCatsRes,
        parkSubCatsRes,
        hotelSubCatsRes,
        artSubCatsRes,
        config.categoryOptions,
    ]);

    const isLoadingCategories =
        isLoadingDestCats || isLoadingParkCats || isLoadingHotelCats || isLoadingArtCats;

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-[18px] font-semibold text-[#002E62]">
                    {isEvents ? 'Event Details' : 'Basic Information'}
                </h2>
            </div>

            {/* Name */}
            <Input
                id="listing-name"
                title={isEvents ? 'Event Name' : config.nameLabel}
                placeholder={isEvents ? 'Enter Event Name' : config.namePlaceholder}
                value={state.name}
                onChange={(e) => updateField('name', e.target.value)}
            />

            {/* Event Type (Events) or Sub-Category (other listings) */}
            {isEvents ? (
                <Select
                    id="listing-event-type"
                    title="Event Type"
                    placeholder={isLoadingEventTypes ? 'Loading event types...' : 'Select Event Type'}
                    options={eventTypeOptions}
                    value={state.eventType || ''}
                    onChange={(val) => updateField('eventType', val)}
                    disabled={isLoadingEventTypes}
                />
            ) : (
                <Select
                    id="listing-category"
                    title="Category"
                    placeholder={isLoadingCategories ? 'Loading categories...' : 'Select a category'}
                    options={categoryOptions}
                    value={state.category}
                    onChange={(val) => updateField('category', val)}
                    disabled={isLoadingCategories}
                />
            )}

            {/* From/To Dates + Expected Visitors — Cities & Destinations (Price moved to Pricing step) */}
            {config.showDatesAndPrice && (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            id="from-date"
                            title="From Date"
                            type="date"
                            value={state.fromDate}
                            onChange={(e) => updateField('fromDate', e.target.value)}
                        />
                        <Input
                            id="to-date"
                            title="To Date"
                            type="date"
                            value={state.toDate}
                            onChange={(e) => updateField('toDate', e.target.value)}
                        />
                    </div>

                    <Input
                        id="expected-number"
                        title="Expected Number of Visitors"
                        placeholder="Enter Number (e.g. 200)"
                        type="number"
                        value={state.expectedNumber}
                        onChange={(e) => updateField('expectedNumber', e.target.value)}
                    />
                </>
            )}

            {/* Description */}
            <Textarea
                id="description"
                title={isEvents ? 'Event Description' : 'Description'}
                placeholder={
                    isEvents
                        ? 'Enter a description of the event'
                        : `Enter a description of the ${config.nameLabel.toLowerCase().replace(' name', '')}`
                }
                value={state.description}
                onChange={(e) => updateField('description', e.target.value)}
                rows={4}
            />

            {/* Tags */}
            <div>
                <label className="block mb-1 text-[#002E62] font-semibold text-[15px]">Tags</label>
                {/* Existing tags */}
                {state.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                        {state.tags.map((tag) => (
                            <span
                                key={tag}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F5EF] text-[#359F6A] text-xs font-medium"
                            >
                                {tag}
                                <button
                                    type="button"
                                    onClick={() => removeTag(tag)}
                                    className="hover:text-[#002E62] transition-colors cursor-pointer"
                                    aria-label={`Remove tag ${tag}`}
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                )}
                <div className="flex gap-2">
                    <input
                        type="text"
                        placeholder="Enter tag"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSaveTag())}
                        className="flex-1 py-3 px-4 border border-[#E0DEF7] rounded-lg focus:ring-2 focus:ring-[#002E62]/70 focus:border-transparent outline-none transition-colors bg-[#F7F7FD] focus:bg-white placeholder-[#52525B] text-[14px] font-medium"
                    />
                    <button
                        type="button"
                        onClick={handleSaveTag}
                        className="px-5 py-3 bg-[#EBF3FC] hover:bg-[#DDEBFA] border border-[#93C5FD] text-[#002E62] text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                        Save Tag
                    </button>
                </div>
            </div>

            {/* Event specific: Expected Attendee */}
            {isEvents && (
                <Input
                    id="expected-attendees"
                    title="Expected Attendee"
                    placeholder="Enter Expected Attendee"
                    type="number"
                    min={1}
                    max={10000000}
                    value={state.expectedAttendees || ''}
                    onChange={(e) => updateField('expectedAttendees', e.target.value)}
                />
            )}

            {/* Post On Timeline toggle */}
            <div className="flex items-start justify-between gap-4 py-2 border-t border-[#F1F5F9] pt-4">
                <div>
                    <p className="text-[15px] font-semibold text-[#002E62]">Post On Timeline</p>
                    <p className="text-xs text-[#71717A] mt-0.5 max-w-md">
                        Share this listing on the community timeline so visitors can discover, like and comment on it.
                    </p>
                </div>
                <button
                    type="button"
                    role="switch"
                    aria-checked={state.postOnTimeline}
                    onClick={() => updateField('postOnTimeline', !state.postOnTimeline)}
                    className={`relative shrink-0 mt-0.5 h-6 w-11 rounded-full transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#359F6A]/50 ${
                        state.postOnTimeline ? 'bg-[#359F6A]' : 'bg-[#D1D5DB]'
                    }`}
                >
                    <span
                        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                            state.postOnTimeline ? 'translate-x-5' : 'translate-x-0'
                        }`}
                    />
                </button>
            </div>
        </div>
    );
}
