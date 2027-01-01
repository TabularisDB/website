import {JsonLd} from '@/components/layout/JsonLd';
import {CopyButton} from '@/components/ui/CopyButton/CopyButton';
import {ogImages} from '@/lib/og/registry';
import {buildBreadcrumbJsonLd} from '@/lib/seo';
import {BotIcon, CopyIcon} from 'lucide-react';
import type {Metadata} from 'next';
import Link from 'next/link';
import styles from './SkillPage.module.scss';

const path = '/skill';
const title = 'Database Skill for Coding Agents | Tabularis';
const description =
    'Install the Tabularis database skill for Claude Code, Codex or Cursor, connect Tabularis MCP and choose which connections your agent can use.';

// shortcut: GitHub install command, switch to the tabularis.dev command once #2176 ships.
const INSTALL_COMMAND = 'npx skills add TabularisDB/tabularis --skill tabularis-database';
const SKILL_SOURCE = 'https://github.com/TabularisDB/tabularis/blob/main/skills/tabularis-database/SKILL.md';
const EXAMPLE_PROMPT =
    'On Demo SQLite, show me how many pending orders would be marked as paid. Show me the SQL and leave the data unchanged.';

export const metadata: Metadata = {
    title,
    description,
    alternates: {canonical: path},
    openGraph: {
        type: 'website',
        url: path,
        title,
        description,
        images: ogImages(path, 'Tabularis database skill for coding agents'),
    },
    twitter: {card: 'summary_large_image'},
};

export default function SkillPage() {
    return (
        <div className="container">
            <JsonLd
                data={[
                    buildBreadcrumbJsonLd([
                        {name: 'Home', path: '/'},
                        {name: 'Agent skill', path},
                    ]),
                ]}
            />

            <header className="page-header">
                <span className="eyebrow">
                    <BotIcon />
                    Agent skill
                </span>
                <h1 className="title">Let your coding agent work with your databases</h1>
                <p className="description">
                    The Tabularis database skill teaches Claude Code, Codex and Cursor to inspect schemas, answer data
                    questions and preview changes through Tabularis MCP. You decide which connections it can reach.
                </p>
            </header>

            <div className={styles.content}>
                <section aria-labelledby="install">
                    <h2 id="install">1. Install the skill</h2>
                    <p>
                        Run this from your project directory. It installs the skill for that project only and skips
                        Tabularis&apos;s internal contributor skills.
                    </p>
                    <div className={styles.command}>
                        <pre>
                            <code>{INSTALL_COMMAND}</code>
                        </pre>
                        <CopyButton text={INSTALL_COMMAND} icon={<CopyIcon />} label="Copy" className={styles.copy} />
                    </div>
                    <p>
                        The skill grants no database access by itself. Access comes from the Tabularis MCP server, set
                        up in the next two steps.
                    </p>
                </section>

                <section aria-labelledby="connect">
                    <h2 id="connect">2. Connect Tabularis MCP</h2>
                    <ol>
                        <li>
                            <Link href="/download">Install Tabularis</Link> and save the connection you want to use.
                        </li>
                        <li>
                            Open <strong>MCP Server → Setup</strong> and click <strong>Install Config</strong> next to
                            your agent.
                        </li>
                        <li>
                            Restart the agent and check that it lists the <code>tabularis</code> MCP tools.
                        </li>
                    </ol>
                </section>

                <section aria-labelledby="access">
                    <h2 id="access">3. Choose the allowed connections</h2>
                    <p>
                        Open <strong>MCP Server → Safety → Connection access</strong>. Turn on{' '}
                        <strong>Disable all connections for MCP by default</strong> and pick only the profiles the agent
                        needs under <strong>Allowed connections for MCP</strong>. For exploring, turn on{' '}
                        <Link href="/wiki/mcp-readonly-mode">read-only mode</Link>. You never give credentials to the
                        agent.
                    </p>
                </section>

                <section aria-labelledby="example">
                    <h2 id="example">4. Try a read-only example</h2>
                    <p>Ask your agent, using a connection with test data:</p>
                    <blockquote>{EXAMPLE_PROMPT}</blockquote>
                    <p>
                        The agent finds the connection, reads the schema and runs a <code>SELECT</code> that counts the
                        matching rows. It shows you the <code>UPDATE</code> it would run and stops. Nothing changes.
                    </p>
                    <p>
                        That preview is only the agent&apos;s proposal. If you later ask it to apply the change, the
                        write goes through Tabularis, which can hold it for your{' '}
                        <Link href="/wiki/mcp-approval-gates">approval in the app</Link> and blocks it in read-only
                        mode.
                    </p>
                </section>

                <section aria-labelledby="troubleshooting">
                    <h2 id="troubleshooting">Troubleshooting</h2>
                    <ul>
                        <li>
                            <strong>The agent has no Tabularis tools:</strong> click <strong>Install Config</strong>{' '}
                            again and restart the agent.
                        </li>
                        <li>
                            <strong>A connection is missing:</strong> check that MCP access is not paused and that the
                            profile is selected in <strong>Allowed connections for MCP</strong>.
                        </li>
                    </ul>
                </section>

                <p className={styles.links}>
                    Read the <a href={SKILL_SOURCE}>skill source</a> or the full{' '}
                    <Link href="/wiki/mcp-server">MCP Server guide</Link>.
                </p>
            </div>
        </div>
    );
}
