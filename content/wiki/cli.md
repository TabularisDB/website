---
title: "Command Line Interface"
order: 14.5
excerpt: "Launch Tabularis from the terminal: serve it to a browser with `web`, open Visual EXPLAIN files, run the MCP server, and debug."
category: "Reference"
---

Tabularis is primarily a desktop application, but its binary accepts a small set of command-line flags that extend how the app can be launched. You can serve the interface to a browser with `web`, open data files as tables, open a saved EXPLAIN plan straight into the Visual EXPLAIN viewer, start Tabularis as an MCP server for AI clients, or open the developer tools for troubleshooting.

The flags are parsed with [clap](https://docs.rs/clap), so `--help` and `--version` are always available.

## Invoking the Binary

The executable is named `tabularis` on all platforms. Where it lives depends on how Tabularis was installed:

| Platform | Typical path |
|----------|-------------|
| **Linux** (AppImage / tarball) | the extracted binary — e.g. `./tabularis` |
| **Linux** (distro package, AUR, Snap, Flatpak) | `tabularis` on your `PATH` |
| **macOS** | `/Applications/tabularis.app/Contents/MacOS/tabularis` |
| **Windows** | `%LOCALAPPDATA%\Programs\tabularis\tabularis.exe` |

All examples below use the short form `tabularis`. Substitute the full path if the binary is not on your `PATH`.

## Data Files

Since v0.33.0, passing only data files opens each of them as a table, as [Open data file…](/wiki/connections#open-a-data-file) does:

```bash
tabularis orders.csv trips.parquet
```

The launch counts as a data-file launch only when every argument is a data file (`.csv`, `.tsv`, `.tab`, `.json`, `.ndjson`, `.jsonl`, `.parquet`, `.pq`), given as a path or a `file://` URL. Relative paths resolve against the current directory, and files that do not exist are skipped. With any flag or other argument, the usual parsing applies. If Tabularis is already running, the files are handed to that instance. This is also how a file manager's **Open with** starts the app; see [Connection Management](/wiki/connections#open-a-data-file) for the registered file types.

## `--explain <FILE>`

Opens Tabularis directly into a standalone **Visual EXPLAIN** window for a previously-saved execution plan file. The main application window is not opened — this flag turns Tabularis into a dedicated plan viewer.

```bash
tabularis --explain /path/to/plan.json
```

This is useful when you:

- Received an EXPLAIN plan from a colleague and want to inspect it without setting up a connection.
- Captured the output of `EXPLAIN (FORMAT JSON)` or `EXPLAIN` from `psql` and want to see the interactive graph, table view, cost heatmap, and estimate-gap warnings described in the [Visual EXPLAIN](visual-explain) page.

### Supported formats

The file is auto-detected:

| Format | Source | How it is detected |
|--------|--------|-------------------|
| **Postgres JSON** | `EXPLAIN (FORMAT JSON [, ANALYZE, BUFFERS])` output | File starts with `[` or `{` |
| **Postgres text** | Default `EXPLAIN` output from `psql` | Lines contain the Postgres cost header (`cost=X..Y rows=N width=W`) |

Both estimated plans and `ANALYZE` plans are supported. When the file includes actual-row and actual-time data, the Visual EXPLAIN window enables the ANALYZE-only metrics (slowest step, estimate gap, buffer hits/reads) automatically.

If the file is not in one of the supported formats, Tabularis shows an error in the Visual EXPLAIN window and leaves the plan area empty. MySQL, MariaDB and SQLite plan files are not currently accepted through this flag — their formats are produced only when connected to a live server via the in-app **EXPLAIN** button.

### Behaviour notes

- The CLI-provided file path is consumed once. Navigating inside the Visual EXPLAIN window does not re-open the same file.
- The Visual EXPLAIN window offers the same views as the in-app EXPLAIN button: Graph, Diagram, Table, Stats, Raw and AI. The AI tab only appears when AI is enabled in **Settings → AI**.
- The file name appears in the window header (hover it for the full path), so you can keep multiple plans straight when comparing them.
- **Open file** loads another plan (the picker filters `.json` and `.txt`), and **Reload** re-reads the current file from disk.
- Opening a plan file from your file manager does not open it in Visual EXPLAIN. Since v0.33.0 Tabularis is registered as an alternate handler for data files, `.json` included, so **Open with** on a `.json` plan opens it as a data table; pass plan files with `--explain` instead.
- If Tabularis is already running, a second `tabularis --explain FILE` only brings the existing window to the front and the flag is ignored. Quit Tabularis first.

## `web`

Since v0.30.0, starts [Tabularis Web](/wiki/web-mode): an HTTP and WebSocket server that serves the Tabularis interface to a browser, without opening a desktop window. By default it opens your browser with a one-time sign-in link and runs until you stop it with `Ctrl+C`.

```bash
tabularis web
# Tabularis Web is available at http://127.0.0.1:8080
```

| Option | Purpose |
| :--- | :--- |
| `--host` | Bind address, `127.0.0.1` by default. A non-loopback address is refused unless remote authentication is fully configured. |
| `--port` | Bind port, `8080` by default. There is no fallback when the port is taken. |
| `--no-open` | Do not open a browser, and do not print the one-time access URL. For services and remote deployments. |
| `--auth` | Remote authentication: `password` or `proxy`. Requires `--public-url` and `--allowed-origin`. |
| `--public-url` | Public origin the browser uses, for example `https://tabularis.example.com`. HTTPS, or HTTP on a loopback host only. No path, query or credentials. |
| `--allowed-origin` | Allowed browser origin. Repeat it for each origin; the public URL must be one of them. |
| `--trusted-proxy` | Source CIDR of a proxy allowed to send `X-Forwarded-For`. Repeatable, empty by default. |
| `--allow-high-risk` | Give remote sessions administrator rights (tunnels, plugins, backups, settings). Never for shared deployments. |
| `--server-file-browser-root` | A server directory the browser may browse. Repeatable; remote sessions also need `--allow-high-risk`. |
| `--web-root` | Serve the UI from another built folder. For development only: the server and the UI must come from the same release. |
| `--base-path` | Since v0.34.0. Public mount path, for example `/tools/database/`; the reverse proxy must strip it. See [Serving Under a Sub-Path](/wiki/web-remote-access#serving-under-a-sub-path). |
| `--connection-mode` | `standalone` (default) or `managed-only`. Since v0.34.0 `managed-only` is enforced: users cannot create, change, import, export or test connections. Requires `--auth` and cannot be combined with `--allow-high-risk`. See [Managed Connections](/wiki/web-remote-access#managed-connections). |
| `--managed-allow-branding` | With `--connection-mode`, lets users change connection colors and icons. |
| `--managed-allow-organization` | With `--connection-mode`, lets users change connection groups and tags. |

The login password and the proxy secret are read from `TABULARIS_WEB_PASSWORD` and `TABULARIS_WEB_PROXY_SECRET`, never from the command line, and the [provisioning API](/wiki/web-remote-access#provisioning-api) token from `TABULARIS_PROVISIONING_TOKEN` or `TABULARIS_PROVISIONING_TOKEN_FILE`. See [Remote Access & Reverse Proxy](/wiki/web-remote-access) for remote deployments.

## `--mcp`

Starts Tabularis in **Model Context Protocol** mode instead of launching the GUI. In this mode the process speaks JSON-RPC 2.0 over `stdin`/`stdout` and is meant to be spawned as a child process by an MCP host like Claude Desktop, Claude Code, Codex, Grok Build, Devin Desktop, or Antigravity.

```bash
tabularis --mcp
```

You will normally never run this command yourself — the one-click install on the **MCP** page (sidebar) configures each client, either by writing its config file or by running its CLI (Codex). See the [MCP Server](mcp-server) page for the full integration.

## `--debug`

Opens the WebView DevTools automatically when the main window appears, and re-enables the native right-click menu that Tabularis normally suppresses. Since v0.28.0 it also raises the log level from Info to Debug, which includes debug output from dependencies such as the SQL statements logged by `sqlx`. This applies in `--mcp` mode as well, where logs go to standard error only, so the JSON-RPC stream on standard output stays clean.

Without `--debug`, the `RUST_LOG` environment variable sets the level (since v0.28.0): `RUST_LOG=trace` gives Trace, and a directive list such as `warn,sqlx=debug` uses the most verbose level it names, here Debug. Unset or unparseable values fall back to Info.

```bash
RUST_LOG=debug tabularis
```

```bash
tabularis --debug
```

Logs are captured in the in-app log buffer and can be viewed from **Settings → Logs** regardless of whether `--debug` is set. See [Configuration → Application Logs](/wiki/configuration#application-logs).

## `--version` and `--help`

Standard clap-provided flags:

```bash
tabularis --version
tabularis --help
```

`--help` prints the full list of flags and their descriptions — useful after an update to confirm which options are available in the installed build.

## Flag Precedence

Some flags are mutually exclusive by behaviour:

- **`web` conflicts with `--mcp` and `--explain`.** It starts the browser server only, so it cannot be combined with either.
- **`--mcp` wins over everything.** If `--mcp` is set, Tabularis runs the MCP server loop and never builds the Tauri GUI, so `--explain` is ignored and `--debug` only raises the log level (since v0.28.0).
- **`--explain` suppresses the main window.** Only the Visual EXPLAIN window opens; closing it exits the app.
- **`--debug`** opens DevTools on the main window only. Combined with `--explain`, the main window is closed, so the Visual EXPLAIN window gets no DevTools.
- **A running instance takes over.** If Tabularis is already open, launching it again (with or without `--explain` or `--debug`) only focuses the existing main window. Since v0.33.0, data files passed to the second launch are opened by the running instance. `--mcp` is not affected, because it never starts the GUI.

Platform launch arguments (macOS `-psn_*` and `tabularis:` URLs) are ignored, and a launch made only of them starts the default GUI. Any other argument that fails to parse, such as a bare path that is not a data file, prints clap's error and exits.
