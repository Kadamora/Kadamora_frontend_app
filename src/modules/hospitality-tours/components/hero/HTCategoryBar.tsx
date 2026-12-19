import { useNavigate } from 'react-router';
import { HT_HERO_CATEGORIES } from '../../data/hospitalityLandingData';

interface HTCategoryBarProps {
    className?: string;
}

export default function HTCategoryBar({ className = '' }: HTCategoryBarProps) {
    const navigate = useNavigate();

    return (
        <div
            className={`bg-white rounded-xl border border-slate-200/80 p-4 sm:p-5 lg:px-8 lg:py-6 max-w-7xl mx-auto w-full shadow-md ${className}`}
        >
            <div className="flex flex-col lg:flex-row lg:items-center gap-5 lg:gap-7">
                {/* Title (2 lines) */}
                <div className="lg:w-40 shrink-0 lg:border-r lg:border-slate-100 lg:pr-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-[#52525B] leading-tight tracking-tight">
                        Explore Our <br className="hidden lg:block" />
                        Category
                    </h2>
                </div>

                {/* 5 Categories redirecting to respective dashboard listing pages */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 flex-1">
                    {HT_HERO_CATEGORIES.map((cat) => (
                        <div
                            key={cat.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => navigate(cat.dashboardPath)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    navigate(cat.dashboardPath);
                                }
                            }}
                            className="group flex flex-col items-start p-2 rounded-xl hover:bg-[#F7FBF9] transition-all cursor-pointer"
                        >
                            <div className="h-11 w-11 rounded-full bg-[#F0FDF4] border border-[#DCFCE7] flex items-center justify-center text-xl shrink-0 group-hover:scale-110 transition-transform mb-2.5">
                                {cat.icon}
                            </div>
                            <h3 className="text-xs sm:text-sm font-bold text-[#002E62]">
                                {cat.title}
                            </h3>
                            <p className="text-[11px] text-[#64748B] line-clamp-3 mt-1 leading-relaxed">
                                {cat.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
