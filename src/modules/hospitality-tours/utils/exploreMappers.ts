import type { HTDestinationItem } from '../data/hospitalityLandingData';
import type { ExploreListingCard, ExploreListingType } from '../types/explore.types';

const FALLBACK_IMAGES_BY_TYPE: Record<ExploreListingType, string> = {
    event_festival: '/assets/images/ht_hero_slide_1.jpg',
    city_destination: '/assets/images/ht_hero_slide_2.png',
    park_nature: '/assets/images/ht_hero_slide_3.png',
    hotel_resort: '/assets/images/ht_hero_slide_4.png',
    arts_culture: '/assets/images/ht_hero_slide_1.jpg',
};

const BADGE_VARIANT_BY_TYPE: Record<
    ExploreListingType,
    'green' | 'red' | 'blue' | 'purple' | 'amber'
> = {
    event_festival: 'green',
    city_destination: 'blue',
    park_nature: 'amber',
    hotel_resort: 'purple',
    arts_culture: 'red',
};

function isUsableImageUrl(url?: string | null): url is string {
    if (!url) return false;
    const trimmed = url.trim();
    if (!trimmed || trimmed === 'string') return false;
    return (
        trimmed.startsWith('http://') ||
        trimmed.startsWith('https://') ||
        trimmed.startsWith('/')
    );
}

function parseYmd(dateStr?: string | null): Date | null {
    if (!dateStr) return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
    if (match) {
        return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    }
    const parsed = new Date(dateStr);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDateRange(startRaw?: string | null, endRaw?: string | null): string {
    const start = parseYmd(startRaw);
    const end = parseYmd(endRaw);
    if (!start) return '';

    const sMonth = start.toLocaleString('en-US', { month: 'short' });
    const sDay = start.getDate();
    const sYear = start.getFullYear();

    if (!end) return `${sMonth} ${sDay}, ${sYear}`;

    const eMonth = end.toLocaleString('en-US', { month: 'short' });
    const eDay = end.getDate();
    const eYear = end.getFullYear();

    if (sYear === eYear && sMonth === eMonth && sDay === eDay) {
        return `${sMonth} ${sDay}, ${sYear}`;
    }
    if (sYear === eYear && sMonth === eMonth) {
        return `${sMonth} ${sDay}–${eDay}, ${sYear}`;
    }
    if (sYear === eYear) {
        return `${sMonth} ${sDay} – ${eMonth} ${eDay}, ${sYear}`;
    }
    return `${sMonth} ${sDay}, ${sYear} – ${eMonth} ${eDay}, ${eYear}`;
}

function formatAvailabilityLabel(card: ExploreListingCard): string {
    const avail = card.availability;
    if (avail?.startDate) {
        return formatDateRange(avail.startDate, avail.endDate);
    }
    if (card.listingType === 'arts_culture' && avail?.openingTime && avail?.closingTime) {
        return `${avail.openingTime} – ${avail.closingTime}`;
    }
    if (avail?.alwaysAvailable) {
        return 'Always Available';
    }
    if (card.details?.fromDate) {
        return formatDateRange(card.details.fromDate, card.details.toDate);
    }
    return 'Always Available';
}

function formatExplorePrice(card: ExploreListingCard): string {
    if (card.isFree) {
        return 'Free Entry';
    }
    if (card.startingPrice === null || card.startingPrice === undefined || card.startingPrice === '') {
        return card.listingType === 'hotel_resort' ? 'Contact for rates' : 'Free Entry';
    }

    const num = Number(card.startingPrice);
    if (!Number.isFinite(num)) return 'Free Entry';
    if (num === 0) return 'Free Entry';

    const formatted = `₦${num.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
    return card.priceUnit === 'night' ? `${formatted}/night` : formatted;
}

function formatLocation(card: ExploreListingCard): string {
    const stateName = card.state?.name?.trim();
    const formattedState = stateName
        ? /state$|fct/i.test(stateName)
            ? stateName
            : `${stateName} State`
        : '';
    const parts = [card.city?.trim(), formattedState].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'Nigeria';
}

/**
 * Maps a unified Explore API card (any of the 5 listing types) into the
 * card shape consumed by HTDestinationCard.
 */
export function mapExploreCardToDestinationItem(
    card: ExploreListingCard,
): HTDestinationItem {
    const badgeLabel =
        card.hospitalityCategory?.name ||
        card.details?.eventType?.name ||
        card.category.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    return {
        id: card.id,
        title: card.name,
        location: formatLocation(card),
        description: card.description || '',
        date: formatAvailabilityLabel(card),
        rating: Number((card.rating?.average ?? 0).toFixed(1)),
        reviewCount: card.rating?.count ?? 0,
        price: formatExplorePrice(card),
        image: isUsableImageUrl(card.coverPhotoUrl)
            ? card.coverPhotoUrl
            : FALLBACK_IMAGES_BY_TYPE[card.listingType] || '/assets/images/ht_hero_slide_1.jpg',
        categoryBadge: badgeLabel,
        badgeVariant: BADGE_VARIANT_BY_TYPE[card.listingType] ?? 'green',
        isFavorite: Boolean(card.isFavorite),
    };
}
