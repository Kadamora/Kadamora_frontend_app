import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export interface PaginationProps {
    page: number;
    totalPages: number;
    total?: number;
    onPageChange: (nextPage: number) => void;
    isLoading?: boolean;
    className?: string;
}

export default function Pagination({
    page,
    totalPages,
    total,
    onPageChange,
    isLoading = false,
    className = '',
}: PaginationProps) {
    if (totalPages <= 1) return null;

    const getVisiblePages = (): (number | 'ellipsis')[] => {
        if (totalPages <= 5) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        const pages: (number | 'ellipsis')[] = [1];
        const start = Math.max(2, page - 1);
        const end = Math.min(totalPages - 1, page + 1);

        if (start > 2) pages.push('ellipsis');
        for (let p = start; p <= end; p += 1) pages.push(p);
        if (end < totalPages - 1) pages.push('ellipsis');

        pages.push(totalPages);
        return pages;
    };

    const visiblePages = getVisiblePages();

    return (
        <nav
            aria-label="Pagination"
            className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100 ${className}`}
        >
            <p className="text-xs text-slate-500">
                Page <span className="font-semibold text-[#002E62]">{page}</span> of{' '}
                <span className="font-semibold text-[#002E62]">{totalPages}</span>
                {typeof total === 'number' && (
                    <span> ({total.toLocaleString()} total)</span>
                )}
            </p>

            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    disabled={page <= 1 || isLoading}
                    onClick={() => onPageChange(page - 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                    <FiChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                </button>

                {visiblePages.map((entry, idx) =>
                    entry === 'ellipsis' ? (
                        <span key={`ellipsis-${idx}`} className="px-1.5 text-xs text-slate-400">
                            ...
                        </span>
                    ) : (
                        <button
                            key={entry}
                            type="button"
                            disabled={isLoading}
                            onClick={() => onPageChange(entry)}
                            aria-current={entry === page ? 'page' : undefined}
                            className={`h-8 min-w-8 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                entry === page
                                    ? 'bg-[#002E62] text-white'
                                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                        >
                            {entry}
                        </button>
                    ),
                )}

                <button
                    type="button"
                    disabled={page >= totalPages || isLoading}
                    onClick={() => onPageChange(page + 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                    <span>Next</span>
                    <FiChevronRight className="h-3.5 w-3.5" />
                </button>
            </div>
        </nav>
    );
}
