import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
    FiCalendar,
    FiCheckCircle,
    FiChevronLeft,
    FiChevronRight,
    FiEdit3,
    FiExternalLink,
    FiEye,
    FiFileText,
    FiPlus,
    FiSearch,
    FiX,
} from 'react-icons/fi';
import { useBreadcrumbs } from '@shared/context/BreadcrumbContext';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import { useHTBlogs } from '../../hooks/useHTBlogs';
import type { HTBlogPost, HTBlogStatus } from '../../types/blogs.types';
import { formatCompactCount, formatScheduledDateTime } from '../../data/htBlogsData';
import BlogStatCard from '../../components/blogs/BlogStatCard';
import BlogStoryRow from '../../components/blogs/BlogStoryRow';
import BlogScheduleModal from '../../components/blogs/BlogScheduleModal';
import BlogDeleteModal from '../../components/blogs/BlogDeleteModal';

type FilterTab = 'all' | HTBlogStatus;
type SortOption = 'newest' | 'oldest' | 'views' | 'title';

const ITEMS_PER_PAGE = 5;

export default function HTBlogListPage() {
    const navigate = useNavigate();
    const { blogs, scheduleBlog, deleteBlog, restoreExamples } = useHTBlogs();

    const [activeTab, setActiveTab] = useState<FilterTab>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('newest');
    const [page, setPage] = useState(1);

    const [scheduleTarget, setScheduleTarget] = useState<HTBlogPost | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<HTBlogPost | null>(null);

    useBreadcrumbs(
        useMemo(
            () => [
                { label: 'Blog', path: '/hospitality-tours/dashboard/blog' },
                { label: 'All stories' },
            ],
            [],
        ),
    );

    const stats = useMemo(() => {
        const published = blogs.filter((b) => b.status === 'published');
        const scheduled = blogs.filter((b) => b.status === 'scheduled');
        const drafts = blogs.filter((b) => b.status === 'draft');
        const totalViews = blogs.reduce((acc, b) => acc + (b.views || 0), 0);

        const nextScheduled = scheduled
            .filter((b) => b.scheduledAt)
            .sort(
                (a, b) =>
                    new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime(),
            )[0];

        return {
            total: blogs.length,
            publishedCount: published.length,
            scheduledCount: scheduled.length,
            draftsCount: drafts.length,
            totalViews,
            publishedReads: published.reduce((acc, b) => acc + (b.views || 0), 0),
            nextScheduledText: nextScheduled?.scheduledAt
                ? `Next: ${formatScheduledDateTime(nextScheduled.scheduledAt)}`
                : 'No upcoming posts',
        };
    }, [blogs]);

    const filteredBlogs = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const list = blogs.filter((story) => {
            if (activeTab !== 'all' && story.status !== activeTab) return false;
            if (!q) return true;
            return (
                story.title.toLowerCase().includes(q) ||
                story.summary.toLowerCase().includes(q) ||
                story.category.toLowerCase().includes(q) ||
                story.tags.some((t) => t.toLowerCase().includes(q))
            );
        });

        return [...list].sort((a, b) => {
            if (sortBy === 'oldest') {
                return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            }
            if (sortBy === 'views') {
                return (b.views || 0) - (a.views || 0);
            }
            if (sortBy === 'title') {
                return a.title.localeCompare(b.title);
            }
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        });
    }, [blogs, activeTab, searchQuery, sortBy]);

    const totalPages = Math.max(1, Math.ceil(filteredBlogs.length / ITEMS_PER_PAGE));
    const safePage = Math.min(page, totalPages);
    const paginatedBlogs = filteredBlogs.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE,
    );

    const tabs: Array<{ key: FilterTab; label: string; count: number }> = [
        { key: 'all', label: 'All', count: stats.total },
        { key: 'published', label: 'Published', count: stats.publishedCount },
        { key: 'scheduled', label: 'Scheduled', count: stats.scheduledCount },
        { key: 'draft', label: 'Drafts', count: stats.draftsCount },
    ];

    const getPublicUrl = (story: HTBlogPost) =>
        `${window.location.origin}/hospitality-tours/blogs/${story.slug || story.id}`;

    const handleCopyLink = async (story: HTBlogPost) => {
        try {
            await navigator.clipboard.writeText(getPublicUrl(story));
            showSuccessToast('Link copied', 'Story URL copied to your clipboard.');
        } catch {
            showErrorToast('Copy failed', 'Could not copy link right now.');
        }
    };

    const handleShare = async (story: HTBlogPost) => {
        const url = getPublicUrl(story);
        try {
            if (navigator.share) {
                await navigator.share({ title: story.title, text: story.summary, url });
                return;
            }
            await navigator.clipboard.writeText(url);
            showSuccessToast('Link copied', 'Story link copied for sharing.');
        } catch {
            // Cancelled
        }
    };

    const handleScheduleConfirm = (scheduledAtIso: string, emailWhenLive: boolean) => {
        if (!scheduleTarget) return;
        scheduleBlog(scheduleTarget.id, scheduledAtIso, emailWhenLive);
        showSuccessToast(
            'Story scheduled',
            `${scheduleTarget.title} goes live ${formatScheduledDateTime(scheduledAtIso)}.`,
        );
        setScheduleTarget(null);
    };

    const handleDeleteConfirm = () => {
        if (!deleteTarget) return;
        const deletedTitle = deleteTarget.title;
        deleteBlog(deleteTarget.id);
        showSuccessToast('Story deleted', `"${deletedTitle}" has been removed.`);
        setDeleteTarget(null);
    };

    const hasStories = blogs.length > 0;

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fade-in">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#002E62] tracking-tight">
                        Your stories
                    </h2>
                    <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                        Share guides, news and behind-the-scenes updates. Published stories appear
                        on the Kadamora Blog and on your listing pages.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <Link
                        to="/hospitality-tours/blogs"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#002E62] transition-colors shadow-2xs"
                    >
                        <FiExternalLink className="h-4 w-4" />
                        <span>View public blog</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => navigate('/hospitality-tours/dashboard/blog/create')}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs cursor-pointer"
                    >
                        <FiPlus className="h-4 w-4" />
                        <span>Create blog</span>
                    </button>
                </div>
            </div>

            {!hasStories ? (
                /* Empty State (Image 10) */
                <div className="bg-white border border-[#E4E4E7] rounded-2xl px-6 py-16 sm:py-24 text-center shadow-2xs">
                    <div className="max-w-md mx-auto space-y-5">
                        <div className="mx-auto h-16 w-16 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
                            <FiEdit3 className="h-7 w-7" />
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-xl sm:text-2xl font-bold text-[#002E62]">
                                No stories yet
                            </h3>
                            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                                Tell travellers what makes your business special — share event
                                announcements, behind-the-scenes moments and guides. Stories link
                                straight to your listings.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => navigate('/hospitality-tours/dashboard/blog/create')}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                            >
                                <FiPlus className="h-4 w-4" />
                                <span>Write your first story</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    restoreExamples();
                                    showSuccessToast(
                                        'Examples loaded',
                                        'Sample hospitality stories have been restored.',
                                    );
                                }}
                                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#002E62] transition-colors cursor-pointer"
                            >
                                See example stories
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    {/* 5 Metric Stat Cards (Image 5) */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                        <BlogStatCard
                            label="Total stories"
                            value={stats.total}
                            subtext="+2 this month"
                            icon={<FiFileText className="h-4 w-4" />}
                            iconBgClass="bg-[#ECFDF5] text-[#16A34A]"
                        />
                        <BlogStatCard
                            label="Published"
                            value={stats.publishedCount}
                            subtext={`${stats.publishedReads.toLocaleString('en-US')} total reads`}
                            icon={<FiCheckCircle className="h-4 w-4" />}
                            iconBgClass="bg-[#DCFCE7] text-[#15803D]"
                        />
                        <BlogStatCard
                            label="Scheduled"
                            value={stats.scheduledCount}
                            subtext={stats.nextScheduledText}
                            icon={<FiCalendar className="h-4 w-4" />}
                            iconBgClass="bg-[#EFF6FF] text-[#2563EB]"
                        />
                        <BlogStatCard
                            label="Drafts"
                            value={stats.draftsCount}
                            subtext="Ready to edit"
                            icon={<FiEdit3 className="h-4 w-4" />}
                            iconBgClass="bg-[#FEF3C7] text-[#D97706]"
                        />
                        <BlogStatCard
                            label="Total views"
                            value={formatCompactCount(stats.totalViews)}
                            subtext="↑ 18% vs last month"
                            icon={<FiEye className="h-4 w-4" />}
                            iconBgClass="bg-[#EEF2FF] text-[#4F46E5]"
                            subtextClassName="text-[#16A34A]"
                        />
                    </div>

                    {/* Filter Tabs + Search + Sort Toolbar */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
                        {/* Filter Pills (scrollable horizontally on mobile) */}
                        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
                            {tabs.map((tab) => {
                                const isActive = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => {
                                            setActiveTab(tab.key);
                                            setPage(1);
                                        }}
                                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                                            isActive
                                                ? 'bg-[#002E62] text-white shadow-xs'
                                                : 'bg-white text-[#475569] border border-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        <span>{tab.label}</span>
                                        <span
                                            className={`text-[11px] px-1.5 py-0.5 rounded-full font-bold ${
                                                isActive
                                                    ? 'bg-white/20 text-white'
                                                    : 'bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            {tab.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Search & Sort */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                            <div className="relative w-full sm:w-64">
                                <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="Search your stories..."
                                    aria-label="Search your stories"
                                    className="w-full h-10 rounded-full border border-slate-200 bg-white pl-10 pr-8 text-xs sm:text-sm text-[#091E42] placeholder:text-slate-400 outline-none focus:border-[#002E62]"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        aria-label="Clear search"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#002E62] cursor-pointer"
                                    >
                                        <FiX className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>

                            <select
                                aria-label="Sort stories"
                                value={sortBy}
                                onChange={(e) => {
                                    setSortBy(e.target.value as SortOption);
                                    setPage(1);
                                }}
                                className="h-10 rounded-full border border-slate-200 bg-white px-4 text-xs sm:text-sm font-medium text-[#091E42] outline-none focus:border-[#002E62] cursor-pointer"
                            >
                                <option value="newest">Newest first</option>
                                <option value="oldest">Oldest first</option>
                                <option value="views">Most viewed</option>
                                <option value="title">Title A–Z</option>
                            </select>
                        </div>
                    </div>

                    {/* Story Rows */}
                    {paginatedBlogs.length > 0 ? (
                        <div className="space-y-3.5">
                            {paginatedBlogs.map((story) => (
                                <BlogStoryRow
                                    key={story.id}
                                    story={story}
                                    onView={(s) =>
                                        navigate(`/hospitality-tours/blogs/${s.slug || s.id}`)
                                    }
                                    onEdit={(s) =>
                                        navigate(`/hospitality-tours/dashboard/blog/${s.id}/edit`)
                                    }
                                    onSchedule={(s) => setScheduleTarget(s)}
                                    onDelete={(s) => setDeleteTarget(s)}
                                    onCopyLink={handleCopyLink}
                                    onShare={handleShare}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-12 text-center space-y-3">
                            <p className="text-base font-bold text-[#002E62]">
                                No stories match this filter
                            </p>
                            <p className="text-xs sm:text-sm text-[#64748B]">
                                Try clearing your search term or switching to another status tab.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTab('all');
                                    setSearchQuery('');
                                    setPage(1);
                                }}
                                className="mt-2 px-4 py-2 rounded-lg bg-[#002E62] text-white text-xs font-semibold hover:bg-[#072440] transition-colors cursor-pointer"
                            >
                                Reset filters
                            </button>
                        </div>
                    )}

                    {/* Pagination Footer */}
                    {filteredBlogs.length > 0 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 text-xs text-[#64748B]">
                            <p>
                                Showing {paginatedBlogs.length} of {filteredBlogs.length} stories
                            </p>

                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={safePage <= 1}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    aria-label="Previous page"
                                    className="h-8 w-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#002E62] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center cursor-pointer"
                                >
                                    <FiChevronLeft className="h-4 w-4" />
                                </button>
                                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                                    (num) => (
                                        <button
                                            key={num}
                                            type="button"
                                            onClick={() => setPage(num)}
                                            className={`h-8 w-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                                num === safePage
                                                    ? 'bg-[#002E62] text-white'
                                                    : 'border border-slate-200 bg-white text-[#475569] hover:bg-slate-50'
                                            }`}
                                        >
                                            {num}
                                        </button>
                                    ),
                                )}
                                <button
                                    type="button"
                                    disabled={safePage >= totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    aria-label="Next page"
                                    className="h-8 w-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#002E62] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center cursor-pointer"
                                >
                                    <FiChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Schedule Modal (Image 6) */}
            <BlogScheduleModal
                key={scheduleTarget?.id || 'schedule-closed'}
                isOpen={Boolean(scheduleTarget)}
                story={scheduleTarget}
                onClose={() => setScheduleTarget(null)}
                onConfirm={handleScheduleConfirm}
            />

            {/* Delete Modal (Image 7) */}
            <BlogDeleteModal
                isOpen={Boolean(deleteTarget)}
                storyTitle={deleteTarget?.title || ''}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDeleteConfirm}
            />
        </div>
    );
}
