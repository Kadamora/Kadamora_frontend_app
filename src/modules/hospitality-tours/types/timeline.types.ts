// ─── Hospitality Timeline Types (from hospitality-api-endpoints.json) ─────────

export type HospitalityTimelineModuleValue =
    | 'events'
    | 'festival'
    | 'season'
    | 'documentary'
    | 'gist'
    | 'interview';

export interface HospitalityTimelineModuleOption {
    value: HospitalityTimelineModuleValue | string;
    label: string;
}

export interface HospitalityTimelinePagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface HospitalityTimelineAuthor {
    id: string;
    firstName?: string;
    lastName?: string;
    name?: string;
    businessName?: string;
    email?: string;
    imgUrl?: string | null;
    avatarUrl?: string | null;
}

export interface HospitalityTimelineThumbnail {
    url: string;
    type?: 'image' | 'video' | 'youtube' | string;
    duration?: string | number | null;
}

export interface HospitalityTimelineMediaObject {
    url: string;
    type?: 'image' | 'video' | string;
    mimeType?: string;
    duration?: string | number | null;
    durationSeconds?: number;
}

/** Feed card & related post item (`HospitalityTimelinePostCard`) */
export interface HospitalityTimelinePostCard {
    id: string;
    title: string;
    module: HospitalityTimelineModuleValue | string;
    moduleLabel?: string;
    thumbnail?: HospitalityTimelineThumbnail | null;
    thumbnailUrl?: string | null;
    coverPhotoUrl?: string | null;
    mediaUrls?: string[];
    media?: HospitalityTimelineMediaObject[];
    youtubeUrl?: string | null;
    excerpt?: string | null;
    content?: string | null;
    author?: HospitalityTimelineAuthor | null;
    viewsCount: number;
    likesCount: number;
    commentsCount: number;
    likedByMe?: boolean;
    durationLabel?: string | null;
    createdAt: string;
    updatedAt?: string;
}

/** Full post detail (`HospitalityTimelinePost`) */
export interface HospitalityTimelinePost extends HospitalityTimelinePostCard {
    content: string;
    likedByMe: boolean;
}

/** Comment or reply item (`HospitalityTimelineComment`) */
export interface HospitalityTimelineComment {
    id: string;
    postId?: string;
    parentId?: string | null;
    content?: string;
    body?: string;
    text?: string;
    author?: HospitalityTimelineAuthor | null;
    user?: HospitalityTimelineAuthor | null;
    likesCount: number;
    likedByMe: boolean;
    repliesCount?: number;
    createdAt: string;
    updatedAt?: string;
}

// ─── Query Parameters & Request Payloads ──────────────────────────────────────

export interface GetTimelineFeedParams {
    module?: HospitalityTimelineModuleValue | string;
    search?: string;
    mine?: boolean;
    page?: number;
    limit?: number;
}

export interface CreateTimelinePostPayload {
    title: string;
    module: HospitalityTimelineModuleValue | string;
    content: string;
    mediaUrls?: string[];
    youtubeUrl?: string;
}

export interface GetRelatedTimelinePostsParams {
    id: string;
    limit?: number;
}

export interface GetTimelineCommentsParams {
    postId: string;
    page?: number;
    limit?: number;
}

export interface CreateTimelineCommentPayload {
    content: string;
}

export interface GetCommentRepliesParams {
    commentId: string;
    page?: number;
    limit?: number;
}

// ─── API Response Envelopes ───────────────────────────────────────────────────

export interface TimelineModulesResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityTimelineModuleOption[];
}

export interface TimelineFeedResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityTimelinePostCard[];
    pagination?: HospitalityTimelinePagination;
}

export interface TimelinePostDetailResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityTimelinePost;
}

export interface RelatedTimelinePostsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityTimelinePostCard[];
}

export interface TimelinePostLikeResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        postId: string;
        likedByMe: boolean;
        likesCount: number;
    };
}

export interface TimelineCommentsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityTimelineComment[];
    commentsCount: number;
    pagination?: HospitalityTimelinePagination;
}

export interface CreateTimelineCommentResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityTimelineComment;
    commentsCount?: number;
}

export interface TimelineCommentRepliesResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityTimelineComment[];
    pagination?: HospitalityTimelinePagination;
}

export interface CreateTimelineReplyResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityTimelineComment;
}

export interface TimelineCommentLikeResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        commentId: string;
        likedByMe: boolean;
        likesCount: number;
    };
}
