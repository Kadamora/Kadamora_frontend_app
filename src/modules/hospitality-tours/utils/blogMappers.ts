import type {
    HTBlogComment,
    HTBlogCommentReply,
    HTBlogPost,
    HospitalityBlogCard,
    HospitalityBlogCategorySlug,
    HospitalityBlogComment,
    HospitalityBlogDetail,
    HospitalityBlogReply,
    HospitalityMyBlogCard,
} from '../types/blogs.types';

const DEFAULT_BLOG_COVER = '/assets/images/ht_hero_slide_1.jpg';

export function getInitials(name?: string | null): string {
    const clean = (name || '').trim();
    if (!clean) return 'KH';
    return (
        clean
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() || '')
            .join('') || 'KH'
    );
}

export function formatRelativeTime(iso?: string | null): string {
    if (!iso) return 'Just now';
    const ts = new Date(iso).getTime();
    if (Number.isNaN(ts)) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} min${diffMin > 1 ? 's' : ''} ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return new Date(iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

/**
 * Builds an ISO-8601 date-time string with Nigeria's WAT (+01:00) offset,
 * e.g. `2026-12-24T09:00:00+01:00`, as required by POST/PATCH /hospitality/blogs.
 */
export function buildWatIsoDateTime(dateStr: string, timeStr: string): string {
    const cleanDate = dateStr.trim();
    const [hRaw = '09', mRaw = '00'] = (timeStr || '09:00').split(':');
    const hh = String(Math.min(23, Math.max(0, Number(hRaw) || 0))).padStart(2, '0');
    const mm = String(Math.min(59, Math.max(0, Number(mRaw) || 0))).padStart(2, '0');
    return `${cleanDate}T${hh}:${mm}:00+01:00`;
}

/**
 * Extracts YYYY-MM-DD and HH:mm in Africa/Lagos (WAT, UTC+1) from any ISO timestamp.
 */
export function parseIsoToWatParts(iso?: string | null): { date: string; time: string } | null {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    // Shift UTC ms by +1 hour for Africa/Lagos (no DST)
    const wat = new Date(d.getTime() + 60 * 60 * 1000);
    const y = wat.getUTCFullYear();
    const m = String(wat.getUTCMonth() + 1).padStart(2, '0');
    const day = String(wat.getUTCDate()).padStart(2, '0');
    const hh = String(wat.getUTCHours()).padStart(2, '0');
    const mm = String(wat.getUTCMinutes()).padStart(2, '0');
    return { date: `${y}-${m}-${day}`, time: `${hh}:${mm}` };
}

/**
 * Formats an ISO timestamp in Africa/Lagos (WAT) for scheduled banners/subtitles.
 */
export function formatWatDateTime(iso?: string | null): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    try {
        const datePart = d.toLocaleDateString('en-US', {
            timeZone: 'Africa/Lagos',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
        const timePart = d.toLocaleTimeString('en-US', {
            timeZone: 'Africa/Lagos',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
        return `${datePart} · ${timePart} WAT`;
    } catch {
        return d.toLocaleString('en-US');
    }
}

export function stripHtmlToText(html?: string | null): string {
    if (!html) return '';
    return html
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/\s+/g, ' ')
        .trim();
}

export function countEditorWords(text: string): number {
    const plain = stripHtmlToText(text);
    if (!plain) return 0;
    return plain.split(/\s+/).filter(Boolean).length;
}

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatInlineMarkdown(raw: string): string {
    let out = escapeHtml(raw);
    // Links: [label](https://...)
    out = out.replace(
        /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
    );
    // Bold: **text**
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Underline: __text__
    out = out.replace(/__([^_]+)__/g, '<u>$1</u>');
    // Italic: *text*
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return out;
}

/**
 * Converts lightweight editor markup into clean HTML accepted by the Hospitality
 * Blogs backend sanitizer. Never emits `data:` image URLs.
 */
export function editorTextToBlogHtml(raw: string): string {
    const trimmed = raw.trim();
    if (!trimmed) return '';

    // If user pasted already-structured HTML blocks, keep as-is
    if (/^<(p|h[2-4]|ul|ol|blockquote|figure|div|hr)\b/i.test(trimmed)) {
        return trimmed;
    }

    const lines = trimmed.split('\n');
    const htmlBlocks: string[] = [];
    let listItems: string[] = [];
    let paragraphLines: string[] = [];

    const flushParagraph = () => {
        if (paragraphLines.length > 0) {
            htmlBlocks.push(`<p>${paragraphLines.map(formatInlineMarkdown).join('<br />')}</p>`);
            paragraphLines = [];
        }
    };

    const flushList = () => {
        if (listItems.length > 0) {
            htmlBlocks.push(`<ul>${listItems.map((item) => `<li>${item}</li>`).join('')}</ul>`);
            listItems = [];
        }
    };

    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) {
            flushParagraph();
            flushList();
            continue;
        }

        // Heading: ## or ###
        if (line.startsWith('### ')) {
            flushParagraph();
            flushList();
            htmlBlocks.push(`<h3>${formatInlineMarkdown(line.slice(4).trim())}</h3>`);
            continue;
        }
        if (line.startsWith('## ')) {
            flushParagraph();
            flushList();
            htmlBlocks.push(`<h2>${formatInlineMarkdown(line.slice(3).trim())}</h2>`);
            continue;
        }

        // Image: ![caption](https://...)
        const imgMatch = line.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/);
        if (imgMatch) {
            flushParagraph();
            flushList();
            const alt = escapeHtml(imgMatch[1] || 'Story photo');
            const src = escapeHtml(imgMatch[2]);
            htmlBlocks.push(
                imgMatch[1]
                    ? `<figure><img src="${src}" alt="${alt}" /><figcaption>${alt}</figcaption></figure>`
                    : `<figure><img src="${src}" alt="Story photo" /></figure>`,
            );
            continue;
        }

        // Blockquote: > quote
        if (line.startsWith('> ')) {
            flushParagraph();
            flushList();
            htmlBlocks.push(`<blockquote><p>${formatInlineMarkdown(line.slice(2).trim())}</p></blockquote>`);
            continue;
        }

        // Bullet list item: - item or * item
        if (/^[-*]\s+/.test(line)) {
            flushParagraph();
            listItems.push(formatInlineMarkdown(line.replace(/^[-*]\s+/, '').trim()));
            continue;
        }

        flushList();
        paragraphLines.push(line);
    }

    flushParagraph();
    flushList();

    return htmlBlocks.join('\n');
}

/**
 * Converts sanitized HTML returned by GET /hospitality/blogs/:id back into
 * friendly editable text for the dashboard editor textarea.
 */
export function blogHtmlToEditorText(html?: string | null): string {
    if (!html) return '';
    if (!/<[a-z][\s\S]*>/i.test(html)) return html;

    if (typeof DOMParser === 'undefined') {
        return stripHtmlToText(html);
    }

    const doc = new DOMParser().parseFromString(html, 'text/html');

    const serializeInline = (node: Node): string => {
        if (node.nodeType === Node.TEXT_NODE) {
            return node.textContent || '';
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return '';
        const el = node as HTMLElement;
        const tag = el.tagName.toLowerCase();
        const inner = Array.from(el.childNodes).map(serializeInline).join('');

        if (tag === 'strong' || tag === 'b') return `**${inner}**`;
        if (tag === 'em' || tag === 'i') return `*${inner}*`;
        if (tag === 'u') return `__${inner}__`;
        if (tag === 'br') return '\n';
        if (tag === 'a') {
            const href = el.getAttribute('href') || '';
            return href ? `[${inner}](${href})` : inner;
        }
        if (tag === 'img') {
            const src = el.getAttribute('src') || '';
            const alt = el.getAttribute('alt') || 'Photo';
            return src ? `\n![${alt}](${src})\n` : '';
        }
        return inner;
    };

    const blocks: string[] = [];

    for (const node of Array.from(doc.body.childNodes)) {
        if (node.nodeType === Node.TEXT_NODE) {
            const txt = (node.textContent || '').trim();
            if (txt) blocks.push(txt);
            continue;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        const el = node as HTMLElement;
        const tag = el.tagName.toLowerCase();

        if (tag === 'h2') {
            blocks.push(`## ${serializeInline(el).trim()}`);
        } else if (tag === 'h3' || tag === 'h4') {
            blocks.push(`### ${serializeInline(el).trim()}`);
        } else if (tag === 'blockquote') {
            blocks.push(`> ${serializeInline(el).trim()}`);
        } else if (tag === 'ul' || tag === 'ol') {
            const items = Array.from(el.querySelectorAll('li'))
                .map((li) => `- ${serializeInline(li).trim()}`)
                .join('\n');
            if (items) blocks.push(items);
        } else if (tag === 'figure') {
            const img = el.querySelector('img');
            const caption = el.querySelector('figcaption')?.textContent?.trim();
            const src = img?.getAttribute('src');
            if (src) {
                blocks.push(`![${caption || img?.getAttribute('alt') || 'Photo'}](${src})`);
            }
        } else if (tag === 'img') {
            const src = el.getAttribute('src');
            if (src) blocks.push(`![${el.getAttribute('alt') || 'Photo'}](${src})`);
        } else {
            const content = serializeInline(el).trim();
            if (content) blocks.push(content);
        }
    }

    return blocks.join('\n\n').trim();
}

export interface TocHeadingItem {
    id: string;
    heading: string;
}

/**
 * Injects deterministic `id` attributes into `<h2>`, `<h3>`, `<h4>` tags of sanitized
 * HTML so the `In this story` Table of Contents can smoothly scroll to headings.
 */
export function prepareBlogHtmlWithToc(html?: string | null): {
    html: string;
    headings: TocHeadingItem[];
} {
    if (!html) return { html: '', headings: [] };
    if (typeof DOMParser === 'undefined') {
        return { html, headings: [] };
    }

    const doc = new DOMParser().parseFromString(html, 'text/html');
    const headings: TocHeadingItem[] = [];
    const seen = new Set<string>();

    doc.body.querySelectorAll('h2, h3, h4').forEach((el, idx) => {
        const text = (el.textContent || '').trim();
        if (!text) return;
        let slug = text
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
        if (!slug) slug = `section-${idx + 1}`;
        let uniqueId = slug;
        let suffix = 2;
        while (seen.has(uniqueId)) {
            uniqueId = `${slug}-${suffix}`;
            suffix += 1;
        }
        seen.add(uniqueId);
        el.setAttribute('id', uniqueId);
        el.classList.add('scroll-mt-28');
        headings.push({ id: uniqueId, heading: text });
    });

    return { html: doc.body.innerHTML, headings };
}

/** Maps a public `HospitalityBlogCard` into the reusable `HTBlogPost` view model */
export function mapBlogCardToPost(card: HospitalityBlogCard): HTBlogPost {
    const authorName =
        card.author?.businessName ||
        card.author?.name ||
        [card.author?.firstName, card.author?.lastName].filter(Boolean).join(' ').trim() ||
        'Kadamora Host';

    return {
        id: card.id,
        slug: card.slug,
        shareUrl: card.url,
        title: card.title,
        summary: card.summary || '',
        category: card.category?.fullName || card.category?.name || 'Travel Story',
        categorySlug: (card.category?.slug as HospitalityBlogCategorySlug | undefined) ?? null,
        location: card.location || undefined,
        coverImage: card.coverImageUrl || DEFAULT_BLOG_COVER,
        body: card.summary || '',
        tags: card.tags || [],
        status: 'published',
        visibility: 'public',
        authorId: card.author?.id,
        authorName,
        authorRole: card.author?.businessName ? 'Hospitality Partner' : 'Kadamora Contributor',
        authorBio:
            'Verified Kadamora Hospitality & Tours contributor sharing guides, cultural highlights and travel stories.',
        authorInitials: getInitials(authorName),
        authorAvatar: card.author?.imgUrl || card.author?.avatarUrl || null,
        publishedAt: card.publishedAt || undefined,
        updatedAt: card.publishedAt || new Date().toISOString(),
        createdAt: card.publishedAt || new Date().toISOString(),
        wordCount: card.wordCount,
        readingMinutes: card.readingMinutes,
        views: card.viewsCount ?? 0,
        likes: card.likesCount ?? 0,
        likedByMe: card.likedByMe,
        savedByMe: card.savedByMe,
        commentsCount: card.commentsCount ?? 0,
        helpfulYes: 0,
        helpfulNo: 0,
        comments: [],
    };
}

/** Maps a dashboard `HospitalityMyBlogCard` into the reusable `HTBlogPost` view model */
export function mapMyBlogCardToPost(card: HospitalityMyBlogCard): HTBlogPost {
    return {
        id: card.id,
        slug: card.slug,
        shareUrl: card.url,
        title: card.title,
        summary: card.summary || '',
        category: card.category?.fullName || card.category?.name || 'Uncategorized',
        categorySlug: (card.category?.slug as HospitalityBlogCategorySlug | undefined) ?? null,
        location: card.location || undefined,
        coverImage: card.coverImageUrl || DEFAULT_BLOG_COVER,
        body: card.summary || '',
        tags: card.tags || [],
        status: card.status,
        visibility: card.visibility,
        authorName: 'You',
        authorRole: 'Hospitality Partner',
        authorBio: '',
        authorInitials: 'ME',
        isMine: true,
        publishedAt: card.publishedAt || undefined,
        scheduledAt: card.publishAt || undefined,
        emailWhenLive: card.emailWhenLive,
        createdAt: card.createdAt,
        updatedAt: card.editedAt || card.createdAt,
        wordCount: card.wordCount,
        readingMinutes: card.readingMinutes,
        views: card.viewsCount ?? 0,
        likes: card.likesCount ?? 0,
        commentsCount: card.commentsCount ?? 0,
        helpfulYes: card.helpfulCount ?? 0,
        helpfulNo: card.notHelpfulCount ?? 0,
        takenDown: card.takenDown,
        comments: [],
    };
}

/** Maps `HospitalityBlogDetail` into `HTBlogPost` */
export function mapBlogDetailToPost(detail: HospitalityBlogDetail): HTBlogPost {
    const authorName = detail.author?.name || detail.author?.businessName || 'Kadamora Host';
    const storiesLabel =
        typeof detail.author?.storiesCount === 'number'
            ? `${detail.author.storiesCount} published ${detail.author.storiesCount === 1 ? 'story' : 'stories'}`
            : '';
    const followersLabel =
        typeof detail.author?.followersCount === 'number'
            ? `${detail.author.followersCount.toLocaleString('en-US')} ${detail.author.followersCount === 1 ? 'follower' : 'followers'}`
            : '';
    const authorBio =
        [storiesLabel, followersLabel].filter(Boolean).join(' · ') ||
        'Sharing travel guides, cultural events and first-hand experiences across Nigeria.';

    return {
        id: detail.id,
        slug: detail.slug,
        shareUrl: detail.url,
        title: detail.title,
        summary: detail.summary || '',
        category: detail.category?.fullName || detail.category?.name || 'Travel Story',
        categorySlug: (detail.category?.slug as HospitalityBlogCategorySlug | undefined) ?? null,
        location: detail.location || undefined,
        coverImage: detail.coverImageUrl || DEFAULT_BLOG_COVER,
        body: stripHtmlToText(detail.content),
        contentHtml: detail.content,
        tags: detail.tags || [],
        status: detail.status || 'published',
        visibility: detail.visibility || 'public',
        authorId: detail.author?.id,
        authorName,
        authorRole: detail.author?.businessName ? 'Hospitality Partner' : 'Kadamora Contributor',
        authorBio,
        authorInitials: getInitials(authorName),
        authorAvatar: detail.author?.imgUrl || null,
        authorStoriesCount: detail.author?.storiesCount,
        authorFollowersCount: detail.author?.followersCount,
        authorFollowedByMe: detail.author?.followedByMe,
        isMine: detail.isMine || detail.author?.isMe,
        publishedAt: detail.publishedAt || undefined,
        scheduledAt: detail.publishAt || undefined,
        emailWhenLive: detail.emailWhenLive,
        createdAt: detail.publishedAt || detail.editedAt || new Date().toISOString(),
        updatedAt: detail.editedAt || detail.publishedAt || new Date().toISOString(),
        wordCount: detail.wordCount,
        readingMinutes: detail.readingMinutes,
        views: detail.viewsCount ?? 0,
        likes: detail.likesCount ?? 0,
        likedByMe: detail.likedByMe,
        savedByMe: detail.savedByMe,
        myRating: detail.myRating,
        commentsCount: detail.commentsCount ?? 0,
        helpfulYes: detail.helpfulCount ?? 0,
        helpfulNo: detail.notHelpfulCount ?? 0,
        takenDown: detail.takenDown,
        comments: [],
    };
}

export function mapApiReplyToUi(reply: HospitalityBlogReply): HTBlogCommentReply {
    const name = reply.author?.name || 'Reader';
    return {
        id: reply.id,
        authorName: name,
        authorInitials: getInitials(name),
        authorAvatar: reply.author?.imgUrl || null,
        isAuthor: reply.author?.isBlogAuthor,
        replyToName: reply.replyTo?.name || null,
        createdAtLabel: formatRelativeTime(reply.createdAt),
        body: reply.content,
        likes: reply.likesCount ?? 0,
        likedByMe: reply.likedByMe,
        canDelete: reply.canDelete,
    };
}

export function mapApiCommentToUi(comment: HospitalityBlogComment): HTBlogComment {
    const name = comment.author?.name || 'Reader';
    return {
        id: comment.id,
        authorName: name,
        authorInitials: getInitials(name),
        authorAvatar: comment.author?.imgUrl || null,
        isAuthor: comment.author?.isBlogAuthor,
        createdAtLabel: formatRelativeTime(comment.createdAt),
        body: comment.content,
        likes: comment.likesCount ?? 0,
        likedByMe: comment.likedByMe,
        canDelete: comment.canDelete,
        repliesCount: comment.repliesCount ?? comment.replies?.length ?? 0,
        replies: (comment.replies || []).map(mapApiReplyToUi),
    };
}

/** Extracts a friendly message from RTK Query / backend validation errors */
export function extractApiErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
    if (!err || typeof err !== 'object') return fallback;
    const maybeData = (err as { data?: unknown }).data;
    if (maybeData && typeof maybeData === 'object') {
        const d = maybeData as {
            message?: string | string[];
            errors?: Record<string, string[] | string> | null;
        };
        if (d.errors && typeof d.errors === 'object') {
            const firstFieldMessages = Object.values(d.errors)
                .flatMap((v) => (Array.isArray(v) ? v : [v]))
                .filter((m): m is string => typeof m === 'string' && m.trim().length > 0);
            if (firstFieldMessages.length > 0) {
                return firstFieldMessages[0];
            }
        }
        if (Array.isArray(d.message) && d.message.length > 0) {
            return String(d.message[0]);
        }
        if (typeof d.message === 'string' && d.message.trim()) {
            return d.message;
        }
    }
    if ('message' in err && typeof (err as { message?: unknown }).message === 'string') {
        return (err as { message: string }).message;
    }
    return fallback;
}
