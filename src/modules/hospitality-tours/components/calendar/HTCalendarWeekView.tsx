import { useMemo } from 'react';
import { CALENDAR_CATEGORY_CONFIG, type CalendarEventItem } from './calendarTypes';

export interface HTCalendarWeekViewProps {
    activeDate: Date;
    events: CalendarEventItem[];
    onSelectEvent: (event: CalendarEventItem) => void;
}

const WEEK_HOURS = [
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

const SHORT_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export default function HTCalendarWeekView({
    activeDate,
    events,
    onSelectEvent,
}: HTCalendarWeekViewProps) {
    // Compute Monday..Friday labels around activeDate
    const weekDays = useMemo(() => {
        const day = activeDate.getDay(); // 0=Sun..6=Sat
        const diffToMonday = day === 0 ? -6 : 1 - day;
        const monday = new Date(activeDate);
        monday.setDate(activeDate.getDate() + diffToMonday);

        return SHORT_WEEKDAYS.map((name, idx) => {
            const d = new Date(monday);
            d.setDate(monday.getDate() + idx);
            return {
                label: `${name} ${d.getDate()}`,
                index: idx,
            };
        });
    }, [activeDate]);

    return (
        <div className="overflow-x-auto animate-fade-in">
            <div className="min-w-[800px]">
                {/* Days Header Row */}
                <div className="grid grid-cols-[80px_repeat(5,1fr)] border-b border-[#E2E8F0] bg-[#FAFAFA]">
                    <div className="p-3 text-xs font-semibold text-[#64748B] flex items-center justify-center border-r border-[#E2E8F0]">
                        EST
                    </div>
                    {weekDays.map((d) => (
                        <div
                            key={d.label}
                            className="p-3 text-center text-xs font-bold text-[#1E293B] border-r last:border-r-0 border-[#E2E8F0]"
                        >
                            {d.label}
                        </div>
                    ))}
                </div>

                {/* Grid Content Area with Time Slots */}
                <div className="relative">
                    <div className="divide-y divide-[#E2E8F0]/70">
                        {WEEK_HOURS.map((h) => (
                            <div
                                key={h.hour}
                                className="grid grid-cols-[80px_repeat(5,1fr)] h-14"
                            >
                                <div className="px-3 text-xs font-medium text-[#64748B] flex items-center justify-center border-r border-[#E2E8F0] bg-[#FAFAFA]/50">
                                    {h.label}
                                </div>
                                <div className="border-r border-[#E2E8F0]/60" />
                                <div className="border-r border-[#E2E8F0]/60" />
                                <div className="border-r border-[#E2E8F0]/60" />
                                <div className="border-r border-[#E2E8F0]/60" />
                                <div className="border-r-0" />
                            </div>
                        ))}
                    </div>

                    {/* Positioned Overlay Events */}
                    <div className="absolute inset-0 left-[80px] pointer-events-none">
                        <div className="grid grid-cols-5 h-full relative">
                            {events.map((ev) => {
                                const config = CALENDAR_CATEGORY_CONFIG[ev.category];
                                const startOffset = Math.max(0, ev.startHour - 12);
                                const topPx = startOffset * 56;
                                const heightPx = Math.max(44, ev.durationHours * 56);
                                const span = ev.spanDays ?? 1;
                                const leftPercent = ev.dayIndex * 20;
                                const widthPercent = span * 20;

                                return (
                                    <div
                                        key={ev.id}
                                        onClick={() => onSelectEvent(ev)}
                                        style={{
                                            top: `${topPx + 2}px`,
                                            height: `${heightPx - 4}px`,
                                            left: `${leftPercent}%`,
                                            width: `calc(${widthPercent}% - 4px)`,
                                        }}
                                        className={`absolute z-10 rounded-lg p-2.5 border ${config.bg} ${config.border} transition-all duration-200 hover:shadow-md cursor-pointer pointer-events-auto overflow-hidden flex flex-col justify-start group`}
                                    >
                                        <div
                                            className={`absolute left-0 top-0 bottom-0 w-1.5 ${config.accentBar} rounded-l-lg`}
                                        />
                                        <div className="pl-1.5">
                                            <h5
                                                className="text-xs font-bold leading-tight truncate"
                                                style={{ color: config.text }}
                                            >
                                                {ev.guest}
                                            </h5>
                                            <p
                                                className="text-[11px] font-medium leading-tight truncate mt-0.5"
                                                style={{ color: config.subText }}
                                            >
                                                {ev.location}
                                            </p>
                                            {ev.subLocation && (
                                                <span
                                                    className="text-[10px] font-semibold block leading-tight truncate"
                                                    style={{ color: config.subText }}
                                                >
                                                    {ev.subLocation}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
