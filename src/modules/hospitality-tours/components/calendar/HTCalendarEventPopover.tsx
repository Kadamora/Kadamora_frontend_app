import { FiX } from 'react-icons/fi';
import { formatBookingDate } from '../../utils/bookingHelpers';
import type { CalendarEventItem } from './calendarTypes';

export interface HTCalendarEventPopoverProps {
    event: CalendarEventItem | null;
    onClose: () => void;
    onViewBooking: (event: CalendarEventItem) => void;
}

const STATUS_TEXT_COLOR: Record<CalendarEventItem['status'], string> = {
    Confirmed: 'text-[#16A34A]',
    Pending: 'text-[#D97706]',
    Cancelled: 'text-[#DC2626]',
};

export default function HTCalendarEventPopover({
    event,
    onClose,
    onViewBooking,
}: HTCalendarEventPopoverProps) {
    if (!event) return null;

    return (
        <div
            className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/20 backdrop-blur-[1px] animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={event.title}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[340px] bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_14px_40px_-8px_rgba(16,24,40,0.2)] p-5 space-y-4 animate-[fadeScale_.18s_ease-out]"
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                    <h4 className="text-base font-bold text-[#002E62] leading-snug">
                        {event.title}
                    </h4>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close event preview"
                        className="h-6 w-6 rounded-full bg-[#F1F5F9] hover:bg-slate-200 text-slate-500 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                        <FiX className="h-3.5 w-3.5" />
                    </button>
                </div>

                {/* Details Grid */}
                <div className="space-y-2.5 text-xs sm:text-[13px]">
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-[#71717A]">Date</span>
                        <span className="font-semibold text-[#002E62] text-right">
                            {formatBookingDate(event.date)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-[#71717A]">Time</span>
                        <span className="font-semibold text-[#002E62] text-right">
                            {event.timeLabel}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-[#71717A]">Guest</span>
                        <span className="font-semibold text-[#002E62] text-right truncate">
                            {event.guest}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-[#71717A]">Tickets</span>
                        <span className="font-semibold text-[#002E62] text-right">
                            {event.tickets} × {event.ticketTier}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-[#71717A]">Status</span>
                        <span className={`font-semibold text-right ${STATUS_TEXT_COLOR[event.status]}`}>
                            {event.status}
                        </span>
                    </div>
                </div>

                {/* CTA */}
                <div className="pt-1">
                    <button
                        type="button"
                        onClick={() => onViewBooking(event)}
                        className="px-5 py-2.5 bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer shadow-2xs"
                    >
                        View Booking
                    </button>
                </div>
            </div>
        </div>
    );
}
