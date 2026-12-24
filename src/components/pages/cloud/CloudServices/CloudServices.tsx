import {LayoutGridIcon} from 'lucide-react';
import {ZoomableImage} from '@/components/pages/cloud/ZoomableImage/ZoomableImage';
import type {CloudPage} from '@/lib/cloud';
import styles from './CloudServices.module.scss';

export function CloudServices({services}: {services: CloudPage['services']}) {
    return (
        <section className={styles.section} aria-labelledby="services">
            <header className="section-header">
                <span className="eyebrow">
                    <LayoutGridIcon aria-hidden="true" /> Services
                </span>
                <h2 className="title" id="services">
                    {services.title}
                </h2>
                <p className="description">{services.text}</p>
            </header>

            <div className={styles.grid}>
                {services.items.map((service) => (
                    <article key={service.title} className={styles.item}>
                        <ZoomableImage image={service.image} />
                        <h3 className={styles.title}>{service.title}</h3>
                        <p className={styles.text}>{service.text}</p>
                    </article>
                ))}
            </div>
        </section>
    );
}
