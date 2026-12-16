# Classification guide

How to fill in each field. The script applies the decision order; your job is to set the facts correctly. **When a fact that changes the class is unclear, choose the higher-risk value and add the question to `uncertain`.**

## Decision order

The script stops at the first match:

1. **Out of scope?** Excluded use (military, defence or national security; scientific research only; purely personal use), or no link to the EU (see [territorial-scope.md](territorial-scope.md)).
2. **Prohibited** (Art. 5)?
3. **High-risk via Annex I** (Art. 6(1)): a safety component of a product, or the product itself, under EU product legislation that needs third-party conformity assessment.
4. **High-risk via Annex III** (Art. 6(2)), unless the Art. 6(3) exception applies, which is never possible when the system profiles people.
5. **Transparency duties** (Art. 50) for your role. These also apply on top of high-risk.
6. **Minimal risk.** AI literacy (Art. 4) still applies.

## Role: `sourcing`

| Value | When | Role |
|---|---|---|
| `vendor` | You use someone else's system as intended | Deployer |
| `in-house` | You built it (also on a general-purpose model) | Provider, and deployer if you use it yourself (`usedInternally`, default true) |
| `own-name` | You place it on the market under your name or trademark, even if someone else built it | Provider |
| `vendor-modified` | You changed a vendor system | Deployer; becomes **provider** if the system is high-risk and the change is substantial or changes the intended purpose (Art. 25(1)) |

Using a general-purpose model through an API to build your own application makes you the provider of **that application**, not of the model. The general-purpose model obligations (Chapter V) stay with the model provider.

## Prohibited practices: `prohibited`

| Key | Article | Applies from | Test |
|---|---|---|---|
| `manipulation` | Art. 5(1)(a) | 2 Feb 2025 | Subliminal, manipulative or deceptive techniques that materially distort behaviour and are likely to cause significant harm |
| `vulnerability` | Art. 5(1)(b) | 2 Feb 2025 | Exploits vulnerabilities due to age, disability or a specific social or economic situation |
| `intimate-imagery` | Art. 5(1)(ba) | **2 Dec 2026** | Generates or manipulates realistic intimate or sexually explicit material of an identifiable person without explicit consent |
| `csam` | Art. 5(1)(bb) | **2 Dec 2026** | Generates or manipulates child sexual abuse material |
| `social-scoring` | Art. 5(1)(c) | 2 Feb 2025 | Scores people on social behaviour or personal traits, leading to detrimental or unjustified treatment |
| `crime-prediction` | Art. 5(1)(d) | 2 Feb 2025 | Predicts a person's risk of committing a crime based solely on profiling or personality traits |
| `face-scraping` | Art. 5(1)(e) | 2 Feb 2025 | Builds facial-recognition databases by untargeted scraping |
| `emotion-workplace` | Art. 5(1)(f) | 2 Feb 2025 | Infers emotions at work or in education, except for medical or safety reasons |
| `biometric-categorisation` | Art. 5(1)(g) | 2 Feb 2025 | Infers race, political opinions, union membership, religion, sex life or orientation from biometric data |
| `realtime-rbi` | Art. 5(1)(h) | 2 Feb 2025 | Real-time remote biometric identification in public spaces for law enforcement |

**Borderline:** detecting **customer** sentiment in text (not biometric) is not workplace emotion recognition. Inferring the emotions of **employees** from voice or face is prohibited, even "for coaching". Under the new Art. 5(1a), for (ba) and (bb), a general image tool is caught only where such output is a foreseeable outcome without reasonable safeguards; ask about the provider's safeguards.

## High-risk: `annexI` and `annexIII`

**`annexI: true`** only when the AI system is a **safety component** of a regulated product (machinery, medical devices, lifts, toys, radio equipment and others in Annex I), or is the product itself, and the product needs third-party conformity assessment. Under the amended Art. 3(14), a safety component **fulfils a safety function**: its intended purpose is to prevent or mitigate risks to health and safety of persons or property, or its failure endangers them. Assistance, efficiency, convenience or non-safety quality control are not safety components on that ground alone.

| Key | Annex III | Typical systems |
|---|---|---|
| `biometric` | (1) | Remote biometric identification, biometric categorisation, emotion recognition (where not prohibited) |
| `critical-infra` | (2) | Safety components in managing digital infrastructure, road traffic, water, gas, heating or electricity |
| `education` | (3) | Admission, grading, steering learning, proctoring |
| `recruitment` | (4)(a) | CV screening, ranking candidates, targeted job ads, interview analysis |
| `workforce` | (4)(b) | Promotion, termination, task allocation by behaviour or traits, performance monitoring and evaluation |
| `public-benefits` | (5)(a) | Eligibility for public benefits and services |
| `credit` | (5)(b) | Credit scoring of natural persons. **Fraud detection is excluded.** |
| `insurance` | (5)(c) | Risk assessment and pricing in life and health insurance |
| `emergency` | (5)(d) | Triage of emergency calls, dispatching emergency services |
| `law-enforcement` | (6) | Uses by or for law enforcement |
| `migration` | (7) | Migration, asylum, border control |
| `justice` | (8) | Assisting judicial decisions; influencing elections or voting behaviour |

**Art. 6(3) exception (`derogation`):** an Annex III system is not high-risk if it poses no significant risk of harm **and** it `narrow-task` (performs a narrow procedural task), `improves-human` (improves the result of a completed human activity), `detects-patterns` (detects patterns or deviations without replacing human assessment) or `preparatory` (performs a preparatory task). **Never** when it profiles people (`profiling: true`). Using the exception still requires a documented assessment and registration. If in doubt, leave `derogation` empty.

**`profiling`** is true when the system evaluates personal aspects of individuals: performance at work, economic situation, health, preferences, reliability, behaviour, location.

## Transparency: `transparency`

| Key | Article | Whose duty | Test |
|---|---|---|---|
| `interaction` | Art. 50(1) | Provider | People interact with it directly: chatbot, voice assistant, agent |
| `synthetic` | Art. 50(2) | Provider | It generates synthetic audio, image, video or text (machine-readable marking) |
| `emotion` | Art. 50(3) | Deployer | It recognises emotions or categorises people biometrically, where not prohibited |
| `deepfake` | Art. 50(4) | Deployer | It produces realistic content resembling real people, places or events that could pass as authentic |
| `public-text` | Art. 50(4) | Deployer | It generates text published to inform the public on matters of public interest, without human editorial responsibility |

Set every key that fits, whoever carries the duty. **The script assigns the duty by role:** a company that only uses a vendor chatbot has no Art. 50(1) duty of its own, but should check that the vendor meets it. This is a common mistake in other tools.

Generative systems placed on the market **before 2 August 2026** have until **2 December 2026** for Art. 50(2) marking (`genAiMarketedBefore2026: true`).

## Other fields

- `workplace`: used to make or support decisions about workers. Adds the duty to inform workers' representatives (Art. 26(7)).
- `publicAuthority`, `publicService`: the deployer is a public body, or a private body providing public services. Adds the fundamental rights impact assessment (Art. 27) and, for public authorities, registration.
- `personalData`: adds a GDPR impact assessment note. The AI Act does not replace the GDPR.
- `context`: facts worth showing, for example why something is **not** high-risk.
- `ownerRole`, `stopRole`: the role that owns the system and the role that can switch it off. Roles, never names. Empty values are flagged as missing in the register; they don't change the class. See [discovery.md](discovery.md).

## Examples of judgement

| System | Fields | Why |
|---|---|---|
| Microsoft 365 Copilot for office work | `vendor`, `transparency: ["synthetic"]` | Deployer; the marking duty is Microsoft's. Minimal risk + AI literacy. |
| Copilot used to pre-screen job applications | add `annexIII: ["recruitment"]`, `profiling: true` | The **use** decides the class, not the tool. |
| Chatbot built on an LLM API | `in-house`, `transparency: ["interaction"]` | You are the provider of the chatbot; disclosure applies now. |
| Predictive maintenance on own products | `in-house`, no `annexI` | Service efficiency is not a safety function. |
| Call-centre voice analysis of agent stress | `prohibited: ["emotion-workplace"]` | Emotion recognition at work. |
| Payment fraud detection | `vendor`, no `annexIII` | Excluded from Annex III(5)(b). |
