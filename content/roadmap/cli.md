---
title: 'Tabularis CLI'
slug: 'cli'
category: 'Developer tools'
status: 'planned'
order: 1
lede: 'Use saved connections from a terminal to explore a schema, run SQL and export reports without opening the desktop app.'
links:
    - label: 'Epic #2054'
      href: 'https://github.com/TabularisDB/tabularis/issues/2054'
      external: true
    - label: 'Prototype PR #313'
      href: 'https://github.com/TabularisDB/tabularis/pull/313'
      external: true
---

## From a question to a report

Imagine you need to check how many orders are waiting to ship. You already have a connection called `staging` in Tabularis. The proposed CLI would let you find the table, check its columns and run a query using that connection.

These examples show the proposed syntax. The commands are still under discussion.

```bash
tabularis connections
tabularis search staging orders
tabularis describe staging orders --schema public
tabularis query staging 'SELECT count(*) FROM orders WHERE shipped_at IS NULL'
```

For a recurring report, you could save the SQL once, approve it for CLI use and supply a different month each time.

```bash
tabularis run staging monthly_sales --param month=2026-12-01 --format csv > sales.csv
```

## What the first version would cover

- **[Connection access](https://github.com/TabularisDB/tabularis/issues/2055).** Choose which saved connections the CLI can use. Reuse credentials, tunnels and drivers, and check supported operations with `capabilities`.
- **[Schema exploration](https://github.com/TabularisDB/tabularis/issues/2056).** List databases, schemas, tables and views. Search by name and inspect columns, keys and indexes.
- **[Read-only queries](https://github.com/TabularisDB/tabularis/issues/2057).** Pass SQL directly, read a file or pipe a statement through standard input. Limit rows and execution time.
- **[Script output](https://github.com/TabularisDB/tabularis/issues/2058).** Choose a terminal table, JSON, JSON Lines or CSV. Keep diagnostics separate from data and signal errors or incomplete results with exit codes.
- **[Saved reports](https://github.com/TabularisDB/tabularis/issues/2059).** Allow a script to run selected queries with typed parameters without granting access to arbitrary SQL.
- **[Interactive SQL](https://github.com/TabularisDB/tabularis/issues/2060).** Start `tabularis shell staging` to explore a database across multiple statements and keep the current database and schema in view.
- **[Installation and diagnostics](https://github.com/TabularisDB/tabularis/issues/2061).** Check the installed command with `tabularis doctor` on Linux, macOS and Windows.

## Where to contribute

[Epic #2054](https://github.com/TabularisDB/tabularis/issues/2054) tracks the seven tasks above. Check [PR #313](https://github.com/TabularisDB/tabularis/pull/313) for the existing prototype before picking one up. Two useful tests are checking that Windows terminals receive output and exit codes, and that consecutive shell commands keep the same session when the driver supports it.
