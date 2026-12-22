// ─── Hospitality & Tours Blog Types ───────────────────────────────────────────

import type { HospitalityTimelineAuthor } from './timeline.types';

export type HTBlogStatus = 'published' | 'scheduled' | 'draft';
export type HTBlogVisibility = 'public' | 'private';

/** Exact backend category slugs from GET /api/v1/hospitality/blogs/categories */
export type HospitalityBlogCategorySlug =
    | 'festival'
    | 'destination'
    | 'park'
    | 'hotel'
    | 'arts-culture';

export interface HospitalityBlogCategoryInfo {
    slug: HospitalityBlogCategorySlug;
    name: string;
    fullName: string;
}

export interface HospitalityBlogCategoryCount extends HospitalityBlogCategoryInfo {
    blogsCount: number;
}

export interface HospitalityBlogPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface HospitalityBlogTakenDown {
    at: string;
    reason: string | null;
}

export interface HospitalityBlogAuthorProfile {
    id: string;
    name: string;
    businessName: string | null;
    imgUrl: string | null;
    storiesCount: number;
    followersCount: number;
    followedByMe: boolean;
    isMe: boolean;
}

export interface HospitalityBlogCard {
    id: string;
    slug: string;
    url: string;
    title: string;
    summary: string | null;
    coverImageUrl: string | null;
    category: HospitalityBlogCategoryInfo | null;
    location: string | null;
    tags: string[];
    wordCount: number;
    readingMinutes: number;
    viewsCount: number;
    likesCount: number;
    commentsCount: number;
    publishedAt: string | null;
    author: HospitalityTimelineAuthor;
    likedByMe: boolean;
    savedByMe: boolean;
}

export interface HospitalityMyBlogCard {
    id: string;
    slug: string;
    url: string;
    title: string;
    summary: string | null;
    coverImageUrl: string | null;
    category: HospitalityBlogCategoryInfo | null;
    location: string | null;
    tags: string[];
    wordCount: number;
    readingMinutes: number;
    viewsCount: number;
    likesCount: number;
    commentsCount: number;
    publishedAt: string | null;
    status: HTBlogStatus;
    visibility: HTBlogVisibility;
    publishAt: string | null;
    emailWhenLive: boolean;
    savesCount: number;
    helpfulCount: number;
    notHelpfulCount: number;
    takenDown: HospitalityBlogTakenDown | null;
    createdAt: string;
    editedAt: string;
}

export interface HospitalityBlogDetail {
    id: string;
    slug: string;
    url: string;
    title: string;
    summary: string | null;
    content: string | null;
    coverImageUrl: string | null;
    category: HospitalityBlogCategoryInfo | null;
    location: string | null;
    tags: string[];
    wordCount: number;
    readingMinutes: number;
    viewsCount: number;
    likesCount: number;
    commentsCount: number;
    publishedAt: string | null;
    author: HospitalityBlogAuthorProfile;
    isMine: boolean;
    likedByMe: boolean;
    savedByMe: boolean;
    myRating: boolean | null;
    // Owner-only fields (present when isMine is true)
    status?: HTBlogStatus;
    visibility?: HTBlogVisibility;
    publishAt?: string | null;
    emailWhenLive?: boolean;
    savesCount?: number;
    helpfulCount?: number;
    notHelpfulCount?: number;
    takenDown?: HospitalityBlogTakenDown | null;
    editedAt?: string;
}

export interface HospitalityBlogStats {
    total: number;
    createdThisMonth: number;
    published: number;
    publishedViews: number;
    scheduled: number;
    nextPublishAt: string | null;
    drafts: number;
    lastDraftEditedAt: string | null;
    totalViews: number;
    viewsThisMonth: number;
    viewsChangePercent: number | null;
}

export interface HospitalityBlogCommentAuthor {
    id: string;
    name: string;
    imgUrl: string | null;
    isBlogAuthor: boolean;
}

export interface HospitalityBlogReply {
    id: string;
    parentId: string;
    replyTo: { id: string; name: string } | null;
    content: string;
    likesCount: number;
    likedByMe: boolean;
    canDelete: boolean;
    createdAt: string;
    author: HospitalityBlogCommentAuthor;
}

export interface HospitalityBlogComment {
    id: string;
    content: string;
    likesCount: number;
    likedByMe: boolean;
    canDelete: boolean;
    repliesCount: number;
    replies: HospitalityBlogReply[];
    createdAt: string;
    author: HospitalityBlogCommentAuthor;
}

// ─── Request DTOs & Query Params ──────────────────────────────────────────────

export interface CreateHospitalityBlogDto {
    title: string;
    category?: HospitalityBlogCategorySlug | null;
    location?: string | null;
    summary?: string | null;
    content?: string | null;
    coverImageUrl?: string | null;
    tags?: string[];
    visibility?: HTBlogVisibility;
    status?: HTBlogStatus;
    publishAt?: string | null;
    emailWhenLive?: boolean;
}

export interface UpdateHospitalityBlogDto {
    title?: string;
    category?: HospitalityBlogCategorySlug | null;
    location?: string | null;
    summary?: string | null;
    content?: string | null;
    coverImageUrl?: string | null;
    tags?: string[];
    visibility?: HTBlogVisibility;
    status?: HTBlogStatus;
    publishAt?: string | null;
    emailWhenLive?: boolean;
}

export type PublicBlogsSort = 'newest' | 'oldest' | 'most_viewed' | 'most_liked';
export type MyBlogsSort = 'newest' | 'oldest' | 'last_edited' | 'most_viewed';
export type BlogCommentsSort = 'newest' | 'oldest' | 'top';

export interface GetHospitalityBlogsParams {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    tag?: string;
    location?: string;
    authorId?: string;
    following?: boolean;
    sort?: PublicBlogsSort;
}

export interface GetMyHospitalityBlogsParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: HTBlogStatus;
    sort?: MyBlogsSort;
}

export interface GetSavedHospitalityBlogsParams {
    page?: number;
    limit?: number;
}

export interface GetHospitalityBlogCommentsParams {
    blogId: string;
    page?: number;
    limit?: number;
    sort?: BlogCommentsSort;
}

export interface GetHospitalityBlogRepliesParams {
    commentId: string;
    page?: number;
    limit?: number;
}

// ─── API Response Envelopes ───────────────────────────────────────────────────

export interface HospitalityBlogListResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityBlogCard[];
    pagination: HospitalityBlogPagination;
}

export interface HospitalityMyBlogListResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityMyBlogCard[];
    pagination: HospitalityBlogPagination;
}

export interface HospitalityBlogCategoriesResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityBlogCategoryCount[];
}

export interface HospitalityBlogStatsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityBlogStats;
}

export interface HospitalityBlogAuthorResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityBlogAuthorProfile;
}

export interface HospitalityBlogDetailResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityBlogDetail;
}

export interface HospitalityBlogRelatedResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityBlogCard[];
}

export interface HospitalityBlogFollowResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        authorId: string;
        followedByMe: boolean;
        followersCount: number;
    };
}

export interface HospitalityBlogViewResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        blogId: string;
        counted: boolean;
        viewsCount: number;
    };
}

export interface HospitalityBlogLikeResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        blogId: string;
        likedByMe: boolean;
        likesCount: number;
    };
}

export interface HospitalityBlogSaveResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        blogId: string;
        savedByMe: boolean;
    };
}

export interface HospitalityBlogRatingResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        blogId: string;
        myRating: boolean | null;
    };
}

export interface HospitalityBlogDeleteResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: { id: string } | null;
}

export interface HospitalityBlogCommentsResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityBlogComment[];
    commentsCount: number;
    pagination: HospitalityBlogPagination;
}

export interface HospitalityBlogCommentMutationResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityBlogComment;
    commentsCount: number;
}

export interface HospitalityBlogRepliesResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityBlogReply[];
    pagination: HospitalityBlogPagination;
}

export interface HospitalityBlogReplyMutationResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: HospitalityBlogReply;
    commentsCount: number;
}

export interface HospitalityBlogCommentLikeResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        commentId: string;
        likedByMe: boolean;
        likesCount: number;
    };
}

export interface HospitalityBlogCommentDeleteResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: { id: string };
    commentsCount: number;
}

// ─── Shared UI View Models (used by BlogDetailView, BlogStoryCard, BlogStoryRow)

export interface HTBlogSection {
    id: string;
    heading: string;
    paragraphs: string[];
    image?: {
        url: string;
        caption?: string;
    };
    imagePair?: Array<{
        url: string;
        caption?: string;
    }>;
    quote?: {
        text: string;
        attribution?: string;
    };
    checklist?: string[];
    tip?: {
        title: string;
        body: string;
    };
}

export interface HTBlogCommentReply {
    id: string;
    authorName: string;
    authorInitials: string;
    authorAvatar?: string | null;
    isAuthor?: boolean;
    replyToName?: string | null;
    createdAtLabel: string;
    body: string;
    likes: number;
    likedByMe?: boolean;
    canDelete?: boolean;
}

export interface HTBlogComment {
    id: string;
    authorName: string;
    authorInitials: string;
    authorAvatar?: string | null;
    isAuthor?: boolean;
    createdAtLabel: string;
    body: string;
    likes: number;
    likedByMe?: boolean;
    canDelete?: boolean;
    repliesCount?: number;
    replies: HTBlogCommentReply[];
}

export interface HTBlogFeaturedListing {
    id?: string;
    badge: string;
    title: string;
    dateLabel: string;
    location: string;
    priceLabel: string;
    image: string;
    ctaPath: string;
    ctaLabel?: string;
}

export interface HTBlogPost {
    id: string;
    slug: string;
    shareUrl?: string;
    title: string;
    summary: string;
    category: string;
    categorySlug?: HospitalityBlogCategorySlug | null;
    location?: string;
    coverImage: string;
    body: string;
    /** Sanitized HTML from live Hospitality Blogs API */
    contentHtml?: string | null;
    sections?: HTBlogSection[];
    tags: string[];
    status: HTBlogStatus;
    visibility: HTBlogVisibility;
    authorId?: string;
    authorName: string;
    authorRole: string;
    authorBio: string;
    authorInitials: string;
    authorAvatar?: string | null;
    authorStoriesCount?: number;
    authorFollowersCount?: number;
    authorFollowedByMe?: boolean;
    isMine?: boolean;
    publishedAt?: string;
    scheduledAt?: string;
    updatedAt: string;
    createdAt: string;
    emailWhenLive?: boolean;
    wordCount?: number;
    readingMinutes?: number;
    views: number;
    likes: number;
    likedByMe?: boolean;
    savedByMe?: boolean;
    myRating?: boolean | null;
    commentsCount?: number;
    helpfulYes: number;
    helpfulNo: number;
    takenDown?: HospitalityBlogTakenDown | null;
    comments: HTBlogComment[];
    featuredListing?: HTBlogFeaturedListing;
}

export interface CreateOrUpdateBlogInput {
    title: string;
    summary: string;
    category: string;
    location?: string;
    coverImage: string;
    body: string;
    tags: string[];
    status: HTBlogStatus;
    visibility: HTBlogVisibility;
    scheduledAt?: string;
    emailWhenLive?: boolean;
    authorName?: string;
    authorRole?: string;
}

export const HT_BLOG_CATEGORY_OPTIONS: Array<{
    slug: HospitalityBlogCategorySlug;
    name: string;
    fullName: string;
}> = [
    { slug: 'festival', name: 'Festival', fullName: 'Events & Festivals' },
    { slug: 'destination', name: 'Destination', fullName: 'Cities & Destinations' },
    { slug: 'park', name: 'Park', fullName: 'Parks & Nature' },
    { slug: 'hotel', name: 'Hotel', fullName: 'Hotels & Resorts' },
    { slug: 'arts-culture', name: 'Arts & Culture', fullName: 'Arts & Culture' },
];
