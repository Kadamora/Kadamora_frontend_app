import { FiMoreHorizontal, FiPlay, FiShare2 } from 'react-icons/fi';
import ContextMenu from '@shared/components/ContextMenu/ContextMenu';
import { showSuccessToast } from '@shared/components/Toast/Toast';
import type { HospitalityTimelinePostCard } from '../../types/timeline.types';
import {
    extractYouTubeVideoId,
    formatCompactCount,
    formatRelativeTime,
    getPostThumbnail,
    getTimelineAuthorName,
    isRecentPost,
} from '../../utils/timelineHelpers';

export interface HTTimelineRelatedCardProps {
    post: HospitalityTimelinePostCard;
    onClick?: () => void;
    className?: string;
}

export default function HTTimelineRelatedCard({
    post,
    onClick,
    className = '',
}: HTTimelineRelatedCardProps) {
    const thumbnail = getPostThumbnail(post);
    const authorName = getTimelineAuthorName(post.author);
    const postedAgo = formatRelativeTime(post.createdAt);
    const isNew = isRecentPost(post.createdAt, 48);
    const hasYouTube = Boolean(extractYouTubeVideoId(post.youtubeUrl));

    const handleCopyLink = () => {
        const shareUrl = `${window.location.origin}/hospitality-tours/dashboard/timeline/${post.id}`;
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(shareUrl).catch(() => {});
        }
        showSuccessToast('Link Copied', 'Post link has been copied to your clipboard.');
    };

    return (
        <div
            onClick={onClick}
            className={`flex items-start justify-between gap-3 py-1.5 px-1.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group ${className}`}
        >
            <div className="flex items-center gap-3.5 flex-1 min-w-0">
                {/* Thumbnail */}
                <div className="relative w-32 sm:w-44 h-24 sm:h-28 rounded-[12px] overflow-hidden shrink-0 bg-slate-100">
                    {thumbnail.isVideoFile ? (
                        <video
                            src={thumbnail.url}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                    ) : (
                        <img
                            src={thumbnail.url}
                            alt={post.title}
                            onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src =
                                    '/assets/images/ht_hero_slide_1.png';
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                    )}
                    {(thumbnail.isVideoContent || hasYouTube || thumbnail.durationLabel) && (
                        <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 bg-black/75 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded-[8px]">
                            <FiPlay className="h-2.5 w-2.5" />
                            <span>
                                {thumbnail.durationLabel || (hasYouTube ? 'YouTube' : 'Video')}
                            </span>
                        </span>
                    )}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 space-y-0.5">
                    <h4 className="text-sm sm:text-[15px] font-semibold text-[#002E62] line-clamp-2 group-hover:text-[#072440] transition-colors">
                        {post.title}
                    </h4>
                    <p className="text-xs sm:text-[13px] text-[#52525B] truncate">{authorName}</p>
                    <p className="text-xs text-[#71717A] truncate">
                        {formatCompactCount(post.viewsCount)} Views
                        {postedAgo ? ` • ${postedAgo}` : ''}
                    </p>
                    {isNew && (
                        <div className="pt-1">
                            <span className="inline-block px-2.5 py-0.5 bg-[#ECECF0] text-[#18181B] text-[11px] font-medium rounded-[6px] border border-[#0000001A]">
                                New
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Options Dropdown */}
            <div
                onClick={(e) => {
                    e.stopPropagation();
                }}
                className="shrink-0 pl-1"
            >
                <ContextMenu
                    trigger={
                        <button
                            type="button"
                            className="h-8 w-8 rounded-full mt-1 border border-[#D4D4D8] flex items-center justify-center text-[#71717A] hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                            aria-label="Related post options"
                        >
                            <FiMoreHorizontal className="h-4 w-4" />
                        </button>
                    }
                    items={[
                        {
                            label: 'Copy Link',
                            icon: <FiShare2 className="h-4 w-4" />,
                            onClick: handleCopyLink,
                        },
                    ]}
                />
            </div>
        </div>
    );
}
