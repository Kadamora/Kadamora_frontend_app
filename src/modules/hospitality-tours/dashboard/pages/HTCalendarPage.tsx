import { useMemo, useState } from 'react';
import { FiChevronDown, FiChevronLeft, FiChevronRight, FiSearch } from 'react-icons/fi';
import { showSuccessToast } from '@shared/components/Toast/Toast';
import {
    CALENDAR_CATEGORY_CONFIG,
    calendarEventToBooking,
    type CalendarCategoryKey,
    type CalendarEventItem,
    type CalendarViewMode,
} from '@modules/hospitality-tours/components/calendar/calendarTypes';
import HTCalendarMonthView from '@modules/hospitality-tours/components/calendar/HTCalendarMonthView';
import HTCalendarWeekView from '@modules/hospitality-tours/components/calendar/HTCalendarWeekView';
import HTCalendarDayView from '@modules/hospitality-tours/components/calendar/HTCalendarDayView';
import HTCalendarEventPopover from '@modules/hospitality-tours/components/calendar/HTCalendarEventPopover';
import HTBookingDetailsModal from '@modules/hospitality-tours/components/bookings/HTBookingDetailsModal';
import HTCheckInGuestModal from '@modules/hospitality-tours/components/bookings/HTCheckInGuestModal';
import HTCancelBookingModal from '@modules/hospitality-tours/components/bookings/HTCancelBookingModal';
import type { Booking } from '@modules/hospitality-tours/types';

type ActiveCalendarModal = 'none' | 'popover' | 'booking-details' | 'check-in' | 'cancel';

export default function HTCalendarPage() {
    const [events, setEvents] = useState<CalendarEventItem[]>([]);
    const [viewMode, setViewMode] = useState<CalendarViewMode>('Month');
    const [activeDate, setActiveDate] = useState<Date>(() => new Date());
    const [search, setSearch] = useState('');
    const [selectedBusiness, setSelectedBusiness] = useState('all');
    const [selectedListing, setSelectedListing] = useState('all');
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    const [activeModal, setActiveModal] = useState<ActiveCalendarModal>('none');

    const businessOptions = useMemo(() => {
        const names = new Set<string>();
        for (const ev of events) {
            if (ev.title?.trim()) names.add(ev.title.trim());
        }
        return Array.from(names).sort((a, b) => a.localeCompare(b));
    }, [events]);

    const selectedEvent = useMemo(
        () => events.find((e) => e.id === selectedEventId) ?? null,
        [events, selectedEventId],
    );

    const selectedBooking = useMemo<Booking | null>(
        () => (selectedEvent ? calendarEventToBooking(selectedEvent) : null),
        [selectedEvent],
    );

    const filteredEvents = useMemo(() => {
        const query = search.trim().toLowerCase();
        return events.filter((ev) => {
            const matchesSearch =
                !query ||
                ev.guest.toLowerCase().includes(query) ||
                ev.title.toLowerCase().includes(query) ||
                ev.location.toLowerCase().includes(query);
            const matchesBusiness =
                selectedBusiness === 'all' ||
                ev.location.toLowerCase().includes(selectedBusiness.toLowerCase()) ||
                ev.title.toLowerCase().includes(selectedBusiness.toLowerCase());
            const matchesListing = selectedListing === 'all' || ev.category === selectedListing;
            return matchesSearch && matchesBusiness && matchesListing;
        });
    }, [events, search, selectedBusiness, selectedListing]);

    const handleStepDate = (direction: -1 | 1) => {
        setActiveDate((prev) => {
            const next = new Date(prev);
            if (viewMode === 'Month') {
                next.setMonth(prev.getMonth() + direction);
            } else if (viewMode === 'Week') {
                next.setDate(prev.getDate() + direction * 7);
            } else {
                next.setDate(prev.getDate() + direction);
            }
            return next;
        });
    };

    const handleJumpToday = () => {
        setActiveDate(new Date());
    };

    const handleSelectEvent = (ev: CalendarEventItem) => {
        setSelectedEventId(ev.id);
        setActiveModal('popover');
    };

    const handleCloseModals = () => {
        setActiveModal('none');
    };

    const handleConfirmCheckIn = (booking: Booking) => {
        setEvents((prev) =>
            prev.map((ev) =>
                ev.bookingId === booking.id ? { ...ev, status: 'Confirmed' } : ev,
            ),
        );
        setActiveModal('none');
        showSuccessToast(
            'Guest Checked In',
            `${booking.guest} has been checked in for ${booking.event}.`,
        );
    };

    const handleConfirmCancel = (booking: Booking) => {
        setEvents((prev) =>
            prev.map((ev) =>
                ev.bookingId === booking.id ? { ...ev, status: 'Cancelled' } : ev,
            ),
        );
        setActiveModal('none');
        showSuccessToast(
            'Booking Cancelled',
            `Booking ${booking.id} for ${booking.guest} has been cancelled.`,
        );
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fade-in">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-[#002E62]">Calendar</h1>
                <p className="text-sm text-[#52525B] mt-1">
                    See upcoming events and bookings across all your listings.
                </p>
            </div>

            {/* Main Calendar Container */}
            <div className="bg-white border border-[#BED3EB] rounded-2xl overflow-hidden shadow-2xs">
                {/* Top Control Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 border-b border-[#E4E4E7] bg-white">
                    {/* Left: View Mode & Date Navigation */}
                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="relative">
                            <select
                                value={viewMode}
                                onChange={(e) => setViewMode(e.target.value as CalendarViewMode)}
                                aria-label="Select calendar view"
                                className="appearance-none pl-3.5 pr-8 py-1.5 text-xs sm:text-sm font-semibold bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] cursor-pointer focus:outline-none focus:border-[#002E62]"
                            >
                                <option value="Month">Month</option>
                                <option value="Week">Week</option>
                                <option value="Day">Day</option>
                            </select>
                            <FiChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B] pointer-events-none" />
                        </div>

                        <button
                            type="button"
                            onClick={handleJumpToday}
                            className="px-3.5 py-1.5 text-xs sm:text-sm font-semibold bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                            Today
                        </button>

                        <div className="flex items-center gap-1 text-[#64748B]">
                            <button
                                type="button"
                                onClick={() => handleStepDate(-1)}
                                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                                title={`Previous ${viewMode.toLowerCase()}`}
                                aria-label={`Previous ${viewMode.toLowerCase()}`}
                            >
                                <FiChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleStepDate(1)}
                                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                                title={`Next ${viewMode.toLowerCase()}`}
                                aria-label={`Next ${viewMode.toLowerCase()}`}
                            >
                                <FiChevronRight className="h-4 w-4" />
                            </button>
                        </div>

                        {viewMode === 'Month' && (
                            <span className="text-xs sm:text-sm font-semibold text-[#002E62] pl-1">
                                {activeDate.toLocaleDateString('en-US', {
                                    month: 'long',
                                    year: 'numeric',
                                })}
                            </span>
                        )}
                    </div>

                    {/* Right: Search & Filters */}
                    <div className="flex items-center gap-3 w-full md:w-auto flex-wrap sm:flex-nowrap">
                        <div className="relative flex-1 sm:w-56">
                            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search"
                                className="w-full pl-9 pr-4 py-1.5 text-xs sm:text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-slate-800 placeholder-[#94A3B8] focus:outline-none focus:border-[#002E62]"
                            />
                        </div>

                        <div className="relative">
                            <select
                                value={selectedBusiness}
                                onChange={(e) => setSelectedBusiness(e.target.value)}
                                aria-label="Filter by business"
                                className="appearance-none pl-3.5 pr-8 py-1.5 text-xs sm:text-sm font-medium bg-[#F3F9FF] border border-[#CCE3FD] rounded-lg text-[#002E62] cursor-pointer focus:outline-none"
                            >
                                <option value="all">All Businesses</option>
                                {businessOptions.map((businessName) => (
                                    <option key={businessName} value={businessName}>
                                        {businessName}
                                    </option>
                                ))}
                            </select>
                            <FiChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#002E62] pointer-events-none" />
                        </div>

                        <div className="relative">
                            <select
                                value={selectedListing}
                                onChange={(e) => setSelectedListing(e.target.value)}
                                aria-label="Filter by listing type"
                                className="appearance-none pl-3.5 pr-8 py-1.5 text-xs sm:text-sm font-medium bg-[#F3F9FF] border border-[#CCE3FD] rounded-lg text-[#002E62] cursor-pointer focus:outline-none"
                            >
                                <option value="all">All Listing</option>
                                <option value="park-nature">Park &amp; Nature</option>
                                <option value="cities-destination">Cities &amp; Destination</option>
                                <option value="hotel-resort">Hotel &amp; Resort</option>
                                <option value="events-festival">Events &amp; Festival</option>
                                <option value="art-culture">Art &amp; Culture</option>
                            </select>
                            <FiChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#002E62] pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Active Calendar View (keyed for smooth fade transition on mode/date switch) */}
                <div key={`${viewMode}-${activeDate.toDateString()}`} className="animate-fade-in">
                    {viewMode === 'Month' && (
                        <HTCalendarMonthView
                            activeDate={activeDate}
                            events={filteredEvents}
                            onSelectEvent={handleSelectEvent}
                        />
                    )}
                    {viewMode === 'Week' && (
                        <HTCalendarWeekView
                            activeDate={activeDate}
                            events={filteredEvents}
                            onSelectEvent={handleSelectEvent}
                        />
                    )}
                    {viewMode === 'Day' && (
                        <HTCalendarDayView
                            activeDate={activeDate}
                            events={filteredEvents}
                            onSelectEvent={handleSelectEvent}
                        />
                    )}
                </div>

                {/* Footer Legend Bar */}
                <div className="p-4 sm:px-6 border-t border-[#E4E4E7] bg-white flex items-center gap-6 flex-wrap text-xs font-semibold text-[#002E62]">
                    {(Object.keys(CALENDAR_CATEGORY_CONFIG) as CalendarCategoryKey[]).map((key) => {
                        const item = CALENDAR_CATEGORY_CONFIG[key];
                        return (
                            <div key={key} className="flex items-center gap-2">
                                <span className={`h-3 w-3 rounded-full ${item.dotColor} shrink-0`} />
                                <span>{item.label}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Event Quick-Preview Popover */}
            <HTCalendarEventPopover
                event={activeModal === 'popover' ? selectedEvent : null}
                onClose={handleCloseModals}
                onViewBooking={() => setActiveModal('booking-details')}
            />

            {/* Reusable Booking Details, Check-In, and Cancel Modals */}
            <HTBookingDetailsModal
                booking={selectedBooking}
                isOpen={activeModal === 'booking-details'}
                onClose={handleCloseModals}
                onCheckInClick={() => setActiveModal('check-in')}
                onCancelClick={() => setActiveModal('cancel')}
            />

            <HTCheckInGuestModal
                booking={selectedBooking}
                isOpen={activeModal === 'check-in'}
                onClose={handleCloseModals}
                onConfirmCheckIn={handleConfirmCheckIn}
            />

            <HTCancelBookingModal
                booking={selectedBooking}
                isOpen={activeModal === 'cancel'}
                onClose={handleCloseModals}
                onConfirmCancel={handleConfirmCancel}
            />
        </div>
    );
}
