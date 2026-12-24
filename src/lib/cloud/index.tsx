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
    /** Tighter close-up for phones, where the desktop one would be too small to read. */
    phone: {src: string; width: number; height: number};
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

function image(name: string, size: [number, number], phoneSize: [number, number], alt: string): CloudImage {
    return {
        src: `/img/cloud/${name}.webp`,
        full: `/img/cloud/${name}-full.webp`,
        alt,
        width: size[0],
        height: size[1],
        phone: {src: `/img/cloud/${name}-phone.webp`, width: phoneSize[0], height: phoneSize[1]},
    };
}

const NEON: CloudPage = {
    slug: 'neon',
    name: 'Neon',
    logo: '/img/cloud/neon.svg',
    title: 'One customer ticket. One window.',
    metaTitle: 'Neon in Tabularis: branches, Auth, AI, Storage, Functions',
    description:
        'A customer used a discount code and still paid full price. Find them in Neon Auth, let the AI write the query, test the fix on a branch, watch it land on production and send the new invoice, all in Tabularis.',
    signupUrl: 'https://console.neon.tech/signup',
    pluginUrl: 'https://registry.tabularis.dev/plugins/neon',
    video: {
        title: 'Solve a customer ticket with Neon and Tabularis',
        src: '/videos/cloud/neon.mp4',
        poster: '/videos/cloud/neon.jpg',
        length: '1:38',
        duration: 'PT1M38S',
        uploadDate: '2026-12-24',
        transcript: [
            'A customer writes: "I used my discount code, but I paid full price." To answer, you open the Neon console, a SQL client, a file browser, a terminal, an AI chat. Or... just one window.',
            "Connect your Neon account, pick the project, and import it. There's no connection string to copy.",
            "First: who is writing? Neon Auth sits right next to your tables. And here's Mia.",
            "So, what went wrong? Tabularis AI can run on the models of your own Neon branch. Ask in plain English, and it writes the SQL for you. And Mia isn't alone: 213 orders lost their discount.",
            'How do you fix that, without risking production? Create a branch: a full copy of your database, in seconds. Run the fix there first, and check it. Not a single order left without its discount.',
            'Now run it for real. The fix on the left... and on the right, a live query on production. The orders correct themselves in front of you. No refresh.',
            'Mia still needs a corrected invoice. Upload it to Neon Storage, right next to the old one.',
            'Then run the Neon Function that queues her email. And she gets the right total.',
            'One ticket, closed, in one window. Neon, in Tabularis.',
        ],
    },
    scenario: {
        title: 'The ticket',
        text: 'Mia Berg writes to our demo store, named after the classic northwind sample database: "I used my discount code, but I paid full price." Answering usually means the Neon console, a SQL client, a file browser, a terminal and an AI chat. We closed the ticket in Tabularis alone, one service at a time.',
    },
    steps: [
        {
            title: 'Import the project',
            text: 'Connect your Neon account, choose a project and a branch, and import it. Tabularis builds the connection. Branches, Auth, Storage, Functions, Realtime and the AI Gateway then sit in the Explorer, above your tables.',
            gain: 'No connection string to copy, and the whole project in one place.',
            image: image(
                'neon-import',
                [1310, 819],
                [602, 397],
                'Neon import form in Tabularis with the northwind project, the main branch and its enabled services',
            ),
        },
        {
            title: 'Find out who is writing',
            text: 'Open Auth, search for "mia" and pick the user. You see the profile, the role and the sessions. From the same tab you can also create users, change a role or delete an account.',
            gain: 'You know who you are answering without opening another dashboard.',
            image: image('neon-auth', [1129, 706], [594, 390], 'Neon Auth profile of the demo user Mia Berg in Tabularis'),
        },
        {
            title: 'Ask what went wrong',
            text: 'We typed: "How many orders have a coupon but no discount, and how much did those customers overpay?" A model from the Neon branch wrote this query. The answer: 213 orders and $7,269.23 too much. Mia is one of many.',
            gain: 'No separate AI key. Neon bills the usage to your project.',
            sql: `SELECT
    COUNT(*) AS order_count,
    SUM(o.subtotal * c.percent / 100.0)
      AS total_overpaid
FROM orders o
JOIN coupons c ON o.coupon = c.code
WHERE o.coupon IS NOT NULL
  AND o.discount_pct = 0;`,
            image: image(
                'neon-ai',
                [1129, 706],
                [610, 420],
                'SQL written by a Neon AI Gateway model, with 213 orders and 7,269.23 overpaid in the result grid',
            ),
        },
        {
            title: 'Try the fix on a copy',
            text: 'Create a branch from main. Ours was ready in about five seconds, with the same schema and the same 2,600 orders. The fix updates 213 rows there, and a second query confirms that no order is left without its discount.',
            gain: 'Production does not change while you test.',
            sql: `UPDATE orders
SET discount_pct = coupons.percent,
    total = round(subtotal
    * (1 - coupons.percent / 100.0), 2)
FROM coupons
WHERE orders.coupon = coupons.code
  AND orders.discount_pct = 0;`,
            image: image(
                'neon-branch',
                [1129, 706],
                [612, 420],
                'The fix and its check on the fix-discounts branch, with zero orders left without a discount',
            ),
        },
        {
            title: 'Watch it land on production',
            text: 'Split the window: the tested SQL on the left, a live query on the right, both on main. Press Run and the discounts and totals on the right change on their own, less than a second after the update. Neon Realtime is in beta and needs Postgres 18 or newer.',
            gain: 'You see production change, instead of refreshing until it does.',
            image: image(
                'neon-live',
                [1376, 860],
                [562, 453],
                'Split view on the main branch: the update on the left and a live query with the corrected orders on the right',
            ),
        },
        {
            title: 'Replace the invoice',
            text: 'Open the invoices bucket, choose the file and confirm. The corrected invoice appears next to the original. You can also download files, or read and edit short text files, without leaving the tab.',
            gain: 'No second tool just to move one file.',
            image: image(
                'neon-storage',
                [1129, 706],
                [601, 363],
                'Neon Storage browser with the corrected invoice listed next to the original in the invoices bucket',
            ),
        },
        {
            title: 'Tell the customer',
            text: "The store has a Neon Function that queues the invoice email. Send it the order number and it answers with status 200, Mia's address and the new total: $116.82 instead of $129.80.",
            gain: 'The ticket ends in the window where it started.',
            image: image(
                'neon-function',
                [1129, 706],
                [600, 403],
                'Invoking the sendinvoice Neon Function, which answers that the email is queued with a total of 116.82',
            ),
        },
    ],
    services: {
        title: 'More that comes with the plugin',
        text: 'Each service opens as a tab next to your queries, on the branch you imported.',
        items: [
            {
                title: 'Service overview',
                text: 'See which services a branch has enabled, its database and its Postgres version.',
                image: image('neon-overview', [1129, 593], [540, 588], 'Neon overview tab listing the status of six services'),
            },
            {
                title: 'Branch management',
                text: 'Create, rename and delete branches. Each one opens as its own connection, so your tabs on main stay on main.',
                image: image('neon-branches', [1129, 593], [419, 553], 'Branches tab with the new fix-discounts branch and its parent main'),
            },
            {
                title: 'AI models',
                text: 'Try the models of your branch with a short prompt, then pick one for the SQL assistant.',
                image: image('neon-gateway', [1129, 593], [565, 465], 'AI Gateway tab with the list of models open'),
            },
            {
                title: 'Function editor',
                text: 'Write a function in TypeScript, check it and deploy it. Logs and environment variables are in the same tab.',
                image: image('neon-editor', [1129, 593], [650, 383], 'TypeScript source of the sendinvoice function in the editor'),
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
        title: 'Close your next ticket in one window',
        text: 'Create a Neon project, import it into Tabularis and keep the database, the users, the files and the functions together.',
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
    title: 'Launch is tomorrow. What did you miss?',
    metaTitle: 'Supabase in Tabularis: five checks before launch',
    description:
        'Five checks for a Supabase app before launch day: service health, exposed tables, slow queries, public files and open functions. Tabularis shows the answers next to your data, where you can fix them with SQL.',
    signupUrl: 'https://supabase.com/dashboard/sign-up',
    pluginUrl: 'https://registry.tabularis.dev/plugins/supabase',
    video: {
        title: 'Five checks before you launch a Supabase app, with Tabularis',
        src: '/videos/cloud/supabase.mp4',
        poster: '/videos/cloud/supabase.jpg',
        length: '1:31',
        duration: 'PT1M31S',
        uploadDate: '2026-12-24',
        transcript: [
            "Your app works. You launch tomorrow. But do you know what a stranger can read? Or what gets slow, once real users show up? Let's check.",
            'Connect your Supabase account, and import the project. The pooler that works on any network is already picked for you.',
            "Is everything running? Database, Auth, Realtime, Storage: all healthy. But healthy isn't the same as ready.",
            'What can strangers read? Advisors found a public table with no row level security. Open it: 180 emergency contacts, names and phone numbers. Two statements lock it down. Refresh... and the error is gone.',
            'What will be slow? Advisors flags a missing index. And Visual Explain shows what it costs: a scan of the whole table, just to show twenty hikes. Add the index, run it again: twelve times faster.',
            'Which files are public? Trail photos should be. ID documents, definitely not. One line of SQL makes that bucket private.',
            "And which functions answer without a login? This one does. It's a public share link, so that's fine. But now, you know.",
            'Five checks, one window, before launch day. Supabase, in Tabularis.',
        ],
    },
    scenario: {
        title: 'An app that works, the day before launch',
        text: 'trailbook is a demo hiking app. Every page loads, and that says nothing about who can read its data or how it copes with real users. We ran five checks in Tabularis. One table was open to everyone, one query read far too much, and one bucket was public by mistake.',
    },
    steps: [
        {
            title: 'Import the project',
            text: 'Connect your account with a personal access token, choose the project and enter the database password. The Session pooler is already selected because it works on IPv4 networks. The direct connection is there if you need it.',
            gain: 'Working connection settings from the first try.',
            image: image(
                'supabase-import',
                [1310, 819],
                [602, 460],
                'Supabase import form in Tabularis with the trailbook project and the Session pooler selected',
            ),
        },
        {
            title: 'Is everything running?',
            text: 'Database, connection pooler, Auth, Data API, Realtime and Storage report their live status in one tab. All six are healthy here. The next four checks are the ones a status page cannot do for you.',
            gain: 'You rule out an outage before looking anywhere else.',
            image: image(
                'supabase-overview',
                [1129, 706],
                [564, 407],
                'Supabase overview tab with six healthy services, the region and the Postgres version',
            ),
        },
        {
            title: 'What can strangers read?',
            text: "The security advisor reports one error: public.emergency_contacts has no row level security. The table holds 180 contacts, with names and phone numbers. We asked the Data API with the project's public key, and it returned all 180.",
            gain: 'The warning sits next to the table it talks about.',
            image: image(
                'supabase-advisors',
                [1376, 860],
                [500, 273],
                'Security advisor reporting that row level security is disabled on public.emergency_contacts',
            ),
        },
        {
            title: 'Close the table',
            text: 'Turn on row level security and add one policy: signed-in hikers read their own contacts, everyone else reads nothing. Refresh the advisor and the error is gone. We asked the Data API again: 0 contacts, while the public list of trails still worked.',
            gain: 'The fix is plain SQL, ready to go into your migrations.',
            sql: `ALTER TABLE emergency_contacts
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY
  "Hikers read their own contacts"
  ON emergency_contacts FOR SELECT
  TO authenticated USING (
    (SELECT auth.uid()) = profile_id
  );`,
            image: image(
                'supabase-fix',
                [1129, 706],
                [594, 374],
                'Both row level security statements executed successfully in the Tabularis console',
            ),
        },
        {
            title: 'What will be slow?',
            text: 'The performance advisor flags a foreign key without an index on hikes. Visual EXPLAIN shows what that costs: to list the last 20 hikes of one trail, Postgres scans a table of 396,000 rows. With the index, the same query went from 25.78 ms to 2.17 ms.',
            gain: 'You find it before your users do.',
            sql: `CREATE INDEX hikes_trail_recent_idx
  ON hikes (trail_id, hiked_on DESC);`,
            image: image(
                'supabase-explain',
                [1316, 822],
                [581, 252],
                'Visual EXPLAIN of the slow query, with one sequential scan and an execution time of 25.78 ms',
            ),
        },
        {
            title: 'Which files are public?',
            text: 'The Storage tab lists the buckets and tells you which ones serve files without authentication. Ours were both public. That is right for trail photos and wrong for ID documents, so one UPDATE makes that bucket private.',
            gain: 'You find the wrong bucket before someone else does.',
            sql: `UPDATE storage.buckets
SET public = false
WHERE id = 'id-documents';`,
            image: image(
                'supabase-storage',
                [1129, 706],
                [449, 236],
                'Storage tab after the fix, with trail-photos public and id-documents private',
            ),
        },
        {
            title: 'Which functions skip the login?',
            text: 'The Edge Functions tab shows the status, the version and the JWT check of every deployed function. share-card answers without a login because it builds public share links. A false you did not expect is worth a look before launch.',
            gain: 'Open endpoints are a decision, not a surprise.',
            image: image(
                'supabase-functions',
                [1129, 706],
                [551, 148],
                'Edge Functions tab with JWT verification on for trail-weather and off for share-card',
            ),
        },
    ],
    services: {
        title: 'More that helps before launch',
        text: 'Service tabs only read, so looking around never changes your project. Preview and persistent branches are listed too, if your Supabase plan includes them.',
        items: [
            {
                title: 'Performance advisor',
                text: 'Foreign keys without an index, indexes that no query has used, and a link to the advice for each one.',
                image: image('supabase-performance', [1129, 593], [600, 380], 'Performance advisor listing an unindexed foreign key'),
            },
            {
                title: 'Visual EXPLAIN, after the fix',
                text: 'Run it again after a change and compare. Here an index scan has replaced the scan of the whole table.',
                image: image('supabase-explain-fast', [1410, 740], [581, 252], 'Visual EXPLAIN with an index scan and 2.17 ms execution'),
            },
            {
                title: 'Table data',
                text: 'Browse, filter and edit rows. Sensitive columns such as phone numbers are masked on screen.',
                image: image('supabase-table', [1129, 593], [422, 449], 'The emergency_contacts table with a masked phone column'),
            },
            {
                title: 'A clean report',
                text: 'Refresh the advisors after every fix, until there is nothing left to report.',
                image: image('supabase-clean', [1440, 756], [400, 224], 'Security advisor showing no issues after the fix'),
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
