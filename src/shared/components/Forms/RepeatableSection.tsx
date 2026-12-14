import type { ReactNode } from 'react';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

export interface RepeatableSectionItem {
    id: string;
    title: string;
    subtitle?: string;
    meta?: string;
}

export interface RepeatableSectionProps {
    heading: string;
    emptyIcon?: ReactNode;
    emptyTitle: string;
    emptySubtitle: string;
    emptyActionLabel: string;
    addMoreSubtitle?: string;
    addMoreActionLabel: string;
    items: RepeatableSectionItem[];
    isFormOpen: boolean;
    onOpenAddForm: () => void;
    onEditItem?: (id: string) => void;
    onDeleteItem?: (id: string) => void;
    formContent: ReactNode;
    className?: string;
}

/**
 * Reusable repeatable item builder used across Hospitality & Tours listing steps
 * (Schedule Events, Events/Parks/Arts Ticketing, Room Types, etc.).
 * Follows the empty state -> inline form -> saved cards + "Add New" box workflow.
 */
export default function RepeatableSection({
    heading,
    emptyIcon,
    emptyTitle,
    emptySubtitle,
    emptyActionLabel,
    addMoreSubtitle,
    addMoreActionLabel,
    items,
    isFormOpen,
    onOpenAddForm,
    onEditItem,
    onDeleteItem,
    formContent,
    className = '',
}: RepeatableSectionProps) {
    return (
        <div className={`space-y-5 ${className}`}>
            <div>
                <h2 className="text-[18px] font-semibold text-[#002E62]">{heading}</h2>
            </div>

            {/* Saved Items List (remains visible even when adding another item) */}
            {items.length > 0 && (
                <div className="space-y-3">
                    {items.map((item) => (
                        <div
                            key={item.id}
                            className="bg-white border border-[#E4E4E7] rounded-xl px-5 py-4 flex items-start justify-between gap-4 animate-fade-in"
                        >
                            <div className="min-w-0 flex-1 space-y-1">
                                <p className="text-sm font-bold text-[#002E62] truncate">
                                    {item.title}
                                </p>
                                {item.subtitle && (
                                    <p className="text-xs text-[#52525B] leading-relaxed line-clamp-2">
                                        {item.subtitle}
                                    </p>
                                )}
                                {item.meta && (
                                    <p className="text-xs font-medium text-[#71717A] pt-0.5">
                                        {item.meta}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                {onEditItem && (
                                    <button
                                        type="button"
                                        onClick={() => onEditItem(item.id)}
                                        aria-label={`Edit ${item.title}`}
                                        className="h-8 w-8 rounded-full bg-[#F3F0FF] text-[#6366F1] hover:bg-[#E9E3FF] flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        <FiEdit2 className="h-3.5 w-3.5" />
                                    </button>
                                )}
                                {onDeleteItem && (
                                    <button
                                        type="button"
                                        onClick={() => onDeleteItem(item.id)}
                                        aria-label={`Delete ${item.title}`}
                                        className="h-8 w-8 rounded-full bg-[#FFF1F2] text-[#E11D48] hover:bg-[#FFE4E6] flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        <FiTrash2 className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Inline Form OR Empty / Add-More Card */}
            {isFormOpen ? (
                <div className="bg-white border border-[#E4E4E7] rounded-xl p-5 sm:p-6 animate-fade-in">
                    {formContent}
                </div>
            ) : items.length === 0 ? (
                <div className="bg-[#F7F7FD] border border-[#E0DEF7] rounded-xl px-6 py-10 flex flex-col items-center justify-center text-center animate-fade-in">
                    {emptyIcon && <div className="mb-2.5 text-[#52525B]">{emptyIcon}</div>}
                    <p className="text-sm font-medium text-[#3F3F46]">{emptyTitle}</p>
                    <p className="text-xs text-[#71717A] mt-1">{emptySubtitle}</p>
                    <button
                        type="button"
                        onClick={onOpenAddForm}
                        className="mt-4 px-5 py-2 rounded-lg bg-white border border-[#002E62]/60 text-[#002E62] hover:bg-[#F0F5FF] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                        {emptyActionLabel}
                    </button>
                </div>
            ) : (
                <div className="bg-white border border-[#E4E4E7] rounded-xl px-5 py-5 space-y-3 animate-fade-in">
                    <p className="text-xs sm:text-sm text-[#52525B]">
                        {addMoreSubtitle || emptySubtitle}
                    </p>
                    <button
                        type="button"
                        onClick={onOpenAddForm}
                        className="px-5 py-2 rounded-lg bg-white border border-[#002E62]/60 text-[#002E62] hover:bg-[#F0F5FF] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                        {addMoreActionLabel}
                    </button>
                </div>
            )}
        </div>
    );
}
