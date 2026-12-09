import { useState } from 'react';
import { FiChevronDown, FiChevronUp, FiMessageCircle, FiThumbsUp } from 'react-icons/fi';
import UserAvatar from '@shared/components/Avatar/UserAvatar';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import { useAppSelector } from '@store/hooks';
import {
    useAddTimelineCommentReplyMutation,
    useGetTimelineCommentRepliesQuery,
    useLikeTimelineCommentMutation,
    useUnlikeTimelineCommentMutation,
} from '../../api/timeline.api';
import type { HospitalityTimelineComment } from '../../types/timeline.types';
import { extractApiErrorMessage } from '../../utils/businessValidation';
import {
    formatCompactCount,
    formatRelativeTime,
    getTimelineAuthorAvatar,
    getTimelineAuthorHandle,
    getTimelineAuthorName,
    getTimelineCommentAuthor,
    getTimelineCommentText,
} from '../../utils/timelineHelpers';

export interface HTTimelineCommentItemProps {
    comment: HospitalityTimelineComment;
    postId: string;
    isReply?: boolean;
    parentCommentId?: string;
}

const HTML_TAG_REGEX = /<[^>]+>/;

export default function HTTimelineCommentItem({
    comment,
    postId,
    isReply = false,
    parentCommentId,
}: HTTimelineCommentItemProps) {
    const currentUser = useAppSelector((s) => s.auth.user);
    const currentUserName =
        `${currentUser?.firstName ?? ''} ${currentUser?.lastName ?? ''}`.trim() || 'You';

    const [showReplyBox, setShowReplyBox] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [showReplies, setShowReplies] = useState(false);
    const [repliesPage, setRepliesPage] = useState(1);

    // Local optimistic override synced cleanly on mutation response
    const [optimisticLike, setOptimisticLike] = useState<{
        likedByMe: boolean;
        likesCount: number;
    } | null>(null);

    const likedByMe = optimisticLike ? optimisticLike.likedByMe : Boolean(comment.likedByMe);
    const likesCount = optimisticLike ? optimisticLike.likesCount : (comment.likesCount ?? 0);

    const [likeComment, { isLoading: isLiking }] = useLikeTimelineCommentMutation();
    const [unlikeComment, { isLoading: isUnliking }] = useUnlikeTimelineCommentMutation();
    const [addReply, { isLoading: isSendingReply }] = useAddTimelineCommentReplyMutation();

    const {
        data: repliesResponse,
        isLoading: isLoadingReplies,
        isFetching: isFetchingReplies,
    } = useGetTimelineCommentRepliesQuery(
        { commentId: comment.id, page: repliesPage, limit: 10 },
        { skip: isReply || !showReplies },
    );

    const author = getTimelineCommentAuthor(comment);
    const authorName = getTimelineAuthorName(author);
    const authorHandle = getTimelineAuthorHandle(author);
    const authorAvatar = getTimelineAuthorAvatar(author);
    const commentText = getTimelineCommentText(comment);
    const postedAgo = formatRelativeTime(comment.createdAt);
    const repliesCount = comment.repliesCount ?? 0;

    const handleToggleLike = async () => {
        if (isLiking || isUnliking) return;

        const nextLiked = !likedByMe;
        const nextCount = Math.max(0, likesCount + (nextLiked ? 1 : -1));
        setOptimisticLike({ likedByMe: nextLiked, likesCount: nextCount });

        try {
            const mutation = nextLiked ? likeComment : unlikeComment;
            const res = await mutation({
                commentId: comment.id,
                postId,
                parentCommentId,
            }).unwrap();

            if (res?.data) {
                setOptimisticLike({
                    likedByMe: res.data.likedByMe,
                    likesCount: res.data.likesCount,
                });
            }
        } catch (err) {
            setOptimisticLike(null);
            showErrorToast(
                'Action Failed',
                extractApiErrorMessage(err, 'Unable to update like right now.'),
            );
        }
    };

    const handleSendReply = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = replyText.trim();
        if (!trimmed) return;

        if (trimmed.length > 1000) {
            showErrorToast('Reply Too Long', 'Replies must be 1,000 characters or less.');
            return;
        }
        if (HTML_TAG_REGEX.test(trimmed)) {
            showErrorToast('Invalid Reply', 'Plain text only — HTML tags are not allowed.');
            return;
        }

        // Replies are 1 level deep; replying to a reply attaches to the same parent thread
        const targetCommentId = isReply && parentCommentId ? parentCommentId : comment.id;

        try {
            await addReply({
                commentId: targetCommentId,
                postId,
                payload: { content: trimmed },
            }).unwrap();

            setReplyText('');
            setShowReplyBox(false);
            if (!isReply) {
                setShowReplies(true);
            }
            showSuccessToast('Reply Added', 'Your reply has been posted.');
        } catch (err) {
            showErrorToast(
                'Reply Failed',
                extractApiErrorMessage(err, 'Unable to post your reply.'),
            );
        }
    };

    const replies = repliesResponse?.data ?? [];
    const repliesPagination = repliesResponse?.pagination;

    return (
        <div className="space-y-3">
            <div className="flex items-start gap-3">
                <UserAvatar
                    name={authorName}
                    src={authorAvatar}
                    size={isReply ? 'xs' : 'sm'}
                />

                <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                        <span className="font-semibold text-[#002E62] text-sm">{authorName}</span>
                        <span className="text-[#71717A]">{authorHandle}</span>
                        {postedAgo && <span className="text-[#71717A]">• {postedAgo}</span>}
                    </div>

                    <p className="text-xs sm:text-sm text-[#4A5565] leading-relaxed whitespace-pre-wrap break-words">
                        {commentText}
                    </p>

                    {/* Comment Actions */}
                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 pt-1">
                        <button
                            type="button"
                            onClick={handleToggleLike}
                            disabled={isLiking || isUnliking}
                            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                likedByMe ? 'text-[#002E62]' : 'hover:text-[#002E62]'
                            }`}
                        >
                            <FiThumbsUp
                                className={`h-3.5 w-3.5 ${
                                    likedByMe ? 'fill-[#002E62] text-[#002E62]' : ''
                                }`}
                            />
                            {likesCount > 0 && <span>{formatCompactCount(likesCount)}</span>}
                            <span>{likedByMe ? 'Liked' : 'Like'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowReplyBox((prev) => !prev)}
                            className="inline-flex items-center gap-1 hover:text-[#002E62] transition-colors cursor-pointer"
                        >
                            <FiMessageCircle className="h-3.5 w-3.5" />
                            <span>Reply</span>
                        </button>

                        {!isReply && repliesCount > 0 && (
                            <button
                                type="button"
                                onClick={() => setShowReplies((prev) => !prev)}
                                className="inline-flex items-center gap-1 text-[#002E62] hover:underline cursor-pointer"
                            >
                                {showReplies ? (
                                    <FiChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                    <FiChevronDown className="h-3.5 w-3.5" />
                                )}
                                <span>
                                    {showReplies
                                        ? 'Hide replies'
                                        : `View ${repliesCount} ${repliesCount === 1 ? 'reply' : 'replies'}`}
                                </span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Inline Reply Composer */}
            {showReplyBox && (
                <form
                    onSubmit={handleSendReply}
                    className={`${isReply ? 'ml-9' : 'ml-12'} space-y-2 bg-[#F8FAFC] p-3 rounded-xl border border-slate-200`}
                >
                    <div className="flex items-center gap-2.5">
                        <UserAvatar
                            name={currentUserName}
                            src={currentUser?.imgUrl}
                            size="xs"
                        />
                        <span className="text-xs text-slate-500">
                            Replying to <span className="font-semibold text-[#002E62]">{authorName}</span>
                        </span>
                    </div>

                    <textarea
                        rows={2}
                        autoFocus
                        maxLength={1000}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={`Write a reply to ${authorName}...`}
                        className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-lg text-xs sm:text-sm focus:outline-none focus:border-[#002E62] transition-colors resize-none"
                    />

                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">
                            {replyText.length}/1000
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setReplyText('');
                                    setShowReplyBox(false);
                                }}
                                disabled={isSendingReply}
                                className="px-3 py-1.5 text-xs font-semibold text-[#52525B] hover:text-[#101828] transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSendingReply || !replyText.trim()}
                                className="px-4 py-1.5 bg-[#002E62] hover:bg-[#072440] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {isSendingReply ? 'Sending...' : 'Reply'}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {/* Threaded Replies List (1 level deep, oldest first) */}
            {!isReply && showReplies && (
                <div className="ml-10 sm:ml-12 pl-4 border-l-2 border-slate-200 space-y-4 pt-1">
                    {isLoadingReplies ? (
                        <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
                            <span className="h-3.5 w-3.5 rounded-full border-2 border-slate-300 border-t-[#002E62] animate-spin" />
                            <span>Loading replies...</span>
                        </div>
                    ) : replies.length === 0 ? (
                        <p className="text-xs text-slate-400">No replies yet.</p>
                    ) : (
                        <>
                            {replies.map((reply) => (
                                <HTTimelineCommentItem
                                    key={reply.id}
                                    comment={reply}
                                    postId={postId}
                                    isReply
                                    parentCommentId={comment.id}
                                />
                            ))}

                            {repliesPagination && repliesPagination.totalPages > 1 && (
                                <div className="flex items-center gap-3 pt-1 text-xs">
                                    <button
                                        type="button"
                                        disabled={repliesPage <= 1 || isFetchingReplies}
                                        onClick={() => setRepliesPage((p) => Math.max(1, p - 1))}
                                        className="font-semibold text-[#002E62] disabled:opacity-40 cursor-pointer"
                                    >
                                        Previous replies
                                    </button>
                                    <span className="text-slate-400">
                                        Page {repliesPagination.page} of {repliesPagination.totalPages}
                                    </span>
                                    <button
                                        type="button"
                                        disabled={
                                            repliesPage >= repliesPagination.totalPages ||
                                            isFetchingReplies
                                        }
                                        onClick={() => setRepliesPage((p) => p + 1)}
                                        className="font-semibold text-[#002E62] disabled:opacity-40 cursor-pointer"
                                    >
                                        Next replies
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
