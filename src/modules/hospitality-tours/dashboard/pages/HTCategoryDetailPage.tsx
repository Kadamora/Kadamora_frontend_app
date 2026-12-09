import { useState, useMemo } from 'react';
import { useParams } from 'react-router';
import { CATEGORY_DETAILS, type ListingCategoryDetail } from '@modules/hospitality-tours/data/categoryData';
import { FiPlus, FiAlertCircle, FiRefreshCw, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import WelcomeBanner from '@shared/components/Dashboard/WelcomeBanner';
import HTItemCard from '@modules/hospitality-tours/components/HTItemCard';
import HTListingFlowStepper from '@modules/hospitality-tours/components/listing-flow/HTListingFlowStepper';
import { useBreadcrumbs } from '@shared/context/BreadcrumbContext';
import type { HTCategoryId } from '@modules/hospitality-tours/components/listing-flow/HTListingFlowContext';
import {
    useGetDestinationListingsQuery,
    useGetEventListingsQuery,
    useGetParkListingsQuery,
    useGetHotelListingsQuery,
    useGetArtListingsQuery,
} from '@modules/hospitality-tours/api';

// Valid category IDs for the listing flow
const VALID_CATEGORY_IDS: HTCategoryId[] = [
    'cities-destinations',
    'events-festivals',
    'parks-nature',
    'hotel-resorts',
    'arts-culture',
];

function isValidCategoryId(id: string | undefined): id is HTCategoryId {
    return VALID_CATEGORY_IDS.includes(id as HTCategoryId);
}

export default function HTCategoryDetailPage() {
    const { categoryId } = useParams<{ categoryId: string }>();
    const [page, setPage] = useState(1);
    const limit = 12;

    const isCitiesDestinations = !categoryId || categoryId === 'cities-destinations';
    const isEventsFestivals = categoryId === 'events-festivals';
    const isParksNature = categoryId === 'parks-nature';
    const isHotelResorts = categoryId === 'hotel-resorts';
    const isArtsCulture = categoryId === 'arts-culture';

    // Live RTK Query hook for Cities & Destinations listings
    const {
        data: destinationsResponse,
        isLoading: isLoadingDestinations,
        isFetching: isFetchingDestinations,
        isError: isDestinationsError,
        error: destinationsError,
        refetch: refetchDestinations,
    } = useGetDestinationListingsQuery(
        { page, limit },
        { skip: !isCitiesDestinations }
    );

    // Live RTK Query hook for Events & Festivals listings
    const {
        data: eventsResponse,
        isLoading: isLoadingEvents,
        isFetching: isFetchingEvents,
        isError: isEventsError,
        error: eventsError,
        refetch: refetchEvents,
    } = useGetEventListingsQuery(
        { page, limit },
        { skip: !isEventsFestivals }
    );

    // Live RTK Query hook for Parks & Nature listings
    const {
        data: parksResponse,
        isLoading: isLoadingParks,
        isFetching: isFetchingParks,
        isError: isParksError,
        error: parksError,
        refetch: refetchParks,
    } = useGetParkListingsQuery(
        { page, limit },
        { skip: !isParksNature }
    );

    // Live RTK Query hook for Hotels & Resorts listings
    const {
        data: hotelsResponse,
        isLoading: isLoadingHotels,
        isFetching: isFetchingHotels,
        isError: isHotelsError,
        error: hotelsError,
        refetch: refetchHotels,
    } = useGetHotelListingsQuery(
        { page, limit },
        { skip: !isHotelResorts }
    );

    // Live RTK Query hook for Arts & Culture listings
    const {
        data: artsResponse,
        isLoading: isLoadingArts,
        isFetching: isFetchingArts,
        isError: isArtsError,
        error: artsError,
        refetch: refetchArts,
    } = useGetArtListingsQuery(
        { page, limit },
        { skip: !isArtsCulture }
    );

    const isLive =
        isCitiesDestinations ||
        isEventsFestivals ||
        isParksNature ||
        isHotelResorts ||
        isArtsCulture;
    const isLoading = isCitiesDestinations
        ? isLoadingDestinations
        : isEventsFestivals
        ? isLoadingEvents
        : isParksNature
        ? isLoadingParks
        : isHotelResorts
        ? isLoadingHotels
        : isArtsCulture
        ? isLoadingArts
        : false;
    const isFetching = isCitiesDestinations
        ? isFetchingDestinations
        : isEventsFestivals
        ? isFetchingEvents
        : isParksNature
        ? isFetchingParks
        : isHotelResorts
        ? isFetchingHotels
        : isArtsCulture
        ? isFetchingArts
        : false;
    const isError = isCitiesDestinations
        ? isDestinationsError
        : isEventsFestivals
        ? isEventsError
        : isParksNature
        ? isParksError
        : isHotelResorts
        ? isHotelsError
        : isArtsCulture
        ? isArtsError
        : false;
    const activeError = isCitiesDestinations
        ? destinationsError
        : isEventsFestivals
        ? eventsError
        : isParksNature
        ? parksError
        : isHotelResorts
        ? hotelsError
        : isArtsCulture
        ? artsError
        : undefined;
    const refetchCurrent = isCitiesDestinations
        ? refetchDestinations
        : isEventsFestivals
        ? refetchEvents
        : isParksNature
        ? refetchParks
        : isHotelResorts
        ? refetchHotels
        : isArtsCulture
        ? refetchArts
        : undefined;

    const liveItems = isCitiesDestinations
        ? (destinationsResponse?.data ?? [])
        : isEventsFestivals
        ? (eventsResponse?.data ?? [])
        : isParksNature
        ? (parksResponse?.data ?? [])
        : isHotelResorts
        ? (hotelsResponse?.data ?? [])
        : isArtsCulture
        ? (artsResponse?.data ?? [])
        : [];

    const pagination = isCitiesDestinations
        ? destinationsResponse?.pagination
        : isEventsFestivals
        ? eventsResponse?.pagination
        : isParksNature
        ? parksResponse?.pagination
        : isHotelResorts
        ? hotelsResponse?.pagination
        : isArtsCulture
        ? artsResponse?.pagination
        : undefined;

    const category: ListingCategoryDetail = useMemo(() => {
        if (categoryId && CATEGORY_DETAILS[categoryId]) {
            return CATEGORY_DETAILS[categoryId];
        }
        return (
            CATEGORY_DETAILS['cities-destinations'] ?? {
                id: 'cities-destinations',
                title: 'Cities & Destinations',
                description: 'List cities, towns, and tourist destinations across Nigeria',
                subtitle: 'Choose the type of listing you want to create on Kadamora and start reaching thousands of travelers',
                accent: 'purple',
                iconSrc: '/assets/icons/listing1.svg',
                examples: ['Olumo Rock', 'Idanre Hills', 'Ikogosi Water', 'Obudu Mountain Resort'],
                features: ['Showcase city attractions', 'Highlight local culture', 'Feature tourist spots', 'Share city guides'],
                buttonLabel: 'List Cities & Destination',
                items: [],
            }
        );
    }, [categoryId]);

    // Dynamic breadcrumbs — when in create flow, append "Create [Category]"
    const [showCreateFlow, setShowCreateFlow] = useState(false);

    useBreadcrumbs(
        useMemo(
            () => [
                { label: 'Listings', path: '/hospitality-tours/dashboard/my-listings' },
                {
                    label: category.title,
                    path: showCreateFlow
                        ? `/hospitality-tours/dashboard/my-listings/${categoryId}`
                        : undefined,
                },
                ...(showCreateFlow
                    ? [{ label: `Create ${category.title.split(' & ')[0]}` }]
                    : []),
            ],
            [category.title, categoryId, showCreateFlow],
        ),
    );

    const actionButtonLabel =
        category.title === 'Events & Festivals'
            ? 'List Event & Festival'
            : `List ${category.title}`;

    const validCategoryId = isValidCategoryId(categoryId) ? categoryId : 'cities-destinations';

    // Emptiness evaluation
    const isLiveEmpty = isLive
        ? !isLoading && liveItems.length === 0
        : (category.items ?? []).length === 0;

    // ── Handlers ──────────────────────────────────────────────────────────────

    const handleOpenCreate = () => setShowCreateFlow(true);

    const handleCreateComplete = () => {
        setShowCreateFlow(false);
        if (isCitiesDestinations) refetchDestinations();
        if (isEventsFestivals) refetchEvents();
    };

    const handleCreateCancel = () => {
        setShowCreateFlow(false);
    };

    // ── Render: Create Flow ───────────────────────────────────────────────────

    if (showCreateFlow) {
        return (
            <div className="max-w-7xl mx-auto pb-12">
                <HTListingFlowStepper
                    categoryId={validCategoryId}
                    onComplete={handleCreateComplete}
                    onCancel={handleCreateCancel}
                />
            </div>
        );
    }

    // ── Render: Main Content ──────────────────────────────────────────────────

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <WelcomeBanner
                    title={category.title}
                    subtitle={category.subtitle}
                />
                <div className="flex items-center gap-3 self-start sm:self-auto">
                    {!isLiveEmpty && (
                        <button
                            type="button"
                            onClick={handleOpenCreate}
                            className="bg-[#002E62] hover:bg-[#072440] text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer shadow-xs flex items-center gap-2 whitespace-nowrap"
                        >
                            <FiPlus className="h-4 w-4" />
                            <span>{actionButtonLabel}</span>
                        </button>
                    )}
                </div>
            </div>

            {/* ERROR STATE */}
            {isLive && isError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center space-y-3">
                    <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-red-100 text-red-600">
                        <FiAlertCircle className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-semibold text-red-800">Unable to load listings</h3>
                    <p className="text-sm text-red-600 max-w-md mx-auto">
                        {(activeError as any)?.data?.message ||
                            'A network error occurred while retrieving your listings. Please try again.'}
                    </p>
                    <button
                        type="button"
                        onClick={() => refetchCurrent?.()}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors shadow-xs cursor-pointer"
                    >
                        <FiRefreshCw className="h-4 w-4" />
                        <span>Retry</span>
                    </button>
                </div>
            )}

            {/* LOADING SKELETON */}
            {isLive && isLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div
                            key={i}
                            className="bg-white border border-[#E4E4E7] rounded-xl overflow-hidden shadow-2xs animate-pulse flex flex-col"
                        >
                            <div className="h-48 sm:h-52 bg-slate-200" />
                            <div className="p-5 space-y-3">
                                <div className="h-4 bg-slate-200 rounded-md w-3/4" />
                                <div className="h-3 bg-slate-200 rounded-md w-1/2" />
                                <div className="h-10 bg-slate-100 rounded-md" />
                                <div className="h-4 bg-slate-200 rounded-md w-1/3 pt-2" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* MAIN CONTENT: EMPTY STATE VS POPULATED GRID */}
            {!isLoading && isLiveEmpty ? (
                <div className="text-center flex flex-col items-center justify-center max-w-[420px] mx-auto mt-8 px-4">
                    {/* Circle Icon */}
                    <div className="mb-4">
                        <img
                            src={category.iconSrc}
                            alt={category.title}
                            className="w-20 h-20 sm:w-24 sm:h-24 object-contain shadow-xl rounded-full"
                        />
                    </div>

                    {/* Title & Subtitle */}
                    <h2 className="text-lg sm:text-xl font-semibold text-[#002E62]">
                        {category.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#52525B]">
                        {category.description}
                    </p>

                    {/* Examples */}
                    <div className="mt-6 w-full">
                        <h3 className="text-sm font-medium text-[#002E62] mb-2">Examples</h3>
                        <div className="flex flex-wrap items-center justify-center gap-2 mx-auto">
                            {category.examples.map((ex) => (
                                <span
                                    key={ex}
                                    className="px-3 py-1.5 rounded-[8px] bg-[#F7F7FD] border border-[#E0DEF7] text-[#52525B] text-xs sm:text-sm"
                                >
                                    {ex}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Features */}
                    <div className="mt-6 w-full">
                        <h3 className="text-sm font-medium text-[#002E62] mb-2">Features</h3>
                        <div className="text-center flex flex-wrap justify-center gap-x-3 gap-y-4 text-xs sm:text-sm text-[#6E6D6D]">
                            {category.features.map((feat) => (
                                <div key={feat} className="flex items-center gap-2">
                                    <img src="/assets/icons/listMark.svg" alt="listmark" className="w-4 h-4 object-contain" />
                                    <span>{feat}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Primary CTA — launches the create flow */}
                    <button
                        type="button"
                        onClick={handleOpenCreate}
                        className="mt-6 bg-[#002E62] hover:bg-[#072440] text-white font-medium text-sm rounded-[7px] px-8 py-3 transition-colors shadow-sm w-full cursor-pointer"
                    >
                        {category.buttonLabel}
                    </button>
                </div>
            ) : (
                !isLoading && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                            {isLive
                                ? liveItems.map((item) => (
                                      <HTItemCard
                                          key={item.id}
                                          item={item}
                                          categoryId={validCategoryId}
                                      />
                                  ))
                                : (category.items ?? []).map((item) => (
                                      <HTItemCard
                                          key={item.id}
                                          item={item}
                                          categoryId={validCategoryId}
                                      />
                                  ))}
                        </div>

                        {/* Pagination Controls */}
                        {isLive && pagination && pagination.totalPages > 1 && (
                            <div className="flex items-center justify-between border-t border-slate-200 pt-6 mt-8">
                                <p className="text-xs sm:text-sm text-slate-500">
                                    Showing page <span className="font-semibold text-slate-800">{pagination.page}</span> of{' '}
                                    <span className="font-semibold text-slate-800">{pagination.totalPages}</span> ({pagination.total} total listings)
                                </p>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                                        disabled={page <= 1 || isFetching}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <FiChevronLeft className="h-4 w-4" />
                                        <span>Previous</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                                        disabled={page >= pagination.totalPages || isFetching}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <span>Next</span>
                                        <FiChevronRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )
            )}
        </div>
    );
}
