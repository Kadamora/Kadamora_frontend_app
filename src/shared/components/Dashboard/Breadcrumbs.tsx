import React from 'react';
import { Link } from 'react-router';
import type { BreadcrumbItem } from '@shared/context/BreadcrumbContext';

export interface BreadcrumbsProps {
    crumbs: BreadcrumbItem[];
    className?: string;
    showOnMobile?: boolean;
}

/** Renders `A > B > C`; hidden on mobile screens by default to avoid breaking mobile nav bars. */
export default function Breadcrumbs({
    crumbs,
    className = '',
    showOnMobile = false,
}: BreadcrumbsProps) {
    if (!crumbs || crumbs.length === 0) return null;

    const visibilityClass = showOnMobile ? 'flex' : 'hidden md:flex';

    return (
        <nav
            aria-label="Breadcrumb"
            className={`${visibilityClass} items-center gap-1.5 text-xs text-[#71717A] font-medium leading-tight ${className}`}
        >
            {crumbs.map((crumb, idx) => {
                const isLast = idx === crumbs.length - 1;
                return (
                    <React.Fragment key={`${crumb.label}-${idx}`}>
                        {idx > 0 && <span className="text-slate-400">&gt;</span>}
                        {crumb.onClick && !isLast ? (
                            <button
                                type="button"
                                onClick={crumb.onClick}
                                className="hover:text-[#002E62] transition-colors cursor-pointer text-xs font-medium"
                            >
                                {crumb.label}
                            </button>
                        ) : crumb.path && !isLast ? (
                            <Link to={crumb.path} className="hover:text-[#002E62] transition-colors">
                                {crumb.label}
                            </Link>
                        ) : (
                            <span className="text-[#359F6A] font-medium">{crumb.label}</span>
                        )}
                    </React.Fragment>
                );
            })}
        </nav>
    );
}
