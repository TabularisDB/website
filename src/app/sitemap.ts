export const dynamic = 'force-static';

import type {MetadataRoute} from 'next';
import {getAllCloudPages} from '@/lib/cloud';
import {getAllWikiPages} from '@/lib/wiki';
import {getAllPosts, getAllAuthorHandles} from '@/lib/blog/posts';
import {AUTHORS} from '@/lib/blog/authors';
import {getAllSeoPages, getSeoPagePath} from '@/lib/seo/seoPages';
import {getAllInitiativeSlugs} from '@/lib/roadmap';
import {getAllVideoDemos} from '@/lib/videos';
import {getActiveBounties} from '@/lib/plugins/bounties';
import {getKindSlug, getPublishedKinds} from '@/lib/plugins/kinds';

const BASE_URL = 'https://tabularis.dev';

export default function sitemap(): MetadataRoute.Sitemap {
    const wikiPages = getAllWikiPages();
    const posts = getAllPosts();
    const seoPages = getAllSeoPages();
    const initiativeSlugs = getAllInitiativeSlugs();
    const videos = getAllVideoDemos();

    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: BASE_URL,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 1,
        },
        {
            url: `${BASE_URL}/wiki`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${BASE_URL}/blog`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${BASE_URL}/plugins`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        ...getAllCloudPages().map(({slug}) => ({
            url: `${BASE_URL}/cloud/${slug}`,
            lastModified: new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.7,
        })),
        ...getPublishedKinds().map((kind) => ({
            url: `${BASE_URL}/plugins/${getKindSlug(kind.key)}`,
            lastModified: new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
        })),
        {
            url: `${BASE_URL}/plugins/bounties`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.75,
        },
        ...getActiveBounties().map((bounty) => ({
            url: `${BASE_URL}/plugins/bounties/${bounty.id}`,
            lastModified: new Date(),
            changeFrequency: 'weekly' as const,
            priority: 0.6,
        })),
        {
            url: `${BASE_URL}/contribute`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.75,
        },
        {
            url: `${BASE_URL}/contribute/leaderboard`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.6,
        },
        {
            url: `${BASE_URL}/roadmap`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${BASE_URL}/solutions`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${BASE_URL}/compare`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${BASE_URL}/demos`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.75,
        },
        {
            url: `${BASE_URL}/survey`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: `${BASE_URL}/brand`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.4,
        },
        {
            url: `${BASE_URL}/download`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${BASE_URL}/changelog`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.7,
        },
        {
            url: `${BASE_URL}/skill`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${BASE_URL}/sponsors`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: `${BASE_URL}/sponsors/become`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: `${BASE_URL}/subscribe`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.5,
        },
        {
            url: `${BASE_URL}/privacy-policy`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.2,
        },
        {
            url: `${BASE_URL}/cookie-policy`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.2,
        },
    ];

    const wikiRoutes: MetadataRoute.Sitemap = wikiPages.map((page) => ({
        url: `${BASE_URL}/wiki/${page.slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.8,
    }));

    const blogRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
        url: `${BASE_URL}/blog/${post.slug}`,
        lastModified: new Date(post.date),
        changeFrequency: 'yearly',
        priority: 0.6,
    }));

    const seoRoutes: MetadataRoute.Sitemap = seoPages.map((page) => ({
        url: `${BASE_URL}${getSeoPagePath(page.section, page.slug)}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.8,
    }));

    const roadmapRoutes: MetadataRoute.Sitemap = initiativeSlugs.map((slug) => ({
        url: `${BASE_URL}/roadmap/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.75,
    }));

    const videoRoutes: MetadataRoute.Sitemap = videos.map((video) => ({
        url: `${BASE_URL}/demos/${video.slug}`,
        lastModified: new Date(video.uploadDate),
        changeFrequency: 'monthly',
        priority: 0.7,
    }));

    const authorRoutes: MetadataRoute.Sitemap = getAllAuthorHandles()
        .filter((handle) => handle in AUTHORS)
        .map((handle) => ({
            url: `${BASE_URL}/blog/author/${handle}`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.5,
        }));

    return [
        ...staticRoutes,
        ...wikiRoutes,
        ...blogRoutes,
        ...seoRoutes,
        ...roadmapRoutes,
        ...videoRoutes,
        ...authorRoutes,
    ];
}
