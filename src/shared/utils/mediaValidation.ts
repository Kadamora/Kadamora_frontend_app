/** Maximum allowed file size for a single image upload (3MB). */
export const MAX_IMAGE_FILE_SIZE_MB = 3;
export const MAX_IMAGE_FILE_SIZE_BYTES = MAX_IMAGE_FILE_SIZE_MB * 1024 * 1024;

/** Minimum landscape dimensions required by the backend for listing cover photos. */
export const MIN_COVER_PHOTO_WIDTH = 1200;
export const MIN_COVER_PHOTO_HEIGHT = 600;

/** Maximum allowed file size & batch count for POST /api/v1/upload/document. */
export const MAX_DOCUMENT_FILE_SIZE_MB = 10;
export const MAX_DOCUMENT_FILE_SIZE_BYTES = MAX_DOCUMENT_FILE_SIZE_MB * 1024 * 1024;
export const MAX_DOCUMENTS_PER_UPLOAD = 10;

export const ACCEPTED_DOCUMENT_TYPES = '.pdf,.docx,.pptx';
export const ACCEPTED_DOCUMENT_AND_IMAGE_TYPES = '.pdf,.docx,.pptx,.png,.jpg,.jpeg';

const ALLOWED_DOCUMENT_MIMES = new Set([
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
]);

const LEGACY_OFFICE_MIMES = new Set([
    'application/msword',
    'application/vnd.ms-powerpoint',
]);

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export function isLegacyOfficeDocument(file: File): boolean {
    const mime = file.type.toLowerCase();
    return LEGACY_OFFICE_MIMES.has(mime) || /\.(doc|ppt)$/i.test(file.name);
}

export function isDocumentFile(file: File): boolean {
    const mime = file.type.toLowerCase();
    return ALLOWED_DOCUMENT_MIMES.has(mime) || /\.(pdf|docx|pptx)$/i.test(file.name);
}

export function isImageFile(file: File): boolean {
    const mime = file.type.toLowerCase();
    return ALLOWED_IMAGE_MIMES.has(mime) || /\.(png|jpe?g|webp)$/i.test(file.name);
}

export type ValidatedUploadKind = 'document' | 'image';

export function validateDocumentOrImageFile(
    file: File,
    allowImages = true,
): { kind: ValidatedUploadKind | null; error: string | null } {
    if (isLegacyOfficeDocument(file)) {
        return {
            kind: null,
            error: `"${file.name}": Legacy .doc and .ppt files are not accepted. Please save as .docx or .pptx.`,
        };
    }

    if (isDocumentFile(file)) {
        if (file.size > MAX_DOCUMENT_FILE_SIZE_BYTES) {
            return {
                kind: null,
                error: `"${file.name}" exceeds the ${MAX_DOCUMENT_FILE_SIZE_MB}MB maximum document size.`,
            };
        }
        return { kind: 'document', error: null };
    }

    if (allowImages && isImageFile(file)) {
        if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
            return {
                kind: null,
                error: `"${file.name}" exceeds the ${MAX_IMAGE_FILE_SIZE_MB}MB maximum image size.`,
            };
        }
        return { kind: 'image', error: null };
    }

    return {
        kind: null,
        error: allowImages
            ? `"${file.name}" is not supported. Allowed: PDF, DOCX, PPTX (up to ${MAX_DOCUMENT_FILE_SIZE_MB}MB) or PNG, JPG (up to ${MAX_IMAGE_FILE_SIZE_MB}MB).`
            : `"${file.name}" is not supported. Allowed: PDF, DOCX, or PPTX (up to ${MAX_DOCUMENT_FILE_SIZE_MB}MB).`,
    };
}

export interface ImageSizeValidationResult {
    validFiles: File[];
    oversizedFiles: File[];
}

/**
 * Separates files into accepted files and images exceeding the 3MB limit.
 * Non-image files (e.g. videos) pass through untouched.
 */
export function filterOversizedImages(
    files: File[],
    maxBytes: number = MAX_IMAGE_FILE_SIZE_BYTES,
): ImageSizeValidationResult {
    const validFiles: File[] = [];
    const oversizedFiles: File[] = [];

    for (const file of files) {
        const isImage =
            file.type.toLowerCase().startsWith('image/') ||
            /\.(png|jpe?g|webp|gif|avif)$/i.test(file.name);

        if (isImage && file.size > maxBytes) {
            oversizedFiles.push(file);
        } else {
            validFiles.push(file);
        }
    }

    return { validFiles, oversizedFiles };
}

export function formatFileSize(bytes?: number): string {
    if (!bytes || bytes <= 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatMediaDuration(seconds?: number | null): string {
    if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return '';
    const totalSecs = Math.round(seconds);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
}

export interface ImageDimensions {
    width: number;
    height: number;
}

export interface CoverDimensionValidationResult {
    valid: boolean;
    error: string | null;
    dimensions?: ImageDimensions;
}

/**
 * Validates that an image is landscape (width > height) and meets minimum pixel dimensions.
 */
export function validateLandscapeCoverDimensions(
    width: number,
    height: number,
    minWidth: number = MIN_COVER_PHOTO_WIDTH,
    minHeight: number = MIN_COVER_PHOTO_HEIGHT,
): CoverDimensionValidationResult {
    if (!width || !height) {
        return {
            valid: false,
            error: 'Could not read image dimensions. Please choose a valid JPG or PNG image.',
        };
    }

    if (width <= height) {
        return {
            valid: false,
            dimensions: { width, height },
            error: `Cover photo must be landscape (wider than tall). Selected image is ${width}×${height}px — please upload a landscape photo at least ${minWidth}×${minHeight}px.`,
        };
    }

    if (width < minWidth || height < minHeight) {
        return {
            valid: false,
            dimensions: { width, height },
            error: `Cover photo is ${width}×${height}px; it must be at least ${minWidth}×${minHeight}px.`,
        };
    }

    return { valid: true, error: null, dimensions: { width, height } };
}

/**
 * Reads natural pixel dimensions of a local image File.
 */
export function getImageDimensionsFromFile(file: File): Promise<ImageDimensions> {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            const width = img.naturalWidth;
            const height = img.naturalHeight;
            URL.revokeObjectURL(objectUrl);
            resolve({ width, height });
        };
        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Unable to load selected image file.'));
        };
        img.src = objectUrl;
    });
}

/**
 * Reads natural pixel dimensions of a remote image URL (e.g. from the Media Library).
 */
export function getImageDimensionsFromUrl(url: string): Promise<ImageDimensions> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            resolve({ width: img.naturalWidth, height: img.naturalHeight });
        };
        img.onerror = () => {
            reject(new Error('Unable to load image dimensions.'));
        };
        img.src = url;
    });
}

/**
 * Validates a local File or remote URL as a landscape cover photo (>= 1200×600px).
 */
export async function validateCoverPhotoSource(
    source: File | string,
    minWidth: number = MIN_COVER_PHOTO_WIDTH,
    minHeight: number = MIN_COVER_PHOTO_HEIGHT,
): Promise<CoverDimensionValidationResult> {
    try {
        const dims =
            typeof source === 'string'
                ? await getImageDimensionsFromUrl(source)
                : await getImageDimensionsFromFile(source);
        return validateLandscapeCoverDimensions(dims.width, dims.height, minWidth, minHeight);
    } catch {
        return {
            valid: false,
            error: 'Could not verify the cover photo dimensions. Please choose a valid landscape JPG or PNG image.',
        };
    }
}
