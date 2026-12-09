export interface HTTimelineFeedSkeletonProps {
    count?: number;
}

export default function HTTimelineFeedSkeleton({ count = 6 }: HTTimelineFeedSkeletonProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2" aria-busy="true">
            {Array.from({ length: count }).map((_, index) => (
                <div
                    key={index}
                    className="bg-white rounded-[14px] overflow-hidden border border-slate-100 animate-pulse"
                >
                    <div className="h-[280px] sm:h-[310px] w-full bg-slate-200/80" />
                    <div className="p-4 flex items-center gap-3">
                        <div className="h-11 w-11 rounded-full bg-slate-200 shrink-0" />
                        <div className="flex-1 space-y-2">
                            <div className="h-3.5 bg-slate-200 rounded w-4/5" />
                            <div className="h-3 bg-slate-100 rounded w-1/2" />
                            <div className="h-2.5 bg-slate-100 rounded w-2/3" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
