import {CopyIcon} from 'lucide-react';
import hljs from 'highlight.js/lib/core';
import pgsql from 'highlight.js/lib/languages/pgsql';
import {CopyButton} from '@/components/ui/CopyButton/CopyButton';
import styles from './SqlSnippet.module.scss';

hljs.registerLanguage('pgsql', pgsql);

export function SqlSnippet({sql}: {sql: string}) {
    return (
        <div className={styles.snippet}>
            <div className={styles.header}>
                <span>SQL</span>
                <CopyButton text={sql} icon={<CopyIcon />} className={styles.copy} />
            </div>
            <pre>
                <code
                    className="hljs language-pgsql"
                    dangerouslySetInnerHTML={{__html: hljs.highlight(sql, {language: 'pgsql'}).value}}
                />
            </pre>
        </div>
    );
}
