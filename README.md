# eu-ai-act-register

**Paste the AI tools your company uses. Get your EU AI Act register: each system's role, risk class, deadline and obligations with the article behind it, plus an AI-literacy plan by role. Ten minutes, offline, before you call legal.**

A Claude skill, up to date with the **Digital Omnibus** (Regulation (EU) 2026/1744). Legal basis checked against the Official Journal on 28 November 2026.

[![CI](https://github.com/geopap/eu-ai-act-register/actions/workflows/ci.yml/badge.svg)](https://github.com/geopap/eu-ai-act-register/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

![AI Act register for a fictional company: 12 tools, 1 prohibited, 2 with transparency duties now, 3 high-risk from December 2027, 6 minimal risk](docs/register.png)

*Example output for a fictional mid-sized company. Full result, with obligations, the AI-literacy plan and questions for legal counsel: [examples/company-register.md](examples/company-register.md).*

---

## The question it answers

Every company using AI now has to answer: **which of our AI tools does the AI Act affect, what do we have to do, and by when?** Most tools answer it for one system at a time, for engineers or lawyers. This skill answers it for **the whole company**, for the managers who have to decide:

- **What needs action this year**: prohibited uses to stop, and transparency duties that already apply.
- **What needs preparation**: high-risk systems, with the postponed dates (**2 December 2027** for Annex III, **2 August 2028** for Annex I).
- **What everyone needs**: AI literacy (Art. 4), which applies to every company whatever the risk, with a plan by role that says what it does *not* require.
- **What to ask legal counsel**: the open points, ready to send.

## What makes it different

| | |
|---|---|
| **A register for the whole company** | A list of tools in, one table out, sorted by urgency |
| **The code decides, the AI explains** | Class, role, dates and obligations come from a small, tested script ([`scripts/aiact.mjs`](scripts/aiact.mjs)). The same answers always give the same result, so it can be audited. |
| **Duties follow your role** | Using a vendor chatbot is not the same as building one: Art. 50(1) disclosure is the provider's duty, deep-fake labelling the deployer's. The register gets this right per system. |
| **An honest AI-literacy plan** | Role-based needs and measures, an evidence log, and the Commission's position that **no certificate** is required |
| **Knows when to look again** | For each tool, the register lists the changes in use that would change its class or your role, found by re-running the classification: *"Copilot: used for decisions about people → high-risk"*. Review when the use changes, not on a fixed calendar. |
| **Owned, and complete** | An owner and someone who can switch it off for every system (roles, not names), with gaps flagged; and a checklist for finding the AI tools that never made it onto the list |
| **A proportionate verdict** | Minimal risk gets "AI literacy only", not a 200-point checklist |
| **Companies outside the EU** | When the Act reaches a Swiss or other non-EU company, and when it doesn't ([example](examples/swiss-company.md)) |
| **Conservative and cited** | When a fact is unclear, the higher class is used and the question is listed. Every conclusion cites its article. |

For engineering-level depth on a single system (technical documentation, FRIA drafting, GPAI thresholds), see the excellent [morellid/ai-act-skill](https://github.com/morellid/ai-act-skill). The two work well together.

## Install

Pick the one that fits how you work.

**Claude app (claude.ai, desktop or mobile), no terminal needed**
1. Download [`eu-ai-act-register.zip`](https://github.com/geopap/eu-ai-act-register/releases/latest/download/eu-ai-act-register.zip) from the latest release.
2. In Claude's settings, turn on code execution (file creation), then upload the ZIP under **Skills**. Anthropic's guide: [Using Skills in Claude](https://support.claude.com/en/articles/12512180-using-skills-in-claude).
3. Start a new chat and ask your question (examples below).

**Claude Code**
```bash
git clone https://github.com/geopap/eu-ai-act-register.git ~/.claude/skills/eu-ai-act-register
```

**Other AI coding agents** (OpenAI Codex, Gemini CLI, GitHub Copilot and others that read the open [Agent Skills](https://agentskills.io) format)
```bash
npx skills add geopap/eu-ai-act-register
```

Then ask, for example:

> *"Here are the AI tools we use: Microsoft 365 Copilot for office staff, a chatbot we built on our website, a vendor CV-screening tool in HR, and a credit check for consumer financing. Which ones does the AI Act affect?"*

> *"Is our employee performance dashboard high-risk under the AI Act?"*

> *"We are a Swiss company selling software to German customers. Does the AI Act apply to us?"*

The bundled script needs Node.js 18 or later. It has no dependencies, needs no API keys and makes no network calls. In Claude Code and other local agents your descriptions stay on your machine; in the Claude app they are handled like any other chat. If the script cannot run, the skill says so and marks its answer as unverified, instead of guessing.

Prefer a form to a chat? The free [EU AI Act self-check](https://georgepapadongonas.com/tools/eu-ai-act-check/) gives a first answer for one system in your browser.

### Questions and AI-literacy training

Ask it anything about the AI Act, for example *"Do we need an AI certificate?"* or *"When do the high-risk rules apply now?"*. Answers come from [checked sources](reference/questions.md) with the article and the check date, and anything those sources don't cover is marked as such.

After a register, ask for training: you get an **AI-literacy training kit** built from your own tools and teams. It says who needs which module (basics for everyone, human oversight for users of high-risk systems, provider duties for teams that build AI, labelling), with learning goals, a timed agenda, exercises, a knowledge check, a one-page usage guideline and a pre-filled evidence log. See the [example kit](examples/training-kit.md). Art. 4 asks for measures and a record, not a certificate; the kit is a starting point for those measures.

### Already have a list of your AI tools in Excel?

Upload it and ask: *"Here is our list of AI tools. Which ones does the AI Act affect?"* Claude reads the columns it can use, asks only about rows where a missing fact would change the result, and leaves out personal data such as owners' names or e-mail addresses.

No list yet? Start from the template: [Excel, with drop-down lists and a "How to fill it in" sheet](templates/ai-tools-template.xlsx) or [CSV](templates/ai-tools-template.csv). One row per system; only "AI system" and "Who built it" are required. A filled-in template goes straight into the script, so the same file always gives the same register:

```bash
node scripts/aiact.mjs register our-ai-tools.csv --company "Example AG"
```

Comma- and semicolon-separated files both work, so a CSV saved from Excel in German or French settings is fine. See [the example as CSV](examples/company-register.csv).

## Try the script directly

```bash
node scripts/aiact.mjs register examples/company-register.json
node scripts/aiact.mjs check examples/cv-screening.json
node scripts/aiact.mjs register examples/swiss-company.json --as-of 2026-11-28 --json
node scripts/aiact.mjs register examples/company-register.json --html --out register.html
```

`--html` writes the one-page visual register shown at the top of this page, with the details, the AI-literacy plan, the questions for legal counsel and the key dates below it. It is a single file with no scripts or external resources, so it can be emailed, printed or saved as a PDF.

## Examples

| Example | Shows |
|---|---|
| [Company register](examples/company-register.md) | 12 typical tools of a fictional mid-sized company: one prohibited, two transparency duties, three high-risk, six minimal, and the AI-literacy plan |
| [Company register as CSV](examples/company-register.csv) | The same 12 tools in the spreadsheet template; gives the identical register |
| [Training kit](examples/training-kit.md) | The AI-literacy training kit for the same 12 tools and 11 teams |
| [CV screening](examples/cv-screening.md) | A high-risk deployer: obligations, worker information, dates, oversight training |
| [Customer chatbot](examples/customer-chatbot.md) | A provider's transparency duty that already applies |
| [Swiss company](examples/swiss-company.md) | Territorial scope: selling into the EU, output used in the EU, and an internal tool that stays out of scope |

## What it covers

- Scope: territorial (Art. 2(1)) and exclusions (military, research, personal use)
- Roles: provider, deployer, and when a deployer becomes a provider (Art. 25(1))
- Prohibited practices (Art. 5), including the **new Omnibus prohibitions** on non-consensual intimate imagery and child sexual abuse material from **2 December 2026**
- High-risk via Annex I and Annex III, the Art. 6(3) exception (never with profiling), and the amended definition of a safety component
- Provider and deployer obligations, worker information, fundamental rights impact assessment, right to explanation
- Transparency duties (Art. 50) by role, including the 2 December 2026 transition for Art. 50(2)
- AI literacy (Art. 4) in its amended wording
- Application dates after the Omnibus

**Not covered:** obligations of general-purpose AI model providers (Chapter V), national penalty laws, sector rules, and documents such as conformity assessments or impact assessments (the register lists them as obligations but does not write them). See [reference/legal-basis.md](reference/legal-basis.md).

## How it works

1. **[SKILL.md](SKILL.md)** tells Claude how to collect the systems, ask only the questions that change the result, and fill in a small JSON file.
2. **[scripts/aiact.mjs](scripts/aiact.mjs)** classifies each system using the rules in **[scripts/rules.mjs](scripts/rules.mjs)**, where every rule cites its article, and prints the register.
3. Claude adds a short plain-language summary on top, without changing the result.

```
SKILL.md                     method, questions, output
reference/                   classification guide, AI literacy, territorial scope, legal basis
scripts/rules.mjs            the AI Act rules as data, each with its article
scripts/aiact.mjs            classifier and register (zero dependencies)
tests/                       one test per rule; examples must match the script
examples/                    inputs and generated outputs
```

```bash
npm test     # 18 tests
```

## Disclaimer

**Screening, not legal advice.** The register gives a structured first assessment based on what you describe. It does not replace legal advice, and it reflects the law as of the date in its footer. Confirm prohibited and high-risk results with legal counsel before deciding. See [DISCLAIMER.md](DISCLAIMER.md).

## About

Built by **George Papadongonas** ([georgepapadongonas.com](https://georgepapadongonas.com)), a product and digital leader focused on AI value creation: turning AI from pilots into measurable P&L impact, with the governance, compliance and security that let it scale.

It reuses the screening rules of the [AI Use-Case Intake](https://github.com/geopap/ai-use-case-intake), part of a five-stage product and AI life cycle on [github.com/geopap](https://github.com/geopap). *All examples are synthetic; Varnholt Group is fictional.*

Corrections from practitioners are welcome: please open an issue with the article and the case.

## License

[MIT](LICENSE)
