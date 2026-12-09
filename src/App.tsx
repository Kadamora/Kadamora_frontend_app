import { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router';
import { HelmetProvider } from 'react-helmet-async';
import AppRoutes from '@app/router/index';
import ScrollToTop from '@shared/components/ScrollToTop/ScrollToTop';
import './styles/index.css';
import Preloader from '@shared/components/Preloader/Preloader';
import { Toaster } from 'react-hot-toast';
import { useGetAccountQuery } from '@shared/api/auth.api';
import { useAppSelector } from '@store/hooks';

export default function App() {
    // Synchronously read sessionStorage during initial render to avoid setState inside useEffect
    const [showPreloader, setShowPreloader] = useState<boolean>(() => {
        try {
            return !sessionStorage.getItem('app-loaded');
        } catch {
            return false;
        }
    });

    const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

    /**
     * Fetch account ONLY if user is authenticated
     * This keeps the session alive after refresh
     */
    useGetAccountQuery(undefined, {
        skip: !isAuthenticated,
    });

    /**
     * Mark the session as loaded in sessionStorage on first visit
     */
    useEffect(() => {
        if (!showPreloader) return;
        try {
            sessionStorage.setItem('app-loaded', 'true');
        } catch {
            // Ignore storage errors (e.g. restricted browsing mode)
        }
    }, [showPreloader]);

    const handleLoadingComplete = () => {
        setShowPreloader(false);
    };

    /**
     * Show preloader ONLY on first visit
     */
    if (showPreloader) {
        return (
            <Preloader
                onLoadingComplete={handleLoadingComplete}
                minLoadingTime={1500}
            />
        );
    }

    return (
        <HelmetProvider>
            <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
            <BrowserRouter>
                <ScrollToTop />
                <AppRoutes />
            </BrowserRouter>
        </HelmetProvider>
    );
}
