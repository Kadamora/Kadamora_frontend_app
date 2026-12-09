import { FiMoreHorizontal, FiPlay, FiShare2, FiThumbsUp, FiMessageSquare } from 'react-icons/fi';
import UserAvatar from '@shared/components/Avatar/UserAvatar';
import ContextMenu from '@shared/components/ContextMenu/ContextMenu';
import { showSuccessToast } from '@shared/components/Toast/Toast';
import type { HospitalityTimelinePostCard } from '../../types/timeline.types';
import {
    extractYouTubeVideoId,
    formatCompactCount,
    formatModuleLabel,
    formatRelativeTime,
    getPostThumbnail,
    getTimelineAuthorAvatar,
    getTimelineAuthorName,
} from '../../utils/timelineHelpers';

export interface HTTimelineFeedCardProps {
    post: HospitalityTimelinePostCard;
    onClick?: () => void;
    className?: string;
}

export default function HTTimelineFeedCard({
    post,
    onClick,
    className = '',
}: HTTimelineFeedCardProps) {
    const thumbnail = getPostThumbnail(post);
    const authorName = getTimelineAuthorName(post.author);
    const authorAvatar = getTimelineAuthorAvatar(post.author);
    const postedAgo = formatRelativeTime(post.createdAt);
    const moduleLabel = formatModuleLabel(post.module, post.moduleLabel);
    const hasYouTube = Boolean(extractYouTubeVideoId(post.youtubeUrl));

    const handleCopyLink = () => {
        const shareUrl = `${window.location.origin}/hospitality-tours/dashboard/timeline/${post.id}`;
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(shareUrl).catch(() => {});
        }
        showSuccessToast('Link Copied', 'Post link has been copied to your clipboard.');
    };

    return (
        <article
            onClick={onClick}
            className={`group bg-white rounded-[14px] overflow-hidden border border-slate-100 hover:shadow-md transition-all cursor-pointer flex flex-col ${className}`}
        >
            {/* Top Cover Media */}
            <div className="relative h-[280px] sm:h-[310px] w-full overflow-hidden bg-slate-100">
                {thumbnail.isVideoFile ? (
                    <video
                        src={thumbnail.url}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <img
                        src={thumbnail.url}
                        alt={post.title}
                        onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                                '/assets/images/ht_hero_slide_1.png';
                        }}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                )}

                {/* Module Pill Top Left */}
                <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-[#002E62] text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-2xs">
                    {moduleLabel}
                </span>

                {/* Video / YouTube Indicator Bottom Right */}
                {(thumbnail.isVideoContent || hasYouTube || thumbnail.durationLabel) && (
                    <div className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 bg-black/70 backdrop-blur-xs text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                        <FiPlay className="h-3 w-3" />
                        <span>{thumbnail.durationLabel || (hasYouTube ? 'YouTube' : 'Video')}</span>
                    </div>
                )}
            </div>

            {/* Bottom Details Row */}
            <div className="p-4 flex items-start justify-between gap-3 flex-1">
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                    <UserAvatar name={authorName} src={authorAvatar} size="lg" />

                    <div className="min-w-0 flex-1">
                        <h4 className="font-semibold text-sm text-[#002E62] line-clamp-1 group-hover:text-[#072440] transition-colors">
                            {post.title}
                        </h4>
                        <div className="text-xs text-[#52525B] mt-0.5 space-y-0.5">
                            <p className="truncate font-medium">{authorName}</p>
                            <p className="truncate text-[#71717A]">
                                {formatCompactCount(post.viewsCount)} Views
                                {postedAgo ? ` • ${postedAgo}` : ''}
                            </p>
                        </div>

                        <div className="flex items-center gap-3 mt-2 text-[11px] text-[#71717A]">
                            <span className="inline-flex items-center gap-1">
                                <FiThumbsUp className="h-3 w-3" />
                                {formatCompactCount(post.likesCount)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <FiMessageSquare className="h-3 w-3" />
                                {formatCompactCount(post.commentsCount)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Options Menu */}
                <div
                    onClick={(e) => {
                        e.stopPropagation();
                    }}
                    className="shrink-0"
                >
                    <ContextMenu
                        trigger={
                            <button
                                type="button"
                                className="text-[#71717A] hover:text-[#002E62] border border-[#D4D4D8] p-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
                                aria-label="Post options"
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
        </article>
    );
}
