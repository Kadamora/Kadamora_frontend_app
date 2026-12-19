// ─── Hospitality & Tours Blog Types ───────────────────────────────────────────

export type HTBlogStatus = 'published' | 'scheduled' | 'draft';
export type HTBlogVisibility = 'public' | 'private';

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
    isAuthor?: boolean;
    createdAtLabel: string;
    body: string;
    likes: number;
}

export interface HTBlogComment {
    id: string;
    authorName: string;
    authorInitials: string;
    createdAtLabel: string;
    body: string;
    likes: number;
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
    title: string;
    summary: string;
    category: string;
    location?: string;
    coverImage: string;
    body: string;
    sections?: HTBlogSection[];
    tags: string[];
    status: HTBlogStatus;
    visibility: HTBlogVisibility;
    authorName: string;
    authorRole: string;
    authorBio: string;
    authorInitials: string;
    publishedAt?: string; // ISO string
    scheduledAt?: string; // ISO string
    updatedAt: string; // ISO string
    createdAt: string; // ISO string
    emailWhenLive?: boolean;
    views: number;
    likes: number;
    helpfulYes: number;
    helpfulNo: number;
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

export const HT_BLOG_CATEGORIES = [
    'Festivals',
    'Destinations',
    'Parks & Nature',
    'Hotels & Resorts',
    'Arts & Culture',
    'Travel Guides',
    'Food & Culture',
    'Real Estate & Lifestyle',
] as const;
