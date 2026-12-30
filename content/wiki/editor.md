---
title: "SQL Editor"
order: 4
excerpt: "How to use the modern SQL editor in Tabularis with syntax highlighting, autocomplete, and multi-tab support."
category: "Core Features"
---

The **SQL Editor** in Tabularis is built around a highly customized integration of **Monaco** (the exact editor engine that powers VS Code). It provides a world-class typing experience optimized specifically for complex database querying.

<video src="/videos/wiki/02-sql-editor.mp4" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

## Intelligent Context-Aware Autocomplete

Unlike basic editors that simply suggest a static list of SQL keywords and table names, Tabularis implements a dynamic, context-aware autocomplete engine.

### How It Works
1. **AST Parsing**: As you type, a lightweight local parser analyzes your SQL statement to build an Abstract Syntax Tree (AST).
2. **Scope Resolution**: The engine identifies which tables are present in the `FROM` and `JOIN` clauses.
3. **Alias Mapping**: It maps aliases to their source tables (e.g., `FROM customer_orders AS co`).
4. **Targeted Suggestions**: When you type `co.`, the editor immediately suggests only the columns belonging to the `customer_orders` table, along with their data types.

### Clause Awareness

After a `JOIN`, type `ON` followed by a space. When the tables have a known foreign key, autocomplete can suggest the join condition with your aliases, for example `c.id = o.customer_id` for `orders o JOIN customers c`.

![Autocomplete suggests c.id = o.customer_id after joining orders and customers with aliases.](/img/tabularis-join-completion.png)

Since v0.17.0 the completion engine also understands *where* the cursor is. A context analyzer classifies the cursor into one of 29 clause contexts and filters suggestions accordingly:

<video src="/videos/posts/tabularis-clause-autocomplete.mp4" poster="/videos/posts/tabularis-clause-autocomplete.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

- After `FROM`, `JOIN`, `UPDATE`, or `INSERT INTO` — tables and keywords.
- After `WHERE`, `ON`, `GROUP BY`, `SET`, inside function arguments or an `IN (...)` list — columns and keywords.
- Inside an `INSERT INTO t (...)` column list — columns only.
- Inside a string literal or a comment — no suggestions at all.
- On an empty buffer, after `;`, or after `UNION` — keywords only.

Subqueries are scoped per parenthesis frame (the outer clause is restored when the subquery closes), and CTEs, nested `CASE … END`, quoted identifiers, and escape sequences are all handled. Anything the analyzer doesn't recognize falls back to the previous suggest-everything behavior, so a miss can never hide valid suggestions.

### CTE and Derived-Table Columns

Since v0.28.0, an alias that points at a CTE or a derived table resolves to that query's columns: typing `c.` after `WITH c AS (SELECT id, name FROM users)` or `FROM (SELECT …) AS c` suggests `id` and `name`. Explicit column lists (`WITH c (a, b) AS …`), quoted aliases, SQL Server brackets and `LATERAL` are handled, and a `FROM` alias wins over a CTE with the same name.

![Autocomplete after tc. suggesting the columns of the top_customers CTE](/img/tabularis-autocomplete-cte-columns.png)

### Nearest-Table Ranking

Since v0.24.0, when multiple tables are in scope, autocomplete ranks columns from the nearest relevant table first. In an `ON` or `USING` clause this is the table currently being joined; in SELECT, WHERE and SET contexts it is the primary table. Aliases and nested subquery scopes are respected. Other in-scope columns remain available below them, and single-table queries are unchanged. Since v0.26.0 quoted identifiers and keyword-like table names no longer break the detection, and the nearest table is always fetched first, so it is not cut off when more than five tables are in scope and its columns win for shared names such as `id`.

### Accepting suggestions

When the autocomplete dropdown is open, **Enter accepts the highlighted suggestion by default** (matching the behavior of every other Monaco-based editor). If you prefer Enter to insert a newline instead, toggle **Settings → Appearance → SQL Editor → Accept Suggestion with Enter** off. The setting is honored across every editor surface — main SQL tabs, notebook cells, and the Raw SQL tab of the trigger editor.

`Tab` always accepts the highlighted suggestion, regardless of the setting.

For SQL Server identifiers, type `]]` for a literal closing bracket. For example, if the table name is `a]bc`, accepting the suggestion after `[a]]b` inserts the complete identifier `[a]]bc]`.

### Keyword Case

Since v0.28.0, **Settings → Appearance → SQL Editor → Autocomplete → Keyword case** sets the case of the keywords autocomplete inserts: **Match typing** (default), where `sel` becomes `select` and `Sel` becomes `SELECT`, **UPPER**, or **lower**. Table and column names are never recased. The setting is saved as `autocompleteKeywordCase` in `config.json`.

![Autocomplete keyword case setting with Match typing, UPPER and lower](/img/tabularis-settings-autocomplete-keyword-case.png)

### Caching Strategy
To ensure the editor remains responsive even on databases with thousands of tables, Tabularis caches schema metadata:
- **TTL**: Table metadata is cached in memory for 5 minutes.
- **Size limit**: The cache holds metadata for at most 50 tables. When the limit is exceeded, expired entries are evicted first; if still over the limit, the oldest entries are removed.
- **Manual Invalidation**: You can force a cache clear by clicking the "Refresh Schema" button in the sidebar or via the Command Palette.

## Editor Features & Shortcuts

The Monaco integration brings powerful developer features:

| Feature | Shortcut (Mac) | Shortcut (Win/Linux) | Description |
| :--- | :--- | :--- | :--- |
| **Execute** | `Cmd + Enter` or `Cmd + F5` | `Ctrl + Enter` or `Ctrl + F5` | Runs the selected text; with nothing selected, runs the statement under the cursor. |
| **Run All** | `Cmd + Shift + Enter` | `Ctrl + Shift + Enter` | Executes every statement in the editor (also `Ctrl/Cmd + Shift + F5`, or the entry at the top of the Run dropdown). |
| **Execute Selection** | *(context menu only)* | *(context menu only)* | Right-click → "Execute Selection" to run highlighted text. |
| **Format SQL** | `Shift + Option + F` | `Shift + Alt + F` | Formats the whole buffer — or just the selection — using the active connection's dialect (also in the toolbar and the context menu). Style is configurable, see below. |
| **Toggle Comment** | `Cmd + /` | `Ctrl + /` | Comments/uncomments the current line or selection (built-in Monaco). |
| **Multi-Cursor (click)** | `Cmd + Click` | `Ctrl + Click` | Place multiple cursors for simultaneous editing. |
| **Add Next Occurrence** | `Cmd + D` | `Ctrl + D` | Select the next occurrence of the current selection and add a cursor. |
| **Select All Occurrences** | `Cmd + Shift + L` | `Ctrl + Shift + L` | Select all occurrences of the current selection and add cursors. |
| **Cursors at Line Ends** | `Option + Shift + I` | `Alt + Shift + I` | Add a cursor at the end of each line in the current selection. |
| **Copy Line Up** | `Option + Shift + ↑` | `Shift + Alt + ↑` (Windows) / `Ctrl + Shift + Alt + ↑` (Linux) | Duplicate the current line above. |
| **Copy Line Down** | `Option + Shift + ↓` | `Shift + Alt + ↓` (Windows) / `Ctrl + Shift + Alt + ↓` (Linux) | Duplicate the current line below. |
| **Command Palette**| `F1` | `F1` | Open the Monaco command palette. |
| **Zoom In** | `Cmd + =` | `Ctrl + =` | Since v0.29.0. Increases the editor font size by 1px (`+` also works). |
| **Zoom Out** | `Cmd + -` | `Ctrl + -` | Since v0.29.0. Decreases the editor font size by 1px. |
| **Reset Zoom** | `Cmd + 0` | `Ctrl + 0` | Since v0.29.0. Resets the editor font size to 14px. |

### Zoom

The zoom shortcuts change the same `editorFontSize` setting as the font size slider in **Settings → Appearance**, within its 10–20px range. The size is saved, every open editor follows it, and the slider stays in sync. The three shortcuts are listed in **Settings → Keyboard Shortcuts** (*Editor: increase font size*, *decrease font size*, *reset font size*) and can be rebound.

### Context Menu Actions

Since v0.29.0 the editor context menu has these additional actions:

- **Select current statement** selects the statement under the cursor, using the same dialect-aware boundaries as Run. The caret can also sit after the delimiter on the statement's own line; on a blank line between statements the selection is left unchanged. It has no default shortcut.
- **Transform to Uppercase** / **Transform to Lowercase**, shown only with a selection, change the case of every selection (multi-cursor included) in one undo step. They apply to the whole selection, string literals and comments included.
- **Copy SQL Without Comments** copies the selection, or the whole document when nothing is selected, with line and block comments removed. Quoted identifiers, string literals, dollar-quoted bodies, optimizer hints and MySQL/MariaDB executable comments (`/*! … */`, `/*M! … */`) are kept, and a comment between two tokens is replaced with a space so they do not merge. A toast confirms the copy. The action is hidden on plugin connections that declare only the `generic` dialect without a `sql_syntax`.

### Running-Tab Indicators

Since v0.24.0, a tab with a query in flight replaces its type icon with a spinner in the connection's accent colour, with an **Executing query** tooltip. It remains visible while another tab is active, alongside the existing pulsing underline. Notebook tabs show it while at least one cell is executing, including Run All. Loading state is not restored across app sessions.

<video src="/videos/posts/tabularis-running-tab.mp4" poster="/videos/posts/tabularis-running-tab.jpg" controls autoplay loop muted playsinline></video>

### Reopen and Duplicate Tabs

<video src="/videos/posts/tabularis-reopen-closed-tab.mp4" poster="/videos/posts/tabularis-reopen-closed-tab.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

Since v0.28.0, `Ctrl/Cmd + Shift + T` reopens the last closed tab, also available as **Reopen Closed Tab** in the tab context menu. Closed tabs go onto a stack of 20 per connection, kept in memory only, and come back at their previous position with their SQL, title, filter, sort and parameters; results are not kept, so the query has to be run again. Every close path feeds the stack, including **Close Others** and **Close to the Right**. The shortcut can be rebound in **Settings → Keyboard Shortcuts**.

![Query tab context menu with Duplicate Tab, Pin Tab and Reopen Closed Tab](/img/tabularis-tab-context-menu-v0310.png)

**Duplicate Tab** in the tab context menu opens a copy right after the original, with the same SQL and parameters. A duplicated read-only tab, such as a materialized-view definition, stays read-only.

### Pinned Tabs

Since v0.31.0 **Pin Tab** in a query tab's context menu moves it before unpinned tabs and adds a pin marker. **Unpin Tab** returns it to the start of the unpinned group. **Close Others**, **Close Left/Right** and **Close All** leave pinned tabs open; closing one directly still works. Pins survive restarts. Dragging and Move Tab Left/Right stay within each group, and duplicates start unpinned.

![Pinned Active customers query tab beside the explorer Pinned customers table](/img/tabularis-pinned-tabs-tables.png)

### Renaming Tabs

Since v0.29.0 console tabs that are not bound to a `.sql` file can be renamed, as notebook tabs already could: pick **Rename** in the tab context menu or double-click the title. `Enter` confirms, `Escape` cancels, and an empty name is ignored. Table tabs and file-backed console tabs do not offer **Rename**.

Hovering a tab shows its full name as a tooltip, qualified with the schema (and database, on a PostgreSQL multi-database connection) when the tab has them; screen readers get the same name.

### Switching Tabs by Recency

Since v0.28.0, `Ctrl + Tab` goes back to the tab you used before instead of the next one in the bar: after visiting A, C and A again, `Ctrl + Tab` selects C. The order stays fixed while `Ctrl` is held, repeated `Tab` presses walk through it, and `Ctrl + Shift + Tab` walks back. Each connection keeps its own history.

### Reordering Tabs

Since v0.18.0 tabs can be dragged along the tab bar to reorder them. Console, table, query-builder and notebook tabs share one tab bar, so any tab type can be moved — there is no console-only restriction. Reordering is scoped to the active connection: dragging reshuffles only that connection's tabs and leaves the others where they are. An insertion line shows where the tab will land, and dragging near an edge auto-scrolls the bar. The new order is persisted with the rest of your tabs in `preferences.json`.

Since v0.29.0 the tab context menu also has **Move Tab Left** and **Move Tab Right**, which move the tab one position among the connection's tabs without dragging. **Move Tab Left** is disabled on the first tab and **Move Tab Right** on the last. The move keeps the tab's SQL, results and pending changes, and the order is saved as for a drag.

<video src="/videos/posts/tabularis-reorder-tabs.mp4" poster="/videos/posts/tabularis-reorder-tabs.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

### Vertical Tab Layout

Since v0.34.0 **Settings → Appearance → General → Editor tabs → Tab layout** switches between **Horizontal** (the default tab bar along the top) and **Vertical**, which lists the open tabs in a 224 px column on the left of the editor, next to the explorer. Long names are truncated and the tooltip shows the full name. The new console, open SQL file, visual query and notebook buttons sit in a row at the top of the column.

Everything the horizontal bar does works in the vertical list too: switching, closing (middle-click included), renaming, pinning, the context menu, loading and transaction indicators, the connection accent tint, and drag-to-reorder, which follows the vertical axis. In [split view](/wiki/split-view) each pane gets its own column. The choice is saved as `tabLayout` in `config.json`.

<video src="/videos/posts/tabularis-vertical-tabs.mp4" poster="/videos/posts/tabularis-vertical-tabs.jpg" controls autoplay loop muted playsinline></video>

### Long-Query Notifications

Since v0.28.0, when a query runs longer than a threshold and Tabularis is not the focused window when it finishes, a desktop notification shows the tab title, the outcome and the duration. **Run All** sends one notification for the whole batch, with the count of succeeded and failed statements. Table auto-refresh never notifies. Two settings under **Settings → General → Query Execution** control it: **Notify when long queries finish** (on by default) and **Notification threshold** (20 seconds by default), saved as `notifyLongQueries` and `notifyLongQueriesThresholdSec` in `config.json`.

![Settings, General, Query execution: Notify when long queries finish with a 20-second threshold](/img/tabularis-settings-query-notifications.png)

## SQL Files

Since v0.23.0 the editor can work on files on disk. A folder icon in the tab strip opens a native file picker filtered on `.sql`, `.psql` and `.pgsql`; the file content becomes a new console tab titled with the file name and bound to that path, and nothing is executed on open. On a multi-database connection the tab inherits the currently selected database.

- **Save** writes the editor text back to the bound path. **Save As** asks for a new path, rebinds the tab and renames it. Both live in the toolbar's save split button (the main action saves, or opens Save As when the console is not bound to a file yet, and is disabled when there is nothing to save; the chevron menu also offers **Add to Saved Queries**) and at the top of the tab's right-click menu.
- `Ctrl/Cmd+S` on a file-backed console tab saves the file. On every other tab it keeps its previous meaning and submits pending grid changes.
- An amber dot next to the save icon and a bullet in the tab title mark unsaved changes. The dirty state is a comparison between the editor text and the content last read from or written to disk, so typing a character and deleting it again leaves the file clean. The tab tooltip shows the full path.
- File bindings and the last saved content are persisted with the tab, so a restored tab can still be saved to the same path after a restart.
- **Close**, **Close Others**, **Close to the Right / Left** and **Close All** ask for confirmation when any tab being closed has unsaved file changes.

![The editor toolbar's save split button expanded over a console tab: Save (greyed out, Not saved to a file yet), Save As… with the .sql hint, and Add to Saved Queries…, next to the folder icon in the tab strip that opens a .sql file](/img/tabularis-sql-file-save-split.png)

Reads are capped at 50 MB and go through the Rust backend, so files anywhere on disk can be opened and saved, not only those under the app data directory.

### SQL Files Tab

Since v0.33.0 the Explorer has a **SQL Files** tab. **Link folder** picks a local folder through the native dialog, and the tab lists its subfolders and `.sql`, `.psql` and `.pgsql` scripts. Folders load lazily, up to 1,000 entries per folder and 16 levels deep; symbolic links are followed only when they stay inside the linked folder. Up to 16 folders can be linked, and the list is kept in `linked_folders.json` in the config folder.

A script opens in a regular editor tab, and opening a script that is already open focuses its tab with its draft. Unsaved changes are marked in the tree. When the file was changed or deleted outside Tabularis since you opened or last saved it, saving writes nothing and asks you to choose **Overwrite file** (or **Recreate file**), **Save as copy…**, **Reload from disk** or Cancel; the draft is never discarded without asking.

#### Searching linked folders

Since v0.35.0 a linked folder in the **SQL Files** tab has a search button. It does a literal full-text search of the SQL files under that folder (an **Aa** toggle makes it case-sensitive), lists matches with a highlighted snippet and the line and column, and shows a read-only preview around the match before **Open in Editor**, which keeps unsaved editor drafts. The search stays inside the linked root, skips hidden files and folders and non-SQL files, and stops at 200 matches in total and 50 per file, saying so when it hits a cap.

![Linked SQL folder search with results, a highlighted snippet and a read-only preview of the matching file](/img/tabularis-linked-folder-search.png)

Linking a folder needs the desktop app. In `tabularis web` the tab explains that it is not available and points to **Open SQL file**, so the server's file system is never exposed.

### Reviewing and Committing Git Changes

Since v0.33.0, when a linked folder is inside a Git repository, the branch icon next to it (**Review Git changes**, desktop only) opens a dialog listing its changed scripts as modified, added, deleted or untracked; a rename appears as a deletion and an addition. Select a script to review its diff, check the ones to include, write a **Commit message** and click **Commit selected scripts**.

<video src="/videos/posts/tabularis-sql-files-git.mp4" poster="/videos/posts/tabularis-sql-files-git.jpg" autoplay loop muted playsinline></video>

- Commits use the saved files on disk; unsaved editor drafts are not included. Only checked, reviewed scripts are committed; other files you had already staged stay staged and are left out of the commit.
- Commit hooks run and commit signing is honored. A review that no longer matches the files, the index or `HEAD`, a conflict or an in-progress merge stops the commit.
- Tabularis performs no reset, clean, push or other remote operation.
- Git 2.36 or later and a checked-out branch with at least one commit are required. Binary or non-UTF-8 scripts and files or diffs above 2 MiB are refused, and the list is capped at 1,000 scripts.

## Navigate a script

Press `Ctrl/Cmd+Shift+O` to open **Statements**. Filter the list by text and choose an entry to move the caret to the statement without running it. The outline uses the active SQL dialect.

For lines you revisit, use **Toggle Bookmark** in the editor. Jump to the next or previous bookmark in the same tab with the [editor shortcuts](/wiki/keyboard-shortcuts#editor).

## Statement Folding

Since v0.21.0 every multiline statement in the main query editor gets its own fold range in the Monaco gutter, computed with the same dialect-aware splitter that powers run-at-cursor, so dollar-quoted bodies and custom-`DELIMITER` blocks fold as one unit. Fold controls stay visible instead of appearing only on hover. Hovering a collapsed statement shows a syntax-highlighted preview of its content; you can move into the preview and scroll it without expanding the fold.

<video src="/videos/posts/tabularis-sql-folding.mp4" poster="/videos/posts/tabularis-sql-folding.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

### Same-Name Tables From Different Schemas

Since v0.27.0, when the same table is open from two schemas on one connection (for example `mira.clubs` and `mira_dev.clubs`), each of those tabs reads `schema.table` in the tab bar and the tab switcher. The prefix appears only while the names collide; closing one tab turns the other back into the plain table name. Only the label changes, and tabs with a custom title are left alone.

## Convert Selection to SQL List

<video src="/videos/posts/tabularis-convert-selection-sql-list.mp4" poster="/videos/posts/tabularis-convert-selection-sql-list.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

Since v0.27.0 the editor's context menu has **Convert Selection to SQL List**, shown only when text is selected. It turns the selected values, for example a column pasted from a spreadsheet, into a list ready for `IN (...)`:

```
alice@example.com
bob@example.com
```

becomes `'alice@example.com', 'bob@example.com'`.

- Values are split on newlines, tabs and commas, trimmed, and blanks are skipped.
- Embedded single quotes are doubled (`O'Brien` → `'O''Brien'`).
- Purely numeric input stays unquoted (`1, 2, 3`). Values with a leading zero (`007`) or a leading `+` count as text, so IDs and phone numbers are not turned into numbers; mixed input is quoted throughout.
- Every selection, multi-cursor included, is replaced in one undo step.

## Invisible and Look-Alike Characters

Since v0.28.0 the editor highlights invisible and look-alike characters that often come with SQL copied from chat apps, PDFs and documents: zero-width spaces, non-breaking spaces, bidi markers, curly quotes and similar. **Clean up pasted characters** in the editor context menu replaces them, on the selection or the whole document, in one undo step. Characters inside string literals and quoted identifiers are left alone. The highlight can be turned off with **Settings → Appearance → SQL Editor → Show invisible characters** (`editorHighlightInvisibleCharacters` in `config.json`).

![Pasted SQL with invisible characters and curly quotes highlighted, with Clean up pasted characters in the context menu](/img/tabularis-editor-invisible-characters.png)

## Vim Mode, Minimap and Whitespace Markers

Since v0.33.0, **Settings → Appearance → SQL Editor** has three more options. All are saved in `config.json` and apply to open editors without a restart.

<video src="/videos/posts/tabularis-vim-mode.mp4" poster="/videos/posts/tabularis-vim-mode.jpg" autoplay loop muted playsinline></video>

- **Vim Mode** (`editorVimMode`, off by default) enables Vim keybindings, with normal, visual and insert modes, in SQL editors including notebook cells. The status and command line follow the theme, and the run shortcuts such as `Ctrl/Cmd + Enter` keep working.
- **Show Minimap** (`editorMinimap`, off by default) shows a miniature overview of the script for quick navigation. Small SQL previews, JSON and diff editors keep the minimap hidden.
- **Show spaces and tabs** (`editorRenderWhitespace`) chooses where ordinary whitespace markers are drawn: **None**, **Selection** (the default) or **All**. It does not change the SQL text and is independent of **Show invisible characters**.

## SQL Formatting

<video src="/videos/posts/tabularis-sql-format.mp4" poster="/videos/posts/tabularis-sql-format.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

**Format SQL** (since v0.17.0) is available as a keyboard shortcut (`Shift+Alt+F`, `Shift+Option+F` on macOS), a toolbar button, and a right-click context-menu entry. Select text first to format only the selection; with no selection the whole buffer is formatted and the cursor position preserved. The dialect follows the active connection (PostgreSQL, MySQL, SQLite, T-SQL, PL/SQL), and formatting pushes to the undo stack, so `Cmd/Ctrl+Z` reverses it.

In v0.38.0, choose **Tabularis Default**, **Compact** or **Verbose** under **Style Preset** and check **Preview** as you change individual options. **Export JSON** and **Import JSON** share the style between installations. Optional **Post-format Actions** can add missing semicolons, qualify identifiers or expand `SELECT *` when the required schema information is available. All three are off by default.

The style is configurable in **Settings → Appearance → SQL Editor → SQL Formatter**:

| Setting | Options | Default |
|---------|---------|---------|
| Keyword Case | UPPER / lower / Preserve | UPPER |
| Function Case | UPPER / lower / Preserve | Preserve |
| Indent Style | Standard / Tabular Left / Tabular Right | Standard |
| Indent Width | 2 / 4 | 2 |
| Use Tabs | on / off | Off |
| Lines Between Queries | 0–5 | 1 |
| Dense Operators | on / off | Off |

Settings persist in `config.json` and take effect on the next format action — no restart needed.

## SQL actions and quick fixes

Open **More SQL actions** beside **Format SQL** to change the query without applying the full formatter.

- **Expand SELECT \*** lists the columns of known tables. In a join, use `s.*` to expand just the table aliased as `s`. A wildcard over a derived table or a table with unavailable metadata stays in place.
- **Qualify object names** prefixes an unambiguous column with its table alias or name. If both tables contain `id`, specify the one you mean.
- **Rename alias** updates a table alias, column alias or common table expression name and its references. Place the cursor on the name first. Tabularis refuses a rename that would change which object a reference resolves to.
- **Insert missing semicolons** adds terminators at statement boundaries.

To see warnings while typing, enable **Mark SQL smells** in **Settings → Appearance**. You can toggle four checks independently. The editor offers fixes for `SELECT *`, a missing semicolon and an unfiltered `UPDATE` or `DELETE`. **Add WHERE clause** selects `condition` for you to replace. A leading `%` in a `LIKE` pattern gets a warning only. Accepting a fix edits the SQL without running it.

![After expanding the wildcard and renaming the alias, all five delivery columns, the filter and the sort use ship.](/img/tabularis-sql-quick-fixes.png)

## Multi-Statement Execution

When the editor contains multiple semicolon-separated statements, execution is **cursor-driven** (since v0.16.0):

### Run the Statement at the Cursor

Press **Execute** (`Ctrl/Cmd + Enter` or `Ctrl/Cmd + F5`) with nothing selected and Tabularis runs the single statement the cursor is inside — no whole-file execution, no picker dialog. A subtle highlight shows which statement is *armed* to run; it disappears as soon as you make a selection. **Explain** follows the same rule, explaining the statement under the cursor.

<video src="/videos/posts/tabularis-run-at-cursor.mp4" poster="/videos/posts/tabularis-run-at-cursor.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

Since v0.35.0 each statement also has its own **run button in the gutter**, on the first code line of the statement (a comment above it does not count). Clicking it runs exactly that statement, with the same call as the command above: the cursor and selection stay where they are, and the [destructive query confirmation](#destructive-query-confirmation) and the production write guard apply as usual. A T-SQL `GO` batch runs as one unit, and when two statements start on the same line there is one button, which runs the first. Turn it off with **Settings → General → Query Execution → Run buttons beside statements** (on by default, stored as `editorStatementRunButtons`); the buttons and the gutter column disappear without a reload. The keyboard equivalent stays `Ctrl/Cmd + Enter`. Definition tabs, notebook cells and read-only tabs show no run buttons.

<video src="/videos/posts/tabularis-editor-gutter-run.mp4" poster="/videos/posts/tabularis-editor-gutter-run.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

Prefer picking from a list? Turn off **Run statement under cursor** in **Settings → General → Query Execution** to restore the [Query Selection Modal](#the-query-selection-modal-optional) instead.

### The Run Button Says What It Will Run

Since v0.18.0 the Run button is labelled with its actual target, so a multi-statement script cannot quietly execute one statement while the button still reads "Run":

| State | Label |
| :--- | :--- |
| A text selection is active | **Run Selection** |
| Multiple statements, nothing selected | **Run Statement** |
| A single statement, or a table tab | **Run** |

Behaviour is unchanged — this only makes it visible *before* you commit to it. When the button would run one statement out of several, the tooltip also surfaces `Run All (Cmd/Ctrl+Shift+Enter)`, which is exactly the escape hatch you want at the moment the label warns you.

<video src="/videos/posts/tabularis-run-target-label.mp4" poster="/videos/posts/tabularis-run-target-label.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

### Run statement and move to next

Press **Shift+Alt+Enter** (**⇧⌥Return** on macOS) to execute the statement under the cursor and advance to the first token of the next one. At the end of the script, the cursor stays on the last statement. You can remap the shortcut in **Settings → Shortcuts**. Schema changes run from the SQL console also refresh the Explorer for that connection.

### Run All

Press `Ctrl/Cmd + Shift + Enter` in the editor (`Ctrl/Cmd + Shift + F5` globally), or pick **Run All** at the top of the Run dropdown, to execute every statement in the editor. Results from each query appear in separate tabs in the results panel.

**Session continuity** — multi-statement scripts run via Run All share a single physical database connection across all statements (built-in drivers only). User variables (`SET @var := …`), `LAST_INSERT_ID()` / `LASTVAL()`, explicit `BEGIN` / `COMMIT` blocks, temporary tables, and `PREPARE` / `EXECUTE` pairs all behave the way they do in `mysql` CLI / `psql` / DBeaver. Plugin drivers fall back to sequential execution on separate pooled connections (ordering preserved, session state not guaranteed).

### The Query Selection Modal (Optional)

With **Run statement under cursor** turned off in Settings → General, pressing Execute on a multi-statement buffer opens the **Query Selection Modal** instead:

- **Run a single query** — click any query in the list, or press its number `1`–`9`.
- **Run All** — press `Ctrl/Cmd + Enter` inside the modal.
- **Run Selected** — check specific queries and press `Shift + Enter` (or click **Run Selected (N)**); `Space` toggles the focused query, `↑`/`↓` move focus.

### Execute Selection

If you highlight a text selection in the editor and run it, Tabularis splits the selection into statements and executes them one after another, in order, on the same session. Results appear as separate tabs in the multi-result panel.

### T-SQL Batches

Since v0.27.0, on dialects with a batch separator (T-SQL, used by the [SQL Server plugin](https://github.com/TabularisDB/tabularis-sqlserver-plugin)) scripts are split on `GO` only, the way SSMS does, and the `;`-separated statements of a batch are sent together. `DECLARE @var`, temporary tables and `SET` options are scoped to the batch, so they stay visible to every statement in it. This applies to every execution path: the Run button, Run All, a selection, Execute Selection, the run dropdown and auto-run. Running at the cursor runs the whole batch under the cursor, up to the surrounding `GO`, and the Run button label counts batches. Each `SELECT` in a batch still gets its own result tab. The [destructive query confirmation](#destructive-query-confirmation) checks each statement inside a batch, so a `DELETE` without `WHERE` cannot hide behind a `SELECT`. Other dialects are split per statement as before.

## Multi-Result Panel

When multiple queries are executed (via Run All or Execute Selection), results are displayed in a **results panel** at the bottom of the editor. Each query gets its own result with independent pagination, error handling, and loading state. The rows-per-page selector in the pagination bar applies to the whole tab (see [Data Grid → Pagination](/wiki/data-grid#pagination)), and query errors are selectable with a **Copy** button.

The panel supports two view modes — **Tab view** (default) and **Stacked view** — switchable via the toggle button in the top-right corner of the results bar.

### Tab View

The default view. Each query result lives in its own tab. Click a tab to switch between results.

Since v0.27.0 a result tab is named after its statement's leading comment: `-- Active customers` or `/* Active customers */` before a statement becomes the tab name, with whitespace collapsed and the label capped at 80 characters. Statements without a comment keep the numbered name, and renaming a tab by hand overrides it.

<video src="/videos/posts/tabularis-result-tab-names.mp4" poster="/videos/posts/tabularis-result-tab-names.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

| Action | How |
|--------|-----|
| Switch tab | Click the tab header |
| Close tab | Click the **X** button or middle-click |
| Rename tab | Double-click the tab header or right-click → Rename |
| AI rename | Click the sparkles icon (requires AI enabled in Settings) |
| Context menu | Right-click a tab for Close / Close Others / Close Right / Close Left / Close All |
| Re-run | Click the play icon on a tab to re-execute that query |

A summary bar shows the total number of queries and how many succeeded or failed. Each tab displays a collapsible query preview, row count, and execution time.

### Stacked View

Inspired by SQL Server Management Studio, the stacked view displays **all query results vertically** in a single scrollable panel — no tab switching required.

| Action | How |
|--------|-----|
| Collapse / Expand | Click a result header to toggle its content |
| Collapse All / Expand All | Click the collapse button in the top bar |
| Close result | Click the **X** button or middle-click on the header |
| Rename | Double-click the result label |
| AI rename | Click the sparkles icon on the header |
| Re-run | Click the play icon on the header |
| Resize | Drag the resize handle between results to adjust height |

Each result section shows the query label, a collapsible SQL preview, row count, execution time, and pagination controls — all inline in the header. When collapsed, the header still shows key metadata (row count, execution time, error summary).

Since v0.26.0 every result grid, in tab and stacked view alike, keeps its scroll position when you switch to another editor tab and back. The position is reset by a new run, a page change or a re-run of that result.

<video src="/videos/posts/tabularis-grid-scroll-restore.mp4" poster="/videos/posts/tabularis-grid-scroll-restore.jpg" controls autoplay loop muted playsinline></video>

### Window Controls & Detachable Results

The right side of the results bar carries a set of window controls:

| Control | What it does |
|---------|--------------|
| **Minimize** | Collapses the panel without losing data — the **Show Results** button restores it. |
| **Maximize** | Hides the editor so results take the full height; click again to restore the split. |
| **Detach** | Pops the active tab's results into a separate OS window. |
| **Close** | Collapses the panel (same as Minimize; data is kept). |

Manual drag-to-resize of the panel is unchanged.

**Detach** is the one to reach for on a multi-monitor setup: it moves the active tab's results into their own window so you can keep the grid on one screen while you keep editing SQL on the other. The detached window stays in sync with the tab it came from, and closing it folds the results back into the main layout.

<video src="/videos/posts/tabularis-detach-results.mp4" poster="/videos/posts/tabularis-detach-results.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

### Success Feedback for Non-SELECT Statements

A statement that returns no result set — `INSERT`/`UPDATE`/`DELETE` or DDL such as `CREATE`/`ALTER`/`DROP` — no longer shows a misleading "0 rows retrieved" empty grid. Instead the result area renders a success panel: a check icon, "Query executed successfully", the affected-row count when there is one, and the execution time. This applies to both single statements and multi-statement batches.

### Query Parameters

When running multiple queries that contain `:param` placeholders, Tabularis collects parameters across all queries and prompts you **once** via the parameters modal before execution begins.

Parameter detection skips **string literals and comments** (since v0.17.0): `WHERE value = 'x:y'` no longer prompts for `:y`, and URLs, timestamps, or JSON-in-text with colons pass through untouched. Detection reuses the same dialect-aware tokenizer as the query splitter below.

### Destructive Query Confirmation

Both the SQL editor and notebook cells guard against the queries that are easiest to regret. Before it runs a `DELETE` or `UPDATE` with **no `WHERE` clause**, or a `DROP` or `TRUNCATE`, Tabularis pops a confirmation dialog with kind-specific copy and a read-only preview of the exact statement it flagged. Since v0.21.0 the five-second countdown on the confirm button is **opt-in**: enable **Delay safety confirmations** in **Settings → General** to bring it back, and it then applies to production-write confirmations too. On a [production connection](/wiki/connections#production-write-guard) only the production warning is shown; the standard destructive-query dialog is suppressed because the production one already covers it.

The detection is not a naïve substring match — it ignores comments and string literals (including backslash-escaped quotes), understands data-modifying CTEs, and handles multi-statement batches.

Since v0.33.0 the bodies of a `WITH` statement are checked too: `WITH gone AS (DELETE FROM users RETURNING *) SELECT count(*) FROM gone` asks for confirmation like a top-level `DELETE` without `WHERE`, and an `INSERT`, `UPDATE`, `DELETE` or `MERGE` in a CTE body counts as a write for the production prompt. PRAGMA setters and action pragmas (for example `PRAGMA user_version = 42` or `PRAGMA optimize`) and `SELECT … INTO` also count as writes, so they ask first on a production connection; reading pragmas such as `PRAGMA table_info(users)` do not.

Since v0.34.0 the check looks past a prefix that runs its statement: `EXPLAIN ANALYZE` / `EXPLAIN ANALYSE` (optionally with `VERBOSE` or MySQL's `FORMAT=…`), `EXPLAIN (…)` when its option list turns `ANALYZE` on, and MariaDB's `ANALYZE [FORMAT=…]`. So `EXPLAIN ANALYZE DELETE FROM orders` asks for confirmation like the bare `DELETE`, because the database executes it. A plain `EXPLAIN DELETE …` or `EXPLAIN (ANALYZE false) …` only plans and runs without a prompt, and PostgreSQL's `ANALYZE orders` is not affected.

### Preview Changes (PostgreSQL)

Since v0.33.0, on a connection whose dialect is PostgreSQL, the editor's context menu and toolbar offer **Preview changes** for a single-table `UPDATE` or `DELETE`. The dialog shows the current and proposed values of each matching row for an `UPDATE`, the matching rows for a `DELETE`, and the **Preview SQL** it ran. Notices warn when the statement has no `WHERE` clause, when only the first rows are shown, and when the table has triggers or rules, which run on execution but not in the preview.

<video src="/videos/posts/tabularis-preview-dml-changes.mp4" poster="/videos/posts/tabularis-preview-dml-changes.jpg" autoplay loop muted playsinline></video>

Nothing is written: the preview is a `SELECT` built from the parsed statement and run in a read-only transaction. **Run statement** then executes the original statement through the normal path, with its usual confirmations. Concurrent writes and triggers can still make the final effect differ.

Only a modelled subset is accepted. Several statements, joins, `FROM`, `USING`, `RETURNING`, `WITH`, subqueries, `DEFAULT` and functions other than a short list of immutable ones (so side-effecting calls such as `nextval` are never run) are rejected with the reason. Views, foreign tables and columns whose types come from extensions, such as `citext`, are rejected too. Cascading foreign-key actions are not reported yet.

### Result Status Bar

The status bar shows the range of rows loaded on the current page and the total when available.

Since v0.29.0 the status bar of a result shows the column count after the row count, for example `120 rows retrieved · 8 columns`, in the single result bar, the result tabs and the stacked view. On PostgreSQL, MySQL and SQLite, hovering the duration shows a breakdown: **Execution** (until the first row arrives), **Fetch** (reading the remaining rows) and **Total**. Plugin drivers and statements without a result set show only the total.

### Pin a result

Choose **Pin result** in a query tab before rerunning the query. Use **Live result** and **Pinned result** to compare the two grids. **Replace pin** updates the snapshot and **Unpin** releases it.

Each tab keeps one read-only copy of its loaded rows in memory. A pin excludes masked values and shows a warning for truncated results. Results estimated above 32 MB cannot be pinned. Closing the tab or connection clears the pin.

![The live query selects shipped orders. The pinned grid still shows the seven packed orders from the first run.](/img/tabularis-pinned-result.png)

### Result maps

Choose **Map** after running a query with two numeric coordinate columns or a geometry column. For a coordinate pair, choose **Latitude and longitude** under **Plot** if both formats are available. Select **Latitude** and **Longitude** if Tabularis cannot infer them from the column names. The map uses bundled land outlines and works offline.

Use the arrow keys to move between locations and Enter to inspect their rows. Choose **Show row** to return to the grid. Check the plotted count for missing or out-of-range values and any limit on the loaded rows. Masked coordinates are excluded.

In latitude and longitude mode, **Export GeoJSON** writes one Point for each plotted row in result order, including points outside the current zoom. Select the properties to include. Masked columns are unavailable.

![The result map plots all 25 rows returned by a shipment query using latitude and longitude.](/img/tabularis-result-map.png)

#### Geometry columns

Select a geometry column under **Plot**. Tabularis draws `Point`, `LineString` and `Polygon` values, including polygons with holes. It reads WKT, GeoJSON geometry objects and native MySQL geometry values. For a GeoJSON Feature, return its `geometry` field. For other spatial formats, try returning `ST_AsText` or `ST_AsGeoJSON` from your database.

Coordinates must be WGS 84, with longitude first. For example, `LINESTRING(-9.14 38.72, -3.70 40.42)` has no reference system in the value. Confirm WGS 84 only if you know the coordinates use that system. The map skips other reference systems and lists the reasons for skipped rows. Reproject those values in the database before plotting them.

![The offline map shows 18 delivery routes and 27 hubs from one geometry column, with Paris to Warsaw highlighted.](/img/tabularis-geometry-map.png)

### Result Charts

The result status bar offers **Grid**, **Chart** and **Map**, in query tabs, in the result tabs of the multi-result panel and in the detached results window. **Chart** draws the result as a **Bar** or **Line** chart, with one column on the **X axis** and one or more numeric columns on the **Y axis**. Since v0.35.0 it also offers **Area**, **Scatter** and **Pie** (see [More chart types](#more-chart-types)).

<video src="/videos/posts/tabularis-result-chart.mp4" poster="/videos/posts/tabularis-result-chart.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

- **Defaults.** When the result has a date column, it goes on X and the chart starts as a line; otherwise the first text column goes on X and the chart starts as bars. Y takes the first numeric column that is not X, skipping `id` and `*_id` columns when there is another choice. A column whose values are all numbers or numeric strings counts as numeric, so `DECIMAL` values sent as strings work.
- **Rows.** Only the rows already loaded are drawn, up to 1,000 points, without running another query. The toolbar shows *Rows plotted* and says when more rows were not loaded or the cap applies. `NULL` values leave a gap.
- **State.** The view and the chart settings are kept per tab and per result while the tab is open. Switching back to **Grid** keeps the selection, pending edits and scroll position; pending edits can still be submitted or rolled back from the chart view. Re-running a query that changes the columns falls back to new defaults.
- **Look.** Colors follow the theme, lines after the first are dashed, and the chart honors reduced motion. With the keyboard, the arrow keys move between points and the tooltip follows.

Since v0.31.0 a single numeric column with multiple rows plots against **Row number** by default. Duplicate column names are distinguished (for example `id (2)`), and series refer to column positions. A single scalar asks for more rows or another column. Chart code is loaded when needed; a load failure offers **Try again** or **Show grid**.

### More chart types

Choose **Histogram** and a numeric column to count rows in each interval. Adjust **Bins** to change the number of intervals. The chart reports skipped values. For bar charts, turn on **Show values** to label bars when there is enough room.

![A histogram groups 25 order totals into seven intervals.](/img/tabularis-result-histogram.png)

Since v0.35.0 the type picker also has:

- **Area:** a line with the area under it filled. With several value columns the areas stack, so the top edge is the total, and the tooltip still shows each column's own value. The Y axis starts at 0.
- **Scatter:** a numeric X column against one or more numeric Y columns, on a number scale for both axes. Each series gets its own marker shape, and a point with a NULL on either axis is left out instead of drawn at 0.
- **Pie:** the X column labels the slices and a single Y column sizes them, clockwise from 12 o'clock in row order. NULLs and zeros get no slice, and a legend lists each slice with its share. Clicking another Y column swaps the plotted column instead of adding a second one.

A type that cannot draw the current result is disabled, and its button and the chart area say why, for example that a scatter needs a numeric X column or that a pie needs a single Y column. All types follow the theme's chart colors.

<video src="/videos/posts/tabularis-result-chart-types.mp4" poster="/videos/posts/tabularis-result-chart-types.jpg" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

A result with no numeric column shows an empty state with **Show grid**. Table tabs and the stacked multi-result view have no chart view. The chart works the same with every driver, plugins included, because it only reads the loaded result. For charts saved with a document, see [Notebooks](notebooks#charts).

### Total Row Count

The pager shows the exact size of the current result — `{total} rows` next to the page indicator — counted against the *reconstructed filtered query*, so a filtered grid reports the filtered total rather than the base table's. The count resets when the query or filter changes and is preserved across pagination.

![A filtered grid showing the total row count next to the page indicator](/img/posts/tabularis-total-row-count.png)

## Query Splitting

Tabularis splits multi-statement SQL with its own **dialect-aware splitter** — a tokenizer that understands the quoting and block rules of each engine (`postgres`, `mysql`, `mssql`, `sqlite`, `oracle`, and a `generic` fallback) rather than naively breaking on every `;`. It correctly handles stored procedures and functions that contain internal semicolons:

```sql
CREATE FUNCTION example()
RETURNS INT
LANGUAGE PLPGSQL
AS $$
BEGIN
    RETURN 10::INT;
END;
$$;
```

The splitter treats this as a single statement rather than breaking on the internal `;` inside the `$$` dollar-quoted block. Beyond dollar-quoting, it also tracks:

- **Comments** — leading/trailing comment-only segments are folded into the adjacent statement instead of becoming empty statements.
- **Oracle PL/SQL blocks** — `BEGIN ... END;` source units are merged up to the terminating `/`.
- **MySQL `DELIMITER` changes** — the active statement delimiter is tracked as it is redefined.

Each split statement is also classified (e.g. result-set-returning vs. not) to drive the Query Selection Modal and per-statement result handling.

## Autocomplete: Multi-Database and Multi-Schema

Autocomplete suggestions are scoped to the active context:

- **Schema-aware connections** (PostgreSQL): when a non-default schema is active, suggestions come from the tables in that schema only.
- **Multi-database connections** (MySQL / MariaDB): suggestions come from the tables of all selected databases.

This ensures that you see relevant completions regardless of how many schemas or databases your connection exposes.

## Query Execution & Data Grid

When you execute a query, Tabularis handles the results asynchronously, streaming them into the integrated Data Grid.

## Editor Crash Reports

Since v0.31.0 an editor crash screen offers **Copy report**, **Create issue** and, when AI is configured, **Analyze with AI**. The report contains the app version, platform, error and stacks. Known credential patterns are redacted. **Create issue** opens a prefilled GitHub form for you to review and submit; **Analyze with AI** explicitly sends the redacted report to the configured provider and shows the response inline. Review reports before sharing them because pattern-based redaction cannot identify every secret.

## Query History Sidebar

Every execution is also written to the Explorer's **History** tab for the active connection.

![Query History tab in the Explorer sidebar](/img/tabularis-query-history-sidebar.png)

### What gets stored

Each history entry includes:

- The SQL text
- Execution timestamp
- Execution duration
- Success or error status
- Rows affected when available

History is stored per connection, newest first. If you run the exact same SQL twice in a row, Tabularis updates the latest entry instead of appending a duplicate immediately after it.

### Working from history

The History tab supports:

- **Search** by SQL text. Since v0.33.0 the **Include error messages** toggle next to the search box also matches the recorded error of failed entries. It is off by default and **Clear filters** turns it off
- **Outcome** (any, succeeded, failed) and **Time range** (last hour, today, last 7 or 30 days) filters, since v0.28.0, combined with the search box
- **Database** filter, since v0.30.0: **All databases**, one of the databases recorded in the loaded entries, or **No database recorded** when some entries have none
- **Custom range…** in the time-range select, since v0.30.0: **From** and **To** dates, both inclusive and computed in the display timezone. Either side can stay empty; an inverted or invalid range is refused with a message. **Clear filters** resets the time range to all time and the database to all databases
- **Date grouping** such as Today / Yesterday / older buckets
- **Double-click** (or `Enter`) to open a query in a new console tab and run it
- **Context menu actions**: **Copy Query**, **Copy Details** (since v0.29.0: database, execution time, duration, rows affected and status or error message as plain text, followed by the SQL; values that were not recorded are left out), **Run Query**, **Insert to Editor** / **Open in New Tab** (both open the query in a console without running it), **Add to Favorites**, and delete the entry
- **Clear All** for the current connection only

![Query History filtered to the blog_demo database and a custom range from October 20 to October 26, showing 3 of 5 entries](/img/tabularis-query-history-database-range.png)

This makes the sidebar history a fast iteration loop: run a query, tweak it, and jump back to any earlier version without digging through editor tabs.

### Insights

Since v0.33.0 the History tab switches between **Entries** and **Insights**. Insights groups executions by query shape and shows for each the call count, average and total time and failure rate, compared with the previous period. **Comparison time window** offers **Last 24h vs prior 24h**, **Last 7d vs prior 7d** and **Last 30d vs prior 30d**. Each shape is marked **Regressed**, **Improved**, **Stable** or as having insufficient samples, and can be sorted by **Regressions first**, **Total time**, **Average time** or **Call count**, or narrowed with **Regressions only**. Expanding a shape lists its contributing executions.

![Query history Insights grouping executions by query shape with call counts, average and total time](/img/tabularis-query-insights.png)

Insights reads a separate execution log, so repeated runs are counted even when the history list collapses identical consecutive queries. The timings are measured by Tabularis on the client side, so they work with every driver, plugins included, and no monitoring SQL is run on the database. The view notes when the log has reached its retention cap or executions have no recorded duration.

### Exporting History as SQL

Since v0.31.0 **Export history as SQL** saves exactly the entries matching the active search, outcome, time and database filters, in their displayed order. Each entry includes a timestamp in the display timezone, outcome and recorded duration as comments, followed by its SQL; errors are commented too. The action is disabled when nothing matches. Exporting writes a file and does not execute the statements.

![Execution History toolbar with Export history as SQL and the current filters](/img/tabularis-history-export-v0310.png)

### Pausing history capture

Since v0.29.0 the History tab has a **Pause history capture** toggle. While it is paused, queries still run normally but are not recorded, and the panel shows *Query history capture paused*. **Resume history capture** records new queries again; queries run while paused are not added afterwards. The pause lasts for the current session only: capture is active again after a restart.

### History retention

The maximum number of stored entries is controlled in **Settings → General → Query History**. The backing config key is `queryHistoryMaxEntries`, with a default of `500`.

### Durability & corruption recovery

Since v0.13.0, history writes are **atomic** (written to a temp file, then renamed onto the target) and serialized per connection, so multi-statement scripts recording many entries concurrently can never corrupt the file. If a history file from an earlier version is found corrupt, Tabularis backs it up as `<id>.json.corrupt-<timestamp>`, starts fresh, and shows a dismissible banner in the History panel with the backup path — instead of silently showing an empty panel and recording nothing.

### Transaction Management
By default, queries are executed in auto-commit mode. However, you can manually wrap your statements in `BEGIN; ... COMMIT;` blocks. If an error occurs midway through a block, Tabularis halts execution and outputs the precise line and database engine error.

#### Manual commit

With MySQL or another driver that declares `manual_commit`, select **Manual commit** on the SQL console toolbar. Set **Transaction mode** in the connection’s **Advanced** tab to change the default for new consoles.

1. Submit or discard pending grid edits before switching. The result grid becomes read-only in this mode.
2. Run an `UPDATE` against a transactional table, then verify the affected rows with a `SELECT` in the same tab. The **TX** badge shows the open transaction.
3. Choose **Commit** or **Rollback** before changing modes. The database’s own implicit commit rules still apply, including those for MySQL DDL.

Closing a tab or disconnecting with pending changes asks for a decision by default. Tabularis rolls back idle manual transactions after 30 minutes.

![The MySQL console shows a TX badge and the updated status of order 1042 before commit.](/img/tabularis-manual-commit.png)

#### A tab keeps its transaction between runs (PostgreSQL)

Since v0.26.0, on PostgreSQL with the [PostgreSQL plugin](https://github.com/TabularisDB/tabularis-postgresql-plugin) from 1.0.0-rc.5, an editor tab behaves like a session. `BEGIN`, the changes, a verifying `SELECT` and the final `COMMIT` can each be a separate run: when a run leaves an explicit transaction open, the tab keeps that connection instead of returning it to the pool, and the next run from the same tab continues the same transaction.

<video src="/videos/posts/tabularis-tab-transaction.mp4" poster="/videos/posts/tabularis-tab-transaction.jpg" controls autoplay loop muted playsinline></video>

- While a transaction is open the tab shows a **TX** badge (*"Transaction open — this tab keeps its connection until you COMMIT or ROLLBACK"*). Its uncommitted changes are not visible to other tabs.
- `COMMIT`, `ROLLBACK`, closing the tab, disconnecting, quitting the app or 30 minutes of inactivity release the connection. A released connection is always rolled back before it goes back to the pool.
- Transaction control is detected from a statement's leading keywords (`BEGIN`, `START TRANSACTION`, `COMMIT`, `END`, `ROLLBACK`, `ABORT`, `PREPARE TRANSACTION`, `... AND CHAIN`). `ROLLBACK TO SAVEPOINT` keeps the transaction open.
- After a failed statement the transaction stays open but aborted, so you can `ROLLBACK` from the same tab. A failed `COMMIT` ends it.
- Paging, row counts, exports and **Copy all rows** run on the tab's session, so they see its uncommitted changes.
- Tabs that never open a transaction hold no connection. Other drivers keep the per-run behaviour.

### Powerful Data Grid
The results grid is heavily optimized to handle thousands of rows without dropping frames:
- **Inline Editing**: Double-click any cell to modify its content. Changes are marked in yellow and can be committed back to the database with a single click (generating `UPDATE` statements securely via primary keys).
- **Rich Data Types**: JSON / JSONB columns and long text columns open in a Monaco editor with diff and side-by-side toggles; JSON cells additionally open in a standalone Tauri window (see [Data Grid → JSON & long text cells](/wiki/data-grid#json--long-text-cells)). Spatial data displays coordinates.
- **Foreign Key Navigation**: FK cells get a click-to-navigate affordance and a context-menu entry that opens the referenced table filtered to the matching row. See [Data Grid → Foreign Key Navigation](/wiki/data-grid#foreign-key-navigation).
- **Exporting**: Export the current view to CSV, JSON or Markdown, or the loaded rows to HTML or NDJSON (see [Data Grid → Exporting Results](/wiki/data-grid#exporting-results)).
- **Copying with headers**: The **Export column names** toggle in the results toolbar adds a header row to CSV and Markdown copies, so data pastes cleanly into Excel or Google Sheets.

## SQL Snippets and Diagnostics

Since v0.32.0, **Settings → SQL Snippets** manages personal snippets by prefix and dialect. The dialect picker follows enabled drivers; a plugin-scoped snippet appears for that driver. The editor and previews highlight SQL, using general SQL highlighting where Monaco has no dedicated grammar. Insert a snippet through completion and use Tab or Shift+Tab to move through placeholders.

Since v0.33.0 the library can be searched by name, prefix or description and filtered by scope, with **All scopes** or **Generic (all dialects)** as separate choices. **Duplicate** opens the creation form prefilled from a snippet; the copy needs a different prefix and is created only when you save. **Export JSON** saves the whole saved library as `tabularis-snippets.json`, in the same `{ "version": 1, "snippets": [...] }` format used for storage; unsaved form edits are not included.

**Settings → Appearance → SQL diagnostics** enables optional metadata-based diagnostics for a subset of PostgreSQL SELECT queries. It is off by default, does not execute SQL, and depends on available metadata; the server remains authoritative.

![Creating an Oracle-scoped SQL snippet with a tab-stop placeholder](/img/tabularis-sql-snippets.png)

![PostgreSQL SQL diagnostics warns that a table is absent from loaded metadata](/img/tabularis-sql-diagnostics.png)
