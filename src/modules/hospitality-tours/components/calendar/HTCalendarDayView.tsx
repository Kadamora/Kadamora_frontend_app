import { useMemo } from 'react';
import { CALENDAR_CATEGORY_CONFIG, type CalendarEventItem } from './calendarTypes';

export interface HTCalendarDayViewProps {
    activeDate: Date;
    events: CalendarEventItem[];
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
];

interface DayScheduleBlock {
    event: CalendarEventItem;
    hourSlot: number;
    leftPercent: number;
    widthPercent: number;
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
    onSelectEvent,
}: HTCalendarDayViewProps) {
    const dayBlocks = useMemo<DayScheduleBlock[]>(() => {
        // Build crisp hourly blocks for the Day view (matching the featured day timeline)
        const featured = events.filter((ev) => ev.dayDetailLabel);
        const list = featured.length > 0 ? featured : events.slice(0, 4);

        const defaultSlots = [
            { hourSlot: 8, leftPercent: 2, widthPercent: 32 },
            { hourSlot: 9, leftPercent: 36, widthPercent: 40 },
            { hourSlot: 12, leftPercent: 36, widthPercent: 40 },
            { hourSlot: 14, leftPercent: 36, widthPercent: 40 },
        ];

        return list.map((ev, idx) => {
            const slot = defaultSlots[idx] ?? {
                hourSlot: Math.min(18, Math.max(8, Math.floor(ev.startHour))),
                leftPercent: 4,
                widthPercent: 44,
            };

            const config = CALENDAR_CATEGORY_CONFIG[ev.category];
            const subtitle =
                ev.category === 'events-festival'
                    ? `${ev.timeLabel} · Ijebu-Ode`
                    : ev.category === 'hotel-resort'
                    ? ev.timeLabel
                    : `${ev.timeLabel} · ${ev.tickets} tickets`;

            return {
                event: ev,
                hourSlot: slot.hourSlot,
                leftPercent: slot.leftPercent,
                widthPercent: slot.widthPercent,
                title: ev.dayDetailLabel || `${ev.title} · ${ev.guest}`,
                subtitle,
                bgClass: `${stylePillBg(ev.category)}`,
                accentClass: styleAccentBar(ev.category),
                titleColor: styleTitleColor(ev.category, config.text),
                subColor: styleSubColor(ev.category, config.subText),
            };
        });
    }, [events]);

    return (
        <div className="overflow-x-auto animate-fade-in">
            <div className="min-w-[680px]">
                {/* Active Date Heading */}
                <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-white">
                    <h3 className="text-sm sm:text-base font-bold text-[#002E62]">
                        {formatDayHeading(activeDate)}
                    </h3>
                </div>

                {/* Hourly Rows */}
                <div className="divide-y divide-[#E2E8F0]/70">
                    {DAY_HOURS.map((slot) => {
                        const slotBlocks = dayBlocks.filter((b) => b.hourSlot === slot.hour);

                        return (
                            <div
                                key={slot.hour}
                                className="grid grid-cols-[72px_1fr] min-h-[58px] relative bg-white"
                            >
                                <div className="px-3 py-2 text-[11px] font-medium text-[#64748B] flex items-start justify-end">
                                    {slot.label}
                                </div>
                                <div className="relative py-1.5 px-2">
                                    {slotBlocks.map((block) => (
                                        <button
                                            key={block.event.id}
                                            type="button"
                                            onClick={() => onSelectEvent(block.event)}
                                            style={{
                                                marginLeft: `${block.leftPercent}%`,
                                                width: `${block.widthPercent}%`,
                                            }}
                                            className={`relative text-left rounded-lg px-3.5 py-2 transition-all hover:shadow-sm cursor-pointer overflow-hidden ${block.bgClass}`}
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
