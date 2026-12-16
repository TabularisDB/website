---
title: 'v0.37.0: Excel Import, Multi-Column Sorting, and Notebook Aliases'
date: '2026-12-16T11:43:00+00:00'
release: 'v0.37.0'
tags: ['release', 'feature', 'bugfix', 'data-grid', 'notebook', 'mcp', 'security', 'plugin', 'community']
excerpt: 'Import an Excel sheet, decide what to do with matching rows, sort on several columns and refer to notebook results by name. This release also fixes two MCP approval issues.'
og:
    title: 'v0.37.0:'
    accent: 'Import, match, sort'
    claim: 'Pick an Excel sheet, match rows by key and sort by several columns.'
    image: '/img/tabularis-grid-multi-sort.png'
---

# v0.37.0: Excel Import, Multi-Column Sorting, and Notebook Aliases

**v0.37.0** picks up where the [grid edits in v0.36.0](/blog/v0360-postgresql-plugin-grid-edits-server-sessions) left off. This time the changes might arrive in a spreadsheet. You can apply corrections to existing rows, insert the new ones and check the result in the order you want. In a notebook, moving a cell no longer has to mean fixing every query that uses its result.

**If you use MCP, upgrade to v0.37.0 and restart the MCP server.** This release fixes two cases where a query could run without the expected approval. [Details and credits](#mcp-approval-and-read-only-mode).

## Import a workbook and match rows by key

Say the warehouse sends a new copy of yesterday’s orders. A few have shipped, one has been cancelled and two are new. Right-click the table, choose **Import data… → Choose file…**, open the `.xlsx` workbook and pick the sheet. Check the header and column mapping in the preview.

Choose **Append to existing** and map `order_id` to the table’s key. Under **Existing rows**, the choice depends on what the file means.

| What the file contains | What to choose | What happens |
| --- | --- | --- |
| A fresh batch | Insert every row | A duplicate key fails the import. |
| Corrections | Update rows whose key exists | New orders are ignored. |
| A mix of new orders and corrections | Update rows whose key exists, insert the rest | Existing orders change and the two new ones are added. |
| New orders mixed with ones you already processed | Insert new rows, skip rows whose key exists | Existing rows are left alone. |

The last three choices require a usable key. If the table has more than one, choose **Match rows by**. Map every column of a composite key. The summary reports rows inserted, updated and skipped. The same choices apply to pasted data and text files.

[@saudademjj](https://github.com/saudademjj) added Excel import in [#1760](https://github.com/TabularisDB/tabularis/pull/1760), closing [issue #1712](https://github.com/TabularisDB/tabularis/issues/1712). [@Detoy](https://github.com/Detoy) added matching by key in [#1770](https://github.com/TabularisDB/tabularis/pull/1770), closing [issue #1716](https://github.com/TabularisDB/tabularis/issues/1716). See the [import guide](/wiki/clipboard-import).

<video src="/videos/posts/tabularis-xlsx-match-key.mp4" poster="/videos/posts/tabularis-xlsx-match-key.jpg" controls autoplay loop muted playsinline aria-label="Choosing the December orders worksheet and updating or inserting orders by order ID"></video>

## Sort by more than one column

Click the sort icon beside `region`, then Shift-click the one beside `total`. The first sort groups the orders by region. The second puts the smallest order first within each group. Numbers on the headers tell you which sort comes first. Click a sort icon without Shift to go back to a single column. [@SUJALSPATEL](https://github.com/SUJALSPATEL) built this in [#1764](https://github.com/TabularisDB/tabularis/pull/1764) and [#1843](https://github.com/TabularisDB/tabularis/pull/1843).

The table toolbar also keeps the last 30 distinct `WHERE` clauses and 30 sort expressions for each table. Search **WHERE history** or **ORDER BY history** to reuse one. The histories are local and separate for each connection, database, schema and table. Thanks to [@noone-silent](https://github.com/noone-silent) for [#1814](https://github.com/TabularisDB/tabularis/pull/1814).

<video src="/videos/posts/tabularis-grid-multi-sort.mp4" poster="/videos/posts/tabularis-grid-multi-sort.jpg" controls autoplay loop muted playsinline aria-label="Sorting orders by region and then by total within each region"></video>

## Preview a delete

In the example below, deleting three orders would also delete nine order items. The three shipments would stay, with their order IDs set to NULL. Mark the rows for deletion and choose **Submit**. The grid checks foreign keys before saving and shows the affected tables, counts and actions when it finds references. A blocking reference stops the delete.

The preview is a count at that moment. Triggers are outside its scope, and it tells you when it could only follow part of the chain. [@Detoy](https://github.com/Detoy) added the check in [#1759](https://github.com/TabularisDB/tabularis/pull/1759), closing [issue #1714](https://github.com/TabularisDB/tabularis/issues/1714).

<video src="/videos/posts/tabularis-delete-impact.mp4" poster="/videos/posts/tabularis-delete-impact.jpg" controls autoplay loop muted playsinline aria-label="Previewing the effect of deleting three orders, cancelling and rolling back the selection"></video>

## Give a notebook result a name

A SQL cell returns one row per order. Give it the **Result alias** `orders_due` and choose **Copy reference**. In the next cell, use the result like a table.

```sql
SELECT carrier, COUNT(*) AS parcels
FROM {{orders_due}}
GROUP BY carrier
ORDER BY parcels DESC
```

Move the first cell down or put an introduction above it. The query still uses the same result. Position references such as `{{cell_2}}` still work. If another cell uses an alias, you have to change that reference before removing or renaming the alias. [@shu-chen-dot-ca](https://github.com/shu-chen-dot-ca) added aliases in [#1676](https://github.com/TabularisDB/tabularis/pull/1676) and [@VarionDev](https://github.com/VarionDev) added the copy action in [#1887](https://github.com/TabularisDB/tabularis/pull/1887).

![The first SQL cell supplies orders_due. The second uses that alias to count eight Metro, three Parcel and one Swift shipment.](/img/tabularis-notebook-result-alias.png)

After **Run All**, choose **Needs attention** in the outline to see just failed and blocked cells ([@goul4rt](https://github.com/goul4rt), [#1895](https://github.com/TabularisDB/tabularis/pull/1895)). **Export as HTML** now includes inline charts ([@thomaswasle](https://github.com/thomaswasle), [#1691](https://github.com/TabularisDB/tabularis/pull/1691)). Pie and bar charts also open again without crashing the editor ([#1898](https://github.com/TabularisDB/tabularis/pull/1898)).

:::newsletter:::

## Write the join and inspect the plan

Type `FROM orders o JOIN customers c ON` and the editor can suggest `c.id = o.customer_id` from the foreign key. It uses the aliases in the query. A slow metadata lookup has a time limit and a schema change clears the cached suggestions. [@luc-pimentel](https://github.com/luc-pimentel) contributed [#1767](https://github.com/TabularisDB/tabularis/pull/1767) and [#1906](https://github.com/TabularisDB/tabularis/pull/1906).

![Autocomplete suggests c.id = o.customer_id after joining orders and customers with aliases.](/img/tabularis-join-completion.png)

**Visual Explain** counts loops once for MySQL and MariaDB. An index lookup in a 190 ms query used to show 476 seconds. Opening an older snapshot converts its timings so comparing it with a new run does not show a fictitious speedup. The cost colors and bars follow your theme again. You can also search snapshots by name. [#1922](https://github.com/TabularisDB/tabularis/pull/1922), [#1920](https://github.com/TabularisDB/tabularis/pull/1920) and [@Abhishek8841](https://github.com/Abhishek8841)’s [#1894](https://github.com/TabularisDB/tabularis/pull/1894).

## Export a diagram as an image

Open **Export** in an ER diagram and choose **Export as SVG** for an image you can enlarge without losing the labels, or **Export as PNG** for a document or chat. [@wanjinhao1](https://github.com/wanjinhao1) added both in [#1723](https://github.com/TabularisDB/tabularis/pull/1723), closing [#1700](https://github.com/TabularisDB/tabularis/issues/1700).

![The ER diagram for orders, customers, shipments and order items, with SVG and PNG in the Export menu.](/img/tabularis-er-diagram-export-formats.png)

## Choose who can open a managed connection

By default, everyone signed in to the same managed Tabularis Web instance shares its connections. With **proxy authentication**, **managed-only** connections and `--access-scope tenant`, an administrator can now grant a connection to one user in one tenant. For example, two customers can each have a user called Alice and each Alice can see a different set of connections.

Grants can also limit the databases selected through Tabularis. Keep database permissions in place for the SQL those users run. The [remote access guide](/wiki/web-remote-access#per-user-access) covers the proxy and provisioning requirements. [@aaravmaloo](https://github.com/aaravmaloo) designed and implemented the first milestone in [#1808](https://github.com/TabularisDB/tabularis/pull/1808) and [#1858](https://github.com/TabularisDB/tabularis/pull/1858).

## MCP approval and read-only mode

Two fixes apply to the MCP server. Upgrade the copy your MCP client launches and restart it.

- The approval dialog now requests a SQL plan only for a single eligible statement. If the preview is unavailable, you can still review the SQL. Thanks to [Qedix by Qohere](https://qedix.qohere.ai) ([@qedix](https://github.com/qedix)) for reporting the pre-flight approval issue. [GHSA-jf5c-fgwg-wchf](https://github.com/TabularisDB/tabularis/security/advisories/GHSA-jf5c-fgwg-wchf).
- PostgreSQL accepts both `ANALYZE` and `ANALYSE`. MCP now applies the same approval and read-only checks to both spellings. Thanks to [@Xnadir](https://github.com/Xnadir) for reporting this issue. [GHSA-37rx-q63x-rqcv](https://github.com/TabularisDB/tabularis/security/advisories/GHSA-37rx-q63x-rqcv).

## Around the ecosystem

### Amazon Athena and Amazon Redshift

[@pippolino](https://github.com/pippolino) shipped two drivers. [Amazon Athena 0.1.2](https://github.com/TabularisDB/tabularis-athena-plugin/releases/tag/v0.1.2) discovers workgroups with a named AWS profile. Open **Athena full results** to browse the original execution or export it to CSV. [Amazon Redshift 0.1.2](https://github.com/TabularisDB/tabularis-redshift-plugin/releases/tag/v0.1.2) connects over direct SQL or the Redshift Data API. Both require Tabularis 0.36.0 or later and CPython 3.11 through 3.15 matching the archive architecture.

### Debug Oracle routines

[Oracle 0.2.0](https://github.com/TabularisDB/tabularis-oracle-plugin/releases/tag/v0.2.0) implements native PL/SQL debugging for standalone procedures and functions. Right-click a routine and choose **Debug routine**. The desktop app puts the source, stack and values side by side ([#1886](https://github.com/TabularisDB/tabularis/pull/1886)). Starting the debugger runs the routine. Read the [prerequisites and limits](https://github.com/TabularisDB/tabularis-oracle-plugin/blob/v0.2.0/README.md#native-routine-debugging) first. Thanks to [@lejyfps](https://github.com/lejyfps) for [Oracle #26](https://github.com/TabularisDB/tabularis-oracle-plugin/pull/26).

### Connections and driver updates

- [DuckDB 0.4.0](https://github.com/TabularisDB/tabularis-duckdb-plugin/releases/tag/v0.4.0) connects to MotherDuck. The [Supabase workspace](https://github.com/TabularisDB/supabase-plugin/releases/tag/v0.1.1) imports projects and lets you browse their services.
- [PostgreSQL 1.0.0-rc.17](https://github.com/TabularisDB/tabularis-postgresql-plugin/releases/tag/v1.0.0-rc.17) connects to servers requiring the `X25519MLKEM768` TLS key exchange, thanks to [@aesslinger](https://github.com/aesslinger).
- [CockroachDB 2.0.0](https://github.com/TabularisDB/tabularis-cockroachdb-plugin/releases/tag/v2.0.0) changed JSONB writes for direct JSON-RPC callers. Set `jsonb_text: true` for serialized JSON text. [2.0.1](https://github.com/TabularisDB/tabularis-cockroachdb-plugin/releases/tag/v2.0.1) uses the selected routine overload with the host fix in [#1890](https://github.com/TabularisDB/tabularis/pull/1890). [Trino 0.1.21](https://github.com/TabularisDB/tabularis-trino-plugin/releases/tag/v0.1.21) stops automatically resubmitting SQL after an ambiguous gateway failure. Thanks to [@1-DARK](https://github.com/1-DARK) and [@RiyanshJaiswal](https://github.com/RiyanshJaiswal).
- [@NewtTheWolf](https://github.com/NewtTheWolf) fixed platform downloads in [Tabularium 0.26.1](https://github.com/TabularisDB/tabularium/releases/tag/v0.26.1). A checksum file could be picked in place of the archive. The website has a refreshed [product tour](https://tabularis.dev/overview) and [demo library](https://tabularis.dev/videos).

## Smaller Things

- Chain saved SSH profiles through **Jump Host (Bastion)** ([#1792](https://github.com/TabularisDB/tabularis/pull/1792)). Kubernetes tunnels also accept Deployments, ReplicaSets and StatefulSets ([#1761](https://github.com/TabularisDB/tabularis/pull/1761)). Filter **Sessions** by minimum duration in seconds ([#1888](https://github.com/TabularisDB/tabularis/pull/1888)).
- Right-click a table to **Generate test rows…** with an optional seed and preview ([#1781](https://github.com/TabularisDB/tabularis/pull/1781)). **Generated SQL** includes an INSERT template ([#1815](https://github.com/TabularisDB/tabularis/pull/1815)).
- The grid selection summary counts NULLs and excludes insertion placeholders ([#1897](https://github.com/TabularisDB/tabularis/pull/1897), [#1901](https://github.com/TabularisDB/tabularis/pull/1901)). JSON export and **Copy as JSON** keep columns with duplicate labels ([#1842](https://github.com/TabularisDB/tabularis/pull/1842), [#1860](https://github.com/TabularisDB/tabularis/pull/1860)). JSON import preserves exact numeric tokens and generated text headers stay unique ([#1840](https://github.com/TabularisDB/tabularis/pull/1840), [#1838](https://github.com/TabularisDB/tabularis/pull/1838)).
- Text filters keep numeric-looking strings quoted ([#1846](https://github.com/TabularisDB/tabularis/pull/1846)). MySQL filter values retain backslashes ([#1685](https://github.com/TabularisDB/tabularis/pull/1685)). Pagination handles quoted text inside parentheses ([#1664](https://github.com/TabularisDB/tabularis/pull/1664)). The SQL editor’s WHERE check accounts for comments and strings ([#1786](https://github.com/TabularisDB/tabularis/pull/1786)).
- Use **Names only** in saved queries ([#1896](https://github.com/TabularisDB/tabularis/pull/1896)) or **Customized only** in shortcut settings ([#1889](https://github.com/TabularisDB/tabularis/pull/1889)). Grids, diagrams, the query builder and notebooks have new touch controls ([#1750](https://github.com/TabularisDB/tabularis/pull/1750), [#1847](https://github.com/TabularisDB/tabularis/pull/1847), [#1848](https://github.com/TabularisDB/tabularis/pull/1848)). AI query explanations render Markdown ([#1828](https://github.com/TabularisDB/tabularis/pull/1828)).
- If another client drops the current database, Tabularis disconnects the session and keeps the saved connection ([#1807](https://github.com/TabularisDB/tabularis/pull/1807)). Plugins can add Explorer table and view actions and decorate table entries ([#1832](https://github.com/TabularisDB/tabularis/pull/1832), [#1849](https://github.com/TabularisDB/tabularis/pull/1849)). Updating a running plugin works again ([#1856](https://github.com/TabularisDB/tabularis/pull/1856)).
- Some MySQL-compatible servers reject read-only transactions. The [MCP guide](/wiki/mcp-readonly-mode#enforced-by-the-database) explains the opt-in setting and its limits ([#1805](https://github.com/TabularisDB/tabularis/pull/1805), [#1852](https://github.com/TabularisDB/tabularis/pull/1852)). The MCP restart hint names the selected client ([#1855](https://github.com/TabularisDB/tabularis/pull/1855)).

## Thanks

Thanks to [@saudademjj](https://github.com/saudademjj) and [@Detoy](https://github.com/Detoy) for imports and delete previews, [@SUJALSPATEL](https://github.com/SUJALSPATEL) and [@noone-silent](https://github.com/noone-silent) for sorting and history, [@213f08](https://github.com/213f08) for NULL counts, [@Shallow-dusty](https://github.com/Shallow-dusty) for touch support, [@JuanMCanchala](https://github.com/JuanMCanchala) for JSON copying, [@SanderYaz](https://github.com/SanderYaz) and [@Xnadir](https://github.com/Xnadir) for filters and pagination, and [@markankamaransheogarat-sys](https://github.com/markankamaransheogarat-sys) for test rows and SQL analysis.

Thanks to [@shu-chen-dot-ca](https://github.com/shu-chen-dot-ca), [@VarionDev](https://github.com/VarionDev), [@goul4rt](https://github.com/goul4rt) and [@thomaswasle](https://github.com/thomaswasle) for notebook work, [@luc-pimentel](https://github.com/luc-pimentel) for join completion, [@wanjinhao1](https://github.com/wanjinhao1) for diagram exports, [@Abhishek8841](https://github.com/Abhishek8841) for snapshot search, [@heoblitz](https://github.com/heoblitz) for shortcut filtering and query builder tests, [@Abdullah-5603](https://github.com/Abdullah-5603) for saved query search, [@FlickDaWist](https://github.com/FlickDaWist) for session filtering and [@kobewl](https://github.com/kobewl) for handling dropped databases.

Thanks to [@aaravmaloo](https://github.com/aaravmaloo) for Web grants, SSH, generated SQL and plugin decorations, [@ThoSap](https://github.com/ThoSap) for Kubernetes, [@SantaiSampaiSelesai](https://github.com/SantaiSampaiSelesai) for plugin updates, [@sosadfly-gh](https://github.com/sosadfly-gh) and [@suuuuuu-1](https://github.com/suuuuuu-1) for MCP compatibility and setup, and [Qedix by Qohere](https://qedix.qohere.ai) ([@qedix](https://github.com/qedix)) and [@Xnadir](https://github.com/Xnadir) for the private reports. Across the ecosystem, thanks to [@pippolino](https://github.com/pippolino) for Athena and Redshift, [@lejyfps](https://github.com/lejyfps) for Oracle, [@aesslinger](https://github.com/aesslinger) for PostgreSQL, [@1-DARK](https://github.com/1-DARK) for the import, export and routine fixes and the CockroachDB and Trino releases, [@RiyanshJaiswal](https://github.com/RiyanshJaiswal) for Trino and [@NewtTheWolf](https://github.com/NewtTheWolf) for Tabularium.

If yesterday’s spreadsheet keeps coming back with corrections, this is the upgrade.

:::contributors:::

_Download Tabularis from the [download page](/download). Packages and release notes are on [GitHub Releases](https://github.com/TabularisDB/tabularis/releases/tag/v0.37.0)._
