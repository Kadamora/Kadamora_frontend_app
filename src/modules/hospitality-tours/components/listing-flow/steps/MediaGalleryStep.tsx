import { useMemo } from 'react';
import { useHTListingForm } from '../useHTListingForm';
import { MAX_GALLERY_PHOTOS, MIN_GALLERY_PHOTOS } from '../HTListingFlowTypes';
import { FiX } from 'react-icons/fi';
import FileDropzone from '@shared/components/Forms/FileDropzone';
import Input from '@shared/components/Forms/Input';
import { MAX_IMAGE_FILE_SIZE_MB } from '@shared/utils/mediaValidation';

export default function MediaGalleryStep() {
    const {
        categoryId,
        state,
        updateField,
        setCoverPhoto,
        setCoverPhotoUrl,
        addGalleryPhotos,
        addExistingGalleryPhotos,
        removeGalleryPhoto,
        setPromotionalVideo,
        setPromotionalVideoUrl,
    } = useHTListingForm();

    const showVideoTourLink =
        categoryId === 'events-festivals' ||
        categoryId === 'hotel-resorts' ||
        categoryId === 'arts-culture';

    const galleryRemoteUrls = useMemo(
        () =>
            state.galleryPreviews
                .map((g) => g.remoteUrl)
                .filter((u): u is string => Boolean(u)),
        [state.galleryPreviews],
    );

    const galleryExcludeUrls = useMemo(() => {
        const urls = [...galleryRemoteUrls];
        if (state.coverPhotoUrl) {
            urls.push(state.coverPhotoUrl);
        }
        return urls;
    }, [galleryRemoteUrls, state.coverPhotoUrl]);

    const remainingGallerySlots = Math.max(0, MAX_GALLERY_PHOTOS - state.galleryPreviews.length);

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-[18px] font-semibold text-[#002E62]">Media & Gallery</h2>
            </div>

            {/* Cover Photo */}
            <div>
                <p className="block mb-1 text-[#002E62] font-semibold text-[15px]">Cover Photo</p>
                {state.coverPhotoPreview ? (
                    <div className="relative rounded-xl overflow-hidden border border-[#E0DEF7] h-48">
                        <img
                            src={state.coverPhotoPreview}
                            alt="Cover"
                            className="w-full h-full object-cover"
                        />
                        <button
                            type="button"
                            onClick={() => setCoverPhoto(null)}
                            className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70 transition-colors cursor-pointer"
                            aria-label="Remove cover photo"
                        >
                            <FiX className="h-4 w-4" />
                        </button>
                    </div>
                ) : (
                    <FileDropzone
                        subtitle={`PNG, JPG up to ${MAX_IMAGE_FILE_SIZE_MB}MB — pick from your library or upload`}
                        accept="image/png,image/jpeg,image/webp"
                        enableMediaLibrary
                        mediaLibraryType="image"
                        mediaLibraryTitle="Select or Upload Cover Photo"
                        excludeUrls={galleryRemoteUrls}
                        onFiles={(files) => setCoverPhoto(files[0])}
                        onSelectExisting={(items) => {
                            if (items[0]) setCoverPhotoUrl(items[0].url);
                        }}
                    />
                )}
            </div>

            {/* Photo Gallery */}
            <div>
                <p className="block mb-1 text-[#002E62] font-semibold text-[15px]">Photo Gallery</p>
                {/* Grid of existing uploads */}
                {state.galleryPreviews.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-3">
                        {state.galleryPreviews.map((item) => (
                            <div
                                key={item.id}
                                className="relative rounded-lg overflow-hidden border border-[#E0DEF7] aspect-square"
                            >
                                <img
                                    src={item.previewUrl}
                                    alt="Gallery"
                                    className="w-full h-full object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeGalleryPhoto(item.id)}
                                    className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70 transition-colors cursor-pointer"
                                    aria-label="Remove photo"
                                >
                                    <FiX className="h-3 w-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
                <FileDropzone
                    subtitle={`PNG, JPG up to ${MAX_IMAGE_FILE_SIZE_MB}MB each (${MIN_GALLERY_PHOTOS}–${MAX_GALLERY_PHOTOS} photos)`}
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    enableMediaLibrary
                    mediaLibraryType="image"
                    mediaLibraryTitle="Select or Upload Gallery Photos"
                    excludeUrls={galleryExcludeUrls}
                    maxSelectFromLibrary={remainingGallerySlots}
                    onFiles={addGalleryPhotos}
                    onSelectExisting={(items) =>
                        addExistingGalleryPhotos(items.map((item) => item.url))
                    }
                />
                {state.galleryPreviews.length > 0 && (
                    <p className="text-xs text-[#71717A] mt-1">
                        {state.galleryPreviews.length} photo{state.galleryPreviews.length !== 1 ? 's' : ''} added
                        {state.galleryPreviews.length < MIN_GALLERY_PHOTOS && (
                            <span className="text-amber-600">
                                {' '}— minimum {MIN_GALLERY_PHOTOS} required ({MIN_GALLERY_PHOTOS - state.galleryPreviews.length} more needed)
                            </span>
                        )}
                        {state.galleryPreviews.length > MAX_GALLERY_PHOTOS && (
                            <span className="text-red-600">
                                {' '}— maximum {MAX_GALLERY_PHOTOS} allowed (remove {state.galleryPreviews.length - MAX_GALLERY_PHOTOS})
                            </span>
                        )}
                    </p>
                )}
            </div>

            {/* Promotional Video */}
            <div>
                <p className="block mb-1 text-[#002E62] font-semibold text-[15px]">Promotional Video</p>
                {state.videoPreview ? (
                    <div className="relative rounded-xl overflow-hidden border border-[#E0DEF7]">
                        <video
                            src={state.videoPreview}
                            controls
                            className="w-full rounded-xl max-h-48 object-cover"
                        />
                        <button
                            type="button"
                            onClick={() => setPromotionalVideo(null)}
                            className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70 transition-colors cursor-pointer"
                            aria-label="Remove video"
                        >
                            <FiX className="h-4 w-4" />
                        </button>
                    </div>
                ) : (
                    <FileDropzone
                        subtitle="MP4, MOV or WebM up to 50MB — pick from your library or upload"
                        accept="video/mp4,video/quicktime,video/webm,video/mov"
                        enableMediaLibrary
                        mediaLibraryType="video"
                        mediaLibraryTitle="Select or Upload Promotional Video"
                        onFiles={(files) => setPromotionalVideo(files[0])}
                        onSelectExisting={(items) => {
                            if (items[0]) setPromotionalVideoUrl(items[0].url);
                        }}
                    />
                )}
            </div>

            {/* Video Tour Link (YouTube, Vimeo, Facebook, Instagram or TikTok) */}
            {showVideoTourLink && (
                <Input
                    id="video-tour-url"
                    title="Video Tour Link"
                    placeholder="Enter link"
                    type="url"
                    value={state.videoTourUrl || ''}
                    onChange={(e) => updateField('videoTourUrl', e.target.value)}
                />
            )}
        </div>
    );
}
