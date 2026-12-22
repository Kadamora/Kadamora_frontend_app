import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import WelcomeBanner from '@shared/components/Dashboard/WelcomeBanner';
import StatCard from '@shared/components/Cards/StatCard';
import TableToolbar from '@shared/components/Table/TableToolbar';
import Table, { type Column } from '@shared/components/Table/Table';
import StatusBadge from '@shared/components/Tag/StatusBadge';
import { useGetManagedHospitalityBookingsQuery } from '@modules/hospitality-tours/api/bookings.api';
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
import { useAppSelector } from '@store/hooks';

export default function HTDashboardHome() {
    const account = useAppSelector((s) => s.auth.user);
    const firstName = account?.firstName?.trim() || 'there';

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
    const [activeModal, setActiveModal] = useState<ManagedBookingModalState>('none');

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 350);
        return () => window.clearTimeout(timer);
    }, [search]);

    const { data: bookingsRes, isLoading, isFetching } = useGetManagedHospitalityBookingsQuery({
        page: 1,
        limit: 10,
        status:
            filterStatus !== 'all' ? (filterStatus as ManagedBookingStatusFilter) : undefined,
        search: debouncedSearch || undefined,
    });

    const bookings = useMemo<Booking[]>(
        () => (bookingsRes?.data?.items || []).map(mapManagedBookingToUi),
        [bookingsRes],
    );

    const totalBookingsCount = bookingsRes?.data?.pagination?.total ?? bookings.length;
    const hasActiveFilter = Boolean(debouncedSearch || filterStatus !== 'all');

    const columns: Column<Booking>[] = [
        {
            key: 'id',
            label: 'BOOKING ID',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm font-medium text-[#002E62] whitespace-nowrap',
        },
        {
            key: 'guest',
            label: 'GUEST',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm whitespace-nowrap',
        },
        {
            key: 'event',
            label: 'EVENT/SERVICE',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm whitespace-nowrap',
        },
        {
            key: 'date',
            label: 'DATE',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm whitespace-nowrap',
            render: (val: string) => formatBookingDate(val),
        },
        {
            key: 'tickets',
            label: 'TICKETS',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm text-center sm:text-left',
            render: (val: number) => String(val).padStart(2, '0'),
        },
        {
            key: 'amount',
            label: 'AMOUNT',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm whitespace-nowrap',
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
        <div className="space-y-8 max-w-7xl mx-auto pb-12 animate-fade-in">
            {/* Greeting Header */}
            <WelcomeBanner
                title={`Welcome, ${firstName}!`}
                subtitle={
                    totalBookingsCount === 0 && !hasActiveFilter
                        ? 'Welcome to Kadamora. Create your first listing to start receiving bookings.'
                        : "Here's what's happening with your business today"
                }
            />

            {/* Metrics Overview Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left Highlight Primary Revenue Card */}
                <div className="lg:col-span-5">
                    <StatCard
                        title="Total Revenue"
                        value="NGN 0.00"
                        accent="blue"
                        iconSrc="/assets/icons/dashboard1.svg"
                        isPrimary
                        onActionClick={() => {}}
                        className="h-full min-h-[220px]"
                    />
                </div>

                {/* Right 2x2 Grid of Stat Cards */}
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <StatCard
                        title="Total Bookings"
                        value={String(totalBookingsCount)}
                        accent="green"
                        iconSrc="/assets/icons/dashboard2.svg"
                        onActionClick={() => {}}
                    />
                    <StatCard
                        title="Total Visitors"
                        value="0"
                        accent="sky"
                        iconSrc="/assets/icons/dashboard3.svg"
                        onActionClick={() => {}}
                    />
                    <StatCard
                        title="Businesses Listed"
                        value="0"
                        accent="pink"
                        iconSrc="/assets/icons/dashboard4.svg"
                        onActionClick={() => {}}
                    />
                    <StatCard
                        title="Average Ratings"
                        value="0.0"
                        accent="amber"
                        iconSrc="/assets/icons/dashboard5.svg"
                        onActionClick={() => {}}
                    />
                </div>
            </div>

            {/* Recent Bookings Section */}
            <div className="bg-white border border-[#BED3EB] rounded-xl overflow-hidden">
                <TableToolbar
                    title="RECENT BOOKINGS"
                    searchValue={search}
                    onSearchChange={setSearch}
                    searchPlaceholder="Search"
                    filterOptions={BOOKING_FILTER_OPTIONS}
                    selectedFilter={filterStatus}
                    onFilterChange={setFilterStatus}
                    action={
                        <Link
                            to="/hospitality-tours/dashboard/bookings"
                            className="text-xs font-semibold text-[#002E62] hover:text-[#00A63E] whitespace-nowrap transition-colors"
                        >
                            View all →
                        </Link>
                    }
                />

                {isLoading ? (
                    <div className="p-6 space-y-3 animate-pulse">
                        {Array.from({ length: 4 }, (_, idx) => (
                            <div key={idx} className="h-12 rounded-lg bg-slate-100" />
                        ))}
                    </div>
                ) : bookings.length === 0 ? (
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
                                        setDebouncedSearch('');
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
                    <div
                        className={`p-2 sm:p-4 animate-fade-in transition-opacity ${isFetching ? 'opacity-70' : ''}`}
                    >
                        <Table
                            columns={columns}
                            data={bookings}
                            onRowClick={(row) => {
                                setSelectedBooking(row);
                                setActiveModal('details');
                            }}
                            showPagination={false}
                            start={1}
                            end={bookings.length}
                            total={totalBookingsCount}
                        />
                    </div>
                )}
            </div>

            {/* Live Booking Details, Check-In & Cancel Modals */}
            <HTManagedBookingModals
                bookingIdOrCode={selectedBooking?.bookingUuid || selectedBooking?.id || null}
                fallbackBooking={selectedBooking}
                activeModal={activeModal}
                onChangeModal={setActiveModal}
            />
        </div>
    );
}
