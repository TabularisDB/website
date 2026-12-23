'use client';

import {ArrowUpRightIcon, PlayIcon} from 'lucide-react';
import {useState} from 'react';
import styles from './page.module.scss';

const videoId = 'UlTS6LbW0Ro';
const title = 'Every PR merged into Tabularis in 2026, on a Christmas tree';

export function HolidayFilm() {
    const [playing, setPlaying] = useState(false);

    return (
        <figure>
            <div className={styles.film}>
                {playing ? (
                    <iframe
                        title={title}
                        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1`}
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                    />
                ) : (
                    <button
                        type="button"
                        onClick={() => setPlaying(true)}
                        aria-label="Play our holiday video on YouTube"
                    >
                        <span>
                            <PlayIcon size={28} fill="currentColor" aria-hidden="true" />
                        </span>
                    </button>
                )}
            </div>
            <figcaption className={styles.caption}>
                {title}
                <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer">
                    Watch on YouTube <ArrowUpRightIcon size={15} aria-hidden="true" />
                </a>
            </figcaption>
        </figure>
    );
}
