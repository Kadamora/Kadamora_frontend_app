// ─── Hospitality Tours Listing Flow — Shared Types ────────────────────────────
// Extracted here so that HTListingFlowContext.tsx only exports React components
// and hooks, satisfying Vite's Fast Refresh constraint.

export const MIN_GALLERY_PHOTOS = 5;
export const MAX_GALLERY_PHOTOS = 30;

export type HTCategoryId =
    | 'cities-destinations'
    | 'events-festivals'
    | 'parks-nature'
    | 'hotel-resorts'
    | 'arts-culture';

export interface SocialMedia {
    facebook: string;
    instagram: string;
    twitter: string;
}

export interface ScheduleItem {
    id: string;
    time: string; // HH:MM e.g. "10:00"
    activity: string; // maps to title
    day?: string;
    date?: string; // YYYY-MM-DD
    title?: string;
    stateId?: string;
    stateName?: string;
    city?: string;
    description?: string;
}

export interface RoomType {
    id: string;
    name: string;
    price: string;
    capacity: string;
    amenities: string[];
    description?: string;
    roomCount?: string | number;
}

export interface TicketType {
    id: string;
    name: string; // e.g. "VVIP", "Regular"
    price: string | number; // e.g. 340000
    availableQuantity?: string | number;
    description?: string;
}

export interface PricingOption {
    id: string;
    name: string; // e.g. "Deluxe Package", "Guided Tour"
    price: string | number; // e.g. 75000
    description?: string;
}

export interface GalleryItem {
    id: string;
    file?: File;
    remoteUrl?: string;
    previewUrl: string;
}

export interface HTListingFormState {
    // Basic Info (all categories)
    name: string;
    eventType?: string; // "festival" | "concert" etc.
    category: string;
    description: string;
    tags: string[];
    postOnTimeline: boolean;

    // Optional event fields
    expectedAttendees?: string;
    videoTourUrl?: string;

    // Cities & Destinations / Arts & Culture specific
    fromDate: string;
    toDate: string;
    price: string;
    expectedNumber: string;

    // Location & Contact (all categories)
    state: string;
    stateId?: string;
    city: string;
    address: string;
    pinLocation: string;
    latitude?: number;
    longitude?: number;
    phone: string;
    email: string;
    socialMedia: SocialMedia;

    // Events & Festivals — Location & Dates
    startDate?: string;
    startTime?: string;
    endDate?: string;
    endTime?: string;
    eventFromDate: string;
    eventToDate: string;
    eventVenue: string;

    // Events & Festivals — Schedule
    scheduleItems: ScheduleItem[];

    // Features & Amenities (Cities, Parks, Arts)
    amenities: string[];

    // Hotel & Resorts — Room & Pricing
    roomTypes: RoomType[];
    hotelAmenities: string[];

    // Hotel & Resorts — Operating Hours & Policies
    checkInTime: string;
    checkOutTime: string;
    cancellationPolicy: string;
    petsAllowed: boolean;
    childrenWelcome: boolean;
    smokingAllowed: boolean;
    eventsAllowed: boolean;
    additionalNote: string;
    extraPolicies: string;

    // Ticketing (Parks & Nature, Events & Festivals, Arts & Culture)
    ticketTypes: TicketType[];
    ticketingPlatform: string;
    bookingLink: string;

    // Pricing options (Cities & Destinations, Hotel & Resorts)
    pricingOptions: PricingOption[];

    // Arts & Culture — Opening Hours
    openingTime?: string;
    closingTime?: string;

    // Media & Gallery
    coverPhoto: File | null;
    coverPhotoUrl: string | null;
    photoGallery: File[];
    promotionalVideo: File | null;
    promotionalVideoUrl: string | null;
    coverPhotoPreview: string | null;
    galleryPreviews: GalleryItem[];
    videoPreview: string | null;
}
