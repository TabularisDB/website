---
title: "Cloud Plugins: Neon and Supabase"
order: 7.95
excerpt: "Import a Neon or Supabase project into Tabularis and work on its branches, users, files and advisors next to your tables."
category: "Integration"
---

A cloud plugin connects Tabularis to your account at a database provider. You sign in once, choose a project, and Tabularis builds the connection. The provider's services then appear in the Explorer, above your schemas.

Both plugins are previews. For SQL alone, the [PostgreSQL plugin](/wiki/connections) and a connection string are enough.

## Neon

![Neon overview in Tabularis with the status of the branch services](/img/cloud/neon-overview.webp)

Find a customer in Auth, test a fix on a branch with a full copy of your data, then run it on main while a live query shows the change. Storage and Functions open next to your tables too, and [Tabularis AI](/wiki/ai-assistant) can use the models of your Neon branch.

<p><a class="post-button" href="/cloud/neon">See Neon in Tabularis</a> <a class="post-button" href="https://console.neon.tech/signup" target="_blank" rel="noopener noreferrer">Sign up for Neon</a></p>

## Supabase

![Supabase overview in Tabularis with six healthy services](/img/cloud/supabase-overview.webp)

Read the security and performance advisors next to the tables they talk about, and fix what they find with SQL. Service health, branches, Edge Functions and Storage buckets are there too, read-only.

<p><a class="post-button" href="/cloud/supabase">See Supabase in Tabularis</a> <a class="post-button" href="https://supabase.com/dashboard/sign-up" target="_blank" rel="noopener noreferrer">Sign up for Supabase</a></p>

## Compare

| | Neon | Supabase |
| :--- | :--- | :--- |
| Sign in with | Account API key or Neon CLI login | Personal access token |
| SQL, data grid, Visual EXPLAIN | Yes | Yes |
| Branches | Create, open, rename, delete | List |
| Auth users | List, create, delete, change role | No |
| Storage | Browse, upload, download, delete | List buckets |
| Functions | Edit, deploy, test | List |
| Live queries | Yes, on Postgres 18 or newer ([Neon beta](https://neon.com/docs/realtime/overview)) | No |
| Advisors | No | Security and performance |
| Models for Tabularis AI | Yes, with plugin 0.5.0 and Tabularis 0.38.0 or newer | No |

## Set up a cloud plugin

1. Install [Node.js](https://nodejs.org) 22 or newer, for the same architecture as Tabularis. Both plugins run on it. For [Tabularis Web](/wiki/web-mode), install it on the server.
2. Open **Settings → Plugins** and install **Neon** or **Supabase**. Both need Tabularis 0.33.0 or newer. See [Installing Plugins](/wiki/installing-plugins).
3. Choose **Add Connection**, then **Neon** or **Supabase**.
4. Connect your account, choose the project, and import it.

Account keys and database passwords are kept in the keychain. The plugin interface can save them but cannot read them back.
