import { useMemo } from 'react';
import { expandDateSpan, toIsoDateString } from '../../utils/calendarMappers';
import { CALENDAR_CATEGORY_CONFIG, type CalendarEventItem } from './calendarTypes';

export interface HTCalendarWeekViewProps {
    activeDate: Date;
    events: CalendarEventItem[];
    timeZoneLabel?: string;
    onSelectEvent: (event: CalendarEventItem) => void;
}

const WEEK_START_HOUR = 8;
const WEEK_HOURS = [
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

const SHORT_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function HTCalendarWeekView({
    activeDate,
    events,
    timeZoneLabel = 'WAT',
    onSelectEvent,
}: HTCalendarWeekViewProps) {
    // Compute Monday..Sunday around activeDate
    const weekDays = useMemo(() => {
        const day = activeDate.getDay(); // 0=Sun..6=Sat
        const diffToMonday = day === 0 ? -6 : 1 - day;
        const monday = new Date(
            activeDate.getFullYear(),
            activeDate.getMonth(),
            activeDate.getDate() + diffToMonday,
        );
        const todayIso = toIsoDateString(new Date());

        return SHORT_WEEKDAYS.map((name, idx) => {
            const d = new Date(
                monday.getFullYear(),
                monday.getMonth(),
                monday.getDate() + idx,
            );
            const isoDate = toIsoDateString(d);
            return {
                label: `${name} ${d.getDate()}`,
                isoDate,
                isToday: isoDate === todayIso,
                index: idx,
            };
        });
    }, [activeDate]);

    const dayIndexByIso = useMemo(() => {
        const map = new Map<string, number>();
        for (const d of weekDays) {
            map.set(d.isoDate, d.index);
        }
        return map;
    }, [weekDays]);

    const { allDayByCol, timedEvents } = useMemo(() => {
        const allDayCols: CalendarEventItem[][] = Array.from({ length: 7 }, () => []);
        const timed: Array<{
            event: CalendarEventItem;
            colIndex: number;
            spanCols: number;
        }> = [];

        for (const ev of events) {
            const covered = expandDateSpan(ev.date, ev.endDate).filter((d) =>
                dayIndexByIso.has(d),
            );
            if (covered.length === 0) continue;

            if (ev.allDay) {
                for (const d of covered) {
                    const colIdx = dayIndexByIso.get(d)!;
                    allDayCols[colIdx].push(ev);
                }
            } else {
                const startCol = dayIndexByIso.get(covered[0])!;
                const spanCols = Math.min(covered.length, 7 - startCol);
                timed.push({ event: ev, colIndex: startCol, spanCols });
            }
        }

        return { allDayByCol: allDayCols, timedEvents: timed };
    }, [events, dayIndexByIso]);

    const hasAnyAllDay = allDayByCol.some((col) => col.length > 0);
    const colWidthPercent = 100 / 7;

    return (
        <div className="overflow-x-auto animate-fade-in">
            <div className="min-w-[880px]">
                {/* Days Header Row */}
                <div className="grid grid-cols-[72px_repeat(7,1fr)] border-b border-[#E2E8F0] bg-[#FAFAFA]">
                    <div className="p-3 text-xs font-semibold text-[#64748B] flex items-center justify-center border-r border-[#E2E8F0]">
                        {timeZoneLabel}
                    </div>
                    {weekDays.map((d) => (
                        <div
                            key={d.isoDate}
                            className={`p-3 text-center text-xs font-bold border-r last:border-r-0 border-[#E2E8F0] ${
                                d.isToday ? 'text-[#00A63E] bg-[#F2FBF6]' : 'text-[#1E293B]'
                            }`}
                        >
                            {d.label}
                        </div>
                    ))}
                </div>

                {/* All-Day Bookings Strip */}
                {hasAnyAllDay && (
                    <div className="grid grid-cols-[72px_repeat(7,1fr)] border-b border-[#E2E8F0] bg-[#F8FAFC]/60">
                        <div className="px-2 py-2.5 text-[10px] font-semibold text-[#64748B] flex items-center justify-center border-r border-[#E2E8F0] uppercase tracking-wider">
                            All day
                        </div>
                        {allDayByCol.map((colEvents, colIdx) => (
                            <div
                                key={weekDays[colIdx].isoDate}
                                className="p-1.5 space-y-1 border-r last:border-r-0 border-[#E2E8F0]/70 min-h-[42px]"
                            >
                                {colEvents.slice(0, 3).map((ev) => {
                                    const style = CALENDAR_CATEGORY_CONFIG[ev.category];
                                    return (
                                        <button
                                            key={`allday-${colIdx}-${ev.id}`}
                                            type="button"
                                            onClick={() => onSelectEvent(ev)}
                                            className={`w-full text-left px-2 py-1 rounded text-[11px] font-semibold truncate hover:opacity-85 cursor-pointer ${style.pillBg} ${style.pillText}`}
                                        >
                                            {ev.guest} · {ev.title}
                                        </button>
                                    );
                                })}
                                {colEvents.length > 3 && (
                                    <span className="block text-[10px] text-slate-400 px-1">
                                        +{colEvents.length - 3} more
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Grid Content Area with Time Slots */}
                <div className="relative">
                    <div className="divide-y divide-[#E2E8F0]/70">
                        {WEEK_HOURS.map((h) => (
                            <div
                                key={h.hour}
                                className="grid grid-cols-[72px_repeat(7,1fr)] h-14"
                            >
                                <div className="px-2 text-xs font-medium text-[#64748B] flex items-center justify-center border-r border-[#E2E8F0] bg-[#FAFAFA]/50">
                                    {h.label}
                                </div>
                                {weekDays.map((d) => (
                                    <div
                                        key={`${h.hour}-${d.isoDate}`}
                                        className="border-r last:border-r-0 border-[#E2E8F0]/60"
                                    />
                                ))}
                            </div>
                        ))}
                    </div>

                    {/* Positioned Overlay Events */}
                    <div className="absolute inset-0 left-[72px] pointer-events-none">
                        <div className="h-full relative">
                            {timedEvents.map(({ event: ev, colIndex, spanCols }) => {
                                const config = CALENDAR_CATEGORY_CONFIG[ev.category];
                                const clampedStart = Math.max(
                                    WEEK_START_HOUR,
                                    Math.min(22, ev.startHour),
                                );
                                const startOffset = clampedStart - WEEK_START_HOUR;
                                const topPx = startOffset * 56;
                                const maxDuration = 23 - clampedStart;
                                const heightPx = Math.max(
                                    44,
                                    Math.min(maxDuration, ev.durationHours) * 56,
                                );
                                const leftPercent = colIndex * colWidthPercent;
                                const widthPercent = spanCols * colWidthPercent;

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
                                        className={`absolute z-10 rounded-lg p-2 border ${config.bg} ${config.border} transition-all duration-200 hover:shadow-md cursor-pointer pointer-events-auto overflow-hidden flex flex-col justify-start group`}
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
