import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
    FiBookmark,
    FiCalendar,
    FiCheck,
    FiEye,
    FiHeart,
    FiInfo,
    FiLink2,
    FiMapPin,
    FiMessageSquare,
    FiShare2,
    FiThumbsDown,
    FiThumbsUp,
} from 'react-icons/fi';
import { FaBookmark, FaHeart } from 'react-icons/fa';
import { ChevronRight } from 'lucide-react';
import { useAppSelector } from '@store/hooks';
import SEO from '@shared/components/SEO/SEO';
import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import type { HeaderNavLink } from '@shared/layouts/LandingLayout/Header';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import type { HTBlogComment, HTBlogPost } from '../../types/blogs.types';
import {
    estimateReadMinutes,
    formatBlogDate,
    parseBodyToSections,
} from '../../data/htBlogsData';
import BlogStoryCard from './BlogStoryCard';

export interface BlogDetailViewProps {
    story: HTBlogPost;
    relatedStories: HTBlogPost[];
    popularStories: HTBlogPost[];
    blogBasePath: string;
    navLinks?: HeaderNavLink[];
    onAddComment?: (authorName: string, body: string, parentCommentId?: string) => void;
}

/**
 * Reusable magazine-style Blog Detail Page (Image 11) shared by both
 * Hospitality & Tours (`/hospitality-tours/blogs/:blogId`) and Main Landing (`/blogs/:blogId`).
 */
export default function BlogDetailView({
    story,
    relatedStories,
    popularStories,
    blogBasePath,
    navLinks,
    onAddComment,
}: BlogDetailViewProps) {
    const user = useAppSelector((s) => s.auth.user);
    const commentsRef = useRef<HTMLDivElement>(null);

    const sections = useMemo(
        () => (story.sections && story.sections.length > 0 ? story.sections : parseBodyToSections(story.body)),
        [story],
    );

    const readMinutes = useMemo(() => estimateReadMinutes(story.body), [story.body]);
    const displayDate = formatBlogDate(story.publishedAt || story.createdAt);

    const [activeSectionId, setActiveSectionId] = useState<string>(sections[0]?.id || 'overview');
    const [liked, setLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(story.likes);
    const [bookmarked, setBookmarked] = useState(false);
    const [helpfulVote, setHelpfulVote] = useState<'yes' | 'no' | null>(null);
    const [followingAuthor, setFollowingAuthor] = useState(false);
    const [newsletterEmail, setNewsletterEmail] = useState('');

    // Comments local mirror (supports both persisted store stories and static landing stories)
    const [localComments, setLocalComments] = useState<HTBlogComment[]>(story.comments);
    const [commentDraft, setCommentDraft] = useState('');
    const [replyingToId, setReplyingToId] = useState<string | null>(null);
    const [replyDraft, setReplyDraft] = useState('');

    const comments = story.comments.length > localComments.length ? story.comments : localComments;

    const currentUserName =
        [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() || 'Kadamora Reader';
    const currentUserInitials = currentUserName
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || '')
        .join('');

    const handleToggleLike = () => {
        setLiked((prev) => {
            const next = !prev;
            setLikesCount((c) => (next ? c + 1 : Math.max(0, c - 1)));
            return next;
        });
    };

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            showSuccessToast('Link copied', 'Story link copied to your clipboard.');
        } catch {
            showErrorToast('Copy failed', 'Unable to copy the story link.');
        }
    };

    const handleShare = async () => {
        const url = window.location.href;
        try {
            if (navigator.share) {
                await navigator.share({ title: story.title, text: story.summary, url });
                return;
            }
            await navigator.clipboard.writeText(url);
            showSuccessToast('Link copied', 'Story link copied for sharing.');
        } catch {
            // Cancelled
        }
    };

    const scrollToSection = (id: string) => {
        setActiveSectionId(id);
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handlePostComment = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = commentDraft.trim();
        if (!trimmed) return;

        if (onAddComment) {
            onAddComment(currentUserName, trimmed);
        }
        setLocalComments((prev) => [
            {
                id: `local-c-${Date.now()}`,
                authorName: currentUserName,
                authorInitials: currentUserInitials || 'KR',
                createdAtLabel: 'Just now',
                body: trimmed,
                likes: 0,
                replies: [],
            },
            ...prev,
        ]);
        setCommentDraft('');
        showSuccessToast('Comment posted', 'Thanks for joining the conversation.');
    };

    const handlePostReply = (parentId: string) => {
        const trimmed = replyDraft.trim();
        if (!trimmed) return;

        if (onAddComment) {
            onAddComment(currentUserName, trimmed, parentId);
        }
        setLocalComments((prev) =>
            prev.map((c) =>
                c.id === parentId
                    ? {
                          ...c,
                          replies: [
                              ...c.replies,
                              {
                                  id: `local-r-${Date.now()}`,
                                  authorName: currentUserName,
                                  authorInitials: currentUserInitials || 'KR',
                                  createdAtLabel: 'Just now',
                                  body: trimmed,
                                  likes: 0,
                              },
                          ],
                      }
                    : c,
            ),
        );
        setReplyDraft('');
        setReplyingToId(null);
        showSuccessToast('Reply posted', 'Your reply has been added.');
    };

    const handleSubscribe = (e: React.FormEvent) => {
        e.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
            showErrorToast('Invalid email', 'Please enter a valid email address.');
            return;
        }
        setNewsletterEmail('');
        showSuccessToast('Subscribed', 'You will receive new Kadamora stories in your inbox.');
    };

    const helpfulYesCount = story.helpfulYes + (helpfulVote === 'yes' ? 1 : 0);

    return (
        <LandingPageContainer
            headerTheme="light"
            navLinks={navLinks}
            heroClassName="bg-transparent"
            hero={() => (
                <div className="relative min-h-[420px] sm:min-h-[470px] w-full flex flex-col justify-end pt-28 pb-12">
                    <img
                        src={story.coverImage}
                        alt={story.title}
                        className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#001731]/92 via-[#001731]/60 to-[#001731]/35" />

                    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-4 text-white">
                        {/* Breadcrumb */}
                        <nav className="flex items-center gap-1.5 text-xs text-white/80 font-medium">
                            <Link to={blogBasePath} className="hover:text-white transition-colors">
                                Blog
                            </Link>
                            <ChevronRight className="h-3.5 w-3.5" />
                            <span className="text-[#4AE095]">{story.category}</span>
                        </nav>

                        {/* Badges */}
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="px-3 py-1 rounded-full bg-[#00A63E] text-white text-xs font-semibold">
                                {story.category}
                            </span>
                            <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-white text-xs font-medium">
                                {readMinutes} min read
                            </span>
                        </div>

                        {/* Title & Summary */}
                        <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.15] max-w-4xl drop-shadow-xs">
                            {story.title}
                        </h1>
                        <p className="text-xs sm:text-sm text-white/85 max-w-2xl leading-relaxed">
                            {story.summary}
                        </p>

                        {/* Author & Meta Row */}
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-white/85">
                            <div className="flex items-center gap-2.5">
                                <span className="h-8 w-8 rounded-full bg-[#00A63E] text-white font-bold text-xs flex items-center justify-center">
                                    {story.authorInitials}
                                </span>
                                <div>
                                    <p className="font-semibold text-white leading-tight">
                                        {story.authorName}
                                    </p>
                                    <p className="text-[11px] text-white/70">{story.authorRole}</p>
                                </div>
                            </div>

                            <span className="inline-flex items-center gap-1.5">
                                <FiCalendar className="h-3.5 w-3.5" />
                                <span>{displayDate}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <FiEye className="h-3.5 w-3.5" />
                                <span>{story.views.toLocaleString('en-US')} views</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <FiMessageSquare className="h-3.5 w-3.5" />
                                <span>{comments.length} comments</span>
                            </span>
                        </div>
                    </div>
                </div>
            )}
        >
            <SEO title={`${story.title} - Kadamora Blog`} description={story.summary} />

            {/* Main Reading Layout */}
            <div className="bg-white py-10 sm:py-14">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                        {/* Far-left Engagement Rail (Desktop Sticky) */}
                        <div className="hidden xl:flex xl:col-span-1 flex-col items-center gap-3 sticky top-28">
                            <button
                                type="button"
                                onClick={handleToggleLike}
                                aria-label="Like story"
                                className={`h-10 w-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                                    liked
                                        ? 'bg-[#FFF1F2] border-[#FECDD3] text-[#E11D48]'
                                        : 'bg-white border-slate-200 text-slate-500 hover:text-[#E11D48]'
                                }`}
                            >
                                {liked ? (
                                    <FaHeart className="h-4 w-4" />
                                ) : (
                                    <FiHeart className="h-4 w-4" />
                                )}
                            </button>
                            <span className="text-[11px] font-semibold text-slate-500 -mt-1.5">
                                {likesCount}
                            </span>

                            <button
                                type="button"
                                onClick={() => {
                                    setBookmarked((b) => !b);
                                    showSuccessToast(
                                        bookmarked ? 'Removed bookmark' : 'Story saved',
                                        bookmarked
                                            ? 'Removed from your reading list.'
                                            : 'Saved to your reading list.',
                                    );
                                }}
                                aria-label="Bookmark story"
                                className={`h-10 w-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                                    bookmarked
                                        ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#00A63E]'
                                        : 'bg-white border-slate-200 text-slate-500 hover:text-[#002E62]'
                                }`}
                            >
                                {bookmarked ? (
                                    <FaBookmark className="h-4 w-4" />
                                ) : (
                                    <FiBookmark className="h-4 w-4" />
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={handleCopyLink}
                                aria-label="Copy link"
                                className="h-10 w-10 rounded-full border border-slate-200 bg-white text-slate-500 hover:text-[#002E62] flex items-center justify-center transition-colors cursor-pointer"
                            >
                                <FiLink2 className="h-4 w-4" />
                            </button>

                            <button
                                type="button"
                                onClick={handleShare}
                                aria-label="Share story"
                                className="h-10 w-10 rounded-full border border-slate-200 bg-white text-slate-500 hover:text-[#002E62] flex items-center justify-center transition-colors cursor-pointer"
                            >
                                <FiShare2 className="h-4 w-4" />
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    commentsRef.current?.scrollIntoView({ behavior: 'smooth' })
                                }
                                aria-label="Jump to comments"
                                className="h-10 w-10 rounded-full border border-slate-200 bg-white text-slate-500 hover:text-[#002E62] flex items-center justify-center transition-colors cursor-pointer"
                            >
                                <FiMessageSquare className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Center Article Body */}
                        <article className="lg:col-span-8 xl:col-span-7 space-y-8">
                            {sections.map((section, idx) => (
                                <section
                                    key={section.id}
                                    id={section.id}
                                    className="scroll-mt-28 space-y-4"
                                >
                                    {idx > 0 && (
                                        <h2 className="text-xl sm:text-2xl font-bold text-[#002E62] tracking-tight pt-2">
                                            {section.heading}
                                        </h2>
                                    )}

                                    {section.paragraphs.map((para, pIdx) => (
                                        <p
                                            key={pIdx}
                                            className={`${
                                                idx === 0 && pIdx === 0
                                                    ? 'text-base sm:text-lg font-medium text-[#091E42] leading-relaxed'
                                                    : 'text-sm sm:text-[15px] text-[#475569] leading-[1.8]'
                                            }`}
                                        >
                                            {para}
                                        </p>
                                    ))}

                                    {section.image && (
                                        <figure className="space-y-2 pt-2">
                                            <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-100">
                                                <img
                                                    src={section.image.url}
                                                    alt={section.image.caption || section.heading}
                                                    className="w-full max-h-[420px] object-cover"
                                                />
                                            </div>
                                            {section.image.caption && (
                                                <figcaption className="text-xs text-[#64748B]">
                                                    {section.image.caption}
                                                </figcaption>
                                            )}
                                        </figure>
                                    )}

                                    {section.quote && (
                                        <blockquote className="rounded-xl border-l-4 border-[#00A63E] bg-[#F2FBF6] p-5 space-y-2">
                                            <p className="text-sm sm:text-base font-semibold text-[#002E62] italic leading-relaxed">
                                                {section.quote.text}
                                            </p>
                                            {section.quote.attribution && (
                                                <footer className="text-xs font-medium text-[#15803D]">
                                                    {section.quote.attribution}
                                                </footer>
                                            )}
                                        </blockquote>
                                    )}

                                    {section.checklist && section.checklist.length > 0 && (
                                        <ul className="space-y-2.5 pt-1">
                                            {section.checklist.map((item, cIdx) => (
                                                <li
                                                    key={cIdx}
                                                    className="flex items-start gap-2.5 text-sm text-[#475569]"
                                                >
                                                    <span className="mt-1 h-4 w-4 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center shrink-0">
                                                        <FiCheck className="h-2.5 w-2.5 stroke-[3]" />
                                                    </span>
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    {section.imagePair && section.imagePair.length > 0 && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                            {section.imagePair.map((img, iIdx) => (
                                                <div
                                                    key={iIdx}
                                                    className="rounded-xl overflow-hidden bg-slate-100 h-48 sm:h-52"
                                                >
                                                    <img
                                                        src={img.url}
                                                        alt={img.caption || section.heading}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {section.tip && (
                                        <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-4 flex items-start gap-3">
                                            <FiInfo className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                                            <div className="space-y-0.5 text-xs sm:text-sm">
                                                <p className="font-bold text-[#002E62]">
                                                    {section.tip.title}
                                                </p>
                                                <p className="text-[#475569] leading-relaxed">
                                                    {section.tip.body}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </section>
                            ))}

                            {/* Tags Row */}
                            {story.tags.length > 0 && (
                                <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-100">
                                    <span className="text-xs font-semibold text-[#64748B] mr-1">
                                        Tags:
                                    </span>
                                    {story.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="px-3 py-1 rounded-full bg-[#F8FAFC] border border-slate-200 text-xs font-medium text-[#002E62]"
                                        >
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {/* Helpful Feedback Bar */}
                            <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-slate-100">
                                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                                    <span className="font-semibold text-[#002E62]">
                                        Was this story helpful?
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setHelpfulVote('yes')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-semibold transition-colors cursor-pointer ${
                                            helpfulVote === 'yes'
                                                ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]'
                                                : 'bg-white border-slate-200 text-[#475569] hover:bg-slate-50'
                                        }`}
                                    >
                                        <FiThumbsUp className="h-3.5 w-3.5" />
                                        <span>Yes · {helpfulYesCount}</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setHelpfulVote('no')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-semibold transition-colors cursor-pointer ${
                                            helpfulVote === 'no'
                                                ? 'bg-slate-200 border-slate-300 text-[#091E42]'
                                                : 'bg-white border-slate-200 text-[#475569] hover:bg-slate-50'
                                        }`}
                                    >
                                        <FiThumbsDown className="h-3.5 w-3.5" />
                                        <span>No</span>
                                    </button>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setBookmarked((b) => !b)}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#002E62] cursor-pointer"
                                    >
                                        {bookmarked ? (
                                            <FaBookmark className="h-3.5 w-3.5 text-[#00A63E]" />
                                        ) : (
                                            <FiBookmark className="h-3.5 w-3.5" />
                                        )}
                                        <span>{bookmarked ? 'Saved' : 'Save'}</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleShare}
                                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#002E62] hover:bg-[#072440] text-white text-xs font-semibold cursor-pointer"
                                    >
                                        <FiShare2 className="h-3.5 w-3.5" />
                                        <span>Share story</span>
                                    </button>
                                </div>
                            </div>

                            {/* Author Card */}
                            <div className="rounded-2xl border border-[#E4E4E7] bg-[#FAFCFB] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-start gap-3.5">
                                    <span className="h-12 w-12 rounded-full bg-[#00A63E] text-white font-bold text-sm flex items-center justify-center shrink-0">
                                        {story.authorInitials}
                                    </span>
                                    <div className="space-y-1">
                                        <p className="text-sm font-bold text-[#002E62]">
                                            {story.authorName}
                                        </p>
                                        <p className="text-xs text-[#64748B] leading-relaxed">
                                            {story.authorBio}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFollowingAuthor((f) => !f)}
                                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors shrink-0 self-start sm:self-center cursor-pointer ${
                                        followingAuthor
                                            ? 'bg-[#002E62] text-white border-[#002E62]'
                                            : 'bg-white text-[#002E62] border-slate-300 hover:bg-slate-50'
                                    }`}
                                >
                                    {followingAuthor ? 'Following' : '+ Follow'}
                                </button>
                            </div>

                            {/* Comments Section */}
                            <div ref={commentsRef} className="space-y-5 pt-2">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-lg font-bold text-[#002E62]">Comments</h3>
                                    <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-xs font-bold">
                                        {comments.length}
                                    </span>
                                </div>

                                <form
                                    onSubmit={handlePostComment}
                                    className="rounded-2xl border border-[#E4E4E7] bg-[#F8FAFC] p-4 space-y-3"
                                >
                                    <textarea
                                        rows={3}
                                        value={commentDraft}
                                        onChange={(e) => setCommentDraft(e.target.value)}
                                        placeholder="Share your thoughts or ask a question..."
                                        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs sm:text-sm text-[#091E42] placeholder:text-slate-400 outline-none focus:border-[#002E62] resize-none"
                                    />
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] text-[#64748B]">
                                            Posting as {currentUserName}
                                        </span>
                                        <button
                                            type="submit"
                                            disabled={!commentDraft.trim()}
                                            className="px-4 py-2 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                        >
                                            Post comment
                                        </button>
                                    </div>
                                </form>

                                {comments.length === 0 ? (
                                    <p className="text-xs sm:text-sm text-[#64748B] py-4 text-center">
                                        No comments yet. Be the first to share your thoughts!
                                    </p>
                                ) : (
                                    <div className="space-y-4">
                                        {comments.map((comment) => (
                                            <div
                                                key={comment.id}
                                                className="space-y-3 border-b border-slate-100 pb-4 last:border-b-0"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <span className="h-9 w-9 rounded-full bg-[#EFF6FF] text-[#002E62] font-bold text-xs flex items-center justify-center shrink-0">
                                                        {comment.authorInitials}
                                                    </span>
                                                    <div className="flex-1 min-w-0 space-y-1.5">
                                                        <div className="flex items-center gap-2 text-xs">
                                                            <span className="font-bold text-[#002E62]">
                                                                {comment.authorName}
                                                            </span>
                                                            <span className="text-[#94A3B8]">
                                                                {comment.createdAtLabel}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                                                            {comment.body}
                                                        </p>
                                                        <div className="flex items-center gap-4 text-[11px] text-[#64748B] font-medium pt-0.5">
                                                            <span>♥ {comment.likes}</span>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setReplyingToId(
                                                                        replyingToId === comment.id
                                                                            ? null
                                                                            : comment.id,
                                                                    )
                                                                }
                                                                className="hover:text-[#002E62] cursor-pointer"
                                                            >
                                                                Reply
                                                            </button>
                                                        </div>

                                                        {replyingToId === comment.id && (
                                                            <div className="pt-2 flex items-center gap-2">
                                                                <input
                                                                    type="text"
                                                                    value={replyDraft}
                                                                    onChange={(e) =>
                                                                        setReplyDraft(
                                                                            e.target.value,
                                                                        )
                                                                    }
                                                                    placeholder="Write a reply..."
                                                                    className="flex-1 h-9 rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-[#002E62]"
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handlePostReply(comment.id)
                                                                    }
                                                                    className="px-3.5 h-9 rounded-lg bg-[#002E62] text-white text-xs font-semibold cursor-pointer"
                                                                >
                                                                    Send
                                                                </button>
                                                            </div>
                                                        )}

                                                        {comment.replies.length > 0 && (
                                                            <div className="pt-3 pl-3 border-l-2 border-slate-100 space-y-3">
                                                                {comment.replies.map((reply) => (
                                                                    <div
                                                                        key={reply.id}
                                                                        className="flex items-start gap-2.5"
                                                                    >
                                                                        <span className="h-7 w-7 rounded-full bg-[#DCFCE7] text-[#15803D] font-bold text-[10px] flex items-center justify-center shrink-0">
                                                                            {reply.authorInitials}
                                                                        </span>
                                                                        <div className="space-y-1">
                                                                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                                                                <span className="font-bold text-[#002E62]">
                                                                                    {
                                                                                        reply.authorName
                                                                                    }
                                                                                </span>
                                                                                {reply.isAuthor && (
                                                                                    <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[10px] font-bold">
                                                                                        Author
                                                                                    </span>
                                                                                )}
                                                                                <span className="text-[#94A3B8]">
                                                                                    {
                                                                                        reply.createdAtLabel
                                                                                    }
                                                                                </span>
                                                                            </div>
                                                                            <p className="text-xs text-[#475569] leading-relaxed">
                                                                                {reply.body}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </article>

                        {/* Right Sticky Sidebar (Image 11) */}
                        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                            {/* Table of Contents */}
                            {sections.length > 1 && (
                                <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-2xs space-y-3">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                                        In this story
                                    </h3>
                                    <nav className="space-y-1">
                                        {sections.map((sec) => {
                                            const active = activeSectionId === sec.id;
                                            return (
                                                <button
                                                    key={sec.id}
                                                    type="button"
                                                    onClick={() => scrollToSection(sec.id)}
                                                    className={`w-full !justify-start text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                                        active
                                                            ? 'bg-[#ECFDF5] text-[#15803D]'
                                                            : 'text-[#475569] hover:bg-slate-50 hover:text-[#002E62]'
                                                    }`}
                                                >
                                                    {sec.heading}
                                                </button>
                                            );
                                        })}
                                    </nav>
                                </div>
                            )}

                            {/* Featured Linked Listing Promo Card */}
                            {story.featuredListing && (
                                <div className="rounded-2xl border border-[#E4E4E7] bg-white overflow-hidden shadow-2xs">
                                    <div className="h-36 w-full overflow-hidden bg-slate-100">
                                        <img
                                            src={story.featuredListing.image}
                                            alt={story.featuredListing.title}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="p-5 space-y-3">
                                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-semibold">
                                            {story.featuredListing.badge}
                                        </span>
                                        <h4 className="text-base font-bold text-[#002E62]">
                                            {story.featuredListing.title}
                                        </h4>
                                        <div className="space-y-1 text-xs text-[#64748B]">
                                            <div className="flex items-center gap-1.5">
                                                <FiCalendar className="h-3.5 w-3.5" />
                                                <span>{story.featuredListing.dateLabel}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <FiMapPin className="h-3.5 w-3.5" />
                                                <span>{story.featuredListing.location}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                            <div>
                                                <p className="text-[10px] text-[#64748B]">From</p>
                                                <p className="text-sm font-extrabold text-[#002E62]">
                                                    {story.featuredListing.priceLabel}
                                                </p>
                                            </div>
                                            <Link
                                                to={story.featuredListing.ctaPath}
                                                className="px-4 py-2 rounded-lg bg-[#00A63E] hover:bg-[#008F35] text-white text-xs font-semibold transition-colors"
                                            >
                                                {story.featuredListing.ctaLabel || 'Book ticket'}
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Popular Stories */}
                            {popularStories.length > 0 && (
                                <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-2xs space-y-4">
                                    <h3 className="text-sm font-bold text-[#002E62]">
                                        Popular stories
                                    </h3>
                                    <div className="space-y-3.5">
                                        {popularStories.map((item) => (
                                            <Link
                                                key={item.id}
                                                to={`${blogBasePath}/${item.slug || item.id}`}
                                                className="flex items-center gap-3 group"
                                            >
                                                <img
                                                    src={item.coverImage}
                                                    alt={item.title}
                                                    className="h-14 w-16 rounded-lg object-cover shrink-0 bg-slate-100"
                                                />
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold text-[#002E62] group-hover:text-[#00A63E] transition-colors line-clamp-2 leading-snug">
                                                        {item.title}
                                                    </p>
                                                    <p className="text-[11px] text-[#64748B] mt-0.5">
                                                        {item.category} ·{' '}
                                                        {estimateReadMinutes(item.body)} min read
                                                    </p>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Newsletter Card */}
                            <form
                                onSubmit={handleSubscribe}
                                className="rounded-2xl bg-[#102A56] text-white p-5 space-y-3 shadow-xs"
                            >
                                <h3 className="text-sm font-bold">Get stories in your inbox</h3>
                                <p className="text-xs text-white/80 leading-relaxed">
                                    Festival guides, hidden gems and exclusive Kadamora travel
                                    updates delivered weekly.
                                </p>
                                <div className="flex items-center gap-2 pt-1">
                                    <input
                                        type="email"
                                        value={newsletterEmail}
                                        onChange={(e) => setNewsletterEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="flex-1 min-w-0 h-9 rounded-lg bg-white text-[#091E42] placeholder:text-slate-400 px-3 text-xs outline-none"
                                    />
                                    <button
                                        type="submit"
                                        className="h-9 px-3.5 rounded-lg bg-[#00D26A] hover:bg-[#00B85C] text-[#001731] text-xs font-bold shrink-0 transition-colors cursor-pointer"
                                    >
                                        Subscribe
                                    </button>
                                </div>
                            </form>
                        </aside>
                    </div>
                </div>
            </div>

            {/* More Stories You'll Love (Image 11) */}
            {relatedStories.length > 0 && (
                <section className="bg-[#F8FAFC] border-t border-slate-100 py-14">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#16A34A]">
                                    Keep reading
                                </p>
                                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#002E62] tracking-tight mt-0.5">
                                    More stories you&apos;ll love
                                </h2>
                            </div>
                            <Link
                                to={blogBasePath}
                                className="px-4 py-2 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#002E62] transition-colors shrink-0"
                            >
                                View all stories
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {relatedStories.slice(0, 3).map((rel) => (
                                <BlogStoryCard
                                    key={rel.id}
                                    story={rel}
                                    detailPath={`${blogBasePath}/${rel.slug || rel.id}`}
                                />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </LandingPageContainer>
    );
}
