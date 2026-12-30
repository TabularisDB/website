---
title: 'Data Grid'
order: 13
excerpt: 'Browse, edit, filter, and export table data with a high-performance virtualized grid.'
category: 'Core Features'
---

The **Data Grid** is the primary view for browsing and editing table contents. It opens automatically when you double-click a table in the sidebar. Every table, view, or query result is displayed using a high-performance virtualized renderer — only the visible rows are rendered, so even large result sets feel instant.

<video src="/videos/wiki/06-data-grid.mp4" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

## Opening a Table

Double-click any table or view in the sidebar. The data grid opens in a new tab, color-coded by connection. The tab title shows the table name and the connection name in the tab bar.

## Browsing Data

### Pagination

Data is fetched in pages. The default page size is **500 rows**, configurable via `resultPageSize` in [Configuration](/wiki/configuration). Navigation controls at the bottom of the grid let you move forward and backward through pages.

Since v0.21.0 the pagination bar also has a **rows-per-page selector** that overrides the global default for the current tab only: presets from 50 to 5000 (the global value is marked as _default_), a custom value, and **All**, which turns pagination off for that tab and fetches every row. The override is saved with the tab and survives a restart; other tabs and new tabs keep the global default. Changing the page size recomputes the page number so the first visible row stays in view.

![The rows-per-page selector open in the results pagination bar, with presets from 50 to 5000, the global value marked as default, an All option and a Custom input](/img/tabularis-page-size-selector.png)

The total row count is not fetched automatically. Click the **#** button (**Load row count**) next to the pagination controls to run a `COUNT(*)` over the current filtered query; the total then replaces the button.

Since v0.31.0 the current-page label is an editable page-number field. Type a number and press **Enter** to load it. If the total is known, out-of-range values are clamped to the available pages. **Escape** or leaving the field restores the current page without navigating.

### Column Widths

Since v0.31.0 you can **double-click a column's resize handle** to fit its header and loaded cell values. The calculation uses the rendered font and the current NULL display label. It does not fetch additional rows.

The grid only renders the rows on screen. Since v0.27.0 column widths are measured once from the header and the first visible rows and then held, so scrolling into longer or shorter values no longer widens or narrows the columns; longer values are truncated with an ellipsis and stay readable in the tooltip and the cell expander. Widths are measured again when the column set changes (another query or table) or when rows first arrive in an empty result. Paging and refreshing keep them.

<video src="/videos/posts/tabularis-stable-column-widths.mp4" poster="/videos/posts/tabularis-stable-column-widths.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

#### Resizing a Column

Since v0.30.0 every column header has a resize handle on its right edge. Drag it to make that column wider or narrower, between 48 and 2000 pixels; `Esc` during a drag restores the previous width. The handle is also reachable with `Tab`: `←` / `→` change the width by 10 pixels, `Shift + ←` / `→` by 50, and `Home` / `End` jump to the limits. Pressing or dragging the handle never sorts or selects the column. A header name longer than its column is cut with an ellipsis.

Resized widths follow the same rules as measured ones: they are kept while scrolling, paging and refreshing, and reset when the column set changes. They are not saved across sessions.

#### Freezing Columns

Since v0.30.0 the column header menu could freeze the first data column. Since v0.35.0 the command is **Freeze up to this column**: that column and every column before it stay in place next to the row numbers while you scroll horizontally, so an `id` and an email stay in view on a wide result. **Unfreeze columns** turns it off. Row tints, selections and pending edits are drawn correctly under the frozen columns, a frozen cell can be edited in place, and keyboard navigation stops the active cell to the right of the frozen ones. Selection, hidden columns, [Find](#find-in-loaded-results) and inline editing work across the frozen boundary.

The frozen divider follows a column while you drag its width, and `Escape` cancels the resize. On a narrow window the grid keeps room for the scrolling columns and restores the frozen set when space returns. In the [transposed layout](#transposed-layout) the same command reads **Freeze up to this row** / **Unfreeze rows** and pins the leading field rows during vertical scrolling. The choice lasts until the tab is closed.

<video src="/videos/posts/tabularis-grid-freeze-columns.mp4" poster="/videos/posts/tabularis-grid-freeze-columns.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

### Transposed Layout

Since v0.31.0 the results header has a **Transpose** toggle. Fields become rows, records become columns, and field labels stay sticky on the left. This works on table tabs and query results, and the choice is saved per tab. Arrow keys follow the visible layout; editing, selections and copy still refer to the underlying records. Click a record header to select it, or double-click it to open the row editor. **Freeze up to this column** becomes **Freeze up to this row** in this layout. Record widths are fixed, so column-width reset is unavailable while transposed.

![CRM customer fields shown as rows in the transposed result grid](/img/tabularis-grid-transposed.png)

### Reordering columns and remembering a table layout

Drag a header or choose **Move left** or **Move right** in its menu. In the transposed view, use **Move up** or **Move down**. **Reset column order** restores the original order. Column order belongs to the open result. Exports follow the original result order.

Table tabs remember hidden columns, manual widths, sort order and structured filters across restarts. A saved filter on a removed column comes back disabled. Use **Reset layout** in the header menu or toolbar to clear these preferences for one table. Turn off **Settings → Appearance → Data Grid → Remember table layout** to disable restoration.

### Hiding Columns

Since v0.31.0 the column header menu offers **Hide column**, **Hide N columns** for selected columns, **Show hidden columns** and **Choose columns…**. The status bar's hidden-column chip opens a searchable checkbox list with **Show all**. You cannot hide the last visible column.

Since v0.33.0, typing a search in that list offers **Show only matching**: one click shows every matching column and hides the rest, keeping their original order. The picker stays open, and **Show all** restores every column. The action is disabled when nothing matches.

Visibility lasts for the current result's column set, per tab or result entry, and is not saved across restarts. Hidden fields remain in the row data, including primary keys used for editing. Keyboard navigation, paste, selection editing, selection copy/export and Find skip hidden columns. SQL UPDATE copy can still use a hidden key in `WHERE` while omitting other hidden fields from `SET`.

### Find in Loaded Results

Since v0.31.0 press **Cmd/Ctrl+F** with the grid focused to open Find. It searches the loaded cells without running SQL, highlights matches and shows the current position. **Enter** / **Shift+Enter** move forward/backward with wraparound, **Aa** enables case-sensitive matching, and **Escape** closes Find and returns focus to the matched cell. Pending edits are searchable; hidden columns, unrevealed masked values and NULL cells are skipped. **Loaded rows only** indicates when the result contains more rows than the grid currently holds. The shortcut can be rebound in Settings. Find inside the SQL editor remains Monaco's own search.

#### Replace

Since v0.35.0 the Find bar has a **Replace…** section that edits the matches. It offers **Aa** (match case), **whole cell**, **regular expression** (replacement text may use `$1`, `$&` and `$$`; a malformed pattern is reported instead of applied) and a scope of **All columns** or **Selected columns**, in the normal and the transposed layout.

- **Replace** changes the current match and **Replace all** changes every match. Neither writes to the database: they stage ordinary [pending edits](#committing-changes), which you review and **Save**, and **Replace all** is a single [Undo](#undo-and-redo) step, including cells that already had a pending edit.
- Only the **loaded rows** are changed, and the bar says so when the result holds more rows than the grid.
- Cells that cannot be edited are skipped and counted: read-only connections and results, generated and non-physical columns, rows without a usable edit identity, rows pending deletion or insertion, and non-text or formatted values. The result shows how many cells were replaced and how many were skipped.
- The replacement is literal text, so `null` writes the string `null`, not SQL `NULL`.

<video src="/videos/posts/tabularis-grid-find-replace.mp4" poster="/videos/posts/tabularis-grid-find-replace.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

<video src="/videos/posts/tabularis-grid-transpose-find.mp4" poster="/videos/posts/tabularis-grid-transpose-find.jpg" controls muted playsinline loop></video>

### Column Comments

Since v0.25.0, hovering a column header shows the column's database comment next to its type when the driver provides one (MySQL/MariaDB or a plugin that returns `comment` metadata). See [Schema Management → Table and Column Comments](/wiki/schema-management#table-and-column-comments).

![Column header tooltip showing the type and comment for price](/img/tabularis-grid-header-comment-tooltip.png)

### Sorting

Click the sort icon in a column header (revealed on hover) to sort by that column (ascending). Click again to sort descending. A third click removes the sort. Since v0.29.0, **Settings → Appearance → Data Grid → Default sort direction** (**Ascending** or **Descending**, `defaultSortDirection` in `config.json`) sets the direction of the first click; the second click switches to the opposite direction and the third clears the sort. Since v0.22.0 a plain click on the header itself selects the column instead of sorting; see [Column-level copy](#column-level-copy). Sorting is applied server-side — a new query is issued with an `ORDER BY` clause so the sort is consistent across all pages.

To sort by multiple columns, click the first sort icon and **Shift-click** each additional sort icon in priority order. Shift-click again to change that column’s direction or remove it. A number beside each arrow shows its priority. Clicking a sort icon without Shift returns to a single sort.

![The orders table sorted by region first and total second. Each header shows its priority.](/img/tabularis-grid-multi-sort.png)

> **LIMIT / OFFSET preservation** — if your query includes a `LIMIT` or `OFFSET` clause, sorting from a column header will preserve it. Only the `ORDER BY` portion is replaced.

### Filtering

<video src="/videos/wiki/22-filter-toolbar.mp4" poster="/videos/wiki/22-filter-toolbar.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

The toolbar at the top of a table tab has three inputs (**WHERE** and **ORDER BY** offer column autocomplete):

- **WHERE** — a free-text condition (e.g. `status = 'active'`), applied server-side so it works across all pages and the row count reflects it.
- **ORDER BY** — a sort expression (e.g. `created_at DESC`).
- **LIMIT** — caps the number of rows fetched.

The **Filters** button opens a **structured filter panel** in place of the WHERE input: **Add filter** builds a condition from a column, an operator suited to the column type and a value; each filter can be applied on its own (**Apply**) or together with the others (**Apply All**), duplicated or removed. **Unset** clears the filters, and the **SQL** button (*Switch to SQL WHERE input*) goes back to the free-text field.

Since v0.28.0 the panel is part of the layout rather than an overlay: it sits above the grid and pushes it down, with a maximum height and its own scroll for long filter lists, so the rows a filter returns stay visible. A click outside no longer closes it; `Esc`, the close button and the **Filters** button do. The panel resets when you switch to another table tab. Incomplete rows, such as the empty row added when the panel opens, are skipped by both **Apply All** and the per-row **Apply**.

#### Match Case (PostgreSQL)

Since v0.30.0, on PostgreSQL connections and on plugins with the PostgreSQL SQL dialect, the **contains**, **starts with** and **ends with** operators show a **Match case** checkbox. Ticked, the default, the filter uses `LIKE`; unticked, it uses `ILIKE` for a case-insensitive match. Other dialects keep `LIKE`.

![A PostgreSQL products table filtered with name contains laptop and Match case unticked: the WHERE preview uses ILIKE and two rows match](/img/tabularis-filter-match-case.png)

#### Filter and sort history

The history controls beside the table toolbar’s **WHERE** and **ORDER BY** fields let you search and reuse the last 30 distinct entries in each field. **Clear history** clears the selected list. History is stored locally for the connection, database, schema and table.

#### Saved filter presets

Set up a structured filter, click the bookmark beside **Filters**, then choose **Save current filters…** and enter a name. Save at least one complete condition. A typed WHERE clause cannot be saved as a preset. Choose a preset to replace the current filters and run the table query again. The menu also lets you rename or delete a preset.

Each table in a given connection, database and schema can have up to 20 presets. They survive restarts on desktop and in Tabularis Web. A preset keeps its disabled conditions and **Match all / Match any** setting. When a saved column has disappeared, Tabularis disables that condition and shows a warning.

<video src="/videos/posts/tabularis-table-filter-presets.mp4" poster="/videos/posts/tabularis-table-filter-presets.jpg" controls autoplay loop muted playsinline aria-label="Saving and reapplying a filter for ready express shipments"></video>

#### Match All / Match Any

Since v0.28.0 the panel header has a two-button toggle. **Match all** joins the filter rows with `AND`; **Match any** joins them with `OR` and wraps the result in parentheses so it combines safely with the rest of the `WHERE`.

#### Text Operators

Since v0.28.0 string columns offer **contains**, **starts with**, **ends with**, **is empty** and **is not empty**. The first three generate `LIKE` patterns with `%`, `_` and the escape character escaped, so a value with an underscore matches literally; the escape character is `!` on every driver (`ESCAPE '\'` is a syntax error on MySQL and MariaDB under the default `sql_mode`). **is empty** matches both `NULL` and `''`.

![Filter operator list on a text column showing contains, starts with, ends with, is empty and is not empty](/img/tabularis-filter-text-operators.png)

#### Value Picker

<video src="/videos/posts/tabularis-structured-filter-value-picker.mp4" poster="/videos/posts/tabularis-structured-filter-value-picker.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

![Value picker listing city values by count with a search box and two values ticked](/img/tabularis-filter-value-picker.png)

Since v0.28.0 a **Pick from values** button next to the value field lists the column's 100 most frequent non-`NULL` values with their counts, with a search box. In **Match all** mode the list is narrowed by the panel's other complete rows. Picking one value fills the field with `=`; picking several switches the operator to `IN` (`!=` becomes `NOT IN`, so negation is kept). Nothing is applied until you press **Apply**. The values query runs on the tab's connection, schema and session. The picker is not offered on BLOB, binary or JSON columns.

#### Filter by This Value

<video src="/videos/posts/tabularis-filter-by-value.mp4" poster="/videos/posts/tabularis-filter-by-value.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

Since v0.27.0, right-clicking a cell in a table tab offers filters built from that cell. Since v0.29.0 they are grouped in a **Filter by this value** submenu, which also opens on click or `Enter`, and the operators depend on the column type:

| Cell | Operators |
| :--- | :--- |
| Numeric, date/time | **Equal to**, **Not equal to**, **Greater than**, **Greater than or equal to**, **Less than**, **Less than or equal to** |
| Text | **Equal to**, **Not equal to**, **Contains**, **Does not contain**, **Starts with**, **Ends with** |
| Other types (uuid, boolean, enum, geometry, unknown) | **Equal to**, **Not equal to** |
| `NULL` or masked cell | `IS NULL`, `IS NOT NULL` |

**Contains** generates `col LIKE '%value%' ESCAPE '!'`, with the same escaping as the filter panel's [text operators](#text-operators). The condition is combined with the current filter as `(existing) AND new`, written into the **WHERE** input where you can edit it, and the grid reloads from page 1.

Since v0.31.0 **Does not contain** uses `NOT LIKE`, while **Starts with** and **Ends with** put the wildcard on one side only. Literal `%`, `_` and `!` characters are escaped.

The value is formatted by column type: numbers are unquoted in numeric columns, a numeric-looking string stays quoted in a text column, booleans become `TRUE`/`FALSE`, and quotes are escaped. Identifiers are quoted for the active driver. The items are not offered on BLOB or JSON cells, on unsaved new rows, or in ad-hoc query results. A [masked](#column-masking) cell only offers `IS NULL` / `IS NOT NULL`, so its real value never reaches the filter.

### Column Statistics

Since v0.29.0 the column header menu of a table tab has **Column statistics**. It opens a popover for that column with:

- **Rows**, **Distinct** and **NULLs** (with the `NULL` share as a percentage), plus a **unique** chip when every non-`NULL` value is distinct;
- **Min** and **Max**, for numeric and date/time columns;
- the ten most frequent values, each with its count and a bar for its share. Clicking a value filters the table by it (`col = value`) and closes the popover.

The statistics count the rows that match the tab's current filter, and the popover says so when a filter is active; sort and the toolbar LIMIT are ignored, as for the row count. Not every column type gets every part:

| Column | Rows / NULLs | Distinct | Min / max | Top values |
| :--- | :--- | :--- | :--- | :--- |
| Numeric, date/time | Yes | Yes | Yes | Yes |
| Text, uuid, boolean, enum, … | Yes | Yes | No | Yes |
| BLOB / binary | Yes | Yes | No | No |
| JSON, XML, geometric types | Yes | No | No | No |
| [Masked](#column-masking) column (not revealed) | Yes | Yes | No | No |

JSON, XML and the PostgreSQL geometric types have no equality operator, so distinct and top values are skipped; a masked column never shows min, max or top values, since they would reveal the hidden data. The popover says why a part is missing. The entry is not offered on query results.

On plugin drivers the popover uses the plugin's own `get_column_stats` RPC when the plugin declares the `column_stats` capability, the generic SQL queries when the plugin declares a `sql_dialect` of `postgres`, `mysql` or `sqlite`, and is hidden otherwise. A plugin can compute the values from a sample, in which case the popover notes the sample size. See [Plugin Protocol](/wiki/plugin-protocol).

<video src="/videos/posts/tabularis-column-statistics.mp4" poster="/videos/posts/tabularis-column-statistics.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

### Auto-Refresh

<video src="/videos/posts/tabularis-table-auto-refresh.mp4" poster="/videos/posts/tabularis-table-auto-refresh.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

![Table toolbar with auto-refresh set to 5s and the Paused while rows are selected status](/img/tabularis-table-auto-refresh-paused.png)

Since v0.28.0 table tabs have a refresh button with an **Auto-refresh** interval select beside it: **Off**, **5s**, **10s**, **30s** or **60s**. New tabs start at Off and each tab keeps its own interval; while a timer is running the icon, label and select switch to the accent color. A refresh keeps the scroll position and the query settings, and a failure is shown inline while the last loaded rows stay on screen.

The timer pauses while you edit a cell, have pending changes or have rows selected (selections are row indexes, so new data would shift them onto other records); the status line reads **Paused while editing** or **Paused while rows are selected**. Inactive tabs do not poll: when you come back, the tab waits the remaining time, or refreshes once if the interval has already elapsed. Manual runs, page changes and timer ticks go through one queue per tab, so they never overlap.

## Unix timestamps

Right-click an integer column header and choose **Show as date/time**. The grid displays `YYYY-MM-DD HH:mm:ss` in your computer’s local time zone. Hover over a cell or copy it to get the original integer. Choose the same action again to return to numbers. This preference lasts for the session.

Tabularis treats absolute values below `100000000000` as seconds and larger or equal values as milliseconds. For millisecond dates close to January 1970 or for microseconds, convert the value explicitly in SQL.

![The grid shows local times in shipped_at and the tooltip shows the original Unix timestamp 1797322800.](/img/tabularis-unix-timestamps.png)

## Jump to Column

<video src="/videos/posts/tabularis-grid-jump-to-column.mp4" poster="/videos/posts/tabularis-grid-jump-to-column.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

Since v0.28.0 `Ctrl/Cmd + Shift + J` in a grid opens **Jump to column**, a fuzzy column picker that shows each column's type. `Enter` scrolls the column into view and returns focus to the grid. The shortcut can be rebound in **Settings → Keyboard Shortcuts**.

## Inline Editing

Tabularis supports **inline cell editing** for tables. Changes are tracked as pending edits and not immediately committed.

### Editing JOIN results

Since v0.38.0 you can edit columns from different tables in the same query result. Use a driver that reports column origins, such as MySQL or the PostgreSQL plugin from 1.0.0-rc.18, and select the complete primary key of each table you want to edit.

```sql
SELECT o.id AS order_id, o.status, c.id AS customer_id, c.name
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
ORDER BY o.id
```

- Edit `status` to change one order. Edit `name` to change the customer. If the customer appears on several lines, all copies show the pending name and **Submit** writes it once. **Rollback** clears the copies together.
- Omit `c.id` and the customer columns lock. Check the lock for the reason. Primary keys, generated values, expressions and unmatched rows on the missing side of an outer join stay read-only. Grouped results, CTEs and set operations also stay read-only.
- This mode updates existing rows. Open the source table to insert or delete rows. In [Manual commit](/wiki/editor#manual-commit), use SQL for all changes.

![Orders 1042 and 1044 share a pending name change for Sofia Martin. Only order 1042 has a pending status change.](/img/tabularis-join-edits.png)

### Conflicting changes

With a driver that checks for concurrent edits, such as SQLite or MySQL, **Conflicting row changes** shows the original value, your edit and the current value on the server. Other edits may already have succeeded. Check the saved count before retrying.

Choose **Skip row** to keep an edit pending, **Discard edit** to drop it or **Overwrite** to replace the server value. You cannot overwrite a deleted row. Choose **Apply resolutions** when you have reviewed each conflict.

### Find duplicate keys

Choose **Find duplicate keys** in a column header or cell menu. Select several columns first to check a composite key. Step through repeated groups to see the row numbers. Two NULLs in the same key position match. Empty text, NULL, the number `1` and the string `'1'` are distinct. Masked columns cannot be keys.

This check runs on the loaded rows only. It cannot establish uniqueness across pages.

### Editing a Cell

Double-click a cell to enter edit mode. Type the new value and press `Enter` to confirm or `Escape` to cancel. Edited cells are highlighted to distinguish them from unchanged values. Since v0.26.0 the edited value itself is drawn in the primary text color, so it stays readable on every theme; the row tint, the italic style and the `NEW` marker on inserted rows show the state.

**Date cells** with no value open the date picker on today's date as a starting point. Since v0.26.0, click **Use this value** or press `Enter` to accept the date on screen without changing a field first.

<div class="post-gallery">
  <img src="/img/tabularis-grid-new-row-contrast.png" alt="A new row and a modified row in the data grid with readable edited values" loading="lazy">
  <img src="/img/tabularis-date-use-this-value.png" alt="The date editor on a new row with the Use this value button" loading="lazy">
</div>

**ENUM columns** (MySQL and PostgreSQL) render a **dropdown of the allowed values** instead of a free-text input — both in the grid and in the row-editor sidebar. Nullable ENUM columns include a NULL option. The allowed values are introspected from the database (`information_schema` on MySQL, `pg_enum` on PostgreSQL), and MySQL SET columns get the same treatment with multi-value checkboxes.

![Editing a MySQL SET cell in the grid: a dropdown lists the allowed values with checkboxes and a NULL option](/img/tabularis-enum-dropdown.png)

**Boolean columns** render as **checkboxes** since v0.33.0, in the grid (normal and transposed layouts) and in the row-editor sidebar. They are recognized for `BOOL` / `BOOLEAN`, MySQL/MariaDB `TINYINT(1)` and `BIT(1)`, and SQL Server `BIT`, including on plugin drivers whose column metadata identifies a Boolean. A nullable checkbox cycles `NULL` → true → false → `NULL`. Toggles are pending changes like any other edit, and toggling back to the original value removes the change. A bare `tinyint`, wider bit fields, PostgreSQL bit strings and Boolean arrays keep their usual editor.

### Generating test rows

Right-click a table in the Explorer and choose **Generate test rows…**. Select the row count, review the generator and NULL percentage for each column, and check the preview. Use an optional seed to repeat a set of generated values. **Insert** writes the generated rows to the table.

### Adding a Row

Click the **+** button (**New Row**) in the results toolbar. A new empty row appears at the end. Fill in the values for each cell and commit when ready. **Duplicate Row** in the row context menu stages a copy of an existing row as a new insertion.

On an editable UUID column (PostgreSQL and MariaDB `uuid`, SQL Server `uniqueidentifier`), the cell context menu has **Set random UUID** since v0.29.0. It stages a random UUID v4 as a pending change.

### Editing a Selection in Bulk

**Type into a selection.** Shift-click to select a cell range, or select a column with its header button. Type once and press **Enter** or **Tab** to stage the value for every target. Each column validates the input first. If one rejects it, the edit stays open for correction. The shortcut requires an editable result with row identities and excludes primary keys and generated columns. Inspect the pending changes before submitting. Filtering, sorting, paging or refreshing a table asks for confirmation if the reload would discard pending edits.

![Four shipments have the pending status Ready in the table grid, with Submit and Rollback available.](/img/tabularis-grid-bulk-edit.png)

Since v0.29.0, right-clicking inside a selection shows an **Edit selection** submenu that applies one change to every selected cell:

- **Fill down**: copies the first selected cell of each column into the cells below it, `NULL` included.
- **Set to value…**: opens a dialog with a **Value** field; `Enter` applies, `Escape` cancels.
- **Set NULL**
- **Trim whitespace**, **UPPERCASE**, **lowercase**, **Title Case**: only touch plain text values.

Which cells are edited depends on where you right-click:

| Right-clicked cell is in | Cells edited |
| :--- | :--- |
| The cell range | The whole rectangle |
| A selected column | Every loaded row of the selected columns |
| A selected row | The selected rows, minus primary key columns |
| None of them | The clicked cell |

Each change is staged as a pending edit, to be reviewed, submitted or rolled back like a manual one. Only cells whose value actually changes are staged, so running the same edit twice stages nothing the second time. Edits follow the same guards as [paste](#pasting-data): generated and masked cells are skipped, and existing rows need a usable key. On a result that cannot be edited the submenu is disabled with the reason: **read-only result**, **no source table** or **no primary key**.

<video src="/videos/posts/tabularis-grid-bulk-edit.mp4" poster="/videos/posts/tabularis-grid-bulk-edit.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

### Deleting Rows

Select one or more rows by clicking the row header checkbox, then click the **−** button (**Delete Row**) in the results toolbar, pick **Delete Row** from the row context menu, or press `Delete` / `Backspace` with the rows selected (works whenever no cell is being edited and the grid isn't read-only). The rows are only **marked for deletion** as pending changes; nothing is deleted until you submit.

<video src="/videos/wiki/18-delete-row-shortcut.mp4" poster="/videos/wiki/18-delete-row-shortcut.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

#### Check related rows before deleting

On **Submit**, the grid checks foreign keys for staged deletes. Review the counts for each table and action. A cascade can remove related rows, while **Set to NULL** retains them and clears the reference. Resolve blocking references first. Cancel to keep reviewing your pending changes.

The counts can change before submission and exclude triggers. A timeout, a depth limit or inaccessible metadata can leave the check incomplete. **Delete without checking** proceeds without a complete preview.

![Deleting three orders would delete nine order items and set the order reference to NULL on three shipments.](/img/tabularis-delete-impact.png)

### Committing Changes

Pending edits (cell modifications, new rows, deleted rows) are shown with a visual indicator. Click **Submit** to generate and execute the corresponding `INSERT`, `UPDATE`, or `DELETE` statements, or **Rollback** to discard the pending changes without touching the database. With rows selected and **Apply to all** unchecked (the default), both act only on the pending changes of the selected rows; check **Apply to all**, or clear the selection, to act on every pending change. **Revert Selected** in the row context menu discards the pending changes of the selected rows.

### Undo and Redo

Since v0.29.0, pending changes can be undone with `Cmd/Ctrl + Z` and redone with `Cmd/Ctrl + Shift + Z` or `Ctrl + Y`, or with the **Undo** and **Redo** buttons in the pending changes banner. Cell edits, inserted rows, deleted rows and rollbacks are all undoable. A multi-cell paste or a multi-row delete is one step, and quick consecutive edits on the same row are merged into one step. The history keeps the last 50 steps per tab and is cleared when changes are submitted or the tab is refreshed. The shortcuts are ignored while a text input or cell editor has focus.

On a connection marked as production, submitting asks for confirmation first (see [Production Write Guard](/wiki/connections#production-write-guard)).

Edits and deletes are matched on the table's **full primary key**. For a table with a composite primary key (e.g. `PRIMARY KEY (profile_id, phone_type, key)`), the generated `WHERE` clause includes every PK column — `WHERE col1 = ? AND col2 = ? AND …` — so a change targets exactly one row rather than every row that happens to share part of the key.

### Tables Without a Primary Key

Since v0.19.0, tables with **no primary key** are editable too. Rows are identified by the values of all their comparable columns instead: binary, geometric, `json` and `hstore` columns are excluded (their grid representations wouldn't survive an equality comparison), and most drivers also exclude approximate numerics (`FLOAT`, `DOUBLE`, `REAL`). Since v0.39.0, SQLite includes these numeric values when matching rows. Two products with the same name but different `REAL` prices can be edited separately. Excluded columns stay editable — they just don't take part in addressing the row.

Two conditions apply:

- The result set must expose **every physical column** of the table. A partial `SELECT a, b FROM t` on a keyless table stays non-editable — it couldn't distinguish rows that differ only in the omitted columns — and double-clicking a cell explains why instead of doing nothing.
- Rows that are **entirely identical** collapse to the same identity. Deleting one deletes all of its copies: MySQL/MariaDB remove one copy per statement (`LIMIT 1`) and repeat until the count the grid showed is gone, PostgreSQL and SQLite sweep them in one statement — every driver ends up in the state the grid displayed.

Updates to the same keyless row run sequentially, threading already-applied values into each step's `WHERE` clause. If a row no longer matches its original values — the data changed underneath you — the operation raises a clear error instead of silently affecting zero rows.

## Keyboard Navigation

Since v0.18.0 the focused cell moves from the keyboard, not only from a click:

<video src="/videos/posts/tabularis-grid-selection.mp4" poster="/videos/posts/tabularis-grid-selection.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

| Key                                              | Action                                                                                                          |
| :----------------------------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| `↑` `↓` `←` `→`                                  | Move one cell, clamped at the edges.                                                                            |
| `Home` / `End`                                   | First / last column of the current row.                                                                         |
| `PageUp` / `PageDown`                            | Move one viewport of rows.                                                                                      |
| `Enter` / `F2`                                   | Open the focused cell for editing — the same path as a double-click.                                            |
| `Cmd/Ctrl + A`                                   | Select all loaded rows.                                                                                         |
| `Shift + Arrow`                                  | Extend a rectangular cell range by one step (since v0.22.0). The anchor stays fixed, the opposite corner moves. |
| `Cmd/Ctrl + Arrow`                               | Jump the focused cell to the grid edge (since v0.22.0).                                                         |
| `Cmd/Ctrl + Shift + Arrow`                       | Extend the cell range to the grid edge (since v0.22.0).                                                         |
| `Cmd/Ctrl + Home` / `End`                        | First / last cell of the grid (since v0.22.0).                                                                  |
| `Shift + Space`                                  | Select the row(s) of the focused cell or of the current range (since v0.22.0).                                  |
| `Cmd/Ctrl + Space` or `Cmd/Ctrl + Shift + Space` | Select the column(s) of the focused cell or of the current range (since v0.22.0).                               |

The first key press in a grid with no focused cell yet enters at the top-left cell. Keys are bound to the grid's scroll container rather than to the document, so in a notebook — which mounts one grid per SQL cell — only the grid you are working in responds. Keys are left alone for anything that handles them itself: text inputs, the foreign-key and BLOB buttons inside cells, and the sort buttons in column headers. Closing an edit with `Enter` or `Escape` returns focus to the grid so navigation continues.

![A cell range grown with Shift+Arrow, then turned into a four-row selection with Shift+Space while the focused cell stays outlined](/img/tabularis-grid-keyboard-row-select.png)

The selection shortcuts mirror Google Sheets and keep the focused cell after `Shift + Space` / `Cmd/Ctrl + Space`, so they chain: `Shift + ↓` three times followed by `Shift + Space` selects four rows. `Cmd/Ctrl + Shift + Space` is an alternative for column selection on systems where plain `Ctrl + Space` is taken by the input method (ibus, fcitx) or by Spotlight. With a focused cell, `Cmd/Ctrl + ←` / `→` jumps to the edge rather than paginating; the page shortcuts still work with no cell focused and from the pagination buttons.

`Cmd/Ctrl + A` is ignored inside text inputs, while a cell editor is open, and in any grid you have not interacted with.

## Copying Data

Tabularis supports **row-level**, **column-level**, **cell-range** and **cell-level** copy from the data grid. The modes are mutually exclusive rather than fighting each other: clicking a row checkbox clears the cell focus, clicking a cell clears the row selection, and starting a column or range selection clears the other two. So what `Ctrl/Cmd + C` copies is never ambiguous.

### Cell-level selection

Click any cell to give it a focused outline; the row checkbox stays untouched. Press `Ctrl/Cmd + C` to copy just that cell value to the clipboard, formatted using the same null/length/type rules used for row copy. The cell context menu also exposes a **Copy Cell** action.

### Row-level selection and copy formats

Select one or more rows by clicking the row header checkbox (or shift-click / ctrl-click for ranges and multi-select), or select every loaded row with `Cmd/Ctrl + A`, the **Select All / Deselect All** entry in the row context menu, or a click on the `#` header cell. Then use `Ctrl/Cmd + C` to copy — no modal, no interruption.

Selecting and copying are separate actions: selecting rows never writes to the clipboard on its own. The row context menu offers the two copy scopes side by side so the difference is explicit:

| Action                | Scope                                                                                                                                                                                                                                                |
| :-------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Copy Selected (N)** | The rows currently selected, from the loaded page.                                                                                                                                                                                                   |
| **Copy All (M)**      | Every row of the result. The query is re-run unpaginated with the tab's total-row limit stripped, preserving the on-screen sort order. When the total is unknown, the label omits the count and the toast reports the actual number of rows fetched. |
| **Export Selected (N)…** | Since v0.30.0. Writes the same rows as **Copy Selected** to a **CSV** or **JSON** file, or only the right-clicked row when nothing is selected. Only loaded rows are written, with the same formatter, `NULL` marker and CSV delimiter as the full export. |

![Export Selected submenu offering CSV, JSON, Markdown and SQL INSERT for five selected rows](/img/tabularis-export-selected-v0310.png)

Since v0.28.0 **Copy All** also works in the multi-result panel (tab and stacked views) and in the detached results window. In a console tab it re-runs only the last executed statement, in the tab's own session, so uncommitted rows of an open transaction are included.

Every copy path shows a toast with the row count. When a copy covers only the loaded page of a larger result, the toast says "Copied N of M rows" — a partial copy is never silent.

The default format is **CSV**; you can change it in **Settings → General → Default Copy Format**, or per session from the copy-format selector in the results toolbar, to one of:

| Format         | Output                                                                                                                                                                                                              |
| :------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **CSV**        | Delimiter-separated values — comma (default), semicolon, tab or pipe, following `csvDelimiter` — spreadsheet-friendly. The **Export column names** toolbar toggle controls whether the header row is included (`csvIncludeHeaders`, on by default). |
| **JSON**       | A JSON array of objects with column names as keys.                                                                                                                                                                  |
| **SQL INSERT** | A sequence of `INSERT INTO \`table\` (col1, col2, …) VALUES (…);`statements, one per row. NULLs render as`NULL`, booleans as `TRUE`/`FALSE`, numbers unquoted, strings single-quoted with single quotes doubled-up. |
| **Markdown**   | A Markdown table, with a header row when **Export column names** is on.                                                                                                                                              |
| **SQL UPDATE** | Since v0.31.0, one driver-quoted `UPDATE` per row. Primary keys form `WHERE` and are excluded from `SET`; composite keys are supported. |

The setting maps to the `copyFormat` key in `config.json` (see [Configuration](/wiki/configuration)).

**Copy as SQL UPDATE** is also available explicitly in the cell context menu. It is disabled when the result has no usable primary key, a key is missing from the result or selected rows, or there are no non-key values to set. When SQL UPDATE is the default format and cannot be used, a normal copy falls back to SQL INSERT and the toast explains why. Copying does not execute SQL.

Since v0.31.0 **Export Selected** also offers **Markdown** and **SQL INSERT** alongside CSV and JSON, using only the selected loaded rows. Hidden columns are omitted.

### NULL Display and Copy

Since v0.31.0 **Settings → General → Data Editor → NULL Display** chooses the usual label, `(null)`, `∅` or an empty cell for NULL values in the grid. This affects display only. **NULL in copied rows** separately chooses `null`, `NULL` or an empty value for CSV and Markdown copies. JSON and SQL retain their own null representation. See [Configuration](/wiki/configuration#null-display-and-copy).

CSV fields that contain the delimiter, a double quote or a line break are wrapped in quotes, with inner quotes doubled (RFC 4180), so a value such as `Rome, Italy` stays in one cell when pasted into a spreadsheet.

Since v0.29.0 the cell context menu also has **Copy as HTML table**, next to **Copy Selected**. It copies the selected rows (or the right-clicked row) as an HTML `<table>` with a header row, and puts the regular copy output on the clipboard as the plain-text alternative. Pasting into Google Sheets, Excel, Docs or an email keeps the rows and columns; pasting into a plain-text field is unchanged.

### Column-level copy

Since v0.17.0 you can copy all values of a single column — from the cell context menu (applies to the clicked column, using the selected rows or all visible rows when nothing is selected) or from the column header context menu:

| Action                             | Output                                                                                                                  |
| :--------------------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| **Copy column values**             | Newline-separated, one value per line, `null` for NULL cells.                                                           |
| **Copy column values as SQL IN**   | A ready-to-paste SQL list: numbers raw (`1, 2, 3`), strings quoted with `''` escaping (`'O''Brien'`), `NULL` for nulls. |

Since v0.18.0 you can also select whole columns DBeaver-style: `Cmd/Ctrl + click` a column header toggles it and `Shift + click` range-selects headers. Since v0.22.0 a plain click on a header selects that column (replacing the current selection), and sorting moves to the sort icon next to the column name. From the keyboard, `Cmd/Ctrl + Space` (or `Cmd/Ctrl + Shift + Space`) selects the column(s) of the focused cell or range. `Ctrl/Cmd + C` then copies the selected columns for the rows in scope.

### Cell range selection

`Shift + click` a second cell to select the rectangle between it and the currently focused cell, or since v0.22.0 grow it from the keyboard with `Shift + Arrow` (one step) and `Cmd/Ctrl + Shift + Arrow` (to the grid edge). The range is highlighted, and the context menu offers **Copy Range (R×C)** to copy exactly those cells. A plain click moves the anchor and clears the range.

### Selection Summary

The **NULL** count shows how many selected cells contain a database NULL. Empty strings and insertion placeholders do not increase it.

Since v0.35.0, selecting two or more cells shows a **Selection summary** with their **Count, Sum, Average, Minimum and Maximum**, and it updates as the selection changes. NULL, empty and non-numeric values are handled without errors, large integers and decimals keep their precision, and hidden columns are left out. Click a figure to copy it to the clipboard on its own.

![Selection summary bar under the grid showing Count, Sum, Average, Min and Max for a selection of numeric cells](/img/tabularis-grid-selection-summary.png)

## Pasting Data

Since v0.20.0 the grid also supports spreadsheet-style paste with `Cmd/Ctrl + V` (or **Paste** in the cell context menu). Pasted values are staged as **pending changes** through the same flow as inline editing — they never go straight to the database, and you can review, apply, or roll them back before anything is written.

- **Paste anchor** — in priority order: the top-left of a cell range selection, the right-clicked cell, the top of a row selection, or the focused cell.
- **Parsing** — tab-separated cells win (the spreadsheet clipboard convention). Multi-line text without tabs is parsed as CSV with double-quote escaping, preferring your configured copy delimiter, so the grid's own copy formats round-trip. A single line without tabs is always one value — `hello, world` lands in one cell.
- **Header detection** — a leading header row is dropped only when it matches the grid's column names positionally from the paste anchor, so the "export column names" option round-trips without swallowing external data that merely mentions a column name.
- **Fill** — a single copied value fills the whole selected range or row selection.
- **Bounds** — the pasted matrix clips at the grid edges (rows are not auto-created; add pending-insertion rows first). Alias and computed result columns are skipped under the same guard as inline editing, and existing rows must be identifiable — in a keyless grid only pending-insertion rows accept a paste.
- Pasting a cell's original value back clears its pending change, just like typing it would.

Known limitations: Excel cells containing quoted newlines are split on the newline, and a copied `NULL` pastes as the literal string `null` rather than SQL NULL.

Pending changes made by a paste can be undone in one step (see [Undo and Redo](#undo-and-redo)).

## Row Editor Sidebar

Since v0.17.0 the row editor is a **right sidebar** — a layout sibling of the Explorer on the left, not an overlay covering your results. Toggle it with `Cmd/Ctrl + Shift + B` or open it with **Open Sidebar Editor** from a row's context menu. **Settings → General → Cell double-click action** chooses what double-clicking a data cell does: **Inline edit** (default), **Open in sidebar**, or **Both**.

<video src="/videos/posts/tabularis-row-editor-sidebar.mp4" poster="/videos/posts/tabularis-row-editor-sidebar.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

- **Follows your selection** by default: select a different row and the editor updates to it.
- **Pin** it to a specific row with the pin button when you want to keep editing that row while browsing others.
- **Resizable** with a drag handle; the width is persisted across sessions.

## Result Font

Since v0.24.0, **Settings → Appearance → Data Grid → Result font** controls the typography of result cells, inline edit inputs and multiline textareas. Select **Same as interface**, a bundled font or a custom family. The default stays **JetBrains Mono**; choosing the interface font keeps cells in sync with later interface-font changes. Multiline editor width measurement follows the selected font, including proportional families. SQL editor, log, JSON and hex fonts remain independent.

![Result font set to Same as interface under Appearance → Data Grid](/img/tabularis-result-font.png)

## Alternating Rows and Sticky Headers

**Settings → Appearance → Data Grid** has two layout toggles for every grid, table tabs and query results alike:

- **Sticky column headers** (on by default) keeps the header row visible while you scroll through results.
- **Alternating row background** (since v0.27.0, off by default) tints every other row so a row is easier to follow across a wide table. The tint comes from the active theme; selected, new and pending-delete rows keep their own colors.

Both are saved in `config.json` (`stickyColumnHeaders`, `resultZebraStripes`) and survive a restart; before v0.27.0 sticky headers reset when the app restarted.

### Row Density

Since v0.35.0 **Settings → Appearance → Data Grid → Row density** chooses **Comfortable** (the default, rows of 35 px) or **Compact**, which uses shorter rows with less vertical padding so more rows fit on screen. Compact rows follow the font size: 18, 25 and 35 px at font sizes 10, 14 and 20. The column header row and the transposed record header stay 35 px. The choice is stored as `resultGridDensity`.

<div class="post-gallery">
  <img src="/img/tabularis-settings-row-density.png" alt="Settings, Appearance, Data Grid with Row density set to Compact" loading="lazy">
  <img src="/img/tabularis-grid-compact-density.png" alt="Customers table in the data grid with compact rows" loading="lazy">
</div>

<div class="post-gallery">
  <img src="/img/tabularis-settings-data-grid.png" alt="Settings, Appearance, Data Grid with Sticky column headers and Alternating row background both turned on" loading="lazy">
  <img src="/img/tabularis-grid-zebra-stripes.png" alt="Customers table in the data grid with every other row tinted" loading="lazy">
</div>

## Result Colors

By default every cell value renders in the same text color. Enable **Result Colors** under **Settings → Appearance → General** to tint cell values by their data type — **numbers, text, dates/times, and booleans** each get their own color, so you can read a row's shape at a glance.

![Query result grid with cells colored by data type](/img/tabularis-result-colors.png)

- The defaults follow the active theme's semantic palette (`--semantic-number`, `--semantic-string`, `--semantic-date`, `--semantic-boolean`).
- A per-type color picker with a live preview and a **Reset to theme** button lets you override any of them; overrides are saved in `config.json` and applied on top of the theme.
- Colorization is **off by default** — values render as before until you opt in.
- Colors apply only to plain data cells. Edited, inserted, and deleted rows, and `NULL` values, keep their existing styling. Per-column colors are precomputed once, so there is no scroll-time cost.

## Column Masking

Since v0.19.0, columns whose name matches a sensitive pattern — password, email, token, ssn, and friends — render as a `••••••` placeholder instead of the real value.

- **Per-cell reveal** — masked cells show an eye button that reveals just that cell; a revealed cell gets an eye-off button to re-mask it. Column headers carry the same toggle for the whole column. Reveal state is grid-local and resets when the result data changes.
- **Edit guard** — masked cells can't be edited (double-click, `Enter`, `F2`) until revealed, and the hover tooltip is suppressed so it can't leak the value.
- **Display-only** — copy and export always carry the **real values**. Masking protects the screen, not the clipboard.

Masking is **on by default** and configured under **Settings → Privacy**: an on/off toggle, the column-name patterns (case-insensitive substring matches, one per line), and per-connection **Always mask** / **Never mask** overrides as `table.column` entries — never-mask wins over always-mask, which wins over the name patterns. A saved connection can also manage its own overrides from the **Privacy** tab of the connection modal (edit mode).

## Exporting Results

Any query result — whether from a table browse or an SQL editor query — can be exported.

Click the **Export** button in the toolbar and choose a format: **CSV**, **JSON** (an array of objects with column names as keys), **NDJSON** (one JSON object per line), **Markdown** (a Markdown table), **HTML** (a standalone document with a `<table>`) or, since v0.35.0, **Excel** (`.xlsx`). A progress indicator tracks the export; you can cancel it at any time.

### All rows or Current results

Since v0.33.0 every format streams through the backend, including NDJSON and HTML, which earlier versions could only write from the loaded rows. When the grid holds fewer rows than the query returns (a paged result, or a non-paginated result the driver truncated), the top of the export menu shows a **Rows to export** choice:

- **All rows** (the default) runs the query again and streams the full result to the file.
- **Current results** writes only the rows already loaded in the grid and warns how many of the total rows were exported.

When the grid already holds the complete result, the choice is not shown and the loaded rows are written without re-running the query. The choice is remembered per tab and result. Plugin drivers use the same streaming path.

### Excel (.xlsx)

Since v0.35.0 **Excel** (`.xlsx`) is available for table tabs and query results, with both **All rows** (streamed through the backend like the other formats) and **Current results**. Both write cells by the same rules: NULL is an empty cell, booleans are boolean cells, integers up to 2^53 − 1 and floats are numbers, and arrays and objects are written as JSON text, like CSV. The header row is bold and frozen.

![The result Export menu listing CSV, JSON, NDJSON, Markdown, HTML and Excel .xlsx](/img/tabularis-export-excel.png)

Values that the built-in drivers deliver as strings to keep their precision, which means `DECIMAL` and `NUMERIC` columns and integers beyond 2^53, are written as text cells, so no digit and no leading zero is lost.

### File names

Since v0.29.0 the save dialog proposes `<table>_<YYYY-MM-DD>.<ext>` for a table tab (for example `orders_2026-10-20.csv`) and `result_<YYYY-MM-DD>_<HHMM>.<ext>` in local time for a console result, instead of a timestamp in milliseconds. Characters that are invalid in file names are replaced.

CSV exports write `NULL` for a `NULL` value in both export paths, and every CSV and NDJSON record ends with a newline.

> With **All rows**, exports cover the **complete result set** — all rows that match the current filter, not just the visible page.
>
> The exception is a **multi-statement result** (Run All / Execute Selection): since v0.21.0 the active result tab exports the rows already loaded rather than re-running the script on a fresh connection, so scripts that build temp tables can be saved. When only part of the result was loaded, the progress modal says how many of the total rows were exported; page through the result or raise the tab's rows-per-page (or pick **All**) before exporting if you need more.

## JSON & Long Text Cells

`json` / `jsonb` columns and long text columns (`TEXT`, `LONGTEXT`, `VARCHAR(MAX)` and any string value longer than 80 characters or containing a newline) get a richer in-grid editor than the default single-line input.

<video src="/videos/wiki/13-json-viewer.mp4" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

### Chevron expand

A chevron icon appears next to the cell value. Click it to open an **inline editor pane** below the row:

- For JSON / JSONB cells: Monaco runs in JSON mode with syntax highlighting and bracket matching.
- For long text cells: Monaco runs in `plaintext` mode. Since v0.33.0 the text viewer has a **Wrap lines** toggle (on by default) that switches to horizontal scrolling for long log lines or aligned text, in normal and diff views. The choice is not saved and never changes the value.

The expansion editor supports a **Diff toggle** (off by default) that compares the original cell value against the current pending edit. A second **Side-by-side toggle** flips the diff from unified to a two-pane view. Both toggles are persisted only within the open expansion — closing it discards the toggle state.

### Standalone viewer window (JSON / JSONB only)

JSON cells additionally show a **braces icon**. Clicking it opens the cell in a **standalone Tauri window** dedicated to the value, with the same JSON editor and Diff / Side-by-side toggles plus a Save button. Multiple cells can have their viewers open at the same time — each window keeps its own session and remembers its bounds. Saving flows back to the grid as a pending change; close the window without saving to discard the edit.

![JSON viewer with an invoice URL and its open-link button, and color swatches next to hex and rgb values](/img/tabularis-json-viewer-links-colors.png)

Double-clicking a JSON cell opens the viewer directly in edit mode (skipping the chevron). Since v0.25.0 the viewer also opens from read-only query and notebook result grids, by double-click or Enter, including on generated columns; the blob editor and the row editor sidebar stay behind the read-only guard. Since v0.26.0 the right-click menu on a read-only result also offers **Open in JSON Editor**, while mutation actions such as Set NULL, paste, duplicate and delete stay hidden.

Since v0.29.0 the JSON tree has **Expand all** and **Collapse all** buttons next to the search box, in both view-only and editable modes. They only change which nodes are open: the value and any edit in progress are untouched. They are disabled when the root is a scalar.

Since v0.33.0, read-only JSON trees also have an **Expand to level** control with **1**, **2** and **3**. Level 1 opens the root, level 2 also opens its direct children, and so on; deeper collections are collapsed. Search text and key sorting are kept. Editable trees do not show the control.

Since v0.28.0 the JSON viewer decorates string values: `http`, `https` and `mailto` strings get a button that opens them in the system browser, and hex, `rgb()` / `rgba()` and `hsl()` / `hsla()` colors get a color swatch. Values stay editable.

In the grid itself, a cell whose trimmed value is an `http(s)://` URL or a `mailto:` address has **Open link** in its context menu since v0.29.0, which opens it in the system browser or mail client. Other schemes never show the entry, and neither does a masked cell.

There is no separate viewer window for plain text cells — text values aren't compared across windows as often as JSON, and the inline chevron is the entry point that mattered.

### "Detect JSON in text columns" (per-connection)

Some applications store JSON inside plain `TEXT` columns. To route those values through the JSON cell renderer, open the connection edit modal and enable **Detect JSON in text columns**. The flag is per-connection — toggle it on for your audit-log database and off for the one where TEXT means "free-form prose".

The same toggle also enables native array detection for `text[]` / `int[]` (PostgreSQL) and Firestore arrays.

<video src="/videos/wiki/14-long-text-cells.mp4" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

### Round-trip through pending changes

Edits made in the inline expansion editor or the viewer window are queued as **pending row changes** rather than committed immediately. You can review the unified diff, decide you don't like it, close the editor, and hit **Submit** on the row when you do. PostgreSQL binds `json` / `jsonb` values natively (no string round-trip), so structured objects and arrays go through as typed parameters.

The same diff toggles are available in the **row-editor sidebar** for long fields, and that pane is drag-resizable so a long markdown article can occupy the height it deserves.

## BLOB / Binary Columns

Large binary columns (BLOB, `bytea`, etc.) are truncated in the grid to avoid loading multi-megabyte values into memory. The grid loads at most a 10 KiB preview of each binary value and shows the full size in bytes. The larger limit for loading and uploading a whole BLOB (for example from the row editor) is `maxBlobSize` in `config.json` (default: 100 MB).

### Image preview on hover

![Image preview popover above an SVG-as-text cell in the data grid](/img/tabularis-grid-image-preview.png)

Since v0.28.0, hovering a BLOB cell that holds an image, or a text cell that holds SVG markup, shows the image in a popover. Only data already loaded in the grid is used, so no extra query runs. SVG is rendered through an `<img>` data URL and never inserted into the page, so scripts inside it cannot run.

### Hex preview and editing

Since v0.20.0, small generic binary values — fixed-width identifiers like `BINARY(16)`, short `bytea` payloads — render in the grid as a compact `0x…` hexadecimal string instead of opaque transport metadata. Up to 64 bytes are shown; longer values get an ellipsis. Recognized file MIME types keep showing type and size metadata.

In the row-editor sidebar, any complete BLOB up to 10 KiB opens in a dedicated **hex editor**: bytes displayed as uppercase space-separated pairs, whitespace and an optional `0x` prefix accepted on input, odd-length or non-hex input rejected, and invalid edits reverted on blur. Valid edits commit on blur or `Cmd/Ctrl + Enter` and preserve the value's original MIME type. BLOBs above 10 KiB, truncated values, and file references keep the existing download/file editor.

Since v0.33.0, a BLOB that the grid shows as text (complete, at most 10 KiB, generic `application/octet-stream` and valid printable UTF-8) opens in the row editor in a **Text** editor, with an **Edit as** **Text** / **Hex** switch. Saved text is encoded as UTF-8 and keeps the BLOB's MIME type. Values with CRLF line endings or a UTF-8 byte order mark stay in hex, because a text edit could not write the same bytes back.

## Foreign Key Navigation

The foreign key marker in a column header identifies the referenced column. Use it to check the destination before following a value.

In v0.39.0 you can also follow a foreign key in a joined or grouped result when the driver reports its source table and column. For example, in `SELECT carrier_id, COUNT(*) FROM shipments GROUP BY carrier_id`, the link belongs to `carrier_id`. The count is a calculated value. Navigation uses the database that produced the result, even if you have since changed the database selector. Use a single `SELECT` with unique result names. Subqueries, CTEs and set operations such as `UNION` disable these links.

For a column with a known foreign key, use the cell actions below.

<img src="/img/tabularis-foreignkey.gif" alt="Hovering a foreign key cell in the Tabularis data grid and clicking the arrow to open the referenced row in the parent table" loading="lazy" decoding="async"  />

<video src="/videos/wiki/15-foreign-key-navigation.mp4" poster="/videos/wiki/15-foreign-key-navigation.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

- **Hover** an FK cell → a small ↗ icon appears on the right of the cell. Clicking it opens (or reuses) a tab against the referenced table with `WHERE "ref_col" = value` pre-applied and runs the query.
- **Right-click** an FK cell → the context menu offers **Preview related record** (opens the panel below) and **Open referenced row in `<table>`**.

The icon and menu entry only appear when the cell value is non-null, the row is not a pending insertion, and the row is not pending deletion. Identifier quoting follows the driver (backticks for MySQL/MariaDB, double-quotes elsewhere); numeric, bigint, boolean, and string values are formatted with the same rules used by the SQL INSERT copy format.

If the referenced table is already open as a tab, that tab is reused — the WHERE filter is overwritten and the query re-runs.

**V1 limitations**: only single-column foreign keys are surfaced; composite constraints and cross-schema navigation are not yet supported.

### Related Records Panel

When you want to _check_ what a foreign key points at without losing the row you're already on, click the FK value (or pick **Preview related record** from the cell context menu) and a **Related Records Panel** slides up from the bottom of the data grid. The parent table stays visible and interactive above it.

<video src="/videos/wiki/17-related-records-panel.mp4" poster="/videos/wiki/17-related-records-panel.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

- The panel renders a mini result grid of `SELECT * FROM <ref_table> WHERE <ref_col> = <value> LIMIT 100`, using the same identifier-quoting rules as FK navigation.
- Clicking a different FK in the parent grid **swaps the panel content in place** — no close-then-reopen.
- The panel is **drag-resizable** from the grip in its header, so a wide referenced row can claim the height it needs.
- An **Open in tab** button hands off to the navigation path above when you decide you do want to leave for the referenced table after all.

## Column Header Context Menu

Right-click any column header to open the header context menu. Available actions:

| Action                             | Description                                                                                                                     |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Show as date/time** | Display an integer column as [local date and time](#unix-timestamps). |
| **Select Column** / **Deselect Column** | Adds the column to, or removes it from, the column selection.                                                             |
| **Copy Selected Columns (N)**      | Copies the selected columns for the rows in scope.                                                                              |
| **Copy column name**               | Copies the column name as plain text to the clipboard. Useful when building queries or referencing column names in other tools. |
| **Copy as `column`**               | Copies the column name quoted as an identifier.                                                                                 |
| **Copy as table.column**           | Copies the column name qualified with the table name.                                                                           |
| **Copy column names**              | Since v0.29.0. Submenu that copies all column names of the result, in grid order: **One per line**, **As JSON array**, or **As SQL list** (comma-separated, quoted for the driver). |
| **Freeze up to this column** / **Unfreeze columns** | Since v0.35.0, replacing **Freeze first column**. Keeps this column and every column before it in view while scrolling horizontally (see [Freezing Columns](#freezing-columns)). |
| **Column statistics**              | Since v0.29.0, table tabs only. Opens the [column statistics](#column-statistics) popover.                                      |
| **Copy column values**             | Copies the column's values, newline-separated (see [Column-level copy](#column-level-copy)).                                    |
| **Copy column values as SQL IN**   | Copies the column's values as a ready-to-paste SQL `IN` list.                                                                   |

## Null vs. Empty String

The grid displays `NULL` values with a distinct grey `NULL` badge to differentiate them from empty strings. When editing, leave a cell blank to write an empty string; use the dedicated **Set NULL** option in the cell context menu to write a true `NULL`.

The same menu offers other value shortcuts when they apply to the column: **Set DEFAULT** (columns with a default), **Set EMPTY** (text columns), **Insert Current Timestamp** (date/time columns) and **Set GENERATED** (auto-increment columns on a new row).

## Keyboard Shortcuts

| Action                                             | Shortcut               |
| -------------------------------------------------- | ---------------------- |
| Edit selected cell                                 | `Enter` / `F2`         |
| Confirm edit                                       | `Enter`                |
| Cancel edit                                        | `Escape`               |
| Copy selection (row or cell, depending on focus)   | `Ctrl/Cmd + C`         |
| Paste at the selection (staged as pending changes) | `Ctrl/Cmd + V`         |
| Move between cells                                 | Arrow keys             |
| Jump to column (since v0.28.0)                     | `Ctrl/Cmd + Shift + J` |
| Next page                                          | `Ctrl/Cmd + Right`     |
| Previous page                                      | `Ctrl/Cmd + Left`      |
| Mark selected rows for deletion                    | `Delete` / `Backspace` |
| Undo pending change (since v0.29.0)                | `Ctrl/Cmd + Z`         |
| Redo pending change (since v0.29.0)                | `Ctrl/Cmd + Shift + Z` / `Ctrl + Y` |

## Conditional Formatting

Since v0.32.0, choose **Conditional formatting** from a table column header to color a cell or row when a rule matches. Rules are saved per connection, schema and table. The first matching rule wins, and pending edits retain their own styling. Rules also apply in the transposed layout.

![A table with a row highlighted by a conditional formatting rule](/img/tabularis-conditional-formatting.png)
