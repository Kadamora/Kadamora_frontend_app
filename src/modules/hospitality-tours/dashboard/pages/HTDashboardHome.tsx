import { useState, useMemo } from 'react';
import WelcomeBanner from '@shared/components/Dashboard/WelcomeBanner';
import StatCard from '@shared/components/Cards/StatCard';
import TableToolbar from '@shared/components/Table/TableToolbar';
import Table, { type Column } from '@shared/components/Table/Table';
import StatusBadge from '@shared/components/Tag/StatusBadge';
import { BOOKING_FILTER_OPTIONS } from '@modules/hospitality-tours/data/filterOptions';
import HTEmptyState from '@modules/hospitality-tours/components/HTEmptyState';
import type { Booking } from '@modules/hospitality-tours/types';
import { useAppSelector } from '@store/hooks';

export default function HTDashboardHome() {
    const account = useAppSelector((s) => s.auth.user);
    const firstName = account?.firstName?.trim() || 'there';

    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    // Placeholder empty array until live dashboard bookings endpoint is connected
    const bookings = useMemo<Booking[]>(() => [], []);

    const filteredBookings = useMemo(() => {
        return bookings.filter((b) => {
            const matchesSearch =
                b.id.toLowerCase().includes(search.toLowerCase()) ||
                b.guest.toLowerCase().includes(search.toLowerCase()) ||
                b.event.toLowerCase().includes(search.toLowerCase());
            const matchesFilter =
                filterStatus === 'all' || b.status.toLowerCase() === filterStatus.toLowerCase();
            return matchesSearch && matchesFilter;
        });
    }, [bookings, search, filterStatus]);

    const hasActiveFilter = Boolean(search.trim() || filterStatus !== 'all');

    const columns: Column<Booking>[] = [
        {
            key: 'id',
            label: 'BOOKING ID',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm',
        },
        {
            key: 'guest',
            label: 'GUEST',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm',
        },
        {
            key: 'event',
            label: 'EVENT/SERVICE',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm',
        },
        {
            key: 'date',
            label: 'DATE',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm',
        },
        {
            key: 'tickets',
            label: 'TICKETS',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm text-center sm:text-left',
            render: (val) => String(val).padStart(2, '0'),
        },
        {
            key: 'amount',
            label: 'AMOUNT',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm',
            render: (val) => `₦${Number(val).toLocaleString()}`,
        },
        {
            key: 'status',
            label: 'STATUS',
            cellClassName: 'px-6 py-4',
            render: (val) => <StatusBadge status={val} />,
        },
    ];

    return (
        <div className="space-y-8 max-w-7xl mx-auto pb-12 animate-fade-in">
            {/* Greeting Header */}
            <WelcomeBanner
                title={`Welcome, ${firstName}!`}
                subtitle={
                    bookings.length === 0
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
                        value="0"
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
                />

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
                    <div key={filterStatus} className="p-2 sm:p-4 animate-fade-in">
                        <Table
                            columns={columns}
                            data={filteredBookings}
                            showPagination={false}
                            start={1}
                            end={filteredBookings.length}
                            total={bookings.length}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
