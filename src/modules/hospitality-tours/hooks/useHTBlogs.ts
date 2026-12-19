import { useCallback, useEffect, useState } from 'react';
import type {
    CreateOrUpdateBlogInput,
    HTBlogComment,
    HTBlogCommentReply,
    HTBlogPost,
} from '../types/blogs.types';
import { LANDING_NEWS_BLOGS, SEED_HT_BLOGS } from '../data/htBlogsData';

const STORAGE_KEY = 'kadamora_ht_blogs_v1';
const CHANGE_EVENT = 'kadamora-ht-blogs-updated';

function readStoredBlogs(): HTBlogPost[] {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_HT_BLOGS));
            return SEED_HT_BLOGS;
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? (parsed as HTBlogPost[]) : SEED_HT_BLOGS;
    } catch {
        return SEED_HT_BLOGS;
    }
}

function writeStoredBlogs(blogs: HTBlogPost[]): void {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(blogs));
    } catch {
        // Ignore storage quota errors in private mode
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

function toSlug(title: string): string {
    const base = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 60);
    return `${base || 'story'}-${Date.now().toString(36)}`;
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase() || 'KM';
}

/**
 * Shared reactive store for Hospitality & Tours blog stories.
 * Synchronizes dashboard creation/editing/scheduling/deletion with public blog views.
 */
export function useHTBlogs() {
    const [blogs, setBlogs] = useState<HTBlogPost[]>(() => readStoredBlogs());

    useEffect(() => {
        const handleSync = () => setBlogs(readStoredBlogs());
        window.addEventListener(CHANGE_EVENT, handleSync);
        window.addEventListener('storage', handleSync);
        return () => {
            window.removeEventListener(CHANGE_EVENT, handleSync);
            window.removeEventListener('storage', handleSync);
        };
    }, []);

    const getBlogById = useCallback(
        (idOrSlug: string): HTBlogPost | undefined => {
            const fromStore = blogs.find((b) => b.id === idOrSlug || b.slug === idOrSlug);
            if (fromStore) return fromStore;
            return LANDING_NEWS_BLOGS.find((b) => b.id === idOrSlug || b.slug === idOrSlug);
        },
        [blogs],
    );

    const createBlog = useCallback((input: CreateOrUpdateBlogInput): HTBlogPost => {
        const now = new Date().toISOString();
        const slug = toSlug(input.title);
        const authorName = input.authorName?.trim() || 'Kadamora Host';
        const nextPost: HTBlogPost = {
            id: slug,
            slug,
            title: input.title.trim(),
            summary: input.summary.trim(),
            category: input.category,
            location: input.location?.trim() || undefined,
            coverImage: input.coverImage || '/assets/images/ht_hero_slide_1.jpg',
            body: input.body.trim(),
            tags: input.tags,
            status: input.status,
            visibility: input.visibility,
            authorName,
            authorRole: input.authorRole || 'Hospitality Partner',
            authorBio:
                'Verified Kadamora Hospitality & Tours partner sharing travel tips, event guides, and behind-the-scenes stories.',
            authorInitials: getInitials(authorName),
            publishedAt: input.status === 'published' ? now : undefined,
            scheduledAt: input.status === 'scheduled' ? input.scheduledAt : undefined,
            emailWhenLive: input.emailWhenLive,
            updatedAt: now,
            createdAt: now,
            views: 0,
            likes: 0,
            helpfulYes: 0,
            helpfulNo: 0,
            comments: [],
        };

        const updated = [nextPost, ...readStoredBlogs()];
        writeStoredBlogs(updated);
        setBlogs(updated);
        return nextPost;
    }, []);

    const updateBlog = useCallback(
        (id: string, input: Partial<CreateOrUpdateBlogInput>): HTBlogPost | null => {
            const current = readStoredBlogs();
            let updatedItem: HTBlogPost | null = null;
            const now = new Date().toISOString();

            const next = current.map((post) => {
                if (post.id !== id && post.slug !== id) return post;
                const nextStatus = input.status ?? post.status;
                updatedItem = {
                    ...post,
                    ...input,
                    title: input.title !== undefined ? input.title.trim() : post.title,
                    summary: input.summary !== undefined ? input.summary.trim() : post.summary,
                    body: input.body !== undefined ? input.body.trim() : post.body,
                    sections: input.body !== undefined ? undefined : post.sections,
                    publishedAt:
                        nextStatus === 'published'
                            ? post.publishedAt || now
                            : post.publishedAt,
                    scheduledAt:
                        nextStatus === 'scheduled'
                            ? input.scheduledAt ?? post.scheduledAt
                            : undefined,
                    updatedAt: now,
                };
                return updatedItem;
            });

            if (!updatedItem) return null;
            writeStoredBlogs(next);
            setBlogs(next);
            return updatedItem;
        },
        [],
    );

    const scheduleBlog = useCallback(
        (id: string, scheduledAtIso: string, emailWhenLive: boolean): HTBlogPost | null => {
            return updateBlog(id, {
                status: 'scheduled',
                scheduledAt: scheduledAtIso,
                emailWhenLive,
            });
        },
        [updateBlog],
    );

    const deleteBlog = useCallback((id: string) => {
        const next = readStoredBlogs().filter((p) => p.id !== id && p.slug !== id);
        writeStoredBlogs(next);
        setBlogs(next);
    }, []);

    const restoreExamples = useCallback(() => {
        writeStoredBlogs(SEED_HT_BLOGS);
        setBlogs(SEED_HT_BLOGS);
    }, []);

    const addComment = useCallback(
        (blogId: string, authorName: string, body: string, parentCommentId?: string) => {
            const current = readStoredBlogs();
            const idx = current.findIndex((p) => p.id === blogId || p.slug === blogId);
            if (idx === -1) return null;

            const initials = getInitials(authorName);
            const target = current[idx];

            let nextComments: HTBlogComment[];
            if (parentCommentId) {
                const newReply: HTBlogCommentReply = {
                    id: `r-${Date.now()}`,
                    authorName,
                    authorInitials: initials,
                    createdAtLabel: 'Just now',
                    body: body.trim(),
                    likes: 0,
                };
                nextComments = target.comments.map((c) =>
                    c.id === parentCommentId
                        ? { ...c, replies: [...c.replies, newReply] }
                        : c,
                );
            } else {
                const newComment: HTBlogComment = {
                    id: `c-${Date.now()}`,
                    authorName,
                    authorInitials: initials,
                    createdAtLabel: 'Just now',
                    body: body.trim(),
                    likes: 0,
                    replies: [],
                };
                nextComments = [newComment, ...target.comments];
            }

            const updatedPost: HTBlogPost = { ...target, comments: nextComments };
            const next = [...current];
            next[idx] = updatedPost;
            writeStoredBlogs(next);
            setBlogs(next);
            return updatedPost;
        },
        [],
    );

    const publishedPublicBlogs = blogs.filter(
        (b) => b.status === 'published' && b.visibility === 'public',
    );

    return {
        blogs,
        publishedPublicBlogs,
        getBlogById,
        createBlog,
        updateBlog,
        scheduleBlog,
        deleteBlog,
        restoreExamples,
        addComment,
    };
}
