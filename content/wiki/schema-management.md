---
title: "Schema Management & ER Diagrams"
order: 6
excerpt: "Modify your database schema without writing DDL. Create tables, edit columns, and manage indexes."
category: "Database Objects"
---

While knowing how to write `ALTER TABLE` statements is essential, Tabularis provides visual tools to manage your schema quickly, safely, and comprehensively.

![Schema Management & ER Diagram](/img/tabularis-schema-management-er-diagram.png)

## Visual Schema Editing

Schema changes are made from the Explorer sidebar, each through its own modal:

- **Create a table**: the **+** button on the Tables header (tooltip "Create New Table") opens a modal with the table name and a column grid (Name, Type, Len, PK, NN, AI, Default).
- **Table context menu**: right-click a table for **View Schema** (read-only structure), **Add Column**, **Generate SQL**, **View ER Diagram** and **Delete Table**.
- **Column context menu**: right-click a column for **Modify Column** and **Delete Column**.
- **Indexes and Foreign Keys folders**: right-click to **Add Index** / **Add Foreign Key**; right-click an existing entry to **Delete Index** / **Delete FK**.

### Modifying Structures
- **Columns**: Add, rename, modify or drop columns. Change data types using a **searchable type picker** — start typing to filter the full list of available types for your database engine.
- **Constraints**: The column modal has **Not Null**, **Primary Key** and **Auto Increment** toggles, and a **Default Value** input. For uniqueness, create an index with **Unique Index** checked.
- **Indexes**: Create an index from a name, one or more columns and an optional **Unique Index** flag. The database's default index method is used.
- **Foreign Keys**: Define relationships. Select the target table and column, and the `ON DELETE` / `ON UPDATE` actions: `NO ACTION` (default), `RESTRICT`, `CASCADE`, `SET NULL` or `SET DEFAULT`.

### Driver limitations

- **SQLite** only supports renaming columns through the column modal, and cannot add or drop foreign keys on an existing table.
- The **Primary Key** toggle in the column modal works only when adding a column, and is disabled on drivers that only support primary keys at table creation time.

### Table and Column Comments

Since v0.25.0 Tabularis reads table and column comments from PostgreSQL and MySQL/MariaDB. They appear as the table description and a comment column in **View Schema**, as tooltips on tables and columns in the sidebar, and in the data grid's column header tooltip next to the type. Generated DDL preserves them: inline `COMMENT` clauses for MySQL, `COMMENT ON` statements for PostgreSQL and Oracle, with apostrophes escaped. SQLite has no comment syntax. Plugins opt in by returning an optional `comment` from `get_tables` and `get_columns`; the ClickHouse plugin already does.

Since v0.33.0 column comments can also be edited on supported PostgreSQL and MySQL/MariaDB connections: **Add Column** and **Modify Column** show a multiline **Description** field. On PostgreSQL a comment-only change generates just `COMMENT ON COLUMN`, and clearing it sets the comment to `NULL`; on MySQL the column definition is restated with its comment, default and `ON UPDATE` preserved. Plugin drivers get the field when they declare the `column_comments` capability.

![Table and column descriptions in the PostgreSQL schema inspector](/img/tabularis-schema-comments.png)

### Schema Notes

Since v0.34.0 right-click a table in the explorer and choose **Schema Notes** to keep local business notes in Markdown: a note for the connection, a note and a **Business domain** for the table, and a note for each column. Notes are kept by Tabularis and never written to the database. The window lists the documented objects grouped by domain, shows the database's own table and column comments next to the note fields, and has a Markdown **Preview**. Raw HTML is skipped, links render as plain text and images as their alt text, so a note cannot load remote content.

- Notes are stored per connection in `schema_notes/<connection_id>.json` in the config folder and removed when the connection is deleted. A table is identified together with its database and schema, so `sales.orders` and `archive.orders` keep separate notes. Notes whose table or column no longer exists are kept and marked as not found.
- A notes file that cannot be read or parsed is reported with its path and never overwritten; the window stays read-only.
- **Export** writes only the notes: no connection details, credentials, row data or AI setting. **Import** merges by table and column and keeps the local AI setting. Both are disabled while there are unsaved edits, and closing with unsaved edits asks first.
- **Include these notes in AI schema context** is off by default and set per connection. When on, the notes of the tables sent to the AI provider are added after the [schema snapshot](/wiki/ai-assistant#how-context-injection-works), under a header saying they were written by Tabularis users rather than read from the database. A note qualified with a schema or database is included only when the request names the same one.

![Schema Notes window for the orders table with a connection note, the Sales business domain, table and column notes in Markdown preview, and the AI context checkbox](/img/tabularis-schema-notes.png)

### Auto-Increment Handling (PostgreSQL)

When creating or modifying a column with auto-increment enabled, Tabularis automatically selects the correct serial type based on the column's integer type:

| Integer type | Serial type |
|---|---|
| `SMALLINT` | `SMALLSERIAL` |
| `INTEGER` | `SERIAL` |
| `BIGINT` | `BIGSERIAL` |

Enabling auto-increment forces `NOT NULL` and clears any default value, matching PostgreSQL's native serial behavior.

### Extension-Aware Column Types (PostgreSQL)

The type picker includes types from popular PostgreSQL extensions — `hstore`, `ltree`, `citext`, PostGIS (`geometry`, `geography`), and more. When you select one of these types, Tabularis tracks which extension is required so you can verify the extension is enabled on the target database before applying the DDL.

### Safe DDL Generation
When you make visual changes, Tabularis does not apply them blindly. Each modal compiles your input into the exact DDL (`CREATE`, `ALTER`, `DROP`) and shows it in an inline **SQL Preview** (the Create Table modal has a **Show SQL Preview** toggle), so you can review or copy it before running it with the modal's own button (**Create Table**, **Add Column** / **Save Changes**, **Create Index**, **Create Foreign Key**).

## Explorer Pins and Object Details

Since v0.31.0 right-click a table, view or materialized view and choose **Pin** to add it to a **Pinned** group above its schema or database list. Pins are scoped to connection, database and schema and survive restarts. Objects remain in their regular list too.

![Customers table pinned in the explorer, with a pinned query tab open](/img/tabularis-pinned-tabs-tables.png)

Right-click an index or foreign key and choose **View Details** for a read-only dialog with ordered columns, index uniqueness, referenced tables/columns and update/delete actions. Copy buttons expose the metadata and any complete DDL the backend can provide. When a definition cannot be represented completely, such as some expression indexes or composite foreign keys, metadata remains visible without an incomplete SQL statement.

### Column Usage

Since v0.33.0 right-click a column in the explorer and choose **Show Usage** to collect evidence of where that column is used: declared foreign keys (in both directions), references in view definitions, and matches in this connection's Tabularis query history. Each item shows its source, an excerpt and a confidence level (**Confirmed**, **Parsed references** or **Uncertain**, with the reason). The panel states that this is not complete lineage: applications, scripts and other databases are not searched, and it says when a source was only partly read. **Open** goes to the related table or view, and **Open in editor** loads a history entry without running it. Excerpts and the copied summary replace literals with `?` and drop comments.

Since v0.34.0 a history match from a query that failed is tagged **Failed run**, with the error under its title; the copied summary adds the tag but not the error text, which often quotes values. Each side of a `UNION`, `INTERSECT`, `EXCEPT` or `MINUS` now resolves unqualified columns against its own tables, so `SELECT customer_id FROM orders UNION SELECT customer_id FROM archive` gives one parsed match instead of two uncertain ones flagged as reading several tables.

![Show Usage panel for orders.customer_id with a declared foreign key, a view reference and query-history matches](/img/tabularis-column-usage.png)

## Generate SQL

Right-click any table in the sidebar and choose **Generate SQL** to open a modal with ready-made statements for that table. Starting with v0.13.0, the modal is organized into tabs:

| Tab | Generates |
| :--- | :--- |
| **CREATE TABLE** | The full DDL for the table |
| **SELECT \*** | A select-all query |
| **SELECT [fields]** | A select with every column listed explicitly |
| **UPDATE** | An update template with every column, using `:named` bind parameters derived from the column names |
| **DELETE** | A delete template |

![The Generate SQL modal with tabs for CREATE TABLE, SELECT *, SELECT fields, UPDATE, and DELETE](/img/tabularis-generate-sql-dml-tabs.png)

Since v0.26.0 a driver plugin can generate the SELECT, UPDATE and DELETE tabs itself in its own dialect, by opting in to [table query templates](/wiki/plugin-protocol#table-query-templates-optional). The [SQL Server plugin](https://github.com/TabularisDB/tabularis-sqlserver-plugin) does so from 1.0.0-beta.3, producing `SELECT TOP (100)` with bracket-quoted, schema-qualified names and `WHERE 1 = 0` guards on UPDATE and DELETE. If the plugin reports an error, the modal shows it instead of falling back to SQL in another dialect. The CREATE TABLE tab is unchanged.

<video src="/videos/posts/tabularis-generate-sql-sqlserver.mp4" poster="/videos/posts/tabularis-generate-sql-sqlserver.jpg" controls autoplay loop muted playsinline></video>

Each tab has a copy button, and the **Run in Console** button opens the generated statement in a new editor tab. The `UPDATE` template uses `:named` parameters instead of bare `?` placeholders, so it binds correctly the moment it lands in the query editor.

The modal is also reachable from the [Command Palette](/wiki/quick-navigator)'s hover actions.

## ER Diagrams

Click **View Schema Diagram** in the Explorer header, or right-click a database (multi-database connections) or a table (to focus on it) and choose **View ER Diagram**, to open a live, interactive entity-relationship diagram for that schema. Tables appear as nodes, foreign keys as directed edges. The layout is computed automatically using the **Dagre** engine.

For full details — navigation, layout options, export, and per-driver FK support — see the dedicated [ER Diagram](/wiki/er-diagram) page.
