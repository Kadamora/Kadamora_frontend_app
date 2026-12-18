import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { FiPlus } from 'react-icons/fi';
import { useAppSelector } from '@store/hooks';
import SEO from '@shared/components/SEO/SEO';
import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import ErrorState from '@shared/components/Feedback/ErrorState';
import Assistance from '@modules/real-estate/landing/Home/components/Assistance';
import HTFeaturedEventCard from '../components/cards/HTFeaturedEventCard';
import HTDestinationCard from '../components/cards/HTDestinationCard';
import HTFilterTabs, { type HTFilterTabOption } from '../components/HTFilterTabs';
import HTEmptyState from '../components/HTEmptyState';
import { HT_NAV_LINKS } from '../data/hospitalityLandingData';
import {
    useGetEventSubCategoriesQuery,
    useGetFeaturedEventsQuery,
    useGetPublicEventsQuery,
    useLazyGetPublicEventsQuery,
} from '../api/events.api';
import type { PublicHospitalityEventItem } from '../types/events.types';
import {
    mapPublicEventToFeaturedCard,
    mapPublicEventToUpcomingCard,
} from '../utils/publicEventMappers';

const UPCOMING_PAGE_LIMIT = 12;
const FEATURED_LIMIT = 4;

function FeaturedCardSkeleton() {
    return (
        <div className="bg-white border border-[#CCE3FD] rounded-xl overflow-hidden flex flex-col sm:flex-row animate-pulse">
            <div className="w-full sm:w-52 md:w-56 h-48 sm:h-52 bg-slate-200 shrink-0" />
            <div className="p-5 flex-1 space-y-3">
                <div className="h-4 w-2/3 bg-slate-200 rounded" />
                <div className="h-3 w-1/2 bg-slate-100 rounded" />
                <div className="space-y-2 pt-2">
                    <div className="h-3 w-2/5 bg-slate-100 rounded" />
                    <div className="h-3 w-1/3 bg-slate-100 rounded" />
                    <div className="h-3 w-1/3 bg-slate-100 rounded" />
                </div>
                <div className="pt-3">
                    <div className="h-8 w-28 bg-slate-200 rounded-lg" />
                </div>
            </div>
        </div>
    );
}

function UpcomingCardSkeleton() {
    return (
        <div className="bg-white border border-[#CCE3FD] rounded-lg overflow-hidden animate-pulse">
            <div className="h-36 w-full bg-slate-200" />
            <div className="p-4 space-y-2.5">
                <div className="h-4 w-3/4 bg-slate-200 rounded" />
                <div className="h-3 w-1/2 bg-slate-100 rounded" />
                <div className="h-3 w-full bg-slate-100 rounded" />
                <div className="h-3 w-2/5 bg-slate-100 rounded" />
                <div className="flex items-center justify-between pt-3">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                    <div className="h-3 w-20 bg-slate-200 rounded" />
                </div>
            </div>
        </div>
    );
}

export default function HTEventsPage() {
    const navigate = useNavigate();
    const isAuthenticated = useAppSelector((s) => Boolean(s.auth.accessToken));

    const [activeTab, setActiveTab] = useState<string>('all');
    const [loadedPage, setLoadedPage] = useState(1);
    const [extraEvents, setExtraEvents] = useState<PublicHospitalityEventItem[]>([]);
    const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

    const subCategoriesParam = activeTab === 'all' ? undefined : activeTab;

    // 1. Sub-categories for filter tabs (GET /api/v1/hospitality/listings/events/sub-categories)
    const { data: subCategoriesResponse } = useGetEventSubCategoriesQuery();

    const filterTabs = useMemo<HTFilterTabOption[]>(() => {
        const dynamicTabs = (subCategoriesResponse?.data ?? []).map((sc) => ({
            key: sc.slug,
            label: sc.name,
        }));
        return [{ key: 'all', label: 'All' }, ...dynamicTabs];
    }, [subCategoriesResponse]);

    // 2. Featured events (GET /api/v1/hospitality/events/featured)
    const {
        data: featuredResponse,
        isLoading: isLoadingFeatured,
        isFetching: isFetchingFeatured,
        isError: isFeaturedError,
        refetch: refetchFeatured,
    } = useGetFeaturedEventsQuery({
        limit: FEATURED_LIMIT,
        subCategories: subCategoriesParam,
    });

    // 3. Upcoming events page 1 (GET /api/v1/hospitality/events)
    const {
        data: upcomingPage1Response,
        isLoading: isLoadingUpcoming,
        isFetching: isFetchingUpcoming,
        isError: isUpcomingError,
        refetch: refetchUpcoming,
    } = useGetPublicEventsQuery({
        page: 1,
        limit: UPCOMING_PAGE_LIMIT,
        subCategories: subCategoriesParam,
    });

    const [fetchNextPage, { isFetching: isLoadingMore }] = useLazyGetPublicEventsQuery();

    const featuredCards = useMemo(
        () => (featuredResponse?.data ?? []).map(mapPublicEventToFeaturedCard),
        [featuredResponse],
    );

    const upcomingItems = useMemo(() => {
        const page1Items = upcomingPage1Response?.data ?? [];
        if (extraEvents.length === 0) return page1Items;

        const seen = new Set(page1Items.map((item) => item.id));
        const merged = [...page1Items];
        for (const item of extraEvents) {
            if (!seen.has(item.id)) {
                seen.add(item.id);
                merged.push(item);
            }
        }
        return merged;
    }, [upcomingPage1Response, extraEvents]);

    const upcomingCards = useMemo(
        () => upcomingItems.map(mapPublicEventToUpcomingCard),
        [upcomingItems],
    );

    const totalPages = upcomingPage1Response?.pagination?.totalPages ?? 1;
    const hasMoreUpcoming = loadedPage < totalPages;

    const handleTabChange = (nextTab: string) => {
        setActiveTab(nextTab);
        setLoadedPage(1);
        setExtraEvents([]);
        setLoadMoreError(null);
    };

    const handleClearFilters = () => {
        setActiveTab('all');
        setLoadedPage(1);
        setExtraEvents([]);
        setLoadMoreError(null);
    };

    const handleLoadMore = async () => {
        if (!hasMoreUpcoming || isLoadingMore) return;
        const nextPage = loadedPage + 1;
        setLoadMoreError(null);

        try {
            const response = await fetchNextPage({
                page: nextPage,
                limit: UPCOMING_PAGE_LIMIT,
                subCategories: subCategoriesParam,
            }).unwrap();

            setExtraEvents((prev) => [...prev, ...(response.data ?? [])]);
            setLoadedPage(nextPage);
        } catch {
            setLoadMoreError('Could not load more events. Please try again.');
        }
    };

    const hasActiveFilter = activeTab !== 'all';

    return (
        <LandingPageContainer
            headerTheme="light"
            navLinks={HT_NAV_LINKS}
            hero={() => (
                <div className="relative min-h-[520px] sm:min-h-[580px] w-full flex pt-28 pb-20">
                    <img
                        src="/assets/images/ht_hero_slide_1.jpg"
                        alt="Nigerian cultural celebration"
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/40 to-black/30" />

                    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                        {/* Left Title */}
                        <div className="lg:col-span-7">
                            <h1 className="text-4xl sm:text-5xl lg:text-[60px] font-bold text-white leading-[1.1] tracking-tight drop-shadow-md">
                                Nigeria Events &amp; <br />
                                Festivals
                            </h1>
                        </div>

                        {/* Right Subtitle & Authenticated CTA */}
                        <div className="lg:col-span-5 space-y-5 lg:pl-6">
                            <p className="text-sm text-white/95 leading-relaxed drop-shadow-xs font-normal">
                                Experience the heart of Nigeria by uncovering its most captivating festivals,
                                thrilling events, and unforgettable destinations waiting to be explored.
                            </p>
                            {isAuthenticated && (
                                <div>
                                    <Link
                                        to="/hospitality-tours/dashboard/my-listings"
                                        className="inline-flex items-center gap-2 bg-[#00D26A] hover:bg-[#00B85C] text-white px-6 py-2.5 rounded-[8px] text-xs sm:text-sm font-medium shadow-md transition-colors"
                                    >
                                        <FiPlus className="h-4 w-4" />
                                        <span>List Your Events</span>
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
            heroClassName="bg-transparent"
        >
            <SEO
                title="Nigeria Events & Festivals - Kadamora Hospitality"
                description="Discover upcoming Nigerian cultural festivals, carnivals, and grand celebrations across all states."
            />

            <div className="bg-[#FAFCFB] py-14 space-y-10">
                {/* 1. Horizontally Scrollable Sub-Category Filter Tabs */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <HTFilterTabs
                        tabs={filterTabs}
                        activeTab={activeTab}
                        onTabChange={handleTabChange}
                    />
                </div>

                {/* 2. Featured Events (2x2 Grid) */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-xl sm:text-2xl font-semibold text-[#001731] tracking-tight mb-4">
                        Featured Events
                    </h2>

                    {isLoadingFeatured || (isFetchingFeatured && featuredCards.length === 0) ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            {Array.from({ length: 2 }, (_, idx) => (
                                <FeaturedCardSkeleton key={idx} />
                            ))}
                        </div>
                    ) : isFeaturedError ? (
                        <ErrorState
                            title="Unable to load featured events"
                            message="We couldn't fetch featured events right now. Please try again."
                            onRetry={() => refetchFeatured()}
                        />
                    ) : featuredCards.length > 0 ? (
                        <div
                            key={`featured-${activeTab}`}
                            className="grid grid-cols-1 lg:grid-cols-2 gap-5 animate-fade-in"
                        >
                            {featuredCards.map((event) => (
                                <HTFeaturedEventCard
                                    key={event.id}
                                    event={event}
                                    onViewDetails={() =>
                                        navigate(`/hospitality-tours/explore/${event.id}`)
                                    }
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white border border-[#E4E4E7] rounded-2xl">
                            <HTEmptyState
                                title="No featured events found"
                                description={
                                    hasActiveFilter
                                        ? 'Try switching categories to see more featured events.'
                                        : 'Featured events and festivals will appear here as soon as they are published.'
                                }
                                action={
                                    hasActiveFilter ? (
                                        <button
                                            type="button"
                                            onClick={handleClearFilters}
                                            className="px-5 py-2.5 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                                        >
                                            Reset Filters
                                        </button>
                                    ) : undefined
                                }
                            />
                        </div>
                    )}
                </section>

                {/* 3. Upcoming Events (4 Columns + Load More) */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-xl sm:text-2xl font-semibold text-[#001731] tracking-tight mb-4">
                        Upcoming Events
                    </h2>

                    {isLoadingUpcoming || (isFetchingUpcoming && upcomingCards.length === 0) ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {Array.from({ length: 4 }, (_, idx) => (
                                <UpcomingCardSkeleton key={idx} />
                            ))}
                        </div>
                    ) : isUpcomingError ? (
                        <ErrorState
                            title="Unable to load upcoming events"
                            message="We couldn't fetch upcoming events right now. Please try again."
                            onRetry={() => refetchUpcoming()}
                        />
                    ) : upcomingCards.length > 0 ? (
                        <div
                            key={`upcoming-${activeTab}`}
                            className="space-y-8 animate-fade-in"
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {upcomingCards.map((dest) => (
                                    <HTDestinationCard
                                        key={dest.id}
                                        item={dest}
                                        onClick={() =>
                                            navigate(`/hospitality-tours/explore/${dest.id}`)
                                        }
                                    />
                                ))}
                            </div>

                            {loadMoreError && (
                                <p role="alert" className="text-center text-xs sm:text-sm text-red-600">
                                    {loadMoreError}
                                </p>
                            )}

                            {hasMoreUpcoming && (
                                <div className="flex justify-center pt-2">
                                    <button
                                        type="button"
                                        onClick={handleLoadMore}
                                        disabled={isLoadingMore}
                                        className="px-7 py-2.5 rounded-lg border border-[#002E62] text-[#002E62] hover:bg-[#002E62] hover:text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        {isLoadingMore ? 'Loading more...' : 'Load More Events'}
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-white border border-[#E4E4E7] rounded-2xl">
                            <HTEmptyState
                                title="No upcoming events yet"
                                description={
                                    hasActiveFilter
                                        ? 'No upcoming events matched your selected category. Try another category.'
                                        : 'Upcoming festivals and events will show up here once published.'
                                }
                                action={
                                    hasActiveFilter ? (
                                        <button
                                            type="button"
                                            onClick={handleClearFilters}
                                            className="px-5 py-2.5 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                                        >
                                            Clear Filters
                                        </button>
                                    ) : undefined
                                }
                            />
                        </div>
                    )}
                </section>
            </div>

            {/* 4. Stay Close Assistance Section */}
            <Assistance contactPath="/hospitality-tours/contact" />
        </LandingPageContainer>
    );
}
