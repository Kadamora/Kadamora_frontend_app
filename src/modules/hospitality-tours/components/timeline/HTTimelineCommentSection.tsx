import { useState } from 'react';
import { FiMessageSquare, FiSend } from 'react-icons/fi';
import UserAvatar from '@shared/components/Avatar/UserAvatar';
import EmptyState from '@shared/components/Feedback/EmptyState';
import ErrorState from '@shared/components/Feedback/ErrorState';
import Pagination from '@shared/components/Pagination/Pagination';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import { useAppSelector } from '@store/hooks';
import {
    useAddTimelineCommentMutation,
    useGetTimelineCommentsQuery,
} from '../../api/timeline.api';
import { extractApiErrorMessage } from '../../utils/businessValidation';
import HTTimelineCommentItem from './HTTimelineCommentItem';

export interface HTTimelineCommentSectionProps {
    postId: string;
    initialCommentsCount?: number;
    onCommentsCountChange?: (count: number) => void;
}

const HTML_TAG_REGEX = /<[^>]+>/;

export default function HTTimelineCommentSection({
    postId,
    onCommentsCountChange,
}: HTTimelineCommentSectionProps) {
    const currentUser = useAppSelector((s) => s.auth.user);
    const currentUserName =
        `${currentUser?.firstName ?? ''} ${currentUser?.lastName ?? ''}`.trim() || 'You';

    const [page, setPage] = useState(1);
    const [commentText, setCommentText] = useState('');

    const {
        data: commentsResponse,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetTimelineCommentsQuery({ postId, page, limit: 10 }, { skip: !postId });

    const [addComment, { isLoading: isSubmitting }] = useAddTimelineCommentMutation();

    const comments = commentsResponse?.data ?? [];
    const pagination = commentsResponse?.pagination;

    const handleSubmitComment = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = commentText.trim();
        if (!trimmed) return;

        if (trimmed.length > 1000) {
            showErrorToast('Comment Too Long', 'Comments must be 1,000 characters or less.');
            return;
        }
        if (HTML_TAG_REGEX.test(trimmed)) {
            showErrorToast('Invalid Comment', 'Plain text only — HTML tags are not allowed.');
            return;
        }

        try {
            const res = await addComment({
                postId,
                payload: { content: trimmed },
            }).unwrap();

            setCommentText('');
            setPage(1);
            if (typeof res?.commentsCount === 'number') {
                onCommentsCountChange?.(res.commentsCount);
            }
            showSuccessToast('Comment Added', 'Your comment has been published.');
        } catch (err) {
            showErrorToast(
                'Comment Failed',
                extractApiErrorMessage(err, 'Unable to publish your comment.'),
            );
        }
    };

    return (
        <div className="space-y-6 pt-2">
            {/* Add Comment Composer */}
            <form onSubmit={handleSubmitComment} className="flex items-start gap-3">
                <UserAvatar
                    name={currentUserName}
                    src={currentUser?.imgUrl}
                    size="sm"
                    className="mt-1"
                />
                <div className="relative flex-1">
                    <input
                        type="text"
                        maxLength={1000}
                        placeholder="Add a comment..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        disabled={isSubmitting}
                        className="w-full pl-4 pr-11 py-2.5 bg-[#F8FAFC] border border-[#E4E4E7] rounded-xl text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-[#002E62] transition-colors"
                    />
                    <button
                        type="submit"
                        disabled={isSubmitting || !commentText.trim()}
                        aria-label="Post comment"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#002E62] disabled:opacity-30 cursor-pointer p-1"
                    >
                        {isSubmitting ? (
                            <span className="block h-4 w-4 rounded-full border-2 border-[#002E62]/40 border-t-[#002E62] animate-spin" />
                        ) : (
                            <FiSend className="h-4 w-4" />
                        )}
                    </button>
                </div>
            </form>

            {/* Comments List / States */}
            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map((idx) => (
                        <div key={idx} className="flex items-start gap-3 animate-pulse">
                            <div className="h-9 w-9 rounded-full bg-slate-200 shrink-0" />
                            <div className="flex-1 space-y-2">
                                <div className="h-3 bg-slate-200 rounded w-1/3" />
                                <div className="h-3 bg-slate-100 rounded w-5/6" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : isError ? (
                <ErrorState
                    title="Could not load comments"
                    message={extractApiErrorMessage(error, 'Failed to retrieve comments.')}
                    onRetry={refetch}
                    className="py-8"
                />
            ) : comments.length === 0 ? (
                <EmptyState
                    icon={<FiMessageSquare className="h-5 w-5" />}
                    title="No comments yet"
                    description="Be the first to share your thoughts on this post."
                    className="py-10"
                />
            ) : (
                <div className="space-y-6">
                    {comments.map((comment) => (
                        <HTTimelineCommentItem
                            key={comment.id}
                            comment={comment}
                            postId={postId}
                        />
                    ))}

                    {pagination && pagination.totalPages > 1 && (
                        <Pagination
                            page={pagination.page}
                            totalPages={pagination.totalPages}
                            total={pagination.total}
                            onPageChange={setPage}
                            isLoading={isFetching}
                        />
                    )}
                </div>
            )}
        </div>
    );
}
