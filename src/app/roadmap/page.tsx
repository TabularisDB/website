import {JsonLd} from '@/components/layout/JsonLd';
import {InitiativeCard} from '@/components/pages/roadmap/InitiativeCard/InitiativeCard';
import {Button} from '@/components/ui/Button/Button';
import {CalloutBlock} from '@/components/ui/CalloutBlock/CalloutBlock';
import {DiscordIcon, GitHubIcon} from '@/components/ui/Icons/SocialIcons';
import {ogImages} from '@/lib/og/registry';
import {getAllInitiativeMetas, type InitiativeStatus} from '@/lib/roadmap';
import {buildBreadcrumbJsonLd} from '@/lib/seo';
import {SOCIAL_URLS} from '@/lib/social';
import {Hammer, MapIcon, Milestone, Rocket, UsersIcon} from 'lucide-react';
import type {Metadata} from 'next';
import type {ComponentType} from 'react';
import styles from './RoadmapPage.module.scss';

const path = '/roadmap';
const title = 'Roadmap | Tabularis';
const description =
    'Explore active Tabularis projects, planned features and shipped work. Follow each initiative on GitHub.';

export const metadata: Metadata = {
    title,
    description,
    alternates: {canonical: path},
    openGraph: {
        type: 'website',
        url: path,
        title,
        description,
        images: ogImages(path, 'Tabularis Roadmap'),
    },
    twitter: {card: 'summary_large_image'},
};

const STATUS_ORDER: InitiativeStatus[] = ['in-progress', 'planned', 'done'];

const CATEGORY_LABEL: Record<InitiativeStatus, string> = {
    'in-progress': 'In progress',
    planned: 'Planned',
    done: 'Shipped',
};

const STATUS_ICON: Record<InitiativeStatus, ComponentType<{className?: string}>> = {
    'in-progress': Hammer,
    planned: Milestone,
    done: Rocket,
};

export default function RoadmapPage() {
    const metas = getAllInitiativeMetas();

    const groups = STATUS_ORDER.map((status) => ({
        status,
        items: metas.filter((meta) => meta.status === status),
    })).filter((group) => group.items.length > 0);

    return (
        <div className="container with-gap">
            <JsonLd
                data={[
                    buildBreadcrumbJsonLd([
                        {name: 'Home', path: '/'},
                        {name: 'Roadmap', path: '/roadmap'},
                    ]),
                ]}
            />

            <header className="page-header">
                <span className="eyebrow">
                    <MapIcon />
                    Roadmap
                </span>
                <h1 className="title">What we're building in Tabularis</h1>
                <p className="description">
                    Explore each project or follow the work on GitHub. Plans can change as contributors test ideas and
                    share feedback.
                </p>
                {groups.length > 1 && (
                    <nav className={styles.navigation} aria-label="Roadmap sections">
                        {groups.map(({status, items}) => (
                            <a key={status} href={`#${status}`}>
                                {CATEGORY_LABEL[status]} <span>{items.length}</span>
                            </a>
                        ))}
                    </nav>
                )}
            </header>

            <div className={styles.categoriesWrapper}>
                {groups.map((group) => {
                    const StatusIcon = STATUS_ICON[group.status];

                    return (
                        <section key={group.status} id={group.status} className={styles.category}>
                            <h2 className="category-title">
                                <StatusIcon aria-hidden="true" />
                                {CATEGORY_LABEL[group.status]}
                            </h2>

                            <div className={styles.grid}>
                                {group.items.map((meta) => (
                                    <InitiativeCard key={meta.slug} meta={meta} />
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>

            <CalloutBlock
                title="Help shape the roadmap"
                actions={
                    <>
                        <Button href="/contribute#issues">
                            <UsersIcon />
                            Find an issue
                        </Button>
                        <Button href={`${SOCIAL_URLS.github}/discussions`} variant="secondary">
                            <GitHubIcon />
                            Discuss an idea
                        </Button>
                        <Button href={SOCIAL_URLS.discord} variant="secondary">
                            <DiscordIcon />
                            Join Discord
                        </Button>
                    </>
                }
            >
                Pick an open issue and leave a comment before you start. If you have a new idea, tell us what you're
                trying to do and where you get stuck.
            </CalloutBlock>
        </div>
    );
}
