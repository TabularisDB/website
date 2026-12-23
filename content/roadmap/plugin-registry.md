---
title: 'Plugin registry platform'
slug: 'plugin-registry'
category: 'Ecosystem'
status: 'done'
order: 3
lede: 'Publish a plugin from its repository, sync releases and track downloads through Tabularium, the registry behind the in-app catalogue.'
contributors:
    - username: debba
      role: Maintainer
    - username: NewtTheWolf
      role: Registry platform lead
links:
    - label: 'Tabularium registry (live)'
      href: 'https://registry.tabularis.dev'
      external: true
    - label: 'Tabularium docs'
      href: 'https://docs.tabularium.wiki'
      external: true
    - label: 'Tabularium source'
      href: 'https://github.com/TabularisDB/tabularium'
      external: true
    - label: 'Issue #196'
      href: 'https://github.com/TabularisDB/tabularis/issues/196'
      external: true
---

## What shipped

Starting with Tabularis v0.16.0, plugin authors can publish updates through [Tabularium](https://registry.tabularis.dev). Dominik Spitzli (@NewtTheWolf) led the registry work tracked in [issue #196](https://github.com/TabularisDB/tabularis/issues/196). The registry also supports themes and other plugin types.

## How publishing works

1. Sign in with GitHub, GitLab, Gitea or Forgejo and link the repository you own.
2. Claim a plugin identifier and publish a release with a valid manifest. The registry checks the manifest and picks up new releases through webhooks.
3. Users install updates from the Tabularis catalogue. Release files stay in the author's repository. Tabularis checks the registry signature and the downloaded file's checksum.
4. Authors can follow download counts by plugin, version and platform.

## Resources

- [Publish a plugin](https://docs.tabularium.wiki/publishing/)
- [Read the manifest reference](https://docs.tabularium.wiki/manifest/)
- [Host a registry with Docker](https://docs.tabularium.wiki/deploy/docker/)
