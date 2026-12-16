# AI Act register: A Swiss software company (fictional)

Screening as of 28 November 2026. 3 AI systems screened · **2 high-risk** · 1 out of scope.

| # | AI system | Role | Class | Applies | Next action |
|---|---|---|---|---|---|
| 1 | Credit check for EU customers | Deployer | **High-risk** | From 2 Dec 2027 | Get the vendor’s compliance plan; set up oversight, logs and information duties by 2 Dec 2027. |
| 2 | Hiring assistant sold to EU customers | Provider | **High-risk** | From 2 Dec 2027 | Plan conformity assessment and the provider obligations by 2 Dec 2027. |
| 3 | Internal coding assistant | Deployer | **Out of scope** | – | No AI Act duties. Recheck if its output starts being used in the EU. |

AI literacy (Art. 4) applies to every system in scope and is covered once, in the plan below.

## Systems that need action

### CH-02 · Credit check for EU customers
*A vendor model scores private customers in the EU who buy on instalments.*
**High-risk** · Deployer

**Why**
- Established outside the EU, but its output is used in the EU, so the AI Act applies. *(Art. 2(1)(c))*
- High-risk use: creditworthiness assessment or credit scoring of natural persons (fraud detection is excluded). *(Annex III(5)(b))*

**What you must do**
- Use it in line with the provider’s instructions for use *(Art. 26(1))*
- Assign human oversight to people with the necessary competence, training and authority *(Art. 26(2))*
- Make sure the input data you control is relevant and sufficiently representative *(Art. 26(4))*
- Monitor operation, inform the provider of risks, and suspend use if needed *(Art. 26(5))*
- Keep the logs under your control for at least six months *(Art. 26(6))*
- Inform the people affected that a high-risk AI system is used to make or support decisions about them *(Art. 26(11))*
- Give affected people an explanation of the AI system’s role in decisions that significantly affect them, on request *(Art. 86)*
- Carry out a fundamental rights impact assessment before first use *(Art. 27)*

**When**
- High-risk obligations (Annex III): from 2 December 2027

**Notes**
- As deployer you rely on the provider’s conformity assessment. Ask the vendor now for its compliance plan, instructions for use and the date its system will conform.
- Personal data: a GDPR data protection impact assessment is likely required; use the provider’s information under Art. 13 for it.

### CH-01 · Hiring assistant sold to EU customers
*The company's own SaaS product: ranks applicants for its customers in Germany and Austria.*
**High-risk** · Provider

**Why**
- Established outside the EU, but placed on the EU market or put into service in the EU, so the AI Act applies as for an EU company. *(Art. 2(1)(a))*
- High-risk use: recruitment or selection: targeted job ads, filtering applications, evaluating candidates. *(Annex III(4)(a))*

**What you must do**
- Risk management system across the life cycle *(Art. 9)*
- Data governance for training, validation and test data, including bias examination *(Art. 10)*
- Technical documentation, and automatic logging *(Art. 11, 12)*
- Instructions for use for deployers, and design for effective human oversight *(Art. 13, 14)*
- Accuracy, robustness and cybersecurity *(Art. 15)*
- Quality management system *(Art. 17)*
- Conformity assessment, EU declaration of conformity and CE marking before placing on the market or putting into service *(Art. 43, 47, 48)*
- Registration in the EU database *(Art. 49(1))*
- Post-market monitoring and serious-incident reporting *(Art. 72, 73)*

**When**
- High-risk obligations (Annex III): from 2 December 2027

**Notes**
- Providers established outside the EU must appoint an authorised representative in the EU for high-risk systems.
- Personal data: check whether a GDPR data protection impact assessment (GDPR Art. 35) is required.

## Minimal risk and out of scope

- **Internal coding assistant**: out of scope. Not established in the EU, not placed on the EU market, and its output is not used in the EU. *(Art. 2(1))*

## Ownership and review

Every system needs an owner who answers for it and someone who can switch it off, as roles rather than names. Review a system when its use changes, not on a fixed calendar: the triggers below are the changes that would change its class or your role.

| AI system | Owner | Can stop it | Review when (class-changing) |
|---|---|---|---|
| Credit check for EU customers | **missing** | **missing** | Substantially modified, or a new purpose: **you also become its provider** *(Art. 25(1)(b), (c))*<br>Your name or trademark on it: **you also become its provider** *(Art. 25(1)(a))* |
| Hiring assistant sold to EU customers | **missing** | **missing** | General triggers only |
| Internal coding assistant | **missing** | **missing** | Output used in the EU: **Minimal risk** *(Art. 2(1)(c))* |

**2 of 3 systems have no named owner or off switch.** Name them as roles.

For high-risk systems you use, the person who can stop it should be the human-oversight lead, with the competence, training and authority to act (Art. 26(2)).

**Review every system when there is:**

- A new purpose, or a new group of users
- New kinds of data, especially personal or sensitive data
- More autonomy: from suggesting to deciding, or less human review of its results
- A new vendor, model or major version, or a change to how you modified it
- Use in new countries, especially the first use of its output in the EU
- An incident, a complaint, or a wrong result that affected someone

## AI-literacy plan (Art. 4)

Providers and deployers must take measures to support the AI literacy of staff and others using AI on their behalf, such as contractors. No certificate, fixed course or specific level is required; an internal record is enough evidence.

**Baseline for every group:** what the tools can and cannot do; checking outputs for errors and made-up facts; what data may and may not be entered; when to escalate. Suggested: a short role-based session or e-learning, and a one-page usage guideline.

| Group | Systems | In addition to the baseline | Additional measures |
|---|---|---|---|
| Billing team | Credit check for EU customers | Human oversight of a high-risk system: its instructions for use, limits and known risks, automation bias, how to override or stop it, logging and reporting (Art. 26(2)) | Hands-on training on the system before go-live, with a named oversight lead. Reading the instructions for use alone is not sufficient for high-risk deployers. |
| Product engineering | Hiring assistant sold to EU customers | Provider duties for what you build: risk management, data quality and bias, documentation, human-oversight design, transparency design | Technical training for the build team, linked to the project’s compliance checklist |

**Evidence log** (keep it internally; review it when tools or roles change):

| Date | Group | Measure | Who took part | Next review |
|---|---|---|---|---|
| | | | | |

## Questions for legal counsel

- **Internal coding assistant**: Is any output of this system (decisions, scores, content) used in the EU, for example about EU customers or employees? If yes, the AI Act applies.

## Key dates

- **2 February 2025** (applies): Prohibited practices, Art. 5(1)(a)–(h), and AI literacy, Art. 4
- **2 August 2025** (applies): Obligations for providers of general-purpose AI models (Chapter V)
- **27 July 2026** (applies): Amended AI literacy duty: take measures to support AI literacy; no specific level must be guaranteed
- **2 August 2026** (applies): General application, including transparency duties (Art. 50); national authorities supervise and enforce
- **2 December 2026**: New prohibitions, Art. 5(1)(ba) and (bb); Art. 50(2) marking for generative systems already on the market
- **2 December 2027**: High-risk obligations for Annex III systems
- **2 August 2028**: High-risk obligations for systems in products covered by Annex I
- **2 August 2030**: High-risk systems used by public authorities, already on the market: full compliance

## Have you found all your AI?

A register is only as complete as its list. Check these sources for tools that are missing:

- [ ] Spend: expense reports, company cards and purchase orders for AI subscriptions
- [ ] AI features switched on inside software you already use: CRM, HR and recruiting, helpdesk, office suite, analytics, ERP (check admin settings and vendor release notes)
- [ ] Browser extensions and plug-ins: writing assistants, translators, summarisers
- [ ] Meeting recorders and note-takers that join calls
- [ ] Single sign-on and app logs: new apps connected with company accounts
- [ ] IT and data teams: scripts, models, API keys and cloud bills for AI services
- [ ] Suppliers and agencies that use AI on your behalf, for example to screen applicants or answer customers
- [ ] Ask each team: "Which tools help you write, analyse, decide or talk to customers, including free ones?"

---
*Screening, not legal advice. Legal basis: Regulation (EU) 2024/1689 (AI Act), as amended by Regulation (EU) 2026/1744 (Digital Omnibus on AI), OJ L of 24 July 2026, checked on 28 November 2026. Confirm high-risk and prohibited results with legal counsel before deciding. Generated by [eu-ai-act-register](https://github.com/geopap/eu-ai-act-register) rules v1.0.0.*
