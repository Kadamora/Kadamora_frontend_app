import React, { useCallback, useMemo, useState } from 'react';
import type {
    HTCategoryId,
    HTListingFormState,
    ScheduleItem,
    TicketType,
    RoomType,
    PricingOption,
    GalleryItem,
} from './HTListingFlowTypes';
import { HTListingFormContext, type HTListingFormContextValue } from './useHTListingForm';

// Re-export types so existing consumers importing from this file keep working
export type {
    HTCategoryId,
    SocialMedia,
    HTListingFormState,
    ScheduleItem,
    RoomType,
    TicketType,
    PricingOption,
    GalleryItem,
} from './HTListingFlowTypes';

const createInitialState = (): HTListingFormState => ({
    name: '',
    eventType: '',
    category: '',
    expectedAttendees: '',
    videoTourUrl: '',
    description: '',
    tags: [],
    postOnTimeline: false,
    fromDate: '',
    toDate: '',
    price: '',
    expectedNumber: '',
    state: '',
    stateId: '',
    city: '',
    address: '',
    pinLocation: '',
    phone: '',
    email: '',
    socialMedia: { facebook: '', instagram: '', twitter: '' },
    startDate: '',
    startTime: '10:00',
    endDate: '',
    endTime: '',
    eventFromDate: '',
    eventToDate: '',
    eventVenue: '',
    scheduleItems: [],
    amenities: [],
    roomTypes: [],
    hotelAmenities: [],
    checkInTime: '',
    checkOutTime: '',
    cancellationPolicy: 'flexible',
    petsAllowed: false,
    childrenWelcome: false,
    smokingAllowed: false,
    eventsAllowed: false,
    additionalNote: '',
    extraPolicies: '',
    ticketTypes: [],
    ticketingPlatform: '',
    bookingLink: '',
    pricingOptions: [],
    openingTime: '',
    closingTime: '',
    coverPhoto: null,
    coverPhotoUrl: null,
    photoGallery: [],
    promotionalVideo: null,
    promotionalVideoUrl: null,
    coverPhotoPreview: null,
    galleryPreviews: [],
    videoPreview: null,
});

const revokeBlobUrl = (url: string | null | undefined) => {
    if (url && url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
    }
};

// ─── Provider ─────────────────────────────────────────────────────────────────

interface ProviderProps {
    categoryId: HTCategoryId;
    initialValues?: Partial<HTListingFormState>;
    children: React.ReactNode;
}

export const HTListingFormProvider: React.FC<ProviderProps> = ({
    categoryId,
    initialValues,
    children,
}) => {
    const [formState, setFormState] = useState<HTListingFormState>(() => {
        const base = createInitialState();
        if (!initialValues) return base;
        return {
            ...base,
            ...initialValues,
            socialMedia: {
                ...base.socialMedia,
                ...(initialValues.socialMedia ?? {}),
            },
        };
    });

    const updateField = useCallback(<K extends keyof HTListingFormState>(
        key: K,
        value: HTListingFormState[K],
    ) => {
        setFormState((prev) => ({ ...prev, [key]: value }));
    }, []);

    const addTag = useCallback((tag: string) => {
        const trimmed = tag.trim();
        if (!trimmed) return;
        setFormState((prev) => ({
            ...prev,
            tags: prev.tags.includes(trimmed) ? prev.tags : [...prev.tags, trimmed],
        }));
    }, []);

    const removeTag = useCallback((tag: string) => {
        setFormState((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
    }, []);

    const toggleAmenity = useCallback((amenity: string) => {
        setFormState((prev) => ({
            ...prev,
            amenities: prev.amenities.includes(amenity)
                ? prev.amenities.filter((a) => a !== amenity)
                : [...prev.amenities, amenity],
        }));
    }, []);

    const addCustomAmenity = useCallback((amenity: string) => {
        const trimmed = amenity.trim();
        if (!trimmed) return;
        setFormState((prev) => ({
            ...prev,
            amenities: prev.amenities.includes(trimmed) ? prev.amenities : [...prev.amenities, trimmed],
        }));
    }, []);

    const addScheduleItem = useCallback((item: Omit<ScheduleItem, 'id'>) => {
        setFormState((prev) => ({
            ...prev,
            scheduleItems: [...prev.scheduleItems, { ...item, id: crypto.randomUUID() }],
        }));
    }, []);

    const updateScheduleItem = useCallback((id: string, updates: Partial<ScheduleItem>) => {
        setFormState((prev) => ({
            ...prev,
            scheduleItems: prev.scheduleItems.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        }));
    }, []);

    const removeScheduleItem = useCallback((id: string) => {
        setFormState((prev) => ({
            ...prev,
            scheduleItems: prev.scheduleItems.filter((s) => s.id !== id),
        }));
    }, []);

    const addTicketType = useCallback((ticket: Omit<TicketType, 'id'>) => {
        setFormState((prev) => ({
            ...prev,
            ticketTypes: [...prev.ticketTypes, { ...ticket, id: crypto.randomUUID() }],
        }));
    }, []);

    const removeTicketType = useCallback((id: string) => {
        setFormState((prev) => ({
            ...prev,
            ticketTypes: prev.ticketTypes.filter((t) => t.id !== id),
        }));
    }, []);

    const updateTicketType = useCallback((id: string, updates: Partial<TicketType>) => {
        setFormState((prev) => ({
            ...prev,
            ticketTypes: prev.ticketTypes.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }));
    }, []);

    const addRoomType = useCallback((room: Omit<RoomType, 'id'>) => {
        setFormState((prev) => ({
            ...prev,
            roomTypes: [...prev.roomTypes, { ...room, id: crypto.randomUUID() }],
        }));
    }, []);

    const updateRoomType = useCallback((id: string, updates: Partial<RoomType>) => {
        setFormState((prev) => ({
            ...prev,
            roomTypes: prev.roomTypes.map((r) => (r.id === id ? { ...r, ...updates } : r)),
        }));
    }, []);

    const removeRoomType = useCallback((id: string) => {
        setFormState((prev) => ({
            ...prev,
            roomTypes: prev.roomTypes.filter((r) => r.id !== id),
        }));
    }, []);

    const addPricingOption = useCallback((option: Omit<PricingOption, 'id'>) => {
        setFormState((prev) => ({
            ...prev,
            pricingOptions: [...prev.pricingOptions, { ...option, id: crypto.randomUUID() }],
        }));
    }, []);

    const updatePricingOption = useCallback((id: string, updates: Partial<PricingOption>) => {
        setFormState((prev) => ({
            ...prev,
            pricingOptions: prev.pricingOptions.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        }));
    }, []);

    const removePricingOption = useCallback((id: string) => {
        setFormState((prev) => ({
            ...prev,
            pricingOptions: prev.pricingOptions.filter((p) => p.id !== id),
        }));
    }, []);

    const setCoverPhoto = useCallback((file: File | null) => {
        setFormState((prev) => {
            revokeBlobUrl(prev.coverPhotoPreview);
            return {
                ...prev,
                coverPhoto: file,
                coverPhotoUrl: null,
                coverPhotoPreview: file ? URL.createObjectURL(file) : null,
            };
        });
    }, []);

    const setCoverPhotoUrl = useCallback((url: string | null) => {
        setFormState((prev) => {
            revokeBlobUrl(prev.coverPhotoPreview);
            return {
                ...prev,
                coverPhoto: null,
                coverPhotoUrl: url,
                coverPhotoPreview: url,
            };
        });
    }, []);

    const addGalleryPhotos = useCallback((files: File[]) => {
        const newItems: GalleryItem[] = files.map((file) => ({
            id: crypto.randomUUID(),
            file,
            previewUrl: URL.createObjectURL(file),
        }));
        setFormState((prev) => ({
            ...prev,
            photoGallery: [...prev.photoGallery, ...files],
            galleryPreviews: [...prev.galleryPreviews, ...newItems],
        }));
    }, []);

    const addExistingGalleryPhotos = useCallback((urls: string[]) => {
        setFormState((prev) => {
            const existingUrls = new Set(
                prev.galleryPreviews
                    .map((g) => g.remoteUrl ?? g.previewUrl)
                    .filter(Boolean),
            );
            if (prev.coverPhotoUrl) {
                existingUrls.add(prev.coverPhotoUrl);
            }

            const newItems: GalleryItem[] = [];
            for (const url of urls) {
                if (!url || existingUrls.has(url)) continue;
                existingUrls.add(url);
                newItems.push({
                    id: crypto.randomUUID(),
                    remoteUrl: url,
                    previewUrl: url,
                });
            }

            if (newItems.length === 0) return prev;
            return {
                ...prev,
                galleryPreviews: [...prev.galleryPreviews, ...newItems],
            };
        });
    }, []);

    const removeGalleryPhoto = useCallback((id: string) => {
        setFormState((prev) => {
            const target = prev.galleryPreviews.find((g) => g.id === id);
            if (target) revokeBlobUrl(target.previewUrl);
            const nextPreviews = prev.galleryPreviews.filter((g) => g.id !== id);
            return {
                ...prev,
                galleryPreviews: nextPreviews,
                photoGallery: nextPreviews.flatMap((g) => (g.file ? [g.file] : [])),
            };
        });
    }, []);

    const setPromotionalVideo = useCallback((file: File | null) => {
        setFormState((prev) => {
            revokeBlobUrl(prev.videoPreview);
            return {
                ...prev,
                promotionalVideo: file,
                promotionalVideoUrl: null,
                videoPreview: file ? URL.createObjectURL(file) : null,
            };
        });
    }, []);

    const setPromotionalVideoUrl = useCallback((url: string | null) => {
        setFormState((prev) => {
            revokeBlobUrl(prev.videoPreview);
            return {
                ...prev,
                promotionalVideo: null,
                promotionalVideoUrl: url,
                videoPreview: url,
            };
        });
    }, []);

    const resetForm = useCallback(() => {
        setFormState((prev) => {
            revokeBlobUrl(prev.coverPhotoPreview);
            revokeBlobUrl(prev.videoPreview);
            prev.galleryPreviews.forEach((g) => revokeBlobUrl(g.previewUrl));
            return createInitialState();
        });
    }, []);

    const value = useMemo<HTListingFormContextValue>(
        () => ({
            categoryId,
            state: formState,
            updateField,
            addTag,
            removeTag,
            toggleAmenity,
            addCustomAmenity,
            addScheduleItem,
            updateScheduleItem,
            removeScheduleItem,
            addTicketType,
            removeTicketType,
            updateTicketType,
            addRoomType,
            updateRoomType,
            removeRoomType,
            addPricingOption,
            updatePricingOption,
            removePricingOption,
            setCoverPhoto,
            setCoverPhotoUrl,
            addGalleryPhotos,
            addExistingGalleryPhotos,
            removeGalleryPhoto,
            setPromotionalVideo,
            setPromotionalVideoUrl,
            resetForm,
        }),
        [
            categoryId, formState, updateField, addTag, removeTag,
            toggleAmenity, addCustomAmenity, addScheduleItem, updateScheduleItem, removeScheduleItem,
            addTicketType, removeTicketType, updateTicketType,
            addRoomType, updateRoomType, removeRoomType,
            addPricingOption, updatePricingOption, removePricingOption,
            setCoverPhoto, setCoverPhotoUrl, addGalleryPhotos, addExistingGalleryPhotos,
            removeGalleryPhoto, setPromotionalVideo, setPromotionalVideoUrl, resetForm,
        ],
    );

    return <HTListingFormContext.Provider value={value}>{children}</HTListingFormContext.Provider>;
};
