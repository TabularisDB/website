---
title: "Configuration"
order: 3
excerpt: "Adjust Tabularis to your workflow: language settings, AI providers, and general application behavior."
category: "Customization"
---

Tabularis is designed to work perfectly out-of-the-box, but offers extensive configuration options via the UI **Settings** panel and an underlying `config.json` file.

## Accessing Settings

Click the gear at the bottom of the left sidebar. In **Search settings**, type part of a translated label or description. Results include visible plugin settings. Select a match to open its section and reveal the control, or press `Esc` to dismiss the results and stay on the current page.

For example, search for `smells` to find the [SQL warning controls](/wiki/editor#sql-actions-and-quick-fixes).

![Searching settings for SQL finds Mark SQL smells under Appearance along with matches in General and Backup.](/img/tabularis-settings-search.png)

## General Settings

![General settings with startup options, SQL UPDATE copy format and independent NULL display and copy controls](/img/tabularis-settings-general-v0310.png)

- **Language Support**: Native translations for **English**, **Italian**, **Spanish**, **Chinese (Simplified)**, **French**, **German**, **Japanese**, **Russian**, **Tagalog** (added in v0.15.0), **Korean** (added in v0.16.0), **Brazilian Portuguese** (added in v0.17.0), **Vietnamese**, **Chinese (Traditional)** (both added in v0.31.0), **Arabic** and **Indonesian** (both added in v0.36.0). The app defaults to your OS locale. Filipino (`fil`) systems map to Tagalog automatically, and region-coded locales like `pt-BR` resolve correctly. Changing the language applies immediately. In **Settings → Localization**, search the 15 languages by name. Arabic uses the existing left-to-right layout.
- **Display Timezone**: A searchable picker of IANA timezones (with current UTC-offset labels) under **Settings → Localization**, defaulting to **Auto** (your OS zone). The selected zone controls application timestamps — AI activity log, query history, favorites — plus CSV / JSON / notebook exports and their default filenames. Query-history date grouping (today / yesterday / older) is classified in the same zone, so headers and per-row times always agree. [Unix timestamps in integer columns](/wiki/data-grid#unix-timestamps) use the local system time zone.
- **Window Decorations** (since v0.22.0): **Automatic** (default), **Always show** or **Always hide** for the native titlebar. In Automatic mode Tabularis hides native decorations on Linux when it detects a tiling window manager (Hyprland, Sway, i3, Niri, River, bspwm, awesome, dwm, leftwm, qtile, xmonad) through the session's environment variables, and keeps them on everywhere else. The choice applies to open windows immediately and to secondary windows when they are created. Stored as `windowDecorations` in `config.json`.
- **Delay safety confirmations** (since v0.21.0): off by default. When enabled, the confirm button of the destructive-query and production-write dialogs stays disabled for five seconds so the warning is actually read. Stored as `safetyConfirmationDelayEnabled` in `config.json`.
- **Startup**: **Show Welcome Screen**, **Reopen Last Connections** (on by default, reconnects to the connections that were open when the app was last closed) and **Start Maximized** (off by default). Stored as `showWelcome`, `autoConnectLastConnection` and `startMaximized`. Since v0.28.0 the main window also remembers its size and position across restarts (saved in `main-window-placement.json` next to `config.json`), is moved back onto a connected monitor if its last one is gone, and still opens maximized when **Start Maximized** is on.
- **Group open connections by folder** (since v0.29.0): under **Sidebar**, off by default. When on, open connections that belong to a [connection group](/wiki/connections#connection-groups) are shown inside collapsible folders in the sidebar rail, following the group tree (nested groups depth-first), with ungrouped connections after the folders. Only folders with at least one open connection appear, and the tooltip shows the full path. Folder collapse state lasts for the session and is independent of the Connections page. Drag reordering works within a folder. Stored as `groupSidebarConnectionsByFolder`.
- **Long-query notifications** (since v0.28.0): under **Query Execution**, **Notify when long queries finish** (on by default) sends a desktop notification when a query that ran at least the **Notification threshold** (20 seconds by default) finishes while Tabularis is in the background. Stored as `notifyLongQueries` and `notifyLongQueriesThresholdSec`. See [SQL Editor → Long-Query Notifications](/wiki/editor#long-query-notifications).
- **Update Checks**: Lives in **Settings → Info**, not General. **Check for updates on startup** enables or disables the automatic check at launch, and **Release channel** picks **Stable** (tested releases) or **Nightly** (builds from the latest `main`). Checks query the GitHub Releases API — no version data is sent, only a GET request is made.

### Traditional Chinese Locale Detection

Since v0.31.0 `zh-TW`, `zh-Hant`, `zh-HK` and `zh-MO` resolve to Traditional Chinese. `zh`, `zh-CN` and `zh-Hans` keep Simplified Chinese.

![Searchable language picker with Simplified and Traditional Chinese entries](/img/tabularis-languages-v0310.png)

## NULL Display and Copy

Since v0.31.0 **Settings → General → Data Editor → NULL Display** chooses the translated NULL label (default), `(null)`, `∅` or an empty grid cell. Stored as `nullDisplay`: `default`, `parenthesized`, `emptySet` or `empty`. This changes display only.

![General Data Editor showing independent NULL display and copied NULL preferences](/img/tabularis-null-settings.png)

**NULL in copied rows** independently controls CSV and Markdown copies: `null` (default), `NULL` or empty, stored as `copyNullLabel`. JSON and SQL preserve their own null representation. **Default Copy Format** also accepts **SQL UPDATE** (`copyFormat: "sql-update"`); see [SQL UPDATE copy](/wiki/data-grid#copying-data).

## Network & Proxies

Since v0.24.0, **Settings → Network** configures a shared **HTTP CONNECT** or **SOCKS5** proxy server: its host, port and optional username/password. Since v0.30.0, each traffic category has its own mode:

| Category | Covers | Modes | Default |
|---|---|---|---|
| **App network requests** | Update checks and downloads, plugin downloads, registry requests and WebDAV backups | System, Custom, Disabled | System |
| **AI / LLM endpoints** | Provider requests | System, Custom, Disabled | System |
| **Database connections** | Direct database TCP traffic | Custom, Disabled | Disabled |
| **SSH tunnels** | The outbound bastion connection | Custom, Disabled | Disabled |

**System** follows the proxy configured on the machine, **Custom** routes the category through the proxy server above (every Custom category shares it), and **Disabled** connects directly. Custom needs a host and port. Database connections (**Advanced**) and individual AI providers (**Settings → AI**) can still inherit, use their own custom proxy or disable proxying, and those overrides take precedence. Passwords are stored in the OS keychain, not in configuration files.

Settings from before v0.30.0 are migrated: a category that was opted in becomes Custom, or Disabled if the global proxy was switched off; a category that was explicitly left out becomes Disabled; categories that were never set take the defaults above.

SSH and Kubernetes tunnel endpoints are not proxied a second time on their local database leg. SSH profiles do not have their own proxy picker: use the global SSH scope or the database connection's override. Saving global proxy settings stops existing SSH tunnels and cached forwards; reconnect afterward. This does not configure arbitrary networking implemented inside third-party plugins, and proxy routing does not replace endpoint TLS.

![Settings → Network with App network requests on System, Database connections on Disabled, AI on Custom and SSH tunnels on Disabled, and a SOCKS5 custom proxy server at 127.0.0.1:1080](/img/tabularis-network-proxy-modes.png)

## Interface Scale

Since v0.33.0 **Settings → Appearance → General → Interface scale** resizes the whole desktop interface, including tabs, icons, dialogs and editors, from 75% to 200% in 25% steps (default 100%). The choice is stored as `interfaceScale` and applied again at the next launch. In [Tabularis Web](/wiki/web-mode) the setting is replaced by a hint to use the browser's zoom controls.

## Editor Tab Layout and Connection Color Bar

Since v0.34.0 **Settings → Appearance → General** has two more sections. Their defaults keep the previous look:

- **Editor tabs → Tab layout**: **Horizontal** keeps the tab bar along the top of the editor; **Vertical** lists the open tabs in a column on the left. Stored as `tabLayout`. See [SQL Editor → Vertical Tab Layout](/wiki/editor#vertical-tab-layout).
- **Connection color → Color bar at the bottom**: a 10 px bar along the bottom of the window in the active connection's [accent color](/wiki/connections#per-connection-appearance), mixed toward the theme's text color so it stays visible on dark, light and high-contrast themes. With no connection selected it uses the theme accent. The bar takes its own row, so the rest of the layout moves up. Stored as `connectionColorBar`.

## Result Font

Since v0.24.0, **Settings → Appearance → Data Grid → Result font** controls result cells, inline edit inputs and multiline textareas independently of SQL editor typography. Choose **Same as interface**, a bundled font or a custom family. The default remains JetBrains Mono. See [Themes](/wiki/themes#typography-configuration).

![Appearance → Data Grid with Result font set to Same as interface](/img/tabularis-result-font.png)

## Storage Paths & config.json

Tabularis stores non-sensitive configuration and UI preferences in a central `config.json`. Connection metadata lives in a separate `connections.json` in the same directory. **Passwords and SSH passphrases are never stored in `config.json`.**

### File Locations

| Platform | Path |
| :--- | :--- |
| **Windows** | `%APPDATA%\tabularis\config.json` |
| **macOS** | `~/Library/Application Support/tabularis/config.json` |
| **Linux** | `~/.config/tabularis/config.json` |

### Custom Storage Location

Since v0.23.0 the whole data folder can be moved from **Settings → Storage**. Connections, `config.json`, saved queries, themes, notebooks, query history and custom connection icons all live under the chosen root; installed plugins are the one exception and always stay in the platform data directory, because they are per-platform binaries. Pointing the folder at a synced location (iCloud Drive, Dropbox, …) is the intended way to share connections across machines.

![Settings → Storage: the Data folder card showing the default location, the Change folder… and Open folder buttons, the warning about running two instances on the same folder, and the TABULARIS_DATA_DIR environment variable note with a copy-ready example](/img/tabularis-settings-storage.png)

- **Change folder…** opens a folder picker. If the target already contains Tabularis data (for example synced from another machine) the default is to use it as is; otherwise you can copy your current data into it (existing files are never overwritten) or start with an empty folder. The current folder, anything nested inside it or containing it, relative paths and plain files are rejected.
- The choice is stored in `storage-location.json` inside the default config directory listed above, so the app finds it before loading anything else. It is resolved once per process, so a change requires a restart; the tab shows a **Restart now** banner until then. The GUI and the `tabularis --mcp` subprocess read the same pointer file.
- The **`TABULARIS_DATA_DIR`** environment variable overrides the pointer file for a launch or an installation (`TABULARIS_DATA_DIR=/path/to/folder tabularis`). When it is set the tab shows the folder as read-only. It applies to the MCP server too and is the right tool for portable installs, scripts and development.
- Tabularis reads the folder at startup. Avoid running two instances on the same folder at the same time, for example on two machines while it is still syncing.

### Manually Editing config.json

The safest way to edit the file is from inside the app: **Edit config.json**, at the bottom of the Settings navigation, opens the raw file in a JSON editor. Saving validates the content against the configuration schema (an invalid value, such as a string where a number is expected, is rejected with an error) and then asks you to restart, because changes only apply after a restart.

You can also edit the file with any text editor while **the application is closed**. Tabularis saves the full settings every time you change a setting in the UI, so edits made while the app is running are overwritten by the next change.

A minimal valid `config.json` looks like:
```json
{
  "language": "auto",
  "fontSize": 14,
  "aiEnabled": false
}
```

Any key omitted from the file falls back to its default value. You do not need a complete file.

### `config.json` Full Reference

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `theme` | `string` | `null` | Active UI theme ID (used in Static theme mode). See [Themes](/wiki/themes). |
| `followSystemTheme` | `boolean` | `null` | Since v0.22.0. When `true`, the app follows the OS light/dark appearance and picks `lightThemeId` / `darkThemeId` accordingly. Absent or `false` means Static mode. |
| `lightThemeId` | `string` | `null` | Since v0.22.0. Theme applied when the OS is in light mode and `followSystemTheme` is on. |
| `darkThemeId` | `string` | `null` | Since v0.22.0. Theme applied when the OS is in dark mode and `followSystemTheme` is on. |
| `windowDecorations` | `string` | `"automatic"` | Since v0.22.0. `automatic`, `alwaysShow` or `alwaysHide`. Automatic hides native window decorations on Linux tiling window managers. Configurable from **Settings → General → Window Decorations**. |
| `language` | `string` | `"auto"` | Preferred locale: `en`, `it`, `es`, `zh`, `fr`, `de`, `ja`, `ru`, `tl`, `ko`, `pt-BR`, `vi`, `zh-TW`, or `auto` (follows OS; `fil` falls back to `tl`). |
| `displayTimezone` | `string` | `"auto"` | IANA timezone (e.g. `"Asia/Tokyo"`) used for UI timestamps and exports, or `auto` (OS zone). Configurable from **Settings → Localization → Timezone**. |
| `resultPageSize` | `number` | `500` | Default rows fetched per pagination request in the Data Grid. Since v0.21.0 the pagination bar's rows-per-page selector can override this for a single tab. |
| `safetyConfirmationDelayEnabled` | `boolean` | `false` | Adds a five-second countdown to destructive-query and production-write confirmations (Settings → General → Delay safety confirmations). |
| `fontFamily` | `string` | `"System"` | Interface font (Settings → Appearance). The SQL editor uses `editorFontFamily`. |
| `fontSize` | `number` | `14` | Base interface font size in pixels. The SQL editor uses `editorFontSize`. |
| `interfaceScale` | `number` | `100` | Since v0.33.0. Desktop interface zoom in percent, 75 to 200 (**Settings → Appearance → General → Interface scale**). See [Interface Scale](#interface-scale). |
| `tabLayout` | `string` | `"horizontal"` | Since v0.34.0. `horizontal` or `vertical` editor tabs (**Settings → Appearance → General → Editor tabs → Tab layout**). Unknown values fall back to `horizontal`. |
| `connectionColorBar` | `boolean` | `false` | Since v0.34.0. Show the active connection's color as a bar along the bottom of the window (**Settings → Appearance → General → Connection color**). |
| `showWelcome` | `boolean` | `true` | Show the welcome screen at startup (Settings → General → Startup). |
| `autoConnectLastConnection` | `boolean` | `true` | Reconnect to the connections that were open when the app was last closed (**Reopen Last Connections**). The app tracks them itself in `lastActiveConnectionId` and `lastOpenConnectionIds`. |
| `startMaximized` | `boolean` | `false` | Open the main window maximized. |
| `resultColorByType` | `boolean` | `false` | Color result cell values by data type. See [Data Grid](/wiki/data-grid). |
| `resultTypeColors` | `object` | `{}` | Per-type hex color overrides for `number`, `string`, `date` and `boolean`. Missing keys fall back to the theme colors. |
| `stickyColumnHeaders` | `boolean` | `true` | Keep data grid column headers pinned while scrolling (Settings → Appearance → Data Grid). Persisted across restarts since v0.27.0. |
| `defaultSortDirection` | `string` | `"asc"` | Since v0.29.0. Direction of the first click on a column header's sort icon: `asc` or `desc` (**Settings → Appearance → Data Grid → Default sort direction**). See [Data Grid → Sorting](/wiki/data-grid#sorting). |
| `groupSidebarConnectionsByFolder` | `boolean` | `false` | Since v0.29.0. Group open connections by their connection folder in the sidebar rail (**Settings → General → Sidebar**). |
| `resultGridDensity` | `string` | `"comfortable"` | Since v0.35.0. `comfortable` or `compact` result rows (**Settings → Appearance → Data Grid → Row density**). Unknown values fall back to `comfortable`. See [Data Grid](/wiki/data-grid#row-density). |
| `resultZebraStripes` | `boolean` | `false` | Since v0.27.0. Alternate the background of data grid rows (Settings → Appearance → Data Grid → Alternating row background). See [Data Grid](/wiki/data-grid#alternating-rows-and-sticky-headers). |
| `rowEditorFollowSelection` | `boolean` | `true` | Keep the row editor sidebar on the selected grid row. Persisted across restarts since v0.28.0. |
| `cellDoubleClickAction` | `string` | `"inline"` | What double-clicking a data cell does: `inline`, `sidebar` or `both` (**Settings → General → Cell double-click action**). Persisted across restarts since v0.28.0. |
| `columnMaskingEnabled` | `boolean` | `true` | Mask sensitive columns in the results grid (**Settings → Privacy**). Persisted across restarts since v0.28.0. |
| `columnMaskingPatterns` | `string[]` | built-in list | Column-name patterns (case-insensitive substrings) that trigger masking. |
| `columnMaskingOverrides` | `object` | `{}` | Per-connection overrides, keyed by connection ID, each with `include` (always mask) and `exclude` (never mask) lists of `table.column` entries. |
| `aiEnabled` | `boolean` | `false` | Master toggle for all AI features. |
| `aiInlineCompletionEnabled` | `boolean` | `false` | Since v0.33.0. AI ghost-text completion in SQL editors (**Settings → AI → AI inline completion → Suggest SQL while typing**). See [AI Assistant](/wiki/ai-assistant). |
| `aiProvider` | `string` | `null` | Active AI provider: `chatgpt` (since v0.29.0), `openai`, `anthropic`, `minimax`, `openrouter`, `requesty` (since v0.29.0), `api-route` (since v0.33.0), `ollama`, `custom-openai`, or since v0.33.0 the id of an installed external AI assistant package. See [AI Assistant](/wiki/ai-assistant#supported-providers--local-privacy). |
| `aiModel` | `string` | `null` | The model identifier string sent to the provider. |
| `aiCustomModels` | `object` | `null` | Custom model lists per provider (map of provider ID → string[]). |
| `aiOllamaPort` | `number` | `11434` | Local port for the Ollama daemon. |
| `aiCustomOpenaiUrl` | `string` | `null` | Base URL for OpenAI-compatible endpoints (e.g., LM Studio, vLLM). |
| `aiCustomOpenaiModel` | `string` | `null` | Model name to use with the custom OpenAI-compatible endpoint. |
| `checkForUpdates` | `boolean` | `true` | Enable or disable update checks entirely. |
| `autoCheckUpdatesOnStartup` | `boolean` | `true` | Check the GitHub Releases API on boot (**Settings → Info → Check for updates on startup**). |
| `releaseChannel` | `string` | `"stable"` | Update channel: `stable` or `nightly` (**Settings → Info → Release channel**). |
| `lastDismissedVersion` | `string` | `null` | Version string of the last dismissed update notification. |
| `mcpOutputFormat` | `string` | `"json"` | Since v0.25.0. Default text encoding for MCP tool results, `json` or `toon`, used when a call does not pass `output_format`. Configurable from the **MCP** page (sidebar) → **Safety** tab → **Tool output**. See [MCP Server](/wiki/mcp-server#output-format). |
| `mcpReadonlyDefault` | `boolean` | `false` | Block MCP writes on every connection by default. See [MCP Read-only Mode](/wiki/mcp-readonly-mode). |
| `mcpReadonlyConnections` | `string[]` | `[]` | Connection **IDs** that are the exception to `mcpReadonlyDefault`. |
| `mcpApprovalMode` | `string` | `"writes_only"` | When MCP queries need your approval: `off`, `writes_only` or `all`. See [MCP Approval Gates](/wiki/mcp-approval-gates). |
| `mcpApprovalTimeoutSeconds` | `number` | `120` | How long a pending approval waits before it times out. |
| `mcpPreflightExplain` | `boolean` | `true` | Run an EXPLAIN before showing an approval request. |
| `mcpApprovalAlwaysOnTop` | `boolean` | `true` | **Bring approval dialog to the front**. |
| `mcpApprovalNotifySound` | `boolean` | `true` | **Send notification and play sound** for approval requests. |
| `aiAuditEnabled` | `boolean` | `true` | Record MCP tool calls in the [AI Audit Log](/wiki/ai-audit-log). |
| `aiAuditMaxEntries` | `number` | `5000` | Entries per audit-log file before it is rotated (up to 5 rotated files are kept). |
| `aiSessionGapMinutes` | `number` | `10` | Idle gap, in minutes, that starts a new audit log session. |
| `erDiagramDefaultLayout` | `string` | `"LR"` | `TB` (Top-Bottom) or `LR` (Left-Right) for Dagre layout. |
| `schemaPreferences` | `object` | `{}` | Per-connection active schema for DDL operations (map of connection ID → schema name). |
| `selectedSchemas` | `object` | `{}` | Per-connection visible schemas in the sidebar (map of connection ID → string[]). |
| `queryHistoryMaxEntries` | `number` | `500` | Maximum number of query history entries retained per connection. |
| `maxBlobSize` | `number` | `104857600` | Maximum size in bytes of a BLOB/bytea file that can be uploaded or loaded into memory (default 100 MB). Larger files are rejected. The grid preview of a BLOB cell is always capped at 10 KB. |
| `copyFormat` | `string` | `"csv"` | Default row copy format: `csv`, `json`, `sql-insert` or `markdown`. Configurable from **Settings → General → Default Copy Format**. See [Data Grid → Copying Data](/wiki/data-grid#copying-data). |
| `csvDelimiter` | `string` | `","` | Default delimiter used when copying or exporting CSV. |
| `csvIncludeHeaders` | `boolean` | `true` | Include column names when copying rows as CSV or Markdown. |
| `pingInterval` | `number` | `30` | Connection health check interval in seconds. `0` disables pings. See [Connection Health Check](/wiki/connections#connection-health-check). |
| `autoReconnect` | `boolean` | `false` | Since v0.33.0. Try one reconnect before closing a connection that failed its health check (**Settings → General → Connection Health Check → Reconnect automatically**). See [Connection Health Check](/wiki/connections#connection-health-check). |
| `activeExternalDrivers` | `string[]` | `[]` | List of plugin driver IDs loaded at startup. |
| `tabulariumRegistryUrl` | `string` | `null` | Base URL of the Tabularium plugin registry. Defaults to the official instance at `https://registry.tabularis.dev` when unset — point it at your own [self-hosted Tabularium](https://docs.tabularium.wiki/deploy/) to use a private registry. |
| `customRegistryUrl` | `string` | `null` | Legacy pre-Tabularium registry override. Read once during config migration, then cleared — use `tabulariumRegistryUrl` instead. |
| `pluginCallTimeoutSeconds` | `number` | `120` | Since v0.26.0. Maximum time in seconds Tabularis waits for a plugin to answer one JSON-RPC call, queries included. `0` disables the limit. Overridable per plugin with `plugins.<id>.callTimeoutSeconds`. See [Installing Plugins → Call timeout](/wiki/installing-plugins#call-timeout-and-cancellation). |
| `pluginShutdownGraceSeconds` | `number` | `2` | Since v0.29.0. How long Tabularis lets in-flight plugin calls finish before stopping a plugin process (**Settings → Plugins → Plugin runtime → Shutdown grace period**). Values below 1 are treated as 1. Overridable per plugin with `plugins.<id>.shutdownGraceSeconds`. |
| `plugins` | `object` | `{}` | Per-plugin config, including optional interpreter overrides, plugin settings values and, since v0.26.0, `callTimeoutSeconds` (blank inherits `pluginCallTimeoutSeconds`, `0` disables the limit for that plugin). Since v0.29.0 also `shutdownGraceSeconds` (blank inherits `pluginShutdownGraceSeconds`). |
| `editorTheme` | `string` | `null` | Monaco editor theme ID. |
| `editorFontFamily` | `string` | `"JetBrains Mono"` | SQL editor font family. The picker offers bundled families that need no system install — JetBrains Mono, plus the ExtraBold and ExtraBold Italic weights added in v0.18.0 — alongside system fonts. |
| `resultFontFamily` | `string` | `"JetBrains Mono"` | Since v0.24.0. Font for result cells and inline editors. `"inherit"` follows the interface font; other values select a bundled or custom family. |
| `proxy` | `object` | see [Network](#network--proxies) | Since v0.24.0. Shared proxy `endpoint` (`protocol`, `host`, `port`, optional `username`) and, since v0.30.0, `modes` per category: `app_http` and `ai` (`system`, `custom`, `disabled`), `database` and `ssh_tunnel` (`custom`, `disabled`). The pre-v0.30.0 `enabled` and `scopes` fields are read once and migrated. Passwords stay in the keychain. |
| `aiProviderProxies` | `object` | `{}` | Since v0.24.0. Per-provider proxy settings with `mode`: `inherit`, `custom` or `disabled`, and an `endpoint` for custom mode. |
| `editorFontSize` | `number` | `14` | SQL editor font size in pixels (10–20). Since v0.29.0 also changed by the editor zoom shortcuts (`Cmd/Ctrl + =`, `-`, `0`). |
| `editorLineHeight` | `number` | `1.5` | SQL editor line height multiplier. |
| `editorTabSize` | `number` | `2` | SQL editor tab width. |
| `editorWordWrap` | `boolean` | `true` | Whether the SQL editor wraps long lines. |
| `editorShowLineNumbers` | `boolean` | `true` | Whether the SQL editor shows line numbers. |
| `editorHighlightInvisibleCharacters` | `boolean` | `true` | Since v0.28.0. Highlight hidden Unicode and look-alike characters in the SQL editor (**Settings → Appearance → SQL Editor → Show invisible characters**). |
| `editorVimMode` | `boolean` | `false` | Since v0.33.0. Vim keybindings in SQL editors, notebook cells included (**Settings → Appearance → SQL Editor → Vim Mode**). |
| `editorMinimap` | `boolean` | `false` | Since v0.33.0. Show the Monaco minimap in SQL editors (**Show Minimap**). |
| `editorRenderWhitespace` | `string` | `"selection"` | Since v0.33.0. Space and tab markers in SQL editors: `none`, `selection` or `all` (**Show spaces and tabs**). |
| `autocompleteKeywordCase` | `string` | `"match"` | Since v0.28.0. Case of keywords inserted by autocomplete: `match` (follows what you typed), `upper` or `lower`. |
| `editorAcceptSuggestionOnEnter` | `boolean` | `true` | Accept the highlighted autocomplete suggestion with Enter (**Settings → Appearance → SQL Editor → Accept Suggestion with Enter**). |
| `notifyLongQueries` | `boolean` | `true` | Since v0.28.0. Desktop notification when a long query finishes while the window is unfocused (**Settings → General → Query Execution**). |
| `notifyLongQueriesThresholdSec` | `number` | `20` | Since v0.28.0. Minimum run time, in seconds (1–3600), before a finished query triggers a notification. |
| `editorStatementRunButtons` | `boolean` | `true` | Since v0.35.0. Show a run button in the SQL editor's gutter on the first line of each statement (**Settings → General → Query Execution → Run buttons beside statements**). See [SQL Editor](/wiki/editor#run-the-statement-at-the-cursor). |
| `runStatementUnderCursor` | `boolean` | `true` | Run only the statement under the cursor when nothing is selected. See [SQL Editor](/wiki/editor). |
| `formatterKeywordCase` | `string` | `"upper"` | SQL formatter keyword case: `upper`, `lower` or `preserve`. |
| `formatterFunctionCase` | `string` | `"preserve"` | SQL formatter function-name case: `upper`, `lower` or `preserve`. |
| `formatterIndentStyle` | `string` | `"standard"` | SQL formatter indent style: `standard`, `tabularLeft` or `tabularRight`. |
| `formatterTabWidth` | `number` | `2` | SQL formatter indent width. |
| `formatterUseTabs` | `boolean` | `false` | Indent formatted SQL with tabs instead of spaces. |
| `formatterLinesBetweenQueries` | `number` | `1` | Blank lines the formatter keeps between statements. |
| `formatterDenseOperators` | `boolean` | `false` | Omit spaces around operators in formatted SQL. |
| `backupMode` | `string` | `"manual"` | When connection backups run: `manual`, `interval`, `onClose` or `onLaunch` (**Settings → Backup**). |
| `backupDirectory` | `string` | `""` | Directory backup files are written to. |
| `backupIntervalMinutes` | `number` | `1440` | Minutes between backups in `interval` mode. |
| `backupRetention` | `number` | `10` | Number of backup files kept before the oldest is rotated out. |
| `backupTarget` | `string` | `"local"` | Backup destination: `local` or `webdav`. |
| `backupWebdavUrl` | `string` | `null` | WebDAV collection URL backups are uploaded to. |
| `backupWebdavUsername` | `string` | `null` | WebDAV username. The password is stored in the OS keychain. |
| `databaseBackupPlan` | `object` | `null` | Since v0.30.0. The [scheduled database backup](/wiki/connections#scheduled-database-backups) plan: `enabled`, `connectionId`, optional `database`, `time` (`HH:mm`, default `02:00`), `timezone` (IANA name or `local`), `destinationDirectory`, `retention` (default 7), `includeStructure`, `includeData`. |

The in-app log viewer has its own backend settings and commands, but those are not stored as `loggingEnabled` or `maxLogEntries` fields in `config.json`.

## Application Logs

For debugging connection failures, plugin crashes, or unexpected behavior, Tabularis keeps an application log in memory. It is not written to a log file on disk unless you export it.

### Viewing Logs in the App

![Settings Logs tab showing application log entries, the level filter, Export Logs and Max Log Entries](/img/tabularis-settings-logs.png)

Open **Settings → Logs**. The tab lists the collected entries with their timestamp, level and message, and lets you:

- **Filter by level** (Debug, Info, Warn, Error).
- **Refresh** the list and **Clear Logs**.
- **Export Logs** to a `.log` file of your choice, ready to attach to a bug report.
- Turn **Enable Logging** off, or change **Max Log Entries** (100–10000 in steps of 100, default 1000). Logs are kept in memory only, so they are lost when the app quits; once the limit is reached the oldest entries are dropped.

The log level is Info by default. Since v0.28.0, launching with `--debug` raises it to Debug (in the app and in `--mcp` mode), which also includes the SQL statements logged by `sqlx`, and without `--debug` the `RUST_LOG` environment variable is honored: `RUST_LOG=trace` gives Trace, and a directive list such as `warn,sqlx=debug` uses the most verbose level it names. Unset or unparseable values fall back to Info. See [CLI](/wiki/cli).

### Terminal Output

The same messages are also printed to standard error. To watch them live, launch Tabularis from a terminal:

```bash
# Linux (on macOS run the binary inside the app bundle,
# e.g. /Applications/tabularis.app/Contents/MacOS/tabularis)
tabularis
```

Plugin drivers' standard error is inherited by the main process, so messages a plugin prints to stderr appear in that terminal too, not in **Settings → Logs**.

## Privacy & Telemetry

Tabularis is built with a strict zero-telemetry policy.

- **No analytics SDKs**: We do not embed Google Analytics, Mixpanel, Sentry (in production), or any third-party tracking library.
- **No crash reporting**: No automatic crash reports are sent anywhere.
- **No usage data**: Feature usage, query counts, session duration — none of this is tracked or transmitted.
- **Network requests made by Tabularis**:
  - Your configured database host(s)
  - The GitHub Releases API for update checks, if enabled: `api.github.com/repos/TabularisDB/tabularis/releases/latest` on the Stable channel, or `…/releases?per_page=30` plus the chosen release's `latest.json` on the Nightly channel
  - The Tabularium plugin registry (`registry.tabularis.dev` by default) and the plugin and theme downloads it points to, when you browse or install them
  - The changelog (`raw.githubusercontent.com/TabularisDB/tabularis/main/CHANGELOG.md`) for the What's New and release notes views
  - Your WebDAV server, if you back up connections to WebDAV
  - Your chosen AI provider endpoint (only if AI is enabled and you trigger it)
  - Any URLs referenced in plugins you have installed

You can verify all outgoing network connections using `lsof -i` (macOS/Linux) or Resource Monitor (Windows) while the application runs.

### Column Masking (Settings → Privacy)

Since v0.19.0, a **Privacy** tab in Settings controls sensitive-column masking in the results grid:

- an on/off toggle (masking is **on** by default),
- the column-name patterns, one per line, matched as case-insensitive substrings (password, email, token, ssn, … out of the box),
- per-connection overrides as `table.column` entries, one per line: an **Always mask** list (masked even when no pattern matches) and a **Never mask** list (never masked even when a pattern matches) — never-mask wins over always-mask, which wins over the name patterns.

![The Settings Privacy tab: the Mask sensitive columns toggle, the sensitive column name patterns list, and per-connection Always mask / Never mask overrides with a connection picker](/img/tabularis-privacy-settings.png)

Since v0.28.0 these settings are saved in `config.json` (`columnMaskingEnabled`, `columnMaskingPatterns`, `columnMaskingOverrides`) and survive a restart; before, they were reset every time the app started.

Masking is display-only: copy and export keep the real values. See [Data Grid → Column Masking](/wiki/data-grid) for the grid-side behavior.

## Resetting to Defaults

To reset all settings to factory defaults:
1. Close Tabularis completely.
2. Delete or rename the `config.json` file.
3. Relaunch Tabularis. A fresh `config.json` with all defaults will be created.

**Important**: This does NOT delete saved connections. Connection metadata is stored in a separate `connections.json` file in the same directory. To also remove connections, delete `connections.json`. Passwords stored in the OS keychain must be removed manually (via Keychain Access on macOS, Credential Manager on Windows, or `secret-tool` on Linux).
