import { baseApi } from '@shared/api/baseApi';
import type {
    CreateHospitalityBlogDto,
    GetHospitalityBlogCommentsParams,
    GetHospitalityBlogRepliesParams,
    GetHospitalityBlogsParams,
    GetMyHospitalityBlogsParams,
    GetSavedHospitalityBlogsParams,
    HospitalityBlogAuthorResponse,
    HospitalityBlogCategoriesResponse,
    HospitalityBlogCommentDeleteResponse,
    HospitalityBlogCommentLikeResponse,
    HospitalityBlogCommentMutationResponse,
    HospitalityBlogCommentsResponse,
    HospitalityBlogDeleteResponse,
    HospitalityBlogDetailResponse,
    HospitalityBlogFollowResponse,
    HospitalityBlogLikeResponse,
    HospitalityBlogListResponse,
    HospitalityBlogRatingResponse,
    HospitalityBlogRelatedResponse,
    HospitalityBlogRepliesResponse,
    HospitalityBlogReplyMutationResponse,
    HospitalityBlogSaveResponse,
    HospitalityBlogStatsResponse,
    HospitalityBlogViewResponse,
    HospitalityMyBlogListResponse,
    UpdateHospitalityBlogDto,
} from '../types/blogs.types';

const VISITOR_ID_STORAGE_KEY = 'kadamora_blog_visitor_id';

/**
 * Generates or retrieves a persisted anonymous visitor ID matching
 * the backend pattern `^[A-Za-z0-9_-]{8,100}$` for deduplicated blog views.
 */
export function getOrCreateBlogVisitorId(): string {
    try {
        const existing = localStorage.getItem(VISITOR_ID_STORAGE_KEY);
        if (existing && /^[A-Za-z0-9_-]{8,100}$/.test(existing)) {
            return existing;
        }
        const generated =
            typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
                ? crypto.randomUUID()
                : `v_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
        localStorage.setItem(VISITOR_ID_STORAGE_KEY, generated);
        return generated;
    } catch {
        return `v_${Date.now()}_guest`;
    }
}

export const hospitalityBlogsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /** GET /api/v1/hospitality/blogs — Public blog listing */
        getHospitalityBlogs: builder.query<
            HospitalityBlogListResponse,
            GetHospitalityBlogsParams | void
        >({
            query: (params) => {
                const queryParams: Record<string, string | number | boolean> = {};
                if (params?.page) queryParams.page = params.page;
                if (params?.limit) queryParams.limit = params.limit;
                if (params?.search && params.search.trim().length >= 2) {
                    queryParams.search = params.search.trim().slice(0, 100);
                }
                if (params?.category) queryParams.category = params.category;
                if (params?.tag) queryParams.tag = params.tag;
                if (params?.location) queryParams.location = params.location;
                if (params?.authorId) queryParams.authorId = params.authorId;
                if (params?.following) queryParams.following = true;
                if (params?.sort) queryParams.sort = params.sort;

                return {
                    url: '/api/v1/hospitality/blogs',
                    method: 'GET',
                    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
                };
            },
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map((b) => ({
                              type: 'HospitalityBlog' as const,
                              id: b.id,
                          })),
                          { type: 'HospitalityBlog', id: 'PUBLIC_LIST' },
                      ]
                    : [{ type: 'HospitalityBlog', id: 'PUBLIC_LIST' }],
        }),

        /** POST /api/v1/hospitality/blogs — Create a blog (any logged-in user) */
        createHospitalityBlog: builder.mutation<
            HospitalityBlogDetailResponse,
            CreateHospitalityBlogDto
        >({
            query: (body) => ({
                url: '/api/v1/hospitality/blogs',
                method: 'POST',
                body,
            }),
            invalidatesTags: [
                { type: 'HospitalityBlog', id: 'PUBLIC_LIST' },
                { type: 'HospitalityBlog', id: 'MY_LIST' },
                { type: 'HospitalityBlog', id: 'MY_STATS' },
                { type: 'HospitalityBlog', id: 'CATEGORIES' },
            ],
        }),

        /** GET /api/v1/hospitality/blogs/categories — Category slugs & counts */
        getHospitalityBlogCategories: builder.query<HospitalityBlogCategoriesResponse, void>({
            query: () => ({
                url: '/api/v1/hospitality/blogs/categories',
                method: 'GET',
            }),
            providesTags: [{ type: 'HospitalityBlog', id: 'CATEGORIES' }],
        }),

        /** GET /api/v1/hospitality/blogs/mine — Caller's own blogs */
        getMyHospitalityBlogs: builder.query<
            HospitalityMyBlogListResponse,
            GetMyHospitalityBlogsParams | void
        >({
            query: (params) => {
                const queryParams: Record<string, string | number> = {};
                if (params?.page) queryParams.page = params.page;
                if (params?.limit) queryParams.limit = params.limit;
                if (params?.search && params.search.trim().length >= 2) {
                    queryParams.search = params.search.trim().slice(0, 100);
                }
                if (params?.status) queryParams.status = params.status;
                if (params?.sort) queryParams.sort = params.sort;

                return {
                    url: '/api/v1/hospitality/blogs/mine',
                    method: 'GET',
                    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
                };
            },
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map((b) => ({
                              type: 'HospitalityBlog' as const,
                              id: b.id,
                          })),
                          { type: 'HospitalityBlog', id: 'MY_LIST' },
                      ]
                    : [{ type: 'HospitalityBlog', id: 'MY_LIST' }],
        }),

        /** GET /api/v1/hospitality/blogs/mine/stats — Dashboard stats */
        getMyHospitalityBlogStats: builder.query<HospitalityBlogStatsResponse, void>({
            query: () => ({
                url: '/api/v1/hospitality/blogs/mine/stats',
                method: 'GET',
            }),
            providesTags: [{ type: 'HospitalityBlog', id: 'MY_STATS' }],
        }),

        /** GET /api/v1/hospitality/blogs/saved — Caller's saved blogs */
        getSavedHospitalityBlogs: builder.query<
            HospitalityBlogListResponse,
            GetSavedHospitalityBlogsParams | void
        >({
            query: (params) => {
                const queryParams: Record<string, number> = {};
                if (params?.page) queryParams.page = params.page;
                if (params?.limit) queryParams.limit = params.limit;

                return {
                    url: '/api/v1/hospitality/blogs/saved',
                    method: 'GET',
                    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
                };
            },
            providesTags: [{ type: 'HospitalityBlog', id: 'SAVED_LIST' }],
        }),

        /** GET /api/v1/hospitality/blogs/authors/{authorId} — Author profile */
        getHospitalityBlogAuthor: builder.query<HospitalityBlogAuthorResponse, string>({
            query: (authorId) => ({
                url: `/api/v1/hospitality/blogs/authors/${encodeURIComponent(authorId)}`,
                method: 'GET',
            }),
            providesTags: (_result, _err, authorId) => [
                { type: 'HospitalityBlog', id: `AUTHOR_${authorId}` },
            ],
        }),

        /** POST /api/v1/hospitality/blogs/authors/{authorId}/follow */
        followHospitalityBlogAuthor: builder.mutation<HospitalityBlogFollowResponse, string>({
            query: (authorId) => ({
                url: `/api/v1/hospitality/blogs/authors/${encodeURIComponent(authorId)}/follow`,
                method: 'POST',
            }),
            invalidatesTags: (_result, _err, authorId) => [
                { type: 'HospitalityBlog', id: `AUTHOR_${authorId}` },
                { type: 'HospitalityBlog', id: 'PUBLIC_LIST' },
            ],
        }),

        /** DELETE /api/v1/hospitality/blogs/authors/{authorId}/follow */
        unfollowHospitalityBlogAuthor: builder.mutation<HospitalityBlogFollowResponse, string>({
            query: (authorId) => ({
                url: `/api/v1/hospitality/blogs/authors/${encodeURIComponent(authorId)}/follow`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _err, authorId) => [
                { type: 'HospitalityBlog', id: `AUTHOR_${authorId}` },
                { type: 'HospitalityBlog', id: 'PUBLIC_LIST' },
            ],
        }),

        /** GET /api/v1/hospitality/blogs/{id} — Single blog by slug or UUID */
        getHospitalityBlogById: builder.query<HospitalityBlogDetailResponse, string>({
            query: (idOrSlug) => ({
                url: `/api/v1/hospitality/blogs/${encodeURIComponent(idOrSlug)}`,
                method: 'GET',
            }),
            providesTags: (result, _err, idOrSlug) => [
                { type: 'HospitalityBlog', id: idOrSlug },
                ...(result?.data?.id
                    ? [{ type: 'HospitalityBlog' as const, id: result.data.id }]
                    : []),
                ...(result?.data?.slug
                    ? [{ type: 'HospitalityBlog' as const, id: result.data.slug }]
                    : []),
            ],
        }),

        /** PATCH /api/v1/hospitality/blogs/{id} — Edit blog (author only, UUID) */
        updateHospitalityBlog: builder.mutation<
            HospitalityBlogDetailResponse,
            { id: string; body: UpdateHospitalityBlogDto }
        >({
            query: ({ id, body }) => ({
                url: `/api/v1/hospitality/blogs/${encodeURIComponent(id)}`,
                method: 'PATCH',
                body,
            }),
            invalidatesTags: (result, _err, { id }) => [
                { type: 'HospitalityBlog', id },
                ...(result?.data?.slug
                    ? [{ type: 'HospitalityBlog' as const, id: result.data.slug }]
                    : []),
                { type: 'HospitalityBlog', id: 'PUBLIC_LIST' },
                { type: 'HospitalityBlog', id: 'MY_LIST' },
                { type: 'HospitalityBlog', id: 'MY_STATS' },
                { type: 'HospitalityBlog', id: 'CATEGORIES' },
            ],
        }),

        /** DELETE /api/v1/hospitality/blogs/{id} — Delete blog (author only, UUID) */
        deleteHospitalityBlog: builder.mutation<HospitalityBlogDeleteResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/blogs/${encodeURIComponent(id)}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _err, id) => [
                { type: 'HospitalityBlog', id },
                { type: 'HospitalityBlog', id: 'PUBLIC_LIST' },
                { type: 'HospitalityBlog', id: 'MY_LIST' },
                { type: 'HospitalityBlog', id: 'MY_STATS' },
                { type: 'HospitalityBlog', id: 'SAVED_LIST' },
                { type: 'HospitalityBlog', id: 'CATEGORIES' },
            ],
        }),

        /** GET /api/v1/hospitality/blogs/{id}/related — Related stories */
        getRelatedHospitalityBlogs: builder.query<
            HospitalityBlogRelatedResponse,
            { id: string; limit?: number }
        >({
            query: ({ id, limit = 3 }) => ({
                url: `/api/v1/hospitality/blogs/${encodeURIComponent(id)}/related`,
                method: 'GET',
                params: { limit },
            }),
        }),

        /** POST /api/v1/hospitality/blogs/{id}/view — Count a unique view (UUID) */
        recordHospitalityBlogView: builder.mutation<HospitalityBlogViewResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/blogs/${encodeURIComponent(id)}/view`,
                method: 'POST',
                headers: {
                    'X-Visitor-Id': getOrCreateBlogVisitorId(),
                },
            }),
        }),

        /** POST /api/v1/hospitality/blogs/{id}/like */
        likeHospitalityBlog: builder.mutation<HospitalityBlogLikeResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/blogs/${encodeURIComponent(id)}/like`,
                method: 'POST',
            }),
            invalidatesTags: (_result, _err, id) => [
                { type: 'HospitalityBlog', id },
                { type: 'HospitalityBlog', id: 'PUBLIC_LIST' },
            ],
        }),

        /** DELETE /api/v1/hospitality/blogs/{id}/like */
        unlikeHospitalityBlog: builder.mutation<HospitalityBlogLikeResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/blogs/${encodeURIComponent(id)}/like`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _err, id) => [
                { type: 'HospitalityBlog', id },
                { type: 'HospitalityBlog', id: 'PUBLIC_LIST' },
            ],
        }),

        /** POST /api/v1/hospitality/blogs/{id}/save */
        saveHospitalityBlog: builder.mutation<HospitalityBlogSaveResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/blogs/${encodeURIComponent(id)}/save`,
                method: 'POST',
            }),
            invalidatesTags: (_result, _err, id) => [
                { type: 'HospitalityBlog', id },
                { type: 'HospitalityBlog', id: 'SAVED_LIST' },
                { type: 'HospitalityBlog', id: 'PUBLIC_LIST' },
            ],
        }),

        /** DELETE /api/v1/hospitality/blogs/{id}/save */
        unsaveHospitalityBlog: builder.mutation<HospitalityBlogSaveResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/blogs/${encodeURIComponent(id)}/save`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _err, id) => [
                { type: 'HospitalityBlog', id },
                { type: 'HospitalityBlog', id: 'SAVED_LIST' },
                { type: 'HospitalityBlog', id: 'PUBLIC_LIST' },
            ],
        }),

        /** PUT /api/v1/hospitality/blogs/{id}/rating */
        rateHospitalityBlog: builder.mutation<
            HospitalityBlogRatingResponse,
            { id: string; helpful: boolean }
        >({
            query: ({ id, helpful }) => ({
                url: `/api/v1/hospitality/blogs/${encodeURIComponent(id)}/rating`,
                method: 'PUT',
                body: { helpful },
            }),
            invalidatesTags: (_result, _err, { id }) => [{ type: 'HospitalityBlog', id }],
        }),

        /** DELETE /api/v1/hospitality/blogs/{id}/rating */
        removeHospitalityBlogRating: builder.mutation<HospitalityBlogRatingResponse, string>({
            query: (id) => ({
                url: `/api/v1/hospitality/blogs/${encodeURIComponent(id)}/rating`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _err, id) => [{ type: 'HospitalityBlog', id }],
        }),

        /** GET /api/v1/hospitality/blogs/{id}/comments */
        getHospitalityBlogComments: builder.query<
            HospitalityBlogCommentsResponse,
            GetHospitalityBlogCommentsParams
        >({
            query: ({ blogId, page, limit, sort }) => {
                const queryParams: Record<string, string | number> = {};
                if (page) queryParams.page = page;
                if (limit) queryParams.limit = limit;
                if (sort) queryParams.sort = sort;

                return {
                    url: `/api/v1/hospitality/blogs/${encodeURIComponent(blogId)}/comments`,
                    method: 'GET',
                    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
                };
            },
            providesTags: (_result, _err, { blogId }) => [
                { type: 'HospitalityBlogComment', id: blogId },
            ],
        }),

        /** POST /api/v1/hospitality/blogs/{id}/comments */
        addHospitalityBlogComment: builder.mutation<
            HospitalityBlogCommentMutationResponse,
            { blogId: string; content: string }
        >({
            query: ({ blogId, content }) => ({
                url: `/api/v1/hospitality/blogs/${encodeURIComponent(blogId)}/comments`,
                method: 'POST',
                body: { content },
            }),
            invalidatesTags: (_result, _err, { blogId }) => [
                { type: 'HospitalityBlogComment', id: blogId },
                { type: 'HospitalityBlog', id: blogId },
            ],
        }),

        /** GET /api/v1/hospitality/blogs/comments/{commentId}/replies */
        getHospitalityBlogCommentReplies: builder.query<
            HospitalityBlogRepliesResponse,
            GetHospitalityBlogRepliesParams
        >({
            query: ({ commentId, page, limit }) => {
                const queryParams: Record<string, number> = {};
                if (page) queryParams.page = page;
                if (limit) queryParams.limit = limit;

                return {
                    url: `/api/v1/hospitality/blogs/comments/${encodeURIComponent(commentId)}/replies`,
                    method: 'GET',
                    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
                };
            },
            providesTags: (_result, _err, { commentId }) => [
                { type: 'HospitalityBlogComment', id: `REPLIES_${commentId}` },
            ],
        }),

        /** POST /api/v1/hospitality/blogs/comments/{commentId}/replies */
        replyToHospitalityBlogComment: builder.mutation<
            HospitalityBlogReplyMutationResponse,
            { commentId: string; blogId: string; content: string }
        >({
            query: ({ commentId, content }) => ({
                url: `/api/v1/hospitality/blogs/comments/${encodeURIComponent(commentId)}/replies`,
                method: 'POST',
                body: { content },
            }),
            invalidatesTags: (_result, _err, { commentId, blogId }) => [
                { type: 'HospitalityBlogComment', id: blogId },
                { type: 'HospitalityBlogComment', id: `REPLIES_${commentId}` },
            ],
        }),

        /** POST /api/v1/hospitality/blogs/comments/{commentId}/like */
        likeHospitalityBlogComment: builder.mutation<
            HospitalityBlogCommentLikeResponse,
            { commentId: string; blogId: string }
        >({
            query: ({ commentId }) => ({
                url: `/api/v1/hospitality/blogs/comments/${encodeURIComponent(commentId)}/like`,
                method: 'POST',
            }),
            invalidatesTags: (_result, _err, { blogId }) => [
                { type: 'HospitalityBlogComment', id: blogId },
            ],
        }),

        /** DELETE /api/v1/hospitality/blogs/comments/{commentId}/like */
        unlikeHospitalityBlogComment: builder.mutation<
            HospitalityBlogCommentLikeResponse,
            { commentId: string; blogId: string }
        >({
            query: ({ commentId }) => ({
                url: `/api/v1/hospitality/blogs/comments/${encodeURIComponent(commentId)}/like`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _err, { blogId }) => [
                { type: 'HospitalityBlogComment', id: blogId },
            ],
        }),

        /** DELETE /api/v1/hospitality/blogs/comments/{commentId} */
        deleteHospitalityBlogComment: builder.mutation<
            HospitalityBlogCommentDeleteResponse,
            { commentId: string; blogId: string }
        >({
            query: ({ commentId }) => ({
                url: `/api/v1/hospitality/blogs/comments/${encodeURIComponent(commentId)}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _err, { blogId }) => [
                { type: 'HospitalityBlogComment', id: blogId },
                { type: 'HospitalityBlog', id: blogId },
            ],
        }),
    }),
});

export const {
    useGetHospitalityBlogsQuery,
    useLazyGetHospitalityBlogsQuery,
    useCreateHospitalityBlogMutation,
    useGetHospitalityBlogCategoriesQuery,
    useGetMyHospitalityBlogsQuery,
    useGetMyHospitalityBlogStatsQuery,
    useGetSavedHospitalityBlogsQuery,
    useGetHospitalityBlogAuthorQuery,
    useFollowHospitalityBlogAuthorMutation,
    useUnfollowHospitalityBlogAuthorMutation,
    useGetHospitalityBlogByIdQuery,
    useUpdateHospitalityBlogMutation,
    useDeleteHospitalityBlogMutation,
    useGetRelatedHospitalityBlogsQuery,
    useRecordHospitalityBlogViewMutation,
    useLikeHospitalityBlogMutation,
    useUnlikeHospitalityBlogMutation,
    useSaveHospitalityBlogMutation,
    useUnsaveHospitalityBlogMutation,
    useRateHospitalityBlogMutation,
    useRemoveHospitalityBlogRatingMutation,
    useGetHospitalityBlogCommentsQuery,
    useAddHospitalityBlogCommentMutation,
    useGetHospitalityBlogCommentRepliesQuery,
    useLazyGetHospitalityBlogCommentRepliesQuery,
    useReplyToHospitalityBlogCommentMutation,
    useLikeHospitalityBlogCommentMutation,
    useUnlikeHospitalityBlogCommentMutation,
    useDeleteHospitalityBlogCommentMutation,
} = hospitalityBlogsApi;
