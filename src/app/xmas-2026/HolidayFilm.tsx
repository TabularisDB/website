'use client';

import {COOKIE_CONSENT_CHANGED, readCookiePrefs} from '@/lib/cookieConsent';
import {ArrowUpRightIcon, PlayIcon, Volume2Icon} from 'lucide-react';
import {useCallback, useEffect, useRef, useState, type MouseEvent} from 'react';
import {HolidayPlayer} from './HolidayPlayer';
import styles from './page.module.scss';

const videoId = 'UlTS6LbW0Ro';
const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
const title = 'Our year on a Christmas tree';

function canEmbed() {
    const prefs = readCookiePrefs();
    return prefs?.measurement && prefs.marketing;
}

export function HolidayFilm() {
    const [status, setStatus] = useState<'poster' | 'open' | 'error'>('poster');
    const poster = useRef<HTMLAnchorElement>(null);

    const close = useCallback((reason: 'poster' | 'error') => {
        setStatus(reason);
        requestAnimationFrame(() => poster.current?.focus({preventScroll: true}));
    }, []);

    useEffect(() => {
        if (status !== 'open') return;
        function checkConsent() {
            if (!canEmbed()) setStatus('poster');
        }
        window.addEventListener(COOKIE_CONSENT_CHANGED, checkConsent);
        window.addEventListener('storage', checkConsent);
        return () => {
            window.removeEventListener(COOKIE_CONSENT_CHANGED, checkConsent);
            window.removeEventListener('storage', checkConsent);
        };
    }, [status]);

    function play(event: MouseEvent<HTMLAnchorElement>) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !canEmbed()) return;
        event.preventDefault();
        setStatus('open');
    }

    return (
        <figure className={styles.figure}>
            <div className={styles.film}>
                <a
                    className={styles.poster}
                    href={videoUrl}
                    ref={poster}
                    inert={status === 'open'}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={status === 'error' ? undefined : play}
                    aria-label={`Play “${title}” on YouTube, 1 minute 8 seconds`}
                >
                    <span className={styles.play}>
                        <PlayIcon size={24} fill="currentColor" aria-hidden="true" />
                    </span>
                    {title}
                    <time dateTime="PT1M8S">1:08</time>
                </a>
                {status === 'open' && <HolidayPlayer videoId={videoId} title={title} onClose={close} />}
            </div>
            <figcaption className={styles.caption} hidden={status === 'open'}>
                {status === 'error' ? (
                    <span role="alert">The player couldn’t load. Open the video on YouTube.</span>
                ) : (
                    <span>
                        <Volume2Icon size={17} aria-hidden="true" />
                        Hear the music speed up with each merge.
                    </span>
                )}
                <a href={videoUrl} target="_blank" rel="noopener noreferrer">
                    Watch on YouTube <ArrowUpRightIcon size={15} aria-hidden="true" />
                </a>
            </figcaption>
        </figure>
    );
}
