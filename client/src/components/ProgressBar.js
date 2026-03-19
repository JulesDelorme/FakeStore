'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';

NProgress.configure({ showSpinner: false, speed: 400, minimum: 0.1 });

export default function ProgressBar() {
    const pathname = usePathname();
    const searchParams = useSearchParams();

    useEffect(() => {
        // When the component mounts (initial load), done() is called. 
        // This is less useful in Next.js App Router as we don't catch the "start" easily without using Router events which are not fully exposed.
        // However, for navigation, Next.js doesn't natively expose "routeChangeStart" in App Router yet.
        // A common workaround is to use interaction with links or `useTransition`.
        // But simply triggering done on path change gives a sense of completion.
        // To properly show start, we often wrap Link or use a global transition context.
        // For this simple enhancement, we will try to simulate it by creating a small "start" effect when params change if possible, 
        // or just rely on the fact that NProgress.done() is called.

        // Actually, a better "fake" loading is to start it briefly on mount if we could, but let's stick to the change detection.

        NProgress.done();
        return () => {
            NProgress.start(); // This is a bit hacky: when the component unmounts (route change starts in some architectures), we start. 
            // But in Next.js App Router, layout doesn't unmount on page change. 
            // So this useEffect actually runs on every path change because of the dependency array.
        };
    }, [pathname, searchParams]);

    // A more robust way in Next.js 14 is hard without a wrapping Context that intercepts clicks. 
    // But let's try a valid Next.js App Router approach: 
    // Since we can't easily detect "start" of navigation globally without wrapping every Link, 
    // We will assume that any change in pathname/searchParams means navigation *completed*.

    // To show the bar *during* navigation, typically we need `useTransition` in the components triggering the navigation.
    // Given the constraints, we might just assume smooth transitions or use a simple hack:
    // We can attach a click listener to the document to start the bar on link clicks.

    useEffect(() => {
        const handleAnchorClick = (event) => {
            const anchor = event.target.closest('a');
            if (anchor && anchor.href && anchor.href.startsWith(window.location.origin) && !anchor.target) {
                if (anchor.href !== window.location.href) {
                    NProgress.start();
                }
            }
        };

        document.addEventListener('click', handleAnchorClick);
        return () => document.removeEventListener('click', handleAnchorClick);
    }, []);

    return null;
}
