---
title: "Dump & Import"
order: 6.5
excerpt: "Export a full database snapshot to SQL and restore it — with progress tracking and cancellation support."
category: "Database Objects"
---

![SQL Dump & Import](/img/tabularis-sql-dump-import.png)

Tabularis lets you dump a database to a `.sql` file and import an existing `.sql` file back into a PostgreSQL, MySQL/MariaDB or SQLite connection — or, since v0.29.0, a plugin driver connection — right from the sidebar, without leaving the app.

## Dump a Database

Right-click a database in the sidebar and choose **Dump Database**. A modal opens with the following options:

| Option | Description |
| :--- | :--- |
| **Structure (DDL)** | Exports `CREATE TABLE`, `CREATE INDEX`, and other DDL statements, each table preceded by `DROP TABLE IF EXISTS`. |
| **Data (INSERT)** | Exports `INSERT INTO` statements for all rows. |
| **Select Tables** | Choose which tables to include. Use **Select All** / **Deselect All** for convenience. |

At least one of _Structure_ or _Data_ must be selected, and at least one table must be chosen before starting.

Since v0.23.0 string literals are escaped per dialect (MySQL doubles backslashes and writes NUL as `\0`; PostgreSQL and SQLite only escape quotes) and `JSON` / `JSONB` columns are written as JSON literals with UTF-8 emitted as-is, so dumps round-trip on re-import. Before that, PostgreSQL and SQLite text columns came back with doubled backslashes and MySQL JSON columns could fail to import or lose non-ASCII text.

MySQL dumps omit generated columns from the values written by `INSERT`. MySQL computes them when the rows are restored.

Click **Export** to open the OS file save dialog. The default filename is `<database>_dump_<date>.sql`. Tabularis streams the dump to disk as it runs — you can see the elapsed time in real time. Click **Cancel** at any time to abort the operation.

To dump a database every day without opening this modal, use [Scheduled Database Backups](connections#scheduled-database-backups) (since v0.30.0) in **Settings → Backup**.

## Import a Database

Right-click a database in the sidebar and choose **Run SQL File...**, then select a `.sql` file, a gzip-compressed SQL dump (`.sql.gz`), or a `.zip` archive containing a `.sql` file. Gzip input is decompressed as statements are read. A driver that requires a whole SQL file receives a temporary extracted file, with a 512 MiB extracted-size limit. After you confirm the warning that the import may overwrite existing data, the import starts and shows:

- An indeterminate progress bar with the number of statements executed so far.
- The elapsed time.

Since v0.39.0, MySQL and MariaDB imports follow `DELIMITER` changes in SQL files. A `mysqldump` file can include `LOCK TABLES` and trigger or routine bodies containing semicolons. The import uses the server’s SQL mode without the extra modes Tabularis normally adds for interactive queries. SQLite restores temporarily disable foreign key checks so child rows can load before their parents.

The import can be cancelled at any time. Tabularis will close the modal automatically after a successful import.

> **Note**: Import executes the SQL statements in your file sequentially, inside a single transaction that is committed at the end. If a statement fails, execution stops and the error is displayed. To speed up loading, MySQL/MariaDB imports turn off `FOREIGN_KEY_CHECKS` and `UNIQUE_CHECKS` for the session, and PostgreSQL imports defer constraints (`SET CONSTRAINTS ALL DEFERRED`). Statements that commit implicitly on the server (such as DDL on MySQL) are not rolled back by a later failure.

## Schemas (PostgreSQL)

On PostgreSQL connections, dump and import work on the **active schema**: the dump reads the selected tables from it, and the import runs with `search_path` set to it. There are no separate schema-level menu entries. On a [PostgreSQL multi-database connection](/wiki/connections#multi-database-support-postgresql) (since v0.29.0), each database node has its own **Dump Database** and **Run SQL File...**, which target that database.

## How to Access

- Right-click a database node in the left sidebar → **Dump Database** / **Run SQL File...**
- The same two actions are in the actions menu and buttons at the top of the Explorer.

## Plugin Drivers

Before v0.29.0 both actions were available for the built-in drivers only. Since v0.29.0 they also work on plugin drivers, including the [PostgreSQL plugin](https://github.com/TabularisDB/tabularis-postgresql-plugin):

- The dump lists tables and reads their DDL through the plugin's `get_tables` and `get_table_ddl`, and exports data page by page through `execute_query`. JSON columns are written as JSON literals.
- String and boolean literals follow the driver's declared `sql_dialect` / `sql_syntax`, not its driver id.
- The import sends each statement of the file to the plugin one at a time through `execute_query`. There is no transaction across a plugin, so a failure stops the import but does not roll back the statements already executed.

Since v0.33.0 a plugin can take over the whole transfer instead (see [Whole-database transfers](/wiki/plugin-protocol#whole-database-transfers-optional-since-v0330)):

- **Native backup format.** When the plugin declares one, **Dump Database** shows a **Backup format** selector with **SQL script (.sql)** and the plugin's own option, with its label and file extension (for example a Firebird `.fbk` backup). A native backup always covers the entire database, so the structure, data and table options are hidden for it.
- **Restore.** **Run SQL File...** recognizes a native backup by its extension and restores it into a new database, with the destination path or name taken from the plugin's own field label. A restore never overwrites an existing database.
- **SQL dumps.** Data dumps use the plugin's own `INSERT` renderer when it provides one. Each dump is written to a temporary file and only replaces the destination once it succeeds, so a failed or cancelled dump leaves an existing file intact.

The [Firebird plugin](https://github.com/TabularisDB/tabularis-firebird-plugin) 1.0 is the first to use this.

## Transfer One Table as SQL

Since v0.32.0, use **Export table to SQL** in a table context menu and **Import table from SQL** on the target database. The file contains the table structure, indexes and rows and requires the same driver on the target. Preview the import and choose fail, drop and recreate, or append if the table exists.

![The table export dialog offering structure and data or structure only](/img/tabularis-table-transfer.png)

![The import preview showing the source table and SQLite target](/img/tabularis-table-import.png)

## Copy Rows to Another Connection

Since v0.33.0, **Transfer to another connection…** in the context menu of a PostgreSQL table copies its rows directly into an existing table on another PostgreSQL or SQLite connection, without an intermediate file.

![Transfer plan from a PostgreSQL orders table to a SQLite orders_archive table with column mapping and conversions](/img/tabularis-table-row-transfer.png)

1. Pick the **Target connection**, database or schema, and **Target table**. The target table must already exist; a transfer never creates, truncates, drops or replaces tables.
2. **Review plan** maps columns by name, or lets you pick a target column or **Skip this column** for each source column, and shows each column's conversion. The plan is blocked when a table is missing, a required target column has no source, types are incompatible or unsupported, a generated column is targeted, the source and target are the same table, or the target connection is read-only.
3. Choose what happens **When a row already exists**: **Stop at the first rejected row** or **Skip duplicate rows** (unique and primary key conflicts only), then **Start transfer**.

Values are checked row by row and rejected, not converted, when they would lose information (numeric precision or range, text length, timestamp precision, and similar). Rows are appended in batches that each commit separately; cancelling stops between batches, and the summary reports how many rows were written and skipped and how many already committed rows remain in the target. The production write confirmation runs before the transfer starts.

Plugin drivers do not offer this action.
