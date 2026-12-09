import { useState } from 'react';

export interface UserAvatarProps {
    name?: string;
    src?: string | null;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    className?: string;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps['size']>, string> = {
    xs: 'h-7 w-7 text-[10px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-10 w-10 text-xs',
    lg: 'h-11 w-11 text-sm',
};

function computeInitials(name?: string): string {
    const cleaned = (name ?? '').trim();
    if (!cleaned) return 'KU';
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return cleaned.slice(0, 2).toUpperCase();
}

export default function UserAvatar({
    name,
    src,
    size = 'md',
    className = '',
}: UserAvatarProps) {
    const [imgFailed, setImgFailed] = useState(false);
    const showImage = Boolean(src) && !imgFailed;

    return (
        <div
            className={`rounded-full bg-[#EBF3FF] border border-[#D4D4D8] text-[#002E62] font-bold flex items-center justify-center shrink-0 overflow-hidden select-none ${SIZE_CLASSES[size]} ${className}`}
            aria-label={name || 'User avatar'}
        >
            {showImage && src ? (
                <img
                    src={src}
                    alt={name || 'Avatar'}
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                />
            ) : (
                <span>{computeInitials(name)}</span>
            )}
        </div>
    );
}
