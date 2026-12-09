import { useState } from 'react';
import { useHTListingForm } from '../useHTListingForm';
import { FiPlus, FiTrash2, FiClock } from 'react-icons/fi';

const DAYS_OF_WEEK = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];

/**
 * Schedule step — used exclusively by Events & Festivals
 * Lets user add timed activities per day of the event
 */
export default function ScheduleStep() {
    const { state, addScheduleItem, removeScheduleItem } = useHTListingForm();

    const [newItem, setNewItem] = useState({
        date: state.startDate || '',
        time: '10:00',
        title: '',
        description: '',
        day: 'Day 1',
    });
    const [error, setError] = useState('');

    const handleAdd = () => {
        if (!newItem.time.trim() || !newItem.title.trim()) {
            setError('Please fill in both time and activity title.');
            return;
        }
        setError('');
        addScheduleItem({
            date: newItem.date || state.startDate || new Date().toISOString().split('T')[0],
            time: newItem.time.trim(),
            title: newItem.title.trim(),
            activity: newItem.title.trim(),
            stateId: state.stateId || '3fa85f64-5717-4562-b3fc-2c963f66afa6',
            city: state.city || 'Abeokuta',
            description: newItem.description.trim() || undefined,
            day: newItem.day,
        });
        setNewItem({
            date: newItem.date || state.startDate || '',
            time: '10:00',
            title: '',
            description: '',
            day: newItem.day,
        });
    };

    // Group schedule items by day
    const groupedItems = DAYS_OF_WEEK.reduce<Record<string, typeof state.scheduleItems>>(
        (acc, day) => {
            acc[day] = state.scheduleItems.filter((s) => s.day === day);
            return acc;
        },
        {},
    );

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-[18px] font-semibold text-[#002E62]">Event Schedule</h2>
                <p className="text-sm text-[#71717A] mt-1">
                    Add activities and timings for each day of your event.
                </p>
            </div>

            {/* Add new schedule item */}
            <div className="bg-[#F7F7FD] border border-[#E0DEF7] rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-semibold text-[#002E62]">Add Activity</h3>

                {/* Day selector */}
                <div className="flex flex-wrap gap-2">
                    {DAYS_OF_WEEK.map((day) => (
                        <button
                            key={day}
                            type="button"
                            onClick={() => setNewItem((prev) => ({ ...prev, day }))}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                                newItem.day === day
                                    ? 'bg-[#002E62] text-white border-[#002E62]'
                                    : 'bg-white text-[#52525B] border-[#E0DEF7] hover:border-[#002E62]'
                            }`}
                        >
                            {day}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className="block text-xs font-semibold text-[#002E62] mb-1">Date</label>
                        <input
                            type="date"
                            value={newItem.date}
                            onChange={(e) => setNewItem((prev) => ({ ...prev, date: e.target.value }))}
                            className="w-full py-2.5 px-3 border border-[#E0DEF7] rounded-lg focus:ring-2 focus:ring-[#002E62]/70 focus:border-transparent outline-none transition-colors bg-white text-[14px] font-medium"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-[#002E62] mb-1">Time (24h)</label>
                        <input
                            type="time"
                            value={newItem.time}
                            onChange={(e) => setNewItem((prev) => ({ ...prev, time: e.target.value }))}
                            className="w-full py-2.5 px-3 border border-[#E0DEF7] rounded-lg focus:ring-2 focus:ring-[#002E62]/70 focus:border-transparent outline-none transition-colors bg-white text-[14px] font-medium"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-[#002E62] mb-1">Activity Title</label>
                        <input
                            type="text"
                            placeholder="e.g. Opening Ceremony"
                            value={newItem.title}
                            onChange={(e) => setNewItem((prev) => ({ ...prev, title: e.target.value }))}
                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
                            className="w-full py-2.5 px-3 border border-[#E0DEF7] rounded-lg focus:ring-2 focus:ring-[#002E62]/70 focus:border-transparent outline-none transition-colors bg-white placeholder-[#94A3B8] text-[14px] font-medium"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-[#002E62] mb-1">Description (optional)</label>
                    <input
                        type="text"
                        placeholder="e.g. Traditional prayers and welcome address"
                        value={newItem.description}
                        onChange={(e) => setNewItem((prev) => ({ ...prev, description: e.target.value }))}
                        className="w-full py-2.5 px-3 border border-[#E0DEF7] rounded-lg focus:ring-2 focus:ring-[#002E62]/70 focus:border-transparent outline-none transition-colors bg-white placeholder-[#94A3B8] text-[14px] font-medium"
                    />
                </div>

                {error && <p className="text-xs text-red-500">{error}</p>}

                <button
                    type="button"
                    onClick={handleAdd}
                    className="flex items-center gap-2 px-4 py-2 bg-[#002E62] hover:bg-[#072440] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                    <FiPlus className="h-4 w-4" />
                    Add to Schedule
                </button>
            </div>

            {/* Scheduled items grouped by day */}
            {DAYS_OF_WEEK.some((day) => groupedItems[day].length > 0) && (
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-[#002E62]">Schedule Overview</h3>
                    {DAYS_OF_WEEK.map((day) => {
                        const items = groupedItems[day];
                        if (items.length === 0) return null;
                        return (
                            <div key={day} className="border border-[#E2E8F0] rounded-xl overflow-hidden">
                                <div className="px-4 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0]">
                                    <span className="text-xs font-bold text-[#002E62] uppercase tracking-wide">
                                        {day}
                                    </span>
                                </div>
                                <div className="divide-y divide-[#F1F5F9]">
                                    {items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between px-4 py-3"
                                        >
                                            <div className="flex items-center gap-3">
                                                <FiClock className="h-4 w-4 text-[#359F6A] shrink-0" />
                                                <span className="text-sm font-semibold text-[#4A5565]">
                                                    {item.time}
                                                </span>
                                                <div>
                                                    <p className="text-sm font-medium text-[#101828]">{item.title || item.activity}</p>
                                                    {item.description && (
                                                        <p className="text-xs text-slate-500">{item.description}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeScheduleItem(item.id)}
                                                className="p-1.5 rounded-lg text-[#94A3B8] hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                                                aria-label="Remove schedule item"
                                            >
                                                <FiTrash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {state.scheduleItems.length === 0 && (
                <div className="text-center py-8 text-[#94A3B8] text-sm">
                    No activities added yet. Use the form above to build your event schedule.
                </div>
            )}
        </div>
    );
}
