'use client';

import {ArrowRightIcon} from 'lucide-react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useEffect, useRef} from 'react';
import {CloseButton} from '@/components/ui/CloseButton/CloseButton';
import {VideoPlayer} from '@/components/ui/VideoPlayer/VideoPlayer';
import {useScrollLock} from '@/hooks/useScrollLock';
import styles from './VideoModal.module.scss';

export function VideoModal({description}: {description: string}) {
    const router = useRouter();
    const dialogRef = useRef<HTMLDialogElement>(null);
    useScrollLock(true);

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, []);

    const close = () => router.replace('/' + window.location.search, {scroll: false});

    return (
        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-labelledby="overview-title"
            aria-describedby="overview-description"
            onCancel={(event) => {
                event.preventDefault();
                close();
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) close();
            }}
        >
            <div>
                <header className={styles.header}>
                    <h2 id="overview-title">Tabularis product overview</h2>
                    <CloseButton onClick={close} label="Close video" />
                </header>
                <VideoPlayer
                    src="/videos/overview.mp4"
                    poster="/videos/overview.jpg"
                    wrapperClassName={styles.player}
                    videoClassName={styles.video}
                    ariaLabel="Tabularis product overview"
                />
                <footer className={styles.footer}>
                    <p id="overview-description">{description}</p>
                    <Link href="/demos">Browse all demos <ArrowRightIcon size={16} aria-hidden="true" /></Link>
                </footer>
            </div>
        </dialog>
    );
}
