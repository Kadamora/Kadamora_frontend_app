import { baseApi } from '@shared/api/baseApi';
import type {
    TimelineModulesResponse,
    GetTimelineFeedParams,
    TimelineFeedResponse,
    CreateTimelinePostPayload,
    TimelinePostDetailResponse,
    GetRelatedTimelinePostsParams,
    RelatedTimelinePostsResponse,
    TimelinePostLikeResponse,
    GetTimelineCommentsParams,
    TimelineCommentsResponse,
    CreateTimelineCommentPayload,
    CreateTimelineCommentResponse,
    GetCommentRepliesParams,
    TimelineCommentRepliesResponse,
    CreateTimelineReplyResponse,
    TimelineCommentLikeResponse,
} from '../types/timeline.types';

export const hospitalityTimelineApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /** GET /api/v1/hospitality/timeline/modules — Timeline categories for dropdown & filter tabs */
        getTimelineModules: builder.query<TimelineModulesResponse, void>({
            query: () => ({
                url: '/api/v1/hospitality/timeline/modules',
                method: 'GET',
            }),
            providesTags: [{ type: 'HospitalityTimeline', id: 'MODULES' }],
        }),

        /** GET /api/v1/hospitality/timeline — Paginated timeline feed */
        getTimelineFeed: builder.query<TimelineFeedResponse, GetTimelineFeedParams | void>({
            query: (params) => {
                const queryParams: Record<string, string | number | boolean> = {};
                if (params?.module) queryParams.module = params.module;
                if (params?.search && params.search.trim().length >= 2) {
                    queryParams.search = params.search.trim();
                }
                if (params?.mine !== undefined) queryParams.mine = params.mine;
                if (params?.page) queryParams.page = params.page;
                if (params?.limit) queryParams.limit = params.limit;

                return {
                    url: '/api/v1/hospitality/timeline',
                    method: 'GET',
                    params: queryParams,
                };
            },
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map(({ id }) => ({
                              type: 'HospitalityTimeline' as const,
                              id,
                          })),
                          { type: 'HospitalityTimeline' as const, id: 'LIST' },
                      ]
                    : [{ type: 'HospitalityTimeline' as const, id: 'LIST' }],
        }),

        /** POST /api/v1/hospitality/timeline — Publish a new timeline post */
        createTimelinePost: builder.mutation<TimelinePostDetailResponse, CreateTimelinePostPayload>({
            query: (payload) => ({
                url: '/api/v1/hospitality/timeline',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: [{ type: 'HospitalityTimeline', id: 'LIST' }],
        }),

        /** GET /api/v1/hospitality/timeline/{id} — Get single post detail (also records view) */
        getTimelinePostById: builder.query<TimelinePostDetailResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/timeline/${id}`,
                method: 'GET',
            }),
            providesTags: (_result, _error, id) => [{ type: 'HospitalityTimeline', id }],
        }),

        /** GET /api/v1/hospitality/timeline/{id}/related — Related posts sidebar */
        getRelatedTimelinePosts: builder.query<
            RelatedTimelinePostsResponse,
            GetRelatedTimelinePostsParams
        >({
            query: ({ id, limit = 6 }) => ({
                url: `/api/v1/hospitality/timeline/${id}/related`,
                method: 'GET',
                params: { limit },
            }),
            providesTags: (_result, _error, { id }) => [
                { type: 'HospitalityTimeline', id: `RELATED_${id}` },
            ],
        }),

        /** POST /api/v1/hospitality/timeline/{id}/like — Like a post (idempotent) */
        likeTimelinePost: builder.mutation<TimelinePostLikeResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/timeline/${id}/like`,
                method: 'POST',
            }),
            invalidatesTags: (_result, _error, id) => [
                { type: 'HospitalityTimeline', id },
                { type: 'HospitalityTimeline', id: 'LIST' },
            ],
        }),

        /** DELETE /api/v1/hospitality/timeline/{id}/like — Unlike a post (idempotent) */
        unlikeTimelinePost: builder.mutation<TimelinePostLikeResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/timeline/${id}/like`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, id) => [
                { type: 'HospitalityTimeline', id },
                { type: 'HospitalityTimeline', id: 'LIST' },
            ],
        }),

        /** GET /api/v1/hospitality/timeline/{id}/comments — Paginated top-level comments */
        getTimelineComments: builder.query<TimelineCommentsResponse, GetTimelineCommentsParams>({
            query: ({ postId, page = 1, limit = 10 }) => ({
                url: `/api/v1/hospitality/timeline/${postId}/comments`,
                method: 'GET',
                params: { page, limit },
            }),
            providesTags: (result, _error, { postId }) =>
                result?.data
                    ? [
                          ...result.data.map(({ id }) => ({
                              type: 'HospitalityTimelineComment' as const,
                              id,
                          })),
                          { type: 'HospitalityTimelineComment' as const, id: `POST_${postId}` },
                      ]
                    : [{ type: 'HospitalityTimelineComment' as const, id: `POST_${postId}` }],
        }),

        /** POST /api/v1/hospitality/timeline/{id}/comments — Add top-level comment */
        addTimelineComment: builder.mutation<
            CreateTimelineCommentResponse,
            { postId: string; payload: CreateTimelineCommentPayload }
        >({
            query: ({ postId, payload }) => ({
                url: `/api/v1/hospitality/timeline/${postId}/comments`,
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { postId }) => [
                { type: 'HospitalityTimelineComment', id: `POST_${postId}` },
                { type: 'HospitalityTimeline', id: postId },
                { type: 'HospitalityTimeline', id: 'LIST' },
            ],
        }),

        /** GET /api/v1/hospitality/timeline/comments/{commentId}/replies — List replies (oldest first) */
        getTimelineCommentReplies: builder.query<
            TimelineCommentRepliesResponse,
            GetCommentRepliesParams
        >({
            query: ({ commentId, page = 1, limit = 10 }) => ({
                url: `/api/v1/hospitality/timeline/comments/${commentId}/replies`,
                method: 'GET',
                params: { page, limit },
            }),
            providesTags: (_result, _error, { commentId }) => [
                { type: 'HospitalityTimelineComment', id: `REPLIES_${commentId}` },
            ],
        }),

        /** POST /api/v1/hospitality/timeline/comments/{commentId}/replies — Add reply to comment */
        addTimelineCommentReply: builder.mutation<
            CreateTimelineReplyResponse,
            { commentId: string; postId: string; payload: CreateTimelineCommentPayload }
        >({
            query: ({ commentId, payload }) => ({
                url: `/api/v1/hospitality/timeline/comments/${commentId}/replies`,
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: (_result, _error, { commentId, postId }) => [
                { type: 'HospitalityTimelineComment', id: `REPLIES_${commentId}` },
                { type: 'HospitalityTimelineComment', id: `POST_${postId}` },
                { type: 'HospitalityTimeline', id: postId },
            ],
        }),

        /** POST /api/v1/hospitality/timeline/comments/{commentId}/like — Like a comment or reply */
        likeTimelineComment: builder.mutation<
            TimelineCommentLikeResponse,
            { commentId: string; postId: string; parentCommentId?: string }
        >({
            query: ({ commentId }) => ({
                url: `/api/v1/hospitality/timeline/comments/${commentId}/like`,
                method: 'POST',
            }),
            invalidatesTags: (_result, _error, { commentId, postId, parentCommentId }) => [
                { type: 'HospitalityTimelineComment', id: commentId },
                { type: 'HospitalityTimelineComment', id: `POST_${postId}` },
                ...(parentCommentId
                    ? [{ type: 'HospitalityTimelineComment' as const, id: `REPLIES_${parentCommentId}` }]
                    : []),
            ],
        }),

        /** DELETE /api/v1/hospitality/timeline/comments/{commentId}/like — Unlike a comment or reply */
        unlikeTimelineComment: builder.mutation<
            TimelineCommentLikeResponse,
            { commentId: string; postId: string; parentCommentId?: string }
        >({
            query: ({ commentId }) => ({
                url: `/api/v1/hospitality/timeline/comments/${commentId}/like`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, { commentId, postId, parentCommentId }) => [
                { type: 'HospitalityTimelineComment', id: commentId },
                { type: 'HospitalityTimelineComment', id: `POST_${postId}` },
                ...(parentCommentId
                    ? [{ type: 'HospitalityTimelineComment' as const, id: `REPLIES_${parentCommentId}` }]
                    : []),
            ],
        }),
    }),
});

export const {
    useGetTimelineModulesQuery,
    useGetTimelineFeedQuery,
    useCreateTimelinePostMutation,
    useGetTimelinePostByIdQuery,
    useGetRelatedTimelinePostsQuery,
    useLikeTimelinePostMutation,
    useUnlikeTimelinePostMutation,
    useGetTimelineCommentsQuery,
    useAddTimelineCommentMutation,
    useGetTimelineCommentRepliesQuery,
    useAddTimelineCommentReplyMutation,
    useLikeTimelineCommentMutation,
    useUnlikeTimelineCommentMutation,
} = hospitalityTimelineApi;
