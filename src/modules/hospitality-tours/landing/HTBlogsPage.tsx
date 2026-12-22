import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { FiBookmark, FiRefreshCw, FiSearch, FiX } from 'react-icons/fi';
import { useAppSelector } from '@store/hooks';
import SEO from '@shared/components/SEO/SEO';
import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import { HT_NAV_LINKS } from '../data/hospitalityLandingData';
import { formatBlogDate } from '../data/htBlogsData';
import {
    useGetHospitalityBlogCategoriesQuery,
    useGetHospitalityBlogsQuery,
    useGetSavedHospitalityBlogsQuery,
} from '../api/blogs.api';
import type { PublicBlogsSort } from '../types/blogs.types';
import { mapBlogCardToPost } from '../utils/blogMappers';
import BlogStoryCard from '../components/blogs/BlogStoryCard';

type FeedMode = 'all' | 'following' | 'saved';

const PAGE_LIMIT = 12;

export default function HTBlogsPage() {
    const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);

    const [feedMode, setFeedMode] = useState<FeedMode>('all');
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [sortBy, setSortBy] = useState<PublicBlogsSort>('newest');
    const [page, setPage] = useState(1);
    const [featuredIdx, setFeaturedIdx] = useState(0);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(searchTerm.trim());
            setPage(1);
        }, 350);
        return () => window.clearTimeout(timer);
    }, [searchTerm]);

    // Featured top stories
    const { data: featuredRes } = useGetHospitalityBlogsQuery({
        limit: 5,
        sort: 'most_viewed',
    });

    // Categories with counts
    const { data: categoriesRes } = useGetHospitalityBlogCategoriesQuery();

    // Public feed (All or Following)
    const {
        data: publicBlogsRes,
        isLoading: isPublicLoading,
        isFetching: isPublicFetching,
        isError: isPublicError,
        refetch: refetchPublic,
    } = useGetHospitalityBlogsQuery(
        {
            page,
            limit: PAGE_LIMIT,
            category: selectedCategory || undefined,
            search: debouncedSearch.length >= 2 ? debouncedSearch : undefined,
            following: feedMode === 'following' && isAuthenticated ? true : undefined,
            sort: sortBy,
        },
        { skip: feedMode === 'saved' },
    );

    // Saved feed (when user clicks "Saved")
    const {
        data: savedBlogsRes,
        isLoading: isSavedLoading,
        isFetching: isSavedFetching,
        isError: isSavedError,
        refetch: refetchSaved,
    } = useGetSavedHospitalityBlogsQuery(
        { page, limit: PAGE_LIMIT },
        { skip: feedMode !== 'saved' || !isAuthenticated },
    );

    const featuredStories = useMemo(
        () => (featuredRes?.data || []).map(mapBlogCardToPost),
        [featuredRes],
    );

    const activeFeatured =
        featuredStories.length > 0
            ? featuredStories[featuredIdx % featuredStories.length]
            : null;

    const activeResponse = feedMode === 'saved' ? savedBlogsRes : publicBlogsRes;
    const isLoading = feedMode === 'saved' ? isSavedLoading : isPublicLoading;
    const isFetching = feedMode === 'saved' ? isSavedFetching : isPublicFetching;
    const isError = feedMode === 'saved' ? isSavedError : isPublicError;

    const stories = useMemo(
        () => (activeResponse?.data || []).map(mapBlogCardToPost),
        [activeResponse],
    );

    const pagination = activeResponse?.pagination;
    const totalPages = Math.max(1, pagination?.totalPages ?? 1);
    const categories = categoriesRes?.data || [];

    return (
        <LandingPageContainer headerTheme="light" navLinks={HT_NAV_LINKS}>
            <SEO
                title="Kadamora Hospitality Blog - Insights, Tourism & Travel Guides"
                description="Your inside look at hospitality, travel guides, Nigerian cultural festivals, and community stories on Kadamora."
            />

            {/* Top Pattern Background Header */}
            <div className="relative border-b border-[#E9E9E9] bg-[#F8FDFC] pt-12 pb-32 overflow-hidden">
                <div className="absolute inset-0 z-0 flex justify-between px-10 opacity-30 pointer-events-none">
                    {Array.from({ length: 6 }, (_, i) => (
                        <div key={i} className="w-px h-full bg-[#D1EBD9]" />
                    ))}
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid md:grid-cols-2 gap-8 items-center pb-8">
                    <div>
                        <h1 className="text-4xl sm:text-[54px] font-bold text-[#002E62] leading-tight">
                            Kadamora Blog
                        </h1>
                    </div>
                    <div>
                        <p className="text-[#475467] text-[15px] leading-relaxed max-w-md md:ml-auto pt-2">
                            Discover first-hand travel guides, festival highlights, hidden
                            destinations and stories from verified hosts across Nigeria.
                        </p>
                    </div>
                </div>
            </div>

            {/* Featured Top Story Card */}
            {activeFeatured && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-20 mb-16">
                    <div className="flex flex-col md:flex-row bg-[#2A344A] rounded-2xl overflow-hidden shadow-lg min-h-[380px]">
                        <div className="w-full md:w-1/2 p-8 sm:p-10 flex flex-col justify-between text-white">
                            <div>
                                <div className="inline-flex items-center gap-1.5 bg-white text-[#16C784] px-3 py-1 rounded-full text-xs font-semibold mb-6">
                                    <CheckCircle2
                                        size={14}
                                        className="fill-[#16C784] text-white"
                                    />
                                    <span className="text-[#002E62]">Top Stories</span>
                                </div>

                                <Link
                                    to={`/hospitality-tours/blogs/${activeFeatured.slug || activeFeatured.id}`}
                                    className="block group"
                                >
                                    <h2 className="text-2xl sm:text-[32px] font-bold leading-tight mb-4 group-hover:text-[#4AE095] transition-colors">
                                        {activeFeatured.title}
                                    </h2>
                                </Link>
                                <p className="text-gray-300 text-sm leading-relaxed max-w-md mb-5 line-clamp-3">
                                    {activeFeatured.summary}
                                </p>
                                <div className="text-xs text-gray-400">
                                    {formatBlogDate(
                                        activeFeatured.publishedAt || activeFeatured.createdAt,
                                    )}
                                </div>
                            </div>

                            {featuredStories.length > 1 && (
                                <div className="flex items-center justify-between mt-6">
                                    <div className="flex items-center gap-1.5">
                                        {featuredStories.map((st, idx) => (
                                            <button
                                                key={st.id}
                                                type="button"
                                                aria-label={`Show featured story ${idx + 1}`}
                                                onClick={() => setFeaturedIdx(idx)}
                                                className={`h-2 rounded-full transition-all cursor-pointer ${
                                                    idx === featuredIdx % featuredStories.length
                                                        ? 'w-5 bg-white'
                                                        : 'w-2 bg-gray-500'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            aria-label="Previous featured story"
                                            onClick={() =>
                                                setFeaturedIdx(
                                                    (i) =>
                                                        (i - 1 + featuredStories.length) %
                                                        featuredStories.length,
                                                )
                                            }
                                            className="w-8 h-8 rounded-full bg-white text-[#002E62] flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                                        >
                                            <ChevronLeft size={18} />
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Next featured story"
                                            onClick={() =>
                                                setFeaturedIdx(
                                                    (i) => (i + 1) % featuredStories.length,
                                                )
                                            }
                                            className="w-8 h-8 rounded-full bg-white text-[#002E62] flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                                        >
                                            <ChevronRight size={18} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <Link
                            to={`/hospitality-tours/blogs/${activeFeatured.slug || activeFeatured.id}`}
                            className="w-full md:w-1/2 h-64 md:h-auto block overflow-hidden"
                        >
                            <img
                                src={activeFeatured.coverImage}
                                alt={activeFeatured.title}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            />
                        </Link>
                    </div>
                </div>
            )}

            {/* All Stories Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 pt-4">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-6">
                    <div className="max-w-xl">
                        <h2 className="text-3xl sm:text-[36px] font-bold text-[#002E62] mb-2">
                            {feedMode === 'saved'
                                ? 'Saved Stories'
                                : feedMode === 'following'
                                  ? 'Following'
                                  : 'All Stories'}
                        </h2>
                        <p className="text-[#71717A] text-[14px] leading-relaxed">
                            Your inside look at festivals, resorts, parks, and cultural experiences
                            shared by verified Kadamora hosts and editors.
                        </p>
                    </div>

                    {feedMode !== 'saved' && (
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
                            <div className="w-full sm:w-[280px]">
                                <div className="relative flex items-center bg-[#F4F4F5] rounded-full p-1 border border-transparent focus-within:border-slate-300 transition-colors h-11">
                                    <FiSearch className="ml-3.5 h-4 w-4 text-slate-400 shrink-0" />
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder="Search stories..."
                                        aria-label="Search blog stories"
                                        className="bg-transparent border-none outline-none flex-1 px-3 text-[14px] text-gray-700 placeholder-gray-400"
                                    />
                                    {searchTerm && (
                                        <button
                                            type="button"
                                            onClick={() => setSearchTerm('')}
                                            aria-label="Clear search"
                                            className="mr-3 text-slate-400 hover:text-[#002E62] cursor-pointer"
                                        >
                                            <FiX className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <select
                                aria-label="Sort stories"
                                value={sortBy}
                                onChange={(e) => {
                                    setSortBy(e.target.value as PublicBlogsSort);
                                    setPage(1);
                                }}
                                className="h-11 rounded-full border border-slate-200 bg-white px-4 text-xs sm:text-sm font-medium text-[#091E42] outline-none focus:border-[#002E62] cursor-pointer"
                            >
                                <option value="newest">Newest</option>
                                <option value="most_viewed">Most viewed</option>
                                <option value="most_liked">Most liked</option>
                                <option value="oldest">Oldest</option>
                            </select>
                        </div>
                    )}
                </div>

                {/* Scrollable Category & Feed Filter Bar */}
                <div className="flex flex-nowrap items-center gap-2 overflow-x-auto hide-scrollbar pb-3 mb-8">
                    <button
                        type="button"
                        onClick={() => {
                            setFeedMode('all');
                            setSelectedCategory('');
                            setPage(1);
                        }}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            feedMode === 'all' && !selectedCategory
                                ? 'bg-[#002E62] text-white'
                                : 'bg-white text-[#475569] border border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                        All Stories
                    </button>

                    {categories.map((cat) => {
                        const isActive = feedMode === 'all' && selectedCategory === cat.slug;
                        return (
                            <button
                                key={cat.slug}
                                type="button"
                                onClick={() => {
                                    setFeedMode('all');
                                    setSelectedCategory(cat.slug);
                                    setPage(1);
                                }}
                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                                    isActive
                                        ? 'bg-[#002E62] text-white'
                                        : 'bg-white text-[#475569] border border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                <span>{cat.fullName}</span>
                                <span
                                    className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                                        isActive
                                            ? 'bg-white/20 text-white'
                                            : 'bg-slate-100 text-slate-600'
                                    }`}
                                >
                                    {cat.blogsCount}
                                </span>
                            </button>
                        );
                    })}

                    {isAuthenticated && (
                        <>
                            <button
                                type="button"
                                onClick={() => {
                                    setFeedMode('following');
                                    setSelectedCategory('');
                                    setPage(1);
                                }}
                                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                                    feedMode === 'following'
                                        ? 'bg-[#00A63E] text-white'
                                        : 'bg-white text-[#475569] border border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                Following
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setFeedMode('saved');
                                    setSelectedCategory('');
                                    setPage(1);
                                }}
                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                                    feedMode === 'saved'
                                        ? 'bg-[#00A63E] text-white'
                                        : 'bg-white text-[#475569] border border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                <FiBookmark className="h-3.5 w-3.5" />
                                <span>Saved</span>
                            </button>
                        </>
                    )}
                </div>

                {/* Grid / Loading / Error / Empty */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }, (_, idx) => (
                            <div
                                key={idx}
                                className="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse"
                            >
                                <div className="h-52 bg-slate-200" />
                                <div className="p-5 space-y-3">
                                    <div className="h-4 w-28 bg-slate-200 rounded" />
                                    <div className="h-5 w-4/5 bg-slate-200 rounded" />
                                    <div className="h-4 w-full bg-slate-100 rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : isError ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3">
                        <p className="text-base font-bold text-[#002E62]">
                            Unable to load stories
                        </p>
                        <p className="text-xs sm:text-sm text-[#64748B]">
                            Something went wrong while fetching stories. Please try again.
                        </p>
                        <button
                            type="button"
                            onClick={() => (feedMode === 'saved' ? refetchSaved() : refetchPublic())}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#002E62] text-white text-xs font-semibold hover:bg-[#072440] cursor-pointer"
                        >
                            <FiRefreshCw className="h-3.5 w-3.5" />
                            <span>Retry</span>
                        </button>
                    </div>
                ) : stories.length > 0 ? (
                    <>
                        <div
                            className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity ${isFetching ? 'opacity-70' : ''}`}
                        >
                            {stories.map((story) => (
                                <BlogStoryCard
                                    key={story.id}
                                    story={story}
                                    detailPath={`/hospitality-tours/blogs/${story.slug || story.id}`}
                                />
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-2 pt-12">
                                <button
                                    type="button"
                                    disabled={page <= 1}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#002E62] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    Previous
                                </button>
                                <span className="text-xs font-medium text-[#64748B] px-2">
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    type="button"
                                    disabled={page >= totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#002E62] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-2">
                        <p className="text-base font-bold text-[#002E62]">No stories found</p>
                        <p className="text-xs sm:text-sm text-[#64748B]">
                            {feedMode === 'saved'
                                ? 'Stories you bookmark will appear here.'
                                : feedMode === 'following'
                                  ? 'Follow authors to see their latest stories here.'
                                  : 'Try searching with a different keyword or switching category.'}
                        </p>
                    </div>
                )}
            </div>
        </LandingPageContainer>
    );
}
