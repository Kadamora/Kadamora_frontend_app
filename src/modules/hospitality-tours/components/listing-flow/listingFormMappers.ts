import type { DestinationListingDetail } from '../../types/destinations.types';
import type { EventListingDetail } from '../../types/events.types';
import type { ParkListingDetail } from '../../types/parks.types';
import type { HotelListingDetail } from '../../types/hotels.types';
import type { ArtListingDetail } from '../../types/arts.types';
import type {
    GalleryItem,
    HTCategoryId,
    HTListingFormState,
} from './HTListingFlowTypes';

export type AnyDashboardListingDetail =
    | DestinationListingDetail
    | EventListingDetail
    | ParkListingDetail
    | HotelListingDetail
    | ArtListingDetail;

function toGalleryPreviews(urls?: string[] | null): GalleryItem[] {
    if (!Array.isArray(urls)) return [];
    return urls
        .filter((url): url is string => typeof url === 'string' && url.trim().length > 0)
        .map((url, idx) => ({
            id: `existing-${idx}-${url.slice(-12)}`,
            remoteUrl: url,
            previewUrl: url,
        }));
}

function toBaseFormValues(detail: AnyDashboardListingDetail): Partial<HTListingFormState> {
    const coverUrl = detail.coverPhotoUrl?.trim() || null;
    const promoVideoUrl = detail.promotionalVideoUrl?.trim() || null;

    return {
        name: detail.name || '',
        category: detail.category || '',
        description: detail.description || '',
        tags: Array.isArray(detail.tags) ? detail.tags : [],
        postOnTimeline: Boolean(detail.postOnTimeline),
        stateId: detail.state?.id || '',
        state: detail.state?.name || '',
        city: detail.city || '',
        address: detail.address || '',
        pinLocation: detail.address || detail.city || '',
        latitude: typeof detail.latitude === 'number' ? detail.latitude : undefined,
        longitude: typeof detail.longitude === 'number' ? detail.longitude : undefined,
        phone: detail.phoneNumber || '',
        email: detail.email || '',
        socialMedia: {
            facebook: detail.facebookUrl || '',
            instagram: detail.instagramUrl || '',
            twitter: detail.twitterUrl || '',
        },
        amenities: Array.isArray(detail.amenities) ? detail.amenities : [],
        coverPhoto: null,
        coverPhotoUrl: coverUrl,
        coverPhotoPreview: coverUrl,
        photoGallery: [],
        galleryPreviews: toGalleryPreviews(detail.galleryPhotoUrls),
        promotionalVideo: null,
        promotionalVideoUrl: promoVideoUrl,
        videoPreview: promoVideoUrl,
    };
}

/**
 * Maps a live backend listing detail object into initial form values
 * for `HTListingFlowStepper` in `mode="edit"`.
 */
export function mapListingDetailToFormState(
    categoryId: HTCategoryId,
    detail: AnyDashboardListingDetail,
): Partial<HTListingFormState> {
    const base = toBaseFormValues(detail);

    if (categoryId === 'cities-destinations') {
        const dest = detail as DestinationListingDetail;
        const priceNum =
            dest.price !== undefined && dest.price !== null && dest.price !== ''
                ? Number(dest.price)
                : undefined;

        return {
            ...base,
            fromDate: dest.fromDate || '',
            toDate: dest.toDate || '',
            price: priceNum !== undefined && Number.isFinite(priceNum) ? String(priceNum) : '',
            expectedNumber:
                dest.expectedNumber !== undefined && dest.expectedNumber !== null
                    ? String(dest.expectedNumber)
                    : '',
            pricingOptions:
                priceNum !== undefined && Number.isFinite(priceNum)
                    ? [
                          {
                              id: 'existing-dest-price',
                              name: 'General Admission',
                              price: priceNum,
                              description: 'Standard destination entry',
                          },
                      ]
                    : [],
        };
    }

    if (categoryId === 'events-festivals') {
        const ev = detail as EventListingDetail;
        const eventTypeId =
            typeof ev.eventType === 'object' && ev.eventType !== null
                ? ev.eventType.id
                : ev.eventType || '';

        return {
            ...base,
            eventType: eventTypeId,
            startDate: ev.startDate || '',
            startTime: ev.startTime || '10:00',
            endDate: ev.endDate || '',
            endTime: ev.endTime || '',
            expectedAttendees:
                ev.expectedAttendees !== undefined && ev.expectedAttendees !== null
                    ? String(ev.expectedAttendees)
                    : '',
            videoTourUrl: ev.videoTourUrl || '',
            scheduleItems: (ev.schedule || []).map((s) => ({
                id: s.id || crypto.randomUUID(),
                date: s.date || ev.startDate || '',
                time: s.time || '',
                title: s.title || '',
                activity: s.title || '',
                stateId: s.state?.id || ev.state?.id || '',
                stateName: s.state?.name || ev.state?.name || '',
                city: s.city || ev.city || '',
                description: s.description || '',
            })),
            ticketTypes: (ev.ticketTiers || []).map((t) => ({
                id: t.id || crypto.randomUUID(),
                name: t.name || '',
                price: Number(t.price) || 0,
                availableQuantity: t.availableQuantity ?? 50,
                description: t.description || '',
            })),
        };
    }

    if (categoryId === 'parks-nature') {
        const park = detail as ParkListingDetail;
        return {
            ...base,
            ticketTypes: (park.ticketTiers || []).map((t) => ({
                id: t.id || crypto.randomUUID(),
                name: t.name || '',
                price: Number(t.price) || 0,
                availableQuantity: t.availableQuantity ?? 50,
                description: t.description || '',
            })),
        };
    }

    if (categoryId === 'hotel-resorts') {
        const hotel = detail as HotelListingDetail;
        const hotelAmenities = Array.isArray(hotel.amenities) ? hotel.amenities : [];
        return {
            ...base,
            hotelAmenities,
            amenities: hotelAmenities,
            videoTourUrl: hotel.videoTourUrl || '',
            checkInTime: hotel.checkInTime || '14:00',
            checkOutTime: hotel.checkOutTime || '12:00',
            cancellationPolicy: hotel.cancellationPolicy || 'flexible',
            petsAllowed: Boolean(hotel.houseRules?.petsAllowed),
            childrenWelcome: Boolean(hotel.houseRules?.childrenWelcome),
            smokingAllowed: Boolean(hotel.houseRules?.smokingAllowed),
            eventsAllowed: Boolean(hotel.houseRules?.eventsAllowed),
            additionalNote: hotel.additionalNote || '',
            extraPolicies: hotel.additionalNote || '',
            roomTypes: (hotel.rooms || []).map((room) => ({
                id: room.id || crypto.randomUUID(),
                name: room.name || '',
                price: String(Number(room.pricePerNight) || 0),
                capacity: room.maxGuests ? String(room.maxGuests) : '2',
                roomCount: room.roomCount ?? 1,
                description: room.description || '',
                amenities: Array.isArray(room.amenities) ? room.amenities : [],
            })),
        };
    }

    // arts-culture
    const art = detail as ArtListingDetail;
    return {
        ...base,
        videoTourUrl: art.videoTourUrl || '',
        openingTime: art.openingTime || '',
        closingTime: art.closingTime || '',
        ticketTypes: (art.ticketTiers || []).map((t) => ({
            id: t.id || crypto.randomUUID(),
            name: t.name || '',
            price: Number(t.price) || 0,
            availableQuantity: t.availableQuantity ?? 50,
            description: t.description || '',
        })),
    };
}

/**
 * Optional creator/ownership metadata fields that the backend may return
 * on a listing detail object.
 */
interface ListingOwnershipShape {
    id?: string;
    isOwner?: boolean;
    canEdit?: boolean;
    userId?: string | null;
    ownerId?: string | null;
    createdById?: string | null;
    createdBy?: string | { id?: string | null } | null;
    businessId?: string | null;
    business?: { id?: string | null; businessName?: string | null } | null;
    host?: { id?: string | null; userId?: string | null; businessName?: string | null } | null;
}

export interface ResolveListingOwnerParams {
    listing: unknown;
    currentUserId?: string | null;
    currentBusinessId?: string | null;
    currentBusinessName?: string | null;
    isAuthenticated: boolean;
    /** Default when backend returns an owner-scoped dashboard record without explicit creator fields */
    defaultWhenScopedToOwner?: boolean;
}

/**
 * Determines whether the currently signed-in user is the creator/owner of a listing.
 * Checks explicit backend flags/IDs when present, and falls back to `defaultWhenScopedToOwner`
 * for owner-scoped dashboard endpoints ("My Listings").
 */
export function resolveIsListingCreator({
    listing,
    currentUserId,
    currentBusinessId,
    currentBusinessName,
    isAuthenticated,
    defaultWhenScopedToOwner = true,
}: ResolveListingOwnerParams): boolean {
    if (!isAuthenticated || !listing || typeof listing !== 'object') {
        return false;
    }

    const raw = listing as ListingOwnershipShape;

    // 1. Explicit backend boolean flag (most authoritative if provided)
    if (typeof raw.isOwner === 'boolean') return raw.isOwner;
    if (typeof raw.canEdit === 'boolean') return raw.canEdit;

    // 2. Explicit creator user ID match (if both are available)
    const creatorUserId =
        raw.createdById ||
        raw.ownerId ||
        raw.userId ||
        raw.host?.userId ||
        (typeof raw.createdBy === 'string' ? raw.createdBy : raw.createdBy?.id) ||
        null;

    if (creatorUserId && currentUserId) {
        return creatorUserId === currentUserId;
    }

    // 3. Explicit business ID match (if both are available)
    const creatorBusinessId = raw.businessId || raw.business?.id || raw.host?.id || null;
    if (creatorBusinessId && currentBusinessId) {
        return creatorBusinessId === currentBusinessId;
    }

    // 4. Host / business name match (if both are available)
    const creatorBusinessName = raw.host?.businessName || raw.business?.businessName || null;
    if (creatorBusinessName && currentBusinessName) {
        return (
            creatorBusinessName.trim().toLowerCase() ===
            currentBusinessName.trim().toLowerCase()
        );
    }

    // 5. Fallback for owner-scoped dashboard endpoints
    return defaultWhenScopedToOwner;
}
