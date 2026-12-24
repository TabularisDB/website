'use client';

import Image from 'next/image';
import {useEffect, useRef, useState} from 'react';
import {LightboxOverlay} from '@/components/ui/LightboxOverlay/LightboxOverlay';
import {useScrollLock} from '@/hooks/useScrollLock';
import type {CloudImage} from '@/lib/cloud';
import {isSmallScreen} from '@/lib/cloud/smallScreen';
import styles from './ZoomableImage.module.scss';

const noop = () => {};

export function ZoomableImage({image}: {image: CloudImage}) {
    const [open, setOpen] = useState(false);
    // Fitted to a phone, the enlarged window is no larger than the page image: show the close-up at full size instead.
    const [pannable, setPannable] = useState(false);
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
                onClick={() => {
                    setPannable(isSmallScreen());
                    setOpen(true);
                }}
                aria-label={`Enlarge screenshot: ${image.alt}`}
            >
                <Image src={image.src} alt={image.alt} width={1660} height={1080} loading="lazy" />
            </button>

            {open && (
                <LightboxOverlay
                    src={pannable ? image.close : image.src}
                    alt={image.alt}
                    hasMultiple={false}
                    pannable={pannable}
                    counter={pannable ? 'Drag to see the rest' : undefined}
                    onClose={() => setOpen(false)}
                    onPrev={noop}
                    onNext={noop}
                />
            )}
        </>
    );
}
