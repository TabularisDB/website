'use client';

import Image from 'next/image';
import {useEffect, useRef, useState} from 'react';
import {LightboxOverlay} from '@/components/ui/LightboxOverlay/LightboxOverlay';
import {useScrollLock} from '@/hooks/useScrollLock';
import type {CloudImage} from '@/lib/cloud';
import styles from './ZoomableImage.module.scss';

const noop = () => {};

export function ZoomableImage({image}: {image: CloudImage}) {
    const [open, setOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);

    useScrollLock(open);

    useEffect(() => {
        if (!open) return;
        const button = buttonRef.current;
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false);
        };
        window.addEventListener('keydown', handleKey);
        return () => {
            window.removeEventListener('keydown', handleKey);
            button?.focus();
        };
    }, [open]);

    return (
        <>
            <button
                ref={buttonRef}
                type="button"
                className={styles.button}
                onClick={() => setOpen(true)}
                aria-label={`Enlarge screenshot: ${image.alt}`}
            >
                <Image src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" />
            </button>

            {open && (
                <LightboxOverlay
                    src={image.full}
                    alt={image.alt}
                    hasMultiple={false}
                    onClose={() => setOpen(false)}
                    onPrev={noop}
                    onNext={noop}
                />
            )}
        </>
    );
}
