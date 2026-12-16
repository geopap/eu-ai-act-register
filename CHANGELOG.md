# Changelog

## 1.4.0 (16 December 2026)

Based on reader feedback: a register only works if someone owns each entry and can switch the tool off, it needs review triggers when the use, data or autonomy changes, and the real risk is the tool that never made it onto the list.

- **Review triggers, computed per system.** The script changes one fact at a time (used for decisions about people, starts profiling, substantial modification, your name on it, realistic content of real people, emotion inference at work, output used in the EU), re-runs the classification and lists only the changes that would change the class or your role, with the article. Plus general triggers for every system. Replaces "every six months" wording: review when the use changes.
- **Owner and off switch** per system (`ownerRole`, `stopRole`, roles not names), in the register, the HTML page and both templates. Missing values are flagged. For high-risk systems used as deployer, the off switch is linked to the human-oversight lead (Art. 26(2)).
- **Discovery checklist** for missing AI tools: new `reference/discovery.md`, offered before the first register, at the end of every register, and as a "Find your AI tools" sheet in the Excel template.
- CSV import: "Owner (role)" and "Who can stop it (role)" columns; a plain "Owner" column is still ignored because it usually holds names.
- Example company: owner roles for 9 of 12 systems, so the example shows the gaps. 3 new tests, 34 in total.

## 1.3.0 (10 December 2026)

- **AI-literacy training kit** (`training` command, Markdown or `--html`). Built from the register: who needs which module (basics for everyone; human oversight for users of high-risk systems, Art. 26(2); provider duties for teams that build AI; labelling, Art. 50(4); notices, Art. 50(3)), each with learning goals, a timed agenda, exercises using the organisation's own systems, and a knowledge check with answers. Plus a one-page usage guideline and an evidence log pre-filled with the planned sessions. Places that need the organisation's own rules are marked "[to fill in: …]"; the skill fills them only with what the user says.
- **Question mode.** New `reference/questions.md` with checked answers to common questions (dates, the Digital Omnibus, AI literacy, roles, high-risk, prohibitions, transparency, non-EU companies) and a list of what the checked sources do not cover. SKILL.md: answer from these first, name the check date, and mark anything else as not checked.
- Description updated to mention questions and training (196 characters).
- Example: `examples/training-kit.md`. 3 new tests, 31 in total.

## 1.2.0 (10 December 2026)

- **Spreadsheet input.** Give the skill an Excel or CSV list of your AI tools. Claude maps the columns, asks only about rows where a missing fact changes the result, and never copies names or e-mail addresses into the register.
- **Templates:** `templates/ai-tools-template.xlsx` (drop-down lists, input hints and a "How to fill it in" sheet with every valid key) and `templates/ai-tools-template.csv`. Both are in the release ZIP, so Claude can hand them out.
- The script reads a template CSV directly (`register tools.csv --company NAME [--non-eu]`) and converts it to the JSON input (`import`). Comma or semicolon separated, with a BOM, Windows line endings, quoted cells, yes/no (also ja/nein) and plain-language values such as "Vendor (bought)". Unknown columns are ignored and reported; errors name the spreadsheet row and column.
- The Varnholt example as CSV gives the identical register (tested). 28 tests.

## 1.1.0 (10 December 2026)

- **One-page visual register:** `--html --out file.html` writes the register as a single, self-contained page (the summary shown in the README, then the details per system, the AI-literacy plan with an evidence log, the questions for legal counsel and the key dates). It has no scripts or external resources, prints cleanly to A4 and can be saved as a PDF. Works in register and check mode.
- The skill now gives the user this file after every screening, to forward to management or legal.
- The README image is rendered from the same HTML, so it always matches what users get.
- Four new tests (22 in total), including escaping of user text.

## 1.0.4 (10 December 2026)

From the first end-to-end test in the Claude app (all classes, roles and dates were correct):

- The summary opens with the count by class. It no longer says "X of your Y tools are affected", since every system in scope is covered, if only through AI literacy.
- National law (employment law, works councils, data protection) is raised only as a question for legal counsel, marked as outside the screening, never stated as a conclusion.

## 1.0.3 (10 December 2026)

- Shorter skill description (195 characters), within the Claude app's 200-character limit. The detailed "when to use" guidance moved into the skill body.
- New test: name and description fit the Claude app's limits and are valid YAML.

## 1.0.2 (10 December 2026)

- Works in the Claude app: each release has a ZIP to upload under Skills (`npm run package` builds it)
- Install line for other agents that read the Agent Skills format: `npx skills add geopap/eu-ai-act-register`
- If Node.js is not available, the skill says the script did not run and marks any answer as unverified, instead of guessing

## 1.0.1 (10 December 2026)

- Renamed from ai-act-register to eu-ai-act-register, so the name matches how people search. GitHub redirects the old URL. If you installed the skill before, clone it again under the new name.

## 1.0.0 (28 November 2026)

First release.

- Register mode for a whole company, and check mode for one system
- Rules for Regulation (EU) 2024/1689 as amended by Regulation (EU) 2026/1744 (Digital Omnibus on AI), checked against the Official Journal on 28 November 2026:
  - prohibited practices, including the new Art. 5(1)(ba) and (bb) from 2 December 2026
  - high-risk via Annex I and Annex III, with the postponed dates (2 December 2027, 2 August 2028)
  - the amended definition of a safety component (Art. 3(14))
  - the amended AI literacy duty (Art. 4)
  - transparency duties by role, including the Art. 50(2) transition to 2 December 2026
  - territorial scope for companies outside the EU
- AI-literacy plan by role, with an evidence log
- Four examples and 18 tests
