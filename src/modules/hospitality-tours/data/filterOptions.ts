import type { FilterOption } from '@shared/components/Table/TableToolbar';

/** Status filter used by the Hospitality Booking Management tables. */
export const BOOKING_FILTER_OPTIONS: FilterOption[] = [
    { label: 'All Bookings', value: 'all' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'Checked In', value: 'checked_in' },
    { label: 'Pending', value: 'pending' },
    { label: 'Cancelled', value: 'cancelled' },
];
