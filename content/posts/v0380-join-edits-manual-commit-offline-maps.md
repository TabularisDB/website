---
title: 'v0.38.0: Editable JOIN Results, Docker over SSH, Manual Commit, and Offline Maps'
date: '2026-12-23T13:36:00Z'
release: 'v0.38.0'
tags: ['release', 'feature', 'data-grid', 'mysql', 'notebook', 'mcp', 'plugin', 'community']
excerpt: 'Edit both sides of a JOIN, reach a Docker Compose service over SSH, check a MySQL transaction before committing and plot results offline.'
og:
    title: 'Into Docker over SSH,'
    accent: 'across tables, onto the map'
    shareTitle: 'Into Docker over SSH, across tables, onto the map | Tabularis v0.38.0'
    claim: 'Reach a Docker service over SSH, edit joined rows and plot shipments on an offline map.'
    image: '/img/tabularis-result-map.png'
---

# v0.38.0: Editable JOIN Results, Docker over SSH, Manual Commit, and Offline Maps

**v0.38.0** goes back to [the first issue anyone filed](https://github.com/TabularisDB/tabularis/issues/1). Could you double-click a cell, change it and decide later whether to save? After [matching spreadsheet rows by key in v0.37.0](/blog/v0370-excel-import-multi-column-sort-notebook-aliases), we put those keys to work in the query editor. Now you can correct a value on either side of a join, even when the same customer appears in several rows. And if the database lives in Docker on an SSH host, you can get to it by its Compose service name.

## Edit both sides of a join

Order 1042 just shipped. The database still says **Packed**. Order 1044 is still being processed. Both belong to customer 302, whose name is misspelled. Here’s the query you already have open in MySQL.

```sql
SELECT o.id AS order_id, o.status, c.id AS customer_id, c.name
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
ORDER BY o.id
```

Set order 1042 to **Shipped**. Change **Sofia Marin** to **Sofia Martin** on either line. The grid highlights three cells and counts two pending changes. **Submit** writes the name once to `customers` and the status once to `orders`. **Rollback** clears both edits.

<video src="/videos/posts/tabularis-join-edits.mp4" poster="/videos/posts/tabularis-join-edits.jpg" controls autoplay loop muted playsinline aria-label="Changing one order status and a customer name shared by two orders in a MySQL JOIN result"></video>

Both IDs matter. Leave out `c.id` and you can still edit the order, but the customer’s name is locked. The lock tells you why. The driver has to report where each column came from, and Tabularis needs the complete primary key for each table you want to edit. Expressions and the keys themselves stay read-only. See the [grid guide](/wiki/data-grid#editing-join-results). [@harshbhx](https://github.com/harshbhx) added the lock explanations and editing in [#2000](https://github.com/TabularisDB/tabularis/pull/2000) and [#2004](https://github.com/TabularisDB/tabularis/pull/2004).

The grid also checks for conflicts when you edit a table in MySQL or SQLite. If someone changed the row while you were editing, **Conflicting row changes** puts the original value, your edit and the current server value side by side. You can skip that row, discard your edit or overwrite the current value. A deleted row cannot be overwritten. [@markankamaransheogarat-sys](https://github.com/markankamaransheogarat-sys) added the check in [#1784](https://github.com/TabularisDB/tabularis/pull/1784).

## Reach a Docker Compose service over SSH

Suppose our orders live in a MySQL container that listens on port `3306`. The host accepts SSH connections and leaves the database port unpublished. The container gets a new address on each deployment. You can save the Compose service name in the connection profile and let Tabularis look up that address.

Keep the MySQL port at `3306`. Choose **General → Connect via → SSH** and select a saved SSH profile. Our example uses **Dispatch bastion**, which connects on port `22`. Expand **Docker container**, leave **Container name** empty and enter `dispatch` as the **Compose project** and `mysql` as the **Compose service**.

<video src="/videos/posts/tabularis-docker-over-ssh.mp4" poster="/videos/posts/tabularis-docker-over-ssh.jpg" controls autoplay loop muted playsinline aria-label="Configuring the dispatch project’s mysql service as a Docker target on an SSH host"></video>

You can also choose **Detect containers** to list running containers on the SSH host. The SSH account needs access to Docker there. If the container belongs to several networks, enter one under **Docker network**. We use `dispatch_default` here. Tabularis watches Docker events so new connections can reach the replacement container after a redeploy. See the [Docker over SSH guide](/wiki/connections#docker-over-ssh).

[@NewtTheWolf](https://github.com/NewtTheWolf) moved route selection to **General** in [#1996](https://github.com/TabularisDB/tabularis/pull/1996) and added Docker and Kubernetes over SSH in [#1997](https://github.com/TabularisDB/tabularis/pull/1997).

## Check a MySQL change before you commit

Suppose you prefer to update order 1042 in SQL. For a transactional table, switch the console to **Manual commit**. Run the `UPDATE`, then check the order with a `SELECT` in the same tab. The video shows **Shipped** inside the transaction. Choose **Rollback** and run the query again. The order is back to **Packed**. Choose **Commit** when you want to keep a change.

<video src="/videos/posts/tabularis-manual-commit.mp4" poster="/videos/posts/tabularis-manual-commit.jpg" controls autoplay loop muted playsinline aria-label="Checking the status of order 1042 in the open MySQL transaction before rolling it back"></video>

The **TX** badge tracks the open transaction. The result grid in that console is read-only because grid edits would run outside the transaction. Auto-commit remains the default. [@PabloLec](https://github.com/PabloLec) added the [console controls](/wiki/editor#manual-commit) in [#1752](https://github.com/TabularisDB/tabularis/pull/1752) and MySQL support in [#1984](https://github.com/TabularisDB/tabularis/pull/1984).

## Follow a point back to its row

Our shipment query returns 25 rows with latitude and longitude. Choose **Map** next to **Grid** and **Chart**. Pick the coordinate columns if the names are unusual. The land outlines ship with Tabularis, so viewing the map makes no requests to a tile server.

<video src="/videos/posts/tabularis-result-map.mp4" poster="/videos/posts/tabularis-result-map.jpg" controls autoplay loop muted playsinline aria-label="Inspecting two Lisbon shipments on the offline map and choosing GeoJSON properties"></video>

Select Lisbon. Orders 1042 and 1044 share a point on the map, and you can jump straight to either row in the grid. **Export GeoJSON** saves a separate point for each plotted row, including those outside the area you zoomed into. Choose which columns to include as properties. Check the counts before exporting. The file skips rows with missing or invalid coordinates and rows you haven’t loaded. [@SantaiSampaiSelesai](https://github.com/SantaiSampaiSelesai) contributed the [map](/wiki/editor#result-maps) and export in [#1944](https://github.com/TabularisDB/tabularis/pull/1944) and [#2020](https://github.com/TabularisDB/tabularis/pull/2020).

## Keep the first result for comparison

Seven orders are packed. Choose **Pin result**, change the filter from `Packed` to `Shipped` and run the query again. Now you can switch between those seven orders and the six shipped ones without rerunning either query. The pin is a read-only copy of the loaded rows, kept in memory until you close the tab or connection. It leaves out masked values. [@SantaiSampaiSelesai](https://github.com/SantaiSampaiSelesai) also added a searchable statement outline and line bookmarks for long scripts ([#1953](https://github.com/TabularisDB/tabularis/pull/1953), [#1942](https://github.com/TabularisDB/tabularis/pull/1942), [#1952](https://github.com/TabularisDB/tabularis/pull/1952)).

<video src="/videos/posts/tabularis-pinned-result.mp4" poster="/videos/posts/tabularis-pinned-result.jpg" controls autoplay loop muted playsinline aria-label="Comparing a pinned list of packed orders with a new query for shipped orders"></video>

## See where order totals cluster

Which price range accounts for the most orders? In **Chart**, **Show values** labels the total for each order. Switch to **Histogram** and each bar counts the orders in one price interval. Adjust **Bins** to make those intervals wider or narrower ([#1926](https://github.com/TabularisDB/tabularis/pull/1926), [#1930](https://github.com/TabularisDB/tabularis/pull/1930)).

<video src="/videos/posts/tabularis-result-histogram.mp4" poster="/videos/posts/tabularis-result-histogram.jpg" controls autoplay loop muted playsinline aria-label="Grouping order totals in a histogram and adjusting the number of bins"></video>

## Check a notebook for unexpected rows

A query for shipments without an address should come back empty. Set the SQL cell’s expected row count to zero. If the query succeeds and returns three rows, the check fails and you still have the three shipments to investigate. With a partial result, one row is enough to fail this check. If the rows so far can’t settle a check, the verdict is **Inconclusive** ([#1940](https://github.com/TabularisDB/tabularis/pull/1940)).

**Run cells above** and **Run cells below** exclude the selected cell. Use the first to prepare its inputs, adjust the query and run it, then use the second to refresh the rest of the report ([#1914](https://github.com/TabularisDB/tabularis/pull/1914)). To share just the source, [export a Jupyter notebook](/wiki/notebooks#import--export). The `.ipynb` keeps SQL and Markdown in order, leaving out results, connections and parameter values ([#1941](https://github.com/TabularisDB/tabularis/pull/1941)).

:::newsletter:::

## Share selected connections

In **Settings → Storage → Team share**, choose a shared folder and a master password. On the connections screen, select the profiles your team needs and choose **Share**. Their credentials move from the local keychain to the shared vault. The other profiles stay local. You can leave the vault locked at launch and keep using your local connections. Keep a safe copy of the master password. Tabularis cannot recover it. [@drbelt27](https://github.com/drbelt27) built [Team share](/wiki/connections#team-share) in [#779](https://github.com/TabularisDB/tabularis/pull/779).

## Choose which databases MCP can reach

Under **MCP Server → Safety → Connection access**, you can hide individual connections from MCP or start with all connections disabled and allow only the ones you select ([#1945](https://github.com/TabularisDB/tabularis/pull/1945)). For eligible PostgreSQL `UPDATE` and `DELETE` requests, the approval dialog shows how many rows match and a sample of up to ten. If you edit the SQL, refresh the preview before deciding ([#1954](https://github.com/TabularisDB/tabularis/pull/1954)).

For reads, pass `page_size` to `run_query`. If there are more rows, use the returned handle with `fetch_result_page` to read another page from the same execution. Changes to the database between page requests won’t shift those rows. Release the snapshot with `close_result` when you finish. See the [MCP guide](/wiki/mcp-server#paged-results) for limits ([#2040](https://github.com/TabularisDB/tabularis/pull/2040)).

## Around the ecosystem

- **Server sessions.** [@aaravmaloo](https://github.com/aaravmaloo) brought session inspection to [SQL Server 1.1.0](https://github.com/TabularisDB/tabularis-sqlserver-plugin/releases/tag/v1.1.0), [ClickHouse 0.3.0](https://github.com/TabularisDB/tabularis-clickhouse-plugin/releases/tag/v0.3.0), [CockroachDB 2.0.2](https://github.com/TabularisDB/tabularis-cockroachdb-plugin/releases/tag/v2.0.2) and [Trino 0.1.23](https://github.com/TabularisDB/tabularis-trino-plugin/releases/tag/v0.1.23). On SQL Server, follow a blocking chain to the session holding up a query. Terminating it disconnects the session.
- **AI providers.** [Vercel AI Gateway 1.0.1](https://github.com/TabularisDB/tabularis-vercel-ai-gateway-plugin/releases/tag/v1.0.1) lets you choose models from several providers with one gateway key. Install it under **Settings → AI** and choose a default model. Separately, a driver can now provide its own assistant using a saved connection ([#2024](https://github.com/TabularisDB/tabularis/pull/2024)).
- **Other drivers.** [Db2 0.1.4](https://github.com/TabularisDB/tabularis-db2-plugin/releases/tag/v0.1.4) uses the profile’s host as the IBM i Access ODBC system. [Hacker News 0.2.0](https://github.com/TabularisDB/tabularis-hackernews-plugin/releases/tag/v0.2.0) exposes its functions in Tabularis. [SQL Server 1.1.1](https://github.com/TabularisDB/tabularis-sqlserver-plugin/releases/tag/v1.1.1) updates handling of `CHAR`, `BINARY`, `SMALLMONEY` and `SMALLDATETIME`.
- **View diagrams.** In [ViewSQLDiagram4Tabularis 1.2.6](https://github.com/robledochav/ViewSQLDiagram4Tabularis/releases/tag/v1.2.6), right-click a MariaDB or PostgreSQL view in the Explorer and choose **View SQL Diagram** to see how its tables fit together without loading its rows.
- **On the site.** [Wrapped 2026](https://tabularis.dev/blog/tabularisdb-wrapped-2026) tells the story behind that first grid request. The [CLI proposal](https://tabularis.dev/roadmap/cli) is on the roadmap and open for feedback.

## Smaller Things

- Find duplicate keys across the loaded rows, inspect foreign keys in column headers and click an ER diagram relationship to highlight the columns it connects ([#1932](https://github.com/TabularisDB/tabularis/pull/1932), [#1982](https://github.com/TabularisDB/tabularis/pull/1982), [#1962](https://github.com/TabularisDB/tabularis/pull/1962)).
- Search a Visual Explain plan by operator, relation or index ([#1933](https://github.com/TabularisDB/tabularis/pull/1933)). The Ollama assistant now lets you turn on **Thinking** for models that support it ([#1934](https://github.com/TabularisDB/tabularis/pull/1934)).
- Preview **Compact** or **Verbose** SQL formatting and share the style as JSON ([#2019](https://github.com/TabularisDB/tabularis/pull/2019)). Import [pgAdmin 4 connections](/wiki/connections#pgadmin-4) from `servers.json` ([#1795](https://github.com/TabularisDB/tabularis/pull/1795)).
- Open [Sessions](/wiki/connections#server-sessions) to trace a blocking chain. Drivers can now distinguish cancelling a query from terminating its session ([#1908](https://github.com/TabularisDB/tabularis/pull/1908), [#1974](https://github.com/TabularisDB/tabularis/pull/1974)). The [installation guide](/wiki/installation#install-scripts) links the new macOS, Linux and Windows scripts ([#1949](https://github.com/TabularisDB/tabularis/pull/1949)).
- SSH key paths now accept environment variables ([#777](https://github.com/TabularisDB/tabularis/pull/777)). MySQL connections to Amazon RDS can ask the AWS CLI for an IAM token on connect, with an optional MFA prompt ([#2028](https://github.com/TabularisDB/tabularis/pull/2028)).
- Imports preserve spaces inside quoted CSV and TSV fields ([#1979](https://github.com/TabularisDB/tabularis/pull/1979), [#1992](https://github.com/TabularisDB/tabularis/pull/1992)). MySQL imports and grid edits write numeric `BIT` values as numbers ([#2036](https://github.com/TabularisDB/tabularis/pull/2036), [#2035](https://github.com/TabularisDB/tabularis/pull/2035)). Exporting a truncated query now defaults to **Current results** ([#1993](https://github.com/TabularisDB/tabularis/pull/1993)).

## Thanks

Thanks to [@harshbhx](https://github.com/harshbhx) for join editing and MCP paging, [@DhruvShah-Dev](https://github.com/DhruvShah-Dev) for identifying editable query results, [@markankamaransheogarat-sys](https://github.com/markankamaransheogarat-sys) for conflict detection, [@PabloLec](https://github.com/PabloLec) for manual commit, [@SantaiSampaiSelesai](https://github.com/SantaiSampaiSelesai) for maps, charts, pins and notebook checks, [@Detoy](https://github.com/Detoy) for notebook runs and match keys, [@goul4rt](https://github.com/goul4rt) for the row range and relationship hints, [@devinaxo](https://github.com/devinaxo) for grid scrolling and [@VarionDev](https://github.com/VarionDev) for plan search.

Thanks to [@GrowingRui](https://github.com/GrowingRui) and [@SanderYaz](https://github.com/SanderYaz) for import matching and cancellation, [@1-DARK](https://github.com/1-DARK) for text imports and exports, [@barust-a](https://github.com/barust-a) for MySQL fixes and install scripts, [@kubalunacek](https://github.com/kubalunacek) for RDS and MySQL routines, [@Xnadir](https://github.com/Xnadir) for returning rows and SQLite triggers, [@Aakash-Kumawat-621](https://github.com/Aakash-Kumawat-621) for driver filtering and import keys, [@itsmunzir](https://github.com/itsmunzir) for pgAdmin, [@NewtTheWolf](https://github.com/NewtTheWolf) for tunnels, [@drbelt27](https://github.com/drbelt27) for Team share and SSH paths and [@liubendou](https://github.com/liubendou) for formatting presets.

Thanks to [@SpandanM110](https://github.com/SpandanM110), [@luc-pimentel](https://github.com/luc-pimentel) and [@suuuuuu-1](https://github.com/suuuuuu-1) for MCP access, previews and client setup, [@novandwiatmaja](https://github.com/novandwiatmaja) for Ollama’s thinking toggle, [@MentalOfCrow](https://github.com/MentalOfCrow) for plugin menus, [@mountaa](https://github.com/mountaa) for French and Spanish translations, [@alicodezx](https://github.com/alicodezx) for the theme schema and [@JaviCKP](https://github.com/JaviCKP) for CI. Thanks also to [@aaravmaloo](https://github.com/aaravmaloo) for session tools across the app and drivers, and [@vadim82](https://github.com/vadim82) for ClickHouse queries with leading comments.

Thanks to [@robledochav](https://github.com/robledochav) for the Explorer action, [@1-DARK](https://github.com/1-DARK) for the Trino and CockroachDB releases and [@MeHalogen](https://github.com/MeHalogen) for Trino coordinator paths and CockroachDB plan labels. On Trino, [@pollychen-lab](https://github.com/pollychen-lab) worked on row fields, [@Himanshu-singh04](https://github.com/Himanshu-singh04) on session properties, [@Pybsama](https://github.com/Pybsama) on paging and [@Dani-Google](https://github.com/Dani-Google) and [@WTFitsmemyself](https://github.com/WTFitsmemyself) on RPC handling. On CockroachDB, [@rajvveer](https://github.com/rajvveer) fixed large offsets, [@ezherulutas](https://github.com/ezherulutas) preserved database names, [@kanalia7355](https://github.com/kanalia7355) fixed enum and collation handling, [@netherm955coder](https://github.com/netherm955coder) preserved column comments and [@hussain301](https://github.com/hussain301) kept schemas in trigger definitions.

:::contributors:::

## Help keep Tabularis free and open source

That first request to edit a cell grew into the grid you use today. As a thank-you to everyone who reported a bug, wrote a patch or helped someone get connected, we made [a short video of this year’s pull requests](https://tabularis.dev/xmas-2026).

<aside class="holiday-donation" aria-labelledby="support-title">
  <div>
    <h3 id="support-title">A little gift for Tabularis</h3>
    <p>If Tabularis has saved you time this year, a <strong>one-time donation</strong> of any size helps us pay for code signing and the servers we use to ship releases.</p>
  </div>
  <a class="post-button" href="https://github.com/sponsors/TabularisDB?frequency=one-time" target="_blank" rel="noopener noreferrer">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"/></svg>
    Donate on GitHub
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10M7 17 17 7"/></svg>
  </a>
</aside>

_Download Tabularis from the [download page](/download). Packages and release notes are on [GitHub Releases](https://github.com/TabularisDB/tabularis/releases)._
