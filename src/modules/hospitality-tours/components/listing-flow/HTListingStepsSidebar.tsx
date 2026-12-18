import React from 'react';

export interface StepDef {
    id: string;
    title: string;
    description: string;
}

interface Props {
    steps: StepDef[];
    currentIdx: number;
    categoryTitle: string;
    mode?: 'create' | 'edit';
    onStepClick?: (index: number) => void;
}

const CircleBullet: React.FC<{ active: boolean; completed: boolean }> = ({ active, completed }) => {
    const isLit = active || completed;
    return (
        <div className="relative z-10 flex items-center justify-center shrink-0 mt-0.5">
            <div
                className={`h-5 w-5 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isLit
                        ? 'bg-[#359F6A] ring-4 ring-[#DCFCE7]'
                        : 'bg-[#CBD5E1] ring-4 ring-[#F1F5F9]'
                }`}
            >
                <span className="h-2 w-2 rounded-full bg-white" />
            </div>
        </div>
    );
};

const HTListingStepsSidebar: React.FC<Props> = ({
    steps,
    currentIdx,
    categoryTitle,
    mode = 'create',
    onStepClick,
}) => {
    const isEdit = mode === 'edit';

    return (
        <aside className="hidden md:flex w-[36%] shrink-0 h-full bg-white border border-[#E4E4E7] rounded-xl flex-col p-7 overflow-y-auto">
            <div className="mb-8">
                <p className="text-xs font-semibold text-[#359F6A] uppercase tracking-widest mb-1">
                    {isEdit ? 'Edit Listing' : 'New Listing'}
                </p>
                <h1 className="text-[24px] font-bold text-[#002E62] leading-tight">
                    {categoryTitle}
                </h1>
                <p className="text-xs sm:text-sm text-[#71717A] mt-1">
                    {isEdit
                        ? 'Update any section below and save your changes whenever you are ready.'
                        : 'Choose the type of listing you want to create on Kadamora and start reaching thousands of travelers'}
                </p>
            </div>

            <div className="flex flex-col">
                {steps.map((step, idx) => {
                    const active = idx === currentIdx;
                    const completed = idx < currentIdx;
                    const isLast = idx === steps.length - 1;
                    const isClickable = Boolean(onStepClick && isEdit);

                    return (
                        <div
                            key={step.id}
                            role={isClickable ? 'button' : undefined}
                            tabIndex={isClickable ? 0 : undefined}
                            onClick={isClickable ? () => onStepClick?.(idx) : undefined}
                            onKeyDown={
                                isClickable
                                    ? (e) => {
                                          if (e.key === 'Enter' || e.key === ' ') {
                                              e.preventDefault();
                                              onStepClick?.(idx);
                                          }
                                      }
                                    : undefined
                            }
                            className={`relative flex items-start gap-4 ${isLast ? '' : 'pb-8'} ${
                                isClickable ? 'cursor-pointer group' : ''
                            }`}
                        >
                            {/* Seamless vertical progress line spanning exact height to the next bullet */}
                            {!isLast && (
                                <div
                                    aria-hidden="true"
                                    className="absolute left-[9px] top-6 bottom-0 w-[2px] bg-[#E2E8F0] overflow-hidden"
                                >
                                    <div
                                        className={`w-full transition-all duration-300 ease-out bg-[#359F6A] ${
                                            completed ? 'h-full' : 'h-0'
                                        }`}
                                    />
                                </div>
                            )}

                            <CircleBullet active={active} completed={completed} />

                            <div className="flex-1 min-w-0 -mt-0.5">
                                <h3
                                    className={`text-[14px] font-bold mb-1 transition-colors duration-200 ${
                                        active || completed
                                            ? 'text-[#002E62]'
                                            : 'text-[#002E62]/75 group-hover:text-[#002E62]'
                                    }`}
                                >
                                    {step.title}
                                </h3>
                                <p className="text-[12px] sm:text-[13px] text-[#71717A] leading-relaxed">
                                    {step.description}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </aside>
    );
};

export default HTListingStepsSidebar;
