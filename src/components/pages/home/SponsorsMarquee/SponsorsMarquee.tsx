'use client';

import {SponsorModal} from '@/components/pages/sponsors/SponsorModal/SponsorModal';
import {Sponsor, SPONSORS} from '@/lib/sponsors';
import {GITHUB_SPONSORS} from '@/lib/sponsors/github';
import {ArrowRight} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import {useState} from 'react';
import styles from './SponsorsMarquee.module.scss';

export function SponsorsMarquee() {
    const [activeSponsor, setActiveSponsor] = useState<Sponsor | null>(null);

    return (
        <div className={styles.marquee}>
            <Link href="/sponsors" className={styles.marqueeLink}>
                {GITHUB_SPONSORS.length > 0 && (
                    <span className={styles.avatars}>
                        {GITHUB_SPONSORS.slice(0, 6).map(({login, avatarUrl}) => (
                            <Image key={login} src={avatarUrl} alt="" width={36} height={36} />
                        ))}
                    </span>
                )}
                <span>
                    {GITHUB_SPONSORS.length
                        ? 'Meet our GitHub Sponsors and partners'
                        : 'Meet our sponsors and partners'}
                    <ArrowRight size={16} aria-hidden="true" />
                </span>
            </Link>
            <div className={styles.trackWrapper}>
                <div className={styles.track}>
                    {[0, 1].map((copy) => (
                        <div key={copy} className={styles.group} aria-hidden={copy === 1 ? true : undefined}>
                            {SPONSORS.map((sponsor) => (
                                <button
                                    key={sponsor.id}
                                    type="button"
                                    className={styles.item}
                                    aria-label={`About ${sponsor.name}`}
                                    tabIndex={copy === 1 ? -1 : undefined}
                                    onClick={() => setActiveSponsor(sponsor)}
                                >
                                    {(sponsor.logoImgCompact ?? sponsor.logoImg) && (
                                        <Image
                                            src={(sponsor.logoImgCompact ?? sponsor.logoImg)!}
                                            alt=""
                                            width={28}
                                            height={28}
                                            className={sponsor.invertLogoOnLight ? 'theme-invert-on-light' : undefined}
                                        />
                                    )}
                                    <span className={styles.name}>{sponsor.name}</span>
                                </button>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {activeSponsor && <SponsorModal sponsor={activeSponsor} onClose={() => setActiveSponsor(null)} />}
        </div>
    );
}
