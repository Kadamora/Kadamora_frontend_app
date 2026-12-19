import type { HTBlogStatus } from '../../types/blogs.types';

interface BlogStatusBadgeProps {
    status: HTBlogStatus;
    className?: string;
}

const STATUS_STYLES: Record<HTBlogStatus, { label: string; badge: string; dot: string }> = {
    published: {
        label: 'Published',
        badge: 'bg-[#DCFCE7] text-[#15803D]',
        dot: 'bg-[#16A34A]',
    },
    scheduled: {
        label: 'Scheduled',
        badge: 'bg-[#DBEAFE] text-[#1D4ED8]',
        dot: 'bg-[#2563EB]',
    },
    draft: {
        label: 'Draft',
        badge: 'bg-[#FEF3C7] text-[#B45309]',
        dot: 'bg-[#D97706]',
    },
};

export default function BlogStatusBadge({ status, className = '' }: BlogStatusBadgeProps) {
    const config = STATUS_STYLES[status] ?? STATUS_STYLES.draft;

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${config.badge} ${className}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
            <span>{config.label}</span>
        </span>
    );
}
