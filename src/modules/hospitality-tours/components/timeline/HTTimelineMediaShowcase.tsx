import { useState } from 'react';
import { FiPlay } from 'react-icons/fi';
import {
    getYouTubeEmbedUrl,
    getYouTubeThumbnailUrl,
    type ResolvedTimelineMediaItem,
} from '../../utils/timelineHelpers';

export interface HTTimelineMediaShowcaseProps {
    title: string;
    items: ResolvedTimelineMediaItem[];
}

function MediaRenderer({
    item,
    title,
}: {
    item: ResolvedTimelineMediaItem;
    title: string;
}) {
    if (item.kind === 'youtube') {
        const embedUrl = getYouTubeEmbedUrl(item.url);
        if (embedUrl) {
            return (
                <iframe
                    src={embedUrl}
                    title={title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                />
            );
        }
    }

    if (item.kind === 'video') {
        return (
            <video
                src={item.url}
                controls
                playsInline
                preload="metadata"
                className="w-full h-full object-cover bg-black"
            />
        );
    }

    return (
        <img
            src={item.url}
            alt={title}
            onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/assets/images/ht_hero_slide_1.png';
            }}
            className="w-full h-full object-cover"
        />
    );
}

export default function HTTimelineMediaShowcase({
    title,
    items,
}: HTTimelineMediaShowcaseProps) {
    const [activeIndex, setActiveIndex] = useState(0);

    if (items.length === 0) return null;

    const safeIndex = activeIndex < items.length ? activeIndex : 0;
    const primaryItem = items[safeIndex];
    const secondaryItem = items.length > 1 ? items[(safeIndex + 1) % items.length] : null;

    return (
        <div className="space-y-3">
            {/* Primary + Optional Secondary Hero Showcase */}
            {secondaryItem ? (
                <div className="grid grid-cols-1 lg:grid-cols-13 gap-4 sm:gap-5">
                    <div className="lg:col-span-8 h-64 sm:h-80 md:h-[370px] rounded-xl overflow-hidden shadow-xs relative bg-slate-100">
                        <MediaRenderer item={primaryItem} title={title} />
                    </div>
                    <div
                        onClick={() => setActiveIndex((safeIndex + 1) % items.length)}
                        className="lg:col-span-5 h-64 sm:h-80 md:h-[370px] rounded-xl overflow-hidden shadow-xs relative bg-slate-100 hidden sm:block cursor-pointer group"
                    >
                        <MediaRenderer item={secondaryItem} title={`${title} media`} />
                        {secondaryItem.kind !== 'youtube' && items.length > 2 && (
                            <span className="absolute bottom-3 right-3 bg-black/70 text-white text-xs font-semibold px-3 py-1 rounded-full">
                                +{items.length - 1} media
                            </span>
                        )}
                    </div>
                </div>
            ) : (
                <div className="w-full h-64 sm:h-80 md:h-[420px] rounded-xl overflow-hidden shadow-xs relative bg-slate-100">
                    <MediaRenderer item={primaryItem} title={title} />
                </div>
            )}

            {/* Thumbnail Switcher Strip when 2+ media items exist */}
            {items.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                    {items.map((item, idx) => {
                        const isSelected = idx === safeIndex;
                        const thumbUrl =
                            item.kind === 'youtube'
                                ? getYouTubeThumbnailUrl(item.url) || '/assets/images/ht_hero_slide_1.png'
                                : item.url;

                        return (
                            <button
                                key={`${item.url}-${idx}`}
                                type="button"
                                onClick={() => setActiveIndex(idx)}
                                className={`relative w-20 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer bg-slate-100 ${
                                    isSelected
                                        ? 'border-[#002E62] ring-2 ring-[#002E62]/20'
                                        : 'border-transparent opacity-75 hover:opacity-100'
                                }`}
                                aria-label={`View media ${idx + 1}`}
                            >
                                {item.kind === 'video' ? (
                                    <video
                                        src={item.url}
                                        muted
                                        playsInline
                                        preload="metadata"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <img
                                        src={thumbUrl}
                                        alt={`Thumbnail ${idx + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                )}
                                {(item.kind === 'video' || item.kind === 'youtube') && (
                                    <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white">
                                        <FiPlay className="h-3.5 w-3.5" />
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
