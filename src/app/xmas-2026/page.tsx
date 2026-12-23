import {Button} from '@/components/ui/Button/Button';
import {ArrowUpRightIcon, HeartIcon, SnowflakeIcon} from 'lucide-react';
import type {Metadata} from 'next';
import {HolidayFilm} from './HolidayFilm';
import styles from './page.module.scss';

const title = 'Happy holidays from Tabularis · 2026';
const description = 'A holiday thank-you to everyone who used Tabularis or helped build it in its first year.';

export const metadata: Metadata = {
    title,
    description,
    robots: {index: false, follow: false},
    openGraph: {title, description, url: '/xmas-2026'},
    twitter: {card: 'summary', title, description},
};

export default function ChristmasPage() {
    return (
        <main className={styles.page}>
            <header className={styles.greeting}>
                <span className={styles.date}>
                    <SnowflakeIcon size={18} aria-hidden="true" />
                    December 2026
                </span>
                <h1>
                    Happy holidays
                    <br />
                    from <span>Tabularis</span>
                </h1>
                <p>
                    On January 26, the first commit landed in a little project called <code>debba.sql</code>. Two days
                    later, it became Tabularis.
                </p>
                <p>
                    Thank you to everyone who used Tabularis this year and to everyone who helped build it, from the
                    first bug report to the latest pull request.
                </p>
            </header>
            <HolidayFilm />
            <section className={styles.tree} aria-labelledby="tree-title">
                <div>
                    <h2 id="tree-title">One ornament per merged pull request</h2>
                    <p>The bigger the change, the bigger the ornament.</p>
                    <ul className={styles.legend}>
                        <li>Features</li>
                        <li>Bug fixes</li>
                        <li>Other changes</li>
                    </ul>
                </div>
                <dl className={styles.totals}>
                    <div>
                        <dt>Merged PRs</dt>
                        <dd>1,831</dd>
                    </div>
                    <div>
                        <dt>Contributors</dt>
                        <dd>200+</dd>
                    </div>
                    <div>
                        <dt>Repositories</dt>
                        <dd>29</dd>
                    </div>
                </dl>
            </section>
            <section className={styles.support} aria-labelledby="support-title">
                <div>
                    <h2 id="support-title">A little gift for Tabularis</h2>
                    <p>
                        If you’d like to leave something under the tree, a <strong>one-time donation</strong> of any
                        size helps us pay for code signing and the servers we use to ship updates.
                    </p>
                </div>
                <Button href="https://github.com/sponsors/TabularisDB?frequency=one-time" size="lg">
                    <HeartIcon size={18} aria-hidden="true" />
                    Donate on GitHub
                    <ArrowUpRightIcon size={18} aria-hidden="true" />
                </Button>
            </section>
        </main>
    );
}
