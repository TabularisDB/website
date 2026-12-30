---
section: 'solutions'
title: 'For AI Agents: The MCP-native Database Client'
metaTitle: 'The MCP-native Database Client for AI Agents | Tabularis'
order: 1
excerpt: 'Connect your AI agent to Tabularis through its MCP server. Inspect schemas and run queries with approval for writes by default.'
description: 'Tabularis is an open-source SQL workspace for MySQL/MariaDB, SQLite and PostgreSQL, with 30+ additional drivers available through plugins. Its MCP server lets AI agents explore schemas and run queries, with approval required for writes by default.'
image: '/img/tabularis-mcp-server.png'
audience: 'Developers using AI coding agents'
useCase: 'MCP-native database access'
format: 'Landing'
---

# The database client your AI agent can actually use.

If you use **Claude Code**, **Grok Build** (formerly Cursor), or **Devin Desktop** (formerly Windsurf) for day-to-day development, you've already hit this wall: the agent is great at reasoning about SQL, but it has no reliable way to _see_ your real database. You end up pasting schemas into chat, handing it CSVs, or writing throwaway Python scripts that leak credentials and go stale the moment a table changes.

**Tabularis** closes that gap. It's a full-featured open-source desktop SQL client with a **Model Context Protocol** server, so your AI agent can inspect your real schema and run queries through the same connections you already manage — without duplicating config, without pasting secrets, without building your own bridge.

![Tabularis MCP server integration modal](/img/tabularis-mcp-server.png)

## The problem MCP-native solves

Most database clients were designed in a world where a human writes every query. In 2026, a lot of real SQL is drafted, iterated, and sometimes executed by an AI agent running in your editor.

Plugging those agents into your databases usually looks like one of these:

- **Paste-the-schema-into-chat** — lossy, manual, expensive on every turn.
- **One-off Python/Node scripts with hardcoded creds** — brittle, insecure, duplicates the connection setup you already did in your SQL client.
- **Hosted "AI + DB" platforms** — send your schema and data to someone else's cloud.

All three work until they don't. Tabularis gives you a fourth option that feels obvious once you've used it: **your desktop SQL client is the bridge.**

## How it works

1. You already use Tabularis to manage connections (MySQL/MariaDB, SQLite, PostgreSQL or another database from the [driver catalog](/plugins/drivers)), write queries, and inspect schemas.
2. You run `tabularis --mcp` — or click **Install Config** in `MCP Server → Setup`.
3. Your MCP client can use the [MCP tools](/wiki/mcp-server#tools) to explore the database and work with queries.
    - `list_connections` — enumerate your saved connections.
    - `list_databases` — list databases available for a connection.
    - `list_schemas` and `list_objects` — discover schemas, views and routines.
    - `list_tables` — tables in a connection, optionally filtered by schema.
    - `describe_table` — columns, indexes, foreign keys, full schema context.
    - `run_query` — execute a query under the connection’s permissions and MCP safety settings.
    - `fetch_result_page` and `close_result` — page through a result and release it.
    - `start_query`, `query_status` and `cancel_query` — run and manage background reads.
    - `open_in_editor` — bring the SQL into a desktop console for review.
4. Your credentials never leave your machine. Your agent uses the _same_ connection profile you use manually — no duplication, no drift.

## Why this is different from bolt-on AI

Every database client will have some form of AI assist in the next 12 months. That's table stakes. **MCP-native is a different category.**

A bolt-on AI assistant lives _inside_ the client and calls an LLM on your behalf for things like text-to-SQL. An MCP-native client exposes your database _to_ the agent that lives in your editor. The agent is the one working — Tabularis is the trusted, local, auditable substrate it operates on.

That flips the value prop: Tabularis isn't competing with your AI tools. It's the infrastructure that makes them actually useful against production-shaped schemas.

## What you get

### Schema-aware queries, not guesses

The agent inspects the real schema before writing SQL. Fewer hallucinated column names. Queries that respect your actual foreign keys, indexes, and constraints.

### One connection config, everywhere

Save a connection once in Tabularis. Use it manually. Use it from the AI. No `.env` file to keep in sync, no credentials in chat logs.

### Supported MCP clients

Claude Desktop, Claude Code, Grok Build, Devin Desktop, Antigravity, Codex — one-click install for all of them from Settings, or drop a config block into the relevant file by hand.

### Plugin drivers included

MCP uses the same saved connections and [driver plugins](/plugins/drivers) as the SQL workspace.

### Safety gates that fail closed

By default, reads run without a prompt. Writes, schema changes and unrecognized statements require [approval in Tabularis](/wiki/mcp-approval-gates). To block them outright, enable [MCP read-only mode](/wiki/mcp-readonly-mode) globally or for individual connections. The classifier fails closed on anything ambiguous — including stacked multi-statement payloads — and approver-edited queries are re-validated before execution.

You can pause access for all MCP clients from [Safety](/wiki/mcp-server#connection-access). For eligible PostgreSQL updates and deletes, [AI Activity](/wiki/ai-audit-log#undo-a-write) can restore captured rows if they have not changed since the write.

### Local-first by design

The MCP server runs locally and connects directly to your databases. The MCP client receives tool results and may send them to its configured AI provider.

### Every major provider for in-app AI too

If you also want Text-to-SQL and query explanation inside Tabularis itself, pick from a ChatGPT Plus or Pro plan (no API key needed), OpenAI, Anthropic, MiniMax, OpenRouter, Requesty, API Route, **Ollama (fully local)**, any OpenAI-compatible endpoint (Groq, Perplexity, Azure, LocalAI), or an installable assistant package such as Google Gemini.

## Get started in under 2 minutes

1. [Download Tabularis](/download) for Windows, macOS, or Linux.
2. Connect to a database.
3. Open **MCP Server → Setup** and click **Install Config** for your AI client.
4. Restart the client. Ask your agent to `list_tables` — you'll see your real schema come back.

## Best fit

- Developers who already use Claude Code, Grok Build, or Devin Desktop daily.
- Teams standardizing on local-first, auditable AI workflows.
- Anyone tired of pasting schema JSON into chat windows.

## Not the best fit

- Teams that don't use AI agents in their database workflow at all — you'll still get a great SQL client, but the MCP angle won't matter.
- Users looking for a hosted agent platform with a cloud database backend. Tabularis is desktop-first.
- Organizations that have already invested in a custom internal integration stack and want to keep it.

## Related

- [MCP server setup and configuration](/wiki/mcp-server)
- [AI assistant inside Tabularis](/wiki/ai-assistant)
- [Why Tabularis vs. DBeaver](/compare/dbeaver-alternative)
- [PostgreSQL client workflow](/solutions/postgresql-client)
- [SQL notebooks for analysis](/solutions/sql-notebooks)

## Next steps

- [Download Tabularis](/download)
- [Read the MCP setup guide](/wiki/mcp-server)
- [Browse the full plugin registry](/plugins)
