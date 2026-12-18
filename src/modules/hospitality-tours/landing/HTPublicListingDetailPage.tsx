import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import {
    FiCalendar,
    FiClock,
    FiHeart,
    FiLock,
    FiMapPin,
    FiShare2,
    FiUsers,
} from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import { Ticket } from 'lucide-react';
import { useAppSelector } from '@store/hooks';
import SEO from '@shared/components/SEO/SEO';
import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import EmptyState from '@shared/components/Feedback/EmptyState';
import ErrorState from '@shared/components/Feedback/ErrorState';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import Assistance from '@modules/real-estate/landing/Home/components/Assistance';
import HTDestinationCard from '../components/cards/HTDestinationCard';
import HTListingTabNav from '../components/listing-details/HTListingTabNav';
import HTListingAboutSection from '../components/listing-details/HTListingAboutSection';
import HTListingScheduleSection from '../components/listing-details/HTListingScheduleSection';
import HTListingGallerySection from '../components/listing-details/HTListingGallerySection';
import HTListingLiveStreamSection from '../components/listing-details/HTListingLiveStreamSection';
import HTListingReviewsSection from '../components/listing-details/HTListingReviewsSection';
import { HT_NAV_LINKS } from '../data/hospitalityLandingData';
import {
    useAddExploreListingReviewMutation,
    useGetExploreListingByIdQuery,
    useGetExploreListingReviewsQuery,
    useGetExploreListingsQuery,
} from '../api/explore.api';
import { useHospitalityFavorite } from '../hooks/useHospitalityFavorite';
import type { ListingTabKey } from '../types/listingDetailsTypes';
import {
    mapExploreListingDetail,
    type SelectableBookingOption,
} from '../utils/exploreDetailMapper';
import { mapExploreCardToDestinationItem } from '../utils/exploreMappers';

function DetailHeroSkeleton() {
    return (
        <div className="relative min-h-[440px] sm:min-h-[500px] w-full bg-slate-900 animate-pulse flex items-end pt-28 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-4">
                <div className="h-6 w-24 bg-white/15 rounded-md" />
                <div className="h-12 w-2/3 max-w-lg bg-white/20 rounded-lg" />
                <div className="h-4 w-full max-w-xl bg-white/15 rounded" />
                <div className="flex gap-4 pt-2">
                    <div className="h-10 w-36 bg-white/20 rounded-lg" />
                    <div className="h-10 w-36 bg-white/15 rounded-lg" />
                </div>
            </div>
        </div>
    );
}

export default function HTPublicListingDetailPage() {
    const { listingId = '' } = useParams<{ listingId: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const isAuthenticated = useAppSelector((s) => Boolean(s.auth.accessToken));

    const [activeTab, setActiveTab] = useState<ListingTabKey>('about');
    const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
    const [now, setNow] = useState<number>(() => Date.now());
    const ticketSidebarRef = useRef<HTMLDivElement>(null);

    // Reset local tab/selection when switching between listings (e.g. clicking Related Events)
    useEffect(() => {
        setActiveTab('about');
        setSelectedOptionId(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [listingId]);

    // Refresh countdown every minute
    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 60_000);
        return () => window.clearInterval(timer);
    }, []);

    // 1. Live Explore listing detail (GET /api/v1/hospitality/explore/listings/:id)
    const {
        data: listingResponse,
        isLoading: isLoadingListing,
        isError: isListingError,
        error: listingError,
        refetch: refetchListing,
    } = useGetExploreListingByIdQuery(listingId, {
        skip: !listingId,
    });

    const isUnauthorized =
        isListingError &&
        ((listingError as { status?: number })?.status === 401 ||
            (listingError as { originalStatus?: number })?.originalStatus === 401);

    // 2. Live Explore listing reviews
    const { data: reviewsResponse } = useGetExploreListingReviewsQuery(listingId, {
        skip: !listingId || !listingResponse?.data,
    });

    const [addReview] = useAddExploreListingReviewMutation();

    const mapped = useMemo(() => {
        if (!listingResponse?.data) return null;
        return mapExploreListingDetail(listingResponse.data, reviewsResponse?.data ?? [], now);
    }, [listingResponse, reviewsResponse, now]);

    // 3. Related listings from the same category
    const { data: relatedResponse } = useGetExploreListingsQuery(
        {
            page: 1,
            limit: 5,
            categories: mapped?.categorySlug,
            sort: 'recommended',
        },
        {
            skip: !isAuthenticated || !mapped?.categorySlug,
        },
    );

    const relatedCards = useMemo(() => {
        const items = relatedResponse?.data ?? [];
        return items
            .filter((item) => item.id !== listingId)
            .slice(0, 4)
            .map(mapExploreCardToDestinationItem);
    }, [relatedResponse, listingId]);

    // Favourite toggle for the detail page hero
    const {
        isFavorite,
        isBusy: isFavoriteBusy,
        toggleFavorite,
    } = useHospitalityFavorite({
        listingId: mapped?.id || listingId,
        initialIsFavorite: mapped?.isFavorite ?? false,
    });

    // Dynamic tab bar matching Image 2 (About | Schedule | Gallery | Live Stream | Review)
    const availableTabs = useMemo<{ key: ListingTabKey; label: string }[]>(() => {
        if (!mapped) return [{ key: 'about', label: 'About' }];
        const tabs: { key: ListingTabKey; label: string }[] = [{ key: 'about', label: 'About' }];
        if (mapped.scheduleItems && mapped.scheduleItems.length > 0) {
            tabs.push({ key: 'schedule', label: 'Schedule' });
        }
        tabs.push({ key: 'gallery', label: 'Gallery' });
        if (mapped.liveStream) {
            tabs.push({ key: 'livestream', label: 'Live Stream' });
        }
        tabs.push({ key: 'review', label: 'Review' });
        return tabs;
    }, [mapped]);

    const selectedOption: SelectableBookingOption | null = useMemo(() => {
        if (!mapped || !selectedOptionId) return null;
        return mapped.bookingOptions.find((opt) => opt.id === selectedOptionId) ?? null;
    }, [mapped, selectedOptionId]);

    const handleHeroBookClick = () => {
        if (selectedOption && mapped) {
            handleProceedToBooking(selectedOption);
            return;
        }
        ticketSidebarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const handleProceedToBooking = (option: SelectableBookingOption) => {
        if (!mapped) return;
        navigate(
            `/hospitality-tours/explore/${mapped.id}/booking?tier=${encodeURIComponent(option.id)}`,
            {
                state: {
                    listing: mapped,
                    selectedOption: option,
                },
            },
        );
    };

    const handleShare = async () => {
        const shareUrl = window.location.href;
        const shareTitle = mapped?.title || 'Kadamora Hospitality & Tours';
        try {
            if (navigator.share) {
                await navigator.share({
                    title: shareTitle,
                    text: mapped?.description?.slice(0, 140),
                    url: shareUrl,
                });
                return;
            }
            await navigator.clipboard.writeText(shareUrl);
            showSuccessToast('Link Copied', 'Listing link has been copied to your clipboard.');
        } catch {
            // User cancelled native share sheet or clipboard unavailable
            try {
                await navigator.clipboard.writeText(shareUrl);
                showSuccessToast('Link Copied', 'Listing link has been copied to your clipboard.');
            } catch {
                showErrorToast('Share Failed', 'Could not copy the link automatically.');
            }
        }
    };

    const handleAddReview = async (ratingVal: number, commentVal: string) => {
        if (!listingId) return;
        if (!isAuthenticated) {
            showErrorToast('Sign in required', 'Please sign in to submit a review.');
            return;
        }
        const res = await addReview({
            id: listingId,
            payload: { rating: ratingVal, comment: commentVal },
        }).unwrap();
        showSuccessToast('Review Submitted', res.message || 'Thank you for your review!');
    };

    const renderMetaIcon = (icon: string) => {
        switch (icon) {
            case 'location':
                return <FiMapPin className="h-4 w-4 shrink-0 text-white/85" />;
            case 'calendar':
                return <FiCalendar className="h-4 w-4 shrink-0 text-white/85" />;
            case 'time':
                return <FiClock className="h-4 w-4 shrink-0 text-white/85" />;
            case 'attendance':
                return <FiUsers className="h-4 w-4 shrink-0 text-white/85" />;
            default:
                return null;
        }
    };

    return (
        <LandingPageContainer
            headerTheme="light"
            navLinks={HT_NAV_LINKS}
            hero={
                isLoadingListing
                    ? () => <DetailHeroSkeleton />
                    : mapped
                      ? () => (
                            <div className="relative min-h-[450px] sm:min-h-[510px] w-full flex flex-col justify-end pt-28 pb-12 sm:pb-14">
                                <img
                                    src={mapped.coverImage}
                                    alt={mapped.title}
                                    className="absolute inset-0 w-full h-full object-cover object-center"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25" />

                                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                                    {/* Left Hero Content */}
                                    <div className="space-y-4 max-w-2xl text-white">
                                        <span className="inline-flex items-center px-3 py-1 rounded-md bg-[#00A63E]/90 text-white text-xs font-medium tracking-wide shadow-xs">
                                            {mapped.categoryBadge}
                                        </span>

                                        <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.1] text-white drop-shadow-sm">
                                            {mapped.title}
                                        </h1>

                                        {mapped.description && (
                                            <p className="text-xs sm:text-sm text-white/90 line-clamp-3 leading-relaxed max-w-2xl">
                                                {mapped.description}
                                            </p>
                                        )}

                                        {/* Metadata Badges */}
                                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm font-medium text-white/90">
                                            {mapped.metadata.map((item, idx) => (
                                                <div key={idx} className="flex items-center gap-1.5">
                                                    {renderMetaIcon(item.icon)}
                                                    <span>{item.label}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Hero Action Buttons */}
                                        <div className="flex flex-wrap items-center gap-3 pt-2">
                                            <button
                                                type="button"
                                                onClick={handleHeroBookClick}
                                                className="inline-flex items-center gap-2 bg-[#00A63E] hover:bg-[#008F35] text-white px-6 py-2.5 rounded-lg text-xs sm:text-sm font-semibold shadow-md transition-colors cursor-pointer"
                                            >
                                                <Ticket className="h-4 w-4" />
                                                <span>{mapped.bookCtaLabel}</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={handleShare}
                                                className="inline-flex items-center gap-2 border border-white/40 bg-black/35 hover:bg-black/55 text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-medium backdrop-blur-xs transition-colors cursor-pointer"
                                            >
                                                <FiShare2 className="h-4 w-4" />
                                                <span>{mapped.shareCtaLabel}</span>
                                            </button>

                                            <button
                                                type="button"
                                                disabled={isFavoriteBusy}
                                                onClick={toggleFavorite}
                                                aria-label={
                                                    isFavorite
                                                        ? 'Remove from favourites'
                                                        : 'Save to favourites'
                                                }
                                                aria-pressed={isFavorite}
                                                className="inline-flex items-center justify-center h-10 w-10 rounded-lg border border-white/40 bg-black/35 hover:bg-black/55 text-white backdrop-blur-xs transition-colors cursor-pointer disabled:opacity-50"
                                            >
                                                {isFavorite ? (
                                                    <FaHeart className="h-4 w-4 text-[#EF4444]" />
                                                ) : (
                                                    <FiHeart className="h-4 w-4 text-white" />
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Right Countdown Timer */}
                                    {mapped.countdown && (
                                        <div className="shrink-0 flex items-center gap-6 sm:gap-8 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/20 text-white">
                                            <div className="text-center">
                                                <span className="block text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-none">
                                                    {String(mapped.countdown.days).padStart(2, '0')}
                                                </span>
                                                <span className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white/80 mt-1.5">
                                                    DAYS
                                                </span>
                                            </div>
                                            <div className="text-center">
                                                <span className="block text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-none">
                                                    {String(mapped.countdown.hours).padStart(2, '0')}
                                                </span>
                                                <span className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white/80 mt-1.5">
                                                    HOURS
                                                </span>
                                            </div>
                                            <div className="text-center">
                                                <span className="block text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-none">
                                                    {String(mapped.countdown.minutes).padStart(2, '0')}
                                                </span>
                                                <span className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white/80 mt-1.5">
                                                    MINUTES
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )
                      : undefined
            }
            heroClassName="bg-transparent"
        >
            <SEO
                title={
                    mapped
                        ? `${mapped.title} - Kadamora Hospitality & Tours`
                        : 'Listing Details - Kadamora Hospitality & Tours'
                }
                description={
                    mapped?.description ||
                    'Explore Nigerian festivals, destinations, parks, hotels, and cultural experiences on Kadamora.'
                }
            />

            <div className="bg-[#FAFCFB] py-10 sm:py-14">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {isLoadingListing ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
                            <div className="lg:col-span-8 space-y-6">
                                <div className="h-11 w-80 bg-slate-200 rounded-xl" />
                                <div className="h-64 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                                    <div className="h-6 w-48 bg-slate-200 rounded" />
                                    <div className="h-4 w-full bg-slate-100 rounded" />
                                    <div className="h-4 w-5/6 bg-slate-100 rounded" />
                                    <div className="h-4 w-4/6 bg-slate-100 rounded" />
                                </div>
                            </div>
                            <div className="lg:col-span-4">
                                <div className="h-96 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                                    <div className="h-6 w-40 bg-slate-200 rounded" />
                                    <div className="h-24 w-full bg-slate-100 rounded-xl" />
                                    <div className="h-24 w-full bg-slate-100 rounded-xl" />
                                    <div className="h-11 w-full bg-slate-200 rounded-lg" />
                                </div>
                            </div>
                        </div>
                    ) : isUnauthorized ? (
                        <div className="max-w-lg mx-auto py-12">
                            <EmptyState
                                icon={<FiLock className="h-6 w-6" />}
                                title="Sign in to view listing details"
                                description="Log in to your Kadamora account to view full details, ticket tiers, reviews, and book this experience."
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
                    ) : isListingError || !mapped ? (
                        <div className="max-w-xl mx-auto py-12">
                            <ErrorState
                                title="Unable to load listing details"
                                message={
                                    (listingError as { data?: { message?: string } })?.data
                                        ?.message ||
                                    "We couldn't find or load this listing right now. Please try again."
                                }
                                onRetry={() => refetchListing()}
                            />
                        </div>
                    ) : (
                        <div className="space-y-14">
                            {/* Tab Navigation */}
                            <div className="overflow-x-auto hide-scrollbar pb-1">
                                <HTListingTabNav
                                    activeTab={activeTab}
                                    onTabChange={setActiveTab}
                                    tabs={availableTabs}
                                />
                            </div>

                            {/* Main 2-Column Content */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                                {/* Left Column: Active Tab Section */}
                                <div className="lg:col-span-8">
                                    {activeTab === 'about' && (
                                        <HTListingAboutSection
                                            title={mapped.aboutTitle}
                                            paragraphs={mapped.aboutParagraphs}
                                            featuresTitle={mapped.featuresTitle}
                                            features={mapped.features}
                                            socialLinks={mapped.socialLinks}
                                            locationMap={{
                                                address: mapped.address,
                                                latitude: mapped.latitude,
                                                longitude: mapped.longitude,
                                            }}
                                        />
                                    )}

                                    {activeTab === 'schedule' && (
                                        <HTListingScheduleSection
                                            title={mapped.scheduleTitle}
                                            items={mapped.scheduleItems}
                                        />
                                    )}

                                    {activeTab === 'gallery' && (
                                        <HTListingGallerySection
                                            title={mapped.galleryTitle}
                                            photos={mapped.galleryPhotos}
                                        />
                                    )}

                                    {activeTab === 'livestream' && (
                                        <HTListingLiveStreamSection
                                            title={mapped.liveStreamTitle}
                                            data={mapped.liveStream}
                                        />
                                    )}

                                    {activeTab === 'review' && (
                                        <HTListingReviewsSection
                                            title={mapped.reviewsTitle}
                                            reviews={mapped.reviews}
                                            onAddReview={isAuthenticated ? handleAddReview : undefined}
                                        />
                                    )}
                                </div>

                                {/* Right Column: Select Ticket / Room Type Sidebar (Images 2 & 7) */}
                                <aside
                                    ref={ticketSidebarRef}
                                    className="lg:col-span-4 lg:sticky lg:top-24"
                                >
                                    <div className="bg-white border border-[#E4E4E7] rounded-2xl p-6 shadow-2xs space-y-5">
                                        <div>
                                            <h3 className="text-lg sm:text-xl font-bold text-[#002E62]">
                                                {mapped.sidebarTitle}
                                            </h3>
                                            <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                                                {mapped.sidebarSubtitle}
                                            </p>
                                        </div>

                                        <div className="space-y-3">
                                            {mapped.bookingOptions.map((option) => {
                                                const isSelected = selectedOptionId === option.id;
                                                return (
                                                    <div
                                                        key={option.id}
                                                        role="button"
                                                        tabIndex={0}
                                                        onClick={() =>
                                                            setSelectedOptionId(option.id)
                                                        }
                                                        onKeyDown={(e) => {
                                                            if (
                                                                e.key === 'Enter' ||
                                                                e.key === ' '
                                                            ) {
                                                                e.preventDefault();
                                                                setSelectedOptionId(option.id);
                                                            }
                                                        }}
                                                        aria-pressed={isSelected}
                                                        className={`rounded-xl p-4 sm:p-5 border transition-all cursor-pointer space-y-3 ${
                                                            isSelected
                                                                ? 'border-[#359F6A] bg-[#F2FBF6] ring-1 ring-[#359F6A]/20'
                                                                : 'border-[#E4E4E7] bg-white hover:border-slate-300'
                                                        }`}
                                                    >
                                                        <div className="flex items-start justify-between gap-3">
                                                            <h4 className="text-sm sm:text-base font-bold text-[#002E62]">
                                                                {option.title}
                                                            </h4>
                                                            <span className="text-xs sm:text-sm font-bold text-[#00A63E] shrink-0">
                                                                {option.priceLabel}
                                                            </span>
                                                        </div>

                                                        {option.perks.length > 0 && (
                                                            <ul className="space-y-1.5 text-xs text-[#52525B]">
                                                                {option.perks.map((perk, idx) => (
                                                                    <li
                                                                        key={idx}
                                                                        className="flex items-start gap-1.5 leading-relaxed"
                                                                    >
                                                                        <span className="text-slate-400 font-bold">
                                                                            ·
                                                                        </span>
                                                                        <span>{perk}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <button
                                            type="button"
                                            disabled={!selectedOption}
                                            onClick={() => {
                                                if (selectedOption) {
                                                    handleProceedToBooking(selectedOption);
                                                }
                                            }}
                                            className={`w-full py-3 px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                                                selectedOption
                                                    ? 'bg-[#00A63E] hover:bg-[#008F35] text-white cursor-pointer shadow-xs'
                                                    : 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
                                            }`}
                                        >
                                            Book Now
                                        </button>
                                    </div>
                                </aside>
                            </div>

                            {/* Related Listings Section (Image 2) */}
                            {relatedCards.length > 0 && (
                                <section className="space-y-6 pt-4">
                                    <div className="flex items-center justify-between gap-4">
                                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#002E62] tracking-tight">
                                            {mapped.relatedSectionTitle}
                                        </h2>
                                        <Link
                                            to={`/hospitality-tours/explore?category=${encodeURIComponent(mapped.categorySlug)}`}
                                            className="inline-flex items-center justify-center px-4 py-1.5 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#002E62] text-xs font-semibold transition-colors"
                                        >
                                            View All
                                        </Link>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                        {relatedCards.map((item) => (
                                            <HTDestinationCard
                                                key={item.id}
                                                item={item}
                                                onClick={() =>
                                                    navigate(`/hospitality-tours/explore/${item.id}`)
                                                }
                                            />
                                        ))}
                                    </div>
                                </section>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Assistance contactPath="/hospitality-tours/contact" />
        </LandingPageContainer>
    );
}
