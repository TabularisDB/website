import clsx from 'clsx';
import Image from 'next/image';
import {CloudIcon, PlugIcon} from 'lucide-react';
import {Button} from '@/components/ui/Button/Button';
import {SignupButton} from '@/components/pages/cloud/SignupButton/SignupButton';
import type {CloudPage} from '@/lib/cloud';
import styles from './CloudHero.module.scss';

export function CloudHero({page}: {page: CloudPage}) {
    return (
        <header className={clsx('page-header', styles.header)}>
            <div className={styles.logos}>
                <span className={styles.logo}>
                    <Image src="/img/tabularis-app-icon.svg" alt="" width={56} height={56} />
                </span>
                <span className={styles.plus} aria-hidden="true">
                    +
                </span>
                <span className={styles.logo}>
                    <Image src={page.logo} alt="" width={56} height={56} />
                </span>
            </div>
            <span className="eyebrow">
                <CloudIcon aria-hidden="true" />
                {page.name} plugin, preview
            </span>
            <h1 className="title">{page.title}</h1>
            <p className="description">{page.description}</p>
            <div className={styles.actions}>
                <SignupButton name={page.name} href={page.signupUrl} placement="hero" />
                <Button href={page.pluginUrl} variant="secondary" size="lg">
                    <PlugIcon size={18} aria-hidden="true" /> Get the plugin
                </Button>
            </div>
        </header>
    );
}
