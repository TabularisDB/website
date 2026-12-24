import {JsonLd} from '@/components/layout/JsonLd';
import {CloudHero} from '@/components/pages/cloud/CloudHero/CloudHero';
import {CloudJourney} from '@/components/pages/cloud/CloudJourney/CloudJourney';
import {CloudServices} from '@/components/pages/cloud/CloudServices/CloudServices';
import {CloudStart} from '@/components/pages/cloud/CloudStart/CloudStart';
import {CloudVideo} from '@/components/pages/cloud/CloudVideo/CloudVideo';
import {SignupButton} from '@/components/pages/cloud/SignupButton/SignupButton';
import {Accordion} from '@/components/ui/Accordion/Accordion';
import {Breadcrumbs} from '@/components/ui/Breadcrumbs/Breadcrumbs';
import {CalloutBlock} from '@/components/ui/CalloutBlock/CalloutBlock';
import {RelatedLinks} from '@/components/ui/RelatedLinks/RelatedLinks';
import {getAllCloudPages, getCloudPageBySlug} from '@/lib/cloud';
import {ogImages} from '@/lib/og/registry';
import {buildBreadcrumbJsonLd, buildVideoObjectJsonLd} from '@/lib/seo';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import styles from './CloudPage.module.scss';

interface PageProps {
    params: Promise<{slug: string}>;
}

export const dynamicParams = false;

export function generateStaticParams() {
    return getAllCloudPages().map(({slug}) => ({slug}));
}

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
    const {slug} = await params;
    const page = getCloudPageBySlug(slug);
    if (!page) return {};

    const path = `/cloud/${slug}`;
    const title = `${page.metaTitle} | Tabularis`;

    return {
        title,
        description: page.description,
        alternates: {canonical: path},
        openGraph: {
            type: 'website',
            url: path,
            title,
            description: page.description,
            siteName: 'Tabularis',
            images: ogImages(path, `${page.name} in Tabularis: ${page.title}`),
        },
        twitter: {card: 'summary_large_image'},
    };
}

export default async function CloudPage({params}: PageProps) {
    const {slug} = await params;
    const page = getCloudPageBySlug(slug);
    if (!page) notFound();

    return (
        <div className="container with-gap">
            <JsonLd
                data={[
                    buildBreadcrumbJsonLd([
                        {name: 'Home', path: '/'},
                        {name: 'Docs', path: '/wiki'},
                        {name: 'Cloud Plugins', path: '/wiki/cloud-plugins'},
                        {name: page.name, path: `/cloud/${slug}`},
                    ]),
                    buildVideoObjectJsonLd({
                        title: page.video.title,
                        description: page.description,
                        src: page.video.src,
                        poster: page.video.poster,
                        uploadDate: page.video.uploadDate,
                        duration: page.video.duration,
                    }),
                ]}
            />

            <div>
                <Breadcrumbs
                    crumbs={[
                        {label: 'Docs', href: '/wiki/'},
                        {label: 'Cloud Plugins', href: '/wiki/cloud-plugins'},
                        {label: page.name},
                    ]}
                />
                <CloudHero page={page} />
            </div>

            <CloudVideo name={page.name} video={page.video} />
            <CloudJourney page={page} />
            <CloudServices services={page.services} />
            <CloudStart page={page} />

            <section className={styles.faq} aria-labelledby="faq">
                <h2 id="faq" className={styles.title}>
                    Good to know
                </h2>
                <Accordion items={page.faq} />
            </section>

            <CalloutBlock
                title={page.closing.title}
                actions={<SignupButton name={page.name} href={page.signupUrl} placement="closing" />}
            >
                {page.closing.text}
            </CalloutBlock>

            <RelatedLinks links={page.related} />
        </div>
    );
}
