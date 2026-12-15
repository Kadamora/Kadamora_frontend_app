import { baseApi } from './baseApi';

/* =======================
   Types
======================= */

export type UploadedMediaType = 'image' | 'video';
export type UploadedFileType = UploadedMediaType | 'document';

export interface UploadResponse {
    success?: boolean;
    data: {
        urls: string[];
        files?: UploadedMediaItem[];
    };
    message?: string;
}

export interface UploadedMediaItem {
    id: string;
    url: string;
    type: UploadedFileType;
    format?: string;
    mimeType?: string;
    bytes?: number;
    width?: number | null;
    height?: number | null;
    duration?: number | null;
    originalFilename?: string;
    source?: string;
    createdAt?: string;
}

export interface GetMyMediaParams {
    type?: UploadedMediaType;
    page?: number;
    limit?: number;
}

export interface MyMediaPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface MyMediaResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data: UploadedMediaItem[];
    pagination?: MyMediaPagination;
}

/* =======================
   API
======================= */

export const uploadApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        uploadFiles: builder.mutation<UploadResponse, FormData>({
            query: (formData) => ({
                url: '/api/v1/upload',
                method: 'POST',
                body: formData,
            }),
            invalidatesTags: [{ type: 'Media', id: 'MINE' }],
        }),
        uploadVideo: builder.mutation<UploadResponse, FormData>({
            query: (formData) => ({
                url: '/api/v1/upload/video',
                method: 'POST',
                body: formData,
            }),
            invalidatesTags: [{ type: 'Media', id: 'MINE' }],
        }),
        /**
         * POST /api/v1/upload/document
         * Uploads up to 10 documents (PDF, DOCX, PPTX — max 10MB each) for
         * property documents and support ticket attachments.
         * Documents are intentionally not listed by GET /api/v1/upload/mine.
         */
        uploadDocuments: builder.mutation<UploadResponse, FormData>({
            query: (formData) => ({
                url: '/api/v1/upload/document',
                method: 'POST',
                body: formData,
            }),
        }),
        getMyMedia: builder.query<MyMediaResponse, GetMyMediaParams | void>({
            query: (params) => {
                const queryParams: Record<string, string | number> = {};
                if (params?.type) queryParams.type = params.type;
                if (params?.page) queryParams.page = params.page;
                if (params?.limit) queryParams.limit = params.limit;

                return {
                    url: '/api/v1/upload/mine',
                    method: 'GET',
                    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
                };
            },
            providesTags: [{ type: 'Media', id: 'MINE' }],
        }),
    }),
});

/* =======================
   Hooks
======================= */

export const {
    useUploadFilesMutation,
    useUploadVideoMutation,
    useUploadDocumentsMutation,
    useGetMyMediaQuery,
} = uploadApi;
