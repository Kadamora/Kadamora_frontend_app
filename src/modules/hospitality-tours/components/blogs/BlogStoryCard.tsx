import { Link } from 'react-router';
import { FiArrowRight, FiCalendar } from 'react-icons/fi';
import type { HTBlogPost } from '../../types/blogs.types';
import { estimateReadMinutes, formatBlogDate } from '../../data/htBlogsData';

export interface BlogStoryCardProps {
    story: HTBlogPost;
    detailPath: string;
    className?: string;
}

/**
 * Reusable public blog card used on the Hospitality Blog landing page
 * and the "More stories you'll love" section on the Blog Detail page.
 */
export default function BlogStoryCard({
    story,
    detailPath,
    className = '',
}: BlogStoryCardProps) {
    const readMinutes = story.readingMinutes || estimateReadMinutes(story.body);
    const displayDate = formatBlogDate(story.publishedAt || story.createdAt);

    return (
        <Link
            to={detailPath}
            className={`group flex flex-col bg-white rounded-2xl overflow-hidden border border-[#E4E4E7] shadow-2xs hover:shadow-md transition-all duration-300 ${className}`}
        >
            <div className="h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
                <img
                    src={story.coverImage}
                    alt={story.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-[11px] font-semibold">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D]">
                            {story.category}
                        </span>
                        <span className="text-[#64748B] font-medium">{readMinutes} min read</span>
                    </div>

                    <h3 className="text-base font-bold text-[#002E62] group-hover:text-[#00A63E] transition-colors line-clamp-2 leading-snug">
                        {story.title}
                    </h3>

                    <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                        {story.summary}
                    </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#64748B]">
                        <FiCalendar className="h-3.5 w-3.5" />
                        <span>{displayDate}</span>
                    </span>

                    <span className="inline-flex items-center gap-1 font-semibold text-[#002E62] group-hover:text-[#00A63E] transition-colors">
                        <span>Read more</span>
                        <FiArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                </div>
            </div>
        </Link>
    );
}
