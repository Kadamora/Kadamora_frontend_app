import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router';
import { FiLock } from 'react-icons/fi';
import SEO from '@shared/components/SEO/SEO';
import EmptyState from '@shared/components/Feedback/EmptyState';
import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import { useAppSelector } from '@store/hooks';
import HTTimelineFeedView from '../components/timeline/HTTimelineFeedView';
import HTTimelinePostDetailView from '../components/timeline/HTTimelinePostDetailView';
import { HT_NAV_LINKS } from '../data/hospitalityLandingData';
import type { HospitalityTimelinePost } from '../types/timeline.types';

export default function HTTimelinePage() {
    const navigate = useNavigate();
    const isAuthenticated = useAppSelector((s) => Boolean(s.auth.accessToken));

    const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
    const [selectedPostTitle, setSelectedPostTitle] = useState<string>('Post Details');

    const handleSelectPostById = (postId: string) => {
        setSelectedPostId(postId);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handlePostLoaded = useCallback((post: HospitalityTimelinePost) => {
        setSelectedPostTitle(post.title);
    }, []);

    const shortBreadcrumbLabel = (() => {
        const words = selectedPostTitle.trim().split(/\s+/);
        return words.length > 3 ? `${words.slice(0, 3).join(' ')} ...` : selectedPostTitle;
    })();

    return (
        <LandingPageContainer headerTheme="light" navLinks={HT_NAV_LINKS}>
            <SEO
                title={
                    selectedPostId
                        ? `${selectedPostTitle} - Timeline | Kadamora`
                        : 'Explore Timeline - Video Feeds & Festival Highlights | Kadamora'
                }
                description="Watch the latest Nigerian festival highlights, horse displays, carnival parades and cultural moments on Kadamora Timeline."
            />

            <div className="bg-[#F8FAFC] min-h-screen pt-8 sm:pt-12 pb-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {!isAuthenticated ? (
                        <div className="max-w-lg mx-auto py-12">
                            <EmptyState
                                icon={<FiLock className="h-6 w-6" />}
                                title="Sign in to Explore Timeline"
                                description="Log in to your Kadamora account to view live festival stories, videos, comments, and share your own hospitality moments."
                                action={
                                    <button
                                        type="button"
                                        onClick={() =>
                                            navigate('/hospitality-tours/auth/login', {
                                                state: { from: '/hospitality-tours/timeline' },
                                            })
                                        }
                                        className="px-6 py-2.5 bg-[#002E62] hover:bg-[#072440] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                                    >
                                        Sign In
                                    </button>
                                }
                            />
                        </div>
                    ) : selectedPostId ? (
                        <HTTimelinePostDetailView
                            key={selectedPostId}
                            postId={selectedPostId}
                            onSelectPost={handleSelectPostById}
                            onBack={() => setSelectedPostId(null)}
                            onPostLoaded={handlePostLoaded}
                            breadcrumbs={[
                                {
                                    label: 'Timeline',
                                    onClick: () => setSelectedPostId(null),
                                },
                                {
                                    label: shortBreadcrumbLabel,
                                },
                            ]}
                        />
                    ) : (
                        <div className="space-y-6">
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#002E62] tracking-tight">
                                Explore Timeline
                            </h1>

                            <HTTimelineFeedView
                                hideBanner
                                onSelectPost={handleSelectPostById}
                            />
                        </div>
                    )}
                </div>
            </div>
        </LandingPageContainer>
    );
}
