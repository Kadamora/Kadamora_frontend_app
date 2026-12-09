import type { ReactNode } from 'react';
import { FiAlertCircle, FiRefreshCw } from 'react-icons/fi';

export interface ErrorStateProps {
    title?: string;
    message?: string;
    onRetry?: () => void;
    retryLabel?: string;
    action?: ReactNode;
    className?: string;
}

export default function ErrorState({
    title = 'Unable to load content',
    message = 'Something went wrong while fetching data. Please try again.',
    onRetry,
    retryLabel = 'Try Again',
    action,
    className = '',
}: ErrorStateProps) {
    return (
        <div
            role="alert"
            className={`bg-white border border-red-200 rounded-2xl px-6 py-12 text-center flex flex-col items-center justify-center gap-3 shadow-2xs ${className}`}
        >
            <div className="h-12 w-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <FiAlertCircle className="h-6 w-6" />
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-slate-800">{title}</h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">{message}</p>
            <div className="pt-2 flex items-center gap-3 flex-wrap justify-center">
                {onRetry && (
                    <button
                        type="button"
                        onClick={onRetry}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#002E62] hover:bg-[#072440] text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                        <FiRefreshCw className="h-4 w-4" />
                        <span>{retryLabel}</span>
                    </button>
                )}
                {action}
            </div>
        </div>
    );
}
