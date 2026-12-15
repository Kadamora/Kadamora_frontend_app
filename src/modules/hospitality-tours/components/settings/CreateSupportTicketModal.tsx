import { useState } from 'react';
import { FiFileText, FiInfo, FiX } from 'react-icons/fi';
import Modal from '@shared/components/Modal/Modal';
import Input from '@shared/components/Forms/Input';
import Select from '@shared/components/Forms/Select';
import Textarea from '@shared/components/Forms/Textarea';
import FileDropzone from '@shared/components/Forms/FileDropzone';
import { useUploadDocumentsMutation, useUploadFilesMutation } from '@shared/api/upload.api';
import { showErrorToast } from '@shared/components/Toast/Toast';
import {
    ACCEPTED_DOCUMENT_AND_IMAGE_TYPES,
    MAX_DOCUMENTS_PER_UPLOAD,
    MAX_DOCUMENT_FILE_SIZE_MB,
    MAX_IMAGE_FILE_SIZE_MB,
    formatFileSize,
    isDocumentFile,
    validateDocumentOrImageFile,
} from '@shared/utils/mediaValidation';
import { extractApiErrorMessage } from '../../utils/businessValidation';

export type SupportTicketPriority = 'High' | 'Medium' | 'Low';

export interface CreateSupportTicketInput {
    title: string;
    priority: SupportTicketPriority;
    message: string;
    attachments: File[];
    attachmentUrls: string[];
}

export interface CreateSupportTicketModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreateTicket: (ticket: CreateSupportTicketInput) => void;
    isSubmitting?: boolean;
}

const PRIORITY_OPTIONS = [
    { label: 'High', value: 'High' },
    { label: 'Medium', value: 'Medium' },
    { label: 'Low', value: 'Low' },
];

export default function CreateSupportTicketModal({
    isOpen,
    onClose,
    onCreateTicket,
    isSubmitting = false,
}: CreateSupportTicketModalProps) {
    const [title, setTitle] = useState('');
    const [priority, setPriority] = useState<string>('');
    const [message, setMessage] = useState('');
    const [attachments, setAttachments] = useState<File[]>([]);
    const [formError, setFormError] = useState<string | null>(null);
    const [isUploadingAttachments, setIsUploadingAttachments] = useState(false);

    const [uploadDocuments] = useUploadDocumentsMutation();
    const [uploadFiles] = useUploadFilesMutation();

    const isBusy = isSubmitting || isUploadingAttachments;

    const resetForm = () => {
        setTitle('');
        setPriority('');
        setMessage('');
        setAttachments([]);
        setFormError(null);
    };

    const handleClose = () => {
        if (isBusy) return;
        setFormError(null);
        onClose();
    };

    const handleFilesSelected = (incomingFiles: File[]) => {
        const remainingSlots = MAX_DOCUMENTS_PER_UPLOAD - attachments.length;
        if (remainingSlots <= 0) {
            showErrorToast(
                'Attachment Limit Reached',
                `You can attach up to ${MAX_DOCUMENTS_PER_UPLOAD} files per ticket.`,
            );
            return;
        }

        const valid: File[] = [];
        const errors: string[] = [];

        for (const file of incomingFiles.slice(0, remainingSlots)) {
            const { error } = validateDocumentOrImageFile(file, true);
            if (error) {
                errors.push(error);
            } else {
                valid.push(file);
            }
        }

        if (errors.length > 0) {
            showErrorToast('Invalid Attachment', errors[0]);
        }

        if (valid.length > 0) {
            setAttachments((prev) => [...prev, ...valid]);
        }
    };

    const handleRemoveAttachment = (index: number) => {
        setAttachments((prev) => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedTitle = title.trim();
        const trimmedMessage = message.trim();

        if (trimmedTitle.length < 3) {
            setFormError('Please enter a ticket title (at least 3 characters).');
            return;
        }
        if (!priority) {
            setFormError('Please select a priority level.');
            return;
        }
        if (trimmedMessage.length < 10) {
            setFormError('Please describe your issue in detail (at least 10 characters).');
            return;
        }

        setFormError(null);

        try {
            const orderedUrls: string[] = new Array(attachments.length).fill('');

            if (attachments.length > 0) {
                setIsUploadingAttachments(true);

                // Route PDF/DOCX/PPTX to POST /api/v1/upload/document
                const docEntries = attachments
                    .map((file, idx) => ({ file, idx }))
                    .filter(({ file }) => isDocumentFile(file));

                if (docEntries.length > 0) {
                    const docFormData = new FormData();
                    docEntries.forEach(({ file }) => docFormData.append('files', file));
                    const docRes = await uploadDocuments(docFormData).unwrap();
                    const docUrls = docRes.data?.urls ?? [];
                    docEntries.forEach(({ idx }, urlIdx) => {
                        if (docUrls[urlIdx]) orderedUrls[idx] = docUrls[urlIdx];
                    });
                }

                // Route images to POST /api/v1/upload
                const imgEntries = attachments
                    .map((file, idx) => ({ file, idx }))
                    .filter(({ file }) => !isDocumentFile(file));

                if (imgEntries.length > 0) {
                    const imgFormData = new FormData();
                    imgEntries.forEach(({ file }) => imgFormData.append('files', file));
                    const imgRes = await uploadFiles(imgFormData).unwrap();
                    const imgUrls = imgRes.data?.urls ?? [];
                    imgEntries.forEach(({ idx }, urlIdx) => {
                        if (imgUrls[urlIdx]) orderedUrls[idx] = imgUrls[urlIdx];
                    });
                }
            }

            onCreateTicket({
                title: trimmedTitle,
                priority: priority as SupportTicketPriority,
                message: trimmedMessage,
                attachments,
                attachmentUrls: orderedUrls.filter(Boolean),
            });
            resetForm();
            onClose();
        } catch (err) {
            const errMsg = extractApiErrorMessage(
                err,
                'Failed to upload attachments. Please check your files and try again.',
            );
            setFormError(errMsg);
            showErrorToast('Upload Failed', errMsg);
        } finally {
            setIsUploadingAttachments(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            maxWidth="max-w-[540px]"
            closeOnBackdropClick={!isBusy}
            closeOnEscape={!isBusy}
            title={
                <div>
                    <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold text-[#002E62]">Create Support Ticket</h3>
                        <FiInfo
                            className="h-4 w-4 text-slate-400 shrink-0"
                            title="Our support team responds to tickets within 24 hours."
                        />
                    </div>
                    <p className="text-xs sm:text-sm font-normal text-[#71717A] mt-1">
                        Submit a support request and our team will get back to you as soon as possible.
                    </p>
                </div>
            }
            className="p-6 sm:p-7 max-h-[90vh] flex flex-col overflow-hidden"
        >
            <form
                onSubmit={handleSubmit}
                className="overflow-y-auto max-h-[72vh] pr-0.5 space-y-4 hide-scrollbar"
            >
                {formError && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm text-red-700"
                    >
                        {formError}
                    </div>
                )}

                <Input
                    id="support-ticket-title"
                    name="ticketTitle"
                    title="Ticket Title"
                    placeholder="Brief description of your issue"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={isBusy}
                    required
                />

                <Select
                    id="support-ticket-priority"
                    name="priority"
                    title="Priority"
                    placeholder="Select priority"
                    options={PRIORITY_OPTIONS}
                    value={priority}
                    onChange={setPriority}
                    disabled={isBusy}
                    required
                />

                <Textarea
                    id="support-ticket-message"
                    name="message"
                    title="Message"
                    placeholder="Describe your issue in detail"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    disabled={isBusy}
                    required
                />

                <div className="space-y-2">
                    <FileDropzone
                        label="Attachments"
                        subtitle={`PDF, DOCX, PPTX (up to ${MAX_DOCUMENT_FILE_SIZE_MB}MB) or PNG, JPG (up to ${MAX_IMAGE_FILE_SIZE_MB}MB)`}
                        accept={ACCEPTED_DOCUMENT_AND_IMAGE_TYPES}
                        multiple
                        onFiles={handleFilesSelected}
                    />

                    {attachments.length > 0 && (
                        <ul className="space-y-1.5 pt-1">
                            {attachments.map((file, idx) => (
                                <li
                                    key={`${file.name}-${idx}`}
                                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F7F7FD] border border-[#E0DEF7] text-xs text-[#002E62]"
                                >
                                    <span className="inline-flex items-center gap-2 truncate">
                                        <FiFileText className="h-3.5 w-3.5 shrink-0 text-[#002E62]" />
                                        <span className="truncate font-medium">{file.name}</span>
                                        <span className="text-[#71717A] shrink-0">
                                            ({formatFileSize(file.size)})
                                        </span>
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveAttachment(idx)}
                                        disabled={isBusy}
                                        aria-label={`Remove ${file.name}`}
                                        className="text-slate-400 hover:text-red-600 transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                        <FiX className="h-3.5 w-3.5" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={isBusy}
                        className="px-6 py-2.5 bg-[#002E62] hover:bg-[#072440] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer shadow-2xs disabled:opacity-60 inline-flex items-center gap-2"
                    >
                        {isBusy && (
                            <span className="h-3.5 w-3.5 rounded-full border-2 border-white/60 border-t-white animate-spin" />
                        )}
                        <span>
                            {isUploadingAttachments
                                ? 'Uploading attachments...'
                                : isSubmitting
                                  ? 'Creating...'
                                  : 'Create Ticket'}
                        </span>
                    </button>
                </div>
            </form>
        </Modal>
    );
}
