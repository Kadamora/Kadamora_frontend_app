import { useEffect, useMemo, useState } from 'react';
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
    FiRefreshCw,
    FiSearch,
    FiX,
} from 'react-icons/fi';
import { useBreadcrumbs } from '@shared/context/BreadcrumbContext';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import {
    useDeleteHospitalityBlogMutation,
    useGetMyHospitalityBlogsQuery,
    useGetMyHospitalityBlogStatsQuery,
    useUpdateHospitalityBlogMutation,
} from '../../api/blogs.api';
import type { HTBlogPost, HTBlogStatus, MyBlogsSort } from '../../types/blogs.types';
import { formatCompactCount } from '../../data/htBlogsData';
import {
    extractApiErrorMessage,
    formatRelativeTime,
    formatWatDateTime,
    mapMyBlogCardToPost,
} from '../../utils/blogMappers';
import BlogStatCard from '../../components/blogs/BlogStatCard';
import BlogStoryRow from '../../components/blogs/BlogStoryRow';
import BlogScheduleModal from '../../components/blogs/BlogScheduleModal';
import BlogDeleteModal from '../../components/blogs/BlogDeleteModal';

type FilterTab = 'all' | HTBlogStatus;

const ITEMS_PER_PAGE = 10;

export default function HTBlogListPage() {
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState<FilterTab>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [sortBy, setSortBy] = useState<MyBlogsSort>('newest');
    const [page, setPage] = useState(1);

    const [scheduleTarget, setScheduleTarget] = useState<HTBlogPost | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<HTBlogPost | null>(null);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(searchQuery.trim());
            setPage(1);
        }, 350);
        return () => window.clearTimeout(timer);
    }, [searchQuery]);

    useBreadcrumbs(
        useMemo(
            () => [
                { label: 'Blog', path: '/hospitality-tours/dashboard/blog' },
                { label: 'All stories' },
            ],
            [],
        ),
    );

    const {
        data: statsRes,
        isLoading: isStatsLoading,
    } = useGetMyHospitalityBlogStatsQuery();

    const {
        data: blogsRes,
        isLoading: isBlogsLoading,
        isFetching: isBlogsFetching,
        isError: isBlogsError,
        refetch: refetchBlogs,
    } = useGetMyHospitalityBlogsQuery({
        page,
        limit: ITEMS_PER_PAGE,
        status: activeTab === 'all' ? undefined : activeTab,
        search: debouncedSearch.length >= 2 ? debouncedSearch : undefined,
        sort: sortBy,
    });

    const [updateBlog, { isLoading: isScheduling }] = useUpdateHospitalityBlogMutation();
    const [deleteBlog] = useDeleteHospitalityBlogMutation();

    const stories = useMemo<HTBlogPost[]>(
        () => (blogsRes?.data || []).map(mapMyBlogCardToPost),
        [blogsRes],
    );

    const pagination = blogsRes?.pagination;
    const totalPages = Math.max(1, pagination?.totalPages ?? 1);
    const totalMatching = pagination?.total ?? stories.length;
    const safePage = Math.min(page, totalPages);

    const statsData = statsRes?.data;
    const stats = useMemo(() => {
        const total = statsData?.total ?? 0;
        const published = statsData?.published ?? 0;
        const scheduled = statsData?.scheduled ?? 0;
        const drafts = statsData?.drafts ?? 0;
        const totalViews = statsData?.totalViews ?? 0;
        const publishedViews = statsData?.publishedViews ?? 0;

        const changePct = statsData?.viewsChangePercent;
        const viewsChangeSubtext =
            typeof changePct === 'number'
                ? `${changePct >= 0 ? '↑' : '↓'} ${Math.abs(changePct)}% vs last month`
                : `${(statsData?.viewsThisMonth ?? 0).toLocaleString('en-US')} this month`;

        const viewsChangeClass =
            typeof changePct === 'number' && changePct < 0
                ? 'text-[#E11D48]'
                : 'text-[#16A34A]';

        return {
            total,
            createdThisMonthText: `+${statsData?.createdThisMonth ?? 0} this month`,
            publishedCount: published,
            publishedReadsText: `${publishedViews.toLocaleString('en-US')} total reads`,
            scheduledCount: scheduled,
            nextScheduledText: statsData?.nextPublishAt
                ? `Next: ${formatWatDateTime(statsData.nextPublishAt)}`
                : 'No upcoming posts',
            draftsCount: drafts,
            draftsSubtext: statsData?.lastDraftEditedAt
                ? `Last edited ${formatRelativeTime(statsData.lastDraftEditedAt)}`
                : 'Ready to edit',
            totalViews,
            viewsChangeSubtext,
            viewsChangeClass,
        };
    }, [statsData]);

    const tabs: Array<{ key: FilterTab; label: string; count: number }> = [
        { key: 'all', label: 'All', count: stats.total },
        { key: 'published', label: 'Published', count: stats.publishedCount },
        { key: 'scheduled', label: 'Scheduled', count: stats.scheduledCount },
        { key: 'draft', label: 'Drafts', count: stats.draftsCount },
    ];

    const getPublicUrl = (story: HTBlogPost) =>
        story.shareUrl ||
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

    const handleScheduleConfirm = async (scheduledAtWatIso: string, emailWhenLive: boolean) => {
        if (!scheduleTarget) return;
        try {
            await updateBlog({
                id: scheduleTarget.id,
                body: {
                    status: 'scheduled',
                    publishAt: scheduledAtWatIso,
                    emailWhenLive,
                },
            }).unwrap();
            showSuccessToast(
                'Story scheduled',
                `"${scheduleTarget.title}" goes live ${formatWatDateTime(scheduledAtWatIso)}.`,
            );
            setScheduleTarget(null);
        } catch (err) {
            showErrorToast(
                'Schedule failed',
                extractApiErrorMessage(
                    err,
                    'Ensure cover image, category, summary and story content are filled in before scheduling.',
                ),
            );
        }
    };

    const handleDeleteConfirm = async () => {
        if (!deleteTarget) return;
        const deletedTitle = deleteTarget.title;
        try {
            await deleteBlog(deleteTarget.id).unwrap();
            showSuccessToast('Story deleted', `"${deletedTitle}" has been removed.`);
            setDeleteTarget(null);
        } catch (err) {
            showErrorToast(
                'Delete failed',
                extractApiErrorMessage(err, 'Could not delete this story right now.'),
            );
        }
    };

    const hasActiveFilter = activeTab !== 'all' || debouncedSearch.length >= 2;
    const isInitialEmpty =
        !isBlogsLoading &&
        !isStatsLoading &&
        !isBlogsError &&
        !hasActiveFilter &&
        stats.total === 0 &&
        stories.length === 0;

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

            {isInitialEmpty ? (
                /* Empty State */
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
                            <Link
                                to="/hospitality-tours/blogs"
                                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#002E62] transition-colors"
                            >
                                Explore public blog
                            </Link>
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    {/* 5 Metric Stat Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                        <BlogStatCard
                            label="Total stories"
                            value={isStatsLoading ? '—' : stats.total}
                            subtext={isStatsLoading ? 'Loading...' : stats.createdThisMonthText}
                            icon={<FiFileText className="h-4 w-4" />}
                            iconBgClass="bg-[#ECFDF5] text-[#16A34A]"
                        />
                        <BlogStatCard
                            label="Published"
                            value={isStatsLoading ? '—' : stats.publishedCount}
                            subtext={isStatsLoading ? 'Loading...' : stats.publishedReadsText}
                            icon={<FiCheckCircle className="h-4 w-4" />}
                            iconBgClass="bg-[#DCFCE7] text-[#15803D]"
                        />
                        <BlogStatCard
                            label="Scheduled"
                            value={isStatsLoading ? '—' : stats.scheduledCount}
                            subtext={isStatsLoading ? 'Loading...' : stats.nextScheduledText}
                            icon={<FiCalendar className="h-4 w-4" />}
                            iconBgClass="bg-[#EFF6FF] text-[#2563EB]"
                        />
                        <BlogStatCard
                            label="Drafts"
                            value={isStatsLoading ? '—' : stats.draftsCount}
                            subtext={isStatsLoading ? 'Loading...' : stats.draftsSubtext}
                            icon={<FiEdit3 className="h-4 w-4" />}
                            iconBgClass="bg-[#FEF3C7] text-[#D97706]"
                        />
                        <BlogStatCard
                            label="Total views"
                            value={isStatsLoading ? '—' : formatCompactCount(stats.totalViews)}
                            subtext={isStatsLoading ? 'Loading...' : stats.viewsChangeSubtext}
                            icon={<FiEye className="h-4 w-4" />}
                            iconBgClass="bg-[#EEF2FF] text-[#4F46E5]"
                            subtextClassName={stats.viewsChangeClass}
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
                                    onChange={(e) => setSearchQuery(e.target.value)}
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
                                    setSortBy(e.target.value as MyBlogsSort);
                                    setPage(1);
                                }}
                                className="h-10 rounded-full border border-slate-200 bg-white px-4 text-xs sm:text-sm font-medium text-[#091E42] outline-none focus:border-[#002E62] cursor-pointer"
                            >
                                <option value="newest">Newest first</option>
                                <option value="oldest">Oldest first</option>
                                <option value="last_edited">Recently edited</option>
                                <option value="most_viewed">Most viewed</option>
                            </select>
                        </div>
                    </div>

                    {/* Story Rows / Loading / Error */}
                    {isBlogsLoading ? (
                        <div className="space-y-3.5">
                            {Array.from({ length: 3 }, (_, idx) => (
                                <div
                                    key={idx}
                                    className="bg-white border border-[#E4E4E7] rounded-2xl p-5 flex flex-col lg:flex-row gap-5 animate-pulse"
                                >
                                    <div className="w-full sm:w-44 h-28 rounded-xl bg-slate-200 shrink-0" />
                                    <div className="flex-1 space-y-2.5 py-1">
                                        <div className="h-4 w-32 bg-slate-200 rounded" />
                                        <div className="h-5 w-2/3 bg-slate-200 rounded" />
                                        <div className="h-4 w-full bg-slate-100 rounded" />
                                        <div className="h-3.5 w-48 bg-slate-100 rounded" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : isBlogsError ? (
                        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-12 text-center space-y-3">
                            <p className="text-base font-bold text-[#002E62]">
                                Could not load your stories
                            </p>
                            <p className="text-xs sm:text-sm text-[#64748B]">
                                Please check your connection and try again.
                            </p>
                            <button
                                type="button"
                                onClick={() => refetchBlogs()}
                                className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#002E62] text-white text-xs font-semibold hover:bg-[#072440] transition-colors cursor-pointer"
                            >
                                <FiRefreshCw className="h-3.5 w-3.5" />
                                <span>Retry</span>
                            </button>
                        </div>
                    ) : stories.length > 0 ? (
                        <div
                            className={`space-y-3.5 transition-opacity ${isBlogsFetching ? 'opacity-70' : ''}`}
                        >
                            {stories.map((story) => (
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
                                    setDebouncedSearch('');
                                    setPage(1);
                                }}
                                className="mt-2 px-4 py-2 rounded-lg bg-[#002E62] text-white text-xs font-semibold hover:bg-[#072440] transition-colors cursor-pointer"
                            >
                                Reset filters
                            </button>
                        </div>
                    )}

                    {/* Pagination Footer */}
                    {totalMatching > 0 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 text-xs text-[#64748B]">
                            <p>
                                Showing {stories.length} of {totalMatching} stories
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

            {/* Schedule Modal */}
            <BlogScheduleModal
                key={scheduleTarget?.id || 'schedule-closed'}
                isOpen={Boolean(scheduleTarget)}
                story={scheduleTarget}
                isSubmitting={isScheduling}
                onClose={() => setScheduleTarget(null)}
                onConfirm={handleScheduleConfirm}
            />

            {/* Delete Modal */}
            <BlogDeleteModal
                isOpen={Boolean(deleteTarget)}
                storyTitle={deleteTarget?.title || ''}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDeleteConfirm}
            />
        </div>
    );
}
