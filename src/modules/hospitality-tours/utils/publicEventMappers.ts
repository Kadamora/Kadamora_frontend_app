import type {
    HTDestinationItem,
    HTFeaturedEventItem,
} from '../data/hospitalityLandingData';
import type { PublicHospitalityEventItem } from '../types/events.types';

const FALLBACK_EVENT_IMAGE = '/assets/images/ht_hero_slide_1.jpg';

const BADGE_VARIANTS: Array<'green' | 'red' | 'blue' | 'purple' | 'amber'> = [
    'green',
    'blue',
    'purple',
    'amber',
    'red',
];

function isUsableUrl(url?: string | null): url is string {
    if (!url) return false;
    const trimmed = url.trim();
    if (!trimmed || trimmed === 'string') return false;
    return (
        trimmed.startsWith('http://') ||
        trimmed.startsWith('https://') ||
        trimmed.startsWith('/')
    );
}

function formatSlugLabel(slug?: string | null): string {
    if (!slug) return 'Event';
    return slug
        .replace(/[_-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function parseIsoDateParts(dateStr?: string | null): Date | null {
    if (!dateStr) return null;
    const trimmed = dateStr.trim();
    if (!trimmed) return null;

    // Handle plain YYYY-MM-DD without UTC timezone shift
    const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (ymdMatch) {
        const year = Number(ymdMatch[1]);
        const month = Number(ymdMatch[2]) - 1;
        const day = Number(ymdMatch[3]);
        return new Date(year, month, day);
    }

    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatTime24To12(timeStr?: string | null): string | null {
    if (!timeStr) return null;
    const match = /^(\d{1,2}):(\d{2})/.exec(timeStr.trim());
    if (!match) return timeStr.trim();

    const rawHour = Number(match[1]);
    const minute = match[2];
    if (Number.isNaN(rawHour)) return timeStr.trim();

    const suffix = rawHour >= 12 ? 'PM' : 'AM';
    const hour12 = rawHour % 12 === 0 ? 12 : rawHour % 12;
    return `${hour12}:${minute} ${suffix}`;
}

export function formatEventDateRange(item: PublicHospitalityEventItem): string {
    const startRaw =
        item.details?.startDate ||
        item.availability?.startDate ||
        item.details?.fromDate ||
        item.availability?.startsAt;
    const endRaw =
        item.details?.endDate ||
        item.availability?.endDate ||
        item.details?.toDate ||
        item.availability?.endsAt;

    const startDate = parseIsoDateParts(startRaw);
    const endDate = parseIsoDateParts(endRaw);

    if (!startDate && item.availability?.alwaysAvailable) {
        return 'Available Daily';
    }
    if (!startDate) return 'Date TBA';

    const startMonth = startDate.toLocaleString('en-US', { month: 'short' });
    const startDay = startDate.getDate();
    const startYear = startDate.getFullYear();

    if (!endDate) {
        return `${startMonth} ${startDay}, ${startYear}`;
    }

    const endMonth = endDate.toLocaleString('en-US', { month: 'short' });
    const endDay = endDate.getDate();
    const endYear = endDate.getFullYear();

    if (startYear === endYear && startMonth === endMonth && startDay === endDay) {
        return `${startMonth} ${startDay}, ${startYear}`;
    }

    if (startYear === endYear && startMonth === endMonth) {
        return `${startMonth} ${startDay}–${endDay}, ${startYear}`;
    }

    if (startYear === endYear) {
        return `${startMonth} ${startDay} – ${endMonth} ${endDay}, ${startYear}`;
    }

    return `${startMonth} ${startDay}, ${startYear} – ${endMonth} ${endDay}, ${endYear}`;
}

export function formatEventTimeRange(item: PublicHospitalityEventItem): string {
    const startTime = formatTime24To12(
        item.details?.startTime ||
            item.availability?.startTime ||
            item.availability?.openingTime,
    );
    const endTime = formatTime24To12(
        item.details?.endTime ||
            item.availability?.endTime ||
            item.availability?.closingTime,
    );

    if (startTime && endTime) {
        return `${startTime} – ${endTime}`;
    }
    if (startTime) {
        return startTime;
    }
    if (item.availability?.alwaysAvailable) {
        return 'All Day';
    }
    return 'Time TBA';
}

export function formatEventLocation(item: PublicHospitalityEventItem): string {
    const stateName = item.state?.name?.trim();
    const formattedState = stateName
        ? /state$|fct/i.test(stateName)
            ? stateName
            : `${stateName} State`
        : '';

    const parts = [item.city?.trim(), formattedState].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'Nigeria';
}

export function extractEventSubCategoryLabel(item: PublicHospitalityEventItem): string {
    const rawEventType = item.details?.eventType;
    if (rawEventType && typeof rawEventType === 'object' && rawEventType.name) {
        return rawEventType.name;
    }
    if (typeof rawEventType === 'string' && rawEventType.trim()) {
        return formatSlugLabel(rawEventType);
    }
    if (item.hospitalityCategory?.name) {
        return item.hospitalityCategory.name;
    }
    return formatSlugLabel(item.category);
}

export function formatEventPrice(item: PublicHospitalityEventItem): string {
    if (item.isFree) {
        return 'Free Entry';
    }

    const rawPrice = item.startingPrice ?? item.details?.price;
    const numericPrice =
        typeof rawPrice === 'number'
            ? rawPrice
            : typeof rawPrice === 'string'
                ? Number(rawPrice)
                : NaN;

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        return 'Free Entry';
    }

    return `₦${numericPrice.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

export function formatExpectedAttendees(item: PublicHospitalityEventItem): string {
    const count = item.details?.expectedAttendees ?? item.details?.expectedNumber;
    if (typeof count === 'number' && count > 0) {
        return `${count.toLocaleString('en-NG')}+ expected`;
    }
    return 'Open attendance';
}

function pickBadgeVariant(label: string): 'green' | 'red' | 'blue' | 'purple' | 'amber' {
    let hash = 0;
    for (let i = 0; i < label.length; i += 1) {
        hash = (hash * 31 + label.charCodeAt(i)) | 0;
    }
    return BADGE_VARIANTS[Math.abs(hash) % BADGE_VARIANTS.length];
}

/**
 * Maps a public API event item into the featured horizontal card shape.
 */
export function mapPublicEventToFeaturedCard(
    item: PublicHospitalityEventItem,
): HTFeaturedEventItem {
    return {
        id: item.id,
        title: item.name,
        location: formatEventLocation(item),
        date: formatEventDateRange(item),
        time: formatEventTimeRange(item),
        expectedAttendees: formatExpectedAttendees(item),
        image: isUsableUrl(item.coverPhotoUrl) ? item.coverPhotoUrl : FALLBACK_EVENT_IMAGE,
        isFavorite: Boolean(item.isFavorite),
    };
}

/**
 * Maps a public API event item into the upcoming 4-column card shape.
 */
export function mapPublicEventToUpcomingCard(
    item: PublicHospitalityEventItem,
): HTDestinationItem {
    const categoryBadge = extractEventSubCategoryLabel(item);
    return {
        id: item.id,
        title: item.name,
        location: formatEventLocation(item),
        description: item.description || '',
        date: formatEventDateRange(item),
        rating: Number((item.rating?.average ?? 0).toFixed(1)),
        reviewCount: item.rating?.count ?? 0,
        price: formatEventPrice(item),
        image: isUsableUrl(item.coverPhotoUrl) ? item.coverPhotoUrl : FALLBACK_EVENT_IMAGE,
        categoryBadge,
        badgeVariant: pickBadgeVariant(categoryBadge),
        isFavorite: Boolean(item.isFavorite),
    };
}
