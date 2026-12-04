---
title: 'v0.35.0: Excel Export, Find & Replace, and JetBrains Import'
date: '2026-12-04T09:00:00+00:00'
release: 'v0.35.0'
tags: ['release', 'feature', 'bugfix', 'data-grid', 'ui', 'mysql', 'sqlite', 'notebook', 'mcp', 'plugin', 'community']
excerpt: 'Find and replace in the grid, frozen columns, Excel export, more chart types, per-statement run buttons, and connections imported from nine JetBrains IDEs.'
og:
    title: 'v0.35.0:'
    accent: 'Edit, export, import'
    claim: 'Find and replace in loaded results, freeze columns, and export to Excel.'
    image: '/img/tabularis-export-excel.png'
---

# v0.35.0: Excel Export, Find & Replace, and JetBrains Import

**v0.35.0** covers everything since [v0.34.0](/blog/v0340-notebook-reports-credential-profiles-schema-notes). It is a release about the result grid and the ways in and out of it. The grid gains find and replace, frozen columns, a selection summary and a compact row density. Results can be exported to Excel and charted as area, scatter and pie. Each statement in the SQL editor gets its own run button, connections can be imported from nine JetBrains IDEs, and MySQL and MariaDB statements now cost one network round trip instead of four. Almost every feature below was written by a contributor.

---

## Find and Replace in the Grid

The grid's Find bar (`Ctrl/Cmd+F`) has a **Replace…** section. It supports match case, whole cell, regular expressions with `$1`, `$&` and `$$` substitutions, and a scope of **All columns** or **Selected columns**, in both the normal and the transposed layout.

**Replace** and **Replace all** do not write to the database. They stage the changes as ordinary pending edits, so you review them before **Save**, and **Replace all** is one Undo step, including cells that already had a pending edit. Only the rows loaded in the grid are touched, and the bar says so. Cells that cannot be edited are skipped and counted: read-only connections and results, generated and non-physical columns, rows without a usable edit identity, rows pending deletion or insertion, and non-text values. The result reports how many cells were replaced and how many were skipped. [@Shallow-dusty](https://github.com/Shallow-dusty) built it in [#1732](https://github.com/TabularisDB/tabularis/pull/1732), closing [#1710](https://github.com/TabularisDB/tabularis/issues/1710).

**Freeze columns.** Right-click a column header and choose **Freeze up to this column**: that column and every one before it stay in view while the rest scroll. **Unfreeze columns** undoes it. It replaces the old **Freeze first column**. In the transposed layout the command reads **Freeze up to this row** and pins the leading field rows during vertical scrolling. The frozen divider follows a column while you drag its width, `Escape` cancels the resize, and on a narrow window the grid keeps room for the scrolling columns and restores the frozen set when space returns. Selection, keyboard navigation, hidden columns, Find and inline editing work across the frozen boundary ([@Shallow-dusty](https://github.com/Shallow-dusty), [#1734](https://github.com/TabularisDB/tabularis/pull/1734), closing [#1717](https://github.com/TabularisDB/tabularis/issues/1717)).

**Selection summary.** Select two or more cells and the grid shows their **Count, Sum, Average, Minimum and Maximum**, updated as the selection changes. Null, empty and non-numeric values are handled, large integers and decimals keep their precision, hidden columns are left out, and each figure can be copied to the clipboard on its own ([@SUJALSPATEL](https://github.com/SUJALSPATEL), [#1651](https://github.com/TabularisDB/tabularis/pull/1651), closing [#856](https://github.com/TabularisDB/tabularis/issues/856)).

**Compact rows.** Result rows were a fixed 35 px, and a smaller font did not fit more of them. Settings → Appearance → Data Grid has a **Row density** option, **Comfortable** (the default, unchanged) or **Compact**. Compact rows follow the font size, 18, 25 and 35 px at font sizes 10, 14 and 20, and the column header stays 35 px ([@luc-pimentel](https://github.com/luc-pimentel), [#1680](https://github.com/TabularisDB/tabularis/pull/1680), closing [#339](https://github.com/TabularisDB/tabularis/issues/339)).

<video src="/videos/posts/tabularis-grid-find-replace.mp4" poster="/videos/posts/tabularis-grid-find-replace.jpg" autoplay loop muted playsinline></video>

## Excel Export and More Chart Types

**Excel (.xlsx).** The result export menu now offers **Excel** (`.xlsx`), for table tabs and for query results, with either **All rows** (streamed by the backend, like CSV and JSON) or the **current results** only. Both scopes write cells by the same rules: NULL is an empty cell, booleans are boolean cells, integers up to 2^53 − 1 and floats are numbers, and arrays and objects become JSON text. The header row is bold and frozen. Values that the built-in drivers deliver as strings to keep their precision, which means DECIMAL and NUMERIC columns and integers beyond 2^53, are written as text, so no digit and no leading zero is lost ([@imateusdev](https://github.com/imateusdev), [#1722](https://github.com/TabularisDB/tabularis/pull/1722), closing [#1705](https://github.com/TabularisDB/tabularis/issues/1705)).

**Area, scatter and pie charts.** The result chart view had bar and line. It now also draws **area** (several value columns stack, so the top edge is the total), **scatter** (a numeric X against one or more numeric Y columns, with a marker shape per series and no point for a NULL) and **pie** (the X column labels the slices, one Y column sizes them, and a legend lists each slice's share). They use the theme's chart colors, so they follow light, dark and custom themes. When a type cannot draw the current result, its button and the chart area say why, for example that a scatter needs a numeric X ([@abedinm](https://github.com/abedinm), [#1721](https://github.com/TabularisDB/tabularis/pull/1721), closing [#1702](https://github.com/TabularisDB/tabularis/issues/1702)).

<video src="/videos/posts/tabularis-result-chart-types.mp4" poster="/videos/posts/tabularis-result-chart-types.jpg" autoplay loop muted playsinline></video>

**ER diagram exports.** The diagram's Export menu gains two formats. **Export as HTML** saves a single self-contained `schema_<date>.html` with inline CSS and no script: a table of contents and, for each table, its columns, foreign keys and your local [Schema Notes](/blog/v0340-notebook-reports-credential-profiles-schema-notes) ([@shu-chen-dot-ca](https://github.com/shu-chen-dot-ca), [#1726](https://github.com/TabularisDB/tabularis/pull/1726), closing [#1704](https://github.com/TabularisDB/tabularis/issues/1704)). **Graphviz (DOT)** writes each table as a record node with its types and PK/FK markers, ready for `dot` ([@saudademjj](https://github.com/saudademjj), [#1720](https://github.com/TabularisDB/tabularis/pull/1720), closing [#1701](https://github.com/TabularisDB/tabularis/issues/1701)).

## A Run Button for Each Statement

SQL tabs show a small run button in the gutter, on the first code line of every statement the splitter finds. Click it and that statement runs, with the same call as *Run statement at cursor*: the cursor and selection stay where they are, and the "no WHERE clause" and production confirmations apply as usual. The button sits on the first line of code, not on a comment above it, and a T-SQL `GO` batch runs as one unit. When two statements start on the same line there is one button, and it runs the first. Settings → General → Query execution has **Run buttons beside statements**, on by default, and turning it off removes the buttons and the gutter column at once. [@shu-chen-dot-ca](https://github.com/shu-chen-dot-ca) built it in [#1751](https://github.com/TabularisDB/tabularis/pull/1751), closing [#1698](https://github.com/TabularisDB/tabularis/issues/1698).

<video src="/videos/posts/tabularis-editor-gutter-run.mp4" poster="/videos/posts/tabularis-editor-gutter-run.jpg" autoplay loop muted playsinline></video>

**Shortcut overlay.** Press `?` anywhere outside a text field, or run **Show keyboard shortcuts** from the command palette, to see every shortcut grouped by category, with your `keybindings.json` overrides applied for the current platform. A search field filters by action or key, and a button opens Settings → Shortcuts to edit them ([@abedinm](https://github.com/abedinm), [#1725](https://github.com/TabularisDB/tabularis/pull/1725), closing [#1699](https://github.com/TabularisDB/tabularis/issues/1699)).

**Search linked SQL folders.** On the desktop, a linked SQL folder in the sidebar has a search button. It does a literal full-text search of the SQL files under the folder, shows highlighted snippets with line and column, and previews the match read-only before **Open in Editor**. The search stays inside the linked root and skips hidden files and non-SQL files. It is capped at 200 matches in total and 50 per file, and it says when it hit a cap ([@markankamaransheogarat-sys](https://github.com/markankamaransheogarat-sys), [#1481](https://github.com/TabularisDB/tabularis/pull/1481), closing [#1410](https://github.com/TabularisDB/tabularis/issues/1410)).

**Searchable menu on macOS.** The menu bar now carries Tabularis actions, so they can be found with the system menu search or a launcher such as Raycast: **Check for Updates…** and **Settings…** under Tabularis, **New Connection…** and **Show Connections** under File, **Command Palette**, **Quick Navigator**, **Search Actions** and the sidebar toggles under View, and the website, issue tracker and Discord under Help. The labels follow the app language ([@verbaux](https://github.com/verbaux), [#1643](https://github.com/TabularisDB/tabularis/pull/1643)).

:::newsletter:::

## Import Connections From JetBrains IDEs

Import from App already read **DataGrip**. Every JetBrains IDE with the database plugin keeps its data sources in the same files, so the importer now covers **CLion, DataGrip, GoLand, IntelliJ IDEA, PhpStorm, PyCharm, RubyMine, RustRover and WebStorm**. It reads each IDE's configuration folder and the `.idea` folders of the projects it has opened, where most of these connections live.

With nine JetBrains entries the source list got long, so it changed too: sources that are not found are hidden, the rest are sorted, a search field filters them, and the JetBrains IDEs are grouped. A link opens the wiki's list of [supported import sources](/wiki/connections#import-from-other-sql-clients-beta). A second fix keeps the **group** of each data source, which the IDEs write as `group` in 2026.3 and `group-name` before. [@ThoSap](https://github.com/ThoSap) built both, in [#1753](https://github.com/TabularisDB/tabularis/pull/1753) (closing [#1744](https://github.com/TabularisDB/tabularis/issues/1744)) and [#1756](https://github.com/TabularisDB/tabularis/pull/1756) (closing [#1754](https://github.com/TabularisDB/tabularis/issues/1754)).

![Import from App source picker with the JetBrains IDEs grouped and a search field](/img/tabularis-import-sources-jetbrains.png)

## Notebooks: Run Affected Cells and Value References

**Dependency-aware runs.** Run Cell, Run All and a new **Run affected cells** action now share one execution plan. Before anything is sent to the database, Tabularis builds the graph of cell references, ignoring comments, string literals and typed text parameters, and reports self-references, cycles, missing, empty or non-SQL targets and disabled prerequisites. Each prerequisite then runs once, in dependency order, and a cached result is reused only if its SQL, connection, schema, dialect, page limit and prerequisites are unchanged. **Run affected cells** refreshes the selected cell, the cells that depend on it and any missing prerequisite, and leaves the rest alone. Starting cells on different databases together is now limited to cells that opt in to parallel execution and whose query has no side effects ([@Shallow-dusty](https://github.com/Shallow-dusty), [#1689](https://github.com/TabularisDB/tabularis/pull/1689), closing [#1504](https://github.com/TabularisDB/tabularis/issues/1504)).

**Values in Markdown.** A Markdown cell can now quote a single value from a SQL cell's result: `{{value:cell_2.total}}`, or with a unique cell alias, `{{value:revenue.total}}`, and quotes for names with spaces. The value renders as plain text, never as Markdown or HTML, and is skipped inside code. A reference that cannot be resolved says why instead of showing nothing: the cell was never run, is still loading or failed, returned zero or several rows, or the column is missing or ambiguous. A value from an outdated run is labeled as outdated. Typing `{{` offers autocomplete ([@markankamaransheogarat-sys](https://github.com/markankamaransheogarat-sys), [#1558](https://github.com/TabularisDB/tabularis/pull/1558), closing [#1508](https://github.com/TabularisDB/tabularis/issues/1508)).

<div class="post-gallery">
  <img src="/img/tabularis-notebook-run-affected.png" alt="Notebook with three chained SQL cells after a Run affected cells run, showing Notebook run complete with 3 succeeded" loading="lazy">
  <img src="/img/tabularis-notebook-value-references.png" alt="Markdown cell quoting totals from a SQL cell's result, with one reference that returned four rows shown as an inline error" loading="lazy">
</div>

## MCP Approval per Connection

The MCP query approval setting used to be global. The connection editor now has its own **MCP query approval** choice: **Inherit global**, **All queries**, **Writes only** or **Off**. Existing connections inherit. Read-only rules still come first: a saved read-only connection, a read-only driver or an MCP read-only rule rejects a write before approval is even asked, whatever the mode, and a query edited during approval is classified again. Connections imported from a provider always inherit, and the setting is never passed to plugins. In [Tabularis Web](/wiki/web-mode), only local administrators see the selector and can create or duplicate a connection with an override ([@Shallow-dusty](https://github.com/Shallow-dusty), [#1688](https://github.com/TabularisDB/tabularis/pull/1688), closing [#1677](https://github.com/TabularisDB/tabularis/issues/1677)). See [MCP approval gates](/wiki/mcp-approval-gates).

![Connection editor, Advanced tab, with the MCP query approval list open on Inherit global (Writes only), All queries, Writes only and Off](/img/tabularis-mcp-approval-per-connection.png)

## MySQL and MariaDB in One Round Trip

Running a statement, opening a table, paging and counting rows each cost four round trips to a MySQL or MariaDB server: a ping, a `SELECT CONNECTION_ID()`, a prepare and an execute. They now cost one. The pool checks for a dead connection by reading the socket instead of pinging, the connection ID comes from the handshake, and a statement with no `;` in it, which cannot carry a second statement, goes through the text protocol instead of being prepared. A connection idle for 30 seconds is still pinged first, and `SELECT 1; SELECT 2` is still refused with a syntax error.

Through a proxy that held every message 100 ms each way, running a query, opening a table, paging and counting rows each went from 0.81 s to 0.20 s (median of five runs on MySQL 8.4). The vendored `sqlx-mysql` also had a bug in `caching_sha2_password`: its scramble hashed its inputs in the wrong order, so the server never recognized it and every new connection paid for a full authentication. That is fixed along with the unread OK packet it exposed. A negative `TIME`, or one of 24 hours and over, is now shown as MySQL writes it instead of NULL ([#1649](https://github.com/TabularisDB/tabularis/pull/1649), closing [#1648](https://github.com/TabularisDB/tabularis/issues/1648)).

## For Plugin Authors: Save a File Through the Host

A plugin's UI runs in an iframe sandboxed with `allow-scripts` only, so it could not download anything, and a plugin that builds an export had no way to hand it to the user. `@tabularis/plugin-api` now has `saveFile({ data, suggestedName, mimeType? })` and a `saveFile()` hook. The host opens the native save dialog and returns `true` if the file was saved, `false` if the user cancelled; `data` can be a `Blob`, an `ArrayBuffer` or a typed array. The sandbox is unchanged, and the call has a one-hour timeout because the dialog can stay open for a while ([@Detoy](https://github.com/Detoy), [#1682](https://github.com/TabularisDB/tabularis/pull/1682), closing [#1672](https://github.com/TabularisDB/tabularis/issues/1672)).

## Pagination, Multi-Database and Crash Fixes

**SQLite pagination.** Two more forms of `LIMIT` no longer end up with a second one and a syntax error. SQLite's negative count means no limit, so `LIMIT -1 OFFSET 10` pages correctly ([@Xnadir](https://github.com/Xnadir), [#1665](https://github.com/TabularisDB/tabularis/pull/1665)). A trailing `LIMIT` or `OFFSET` that is an expression, such as `LIMIT 2+3`, now runs exactly as written, and the driver takes the page while it reads the rows. A page deep in such a result is read and dropped in the driver, so it costs more than the usual path ([@luc-pimentel](https://github.com/luc-pimentel), [#1757](https://github.com/TabularisDB/tabularis/pull/1757), closing [#1731](https://github.com/TabularisDB/tabularis/issues/1731)).

**MySQL with several databases.** *Edit View* on a view outside the default database looked it up in the default one, and saving, creating or dropping a view had the same flaw, so *Drop View* on `db_b.v` could drop `db_a.v`. View operations now run in the database the view is listed under ([@shu-chen-dot-ca](https://github.com/shu-chen-dot-ca), [#1675](https://github.com/TabularisDB/tabularis/pull/1675), closing [#1673](https://github.com/TabularisDB/tabularis/issues/1673)). In the flat multi-database layout, a tab with no database of its own displayed the first database but sent none, so an "All databases" connection answered `No database selected` until you picked one again; the editor now sends the database the selector shows ([#1679](https://github.com/TabularisDB/tabularis/pull/1679), closing [#1674](https://github.com/TabularisDB/tabularis/issues/1674)). `SHOW DATABASES` uses the text protocol, which fixes error 1295 on MySQL-compatible servers such as Apache Doris that reject it prepared ([@sosadfly-gh](https://github.com/sosadfly-gh), [#1678](https://github.com/TabularisDB/tabularis/pull/1678)).

**Interface scale.** The Interface Scale setting was applied at startup but reset to 100% after a restart, because the config merge did not carry the field. It now persists ([@jay23606](https://github.com/jay23606), [#1769](https://github.com/TabularisDB/tabularis/pull/1769), closing [#1768](https://github.com/TabularisDB/tabularis/issues/1768)).

**MCP crash on macOS.** `tabularis --mcp` aborted with SIGABRT, and macOS showed its "quit unexpectedly" dialog, when it wrote to stderr after the MCP client that launched it had gone away. The release profile aborts on panic and `eprintln!` panics on a broken pipe, so every stderr write in the library now ignores its error ([@hei5enbug](https://github.com/hei5enbug), [#1736](https://github.com/TabularisDB/tabularis/pull/1736), closing [#1739](https://github.com/TabularisDB/tabularis/issues/1739)). The same contributor made a Kubernetes tunnel retry its previous local port for up to one second when a spawned child still holds the just-closed socket, instead of failing with `Address already in use` ([#1737](https://github.com/TabularisDB/tabularis/pull/1737), closing [#1740](https://github.com/TabularisDB/tabularis/issues/1740)).

## Around the Ecosystem

### CockroachDB 1.0.0

The [CockroachDB plugin](https://github.com/TabularisDB/tabularis-cockroachdb-plugin) reached [1.0.0](https://github.com/TabularisDB/tabularis-cockroachdb-plugin/releases/tag/v1.0.0) on the same day it shipped two more alphas. [alpha.4](https://github.com/TabularisDB/tabularis-cockroachdb-plugin/releases/tag/v0.1.0-alpha.4) added `EXPLAIN`, so the Explain Plan button opens Visual Explain for CockroachDB plans, with planning and execution times, row counts, per-node times, indexes, filters, spans and join conditions mapped. [alpha.5](https://github.com/TabularisDB/tabularis-cockroachdb-plugin/releases/tag/v0.1.0-alpha.5) added functions and procedures (browse, run, create from a template, edit, drop) and the schema snapshot behind the ER diagram. 1.0.0 adds registry screenshots, a secure-mode test script that runs 21 connection scenarios over TLS, and certificate errors that say what to do: an untrusted server certificate points at `ssl_ca` and a host name missing from the certificate points at `verify-ca`.

It is tested against CockroachDB v24.3 and the latest release. The README lists the gaps: sequences, triggers and database-level multi-region metadata are not available, and a CockroachDB Cloud cluster with `options=--cluster=...` and a connection through an SSH tunnel have not been tested. [@1-DARK](https://github.com/1-DARK) built these releases, from [#28](https://github.com/TabularisDB/tabularis-cockroachdb-plugin/pull/28) to [#36](https://github.com/TabularisDB/tabularis-cockroachdb-plugin/pull/36).

### Plugins

The [PostgreSQL plugin](https://github.com/TabularisDB/tabularis-postgresql-plugin) shipped [rc.15](https://github.com/TabularisDB/tabularis-postgresql-plugin/releases/tag/v1.0.0-rc.15) and [rc.16](https://github.com/TabularisDB/tabularis-postgresql-plugin/releases/tag/v1.0.0-rc.16). The first adds `read_rows` and `insert_records` with a `table_copy` capability, a lossless table-to-table copy path whose paging runs in one `REPEATABLE READ READ ONLY` transaction, so rows are not skipped or repeated while a source table changes. The second adds manual commit mode, after [@PabloLec](https://github.com/PabloLec) in [#219](https://github.com/TabularisDB/tabularis-postgresql-plugin/pull/219); it stays inert until the host sends `manual_commit`. Both come with a run of copy and type-fidelity fixes by [@aesslinger](https://github.com/aesslinger), and [@sosadfly-gh](https://github.com/sosadfly-gh) stopped the plugin from appending a page clause to a `WITH` statement that writes ([#212](https://github.com/TabularisDB/tabularis-postgresql-plugin/pull/212)).

[SurrealDB 0.3.0](https://github.com/TabularisDB/tabularis-surrealdb-plugin/releases/tag/v0.3.0) shows `DEFINE FUNCTION` functions under Routines in the sidebar, with their arguments and return type, and opens their definition from the routine's menu. The plugin stays read-only, so running, editing and dropping a function remain in the SQL editor ([@itsmunzir](https://github.com/itsmunzir)).

### Website

The new [Nitrokey Community Program post](/blog/nitrokey-community-program) explains how Tabularis handles FIDO2 security keys for SSH tunnels, with the PIN prompt and the touch notice, and how to use one. The home page's documentation links now include [Dragonfly](https://www.dragonflydb.io/docs/integrations/tabularis).

## Smaller Things

- **Development:** Windows `pnpm dev:web` builds the Web UI through `cmd.exe` instead of failing with `spawnSync pnpm.cmd EINVAL` ([@sosadfly-gh](https://github.com/sosadfly-gh), [#1639](https://github.com/TabularisDB/tabularis/pull/1639)); Playwright gets compact and touch projects with a responsive smoke spec ([@Mohsintl](https://github.com/Mohsintl), [#1612](https://github.com/TabularisDB/tabularis/pull/1612)); pull requests are labeled by area, driver and size ([@saudademjj](https://github.com/saudademjj), [#1763](https://github.com/TabularisDB/tabularis/pull/1763)); the grid's identity estimator moves to a utility ([@SUJALSPATEL](https://github.com/SUJALSPATEL), [#1746](https://github.com/TabularisDB/tabularis/pull/1746)).
- **Connections:** a pasted connection string with an IPv6 host such as `postgres://user:pw@[::1]:5432/db` fills the Host field with `::1`, without the brackets the drivers cannot resolve ([@Xnadir](https://github.com/Xnadir), [#1684](https://github.com/TabularisDB/tabularis/pull/1684)).
- **Plugin UI:** the stylesheet embedded for plugin frames is refreshed to match the host's current styles, and CI now checks it on every pull request ([#1741](https://github.com/TabularisDB/tabularis/pull/1741), [#1742](https://github.com/TabularisDB/tabularis/pull/1742), [#1747](https://github.com/TabularisDB/tabularis/pull/1747); [@Shallow-dusty](https://github.com/Shallow-dusty), [#1733](https://github.com/TabularisDB/tabularis/pull/1733)).
- **Docs:** the README has install instructions for Solus ([@clintre](https://github.com/clintre), [#1735](https://github.com/TabularisDB/tabularis/pull/1735)).

## Thanks

Thanks to [@Shallow-dusty](https://github.com/Shallow-dusty) for find and replace, frozen columns, dependency-aware notebook runs and per-connection MCP approval; [@shu-chen-dot-ca](https://github.com/shu-chen-dot-ca) for the statement run buttons, the HTML schema export and two MySQL multi-database fixes; [@abedinm](https://github.com/abedinm) for the new chart types and the shortcut overlay; [@markankamaransheogarat-sys](https://github.com/markankamaransheogarat-sys) for linked-folder search and value references in notebooks; [@ThoSap](https://github.com/ThoSap) for the JetBrains importer; [@imateusdev](https://github.com/imateusdev) for Excel export; [@luc-pimentel](https://github.com/luc-pimentel) for compact rows and the SQLite expression fix; [@SUJALSPATEL](https://github.com/SUJALSPATEL) for the selection summary; [@saudademjj](https://github.com/saudademjj) for the Graphviz export and PR labels; [@Detoy](https://github.com/Detoy) for `saveFile` in the plugin API; [@verbaux](https://github.com/verbaux) for the macOS menu; [@hei5enbug](https://github.com/hei5enbug) for the MCP and Kubernetes tunnel fixes; and [@Xnadir](https://github.com/Xnadir) for the SQLite pagination and IPv6 fixes. Thanks also to [@sosadfly-gh](https://github.com/sosadfly-gh), [@jay23606](https://github.com/jay23606), [@Mohsintl](https://github.com/Mohsintl) and [@clintre](https://github.com/clintre) for the changes above. In the ecosystem, thanks to [@1-DARK](https://github.com/1-DARK) for CockroachDB 1.0.0, [@aesslinger](https://github.com/aesslinger) and [@PabloLec](https://github.com/PabloLec) for the PostgreSQL plugin, and [@itsmunzir](https://github.com/itsmunzir) for SurrealDB.

If you edit result sets by hand, hand them to someone in a spreadsheet, or keep your connections in a JetBrains IDE, this is the upgrade.

:::contributors:::

---

_Download the latest published version from the [download page](/download). Release notes and packages are available on [GitHub Releases](https://github.com/TabularisDB/tabularis/releases)._
