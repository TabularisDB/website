---
title: "Data Import (Clipboard and Files)"
order: 6.6
excerpt: "Import a worksheet, text file or clipboard selection. Map columns and insert, update or skip rows by key."
category: "Database Objects"
---

**Import data** accepts copied spreadsheet ranges, CSV, TSV, JSON arrays and Markdown tables. Since v0.37.0 it can also import a sheet directly from an Excel workbook (`.xlsx`).

Right-click a table in the sidebar and choose **Import data...**, or press `Cmd/Ctrl + Shift + V`. The import modal opens and immediately reads your clipboard; switch the source to a file with **Choose file...**.

<video src="/videos/posts/tabularis-import-from-file.mp4" poster="/videos/posts/tabularis-import-from-file.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

## Sources

The modal has two sources:

- **Clipboard** — read when the modal opens. The format is detected from the content.
- **Choose file...** (since v0.29.0) — opens a native file picker for one CSV, TSV, JSON, Markdown or Excel file. The file extension decides the format. Files over 20 MiB are refused before they are read. Cancelling the picker keeps the previous preview, and a read that finishes after you switched source or closed the modal is discarded.

For Excel, choose the worksheet under **Sheet**. Tabularis starts on the first visible worksheet. Check the preview for formula errors such as `#N/A`. A warning lists the affected cells, which import as NULL.

Review the inferred types and column mapping, then create a table or write to an existing one. The CSV parser keeps quoted newlines, CRLF line endings and escaped quotes.

## Supported Formats

For clipboard content, Tabularis detects the format automatically:

| Format | Example source |
| :--- | :--- |
| **TSV** (tab-separated) | Copied rows from Excel, Google Sheets, LibreOffice Calc |
| **CSV** (comma or semicolon-separated, ignoring delimiters inside quoted cells) | Exported CSV files, pasted or opened |
| **JSON Array** | `[{"col": "val"}, ...]` or a JSON object array |
| **Markdown table** | Table blocks copied from docs, GitHub, Notion |

If the first row looks like headers, Tabularis marks it as a header row. You can toggle this with the **First row as header** checkbox in the parse summary bar.

## Schema Inference

After parsing, Tabularis infers a column type for each field:

| Inferred type | When used |
| :--- | :--- |
| `INTEGER` | Whole numbers |
| `REAL` | Decimal numbers |
| `BOOLEAN` | `true`/`false`, `yes`/`no` values (`1`/`0` are inferred as `INTEGER`) |
| `DATE` | `YYYY-MM-DD` date strings |
| `DATETIME` | ISO datetime strings |
| `TEXT` | Everything else |
| `JSON` | Nested JSON objects or arrays within a cell |

Inferred types are then mapped to the actual SQL types of your active driver (e.g., `INTEGER` becomes `INT` for MySQL, `INTEGER` for SQLite). Columns mixing whole and decimal numbers become `REAL`; any other mix of types falls back to `TEXT` and is flagged with a low-confidence indicator. Empty cells are inserted as `NULL`.

Since v0.39.0, decimal commas (`1,5`), day-first dates (`31/12/2026`) and text that starts with a timestamp (`2026-12-30 09:00 Arrived`) stay `TEXT`. The import preserves the original spelling. When creating a table, a column with any blank cell allows `NULL`.

You can edit any column name or type directly in the **Column Schema** panel before importing.

## Import Modes

### Create New Table

A new table is created with the inferred schema and the rows are inserted. You must provide a table name. If a table with that name already exists, the **If exists** strategy applies:

| Strategy | Behaviour |
| :--- | :--- |
| **Fail with error** | The import is cancelled if the table already exists |
| **Append rows** | Rows are inserted into the existing table without touching its schema |
| **Replace table** | The existing table is dropped and recreated with the new schema |

Use **AI Suggest** to let the configured AI provider propose a descriptive table name and column names based on your data.

### Append to Existing

Select a target table from the dropdown. The **Column Schema** panel switches to a mapping view: each source column can be mapped to an existing column in the target table, set to create a new column via `ALTER TABLE ADD COLUMN`, or skipped entirely.

Tabularis auto-maps source columns to target columns by name. Unmatched columns default to **Skip**.

### Match rows by key

Tabularis matches exact column names first. MySQL unique indexes that cover only a prefix of a column cannot identify rows here. If your chosen key disappears, select another key before continuing. On PostgreSQL, SQLite and MySQL, Skip and Upsert can process existing rows even when the file omits a required non-key column. Inserting a new row still requires a value or a default.

If the target table has a usable primary or unique key, **Existing rows** lets you choose how to handle duplicates. In **Match rows by**, choose the key and map all its columns, including every part of a composite key.

| Mode | Key already exists | New key |
| --- | --- | --- |
| Insert every row (default) | Duplicate key error | Insert |
| Update | Update | Skip |
| Upsert | Update | Insert |
| Skip existing | Skip | Insert |

For a file of corrections, choose **Update** to avoid creating rows for mistyped IDs. Use **Upsert** if the file also includes new records. Check the inserted, updated and skipped counts when the import finishes.

![The December orders sheet has six rows. The target is orders, with order_id as the key and upsert selected.](/img/tabularis-xlsx-match-key.png)

## The Schema Editor

The schema editor is the main review step. Each row is a source column with:

- **Name** — editable text field
- **Type** — dropdown with all types supported by the active driver
- **Nullable** — checkbox
- **Low-confidence indicator** — shown when Tabularis had to fall back to TEXT due to mixed values in a column
- **Sample values** — a comma-separated preview of the first values in that column

You can select multiple columns and delete them in bulk using the **Delete selected** action.

Use the **maximize** button to expand either the schema editor or the data preview to full height for easier review on large datasets.

## Data Preview

The **Data Preview** panel shows the first rows as a table. It updates as you adjust the header-row toggle. It is read-only — it reflects the parsed input, not the final SQL output.

## How to Access

- **Right-click a table** in the sidebar → **Import data...**
- Press `Cmd/Ctrl + Shift + V` (listed as **Import data** and customizable in **Settings → Keyboard Shortcuts**)

The clipboard is read automatically when the modal opens. If the source is empty or the content cannot be parsed, an error message is shown with a **Try again** button. It retries the last source: it re-reads the clipboard after a clipboard failure and reopens the file picker after a failed file. A readable file with no rows shows *No data found in the selected source*; an unreadable, unsupported or oversized file shows the reason.
