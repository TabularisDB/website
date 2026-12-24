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
    title: 'Your Neon services, next to your tables',
    metaTitle: 'Neon in Tabularis: branches, Auth, AI, Storage, Functions',
    description:
        'Import a Neon project into Tabularis and work on it in one window. Create branches, manage Auth users, watch live queries, move files, deploy functions and let the AI models of your branch write the SQL.',
    signupUrl: 'https://console.neon.tech/signup',
    pluginUrl: 'https://registry.tabularis.dev/plugins/neon',
    video: {
        title: 'Neon in Tabularis: Auth, AI, branches, live queries, files and functions',
        src: '/videos/cloud/neon.mp4',
        poster: '/videos/cloud/neon.jpg',
        length: '1:37',
        duration: 'PT1M37S',
        uploadDate: '2026-12-24',
        transcript: [
            'A customer writes: "I used my discount code, but I paid full price." To answer, you open the Neon console, a SQL client, a file browser, a terminal, an AI chat. Or... just one window.',
            "Connect your Neon account, pick the project, and import it. There's no connection string to copy.",
            'First, find the customer. Neon Auth sits right next to your tables. Search a name, and open the profile.',
            'What went wrong? Tabularis AI can run on the models of your own Neon branch. Ask in plain English, and it writes the SQL for you. The answer: 213 orders lost their discount.',
            'How do you fix that, without risking production? Create a branch: a full copy of your database, in seconds. Run the fix there first, and check it. Not a single order left without its discount.',
            'Now run it for real. The fix on the left... and on the right, a live query on production. The orders correct themselves in front of you. No refresh.',
            'The customer also needs a corrected invoice. Upload it to Neon Storage, right next to the old one.',
            'Then call a Neon Function to queue the invoice email. The response shows the new total.',
            'Users, branches, files, functions: all in one window. Neon, in Tabularis.',
        ],
    },
    scenario: {
        title: 'What you can do with the plugin',
        text: 'Every step uses a different part of your Neon project. Follow them in order, or open only the service you need. The screenshots come from a demo shop, so the names and numbers in them are examples.',
    },
    steps: [
        {
            title: 'Import your project',
            text: 'Connect your Neon account, choose a project and a branch, and import it. Tabularis builds the connection. Branches, Auth, Storage, Functions, Realtime and the AI Gateway then sit in the Explorer, above your tables.',
            gain: 'No connection string to copy.',
            image: image(
                'neon-import',
                [1310, 819],
                [602, 397],
                'Neon import form in Tabularis with the northwind project, the main branch and its enabled services',
            ),
        },
        {
            title: 'Manage your users',
            text: 'Open Auth and search the people who signed up to your app. Each one has a profile, a role and a list of sessions. From the same tab you can create users, change a role or delete an account.',
            gain: 'No second dashboard to look up an account.',
            image: image('neon-auth', [1129, 706], [594, 390], 'Neon Auth in Tabularis, with the profile, role and sessions of a demo user'),
        },
        {
            title: 'Ask for a query in plain English',
            text: 'Describe what you want to know, and a model from your Neon branch writes the SQL in the editor. Read it, run it, and the result opens below. Here we asked how many orders have a coupon but no discount, and how much those customers overpaid.',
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
            title: 'Test changes on a branch',
            text: 'A branch is a copy of your database, with the same schema and the same data. Ours was ready in about five seconds. Run an update or a migration there, check the result and keep the SQL that works. This one adds the discounts that were missing.',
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
                'An update and a query that checks it, both run on a test branch, with zero orders left without a discount',
            ),
        },
        {
            title: 'Watch your data change live',
            text: 'Start a live query in Realtime and its rows update by themselves when the data changes. Split the window to run SQL on the left and see the effect on the right. Neon Realtime is in beta and needs Postgres 18 or newer.',
            gain: 'You see what a change does without refreshing.',
            image: image(
                'neon-live',
                [1376, 860],
                [562, 453],
                'Split view with an SQL update on the left and a live query showing the updated orders on the right',
            ),
        },
        {
            title: 'Browse and upload files',
            text: 'Open a bucket in Storage to list its files. Upload a new one, download or delete the ones you have, and read or edit short text files in the same tab.',
            gain: 'No second tool just to move one file.',
            image: image(
                'neon-storage',
                [1129, 706],
                [601, 363],
                'Neon Storage in Tabularis, listing the text files of a bucket called invoices',
            ),
        },
        {
            title: 'Call your functions',
            text: 'Choose a Neon Function, write the request and send it. The status and the response appear right below. The function in the screenshot takes an order number and queues the invoice email.',
            gain: 'No terminal needed to test an endpoint.',
            image: image(
                'neon-function',
                [1129, 706],
                [600, 403],
                'A request sent to a Neon Function, with status 200 and a JSON response that says the email is queued',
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
                    The visual controls that change tables and columns are off, so schema changes go through SQL. The{' '}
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
        title: 'Bring your Neon project into Tabularis',
        text: 'Create a project, or import the one you have, and keep the database, the users, the files and the functions in one window.',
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
    title: 'See what needs fixing in your Supabase project',
    metaTitle: 'Supabase in Tabularis: advisors, health, Storage, functions',
    description:
        'Import a Supabase project into Tabularis and check service health, exposed tables, slow queries, public files and open functions. The answers sit next to your data, where you can fix what you find with SQL.',
    signupUrl: 'https://supabase.com/dashboard/sign-up',
    pluginUrl: 'https://registry.tabularis.dev/plugins/supabase',
    video: {
        title: 'Supabase in Tabularis: five checks for your project',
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
        title: 'Five checks for any project',
        text: 'Import the project, then look at its health, security, speed, files and functions. Repeat the checks whenever something changes. The screenshots come from a demo hiking app, so the names and numbers in them are examples.',
    },
    steps: [
        {
            title: 'Import your project',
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
            text: 'Database, connection pooler, Auth, Data API, Realtime and Storage report their live status in one tab, with the region and the Postgres version. Start here when your app does not respond.',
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
            text: "The security advisor lists risks such as a public table without row level security. Anyone with your project's public key may be able to read a table like that. Each finding names the table and links to the fix.",
            gain: 'The warning sits next to the table it talks about.',
            image: image(
                'supabase-advisors',
                [1376, 860],
                [500, 273],
                'Security advisor reporting that row level security is disabled on public.emergency_contacts',
            ),
        },
        {
            title: 'Close an open table',
            text: 'Turn on row level security and add a policy that says who can read what. In this example, signed-in users read their own contacts and everyone else reads nothing. Refresh the advisor and the error is gone.',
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
            text: 'The performance advisor flags foreign keys without an index. Visual EXPLAIN shows what a query costs without one: a scan of the whole table. Add the index, run it again and compare. The query in the screenshot went from 25.78 ms to 2.17 ms.',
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
            text: 'The Storage tab lists your buckets and tells you which ones serve files without authentication. That is right for photos on a public page and wrong for private documents. One UPDATE makes a bucket private.',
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
            text: 'The Edge Functions tab shows the status, the version and the JWT check of every deployed function. Without that check, a function can be called without a login. That is fine for a public share link, and worth a look anywhere else.',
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
        title: 'More that comes with the plugin',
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
        title: 'Check your Supabase project in Tabularis',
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
