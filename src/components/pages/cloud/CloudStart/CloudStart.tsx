import {PlugIcon, RocketIcon} from 'lucide-react';
import {SignupButton} from '@/components/pages/cloud/SignupButton/SignupButton';
import {Button} from '@/components/ui/Button/Button';
import {DownloadButton} from '@/components/ui/DownloadButton/DownloadButton';
import type {CloudPage} from '@/lib/cloud';
import styles from './CloudStart.module.scss';

export function CloudStart({page}: {page: CloudPage}) {
    return (
        <section className={styles.section} aria-labelledby="start">
            <header className="section-header">
                <span className="eyebrow">
                    <RocketIcon aria-hidden="true" /> Get started
                </span>
                <h2 className="title" id="start">
                    Set it up in three steps
                </h2>
            </header>

            <ol className={styles.steps}>
                <li className={styles.step}>
                    <h3 className={styles.title}>1. Create a {page.name} account</h3>
                    <p className={styles.text}>Sign up and create a project. Already have one? Go to step 2.</p>
                    <SignupButton name={page.name} href={page.signupUrl} placement="start" />
                </li>
                <li className={styles.step}>
                    <h3 className={styles.title}>2. Get Tabularis</h3>
                    <p className={styles.text}>Free and open source, for Windows, macOS and Linux.</p>
                    <DownloadButton />
                </li>
                <li className={styles.step}>
                    <h3 className={styles.title}>3. Install the plugin and import</h3>
                    <p className={styles.text}>{page.connect}</p>
                    <Button href={page.pluginUrl} variant="secondary" size="lg">
                        <PlugIcon size={18} aria-hidden="true" /> Get the plugin
                    </Button>
                </li>
            </ol>

            <p className={styles.requirements}>{page.requirements}</p>
        </section>
    );
}
