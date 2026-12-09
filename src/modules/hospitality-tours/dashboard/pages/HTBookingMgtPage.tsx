import { useMemo, useState } from 'react';
import TableToolbar from '@shared/components/Table/TableToolbar';
import Table, { type Column } from '@shared/components/Table/Table';
import StatusBadge from '@shared/components/Tag/StatusBadge';
import { showSuccessToast } from '@shared/components/Toast/Toast';
import { BOOKING_FILTER_OPTIONS } from '@modules/hospitality-tours/data/filterOptions';
import { bookings as initialBookings } from '@modules/hospitality-tours/data/mock';
import HTEmptyState from '@modules/hospitality-tours/components/HTEmptyState';
import HTBookingDetailsModal from '@modules/hospitality-tours/components/bookings/HTBookingDetailsModal';
import HTCheckInGuestModal from '@modules/hospitality-tours/components/bookings/HTCheckInGuestModal';
import HTCancelBookingModal from '@modules/hospitality-tours/components/bookings/HTCancelBookingModal';
import {
    formatBookingCurrency,
    formatBookingDate,
} from '@modules/hospitality-tours/utils/bookingHelpers';
import type { Booking } from '@modules/hospitality-tours/types';

type ActiveBookingModal = 'none' | 'details' | 'check-in' | 'cancel';

export default function HTBookingMgtPage() {
    const [bookingsList, setBookingsList] = useState<Booking[]>(initialBookings);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
    const [activeModal, setActiveModal] = useState<ActiveBookingModal>('none');

    const selectedBooking = useMemo(
        () => bookingsList.find((b) => b.id === selectedBookingId) ?? null,
        [bookingsList, selectedBookingId],
    );

    const filteredBookings = useMemo(() => {
        const query = search.trim().toLowerCase();
        return bookingsList.filter((b) => {
            const matchesSearch =
                !query ||
                b.id.toLowerCase().includes(query) ||
                b.guest.toLowerCase().includes(query) ||
                b.event.toLowerCase().includes(query);
            const matchesStatus =
                filterStatus === 'all' || b.status.toLowerCase() === filterStatus.toLowerCase();
            return matchesSearch && matchesStatus;
        });
    }, [bookingsList, search, filterStatus]);

    const hasActiveFilter = Boolean(search.trim() || filterStatus !== 'all');

    const handleSelectBooking = (booking: Booking) => {
        setSelectedBookingId(booking.id);
        setActiveModal('details');
    };

    const handleCloseAllModals = () => {
        setActiveModal('none');
    };

    const handleConfirmCheckIn = (booking: Booking) => {
        setBookingsList((prev) =>
            prev.map((item) =>
                item.id === booking.id
                    ? { ...item, status: 'Confirmed', checkedIn: true }
                    : item,
            ),
        );
        setActiveModal('none');
        showSuccessToast(
            'Guest Checked In',
            `${booking.guest} has been checked in for ${booking.event}.`,
        );
    };

    const handleConfirmCancel = (booking: Booking) => {
        setBookingsList((prev) =>
            prev.map((item) =>
                item.id === booking.id ? { ...item, status: 'Cancelled' } : item,
            ),
        );
        setActiveModal('none');
        showSuccessToast(
            'Booking Cancelled',
            `Booking ${booking.id} for ${booking.guest} has been cancelled.`,
        );
    };

    const columns: Column<Booking>[] = [
        {
            key: 'id',
            label: 'BOOKING ID',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm text-[#535856] whitespace-nowrap',
        },
        {
            key: 'guest',
            label: 'GUEST',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm text-[#535856] whitespace-nowrap',
        },
        {
            key: 'event',
            label: 'EVENT/SERVICE',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm text-[#535856] whitespace-nowrap',
        },
        {
            key: 'date',
            label: 'DATE',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm text-[#535856] whitespace-nowrap',
            render: (val: string) => formatBookingDate(val),
        },
        {
            key: 'tickets',
            label: 'TICKETS',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm text-[#535856] text-center sm:text-left',
            render: (val: number) => String(val).padStart(2, '0'),
        },
        {
            key: 'amount',
            label: 'AMOUNT',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm text-[#535856] whitespace-nowrap',
            render: (val: number) => formatBookingCurrency(val, '₦'),
        },
        {
            key: 'status',
            label: 'STATUS',
            cellClassName: 'px-6 py-4 whitespace-nowrap',
            render: (val: Booking['status']) => <StatusBadge status={val} />,
        },
    ];

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fade-in">
            <div className="bg-white border border-[#BED3EB] rounded-xl overflow-hidden shadow-2xs">
                <TableToolbar
                    title="ALL BOOKINGS"
                    searchValue={search}
                    onSearchChange={setSearch}
                    searchPlaceholder="Search"
                    filterOptions={BOOKING_FILTER_OPTIONS}
                    selectedFilter={filterStatus}
                    onFilterChange={setFilterStatus}
                />

                <div key={filterStatus} className="animate-fade-in">
                    {filteredBookings.length === 0 ? (
                        <HTEmptyState
                            title={hasActiveFilter ? 'No matching bookings' : 'No bookings yet'}
                            description={
                                hasActiveFilter
                                    ? 'Try adjusting your search query or booking status filter.'
                                    : 'Once visitors start booking your listings, their bookings will show up here.'
                            }
                            action={
                                hasActiveFilter ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch('');
                                            setFilterStatus('all');
                                        }}
                                        className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-[#002E62] hover:bg-slate-50 transition-colors cursor-pointer"
                                    >
                                        Reset Filters
                                    </button>
                                ) : undefined
                            }
                        />
                    ) : (
                        <div className="p-2 sm:p-4">
                            <Table
                                columns={columns}
                                data={filteredBookings}
                                onRowClick={handleSelectBooking}
                                showPagination={false}
                                start={1}
                                end={filteredBookings.length}
                                total={bookingsList.length}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* 1. Booking Details Modal */}
            <HTBookingDetailsModal
                booking={selectedBooking}
                isOpen={activeModal === 'details'}
                onClose={handleCloseAllModals}
                onCheckInClick={() => setActiveModal('check-in')}
                onCancelClick={() => setActiveModal('cancel')}
            />

            {/* 2. Check In Guest Modal (4-digit Ticket Code) */}
            <HTCheckInGuestModal
                booking={selectedBooking}
                isOpen={activeModal === 'check-in'}
                onClose={handleCloseAllModals}
                onConfirmCheckIn={handleConfirmCheckIn}
            />

            {/* 3. Cancel Booking Confirmation Modal (using cancelIcon.svg) */}
            <HTCancelBookingModal
                booking={selectedBooking}
                isOpen={activeModal === 'cancel'}
                onClose={handleCloseAllModals}
                onConfirmCancel={handleConfirmCancel}
            />
        </div>
    );
}
