import { useMemo, useState } from 'react';
import { FiClock } from 'react-icons/fi';
import Input from '@shared/components/Forms/Input';
import Select from '@shared/components/Forms/Select';
import Textarea from '@shared/components/Forms/Textarea';
import RepeatableSection, {
    type RepeatableSectionItem,
} from '@shared/components/Forms/RepeatableSection';
import { useNigeriaStates } from '../../../hooks/useNigeriaStates';
import { useHTListingForm } from '../useHTListingForm';

interface ScheduleDraft {
    date: string;
    time: string;
    title: string;
    stateId: string;
    stateName: string;
    city: string;
    description: string;
}

const createEmptyDraft = (defaultDate = '', defaultStateId = '', defaultStateName = '', defaultCity = ''): ScheduleDraft => ({
    date: defaultDate,
    time: '',
    title: '',
    stateId: defaultStateId,
    stateName: defaultStateName,
    city: defaultCity,
    description: '',
});

/**
 * Schedule Events step — built on the reusable RepeatableSection component.
 * Flow: Empty state ("Add Item") -> Inline form ("Save Item") -> Saved cards + "Add New Item" / Edit / Delete.
 */
export default function ScheduleStep() {
    const { state, addScheduleItem, updateScheduleItem, removeScheduleItem } = useHTListingForm();
    const { stateOptions, isLoading: isLoadingStates } = useNigeriaStates();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [draft, setDraft] = useState<ScheduleDraft>(() =>
        createEmptyDraft(state.startDate || '', state.stateId || '', state.state || '', state.city || ''),
    );
    const [error, setError] = useState<string | null>(null);

    const openAddForm = () => {
        setEditingId(null);
        setDraft(
            createEmptyDraft(
                state.startDate || '',
                state.stateId || '',
                state.state || '',
                state.city || '',
            ),
        );
        setError(null);
        setIsFormOpen(true);
    };

    const handleEditItem = (id: string) => {
        const target = state.scheduleItems.find((item) => item.id === id);
        if (!target) return;
        const matchedState = stateOptions.find((opt) => opt.value === target.stateId);
        setEditingId(id);
        setDraft({
            date: target.date || '',
            time: target.time || '',
            title: target.title || target.activity || '',
            stateId: target.stateId || '',
            stateName: target.stateName || matchedState?.label || '',
            city: target.city || '',
            description: target.description || '',
        });
        setError(null);
        setIsFormOpen(true);
    };

    const handleCancelForm = () => {
        setIsFormOpen(false);
        setEditingId(null);
        setError(null);
    };

    const handleSaveItem = () => {
        if (!draft.date.trim()) {
            setError('Please select a date for this activity.');
            return;
        }
        if (!draft.time.trim()) {
            setError('Please select a time for this activity.');
            return;
        }
        if (!draft.title.trim()) {
            setError('Please enter an activity title.');
            return;
        }
        if (!draft.stateId.trim()) {
            setError('Please select a state.');
            return;
        }
        if (!draft.city.trim()) {
            setError('Please enter a city.');
            return;
        }

        const matchedState = stateOptions.find((opt) => opt.value === draft.stateId);
        const payload = {
            date: draft.date.trim(),
            time: draft.time.trim(),
            title: draft.title.trim(),
            activity: draft.title.trim(),
            stateId: draft.stateId.trim(),
            stateName: matchedState?.label || draft.stateName,
            city: draft.city.trim(),
            description: draft.description.trim() || undefined,
        };

        if (editingId) {
            updateScheduleItem(editingId, payload);
        } else {
            addScheduleItem(payload);
        }

        setIsFormOpen(false);
        setEditingId(null);
        setError(null);
    };

    const sectionItems = useMemo<RepeatableSectionItem[]>(
        () =>
            state.scheduleItems.map((item) => {
                const stateLabel =
                    item.stateName ||
                    stateOptions.find((opt) => opt.value === item.stateId)?.label ||
                    '';
                const locationText = [item.city, stateLabel].filter(Boolean).join(', ');
                const meta = [item.date, item.time, locationText].filter(Boolean).join(' • ');

                return {
                    id: item.id,
                    title: item.title || item.activity,
                    subtitle: item.description,
                    meta: meta || undefined,
                };
            }),
        [state.scheduleItems, stateOptions],
    );

    const formContent = (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                    id="schedule-date"
                    title="Date"
                    type="date"
                    placeholder="Select Date"
                    value={draft.date}
                    onChange={(e) => setDraft((prev) => ({ ...prev, date: e.target.value }))}
                />
                <Input
                    id="schedule-time"
                    title="Time"
                    type="time"
                    placeholder="Select Time"
                    value={draft.time}
                    onChange={(e) => setDraft((prev) => ({ ...prev, time: e.target.value }))}
                />
            </div>

            <Input
                id="schedule-title"
                title="Activity Title"
                placeholder="Enter Activity Title"
                value={draft.title}
                onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                    id="schedule-state"
                    title="State"
                    placeholder={isLoadingStates ? 'Loading states...' : 'Select State'}
                    options={stateOptions}
                    value={draft.stateId}
                    onChange={(val) => {
                        const selected = stateOptions.find((opt) => opt.value === val);
                        setDraft((prev) => ({
                            ...prev,
                            stateId: val,
                            stateName: selected?.label || '',
                        }));
                    }}
                />
                <Input
                    id="schedule-city"
                    title="City"
                    placeholder="Enter City"
                    value={draft.city}
                    onChange={(e) => setDraft((prev) => ({ ...prev, city: e.target.value }))}
                />
            </div>

            <Textarea
                id="schedule-description"
                title="Description"
                placeholder="Enter Description"
                rows={4}
                value={draft.description}
                onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
            />

            {error && (
                <p role="alert" className="text-xs text-red-600 font-medium">
                    {error}
                </p>
            )}

            <div className="flex items-center gap-3 pt-1">
                <button
                    type="button"
                    onClick={handleSaveItem}
                    className="px-5 py-2.5 rounded-lg bg-white border border-[#002E62]/70 text-[#002E62] hover:bg-[#F0F5FF] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                    {editingId ? 'Update Item' : 'Save Item'}
                </button>
                <button
                    type="button"
                    onClick={handleCancelForm}
                    className="px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-[#71717A] hover:text-[#002E62] transition-colors cursor-pointer"
                >
                    Cancel
                </button>
            </div>
        </div>
    );

    return (
        <RepeatableSection
            heading="Schedule Events"
            emptyIcon={<FiClock className="h-5 w-5" />}
            emptyTitle="No schedule items yet"
            emptySubtitle="Add schedule items to help attendees plan their day"
            emptyActionLabel="Add Item"
            addMoreSubtitle="Add schedule items to help attendees plan their day"
            addMoreActionLabel="Add New Item"
            items={sectionItems}
            isFormOpen={isFormOpen}
            onOpenAddForm={openAddForm}
            onEditItem={handleEditItem}
            onDeleteItem={removeScheduleItem}
            formContent={formContent}
        />
    );
}
