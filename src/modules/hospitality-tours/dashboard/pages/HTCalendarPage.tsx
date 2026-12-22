import { useEffect, useMemo, useState } from 'react';
import {
    FiAlertCircle,
    FiChevronDown,
    FiChevronLeft,
    FiChevronRight,
    FiLoader,
    FiRefreshCw,
    FiSearch,
    FiX,
} from 'react-icons/fi';
import {
    useGetHospitalityCalendarFiltersQuery,
    useGetHospitalityCalendarQuery,
} from '@modules/hospitality-tours/api/calendar.api';
import {
    CALENDAR_CATEGORY_CONFIG,
    calendarEventToBooking,
    type CalendarCategoryKey,
    type CalendarEventItem,
    type CalendarViewMode,
} from '@modules/hospitality-tours/components/calendar/calendarTypes';
import {
    getCalendarQueryRange,
    mapCalendarItemToEvent,
    parseIsoDateString,
} from '@modules/hospitality-tours/utils/calendarMappers';
import HTCalendarMonthView from '@modules/hospitality-tours/components/calendar/HTCalendarMonthView';
import HTCalendarWeekView from '@modules/hospitality-tours/components/calendar/HTCalendarWeekView';
import HTCalendarDayView from '@modules/hospitality-tours/components/calendar/HTCalendarDayView';
import HTCalendarEventPopover from '@modules/hospitality-tours/components/calendar/HTCalendarEventPopover';
import HTManagedBookingModals, {
    type ManagedBookingModalState,
} from '@modules/hospitality-tours/components/bookings/HTManagedBookingModals';
import type { Booking } from '@modules/hospitality-tours/types';

function formatToolbarRangeLabel(
    viewMode: CalendarViewMode,
    activeDate: Date,
    from: string,
    to: string,
): string {
    if (viewMode === 'Month') {
        return activeDate.toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
        });
    }
    if (viewMode === 'Day') {
        return activeDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    }
    const start = parseIsoDateString(from);
    const end = parseIsoDateString(to);
    const startStr = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endStr = end.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
    return `${startStr} – ${endStr}`;
}

export default function HTCalendarPage() {
    const [viewMode, setViewMode] = useState<CalendarViewMode>('Month');
    const [activeDate, setActiveDate] = useState<Date>(() => new Date());
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [selectedListingType, setSelectedListingType] = useState('all');
    const [selectedListingId, setSelectedListingId] = useState('all');
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    const [popoverOpen, setPopoverOpen] = useState(false);
    const [bookingModal, setBookingModal] = useState<ManagedBookingModalState>('none');

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 350);
        return () => window.clearTimeout(timer);
    }, [search]);

    const { from, to } = useMemo(
        () => getCalendarQueryRange(viewMode, activeDate),
        [viewMode, activeDate],
    );

    const { data: filtersRes } = useGetHospitalityCalendarFiltersQuery();

    const listingTypeOptions = useMemo(
        () => filtersRes?.data?.listingTypes ?? [],
        [filtersRes],
    );

    const businessOptions = useMemo(() => {
        const allListings = filtersRes?.data?.listings ?? [];
        if (selectedListingType === 'all') return allListings;
        return allListings.filter((item) => item.listingType === selectedListingType);
    }, [filtersRes, selectedListingType]);

    useEffect(() => {
        if (selectedListingId === 'all') return;
        const stillExists = businessOptions.some((item) => item.id === selectedListingId);
        if (!stillExists) {
            setSelectedListingId('all');
        }
    }, [businessOptions, selectedListingId]);

    const {
        data: calendarRes,
        isLoading: isCalendarLoading,
        isFetching: isCalendarFetching,
        isError: isCalendarError,
        refetch: refetchCalendar,
    } = useGetHospitalityCalendarQuery({
        from,
        to,
        listingType: selectedListingType !== 'all' ? selectedListingType : undefined,
        listingId: selectedListingId !== 'all' ? selectedListingId : undefined,
        search: debouncedSearch.length >= 2 ? debouncedSearch : undefined,
    });

    const events = useMemo<CalendarEventItem[]>(
        () => (calendarRes?.data?.items ?? []).map(mapCalendarItemToEvent),
        [calendarRes],
    );

    const isTruncated = Boolean(calendarRes?.data?.truncated);
    const timeZoneLabel =
        calendarRes?.data?.timeZone === 'Africa/Lagos' || calendarRes?.data?.utcOffset === '+01:00'
            ? 'WAT'
            : calendarRes?.data?.utcOffset || 'WAT';

    const selectedEvent = useMemo(
        () => events.find((e) => e.id === selectedEventId) ?? null,
        [events, selectedEventId],
    );

    const selectedBooking = useMemo<Booking | null>(
        () => (selectedEvent ? calendarEventToBooking(selectedEvent) : null),
        [selectedEvent],
    );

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
        setPopoverOpen(true);
        setBookingModal('none');
    };

    const rangeLabel = formatToolbarRangeLabel(viewMode, activeDate, from, to);

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fade-in">
            {/* Page Header */}
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-[#002E62]">Calendar</h1>
                    <p className="text-sm text-[#52525B] mt-1">
                        See upcoming paid events and bookings across all your listings.
                    </p>
                </div>
                {isCalendarFetching && !isCalendarLoading && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                        <FiLoader className="h-3.5 w-3.5 animate-spin text-[#002E62]" />
                        <span>Updating...</span>
                    </span>
                )}
            </div>

            {/* Truncated Result Banner */}
            {isTruncated && (
                <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-[#92400E]">
                    <FiAlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#D97706]" />
                    <span>
                        Too many bookings fall in this date window, so only the earliest bookings are
                        displayed. Narrow your filters or switch to Week / Day view to see every
                        booking.
                    </span>
                </div>
            )}

            {/* Main Calendar Container */}
            <div className="bg-white border border-[#BED3EB] rounded-2xl overflow-hidden shadow-2xs">
                {/* Top Control Bar */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 sm:p-5 border-b border-[#E4E4E7] bg-white">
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

                        <span className="text-xs sm:text-sm font-semibold text-[#002E62] pl-1">
                            {rangeLabel}
                        </span>
                    </div>

                    {/* Right: Search & Filters */}
                    <div className="flex items-center gap-3 w-full lg:w-auto flex-wrap sm:flex-nowrap">
                        <div className="relative flex-1 sm:w-56">
                            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search guest, code, listing..."
                                aria-label="Search calendar bookings"
                                className="w-full pl-9 pr-8 py-1.5 text-xs sm:text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-slate-800 placeholder-[#94A3B8] focus:outline-none focus:border-[#002E62]"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch('')}
                                    aria-label="Clear search"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#002E62] cursor-pointer"
                                >
                                    <FiX className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>

                        {/* All Businesses (Listings) Dropdown */}
                        <div className="relative">
                            <select
                                value={selectedListingId}
                                onChange={(e) => setSelectedListingId(e.target.value)}
                                aria-label="Filter by business"
                                className="appearance-none pl-3.5 pr-8 py-1.5 text-xs sm:text-sm font-medium bg-[#F3F9FF] border border-[#CCE3FD] rounded-lg text-[#002E62] cursor-pointer focus:outline-none max-w-[190px] truncate"
                            >
                                <option value="all">All Businesses</option>
                                {businessOptions.map((listing) => (
                                    <option key={listing.id} value={listing.id}>
                                        {listing.name}
                                    </option>
                                ))}
                            </select>
                            <FiChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#002E62] pointer-events-none" />
                        </div>

                        {/* All Listing (Listing Types) Dropdown */}
                        <div className="relative">
                            <select
                                value={selectedListingType}
                                onChange={(e) => setSelectedListingType(e.target.value)}
                                aria-label="Filter by listing type"
                                className="appearance-none pl-3.5 pr-8 py-1.5 text-xs sm:text-sm font-medium bg-[#F3F9FF] border border-[#CCE3FD] rounded-lg text-[#002E62] cursor-pointer focus:outline-none"
                            >
                                <option value="all">All Listing</option>
                                {listingTypeOptions.length > 0 ? (
                                    listingTypeOptions.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))
                                ) : (
                                    <>
                                        <option value="park_nature">Park &amp; Nature</option>
                                        <option value="city_destination">
                                            Cities &amp; Destinations
                                        </option>
                                        <option value="hotel_resort">Hotels &amp; Resorts</option>
                                        <option value="event_festival">
                                            Events &amp; Festivals
                                        </option>
                                        <option value="arts_culture">Arts &amp; Culture</option>
                                    </>
                                )}
                            </select>
                            <FiChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#002E62] pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Error State or Active Calendar View */}
                {isCalendarError ? (
                    <div className="p-12 text-center space-y-3">
                        <p className="text-base font-bold text-[#002E62]">
                            Could not load calendar bookings
                        </p>
                        <p className="text-xs sm:text-sm text-[#64748B]">
                            Please check your connection and try again.
                        </p>
                        <button
                            type="button"
                            onClick={() => refetchCalendar()}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#002E62] text-white text-xs font-semibold hover:bg-[#072440] cursor-pointer"
                        >
                            <FiRefreshCw className="h-3.5 w-3.5" />
                            <span>Retry</span>
                        </button>
                    </div>
                ) : isCalendarLoading ? (
                    <div className="p-8 space-y-4 animate-pulse">
                        <div className="grid grid-cols-7 gap-3">
                            {Array.from({ length: 14 }, (_, idx) => (
                                <div key={idx} className="h-24 rounded-xl bg-slate-100" />
                            ))}
                        </div>
                    </div>
                ) : (
                    <div
                        key={`${viewMode}-${from}-${to}`}
                        className={`animate-fade-in transition-opacity ${isCalendarFetching ? 'opacity-75' : ''}`}
                    >
                        {viewMode === 'Month' && (
                            <HTCalendarMonthView
                                activeDate={activeDate}
                                events={events}
                                onSelectEvent={handleSelectEvent}
                            />
                        )}
                        {viewMode === 'Week' && (
                            <HTCalendarWeekView
                                activeDate={activeDate}
                                events={events}
                                timeZoneLabel={timeZoneLabel}
                                onSelectEvent={handleSelectEvent}
                            />
                        )}
                        {viewMode === 'Day' && (
                            <HTCalendarDayView
                                activeDate={activeDate}
                                events={events}
                                timeZoneLabel={timeZoneLabel}
                                onSelectEvent={handleSelectEvent}
                            />
                        )}
                    </div>
                )}

                {/* Footer Legend Bar */}
                <div className="p-4 sm:px-6 border-t border-[#E4E4E7] bg-white flex items-center justify-between gap-4 flex-wrap text-xs font-semibold text-[#002E62]">
                    <div className="flex items-center gap-6 flex-wrap">
                        {(Object.keys(CALENDAR_CATEGORY_CONFIG) as CalendarCategoryKey[]).map(
                            (key) => {
                                const item = CALENDAR_CATEGORY_CONFIG[key];
                                return (
                                    <div key={key} className="flex items-center gap-2">
                                        <span
                                            className={`h-3 w-3 rounded-full ${item.dotColor} shrink-0`}
                                        />
                                        <span>{item.label}</span>
                                    </div>
                                );
                            },
                        )}
                    </div>
                    <span className="text-[11px] font-medium text-[#64748B]">
                        Timezone: Africa/Lagos ({timeZoneLabel})
                    </span>
                </div>
            </div>

            {/* Event Quick-Preview Popover */}
            <HTCalendarEventPopover
                event={popoverOpen ? selectedEvent : null}
                onClose={() => setPopoverOpen(false)}
                onViewBooking={() => {
                    setPopoverOpen(false);
                    setBookingModal('details');
                }}
            />

            {/* Live Booking Details, Check-In & Cancel Modals */}
            <HTManagedBookingModals
                bookingIdOrCode={selectedEvent?.id || selectedEvent?.bookingId || null}
                fallbackBooking={selectedBooking}
                activeModal={bookingModal}
                onChangeModal={setBookingModal}
            />
        </div>
    );
}
