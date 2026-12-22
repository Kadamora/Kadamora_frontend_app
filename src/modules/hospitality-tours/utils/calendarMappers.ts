import type {
    CalendarCategoryKey,
    CalendarEventItem,
    CalendarViewMode,
} from '../components/calendar/calendarTypes';
import type { HospitalityCalendarItem } from '../types/calendar.types';

export function toIsoDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export function parseIsoDateString(iso: string): Date {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
}

/**
 * Computes the inclusive `{ from, to }` YYYY-MM-DD window for GET /api/v1/hospitality/calendar.
 * Strictly guaranteed to be <= 42 days inclusive (Month grid is 28, 35, or 42 days;
 * Week is 7 days Mon–Sun; Day is 1 day).
 */
export function getCalendarQueryRange(
    viewMode: CalendarViewMode,
    activeDate: Date,
): { from: string; to: string } {
    if (viewMode === 'Day') {
        const dayStr = toIsoDateString(activeDate);
        return { from: dayStr, to: dayStr };
    }

    if (viewMode === 'Week') {
        const day = activeDate.getDay(); // 0=Sun..6=Sat
        const diffToMonday = day === 0 ? -6 : 1 - day;
        const monday = new Date(
            activeDate.getFullYear(),
            activeDate.getMonth(),
            activeDate.getDate() + diffToMonday,
        );
        const sunday = new Date(
            monday.getFullYear(),
            monday.getMonth(),
            monday.getDate() + 6,
        );
        return {
            from: toIsoDateString(monday),
            to: toIsoDateString(sunday),
        };
    }

    // Month view: exact visible grid cells (Sun..Sat, 28/35/42 days)
    const year = activeDate.getFullYear();
    const month = activeDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.min(42, Math.ceil((startWeekday + daysInMonth) / 7) * 7);

    const gridStart = new Date(year, month, 1 - startWeekday);
    const gridEnd = new Date(year, month, 1 - startWeekday + totalCells - 1);

    return {
        from: toIsoDateString(gridStart),
        to: toIsoDateString(gridEnd),
    };
}

export function mapListingTypeToCalendarCategory(
    listingType?: string | null,
): CalendarCategoryKey {
    switch (listingType) {
        case 'park_nature':
            return 'park-nature';
        case 'city_destination':
            return 'cities-destination';
        case 'hotel_resort':
            return 'hotel-resort';
        case 'event_festival':
            return 'events-festival';
        case 'arts_culture':
            return 'art-culture';
        default:
            return 'cities-destination';
    }
}

/** Extracts fractional WAT (UTC+1) hour from an ISO string */
function extractWatFractionalHour(iso?: string | null): number | null {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    const wat = new Date(d.getTime() + 60 * 60 * 1000);
    return wat.getUTCHours() + wat.getUTCMinutes() / 60;
}

function formatWatClockTime(iso?: string | null): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    try {
        return d.toLocaleTimeString('en-US', {
            timeZone: 'Africa/Lagos',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    } catch {
        return '';
    }
}

function getInclusiveDaySpan(startDate: string, endDate: string): number {
    const start = parseIsoDateString(startDate);
    const end = parseIsoDateString(endDate);
    const diffMs = end.getTime() - start.getTime();
    if (Number.isNaN(diffMs) || diffMs < 0) return 1;
    return Math.round(diffMs / (24 * 60 * 60 * 1000)) + 1;
}

/**
 * Returns every YYYY-MM-DD covered by a calendar event (for Month / Week / Day placement).
 */
export function expandDateSpan(startDate: string, endDate?: string): string[] {
    const end = endDate && endDate >= startDate ? endDate : startDate;
    const span = Math.min(42, getInclusiveDaySpan(startDate, end));
    const start = parseIsoDateString(startDate);
    const dates: string[] = [];
    for (let i = 0; i < span; i += 1) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        dates.push(toIsoDateString(d));
    }
    return dates;
}

/**
 * Maps a backend `HospitalityCalendarItem` to our UI `CalendarEventItem`.
 */
export function mapCalendarItemToEvent(item: HospitalityCalendarItem): CalendarEventItem {
    const category = mapListingTypeToCalendarCategory(item.listing?.listingType);
    const startDate = item.startDate;
    const endDate = item.endDate || item.startDate;
    const spanDays = getInclusiveDaySpan(startDate, endDate);

    const parsedStart = parseIsoDateString(startDate);
    // 0 = Mon .. 6 = Sun
    const mondayIndex = (parsedStart.getDay() + 6) % 7;

    let startHour = 9;
    let durationHours = 2;
    let timeLabel = spanDays > 1 ? `All day · ${spanDays} days` : 'All day';

    if (!item.allDay && item.start) {
        const startH = extractWatFractionalHour(item.start);
        const endH = extractWatFractionalHour(item.end);
        if (startH !== null) {
            startHour = startH;
            if (endH !== null && endH > startH) {
                durationHours = Math.max(0.75, endH - startH);
            }
            const startFmt = formatWatClockTime(item.start);
            const endFmt = item.end ? formatWatClockTime(item.end) : '';
            timeLabel = endFmt ? `${startFmt} - ${endFmt} WAT` : `${startFmt} WAT`;
        }
    }

    const listingName = item.listing?.name || 'Hospitality Listing';
    const qty = Math.max(1, item.quantity || 1);
    const guestCount = Math.max(1, item.guests || qty);

    return {
        id: item.id,
        bookingId: item.code || item.id,
        title: listingName,
        guest: item.customerName || 'Guest',
        location: listingName,
        subLocation: item.itemName || undefined,
        category,
        date: startDate,
        endDate,
        allDay: item.allDay,
        listingId: item.listing?.id,
        listingTypeLabel: item.listing?.listingTypeLabel,
        guestsCount: guestCount,
        dayIndex: mondayIndex,
        spanDays,
        startHour,
        durationHours,
        timeLabel,
        dayDetailLabel: `${listingName} · ${item.customerName}`,
        monthBadgeLabel: `${listingName} · ${item.customerName}`,
        tickets: qty,
        ticketTier: item.itemName || 'Booking',
        amount: 0,
        paymentMethod: 'Paid',
        status: 'Confirmed',
    };
}
