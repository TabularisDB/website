'use client';

import {PlayIcon} from 'lucide-react';
import {useRef, useState} from 'react';
import {Accordion} from '@/components/ui/Accordion/Accordion';
import {trackEvent} from '@/lib/analytics';
import type {CloudPage} from '@/lib/cloud';
import {isSmallScreen} from '@/lib/cloud/smallScreen';
import styles from './CloudVideo.module.scss';

/** Fills a phone with the video, sideways when the browser allows it. */
function enterFullscreen(video: HTMLVideoElement) {
    // iPhones have no requestFullscreen: without playsInline they open the player full screen by themselves.
    video
        .requestFullscreen?.()
        .then(() => {
            const orientation = screen.orientation as ScreenOrientation & {
                lock?: (orientation: 'landscape') => Promise<void>;
            };
            return orientation.lock?.('landscape');
        })
        .catch(() => {});
}

/**
 * Narrated video with burned-in subtitles. Unlike VideoPlayer it never starts on
 * its own: it has a voice track, so it waits for a click and then plays with sound.
 * On a phone it plays full screen, because the subtitles are too small in the page.
 */
export function CloudVideo({name, video}: {name: string; video: CloudPage['video']}) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [started, setStarted] = useState(false);

    const play = () => {
        setStarted(true);
        trackEvent('cloud-video', 'play', name);
        const video = videoRef.current;
        if (!video) return;
        video.focus();
        video.play().catch(() => {});
        if (isSmallScreen()) enterFullscreen(video);
    };

    return (
        <section className={styles.section} aria-label={`${name} video`}>
            <div className={styles.frame}>
                <video
                    ref={videoRef}
                    src={video.src}
                    poster={video.poster}
                    preload="none"
                    controls={started}
                    tabIndex={started ? 0 : -1}
                    className={styles.video}
                    aria-label={video.title}
                />
                {!started && (
                    <button type="button" className={styles.play} onClick={play}>
                        <span className={styles.label}>
                            <PlayIcon size={18} fill="currentColor" aria-hidden="true" />
                            Watch with sound ({video.length})
                        </span>
                    </button>
                )}
            </div>
            <Accordion
                items={[
                    {
                        question: 'Read the transcript',
                        answer: (
                            <div className={styles.transcript}>
                                {video.transcript.map((line) => (
                                    <p key={line}>{line}</p>
                                ))}
                            </div>
                        ),
                    },
                ]}
            />
        </section>
    );
}
