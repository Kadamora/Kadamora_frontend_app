import { useMemo, useState } from 'react';
import { FiClock } from 'react-icons/fi';
import Input from '@shared/components/Forms/Input';
import RichTextEditor from '@shared/components/Forms/RichTextEditor';
import RepeatableSection, {
    type RepeatableSectionItem,
} from '@shared/components/Forms/RepeatableSection';
import { useHTListingForm } from '../useHTListingForm';

interface TicketDraft {
    name: string;
    price: string;
    availableQuantity: string;
    description: string;
}

const EMPTY_TICKET_DRAFT: TicketDraft = {
    name: '',
    price: '',
    availableQuantity: '',
    description: '',
};

function stripHtmlTags(html?: string): string {
    if (!html) return '';
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function getNextTierLabel(existingCount: number): string {
    if (existingCount === 1) return 'Add Second Ticket Tier';
    if (existingCount === 2) return 'Add Third Ticket Tier';
    return 'Add Another Ticket Tier';
}

/**
 * Reusable Ticketing step — shared across Events & Festivals, Parks & Nature, and Arts & Culture.
 * Built on RepeatableSection: empty state -> inline form with RichTextEditor -> saved tier cards + add more.
 */
export default function TicketingStep() {
    const { categoryId, state, addTicketType, updateTicketType, removeTicketType } =
        useHTListingForm();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [draft, setDraft] = useState<TicketDraft>(EMPTY_TICKET_DRAFT);
    const [error, setError] = useState<string | null>(null);

    const openAddForm = () => {
        setEditingId(null);
        setDraft(EMPTY_TICKET_DRAFT);
        setError(null);
        setIsFormOpen(true);
    };

    const handleEditTier = (id: string) => {
        const target = state.ticketTypes.find((t) => t.id === id);
        if (!target) return;
        setEditingId(id);
        setDraft({
            name: target.name,
            price: String(target.price ?? ''),
            availableQuantity:
                target.availableQuantity !== undefined ? String(target.availableQuantity) : '',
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

    const handleSaveTier = () => {
        if (!draft.name.trim()) {
            setError('Please enter a ticket tier name.');
            return;
        }
        const numericPrice = Number(draft.price);
        if (!draft.price.trim() || Number.isNaN(numericPrice) || numericPrice < 0) {
            setError('Please enter a valid price.');
            return;
        }
        const numericQty = Number(draft.availableQuantity);
        if (!draft.availableQuantity.trim() || Number.isNaN(numericQty) || numericQty < 1) {
            setError('Please enter an available quantity of at least 1.');
            return;
        }

        const plainDescription = stripHtmlTags(draft.description);
        const payload = {
            name: draft.name.trim(),
            price: numericPrice,
            availableQuantity: Math.floor(numericQty),
            description: plainDescription || undefined,
        };

        if (editingId) {
            updateTicketType(editingId, payload);
        } else {
            addTicketType(payload);
        }

        setIsFormOpen(false);
        setEditingId(null);
        setError(null);
    };

    const sectionItems = useMemo<RepeatableSectionItem[]>(
        () =>
            state.ticketTypes.map((ticket) => {
                const qty = ticket.availableQuantity ? Number(ticket.availableQuantity) : 0;
                const priceNum = Number(ticket.price);
                const formattedPrice = Number.isFinite(priceNum)
                    ? `₦ ${priceNum.toLocaleString('en-NG')}`
                    : String(ticket.price);
                const meta =
                    qty > 0 ? `${qty.toLocaleString('en-NG')} Pieces - ${formattedPrice}` : formattedPrice;

                return {
                    id: ticket.id,
                    title: ticket.name,
                    subtitle: stripHtmlTags(ticket.description) || undefined,
                    meta,
                };
            }),
        [state.ticketTypes],
    );

    const formContent = (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                    id="ticket-name"
                    title="Ticket Name"
                    placeholder="Enter Ticket Name"
                    value={draft.name}
                    onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                />
                <Input
                    id="ticket-price"
                    title="Price"
                    placeholder="Enter Price"
                    type="number"
                    min={0}
                    value={draft.price}
                    onChange={(e) => setDraft((prev) => ({ ...prev, price: e.target.value }))}
                />
            </div>

            <Input
                id="ticket-quantity"
                title="Available Quantity"
                placeholder="Enter Available Quantity"
                type="number"
                min={1}
                value={draft.availableQuantity}
                onChange={(e) =>
                    setDraft((prev) => ({ ...prev, availableQuantity: e.target.value }))
                }
            />

            <div>
                <label className="block mb-1.5 text-[#002E62] font-semibold text-[15px]">
                    Description
                </label>
                <RichTextEditor
                    value={draft.description}
                    onChange={(val) => setDraft((prev) => ({ ...prev, description: val }))}
                    placeholder="Describe what this ticket includes, e.g. entry, seating, refreshments"
                    rows={5}
                />
            </div>

            {error && (
                <p role="alert" className="text-xs text-red-600 font-medium">
                    {error}
                </p>
            )}

            <div className="flex items-center gap-3 pt-1">
                <button
                    type="button"
                    onClick={handleSaveTier}
                    className="px-5 py-2.5 rounded-lg bg-white border border-[#002E62]/70 text-[#002E62] hover:bg-[#F0F5FF] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                    {editingId ? 'Update Tier' : 'Save Tier'}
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

    const heading =
        categoryId === 'events-festivals' ? 'Events Ticketing' : 'Ticketing';

    return (
        <RepeatableSection
            heading={heading}
            emptyIcon={<FiClock className="h-5 w-5" />}
            emptyTitle="No ticket tiers yet"
            emptySubtitle="Create ticket tiers with different pricing and benefits"
            emptyActionLabel="Add First Ticket Tier"
            addMoreSubtitle="Create ticket tiers with different pricing and benefits"
            addMoreActionLabel={getNextTierLabel(state.ticketTypes.length)}
            items={sectionItems}
            isFormOpen={isFormOpen}
            onOpenAddForm={openAddForm}
            onEditItem={handleEditTier}
            onDeleteItem={removeTicketType}
            formContent={formContent}
        />
    );
}
