import { lazy } from 'react';
import { Route } from 'react-router';

const HTHomePage = lazy(() => import('../landing/HTHomePage'));
const HTExplorePage = lazy(() => import('../landing/HTExplorePage'));
const HTPublicListingDetailPage = lazy(() => import('../landing/HTPublicListingDetailPage'));
const HTBookingPage = lazy(() => import('../landing/HTBookingPage'));
const HTEventsPage = lazy(() => import('../landing/HTEventsPage'));
const HTTimelinePage = lazy(() => import('../landing/HTTimelinePage'));
const HTBlogsPage = lazy(() => import('../landing/HTBlogsPage'));
const HTBlogDetailPage = lazy(() => import('../landing/HTBlogDetailPage'));
const HTContactPage = lazy(() => import('../landing/HTContactPage'));

/** Landing routes for the Hospitality & Tours vertical */
export function HospitalityToursLandingRoutes() {
    return (
        <>
            <Route path="hospitality-tours" element={<HTHomePage />} />
            <Route path="hospitality-tours/explore" element={<HTExplorePage />} />
            <Route path="hospitality-tours/explore/:listingId" element={<HTPublicListingDetailPage />} />
            <Route path="hospitality-tours/explore/:listingId/booking" element={<HTBookingPage />} />
            <Route path="hospitality-tours/events" element={<HTEventsPage />} />
            <Route path="hospitality-tours/timeline" element={<HTTimelinePage />} />
            <Route path="hospitality-tours/blogs" element={<HTBlogsPage />} />
            <Route path="hospitality-tours/blogs/:blogId" element={<HTBlogDetailPage />} />
            <Route path="hospitality-tours/contact" element={<HTContactPage />} />
        </>
    );
}
