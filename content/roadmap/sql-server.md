---
title: 'SQL Server driver'
slug: 'sql-server'
category: 'Driver'
status: 'done'
order: 1
progressDone: 3
progressTotal: 3
progressLabel: 'SQL Server is available in the plugin catalogue'
lede: 'Connect to Microsoft SQL Server, browse schemas and inspect execution plans with the SQL Server driver plugin on Linux, macOS and Windows.'
contributors:
    - username: debba
      role: Maintainer
    - username: FabioMalpezzi
      role: Contributor
links:
    - label: 'tabularis-sqlserver-plugin'
      href: 'https://github.com/TabularisDB/tabularis-sqlserver-plugin'
      external: true
    - label: 'Driver releases'
      href: 'https://github.com/TabularisDB/tabularis-sqlserver-plugin/releases'
      external: true
    - label: 'v0.23.0 release post'
      href: '/blog/v0230-postgres-plugin-migration-sql-files-storage-location'
    - label: 'Issue #150'
      href: 'https://github.com/TabularisDB/tabularis/issues/150'
      external: true
    - label: 'Phase 1 post'
      href: '/blog/sql-server-looking-for-contributors'
---

## From built-in to plugin

Work on [issue #150](https://github.com/TabularisDB/tabularis/issues/150) started with a built-in driver. The first milestones covered read-only connections, schema browsing, paginated queries and TLS settings. As the plugin protocol gained schema snapshots and execution plans, the team moved the driver to [its own repository](https://github.com/TabularisDB/tabularis-sqlserver-plugin).

The plugin kept the introspection queries, pagination rules and type handling from that work. It can now ship independently of the app. The [first public beta](https://github.com/TabularisDB/tabularis-sqlserver-plugin/releases/tag/v1.0.0-beta.1) shipped alongside Tabularis v0.23.0.

## What you can do

- Connect with SQL Server credentials, Windows/Kerberos integrated authentication or NTLM.
- Inspect schemas, tables, columns, keys, indexes, views, routines and triggers.
- Run queries with pagination and multiple result sets, edit rows and manage database objects.
- View estimated and actual execution plans in Visual EXPLAIN.

## Install and test the driver

Open **Settings → Plugins** and install **SQL Server** from the [driver catalogue](/plugins/drivers). For a manual installation, check the [release notes](https://github.com/TabularisDB/tabularis-sqlserver-plugin/releases) for a build compatible with your operating system and Tabularis version.

The [driver documentation](https://github.com/TabularisDB/tabularis-sqlserver-plugin#readme) covers authentication, TLS settings, supported types and current limitations. Report problems in the [plugin issue tracker](https://github.com/TabularisDB/tabularis-sqlserver-plugin/issues) with your SQL Server, driver and Tabularis versions.
