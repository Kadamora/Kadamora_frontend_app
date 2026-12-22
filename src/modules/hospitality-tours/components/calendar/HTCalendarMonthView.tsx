import { useMemo } from 'react';
import { expandDateSpan, toIsoDateString } from '../../utils/calendarMappers';
import { CALENDAR_CATEGORY_CONFIG, type CalendarEventItem } from './calendarTypes';

export interface HTCalendarMonthViewProps {
    activeDate: Date;
    events: CalendarEventItem[];
    onSelectEvent: (event: CalendarEventItem) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface MonthCell {
    date: Date;
    isoDate: string;
    dayNumber: number;
    isCurrentMonth: boolean;
}

export default function HTCalendarMonthView({
    activeDate,
    events,
    onSelectEvent,
}: HTCalendarMonthViewProps) {
    const cells = useMemo<MonthCell[]>(() => {
        const year = activeDate.getFullYear();
        const month = activeDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1);
        const startWeekday = firstDayOfMonth.getDay(); // 0=Sun..6=Sat
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const totalCells = Math.min(42, Math.ceil((startWeekday + daysInMonth) / 7) * 7);

        const grid: MonthCell[] = [];
        for (let i = 0; i < totalCells; i += 1) {
            const cellDate = new Date(year, month, 1 - startWeekday + i);
            grid.push({
                date: cellDate,
                isoDate: toIsoDateString(cellDate),
                dayNumber: cellDate.getDate(),
                isCurrentMonth: cellDate.getMonth() === month,
            });
        }
        return grid;
    }, [activeDate]);

    const eventsByDate = useMemo(() => {
        const map = new Map<string, CalendarEventItem[]>();
        for (const ev of events) {
            const coveredDates = expandDateSpan(ev.date, ev.endDate);
            for (const d of coveredDates) {
                const list = map.get(d) ?? [];
                list.push(ev);
                map.set(d, list);
            }
        }
        return map;
    }, [events]);

    const todayIso = toIsoDateString(new Date());

    return (
        <div className="overflow-x-auto animate-fade-in">
            <div className="min-w-[760px]">
                {/* Weekday Header */}
                <div className="grid grid-cols-7 border-b border-[#E2E8F0] bg-[#FAFAFA]">
                    {WEEKDAYS.map((day) => (
                        <div
                            key={day}
                            className="px-3 py-2.5 text-left text-xs font-medium text-[#64748B] border-r last:border-r-0 border-[#E2E8F0]"
                        >
                            {day}
                        </div>
                    ))}
                </div>

                {/* Month Cells Grid */}
                <div className="grid grid-cols-7">
                    {cells.map((cell) => {
                        const dayEvents = eventsByDate.get(cell.isoDate) ?? [];
                        const isToday = cell.isoDate === todayIso;

                        return (
                            <div
                                key={cell.isoDate}
                                className="min-h-[112px] p-2.5 border-r border-b border-[#E2E8F0]/80 last:border-r-0 flex flex-col gap-1.5 bg-white"
                            >
                                <span
                                    className={`text-xs font-semibold inline-flex items-center justify-center w-6 h-6 rounded-full ${
                                        isToday
                                            ? 'bg-[#002E62] text-white'
                                            : cell.isCurrentMonth
                                              ? 'text-[#002E62]'
                                              : 'text-slate-300'
                                    }`}
                                >
                                    {cell.dayNumber}
                                </span>

                                <div className="space-y-1">
                                    {dayEvents.slice(0, 3).map((ev) => {
                                        const style = CALENDAR_CATEGORY_CONFIG[ev.category];
                                        return (
                                            <button
                                                key={`${cell.isoDate}-${ev.id}`}
                                                type="button"
                                                onClick={() => onSelectEvent(ev)}
                                                className={`w-full text-left px-2 py-1 rounded-md text-[11px] font-semibold truncate transition-opacity hover:opacity-85 cursor-pointer ${style.pillBg} ${style.pillText}`}
                                            >
                                                {ev.monthBadgeLabel ||
                                                    `${ev.title} · ${ev.tickets}`}
                                            </button>
                                        );
                                    })}
                                    {dayEvents.length > 3 && (
                                        <span className="text-[10px] font-medium text-slate-400 px-1">
                                            +{dayEvents.length - 3} more
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
