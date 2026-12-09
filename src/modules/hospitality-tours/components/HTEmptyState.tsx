import type { ReactNode } from 'react';

export interface HTEmptyStateProps {
    title: string;
    description?: string;
    illustrationSrc?: string;
    illustrationAlt?: string;
    action?: ReactNode;
    /** Adds generous vertical centering for standalone full-page empty views (e.g. Booking Mgt). */
    fullHeight?: boolean;
    className?: string;
}

/**
 * Reusable illustrated empty state for Hospitality & Tours sections
 * (Dashboard, Reviews, Booking Management, Timeline, Listings).
 */
export default function HTEmptyState({
    title,
    description,
    illustrationSrc = '/assets/icons/bookMgt-empty.svg',
    illustrationAlt,
    action,
    fullHeight = false,
    className = '',
}: HTEmptyStateProps) {
    return (
        <div
            className={`flex flex-col items-center justify-center text-center px-6 animate-fade-in ${
                fullHeight ? 'min-h-[70vh] py-12' : 'py-16 sm:py-20'
            } ${className}`}
        >
            <img
                src={illustrationSrc}
                alt={illustrationAlt || title}
                className="w-40 sm:w-48 h-auto mb-5 object-contain select-none"
            />

            <h3 className="text-lg sm:text-xl font-bold text-[#002E62] mb-1.5">{title}</h3>

            {description && (
                <p className="text-xs sm:text-sm text-[#71717A] max-w-md leading-relaxed">
                    {description}
                </p>
            )}

            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
