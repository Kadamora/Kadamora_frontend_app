/** Maximum allowed file size for a single image upload (3MB). */
export const MAX_IMAGE_FILE_SIZE_MB = 3;
export const MAX_IMAGE_FILE_SIZE_BYTES = MAX_IMAGE_FILE_SIZE_MB * 1024 * 1024;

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
