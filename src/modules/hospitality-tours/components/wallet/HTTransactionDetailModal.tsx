import { useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import { useAppSelector } from '@store/hooks';
import { useGetMyBusinessQuery } from '../../api/business.api';
import HTLogo from '../../auth/assets/svg/HTLogo.svg';
import type { Transaction } from '../../types';

export interface HTTransactionDetailModalProps {
    transaction: Transaction | null;
    isOpen: boolean;
    onClose: () => void;
}

function formatLongDate(dateStr: string): string {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
        month: 'long',
        day: '2-digit',
        year: 'numeric',
    });
}

function formatShortDate(dateStr: string): string {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]}, ${d.getFullYear()}`;
}

function formatNaira(amount: number): string {
    return `₦${Number(amount || 0).toLocaleString('en-US', {
        maximumFractionDigits: 2,
    })}`;
}

export default function HTTransactionDetailModal({
    transaction,
    isOpen,
    onClose,
}: HTTransactionDetailModalProps) {
    const account = useAppSelector((s) => s.auth.user);
    const isAuthenticated = useAppSelector((s) => Boolean(s.auth.accessToken));
    const { data: businessResponse } = useGetMyBusinessQuery(undefined, {
        skip: !isOpen || !isAuthenticated,
    });

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, [isOpen, onClose]);

    if (!isOpen || !transaction) return null;

    const isDeposit = transaction.type.toLowerCase() === 'deposit';
    const business = businessResponse?.data;

    const baseAmount = Number(transaction.amount) || 0;
    const serviceCharge = isDeposit ? 750 : 100;
    const totalAmount = baseAmount + serviceCharge;

    const issueDate = formatLongDate(transaction.date);
    const shortDate = formatShortDate(transaction.date);
    const receiptNumber = `AVY9NMSO-${transaction.id.slice(-4).toUpperCase()}`;
    const referenceCode = `TRF${transaction.id.replace(/\D/g, '').padEnd(14, '5065').slice(0, 14)}`;

    const fromName = business?.businessName || 'Royal Event';
    const fromAddress = business?.address || '5th floor, City mall, Ikeja';
    const fromState = business?.state?.name ? `${business.state.name}, Nigeria` : 'Lagos, Nigeria';
    const fromPhone = business?.businessPhoneNumber || '+234810192880';

    const billToName =
        `${account?.firstName ?? ''} ${account?.lastName ?? ''}`.trim() || 'Edward Frank';
    const billToEmail = account?.email || 'Edwardfrank@gmail.com';

    const itemTitle = isDeposit
        ? 'VVIP Ticket Fee for Ojude Oba 2025'
        : 'Wallet Withdrawal to Payout Bank';
    const paymentMethod = isDeposit ? 'Card Payment' : 'Bank Transfer';

    return (
        <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Transaction Receipt"
        >
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/35 backdrop-blur-[1px] animate-fade-in"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Right Slide-Over Receipt Drawer */}
            <aside className="relative z-10 w-full max-w-[480px] bg-white h-full overflow-y-auto shadow-2xl flex flex-col animate-fade-slide-in-right">
                {/* Drawer Header */}
                <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-slate-100 sticky top-0 bg-white z-10">
                    <h2 className="text-base font-semibold text-[#0F172A]">Receipt</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close receipt"
                        className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <FiX className="h-4 w-4" />
                    </button>
                </div>

                {/* Receipt Content */}
                <div className="p-6 sm:p-8 space-y-7 flex-1 text-[#0F172A]">
                    {/* Brand Logo */}
                    <div>
                        <img
                            src={HTLogo}
                            alt="Kadamora"
                            className="h-9 w-auto object-contain"
                        />
                    </div>

                    {/* Issue / Receipt Metadata */}
                    <div className="space-y-1.5 text-xs sm:text-sm text-[#3F3F46]">
                        <p>
                            <span className="text-[#52525B]">Issue Date:</span>{' '}
                            <span className="font-medium text-[#18181B]">{issueDate}</span>
                        </p>
                        <p>
                            <span className="text-[#52525B]">Receipt #:</span>{' '}
                            <span className="font-medium text-[#18181B]">{receiptNumber}</span>
                        </p>
                        <p>
                            <span className="text-[#52525B]">Payment Date:</span>{' '}
                            <span className="font-medium text-[#18181B]">{issueDate}</span>
                        </p>
                    </div>

                    {/* From / Bill To */}
                    <div className="grid grid-cols-2 gap-6 pt-1 text-xs sm:text-[13px]">
                        <div className="space-y-1">
                            <h3 className="text-sm font-bold text-[#0F172A] mb-1.5">From</h3>
                            <p className="font-medium text-[#3F3F46]">{fromName}</p>
                            <p className="text-[#52525B] leading-snug">{fromAddress}</p>
                            <p className="text-[#52525B]">{fromState}</p>
                            <p className="text-[#52525B]">{fromPhone}</p>
                        </div>

                        <div className="space-y-1">
                            <h3 className="text-sm font-bold text-[#0F172A] mb-1.5">Bill To</h3>
                            <p className="font-medium text-[#3F3F46]">{billToName}</p>
                            <p className="text-[#52525B] leading-snug">
                                12, Ademola Adetunkunbo, Wuse 2
                            </p>
                            <p className="text-[#52525B]">Abuja, Nigeria</p>
                            <p className="text-[#52525B] truncate">{billToEmail}</p>
                        </div>
                    </div>

                    {/* Line Items Table */}
                    <div className="pt-2 space-y-4">
                        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 text-sm font-semibold text-[#0F172A]">
                            <span>Description</span>
                            <span>Amount</span>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs sm:text-sm font-semibold text-[#18181B]">
                                        {itemTitle}
                                    </p>
                                    <p className="text-[11px] text-[#71717A] mt-0.5">{shortDate}</p>
                                </div>
                                <span className="text-xs sm:text-sm font-semibold text-[#18181B] whitespace-nowrap">
                                    {formatNaira(baseAmount)}
                                </span>
                            </div>

                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs sm:text-sm font-semibold text-[#18181B]">
                                        Service Charge
                                    </p>
                                    <p className="text-[11px] text-[#71717A] mt-0.5">{shortDate}</p>
                                </div>
                                <span className="text-xs sm:text-sm font-semibold text-[#18181B] whitespace-nowrap">
                                    {formatNaira(serviceCharge)}
                                </span>
                            </div>
                        </div>

                        {/* Total Row */}
                        <div className="flex items-center justify-end gap-5 pt-3 border-t border-slate-100">
                            <span className="text-xs sm:text-sm font-medium text-[#52525B]">Total</span>
                            <span className="text-sm sm:text-base font-bold text-[#0F172A]">
                                {formatNaira(totalAmount)}
                            </span>
                        </div>
                    </div>

                    {/* Payment Details */}
                    <div className="pt-3 space-y-4 border-t border-slate-100">
                        <h3 className="text-sm font-semibold text-[#2563EB]">Payment Details</h3>

                        <div className="grid grid-cols-2 gap-4 text-xs sm:text-[13px]">
                            <div className="space-y-3">
                                <div>
                                    <p className="font-semibold text-[#18181B]">Amount Paid</p>
                                    <p className="text-[#52525B] mt-0.5">
                                        {formatNaira(totalAmount)}
                                    </p>
                                </div>
                                <div>
                                    <p className="font-semibold text-[#18181B]">Reference</p>
                                    <p className="text-[#52525B] mt-0.5 break-all">
                                        {referenceCode}
                                    </p>
                                </div>
                            </div>

                            <div className="text-right">
                                <p className="font-semibold text-[#18181B]">Payment Method</p>
                                <p className="text-[#52525B] mt-0.5">{paymentMethod}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>
        </div>
    );
}
