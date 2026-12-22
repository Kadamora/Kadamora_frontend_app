import { useEffect, useMemo, useRef, useState } from 'react';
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
    FiLoader,
    FiMapPin,
    FiTrash2,
    FiUploadCloud,
    FiX,
} from 'react-icons/fi';
import { useAppSelector } from '@store/hooks';
import { useUploadFilesMutation } from '@shared/api/upload.api';
import { useBreadcrumbs } from '@shared/context/BreadcrumbContext';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import { validateCoverPhotoSource } from '@shared/utils/mediaValidation';
import {
    useCreateHospitalityBlogMutation,
    useDeleteHospitalityBlogMutation,
    useGetHospitalityBlogByIdQuery,
    useGetHospitalityBlogCategoriesQuery,
    useUpdateHospitalityBlogMutation,
} from '../../api/blogs.api';
import {
    HT_BLOG_CATEGORY_OPTIONS,
    type CreateHospitalityBlogDto,
    type HTBlogStatus,
    type HTBlogVisibility,
    type HospitalityBlogCategorySlug,
} from '../../types/blogs.types';
import { formatBlogDate } from '../../data/htBlogsData';
import {
    blogHtmlToEditorText,
    buildWatIsoDateTime,
    countEditorWords,
    editorTextToBlogHtml,
    extractApiErrorMessage,
    getInitials,
    parseIsoToWatParts,
} from '../../utils/blogMappers';
import BlogStatusBadge from '../../components/blogs/BlogStatusBadge';
import BlogChecklistCard from '../../components/blogs/BlogChecklistCard';
import BlogDeleteModal from '../../components/blogs/BlogDeleteModal';
import BlogDetailView from '../../components/blogs/BlogDetailView';
import { HT_NAV_LINKS } from '../../data/hospitalityLandingData';
import type { HTBlogPost } from '../../types/blogs.types';

interface EditorDraftSnapshot {
    coverImageUrl: string;
    title: string;
    category: HospitalityBlogCategorySlug | '';
    location: string;
    summary: string;
    body: string;
    tags: string[];
    publishMode: 'now' | 'schedule';
    scheduleDate: string;
    scheduleTime: string;
    emailWhenLive: boolean;
    visibility: HTBlogVisibility;
}

function getDraftStorageKey(blogId?: string): string {
    return `kadamora_ht_blog_editor_draft_${blogId || 'new'}`;
}

function readStoredDraft(blogId?: string): EditorDraftSnapshot | null {
    try {
        const raw = sessionStorage.getItem(getDraftStorageKey(blogId));
        if (!raw) return null;
        return JSON.parse(raw) as EditorDraftSnapshot;
    } catch {
        return null;
    }
}

function clearStoredDraft(blogId?: string): void {
    try {
        sessionStorage.removeItem(getDraftStorageKey(blogId));
    } catch {
        // Ignore storage errors
    }
}

const BLOG_COVER_MIN_WIDTH = 800;
const BLOG_COVER_MIN_HEIGHT = 400;
const BLOG_MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB backend limit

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
    const isEditMode = Boolean(blogId);
    const navigate = useNavigate();
    const user = useAppSelector((s) => s.auth.user);

    const { data: categoriesRes } = useGetHospitalityBlogCategoriesQuery();
    const {
        data: existingBlogRes,
        isLoading: isBlogLoading,
        isError: isBlogError,
    } = useGetHospitalityBlogByIdQuery(blogId || '', { skip: !blogId });

    const existingBlog = existingBlogRes?.data;

    const [createBlog, { isLoading: isCreating }] = useCreateHospitalityBlogMutation();
    const [updateBlog, { isLoading: isUpdating }] = useUpdateHospitalityBlogMutation();
    const [deleteBlog] = useDeleteHospitalityBlogMutation();
    const [uploadFiles] = useUploadFilesMutation();

    const fileInputRef = useRef<HTMLInputElement>(null);
    const inlineImageInputRef = useRef<HTMLInputElement>(null);
    const storyTextareaRef = useRef<HTMLTextAreaElement>(null);
    const hydratedBlogIdRef = useRef<string | null>(null);

    const initialStoredDraft = useMemo(() => (isEditMode ? null : readStoredDraft(blogId)), [isEditMode, blogId]);

    const [coverImageUrl, setCoverImageUrl] = useState<string>(initialStoredDraft?.coverImageUrl || '');
    const [isUploadingCover, setIsUploadingCover] = useState(false);
    const [isUploadingInlineImage, setIsUploadingInlineImage] = useState(false);

    const [title, setTitle] = useState<string>(initialStoredDraft?.title || '');
    const [category, setCategory] = useState<HospitalityBlogCategorySlug | ''>(
        initialStoredDraft?.category || '',
    );
    const [location, setLocation] = useState<string>(initialStoredDraft?.location || '');
    const [summary, setSummary] = useState<string>(initialStoredDraft?.summary || '');
    const [body, setBody] = useState<string>(initialStoredDraft?.body || '');
    const [tags, setTags] = useState<string[]>(initialStoredDraft?.tags || []);
    const [tagInput, setTagInput] = useState('');

    const [publishMode, setPublishMode] = useState<'now' | 'schedule'>(
        initialStoredDraft?.publishMode || 'now',
    );
    const [scheduleDate, setScheduleDate] = useState<string>(
        () => initialStoredDraft?.scheduleDate || getDefaultScheduleDate(),
    );
    const [scheduleTime, setScheduleTime] = useState<string>(
        initialStoredDraft?.scheduleTime || '09:00',
    );
    const [emailWhenLive, setEmailWhenLive] = useState<boolean>(
        initialStoredDraft?.emailWhenLive ?? true,
    );
    const [visibility, setVisibility] = useState<HTBlogVisibility>(
        initialStoredDraft?.visibility || 'public',
    );
    const [blockFormat, setBlockFormat] = useState<'paragraph' | 'heading'>('paragraph');
    const [isDragging, setIsDragging] = useState(false);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [saveIndicator, setSaveIndicator] = useState<string>(
        isEditMode
            ? 'Loading story...'
            : initialStoredDraft
              ? 'Draft restored'
              : 'Not saved yet',
    );

    const isSubmitting = isCreating || isUpdating;

    // Persist unsaved work in sessionStorage so accidental refreshes never wipe progress
    useEffect(() => {
        if (isEditMode && !hydratedBlogIdRef.current) return;
        const hasAnyContent = Boolean(
            coverImageUrl || title.trim() || summary.trim() || body.trim() || tags.length > 0,
        );
        if (!hasAnyContent) return;
        try {
            const snapshot: EditorDraftSnapshot = {
                coverImageUrl,
                title,
                category,
                location,
                summary,
                body,
                tags,
                publishMode,
                scheduleDate,
                scheduleTime,
                emailWhenLive,
                visibility,
            };
            sessionStorage.setItem(getDraftStorageKey(blogId), JSON.stringify(snapshot));
        } catch {
            // Ignore quota/storage errors
        }
    }, [
        blogId,
        isEditMode,
        coverImageUrl,
        title,
        category,
        location,
        summary,
        body,
        tags,
        publishMode,
        scheduleDate,
        scheduleTime,
        emailWhenLive,
        visibility,
    ]);

    // Allow Escape key to close the in-editor preview overlay
    useEffect(() => {
        if (!isPreviewOpen) return undefined;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsPreviewOpen(false);
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isPreviewOpen]);

    // Hydrate form from fetched blog in edit mode
    useEffect(() => {
        if (!existingBlog || hydratedBlogIdRef.current === existingBlog.id) return;
        hydratedBlogIdRef.current = existingBlog.id;

        setCoverImageUrl(existingBlog.coverImageUrl || '');
        setTitle(existingBlog.title || '');
        setCategory(existingBlog.category?.slug || '');
        setLocation(existingBlog.location || '');
        setSummary(existingBlog.summary || '');
        setBody(blogHtmlToEditorText(existingBlog.content));
        setTags(existingBlog.tags || []);
        setVisibility(existingBlog.visibility || 'public');
        setEmailWhenLive(existingBlog.emailWhenLive ?? true);

        if (existingBlog.status === 'scheduled') {
            setPublishMode('schedule');
            const watParts = parseIsoToWatParts(existingBlog.publishAt);
            if (watParts) {
                setScheduleDate(watParts.date);
                setScheduleTime(watParts.time);
            }
        } else {
            setPublishMode('now');
        }
        setSaveIndicator('All changes saved');
    }, [existingBlog]);

    useBreadcrumbs(
        useMemo(
            () => [
                { label: 'Blog', path: '/hospitality-tours/dashboard/blog' },
                { label: isEditMode ? 'Edit blog' : 'Create blog' },
            ],
            [isEditMode],
        ),
    );

    const categoryOptions = useMemo(() => {
        if (categoriesRes?.data && categoriesRes.data.length > 0) {
            return categoriesRes.data.map((c) => ({
                slug: c.slug,
                name: c.name,
                fullName: c.fullName,
            }));
        }
        return HT_BLOG_CATEGORY_OPTIONS;
    }, [categoriesRes]);

    const wordCount = useMemo(() => countEditorWords(body), [body]);
    const readMinutes = useMemo(() => Math.max(1, Math.round(wordCount / 200)), [wordCount]);

    const checklistItems = useMemo(
        () => [
            { id: 'cover', label: 'Add a cover image', done: Boolean(coverImageUrl) },
            { id: 'title', label: 'Write a clear title', done: title.trim().length >= 5 },
            { id: 'words', label: '300+ words in your story', done: wordCount >= 300 },
            { id: 'category', label: 'Pick a category', done: Boolean(category) },
            { id: 'tags', label: 'Add at least 2 tags', done: tags.length >= 2 },
        ],
        [coverImageUrl, title, wordCount, category, tags.length],
    );

    const currentStatusBadge: HTBlogStatus = existingBlog?.status
        ? existingBlog.status
        : publishMode === 'schedule'
          ? 'scheduled'
          : 'draft';

    const uploadSingleImage = async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append('files', file);
        const res = await uploadFiles(formData).unwrap();
        const url = res?.data?.urls?.[0] || res?.data?.files?.[0]?.url || '';
        if (!url) {
            throw new Error('Image upload did not return a URL.');
        }
        return url;
    };

    const handleCoverFile = async (file?: File | null) => {
        if (!file) return;
        if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
            showErrorToast('Invalid format', 'Cover image must be a JPG or PNG file.');
            return;
        }
        if (file.size > BLOG_MAX_IMAGE_BYTES) {
            showErrorToast('Image too large', 'Cover image must be 5 MB or smaller.');
            return;
        }

        const validation = await validateCoverPhotoSource(
            file,
            BLOG_COVER_MIN_WIDTH,
            BLOG_COVER_MIN_HEIGHT,
        );
        if (!validation.valid) {
            showErrorToast(
                'Invalid cover photo',
                validation.error ||
                    `Cover photo must be landscape and at least ${BLOG_COVER_MIN_WIDTH}×${BLOG_COVER_MIN_HEIGHT} pixels.`,
            );
            return;
        }

        setIsUploadingCover(true);
        try {
            const uploadedUrl = await uploadSingleImage(file);
            setCoverImageUrl(uploadedUrl);
            setSaveIndicator('Unsaved changes');
            showSuccessToast('Cover uploaded', 'Your story cover image is ready.');
        } catch (err) {
            showErrorToast(
                'Upload failed',
                extractApiErrorMessage(err, 'Could not upload cover image. Please try again.'),
            );
        } finally {
            setIsUploadingCover(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleInlineImageFile = async (file?: File | null) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showErrorToast('Invalid file', 'Please choose a JPG, PNG, or WebP image.');
            return;
        }
        if (file.size > BLOG_MAX_IMAGE_BYTES) {
            showErrorToast('Image too large', 'Inline images must be 5 MB or smaller.');
            return;
        }

        setIsUploadingInlineImage(true);
        try {
            const uploadedUrl = await uploadSingleImage(file);
            const caption = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') || 'Photo';
            insertFormatting(`\n![${caption}](`, ')\n', uploadedUrl);
            showSuccessToast('Image inserted', 'Your photo has been uploaded and added to the story.');
        } catch (err) {
            showErrorToast(
                'Upload failed',
                extractApiErrorMessage(err, 'Could not upload inline image. Please try again.'),
            );
        } finally {
            setIsUploadingInlineImage(false);
            if (inlineImageInputRef.current) inlineImageInputRef.current.value = '';
        }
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
        if (clean.length < 2 || clean.length > 30) {
            showErrorToast('Invalid tag', 'Each tag must be between 2 and 30 characters.');
            return;
        }
        if (tags.length >= 10) {
            showErrorToast('Tag limit reached', 'You can add up to 10 tags per story.');
            return;
        }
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

    const authorName =
        [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() ||
        existingBlog?.author?.name ||
        'Kadamora Host';

    const saveStory = async (targetStatus: HTBlogStatus) => {
        const cleanTitle = title.trim();
        if (cleanTitle.length < 5 || cleanTitle.length > 150 || !/[A-Za-z]/.test(cleanTitle)) {
            showErrorToast(
                'Invalid title',
                'Title must be 5–150 characters and contain letters.',
            );
            return;
        }

        const cleanSummary = summary.trim();
        if (cleanSummary.length > 300) {
            showErrorToast('Summary too long', 'Short summary cannot exceed 300 characters.');
            return;
        }

        const cleanLocation = location.trim();
        if (cleanLocation.length > 150) {
            showErrorToast('Location too long', 'Location cannot exceed 150 characters.');
            return;
        }

        const htmlContent = editorTextToBlogHtml(body);

        if (targetStatus !== 'draft') {
            if (!coverImageUrl) {
                showErrorToast(
                    'Cover image required',
                    'Please upload a landscape cover image (min 800×400) before publishing or scheduling.',
                );
                return;
            }
            if (!category) {
                showErrorToast('Category required', 'Please select a category for your story.');
                return;
            }
            if (!cleanSummary) {
                showErrorToast(
                    'Summary required',
                    'Please add a short summary (1–2 sentences) before publishing or scheduling.',
                );
                return;
            }
            if (!htmlContent) {
                showErrorToast('Story required', 'Write your story content before publishing.');
                return;
            }
        }

        let publishAtWat: string | undefined;
        if (targetStatus === 'scheduled') {
            if (!scheduleDate) {
                showErrorToast('Schedule date required', 'Please choose a publish date.');
                return;
            }
            publishAtWat = buildWatIsoDateTime(scheduleDate, scheduleTime);
            const scheduledMs = new Date(publishAtWat).getTime();
            if (Number.isNaN(scheduledMs) || scheduledMs <= Date.now() + 60_000) {
                showErrorToast(
                    'Invalid schedule time',
                    'Scheduled time must be at least 1 minute in the future (WAT).',
                );
                return;
            }
        }

        const dto: CreateHospitalityBlogDto = {
            title: cleanTitle,
            category: category || null,
            location: cleanLocation || null,
            summary: cleanSummary || null,
            content: htmlContent || null,
            coverImageUrl: coverImageUrl || null,
            tags,
            visibility,
            status: targetStatus,
            ...(targetStatus === 'scheduled'
                ? { publishAt: publishAtWat, emailWhenLive }
                : { emailWhenLive: false }),
        };

        try {
            if (isEditMode && existingBlog) {
                await updateBlog({ id: existingBlog.id, body: dto }).unwrap();
                showSuccessToast(
                    targetStatus === 'draft'
                        ? 'Draft saved'
                        : targetStatus === 'scheduled'
                          ? 'Story scheduled'
                          : 'Story updated',
                    `"${cleanTitle}" has been saved.`,
                );
            } else {
                await createBlog(dto).unwrap();
                showSuccessToast(
                    targetStatus === 'draft'
                        ? 'Draft saved'
                        : targetStatus === 'scheduled'
                          ? 'Story scheduled'
                          : 'Story published',
                    `"${cleanTitle}" is now ${targetStatus}.`,
                );
            }
            setSaveIndicator('All changes saved');
            clearStoredDraft(blogId);
            navigate('/hospitality-tours/dashboard/blog');
        } catch (err) {
            showErrorToast(
                'Save failed',
                extractApiErrorMessage(err, 'Could not save your story. Please check your inputs.'),
            );
        }
    };

    const handlePrimarySubmit = () => {
        const status: HTBlogStatus = publishMode === 'schedule' ? 'scheduled' : 'published';
        void saveStory(status);
    };

    const previewStory = useMemo<HTBlogPost>(() => {
        const selectedCategoryLabel =
            categoryOptions.find((c) => c.slug === category)?.fullName || 'Travel Story';

        return {
            id: existingBlog?.id || 'preview-story',
            slug: existingBlog?.slug || 'preview-story',
            title: title.trim() || 'Untitled story',
            summary: summary.trim() || body.trim().slice(0, 140),
            category: selectedCategoryLabel,
            categorySlug: category || null,
            location: location.trim() || undefined,
            coverImage: coverImageUrl || '/assets/images/ht_hero_slide_1.jpg',
            body: body.trim() || 'Start writing your story to see it here.',
            contentHtml:
                editorTextToBlogHtml(body) || '<p>Start writing your story to see it here.</p>',
            tags,
            status: currentStatusBadge,
            visibility,
            authorName,
            authorRole: 'Hospitality Partner',
            authorBio:
                'Verified Kadamora Hospitality & Tours partner sharing travel tips, event guides and stories.',
            authorInitials: getInitials(authorName),
            isMine: true,
            publishedAt: existingBlog?.publishedAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            wordCount,
            readingMinutes: readMinutes,
            views: existingBlog?.viewsCount ?? 0,
            likes: existingBlog?.likesCount ?? 0,
            helpfulYes: existingBlog?.helpfulCount ?? 0,
            helpfulNo: existingBlog?.notHelpfulCount ?? 0,
            comments: [],
        };
    }, [
        categoryOptions,
        category,
        existingBlog,
        title,
        summary,
        body,
        location,
        coverImageUrl,
        tags,
        currentStatusBadge,
        visibility,
        authorName,
        wordCount,
        readMinutes,
    ]);

    const handlePreview = () => {
        if (!title.trim()) {
            showErrorToast('Nothing to preview', 'Add a title first to preview your story.');
            return;
        }
        setIsPreviewOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!existingBlog) return;
        try {
            await deleteBlog(existingBlog.id).unwrap();
            clearStoredDraft(blogId);
            showSuccessToast('Story deleted', `"${existingBlog.title}" has been removed.`);
            setDeleteModalOpen(false);
            navigate('/hospitality-tours/dashboard/blog');
        } catch (err) {
            showErrorToast(
                'Delete failed',
                extractApiErrorMessage(err, 'Could not delete this story.'),
            );
        }
    };

    const primaryCtaLabel = isSubmitting
        ? 'Saving...'
        : isEditMode
          ? publishMode === 'schedule'
              ? 'Schedule story'
              : 'Update story'
          : publishMode === 'schedule'
            ? 'Schedule story'
            : 'Publish story';

    if (isEditMode && isBlogLoading) {
        return (
            <div className="max-w-7xl mx-auto py-12 space-y-6 animate-pulse">
                <div className="h-8 w-48 bg-slate-200 rounded-lg" />
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8 h-[600px] bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                        <div className="h-56 bg-slate-200 rounded-xl" />
                        <div className="h-8 w-2/3 bg-slate-200 rounded" />
                        <div className="h-11 bg-slate-100 rounded-lg" />
                        <div className="h-44 bg-slate-100 rounded-xl" />
                    </div>
                    <div className="lg:col-span-4 h-80 bg-white border border-slate-200 rounded-2xl p-6" />
                </div>
            </div>
        );
    }

    if (isEditMode && (isBlogError || !existingBlog)) {
        return (
            <div className="max-w-xl mx-auto py-20 text-center space-y-4">
                <h2 className="text-xl font-bold text-[#002E62]">Story not found</h2>
                <p className="text-sm text-[#64748B]">
                    This story could not be loaded or you do not have permission to edit it.
                </p>
                <button
                    type="button"
                    onClick={() => navigate('/hospitality-tours/dashboard/blog')}
                    className="px-5 py-2.5 rounded-xl bg-[#002E62] text-white text-sm font-semibold hover:bg-[#072440] cursor-pointer"
                >
                    Back to Your Stories
                </button>
            </div>
        );
    }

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
                                ? 'Update your story details and publishing settings'
                                : 'Write a new story for your business'}
                        </p>
                    </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16A34A]">
                    <FiCheckCircle className="h-3.5 w-3.5" />
                    <span>{saveIndicator}</span>
                </span>
            </div>

            {/* Main 2-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Main Editor Surface */}
                <div className="lg:col-span-8 bg-white border border-[#E4E4E7] rounded-2xl p-5 sm:p-7 shadow-2xs space-y-6">
                    {/* Hidden File Inputs */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg"
                        className="hidden"
                        onChange={(e) => void handleCoverFile(e.target.files?.[0])}
                    />
                    <input
                        ref={inlineImageInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => void handleInlineImageFile(e.target.files?.[0])}
                    />

                    {/* Cover Image Uploader / Preview */}
                    {coverImageUrl ? (
                        <div className="relative w-full h-56 sm:h-72 rounded-xl overflow-hidden bg-slate-100 group">
                            <img
                                src={coverImageUrl}
                                alt="Story cover"
                                className="w-full h-full object-cover"
                            />
                            {isUploadingCover && (
                                <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center text-white text-xs font-semibold gap-2">
                                    <FiLoader className="h-4 w-4 animate-spin" />
                                    <span>Uploading cover...</span>
                                </div>
                            )}
                            <div className="absolute top-3 left-3 flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={isUploadingCover}
                                    onClick={() => fileInputRef.current?.click()}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 hover:bg-white text-xs font-semibold text-[#002E62] shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    <FiUploadCloud className="h-3.5 w-3.5" />
                                    <span>Change cover</span>
                                </button>
                                <button
                                    type="button"
                                    disabled={isUploadingCover}
                                    onClick={() => {
                                        setCoverImageUrl('');
                                        setSaveIndicator('Unsaved changes');
                                    }}
                                    className="px-3 py-1.5 rounded-full bg-white/95 hover:bg-white text-xs font-semibold text-[#E11D48] shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div
                            role="button"
                            tabIndex={0}
                            onClick={() => !isUploadingCover && fileInputRef.current?.click()}
                            onKeyDown={(e) => {
                                if ((e.key === 'Enter' || e.key === ' ') && !isUploadingCover) {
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
                                if (!isUploadingCover) {
                                    void handleCoverFile(e.dataTransfer.files?.[0]);
                                }
                            }}
                            className={`w-full rounded-xl border-2 border-dashed py-12 px-6 text-center transition-colors cursor-pointer ${
                                isDragging
                                    ? 'border-[#00A63E] bg-[#ECFDF5]'
                                    : 'border-[#BBF7D0] bg-[#F4FBF7] hover:border-[#359F6A]'
                            }`}
                        >
                            <div className="mx-auto h-11 w-11 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mb-3">
                                {isUploadingCover ? (
                                    <FiLoader className="h-5 w-5 animate-spin" />
                                ) : (
                                    <FiUploadCloud className="h-5 w-5" />
                                )}
                            </div>
                            <p className="text-xs sm:text-sm font-semibold text-[#002E62]">
                                {isUploadingCover ? (
                                    'Uploading cover image...'
                                ) : (
                                    <>
                                        Drag &amp; drop a cover image or{' '}
                                        <span className="text-[#16A34A] underline">browse</span>
                                    </>
                                )}
                            </p>
                            <p className="text-[11px] text-[#64748B] mt-1">
                                JPG or PNG, landscape at least 800 × 400 px (1600 × 900 recommended)
                                · up to 5 MB
                            </p>
                        </div>
                    )}

                    {/* Title */}
                    <div className="space-y-1.5 border-b border-slate-100 pb-4">
                        <div className="flex items-center justify-between">
                            <label
                                htmlFor="blog-title"
                                className="block text-xs font-semibold text-[#002E62]"
                            >
                                Title
                            </label>
                            <span className="text-[11px] text-[#94A3B8]">{title.length}/150</span>
                        </div>
                        <input
                            id="blog-title"
                            type="text"
                            maxLength={150}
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
                                    setCategory(e.target.value as HospitalityBlogCategorySlug | '');
                                    setSaveIndicator('Unsaved changes');
                                }}
                                className="w-full h-11 rounded-lg border border-[#E4E4E7] bg-[#F8FAFC] px-3.5 text-xs sm:text-sm text-[#091E42] outline-none focus:border-[#002E62] focus:bg-white cursor-pointer"
                            >
                                <option value="">Select a category</option>
                                {categoryOptions.map((cat) => (
                                    <option key={cat.slug} value={cat.slug}>
                                        {cat.fullName}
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
                                    maxLength={150}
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
                        <div className="flex items-center justify-between">
                            <label
                                htmlFor="blog-summary"
                                className="block text-xs font-semibold text-[#002E62]"
                            >
                                Short summary
                            </label>
                            <span className="text-[11px] text-[#94A3B8]">{summary.length}/300</span>
                        </div>
                        <input
                            id="blog-summary"
                            type="text"
                            maxLength={300}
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
                                    disabled={isUploadingInlineImage}
                                    onClick={() => inlineImageInputRef.current?.click()}
                                    className="h-7 px-2 rounded hover:bg-slate-200/70 inline-flex items-center gap-1 font-medium cursor-pointer disabled:opacity-50"
                                    title="Upload & insert image"
                                >
                                    {isUploadingInlineImage ? (
                                        <FiLoader className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                        <FiImage className="h-3.5 w-3.5" />
                                    )}
                                    <span>{isUploadingInlineImage ? 'Uploading...' : 'Image'}</span>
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
                        <div className="flex items-center justify-between">
                            <label
                                htmlFor="blog-tags"
                                className="block text-xs font-semibold text-[#002E62]"
                            >
                                Tags
                            </label>
                            <span className="text-[11px] text-[#94A3B8]">{tags.length}/10</span>
                        </div>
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
                                                Time (WAT)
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

                                    <label className="flex items-center justify-between gap-2 text-xs text-[#091E42] cursor-pointer pt-0.5">
                                        <span className="font-medium">Email me when it goes live</span>
                                        <input
                                            type="checkbox"
                                            checked={emailWhenLive}
                                            onChange={(e) => setEmailWhenLive(e.target.checked)}
                                            className="h-4 w-4 rounded accent-[#00A63E] cursor-pointer"
                                        />
                                    </label>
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
                                        {existingBlog.editedAt && (
                                            <div className="flex items-center justify-between">
                                                <span className="text-[#64748B]">Last updated</span>
                                                <span className="font-semibold text-[#002E62]">
                                                    {formatBlogDate(existingBlog.editedAt)}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex items-center justify-between">
                                            <span className="text-[#64748B]">Views</span>
                                            <span className="font-semibold text-[#002E62]">
                                                {(existingBlog.viewsCount ?? 0).toLocaleString(
                                                    'en-US',
                                                )}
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
                                disabled={isSubmitting || isUploadingCover}
                                onClick={handlePrimarySubmit}
                                className="w-full py-2.5 px-4 rounded-xl bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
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
                                    disabled={isSubmitting || isUploadingCover}
                                    onClick={() => void saveStory('draft')}
                                    className="py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#002E62] transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    Save draft
                                </button>
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={handlePreview}
                                    className="py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#002E62] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    <FiEye className="h-3.5 w-3.5" />
                                    <span>Preview</span>
                                </button>
                            </div>

                            {isEditMode && (
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() => setDeleteModalOpen(true)}
                                    className="w-full pt-2 text-xs font-semibold text-[#E11D48] hover:underline inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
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
                onConfirm={() => void handleDeleteConfirm()}
            />

            {/* Fullscreen In-Editor Preview Overlay (preserves all unsaved state) */}
            {isPreviewOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Blog preview"
                    className="fixed inset-0 z-50 bg-white overflow-y-auto animate-fade-in"
                >
                    <div className="sticky top-0 z-[60] bg-[#002E62] text-white border-b border-white/15 shadow-md">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <button
                                    type="button"
                                    onClick={() => setIsPreviewOpen(false)}
                                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white text-[#002E62] hover:bg-slate-100 text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0"
                                >
                                    <FiArrowLeft className="h-4 w-4" />
                                    <span>Back to Editor</span>
                                </button>
                                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-semibold text-[#4AE095] shrink-0">
                                    <FiEye className="h-3.5 w-3.5" />
                                    <span>Preview Mode</span>
                                </span>
                                <span className="hidden md:inline text-xs text-white/75 truncate">
                                    This is how your story will appear on the Kadamora Blog.
                                </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    disabled={isSubmitting || isUploadingCover}
                                    onClick={() => {
                                        setIsPreviewOpen(false);
                                        void saveStory('draft');
                                    }}
                                    className="px-3 py-1.5 rounded-lg border border-white/30 hover:bg-white/10 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    Save draft
                                </button>
                                <button
                                    type="button"
                                    disabled={isSubmitting || isUploadingCover}
                                    onClick={() => {
                                        setIsPreviewOpen(false);
                                        handlePrimarySubmit();
                                    }}
                                    className="px-3.5 py-1.5 rounded-lg bg-[#00A63E] hover:bg-[#008F35] text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    {primaryCtaLabel}
                                </button>
                            </div>
                        </div>
                    </div>

                    <BlogDetailView
                        story={previewStory}
                        relatedStories={[]}
                        popularStories={[]}
                        blogBasePath="/hospitality-tours/blogs"
                        navLinks={HT_NAV_LINKS}
                        isPreview
                    />
                </div>
            )}
        </div>
    );
}
