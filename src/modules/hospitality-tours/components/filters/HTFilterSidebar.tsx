import { useMemo, useState } from 'react';
import Select from '@shared/components/Forms/Select';
import { useNigeriaStates } from '../../hooks/useNigeriaStates';
import type { HospitalityCategoryWithCount } from '../../types/explore.types';
import HTFilterCard from './HTFilterCard';
import HTFilterChip from './HTFilterChip';

export interface ExploreSidebarFilters {
    category: string; // 'all' or category slug ('festival' | 'destination' | 'park' | 'hotel' | 'arts-culture')
    subCategories: string[]; // sub-category slugs
    stateId: string;
    minPrice?: number;
    maxPrice?: number;
    startDate: string;
    endDate: string;
    minRating?: number;
}

export interface HTFilterSidebarProps {
    categories: HospitalityCategoryWithCount[];
    isLoadingCategories?: boolean;
    filters: ExploreSidebarFilters;
    onChange: (next: ExploreSidebarFilters) => void;
    className?: string;
}

const RATING_OPTIONS: Array<{ label: string; value?: number }> = [
    { label: 'Any', value: undefined },
    { label: '3+ ★', value: 3 },
    { label: '4+ ★', value: 4 },
    { label: '4.5+ ★', value: 4.5 },
];

export default function HTFilterSidebar({
    categories,
    isLoadingCategories = false,
    filters,
    onChange,
    className = '',
}: HTFilterSidebarProps) {
    const { stateOptions, isLoading: isLoadingStates } = useNigeriaStates();

    // Local draft inputs for price & date until the user clicks "Filter"
    const [minPriceDraft, setMinPriceDraft] = useState(
        filters.minPrice !== undefined ? String(filters.minPrice) : '',
    );
    const [maxPriceDraft, setMaxPriceDraft] = useState(
        filters.maxPrice !== undefined ? String(filters.maxPrice) : '',
    );
    const [priceError, setPriceError] = useState<string | null>(null);

    const [startDateDraft, setStartDateDraft] = useState(filters.startDate);
    const [endDateDraft, setEndDateDraft] = useState(filters.endDate);
    const [dateError, setDateError] = useState<string | null>(null);

    const locationOptions = useMemo(
        () => [{ label: 'All of Nigeria', value: '' }, ...stateOptions],
        [stateOptions],
    );

    const totalCount = useMemo(
        () => categories.reduce((sum, cat) => sum + (cat.listingCount ?? 0), 0),
        [categories],
    );

    const selectedCategoryObj = useMemo(
        () => categories.find((c) => c.slug === filters.category) ?? null,
        [categories, filters.category],
    );

    const handleCategoryClick = (slug: string) => {
        const nextCategory = filters.category === slug ? 'all' : slug;
        onChange({
            ...filters,
            category: nextCategory,
            // Sub-categories belong to a single category; clear when switching categories
            subCategories: [],
        });
    };

    const handleToggleSubCategory = (subSlug: string) => {
        const exists = filters.subCategories.includes(subSlug);
        const nextSubCategories = exists
            ? filters.subCategories.filter((s) => s !== subSlug)
            : [...filters.subCategories, subSlug];
        onChange({
            ...filters,
            subCategories: nextSubCategories,
        });
    };

    const handleStateChange = (nextStateId: string) => {
        onChange({
            ...filters,
            stateId: nextStateId,
        });
    };

    const handleApplyPrice = () => {
        const cleanMin = minPriceDraft.replace(/[^0-9.]/g, '').trim();
        const cleanMax = maxPriceDraft.replace(/[^0-9.]/g, '').trim();
        const parsedMin = cleanMin ? Number(cleanMin) : undefined;
        const parsedMax = cleanMax ? Number(cleanMax) : undefined;

        if (
            parsedMin !== undefined &&
            parsedMax !== undefined &&
            parsedMax < parsedMin
        ) {
            setPriceError('Max price cannot be less than min price.');
            return;
        }

        setPriceError(null);
        onChange({
            ...filters,
            minPrice: parsedMin,
            maxPrice: parsedMax,
        });
    };

    const handleResetPrice = () => {
        setMinPriceDraft('');
        setMaxPriceDraft('');
        setPriceError(null);
        onChange({
            ...filters,
            minPrice: undefined,
            maxPrice: undefined,
        });
    };

    const handleApplyDate = () => {
        if (startDateDraft && endDateDraft && endDateDraft < startDateDraft) {
            setDateError('End date cannot be before start date.');
            return;
        }

        setDateError(null);
        onChange({
            ...filters,
            startDate: startDateDraft,
            endDate: endDateDraft,
        });
    };

    const handleResetDate = () => {
        setStartDateDraft('');
        setEndDateDraft('');
        setDateError(null);
        onChange({
            ...filters,
            startDate: '',
            endDate: '',
        });
    };

    return (
        <aside className={`w-full space-y-4 ${className}`}>
            {/* Categories (live from GET /hospitality/explore/categories) */}
            <HTFilterCard title="Categories">
                {isLoadingCategories && categories.length === 0 ? (
                    <div className="flex flex-wrap gap-1.5 animate-pulse">
                        {Array.from({ length: 6 }, (_, idx) => (
                            <div key={idx} className="h-7 w-20 rounded-md bg-slate-200" />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-wrap gap-1.5">
                        <HTFilterChip
                            label="All"
                            count={totalCount}
                            active={filters.category === 'all'}
                            onClick={() => handleCategoryClick('all')}
                        />
                        {categories.map((category) => (
                            <HTFilterChip
                                key={category.id}
                                label={category.name}
                                count={category.listingCount}
                                active={filters.category === category.slug}
                                onClick={() => handleCategoryClick(category.slug)}
                            />
                        ))}
                    </div>
                )}
            </HTFilterCard>

            {/* Dynamic Sub-Categories when a single category is selected */}
            {selectedCategoryObj && selectedCategoryObj.subCategories.length > 0 && (
                <HTFilterCard title={`${selectedCategoryObj.name} Types`}>
                    <div className="flex flex-wrap gap-1.5 animate-fade-in">
                        {selectedCategoryObj.subCategories.map((sub) => (
                            <HTFilterChip
                                key={sub.id}
                                label={sub.name}
                                active={filters.subCategories.includes(sub.slug)}
                                onClick={() => handleToggleSubCategory(sub.slug)}
                            />
                        ))}
                    </div>
                </HTFilterCard>
            )}

            {/* Location (Nigerian States via live locations API + keyboard type-ahead) */}
            <HTFilterCard title="Location" className="relative z-30">
                <Select
                    id="ht-explore-state"
                    placeholder={isLoadingStates ? 'Loading states...' : 'All of Nigeria'}
                    options={locationOptions}
                    value={filters.stateId}
                    onChange={handleStateChange}
                    disabled={isLoadingStates}
                    className="!py-2 !px-3 !text-[12px]"
                />
            </HTFilterCard>

            {/* Price Range */}
            <HTFilterCard title="Price Range">
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label
                                htmlFor="min-price"
                                className="mb-1.5 block text-[11px] font-medium text-[#003B76]"
                            >
                                Min Price
                            </label>
                            <div className="relative">
                                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-[#6B7280]">
                                    ₦
                                </span>
                                <input
                                    id="min-price"
                                    type="number"
                                    min={0}
                                    inputMode="numeric"
                                    placeholder="0"
                                    value={minPriceDraft}
                                    onChange={(e) => setMinPriceDraft(e.target.value)}
                                    className="h-9 w-full rounded-md border border-[#DDDFF5] bg-[#F8F8FD] pl-7 pr-2.5 text-[11px] text-[#111827] outline-none transition-colors placeholder:text-[#6B7280] focus:border-[#00A63E] focus:bg-white focus:ring-1 focus:ring-[#00A63E]/20"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="max-price"
                                className="mb-1.5 block text-[11px] font-medium text-[#003B76]"
                            >
                                Max Price
                            </label>
                            <div className="relative">
                                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-[#6B7280]">
                                    ₦
                                </span>
                                <input
                                    id="max-price"
                                    type="number"
                                    min={0}
                                    inputMode="numeric"
                                    placeholder="Any"
                                    value={maxPriceDraft}
                                    onChange={(e) => setMaxPriceDraft(e.target.value)}
                                    className="h-9 w-full rounded-md border border-[#DDDFF5] bg-[#F8F8FD] pl-7 pr-2.5 text-[11px] text-[#111827] outline-none transition-colors placeholder:text-[#6B7280] focus:border-[#00A63E] focus:bg-white focus:ring-1 focus:ring-[#00A63E]/20"
                                />
                            </div>
                        </div>
                    </div>

                    {priceError && (
                        <p role="alert" className="text-[11px] text-red-600">
                            {priceError}
                        </p>
                    )}

                    <div className="flex items-center justify-between pt-1">
                        <button
                            type="button"
                            onClick={handleResetPrice}
                            className="text-[11px] font-medium text-[#6B7280] transition-colors hover:text-[#374151] cursor-pointer"
                        >
                            Reset
                        </button>
                        <button
                            type="button"
                            onClick={handleApplyPrice}
                            className="text-[11px] font-semibold text-[#008F3C] transition-colors hover:text-[#016630] cursor-pointer"
                        >
                            Filter
                        </button>
                    </div>
                </div>
            </HTFilterCard>

            {/* Date Range */}
            <HTFilterCard title="Date Range">
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
                        <div>
                            <label
                                htmlFor="start-date"
                                className="mb-1.5 block text-[11px] font-medium text-[#003B76]"
                            >
                                Start Date
                            </label>
                            <input
                                id="start-date"
                                type="date"
                                value={startDateDraft}
                                onChange={(e) => setStartDateDraft(e.target.value)}
                                className="h-9 w-full rounded-md border border-[#DDDFF5] bg-[#F8F8FD] px-2 text-[11px] text-[#111827] outline-none transition-colors focus:border-[#00A63E] focus:bg-white focus:ring-1 focus:ring-[#00A63E]/20"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="end-date"
                                className="mb-1.5 block text-[11px] font-medium text-[#003B76]"
                            >
                                End Date
                            </label>
                            <input
                                id="end-date"
                                type="date"
                                value={endDateDraft}
                                onChange={(e) => setEndDateDraft(e.target.value)}
                                className="h-9 w-full rounded-md border border-[#DDDFF5] bg-[#F8F8FD] px-2 text-[11px] text-[#111827] outline-none transition-colors focus:border-[#00A63E] focus:bg-white focus:ring-1 focus:ring-[#00A63E]/20"
                            />
                        </div>
                    </div>

                    {dateError && (
                        <p role="alert" className="text-[11px] text-red-600">
                            {dateError}
                        </p>
                    )}

                    <div className="flex items-center justify-between pt-1">
                        <button
                            type="button"
                            onClick={handleResetDate}
                            className="text-[11px] font-medium text-[#6B7280] transition-colors hover:text-[#374151] cursor-pointer"
                        >
                            Reset
                        </button>
                        <button
                            type="button"
                            onClick={handleApplyDate}
                            className="text-[11px] font-semibold text-[#008F3C] transition-colors hover:text-[#016630] cursor-pointer"
                        >
                            Filter
                        </button>
                    </div>
                </div>
            </HTFilterCard>

            {/* Minimum Rating */}
            <HTFilterCard title="Minimum Rating">
                <div className="flex flex-wrap gap-1.5">
                    {RATING_OPTIONS.map((opt) => (
                        <HTFilterChip
                            key={opt.label}
                            label={opt.label}
                            active={filters.minRating === opt.value}
                            onClick={() =>
                                onChange({
                                    ...filters,
                                    minRating: opt.value,
                                })
                            }
                        />
                    ))}
                </div>
            </HTFilterCard>
        </aside>
    );
}
