import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAppSelector } from '@store/hooks';
import SEO from '@shared/components/SEO/SEO';
import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import Assistance from '@modules/real-estate/landing/Home/components/Assistance';
import HTHomeHero from '../components/hero/HTHomeHero';
import HTVibrantSpirit from '../components/home/HTVibrantSpirit';
import HTMetricsSection from '../components/home/HTMetricsSection';
import HTAdventureBanner from '../components/cta/HTAdventureBanner';
import HTDestinationCard from '../components/cards/HTDestinationCard';
import HTEmptyState from '../components/HTEmptyState';
import { HT_NAV_LINKS } from '../data/hospitalityLandingData';
import { useGetExploreListingsQuery } from '../api/explore.api';
import { useGetFeaturedEventsQuery } from '../api/events.api';
import { mapExploreCardToDestinationItem } from '../utils/exploreMappers';
import { mapPublicEventToUpcomingCard } from '../utils/publicEventMappers';

export default function HTHomePage() {
    const navigate = useNavigate();
    const isAuthenticated = useAppSelector((s) => Boolean(s.auth.accessToken));

    const handleHeroSearch = (query: string) => {
        const trimmed = query.trim();
        if (trimmed) {
            navigate(`/hospitality-tours/explore?search=${encodeURIComponent(trimmed)}`);
        } else {
            navigate('/hospitality-tours/explore');
        }
    };

    // When signed in, show top 4 recommended Explore listings; otherwise show public featured events
    const {
        data: exploreResponse,
        isLoading: isLoadingExplore,
    } = useGetExploreListingsQuery(
        { page: 1, limit: 4, sort: 'recommended' },
        { skip: !isAuthenticated },
    );

    const {
        data: publicFeaturedResponse,
        isLoading: isLoadingPublicFeatured,
    } = useGetFeaturedEventsQuery(
        { limit: 4 },
        { skip: isAuthenticated },
    );

    const isLoadingFeatured = isAuthenticated ? isLoadingExplore : isLoadingPublicFeatured;

    const featuredCards = useMemo(() => {
        if (isAuthenticated) {
            return (exploreResponse?.data ?? []).map(mapExploreCardToDestinationItem);
        }
        return (publicFeaturedResponse?.data ?? []).map(mapPublicEventToUpcomingCard);
    }, [isAuthenticated, exploreResponse, publicFeaturedResponse]);

    return (
        <LandingPageContainer
            headerTheme="light"
            navLinks={HT_NAV_LINKS}
            hero={() => <HTHomeHero onSearch={handleHeroSearch} />}
            heroClassName="bg-transparent"
        >
            <SEO
                title="Kadamora Hospitality & Tours - Experience Nigeria's Rich Culture"
                description="Explore breathtaking Nigerian festivals, scenic resorts, cultural landmarks and top travel destinations with Kadamora."
            />

            <div className="space-y-24 sm:space-y-28 pt-20 sm:pt-24 pb-16 sm:pb-24 bg-[#FAFCFB]">
                {/* 1. Vibrant Spirit Showcase */}
                <HTVibrantSpirit />

                {/* 2. Featured Destinations (Live Explore / Featured Events API) */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#002E62] tracking-tight">
                                Featured Destinations
                            </h2>
                            <p className="text-xs sm:text-sm text-[#666666] mt-1">
                                Popular Events and Experiences
                            </p>
                        </div>
                        <Link
                            to="/hospitality-tours/explore"
                            className="inline-flex items-center justify-center border border-slate-300 hover:border-slate-400 bg-white text-[#091E42] px-5 py-2 rounded-full text-xs font-semibold shadow-2xs hover:bg-slate-50 transition-colors w-fit"
                        >
                            View All
                        </Link>
                    </div>

                    {isLoadingFeatured ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {Array.from({ length: 4 }, (_, idx) => (
                                <div
                                    key={idx}
                                    className="bg-white border border-[#CCE3FD] rounded-lg overflow-hidden animate-pulse"
                                >
                                    <div className="h-36 w-full bg-slate-200" />
                                    <div className="p-4 space-y-2.5">
                                        <div className="h-4 w-3/4 bg-slate-200 rounded" />
                                        <div className="h-3 w-1/2 bg-slate-100 rounded" />
                                        <div className="h-3 w-full bg-slate-100 rounded" />
                                        <div className="h-3 w-2/5 bg-slate-100 rounded" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : featuredCards.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
                            {featuredCards.map((dest) => (
                                <HTDestinationCard
                                    key={dest.id}
                                    item={dest}
                                    onClick={() => navigate(`/hospitality-tours/explore/${dest.id}`)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white border border-[#E4E4E7] rounded-2xl">
                            <HTEmptyState
                                title="No featured experiences yet"
                                description="Explore our listings to discover upcoming festivals, parks, hotels, and cultural landmarks across Nigeria."
                            />
                        </div>
                    )}
                </section>

                {/* 3. Proven Results & Benefits */}
                <HTMetricsSection />

                {/* 4. Ready To Start Your Adventure CTA */}
                <HTAdventureBanner />
            </div>

            {/* 5. Stay Close Assistance Section */}
            <Assistance contactPath="/hospitality-tours/contact" />
        </LandingPageContainer>
    );
}
