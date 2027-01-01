---
title: "MCP Server"
order: 9
excerpt: "Use Tabularis as an MCP server to let Claude Desktop, Claude Code, Codex, Grok Build, Devin Desktop, and Antigravity query your local databases."
category: "AI & MCP"
---

Tabularis includes a built-in **Model Context Protocol (MCP)** server. Once configured, external AI assistants — including **Claude Desktop**, **Claude Code**, **Grok Build** (formerly Cursor), **Devin Desktop** (formerly Windsurf), **Antigravity**, and **Codex** — can list your saved connections, inspect schemas, describe tables, and run SQL queries, all without leaving their chat interface.

Starting with v0.13.0, MCP operations are dispatched through the same driver registry the GUI uses — so connections backed by **plugin drivers** (installed from the [plugin registry](/wiki/installing-plugins)) work over MCP exactly like the built-in MySQL/MariaDB and SQLite drivers.

![MCP Server Integration](/img/tabularis-mcp-server.png)

## How It Works

Tabularis exposes an MCP server by running its own executable in a special `--mcp` mode. The MCP host (e.g. Claude Desktop) spawns the Tabularis binary as a child process and communicates over `stdin`/`stdout` using **JSON-RPC 2.0**, following the [MCP specification](https://modelcontextprotocol.io).

Tabularis exposes:

- **Resources** — read-only data the AI can access passively.
- **Tools** — callable actions the AI can invoke on your behalf.

No network port is opened. All communication happens locally via the process's stdio pipe.

## Quick Setup (One-Click Install)

Starting with v0.9.9, Tabularis lists every supported AI client, checks whether Tabularis is already configured in each one, and lets you install the MCP configuration in a single click:

1. Click the CPU icon (**MCP Server**) in the sidebar and open the **Setup** tab.
2. The **MCP Server Integration** panel lists every supported AI client alongside the resolved path to its config file, marking the ones where Tabularis is already **Installed**.
3. If you use Devin Desktop on Windows, launch it once before you click **Install Config** so it can import your Windsurf settings.
4. Click **Install Config** next to the client you want to connect. For file-based clients, Tabularis writes or patches the required `mcpServers` entry directly into the config file. For command-based clients it runs the client's own CLI instead — `claude mcp add --scope user ...` for Claude Code, `codex mcp add tabularis -- ...` for Codex.
5. Restart the target AI client. It will immediately see Tabularis as an available MCP server.

To teach Claude Code, Codex or Cursor how to use these tools safely, install the [Tabularis database skill](/skill).

### Supported AI Clients

| Client | Config file (Linux) |
|--------|---------------------|
| **Claude Desktop** | `~/.config/Claude/claude_desktop_config.json` |
| **Claude Code** | `~/.claude.json` |
| **Grok Build** (formerly Cursor) | `~/.cursor/mcp.json` |
| **Devin Desktop** (formerly Windsurf) | `~/.config/devin/mcp_config.json` |
| **Antigravity** | `~/.gemini/config/mcp_config.json` |
| **Codex** | `~/.codex/config.toml` (installed via `codex mcp add`) |

On macOS and Windows the paths are resolved automatically to their platform equivalents.

Cursor is now called Grok Build and still reads the same file. Windsurf is now called Devin Desktop: it uses a new file, but by default it still imports the old `~/.codeium/windsurf/mcp_config.json`. Existing setups keep working in both apps.

## Manual Configuration

If you prefer to configure it manually, select a client that is not installed yet: the right-hand pane shows a **Manual Configuration** block with the exact JSON to paste for file-based clients (or a **Manual Command** for Claude Code and Codex), with the correct binary path pre-filled for your system.

The block to add looks like:

```json
{
  "mcpServers": {
    "tabularis": {
      "command": "/path/to/tabularis",
      "args": ["--mcp"]
    }
  }
}
```

**Config file locations by platform:**

| Platform | Claude Desktop | Claude Code |
|----------|---------------|-------------|
| macOS | `~/Library/Application Support/Claude/claude_desktop_config.json` | `~/.claude.json` |
| Windows | `%APPDATA%\Claude\claude_desktop_config.json` | `%USERPROFILE%\.claude.json` |
| Linux | `~/.config/Claude/claude_desktop_config.json` | `~/.claude.json` |

Replace `/path/to/tabularis` with the actual path to the Tabularis binary on your system. After saving the file, restart the AI client.

For Claude Code, the equivalent manual command is:

```bash
claude mcp add --scope user tabularis /path/to/tabularis -- --mcp
```

For Codex:

```bash
codex mcp add tabularis -- /path/to/tabularis --mcp
```

## Connection access

To pause all MCP clients, turn off **MCP Server → Safety → Enable MCP access**. This blocks new requests for data and writes still waiting for approval, including requests from connected clients. Statements already sent to a database keep running. Turning access back on restores your existing client setup, connection lists and approval rules.

Open **MCP Server → Safety → Connection access**. By default you can select individual profiles under **Disabled connections**. To expose only selected profiles, turn on **Disable all connections for MCP by default** and choose the profiles in **Allowed connections for MCP**. New connections then stay hidden until you enable them.

Excluded connections are unavailable to MCP tools and resources, including direct requests by name or ID. [Read-only mode](/wiki/mcp-readonly-mode) and [approval gates](/wiki/mcp-approval-gates) still apply to allowed connections.

## Resources

Resources are read by the AI to understand your data environment without executing queries.

### `tabularis://connections`

Returns the list of all saved connections (id, name, driver, host, database). Passwords are never included.

**Example response:**
```json
[
  { "id": "abc123", "name": "Production PG", "driver": "postgresql", "host": "db.example.com", "database": "myapp" },
  { "id": "def456", "name": "Local SQLite", "driver": "sqlite", "host": null, "database": "/home/user/dev.db" }
]
```

### `tabularis://{connection_id}/schema`

Returns the table list for a specific connection. The `{connection_id}` can be the connection UUID or the exact connection name (case-insensitive). Partial names do not match.

**Example:**
```
tabularis://Production PG/schema
tabularis://abc123/schema
```

## Tools

Tools are actions the AI can call to retrieve or manipulate data.

### Output format

Since v0.25.0 every tool accepts an optional `output_format` argument with the values `json` (the default) and `toon`. TOON, [Token-Oriented Object Notation](https://github.com/toon-format/toon), encodes repeated records compactly and reduces the tokens an agent spends reading tabular results. The MCP transport stays JSON-RPC; only the text payload inside `content[0].text` changes. Calls that omit the argument receive the same pretty-printed JSON as before, and an unsupported value returns a `-32602` error before any connection is resolved or query executed.

**MCP Server → Safety → Tool output → Default output format** selects the encoding used when a call does not pass `output_format`. It is stored as `mcpOutputFormat` in `config.json`; a per-call argument always wins.

![MCP tool output settings with JSON and TOON choices](/img/tabularis-mcp-tool-output.png)

### `list_connections`

Returns the same safe connection list exposed by `tabularis://connections`. For multi-database connections (MySQL / MariaDB, and PostgreSQL since v0.29.0), every selected database is serialized — not just the first.

### `list_databases`

Lists the databases available on a multi-database connection.

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `connection_id` | `string` | Connection UUID or exact name |

### `list_schemas` and `list_objects`

Call `list_schemas` with `connection_id` to discover schema names and the kinds of objects the driver exposes. Pass a supported `kind` to `list_objects` (`table`, `view`, `materialized_view` or `routine`). Specify `schema` on connections with named schemas. PostgreSQL defaults to `public`. Unsupported kinds return an error.

Both calls accept `page_size` (default 100, maximum 500). Pass the returned `next_cursor` as `cursor` until it is null. Overloaded routines have separate entries with their signatures.

### `list_tables`

Lists tables for a connection.

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `connection_id` | `string` | Connection UUID or exact name |
| `schema` | `string` | Optional schema name. Defaults to `public` for PostgreSQL. |
| `database` | `string` | Optional, since v0.29.0. Database to target on a multi-database connection. Defaults to the connection's first database. |

### `describe_table`

Returns columns, foreign keys, and indexes for one table.

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `connection_id` | `string` | Connection UUID or exact name |
| `table_name` | `string` | Table to inspect |
| `schema` | `string` | Optional schema name. Defaults to `public` for PostgreSQL. |
| `database` | `string` | Optional, since v0.29.0. Database to target on a multi-database connection. Defaults to the connection's first database. |

### `run_query`

Executes a SQL query on a specific connection and returns the results.

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `connection_id` | `string` | Connection UUID or exact name |
| `query` | `string` | The SQL query to execute |
| `database` | `string` | Optional, since v0.29.0. Database to run the query on, for a multi-database connection. Defaults to the connection's first database. |
| `page_size` | `integer` | Optional for reads. Request up to 1,000 rows per page from a single execution. |
| `limit` | `integer` | Optional. Maximum number of rows to return (default `100`). If the query already has a smaller `LIMIT`, the query's `LIMIT` wins. |
| `output_format` | `string` | Optional. `json` (default) or `toon`. Available on every tool since v0.25.0. |

**Returns:** query results as JSON, or as TOON when requested. Results are capped at 100 rows per call unless the agent passes a different `limit`.

Before v0.29.0 these three tools always used the first selected database, so a query meant for another database returned no rows. Since v0.30.0 the `database` argument must name exactly one of the databases selected on the connection, and it is refused on file-based, folder-based and single-database drivers, so a tool call cannot reach a database the connection does not expose or open another SQLite file ([GHSA-9x4c-wq7x-5fjq](https://github.com/TabularisDB/tabularis/security/advisories/GHSA-9x4c-wq7x-5fjq)). When a `run_query` call with `database` needs [approval](/wiki/mcp-approval-gates), the approval dialog shows the target as `connection / database`, and the [AI Activity log](/wiki/ai-audit-log) records it.

**Example prompts:**

> "List all tables in my Production PG database."

> "Show me the last 10 orders placed today, joining `orders` with `customers`."

> "Which indexes are missing on the `events` table in my analytics database?"

Claude (or any connected AI) will call the appropriate tool with the resolved `connection_id`, then format the result into a readable answer.

### Paged results

For a read query, pass `page_size` to `run_query`. For example, `"limit": 500, "page_size": 50` requests up to 500 rows in pages of up to 50. Omitting `limit` keeps the 100-row default across the entire result.

1. Read page 1 from the reply. If it contains a handle, pass that handle and `"page": 2` to `fetch_result_page` for the next page. Page numbers start at 1.
2. Check the returned page count and truncation information. Reopening a page reads the same snapshot without executing the SQL again.
3. Call `close_result` with the handle when finished.

A snapshot belongs to its MCP session. It can expire after 15 minutes or be evicted earlier to make room. A page is limited to 256 KiB and a snapshot to 10,000 rows or 16 MiB. A driver may return fewer rows.

### Background reads

Use `start_query` for a long read. It returns a `job_id` immediately and applies the same access and approval rules as `run_query`. Pass the ID to `query_status` in the same MCP session. A completed job returns the first page and a handle for additional pages. Polling does not rerun the SQL.

Use `cancel_query` with the job ID to request cancellation. A status of `cancelled` means the query never started or the database confirmed it stopped. A plugin driver can report `cancel_unconfirmed`. The statement may still be running.

Up to four jobs can wait or run at once for up to 30 minutes each. Finished jobs remain available for up to 15 minutes, with a maximum of 64. Disconnecting ends the session and requests cancellation of its outstanding jobs.

### `open_in_editor`

Pass a saved `connection_id` and `query` to open a new console in the desktop app. Tabularis starts the app if necessary. By default the SQL waits for review. Set `run` to `true` only for a single read that needs no approval. Results stay in the app. You can also specify a target `database` and a tab `title`.

## Security Considerations

- The MCP server runs with the **same OS permissions** as your Tabularis process — it can read any database you have credentials for.
- MCP can use only saved connections enabled under [Connection access](#connection-access).
- Passwords and API keys are **never** exposed through MCP resources or tool outputs.
- By default, reads run without a prompt. Writes, DDL and unrecognized statements require [approval in Tabularis](/wiki/mcp-approval-gates). [MCP read-only mode](/wiki/mcp-readonly-mode) is opt-in and blocks those statements even if approval would otherwise be possible. As of v0.13.0 the safety classifier **fails closed on multi-statement payloads** (a stacked `SELECT 1; DROP TABLE …` can no longer pass as a read), and approver-edited queries are re-validated before execution. Since v0.28.0, reads that write (`SELECT … INTO`, locking clauses, side-effecting functions, `PRAGMA` assignments) are classified as writes, and on the built-in drivers queries on read-only connections run in a read-only transaction the database enforces; see [Read-only Mode](/wiki/mcp-readonly-mode#enforced-by-the-database).
- Plugin drivers reached over MCP run with timeouts and are terminated with the MCP subprocess — a wedged plugin can't block the request loop, and no plugin process is left orphaned.
- The MCP server communicates with the client locally over stdio. The client can send schema information and query results to its configured AI provider.

## Troubleshooting

**The AI client doesn't see Tabularis as a server**
- Verify the path in the config file points to the correct Tabularis binary.
- Restart the AI client after editing the config file.
- Check that the binary is executable (`chmod +x tabularis` on Linux/macOS).
- Use the **Install Config** button in Tabularis to let it write the correct path automatically.

**`run_query` returns "Connection not found"**

- Check **MCP Server → Safety → Connection access**. If connections are disabled by default, select the profile in the allowed list.
- Tool calls match by UUID or exact connection name (case-insensitive). Use `tabularis://connections` or `list_connections` to see the available identifiers.

**SSH works in Tabularis but MCP reports `Operation not permitted` on macOS**

- Check whether the MCP process can read the private key. See [SSH key access fails over MCP on macOS](/wiki/troubleshooting#ssh-key-access-fails-over-mcp-on-macos).

**A schema resource works but shows only the `public` schema on PostgreSQL**
- That is expected for the `tabularis://{connection_id}/schema` resource. Use `list_tables` or `describe_table` with an explicit `schema` argument when you need a different PostgreSQL schema.

**A plugin-driven connection returns `Unsupported driver: <id>`**
- Before v0.25.0 the standalone `--mcp` process built its driver registry once at startup, so a plugin installed or enabled in the GUI was invisible until the AI client restarted Tabularis. Since v0.25.0 the process rescans installed plugins on a registry miss (rate-limited to once every two seconds) and unregisters drivers that were disabled or uninstalled. If the error persists, check that the plugin is installed and enabled in **Settings → Plugins** and that the connection's driver id matches it.

**No resources appear in the AI client**
- Tabularis reads connections from `connections.json` in its config directory (or in the custom storage location, if you set one). If you haven't saved any connections yet, the resource list will be empty.

**The client shows "Config file not found (create manually)"**
- Tabularis could not resolve a config path for that client on your platform. Use the manual configuration block instead. When the path resolves, **Install Config** creates the config file and its directory if they do not exist yet.
