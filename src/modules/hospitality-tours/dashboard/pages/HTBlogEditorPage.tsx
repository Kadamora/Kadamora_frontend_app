import { useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import {
    FiArrowLeft,
    FiCalendar,
    FiCheckCircle,
    FiClock,
    FiEye,
    FiImage,
    FiLink2,
    FiList,
    FiMapPin,
    FiTrash2,
    FiUploadCloud,
    FiX,
} from 'react-icons/fi';
import { useAppSelector } from '@store/hooks';
import { useBreadcrumbs } from '@shared/context/BreadcrumbContext';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import { useHTBlogs } from '../../hooks/useHTBlogs';
import {
    HT_BLOG_CATEGORIES,
    type HTBlogStatus,
    type HTBlogVisibility,
} from '../../types/blogs.types';
import {
    countStoryWords,
    estimateReadMinutes,
    formatBlogDate,
} from '../../data/htBlogsData';
import BlogStatusBadge from '../../components/blogs/BlogStatusBadge';
import BlogChecklistCard from '../../components/blogs/BlogChecklistCard';
import BlogDeleteModal from '../../components/blogs/BlogDeleteModal';

function getDefaultScheduleDate(): string {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function formatPreviewSchedule(dateStr: string, timeStr: string): string {
    if (!dateStr) return 'Select date & time';
    const [y, m, d] = dateStr.split('-').map(Number);
    const parsed = new Date(y, (m || 1) - 1, d || 1);
    const datePart = parsed.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });
    const [hRaw, minRaw] = (timeStr || '09:00').split(':');
    const h = Number(hRaw) || 9;
    const min = (minRaw || '00').padStart(2, '0');
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `Goes live ${datePart} at ${hour12}:${min} ${suffix} (WAT)`;
}

export default function HTBlogEditorPage() {
    const { blogId } = useParams<{ blogId?: string }>();
    const navigate = useNavigate();
    const user = useAppSelector((s) => s.auth.user);
    const { getBlogById, createBlog, updateBlog, deleteBlog } = useHTBlogs();

    const existingBlog = blogId ? getBlogById(blogId) : undefined;
    const isEditMode = Boolean(blogId && existingBlog);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const storyTextareaRef = useRef<HTMLTextAreaElement>(null);

    const [coverImage, setCoverImage] = useState<string>(existingBlog?.coverImage || '');
    const [title, setTitle] = useState<string>(existingBlog?.title || '');
    const [category, setCategory] = useState<string>(existingBlog?.category || '');
    const [location, setLocation] = useState<string>(existingBlog?.location || '');
    const [summary, setSummary] = useState<string>(existingBlog?.summary || '');
    const [body, setBody] = useState<string>(existingBlog?.body || '');
    const [tags, setTags] = useState<string[]>(existingBlog?.tags || []);
    const [tagInput, setTagInput] = useState('');

    const [publishMode, setPublishMode] = useState<'now' | 'schedule'>(
        existingBlog?.status === 'scheduled' ? 'schedule' : 'now',
    );
    const [scheduleDate, setScheduleDate] = useState<string>(() => {
        if (existingBlog?.scheduledAt) {
            return existingBlog.scheduledAt.slice(0, 10);
        }
        return getDefaultScheduleDate();
    });
    const [scheduleTime, setScheduleTime] = useState<string>(() => {
        if (existingBlog?.scheduledAt) {
            const d = new Date(existingBlog.scheduledAt);
            return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        }
        return '09:00';
    });
    const [visibility, setVisibility] = useState<HTBlogVisibility>(
        existingBlog?.visibility || 'public',
    );
    const [blockFormat, setBlockFormat] = useState<'paragraph' | 'heading'>('paragraph');
    const [isDragging, setIsDragging] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [saveIndicator, setSaveIndicator] = useState<string>(
        isEditMode ? 'All changes saved' : 'Not saved yet',
    );

    useBreadcrumbs(
        useMemo(
            () => [
                { label: 'Blog', path: '/hospitality-tours/dashboard/blog' },
                { label: isEditMode ? 'Edit blog' : 'Create blog' },
            ],
            [isEditMode],
        ),
    );

    const wordCount = useMemo(() => countStoryWords(body), [body]);
    const readMinutes = useMemo(() => estimateReadMinutes(body), [body]);

    const checklistItems = useMemo(
        () => [
            { id: 'cover', label: 'Add a cover image', done: Boolean(coverImage) },
            { id: 'title', label: 'Write a clear title', done: title.trim().length >= 5 },
            { id: 'words', label: '300+ words in your story', done: wordCount >= 300 },
            { id: 'category', label: 'Pick a category', done: Boolean(category) },
            { id: 'tags', label: 'Add at least 2 tags', done: tags.length >= 2 },
        ],
        [coverImage, title, wordCount, category, tags.length],
    );

    const currentStatusBadge: HTBlogStatus = isEditMode
        ? existingBlog!.status
        : publishMode === 'schedule'
          ? 'scheduled'
          : 'draft';

    const handleCoverFile = (file?: File | null) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showErrorToast('Invalid file', 'Please choose a JPG or PNG image.');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            showErrorToast('Image too large', 'Cover image must be under 10 MB.');
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setCoverImage(reader.result);
                setSaveIndicator('Unsaved changes');
            }
        };
        reader.readAsDataURL(file);
    };

    const insertFormatting = (prefix: string, suffix = '', placeholder = '') => {
        const el = storyTextareaRef.current;
        if (!el) {
            setBody((prev) => `${prev}${prefix}${placeholder}${suffix}`);
            return;
        }
        const start = el.selectionStart;
        const end = el.selectionEnd;
        const selected = body.slice(start, end) || placeholder;
        const nextText = `${body.slice(0, start)}${prefix}${selected}${suffix}${body.slice(end)}`;
        setBody(nextText);
        setSaveIndicator('Unsaved changes');
        requestAnimationFrame(() => {
            el.focus();
            const cursorPos = start + prefix.length + selected.length;
            el.setSelectionRange(cursorPos, cursorPos);
        });
    };

    const handleAddTag = () => {
        const clean = tagInput.trim().replace(/^#/, '');
        if (!clean) return;
        if (!tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
            setTags((prev) => [...prev, clean]);
            setSaveIndicator('Unsaved changes');
        }
        setTagInput('');
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setTags((prev) => prev.filter((t) => t !== tagToRemove));
        setSaveIndicator('Unsaved changes');
    };

    const buildScheduledIso = (): string => {
        const [y, m, d] = scheduleDate.split('-').map(Number);
        const [h, min] = scheduleTime.split(':').map(Number);
        return new Date(y, (m || 1) - 1, d || 1, h || 9, min || 0).toISOString();
    };

    const authorName =
        [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() ||
        existingBlog?.authorName ||
        'Kadamora Host';

    const saveStory = (targetStatus: HTBlogStatus) => {
        if (!title.trim()) {
            showErrorToast('Title required', 'Please give your story a title before saving.');
            return;
        }
        if (targetStatus !== 'draft' && !category) {
            showErrorToast('Category required', 'Please select a category for your story.');
            return;
        }
        if (targetStatus !== 'draft' && !body.trim()) {
            showErrorToast('Story required', 'Write your story content before publishing.');
            return;
        }

        const payload = {
            title,
            summary: summary.trim() || body.trim().slice(0, 140),
            category: category || 'Festivals',
            location,
            coverImage: coverImage || '/assets/images/ht_hero_slide_1.jpg',
            body,
            tags,
            status: targetStatus,
            visibility,
            scheduledAt: targetStatus === 'scheduled' ? buildScheduledIso() : undefined,
            authorName,
        };

        if (isEditMode && existingBlog) {
            updateBlog(existingBlog.id, payload);
            showSuccessToast(
                targetStatus === 'draft'
                    ? 'Draft saved'
                    : targetStatus === 'scheduled'
                      ? 'Story scheduled'
                      : 'Story updated',
                `"${title.trim()}" has been saved.`,
            );
        } else {
            createBlog(payload);
            showSuccessToast(
                targetStatus === 'draft'
                    ? 'Draft saved'
                    : targetStatus === 'scheduled'
                      ? 'Story scheduled'
                      : 'Story published',
                `"${title.trim()}" is now ${targetStatus}.`,
            );
        }

        navigate('/hospitality-tours/dashboard/blog');
    };

    const handlePrimarySubmit = () => {
        const status: HTBlogStatus = publishMode === 'schedule' ? 'scheduled' : 'published';
        saveStory(status);
    };

    const handlePreview = () => {
        if (isEditMode && existingBlog) {
            navigate(`/hospitality-tours/blogs/${existingBlog.slug || existingBlog.id}`);
            return;
        }
        if (!title.trim()) {
            showErrorToast('Nothing to preview', 'Add a title first to preview your story.');
            return;
        }
        const previewPost = {
            id: 'preview-story',
            slug: 'preview-story',
            title: title.trim(),
            summary: summary.trim() || body.trim().slice(0, 140),
            category: category || 'Festivals',
            location,
            coverImage: coverImage || '/assets/images/ht_hero_slide_1.jpg',
            body: body.trim() || 'Start writing your story to see it here.',
            tags,
            status: 'draft' as const,
            visibility,
            authorName,
            authorRole: 'Hospitality Partner',
            authorBio:
                'Verified Kadamora Hospitality & Tours partner sharing travel tips, event guides and stories.',
            authorInitials: authorName.slice(0, 2).toUpperCase(),
            publishedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            views: 0,
            likes: 0,
            helpfulYes: 0,
            helpfulNo: 0,
            comments: [],
        };
        navigate('/hospitality-tours/blogs/preview-story', {
            state: { previewStory: previewPost },
        });
    };

    const handleDeleteConfirm = () => {
        if (!existingBlog) return;
        deleteBlog(existingBlog.id);
        showSuccessToast('Story deleted', `"${existingBlog.title}" has been removed.`);
        setDeleteModalOpen(false);
        navigate('/hospitality-tours/dashboard/blog');
    };

    const primaryCtaLabel = isEditMode
        ? publishMode === 'schedule'
            ? 'Schedule story'
            : 'Update story'
        : publishMode === 'schedule'
          ? 'Schedule story'
          : 'Publish story';

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fade-in">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigate('/hospitality-tours/dashboard/blog')}
                        aria-label="Back to all stories"
                        className="h-9 w-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-[#002E62] inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <FiArrowLeft className="h-4 w-4" />
                    </button>
                    <div>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#002E62] leading-tight">
                            {isEditMode ? 'Edit blog' : 'Create blog'}
                        </h2>
                        <p className="text-xs text-[#64748B]">
                            {isEditMode
                                ? 'Update your published story'
                                : 'Write a new story for your business'}
                        </p>
                    </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16A34A]">
                    <FiCheckCircle className="h-3.5 w-3.5" />
                    <span>{saveIndicator}</span>
                </span>
            </div>

            {/* Main 2-Column Layout (Images 3 & 4) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Main Editor Surface */}
                <div className="lg:col-span-8 bg-white border border-[#E4E4E7] rounded-2xl p-5 sm:p-7 shadow-2xs space-y-6">
                    {/* Cover Image Uploader / Preview */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => handleCoverFile(e.target.files?.[0])}
                    />

                    {coverImage ? (
                        <div className="relative w-full h-56 sm:h-72 rounded-xl overflow-hidden bg-slate-100 group">
                            <img
                                src={coverImage}
                                alt="Story cover"
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute top-3 left-3 flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 hover:bg-white text-xs font-semibold text-[#002E62] shadow-sm transition-colors cursor-pointer"
                                >
                                    <FiUploadCloud className="h-3.5 w-3.5" />
                                    <span>Change cover</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setCoverImage('');
                                        setSaveIndicator('Unsaved changes');
                                    }}
                                    className="px-3 py-1.5 rounded-full bg-white/95 hover:bg-white text-xs font-semibold text-[#E11D48] shadow-sm transition-colors cursor-pointer"
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div
                            role="button"
                            tabIndex={0}
                            onClick={() => fileInputRef.current?.click()}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    fileInputRef.current?.click();
                                }
                            }}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setIsDragging(false);
                                handleCoverFile(e.dataTransfer.files?.[0]);
                            }}
                            className={`w-full rounded-xl border-2 border-dashed py-12 px-6 text-center transition-colors cursor-pointer ${
                                isDragging
                                    ? 'border-[#00A63E] bg-[#ECFDF5]'
                                    : 'border-[#BBF7D0] bg-[#F4FBF7] hover:border-[#359F6A]'
                            }`}
                        >
                            <div className="mx-auto h-11 w-11 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mb-3">
                                <FiUploadCloud className="h-5 w-5" />
                            </div>
                            <p className="text-xs sm:text-sm font-semibold text-[#002E62]">
                                Drag &amp; drop a cover image or{' '}
                                <span className="text-[#16A34A] underline">browse</span>
                            </p>
                            <p className="text-[11px] text-[#64748B] mt-1">
                                JPG or PNG, at least 1600 × 900 px · up to 10 MB
                            </p>
                        </div>
                    )}

                    {/* Title */}
                    <div className="space-y-1.5 border-b border-slate-100 pb-4">
                        <label
                            htmlFor="blog-title"
                            className="block text-xs font-semibold text-[#002E62]"
                        >
                            Title
                        </label>
                        <input
                            id="blog-title"
                            type="text"
                            value={title}
                            onChange={(e) => {
                                setTitle(e.target.value);
                                setSaveIndicator('Unsaved changes');
                            }}
                            placeholder="Give your story a title"
                            className="w-full text-xl sm:text-2xl font-extrabold text-[#002E62] placeholder:text-slate-300 bg-transparent outline-none"
                        />
                    </div>

                    {/* Category + Location */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label
                                htmlFor="blog-category"
                                className="block text-xs font-semibold text-[#002E62]"
                            >
                                Category
                            </label>
                            <select
                                id="blog-category"
                                value={category}
                                onChange={(e) => {
                                    setCategory(e.target.value);
                                    setSaveIndicator('Unsaved changes');
                                }}
                                className="w-full h-11 rounded-lg border border-[#E4E4E7] bg-[#F8FAFC] px-3.5 text-xs sm:text-sm text-[#091E42] outline-none focus:border-[#002E62] focus:bg-white cursor-pointer"
                            >
                                <option value="">Select a category</option>
                                {HT_BLOG_CATEGORIES.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="blog-location"
                                className="block text-xs font-semibold text-[#002E62]"
                            >
                                Location (optional)
                            </label>
                            <div className="relative">
                                <FiMapPin className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    id="blog-location"
                                    type="text"
                                    value={location}
                                    onChange={(e) => {
                                        setLocation(e.target.value);
                                        setSaveIndicator('Unsaved changes');
                                    }}
                                    placeholder="e.g. Ijebu-Ode, Ogun State"
                                    className="w-full h-11 rounded-lg border border-[#E4E4E7] bg-[#F8FAFC] pl-10 pr-3.5 text-xs sm:text-sm text-[#091E42] placeholder:text-slate-400 outline-none focus:border-[#002E62] focus:bg-white"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Short Summary */}
                    <div className="space-y-1.5">
                        <label
                            htmlFor="blog-summary"
                            className="block text-xs font-semibold text-[#002E62]"
                        >
                            Short summary
                        </label>
                        <input
                            id="blog-summary"
                            type="text"
                            value={summary}
                            onChange={(e) => {
                                setSummary(e.target.value);
                                setSaveIndicator('Unsaved changes');
                            }}
                            placeholder="Write one or two sentences that appear on your story card"
                            className="w-full h-11 rounded-lg border border-[#E4E4E7] bg-[#F8FAFC] px-3.5 text-xs sm:text-sm text-[#091E42] placeholder:text-slate-400 outline-none focus:border-[#002E62] focus:bg-white"
                        />
                    </div>

                    {/* Story Rich Toolbar & Body */}
                    <div className="space-y-1.5">
                        <label
                            htmlFor="blog-story-body"
                            className="block text-xs font-semibold text-[#002E62]"
                        >
                            Story
                        </label>

                        <div className="rounded-xl border border-[#E4E4E7] overflow-hidden focus-within:border-[#002E62] transition-colors">
                            {/* Toolbar */}
                            <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-[#F8FAFC] border-b border-[#E4E4E7] text-xs text-[#475569]">
                                <select
                                    aria-label="Text style"
                                    value={blockFormat}
                                    onChange={(e) => {
                                        const val = e.target.value as 'paragraph' | 'heading';
                                        setBlockFormat(val);
                                        if (val === 'heading') {
                                            insertFormatting('\n## ', '\n', 'Section Heading');
                                        }
                                    }}
                                    className="h-7 rounded-md border border-slate-200 bg-white px-2 text-xs font-medium text-[#091E42] outline-none cursor-pointer"
                                >
                                    <option value="paragraph">Paragraph</option>
                                    <option value="heading">Heading</option>
                                </select>

                                <span className="h-4 w-px bg-slate-200 mx-1" />

                                <button
                                    type="button"
                                    onClick={() => insertFormatting('**', '**', 'bold text')}
                                    className="h-7 w-7 rounded hover:bg-slate-200/70 font-bold cursor-pointer"
                                    title="Bold"
                                >
                                    B
                                </button>
                                <button
                                    type="button"
                                    onClick={() => insertFormatting('*', '*', 'italic text')}
                                    className="h-7 w-7 rounded hover:bg-slate-200/70 italic font-serif cursor-pointer"
                                    title="Italic"
                                >
                                    I
                                </button>
                                <button
                                    type="button"
                                    onClick={() => insertFormatting('__', '__', 'underlined')}
                                    className="h-7 w-7 rounded hover:bg-slate-200/70 underline cursor-pointer"
                                    title="Underline"
                                >
                                    U
                                </button>

                                <span className="h-4 w-px bg-slate-200 mx-1" />

                                <button
                                    type="button"
                                    onClick={() => insertFormatting('\n- ', '', 'List item')}
                                    className="h-7 w-7 rounded hover:bg-slate-200/70 inline-flex items-center justify-center cursor-pointer"
                                    title="Bullet list"
                                >
                                    <FiList className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => insertFormatting('[', '](https://)', 'Link text')}
                                    className="h-7 w-7 rounded hover:bg-slate-200/70 inline-flex items-center justify-center cursor-pointer"
                                    title="Insert link"
                                >
                                    <FiLink2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        insertFormatting(
                                            '\n![Photo caption](',
                                            ')\n',
                                            '/assets/images/ht_hero_slide_2.png',
                                        )
                                    }
                                    className="h-7 px-2 rounded hover:bg-slate-200/70 inline-flex items-center gap-1 font-medium cursor-pointer"
                                    title="Insert image"
                                >
                                    <FiImage className="h-3.5 w-3.5" />
                                    <span>Image</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        insertFormatting('\n> ', '\n', 'Highlight quote from your story')
                                    }
                                    className="h-7 px-2 rounded hover:bg-slate-200/70 inline-flex items-center gap-1 font-medium cursor-pointer"
                                    title="Insert quote"
                                >
                                    <span>“ Quote</span>
                                </button>
                            </div>

                            <textarea
                                ref={storyTextareaRef}
                                id="blog-story-body"
                                rows={12}
                                value={body}
                                onChange={(e) => {
                                    setBody(e.target.value);
                                    setSaveIndicator('Unsaved changes');
                                }}
                                placeholder="Tell your story... Share tips, photos and what made the trip special. Use ## for section headings and > for pull quotes."
                                className="w-full p-4 text-xs sm:text-sm text-[#091E42] placeholder:text-slate-400 leading-relaxed outline-none resize-y bg-white"
                            />
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1">
                            <span>
                                {wordCount.toLocaleString('en-US')} word
                                {wordCount === 1 ? '' : 's'}
                                {wordCount > 0 ? ` · ${readMinutes} min read` : ''}
                            </span>
                            <span className="text-[#16A34A]">{saveIndicator}</span>
                        </div>
                    </div>

                    {/* Tags */}
                    <div className="space-y-1.5">
                        <label
                            htmlFor="blog-tags"
                            className="block text-xs font-semibold text-[#002E62]"
                        >
                            Tags
                        </label>
                        <div className="min-h-11 rounded-lg border border-[#E4E4E7] bg-[#F8FAFC] px-3 py-2 flex flex-wrap items-center gap-2 focus-within:border-[#002E62] focus-within:bg-white">
                            {tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium text-[#002E62]"
                                >
                                    <span>#{tag}</span>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveTag(tag)}
                                        aria-label={`Remove tag ${tag}`}
                                        className="text-slate-400 hover:text-red-500 cursor-pointer"
                                    >
                                        <FiX className="h-3 w-3" />
                                    </button>
                                </span>
                            ))}
                            <input
                                id="blog-tags"
                                type="text"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ',') {
                                        e.preventDefault();
                                        handleAddTag();
                                    }
                                }}
                                onBlur={handleAddTag}
                                placeholder="Add a tag and press Enter"
                                className="flex-1 min-w-[140px] bg-transparent text-xs sm:text-sm text-[#091E42] placeholder:text-slate-400 outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Right Sidebar: Publish Settings + Checklist + Writing Tips */}
                <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
                    {/* Publish Card */}
                    <div className="bg-white border border-[#E4E4E7] rounded-2xl p-5 shadow-2xs space-y-5">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-bold text-[#002E62]">Publish</h3>
                            <BlogStatusBadge status={currentStatusBadge} />
                        </div>

                        {/* WHEN Toggle */}
                        <div className="space-y-3">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                                WHEN
                            </p>
                            <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F1F5F9]">
                                <button
                                    type="button"
                                    onClick={() => setPublishMode('now')}
                                    className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                        publishMode === 'now'
                                            ? 'bg-white text-[#002E62] shadow-xs'
                                            : 'text-[#64748B] hover:text-[#002E62]'
                                    }`}
                                >
                                    Publish now
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPublishMode('schedule')}
                                    className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                        publishMode === 'schedule'
                                            ? 'bg-white text-[#002E62] shadow-xs'
                                            : 'text-[#64748B] hover:text-[#002E62]'
                                    }`}
                                >
                                    Schedule
                                </button>
                            </div>

                            {publishMode === 'schedule' ? (
                                <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div className="space-y-1">
                                            <label
                                                htmlFor="blog-schedule-date"
                                                className="block text-[11px] font-semibold text-[#002E62]"
                                            >
                                                Date
                                            </label>
                                            <input
                                                id="blog-schedule-date"
                                                type="date"
                                                value={scheduleDate}
                                                onChange={(e) => setScheduleDate(e.target.value)}
                                                className="w-full h-9 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 text-xs text-[#091E42] outline-none focus:border-[#002E62]"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label
                                                htmlFor="blog-schedule-time"
                                                className="block text-[11px] font-semibold text-[#002E62]"
                                            >
                                                Time
                                            </label>
                                            <input
                                                id="blog-schedule-time"
                                                type="time"
                                                value={scheduleTime}
                                                onChange={(e) => setScheduleTime(e.target.value)}
                                                className="w-full h-9 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 text-xs text-[#091E42] outline-none focus:border-[#002E62]"
                                            />
                                        </div>
                                    </div>

                                    <div className="rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-2 flex items-center gap-2 text-[11px] font-medium text-[#1D4ED8]">
                                        <FiClock className="h-3.5 w-3.5 shrink-0" />
                                        <span>
                                            {formatPreviewSchedule(scheduleDate, scheduleTime)}
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                isEditMode &&
                                existingBlog && (
                                    <div className="space-y-2 pt-1 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[#64748B]">Published</span>
                                            <span className="font-semibold text-[#002E62]">
                                                {existingBlog.publishedAt
                                                    ? formatBlogDate(existingBlog.publishedAt)
                                                    : 'Not yet published'}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-[#64748B]">Last updated</span>
                                            <span className="font-semibold text-[#002E62]">
                                                {formatBlogDate(existingBlog.updatedAt)}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-[#64748B]">Views</span>
                                            <span className="font-semibold text-[#002E62]">
                                                {existingBlog.views.toLocaleString('en-US')}
                                            </span>
                                        </div>
                                    </div>
                                )
                            )}
                        </div>

                        {/* VISIBILITY Radio Cards */}
                        <div className="space-y-2.5">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                                VISIBILITY
                            </p>

                            <button
                                type="button"
                                onClick={() => setVisibility('public')}
                                className={`w-full !justify-start text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                                    visibility === 'public'
                                        ? 'border-[#359F6A] bg-[#F2FBF6]'
                                        : 'border-slate-200 bg-white hover:border-slate-300'
                                }`}
                            >
                                <span
                                    className={`mt-0.5 h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                        visibility === 'public'
                                            ? 'border-[#16A34A]'
                                            : 'border-slate-300'
                                    }`}
                                >
                                    {visibility === 'public' && (
                                        <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                                    )}
                                </span>
                                <div>
                                    <p className="text-xs font-bold text-[#002E62]">Public</p>
                                    <p className="text-[11px] text-[#64748B]">
                                        Anyone on Kadamora can read it
                                    </p>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setVisibility('private')}
                                className={`w-full !justify-start text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                                    visibility === 'private'
                                        ? 'border-[#359F6A] bg-[#F2FBF6]'
                                        : 'border-slate-200 bg-white hover:border-slate-300'
                                }`}
                            >
                                <span
                                    className={`mt-0.5 h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                        visibility === 'private'
                                            ? 'border-[#16A34A]'
                                            : 'border-slate-300'
                                    }`}
                                >
                                    {visibility === 'private' && (
                                        <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                                    )}
                                </span>
                                <div>
                                    <p className="text-xs font-bold text-[#002E62]">Only me</p>
                                    <p className="text-[11px] text-[#64748B]">
                                        Keep it private for now
                                    </p>
                                </div>
                            </button>
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-2.5 pt-1">
                            <button
                                type="button"
                                onClick={handlePrimarySubmit}
                                className="w-full py-2.5 px-4 rounded-xl bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                            >
                                {publishMode === 'schedule' ? (
                                    <FiCalendar className="h-4 w-4" />
                                ) : (
                                    <FiCheckCircle className="h-4 w-4" />
                                )}
                                <span>{primaryCtaLabel}</span>
                            </button>

                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => saveStory('draft')}
                                    className="py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#002E62] transition-colors cursor-pointer"
                                >
                                    Save draft
                                </button>
                                <button
                                    type="button"
                                    onClick={handlePreview}
                                    className="py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#002E62] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                >
                                    <FiEye className="h-3.5 w-3.5" />
                                    <span>Preview</span>
                                </button>
                            </div>

                            {isEditMode && (
                                <button
                                    type="button"
                                    onClick={() => setDeleteModalOpen(true)}
                                    className="w-full pt-2 text-xs font-semibold text-[#E11D48] hover:underline inline-flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                    <FiTrash2 className="h-3.5 w-3.5" />
                                    <span>Delete story</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Story Checklist Card */}
                    <BlogChecklistCard items={checklistItems} />

                    {/* Writing Tips Card */}
                    <div className="rounded-2xl bg-[#102A56] text-white p-5 space-y-2 shadow-xs">
                        <h3 className="text-sm font-bold">Writing tips</h3>
                        <p className="text-xs text-white/85 leading-relaxed">
                            Share first-hand experiences, add real photos and include practical
                            details like prices, dates and how to get there. Stories that follow our
                            community guidelines get featured on the Kadamora Blog.
                        </p>
                    </div>
                </aside>
            </div>

            <BlogDeleteModal
                isOpen={deleteModalOpen}
                storyTitle={existingBlog?.title || title}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={handleDeleteConfirm}
            />
        </div>
    );
}
