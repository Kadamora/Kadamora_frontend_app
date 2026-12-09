import { FiCheckCircle, FiClock, FiExternalLink, FiInfo } from 'react-icons/fi';
import {
    Bar,
    BarChart,
    Cell,
    LabelList,
    ResponsiveContainer,
    Tooltip,
    XAxis,
} from 'recharts';
import StatCard, { type StatAccent } from '@shared/components/Cards/StatCard';

export interface AnalyticsMonthlyBooking {
    month: string;
    bookings: number;
    isHighlighted?: boolean;
}

export interface AnalyticsTopListing {
    id: string;
    name: string;
    bookings: number;
    revenueLabel: string;
}

export interface AnalyticsSummaryMetrics {
    listingViews: string;
    bookings: string;
    revenue: string;
    averageRating: string;
}

export interface AnalyticsTabViewProps {
    metrics?: AnalyticsSummaryMetrics;
    monthlyBookings?: AnalyticsMonthlyBooking[];
    topListings?: AnalyticsTopListing[];
}

const DEFAULT_METRICS: AnalyticsSummaryMetrics = {
    listingViews: '12,480',
    bookings: '435',
    revenue: '2.4M',
    averageRating: '4.8',
};

const DEFAULT_MONTHLY_BOOKINGS: AnalyticsMonthlyBooking[] = [
    { month: 'Jan', bookings: 42 },
    { month: 'Feb', bookings: 58 },
    { month: 'Mar', bookings: 51 },
    { month: 'Apr', bookings: 74 },
    { month: 'May', bookings: 96 },
    { month: 'Jun', bookings: 114, isHighlighted: true },
];

const DEFAULT_TOP_LISTINGS: AnalyticsTopListing[] = [
    { id: 'ojude-oba', name: 'Ojude Oba Festival', bookings: 186, revenueLabel: 'NGN 1.2M' },
    { id: 'ojaja-park', name: 'Ojaja Park', bookings: 94, revenueLabel: 'NGN 420,000' },
    { id: 'obudu-resort', name: 'The Obudu Resort', bookings: 71, revenueLabel: 'NGN 610,000' },
    { id: 'idanre-hills', name: 'Idanre Hills', bookings: 52, revenueLabel: 'NGN 104,000' },
    { id: 'discovery-museum', name: 'Discovery Museum', bookings: 32, revenueLabel: 'NGN 66,000' },
];

export default function AnalyticsTabView({
    metrics = DEFAULT_METRICS,
    monthlyBookings = DEFAULT_MONTHLY_BOOKINGS,
    topListings = DEFAULT_TOP_LISTINGS,
}: AnalyticsTabViewProps) {
    const kpiCards: Array<{
        title: string;
        value: string;
        accent: StatAccent;
        icon: React.ReactNode;
    }> = [
        {
            title: 'Listing Views',
            value: metrics.listingViews,
            accent: 'blue',
            icon: <FiExternalLink className="h-5 w-5" />,
        },
        {
            title: 'Bookings',
            value: metrics.bookings,
            accent: 'green',
            icon: <FiInfo className="h-5 w-5" />,
        },
        {
            title: 'Revenue (NGN)',
            value: metrics.revenue,
            accent: 'amber',
            icon: <FiClock className="h-5 w-5" />,
        },
        {
            title: 'Average Rating',
            value: metrics.averageRating,
            accent: 'pink',
            icon: <FiCheckCircle className="h-5 w-5" />,
        },
    ];

    return (
        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-5 sm:p-6 space-y-6 shadow-2xs animate-fade-in">
            {/* Top Row: 4 KPI Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {kpiCards.map((card) => (
                    <StatCard
                        key={card.title}
                        title={card.title}
                        value={card.value}
                        accent={card.accent}
                        icon={card.icon}
                        variant="comfortable"
                        valueFirst
                        className="!border-[#E4E4E7] !rounded-xl !shadow-none hover:!border-[#BED3EB]"
                    />
                ))}
            </div>

            {/* Bottom Row: 6-Month Bookings Bar Chart + Top Performing Listings */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Left: Bookings in the last 6 months */}
                <section className="lg:col-span-6 bg-white border border-[#E4E4E7] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
                    <h3 className="text-sm sm:text-base font-semibold text-[#002E62] mb-4">
                        Bookings in the last 6 months
                    </h3>

                    <div className="w-full h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={monthlyBookings}
                                margin={{ top: 24, right: 8, left: 8, bottom: 4 }}
                                barCategoryGap="24%"
                            >
                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#71717A', fontSize: 12 }}
                                />
                                <Tooltip
                                    cursor={{ fill: '#F8FAFC' }}
                                    contentStyle={{
                                        borderRadius: '10px',
                                        border: '1px solid #E2E8F0',
                                        fontSize: '12px',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                                    }}
                                    formatter={(val) => [`${val} bookings`, 'Bookings']}
                                />
                                <Bar
                                    dataKey="bookings"
                                    radius={[6, 6, 4, 4]}
                                    maxBarSize={44}
                                >
                                    {monthlyBookings.map((entry, idx) => {
                                        const isLatest =
                                            entry.isHighlighted ??
                                            idx === monthlyBookings.length - 1;
                                        return (
                                            <Cell
                                                key={entry.month}
                                                fill={isLatest ? '#002E62' : '#1F9D55'}
                                            />
                                        );
                                    })}
                                    <LabelList
                                        dataKey="bookings"
                                        position="top"
                                        offset={8}
                                        fill="#52525B"
                                        fontSize={12}
                                        fontWeight={600}
                                    />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </section>

                {/* Right: Top performing listings */}
                <section className="lg:col-span-6 bg-white border border-[#E4E4E7] rounded-2xl p-5 sm:p-6 flex flex-col">
                    <h3 className="text-sm sm:text-base font-semibold text-[#002E62] mb-3">
                        Top performing listings
                    </h3>

                    <div className="divide-y divide-[#F1F5F9] flex-1 flex flex-col justify-between">
                        {topListings.map((listing) => (
                            <div
                                key={listing.id}
                                className="py-3.5 first:pt-2 last:pb-1 flex items-center justify-between gap-4 text-xs sm:text-sm"
                            >
                                <span className="font-semibold text-[#002E62] truncate">
                                    {listing.name}
                                </span>
                                <span className="text-[#71717A] whitespace-nowrap shrink-0">
                                    {listing.bookings} bookings · {listing.revenueLabel}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
