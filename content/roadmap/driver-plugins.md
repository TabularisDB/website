---
title: 'More database drivers'
slug: 'driver-plugins'
category: 'Plugins'
status: 'in-progress'
order: 2
lede: 'Bring new databases to Tabularis and test how existing drivers handle different engines, versions and SQL dialects.'
links:
    - label: 'Issue #1145'
      href: 'https://github.com/TabularisDB/tabularis/issues/1145'
      external: true
    - label: 'Driver bounty board'
      href: '/plugins/bounties'
    - label: 'Driver catalogue'
      href: '/plugins/drivers'
---

## Find a database

Check the [driver catalogue](/plugins/drivers) first. If your engine is missing, visit the [bounty board](/plugins/bounties) to vote for a target, see who is working on it or request a new one. These are volunteer projects.

## Test an existing driver

A useful compatibility report includes the engine version, driver version, operating system and a small, reproducible example. Test connecting, browsing a schema and running a read-only query. Remove credentials and private data before sharing results.

## Start a plugin

Check [issue #1145](https://github.com/TabularisDB/tabularis/issues/1145) and the board for current claims. Agree on a first milestone with the maintainers before starting a separate plugin repository. Getting a connection, listing tables and running a first query gives other users something concrete to test.
