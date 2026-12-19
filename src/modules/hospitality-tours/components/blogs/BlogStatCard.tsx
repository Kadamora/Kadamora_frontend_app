import type { ReactNode } from 'react';

export interface BlogStatCardProps {
    label: string;
    value: string | number;
    subtext: string;
    icon: ReactNode;
    iconBgClass?: string;
    subtextClassName?: string;
}

export default function BlogStatCard({
    label,
    value,
    subtext,
    icon,
    iconBgClass = 'bg-[#ECFDF5] text-[#16A34A]',
    subtextClassName = 'text-[#64748B]',
}: BlogStatCardProps) {
    return (
        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between gap-3">
            <div className="flex items-center gap-2.5">
                <span
                    className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${iconBgClass}`}
                >
                    {icon}
                </span>
                <span className="text-xs font-medium text-[#64748B] truncate">{label}</span>
            </div>

            <div>
                <p className="text-2xl sm:text-[28px] font-extrabold text-[#002E62] leading-tight tracking-tight">
                    {value}
                </p>
                <p className={`text-[11px] mt-1 font-medium truncate ${subtextClassName}`}>
                    {subtext}
                </p>
            </div>
        </div>
    );
}
