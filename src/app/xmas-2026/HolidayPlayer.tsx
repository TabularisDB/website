import {CloseButton} from '@/components/ui/CloseButton/CloseButton';
import {MaximizeIcon, PauseIcon, PlayIcon, Volume1Icon, Volume2Icon, VolumeXIcon} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import styles from './page.module.scss';

declare global {
    interface Window {
        onYouTubeIframeAPIReady?: () => void;
    }
}

let api: Promise<void> | undefined;

function loadYouTube() {
    if (typeof YT !== 'undefined' && YT.Player) return Promise.resolve();
    api ??= new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        window.onYouTubeIframeAPIReady = resolve;
        script.onerror = () => {
            api = undefined;
            script.remove();
            reject(new Error('YouTube failed to load'));
        };
        document.head.appendChild(script);
    });
    return api;
}

function clock(seconds: number) {
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

interface HolidayPlayerProps {
    videoId: string;
    title: string;
    onClose: (reason: 'poster' | 'error') => void;
}

export function HolidayPlayer({videoId, title, onClose}: HolidayPlayerProps) {
    const container = useRef<HTMLDivElement>(null);
    const frame = useRef<HTMLDivElement>(null);
    const [player, setPlayer] = useState<YT.Player>();
    const [playing, setPlaying] = useState(false);
    const [revealed, setRevealed] = useState(false);
    const [muted, setMuted] = useState(false);
    const [volume, setVolume] = useState(100);
    const level = muted ? 0 : volume;
    const [elapsed, setElapsed] = useState(0);
    const [duration, setDuration] = useState(68);

    useEffect(() => {
        container.current?.focus({preventScroll: true});
        let disposed = false;
        let instance: YT.Player | undefined;
        const fail = () => {
            if (!disposed) onClose('error');
        };
        const timeout = window.setTimeout(fail, 15000);

        loadYouTube()
            .then(() => {
                if (disposed || !frame.current) return;
                // YouTube replaces this child with an iframe. React owns the containing div.
                instance = new YT.Player(frame.current.appendChild(document.createElement('div')), {
                    videoId,
                    host: 'https://www.youtube-nocookie.com',
                    playerVars: {autoplay: 1, playsinline: 1, controls: 0, rel: 0, origin: window.location.origin},
                    events: {
                        onReady: ({target}) => {
                            window.clearTimeout(timeout);
                            setPlayer(target);
                            setMuted(target.isMuted());
                            setVolume(target.getVolume());
                            if (target.getPlayerState() === YT.PlayerState.PLAYING) {
                                setPlaying(true);
                                setRevealed(true);
                            }
                        },
                        onStateChange: ({data, target}) => {
                            if (data === YT.PlayerState.ENDED) return onClose('poster');
                            // Keep the illustration until playback starts, then never fade again on seek or pause.
                            if (data === YT.PlayerState.PLAYING || data === YT.PlayerState.PAUSED) setRevealed(true);
                            setPlaying(data === YT.PlayerState.PLAYING);
                            setElapsed(target.getCurrentTime());
                            if (target.getDuration()) setDuration(Math.ceil(target.getDuration()));
                        },
                        onAutoplayBlocked: () => setRevealed(true),
                        onError: fail,
                    },
                });
                instance.getIframe().title = title;
            })
            .catch(fail);

        return () => {
            disposed = true;
            window.clearTimeout(timeout);
            instance?.destroy();
        };
    }, [videoId, title, onClose]);

    useEffect(() => {
        if (!player || !playing) return;
        const interval = window.setInterval(() => {
            setElapsed(player.getCurrentTime());
            setMuted(player.isMuted());
            setVolume(player.getVolume());
        }, 500);
        return () => window.clearInterval(interval);
    }, [player, playing]);

    function toggleSound() {
        if (level === 0) {
            if (volume === 0) changeVolume(50);
            else player?.unMute();
        } else {
            player?.mute();
        }
        setMuted(level > 0);
    }

    function changeVolume(value: number) {
        player?.setVolume(value);
        setVolume(value);
        if (muted && value > 0) {
            player?.unMute();
            setMuted(false);
        }
    }

    function toggleFullscreen() {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void container.current?.requestFullscreen();
    }

    return (
        <div ref={container} tabIndex={-1} className={styles.player} role="group" aria-label={title}>
            <div className={styles.frame} ref={frame} inert={!revealed} />
            <div className={styles.controls}>
                {!player ? (
                    <span role="status">Loading video…</span>
                ) : (
                    <>
                        <button
                            type="button"
                            onClick={() => (playing ? player.pauseVideo() : player.playVideo())}
                            aria-label={playing ? 'Pause' : 'Play'}
                        >
                            {playing ? <PauseIcon /> : <PlayIcon />}
                        </button>
                        <span className={styles.clock}>
                            {clock(elapsed)} / {clock(duration)}
                        </span>
                        <input
                            className={styles.seek}
                            type="range"
                            min={0}
                            max={duration}
                            value={Math.floor(elapsed)}
                            aria-label="Video position"
                            aria-valuetext={`${clock(elapsed)} of ${clock(duration)}`}
                            onChange={(event) => {
                                const time = event.currentTarget.valueAsNumber;
                                setElapsed(time);
                                player.seekTo(time, true);
                            }}
                        />
                        <button type="button" onClick={toggleSound} aria-label={level === 0 ? 'Unmute' : 'Mute'}>
                            {level === 0 ? <VolumeXIcon /> : level < 50 ? <Volume1Icon /> : <Volume2Icon />}
                        </button>
                        <input
                            className={styles.volume}
                            type="range"
                            min={0}
                            max={100}
                            value={level}
                            aria-label="Volume"
                            aria-valuetext={`${level}%`}
                            title={`Volume ${level}%`}
                            onChange={(event) => changeVolume(event.currentTarget.valueAsNumber)}
                        />
                        {document.fullscreenEnabled && (
                            <button type="button" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
                                <MaximizeIcon />
                            </button>
                        )}
                    </>
                )}
                <CloseButton onClick={() => onClose('poster')} label="Close video" tone="onDark" />
            </div>
        </div>
    );
}
