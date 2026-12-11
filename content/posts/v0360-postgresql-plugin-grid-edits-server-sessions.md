---
title: 'v0.36.0: PostgreSQL Moves to a Plugin, Bulk Grid Edits, and Server Sessions'
date: '2026-12-11T09:00:00+00:00'
release: 'v0.36.0'
tags: ['release', 'postgres', 'data-grid', 'notebook', 'plugin', 'community']
excerpt: 'Existing PostgreSQL connections move to the plugin, a single edit can fill a grid selection, and MySQL users can inspect active sessions.'
og:
    title: 'v0.36.0:'
    accent: 'PostgreSQL migration and bulk grid edits'
    claim: 'Saved PostgreSQL connections move to the driver plugin. Type once to stage a change across a grid selection.'
    image: '/img/tabularis-grid-bulk-edit.png'
---

# v0.36.0: PostgreSQL Moves to a Plugin, Bulk Grid Edits, and Server Sessions

**v0.36.0** retires the built-in PostgreSQL driver. If you have saved PostgreSQL connections, the first section covers what happens on upgrade, including on an offline machine. The grid work from [v0.35.0](/blog/v0350-excel-export-find-replace-jetbrains-import) continues with a shorter way to edit a range and a way to reopen a table with your filters intact. The Sessions view shows what a busy database is running. The notebook Dependencies panel shows which cells feed a result.

## PostgreSQL connections move to the plugin

The [PostgreSQL plugin](https://github.com/TabularisDB/tabularis-postgresql-plugin) now handles PostgreSQL connections on desktop, in Tabularis Web and through MCP. If you already use the plugin, keep using the same profile. If your saved profile uses the old `postgres` driver, Tabularis looks for an active `postgresql` plugin at **1.0.0-rc.16 or later**. Once the plugin is installed and registered, Tabularis changes the driver ID on the existing profile. Your connection ID and other saved settings carry over. [@aesslinger](https://github.com/aesslinger) completed the migration in [#1625](https://github.com/TabularisDB/tabularis/pull/1625).

**For offline or managed installations**, install and enable a compatible plugin before upgrading. By default Tabularis fetches a missing or outdated replacement in the background. If the registry is unreachable, the profile keeps its old driver ID until the plugin is ready. That profile needs the plugin to connect. The former **Switch back to built-in** action has been retired. See the [connection guide](/wiki/connections#postgresql-driver-migration).

## Type once to edit a selection

Select a range of editable cells with Shift-click, or select a column, type a value, then press **Enter** or **Tab**. The grid stages the value across the selection. In the clip below, four shipments move from `Queued` to `Ready`. You can inspect the pending rows before submitting them together. If any target rejects the value, the edit stays open and the whole range keeps its original values. Primary keys and generated columns are protected. [@noone-silent](https://github.com/noone-silent) built this in [#1693](https://github.com/TabularisDB/tabularis/pull/1693).

You can also drag a result column into place or use **Move left** and **Move right** in its header menu. The transposed view offers **Move up** and **Move down**. This changes the on-screen order for that result. Exports keep the query's column order. [#1772](https://github.com/TabularisDB/tabularis/pull/1772).

When you reopen a table, Tabularis restores its hidden columns, manual widths, sort order and structured filters. A filter referring to a removed column comes back disabled. Choose **Reset layout** to start over, or turn off **Remember table layout** in Settings → Appearance → Data Grid. Reloading, filtering or paging a table with pending edits now asks before discarding them. [#1743](https://github.com/TabularisDB/tabularis/pull/1743) and [#1796](https://github.com/TabularisDB/tabularis/pull/1796).

<video src="/videos/posts/tabularis-grid-type-into-selection.mp4" poster="/videos/posts/tabularis-grid-type-into-selection.jpg" autoplay loop muted playsinline></video>

## Save a table filter and use it again

Build a filter in the table toolbar, open the bookmark next to **Filters** and choose **Save current filters…**. In the video, *Ready express shipments* saves two conditions, `service = Express` and `status = Ready`. Clearing them shows all eight shipments. Reapplying the preset brings back Turin, Bristol and Porto. The next time you open that table, choose the name to restore the conditions and rerun the query. A preset remembers disabled conditions and your **Match all** or **Match any** choice. If a column was removed in the meantime, its condition comes back disabled and the grid tells you why.

Each table can keep up to 20 named presets. They belong to that connection, database, schema and table, so saving one on a staging database leaves the production table’s presets alone. [@sahil-dev28](https://github.com/sahil-dev28) added presets in [#1816](https://github.com/TabularisDB/tabularis/pull/1816).

<video src="/videos/posts/tabularis-table-filter-presets.mp4" poster="/videos/posts/tabularis-table-filter-presets.jpg" controls autoplay loop muted playsinline aria-label="Saving and reapplying a filter for ready express shipments"></video>

## See what a notebook cell depends on

Select a SQL cell and open **Dependencies** below the notebook outline. **Uses** lists referenced cells, **Parameters** lists referenced notebook inputs and **Used by** takes you to the SQL cells that consume the result. Click a reference to jump there without running the notebook. Missing targets, undefined parameters and circular references appear in the panel, so you can trace a broken reference even with the database disconnected. [@lejyfps](https://github.com/lejyfps) added the inspector in [#1607](https://github.com/TabularisDB/tabularis/pull/1607).

![The Dependencies panel for Carrier workload lists Outbound shipments as its input, min_parcels as its parameter and Priority carriers as its consumer.](/img/tabularis-notebook-dependencies.png)

:::newsletter:::

## Inspect active database sessions

Open **Sessions** in the Explorer on a MySQL or MariaDB connection to see what the server is running. Search the list, filter to active sessions, open the full SQL for a long statement or enable periodic refresh. Tabularis marks its own session. **Cancel query** stops the current statement. **Terminate** disconnects the client. Both actions ask for confirmation, require database permission and are disabled on a read-only connection. Other drivers can expose the same view through the `server_sessions` capability. [@aaravmaloo](https://github.com/aaravmaloo) added it in [#1748](https://github.com/TabularisDB/tabularis/pull/1748).

## Temporarily allow writes in one window

On a connection you marked read-only, the editor banner can grant writes for **1, 5 or 15 minutes**. The saved profile, other windows and MCP clients keep their read-only policy. Production write confirmations still apply. If the timer expires during a query or transaction, Tabularis waits for it to finish. You can also choose **Roll back and lock** after the query finishes. Drivers that are read-only by design keep that restriction. [#1775](https://github.com/TabularisDB/tabularis/pull/1775).

![The Dispatch reporting profile is read-only. Its temporary write access dialog offers one, five or fifteen minutes, with five selected.](/img/tabularis-temporary-write-access.png)

## Run a script one statement at a time

**Shift+Alt+Enter** (**⇧⌥Return** on macOS) runs the statement under the cursor and moves to the start of the next one, skipping comments and blank lines. On the final statement the cursor stays put. Running `CREATE`, `ALTER` or `DROP` in the SQL console now refreshes the Explorer for that connection. [@Johaan-Liju](https://github.com/Johaan-Liju) added the shortcut in [#1729](https://github.com/TabularisDB/tabularis/pull/1729) and [@shivaumsharma](https://github.com/shivaumsharma) fixed the refresh in [#1791](https://github.com/TabularisDB/tabularis/pull/1791).

Two changes help move data between tools. **Copy as Connection URL** on a saved connection copies an importable URL and leaves out the password. **Run SQL File** accepts gzip-compressed SQL dumps (`.sql.gz`), including for drivers that require a whole file. [#1728](https://github.com/TabularisDB/tabularis/pull/1728) and [#1727](https://github.com/TabularisDB/tabularis/pull/1727).

## Around the ecosystem

- **CockroachDB.** The Explorer can list, create and drop triggers on CockroachDB 24.3 and later. The plugin also gained a cancellation fallback for CockroachDB Cloud, where the proxy can drop a cancellation request and leave the query running. Thanks to [@1-DARK](https://github.com/1-DARK). [Trigger support in 1.2.0](https://github.com/TabularisDB/tabularis-cockroachdb-plugin/releases/tag/v1.2.0) · [Cloud cancellation in 1.2.1](https://github.com/TabularisDB/tabularis-cockroachdb-plugin/releases/tag/v1.2.1).
- **MongoDB.** Plugin 0.2.2 includes [@vinimcorrea](https://github.com/vinimcorrea)'s support for reaching MongoDB through the host SSH SOCKS5 proxy, alongside patched Rust dependencies. [MongoDB 0.2.2](https://github.com/TabularisDB/tabularis-mongodb-plugin/releases/tag/v0.2.2).
- **Driver updates.** The December dependency fixes are also available for [SQL Server 1.0.3](https://github.com/TabularisDB/tabularis-sqlserver-plugin/releases/tag/v1.0.3), [ClickHouse 0.2.5](https://github.com/TabularisDB/tabularis-clickhouse-plugin/releases/tag/v0.2.5), [Db2 0.1.3](https://github.com/TabularisDB/tabularis-db2-plugin/releases/tag/v0.1.3), [Oracle 0.1.4](https://github.com/TabularisDB/tabularis-oracle-plugin/releases/tag/v0.1.4), [Trino 0.1.17](https://github.com/TabularisDB/tabularis-trino-plugin/releases/tag/v0.1.17), [DynamoDB 0.1.12](https://github.com/TabularisDB/tabularis-dynamodb-plugin/releases/tag/v0.1.12), [libSQL 1.0.4](https://github.com/TabularisDB/tabularis-libsql-plugin/releases/tag/v1.0.4), [Elasticsearch 0.1.8](https://github.com/TabularisDB/tabularis-elasticsearch-plugin/releases/tag/v0.1.8) and [CockroachDB 1.2.2](https://github.com/TabularisDB/tabularis-cockroachdb-plugin/releases/tag/v1.2.2).
- **Tabularium.** Refetch now picks up the latest published release from the source repository, including its manifest and README. Plugin and release pages can show the README from the published tag. A failed refetch reports the upstream error. [@NewtTheWolf's registry change](https://github.com/TabularisDB/tabularium/pull/38).
- **Windows downloads.** The stable Windows build now uses SignPath. To check a signed installer, open its Windows file properties and look for **SIGNPATH FOUNDATION** under **Digital Signatures**. The website also documents which services the desktop app contacts when you use updates, plugins, backups and AI. [Signing and desktop privacy policy](https://tabularis.dev/privacy-policy#code-signing-policy) · [#1322](https://github.com/TabularisDB/tabularis/pull/1322).

## Smaller Things

- Settings → Localization gains **العربية** (Arabic) and **Bahasa Indonesia**, bringing the interface to 15 languages. Arabic uses the existing left-to-right layout. [#1789](https://github.com/TabularisDB/tabularis/pull/1789) and [#1820](https://github.com/TabularisDB/tabularis/pull/1820).
- The connection wizard can show a setup action supplied by the selected driver. Plugins can also describe schema-scoped user privileges, login roles and superusers in the Users view. [#1799](https://github.com/TabularisDB/tabularis/pull/1799) and [#1690](https://github.com/TabularisDB/tabularis/pull/1690).
- A failed save dialog now shows its error for Excel and streamed exports. On Windows, SSH can supply the saved key passphrase when the key path starts with `~/`. MCP closes its SSH tunnels on shutdown. [#1774](https://github.com/TabularisDB/tabularis/pull/1774), [#1810](https://github.com/TabularisDB/tabularis/pull/1810), [#1823](https://github.com/TabularisDB/tabularis/pull/1823) and [#1804](https://github.com/TabularisDB/tabularis/pull/1804).
- The macOS application menu brings the main window forward for actions such as Settings. SQLite pagination recognizes a `LIMIT` immediately followed by an expression or parameter. [#1758](https://github.com/TabularisDB/tabularis/pull/1758) and [#1780](https://github.com/TabularisDB/tabularis/pull/1780).
- Grid toolbar buttons contributed by plugins receive clicks again. MiniMax-M4 appears in the assistant's fallback list if model discovery is unavailable. [#1817](https://github.com/TabularisDB/tabularis/pull/1817) and [#1811](https://github.com/TabularisDB/tabularis/pull/1811).

## Thanks

Thanks to [@sahil-dev28](https://github.com/sahil-dev28) for saved table filters, [@aesslinger](https://github.com/aesslinger) for the PostgreSQL migration, [@noone-silent](https://github.com/noone-silent) for typing into a grid selection, [@aaravmaloo](https://github.com/aaravmaloo) for table layouts and server sessions, [@lejyfps](https://github.com/lejyfps) for notebook dependencies and temporary writes, [@shivaumsharma](https://github.com/shivaumsharma) for column order and refresh guards, [@Johaan-Liju](https://github.com/Johaan-Liju) for statement stepping and [@shu-chen-dot-ca](https://github.com/shu-chen-dot-ca) for connection URLs, gzip imports and MCP tunnel cleanup.

Thanks also to [@seragAhmed](https://github.com/seragAhmed) and [@SantaiSampaiSelesai](https://github.com/SantaiSampaiSelesai) for Arabic and Indonesian, [@markankamaransheogarat-sys](https://github.com/markankamaransheogarat-sys) for schema-scoped user management, [@harshbhx](https://github.com/harshbhx) for result-column origin metadata, [@imateusdev](https://github.com/imateusdev) for the export and SSH fixes, [@verbaux](https://github.com/verbaux) for the macOS menu, [@luc-pimentel](https://github.com/luc-pimentel) for SQLite pagination, [@goul4rt](https://github.com/goul4rt) for the plugin toolbar fix, [@octo-patch](https://github.com/octo-patch) for the MiniMax list, [@Mittalnew](https://github.com/Mittalnew) for Web viewport sizing and [@chiliec](https://github.com/chiliec) for Web test artifacts. Across the ecosystem, [@1-DARK](https://github.com/1-DARK) worked on CockroachDB, [@vinimcorrea](https://github.com/vinimcorrea) on MongoDB tunneling and [@NewtTheWolf](https://github.com/NewtTheWolf) on Tabularium.

If you keep reopening a filtered table or tracing which notebook cell produced a number, this is the upgrade.

:::contributors:::

_Download Tabularis from the [download page](/download). Packages and release notes are on [GitHub Releases](https://github.com/TabularisDB/tabularis/releases)._
