import { FiTrash2 } from 'react-icons/fi';

interface BlogDeleteModalProps {
    isOpen: boolean;
    storyTitle: string;
    onClose: () => void;
    onConfirm: () => void;
}

export default function BlogDeleteModal({
    isOpen,
    storyTitle,
    onClose,
    onConfirm,
}: BlogDeleteModalProps) {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-fade-in"
            onClick={onClose}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 sm:p-7 space-y-5"
            >
                <div className="h-11 w-11 rounded-full bg-[#FFE4E6] text-[#E11D48] flex items-center justify-center">
                    <FiTrash2 className="h-5 w-5" />
                </div>

                <div className="space-y-2">
                    <h2 className="text-lg sm:text-xl font-bold text-[#002E62]">
                        Delete this story?
                    </h2>
                    <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                        &ldquo;{storyTitle}&rdquo; will be removed from your business profile, your
                        listing pages and the Kadamora Blog. Likes and comments will be deleted too.
                        This can&apos;t be undone.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        className="py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#002E62] transition-colors cursor-pointer"
                    >
                        Keep story
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                        <FiTrash2 className="h-4 w-4" />
                        <span>Delete story</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
