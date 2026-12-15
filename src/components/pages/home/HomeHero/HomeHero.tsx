import {DownloadButton} from '@/components/ui/DownloadButton/DownloadButton';
import {GitHubButton} from '@/components/ui/GithubButton/GithubButton';
import {TrustRow} from '@/components/ui/TrustRow/TrustRow';
import {HeroVideo} from './HeroVideo/HeroVideo';
import styles from './HomeHero.module.scss';
import {ReleasePill} from './ReleasePill/ReleasePill';

export function HomeHero() {
    return (
        <section className={styles.hero}>
            <ReleasePill />
            <h1 className={styles.tagline}>The database client your AI agent can actually use.</h1>
            <p className={styles.description}>
                Tabularis is an open-source SQL workspace for MySQL/MariaDB, SQLite and PostgreSQL, with 30+
                additional drivers available through plugins. Its MCP server lets AI agents explore schemas and run
                queries, with approval required for writes by default.
            </p>
            <div className={styles.actions}>
                <DownloadButton />
                <GitHubButton />
            </div>
            <TrustRow />
            <HeroVideo
                src="/videos/overview.mp4"
                poster="/videos/overview-hero.webp"
                posterSmall="/videos/overview-hero-800.webp"
            />
        </section>
    );
}
