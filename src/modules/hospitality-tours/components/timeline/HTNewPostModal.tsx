import React, { useEffect, useMemo, useRef, useState } from 'react';
import Modal from '@shared/components/Modal/Modal';
import Input from '@shared/components/Forms/Input';
import Select from '@shared/components/Forms/Select';
import Label from '@shared/components/Forms/Label';
import RichTextEditor from '@shared/components/Forms/RichTextEditor';
import MediaUploadGrid, { type MediaPreviewItem } from '@shared/components/Forms/MediaUploadGrid';
import {
    useUploadFilesMutation,
    useUploadVideoMutation,
    type UploadedMediaItem,
} from '@shared/api/upload.api';
import {
    MAX_IMAGE_FILE_SIZE_BYTES,
    MAX_IMAGE_FILE_SIZE_MB,
    filterOversizedImages,
} from '@shared/utils/mediaValidation';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';
import {
    useCreateTimelinePostMutation,
    useGetTimelineModulesQuery,
} from '../../api/timeline.api';
import type { HospitalityTimelinePost } from '../../types/timeline.types';
import { extractApiErrorMessage } from '../../utils/businessValidation';
import { isValidYouTubeUrl, stripHtmlToPlainText } from '../../utils/timelineHelpers';

export interface HTNewPostModalProps {
    isOpen: boolean;
    onClose: () => void;
    onPostCreated?: (post: HospitalityTimelinePost) => void;
}

interface QueuedMediaFile {
    file?: File;
    remoteUrl?: string;
    name: string;
    previewUrl: string;
    type: 'image' | 'video';
}

const revokeBlobUrl = (url: string | null | undefined) => {
    if (url && url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
    }
};

const ACCEPTED_MEDIA_TYPES =
    'image/png,image/jpeg,image/webp,video/mp4,video/quicktime,video/webm';
const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ALLOWED_VIDEO_MIMES = new Set(['video/mp4', 'video/quicktime', 'video/webm']);
const MAX_MEDIA_ITEMS = 10;
const LETTERS_REGEX = /[A-Za-z]/;
const HTML_TAG_REGEX = /<[^>]+>/;

function extractUploadedUrls(response: unknown): string[] {
    if (!response || typeof response !== 'object') return [];
    const r = response as {
        data?: { urls?: string[]; url?: string };
        urls?: string[];
        url?: string;
    };
    if (Array.isArray(r.data?.urls)) return r.data.urls;
    if (typeof r.data?.url === 'string') return [r.data.url];
    if (Array.isArray(r.urls)) return r.urls;
    if (typeof r.url === 'string') return [r.url];
    return [];
}

export default function HTNewPostModal({
    isOpen,
    onClose,
    onPostCreated,
}: HTNewPostModalProps) {
    const [title, setTitle] = useState('');
    const [module, setModule] = useState('');
    const [content, setContent] = useState('');
    const [youtubeUrl, setYoutubeUrl] = useState('');
    const [queuedMedia, setQueuedMedia] = useState<QueuedMediaFile[]>([]);
    const [formError, setFormError] = useState<string | null>(null);
    const [uploadStatus, setUploadStatus] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { data: modulesResponse, isLoading: isLoadingModules } = useGetTimelineModulesQuery(
        undefined,
        { skip: !isOpen },
    );

    const [uploadFiles] = useUploadFilesMutation();
    const [uploadVideo] = useUploadVideoMutation();
    const [createTimelinePost] = useCreateTimelinePostMutation();

    const moduleOptions = useMemo(() => {
        const list = modulesResponse?.data ?? [];
        return list.map((m) => ({ value: m.value, label: m.label }));
    }, [modulesResponse?.data]);

    const queuedMediaRef = useRef<QueuedMediaFile[]>(queuedMedia);
    useEffect(() => {
        queuedMediaRef.current = queuedMedia;
    }, [queuedMedia]);

    // Revoke preview object URLs on unmount to avoid memory leaks
    useEffect(() => {
        return () => {
            queuedMediaRef.current.forEach((item) => revokeBlobUrl(item.previewUrl));
        };
    }, []);

    const resetForm = () => {
        queuedMedia.forEach((item) => revokeBlobUrl(item.previewUrl));
        setTitle('');
        setModule('');
        setContent('');
        setYoutubeUrl('');
        setQueuedMedia([]);
        setFormError(null);
        setUploadStatus(null);
    };

    const handleClose = () => {
        if (isSubmitting) return;
        setFormError(null);
        onClose();
    };

    const handleAddFiles = (files: File[]) => {
        setFormError(null);
        const remainingSlots = MAX_MEDIA_ITEMS - queuedMedia.length;
        if (remainingSlots <= 0) {
            setFormError(`You can attach up to ${MAX_MEDIA_ITEMS} media items per post.`);
            return;
        }

        const { validFiles, oversizedFiles } = filterOversizedImages(
            files,
            MAX_IMAGE_FILE_SIZE_BYTES,
        );

        const nextItems: QueuedMediaFile[] = [];
        const rejectedNames: string[] = [];

        for (const file of validFiles.slice(0, remainingSlots)) {
            const mime = file.type.toLowerCase();
            if (ALLOWED_IMAGE_MIMES.has(mime)) {
                nextItems.push({
                    file,
                    name: file.name,
                    previewUrl: URL.createObjectURL(file),
                    type: 'image',
                });
            } else if (ALLOWED_VIDEO_MIMES.has(mime)) {
                nextItems.push({
                    file,
                    name: file.name,
                    previewUrl: URL.createObjectURL(file),
                    type: 'video',
                });
            } else {
                rejectedNames.push(file.name);
            }
        }

        const errors: string[] = [];
        if (oversizedFiles.length > 0) {
            errors.push(
                `${oversizedFiles.map((f) => f.name).join(', ')} exceed${oversizedFiles.length === 1 ? 's' : ''} the ${MAX_IMAGE_FILE_SIZE_MB}MB maximum image size.`,
            );
        }
        if (rejectedNames.length > 0) {
            errors.push(
                `Unsupported file format (${rejectedNames.join(', ')}). Allowed: PNG, JPG, WebP, MP4, MOV, or WebM.`,
            );
        }
        if (errors.length > 0) {
            setFormError(errors.join(' '));
        }

        if (nextItems.length > 0) {
            setQueuedMedia((prev) => [...prev, ...nextItems]);
        }
    };

    const handleSelectExisting = (items: UploadedMediaItem[]) => {
        setFormError(null);
        setQueuedMedia((prev) => {
            const remainingSlots = MAX_MEDIA_ITEMS - prev.length;
            if (remainingSlots <= 0) {
                setFormError(`You can attach up to ${MAX_MEDIA_ITEMS} media items per post.`);
                return prev;
            }

            const existingUrls = new Set(
                prev.map((m) => m.remoteUrl ?? m.previewUrl).filter(Boolean),
            );
            const additions: QueuedMediaFile[] = [];

            for (const item of items) {
                if (additions.length >= remainingSlots) break;
                if (!item.url || existingUrls.has(item.url)) continue;
                existingUrls.add(item.url);
                additions.push({
                    remoteUrl: item.url,
                    name: item.originalFilename || 'Library media',
                    previewUrl: item.url,
                    type: item.type === 'video' ? 'video' : 'image',
                });
            }

            return additions.length > 0 ? [...prev, ...additions] : prev;
        });
    };

    const handleRemoveMedia = (index: number) => {
        setQueuedMedia((prev) => {
            const target = prev[index];
            if (target) revokeBlobUrl(target.previewUrl);
            return prev.filter((_, i) => i !== index);
        });
    };

    const handleReorderMedia = (fromIndex: number, toIndex: number) => {
        setQueuedMedia((prev) => {
            const next = [...prev];
            const [moved] = next.splice(fromIndex, 1);
            if (!moved) return prev;
            next.splice(toIndex, 0, moved);
            return next;
        });
    };

    const previewItems: MediaPreviewItem[] = useMemo(
        () =>
            queuedMedia.map((item) => ({
                url: item.previewUrl,
                type: item.type,
                name: item.name,
            })),
        [queuedMedia],
    );

    const existingRemoteUrls = useMemo(
        () =>
            queuedMedia
                .map((item) => item.remoteUrl)
                .filter((u): u is string => Boolean(u)),
        [queuedMedia],
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        const trimmedTitle = title.trim();
        const plainContent = stripHtmlToPlainText(content);
        const trimmedYoutube = youtubeUrl.trim();

        // Client-side validation matching POST /api/v1/hospitality/timeline contract
        if (trimmedTitle.length < 3 || trimmedTitle.length > 150) {
            setFormError('Title must be between 3 and 150 characters.');
            return;
        }
        if (HTML_TAG_REGEX.test(trimmedTitle) || !LETTERS_REGEX.test(trimmedTitle)) {
            setFormError('Title must be plain text and contain letters.');
            return;
        }
        if (!module) {
            setFormError('Please select a post module.');
            return;
        }
        if (plainContent.length < 10 || plainContent.length > 5000) {
            setFormError('Content must contain between 10 and 5,000 visible characters.');
            return;
        }
        if (!LETTERS_REGEX.test(plainContent)) {
            setFormError('Content must contain letters.');
            return;
        }
        if (trimmedYoutube && !isValidYouTubeUrl(trimmedYoutube)) {
            setFormError('Please enter a valid YouTube video URL (watch, youtu.be, shorts, live, or embed).');
            return;
        }
        if (queuedMedia.length === 0 && !trimmedYoutube) {
            setFormError('Add at least one photo or video, or provide a YouTube link.');
            return;
        }

        setIsSubmitting(true);
        try {
            const orderedMediaUrls: string[] = new Array(queuedMedia.length).fill('');

            // Reuse already-uploaded library URLs directly without re-uploading
            queuedMedia.forEach((item, idx) => {
                if (item.remoteUrl) {
                    orderedMediaUrls[idx] = item.remoteUrl;
                }
            });

            // Upload new local images in a single batch if present, preserving exact display indices
            const imageEntries = queuedMedia
                .map((item, idx) => ({ item, idx }))
                .filter((entry): entry is { item: QueuedMediaFile & { file: File }; idx: number } =>
                    entry.item.type === 'image' && Boolean(entry.item.file),
                );

            if (imageEntries.length > 0) {
                setUploadStatus(`Uploading ${imageEntries.length} photo(s)...`);
                const imgFormData = new FormData();
                imageEntries.forEach(({ item }) => imgFormData.append('files', item.file));
                const imgRes = await uploadFiles(imgFormData).unwrap();
                const urls = extractUploadedUrls(imgRes);

                if (urls.length < imageEntries.length) {
                    throw new Error('Some photos failed to upload. Please try again.');
                }
                imageEntries.forEach(({ idx }, urlIdx) => {
                    orderedMediaUrls[idx] = urls[urlIdx];
                });
            }

            // Upload new local videos via POST /api/v1/upload/video, preserving exact display indices
            const videoEntries = queuedMedia
                .map((item, idx) => ({ item, idx }))
                .filter((entry): entry is { item: QueuedMediaFile & { file: File }; idx: number } =>
                    entry.item.type === 'video' && Boolean(entry.item.file),
                );

            for (let i = 0; i < videoEntries.length; i += 1) {
                const { item, idx } = videoEntries[i];
                setUploadStatus(`Uploading video ${i + 1} of ${videoEntries.length}...`);
                const vidFormData = new FormData();
                vidFormData.append('files', item.file);
                const vidRes = await uploadVideo(vidFormData).unwrap();
                const vidUrl = extractUploadedUrls(vidRes)[0];
                if (!vidUrl) {
                    throw new Error(`Failed to upload video "${item.file.name}".`);
                }
                orderedMediaUrls[idx] = vidUrl;
            }

            const finalMediaUrls = orderedMediaUrls.filter(Boolean);

            setUploadStatus('Publishing post...');
            const response = await createTimelinePost({
                title: trimmedTitle,
                module,
                content,
                ...(finalMediaUrls.length > 0 ? { mediaUrls: finalMediaUrls } : {}),
                ...(trimmedYoutube ? { youtubeUrl: trimmedYoutube } : {}),
            }).unwrap();

            showSuccessToast(
                'Post Published',
                response.message || 'Your timeline post has been published successfully.',
            );

            resetForm();
            onPostCreated?.(response.data);
            onClose();
        } catch (err) {
            const message = extractApiErrorMessage(
                err,
                'Failed to publish timeline post. Please check your inputs.',
            );
            setFormError(message);
            showErrorToast('Publish Failed', message);
        } finally {
            setIsSubmitting(false);
            setUploadStatus(null);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title="New Post"
            maxWidth="max-w-xl"
            closeOnBackdropClick={!isSubmitting}
            closeOnEscape={!isSubmitting}
            className="max-h-[90vh] flex flex-col overflow-hidden"
        >
            <form
                onSubmit={handleSubmit}
                className="overflow-y-auto max-h-[75vh] pr-1 space-y-5 hide-scrollbar"
            >
                {formError && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm text-red-700"
                    >
                        {formError}
                    </div>
                )}

                {/* Title */}
                <div className="space-y-1.5">
                    <Label htmlFor="timeline-post-title" required>
                        Title
                    </Label>
                    <Input
                        id="timeline-post-title"
                        placeholder="Enter post title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        minLength={3}
                        maxLength={150}
                        disabled={isSubmitting}
                        required
                    />
                </div>

                {/* Module Select */}
                <div className="space-y-1.5">
                    <Label htmlFor="timeline-post-module" required>
                        Module
                    </Label>
                    <Select
                        id="timeline-post-module"
                        placeholder={isLoadingModules ? 'Loading modules...' : 'Select post module'}
                        value={module}
                        options={moduleOptions}
                        onChange={setModule}
                        disabled={isLoadingModules || isSubmitting}
                        required
                    />
                </div>

                {/* Rich Text Content */}
                <RichTextEditor
                    label="Content"
                    placeholder="Write your story or event update here (10–5,000 characters)..."
                    value={content}
                    onChange={setContent}
                    rows={4}
                    required
                />

                {/* Upload Media Grid (Photos & Videos, Drag to Reorder) */}
                <MediaUploadGrid
                    label="Upload Media (Photos / Videos)"
                    mediaItems={previewItems}
                    onAddFiles={handleAddFiles}
                    onSelectExisting={handleSelectExisting}
                    onRemoveImage={handleRemoveMedia}
                    onReorder={handleReorderMedia}
                    enableMediaLibrary
                    excludeUrls={existingRemoteUrls}
                    accept={ACCEPTED_MEDIA_TYPES}
                    dropzoneLabel="Select from library or upload photos & videos (up to 10)"
                    dropzoneSubtitle={`PNG, JPG, WebP up to ${MAX_IMAGE_FILE_SIZE_MB}MB each, or MP4, MOV, WebM`}
                    addTileLabel="Add Media"
                    maxFiles={MAX_MEDIA_ITEMS}
                    helperText="· Drag items to rearrange their order. The first item will appear as the post thumbnail."
                />

                {/* Event Link (YouTube) */}
                <div className="space-y-1.5">
                    <Label htmlFor="timeline-post-youtube">Event Link (YouTube)</Label>
                    <Input
                        id="timeline-post-youtube"
                        placeholder="https://www.youtube.com/watch?v=..."
                        value={youtubeUrl}
                        onChange={(e) => setYoutubeUrl(e.target.value)}
                        disabled={isSubmitting}
                    />
                </div>

                {/* Submit Action */}
                <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isSubmitting}
                        className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-7 py-3 bg-[#002E62] hover:bg-[#072440] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer shadow-2xs disabled:opacity-60 inline-flex items-center gap-2"
                    >
                        {isSubmitting && (
                            <span className="h-4 w-4 rounded-full border-2 border-white/60 border-t-white animate-spin" />
                        )}
                        <span>{uploadStatus || (isSubmitting ? 'Posting...' : 'Add Post')}</span>
                    </button>
                </div>
            </form>
        </Modal>
    );
}
