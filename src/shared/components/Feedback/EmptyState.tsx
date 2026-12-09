import type { ReactNode } from 'react';

export interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}

export default function EmptyState({
    icon,
    title,
    description,
    action,
    className = '',
}: EmptyStateProps) {
    return (
        <div
            className={`bg-white border border-slate-200 rounded-2xl px-6 py-14 text-center flex flex-col items-center justify-center gap-3 shadow-2xs ${className}`}
        >
            {icon && (
                <div className="h-12 w-12 rounded-full bg-[#EBF3FF] text-[#002E62] flex items-center justify-center">
                    {icon}
                </div>
            )}
            <h3 className="text-base sm:text-lg font-semibold text-[#002E62]">{title}</h3>
            {description && (
                <p className="text-xs sm:text-sm text-slate-500 max-w-md leading-relaxed">
                    {description}
                </p>
            )}
            {action && <div className="pt-2">{action}</div>}
        </div>
    );
}
