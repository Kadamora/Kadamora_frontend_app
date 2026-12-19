import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { FiSearch, FiX } from 'react-icons/fi';
import SEO from '@shared/components/SEO/SEO';
import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import { HT_NAV_LINKS } from '../data/hospitalityLandingData';
import { useHTBlogs } from '../hooks/useHTBlogs';
import { formatBlogDate } from '../data/htBlogsData';
import BlogStoryCard from '../components/blogs/BlogStoryCard';

export default function HTBlogsPage() {
    const { publishedPublicBlogs } = useHTBlogs();
    const [searchTerm, setSearchTerm] = useState('');
    const [featuredIdx, setFeaturedIdx] = useState(0);

    const featuredStories = useMemo(
        () => publishedPublicBlogs.slice(0, Math.min(5, publishedPublicBlogs.length)),
        [publishedPublicBlogs],
    );

    const activeFeatured =
        featuredStories[featuredIdx % Math.max(1, featuredStories.length)] ?? null;

    const filteredStories = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        if (!q) return publishedPublicBlogs;
        return publishedPublicBlogs.filter(
            (story) =>
                story.title.toLowerCase().includes(q) ||
                story.summary.toLowerCase().includes(q) ||
                story.category.toLowerCase().includes(q) ||
                story.tags.some((t) => t.toLowerCase().includes(q)),
        );
    }, [publishedPublicBlogs, searchTerm]);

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
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
                    <div className="max-w-xl">
                        <h2 className="text-3xl sm:text-[36px] font-bold text-[#002E62] mb-2">
                            All Stories
                        </h2>
                        <p className="text-[#71717A] text-[14px] leading-relaxed">
                            Your inside look at festivals, resorts, parks, and cultural experiences
                            shared by verified Kadamora hosts and editors.
                        </p>
                    </div>

                    <div className="w-full md:w-[340px]">
                        <div className="relative flex items-center bg-[#F4F4F5] rounded-full p-1 border border-transparent focus-within:border-slate-300 transition-colors h-12">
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
                </div>

                {filteredStories.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredStories.map((story) => (
                            <BlogStoryCard
                                key={story.id}
                                story={story}
                                detailPath={`/hospitality-tours/blogs/${story.slug || story.id}`}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-2">
                        <p className="text-base font-bold text-[#002E62]">No stories found</p>
                        <p className="text-xs sm:text-sm text-[#64748B]">
                            Try searching with a different keyword or clear your search.
                        </p>
                    </div>
                )}
            </div>
        </LandingPageContainer>
    );
}
