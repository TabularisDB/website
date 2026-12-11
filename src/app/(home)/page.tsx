'use client';

import {useEffect} from 'react';
import {useRouter} from 'next/navigation';

// Preserve previously shared links to the overview on the home page.
export default function HomePage() {
    const router = useRouter();
    useEffect(() => {
        function openLegacyLink() {
            if (window.location.hash === '#overview') {
                router.replace('/overview' + window.location.search, {scroll: false});
            }
        }
        openLegacyLink();
        window.addEventListener('hashchange', openLegacyLink);
        return () => window.removeEventListener('hashchange', openLegacyLink);
    }, [router]);
    return null;
}
