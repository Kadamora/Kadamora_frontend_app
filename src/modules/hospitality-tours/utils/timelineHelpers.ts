import type {
    HospitalityTimelineAuthor,
    HospitalityTimelineComment,
    HospitalityTimelinePostCard,
} from '../types/timeline.types';

export interface ResolvedTimelineMediaItem {
    url: string;
    kind: 'image' | 'video' | 'youtube';
}

const VIDEO_EXTENSIONS = /\.(mp4|mov|webm|m4v|ogg)(\?.*)?$/i;
const CLOUDINARY_VIDEO_PATH = /\/video\/upload\//i;
const YOUTUBE_URL_REGEX =
    /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/i;

export function formatCompactCount(count: number | undefined | null): string {
    const safe = typeof count === 'number' && Number.isFinite(count) ? Math.max(0, count) : 0;
    if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(1)}M`;
    if (safe >= 1_000) return `${(safe / 1_000).toFixed(1)}K`;
    return String(safe);
}

export function formatRelativeTime(isoDate?: string | null): string {
    if (!isoDate) return '';
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return '';

    const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
    if (diffSeconds < 60) return 'Just now';

    const minutes = Math.floor(diffSeconds / 60);
    if (minutes < 60) return `${minutes} ${minutes === 1 ? 'min' : 'mins'} ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`;

    const weeks = Math.floor(days / 7);
    if (weeks < 5) return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;

    const months = Math.floor(days / 30);
    if (months < 12) return `${months} ${months === 1 ? 'month' : 'months'} ago`;

    const years = Math.floor(days / 365);
    return `${years} ${years === 1 ? 'year' : 'years'} ago`;
}

export function isRecentPost(isoDate?: string | null, withinHours = 48): boolean {
    if (!isoDate) return false;
    const timestamp = new Date(isoDate).getTime();
    if (Number.isNaN(timestamp)) return false;
    return Date.now() - timestamp <= withinHours * 60 * 60 * 1000;
}

export function extractYouTubeVideoId(url?: string | null): string | null {
    if (!url) return null;
    const match = url.trim().match(YOUTUBE_URL_REGEX);
    return match ? match[1] : null;
}

export function isValidYouTubeUrl(url: string): boolean {
    return Boolean(extractYouTubeVideoId(url));
}

export function getYouTubeEmbedUrl(url?: string | null): string | null {
    const id = extractYouTubeVideoId(url);
    return id ? `https://www.youtube.com/embed/${id}` : null;
}

export function getYouTubeThumbnailUrl(url?: string | null): string | null {
    const id = extractYouTubeVideoId(url);
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

export function isVideoMediaUrl(url: string, explicitType?: string): boolean {
    if (explicitType && explicitType.toLowerCase().includes('video')) return true;
    return VIDEO_EXTENSIONS.test(url) || CLOUDINARY_VIDEO_PATH.test(url);
}

export function getTimelineAuthorName(author?: HospitalityTimelineAuthor | null): string {
    if (!author) return 'Kadamora User';
    if (author.businessName?.trim()) return author.businessName.trim();
    const fullName = `${author.firstName ?? ''} ${author.lastName ?? ''}`.trim();
    if (fullName) return fullName;
    if (author.name?.trim()) return author.name.trim();
    if (author.email?.trim()) return author.email.split('@')[0];
    return 'Kadamora User';
}

export function getTimelineAuthorHandle(author?: HospitalityTimelineAuthor | null): string {
    const displayName = getTimelineAuthorName(author);
    return `@${displayName.replace(/\s+/g, '').toLowerCase()}`;
}

export function getTimelineAuthorAvatar(author?: HospitalityTimelineAuthor | null): string | null {
    return author?.imgUrl || author?.avatarUrl || null;
}

export function getTimelineCommentText(comment: HospitalityTimelineComment): string {
    return comment.content ?? comment.body ?? comment.text ?? '';
}

export function getTimelineCommentAuthor(
    comment: HospitalityTimelineComment,
): HospitalityTimelineAuthor | null {
    return comment.author ?? comment.user ?? null;
}

export function getPostMediaItems(post: HospitalityTimelinePostCard): ResolvedTimelineMediaItem[] {
    const items: ResolvedTimelineMediaItem[] = [];
    const seen = new Set<string>();

    if (Array.isArray(post.media) && post.media.length > 0) {
        for (const m of post.media) {
            if (!m?.url || seen.has(m.url)) continue;
            seen.add(m.url);
            items.push({
                url: m.url,
                kind: isVideoMediaUrl(m.url, m.type || m.mimeType) ? 'video' : 'image',
            });
        }
    } else if (Array.isArray(post.mediaUrls) && post.mediaUrls.length > 0) {
        for (const url of post.mediaUrls) {
            if (!url || seen.has(url)) continue;
            seen.add(url);
            items.push({
                url,
                kind: isVideoMediaUrl(url) ? 'video' : 'image',
            });
        }
    }

    if (post.youtubeUrl && extractYouTubeVideoId(post.youtubeUrl)) {
        items.push({ url: post.youtubeUrl, kind: 'youtube' });
    }

    if (items.length === 0) {
        const fallbackThumb = post.thumbnail?.url || post.thumbnailUrl || post.coverPhotoUrl;
        if (fallbackThumb) {
            items.push({
                url: fallbackThumb,
                kind: isVideoMediaUrl(fallbackThumb, post.thumbnail?.type) ? 'video' : 'image',
            });
        }
    }

    return items;
}

export function formatDurationBadge(duration?: string | number | null): string | null {
    if (duration === null || duration === undefined) return null;
    if (typeof duration === 'string') {
        const trimmed = duration.trim();
        return trimmed.length > 0 ? trimmed : null;
    }
    if (typeof duration === 'number' && Number.isFinite(duration) && duration > 0) {
        const totalSeconds = Math.round(duration);
        const hours = Math.floor(totalSeconds / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);
        const secs = totalSeconds % 60;
        const paddedSecs = String(secs).padStart(2, '0');
        if (hours > 0) {
            return `${hours}:${String(mins).padStart(2, '0')}:${paddedSecs}`;
        }
        return `${mins}:${paddedSecs}`;
    }
    return null;
}

export function getPostThumbnail(post: HospitalityTimelinePostCard): {
    url: string;
    isVideoFile: boolean;
    isVideoContent: boolean;
    durationLabel: string | null;
} {
    const durationLabel = formatDurationBadge(post.thumbnail?.duration ?? post.durationLabel);

    if (post.thumbnail?.url) {
        const thumbUrl = post.thumbnail.url;
        const isVideoFile = isVideoMediaUrl(thumbUrl);
        const isVideoContent =
            isVideoFile ||
            post.thumbnail.type === 'video' ||
            post.thumbnail.type === 'youtube';
        return { url: thumbUrl, isVideoFile, isVideoContent, durationLabel };
    }
    if (post.thumbnailUrl) {
        const isVideoFile = isVideoMediaUrl(post.thumbnailUrl);
        return { url: post.thumbnailUrl, isVideoFile, isVideoContent: isVideoFile, durationLabel };
    }
    if (post.coverPhotoUrl) {
        const isVideoFile = isVideoMediaUrl(post.coverPhotoUrl);
        return { url: post.coverPhotoUrl, isVideoFile, isVideoContent: isVideoFile, durationLabel };
    }

    const mediaItems = getPostMediaItems(post);
    const firstVisual = mediaItems.find((item) => item.kind === 'image' || item.kind === 'video');
    if (firstVisual) {
        const isVideoFile = firstVisual.kind === 'video';
        return { url: firstVisual.url, isVideoFile, isVideoContent: isVideoFile, durationLabel };
    }

    const ytThumb = getYouTubeThumbnailUrl(post.youtubeUrl);
    if (ytThumb) {
        return { url: ytThumb, isVideoFile: false, isVideoContent: true, durationLabel };
    }

    return {
        url: '/assets/images/ht_hero_slide_1.png',
        isVideoFile: false,
        isVideoContent: false,
        durationLabel,
    };
}

export function formatModuleLabel(moduleValue?: string, moduleLabel?: string): string {
    if (moduleLabel?.trim()) return moduleLabel.trim();
    if (!moduleValue) return 'Timeline';
    return moduleValue.charAt(0).toUpperCase() + moduleValue.slice(1);
}

/** Extracts plain visible text from rich-text HTML for client-side validation. */
export function stripHtmlToPlainText(html: string): string {
    if (!html) return '';
    return html
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Defensive client-side HTML sanitiser aligned with the backend's allowlist:
 * bold, italic, underline, font size, h1–h3, ol/ul/li, p/div/br/span alignment.
 */
export function sanitizeTimelineHtml(rawHtml: string): string {
    if (!rawHtml) return '';
    if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
        return rawHtml;
    }

    const ALLOWED_TAGS = new Set([
        'P',
        'BR',
        'STRONG',
        'B',
        'EM',
        'I',
        'U',
        'H1',
        'H2',
        'H3',
        'UL',
        'OL',
        'LI',
        'SPAN',
        'DIV',
    ]);

    const doc = new DOMParser().parseFromString(rawHtml, 'text/html');

    const cleanNode = (node: Node): Node | null => {
        if (node.nodeType === Node.TEXT_NODE) {
            return document.createTextNode(node.textContent ?? '');
        }
        if (node.nodeType !== Node.ELEMENT_NODE) {
            return null;
        }

        const el = node as HTMLElement;
        const tagName = el.tagName.toUpperCase();

        // Completely drop dangerous containers
        if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED'].includes(tagName)) {
            return null;
        }

        const fragment = document.createDocumentFragment();
        const children = Array.from(el.childNodes);

        if (!ALLOWED_TAGS.has(tagName)) {
            for (const child of children) {
                const cleaned = cleanNode(child);
                if (cleaned) fragment.appendChild(cleaned);
            }
            return fragment;
        }

        const safeEl = document.createElement(tagName.toLowerCase());

        // Preserve safe text alignment & font-size styles only
        const align = el.style.textAlign;
        if (align && ['left', 'center', 'right', 'justify'].includes(align.toLowerCase())) {
            safeEl.style.textAlign = align;
        }
        const fontSize = el.style.fontSize;
        if (fontSize && /^\d+(px|rem|em|%)$/i.test(fontSize.trim())) {
            safeEl.style.fontSize = fontSize.trim();
        }

        for (const child of children) {
            const cleaned = cleanNode(child);
            if (cleaned) safeEl.appendChild(cleaned);
        }

        return safeEl;
    };

    const container = document.createElement('div');
    for (const child of Array.from(doc.body.childNodes)) {
        const cleaned = cleanNode(child);
        if (cleaned) container.appendChild(cleaned);
    }

    return container.innerHTML;
}
