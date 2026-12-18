import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { FiHeart, FiLock, FiSearch, FiX } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import { ChevronRight } from 'lucide-react';
import { useAppSelector } from '@store/hooks';
import SEO from '@shared/components/SEO/SEO';
import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import EmptyState from '@shared/components/Feedback/EmptyState';
import ErrorState from '@shared/components/Feedback/ErrorState';
import Assistance from '@modules/real-estate/landing/Home/components/Assistance';
import HTFilterSidebar, {
    type ExploreSidebarFilters,
} from '../components/filters/HTFilterSidebar';
import HTDestinationCard from '../components/cards/HTDestinationCard';
import HTEmptyState from '../components/HTEmptyState';
import { HT_NAV_LINKS } from '../data/hospitalityLandingData';
import {
    useGetExploreCategoriesQuery,
    useGetExploreListingsQuery,
} from '../api/explore.api';
import { useGetHospitalityFavoritesQuery } from '../api/favorites.api';
import type { ExploreSortOption } from '../types/explore.types';
import { mapExploreCardToDestinationItem } from '../utils/exploreMappers';

const EXPLORE_PAGE_LIMIT = 12;

const SORT_OPTIONS: Array<{ label: string; value: ExploreSortOption }> = [
    { label: 'Recommended', value: 'recommended' },
    { label: 'Soonest', value: 'soonest' },
    { label: 'Newest', value: 'newest' },
    { label: 'Top Rated', value: 'rating' },
    { label: 'Price: Low to High', value: 'price_asc' },
    { label: 'Price: High to Low', value: 'price_desc' },
];

const LEGACY_CATEGORY_ALIASES: Record<string, string> = {
    festivals: 'festival',
    events: 'festival',
    destinations: 'destination',
    parks: 'park',
    resorts: 'hotel',
    hotels: 'hotel',
    culture: 'arts-culture',
    arts: 'arts-culture',
};

function normalizeCategorySlug(raw: string | null): string {
    if (!raw) return 'all';
    const lower = raw.trim().toLowerCase();
    return LEGACY_CATEGORY_ALIASES[lower] || lower || 'all';
}

const DEFAULT_FILTERS: ExploreSidebarFilters = {
    category: 'all',
    subCategories: [],
    stateId: '',
    minPrice: undefined,
    maxPrice: undefined,
    startDate: '',
    endDate: '',
    minRating: undefined,
};

function ExploreCardSkeleton() {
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

export default function HTExplorePage() {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
    const isAuthenticated = useAppSelector((s) => Boolean(s.auth.accessToken));

    const urlSearch = searchParams.get('search') || '';
    const urlCategory = normalizeCategorySlug(
        searchParams.get('category') || searchParams.get('categories'),
    );
    const urlView = searchParams.get('view') === 'favorites' ? 'favorites' : 'all';

    const [activeView, setActiveView] = useState<'all' | 'favorites'>(urlView);
    const [filters, setFilters] = useState<ExploreSidebarFilters>(() => ({
        ...DEFAULT_FILTERS,
        category: urlCategory,
    }));
    const [sidebarResetKey, setSidebarResetKey] = useState(0);
    const [searchInput, setSearchInput] = useState(urlSearch);
    const [debouncedSearch, setDebouncedSearch] = useState(() => urlSearch.trim());
    const [sort, setSort] = useState<ExploreSortOption>('recommended');
    const [page, setPage] = useState(1);

    // Keep local state in sync when URL params change via external navigation (e.g., landing hero search)
    useEffect(() => {
        setSearchInput(urlSearch);
        setDebouncedSearch(urlSearch.trim());
        setPage(1);
    }, [urlSearch]);

    useEffect(() => {
        setFilters((prev) =>
            prev.category === urlCategory
                ? prev
                : { ...prev, category: urlCategory, subCategories: [] },
        );
        setPage(1);
    }, [urlCategory]);

    useEffect(() => {
        setActiveView(urlView);
        setPage(1);
    }, [urlView]);

    // Debounce typing in the Explore search bar and keep the URL query synced
    useEffect(() => {
        const trimmed = searchInput.trim();
        if (trimmed === debouncedSearch) return undefined;

        const timer = window.setTimeout(() => {
            setDebouncedSearch(trimmed);
            setPage(1);
            setSearchParams(
                (prev) => {
                    const next = new URLSearchParams(prev);
                    if (trimmed) {
                        next.set('search', trimmed);
                    } else {
                        next.delete('search');
                    }
                    return next;
                },
                { replace: true },
            );
        }, 300);

        return () => window.clearTimeout(timer);
    }, [searchInput, debouncedSearch, setSearchParams]);

    const sharedFilterParams = useMemo(
        () => ({
            search: debouncedSearch.length >= 2 ? debouncedSearch : undefined,
            stateId: filters.stateId || undefined,
            minPrice: filters.minPrice,
            maxPrice: filters.maxPrice,
            startDate: filters.startDate || undefined,
            endDate: filters.endDate || undefined,
            minRating: filters.minRating,
        }),
        [debouncedSearch, filters],
    );

    const isFavoritesView = activeView === 'favorites';

    // 1. Live categories, counts & admin-managed sub-categories
    const {
        data: categoriesResponse,
        isLoading: isLoadingCategories,
    } = useGetExploreCategoriesQuery(sharedFilterParams, {
        skip: !isAuthenticated,
    });

    // 2. Unified Explore listings (all 5 listing types)
    const {
        data: listingsResponse,
        isLoading: isLoadingListings,
        isFetching: isFetchingListings,
        isError: isListingsError,
        refetch: refetchListings,
    } = useGetExploreListingsQuery(
        {
            ...sharedFilterParams,
            page,
            limit: EXPLORE_PAGE_LIMIT,
            categories: filters.category === 'all' ? undefined : filters.category,
            subCategories:
                filters.category !== 'all' && filters.subCategories.length > 0
                    ? filters.subCategories.join(',')
                    : undefined,
            sort,
        },
        {
            skip: !isAuthenticated || isFavoritesView,
        },
    );

    // 3. Caller's favourite listings (GET /api/v1/hospitality/favorites)
    const {
        data: favoritesResponse,
        isLoading: isLoadingFavorites,
        isFetching: isFetchingFavorites,
        isError: isFavoritesError,
        refetch: refetchFavorites,
    } = useGetHospitalityFavoritesQuery(
        {
            page: isFavoritesView ? page : 1,
            limit: EXPLORE_PAGE_LIMIT,
            categories:
                isFavoritesView && filters.category !== 'all'
                    ? filters.category
                    : undefined,
        },
        {
            skip: !isAuthenticated,
        },
    );

    const categories = useMemo(
        () => categoriesResponse?.data ?? [],
        [categoriesResponse],
    );

    const exploreCards = useMemo(
        () => (listingsResponse?.data ?? []).map(mapExploreCardToDestinationItem),
        [listingsResponse],
    );

    const favoriteCards = useMemo(
        () => (favoritesResponse?.data ?? []).map(mapExploreCardToDestinationItem),
        [favoritesResponse],
    );

    const favoritesTotalCount = favoritesResponse?.pagination?.total ?? favoriteCards.length;

    const mappedCards = isFavoritesView ? favoriteCards : exploreCards;
    const pagination = isFavoritesView
        ? favoritesResponse?.pagination
        : listingsResponse?.pagination;
    const isLoadingGrid = isFavoritesView ? isLoadingFavorites : isLoadingListings;
    const isFetchingGrid = isFavoritesView ? isFetchingFavorites : isFetchingListings;
    const isGridError = isFavoritesView ? isFavoritesError : isListingsError;
    const refetchGrid = isFavoritesView ? refetchFavorites : refetchListings;

    const handleViewChange = (nextView: 'all' | 'favorites') => {
        setActiveView(nextView);
        setPage(1);
        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                if (nextView === 'favorites') {
                    next.set('view', 'favorites');
                } else {
                    next.delete('view');
                }
                return next;
            },
            { replace: true },
        );
    };

    const handleFiltersChange = (nextFilters: ExploreSidebarFilters) => {
        setFilters(nextFilters);
        setPage(1);
        if (nextFilters.category !== filters.category) {
            setSearchParams(
                (prev) => {
                    const next = new URLSearchParams(prev);
                    if (nextFilters.category === 'all') {
                        next.delete('category');
                        next.delete('categories');
                    } else {
                        next.set('category', nextFilters.category);
                        next.delete('categories');
                    }
                    return next;
                },
                { replace: true },
            );
        }
    };

    const handleResetAll = () => {
        setFilters(DEFAULT_FILTERS);
        setSearchInput('');
        setDebouncedSearch('');
        setSort('recommended');
        setPage(1);
        setSidebarResetKey((prev) => prev + 1);
        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.delete('search');
                next.delete('category');
                next.delete('categories');
                return next;
            },
            { replace: true },
        );
    };

    const hasActiveFilters = isFavoritesView
        ? filters.category !== 'all'
        : filters.category !== 'all' ||
          filters.subCategories.length > 0 ||
          Boolean(filters.stateId) ||
          filters.minPrice !== undefined ||
          filters.maxPrice !== undefined ||
          Boolean(filters.startDate) ||
          Boolean(filters.endDate) ||
          filters.minRating !== undefined ||
          debouncedSearch.length >= 2;

    const searchTooShort = !isFavoritesView && searchInput.trim().length === 1;

    return (
        <LandingPageContainer headerTheme="light" navLinks={HT_NAV_LINKS}>
            <SEO
                title="Explore Hospitality & Tours - Kadamora"
                description="Explore Nigeria's top festivals, destinations, parks, hotels, and arts & culture listings with live filters and reviews."
            />

            <div className="bg-[#FAFCFB] pt-8 sm:pt-12 pb-16 sm:pb-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header: Title, Breadcrumbs, Search & Sort */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6">
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#002E62] tracking-tight">
                                {isFavoritesView
                                    ? 'My Saved Favourites'
                                    : 'Explore Hospitality & Tours'}
                            </h1>
                            <nav className="flex items-center gap-1.5 text-xs text-slate-500 mt-2 font-medium">
                                <Link
                                    to="/hospitality-tours"
                                    className="hover:text-primary transition-colors"
                                >
                                    Home
                                </Link>
                                <ChevronRight className="font-medium h-4 w-4" />
                                <span className="text-[#00D26A] font-medium">
                                    {isFavoritesView ? 'Favourites' : 'Explore Listings'}
                                </span>
                            </nav>
                        </div>

                        {isAuthenticated && (
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                                {/* All Listings / Favourites Switcher */}
                                <div className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-lg shadow-2xs self-start sm:self-auto">
                                    <button
                                        type="button"
                                        onClick={() => handleViewChange('all')}
                                        className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                                            !isFavoritesView
                                                ? 'bg-[#002E62] text-white'
                                                : 'text-[#091E42] hover:bg-slate-50'
                                        }`}
                                    >
                                        All Listings
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleViewChange('favorites')}
                                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                                            isFavoritesView
                                                ? 'bg-[#002E62] text-white'
                                                : 'text-[#091E42] hover:bg-slate-50'
                                        }`}
                                    >
                                        {isFavoritesView ? (
                                            <FaHeart className="h-3.5 w-3.5 text-[#EF4444]" />
                                        ) : (
                                            <FiHeart className="h-3.5 w-3.5 text-[#EF4444]" />
                                        )}
                                        <span>Favourites</span>
                                        {favoritesTotalCount > 0 && (
                                            <span
                                                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                                                    isFavoritesView
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-red-50 text-red-600'
                                                }`}
                                            >
                                                {favoritesTotalCount}
                                            </span>
                                        )}
                                    </button>
                                </div>

                                {!isFavoritesView && (
                                    <>
                                        {/* Search Input */}
                                        <div className="relative w-full sm:w-72">
                                            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                                            <input
                                                type="text"
                                                value={searchInput}
                                                onChange={(e) => setSearchInput(e.target.value)}
                                                placeholder="Search listings, cities, states..."
                                                aria-label="Search explore listings"
                                                className="w-full bg-white border border-slate-200 rounded-lg py-2.5 pr-8 pl-10 text-xs sm:text-sm text-[#091E42] placeholder-slate-400 focus:outline-none focus:border-[#00D26A] shadow-2xs"
                                            />
                                            {searchInput && (
                                                <button
                                                    type="button"
                                                    onClick={() => setSearchInput('')}
                                                    aria-label="Clear search"
                                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#002E62] cursor-pointer"
                                                >
                                                    <FiX className="h-3.5 w-3.5" />
                                                </button>
                                            )}
                                        </div>

                                        {/* Sort Dropdown */}
                                        <select
                                            aria-label="Sort listings"
                                            value={sort}
                                            onChange={(e) => {
                                                setSort(e.target.value as ExploreSortOption);
                                                setPage(1);
                                            }}
                                            className="h-[42px] rounded-lg border border-slate-200 bg-white px-3 text-xs sm:text-sm font-medium text-[#091E42] outline-none focus:border-[#00D26A] shadow-2xs cursor-pointer"
                                        >
                                            {SORT_OPTIONS.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    Sort: {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {searchTooShort && isAuthenticated && (
                        <p className="text-xs text-amber-600 mb-4">
                            Type at least 2 characters to search listings.
                        </p>
                    )}

                    {/* Authentication Gate (Explore & Favourites APIs require Bearer JWT) */}
                    {!isAuthenticated ? (
                        <div className="max-w-lg mx-auto py-12">
                            <EmptyState
                                icon={<FiLock className="h-6 w-6" />}
                                title="Sign in to Explore Listings"
                                description="Log in to your Kadamora account to browse live festivals, destinations, parks, hotels, and arts & culture across Nigeria."
                                action={
                                    <button
                                        type="button"
                                        onClick={() =>
                                            navigate('/auth/login', {
                                                state: {
                                                    from: `${location.pathname}${location.search}`,
                                                },
                                            })
                                        }
                                        className="px-6 py-2.5 bg-[#002E62] hover:bg-[#072440] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                                    >
                                        Sign In
                                    </button>
                                }
                            />
                        </div>
                    ) : (
                        /* Main Content Layout: Sidebar + Listings Grid */
                        <div className="flex flex-col lg:flex-row gap-8">
                            {/* Sidebar Filter (shown in full for Explore, category pills for Favourites) */}
                            {!isFavoritesView ? (
                                <div className="w-full lg:w-72 shrink-0">
                                    <HTFilterSidebar
                                        key={sidebarResetKey}
                                        categories={categories}
                                        isLoadingCategories={isLoadingCategories}
                                        filters={filters}
                                        onChange={handleFiltersChange}
                                    />
                                </div>
                            ) : (
                                categories.length > 0 && (
                                    <div className="w-full lg:w-64 shrink-0">
                                        <div className="bg-white border border-[#E4E4E7] rounded-xl p-5 space-y-3 shadow-2xs">
                                            <h3 className="text-sm font-bold text-[#002E62]">
                                                Filter by Category
                                            </h3>
                                            <div className="flex flex-wrap gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleFiltersChange({
                                                            ...filters,
                                                            category: 'all',
                                                            subCategories: [],
                                                        })
                                                    }
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                                        filters.category === 'all'
                                                            ? 'bg-[#002E62] text-white'
                                                            : 'bg-slate-50 text-[#091E42] border border-slate-200 hover:bg-slate-100'
                                                    }`}
                                                >
                                                    All
                                                </button>
                                                {categories.map((cat) => {
                                                    const isSelected = filters.category === cat.slug;
                                                    return (
                                                        <button
                                                            key={cat.id}
                                                            type="button"
                                                            onClick={() =>
                                                                handleFiltersChange({
                                                                    ...filters,
                                                                    category: isSelected
                                                                        ? 'all'
                                                                        : cat.slug,
                                                                    subCategories: [],
                                                                })
                                                            }
                                                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                                                isSelected
                                                                    ? 'bg-[#002E62] text-white'
                                                                    : 'bg-slate-50 text-[#091E42] border border-slate-200 hover:bg-slate-100'
                                                            }`}
                                                        >
                                                            {cat.name}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                )
                            )}

                            {/* Listings Grid + Pagination */}
                            <div className="flex-1 min-w-0 space-y-6">
                                {/* Active search indicator & Result summary bar */}
                                {!isLoadingGrid && !isGridError && pagination && (
                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#52525B]">
                                        <p>
                                            Showing{' '}
                                            <span className="font-semibold text-[#002E62]">
                                                {mappedCards.length}
                                            </span>{' '}
                                            of{' '}
                                            <span className="font-semibold text-[#002E62]">
                                                {pagination.total}
                                            </span>{' '}
                                            {isFavoritesView ? 'favourite listings' : 'listings'}
                                            {!isFavoritesView && debouncedSearch.length >= 2 && (
                                                <>
                                                    {' '}
                                                    for{' '}
                                                    <span className="font-semibold text-[#002E62]">
                                                        &ldquo;{debouncedSearch}&rdquo;
                                                    </span>
                                                </>
                                            )}
                                        </p>
                                        {hasActiveFilters && (
                                            <button
                                                type="button"
                                                onClick={handleResetAll}
                                                className="text-xs font-semibold text-[#008F3C] hover:underline cursor-pointer"
                                            >
                                                Reset All Filters
                                            </button>
                                        )}
                                    </div>
                                )}

                                {isLoadingGrid || (isFetchingGrid && mappedCards.length === 0) ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {Array.from({ length: 6 }, (_, idx) => (
                                            <ExploreCardSkeleton key={idx} />
                                        ))}
                                    </div>
                                ) : isGridError ? (
                                    <ErrorState
                                        title={
                                            isFavoritesView
                                                ? 'Unable to load your favourites'
                                                : 'Unable to load explore listings'
                                        }
                                        message="We couldn't fetch hospitality listings right now. Please try again."
                                        onRetry={() => refetchGrid()}
                                    />
                                ) : mappedCards.length > 0 ? (
                                    <>
                                        <div
                                            key={`${activeView}-${filters.category}-${filters.subCategories.join(',')}-${page}-${sort}`}
                                            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in transition-opacity ${
                                                isFetchingGrid ? 'opacity-65' : 'opacity-100'
                                            }`}
                                        >
                                            {mappedCards.map((item) => (
                                                <HTDestinationCard
                                                    key={item.id}
                                                    item={item}
                                                    onClick={() =>
                                                        navigate(`/hospitality-tours/explore/${item.id}`)
                                                    }
                                                />
                                            ))}
                                        </div>

                                        {/* Pagination Controls */}
                                        {pagination && pagination.totalPages > 1 && (
                                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 pt-6">
                                                <p className="text-xs sm:text-sm text-slate-500">
                                                    Page{' '}
                                                    <span className="font-semibold text-[#002E62]">
                                                        {pagination.page}
                                                    </span>{' '}
                                                    of{' '}
                                                    <span className="font-semibold text-[#002E62]">
                                                        {pagination.totalPages}
                                                    </span>
                                                </p>

                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        disabled={page <= 1 || isFetchingGrid}
                                                        onClick={() => {
                                                            setPage((p) => Math.max(1, p - 1));
                                                            window.scrollTo({
                                                                top: 0,
                                                                behavior: 'smooth',
                                                            });
                                                        }}
                                                        className="px-4 py-2 rounded-lg border border-[#E2E8F0] bg-white text-xs sm:text-sm font-semibold text-[#002E62] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                                    >
                                                        Previous
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            page >= pagination.totalPages ||
                                                            isFetchingGrid
                                                        }
                                                        onClick={() => {
                                                            setPage((p) => p + 1);
                                                            window.scrollTo({
                                                                top: 0,
                                                                behavior: 'smooth',
                                                            });
                                                        }}
                                                        className="px-4 py-2 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                                    >
                                                        Next
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="bg-white border border-slate-200 rounded-2xl">
                                        <HTEmptyState
                                            title={
                                                isFavoritesView
                                                    ? 'No saved favourites yet'
                                                    : 'No listings found'
                                            }
                                            description={
                                                isFavoritesView
                                                    ? hasActiveFilters
                                                        ? 'None of your saved favourites match this category. Try selecting "All".'
                                                        : 'Tap the heart icon on any festival, destination, park, hotel, or cultural spot to save it here.'
                                                    : hasActiveFilters
                                                      ? 'Try adjusting your search criteria or reset your filters to explore all available listings.'
                                                      : 'Published festivals, destinations, parks, hotels, and cultural spots will appear here.'
                                            }
                                            action={
                                                isFavoritesView && !hasActiveFilters ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleViewChange('all')}
                                                        className="bg-[#002E62] hover:bg-[#072440] text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
                                                    >
                                                        Browse Listings
                                                    </button>
                                                ) : hasActiveFilters ? (
                                                    <button
                                                        type="button"
                                                        onClick={handleResetAll}
                                                        className="bg-[#002E62] hover:bg-[#072440] text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
                                                    >
                                                        Reset All Filters
                                                    </button>
                                                ) : undefined
                                            }
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <Assistance contactPath="/hospitality-tours/contact" />
        </LandingPageContainer>
    );
}
