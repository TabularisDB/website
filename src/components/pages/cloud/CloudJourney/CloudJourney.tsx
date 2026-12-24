import {CheckIcon, CopyIcon, RouteIcon} from 'lucide-react';
import {ZoomableImage} from '@/components/pages/cloud/ZoomableImage/ZoomableImage';
import {CopyButton} from '@/components/ui/CopyButton/CopyButton';
import type {CloudPage} from '@/lib/cloud';
import styles from './CloudJourney.module.scss';

export function CloudJourney({page}: {page: CloudPage}) {
    return (
        <section className={styles.section} aria-labelledby="journey">
            <header className="section-header">
                <span className="eyebrow">
                    <RouteIcon aria-hidden="true" /> Step by step
                </span>
                <h2 className="title" id="journey">
                    {page.scenario.title}
                </h2>
                <p className="description">{page.scenario.text}</p>
            </header>

            <ol className={styles.steps}>
                {page.steps.map((step, index) => (
                    <li key={step.title} className={styles.step}>
                        <div className={styles.text}>
                            <span className={styles.number}>Step {index + 1}</span>
                            <h3 className={styles.title}>{step.title}</h3>
                            <p className={styles.description}>{step.text}</p>
                            {step.sql && (
                                <div className={styles.code}>
                                    <pre>
                                        <code>{step.sql}</code>
                                    </pre>
                                    <CopyButton text={step.sql} icon={<CopyIcon />} className={styles.copy} />
                                </div>
                            )}
                            <p className={styles.gain}>
                                <CheckIcon size={18} aria-hidden="true" />
                                {step.gain}
                            </p>
                        </div>
                        <ZoomableImage image={step.image} />
                    </li>
                ))}
            </ol>
        </section>
    );
}
