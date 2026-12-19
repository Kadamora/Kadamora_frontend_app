import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router';
import LandingPageContainer from '@shared/layouts/LandingLayout/LandingPageContainer';
import BlogDetailView from '@modules/hospitality-tours/components/blogs/BlogDetailView';
import { LANDING_NEWS_BLOGS } from '@modules/hospitality-tours/data/htBlogsData';
import { useHTBlogs } from '@modules/hospitality-tours/hooks/useHTBlogs';

/**
 * Shared Blog Detail route for the main landing `/blogs/:blogId`.
 * Reuses the exact same `BlogDetailView` component as Hospitality & Tours.
 */
export default function BlogDetailPage() {
    const { blogId = '' } = useParams<{ blogId: string }>();
    const { getBlogById, addComment } = useHTBlogs();

    const story = getBlogById(blogId);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [blogId]);

    const otherStories = useMemo(
        () =>
            LANDING_NEWS_BLOGS.filter(
                (item) => item.id !== story?.id && item.slug !== story?.slug,
            ),
        [story],
    );

    if (!story) {
        return (
            <LandingPageContainer headerTheme="light">
                <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
                    <h1 className="text-2xl font-extrabold text-[#002E62]">Article not found</h1>
                    <p className="text-sm text-[#64748B]">
                        The article you are looking for could not be found.
                    </p>
                    <Link
                        to="/blogs"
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
            blogBasePath="/blogs"
            onAddComment={(author, body, parentId) =>
                addComment(story.id, author, body, parentId)
            }
        />
    );
}
