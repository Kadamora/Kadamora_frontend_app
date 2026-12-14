import React, { useState } from 'react';
import { HTListingFormProvider, type HTCategoryId } from './HTListingFlowContext';
import { MAX_GALLERY_PHOTOS, MIN_GALLERY_PHOTOS } from './HTListingFlowTypes';
import HTListingStepsSidebar, { type StepDef } from './HTListingStepsSidebar';
import { useHTListingForm } from './useHTListingForm';
import { useCreateDestinationListingMutation } from '../../api/destinations.api';
import { useCreateEventListingMutation } from '../../api/events.api';
import { useCreateParkListingMutation } from '../../api/parks.api';
import { useCreateHotelListingMutation } from '../../api/hotels.api';
import { useCreateArtListingMutation } from '../../api/arts.api';
import type { CreateEventPayload } from '../../types/events.types';
import type { CreateParkPayload } from '../../types/parks.types';
import type { CreateHotelPayload } from '../../types/hotels.types';
import type { CreateArtPayload } from '../../types/arts.types';
import { useUploadFilesMutation, useUploadVideoMutation } from '@shared/api/upload.api';
import { showSuccessToast, showErrorToast } from '@shared/components/Toast/Toast';

// Steps
import BasicInfoStep from './steps/BasicInfoStep';
import LocationContactStep from './steps/LocationContactStep';
import LocationDatesStep from './steps/LocationDatesStep';
import ScheduleStep from './steps/ScheduleStep';
import FeaturesAmenitiesStep from './steps/FeaturesAmenitiesStep';
import RoomPricingStep from './steps/RoomPricingStep';
import OperatingHoursStep from './steps/OperatingHoursStep';
import TicketingStep from './steps/TicketingStep';
import MediaGalleryStep from './steps/MediaGalleryStep';
import PricingStep from './steps/PricingStep';

// ─── Step definitions per category ───────────────────────────────────────────

const STEP_DESCRIPTIONS = {
    basic_info: 'Provide essential information about your listing to help travelers discover it.',
    location_contact: 'Specify the exact location and provide contact details for your listing.',
    location_dates: 'Tell us where and when your event will take place.',
    schedule: 'Plan out the activities and timings across the event days.',
    features_amenities: 'Highlight the facilities and amenities available at this listing.',
    room_pricing: 'List your room types, pricing, and available amenities.',
    operating_hours: 'Set your check-in/out times, policies, and house rules.',
    ticketing: 'Configure ticket types, pricing, and booking links.',
    media_gallery: 'Upload photos and videos to showcase your listing effectively.',
};

const STEPS_BY_CATEGORY: Record<HTCategoryId, StepDef[]> = {
    'cities-destinations': [
        {
            id: 'basic_info',
            title: 'Basic Information',
            description: 'Add the name, category and a short description of your listing.',
        },
        {
            id: 'location_contact',
            title: 'Location & Contact',
            description: 'Tell visitors where to find you and how to reach you: address, map pin, phone and email.',
        },
        {
            id: 'features_amenities',
            title: 'Features & Amenities',
            description: 'Select the facilities, activities and services visitors can expect at this location.',
        },
        {
            id: 'media_gallery',
            title: 'Media & Gallery',
            description: 'Upload a cover photo, gallery images and videos that show your listing at its best.',
        },
        {
            id: 'pricing',
            title: 'Pricing',
            description: "Add pricing options with a name, price and a description of what's included.",
        },
    ],
    'events-festivals': [
        {
            id: 'basic_info',
            title: 'Event Details',
            description: 'Add your event name, category and a short description.',
        },
        {
            id: 'location_dates',
            title: 'Location & Contact',
            description: 'Set the venue, address, contact details, and dates your event will hold.',
        },
        {
            id: 'schedule',
            title: 'Schedule',
            description: 'Break your event into days and activities so guests know what happens and when.',
        },
        {
            id: 'media_gallery',
            title: 'Media',
            description: 'Upload a cover photo, gallery images and videos that showcase your event.',
        },
        {
            id: 'ticketing',
            title: 'Ticketing',
            description: 'Set up ticket types, prices and available quantities, or mark the listing as free entry.',
        },
    ],
    'parks-nature': [
        { id: 'basic_info', title: 'Basic Information', description: STEP_DESCRIPTIONS.basic_info },
        { id: 'location_contact', title: 'Location & Contact', description: STEP_DESCRIPTIONS.location_contact },
        { id: 'features_amenities', title: 'Features & Amenities', description: STEP_DESCRIPTIONS.features_amenities },
        { id: 'media_gallery', title: 'Media & Gallery', description: STEP_DESCRIPTIONS.media_gallery },
        { id: 'ticketing', title: 'Ticketing', description: STEP_DESCRIPTIONS.ticketing },
    ],
    'hotel-resorts': [
        {
            id: 'basic_info',
            title: 'Basic Information',
            description: 'Add the name, category and a short description of your listing.',
        },
        {
            id: 'location_contact',
            title: 'Location & Contact',
            description: 'Tell visitors where to find you and how to reach you: address, map pin, phone and email.',
        },
        {
            id: 'room_pricing',
            title: 'Rooms & Amenities',
            description: 'Add your room types, capacity and the amenities included with each stay.',
        },
        {
            id: 'media_gallery',
            title: 'Media & Gallery',
            description: 'Upload a cover photo, gallery images and videos that show your listing at its best.',
        },
        {
            id: 'operating_hours',
            title: 'Operating Hours & Policies',
            description: 'Set check-in and check-out times, opening hours, and cancellation and house rules.',
        },
        {
            id: 'pricing',
            title: 'Pricing',
            description: "Add pricing options with a name, price and a description of what's included.",
        },
    ],
    'arts-culture': [
        {
            id: 'basic_info',
            title: 'Basic Information',
            description: 'Add the name, category and a short description of your listing.',
        },
        {
            id: 'location_contact',
            title: 'Location & Contact',
            description: 'Tell visitors where to find you and how to reach you: address, map pin, phone and email.',
        },
        {
            id: 'features_amenities',
            title: 'Features & Amenities',
            description: 'Select the facilities, activities and services visitors can expect at this location.',
        },
        {
            id: 'media_gallery',
            title: 'Media & Gallery',
            description: 'Upload a cover photo, gallery images and videos that show your listing at its best.',
        },
        {
            id: 'ticketing',
            title: 'Pricing',
            description: "Add pricing options with a name, price and a description of what's included.",
        },
    ],
};

const CATEGORY_TITLES: Record<HTCategoryId, string> = {
    'cities-destinations': 'Cities & Destinations',
    'events-festivals': 'Festival',
    'parks-nature': 'Parks & Nature',
    'hotel-resorts': 'Hotel & Resorts',
    'arts-culture': 'Arts & Culture',
};

// ─── Step panel renderer ──────────────────────────────────────────────────────

const StepPanel: React.FC<{ stepId: string }> = ({ stepId }) => {
    switch (stepId) {
        case 'basic_info': return <BasicInfoStep />;
        case 'location_contact': return <LocationContactStep />;
        case 'location_dates': return <LocationDatesStep />;
        case 'schedule': return <ScheduleStep />;
        case 'features_amenities': return <FeaturesAmenitiesStep />;
        case 'room_pricing': return <RoomPricingStep />;
        case 'operating_hours': return <OperatingHoursStep />;
        case 'ticketing': return <TicketingStep />;
        case 'media_gallery': return <MediaGalleryStep />;
        case 'pricing': return <PricingStep />;
        default: return null;
    }
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface HTListingFlowStepperProps {
    categoryId: HTCategoryId;
    onComplete: () => void;
    onCancel: () => void;
}

// ─── Inner form (needs context) ──────────────────────────────────────────────

const FlowContent: React.FC<{
    categoryId: HTCategoryId;
    onComplete: () => void;
    onCancel: () => void;
}> = ({ categoryId, onComplete, onCancel }) => {
    const steps = STEPS_BY_CATEGORY[categoryId];
    const [currentIdx, setCurrentIdx] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { state, resetForm } = useHTListingForm();
    const [createDestination] = useCreateDestinationListingMutation();
    const [createEvent] = useCreateEventListingMutation();
    const [createPark] = useCreateParkListingMutation();
    const [createHotel] = useCreateHotelListingMutation();
    const [createArt] = useCreateArtListingMutation();
    const [uploadFiles] = useUploadFilesMutation();
    const [uploadVideo] = useUploadVideoMutation();

    const activeStep = steps[currentIdx];
    const isFirst = currentIdx === 0;
    const isLast = currentIdx === steps.length - 1;

    const goPrev = () => {
        if (!isFirst && !isSubmitting) setCurrentIdx((i) => i - 1);
    };

    const handleSubmitDestination = async () => {
        // 1. Validation
        if (!state.name.trim()) {
            showErrorToast('Validation Error', 'Please enter a name for your listing in Basic Information.');
            return;
        }
        if (!state.description.trim()) {
            showErrorToast('Validation Error', 'Please enter a description for your listing.');
            return;
        }
        if (!state.city.trim() || !state.address.trim()) {
            showErrorToast('Validation Error', 'Please specify the city and address in Location & Contact.');
            return;
        }
        if (!state.phone.trim() || !state.email.trim()) {
            showErrorToast('Validation Error', 'Please specify a phone number and email.');
            return;
        }
        if (!state.coverPhoto) {
            showErrorToast('Validation Error', 'Please upload a cover photo in Media & Gallery.');
            return;
        }
        if (state.photoGallery.length < MIN_GALLERY_PHOTOS) {
            showErrorToast(
                'Validation Error',
                `At least ${MIN_GALLERY_PHOTOS} gallery photos are required (currently ${state.photoGallery.length}).`
            );
            return;
        }
        if (state.photoGallery.length > MAX_GALLERY_PHOTOS) {
            showErrorToast(
                'Validation Error',
                `At most ${MAX_GALLERY_PHOTOS} gallery photos are allowed (currently ${state.photoGallery.length}).`
            );
            return;
        }

        setIsSubmitting(true);
        try {
            // 2. Upload cover photo
            const coverFormData = new FormData();
            coverFormData.append('files', state.coverPhoto);
            const coverRes = await uploadFiles(coverFormData).unwrap();
            const coverPhotoUrl =
                coverRes.data?.urls?.[0] || (coverRes as any)?.urls?.[0] || (coverRes as any)?.url || '';

            if (!coverPhotoUrl) {
                throw new Error('Failed to upload cover photo. Please try again.');
            }

            // 3. Upload gallery photos
            const galleryFormData = new FormData();
            state.photoGallery.forEach((file) => {
                galleryFormData.append('files', file);
            });
            const galleryRes = await uploadFiles(galleryFormData).unwrap();
            const galleryPhotoUrls =
                galleryRes.data?.urls || (galleryRes as any)?.urls || [];

            // 4. Upload promotional video if provided
            let promotionalVideoUrl: string | undefined;
            if (state.promotionalVideo) {
                const videoFormData = new FormData();
                videoFormData.append('files', state.promotionalVideo);
                const videoRes = await uploadVideo(videoFormData).unwrap();
                promotionalVideoUrl =
                    videoRes.data?.urls?.[0] || (videoRes as any)?.urls?.[0] || (videoRes as any)?.url;
            }

            // 5. Construct payload matching Swagger specification (derive price from Pricing step options)
            const pricingAmounts = state.pricingOptions
                .map((opt) => Number(opt.price))
                .filter((n) => Number.isFinite(n) && n >= 0);
            const derivedPrice =
                pricingAmounts.length > 0
                    ? Math.min(...pricingAmounts)
                    : state.price
                        ? Number(state.price.replace(/[^0-9.]/g, ''))
                        : undefined;

            const payload = {
                name: state.name.trim(),
                category: state.category || 'natural_landmark',
                fromDate: state.fromDate && state.toDate ? state.fromDate : undefined,
                toDate: state.fromDate && state.toDate ? state.toDate : undefined,
                price: derivedPrice,
                expectedNumber: state.expectedNumber ? Number(state.expectedNumber) : undefined,
                description: state.description.trim(),
                tags: state.tags.length > 0 ? state.tags : undefined,
                postOnTimeline: state.postOnTimeline,
                stateId: state.stateId || '3fa85f64-5717-4562-b3fc-2c963f66afa6',
                city: state.city.trim(),
                address: state.address.trim(),
                latitude: state.latitude || 7.1608,
                longitude: state.longitude || 3.3483,
                phoneNumber: state.phone.trim(),
                email: state.email.trim(),
                facebookUrl: state.socialMedia.facebook.trim() || undefined,
                instagramUrl: state.socialMedia.instagram.trim() || undefined,
                twitterUrl: state.socialMedia.twitter.trim() || undefined,
                amenities: state.amenities.length > 0 ? state.amenities : undefined,
                coverPhotoUrl,
                galleryPhotoUrls,
                promotionalVideoUrl,
            };

            const response = await createDestination(payload).unwrap();

            showSuccessToast('Listing Published', response.message || 'Listing published successfully');
            resetForm();
            onComplete();
        } catch (err: any) {
            const errorMsg =
                err?.data?.message ||
                err?.message ||
                (typeof err?.data?.errors === 'object'
                    ? Object.values(err.data.errors).flat().join(', ')
                    : 'Failed to publish listing. Please check your inputs.');
            showErrorToast('Publish Failed', errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmitEvent = async () => {
        // 1. Validation
        if (!state.name.trim()) {
            showErrorToast('Validation Error', 'Please enter an event name in Basic Information.');
            return;
        }
        if (!state.startDate || !state.startTime) {
            showErrorToast('Validation Error', 'Please specify the start date and start time in Location & Dates.');
            return;
        }
        if (!state.eventType?.trim()) {
            showErrorToast('Validation Error', 'Please select an Event Type in Basic Information.');
            return;
        }
        if (!state.city.trim() || !state.address.trim()) {
            showErrorToast('Validation Error', 'Please specify the venue city and address in Location & Dates.');
            return;
        }
        if (!state.phone.trim() || !state.email.trim()) {
            showErrorToast('Validation Error', 'Please specify contact phone and email.');
            return;
        }
        if (!state.coverPhoto) {
            showErrorToast('Validation Error', 'Please upload a cover photo in Media.');
            return;
        }
        if (state.photoGallery.length < MIN_GALLERY_PHOTOS) {
            showErrorToast(
                'Validation Error',
                `At least ${MIN_GALLERY_PHOTOS} gallery photos are required (currently ${state.photoGallery.length}).`
            );
            return;
        }
        if (state.photoGallery.length > MAX_GALLERY_PHOTOS) {
            showErrorToast(
                'Validation Error',
                `At most ${MAX_GALLERY_PHOTOS} gallery photos are allowed (currently ${state.photoGallery.length}).`
            );
            return;
        }

        setIsSubmitting(true);
        try {
            // 2. Upload cover photo
            const coverFormData = new FormData();
            coverFormData.append('files', state.coverPhoto);
            const coverRes = await uploadFiles(coverFormData).unwrap();
            const coverPhotoUrl =
                coverRes.data?.urls?.[0] || (coverRes as any)?.urls?.[0] || (coverRes as any)?.url || '';

            if (!coverPhotoUrl) {
                throw new Error('Failed to upload cover photo. Please try again.');
            }

            // 3. Upload gallery photos
            const galleryFormData = new FormData();
            state.photoGallery.forEach((file) => {
                galleryFormData.append('files', file);
            });
            const galleryRes = await uploadFiles(galleryFormData).unwrap();
            const galleryPhotoUrls =
                galleryRes.data?.urls || (galleryRes as any)?.urls || [];

            // 4. Upload promotional video if provided
            let promotionalVideoUrl: string | undefined;
            if (state.promotionalVideo) {
                const videoFormData = new FormData();
                videoFormData.append('files', state.promotionalVideo);
                const videoRes = await uploadVideo(videoFormData).unwrap();
                promotionalVideoUrl =
                    videoRes.data?.urls?.[0] || (videoRes as any)?.urls?.[0] || (videoRes as any)?.url;
            }

            // 5. Construct payload matching Events & Festivals Swagger schema
            const payload: CreateEventPayload = {
                name: state.name.trim(),
                eventType: state.eventType || '',
                description: state.description.trim(),
                tags: state.tags.length > 0 ? state.tags : undefined,
                postOnTimeline: state.postOnTimeline,
                stateId: state.stateId || '3fa85f64-5717-4562-b3fc-2c963f66afa6',
                city: state.city.trim(),
                address: state.address.trim(),
                latitude: state.latitude || 7.1608,
                longitude: state.longitude || 3.3483,
                phoneNumber: state.phone.trim(),
                email: state.email.trim(),
                facebookUrl: state.socialMedia.facebook.trim() || undefined,
                instagramUrl: state.socialMedia.instagram.trim() || undefined,
                twitterUrl: state.socialMedia.twitter.trim() || undefined,
                amenities: state.amenities.length > 0 ? state.amenities : undefined,
                coverPhotoUrl,
                galleryPhotoUrls,
                promotionalVideoUrl,
                expectedAttendees: state.expectedAttendees ? Number(state.expectedAttendees) : undefined,
                videoTourUrl: state.videoTourUrl?.trim() || undefined,
                startDate: state.startDate,
                startTime: state.startTime,
                endDate: state.endDate || undefined,
                endTime: state.endTime || undefined,
                scheduleItems:
                    state.scheduleItems.length > 0
                        ? state.scheduleItems.map((s) => ({
                              date: s.date || state.startDate!,
                              time: s.time,
                              title: s.title || s.activity,
                              stateId: s.stateId || state.stateId || '3fa85f64-5717-4562-b3fc-2c963f66afa6',
                              city: s.city || state.city,
                              description: s.description,
                          }))
                        : undefined,
                ticketTiers:
                    state.ticketTypes.length > 0
                        ? state.ticketTypes.map((t) => ({
                              name: t.name,
                              price: Number(t.price),
                              availableQuantity: t.availableQuantity ? Number(t.availableQuantity) : 50,
                              description: t.description,
                          }))
                        : undefined,
            };

            const response = await createEvent(payload).unwrap();

            showSuccessToast('Event Published', response.message || 'Event listing published successfully');
            resetForm();
            onComplete();
        } catch (err: any) {
            const errorMsg =
                err?.data?.message ||
                err?.message ||
                (typeof err?.data?.errors === 'object'
                    ? Object.values(err.data.errors).flat().join(', ')
                    : 'Failed to publish event. Please check your inputs.');
            showErrorToast('Publish Failed', errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmitPark = async () => {
        // 1. Validation
        if (!state.name.trim()) {
            showErrorToast('Validation Error', 'Please enter a name for your park/reserve in Basic Information.');
            return;
        }
        if (!state.description.trim()) {
            showErrorToast('Validation Error', 'Please enter a description for your park/reserve.');
            return;
        }
        if (!state.city.trim() || !state.address.trim()) {
            showErrorToast('Validation Error', 'Please specify the city and address in Location & Contact.');
            return;
        }
        if (!state.phone.trim() || !state.email.trim()) {
            showErrorToast('Validation Error', 'Please specify contact phone and email.');
            return;
        }
        if (!state.coverPhoto) {
            showErrorToast('Validation Error', 'Please upload a cover photo in Media.');
            return;
        }
        if (state.photoGallery.length < MIN_GALLERY_PHOTOS) {
            showErrorToast(
                'Validation Error',
                `At least ${MIN_GALLERY_PHOTOS} gallery photos are required (currently ${state.photoGallery.length}).`
            );
            return;
        }
        if (state.photoGallery.length > MAX_GALLERY_PHOTOS) {
            showErrorToast(
                'Validation Error',
                `At most ${MAX_GALLERY_PHOTOS} gallery photos are allowed (currently ${state.photoGallery.length}).`
            );
            return;
        }

        setIsSubmitting(true);
        try {
            // 2. Upload cover photo
            const coverFormData = new FormData();
            coverFormData.append('files', state.coverPhoto);
            const coverRes = await uploadFiles(coverFormData).unwrap();
            const coverPhotoUrl =
                coverRes.data?.urls?.[0] || (coverRes as any)?.urls?.[0] || (coverRes as any)?.url || '';

            if (!coverPhotoUrl) {
                throw new Error('Failed to upload cover photo. Please try again.');
            }

            // 3. Upload gallery photos
            const galleryFormData = new FormData();
            state.photoGallery.forEach((file) => {
                galleryFormData.append('files', file);
            });
            const galleryRes = await uploadFiles(galleryFormData).unwrap();
            const galleryPhotoUrls =
                galleryRes.data?.urls || (galleryRes as any)?.urls || [];

            // 4. Upload promotional video if provided
            let promotionalVideoUrl: string | undefined;
            if (state.promotionalVideo) {
                const videoFormData = new FormData();
                videoFormData.append('files', state.promotionalVideo);
                const videoRes = await uploadVideo(videoFormData).unwrap();
                promotionalVideoUrl =
                    videoRes.data?.urls?.[0] || (videoRes as any)?.urls?.[0] || (videoRes as any)?.url;
            }

            // 5. Construct payload matching Parks & Nature Swagger schema
            const payload: CreateParkPayload = {
                name: state.name.trim(),
                category: state.category || 'game_reserve',
                description: state.description.trim(),
                tags: state.tags.length > 0 ? state.tags : undefined,
                postOnTimeline: state.postOnTimeline,
                stateId: state.stateId || '3fa85f64-5717-4562-b3fc-2c963f66afa6',
                city: state.city.trim(),
                address: state.address.trim(),
                latitude: state.latitude || 7.1608,
                longitude: state.longitude || 3.3483,
                phoneNumber: state.phone.trim(),
                email: state.email.trim(),
                facebookUrl: state.socialMedia.facebook.trim() || undefined,
                instagramUrl: state.socialMedia.instagram.trim() || undefined,
                twitterUrl: state.socialMedia.twitter.trim() || undefined,
                amenities: state.amenities.length > 0 ? state.amenities : undefined,
                coverPhotoUrl,
                galleryPhotoUrls,
                promotionalVideoUrl,
                ticketTiers:
                    state.ticketTypes.length > 0
                        ? state.ticketTypes.map((t) => ({
                              name: t.name.trim(),
                              price: Number(t.price) || 0,
                              availableQuantity: t.availableQuantity ? Number(t.availableQuantity) : 50,
                              description: t.description?.trim() || undefined,
                          }))
                        : undefined,
            };

            const response = await createPark(payload).unwrap();

            showSuccessToast('Listing Published', response.message || 'Park listing published successfully');
            resetForm();
            onComplete();
        } catch (err: any) {
            const errorMsg =
                err?.data?.message ||
                err?.message ||
                (typeof err?.data?.errors === 'object'
                    ? Object.values(err.data.errors).flat().join(', ')
                    : 'Failed to publish park listing. Please check your inputs.');
            showErrorToast('Publish Failed', errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmitHotel = async () => {
        // 1. Validation
        if (!state.name.trim()) {
            showErrorToast('Validation Error', 'Please enter a hotel or resort name in Basic Information.');
            return;
        }
        if (!state.description.trim()) {
            showErrorToast('Validation Error', 'Please enter a description for your hotel or resort.');
            return;
        }
        if (!state.city.trim() || !state.address.trim()) {
            showErrorToast('Validation Error', 'Please specify the city and address in Location & Contact.');
            return;
        }
        if (!state.phone.trim() || !state.email.trim()) {
            showErrorToast('Validation Error', 'Please specify contact phone and email.');
            return;
        }
        if (!state.coverPhoto) {
            showErrorToast('Validation Error', 'Please upload a cover photo in Media.');
            return;
        }
        if (state.photoGallery.length < MIN_GALLERY_PHOTOS) {
            showErrorToast(
                'Validation Error',
                `At least ${MIN_GALLERY_PHOTOS} gallery photos are required (currently ${state.photoGallery.length}).`
            );
            return;
        }
        if (state.photoGallery.length > MAX_GALLERY_PHOTOS) {
            showErrorToast(
                'Validation Error',
                `At most ${MAX_GALLERY_PHOTOS} gallery photos are allowed (currently ${state.photoGallery.length}).`
            );
            return;
        }

        setIsSubmitting(true);
        try {
            // 2. Upload cover photo
            const coverFormData = new FormData();
            coverFormData.append('files', state.coverPhoto);
            const coverRes = await uploadFiles(coverFormData).unwrap();
            const coverPhotoUrl =
                coverRes.data?.urls?.[0] || (coverRes as any)?.urls?.[0] || (coverRes as any)?.url || '';

            if (!coverPhotoUrl) {
                throw new Error('Failed to upload cover photo. Please try again.');
            }

            // 3. Upload gallery photos
            const galleryFormData = new FormData();
            state.photoGallery.forEach((file) => {
                galleryFormData.append('files', file);
            });
            const galleryRes = await uploadFiles(galleryFormData).unwrap();
            const galleryPhotoUrls =
                galleryRes.data?.urls || (galleryRes as any)?.urls || [];

            // 4. Upload promotional video if provided
            let promotionalVideoUrl: string | undefined;
            if (state.promotionalVideo) {
                const videoFormData = new FormData();
                videoFormData.append('files', state.promotionalVideo);
                const videoRes = await uploadVideo(videoFormData).unwrap();
                promotionalVideoUrl =
                    videoRes.data?.urls?.[0] || (videoRes as any)?.urls?.[0] || (videoRes as any)?.url;
            }

            // 5. Construct payload matching Hotels & Resorts Swagger schema
            const payload: CreateHotelPayload = {
                name: state.name.trim(),
                category: state.category || 'hotel',
                description: state.description.trim(),
                tags: state.tags.length > 0 ? state.tags : undefined,
                postOnTimeline: state.postOnTimeline,
                stateId: state.stateId || '3fa85f64-5717-4562-b3fc-2c963f66afa6',
                city: state.city.trim(),
                address: state.address.trim(),
                latitude: state.latitude || 7.1608,
                longitude: state.longitude || 3.3483,
                phoneNumber: state.phone.trim(),
                email: state.email.trim(),
                facebookUrl: state.socialMedia.facebook.trim() || undefined,
                instagramUrl: state.socialMedia.instagram.trim() || undefined,
                twitterUrl: state.socialMedia.twitter.trim() || undefined,
                amenities:
                    state.hotelAmenities.length > 0
                        ? state.hotelAmenities
                        : state.amenities.length > 0
                        ? state.amenities
                        : undefined,
                coverPhotoUrl,
                galleryPhotoUrls,
                promotionalVideoUrl,
                videoTourUrl: state.videoTourUrl?.trim() || undefined,
                rooms:
                    state.roomTypes.length > 0
                        ? state.roomTypes.map((r) => ({
                              name: r.name.trim(),
                              pricePerNight: Number(r.price) || 0,
                              description: r.description?.trim() || undefined,
                              amenities: r.amenities.length > 0 ? r.amenities : undefined,
                              maxGuests: r.capacity ? parseInt(r.capacity, 10) || 2 : 2,
                              roomCount: r.roomCount ? Number(r.roomCount) || 1 : 1,
                          }))
                        : undefined,
                checkInTime: state.checkInTime || '14:00',
                checkOutTime: state.checkOutTime || '12:00',
                cancellationPolicy: state.cancellationPolicy || 'flexible',
                petsAllowed: Boolean(state.petsAllowed),
                childrenWelcome: Boolean(state.childrenWelcome),
                smokingAllowed: Boolean(state.smokingAllowed),
                eventsAllowed: Boolean(state.eventsAllowed),
                additionalNote: (state.additionalNote || state.extraPolicies || '').trim() || undefined,
            };

            const response = await createHotel(payload).unwrap();

            showSuccessToast('Listing Published', response.message || 'Hotel listing published successfully');
            resetForm();
            onComplete();
        } catch (err: any) {
            const errorMsg =
                err?.data?.message ||
                err?.message ||
                (typeof err?.data?.errors === 'object'
                    ? Object.values(err.data.errors).flat().join(', ')
                    : 'Failed to publish hotel listing. Please check your inputs.');
            showErrorToast('Publish Failed', errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmitArt = async () => {
        // 1. Validation
        if (!state.name.trim()) {
            showErrorToast('Validation Error', 'Please enter a venue or museum name in Basic Information.');
            return;
        }
        if (!state.description.trim()) {
            showErrorToast('Validation Error', 'Please enter a description for your arts & culture venue.');
            return;
        }
        if (!state.city.trim() || !state.address.trim()) {
            showErrorToast('Validation Error', 'Please specify the city and address in Location & Contact.');
            return;
        }
        if (!state.phone.trim() || !state.email.trim()) {
            showErrorToast('Validation Error', 'Please specify contact phone and email.');
            return;
        }
        if (
            (state.openingTime && !state.closingTime) ||
            (!state.openingTime && state.closingTime)
        ) {
            showErrorToast(
                'Validation Error',
                'Both opening time and closing time must be provided together, or leave both empty.'
            );
            return;
        }
        if (state.openingTime && state.closingTime && state.openingTime === state.closingTime) {
            showErrorToast('Validation Error', 'Opening time and closing time cannot be the same.');
            return;
        }
        if (!state.coverPhoto) {
            showErrorToast('Validation Error', 'Please upload a cover photo in Media.');
            return;
        }
        if (state.photoGallery.length < MIN_GALLERY_PHOTOS) {
            showErrorToast(
                'Validation Error',
                `At least ${MIN_GALLERY_PHOTOS} gallery photos are required (currently ${state.photoGallery.length}).`
            );
            return;
        }
        if (state.photoGallery.length > MAX_GALLERY_PHOTOS) {
            showErrorToast(
                'Validation Error',
                `At most ${MAX_GALLERY_PHOTOS} gallery photos are allowed (currently ${state.photoGallery.length}).`
            );
            return;
        }

        setIsSubmitting(true);
        try {
            // 2. Upload cover photo
            const coverFormData = new FormData();
            coverFormData.append('files', state.coverPhoto);
            const coverRes = await uploadFiles(coverFormData).unwrap();
            const coverPhotoUrl =
                coverRes.data?.urls?.[0] || (coverRes as any)?.urls?.[0] || (coverRes as any)?.url || '';

            if (!coverPhotoUrl) {
                throw new Error('Failed to upload cover photo. Please try again.');
            }

            // 3. Upload gallery photos
            const galleryFormData = new FormData();
            state.photoGallery.forEach((file) => {
                galleryFormData.append('files', file);
            });
            const galleryRes = await uploadFiles(galleryFormData).unwrap();
            const galleryPhotoUrls =
                galleryRes.data?.urls || (galleryRes as any)?.urls || [];

            // 4. Upload promotional video if provided
            let promotionalVideoUrl: string | undefined;
            if (state.promotionalVideo) {
                const videoFormData = new FormData();
                videoFormData.append('files', state.promotionalVideo);
                const videoRes = await uploadVideo(videoFormData).unwrap();
                promotionalVideoUrl =
                    videoRes.data?.urls?.[0] || (videoRes as any)?.urls?.[0] || (videoRes as any)?.url;
            }

            // 5. Construct payload matching Arts & Culture Swagger schema
            const payload: CreateArtPayload = {
                name: state.name.trim(),
                category: state.category || 'museum',
                description: state.description.trim(),
                tags: state.tags.length > 0 ? state.tags : undefined,
                postOnTimeline: state.postOnTimeline,
                stateId: state.stateId || '3fa85f64-5717-4562-b3fc-2c963f66afa6',
                city: state.city.trim(),
                address: state.address.trim(),
                latitude: state.latitude || 7.1608,
                longitude: state.longitude || 3.3483,
                phoneNumber: state.phone.trim(),
                email: state.email.trim(),
                facebookUrl: state.socialMedia.facebook.trim() || undefined,
                instagramUrl: state.socialMedia.instagram.trim() || undefined,
                twitterUrl: state.socialMedia.twitter.trim() || undefined,
                amenities: state.amenities.length > 0 ? state.amenities : undefined,
                coverPhotoUrl,
                galleryPhotoUrls,
                promotionalVideoUrl,
                videoTourUrl: state.videoTourUrl?.trim() || undefined,
                openingTime: state.openingTime || undefined,
                closingTime: state.closingTime || undefined,
                ticketTiers:
                    state.ticketTypes.length > 0
                        ? state.ticketTypes.map((t) => ({
                              name: t.name.trim(),
                              price: Number(t.price) || 0,
                              availableQuantity: t.availableQuantity ? Number(t.availableQuantity) : 50,
                              description: t.description?.trim() || undefined,
                          }))
                        : undefined,
            };

            const response = await createArt(payload).unwrap();

            showSuccessToast('Listing Published', response.message || 'Arts & Culture listing published successfully');
            resetForm();
            onComplete();
        } catch (err: any) {
            const errorMsg =
                err?.data?.message ||
                err?.message ||
                (typeof err?.data?.errors === 'object'
                    ? Object.values(err.data.errors).flat().join(', ')
                    : 'Failed to publish arts & culture listing. Please check your inputs.');
            showErrorToast('Publish Failed', errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const goNext = () => {
        if (isLast) {
            if (categoryId === 'cities-destinations') {
                handleSubmitDestination();
            } else if (categoryId === 'events-festivals') {
                handleSubmitEvent();
            } else if (categoryId === 'parks-nature') {
                handleSubmitPark();
            } else if (categoryId === 'hotel-resorts') {
                handleSubmitHotel();
            } else if (categoryId === 'arts-culture') {
                handleSubmitArt();
            } else {
                onComplete();
            }
        } else {
            setCurrentIdx((i) => i + 1);
        }
    };

    return (
        <div className="w-full flex flex-col md:flex-row gap-6 min-h-[600px]">
            {/* ── Left: Steps sidebar ── */}
            <HTListingStepsSidebar
                steps={steps}
                currentIdx={currentIdx}
                categoryTitle={CATEGORY_TITLES[categoryId]}
            />

            {/* ── Right: Form content ── */}
            <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[8px] border border-[#E4E4E7]">
                {/* Mobile header */}
                <div className="md:hidden flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
                    <div>
                        <p className="text-xs text-[#71717A]">
                            Step {currentIdx + 1} of {steps.length}
                        </p>
                        <h2 className="text-base font-bold text-[#002E62]">{activeStep?.title}</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSubmitting}
                        className="text-sm text-[#71717A] hover:text-[#002E62] transition-colors cursor-pointer disabled:opacity-50"
                    >
                        Cancel
                    </button>
                </div>

                {/* Step content — scrollable */}
                <div className="flex-1 overflow-y-auto md:px-10 px-6 md:pt-8 pt-4 md:pb-6 pb-4">
                    <StepPanel stepId={activeStep?.id} />
                </div>

                {/* Navigation footer */}
                <div className="shrink-0 border-t border-[#E2E8F0] bg-white px-6 md:px-10 py-4">
                    <div className="flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={goPrev}
                            disabled={isFirst || isSubmitting}
                            className={`px-6 py-2.5 rounded-lg border text-[14px] font-semibold transition-colors focus:outline-none ${
                                isFirst || isSubmitting
                                    ? 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
                                    : 'bg-white text-[#002E62] border-[#E0DEF7] hover:bg-[#F7F7FD] cursor-pointer'
                            }`}
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            onClick={goNext}
                            disabled={isSubmitting}
                            className="px-6 py-2.5 rounded-lg bg-[#002E62] text-white text-[14px] font-semibold transition-colors hover:bg-[#072440] focus:outline-none focus:ring-2 focus:ring-[#002E62]/70 focus:ring-offset-2 cursor-pointer disabled:opacity-70 disabled:cursor-wait flex items-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <span className="h-4 w-4 rounded-full border-2 border-white/70 border-t-white animate-spin" />
                                    <span>Publishing...</span>
                                </>
                            ) : isLast ? (
                                'Submit'
                            ) : (
                                'Save & Continue'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ─── Public component (wraps provider) ───────────────────────────────────────

const HTListingFlowStepper: React.FC<HTListingFlowStepperProps> = ({
    categoryId,
    onComplete,
    onCancel,
}) => {
    return (
        <HTListingFormProvider categoryId={categoryId}>
            <FlowContent
                categoryId={categoryId}
                onComplete={onComplete}
                onCancel={onCancel}
            />
        </HTListingFormProvider>
    );
};

export default HTListingFlowStepper;
export { STEPS_BY_CATEGORY, CATEGORY_TITLES };
