import { FaStar } from 'react-icons/fa';
import UserAvatar from '@shared/components/Avatar/UserAvatar';
import type { HospitalityOwnerReview } from '../../types/reviews.types';

export interface HTReviewCardProps {
    review: HospitalityOwnerReview;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatReviewDate(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
}

export default function HTReviewCard({ review }: HTReviewCardProps) {
    const reviewerName = review.reviewer?.name?.trim() || 'Guest';
    const listingName = review.listing?.name || 'Listing';
    const listingTypeLabel = review.listing?.listingTypeLabel || review.listing?.listingType || '';
    const formattedDate = formatReviewDate(review.createdAt);
    const ratingValue = typeof review.rating === 'number' ? review.rating.toFixed(1) : '0.0';

    return (
        <article className="px-6 py-5 space-y-2.5 hover:bg-slate-50/50 transition-colors">
            {/* Top row: Reviewer avatar + info + rating */}
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar name={reviewerName} src={review.reviewer?.imgUrl} size="sm" />
                    <div className="min-w-0">
                        <h4 className="text-sm font-bold text-[#002E62] truncate">
                            {reviewerName}
                        </h4>
                        <p className="text-xs text-[#52525B] mt-0.5 truncate">{listingName}</p>
                    </div>
                </div>

                {/* Star Rating */}
                <div className="inline-flex items-center gap-1 shrink-0 bg-amber-50 border border-amber-200/70 px-2.5 py-1 rounded-full">
                    <FaStar className="h-3.5 w-3.5 text-amber-400" />
                    <span className="text-xs font-semibold text-[#002E62]">{ratingValue}</span>
                </div>
            </div>

            {/* Review Comment */}
            <p className="text-xs sm:text-[13px] text-[#52525B] leading-relaxed whitespace-pre-wrap break-words">
                {review.comment}
            </p>

            {/* Bottom row: Listing Type tag + date */}
            <div className="flex items-center justify-between gap-4 pt-1">
                {listingTypeLabel ? (
                    <span className="inline-block px-3 py-1 text-[11px] font-semibold text-[#002E62] bg-[#EBF3FF] rounded-md">
                        {listingTypeLabel}
                    </span>
                ) : (
                    <span />
                )}

                {formattedDate && (
                    <div className="text-right shrink-0">
                        <p className="text-xs font-semibold text-[#002E62]">{formattedDate}</p>
                        <p className="text-[10px] text-[#94A3B8]">Review Date</p>
                    </div>
                )}
            </div>
        </article>
    );
}
