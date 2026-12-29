'use client';
import clsx from 'clsx';
import {Diagram} from './Diagram/Diagram';
import {ProductDescription} from './ProductDescription/ProductDescription';
import styles from './ProductOverview.module.scss';
import {DatabaseIcon} from 'lucide-react';

export function ProductOverview() {
    return (
        <section className={clsx(styles.section, 'section')}>
            <div className={styles.gridBackground} aria-hidden="true" />

            <div className={styles.content}>
                <header className="section-header">
                    <span className="eyebrow">
                        <DatabaseIcon />
                        What it is
                    </span>
                    <h2 className="title">A SQL client built for a world where agents write queries too.</h2>
                    <p className="description">
                        Work on the same saved connection from the SQL editor or an MCP client. Tabularis includes setup
                        for Claude Desktop, Claude Code, Codex, Grok Build, Devin Desktop and Antigravity.
                    </p>
                </header>

                <Diagram />
                <ProductDescription />
            </div>
        </section>
    );
}
