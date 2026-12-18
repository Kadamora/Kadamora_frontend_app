export interface HTFilterTabOption<T extends string = string> {
    key: T;
    label: string;
    count?: number;
}

export interface HTFilterTabsProps<T extends string = string> {
    tabs: HTFilterTabOption<T>[];
    activeTab: T;
    onTabChange: (key: T) => void;
    variant?: 'navy' | 'white';
    className?: string;
}

export default function HTFilterTabs<T extends string = string>({
    tabs,
    activeTab,
    onTabChange,
    variant = 'navy',
    className = '',
}: HTFilterTabsProps<T>) {
    return (
        <div
            role="tablist"
            aria-label="Filter categories"
            className={`flex flex-nowrap items-center gap-2 overflow-x-auto hide-scrollbar scroll-smooth w-full min-w-0 pb-1 ${className}`}
        >
            {tabs.map((tab) => {
                const isActive = activeTab === tab.key;
                const activeClasses =
                    variant === 'navy'
                        ? 'bg-[#002E62] text-white shadow-xs border border-[#002E62]'
                        : 'bg-white text-[#101828] shadow-xs border border-slate-200';
                const inactiveClasses =
                    'text-[#0A0A0A] bg-white hover:text-[#101828] hover:bg-slate-50 border border-[#0000001A]';

                return (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onTabChange(tab.key)}
                        className={`px-4 py-2 rounded-[8px] text-xs sm:text-sm whitespace-nowrap shrink-0 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                            isActive ? activeClasses : inactiveClasses
                        }`}
                    >
                        <span>{tab.label}</span>
                        {tab.count !== undefined && (
                            <span
                                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                                    isActive
                                        ? 'bg-white/20 text-white'
                                        : 'bg-slate-200 text-slate-600'
                                }`}
                            >
                                {tab.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
