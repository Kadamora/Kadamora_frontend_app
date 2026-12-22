import { useMemo, useState } from 'react';
import { FiCalendar, FiChevronLeft, FiChevronRight, FiClock, FiX } from 'react-icons/fi';
import { showErrorToast } from '@shared/components/Toast/Toast';
import type { HTBlogPost } from '../../types/blogs.types';
import { countStoryWords } from '../../data/htBlogsData';
import { buildWatIsoDateTime, parseIsoToWatParts } from '../../utils/blogMappers';

interface BlogScheduleModalProps {
    isOpen: boolean;
    story: HTBlogPost | null;
    isSubmitting?: boolean;
    onClose: () => void;
    onConfirm: (scheduledAtWatIso: string, emailWhenLive: boolean) => void;
}

const TIME_PRESETS = [
    { label: '7:30 AM', value: '07:30' },
    { label: '9:00 AM', value: '09:00' },
    { label: '12:00 PM', value: '12:00' },
    { label: '6:00 PM', value: '18:00' },
];

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function toTimeLabel(hhmm: string): string {
    const [hRaw, mRaw] = hhmm.split(':');
    const h = Number(hRaw) || 9;
    const m = (mRaw || '00').padStart(2, '0');
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${m} ${suffix}`;
}

function buildCalendarDays(year: number, month: number): Array<{ date: Date; inMonth: boolean }> {
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    const cells: Array<{ date: Date; inMonth: boolean }> = [];
    for (let i = startOffset - 1; i >= 0; i -= 1) {
        cells.push({ date: new Date(year, month - 1, prevMonthLastDay - i), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
        cells.push({ date: new Date(year, month, d), inMonth: true });
    }
    return cells;
}

export default function BlogScheduleModal({
    isOpen,
    story,
    isSubmitting = false,
    onClose,
    onConfirm,
}: BlogScheduleModalProps) {
    const initialWat = useMemo(() => parseIsoToWatParts(story?.scheduledAt), [story]);

    const initialDate = useMemo(() => {
        if (initialWat) {
            const [y, m, d] = initialWat.date.split('-').map(Number);
            return new Date(y, (m || 1) - 1, d || 1);
        }
        const d = new Date();
        d.setDate(d.getDate() + 3);
        return d;
    }, [initialWat]);

    const [viewYear, setViewYear] = useState(initialDate.getFullYear());
    const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
    const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
    const [selectedTime, setSelectedTime] = useState<string>(initialWat?.time || '09:00');
    const [isCustomTime, setIsCustomTime] = useState<boolean>(
        Boolean(initialWat?.time && !TIME_PRESETS.some((p) => p.value === initialWat.time)),
    );
    const [emailWhenLive, setEmailWhenLive] = useState<boolean>(story?.emailWhenLive ?? true);

    if (!isOpen || !story) return null;

    const today = new Date();
    const cells = buildCalendarDays(viewYear, viewMonth);
    const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
    });

    const isSameDay = (a: Date, b: Date) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();

    const handlePrevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear((y) => y - 1);
        } else {
            setViewMonth((m) => m - 1);
        }
    };

    const handleNextMonth = () => {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear((y) => y + 1);
        } else {
            setViewMonth((m) => m + 1);
        }
    };

    const formattedPreviewDate = selectedDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });

    const handleSubmit = () => {
        const y = selectedDate.getFullYear();
        const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const d = String(selectedDate.getDate()).padStart(2, '0');
        const watIso = buildWatIsoDateTime(`${y}-${m}-${d}`, selectedTime);
        const scheduledMs = new Date(watIso).getTime();

        if (Number.isNaN(scheduledMs) || scheduledMs <= Date.now() + 60_000) {
            showErrorToast(
                'Invalid schedule time',
                'Please choose a date and time at least 1 minute in the future (WAT).',
            );
            return;
        }
        onConfirm(watIso, emailWhenLive);
    };

    const wordCount = story.wordCount ?? countStoryWords(story.body);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-fade-in"
            onClick={isSubmitting ? undefined : onClose}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-5 max-h-[92vh] overflow-y-auto"
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-[#002E62]">Schedule story</h2>
                        <p className="text-xs text-[#64748B] mt-0.5">
                            Pick when this story should go live on the Kadamora Blog.
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={onClose}
                        aria-label="Close modal"
                        className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                    >
                        <FiX className="h-4 w-4" />
                    </button>
                </div>

                {/* Story Preview Strip */}
                <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC]">
                    <img
                        src={story.coverImage}
                        alt={story.title}
                        className="h-11 w-14 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#002E62] truncate">
                            {story.title}
                        </p>
                        <p className="text-[11px] text-[#64748B] mt-0.5 capitalize">
                            {story.status} · {wordCount.toLocaleString('en-US')} words
                        </p>
                    </div>
                </div>

                {/* Calendar */}
                <div className="border border-slate-200/80 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-[#002E62]">{monthLabel}</span>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={handlePrevMonth}
                                aria-label="Previous month"
                                className="h-7 w-7 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 inline-flex items-center justify-center cursor-pointer"
                            >
                                <FiChevronLeft className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={handleNextMonth}
                                aria-label="Next month"
                                className="h-7 w-7 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 inline-flex items-center justify-center cursor-pointer"
                            >
                                <FiChevronRight className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center">
                        {WEEKDAYS.map((day) => (
                            <span
                                key={day}
                                className="text-[11px] font-semibold text-[#64748B] py-1"
                            >
                                {day}
                            </span>
                        ))}

                        {cells.map(({ date, inMonth }, idx) => {
                            const selected = isSameDay(date, selectedDate);
                            const isToday = isSameDay(date, today);
                            return (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={!inMonth}
                                    onClick={() => setSelectedDate(date)}
                                    className={`h-8 w-8 mx-auto rounded-full text-xs font-semibold transition-colors ${
                                        !inMonth
                                            ? 'text-slate-300 cursor-default'
                                            : selected
                                              ? 'bg-[#002E62] text-white cursor-pointer'
                                              : isToday
                                                ? 'bg-[#DCFCE7] text-[#15803D] cursor-pointer'
                                                : 'text-[#091E42] hover:bg-slate-100 cursor-pointer'
                                    }`}
                                >
                                    {date.getDate()}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Time Presets */}
                <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#002E62]">Time (WAT)</p>
                    <div className="flex flex-wrap gap-2">
                        {TIME_PRESETS.map((preset) => {
                            const active = !isCustomTime && selectedTime === preset.value;
                            return (
                                <button
                                    key={preset.value}
                                    type="button"
                                    onClick={() => {
                                        setIsCustomTime(false);
                                        setSelectedTime(preset.value);
                                    }}
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                                        active
                                            ? 'bg-[#002E62] text-white border-[#002E62]'
                                            : 'bg-white text-[#475569] border-slate-200 hover:border-slate-300'
                                    }`}
                                >
                                    {preset.label}
                                </button>
                            );
                        })}
                        <button
                            type="button"
                            onClick={() => setIsCustomTime(true)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                                isCustomTime
                                    ? 'bg-[#002E62] text-white border-[#002E62]'
                                    : 'bg-white text-[#475569] border-slate-200 hover:border-slate-300'
                            }`}
                        >
                            Custom
                        </button>
                    </div>

                    {isCustomTime && (
                        <input
                            type="time"
                            value={selectedTime}
                            onChange={(e) => setSelectedTime(e.target.value)}
                            className="mt-2 w-full h-10 rounded-lg border border-slate-200 px-3 text-xs sm:text-sm text-[#091E42] outline-none focus:border-[#002E62]"
                        />
                    )}
                </div>

                {/* Goes Live Banner */}
                <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-[#1D4ED8]">
                    <FiClock className="h-4 w-4 shrink-0" />
                    <span>
                        Goes live {formattedPreviewDate} at {toTimeLabel(selectedTime)} · West
                        Africa Time (WAT)
                    </span>
                </div>

                {/* Email Notification Toggle */}
                <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-medium text-[#091E42]">
                        Email me when it goes live
                    </span>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={emailWhenLive}
                        onClick={() => setEmailWhenLive((v) => !v)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                            emailWhenLive ? 'bg-[#00D26A]' : 'bg-slate-300'
                        }`}
                    >
                        <span
                            className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                                emailWhenLive ? 'translate-x-5' : '-translate-x-2'
                            }`}
                        />
                    </button>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={onClose}
                        className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#475569] transition-colors cursor-pointer disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleSubmit}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                        <FiCalendar className="h-4 w-4" />
                        <span>{isSubmitting ? 'Scheduling...' : 'Schedule story'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
