import React, { useState } from 'react';
import { FaStar, FaRegStar } from 'react-icons/fa';
import { FiPlus, FiX } from 'react-icons/fi';
import type { ListingReviewItem } from '../../types/listingDetailsTypes';

interface HTListingReviewsSectionProps {
    title?: string;
    reviews: ListingReviewItem[];
    onAddReview?: (rating: number, comment: string) => Promise<void>;
}

export default function HTListingReviewsSection({
    title = 'Reviews',
    reviews,
    onAddReview,
}: HTListingReviewsSectionProps) {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const getInitials = (name: string) => {
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!comment.trim()) {
            setErrorMsg('Please write a review comment.');
            return;
        }
        if (!onAddReview) return;

        setIsSubmitting(true);
        setErrorMsg(null);
        try {
            await onAddReview(rating, comment.trim());
            setComment('');
            setRating(5);
            setIsFormOpen(false);
        } catch (err: any) {
            setErrorMsg(err?.data?.message || err?.message || 'Failed to submit review.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-6 sm:p-8 shadow-2xs space-y-6">
            <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg sm:text-xl font-bold text-[#002E62]">{title}</h3>
                {onAddReview && !isFormOpen && (
                    <button
                        type="button"
                        onClick={() => setIsFormOpen(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#002E62] text-white text-xs sm:text-sm font-semibold hover:bg-[#072440] transition-colors cursor-pointer"
                    >
                        <FiPlus className="h-4 w-4" />
                        <span>Write a Review</span>
                    </button>
                )}
            </div>

            {/* Inline Review Form */}
            {isFormOpen && (
                <form
                    onSubmit={handleSubmit}
                    className="bg-[#F7F7FD] border border-[#E0DEF7] rounded-xl p-5 space-y-4"
                >
                    <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-[#002E62]">Write your review</h4>
                        <button
                            type="button"
                            onClick={() => setIsFormOpen(false)}
                            className="text-slate-400 hover:text-slate-600 transition-colors"
                            aria-label="Close"
                        >
                            <FiX className="h-4 w-4" />
                        </button>
                    </div>

                    {errorMsg && (
                        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md p-2.5">
                            {errorMsg}
                        </div>
                    )}

                    {/* Star Rating Picker */}
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700">Rating</label>
                        <div className="flex items-center gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                                >
                                    {star <= rating ? (
                                        <FaStar className="h-5 w-5" />
                                    ) : (
                                        <FaRegStar className="h-5 w-5 text-slate-300" />
                                    )}
                                </button>
                            ))}
                            <span className="text-xs font-bold text-slate-700 ml-2">{rating}.0 / 5.0</span>
                        </div>
                    </div>

                    {/* Comment Area */}
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700">Your Feedback</label>
                        <textarea
                            rows={3}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Share your experience at this destination..."
                            className="w-full p-3 border border-[#E0DEF7] rounded-lg text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#002E62]/20"
                            required
                        />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={() => setIsFormOpen(false)}
                            disabled={isSubmitting}
                            className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-5 py-2 bg-[#002E62] hover:bg-[#072440] text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer flex items-center gap-2"
                        >
                            {isSubmitting ? 'Submitting...' : 'Post Review'}
                        </button>
                    </div>
                </form>
            )}

            {/* Reviews List */}
            {reviews.length === 0 ? (
                <div className="text-center py-10 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                    <p className="text-xs sm:text-sm text-slate-500">
                        No reviews yet. Be the first to share your experience!
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {reviews.map((rev) => (
                        <div
                            key={rev.id}
                            className="bg-[#F7F7FD] border border-slate-100 rounded-xl p-5 space-y-3"
                        >
                            {/* Header: Avatar, Name/Email & Rating */}
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    {/* Avatar Initials Circle */}
                                    <div className="h-10 w-10 rounded-full bg-[#EBF3FF] border border-[#BFDBFE] text-[#002E62] font-semibold text-xs sm:text-sm flex items-center justify-center shrink-0">
                                        {getInitials(rev.authorName)}
                                    </div>
                                    <div>
                                        <h4 className="text-xs sm:text-sm font-bold text-[#101828]">
                                            {rev.authorName}
                                        </h4>
                                        <p className="text-[11px] sm:text-xs text-slate-500">
                                            {rev.authorEmail}
                                        </p>
                                    </div>
                                </div>

                                {/* Star Rating Badge */}
                                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-amber-200 bg-amber-50 text-amber-700 text-xs font-semibold shrink-0">
                                    <FaStar className="h-3 w-3 text-amber-400" />
                                    <span>{rev.rating.toFixed(1)}</span>
                                </div>
                            </div>

                            {/* Comment Text */}
                            <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
                                {rev.comment}
                            </p>

                            {/* Date */}
                            <p className="text-[11px] sm:text-xs text-slate-500 font-medium pt-1">
                                {rev.date}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
