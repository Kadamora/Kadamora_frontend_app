import { useMemo, useRef, useState } from 'react';
import {
    FiCheck,
    FiChevronLeft,
    FiChevronRight,
    FiImage,
    FiPaperclip,
    FiPlay,
    FiRefreshCw,
} from 'react-icons/fi';
import Modal from '@shared/components/Modal/Modal';
import {
    useGetMyMediaQuery,
    type UploadedMediaItem,
    type UploadedMediaType,
} from '@shared/api/upload.api';
import { showErrorToast } from '@shared/components/Toast/Toast';
import {
    MAX_IMAGE_FILE_SIZE_BYTES,
    MAX_IMAGE_FILE_SIZE_MB,
    filterOversizedImages,
    formatFileSize,
    formatMediaDuration,
} from '@shared/utils/mediaValidation';

export interface MediaLibraryModalProps {
    isOpen: boolean;
    onClose: () => void;
    /** Modal heading (defaults based on mediaType). */
    title?: string;
    /** Lock the library to images only, videos only, or omit to allow both. */
    mediaType?: UploadedMediaType;
    /** Allow selecting multiple items at once (e.g. Photo Gallery). */
    multiple?: boolean;
    /** Maximum number of items selectable in one pick (multi-select mode). */
    maxSelect?: number;
    /** File input accept attribute for "Add files from Computer". */
    accept?: string;
    /** URLs already in use that cannot be selected again (e.g. cover photo in gallery). */
    excludeUrls?: string[];
    /** Maximum allowed size for a single local image (defaults to 3MB). */
    maxImageSizeBytes?: number;
    /** Called when user picks previously uploaded media from GET /upload/mine. */
    onSelectExisting?: (items: UploadedMediaItem[]) => void;
    /** Called when user adds local files from their computer/phone. */
    onSelectLocalFiles: (files: File[]) => void;
}

const LIBRARY_PAGE_SIZE = 18;

export default function MediaLibraryModal({
    isOpen,
    onClose,
    title,
    mediaType,
    multiple = false,
    maxSelect,
    accept = 'image/png,image/jpeg,image/webp',
    excludeUrls = [],
    maxImageSizeBytes = MAX_IMAGE_FILE_SIZE_BYTES,
    onSelectExisting,
    onSelectLocalFiles,
}: MediaLibraryModalProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [page, setPage] = useState(1);
    const [activeFilter, setActiveFilter] = useState<'all' | UploadedMediaType>(
        mediaType ?? 'all',
    );
    const [selectedMap, setSelectedMap] = useState<Record<string, UploadedMediaItem>>({});
    const [sizeError, setSizeError] = useState<string | null>(null);

    const queryType: UploadedMediaType | undefined =
        mediaType ?? (activeFilter === 'all' ? undefined : activeFilter);

    const { data: mediaResponse, isLoading, isFetching, isError, refetch } =
        useGetMyMediaQuery(
            { type: queryType, page, limit: LIBRARY_PAGE_SIZE },
            { skip: !isOpen },
        );

    const excludedSet = useMemo(() => new Set(excludeUrls), [excludeUrls]);
    const mediaItems = useMemo(() => mediaResponse?.data ?? [], [mediaResponse?.data]);
    const pagination = mediaResponse?.pagination;
    const selectedItems = useMemo(() => Object.values(selectedMap), [selectedMap]);

    const handleClose = () => {
        setSelectedMap({});
        setSizeError(null);
        onClose();
    };

    const handleToggleItem = (item: UploadedMediaItem) => {
        if (excludedSet.has(item.url)) return;
        setSizeError(null);

        if (!multiple) {
            setSelectedMap((prev) => (prev[item.id] ? {} : { [item.id]: item }));
            return;
        }

        setSelectedMap((prev) => {
            if (prev[item.id]) {
                const next = { ...prev };
                delete next[item.id];
                return next;
            }
            if (maxSelect !== undefined && Object.keys(prev).length >= maxSelect) {
                showErrorToast(
                    'Selection Limit Reached',
                    `You can select up to ${maxSelect} item${maxSelect === 1 ? '' : 's'} here.`,
                );
                return prev;
            }
            return { ...prev, [item.id]: item };
        });
    };

    const handleConfirmExisting = () => {
        if (selectedItems.length === 0) return;
        onSelectExisting?.(selectedItems);
        handleClose();
    };

    const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const picked = Array.from(e.target.files ?? []);
        e.target.value = '';
        if (picked.length === 0) return;

        const { validFiles, oversizedFiles } = filterOversizedImages(
            picked,
            maxImageSizeBytes,
        );

        if (oversizedFiles.length > 0) {
            const names = oversizedFiles.map((f) => f.name).join(', ');
            const msg = `Image${oversizedFiles.length > 1 ? 's' : ''} too large (${names}). Maximum allowed image size is ${MAX_IMAGE_FILE_SIZE_MB}MB.`;
            setSizeError(msg);
            showErrorToast('Image Size Exceeded', msg);
        } else {
            setSizeError(null);
        }

        if (validFiles.length > 0) {
            onSelectLocalFiles(multiple ? validFiles : [validFiles[0]]);
            handleClose();
        }
    };

    const modalTitle =
        title ??
        (mediaType === 'video'
            ? 'Select or Upload Video'
            : mediaType === 'image'
                ? 'Select or Upload Image'
                : 'Select or Upload Media');

    const emptyLabel =
        queryType === 'video'
            ? 'No previously uploaded videos yet'
            : queryType === 'image'
                ? 'No previously uploaded images yet'
                : 'No previously uploaded media yet';

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title={modalTitle}
            maxWidth="max-w-[620px]"
        >
            <div className="space-y-4">
                {/* Filter pills when both images and videos are allowed */}
                {!mediaType && (
                    <div className="flex items-center gap-2">
                        {(
                            [
                                { key: 'all', label: 'All Media' },
                                { key: 'image', label: 'Images' },
                                { key: 'video', label: 'Videos' },
                            ] as const
                        ).map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => {
                                    setActiveFilter(tab.key);
                                    setPage(1);
                                }}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                                    activeFilter === tab.key
                                        ? 'bg-[#002E62] text-white border-[#002E62]'
                                        : 'bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#002E62]/40'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                )}

                {/* Previously Uploaded Media — 3-Column Grid */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-semibold text-[#52525B]">
                            Your previously uploaded {queryType === 'video' ? 'videos' : queryType === 'image' ? 'images' : 'files'}
                        </p>
                        {pagination && pagination.total > 0 && (
                            <span className="text-[11px] text-[#71717A]">
                                {pagination.total} file{pagination.total !== 1 ? 's' : ''}
                            </span>
                        )}
                    </div>

                    {isLoading ? (
                        <div className="grid grid-cols-3 gap-3">
                            {Array.from({ length: 6 }, (_, idx) => (
                                <div
                                    key={idx}
                                    className="aspect-[4/3] rounded-xl bg-slate-100 border border-[#E4E4E7] animate-pulse"
                                />
                            ))}
                        </div>
                    ) : isError ? (
                        <div className="rounded-xl border border-red-200 bg-red-50/70 px-4 py-6 text-center space-y-2">
                            <p className="text-xs sm:text-sm font-medium text-red-700">
                                Unable to load your uploaded media right now.
                            </p>
                            <button
                                type="button"
                                onClick={() => refetch()}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                                <FiRefreshCw className="h-3.5 w-3.5" />
                                Retry
                            </button>
                        </div>
                    ) : mediaItems.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#E0DEF7] bg-[#F7F7FD] px-4 py-8 text-center flex flex-col items-center justify-center gap-1.5">
                            <FiImage className="h-6 w-6 text-[#94A3B8]" />
                            <p className="text-xs sm:text-sm font-medium text-[#52525B]">
                                {emptyLabel}
                            </p>
                            <p className="text-[11px] text-[#71717A]">
                                Choose files from your computer or phone below to get started.
                            </p>
                        </div>
                    ) : (
                        <div
                            className={`grid grid-cols-3 gap-3 max-h-[310px] overflow-y-auto pr-1 transition-opacity ${
                                isFetching ? 'opacity-65' : 'opacity-100'
                            }`}
                        >
                            {mediaItems.map((item) => {
                                const isSelected = Boolean(selectedMap[item.id]);
                                const isExcluded = excludedSet.has(item.url);
                                const durationLabel = formatMediaDuration(item.duration);
                                const sizeLabel = formatFileSize(item.bytes);

                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        disabled={isExcluded}
                                        onClick={() => handleToggleItem(item)}
                                        className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 bg-slate-100 text-left group transition-all ${
                                            isExcluded
                                                ? 'border-slate-200 opacity-50 cursor-not-allowed'
                                                : isSelected
                                                    ? 'border-[#359F6A] ring-2 ring-[#359F6A]/25 cursor-pointer'
                                                    : 'border-[#E4E4E7] hover:border-[#002E62]/50 cursor-pointer'
                                        }`}
                                    >
                                        {item.type === 'video' ? (
                                            <div className="relative w-full h-full bg-slate-900">
                                                <video
                                                    src={item.url}
                                                    muted
                                                    playsInline
                                                    preload="metadata"
                                                    className="w-full h-full object-cover"
                                                />
                                                <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
                                                    <span className="h-8 w-8 rounded-full bg-white/90 text-[#002E62] flex items-center justify-center shadow-xs">
                                                        <FiPlay className="h-3.5 w-3.5 ml-0.5" />
                                                    </span>
                                                </span>
                                                {durationLabel && (
                                                    <span className="pointer-events-none absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/75 text-white text-[10px] font-medium">
                                                        {durationLabel}
                                                    </span>
                                                )}
                                            </div>
                                        ) : (
                                            <img
                                                src={item.url}
                                                alt={item.originalFilename || 'Uploaded media'}
                                                loading="lazy"
                                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                        )}

                                        {/* Selection check badge */}
                                        {isSelected && (
                                            <span className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-[#359F6A] text-white flex items-center justify-center shadow-sm">
                                                <FiCheck className="h-3.5 w-3.5 stroke-[2.8]" />
                                            </span>
                                        )}

                                        {/* Already-used indicator */}
                                        {isExcluded && (
                                            <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-semibold">
                                                In use
                                            </span>
                                        )}

                                        {/* Hover filename/size caption */}
                                        {(item.originalFilename || sizeLabel) && !isExcluded && (
                                            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-2 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <p className="text-[10px] text-white font-medium truncate">
                                                    {item.originalFilename || 'Media file'}
                                                </p>
                                                {sizeLabel && (
                                                    <p className="text-[9px] text-white/80">
                                                        {sizeLabel}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {/* Library pagination */}
                    {pagination && pagination.totalPages > 1 && (
                        <div className="flex items-center justify-between pt-3 text-xs text-[#52525B]">
                            <span>
                                Page {pagination.page} of {pagination.totalPages}
                            </span>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={page <= 1 || isFetching}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="p-1.5 rounded-lg border border-[#E4E4E7] hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                                    aria-label="Previous page"
                                >
                                    <FiChevronLeft className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    type="button"
                                    disabled={page >= pagination.totalPages || isFetching}
                                    onClick={() => setPage((p) => p + 1)}
                                    className="p-1.5 rounded-lg border border-[#E4E4E7] hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                                    aria-label="Next page"
                                >
                                    <FiChevronRight className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Confirm existing selection bar */}
                {selectedItems.length > 0 && onSelectExisting && (
                    <div className="flex items-center justify-between gap-3 rounded-xl bg-[#EDF9F1] border border-[#BBF7D0] px-4 py-2.5 animate-fade-in">
                        <span className="text-xs sm:text-sm font-semibold text-[#002E62]">
                            {selectedItems.length} item{selectedItems.length !== 1 ? 's' : ''} selected
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setSelectedMap({})}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#52525B] hover:text-[#002E62] cursor-pointer"
                            >
                                Clear
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmExisting}
                                className="px-4 py-1.5 rounded-lg bg-[#002E62] hover:bg-[#072440] text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                                Use Selected
                            </button>
                        </div>
                    </div>
                )}

                {/* 3MB Image Size Error Alert */}
                {sizeError && (
                    <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                    >
                        {sizeError}
                    </div>
                )}

                {/* Divider */}
                <div className="relative flex items-center py-0.5">
                    <div className="flex-1 border-t border-[#E4E4E7]" />
                    <span className="px-3 text-[11px] font-medium text-[#94A3B8] uppercase">
                        or
                    </span>
                    <div className="flex-1 border-t border-[#E4E4E7]" />
                </div>

                {/* Bottom Full-Width "Add files from Computer" Bar (matching sketch) */}
                <div className="space-y-1.5">
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#F0F5FF] hover:border-[#002E62]/50 text-[#002E62] text-sm font-semibold transition-colors cursor-pointer"
                    >
                        <FiPaperclip className="h-4 w-4 shrink-0" />
                        <span>Add files from Computer</span>
                    </button>
                    {mediaType !== 'video' && (
                        <p className="text-[11px] text-center text-[#71717A]">
                            Maximum image size: {MAX_IMAGE_FILE_SIZE_MB}MB per image
                        </p>
                    )}
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept={accept}
                    multiple={multiple}
                    onChange={handleLocalFileChange}
                    className="hidden"
                />
            </div>
        </Modal>
    );
}
