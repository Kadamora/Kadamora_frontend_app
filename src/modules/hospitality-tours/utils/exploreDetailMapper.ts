import type {
    AnyExploreListingDetail,
    ExploreCategorySlug,
    ExploreListingType,
} from '../types/explore.types';
import type { DestinationListingDetail, DestinationReviewItem } from '../types/destinations.types';
import type { EventListingDetail } from '../types/events.types';
import type { ParkListingDetail } from '../types/parks.types';
import type { HotelListingDetail } from '../types/hotels.types';
import type { ArtListingDetail } from '../types/arts.types';
import type {
    CountdownTimerData,
    ListingGalleryPhoto,
    ListingMetadataBadge,
    ListingReviewItem,
    LiveStreamData,
    ScheduleItemData,
} from '../types/listingDetailsTypes';

export interface SelectableBookingOption {
    id: string;
    title: string;
    priceNumeric: number;
    priceLabel: string;
    unitLabel: 'ticket' | 'night' | 'pass';
    availableQuantity?: number;
    maxGuests?: number;
    perks: string[];
}

export interface ListingSocialLinks {
    facebookUrl?: string;
    instagramUrl?: string;
    twitterUrl?: string;
}

export interface MappedPublicListingDetail {
    id: string;
    listingType: ExploreListingType;
    categorySlug: ExploreCategorySlug;
    categoryBadge: string;
    title: string;
    description: string;
    coverImage: string;
    locationLabel: string;
    address: string;
    latitude?: number | null;
    longitude?: number | null;
    dateLabel: string;
    timeLabel?: string;
    expectedLabel?: string;
    metadata: ListingMetadataBadge[];
    countdown?: CountdownTimerData;
    aboutTitle: string;
    aboutParagraphs: string[];
    featuresTitle: string;
    features: string[];
    socialLinks?: ListingSocialLinks;
    scheduleTitle: string;
    scheduleItems?: ScheduleItemData[];
    galleryTitle: string;
    galleryPhotos: ListingGalleryPhoto[];
    liveStreamTitle: string;
    liveStream?: LiveStreamData;
    reviewsTitle: string;
    reviews: ListingReviewItem[];
    sidebarTitle: string;
    sidebarSubtitle: string;
    bookCtaLabel: string;
    shareCtaLabel: string;
    relatedSectionTitle: string;
    bookingOptions: SelectableBookingOption[];
    isFavorite: boolean;
    hostName?: string;
}

const FALLBACK_IMAGES: Record<ExploreListingType, string> = {
    event_festival: '/assets/images/ht_hero_slide_1.jpg',
    city_destination: '/assets/images/ht_hero_slide_2.png',
    park_nature: '/assets/images/ht_hero_slide_3.png',
    hotel_resort: '/assets/images/ht_hero_slide_4.png',
    arts_culture: '/assets/images/ht_hero_slide_1.jpg',
};

const CATEGORY_SLUG_BY_TYPE: Record<ExploreListingType, ExploreCategorySlug> = {
    event_festival: 'festival',
    city_destination: 'destination',
    park_nature: 'park',
    hotel_resort: 'hotel',
    arts_culture: 'arts-culture',
};

const CATEGORY_BADGE_BY_TYPE: Record<ExploreListingType, string> = {
    event_festival: 'Festival',
    city_destination: 'Destination',
    park_nature: 'Park & Nature',
    hotel_resort: 'Hotel & Resort',
    arts_culture: 'Arts & Culture',
};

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

function normalizeSocialUrl(url?: string | null): string | undefined {
    if (!url) return undefined;
    const trimmed = url.trim();
    if (!trimmed || trimmed.toLowerCase() === 'string' || trimmed.toLowerCase() === 'null') {
        return undefined;
    }
    if (/^https?:\/\//i.test(trimmed)) {
        return trimmed;
    }
    return `https://${trimmed}`;
}

export function extractSocialLinks(raw: {
    facebookUrl?: string | null;
    instagramUrl?: string | null;
    twitterUrl?: string | null;
}): ListingSocialLinks | undefined {
    const facebookUrl = normalizeSocialUrl(raw.facebookUrl);
    const instagramUrl = normalizeSocialUrl(raw.instagramUrl);
    const twitterUrl = normalizeSocialUrl(raw.twitterUrl);

    if (!facebookUrl && !instagramUrl && !twitterUrl) {
        return undefined;
    }

    return {
        ...(facebookUrl ? { facebookUrl } : {}),
        ...(instagramUrl ? { instagramUrl } : {}),
        ...(twitterUrl ? { twitterUrl } : {}),
    };
}

function parseDateSafe(raw?: string | null): Date | null {
    if (!raw) return null;
    const trimmed = raw.trim();
    const ymd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (ymd) {
        return new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
    }
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDateRange(startRaw?: string | null, endRaw?: string | null): string {
    const start = parseDateSafe(startRaw);
    const end = parseDateSafe(endRaw);
    if (!start) return 'Always Available';

    const sMonth = start.toLocaleString('en-US', { month: 'long' });
    const sDay = start.getDate();
    const sYear = start.getFullYear();

    if (!end) return `${sMonth} ${sDay}, ${sYear}`;

    const eMonth = end.toLocaleString('en-US', { month: 'long' });
    const eDay = end.getDate();
    const eYear = end.getFullYear();

    if (sYear === eYear && sMonth === eMonth && sDay === eDay) {
        return `${sMonth} ${sDay}, ${sYear}`;
    }
    if (sYear === eYear && sMonth === eMonth) {
        return `${sMonth} ${sDay}-${eDay}, ${sYear}`;
    }
    if (sYear === eYear) {
        return `${sMonth} ${sDay} - ${eMonth} ${eDay}, ${sYear}`;
    }
    return `${sMonth} ${sDay}, ${sYear} - ${eMonth} ${eDay}, ${eYear}`;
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

function formatNaira(amount: number, suffix = ''): string {
    if (!Number.isFinite(amount) || amount <= 0) return 'Free Entry';
    return `₦${amount.toLocaleString('en-NG', { maximumFractionDigits: 0 })}${suffix}`;
}

function formatLocation(city?: string | null, stateName?: string | null): string {
    const cleanState = stateName?.trim();
    const formattedState = cleanState
        ? /state$|fct/i.test(cleanState)
            ? cleanState
            : `${cleanState} State`
        : '';
    const parts = [city?.trim(), formattedState].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'Nigeria';
}

function buildCountdown(targetMs: number | null, nowMs: number): CountdownTimerData | undefined {
    if (!targetMs || Number.isNaN(targetMs)) return undefined;
    const diff = targetMs - nowMs;
    if (diff <= 0) return undefined;
    return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
    };
}

function splitParagraphs(text?: string | null, extra?: string | null): string[] {
    const parts = (text || '')
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
    if (extra && extra.trim()) {
        parts.push(extra.trim());
    }
    return parts.length > 0 ? parts : ['Details for this listing will be updated soon.'];
}

function mapReviews(reviews: DestinationReviewItem[] = []): ListingReviewItem[] {
    return reviews.map((r) => ({
        id: r.id,
        authorName:
            `${r.reviewer?.firstName || ''} ${r.reviewer?.lastName || ''}`.trim() ||
            'Anonymous Guest',
        authorEmail: r.reviewer?.email || '',
        authorAvatar: r.reviewer?.imgUrl,
        rating: r.rating,
        comment: r.comment,
        date: new Date(r.createdAt).toLocaleDateString('en-US', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        }),
    }));
}

export function mapExploreListingDetail(
    raw: AnyExploreListingDetail,
    reviews: DestinationReviewItem[] = [],
    nowMs: number = Date.now(),
): MappedPublicListingDetail {
    const listingType: ExploreListingType = raw.listingType || 'city_destination';
    const categorySlug = CATEGORY_SLUG_BY_TYPE[listingType] || 'destination';
    const coverImage = isUsableUrl(raw.coverPhotoUrl)
        ? raw.coverPhotoUrl
        : FALLBACK_IMAGES[listingType] || '/assets/images/ht_hero_slide_1.jpg';

    const locationLabel = formatLocation(raw.city, raw.state?.name);
    const address = raw.address?.trim() || locationLabel;

    const rawGalleryUrls = (raw.galleryPhotoUrls || []).filter(isUsableUrl);
    const allGalleryUrls =
        rawGalleryUrls.length > 0
            ? rawGalleryUrls
            : [coverImage];
    const galleryPhotos: ListingGalleryPhoto[] = allGalleryUrls.map((url, idx) => ({
        id: String(idx),
        url,
        isHero: idx === 0,
    }));

    const mappedReviews = mapReviews(reviews);
    const metadata: ListingMetadataBadge[] = [{ icon: 'location', label: locationLabel }];

    let categoryBadge = CATEGORY_BADGE_BY_TYPE[listingType];
    let dateLabel = 'Always Available';
    let timeLabel: string | undefined;
    let expectedLabel: string | undefined;
    let countdown: CountdownTimerData | undefined;
    let aboutTitle = `About ${raw.name}`;
    let aboutParagraphs = splitParagraphs(raw.description);
    let featuresTitle = 'Features & Amenities';
    let features = raw.amenities || [];
    let scheduleItems: ScheduleItemData[] | undefined;
    let liveStream: LiveStreamData | undefined;
    let sidebarTitle = 'Select Ticket Type';
    let sidebarSubtitle =
        'Please select the ticket type that best fits your requirements to proceed with your booking.';
    let bookCtaLabel = 'Book Ticket';
    let shareCtaLabel = 'Share Listing';
    let relatedSectionTitle = 'Related Listings';
    let bookingOptions: SelectableBookingOption[] = [];

    if (listingType === 'event_festival') {
        const ev = raw as EventListingDetail & AnyExploreListingDetail;
        categoryBadge =
            ev.hospitalityCategory?.name ||
            (typeof ev.eventType === 'object' ? ev.eventType?.name : undefined) ||
            'Festival';

        dateLabel = formatDateRange(ev.startDate, ev.endDate);
        metadata.push({ icon: 'calendar', label: dateLabel });

        const startT = formatTime24To12(ev.startTime);
        const endT = formatTime24To12(ev.endTime);
        if (startT || endT) {
            timeLabel = startT && endT ? `${startT} - ${endT}` : startT || endT || undefined;
            if (timeLabel) metadata.push({ icon: 'time', label: timeLabel });
        }

        if (ev.expectedAttendees && ev.expectedAttendees > 0) {
            expectedLabel = `${ev.expectedAttendees.toLocaleString('en-NG')} Expected`;
            metadata.push({ icon: 'attendance', label: expectedLabel });
        }

        const eventMs = ev.startsAt
            ? new Date(ev.startsAt).getTime()
            : ev.startDate
              ? new Date(`${ev.startDate}T${ev.startTime || '09:00'}`).getTime()
              : null;
        countdown = buildCountdown(eventMs, nowMs);

        aboutTitle = 'About This Event';
        shareCtaLabel = 'Share Event';
        relatedSectionTitle = 'Related Events';

        if (ev.schedule && ev.schedule.length > 0) {
            scheduleItems = ev.schedule.map((s) => ({
                id: s.id,
                time: formatTime24To12(s.time) || s.time,
                title: s.title,
                description:
                    s.description ||
                    [s.city, s.state?.name].filter(Boolean).join(', ') ||
                    'Scheduled activity',
            }));
        }

        const videoUrl = ev.videoTourUrl || ev.promotionalVideoUrl;
        if (isUsableUrl(videoUrl)) {
            liveStream = {
                startDateText: dateLabel,
                youtubeUrl: videoUrl,
            };
        }

        if (ev.ticketTiers && ev.ticketTiers.length > 0) {
            bookingOptions = ev.ticketTiers.map((t) => {
                const numPrice = Number(t.price) || 0;
                const perks = [
                    ...(t.description
                        ? t.description
                              .split(/\n|•|,/)
                              .map((s) => s.trim())
                              .filter(Boolean)
                        : ['Entry to main venue']),
                    ...(t.availableQuantity
                        ? [`${t.availableQuantity.toLocaleString('en-NG')} tickets available`]
                        : []),
                ];
                return {
                    id: t.id,
                    title: t.name,
                    priceNumeric: numPrice,
                    priceLabel: formatNaira(numPrice),
                    unitLabel: 'ticket',
                    availableQuantity: t.availableQuantity,
                    perks,
                };
            });
        } else {
            bookingOptions = [
                {
                    id: 'general-admission',
                    title: 'General Admission',
                    priceNumeric: 0,
                    priceLabel: 'Free Entry',
                    unitLabel: 'ticket',
                    perks: ['Entry to main venue', 'Access to general areas'],
                },
            ];
        }
    } else if (listingType === 'city_destination') {
        const dest = raw as DestinationListingDetail & AnyExploreListingDetail;
        categoryBadge = dest.hospitalityCategory?.name || 'Destination';

        if (dest.fromDate || dest.toDate) {
            dateLabel = formatDateRange(dest.fromDate, dest.toDate);
            metadata.push({ icon: 'calendar', label: dateLabel });
            const destMs = dest.fromDate ? new Date(`${dest.fromDate}T09:00`).getTime() : null;
            countdown = buildCountdown(destMs, nowMs);
        } else {
            metadata.push({ icon: 'calendar', label: 'Always Available' });
        }

        if (dest.expectedNumber && dest.expectedNumber > 0) {
            expectedLabel = `${dest.expectedNumber.toLocaleString('en-NG')} Expected`;
            metadata.push({ icon: 'attendance', label: expectedLabel });
        }

        aboutTitle = 'About This Destination';
        bookCtaLabel = 'Book Experience';
        shareCtaLabel = 'Share Destination';
        relatedSectionTitle = 'Related Destinations';

        if (isUsableUrl(dest.promotionalVideoUrl)) {
            liveStream = {
                startDateText: dateLabel,
                youtubeUrl: dest.promotionalVideoUrl,
            };
        }

        const numPrice = Number(dest.price) || 0;
        bookingOptions = [
            {
                id: 'standard-visit',
                title: 'General Admission',
                priceNumeric: numPrice,
                priceLabel: formatNaira(numPrice),
                unitLabel: 'pass',
                perks:
                    dest.amenities && dest.amenities.length > 0
                        ? dest.amenities.slice(0, 5)
                        : ['Full destination access', 'Guided landmark visit'],
            },
        ];
    } else if (listingType === 'park_nature') {
        const park = raw as ParkListingDetail & AnyExploreListingDetail;
        categoryBadge = 'Park & Nature';
        metadata.push({ icon: 'calendar', label: 'Always Available' });

        aboutTitle = 'About This Park';
        bookCtaLabel = 'Book Pass';
        shareCtaLabel = 'Share Park';
        relatedSectionTitle = 'Related Parks & Nature';

        if (isUsableUrl(park.promotionalVideoUrl)) {
            liveStream = {
                startDateText: 'Featured Video Tour',
                youtubeUrl: park.promotionalVideoUrl,
            };
        }

        if (park.ticketTiers && park.ticketTiers.length > 0) {
            bookingOptions = park.ticketTiers.map((t) => {
                const numPrice = Number(t.price) || 0;
                return {
                    id: t.id,
                    title: t.name,
                    priceNumeric: numPrice,
                    priceLabel: formatNaira(numPrice),
                    unitLabel: 'pass',
                    availableQuantity: t.availableQuantity,
                    perks: [
                        t.description || 'Park admission pass',
                        ...(t.availableQuantity
                            ? [`${t.availableQuantity.toLocaleString('en-NG')} passes available`]
                            : []),
                    ],
                };
            });
        } else {
            bookingOptions = [
                {
                    id: 'park-admission',
                    title: 'General Admission',
                    priceNumeric: 0,
                    priceLabel: 'Free Entry',
                    unitLabel: 'pass',
                    perks: ['Entry to park grounds', 'Access to trails & viewing areas'],
                },
            ];
        }
    } else if (listingType === 'hotel_resort') {
        const hotel = raw as HotelListingDetail & AnyExploreListingDetail;
        categoryBadge = 'Hotel & Resort';
        const checkIn = formatTime24To12(hotel.checkInTime) || hotel.checkInTime;
        const checkOut = formatTime24To12(hotel.checkOutTime) || hotel.checkOutTime;
        if (checkIn || checkOut) {
            timeLabel = `Check-in: ${checkIn} · Check-out: ${checkOut}`;
            metadata.push({ icon: 'time', label: timeLabel });
        }
        metadata.push({ icon: 'calendar', label: 'Always Available' });

        aboutTitle = `About ${hotel.name}`;
        aboutParagraphs = splitParagraphs(
            hotel.description,
            hotel.additionalNote ? `Note: ${hotel.additionalNote}` : undefined,
        );
        featuresTitle = 'Hotel Amenities & House Rules';

        const houseRuleTexts: string[] = [];
        if (hotel.houseRules) {
            houseRuleTexts.push(hotel.houseRules.petsAllowed ? 'Pets Allowed' : 'No Pets');
            if (hotel.houseRules.childrenWelcome) houseRuleTexts.push('Children Welcome');
            houseRuleTexts.push(
                hotel.houseRules.smokingAllowed ? 'Smoking Allowed' : 'No Smoking',
            );
            if (hotel.houseRules.eventsAllowed) houseRuleTexts.push('Events Allowed');
        }
        features = [...(hotel.amenities || []), ...houseRuleTexts];

        sidebarTitle = 'Select Room Type';
        sidebarSubtitle =
            'Please select the room type that best fits your stay requirements to proceed with your booking.';
        bookCtaLabel = 'Reserve Room';
        shareCtaLabel = 'Share Hotel';
        relatedSectionTitle = 'Related Hotels & Resorts';

        const videoUrl = hotel.videoTourUrl || hotel.promotionalVideoUrl;
        if (isUsableUrl(videoUrl)) {
            liveStream = {
                startDateText: 'Virtual Property Tour',
                youtubeUrl: videoUrl,
            };
        }

        if (hotel.rooms && hotel.rooms.length > 0) {
            bookingOptions = hotel.rooms.map((room) => {
                const numPrice = Number(room.pricePerNight) || 0;
                return {
                    id: room.id,
                    title: room.name,
                    priceNumeric: numPrice,
                    priceLabel: formatNaira(numPrice, '/night'),
                    unitLabel: 'night',
                    availableQuantity: room.roomCount,
                    maxGuests: room.maxGuests,
                    perks: [
                        room.maxGuests ? `Up to ${room.maxGuests} guests` : '',
                        room.roomCount ? `${room.roomCount} room(s) available` : '',
                        room.description || '',
                        ...(room.amenities || []).slice(0, 3),
                    ].filter(Boolean),
                };
            });
        } else {
            bookingOptions = [
                {
                    id: 'standard-room',
                    title: 'Standard Stay',
                    priceNumeric: 0,
                    priceLabel: 'Contact for rates',
                    unitLabel: 'night',
                    perks: ['Direct front-desk reservation'],
                },
            ];
        }
    } else if (listingType === 'arts_culture') {
        const art = raw as ArtListingDetail & AnyExploreListingDetail;
        categoryBadge = art.hospitalityCategory?.name || 'Arts & Culture';

        const openT = formatTime24To12(art.openingTime);
        const closeT = formatTime24To12(art.closingTime);
        if (openT || closeT) {
            timeLabel = openT && closeT ? `${openT} - ${closeT}` : openT || closeT || undefined;
            if (timeLabel) metadata.push({ icon: 'time', label: timeLabel });
        }
        metadata.push({ icon: 'calendar', label: 'Always Available' });

        aboutTitle = `About ${art.name}`;
        bookCtaLabel = 'Book Ticket';
        shareCtaLabel = 'Share Venue';
        relatedSectionTitle = 'Related Arts & Culture';

        const videoUrl = art.videoTourUrl || art.promotionalVideoUrl;
        if (isUsableUrl(videoUrl)) {
            liveStream = {
                startDateText: 'Venue Video Tour',
                youtubeUrl: videoUrl,
            };
        }

        if (art.ticketTiers && art.ticketTiers.length > 0) {
            bookingOptions = art.ticketTiers.map((t) => {
                const numPrice = Number(t.price) || 0;
                return {
                    id: t.id,
                    title: t.name,
                    priceNumeric: numPrice,
                    priceLabel: formatNaira(numPrice),
                    unitLabel: 'ticket',
                    availableQuantity: t.availableQuantity,
                    perks: [
                        t.description || 'General venue admission',
                        ...(t.availableQuantity
                            ? [`${t.availableQuantity.toLocaleString('en-NG')} passes available`]
                            : []),
                    ],
                };
            });
        } else {
            bookingOptions = [
                {
                    id: 'venue-admission',
                    title: 'General Admission',
                    priceNumeric: 0,
                    priceLabel: 'Free Entry',
                    unitLabel: 'ticket',
                    perks: ['Free entry to venue', 'Access to exhibition spaces'],
                },
            ];
        }
    }

    return {
        id: raw.id,
        listingType,
        categorySlug,
        categoryBadge,
        title: raw.name,
        description: raw.description || '',
        coverImage,
        locationLabel,
        address,
        latitude: raw.latitude,
        longitude: raw.longitude,
        dateLabel,
        timeLabel,
        expectedLabel,
        metadata,
        countdown,
        aboutTitle,
        aboutParagraphs,
        featuresTitle,
        features,
        socialLinks: extractSocialLinks(raw),
        scheduleTitle: 'Event Schedule',
        scheduleItems,
        galleryTitle: 'Gallery',
        galleryPhotos,
        liveStreamTitle: 'Live Stream & Tour',
        liveStream,
        reviewsTitle: 'Guest Reviews',
        reviews: mappedReviews,
        sidebarTitle,
        sidebarSubtitle,
        bookCtaLabel,
        shareCtaLabel,
        relatedSectionTitle,
        bookingOptions,
        isFavorite: Boolean(raw.isFavorite),
        hostName: raw.host?.businessName,
    };
}
