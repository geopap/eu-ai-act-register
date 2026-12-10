// AI-literacy training kit (Art. 4), generated from a register: which modules each group needs,
// the content of each module, a one-page usage guideline and a pre-filled evidence log.
// The kit supports the "measures" Art. 4 asks for. It is not a certificate, and none is required.
import { fmtDate, literacyPlan } from './aiact.mjs';
import { LEGAL_BASIS } from './rules.mjs';

const FILL = (what) => `[to fill in: ${what}]`;

export const MODULES = {
  baseline: {
    title: 'AI basics for everyone',
    minutes: 30,
    format: 'Short session or e-learning, with your own tools on screen',
    goals: [
      'Know which AI tools the team uses, and what each one is for',
      'Recognise typical errors: made-up facts, outdated knowledge, biased or one-sided answers',
      'Check an output before relying on it or sending it on',
      'Know which data may and may not be entered',
      'Know when and to whom to escalate',
    ],
    agenda: [
      [5, 'Why this session: the organisation uses AI, and the AI Act asks it to support the AI literacy of the people using it (Art. 4). Which tools this group uses.'],
      [10, 'What the tools can and cannot do: show one good and one wrong output from your own tools. Why fluent answers can still be wrong.'],
      [5, 'Checking outputs: facts, figures, names, sources and tone. You stay responsible for what you send or decide.'],
      [5, `Data rules: what may be entered, and what never (${FILL('your data rules, e.g. no customer personal data in public tools')}).`],
      [5, `When to escalate: wrong or harmful outputs, suspected bias, data entered by mistake. Contact: ${FILL('role or team')}.`],
    ],
    exercises: (systems) => [
      `Take a recent output of one of your AI tools${systems.length ? ` (for example ${systems.slice(0, 3).join(', ')})` : ''} and find one statement or figure you would have to check before using it. How would you check it?`,
      'Write down one kind of information you would never enter into an AI tool at work, and why.',
    ],
    check: [
      ['An AI tool gives you a figure for a customer e-mail. What do you do before sending it?', 'Check the figure against the source. You are responsible for what you send.'],
      ['Does the AI Act require you to hold an AI certificate?', 'No. Art. 4 asks the organisation to take measures for AI literacy and keep a record. No certificate or fixed level is required.'],
      ['The tool produces something offensive or clearly wrong. What do you do?', `Do not use it, and report it to ${FILL('role or team')}.`],
      ['May you paste confidential documents or customer data into any AI tool?', 'Only where the company rules allow it for that tool. When unsure, do not, and ask.'],
    ],
  },
  oversight: {
    title: 'Human oversight of a high-risk AI system',
    minutes: 60,
    format: 'Hands-on training on the system before go-live, led by the named oversight lead',
    legal: 'Art. 26(2): deployers assign human oversight to people with the necessary competence, training and authority. Reading the instructions for use alone is not sufficient.',
    goals: [
      'Know the system\'s intended purpose, its limits and its known risks, from the provider\'s instructions for use',
      'Recognise automation bias: the pull to accept the system\'s result without your own judgement',
      'Know how to override, correct or stop the system, and when to do it',
      'Know what to log, what to report to the provider, and when to suspend use',
      'Know what the people affected must be told, and their right to an explanation',
    ],
    agenda: [
      [10, 'The system: intended purpose, what it uses as input, what it produces, and where its limits are (from the instructions for use).'],
      [10, 'Automation bias: worked example. What a good human check looks like for this system.'],
      [15, 'Hands-on: override, correct or stop a result in the live system. Where it is logged.'],
      [10, 'When something goes wrong: monitoring, informing the provider, suspending use, serious incidents (Art. 26(5)).'],
      [10, 'The people affected: informing them that a high-risk AI system is used (Art. 26(11)), and explaining its role in a decision on request (Art. 86). At work: informing workers\' representatives first (Art. 26(7)).'],
      [5, `Who is the oversight lead: ${FILL('name or role')}.`],
    ],
    exercises: (systems) => [
      `In ${systems[0]}, walk through one real case: what did the system recommend, what would you check, and how do you override it?`,
      'Write the two or three sentences you would use to explain to an affected person what role the system played in a decision about them.',
    ],
    check: [
      ['You disagree with the system\'s result. What do you do?', 'Use your own judgement, override or correct it as the procedure says, and record why.'],
      ['What is automation bias?', 'The tendency to rely on an automated result without enough own judgement, even when it is wrong.'],
      ['You notice the system behaves unusually or harms people. What do you do?', 'Inform the provider and the oversight lead, and suspend use if there is a risk (Art. 26(5)).'],
      ['What must people affected by its decisions be told?', 'That a high-risk AI system is used to make or support decisions about them (Art. 26(11)). On request, an explanation of its role (Art. 86).'],
    ],
  },
  builder: {
    title: 'Provider duties for teams that build AI',
    minutes: 60,
    format: 'Technical session linked to the project checklist',
    goals: [
      'Know when the organisation is a provider: built in-house, sold under its own name, or a vendor\'s high-risk system substantially modified (Art. 25(1))',
      'Design for transparency: telling people they are talking to AI (Art. 50(1)) and marking generated content (Art. 50(2))',
      'For high-risk systems: risk management, data quality and bias, documentation, logging, human-oversight design, accuracy and robustness (Art. 9–15)',
      'Know where these duties sit in the project checklist and who signs off',
    ],
    agenda: [
      [10, 'Provider or deployer: which of our systems we provide, and why.'],
      [15, 'Transparency by design: disclosure and machine-readable marking, with examples from our systems.'],
      [20, 'High-risk by design: risk management, data and bias checks, technical documentation, logs, oversight features, testing.'],
      [10, `Our checklist and sign-off: ${FILL('link to the checklist and who approves')}.`],
      [5, 'Questions and open points for legal counsel.'],
    ],
    exercises: (systems) => [
      `For ${systems[0]}: which provider duties apply, and which ones are already covered in the project?`,
      'Name one way the system could treat a group of people unfairly, and how you would test for it.',
    ],
    check: [
      ['We substantially modify a vendor\'s high-risk system. Who is the provider?', 'We are, for the modified system (Art. 25(1)).'],
      ['What must users of our chatbot be told?', 'That they are interacting with an AI system, unless that is obvious from the context (Art. 50(1)).'],
      ['Which duties apply to a high-risk system we build?', 'Among others: risk management, data governance, technical documentation, logging, human oversight design, accuracy and robustness (Art. 9–15), and conformity assessment before use.'],
    ],
  },
  labelling: {
    title: 'Labelling AI-generated content',
    minutes: 15,
    format: 'Short briefing with examples, plus a labelling rule in the usage guideline',
    legal: 'Art. 50(4): deployers disclose deep fakes, and AI-generated text published to inform the public on matters of public interest, unless a person has reviewed it and taken editorial responsibility.',
    goals: [
      'Know when content must be labelled as AI-generated or manipulated',
      'Know how to label it in each channel the team uses',
    ],
    agenda: [
      [5, 'When the duty applies: realistic images, audio or video resembling real people, places or events; public-interest text without human editorial responsibility.'],
      [10, `How we label it: ${FILL('your labelling rule and examples per channel')}.`],
    ],
    exercises: (systems) => [`Label one piece of content made with ${systems[0]} as you would publish it.`],
    check: [
      ['A video uses an AI-generated voice of a real person. Must it be disclosed?', 'Yes, as a deep fake (Art. 50(4)).'],
    ],
  },
  notice: {
    title: 'Informing people about emotion recognition or biometric categorisation',
    minutes: 10,
    format: 'Briefing, plus a notice template',
    legal: 'Art. 50(3): deployers inform the people exposed to an emotion-recognition or biometric-categorisation system that it is in operation.',
    goals: ['Know when and how to inform the people exposed'],
    agenda: [[10, `When to inform, and the notice text: ${FILL('your notice template')}.`]],
    exercises: () => ['Draft the notice in two sentences.'],
    check: [['Who must be informed?', 'The people exposed to the system (Art. 50(3)).']],
  },
};

const GUIDELINE = [
  'Use only the AI tools approved for your work. Approved tools: see the register.',
  `Never enter: ${FILL('data that must never be entered, e.g. customer personal data, passwords, confidential documents')}.`,
  'Check every output before you use it or send it on: facts, figures, names, sources and tone. You remain responsible.',
  'Do not let an AI tool make a decision about a person on its own. A person decides.',
  `Label AI-generated content where our labelling rule says so: ${FILL('labelling rule')}.`,
  `Report wrong, harmful or biased outputs, and data entered by mistake, to ${FILL('role or team')}.`,
  'When unsure, ask before you use it.',
];

/** Builds the kit from a register (the output of register()). */
export function trainingKit(reg) {
  const plan = reg.literacy ?? literacyPlan(reg.results);
  const groups = plan.map((g) => {
    const modules = ['baseline'];
    if (g.oversight) modules.push('oversight');
    if (g.builder) modules.push('builder');
    if (g.labelling) modules.push('labelling');
    if (g.info) modules.push('notice');
    return { group: g.group, systems: g.systems, modules, minutes: modules.reduce((m, k) => m + MODULES[k].minutes, 0) };
  });
  const systemsFor = (key) => {
    if (key === 'oversight') return reg.results.filter((r) => r.tier === 'high' && r.roles.includes('deployer')).map((r) => r.name);
    if (key === 'builder') return reg.results.filter((r) => r.builders.length && r.roles.includes('provider')).map((r) => r.name);
    const out = [];
    for (const g of groups) if (g.modules.includes(key)) for (const s of g.systems) if (!out.includes(s)) out.push(s);
    // Everyday tools first, so the basic exercise uses an office tool rather than a high-risk system.
    const tier = Object.fromEntries(reg.results.map((r) => [r.name, r.tier]));
    const rank = { minimal: 0, limited: 1, high: 2 };
    return out.sort((a, b) => (rank[tier[a]] ?? 3) - (rank[tier[b]] ?? 3));
  };
  const modules = Object.keys(MODULES)
    .filter((k) => groups.some((g) => g.modules.includes(k)))
    .map((k) => {
      const m = MODULES[k];
      const systems = systemsFor(k);
      return { key: k, ...m, groups: groups.filter((g) => g.modules.includes(k)).map((g) => g.group), systems, exercises: m.exercises(systems) };
    });
  const log = groups.flatMap((g) => g.modules.map((k) => ({ group: g.group, measure: MODULES[k].title })));
  return { company: reg.company ?? {}, asOf: reg.asOf, groups, modules, guideline: GUIDELINE, log, legalBasis: reg.legalBasis ?? LEGAL_BASIS };
}

const INTRO = 'Art. 4 of the AI Act asks providers and deployers to take measures to support the AI literacy of their staff and of others using AI on their behalf, taking into account their knowledge and the context of use. It does not require a certificate, a fixed course or a specific level. An internal record of the measures is enough evidence. This kit is a starting point for those measures; adapt it to your organisation and fill in the marked places.';
const FOOT = (lb) => `Screening and training support, not legal advice. Legal basis: ${lb.act}, as amended by ${lb.amendedBy}, checked on ${fmtDate(lb.checked)}. Generated by eu-ai-act-register (github.com/geopap/eu-ai-act-register).`;

export function trainingMarkdown(kit) {
  const name = kit.company.name ?? 'Your organisation';
  const esc = (s) => String(s).replace(/\|/g, '\\|');
  const out = [
    `# AI-literacy training kit: ${name}`,
    '',
    `Based on the AI register as of ${fmtDate(kit.asOf)}.`,
    '',
    INTRO,
    '',
    '## Who needs what',
    '',
    '| Group | AI systems | Modules | Time |',
    '|---|---|---|---|',
    ...kit.groups.map((g) => `| ${esc(g.group)} | ${esc(g.systems.join(', '))} | ${g.modules.map((k) => MODULES[k].title).join(' + ')} | ${g.minutes} min |`),
  ];
  for (const m of kit.modules) {
    out.push('', `## ${m.title} (${m.minutes} min)`, '', `**For:** ${m.groups.join(', ')}. **Format:** ${m.format}.`);
    if (m.legal) out.push('', `*${m.legal}*`);
    out.push('', '**Learning goals**', '', ...m.goals.map((g) => `- ${g}`));
    out.push('', '**Agenda**', '', ...m.agenda.map(([min, t]) => `- ${min} min: ${t}`));
    out.push('', '**Exercises**', '', ...m.exercises.map((e) => `- ${e}`));
    out.push('', '**Knowledge check** (answers for the trainer)', '', ...m.check.map(([q, a], i) => `${i + 1}. ${q}  \n   *${a}*`));
  }
  out.push('', '## One-page usage guideline (for everyone)', '', ...kit.guideline.map((g) => `- ${g}`));
  out.push('', '## Evidence log', '', 'Keep it internally. Review it when tools or roles change.', '', '| Date | Group | Measure | Who took part | Next review |', '|---|---|---|---|---|', ...kit.log.map((l) => `|  | ${esc(l.group)} | ${l.measure} |  |  |`));
  out.push('', '---', `*${FOOT(kit.legalBasis)}*`);
  return out.join('\n');
}

export function trainingHtml(kit, page) {
  const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const name = kit.company.name ?? 'Your organisation';
  const title = `AI-literacy training kit: ${name}`;
  const body = [
    `<section class="card"><h1>${h(title)}</h1><p class="sub">Based on the AI register as of ${h(fmtDate(kit.asOf))}</p><p>${h(INTRO)}</p></section>`,
    `<section class="card"><h2>Who needs what</h2><table><thead><tr><th>Group</th><th>AI systems</th><th>Modules</th><th>Time</th></tr></thead><tbody>${kit.groups.map((g) => `<tr><td><b>${h(g.group)}</b></td><td>${h(g.systems.join(', '))}</td><td>${g.modules.map((k) => h(MODULES[k].title)).join(' + ')}</td><td class="d">${g.minutes} min</td></tr>`).join('')}</tbody></table></section>`,
    ...kit.modules.map((m) => `<section class="card"><div class="sys"><h2>${h(m.title)} <span class="muted">(${m.minutes} min)</span></h2>
      <p><b>For:</b> ${h(m.groups.join(', '))}. <b>Format:</b> ${h(m.format)}.</p>
      ${m.legal ? `<p class="muted" style="margin-top:6px">${h(m.legal)}</p>` : ''}
      <h4>Learning goals</h4><ul>${m.goals.map((g) => `<li>${h(g)}</li>`).join('')}</ul>
      <h4>Agenda</h4><ul>${m.agenda.map(([min, t]) => `<li><b>${min} min</b>: ${h(t)}</li>`).join('')}</ul>
      <h4>Exercises</h4><ul>${m.exercises.map((e) => `<li>${h(e)}</li>`).join('')}</ul>
      <h4>Knowledge check (answers for the trainer)</h4><ol style="padding-left:20px">${m.check.map(([q, a]) => `<li>${h(q)}<br><span class="muted">${h(a)}</span></li>`).join('')}</ol>
    </div></section>`),
    `<section class="card"><h2>One-page usage guideline (for everyone)</h2><ul>${kit.guideline.map((g) => `<li>${h(g)}</li>`).join('')}</ul></section>`,
    `<section class="card"><h2>Evidence log</h2><p class="muted">Keep it internally. Review it when tools or roles change.</p><table class="log"><thead><tr><th>Date</th><th>Group</th><th>Measure</th><th>Who took part</th><th>Next review</th></tr></thead><tbody>${kit.log.map((l) => `<tr><td></td><td>${h(l.group)}</td><td>${h(l.measure)}</td><td></td><td></td></tr>`).join('')}</tbody></table></section>`,
    `<section class="card"><p class="legal">${h(FOOT(kit.legalBasis))}</p><p class="muted noprint" style="margin-top:8px;font-size:13px">To share it as a PDF, use your browser's Print → Save as PDF.</p></section>`,
  ];
  return page(title, body.join('\n'), false);
}
