import { FiInfo, FiArrowDownLeft, FiArrowUpRight } from 'react-icons/fi';
import { HiArrowTrendingUp } from 'react-icons/hi2';
import HTButton from '../HTButton';

interface HTPaymentOverviewCardProps {
    balance?: number;
    currency?: string;
    trendAmount?: number;
    trendPercent?: number;
    hasActivity?: boolean;
    dateLabel?: string;
    onDepositClick: () => void;
    onWithdrawClick: () => void;
    className?: string;
}

export default function HTPaymentOverviewCard({
    balance = 0,
    currency = 'NGN',
    trendAmount = 0,
    trendPercent = 0,
    hasActivity = false,
    dateLabel = '',
    onDepositClick,
    onWithdrawClick,
    className = '',
}: HTPaymentOverviewCardProps) {
    const formattedBalance = `${currency} ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    return (
        <div className={`rounded-[12px] bg-white border border-[#E4E4E7] p-4 sm:p-6 relative ${className}`}>
            {/* Top Row: Title + Date Badge */}
            <div className="flex items-center justify-between gap-4 flex-wrap pb-4">
                <div className="flex items-center gap-1.5 text-sm font-medium text-[#11263C]">
                    <span>Payment Overview</span>
                    <FiInfo className="h-4 w-4 text-[#D0D1D2] cursor-pointer" />
                </div>

                {dateLabel && (
                    <div className="bg-[#0B57D0] text-white text-xs font-semibold px-4 py-1.5 rounded-md shadow-2xs">
                        {dateLabel}
                    </div>
                )}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
                {/* Left: Balance & CTAs */}
                <div className="lg:col-span-5 space-y-5">
                    <div>
                        <span className="text-sm font-medium uppercase text-[#737574] block mb-1">
                            BALANCE
                        </span>
                        <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-semibold text-[#132E4E] tracking-tight">
                            {formattedBalance}
                        </h2>
                        {hasActivity && trendAmount > 0 ? (
                            <div className="flex items-center gap-1.5 text-xs text-[#00A63E] mt-2">
                                <HiArrowTrendingUp className="h-4 w-4" />
                                <span>
                                    + ₦{trendAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} ({trendPercent}%)
                                </span>
                            </div>
                        ) : (
                            <p className="text-xs text-[#71717A] mt-2">
                                No recent wallet activity yet
                            </p>
                        )}
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        {/* Deposit Money */}
                        <HTButton
                            type="button"
                            onClick={onDepositClick}
                            variant="primary"
                            size="md"
                            icon={<FiArrowDownLeft className="h-4 w-4" />}
                            className="text-xs sm:text-sm font-semibold rounded-[8px] whitespace-nowrap shadow-2xs"
                        >
                            Deposit Money
                        </HTButton>

                        {/* Withdraw Money */}
                        <HTButton
                            type="button"
                            onClick={onWithdrawClick}
                            variant="success"
                            size="md"
                            icon={<FiArrowUpRight className="h-4 w-4" />}
                            className="text-xs sm:text-sm font-semibold rounded-[8px] whitespace-nowrap"
                        >
                            Withdraw Money
                        </HTButton>
                    </div>
                </div>

                {/* Right: Line Chart Area */}
                <div className="lg:col-span-7 h-48 sm:h-56 relative flex items-center justify-center">
                    {hasActivity ? (
                        <svg
                            className="w-full h-full overflow-visible"
                            viewBox="0 0 500 200"
                            preserveAspectRatio="none"
                        >
                            <defs>
                                <linearGradient id="walletChartGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.12" />
                                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                                </linearGradient>
                            </defs>

                            <line x1="35" y1="50" x2="480" y2="50" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />
                            <line x1="35" y1="110" x2="480" y2="110" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />
                            <line x1="35" y1="170" x2="480" y2="170" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />

                            <path
                                d="M 35 170 L 180 120 L 340 90 L 480 60 L 480 170 Z"
                                fill="url(#walletChartGradient)"
                            />
                            <path
                                d="M 35 170 L 180 120 L 340 90 L 480 60"
                                fill="none"
                                stroke="#2563EB"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <circle cx="480" cy="60" r="8" fill="#93C5FD" fillOpacity="0.6" />
                            <circle cx="480" cy="60" r="4" fill="#2563EB" />
                        </svg>
                    ) : (
                        <div className="w-full h-full rounded-xl border border-dashed border-[#E2E8F0] bg-[#FAFCFB] flex flex-col items-center justify-center text-center px-4">
                            <svg
                                className="w-full max-w-[360px] h-20 mb-2"
                                viewBox="0 0 360 60"
                                fill="none"
                                aria-hidden="true"
                            >
                                <line x1="24" y1="14" x2="340" y2="14" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />
                                <line x1="24" y1="32" x2="340" y2="32" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />
                                <line x1="24" y1="50" x2="340" y2="50" stroke="#CBD5E1" strokeWidth="1.5" />
                                <text x="0" y="54" fill="#94A3B8" fontSize="10">₦0</text>
                            </svg>
                            <p className="text-xs font-medium text-[#71717A]">
                                Balance history will appear here once transactions occur.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
