---
title: 'Wrapped 2026: How a database client became a community'
date: '2026-12-18T07:35:00Z'
authors: ['debba']
tags: ['community', 'open-source', 'milestone']
excerpt: "I called it debba.sql because I was building a database client for myself. Eleven months later, it took 58 repositories to put this post together."
og:
    title: 'Wrapped 2026: How a database client became a community'
    accent: '378 people'
    claim: 'The first year of Tabularis, in issues and pull requests.'
    image: '/img/posts/tabularisdb-wrapped-2026/cover.png'
    cover: '/img/posts/tabularisdb-wrapped-2026/cover.png'
---

# Wrapped 2026: How a database client became a community

![Wrapped 2026: How a database client became a community. January 26 to December 18.](/img/posts/tabularisdb-wrapped-2026/cover.png)

I was going to call it [`debba.sql`](/blog/from-zero-to-1000-github-stars). In my defense, I thought I was building a database client for myself.

I made the first repository public on January 26. Three days later, someone opened [issue #1](https://github.com/TabularisDB/tabularis/issues/1). They'd almost left it as a comment on Reddit. They wanted to double-click a cell, edit a few values and then decide whether to save the changes or roll them back.

I said I'd work on it. About an hour and a half later I [posted this screenshot](https://github.com/TabularisDB/tabularis/issues/1#issuecomment-3817429370) and asked, “What do you think?”

![The January 29 screenshot showing three pending edits and the Submit and Rollback buttons in Tabularis 0.7.0.](/img/posts/tabularisdb-wrapped-2026/january-grid.png)

Yes, that's a mix of Italian and English in the UI. And for anyone wondering, *pranzo* means lunch.

By that afternoon the feature was in 0.7.0. Please don't take this as a promise about response times.

## A few issues I went back to

In March, [someone reported](https://github.com/TabularisDB/tabularis/issues/102) that Tabularis was showing `null` for every PostgreSQL array. They included a tiny table and the SQL to reproduce the bug. I love getting reports like that. You can paste the whole thing into the editor and see exactly what went wrong.

The next day they [sent the fix](https://github.com/TabularisDB/tabularis/pull/105) as well.

In August, the gap between [asking to paste cells from a spreadsheet](https://github.com/TabularisDB/tabularis/issues/611) and [sending the code to do it](https://github.com/TabularisDB/tabularis/pull/612) was 50 seconds. I checked the timestamps.

Another one I like came from someone who [wanted an easy way to tell two MySQL connections apart](https://github.com/TabularisDB/tabularis/issues/189). One was local, the other was for testing. Someone else [picked that up in May](https://github.com/TabularisDB/tabularis/pull/241) and added a choice of icon and color for each connection.

I was curious how many people started out by opening an issue and eventually sent a PR. It turns out 90 people did both this year, and for **61 of them** the issue came first.

## October was busy

When I wrote [the first monthly update](/blog/tabularis-in-a-month), Tabularis had around 1,000 downloads. As of December 18, we've reached **250,000 downloads** across the whole ecosystem, including repeat downloads.

Counting people took a little more work. Someone might report a bug in the app, fix it in a driver and update the docs on the website. That's three repositories and one person.

![Cumulative issue and pull request authors grew from 1 in January to 124 in June, 215 in September, 297 in October and 378 by December 18.](/img/posts/tabularisdb-wrapped-2026/authors.png)

By the end of March, 55 people had opened an issue or a pull request. By June there were 124, by September 215, and today there are **378**. In October alone, **82 people** did that for the first time.

I wrote about [one week in October](/blog/one-week-of-tabularis-121-prs-27-new-contributors) while it was happening. Looking at the whole month now, we received 449 pull requests across all the projects. That's 14 short of the entire previous three months combined.

![Monthly issues and pull requests peaked in October at 238 issues and 449 pull requests. December is still in progress, with 187 issues and 276 pull requests by December 18.](/img/posts/tabularisdb-wrapped-2026/activity.png)

That tiny bar on the far left is the cell editing request. It had January all to itself, though to be fair, January started on the 26th for us. **December is still in progress.** I'm writing this on the 18th, and we're already at 187 issues and 276 pull requests this month, with 50 people joining in for the first time.

Some of the December changes are already in the grid, including [find and replace](https://github.com/TabularisDB/tabularis/pull/1732) and [sorting by multiple columns](https://github.com/TabularisDB/tabularis/pull/1764). We also added [Arabic](https://github.com/TabularisDB/tabularis/pull/1789) and [Indonesian](https://github.com/TabularisDB/tabularis/pull/1820), following [Vietnamese](https://github.com/TabularisDB/tabularis/pull/1329) in October and [Traditional Chinese](https://github.com/TabularisDB/tabularis/pull/1366) in November. The language menu has come a long way since that screenshot.

## Beyond the database client

If I'd done this count in March and looked only at the main repository, I'd have missed one pull request out of 33. Doing the same thing today, I'd miss **596 out of 1,741**. That's roughly one in three. From July through September alone, 196 of 463 went to other repositories.

### Tabularium

Our first plugin registry was a JSON file in a Git repository. To install a driver you had to know it existed, find the right GitHub release and download it yourself.

[Dominik Spitzli (@NewtTheWolf)](https://github.com/NewtTheWolf) built [Tabularium](https://github.com/TabularisDB/tabularium), which runs the [registry](https://registry.tabularis.dev), and [changed how you create a connection](https://github.com/TabularisDB/tabularis/pull/299). Now you open New Connection, look for your database and install the [driver](/plugins/drivers) right there. You can use Tabularium every day without ever hearing its name.

Dominik also made it possible for the registry to [pick up new releases and the README](https://github.com/TabularisDB/tabularium/pull/38) from a plugin's repository. That's one less copy of the installation instructions for authors to keep up to date.

You'll find themes there too. [@Detoy](https://github.com/Detoy) ported [Catppuccin](https://github.com/Detoy/tabularis-catppuccin-theme) and [Tokyo Night](https://github.com/Detoy/tabularis-tokyo-night-theme), and [@tosinxt](https://github.com/tosinxt) brought us [Rosé Pine](https://github.com/tosinxt/tabularis-rose-pine-theme).

### Tabularis Web

I [started working on the browser version](https://github.com/TabularisDB/tabularis/pull/676) in August. By the time we [released it in October](/blog/v0300-tabularis-web-result-charts-scheduled-backups), Dominik had put together [the Docker image](https://github.com/TabularisDB/tabularis/pull/1255) and [the instructions for running it on your own server](https://github.com/TabularisDB/website/pull/39).

![Tabularis Web showing a daily sales query and a line chart comparing orders with new customers.](/img/tabularis-web-browser.png)

I borrowed this screenshot from the release notes because it also shows [the charts](https://github.com/TabularisDB/tabularis/pull/1193) that [@itsmunzir](https://github.com/itsmunzir) added in the same release.

One detail I like came out of the [code review](https://github.com/TabularisDB/tabularis/pull/1290). If your query returns a single column of numbers, Tabularis will use the row number for the horizontal axis. You can plot the results straight away, even if it only occurred to you to draw a chart after you'd run the query.

### Tabularis Explain

For months I'd wanted to copy a query plan from the terminal, paste it into a browser and get the same graph I had in the desktop app. Eventually I [pulled the visualizer out of the app](/blog/extracting-visual-explain) so I could do just that.

![The original Visual EXPLAIN graph in Tabularis, with the most expensive steps highlighted.](/img/posts/archive/tabularis-visual-explain-graph-view-execution-plan.png)

[Thibaud Wajrock (@wajrock)](https://github.com/wajrock) [rebuilt the site](https://github.com/TabularisDB/explain-plan/pull/9) and added guides for the different databases. My favorite addition is the [encrypted share link](https://github.com/TabularisDB/explain-plan/pull/12). Now if I need a second opinion on a slow query, I can send someone the plan from [Tabularis Explain](https://explain.tabularis.dev) and they can poke around in it themselves.

In the desktop app, [@shu-chen-dot-ca](https://github.com/shu-chen-dot-ca) [gave the plan its own window and added a Loops column](https://github.com/TabularisDB/tabularis/pull/1368). A millisecond seems perfectly reasonable until you see how many times the database repeated that step.

### SQL Splitter

I can explain why [SQL Splitter](https://github.com/TabularisDB/sql-splitter) has its own repository with one line of SQL.

`SELECT 'one; two'; SELECT 3;`

Three semicolons, two statements. And that's before you get to comments or stored procedures. [@ymadd](https://github.com/ymadd) [wrote the splitter we use in Tabularis](https://github.com/TabularisDB/tabularis/pull/225) and maintains it as a library you can use in your own projects.

### The site you're reading

At one point we had 14 features on the homepage, all given roughly the same amount of space. I have a hard time leaving anything off that page once we've gone to the trouble of building it.

Thibaud [redesigned the homepage and the wiki](https://github.com/TabularisDB/website/pull/19). He kept four features up front and moved the rest to [their own page](/solutions). He wrote about [how he made those decisions](/blog/tabularis-dev-rebuild-story), with screenshots of the old site if you've forgotten what it looked like.

The site got 65 pull requests this year. Thibaud also added [a light theme](https://github.com/TabularisDB/website/pull/32) and [the contributor wall](https://github.com/TabularisDB/website/pull/51), and [@MythUp](https://github.com/MythUp) [updated the bounty board](https://github.com/TabularisDB/website/pull/6).

### The people maintaining the drivers

The PostgreSQL driver alone received 123 pull requests. Remember the arrays that showed up as `null` in March? In August, [@aesslinger](https://github.com/aesslinger) [fixed a similar problem with PostgreSQL enums](https://github.com/TabularisDB/tabularis-postgresql-plugin/pull/8). The grid now shows the label you chose.

Over in DynamoDB, [@fuleinist](https://github.com/fuleinist) [added a limit on scans and a way to see how much capacity they used](https://github.com/TabularisDB/tabularis-dynamodb-plugin/pull/38). Just this week, [@1-DARK](https://github.com/1-DARK) [fixed a bug in Trino](https://github.com/TabularisDB/tabularis-trino-plugin/pull/90) that could send the same query twice.

I wanted to thank everyone who agreed to look after a repository. As of December 18, **13 people** have the Maintain role across **14 repositories**, including SQL Splitter. GitHub doesn't tell me when each person took it on, so I've listed them by project.

| Project | Maintainer |
| --- | --- |
| [Cassandra](https://github.com/TabularisDB/tabularis-cassandra-plugin) | [@Mohamed-Fameen](https://github.com/Mohamed-Fameen) |
| [CockroachDB](https://github.com/TabularisDB/tabularis-cockroachdb-plugin) and [Trino](https://github.com/TabularisDB/tabularis-trino-plugin) | [@1-DARK](https://github.com/1-DARK) |
| [DynamoDB](https://github.com/TabularisDB/tabularis-dynamodb-plugin) | [@fuleinist](https://github.com/fuleinist) |
| [Elasticsearch](https://github.com/TabularisDB/tabularis-elasticsearch-plugin) | [@0xShinobi-dev](https://github.com/0xShinobi-dev) |
| [Firebird](https://github.com/TabularisDB/tabularis-firebird-plugin) | [@lejyfps](https://github.com/lejyfps) |
| [libSQL](https://github.com/TabularisDB/tabularis-libsql-plugin) | [@jonaspm](https://github.com/jonaspm) |
| [MongoDB](https://github.com/TabularisDB/tabularis-mongodb-plugin) | [@Robbyfuu](https://github.com/Robbyfuu) |
| [Oracle](https://github.com/TabularisDB/tabularis-oracle-plugin) | [@traustitj](https://github.com/traustitj) |
| [PostgreSQL](https://github.com/TabularisDB/tabularis-postgresql-plugin) | [@aesslinger](https://github.com/aesslinger) |
| [SQL Server](https://github.com/TabularisDB/tabularis-sqlserver-plugin) | [@saurabh500](https://github.com/saurabh500) |
| [SQL Splitter](https://github.com/TabularisDB/sql-splitter) | [@ymadd](https://github.com/ymadd) |
| [SQLCipher](https://github.com/TabularisDB/tabularis-sqlcipher-plugin) | [@aaravmaloo](https://github.com/aaravmaloo) |
| [SurrealDB](https://github.com/TabularisDB/tabularis-surrealdb-plugin) | [@itsmunzir](https://github.com/itsmunzir) |

## The numbers and the full report

Across the year so far, **378 people** opened an issue or sent a pull request. Of those, 152 opened issues only, 136 sent pull requests only and 90 did both.

- 242 people opened **992 issues**.
- 226 people sent **1,741 pull requests**. We merged **1,594** from 196 different authors.
- Within the TabularisDB organization, 49 people submitted 1,612 reviews on 674 pull requests.

I counted public activity from January 26 through the morning of December 18 UTC across [42 TabularisDB repositories](https://github.com/orgs/TabularisDB/repositories) and 16 independent projects. Of those 58 repositories, 39 received at least one issue or pull request. I excluded accounts GitHub marks as bots and counted each person once, including the 43 who contributed to more than one repository.

- [Read the full community report (PDF, 14 pages)](/docs/tabularisdb-wrapped-2026/TabularisDB-Wrapped-2026-Report.pdf), including the repository breakdown, maintainer credits and all 378 authors.
- [Browse the 10-slide Wrapped carousel (PDF)](/docs/tabularisdb-wrapped-2026/TabularisDB-Wrapped-2026-LinkedIn.pdf).
- Download the data [by month (CSV)](/docs/tabularisdb-wrapped-2026/Monthly.csv) or [by repository (CSV)](/docs/tabularisdb-wrapped-2026/Repositories.csv).

## Thank you

One of my favorite comments to get on GitHub is a very short one. “It works now.”

By then you've already taken the time to explain the problem, often with screenshots or a bit of SQL. Then you download another build, try the whole thing again and come back to let us know. On my end, that's often the only way I can be sure we've actually fixed it on your setup.

So if you've done that this year, thank you. And thank you to everyone who's spent time answering questions, translating Tabularis, reviewing code or looking after a plugin.

I'm still building the database client I wanted for myself. The funny thing is how many of the features I get to use now were someone else's idea.

Thank you also to our [sponsors and supporters](/sponsors) for helping keep Tabularis free and open source.

![Our 2026 sponsors and supporters include turboSMTP, Kilo Code, OpenAI, Anthropic, Neon, CodeRabbit, Blacksmith, DigitalOcean, Vercel, Usero, DevGlobe, Tolgee, 1Password, JetBrains, SignPath, Zeny and Nitrokey.](/img/posts/tabularisdb-wrapped-2026/sponsors.png)

If there's something you'd like to change about Tabularis, [open an issue](https://github.com/TabularisDB/tabularis/issues) or come and talk to us on [Discord](https://discord.com/invite/K2hmhfHRSt).

*Andrea Debernardi, creator and maintainer of Tabularis*
