import { useCallback, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useBreadcrumbs } from '@shared/context/BreadcrumbContext';
import HTTimelinePostDetailView from '@modules/hospitality-tours/components/timeline/HTTimelinePostDetailView';
import type { HospitalityTimelinePost } from '@modules/hospitality-tours/types/timeline.types';

export default function HTTimelinePostDetailPage() {
    const { postId = '' } = useParams<{ postId: string }>();
    const navigate = useNavigate();
    const [postTitle, setPostTitle] = useState<string>('Post Details');

    const handlePostLoaded = useCallback((post: HospitalityTimelinePost) => {
        const words = post.title.trim().split(/\s+/);
        const shortTitle =
            words.length > 4 ? `${words.slice(0, 4).join(' ')}...` : post.title;
        setPostTitle(shortTitle);
    }, []);

    useBreadcrumbs(
        useMemo(
            () => [
                { label: 'Timeline', path: '/hospitality-tours/dashboard/timeline' },
                { label: postTitle },
            ],
            [postTitle],
        ),
    );

    const handleSelectPost = (targetId: string) => {
        navigate(`/hospitality-tours/dashboard/timeline/${targetId}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleBack = () => {
        navigate('/hospitality-tours/dashboard/timeline');
    };

    return (
        <HTTimelinePostDetailView
            key={postId}
            postId={postId}
            onSelectPost={handleSelectPost}
            onBack={handleBack}
            onPostLoaded={handlePostLoaded}
        />
    );
}
