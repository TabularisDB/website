---
title: 'v0.39.0: SQL Quick Fixes, Geometry on the Map and Unix Timestamps in the Grid'
date: '2026-12-30T07:33:00Z'
release: 'v0.39.0'
tags: ['release', 'feature', 'editor', 'data-grid', 'notebook', 'mcp', 'plugin', 'community']
excerpt: 'Expand SELECT * across a join, plot a route from a single geometry column and read Unix timestamps without changing the query.'
og:
    title: 'From SELECT *'
    accent: 'to a route on the map'
    shareTitle: 'From SELECT * to a route on the map | Tabularis v0.39.0'
    claim: 'Expand a query, plot its routes and read Unix timestamps in the grid.'
    image: '/img/tabularis-geometry-map.png'
---

# v0.39.0: SQL Quick Fixes, Geometry on the Map and Unix Timestamps in the Grid

In [v0.38.0](/blog/v0380-join-edits-manual-commit-offline-maps) we plotted shipments from two columns, latitude and longitude. What if the database already has the whole route in one column? In **v0.39.0** you can draw that line directly. We also added a way to turn the `SELECT *` you wrote to explore a table into a query you’d keep.

## Turn a wildcard into a column list

The dispatch team wants a list of deliveries with at least 30 parcels. We started with a wildcard to see what the table contained.

```sql
SELECT d.*
FROM deliveries AS d
WHERE d.parcels >= 30
ORDER BY d.parcels DESC
```

With **Mark SQL smells** enabled, place the cursor on `d.*` and pick **Expand SELECT \*** from the quick fixes. The editor fills in all five column names. Now place the cursor on `d` in the `FROM` clause and choose **Rename alias**. In the video we type `ship` once. The column list, filter and sort all change together.

<video src="/videos/posts/tabularis-sql-quick-fixes.mp4" poster="/videos/posts/tabularis-sql-quick-fixes.jpg" controls autoplay loop muted playsinline aria-label="Expanding d.* into five delivery columns and renaming d to ship across the query"></video>

The arrow beside **Format SQL** opens the [SQL actions](/wiki/editor#sql-actions-and-quick-fixes) even with warnings off. On a join, choose `d.*` to expand just the delivery fields. **Qualify object names** adds a prefix to a bare column when the editor can tell which table owns it.

Search [Settings](/wiki/configuration#accessing-settings) for **Mark SQL smells** to pick the warnings you want for wildcards, missing semicolons, unfiltered writes and `LIKE` patterns starting with `%`. On an unfiltered `UPDATE`, **Add WHERE clause** selects a placeholder for you to replace. Nothing runs when you accept a fix. [@barust-a](https://github.com/barust-a) contributed [#2073](https://github.com/TabularisDB/tabularis/pull/2073), [#2096](https://github.com/TabularisDB/tabularis/pull/2096) and [#2111](https://github.com/TabularisDB/tabularis/pull/2111).

## Plot the route, including the stops in between

Our `routes` table has 18 delivery routes and 27 hubs. The same `geometry` column holds a line for each route and a point for each hub. Switch from **Grid** to **Map** to see all 45 rows together. Select the Paris to Lisbon line and choose **Show row 3 in the grid**. That’s the priority service.

<video src="/videos/posts/tabularis-geometry-map.mp4" poster="/videos/posts/tabularis-geometry-map.jpg" controls autoplay loop muted playsinline aria-label="Plotting 18 routes and 27 hubs, selecting Paris to Warsaw and Paris to Lisbon, then opening the Lisbon route in the grid"></video>

The values in the video specify `SRID=4326`. To try a route without a reference system, run this in a SQLite console.

```sql
SELECT 'Lisbon to Madrid' AS route,
       'LINESTRING(-9.14 38.72, -6.34 38.92, -3.70 40.42)' AS path
```

Choose **Map**, then select `path` under **Plot**. This Well-Known Text (WKT) value has no coordinate system attached, so confirm **WGS 84, longitude first**. The map draws two segments through the three cities. If the values use another coordinate system, transform them in your query first.

The [offline map](/wiki/editor#result-maps) reads points, lines and polygons from WKT, GeoJSON and native MySQL geometry cells. A hole in a polygon stays empty. You can select a shape and trace it back to its row. [@SantaiSampaiSelesai](https://github.com/SantaiSampaiSelesai) added geometry support in [#2039](https://github.com/TabularisDB/tabularis/pull/2039), closing [#2017](https://github.com/TabularisDB/tabularis/issues/2017).

## Read a Unix timestamp and copy the integer

When did delivery 503 leave Paris? The value in `shipped_at` is `1797322800`. Right-click the column header and choose **Show as date/time**. On our demo machine, set to UTC, the grid reads `2026-12-15 08:20:00`.

<video src="/videos/posts/tabularis-unix-timestamps.mp4" poster="/videos/posts/tabularis-unix-timestamps.jpg" controls autoplay loop muted playsinline aria-label="Showing shipped_at as local times and hovering over delivery 503 to reveal the original Unix timestamp"></video>

The time follows your computer’s local time zone. Hover over a cell or copy it and you still get the original integer. The [display choice](/wiki/data-grid#unix-timestamps) lasts for the session. [@itsmunzir](https://github.com/itsmunzir) implemented [#693](https://github.com/TabularisDB/tabularis/issues/693) in [#1782](https://github.com/TabularisDB/tabularis/pull/1782).

You can also follow a foreign key from a joined or grouped result. If your query groups shipments by `carrier_id`, open the carrier from that column, even when the result is read-only. The driver has to identify the source column. A calculated total has no such link ([@barust-a](https://github.com/barust-a), [#2037](https://github.com/TabularisDB/tabularis/pull/2037)).

## Which notebook totals need another run?

Four deliveries, 120 parcels. Those are the figures for Paris. Change the first cell’s filter to Milan and you can still see 120 in the second cell. How do you know which city that number belongs to?

The second cell counts deliveries and adds up parcels from `{{cell_1}}`. Editing the first query marks **both** results **Outdated**. Choose **Run All** and the totals for Milan come in at five deliveries and 194 parcels.

<video src="/videos/posts/tabularis-notebook-outdated.mp4" poster="/videos/posts/tabularis-notebook-outdated.jpg" controls autoplay loop muted playsinline aria-label="Changing Paris to Milan marks two notebook results Outdated. Run All refreshes the parcel total from 120 to 194."></video>

Tabularis follows [explicit cell references](/wiki/notebooks#outdated-results) and checks the connection, database, parameters used in the query and row limit. Editing alone sends no SQL ([@itsmunzir](https://github.com/itsmunzir), [#1695](https://github.com/TabularisDB/tabularis/pull/1695)).

:::newsletter:::

## Bring an agent’s query into the editor

Ask your MCP client to open its proposed SQL in Tabularis. The new `open_in_editor` tool opens a console on the saved connection and leaves the query for you to review. It can start the desktop app if it’s closed. With `run: true`, it can also run a single read that needs no approval ([@mattiafugali](https://github.com/mattiafugali), [#2062](https://github.com/TabularisDB/tabularis/pull/2062)).

For a slow read, `start_query` returns a job ID. Use `query_status` to get the result and `cancel_query` to request cancellation. If a driver can’t confirm that the query stopped, the status is `cancel_unconfirmed`. Check the server before starting it again ([@harshbhx](https://github.com/harshbhx), [#2049](https://github.com/TabularisDB/tabularis/pull/2049)). The [MCP tools](/wiki/mcp-server#tools) can also list schemas, views and routines ([@itsmunzir](https://github.com/itsmunzir), [#2050](https://github.com/TabularisDB/tabularis/pull/2050)).

Under **MCP Server → Safety**, switch off **Enable MCP access** to pause all clients, including connected ones. Statements already sent to a database keep running. Your connection rules are still there when you turn access back on ([@SantaiSampaiSelesai](https://github.com/SantaiSampaiSelesai), [#2021](https://github.com/TabularisDB/tabularis/pull/2021)).

## Undo a captured PostgreSQL write

If an agent changed the wrong shipment, open the event in **AI Activity**. For an eligible PostgreSQL `UPDATE` or `DELETE` with a saved copy of the rows, choose **Undo write** and confirm **Restore rows**. If someone has since changed one of those rows, the restore stops without touching any of them.

With activity logging enabled, **Save rows for undo** keeps the actual values in a local file until the activity entry is deleted. Tables without a primary key and writes that cascade to other rows are among the [cases that don’t qualify](/wiki/ai-audit-log#undo-a-write). [@harshbhx](https://github.com/harshbhx) added recovery in [#2109](https://github.com/TabularisDB/tabularis/pull/2109).

## Around the ecosystem

- **PostgreSQL.** [1.0.0-rc.18](https://github.com/TabularisDB/tabularis-postgresql-plugin/releases/tag/v1.0.0-rc.18) reports the source of result columns for JOIN editing. It also adds role and privilege management and shows which session is blocking another.
- **MongoDB and Amazon DocumentDB.** [MongoDB 0.3.0](https://github.com/TabularisDB/tabularis-mongodb-plugin/releases/tag/v0.3.0) adds a DocumentDB profile and a separate authentication database field. A `find` followed by `sort`, `skip` and `limit` now applies all three.
- **Oracle and Redshift.** [Oracle 0.3.0](https://github.com/TabularisDB/tabularis-oracle-plugin/releases/tag/v0.3.0) supports 11g Release 2 and adds server sessions. Cancelling a statement requires Oracle 18c or later. [Redshift 0.1.3](https://github.com/TabularisDB/tabularis-redshift-plugin/releases/tag/v0.1.3) shows blocking chains in both Direct SQL and Data API mode.
- **Other drivers.** [CockroachDB 2.0.3](https://github.com/TabularisDB/tabularis-cockroachdb-plugin/releases/tag/v2.0.3) reports the full affected row count with `RETURNING`. [Cloudflare D1 1.0.2](https://github.com/josejorge/tabularis_cloudflare_d1_plugin/releases/tag/v1.0.2) fixes editing and deleting by primary key. [Trino 0.1.24](https://github.com/TabularisDB/tabularis-trino-plugin/releases/tag/v0.1.24) accepts bare IPv6 hosts and handles an explicit null error field in a reply.
- **Cloud guides.** Follow a missing discount through [Neon](https://tabularis.dev/cloud/neon) or run five checks before launch with [Supabase](https://tabularis.dev/cloud/supabase). [Neon 0.5.0](https://github.com/TabularisDB/neon-plugin/releases/tag/v0.5.0) also makes your saved AI Gateway connection available in **Settings → AI**.
- **Community.** Public GitHub sponsors now appear on the home page and the [sponsors page](https://tabularis.dev/sponsors). For self-hosted registries, [Tabularium](https://github.com/TabularisDB/tabularium/commit/d4758ebdc72bba9a076cc5385e8aef4fa89ea710) can apply different head templates as visitors move between pages.

## Smaller Things

- [Search settings](/wiki/configuration#accessing-settings) by label or description. Choose a match to jump to the control, including settings provided by plugins ([@alessiofontani](https://github.com/alessiofontani), [#2123](https://github.com/TabularisDB/tabularis/pull/2123)).
- **MCP Server** lists Grok Build (formerly Cursor) and writes Devin Desktop’s configuration to its new location ([#2193](https://github.com/TabularisDB/tabularis/pull/2193), [#2195](https://github.com/TabularisDB/tabularis/pull/2195)).
- Console tabs show the target database and schema. Query shortcuts go to the focused editor ([@sosadfly-gh](https://github.com/sosadfly-gh), [#2048](https://github.com/TabularisDB/tabularis/pull/2048), [#2046](https://github.com/TabularisDB/tabularis/pull/2046)).
- SQLite now distinguishes rows that differ only in a `REAL` column when editing a table without a primary key ([@zaidazmi](https://github.com/zaidazmi), [#2189](https://github.com/TabularisDB/tabularis/pull/2189)). The JSON editor preserves numbers too large for JavaScript to represent exactly ([@mayuriphad](https://github.com/mayuriphad), [#2134](https://github.com/TabularisDB/tabularis/pull/2134)).
- [DBML export](/wiki/er-diagram#export) now quotes column types with spaces. For example, the ER diagram exports `shipped_at "timestamp with time zone"` so DBML parsers read the whole type ([@harshbhx](https://github.com/harshbhx) and [@itsmunzir](https://github.com/itsmunzir), [#2164](https://github.com/TabularisDB/tabularis/pull/2164)).
- Draw two links between the same tables in the [visual query builder](/wiki/visual-query-builder#sql-generation) and both conditions appear in the join ([@mayuriphad](https://github.com/mayuriphad), [#2137](https://github.com/TabularisDB/tabularis/pull/2137)).
- **Run SQL File** handles table locks and `DELIMITER` directives in MySQL dumps. Clipboard import keeps decimal commas and day-first dates as text ([#2142](https://github.com/TabularisDB/tabularis/pull/2142), [#1960](https://github.com/TabularisDB/tabularis/pull/1960)).
- In [tenant mode](/wiki/web-remote-access#per-user-access), Tabularis Web keeps saved queries, history, schema notes, notebooks and UI state separate for each tenant and user. Plugins can add [column badges](/wiki/ui-extensions#column-decorations) to the Explorer and grid headers ([@aaravmaloo](https://github.com/aaravmaloo), [#1969](https://github.com/TabularisDB/tabularis/pull/1969), [#2105](https://github.com/TabularisDB/tabularis/pull/2105), [#2117](https://github.com/TabularisDB/tabularis/pull/2117)).
- [Plugin manifests](/wiki/plugins#capabilities) and connection metadata now accept `"identifier_quote": "["` for SQL Server-style names such as `[Order Details]` ([@itsmunzir](https://github.com/itsmunzir), [#2204](https://github.com/TabularisDB/tabularis/pull/2204)). The [driver generator](/wiki/building-plugins#from-zero-to-driver) in the repository accepts `--quote '['` and sets the minimum runtime version for you ([#2206](https://github.com/TabularisDB/tabularis/pull/2206)). Autocomplete now treats `]]` inside a name as a literal `]` ([#2207](https://github.com/TabularisDB/tabularis/pull/2207)).
- The repository includes [four skills for coding agents](https://github.com/TabularisDB/tabularis/tree/main/skills) covering database access, notebooks, query plans and driver development ([#2170](https://github.com/TabularisDB/tabularis/pull/2170), [#2197](https://github.com/TabularisDB/tabularis/pull/2197), [#2198](https://github.com/TabularisDB/tabularis/pull/2198), [#2188](https://github.com/TabularisDB/tabularis/pull/2188)).

## Thanks

Thanks to [@barust-a](https://github.com/barust-a) for the SQL actions and result links, [@SantaiSampaiSelesai](https://github.com/SantaiSampaiSelesai) for geometry and the MCP switch, [@itsmunzir](https://github.com/itsmunzir) for timestamps, notebook results, schema discovery and bracketed identifiers, [@alessiofontani](https://github.com/alessiofontani) for settings search and Oracle 11gR2, [@sosadfly-gh](https://github.com/sosadfly-gh) for console tabs, [@mattiafugali](https://github.com/mattiafugali) for opening SQL from MCP and [@ciphrchai](https://github.com/ciphrchai) for the notebook, query plan and plugin skills.

Thanks to [@harshbhx](https://github.com/harshbhx) for background queries, write recovery, PostgreSQL column sources and DBML export, [@aaravmaloo](https://github.com/aaravmaloo) for tenant workspaces, plugin decorations and server sessions, [@mayuriphad](https://github.com/mayuriphad) for query builder, JSON and import fixes, [@erendirek](https://github.com/erendirek) for MySQL imports, [@dholakashyap](https://github.com/dholakashyap) for SQLite restores, [@wanjinhao1](https://github.com/wanjinhao1) for generated columns in dumps, [@zaidazmi](https://github.com/zaidazmi) for SQLite edits and [@daTuzzo](https://github.com/daTuzzo) for time fields and filters.

Thanks to [@liubendou](https://github.com/liubendou) for SQL formatting, [@luc-pimentel](https://github.com/luc-pimentel) for dollar-quoted SQL, [@atakanbodur](https://github.com/atakanbodur) for MCP database selection, [@harmless-bot](https://github.com/harmless-bot) and [@ChitkulLakshya](https://github.com/ChitkulLakshya) for tunnels, [@daymanondev](https://github.com/daymanondev) for clipboard fallback, [@ameensafcha](https://github.com/ameensafcha) for the tab strip, [@Asymtode712](https://github.com/Asymtode712) for plugin result handling, [@aayushprsingh](https://github.com/aayushprsingh) for notebook hints and [@dinaosaure](https://github.com/dinaosaure) for Arabic string cleanup.

On the drivers, thanks to [@markankamaransheogarat-sys](https://github.com/markankamaransheogarat-sys) for PostgreSQL roles, [@aesslinger](https://github.com/aesslinger) for PostgreSQL compatibility and query streaming, [@pippolino](https://github.com/pippolino) for DocumentDB and releases, [@albertorizzi](https://github.com/albertorizzi) for MongoDB reads, [@josejorge](https://github.com/josejorge) for D1, [@1-DARK](https://github.com/1-DARK) for Trino and CockroachDB, [@MeHalogen](https://github.com/MeHalogen) and [@vashisht-k](https://github.com/vashisht-k) for Trino connections and responses, and [@hussain301](https://github.com/hussain301), [@arjunbattula17](https://github.com/arjunbattula17), [@ezherulutas](https://github.com/ezherulutas) and [@ryanduguid](https://github.com/ryanduguid) for CockroachDB row counts, values and keys.

Thanks to [Homero Kzam](https://github.com/homerokzam), [Mateo](https://github.com/MedionSF), [Ticinocom](https://github.com/ticinocom) and [Databricks Neon](https://github.com/Neon-Open-Source-Treasury) for supporting Tabularis through [GitHub Sponsors](https://github.com/sponsors/TabularisDB) since v0.38.0. [Exa](https://exa.ai/?utm_source=github&utm_medium=readme&utm_campaign=oss_builder_grant&utm_content=oss_80e07d4ec09ec7bdee4f4f347bfe408c) also gave the project API credits through Exa for Open Source.

:::contributors:::

If you’ve ever pasted a timestamp into a converter while a query was open, this is the upgrade.

## Help keep Tabularis free and open source

**v0.39.0 is our last release of 2026.** In January, the first commit went into a project called `debba.sql`. Two days later we named it Tabularis. You can [watch our first year in pull requests](https://tabularis.dev/xmas-2026), with one ornament on the tree for every pull request we merged.

<aside class="holiday-donation" aria-labelledby="support-title">
  <div>
    <h3 id="support-title">A little gift for Tabularis</h3>
    <p>If Tabularis saved you time this year, please consider a <strong>one-time donation</strong>. Even a small gift helps pay for code signing and the servers we use to ship updates.</p>
  </div>
  <a class="post-button" href="https://github.com/sponsors/TabularisDB?frequency=one-time" target="_blank" rel="noopener noreferrer">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"/></svg>
    Donate on GitHub
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10M7 17 17 7"/></svg>
  </a>
</aside>

_Download Tabularis from the [download page](/download) or get the packages and release notes on [GitHub Releases](https://github.com/TabularisDB/tabularis/releases)._
