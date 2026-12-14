import { useMemo, useState } from 'react';
import { FiTag } from 'react-icons/fi';
import Input from '@shared/components/Forms/Input';
import RichTextEditor from '@shared/components/Forms/RichTextEditor';
import RepeatableSection, {
    type RepeatableSectionItem,
} from '@shared/components/Forms/RepeatableSection';
import { useHTListingForm } from '../useHTListingForm';

interface PricingDraft {
    name: string;
    price: string;
    description: string;
}

const EMPTY_PRICING_DRAFT: PricingDraft = {
    name: '',
    price: '',
    description: '',
};

function stripHtmlTags(html?: string): string {
    if (!html) return '';
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Reusable Pricing step — shared across Cities & Destinations AND Hotel & Resorts.
 * Built on RepeatableSection + RichTextEditor matching the Figma pricing option flow.
 */
export default function PricingStep() {
    const { categoryId, state, addPricingOption, updatePricingOption, removePricingOption } =
        useHTListingForm();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [draft, setDraft] = useState<PricingDraft>(EMPTY_PRICING_DRAFT);
    const [error, setError] = useState<string | null>(null);

    const openAddForm = () => {
        setEditingId(null);
        setDraft(EMPTY_PRICING_DRAFT);
        setError(null);
        setIsFormOpen(true);
    };

    const handleEditOption = (id: string) => {
        const target = state.pricingOptions.find((p) => p.id === id);
        if (!target) return;
        setEditingId(id);
        setDraft({
            name: target.name,
            price: String(target.price ?? ''),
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

    const handleSavePricing = () => {
        if (!draft.name.trim()) {
            setError('Please enter a pricing option name.');
            return;
        }
        const cleanedPrice = draft.price.replace(/,/g, '').trim();
        const numericPrice = Number(cleanedPrice);
        if (!cleanedPrice || Number.isNaN(numericPrice) || numericPrice < 0) {
            setError('Please enter a valid price.');
            return;
        }

        const plainDescription = stripHtmlTags(draft.description);
        const payload = {
            name: draft.name.trim(),
            price: numericPrice,
            description: plainDescription || undefined,
        };

        if (editingId) {
            updatePricingOption(editingId, payload);
        } else {
            addPricingOption(payload);
        }

        setIsFormOpen(false);
        setEditingId(null);
        setError(null);
    };

    const isHotel = categoryId === 'hotel-resorts';

    const sectionItems = useMemo<RepeatableSectionItem[]>(
        () =>
            state.pricingOptions.map((option) => {
                const numericPrice = Number(option.price);
                const formattedPrice = Number.isFinite(numericPrice)
                    ? `₦ ${numericPrice.toLocaleString('en-NG')}`
                    : String(option.price);

                return {
                    id: option.id,
                    title: option.name,
                    subtitle: stripHtmlTags(option.description) || undefined,
                    meta: isHotel ? `Per night - ${formattedPrice}` : formattedPrice,
                };
            }),
        [state.pricingOptions, isHotel],
    );

    const formContent = (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                    id="pricing-name"
                    title="Pricing Name"
                    placeholder="e.g. Standard Room, Guided Tour"
                    value={draft.name}
                    onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                />
                <Input
                    id="pricing-amount"
                    title="Price"
                    placeholder="e.g. 25,000"
                    type="number"
                    min={0}
                    value={draft.price}
                    onChange={(e) => setDraft((prev) => ({ ...prev, price: e.target.value }))}
                />
            </div>

            <div>
                <label className="block mb-1.5 text-[#002E62] font-semibold text-[15px]">
                    Description
                </label>
                <RichTextEditor
                    value={draft.description}
                    onChange={(val) => setDraft((prev) => ({ ...prev, description: val }))}
                    placeholder="Describe what this option includes, e.g. breakfast, guided tour, access"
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
                    onClick={handleSavePricing}
                    className="px-5 py-2.5 rounded-lg bg-white border border-[#002E62]/70 text-[#002E62] hover:bg-[#F0F5FF] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                    {editingId ? 'Update Pricing' : 'Save Pricing'}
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
            heading="Pricing"
            emptyIcon={<FiTag className="h-5 w-5" />}
            emptyTitle="No pricing options yet"
            emptySubtitle="Add pricing options with a name, price and description so guests know what each option includes."
            emptyActionLabel="Pricing Options"
            addMoreSubtitle="Add pricing options with a name, price and description so guests know what each option includes."
            addMoreActionLabel="Pricing Options"
            items={sectionItems}
            isFormOpen={isFormOpen}
            onOpenAddForm={openAddForm}
            onEditItem={handleEditOption}
            onDeleteItem={removePricingOption}
            formContent={formContent}
        />
    );
}
