import { useMemo, useState } from 'react';
import { FiChevronDown, FiSearch, FiX } from 'react-icons/fi';
import ErrorState from '@shared/components/Feedback/ErrorState';
import { showErrorToast } from '@shared/components/Toast/Toast';
import { useDebounce } from '@shared/hooks/useDebounce';
import {
    useGetHospitalityOwnerReviewsQuery,
    useGetHospitalityReviewFiltersQuery,
    useLazyGetHospitalityOwnerReviewsQuery,
} from '@modules/hospitality-tours/api/reviews.api';
import HTEmptyState from '@modules/hospitality-tours/components/HTEmptyState';
import HTReviewCard from '@modules/hospitality-tours/components/reviews/HTReviewCard';
import type {
    HospitalityOwnerReview,
    HospitalityReviewsCursorPagination,
} from '@modules/hospitality-tours/types/reviews.types';
import { extractApiErrorMessage } from '@modules/hospitality-tours/utils/businessValidation';

const PAGE_LIMIT = 10;

interface AppendedReviewsState {
    filterKey: string;
    items: HospitalityOwnerReview[];
    pagination: HospitalityReviewsCursorPagination | null;
}

export default function HTReviewsPage() {
    const [search, setSearch] = useState('');
    const [listingType, setListingType] = useState('');
    const [listingId, setListingId] = useState('');
    const [appendedState, setAppendedState] = useState<AppendedReviewsState | null>(null);

    const debouncedSearch = useDebounce(search.trim(), 400);
    const effectiveSearch = debouncedSearch.length >= 2 ? debouncedSearch : undefined;
    const isSearchTooShort = search.trim().length === 1;

    // 1. Fetch filter dropdown options from GET /api/v1/hospitality/reviews/filters
    const { data: filtersResponse, isLoading: isLoadingFilters } =
        useGetHospitalityReviewFiltersQuery();

    const listingTypeOptions = useMemo(
        () => filtersResponse?.data?.listingTypes ?? [],
        [filtersResponse?.data?.listingTypes],
    );

    const allListings = useMemo(
        () => filtersResponse?.data?.listings ?? [],
        [filtersResponse?.data?.listings],
    );

    // Filter "All Businesses" dropdown by the selected listingType (per API spec)
    const filteredListingOptions = useMemo(() => {
        if (!listingType) return allListings;
        return allListings.filter((item) => item.listingType === listingType);
    }, [allListings, listingType]);

    // 2. Fetch first page of reviews (no cursor) from GET /api/v1/hospitality/reviews
    const filterKey = `${listingType}|${listingId}|${effectiveSearch ?? ''}`;

    const {
        data: firstPageResponse,
        isLoading: isLoadingInitial,
        isFetching: isFetchingInitial,
        isError,
        error,
        refetch,
    } = useGetHospitalityOwnerReviewsQuery({
        listingType: listingType || undefined,
        listingId: listingId || undefined,
        search: effectiveSearch,
        limit: PAGE_LIMIT,
    });

    // 3. Lazy trigger for cursor-based "Load more"
    const [triggerLoadMore, { isFetching: isLoadingMore }] =
        useLazyGetHospitalityOwnerReviewsQuery();

    const activeAppended = appendedState?.filterKey === filterKey ? appendedState : null;

    // Merge page 1 + any appended cursor pages, deduplicating by review ID
    const reviews = useMemo(() => {
        const initialItems = firstPageResponse?.data ?? [];
        const extraItems = activeAppended?.items ?? [];
        if (extraItems.length === 0) return initialItems;

        const seen = new Set<string>();
        const merged: HospitalityOwnerReview[] = [];
        for (const item of [...initialItems, ...extraItems]) {
            if (!seen.has(item.id)) {
                seen.add(item.id);
                merged.push(item);
            }
        }
        return merged;
    }, [firstPageResponse?.data, activeAppended]);

    const activePagination = activeAppended?.pagination ?? firstPageResponse?.pagination ?? null;
    const hasActiveFilters = Boolean(listingType || listingId || effectiveSearch);

    const handleListingTypeChange = (nextType: string) => {
        setListingType(nextType);
        // Clear listingId if it does not belong to the newly chosen listingType
        if (nextType && listingId) {
            const stillMatches = allListings.some(
                (item) => item.id === listingId && item.listingType === nextType,
            );
            if (!stillMatches) {
                setListingId('');
            }
        }
        setAppendedState(null);
    };

    const handleListingIdChange = (nextListingId: string) => {
        setListingId(nextListingId);
        setAppendedState(null);
    };

    const handleResetFilters = () => {
        setSearch('');
        setListingType('');
        setListingId('');
        setAppendedState(null);
    };

    const handleLoadMore = async () => {
        if (!activePagination?.hasMore || !activePagination.nextCursor || isLoadingMore) return;

        try {
            const response = await triggerLoadMore({
                listingType: listingType || undefined,
                listingId: listingId || undefined,
                search: effectiveSearch,
                cursor: activePagination.nextCursor,
                limit: PAGE_LIMIT,
            }).unwrap();

            setAppendedState((prev) => {
                const previousItems = prev?.filterKey === filterKey ? prev.items : [];
                return {
                    filterKey,
                    items: [...previousItems, ...(response.data ?? [])],
                    pagination: response.pagination ?? null,
                };
            });
        } catch (err) {
            showErrorToast(
                'Unable to Load More',
                extractApiErrorMessage(err, 'Failed to load additional reviews.'),
            );
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fade-in">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-[#002E62]">Reviews</h1>
                <p className="text-sm text-[#52525B] mt-1">
                    See what guests are saying about your listings and reply to them.
                </p>
            </div>

            {/* Reviews Card */}
            <div className="bg-white border border-[#BED3EB] rounded-xl overflow-hidden">
                {/* Toolbar: Title, Search & Dependent Filter Dropdowns */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 sm:px-6 sm:py-5 border-b border-[#E4E4E7] bg-white">
                    <h3 className="text-sm font-semibold text-[#1E262A] whitespace-nowrap">
                        RECENT REVIEWS
                    </h3>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                        {/* Search */}
                        <div className="flex-1 sm:w-56">
                            <div className="relative">
                                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#3F3F46]" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setAppendedState(null);
                                    }}
                                    maxLength={100}
                                    placeholder="Search reviews..."
                                    className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-[#F8FAFC] border border-[#E0DEF7] rounded-[5px] text-slate-800 placeholder-[#3F3F46] focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch('');
                                            setAppendedState(null);
                                        }}
                                        aria-label="Clear search"
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                    >
                                        <FiX className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                            {isSearchTooShort && (
                                <p className="text-[11px] text-slate-400 mt-1">
                                    Type at least 2 characters to search
                                </p>
                            )}
                        </div>

                        {/* All Listing Filter (listingType) */}
                        <div className="relative">
                            <select
                                value={listingType}
                                onChange={(e) => handleListingTypeChange(e.target.value)}
                                disabled={isLoadingFilters}
                                aria-label="Filter by listing type"
                                className="w-full sm:w-auto appearance-none pl-4 pr-9 py-2 text-xs sm:text-sm font-medium bg-[#F3F9FF] border border-[#cce3fd] rounded-[5px] text-[#002E62] cursor-pointer focus:outline-none transition-all disabled:opacity-60"
                            >
                                <option value="">All Listing</option>
                                {listingTypeOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#002E62] pointer-events-none" />
                        </div>

                        {/* All Businesses Filter (listingId, filtered by listingType) */}
                        <div className="relative">
                            <select
                                value={listingId}
                                onChange={(e) => handleListingIdChange(e.target.value)}
                                disabled={isLoadingFilters}
                                aria-label="Filter by business listing"
                                className="w-full sm:w-auto max-w-full sm:max-w-[220px] truncate appearance-none pl-4 pr-9 py-2 text-xs sm:text-sm font-medium bg-[#F3F9FF] border border-[#cce3fd] rounded-[5px] text-[#002E62] cursor-pointer focus:outline-none transition-all disabled:opacity-60"
                            >
                                <option value="">All Businesses</option>
                                {filteredListingOptions.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.name}
                                    </option>
                                ))}
                            </select>
                            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#002E62] pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Body: Loading / Error / Empty / Reviews List */}
                <div key={filterKey} className="animate-fade-in">
                    {isLoadingInitial ? (
                        <div className="divide-y divide-[#E4E4E7]" aria-busy="true">
                            {[1, 2, 3, 4].map((idx) => (
                                <div key={idx} className="px-6 py-5 space-y-3 animate-pulse">
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-9 w-9 rounded-full bg-slate-200 shrink-0" />
                                            <div className="space-y-1.5">
                                                <div className="h-3.5 w-32 bg-slate-200 rounded" />
                                                <div className="h-3 w-24 bg-slate-100 rounded" />
                                            </div>
                                        </div>
                                        <div className="h-6 w-14 bg-slate-100 rounded-full" />
                                    </div>
                                    <div className="h-3 w-full bg-slate-100 rounded" />
                                    <div className="h-3 w-4/5 bg-slate-100 rounded" />
                                </div>
                            ))}
                        </div>
                    ) : isError ? (
                        <div className="p-6">
                            <ErrorState
                                title="Unable to load reviews"
                                message={extractApiErrorMessage(
                                    error,
                                    'Failed to retrieve reviews for your listings.',
                                )}
                                onRetry={refetch}
                                className="border-0 shadow-none"
                            />
                        </div>
                    ) : reviews.length === 0 ? (
                        <HTEmptyState
                            title={hasActiveFilters ? 'No matching reviews' : 'No reviews yet'}
                            description={
                                hasActiveFilters
                                    ? 'No reviews match your current search or filter selection.'
                                    : 'Reviews from guests will appear here after their visit.'
                            }
                            action={
                                hasActiveFilters ? (
                                    <button
                                        type="button"
                                        onClick={handleResetFilters}
                                        className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-[#002E62] hover:bg-slate-50 transition-colors cursor-pointer"
                                    >
                                        Reset Filters
                                    </button>
                                ) : undefined
                            }
                        />
                    ) : (
                        <>
                            <div
                                className={`divide-y divide-[#E4E4E7] transition-opacity ${
                                    isFetchingInitial ? 'opacity-65' : 'opacity-100'
                                }`}
                            >
                                {reviews.map((review) => (
                                    <HTReviewCard key={review.id} review={review} />
                                ))}
                            </div>

                            {/* Cursor-based "Load more" button */}
                            {activePagination?.hasMore && activePagination.nextCursor && (
                                <div className="px-6 py-5 border-t border-[#E4E4E7] flex justify-center bg-[#F8FAFC]/60">
                                    <button
                                        type="button"
                                        onClick={handleLoadMore}
                                        disabled={isLoadingMore}
                                        className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                                    >
                                        {isLoadingMore && (
                                            <span className="h-4 w-4 rounded-full border-2 border-white/60 border-t-white animate-spin" />
                                        )}
                                        <span>{isLoadingMore ? 'Loading more...' : 'Load more'}</span>
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
