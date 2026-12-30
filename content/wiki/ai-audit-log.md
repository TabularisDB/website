---
title: "AI Audit Log"
order: 9.1
excerpt: "Local-only log of every MCP tool call your AI agent makes. Filter, export, group into sessions, replay as a notebook, jump straight into Visual Explain."
category: "AI & MCP"
---

![AI Audit Log](/img/tabularis-ai-audit-log.png)

The [Tabularis MCP server](/wiki/mcp-server) records activity locally. A background query produces one entry when it ends. You can use the log in three ways.

1. **Forensics** — exactly which agent ran which query against which database, when, and what came back.
2. **Replay** — turn an entire AI session into a `.tabularis-notebook` and re-run it cell by cell.
3. **A direct line into Visual Explain** — one click on any `run_query` row opens the Visual Explain modal with the query already loaded.

Tabularis stores the log locally. An MCP client may send queries and results to its configured AI provider.

## Where to find it

**MCP Server → Activity** (the CPU icon in the sidebar opens the MCP page; the **Activity** tab hosts the audit log). The same panel is also available in **Settings → AI Activity**. Two sub-tabs:

- **Events** — flat table of every MCP tool call with filters and exports.
- **Sessions** — same data grouped by session, with a "Export as Notebook" button per session.

## What gets recorded

Each entry in the audit log contains the following fields.

| Field            | Notes                                                                                              |
|------------------|----------------------------------------------------------------------------------------------------|
| `id`             | UUID v4 for the event itself.                                                                      |
| `sessionId`      | UUID v4 grouping events from the same agent burst (see *Sessions* below).                          |
| `timestamp`      | ISO 8601, UTC.                                                                                     |
| `tool`           | The [MCP tool](/wiki/mcp-server#tools) or an `undo_write` action.            |
| `connectionId` / `connectionName` | The connection the call hit (null for `list_connections`).                        |
| `database`       | Since v0.29.0. The target database when the tool call passed a `database` argument (`list_tables`, `describe_table`, `run_query`); omitted otherwise. Recorded for blocked, denied and timed-out calls too. |
| `query`          | SQL text for query events.                                                              |
| `queryKind`      | `select` · `write` · `ddl` · `unknown`. Conservative: anything ambiguous → `unknown`.              |
| `durationMs`     | Wall time the MCP server spent on the call.                                                        |
| `status`         | `success` · `blocked_readonly` · `denied` · `timeout` · `cancelled` · `blocked_pending_approval` · `error`.              |
| `rows`           | Rows returned by `run_query`, or the number of tables/databases returned by the list tools. Affected rows are not recorded. |
| `error`          | Failure message — the driver error verbatim, or the gate message for blocked, denied, timed-out and host-unavailable calls. |
| `clientHint`     | What the agent told us in `initialize` — usually `claude-desktop`, `cursor`, etc.                  |
| `approvalId`     | Set when the call went through the [approval gate](/wiki/mcp-approval-gates).                       |

Clicking any row opens the **Event details** modal with the full record — including the complete query text, the originating client, and the approval id when present.

When an event has a target database, the events table and the details modal show the connection as `connection / database`, the same format as the approval dialog.

![Event details modal](/img/tabularis-ai-audit-log-event-details.png)

## Undo a write

**MCP Server → Safety → Save rows for undo** is on by default. With activity logging enabled, Tabularis saves a copy of the rows affected by eligible PostgreSQL writes in a local recovery file. This file contains actual database values. Deleting the activity entry also deletes the file. Turning capture on after a write cannot recover those rows.

Open the event in **AI Activity**, choose **Undo write**, review the connection and confirm **Restore rows**. If any captured row has since changed, Tabularis restores none of them. Check the conflicting rows before deciding how to proceed.

Recovery applies to a single supported `UPDATE` or `DELETE` on one table with a primary key. Changes to the key, triggers, cascading changes and writes too large to capture can prevent recovery. The event explains why undo is unavailable. Schema changes cannot be undone here.

## Sessions

![Sessions tab](/img/tabularis-ai-audit-log-sessions.png)

A **session** is a contiguous burst of MCP activity. The session id rotates whenever there's a quiet gap longer than `aiSessionGapMinutes` (default: **10 minutes**) between two tool calls. Session state is shared by all MCP clients, so two agents running at the same time end up in the same session. Each event is tagged with the client that most recently connected, and the session card shows the client of its first event. This makes it easy to look back at "what did Claude do for me yesterday afternoon" without scrolling through thousands of unrelated events.

Each session card shows:

- Client name (`claude-desktop`, `cursor`, `windsurf`, …)
- Connections touched
- Event count + run_query count
- Start/end timestamps
- An **Export as Notebook** button

## Export as Notebook

Click **Export as Notebook** on any session and Tabularis builds a valid `.tabularis-notebook`:

- A markdown header cell with the session metadata (client, connections, event count, time range).
- One SQL cell per `run_query` event, in chronological order. Cell names are derived from the first `--` comment in the query when present, or `Query N` otherwise.
- Markdown context cells for `list_tables` / `describe_table` calls so you keep the agent's investigation trail.

Results are intentionally **not embedded** — opening the notebook re-executes the cells against the live database. This matches how every other notebook in Tabularis behaves.

This is the easiest way to:

- Send a colleague the exact sequence of queries an agent generated for review.
- Diff "what the agent thought it was doing" vs. "what actually changed".
- Keep a reproducible record of an investigation alongside a PR.

## Open in Visual Explain

Query entries for `run_query` and `start_query` in the **Events** tab have an *Open in Visual Explain* icon. Clicking it opens the same Visual Explain modal you get from the [query editor](/wiki/visual-explain), with the query and connection already populated. EXPLAIN runs immediately. Useful when you spot a slow query in the log and want to know why.

:::newsletter:::

## Storage and rotation

The log lives at:

```
~/.config/tabularis/ai_activity.jsonl
```

(Equivalent app-config dir on macOS and Windows.)

It's **append-only JSON Lines** — one event per line, written atomically. When the active file reaches `aiAuditMaxEntries` (default **5,000**) it gets rotated to `ai_activity.1.jsonl`, the previous archives shift down, and the oldest (`ai_activity.5.jsonl`) is dropped. The Events tab reads across all five archive files plus the active one, so the rotation is invisible to you.

You can clear the entire log from the panel (**Clear** button — confirmation required), or export everything as JSONL or CSV before clearing. Since v0.29.0 the CSV export has a `database` column after `connection_name`. Lines written by older builds, without the field, still load.

## Configuration

These keys have no control in the UI; set them directly in `config.json`:

```json
{
  "aiAuditEnabled": true,
  "aiAuditMaxEntries": 5000,
  "aiSessionGapMinutes": 10
}
```

Set `aiAuditEnabled` to `false` to turn the log off entirely; the MCP server then runs the original code path with zero overhead.

## Privacy considerations

Recovery files can contain complete row values, even when the query mentions only a key. The log captures full SQL text. If your queries embed parameter values (which they often do when generated by an agent), those values will be on disk. The log is local-only — Tabularis never uploads it — but treat the file as you would `~/.bash_history`: it can contain credentials or PII if your queries do.

A future release will add optional query masking (parameter placeholders only). Until then, **Clear** wipes the entire history with one click.
