import React, { useRef, useState } from 'react';
import { FiX, FiPlus, FiPlay } from 'react-icons/fi';
import type { UploadedMediaItem, UploadedMediaType } from '@shared/api/upload.api';
import { showErrorToast } from '@shared/components/Toast/Toast';
import {
    MAX_IMAGE_FILE_SIZE_BYTES,
    MAX_IMAGE_FILE_SIZE_MB,
    filterOversizedImages,
} from '@shared/utils/mediaValidation';
import Label from './Label';
import FileDropzone from './FileDropzone';
import MediaLibraryModal from './MediaLibraryModal';

export interface MediaPreviewItem {
    url: string;
    type: 'image' | 'video';
    name?: string;
}

export interface MediaUploadGridProps {
    label?: string;
    previews?: string[];
    mediaItems?: MediaPreviewItem[];
    onAddFiles: (files: File[]) => void;
    onSelectExisting?: (items: UploadedMediaItem[]) => void;
    onRemoveImage: (index: number) => void;
    onReorder?: (fromIndex: number, toIndex: number) => void;
    enableMediaLibrary?: boolean;
    mediaLibraryType?: UploadedMediaType;
    excludeUrls?: string[];
    accept?: string;
    dropzoneLabel?: string;
    dropzoneSubtitle?: string;
    addTileLabel?: string;
    required?: boolean;
    helperText?: string;
    maxFiles?: number;
}

export default function MediaUploadGrid({
    label = 'Upload Media',
    previews = [],
    mediaItems,
    onAddFiles,
    onSelectExisting,
    onRemoveImage,
    onReorder,
    enableMediaLibrary = false,
    mediaLibraryType,
    excludeUrls = [],
    accept = 'image/*',
    dropzoneLabel,
    dropzoneSubtitle,
    addTileLabel = 'Add Media',
    required = false,
    helperText = '· You can rearrange the items by dragging them. The item in the first position will appear as the thumbnail.',
    maxFiles = 10,
}: MediaUploadGridProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

    const items: MediaPreviewItem[] =
        mediaItems ??
        previews.map((url) => ({
            url,
            type: 'image' as const,
        }));

    const remainingSlots = Math.max(0, maxFiles - items.length);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const rawFiles = Array.from(e.target.files);
            e.target.value = '';

            const { validFiles, oversizedFiles } = filterOversizedImages(
                rawFiles,
                MAX_IMAGE_FILE_SIZE_BYTES,
            );
            if (oversizedFiles.length > 0) {
                const names = oversizedFiles.map((f) => f.name).join(', ');
                showErrorToast(
                    'Image Size Exceeded',
                    `${names} exceed${oversizedFiles.length === 1 ? 's' : ''} the ${MAX_IMAGE_FILE_SIZE_MB}MB maximum image size.`,
                );
            }
            if (validFiles.length > 0) {
                onAddFiles(validFiles);
            }
        }
    };

    const handleDragStart = (index: number) => {
        if (!onReorder) return;
        setDraggedIndex(index);
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        if (!onReorder || draggedIndex === null) return;
        e.preventDefault();
        if (dragOverIndex !== index) {
            setDragOverIndex(index);
        }
    };

    const handleDrop = (e: React.DragEvent, targetIndex: number) => {
        e.preventDefault();
        if (onReorder && draggedIndex !== null && draggedIndex !== targetIndex) {
            onReorder(draggedIndex, targetIndex);
        }
        setDraggedIndex(null);
        setDragOverIndex(null);
    };

    const handleDragEnd = () => {
        setDraggedIndex(null);
        setDragOverIndex(null);
    };

    return (
        <div className="space-y-2 w-full">
            {label && <Label required={required}>{label}</Label>}

            {/* Empty state – full-width drag-and-drop / library trigger zone */}
            {items.length === 0 ? (
                <FileDropzone
                    accept={accept}
                    label={dropzoneLabel}
                    subtitle={dropzoneSubtitle}
                    multiple
                    enableMediaLibrary={enableMediaLibrary}
                    mediaLibraryType={mediaLibraryType}
                    excludeUrls={excludeUrls}
                    maxSelectFromLibrary={remainingSlots}
                    onSelectExisting={onSelectExisting}
                    onFiles={onAddFiles}
                />
            ) : (
                /* Grid of uploaded thumbnails + add-tile */
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {items.map((item, index) => {
                        const isBeingDragged = draggedIndex === index;
                        const isDropTarget = dragOverIndex === index && draggedIndex !== index;

                        return (
                            <div
                                key={`${item.url}-${index}`}
                                draggable={Boolean(onReorder)}
                                onDragStart={() => handleDragStart(index)}
                                onDragOver={(e) => handleDragOver(e, index)}
                                onDrop={(e) => handleDrop(e, index)}
                                onDragEnd={handleDragEnd}
                                className={`relative aspect-video rounded-xl overflow-hidden bg-slate-100 border group shadow-2xs transition-all ${
                                    onReorder ? 'cursor-grab active:cursor-grabbing' : ''
                                } ${
                                    isDropTarget
                                        ? 'border-[#002E62] ring-2 ring-[#002E62]/30 scale-[1.02]'
                                        : 'border-slate-200'
                                } ${isBeingDragged ? 'opacity-50' : ''}`}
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
                                            <span className="h-7 w-7 rounded-full bg-white/90 text-[#002E62] flex items-center justify-center shadow-xs">
                                                <FiPlay className="h-3.5 w-3.5 ml-0.5" />
                                            </span>
                                        </span>
                                    </div>
                                ) : (
                                    <img
                                        src={item.url}
                                        alt={item.name || `Upload preview ${index + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                )}

                                {/* First item thumbnail badge */}
                                {index === 0 && (
                                    <span className="pointer-events-none absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#002E62]/85 text-white text-[9px] font-semibold">
                                        Thumbnail
                                    </span>
                                )}

                                {/* Top-Right Circular Red Delete Badge */}
                                <button
                                    type="button"
                                    onClick={() => onRemoveImage(index)}
                                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white border border-red-200 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
                                    title="Remove media"
                                >
                                    <FiX className="h-3 w-3 stroke-[2.5]" />
                                </button>
                            </div>
                        );
                    })}

                    {/* Add Media Tile */}
                    {items.length < maxFiles && (
                        <div
                            onClick={() =>
                                enableMediaLibrary
                                    ? setIsLibraryOpen(true)
                                    : fileInputRef.current?.click()
                            }
                            className="aspect-video rounded-xl border-2 border-dashed border-slate-200 bg-[#F8FAFC] hover:bg-slate-100/70 hover:border-[#002E62]/40 transition-colors flex flex-col items-center justify-center cursor-pointer text-slate-400 p-2"
                        >
                            <FiPlus className="h-5 w-5 text-slate-400 mb-1" />
                            <span className="text-[11px] font-semibold text-slate-500">
                                {addTileLabel}
                            </span>
                        </div>
                    )}
                </div>
            )}

            {/* Hidden File Input (used when media library is disabled) */}
            {!enableMediaLibrary && (
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept={accept}
                    onChange={handleFileChange}
                    className="hidden"
                />
            )}

            {enableMediaLibrary && (
                <MediaLibraryModal
                    isOpen={isLibraryOpen}
                    onClose={() => setIsLibraryOpen(false)}
                    mediaType={mediaLibraryType}
                    multiple
                    maxSelect={remainingSlots}
                    accept={accept}
                    excludeUrls={excludeUrls}
                    onSelectExisting={onSelectExisting}
                    onSelectLocalFiles={onAddFiles}
                />
            )}

            {helperText && (
                <p className="text-[10px] text-[#52525B] leading-relaxed font-normal pt-1">
                    {helperText}
                </p>
            )}
        </div>
    );
}
