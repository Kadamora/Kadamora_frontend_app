import React, { useRef, useState } from 'react';
import { FiUploadCloud } from 'react-icons/fi';
import type { UploadedMediaItem, UploadedMediaType } from '@shared/api/upload.api';
import { showErrorToast } from '@shared/components/Toast/Toast';
import {
    MAX_IMAGE_FILE_SIZE_BYTES,
    MAX_IMAGE_FILE_SIZE_MB,
    filterOversizedImages,
} from '@shared/utils/mediaValidation';
import MediaLibraryModal from './MediaLibraryModal';

export interface FileDropzoneProps {
    /** Text label shown above the dropzone */
    label?: string;
    /** Smaller subtitle below the main text */
    subtitle?: string;
    /** Accepted file types for the hidden input */
    accept?: string;
    /** Allow selecting multiple files at once */
    multiple?: boolean;
    /** Callback with the selected / dropped local files */
    onFiles: (files: File[]) => void;
    /** When true, clicking opens the Media Library picker (GET /upload/mine) first */
    enableMediaLibrary?: boolean;
    /** Filter library to images or videos only (omit for both) */
    mediaLibraryType?: UploadedMediaType;
    /** Optional title for the media library modal */
    mediaLibraryTitle?: string;
    /** URLs already in use that should be marked as disabled in the library */
    excludeUrls?: string[];
    /** Max selectable items in library multi-select mode */
    maxSelectFromLibrary?: number;
    /** Callback when user picks previously uploaded media from GET /upload/mine */
    onSelectExisting?: (items: UploadedMediaItem[]) => void;
    /** Maximum allowed size for a single image (defaults to 3MB) */
    maxImageSizeBytes?: number;
    /** Extra CSS classes on the outer wrapper */
    className?: string;
}

/**
 * Reusable drag-and-drop / click-to-browse file upload zone.
 * Optionally opens the reusable MediaLibraryModal first so users can reuse
 * previously uploaded files or click "Add files from Computer".
 */
export default function FileDropzone({
    label,
    subtitle,
    accept = 'image/*',
    multiple = false,
    onFiles,
    enableMediaLibrary = false,
    mediaLibraryType,
    mediaLibraryTitle,
    excludeUrls,
    maxSelectFromLibrary,
    onSelectExisting,
    maxImageSizeBytes = MAX_IMAGE_FILE_SIZE_BYTES,
    className = '',
}: FileDropzoneProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);

    const processLocalFiles = (rawFiles: File[]) => {
        if (rawFiles.length === 0) return;

        const { validFiles, oversizedFiles } = filterOversizedImages(
            rawFiles,
            maxImageSizeBytes,
        );

        if (oversizedFiles.length > 0) {
            const names = oversizedFiles.map((f) => f.name).join(', ');
            showErrorToast(
                'Image Size Exceeded',
                `${names} exceed${oversizedFiles.length === 1 ? 's' : ''} the ${MAX_IMAGE_FILE_SIZE_MB}MB maximum image size.`,
            );
        }

        if (validFiles.length > 0) {
            onFiles(multiple ? validFiles : [validFiles[0]]);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files);
        processLocalFiles(files);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []);
        processLocalFiles(files);
        // Reset so the same file can be re-selected
        e.target.value = '';
    };

    const handleTriggerClick = () => {
        if (enableMediaLibrary) {
            setIsLibraryOpen(true);
        } else {
            inputRef.current?.click();
        }
    };

    return (
        <div className={className}>
            {label && (
                <p className="block mb-1 text-[#002E62] font-semibold text-[15px]">
                    {label}
                </p>
            )}

            <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={handleTriggerClick}
                className="w-full flex flex-col items-center justify-center gap-2 py-10 border border-dashed border-[#E0DEF7] rounded-xl bg-[#F7F7FD] hover:bg-[#F0F4FF] hover:border-[#002E62]/40 transition-all cursor-pointer group"
            >
                <FiUploadCloud className="h-7 w-7 text-[#94A3B8] group-hover:text-[#002E62] transition-colors" />
                <span className="text-sm font-medium text-[#52525B] group-hover:text-[#002E62] transition-colors">
                    {enableMediaLibrary
                        ? 'Choose from uploaded media or add from computer'
                        : 'Drag and drop or select file to upload'}
                </span>
                {subtitle && (
                    <span className="text-xs text-[#94A3B8]">{subtitle}</span>
                )}
            </div>

            {!enableMediaLibrary && (
                <input
                    ref={inputRef}
                    type="file"
                    accept={accept}
                    multiple={multiple}
                    className="hidden"
                    onChange={handleChange}
                />
            )}

            {enableMediaLibrary && (
                <MediaLibraryModal
                    isOpen={isLibraryOpen}
                    onClose={() => setIsLibraryOpen(false)}
                    title={mediaLibraryTitle}
                    mediaType={mediaLibraryType}
                    multiple={multiple}
                    maxSelect={maxSelectFromLibrary}
                    accept={accept}
                    excludeUrls={excludeUrls}
                    maxImageSizeBytes={maxImageSizeBytes}
                    onSelectExisting={onSelectExisting}
                    onSelectLocalFiles={onFiles}
                />
            )}
        </div>
    );
}
