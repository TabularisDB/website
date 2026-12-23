import {Button} from '@/components/ui/Button/Button';
import {ArrowUpRightIcon, HeartIcon, SnowflakeIcon} from 'lucide-react';
import type {Metadata} from 'next';
import {HolidayFilm} from './HolidayFilm';
import styles from './page.module.scss';

const title = 'Happy holidays from Tabularis · 2026';
const description = 'A holiday message for everyone who helped build Tabularis in its first year.';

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
                    You reported bugs, translated the app, built plugins, and shared it with friends. Thank you for
                    spending this first year with us.
                </p>
            </header>
            <HolidayFilm />
            <section className={styles.support} aria-labelledby="support-title">
                <div>
                    <h2 id="support-title">Help keep Tabularis free and open source</h2>
                    <p>A one-time gift helps pay for code signing and the servers we use to ship releases.</p>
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
