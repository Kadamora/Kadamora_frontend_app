import { useEffect, useMemo, useState } from 'react';
import { FiChevronDown, FiRefreshCw } from 'react-icons/fi';
import TableToolbar from '@shared/components/Table/TableToolbar';
import Table, { type Column } from '@shared/components/Table/Table';
import StatusBadge from '@shared/components/Tag/StatusBadge';
import { useGetManagedHospitalityBookingsQuery } from '@modules/hospitality-tours/api/bookings.api';
import { useGetHospitalityCalendarFiltersQuery } from '@modules/hospitality-tours/api/calendar.api';
import { BOOKING_FILTER_OPTIONS } from '@modules/hospitality-tours/data/filterOptions';
import HTEmptyState from '@modules/hospitality-tours/components/HTEmptyState';
import HTManagedBookingModals, {
    type ManagedBookingModalState,
} from '@modules/hospitality-tours/components/bookings/HTManagedBookingModals';
import {
    formatBookingCurrency,
    formatBookingDate,
    mapManagedBookingToUi,
} from '@modules/hospitality-tours/utils/bookingHelpers';
import type { Booking, ManagedBookingStatusFilter } from '@modules/hospitality-tours/types';

const ITEMS_PER_PAGE = 10;

export default function HTBookingMgtPage() {
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedListingId, setSelectedListingId] = useState('all');
    const [page, setPage] = useState(1);

    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
    const [activeModal, setActiveModal] = useState<ManagedBookingModalState>('none');

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 350);
        return () => window.clearTimeout(timer);
    }, [search]);

    const { data: filtersRes } = useGetHospitalityCalendarFiltersQuery();
    const listingOptions = filtersRes?.data?.listings ?? [];

    const {
        data: bookingsRes,
        isLoading,
        isFetching,
        isError,
        refetch,
    } = useGetManagedHospitalityBookingsQuery({
        page,
        limit: ITEMS_PER_PAGE,
        status:
            filterStatus !== 'all' ? (filterStatus as ManagedBookingStatusFilter) : undefined,
        search: debouncedSearch || undefined,
        listingId: selectedListingId !== 'all' ? selectedListingId : undefined,
    });

    const bookingsList = useMemo<Booking[]>(
        () => (bookingsRes?.data?.items || []).map(mapManagedBookingToUi),
        [bookingsRes],
    );

    const pagination = bookingsRes?.data?.pagination;
    const total = pagination?.total ?? bookingsList.length;
    const totalPages = Math.max(1, pagination?.totalPages ?? 1);
    const startIdx = total === 0 ? 0 : (page - 1) * ITEMS_PER_PAGE + 1;
    const endIdx = Math.min(page * ITEMS_PER_PAGE, total);

    const hasActiveFilter = Boolean(
        debouncedSearch || filterStatus !== 'all' || selectedListingId !== 'all',
    );

    const handleSelectBooking = (booking: Booking) => {
        setSelectedBooking(booking);
        setActiveModal('details');
    };

    const columns: Column<Booking>[] = [
        {
            key: 'id',
            label: 'BOOKING ID',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm font-medium text-[#002E62] whitespace-nowrap',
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
            render: (_val: Booking['status'], row: Booking) => (
                <StatusBadge status={row.checkedIn ? 'Checked In' : row.status} />
            ),
        },
    ];

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fade-in">
            <div className="bg-white border border-[#BED3EB] rounded-xl overflow-hidden shadow-2xs">
                <TableToolbar
                    title="ALL BOOKINGS"
                    searchValue={search}
                    onSearchChange={setSearch}
                    searchPlaceholder="Search ID, guest, email, listing..."
                    filterOptions={BOOKING_FILTER_OPTIONS}
                    selectedFilter={filterStatus}
                    onFilterChange={(val) => {
                        setFilterStatus(val);
                        setPage(1);
                    }}
                >
                    {listingOptions.length > 0 && (
                        <div className="relative">
                            <select
                                value={selectedListingId}
                                onChange={(e) => {
                                    setSelectedListingId(e.target.value);
                                    setPage(1);
                                }}
                                aria-label="Filter by listing"
                                className="appearance-none pl-4 pr-9 py-2 text-xs sm:text-sm font-medium bg-[#F3F9FF] border border-[#cce3fd] rounded-[5px] text-[#002E62] cursor-pointer focus:outline-none max-w-[190px] truncate"
                            >
                                <option value="all">All Listings</option>
                                {listingOptions.map((listing) => (
                                    <option key={listing.id} value={listing.id}>
                                        {listing.name}
                                    </option>
                                ))}
                            </select>
                            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#002E62] pointer-events-none" />
                        </div>
                    )}
                </TableToolbar>

                <div className="animate-fade-in">
                    {isLoading ? (
                        <div className="p-6 space-y-3 animate-pulse">
                            {Array.from({ length: 5 }, (_, idx) => (
                                <div key={idx} className="h-12 rounded-lg bg-slate-100" />
                            ))}
                        </div>
                    ) : isError ? (
                        <div className="p-12 text-center space-y-3">
                            <p className="text-base font-bold text-[#002E62]">
                                Could not load bookings
                            </p>
                            <p className="text-xs sm:text-sm text-[#64748B]">
                                Something went wrong while fetching your bookings. Please try again.
                            </p>
                            <button
                                type="button"
                                onClick={() => refetch()}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#002E62] text-white text-xs font-semibold hover:bg-[#072440] cursor-pointer"
                            >
                                <FiRefreshCw className="h-3.5 w-3.5" />
                                <span>Retry</span>
                            </button>
                        </div>
                    ) : bookingsList.length === 0 ? (
                        <HTEmptyState
                            title={hasActiveFilter ? 'No matching bookings' : 'No bookings yet'}
                            description={
                                hasActiveFilter
                                    ? 'Try adjusting your search query, status, or listing filter.'
                                    : 'Once visitors start booking your listings, their bookings will show up here.'
                            }
                            action={
                                hasActiveFilter ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch('');
                                            setDebouncedSearch('');
                                            setFilterStatus('all');
                                            setSelectedListingId('all');
                                            setPage(1);
                                        }}
                                        className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-[#002E62] hover:bg-slate-50 transition-colors cursor-pointer"
                                    >
                                        Reset Filters
                                    </button>
                                ) : undefined
                            }
                        />
                    ) : (
                        <div
                            className={`p-2 sm:p-4 transition-opacity ${isFetching ? 'opacity-70' : ''}`}
                        >
                            <Table
                                columns={columns}
                                data={bookingsList}
                                onRowClick={handleSelectBooking}
                                showPagination={total > ITEMS_PER_PAGE}
                                start={startIdx}
                                end={endIdx}
                                total={total}
                                hasPrev={page > 1}
                                hasNext={page < totalPages}
                                onPageChange={(dir) => {
                                    if (dir === 'prev') setPage((p) => Math.max(1, p - 1));
                                    if (dir === 'next') setPage((p) => Math.min(totalPages, p + 1));
                                }}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Reusable Live Booking Details, Check-In & Cancel Modals */}
            <HTManagedBookingModals
                bookingIdOrCode={selectedBooking?.bookingUuid || selectedBooking?.id || null}
                fallbackBooking={selectedBooking}
                activeModal={activeModal}
                onChangeModal={setActiveModal}
            />
        </div>
    );
}
