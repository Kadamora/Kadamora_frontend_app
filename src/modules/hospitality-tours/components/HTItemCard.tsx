import { useState } from 'react';
import { useNavigate } from 'react-router';
import { FiMoreHorizontal, FiMapPin, FiCalendar, FiClock } from 'react-icons/fi';
import { FaStar } from 'react-icons/fa';
import type { ListingItem } from '@modules/hospitality-tours/data/categoryData';
import type { DestinationListItem } from '../types/destinations.types';
import type { EventListItem } from '../types/events.types';
import type { ParkListItem } from '../types/parks.types';
import type { HotelListItem } from '../types/hotels.types';
import type { ArtListItem } from '../types/arts.types';

export type CardItem =
    | ListingItem
    | DestinationListItem
    | EventListItem
    | ParkListItem
    | HotelListItem
    | ArtListItem;

interface HTItemCardProps {
    item: CardItem;
    categoryId?: string;
    onClick?: () => void;
}

function isLiveItem(
    item: CardItem
): item is DestinationListItem | EventListItem | ParkListItem | HotelListItem | ArtListItem {
    return 'name' in item;
}

function formatDateRange(fromDate?: string | null, toDate?: string | null, fallback?: string): string {
    if (fromDate && toDate) {
        try {
            const f = new Date(fromDate);
            const t = new Date(toDate);
            const fMonth = f.toLocaleString('default', { month: 'short' });
            const tMonth = t.toLocaleString('default', { month: 'short' });
            return `${f.getDate()} ${fMonth} - ${t.getDate()} ${tMonth}, ${t.getFullYear()}`;
        } catch {
            return `${fromDate} - ${toDate}`;
        }
    }
    if (fromDate) {
        try {
            const f = new Date(fromDate);
            return `${f.getDate()} ${f.toLocaleString('default', { month: 'short' })}, ${f.getFullYear()}`;
        } catch {
            return fromDate;
        }
    }
    if (fallback) {
        try {
            const d = new Date(fallback);
            return `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}, ${d.getFullYear()}`;
        } catch {
            return fallback;
        }
    }
    return '';
}

function formatPrice(val?: string | number | null): string {
    if (val === undefined || val === null || val === '') return 'Free';
    const num = typeof val === 'number' ? val : Number(val);
    if (isNaN(num) || num === 0) return 'Free';
    return `₦${num.toLocaleString()}`;
}

export default function HTItemCard({ item, categoryId, onClick }: HTItemCardProps) {
    const navigate = useNavigate();
    const [mountTime] = useState(() => Date.now());

    const isLive = isLiveItem(item);

    const eventItem = isLive && 'startDate' in item ? (item as EventListItem) : null;
    const eventTypeBadge = eventItem
        ? typeof eventItem.eventType === 'object' && eventItem.eventType !== null
            ? eventItem.eventType.name
            : typeof eventItem.eventType === 'string' && eventItem.eventType.trim()
                ? eventItem.eventType.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
                : null
        : null;

    const eventEndMoment = eventItem ? eventItem.endsAt || eventItem.startsAt : null;
    const isEventEnded = Boolean(
        eventEndMoment && !Number.isNaN(new Date(eventEndMoment).getTime()) && new Date(eventEndMoment).getTime() < mountTime,
    );

    const title = isLive ? item.name : item.title;
    const image = isLive ? (item.coverPhotoUrl || '/assets/images/ht_hero_slide_1.png') : item.image;
    const location = isLive
        ? [item.city, item.state?.name].filter(Boolean).join(', ') || 'Nigeria'
        : item.location;
    const description = item.description || '';

    // Handle dates or venue opening hours
    const hasDates = isLive && Boolean((item as EventListItem).startDate || (item as DestinationListItem).fromDate);
    const startDateVal = hasDates ? ((item as EventListItem).startDate || (item as DestinationListItem).fromDate) : null;
    const endDateVal = hasDates ? ((item as EventListItem).endDate || (item as DestinationListItem).toDate) : null;
    const hasOpeningHours = isLive && Boolean((item as ArtListItem).openingTime && (item as ArtListItem).closingTime);
    const openingHoursLabel = hasOpeningHours
        ? `${(item as ArtListItem).openingTime} - ${(item as ArtListItem).closingTime}`
        : '';

    const dateLabel = isLive
        ? (hasDates ? formatDateRange(startDateVal, endDateVal) : openingHoursLabel)
        : item.date;

    const ratingValue = isLive ? (item.rating?.average ?? 0) : item.rating;
    const reviewCount = isLive ? (item.rating?.count ?? 0) : item.reviewCount;

    // Handle price: lowestPricePerNight for hotels, lowestTicketPrice for events, parks & arts, price for destinations
    const isHotel = isLive && 'lowestPricePerNight' in item;
    const priceRaw = isLive
        ? (isHotel
              ? (item as HotelListItem).lowestPricePerNight
              : ((item as EventListItem | ParkListItem | ArtListItem).lowestTicketPrice ??
                 (item as DestinationListItem).price))
        : item.price;
    const priceLabel = isLive
        ? (isHotel
              ? (priceRaw ? `${formatPrice(priceRaw)}/night` : 'Contact for rates')
              : formatPrice(priceRaw))
        : item.price;
    const targetId = item.id;

    const handleClick = () => {
        if (onClick) {
            onClick();
            return;
        }
        const targetCategory = categoryId || 'cities-destinations';
        navigate(`/hospitality-tours/dashboard/my-listings/${targetCategory}/${targetId}`);
    };

    return (
        <div
            onClick={handleClick}
            className="bg-white border border-[#E4E4E7] rounded-xl overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col group cursor-pointer"
        >
            {/* Top Cover Image */}
            <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
                <img
                    src={image}
                    alt={title}
                    onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/assets/images/ht_hero_slide_1.png';
                    }}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {(eventTypeBadge || isEventEnded) && (
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                        {isEventEnded && (
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-900/80 text-white text-[11px] font-semibold backdrop-blur-xs">
                                Ended
                            </span>
                        )}
                        {eventTypeBadge && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#359F6A]/90 text-white text-[11px] font-medium backdrop-blur-xs">
                                {eventTypeBadge}
                            </span>
                        )}
                    </div>
                )}

                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                    }}
                    className="absolute top-3 right-3 h-8 w-8 rounded-full bg-[#FFFFFF80] backdrop-blur-xs flex items-center justify-center text-white hover:bg-[#FFFFFF40] transition-colors cursor-pointer"
                    aria-label="Options"
                >
                    <FiMoreHorizontal className="h-4 w-4 text-[#52525B]" />
                </button>
            </div>

            {/* Card Body */}
            <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                    <h3 className="text-base font-semibold text-[#101828] line-clamp-1">
                        {title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs mt-1">
                        <FiMapPin className="h-3.5 w-3.5 flex-shrink-0 text-[#6A7282]" />
                        <span className="truncate text-[#6A7282]">{location}</span>
                    </div>
                    <p className="text-xs text-[#666666] line-clamp-2 mt-2 leading-relaxed">
                        {description}
                    </p>
                    {dateLabel && (
                        <div className="flex items-center gap-1.5 text-xs mt-3">
                            {hasOpeningHours && !hasDates ? (
                                <FiClock className="h-3.5 w-3.5 flex-shrink-0 text-[#4A5565]" />
                            ) : (
                                <FiCalendar className="h-3.5 w-3.5 flex-shrink-0 text-[#4A5565]" />
                            )}
                            <span className="text-[#4A5565]">{dateLabel}</span>
                        </div>
                    )}
                </div>

                {/* Card Footer */}
                <div className="flex items-center justify-between pt-3 mt-4 border-t border-slate-100">
                    <div className="flex items-center gap-1 text-xs">
                        <FaStar className="h-3.5 w-3.5 text-amber-400" />
                        <span className="text-[#101828] font-medium">
                            {typeof ratingValue === 'number' ? ratingValue.toFixed(1) : ratingValue}
                        </span>
                        <span className="text-[#6A7282]">({reviewCount})</span>
                    </div>
                    <span className="text-xs font-semibold text-[#00A63E]">
                        {priceLabel}
                    </span>
                </div>
            </div>
        </div>
    );
}
