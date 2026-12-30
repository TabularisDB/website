---
title: "MCP Approval Gates"
order: 9.3
excerpt: "Pause MCP writes (or every query) and require explicit user approval — with a pre-flight EXPLAIN plan rendered inside the modal."
category: "AI & MCP"
---

Approval gates are the middle ground between letting the agent do whatever it wants and locking the connection down with [Read-only Mode](/wiki/mcp-readonly-mode). They pause sensitive queries, show you the SQL, show you the **execution plan** before anything runs, and let you approve, edit, or deny.

This is the feature that makes "give your AI agent access to your production database" not entirely insane.

<video src="/videos/wiki/12-ai-approval-gate.mp4" controls muted playsinline loop autoplay controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture></video>

## How it works end-to-end

1. Agent calls `run_query` with `UPDATE orders SET status = 'shipped' WHERE id = 42`.
2. MCP server classifies it (`write`), and because **Approval mode** = `writes_only`, it doesn't dispatch yet. If the Tabularis app is not running, the call fails right away (see [below](#what-the-agent-experiences)).
3. MCP server checks whether the query is eligible for a plan preview, optionally requests a plan and writes a `pending_approval` file with the query + the plan as JSON.
4. The Tabularis main app, watching the directory via `notify`, picks up the file and pops up the **AI Approval Modal**:
   - Query in a Monaco editor (read-only by default; toggle "Edit before approving" to modify).
   - Pre-flight execution plan rendered with the same Visual Explain component used for ad-hoc EXPLAINs.
   - Optional reason field.
   - **Deny** / **Approve** buttons.
5. You decide. Tabularis writes a `decision` file.
6. The MCP server, polling every 500 ms, sees the decision:
   - **Approve** → executes (using the edited query if you changed it). Status: `success`.
   - **Approve + edited** → the edited SQL is **re-classified and re-checked against read-only mode** before executing (since v0.13.0 — an approved `SELECT` can't be flipped into an unchecked `DELETE` in the modal). Status: `success`; the audit log records the edited query (the one actually executed) together with the approval id.
   - **Deny** → returns `Query denied by user[: <reason>]` to the agent. Status: `denied`.
   - **Timeout** (default 120 s) → returns `Approval timed out after 120s — open Tabularis to approve writes`. Status: `timeout`.

Every outcome lands in the [audit log](/wiki/ai-audit-log) with the `approvalId` linking back to the request.

## Three modes

Set in **MCP Server → Safety → Approval gate → Approval required**:

| Mode          | What gets gated                                          | When to use                                               |
|---------------|----------------------------------------------------------|-----------------------------------------------------------|
| `off`         | Nothing. Queries dispatch immediately.                   | Local sandbox only.                                       |
| `writes_only` | Anything classified as `write`, `ddl`, or `unknown`.     | **Default.** Reads run without an approval prompt.       |
| `all`         | Every `run_query`, including `SELECT`.                   | Paranoid mode: review-before-execute every call.          |

The classifier is the same conservative one used for [read-only mode](/wiki/mcp-readonly-mode) — anything ambiguous is treated as a write. Better one false positive (you click Approve) than one false negative (an `UPDATE` slips through unwatched).

Since v0.28.0 the classifier treats side-effecting reads (`SELECT … INTO`, locking clauses, side-effecting PostgreSQL functions, SQLite `PRAGMA` assignments) as writes, and a query that skips approval because it was classified as a read runs in a read-only transaction on the built-in MySQL/MariaDB and SQLite drivers, so the database refuses any write the classifier missed. See [Read-only Mode → Enforced by the database](/wiki/mcp-readonly-mode#enforced-by-the-database).

## Per-connection override

Since v0.35.0 the connection editor has an **MCP query approval** choice: **Inherit global** (the default, showing the current global mode), **All queries**, **Writes only** or **Off**. It overrides the table above for that connection only; **Inherit global** switches back at any time.

- **Read-only comes first.** A saved read-only connection, a read-only driver or an [MCP read-only rule](/wiki/mcp-readonly-mode) rejects a write before approval, EXPLAIN or execution, even when the mode is **Off**. A query edited during approval is classified again.
- **Provider and plugin isolation.** Connections imported from a provider always inherit the host's mode, and the setting is not sent to plugins. Exported `connections.json` files omit it for connections that inherit.
- **Tabularis Web.** Only local administrators see the selector, and creating or duplicating a connection with an explicit override needs the same authorization.

The choice is on the **Advanced** tab of the connection editor.

![Connection editor, Advanced tab, with the MCP query approval list open on Inherit global, All queries, Writes only and Off](/img/tabularis-mcp-approval-per-connection.png)

## Row preview

For a supported PostgreSQL `UPDATE` or `DELETE`, **Row preview** shows the matching count and up to ten rows. If you edit the SQL, click **Refresh** to replace the stale preview. The approval dialog explains when a preview is unavailable.

The preview reads the data at the time shown. Concurrent changes, row policies and triggers can affect the final outcome. Review the SQL before approving it.

For eligible PostgreSQL updates and deletes, **Save rows for undo** keeps a local recovery file. See [Undo a write](/wiki/ai-audit-log#undo-a-write) for limits and retention.

## Pre-flight EXPLAIN

Since v0.37.0, SQL pre-flight accepts a single eligible SELECT or DML statement. It skips batches, DDL, unclassified SQL and requests that already start with EXPLAIN or ANALYZE. You can still review the SQL and approve or deny it when a plan is unavailable.

You see, before a single row is touched:

- How the planner will execute the query.
- Estimated rows, costs, joins.
- Sequential scans on millions of rows when there should have been an index lookup.
- Materialised CTEs, lock acquisition strategy, the works.

Pre-flight EXPLAIN is **best-effort**:

- Postgres → `EXPLAIN (FORMAT JSON)`.
- MySQL/MariaDB → `EXPLAIN FORMAT=JSON` (with appropriate version detection — same code path as the regular [Visual Explain](/wiki/visual-explain)).
- SQLite → `EXPLAIN QUERY PLAN`.

If `EXPLAIN` fails (for example, because of a syntax error or missing permission), the modal still shows up — with a "EXPLAIN unavailable" / "EXPLAIN failed: <error>" notice instead of the plan. You can still approve or deny: the failure to explain doesn't mean the query itself is broken.

To turn pre-flight off entirely, untick **Pre-flight EXPLAIN**.

:::newsletter:::

## Never miss a pending approval

An approval gate only helps if you notice it. When a pending approval appears, Tabularis can run an attention flow so the request reaches you even when the window is in the background. Two toggles under **MCP Server → Safety** control it, and both are on by default:

| Setting | Effect |
|---------|--------|
| **Bring approval dialog to the front** (`mcpApprovalAlwaysOnTop`) | Focuses Tabularis with a user-attention request and keeps it temporarily above other windows while the request is pending. |
| **Send notification and play sound** (`mcpApprovalNotifySound`) | Shows a native OS notification with a localized title and body and plays a short alert sound (on Linux the alert plays through the OS notification sound). |

Both labels are localized across all fifteen UI languages.

## What the agent experiences

The agent's `tools/call` request blocks until you decide (or the timeout fires). Most clients (Claude Desktop, Grok Build) handle this fine — the agent sees a normal long-running tool call.

Best practice for agents: their system prompt should mention that writes may be gated, so when the user is mid-conversation the agent doesn't conclude "tool unavailable" after a 30 s pause. Many clients already handle this.

The MCP server checks a heartbeat file (`tabularis.alive`) that the app refreshes every 5 seconds and treats as stale after 15 seconds. If Tabularis isn't running when the agent tries to write, the call fails immediately with `Tabularis app is not running — open it to approve writes` instead of waiting for the timeout. If the app closes while a request is pending, the call fails with `Tabularis app closed during approval — open it to approve writes`. Both cases are logged with status `host_unavailable`.

## File-queue protocol

The implementation is intentionally simple — a directory both processes can poll/watch:

```
<config dir>/pending_approvals/
  ├── {uuid}.pending.json    ← written by MCP server
  └── {uuid}.decision.json   ← written by Tabularis app
```

The directory lives in the Tabularis config directory (`~/.config/tabularis` on Linux, or your custom storage location).

`pending.json` carries the full payload (id, creation time, session id, connection id and name, query, kind, client hint, EXPLAIN plan or EXPLAIN error).
`decision.json` carries the `approvalId`, `decision` (approve/deny), an optional `reason`, an optional `editedQuery`, and `decidedAt`.

The Tabularis app cleans up consumed files automatically and runs a periodic janitor every 60 s that deletes entries older than 1 hour, so the directory never grows.

This file-queue design has one crucial property: **no IPC or shared runtime needed**. The MCP server has no `AppHandle`, no Tauri runtime, no socket — just files in the config directory. The app still has to be running to approve a request: without a live heartbeat, gated calls are rejected rather than queued.

## Configuration

```json
{
  "mcpApprovalMode": "writes_only",
  "mcpApprovalTimeoutSeconds": 120,
  "mcpPreflightExplain": true
}
```

Increase `mcpApprovalTimeoutSeconds` if you walk away from the keyboard often. The field in **MCP Server → Safety** accepts 10–600 seconds; keep it below what your AI client tolerates as a tool call duration. Most allow 5+ minutes.
