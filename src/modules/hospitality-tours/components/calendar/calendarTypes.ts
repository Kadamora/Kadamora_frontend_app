import type { Booking } from '../../types';

export type CalendarViewMode = 'Month' | 'Week' | 'Day';

export type CalendarCategoryKey =
    | 'park-nature'
    | 'cities-destination'
    | 'hotel-resort'
    | 'events-festival'
    | 'art-culture';

export interface CalendarEventItem {
    id: string;
    bookingId: string;
    title: string;
    guest: string;
    email?: string;
    location: string;
    subLocation?: string;
    category: CalendarCategoryKey;
    /** ISO date string YYYY-MM-DD */
    date: string;
    /** Inclusive end ISO date string YYYY-MM-DD (for multi-day stays/events) */
    endDate?: string;
    /** True when booking has no specific clock time */
    allDay?: boolean;
    listingId?: string;
    listingTypeLabel?: string;
    guestsCount?: number;
    /** 0 = Mon .. 6 = Sun for Week grid positioning */
    dayIndex: number;
    spanDays?: number;
    startHour: number;
    durationHours: number;
    timeLabel: string;
    dayDetailLabel?: string;
    monthBadgeLabel?: string;
    tickets: number;
    ticketTier: string;
    amount: number;
    paymentMethod: string;
    status: Booking['status'];
}

export interface CalendarCategoryStyle {
    label: string;
    dotColor: string;
    bg: string;
    border: string;
    text: string;
    subText: string;
    accentBar: string;
    pillBg: string;
    pillText: string;
}

export const CALENDAR_CATEGORY_CONFIG: Record<CalendarCategoryKey, CalendarCategoryStyle> = {
    'park-nature': {
        label: 'Park & Nature',
        dotColor: 'bg-[#0070F3]',
        bg: 'bg-[#EFF6FF]',
        border: 'border-[#BFDBFE]',
        text: '#0070F3',
        subText: '#3B82F6',
        accentBar: 'bg-[#0070F3]',
        pillBg: 'bg-[#FEF3C7]',
        pillText: 'text-[#92400E]',
    },
    'cities-destination': {
        label: 'Cities & Destination',
        dotColor: 'bg-[#7C3AED]',
        bg: 'bg-[#F5F3FF]',
        border: 'border-[#DDD6FE]',
        text: '#6D28D9',
        subText: '#7C3AED',
        accentBar: 'bg-[#7C3AED]',
        pillBg: 'bg-[#F3E8FF]',
        pillText: 'text-[#6B21A8]',
    },
    'hotel-resort': {
        label: 'Hotel & Resort',
        dotColor: 'bg-[#F43F5E]',
        bg: 'bg-[#FFF1F2]',
        border: 'border-[#FECDD3]',
        text: '#E11D48',
        subText: '#F43F5E',
        accentBar: 'bg-[#F43F5E]',
        pillBg: 'bg-[#FCE7F3]',
        pillText: 'text-[#9D174D]',
    },
    'events-festival': {
        label: 'Events & Festival',
        dotColor: 'bg-[#06B6D4]',
        bg: 'bg-[#ECFEFF]',
        border: 'border-[#A5F3FC]',
        text: '#0891B2',
        subText: '#06B6D4',
        accentBar: 'bg-[#06B6D4]',
        pillBg: 'bg-[#DCFCE7]',
        pillText: 'text-[#166534]',
    },
    'art-culture': {
        label: 'Art & Culture',
        dotColor: 'bg-[#16A34A]',
        bg: 'bg-[#F0FDF4]',
        border: 'border-[#BBF7D0]',
        text: '#15803D',
        subText: '#16A34A',
        accentBar: 'bg-[#16A34A]',
        pillBg: 'bg-[#DBEAFE]',
        pillText: 'text-[#1D4ED8]',
    },
};

export const CALENDAR_EVENTS: CalendarEventItem[] = [
    {
        id: 'ev-1',
        bookingId: 'TXN-00123-4567',
        title: 'Yankari Game Reserve - Resort',
        guest: 'Wellington David',
        email: 'wellington.david@example.com',
        location: 'Yankari Game Reserve - Resort',
        subLocation: 'G1',
        category: 'hotel-resort',
        date: '2025-06-16',
        dayIndex: 0,
        spanDays: 3,
        startHour: 12,
        durationHours: 2.5,
        timeLabel: '12:00 PM - 2:30 PM',
        tickets: 2,
        ticketTier: 'Executive Suite',
        amount: 120000,
        paymentMethod: 'Card',
        status: 'Confirmed',
    },
    {
        id: 'ev-2',
        bookingId: 'TXN-00124-4568',
        title: 'Transcorp Hilton Hotel',
        guest: 'Samuel Richard',
        email: 'samuel.richard@example.com',
        location: 'Transcorp Hilton Hotel',
        category: 'hotel-resort',
        date: '2025-06-17',
        dayIndex: 1,
        spanDays: 2,
        startHour: 15,
        durationHours: 1.5,
        timeLabel: '3:00 PM - 4:30 PM',
        tickets: 1,
        ticketTier: 'Deluxe King',
        amount: 85000,
        paymentMethod: 'Bank Transfer',
        status: 'Confirmed',
    },
    {
        id: 'ev-3',
        bookingId: 'TXN-00125-4569',
        title: 'Lekki Arts & Craft Market',
        guest: 'Dolapo Ade',
        email: 'dolapo.ade@example.com',
        location: 'Lekki Arts & Craft Market',
        category: 'art-culture',
        date: '2025-06-06',
        dayIndex: 1,
        spanDays: 1,
        startHour: 17,
        durationHours: 1.5,
        timeLabel: '12:00 PM - 1:00 PM',
        dayDetailLabel: 'Lekki Arts Market tour · Samuel Richard',
        monthBadgeLabel: 'Lekki Arts Market · 4',
        tickets: 4,
        ticketTier: 'Guided Tour',
        amount: 24000,
        paymentMethod: 'Card',
        status: 'Confirmed',
    },
    {
        id: 'ev-4',
        bookingId: 'TXN-00126-4570',
        title: 'Transcorp Hilton',
        guest: 'Adeolu Daniel',
        email: 'adeolu.daniel@example.com',
        location: 'Transcorp Hilton',
        subLocation: 'RoomB',
        category: 'hotel-resort',
        date: '2025-06-27',
        dayIndex: 0,
        spanDays: 2,
        startHour: 19,
        durationHours: 2,
        timeLabel: '2:00 PM · Duplo Bedroom, 2 nights',
        dayDetailLabel: 'Obudu Resort check-in · Adeolu Daniel',
        monthBadgeLabel: 'Obudu Resort · 3',
        tickets: 3,
        ticketTier: 'Duplo Bedroom',
        amount: 145000,
        paymentMethod: 'Card',
        status: 'Confirmed',
    },
    {
        id: 'ev-5',
        bookingId: 'TXN-00127-4571',
        title: 'Ojaja Park',
        guest: 'Godwin Friday',
        email: 'godwin.friday@example.com',
        location: 'Ojaja Park',
        category: 'park-nature',
        date: '2025-06-14',
        dayIndex: 2,
        spanDays: 1,
        startHour: 17,
        durationHours: 3.5,
        timeLabel: '9:00 AM - 11:00 AM',
        dayDetailLabel: 'Ojaja Park · Wellington David',
        monthBadgeLabel: 'Ojaja Park · 12',
        tickets: 4,
        ticketTier: 'Family Day Pass',
        amount: 40000,
        paymentMethod: 'Card',
        status: 'Confirmed',
    },
    {
        id: 'ev-6',
        bookingId: 'TXN-00128-4572',
        title: 'Lekki Arts & Craft',
        guest: 'Adeolu Daniel',
        email: 'adeolu.daniel@example.com',
        location: 'Lekki Arts & Craft',
        category: 'art-culture',
        date: '2025-06-19',
        dayIndex: 3,
        spanDays: 1,
        startHour: 14.5,
        durationHours: 1.5,
        timeLabel: '2:30 PM - 4:00 PM',
        tickets: 2,
        ticketTier: 'General Admission',
        amount: 16000,
        paymentMethod: 'Card',
        status: 'Pending',
    },
    {
        id: 'ev-7',
        bookingId: 'TXN-00129-4573',
        title: 'Ojude Oba Festival',
        guest: 'Wellington David',
        email: 'wellington.david@example.com',
        location: 'Ojude Oba Festival',
        category: 'events-festival',
        date: '2025-06-20',
        dayIndex: 4,
        spanDays: 1,
        startHour: 12,
        durationHours: 4,
        timeLabel: '8:00 AM - 6:00 PM',
        dayDetailLabel: 'Ojude Oba Festival · 86 guests',
        monthBadgeLabel: 'Ojude Oba Festival · 86',
        tickets: 2,
        ticketTier: 'General Admission',
        amount: 45000,
        paymentMethod: 'Card',
        status: 'Confirmed',
    },
    {
        id: 'ev-8',
        bookingId: 'TXN-00130-4574',
        title: 'Ojude Oba Festival',
        guest: 'Francis Peter',
        email: 'francis.peter@example.com',
        location: 'Ojude Oba Festival',
        category: 'events-festival',
        date: '2025-06-21',
        dayIndex: 4,
        spanDays: 1,
        startHour: 16.5,
        durationHours: 3.5,
        timeLabel: '8:00 AM - 6:00 PM',
        monthBadgeLabel: 'Ojude Oba Festival · 72',
        tickets: 4,
        ticketTier: 'VIP Pass',
        amount: 90000,
        paymentMethod: 'Bank Transfer',
        status: 'Confirmed',
    },
    {
        id: 'ev-9',
        bookingId: 'TXN-00131-4575',
        title: 'Cultural Hub Lagos',
        guest: 'John David',
        email: 'john.david@example.com',
        location: 'Cultural Hub Lagos',
        category: 'cities-destination',
        date: '2025-06-20',
        dayIndex: 4,
        spanDays: 1,
        startHour: 20.5,
        durationHours: 1.5,
        timeLabel: '8:30 PM - 10:00 PM',
        tickets: 2,
        ticketTier: 'Evening Tour',
        amount: 30000,
        paymentMethod: 'Card',
        status: 'Confirmed',
    },
];

export function calendarEventToBooking(event: CalendarEventItem): Booking {
    return {
        id: event.bookingId,
        guest: event.guest,
        email: event.email,
        event: event.title,
        date: event.date,
        tickets: event.tickets,
        ticketTier: event.ticketTier,
        amount: event.amount,
        paymentMethod: event.paymentMethod,
        status: event.status,
    };
}
