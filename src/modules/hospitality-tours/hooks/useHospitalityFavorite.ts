import { useEffect, useState } from 'react';
import { useAppSelector } from '@store/hooks';
import {
    useAddHospitalityFavoriteMutation,
    useRemoveHospitalityFavoriteMutation,
} from '../api/favorites.api';
import { showErrorToast, showSuccessToast } from '@shared/components/Toast/Toast';

interface UseHospitalityFavoriteOptions {
    listingId: string;
    initialIsFavorite?: boolean;
    onToggled?: (nextIsFavorite: boolean) => void;
}

/**
 * Manages optimistic favourite toggling against
 * POST/DELETE /api/v1/hospitality/favorites/{listingId}.
 */
export function useHospitalityFavorite({
    listingId,
    initialIsFavorite = false,
    onToggled,
}: UseHospitalityFavoriteOptions) {
    const isAuthenticated = useAppSelector((s) => Boolean(s.auth.accessToken));
    const [isFavorite, setIsFavorite] = useState(Boolean(initialIsFavorite));

    const [addFavorite, { isLoading: isAdding }] = useAddHospitalityFavoriteMutation();
    const [removeFavorite, { isLoading: isRemoving }] = useRemoveHospitalityFavoriteMutation();

    const isBusy = isAdding || isRemoving;

    useEffect(() => {
        setIsFavorite(Boolean(initialIsFavorite));
    }, [initialIsFavorite, listingId]);

    const toggleFavorite = async (e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        if (!listingId || isBusy) return;

        if (!isAuthenticated) {
            showErrorToast(
                'Sign in required',
                'Please sign in to save listings to your favourites.',
            );
            return;
        }

        const prev = isFavorite;
        const next = !prev;
        setIsFavorite(next);

        try {
            if (next) {
                const res = await addFavorite(listingId).unwrap();
                setIsFavorite(Boolean(res?.data?.isFavorite ?? true));
                showSuccessToast('Saved to Favourites', res?.message || 'Added to your favourites.');
                onToggled?.(true);
            } else {
                const res = await removeFavorite(listingId).unwrap();
                setIsFavorite(Boolean(res?.data?.isFavorite ?? false));
                showSuccessToast(
                    'Removed from Favourites',
                    res?.message || 'Removed from your favourites.',
                );
                onToggled?.(false);
            }
        } catch (err: unknown) {
            setIsFavorite(prev);
            const message =
                (err as { data?: { message?: string }; message?: string })?.data?.message ||
                (err as { message?: string })?.message ||
                'Could not update your favourites right now.';
            showErrorToast('Favourite Update Failed', message);
        }
    };

    return {
        isFavorite,
        isBusy,
        toggleFavorite,
    };
}
