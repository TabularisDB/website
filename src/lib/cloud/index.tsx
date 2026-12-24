import type {AccordionItem} from '@/components/ui/Accordion/Accordion';
import type {RelatedLink} from '@/lib/seo/seoRelated';
import Link from 'next/link';

export interface CloudImage {
    /** Close-up shown in the page. */
    src: string;
    /** Whole window, shown when the image is enlarged. */
    full: string;
    alt: string;
    width: number;
    height: number;
}

export interface CloudStep {
    title: string;
    text: string;
    gain: string;
    image: CloudImage;
    sql?: string;
}

export interface CloudService {
    title: string;
    text: string;
    image: CloudImage;
}

export interface CloudPage {
    slug: string;
    name: string;
    logo: string;
    title: string;
    metaTitle: string;
    description: string;
    signupUrl: string;
    pluginUrl: string;
    video: {
        title: string;
        src: string;
        poster: string;
        length: string;
        duration: string;
        uploadDate: string;
        transcript: string[];
    };
    scenario: {title: string; text: string};
    steps: CloudStep[];
    services: {title: string; text: string; items: CloudService[]};
    connect: string;
    requirements: string;
    faq: AccordionItem[];
    closing: {title: string; text: string};
    related: RelatedLink[];
}

function image(name: string, width: number, height: number, alt: string): CloudImage {
    return {src: `/img/cloud/${name}.webp`, full: `/img/cloud/${name}-full.webp`, alt, width, height};
}

const NEON: CloudPage = {
    slug: 'neon',
    name: 'Neon',
    logo: '/img/cloud/neon.svg',
    title: 'Test the migration before production does',
    metaTitle: 'Neon in Tabularis: test migrations on a branch',
    description:
        'Create a Neon branch from Tabularis, run a risky migration on a full copy of your data, and bring only the tested SQL back to main. Auth, Storage, Realtime and the AI Gateway open next to your tables.',
    signupUrl: 'https://console.neon.tech/signup',
    pluginUrl: 'https://registry.tabularis.dev/plugins/neon',
    video: {
        title: 'Test a migration on a Neon branch with Tabularis',
        src: '/videos/cloud/neon.mp4',
        poster: '/videos/cloud/neon.jpg',
        length: '1:16',
        duration: 'PT1M16S',
        uploadDate: '2026-12-23',
        transcript: [
            'Every migration looks safe... until it meets real data.',
            'Connect Neon to Tabularis and pick your project. Your Postgres database opens with branches, Auth, Storage, and the AI Gateway right beside it.',
            'Our shop needs a discount column on its orders. Instead of trying that on production, create a branch. In a few seconds you have a full copy: same schema, same data.',
            "Run the migration there... and it fails. Some orders use a coupon that the script never mapped. On production, that's an incident. Here, it's a lesson.",
            'One query finds it: FRIENDS20, on 187 orders. Add the missing line, run it again, and every coupon gets its discount.',
            "Your main branch was never touched. Switch back, run the script you've already tested, and this time it just works.",
            'Need a report? Tabularis AI writes the SQL, using the models of your own Neon branch.',
            'Neon and Tabularis. Branch it. Test it. Ship it.',
        ],
    },
    scenario: {
        title: 'One script, one forgotten coupon',
        text: 'acme-shop is a demo store with 2,600 orders. It needs a discount percentage on every order that used a coupon. The script looks right, but it misses one code. This is what happened when we ran it.',
    },
    steps: [
        {
            title: 'Import the project',
            text: 'Connect your Neon account, choose a project and a branch, and import it. Tabularis builds the connection for you. Branches, Auth users and Storage buckets then sit in the Explorer next to your tables.',
            gain: 'No connection string to copy, and the whole project in one window.',
            image: image(
                'neon-import',
                900,
                563,
                'Neon import form in Tabularis with the acme-shop project, the main branch and its enabled services',
            ),
        },
        {
            title: 'Create a branch',
            text: 'Name it, keep main as the parent and click Create branch. Ours was ready in about three seconds, with the same schema and the same 2,600 orders. It opens as a separate connection, so your tabs on main stay on main.',
            gain: 'A full copy of the real data, with production left alone.',
            image: image(
                'neon-branch',
                900,
                562,
                'Branches tab with the new checkout-discounts branch ready and main as its parent',
            ),
        },
        {
            title: 'Let it fail on the branch',
            text: 'The migration adds a column that cannot be null and fills it from the coupon code. It stops with a not-null violation: some orders use a coupon the script does not know. A test database without that coupon would have let it through.',
            gain: 'The mistake costs you a minute, not an incident.',
            image: image(
                'neon-error',
                980,
                612,
                'The migration on the checkout-discounts branch failing with a not-null constraint error on discount_pct',
            ),
        },
        {
            title: 'Find the gap and close it',
            text: 'Group the orders by coupon and the cause is on screen: FRIENDS20, on 187 orders. Add the missing line and run it again. 1,038 orders are updated, at 10, 15 or 20 percent.',
            gain: 'You check the result with a query, on the data you are going to ship to.',
            sql: `ALTER TABLE orders
  ADD COLUMN discount_pct numeric(5,2) NOT NULL DEFAULT 0;

UPDATE orders
SET discount_pct = CASE coupon
  WHEN 'WELCOME10' THEN 10
  WHEN 'SPRING15'  THEN 15
  WHEN 'FRIENDS20' THEN 20
END
WHERE coupon IS NOT NULL;`,
            image: image(
                'neon-verified',
                960,
                600,
                'Corrected migration and a result grid with 10, 15 and 20 percent for the three coupons',
            ),
        },
        {
            title: 'Run the tested script on main',
            text: 'The main branch did not change while you worked. Switch back to it and run the corrected script. It goes through the first time and updates 1,038 rows, the same number you saw on the branch.',
            gain: 'The SQL that reaches production has already run once.',
            image: image(
                'neon-main',
                1180,
                737,
                'The corrected script on the main branch, executed successfully with 1,038 rows affected',
            ),
        },
        {
            title: 'Ask for the report',
            text: 'Type "Net revenue per coupon after discount" and a model from your own Neon branch writes the query. It took about three seconds here. The model receives your prompt and the database schema, and you see the SQL together with its result.',
            gain: 'No separate AI key. Neon bills the usage to your project.',
            image: image(
                'neon-ai',
                900,
                562,
                'SQL written by a Neon AI Gateway model, with net revenue for the three coupons in the result grid',
            ),
        },
    ],
    services: {
        title: 'The rest of your Neon project, same window',
        text: 'Each service opens as a tab, so you can check a user or a file without leaving your query.',
        items: [
            {
                title: 'Service overview',
                text: 'See which services a branch has enabled, its database and its Postgres version.',
                image: image('neon-overview', 1129, 593, 'Neon overview tab listing the status of six services'),
            },
            {
                title: 'Auth',
                text: 'Search users, read their profiles and sessions, create or delete them and change their role.',
                image: image('neon-auth', 1129, 593, 'Neon Auth directory with six demo users'),
            },
            {
                title: 'Storage',
                text: 'Browse a bucket, upload files up to 10 GiB and download the originals.',
                image: image('neon-storage', 1000, 525, 'Neon Storage browser listing the product-images bucket'),
            },
            {
                title: 'Realtime',
                text: 'Keep a query subscribed and see its rows change as data is committed. Neon Realtime is in beta and needs Postgres 18 or newer.',
                image: image('neon-realtime', 1129, 593, 'Live query on orders by status, updating in Tabularis'),
            },
        ],
    },
    connect:
        'Choose Add Connection, then Neon. Paste an account API key or reuse your Neon CLI login, pick a project and import a branch.',
    requirements:
        'The plugin is a preview. It needs Tabularis 0.33.0 or newer and Node.js 22 or newer. Using Neon models in Tabularis AI needs plugin 0.5.0 and Tabularis 0.38.0.',
    faq: [
        {
            question: 'Do I need this plugin to use Neon?',
            answer: (
                <>
                    No. If you only need SQL, the PostgreSQL plugin and a Neon connection string are enough. See the{' '}
                    <Link href="/wiki/connections#managed-postgresql-with-neon">connection guide</Link>. This plugin
                    adds branches, Auth, Storage, Functions, Realtime and the AI Gateway.
                </>
            ),
        },
        {
            question: 'What does it cost?',
            answer: (
                <>
                    Tabularis and the plugin are free and open source. Neon charges for its own service, and branches
                    and AI models count towards your usage there. Check the{' '}
                    <a href="https://neon.com/pricing" target="_blank" rel="noopener noreferrer">
                        current Neon plans
                    </a>
                    .
                </>
            ),
        },
        {
            question: 'Where are my Neon credentials stored?',
            answer: 'Tabularis keeps the account key and the database passwords in its own secret store. The plugin interface can save them but cannot read them back.',
        },
        {
            question: 'What is still missing?',
            answer: (
                <>
                    The visual controls that change tables and columns are off, so schema changes go through SQL as in
                    the example above. The{' '}
                    <a
                        href="https://github.com/TabularisDB/neon-plugin#features-and-current-limits"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        README
                    </a>{' '}
                    lists every current limit.
                </>
            ),
        },
        {
            question: 'How are Neon and Tabularis related?',
            answer: (
                <>
                    Neon supports Tabularis through its{' '}
                    <Link href="/blog/neon-open-source-program">Open Source Program</Link> with Postgres and AI Gateway
                    credits. The sign-up links on this page carry no referral code.
                </>
            ),
        },
    ],
    closing: {
        title: 'Try your next migration on a branch',
        text: 'Create a Neon project, import it into Tabularis and break things where it is safe.',
    },
    related: [
        {href: '/cloud/supabase', label: 'Supabase in Tabularis'},
        {href: '/wiki/cloud-plugins', label: 'Cloud plugins documentation'},
        {href: '/wiki/ai-assistant', label: 'AI assistant documentation'},
        {href: '/blog/neon-plugin-workspaces', label: 'Using Neon in Tabularis'},
    ],
};

const SUPABASE: CloudPage = {
    slug: 'supabase',
    name: 'Supabase',
    logo: '/img/cloud/supabase.svg',
    title: 'Find the exposed table before launch day',
    metaTitle: 'Supabase in Tabularis: find and fix exposed tables',
    description:
        'Import a Supabase project into Tabularis, read its security advisors next to your tables, and close an exposed table with two SQL statements. The warning, the data and the fix stay in one window.',
    signupUrl: 'https://supabase.com/dashboard/sign-up',
    pluginUrl: 'https://registry.tabularis.dev/plugins/supabase',
    video: {
        title: 'Find and fix an exposed Supabase table with Tabularis',
        src: '/videos/cloud/supabase.mp4',
        poster: '/videos/cloud/supabase.jpg',
        length: '1:11',
        duration: 'PT1M11S',
        uploadDate: '2026-12-23',
        transcript: [
            'Launch day is close. Is every table in your Supabase project really protected?',
            'Connect your account in Tabularis, pick the project, and import it. The Session pooler is already selected, so it works on IPv4 networks too.',
            'The overview shows every service at a glance: database, Auth, Realtime, Storage. All healthy.',
            "But healthy isn't the same as safe. Advisors reports one error: a public table, with row level security turned off.",
            "Open it, and you see what's at stake. 180 emergency contacts, names and phone numbers, that anyone with the project's public key could read.",
            'The fix is two statements, in the same window. Turn on row level security, and let people read only their own contacts.',
            'Refresh Advisors. No issues found. The warning, the data, and the fix: all in one place.',
            'Supabase and Tabularis. Find the gap before your users do.',
        ],
    },
    scenario: {
        title: 'A healthy project with an open door',
        text: 'trailbook is a demo hiking app, almost ready to launch. Every service is up. One table was created without row level security, and it holds the emergency contacts. This is how we found it and closed it.',
    },
    steps: [
        {
            title: 'Import the project',
            text: 'Connect your account with a personal access token, choose the project and enter the database password. The Session pooler is already selected because it works on IPv4 networks. The direct connection is there if you need it.',
            gain: 'Working connection settings from the first try.',
            image: image(
                'supabase-import',
                900,
                563,
                'Supabase import form in Tabularis with the trailbook project and the Session pooler selected',
            ),
        },
        {
            title: 'Check the services',
            text: 'Database, connection pooler, Auth, Data API, Realtime and Storage report their live status in one tab. All six are healthy, but that says nothing about who can read what.',
            gain: 'You can rule out an outage before looking anywhere else.',
            image: image(
                'supabase-overview',
                1129,
                706,
                'Supabase overview tab with six healthy services, the region and the Postgres version',
            ),
        },
        {
            title: 'Read the advisors',
            text: 'The Supabase database linter reports one error: public.emergency_contacts is public, and row level security is not enabled on it.',
            gain: 'The warning appears next to the table it talks about.',
            image: image(
                'supabase-advisors',
                960,
                600,
                'Security advisors reporting that row level security is disabled on public.emergency_contacts',
            ),
        },
        {
            title: 'See what is at stake',
            text: "Open the table from the Explorer: 180 rows, each with a hiker, a contact name and a phone number. Tabularis masks the phone column on screen. The Data API did not: with the project's public key, it returned all 180 rows.",
            gain: 'You judge the risk from the data, not from a rule name.',
            image: image(
                'supabase-table',
                1040,
                650,
                'The emergency_contacts table with invented names and a masked phone column',
            ),
        },
        {
            title: 'Fix it with SQL',
            text: 'Turn on row level security, then add one policy. Signed-in hikers read their own contacts. Everyone else reads nothing.',
            gain: 'The fix is plain SQL, ready to go into your migrations.',
            sql: `ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hikers read their own contacts"
  ON emergency_contacts FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id);`,
            image: image(
                'supabase-fix',
                1100,
                687,
                'Both row level security statements executed successfully in the Tabularis console',
            ),
        },
        {
            title: 'Check again',
            text: 'Refresh Advisors: no issues found. We also asked the Data API again with the same public key. It returned 0 contacts, and the public list of trails still worked.',
            gain: 'You launch knowing the table is closed.',
            image: image('supabase-clean', 960, 600, 'Security advisors showing no issues after the fix'),
        },
    ],
    services: {
        title: 'More of your Supabase project, same window',
        text: 'Service tabs only read, so looking around never changes your project. Each one links to the matching dashboard page.',
        items: [
            {
                title: 'Performance advisors',
                text: 'The linter also points out performance problems, such as indexes that no query has used.',
                image: image('supabase-performance', 1000, 525, 'Performance advisors listing unused indexes'),
            },
            {
                title: 'Visual EXPLAIN',
                text: 'Run EXPLAIN ANALYZE on a query and see which step takes the time.',
                image: image('supabase-explain', 1296, 680, 'Visual EXPLAIN diagram of a query on hikes and trails'),
            },
            {
                title: 'Edge Functions',
                text: 'Deployed functions with their status, their version and whether they verify the JWT.',
                image: image('supabase-functions', 1129, 593, 'Edge Functions tab with two active functions'),
            },
            {
                title: 'Storage',
                text: 'Your buckets, and which of them serve files without authentication.',
                image: image('supabase-storage', 1200, 630, 'Storage tab with one public and one private bucket'),
            },
        ],
    },
    connect:
        'Choose Add Connection, then Supabase. Paste a personal access token, pick a project and enter its database password.',
    requirements: 'The plugin is a preview. It needs Tabularis 0.33.0 or newer and Node.js 22 or newer.',
    faq: [
        {
            question: 'Do I need this plugin to use Supabase?',
            answer: 'No. A Supabase database is Postgres, so the PostgreSQL plugin and a connection string are enough for SQL. This plugin adds the project import, service health, advisors, branches, Edge Functions and Storage buckets.',
        },
        {
            question: 'What does it cost?',
            answer: (
                <>
                    Tabularis and the plugin are free and open source. Supabase charges for its own service. Check the{' '}
                    <a href="https://supabase.com/pricing" target="_blank" rel="noopener noreferrer">
                        current Supabase plans
                    </a>
                    .
                </>
            ),
        },
        {
            question: 'Can the plugin change my project?',
            answer: 'The service tabs cannot: they never create, deploy, pause or delete anything. SQL is different. Statements you run and rows you edit change the database, with the rights of the user you imported.',
        },
        {
            question: 'Where are my Supabase credentials stored?',
            answer: 'The access token and the database password go to the system keychain. The plugin interface can save them but cannot read them back.',
        },
        {
            question: 'How are Supabase and Tabularis related?',
            answer: 'This is a plugin by the Tabularis project. Supabase does not sponsor or endorse it. The sign-up links on this page carry no referral code.',
        },
    ],
    closing: {
        title: 'Check your project before you launch',
        text: 'Create a Supabase project, or import the one you have, and see what the advisors say.',
    },
    related: [
        {href: '/cloud/neon', label: 'Neon in Tabularis'},
        {href: '/wiki/cloud-plugins', label: 'Cloud plugins documentation'},
        {href: '/wiki/visual-explain', label: 'Visual EXPLAIN documentation'},
        {href: '/wiki/installing-plugins', label: 'Installing plugins'},
    ],
};

const PAGES = [NEON, SUPABASE];

export function getAllCloudPages(): CloudPage[] {
    return PAGES;
}

export function getCloudPageBySlug(slug: string): CloudPage | undefined {
    return PAGES.find((page) => page.slug === slug);
}
