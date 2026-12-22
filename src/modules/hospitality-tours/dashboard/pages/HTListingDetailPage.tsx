import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useBreadcrumbs } from '@shared/context/BreadcrumbContext';
import { CATEGORY_DETAILS } from '@modules/hospitality-tours/data/categoryData';
import { getListingDetailData } from '@modules/hospitality-tours/data/mockListingDetails';
import HTListingDetailView from '@modules/hospitality-tours/components/listing-details/HTListingDetailView';
import HTListingFlowStepper from '@modules/hospitality-tours/components/listing-flow/HTListingFlowStepper';
import type { HTCategoryId } from '@modules/hospitality-tours/components/listing-flow/HTListingFlowTypes';
import {
    mapListingDetailToFormState,
    resolveIsListingCreator,
    type AnyDashboardListingDetail,
} from '@modules/hospitality-tours/components/listing-flow/listingFormMappers';
import { useHospitalityBusinessRole } from '@modules/hospitality-tours/hooks/useHospitalityBusinessRole';
import { useGetMyBusinessQuery } from '../../api/business.api';
import { extractSocialLinks } from '../../utils/exploreDetailMapper';
import type {
    ListingDetailData,
    ListingMetadataBadge,
    ListingReviewItem,
    ListingGalleryPhoto,
    CountdownTimerData,
} from '../../types/listingDetailsTypes';
import {
    useGetDestinationListingByIdQuery,
    useGetDestinationReviewsQuery,
    useDeleteDestinationListingMutation,
    useAddDestinationReviewMutation,
} from '../../api/destinations.api';
import {
    useGetEventListingByIdQuery,
    useGetEventReviewsQuery,
    useDeleteEventListingMutation,
    useAddEventReviewMutation,
} from '../../api/events.api';
import {
    useGetParkListingByIdQuery,
    useGetParkReviewsQuery,
    useDeleteParkListingMutation,
    useAddParkReviewMutation,
} from '../../api/parks.api';
import {
    useGetHotelListingByIdQuery,
    useGetHotelReviewsQuery,
    useDeleteHotelListingMutation,
    useAddHotelReviewMutation,
} from '../../api/hotels.api';
import {
    useGetArtListingByIdQuery,
    useGetArtReviewsQuery,
    useDeleteArtListingMutation,
    useAddArtReviewMutation,
} from '../../api/arts.api';
import { showSuccessToast, showErrorToast } from '@shared/components/Toast/Toast';
import { FiAlertCircle, FiArrowLeft } from 'react-icons/fi';

export default function HTListingDetailPage() {
    const { categoryId, listingId } = useParams<{ categoryId: string; listingId: string }>();
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        setIsEditing(false);
    }, [categoryId, listingId]);

    const { user, isAuthenticated, hasBusinessOwnerRole } = useHospitalityBusinessRole();
    const { data: myBusinessResponse } = useGetMyBusinessQuery(undefined, {
        skip: !isAuthenticated || !hasBusinessOwnerRole,
    });
    const myBusiness = myBusinessResponse?.data ?? null;

    const isCitiesDestinations = categoryId === 'cities-destinations';
    const isEventsFestivals = categoryId === 'events-festivals';
    const isParksNature = categoryId === 'parks-nature';
    const isHotelResorts = categoryId === 'hotel-resorts';
    const isArtsCulture = categoryId === 'arts-culture';

    const validCategoryId: HTCategoryId | null = isCitiesDestinations
        ? 'cities-destinations'
        : isEventsFestivals
          ? 'events-festivals'
          : isParksNature
            ? 'parks-nature'
            : isHotelResorts
              ? 'hotel-resorts'
              : isArtsCulture
                ? 'arts-culture'
                : null;

    // Track current timestamp via state + interval so render stays pure and countdown updates live
    const [now, setNow] = useState<number>(() => Date.now());

    useEffect(() => {
        if (!isEventsFestivals) return;
        const intervalId = window.setInterval(() => {
            setNow(Date.now());
        }, 60_000);
        return () => window.clearInterval(intervalId);
    }, [isEventsFestivals]);

    // 1. Live queries for Destinations
    const {
        data: destinationResponse,
        isLoading: isLoadingDestination,
        isError: isDestinationError,
        error: destinationError,
        refetch: refetchDestination,
    } = useGetDestinationListingByIdQuery(listingId || '', {
        skip: !isCitiesDestinations || !listingId,
    });

    const { data: destinationReviewsResponse } = useGetDestinationReviewsQuery(listingId || '', {
        skip: !isCitiesDestinations || !listingId,
    });

    // 2. Live queries for Events
    const {
        data: eventResponse,
        isLoading: isLoadingEvent,
        isError: isEventError,
        error: eventError,
        refetch: refetchEvent,
    } = useGetEventListingByIdQuery(listingId || '', {
        skip: !isEventsFestivals || !listingId,
    });

    const { data: eventReviewsResponse } = useGetEventReviewsQuery(listingId || '', {
        skip: !isEventsFestivals || !listingId,
    });

    // 3. Live queries for Parks & Nature
    const {
        data: parkResponse,
        isLoading: isLoadingPark,
        isError: isParkError,
        error: parkError,
        refetch: refetchPark,
    } = useGetParkListingByIdQuery(listingId || '', {
        skip: !isParksNature || !listingId,
    });

    const { data: parkReviewsResponse } = useGetParkReviewsQuery(listingId || '', {
        skip: !isParksNature || !listingId,
    });

    // 4. Live queries for Hotels & Resorts
    const {
        data: hotelResponse,
        isLoading: isLoadingHotel,
        isError: isHotelError,
        error: hotelError,
        refetch: refetchHotel,
    } = useGetHotelListingByIdQuery(listingId || '', {
        skip: !isHotelResorts || !listingId,
    });

    const { data: hotelReviewsResponse } = useGetHotelReviewsQuery(listingId || '', {
        skip: !isHotelResorts || !listingId,
    });

    // 5. Live queries for Arts & Culture
    const {
        data: artResponse,
        isLoading: isLoadingArt,
        isError: isArtError,
        error: artError,
        refetch: refetchArt,
    } = useGetArtListingByIdQuery(listingId || '', {
        skip: !isArtsCulture || !listingId,
    });

    const { data: artReviewsResponse } = useGetArtReviewsQuery(listingId || '', {
        skip: !isArtsCulture || !listingId,
    });

    // Mutations
    const [deleteDestination] = useDeleteDestinationListingMutation();
    const [addDestinationReview] = useAddDestinationReviewMutation();
    const [deleteEvent] = useDeleteEventListingMutation();
    const [addEventReview] = useAddEventReviewMutation();
    const [deletePark] = useDeleteParkListingMutation();
    const [addParkReview] = useAddParkReviewMutation();
    const [deleteHotel] = useDeleteHotelListingMutation();
    const [addHotelReview] = useAddHotelReviewMutation();
    const [deleteArt] = useDeleteArtListingMutation();
    const [addArtReview] = useAddArtReviewMutation();

    const categoryTitle = useMemo(() => {
        if (categoryId && CATEGORY_DETAILS[categoryId]) {
            return CATEGORY_DETAILS[categoryId].title;
        }
        return 'Listings';
    }, [categoryId]);

    // Format destination backend response into standard UI format
    const liveDestinationData = useMemo<ListingDetailData | null>(() => {
        const dest = destinationResponse?.data;
        if (!dest) return null;

        const metadata: ListingMetadataBadge[] = [
            {
                icon: 'location',
                label: [dest.city, dest.state?.name].filter(Boolean).join(', ') || 'Nigeria',
            },
        ];

        if (dest.fromDate && dest.toDate) {
            try {
                const f = new Date(dest.fromDate);
                const t = new Date(dest.toDate);
                metadata.push({
                    icon: 'calendar',
                    label: `${f.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
                });
            } catch {
                metadata.push({ icon: 'calendar', label: `${dest.fromDate} - ${dest.toDate}` });
            }
        }

        if (dest.expectedNumber) {
            metadata.push({
                icon: 'attendance',
                label: `${dest.expectedNumber} Expected Visitors`,
            });
        }

        const galleryPhotos: ListingGalleryPhoto[] = (dest.galleryPhotoUrls || []).map((url, i) => ({
            id: String(i),
            url,
            isHero: i === 0,
        }));

        const reviewsList: ListingReviewItem[] = (destinationReviewsResponse?.data || []).map((r) => ({
            id: r.id,
            authorName: `${r.reviewer.firstName} ${r.reviewer.lastName}`.trim() || 'Anonymous Guest',
            authorEmail: r.reviewer.email,
            authorAvatar: r.reviewer.imgUrl,
            rating: r.rating,
            comment: r.comment,
            date: new Date(r.createdAt).toLocaleDateString('en-US', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }),
        }));

        return {
            id: dest.id,
            title: dest.name,
            heroTitle: dest.name,
            categoryId: 'cities-destinations',
            categoryTitle: 'Cities & Destinations',
            description: dest.description,
            coverImage: dest.coverPhotoUrl || '/assets/images/ht_hero_slide_1.png',
            metadata,
            aboutTitle: `About ${dest.name}`,
            aboutParagraphs: [dest.description],
            socialLinks: extractSocialLinks(dest),
            locationMap: {
                address: dest.address,
                latitude: dest.latitude,
                longitude: dest.longitude,
            },
            featuresTitle: 'Features & Amenities',
            features: dest.amenities || [],
            galleryTitle: 'Destination Gallery',
            galleryPhotos,
            reviewsTitle: 'Guest Reviews',
            reviews: reviewsList,
            sidebarTitle: 'Visiting Details',
            pricingCard: {
                title: 'General Admission',
                price: dest.price ? `₦${Number(dest.price).toLocaleString()}` : 'Free Entry',
                perks: dest.amenities && dest.amenities.length > 0 ? dest.amenities : ['Access to landmark'],
                isDefault: true,
            },
        };
    }, [destinationResponse, destinationReviewsResponse]);

    // Format event backend response into standard UI format
    const liveEventData = useMemo<ListingDetailData | null>(() => {
        const ev = eventResponse?.data;
        if (!ev) return null;

        const metadata: ListingMetadataBadge[] = [
            {
                icon: 'location',
                label: [ev.city, ev.state?.name].filter(Boolean).join(', ') || 'Nigeria',
            },
            {
                icon: 'calendar',
                label: `${ev.startDate} ${ev.startTime}${ev.endDate ? ` - ${ev.endDate}` : ''}`,
            },
        ];

        if (ev.expectedAttendees) {
            metadata.push({
                icon: 'attendance',
                label: `${ev.expectedAttendees} Expected Attendees`,
            });
        }

        // Countdown timer if in future
        let countdown: CountdownTimerData | undefined;
        const eventTime = ev.startsAt ? new Date(ev.startsAt).getTime() : new Date(`${ev.startDate}T${ev.startTime}`).getTime();
        const diff = eventTime - now;
        if (diff > 0) {
            countdown = {
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((diff / (1000 * 60)) % 60),
            };
        }

        const galleryPhotos: ListingGalleryPhoto[] = (ev.galleryPhotoUrls || []).map((url, i) => ({
            id: String(i),
            url,
            isHero: i === 0,
        }));

        const reviewsList: ListingReviewItem[] = (eventReviewsResponse?.data || []).map((r) => ({
            id: r.id,
            authorName: `${r.reviewer.firstName} ${r.reviewer.lastName}`.trim() || 'Anonymous Guest',
            authorEmail: r.reviewer.email,
            authorAvatar: r.reviewer.imgUrl,
            rating: r.rating,
            comment: r.comment,
            date: new Date(r.createdAt).toLocaleDateString('en-US', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }),
        }));

        const scheduleItems = ev.schedule?.map((s) => ({
            id: s.id,
            time: s.time,
            title: s.title,
            description: s.description || `${s.city}${s.state?.name ? `, ${s.state.name}` : ''}`,
        }));

        const pricingCard =
            ev.ticketTiers && ev.ticketTiers.length > 0
                ? ev.ticketTiers.map((t) => ({
                      id: t.id,
                      title: t.name,
                      price: Number(t.price) === 0 ? 'Free Entry' : `₦${Number(t.price).toLocaleString()}`,
                      perks: [t.description || 'Access to event', `${t.availableQuantity} passes available`].filter(
                          Boolean
                      ),
                  }))
                : {
                      title: 'General Admission',
                      price: 'Free Entry',
                      perks: ['Event Admission'],
                      isDefault: true,
                  };

        return {
            id: ev.id,
            title: ev.name,
            heroTitle: ev.name,
            categoryId: 'events-festivals',
            categoryTitle: 'Festival',
            description: ev.description,
            coverImage: ev.coverPhotoUrl || '/assets/images/ht_hero_slide_2.png',
            metadata,
            countdown,
            aboutTitle: `About ${ev.name}`,
            aboutParagraphs: [ev.description],
            socialLinks: extractSocialLinks(ev),
            locationMap: {
                address: ev.address,
                latitude: ev.latitude,
                longitude: ev.longitude,
            },
            featuresTitle: 'Event Features & Amenities',
            features: ev.amenities || [],
            scheduleTitle: 'Festival & Event Schedule',
            scheduleItems,
            galleryTitle: 'Event Gallery',
            galleryPhotos,
            liveStream: ev.videoTourUrl
                ? {
                      startDateText: `${ev.startDate} ${ev.startTime}`,
                      youtubeUrl: ev.videoTourUrl,
                  }
                : undefined,
            reviewsTitle: 'Guest & Attendee Reviews',
            reviews: reviewsList,
            sidebarTitle: 'Ticket Types',
            pricingCard,
        };
    }, [eventResponse, eventReviewsResponse, now]);

    // Format park backend response into standard UI format
    const liveParkData = useMemo<ListingDetailData | null>(() => {
        const park = parkResponse?.data;
        if (!park) return null;

        const metadata: ListingMetadataBadge[] = [
            {
                icon: 'location',
                label: [park.city, park.state?.name].filter(Boolean).join(', ') || 'Nigeria',
            },
        ];

        const galleryPhotos: ListingGalleryPhoto[] = (park.galleryPhotoUrls || []).map((url, i) => ({
            id: String(i),
            url,
            isHero: i === 0,
        }));

        const reviewsList: ListingReviewItem[] = (parkReviewsResponse?.data || []).map((r) => ({
            id: r.id,
            authorName: `${r.reviewer.firstName} ${r.reviewer.lastName}`.trim() || 'Anonymous Visitor',
            authorEmail: r.reviewer.email,
            authorAvatar: r.reviewer.imgUrl,
            rating: r.rating,
            comment: r.comment,
            date: new Date(r.createdAt).toLocaleDateString('en-US', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }),
        }));

        const pricingCard =
            park.ticketTiers && park.ticketTiers.length > 0
                ? park.ticketTiers.map((t) => ({
                      id: t.id,
                      title: t.name,
                      price: Number(t.price) === 0 ? 'Free Entry' : `₦${Number(t.price).toLocaleString()}`,
                      perks: [t.description || 'Park admission', `${t.availableQuantity} passes available`].filter(
                          Boolean
                      ),
                  }))
                : {
                      title: 'General Admission',
                      price: 'Free Entry',
                      perks: ['Park Admission'],
                      isDefault: true,
                  };

        return {
            id: park.id,
            title: park.name,
            heroTitle: park.name,
            categoryId: 'parks-nature',
            categoryTitle: 'Parks & Nature',
            description: park.description,
            coverImage: park.coverPhotoUrl || '/assets/images/ht_hero_slide_3.png',
            metadata,
            aboutTitle: `About ${park.name}`,
            aboutParagraphs: [park.description],
            socialLinks: extractSocialLinks(park),
            locationMap: {
                address: park.address,
                latitude: park.latitude,
                longitude: park.longitude,
            },
            featuresTitle: 'Park Amenities & Features',
            features: park.amenities || [],
            galleryTitle: 'Park Gallery',
            galleryPhotos,
            liveStream: park.promotionalVideoUrl
                ? {
                      startDateText: 'Featured Video Tour',
                      youtubeUrl: park.promotionalVideoUrl,
                  }
                : undefined,
            reviewsTitle: 'Visitor & Tourist Reviews',
            reviews: reviewsList,
            sidebarTitle: 'Admission & Passes',
            pricingCard,
        };
    }, [parkResponse, parkReviewsResponse]);

    // Format hotel backend response into standard UI format
    const liveHotelData = useMemo<ListingDetailData | null>(() => {
        const hotel = hotelResponse?.data;
        if (!hotel) return null;

        const metadata: ListingMetadataBadge[] = [
            {
                icon: 'location',
                label: [hotel.city, hotel.state?.name].filter(Boolean).join(', ') || 'Nigeria',
            },
            {
                icon: 'time',
                label: `Check-in: ${hotel.checkInTime} · Check-out: ${hotel.checkOutTime}`,
            },
        ];

        if (hotel.cancellationPolicy) {
            metadata.push({
                icon: 'custom',
                label: `${hotel.cancellationPolicy.charAt(0).toUpperCase() + hotel.cancellationPolicy.slice(1)} Cancellation`,
            });
        }

        const galleryPhotos: ListingGalleryPhoto[] = (hotel.galleryPhotoUrls || []).map((url, i) => ({
            id: String(i),
            url,
            isHero: i === 0,
        }));

        const reviewsList: ListingReviewItem[] = (hotelReviewsResponse?.data || []).map((r) => ({
            id: r.id,
            authorName: `${r.reviewer.firstName} ${r.reviewer.lastName}`.trim() || 'Anonymous Guest',
            authorEmail: r.reviewer.email,
            authorAvatar: r.reviewer.imgUrl,
            rating: r.rating,
            comment: r.comment,
            date: new Date(r.createdAt).toLocaleDateString('en-US', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }),
        }));

        // Build house rules list
        const houseRuleTexts: string[] = [];
        if (hotel.houseRules) {
            if (hotel.houseRules.petsAllowed) houseRuleTexts.push('🐾 Pets Allowed');
            else houseRuleTexts.push('🚫 No Pets');

            if (hotel.houseRules.childrenWelcome) houseRuleTexts.push('👶 Children Welcome');
            if (hotel.houseRules.smokingAllowed) houseRuleTexts.push('🚬 Smoking Allowed');
            else houseRuleTexts.push('🚭 No Smoking');

            if (hotel.houseRules.eventsAllowed) houseRuleTexts.push('🎉 Events Allowed');
        }

        const pricingCard =
            hotel.rooms && hotel.rooms.length > 0
                ? hotel.rooms.map((room) => ({
                      id: room.id,
                      title: room.name,
                      price: `₦${Number(room.pricePerNight).toLocaleString()}/night`,
                      perks: [
                          room.maxGuests ? `Up to ${room.maxGuests} guests` : '',
                          room.roomCount ? `${room.roomCount} room(s) available` : '',
                          room.description || '',
                          ...(room.amenities || []),
                      ].filter(Boolean),
                  }))
                : {
                      title: 'Room Reservations',
                      price: 'Contact for rates',
                      perks: ['Contact front desk for room availability and pricing'],
                      isDefault: true,
                  };

        const aboutParas = [hotel.description];
        if (hotel.additionalNote) {
            aboutParas.push(`Note: ${hotel.additionalNote}`);
        }

        return {
            id: hotel.id,
            title: hotel.name,
            heroTitle: hotel.name,
            categoryId: 'hotel-resorts',
            categoryTitle: 'Hotel & Resorts',
            description: hotel.description,
            coverImage: hotel.coverPhotoUrl || '/assets/images/ht_hero_slide_4.png',
            metadata,
            aboutTitle: `About ${hotel.name}`,
            aboutParagraphs: aboutParas,
            socialLinks: extractSocialLinks(hotel),
            locationMap: {
                address: hotel.address,
                latitude: hotel.latitude,
                longitude: hotel.longitude,
            },
            featuresTitle: 'Hotel Amenities & House Rules',
            features: [
                ...(hotel.amenities || []),
                ...houseRuleTexts,
            ],
            galleryTitle: 'Hotel & Room Gallery',
            galleryPhotos,
            liveStream: (hotel.videoTourUrl || hotel.promotionalVideoUrl)
                ? {
                      startDateText: 'Video Tour',
                      youtubeUrl: hotel.videoTourUrl || hotel.promotionalVideoUrl,
                  }
                : undefined,
            reviewsTitle: 'Guest Reviews & Ratings',
            reviews: reviewsList,
            sidebarTitle: 'Available Rooms & Rates',
            pricingCard,
        };
    }, [hotelResponse, hotelReviewsResponse]);

    // Format arts & culture backend response into standard UI format
    const liveArtData = useMemo<ListingDetailData | null>(() => {
        const art = artResponse?.data;
        if (!art) return null;

        const metadata: ListingMetadataBadge[] = [
            {
                icon: 'location',
                label: [art.city, art.state?.name].filter(Boolean).join(', ') || 'Nigeria',
            },
        ];

        if (art.openingTime && art.closingTime) {
            metadata.push({
                icon: 'time',
                label: `Open: ${art.openingTime} - ${art.closingTime}`,
            });
        }

        const galleryPhotos: ListingGalleryPhoto[] = (art.galleryPhotoUrls || []).map((url, i) => ({
            id: String(i),
            url,
            isHero: i === 0,
        }));

        const reviewsList: ListingReviewItem[] = (artReviewsResponse?.data || []).map((r) => ({
            id: r.id,
            authorName: `${r.reviewer.firstName} ${r.reviewer.lastName}`.trim() || 'Anonymous Visitor',
            authorEmail: r.reviewer.email,
            authorAvatar: r.reviewer.imgUrl,
            rating: r.rating,
            comment: r.comment,
            date: new Date(r.createdAt).toLocaleDateString('en-US', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }),
        }));

        const pricingCard =
            art.ticketTiers && art.ticketTiers.length > 0
                ? art.ticketTiers.map((t) => ({
                      id: t.id,
                      title: t.name,
                      price: Number(t.price) === 0 ? 'Free Entry' : `₦${Number(t.price).toLocaleString()}`,
                      perks: [t.description || 'General Admission', `${t.availableQuantity} passes available`].filter(
                          Boolean
                      ),
                  }))
                : {
                      title: 'General Admission',
                      price: 'Free Entry',
                      perks: ['Free Entry to Venue'],
                      isDefault: true,
                  };

        return {
            id: art.id,
            title: art.name,
            heroTitle: art.name,
            categoryId: 'arts-culture',
            categoryTitle: 'Arts & Culture',
            description: art.description,
            coverImage: art.coverPhotoUrl || '/assets/images/ht_hero_slide_1.png',
            metadata,
            aboutTitle: `About ${art.name}`,
            aboutParagraphs: [art.description],
            socialLinks: extractSocialLinks(art),
            locationMap: {
                address: art.address,
                latitude: art.latitude,
                longitude: art.longitude,
            },
            featuresTitle: 'Venue Facilities & Amenities',
            features: art.amenities || [],
            galleryTitle: 'Venue Gallery',
            galleryPhotos,
            liveStream: (art.videoTourUrl || art.promotionalVideoUrl)
                ? {
                      startDateText: 'Video Tour',
                      youtubeUrl: art.videoTourUrl || art.promotionalVideoUrl,
                  }
                : undefined,
            reviewsTitle: 'Visitor & Art Lover Reviews',
            reviews: reviewsList,
            sidebarTitle: 'Admission & Tickets',
            pricingCard,
        };
    }, [artResponse, artReviewsResponse]);

    // Fallback data for other categories (until their endpoints are implemented)
    const fallbackData = useMemo(() => {
        return getListingDetailData(listingId, categoryId);
    }, [listingId, categoryId]);

    const isLiveCategory =
        isCitiesDestinations ||
        isEventsFestivals ||
        isParksNature ||
        isHotelResorts ||
        isArtsCulture;

    const listingData = isCitiesDestinations
        ? (liveDestinationData || fallbackData)
        : isEventsFestivals
        ? (liveEventData || fallbackData)
        : isParksNature
        ? (liveParkData || fallbackData)
        : isHotelResorts
        ? (liveHotelData || fallbackData)
        : isArtsCulture
        ? (liveArtData || fallbackData)
        : fallbackData;

    const isLoading = isCitiesDestinations
        ? isLoadingDestination
        : isEventsFestivals
        ? isLoadingEvent
        : isParksNature
        ? isLoadingPark
        : isHotelResorts
        ? isLoadingHotel
        : isArtsCulture
        ? isLoadingArt
        : false;
    const isError = isCitiesDestinations
        ? isDestinationError
        : isEventsFestivals
        ? isEventError
        : isParksNature
        ? isParkError
        : isHotelResorts
        ? isHotelError
        : isArtsCulture
        ? isArtError
        : false;
    const currentError = isCitiesDestinations
        ? destinationError
        : isEventsFestivals
        ? eventError
        : isParksNature
        ? parkError
        : isHotelResorts
        ? hotelError
        : isArtsCulture
        ? artError
        : undefined;

    const activeRawListing: AnyDashboardListingDetail | null = isCitiesDestinations
        ? (destinationResponse?.data ?? null)
        : isEventsFestivals
          ? (eventResponse?.data ?? null)
          : isParksNature
            ? (parkResponse?.data ?? null)
            : isHotelResorts
              ? (hotelResponse?.data ?? null)
              : isArtsCulture
                ? (artResponse?.data ?? null)
                : null;

    const isListingCreator = useMemo(
        () =>
            resolveIsListingCreator({
                listing: activeRawListing,
                currentUserId: user?.id,
                currentBusinessId: myBusiness?.id,
                currentBusinessName: myBusiness?.businessName,
                isAuthenticated,
                defaultWhenScopedToOwner: true,
            }),
        [activeRawListing, user?.id, myBusiness?.id, myBusiness?.businessName, isAuthenticated],
    );

    const editInitialValues = useMemo(() => {
        if (!validCategoryId || !activeRawListing) return undefined;
        return mapListingDetailToFormState(validCategoryId, activeRawListing);
    }, [validCategoryId, activeRawListing]);

    // Dynamic breadcrumbs
    useBreadcrumbs(
        useMemo(
            () => [
                { label: 'Listings', path: '/hospitality-tours/dashboard/my-listings' },
                {
                    label: categoryTitle,
                    path: categoryId ? `/hospitality-tours/dashboard/my-listings/${categoryId}` : undefined,
                },
                {
                    label: listingData?.title || 'Listing Details',
                    path:
                        isEditing && categoryId && listingId
                            ? `/hospitality-tours/dashboard/my-listings/${categoryId}/${listingId}`
                            : undefined,
                },
                ...(isEditing ? [{ label: 'Edit Listing' }] : []),
            ],
            [categoryTitle, categoryId, listingData?.title, isEditing, listingId],
        ),
    );

    const handleBack = () => {
        if (categoryId) {
            navigate(`/hospitality-tours/dashboard/my-listings/${categoryId}`);
        } else {
            navigate('/hospitality-tours/dashboard/my-listings');
        }
    };

    const handleEdit = () => {
        if (!isListingCreator || !activeRawListing) return;
        setIsEditing(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEditComplete = () => {
        setIsEditing(false);
        if (isCitiesDestinations) refetchDestination();
        if (isEventsFestivals) refetchEvent();
        if (isParksNature) refetchPark();
        if (isHotelResorts) refetchHotel();
        if (isArtsCulture) refetchArt();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async () => {
        if (!listingId) return;
        try {
            if (isCitiesDestinations) {
                await deleteDestination(listingId).unwrap();
                showSuccessToast('Listing Deleted', 'The listing has been successfully removed.');
            } else if (isEventsFestivals) {
                await deleteEvent(listingId).unwrap();
                showSuccessToast('Event Deleted', 'The event has been successfully removed.');
            } else if (isParksNature) {
                await deletePark(listingId).unwrap();
                showSuccessToast('Park Deleted', 'The park listing has been successfully removed.');
            } else if (isHotelResorts) {
                await deleteHotel(listingId).unwrap();
                showSuccessToast('Hotel Deleted', 'The hotel listing has been successfully removed.');
            } else if (isArtsCulture) {
                await deleteArt(listingId).unwrap();
                showSuccessToast('Listing Deleted', 'The Arts & Culture listing has been successfully removed.');
            } else {
                showSuccessToast('Listing Deleted', `"${listingData?.title}" deleted successfully.`);
            }

            if (categoryId) {
                navigate(`/hospitality-tours/dashboard/my-listings/${categoryId}`);
            } else {
                navigate('/hospitality-tours/dashboard/my-listings');
            }
        } catch (err: any) {
            showErrorToast('Delete Failed', err?.data?.message || err?.message || 'Failed to delete listing.');
        }
    };

    const handleAddReview = async (ratingVal: number, commentVal: string) => {
        if (!listingId) return;
        if (isCitiesDestinations) {
            const res = await addDestinationReview({
                id: listingId,
                payload: { rating: ratingVal, comment: commentVal },
            }).unwrap();
            showSuccessToast('Review Submitted', res.message || 'Thank you for your review!');
        } else if (isEventsFestivals) {
            const res = await addEventReview({
                id: listingId,
                payload: { rating: ratingVal, comment: commentVal },
            }).unwrap();
            showSuccessToast('Review Submitted', res.message || 'Thank you for your review!');
        } else if (isParksNature) {
            const res = await addParkReview({
                id: listingId,
                payload: { rating: ratingVal, comment: commentVal },
            }).unwrap();
            showSuccessToast('Review Submitted', res.message || 'Thank you for your review!');
        } else if (isHotelResorts) {
            const res = await addHotelReview({
                id: listingId,
                payload: { rating: ratingVal, comment: commentVal },
            }).unwrap();
            showSuccessToast('Review Submitted', res.message || 'Thank you for your review!');
        } else if (isArtsCulture) {
            const res = await addArtReview({
                id: listingId,
                payload: { rating: ratingVal, comment: commentVal },
            }).unwrap();
            showSuccessToast('Review Submitted', res.message || 'Thank you for your review!');
        }
    };

    // Loading State
    if (isLiveCategory && isLoading) {
        return (
            <div className="max-w-7xl mx-auto py-16 text-center space-y-4">
                <div className="inline-block h-8 w-8 rounded-full border-4 border-slate-200 border-t-[#002E62] animate-spin" />
                <p className="text-sm text-slate-500 font-medium">Loading listing details...</p>
            </div>
        );
    }

    // Error State
    if (isLiveCategory && isError) {
        return (
            <div className="max-w-xl mx-auto py-16 text-center space-y-4 bg-white border border-red-200 rounded-2xl p-8 shadow-xs">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-red-100 text-red-600">
                    <FiAlertCircle className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">Listing Not Found</h3>
                <p className="text-sm text-slate-600">
                    {(currentError as any)?.data?.message || 'Unable to load details for this listing.'}
                </p>
                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            categoryId
                                ? `/hospitality-tours/dashboard/my-listings/${categoryId}`
                                : '/hospitality-tours/dashboard/my-listings'
                        )
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#002E62] text-white rounded-lg text-sm font-semibold hover:bg-[#072440] transition-colors"
                >
                    <FiArrowLeft className="h-4 w-4" />
                    <span>Back to Listings</span>
                </button>
            </div>
        );
    }

    if (isEditing && validCategoryId && listingId && editInitialValues) {
        return (
            <div className="max-w-7xl mx-auto pb-12">
                <HTListingFlowStepper
                    key={`edit-${validCategoryId}-${listingId}`}
                    categoryId={validCategoryId}
                    mode="edit"
                    listingId={listingId}
                    initialValues={editInitialValues}
                    onComplete={handleEditComplete}
                    onCancel={() => setIsEditing(false)}
                />
            </div>
        );
    }

    return (
        <HTListingDetailView
            data={listingData}
            onBack={handleBack}
            onEdit={isListingCreator && activeRawListing ? handleEdit : undefined}
            onDelete={isListingCreator && activeRawListing ? handleDelete : undefined}
            onAddReview={isLiveCategory ? handleAddReview : undefined}
        />
    );
}
