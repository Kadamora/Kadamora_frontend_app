import { useEffect, useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import { HT_NAV_LINKS } from '../data/hospitalityLandingData';
import { useHTBlogs } from '../hooks/useHTBlogs';
import type { HTBlogPost } from '../types/blogs.types';
import BlogDetailView from '../components/blogs/BlogDetailView';

export default function HTBlogDetailPage() {
    const { blogId = '' } = useParams<{ blogId: string }>();
    const location = useLocation();
    const { publishedPublicBlogs, getBlogById, addComment } = useHTBlogs();

    const previewStory = (location.state as { previewStory?: HTBlogPost } | null)?.previewStory;
    const story = previewStory || getBlogById(blogId);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [blogId]);

    const otherStories = useMemo(
        () =>
            publishedPublicBlogs.filter(
                (item) => item.id !== story?.id && item.slug !== story?.slug,
            ),
        [publishedPublicBlogs, story],
    );

    if (!story) {
        return (
            <LandingPageContainer headerTheme="light" navLinks={HT_NAV_LINKS}>
                <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
                    <h1 className="text-2xl font-extrabold text-[#002E62]">Story not found</h1>
                    <p className="text-sm text-[#64748B]">
                        The story you are looking for may have been removed or is not yet published.
                    </p>
                    <Link
                        to="/hospitality-tours/blogs"
                        className="inline-flex px-5 py-2.5 rounded-xl bg-[#002E62] text-white text-sm font-semibold hover:bg-[#072440] transition-colors"
                    >
                        Back to Blog
                    </Link>
                </div>
            </LandingPageContainer>
        );
    }

    return (
        <BlogDetailView
            key={story.id}
            story={story}
            relatedStories={otherStories.slice(0, 3)}
            popularStories={otherStories.slice(0, 3)}
            blogBasePath="/hospitality-tours/blogs"
            navLinks={HT_NAV_LINKS}
            onAddComment={(author, body, parentId) =>
                addComment(story.id, author, body, parentId)
            }
        />
    );
}
