import { useEffect, useRef, useState } from 'react';
import {
    FiAlertTriangle,
    FiCalendar,
    FiCopy,
    FiEdit2,
    FiEye,
    FiHeart,
    FiMessageSquare,
    FiMoreHorizontal,
    FiShare2,
    FiTrash2,
} from 'react-icons/fi';
import type { HTBlogPost } from '../../types/blogs.types';
import { formatBlogDate } from '../../data/htBlogsData';
import { formatRelativeTime, formatWatDateTime } from '../../utils/blogMappers';
import BlogStatusBadge from './BlogStatusBadge';

export interface BlogStoryRowProps {
    story: HTBlogPost;
    onView: (story: HTBlogPost) => void;
    onEdit: (story: HTBlogPost) => void;
    onSchedule: (story: HTBlogPost) => void;
    onDelete: (story: HTBlogPost) => void;
    onCopyLink: (story: HTBlogPost) => void;
    onShare: (story: HTBlogPost) => void;
}

function getStatusSubtitle(story: HTBlogPost): string {
    if (story.status === 'published' && story.publishedAt) {
        return `Published ${formatBlogDate(story.publishedAt)}`;
    }
    if (story.status === 'scheduled' && story.scheduledAt) {
        return `Goes live ${formatWatDateTime(story.scheduledAt)}`;
    }
    return `Last edited ${formatRelativeTime(story.updatedAt)}`;
}

export default function BlogStoryRow({
    story,
    onView,
    onEdit,
    onSchedule,
    onDelete,
    onCopyLink,
    onShare,
}: BlogStoryRowProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!menuOpen) return undefined;
        const handleOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, [menuOpen]);

    const isPublished = story.status === 'published';
    const commentsTotal = story.commentsCount ?? story.comments.length;

    return (
        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-4 sm:p-5 shadow-2xs hover:border-slate-300 transition-colors flex flex-col lg:flex-row lg:items-center gap-4 sm:gap-5">
            {/* Thumbnail */}
            <button
                type="button"
                onClick={() => onView(story)}
                className="w-full sm:w-44 h-40 sm:h-28 rounded-xl overflow-hidden bg-slate-100 shrink-0 cursor-pointer group"
                aria-label={`View ${story.title}`}
            >
                <img
                    src={story.coverImage}
                    alt={story.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
            </button>

            {/* Middle Content */}
            <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                    <BlogStatusBadge status={story.status} />
                    {story.visibility === 'private' && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[#475569] text-[11px] font-semibold">
                            Private
                        </span>
                    )}
                    {story.takenDown && (
                        <span
                            title={story.takenDown.reason || 'Hidden by administrator'}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#B91C1C] text-[11px] font-semibold"
                        >
                            <FiAlertTriangle className="h-3 w-3" />
                            <span>Taken down</span>
                        </span>
                    )}
                    <span className="text-[#64748B] font-medium">{getStatusSubtitle(story)}</span>
                </div>

                <h3
                    onClick={() => onView(story)}
                    className="text-base sm:text-lg font-bold text-[#002E62] hover:text-[#00A63E] transition-colors cursor-pointer line-clamp-1"
                >
                    {story.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#64748B] line-clamp-1">
                    {story.summary || 'No summary added yet.'}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1.5">
                        <FiEye className="h-3.5 w-3.5 text-slate-400" />
                        <span>{isPublished ? story.views.toLocaleString('en-US') : '—'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <FiMessageSquare className="h-3.5 w-3.5 text-slate-400" />
                        <span>{isPublished ? commentsTotal.toLocaleString('en-US') : '—'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <FiHeart className="h-3.5 w-3.5 text-slate-400" />
                        <span>{isPublished ? story.likes.toLocaleString('en-US') : '—'}</span>
                    </span>
                    {story.category && (
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[#475569] text-[11px] font-medium">
                            {story.category}
                        </span>
                    )}
                </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0 self-start lg:self-center">
                <button
                    type="button"
                    onClick={() => onEdit(story)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#002E62] transition-colors cursor-pointer"
                >
                    <FiEdit2 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                </button>

                <button
                    type="button"
                    onClick={() => onSchedule(story)}
                    aria-label="Schedule story"
                    title="Schedule story"
                    className="h-9 w-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#475569] hover:text-[#002E62] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                    <FiCalendar className="h-4 w-4" />
                </button>

                <button
                    type="button"
                    onClick={() => onDelete(story)}
                    aria-label="Delete story"
                    title="Delete story"
                    className="h-9 w-9 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#E11D48] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                    <FiTrash2 className="h-4 w-4" />
                </button>

                {/* Context Menu (...) */}
                <div ref={menuRef} className="relative">
                    <button
                        type="button"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-label="More options"
                        aria-expanded={menuOpen}
                        className="h-9 w-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#475569] hover:text-[#002E62] inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <FiMoreHorizontal className="h-4 w-4" />
                    </button>

                    {menuOpen && (
                        <div className="absolute right-0 mt-2 w-44 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-30 animate-fade-in">
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuOpen(false);
                                    onView(story);
                                }}
                                className="w-full !justify-start gap-2.5 px-3.5 py-2 text-xs font-medium text-[#091E42] hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                                <FiEye className="h-3.5 w-3.5 text-slate-500" />
                                <span>View story</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuOpen(false);
                                    onEdit(story);
                                }}
                                className="w-full !justify-start gap-2.5 px-3.5 py-2 text-xs font-medium text-[#091E42] hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                                <FiEdit2 className="h-3.5 w-3.5 text-slate-500" />
                                <span>Edit story</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuOpen(false);
                                    onSchedule(story);
                                }}
                                className="w-full !justify-start gap-2.5 px-3.5 py-2 text-xs font-medium text-[#091E42] hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                                <FiCalendar className="h-3.5 w-3.5 text-slate-500" />
                                <span>Schedule</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuOpen(false);
                                    onCopyLink(story);
                                }}
                                className="w-full !justify-start gap-2.5 px-3.5 py-2 text-xs font-medium text-[#091E42] hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                                <FiCopy className="h-3.5 w-3.5 text-slate-500" />
                                <span>Copy link</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuOpen(false);
                                    onShare(story);
                                }}
                                className="w-full !justify-start gap-2.5 px-3.5 py-2 text-xs font-medium text-[#091E42] hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                                <FiShare2 className="h-3.5 w-3.5 text-slate-500" />
                                <span>Share</span>
                            </button>
                            <div className="my-1 border-t border-slate-100" />
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuOpen(false);
                                    onDelete(story);
                                }}
                                className="w-full !justify-start gap-2.5 px-3.5 py-2 text-xs font-semibold text-[#E11D48] hover:bg-[#FFF1F2] transition-colors cursor-pointer"
                            >
                                <FiTrash2 className="h-3.5 w-3.5" />
                                <span>Delete</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
