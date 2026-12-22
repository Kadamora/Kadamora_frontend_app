import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { FiArrowLeft, FiEye } from 'react-icons/fi';
import { useAppSelector } from '@store/hooks';
import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import { HT_NAV_LINKS } from '../data/hospitalityLandingData';
import {
    useAddHospitalityBlogCommentMutation,
    useDeleteHospitalityBlogCommentMutation,
    useFollowHospitalityBlogAuthorMutation,
    useGetHospitalityBlogByIdQuery,
    useGetHospitalityBlogCommentsQuery,
    useGetHospitalityBlogsQuery,
    useGetRelatedHospitalityBlogsQuery,
    useLazyGetHospitalityBlogCommentRepliesQuery,
    useLikeHospitalityBlogCommentMutation,
    useLikeHospitalityBlogMutation,
    useRateHospitalityBlogMutation,
    useRecordHospitalityBlogViewMutation,
    useRemoveHospitalityBlogRatingMutation,
    useReplyToHospitalityBlogCommentMutation,
    useSaveHospitalityBlogMutation,
    useUnfollowHospitalityBlogAuthorMutation,
    useUnlikeHospitalityBlogCommentMutation,
    useUnlikeHospitalityBlogMutation,
    useUnsaveHospitalityBlogMutation,
} from '../api/blogs.api';
import type {
    BlogCommentsSort,
    HTBlogComment,
    HTBlogCommentReply,
    HTBlogPost,
} from '../types/blogs.types';
import {
    extractApiErrorMessage,
    mapApiCommentToUi,
    mapApiReplyToUi,
    mapBlogCardToPost,
    mapBlogDetailToPost,
} from '../utils/blogMappers';
import BlogDetailView from '../components/blogs/BlogDetailView';

const COMMENTS_LIMIT = 15;

export default function HTBlogDetailPage() {
    const { blogId = '' } = useParams<{ blogId: string }>();
    const location = useLocation();
    const navigate = useNavigate();
    const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);

    const previewStory = (location.state as { previewStory?: HTBlogPost } | null)?.previewStory;
    const isPreviewMode = blogId === 'preview-story' && Boolean(previewStory);

    const [commentsSort, setCommentsSort] = useState<BlogCommentsSort>('newest');
    const [commentsLimit, setCommentsLimit] = useState<number>(COMMENTS_LIMIT);
    const [extraRepliesByComment, setExtraRepliesByComment] = useState<
        Record<string, HTBlogCommentReply[]>
    >({});

    const {
        data: blogRes,
        isLoading: isBlogLoading,
        isError: isBlogError,
    } = useGetHospitalityBlogByIdQuery(blogId, { skip: !blogId || isPreviewMode });

    const detail = blogRes?.data;
    const resolvedUuid = detail?.id || '';

    const { data: relatedRes } = useGetRelatedHospitalityBlogsQuery(
        { id: resolvedUuid || blogId, limit: 3 },
        { skip: isPreviewMode || (!resolvedUuid && !blogId) },
    );

    const { data: popularRes } = useGetHospitalityBlogsQuery(
        { sort: 'most_viewed', limit: 4 },
        { skip: isPreviewMode },
    );

    const {
        data: commentsRes,
        isFetching: isLoadingComments,
    } = useGetHospitalityBlogCommentsQuery(
        {
            blogId: resolvedUuid,
            page: 1,
            limit: commentsLimit,
            sort: commentsSort,
        },
        { skip: isPreviewMode || !resolvedUuid },
    );

    const [recordView] = useRecordHospitalityBlogViewMutation();
    const [likeBlog] = useLikeHospitalityBlogMutation();
    const [unlikeBlog] = useUnlikeHospitalityBlogMutation();
    const [saveBlog] = useSaveHospitalityBlogMutation();
    const [unsaveBlog] = useUnsaveHospitalityBlogMutation();
    const [rateBlog] = useRateHospitalityBlogMutation();
    const [removeBlogRating] = useRemoveHospitalityBlogRatingMutation();
    const [followAuthor] = useFollowHospitalityBlogAuthorMutation();
    const [unfollowAuthor] = useUnfollowHospitalityBlogAuthorMutation();
    const [addComment] = useAddHospitalityBlogCommentMutation();
    const [replyToComment] = useReplyToHospitalityBlogCommentMutation();
    const [likeComment] = useLikeHospitalityBlogCommentMutation();
    const [unlikeComment] = useUnlikeHospitalityBlogCommentMutation();
    const [deleteComment] = useDeleteHospitalityBlogCommentMutation();
    const [fetchReplies] = useLazyGetHospitalityBlogCommentRepliesQuery();

    const viewedBlogIdRef = useRef<string | null>(null);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setCommentsLimit(COMMENTS_LIMIT);
        setExtraRepliesByComment({});
    }, [blogId]);

    // Count a unique view once per mounted blog UUID
    useEffect(() => {
        if (isPreviewMode || !resolvedUuid || viewedBlogIdRef.current === resolvedUuid) return;
        viewedBlogIdRef.current = resolvedUuid;
        void recordView(resolvedUuid);
    }, [isPreviewMode, resolvedUuid, recordView]);

    const story = useMemo<HTBlogPost | undefined>(() => {
        if (isPreviewMode && previewStory) return previewStory;
        if (!detail) return undefined;
        return mapBlogDetailToPost(detail);
    }, [isPreviewMode, previewStory, detail]);

    const relatedStories = useMemo<HTBlogPost[]>(
        () => (relatedRes?.data || []).map(mapBlogCardToPost),
        [relatedRes],
    );

    const popularStories = useMemo<HTBlogPost[]>(
        () =>
            (popularRes?.data || [])
                .filter((item) => item.id !== resolvedUuid)
                .slice(0, 3)
                .map(mapBlogCardToPost),
        [popularRes, resolvedUuid],
    );

    const uiComments = useMemo<HTBlogComment[]>(() => {
        const list = (commentsRes?.data || []).map(mapApiCommentToUi);
        return list.map((c) => {
            const loaded = extraRepliesByComment[c.id];
            if (!loaded || loaded.length <= c.replies.length) return c;
            return { ...c, replies: loaded };
        });
    }, [commentsRes, extraRepliesByComment]);

    const hasMoreComments = Boolean(
        commentsRes?.pagination &&
            commentsRes.data.length < commentsRes.pagination.total,
    );

    const handleRequireAuth = () => {
        showErrorToast('Sign in required', 'Please sign in to interact with this story.');
        navigate('/login', { state: { from: location.pathname } });
    };

    if (!isPreviewMode && isBlogLoading) {
        return (
            <LandingPageContainer headerTheme="light" navLinks={HT_NAV_LINKS}>
                <div className="max-w-5xl mx-auto px-4 py-20 space-y-6 animate-pulse">
                    <div className="h-80 w-full rounded-2xl bg-slate-200" />
                    <div className="h-8 w-2/3 bg-slate-200 rounded" />
                    <div className="h-4 w-full bg-slate-100 rounded" />
                    <div className="h-4 w-5/6 bg-slate-100 rounded" />
                </div>
            </LandingPageContainer>
        );
    }

    if (!story || (!isPreviewMode && isBlogError)) {
        return (
            <LandingPageContainer headerTheme="light" navLinks={HT_NAV_LINKS}>
                <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
                    <h1 className="text-2xl font-extrabold text-[#002E62]">Story not found</h1>
                    <p className="text-sm text-[#64748B]">
                        The story you are looking for may have been removed or is not yet published.
                    </p>
                    <Link
                        to="/hospitality-tours/blogs"
                        className="inline-flex px-5 py-2.5 rounded-xl bg-[#002E62] text-white text-sm font-semibold hover:bg-[#072440] transition-colors"
                    >
                        Back to Blog
                    </Link>
                </div>
            </LandingPageContainer>
        );
    }

    return (
        <>
            {isPreviewMode && (
                <div className="sticky top-0 z-50 bg-[#002E62] text-white border-b border-white/15 shadow-sm">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white text-[#002E62] hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer"
                        >
                            <FiArrowLeft className="h-3.5 w-3.5" />
                            <span>Back to Editor</span>
                        </button>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4AE095]">
                            <FiEye className="h-3.5 w-3.5" />
                            <span>Preview Mode</span>
                        </span>
                    </div>
                </div>
            )}
            <BlogDetailView
                key={story.id}
                story={story}
                relatedStories={relatedStories}
                popularStories={popularStories}
                blogBasePath="/hospitality-tours/blogs"
                navLinks={HT_NAV_LINKS}
                isPreview={isPreviewMode}
            interactions={
                isPreviewMode
                    ? undefined
                    : {
                          isAuthenticated,
                          onRequireAuth: handleRequireAuth,
                          onToggleLike: async (currentlyLiked) => {
                              try {
                                  if (currentlyLiked) {
                                      await unlikeBlog(resolvedUuid).unwrap();
                                  } else {
                                      await likeBlog(resolvedUuid).unwrap();
                                  }
                              } catch (err) {
                                  showErrorToast(
                                      'Action failed',
                                      extractApiErrorMessage(err, 'Could not update like.'),
                                  );
                                  throw err;
                              }
                          },
                          onToggleSave: async (currentlySaved) => {
                              try {
                                  if (currentlySaved) {
                                      await unsaveBlog(resolvedUuid).unwrap();
                                      showSuccessToast(
                                          'Removed from saved',
                                          'Story removed from your reading list.',
                                      );
                                  } else {
                                      await saveBlog(resolvedUuid).unwrap();
                                      showSuccessToast(
                                          'Story saved',
                                          'Added to your saved stories.',
                                      );
                                  }
                              } catch (err) {
                                  showErrorToast(
                                      'Action failed',
                                      extractApiErrorMessage(err, 'Could not update saved state.'),
                                  );
                                  throw err;
                              }
                          },
                          onRateHelpful: async (helpful) => {
                              try {
                                  if (helpful === null) {
                                      await removeBlogRating(resolvedUuid).unwrap();
                                  } else {
                                      await rateBlog({ id: resolvedUuid, helpful }).unwrap();
                                      showSuccessToast(
                                          'Feedback recorded',
                                          'Thanks for letting the author know.',
                                      );
                                  }
                              } catch (err) {
                                  showErrorToast(
                                      'Rating failed',
                                      extractApiErrorMessage(err, 'Could not submit feedback.'),
                                  );
                                  throw err;
                              }
                          },
                          onToggleFollowAuthor: async (currentlyFollowing) => {
                              const authorId = detail?.author?.id;
                              if (!authorId) return;
                              try {
                                  if (currentlyFollowing) {
                                      await unfollowAuthor(authorId).unwrap();
                                      showSuccessToast(
                                          'Unfollowed',
                                          `You unfollowed ${story.authorName}.`,
                                      );
                                  } else {
                                      await followAuthor(authorId).unwrap();
                                      showSuccessToast(
                                          'Following',
                                          `You are now following ${story.authorName}.`,
                                      );
                                  }
                              } catch (err) {
                                  showErrorToast(
                                      'Action failed',
                                      extractApiErrorMessage(err, 'Could not update follow status.'),
                                  );
                                  throw err;
                              }
                          },
                          comments: uiComments,
                          commentsTotalCount:
                              commentsRes?.commentsCount ?? story.commentsCount ?? uiComments.length,
                          commentsSort,
                          onCommentsSortChange: (sort) => {
                              setCommentsSort(sort);
                              setCommentsLimit(COMMENTS_LIMIT);
                          },
                          hasMoreComments,
                          isLoadingComments,
                          onLoadMoreComments: () =>
                              setCommentsLimit((prev) => prev + COMMENTS_LIMIT),
                          onAddLiveComment: async (content) => {
                              try {
                                  await addComment({ blogId: resolvedUuid, content }).unwrap();
                                  showSuccessToast(
                                      'Comment posted',
                                      'Thanks for joining the conversation.',
                                  );
                              } catch (err) {
                                  showErrorToast(
                                      'Comment failed',
                                      extractApiErrorMessage(err, 'Could not post your comment.'),
                                  );
                                  throw err;
                              }
                          },
                          onReplyLiveComment: async (commentId, content) => {
                              try {
                                  const res = await replyToComment({
                                      commentId,
                                      blogId: resolvedUuid,
                                      content,
                                  }).unwrap();
                                  if (res?.data) {
                                      const mapped = mapApiReplyToUi(res.data);
                                      setExtraRepliesByComment((prev) => {
                                          const current = prev[commentId];
                                          if (!current) return prev;
                                          return {
                                              ...prev,
                                              [commentId]: [...current, mapped],
                                          };
                                      });
                                  }
                                  showSuccessToast('Reply posted', 'Your reply has been added.');
                              } catch (err) {
                                  showErrorToast(
                                      'Reply failed',
                                      extractApiErrorMessage(err, 'Could not post your reply.'),
                                  );
                                  throw err;
                              }
                          },
                          onLoadMoreReplies: async (commentId) => {
                              try {
                                  const res = await fetchReplies({
                                      commentId,
                                      page: 1,
                                      limit: 50,
                                  }).unwrap();
                                  const mapped = (res?.data || []).map(mapApiReplyToUi);
                                  setExtraRepliesByComment((prev) => ({
                                      ...prev,
                                      [commentId]: mapped,
                                  }));
                              } catch (err) {
                                  showErrorToast(
                                      'Load failed',
                                      extractApiErrorMessage(err, 'Could not load more replies.'),
                                  );
                              }
                          },
                          onToggleLikeComment: async (commentId, currentlyLiked) => {
                              try {
                                  if (currentlyLiked) {
                                      await unlikeComment({
                                          commentId,
                                          blogId: resolvedUuid,
                                      }).unwrap();
                                  } else {
                                      await likeComment({
                                          commentId,
                                          blogId: resolvedUuid,
                                      }).unwrap();
                                  }
                              } catch (err) {
                                  showErrorToast(
                                      'Action failed',
                                      extractApiErrorMessage(err, 'Could not update like.'),
                                  );
                              }
                          },
                          onDeleteComment: async (commentId) => {
                              try {
                                  await deleteComment({
                                      commentId,
                                      blogId: resolvedUuid,
                                  }).unwrap();
                                  showSuccessToast('Comment deleted', 'Your comment was removed.');
                              } catch (err) {
                                  showErrorToast(
                                      'Delete failed',
                                      extractApiErrorMessage(err, 'Could not delete comment.'),
                                  );
                              }
                          },
                      }
            }
        />
        </>
    );
}
