import { useEffect, useMemo, useState } from 'react';
import { FiArrowLeft, FiThumbsUp } from 'react-icons/fi';
import { SquareArrowOutUpRight } from 'lucide-react';
import Breadcrumbs from '@shared/components/Dashboard/Breadcrumbs';
import UserAvatar from '@shared/components/Avatar/UserAvatar';
import ErrorState from '@shared/components/Feedback/ErrorState';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import type { BreadcrumbItem } from '@shared/context/BreadcrumbContext';
import {
    useGetRelatedTimelinePostsQuery,
    useGetTimelinePostByIdQuery,
    useLikeTimelinePostMutation,
    useUnlikeTimelinePostMutation,
} from '../../api/timeline.api';
import type { HospitalityTimelinePost } from '../../types/timeline.types';
import { extractApiErrorMessage } from '../../utils/businessValidation';
import {
    formatCompactCount,
    formatModuleLabel,
    formatRelativeTime,
    getPostMediaItems,
    getTimelineAuthorAvatar,
    getTimelineAuthorName,
    sanitizeTimelineHtml,
} from '../../utils/timelineHelpers';
import HTTimelineCommentSection from './HTTimelineCommentSection';
import HTTimelineMediaShowcase from './HTTimelineMediaShowcase';
import HTTimelineRelatedCard from './HTTimelineRelatedCard';

export interface HTTimelinePostDetailViewProps {
    postId: string;
    onSelectPost?: (postId: string) => void;
    onBack?: () => void;
    breadcrumbs?: BreadcrumbItem[];
    onPostLoaded?: (post: HospitalityTimelinePost) => void;
}

export default function HTTimelinePostDetailView({
    postId,
    onSelectPost,
    onBack,
    breadcrumbs,
    onPostLoaded,
}: HTTimelinePostDetailViewProps) {
    const {
        data: postResponse,
        isLoading: isLoadingPost,
        isError: isPostError,
        error: postError,
        refetch: refetchPost,
    } = useGetTimelinePostByIdQuery(postId, { skip: !postId });

    const { data: relatedResponse, isLoading: isLoadingRelated } =
        useGetRelatedTimelinePostsQuery({ id: postId, limit: 6 }, { skip: !postId });

    const [likePost, { isLoading: isLiking }] = useLikeTimelinePostMutation();
    const [unlikePost, { isLoading: isUnliking }] = useUnlikeTimelinePostMutation();

    const post = postResponse?.data;
    const relatedPosts = relatedResponse?.data ?? [];

    // Optimistic like & comments count override keyed to the active postId
    const [likeOverride, setLikeOverride] = useState<{
        postId: string;
        likedByMe: boolean;
        likesCount: number;
    } | null>(null);
    const [commentsCountOverride, setCommentsCountOverride] = useState<{
        postId: string;
        count: number;
    } | null>(null);

    useEffect(() => {
        if (post) {
            onPostLoaded?.(post);
        }
    }, [post, onPostLoaded]);

    const mediaItems = useMemo(() => (post ? getPostMediaItems(post) : []), [post]);
    const sanitizedContentHtml = useMemo(
        () => (post?.content ? sanitizeTimelineHtml(post.content) : ''),
        [post?.content],
    );

    if (isLoadingPost) {
        return (
            <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-pulse">
                <div className="h-8 bg-slate-200 rounded w-1/2" />
                <div className="grid grid-cols-1 lg:grid-cols-13 gap-5">
                    <div className="lg:col-span-8 h-80 bg-slate-200 rounded-xl" />
                    <div className="lg:col-span-5 h-80 bg-slate-200/70 rounded-xl hidden sm:block" />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-13 gap-6">
                    <div className="lg:col-span-8 space-y-3">
                        <div className="h-6 bg-slate-200 rounded w-2/3" />
                        <div className="h-4 bg-slate-100 rounded w-full" />
                        <div className="h-4 bg-slate-100 rounded w-5/6" />
                    </div>
                    <div className="lg:col-span-5 space-y-3">
                        <div className="h-24 bg-slate-100 rounded-xl" />
                        <div className="h-24 bg-slate-100 rounded-xl" />
                    </div>
                </div>
            </div>
        );
    }

    if (isPostError || !post) {
        return (
            <div className="max-w-xl mx-auto py-12">
                <ErrorState
                    title="Post Not Found"
                    message={extractApiErrorMessage(
                        postError,
                        'This timeline post could not be loaded or may have been deleted.',
                    )}
                    onRetry={refetchPost}
                    action={
                        onBack ? (
                            <button
                                type="button"
                                onClick={onBack}
                                className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-200 bg-white text-[#002E62] rounded-xl text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                                <FiArrowLeft className="h-4 w-4" />
                                <span>Back to Timeline</span>
                            </button>
                        ) : undefined
                    }
                />
            </div>
        );
    }

    const activeLikeState =
        likeOverride && likeOverride.postId === post.id
            ? likeOverride
            : { likedByMe: Boolean(post.likedByMe), likesCount: post.likesCount ?? 0 };

    const totalCommentsCount =
        commentsCountOverride && commentsCountOverride.postId === post.id
            ? commentsCountOverride.count
            : (post.commentsCount ?? 0);

    const authorName = getTimelineAuthorName(post.author);
    const authorAvatar = getTimelineAuthorAvatar(post.author);
    const postedAgo = formatRelativeTime(post.createdAt);
    const moduleLabel = formatModuleLabel(post.module, post.moduleLabel);

    const handleToggleLike = async () => {
        if (isLiking || isUnliking) return;

        const nextLiked = !activeLikeState.likedByMe;
        const nextCount = Math.max(0, activeLikeState.likesCount + (nextLiked ? 1 : -1));
        setLikeOverride({ postId: post.id, likedByMe: nextLiked, likesCount: nextCount });

        try {
            const mutation = nextLiked ? likePost : unlikePost;
            const res = await mutation(post.id).unwrap();
            if (res?.data) {
                setLikeOverride({
                    postId: post.id,
                    likedByMe: res.data.likedByMe,
                    likesCount: res.data.likesCount,
                });
            }
        } catch (err) {
            setLikeOverride(null);
            showErrorToast(
                'Action Failed',
                extractApiErrorMessage(err, 'Unable to update post like right now.'),
            );
        }
    };

    const handleShare = () => {
        const shareUrl = window.location.href;
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(shareUrl).catch(() => {});
        }
        showSuccessToast('Link Copied', 'Post link has been copied to your clipboard.');
    };

    return (
        <div className="space-y-5 max-w-7xl mx-auto pb-12 animate-fade-in">
            {/* Top Page Title & Optional Breadcrumbs */}
            <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E6F1FE] text-[#002E62] text-xs font-semibold">
                        {moduleLabel}
                    </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-semibold text-[#002E62]">{post.title}</h1>
                {breadcrumbs && breadcrumbs.length > 0 && (
                    <Breadcrumbs crumbs={breadcrumbs} className="mt-1" />
                )}
            </div>

            {/* Hero Media Showcase (Images, Videos, YouTube Embed) */}
            <HTTimelineMediaShowcase title={post.title} items={mediaItems} />

            {/* Main Content Layout (Left: Post Content & Comments | Right: Related Events) */}
            <div className="grid grid-cols-1 lg:grid-cols-13 gap-6 items-start pt-2">
                {/* Left Column */}
                <div className="lg:col-span-8 space-y-5 px-1 sm:px-2">
                    {/* Post Content Header */}
                    <div className="space-y-3">
                        <h2 className="text-xl sm:text-2xl font-semibold text-[#002E62]">
                            {post.title}
                        </h2>

                        {/* Sanitised HTML Rich-Text Content */}
                        {sanitizedContentHtml && (
                            <div
                                className="text-xs sm:text-sm text-[#4A5565] leading-relaxed space-y-2 [&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-[#002E62] [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[#002E62] [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-[#002E62] [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_b]:font-semibold"
                                dangerouslySetInnerHTML={{ __html: sanitizedContentHtml }}
                            />
                        )}

                        {/* Publisher Row */}
                        <div className="flex items-center gap-2.5 pt-2">
                            <UserAvatar name={authorName} src={authorAvatar} size="md" />
                            <div>
                                <h4 className="text-xs sm:text-sm font-semibold text-[#002E62]">
                                    {authorName}
                                </h4>
                                <p className="text-[11px] sm:text-xs text-[#52525B]">
                                    {formatCompactCount(post.viewsCount)} Views
                                    {postedAgo ? ` • ${postedAgo}` : ''}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Action Bar (Like, Share & Total Comments Count) */}
                    <div className="flex items-center justify-between py-3 border-y border-slate-200 gap-3 flex-wrap">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={handleToggleLike}
                                disabled={isLiking || isUnliking}
                                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                                    activeLikeState.likedByMe
                                        ? 'border-[#002E62] bg-[#002E62] text-white'
                                        : 'border-[#99C7FB] bg-[#E6F1FE] text-[#002E62] hover:bg-[#d8e9fd]'
                                }`}
                            >
                                <FiThumbsUp
                                    className={`h-4 w-4 ${
                                        activeLikeState.likedByMe ? 'fill-white text-white' : ''
                                    }`}
                                />
                                <span>
                                    {activeLikeState.likedByMe ? 'Liked' : 'Like'} (
                                    {formatCompactCount(activeLikeState.likesCount)})
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={handleShare}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#99C7FB] bg-[#E6F1FE] text-[#002E62] text-xs font-semibold hover:bg-[#d8e9fd] transition-colors cursor-pointer"
                            >
                                <SquareArrowOutUpRight className="h-4 w-4" />
                                <span>Share</span>
                            </button>
                        </div>

                        <div className="text-xs sm:text-sm font-semibold text-[#52525B]">
                            {formatCompactCount(totalCommentsCount)}{' '}
                            {totalCommentsCount === 1 ? 'Comment' : 'Comments'}
                        </div>
                    </div>

                    {/* Threaded Comments Section */}
                    <HTTimelineCommentSection
                        postId={post.id}
                        initialCommentsCount={totalCommentsCount}
                        onCommentsCountChange={(count) =>
                            setCommentsCountOverride({ postId: post.id, count })
                        }
                    />
                </div>

                {/* Right Column — Related Events */}
                <aside className="lg:col-span-5 space-y-4">
                    <h3 className="text-xl sm:text-2xl font-semibold text-[#002E62]">
                        Related Events
                    </h3>

                    {isLoadingRelated ? (
                        <div className="space-y-3 animate-pulse">
                            {[1, 2, 3].map((idx) => (
                                <div key={idx} className="h-24 bg-slate-100 rounded-xl" />
                            ))}
                        </div>
                    ) : relatedPosts.length === 0 ? (
                        <p className="text-xs sm:text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-5">
                            No related posts available right now.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {relatedPosts.map((rel) => (
                                <HTTimelineRelatedCard
                                    key={rel.id}
                                    post={rel}
                                    onClick={() => onSelectPost?.(rel.id)}
                                />
                            ))}
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
}
