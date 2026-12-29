import {SponsorsGrid} from '@/components/pages/sponsors/SponsorsGrid/SponsorsGrid';
import {Button} from '@/components/ui/Button/Button';
import {CalloutBlock} from '@/components/ui/CalloutBlock/CalloutBlock';
import {GitHubIcon} from '@/components/ui/Icons/SocialIcons';
import {ogImages} from '@/lib/og/registry';
import {GITHUB_SPONSORS} from '@/lib/sponsors/github';
import {Building2Icon, HandshakeIcon, HeartIcon, StarIcon} from 'lucide-react';
import type {Metadata} from 'next';
import Image from 'next/image';
import styles from './SponsorsPage.module.scss';

const path = '/sponsors';
const title = 'Sponsors and supporters | Tabularis';
const description = 'Meet the people and organizations who help keep Tabularis free and open source.';
const sponsorUrl = 'https://github.com/sponsors/TabularisDB';

export const metadata: Metadata = {
    title,
    description,
    alternates: {canonical: path},
    openGraph: {
        type: 'website',
        url: path,
        title,
        description,
        images: ogImages(path, 'Tabularis sponsors and supporters'),
    },
    twitter: {card: 'summary_large_image'},
};

function GitHubSponsors() {
    if (!GITHUB_SPONSORS.length) return null;

    return (
        <section id="github-sponsors" className={styles.group} aria-labelledby="github-title">
            <header className={styles.heading}>
                <h2 id="github-title" className="category-title">
                    <GitHubIcon />
                    GitHub Sponsors
                </h2>
                <Button href={sponsorUrl} variant="secondary" size="sm" aria-label="Sponsor on GitHub">
                    <HeartIcon className={styles.heart} size={16} aria-hidden="true" />
                    <span>
                        Sponsor<span className={styles.platform}> on GitHub</span>
                    </span>
                </Button>
            </header>
            <ul className={styles.profiles}>
                {GITHUB_SPONSORS.map(({login, name, avatarUrl}) => (
                    <li key={login}>
                        <a
                            href={`https://github.com/${login}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.profile}
                        >
                            <span className={styles.portrait}>
                                <Image src={avatarUrl} alt="" width={72} height={72} />
                                <HeartIcon aria-hidden="true" fill="currentColor" />
                            </span>
                            <span className={styles.identity}>
                                {name || `@${login}`}
                                {name && <span className={styles.login}>@{login}</span>}
                            </span>
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default function SponsorsPage() {
    return (
        <div className={`container ${styles.page}`}>
            <header className="page-header">
                <span className="eyebrow">
                    <StarIcon />
                    Sponsors
                </span>
                <h1 className="title">Our sponsors and supporters</h1>
                <p className="description">
                    Thank you to our public and private sponsors for keeping Tabularis free and open source.
                </p>
            </header>

            <GitHubSponsors />

            <section className={styles.group}>
                <header className={styles.heading}>
                    <h2 className="category-title">
                        <Building2Icon aria-hidden="true" />
                        Partners
                    </h2>
                    <Button href="/sponsors/become" variant="secondary" size="sm">
                        <HandshakeIcon size={16} aria-hidden="true" />
                        Become a sponsor
                    </Button>
                </header>
                <SponsorsGrid />
            </section>

            <CalloutBlock
                title="Support Tabularis"
                actions={
                    <>
                        <Button href="/sponsors/become" size="sm">
                            <HandshakeIcon />
                            Become a sponsor
                        </Button>
                        <Button href={sponsorUrl} variant="secondary" size="sm">
                            <GitHubIcon />
                            Sponsor on GitHub
                        </Button>
                    </>
                }
            >
                Put your product in front of developers who work with databases every day, or support development
                personally through GitHub Sponsors.
            </CalloutBlock>
        </div>
    );
}
