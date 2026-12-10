---
title: Privacy Policy
updated: December 2026
---

This policy explains how personal data is collected and used on tabularis.dev, in particular when you subscribe to the newsletter, answer the user survey or contact us about sponsorship. It is provided under Articles 13 and 14 of the EU General Data Protection Regulation (GDPR, Regulation (EU) 2016/679). The [desktop app section](#desktop-app-privacy) explains what happens when you connect to a database or use online features. Cookies and local storage are covered in the [Cookie Policy](/cookie-policy).

## Code signing policy

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

This policy covers stable Windows releases of Tabularis. For a signed installer, the **Digital Signatures** tab in the file’s Windows properties identifies the publisher as **SIGNPATH FOUNDATION**. Earlier releases, including 0.35.0 as originally published, have unsigned installers.

| Role | Project members and responsibilities |
| --- | --- |
| Committers and reviewers | [debba](https://github.com/debba), [NewtTheWolf](https://github.com/NewtTheWolf), [wajrock](https://github.com/wajrock) and [itsmunzir](https://github.com/itsmunzir) maintain the [source repository](https://github.com/TabularisDB/tabularis) and review contributions. |
| Release signing approver | [Andrea Debernardi (debba)](https://github.com/debba) reviews and approves production signing requests in SignPath. |

Signing takes place during the release build. SignPath receives the build artifacts and the information identifying their source. Your database credentials, queries and results are not part of a signing request. See [desktop app privacy](#desktop-app-privacy), the [SignPath privacy policy](https://signpath.io/privacy-policy) and the [Foundation’s signing terms](https://signpath.org/terms).

## Desktop app privacy

Tabularis can be used without a Tabularis account. The desktop app does not send usage telemetry or automatic crash reports.

- **Database connections and backups.** Queries go to the database you connect to. If you configure a WebDAV backup, the app sends the backup to the server you choose.
- **Updates and extensions.** When update checks are enabled, the app contacts GitHub for release information. GitHub also serves release notes and downloads. Browsing or installing extensions contacts the configured registry and its download hosts. Those services receive ordinary network request information such as your IP address. Plugin download requests can also include the plugin version and target platform. See the [GitHub privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
- **Optional AI features.** When you use an AI feature, the configured model endpoint receives the prompt and relevant context, which may include SQL or schema information. For a hosted model, the provider’s privacy policy applies, for example [OpenAI’s](https://openai.com/policies/privacy-policy/) or [Anthropic’s](https://www.anthropic.com/legal/privacy). You can also configure a local model. See the [AI settings and providers](/wiki/ai-assistant).

## Data controller

**{{CONTROLLER_NAME}}**<br />
{{CONTROLLER_ADDRESS}}<br />
VAT number: {{CONTROLLER_VAT}}<br />
Email: [{{CONTROLLER_EMAIL}}](mailto:{{CONTROLLER_EMAIL}})

## What data we collect and why

### Newsletter

- **Data:** your email address, plus the date, page and IP address of the signup as recorded by the mailing list provider. If you confirm the subscription, we also see aggregate delivery statistics such as opens and clicks.
- **Purpose:** sending news about Tabularis releases, blog posts and the project.
- **Legal basis:** your consent (Art. 6(1)(a) GDPR), given by ticking the checkbox on the form. You can withdraw it at any time with the unsubscribe link in every email or by writing to us.

### User survey

- **Data:** your answers (role, databases you use, priorities, free-text feedback), your email address and, if you tick it, your choice to also join the newsletter.
- **Purpose:** understanding how Tabularis is used to plan its development, and following up on your feedback.
- **Legal basis:** your consent (Art. 6(1)(a) GDPR). You are only added to the newsletter if you explicitly ask for it.

### Sponsor contact form

- **Data:** first and last name, company, email address, website and the message you write.
- **Purpose:** answering your sponsorship enquiry and, if it goes ahead, arranging the sponsorship.
- **Legal basis:** steps taken at your request before entering into an agreement (Art. 6(1)(b) GDPR) and your consent (Art. 6(1)(a) GDPR).

### Spam protection

- **Data:** your IP address and technical browser signals, processed by Cloudflare Turnstile and by our form proxy when a form is submitted. They are used only for the check and are not stored by us.
- **Purpose:** keeping bots and abusive signups out of the forms.
- **Legal basis:** our legitimate interest in protecting the service (Art. 6(1)(f) GDPR).

### Website visits

Hosting and analytics are described in the [Cookie Policy](/cookie-policy): page views are measured with self-hosted Matomo with anonymised IP addresses, and the hosting provider keeps standard server logs for security and operation.

## Who processes your data

We do not sell or rent your data and do not share it with anyone for their own marketing. It is handled only by the providers below, which act as data processors on our behalf.

| Provider                                                | Role                                                           | Location               |
| ------------------------------------------------------- | -------------------------------------------------------------- | ---------------------- |
| [EmailChef](https://www.emailchef.com/privacy-policy/)  | Mailing list, stores form submissions and sends the newsletter | Italy (EU)             |
| [Cloudflare](https://www.cloudflare.com/privacypolicy/) | Form proxy (Workers) and spam protection (Turnstile)           | United States / global |
| [Vercel](https://vercel.com/legal/privacy-policy)       | Website hosting                                                | United States / global |

Transfers to the United States rely on the EU-U.S. Data Privacy Framework, to which these providers are certified, or on the European Commission's Standard Contractual Clauses.

## How long we keep it

- **Newsletter:** until you unsubscribe or ask us to delete your data.
- **Survey answers:** up to 24 months, after which they are deleted or kept only in anonymous, aggregate form.
- **Sponsor enquiries:** up to 24 months after our last contact, or longer if a sponsorship agreement requires it for accounting and tax purposes.

## Your rights

You can ask to access, correct or delete your data, to restrict or object to its processing, and to receive it in a portable format (Articles 15 to 21 GDPR). Where processing is based on consent, you can withdraw it at any time without affecting what was done before. To exercise any of these rights, write to [{{CONTROLLER_EMAIL}}](mailto:{{CONTROLLER_EMAIL}}).

You also have the right to lodge a complaint with a supervisory authority. In Italy this is the [Garante per la protezione dei dati personali](https://www.garanteprivacy.it).

## Is providing data required?

No. Everything on this website can be used without giving us any personal data. The email address and the consent checkbox are required only to submit a form; without them we cannot handle that request.

## Changes to this policy

We may update this policy when the website or its providers change. The date at the top always shows the latest revision.
