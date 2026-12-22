import { useMemo } from 'react';
import { expandDateSpan, toIsoDateString } from '../../utils/calendarMappers';
import { CALENDAR_CATEGORY_CONFIG, type CalendarEventItem } from './calendarTypes';

export interface HTCalendarDayViewProps {
    activeDate: Date;
    events: CalendarEventItem[];
    timeZoneLabel?: string;
    onSelectEvent: (event: CalendarEventItem) => void;
}

const DAY_HOURS = [
    { label: '8 AM', hour: 8 },
    { label: '9 AM', hour: 9 },
    { label: '10 AM', hour: 10 },
    { label: '11 AM', hour: 11 },
    { label: '12 PM', hour: 12 },
    { label: '1 PM', hour: 13 },
    { label: '2 PM', hour: 14 },
    { label: '3 PM', hour: 15 },
    { label: '4 PM', hour: 16 },
    { label: '5 PM', hour: 17 },
    { label: '6 PM', hour: 18 },
    { label: '7 PM', hour: 19 },
    { label: '8 PM', hour: 20 },
    { label: '9 PM', hour: 21 },
    { label: '10 PM', hour: 22 },
];

interface DayScheduleBlock {
    event: CalendarEventItem;
    hourSlot: number;
    title: string;
    subtitle: string;
    bgClass: string;
    accentClass: string;
    titleColor: string;
    subColor: string;
}

function formatDayHeading(date: Date): string {
    return date.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export default function HTCalendarDayView({
    activeDate,
    events,
    timeZoneLabel = 'WAT',
    onSelectEvent,
}: HTCalendarDayViewProps) {
    const activeIso = toIsoDateString(activeDate);

    const { allDayEvents, timedBlocks } = useMemo(() => {
        const matching = events.filter((ev) =>
            expandDateSpan(ev.date, ev.endDate).includes(activeIso),
        );

        const allDay: CalendarEventItem[] = [];
        const timed: DayScheduleBlock[] = [];

        for (const ev of matching) {
            if (ev.allDay) {
                allDay.push(ev);
                continue;
            }
            const config = CALENDAR_CATEGORY_CONFIG[ev.category];
            const hourSlot = Math.min(22, Math.max(8, Math.floor(ev.startHour)));
            const detailsParts = [
                ev.timeLabel,
                ev.ticketTier,
                ev.tickets > 1 ? `${ev.tickets} tickets` : `${ev.tickets} ticket`,
            ].filter(Boolean);

            timed.push({
                event: ev,
                hourSlot,
                title: ev.dayDetailLabel || `${ev.title} · ${ev.guest}`,
                subtitle: detailsParts.join(' · '),
                bgClass: stylePillBg(ev.category),
                accentClass: styleAccentBar(ev.category),
                titleColor: styleTitleColor(ev.category, config.text),
                subColor: styleSubColor(ev.category, config.subText),
            });
        }

        return { allDayEvents: allDay, timedBlocks: timed };
    }, [events, activeIso]);

    return (
        <div className="overflow-x-auto animate-fade-in">
            <div className="min-w-[680px]">
                {/* Active Date Heading */}
                <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-white flex items-center justify-between gap-3">
                    <h3 className="text-sm sm:text-base font-bold text-[#002E62]">
                        {formatDayHeading(activeDate)}
                    </h3>
                    <span className="text-[11px] font-semibold text-[#64748B]">
                        {timeZoneLabel}
                    </span>
                </div>

                {/* All-Day Strip */}
                {allDayEvents.length > 0 && (
                    <div className="grid grid-cols-[72px_1fr] border-b border-[#E2E8F0] bg-[#F8FAFC]/60">
                        <div className="px-3 py-3 text-[10px] font-semibold text-[#64748B] flex items-center justify-end uppercase tracking-wider">
                            All day
                        </div>
                        <div className="p-2 flex flex-wrap gap-2">
                            {allDayEvents.map((ev) => {
                                const config = CALENDAR_CATEGORY_CONFIG[ev.category];
                                return (
                                    <button
                                        key={ev.id}
                                        type="button"
                                        onClick={() => onSelectEvent(ev)}
                                        className={`relative text-left rounded-lg pl-4 pr-3.5 py-2 transition-all hover:shadow-sm cursor-pointer overflow-hidden min-w-[220px] ${stylePillBg(ev.category)}`}
                                    >
                                        <span
                                            className={`absolute left-0 top-0 bottom-0 w-1 ${styleAccentBar(ev.category)}`}
                                        />
                                        <p
                                            className="text-xs font-bold leading-snug truncate"
                                            style={{
                                                color: styleTitleColor(ev.category, config.text),
                                            }}
                                        >
                                            {ev.title} · {ev.guest}
                                        </p>
                                        <p
                                            className="text-[11px] leading-snug truncate mt-0.5"
                                            style={{
                                                color: styleSubColor(ev.category, config.subText),
                                            }}
                                        >
                                            {ev.timeLabel} · {ev.tickets} × {ev.ticketTier}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Hourly Rows */}
                <div className="divide-y divide-[#E2E8F0]/70">
                    {DAY_HOURS.map((slot) => {
                        const slotBlocks = timedBlocks.filter((b) => b.hourSlot === slot.hour);

                        return (
                            <div
                                key={slot.hour}
                                className="grid grid-cols-[72px_1fr] min-h-[58px] relative bg-white"
                            >
                                <div className="px-3 py-2 text-[11px] font-medium text-[#64748B] flex items-start justify-end">
                                    {slot.label}
                                </div>
                                <div className="relative py-1.5 px-2 flex flex-wrap gap-2">
                                    {slotBlocks.map((block) => (
                                        <button
                                            key={block.event.id}
                                            type="button"
                                            onClick={() => onSelectEvent(block.event)}
                                            className={`relative text-left rounded-lg pl-4 pr-3.5 py-2 transition-all hover:shadow-sm cursor-pointer overflow-hidden flex-1 min-w-[220px] max-w-[440px] ${block.bgClass}`}
                                        >
                                            <span
                                                className={`absolute left-0 top-0 bottom-0 w-1 ${block.accentClass}`}
                                            />
                                            <p
                                                className="text-xs font-bold leading-snug truncate"
                                                style={{ color: block.titleColor }}
                                            >
                                                {block.title}
                                            </p>
                                            <p
                                                className="text-[11px] leading-snug truncate mt-0.5"
                                                style={{ color: block.subColor }}
                                            >
                                                {block.subtitle}
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

function stylePillBg(category: CalendarEventItem['category']): string {
    if (category === 'events-festival') return 'bg-[#DCFCE7]';
    if (category === 'park-nature') return 'bg-[#FEF3C7]';
    if (category === 'art-culture') return 'bg-[#DBEAFE]';
    if (category === 'hotel-resort') return 'bg-[#FCE7F3]';
    return 'bg-[#F3E8FF]';
}

function styleAccentBar(category: CalendarEventItem['category']): string {
    if (category === 'events-festival') return 'bg-[#16A34A]';
    if (category === 'park-nature') return 'bg-[#D97706]';
    if (category === 'art-culture') return 'bg-[#2563EB]';
    if (category === 'hotel-resort') return 'bg-[#DB2777]';
    return 'bg-[#7C3AED]';
}

function styleTitleColor(category: CalendarEventItem['category'], fallback: string): string {
    if (category === 'events-festival') return '#166534';
    if (category === 'park-nature') return '#92400E';
    if (category === 'art-culture') return '#1E40AF';
    if (category === 'hotel-resort') return '#9D174D';
    return fallback;
}

function styleSubColor(category: CalendarEventItem['category'], fallback: string): string {
    if (category === 'events-festival') return '#15803D';
    if (category === 'park-nature') return '#B45309';
    if (category === 'art-culture') return '#2563EB';
    if (category === 'hotel-resort') return '#BE185D';
    return fallback;
}
